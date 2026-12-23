import copy
import unittest
from unittest import mock

import yaml

import scripts.dependencies.fetch_protocols as fetch_protocols


class RefreshTests(unittest.TestCase):
    def test_refresh_only_overwrites_fetched_fields(self):
        data = {
            "protocol_tokens": {"USDC": "Circle"},
            "protocols": {
                "aave_v3_core": {
                    "name": "Aave V3 Core",
                    "address": "0xpool",
                    "collateral": [{"asset": "OLD", "address": "0xold"}],
                    "infrastructure": ["Chainlink"],
                },
                "maple": {
                    "name": "Maple",
                    "report": "reports/report/maple-syrupusdc.md",
                    "collateral": [{"asset": "USDC", "allocation": 100.0}],
                },
            },
        }
        before = copy.deepcopy(data)
        fetched = {"collateral": [{"asset": "WETH", "address": "0xweth"}]}
        fetcher = mock.Mock(return_value=fetched)

        with mock.patch.dict(
            fetch_protocols.LIVE_FETCHERS, {"aave_v3_core": fetcher}, clear=True
        ):
            fetch_protocols.refresh(data)

        fetcher.assert_called_once_with("0xpool")
        self.assertEqual(
            data["protocols"]["aave_v3_core"],
            {**before["protocols"]["aave_v3_core"], **fetched},
        )
        self.assertEqual(data["protocols"]["maple"], before["protocols"]["maple"])
        self.assertEqual(data["protocol_tokens"], before["protocol_tokens"])
        self.assertEqual(list(data["protocols"]), list(before["protocols"]))

    def test_refresh_refuses_an_empty_collateral_list(self):
        data = {
            "protocols": {
                "spark": {
                    "name": "Spark",
                    "address": "0xpool",
                    "collateral": [{"asset": "WETH", "address": "0xweth"}],
                }
            }
        }
        before = copy.deepcopy(data)
        # A zero word is what a broken or non-Aave contract returns for getReservesList().
        with (
            mock.patch.dict(
                fetch_protocols.LIVE_FETCHERS,
                {"spark": fetch_protocols.fetch_aave_v3_reserves},
                clear=True,
            ),
            mock.patch.object(fetch_protocols, "eth_call", return_value=bytes(32)),
            self.assertRaisesRegex(ValueError, "offset 0x20"),
        ):
            fetch_protocols.refresh(data)
        with (
            mock.patch.dict(
                fetch_protocols.LIVE_FETCHERS,
                {"spark": lambda _address: {"collateral": []}},
                clear=True,
            ),
            self.assertRaisesRegex(ValueError, "no collateral"),
        ):
            fetch_protocols.refresh(data)
        self.assertEqual(data, before)

    def test_live_fetchers_exist_in_protocols_yaml(self):
        protocols = yaml.safe_load(fetch_protocols.PROTOCOLS_PATH.read_text())[
            "protocols"
        ]
        for protocol_id in fetch_protocols.LIVE_FETCHERS:
            self.assertIn(protocol_id, protocols)
            self.assertIn("address", protocols[protocol_id])


WETH = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"
WSTETH = "0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0"


def words(*hex_words: str) -> bytes:
    return b"".join(bytes.fromhex(w.rjust(64, "0")) for w in hex_words)


class DecodeTests(unittest.TestCase):
    def test_decodes_address_array(self):
        raw = words("20", "2", WETH[2:], WSTETH[2:])
        self.assertEqual(fetch_protocols.decode_address_array(raw), [WETH, WSTETH])
        self.assertEqual(fetch_protocols.decode_address_array(words("20", "0")), [])

    def test_decodes_string(self):
        raw = words("20", "4") + b"USDC".ljust(32, b"\0")
        self.assertEqual(fetch_protocols.decode_string(raw), "USDC")

    def test_decodes_static_words(self):
        raw = words("3", WSTETH[2:])
        self.assertEqual(
            fetch_protocols.decode_static(raw, 8, 160), [3, int(WSTETH, 16)]
        )
        for name, bad in {
            "missing word": raw[:32],
            "extra word": raw + bytes(32),
            "partial word": raw + b"\0",
            "empty": b"",
        }.items():
            with self.subTest(static=name), self.assertRaises(ValueError):
                fetch_protocols.decode_static(bad, 8, 160)

    def test_compound_fetch_rejects_a_truncated_asset_info(self):
        asset_info = words("0", WSTETH[2:], "1", "2", "3", "4", "5", "6")
        symbol = words("20", "6") + b"wstETH".ljust(32, b"\0")

        def comet(truncate_to):
            def eth_call(_to, data):
                if data == fetch_protocols.SEL_BASE_TOKEN:
                    return words(WETH[2:])
                if data == fetch_protocols.SEL_NUM_ASSETS:
                    return words("1")
                if data.startswith(fetch_protocols.SEL_GET_ASSET_INFO):
                    return asset_info[:truncate_to]
                return symbol

            return mock.patch.object(fetch_protocols, "eth_call", side_effect=eth_call)

        fetch_protocols._symbol_cache.clear()
        with comet(truncate_to=None):
            self.assertEqual(
                fetch_protocols.fetch_compound_v3("0xcomet"),
                {
                    "base_asset": "wstETH",
                    "collateral": [{"asset": "wstETH", "address": WSTETH}],
                },
            )
        # Two of the eight words still hold the asset address.
        with comet(truncate_to=64), self.assertRaisesRegex(ValueError, "8 words"):
            fetch_protocols.fetch_compound_v3("0xcomet")
        fetch_protocols._symbol_cache.clear()

    def test_malformed_responses_raise_instead_of_decoding_to_empty(self):
        dirty = "ff" + "00" * 11 + WETH[2:]
        bad_arrays = {
            "empty": b"",
            "zero offset": bytes(32),
            "zero offset and length": bytes(64),
            "offset past the head": words("40", "0", "0"),
            "unaligned offset": words("21", "0", "0"),
            "fewer items than the length": words("20", "2", WETH[2:]),
            "dirty address padding": words("20", "1", dirty),
        }
        for name, raw in bad_arrays.items():
            with self.subTest(array=name), self.assertRaises(ValueError):
                fetch_protocols.decode_address_array(raw)

        usdc = b"USDC".ljust(32, b"\0")
        bad_strings = {
            "empty": b"",
            "short": b"\x01" * 31,
            "zero offset": bytes(32),
            "bytes32 symbol": b"MKR".ljust(32, b"\0"),
            "longer than the data": words("20", "40") + usdc,
            "unpadded tail": words("20", "4") + b"USDC",
            "dirty padding": words("20", "4") + b"USDC".ljust(32, b"\x01"),
        }
        for name, raw in bad_strings.items():
            with self.subTest(string=name), self.assertRaises(ValueError):
                fetch_protocols.decode_string(raw)

        with self.assertRaises(ValueError):
            fetch_protocols._uint(words("100"), 0, 8)
        with self.assertRaises(ValueError):
            fetch_protocols._address(words(dirty), 0)

    def test_unreadable_symbol_falls_back_to_unknown(self):
        fetch_protocols._symbol_cache.clear()
        with mock.patch.object(fetch_protocols, "eth_call", return_value=b""):
            self.assertEqual(fetch_protocols.get_symbol(WETH), "UNKNOWN(0xc02aaa39)")
            self.assertEqual(
                fetch_protocols.get_symbol(
                    "0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2"
                ),
                "MKR",
            )
        fetch_protocols._symbol_cache.clear()


if __name__ == "__main__":
    unittest.main()
