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

    def test_live_fetchers_exist_in_protocols_yaml(self):
        protocols = yaml.safe_load(fetch_protocols.PROTOCOLS_PATH.read_text())[
            "protocols"
        ]
        for protocol_id in fetch_protocols.LIVE_FETCHERS:
            self.assertIn(protocol_id, protocols)
            self.assertIn("address", protocols[protocol_id])


if __name__ == "__main__":
    unittest.main()
