"""Fetch protocol asset dependencies from onchain data.

Usage: uv run scripts/dependencies/fetch_protocols.py

Fetches collateral/reserve assets for:
- Aave V3 Core: all reserves from Pool contract
- Compound V3: collateral assets from each Comet market
- Maple Finance: hardcoded from risk assessment report

Uses Etherscan API for onchain reads (no RPC required).
Outputs: scripts/dependencies/protocols.yaml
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

load_repo_env(__file__)
try:
    ETHERSCAN_API_KEY = get_explorer_api_key("ETHERSCAN")
except ValueError as exc:
    print(f"Error: {exc}")
    sys.exit(1)

OUTPUT_PATH = Path(__file__).parent / "protocols.yaml"

# Function selectors (keccak256 first 4 bytes)
SEL_GET_RESERVES_LIST = Web3.keccak(text="getReservesList()")[:4].hex()
SEL_SYMBOL = Web3.keccak(text="symbol()")[:4].hex()
SEL_NUM_ASSETS = Web3.keccak(text="numAssets()")[:4].hex()
SEL_GET_ASSET_INFO = Web3.keccak(text="getAssetInfo(uint8)")[:4].hex()
SEL_BASE_TOKEN = Web3.keccak(text="baseToken()")[:4].hex()

# Maps token symbols to their parent protocol for transitive dependency tracing
PROTOCOL_TOKENS: dict[str, str] = {
    # LSTs
    "wstETH": "Lido",
    "stETH": "Lido",
    "rETH": "Rocket Pool",
    "sfrxETH": "Frax",
    "cbETH": "Coinbase",
    "weETH": "EtherFi",
    "rsETH": "KelpDAO",
    "osETH": "StakeWise",
    "ETHx": "Stader",
    "ezETH": "Renzo",
    "pufETH": "Puffer",
    "rswETH": "Swell",
    "wOETH": "Origin",
    "tETH": "Treehouse",
    # Stablecoins / yield tokens
    "sUSDe": "Ethena",
    "USDe": "Ethena",
    "USDS": "Sky",
    "sUSDS": "Sky",
    "sDAI": "MakerDAO",
    "DAI": "MakerDAO",
    "GHO": "Aave",
    "LUSD": "Liquity",
    "crvUSD": "Curve",
    "FRAX": "Frax",
    "PYUSD": "PayPal",
    "eUSDe": "Ethena",
    "deUSD": "Elixir",
    "sdeUSD": "Elixir",
    "RLUSD": "Ripple",
    "USDtb": "Ethena",
    "mUSD": "Mountain",
    "USDG": "Paxos",
    "EURC": "Circle",
    "XAUt": "Tether",
    "syrupUSDT": "Maple",
    # Resolv
    "USR": "Resolv",
    "wstUSR": "Resolv",
    # RWA
    "USCC": "Superstate",
    "STRC": "Strategy Inc.",
    "USDY": "Ondo",
    # Delta-neutral synthetic dollars
    "USDM": "Monetrix",
    # Wrapped BTC
    "LBTC": "Lombard",
    "tBTC": "Threshold",
    "cbBTC": "Coinbase",
    "WBTC": "BitGo",
    "FBTC": "Ignition",
    "eBTC": "Badger",
    # Protocol tokens
    "AAVE": "Aave",
    "COMP": "Compound",
    "UNI": "Uniswap",
    "LINK": "Chainlink",
    "CRV": "Curve",
    "LDO": "Lido",
    "MKR": "MakerDAO",
    "RPL": "Rocket Pool",
    "ENS": "ENS",
    "SNX": "Synthetix",
    "BAL": "Balancer",
    "FXS": "Frax",
    "STG": "Stargate",
    "KNC": "Kyber",
    "1INCH": "1inch",
    # Base assets
    "USTB": "Superstate",
    "USDT": "Tether",
    "USDC": "Circle",
    "$M": "M0",
}

# Compound V3 Comet markets on Ethereum mainnet
COMPOUND_V3_MARKETS = {
    "compound_v3_usdc": {
        "name": "Compound V3 USDC",
        "address": "0xc3d688B66703497DAA19211EEdff47f25384cdc3",
    },
    "compound_v3_weth": {
        "name": "Compound V3 WETH",
        "address": "0xA17581A9E3356d9A858b789D68B4d866e593aE94",
    },
}


# --- Etherscan eth_call ---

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
            "apikey": ETHERSCAN_API_KEY,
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


def fetch_aave_v3_core() -> dict:
    """Fetch all Aave V3 Core reserves from the Pool contract."""
    print("Fetching Aave V3 Core reserves...")
    pool_address = "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2"

    raw = eth_call(pool_address, SEL_GET_RESERVES_LIST)
    (reserves,) = decode(["address[]"], raw)

    collateral = []
    for addr in reserves:
        symbol = get_symbol(addr)
        collateral.append({"asset": symbol, "address": addr})
        print(f"  {symbol}: {addr}")

    return {
        "name": "Aave V3 Core",
        "chain": "ethereum",
        "type": "lending_market",
        "address": pool_address,
        "collateral": collateral,
        "infrastructure": ["Chainlink"],
    }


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


def maple_data() -> dict:
    """Maple Finance dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Maple Finance (syrupUSDC)",
        "chain": "ethereum",
        "type": "lending",
        "address": "0x80ac24aA929eaF5013f6436cdA2a7ba190f5Cc0b",
        "report": "reports/report/maple-syrupusdc.md",
        "collateral": [
            {"asset": "BTC", "allocation": 53.92},
            {"asset": "XRP", "allocation": 25.38},
            {"asset": "USTB", "allocation": 16.16},
            {"asset": "LBTC", "allocation": 2.43},
            {"asset": "weETH", "allocation": 1.06},
            {"asset": "HYPE", "allocation": 1.05},
        ],
        "yield_sources": ["aave_v3_core", "sky"],
        "infrastructure": ["Chainlink"],
    }


