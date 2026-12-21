"""Re-read the getter-backed parameters of fund-flow files onchain.

Every parameter in reports/flows/<slug>.yaml with a `read` block is re-read
with `cast call` at the file's `as_of` block (or a block you pass) and
compared with its stored `raw` value. Parameters backed only by `evidence`
or `todo` are listed for a manual check.

    uv run scripts/verify_flow_params.py aave-sgho
    uv run scripts/verify_flow_params.py --all
    uv run scripts/verify_flow_params.py fx-fxusd --block ethereum=latest --write

`--block chain=N|latest` reads at another block. `--write` stores the values
read at that block and moves `as_of` (block numbers and the date of the
latest block) to it; it needs a `--block` for every `as_of` chain. Use it on
reassessment, then review the diff. Exit
status is 1 when a stored value differs from onchain and was not written.

RPC URLs come from the repository .env (scripts/env.py). A missing RPC is an
error: this script never falls back to a public endpoint.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from env import get_rpc_url, load_repo_env  # noqa: E402

# Chain names the graph and flow schemas accept (scripts/check_graphs.mjs
# KNOWN_CHAINS) and their EVM chain ids, which key RPC_<id> in .env.
CHAIN_IDS: dict[str, int] = {
    "ethereum": 1,
    "polygon": 137,
    "base": 8453,
    "arbitrum": 42161,
    "sonic": 146,
    "katana": 747474,
    "hyperevm": 999,
    "monad": 143,
    "avalanche": 43114,
    "plume": 98866,
}


class FlowError(Exception):
    """A flow file that cannot be checked as written."""


@dataclass
class Result:
    param: str
    chain: str
    block: int
    stored: str
    onchain: str | None = None
    error: str | None = None

    @property
    def status(self) -> str:
        if self.error:
            return "ERROR"
        return "ok" if self.onchain == self.stored else "CHANGED"


def flow_path(target: str) -> Path:
    p = Path(target)
    if p.suffix in (".yaml", ".yml") and p.exists():
        return p
    for ext in (".yaml", ".yml"):
        f = ROOT / "reports" / "flows" / f"{target}{ext}"
        if f.exists():
            return f
    raise FlowError(f"no flow file for '{target}'")


def load_context(path: Path) -> tuple[dict, dict[str, tuple[str, str]]]:
    """Parsed flow file, and id → (address, chain) for every addressed id."""
    flow = yaml.safe_load(path.read_text())
    graph_file = ROOT / "reports" / "graph" / f"{flow['slug']}.yaml"
    graph = yaml.safe_load(graph_file.read_text()) if graph_file.exists() else {}
    default_chain = str((graph or {}).get("chain", "ethereum")).lower()
    addresses: dict[str, tuple[str, str]] = {}
    for node in (graph or {}).get("nodes", []):
        if node.get("address"):
            addresses[node["id"]] = (
                node["address"],
                str(node.get("chain", default_chain)).lower(),
            )
    for section in ("nodes", "assets"):
        for id_, entry in (flow.get(section) or {}).items():
            if isinstance(entry, dict) and entry.get("address"):
                addresses[id_] = (
                    entry["address"],
                    str(entry.get("chain", default_chain)).lower(),
                )
    return flow, addresses


def parse_cast_output(output: str, index: int) -> str:
    """Value at `index` from cast's decoded output, without the `[1.2e6]` hint."""
    lines = [line.strip() for line in output.strip().splitlines() if line.strip()]
    if index >= len(lines):
        raise FlowError(
            f"getter returned {len(lines)} value(s); read.index {index} is out of range"
        )
    value = re.sub(r"\s*\[[^\]]*\]$", "", lines[index])
    return value.lower() if value.startswith("0x") else value


def read_order(params: dict) -> list[str]:
    """Getter params ordered so a `{ param: id }` argument is read first."""
    order: list[str] = []
    seen: set[str] = set()

    def visit(id_: str, stack: tuple[str, ...]) -> None:
        if id_ in seen:
            return
        if id_ in stack:
            raise FlowError(f"read.args cycle through '{id_}'")
        for arg in params[id_]["read"].get("args", []) or []:
            if (
                isinstance(arg, dict)
                and "param" in arg
                and "read" in params.get(arg["param"], {})
            ):
                visit(arg["param"], (*stack, id_))
        seen.add(id_)
        order.append(id_)

    for id_, p in params.items():
        if isinstance(p, dict) and "read" in p:
            visit(id_, ())
    return order


def resolve_blocks(
    flow: dict, overrides: dict[str, str], rpc, write: bool = False
) -> dict[str, int]:
    blocks = {
        str(b["chain"]).lower(): int(b["number"]) for b in flow["as_of"]["blocks"]
    }
    unknown = sorted(set(overrides) - set(blocks))
    if unknown:
        raise FlowError(
            f"as_of has no block for {', '.join(unknown)}; --block names only its chains"
        )
    # A write moves the whole snapshot, so every chain must move with it;
    # otherwise as_of.date would claim a date some values were not read at.
    missing = sorted(set(blocks) - set(overrides))
    if write and missing:
        raise FlowError(
            f"--write moves every as_of chain; add --block for {', '.join(missing)}"
        )
    for chain, value in overrides.items():
        blocks[chain] = (
            int(rpc(chain, ["block-number"]).strip())
            if value == "latest"
            else int(value)
        )
    return blocks


