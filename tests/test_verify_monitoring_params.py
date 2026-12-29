import tempfile
import unittest
from fractions import Fraction
from pathlib import Path

import yaml

import scripts.verify_monitoring_params as vmp

ROOT = Path(__file__).resolve().parent.parent
FX = ROOT / "reports" / "monitoring" / "fx-fxusd.yaml"
NONCE_NOW = 1000
EARLIER_BLOCK = 123


def stored_rpc(path: Path, overrides: dict | None = None):
    """Fake cast that answers every call with the value stored in the file.

    `overrides` maps (node id, getter) to another output.
    """
    doc, addresses = vmp.load_context(path)
    block = doc["as_of"]["blocks"][0]["number"]
    answers: dict[tuple, dict[int, str]] = {}
    for c in doc["checks"]:
        for read in (c.get("reads") or {}).values():
            args = tuple(
                a if isinstance(a, str) else addresses[a["node"]][0]
                for a in read.get("args", [])
            )
            key = (addresses[read["contract"]][0].lower(), read["getter"], args)
            answers.setdefault(key, {})[read.get("index", 0)] = read["raw"]
    for t in doc["timelocks"]:
        answers[(addresses[t["node"]][0].lower(), vmp.DEFAULT_DELAY_GETTER, ())] = {
            0: str(t["delay"])
        }
    safes = {addresses[s["node"]][0].lower(): s for s in doc["safes"]}
    forced = {
        (addresses[node][0].lower(), getter): out
        for (node, getter), out in (overrides or {}).items()
    }
    calls = []

    def rpc(chain, args):
        calls.append(args)
        if args[0] == "block-number":
            return "999\n"
        if args[0] == "block":
            return "1798761600\n"  # 2027-01-01T00:00:00Z
        if args[0] == "find-block":
            return f"{EARLIER_BLOCK}\n"
        at, address, getter, rest = int(args[2]), args[3].lower(), args[4], args[5:]
        if (address, getter) in forced:
            return forced[(address, getter)]
        if address in safes:
            safe = safes[address]
            if getter == "getThreshold()(uint256)":
                return f"{safe['threshold']}\n"
            if getter == "getOwners()(address[])":
                owners = [f"0x{i:040x}" for i in range(1, safe["owners"] + 1)]
                return f"[{', '.join(owners)}]\n"
            if getter == "nonce()(uint256)":
                executed = safe["activity"]["executed"]
                return f"{NONCE_NOW if at == block else NONCE_NOW - executed}\n"
        values = answers[(address, getter, tuple(rest))]
        lines = [values.get(i, "0") for i in range(max(values) + 1)]
        return "\n".join(f"{v} [1e0]" if v.isdigit() else v for v in lines) + "\n"

    rpc.calls = calls
    return rpc


class ParseTests(unittest.TestCase):
    def test_value_is_an_integer_an_address_or_a_flag(self):
        out = "9949883 [9.949e6]\n0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb\nfalse\n"
        self.assertEqual(vmp.parse_value(out, 0), "9949883")
        self.assertEqual(
            vmp.parse_value(out, 1), "0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb"
        )
        self.assertEqual(vmp.parse_value(out, 2), "false")
        for index in (3, -1, True, "1"):
            with self.assertRaises(vmp.FlowError, msg=repr(index)):
                vmp.parse_value(out, index)
        for bad in ("-5\n", "0xAbC\n", "1.5\n", '"text"\n', "[1, 2]\n"):
            with self.assertRaisesRegex(vmp.FlowError, "not an unsigned integer"):
                vmp.parse_value(bad, 0)

    def test_addresses_compare_without_case(self):
        self.assertTrue(vmp.same_value("0xABCDEF", "0xabcdef"))
        self.assertFalse(vmp.same_value("1", "2"))
        self.assertFalse(vmp.same_value(None, "1"))