def infinifi_data() -> dict:
    """InfiniFi dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "InfiniFi (siUSD)",
        "chain": "ethereum",
        "type": "stablecoin",
        "address": "0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB",
        "report": "reports/report/infinifi.md",
        "collateral": [
            {"asset": "USDC"},
            {"asset": "USDT"},
            {"asset": "USDe"},
            {"asset": "sUSDe"},
        ],
        "yield_sources": [
            # Liquid farms (instant withdrawal)
            {"protocol": "fluid", "assets": ["USDC"]},
            {"protocol": "euler", "assets": ["USDC"]},
            {
                "protocol": "aave_v3_core",
                "assets": ["USDC"],
                "label": "Aave v3 Horizon (aHorRwaUSDC)",
            },
            {"protocol": "spark", "assets": ["USDC"]},
            {
                "protocol": "aave_v3_core",
                "assets": ["USDC"],
                "label": "Aave v3 (aEthUSDC)",
            },
            # Illiquid farms (locked until maturity)
            {"protocol": "pendle", "assets": ["USDe", "sUSDe"]},
            {"protocol": "ethena", "assets": ["USDe", "sUSDe"]},
            {
                "protocol": "gauntlet",
                "assets": ["USDC"],
                "label": "Gauntlet Frontier (gtUSDa)",
            },
            {"protocol": "reservoir", "assets": ["USDC"], "label": "Reservoir wsrUSD"},
            {
                "protocol": "fasanara",
                "assets": ["USDC"],
                "label": "Fasanara Genesis Fund",
            },
            {"protocol": "tokemak", "assets": ["USDC"], "label": "Tokemak autoUSD"},
        ],
        "infrastructure": ["Chainlink"],
    }


def fluid_data() -> dict:
    """Fluid Lending Protocol dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Fluid Lending",
        "chain": "ethereum",
        "type": "lending",
        "address": "0x9Fb7b4477576Fe5B32be4C1843aFB1e55F251B33",
        "report": "reports/report/fluid.md",
        "collateral": [
            {"asset": "wstUSR"},
            {"asset": "USDC"},
            {"asset": "USDT"},
            {"asset": "WETH"},
            {"asset": "wstETH"},
            {"asset": "GHO"},
            {"asset": "sUSDS"},
            {"asset": "USDtb"},
        ],
        "infrastructure": [],
    }


def buck_data() -> dict:
    """BUCK (Bitcoin Dollar SavingsCoin) dependency data from risk assessment report (Mar 2026)."""
    return {
        "name": "BUCK",
        "chain": "ethereum",
        "type": "rwa_yield",
        "address": "0xdb13997f4D83EF343845d0bAEb27d1173dF8c224",
        "report": "reports/report/buck.md",
        "collateral": [
            {"asset": "USDC"},
            {"asset": "STRC"},
        ],
        "infrastructure": [],
    }


