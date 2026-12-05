# Protocol Risk Assessment: Centrifuge JAAA

- **Assessment Date:** May 28, 2026 (Updated: October 26, 2026)
- **Snapshot:** Ethereum block [26,278,888](https://etherscan.io/block/26278888) (`0xa4a9b9339429290f5b143400997751c1641655c86b490e13ef495151e7f0c127`, 2026-10-26 19:14:35 UTC) unless otherwise stated
- **Token:** JAAA (Janus Henderson Anemoy AAA CLO Fund Token)
- **Chain:** Ethereum
- **Token Address:** [`0x5a0F93D040De44e78F251b03c43be9CF317Dcf64`](https://etherscan.io/address/0x5a0F93D040De44e78F251b03c43be9CF317Dcf64)
- **Final Score: 2.70/5.0**

## Overview + Links

JAAA is the tokenized form of the **Janus Henderson Anemoy AAA CLO Fund** — a regulated BVI Professional Fund that holds a portfolio of **AAA-rated, floating-rate Collateralized Loan Obligation (CLO) tranches**. The strategy is managed by **Anemoy Capital SPC Limited** (manager / issuer of record) and sub-advised by **Janus Henderson** ([Anemoy fund page](https://www.anemoy.io/funds/jaaa)), drawing on the same portfolio team that runs Janus Henderson's ~$21B AAA CLO ETF.

The fund is brought onchain via **Centrifuge V3** (the protocol's Hub-and-Spoke EVM stack). The deployment under assessment is the **transfer-restricted** share class JAAA, deployed on Ethereum (poolId `281474976710663`). Investor flow is asynchronous (ERC-7540 style): an investor submits a deposit request through the `AsyncVault`, Anemoy/Centrifuge processes subscriptions daily, and the investor claims share tokens. Redemption mirrors this in reverse, settled in stablecoins. JAAA is the **accumulating** version (NAV grows over time; no distributions).

> **Note — Centrifuge JAAA ≠ NYSE JAAA.** The Janus Henderson "JAAA" ticker on NYSE Arca is a separate **US-listed ETF** (open-end 40-Act fund, ~$21B AUM). Centrifuge JAAA is the **BVI Professional Fund** issued by Anemoy Capital SPC Limited (non-US Professional Investors only, KYC-gated). The two share a **sub-advisor and investment mandate** (the same Janus Henderson Global Securitized team, AAA-rated floating-rate CLO tranches) but they are different legal entities holding their own specific tranches. Centrifuge JAAA holds **CLO debt instruments directly** (36 positions in the current metadata), **not** shares of the NYSE JAAA ETF. Daily marks on the two products can legitimately diverge.

Current onchain values:

- **Onchain NAV:** ~1.053739 USDC per JAAA from `AsyncRequestManager.convertToAssets()` at the snapshot block. The Hub share price carries a `computedAt` of October 23 at 12:00 UTC. Fordefi published it on October 26. [Onchain update](https://etherscan.io/tx/0x3ac515780b253411fe2519082a81d06251708b1993bf401374db46a49dd74b43)
- **Ethereum token supply:** ~271.88M JAAA from `totalSupply()`. [rwa.xyz](https://app.rwa.xyz/assets/JAAA) reports ~631.99M token supply and ~553.33M circulating across eight networks. The gap includes Ethereum-held balances whose sizes match the Stellar and Solana supplies. A backing relationship is inferred from those matches, not disclosed (see [External Dependencies](#external-dependencies)). It should not be read as additional fund NAV.
- **Total cross-chain JAAA asset value:** **~$582.86M**, −0.73% over 30 days ([rwa.xyz](https://app.rwa.xyz/assets/JAAA), 2026-10-26)
- **Centrifuge protocol TVL (DefiLlama):** no longer tracked. The [Centrifuge Protocol](https://defillama.com/protocol/centrifuge) adapter now uses `module: dummy.js` with TVL 0, and DefiLlama lists Centrifuge's products as RWA assets instead. The last recorded protocol-TVL peak was **~$1.991B** on 2026-04-24. JAAA-level AUM from rwa.xyz is used for scale below.
- **Management fee / expense ratio:** **0.50%** p.a. in the current onchain pool metadata and on [rwa.xyz](https://app.rwa.xyz/assets/JAAA). Third-party service-provider fees (brokerage, custody, banking, administration, audit) apply on top. There are no entry or exit fees, and USDT flows may carry a pass-through USDT/USDC conversion fee. **Performance fee:** 0%. The April 2025 factsheet's 0.40% management-fee figure is treated as superseded.
- **Settlement:** Daily subscriptions and redemptions. Settlement is **T+0 with a 10:00 ET cutoff, or T+1 with a 15:00 ET cutoff**, per the current [pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m). This supersedes the April 2025 factsheet's "usually T+3".
- **Holders (Ethereum + multichain):** 33 onchain holders per rwa.xyz — institutional only
- **Holdings (offchain CLO portfolio):** **36 CLO positions, ~$577.33M market value**, priced 2026-09-22, per the current onchain [JAAA pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m) pointer. One position (Kennedy Lewis CLO 22) is listed without a value. The table caption states that it covers invested assets only and does not reflect total pool NAV. The ~0.9% gap to rwa.xyz's asset value is consistent with that caption and with the different reporting dates. The top three positions are **Ares LXIV CLO (5.2%)**, **Neuberger Berman Loan Advisers CLO 33 (3.9%)** and **Ares Loan Funding II (3.6%)**.
- **APY:** the metadata no longer publishes a target rate. Its APY field is a live 30-day compounded onchain figure (`30dComp365`). **7-day APY:** 4.73% | **30-day APY:** 2.70% ([rwa.xyz](https://app.rwa.xyz/assets/JAAA), 2026-10-26). The 30-day figure is depressed by the small 2026-09-28 → 2026-10-01 NAV dip described under Historical Track Record.
- **Third-party rating:** **Particula AAA**, November 2025 report ([per current onchain pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m))
- **Minimum initial investment:** $500,000 (per onchain pool metadata)

A separate, **freely-transferable** wrapper of the same fund — **deJAAA** ([`0xAAA0008C8CF3A7Dca931adaF04336A5D808C82Cc`](https://etherscan.io/address/0xAAA0008C8CF3A7Dca931adaF04336A5D808C82Cc), poolId `281474976710659`) — exists for permissionless DeFi integrations. deJAAA has a total supply of ~8.86M tokens (18 decimals) and a live vault conversion rate of ~1.052204 USDC/deJAAA. The JAAA metadata also labels an `OnchainPM` contract, [`0x3deac8a895a3bcbdad206e3fb6105bc7a71d94d4`](https://etherscan.io/address/0x3deac8a895a3bcbdad206e3fb6105bc7a71d94d4). Its `poolId()` is the **deJAAA** pool (`281474976710659`), not JAAA. It is a weiroll script executor for Merkle-whitelisted strategist actions (supply/withdraw/swap/bridge), not a pricing contract. It held no JAAA or USDC at the snapshot, is not a JAAA Hub or BalanceSheet manager, and first executed scripts on 2026-10-22. This report focuses on the KYC-gated JAAA primary share class but documents deJAAA where relevant.

**Links:**

- [Centrifuge V3 Documentation](https://docs.centrifuge.io/developer/protocol/overview/)
- [Centrifuge App – JAAA pool](https://app.centrifuge.io/pool/281474976710663/ethereum/0x4880799ee5200fc58da299e965df644fbf46780b)
- [Centrifuge App – deJAAA pool](https://app.centrifuge.io/pool/281474976710659/ethereum/0x4865bc9701fbd1207a7b50e2af442c7daf154c9c)
- [Centrifuge GitHub – protocol](https://github.com/centrifuge/protocol)
- [Audits folder (GitHub)](https://github.com/centrifuge/protocol/tree/main/docs/audits)
- [Anemoy fund page – JAAA](https://www.anemoy.io/funds/jaaa)
- [rwa.xyz – JAAA](https://app.rwa.xyz/assets/JAAA)
- [Centrifuge blog – JAAA launch (Grove $1B)](https://centrifuge.io/blog/centrifuge-janus-henderson-grove-tokenized-aaa-clo-fund)
- [Janus Henderson press release – Anemoy partnership](https://www.janushenderson.com/corporate/press-releases/janus-henderson-to-partner-with-anemoy-and-centrifuge-on-its-first-tokenized-fund/)
- [DefiLlama – Centrifuge](https://defillama.com/protocol/centrifuge)
- [JAAA factsheet (April 2025, IPFS-linked from on-chain pool metadata)](https://gateway.pinata.cloud/ipfs/QmcWwvqnoUkH1bMYktnMdEywmUkUeK3PPex2i763zVNUmm)
- [JAAA pool metadata (IPFS, current HubRegistry pointer, set 2026-10-22)](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m)
- [Centrifuge protocol v3.3.0 release notes (policy layer, BridgeCircuitBreaker)](https://github.com/centrifuge/protocol/releases/tag/v3.3.0)

## Contract Addresses

### JAAA Pool (poolId 281474976710663) — Transfer-restricted

| Contract | Address | Type |
|----------|---------|------|
| JAAA Share Token | [`0x5a0F93D040De44e78F251b03c43be9CF317Dcf64`](https://etherscan.io/address/0x5a0F93D040De44e78F251b03c43be9CF317Dcf64) | `Tranche` ERC-20 (6 decimals, ERC-1404-compatible) |
| AsyncVault | [`0x4880799ee5200fc58da299e965df644fbf46780b`](https://etherscan.io/address/0x4880799ee5200fc58da299e965df644fbf46780b) | ERC-7540 entry/exit |
| Transfer Hook | [`0x3C5E7B28c4fF6F0bc8d9A9587992E96401e680A7`](https://etherscan.io/address/0x3C5E7B28c4fF6F0bc8d9A9587992E96401e680A7) | `FullRestrictions` (allowlist) |
| PoolEscrow (JAAA) | [`0x040170aA9AAa916c2e8135777a31f17C440BA52a`](https://etherscan.io/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a) | Pool-specific escrow |
| Underlying asset | [`0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`](https://etherscan.io/address/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48) | USDC |
| Pool Manager MPC | [`0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec`](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | **Sole current JAAA Hub manager**; Fordefi multiuser MPC with a high approval threshold per Centrifuge's written attestation |
| Former Pool Manager Safe | [`0x742d100011ffbc6e509e39dbcb0334159e86be1e`](https://etherscan.io/address/0x742d100011ffbc6e509e39dbcb0334159e86be1e) | Gnosis Safe, 3-of-8; removed as JAAA manager on 2026-06-19 in [tx `0xe82f…fc7`](https://etherscan.io/tx/0xe82f7d4a7f0616bc3b792444f233e18cb55f1b05a7238d0758ef8871ce8bbfc7) |

### Centrifuge V3 Core (shared)

| Contract | Address | Role |
|----------|---------|------|
| Root | [`0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f`](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) | Protocol-level admin; **48h timelock** (`delay()` = 172800 s) on `executeScheduledRely`; can pause/unpause |
| Spoke | [`0xEC3582fcDc34078a4B7a8c75a5a3AE46f48525aB`](https://etherscan.io/address/0xEC3582fcDc34078a4B7a8c75a5a3AE46f48525aB) | Local share/vault registry on Ethereum |
| Hub (current, V3.1+) | [`0xA4A7Bb3831958463b3FE3E27A6a160F764341953`](https://etherscan.io/address/0xA4A7Bb3831958463b3FE3E27A6a160F764341953) | Canonical Hub per [Centrifuge deployments docs](https://docs.centrifuge.io/developer/protocol/deployments/); the JAAA pool is registered here (confirmed via `HubRegistry.exists()` + `UpdateManager` event at block 24376421) |
| Hub (V3.0, legacy) | [`0x9c8454A506263549f07c80698E276e3622077098`](https://etherscan.io/address/0x9c8454A506263549f07c80698E276e3622077098) | Original V3.0 Hub — still onchain and referenced by `ProtocolGuardian (V3.0).hub()` |
| HubRegistry (current, V3.1+) | [`0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93`](https://etherscan.io/address/0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93) | Authoritative live registry. JAAA currently has **one** manager: Fordefi MPC `0x7bf090b9…02ec`. The former 3-of-8 Safe is `false` in `manager(poolId,address)` after its 2026-06-19 removal. |
| HubRegistry (legacy) | [`0x12044ef361Cc3446Cb7d36541C8411EE4e6f52cb`](https://etherscan.io/address/0x12044ef361Cc3446Cb7d36541C8411EE4e6f52cb) | Original V3.0 HubRegistry — JAAA pool data still exists onchain, but the current Hub does **not** consult this registry. Manager-change monitoring should target the current registry above. |
| AsyncRequestManager | [`0xF48256AbDDf96EcDDc4B3DbD23E8C1921f9761Ae`](https://etherscan.io/address/0xF48256AbDDf96EcDDc4B3DbD23E8C1921f9761Ae) | ERC-7540 deposit/redeem flow + price cache (`priceLastUpdated`, `convertToAssets`) |
| BalanceSheet | [`0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e`](https://etherscan.io/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e) | Double-entry onchain accounting layer (V3.1+) |
| NAVManager (V3.1.x onchain-PM) | [`0x493b6C8ccC7BfD43c5a20C4F2C648701f74E9130`](https://etherscan.io/address/0x493b6C8ccC7BfD43c5a20C4F2C648701f74E9130) | Listed under the [V3.1.0 deployment](https://docs.centrifuge.io/developer/protocol/deployments/) but **not initialized for JAAA** (`initialized(281474976710663, 1) = false`, `navHook(poolId) = 0x0`). [`v3.2.0`](https://github.com/centrifuge/protocol/releases/tag/v3.2.0) (2026-07-08) and [`v3.3.0`](https://github.com/centrifuge/protocol/releases/tag/v3.3.0) (2026-09-29) are released, but the public repo has no `deploy-mainnet-v3.2-*` or `-v3.3-*` tag. JAAA remains on manager-pushed pricing through the V3.1 Hub. |
| SimplePriceManager (V3.1.x onchain-PM) | [`0x280C94eB440A8a75c2F8f6cA8c6FaFf907000823`](https://etherscan.io/address/0x280C94eB440A8a75c2F8f6cA8c6FaFf907000823) | Simple-price manager listed under V3.1.0 deployment in Centrifuge docs; `navUpdater()` = NAVManager. `pricePoolPerShare(JAAA poolId)` returns 1e18 (default), suggesting JAAA is not yet routed through it either. |
| Gateway (current) | [`0x19a524D03aA94ECEe41a80341537BCFCb47D3172`](https://etherscan.io/address/0x19a524D03aA94ECEe41a80341537BCFCb47D3172) | Outbound message gateway used by current Hub (`processor()` → current MessageProcessor) |
| MultiAdapter (current) | [`0x35C837F0A54B715a23D193E1476BFC9BC30073BE`](https://etherscan.io/address/0x35C837F0A54B715a23D193E1476BFC9BC30073BE) | Cross-chain message router per [docs](https://docs.centrifuge.io/developer/protocol/deployments/) (V3.1+) |
| MultiAdapter (legacy) | [`0x457C91384C984b1659157160e8543adb12BC5317`](https://etherscan.io/address/0x457C91384C984b1659157160e8543adb12BC5317) | Original V3.0 adapter (referenced by V3.0 Guardian) |
| MessageProcessor (current) | [`0x97cc7e9Dafdd725Cc23B25eeBC93c4384B4Fe30A`](https://etherscan.io/address/0x97cc7e9Dafdd725Cc23B25eeBC93c4384B4Fe30A) | Incoming cross-chain message handler — `Root.wards()=1` (verified onchain) |
| MessageProcessor (legacy) | [`0xe994149c6d00fe8708f843dc73973d1e7205530d`](https://etherscan.io/address/0xe994149c6d00fe8708f843dc73973d1e7205530d) | V3.0 legacy — `Root.wards()=0` (denied; do not monitor for live activity) |
| MessageDispatcher (current) | [`0xf837a22883e004f705E0D7e1deE08e295Df30B27`](https://etherscan.io/address/0xf837a22883e004f705E0D7e1deE08e295Df30B27) | Outgoing cross-chain dispatcher (Hub `sender()`) — `Root.wards()=1` |
| MessageDispatcher (legacy) | [`0x21AF0C29611CFAaFf9271C8a3F84F2bC31d59132`](https://etherscan.io/address/0x21AF0C29611CFAaFf9271C8a3F84F2bC31d59132) | V3.0 legacy — `Root.wards()=0` |
| TokenRecoverer (current) | [`0x1E70530e9555711f8DF4838Ab940b97c039B4037`](https://etherscan.io/address/0x1E70530e9555711f8DF4838Ab940b97c039B4037) | Authorized token recovery flow — `Root.wards()=1` (verified onchain via `MessageProcessor.tokenRecoverer()`) |
| TokenRecoverer (legacy) | [`0x94269dbaba605b63321221679df1356be0c00e63`](https://etherscan.io/address/0x94269dbaba605b63321221679df1356be0c00e63) | V3.0 legacy — `Root.wards()=0` |

### Governance Contracts

| Contract | Address | Role |
|----------|---------|------|
| ProtocolGuardian (V3.0, **retired**) | [`0xfee13c017693a4706391d516acabf6789d5c3157`](https://etherscan.io/address/0xfee13c017693a4706391d516acabf6789d5c3157) | Original V3.0 Guardian — **`Root.wards()=0`**; `Deny` emitted on Root at block **24376326** (tx [`0x559e892f...`](https://etherscan.io/tx/0x559e892f88bedd4042929ddfaa6d92225c6074ba582b9a48168db8138dc4a908)). No longer has admin power. |
| ProtocolAdminSafe (V3.0, **retired**) | [`0xD9D30ab47c0f096b0AA67e9B8B1624504a63e7FD`](https://etherscan.io/address/0xD9D30ab47c0f096b0AA67e9B8B1624504a63e7FD) | Gnosis Safe v1.3.0 — 4-of-8; only ever controlled Root indirectly via the V3.0 Guardian above, which is now denied. Effectively dormant. |
| ProtocolGuardian (current) | [`0xCEb7eD5d5B3bAD3088f6A1697738B60d829635c6`](https://etherscan.io/address/0xCEb7eD5d5B3bAD3088f6A1697738B60d829635c6) | `safe()` = `0x9711…7D225`; `Root.wards()=1` (added at block 24376326 in the same tx that retired V3.0). **Sole live admin path to Root.** |
| ProtocolAdminSafe (current) | [`0x9711730060C73Ee7Fcfe1890e8A0993858a7D225`](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) | Gnosis Safe — **4-of-9 threshold** (verified onchain). Owns the current Guardian. |
| OpsGuardian | [`0x055589229506Ee89645EF08ebE9B9a863486d0dE`](https://etherscan.io/address/0x055589229506Ee89645EF08ebE9B9a863486d0dE) | Operations Guardian (lower-privilege actions, e.g. `createPool`, `wire`) |
| OpsSafe | [`0xd21413291444C5c104F1b5918cA0D2f6EC91Ad16`](https://etherscan.io/address/0xd21413291444C5c104F1b5918cA0D2f6EC91Ad16) | Gnosis Safe behind OpsGuardian |
| FullActionBatcher (deployer) | [`0x5f3f8ea3b54bff7795de7754866e0eac52e0881d`](https://etherscan.io/address/0x5f3f8ea3b54bff7795de7754866e0eac52e0881d) | Atomic deployment script — held bootstrap rely on Root at block 22924235 |

Per the Centrifuge `wards` permission model (`rely(addr)` → `wards[addr]=1`), Root is the master ward on Vault, Share Token, AsyncRequestManager, Spoke, Hub, BalanceSheet, the FullRestrictions hook, etc. (all verified onchain). Root in turn is ward'd by the current `ProtocolGuardian` and the current protocol-internal contracts (current MessageProcessor / MessageDispatcher / TokenRecoverer). The **V3.0 Guardian was `Deny`'d on Root at block 24376326** ([Deny event](https://etherscan.io/tx/0x559e892f88bedd4042929ddfaa6d92225c6074ba582b9a48168db8138dc4a908)) during the V3.1 upgrade; the V3.0 ProtocolAdminSafe behind it is therefore dormant. The current 4-of-9 `ProtocolAdminSafe` (via its Guardian) is the **sole live admin path to Root** — verified onchain by checking `Root.wards()` on every governance address.

The JAAA token, vault, Root, Spoke, Hub, HubRegistry, AsyncRequestManager, BalanceSheet and MultiAdapter had zero EIP-1967 implementation slots at the snapshot. The three active Safes in the assessed authority path use Safe proxies. Their singleton is linked in the [source-verification table](#assessed-ethereum-contract-source).

### deJAAA Pool (poolId 281474976710659) — Freely-transferable wrapper

| Contract | Address | Type |
|----------|---------|------|
| deJAAA Share Token | [`0xAAA0008C8CF3A7Dca931adaF04336A5D808C82Cc`](https://etherscan.io/address/0xAAA0008C8CF3A7Dca931adaF04336A5D808C82Cc) | ERC-20 (18 decimals) |
| AsyncVault | [`0x4865bc9701fbd1207a7b50e2af442c7daf154c9c`](https://etherscan.io/address/0x4865bc9701fbd1207a7b50e2af442c7daf154c9c) | ERC-7540 |
| Transfer Hook | [`0x9AAb592CAE455Afb6fC78c922f9212bC2A4f1147`](https://etherscan.io/address/0x9AAb592CAE455Afb6fC78c922f9212bC2A4f1147) | `FreelyTransferable` |

### Assessed Ethereum Contract Source

Blockscout exposes verified source for the live contracts below. The table retains the explorer's full and partial match labels. The Safe singleton link identifies the implementation for each active governance proxy. Scope covers the primary Ethereum JAAA share class and its live authority and messaging paths.

| Contract | Explorer source | Explorer match | Proxy implementation |
|----------|-----------------|----------------|----------------------|
| JAAA token | [Tranche](https://eth.blockscout.com/address/0x5a0F93D040De44e78F251b03c43be9CF317Dcf64?tab=contract) | Full | — |
| AsyncVault | [AsyncVault](https://eth.blockscout.com/address/0x4880799ee5200fc58da299e965df644fbf46780b?tab=contract) | Partial | — |
| Transfer hook | [FullRestrictions](https://eth.blockscout.com/address/0x3C5E7B28c4fF6F0bc8d9A9587992E96401e680A7?tab=contract) | Partial | — |
| PoolEscrow | [PoolEscrow](https://eth.blockscout.com/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a?tab=contract) | Partial | — |
| Root | [Root](https://eth.blockscout.com/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f?tab=contract) | Full | — |
| Spoke | [Spoke](https://eth.blockscout.com/address/0xEC3582fcDc34078a4B7a8c75a5a3AE46f48525aB?tab=contract) | Partial | — |
| Hub | [Hub](https://eth.blockscout.com/address/0xA4A7Bb3831958463b3FE3E27A6a160F764341953?tab=contract) | Partial | — |
| HubRegistry | [HubRegistry](https://eth.blockscout.com/address/0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93?tab=contract) | Partial | — |
| ShareClassManager | [ShareClassManager](https://eth.blockscout.com/address/0xaFFC269c8fe18EE9C7DDb22301AC2c2507d69BEf?tab=contract) | Partial | — |
| AsyncRequestManager | [AsyncRequestManager](https://eth.blockscout.com/address/0xF48256AbDDf96EcDDc4B3DbD23E8C1921f9761Ae?tab=contract) | Partial | — |
| BalanceSheet | [BalanceSheet](https://eth.blockscout.com/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e?tab=contract) | Partial | — |
| Gateway | [Gateway](https://eth.blockscout.com/address/0x19a524D03aA94ECEe41a80341537BCFCb47D3172?tab=contract) | Partial | — |
| MultiAdapter | [MultiAdapter](https://eth.blockscout.com/address/0x35C837F0A54B715a23D193E1476BFC9BC30073BE?tab=contract) | Partial | — |
| MessageProcessor | [MessageProcessor](https://eth.blockscout.com/address/0x97cc7e9Dafdd725Cc23B25eeBC93c4384B4Fe30A?tab=contract) | Partial | — |
| MessageDispatcher | [MessageDispatcher](https://eth.blockscout.com/address/0xf837a22883e004f705E0D7e1deE08e295Df30B27?tab=contract) | Partial | — |
| TokenRecoverer | [TokenRecoverer](https://eth.blockscout.com/address/0x1E70530e9555711f8DF4838Ab940b97c039B4037?tab=contract) | Partial | — |
| LayerZero adapter | [LayerZeroAdapter](https://eth.blockscout.com/address/0xD517BC7ba17271a8D87BE7355B2523bF5c750295?tab=contract) | Partial | — |
| Axelar adapter | [AxelarAdapter](https://eth.blockscout.com/address/0x34e904237341C3de02D4447C3fF0ca8880ca6484?tab=contract) | Partial | — |
| CCIP adapter | [ChainlinkAdapter](https://eth.blockscout.com/address/0x39CF679Eb0Ac9075CFb5f94930A367Ba1557D955?tab=contract) | Partial | — |
| ProtocolGuardian | [ProtocolGuardian](https://eth.blockscout.com/address/0xCEb7eD5d5B3bAD3088f6A1697738B60d829635c6?tab=contract) | Partial | — |
| OnOfframpManager | [OnOfframpManager](https://eth.blockscout.com/address/0xf8b1e652453b3c2f0d378a0f7cdac1dee138ece7?tab=contract) | Partial | — |
| ProtocolAdminSafe | [SafeProxy](https://eth.blockscout.com/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225?tab=contract) | Full | [Safe singleton](https://eth.blockscout.com/address/0x41675C099F32341bf84BFc5382aF534df5C7461a?tab=contract), full match |
| BalanceSheet Safe (2-of-7) | [SafeProxy](https://eth.blockscout.com/address/0x02ebc43f723b4b5e433fe7edb6d9475f13f75bc7?tab=contract) | Full | [Safe singleton](https://eth.blockscout.com/address/0x41675C099F32341bf84BFc5382aF534df5C7461a?tab=contract), full match |
| BalanceSheet Safe (3-of-4) | [SafeProxy](https://eth.blockscout.com/address/0x5684d912f0eb115ff6538c680ff00a5088035bfa?tab=contract) | Full | [Safe singleton](https://eth.blockscout.com/address/0x41675C099F32341bf84BFc5382aF534df5C7461a?tab=contract), full match |

## Audits and Due Diligence Disclosures

Centrifuge V3 has received an unusually heavy audit cadence — **30+ engagements since Feb 2025** across two top-tier firms (Cantina/Spearbit, yAudit/Electisec), three reputable independent reviewers (BurraSec, xmxanuel, Recon), and a Sherlock public contest with Blackthorn. All reports are published in the GitHub repo at [centrifuge/protocol/docs/audits](https://github.com/centrifuge/protocol/tree/main/docs/audits).

### V3 Audit History (selected)

| Date | Firm | Scope | Link |
|------|------|-------|------|
| Feb 2025 | Cantina | V3 core | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-02-Cantina.pdf) |
| Mar 2025 | xmxanuel | V3.0 | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-03-xmxanuel.pdf) |
| Apr 2025 | Recon | V3.0 invariants | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-04-Recon.pdf) |
| Apr 2025 | BurraSec (×2) | V3.0 | [PDF1](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-04-burraSec-1.pdf) · [PDF2](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-04-burraSec-2.pdf) |
| May 2025 | Cantina (Spearbit) | V3.0 | [Cantina page](https://cantina.xyz/portfolio/8b98604d-b303-42ee-95bf-50c9c6eb7b47) |
| Jul 2025 | yAudit / Electisec | V3.0 | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-07-yAudit.pdf) |
| Aug 2025 | Cantina | V3 updates | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-08-Cantina.pdf) |
| Sep–Oct 2025 | BurraSec, yAudit | V3.1 | [9-burraSec](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-09-burraSec.pdf) · [10-yAudit](https://github.com/centrifuge/protocol/blob/main/docs/audits/2025-10-yAudit.pdf) |
| Dec 2025 | Sherlock + Blackthorn | V3.1 public contest, 320k USDC prize pool | [Contest](https://audits.sherlock.xyz/contests/1028) |
| Jan 2026 | yAudit | V3.1 | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-01-yAudit.pdf) |
| Feb 2026 | Sherlock | V3.1 deployment | [PDF](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-02-Sherlock-deployment.pdf) |
| Mar–Apr 2026 | xmxanuel, Sherlock, BurraSec | V3.2 Onchain PM | [3-xmxanuel](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-03-xmxanuel-onchain-pm.pdf) · [4-Sherlock](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-04-Sherlock-onchain-pm.pdf) · [4-burraSec](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-04-burraSec-onchain-pm.pdf) |
| Jun–Aug 2026 | yAudit, BurraSec | V3.3 (policy layer, bridge, ShareManager) | [6-yAudit](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-06-yAudit-v3.3.pdf) · [7-burraSec-v3.3](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-07-burraSec-v3.3.pdf) · [7-burraSec-bridge](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-07-burraSec-bridge.pdf) · [8-burraSec-v3.3](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-08-burraSec-v3.3.pdf) · [8-burraSec-ShareManager](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-08-burraSec-ShareManager.pdf) |
| Aug–Sep 2026 | Sherlock (×2), BurraSec, Certora FV (×2) | V3.3.0 collaborative audits + formal verification of `src/core` | [8-Sherlock](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-08-Sherlock.pdf) · [8-FV](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-08-FV.pdf) · [9-Sherlock](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-09-Sherlock.pdf) · [9-burraSec](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-09-burraSec.pdf) · [9-FV](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-09-FV.pdf) |
| Jan–Sep 2026 | Burra Security (LonelySloth) | V3.1.0 bug bounty; one Medium in `MultiAdapter` (negative-vote reset enabling double execution), resolved | [LonelySloth](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-LonelySloth.pdf) |

(V2 audits from Spearbit, Code4rena and SR Labs from 2023–2024 also remain in the same folder.)

**Contract complexity:** Centrifuge V3 is a **complex multi-chain protocol** — Hub/Spoke contract pair on every supported chain, async ERC-7540 vault flow with separate request manager, double-entry onchain accounting layer, three transfer-hook variants, plus pool-specific managers. Surface area is large relative to a single-chain ERC-4626.

### Bug Bounty

- **Cantina**: Active program with **$250,000 max payout** for Critical findings (High $50k, Medium $5k). Started July 17, 2025. ~466 findings to date. [Cantina – Centrifuge bounty](https://cantina.xyz/bounties/6cc9d51a-ac1e-4385-a88a-a3924e40c00e)

## Historical Track Record

- **Centrifuge V3 launch:** July 24, 2025 (multichain) ([Centrifuge blog](https://centrifuge.io/blog/centrifuge-v3-multichain-launch)). **~15 months in production** as of October 26, 2026.
- **V3.1 launch:** February 11, 2026 — adds Optimism, HyperEVM, Monad. The new HubRegistry [`0x19f46…ADE93`](https://etherscan.io/address/0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93) became the authoritative registry; JAAA pool was registered there at block 24376421 ([`UpdateManager` event tx](https://etherscan.io/tx/0x499ec04a42f6f4a961be5333f2d58db0538a8503cc058bb8b63fd9ca0fd5b9f8)). ([Centrifuge blog](https://centrifuge.io/blog/centrifuge-v3-1))
- **V3.1.x Onchain Portfolio Manager (mainnet) / v3.2.0 (released, not activated for JAAA):** `NAVManager` and `SimplePriceManager` are deployed under V3.1.0. The expanded [`v3.2.0`](https://github.com/centrifuge/protocol/releases/tag/v3.2.0) onchain-PM release shipped on 2026-07-08. JAAA is still not routed through either price manager: `initialized(281474976710663, 1) = false`, `navHook(poolId) = 0x0`, and `SimplePriceManager.pricePoolPerShare(poolId) = 1e18` (default).
- **v3.3.0 — policy layer and price guards (released 2026-09-29, not active for JAAA):** [`v3.3.0`](https://github.com/centrifuge/protocol/releases/tag/v3.3.0) ships the pool-management guardrails Centrifuge had previously described as in development:
  - **`StdHubPolicy` + `Supervisor`:** a per-pool policy. In-policy actions execute immediately, including price updates within a configured deviation threshold. Out-of-policy actions, such as larger price moves and allocation or configuration changes, enter a timelocked queue that any single sentinel can cancel. The policy bounds share-price drift and single jumps, and bounds request-manager prices against the committed Hub price.
  - **`BridgeCircuitBreaker`:** a per-origin-chain rate limit plus a per-pool pause on outbound cross-chain share transfers.
  - **Audit coverage:** Sherlock (Aug and Sep 2026), BurraSec and two Certora formal-verification runs (see the audit table).

  The layer is **opt-in per pool**: "a pool with no policy installed is unaffected". It is **not active for JAAA** at the snapshot:
  - The live Hub [`0xA4A7…1953`](https://etherscan.io/address/0xA4A7Bb3831958463b3FE3E27A6a160F764341953) exposes no policy getter.
  - The latest JAAA price push is a direct Fordefi → `Hub.updateSharePrice` call ([tx `0x3ac5…4b43`](https://etherscan.io/tx/0x3ac515780b253411fe2519082a81d06251708b1993bf401374db46a49dd74b43)).
  - Root has had no `Rely`, `Deny` or `Pause` events since the last reassessment. The last Root ward change was a temporary spell on 2026-06-05, since denied.
  - The public repo carries no `deploy-mainnet-v3.3-*` tag.

  JAAA's price therefore remains pushed by the sole Fordefi pool manager without contract-level bounds.
- **JAAA fund inception (offchain):** May 1, 2025, per [rwa.xyz](https://app.rwa.xyz/assets/JAAA). The current pool metadata instead states "25 July 2025".
- **JAAA public onchain launch:** June 25, 2025 with a **$1B seed allocation from Grove** (Sky-incubated credit infrastructure protocol). ([Centrifuge blog](https://centrifuge.io/blog/centrifuge-janus-henderson-grove-tokenized-aaa-clo-fund) · [Businesswire](https://www.businesswire.com/news/home/20250624393365/en/Grove-Announces-Launch-of-Institutional-Grade-Credit-Infrastructure-DeFi-Protocol-with-%241-Billion-Allocation-to-Tokenized-Janus-Henderson-Anemoy-AAA-CLO-Strategy))
- **Peak TVL (Centrifuge protocol-wide):** ~$1.991B on 2026-04-24, and ~$1.638B on 2026-07-14 ([DefiLlama](https://defillama.com/protocol/centrifuge)). DefiLlama no longer tracks Centrifuge protocol TVL (adapter switched to `dummy.js`, TVL 0 as of 2026-10-26).
- **JAAA AUM history:** $1B seed allocation at launch (June 2025), ~$437.9M aggregate asset value on 2026-05-28, ~$688.24M on 2026-07-14 and **~$582.86M on 2026-10-26** ([rwa.xyz](https://app.rwa.xyz/assets/JAAA)). This is a volatile institutional allocation history rather than a one-way decline.
- **Security incidents:** **None reported** on Centrifuge V3 contracts. (No incident reports on Centrifuge's [security page](https://centrifuge.io/security) or in public disclosures searched.)
- **Peg / NAV stability:** Onchain NAV reflects fund accumulation (1.000 → 1.0537 USDC over ~16 months), consistent with an AAA-CLO floating-rate yield.
  - **Push history:** the Fordefi manager made 56 `updateSharePrice` pushes for JAAA between 2026-08-07 and 2026-10-26, normally one per weekday. Most carry a `computedAt` of 12:00 UTC on the prior pricing day; Monday pushes carry the prior Friday's noon price (67.0–72.8h old on arrival). Exceptions:
    - **Non-noon `computedAt`:** three pushes, at 2026-08-19 23:11, 2026-08-27 23:11 and 2026-09-03 23:39 UTC ([`0x6bad…`](https://etherscan.io/tx/0x6bad50d9fef24369bf6a807449931a15c3a6eebc21105a9dd4dc5aca19ac9b9b), [`0xb672…`](https://etherscan.io/tx/0xb6725b309e658170d9377a28253189dd9aa15d248af452f1db772ee71fef7f47), [`0xedec…`](https://etherscan.io/tx/0xedec3ebe9dd777688abe3620269eb207674b6be6ed0f543dd6386320731a36bc)).
    - **Labor Day gap:** The [September 8 publication](https://etherscan.io/tx/0x303c934dbbda44489fc061f5bfc8e4401588a5f24eee2bb778317334cddeeac3) carried Friday noon pricing that was already 97.8h old. The Hub price remained continuously above 96h of age until the [September 9 publication](https://etherscan.io/tx/0x535b58b84c2abcae27b18408e51f64f9d2a24bbb9ab5fadbac9527d63239ef2e), a 35h 40m interval. The gap before the September 8 publication was 102.5h, the longest between updates.
    - **Sunday push:** 2026-10-11 19:20 UTC ([`0x75dc…`](https://etherscan.io/tx/0x75dcf65f6d0d308bb8a569a5168f1780092c777257a988abe8110cd5f0b0eb30)), carrying Friday 2026-10-09 noon pricing.
    - **Holiday treatment is inconsistent with the US bond-market calendar:** Monday 2026-10-12 (Columbus Day) *was* priced (`computedAt` 2026-10-12 12:00, pushed 2026-10-13), while Labor Day was not.

    The fund's pricing calendar is not published (TODO: Anemoy/Trident disclosure).
  - **Largest single move:** −0.068%, pushed in [tx `0xc0e6…70cd`](https://etherscan.io/tx/0xc0e62c9d0dd008a9a0ce95fca2a8a91c63fa9afcb6a6941917b1a6d17d1570cd) on 2026-09-30.
  - **Only decline:** 2026-09-28 → 2026-10-01, cumulative −0.083% (1.051145 → 1.050272). NAV made a new high on 2026-10-08.

## Funds Management

### Accessibility

- **Who can subscribe:** Non-U.S. professional/institutional investors only. JAAA is a regulated **BVI Professional Fund**; subscription requires KYC/AML through Anemoy. ([rwa.xyz](https://app.rwa.xyz/assets/JAAA))
- **Onchain mechanics:** Asynchronous ERC-7540-style flow:
  1. Whitelisted investor calls `AsyncVault.requestDeposit(assets, controller, owner)` and the USDC enters the pool escrow.
  2. The pool operator (Anemoy back-office / Fordefi pool-manager MPC) calls `Hub.approveDeposits` and `Hub.issueShares` to allocate JAAA at the most recent NAV.
  3. Investor calls `AsyncVault.mint(shares, receiver, controller)` to claim shares.
  Redemption mirrors this in reverse (`requestRedeem` → operator processes → `withdraw`).
- **Atomicity:** **Not atomic.** Subscriptions and redemptions are processed in **daily** batches; investor must come back to claim. Accepted settlement stablecoins are USDC, AUSD and USDT per the current [pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m). The metadata gives settlement as T+0 for requests before the 10:00 ET cutoff and T+1 for requests before the 15:00 ET cutoff. This supersedes the April 2025 factsheet's "usually T+3".
- **Minimum investment:** $500,000 (per onchain pool metadata).
- **Force-cancel powers:** `AsyncRequestManager` exposes `forceCancelDepositRequest` and `forceCancelRedeemRequest` (auth-gated; callable through the Hub by the pool manager). This allows the pool manager to unwind a pending request without investor signature.
- **Transfer restriction:** Share-to-share transfers on the JAAA token are gated by the `FullRestrictions` hook ([`0x3C5E7B28c4fF6F0bc8d9A9587992E96401e680A7`](https://etherscan.io/address/0x3C5E7B28c4fF6F0bc8d9A9587992E96401e680A7)) — only allowlisted addresses can hold or receive JAAA. The allowlist is managed by Anemoy / the pool manager (via `Spoke.updateRestriction` → hook).
- **Fees:** Current metadata and rwa.xyz report management fee / expense ratio of 0.50% p.a. and performance fee of 0%; no subscription/redemption fee is encoded onchain. Gas on each user-initiated request applies normally.

### Token Mint Authority

**Mint mechanism:** Role-gated `auth` (MakerDAO-style `wards` access control). `JAAA.Tranche` inherits `ERC20.mint(address,uint256) public virtual auth` from `src/misc/ERC20.sol` in [centrifuge/protocol](https://github.com/centrifuge/protocol/blob/main/src/misc/ERC20.sol); the `auth` modifier requires `wards[msg.sender] == 1`.

**Mint requires backing:** **No** at the token-contract level. The standard happy-path mint (Anemoy fulfilling a deposit batch) does flow against USDC that was previously escrowed into [`PoolEscrow`](https://etherscan.io/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a) by the investor's `requestDeposit`, but that backing check lives in `AsyncRequestManager.fulfillDepositRequest`, not in `Tranche.mint`. A privileged ward can call `Tranche.mint` directly with no USDC transfer.

**Per-address mint authority** (verified onchain 2026-07-14 by enumerating all `Rely`/`Deny` events and checking current `wards(address)` state):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| [`0xEC3582fcDc34078a4B7a8c75a5a3AE46f48525aB`](https://etherscan.io/address/0xEC3582fcDc34078a4B7a8c75a5a3AE46f48525aB) | ✓ | ✓ | Spoke, `wards=1` | Routes all production minting from `AsyncRequestManager.fulfillDepositRequest` / batch fulfilment |
| [`0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f`](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) | ✓ | ✓ | Root, `wards=1` | Master ward; 48h timelock on `scheduleRely` / `executeScheduledRely` before any new ward can be added |
| [`0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e`](https://etherscan.io/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e) | ✓ | ✓ | BalanceSheet, `wards=1` | Can call the share token directly; its pool-scoped `issue`/`revoke` functions are callable by three unrestricted JAAA BalanceSheet managers (see below) |

JAAA BalanceSheet manager status (`manager(poolId, addr) = true`) is held by five addresses. The `isManager` modifier gates every BalanceSheet manager function, but only three of these holders can call those functions directly with arbitrary arguments.

**Three unrestricted managers.** These are two Gnosis Safes ([`0x02eb…5bc7`](https://etherscan.io/address/0x02ebc43f723b4b5e433fe7edb6d9475f13f75bc7), 2-of-7; [`0x5684…5bfa`](https://etherscan.io/address/0x5684d912f0eb115ff6538c680ff00a5088035bfa), 3-of-4) and one EOA ([`0x42b7…208f`](https://etherscan.io/address/0x42b71ced90c43c7ab3cfc5e975e9502884c2208f)). Each holds every BalanceSheet manager power (verified in [BalanceSheet source](https://etherscan.io/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e#code)):
- **Issuance:** `BalanceSheet.issue`. This is a distinct route from the Hub manager's `Hub.issueShares` path.
- **Force-transfer:** `BalanceSheet.transferSharesFrom`, which calls `ShareToken.authTransferFrom` to move JAAA **from any non-endorsed holder to any address without the holder's signature**. This was used on 2026-09-22 to move 76.16M JAAA out of a nonce-0 EOA ([tx `0x5b87…4ccf`](https://etherscan.io/tx/0x5b876192e6acd565a4ca8828c49c262611f5c2b52b8b3d1c67b6fb00c7594ccf)).
- **Burn:** `revoke`, which burns from the manager.
- **Transient price override:** `overridePricePoolPerShare` / `overridePricePoolPerAsset`. These overrides are transient (single transaction) and only change the price recorded with BalanceSheet `Issue`/`Revoke` events and queued updates. They do not change the vault's `convertToAssets` price.
- **Escrow withdrawals to any receiver:** `BalanceSheet.withdraw`. See [Escrow withdrawal route](#escrow-withdrawal-route) under Provability.

**Two restricted holders.** Neither can be pointed at arbitrary BalanceSheet functions:
- **JAAA `OnOfframpManager`** ([`0xf8b1…ece7`](https://etherscan.io/address/0xf8b1e652453b3c2f0d378a0f7cdac1dee138ece7)) is a restricted contract. Its [source](https://etherscan.io/address/0xf8b1e652453b3c2f0d378a0f7cdac1dee138ece7#code) only ever calls two things:
  - `BalanceSheet.deposit`: permissionless, for allowlisted onramp assets.
  - `BalanceSheet.withdraw(..., WithdrawMode.Full)`: only to allowlisted offramp receivers, triggered either by an allowlisted relayer or by a `trustedCall` from its `contractUpdater`.

  It has no path to `issue`, `transferSharesFrom`, `revoke` or the price overrides. Its onramp, relayer and offramp allowlists are set through `trustedCall`, which the Hub manager reaches via `Hub.updateContract`. The Fordefi manager sent such calls on 2026-09-24.
- **AsyncRequestManager** [`0xF482…761Ae`](https://etherscan.io/address/0xF48256AbDDf96EcDDc4B3DbD23E8C1921f9761Ae) is the protocol's ERC-7540 contract, acting only through its request flows.

Other checked addresses — Hub, ProtocolAdminSafe, the former 3-of-8 pool-manager Safe, and Fordefi — are not direct token wards. Fordefi can, however, *appoint* new BalanceSheet managers without delay (see [Escrow withdrawal route](#escrow-withdrawal-route)).

**Rate limits / supply caps:** `ERC20.mint` enforces `require(totalSupply <= type(uint128).max, ExceedsMaxSupply())` — effectively unlimited at 6 decimals (~3.4×10²² JAAA). No per-block rate limit, no per-minter cap, no Guardian-pause-on-mint.

**Backing check at mint time:** **None at the `Tranche.mint` level.** The fulfilment path enforces "approved deposits ≤ escrowed USDC" inside `AsyncRequestManager`, but that's a procedural invariant of one specific code path — a compromised Spoke or Root caller can mint outside that path. This is the basis for the "Mint without backing is technically possible" risk flagged in Key Risks; the standard 48h Root timelock and the wards model are the only mitigations.

### Collateralization

- **Backing:** 1:1 by the **Janus Henderson Anemoy AAA CLO Fund** — a portfolio of AAA-rated, floating-rate CLO tranches. Cash and short-duration AAA CLO debt of multiple underlying CLO issuers.
- **Specific CLO holdings (issuer mix):** **36 CLO positions totaling ~$577.33M** (price date 2026-09-22) per the public [current onchain pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m), with ISIN/CUSIP/name/maturity/market value for each position. One position (Kennedy Lewis CLO 22) shows no value. There is no cash row, and the table caption states that it covers invested assets only rather than total NAV. Its value is ~0.9% below rwa.xyz's ~$582.86M total asset value. Independent per-tranche verification still requires an institutional pricing service. Top five (~19.8% combined):
  - ARES LXIV CLO LTD (2022-64A AR2) — $30.03M / 5.2%
  - NEUBERGER BERMAN LOAN ADVISERS CLO 33 LTD (2019-33A AR2) — $22.55M / 3.9%
  - ARES LOAN FUNDING II LTD (2022-ALF2A A1R2) — $21.06M / 3.6%
  - MADISON PARK FUNDING XXX LTD (2018-30A A1R) — $20.82M / 3.6%
  - MADISON PARK FUNDING LXV LTD (2025-65A A1) — $20.07M / 3.5%
- **Asset quality:** 100% AAA tranches at the senior end of the CLO capital stack. The portfolio is diversified across 36 positions; no position exceeds 5.2% in the current metadata. Third-party rating: **Particula AAA** ([pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m)).
- **Custody / service providers (offchain):**
  - **Custodian / traditional broker:** J.P. Morgan per [rwa.xyz](https://app.rwa.xyz/assets/JAAA), replacing the earlier StoneX disclosure.
  - **Fund administrator:** Trident Trust **Cayman** (per [factsheet](https://gateway.pinata.cloud/ipfs/QmcWwvqnoUkH1bMYktnMdEywmUkUeK3PPex2i763zVNUmm) and [current pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m))
  - **Auditor:** MHA Cayman
  - **Crypto-asset custodian:** Circle (per rwa.xyz)
  - **Oracle / wallet infrastructure:** the current pool metadata lists Chronicle as "Oracle" and Fordefi as "Wallet Infrastructure"
  - **Regulator:** BVI Financial Services Commission (FSC) — fund is an open-ended BVI Professional Fund

  Note on jurisdictions: the *fund* is BVI-domiciled and BVI-regulated, but the *administrator* and *auditor* are Cayman-based. This is common for BVI funds and not in itself a red flag.
- **Onchain backing in PoolEscrow:** [`0x040170aA9AAa916c2e8135777a31f17C440BA52a`](https://etherscan.io/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a) held **~3,718,009.78 USDC** at the snapshot block. Of that, only **29,921.01 USDC** was unreserved accounted balance (`BalanceSheet.availableBalanceOf`); the remaining ~3,688,088.77 USDC was reserved in escrow accounting. This is operational settlement float, not the reserves backing the share supply. The vast majority of NAV is offchain in CLO instruments under J.P. Morgan custody.
- **Risk curation:** Investment policy (AAA-only, floating-rate, duration limits) is set by Anemoy as fund manager and supervised under the BVI Securities and Investment Business Act. There is no onchain liquidation mechanism — share NAV is set by the offchain fund net asset value computation.

### Provability

- **Share price source:** The Ethereum vault quoted **1.053739 USDC/JAAA** at the snapshot. Its cached share price came from the manager's Hub update and carried a `computedAt` of October 23 at 12:00 UTC. The vault's `priceLastUpdated` returned the same timestamp at the snapshot. The getter takes the newer of the share-price and settlement-asset markers. [Request-manager source](https://github.com/centrifuge/protocol/blob/6b9d36eabee48728486f377ea2766a5cd233c555/src/vaults/AsyncRequestManager.sol#L658-L669)
- **Who publishes the price:** The **sole current JAAA Hub manager** is Fordefi multiuser MPC wallet [`0x7bf090b9…02ec`](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec). Its EOA-like onchain form cannot reveal MPC policy, so the high approval threshold remains dependent on Centrifuge's written attestation. The former 3-of-8 Safe was removed on 2026-06-19 by [this Fordefi transaction](https://etherscan.io/tx/0xe82f7d4a7f0616bc3b792444f233e18cb55f1b05a7238d0758ef8871ce8bbfc7). Because the two managers previously had parallel, independent authority—not a co-sign or veto relationship—removing one reduces the number of principals able to exercise unbounded pool powers. It is directionally positive for compromise-path count, though it also removes an onchain-verifiable fallback and leaves the sole manager's threshold opaque.
- **Onchain pricing infrastructure — released but not used by JAAA:** V3.2's onchain-PM suite can add accounting logic and strategy-specific circuit-breaker guards. JAAA is still uninitialized in `NAVManager`, has no `navHook`, and reads the default SimplePriceManager value.
  - **v3.3 price guards:** v3.3's `StdHubPolicy` would bound share-price drift and single jumps, and push out-of-band moves into a sentinel-vetoable timelock. It is opt-in, and it is not installed for JAAA on the live Hub.
  - **Limits even once active:** neither feature makes offchain CLO marks trustless. A bounded policy would cap how far one push can move the price, not whether the in-band mark is correct.
  - **Current state:** JAAA's canonical share price is still the Fordefi manager's unbounded Hub push.
- **Third-party data publication:** [Chronicle's Proof of Asset dashboard](https://chroniclelabs.org/dashboard/proof-of-asset/janus-henderson-anemoy-aaa-clo-fund) applies technical checks to third-party fund data and disclaims auditing, attesting to or guaranteeing the underlying assets. The publication provides a comparison feed. The canonical Hub update has no Chronicle check, and the reviewed Chronicle feed used by Morpho does not enforce a deviation bound on that Hub update.
- **Can admin mint tokens without backing?** **Yes, technically.** Root, Spoke, and BalanceSheet are direct `Tranche` wards. Fordefi can also issue through the Hub flow, while three unrestricted BalanceSheet managers (two Safes and one EOA) can reach `BalanceSheet.issue`. Fordefi can appoint more such managers without delay. Happy-path accounting expects backing, but the token itself has no reserve check or meaningful supply cap.
- **Token recovery:** The current `TokenRecoverer` contract ([`0x1E70530e9555711f8DF4838Ab940b97c039B4037`](https://etherscan.io/address/0x1E70530e9555711f8DF4838Ab940b97c039B4037)) is ward'd on Root (verified onchain — `Root.wards()=1`; resolved via `MessageProcessor.tokenRecoverer()`) and can move tokens out of protocol contracts via auth-protected `recoverTokens` flows. The legacy V3.0 TokenRecoverer [`0x94269d…00e63`](https://etherscan.io/address/0x94269dbaba605b63321221679df1356be0c00e63) is denied (`Root.wards()=0`). Token recovery is necessary for cross-chain message-loss recovery but represents a privileged-action surface. The Guardian must `initiateRecovery` and a `disputeRecovery` window exists.

#### Escrow withdrawal route

USDC in the JAAA PoolEscrow can leave outside approved redeem batches, via manager-controlled `BalanceSheet.withdraw` calls. These are verified in [BalanceSheet](https://etherscan.io/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e#code) and [PoolEscrow](https://etherscan.io/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a#code) source, and by read-only `eth_call` simulations at block 26,278,888.

- **Who can call it:**
  - Any unrestricted BalanceSheet manager (the 2-of-7 Safe, the 3-of-4 Safe, EOA `0x42b7…208f`) can withdraw to **any receiver**.
  - The restricted OnOfframpManager can withdraw only in `Full` mode, to allowlisted offramp receivers.
- **Fordefi can add managers without delay.** `Hub.updateBalanceSheetManager(poolId, centrifugeId, who, canManage, refund)` checks only `_isManager(poolId)`. For Ethereum (centrifugeId 1) it executes synchronously into `BalanceSheet.updateManager`.
  - A simulated call from Fordefi appointing itself succeeded and emitted `UpdateManager`. The same call from a non-manager reverted.
  - The Fordefi manager has used this function on X Layer and Arc (2026-08-17, 2026-09-17).
- **Accounting constraints by `WithdrawMode`:**
  - **`Full`** (the six-argument default, also used by OnOfframpManager): limited to the escrow's accounted unreserved balance (`total − reserved`). It journals a Hub withdrawal via the asset queue.
    - At the snapshot, a simulated 1 USDC `Full` withdrawal by EOA `0x42b7…208f` to an arbitrary receiver succeeded.
    - A full-balance `Full` withdrawal reverted with `InsufficientBalance` (available 29,921.01 USDC).
  - **`EscrowAndTransfer`:** same escrow limit, but no Hub queue entry.
  - **`TransferOnly`:** documented for AsyncRequestManager cancel flows, but callable by any manager through the public seven-argument `withdraw`. It skips escrow accounting and the Hub queue entirely, and is limited only by the escrow's raw token balance (`Escrow.authTransferTo`).
    - A simulated `TransferOnly` withdrawal of the **entire 3,718,009.78 USDC** balance, including reserved funds, by EOA `0x42b7…208f` succeeded.
- **Exposure:** a compromised unrestricted manager key, or Fordefi appointing a new manager, can take the escrow's whole stablecoin float. That float includes USDC reserved for pending requests. This is bounded by the float (~$3.72M at the snapshot), not by NAV, because CLO assets are held offchain.
- **Monitoring:** log `UpdateManager(uint64 indexed poolId, address who, bool canManage)` (topic0 `0x34d7bc620a98c7bbfc3e91245b8fd8cb1812543d39dffb55d1aafc6a44e3cdab`) on BalanceSheet, and BalanceSheet `Withdraw` events (topic0 `0x297c3058c5ac32779ab4c5df5de48ae20b71761fc76b5fe0e587869b8767861e`), for poolId `281474976710663`. `TransferOnly` withdrawals emit no BalanceSheet `Withdraw` event (only PoolEscrow `AuthTransferTo`), so USDC `Transfer` events out of PoolEscrow must also be reconciled (Monitoring items 6 and 12).

## Liquidity Risk

- **Primary exit (intended):** Daily 1:1 redemption through Anemoy at NAV, settled in stablecoins. Async — investor submits `requestRedeem`, operator processes in next daily batch, investor claims the payout. Per the current pool metadata, settlement is T+0 (10:00 ET cutoff) or T+1 (15:00 ET cutoff).
- **Observed settlement:** Centrifuge confirmed [93 redemptions totaling $717.3M](https://governance.aave.com/t/risk-stewards-jaaa-reserve-parameter-update-on-aave-v3-horizon-2026-10-15/25854) from October 10, 2025 through October 5, 2026. Of those, 63 settled T+0, 28 T+1, and two T+2. The largest was $326.9M (43.9% of fund AUM), settled T+2.
- **Redemption capacity:** Settlement ultimately depends on underlying portfolio liquidity. The observed orders establish capacity under large outflows. A prolonged CLO-market dislocation remains outside that evidence.
- **Onchain liquidity (JAAA share):** The share class is transfer-restricted. The deJAAA wrapper and lending integrations serve distinct holders and purposes. This assessment did not establish executable secondary depth or slippage for an eligible holder exiting JAAA.
- **DeFi integrations:**
  - **Aave Horizon** (institutional market) — JAAA selected as launch collateral; reached ~$100M in first week. ([Centrifuge Q3 2025 recap](https://centrifuge.io/blog/centrifuge-q3-2025-recap))
  - **Resolv × Aave Horizon** — Up to $100M JAAA as actively-managed leveraged collateral (80% LTV). ([Centrifuge blog](https://centrifuge.io/blog/resolv-aave-centrifuge-partnership))
  - **Falcon Finance** — JAAA accepted as collateral to mint USDf. ([Falcon Finance](https://www.linkedin.com/posts/falconstable_tokenized-jaaa-when-structured-credit-becomes-activity-7433023390728454145-DFRV))
  - **3F (Morpho)** — Leveraged exposure product on JAAA. ([The Block](https://www.theblock.co/post/398686/3f-morpho-funding-leveraged-exposure-tokenized-assets))
- **Concentration risk:** rwa.xyz reports 33 holders. [Grove's address registry](https://github.com/grove-labs/grove-address-registry/blob/master/src/Ethereum.sol) identifies the Ethereum [Grove ALMProxy](https://etherscan.io/address/0x491edfb0b8b608044e227225c715981a30f3a44e), which held 124.81M JAAA, or 45.9% of Ethereum supply, at the snapshot. Large exits depend on fund-level liquidity, and Anemoy can delay or split fulfilment when that liquidity is insufficient.
- **Withdrawal queue / throttle:** No explicit fixed-cap throttle on `requestRedeem`. Anemoy retains discretion to delay or partially fulfil redemptions if portfolio liquidity is insufficient (typical for open-end credit funds).
- **Historical drawdown handling:** Documented orders cover large fund outflows. The settlement record leaves exit times during a prolonged market-wide CLO selloff unverified.
- **Same-value classification:** JAAA is a yield-bearing dollar-denominated security (~5% APY). Not a stablecoin — daily mark-to-market NAV varies slightly with CLO market prices. Acceptable to apply longer exit times for the AAA-credit asset class.

## Centralization & Control Risks

### Governance

- **Single live ProtocolAdminSafe** (verified onchain — `Root.wards()` check on every governance address):
  - **Current V3.1+ Safe** [`0x9711730060C73Ee7Fcfe1890e8A0993858a7D225`](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) — Gnosis Safe, **4-of-9 threshold**, behind the current `ProtocolGuardian` [`0xCEb7…35c6`](https://etherscan.io/address/0xCEb7eD5d5B3bAD3088f6A1697738B60d829635c6) (`Root.wards()=1`).
  - The V3.0 Guardian [`0xfee1…3157`](https://etherscan.io/address/0xfee13c017693a4706391d516acabf6789d5c3157) was `Deny`'d on Root at block **24376326** (tx [`0x559e892f…`](https://etherscan.io/tx/0x559e892f88bedd4042929ddfaa6d92225c6074ba582b9a48168db8138dc4a908)) — the V3.0 4-of-8 Safe behind it is dormant.
- **Pool Manager (Hub-level)** — the current `HubRegistry` has **one registered JAAA manager**, Fordefi multiuser MPC wallet [`0x7bf090b9…02ec`](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec). The former 3-of-8 Safe was removed on 2026-06-19. Since the old setup was an OR relationship in which either manager could act alone, the removal reduces authority paths; it did not remove a co-signature or veto.
- **Root timelock:** `delay()` = **172,800 s (48 hours)** for `scheduleRely`/`executeScheduledRely`. The Guardian wraps the Safe and adds a Zodiac Delay module of ~24h per Centrifuge docs (not directly verified onchain in this session). Aggregate "schedule new admin" delay is therefore documented as **72h**; the onchain Root delay alone is 48h.
- **Guardian pause:** `Guardian.pause()` is callable without delay and freezes the protocol. `Guardian.unpause()` and other privileged paths require the Safe.
- **Privileged actions Root/Safes can take:**
  - Upgrade vault / share / hook / hub / spoke implementations
  - Add or remove wards on any protocol contract (including new mint authority on the share token)
  - Pause the protocol (Guardian, no delay)
  - Recover tokens (TokenRecoverer, dispute window applies)
  - Add new cross-chain adapters
- **CFG token governance:** CFG holders discuss and signal on protocol parameters via the [Centrifuge Governance Forum](https://gov.centrifuge.io/). There is **no onchain enforcement linkage between CFG votes and the EVM ProtocolAdminSafe** — the Safe signers act independently, and a CFG vote does not automatically trigger any onchain action on Ethereum. CFG-holder influence over Ethereum-side authority is therefore *social/political* (signaling consumed by Safe signers), not contractual. The structural trust anchor on Ethereum is the 4-of-9 Safe + 48h Root timelock, regardless of CFG voting outcomes.
- **Fund seizure / freeze:** The `FullRestrictions` hook gives the pool manager the ability to **freeze a user's JAAA balance** (`hookDataOf` / `setHookData`). Separately, each unrestricted JAAA BalanceSheet manager — two Safes (2-of-7, 3-of-4) and one EOA — can **force-transfer** any holder's JAAA via `BalanceSheet.transferSharesFrom` without a timelock. These are regulatory/operational features for sanctions, compliance and cross-chain escrow management. They are also a real-world risk for any holder if Anemoy or a manager key is compelled or compromised.

### Programmability

- **Share-price update:** Manager-pushed (offchain → onchain), normally once per weekday. 56 pushes ran from 2026-08-07 to 2026-10-26. Typical age on arrival is 7.7–32.2h on Tuesday–Friday and 67–73h on Mondays. Exceptions are the 97.8h push after Labor Day, three late-evening `computedAt` values and one Sunday push (see Historical Track Record). PPS is therefore **stale between pushes** and admin-controlled.
- **Issuance:** Programmatic *given* a pool-manager approval — the manager must explicitly `approveDeposits` and `issueShares` for each batch.
- **Cross-chain:** The Ethereum MultiAdapter requires two matching adapter messages on each of the eight configured inbound JAAA routes. These Ethereum snapshot reads cover the Ethereum receive side. Destination-side receive settings remain unverified in this report.
  - **Base, Arbitrum, Avalanche, BNB:** **LayerZero V2 + Axelar**.
  - **Monad, Pharos, X Layer, Arc:** LayerZero V2 + Chainlink CCIP.

  Failure or compromise of either single adapter does not unilaterally execute a message; failure of both temporarily breaks cross-chain settlement. Recovery flows exist via `initiateRecovery` / `disputeRecovery` on the Guardian.
- **Accounting:** V3.1 introduced full onchain double-entry accounting in `BalanceSheet` [`0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e`](https://etherscan.io/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e). However, the *valuation* of the offchain CLO holdings still depends on the pool manager's price push.

### External Dependencies

- **Cross-chain messaging — 2/2 threshold on all eight configured routes into Ethereum, LayerZero V2 paired with Axelar or Chainlink CCIP.**
  - **Reads:** the [`MultiAdapter`](https://etherscan.io/address/0x35C837F0A54B715a23D193E1476BFC9BC30073BE) (live: `Gateway 0x19a5…3172 .adapter()`) was read on Ethereum for each remote Centrifuge ID and the **JAAA pool specifically** — `adapters(centrifugeId, 281474976710663, i)`, `quorum`, `threshold` — at the snapshot block.
  - **Adapter identity** was taken from verified source, not from the address alone:
    - [`0xD517…0295`](https://etherscan.io/address/0xD517BC7ba17271a8D87BE7355B2523bF5c750295) is `LayerZeroAdapter`.
    - [`0x34e9…6484`](https://etherscan.io/address/0x34e904237341C3de02D4447C3fF0ca8880ca6484) is **`AxelarAdapter`** (`axelarGateway()` / `axelarGasService()`).
    - [`0x39CF…D955`](https://etherscan.io/address/0x39CF679Eb0Ac9075CFb5f94930A367Ba1557D955) is `ChainlinkAdapter` (`ccipRouter()` / `ccipReceive()`).

  | centrifugeId | Chain | JAAA-pool adapters | quorum / threshold | JAAA supply |
  |---|---|---|---|---|
  | 2 | Base | LayerZero V2 + **Axelar** | 2 / 2 | 21,633,262.19 |
  | 3 | Arbitrum | LayerZero V2 + **Axelar** | 2 / 2 | 3,553.00 |
  | 5 | Avalanche | LayerZero V2 + **Axelar** | 2 / 2 | 250,000,001.00 (rwa.xyz) |
  | 6 | BNB Chain | LayerZero V2 + **Axelar** | 2 / 2 | 970,313.95 |
  | 11 | Monad | LayerZero V2 + Chainlink CCIP | 2 / 2 | 483,418.08 (rwa.xyz) |
  | 12 | Pharos | LayerZero V2 + Chainlink CCIP | 2 / 2 | 0 (August 24, 2026 read) |
  | 13 | X Layer | LayerZero V2 + Chainlink CCIP | 2 / 2 | TODO — not listed on rwa.xyz |
  | 14 | Arc | LayerZero V2 + Chainlink CCIP | 2 / 2 | TODO — not listed on rwa.xyz |

  - **Supply sources:**
    - **Base, Arbitrum, BNB:** each chain's share token `totalSupply()`, read through configured RPCs. The token is resolved via `Spoke.shareToken(poolId, scId)`.
    - **Avalanche, Monad:** taken from [rwa.xyz](https://app.rwa.xyz/assets/JAAA) (2026-10-26). No configured RPC or free explorer API was available for them in this session.
    - **Ethereum:** holds 271,883,155.64.
  - **Chain identification** is onchain, not assumed: `AxelarAdapter.destinations(centrifugeId)` returns human-readable Axelar IDs. The LayerZero adapter's `destinations(centrifugeId)` eids (30184/30110/30106/30102/30390/30407/30274/30417) resolve via the [LayerZero metadata API](https://metadata.layerzero-api.com/v1/metadata) to Base/Arbitrum/Avalanche/BNB/Monad/Pharos/X Layer/Arc. Arc is Circle's L1, chain ID 5042.
  - **Plume / HyperEVM / Optimism** (4 / 9 / 10) have no JAAA-pool adapter set.

  **X Layer and Arc deployments.** The Fordefi manager deployed JAAA to both chains, initially on LayerZero alone at **1 / 1**:
  - **X Layer** (centrifugeId 13): wired in [tx `0x22f0…8b13`](https://etherscan.io/tx/0x22f0bb5400aee247d002f26f9884482f427b051556603ea3a6e10e293fdf8b13) on 2026-08-13 (`setAdapters`, `notifyPool`, `notifyShareClass`), with a vault deployed via `updateVault` on 2026-08-17.
  - **Arc** (centrifugeId 14): wired the same way in [tx `0x966a…b7db`](https://etherscan.io/tx/0x966a1867f3f454da1d48a2c3c6dd78760b3481cb889859ff7b5cdfdc3e513db7) on 2026-09-17, with its vault deployed the same day.
  - **Upgrade:** both routes were raised to **LayerZero V2 + Chainlink CCIP at 2 / 2** in [tx `0x0a8a…f837`](https://etherscan.io/tx/0x0a8a2e8e3a51a798a7e9af019ddb3df279f93bdb952eb432bcf9ce390044f837) on 2026-09-30. This removed the former single-adapter exception.
  - **Who can change adapters:** in the V3.1 Hub, the JAAA pool's adapter set is changed by the pool manager through `Hub.setAdapters`, without a timelock. Adapter-set changes are therefore a manager power, not a Root/governance power.
  - **Supply:** current JAAA supply on X Layer and Arc is **TODO** (requires an X Layer / Arc RPC or a paid explorer tier). rwa.xyz does not list either network.

  **LayerZero DVN configuration.** `EndpointV2.getConfig(0xD517…0295, 0xc02A…24C2, eid, 2)` decodes to 15 confirmations, 2 required DVNs and 2-of-3 optional DVNs (**4-of-5 effective DVN quorum**) on every route. DVN names are resolved via the LayerZero metadata API.
  - **Every route except Arc** (Base, Arbitrum, Avalanche, BNB, Monad, Pharos, X Layer and the other configured eids):
    - Required: Deutsche Telekom [`0x373a…AfF4`](https://etherscan.io/address/0x373a6E5c0C4E89E24819f00AA37ea370917AAfF4) and Canary [`0xa4fE…c2cd`](https://etherscan.io/address/0xa4fE5A5B9A846458a70Cd0748228aED3bF65c2cd).
    - Optional, 2-of-3: P2P [`0x0655…1b67`](https://etherscan.io/address/0x06559EE34D85a88317Bf0bfE307444116c631b67), Nansen [`0x3a46…4E30`](https://etherscan.io/address/0x3a4636E9AB975d28d3Af808b4e1c9fd936374E30) and [`0xa59B…0BA5`](https://etherscan.io/address/0xa59BA433ac34D2927232918Ef5B2eaAfcF130BA5).
    - The LayerZero metadata lists `0xa59B…0BA5` with canonical name **Twinstake** under id `nethermind`. Earlier versions of this report called it Nethermind.
  - **Arc (eid 30417)** uses a different set, configured by the ProtocolAdminSafe in [tx `0x66df…9310`](https://etherscan.io/tx/0x66df2dd1a341597ffe1fa2386478996aa4b4f9e413b889b8a6946b10a3059310) on 2026-09-15:
    - Required: Canary and Twinstake.
    - Optional, 2-of-3: P2P, Horizen [`0x3802…F20D`](https://etherscan.io/address/0x380275805876Ff19055EA900CDb2B46a94ecF20D) and LayerZero Labs [`0x589d…236b`](https://etherscan.io/address/0x589dEDbD617e0CBcB916A9223F4d1300c294236b).
    - This is still a 4-of-5 effective quorum.

- **Axelar (new named dependency).** On routes into Ethereum from Base, Arbitrum, Avalanche and BNB, Axelar's proof-of-stake validator set provides the second attestation. Chainlink CCIP remains a live dependency in parallel — Monad holds real JAAA supply behind a LayerZero + CCIP pair. The Ethereum [`AxelarGateway 0x4F44…56A5`](https://etherscan.io/address/0x4F4495243837681061C4743b74B3eEdf548D56A5) is an upgradeable proxy (`implementation() = 0x99B5…4098`) whose `governance()` is [`0x7Acb…2525`](https://etherscan.io/address/0x7Acbae6CBa67d78AAf69e47000884aE00F9B2525) and whose message authentication is delegated to `authModule() = AxelarAuthWeighted` [`0xE3B8…8AD0`](https://etherscan.io/address/0xE3B83f79Fbf01B25659f8A814945aB82186A8AD0). Unlike LayerZero there is no per-integration verifier set to inspect — the trust anchor is Axelar's stake-weighted operator quorum ([Axelarscan](https://axelarscan.io/validators) listed 49 bonded validators of 151 registered at this check). Centrifuge's 2-of-2 quorum is what keeps an Axelar compromise alone from forging a JAAA mint.
- **Pool-manager control over the bridge quorum.** The 2-of-2 quorum is a pool-scoped setting, not a governance-locked one. `Hub.setAdapters` checks only `_isManager(poolId)`, and `MultiAdapter.setAdapters` accepts any adapter addresses with any `threshold ≤ quorum`. There is no adapter allowlist and no timelock (verified in [Hub](https://etherscan.io/address/0xA4A7Bb3831958463b3FE3E27A6a160F764341953#code) and [MultiAdapter](https://etherscan.io/address/0x35C837F0A54B715a23D193E1476BFC9BC30073BE#code) source). The Fordefi manager exercised this power on 2026-08-13, 2026-09-17 and 2026-09-30, as shown above.
  - **Consequence:** a compromised manager could install its own adapter at 1 / 1 on any JAAA route and forge inbound messages for the pool. This is an additional route to the manager's existing unbounded issuance power, not a new principal.
  - **Effective bridge security:** for JAAA it is therefore *min(LayerZero + Axelar/CCIP quorum, Fordefi MPC)*.
  - **v3.3:** the policy layer classifies `setAdapters` as out-of-policy (timelocked, sentinel-vetoable), but only for pools that install it.
- **Non-Centrifuge representations (Solana, Stellar).** [rwa.xyz](https://app.rwa.xyz/assets/JAAA) lists **78,659,094.62 JAAA on Solana** and **4,860,312.00 JAAA on Stellar**. Neither chain is a Centrifuge MultiAdapter route.
  - **Stellar:** the current pool metadata labels EOA [`0xf26efa5b4a207f63fdd8bb881ca789ded2ab4836`](https://etherscan.io/address/0xf26efa5b4a207f63fdd8bb881ca789ded2ab4836) as "Stellar Escrow JAAA". It holds **4,860,312.03 JAAA** on Ethereum, minted to it on 2026-04-08 ([tx `0x595d…a98a`](https://etherscan.io/tx/0x595deed5805e5f270b4ae430c779c1f4357ed094e784767f6f50529a5c22a98a)). That matches rwa.xyz's Stellar supply to within 0.03 JAAA. The label and the matching amount suggest a lock-and-mirror arrangement, but this is **inferred**. No issuer disclosure or verified issuance/redemption linkage between this escrow and Stellar JAAA was found.
  - **Solana:** EOA [`0x5d2c428e04f3a10b963f5c8f216071ddcdbdd03b`](https://etherscan.io/address/0x5d2c428e04f3a10b963f5c8f216071ddcdbdd03b) holds **78,659,095.62 JAAA**, within ~1 JAAA of the Solana figure. It has nonce 0, yet JAAA has moved *out* of it (e.g. 76.16M to the BalanceSheet-manager EOA on 2026-09-22), consistent with privileged force-transfers rather than owner-signed transfers. It is not labelled in metadata.
  - **Open questions (TODO):** whether either balance actually backs its remote representation, the Solana mechanism, and who controls both EOAs. These need an Anemoy/Centrifuge disclosure, or a verified link between escrow movements and remote mint/burn events.
  - **Exposure:** if the inferred backing holds, these balances matter mainly to holders of the Solana/Stellar representations. Either way, they do not create Ethereum JAAA beyond `totalSupply()`. However, ~83.5M Ethereum JAAA (~31% of Ethereum supply) sits in EOAs whose control is not publicly attested.
- **Stablecoin settlement (USDC, AUSD, USDT)** — the current pool metadata lists USDC, AUSD and USDT as accepted subscription/redemption stablecoins; USDS is no longer listed. USDC inherits Circle's freeze list and reserve risk; USDT inherits Tether's and may carry a pass-through USDT/USDC conversion fee; AUSD inherits Agora's. Multi-asset settlement reduces single-issuer concentration.
- **Anemoy Capital SPC Limited (BVI)** — fund issuer of record. The legal wrapper that holds the underlying CLOs. BVI insolvency or regulatory action against Anemoy would constitute an existential risk for token holders.
- **Janus Henderson** — sub-advisor; selects and manages the CLO portfolio.
- **J.P. Morgan** — current custodian and traditional broker per rwa.xyz. Custodian/broker failure remains an offchain dependency.
- **Trident Trust** — **two roles on JAAA, both gating onchain state**: (1) fund administrator (**Trident Trust Company (Cayman) Ltd** per the on-chain pool metadata) computes NAV daily; (2) KYC/AML service provider for Anemoy (per [rwa.xyz](https://app.rwa.xyz/assets/JAAA)) — Trident performs the underlying identity/compliance review that gates which addresses Anemoy/the pool manager adds to the `FullRestrictions` allowlist. rwa.xyz also lists a sister BVI entity (**Trident Trust Company (B.V.I.) Limited**), likely registered agent / corporate services for Anemoy SPC at the fund's BVI jurisdiction. Trident Trust group is an independent fund-services firm with operations in 25 jurisdictions globally.
- **MHA Cayman** — fund auditor.
- **Sky / Grove** — until recently the largest single JAAA holder ($1B at launch). Grove redemption flow is the largest single-counterparty risk to JAAA's onchain TVL stability.

## Operational Risk

- **Team transparency:** **Centrifuge Network Foundation** is the corporate governing body ([centrifuge.foundation](https://www.centrifuge.foundation/)). Centrifuge has a public engineering team led by Lucas Vogelsang (CEO) and Martin Quensel (co-founder). Anemoy team and Janus Henderson representatives are public institutional figures.
- **Documentation:** Centrifuge V3 has thorough developer documentation at [docs.centrifuge.io](https://docs.centrifuge.io/developer/protocol/overview/). JAAA-specific investor documentation lives at [anemoy.io/funds/jaaa](https://www.anemoy.io/funds/jaaa), [rwa.xyz/JAAA](https://app.rwa.xyz/assets/JAAA), and the current public metadata, which discloses all 36 CLO positions by CUSIP/ISIN and market value.
- **Legal structure:**
  - Centrifuge: Centrifuge Network Foundation, **Cayman Islands** (per Centrifuge team confirmation; supersedes the earlier "Switzerland per press kit" reference, which was stale).
  - JAAA fund: BVI Professional Fund issued by Anemoy Capital SPC Limited, regulated by the BVI FSC under the Securities and Investment Business Act.
- **Incident response:** No public incident-response playbook found, but Guardian-pause and TokenRecoverer flows exist on-protocol. No production incidents have been observed to test response.

## Monitoring

The most consequential signals for JAAA risk are (a) governance Safe actions, (b) the daily NAV push and pool-manager state, and (c) protocol-wide pause/upgrade state. Monitor at least daily for items 1–3; weekly for 4–5.

1. **NAV freshness** — Track the Ethereum Spoke's [`markersPricePoolPerShare(poolId, scId)`](https://etherscan.io/address/0xEC3582fcDc34078a4B7a8c75a5a3AE46f48525aB#readContract) and use its first return value as the timestamp of the share price consumed on Ethereum. Track Hub publications separately through `ShareClassManager.UpdatePricePoolPerShare` to distinguish a late publication from propagation delay. The vault's `priceLastUpdated` can mask share-price staleness because it uses the newer of the share and asset markers.
   - **Observed ages:** at push time, ages were 7.7–32.2h on Tuesday–Friday and 67–73h on Mondays.
   - **Freshness breaches:** Alert at **price age >96h** and record when the price becomes fresh again. The August 7–October 26 **Hub** history has three intervals above 96h: [August 18](https://etherscan.io/tx/0x9327dad2197c8c5d19b6b86d221b410a0f8333b9924f455d73ca3ddcf2824cd8) (16m 35s), [September 7–9](https://etherscan.io/tx/0x535b58b84c2abcae27b18408e51f64f9d2a24bbb9ab5fadbac9527d63239ef2e) (35h 39m 46s), and [October 26](https://etherscan.io/tx/0x3ac515780b253411fe2519082a81d06251708b1993bf401374db46a49dd74b43) (46m 23s), all UTC. The September 8 publication remained stale on arrival. This history met both frequency and duration conditions in the report's reassessment trigger. Measure vault-side intervals from Spoke markers.
   - **Missed pushes:** Alert if two consecutive weekdays pass without a Hub price update. Intraday publication times vary. The Sunday October 11 push published the prior Friday's price.
   - **Non-standard timestamps:** flag any `computedAt` that is not 12:00 UTC (three occurrences, all ~23:00 UTC). Compare `convertToAssets(vault, 1e6)` against rwa.xyz NAV daily; divergence > 0.5% warrants investigation. Also alert on any single push moving the price by > 0.25%. The largest move from 2026-08-07 to 2026-10-26 was −0.068%.

2. **JAAA share supply vs. PoolEscrow + fund NAV** — `IERC20(JAAA).totalSupply()` should track Anemoy's published fund NAV (offchain). PoolEscrow USDC balance [`0x040170aA9AAa916c2e8135777a31f17C440BA52a`](https://etherscan.io/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a) ≠ total backing — it is operational float only. Sudden unexplained supply changes (no corresponding `requestDeposit`/`requestRedeem` activity) are a critical red flag.

3. **Root pause state** — `Root.paused()` on [`0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f`](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f). Any `Pause` event = stop new flows.

4. **Governance Safe transactions** — monitor on-chain transaction submission to:
   - V3.1+ Safe [`0x9711730060C73Ee7Fcfe1890e8A0993858a7D225`](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) (4-of-9) — sole live admin path to Root
   - Pool Manager Fordefi MPC wallet [`0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec`](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) — sole JAAA Hub manager; flag *any* outgoing tx, especially calls into `Hub` / `AsyncRequestManager` / `Spoke`
   - BalanceSheet manager Safes [`0x02eb…5bc7`](https://etherscan.io/address/0x02ebc43f723b4b5e433fe7edb6d9475f13f75bc7) and [`0x5684…5bfa`](https://etherscan.io/address/0x5684d912f0eb115ff6538c680ff00a5088035bfa), plus the EOA and OnOfframpManager listed under Mint Authority. Watch `TransferSharesFrom` events on BalanceSheet for poolId `281474976710663` (force-transfers).

5. **Root Rely / Deny events** — log `Rely(address)` and `Deny(address)` on Root. Any new ward added to Root is by definition a new governance principal; should match a known protocol upgrade announcement.

6. **HubRegistry.UpdateManager events on the *current* registry** — `UpdateManager(uint64 poolId, address manager, bool canManage)`, topic0 `0x34d7bc620a98c7bbfc3e91245b8fd8cb1812543d39dffb55d1aafc6a44e3cdab`, on the current registry [`0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93`](https://etherscan.io/address/0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93). Filter on poolId topic = `0x0000000000000000000000000000000000000000000000000001000000000007` (= 281474976710663). Any new manager registered = change to who can set JAAA price / issue shares. **Do not watch the legacy registry** [`0x12044…f52cb`](https://etherscan.io/address/0x12044ef361Cc3446Cb7d36541C8411EE4e6f52cb) — it is no longer authoritative under the current Hub.
   Also watch **BalanceSheet** [`0x12a1…f43e`](https://etherscan.io/address/0x12a110cE5f0FC871cC72Bc7ECaF35cf39DD0f43e) for the same topic0 with poolId topic `0x…01000000000007`, and decode Fordefi `Hub.updateBalanceSheetManager` calls. Any new BalanceSheet manager on Ethereum gains escrow-withdrawal, issuance and force-transfer powers immediately. Also watch BalanceSheet `Withdraw` (topic0 `0x297c3058c5ac32779ab4c5df5de48ae20b71761fc76b5fe0e587869b8767861e`) for JAAA.

7. **Aggregate cross-chain JAAA supply** — could use offchain data [rwa.xyz/JAAA](https://app.rwa.xyz/assets/JAAA).

8. **Anemoy / Janus Henderson disclosures** — periodic fund attestations / factsheets (if/when Anemoy publishes them — TODO to confirm cadence).

9. **Guardian pause/upgrade events** — `pause()`, `unpause()`, `scheduleUpgrade()`, `cancelUpgrade()` on both ProtocolGuardian contracts.

10. **Pool-scoped adapter changes and v3.3 policy activation** — log `SetAdapters` on [`MultiAdapter`](https://etherscan.io/address/0x35C837F0A54B715a23D193E1476BFC9BC30073BE) for poolId `281474976710663`. Decode `Hub.setAdapters` calls from the Fordefi manager. Alert on any adapter address outside the known LayerZero / Axelar / Chainlink adapters, or any threshold below 2. Separately, watch for a v3.3 Hub / `StdHubPolicy` / `Supervisor` installation for JAAA; this is a score-relevant event (see Reassessment Triggers).

11. **Escrow EOAs for non-Centrifuge chains (inferred backing)** — JAAA balances of the Stellar escrow [`0xf26e…4836`](https://etherscan.io/address/0xf26efa5b4a207f63fdd8bb881ca789ded2ab4836) and the Solana-sized holder [`0x5d2c…d03b`](https://etherscan.io/address/0x5d2c428e04f3a10b963f5c8f216071ddcdbdd03b) should track rwa.xyz's Stellar and Solana supply.

12. **PoolEscrow USDC flow** — reconcile every USDC `Transfer` out of PoolEscrow against BalanceSheet `Withdraw` events or a redeem fulfilment; `TransferOnly` withdrawals emit only PoolEscrow `AuthTransferTo`. Watch `Transfer` events on USDC from/to [`0x040170aA9AAa916c2e8135777a31f17C440BA52a`](https://etherscan.io/address/0x040170aA9AAa916c2e8135777a31f17C440BA52a). Large outflows without corresponding redemption requests warrant investigation.

Recommended frequency: daily for NAV / Safe / pause monitoring; weekly for aggregate supply reconciliation.

## Appendix: Contract Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         GOVERNANCE / TIMELOCK LAYER                         │
│                                                                             │
│   V3.0 Safe (4/8)          V3.1+ Safe (4/9)        OpsSafe                  │
│   0xD9D3…7e7FD             0x9711…7D225            0xd214…dAd16             │
│   [DORMANT]                     │                       │                   │
│        │                        ▼                       ▼                   │
│        ▼                   ProtocolGuardian         OpsGuardian            │
│   ProtocolGuardian          (current) 0xCEb7…35c6    0x0555…d0dE            │
│   (V3.0) 0xfee1…3157                │                      │                │
│   [DENIED on Root,                  │                      │                │
│    block 24376326]                  ▼                      │                │
│                              Root (48h delay)              │                │
│                              0x7Ed4…368f                   │                │
└──────────────────────────┬─────────────────────────────────┴────────────────┘
                           │ wards = master admin
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          PROTOCOL CORE (V3)                                 │
│                                                                             │
│   Hub (V3.0, legacy)        HubRegistry (current)     Hub (V3.1+, current)  │
│   0x9c84…7098               0x19f46…ADE93 ◀─────────▶ 0xA4A7…1953           │
│   [governance retired]      JAAA manager:                                   │
│                             0x7bf090b9…02ec (sole Fordefi MPC)              │
│                             (legacy HubRegistry 0x1204…f52cb retains stale  │
│                              pool data but is not consulted by current Hub) │
│                                          ▲                                  │
│                                          │ 2/2: LZ+Axelar or LZ+CCIP        │
│                                          │ MultiAdapter (current)           │
│                                          │ 0x35C8…73BE                      │
│                                          ▼                                  │
│   Spoke (Ethereum)               BalanceSheet (V3.1 acctg)                  │
│   0xEC35…525aB                   0x12a1…f43e                                │
│        │                                                                    │
│        ▼                                                                    │
│   AsyncRequestManager (ERC-7540, price cache)                               │
│   0xF482…761Ae                                                              │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              JAAA POOL (poolId 281474976710663)                             │
│                                                                             │
│  Fordefi Pool Manager MPC    FullRestrictions hook                          │
│  0x7bf0…02ec ───────────────▶ 0x3C5E…80A7 (allowlist)                       │
│        │                                                                    │
│        │ sets price / approves issuance                                     │
│        ▼                                                                    │
│  AsyncVault ───── share() ──▶ JAAA Tranche (ERC-20, 6dp)                    │
│  0x4880…780b                  0x5a0F…cf64                                   │
│        │                                                                    │
│        │                                                                    │
│        ▼                                                                    │
│  PoolEscrow (operational stablecoin float)                                  │
│  0x0401…a52a                                                                │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │ (offchain settlement)
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        OFFCHAIN — JANUS HENDERSON / ANEMOY                  │
│                                                                             │
│   Anemoy Capital SPC (BVI Professional Fund — issuer of record)             │
│         │  ├── Sub-advisor: Janus Henderson (CLO portfolio management)      │
│         │  ├── Custodian / broker: J.P. Morgan (CLO holdings)               │
│         │  ├── Administrator: Trident Trust (NAV computation)               │
│         │  ├── Auditor: MHA Cayman                                          │
│         ▼                                                                   │
│   Portfolio of AAA-rated, floating-rate CLO tranches                        │
└─────────────────────────────────────────────────────────────────────────────┘

Parallel deRWA wrapper pool (poolId 281474976710659):
  AsyncVault 0x4865…4c9c → deJAAA token 0xAAA0…82Cc (18dp) → FreelyTransferable
  hook 0x9AAb…1147 — freely transferable, distributed onto DEXes /
  lending markets (Aave Horizon, Falcon, 3F/Morpho).
```

### Appendix: Investor Deposit Flow (ERC-7540 async)

The deposit path is **two-phase**: (1) the investor locks the subscription stablecoin (USDC / AUSD / USDT) into PoolEscrow and registers a pending request, (2) on the next batch, the sole Fordefi Hub manager sets a price and approves/issues against that price. Steps 1–3 are user-initiated; steps 4–7 are pool-manager-initiated; step 8 is again user-initiated. On Ethereum, Hub→Spoke calls execute synchronously. On non-Hub chains, the leg is bridged through the configured cross-chain adapters. This snapshot verifies the **2-of-2** MultiAdapter configuration for inbound messages to Ethereum.

```
INVESTOR DEPOSIT — ERC-7540 ASYNC FLOW (JAAA on Ethereum)

╭─── 1. ALLOWLIST (one-time) ──────────────────────────────────────────────╮
│  Fordefi Pool Manager MPC → FullRestrictions hook 0x3C5E…80A7                  │
│  .updateMember(investor) — KYC-gated, off-chain check happens upstream  │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                                  ▼
╭─── 2. REQUEST DEPOSIT (investor) ────────────────────────────────────────╮
│  Investor → AsyncVault 0x4880…780b .requestDeposit(assets, ctrl, owner) │
│      → AsyncRequestManager 0xF482…761Ae .requestDeposit                 │
│          • pulls `assets` USDC from investor into PoolEscrow 0x0401…a52a│
│          • increments pendingDepositRequest[poolId][scId][user]         │
│          • emits DepositRequest message (Hub-chain handler)             │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                                  ▼
╭─── 3. PENDING (no shares minted yet — investor holds a claim) ───────────╮
│  PoolEscrow now custodies the USDC.                                     │
│  No JAAA exists for this request until the manager processes the batch. │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                       ── Daily off-chain step ──
                       Anemoy + Trident Trust
                       compute true fund NAV
                                  │
                                  ▼
╭─── 4. PUSH PRICE (pool manager) ── ★ UNBOUNDED ──────────────────────────╮
│  Manager → Hub 0xA4A7…1953 .updateSharePrice(                            │
│      poolId, scId, pricePoolPerShare, computedAt)                        │
│  → ShareClassManager 0xaFFC…9BEf .updateSharePrice                       │
│      • Checks: share class exists; computedAt ≤ block.timestamp          │
│      • NO upper bound, NO deviation cap, NO timelock                     │
│  → (if feeHook set) feeHook.accrue() — JAAA: not currently set           │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                                  ▼
╭─── 5. NOTIFY SPOKE (same tx on Ethereum) ────────────────────────────────╮
│  Manager → Hub .notifySharePrice(poolId, scId, chainId)                 │
│  → MessageDispatcher 0xf837…30B27 .sendNotifyPricePoolPerShare           │
│      • chainId == localCentrifugeId  → SYNCHRONOUS:                     │
│           Spoke 0xEC35…525aB .updatePricePoolPerShare(...)              │
│           → Spoke share-price marker updated                          │
│           → convertToAssets() now returns new NAV immediately           │
│      • else → async cross-chain adapter                                 │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                                  ▼
╭─── 6. APPROVE BATCH (pool manager) ──────────────────────────────────────╮
│  Manager → Hub .approveDeposits(poolId, scId, pricePoolPerAsset)        │
│  Locks the price at which queued USDC will be converted into shares.    │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                                  ▼
╭─── 7. ISSUE & FULFILL (pool manager) ────────────────────────────────────╮
│  Manager → Hub .issueShares(poolId, scId, navPerShare)                  │
│  → AsyncRequestManager .fulfillDepositRequest                            │
│      • Locks state.depositPrice per user (so price at fulfilment is     │
│        the price the user later mints against)                          │
│      • Increments maxMint[user] = pendingDepositRequest * 1/price       │
│      • Pending request cleared                                          │
╰──────────────────────────────────────────────────────────────────────────╯
                                  │
                                  ▼
╭─── 8. CLAIM SHARES (investor) ───────────────────────────────────────────╮
│  Investor → AsyncVault .mint(shares, receiver)                          │
│  → AsyncRequestManager .mint                                            │
│      • Computes assets-out = shares * state.depositPrice (locked)       │
│      • JAAA Tranche 0x5a0F…cf64 mints `shares` to receiver              │
│      • Subject to FullRestrictions hook (receiver must be allowlisted)  │
╰──────────────────────────────────────────────────────────────────────────╯

Price-update propagation summary:
  • On Ethereum (Hub chain): steps 4 + 5 land in ONE transaction.
    convertToAssets() and any fulfilment that follows use the new price
    in the same block. There is no inspection window.
  • Pending-batch users: get whatever price the manager sets in step 6
    (approveDeposits) and step 7 (issueShares) — also manager-chosen,
    also unbounded.
  • Already-minted JAAA: only affected via convertToAssets() readbacks
    (e.g., lending markets pricing collateral). The shares themselves
    are fungible ERC-20 — their *interpretation* changes, not balances.

Redemptions mirror this flow in reverse (requestRedeem →
approveRedeems → revokeShares → withdraw); the same manager-set
prices apply to each redeem batch.
```

### Appendix: Pool-Manager Capability Matrix

Fordefi multiuser MPC wallet `0x7bf090b9…02ec` is the **sole current Hub manager** for JAAA. The former 3-of-8 Safe was removed on 2026-06-19. The table below enumerates what Fordefi can do without further governance approval. "Bounds" refers to onchain validation only; the worst-case column assumes the attested MPC policy is bypassed or compromised.

| # | Capability | Method (caller → contract) | Onchain bounds / checks | Reversibility | Worst-case if pool-manager principal is compromised |
|---|---|---|---|---|---|
| 1 | **Set JAAA NAV to any value** | `Hub.updateSharePrice(poolId, scId, pricePoolPerShare, computedAt)` → `ShareClassManager.updateSharePrice` | Pool exists; `computedAt ≤ block.timestamp`. **No upper bound, no deviation cap, no timelock, no per-epoch limit.** | Irreversible for any fulfilment that prices against it. | Mis-price the fund up or down arbitrarily. Morpho consumes a Chronicle-attested value, but the reviewed adapter does not provide a dynamic deviation bound against the canonical Centrifuge price. |
| 2 | **Notify Spoke of new price** | `Hub.notifySharePrice(poolId, scId, chainId)` → `MessageDispatcher.sendNotifyPricePoolPerShare` | Same-chain → synchronous `Spoke.updatePricePoolPerShare`. Cross-chain → async via MultiAdapter. | Same as (1). | Propagates the mis-price to lending markets and to other chains. |
| 3 | **Approve a deposit batch at chosen price** | `Hub.approveDeposits(poolId, scId, pricePoolPerAsset)` | Manager-set price; pool exists. **No price bound.** | Irreversible once shares are issued in step (4). | Approve a self-deposit at near-zero USDC/JAAA price, minting huge JAAA against a small USDC outlay (combined with (1)/(4)). |
| 4 | **Issue (mint) shares against approved batch** | `Hub.issueShares(poolId, scId, navPerShare)` → `AsyncRequestManager.fulfillDepositRequest` | Approved batch exists; manager-set navPerShare. **No bound.** | Irreversible. | Mint JAAA tokens to depositors (themselves) far in excess of the USDC they queued. |
| 5 | **Approve a redeem batch at chosen price** | `Hub.approveRedeems(...)` | Manager-set price; pool exists. **No price bound.** | Irreversible once USDC is paid out in (6). | Pay out near-zero USDC for redeemed shares (other users' redeems get robbed). |
| 6 | **Revoke (burn) redeemed shares and pay USDC** | `Hub.revokeShares(...)` → `AsyncRequestManager.fulfillRedeemRequest` | Approved redeem batch exists. | Irreversible. | Pair with (5) for redemption value extraction. |
| 7 | **Force-cancel any investor's pending deposit** | `Hub.forceCancelDepositRequest(...)` | Pool-manager auth only. | Reversible — investor can re-request. | Eject pending investors before a price manipulation. |
| 8 | **Force-cancel any investor's pending redeem** | `Hub.forceCancelRedeemRequest(...)` | Pool-manager auth only. | Reversible. | Trap a redeem request indefinitely (combined with refusal to approve batches). |
| 9 | **Add or remove KYC'd holders** | `Hub.updateMember(...)` → FullRestrictions hook `0x3C5E…80A7` `.updateMember` | Pool-manager auth only. | Reversible. | Freeze specific holders (refuse to allowlist them, or block transfers). |
| 10 | **Update pool metadata / IPFS pointer** | `Hub.updateMetadata(...)` | Pool-manager auth only. | Reversible. | Misleading offchain pool documentation (low direct economic risk). |
| 11 | **Add or remove pool managers (including itself)** | `Hub.updateHubManager(poolId, who, canManage)` → `HubRegistry.updateManager` | `_isManager(poolId)` only. Fordefi can grant or revoke manager status without a timelock or governance check. | Adding an attacker is reversible only while a legitimate manager remains; self-removal would require the Root governance path to restore a manager. | Compromised Fordefi adds an attacker-controlled co-manager or removes itself after delegation; protocol governance is the remediation path. |
| 12 | **Replace the JAAA pool's cross-chain adapter set** | `Hub.setAdapters(poolId, centrifugeId, localAdapters, remoteAdapters, threshold, recoveryIndex, refund)` → `MultiAdapter.setAdapters` + `SetPoolAdapters` message | `_isManager(poolId)` only; any adapter addresses, `threshold ≤ quorum`. **No allowlist, no timelock.** Used 2026-08-13, 2026-09-17 and 2026-09-30. | Reversible by the manager. | Install a manager-controlled adapter at 1 / 1 on any JAAA route and forge inbound pool messages (e.g. share transfers that mint on Ethereum). This bypasses the LayerZero + Axelar/CCIP 2-of-2 quorum. |
| 13 | **Appoint or remove BalanceSheet managers → withdraw PoolEscrow funds** | `Hub.updateBalanceSheetManager(poolId, centrifugeId, who, canManage, refund)` → (Ethereum, synchronous) `BalanceSheet.updateManager`; the appointee then calls `BalanceSheet.withdraw(..., receiver, amount[, mode])` | `_isManager(poolId)` only; **no timelock**. `Full` mode is capped at accounted unreserved balance (29,921.01 USDC at snapshot). `TransferOnly` mode is capped only by the escrow's raw balance (3,718,009.78 USDC). Simulated successfully at block 26,278,888. | Irreversible once transferred. | Appoint an attacker-controlled manager (or itself) and sweep the entire PoolEscrow stablecoin float, including USDC reserved for pending requests, to any address. See [Escrow withdrawal route](#escrow-withdrawal-route). |

**What the pool manager *cannot* do directly** (verified by reading Hub / Spoke / Tranche / Root source on Etherscan):

- **Call `Tranche.mint` directly.** Fordefi itself is not a token ward or a BalanceSheet manager. It reaches issuance through the Hub/Spoke batch path. However, it can appoint itself or another address as a BalanceSheet manager without delay (row 13), which then reaches `BalanceSheet.issue`, `transferSharesFrom` and `withdraw` directly.
- **Bypass the 48h Root timelock or Guardian pause.** Root ward changes, protocol upgrades, global adapter wiring and TokenRecoverer authorization all go through Root, which the pool manager is not on. *Pool-scoped* adapter sets are the exception: they are a manager power (row 12 above).
- **Pause the protocol.** Pause/unpause are Guardian-only (`ProtocolGuardian` + `OpsGuardian`).
- **Mutate other pools.** All Hub functions in the table are scoped by `poolId` via `_isManager(poolId)`, which reads `HubRegistry.manager(poolId, msg.sender)`. JAAA's manager has no privileges on deJAAA or any other Centrifuge pool.

### Appendix: Centrifuge JAAA vs NYSE JAAA — Holdings Comparison

Citation for the Overview's "Centrifuge JAAA ≠ NYSE JAAA" note. They share a sub-advisor (Janus Henderson Global Securitized team) and an investment mandate (AAA-rated floating-rate CLO tranches) but hold **different specific tranches**.

**Sources:** Centrifuge JAAA — full current holdings list from the onchain pool-metadata pointer [`bafkrei…cufq5m`](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m). NYSE JAAA — top 25 visible at [stockanalysis.com/etf/jaaa/holdings](https://stockanalysis.com/etf/jaaa/holdings/) (data via Finnhub, snapshot 2026-05-29); positions 26–604 are subscriber-gated.

#### Aggregate profile

| Metric | Centrifuge JAAA | NYSE JAAA |
|---|---|---|
| Total positions | **36 CLO tranches** | **604** |
| Total portfolio value | **~$577.33M** in current metadata (priced 2026-09-22); rwa.xyz asset value ~$582.86M | **~$21B** |
| #1 position weight | **5.2%** (ARES 2022-64A AR2) | **1.10%** (cash) / top CLO **0.91%** (KKR 35A) |
| Top 5 cumulative | **~19.8%** | **~4.1%** |
| Cash sleeve | **No cash row in current metadata** | 1.10% |

Centrifuge JAAA remains more concentrated than the NYSE ETF: 36 positions, a 5.2% largest weight, and ~19.8% in the top five. A full current exact-overlap comparison is not possible from the NYSE ETF's public top-25-only view; the legal and portfolio separation is independently established by the two products' disclosures.

---

## Risk Summary

### Key Strengths

- **Heavy and ongoing audit cadence:** 30+ V3 engagements in ~20 months from Cantina/Spearbit, yAudit/Electisec, Sherlock, BurraSec, xmxanuel, Recon and Certora formal verification, plus a Sherlock public contest — far above the median for tokenized-RWA protocols. Active Cantina bug bounty with $250k Critical payout.
- **Institutional-grade offchain stack:** Janus Henderson (subadvisor), Anemoy (BVI-regulated manager), J.P. Morgan (custodian/traditional broker), Trident Trust (administrator), MHA Cayman (auditor), and Circle (crypto custody).
- **Best-in-class collateral class for tokenized RWA:** AAA-rated floating-rate CLO tranches — top of the credit stack, low historical loss rates, large institutional secondary market.
- **Material onchain protection:** 48h Root timelock, Guardian pause (no delay), a single live 4-of-9 ProtocolAdminSafe (the legacy V3.0 4-of-8 path is `Deny`'d on Root at block 24376326), and a **2-of-2 MultiAdapter quorum on all eight configured inbound routes to Ethereum**. LayerZero V2 is paired with Axelar on Base/Arbitrum/Avalanche/BNB and with Chainlink CCIP on Monad/Pharos/X Layer/Arc. The quorum is pool-manager-configurable (see Key Risks).
- **Fund-data publication:** The dated pool holdings and administrator NAV provide visibility into the offchain book. [Chronicle's dashboard](https://chroniclelabs.org/dashboard/proof-of-asset/janus-henderson-anemoy-aaa-clo-fund) publishes technically checked third-party data for comparison.
- **Significant institutional adoption:** Grove ($1B initial seed), Aave Horizon (~$100M in first week), Falcon Finance, 3F/Morpho — demonstrates real demand and provides secondary liquidity routes via the deJAAA wrapper.

### Key Risks

- **The sole Fordefi pool manager has unbounded NAV-push authority.** It can set NAV to any value and add another Hub manager without an onchain bound or timelock. Removing the former Safe reduced independent compromise paths because the old authorities were parallel, but the remaining MPC threshold is not independently visible onchain.
- **NAV is admin-pushed, not onchain-derived, and the planned guardrails are not yet active for JAAA.** Underlying CLOs are offchain. Chronicle improves transparency, and Morpho uses Chronicle's published feed, but neither bounds the canonical JAAA Hub price at the protocol contract level. Centrifuge v3.3's `StdHubPolicy` (price drift/jump bounds, timelocked out-of-policy actions with sentinel veto) shipped on 2026-09-29. It is opt-in and not installed for JAAA on the live Hub.
- **Mint-without-backing is technically possible through multiple routes.** Root, Spoke, and BalanceSheet are direct token wards; Fordefi can issue through Hub, and three unrestricted BalanceSheet managers (two Safes, one EOA) can call its pool-scoped issuance route. The same three managers can also force-transfer any holder's JAAA via `transferSharesFrom`.
- **PoolEscrow float can be withdrawn outside redemptions.** Unrestricted BalanceSheet managers can call `BalanceSheet.withdraw` to any receiver. `TransferOnly` mode bypasses escrow reservations, and a simulation swept the full 3,718,009.78 USDC at the snapshot block. Fordefi can appoint new BalanceSheet managers via `Hub.updateBalanceSheetManager` with no timelock.
- **Pool manager controls the bridge quorum.** `Hub.setAdapters` lets the Fordefi manager replace any JAAA route's adapter set with arbitrary addresses and any threshold, without a timelock. The 2-of-2 LayerZero + Axelar/CCIP quorum is therefore no stronger than the manager key.
- **Opaque escrow EOAs for non-Centrifuge chains.** ~83.5M Ethereum JAAA (~31% of Ethereum supply) sits in two EOAs whose balances match the Stellar (labelled escrow) and Solana supplies. Any backing relationship is inferred, and their control and the Solana mechanism are not publicly attested.
- **Highly concentrated holder base.** rwa.xyz reports 33 holders and ~$582.86M asset value. Grove's ALMProxy held 45.9% of Ethereum supply at the snapshot. A single institutional redemption can still exceed onchain float and force delayed fulfilment or offchain CLO sales.
- **Multiple offchain trust principals — with a Trident dual-role concentration.** Failure or adversarial action by Anemoy, Janus Henderson, J.P. Morgan, Trident Trust, or the BVI regulatory environment is existential for holders. Trident remains both fund administrator and KYC/AML provider.
- **Continuous code change.** V3.1 went live in Feb 2026. V3.2 (Jul 2026) and V3.3 (Sep 2026) are released but not yet activated for JAAA, so a substantial migration (Spoke split, BalanceSheet removal, `ShareTokenRegistrar` re-warding the token) is still ahead.
- **Pool manager signer identities not publicly disclosed.** Standard for institutional-RWA, but reduces verifiability of "who can move my money."
### Critical Risks `[If Any]`

- **Unbounded NAV-push function + full pool-management API behind one opaque MPC authority.** Fordefi [`0x7bf090b9…02ec`](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) is now the sole JAAA Hub manager and can call `updateSharePrice`, batch issuance/redemption functions, allowlist updates, and `updateHubManager` without a timelock. `ShareClassManager.updateSharePrice` checks only that the share class exists and `computedAt <= block.timestamp`; there is no deviation cap, per-epoch limit, or Guardian pause on large changes. Fordefi can also replace JAAA's cross-chain adapter set unilaterally. Chronicle remains an external attestation layer, not an enforced bound on this direct path. v3.3's policy layer would address these powers, but it is not installed for JAAA.

---

## Risk Score Assessment

**Scoring Guidelines:**

- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [x] **Unverified contract source** — PASS. The [source-verification table](#assessed-ethereum-contract-source) links verified explorer source for the assessed Ethereum JAAA contracts, distinguishes full and partial matches, and records the active Safe proxies' verified singleton.

- [x] **No audit** — PASS → not triggered (30+ audits from multiple top firms).
- [x] **Unverifiable reserves** — PASS. The [issuer factsheet](https://gateway.pinata.cloud/ipfs/QmcWwvqnoUkH1bMYktnMdEywmUkUeK3PPex2i763zVNUmm), [dated holdings disclosure](https://ipfs.centrifuge.io/ipfs/bafkreihnac3pa5qpp2f2xfdpd5qp2xxmdimajkvkduokn6ue7bmacufq5m), and fund-admin NAV provide a transparent offchain reporting path with named custody, administration and audit providers. A signed custody statement and a same-date reconciliation of assets, liabilities and share supply were unavailable for this review.
- [x] **Total centralization** — PASS at the protocol level. Root's live admin path uses a 4-of-9 Safe. The single registered JAAA Hub manager uses a multiparty Fordefi policy according to Centrifuge. Its threshold is unverified onchain. The direct BalanceSheet EOA and 2-of-7 Safe have powerful pool-scoped roles that increase the Governance score.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits & Security Reviews**

- **Coverage:** 30+ V3 engagements from Cantina/Spearbit (top firm), yAudit/Electisec (top firm), Sherlock, BurraSec, xmxanuel, Recon and Certora formal verification, plus a Sherlock public contest.
- **Bug bounty:** Active Cantina program, $250k max Critical. This sits between the $200K bracket (score 2) and $1M bracket (score 1).
- **Surface area:** Multi-chain protocol with Hub/Spoke, async ERC-7540, double-entry onchain accounting, transfer hooks — moderate-to-high complexity.

→ **Subcategory A score: 1.5** — well above the "≥3 audits by top firms" tier-1 threshold (we have two top firms plus three reputable independents plus a public contest), but held back from a clean 1.0 by (a) the $250K bounty cap sitting below the $1M tier-1 threshold and (b) the genuinely large attack surface (multi-chain Hub/Spoke + ERC-7540 + cross-chain messaging + multiple hook variants).

**Subcategory B: Historical Track Record**

- **Time in production:** Centrifuge V3 has been live ~15 months (since 2025-07-24); JAAA is ~18 months from fund inception. This is within the 1–2 year band.
- **Scale:** JAAA asset value is ~$582.86M (rwa.xyz, 2026-10-26), after ranging from ~$437.9M (May 2026) to ~$688.24M (July 2026). Centrifuge protocol TVL peaked at ~$1.991B (2026-04-24) but is no longer tracked by DefiLlama.
- **Incidents:** None.

→ **Subcategory B score: 2.0** — 1–2 years in production, with sustained scale well above the $50M threshold (and above $100M). The score is held at 2 rather than 1 because V3 has not reached two years.

**Audits & Historical Score = (1.5 + 2.0) / 2 = 1.75**

**Score: 1.75/5**

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

- One live ProtocolAdminSafe (4-of-9) behind a 48h Root timelock + Guardian Zodiac delay (docs cite ~24h, not verified onchain). V3.0 Guardian denied on Root at block 24376326 — no dual-Safe issue.
- Pool Manager (Hub-level) has **one registered principal**: Fordefi multiuser MPC `0x7bf090b9…`, treated as multi-party threshold control per Centrifuge's attestation. Removing the former 3-of-8 Safe reduced parallel attack paths but also removed independently verifiable onchain threshold/redundancy.
- The 48h Root delay applies to protocol-level administration. The JAAA Hub manager can appoint BalanceSheet managers, change allowlist settings and replace bridge adapters and thresholds immediately. An EOA and two Safes have unrestricted BalanceSheet roles, including share issuance and authority over settlement float.

→ **Subcategory A: 4.0** — Pool-level managers can change JAAA configuration and control funds without a timelock. The EOA and 2-of-7 Safe fit the weaker-controls end of the rubric. The 4-of-9 Safe and Root timelock provide stronger controls for protocol-level administration.

**Subcategory B: Programmability**

- **NAV/price is admin-controlled with no contract-level bounds.** The sole Fordefi manager can set JAAA NAV to any value. `ShareClassManager.updateSharePrice` checks only share-class existence and `computedAt <= block.timestamp`; there is no upper bound, deviation cap, per-epoch limit, or timelock.
- **Price comparison:** Fund-admin NAV and [Chronicle's published fund data](https://chroniclelabs.org/dashboard/proof-of-asset/janus-henderson-anemoy-aaa-clo-fund) provide visibility into the valuation. The manager's Hub update remains unconstrained by these publications.
- **Released but inactive guardrails:** the previously announced pool-management timelock, price circuit breaker and volume-based circuit breaker shipped in [v3.3.0](https://github.com/centrifuge/protocol/releases/tag/v3.3.0) on 2026-09-29 as `StdHubPolicy` + `Supervisor` + `BridgeCircuitBreaker`. They are opt-in per pool and **not active for JAAA**: the live Hub has no policy hook, and Fordefi still calls `updateSharePrice` directly. The Reassessment Triggers section captures the conditions for re-scoring.
- **Bridge quorum is manager-configurable:** `Hub.setAdapters` lets the pool manager replace JAAA's adapter set and threshold without a timelock.
- Issuance/redemption is async — the pool manager approves batches at prices the manager itself sets (`approveDeposits/approveRedeems → issueShares/revokeShares`), not fully programmatic.
- Onchain accounting layer (BalanceSheet) is programmatic; underlying valuation is not. JAAA is not routed through the V3.2 SimplePriceManager / NAVManager (`navHook(poolId) = 0x0`), so the only price input is the manager push.
- No transparency on parameter changes beyond raw onchain events; no public preview/queue of price updates before they land.

→ **Subcategory B: 3.5** — Issuance and redemption use programmatic accounting and cash flows after batch approval. NAV calculation is offchain, and the manager sets the canonical price without bounds. Issuer reporting provides visibility into the fund valuation.

**Subcategory C: External Dependencies**

- **Cross-chain:** **2-of-2 MultiAdapter quorum on all eight configured inbound routes to Ethereum.** LayerZero V2 is paired with **Axelar** on Base, Arbitrum, Avalanche and BNB, and with Chainlink CCIP on Monad, Pharos, X Layer and Arc. The LayerZero leg uses 15 confirmations and a 4-of-5 effective DVN quorum on those inbound routes. X Layer and Arc ran LayerZero-only at 1 / 1 until 2026-09-30. Because the pool manager can reconfigure adapters (see Programmability), the quorum's protection is bounded by the manager key.
- **Non-Centrifuge chains:** Ethereum EOAs hold JAAA balances matching the Stellar (~4.86M, labelled escrow) and Solana (~78.66M, unlabelled) supplies. A backing relationship is inferred, not disclosed, and control of the EOAs is not publicly attested.
- **Stablecoin settlement:** USDC, AUSD and USDT are accepted subscription / redemption assets (current pool metadata).
- **Offchain stack:** Janus Henderson sub-advisor, Anemoy issuer, J.P. Morgan custody/brokerage, Trident Trust admin+KYC (dual role), and MHA Cayman audit.

→ **Subcategory C: 2.5** — 2-of-2 cross-chain quorums with established providers on the Ethereum receive side, plus multi-stablecoin settlement, keep onchain-dependency concentration moderate. The score is held above 2.0 by three factors: the Trident Trust dual-role concentration (see Provability), the opaque Solana/Stellar-matching EOAs (inferred backing), and the fact that bridge security is ultimately bounded by the pool manager's adapter-setting power, which Governance and Programmability already penalize.

**Centralization Score = (4.0 + 3.5 + 2.5) / 3 ≈ 3.33**

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

- 100% backed by an AAA CLO portfolio under J.P. Morgan custody/brokerage. Offchain assets.
- AAA CLOs are high-quality but not blue-chip onchain assets like ETH/WBTC.
- Backing verifiable via periodic Trident Trust NAV + MHA Cayman audit; not real-time onchain.
- Falls between row 3 ("100% collateral, some offchain; mixed/newer protocols; periodic custodian attestation") and row 2 (high-quality DeFi assets, mostly onchain).

→ **Subcategory A: 3.0** — onchain backing chain depends entirely on the regulated offchain attestation, but the asset class is genuinely high-quality and custody is institutional.

**Subcategory B: Provability**

- Reserves are **primarily offchain**. Onchain Tools verify only that the pool manager has pushed a price, not that the price reflects true NAV.
- Reporting: Trident Trust Cayman computes NAV daily and the pool manager publishes it through the Hub. September 22 pool metadata lists 36 CLO positions totaling ~$577.33M in invested assets. rwa.xyz reports ~$582.86M of asset value on October 26. The holdings list excludes cash and uses a different valuation date.
- [Chronicle](https://chroniclelabs.org/dashboard/proof-of-asset/janus-henderson-anemoy-aaa-clo-fund#disclaimer) technically checks third-party data and disclaims auditing or attesting to the underlying assets.
- Verification relies on published holdings, administrator-calculated NAV and named fund service providers. A same-date custody-to-share reconciliation was unavailable for this review.

→ **Subcategory B: 3.0** — Admin-published NAV and position-level disclosure give visibility into a primarily offchain portfolio. The evidence fits row 3. Chronicle's technical checks do not establish independent verification of custody.

**Funds Management Score = (3.0 + 3.0) / 2 = 3.00**

#### Category 4: Liquidity Risk (Weight: 15%)

- **Direct redemption:** Daily through Anemoy, NAV-based, stablecoin-settled. Async — T+0 (10:00 ET cutoff) or T+1 (15:00 ET cutoff) per current metadata; full settlement subject to fund-level liquidity.
- **Observed primary exit:** Centrifuge confirmed [93 redemptions totaling $717.3M](https://governance.aave.com/t/risk-stewards-jaaa-reserve-parameter-update-on-aave-v3-horizon-2026-10-15/25854) from October 10, 2025 through October 5, 2026. Of those, 63 settled T+0, 28 T+1, and two T+2. The largest was $326.9M (43.9% of fund AUM), settled T+2.
- **Large holder impact:** The largest documented exit was paid in two business days. Grove's concentration and the limited cash held in PoolEscrow still leave large exits dependent on fund-level liquidity.
- **Secondary depth and stress:** Executable JAAA exit depth, stressed slippage and settlement times during a prolonged CLO-market dislocation remain unverified.
- The documented settlement times and direct redemption fit the row-2 exit criteria. Unverified secondary market depth and stressed exit capacity warrant an intermediate score.

**Score: 2.5** — Strong observed redemption throughput with remaining uncertainty about stressed exits.

#### Category 5: Operational Risk (Weight: 5%)

- **Team transparency:** Centrifuge team is fully public (Lucas Vogelsang, CEO; Martin Quensel, co-founder). Anemoy and Janus Henderson are public institutional entities with named portfolio managers.
- **Documentation:** Excellent for the protocol. The fund's current public metadata discloses all 36 CLO positions with CUSIP/ISIN/market value, supplemented by Chronicle, Anemoy, and rwa.xyz disclosures. The Solana representation's mechanism and escrow control are not documented publicly.
- **Legal:** BVI Professional Fund issued by Anemoy Capital SPC Limited (regulated by the BVI FSC); Centrifuge Network Foundation is described above as Cayman Islands per team confirmation. Both have identified legal jurisdictions.
- **Audit cadence on the protocol code:** Heavy and ongoing (30+ engagements, see Category 1).

→ **Subcategory score: 1.5** — every transparency dimension (team, docs, holdings, legal) is fully public and well-documented. The remaining friction (Pool Manager signer identities not published; investor letters not public) is standard for institutional-RWA and keeps this from a perfect 1.0.

**Score: 1.5/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 1.75 | 20% | 0.35 |
| Centralization & Control | 3.33 | 30% | 1.00 |
| Funds Management | 3.00 | 30% | 0.90 |
| Liquidity Risk | 2.5 | 15% | 0.375 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Final Score** | | | **2.70/5.0** |

**Optional Modifiers:**

- Protocol live >2 years with no incidents: **not eligible** (V3 is ~15 months old).
- TVL maintained >$500M for >1 year: **not demonstrated** at the JAAA level (asset value fell to ~$437.9M in May 2026; currently ~$582.86M). No modifier applied.

**Final Score: 2.70/5.0** — The weighting uses the unrounded Centralization & Control score (10/3). Governance is 4.0 for immediate pool-level authority and Provability is 3.0 for the limits of offchain reporting. The settlement record supports Liquidity 2.5. The live V3.1 Hub used manager-pushed NAV, its 56 updates included three intervals above 96 hours of age, and the v3.3 guardrails were inactive.

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.00–1.49** | **Minimal Risk** | Approved, high confidence |
| **1.50–2.49** | **Low Risk** | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | Approved with enhanced monitoring |
| **3.50–4.49** | **Elevated Risk** | Limited approval, strict limits |
| **4.50–5.00** | **High Risk** | Not recommended |
| **N/A** | **Not Rated** | Terminal — do not use (exploited or wound down) |

**Final Risk Tier: Medium Risk**

---

## Reassessment Triggers

- **Time-based:** Reassess in **6 months**, or earlier on any subsequent V3.x major release or JAAA migration.
- **AUM-based:** Reassess if reported JAAA fund AUM changes by **30% or more** within 30 days. Use the same source and reporting basis for both observations.
- **Governance:** Reassess on any new `Rely` on Root (new admin principal), any change to the current ProtocolAdminSafe threshold/signer set, or any `UpdateManager` event on the current HubRegistry [`0x19f46…ADE93`](https://etherscan.io/address/0x19f46D8130e610C6C0f0116EA40Fb781dEFaDE93) for poolId `281474976710663` (add/remove of a JAAA Pool Manager — Safe or MPC wallet).
- **Pricing:** Reassess if the JAAA pool migrates to V3.2's onchain `NAVManager`/`PriceManager`, if any single share-price push moves NAV by > 0.25%, or if price age exceeds 96 hours more than once in a 90-day window or for longer than 24 hours.
- **Onchain guardrails activated:** Reassess (Programmability, Governance, External Dependencies) when JAAA migrates to v3.3 and installs `StdHubPolicy` + `Supervisor` (and `BridgeCircuitBreaker`). Before re-scoring, verify the configured share-price drift/jump thresholds, the timelock length, the sentinel set, and that `setAdapters` / manager changes are classified out-of-policy. This is a material score-reducer only if the bounds are tight relative to daily NAV moves (≤ ~0.07% observed).
- **Cross-chain adapter set changes:** Reassess if the active MultiAdapter quorum changes (e.g., an Axelar, Chainlink CCIP or LayerZero V2 adapter is added/removed for the JAAA pool), if `quorum()` is lowered on any supply-carrying destination, or if a `SetAdapters` event fires for poolId `281474976710663`. Reassess if any JAAA route returns to a single adapter or a threshold below 2, or if X Layer (13) or Arc (14) supply becomes material.
- **Counterparty:** Reassess on any material change to Anemoy, Janus Henderson sub-advisory, J.P. Morgan custody/brokerage, Trident Trust administration (admin or KYC role), Chronicle Labs data availability, or MHA Cayman audit relationships.
- **Escrow / non-Centrifuge chains:** Reassess if the Solana or Stellar escrow balances diverge from the reported supply on those chains, or when Anemoy/Centrifuge disclose the Solana mechanism and escrow key control.
- **Incident-based:** Reassess after any Centrifuge protocol exploit, any pause event, any token recovery action via `TokenRecoverer`, or any depeg / NAV-discontinuity > 1%.

## Assessment History

| Date | Score | Change |
|------|------:|--------|
| [May 28, 2026](https://github.com/yearn/risk-score/pull/173) | 2.60 | Initial assessment |
| [July 14, 2026](https://github.com/yearn/risk-score/pull/320) | 2.60 | Refreshed management, TVL/AUM, holdings, custody, mint authority, related contracts, and cross-chain configuration; score unchanged |
| [August 20, 2026](https://github.com/yearn/risk-score/pull/418) | 2.60 | Corrected the MultiAdapter second leg from Chainlink CCIP to Axelar on Base/Arbitrum/Avalanche/BNB (adapter identity read from verified source); documented the inactive X Layer quorum-1 configuration; re-verified the LayerZero DVN set across all ten inbound routes; score unchanged |
| [October 26, 2026](https://github.com/yearn/risk-score/pull/554) | 2.70 | Three Hub freshness breaches, including ~35h 40m after Labor Day. Verified assessed contract source and 2-of-2 Ethereum receive settings. Raised Governance for untimelocked pool authority and Provability for the limits of offchain evidence. Lowered Liquidity after reviewing 93 issuer-confirmed settlements. |
