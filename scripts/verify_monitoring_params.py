"""Re-read the stored values of monitoring files onchain.

Every value a file in reports/monitoring/<slug>.yaml stores from the chain is
re-read with `cast` at the file's `as_of` block (or a block you pass) and
compared with what is stored: each check's `reads.<name>.raw`, each
timelock's `delay`, and each Safe's `threshold`, `owners` and
`activity.executed`. Checks backed by an offchain source are listed for a
manual check. Each check's value is then worked out, and any level it already
breaches at that block is listed.

    uv run scripts/verify_monitoring_params.py fx-fxusd
    uv run scripts/verify_monitoring_params.py --all
    uv run scripts/verify_monitoring_params.py fx-fxusd --block ethereum=latest --write

`--block chain=N|latest` reads at another block. `--write` stores the values
read at that block and moves `as_of` to it; it needs a `--block` for every
`as_of` chain. Use it on reassessment, then review the diff. Exit status is 1
when a stored value differs from onchain and was not written.

RPC URLs come from the repository .env (scripts/env.py). A missing RPC is an
error: this script never falls back to a public endpoint.
"""

from __future__ import annotations

import argparse
import math
import re
import sys
from dataclasses import dataclass
from datetime import datetime
from fractions import Fraction
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from env import load_repo_env  # noqa: E402
from verify_flow_params import (  # noqa: E402
    FlowError,
    _child,
    _scalar,
    block_date,
    make_rpc,
    parse_overrides,
    resolve_blocks,
)

MONITORING_DIR = ROOT / "reports" / "monitoring"
DEFAULT_DELAY_GETTER = "getMinDelay()(uint256)"
ADDRESS = re.compile(r"0x[0-9a-fA-F]{40}")

# A step into the document: a mapping key, or (key, value) for the list item
# whose `key` equals `value`.
Step = str | tuple[str, str]


@dataclass
class Result:
    item: str
    where: tuple[Step, ...]
    chain: str
    block: int
    stored: str
    onchain: str | None = None
    error: str | None = None

    @property
    def status(self) -> str:
        if self.error:
            return "ERROR"
        return "ok" if same_value(self.onchain, self.stored) else "CHANGED"


def same_value(a: str | None, b: str | None) -> bool:
    """Addresses compare without case; everything else exactly."""
    return a is not None and b is not None and a.lower() == b.lower()


def monitoring_path(target: str) -> Path:
    p = Path(target)
    if p.suffix in (".yaml", ".yml") and p.exists():
        return p
    for ext in (".yaml", ".yml"):
        f = MONITORING_DIR / f"{target}{ext}"
        if f.exists():
            return f
    raise FlowError(f"no monitoring file for '{target}'")


def load_context(path: Path) -> tuple[dict, dict[str, tuple[str, str]]]:
    """Parsed monitoring file, and id → (address, chain) for every addressed id."""
    doc = yaml.safe_load(path.read_text())
    graph_file = ROOT / "reports" / "graph" / f"{doc['slug']}.yaml"
    graph = yaml.safe_load(graph_file.read_text()) if graph_file.exists() else {}
    default_chain = str((graph or {}).get("chain", "ethereum")).lower()
    addresses: dict[str, tuple[str, str]] = {}
    entries = [*(graph or {}).get("nodes", [])]
    entries += [{"id": k, **v} for k, v in (doc.get("nodes") or {}).items()]
    for node in entries:
        if node.get("address"):
            addresses[node["id"]] = (
                node["address"],
                str(node.get("chain", default_chain)).lower(),
            )
    return doc, addresses