def kinetiq_data() -> dict:
    """Kinetiq kHYPE dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Kinetiq (kHYPE)",
        "chain": "hyperevm",
        "type": "liquid_staking",
        "address": "0xfd739d4e423301ce9385c1fb8850539d657c296d",
        "report": "reports/report/kinetiq-khype.md",
        "collateral": [
            {"asset": "HYPE"},
        ],
        "infrastructure": [],
    }


def midas_mhyper_data() -> dict:
    """Midas mHYPER dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Midas (mHYPER)",
        "chain": "ethereum",
        "type": "tokenized_fund",
        "address": "0x9b5528528656DBC094765E2abB79F293c21191B9",
        "report": "reports/report/midas-mhyper.md",
        "collateral": [
            {"asset": "USDC"},
        ],
        "yield_sources": [
            {"protocol": "aave_v3_core", "assets": ["USDe"]},
            {"protocol": "pendle", "assets": ["USDC"]},
            {"protocol": "morpho", "assets": ["USDC"]},
        ],
        "infrastructure": [],
    }


def origin_arm_data() -> dict:
    """Origin ARM dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Origin ARM (stETH/WETH)",
        "chain": "ethereum",
        "type": "yield_vault",
        "address": "0x85B78AcA6Deae198fBF201c82DAF6Ca21942acc6",
        "report": "reports/report/origin-arm.md",
        "collateral": [
            {"asset": "WETH"},
            {"asset": "stETH"},
        ],
        "yield_sources": [
            {
                "protocol": "morpho",
                "assets": ["WETH"],
                "label": "Morpho (Yearn WETH ARM vault)",
            },
        ],
        "infrastructure": ["Lido"],
    }


def resolv_wstusr_data() -> dict:
    """Resolv wstUSR dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Resolv (wstUSR)",
        "chain": "ethereum",
        "type": "stablecoin",
        "address": "0x1202F5C7b4B9E47a1A484E8B270be34dbbC75055",
        "report": "reports/report/resolv-wstusr.md",
        "collateral": [
            {"asset": "USR"},
        ],
        "infrastructure": [],
    }


def resolv_rlp_data() -> dict:
    """Resolv RLP dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Resolv (RLP)",
        "chain": "ethereum",
        "type": "insurance_tranche",
        "address": "0x4956b52aE2fF65D74CA2d61207523288e4528f96",
        "report": "reports/report/resolv-rlp.md",
        "collateral": [
            {"asset": "USDC"},
            {"asset": "USDT"},
            {"asset": "ETH"},
            {"asset": "stETH"},
            {"asset": "wstETH"},
            {"asset": "USCC"},
        ],
        "yield_sources": [
            {"protocol": "aave_v3_core", "assets": ["USDC"]},
            {"protocol": "fluid_lending", "assets": ["USDC"]},
        ],
        "infrastructure": ["Chainlink"],
    }


def fetch_spark() -> dict:
    """Fetch all Spark Lending reserves from the Pool contract (Aave V3 fork)."""
    print("Fetching Spark Lending reserves...")
    pool_address = "0xC13e21B648A5Ee794902342038FF3aDAB66BE987"

    raw = eth_call(pool_address, SEL_GET_RESERVES_LIST)
    (reserves,) = decode(["address[]"], raw)

    collateral = []
    for addr in reserves:
        symbol = get_symbol(addr)
        collateral.append({"asset": symbol, "address": addr})
        print(f"  {symbol}: {addr}")

    return {
        "name": "Spark Lending",
        "chain": "ethereum",
        "type": "lending_market",
        "address": pool_address,
        "collateral": collateral,
        "infrastructure": ["Chainlink", "Chronicle"],
    }


def spectra_data() -> dict:
    """Spectra Finance dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Spectra Finance",
        "chain": "ethereum",
        "type": "yield_tokenization",
        "address": "",
        "report": "reports/report/spectra-finance.md",
        "collateral": [],
        "infrastructure": ["Curve"],
    }


def stakedhype_data() -> dict:
    """StakedHYPE stHYPE dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "StakedHYPE (stHYPE)",
        "chain": "hyperevm",
        "type": "liquid_staking",
        "address": "0xfFaa4a3D97fE9107Cef8a3F48c069F577Ff76cC1",
        "report": "reports/report/stakedhype-sthype.md",
        "collateral": [
            {"asset": "HYPE"},
        ],
        "infrastructure": [],
    }


def unit_ubtc_data() -> dict:
    """Unit Bitcoin UBTC dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Unit (UBTC)",
        "chain": "hyperevm",
        "type": "bridge",
        "address": "0x9FDBdA0A5e284c32744D2f17Ee5c74B284993463",
        "report": "reports/report/unit-ubtc.md",
        "collateral": [
            {"asset": "BTC"},
        ],
        "infrastructure": [],
    }