class ExprTests(unittest.TestCase):
    VALUES = {"a": Fraction(6), "b": Fraction(4), "zero": Fraction(0)}

    def test_same_results_as_the_site_schema(self):
        # Mirrors tests/check_monitoring.test.mjs.
        for expr, expected in [
            ("a + b * 2", Fraction(14)),
            ("(a + b) * 2", Fraction(20)),
            ("a - b - 1", Fraction(1)),
            ("a / b / 2", Fraction(3, 4)),
            ("b / (a + b)", Fraction(2, 5)),
            ("1.5 * b", Fraction(6)),
            ("b - a", Fraction(-2)),
        ]:
            self.assertEqual(vmp.eval_expr(expr, self.VALUES), expected, expr)

    def test_anything_outside_the_grammar_is_rejected(self):
        for expr in [
            "",
            "-a",
            "a +",
            "a b",
            "(a",
            "a ** 2",
            "a % 2",
            "A + 1",
            "1e5",
            "a + missing",
            "a / zero",
            "__import__('os')",
        ]:
            with self.assertRaises(vmp.FlowError, msg=expr):
                vmp.eval_expr(expr, self.VALUES)

    def test_formats(self):
        self.assertEqual(
            vmp.format_value(Fraction("1.678032"), {"format": "percent"}), "168%"
        )
        self.assertEqual(
            vmp.format_value(Fraction("1.138048"), {"format": "usd"}), "$1.14"
        )
        self.assertEqual(
            vmp.format_value(
                Fraction("3919886.55"), {"format": "amount", "unit": "USDC"}
            ),
            "3,920,000 USDC",
        )
        self.assertEqual(
            vmp.format_value(Fraction(0), {"format": "amount", "unit": "fxUSD"}),
            "0 fxUSD",
        )
        self.assertEqual(
            vmp.format_value(
                Fraction("1.000372"), {"format": "number", "precision": 5}
            ),
            "1.0004",
        )

    def test_levels_one_read_can_judge(self):
        self.assertEqual(vmp.breached({"above": 74}, Fraction(75)), "above 74")
        self.assertIsNone(vmp.breached({"above": 74}, Fraction(74)))
        self.assertEqual(vmp.breached({"below": 1.2}, Fraction("1.19")), "below 1.2")
        self.assertEqual(
            vmp.breached({"outside": [0.995, 1.005]}, Fraction("0.99")),
            "outside 0.995–1.005",
        )
        self.assertIsNone(vmp.breached({"outside": [0.995, 1.005]}, Fraction(1)))
        for level in ({"changes": True}, {"falls": True}, {"drop": 0.01}):
            self.assertIsNone(vmp.breached(level, Fraction(0)))