def parse_value(output: str, index: int) -> str:
    """Value at `index` from cast's decoded output, without the `[1.2e6]` hint.

    A stored `raw` is an unsigned integer, an address or a flag, so anything
    else (a negative or hex number, a string, a list) is an error.
    """
    lines = [line.strip() for line in output.strip().splitlines() if line.strip()]
    if (
        not isinstance(index, int)
        or isinstance(index, bool)
        or not 0 <= index < len(lines)
    ):
        raise FlowError(
            f"getter returned {len(lines)} value(s); index {index!r} is out of range"
        )
    value = re.sub(r"\s*\[[^\]]*\]$", "", lines[index])
    if not (
        re.fullmatch(r"\d+", value)
        or ADDRESS.fullmatch(value)
        or value in ("true", "false")
    ):
        raise FlowError(
            f"getter returned '{value}', not an unsigned integer, address or flag"
        )
    return value


# ---------------------------------------------------------------------------
# Value arithmetic: the same grammar as src/lib/monitoringSchema.mjs.
# ---------------------------------------------------------------------------

TOKEN = re.compile(r"\s*(?:(\d+(?:\.\d+)?)|([a-z][a-z0-9_]*)|([-+*/()]))")


def tokenize(expr: str) -> list[tuple[str, str]]:
    tokens: list[tuple[str, str]] = []
    pos = 0
    while pos < len(expr):
        if not expr[pos:].strip():
            break
        m = TOKEN.match(expr, pos)
        if not m:
            raise FlowError(f"unexpected '{expr[pos:].strip()[0]}' in expr")
        kind = "num" if m.group(1) else "name" if m.group(2) else "op"
        tokens.append((kind, m.group(1) or m.group(2) or m.group(3)))
        pos = m.end()
    if not tokens:
        raise FlowError("expr is empty")
    return tokens


def eval_expr(expr: str, values: dict[str, Fraction]) -> Fraction:
    """`+ - * /` and parentheses over read names and decimal numbers."""
    tokens = tokenize(expr)
    i = 0

    def is_op(v: str) -> bool:
        return i < len(tokens) and tokens[i] == ("op", v)

    def atom() -> Fraction:
        nonlocal i
        if i >= len(tokens):
            raise FlowError("expr ends early")
        kind, value = tokens[i]
        i += 1
        if kind == "num":
            return Fraction(value)
        if kind == "name":
            if value not in values:
                raise FlowError(f"expr names '{value}', which is not a numeric read")
            return values[value]
        if value == "(":
            out = total()
            if not is_op(")"):
                raise FlowError("expr is missing ')'")
            i += 1
            return out
        raise FlowError(f"unexpected '{value}' in expr")

    def product() -> Fraction:
        nonlocal i
        out = atom()
        while is_op("*") or is_op("/"):
            op = tokens[i][1]
            i += 1
            right = atom()
            if op == "/" and right == 0:
                raise FlowError("expr divides by zero")
            out = out * right if op == "*" else out / right
        return out

    def total() -> Fraction:
        nonlocal i
        out = product()
        while is_op("+") or is_op("-"):
            op = tokens[i][1]
            i += 1
            right = product()
            out = out + right if op == "+" else out - right
        return out

    out = total()
    if i < len(tokens):
        raise FlowError(f"unexpected '{tokens[i][1]}' in expr")
    return out


def sig(x: Fraction, precision: int) -> str:
    """`x` rounded to `precision` significant figures, with thousands commas."""
    f = float(x)
    if f == 0:
        return "0"
    places = precision - 1 - math.floor(math.log10(abs(f)))
    return f"{round(f, places):,.{max(places, 0)}f}"


def format_value(x: Fraction, spec: dict | None) -> str:
    spec = spec or {}
    kind = spec.get("format", "number")
    precision = spec.get("precision", 3)
    if kind == "percent":
        return f"{sig(x * 100, precision)}%"
    if kind == "usd":
        return f"${sig(x, precision)}"
    if kind == "amount":
        return f"{sig(x, precision)} {spec.get('unit', '')}".strip()
    return sig(x, precision)