def strata_data() -> dict:
    """Strata (srUSDe) dependency data from risk assessment report (Feb 2026)."""
    return {
        "name": "Strata (srUSDe)",
        "chain": "ethereum",
        "type": "tranched_vault",
        "address": "0x3d7d6fdf07EE548B939A80edbc9B2256d0cdc003",
        "report": "reports/report/strata-srusde.md",
        "collateral": [
            {"asset": "USDe"},
            {"asset": "sUSDe"},
            {"asset": "USDT"},
            {"asset": "USDC"},
            {"asset": "DAI"},
        ],
        "yield_sources": [
            {"protocol": "ethena", "assets": ["sUSDe"]},
        ],
        "infrastructure": ["Chainlink", "Aave"],
    }


def reserve_ethplus_data() -> dict:
    """Reserve Protocol ETH+ dependency data from risk assessment report (Dec 2025)."""
    return {
        "name": "Reserve Protocol (ETH+)",
        "chain": "ethereum",
        "type": "lst_basket",
        "address": "0xE72B141DF173b999AE7c1aDcbF60Cc9833Ce56a8",
        "report": "reports/report/reserve-ethplus.md",
        "collateral": [
            {"asset": "wstETH", "allocation": 50.04},
            {"asset": "rETH", "allocation": 21.04},
            {"asset": "sfrxETH", "allocation": 20.91},
            {"asset": "ETHx", "allocation": 8.02},
        ],
        "infrastructure": ["Chainlink"],
    }


def three_jane_usd3_data() -> dict:
    """3Jane (USD3) dependency data from risk assessment report."""
    return {
        "name": "3Jane (USD3)",
        "chain": "ethereum",
        "type": "private_credit",
        "address": "0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc",
        "report": "reports/report/3jane-usd3.md",
        "collateral": [
            {"asset": "USDC"},
        ],
        "yield_sources": [
            {"protocol": "aave_v3_core", "assets": ["USDC"]},
        ],
        "infrastructure": ["Reclaim Protocol", "EigenLayer"],
    }


def aave_sgho_data() -> dict:
    """Aave (sGHO) dependency data from risk assessment report."""
    return {
        "name": "Aave (sGHO)",
        "chain": "ethereum",
        "type": "stablecoin_savings_vault",
        "address": "0xE1753F2e00940cC31213dd92013cF019DFE4ca1d",
        "report": "reports/report/aave-sgho.md",
        "collateral": [
            {"asset": "GHO"},
        ],
        "yield_sources": [
            {
                "protocol": "aave_v3_core",
                "assets": ["USDC"],
                "label": "waEthUSDC via GHO GSM",
            },
        ],
        "infrastructure": ["Chainlink"],
    }


def across_protocol_data() -> dict:
    """Across Protocol (V2 LP Tokens) dependency data from risk assessment report."""
    return {
        "name": "Across Protocol (V2 LP Tokens)",
        "chain": "ethereum",
        "type": "bridge_liquidity_pool",
        "address": "0xc186fA914353c44b2E33eBE05f21846F1048bEda",
        "report": "reports/report/across-protocol.md",
        "collateral": [
            {"asset": "WETH"},
            {"asset": "USDC"},
            {"asset": "USDT"},
            {"asset": "DAI"},
            {"asset": "WBTC"},
        ],
        "infrastructure": ["UMA"],
    }


def apyx_apxusd_data() -> dict:
    """Apyx (apxUSD / apyUSD) dependency data from risk assessment report."""
    return {
        "name": "Apyx (apxUSD / apyUSD)",
        "chain": "ethereum",
        "type": "tokenized_yield",
        "address": "0x98a878B1CD98131b271883b390F68d2c90674665",
        "report": "reports/report/apyx-apxusd.md",
        "collateral": [
            {"asset": "STRC"},
            {"asset": "SATA"},
        ],
        "infrastructure": ["Curve", "Chainlink"],
    }


def cap_stcusd_data() -> dict:
    """Cap (stcUSD) dependency data from risk assessment report."""
    return {
        "name": "Cap (stcUSD)",
        "chain": "ethereum",
        "type": "stablecoin",
        "address": "0x88887bE419578051FF9F4eb6C858A951921D8888",
        "report": "reports/report/cap-stcusd.md",
        "collateral": [
            {"asset": "USDC"},
            {"asset": "wWTGXX"},
        ],
        "yield_sources": [
            {
                "protocol": "morpho",
                "assets": ["USDC"],
                "label": "Steakhouse Prime / Gauntlet USDC Prime",
            },
        ],
        "infrastructure": ["Symbiotic"],
    }


