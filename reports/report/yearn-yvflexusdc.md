# Protocol Risk Assessment: Yearn — yvFlexUSDC

- **Assessment Date:** December 1, 2026
- **Token:** yvFlexUSDC (Flex USDC yVault)
- **Chain:** Ethereum
- **Token Address:** [`0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8`](https://etherscan.io/address/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8)
- **Snapshot:** Onchain reads at Ethereum block [26536830](https://etherscan.io/block/26536830) (December 1, 2026, 17:42 UTC) — the same block as the [Flex report](./flex.md)
- **Final Score: 2.27/5.0**

## Overview + Links

yvFlexUSDC is a **USDC-denominated Yearn V3 vault** (ERC-4626, v3.0.4) that lends USDC into [Flex](./flex.md), a fixed-rate, Liquity-V2-style CDP lending protocol. It is listed on yearn.fi ([vault page](https://yearn.fi/vaults/1/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8)); Kong indexes it as a Yearn V3 vault (`vaultType: 1`, `isHidden: false`, `isRetired: false`). The vault holds **$1,121,972** and is fully deployed (`totalIdle = 0`). **62.3% of debt sits in three Flex Lender strategies**, one per Flex market, and 37.7% sits in [yvUSDS-1](./yearn-yvusds.md):

| Strategy | Allocation | Destination |
|---|---:|---|
| Flex yvUSD/USDC Lender | 38.9% | Flex yvUSD/USDC market |
| USDC to yvUSDS-1 Depositor | 37.7% | yvUSDS-1 (Yearn USDS vault) |
| Flex ysyBOLD/USDC Lender | 17.1% | Flex ysyBOLD/USDC market |
| Flex yvcrvUSD-2/USDC Lender | 6.3% | Flex yvcrvUSD-2/USDC market |

Each Flex strategy deposits USDC into a Flex **Lender** — an ERC-4626 Yearn TokenizedStrategy that lends to borrowers ("Troves") posting yield-bearing USD vault shares as collateral. Lenders earn borrower interest and **absorb bad debt** if a Trove's collateral cannot cover its debt. Flex's markets, Lenders, oracles, governance and collateral chains are assessed in the [Flex report](./flex.md). That report scores the yvUSD/USDC Lender — this vault's largest leg — at 2.57/5.0 (Medium Risk) and treats the other markets as context. This report treats Flex as a dependency and does not re-derive those facts. It covers the vault layer: governance, allocation, the yvUSDS-1 leg, how a vault holder exits, and how Flex risk passes through to vault shares.

**Key architecture:**

- **Vault:** Yearn V3 vault (v3.0.4), an EIP-1167 minimal proxy deployed on May 12, 2026 ([tx](https://etherscan.io/tx/0x5a08eb3db1726f1e3c7720532fbb28f6272ae0b0482c2cefe9f84ea2943c31a8)) through the [Yearn v3.0.4 Vault Factory](https://etherscan.io/address/0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F) by the Flex deployer EOA ([`0x000005281a2b04A182085D37cC9E6dD552795caa`](https://etherscan.io/address/0x000005281a2b04A182085D37cC9E6dD552795caa)). That EOA holds no vault role at the snapshot (`roles() = 0`).
- **Governance:** standard [Yearn V3 `RoleManager`](https://etherscan.io/address/0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41) since September 8, 2026 ([tx](https://etherscan.io/tx/0xddff074807d813fbc600b0d42c23b457da751d422488926ee8971e17541c0d73)). Strategy additions and accountant changes go through the 7-day Yearn TimelockController. Role bitmasks are identical to [yvWETH-1](./yearn-yvweth.md) and [yvUSDC-1](./yearn-yvusdc.md).
- **Flex strategies:** three `FlexLenderStrategy` instances (TokenizedStrategy v3.0.4) from the Flex allocator repo ([`flexmeow/flex-allocator`](https://github.com/flexmeow/flex-allocator)). Deposits are gated to this vault (`open = false`, `allowed(vault) = true`); Yearn's Strategist MultiSig is `management`.
- **yvUSDS-1 strategy:** a `USDCToUSDS` strategy (TokenizedStrategy v3.0.4) that converts USDC to USDS through the Sky PSM and deposits into [yvUSDS-1](./yearn-yvusds.md). It replaced the vault's Sky sUSDS strategy on November 24, 2026 ([tx](https://etherscan.io/tx/0x68dfc3526fa2c10620c0a08533b2afd7903adfd4acc52bd2c0efa4c3754b115c)), after a 7-day timelocked addition.
- **Exit:** the first ~39.2% of the vault (yvUSDS-1 leg plus idle Lender cash) is withdrawable atomically. The remainder exits through the [`FlexExitRouter`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD), which pays the exiting holder asynchronously from Flex redemption auctions (see *Liquidity Risk*).

**Key metrics (December 1, 2026, block 26536830):**

- **TVL:** 1,121,972.36 USDC, fully deployed (`totalDebt = totalAssets`, `totalIdle = 0`)
- **Total supply:** 1,100,241.50 yvFlexUSDC
- **Price per share:** 1.019750 USDC (1.000000 at first funding on May 17, 2026)
- **Net yield:** ~3.5% annualized over the last 30 days (1.016828 at [block 26321489](https://etherscan.io/block/26321489) on November 1 → 1.019750), ~3.7% annualized since first funding; net of fees
- **Deposit limit:** effectively uncapped (`deposit_limit = 1e29`); each Flex Lender caps itself at $2,000,000
- **Profit max unlock time:** 4 days
- **Fees:** 0% management, 10% performance (Yearn [Accountant](https://etherscan.io/address/0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69) default config). Each Flex Lender separately charges a 10% performance fee to Flex's governance contract before profit reaches this vault (see [Flex report](./flex.md#accessibility-if-applicable))
- **Holders:** the Yearn Treasury ([`0x93A62dA5a14C80f265DAbC077fCEE437B1a0Efde`](https://etherscan.io/address/0x93A62dA5a14C80f265DAbC077fCEE437B1a0Efde)) holds 1,000,000 shares (90.9%, ~$1.02M); a 2-of-8 Safe ([`0xF06016D822943C42e3Cb7FC3a6A3B1889C1045f8`](https://etherscan.io/address/0xF06016D822943C42e3Cb7FC3a6A3B1889C1045f8)) holds 99,120.58 shares (9.0%); the rest is fee shares and dust

**Links:**

- [Yearn vault page](https://yearn.fi/vaults/1/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8)
- [Yearn V3 Documentation](https://docs.yearn.fi/getting-started/products/yvaults/v3)
- [Yearn Security](https://github.com/yearn/yearn-security/blob/master/SECURITY.md)
- [DeFiLlama: Yearn Finance](https://defillama.com/protocol/yearn-finance)
- [Flex risk report](./flex.md) · [Flex documentation](https://flexmeow.com/docs) · [Flex allocator repository](https://github.com/flexmeow/flex-allocator)
- [yvUSDS-1 risk report](./yearn-yvusds.md) · [Sky USDS risk report](./sky-usds.md)

## Contract Addresses

### Core Contracts

| Contract | Address | Type |
|----------|---------|------|
| yvFlexUSDC Vault | [`0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8`](https://etherscan.io/address/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8) | Yearn V3 Vault (v3.0.4), Vyper minimal proxy |
| Accountant | [`0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69`](https://etherscan.io/address/0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69) | Yearn Accountant (0% management, 10% performance; default config) |
| Vault Factory (v3.0.4) | [`0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F`](https://etherscan.io/address/0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F) | Yearn v3.0.4 Vault Factory |
| Tokenized Strategy | [`0xD377919FA87120584B21279a491F82D5265A139c`](https://etherscan.io/address/0xD377919FA87120584B21279a491F82D5265A139c) | Implementation for all four strategies (v3.0.4) |
| FlexExitRouter | [`0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD) | Flex periphery — exit path for the Flex legs |

### Governance Contracts

Vault role bitmasks read with `roles(address)` at the snapshot block.

| Contract | Address | Configuration |
|----------|---------|---------------|
| Yearn V3 Role Manager | [`0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41`](https://etherscan.io/address/0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41) | `role_manager`; registers this vault as category 420 |
| Daddy / ySafe | [`0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52`](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) | 6-of-9 Safe — all roles except ADD_STRATEGY and ACCOUNTANT (`16374`); one owner replaced one-for-one on November 16, 2026 ([tx](https://etherscan.io/tx/0xf2ac69b26faa0ebcffcf6bdc8ea20263ca70331dc28336121a053b0d180b63ac)) |
| Brain | [`0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7`](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7) | 3-of-6 Safe — REVOKE_STRATEGY, QUEUE, REPORTING, DEBT, DEPOSIT_LIMIT, PROFIT_UNLOCK, DEBT_PURCHASER, EMERGENCY (`14706`); `management` on all four strategies |
| Security | [`0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0`](https://etherscan.io/address/0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0) | 4-of-7 Safe — DEBT, MAX_DEBT, EMERGENCY (`8384`); `emergencyAdmin` on the yvUSDS-1 strategy |
| Strategy Manager (Timelock) | [`0x88ba032be87d5eF1FbE87336B7090767F367BF73`](https://etherscan.io/address/0x88ba032be87d5eF1FbE87336B7090767F367BF73) | TimelockController, `getMinDelay() = 604800` (7 days) — ADD_STRATEGY, REVOKE_STRATEGY, FORCE_REVOKE, ACCOUNTANT, MAX_DEBT (`143`) |
| Keeper | [`0x604e586F17cE106B64185A7a0d2c1Da5bAce711E`](https://etherscan.io/address/0x604e586F17cE106B64185A7a0d2c1Da5bAce711E) | yHaaS — REPORTING only (`32`); keeper on all four strategies |
| Debt Allocator | [`0x1e9eB053228B1156831759401dE0E115356b8671`](https://etherscan.io/address/0x1e9eB053228B1156831759401dE0E115356b8671) | REPORTING + DEBT_MANAGER (`96`) |

### Active Strategies (4 in default queue, all with debt)

| # | Strategy | Name | Current Debt (USDC) | Allocation | Activated |
|---|----------|------|--------------------:|-----------:|-----------|
| 1 | [`0x3bf60b6Cd2a0d5543Fbb680a287E204B49B3544b`](https://etherscan.io/address/0x3bf60b6Cd2a0d5543Fbb680a287E204B49B3544b) | USDC to yvUSDS-1 Depositor | 423,463.95 | 37.7% | Nov 24, 2026 |
| 2 | [`0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b`](https://etherscan.io/address/0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b) | Flex yvUSD/USDC Lender | 436,495.66 | 38.9% | Aug 11, 2026 |
| 3 | [`0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176`](https://etherscan.io/address/0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176) | Flex ysyBOLD/USDC Lender | 191,603.54 | 17.1% | Aug 14, 2026 |
| 4 | [`0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d`](https://etherscan.io/address/0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d) | Flex yvcrvUSD-2/USDC Lender | 70,409.21 | 6.3% | Aug 25, 2026 |

Allocations are shares of `totalDebt()` (1,121,972.36 USDC); per-strategy `current_debt` values sum exactly to `totalDebt()`. Every strategy's `max_debt` is `1e16` (effectively uncapped), so allocation is bounded only by the Flex Lenders' $2M deposit limits and by Brain / the debt allocator. The default queue order is yvUSDS-1, yvUSD, ysyBOLD, yvcrvUSD-2; `use_default_queue() = false`, so a withdrawing caller may pass its own strategy order.

**Previously revoked:**
- The original v1 Flex yvUSD/USDC Lender strategy ([`0x467Ce10870747372968ba98463A1d9af9fb27751`](https://etherscan.io/address/0x467Ce10870747372968ba98463A1d9af9fb27751)) was wound down without loss between August 13 and 19 and revoked on August 19, 2026 ([tx](https://etherscan.io/tx/0x90306a5ff581ee85d211811649f75e4f19d3e83fe5666145adba33d2717ea51e)) when Flex migrated to its v1.1 markets.
- The USDC To SKY USDS Depositor ([`0xfb4F83c3923eab7B6254cD2399C206109970F95e`](https://etherscan.io/address/0xfb4F83c3923eab7B6254cD2399C206109970F95e)), active from May 17, was revoked on November 24, 2026 in the same transaction that activated the yvUSDS-1 Depositor.

### Strategy Protocol Dependencies (current allocation)

| Protocol | Strategy | Allocation | Notes |
|---|---|---:|---|
| **Flex — yvUSD/USDC market** | Flex yvUSD/USDC Lender | **38.9%** | Collateral is [yvUSD](./yearn-yvusd.md), a Yearn V3 USDC vault; backing CR 116.91%. The strategy holds 99.81% of the [Lender](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA) |
| **Yearn yvUSDS-1 → Sky** | USDC to yvUSDS-1 Depositor | **37.7%** | 378,116.85 yvUSDS-1 (423,661.11 USDS) in the 24.93M-USDS [yvUSDS-1](./yearn-yvusds.md) vault (report score 1.32), which deploys into Sky |
| **Flex — ysyBOLD/USDC market** | Flex ysyBOLD/USDC Lender | **17.1%** | Collateral is ysyBOLD → yBOLD → Liquity V2 BOLD, priced off a Curve EMA; backing CR 118.11%. Liquity V2 has no report in this repository |
| **Flex — yvcrvUSD-2/USDC market** | Flex yvcrvUSD-2/USDC Lender | **6.3%** | Collateral is yvcrvUSD-2 → Curve crvUSD, priced off a Curve EMA; backing CR 116.58%. Neither the vault nor crvUSD has a report in this repository |

The three Flex markets are **isolated**: each has its own TroveManager and Lender, so bad debt in one market reaches only the strategy lending into it. They share Flex's code (one TroveManager template, one Lender implementation), its oracle designs, and its governance contract, so a code-level or governance failure in Flex is a common-mode risk across all 62.3%.

## Audits and Due Diligence Disclosures

### Yearn V3 Core Audits

The vault and TokenizedStrategy framework are covered by Yearn's V3 audits, listed in the [yearn-security repository](https://github.com/yearn/yearn-security/tree/master/audits):

| Auditor | Date | Scope |
|---------|------|-------|
| [ChainSecurity](https://github.com/yearn/yearn-security/tree/master/audits/20230504_ChainSecurity_Yearn_V3) | May 2023 | V3 Vaults + Tokenized Strategy (v3.0.0) |
| [yAcademy](https://github.com/yearn/yearn-security/blob/master/audits/20230728_YAcademy_Yearn_V3.0.1/07-2023-Yearn-Vault-V3_yAcademy_Report.pdf) | July 2023 | V3 Vaults (v3.0.1) |
| [Statemind](https://github.com/yearn/yearn-security/blob/master/audits/20240301_Statemind_Yearn_V3.0.2/Yearn%20V3%20report.pdf) | March 2024 | V3 Vaults (v3.0.2) |

### Flex Audits (Underlying Protocol)

Flex has six published security reviews, including two Dedaub audits; the August 2026 Dedaub review of the deployed v1.1 code found no Critical, High, Medium or Low issues. The `FlexLenderStrategy` allocator code is a Yearn V3 strategy reviewed by Yearn security and by Zero Cool. Details are in the [Flex report](./flex.md#audits-and-due-diligence-disclosures).

### Strategy Review Process

Strategies go through Yearn's [risk scoring framework](https://github.com/yearn/risk-score/blob/master/vaults/RISK_FRAMEWORK.md) and ySec security review before being added through the 7-day timelock.

### Bug Bounty

- **Yearn (Immunefi):** active, max payout $200,000 — [immunefi.com/bug-bounty/yearnfinance](https://immunefi.com/bug-bounty/yearnfinance/scope/). The listed scope includes the three Yearn components this vault is built from: the [v3.0.4 Vault Factory](https://etherscan.io/address/0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F), the [v3.0.4 Tokenized Strategy](https://etherscan.io/address/0xD377919FA87120584B21279a491F82D5265A139c) and the [Accountant](https://etherscan.io/address/0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69). The `FlexLenderStrategy` code and Flex's contracts do not appear among the listed assets, and the program excludes contracts not directly supported by Yearn, so the Flex-specific logic behind 62.3% of debt is outside Yearn's program.
- **Flex — [Mantis](https://mantis.inverse.finance/bounties/flex/flex)**, published November 18, 2026. Rewards: **critical $20K–$200K, high $5K–$20K**.
  - **Scope:** Flex-owned code in `flex-contracts` and `flex-allocator`, "including the allocator strategies and exit router" — which covers this vault's three `FlexLenderStrategy` instances and the `FlexExitRouter`.
  - **Exclusions:** shared Yearn code and findings that depend on an administrator using existing privileges.
  - **Status:** at the December 1, 2026 page read the program shows **"Paused — Not accepting new reports"**.
  - **Known issue (medium):** a Lender redemption scans at most 1,000 Troves and can burn more shares than the collateral it auctions. The collateral minimum that guards against it exists only on Flex's newer strategies and router, not on this vault's. No market this vault funds has more than 10 Troves, so it is not reachable today. Details are in the [Flex report](./flex.md#bug-bounty-if-applicable).
- **Sky (Immunefi):** active, max payout $10,000,000 — [immunefi.com/bug-bounty/sky](https://immunefi.com/bug-bounty/sky/).

### On-Chain Complexity

The vault layer is simple: four strategies on one chain, no leverage inside the vault, no bridging. Complexity sits one hop down, in Flex — a Liquity-V2-style CDP engine with callback-based borrowing, Dutch-auction redemptions, and three oracle designs — summarized in the [Flex report](./flex.md#audits-and-due-diligence-disclosures).

## Historical Track Record

- **Vault deployed:** May 12, 2026 (block 25080961); first funded May 17, 2026 (block 25116141) — **~6.5 months** in production.
- **TVL:** 1,000,000 USDC at first funding; $1,009,527 on August 11; $1,111,367 on August 25; $1,118,643 on October 27; $1,121,972 at the snapshot. The only material inflow after first funding was the Safe's 99,120.58-share deposit on August 14, 2026 ([tx](https://etherscan.io/tx/0x6c8227e58c40b6b578bc8dd49d3150ce8972aade9c041443d48b25dfc1c517e1)); growth since then is yield.
- **PPS trend:** 1.000000 (May 17) → 1.008462 (Aug 11) → 1.011264 (Sep 6) → 1.016272 (Oct 27) → 1.019750 (Dec 1). None of the vault's 123 `StrategyReported` events since inception carried a loss.
- **Allocation changes:**
  - **August 2026:** the vault moved its Flex exposure from the v1 market to three v1.1 markets. The v1 strategy redeemed ~$800K in three tranches between August 13 and 19 without loss and was revoked; the three v1.1 strategies were added on August 11, 14 and 25.
  - **November 24, 2026:** the Sky sUSDS strategy was replaced by the yvUSDS-1 Depositor. Since October 27, Flex's share of debt fell from 81.0% to 62.3%, mostly because yvUSD/USDC market debt fell from $606K to $435K.
- **Flex markets this vault funds:** no `BadDebt` event and no Lender loss. Between October 27 and December 1 the ysyBOLD market had one liquidation and the yvcrvUSD-2 market three, all cleared without bad debt ([Flex report](./flex.md#historical-track-record)).
- **Security incidents:** none for this vault, for Yearn V3, or for Flex.
- **Yearn V3 track record:** ~30 months live with no V3 vault exploits.

## Funds Management

The vault takes USDC and allocates it across four strategies with no idle buffer (`minimum_total_idle = 0`). Brain and the debt allocator move debt between them; adding a new strategy requires the 7-day timelock.

### Strategies 2–4: Flex Lender strategies (62.3%)

Each `FlexLenderStrategy` deposits USDC into one Flex Lender and reports `idle + Lender shares × Lender PPS`. The Lender lends to Troves; collateral is pledged yield-bearing USD vault shares, liquidated permissionlessly below a 110% minimum collateral ratio, and redeemed lowest-interest-rate first through one-day Dutch auctions when a Lender needs liquidity. Bad debt that liquidation cannot cover is socialized to that Lender's shareholders — here, effectively this vault — after a small protocol fee reserve.

| Leg | Strategy debt | Lender | Lender share held | Market debt | Market backing CR | Lowest Trove | Lender idle |
|---|---:|---|---:|---:|---:|---:|---:|
| yvUSD/USDC | $436,496 | [`0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA) | 99.81% | $435,173 | 116.91% | 110.34% | $2,978 |
| ysyBOLD/USDC | $191,604 | [`0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C`](https://etherscan.io/address/0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C) | 99.89% | $192,331 | 118.11% | 111.10% | $0 |
| yvcrvUSD-2/USDC | $70,409 | [`0xc1f281A3643F219636F97F6E687A33704950eC84`](https://etherscan.io/address/0xc1f281A3643F219636F97F6E687A33704950eC84) | 99.85% | $57,422 | 116.58% | 110.66% | $13,164 |

Market figures are pledged collateral over interest-accrued debt, from the Flex report's Trove walk at the same block. Because the vault owns essentially every Lender share, it is the entire lender side of all three markets.

**When this vault loses money.** A Flex liquidation takes `debt × (1 + fee)` in collateral, with the fee rising from 0.5% at the 110% MCR to 5% at the 105% max-penalty CR, and socializes a shortfall only when collateral falls below that amount ([`trove_manager.vy`](https://github.com/flexmeow/flex-contracts/blob/ac0835f47e8cf7a3b3e7db2dbe3ac5cbebd5148d/src/trove_manager.vy#L1078-L1143)). Bad debt therefore starts below **105% CR**. From each market's lowest Trove, that is a collateral-price fall of about **4.8% (yvUSD), 5.5% (ysyBOLD) and 5.1% (yvcrvUSD-2)**, assuming unchanged debt and no earlier liquidation, before each market's small fee reserve. Redemption-auction execution (≤1% below oracle) falls on the exiting holder, not on the vault's remaining holders.

Flex-side parameters that affect this vault but are not under Yearn's control are set by Flex's governance contract (a 3-of-5 Safe with no timelock whose independent control is unconfirmed; Yearn's Strategist MultiSig became one of its five owners on November 8, 2026 but is not needed for a quorum): each Lender's performance fee (10% today), keeper, deposit limit and shutdown, market endorsement, and the ysyBOLD oracle's depeg floor. That contract cannot seize Lender assets or borrower collateral. See the [Flex report](./flex.md#governance).

**Reporting dependency:** `FlexLenderStrategy._harvestAndReport()` reverts while the strategy's last redemption auction is unsettled, so this vault cannot book profit or loss from that leg until the auction clears.

### Strategy 1: USDC to yvUSDS-1 Depositor (37.7%)

**Conversion pipeline:** USDC → USDS through the Sky PSM, then USDS → [yvUSDS-1](./yearn-yvusds.md) — the same pattern as [yvUSDC-1](./yearn-yvusdc.md)'s USDC to USDS Depositor. At the snapshot the strategy holds 378,116.85 yvUSDS-1 worth 423,661.11 USDS, and `availableWithdrawLimit(vault)` returns the full 423,661.11 USDC. Brain is `management`; Yearn Security is `emergencyAdmin`.

### Accessibility

- **Deposits:** permissionless ERC-4626 deposit of USDC; vault deposit limit effectively uncapped. Deposited USDC is idle until Brain or the debt allocator pushes it to strategies; each Flex Lender accepts deposits only up to its $2M limit.
- **Withdrawals:** permissionless ERC-4626 `withdraw`/`redeem`. A standard redemption can draw only on liquid funds — today ~$439,605 (yvUSDS-1 leg plus idle Lender cash). Larger exits go through the `FlexExitRouter` (see *Liquidity Risk*).
- **No cooldown or lock.**
- **Fees:** 0% management, 10% performance at the vault, on top of the Flex Lenders' own 10% performance fee.

### Token Mint Authority

**Mint mechanism:** permissionless ERC-4626 `deposit`/`mint`. Yearn V3 vault shares have no privileged minter.

**Mint requires backing:** yes — atomic. The vault transfers USDC in before minting shares.

**Per-address mint authority** (`0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8`):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| Any caller of `deposit()` / `mint()` | ✓ | ✓ | Permissionless ERC-4626 | Subject to `deposit_limit` set by DEPOSIT_LIMIT_MANAGER (Daddy / Brain) |

**Rate limits / supply caps:** `deposit_limit = 1e29` (effectively none); no deposit or withdraw limit module.

**Backing check at mint time:** atomic `transferFrom` before `_mint`. Performance-fee shares are minted to the accountant only against reported profit.

### Collateralization

- **100% onchain:** every dollar is either lent through Flex against pledged onchain collateral or held as yvUSDS-1.
- **Flex legs (62.3%):** over-collateralized by yield-bearing USD vault shares at market backing ratios of 116.58–118.11%. The collaterals are alike assets for a USDC lender, so running near the 110% MCR is the intended looping design. Lender loss requires a fall in a collateral vault's price of roughly 5% or more from the lowest Troves (see above) — an impairment in yvUSD, ysyBOLD's Liquity V2 chain or yvcrvUSD-2's crvUSD, not ordinary price moves. The three markets' first-loss reserves total about $709, a rounding buffer.
- **yvUSDS-1 leg (37.7%):** a Yearn USDS vault deploying into Sky ([yvUSDS-1 report](./yearn-yvusds.md), score 1.32).
- **No leverage inside the vault.** Flex borrowers are levered; the vault is their only lender.

### Provability

- **Vault PPS:** onchain ERC-4626; profits unlock over 4 days, losses hit PPS immediately.
- **Flex legs:** strategy value = idle + Lender shares × Lender PPS. Lender PPS is cached at each Flex keeper report and unlocks profit over 4 days; underlying debt and collateral are readable from each TroveManager (`sync_total_debt()`, `troves(id)`), so anyone can recompute backing.
- **yvUSDS-1 leg:** `yvUSDS-1.convertToAssets()`, onchain.

## Liquidity Risk

- **Standard ERC-4626 exit — ~39.2% today.** `maxWithdraw` for the Yearn Treasury returns **439,605 USDC** at the snapshot: the yvUSDS-1 leg (423,661 USDC withdrawable) plus idle cash in the yvUSD and yvcrvUSD-2 Lenders. A plain `redeem()` beyond that reverts or returns less, because each Flex strategy's `availableWithdrawLimit` is only its idle liquidity.
- **Flex legs exit through `FlexExitRouter.redeem()` — asynchronous.** The router sets the exiting holder as the *proceeds receiver* on the Flex strategies, redeems vault shares, and clears it. Each Flex strategy then redeems Lender shares to that receiver: idle cash arrives atomically, and the remainder triggers Flex redemptions of the lowest-rate Troves whose collateral is sold in a one-day Dutch auction (starting at 100% of oracle value, floored at 99%). Auction proceeds go straight to the exiting holder as they are taken.
  - The vault books the asynchronous portion as a **loss on that withdrawal** (per the strategy's verified source), so the caller must pass a `maxLoss` high enough to cover it. Remaining holders are unaffected: the shortfall and any auction discount fall on the exiting holder alone.
  - The exiting holder bears auction execution: price drift of the collateral during the auction, up to a ~1% discount at the floor, and re-kick delay if no taker appears.
  - **Neither interface uses the router.** Its withdraw paths in [`yearn/yearn.fi`](https://github.com/yearn/yearn.fi) (`main` at [`1e0f1b7`](https://github.com/yearn/yearn.fi/commit/1e0f1b7)) are a direct ERC-4626 `withdraw`/`redeem` on the vault, an Enso zap, and the yBOLD and locked-yvUSD zappers; none references `FlexExitRouter` or `setProceedsReceiver`. A holder withdrawing through yearn.fi can therefore reach only the standard-redeemable ~39.2%; exiting the Flex legs requires calling the router directly. Flex's own [lend page](https://flexmeow.com/lend/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8/withdraw) also calls the vault's `withdraw(amount, user, user, maxLoss = 0)`, capped at `maxWithdraw` (page source read November 10, 2026).
- **Large holder impact.** The yvUSDS-1 leg covers about 43% of the Yearn Treasury's ~$1.02M position (90.9% of shares). The rest would mean redeeming essentially all three Flex markets this vault funds — $684,926 of Trove debt across three collaterals — through auctions that each clear only in their own collateral. In the yvUSD market a taker can redeem the whole $509,768 of collateral from yvUSD atomically. The ysyBOLD and yvcrvUSD-2 markets depend on those vaults' own exit liquidity. Flex's redemption path ran 119 times across its markets between October 27 and December 1 without incident, but never at that scale.
- **Curator unwind.** Brain can also reduce debt on a Flex strategy (`update_debt`) or call `forceFreeFunds`; both use the same redemption-auction path and take at least a day to complete.
- **Same-value asset:** USDC in, USDC out; the collateral being auctioned is USD-denominated, so short delays carry limited price risk.

## Centralization & Control Risks

### Governance

The vault uses the **standard Yearn V3 governance pattern** through the Yearn RoleManager, identical (same role holders and bitmasks) to yvWETH-1 and yvUSDC-1:

1. **Immutable vault** — a minimal proxy of the v3.0.4 implementation; no upgrade path.
2. **7-day timelock** on adding strategies and changing the accountant (`getMinDelay() = 604800`). Daddy (6-of-9, publicly named signers) is the timelock's sole proposer ([details](./yearn-yvusd.md#appendix-timelockcontroller-role-structure)).
3. **No EOA roles** — the Flex deployer EOA that created the vault holds `roles() = 0`.
4. **Untimelocked operational powers:** Brain (3-of-6) and the debt allocator can move debt between the four approved strategies and reorder the queue; Brain is `management` on every strategy and can `forceFreeFunds` the Flex legs. These are bounded operational powers over already-approved strategies.
5. **Owner continuity:** Daddy's owner set changed one-for-one on November 16, 2026 (threshold still 6-of-9). The same transaction queued, through the 7-day timelock, the yvUSDS-1 strategy addition executed on November 24.

**Flex governance is outside this layer.** Flex's own governance contract controls the Lenders the vault lends into and cannot be overridden by any Yearn role. It is scored here as a dependency, not as vault governance.

### Critical Permission Paths and Weakest Link

Roles were read at block 26536830 with `roles(address)` on the vault, `management()` / `emergencyAdmin()` on the strategies, `getThreshold()` on each Safe, and `getExecutors()` on the [`TimelockExecutor`](https://etherscan.io/address/0xF8f60BF9456A6e0141149Db2DD6f02C60da5779B), which lists only Brain. Every holder below is a Safe or a contract; no EOA holds a vault or strategy role.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Add a strategy or change the accountant (`add_strategy`, `set_accountant`) | [Timelock](https://etherscan.io/address/0x88ba032be87d5eF1FbE87336B7090767F367BF73) (bitmask `143`); Daddy is the sole proposer | 7-day delay; Daddy 6-of-9 to propose | All $1,121,972 |
| Write off a strategy's debt (`force_revoke_strategy`), revoke or reorder strategies | [Daddy](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) (`16374`) | 6-of-9 Safe; **no timelock** | Debt of the revoked strategy, up to $436,496 (largest Flex leg), booked as loss |
| Move debt between approved strategies, set queue, deposit limit, profit unlock | [Brain](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7) (`14706`), [Security](https://etherscan.io/address/0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0) (`8384`), [debt allocator](https://etherscan.io/address/0x1e9eB053228B1156831759401dE0E115356b8671) (`96`) | 3-of-6 / 4-of-7 Safes; **no timelock**; only the four approved strategies | Allocation only; funds stay in Yearn or Flex |
| Force a Lender redemption (`FlexLenderStrategy.forceFreeFunds(_amount, _minOut)`), shut down a strategy | Brain as `management` of all four strategies (no `emergencyAdmin` on the Flex strategies) | 3-of-6 Safe; **no timelock**; `_minOut` covers only atomically delivered USDC, no collateral minimum | Each Flex leg; collateral sold in one-day Dutch auctions floored at 99% of oracle value |
| Lender fee, keeper, deposit limit, shutdown; market endorsement; ysyBOLD depeg floor | Flex [`Daddy`](https://etherscan.io/address/0x4e8341C77c94cCE982AB96d92BB28D69f4638290) owned by the [Flex 3-of-5 Safe](https://etherscan.io/address/0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67) | No timelock; `performanceFee` capped at 50% of profit; Lenders have no `_emergencyWithdraw` | Yield on all three Flex legs; the ysyBOLD floor affects the 17.1% ysyBOLD leg's collateral valuation |
| Market oracles and TroveManager parameters | None: immutable clones; only the ysyBOLD oracle has a switch (above) | Code | — |

**Weakest credible path to material loss: Brain (3-of-6 Safe, no timelock).** As `management` of the three Flex strategies, Brain can force Lender redemptions that auction borrower collateral with no collateral minimum. Execution losses are bounded by the 99% auction floor and land on this vault as sole lender; no path lets Brain take funds. **Daddy (6-of-9)** is comparably placed: it can instantly `force_revoke_strategy` and write off a Flex leg's debt as a vault loss. The **Flex 3-of-5 Safe** controls only yield-side Lender parameters and the ysyBOLD oracle floor. No EOA or Safe below three signers holds a fund-moving, loss-reporting or oracle path, so the total-centralization gate is not triggered.

### Programmability

- Vault PPS, deposits and withdrawals are onchain and programmatic.
- Strategy reports are keeper-driven (yHaaS); Flex Lender reports are driven by Flex's hard-coded keeper. A pending Flex auction pauses that leg's report until settled.
- Debt allocation is manual (Brain) plus the debt allocator.

### External Dependencies

| Dependency | Criticality | Notes |
|---|---|---|
| **Flex** (three markets) | Critical | 62.3% of debt. ~6.5-month-old protocol, six audits, a Mantis bug bounty launched November 18, 2026 and paused by December 1, governance by a 3-of-5 Safe with no timelock whose independent control is unconfirmed, pseudonymous team. Markets are isolated but share code and governance. The [Flex report](./flex.md) scores the yvUSD/USDC Lender 2.57/5.0 (Medium Risk) |
| **Flex collateral chains** | High | yvUSD (38.9% leg; [assessed](./yearn-yvusd.md), 2.46/5.0); ysyBOLD → yBOLD → Liquity V2 BOLD (17.1% leg; unassessed); yvcrvUSD-2 → Curve crvUSD (6.3% leg; unassessed). The last two are priced off single Curve pool EMAs |
| **yvUSDS-1 → Sky** | Medium | 37.7% of debt. [yvUSDS-1 report](./yearn-yvusds.md) score 1.32/5.0; [Sky USDS report](./sky-usds.md) score 1.30/5.0 |
| **Sky PSM** | Low | USDC ↔ USDS conversion for the yvUSDS-1 leg |
| **Yearn V3 framework** | High | Vault and all four strategies inherit Yearn's audited V3 contracts |

## Operational Risk

- **Vault operator:** Yearn — established since 2020, named Daddy signers, BORG legal wrapper ([YIP-87](https://gov.yearn.fi/t/yip-87-convert-ychad-eth-into-a-borg/14540)).
- **Underlying operator:** Flex's team is pseudonymous with no legal entity; its risks page denies the admin powers its governance contract holds (see [Flex report](./flex.md#operational-risk)).
- **Documentation:** Yearn V3 docs are comprehensive. Neither Yearn nor Flex documents this vault's exit path through the `FlexExitRouter` for end users, and neither yearn.fi nor Flex's interface offers it.
- **Incident response:** Yearn's demonstrated process and $200K bug bounty cover the vault layer. Flex has no documented incident process; its Mantis bounty (November 18, 2026) was paused by December 1.

## Monitoring

### Existing Monitoring Infrastructure

Verified against [`yearn/monitoring-scripts-py`](https://github.com/yearn/monitoring-scripts-py) at `main` commit [`ba89a20`](https://github.com/yearn/monitoring-scripts-py/commit/ba89a20) (December 1, 2026):

- **Large Flows** (`protocols/yearn/alert_large_flows.py`) and **Small Parent Vault Flows** apply: both discover Yearn V3 vaults from Kong, which indexes this vault. The $500K mainnet large-flow threshold equals ~45% of the vault, so only very large flows alert.
- **Timelock Events / Timelock Delay** cover strategy additions and the 7-day delay on the Yearn TimelockController; **Safe Multisigs** covers Yearn Safe queues.
- **No Flex-specific monitor exists in Yearn's repository.** Flex runs its own open-source [`monitoring-bot`](https://github.com/flexmeow/monitoring-bot), which posts Telegram notifications for Trove, auction, registry and allocator-vault events (this vault included). It has no `BadDebt` subscription and no CR, PPS or oracle thresholds. Trove CRs, bad debt, Lender losses, Flex oracles and Flex governance therefore have no alerts (see the [Flex report's monitoring section](./flex.md#monitoring) for recommended monitors).

### Key Contracts

| Contract | Address | Monitor |
|---|---|---|
| yvFlexUSDC Vault | [`0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8`](https://etherscan.io/address/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8) | `pricePerShare()`, `totalAssets()`, `totalIdle()`, `strategies(address)`, `get_default_queue()`, `maxWithdraw`, `StrategyChanged`, `DebtUpdated`, `StrategyReported` (loss), `Shutdown` |
| Flex yvUSD/USDC Lender strategy | [`0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b`](https://etherscan.io/address/0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b) | `totalAssets()`, `pendingAuctionId()`, `availableWithdrawLimit(vault)`, report freshness |
| Flex ysyBOLD/USDC Lender strategy | [`0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176`](https://etherscan.io/address/0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176) | same |
| Flex yvcrvUSD-2/USDC Lender strategy | [`0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d`](https://etherscan.io/address/0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d) | same |
| USDC to yvUSDS-1 Depositor | [`0x3bf60b6Cd2a0d5543Fbb680a287E204B49B3544b`](https://etherscan.io/address/0x3bf60b6Cd2a0d5543Fbb680a287E204B49B3544b) | `totalAssets()`, `availableWithdrawLimit(vault)` |
| Flex Lenders | [`0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA), [`0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C`](https://etherscan.io/address/0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C), [`0xc1f281A3643F219636F97F6E687A33704950eC84`](https://etherscan.io/address/0xc1f281A3643F219636F97F6E687A33704950eC84) | `pricePerShare()`, `Reported` loss, `performanceFee()`, `isShutdown()` |
| Flex governance Safe | [`0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67`](https://etherscan.io/address/0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67) | any execution; signer/threshold changes |

### Critical Events & Thresholds

- **PPS decrease** on the vault or any Flex Lender — immediate.
- **Any `BadDebt` event** in a Flex market this vault lends into, a Flex market backing CR below 110.5%, or a Trove below the 105% max-penalty CR left unliquidated — see the [Flex report](./flex.md#monitoring).
- **Liquid share** — alert if the standard-withdrawable amount (yvUSDS-1 leg + Lender idle) falls below 20% of `totalAssets`, or if the yvUSDS-1 leg is defunded.
- **Allocation** — alert if any single Flex market exceeds 60% of vault debt or the Flex share exceeds 90%.
- **Flex governance** — any Flex Lender performance-fee, keeper or shutdown change; any `DepegModeSet` on the ysyBOLD oracle.
- **Holder concentration** — a full Yearn Treasury exit (90.9%) would require redeeming most Troves in the three Flex markets; track large `Withdraw` events and router exits.
- **Report staleness** — a Flex strategy not reported for >7 days (likely a pending auction).

## Risk Summary

### Key Strengths

- **Standard Yearn governance:** immutable vault, Yearn RoleManager, 7-day timelock on strategy additions, no EOA roles — the same setup as Yearn's core vaults.
- **Over-collateralized, onchain lending:** the Flex legs lend against pledged yield-bearing USD vault shares at 116.6–118.1% market backing; everything is recomputable onchain.
- **Clean record:** ~6.5 months live, PPS up 1.98%, 123 strategy reports with zero loss, two strategy migrations completed without loss, no Flex bad debt.
- **A liquid yvUSDS-1 leg:** 37.7% in a Yearn USDS vault, withdrawable atomically.

### Key Risks

- **Concentration in one young protocol:** 62.3% of debt is in Flex, whose markets are isolated but share code, oracle designs and an untimelocked governance Safe whose independent control is unconfirmed.
- **Exit is mostly asynchronous, and not through the UI:** only ~39.2% exits through a standard redemption, which is all that yearn.fi or Flex's interface offers. The rest requires calling the `FlexExitRouter` directly, auction execution, and a `maxLoss` that tolerates the asynchronous portion being booked as a loss.
- **The vault is the whole lender side** of its three Flex markets — it owns 99.8–99.9% of each Lender — and the lowest Troves sit about 5% of collateral price above the bad-debt line.
- **Partly unassessed collateral:** 23.4% of debt sits on collateral chains ending in Liquity V2 BOLD and Curve crvUSD, which this repository has not assessed.
- **No protocol-level monitoring:** Yearn monitors only the vault's flows and its own governance.

### Critical Risks

- None identified. A collateral impairment in a Flex market would socialize bad debt to this vault after Flex's small fee reserve — the designed loss path of a CDP lender, bounded per market.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [ ] **Unverified contract source** — *Not triggered.* Vault, strategies, Flex contracts and router are Etherscan-verified.
- [ ] **No audit** — *Not triggered.* Yearn V3 has three audits; Flex has six reviews.
- [ ] **Unverifiable reserves** — *Not triggered.* All positions are onchain.
- [ ] **Total centralization** — *Not triggered.* Multisig roles with a 7-day timelock.

**All gates pass.** Proceed to category scoring.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits** — Yearn V3 has three top-firm audits and a $200K Immunefi bounty covering the vault factory, TokenizedStrategy and accountant this vault uses; Flex, which holds 62.3% of debt, has six reviews (two Dedaub). Its Mantis bounty, which covers the Flex strategies, launched on November 18, 2026 and is paused, and neither bounty pays above the rubric's >$200K bar. → **2**

**Subcategory B: Historical Track Record** — ~6.5 months in production with ~$1.12M TVL: between the rubric's 3–6 and 6–12 month rows on time, and in the <$10M column on scale; the conservative reading is the riskier row. → **4**

**Audits & Historical Score = (2 + 4) / 2 = 3.0**

**Score: 3.0/5**

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance** — Immutable vault, 7-day timelock on strategy additions with a 6-of-9 named-signer proposer, no EOA roles: the rubric's score-1 row, identical to yvWETH-1 and yvUSDC-1. Brain's untimelocked debt and queue powers are operational and scored under Programmability. Flex's own untimelocked governance is a dependency risk, scored below. → **1**

**Subcategory B: Programmability** — PPS and vault operations are onchain and programmatic; strategy reports are keeper-driven; debt allocation is Brain plus the debt allocator. → **1**

**Subcategory C: External Dependencies** — 62.3% of debt depends on a single ~6.5-month-old protocol whose governance has no timelock and whose collateral chains reach two unassessed protocols. Markets are isolated, and shared Flex code and governance are a common-mode risk across that 62.3%. The other 37.7% sits in yvUSDS-1, a Yearn vault over Sky, scored 1.32. That is the rubric's "newer protocol dependencies, critical functionality depends on them" row; with Flex below two-thirds of the vault it no longer approaches a single point of failure. → **4**

**Centralization Score = (1 + 1 + 4) / 3 = 2.0**

**Score: 2.0/5**

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization** — 100% onchain. The Flex legs lend against over-collateralized, real-time-verifiable yield-bearing USD vault shares (newer protocols and partly unassessed chains); the yvUSDS-1 leg is a Yearn USDS vault. Lowest Troves sit about 5% of collateral price above the bad-debt line. Matches the Flex report's 2.5. → **2.5**

**Subcategory B: Provability** — Fully onchain at every layer; anyone can recompute Flex backing. → **1**

**Funds Management Score = (2.5 + 1) / 2 = 1.75**

**Score: 1.75/5**

#### Category 4: Liquidity Risk (Weight: 15%)

About 39.2% of the vault exits atomically through a standard redemption. The rest exits through the `FlexExitRouter`, paid asynchronously from one-day near-par Dutch auctions, with the exiting holder bearing execution and the asynchronous portion booked as a withdrawal loss — a mechanism neither standard ERC-4626 integrations nor either front end (yearn.fi, Flex) uses. Same-value assets allow some delay, and the largest Flex leg's collateral can be redeemed atomically from yvUSD. Concentration remains: the vault is the sole lender, and its 90.9% holder's full exit would unwind most of three Flex markets. With the liquid share near two-fifths and the Flex legs' exit path working (119 redemptions in five weeks), this matches the Flex report's 3. → **3**

**Score: 3/5**

#### Category 5: Operational Risk (Weight: 5%)

Yearn operates the vault (well-known team, BORG entity, comprehensive docs, active vault-level monitoring). The 62.3% Flex underlying is run by a pseudonymous team with no legal entity and no Flex-specific monitoring, and the router exit path is undocumented for users and absent from both interfaces. → **2**

**Score: 2/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|------:|-------:|---------:|
| Audits & Historical | 3.0 | 20% | 0.600 |
| Centralization & Control | 2.0 | 30% | 0.600 |
| Funds Management | 1.75 | 30% | 0.525 |
| Liquidity Risk | 3.0 | 15% | 0.450 |
| Operational Risk | 2.0 | 5% | 0.100 |
| **Final Score** | | | **2.27/5.0** |

The weighted sum is 2.275, recorded as 2.27 (two decimals, rounded down).

**Optional Modifiers:** None apply (vault < 2 years).

**Relation to the Flex score (2.57):** the Flex report scores the yvUSD/USDC Lender, this vault's largest leg (38.9%). This vault scores better because its own governance is Yearn's score-1 setup, 37.7% sits in yvUSDS-1, and Yearn as curator can unwind or re-weight the Flex legs without Flex's cooperation. Flex's governance, track record and collateral risk pass through via the Dependencies (4), Collateralization (2.5) and Liquidity (3) subscores.

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| 1.00–1.49 | Minimal Risk | Approved, high confidence |
| **1.50–2.49** | **Low Risk** | **Approved with standard monitoring** |
| 2.50–3.49 | Medium Risk | Approved with enhanced monitoring |
| 3.50–4.49 | Elevated Risk | Limited approval, strict limits |
| 4.50–5.00 | High Risk | Not recommended |

**Final Risk Tier: Low Risk (2.27/5.0)**. The vault layer is standard Yearn, but three-fifths of it depends on a young protocol with untimelocked governance, and that part exits asynchronously. Implementing the Flex monitors listed in the [Flex report](./flex.md#monitoring) is recommended before significant outside deposits arrive.

---

## Reassessment Triggers

- **Time-based:** reassess in 3 months (January 2027), or with the next Flex reassessment.
- **TVL-based:** reassess if TVL changes by more than ±50% from ~$1.12M, or if outside depositors exceed 25% of shares.
- **Allocation-based:** reassess if a strategy is added or revoked, if the Flex share exceeds 80% or falls below 40%, if any single Flex market exceeds 60% of debt, or if the yvUSDS-1 leg is defunded.
- **Flex-based:** reassess on any Flex score change, `BadDebt` event, Lender loss, new Flex market this vault funds, Flex governance change, or `DepegModeSet` on the ysyBOLD oracle.
- **Liquidity-based:** reassess if the standard-withdrawable share falls below 20% of `totalAssets`, if the `FlexExitRouter` is changed or disabled, if yearn.fi adds or removes router support, or after any router exit that realizes a material loss.
- **Governance-based:** reassess on any change to the vault's role holders, the Yearn timelock delay, or Daddy / Brain / Security composition.

## Assessment History

| Date | Score | Notes |
|------|------:|-------|
| [December 1, 2026](https://github.com/yearn/risk-score/pull/564) | 2.27 | Initial assessment at block 26536830. $1.12M TVL; 62.3% in three Flex Lender strategies (yvUSD 38.9%, ysyBOLD 17.1%, yvcrvUSD-2 6.3%), 37.7% in yvUSDS-1 (replaced Sky sUSDS on November 24); standard Yearn RoleManager governance; ~39.2% instantly withdrawable, remainder via FlexExitRouter auctions; 90.9% held by the Yearn Treasury |

---

## Appendix: Contract Architecture

```
                        USER / YEARN TREASURY (USDC)
                                   │ deposit / redeem (ERC-4626)
                                   │ large exits: FlexExitRouter.redeem()
                                   ▼
   ┌──────────────────────────────────────────────────────────────────────┐
   │  yvFlexUSDC — Yearn V3 vault (v3.0.4)        $1,121,972, 0% idle     │
   │  0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8                          │
   └──────────────────────────────────────────────────────────────────────┘
     role_manager: Yearn RoleManager 0xb3bd6B2E…9a41
     ADD_STRATEGY / ACCOUNTANT: Yearn 7-day timelock 0x88ba032b…BF73
     Daddy 6/9 · Brain 3/6 · Security 4/7 · keeper · debt allocator
        │ 37.7%            │ 38.9%            │ 17.1%            │ 6.3%
        ▼                  ▼                  ▼                  ▼
  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
  │ USDC →       │  │ FlexLender   │  │ FlexLender   │  │ FlexLender   │
  │ yvUSDS-1     │  │ Strategy     │  │ Strategy     │  │ Strategy     │
  │ 0x3bf60b6C…  │  │ 0x7501EAE6…  │  │ 0xDd58AeFE…  │  │ 0xC818A0Be…  │
  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
        │ PSM            │ deposit          │ deposit          │ deposit
        ▼                ▼                  ▼                  ▼
     yvUSDS-1       Flex Lender        Flex Lender        Flex Lender
     0x18286313…    yvUSD/USDC         ysyBOLD/USDC       yvcrvUSD-2/USDC
     (→ Sky)        0xD93Dade7…        0xf4996Ca4…        0xc1f281A3…
                    CR 116.91%         CR 118.11%         CR 116.58%
                       └───────── Flex markets: see flex.md ─────────┘
                       governance: Flex Daddy, 3-of-5 Safe, no timelock
```

**Trust boundaries:** Yearn governs the vault and chooses how much to lend into each Flex market, with strategy additions behind a 7-day timelock. Flex's governance controls the Lenders' parameters and market set and cannot be overridden by Yearn, but cannot seize funds. Borrower collateral sits in immutable Flex TroveManagers. The vault, as sole lender, bears any Flex bad debt in the markets it funds.
