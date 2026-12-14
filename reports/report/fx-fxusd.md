# Protocol Risk Assessment: f(x) Protocol — fxUSD

- **Assessment Date:** May 13, 2026 (Updated: December 5, 2026)
- **Token:** fxUSD (f(x) USD)
- **Chain:** Ethereum
- **Token Address:** [`0x085780639CC2cACd35E474e71f4d000e2405d8f6`](https://etherscan.io/address/0x085780639CC2cACd35E474e71f4d000e2405d8f6)
- **Final Score: 2.50/5.0**

- **Snapshot provenance:** Ethereum [26,563,090](https://etherscan.io/block/26563090), hash `0x89dd8237519479ead22102d25618af750272e61e25228c6d5a7beb954b61670a`; Base [66,363,481](https://basescan.org/block/66363481), hash `0x0357b30e8d3ce265643c340d76992321e04f107d438b3af6cd79a2d6865ca1c7`. Both blocks are from December 5, 2026, 09:31:11 UTC. See [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749) and [October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json).

## Overview + Links

fxUSD is a **decentralized stablecoin** issued by the f(x) Protocol (built by AladdinDAO) that maintains its USD peg through a dual-token system splitting yield-bearing collateral into a stable component (fxUSD) and leveraged components (xPOSITION/sPOSITION). The active V2 system accepts **wstETH and WBTC** as collateral, enabling users to mint fxUSD at 0% ongoing interest through the fxMINT product, or to take leveraged long/short positions. Older sfrxETH and other ETH-LST contracts belong to legacy V1 or separate f(x) markets and are not current V2 fxUSD mint collateral.

**Key mechanism — the f(x) Invariant:**
The current V2 invariant balances all position types: `Collateral - Borrowed Collateral = fxUSD (Long) + fxUSD (Short) + xPOSITION + sPOSITION`. Collateral (wstETH and WBTC) is split into a stable component (fxUSD) and leveraged components — xPOSITIONs (leveraged longs) absorb upward volatility while sPOSITIONs (leveraged shorts) borrow collateral against fxUSD. When prices fluctuate, the leveraged positions absorb volatility, keeping fxUSD stable. The system supports up to ~7x leverage on ETH/BTC.

**Yearn use cases (from issue #116):**
1. **yvBTC vault strategies** — deposit BTC collateral and borrow fxUSD via fxMINT at 0% annual interest (one-time ~0.5% fee)
2. **fxUSD vault** — similar to existing crvUSD and BOLD vaults, enabling treasury diversification into DeFi-native stablecoins

**Key metrics (December 5, 2026):**

- **Canonical fxUSD supply:** 12.61M
- **Peg-gate price:** $1.000351 in USD terms (Curve EMA 1.000560 USDC per fxUSD)
- **Protocol TVL:** $26.98M at 00:00 UTC ([DeFiLlama daily series](https://api.llama.fi/protocol/fx-protocol))
- **V2 collateralization:** 144.3% ($18.19M of collateral against 12.61M fxUSD of debt at par)
- **Primary DEX liquidity:** $7.00M in Curve USDC/fxUSD
- **fxSAVE total assets:** 24.25M fxSP (95.4% of fxSP supply)
- **fxMINT ETH/BTC opening and closing fees:** 0.5% and 0.2%
- **fxUSD launch:** February 23, 2024

**Links:**

- [f(x) Protocol Documentation](https://fxprotocol.gitbook.io/fx-docs)
- [f(x) Protocol App](https://fx.aladdin.club)
- [f(x) Protocol Live Statistics](https://fx.aladdin.club/v2/statistics)
- [GitHub — fx-protocol-contracts](https://github.com/AladdinDAO/fx-protocol-contracts)
- [GitHub — aladdin-v3-contracts](https://github.com/AladdinDAO/aladdin-v3-contracts)
- [Audit Reports](https://fxprotocol.gitbook.io/fx-docs/risk-management/audit-reports)
- [Risk Framework](https://fxprotocol.gitbook.io/fx-docs/risk-management/risk-framework)
- [DeFi Llama: fx Protocol](https://defillama.com/protocol/fx-protocol)
- [LlamaRisk — xETH/fETH Assessment](https://www.llamarisk.com/research/archive-llamarisk-asset-risk-assessment-xeth-feth)
- [ChainSecurity — Flash Loan Vulnerability Disclosure](https://www.chainsecurity.com/blog/f-x-protocol-circumventing-access-control-with-a-double-flash-loan-attack)

## Contract Addresses

### Core Token Contracts

| Contract | Address | Type |
|----------|---------|------|
| fxUSD | [`0x085780639CC2cACd35E474e71f4d000e2405d8f6`](https://etherscan.io/address/0x085780639CC2cACd35E474e71f4d000e2405d8f6) | TransparentUpgradeableProxy (impl: FxUSDRegeneracy [`0xf729422d68c2cf00574fb5712972454cf402a9b1`](https://etherscan.io/address/0xf729422d68c2cf00574fb5712972454cf402a9b1)) |
| FXN (governance token) | [`0x365AccFCa291e7D3914637ABf1F7635dB165Bb09`](https://etherscan.io/address/0x365AccFCa291e7D3914637ABf1F7635dB165Bb09) | ERC-20 |
| veFXN | [`0xEC6B8A3F3605B083F7044C0F31f2cac0caf1d469`](https://etherscan.io/address/0xEC6B8A3F3605B083F7044C0F31f2cac0caf1d469) | Vote-escrowed FXN |

### V2 Collateral (PoolManager — Primary Custodian)

In V2, **all position collateral is accounted for by the PoolManager contract** — individual pool contracts (xstETH, xWBTC) are accounting/NFT contracts only and hold zero tokens. The manager normally custodies the tokens directly, except collateral borrowed by registered sPOSITION pools or deliberately deployed through a configured strategy.

| Contract | Address | Role |
|----------|---------|------|
| PoolManager (Long) | [`0x250893CA4Ba5d05626C785e8da758026928FCD24`](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24) | Custodies all V2 collateral, manages xPOSITION/fxMINT |
| ShortPoolManager | [`0xaCDc0AB51178d0Ae8F70c1EAd7d3cF5421FDd66D`](https://etherscan.io/address/0xaCDc0AB51178d0Ae8F70c1EAd7d3cF5421FDd66D) | Manages sPOSITION positions (borrows collateral from PoolManager) |

**Collateral accounted for by PoolManager (December 5, 2026):**

| Asset | Amount | USD Value | Pool debt | Pool CR |
|-------|--------|-----------|-----------|---------|
| wstETH (xstETH pool [`0x6ecfa38fee8a5277b91efda204c235814f0122e8`](https://etherscan.io/address/0x6ecfa38fee8a5277b91efda204c235814f0122e8)) | ~3,605.96 wstETH | ~$6.27M | ~4,322,801 fxUSD | ~145.0% |
| WBTC (xWBTC pool [`0xab709e26fa6b0a30c119d8c55b887ded24952473`](https://etherscan.io/address/0xab709e26fa6b0a30c119d8c55b887ded24952473)) | ~268.91 WBTC | ~$11.93M | ~8,289,169 fxUSD | ~143.9% |
| **Total** | | **~$18.19M** | **~12,611,969 fxUSD** | |

**Overall V2 collateralization ratio: 144.3%.** Valuation uses raw collateral times the anchor price ($1,389.54 per stETH and $44,354.23 per WBTC). WBTC accounts for 65.6% of collateral value and 65.7% of debt. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)

Long pools cap new debt at 85.5% LTV per position, start rebalancing at 88%, and liquidate at 95%. Short pools read 87.5%, 90%, and 95%, respectively. At fixed debt, the long pools would reach 88% aggregate LTV after about a 21% fall in their collateral prices. Higher-LTV positions reach the per-position threshold sooner.

**Supply reconciliation:** 12,612,043.163139 canonical fxUSD equals 12,611,969.456914 V2 long-pool debt plus 73.706225 legacy supply to the shown precision. Base supply is represented by escrow already included in canonical supply. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)

**Short leg:** The stETH and WBTC short pools account for about 20,147 and 59,382 fxUSD of short-position collateral. Their credit notes record 6.77 wstETH and 0.6802 WBTC borrowed from PoolManager. PoolManager held 3,601.04 wstETH and 268.36 WBTC directly. Short borrowing and protocol accounting explain the differences from accounting balances. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)

**Legacy readings:** fxUSD legacy NAV is $1.00 and the legacy undercollateralization flag is false. V2 backing is monitored via PoolManager.

### Legacy V1 Treasury Contracts (Minimal Remaining Value)

| Treasury | Address | Base Token | Remaining Value |
|----------|---------|------------|----------------|
| stETH Treasury | [Treasury](https://etherscan.io/address/0xED803540037B0ae069c93420F89Cd653B6e3Df1f) | wstETH | 3.39 wstETH, 1,836% reported CR |
| sfrxETH Treasury | [Treasury](https://etherscan.io/address/0xcfEEfF214b256063110d3236ea12Db49d2dF2359) | sfrxETH | 58.62 sfrxETH, 9,543% reported CR |

### Reserve Pool

| Contract | Address | Holdings |
|----------|---------|----------|
| Reserve Pool | [Reserve Pool](https://etherscan.io/address/0xE93F5DD55eC9bdAbbba5eA88E4b4f3C253ee45Ed) | 18.31 wstETH + 0.6602 WBTC + 1,310 fxUSD |

### Market & Infrastructure Contracts

| Contract | Address | Purpose |
|----------|---------|---------|
| PegKeeper | [`0x50562fe7e870420F5AAe480B7F94EB4ace2fcd70`](https://etherscan.io/address/0x50562fe7e870420F5AAe480B7F94EB4ace2fcd70) | Maintains fxUSD peg via Stability Pool |
| PoolConfiguration | [Configuration](https://etherscan.io/address/0x16b334f2644cc00b85DB1A1efF0C2C395e00C28d) | Reads the live fxUSD oracle for borrowing, funding, and collateral redemption |
| FxUSDPriceOracle | [Peg-gate oracle](https://etherscan.io/address/0x3eC677Ba393f2257ED0E1d37aA8442EB7F0953Fa) | Curve EMA converted to USD using Chainlink USDC/USD. Timelock holds the admin role. |
| ProxyAdmin | [`0x9b54b7703551d9d0ced177a78367560a8b2edda4`](https://etherscan.io/address/0x9b54b7703551d9d0ced177a78367560a8b2edda4) | Controls all proxy upgrades; owned by TimelockController (since April 20, 2026) |
| TimelockController | [`0x68863fb8855b04509a835082478D6E3D0bE4E61a`](https://etherscan.io/address/0x68863fb8855b04509a835082478D6E3D0bE4E61a) | 3-day (259,200s) minimum delay; owns ProxyAdmin and both price oracles; PROPOSER/CANCELLER = 6/9 multisig, EXECUTOR = 6/9 multisig and `address(0)` |
| GatewayRouter | [`0xA5e2Ec4682a32605b9098Ddd7204fe84Ab932fE4`](https://etherscan.io/address/0xA5e2Ec4682a32605b9098Ddd7204fe84Ab932fE4) | User-facing router |
| GaugeController | [`0xe60eB8098B34eD775ac44B1ddE864e098C6d7f37`](https://etherscan.io/address/0xe60eB8098B34eD775ac44B1ddE864e098C6d7f37) | FXN emissions gauge voting |
| StETHPriceOracle | [`0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb`](https://etherscan.io/address/0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb) | Live oracle for the xstETH pool; 1% max price deviation. `owner()` = TimelockController since October 5, 2026 |
| WBTCPriceOracle | [`0xb3c90e64EB6f456A5F5C17Aa99b6aecA6f4a6390`](https://etherscan.io/address/0xb3c90e64EB6f456A5F5C17Aa99b6aecA6f4a6390) | Live oracle for the xWBTC pool; 2% max price and WBTC/BTC deviation. `owner()` = TimelockController since October 5, 2026 |
| AaveV3Strategy (wstETH) | [`0xFd3A6540e21D0E285f88FBFd904883B23e08F5C8`](https://etherscan.io/address/0xFd3A6540e21D0E285f88FBFd904883B23e08F5C8) | Configured PoolManager wstETH strategy, 100,000 wstETH capacity; currently holds 0 |
| AaveV3CompoundStrategy (USDC) | [USDC strategy](https://etherscan.io/address/0xd023Aac0e2D46c93d4c6e8e2A449bF2d4687804f) | 100M USDC cap; reports 10.42M USDC deployed |

### Stability Pool & fxSAVE

| Contract | Address | Purpose |
|----------|---------|---------|
| fxSP (Stability Pool) | [fxSP](https://etherscan.io/address/0x65C9A641afCEB9C0E6034e558A319488FA0FA3be) | 8.13M fxUSD + 17.58M USDC, including Aave strategy assets |
| fxSAVE | [fxSAVE](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39) | Auto-compounding vault with 24.25M fxSP, 95.4% of fxSP shares |

### Ethereum ↔ Base Bridge

fxUSD uses the standard LayerZero V2 **lock-and-mint representation** model documented in the [official SDK](https://github.com/AladdinDAO/fx-sdk/blob/main/README.md#bridge-base---ethereum) and [route configuration](https://github.com/AladdinDAO/fx-sdk/blob/main/src/configs/layerzero.ts). Canonical Ethereum fxUSD is locked in the adapter; the Base OFT burns and mints only the remote representation. The adapter has no authority to mint canonical Ethereum fxUSD.

| Contract | Chain | Address | Role |
|----------|-------|---------|------|
| FxUSDOFTAdaptor | Ethereum | [`0xA07d8cc424421cC2bce0544a65481376f010A438`](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438) | Escrows canonical fxUSD; held 39,177.002204 fxUSD (0.31% of supply) at the snapshot block |
| fxUSD OFT | Base | [`0x55380fe7A1910dFf29A47B622057ab4139DA42C5`](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) | Bridged Base representation; total supply exactly matched Ethereum escrow |
| LayerZero EndpointV2 | Ethereum / Base | [`0x1a44076050125825900e736c501f859c50fE728c`](https://etherscan.io/address/0x1a44076050125825900e736c501f859c50fE728c) | Authenticates and delivers OFT messages |
| Base bridge-owner Safe | Base | [`0x44E4158d93ACCf19F7B97a28B88A26DfF3c3D6d2`](https://basescan.org/address/0x44E4158d93ACCf19F7B97a28B88A26DfF3c3D6d2) | 3-of-4 Safe owning the Base OFT; Ethereum adapter is owned by the operational 6-of-9 Safe |

### Governance

| Contract | Address | Configuration |
|----------|---------|---------------|
| Operational Multisig | [`0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF`](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF) | 6-of-9 Gnosis Safe (v1.3.0), 806 nonce |
| Emergency Multisig | [`0x28c921adAC4c1072658eB01a28DA06b5F651eF62`](https://etherscan.io/address/0x28c921adAC4c1072658eB01a28DA06b5F651eF62) | 3-of-4 Gnosis Safe; pause, pool-oracle replacement and strategy funding without a timelock; 470 nonce |
| fxSAVE Administrator | [`0xa0fb…4e99`](https://etherscan.io/address/0xa0fb1b11cca5871fb0225b64308e249b97804e99) | Separate 6-of-9 Safe with the same nine owner addresses as the operational Safe; holds fxSAVE `DEFAULT_ADMIN_ROLE` directly |

### DEX Liquidity Pools

| Pool | Address | Composition |
|------|---------|-------------|
| Curve USDC/fxUSD | [`0x5018BE882DccE5E3F2f3B0913AE2096B9b3fB61f`](https://etherscan.io/address/0x5018BE882DccE5E3F2f3B0913AE2096B9b3fB61f) | ~$7.00M (4.50M USDC + 2.51M fxUSD) |
| Curve reUSD/fxUSD | [`0xb0ef04ACE97d350E24Efa5139d2590D26a61A8Dc`](https://etherscan.io/address/0xb0ef04ACE97d350E24Efa5139d2590D26a61A8Dc) | ~$606K |
| Curve USDnr/fxUSD | [`0x3204d754a3003cEc155e2D8F44b3b48eD60b7Cc6`](https://etherscan.io/address/0x3204d754a3003cEc155e2D8F44b3b48eD60b7Cc6) | ~$263K |
| Curve msUSD/fxUSD | [`0x138Bb0f3208bd729a561F3786DDb97BBc69e6628`](https://etherscan.io/address/0x138Bb0f3208bd729a561F3786DDb97BBc69e6628) | ~$170K |
| Curve fxUSD/frxUSD | [`0x851907CAC684797eee43669798D78004e269Cb5E`](https://etherscan.io/address/0x851907CAC684797eee43669798D78004e269Cb5E) | ~$149K |
| Curve alUSD/fxUSD | [`0x27cB9629aE3Ee05cb266B99cA4124EC999303c9D`](https://etherscan.io/address/0x27cB9629aE3Ee05cb266B99cA4124EC999303c9D) | ~$147K |
| Curve GHO/fxUSD | [`0x74345504Eaea3D9408fC69Ae7EB2d14095643c5b`](https://etherscan.io/address/0x74345504Eaea3D9408fC69Ae7EB2d14095643c5b) | ~$84K |
| Curve eUSD/fxUSD | [`0x16b54e3aC8e3ba088333985035b869847e36E770`](https://etherscan.io/address/0x16b54e3aC8e3ba088333985035b869847e36E770) | ~$3K |

## Audits and Due Diligence Disclosures

f(x) Protocol has an extensive audit history with **21 audit reports** from **3 reputable security firms**:

| Audit Scope | Date | Auditor | Link |
|---|---|---|---|
| f(x) Protocol V1 | June 14, 2023 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Protocol_Report_v1.0_20230614.pdf) |
| Stability Pool | July 25, 2023 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Protocol_RebalancePool_Report_v1.2_20230725.pdf) |
| f(x) Protocol V1 Update | September 17, 2023 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Protocol_Update_Report_v1.1_20230917.pdf) |
| V1 Gauge Mechanism | November 29, 2023 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Protocol_New_Features_Report_v1.1_20231129.pdf) |
| Stability Pool Boost | December 13, 2023 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Rebalance_Pool_Boost_Report_v1.0_20231213.pdf) |
| veFXN Boost Delegation | January 18, 2024 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Shareable_RebalancePool_Report_20240118.pdf) |
| V1 fxUSD | February 23, 2024 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_FxUSD_Report_v1.0_20240223.pdf) |
| f(x) Protocol Overall | April 16, 2024 | Trail of Bits | [Report](https://github.com/trailofbits/publications/blob/master/reviews/2024-03-aladdinfxprotocol-securityreview.pdf) |
| btcUSD | April 19, 2024 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/fx_btcUSD_Report_v1.0_2024_04_19.pdf) |
| New Oracle Design | May 14, 2024 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_New_Oracle_Report_v1.0_20240514.pdf) |
| arUSD | June 18, 2024 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_Concentrator_arUSD_Report_v1.0_20240618.pdf) |
| New Oracle Design | July 10, 2024 | Trail of Bits | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/TrailofBits_fx_oracle_202406.pdf) |
| aFXN | July 26, 2024 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_Concentrator_aFXN_Report_v1.0_20240726.pdf) |
| f(x) Protocol V2 | January 1, 2025 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_V2_Report_v1.2_20250101.pdf) |
| V2 WBTC Oracle & Batch Ops | March 17, 2025 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Update_Batch_Rebalance_WBTC_Oracle_Report_v1.0_20250317.pdf) |
| fxSAVE | March 17, 2025 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_fxSAVE_And_StabilityPoolUSDCStrategy_Report_v1.1_20250317.pdf) |
| V2.1 (sPOSITIONs) | July 22, 2025 | Secbit | [Report](https://github.com/AladdinDAO/audit-reports/blob/main/SECBIT_f(x)_V2.1_Report_v1.0_20250722.pdf) |
| f(x) Protocol V2.0 | August 4, 2025 | OpenZeppelin | [Report](https://blog.openzeppelin.com/fx-v2-audit) |
| Limit Orders & fxMINT | October 30, 2025 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_LimitOrder_fxMint_Report_v1.0_2025_10_30.pdf) |
| Omnichain fxUSD (EIP-3009) | January 26, 2026 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_FxUSD_Base_EIP3009_Report_2026_01_26.pdf) |
| f(x) 2.0 for Katana Chain | March 9, 2026 | Secbit | [Report](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_2.0_Katana_Report_v1.1_2026_03_09.pdf) |

The protocol has a complex smart contract architecture spanning multiple treasuries, markets, position managers, stability pools, oracle systems, and governance contracts. All core contracts are upgradeable proxies controlled by the ProxyAdmin. Every version of the protocol in production has been audited, with continuous audit coverage from Secbit since V1.

### Bug Bounty

AladdinDAO operates a self-hosted [security bounty program](https://docs.aladdin.club/security-bounty) covering all contracts in its f(x) repositories, with a maximum **$500,000** payout for critical vulnerabilities. It is not an Immunefi-managed program and disclosures are submitted directly to the team. The payout exceeds the framework's $200K score-2 threshold but remains below the >$1M score-1 threshold.

**Notable vulnerability:** In April 2025, [ChainSecurity responsibly disclosed](https://www.chainsecurity.com/blog/f-x-protocol-circumventing-access-control-with-a-double-flash-loan-attack) a double flash loan vulnerability that could have resulted in >$2M in losses. The f(x) team promptly fixed it by removing the Balancer V2 flash loan integration. ChainSecurity describes this as internal research followed by responsible disclosure; no evidence was found that it was submitted through or paid by the bounty program.

## Historical Track Record

- **In production since:** February 23, 2024 for fxUSD. V2 launched around the turn of 2025 ([protocol history](https://fxprotocol.gitbook.io/fx-docs/overview/abstract)).
- **Current TVL:** $26.98M at the December 5, 00:00 UTC [DeFiLlama point](https://api.llama.fi/protocol/fx-protocol). Pinned V2 collateral value is $18.19M.
- **TVL history:** The all-time peak was $271.28M on August 24, 2025. Daily TVL stayed above $100M from August 18 through November 6, 2026, then crossed the 50% reassessment threshold on November 15. December 5 TVL was 77.8% below October 18’s $121.37M. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)
- **fxUSD supply:** Canonical supply fell from 80.93M on October 18 to 12.61M on December 5 (84.4%).
- **Peg stability:** fxUSD has generally maintained its peg. CoinGecko publishes a $0.9531 ATL for December 5, 2024, but this could not be corroborated: [DeFiLlama's daily series](https://coins.llama.fi/chart/ethereum:0x085780639CC2cACd35E474e71f4d000e2405d8f6?start=1731628800&span=47&period=1d&searchWidth=6h) records $0.99768 that day and the [checked crvUSD/fxUSD Curve pool's recorded swaps](https://prices.curve.finance/v1/trades/ethereum/0x8fFC7b89412eFD0D17EDEa2018F6634eA4C2FCb2?main_token=0x085780639CC2cACd35E474e71f4d000e2405d8f6&reference_token=0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E&page=23&per_page=100) were approximately $0.9948–$0.9970. The unverified aggregator ATL is not treated as an onchain depeg or stress event. The December peg-gate price was $1.000351. [Curve recorded $594M in November volume](https://news.curve.finance/curve-monthly-recap-november-2026/) for the main pair.
- **Security incidents:** One responsibly disclosed vulnerability (ChainSecurity, April 2025) — no exploits or fund losses
- **Governance events:** ProxyAdmin ownership moved to a 3-day TimelockController on April 20, 2026 (block 24,920,358, tx [`0xeb7c71fc…8b9fd8`](https://etherscan.io/tx/0xeb7c71fc855cd928bb4b300eaf7cc5e8b0ad86b625a109f3308b0552068b9fd8)). The last proxy upgrade of any core contract was on April 20, 2026, immediately *before* that transfer; no V2 core proxy has been upgraded since the timelock took control. On September 30, 2026 the multisig scheduled ProxyAdmin upgrades of four legacy V1 contracts — rUSD [`0x65D7…7D18`](https://etherscan.io/address/0x65D72AA8DA931F047169112fcf34f52DbaAE7D18), a `WrappedTokenTreasuryV2WindDown` treasury [`0x3896…241e`](https://etherscan.io/address/0x38965311507D4E54973F81475a149c09376e241e) and two `FxUSDShareableRebalancePoolWindDown` pools [`0xf58c…7169`](https://etherscan.io/address/0xf58c499417e36714e99803Cb135f507a95ae7169) / [`0xBa94…7bDB`](https://etherscan.io/address/0xBa947cba270D30967369Bf1f73884Be2533d7bDB) — to wind-down implementations (tx [`0x2ac10666…dc99`](https://etherscan.io/tx/0x2ac10666649aa806fbdc87cde6d5642a9a8e32e90e3444a00b17be2af81cdc99)), executed after the delay on October 3. On October 5, 2026 (block 26,126,801, tx [`0x6d44a5bb…4d61`](https://etherscan.io/tx/0x6d44a5bb025cf28b04ac093cb42a4f15bc0824e770de8fd09f044c75e6984d61)) the April-scheduled batch executed `acceptOwnership()` on both live price oracles, placing them under the timelock.
- **Holder concentration:** The Stability Pool holds 75,189,689 fxUSD — **92.9% of total supply** — and fxSAVE's assets equal 97.4% of all fxSP shares. The Curve USDC/fxUSD pool holds a further 4.4% of supply. Holder distribution remains independently visible through [Blockscout](https://eth.blockscout.com/token/0x085780639CC2cACd35E474e71f4d000e2405d8f6?tab=holders).

The protocol has operated for over two years with no disclosed exploit causing user-fund losses. December TVL shows that historical scale was not sustained.

## Funds Management

The long PoolManager accounts for $18.19M of V2 collateral. Its 100,000 wstETH Aave strategy reports zero deployed. The Stability Pool’s 100M-cap strategy reports 10.42M USDC in Aave, about 59.3% of the 17.58M USDC buffer and 40.5% of fxSP assets at par. Both Safes can fund configured strategies without a timelock. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)

### Accessibility

- **V2 minting:** Eligible collateral-backed longs mint fxUSD through fxMINT or xPOSITION. Short positions post existing fxUSD and borrow wstETH or WBTC.
- **Direct collateral redemption:** PoolConfiguration enables this path when the Chainlink-adjusted Curve EMA is below $0.998. It was closed at $1.000351. A 0.5% fee implies $0.995 of oracle-valued collateral per $1 of redeemed debt before execution costs. Pool pause status, solvency checks and per-tick limits can restrict fills. Each call can redeem up to 20% of aggregate debt in each eligible tick.
- **Fees:** fxMINT opening 0.5% and closing 0.2%; xPOSITION/sPOSITION opening 0.3% and closing 0.1%. The pinned long manager returns a 0.5% redemption fee, 0.01% flash-loan fee, 10% liquidation expense ratio, and 0.1% harvester ratio.

### Token Mint Authority

| Contract or path | Mint / burn authority | Backing and limits |
|---|---|---|
| [Long PoolManager](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24) | Sole direct caller of the V2 mint and burn overloads on canonical fxUSD. | Position collateral, debt caps, and oracle-based LTV. Immediate pool-oracle replacement can undermine valuation. |
| [Legacy fxUSD wrapping](https://etherscan.io/address/0xf729422d68c2cf00574fb5712972454cf402a9b1#code) | `wrap` and `wrapFrom` mint against eligible legacy fTokens transferred into fxUSD, directly or via supported rebalance pools. `MIGRATOR_ROLE` unwraps and burns existing fxUSD. | Eligible markets and pools, collateralization checks, and market caps apply. Legacy direct mint entry points revert. |
| [Ethereum OFT adapter](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438) / [Base OFT](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) | Ethereum adapter escrows and releases canonical fxUSD. Base OFT mints and burns remote supply. | Matched escrow and remote supply of 39,177.002204 fxUSD. |
| [Timelock-owned ProxyAdmin](https://etherscan.io/address/0x9b54b7703551d9d0ced177a78367560a8b2edda4) | Upgrades can change canonical mint authority. | Operational 6/9 Safe proposes through the three-day timelock. |

The verified implementation and live PoolManager pointer are in [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749).

### Collateralization

- **Backing:** 144.3% V2 collateralization at par across wstETH (34.4%) and WBTC (65.6%). The BTC backing WBTC is held by [authorized custodians](https://docs.wbtc.network/overview/wbtc-overview), with public reserve verification.
- **Position controls:** V2 long positions use 85.5% opening, 88% rebalancing and 95% liquidation levels, with 2.5% and 4% rebalance and liquidation bonuses.
- **Peg defense:** Repayment demand, Stability Pool and PegKeeper operations, and conditional collateral redemption support the peg. The live adjusted price controls eligibility. Funding and direct collateral redemption were disabled at the snapshot.
- **USDC buffer:** 17.58M USDC represents 68.4% of fxSP assets at par and includes the 10.42M USDC reported in Aave.

### Provability

- **Backing checks:** Derive V2 backing from PoolManager collateral and debt and the live anchor prices. Reconcile custody and strategies, then add 73.706225 legacy fxUSD to V2 debt to reconcile canonical supply.
- **Price checks:** Collateral prices use Chainlink anchors and Uniswap/Curve inputs. FxUSDPriceOracle separately uses the primary Curve EMA multiplied by Chainlink USDC/USD.
- **Legacy and vault reads:** `fxUSD.nav()` and `isUnderCollateral()` report legacy markets. fxSP and fxSAVE share accounting is onchain. WBTC’s underlying BTC requires its separate reserve and custody checks.

## Liquidity Risk

- **Primary exit:** $7.00M in Curve USDC/fxUSD at par, with 4.50M USDC. The pinned 500K and 1M fxUSD quotes returned approximately 500,144 and 1,000,154 USDC. A 4M sale quoted 3,991,823 USDC (0.20% below par) and an 8M sale quoted 4,493,989 USDC (43.8% below par), consuming nearly all of the pool’s USDC. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)
- **Secondary exits:** The seven listed pools totaled about $1.42M in the December 5 [Curve API reading](https://api.curve.finance/v1/getPools/ethereum/factory-stable-ng). They introduce other stablecoin exposures and typically require another swap to reach USDC.
- **Direct collateral redemption:** The $0.998 depeg gate was closed. Eligible redemptions may fill partially because of per-tick limits and pool-level safeguards.
- **fxSP and fxSAVE exits:** The instant fxSP exit fee is 1%, subject to address-specific waivers. The standard cooldown is 60 minutes. Exits pay out pro rata, about 68.4% USDC and 31.6% fxUSD at par. USDC availability depends on Aave liquidity for the deployed portion. fxSP holds 64.5% of canonical fxUSD and fxSAVE represents 95.4% of fxSP shares.

## Centralization & Control Risks

### Governance

- **Upgrades are timelocked.** ProxyAdmin [`0x9b54…dda4`](https://etherscan.io/address/0x9b54b7703551d9d0ced177a78367560a8b2edda4) is owned by the TimelockController [`0x6886…E61a`](https://etherscan.io/address/0x68863fb8855b04509a835082478D6E3D0bE4E61a), whose minimum delay is 259,200 seconds (3 days). The December core proxy implementation and admin slots match the October snapshot.
- **Core role administration has an fxSAVE exception.** The timelock holds `DEFAULT_ADMIN_ROLE` on fxUSD, PoolManager, ShortPoolManager, Configuration, fxSP, fxSAVE and PegKeeper. Reconstructed grant/revoke histories and `hasRole` checks show it is the sole holder on those contracts except fxSAVE, where the separate 6/9 Safe [`0xa0fb…4e99`](https://etherscan.io/address/0xa0fb1b11cca5871fb0225b64308e249b97804e99) also holds the role. Checking only the operational Safe's address misses that administrator ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)).
- **Observed timelock execution:** The May 27 PoolManager capacity change was [scheduled](https://etherscan.io/tx/0x6e3b2e463ca6bc2e723196e95621049672e0b663a5d56033bc2c3216b5136115) and [executed May 30](https://etherscan.io/tx/0x53e62749bcdbd2f70020693779a19589a85ee41e74656c793a2ea4a92f9bbeca). From October to December, the indexed role changes were one fxSP instant-redemption fee-waiver revocation and five grants. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)
- **Timelock roles:** PROPOSER and CANCELLER are held only by the operational 6/9 Safe. EXECUTOR is held by that Safe and `address(0)`, making execution permissionless after the delay. `TIMELOCK_ADMIN_ROLE` is held only by the timelock itself ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)).

**Existing oracle setters are timelocked; pool-oracle replacement is immediate.** The existing StETHPriceOracle [`0x0C5C…Abfb`](https://etherscan.io/address/0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb) and WBTCPriceOracle [`0xb3c9…6390`](https://etherscan.io/address/0xb3c90e64EB6f456A5F5C17Aa99b6aecA6f4a6390) are owned by the timelock, with zero pending owners, following the October 5, 2026 [ownership-acceptance transaction](https://etherscan.io/tx/0x6d44a5bb025cf28b04ac093cb42a4f15bc0824e770de8fd09f044c75e6984d61). Their owner-only deviation and spot-encoding setters require the delay. However, both live long pools use the [snapshot pool implementation](https://etherscan.io/address/0x25739865593fa498e92d91e62019dbc051bdc993#code), where `BasePool.updatePriceOracle(address)` is gated by `EMERGENCY_ROLE`. The setter assigns the supplied address without an allowlist or delay. The operational 6/9 Safe [`0x26B2…7BbF`](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF), emergency 3/4 Safe [`0x28c9…eF62`](https://etherscan.io/address/0x28c921adAC4c1072658eB01a28DA06b5F651eF62) and timelock all hold this role on both pools. Historical `eth_call` simulations from each Safe successfully replaced each pool's oracle with its existing address; these calls did not persist state ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)). Either Safe can instead select a malicious oracle, enabling unbacked borrowing or manipulated liquidations against both collateral legs. Ownership of the original oracles does not protect this replacement path.

**Short pools have the same immediate oracle path.** The f(x) stETH Short [`0x2570…1876`](https://etherscan.io/address/0x25707b9e6690b52c60ae6744d711cf9c1dfc1876) and f(x) WBTC Short [`0xa0cc…20a5b0`](https://etherscan.io/address/0xa0cc8162c523998856d59065faa254f87d20a5b0) pools run the [`ShortPool` implementation](https://etherscan.io/address/0xfa525154c6371e9d46570b44c7328e6cc3e7cc47#code), which inherits the same `BasePool.updatePriceOracle(address)` setter: `EMERGENCY_ROLE`, no allowlist and no delay. The operational 6/9 Safe, emergency 3/4 Safe and timelock hold the role on both pools. Historical `eth_call` simulations from each succeeded, and one from an unprivileged address reverted ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)). The current short-pool oracles, [`0x2227…AAd1`](https://etherscan.io/address/0x222786833b5fd5eE21532d8b576391bAbeFdAAd1) and [`0x5d2c…4e6a`](https://etherscan.io/address/0x5d2c6215555B36889ef235c6d5cCDE22E9964e6a), are ownerless inverse wrappers around the timelocked StETHPriceOracle and WBTCPriceOracle, but replacing the pool pointer bypasses them. `operate` checks a position's debt ratio against this oracle and sends borrowed tokens to the caller, so a malicious price could let a caller borrow long-pool collateral against little fxUSD. `PoolManager.borrow` caps that at `shortBorrowCapacityRatio` (50%) of each long pool's collateral: about 1,803 wstETH (~$3.13M) and 134.45 WBTC (~$5.96M), ~$9.10M in total. This is part of the ~$18.19M long-pool exposure rather than an addition to it. The ~79,529 fxUSD posted by sPOSITION holders is also exposed to manipulated short-pool liquidations.

**fxSAVE has a separate direct redemption-control path.** Its [6/9 administrator](https://etherscan.io/address/0xa0fb1b11cca5871fb0225b64308e249b97804e99) holds the same nine owners as the operational Safe and exercises its role without the timelock. The [implementation](https://etherscan.io/address/0xe4031e271809d20074e4bef1caeefec5f710e8a6#code) allows a claim-for role holder to choose the recipient of matured redemptions. At the snapshot 38 of 39 pending requests had matured. Their 445,812 fxSP shares represent approximately 142,629 fxUSD plus 308,325 USDC at snapshot ratios. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)

**Non-timelocked asset management.** `ASSET_MANAGER_ROLE` on PoolManager and fxSP is held by both Safes and the timelock. `manage(asset, amount)` funds only the configured strategy up to its capacity; choosing the strategy via `alloc` requires `DEFAULT_ADMIN_ROLE`. The configured 100,000 wstETH capacity exceeds the entire ~3,606 wstETH leg, so either Safe can move that collateral into Aave Prime immediately. This destination bound does not constrain the separate pool-oracle and fxSAVE claim paths above.

- **Operational Safe:** 6-of-9 [`0x26B2…7BbF`](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF). Known signers are Diligent Deer, Paul, chiaki644, Gordon, Guo Yu, Jamie, Martin Krung, Sharlyn Wu and vfat; attribution remains a mix of known and semi-anonymous contributors. Its owner set and threshold match the October snapshot. It proposes upgrades and timelocked parameters, and directly holds emergency and asset-management roles ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)).
- **Emergency Safe:** 3-of-4 [`0x28c9…eF62`](https://etherscan.io/address/0x28c921adAC4c1072658eB01a28DA06b5F651eF62). Gordon, Guo Yu, Jamie and Sharlyn Wu are the established signer attribution; its four owner addresses are also owners of the operational and fxSAVE-admin Safes. Its owner set and threshold match the October snapshot. It can pause managers, replace any of the four long and short pool oracles and fund configured strategies immediately ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)). These Safes do not represent independent signer groups.
- **Governance voting:** Snapshot space `fxn.eth` uses veFXN voting power. The previously checked 32 proposals had low participation (4–16 voters, ~118–172K veFXN per vote); the latest was FIP-30 on February 4, 2026. The multisigs are the effective operating authority.

### Critical Permission Paths and Weakest Link

The December inventory rechecked the October memberships and subsequent grants and revocations. Only the fxSP fee-waiver role changed in the indexed contracts. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749)

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Replace either long-pool oracle via `updatePriceOracle` | Emergency 3/4 Safe [`0x28c9…eF62`](https://etherscan.io/address/0x28c921adAC4c1072658eB01a28DA06b5F651eF62), operational 6/9 Safe [`0x26B2…7BbF`](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF), or timelock; `EMERGENCY_ROLE` on each pool | No delay or oracle allowlist for either Safe; role administration and proxy upgrades are timelocked | ~3,605.96 wstETH (~$6.27M) and ~268.91 WBTC (~$11.93M) backing ~12.61M fxUSD debt |
| Replace either short-pool oracle via `updatePriceOracle` | Emergency 3/4 Safe, operational 6/9 Safe, or timelock; `EMERGENCY_ROLE` on each short pool ([`0x2570…1876`](https://etherscan.io/address/0x25707b9e6690b52c60ae6744d711cf9c1dfc1876), [`0xa0cc…20a5b0`](https://etherscan.io/address/0xa0cc8162c523998856d59065faa254f87d20a5b0)) | No delay or oracle allowlist for either Safe; borrowing is capped at 50% of each long pool's collateral | Up to ~1,803 wstETH (~$3.13M) and ~134.45 WBTC (~$5.96M) of the same PoolManager collateral, plus ~79,529 fxUSD of short-position collateral |
| Grant `CLAIM_FOR_ROLE`, then `fxSAVE.claimFor(owner, receiver)` | fxSAVE-admin 6/9 Safe [`0xa0fb…4e99`](https://etherscan.io/address/0xa0fb1b11cca5871fb0225b64308e249b97804e99), or timelock, through `DEFAULT_ADMIN_ROLE` | No delay for the Safe; cooldown must mature, but recipient is unrestricted | ~142,629 fxUSD + 308,325 USDC in matured exit requests; future requests add exposure |
| Existing `fxSAVE.claimFor` permission | Router [`0x3363…c708`](https://etherscan.io/address/0x33636d49fbefbe798e15e7f356e8dbef543cc708) holds `CLAIM_FOR_ROLE` | TODO: enumerate router facets/controllers and verify caller/recipient constraints; direct admin grant above bypasses any router restriction | Same requested-redemption assets |
| Upgrade core implementations or grant core roles | Operational 6/9 proposal → timelock → ProxyAdmin / core `DEFAULT_ADMIN_ROLE`; fxSAVE has the separate admin exception above | 3-day minimum on this path; permissionless execution after delay | V2 collateral, ~25.71M of fxSP assets at par, and fxSAVE assets according to upgraded target |
| Configure V2 peg gate | Timelock administers [FxUSDPriceOracle](https://etherscan.io/address/0x3eC677Ba393f2257ED0E1d37aA8442EB7F0953Fa) and PoolConfiguration | Configuration’s emergency oracle-replacement role has no holder in checked history; peg oracle admin is timelocked | V2 borrowing, collateral redemption and funding eligibility |
| Configure collateral/strategies, fees and core addresses | Timelock as core `DEFAULT_ADMIN_ROLE`; fxSAVE admin can also change its fee recipients, harvester and roles directly | Core setters delayed 3 days; fxSAVE setters are not exclusively timelocked | Target-specific collateral/reserves; fxSAVE rewards and redemption proceeds |
| Fund configured Aave strategies through `manage` | Operational 6/9 Safe, emergency 3/4 Safe, or timelock, as `ASSET_MANAGER_ROLE` | Configured destination and capacity; direct Safe calls have no delay | Entire ~3,605.96 wstETH leg and ~17.58M USDC buffer fit within capacities |
| Release Ethereum bridge escrow through hostile route configuration | Ethereum adapter owner: operational 6/9 Safe; Base OFT owner: separate 3/4 Safe [`0x44E4…D6d2`](https://basescan.org/address/0x44E4158d93ACCf19F7B97a28B88A26DfF3c3D6d2) | No owner timelock established; existing receive path requires 3 required + 1-of-3 optional DVNs | ~39,177.00 canonical fxUSD escrow; no canonical mint authority |

**Weakest verified path to material loss:** the emergency 3/4 Safe can immediately replace either long pool's oracle, allowing manipulated pricing against ~$18.19M of accounted collateral. The same Safe can replace either short-pool oracle, exposing up to ~$9.10M of that collateral through borrow capacity. The separate fxSAVE-admin 6/9 Safe can seize matured requested redemptions through a role grant followed by `claimFor`. Neither action requires a timelock proposal. These powers exist alongside the timelocked upgrade path; users do not have a guaranteed three-day exit window.

**TODO — permission coverage:** the direct role inventory is verified, but indirect controllers and execution constraints of router/keeper helpers, Convex booster/gauge administration, upstream oracle dependencies and legacy V1 roles are not fully enumerated. No exclusive claim that a weaker path is absent is made. Source and holder evidence for the confirmed paths above is available even while those gaps remain.

### Programmability

- **Highly programmatic:** Core operations (minting, redemption, liquidation, rebalancing, peg keeping) are all handled by smart contracts
- **Share pricing:** fxSP and fxSAVE share accounting is onchain. V2 backing is calculated from PoolManager.
- **Keepers:** Rebalancing and liquidation depend on external keepers to trigger transactions. Keeper incentive is 1% (0.01% for fxSAVE harvesting); onchain `getHarvesterRatio()` is 0.1%. If keepers fail to act, positions may not be rebalanced in time.
- **Stability Pool peg keeper:** Automated but depends on sufficient USDC deposits in the pool
- **Oracle inputs:** Chainlink, Curve and Uniswap V3. Keeper participation remains important during fast markets.

### External Dependencies

- **Chainlink:** ETH/USD and BTC/USD price feeds — critical for all position operations and liquidations
- **Uniswap V3:** TWAP oracle data used as secondary/validation price source
- **Curve:** The primary pool provides the main exit and EMA. Chainlink USDC/USD converts the EMA to the USD value used by PoolConfiguration.
- **Aave:** 10.42M USDC is deployed by the Stability Pool strategy. Its ability to withdraw depends on Aave liquidity. The wstETH strategy reports zero deployed.
- **Lido:** wstETH is 34.4% of long collateral.
- **WBTC custody:** Authorized custodians and the WBTC redemption system are a dependency for 65.6% of long collateral value. [WBTC documentation](https://docs.wbtc.network/overview/wbtc-overview)
- **LayerZero:** The [Ethereum adapter](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438) escrow of 39,177.002204 fxUSD (0.31% of canonical supply) equals [Base OFT](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) supply. Ethereum receive and Base send settings require 20 confirmations, LayerZero Labs, Twinstake and Google, plus one of Horizen, Polyhedra zkBridge and Canary. Owners are the operational 6/9 Safe and Base 3/4 Safe, respectively. [December snapshot evidence](https://github.com/yearn/risk-score/pull/539/changes#diff-1367f284a1dd6748676707f8f3e8164b522c2facdaa1d2273b44ba3041345749) · [LayerZero registry](https://metadata.layerzero-api.com/v1/metadata)

- **Katana deployments are locally issued, not identified bridge representations.** Two `fxUSD` / "f(x) USD" ERC-20s exist on Katana ([`0x4c03…FDF9`](https://explorer.katanarpc.com/address/0x4c03ff0f44A55e7098a09016E02a01d3cdC2FDF9), supply ~12,624; [`0x1364…9f86`](https://explorer.katanarpc.com/address/0x1364b238C668A2dec1294174e4798E8c09979f86), supply ~1,000,018 at [Katana block 45,609,108](https://explorer.katanarpc.com/block/45609108), the block matching the October snapshot). Each token exposes a local `poolManager()` ([`0x27b3…f96a`](https://explorer.katanarpc.com/address/0x27b3eE81DF2Dd7356D5ac282e2416991A616f96a) and [`0xFae3…3C68`](https://explorer.katanarpc.com/address/0xFae375C9eA6636c40deB92DD91B7dbbF51BD3C68), respectively), and each PoolManager's `fxUSD()` points back to its corresponding token. The verified [`0x1364…9f86`](https://explorer.katanarpc.com/address/0x1364b238C668A2dec1294174e4798E8c09979f86) implementation restricts minting to its PoolManager; local mint events, including a 10,000-token genesis mint for [`0x4c03…FDF9`](https://explorer.katanarpc.com/address/0x4c03ff0f44A55e7098a09016E02a01d3cdC2FDF9), corroborate local issuance. Neither token is a LayerZero OFT (`endpoint()` reverts), and neither is the canonical AggLayer/LxLy wrapper of mainnet fxUSD (`PolygonZkEVMBridgeV2.getTokenWrappedAddress(0, fxUSD)` returns the zero address on Katana). Supplies and PoolManager pointers were checked at the October snapshot ([October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json)); the remaining bridge-path checks are carried forward from the May 2026 check. This positive architecture evidence does not reveal a bridge path from Ethereum fxUSD to either Katana deployment. Because the [`0x4c03…FDF9`](https://explorer.katanarpc.com/address/0x4c03ff0f44A55e7098a09016E02a01d3cdC2FDF9) implementation is not source-verified, a separate custom conversion path cannot be ruled out absolutely; reassess if one is identified rather than inferring a bridge from the shared name and symbol.

Pricing, peg controls, WBTC custody, and Aave-backed USDC withdrawals rely on external systems. The Base bridge has limited escrow exposure and is optional for Ethereum users.

## Operational Risk

- **Team transparency:** [AladdinDAO was launched](https://medium.com/aladdindao/aladdindao-4e181ac5baa) by a consortium of 14 contributors and investors including Sharlyn Wu, Robert Leshner, Kain Warwick and Hart Lambur. AladdinDAO later built/incubated f(x); the launch contributors should not be described as direct f(x) core developers. The current core development team and boule members remain only partially doxxed.
- **AladdinDAO launch backers:** Polychain Capital, Digital Currency Group, 1kx, Multicoin Capital, CMS, Nascent, Alameda Research and DeFi Alliance participated at the AladdinDAO level. Public evidence does not establish each as a direct investor in the f(x) product.
- **Documentation quality:** Good — comprehensive GitBook documentation covering mechanisms, risk framework, fees, and deployments. Active GitHub with open-source contracts.
- **Legal structure:** AladdinDAO is structured as a DAO. No clear traditional legal entity disclosed.
- **Incident response:** The ChainSecurity flash loan vulnerability was handled promptly (April 2025). The protocol has a defined 5-layer risk framework with recapitalization as the final safety mechanism.

## Monitoring

### Key Contracts to Monitor

| Contract | Address | What to Monitor |
|----------|---------|-----------------|
| fxUSD | [fxUSD](https://etherscan.io/address/0x085780639CC2cACd35E474e71f4d000e2405d8f6) | Canonical supply and supply-to-debt reconciliation |
| ProxyAdmin | [`0x9b54b7703551d9d0ced177a78367560a8b2edda4`](https://etherscan.io/address/0x9b54b7703551d9d0ced177a78367560a8b2edda4) | Any `upgrade()` calls — immediate alert |
| TimelockController | [`0x68863fb8855b04509a835082478D6E3D0bE4E61a`](https://etherscan.io/address/0x68863fb8855b04509a835082478D6E3D0bE4E61a) | `CallScheduled`, `CallExecuted`, `Cancelled`, `MinDelayChange`, role changes |
| StETHPriceOracle | [`0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb`](https://etherscan.io/address/0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb) | `owner()` (must remain the timelock), `UpdateMaxPriceDeviation`, `updateOnchainSpotEncodings` calls |
| WBTCPriceOracle | [`0xb3c90e64EB6f456A5F5C17Aa99b6aecA6f4a6390`](https://etherscan.io/address/0xb3c90e64EB6f456A5F5C17Aa99b6aecA6f4a6390) | `owner()` (must remain the timelock), `UpdateMaxPriceDeviation`, `updateMaxWBTCDeviation`, `updateOnchainSpotEncodings` calls |
| Operational Multisig | [`0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF`](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF) | Governance parameter changes, new transactions |
| Emergency Multisig | [`0x28c921adAC4c1072658eB01a28DA06b5F651eF62`](https://etherscan.io/address/0x28c921adAC4c1072658eB01a28DA06b5F651eF62) | Oracle replacements, asset-management calls, pause events, owner/threshold/module changes |
| PoolManager | [`0x250893CA4Ba5d05626C785e8da758026928FCD24`](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24) | Rebalance/Liquidation events, wstETH/WBTC balances, collateral ratio, `manage()` calls moving collateral into the Aave strategy |
| Stability Pool (fxSP) | [fxSP](https://etherscan.io/address/0x65C9A641afCEB9C0E6034e558A319488FA0FA3be) | USDC share, Aave strategy and withdrawals, flows, instant fee waivers |
| fxSAVE | [`0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39`](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39) | `RoleGranted`/`RoleRevoked` for admin and claim-for roles, `claimFor` recipients, `RequestRedeem`/`Claim`, locked-proxy balances and matured requests |
| fxSAVE-admin Safe | [`0xa0fb…4e99`](https://etherscan.io/address/0xa0fb1b11cca5871fb0225b64308e249b97804e99) | Owners, threshold, modules, role grants, fee/harvester setters and calls targeting fxSAVE |
| xstETH pool | [`0x6ecfa38fee8a5277b91efda204c235814f0122e8`](https://etherscan.io/address/0x6ecfa38fee8a5277b91efda204c235814f0122e8) | `priceOracle()`, `UpdatePriceOracle`, `EMERGENCY_ROLE` grants/revocations |
| xWBTC pool | [`0xab709e26fa6b0a30c119d8c55b887ded24952473`](https://etherscan.io/address/0xab709e26fa6b0a30c119d8c55b887ded24952473) | `priceOracle()`, `UpdatePriceOracle`, `EMERGENCY_ROLE` grants/revocations |
| f(x) stETH Short pool | [`0x25707b9e6690b52c60ae6744d711cf9c1dfc1876`](https://etherscan.io/address/0x25707b9e6690b52c60ae6744d711cf9c1dfc1876) | `priceOracle()`, `UpdatePriceOracle`, `EMERGENCY_ROLE` grants/revocations |
| f(x) WBTC Short pool | [`0xa0cc8162c523998856d59065faa254f87d20a5b0`](https://etherscan.io/address/0xa0cc8162c523998856d59065faa254f87d20a5b0) | `priceOracle()`, `UpdatePriceOracle`, `EMERGENCY_ROLE` grants/revocations |
| PegKeeper | [`0x50562fe7e870420F5AAe480B7F94EB4ace2fcd70`](https://etherscan.io/address/0x50562fe7e870420F5AAe480B7F94EB4ace2fcd70) | Peg maintenance events and swaps |
| Curve USDC/fxUSD | [`0x5018BE882DccE5E3F2f3B0913AE2096B9b3fB61f`](https://etherscan.io/address/0x5018BE882DccE5E3F2f3B0913AE2096B9b3fB61f) | Pool balance ratio, large swaps |
| FxUSDOFTAdaptor | [`0xA07d8cc424421cC2bce0544a65481376f010A438`](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438) | Escrow balance, `SetPeer`, `SetReceiveLibrary`, `SetConfig`, ownership/delegate changes and unexpected releases |
| Base fxUSD OFT | [`0x55380fe7A1910dFf29A47B622057ab4139DA42C5`](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) | Supply versus Ethereum escrow, peer/config changes and 3-of-4 owner Safe changes |

### Critical Events & Thresholds

| Event | Threshold | Action |
|-------|-----------|--------|
| Chainlink-adjusted fxUSD peg price | >2% from $1.00 | Immediate alert |
| Adjusted fxUSD price | Below $0.998 at the configured deviation | Check live PoolConfiguration borrow, funding and redemption states |
| Stability Pool USDC ratio | <5% | Check available USDC, Aave liquidity and the peg-gate funding state |
| Aggregate CR (either V2 long pool) | <125% | Review collateral, debt, liquidations and peg defense |
| Aggregate CR of a V2 long pool | <100% | Critical — verify deficits and reserve coverage |
| Pool `UpdatePriceOracle` / changed `priceOracle()` | Any on any of the four long and short pools | Critical alert — either Safe can replace the pricing source without notice |
| fxSAVE admin or `CLAIM_FOR_ROLE` grant | Any | Immediate investigation of holder, role admin and ability to redirect pending redemptions |
| fxSAVE `claimFor(owner, receiver)` | Receiver differs from owner or an independently verified user-authorized destination | Critical alert — inspect routing and the recipient of both fxUSD and USDC |
| Oracle `owner()` change | Any | Immediate investigation — existing oracle ownership should remain with the timelock; also monitor pool pointers |
| `UpdateMaxPriceDeviation` / spot-encoding change on either oracle | Any (scheduled or executed) | Immediate investigation — timelocked path to reprice collateral |
| TimelockController `CallScheduled` | Any | Investigate target/calldata; 3 days to react before execution |
| TimelockController `MinDelayChange` | Any | Immediate investigation — delay reduction is a major risk event |
| ProxyAdmin upgrade | Any call | Immediate investigation (should only occur after a timelock-scheduled call) |
| `manage()` on PoolManager or fxSP | Any | Collateral or stable reserves being deployed to Aave without a timelock |
| Emergency pause | Any | Immediate alert and assessment |
| fxUSD totalSupply | >50% change in 24h | Investigate unusual minting/burning |
| fxSP share of fxUSD supply | >95% | Rising protocol-internal concentration; DEX exit capacity shrinking relative to redeemable balance |
| LayerZero escrow / Base supply mismatch | Any | Halt bridge use and investigate stuck, forged or incorrectly accounted cross-chain messages |
| LayerZero DVN quorum change | Any | Re-evaluate Base→Ethereum escrow-release security before continued bridge use |

### Key View Functions

- `fxUSD.nav()` and `isUnderCollateral()` — legacy readings.
- `fxUSD.totalSupply()` — total fxUSD in circulation
- `fxUSD.legacyTotalSupply()` — add to V2 debt for canonical supply reconciliation.
- `PoolManager.getPoolInfo(pool)` — returns (collateralCapacity, collateralBalance, rawCollateral, debtCapacity, debtBalance) per pool
- `wstETH.balanceOf(PoolManager)` / `WBTC.balanceOf(PoolManager)` — direct collateral balance checks
- `PoolManager.allocations(wstETH)` / `fxSP.allocations(USDC)` — configured external strategy and its capacity
- `StabilityPool.totalSupply()` / `.totalYieldToken()` / `.totalStableToken()` — fxSP shares and the fxUSD/USDC split
- `fxSAVE.totalAssets()` — total assets in fxSAVE vault
- `PoolConfiguration.oracle()` and its borrow, redeem and funding getters — live V2 gate.
- `FxUSDPriceOracle.getPrice()`, `curvePool()` and `maxDePegPriceDeviation()` — adjusted price, live Curve pool, and threshold. Read Aave strategy `totalSupply()` for deployed balances.
- `StETHPriceOracle.owner()` / `WBTCPriceOracle.owner()` — should read as the TimelockController
- `Pool.priceOracle()` — compare each of the four long and short pool pointers with its snapshot address and alert on any replacement
- `fxSAVE.hasRole(DEFAULT_ADMIN_ROLE, holder)` / `.hasRole(CLAIM_FOR_ROLE, holder)` — reconcile full grant/revoke histories, not just the operational Safe
- `fxSAVE.lockedProxy(owner)` / `fxSP.redeemRequests(proxy)` / `fxSP.balanceOf(proxy)` — enumerate request owners from events and quantify pending/matured redemption exposure
- `Pool.getDebtRatioRange()` / `.getRebalanceRatios()` / `.getLiquidateRatios()` — per-position opening cap and rebalance/liquidation lines (85.5% / 88% / 95%)

### Recommended Monitoring Frequency

- **Peg-gate price, Curve balances and Aave USDC availability:** Every 15 minutes.
- **Collateral ratios:** Hourly
- **Multisig transactions & upgrades:** Real-time (block-by-block)
- **Direct privileged loss paths:** Real-time, event-driven — `UpdatePriceOracle` and `priceOracle()` on all four pools, pool and manager `EMERGENCY_ROLE` changes, fxSAVE `DEFAULT_ADMIN_ROLE` and `CLAIM_FOR_ROLE` grants, and `claimFor` receivers
- **Stability Pool health:** Every 4 hours
- **TVL and supply metrics:** Daily

## Appendix: Contract Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     GOVERNANCE LAYER                            │
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐         │
│  │ Operational  │   │ Emergency    │   │ fxSAVE Admin │         │
│  │ Safe (6/9)   │   │ Safe (3/4)   │   │ Safe (6/9)   │         │
│  │ 0x26B2...BbF │   │ 0x28c9...F62 │   │ 0xa0fb...e99 │         │
│  └──┬────────┬──┘   └──────┬───────┘   └──────┬───────┘         │
│     │        │ no delay    │ no delay         │ no delay        │
│     │        └──────┬──────┘                  │ DEFAULT_ADMIN,  │
│     │ proposes/     │                         │ can add         │
│     │ executes      │                         ▼ CLAIM_FOR       │
│     │               │                   fxSAVE (vault layer)    │
│  ┌──▼───────────┐   │  ┌───────────────────────────────────┐    │
│  │ Timelock     │   ├─▶│ Long and Short Pools (4)          │    │
│  │ 0x6886..(3d) │   │  │ updatePriceOracle: replace oracle │    │
│  └──┬───────────┘   │  └───────────────────────────────────┘    │
│     │ owns          │  ┌───────────────────────────────────┐    │
│  ┌──▼───────────┐   └─▶│ PoolManager / ShortPoolManager    │    │
│  │ ProxyAdmin   │      │ setPause; fund Aave strategies    │    │
│  │ 0x9b54...da4 │      └───────────────────────────────────┘    │
│  └──┬───────────┘                                               │
│     │ upgrades all proxies (subject to 3-day timelock)          │
└─────┼───────────────────────────────────────────────────────────┘
      │
┌─────▼───────────────────────────────────────────────────────────┐
│                     TOKEN / VAULT LAYER                         │
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐        │
│  │ fxUSD         │   │ fxSAVE       │   │ FXN / veFXN  │        │
│  │ 0x0857...8f6  │   │ 0x7743...39  │   │ 0x365A...09  │        │
│  │ (stablecoin)  │   │ (yield vault)│   │ (governance) │        │
│  └──────┬───────┘   └──────┬───────┘   └──────────────┘        │
│         │ minted via        │ wraps                             │
│  ┌──────▼───────┐   ┌──────▼───────┐                            │
│  │ PoolManager   │   │ Stability    │                            │
│  │ (Long)        │   │ Pool (fxSP)  │                            │
│  │ 0x2508...D24  │   │ 0x65C9...3be │                            │
│  └──────┬───────┘   └──────┬───────┘                            │
└─────────┼──────────────────┼────────────────────────────────────┘
          │                  │
┌─────────▼──────────────────▼────────────────────────────────────┐
│                     PROTOCOL LAYER                              │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ PoolManager   │  │ PegKeeper    │  │ Configuration│           │
│  │ (Long)        │  │ 0x5056...70  │  │ 0x16b3...28d │           │
│  │ 0x2508...D24  │  └──────────────┘  └──────────────┘           │
│  ├──────────────┤  ┌──────────────┐  ┌──────────────┐           │
│  │ ShortPool     │  │ GatewayRouter│  │ GaugeControl │           │
│  │ Manager       │  │ 0xA5e2...fE4│  │ 0xe60e...37  │           │
│  │ 0xaCDc...66D  │  └──────────────┘  └──────────────┘           │
│  └──────┬───────┘                                               │
│         │ custodies ALL V2 collateral                           │
│  ┌──────▼───────────────────────────────────────────────┐       │
│  │ COLLATERAL (held in PoolManager)                      │       │
│  │ wstETH: 3,605.96 (~$6.27M) via xstETH pool          │       │
│  │ WBTC:   268.91 (~$11.93M) via xWBTC pool           │       │
│  │ Total: ~$18.19M backing ~12.61M fxUSD (~144.3% CR)  │       │
│  └──────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────────┐
│                     UNDERLYING LAYER                            │
│                                                                 │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐    │
│  │ Chainlink  │  │ Uniswap   │  │ Curve     │  │ Aave      │    │
│  │ (oracles)  │  │ V3 (TWAP) │  │ (EMA,DEX) │  │ (yield)   │    │
│  └───────────┘  └───────────┘  └───────────┘  └───────────┘    │
│  ┌───────────┐  ┌──────────────────────────────────────────┐    │
│  │ Lido      │  │ LayerZero V2: Ethereum OFTAdapter        │    │
│  │ (wstETH)  │  │ locks fxUSD ↔ Base OFT (0.31% of supply) │    │
│  └───────────┘  └──────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

**Trust boundaries:**
- Core upgrades and most role administration require a 6/9 proposal and the 3-day timelock. fxSAVE also has a direct 6/9 administrator, so its parameters and role grants are an exception.
- **Outside the timelock:** both operational/emergency Safes can replace any of the four long and short pool oracles, pause managers and fund configured Aave strategies. The separate fxSAVE-admin Safe can grant claim-for authority and redirect matured redemption proceeds.
- The 3/4 emergency Safe can replace pool oracles immediately even though proxy upgrades remain timelocked.
- Timelock execution is permissionless (`EXECUTOR_ROLE` granted to `address(0)`); only proposing and cancelling are multisig-gated
- Keepers are permissionless (anyone can trigger rebalancing/liquidation for bounties)
- Existing oracle configurations use Chainlink + Uniswap/Curve with timelocked owner setters; either privileged Safe can replace the entire oracle via any long or short pool without those checks.
- The optional Base representation depends on LayerZero's route configuration and the two bridge-owner Safes. The Ethereum adapter uses a lock model and cannot mint canonical fxUSD, bounding current bridge exposure to its ~39K fxUSD escrow.

---

## Risk Summary

### Key Strengths

- **Extensive audit history:** 21 audits from 3 firms (Secbit, Trail of Bits, OpenZeppelin) with continuous coverage since 2023
- **Active security bounty:** AladdinDAO's self-hosted program explicitly covers f(x), with a $500,000 maximum critical payout
- **3-day timelock protects core upgrades and existing oracle-owner setters**, with permissionless execution after the delay. Direct pool-oracle replacement and fxSAVE administration remain exceptions.
- **Supply reconciliation:** 12.61M canonical fxUSD equals V2 long-pool debt plus 73.706225 legacy fxUSD.
- **Peg defense:** Conditional onchain redemption and a 68.4% Stability Pool USDC buffer at the snapshot.
- **Verifiable V2 backing:** Collateral, debt, oracle values, and strategy balances are readable onchain.
- **Established builder provenance:** AladdinDAO, the builder/incubator of f(x), launched with contributors and investors including Leshner, Warwick, Lambur, Polychain, DCG and 1kx; these are AladdinDAO-level relationships, not evidence that each is a direct f(x) contributor or investor
- **Operating history:** Over two years of fxUSD production with no disclosed user-fund-loss exploit.

### Key Risks

- **Collateral concentration:** WBTC is 65.6% of collateral value and 65.7% of debt, with custodial dependence. Aggregate V2 CR is 144.3%.
- **Conditional redemption:** PoolConfiguration requires a Chainlink-adjusted Curve EMA below $0.998 for V2 collateral redemption.
- **Liquidity concentration:** fxSP holds 64.5% of canonical supply. fxSAVE accounts for 95.4% of fxSP shares. Aave holds 59.3% of fxSP’s USDC, and the main market exit has $4.50M on the USDC side.
- **Immediate oracle replacement by a 3/4 Safe:** `EMERGENCY_ROLE` on any long or short pool can install arbitrary pricing. The long pools expose ~$18.19M of accounted collateral and the short pools up to ~$9.10M of that same collateral, without a timelock exit window.
- **Direct fxSAVE redemption-seizure path:** its additional 6/9 administrator can grant `CLAIM_FOR_ROLE` and redirect matured requested exits (~$450,954 at the snapshot).
- **Immediate asset-management authority:** both operational/emergency Safes can fund pre-approved Aave strategies; the 100,000 wstETH capacity exceeds the full ETH collateral leg.
- **Optional bridge dependency:** Base fxUSD relies on a LayerZero lock-and-mint route and two owner Safes. Current exposure is bounded to ~39K escrowed fxUSD (0.31% of supply), but a forged release or hostile configuration could impair that amount.
- **Dormant governance:** no Snapshot proposal since February 4, 2026; participation historically 4–16 voters
- **TVL contraction:** December 5 TVL was 77.8% below October 18, crossing the reassessment trigger.
- **Keeper dependency:** Rebalancing and liquidation rely on external keepers; failure to act in time could lead to under-collateralization

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [ ] **Unverified contract source** — fxUSD implementation and the implementations supporting the confirmed material paths are source-verified; addresses and sources are recorded in the [October snapshot evidence](https://github.com/yearn/risk-score/blob/a4e9906320fa78527fcc0406778a71df6695a3c7/reports/evidence/fx-fxusd-2026-10-18.json) ✅
- [ ] **No audit** — Protocol has 21 audits from 3 reputable firms ✅
- [ ] **Unverifiable reserves** — All reserves verifiable on-chain ✅
- [ ] **Total centralization** — Verified material controllers use at least three Safe signers. Indirect role coverage remains open.

**The verified paths did not trigger a critical gate.** Indirect permission coverage remains open as noted above.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits & Security Reviews**

| Score | Audit coverage | Bug bounty |
|-------|-----------------|------------|
| **1** | 3+ audits by top firms | Active, max payout >$1M |
| **2** | 2+ audits by reputable firms | Max payout >$200K |
| **3** | 1 audit by reputable firm | Bounty program present |
| **4** | 1 audit by lesser-known firm or dated | Minimal or no bounty |
| **5** | No audit (CRITICAL GATE) | — |

**Score: 1.5/5** — 21 audits from Secbit, Trail of Bits, and OpenZeppelin provide exceptional coverage, and the active AladdinDAO bounty explicitly covers f(x) with a $500K maximum payout. That bounty clears the score-2 threshold but not the >$1M score-1 threshold; the complex surface (multiple markets, managers, bridge, oracle and stability systems) also supports retaining an intermediate 1.5 rather than a perfect score.

**Subcategory B: Historical Track Record**

| Score | Time in production | Scale (TVL) |
|-------|-------------------|-------------|
| **1** | >2 years | Sustained >$100M |
| **2** | 1–2 years | >$50M |
| **3** | 6–12 months | >$10M |
| **4** | 3–6 months | <$10M |
| **5** | <3 months | No meaningful TVL |

**Score: 2.5/5** — fxUSD has over two years of operating history and no disclosed user-fund-loss exploit. Current TVL of $26.98M falls between the $10M and $50M bands, and the 77.8% contraction makes the earlier $100M+ periods a poor proxy for current scale. The midpoint reflects the weaker scale and longer history.

**Audits & Historical Score = (1.5 + 2.5) / 2 = 2.00**

**Score: 2.00/5** — Audit breadth and operating history are offset by the TVL contraction.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

| Score | Contract Upgradeability | Timelock | Privileged Roles |
|-------|------------------------|----------|-----------------|
| **1** | Immutable or fully decentralized DAO | 48h+ timelock on critical operations | Multisig above 3/5 threshold, no EOA roles. Multi-party approval required |
| **2** | Multisig 7/11+ with timelock | 24-48 hours | Limited roles, cannot seize funds |
| **3** | Multisig 5/9 with timelock | 12-24 hours | Some powerful roles, constrained by timelock |
| **4** | Multisig 3/5 or low threshold | <12 hours | Powerful admin roles with limited constraints |
| **5** | EOA or <3 signers (CRITICAL GATE) | No timelock | Unlimited admin powers |

**Score: 4.5/5** — Scored on the weakest verified material path: the emergency 3/4 Safe's immediate `updatePriceOracle` authority over the long and short pools, which can replace the pricing source and enable unbacked borrowing or manipulated liquidations against ~$18.19M of accounted collateral. Against the rubric this path reads 4 on signers (a low-threshold Safe, not the score-5 EOA or fewer-than-three-signer gate), 5 on delay (no timelock and no oracle allowlist) and 4 on privileged power (powerful and unconstrained on the oracle pointer, but it cannot upgrade contracts or grant core roles, and its direct fund movement is limited to configured strategies, so it is not "unlimited admin powers"). Those read to 4.33, rounded up to 4.5 under the conservative-scoring rule. A 5.0 is not used because the untimelocked authority is confined to that setter and to bounded asset management, while upgrades and core role changes remain behind the 3-day timelock. The separate fxSAVE-admin 6/9 Safe can also grant itself claim-for permission and seize matured requested redemptions without delay; at ~$450,954 that path does not set the score. Further indirect permission coverage remains TODO above.

**Subcategory B: Programmability**

| Score | System Operations | PPS/Rate Definition |
|-------|------------------|---------------------|
| **1** | Fully programmatic | Calculated onchain algorithmically |
| **2** | Mostly programmatic with minor admin input | onchain with some parameters |
| **3** | Hybrid onchain/off-chain operations | onchain but reliant on admin updates |
| **4** | Significant manual intervention required | Off-chain accounting with periodic reporting |
| **5** | Fully custodial/centralized operations | Admin-controlled rate, no transparency |

**Score: 1.5/5** — Onchain position and share accounting handle core operations. Keepers and privileged parameter changes are the principal manual dependencies.

**Subcategory C: External Dependencies**

| Score | Protocol Dependencies | Criticality |
|-------|----------------------|-------------|
| **1** | No external dependencies | N/A |
| **2** | 1-2 blue-chip dependencies | Non-critical |
| **3** | 2-3 established protocol dependencies | Some critical functions depend on them |
| **4** | Many or newer protocol dependencies | Critical functionality depends on them |
| **5** | Single point of failure dependency | Failure breaks entire protocol |

**Score: 4.0/5** — Several dependencies are critical. Chainlink and Curve jointly gate V2 activity, WBTC custody supports 65.6% of collateral value, and Aave holds 10.42M USDC for fxSP. Lido and Uniswap provide collateral and pricing inputs. The optional Base bridge has a limited escrow exposure.

**Centralization Score = (4.5 + 1.5 + 4.0) / 3 = 3.333…**

**Score: 3.33/5** — Immediate pool-oracle and fxSAVE redemption control, as well as critical dependencies, offset onchain automation and the timelock.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

| Score | Backing | Collateral Quality | Verifiability |
|-------|---------|-------------------|---------------|
| **1** | 100%+ onchain, over-collateralized | Blue-chip assets (ETH, WBTC, stablecoins) | Real-time onchain verification |
| **2** | 100% onchain collateral | High-quality DeFi assets (LSTs, major LPs) | onchain with some complexity |
| **3** | 100% collateral, some off-chain | Mixed quality or newer protocols | Periodic custodian attestation |
| **4** | Partially collateralized or custodial | Lower-quality or illiquid assets | Opaque or infrequent reporting |
| **5** | Uncollateralized or unverifiable (CRITICAL GATE) | Unknown or very high-risk assets | No verification possible |

**Score: 2.0/5** — Onchain V2 collateralization is 144.3%, with both long legs near 144%. WBTC remains the larger collateral leg and introduces custodian reliance. Aave deployment and immediate allocation authority add fund-management dependencies.

**Subcategory B: Provability**

| Score | Reserve Transparency | Reporting Mechanism | Third-Party Verification |
|-------|---------------------|--------------------|-----------------------|
| **1** | Fully onchain, anyone can verify | Programmatic, real-time | Multiple verification sources |
| **2** | Mostly onchain, some off-chain | onchain with periodic updates | Single reliable source |
| **3** | Hybrid onchain/off-chain | Manual reporting by admins | Known custodian attestation |
| **4** | Primarily off-chain | Infrequent reporting | Self-reported only |
| **5** | Opaque, cannot verify | No reporting | No verification |

**Score: 1.5/5** — V2 backing, legacy issuance, strategy balances and bridge escrow can be reconciled onchain. WBTC custody and Aave liquidity require separate checks.

**Funds Management Score = (2.0 + 1.5) / 2 = 1.75**

**Score: 1.75/5** — Strong on-chain collateralization and provability.

#### Category 4: Liquidity Risk (Weight: 15%)

| Score | Exit Mechanism | Liquidity Depth | Large Holder Impact |
|-------|---------------|----------------|---------------------|
| **1** | Direct 1:1 redemption, instant | >$10M, <0.5% slippage | Full exit with <0.5% impact |
| **2** | Direct redemption with minor delays | >$5M, <1% slippage | Exit with <1% impact over 1-3 days |
| **3** | Market-based or short queues | >$1M, 1-3% slippage | 3-7 days for full exit |
| **4** | Withdrawal queues or restrictions | <$1M, >3% slippage | >1 week or >10% impact |
| **5** | No clear exit mechanism | No liquidity | Cannot exit without massive losses |

**Score: 3.0/5** — The $7.00M primary market quotes 0.20% below par for 4M fxUSD, but 43.8% below par for 8M. Direct collateral redemption is closed at par, and large fxSP exits depend on market and Aave liquidity.

**Score: 3.0/5** — Moderate exits have market depth. Larger exits face market and Aave liquidity constraints.

#### Category 5: Operational Risk (Weight: 5%)

| Score | Team Transparency | Documentation | Legal/Compliance |
|-------|------------------|---------------|-----------------|
| **1** | Fully doxxed or well-known, established reputation | Excellent, comprehensive | Clear legal structure |
| **2** | Mostly public or known anons | Good, mostly complete | Established entity |
| **3** | Mixed unknown and known anons | Adequate, some gaps | Uncertain structure |
| **4** | Mostly unknown, limited info | Poor or outdated | No clear legal entity |
| **5** | Fully unknown, no reputation | No documentation | No legal structure |

**Score: 2.5/5** — The current core team is partially doxxed and mostly semi-anonymous. AladdinDAO has established contributors and institutional backing, but those AladdinDAO-level relationships are not treated as direct f(x) team membership. Documentation is good and comprehensive, and the published fee schedule matches onchain values. Legal structure is DAO-based with uncertain formal entity status. Onchain governance is effectively dormant — the last Snapshot proposal was FIP-30 on February 4, 2026 — so day-to-day authority rests with the multisig rather than token holders.

**Score: 2.5/5** — Good team reputation and documentation, but DAO structure with uncertain legal entity and dormant voting.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.00 | 20% | 0.400 |
| Centralization & Control | 3.333… | 30% | 1.000 |
| Funds Management | 1.75 | 30% | 0.525 |
| Liquidity Risk | 3.0 | 15% | 0.45 |
| Operational Risk | 2.5 | 5% | 0.125 |
| **Final Score** | | | **2.50** |

**Optional Modifiers:**
- Protocol live >2 years with no incidents: **-0.5** → Does not fully apply due to ChainSecurity vulnerability disclosure (though no exploitation occurred). Not applied.
- TVL maintained >$500M for >1 year: Not applicable

**Final Score: 2.50/5.0** — 0.400 + 1.000 + 0.525 + 0.450 + 0.125. December TVL contraction and critical dependencies move the score to Medium Risk. The immediate governance powers still warrant event-driven monitoring.

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.00–1.49** | **Minimal Risk** | Approved, high confidence |
| **1.50–2.49** | Low Risk | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | **Approved with enhanced monitoring** |
| **3.50–4.49** | **Elevated Risk** | Limited approval, strict limits |
| **4.50–5.00** | **High Risk** | Not recommended |

**Final Risk Tier: Medium Risk — Approved with enhanced monitoring.**

---

## Reassessment Triggers

- **Time-based**: Reassess in 6 months (June 2027)
- **TVL-based**: Reassess if TVL changes by more than 50%, or sustains above $150M for >1 month
- **Incident-based**: Reassess after any exploit, governance change, or collateral modification
- **Oracle control (highest priority)**: Reassess immediately on any long or short pool's `UpdatePriceOracle`, a changed `priceOracle()` pointer, any `EMERGENCY_ROLE` holder change, an existing oracle's ownership change, or a scheduled/executed deviation or spot-encoding change.
- **Governance**: Reassess on any core admin-role holder change, including fxSAVE's additional 6/9 administrator; on changes to Safe owners, thresholds or modules; or on reduced timelock delay or changed ProxyAdmin ownership.
- **fxSAVE redemptions**: Reassess on claim-for grants or unexpected claim recipients; track matured locked-proxy balances (currently ~$450,954) and investigate unexplained transfers.
- **Collateralization**: Reassess if system CR falls below 130%, or if the xWBTC pool aggregate CR falls below 125%
- **Collateral custody**: Reassess if `manage()` is called on the PoolManager or Stability Pool and material balances move into the Aave strategies
- **Liquidity**: Reassess if the primary Curve USDC/fxUSD pool falls below $5M, if fxSP's share of fxUSD supply exceeds 95%, or if the Stability Pool USDC buffer falls below 1%
- **Peg deviation** — Reassess if fxUSD trades below $0.95 for more than 24 hours or PoolConfiguration enables collateral redemption.
- **Bridge**: Reassess if LayerZero peers, receive libraries or DVN quorum change; if Base supply differs from Ethereum adapter escrow; or if either bridge-owner Safe changes threshold/ownership

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| March 29, 2026 | 2.5 | Initial assessment |
| May 13, 2026 | 2.2 | Reassessment: 3-day TimelockController took ownership of ProxyAdmin (April 20, 2026); supply ~18.1M → ~53.9M, TVL ~$29M → ~$89M. Governance 4.0 → 2.5, Historical Track Record 2.5 → 2.0; Medium → Low Risk |
| [August 15, 2026](https://github.com/yearn/risk-score/pull/352) | 2.15 | Reassessment and [issue #387](https://github.com/yearn/risk-score/issues/387) corrections (latest snapshot block 25,759,914): supply ~64.31M, TVL ~$95.9M, V2 CR ~135.6%, and primary Curve liquidity ~$7.52M. Verified the timelock holds `DEFAULT_ADMIN_ROLE` on all core contracts and was honored by the May 27–30 `updatePoolCapacity` operation, but both live price oracles remain owned by the operational 6-of-9 Safe; their scheduled ownership-transfer batch has been executable since April 23, 2026 but remains unexecuted, leaving a non-timelocked collateral-repricing path. Redemption remains Curve-EMA-gated and disabled, with its 20%-per-tick-per-call behavior clarified. Corrected active V2 collateral to wstETH/WBTC only, removed the uncorroborated $0.953 depeg, documented the $500K AladdinDAO bounty, corrected AladdinDAO-level contributor/backer attribution, and added the LayerZero Ethereum↔Base lock route with its route-specific DVN quorum. The Stability Pool USDC buffer recovered from 0.16% to ~10.65%, and snapshot-block Curve quotes show ~0.26% impact for a 4M fxUSD exit. Historical Track Record 2.0 → 1.5 and Governance 2.5 → 3.0 offset one another at the final-score level; Liquidity remains 3.0. The raw weighted score is 2.15, conservatively displayed as 2.2 (Low Risk). |
| [December 5, 2026](https://github.com/yearn/risk-score/pull/539) | 2.50 | October review identified immediate pool-oracle and fxSAVE redemption control. December 5 TVL was $26.98M (77.8% below October 18), with 12.61M canonical supply, 144.3% V2 collateralization, and 10.42M Stability Pool USDC deployed to Aave. Refreshed the live price-gate, mint authority, and bridge quorum. Medium Risk. |