def gauntlet_gusda_data() -> dict:
    """Gauntlet USD Alpha (gtUSDa) dependency data from risk assessment report."""
    return {
        "name": "Gauntlet USD Alpha (gtUSDa)",
        "chain": "ethereum",
        "type": "yield_vault",
        "address": "0x3bd9248048df95db4fbd748c6cd99c1baa40bad0",
        "report": "reports/report/gauntlet-gusda.md",
        "collateral": [
            {"asset": "USDC"},
        ],
        "yield_sources": [
            {
                "protocol": "morpho",
                "assets": ["USDC"],
                "label": "Morpho USDC lending markets",
            },
        ],
        "infrastructure": ["Aera", "Circle CCTP"],
    }


def centrifuge_jaaa_data() -> dict:
    """Centrifuge (JAAA) dependency data from risk assessment report."""
    return {
        "name": "Centrifuge (JAAA)",
        "chain": "ethereum",
        "type": "tokenized_fund",
        "address": "0x5a0F93D040De44e78F251b03c43be9CF317Dcf64",
        "report": "reports/report/centrifuge-jaaa.md",
        "collateral": [
            {"asset": "USDC"},
            {"asset": "AAA CLO Tranches"},
        ],
        "infrastructure": ["Chronicle"],
    }


def fx_fxusd_data() -> dict:
    """f(x) Protocol (fxUSD) dependency data from risk assessment report."""
    return {
        "name": "f(x) Protocol (fxUSD)",
        "chain": "ethereum",
        "type": "stablecoin",
        "address": "0x085780639CC2cACd35E474e71f4d000e2405d8f6",
        "report": "reports/report/fx-fxusd.md",
        "collateral": [
            {"asset": "wstETH"},
            {"asset": "WBTC"},
        ],
        "yield_sources": [
            {
                "protocol": "aave_v3_core",
                "assets": ["USDC", "wstETH"],
                "label": "Stability Pool deployment",
            },
        ],
        "infrastructure": ["Chainlink", "Curve", "Uniswap", "Convex"],
    }


def kerneldao_hgeth_data() -> dict:
    """KernelDAO Kelp Gain (hgETH) dependency data from risk assessment report."""
    return {
        "name": "KernelDAO Kelp Gain (hgETH)",
        "chain": "ethereum",
        "type": "leveraged_restaking_vault",
        "address": "0xc824A08dB624942c5E5F330d56530cD1598859fD",
        "report": "reports/report/kerneldao-hgeth.md",
        "collateral": [
            {"asset": "rsETH"},
        ],
        "yield_sources": [
            {"protocol": "aave_v3_core", "assets": ["USDe", "ETH"]},
            {"protocol": "pendle", "assets": ["rsETH"]},
            {"protocol": "morpho", "assets": ["WETH"]},
        ],
        "infrastructure": ["EigenLayer", "Nexus Mutual"],
    }


def mezo_musd_data() -> dict:
    """Mezo (MUSD) dependency data from risk assessment report."""
    return {
        "name": "Mezo (MUSD)",
        "chain": "ethereum",
        "type": "cdp_stablecoin",
        "address": "0xdD468A1DDc392dcdbEf6db6e34E89AA338F9F186",
        "report": "reports/report/mezo-musd.md",
        "collateral": [
            {"asset": "tBTC"},
        ],
        "infrastructure": ["Wormhole", "Mezo"],
    }


def paxos_usdg_data() -> dict:
    """Paxos (USDG) dependency data from risk assessment report."""
    return {
        "name": "Paxos (USDG)",
        "chain": "ethereum",
        "type": "fiat_stablecoin",
        "address": "0xe343167631d89B6Ffc58B88d6b7fB0228795491D",
        "report": "reports/report/paxos-usdg.md",
        "collateral": [
            {"asset": "T-Bills"},
            {"asset": "Cash"},
        ],
        "infrastructure": ["LayerZero"],
    }


def re_reusd_data() -> dict:
    """Re Protocol (reUSD) dependency data from risk assessment report."""
    return {
        "name": "Re Protocol (reUSD)",
        "chain": "ethereum",
        "type": "tokenized_insurance",
        "address": "0x5086bf358635B81D8C47C66d1C8b9E567Db70c72",
        "report": "reports/report/re-reusd.md",
        "collateral": [
            {"asset": "sUSDe"},
            {"asset": "T-Bills"},
        ],
        "infrastructure": ["Chainlink", "LayerZero", "Fireblocks"],
    }


