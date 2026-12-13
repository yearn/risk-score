# Protocol Risk Assessment: Flare — FXRP

- **Assessment Date:** August 21, 2026
- **Token:** FXRP (Flare FAsset of XRP)
- **Chain:** Ethereum
- **Token Address:** [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://etherscan.io/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110)
- **Final Score: 3.02/5.0**

## Overview + Links

**FXRP** is Flare's **FAsset representation of XRP**. The canonical token lives on Flare (chain ID 14). The [FAssets system](https://dev.flare.network/fassets/overview) uses the [Flare Data Connector (FDC)](https://dev.flare.network/fdc/overview) to verify XRPL payments. The backing model combines XRP in agent and Core Vault custody with agent vault and pool collateral. Ethereum holders reach the FAssets redemption paths by bridging back to Flare.

**On Ethereum, FXRP is deployed as a native [LayerZero Omnichain Fungible Token (OFT)](https://dev.flare.network/fxrp/oft)** at [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://etherscan.io/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110). It is a **bridged representation** of the canonical Flare FXRP: the [Flare OFT Adapter](https://flare-explorer.flare.network/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) locks canonical FXRP on Flare, and the Ethereum (and Base/BNB/Katana/HyperEVM/Monad) OFTs mint/burn their own local supply in response to LayerZero messages. There is no native XRP on Ethereum — FXRP-on-Ethereum is a cross-chain claim on the Flare-side lock, not a direct XRP wrapper.

**Use case being assessed (from issue #419):** FXRP as **collateral in a lending market**, analogous to the live [Morpho FXRP/RLUSD market](https://app.morpho.org/ethereum/market/0x4fa31e3f8ba345227d44e1cf48559eea53a90dd5311dc006984c060f2f311d96/fxrp-rlusd) (LLTV 77%). The plan is to use FXRP on **Katana**, which requires bridging via LayerZero.

**Key onchain metrics (August 21, 2026, Ethereum block 25,803,004):**

| Metric | Value |
|--------|-------|
| FXRP total supply (Ethereum) | **10,297,411.024623 FXRP** (~$14.2M) |
| FXRP price | ~$1.379 (tracks XRP, [DeFiLlama](https://coins.llama.fi/prices/current/ethereum:0xCE6170EA245dC8D1f275A710a062b70f125F0110)) |
| Canonical FXRP supply (Flare) | 147,766,176.811629 FXRP at [Flare block 67,911,881](https://flare-explorer.flare.network/block/67911881) (~87% of the 170M XRP cap) |
| Flare OFT Adapter escrow (backs all remote chains) | 15,829,539.356684 FXRP |
| Remote chains bridged from the escrow | 6 (Ethereum, Base, BNB, Katana, HyperEVM, Monad) |
| Ethereum share of remote supply | ~65.1% |
| Morpho Blue FXRP collateral | 9,941,091.532036 FXRP (~96.5% of Ethereum supply, ~$13.7M) |
| FXRP DEX liquidity (Ethereum) | ~$3.05M (Uniswap V3 RLUSD-FXRP) — ~21% of Ethereum supply by USD |
| Deployment date | February 10, 2026 (~6.3 months) |

**Links:**

- [FXRP Overview (Flare Developer Hub)](https://dev.flare.network/fxrp/overview)
- [FXRP OFT Docs](https://dev.flare.network/fxrp/oft)
- [FAssets Overview](https://dev.flare.network/fassets/overview)
- [FXRP Operational Parameters](https://dev.flare.network/fxrp/parameters)
- [Flare Network Docs](https://dev.flare.network/)
- [Flare Smart Accounts](https://dev.flare.network/smart-accounts/overview)
- [GitHub — flare-foundation](https://github.com/flare-foundation)
- [Audits](https://dev.flare.network/support/audits)
- [Immunefi FAssets Audit Competition (leaderboard)](https://immunefi.com/audit-competition/audit-comp-flare-fassets/leaderboard/)
- [Morpho FXRP/RLUSD market](https://app.morpho.org/ethereum/market/0x4fa31e3f8ba345227d44e1cf48559eea53a90dd5311dc006984c060f2f311d96/fxrp-rlusd)

## Contract Addresses

### Ethereum (assessed chain)

| Contract | Address | Role |
|----------|---------|------|
| FXRP (proxy) | [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://etherscan.io/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) | TransparentUpgradeableProxy; native LayerZero OFT. `token() == self`, `oftVersion() == 1`, `sharedDecimals() == 6` |
| FXRP implementation | [`0x0baf2d2108ea856514136c97612646623a76d024`](https://etherscan.io/address/0x0baf2d2108ea856514136c97612646623a76d024) | `FXRPOFT` (source-verified), extends LayerZero `OFTFeeUpgradeable` |
| FXRP ProxyAdmin | [`0x93bfc1329d6d4d94825434b2c0b55f56b34695c7`](https://etherscan.io/address/0x93bfc1329d6d4d94825434b2c0b55f56b34695c7) | OpenZeppelin ProxyAdmin; can upgrade the FXRP implementation |
| FXRP owner (multisig) | [`0x42D660C6C871a9176cEb102E9ad9722459Aa67D3`](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) | Gnosis Safe v1.4.1, **6-of-11**. Owns the OFT (`owner()`) and the ProxyAdmin |
| LayerZero EndpointV2 | [`0x1a44076050125825900e736c501f859c50fE728c`](https://etherscan.io/address/0x1a44076050125825900e736c501f859c50fE728c) | Authenticates and delivers OFT messages; the only caller of `lzReceive` that can mint/burn FXRP on Ethereum |
| Morpho Blue | [`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://etherscan.io/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) | Holds ~9.94M FXRP (~96.5% of Ethereum supply) as lending collateral |
| RLUSD | [`0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD`](https://etherscan.io/address/0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD) | Loan asset in the Morpho FXRP/RLUSD market |

### Flare (canonical chain)

| Contract | Address | Role |
|----------|---------|------|
| Canonical FXRP | [`0xAd552A648C74D49E10027AB8a618A3ad4901c5bE`](https://flare-explorer.flare.network/address/0xAd552A648C74D49E10027AB8a618A3ad4901c5bE) | FAsset ERC-20 minted by the FAssets system (proxy; not Ownable) |
| FXRP OFT Adapter | [`0xd70659a6396285BF7214d7Ea9673184e7C72E07E`](https://flare-explorer.flare.network/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) | Locks canonical FXRP when bridging out (`token()` = canonical FXRP); holds ~15.83M FXRP escrow |
| Flare adapter owner | [`0xbe653C54DF337F13Fcb726101388F4a4803049F3`](https://flare-explorer.flare.network/address/0xbe653C54DF337F13Fcb726101388F4a4803049F3) | Gnosis Safe **6-of-11** (same signer set as the Ethereum Safe). Also `governance()` on all three FAssets contracts below |
| FAssets AssetManager (FXRP) | [`0x2a3Fe068cD92178554cabcf7c95ADf49B4B0B6A8`](https://flare-explorer.flare.network/address/0x2a3Fe068cD92178554cabcf7c95ADf49B4B0B6A8) | Mints/redeems canonical FXRP against agent collateral (`FXRP.assetManager()`). `governance()` = the 6-of-11 Safe |
| AssetManagerController | [`0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3`](https://flare-explorer.flare.network/address/0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3) | Sets FAssets parameters (CRs, minting cap, fees) across asset managers. `governance()` = the 6-of-11 Safe |
| CoreVaultManager | [`0x6c8d96dEfE4cbEE05FA969Fc0Ac436d94Fc21784`](https://flare-explorer.flare.network/address/0x6c8d96dEfE4cbEE05FA969Fc0Ac436d94Fc21784) | Controls the XRPL Core Vault (destinations, pause). `governance()` = the 6-of-11 Safe; `paused() == false` |
| GovernanceSettings | [`0x1000000000000000000000000000000000000007`](https://flare-explorer.flare.network/address/0x1000000000000000000000000000000000000007) | Flare system contract. `getTimelock()` = **3600 s (1 hour)**; `getGovernanceAddress()` = the 6-of-11 Safe |

### Remote OFT deployments (peered directly to the Ethereum OFT)

Every contract below is a LayerZero peer of the Ethereum OFT, which means each one can originate a message that mints Ethereum FXRP. All five are owned by 6-of-11 Safes with the **identical 11-signer set** as the Ethereum Safe (verified onchain). Base, BNB, and Monad are owned by the **same Safe address** as Ethereum ([`0x42D6…67D3`](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3)); HyperEVM ([`0x0144…cfd8`](https://hyperevmscan.io/address/0x0144603c28313F30fa573448406721792E46cfd8)) and Katana ([`0xb8bc…D257`](https://explorer.katanarpc.com/address/0xb8bcdEb56Aa56ef2e89E01f9E4b2641C61CbD257)) use distinct Safe addresses with the same 11 signers.

| Chain (EID) | FXRP OFT | Owner | Supply |
|-------------|----------|-------|--------|
| Base (30184) | [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://basescan.org/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) | 6-of-11 Safe [`0x42D6…67D3`](https://basescan.org/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) (same address as Ethereum) | 524,489.635409 |
| BNB Chain (30102) | [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://bscscan.com/address/0xce6170ea245dc8d1f275a710a062b70f125f0110) | 6-of-11 Safe [`0x42D6…67D3`](https://bscscan.com/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) (same address as Ethereum) | 130,268.790069 |
| HyperEVM (30367) | [`0xd70659a6396285BF7214d7Ea9673184e7C72E07E`](https://hyperevmscan.io/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) | 6-of-11 Safe [`0x0144…cfd8`](https://hyperevmscan.io/address/0x0144603c28313F30fa573448406721792E46cfd8) | 1,079,249.221440 |
| Monad (30390) | [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://monadexplorer.com/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) | 6-of-11 Safe [`0x42D6…67D3`](https://monadexplorer.com/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) | 3,797,974.851127 |
| Katana (30375) | [`0x565f9415b9c285c03c008e73088148f28d218059`](https://explorer.katanarpc.com/address/0x565f9415b9c285c03c008e73088148f28d218059) | 6-of-11 Safe [`0xb8bc…D257`](https://explorer.katanarpc.com/address/0xb8bcdEb56Aa56ef2e89E01f9E4b2641C61CbD257) | 145.834016 |

Of HyperEVM's supply, **1,052,056.598240 FXRP** is held by the HyperCore linkage system address [`0x2000…016f`](https://hyperevmscan.io/address/0x200000000000000000000000000000000000016f) — HyperCore balances are a *subset* of the HyperEVM ERC-20 supply, not an additional remote supply.

### Katana (target chain for the lending use case)

Katana is the chain on which FXRP would be used as Morpho collateral (issue #419). Its FXRP OFT and owner Safe are listed in the remote-OFT table above; the remaining Katana-specific contracts are:

| Contract | Address | Role |
|----------|---------|------|
| Katana LayerZero EndpointV2 | [`0x6F475642a6e85809B1c36Fa62763669b1b48DD5B`](https://explorer.katanarpc.com/address/0x6F475642a6e85809B1c36Fa62763669b1b48DD5B) | Katana's EndpointV2 (EID 30375) |
| Katana FXRP ProxyAdmin | [`0x6fbb…fdc3`](https://explorer.katanarpc.com/address/0x6fbb5888b05b6624f6c4c00d34e2ec0373adfdc3) | Owned by the Katana Safe [`0xb8bc…D257`](https://explorer.katanarpc.com/address/0xb8bcdEb56Aa56ef2e89E01f9E4b2641C61CbD257); can upgrade the Katana FXRP implementation with no timelock |

**Bridge reconciliation (August 21, 2026).** The six remote `totalSupply()` reads and the Flare adapter balance reconcile exactly in FXRP units. The time-matched blocks are Ethereum 25,803,004, Monad 97,887,752, HyperEVM 43,770,681, Base 50,259,942, BNB Chain 117,218,653, Katana 40,566,420 and Flare 67,911,881. This test reconciles bridged FXRP with locked canonical FXRP. The Core Vault and agent balances are a separate XRPL reserve check.

| Chain | FXRP `totalSupply()` |
|-------|---------------------:|
| Ethereum | 10,297,411.024623 |
| Monad | 3,797,974.851127 |
| HyperEVM | 1,079,249.221440 |
| Base | 524,489.635409 |
| BNB Chain | 130,268.790069 |
| Katana | 145.834016 |
| **Sum of remote supply** | **15,829,539.356684** |
| **Flare adapter escrow** (`canonicalFXRP.balanceOf(adapter)`) | **15,829,539.356684** |
| **Difference** | **0** |

Ethereum is the dominant remote chain (~65.1% of bridged FXRP), followed by Monad (~24.0%) and HyperEVM (~6.8%). Note that HyperCore (Hyperliquid L1) is **not** a separate remote supply: the HyperCore linkage system address [`0x2000…016f`](https://hyperevmscan.io/address/0x200000000000000000000000000000000000016f) holds 1,052,056.598240 FXRP *within* the HyperEVM ERC-20 supply above, so counting it separately would double-count.

## Audits and Due Diligence Disclosures

The FXRP/FAssets stack has an extensive, multi-firm audit history. The Ethereum FXRP token itself is a thin wrapper (`FXRPOFT` → `FAssetOFT` → LayerZero's standard, widely-audited `OFTFeeUpgradeable`), so the material audit surface is the FAssets system and the OFT Adapter.

| Scope | Auditor | Date | Report |
|-------|---------|------|--------|
| FAssets | OpenZeppelin | Jan 2026 | [PDF](https://dev.flare.network/assets/files/20260128-OpenZeppelin-FAssets-484601fddc2f576c1c7df3a80869b36c.pdf) |
| FAssets Diff v3 | Zellic | Nov 2025 | [PDF](https://dev.flare.network/assets/files/20251125-Zellic-Flare-FAssets-diff-v3-06faf4b4fcf788007e3984a3d70b1341.pdf) |
| FAssets Diff v2 | Zellic | Oct 2025 | [PDF](https://dev.flare.network/assets/files/20251020-Zellic-Flare_FAssets_diff-v2-897466ac721e5bb4fb911c9ed81bbcae.pdf) |
| FAssets Diff v1 | Zellic | Sep 2025 | [PDF](https://dev.flare.network/assets/files/20250923_Zellic-Flare-FAssets-diff-v1-b8551ec5a4b5ee89f93bdd13ab2bea84.pdf) |
| FAsset OFTAdapter | Zellic | Aug 2025 | [PDF](https://dev.flare.network/assets/files/20250409-Zellic-FAsset_OFTAdapter_Report-839b4186f6bce1c67d1ff6262af936c8.pdf) |
| FAsset Smart Contracts v1.2 | Zellic | Aug 2025 | [PDF](https://dev.flare.network/assets/files/20250801-Zellic-Flare_FAssets_Audit_Report_08_2025-b9de3eb32fbd7af035b9d6d6254602cd.pdf) |
| FAsset Immunefi Audit Competition | Immunefi | Jun 2025 | [Leaderboard](https://immunefi.com/audit-competition/audit-comp-flare-fassets/leaderboard/) |
| FAssets v1.1 (Core Vault) | Coinspect | Apr 2025 | [PDF](https://dev.flare.network/assets/files/20250401-Coinspect-SmartContractAudit-Flare-FAssetCoreVault-v250506-30b90828151618d69e05689febda563d.pdf) |
| FAssets V2 Updates | Coinspect | Dec 2024 | [PDF](https://dev.flare.network/assets/files/20241215-Coinspect-SmartContractAudit-Flare-FAssetV2Updates-v241217-0eabaea3059ecf2eceb673fe2278089f.pdf) |
| FAssets Update | Coinspect | Sep 2024 | [PDF](https://dev.flare.network/assets/files/20240901-Coinspect-SmartContractAudit-Flare-FassetUpdate-v240910-4a3297bd5e7f5a45ecc36c1e23b7e6f7.pdf) |
| FAsset Liquidator | Coinspect | Dec 2023 | [PDF](https://dev.flare.network/assets/files/20231207-Coinspect-Flare-Smart_Contract_Review-FAsset_Liquidator-v231207-59702b90f3f564fedc2436ebc2cca35e.pdf) |
| FAsset V2 Bots | Coinspect | Oct 2023 | [PDF](https://dev.flare.network/assets/files/20231001-Coinspect-Flare-Source_Code_Review-FAsset_Bots-v240220-974e96f9f2ff335a0c27fbcb41c261d1.pdf) |
| FAsset V2 Smart Contracts | Coinspect | Sep 2023 | [PDF](https://dev.flare.network/assets/files/20230901-Coinspect-Flare-Smart_Contract_Review-FAsset_V2-v240220-6d7fdd0d39746804905f0b2ba9074df9.pdf) |
| FAssets V1 | Coinspect | Jun 2022 | [PDF](https://dev.flare.network/assets/files/20220601-Coinspect_Smart_Contract_Audit_fAsset_v220829-6b444f231aa824e1c44328cca7d09d5e.pdf) |

**Architecture complexity:** the Ethereum FXRP contract is a minimal, standard LayerZero OFT (upgradeable). The full FXRP stack — FAssets minting, agent collateral, redemption queues, liquidations, the OFT Adapter, and Smart-Account auto-redeem flows — is substantially more complex, but most of that complexity lives on Flare, outside the Ethereum contract surface being assessed.

**Unresolved findings:** no outstanding critical/high findings are disclosed on the public audit page.

### Bug Bounty

**Finding: FXRP has no active bug bounty.** This is a live gap in the security posture, not a documentation nit.

- **The Immunefi program is gone.** `https://immunefi.com/bug-bounty/flarenetwork/information/` returns **HTTP 404**, as does every other plausible Flare slug on Immunefi. This is not bot-blocking: the Flare audit-competition page on the same host still returns 200. Last confirmed live **May 16, 2026** ([Wayback CDX index](http://web.archive.org/cdx/search/cdx?url=immunefi.com/bug-bounty/flarenetwork/*&output=text&fl=timestamp,statuscode&filter=statuscode:200)).
- **No replacement is advertised anywhere.** Flare's [Developer Hub](https://dev.flare.network/) still links the dead URL from its site-wide footer, as does the [audits page](https://dev.flare.network/support/audits) and the [July 2024 launch announcement](https://flare.network/news/flare-immunefi-launch-a-comprehensive-bug-bounty-program); no other bounty platform is referenced in Flare's documentation. HackenProof returns a not-found page for a Flare program, and no Flare program was found on the other major platforms checked.
- **Archived terms**, for reference on what lapsed: the last full snapshot ([February 17, 2026](http://web.archive.org/web/20260217213522/https://immunefi.com/bug-bounty/flarenetwork/information/)) shows a smart-contract critical maximum of **$250,000** — a cap on a formula ("10% of the funds directly affected"), not a flat payout — live since July 16, 2024, paid in FLR.
- **Why it matters here:** the FAssets stack is large, recently modified (OpenZeppelin audit Jan 2026, Zellic diffs through Nov 2025) and holds custody of real XRP. A standing bounty is the main continuous-coverage control between scheduled audits, and Flare currently has none while still advertising one. Scored accordingly (see *Category 1*).
- Safe Harbor (SEAL 911): not disclosed in Flare's public documentation, and the SEAL registry has no reachable machine-readable adopter list to check against — could not be verified.

## Historical Track Record

- **Flare Network:** launched 2020 (mainnet); the FAssets system has been in development since 2022 and live on Flare mainnet since 2024–2025. FXRP is Flare's flagship FAsset.
- **FXRP on Ethereum:** deployed **February 10, 2026** ([tx `0x0b62e485022965d092676affa0f8b468287ab406d4715444b8b057de25e6db1f`](https://etherscan.io/tx/0x0b62e485022965d092676affa0f8b468287ab406d4715444b8b057de25e6db1f), block 24,426,330) — **~6.3 months** in production. Ownership was transferred from the deployer EOA to the 6-of-11 Safe three hours after deployment ([tx `0x03099ca3a095a441d946cfa8373dc2b8968208521ac0dbf6601199e18dd16748`](https://etherscan.io/tx/0x03099ca3a095a441d946cfa8373dc2b8968208521ac0dbf6601199e18dd16748)).
- **Scale:** Ethereum FXRP supply ~10.30M (~$14.2M at ~$1.379). ~96.5% of it sits in Morpho Blue as collateral. Across Flare, FXRP DeFi TVL is ~$27.9M (Kinetic) plus smaller pools ([DeFiLlama yields](https://yields.llama.fi/pools)); the canonical Flare FXRP supply is ~147.77M against a 170M XRP minting cap (~87% utilized).
- **Security incidents:** no known exploit of FXRP/FAssets or the OFT bridge to date. Flare has operated without a material FAssets loss since launch.
- **Peg:** FXRP is not pegged to USD — it tracks XRP (currently ~$1.37). There is no FXRP "depeg" concept; the relevant stability property is the over-collateralization of the FAssets backing and the 1:1 redeemability for XRP.
- **Holder concentration (Ethereum):** extremely high — Morpho Blue [`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://etherscan.io/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) holds 9,941,091.53 FXRP (~96.5%), and [`0xFa666BD8ec87d0dad7D1cb8f1bfaea24F276dBcA`](https://etherscan.io/address/0xFa666BD8ec87d0dad7D1cb8f1bfaea24F276dBcA) holds a further 300,000 (~2.9%) ([Blockscout holders](https://eth.blockscout.com/token/0xCE6170EA245dC8D1f275A710a062b70f125F0110?tab=holders)). All other holders combined are <1%.

## Funds Management

FXRP-on-Ethereum has two layers of backing:

1. **Bridge layer (assessed token):** each Ethereum FXRP is backed 1:1 by canonical FXRP locked in the Flare OFT Adapter [`0xd70659…7E07E`](https://flare-explorer.flare.network/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E). This lock is fully on-chain and the invariant (remote supply ≈ adapter escrow) reconciles at the snapshot block.
2. **FAssets layer (canonical FXRP):** canonical FXRP is over-collateralized by the FAssets system — XRP held by agents on XRPL (FDC-attested) plus vault collateral (USDT) and pool collateral (FLR).

### Accessibility

- **Minting and redemption as documented on December 13, 2026.** [Public FXRP minting](https://dev.flare.network/fassets/minting) pays XRP to the Core Vault on XRPL, with FDC verification and mint finalization on Flare. Ordinary [redemption](https://dev.flare.network/fassets/redemption#how-core-vault-fxrp-is-redeemed) uses the agent ticket queue. It can fill partially and fees affect the net XRP payout. [Direct Core Vault redemption](https://dev.flare.network/fassets/core-vault#direct-redemption-users) requires a KYC-approved XRPL destination and a minimum amount. It generally settles in a daily signing window and ranks below agent returns. Ethereum exits are through the DEX or the OFT back to Flare.
- **Atomicity:** FAssets mint/redemption spans two chains (XRPL + Flare) and is inherently asynchronous. The LayerZero OFT leg (Flare↔Ethereum) is also asynchronous (minutes, DVN-gated).
- **Fees and limits.** The August snapshot used a 170M XRP minting cap and a 10 XRP lot size. The live [operational parameters](https://dev.flare.network/fassets/operational-parameters) and the [redemption fee rules](https://dev.flare.network/fassets/redemption#fees) govern each route.

### Token Mint Authority

The Ethereum FXRP is a LayerZero OFT with **no public `mint` function and no AccessControl**. Minting/burning of Ethereum FXRP happens only inside the OFT's `lzReceive`/`send` flow, which the token itself restricts to the LayerZero EndpointV2.

**Mint mechanism:** Bridge/attestation-driven (LayerZero OFT `_credit`/`_debit`), gated by the LayerZero EndpointV2 and authenticated by the configured peers and a **4-of-4 DVN quorum**.

**Mint requires backing:** Yes at the system level — minting Ethereum FXRP requires a corresponding lock of canonical FXRP in the Flare adapter (the OFT lock model). A forged LayerZero message could still mint unbacked Ethereum FXRP, but that is a bridge-compromise path, bounded by the lock model (see below).

**Per-address mint authority** (verified onchain August 21, 2026, token [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://etherscan.io/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110)):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| [`0x1a44076050125825900e736c501f859c50fE728c`](https://etherscan.io/address/0x1a44076050125825900e736c501f859c50fE728c) (LayerZero EndpointV2) | ✓ | ✓ | `lzReceive` caller → OFT `_credit`/`_debit` | Only contract that can invoke the token's receive path; authenticates messages via the 4-of-4 DVN quorum and the peer table |
| [`0x42D660C6C871a9176cEb102E9ad9722459Aa67D3`](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) (6-of-11 Safe) | — | — | `owner()` | Can set peers, enforced options, fee BPS, delegate — but has **no direct mint** |
| [`0x93bfc1329d6d4d94825434b2c0b55f56b34695c7`](https://etherscan.io/address/0x93bfc1329d6d4d94825434b2c0b55f56b34695c7) (ProxyAdmin, owned by the Safe) | — | — | Upgrade authority | Can swap the implementation; a malicious upgrade could add a mint function — no timelock |

**Peers (message originators that can trigger mint on Ethereum):** enumerated by scanning `peers(uint32)` across every mainnet EID (30100–30420), the Ethereum OFT authorizes **six** sources — not just the Flare adapter:

| Source chain | EID | Authorized peer |
|--------------|-----|-----------------|
| Flare (canonical adapter) | 30295 | [`0xd70659…7E07E`](https://flare-explorer.flare.network/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) |
| Monad | 30390 | [`0xCE61…F0110`](https://monadexplorer.com/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) |
| HyperEVM | 30367 | [`0xd706…7E07E`](https://hyperevmscan.io/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) |
| Base | 30184 | [`0xCE61…F0110`](https://basescan.org/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) |
| BNB Chain | 30102 | [`0xCE61…F0110`](https://bscscan.com/address/0xce6170ea245dc8d1f275a710a062b70f125f0110) |
| Katana | 30375 | [`0x565f…8059`](https://explorer.katanarpc.com/address/0x565f9415b9c285c03c008e73088148f28d218059) |

This is a **mesh topology, not a hub-and-spoke**: Ethereum accepts mint messages directly from five sibling OFTs, not only from the escrow-holding Flare adapter. See *Bridge Model* below for why that matters.

**Rate limits / supply caps:** none on the Ethereum OFT itself. The FAssets minting cap (170M XRP) caps canonical supply; the OFT escrow is the natural cap on bridged supply (a forged message could exceed it).

**Backing check at mint time:** None on-chain at the token level — the OFT mints in response to an authenticated message; the 1:1 lock on Flare is what provides backing. This is the standard OFT `lock` model.

### Bridge Model (Pass 1.6 segmentation)

**Model: `lock` (bridged representation).** The canonical FXRP lives on Flare and is **locked/escrowed** in the Flare OFT Adapter (not minted by it — the adapter holds `token() = canonical FXRP` and has no mint authority over it). The Ethereum FXRP is a **remote, bridged claim**. Consequences:

- The bridge-controlled message path **cannot mint the canonical FXRP** on Flare. A compromise of the LayerZero path can mint unbacked FXRP *on Ethereum* (and other remote chains), diluting remote holders — but the **blast radius does not reach the canonical FXRP or the underlying XRP backing on Flare**.
- The reverse direction (Ethereum → Flare) releases canonical FXRP from the adapter's escrow — a forged message there could drain escrow up to the locked balance.
- **The escrow does not bound the Ethereum blast radius.** Because Ethereum peers five sibling OFTs directly (Monad, HyperEVM, Base, BNB, Katana) and not only the escrow-holding Flare adapter, Ethereum FXRP can be minted by a message that never touches the Flare escrow at all. Anyone who can mint on *any* peered chain — for example by upgrading that chain's OFT proxy — can bridge the result into Ethereum and receive genuine, fungible Ethereum FXRP that no escrow backs. The blast radius is therefore bounded away from canonical FXRP and XRP, but **not** bounded by the escrow on the Ethereum side.
- **The mesh is governed by one signer set.** The Ethereum OFT and its ProxyAdmin, the Flare adapter, and the Katana, HyperEVM, Monad, Base, and BNB OFTs are all owned by 6-of-11 Safes sharing the **identical 11 owner addresses** (verified onchain on each chain). None has a timelock. This concentrates rather than diversifies: a single signer-set compromise reaches every deployment on all six chains simultaneously, and the weakest-governed chain sets the effective security of Ethereum FXRP. The escrow-vs-remote-supply reconciliation would detect such an event, but only after the fact.

**DVN quorum (verified onchain, receive side).** LayerZero ULN config is per-route, so **every** inbound route that can mint Ethereum FXRP was read individually via `EndpointV2.getReceiveLibrary(FXRP, srcEid)` then `getConfig(FXRP, lib, srcEid, 2)`. All six use receive library [`0xc02A…24C2`](https://etherscan.io/address/0xc02Ab410f0734EFa3F14628780e6e695156024C2) and the same four required DVNs with **0 optional DVNs**:

| Route | Quorum |
|-------|--------|
| Flare → Ethereum (mints Ethereum FXRP) | **4-of-4** required |
| BNB Chain → Ethereum | **4-of-4** required |
| Katana → Ethereum | **4-of-4** required |
| Base → Ethereum | **4-of-4** required |
| Monad → Ethereum | **4-of-4** required |
| HyperEVM → Ethereum | **4-of-4** required |
| Ethereum → Flare (releases canonical escrow) | **4-of-4** required |

Required DVNs on the Ethereum receive side (names resolved via the [LayerZero metadata API](https://metadata.layerzero-api.com/v1/metadata)): LayerZero Labs [`0x589d…236b`](https://etherscan.io/address/0x589dedbd617e0cbcb916a9223f4d1300c294236b), Nethermind [`0xa59b…0ba5`](https://etherscan.io/address/0xa59ba433ac34d2927232918ef5b2eaafcf130ba5), Canary [`0xa4fe…c2cd`](https://etherscan.io/address/0xa4fe5a5b9a846458a70cd0748228aed3bf65c2cd), Horizen [`0x3802…f20d`](https://etherscan.io/address/0x380275805876ff19055ea900cdb2b46a94ecf20d). The Ethereum → Flare path uses the same four providers at their Flare-side addresses.

This is a **strong and, importantly, uniform multi-DVN configuration** — structurally the opposite of the single-DVN setup exploited in the April 2026 KelpDAO/rsETH incident. All four verifiers must independently attest on every route, so there is no weak inbound path that a message could be routed through to bypass the quorum. Two caveats: (a) source-chain confirmation depth varies from 20 down to **3** (HyperEVM) and **5** (Monad) — defensible for fast-finality chains, but it means a deep reorg on those chains is absorbed by less margin than on the Flare route; (b) the quorum itself is mutable by the 6-of-11 Safe (as LayerZero delegate) with no timelock.

### Collateralization

- **On Ethereum:** 1:1 backed by canonical FXRP locked in the Flare adapter (on-chain verifiable; reconciles at snapshot).
- **On Flare (canonical FXRP backing):** over-collateralized via the FAssets system:
  - **Vault collateral:** USDT, minimal CR **1.2** (safety CR 1.3).
  - **Pool collateral:** FLR (native), minimal CR **1.5** (safety CR 1.6).
  - **Minting pool holdings required:** 50% of an agent's backed FAssets.
  - **Liquidations:** on-chain — liquidators burn FAssets for collateral when an agent's CR falls below liquidation CR (≈10% below minimal CR). Challengers can trigger full liquidation for illegal agent actions.
- **Underlying XRP custody:** XRP is held **on XRPL — a separate chain, outside any smart contract** by agents (hot work + cold management addresses) and the governance-multisig **Core Vault**. The FDC provides trustless attestation of XRPL movements, and the over-collateralization backstops agent default — but the XRP itself is not inside a smart contract. This is the single most important custody fact for a collateral assessment.
- **Core Vault custody.** At [XRPL ledger 106,443,460](https://livenet.xrpl.org/ledgers/106443460), aligned to Ethereum block 25,803,004, the [Core Vault multisig](https://xrpscan.com/account/rfkXSaCZKTg1EZzec2rLDyrWHxRVJdtVXj) held **6,055,300.021330 XRP** in its account and **140,000,000 XRP** in fourteen outgoing 10M-XRP escrow objects. The [escrow design](https://github.com/flare-foundation/flare-specs/blob/main/src/FAsset/CoreVault.md#escrow-transactions) limits ordinary releases. On August 25 at [ledger 106,541,374](https://livenet.xrpl.org/ledgers/106541374), the account balance was **7,146,607.558189 XRP** and the escrow total was still 140M XRP. The later ledger also verified a **4-of-6** signer quorum and a disabled master key. These are gross Core Vault balances. A system-wide reconciliation also requires agent balances and obligations at the same cutoff.
- **Risk curation:** governance sets collateral types, CR thresholds, the minting cap (170M XRP), and agent approval. Changes are made through [Flare Improvement Proposals (FIPs)](https://proposals.flare.network/), which are initiated by the Flare Foundation and voted on by `WFLR`/staked-`FLR` holders (acceptance-based: a simple majority of cast votes, no quorum requirement); approved changes are executed by the Foundation or via governance contract calls. The developer docs do not publish the governing multisig, but it is readable onchain and the answer is material: `governance()` on the [AssetManager](https://flare-explorer.flare.network/address/0x2a3Fe068cD92178554cabcf7c95ADf49B4B0B6A8), the [AssetManagerController](https://flare-explorer.flare.network/address/0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3), and the [CoreVaultManager](https://flare-explorer.flare.network/address/0x6c8d96dEfE4cbEE05FA969Fc0Ac436d94Fc21784) all return [`0xbe65…49F3`](https://flare-explorer.flare.network/address/0xbe653C54DF337F13Fcb726101388F4a4803049F3) — **the same 6-of-11 Safe, with the same 11 signers, that owns the Flare OFT Adapter and the Ethereum/Katana/HyperEVM/Monad OFTs**. `productionMode()` is `true` and the Flare [`GovernanceSettings`](https://flare-explorer.flare.network/address/0x1000000000000000000000000000000000000007) system contract imposes `getTimelock() = 3600` seconds, so Flare-side parameter changes carry a **1-hour delay** — short, but unlike the Ethereum OFT it is not zero.

### Provability

- **Bridge escrow:** fully on-chain — `canonicalFXRP.balanceOf(flareAdapter)` and each remote OFT's `totalSupply()` are public and reconcile.
- **FAssets collateral:** on-chain — agent vault balances, collateral pool CPTs, and CR values are readable; prices come from the [FTSO](https://dev.flare.network/ftso/overview) (Flare's enshrined oracle).
- **XRP backing evidence.** FDC attests to XRPL movements. XRPL account state and escrow objects show actual Core Vault balances and release restrictions. FAssets collateral balances and ratios are separately readable on Flare.
- **Core Vault custody:** independently verifiable without trusting Flare — the XRPL account, its 4-of-6 signer quorum, its disabled master key and its live XRP balance are all readable from any XRPL node, and the permitted withdrawal destinations are readable from `CoreVaultManager` on Flare. That is stronger than the usual offchain-custody story, where a reader has only an attestation PDF.
- **Exchange rate:** N/A — FXRP is 1:1 with XRP; no privileged rate or PPS.
- **Third-party verification:** FDC (Flare's enshrined cross-chain data connector) is the verification layer for XRPL deposits/redemptions.
- **Reconciliation limit.** The six-chain OFT test covers the bridge claim, and the XRPL reads cover the Core Vault. The aggregate agent-side XRP balances and obligations were not reconciled at the August 21 cutoff. TODO: reconcile agent accounts and protocol obligations before asserting a system-wide reserve ratio.

## Liquidity Risk

- **Exit liquidity (Ethereum) is thin and concentrated:**
  - Uniswap V3 RLUSD-FXRP pool ~**$3.05M** ([DeFiLlama yields](https://yields.llama.fi/pools)) — the only meaningful DEX pair on Ethereum.
  - Morpho Blue FXRP collateral ~**$13.7M** is lending liquidity, not tradable DEX depth.
  - **No CEX listings** for FXRP-on-Ethereum (CoinGecko returns no market data for the token).
- **Redemption mechanism.** Ethereum users can sell FXRP on the DEX or bridge to Flare and enter the FAssets agent queue. The optional direct Core Vault path has KYC, minimum-size and daily settlement constraints. Both native XRP routes are asynchronous.
- **Large-holder impact:** severe. ~96.5% of supply sits in Morpho Blue. Any Morpho liquidation cascade would push FXRP into the ~$3M Uniswap pool; a large holder's exit would cause >10% price impact. DEX depth is ~21% of Ethereum supply by USD ($3.05M against a ~$14.2M market value) and ~$3M absolute, far below the $10M+ needed for smooth exits.
- **Historical liquidity under stress:** no FXRP-specific stress event observed in its ~6-month life. XRP itself is deeply liquid on CEXs, but that depth is not directly reachable from the Ethereum FXRP without bridging.

## Centralization & Control Risks

### Governance

- **Upgradeability:** FXRP is a TransparentUpgradeableProxy. The ProxyAdmin [`0x93bf…95c7`](https://etherscan.io/address/0x93bfc1329d6d4d94825434b2c0b55f56b34695c7) is owned by the **6-of-11 Safe** [`0x42D6…67D3`](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) — an upgrade can be executed **with no timelock**. The implementation has never been changed: the proxy has exactly one `Upgraded` event, emitted in the deployment transaction at block 24,426,330.
- **One signer set governs the whole mesh.** The same 11 owner addresses at threshold 6 control, with no timelock anywhere: the Ethereum OFT `owner()` and its ProxyAdmin — the same Safe [`0x42D6…67D3`](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) also owns the Base, BNB, and Monad OFTs; the Flare adapter via [`0xbe65…49F3`](https://flare-explorer.flare.network/address/0xbe653C54DF337F13Fcb726101388F4a4803049F3); the Katana OFT and its ProxyAdmin via [`0xb8bc…D257`](https://explorer.katanarpc.com/address/0xb8bcdEb56Aa56ef2e89E01f9E4b2641C61CbD257); and the HyperEVM OFT via [`0x0144…cfd8`](https://hyperevmscan.io/address/0x0144603c28313F30fa573448406721792E46cfd8). Each Safe's `getOwners()` returns the identical 11 addresses (verified onchain on each chain). Because Ethereum peers all of these, that one signer set is a single point of control over Ethereum FXRP's supply on six chains at once.
- **Multisig:** 6-of-11 Gnosis Safe v1.4.1 (11 owners, threshold 6). Current owner set and threshold are viewable in the Safe UI — Ethereum [`0x42D6…67D3`](https://safe.yaudit.dev/1/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3/), Flare [`0xbe65…49F3`](https://safe.yaudit.dev/14/0xbe653C54DF337F13Fcb726101388F4a4803049F3/). Signer identities are not enumerated here (per policy, signers are checked against docs only, and Flare does not publish the set).
- **No timelock** on upgrades or peer/config changes is the principal governance weakness. The 6-of-11 threshold is a meaningful barrier, but a compromised or malicious Safe majority could upgrade the FXRP implementation to introduce unbacked minting, repoint the peer table to a malicious OFT, change the DVN configuration, or — via the sibling OFTs it also controls — mint on a peered chain and bridge the proceeds into Ethereum. All with immediate effect and no on-chain warning window. Upgrade authority is arbitrary-code authority: it is functionally unlimited power over the token, merely gated behind six signatures.
- **Privileged roles:** the owner can `setPeer` (reroute mint/burn), `setEnforcedOptions`, `setFeeBps`/`setDefaultFeeBps`/`withdrawFees` (fees), `setDelegate`, `setMsgInspector`, `setPreCrime`, `transferOwnership`. None can pause or freeze user FXRP balances (the token has no blacklist/pause), but they can disrupt bridging and mint/burn routing.
- **Flare-side governance — the same Safe, plus a 1-hour timelock.** `governance()` on the FAssets [AssetManager](https://flare-explorer.flare.network/address/0x2a3Fe068cD92178554cabcf7c95ADf49B4B0B6A8), [AssetManagerController](https://flare-explorer.flare.network/address/0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3) and [CoreVaultManager](https://flare-explorer.flare.network/address/0x6c8d96dEfE4cbEE05FA969Fc0Ac436d94Fc21784) is [`0xbe65…49F3`](https://flare-explorer.flare.network/address/0xbe653C54DF337F13Fcb726101388F4a4803049F3) — the same 6-of-11 Safe and the same 11 signers as the entire OFT mesh. So that one signer set controls both the bridge topology **and** FAssets risk curation (collateral ratios, minting cap, agent approval, Core Vault destinations). Unlike the Ethereum side it is at least delayed: `GovernanceSettings.getTimelock()` = **3600 s**, with `productionMode() == true` and a published executor set of 8 addresses (7 of which are also Safe owners).
- **XRP Core Vault:** the [Core Vault](https://dev.flare.network/fassets/core-vault) is an XRPL multisig, [`rfkXSaCZKTg1EZzec2rLDyrWHxRVJdtVXj`](https://xrpscan.com/account/rfkXSaCZKTg1EZzec2rLDyrWHxRVJdtVXj). Its signer count and threshold are not in the docs but are public on XRPL: **4-of-6**, master key disabled. See *Collateralization* above.

### Programmability

- **Bridge operations:** fully programmatic — `send`/`lzReceive` are pure smart-contract logic; the DVN verification and execution are automated by LayerZero infrastructure.
- **No manual rate/PPS:** FXRP has no exchange rate; 1 FXRP = 1 XRP claim. No privileged price updates on Ethereum.
- **Admin input:** limited to configuration (peers, fees, options) and upgrades.
- **Off-chain dependencies:** the FAssets layer on Flare relies on agents (off-chain bots) and FDC attestation providers; on Ethereum the OFT has no keeper/relayer dependency beyond LayerZero's standard executor/DVN infrastructure.

### External Dependencies

| Dependency | Criticality | Notes |
|-----------|-------------|-------|
| **LayerZero V2** (EndpointV2 + 4 DVNs) | **Critical** for the assessed token | The entire Ethereum FXRP mint/burn path and the bridge to Flare/Katana depend on it. The 4-of-4 DVN quorum is strong, but LayerZero is still a third-party messaging layer whose failure or compromise breaks the token's cross-chain function. |
| **Flare FAssets system** (canonical FXRP) | **Critical** for backing | The ultimate backing of every Ethereum FXRP. A failure (agent default cascade, FDC failure, governance parameter error) impairs the 1:1 redeemability that underpins FXRP's value. Governed by the same 6-of-11 Safe as the bridge, behind a 1-hour timelock. |
| **XRP / XRPL** | Critical for the underlying | FXRP value tracks XRP; XRP price collapse or XRPL outage affects FXRP's collateral value and redemption. |
| **FTSO** (Flare oracle) | Indirect | Prices FAssets collateral (USDT/FLR) for CR and liquidations on Flare. |
| **Morpho Blue** (for the assessed use case) | Situational | ~96.5% of Ethereum FXRP is locked there; a Morpho-level event (bad-debt spiral in the FXRP/RLUSD market) would stress FXRP exit liquidity. |

### Critical Permission Paths and Weakest Link

The Ethereum OFT ProxyAdmin is the weakest immediate control on the assessed collateral. The 6-of-11 Safe can replace the implementation without a delay, affecting the entire Ethereum FXRP supply. The same signer set also controls the peer and bridge configuration, so the DVN quorum does not constrain owner or upgrade actions. See the [ProxyAdmin](https://etherscan.io/address/0x93bfc1329d6d4d94825434b2c0b55f56b34695c7) and [owner Safe](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3).

## Operational Risk

- **Team:** Flare Foundation / Flare Network — publicly known, established since 2020, with a large developer ecosystem, public GitHub ([flare-foundation](https://github.com/flare-foundation)), and active governance (Flare Portal, proposals). Well-doxxed leadership.
- **Documentation:** excellent and comprehensive — the [Flare Developer Hub](https://dev.flare.network/) covers FAssets, FXRP, the OFT bridge, parameters, and audits in depth.
- **Legal structure:** the Flare website and ecosystem are operated by **Flare Ecosystems Limited**, a corporation formed in the **British Virgin Islands** (registered office: Commerce House, Wickhams Cay 1, P.O. Box 3140, Road Town, Tortola, BVI VG 1110), per the [Terms of Service & Privacy Policy](https://flare.network/privacy-policy/) (§ 31 "Corporate Information"). Protocol development and governance are led by the Flare Foundation.
- **Incident response:** no FAssets/FXRP loss event to evaluate; the system's design (over-collateralization, liquidators, challengers, Core Vault multisig) is itself a documented risk framework.

## Monitoring

### Key Contracts to Monitor

| Contract | Address | What to Monitor |
|----------|---------|-----------------|
| FXRP (Ethereum) | [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://etherscan.io/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) | `totalSupply()`, `peers(eid)` changes, `Upgraded` events |
| FXRP ProxyAdmin | [`0x93bfc1329d6d4d94825434b2c0b55f56b34695c7`](https://etherscan.io/address/0x93bfc1329d6d4d94825434b2c0b55f56b34695c7) | any `upgrade`/`upgradeAndCall` (immediate alert — no timelock) |
| FXRP owner Safe | [`0x42D660C6C871a9176cEb102E9ad9722459Aa67D3`](https://etherscan.io/address/0x42D660C6C871a9176cEb102E9ad9722459Aa67D3) | `setPeer`, `setEnforcedOptions`, `transferOwnership`, owner-set changes |
| LayerZero EndpointV2 | [`0x1a44076050125825900e736c501f859c50fE728c`](https://etherscan.io/address/0x1a44076050125825900e736c501f859c50fE728c) | `getReceiveLibrary` / ULN `getConfig` changes (DVN quorum) |
| Flare OFT Adapter | [`0xd70659a6396285BF7214d7Ea9673184e7C72E07E`](https://flare-explorer.flare.network/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) | escrow balance (`canonicalFXRP.balanceOf(adapter)`) vs. sum of remote supplies |
| Canonical FXRP | [`0xAd552A648C74D49E10027AB8a618A3ad4901c5bE`](https://flare-explorer.flare.network/address/0xAd552A648C74D49E10027AB8a618A3ad4901c5bE) | total supply vs. minting cap (170M XRP) |
| FAssets AssetManagerController | [`0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3`](https://flare-explorer.flare.network/address/0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3) | CR thresholds, minting cap and fee changes; `governance()` changes |
| CoreVaultManager | [`0x6c8d96dEfE4cbEE05FA969Fc0Ac436d94Fc21784`](https://flare-explorer.flare.network/address/0x6c8d96dEfE4cbEE05FA969Fc0Ac436d94Fc21784) | `paused()`, `getAllowedDestinationAddresses()`, `coreVaultAddress()` — any new destination is a new exit for custodied XRP |
| XRP Core Vault (XRPL) | [`rfkXSaCZ…dtVXj`](https://xrpscan.com/account/rfkXSaCZKTg1EZzec2rLDyrWHxRVJdtVXj) | XRP balance and any `SignerListSet` — a quorum or signer change alters custody of the largest single XRP pool |
| Morpho Blue | [`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://etherscan.io/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) | FXRP balance; the FXRP/RLUSD market's borrow/supply and LLTV |
| Uniswap V3 RLUSD-FXRP | [`0x42271FcA1FA435B176D46a5544B2698a1E261782`](https://etherscan.io/address/0x42271FcA1FA435B176D46a5544B2698a1E261782) | pool depth; large swaps indicating forced sells |
| Monad FXRP OFT | [`0xCE6170EA245dC8D1f275A710a062b70f125F0110`](https://monadexplorer.com/address/0xCE6170EA245dC8D1f275A710a062b70f125F0110) | `totalSupply()`, `Upgraded` events — second-largest remote supply and a direct Ethereum peer |
| HyperEVM FXRP OFT | [`0xd70659a6396285BF7214d7Ea9673184e7C72E07E`](https://hyperevmscan.io/address/0xd70659a6396285BF7214d7Ea9673184e7C72E07E) | `totalSupply()`, `Upgraded` events — direct Ethereum peer |
| Katana FXRP OFT | [`0x565f9415b9c285c03c008e73088148f28d218059`](https://explorer.katanarpc.com/address/0x565f9415b9c285c03c008e73088148f28d218059) | `totalSupply()`, `Upgraded` events — direct Ethereum peer and the target chain for the lending use case |

### Critical Events & Thresholds

| Event | Threshold | Action |
|-------|-----------|--------|
| ProxyAdmin upgrade | any call | Immediate investigation (no timelock — treat as critical) |
| `setPeer` / peer-table change | any | Investigate — reroutes mint/burn authority |
| DVN quorum change (ULN config) | any | Re-evaluate bridge security before continued use — check every inbound route, not just Flare |
| `Upgraded` on any peered remote OFT (Monad, HyperEVM, Base, BNB, Katana) | any | Treat as an Ethereum mint-authority change: a peered OFT can mint and bridge in |
| Flare adapter escrow vs. sum of **all six** remote supplies | any deviation | Halt bridge use; investigate forged/stuck messages. This is the single strongest detector of an unbacked mint anywhere in the mesh |
| Canonical FXRP supply | approaching 170M XRP cap | Minting halts; monitor redemption demand |
| Core Vault `SignerListSet` or new allowed destination | any | Custody-parameter change on the largest XRP pool — investigate before continued use |
| Flare `governance()` change on any FAssets contract | any | Risk-curation authority moved; re-evaluate |
| Morpho FXRP market utilization / bad debt | borrow > supply buffer; any bad debt | Liquidation-cascade risk to FXRP liquidity |
| Uniswap RLUSD-FXRP depth | <$1M | Exit capacity dangerously thin |

### Key View Functions

- `FXRP.totalSupply()` — Ethereum supply (should track the Flare-side escrow minus other chains).
- `FXRP.peers(uint32 eid)` — peer table. All six authorized EIDs must be watched, not just Flare: Flare 30295, Monad 30390, HyperEVM 30367, Base 30184, BNB 30102, Katana 30375. Also watch for a **new** non-zero peer appearing at any other EID — `setPeer` on a fresh chain silently adds a mint path.
- `FXRP.owner()` — should remain the 6-of-11 Safe.
- `AssetManager.governance()` / `AssetManagerController.governance()` / `CoreVaultManager.governance()` (on Flare) — all should remain `0xbe65…49F3`; `GovernanceSettings.getTimelock()` should remain 3600.
- XRPL `account_objects(type=signer_list)` on the Core Vault — should remain `SignerQuorum 4` over 6 signers.
- `EndpointV2.getReceiveLibrary(FXRP, srcEid)` + `EndpointV2.getConfig(FXRP, lib, srcEid, 2)` — decode `(confirmations, requiredDVNCount, optionalDVNCount, threshold, requiredDVNs, optionalDVNs)` to re-verify the 4-of-4 quorum.
- `canonicalFXRP.balanceOf(flareAdapter)` (on Flare) — the escrow backing remote FXRP. Must equal the sum of `totalSupply()` across all six remote OFTs; at the snapshot block it matched to the unit.
- `morphoBlue.balanceOf(FXRP)` and the market's `totalSupplyAssets`/`totalBorrowAssets` (market id [`0x4fa31e3f…11d96`](https://app.morpho.org/ethereum/market/0x4fa31e3f8ba345227d44e1cf48559eea53a90dd5311dc006984c060f2f311d96/fxrp-rlusd)).

### Recommended Monitoring Frequency

- **ProxyAdmin / owner actions:** real-time (block-by-block) — the upgrade path has no timelock.
- **Escrow vs. remote supply reconciliation (all six chains):** hourly.
- **DVN quorum config:** daily (or on any LayerZero config-change event).
- **Morpho market utilization:** hourly.
- **Canonical FXRP supply vs. cap:** daily.
- **Core Vault signer list, allowed destinations and pause state:** daily.

## Appendix: Contract Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  XRPL (own chain)                      Flare (canonical)                   │
│  ┌──────────────┐   XRP deposit   ┌──────────────────┐                     │
│  │ Agent wallets │ ──────────────▶ │ FAssets system   │  mints canonical    │
│  │ + Core Vault │  (FDC-verified) │ (AssetManager)   │ ──────────▶ FXRP    │
│  │  (multisig)  │                 │ collateral: USDT │  0xAd55…C5bE         │
│  └──────────────┘                 │ (CR≥1.2) + FLR   │                      │
│                                    │ (CR≥1.5)         │                      │
│                                    └────────┬─────────┘                      │
│                                             │ lock (escrow)                  │
│                                             ▼                               │
│                                    ┌──────────────────┐                     │
│                                    │ FXRP OFT Adapter │  owner: 6-of-11      │
│                                    │ 0xd706…7E07E     │  Safe 0xbe65…49F3   │
│                                    └────────┬─────────┘                      │
└─────────────────────────────────────────────┼───────────────────────────────┘
                                              │ LayerZero V2 (EndpointV2)
                                              │ 4-of-4 DVNs: LZ Labs, Nethermind,
                                              │              Canary, Horizen
              ┌───────────────────────────────┼──────────────────────────────┐
              │  Ethereum (assessed)          │   sibling remote OFTs — each  │
              │  ┌────────────────────────┐   │   a DIRECT peer of Ethereum:  │
              │  │ FXRP OFT (proxy)       │◀──┼── Monad     0xCE61…F0110 3.80M│
              │  │ 0xCE61…F0110           │   ├── HyperEVM  0xd706…7E07E 1.08M│
              │  │ impl: FXRPOFT 0x0baf… │   ├── Base      0xCE61…F0110 524K │
              │                              ├── BNB       0xCE61…F0110 130K │
              │                              └── Katana    0x565f…8059  146  │
              │   (mesh, not hub-and-spoke: a mint on any sibling can be     │
              │    bridged into Ethereum without touching the Flare escrow)  │
              │  └──────┬─────────┬──────┘                                    │
              │         │mints    │holds-role(owner) / upgrade(ProxyAdmin)    │
              │         ▼         ▼                                            │
              │  ┌────────────┐ ┌──────────────────────────────────────────┐ │
              │  │ EndpointV2 │ │ 6-of-11 Safe 0x42D6…67D3                 │ │
              │  │ 0x1a44…28c │ │  └── ProxyAdmin 0x93bf…95c7 (no timelock)│ │
              │  └────────────┘ │  SAME 11 SIGNERS also own the Flare       │ │
              │                 │  adapter + Katana/HyperEVM/Monad OFTs     │ │
              │                 └──────────────────────────────────────────┘ │
              │  FXRP deposited as collateral                                 │
              │  ┌────────────────────────┐                                    │
              │  │ Morpho Blue            │ ~96.5% of supply                  │
              │  │ 0xBBBB…FFCb            │ (FXRP/RLUSD, LLTV 77%)            │
              │  └────────────────────────┘                                    │
              └───────────────────────────────────────────────────────────────┘
```

---

## Risk Summary

### Key Strengths

- **Strong bridge security:** 4-of-4 required DVNs (LayerZero Labs, Nethermind, Canary, Horizen) on both the mint and escrow-release paths — structurally immune to the single-DVN forgery that caused the April 2026 rsETH incident.
- **Over-collateralized backing:** canonical FXRP is over-collateralized (USDT vault CR ≥1.2, FLR pool CR ≥1.5) with on-chain liquidations and challengers, on top of a trustless FDC-attested bridge from XRPL.
- **Extensive, current audits:** OpenZeppelin (Jan 2026), multiple Zellic and Coinspect reports, plus an Immunefi competition — continuous coverage of the FAssets and OFT stack. (The bug bounty is a separate matter — see *Bug Bounty*, where the program page is currently offline.)
- **Canonical supply is insulated:** the OFT `lock` model means a LayerZero compromise cannot mint canonical FXRP on Flare or touch the XRP backing — damage is confined to the bridged representations.
- **Escrow invariant verifiably holds:** the Flare escrow equals the sum of all six remote supplies exactly, to the unit, at the snapshot block — a cheap, continuous, fully on-chain integrity check.
- **Minimal contract surface on Ethereum:** the assessed token is a thin, standard, source-verified LayerZero OFT with no AccessControl, no blacklist, and no privileged mint function.

### Key Risks

- **No timelock on upgrades, and one signer set for the whole mesh:** the same 11 owners at threshold 6 control the Ethereum OFT, its ProxyAdmin, the Flare adapter, and the Katana/HyperEVM/Monad OFTs, on six chains, with no delay anywhere. Upgrade authority is arbitrary-code authority over the token.
- **Mesh peer topology:** Ethereum accepts mint messages from five sibling OFTs, so a mint on any peered chain can be bridged in as genuine Ethereum FXRP without ever touching the Flare escrow.
- **XRP custody sits on a separate chain:** the underlying XRP is held by agents and a governance multisig on XRPL — outside any smart contract — backstopped by over-collateralization rather than programmatic custody.
- **Thin, concentrated liquidity:** ~96.5% of Ethereum FXRP sits in Morpho Blue; the only DEX pair is ~$3.05M. A liquidation cascade or large exit would cause >10% price impact.
- **No active bug bounty:** the Immunefi program is offline with no replacement advertised, removing the main continuous-coverage control between scheduled audits — while Flare's own documentation still points users at the dead program.
- **Young deployment:** ~6.3 months on Ethereum; the bridge and Morpho usage have not been tested through a full market cycle.
- **Multi-hop exit.** An Ethereum holder must bridge to Flare for FAssets redemption. Agent-queue capacity and direct Core Vault eligibility constrain the native XRP exit.

### Critical Risks

- **Malicious upgrade path (no timelock).** The ProxyAdmin (owned by the 6-of-11 Safe) can atomically swap the FXRP implementation to one with an unbacked-mint function or a blacklist. This is the highest-severity, highest-probability-relative-to-impact control failure for a collateral token, and there is no on-chain delay to react.
- **Forged LayerZero message mints unbacked Ethereum FXRP.** The 4-of-4 DVN quorum — verified uniform across all six inbound routes — makes this unlikely; it would require a coordinated compromise of all four independent verifiers. Confined to the bridged representations by the lock model; canonical FXRP and the XRP backing are out of reach.
- **Unbacked mint via a peered sibling chain.** Distinct from the DVN path and cheaper to execute: because Ethereum peers Monad, HyperEVM, Base, BNB, and Katana directly, minting on any one of them — most plausibly by upgrading that chain's OFT proxy, an authority the same 6-of-11 signer set already holds — produces fungible Ethereum FXRP backed by nothing. The escrow reconciliation detects it, but only after settlement, and Morpho collateral would already be impaired.

---

## Risk Score Assessment

**Scoring Guidelines:** be conservative; use decimals where subcategories fall between scores; prioritize onchain evidence.

### Critical Risk Gates

- [x] **Unverified contract source** — NOT triggered: both the FXRP proxy and its `FXRPOFT` implementation are source-verified on Etherscan.
- [x] **No audit** — NOT triggered: OpenZeppelin + Zellic + Coinspect + Immunefi competition cover the stack.
- [x] **Unverifiable reserves** — gate not triggered. Canonical bridge escrow, the Core Vault account and escrow objects, and Flare collateral positions are directly observable. See the separate agent-side reconciliation limit under Provability.
- [x] **Total centralization** — NOT triggered: governed by a 6-of-11 multisig, not a single EOA.

**All gates pass.** Proceeding to category scoring.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

- **Audits:** the audit column is a clear **1** — 3+ top/reputable firms (OpenZeppelin, Zellic, Coinspect) with continuous 2022–2026 coverage plus an Immunefi audit competition, over a thin contract surface on the assessed chain. The bounty column is the score-**4** row, "minimal or no bounty": the Immunefi program is offline and no replacement is advertised on any platform Flare references, so there is no active bounty to credit. 4 is the worst available value here — score 5 in this column is reserved for the no-audit critical gate, which does not apply. → bounty **4**, giving (1 + 4) / 2 = **2.5**
- **Historical:** ~6.3 months on Ethereum (>$10M TVL), FAssets live on Flare for longer; no incidents. → **3**

**Audits & Historical Score = (2.5 + 3) / 2 = 2.75**

#### Category 2: Centralization & Control Risks (Weight: 30%)

- **Governance:** the rubric's three columns disagree sharply here, and the conservative rule applies. *Threshold* is genuinely good — 6-of-11 sits between the score-2 (7/11) and score-3 (5/9) rows. But *Timelock* is **none**, which is the score-**5** cell, and *Privileged Roles* is upgrade authority over a collateral token — arbitrary-code power, functionally "unlimited admin powers," also the score-**5** cell. The mitigation the rubric expects at scores 2–3 ("constrained by timelock") simply does not exist. Aggravating rather than mitigating: the identical 11-signer set governs the Ethereum OFT, its ProxyAdmin, the Flare adapter, and the Katana/HyperEVM/Monad OFTs across six chains, so the threshold protects one key set, not six independent ones; and the signer identities are undisclosed, so signer independence cannot be assessed at all. Averaging the columns (≈2.5 / 5 / 4.5) → **4.0**
- **Programmability:** contract logic is fully programmatic and there is no manual rate or PPS — but the rubric explicitly asks about offchain dependencies for critical functions, and the mint path is gated on four offchain DVN networks plus LayerZero executors, while the underlying custody depends on offchain XRPL agent bots and FDC attestation providers. That is closer to "hybrid onchain/offchain operations" (3) than to "minor admin input" (2). → **2.5**
- **External Dependencies:** LayerZero V2 (critical — the entire mint/burn path), Flare FAssets (critical — all backing), XRPL (critical — the underlying), FTSO, plus five sibling OFT deployments now inside the trust surface, plus Morpho for the assessed use case. This is the score-4 row verbatim — "many or newer protocol dependencies / critical functionality depends on them" — with several of them (Monad and HyperEVM deployments, FAssets itself) genuinely new. → **4**

**Centralization Score = (4 + 2.5 + 4) / 3 = 3.5**

#### Category 3: Funds Management (Weight: 30%)

- **Collateralization: 3.** The OFT claim reconciles to canonical FXRP. The FAssets backing uses agent and Core Vault custody on XRPL plus USDT and FLR collateral. Mixed collateral quality and Core Vault release restrictions support the score-3 row.
- **Provability: 2.** Snapshot reads reproduce the OFT escrow invariant and the Core Vault account and escrow balances. Flare collateral ratios and FDC attestations add evidence about agent collateral and individual XRPL transfers. The exact aggregate agent-side position remains outside this reconciliation.

**Funds Management Score = (3 + 2) / 2 = 2.5**

#### Category 4: Liquidity Risk (Weight: 15%)

- **Exit:** no direct redemption on Ethereum; multi-hop (DEX or bridge→Flare→queued redemption). Depth of $3.05M clears the score-3 threshold (>$1M), but the large-holder column is decisive: a ~$14.2M supply with 96.5% parked in a single Morpho market against a ~$3M pool means >10% impact on any material exit, which is the score-4 row. No CEX listings for the Ethereum token. The Uniswap position is concentrated-liquidity (only 13,167 FXRP on the token side of the pool), so quoted TVL overstates usable two-way depth. → **4**

**Liquidity Score = 4**

#### Category 5: Operational Risk (Weight: 5%)

- **Team:** Flare Foundation / Flare Ecosystems Limited (BVI) — public, established, doxxed. Documentation excellent. → **1.5**

**Operational Score = 1.5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.75 | 20% | 0.55 |
| Centralization & Control | 3.5 | 30% | 1.05 |
| Funds Management | 2.5 | 30% | 0.75 |
| Liquidity Risk | 4.0 | 15% | 0.60 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Final Score** | | | **3.025 → 3.02/5.0** (3.0 on the one-decimal list) |

**Optional Modifiers:** none applied (protocol <2 years on Ethereum; TVL <$500M).

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.0-1.5** | **Minimal Risk** | Approved, high confidence |
| **1.5-2.5** | **Low Risk** | Approved with standard monitoring |
| **2.5-3.5** | **Medium Risk** | Approved with enhanced monitoring |
| **3.5-4.5** | **Elevated Risk** | Limited approval, strict limits |
| **4.5-5.0** | **High Risk** | Not recommended |
| **N/A** | **Not Rated** | Terminal — do not use (exploited or wound down) |

**Final Risk Tier: Medium Risk**

---

## Reassessment Triggers

- **Time-based:** reassess in 6 months (the deployment is young; liquidity and holder concentration should be re-checked).
- **Topology-based:** reassess if a new `peers` entry is added on any chain, if a timelock is introduced (which would materially improve the governance score), or if the remote OFT signer sets diverge from the Ethereum Safe.
- **Bounty-based:** re-check whether a bug bounty is restored. A live program at the archived $250K tier would move the bounty column from 4 to 2 and lower the Audits score.
- **Incident-based:** reassess after any Flare/FAssets/LayerZero incident, any ProxyAdmin upgrade or peer/DVN config change, or any Morpho FXRP-market bad-debt event.
- **Liquidity-based:** reassess if Ethereum FXRP DEX depth drops below ~$1M or Morpho concentration rises further.
- **Supply-based:** reassess if canonical FXRP approaches the 170M XRP minting cap or the Flare adapter escrow diverges from remote supply.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [August 21, 2026](https://github.com/yearn/risk-score/pull/420) | 3.02 | Initial assessment |