def make_rpc(cache: dict[str, str]):
    def rpc(chain: str, args: list[str]) -> str:
        if chain not in CHAIN_IDS:
            raise FlowError(f"no chain id for '{chain}'; add it to CHAIN_IDS")
        if chain not in cache:
            try:
                cache[chain] = get_rpc_url(CHAIN_IDS[chain])
            except ValueError as e:  # names the missing variable, never a value
                raise FlowError(str(e)) from None
        proc = subprocess.run(
            ["cast", *args, "--rpc-url", cache[chain]],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0:
            # cast echoes the URL on some errors; never print it.
            raise FlowError(
                proc.stderr.replace(cache[chain], "<rpc>").strip().splitlines()[-1]
            )
        return proc.stdout

    return rpc


def verify(
    path: Path, overrides: dict[str, str], rpc, write: bool = False
) -> tuple[dict, list[Result], list[str], dict[str, int]]:
    flow, addresses = load_context(path)
    params = flow.get("params") or {}
    blocks = resolve_blocks(flow, overrides, rpc, write)
    values: dict[str, str] = {}
    results: list[Result] = []
    for id_ in read_order(params):
        p = params[id_]
        read = p["read"]
        contract = read["contract"]
        if contract not in addresses:
            results.append(
                Result(id_, "?", 0, p["raw"], error=f"'{contract}' has no address")
            )
            continue
        address, chain = addresses[contract]
        block = blocks.get(chain)
        res = Result(id_, chain, block or 0, p["raw"])
        results.append(res)
        if block is None:
            res.error = f"as_of has no block for chain '{chain}'"
            continue
        try:
            args = []
            for arg in read.get("args", []) or []:
                if isinstance(arg, str):
                    args.append(arg)
                elif "param" in arg:
                    ref = arg["param"]
                    args.append(values.get(ref, params[ref]["raw"]))
                else:
                    args.append(addresses[arg.get("node") or arg.get("asset")][0])
            out = rpc(chain, ["call", "-b", str(block), address, read["getter"], *args])
            res.onchain = parse_cast_output(out, int(read.get("index", 0)))
            values[id_] = res.onchain
        except (FlowError, KeyError) as e:
            res.error = str(e)
    manual = [
        id_ for id_, p in params.items() if isinstance(p, dict) and "read" not in p
    ]
    return flow, results, manual, blocks


def write_back(
    path: Path, results: list[Result], blocks: dict[str, int], date: str
) -> None:
    """Store onchain values in `raw` and move `as_of`, editing text in place."""
    text = path.read_text()
    for r in results:
        if r.onchain is None or r.onchain == r.stored:
            continue
        # The param's own `raw:` sits two spaces deeper than `<id>:`; a limit's
        # raw sits deeper still and is left alone.
        m = re.search(rf"^( *){re.escape(r.param)}:\s*$", text, re.M)
        if not m:
            raise FlowError(f"cannot find param '{r.param}' to update")
        indent = len(m.group(1)) + 2
        body_end = re.compile(rf"^ {{0,{indent - 1}}}\S", re.M).search(text, m.end())
        end = body_end.start() if body_end else len(text)
        raw = re.compile(rf'^( {{{indent}}}raw:\s*)"\d+"', re.M)
        new_body, n = raw.subn(rf'\g<1>"{r.onchain}"', text[m.end() : end], count=1)
        if n != 1:
            raise FlowError(f"cannot find raw for param '{r.param}'")
        text = text[: m.end()] + new_body + text[end:]
    for chain, number in blocks.items():
        text, n = re.subn(
            rf"(\{{\s*chain:\s*{chain}\s*,\s*number:\s*)\d+",
            rf"\g<1>{number}",
            text,
        )
        if n != 1:
            raise FlowError(f"cannot find the as_of block for chain '{chain}'")
    text, n = re.subn(
        r"^(\s+date:\s*)\d{4}-\d{2}-\d{2}", rf"\g<1>{date}", text, count=1, flags=re.M
    )
    if n != 1:
        raise FlowError("cannot find as_of.date")
    path.write_text(text)


def block_date(blocks: dict[str, int], rpc) -> str:
    stamps = [
        int(rpc(c, ["block", str(n), "--field", "timestamp"]).strip())
        for c, n in blocks.items()
    ]
    return datetime.fromtimestamp(max(stamps), tz=timezone.utc).date().isoformat()


def parse_overrides(values: list[str]) -> dict[str, str]:
    out = {}
    for v in values:
        chain, _, number = v.partition("=")
        if not chain or not (number == "latest" or number.isdigit()):
            raise SystemExit(f"--block takes chain=<number|latest>, got '{v}'")
        out[chain.lower()] = number
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument("targets", nargs="*", help="flow slugs or file paths")
    ap.add_argument(
        "--all", action="store_true", help="check every file in reports/flows/"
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
        sorted(p.stem for p in (ROOT / "reports" / "flows").glob("*.y*ml"))
        if args.all
        else args.targets
    )
    if not targets:
        ap.error("name a flow slug or pass --all")
    overrides = parse_overrides(args.block)
    rpc = make_rpc({})
    failed = False
    for target in targets:
        try:
            path = flow_path(target)
            flow, results, manual, blocks = verify(path, overrides, rpc, args.write)
        except FlowError as e:
            print(f"{target}: ERROR {e}")
            failed = True
            continue
        where = ", ".join(f"{c} {n}" for c, n in blocks.items())
        print(f"\n{flow['slug']} — {len(results)} getter value(s) at {where}")
        width = max((len(r.param) for r in results), default=10)
        for r in results:
            detail = r.error or (
                r.onchain if r.status == "ok" else f"{r.stored} → {r.onchain}"
            )
            print(f"  {r.status:<7} {r.param:<{width}}  {detail}")
        if manual:
            print(
                f"  manual  {', '.join(manual)} (evidence or todo; recheck the source)"
            )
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
                f"  wrote {len(changed)} value(s) and as_of to {shown}; review the diff and re-judge"
            )
            print("  every blocker status, risk and estimate the new values affect")
        elif errors or changed:
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