def royco_srroyusdc_data() -> dict:
    """Royco Dawn (srRoyUSDC) dependency data from risk assessment report."""
    return {
        "name": "Royco Dawn (srRoyUSDC)",
        "chain": "ethereum",
        "type": "async_credit_vault",
        "address": "0xcD9f5907F92818bC06c9Ad70217f089E190d2a32",
        "report": "reports/report/royco-srroyusdc.md",
        "collateral": [
            {"asset": "USDC"},
        ],
        "yield_sources": [
            {
                "protocol": "aave_v3_core",
                "assets": ["USDC"],
                "label": "liquidity reserve",
            },
        ],
        "infrastructure": ["Concrete", "Royco"],
    }


def superstate_ustb_data() -> dict:
    """Superstate (USTB) dependency data from risk assessment report."""
    return {
        "name": "Superstate (USTB)",
        "chain": "ethereum",
        "type": "tokenized_treasury",
        "address": "0x43415eB6ff9DB7E26A15b704e7A3eDCe97d31C4e",
        "report": "reports/report/superstate-ustb.md",
        "collateral": [
            {"asset": "T-Bills"},
            {"asset": "USDC"},
        ],
        "infrastructure": ["Chainlink"],
    }


def ondo_usdy_data() -> dict:
    """Ondo (USDY) dependency data from risk assessment report (Sep 2026).

    LLC-issued USDY is backed by T-bills; OGM-issued USDY is a liability of the
    pooled Ondo Stocks balance sheet (US equities, USDC/USDT, cash).
    """
    return {
        "name": "Ondo (USDY)",
        "chain": "ethereum",
        "type": "tokenized_treasury",
        "address": "0x96F6eF951840721AdBF46Ac996b59E0235CB985C",
        "report": "reports/report/ondo-usdy.md",
        "collateral": [
            {"asset": "T-Bills"},
            {"asset": "US Equities"},
            {"asset": "USDC", "address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"},
            {"asset": "USDT", "address": "0xdAC17F958D2ee523a2206206994597C13D831ec7"},
        ],
        "infrastructure": ["LayerZero", "Chainlink"],
    }


def flare_fxrp_data() -> dict:
    """Ethereum FXRP dependency data from the lending collateral assessment."""
    return {
        "name": "Flare (FXRP)",
        "chain": "ethereum",
        "type": "bridged_token",
        "address": "0xCE6170EA245dC8D1f275A710a062b70f125F0110",
        "report": "reports/report/flare-fxrp.md",
        "collateral": [{"asset": "XRP"}],
        "infrastructure": ["Flare FAssets", "Flare Data Connector", "LayerZero"],
    }


def venice_vvv_data() -> dict:
    """Venice VVV dependency data from the Morpho collateral assessment (Dec 2026).

    VVV is an unbacked utility token on Base, assessed as collateral in the
    Morpho Blue USDC/VVV market priced by Chainlink VVV/USD.
    """
    return {
        "name": "Venice (VVV)",
        "chain": "base",
        "type": "utility_token",
        "address": "0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf",
        "report": "reports/report/venice-vvv.md",
        "collateral": [],
        "infrastructure": ["Chainlink", "Morpho", "Aerodrome"],
    }


def monetrix_usdm_data() -> dict:
    """Monetrix (USDM) dependency data from risk assessment report (Nov 2026).

    USDM is minted 1:1 against native USDC on HyperEVM. Most backing sits on
    HyperCore as HYPE and BTC spot hedged with perp shorts, partly financed
    with borrowed USDC.
    """
    return {
        "name": "Monetrix (USDM)",
        "chain": "hyperevm",
        "type": "stablecoin",
        "address": "0xE2d2959f89B6389DeB624bF076Fe7D9E5401f377",
        "report": "reports/report/monetrix-usdm.md",
        "collateral": [
            {"asset": "USDC", "address": "0xb88339CB7199b77E23DB6E890353E22632Ba630f"},
            {"asset": "HYPE"},
            {"asset": "BTC"},
        ],
        "infrastructure": ["Hyperliquid", "Circle CoreDepositWallet"],
    }