class VerifyTests(unittest.TestCase):
    def test_stored_values_verify_at_the_snapshot_block(self):
        rpc = stored_rpc(FX)
        doc, results, manual, blocks, summaries = vmp.verify(FX, {}, rpc)
        block = doc["as_of"]["blocks"][0]["number"]
        self.assertEqual(blocks, {"ethereum": block})
        self.assertEqual([r.item for r in results if r.status != "ok"], [])
        self.assertEqual(manual, ["fxusd-price"])
        items = {r.item for r in results}
        for expected in (
            "timelock.delay",
            "emergency-multisig.threshold",
            "emergency-multisig.owners",
            "emergency-multisig.activity.executed",
            "pool-oracles.xsteth",
            "cr-xwbtc.wbtc_btc",
            "pool-pauses.wbtc_short_redeem",
        ):
            self.assertIn(expected, items)
        # Reads pin the snapshot block; only the earlier nonce reads elsewhere.
        blocks_read = {c[2] for c in rpc.calls if c[0] == "call"}
        self.assertEqual(blocks_read, {str(block), str(EARLIER_BLOCK)})
        self.assertTrue(
            all(
                c[4] == "nonce()(uint256)"
                for c in rpc.calls
                if c[0] == "call" and c[2] == str(EARLIER_BLOCK)
            )
        )
        # The snapshot is 30 days of seconds before the block's timestamp.
        self.assertIn(["find-block", str(1798761600 - 30 * 86400)], rpc.calls)
        lines = dict(summaries)
        self.assertEqual(lines["supply-reconciles"], "0 fxUSD")
        self.assertEqual(lines["cr-xsteth"], "168%")
        self.assertEqual(lines["pool-mix"], "20.4%")
        self.assertNotIn("pool-oracles", lines)
        self.assertFalse(any("BREACHES" in line for line in lines.values()))

    def test_a_changed_value_and_a_breached_level_are_reported(self):
        new_oracle = "0x00000000000000000000000000000000000000AA"
        rpc = stored_rpc(
            FX,
            {
                ("xsteth-pool", "priceOracle()(address)"): f"{new_oracle}\n",
                ("fxUSD", "legacyTotalSupply()(uint256)"): f"{80 * 10**18} [8e19]\n",
                ("timelock", vmp.DEFAULT_DELAY_GETTER): "60\n",
                ("fxsave-admin", "getOwners()(address[])"): "[]\n",
            },
        )
        _, results, _, _, summaries = vmp.verify(FX, {}, rpc)
        changed = {r.item: r.onchain for r in results if r.status == "CHANGED"}
        self.assertEqual(
            changed,
            {
                "timelock.delay": "60",
                "fxsave-admin.owners": "0",
                "pool-oracles.xsteth": new_oracle,
                "legacy-supply.legacy": str(80 * 10**18),
                "supply-reconciles.legacy": str(80 * 10**18),
            },
        )
        lines = dict(summaries)
        self.assertEqual(lines["legacy-supply"], "80.0 fxUSD — BREACHES above 74")
        # The reconciliation uses the values read, not the stored ones.
        self.assertEqual(lines["supply-reconciles"], "-6.29 fxUSD")

    def test_a_failed_read_is_an_error_for_that_value_only(self):
        rpc = stored_rpc(FX, {("fxSAVE", "nav()(uint256)"): "-1\n"})
        _, results, _, _, summaries = vmp.verify(FX, {}, rpc)
        failed = [r for r in results if r.status != "ok"]
        self.assertEqual([r.item for r in failed], ["fxsave-nav.nav"])
        self.assertEqual(failed[0].status, "ERROR")
        self.assertRegex(failed[0].error, "not an unsigned integer")
        # The check's value still shows, from the stored read.
        self.assertEqual(dict(summaries)["fxsave-nav"], "$1.138")

    def test_a_missing_address_is_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "fx-fxusd.yaml"
            path.write_text(
                FX.read_text().replace(
                    "contract: fxSAVE, getter", "contract: dep-chainlink, getter"
                )
            )
            _, results, _, _, _ = vmp.verify(path, {}, stored_rpc(FX))
        errors = {r.item: r.error for r in results if r.error}
        self.assertEqual(errors, {"fxsave-nav.nav": "'dep-chainlink' has no address"})