def breached(level: dict, value: Fraction) -> str | None:
    """The condition `value` breaches, for the conditions one read can judge.

    `changes` shows as a CHANGED read, and `falls` and `drop` need earlier
    runs, so neither is judged here.
    """
    if "above" in level and value > Fraction(str(level["above"])):
        return f"above {level['above']}"
    if "below" in level and value < Fraction(str(level["below"])):
        return f"below {level['below']}"
    if "outside" in level:
        low, high = (Fraction(str(v)) for v in level["outside"])
        if value < low or value > high:
            return f"outside {level['outside'][0]}–{level['outside'][1]}"
    return None


def check_values(check: dict, raws: dict[str, str]) -> list[tuple[str, Fraction]]:
    """The value or values a check's levels apply to, from `raws` (name → raw)."""
    reads = check.get("reads") or {}
    numbers = {
        name: Fraction(int(raws[name]), 10 ** read.get("decimals", 0))
        for name, read in reads.items()
        if re.fullmatch(r"\d+", raws.get(name, ""))
    }
    expr = (check.get("value") or {}).get("expr")
    if expr:
        return [("", eval_expr(expr, numbers))]
    if len(numbers) == len(reads):
        return [(name if len(numbers) > 1 else "", v) for name, v in numbers.items()]
    return []


def summarize(check: dict, raws: dict[str, str]) -> str | None:
    """One line on a check's value at the block, and the levels it breaches."""
    try:
        values = check_values(check, raws)
    except FlowError as e:
        return f"value not worked out: {e}"
    if not values:
        return None
    parts = []
    for name, value in values:
        hits = [b for lv in check.get("levels", []) if (b := breached(lv, value))]
        shown = format_value(value, check.get("value"))
        label = f"{name} " if name else ""
        parts.append(
            f"{label}{shown}" + (f" — BREACHES {', '.join(hits)}" if hits else "")
        )
    return "; ".join(parts)


# ---------------------------------------------------------------------------
# Reads
# ---------------------------------------------------------------------------


