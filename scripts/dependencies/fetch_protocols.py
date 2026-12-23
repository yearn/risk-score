"""Refresh onchain collateral lists in protocols.yaml.

Usage: uv run scripts/dependencies/fetch_protocols.py

protocols.yaml is the hand-maintained source of truth for protocol
dependencies. This script re-reads only the collateral of the lending markets
listed in LIVE_FETCHERS from their contracts and writes it back. Every other
entry and field in the file is kept as it is.

Uses Etherscan API for onchain reads (no RPC required).
"""

import sys
import time
from pathlib import Path

import requests
import yaml
from eth_abi import decode, encode
from web3 import Web3

SCRIPTS_DIR = Path(__file__).resolve().parents[1]
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from env import get_explorer_api_key, load_repo_env  # noqa: E402

PROTOCOLS_PATH = Path(__file__).parent / "protocols.yaml"

# Function selectors (keccak256 first 4 bytes)
SEL_GET_RESERVES_LIST = Web3.keccak(text="getReservesList()")[:4].hex()
SEL_SYMBOL = Web3.keccak(text="symbol()")[:4].hex()
SEL_NUM_ASSETS = Web3.keccak(text="numAssets()")[:4].hex()
SEL_GET_ASSET_INFO = Web3.keccak(text="getAssetInfo(uint8)")[:4].hex()
SEL_BASE_TOKEN = Web3.keccak(text="baseToken()")[:4].hex()


# --- Etherscan eth_call ---

_api_key = ""
_call_count = 0


def eth_call(to: str, data: str) -> bytes:
    """Make an eth_call via Etherscan proxy API. Returns raw bytes."""
    global _call_count
    _call_count += 1
    # Etherscan free tier: 5 calls/sec
    if _call_count % 4 == 0:
        time.sleep(0.3)

    resp = requests.get(
        "https://api.etherscan.io/v2/api",
        params={
            "chainid": "1",
            "module": "proxy",
            "action": "eth_call",
            "to": to,
            "data": "0x" + data,
            "tag": "latest",
            "apikey": _api_key,
        },
        timeout=30,
    )
    result = resp.json().get("result", "0x")
    if not result or result == "0x":
        return b""
    return bytes.fromhex(result[2:])


# --- Helpers ---

# Tokens with non-standard symbol() (e.g., bytes32 instead of string)
_KNOWN_SYMBOLS: dict[str, str] = {
    "0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2": "MKR",
}

_symbol_cache: dict[str, str] = {}


def get_symbol(address: str) -> str:
    """Fetch ERC20 symbol via Etherscan eth_call."""
    addr = Web3.to_checksum_address(address)
    if addr in _KNOWN_SYMBOLS:
        _symbol_cache[addr] = _KNOWN_SYMBOLS[addr]
        return _KNOWN_SYMBOLS[addr]
    if addr in _symbol_cache:
        return _symbol_cache[addr]

    try:
        raw = eth_call(addr, SEL_SYMBOL)
        (symbol,) = decode(["string"], raw)
        _symbol_cache[addr] = symbol
    except Exception:
        _symbol_cache[addr] = f"UNKNOWN({addr[:10]})"

    return _symbol_cache[addr]


# --- Fetchers ---
# Each takes the entry's `address` and returns the fields to overwrite.


def fetch_aave_v3_reserves(pool_address: str) -> dict:
    """Fetch all reserves from an Aave V3 Pool contract (or a fork of it)."""
    raw = eth_call(pool_address, SEL_GET_RESERVES_LIST)
    (reserves,) = decode(["address[]"], raw)

    collateral = []
    for addr in reserves:
        symbol = get_symbol(addr)
        collateral.append({"asset": symbol, "address": addr})
        print(f"  {symbol}: {addr}")

    return {"collateral": collateral}


def fetch_compound_v3(comet_address: str) -> dict:
    """Fetch collateral assets from a Compound V3 Comet market."""
    # Base token
    raw = eth_call(comet_address, SEL_BASE_TOKEN)
    (base_addr,) = decode(["address"], raw)
    base_symbol = get_symbol(base_addr)

    # Number of collateral assets
    raw = eth_call(comet_address, SEL_NUM_ASSETS)
    (num_assets,) = decode(["uint8"], raw)

    collateral = []
    for i in range(num_assets):
        # Encode getAssetInfo(uint8 i)
        calldata = SEL_GET_ASSET_INFO + encode(["uint8"], [i]).hex()
        raw = eth_call(comet_address, calldata)
        # Decode tuple: (uint8 offset, address asset, address priceFeed, uint64 scale,
        #   uint128 borrowCF, uint128 liquidateCF, uint128 liquidationFactor, uint128 supplyCap)
        decoded = decode(
            [
                "uint8",
                "address",
                "address",
                "uint64",
                "uint128",
                "uint128",
                "uint128",
                "uint128",
            ],
            raw,
        )
        asset_addr = decoded[1]
        symbol = get_symbol(asset_addr)
        collateral.append({"asset": symbol, "address": asset_addr})
        print(f"  {symbol}: {asset_addr}")

    return {"base_asset": base_symbol, "collateral": collateral}


# protocols.yaml entries whose collateral is read onchain, by protocol ID.
# All are Ethereum mainnet contracts.
LIVE_FETCHERS = {
    "aave_v3_core": fetch_aave_v3_reserves,
    "compound_v3_usdc": fetch_compound_v3,
    "compound_v3_weth": fetch_compound_v3,
    "spark": fetch_aave_v3_reserves,
}


def refresh(data: dict) -> dict:
    """Overwrite the onchain-derived fields of the LIVE_FETCHERS entries in place."""
    for protocol_id, fetch in LIVE_FETCHERS.items():
        entry = data["protocols"][protocol_id]
        print(f"\nFetching {entry['name']}...")
        entry.update(fetch(entry["address"]))
    return data


def main():
    global _api_key
    load_repo_env(__file__)
    try:
        _api_key = get_explorer_api_key("ETHERSCAN")
    except ValueError as exc:
        print(f"Error: {exc}")
        sys.exit(1)

    data = refresh(yaml.safe_load(PROTOCOLS_PATH.read_text()))

    with open(PROTOCOLS_PATH, "w") as f:
        yaml.dump(
            data, f, default_flow_style=False, sort_keys=False, allow_unicode=True
        )

    print(f"\nWritten to {PROTOCOLS_PATH}")
    for protocol_id in LIVE_FETCHERS:
        entry = data["protocols"][protocol_id]
        print(f"  {entry['name']}: {len(entry['collateral'])} collateral assets")


if __name__ == "__main__":
    main()
