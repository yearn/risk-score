import re
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import yaml

import scripts.verify_flow_params as vfp

ROOT = Path(__file__).resolve().parent.parent
SGHO = ROOT / "reports" / "flows" / "aave-sgho.yaml"


def stored_rpc(path: Path):
    """Fake cast that answers each (contract, getter, args) with the value stored in the file."""
    flow, addresses = vfp.load_context(path)
    params = flow["params"]

    def resolved(arg):
        if not isinstance(arg, dict):
            return str(arg)
        if "param" in arg:
            return params[arg["param"]]["raw"]
        return addresses[arg.get("node") or arg.get("asset")][0]

    answers = {}
    for p in params.values():
        if "read" in p:
            read = p["read"]
            args = tuple(resolved(a) for a in read.get("args", []) or [])
            key = (addresses[read["contract"]][0].lower(), read["getter"], args)
            answers[key] = (read.get("index", 0), p["raw"])
    calls = []

    def rpc(chain, args):
        calls.append(args)
        if args[0] == "block-number":
            return "999\n"
        if args[0] == "block":
            return "1798761600\n"  # 2027-01-01T00:00:00Z
        index, raw = answers[(args[3].lower(), args[4], tuple(args[5:]))]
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
        for index in (2, -1, True, "1"):
            with self.assertRaises(vfp.FlowError, msg=repr(index)):
                vfp.parse_cast_output(out, index)

    def test_cast_output_must_be_an_unsigned_integer(self):
        for out in ("false\n", "0xAbC\n", "-5\n", "1.5\n"):
            with self.assertRaisesRegex(vfp.FlowError, "not an unsigned integer"):
                vfp.parse_cast_output(out, 0)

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


class RpcTests(unittest.TestCase):
    def _proc(self, stdout, code=0):
        return mock.Mock(returncode=code, stdout=stdout, stderr="")

    def test_chain_id_is_checked_once_before_reads(self):
        with (
            mock.patch.object(vfp, "get_rpc_url", return_value="https://rpc.example"),
            mock.patch.object(vfp.subprocess, "run") as run,
        ):
            run.side_effect = [self._proc("1\n"), self._proc("7\n"), self._proc("8\n")]
            rpc = vfp.make_rpc({})
            self.assertEqual(rpc("ethereum", ["block-number"]), "7\n")
            self.assertEqual(rpc("ethereum", ["block-number"]), "8\n")
        self.assertEqual(run.call_args_list[0].args[0][:2], ["cast", "chain-id"])
        self.assertEqual(run.call_count, 3)

    def test_wrong_chain_is_rejected(self):
        with (
            mock.patch.object(vfp, "get_rpc_url", return_value="https://rpc.example"),
            mock.patch.object(vfp.subprocess, "run", return_value=self._proc("8453\n")),
        ):
            rpc = vfp.make_rpc({})
            with self.assertRaisesRegex(vfp.FlowError, "serves chain id 8453, not 1"):
                rpc("ethereum", ["block-number"])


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
                vfp.Result("gsm-usdc-buy-fee", "ethereum", 1, "1000", onchain="2000"),
                vfp.Result(
                    "sgho-supply-cap",
                    "ethereum",
                    1,
                    before["params"]["sgho-supply-cap"]["raw"],
                    onchain="1",
                ),
                vfp.Result("gsm-usdc-sell-fee", "ethereum", 1, "0", onchain="0"),
            ]
            vfp.write_back(path, results, {"ethereum": 30000000}, "2027-01-01")
            after = yaml.safe_load(path.read_text())
        self.assertEqual(after["params"]["gsm-usdc-buy-fee"]["raw"], "2000")
        self.assertEqual(after["params"]["sgho-supply-cap"]["raw"], "1")
        self.assertEqual(
            after["as_of"]["blocks"], [{"chain": "ethereum", "number": 30000000}]
        )
        self.assertEqual(str(after["as_of"]["date"]), "2027-01-01")
        for key in ("params", "as_of"):
            after.pop(key)
            before.pop(key)
        self.assertEqual(after, before)

    def test_write_targets_the_param_even_when_named_like_a_field(self):
        # A param called `limit` must not match another param's nested `limit:`.
        text = (
            "as_of:\n  date: 2026-01-01\n  blocks:\n    - { chain: ethereum, number: 1 }\n"
            'params:\n  fee:\n    raw: "1"\n    limit:\n      raw: "5"\n'
            '  limit:\n    raw: "3600"\nflows: []\n'
        )
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "x.yaml"
            path.write_text(text)
            vfp.write_back(
                path,
                [vfp.Result("limit", "ethereum", 1, "3600", onchain="7200")],
                {"ethereum": 2},
                "2026-02-01",
            )
            data = yaml.safe_load(path.read_text())
        self.assertEqual(data["params"]["fee"], {"raw": "1", "limit": {"raw": "5"}})
        self.assertEqual(data["params"]["limit"], {"raw": "7200"})

    def test_write_refuses_a_non_integer_and_leaves_the_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "aave-sgho.yaml"
            path.write_text(SGHO.read_text())
            with self.assertRaises(vfp.FlowError):
                vfp.write_back(
                    path,
                    [
                        vfp.Result(
                            "gsm-usdc-buy-fee", "ethereum", 1, "1000", onchain="false"
                        )
                    ],
                    {"ethereum": 2},
                    "2027-01-01",
                )
            self.assertEqual(path.read_text(), SGHO.read_text())

    def test_write_moves_as_of_in_a_file_without_params(self):
        text = "as_of:\n  date: 2026-01-01\n  blocks:\n    - { chain: ethereum, number: 1 }\nflows: []\n"
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "x.yaml"
            path.write_text(text)
            vfp.write_back(path, [], {"ethereum": 2}, "2026-02-01")
            data = yaml.safe_load(path.read_text())
        self.assertEqual(data["as_of"]["blocks"], [{"chain": "ethereum", "number": 2}])
        self.assertEqual(str(data["as_of"]["date"]), "2026-02-01")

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