def verify(
    path: Path, overrides: dict[str, str], rpc, write: bool = False
) -> tuple[dict, list[Result], list[str], dict[str, int], list[tuple[str, str]]]:
    doc, addresses = load_context(path)
    blocks = resolve_blocks(doc, overrides, rpc, write)
    results: list[Result] = []
    stamps: dict[str, int] = {}

    def target(node: str, item: str, where: tuple[Step, ...], stored) -> Result | None:
        """A result bound to `node`'s chain and block, or an error result."""
        if node not in addresses:
            results.append(
                Result(
                    item, where, "?", 0, str(stored), error=f"'{node}' has no address"
                )
            )
            return None
        chain = addresses[node][1]
        res = Result(item, where, chain, blocks.get(chain) or 0, str(stored))
        results.append(res)
        if chain not in blocks:
            res.error = f"as_of has no block for chain '{chain}'"
            return None
        return res

    def call(res: Result, node: str, getter: str, args: list[str], block=None) -> str:
        address = addresses[node][0]
        return rpc(
            res.chain, ["call", "-b", str(block or res.block), address, getter, *args]
        )

    def earlier_block(res: Result, days: int) -> int:
        """Block `days` before the snapshot block, by timestamp."""
        if res.chain not in stamps:
            out = rpc(res.chain, ["block", str(res.block), "--field", "timestamp"])
            stamps[res.chain] = int(out.strip())
        out = rpc(res.chain, ["find-block", str(stamps[res.chain] - days * 86400)])
        return int(out.strip())

    for t in doc.get("timelocks") or []:
        where = ("timelocks", ("node", t["node"]), "delay")
        res = target(t["node"], f"{t['node']}.delay", where, t["delay"])
        if res:
            try:
                getter = t.get("delay_getter", DEFAULT_DELAY_GETTER)
                res.onchain = parse_value(call(res, t["node"], getter, []), 0)
            except FlowError as e:
                res.error = str(e)

    for s in doc.get("safes") or []:
        node = s["node"]
        base: tuple[Step, ...] = ("safes", ("node", node))
        res = target(node, f"{node}.threshold", (*base, "threshold"), s["threshold"])
        if res:
            try:
                out = call(res, node, "getThreshold()(uint256)", [])
                res.onchain = parse_value(out, 0)
            except FlowError as e:
                res.error = str(e)
        res = target(node, f"{node}.owners", (*base, "owners"), s["owners"])
        if res:
            try:
                out = call(res, node, "getOwners()(address[])", [])
                res.onchain = str(len(ADDRESS.findall(out)))
            except FlowError as e:
                res.error = str(e)
        activity = s["activity"]
        res = target(
            node,
            f"{node}.activity.executed",
            (*base, "activity", "executed"),
            activity["executed"],
        )
        if res:
            try:
                start = earlier_block(res, activity["days"])
                now = parse_value(call(res, node, "nonce()(uint256)", []), 0)
                then = parse_value(call(res, node, "nonce()(uint256)", [], start), 0)
                res.onchain = str(int(now) - int(then))
            except FlowError as e:
                res.error = str(e)

    summaries: list[tuple[str, str]] = []
    manual: list[str] = []
    for c in doc.get("checks") or []:
        if "reads" not in c:
            manual.append(c["id"])
            continue
        raws: dict[str, str] = {}
        for name, read in c["reads"].items():
            where = ("checks", ("id", c["id"]), "reads", name, "raw")
            res = target(read["contract"], f"{c['id']}.{name}", where, read["raw"])
            raws[name] = read["raw"]
            if not res:
                continue
            try:
                args = [
                    a if isinstance(a, str) else addresses[a["node"]][0]
                    for a in read.get("args", []) or []
                ]
                out = call(res, read["contract"], read["getter"], args)
                res.onchain = parse_value(out, read.get("index", 0))
                raws[name] = res.onchain
            except (FlowError, KeyError) as e:
                res.error = str(e)
        line = summarize(c, raws)
        if line:
            summaries.append((c["id"], line))
    return doc, results, manual, blocks, summaries


# ---------------------------------------------------------------------------
# Write-back
# ---------------------------------------------------------------------------


def _find(node, step: Step, where: str):
    """Node one `step` below `node`: a mapping key, or a list item by key."""
    if isinstance(step, str):
        return _child(node, step, where)
    key, value = step
    if not isinstance(node, yaml.SequenceNode):
        raise FlowError(f"{where} is not a list")
    for item in node.value:
        try:
            if _scalar(_child(item, key, where), where).value == value:
                return item
        except FlowError:
            continue
    raise FlowError(f"cannot find the {where} entry with {key}: {value}")


def _set(data, where: tuple[Step, ...], value) -> None:
    """Set `value` at `where` in the parsed document."""
    for step in where[:-1]:
        if isinstance(step, str):
            data = data[step]
        else:
            data = next(item for item in data if item.get(step[0]) == step[1])
    data[where[-1]] = value