def yearn_ysybold_data() -> dict:
    """Yearn ysyBOLD dependency data from risk assessment report (Dec 2026).

    ysyBOLD stakes yBOLD, a Yearn V3 vault that deposits BOLD into the three
    Liquity V2 Stability Pools. Liquidation collateral is sold for BOLD through
    per-strategy auctions priced off Liquity's Chainlink-based feeds and settled
    through CoW Protocol.
    """
    return {
        "name": "Yearn (ysyBOLD)",
        "chain": "ethereum",
        "type": "yield_vault",
        "address": "0x23346B04a7f55b8760E5860AA5A77383D63491cD",
        "report": "reports/report/yearn-ysybold.md",
        "collateral": [
            {"asset": "BOLD", "address": "0x6440f144b7e50D6a8439336510312d2F54beB01D"},
        ],
        "yield_sources": [
            {
                "protocol": "liquity_v2",
                "assets": ["BOLD"],
                "label": "Liquity V2 Stability Pools (WETH / wstETH / rETH)",
            },
        ],
        "infrastructure": ["Chainlink", "CoW Protocol"],
    }


def tangent_susg_data() -> dict:
    """Tangent (sUSG) dependency data from risk assessment report (Nov 2026).

    sUSG is an idle Yearn V3 vault holding USG; USG is a CDP stablecoin minted
    against Curve LP collateral wrapped in Convex, Stake DAO, and Curve gauges.
    """
    return {
        "name": "Tangent (sUSG)",
        "chain": "ethereum",
        "type": "yield_vault",
        "address": "0xf17d6f98a5c6eaa99d149079984119e0a4ef6900",
        "report": "reports/report/tangent-susg.md",
        "collateral": [
            {"asset": "USG", "address": "0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1"},
        ],
        "yield_sources": [
            {
                "protocol": "tangent",
                "assets": ["USG"],
                "label": "Discretionary weekly USG top-ups from Tangent revenue Safe (USG CDP markets on Curve/Convex/Stake DAO LP collateral)",
            },
        ],
        "infrastructure": [
            "Yearn V3",
            "Curve",
            "Convex",
            "Stake DAO",
            "Chainlink",
            "Redstone",
            "LayerZero",
        ],
    }


def tori_strusd_data() -> dict:
    """Tori Finance (strUSD) dependency data from risk assessment report (Dec 2026).

    strUSD is the ERC-4626 vault for staked trUSD. trUSD is backed mostly by
    offchain money-market instruments held with custodians and is bridged
    through Chainlink CCIP lock/release pools on Ethereum.
    """
    return {
        "name": "Tori Finance (strUSD)",
        "chain": "ethereum",
        "type": "stablecoin",
        "address": "0x280839980a7eD0D7717F64125fE241012E5F5815",
        "report": "reports/report/tori-strusd.md",
        "collateral": [
            {"asset": "trUSD", "address": "0xd0580192E98eA6CEB9c7b6191Ed2E27560911697"},
        ],
        "infrastructure": [
            "Chainlink CCIP",
            "Accountable",
            "Curve",
            "Fluid",
            "Morpho",
            "Redstone",
            "Chainlink",
        ],
    }


def saturn_data() -> dict:
    """Saturn (USDat) dependency data from risk assessment report (May 2026)."""
    return {
        "name": "Saturn (USDat)",
        "chain": "ethereum",
        "type": "stablecoin",
        "address": "0x23238f20b894f29041f48D88eE91131C395Aaa71",
        "report": "reports/report/saturn-usdat.md",
        "collateral": [
            {"asset": "$M", "address": "0x866a2bf4e572cbcf37d5071a7a58503bfb36be1b"},
        ],
        "infrastructure": ["Chainlink", "Fireblocks"],
    }


def alchemix_mixusdc_data() -> dict:
    """Alchemix mixUSDC (MYT) dependency data from risk assessment report (Nov 2026)."""
    return {
        "name": "Alchemix mixUSDC (MYT)",
        "chain": "ethereum",
        "type": "yield_vault",
        "address": "0x9B44efCa3e2a707B63Dc00CE79d646E5E5D24bA5",
        "report": "reports/report/alchemix-mixusdc.md",
        "collateral": [
            {"asset": "USDC", "address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"},
        ],
        "yield_sources": [
            {
                "protocol": "infinifi",
                "assets": ["USDC"],
                "label": "InfiniFi siUSD (40.4%)",
            },
            {
                "protocol": "yearn",
                "assets": ["USDC"],
                "label": "Yearn yvUSD (39.9%, liquidity adapter)",
            },
            {
                "protocol": "fluid_lending",
                "assets": ["USDC"],
                "label": "Fluid Lite USD vault (19.7%)",
            },
        ],
        "infrastructure": [
            "Morpho Vault V2",
            "Chainlink CCIP",
            "Circle CCTP",
            "LayerZero",
        ],
    }


