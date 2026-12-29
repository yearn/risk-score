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

SCRIPTS_DIR = Path(__file__).resolve().parents[1]
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from env import get_explorer_api_key, load_repo_env  # noqa: E402

PROTOCOLS_PATH = Path(__file__).parent / "protocols.yaml"

# Function selectors: first 4 bytes of keccak256(signature), as `cast sig` prints them
SEL_GET_RESERVES_LIST = "d1946dbc"  # getReservesList()
SEL_SYMBOL = "95d89b41"  # symbol()
SEL_NUM_ASSETS = "a46fe83b"  # numAssets()
SEL_GET_ASSET_INFO = "c8c7fe6b"  # getAssetInfo(uint8)
SEL_BASE_TOKEN = "c55dae63"  # baseToken()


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


# --- ABI decoding ---
# The calls below return only static words, an address[] or a string, so a few
# small decoders cover them. They are strict: a short, mis-pointed or badly
# padded response raises instead of decoding to an empty or truncated value.


def _word(raw: bytes, index: int) -> int:
    """Return the 32-byte word at `index` as an unsigned int."""
    chunk = raw[32 * index : 32 * index + 32]
    if len(chunk) != 32:
        raise ValueError(f"no word {index} in a {len(raw)}-byte response")
    return int.from_bytes(chunk, "big")


def _uint(raw: bytes, index: int, bits: int) -> int:
    """Return the word at `index` as a uint of `bits` bits."""
    value = _word(raw, index)
    if value >> bits:
        raise ValueError(f"word {index} does not fit in uint{bits}")
    return value


def _to_address(value: int) -> str:
    return f"0x{value:040x}"


def _address(raw: bytes, index: int) -> str:
    """Return the word at `index` as a lowercase 0x address."""
    return _to_address(_uint(raw, index, 160))


def decode_static(raw: bytes, *bits: int) -> list[int]:
    """Decode a response of exactly one static word per width in `bits`.

    Each word is read as a uint of that width (160 for an address).
    """
    if len(raw) != 32 * len(bits):
        raise ValueError(f"expected {len(bits)} words, got {len(raw)} bytes")
    return [_uint(raw, index, width) for index, width in enumerate(bits)]


def _dynamic_length(raw: bytes) -> int:
    """Return the length word of a response holding one dynamic value."""
    if _word(raw, 0) != 32:
        raise ValueError("dynamic value does not start at offset 0x20")
    return _word(raw, 1)


def decode_address_array(raw: bytes) -> list[str]:
    """Decode a returned `address[]`."""
    return [_address(raw, 2 + i) for i in range(_dynamic_length(raw))]


def decode_string(raw: bytes) -> str:
    """Decode a returned `string`."""
    length = _dynamic_length(raw)
    padded_length = -(-length // 32) * 32
    padded = raw[64 : 64 + padded_length]
    if len(padded) != padded_length or any(padded[length:]):
        raise ValueError("string is truncated or badly padded")
    return padded[:length].decode("utf-8")


# --- Helpers ---

# Tokens with non-standard symbol() (e.g., bytes32 instead of string)
_KNOWN_SYMBOLS: dict[str, str] = {
    "0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2": "MKR",
}

_symbol_cache: dict[str, str] = {}


def get_symbol(address: str) -> str:
    """Fetch ERC20 symbol via Etherscan eth_call."""
    addr = address.lower()
    if addr in _KNOWN_SYMBOLS:
        _symbol_cache[addr] = _KNOWN_SYMBOLS[addr]
        return _KNOWN_SYMBOLS[addr]
    if addr in _symbol_cache:
        return _symbol_cache[addr]

    try:
        _symbol_cache[addr] = decode_string(eth_call(addr, SEL_SYMBOL))
    except Exception:
        _symbol_cache[addr] = f"UNKNOWN({addr[:10]})"

    return _symbol_cache[addr]


# --- Fetchers ---
# Each takes the entry's `address` and returns the fields to overwrite.


def fetch_aave_v3_reserves(pool_address: str) -> dict:
    """Fetch all reserves from an Aave V3 Pool contract (or a fork of it)."""
    collateral = []
    for addr in decode_address_array(eth_call(pool_address, SEL_GET_RESERVES_LIST)):
        symbol = get_symbol(addr)
        collateral.append({"asset": symbol, "address": addr})
        print(f"  {symbol}: {addr}")

    return {"collateral": collateral}


# getAssetInfo(uint8) returns (uint8 offset, address asset, address priceFeed,
# uint64 scale, uint128 borrowCF, uint128 liquidateCF, uint128 liquidationFactor,
# uint128 supplyCap). The asset is the second word.
ASSET_INFO_BITS = (8, 160, 160, 64, 128, 128, 128, 128)


def fetch_compound_v3(comet_address: str) -> dict:
    """Fetch collateral assets from a Compound V3 Comet market."""
    (base_token,) = decode_static(eth_call(comet_address, SEL_BASE_TOKEN), 160)
    base_symbol = get_symbol(_to_address(base_token))
    (num_assets,) = decode_static(eth_call(comet_address, SEL_NUM_ASSETS), 8)

    collateral = []
    for i in range(num_assets):
        raw = eth_call(comet_address, f"{SEL_GET_ASSET_INFO}{i:064x}")
        asset_addr = _to_address(decode_static(raw, *ASSET_INFO_BITS)[1])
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
        fields = fetch(entry["address"])
        if not fields["collateral"]:
            raise ValueError(f"{protocol_id}: onchain read returned no collateral")
        entry.update(fields)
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