def write_back(
    path: Path, results: list[Result], blocks: dict[str, int], date: str
) -> None:
    """Store the values read and move `as_of`.

    Edits are located by YAML node position, so only those exact values change
    and comments and layout survive. The result is re-parsed and compared with
    the intended document before anything is written.
    """
    text = path.read_text()
    root = yaml.compose(text, Loader=yaml.SafeLoader)
    expected = yaml.safe_load(text)
    edits: list[tuple[int, int, str]] = []

    def replace(node, value: str) -> None:
        edits.append((node.start_mark.index, node.end_mark.index, value))

    for r in results:
        if r.onchain is None or r.status != "CHANGED":
            continue
        node = root
        trail = "file"
        for step in r.where:
            node = _find(node, step, trail)
            trail = step if isinstance(step, str) else f"{trail}[{step[1]}]"
        quoted = r.where[-1] == "raw"
        if not quoted and not re.fullmatch(r"\d+", r.onchain):
            raise FlowError(f"'{r.item}' read '{r.onchain}', not an unsigned integer")
        replace(_scalar(node, r.item), f'"{r.onchain}"' if quoted else r.onchain)
        _set(expected, r.where, r.onchain if quoted else int(r.onchain))

    as_of = _child(root, "as_of", "file")
    block_list = _child(as_of, "blocks", "as_of")
    if not isinstance(block_list, yaml.SequenceNode):
        raise FlowError("as_of.blocks is not a list")
    moved = set()
    for i, item in enumerate(block_list.value):
        chain = _scalar(
            _child(item, "chain", f"as_of.blocks[{i}]"), "chain"
        ).value.lower()
        if chain in blocks:
            replace(
                _scalar(_child(item, "number", f"as_of.blocks[{i}]"), "number"),
                str(blocks[chain]),
            )
            expected["as_of"]["blocks"][i]["number"] = blocks[chain]
            moved.add(chain)
    if moved != set(blocks):
        raise FlowError(
            f"as_of has no block for {', '.join(sorted(set(blocks) - moved))}"
        )
    replace(_scalar(_child(as_of, "date", "as_of"), "as_of.date"), date)
    expected["as_of"]["date"] = datetime.fromisoformat(date).date()

    for start, end, value in sorted(edits, reverse=True):
        text = text[:start] + value + text[end:]
    if yaml.safe_load(text) != expected:
        raise FlowError(
            "the edited file differs from the intended change; nothing written"
        )
    path.write_text(text)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument("targets", nargs="*", help="monitoring slugs or file paths")
    ap.add_argument(
        "--all", action="store_true", help="check every file in reports/monitoring/"
    )
    ap.add_argument(
        "--block", action="append", default=[], help="chain=<number|latest>"
    )
    ap.add_argument(
        "--write", action="store_true", help="store the values read and move as_of"
    )
    args = ap.parse_args(argv)
    if args.write and not args.block:
        ap.error("--write needs --block: it moves the snapshot to the block it reads")

    load_repo_env()
    targets = (
        sorted(p.stem for p in MONITORING_DIR.glob("*.y*ml"))
        if args.all
        else args.targets
    )
    if not targets:
        ap.error("name a monitoring slug or pass --all")
    overrides = parse_overrides(args.block)
    rpc = make_rpc({})
    failed = False
    for target in targets:
        try:
            path = monitoring_path(target)
            doc, results, manual, blocks, summaries = verify(
                path, overrides, rpc, args.write
            )
        except FlowError as e:
            print(f"{target}: ERROR {e}")
            failed = True
            continue
        where = ", ".join(f"{c} {n}" for c, n in blocks.items())
        print(f"\n{doc['slug']} — {len(results)} stored value(s) at {where}")
        width = max((len(r.item) for r in results), default=10)
        for r in results:
            detail = r.error or (
                r.onchain if r.status == "ok" else f"{r.stored} → {r.onchain}"
            )
            print(f"  {r.status:<7} {r.item:<{width}}  {detail}")
        if manual:
            print(f"  manual  {', '.join(manual)} (offchain source; recheck it)")
        if summaries:
            print("  values at this block:")
            for id_, line in summaries:
                print(f"    {id_:<{width}}  {line}")
        errors = [r for r in results if r.error]
        changed = [r for r in results if r.status == "CHANGED"]
        if args.write and not errors:
            try:
                write_back(path, results, blocks, block_date(blocks, rpc))
            except FlowError as e:
                print(f"  ERROR nothing written: {e}")
                failed = True
                continue
            shown = path.relative_to(ROOT) if path.is_relative_to(ROOT) else path
            print(
                f"  wrote {len(changed)} value(s) and as_of to {shown}; review the diff"
            )
            print("  and re-judge every level and basis note the new values affect")
        elif errors or changed:
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
