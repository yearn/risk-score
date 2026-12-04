# Protocol Risk Assessment: InfiniFi

- **Assessment Date:** February 4, 2026 (Updated: December 3, 2026)
- **Token:** siUSD (Staked iUSD)
- **Chain:** Ethereum Mainnet
- **Token Address:** [`0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB`](https://etherscan.io/address/0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB)
- **Final Score: 3.15/5.0**
- **Snapshot:** Ethereum block [26,548,768](https://etherscan.io/block/26548768), hash [`0x1379…9fcc`](https://etherscan.io/block/0x1379c7fa52dba6a19db758e1882c2dba3d57f2ae6cd368235b9bd3e2515c9fcc), December 3, 2026 at 09:38:35 UTC, and Base block [65,501,699](https://basescan.org/block/65501699), hash [`0x11b6…b997`](https://basescan.org/block/0x11b66e1a74bc62aa2c4cb8d55e27509ad9143fb72c776450b37dd01eb4deb997), same timestamp. Ethereum and Base roles, balances, farms and proxies are pinned to these blocks; event scans cover blocks 26,227,164–26,548,768 (from the previous October 19 snapshot). Monad reads use the Etherscan V2 API (chain id 143), which does not pin a block; they were taken at Monad block [127,545,815](https://monadscan.com/block/127545815) (09:46:07 UTC). API, DefiLlama and DEX observations are separately timed on December 3, 2026.

## Overview + Links

InfiniFi accepts enabled deposit assets to mint iUSD and deploys the backing through farms. siUSD wraps iUSD in an ERC-4626 vault; locked liUSD positions provide the first-loss tranche. The liability ladder remains liUSD → siUSD → iUSD.

The current accounted asset book is **$64.18M**. Seven funded RWA escrow positions account for **$42.21M (65.8%)**, all valued through one configured-rate manager. Fasanara is the largest issuer at **33.6%**: GDADF held as Midas mGLO (**21.7%**), Midas mF-ONE (**7.8%**) and Genesis (**4.1%**). New Silver is **24.3%** across its senior DROP tranche (**16.0%**) and junior escrow (**8.2%**). The largest onchain DeFi position is Pendle PT-reUSD (**14.2%**), maturing December 10, 2026; f(x) fxSAVE and Aave V3 Ethereum are now unfunded. The Monad OutlandFarm L1 book is **$4.34M (6.8%)**. The LIQUID bucket books **$8.19M**, but only Cap and Spark report liquidity (**$6.19M**). The new RockawayX Morpho V2 farm ($2.00M) reports zero `liquidity()`. Reported immediate liquidity is **12.3% of liquid capital** (iUSD supply less locked and unwinding liUSD, $50.39M) and 9.6% of TVL. The first-loss notional is **$13.79M**, which covers **99.1%** of GDADF and exceeds every other single position. See Appendix A.

**Reserve evidence:** the ledger is observable, but `RWAEscrowRateManager.harvest()` accrues configured returns and updates timestamps; it is not a NAV or custody verification. Evidence differs by position:

- **Onchain tokens with an onchain price, $29.21M (45.5% of TVL):**
  - **GDADF ($13.91M):** Midas redemption request #1 settled on October 23 for 7,541,803.39 USDC ([transaction](https://etherscan.io/tx/0x0ff9352175959f41d3939423e5f61febd70fa51ab41871c35844b984e29aa403)). The escrow also received 1,462,203.17 mGLO in a separate transfer ([transaction](https://etherscan.io/tx/0x55acd7212aea629b89bd0c7a92e8f068137de195f3922da083061d8583cbe498)). It now holds **13,506,087.70 [mGLO](https://etherscan.io/address/0x1dd91a111606382b77a917633ed90feaf25e0f76)**, worth **$13.46M** at Midas's price, **$0.45M (3.2%) below the escrow book**. **TODO:** InfiniFi reconciliation.
  - **New Silver 2 Senior ($10.28M):** holds 7,348,218.55 Centrifuge Tinlake [**NS2DRP**](https://etherscan.io/address/0xe4c72b4de5b0f9accea880ad0b1f944f85a9daa0). At the [pool assessor's](https://etherscan.io/address/0x83E2369A33104120746B589Cc90180ed776fFb91) `calcSeniorTokenPrice()` of 1.39926037 the holding is worth $10,282,071, **$2,830 (0.028%) above the book**.
  - **Fasanara mF-ONE ($5.02M):** holds 4,397,572.88 Midas [**mF-ONE**](https://etherscan.io/address/0x238a700ed6165261cf8b2e544ba797bc11e466ba), worth $5.02M at the [mF-ONE data feed](https://etherscan.io/address/0xCF4e49f5e750Af8F2f9Aa1642B68E5839D9c1C00) price (book +0.07%).
- **Offchain claims, $13.00M (20.3% of TVL):**
  - **Genesis ($2.64M):** the latest [InfiniFi position report](https://github.com/InfiniFi-Labs/documents/blob/master/fasanara/genesis-nav/Gensis%20Fasanara%20Report%20August%202026.pdf), drawn from the administrator's statement, is dated August 31. Its $2,552,338.45 balance was 1.5% below the escrow book that day; later documents are fund-level factsheets.
  - **New Silver junior ($5.29M):** [fund-level updates](https://github.com/InfiniFi-Labs/documents/blob/master/new-silver/New%20Silver%20Update%20Aug.pdf) only, last dated August.
  - **FalconX ($2.04M):** no public statement.
  - **JetStream ($3.02M):** the escrow holds 3,002,777.28 [jsUSDC](https://etherscan.io/address/0x58ff64966a89d62ffaa1b58876dd91a8ee307740), a receipt token with no onchain price, for an offchain delta-neutral funding-arbitrage strategy. No public statement.

Position-level evidence for New Silver junior, FalconX and JetStream, and a GDADF reconciliation, must be produced by **January 14, 2027**. Periodic and largely onchain evidence is not "no verification", so the unverifiable-reserves gate is not triggered. The gaps are scored as Collateralization 4.0 and Provability 3.5, giving a final score of **3.15**. If that evidence is not available by January 14, 2027, or a counterparty cannot evidence its holdings, apply the gate.

**Farm notice periods:** `RWAEscrowFarm` and `RWAEscrowRouterFarm` use rolling `block.timestamp + duration`, and OutlandFarm uses `maturityOffset()` (7 days for both current instances). These are accounting/notice horizons, not guaranteed calendar settlement dates. Cash requires an actual counterparty return, unstaking/claim operation or cross-chain transfer.

The protocol offers three tiers of tokens:

1. **iUSD:** base stablecoin receipt, redeemable against available backing.
2. **siUSD:** staked iUSD; ERC-4626 withdrawal to iUSD has no cooldown, but subsequent USDC redemption depends on protocol liquidity.
3. **liUSD:** locked iUSD (1–13 weeks); first-loss capital, with early exits routed through UnwindingModule.

**Links:** [Protocol Documentation](https://docs.infinifi.xyz/) · [Protocol App](https://infinifi.xyz/) · [Analytics](https://stats.infinifi.xyz/) · [GitHub](https://github.com/InfiniFi-Labs/infinifi-protocol) · [Audits](https://docs.infinifi.xyz/audits) · [Dependency graph](https://curation.yearn.fi/graph/infinifi)

## Contract Addresses

All 20 registered Ethereum farms, assessed tokens, and the Gateway, YieldSharing and PortalHub implementations are source-verified on Etherscan. Monad PortalOutpost, AccountingL2, FarmRegistry, connector and the three registered farms are source-verified on Monadscan.

**Core / Governance:**

- **iUSD (ReceiptToken)**: [`0x48f9e38f3070AD8945DFEae3FA70987722E3D89c`](https://etherscan.io/address/0x48f9e38f3070AD8945DFEae3FA70987722E3D89c) — ERC20, restricted mint/burn via CoreControlled roles
- **siUSD (StakedToken)**: [`0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB`](https://etherscan.io/address/0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB) — ERC4626 vault wrapping iUSD
- **InfiniFiCore (AccessControl)**: [`0xF6d48735EcCf12bDC1DF2674b1ce3fcb3bD25490`](https://etherscan.io/address/0xF6d48735EcCf12bDC1DF2674b1ce3fcb3bD25490) — Central AccessControlEnumerable, DEFAULT_ADMIN_ROLE has 0 holders (renounced).
- **Gateway (Proxy)**: [`0x3f04b65Ddbd87f9CE0A2e7Eb24d80e7fb87625b5`](https://etherscan.io/address/0x3f04b65Ddbd87f9CE0A2e7Eb24d80e7fb87625b5) — TransparentUpgradeableProxy → InfiniFiGatewayV4 ([`0x750136ac021a7149f0ee38141d0ba920cca1fc5d`](https://etherscan.io/address/0x750136ac021a7149f0ee38141d0ba920cca1fc5d))
- **Gateway ProxyAdmin**: [`0x21071E0f9D600571Ffe47873e95fffF2FAc9141c`](https://etherscan.io/address/0x21071E0f9D600571Ffe47873e95fffF2FAc9141c) — Owned by Long Timelock (7-day delay for upgrades)
- **Accounting**: [`0x7A5C5dbA4fbD0e1e1A2eCDBe752fAe55f6E842B3`](https://etherscan.io/address/0x7A5C5dbA4fbD0e1e1A2eCDBe752fAe55f6E842B3) — aggregates farm TVL via FarmRegistry
- **FarmRegistry**: [`0xF5f2718708f471e43968271956CC01aaA8c46119`](https://etherscan.io/address/0xF5f2718708f471e43968271956CC01aaA8c46119) — canonical list of approved farms (20 registered: 5 PROTOCOL, 4 LIQUID, 11 MATURITY; thirteen positions exceed $100,000, including Monad's $4,340,206.75 L1 book and Base's $309,145.16; controller float is $0.001693)
- **YieldSharing (Proxy → V3)**: [`0x90E91f5bfD9a0a4d925BF30b512add8cD2bbAE3b`](https://etherscan.io/address/0x90E91f5bfD9a0a4d925BF30b512add8cD2bbAE3b) — TransparentUpgradeableProxy → YieldSharingV3 ([`0x0d5dBF208A9a7540018D204a9A0aD08A091407e5`](https://etherscan.io/address/0x0d5dBF208A9a7540018D204a9A0aD08A091407e5)).
- **LockingController (liUSD positions)**: [`0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7`](https://etherscan.io/address/0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7) — first-loss tranche
- **UnwindingModule**: [`0x7092A43aE5407666C78dBEA657a1891f42b3dFcc`](https://etherscan.io/address/0x7092A43aE5407666C78dBEA657a1891f42b3dFcc) — settles liUSD early exits over time
- **MintController**: [`0x49877d937B9a00d50557bdC3D87287b5c3a4C256`](https://etherscan.io/address/0x49877d937B9a00d50557bdC3D87287b5c3a4C256)
- **RedeemController**: [`0xCb1747E89a43DEdcF4A2b831a0D94859EFeC7601`](https://etherscan.io/address/0xCb1747E89a43DEdcF4A2b831a0D94859EFeC7601)
- **MigrationController**: [`0x5F5403656E4Db95aCcF1064A714B1bcE351839F8`](https://etherscan.io/address/0x5F5403656E4Db95aCcF1064A714B1bcE351839F8) — additional ENTRY_POINT and RECEIPT_TOKEN_MINTER
- **MinorRolesManager**: [`0xa08Bf802dCecd3c44E6420a52d5158867366be9b`](https://etherscan.io/address/0xa08Bf802dCecd3c44E6420a52d5158867366be9b) — **holds no role membership on Core** (see Governance section)
- **FluidRewardsClaimer**: [`0xD0ec80032C0da717BD78B9569321D9069365241E`](https://etherscan.io/address/0xD0ec80032C0da717BD78B9569321D9069365241E) — GOVERNOR (claim-only scope)
- **PLSmoother / PLSmootherHelper**: [`0xC324569141697045B9EdE54B5d4623a691ed57A4`](https://etherscan.io/address/0xC324569141697045B9EdE54B5d4623a691ed57A4) / [`0x215C7fA0E620FCE99Ed4891BCcb7523388b010b8`](https://etherscan.io/address/0x215C7fA0E620FCE99Ed4891BCcb7523388b010b8) — handle profit/loss smoothing; PLSmoother holds RECEIPT_TOKEN_MINTER and RECEIPT_TOKEN_BURNER, PLSmootherHelper holds RECEIPT_TOKEN_BURNER and FINANCE_MANAGER
- **AfterMintHookPriority / BeforeRedeemHookPriority**: [`0x20f1B8FB379d4cc07b917C68Ee855a1F35ef3Ed6`](https://etherscan.io/address/0x20f1B8FB379d4cc07b917C68Ee855a1F35ef3Ed6#code) / [`0x006E2897400da44CF772cD2664C1a9e712755909`](https://etherscan.io/address/0x006E2897400da44CF772cD2664C1a9e712755909#code) — current `MintController.afterMintHook()` and `RedeemController.beforeRedeemHook()`; MANUAL_REBALANCER
- **Previous AfterMintHook / BeforeRedeemHook**: [`0xa5E274E6c2AbBd30E3A94e1A2dF7e6F5944797a8`](https://etherscan.io/address/0xa5E274E6c2AbBd30E3A94e1A2dF7e6F5944797a8) / [`0x4b2bFe49829dE3632449928507452EE667f61395`](https://etherscan.io/address/0x4b2bFe49829dE3632449928507452EE667f61395) — no longer set as hooks but still hold FARM_MANAGER
- **PeriodicSwapper**: [`0xE5725fADc248aa7090F1bb603eb5654753ECb5d9`](https://etherscan.io/address/0xE5725fADc248aa7090F1bb603eb5654753ECb5d9#code) — FINANCE_MANAGER; swaps iUSD it receives into INFI through CoW and deposits the INFI as rewards into the INFI LockingController. `assets()` is fixed at zero and `deposit`/`withdraw` revert, so it holds no farm backing.
- **ManualRebalancer**: [`0x5fEaad299BF772505e79250Ec58E28fdfdc52777`](https://etherscan.io/address/0x5fEaad299BF772505e79250Ec58E28fdfdc52777) — FARM_MANAGER
- **EmergencyWithdrawal**: [`0xa406aFC7967C63C5c454AD1f0e0dB9a761fe26e9`](https://etherscan.io/address/0xa406aFC7967C63C5c454AD1f0e0dB9a761fe26e9) — FARM_MANAGER, UNPAUSE, PAUSE (multisig-driven)
- **MaturedFarmCleaner**: [`0x607b5aB25b2ed5575D296a1caFc3A17161D4fa56`](https://etherscan.io/address/0x607b5aB25b2ed5575D296a1caFc3A17161D4fa56) — PROTOCOL_PARAMETERS + PAUSE
- **LiquidationFarm**: [`0xda40ce7DdDBE7D54A106D32575b2CCF41dDb1A11`](https://etherscan.io/address/0xda40ce7DdDBE7D54A106D32575b2CCF41dDb1A11) — Liquid-type farm holding MANUAL_REBALANCER + FINANCE_MANAGER
- **AllocationVoting**: [`0x49FA678BB8B2F5F8089493a6f93e1bb8500FF853`](https://etherscan.io/address/0x49FA678BB8B2F5F8089493a6f93e1bb8500FF853) — TRANSFER_RESTRICTOR holder
- **OracleFactory**: [`0xA2b300C5D0e9250F646B20ec924efaD36d19Ed91`](https://etherscan.io/address/0xA2b300C5D0e9250F646B20ec924efaD36d19Ed91) — ORACLE_MANAGER
- **iUSD Oracle (FixedPriceOracle)**: [`0x8ABc952f91dB6695E765744ae340BC5eA4B344c1`](https://etherscan.io/address/0x8ABc952f91dB6695E765744ae340BC5eA4B344c1) — `price()` = `1.0e18` at the snapshot; a fixed-price read does not establish market peg or reserve quality

**Team Multisig & Timelocks:**

- **Team Multisig**: [`0x80608f852D152024c0a2087b16939235fEc2400c`](https://etherscan.io/address/0x80608f852D152024c0a2087b16939235fEc2400c) — Gnosis Safe v1.4.1, **4/7 threshold**, 7 EOA signers, nonce 769.
- **Long Timelock (7 days)**: [`0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9`](https://etherscan.io/address/0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9) — 604,800s delay (verified)
- **Short Timelock (24 hours)**: [`0x4B174afbeD7b98BA01F50E36109EEE5e6d327c32`](https://etherscan.io/address/0x4B174afbeD7b98BA01F50E36109EEE5e6d327c32) — `getMinDelay()` = 86,400s. Governs parameter/oracle changes and farm additions/removals.

**Active farms** (see Funds Management § Asset Allocation for full table and Appendix A for risk analysis).

**Outland / cross-chain accounting:**

- **PortalHub proxy:** [`0x13025F34C1ec2A16bF68f3a3c4e986a3E85CED61`](https://etherscan.io/address/0x13025F34C1ec2A16bF68f3a3c4e986a3E85CED61) → verified PortalHub [`0xe66110973b9acc45204b4b1d0c59370466dd686b`](https://etherscan.io/address/0xe66110973b9acc45204b4b1d0c59370466dd686b); ProxyAdmin [`0x866a8e35abdfc42a7f8fd3be24c91ef5fb039d0e`](https://etherscan.io/address/0x866a8e35abdfc42a7f8fd3be24c91ef5fb039d0e) is owned by Long Timelock. `bridgePaused()` is true; `paused()` is false.
- **Base OutlandVault / farm:** [`0x4197F2ADFCe9fDeB36B02e96737Ddf646C841e45`](https://etherscan.io/address/0x4197F2ADFCe9fDeB36B02e96737Ddf646C841e45) / [`0xbD6c2d1C4809a5D8847FbA3a3cf7d6BDf6b6C3bA`](https://etherscan.io/address/0xbD6c2d1C4809a5D8847FbA3a3cf7d6BDf6b6C3bA) — native iUSD minter/burner; L1 assets $309,145.16.
- **Monad OutlandVault / farm:** [`0x77776F422B7EB0A95ccD35fBd088A5957D4408eA`](https://etherscan.io/address/0x77776F422B7EB0A95ccD35fBd088A5957D4408eA) / [`0xA7c1DAEAA5D97e1319B4Ff6Cdf658F5C4582A27E`](https://etherscan.io/address/0xA7c1DAEAA5D97e1319B4Ff6Cdf658F5C4582A27E) — native iUSD minter/burner; L1 assets $4,340,206.75. Monad-side [AccountingL2](https://monadscan.com/address/0x386DfFb5a31588aB56Df20C54Ec649F3B554362C#code) reports $4,341,079.12 (see External Dependencies).
- **Outland vault-share oracles:** Base [`0xAc5A7Cb1Be65EC91ea4B0DCc59690C1395366c3c`](https://etherscan.io/address/0xAc5A7Cb1Be65EC91ea4B0DCc59690C1395366c3c#code) and Monad [`0x168DF792845BA1bd80d485399de63a4110b03242`](https://etherscan.io/address/0x168DF792845BA1bd80d485399de63a4110b03242#code) — verified `FixedPriceOracle`s set in Accounting for each OutlandVault; both read `price()` = `1.0e18`, settable by `ORACLE_MANAGER`.
- **Retired Base OutlandVault:** [`0xf0d0F1fdEE5595628De17B37E4134a5bAc4441C3`](https://etherscan.io/address/0xf0d0F1fdEE5595628De17B37E4134a5bAc4441C3) — mint/burn roles revoked by Long Timelock operation `0x1d50de611bd8b3d7f24a16363620beb05d7ebcf9f71788270f190720a2826020` (executed after its September 21, 2026 ETA); `totalSupply()` is zero and its farm [`0x4cE95DaF47410f21008fDa15D27c801f462Fb872`](https://etherscan.io/address/0x4cE95DaF47410f21008fDa15D27c801f462Fb872) is unregistered with zero assets. The current Base and Monad vaults received mint/burn through operations `0x1d50de611bd8b3d7f24a16363620beb05d7ebcf9f71788270f190720a2826020` and `0x1846fe878e4322478e84f3411c7a2a24d6ff9818a5aa1fde39ece702c6f30f49`.
- **CCIP connector:** [`0x65805D838a3504d283B92a623081E4b8c5583502`](https://etherscan.io/address/0x65805D838a3504d283B92a623081E4b8c5583502) — configured Base peer, no Monad peer.
- **CCTP + CCIP connector:** [`0x3373784A7a52A07F9339aA8F60403420cC602c52`](https://etherscan.io/address/0x3373784A7a52A07F9339aA8F60403420cC602c52) — configured Monad peer, no Base peer. CCTP V2 moves USDC; CCIP carries accounting messages. Both connectors use CCIP router [`0x80226fc0Ee2b096224EeAc085Bb9a8cba1146f7D`](https://etherscan.io/address/0x80226fc0Ee2b096224EeAc085Bb9a8cba1146f7D).

## Audits and Due Diligence Disclosures

InfiniFi has undergone extensive security review via Certora, Spearbit/Cantina Code, and a Cantina public competition, plus multiple ongoing upgrade reviews.

- **Spearbit / Cantina Code** (March-April 2025): Main protocol security review. Report published April 1, 2025. Findings: **8 High, 6 Medium, 25 Low, 4 Gas, 24 Informational**. Auditors: Noah Marconi (Lead), R0bert (Lead), Slowfi, Jonatas Martins. [Report PDF](https://r0bert-ethack.github.io/pdfs/report-cantinacode-infinifi-0303.pdf).
- **Certora**: Formal Verification & Security Assessment (March 21 – May 20, 2025). Report published June 4, 2025. Covers formal verification via Certora Prover and manual review. [Report](https://www.certora.com/reports/infinifi-protocol-formal-verification-report).
- **Cantina Public Competition** (April 2025): Public audit competition. [Competition link](https://cantina.xyz/competitions/2ac7f906-1661-47eb-bfd6-519f5db0d36b). Reward pool claimed ~$40,000 ($35k + $5k) — amount unconfirmed via automation.
- **Ongoing Cantina Code / Spearbit Managed Reviews** (6+ additional reviews of upgrades):
  - siUSD rewards interpolation update
  - Pendle SY farm integration
  - Multiasset farms (new farm types)
  - PR 209: Multiple new farms
  - PR 228: J-Curve Smoother, ReservoirFarm, Fluid rewards
  - PR 224: Crosschain support (CCIP + LayerZero)
  All PDFs accessible via [auditor portfolio](https://r0bert-ethack.github.io/).
Note: The initial Spearbit audit and "Cantina Code" review appear to be the **same engagement** (same auditors, same date, same file size). They should not be counted as separate audits.

The [current security page](https://docs.infinifi.xyz/audits) also lists ongoing Three Sigma reviews and Hypernative monitoring. **TODO:** obtain review reports identifying the deployed Gateway V4, PortalHub and both OutlandVault versions; a generic ongoing-review listing does not establish coverage of these deployments.

### Bug Bounty

- [Bug Bounty Program on Cantina](https://cantina.xyz/bounties/509e46d0-a107-43aa-b46e-b2fe7e2ea591)

## Historical Track Record

- **Production history:** mainnet launch June 2025; approximately 18 months in production. The [September 23, 2026 protocol announcement](https://www.prnewswire.com/news-releases/infinifi-raises-3m-ahead-of-q4-tge-302887464.html) describes an additional $3M+ funding round and a planned Q4 token launch; these are issuer statements, not reserve evidence.
- **TVL:** the January 7, 2026 [DefiLlama](https://defillama.com/protocol/infinifi) peak was $190.49M. The current $64.18M is 66.3% below that peak. TVL was above $50M on 312 of the last 365 DefiLlama daily observations; the exception was a dip from August 8 to October 8. DefiLlama shows $70.58M on November 3, a local high of $78.71M on November 11, and $64.16M on December 3 (**-9.1% over 30 days**). Daily moves include a +27.7% inflow on October 8→9 and a 9.4% outflow on November 27→28. DefiLlama splits the current figure into Ethereum $59.51M, Monad $4.34M and Base $0.31M. The snapshot Accounting value is $64,181,315.67; the separately timed [protocol API](https://eth-api.infinifi.xyz/api/protocol/data) reports $64,181,318.32.
- **Redemption record:** the July 29 assessment recorded 5,909 redemptions and ~$713M in instant USDC payments from deployment through block 25,638,819, including the historical $17.84M March redemption ([transaction](https://etherscan.io/tx/0xdaaf87cc042356c36f23c4fbbac1675817eaed8c45cec26c462089d173dca900)). A paginated scan of blocks 25,638,820–26,227,163 found **1,027 `Redeem` events and $51.89M paid out**; the largest payment was $5.24M ([transaction](https://etherscan.io/tx/0xf03e44f0582fe3aba224d17566399fce74d8721df71bd484e3a05f010334fc4b)). A further scan of blocks 26,227,164–26,548,768 finds **821 `Redeem` events and $40.26M paid out**. The largest single payment was $5.00M on November 11 ([transaction](https://etherscan.io/tx/0x81d8c37f993936ea1b0b08874b1a620f365feabdba1f78d3a976c80b30ed0bbd)), and November 27 payments totalled $8.24M. Neither interval has a `RedemptionQueued`, `RedemptionFunded`, `RedemptionPartiallyFunded` or `RedemptionClaimed` event. This historical liquidity is not the present buffer.
- **Loss/peg state:** no disclosed protocol exploit was identified in the consulted sources. The current iUSD FixedPriceOracle reads $1.00. No `LossesApplied`, `VaultLoss` or `CriticalLoss` events were found through block 26,548,768. Missing reserve proof is separate from a realized-loss status.
- **liUSD unwind state:** LockingController holds $10.45M iUSD and UnwindingModule holds $3.34M; `totalBalance()` is $13.79M, down from $15.24M on October 19 and $19.71M on July 29. The combined first-loss notional includes positions in unwind and is not a permanent capital commitment.

## Funds Management

InfiniFi manages an approved farm portfolio in three buckets: PROTOCOL (controller float), LIQUID (instant principal withdrawal), and MATURITY (notice-period/operational exit). Bucket membership is enumerated from `FarmRegistry.getTypeFarms()`. Values below reconcile exactly to `Accounting.totalAssetsValue()` at the snapshot; offchain book-value reconciliation does not prove economic backing.

### Asset Allocation

| Bucket | Value (USD) | Share | Withdrawal terms |
|---|---:|---:|---|
| PROTOCOL | $0.001693 | ~0% | Controller float |
| LIQUID | $8,186,704.26 | 12.8% | Cap $3.489M and Spark $2.698M report full principal liquidity; RockawayX Morpho V2 $2.000M reports zero `liquidity()` |
| MATURITY | $55,994,611.41 | 87.2% | 7 / 28 / 56-day accounting/notice horizons and a December 10, 2026 Pendle maturity; actual cash depends on underlying exits |
| **Total** | **$64,181,315.67** | **100%** | |

| Position / farm | Implementation | Bucket / notice | Assets | Share |
|---|---|---|---:|---:|
| [`Fasanara GDADF (Midas mGLO)`](https://etherscan.io/address/0x2fa5E6C5549BEdF98A935Cac3BB4337459c74897) | RWAEscrowRouterFarm | MATURITY 28d | $13.91M | 21.7% |
| [`New Silver 2 Senior (NS2DRP)`](https://etherscan.io/address/0x79e1B8e45932A7C802eA3dAb3844e5DEa68d971f) | RWAEscrowRouterFarm | MATURITY 7d | $10.28M | 16.0% |
| [`Pendle PT-reUSD-10DEC2026`](https://etherscan.io/address/0xe9E44C0A68C49aDe51CdA5e027909C5996B5c71a) | PendleV2FarmV3 | MATURITY Dec 10, 2026 | $9.13M | 14.2% |
| [`New Silver`](https://etherscan.io/address/0x277FdF6Dc5c53C5c2828188Da84B9593A50884C1) | RWAEscrowFarm | MATURITY 56d | $5.29M | 8.2% |
| [`Fasanara mF-ONE`](https://etherscan.io/address/0x92954E6BE8776e390eE365641F2a340BB449c368) | RWAEscrowRouterFarm | MATURITY 28d | $5.02M | 7.8% |
| [`Outland Monad`](https://etherscan.io/address/0xA7c1DAEAA5D97e1319B4Ff6Cdf658F5C4582A27E) | OutlandFarm | MATURITY 7d | $4.34M | 6.8% |
| [`Cap stcUSD`](https://etherscan.io/address/0xAc21B22B5aEb11bc32De4ecF59E4538fCa48b694) | CapFarm | LIQUID | $3.49M | 5.4% |
| [`JetStream`](https://etherscan.io/address/0xf29E7a84de6B5efF82eb31A82FfE9CBB97C16639) | RWAEscrowRouterFarm | MATURITY 7d | $3.02M | 4.7% |
| [`Spark sUSDC`](https://etherscan.io/address/0xd880D7C5CaFdbE2AEc281250995abF612235e563) | SparkSUSDCFarm | LIQUID | $2.70M | 4.2% |
| [`Fasanara Genesis`](https://etherscan.io/address/0x9E5efC5F387D8661C1AFB2469B7EeF6972451852) | RWAEscrowFarm | MATURITY 28d | $2.64M | 4.1% |
| [`FalconX Institutional`](https://etherscan.io/address/0xe919C66475f2F30d285c768853E6B5b23ef181Cf) | RWAEscrowFarm | MATURITY 7d | $2.04M | 3.2% |
| [`RockawayX USDC Yield (Morpho V2)`](https://etherscan.io/address/0x149fC03599bE3B8eb9d24cDA01C83C69cF3F1980) | ERC4626Farm | LIQUID (zero reported liquidity) | $2.00M | 3.1% |
| [`Outland Base`](https://etherscan.io/address/0xbD6c2d1C4809a5D8847FbA3a3cf7d6BDf6b6C3bA) | OutlandFarm | MATURITY 7d | $309,145.16 | 0.5% |

Position labels come from the [current vault disclosures](https://docs.infinifi.xyz/vaults) and [portfolio API](https://eth-api.infinifi.xyz/api/protocol/data); addresses, membership, values and exit getters come from fixed-block `cast` reads at the snapshot. The portfolio API can retain removed positions and show a different state from the snapshot, so FarmRegistry is the authority for inclusion.

The original MidasFarm [`0xF4Ea3Ec87B1c254f17a2Fb68164dB0CAf6c4cecF`](https://etherscan.io/address/0xF4Ea3Ec87B1c254f17a2Fb68164dB0CAf6c4cecF) and Team-Safe escrow farm [`0x04d5521ac09F8823338e8163Dd8BAdAEE39F3271`](https://etherscan.io/address/0x04d5521ac09F8823338e8163Dd8BAdAEE39F3271) are not registered and hold $0. Aave V4 [`0x2CdF51ca20C2DD56480c35adEA667A6653Fb7657`](https://etherscan.io/address/0x2CdF51ca20C2DD56480c35adEA667A6653Fb7657) and the two Sentora swap farms [`0x75381e9Bc6B908a2e9bC31A535fC48CeCeAc568E`](https://etherscan.io/address/0x75381e9Bc6B908a2e9bC31A535fC48CeCeAc568E) / [`0x84FF7Ef9568807c93436F09E2E613dE2aF3FE4EE`](https://etherscan.io/address/0x84FF7Ef9568807c93436F09E2E613dE2aF3FE4EE) are removed, with $8.70 / $9.49 / $14.61 of residual assets respectively; they are excluded from current Accounting TVL. The Steakhouse infiniFi MetaMorpho [`0x76D2E84009dAE457f8667D823c7c96e9A7c35B78`](https://etherscan.io/address/0x76D2E84009dAE457f8667D823c7c96e9A7c35B78), Horizon [`0x817d93DbdFd8190bbef0a73fCf5Dd9DA5A87E032`](https://etherscan.io/address/0x817d93DbdFd8190bbef0a73fCf5Dd9DA5A87E032) and Euler [`0x6FBc446f25Ab5141C4F7E7711E52DFc0AdA407A5`](https://etherscan.io/address/0x6FBc446f25Ab5141C4F7E7711E52DFc0AdA407A5) farms, which held zero assets and were paused, are no longer registered. The f(x) fxSAVE farm [`0x78A31bD6cAca12BdF83F8A608076006C1F58F363`](https://etherscan.io/address/0x78A31bD6cAca12BdF83F8A608076006C1F58F363) and Aave V3 USDC farm [`0xbFd5FC8DecA3C6128bfCE0FE46c25616811c3580`](https://etherscan.io/address/0xbFd5FC8DecA3C6128bfCE0FE46c25616811c3580) remain registered with $0 assets. Remaining registered internal farms have $0.

### Accessibility

`FarmRegistry.getEnabledAssets()` returns USDC [`0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`](https://etherscan.io/address/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48) and RLUSD [`0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD`](https://etherscan.io/address/0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD). The second token's `symbol()` and `name()` return `RLUSD`, with 18 decimals; it is not Tether USDT. These identify the enabled asset; direct mint-route support beyond the USDC controller has not been reverified. USDe/sUSDe are not present in the enabled-asset set. Frontend swap support is distinct from direct enabled deposits.

### Token Mint Authority

`ReceiptToken.mint` and `burn` check Core's `RECEIPT_TOKEN_MINTER` / `RECEIPT_TOKEN_BURNER`. Six minters and nine burners are enumerated; mint-role admin is `GOVERNOR`, and DEFAULT_ADMIN has zero members. All six minters have corresponding graph mint edges.

| Contract | Mint | Burn | Path / risk |
|---|:---:|:---:|---|
| [`MintController`](https://etherscan.io/address/0x49877d937B9a00d50557bdC3D87287b5c3a4C256) | ✓ | — | Deposit collateral precedes user-facing mint |
| [`MigrationController`](https://etherscan.io/address/0x5F5403656E4Db95aCcF1064A714B1bcE351839F8) | ✓ | — | Migration collateral path |
| [`YieldSharing`](https://etherscan.io/address/0x90E91f5bfD9a0a4d925BF30b512add8cD2bbAE3b) | ✓ | ✓ | Internal yield distribution; upgradeable V3 |
| [`PLSmoother`](https://etherscan.io/address/0xC324569141697045B9EdE54B5d4623a691ed57A4) | ✓ | ✓ | `smoothProfit` mints without an atomic collateral transfer; trusts upstream profit accounting |
| [`Base OutlandVault`](https://etherscan.io/address/0x4197F2ADFCe9fDeB36B02e96737Ddf646C841e45) | ✓ | ✓ | CCIP-authenticated remote asset/supply reports can mint native iUSD and stake it into siUSD |
| [`Monad OutlandVault`](https://etherscan.io/address/0x77776F422B7EB0A95ccD35fBd088A5957D4408eA) | ✓ | ✓ | Same native mint path; Monad accounting and supplies reconciled at the snapshot |
| [`siUSD`](https://etherscan.io/address/0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB) / [`UnwindingModule`](https://etherscan.io/address/0x7092A43aE5407666C78dBEA657a1891f42b3dFcc) / [`LockingController`](https://etherscan.io/address/0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7) | — | ✓ | Loss processing |
| [`RedeemController`](https://etherscan.io/address/0xCb1747E89a43DEdcF4A2b831a0D94859EFeC7601) / [`PLSmootherHelper`](https://etherscan.io/address/0x215C7fA0E620FCE99Ed4891BCcb7523388b010b8) | — | ✓ | Redemption and smoothing burns |

The verified [OutlandVault source](https://etherscan.io/address/0x4197F2ADFCe9fDeB36B02e96737Ddf646C841e45#code) calls native `ReceiptToken.mint` from `_syncL2Supply` during `portalUpdate`; it does not require collateral to arrive atomically. PortalHub accepts a message hash from an approved connector, then an `OUTLAND_KEEPER` must process that exact payload in nonce order. There is no onchain independent reconciliation of remote collateral and no per-message mint cap in this path. A forged accepted asset/supply report followed by keeper processing can inflate book assets and canonical supply, affecting native holders regardless of the current Base/Monad exposure. Adding minters and upgrading PortalHub require the 7-day Long Timelock; connector/peer/vault configuration uses 24-hour parameter authority.

**Remote valuation:** [`OutlandFarm.assets()`](https://etherscan.io/address/0xA7c1DAEAA5D97e1319B4Ff6Cdf658F5C4582A27E#code) values the farm's OutlandVault share balance at `Accounting.price(vault)`, which comes from a `FixedPriceOracle` fixed at 1.0. `portalUpdate` mints or burns farm shares so that the share balance tracks the reported remote `totalAssetsValue`. A loss, mis-bridge or depeg on Base or Monad therefore reaches Ethereum accounting only through the next authenticated portal report, or through an `ORACLE_MANAGER` `setPrice` call (Short Timelock 24h or Long Timelock 7d; the other holders are protocol contracts). Between reports, the mirrored value can be stale; the latest Base and Monad reports are from December 3, 05:41:11 UTC and December 2, 01:26:23 UTC.

The two LayerZero OFT adapters have no native minter role; they escrow existing tokens. That limited blast radius applies to the OFT route only, not the Outland route. `PLSmoother` remains vulnerable to upstream false profit reporting: a keeper-accrued escrow book can feed internal yield accounting without a contemporaneous cash realization. Pending profit held in PLSmoother is excluded from the documented loss waterfall.

### Collateralization

| Component | Current amount | Getter |
|---|---:|---|
| iUSD total supply | 64.180840M | `iUSD.totalSupply()` |
| iUSD held by siUSD | 49.919182M | `iUSD.balanceOf(siUSD)` / `siUSD.totalAssets()` |
| iUSD held by LockingController | 10.445217M | `iUSD.balanceOf(LockingController)` |
| iUSD held by UnwindingModule | 3.343452M | `iUSD.balanceOf(UnwindingModule)` |
| Residual iUSD outside those three contracts | 0.472990M | Supply minus the three balances; includes other contracts |
| siUSD supply | 45.216466M shares | `siUSD.totalSupply()` |
| iUSD per siUSD | 1.104004 | `convertToAssets(1e18)` |
| First-loss notional | 13.788669M | `LockingController.totalBalance()` |

Accounted assets exceed receipt supply by approximately $475.48, a **book backing ratio of 100.0007%**. The $42.21M RWA book is carried at keeper-accrued balances; $29.21M of it is now held as onchain tokens whose published prices reconcile to within 3.2% of book, and $13.00M is offchain claims. The $13.79M first-loss notional covers **99.1% of GDADF ($13.91M)** and exceeds every other single position: New Silver 2 Senior ($10.28M) is 75% of the buffer and Pendle PT-reUSD ($9.13M) is 66%. The buffer covers **63.9% of combined Fasanara exposure ($21.58M)**, **88.5% of combined New Silver exposure ($15.57M)** and **32.7% of the RWA book**, so correlated losses across several positions can exhaust it. The $3.34M in unwind can leave the buffer as claims complete.

### Provability

All registered farm identities, allocations and onchain DeFi balances are observable. Book values of the seven RWA escrows (65.8%) are an administrative ledger, `RWAEscrow.totalAssets()`. All seven share [RWAEscrowRateManager](https://etherscan.io/address/0x11F6FAb3f4D8635880C3e80cbae8AEF8136D4189#code): permissionless `harvest()` accrues governance-configured annual rates and then refreshes `lastUpdatedAt`. The rates are 6.20% GDADF, 8.62% New Silver, 6.77% New Silver 2 Senior, 7.51% Genesis, 6.05% FalconX, 9.08% JetStream and 7.00% mF-ONE. The same parameter authority can use `governanceUpdateTotalAssets` to override a value. All seven timestamps are December 3 at 06:02:47 UTC; this proves recent accounting execution, not custodian confirmation. Reserve evidence differs by position:

| Position | Book | Evidence | Reconciliation |
|---|---:|---|---|
| Fasanara GDADF | $13.91M | Onchain [mGLO](https://etherscan.io/address/0x1dd91a111606382b77a917633ed90feaf25e0f76) holding and [Midas price feed](https://etherscan.io/address/0x98bd3a24d3998EF96b12d896045EaCA7955Ea963); [September fund factsheet](https://github.com/InfiniFi-Labs/documents/blob/master/fasanara/gdadf-nav/GDADF%20September%202026%20Factsheet.pdf) | 13,506,087.70 mGLO at 0.99685639 = $13.46M; the book is **$0.45M (3.2%) higher**. **TODO:** InfiniFi explanation |
| New Silver 2 Senior | $10.28M | Onchain [NS2DRP](https://etherscan.io/address/0xe4c72b4de5b0f9accea880ad0b1f944f85a9daa0) holding, Centrifuge Tinlake senior tranche | 7,348,218.55 NS2DRP at the [assessor's](https://etherscan.io/address/0x83E2369A33104120746B589Cc90180ed776fFb91) 1.39926037 = $10,282,071; **$2,830 (0.028%) above the book** |
| Fasanara mF-ONE | $5.02M | Onchain [mF-ONE](https://etherscan.io/address/0x238a700ed6165261cf8b2e544ba797bc11e466ba) holding and [Midas price feed](https://etherscan.io/address/0xCF4e49f5e750Af8F2f9Aa1642B68E5839D9c1C00) | 4,397,572.88 mF-ONE at 1.14094371 = $5.02M; book +0.07% |
| New Silver junior | $5.29M | [Monthly fund-level update](https://github.com/InfiniFi-Labs/documents/blob/master/new-silver/New%20Silver%20Update%20Aug.pdf) (latest August 2026: $43.1M portfolio, zero overdue loans) | No InfiniFi position statement |
| JetStream | $3.02M | 3,002,777.28 [jsUSDC](https://etherscan.io/address/0x58ff64966a89d62ffaa1b58876dd91a8ee307740) receipt tokens (verified `BridgeToken` proxy; `totalAssets()` and `convertToAssets()` revert, so there is no onchain price) | None |
| Fasanara Genesis | $2.64M | [Monthly InfiniFi position report](https://github.com/InfiniFi-Labs/documents/blob/master/fasanara/genesis-nav/Gensis%20Fasanara%20Report%20August%202026.pdf) drawn from the administrator statement (latest August 2026) | August 31 balance $2,552,338.45 vs escrow book $2,591,476.08 that day (book +1.5%) |
| FalconX | $2.04M | None | None |

The [InfiniFi documents repository](https://github.com/InfiniFi-Labs/documents) is maintained by InfiniFi; its latest additions are a September Genesis fund factsheet and a September GDADF factsheet. The Genesis report is InfiniFi-prepared rather than the administrator's own statement, and the factsheets describe the funds, not InfiniFi's holdings. The mGLO, mF-ONE and NS2DRP prices are onchain, but they are issuer- or pool-reported NAVs, not independent custody attestations. The configured Genesis rate (7.51%) exceeds the fund's reported 2.03% net 2026 year-to-date return through August, so the escrow book drifts above NAV between reconciliations. Counterparty names are disclosed, but current custody and recoverability of the New Silver junior, FalconX and JetStream claims remain **TODO**. This is the basis of the Collateralization 4.0 and Provability 3.5 scores.

## Liquidity Risk

- **iUSD:** BeforeRedeemHookPriority draws from LIQUID farms in the redemption transaction. The LIQUID bucket books $8.19M, but reported capacity is **$6.19M**: Cap ($3.49M, 56%) and Spark ($2.70M, 44%) report `liquidity()` equal to assets and are unpaused. The RockawayX Morpho V2 farm ($2.00M) reports zero `liquidity()` because Vault V2 `maxWithdraw` always returns zero. The main market still has unborrowed USDC; see Appendix A. The hook does not count the position. The $0.001693 PROTOCOL float is not the exit buffer.
- **Liquid capital:** locked liUSD cannot exit instantly, so the relevant comparison is iUSD that can redeem now: siUSD-held iUSD ($49.92M) plus unlocked iUSD ($0.47M), $50.39M in total. Reported capacity covers **12.3%** of that liquid capital (12.4% of siUSD-held iUSD alone, 9.6% of TVL); counting the full LIQUID book gives 16.2%. siUSD withdrawal to iUSD is ERC-4626 with no cooldown; redeeming that iUSD to USDC uses the same finite buffer.
- **liUSD:** locked positions/early exits follow the UnwindingModule path; $3.34M iUSD is in unwind.
- **Queue:** `queueLength()`, `totalEnqueuedRedemptions()` and `totalPendingClaims()` all read zero; RedeemController is unpaused. No queue events occur in either incremental scan. Prior same-block redemptions demonstrate transaction mechanics, not reserve quality or future notice-period settlement.

| Availability / notice | Value | Share | Conditions |
|---|---:|---:|---|
| Immediate | $6.19M | 9.6% | Cap and Spark underlying liquidity and no pause |
| LIQUID bucket, not immediate | $2.00M | 3.1% | RockawayX Morpho V2; depends on underlying Morpho market liquidity |
| 7-day horizon | $19.99M | 31.2% | New Silver 2 Senior $10.28M, Monad $4.34M, JetStream $3.02M, FalconX $2.04M and Base $0.31M in L1 books; requires keeper actions/counterparty return/bridge settlement |
| 28-day notice | $21.58M | 33.6% | GDADF, mF-ONE and Genesis, all Fasanara exposures; GDADF and mF-ONE exit through Midas redemption requests |
| 56-day notice | $5.29M | 8.2% | New Silver junior |
| Fixed maturity (Dec 10, 2026) | $9.13M | 14.2% | Pendle PT-reUSD; earlier exit requires a market sale of the PT |

These rows are disjoint buckets, not guaranteed cumulative cash receipts. Every funded RWA farm and the Pendle farm report zero or dust immediate liquidity. Base's underlying vault `maxWithdraw(farm)` is also zero at its snapshot, as is the Monad August USDC V2 vault's `maxWithdraw(farm)`. Correlated exits above the liquid buffer require replenishment or the FIFO queue; reserve or counterparty failure can prevent eventual payment entirely.

**Secondary markets:** the snapshot [Curve iUSD/USDC pool](https://etherscan.io/address/0x2E2d6C119bdF226C420cB40E3B9fC9689cF5986e) holds 4,007.50 iUSD and 3,684.67 USDC. `get_dy` quotes **996.16 USDC for 1,000 iUSD** and **3,677.59 USDC for 10,000 iUSD** (~63.2% shortfall at $10K). The separately timed [Dexscreener iUSD feed](https://api.dexscreener.com/token-pairs/v1/ethereum/0x48f9e38f3070AD8945DFEae3FA70987722E3D89c) reports ~$7.69K liquidity and $28 daily volume. Its [siUSD feed](https://api.dexscreener.com/token-pairs/v1/ethereum/0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB) returns no pairs, so no meaningful market exit at size is established. Do not assume siUSD has no pair or treat these feeds as exhaustive venue coverage.

## Centralization & Control Risks

### Governance

Core roles and the two timelocks define the enforceable governance path. `FarmRegistry.addFarms` and `removeFarms` require `PROTOCOL_PARAMETERS`; the registry does not itself enforce a liUSD vote. The role holders and delays below are verified at the snapshot.

- **Team Multisig**: Gnosis Safe v1.4.1 at [`0x80608f852D152024c0a2087b16939235fEc2400c`](https://etherscan.io/address/0x80608f852D152024c0a2087b16939235fEc2400c). **4/7 threshold**, 7 EOA signers (`getOwners()` / `getThreshold()`). Nonce 769. Four signers also hold the timelock `EXECUTOR_ROLE` and two hold `PAUSE` directly; execution only follows a scheduled, delayed proposal.

- **Timelocks**: Both are custom `Timelock.sol` extending OZ TimelockController. They override `hasRole()` to delegate role checks to the central `InfiniFiCore` contract. Their default-admin path is renounced through Core; privileged roles remain mutable through Core governance.

  - **Long Timelock (7 days)**: [`0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9`](https://etherscan.io/address/0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9) — `getMinDelay()` returns 604,800s (verified 2026-12-03).
  - **Short Timelock (24 hours)**: [`0x4B174afbeD7b98BA01F50E36109EEE5e6d327c32`](https://etherscan.io/address/0x4B174afbeD7b98BA01F50E36109EEE5e6d327c32) — `getMinDelay()` returns **86,400s (24 hours)** (verified 2026-12-03). Parameter, oracle and farm-add/remove actions have a 24-hour early-warning window.

  **Timelock-controlling roles on InfiniFiCore** (verified by enumerating `getRoleMember()`, 2026-12-03):

  | Role | Holders |
  |------|---------|
  | PROPOSER_ROLE | 1: multisig (4/7 required to schedule) |
  | CANCELLER_ROLE | 1: multisig (4/7 required to cancel) |
  | EXECUTOR_ROLE | **6**: four Safe signers + deployer EOA ([`0xdecaDAc8778D088A30eE811b8Cc4eE72cED9Bf22`](https://etherscan.io/address/0xdecaDAc8778D088A30eE811b8Cc4eE72cED9Bf22)) **+ the multisig itself** (the multisig can execute its own scheduled proposals) |

  Governance flow: **Multisig proposes (4/7) → Timelock delay → Any 1 of 5 executor EOAs or the multisig itself triggers execution.**

- **GOVERNOR role holders** (verified via `getRoleMemberCount(keccak256("GOVERNOR"))` = 2):
  - Long Timelock ([`0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9`](https://etherscan.io/address/0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9)) — full GOVERNOR scope behind 7-day delay
  - FluidRewardsClaimer ([`0xD0ec80032C0da717BD78B9569321D9069365241E`](https://etherscan.io/address/0xD0ec80032C0da717BD78B9569321D9069365241E)) — narrowly scoped to claiming Fluid rewards
  - Deployer EOA has renounced GOVERNOR. **DEFAULT_ADMIN_ROLE has 0 holders** on Core (verified).
  - MinorRolesManager holds no roles on Core; minor-role grants go through the multisig (which holds MINOR_ROLES_MANAGER) or the Long Timelock.

- **Actions by timelock tier**:

    **Long Timelock (7 days) — GOVERNOR role (plus PROTOCOL_PARAMETERS, PAUSE, MINOR_ROLES_MANAGER):**
    enableBucket, setMaxLossPercentage, setAddress (gateway), setAfterMintHook, setBeforeRedeemHook, setYieldSharing, enableAsset, disableAsset, setLendingPool, setSafeAddress, emergencyAction, proxy upgrades (owns ProxyAdmin), privileged role grants/revokes (operational role admins are described below).

    **Short Timelock (24 hours) — PROTOCOL_PARAMETERS role:**
    setBucketMultiplier, setMinAssetAmount, setSafetyBufferSize, setPerformanceFeeAndRecipient, setLiquidReturnMultiplier, setTargetIlliquidRatio, setCap, setMaxSlippage, addFarms, removeFarms, setEnabledRouter, setPendleRouter, setCooldown, setAssetRebalanceThreshold.

    **Short Timelock (24 hours) — ORACLE_MANAGER role:**
    setOracle, setPrice.
    Verified onchain: ORACLE_MANAGER has 5 holders — Short Timelock, Accounting ([`0x7A5C5dbA4fbD0e1e1A2eCDBe752fAe55f6E842B3`](https://etherscan.io/address/0x7A5C5dbA4fbD0e1e1A2eCDBe752fAe55f6E842B3)), YieldSharing proxy ([`0x90E91f5bfD9a0a4d925BF30b512add8cD2bbAE3b`](https://etherscan.io/address/0x90E91f5bfD9a0a4d925BF30b512add8cD2bbAE3b)), OracleFactory ([`0xA2b300C5D0e9250F646B20ec924efaD36d19Ed91`](https://etherscan.io/address/0xA2b300C5D0e9250F646B20ec924efaD36d19Ed91)), and Long Timelock.

    **Multisig WITHOUT timelock** (the multisig directly holds these roles on InfiniFiCore):
    | Role | Capability |
    |------|-----------|
    | UNPAUSE (2 holders: multisig + EmergencyWithdrawal) | Unpause any paused contract |
    | EMERGENCY_WITHDRAWAL (1 holder: multisig) | Move farm `liquidity()` to [`MintController`](https://etherscan.io/address/0x49877d937B9a00d50557bdC3D87287b5c3a4C256) (`safeAddress()`); changing that address is `GOVERNOR` (7 days) |
    | MANUAL_REBALANCER (6 holders: multisig + Short Timelock + LiquidationFarm + [`PrimeBrokerFarm`](https://etherscan.io/address/0xfD1Ea12d29B90630b265DBbc6Af88266d1a83dE4) + AfterMintHookPriority + BeforeRedeemHookPriority) | Rebalance between registered farms, and `externalCall` arbitrary calldata on whitelisted escrow targets, including the position tokens |
    | FARM_SWAP_CALLER (4 holders: multisig + Short Timelock + Long Timelock + EOA [`0x25C3e012Ec7fbA1C1715c5aE85d4b4F22Cac0861`](https://etherscan.io/address/0x25C3e012Ec7fbA1C1715c5aE85d4b4F22Cac0861)) | Trigger swap operations in farms |
    | MINOR_ROLES_MANAGER (2 holders: multisig + Long Timelock) | Grant/revoke operational roles including PAUSE, UNPAUSE, PERIODIC_REBALANCER, FARM_SWAP_CALLER and OUTLAND_KEEPER |
    | CANCELLER_ROLE / PROPOSER_ROLE | Cancel/propose timelock actions |
    | PAUSE (multisig holds it directly) | Emergency pause |

- **PAUSE role holders** (verified via `getRoleMemberCount(keccak256("PAUSE"))` = **8**):
  - [`0x383965940c950008a4B67BfaA477Fdf6AC91a7F7`](https://etherscan.io/address/0x383965940c950008a4B67BfaA477Fdf6AC91a7F7) (multisig signer #8)
  - [`0xd53Ffb2DB125015aB4D461bAD3fA959Ef1a1e685`](https://etherscan.io/address/0xd53Ffb2DB125015aB4D461bAD3fA959Ef1a1e685) (multisig signer #6)
  - [`0x6ef71cA9cD708883E129559F5edBFb9d9D5C6148`](https://etherscan.io/address/0x6ef71cA9cD708883E129559F5edBFb9d9D5C6148) (EOA)
  - [`0x0652412777f0c1F46b1164d5cdF3295Bdf43F2f2`](https://etherscan.io/address/0x0652412777f0c1F46b1164d5cdF3295Bdf43F2f2) (EOA)
  - [`0xa406aFC7967C63C5c454AD1f0e0dB9a761fe26e9`](https://etherscan.io/address/0xa406aFC7967C63C5c454AD1f0e0dB9a761fe26e9) (EmergencyWithdrawal contract)
  - [`0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9`](https://etherscan.io/address/0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9) (Long Timelock)
  - [`0x607b5aB25b2ed5575D296a1caFc3A17161D4fa56`](https://etherscan.io/address/0x607b5aB25b2ed5575D296a1caFc3A17161D4fa56) (MaturedFarmCleaner contract)
  - [`0x80608f852D152024c0a2087b16939235fEc2400c`](https://etherscan.io/address/0x80608f852D152024c0a2087b16939235fEc2400c) (Multisig)

- **Other onchain role membership** (verified 2026-12-03 by enumerating `keccak256` of each role name in `CoreRoles`):

  | Role | Count | Notable holders |
  |------|------:|-----------------|
  | ENTRY_POINT | 2 | Gateway proxy, MigrationController |
  | RECEIPT_TOKEN_MINTER | 6 | YieldSharing, MintController, PLSmoother, MigrationController, Base OutlandVault, Monad OutlandVault |
  | RECEIPT_TOKEN_BURNER | 9 | siUSD, UnwindingModule, LockingController, YieldSharing, RedeemController, PLSmootherHelper, PLSmoother, both OutlandVaults |
  | LOCKED_TOKEN_MANAGER | 2 | LockingController; INFI LockingController [`0x68Afd386D2A882D3aFCBfC1586AE722568052FF6`](https://etherscan.io/address/0x68Afd386D2A882D3aFCBfC1586AE722568052FF6) |
  | GOVERNANCE_TOKEN_ADMIN / MINTER | 1 each | INFI [TimelockController](https://etherscan.io/address/0xee529A21Cea25EFDF527e85BB4c597603E14CcfC#code) (90-day delay); GOVERNANCE_TOKEN_ADMIN administers all three governance-token roles |
  | GOVERNANCE_TOKEN_BURNER | 2 | INFI TimelockController; 2-of-3 Safe [`0x579B18E60d0245c0F66Fa9463610b15E226Ae8FD`](https://etherscan.io/address/0x579B18E60d0245c0F66Fa9463610b15E226Ae8FD) |
  | TRANSFER_RESTRICTOR | 1 | AllocationVoting |
  | FARM_MANAGER | 5 | ManualRebalancer, previous AfterMintHook, previous BeforeRedeemHook, EmergencyWithdrawal, Short Timelock |
  | FINANCE_MANAGER | 5 | YieldSharing, LiquidationFarm, PLSmootherHelper, [`PrimeBrokerFarm`](https://etherscan.io/address/0xfD1Ea12d29B90630b265DBbc6Af88266d1a83dE4) (redeployment, PROTOCOL-type, $0), [`PeriodicSwapper`](https://etherscan.io/address/0xE5725fADc248aa7090F1bb603eb5654753ECb5d9) (iUSD → INFI rewards) |
  | FARM_SWAP_CALLER | 4 | Multisig, Short Timelock, Long Timelock, EOA [`0x25C3e012Ec7fbA1C1715c5aE85d4b4F22Cac0861`](https://etherscan.io/address/0x25C3e012Ec7fbA1C1715c5aE85d4b4F22Cac0861) |
  | ACCRUE_YIELD | 4 | Deployer EOA [`0xdecaDAc8778D088A30eE811b8Cc4eE72cED9Bf22`](https://etherscan.io/address/0xdecaDAc8778D088A30eE811b8Cc4eE72cED9Bf22), multisig, Short Timelock, EOA [`0x7BE461B12407F22196a80A85e6C897D1cEbcb891`](https://etherscan.io/address/0x7BE461B12407F22196a80A85e6C897D1cEbcb891) |
  | PERIODIC_REBALANCER | 1 | EOA [`0xD1838881F9B0Be7e1cCf5054b9bd80dbaDa4374B`](https://etherscan.io/address/0xD1838881F9B0Be7e1cCf5054b9bd80dbaDa4374B) (keeper bot) |
  | PROTOCOL_PARAMETERS | 3 | Short Timelock, Long Timelock, MaturedFarmCleaner |
  | DEFAULT_ADMIN_ROLE | **0** | — (renounced) |

- **emergencyAction bypass analysis**: The `Timelock.sol` contract **overrides emergencyAction to a no-op**, preventing any GOVERNOR holder from using it to bypass timelock delays. This is a deliberate safety mechanism confirmed in source code.

One Safe owner was removed on November 11, 2026 at block 26,392,803 ([transaction](https://etherscan.io/tx/0x43804ee379946118403d32ad0ba8ea3c3691ae1aaa2b03ed7f5d45b672e0d9dd)), with the threshold kept at 4. The remaining seven owners were all owners at the July 29 baseline and have no contract code at the snapshot. Both timelocks delegate proposer, executor and canceller checks to Core. Core's `DEFAULT_ADMIN_ROLE` remains empty, and privileged role administration remains `GOVERNOR`, except the operational roles delegated to `MINOR_ROLES_MANAGER` and the self-administered governance-token roles below.

**Governance-token setup:** a Long Timelock batch at block 26,133,272 ([transaction](https://etherscan.io/tx/0xb7ad91438944f434518dc87ccbac6595b0231dce828205cddaf8d8a433fdf48a)) registered the verified [INFI GovernanceToken](https://etherscan.io/address/0xf40C07D7cd45F291B93cA674Db66a15C8a98957E#code) and a second, INFI-denominated [LockingController](https://etherscan.io/address/0x68Afd386D2A882D3aFCBfC1586AE722568052FF6#code) with 4/8/13/26-week buckets, and granted that controller `LOCKED_TOKEN_MANAGER`. On November 16 ([transaction](https://etherscan.io/tx/0x8a8fa16c0ba04c511fee4a612e05dba0f2e0aecade2a579709f546686178b4c8)), `GOVERNANCE_TOKEN_ADMIN`, `GOVERNANCE_TOKEN_MINTER` and `GOVERNANCE_TOKEN_BURNER` moved, by that Safe's own transaction, from the Safe [`0x579B18E60d0245c0F66Fa9463610b15E226Ae8FD`](https://etherscan.io/address/0x579B18E60d0245c0F66Fa9463610b15E226Ae8FD) to an INFI [TimelockController](https://etherscan.io/address/0xee529A21Cea25EFDF527e85BB4c597603E14CcfC#code) with a 90-day `getMinDelay()`. That Safe, now 2-of-3 with EOA owners, is the timelock's proposer, executor, canceller and default admin. One owner, [`0x383965940c950008a4B67BfaA477Fdf6AC91a7F7`](https://etherscan.io/address/0x383965940c950008a4B67BfaA477Fdf6AC91a7F7), is also a team-Safe owner and a direct `PAUSE` holder. On December 1 a Long Timelock execution granted it `GOVERNANCE_TOKEN_BURNER` directly again ([transaction](https://etherscan.io/tx/0xf4f60126d63ddc23c63530dbab4c1822fe792891de0fd44977529dce67d62e23)). INFI supply is 99,000,000 and the INFI LockingController holds 971,418.39 INFI and no iUSD. The [PeriodicSwapper](https://etherscan.io/address/0xE5725fADc248aa7090F1bb603eb5654753ECb5d9#code) (FINANCE_MANAGER) sells iUSD it receives for INFI through CoW (0.5% slippage cap) and deposits the INFI as rewards into that controller. Its farm functions revert and `assets()` is zero, so it cannot withdraw farm backing; the iUSD it sells is protocol revenue routed to it. INFI is not part of iUSD backing or the liUSD loss waterfall. `LOCKED_TOKEN_MANAGER` is a shared Core role that also guards the iUSD UnwindingModule; the verified INFI controller has no code path to it. Any future use of INFI in allocation voting or loss absorption requires reassessment.

**Outland roles:** `OUTLAND_PORTAL` has one holder, PortalHub [`0x13025F34C1ec2A16bF68f3a3c4e986a3E85CED61`](https://etherscan.io/address/0x13025F34C1ec2A16bF68f3a3c4e986a3E85CED61), administered by `GOVERNOR`. `OUTLAND_KEEPER` has three holders: the Team Safe, Short Timelock and EOA [`0x0f016AD221a4dd49b54D3ee048918410a4fa2789`](https://etherscan.io/address/0x0f016AD221a4dd49b54D3ee048918410a4fa2789) (granted November 27). Its admin is `MINOR_ROLES_MANAGER`, allowing the Safe to change these operational holders without a timelock. `OUTLAND_KEYVALUE_SENDER` is [`0x2C5d2eF06B943262e51d9cEe696a914bf88B0498`](https://etherscan.io/address/0x2C5d2eF06B943262e51d9cEe696a914bf88B0498); `BRIDGE_INITIATOR` is Gateway. Both are administered by `GOVERNOR`.

**Operational role rotation:** between October 21 and November 27, the Safe replaced the keeper EOAs holding `FARM_SWAP_CALLER`, `ACCRUE_YIELD`, `PERIODIC_REBALANCER` and `OUTLAND_KEEPER` ([October 21 revocations](https://etherscan.io/tx/0x73d86cc817f441486ad7bc71b7cc7d78a180a8cf287ee905d822c8cf57f59ec2), [November 27 grants](https://etherscan.io/tx/0xeb374ab3aa735e2cc485e56a51eadf72532b1d0a70b45eee2af25ea6f0b0823e), [November 27 revocations](https://etherscan.io/tx/0x2da1dc7ec6fef471846cbb3db6fbe36607105270b92476063c06b9d0417c4175)). On November 13, a Long Timelock execution ([transaction](https://etherscan.io/tx/0x590b5ed0b62aaf6ca175ccdd4db7056c1f7172633e87e1ad12522b2ddbf39c78)) set the new priority mint/redeem hooks on MintController and RedeemController, granted them `MANUAL_REBALANCER` and `FARM_SWAP_CALLER` to the Long Timelock. Each role keeps a single keeper EOA alongside Safe and timelock holders, as before.

### Critical Permission Paths and Weakest Link

`MANUAL_REBALANCER` is held directly by the 4-of-7 Team Safe. Its admin is `GOVERNOR`, so granting the role to another address takes the 7-day Long Timelock. The Safe can already use it. `RWAEscrowRouter.externalCall` is `whenNotPaused` and runs `target.call(data)` on any whitelisted address, with no recipient check and no amount cap. At the snapshot all four router escrows are unpaused, and `WhitelistUpdated` history shows the position tokens themselves are whitelisted: mGLO and USDC on GDADF, mF-ONE and USDC on mF-ONE, NS2DRP, DAI and USDC on New Silver 2 Senior, and jsUSDC and USDC on JetStream. A 4-of-7 call can therefore `transfer` those balances to an address the Safe chooses. The same role's `ManualRebalancer.batchMovement` has no cooldown and can move Cap and Spark USDC into the New Silver, Genesis, and FalconX farms; their `deposit` forwards the asset token to receiver EOAs. Farm caps are `type(uint256).max`.

`emergencyWithdraw` is narrower: it sends farm `liquidity()` to MintController, and RWA `_withdraw` reverts above `liquidity()`. Escrow `keeper()` is the rate manager. `harvest()` only accrues the configured rate, capped at ±20% per year; `governanceUpdateTotalAssets` remains on the 24-hour Short Timelock.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|---|---|---|---|
| `RWAEscrowRouter.externalCall` on the four router escrows, including `transfer` of a whitelisted token | Team Safe, 4-of-7, holds `MANUAL_REBALANCER` directly. Role admin is `GOVERNOR` (7-day Long Timelock). Whitelist edits are `PROTOCOL_PARAMETERS` (24-hour Short Timelock) | 4-of-7 signatures. No delay on a call to an address that is already whitelisted. Escrow pause blocks the call; the Safe also holds `UNPAUSE` | mGLO ($13.46M at the feed), mF-ONE ($5.02M), NS2DRP ($10.28M book), jsUSDC (3,002,777.28), plus USDC and DAI sitting in those escrows |
| `ManualRebalancer.batchMovement` into New Silver, Genesis, or FalconX | Same 4-of-7 `MANUAL_REBALANCER`. [`ManualRebalancer`](https://etherscan.io/address/0x5fEaad299BF772505e79250Ec58E28fdfdc52777) holds `FARM_MANAGER` and is unpaused | No cooldown. Destination must already be a registered farm. `deposit` sends the asset token to the escrow `receiver()` | Cap + Spark liquidity, **$6,186,653.52**, and any other farm balance `withdraw` can return |
| `EmergencyWithdrawal.emergencyWithdraw` | Team Safe holds `EMERGENCY_WITHDRAWAL` | Destination is MintController until `setSafeAddress` (7-day `GOVERNOR`). RWA withdrawals cannot exceed `liquidity()` | Currently liquid farm balances, not the tokenized RWA book |
| `governanceUpdateTotalAssets` / `setRate` | Short Timelock (`PROTOCOL_PARAMETERS`), also Long Timelock and MaturedFarmCleaner. The cleaner can only remove a matured farm whose removal changes illiquid TVL by at most $10 | 24-hour delay on the Short Timelock path. `harvest()` itself is permissionless and rate-capped | Book value of the $42.21M RWA ledger |

**Weakest credible path to material loss:** the 4-of-7 Team Safe calls `externalCall` on [GDADF](https://etherscan.io/address/0x7912Eaff92B2f5Bc64Cdd21C76d79FFC12eA855E), [mF-ONE](https://etherscan.io/address/0x88026cd3A7f9Ea4232db0Bc77dAEeeDe3e79C927), [New Silver 2 Senior](https://etherscan.io/address/0x6439eb9DADC7977BC1ADC027B10Fb1749AF869A5), or [JetStream](https://etherscan.io/address/0x4a17ed3Fb3D8768B2A05Db6F1d1CFAE108c6Be44) and transfers the whitelisted position token. Four signatures are required and no timelock applies to that call. The same Safe can, in the same class of transaction, forward the $6.19M liquid buffer to the New Silver, Genesis, and FalconX receiver EOAs. No EOA holds `MANUAL_REBALANCER`. A token hook or the Tinlake memberlist can restrict which recipient a transfer accepts; the Safe still chooses the calldata. This path is why Governance is 3.0.

### Programmability

The liability ladder and redemption hook execute onchain, while allocation, RWA valuation inputs and cross-chain message processing require privileged operators. Seven RWA books use the same governance-configured rate manager for 65.8% of reported assets; the Pendle farm accrues PT value from the Pendle oracle and a governance-set maturity discount. Automatically increasing a receivable does not prove realized profit. Oracles and escrow rate/override controls are behind the 24-hour Short Timelock; Gateway, YieldSharing and PortalHub upgrades are behind the 7-day Long Timelock.

Outland accounting additionally depends on authenticated bridge reports and keeper processing. PortalHub `bridgePaused() = true` blocks user bridge initiation; it does **not** block `receiveMessage`, and `processMessage` checks the main pause and keeper role rather than the bridge pause. The portal and both connectors are unpaused, so inbound native-mint processing remains an authorized path. See verified [PortalHub / PortalBase source](https://etherscan.io/address/0xe66110973b9acc45204b4b1d0c59370466dd686b#code).

### External Dependencies

The dominant issuer is **Fasanara (33.6%)**, spread over GDADF via Midas mGLO (21.7%), Midas mF-ONE (7.8%) and Genesis (4.1%); these are correlated exposures, not independent diversification. GDADF and mF-ONE also depend on Midas tokens, price feeds and redemption vaults. New Silver contributes **24.3%** across two escrows: the senior NS2DRP position (16.0%) also depends on the Centrifuge Tinlake pool, and the junior escrow is 8.2%. JetStream (4.7%), an offchain delta-neutral funding-arbitrage strategy, and FalconX (3.2%) are offchain credit exposures. Names and strategy descriptions are disclosed in the [current vault disclosures](https://docs.infinifi.xyz/vaults) and [protocol API](https://eth-api.infinifi.xyz/api/protocol/data); legal enforceability and position-level reserve evidence for New Silver junior, FalconX and JetStream are unresolved. The Pendle PT-reUSD farm (14.2%) adds Pendle market/oracle dependencies and Re Protocol's reUSD. The existing [reUSD assessment](re-reusd.md) scores **3.45 (Medium)** as of September 23, 2026: share price is written by a Chainlink Functions `NAVConsumer`, instant redemption pays only from the redemption vault and requires KYC, and a large share of reserves sits at EOAs in sUSDe. That assessment was not re-run at this snapshot. Cap (5.4%) and Spark/Sky (4.2%) provide the reported liquid buffer. The RockawayX Morpho Vault V2 (3.1%) supplies USDC to Morpho Blue; about **88%** of the vault is the same PT-reUSD market, so that slice has the same underlying. Vault V2 `maxWithdraw` always returns zero, which is why the farm reports no `liquidity()`. CoW settlement is used by the Pendle swap path and the PeriodicSwapper. Morpho-stack exposure is RockawayX, the Base farm and the Monad August USDC V2 position ($3.93M, 6.1%); the Ethereum Steakhouse vault is unfunded. The Monad farm also uses a Monad Aave V3 pool ($0.41M, 0.6%).

**LayerZero OFT route — lock model:** Ethereum siUSD adapter [`0x5f2106bb2a5aba6a783dbf29c8d3b09c175bc3c0`](https://etherscan.io/address/0x5f2106bb2a5aba6a783dbf29c8d3b09c175bc3c0) holds **499.151077 siUSD** (~$551.07 iUSD at the snapshot rate); iUSD adapter [`0xdd1cb2e1aa483e1d94e3e22e70cfbb634fcb3005`](https://etherscan.io/address/0xdd1cb2e1aa483e1d94e3e22e70cfbb634fcb3005) holds **4.329349 iUSD**. Both are owned by the Team Safe, use [EndpointV2](https://etherscan.io/address/0x1a44076050125825900e736c501f859c50fE728c), and have Katana peers [siUSD](https://explorer.katanarpc.com/address/0x68943c066747690ecDAEB027fa722B090ee6F92D) / [iUSD](https://explorer.katanarpc.com/address/0x9Fa1202516916534Ade66962Ee91410d559f1C10). Neither has native mint authority. The **Katana→Ethereum escrow-release** receive configs for both adapters require **4-of-4 DVNs: LayerZero Labs, Horizen, Canary and Deutsche Telekom**, with **20 confirmations** and no optional verifier set. This measures that inbound route only; remote supply and other OFT routes are not asserted current.

**Outland route — CCIP native mint + CCTP transport:** Ethereum PortalHub registers Base and Monad vaults. Its Base [ConnectorCCIP](https://etherscan.io/address/0x65805D838a3504d283B92a623081E4b8c5583502#code) authenticates the CCIP router and configured Base peer [`0x386DfFb5a31588aB56Df20C54Ec649F3B554362C`](https://basescan.org/address/0x386DfFb5a31588aB56Df20C54Ec649F3B554362C). The [CCTP/CCIP connector](https://etherscan.io/address/0x3373784A7a52A07F9339aA8F60403420cC602c52#code) configures a Monad peer [`0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7`](https://monadscan.com/address/0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7), CCTP domain 15 and [TokenMessengerV2](https://etherscan.io/address/0x28b5a0e9C621a5BadaA536219b3a228C8168cf5d). CCIP transports remote asset/supply data; a keeper processes that accepted payload and OutlandVault can mint **canonical Ethereum iUSD**. CCTP separately burns/mints underlying USDC and does not itself authorize native iUSD minting. The configured connectors are alternatives by chain, not a two-bridge quorum.

The Base OutlandVault's last L1 mirror reports $309,145.16 assets, 11,695.376616 iUSD and 269,179.968926 siUSD shares at December 3, 05:41:11 UTC. At the matching Base snapshot, [Accounting](https://basescan.org/address/0x2ED079F04211baDA1a4e53F01782217334Cc28ce) reports **$305,153.47**, with 11,695.376616 iUSD and 265,558.485410 siUSD shares. The values differ because the mirror is an earlier report, not an exact real-time reconciliation. The Base [ERC4626Farm](https://basescan.org/address/0x127066E1982940c33fDC882D9c138296AB15F97f) holds 290,293.439172 shares of [Steakhouse Prime USDC](https://basescan.org/address/0xbeef0e0834849aCC03f0089F01f4F1Eeb06873C9); farm `assets()` returns $305,153.47 and `maxWithdraw` returns zero. This small accounted exposure does not bound mint authority.

Monad's L1 mirror reports **$4,340,206.74** of assets, 260.873012 iUSD and 2,818,871.405977 siUSD shares at December 2, 01:26:23 UTC. In the later Monad read, verified [AccountingL2](https://monadscan.com/address/0x386DfFb5a31588aB56Df20C54Ec649F3B554362C#code) reports **$4,341,079.12** (LIQUID $407,252.24, MATURITY $3,933,826.88), `receiptTokenTotalSupply()` 260.873012 iUSD and `stakedTokenTotalSupply()` 2,818,871.405977 siUSD, matching the mirrored supplies exactly. The remote [FarmRegistry](https://monadscan.com/address/0xA7845e48995A974bD1d130F4CA8C61fA47Fb4107#code) lists three farms. [AaveV3Farm](https://monadscan.com/address/0xA171c4a6e0d73DB80911A0C003508fB235F29b63#code) holds $407,252.24 of [aMonUSDC](https://monadscan.com/address/0x35a73BAcb179d3740395A3ceCc87FF2e581d6042) with full liquidity. [SwapFarmV2WithMaturity](https://monadscan.com/address/0x1330902050dB4edAc0D9D8ca33FdAb5DbE986c9c#code) holds 3,772,383.94 shares of [August USDC V2](https://monadscan.com/address/0x80017bf0f793ebbe9679cd61ff0e395b62cabb59), with farm `assets()` $3,933,826.88 and `maxWithdraw` zero; that is about 20.9% of the vault's $18.86M `totalAssets`. A third, verified [RWAEscrowRouterFarm](https://monadscan.com/address/0x7035e9d08a71dd4ffc0622c19c5035258ae9a1e2#code) holds $0. The Monad [PortalOutpost](https://monadscan.com/address/0x7092A43aE5407666C78dBEA657a1891f42b3dFcc) proxy and its CCTP/CCIP [connector](https://monadscan.com/address/0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7#code) are source-verified; the outpost is unpaused and its `bridgePaused()` is false. The L1 mirror reconciles to remote accounting within $872.38 (0.02%). August's underlying allocations, curator controls and Monad governance are not separately assessed. The [bridge index](https://github.com/yearn/risk-score/blob/master/src/data/bridges.json) records LayerZero as lock, CCIP as mint and CCTP as transport.

## Operational Risk

- **Team**: InfiniFi Labs. Known team. Key contributors identified via GitHub:
  - **eswak (Erwan Beauvois)**: Lead architect. Former European Space Agency engineer, Fei Protocol core dev (2021-2022), Ethereum Credit Guild core dev (2022-2024). Toulouse, France.
  - **RobAnon (@RobAnon94)**: Contributor.
  - **nikollamalic (Nikola Malic)**: Developer.
  - No public team page. GitHub org has zero public members listed.
- **Funding**: $3M Pre-Seed (Feb 2025) led by Electric Capital, with participation from New Form Capital, Axiom, Kraynos Capital, Sam Kazemian (Frax Finance founder), Defi Dad.
- **Legal Structure**: The linked GDADF holding statement names infiniFi Foundation. **TODO:** jurisdiction, enforceable investor rights, custody arrangements and the entity responsible for each escrow agreement.
- **Documentation**: Technical documentation in the GitHub README and [public docs](https://docs.infinifi.xyz/) describes architecture, vaults and security reviews. The [security page](https://docs.infinifi.xyz/audits) describes a 4/7 Safe with 1-day and 7-day timelocks, matching the onchain state; current reserve and deployment-specific audit evidence remains incomplete.
- **Communication**: Twitter/X at [@infinifilabs](https://x.com/infinifilabs). No public governance forum found (not on Snapshot, Tally, or Commonwealth).
- **Incident Response**: No documented incident response plan found. Emergency capabilities exist via EMERGENCY_WITHDRAWAL role (multisig, no timelock) and system pause (8 PAUSE-role holders — multisig, Long Timelock, EmergencyWithdrawal/MaturedFarmCleaner contracts, and four individual EOAs).

## Monitoring

### Contracts to Monitor

| Contract | Address | Why Monitor Directly |
|----------|---------|---------------------|
| **Long Timelock** | [`0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9`](https://etherscan.io/address/0x3D18480CC32B6AB3B833dCabD80E76CfD41c48a9) | All critical governance actions (GOVERNOR role) |
| **Short Timelock** | [`0x4B174afbeD7b98BA01F50E36109EEE5e6d327c32`](https://etherscan.io/address/0x4B174afbeD7b98BA01F50E36109EEE5e6d327c32) | Parameter changes (PROTOCOL_PARAMETERS, ORACLE_MANAGER) |
| **EmergencyWithdrawal** | [`0xa406aFC7967C63C5c454AD1f0e0dB9a761fe26e9`](https://etherscan.io/address/0xa406aFC7967C63C5c454AD1f0e0dB9a761fe26e9) | Multisig-direct, no timelock |
| **ORACLE_IUSD** | [`0x8ABc952f91dB6695E765744ae340BC5eA4B344c1`](https://etherscan.io/address/0x8ABc952f91dB6695E765744ae340BC5eA4B344c1) | De-peg event (autonomous, triggered by loss socialization) |
| **LockingController** | [`0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7`](https://etherscan.io/address/0x1d95cC100D6Cd9C7BbDbD7Cb328d99b3D6037fF7) | First-loss buffer for liUSD holders. `LossesApplied` = protocol taking damage. Auto-pauses if losses exceed `maxLossPercentage` threshold. |
| **siUSD** | [`0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB`](https://etherscan.io/address/0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB) | `VaultLoss` = losses exceeded liUSD first-loss buffer, now hitting siUSD stakers |
| **UnwindingModule** | [`0x7092A43aE5407666C78dBEa657a1891f42b3dFcc`](https://etherscan.io/address/0x7092A43aE5407666C78dBEa657a1891f42b3dFcc) | Settles liUSD early exits over time. `CriticalLoss` = a loss passed to `applyLosses()` exceeds the module's `totalReceiptTokens`; the burn is capped and unwinding positions are wiped out. |
| **InfiniFiCore** | [`0xF6d48735EcCf12bDC1DF2674b1ce3fcb3bD25490`](https://etherscan.io/address/0xF6d48735EcCf12bDC1DF2674b1ce3fcb3bD25490) | All role grants, revocations and admin changes, including Safe-direct operational roles |
| **Team Multisig** | [`0x80608f852D152024c0a2087b16939235fEc2400c`](https://etherscan.io/address/0x80608f852D152024c0a2087b16939235fEc2400c) | Proposes all timelock actions and holds non-timelocked operational roles |
| **FarmRegistry** | [`0xF5f2718708f471e43968271956CC01aaA8c46119`](https://etherscan.io/address/0xF5f2718708f471e43968271956CC01aaA8c46119) | Farm additions/removals change the backing set |
| **RWAEscrowRateManager** | [`0x11F6FAb3f4D8635880C3e80cbae8AEF8136D4189`](https://etherscan.io/address/0x11F6FAb3f4D8635880C3e80cbae8AEF8136D4189) | Sets accrual rates and can override RWA book values for 65.8% of TVL |
| **GDADF escrow router** | [`0x7912Eaff92B2f5Bc64Cdd21C76d79FFC12eA855E`](https://etherscan.io/address/0x7912Eaff92B2f5Bc64Cdd21C76d79FFC12eA855E) | Holds the mGLO position and makes whitelisted external calls |
| **Midas mGLO redemption vault** | [`0x55f3ab43e49ffb6b1fff5e2b310c21278bdaf0f5`](https://etherscan.io/address/0x55f3ab43e49ffb6b1fff5e2b310c21278bdaf0f5) | Exit path for the GDADF mGLO holding; request #1 settled October 23 |
| **Midas mGLO data feed** | [`0x98bd3a24d3998EF96b12d896045EaCA7955Ea963`](https://etherscan.io/address/0x98bd3a24d3998EF96b12d896045EaCA7955Ea963) | Issuer price for the GDADF position (21.7% of TVL) |
| **mF-ONE escrow / data feed** | [`0x88026cd3A7f9Ea4232db0Bc77dAEeeDe3e79C927`](https://etherscan.io/address/0x88026cd3A7f9Ea4232db0Bc77dAEeeDe3e79C927) / [`0xCF4e49f5e750Af8F2f9Aa1642B68E5839D9c1C00`](https://etherscan.io/address/0xCF4e49f5e750Af8F2f9Aa1642B68E5839D9c1C00) | 7.8% of TVL in Midas mF-ONE; issuer price |
| **New Silver 2 Senior escrow / Tinlake assessor** | [`0x6439eb9DADC7977BC1ADC027B10Fb1749AF869A5`](https://etherscan.io/address/0x6439eb9DADC7977BC1ADC027B10Fb1749AF869A5) / [`0x83E2369A33104120746B589Cc90180ed776fFb91`](https://etherscan.io/address/0x83E2369A33104120746B589Cc90180ed776fFb91) | 16.0% of TVL in NS2DRP; senior token price |
| **JetStream escrow** | [`0x4a17ed3Fb3D8768B2A05Db6F1d1CFAE108c6Be44`](https://etherscan.io/address/0x4a17ed3Fb3D8768B2A05Db6F1d1CFAE108c6Be44) | 4.7% of TVL in jsUSDC with no onchain price |
| **PortalHub** | [`0x13025F34C1ec2A16bF68f3a3c4e986a3E85CED61`](https://etherscan.io/address/0x13025F34C1ec2A16bF68f3a3c4e986a3E85CED61) | Accepts remote reports that drive native iUSD mints |
| **Pendle PT-reUSD farm** | [`0xe9E44C0A68C49aDe51CdA5e027909C5996B5c71a`](https://etherscan.io/address/0xe9E44C0A68C49aDe51CdA5e027909C5996B5c71a) | 14.2% of TVL; December 10, 2026 maturity and governance-set PT discount |

Monitor timelock schedules for privileged configuration and upgrades, and monitor Core, farms and PortalHub directly for operational changes. Core's minor-role grants, keeper processing, rebalancing, accrual and pauses can occur without a timelock event. Timelock monitoring alone does not cover these paths.

### Governance Monitoring (Timelocks + Multisig)

Decode timelock events to identify configuration and upgrade actions. Also monitor Core's `RoleGranted`, `RoleRevoked` and `RoleAdminChanged`: operational roles can change through the Safe directly, and contract-held roles have their own execution paths.

| Contract | Event | Significance |
|----------|-------|-------------|
| **Long/Short Timelock** | `CallScheduled(bytes32 id, uint256 index, address target, uint256 value, bytes data, bytes32 predecessor, uint256 delay)` | New governance action proposed — decode `data` to understand what will change. Early warning window (7d or 24h). |
| **Long/Short Timelock** | `CallExecuted(bytes32 id, uint256 index, address target, uint256 value, bytes data)` | Governance action executed — verify expected outcome |
| **Long/Short Timelock** | `Cancelled(bytes32 id)` | Scheduled action cancelled — may indicate contested governance |
| **Long/Short Timelock** | `MinDelayChange(uint256 oldDuration, uint256 newDuration)` | Timelock delay changed — reduction is critical |
| **InfiniFiCore** | `RoleGranted` / `RoleRevoked` / `RoleAdminChanged` | Any change to minters, burners, `GOVERNOR`, `PROTOCOL_PARAMETERS`, `OUTLAND_*`, `LOCKED_TOKEN_MANAGER` or `GOVERNANCE_TOKEN_*` is critical; operational-role changes are high |
| **Gateway / YieldSharing / PortalHub proxies** | `Upgraded(address implementation)` | Implementation change; must match a Long Timelock execution |
| **Team Multisig** | `AddedOwner` / `RemovedOwner` / `ChangedThreshold` | Signer-set or threshold change |
| **FarmRegistry** | `FarmsAdded(uint256,uint256,address[])` / `FarmsRemoved(uint256,uint256,address[])` | Backing set changed; verify source, dependencies and graph |
| **Accounting** | `OracleSet` / `PriceSet` | Asset oracle or price changed |
| **RWAEscrowRateManager** | `RateUpdated(uint256,address,uint256)` / `KeeperSet(uint256,address)` | Accrual rate or keeper changed for an RWA escrow |
| **Pendle PT-reUSD farm** | `MaturityPTDiscountUpdated(uint256,uint256)` | Valuation discount for 14.2% of TVL changed |

### Non-Timelocked Events — Immediate Alert

These events bypass the timelock and can be triggered directly by the multisig or individual role holders.

| Contract | Event | Triggered By | Significance |
|----------|-------|-------------|-------------|
| **Any CoreControlled** | `Paused(address account)` | 8 PAUSE-role holders (multisig + Long Timelock + EmergencyWithdrawal + MaturedFarmCleaner + 4 individual EOAs) | Emergency pause — no multisig or timelock required when triggered by an EOA pauser |
| **Any CoreControlled** | `Unpaused(address account)` | Multisig (UNPAUSE, no timelock) | System resumed |
| **EmergencyWithdrawal** | `EmergencyWithdraw(uint256 timestamp, address farm, uint256 amount)` | Multisig (no timelock) | Emergency fund extraction from farm |
| **RWA escrows (all seven)** | `TotalAssetsUpdated(uint256,address,uint256,uint256)` | Parameter authority via `governanceUpdateTotalAssets`, or keeper accrual | Book-value override; alert when a change exceeds the configured accrual for the elapsed time |
| **RWA escrows (all seven)** | `TokensSent` / `TokensWithdrawn` / `CallSuccess` | `MANUAL_REBALANCER` (4/7 Safe, no timelock) via `externalCall`, or farm deposit/withdraw | Cash or token movement out of an RWA escrow. A `CallSuccess` whose target is mGLO, mF-ONE, NS2DRP, jsUSDC, USDC, or DAI can be a transfer of the position |
| **GDADF escrow router** | `WhitelistUpdated(uint256,address,bool)` | Escrow admin | External-call target allowlist changed |
| **Midas mGLO / mF-ONE redemption vaults** | New requests from the GDADF or mF-ONE escrow, and `ApproveRequest` / `SafeApproveRequest` / `RejectRequest` | Escrow operators / Midas | Fasanara exit started, settled or rejected; check USDC received against book |
| **INFI GovernanceToken** | `Transfer(from = 0x0)` | INFI TimelockController (90-day delay) | Governance-token mint |

### Protocol Health Events — Immediate Alert

Autonomous events triggered by protocol state, not governance actions.

| Contract | Event | Significance |
|----------|-------|-------------|
| **ORACLE_IUSD** | `PriceSet(uint256 timestamp, uint256 price)` | iUSD price changed — price below 1.0 = de-peg (loss socialization to iUSD holders) |
| **LockingController** | `LossesApplied(uint256 timestamp, uint256 amount)` | First-loss tranche consuming — liUSD holders taking losses |
| **siUSD** | `VaultLoss(uint256 timestamp, uint256 epoch, uint256 assets)` | Losses cascading past first-loss tranche to siUSD holders |
| **UnwindingModule** | `CriticalLoss(uint256 timestamp, uint256 amount)` | Loss applied to unwinding liUSD positions exceeds the module's `totalReceiptTokens` (loss capped; unwinding positions fully slashed) |

### Key State to Poll

- **TVL**: `Accounting.totalAssetsValue()`, cross-checked against DefiLlama.
- **Instant-exit capacity**: sum `liquidity()` across the LIQUID farms (`FarmRegistry.getTypeFarms(1)`), currently $6.19M. `Accounting.totalAssetsValueOf(1)` ($8.19M) is the bucket's book value and includes the RockawayX farm, which reports zero liquidity. `totalAssetsValueOf(0)` is controller float and sits near zero by design. Compare capacity with liquid capital (below) and TVL.
- **Queue state**: `RedeemController.queueLength()`, `totalEnqueuedRedemptions()`, `totalPendingClaims()`. Any non-zero value signals a material change from the observed no-queue record.
- **Notice-period concentration**: per-farm `assets()` and `duration()` where available; use `maturity() - block.timestamp` for FxSaveFarm and `maturityOffset()` for OutlandFarm. Track 7 / 28 / 56-day notice exposure.
- **Escrow accounting**: poll `lastUpdatedAt()`, `totalAssets()`, `liquidity()` and USDC balance on the seven funded escrows listed in Appendix A, plus `RWAEscrowRateManager.rates(escrow)`. A timestamp older than 48 hours indicates an accrual/keeper outage; a fresh timestamp does **not** prove reserves. Reconcile new documents in the [InfiniFi documents repository](https://github.com/InfiniFi-Labs/documents) to book value monthly.
- **Tokenized RWA reconciliation**: daily, value `mGLO.balanceOf(GDADF escrow)` at `MGloDataFeed.getDataInBase18()`, `mF-ONE.balanceOf(mF-ONE escrow)` at the mF-ONE feed, and `NS2DRP.balanceOf(New Silver 2 Senior escrow)` at the Tinlake assessor's `calcSeniorTokenPrice()`. Compare each with its escrow `totalAssets()`. Alert if the GDADF gap exceeds 5% (currently 3.2%), if either of the others diverges by more than 2%, or if a feed's `aggregator()` changes. Track new Midas redemption requests from both Fasanara escrows.

- **First-loss coverage**: poll `LockingController.totalBalance()`, its iUSD balance and the UnwindingModule iUSD balance daily. Compare the $13.79M notional with the largest positions (GDADF $13.91M, New Silver 2 Senior $10.28M, Pendle $9.13M), Fasanara's combined $21.58M, New Silver's combined $15.57M and the $42.21M RWA book. Alert if a second position exceeds the buffer, or if coverage falls below 50% of Fasanara or 30% of the RWA book. Values in unwind may leave the loss buffer as exits complete.
- **Liquid-capital coverage**: daily, divide reported LIQUID-farm `liquidity()` by iUSD supply less LockingController and UnwindingModule balances (currently 12.3%); alert below 10%.
- **Portal mint path**: monitor PortalHub `AssetsUpdateReceived`, `MessageQueued`, `MessageProcessed`, connector changes and upgrades, and each OutlandVault's `PortalUpdate` event. Alert if `portalAssetsReport()`'s timestamp is older than 48 hours for either vault, or if either Outland vault-share oracle's `price()` changes from 1.0e18; poll both OutlandVault `portalAssetsReport()` values and token balances hourly. Compare Base's live accounting and supplies with the last mirrored L1 report. Alert on an unexplained mint or report divergence, `bridgePaused()` changes, or Monad L1/remote divergence. The Monad L1 book is $4,340,206.75 at this snapshot and reconciles to Monad AccountingL2 ($4,341,079.12); re-verify remote state before further increases.
- **Pendle maturity**: poll the Pendle farm's `assets()`, `liquidity()`, `maturity()` and PT balance daily, and track the December 10, 2026 maturity, the PT→reUSD→USDC unwind and reUSD redemption terms.
- **Governance token**: alert on any INFI mint, role change for `GOVERNANCE_TOKEN_*` or `LOCKED_TOKEN_MANAGER`, deposits into the INFI LockingController, or any change to Gateway's `lockingController` address.
- **Controls and liquidity**: poll both timelock delays, all six minters and their admins daily; alert immediately on changes. Treat LIQUID-bucket book value as a ceiling and cross-check per-farm `liquidity()` and `paused()` hourly. Cap and Spark report full liquidity at the snapshot and RockawayX reports none; this is not a guarantee against future underlying pauses or utilization changes.

## Risk Summary

### Key Strengths

- Multiple established audits, formal verification, ongoing reviews and an active bounty; current implementation-specific coverage remains TODO.
- 4-of-7 Safe with seven EOA owners from the July 29 set, renounced Core default admin, 7-day upgrades and 24-hour parameter delay.
- $6.19M reported instant liquidity; 1,848 redemptions worth $92.15M since block 25,638,820 with no queue events.
- First-loss buffer ($13.79M) exceeds every single position except GDADF, which it covers 99.1%.
- $29.21M (45.5% of TVL) of the RWA book is held as onchain tokens (mGLO, mF-ONE, NS2DRP) whose published prices reconcile to within 3.2% of book.
- Registered farm book values reconcile exactly to Accounting; asset/share conversions and cross-chain report age are observable.

### Key Risks

- **RWA backing only partly reconciled:** $42.21M (65.8%) consists of keeper-accrued balances. GDADF's book is $0.45M (3.2%) above its Midas-priced mGLO holding. New Silver junior, FalconX and JetStream ($10.36M, 16.1%) have no position-level statement, and Genesis's last position report is from August 31.
- **Untimelocked RWA transfer:** the 4-of-7 Safe can `externalCall` whitelisted position tokens (mGLO, mF-ONE, NS2DRP, jsUSDC) out of the router escrows, and can forward the $6.19M liquid buffer to the New Silver, Genesis, and FalconX receiver EOAs.
- **Issuer concentration:** Fasanara holds 33.6% and New Silver 24.3%; the $13.79M first-loss notional covers 63.9% and 88.5% of them and 32.7% of the RWA book.
- **Native mint bridge path:** two OutlandVaults can mint iUSD using CCIP-sourced reports processed by an operational keeper. Current small remote allocations do not bound potential dilution.
- **Liquidity mismatch:** 87.2% of assets have operational/notice-period exits; the $6.19M reported buffer covers 12.3% of $50.39M liquid capital, and secondary-market depth is negligible at allocator sizes.
- **Pendle maturity:** 14.2% depends on Pendle PT-reUSD and Re Protocol until the December 10, 2026 maturity and the subsequent reUSD → USDC unwind.
- **TVL volatility:** current TVL is 66.3% below the January peak; recent daily moves include +27.7% on October 8→9 and -9.4% on November 27→28.
- **Evidence gaps:** GDADF book-to-mGLO reconciliation, New Silver junior, FalconX and JetStream position statements, a December 3 refresh of the September 23 reUSD assessment, legal rights, deployed upgrade audit scope, and the Monad August USDC V2 vault's underlying allocations.

### Critical Risks

**Partial reserve reconciliation:** onchain accounting does not by itself verify reserve value for the RWA book. GDADF, mF-ONE and New Silver 2 Senior are now held as onchain tokens priced by their issuers or pool. GDADF's escrow book is still **$0.45M (3.2%) above** its Midas-priced mGLO holding. Genesis's latest position report is August 31, New Silver junior has fund-level updates only, and FalconX and JetStream have none. Obtain an InfiniFi reconciliation of the GDADF gap and position-level holding/custody evidence for New Silver junior, FalconX and JetStream by **January 14, 2027**, and review the legal claims. If that evidence is not produced by then, apply the unverifiable-reserves gate.

## Risk Score Assessment

### Critical Risk Gates

- [x] **Unverified contract source — PASSED:** assessed siUSD, all registered Ethereum farms, six Ethereum minters and the three material proxy implementations have verified source. Monad PortalOutpost, AccountingL2, connector and funded farms are also source-verified.
- [x] **No audit — PASSED:** reputable base-protocol audits exist; deployed Gateway V4/PortalHub/OutlandVault upgrade coverage is TODO.
- [x] **Unverifiable reserves — PASSED (conditional, deadline January 14, 2027):** 65.8% of the current book is keeper-accrued RWA value. GDADF (21.7%), New Silver 2 Senior (16.0%) and mF-ONE (7.8%) are onchain token holdings with published prices; GDADF's book exceeds its price-based value by $0.45M (3.2%), and the other two reconcile within 0.1%. Genesis (4.1%) has an August InfiniFi-prepared position report. New Silver junior (8.2%) has fund-level updates only, and FalconX (3.2%) and JetStream (4.7%) have no statement. This is periodic and largely onchain evidence with material gaps, scored as Collateralization 4.0 and Provability 3.5 rather than the gate. If the GDADF reconciliation and position-level evidence for New Silver junior, FalconX and JetStream are not produced by January 14, 2027, the gate applies (5.00, GATED). See Provability and Appendix A.
- [x] **Total centralization — PASSED:** 4-of-7 Safe and dual timelocks, with operational roles separately identified.

All gates pass; proceed to category scoring. Apply the reserves gate if current reserve evidence is not obtained by January 14, 2027.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Audits — 2.0:** established Spearbit/Cantina and Certora work, public competition and active bounty. **History — 2.0:** approximately 18 months live (score 2: 1–2 years), with TVL above the $50M score-2 scale criterion on 312 of the last 365 daily observations and at $64.18M now. No exploit or realized loss is recorded. Upgrade-specific audit scope remains unresolved.

**Score: 2.0/5** — (2.0 + 2.0) / 2.

#### Category 2: Centralization & Control Risks (Weight: 30%)

- **Governance — 3.0:** proxy upgrades, minter grants and `MANUAL_REBALANCER` grants require the 4-of-7 Safe plus the 7-day Long Timelock. Parameter, oracle, farm-registry and escrow-whitelist changes require the Safe plus the 24-hour Short Timelock. EOA roles are pause, execution of an already-delayed proposal, and keeper calls. The binding path is the role the Safe already holds: `externalCall` can transfer whitelisted RWA tokens with no further delay, and `batchMovement` can forward liquid USDC to receiver EOAs. Governance is 3.0 because that holder is a 4-of-7 Safe, whitelist edits and new grants of the role still take a timelock, and no EOA holds `MANUAL_REBALANCER`. Emergency withdrawal only sends `liquidity()` to MintController. The INFI governance-token roles, now behind a 90-day INFI timelock (burning also by a 2-of-3 Safe that shares one owner with the team Safe), have no path to iUSD backing and are not scored here.
- **Programmability — 3.5:** redemption mechanics and loss ordering execute onchain; 65.8% of book value relies on configured RWA accrual and governance overrides, although 45.5% of TVL can now be cross-checked against onchain token prices. Cross-chain reports additionally require CCIP authentication and keeper processing, with native minting based on reported remote supply/assets.
- **Dependencies — 4.0:** Fasanara 33.6% (via Midas mGLO and mF-ONE), New Silver 24.3% (partly via Centrifuge Tinlake), FalconX and JetStream offchain credit, Pendle PT-reUSD/Re Protocol 14.2%, Monad August USDC V2/Aave (6.8%), two liquid venues plus RockawayX, and a native mint bridge path. Disclosure of counterparty names improves attribution but does not establish reserve quality.

**Score: 3.50/5** — (3.0 + 3.5 + 4.0) / 3 = 3.50.

#### Category 3: Funds Management (Weight: 30%)

- **Collateralization — 4.0:** book backing is 100.0007%, but 65.8% is offchain or tokenized RWA value. Where a price exists, it is an issuer or pool NAV, not an independent attestation. GDADF's book is 3.2% above Midas's mGLO price, mF-ONE is 0.07% above its Midas feed, and NS2DRP is 0.028% below the Tinlake assessor. Genesis was 1.5% above the August administrator-derived balance. New Silver junior, FalconX and JetStream ($10.36M, 16.1%) have no position-level reporting (opaque or infrequent reporting).
- **Provability — 3.5:** hybrid onchain/offchain. Cap and Spark (9.6% of TVL) are onchain liquid positions. The Pendle PT balance and price (14.2%) are onchain; reUSD's backing is the September 23 [reUSD assessment](re-reusd.md) (3.45), not a December 3 re-verification. RockawayX (3.1%) is onchain USDC supplied to Morpho Blue, about 88% of it against that same PT-reUSD. Monad August USDC V2 (about 6.1%) still has no underlying allocation breakout. GDADF, mF-ONE and New Silver 2 Senior (45.5%) are onchain token holdings priced by issuer or pool NAVs. Genesis has a monthly position report through August, New Silver junior has fund-level updates, and FalconX and JetStream (7.9%) have none, so the score sits between 3 and 4.

**Score: 3.75/5** — (4.0 + 3.5) / 2.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 3.0/5** — $6.19M reported immediate liquidity across Cap and Spark and an observed no-queue redemption record, including $40.26M redeemed since October 19, support functional exits above the $5M instant-redemption level. The buffer covers 12.3% of liquid capital (siUSD-held plus unlocked iUSD). However, 87.2% of assets depend on non-instant exits, the RockawayX, Base and Monad August vaults report zero withdrawable liquidity, and no substantial secondary-market exit is established. Notice horizons do not guarantee cash. Reserve evidence is scored under Funds Management.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.5/5** — established contributors, disclosed funding, useful technical docs and contracted monitoring; the public security page's Safe and timelock description matches the onchain state. Current reserve evidence, legal enforceability, a public incident-response plan and deployment-specific upgrade review scope remain incomplete.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|---|---:|---:|---:|
| Audits & Historical | 2.00 | 20% | 0.400 |
| Centralization & Control | 3.50 | 30% | 1.050 |
| Funds Management | 3.75 | 30% | 1.125 |
| Liquidity Risk | 3.00 | 15% | 0.450 |
| Operational Risk | 2.50 | 5% | 0.125 |
| **Final Score (rounded down)** | | | **3.15/5.0** |

### Risk Tier

**Final Risk Tier: MEDIUM RISK**

Approved with enhanced monitoring. Reserve evidence for the RWA book is only partly reconciled; failure to explain the GDADF gap and evidence the New Silver junior, FalconX and JetStream positions by January 14, 2027 triggers the unverifiable-reserves gate.

## Reassessment Triggers

- **Time-based:** reassess within 30 days (January 2, 2027), immediately after the December 10, 2026 Pendle maturity settles, or when current reserve evidence becomes available.
- **Reserve-proof:** request an InfiniFi reconciliation of the GDADF book to its mGLO holding, plus position-level holding, custody and enforceable-claim evidence for New Silver junior, FalconX and JetStream. Reassess immediately if a tokenized-RWA gap widens beyond its monitoring threshold, a Midas redemption is rejected, or a new statement shows a value below book. Apply the unverifiable-reserves gate (score 5.00, GATED) if the evidence is not produced by **January 14, 2027**. A keeper timestamp or API label alone is insufficient.
- **Liquidity:** any nonzero queue/pending claims; reported liquid capacity below 5% of TVL for seven days; underlying liquid-farm pause or withdrawal restriction.
- **TVL:** >30% movement from $64.18M, or another >10% daily withdrawal wave.
- **Concentration / coverage:** Fasanara above 50%, New Silver above 35%, total RWA above 80%, any other issuer above 25%, first-loss coverage below 50% of Fasanara or 30% of RWA exposure, a second position exceeding the first-loss buffer, or reported liquid-capital coverage below 10%.
- **Duration:** a funded farm's notice/exit horizon increases, or significant capital moves from 7-day into 28/56-day positions.
- **Governance / mint:** Safe owner or threshold changes, role-admin changes, new minters, proxy upgrades, timelock-delay reductions, connector/peer/vault changes, or unexplained portal-generated mints. Also INFI minting, INFI use in allocation voting or loss absorption, or a Gateway `lockingController` change.
- **Pendle maturity:** the December 10, 2026 PT-reUSD maturity, a failed or loss-making unwind, or new Pendle/Re Protocol positions.
- **Remote expansion:** Monad book above $6M (about 10% of TVL), any new remote chain, or L1/remote divergence above 1%. At this snapshot the Monad L1 book ($4,340,206.75, 6.8%) reconciles to Monad AccountingL2 ($4,341,079.12), and all three registered Monad farms are source-verified. Material Base growth or persistent unexplained mirror divergence also requires review.
- **Incident / counterparty:** loss events, depeg, oracle failures, counterparty default/restructure, missing cash after an actual redemption notice, or keeper timestamps older than 48 hours.

## Appendix A: Top Farm Exposure Analysis

Thirteen registered farms exceed $100,000 and account for all non-dust TVL, including Monad's $4,340,206.75 Ethereum-ledger book and Base's $309,145.16. Values reconcile to `Accounting.totalAssetsValue()` at the snapshot.

| Position / farm | Implementation | Bucket / notice | Assets | Share |
|---|---|---|---:|---:|
| [`Fasanara GDADF (Midas mGLO)`](https://etherscan.io/address/0x2fa5E6C5549BEdF98A935Cac3BB4337459c74897) | RWAEscrowRouterFarm | MATURITY 28d | $13.91M | 21.7% |
| [`New Silver 2 Senior (NS2DRP)`](https://etherscan.io/address/0x79e1B8e45932A7C802eA3dAb3844e5DEa68d971f) | RWAEscrowRouterFarm | MATURITY 7d | $10.28M | 16.0% |
| [`Pendle PT-reUSD-10DEC2026`](https://etherscan.io/address/0xe9E44C0A68C49aDe51CdA5e027909C5996B5c71a) | PendleV2FarmV3 | MATURITY Dec 10, 2026 | $9.13M | 14.2% |
| [`New Silver`](https://etherscan.io/address/0x277FdF6Dc5c53C5c2828188Da84B9593A50884C1) | RWAEscrowFarm | MATURITY 56d | $5.29M | 8.2% |
| [`Fasanara mF-ONE`](https://etherscan.io/address/0x92954E6BE8776e390eE365641F2a340BB449c368) | RWAEscrowRouterFarm | MATURITY 28d | $5.02M | 7.8% |
| [`Outland Monad`](https://etherscan.io/address/0xA7c1DAEAA5D97e1319B4Ff6Cdf658F5C4582A27E) | OutlandFarm | MATURITY 7d | $4.34M | 6.8% |
| [`Cap stcUSD`](https://etherscan.io/address/0xAc21B22B5aEb11bc32De4ecF59E4538fCa48b694) | CapFarm | LIQUID | $3.49M | 5.4% |
| [`JetStream`](https://etherscan.io/address/0xf29E7a84de6B5efF82eb31A82FfE9CBB97C16639) | RWAEscrowRouterFarm | MATURITY 7d | $3.02M | 4.7% |
| [`Spark sUSDC`](https://etherscan.io/address/0xd880D7C5CaFdbE2AEc281250995abF612235e563) | SparkSUSDCFarm | LIQUID | $2.70M | 4.2% |
| [`Fasanara Genesis`](https://etherscan.io/address/0x9E5efC5F387D8661C1AFB2469B7EeF6972451852) | RWAEscrowFarm | MATURITY 28d | $2.64M | 4.1% |
| [`FalconX Institutional`](https://etherscan.io/address/0xe919C66475f2F30d285c768853E6B5b23ef181Cf) | RWAEscrowFarm | MATURITY 7d | $2.04M | 3.2% |
| [`RockawayX USDC Yield (Morpho V2)`](https://etherscan.io/address/0x149fC03599bE3B8eb9d24cDA01C83C69cF3F1980) | ERC4626Farm | LIQUID (zero reported liquidity) | $2.00M | 3.1% |
| [`Outland Base`](https://etherscan.io/address/0xbD6c2d1C4809a5D8847FbA3a3cf7d6BDf6b6C3bA) | OutlandFarm | MATURITY 7d | $309,145.16 | 0.5% |

### RWA farms: shared rate accounting and concentrated credit

| Farm exposure | Escrow | Receiver | Notice | Book value | Configured annual rate |
|---|---|---|---|---:|---:|
| Fasanara GDADF (mGLO) | [`0x7912Eaff92B2f5Bc64Cdd21C76d79FFC12eA855E`](https://etherscan.io/address/0x7912Eaff92B2f5Bc64Cdd21C76d79FFC12eA855E) | Escrow router itself; permitted external calls | 28d | $13.91M | 6.20% |
| New Silver 2 Senior (NS2DRP) | [`0x6439eb9DADC7977BC1ADC027B10Fb1749AF869A5`](https://etherscan.io/address/0x6439eb9DADC7977BC1ADC027B10Fb1749AF869A5) | Escrow router itself | 7d | $10.28M | 6.77% |
| New Silver | [`0x1532f095F8daa79d22a2475FD50c7109add394bB`](https://etherscan.io/address/0x1532f095F8daa79d22a2475FD50c7109add394bB) | [`0xa03B88D7985E1C6A847Cfb123C786c1d7eA8d211`](https://etherscan.io/address/0xa03B88D7985E1C6A847Cfb123C786c1d7eA8d211) | 56d | $5.29M | 8.62% |
| Fasanara mF-ONE | [`0x88026cd3A7f9Ea4232db0Bc77dAEeeDe3e79C927`](https://etherscan.io/address/0x88026cd3A7f9Ea4232db0Bc77dAEeeDe3e79C927) | Escrow router itself | 28d | $5.02M | 7.00% |
| JetStream (jsUSDC) | [`0x4a17ed3Fb3D8768B2A05Db6F1d1CFAE108c6Be44`](https://etherscan.io/address/0x4a17ed3Fb3D8768B2A05Db6F1d1CFAE108c6Be44) | Escrow router itself | 7d | $3.02M | 9.08% |
| Fasanara Genesis | [`0x868C82b7BAa3675F9Da1404510DB60c1f6A7741A`](https://etherscan.io/address/0x868C82b7BAa3675F9Da1404510DB60c1f6A7741A) | [`0x4831C121879d3DE0E2B181d9d55E9B0724f5D926`](https://etherscan.io/address/0x4831C121879d3DE0E2B181d9d55E9B0724f5D926) | 28d | $2.64M | 7.51% |
| FalconX Institutional | [`0x1B3A2680713Aa1CdAE1403F7D2B1D5E936d9927C`](https://etherscan.io/address/0x1B3A2680713Aa1CdAE1403F7D2B1D5E936d9927C) | [`0xf7583D86D9fB25391Af6e30ad17786572792d83c`](https://etherscan.io/address/0xf7583D86D9fB25391Af6e30ad17786572792d83c) | 7d | $2.04M | 6.05% |

Counterparty attribution is from the [current vault disclosures](https://docs.infinifi.xyz/vaults) and [protocol API](https://eth-api.infinifi.xyz/api/protocol/data), not inferred from receiver addresses. All seven use [`RWAEscrowRateManager`](https://etherscan.io/address/0x11F6FAb3f4D8635880C3e80cbae8AEF8136D4189) and share the December 3 06:02:47 UTC accounting timestamp. All seven report zero or dust liquidity: $0.91 (New Silver 2 Senior), $5.00 (JetStream) and $0.15 (mF-ONE) of escrow USDC. `harvest` grows or reduces book assets at the configured rate, and `governanceUpdateTotalAssets` can override them. This creates a common valuation dependency over $42.21M.

New Silver 2 Senior bought NS2DRP from the Tinlake [senior tranche](https://etherscan.io/address/0x3f06db6334435ff4150e14ad69f6280bf8e8da64) with DAI on October 23 and 26 ([transaction](https://etherscan.io/tx/0xc9be590e363eb4f5726d243ebb65cb58c866963b7138150b38ee834a67d9fdcc), [transaction](https://etherscan.io/tx/0x619e3cb1b3230074d339dea22d7cf61501d904b93a2d6462ef34c23ccb711cc8)), raising its book from $3.20M to $10.28M. The mF-ONE escrow deposited 5,000,000 USDC into Midas's [mF-ONE deposit vault](https://etherscan.io/address/0x41438435c20b1c2f1fca702d387889f346a0c3de) on November 11 ([transaction](https://etherscan.io/tx/0x89f962922f32cf98afe81e30219bf7a85d18dd37ee4ac7d9fb59d99e724eff47)) and received 4,397,572.88 mF-ONE. JetStream was first funded through a since-replaced [RWAEscrowFarm](https://etherscan.io/address/0x7e5d09f20267e4d319377f08f5e722200e47c4c7) (escrow [`0x404AD869eb0B2E0A2869F708E805B5c628A37011`](https://etherscan.io/address/0x404AD869eb0B2E0A2869F708E805B5c628A37011)). That farm sent 1,000,000 and 2,000,000 USDC on November 4 directly to the receiver EOA [`0xff44bceaC57031DF35BA3cD5DFa90a72c1DB9d5d`](https://etherscan.io/address/0xff44bceaC57031DF35BA3cD5DFa90a72c1DB9d5d) ([transaction](https://etherscan.io/tx/0x3826d09f7e5713fe9dda4b8525918c01e2fd9c5409100daa33e3ebdf8c287396), [transaction](https://etherscan.io/tx/0xde3ee9697f0bdcc2f12c0d902e9c506bc0aa281333465daf1f7d5f9702369a71)). On November 6, a Short Timelock execution ([transaction](https://etherscan.io/tx/0x662f3ab59e005971fa36ae13709981522c504824d8b3bc3606d1084ae2fb1fb8)) zeroed that escrow's book, carried the $3,000,004.94 book to the current router escrow, and registered the current farm. On November 9 the receiver EOA sent the USDC to a [LayerZero multicall contract](https://etherscan.io/address/0xacddac6c77318b615f7f6fb9bb67c6833e9c05f1) ([transaction](https://etherscan.io/tx/0x0154ab571b21ea1f9802ac2beb3b060fc8a2b358d867be89b8a5080317d3b8ea)), which moves it off Ethereum. On November 16 the same EOA received newly minted [jsUSDC](https://etherscan.io/address/0x58ff64966a89d62ffaa1b58876dd91a8ee307740) and forwarded 3,002,777.28 to the escrow ([transaction](https://etherscan.io/tx/0xf0512f4b9c587c831633bef208287993829166ddf70ec89fae74413623ff3abf)). jsUSDC is a verified `BridgeToken` proxy with 12 decimals and no ERC-4626 price. The destination chain, custody of the capital, the jsUSDC minter's controls and the redemption terms are **TODO**.

GDADF is described by the issuer as asset-backed receivables/private credit, rather than the Genesis digital-asset arbitrage strategy. Per InfiniFi's [September 29 notice](https://github.com/InfiniFi-Labs/documents/blob/master/fasanara/gdadf-nav/GDADF%20September%202026%20Notice.pdf), InfiniFi, Midas and Fasanara converted the mGLOBAL holding into mGLO, whose primary backing is GDADF plus a liquid reserve. Onchain, the GDADF escrow router sent 20,627,291.44 [mGLOBAL](https://etherscan.io/address/0x7433806912Eae67919e66aea853d46Fa0aef98A8) to the [mGLOBAL redemption vault](https://etherscan.io/address/0x1e0fd66753198c7b8ba64edee8d41d8628bf20d7) ([transaction](https://etherscan.io/tx/0x792702f6dabf2a47e6df524c6f295a9725659e840dce62e511137861055c8aa6)) and received 19,500,884.82 [mGLO](https://etherscan.io/address/0x1dd91a111606382b77a917633ed90feaf25e0f76) ([transaction](https://etherscan.io/tx/0xcea65cc73a0b3750844b978460f7c6e1e6db294a3f3113e5852c8012a071e9a1)). On September 30 it submitted 7,457,000.29 mGLO to the [mGLO redemption vault](https://etherscan.io/address/0x55f3ab43e49ffb6b1fff5e2b310c21278bdaf0f5) for USDC ([transaction](https://etherscan.io/tx/0x2275482b7a1902ba249b62cecd1e1d4eee8404a6f110f1216cf55a46923faed1)), at a recorded rate of 0.93536271.

On October 23, request #1 (`redeemRequests(1)` status 1) was paid. The escrow received 7,541,803.39 USDC from EOA [`0x27c41c320066e92688799b3cd0014992da7f2f0c`](https://etherscan.io/address/0x27c41c320066e92688799b3cd0014992da7f2f0c) ([transaction](https://etherscan.io/tx/0x0ff9352175959f41d3939423e5f61febd70fa51ab41871c35844b984e29aa403)), or 1.0114 USDC per redeemed mGLO. The same day it received another 1,462,203.17 mGLO through a [Disperse](https://etherscan.io/address/0xd15fe25ed0dba12fe05e7029c88b10c25e8880e3) transfer ([transaction](https://etherscan.io/tx/0x55acd7212aea629b89bd0c7a92e8f068137de195f3922da083061d8583cbe498)). On October 26 the router returned the 7,541,803.39 USDC to its farm ([transaction](https://etherscan.io/tx/0x2040385b1b9aa8603f419bc7355a0498321fbbeb32a9d85c464ae45f9acb2d7f)), reducing the book. The escrow now holds **13,506,087.70 mGLO**. The [mGLO data feed](https://etherscan.io/address/0x98bd3a24d3998EF96b12d896045EaCA7955Ea963#code) reads **0.99685639**, valuing the holding at **$13,463,629.82**, against an escrow book of **$13,914,080.66**: a gap of **$450,450.83 (3.2%)**, down from $2.1M–$2.5M on October 19. The extra mGLO and above-feed redemption proceeds narrowed the gap, but no public document explains them. **TODO:** InfiniFi reconciliation of the remaining gap and the October 23 transfers. At the snapshot, `WhitelistUpdated` logs leave these router targets enabled. GDADF: USDC, [mGLO](https://etherscan.io/address/0x1dd91a111606382b77a917633ed90feaf25e0f76), [mGLOBAL](https://etherscan.io/address/0x7433806912Eae67919e66aea853d46Fa0aef98A8), the mGLO and mGLOBAL redemption vaults, and the [mGLO](https://etherscan.io/address/0xe6522c0b034eb725bb03d5cf957abec1d2566e91) and [mGLOBAL](https://etherscan.io/address/0xce29c36c6d4556f2d01d79414c1354b968dddef1) deposit vaults. New Silver 2 Senior: USDC, [DAI](https://etherscan.io/address/0x6b175474e89094c44da98b954eedeac495271d0f), [NS2DRP](https://etherscan.io/address/0xe4c72b4de5b0f9accea880ad0b1f944f85a9daa0), the Tinlake [Operator](https://etherscan.io/address/0x230f2e19d6c2dc0c441c2150d4dd9d67b563a60c), and [DssLitePsm](https://etherscan.io/address/0xf6e72db5454dd049d0788e411b06cfaf16853042). mF-ONE: USDC, [mF-ONE](https://etherscan.io/address/0x238a700ed6165261cf8b2e544ba797bc11e466ba), its [deposit vault](https://etherscan.io/address/0x41438435c20b1c2f1fca702d387889f346a0c3de), and its [redemption vault](https://etherscan.io/address/0x44b0440e35c596e858cea433d0d82f5a985fd19c). JetStream: USDC and [jsUSDC](https://etherscan.io/address/0x58ff64966a89d62ffaa1b58876dd91a8ee307740). The [September GDADF factsheet](https://github.com/InfiniFi-Labs/documents/blob/master/fasanara/gdadf-nav/GDADF%20September%202026%20Factsheet.pdf) reports fund-level data, not InfiniFi's holding. New Silver junior has fund-level updates only, and FalconX has no reserve/holding statement; identifying their names does not prove their ability to return cash.

### Pendle PT-reUSD: fixed-maturity position

The verified [PendleV2FarmV3](https://etherscan.io/address/0xe9E44C0A68C49aDe51CdA5e027909C5996B5c71a#code) was registered after October 3. It holds **9,153,522.015858 [PT-reUSD-10DEC2026](https://etherscan.io/address/0xeCfaFdC7741323a945A163ed068B5a3C43483957)** in Pendle market [`0x13285bCbc27F92b47B4EDB99D744C07B48C977c0`](https://etherscan.io/address/0x13285bCbc27F92b47B4EDB99D744C07B48C977c0), and `assets()` is $9,131,982.66, seven days before maturity. `liquidity()` is zero and `maturity()` is December 10, 2026 00:00 UTC. The underlying [reUSD](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72) is named "Re Protocol Deposit Token". The verified source interpolates PT yield linearly to maturity, applies a governance-set `maturityPTDiscount` of 0.9995, and uses Pendle routing and CoW settlement with `maxSlippage = 0.997e18`. Principal depends on reUSD value at maturity and on converting reUSD back to USDC. The existing [reUSD assessment](re-reusd.md) (September 23, 2026, **3.45 Medium**) is the backing reference: the share price is written by a Chainlink Functions `NAVConsumer`, protocol redemption requires KYC, and instant redemption pays only from the redemption vault (about $9.09M as of September 7), with a larger custodian balance that does not fund redemptions by itself. That assessment was not repeated at the December 3 snapshot.

### Liquid farms and remote positions

Cap [`0xAc21B22B5aEb11bc32De4ecF59E4538fCa48b694`](https://etherscan.io/address/0xAc21B22B5aEb11bc32De4ecF59E4538fCa48b694) and Spark [`0xd880D7C5CaFdbE2AEc281250995abF612235e563`](https://etherscan.io/address/0xd880D7C5CaFdbE2AEc281250995abF612235e563) jointly report $6.19M assets/liquidity. Their sources trace Cap's stcUSD→cUSD unwind and Spark's sUSDC→Sky/USDC route; any underlying pause or liquidity shortfall can reduce atomic redemption capacity. Cap supplies about 56% of the buffer. The Aave V3 farm [`0xbFd5FC8DecA3C6128bfCE0FE46c25616811c3580`](https://etherscan.io/address/0xbFd5FC8DecA3C6128bfCE0FE46c25616811c3580) is registered but empty. The new LIQUID [ERC4626Farm](https://etherscan.io/address/0x149fC03599bE3B8eb9d24cDA01C83C69cF3F1980#code) holds $2,000,050.74 in RockawayX's Morpho [VaultV2 "RockawayX USDC Yield"](https://etherscan.io/address/0xE0181090c22579B6A217f1522cbf8c9f1F0C1965) ($33,029,244 `totalAssets`, 6.06% of the vault). Vault V2 `maxWithdraw` always returns zero, so the farm's `liquidity()` is zero and the redemption hook excludes the position. The sole adapter, [`MorphoMarketV1AdapterV2`](https://etherscan.io/address/0xCe0B17E6e94c9068B760557BA11A7bB1943F5674), supplies USDC to seven Morpho Blue markets. About **$29.19M (88.4%)** is collateralized by the same [PT-reUSD-10DEC2026](https://etherscan.io/address/0xeCfaFdC7741323a945A163ed068B5a3C43483957) InfiniFi holds directly (LLTV 91.5%, market utilization 85.7%, about $18.67M unborrowed). The rest is PT-fxSAVE $2.00M, PST $0.78M, mF-ONE $0.56M, and PT-siUSD $0.50M. InfiniFi's $2.00M share is therefore about **$1.77M** of PT-reUSD borrower exposure, on top of the direct $9.13M PT. Owner and curator are the same 4-of-8 Safe [`0xbBacDCFB9691DFA1066aB29edfcc4A73f6DEf918`](https://etherscan.io/address/0xbBacDCFB9691DFA1066aB29edfcc4A73f6DEf918). Adding an adapter or raising a cap takes 3 days (`259,200` seconds). `setIsAllocator` has no timelock. Four EOA allocators can move funds among the markets that already have caps: [`0xBDa66C6704d1170Ce3479a9a53465fAA2482f9e5`](https://etherscan.io/address/0xBDa66C6704d1170Ce3479a9a53465fAA2482f9e5), [`0x1CDa83fE97a2e0A8F94a9cF32Da947C23b72ba02`](https://etherscan.io/address/0x1CDa83fE97a2e0A8F94a9cF32Da947C23b72ba02), [`0xac851FcdA514c09E36323124Ec5Dd8181f923A49`](https://etherscan.io/address/0xac851FcdA514c09E36323124Ec5Dd8181f923A49) (also a Safe owner), and [`0xDF758F044e3761aD52E1B96E1A468f03f565334b`](https://etherscan.io/address/0xDF758F044e3761aD52E1B96E1A468f03f565334b). The performance fee is 5% and the management fee is zero. PT-reUSD backing is the [reUSD assessment](re-reusd.md) cited above.

Base Accounting reports a $305,153.47 remote asset book at the synchronized Base snapshot, compared with the earlier $309,145.16 L1 mirror. The vault's zero `maxWithdraw` limits immediate recovery. Monad's $4,340,206.74 L1 mirror reconciles to $4,341,079.12 in Monad AccountingL2: $407,252.24 in a Monad Aave V3 USDC market (full liquidity) and $3,933,826.88 in August USDC V2 (zero `maxWithdraw`). Both mainnet vaults remain material graph nodes because they have mint authority; current position size is not a mint cap.

## Appendix B: Contract Architecture

```text
USDC / enabled assets → Gateway V4 → MintController (AfterMintHookPriority) → iUSD
                                              ↓ stake
                                           siUSD
liUSD / LockingController → first-loss → siUSD losses → iUSD price losses

iUSD backing → FarmRegistry / Accounting
               ├─ Liquid: Cap + Spark (+ RockawayX, zero reported liquidity)
               │        └─ BeforeRedeemHookPriority → USDC exit
               ├─ RWA: GDADF (Midas mGLO) + mF-ONE + Genesis + New Silver ×2 (senior NS2DRP)
               │        + FalconX + JetStream (jsUSDC)
               │        └─ one configured-rate manager → reported book values
               ├─ Pendle PT-reUSD → maturity Dec 10, 2026
               └─ Outland Base / Monad → remote asset and supply reports

CCIP connector → PortalHub queued payload → OUTLAND_KEEPER processing
                                         → OutlandVault → native iUSD mint/burn
CCTP → underlying USDC transport on the Monad route
LayerZero OFT adapters → escrow existing iUSD/siUSD (no native mint role)

4/7 Safe → Long Timelock (7d): minter grants / proxy upgrades / hooks
         → Short Timelock (24h): parameters / oracles / farm registry / connector configuration
         → direct: pause / rebalance / externalCall on whitelisted escrow tokens
```

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [February 4, 2026](https://github.com/yearn/risk-score/pull/22) | 2.3 | Initial assessment |
| [May 18, 2026](https://github.com/yearn/risk-score/pull/192) | 3.2 | Reassessment — Liquidity 2.0→4.0: iUSD redemption queue-only pending maturity wave |
| [July 4, 2026](https://github.com/yearn/risk-score/pull/288) | 3.4 | Reassessment — offchain concentration up, TVL down |
| [July 29, 2026](https://github.com/yearn/risk-score/pull/357) | 3.19 | Reassessment — offchain exposure restated to 84.4% with a fourth RWA escrow; farm-bucket semantics corrected (`FarmTypes.LIQUID` = bucket 1): instant-exit capacity is $5.45M and the redemption queue has never been used (Liquidity 4.0→3.0) |
| [December 3, 2026](https://github.com/yearn/risk-score/pull/510) | 3.15 | Reassessment at the December 3 snapshot: TVL $64.18M and an RWA book of 65.8%, with GDADF, mF-ONE and New Silver 2 Senior held as onchain tokens. Governance 3.2→3.0 (parameter timelock 1h→24h; the 4/7 Safe can transfer whitelisted RWA tokens with no further delay); Programmability 3.0→3.5; Collateralization 4.5→4.0. Audits & Historical held at 2.0; reported instant liquidity $6.19M; Safe 4/8→4/7. |