def main():
    data: dict = {
        "protocol_tokens": PROTOCOL_TOKENS,
        "protocols": {},
    }

    # Aave V3 Core
    data["protocols"]["aave_v3_core"] = fetch_aave_v3_core()

    # Compound V3 markets
    for market_id, market_info in COMPOUND_V3_MARKETS.items():
        print(f"\nFetching {market_info['name']}...")
        market_data = fetch_compound_v3(market_info["address"])
        data["protocols"][market_id] = {
            "name": market_info["name"],
            "chain": "ethereum",
            "type": "lending_market",
            "address": market_info["address"],
            **market_data,
            "infrastructure": ["Chainlink"],
        }

    # Maple Finance
    data["protocols"]["maple"] = maple_data()

    # InfiniFi
    data["protocols"]["infinifi"] = infinifi_data()

    # Strata
    data["protocols"]["strata"] = strata_data()

    # Reserve Protocol ETH+
    data["protocols"]["reserve_ethplus"] = reserve_ethplus_data()

    # Fluid Lending
    data["protocols"]["fluid_lending"] = fluid_data()

    # BUCK
    data["protocols"]["buck"] = buck_data()

    # Kinetiq kHYPE
    data["protocols"]["kinetiq"] = kinetiq_data()

    # Midas mHYPER
    data["protocols"]["midas_mhyper"] = midas_mhyper_data()

    # Origin ARM
    data["protocols"]["origin_arm"] = origin_arm_data()

    # Resolv wstUSR
    data["protocols"]["resolv_wstusr"] = resolv_wstusr_data()

    # Resolv RLP
    data["protocols"]["resolv_rlp"] = resolv_rlp_data()

    # Spark Lending
    data["protocols"]["spark"] = fetch_spark()

    # Spectra Finance
    data["protocols"]["spectra"] = spectra_data()

    # StakedHYPE stHYPE
    data["protocols"]["stakedhype"] = stakedhype_data()

    # Unit Bitcoin UBTC
    data["protocols"]["unit_ubtc"] = unit_ubtc_data()

    # Manual entries reconciled from risk reports (one per report slug)
    data["protocols"]["three_jane_usd3"] = three_jane_usd3_data()
    data["protocols"]["aave_sgho"] = aave_sgho_data()
    data["protocols"]["across_protocol"] = across_protocol_data()
    data["protocols"]["alchemix_mixusdc"] = alchemix_mixusdc_data()
    data["protocols"]["apyx_apxusd"] = apyx_apxusd_data()
    data["protocols"]["cap_stcusd"] = cap_stcusd_data()
    data["protocols"]["gauntlet"] = gauntlet_gusda_data()
    data["protocols"]["centrifuge_jaaa"] = centrifuge_jaaa_data()
    data["protocols"]["fx_fxusd"] = fx_fxusd_data()
    data["protocols"]["kerneldao_hgeth"] = kerneldao_hgeth_data()
    data["protocols"]["mezo_musd"] = mezo_musd_data()
    data["protocols"]["paxos_usdg"] = paxos_usdg_data()
    data["protocols"]["re_reusd"] = re_reusd_data()
    data["protocols"]["royco_srroyusdc"] = royco_srroyusdc_data()
    data["protocols"]["superstate_ustb"] = superstate_ustb_data()
    data["protocols"]["saturn"] = saturn_data()
    data["protocols"]["ondo_usdy"] = ondo_usdy_data()
    data["protocols"]["monetrix_usdm"] = monetrix_usdm_data()
    data["protocols"]["flare_fxrp"] = flare_fxrp_data()
    data["protocols"]["venice_vvv"] = venice_vvv_data()
    data["protocols"]["yearn_ysybold"] = yearn_ysybold_data()
    data["protocols"]["tangent_susg"] = tangent_susg_data()
    data["protocols"]["tori_strusd"] = tori_strusd_data()

    # Write YAML
    with open(OUTPUT_PATH, "w") as f:
        yaml.dump(
            data, f, default_flow_style=False, sort_keys=False, allow_unicode=True
        )

    print(f"\nWritten to {OUTPUT_PATH}")
    for pid, pdata in data["protocols"].items():
        n = len(pdata.get("collateral", []))
        print(f"  {pdata['name']}: {n} collateral assets")


if __name__ == "__main__":
    main()