class WriteTests(unittest.TestCase):
    def _results(self, doc):
        check = next(c for c in doc["checks"] if c["id"] == "pool-oracles")
        return [
            vmp.Result(
                "pool-oracles.xwbtc",
                ("checks", ("id", "pool-oracles"), "reads", "xwbtc", "raw"),
                "ethereum",
                1,
                check["reads"]["xwbtc"]["raw"],
                onchain="0x00000000000000000000000000000000000000AA",
            ),
            vmp.Result(
                "manager-pauses.pool_manager",
                ("checks", ("id", "manager-pauses"), "reads", "pool_manager", "raw"),
                "ethereum",
                1,
                "false",
                onchain="true",
            ),
            vmp.Result(
                "timelock.delay",
                ("timelocks", ("node", "timelock"), "delay"),
                "ethereum",
                1,
                "259200",
                onchain="86400",
            ),
            vmp.Result(
                "fxsave-admin.owners",
                ("safes", ("node", "fxsave-admin"), "owners"),
                "ethereum",
                1,
                "9",
                onchain="7",
            ),
            vmp.Result(
                "operational-multisig.activity.executed",
                ("safes", ("node", "operational-multisig"), "activity", "executed"),
                "ethereum",
                1,
                "33",
                onchain="40",
            ),
            vmp.Result(
                "legacy-supply.legacy",
                ("checks", ("id", "legacy-supply"), "reads", "legacy", "raw"),
                "ethereum",
                1,
                "73706224604596237305",
                onchain="73706224604596237305",
            ),
        ]

    def test_write_updates_the_values_read_and_as_of_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "fx-fxusd.yaml"
            path.write_text(FX.read_text())
            before = yaml.safe_load(path.read_text())
            vmp.write_back(
                path, self._results(before), {"ethereum": 30000000}, "2027-01-01"
            )
            text = path.read_text()
            after = yaml.safe_load(text)
        self.assertTrue(text.startswith("# Monitoring for the f(x) Protocol"))

        def check(doc, id_):
            return next(c for c in doc["checks"] if c["id"] == id_)

        def entry(doc, section, node):
            return next(e for e in doc[section] if e["node"] == node)

        self.assertEqual(
            check(after, "pool-oracles")["reads"]["xwbtc"]["raw"],
            "0x00000000000000000000000000000000000000AA",
        )
        self.assertEqual(
            check(after, "manager-pauses")["reads"]["pool_manager"]["raw"], "true"
        )
        self.assertEqual(entry(after, "timelocks", "timelock")["delay"], 86400)
        self.assertEqual(entry(after, "safes", "fxsave-admin")["owners"], 7)
        self.assertEqual(
            entry(after, "safes", "operational-multisig")["activity"],
            {"executed": 40, "days": 30},
        )
        self.assertEqual(
            after["as_of"]["blocks"], [{"chain": "ethereum", "number": 30000000}]
        )
        self.assertEqual(str(after["as_of"]["date"]), "2027-01-01")

        # Put the six edited values back: nothing else may differ.
        check(after, "pool-oracles")["reads"]["xwbtc"]["raw"] = check(
            before, "pool-oracles"
        )["reads"]["xwbtc"]["raw"]
        check(after, "manager-pauses")["reads"]["pool_manager"]["raw"] = "false"
        entry(after, "timelocks", "timelock")["delay"] = 259200
        entry(after, "safes", "fxsave-admin")["owners"] = 9
        entry(after, "safes", "operational-multisig")["activity"]["executed"] = 33
        after["as_of"] = before["as_of"]
        self.assertEqual(after, before)

    def test_write_refuses_a_non_integer_count_and_leaves_the_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "fx-fxusd.yaml"
            path.write_text(FX.read_text())
            bad = vmp.Result(
                "timelock.delay",
                ("timelocks", ("node", "timelock"), "delay"),
                "ethereum",
                1,
                "259200",
                onchain="true",
            )
            with self.assertRaisesRegex(vmp.FlowError, "not an unsigned integer"):
                vmp.write_back(path, [bad], {"ethereum": 2}, "2027-01-01")
            self.assertEqual(path.read_text(), FX.read_text())

    def test_write_fails_on_an_entry_that_is_not_in_the_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "fx-fxusd.yaml"
            path.write_text(FX.read_text())
            missing = vmp.Result(
                "nope.x",
                ("checks", ("id", "nope"), "reads", "x", "raw"),
                "ethereum",
                1,
                "1",
                onchain="2",
            )
            with self.assertRaisesRegex(vmp.FlowError, "cannot find"):
                vmp.write_back(path, [missing], {"ethereum": 2}, "2027-01-01")
            self.assertEqual(path.read_text(), FX.read_text())


if __name__ == "__main__":
    unittest.main()
