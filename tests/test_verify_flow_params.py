import re
import tempfile
import unittest
from pathlib import Path

import yaml

import scripts.verify_flow_params as vfp

ROOT = Path(__file__).resolve().parent.parent
SGHO = ROOT / "reports" / "flows" / "aave-sgho.yaml"


def stored_rpc(path: Path):
    """Fake cast that answers each (contract, getter) with the value stored in the file."""
    flow, addresses = vfp.load_context(path)
    answers = {}
    for p in flow["params"].values():
        if "read" in p:
            key = (addresses[p["read"]["contract"]][0].lower(), p["read"]["getter"])
            answers[key] = (p["read"].get("index", 0), p["raw"])
    calls = []

    def rpc(chain, args):
        calls.append(args)
        if args[0] == "block-number":
            return "999\n"
        if args[0] == "block":
            return "1798761600\n"  # 2027-01-01T00:00:00Z
        index, raw = answers[(args[3].lower(), args[4])]
        return "\n".join(["0"] * index + [f"{raw} [1e0]"]) + "\n"

    rpc.calls = calls
    return rpc


class ChainIdTests(unittest.TestCase):
    def test_chain_ids_cover_the_graph_validator_chains(self):
        source = (ROOT / "scripts" / "check_graphs.mjs").read_text()
        block = source[
            source.index("KNOWN_CHAINS = new Set([") : source.index(
                "]);", source.index("KNOWN_CHAINS")
            )
        ]
        known = set(re.findall(r'"([a-z0-9]+)"', block))
        self.assertEqual(set(vfp.CHAIN_IDS), known)


class ParseTests(unittest.TestCase):
    def test_cast_output_strips_hint_and_picks_index(self):
        out = "9949883 [9.949e6]\n11751030291000000000 [1.175e19]\n"
        self.assertEqual(vfp.parse_cast_output(out, 0), "9949883")
        self.assertEqual(vfp.parse_cast_output(out, 1), "11751030291000000000")
        self.assertEqual(vfp.parse_cast_output("0xAbC\n", 0), "0xabc")
        with self.assertRaises(vfp.FlowError):
            vfp.parse_cast_output(out, 2)

    def test_block_overrides(self):
        self.assertEqual(
            vfp.parse_overrides(["Ethereum=latest", "base=12"]),
            {"ethereum": "latest", "base": "12"},
        )
        with self.assertRaises(SystemExit):
            vfp.parse_overrides(["ethereum"])

    def test_param_arguments_are_read_first_and_cycles_fail(self):
        params = {
            "cost": {"read": {"args": [{"param": "liquidity"}]}},
            "liquidity": {"read": {}},
            "other": {"evidence": "https://example.com"},
        }
        self.assertEqual(vfp.read_order(params), ["liquidity", "cost"])
        params["liquidity"]["read"]["args"] = [{"param": "cost"}]
        with self.assertRaises(vfp.FlowError):
            vfp.read_order(params)


class VerifyTests(unittest.TestCase):
    def test_stored_values_verify_at_the_snapshot_block(self):
        rpc = stored_rpc(SGHO)
        flow, results, manual, blocks = vfp.verify(SGHO, {}, rpc)
        self.assertEqual(blocks, {"ethereum": flow["as_of"]["blocks"][0]["number"]})
        self.assertTrue(results)
        self.assertEqual([r.param for r in results if r.status != "ok"], [])
        self.assertEqual(manual, [])
        # Calls pin the snapshot block and pass node/asset args as addresses.
        self.assertTrue(
            all(c[1:3] == ["-b", str(blocks["ethereum"])] for c in rpc.calls)
        )
        balance = next(c for c in rpc.calls if c[4] == "balanceOf(address)(uint256)")
        self.assertRegex(balance[5], r"^0x[0-9a-fA-F]{40}$")

    def test_write_must_move_every_chain_and_only_known_ones(self):
        flow = {
            "as_of": {
                "blocks": [
                    {"chain": "ethereum", "number": 1},
                    {"chain": "base", "number": 2},
                ]
            }
        }
        rpc = lambda chain, args: "100\n"  # noqa: E731
        with self.assertRaisesRegex(vfp.FlowError, "add --block for base"):
            vfp.resolve_blocks(flow, {"ethereum": "5"}, rpc, write=True)
        # Reading a single chain at another block is fine without --write.
        self.assertEqual(
            vfp.resolve_blocks(flow, {"ethereum": "5"}, rpc),
            {"ethereum": 5, "base": 2},
        )
        self.assertEqual(
            vfp.resolve_blocks(
                flow, {"ethereum": "5", "base": "latest"}, rpc, write=True
            ),
            {"ethereum": 5, "base": 100},
        )
        with self.assertRaisesRegex(vfp.FlowError, "as_of has no block for arbitrum"):
            vfp.resolve_blocks(flow, {"arbitrum": "5"}, rpc)

    def test_write_updates_raw_values_and_as_of_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "aave-sgho.yaml"
            path.write_text(SGHO.read_text())
            before = yaml.safe_load(path.read_text())
            results = [
                vfp.Result("gsm-buy-fee", "ethereum", 1, "1000", onchain="2000"),
                vfp.Result(
                    "sgho-supply-cap",
                    "ethereum",
                    1,
                    before["params"]["sgho-supply-cap"]["raw"],
                    onchain="1",
                ),
                vfp.Result("gsm-sell-fee", "ethereum", 1, "0", onchain="0"),
            ]
            vfp.write_back(path, results, {"ethereum": 30000000}, "2027-01-01")
            after = yaml.safe_load(path.read_text())
        self.assertEqual(after["params"]["gsm-buy-fee"]["raw"], "2000")
        self.assertEqual(after["params"]["sgho-supply-cap"]["raw"], "1")
        self.assertEqual(
            after["as_of"]["blocks"], [{"chain": "ethereum", "number": 30000000}]
        )
        self.assertEqual(str(after["as_of"]["date"]), "2027-01-01")
        for key in ("params", "as_of"):
            after.pop(key)
            before.pop(key)
        self.assertEqual(after, before)

    def test_write_leaves_a_limit_raw_alone(self):
        text = 'params:\n  fee:\n    raw: "1"\n    limit:\n      raw: "5"\nflows: []\n'
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "x.yaml"
            path.write_text(
                "as_of:\n  date: 2026-01-01\n  blocks:\n    - { chain: ethereum, number: 1 }\n"
                + text
            )
            vfp.write_back(
                path,
                [vfp.Result("fee", "ethereum", 1, "1", onchain="2")],
                {"ethereum": 2},
                "2026-02-01",
            )
            data = yaml.safe_load(path.read_text())
        self.assertEqual(data["params"]["fee"], {"raw": "2", "limit": {"raw": "5"}})


if __name__ == "__main__":
    unittest.main()
