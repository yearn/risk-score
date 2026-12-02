# Protocol Risk Assessment: Yearn — yvFlexWETH

- **Assessment Date:** December 1, 2026
- **Token:** yvFlexWETH (Flex WETH yVault)
- **Chain:** Ethereum
- **Token Address:** [`0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F`](https://etherscan.io/address/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F)
- **Snapshot:** Onchain reads at Ethereum block [26536830](https://etherscan.io/block/26536830) (December 1, 2026, 17:42 UTC), the same block as the [Flex report](./flex.md); USD values use the Chainlink ETH/USD feed ([`0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419`](https://etherscan.io/address/0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419)) at $1,685.39 at the same block.
- **Final Score: 2.70/5.0**

## Overview + Links

yvFlexWETH is a **WETH-denominated Yearn V3 vault** (ERC-4626, v3.1.0) that lends WETH into a single [Flex](./flex.md) market: **yvWETH-2 collateral / WETH borrow**. Flex is a fixed-rate, Liquity-V2-style CDP lending protocol. Its lenders earn borrower interest and **absorb bad debt** when a borrower's collateral cannot cover its debt. The vault is listed on Flex's own interface ([lend page](https://flexmeow.com/lend/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F/deposit)), and Kong indexes it as a Yearn V3 vault.

The vault holds **310.61 WETH (~$523,500)**, all of it in one strategy that deposits into the Flex yvWETH-2/WETH **Lender** (`ysWETH`). Borrowers in that market post **yvWETH-2** — a Yearn V3 WETH vault that runs leveraged Spark/Lido strategies, lends borrowed USDS into [yvUSD](./yearn-yvusd.md), and since November 24 also runs a looper that borrows from another Flex market. **yvWETH-2 has no report in this repository**, so this report assesses it as the collateral dependency it is. Flex itself is assessed in the [Flex report](./flex.md); this report does not re-derive Flex's protocol facts.

**Who holds the risk.** 96.8% of the vault's shares belong to the **Yearn yETH Recovery Vault** ([`0xd7a540ba3626c0aa66e7DB4088971d0CD64695B6`](https://etherscan.io/address/0xd7a540ba3626c0aa66e7DB4088971d0CD64695B6)), a Yearn V3 vault funded to repay victims of the yETH incident. Its shares are held:
- 34.2% by the `yETHRecoveryVault` claim wrapper ([`0xE5387cd454Dcc542421c069C009D915Ab9EFaaFd`](https://etherscan.io/address/0xE5387cd454Dcc542421c069C009D915Ab9EFaaFd)), into which only a designated claimer contract can deposit on behalf of yETH holders;
- 33.3% by the Yearn Treasury;
- 32.5% by yChad.

The wrapper is also the Recovery Vault's accountant. It takes 100% of the vault's profit as fees until its own share price reaches the immutable `TARGET_PPS` of 3.12883 (1.07327 at the snapshot), so the Treasury and yChad contribute their yield to the recovery. Losses are not covered this way: a loss on yvFlexWETH would reduce the Recovery Vault's assets pro rata, and **about a third of it would fall on yETH claimants**.

**Key architecture:**

- **Vault:** Yearn V3 vault (v3.1.0), deployed September 16, 2026 ([tx](https://etherscan.io/tx/0xdf4d1628558780fe6f50c8cfd51899604e841503a67001aaa14e3941b03f60d4)) through the [Yearn v3.1.0 Vault Factory](https://etherscan.io/address/0x310aC28ACF5E514abDbFF9Ab25e21f1bfe22bcAC) by the Flex deployer EOA ([`0x000005281a2b04A182085D37cC9E6dD552795caa`](https://etherscan.io/address/0x000005281a2b04A182085D37cC9E6dD552795caa)), which holds no vault role (`roles() = 0`).
- **Governance:** standard [Yearn V3 `RoleManager`](https://etherscan.io/address/0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41) since September 25, 2026 ([tx](https://etherscan.io/tx/0x27144919a3b6fc636c9dc0ed2369b82f9cf03c949018ca51979d30010232d788)). Role holders and bitmasks are identical to [yvWETH-1](./yearn-yvweth.md).
- **Flex strategy:** one funded `FlexLenderStrategy` ([`0x7E4a6A89583e117C641aB3ce8897209800A3F2E3`](https://etherscan.io/address/0x7E4a6A89583e117C641aB3ce8897209800A3F2E3)) holding 99.97% of the Lender. A second Flex strategy for the wstETH/WETH market was approved on November 24 but holds no debt (see *Strategies*). Yearn's Strategist MultiSig is `management` and Yearn Security is `emergencyAdmin`.
- **Exit:** nothing is withdrawable through a standard redemption at the snapshot. Holders exit through the [`FlexExitRouter`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD), which pays them asynchronously from Flex redemption auctions of yvWETH-2 (see *Liquidity Risk*).

**Key metrics (December 1, 2026, block 26536830):**

- **TVL:** 310.6135 WETH (~$523,500), fully deployed (`totalIdle = 0`)
- **Total supply:** 310.0484 yvFlexWETH
- **Price per share:** 1.001823 WETH (1.000000 at first funding on September 18, 2026)
- **Net yield:** ~1.4% annualized since the vault reached its current size (1.000127 on October 16 → 1.001823 on December 1). Borrowers pay a debt-weighted 2.01% fixed rate; Flex's 10% Lender fee and Yearn's 10% vault fee come out of that.
- **Deposit limit:** effectively uncapped at the vault (`1e29`); the Flex Lender caps itself at 10,000 WETH; the strategy's `max_debt` is 10,000 WETH
- **Profit max unlock time:** 4 days
- **Fees:** 0% management, 10% performance (Yearn [Accountant](https://etherscan.io/address/0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69) default config), plus the Flex Lender's 10% performance fee paid to Flex's governance contract
- **Holders:** the yETH Recovery Vault (299.97 shares, 96.75%); a 2-of-7 Safe ([`0xe07d9C9cF00F9d6a4fD595A31cbb7BC0953a41A0`](https://etherscan.io/address/0xe07d9C9cF00F9d6a4fD595A31cbb7BC0953a41A0), 10.00 shares, 3.23%); fee shares and dust

**Links:**

- [Flex lend page](https://flexmeow.com/lend/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F/deposit)
- [Flex risk report](./flex.md) · [Flex documentation](https://flexmeow.com/docs) · [Flex allocator repository](https://github.com/flexmeow/flex-allocator)
- [Yearn V3 Documentation](https://docs.yearn.fi/getting-started/products/yvaults/v3)
- [DeFiLlama: Flex](https://defillama.com/protocol/flex)
- [yvWETH-1 report](./yearn-yvweth.md) · [yvUSD report](./yearn-yvusd.md)

## Contract Addresses

### Core Contracts

| Contract | Address | Type |
|----------|---------|------|
| yvFlexWETH Vault | [`0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F`](https://etherscan.io/address/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F) | Yearn V3 Vault (v3.1.0) |
| Vault Factory (v3.1.0) | [`0x310aC28ACF5E514abDbFF9Ab25e21f1bfe22bcAC`](https://etherscan.io/address/0x310aC28ACF5E514abDbFF9Ab25e21f1bfe22bcAC) | Yearn v3.1.0 Vault Factory |
| Accountant | [`0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69`](https://etherscan.io/address/0x5A74Cb32D36f2f517DB6f7b0A0591e09b22cDE69) | Yearn Accountant (0% management, 10% performance) |
| FlexLenderStrategy — yvWETH-2 | [`0x7E4a6A89583e117C641aB3ce8897209800A3F2E3`](https://etherscan.io/address/0x7E4a6A89583e117C641aB3ce8897209800A3F2E3) | TokenizedStrategy v3.0.4 |
| Flex Lender `ysWETH` | [`0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36`](https://etherscan.io/address/0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36) | Flex Lender (Yearn TokenizedStrategy) |
| Flex TroveManager — yvWETH-2/WETH | [`0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C`](https://etherscan.io/address/0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C) | EIP-1167 clone, Factory v1.1.0 |
| Flex Price Oracle — yvWETH-2/WETH | [`0x4E2cAD94B2139f03C65B5677A84C2aeAC259B96C`](https://etherscan.io/address/0x4E2cAD94B2139f03C65B5677A84C2aeAC259B96C) | `morpho_oracle.vy` over a feedless [`MorphoChainlinkOracleV2`](https://etherscan.io/address/0xcDf094B6Ba4a90A9d6c06F2b8D00D2a74920Cb52) |
| FlexExitRouter | [`0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD) | Exit path for the Flex leg |

### Governance Contracts

Vault role bitmasks read with `roles(address)` at the snapshot block; identical on yvWETH-2.

| Contract | Address | Configuration |
|----------|---------|---------------|
| Yearn V3 Role Manager | [`0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41`](https://etherscan.io/address/0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41) | `role_manager`; category 420 |
| Daddy / ySafe | [`0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52`](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) | 6-of-9 Safe — all roles except ADD_STRATEGY and ACCOUNTANT (`16374`); one owner replaced one-for-one on November 16, 2026 ([tx](https://etherscan.io/tx/0xf2ac69b26faa0ebcffcf6bdc8ea20263ca70331dc28336121a053b0d180b63ac)) |
| Brain | [`0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7`](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7) | 3-of-6 Safe — REVOKE_STRATEGY, QUEUE, REPORTING, DEBT, DEPOSIT_LIMIT, PROFIT_UNLOCK, DEBT_PURCHASER, EMERGENCY (`14706`); `management` on the strategy |
| Security | [`0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0`](https://etherscan.io/address/0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0) | 4-of-7 Safe — DEBT, MAX_DEBT, EMERGENCY (`8384`); `emergencyAdmin` on the strategy |
| Strategy Manager (Timelock) | [`0x88ba032be87d5eF1FbE87336B7090767F367BF73`](https://etherscan.io/address/0x88ba032be87d5eF1FbE87336B7090767F367BF73) | 7-day TimelockController — ADD_STRATEGY, REVOKE_STRATEGY, FORCE_REVOKE, ACCOUNTANT, MAX_DEBT (`143`) |
| Keeper | [`0x604e586F17cE106B64185A7a0d2c1Da5bAce711E`](https://etherscan.io/address/0x604e586F17cE106B64185A7a0d2c1Da5bAce711E) | yHaaS — REPORTING (`32`) |
| Debt Allocator | [`0x1e9eB053228B1156831759401dE0E115356b8671`](https://etherscan.io/address/0x1e9eB053228B1156831759401dE0E115356b8671) | REPORTING + DEBT_MANAGER (`96`) |

### Strategies

| # | Strategy | Name | Current Debt (WETH) | Allocation |
|---|----------|------|--------------------:|-----------:|
| 1 | [`0xc56413869c6CDf96496f2b1eF801fEDBdFA7dDB0`](https://etherscan.io/address/0xc56413869c6CDf96496f2b1eF801fEDBdFA7dDB0) | yvWETH-1 | 1 wei | 0% |
| 2 | [`0x7E4a6A89583e117C641aB3ce8897209800A3F2E3`](https://etherscan.io/address/0x7E4a6A89583e117C641aB3ce8897209800A3F2E3) | Flex yvWETH-2/WETH Lender | 310.6135 | 100.0% |
| — | [`0x7f33b05c34F7384A325436263F24500679Cc76C4`](https://etherscan.io/address/0x7f33b05c34F7384A325436263F24500679Cc76C4) | Flex wstETH/WETH Lender | 0 | 0% (approved, not in the default queue) |

The first two strategies were added on September 18, 2026 and sit in the default queue (`use_default_queue() = false`, so a withdrawer may pass its own order). New deposits are routed through yvWETH-1 before the debt allocator moves them to Flex; the two resulting 1–2 wei rounding losses in October are the only losses the vault has recorded across its 34 strategy reports.

The third strategy was queued through the 7-day timelock on November 16 and added on November 24, 2026 (`max_debt` 10,000 WETH, Brain `management`). It lends into Flex's [wstETH/WETH market](https://etherscan.io/address/0x5fF405CC51705D609F7F2CCc2Bb36a66675938fC) through the newer router with collateral minimums. Brain or the debt allocator can fund it without a further timelock. That market's lender today is yvWETH-1, and 99.7% of its debt is owed by yvWETH-2's ~10x wstETH looper ([Flex report](./flex.md#historical-track-record)).

## Audits and Due Diligence Disclosures

- **Yearn V3:** the vault and TokenizedStrategy framework are covered by Yearn's V3 audits (ChainSecurity, yAcademy, Statemind; see [yvUSDC-1](./yearn-yvusdc.md#yearn-v3-core-audits)). The vault runs v3.1.0, a later release than the v3.0.2 audited by Statemind.
- **Flex:** six published reviews, including two Dedaub audits; the August 2026 Dedaub review of the deployed v1.1 code found no Critical, High, Medium or Low issues ([Flex report](./flex.md#audits-and-due-diligence-disclosures)). The `FlexLenderStrategy` and the yvWETH-2 market's `morpho_oracle.vy` wrapper are in the reviewed code.
- **yvWETH-2 strategies:** Yearn V3 strategies (Spark lender-borrower, LST Aave looper, Lido accumulator) under Yearn's internal review process. No strategy-specific external audit is published in [yearn-security](https://github.com/yearn/yearn-security/tree/master/audits).

### Bug Bounty

- **Yearn — [Immunefi](https://immunefi.com/bug-bounty/yearnfinance/scope/)** (live since July 2021, max payout $200K). Its assets include the Vault V3.1.0 implementation ([`0xdD3FA86409658d207A9BE0141eE560C8db557824`](https://etherscan.io/address/0xdD3FA86409658d207A9BE0141eE560C8db557824)) behind this vault, the [V3.1.0 Vault Factory](https://etherscan.io/address/0x310aC28ACF5E514abDbFF9Ab25e21f1bfe22bcAC) that deployed it and TokenizedStrategy V3.1.0 ([`0x310f5Db015E9d6E542fd41bd4542640790791e76`](https://etherscan.io/address/0x310f5Db015E9d6E542fd41bd4542640790791e76)), all added June 23, 2026; the v3.0.4 Vault Factory and TokenizedStrategy are listed as well. Yearn also runs a [Sherlock bug bounty](https://audits.sherlock.xyz/bug-bounties/30).
- **Flex — [Mantis](https://mantis.inverse.finance/orgs/flex/bounties/flex)**, published November 18, 2026 (read from Mantis's public [bounty API](https://mantis.inverse.finance/api/v1/bounties) on November 25, 2026). Rewards: **critical $20K–$200K, high $5K–$20K** (USD); no medium or low tier. At the December 1, 2026 page read the program shows **"Paused — Not accepting new reports"** (last updated November 30).
  - **Scope:** deployed, Flex-owned code in [flex-contracts](https://github.com/flexmeow/flex-contracts) and [flex-allocator](https://github.com/flexmeow/flex-allocator), "including the allocator strategies and exit router". Flex's [deployment list](https://github.com/flexmeow/flex-allocator/blob/master/script/README.md) names this vault's `FlexLenderStrategy` and the `FlexExitRouter`; the endorsed v1.1 yvWETH-2/WETH Lender and TroveManager are Flex-contracts code.
  - **Excluded:** Yearn vaults and shared Yearn code (reported to Yearn's programs), third-party price sources such as the Morpho oracle under this market's oracle, findings that depend on an administrator using existing privileges, expected outcomes of liquidations, redemptions, auctions or bad-debt handling, unendorsed markets, pre-v1.1 contracts, undeployed code, and issues acknowledged in Flex's audits.
  - **Known issue (medium):** a Lender redemption scans at most 1,000 Troves; if they do not cover the request, the Lender still burns all submitted shares while auctioning only the collateral reached. Mantis notes that allocator routes can set a collateral minimum, but the deployed router and strategy used by this vault have none (see *Liquidity Risk*). The market has 10 Troves, so the limit is not reachable today.
- **SEAL Safe Harbor:** TODO — neither Yearn's nor Flex's adoption was checked against the [Safe Harbor registry](https://safeharbor.securityalliance.org/); the [Flex report](./flex.md) found Flex absent from it.

## Historical Track Record

- **Vault deployed:** September 16, 2026 (block 25990897); first funded September 18 (10 WETH from the 2-of-7 Safe). The Recovery Vault deposited 100.00 WETH on October 6, 88.63 WETH on October 12 and 111.35 WETH on October 16 — **~11 weeks** in production and **~7 weeks** at its current size.
- **Flex market:** deployed September 16 and endorsed September 17, 2026 ([tx](https://etherscan.io/tx/0xfb37c1c926d7527c79f9c0549d6d9394ffefc68f02ac3a7b76ecb813bcdc99ff)). Through December 1 it has emitted **no `LiquidateTrove` or `BadDebt` event**, and neither the Lender nor the strategy has reported a loss.
- **yvWETH-2:** deployed March 15, 2024 through Yearn's v3.0.2 factory. None of its 401 strategy reports since inception carried a loss above 1e-6 WETH. Its assets grew from 638.9 WETH on August 12 to 3,985.1 WETH on November 10 and **4,904.96 WETH** at the snapshot. On November 24 it added a wstETH/WETH looper that borrows from Flex.
- **Security incidents:** none for this vault, the Flex market, or yvWETH-2.

## Funds Management

### Strategy: Flex yvWETH-2/WETH Lender (100%)

The `FlexLenderStrategy` deposits WETH into the `ysWETH` Lender and reports `idle + Lender shares × Lender PPS` (Lender PPS 1.002316). The Lender lends to 10 Troves; because the strategy holds 99.97% of the Lender, **this vault is the market's entire lender side**.

| Metric | Value |
|---|---|
| Interest-accrued debt (`get_trove_debt_after_interest`) | **310.8856 WETH** across 10 Troves |
| Pledged collateral | 324.7338 yvWETH-2 at **1.094361 WETH/share** (oracle = yvWETH-2 `convertToAssets`) → **355.3761 WETH** (~$598,900) |
| Backing CR | **114.31%** against a 110% MCR |
| Trove CR range | 110.17% – 131.85% |
| Debt below 110.5% CR | 27.2% (three Troves at 110.17–110.28%) |
| Debt below 112% CR | 79.0% |
| Largest Trove | 17.7% of debt (54.92 WETH at 111.11%) |
| Debt-weighted borrow rate | 2.01% (range 1.70–2.60%) |
| First-loss reserve (`unclaimed_protocol_fees`) | 0.0662 WETH |
| Unpledged residue | none (`collateral_balance` equals pledged collateral) |

**Same-party lending and borrowing.** The 2-of-7 Safe that holds 3.2% of yvFlexWETH also borrows 53.98 WETH (17.4% of market debt) at 110.24% CR. The arrangement is visible onchain; whose Safe it is is not publicly attributed.

**What a lender loss requires.** Collateral and debt are both WETH-denominated, so ordinary ETH price moves do not change Trove CRs; only the yvWETH-2 share price does. Two different mechanisms can cost lenders money:

- **Liquidation bad debt.** A liquidation takes `debt × (1 + fee)` in collateral, with the fee rising linearly from 0.5% at the 110% MCR to 5% at the 105% max-penalty CR. A Trove is underwater, and its shortfall is socialized to the Lender, once collateral is worth less than `debt × (1 + fee)` ([`trove_manager.vy`](https://github.com/flexmeow/flex-contracts/blob/ac0835f47e8cf7a3b3e7db2dbe3ac5cbebd5148d/src/trove_manager.vy#L1078-L1143)). With the fee schedule, that boundary is exactly **105% CR**. For the lowest Trove at the snapshot (110.17%), a yvWETH-2 PPS fall of **`1 − 105/110.17 ≈ 4.7%`** can start producing bad debt, assuming unchanged debt and no earlier liquidation. The 0.0662 WETH protocol fee reserve absorbs the first of it. yvWETH-2's PPS moves in discrete steps when its strategies report, and a loss is booked immediately, so a single loss report can carry Troves through the 105–110% band before anyone can liquidate.
- **Redemption-auction execution.** When this vault exits through `FlexExitRouter`, borrower collateral is sold in one-day Dutch auctions floored at 99% of oracle value. That discount (up to ~1%) falls on the exiting holder as an undelivered amount booked against that withdrawal, not on the Lender's remaining holders.

### Collateral: yvWETH-2

yvWETH-2 ([`0xAc37729B76db6438CE62042AE1270ee574CA7571`](https://etherscan.io/address/0xAc37729B76db6438CE62042AE1270ee574CA7571)) is a Yearn V3 vault (v3.0.2) under the same `RoleManager` and role bitmasks as this vault (category 2). It holds **4,904.96 WETH**, fully deployed, with a 10,000 WETH deposit limit and a 10-day profit unlock. Its debt:

| Strategy | Debt (WETH) | Share | What it does | Withdrawable now |
|---|---:|---:|---|---:|
| [Spark wstETH to yvUSD Lender Borrower Accumulator](https://etherscan.io/address/0x13f6Cb609959a43c3bE29407766A683b42e26D28) | 2,508.66 | 51.1% | Stakes WETH to wstETH and deposits it into the [Spark wstETH/USDS (yvUSD) Lender Borrower](https://etherscan.io/address/0x41cfE42D221a591C6308Dcea419015Ba8570B380): 2,008.55 wstETH collateral on Spark, 2.511M USDS borrowed and lent into yvUSD through the [USDS→USD convertor](https://etherscan.io/address/0x7a716dA432531c0DCeC0F4915d877631AA258fa3). LTV 59.31% vs an 84% liquidation threshold | **0** |
| yvWETH-1 | 1,271.97 | 25.9% | [yvWETH-1](./yearn-yvweth.md) (score 1.49), in the default queue | 1,272.02 |
| [wstETH/WETH Spark Looper](https://etherscan.io/address/0x68A14629cb07c74259f481382fE8b6cFD8970121) | 1,044.88 | 21.3% | wstETH/WETH loop on Spark at **6.59x leverage** (target 8.0x, max 8.5x), LTV 84.82% vs a 93% liquidation threshold | 1,527.82, but **not in the default queue** (`use_default_queue = true`) |
| [wstETH/WETH Flex Looper](https://etherscan.io/address/0xFEDBE4377C42365b2349f85869e8464d15bA704b) | 79.46 | 1.6% | Added November 24, 2026. Borrows 717.03 WETH from Flex's wstETH/WETH market (99.7% of its debt) at ~10x leverage (max 11x); that market's lender is yvWETH-1 | 79.79, not in the default queue |
| [Spark WETH/USDS (yvUSD) Lender Borrower](https://etherscan.io/address/0x5E8A9Acd00AdCED69b30D36929CbF7D4d4F9AE1F) | 0 | 0% | Defunded since November 10; still in the default queue | — |
| [Morpho Y-WETH Compounder](https://etherscan.io/address/0xd9BA99D93ea94a65b5BC838a0106cA3AbC82Ec4F) | 0 | 0% | Approved and in the default queue with a 10,000 WETH `max_debt`; Brain or the debt allocator can fund it without a timelocked strategy addition | — |

**Consequences for this vault:**

- **The collateral is leveraged ETH yield, not plain WETH.** About half of yvWETH-2 borrows USDS against wstETH and lends it to yvUSD: a 10% yvUSD loss on the 2.51M USDS lent would cost ~149 WETH, **~3.0% of yvWETH-2**. The Spark looper adds wstETH/WETH exposure at 6.59x: a ~8.8% fall in Spark's wstETH/WETH valuation would reach its liquidation threshold.
- **Yearn credit loops.** yvWETH-2 now holds 25.9% in yvWETH-1, and yvWETH-1 lends 717 WETH to yvWETH-2's Flex looper. A loss in either loop feeds yvWETH-2's PPS, which is this market's only price input.
- **ETH price moves matter indirectly.** The lender-borrower holds USD debt against wstETH; a ~29% ETH fall from the snapshot would take it to its liquidation threshold unless the keeper deleverages first.
- **yvWETH-2 shares are concentrated.** Holders: a `mixWETH` ("WETH Mix Yield Token") vault's adapter ([`0x8c8BA78A8be6047A71a183d6680fAf32FF9e0209`](https://etherscan.io/address/0x8c8BA78A8be6047A71a183d6680fAf32FF9e0209), 68.6%), the yETH Recovery Vault directly (10.0%), this Flex market (7.2%) and the yGauge (4.9%).
- **yETH Recovery Vault correlation.** The Recovery Vault holds 491.31 WETH of yvWETH-2 directly *and* 300.51 WETH of yvFlexWETH, which is collateralized by yvWETH-2. A yvWETH-2 impairment hits it twice.

### Accessibility

- **Deposits:** permissionless ERC-4626 deposit of WETH. Deposits land in yvWETH-1 until the debt allocator or Brain moves them to Flex.
- **Withdrawals:** permissionless ERC-4626 `withdraw`/`redeem`, but `maxWithdraw` is **0** at the snapshot: the Lender holds no idle WETH and yvWETH-1 holds 1 wei. All exits go through the `FlexExitRouter`.
- **Fees:** 0% management, 10% performance at the vault, on top of the Flex Lender's 10%.

### Token Mint Authority

**Mint mechanism:** permissionless ERC-4626 `deposit`/`mint`; Yearn V3 vault shares have no privileged minter.

**Mint requires backing:** yes — atomic `transferFrom` before `_mint`. Performance-fee shares are minted to the accountant only against reported profit.

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| Any caller of `deposit()` / `mint()` | ✓ | ✓ | Permissionless ERC-4626 | Subject to `deposit_limit` (DEPOSIT_LIMIT_MANAGER: Daddy / Brain) |

**Rate limits / supply caps:** none at the vault (`deposit_limit = 1e29`); the Lender's 10,000 WETH limit and the strategy's 10,000 WETH `max_debt` bound deployment.

### Collateralization

- **Over-collateralized, onchain, single-asset.** 114.31% backing in yvWETH-2, a yield-bearing WETH vault, against WETH debt. Running near the 110% MCR is the intended looping design for alike assets.
- **Collateral quality is the weak point.** yvWETH-2 is itself leveraged (a Spark lender-borrower into yvUSD, a 6.59x Spark looper, a ~10x Flex looper) and unassessed in this repository. Its standard queue can pay out ~1,272 WETH through yvWETH-1 (26%).
- **Small buffer.** 27.2% of debt is within 0.5% of liquidation, the lowest Trove is ~4.7% of yvWETH-2 PPS above the 105% bad-debt line, and the protocol fee reserve is 0.066 WETH.

### Provability

- **Vault and Lender PPS:** onchain ERC-4626; Lender PPS is cached at each Flex keeper report and unlocks profit over 4 days.
- **Market backing:** recomputable from the TroveManager (`sync_total_debt()`, `troves(id)`) and the oracle.
- **yvWETH-2 PPS:** onchain, from its strategies' `totalAssets()`. The accumulator values its lender-borrower shares through `valueOfWstETH()`, and the lender-borrowers value Spark positions through Spark's oracle — onchain but model-dependent.

## Liquidity Risk

- **Standard redemption: 0 WETH.** `maxWithdraw` for the Recovery Vault returns 0 at the snapshot. The yearn.fi interface's withdraw paths (direct ERC-4626, Enso zap, and two vault-specific zappers in [`yearn/yearn.fi`](https://github.com/yearn/yearn.fi) `main` at [`1e0f1b7`](https://github.com/yearn/yearn.fi/commit/1e0f1b7)) call the vault directly and do not use the router. Flex's own [lend page](https://flexmeow.com/lend/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F/withdraw) does not either: for allocator vaults it calls `withdraw(amount, user, user, maxLoss = 0)` on the vault and caps the amount at `maxWithdraw` (page source read November 10, 2026). **Neither interface can withdraw anything from this vault today**; the router exit is reachable only by calling the contract directly.
- **Router exit: asynchronous.** `FlexExitRouter.redeem()` sets the exiting holder as the strategy's proceeds receiver. The Lender then redeems the lowest-rate Troves and sells their yvWETH-2 in one-day Dutch auctions starting at 100% of oracle value and floored at 99%; proceeds go to the holder as auctions are taken. The vault books the not-yet-delivered portion as a loss on that withdrawal only, so the caller must pass a high `maxLoss`, and the exiting holder bears execution.
- **No collateral minimum on the deployed exit path.** The deployed [`FlexExitRouter`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD#code) exposes `redeem(vault, shares, receiver, maxLoss, strategies)` and the deployed strategy's `forceFreeFunds(_amount, _minOut)` checks only atomically delivered WETH. Neither checks how much collateral the redemption auctioned. Flex's newer `flex-allocator` code adds a per-strategy `_minCollateralOut`; it is deployed only for Flex's newer strategies (yvUSDC-1's and yvWETH-1's, via router [`0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a`](https://etherscan.io/address/0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a)), not for this vault's immutable strategy. The [Mantis bounty](https://mantis.inverse.finance/orgs/flex/bounties/flex) lists the related known issue: a redemption that exhausts the TroveManager's 1,000-Trove scan burns all submitted Lender shares while auctioning less collateral. With 10 Troves this is not reachable today.
- **Auction takers depend on yvWETH-2 liquidity.** A taker clears near par by redeeming yvWETH-2 for WETH. yvWETH-2's standard queue can pay out ~1,272 WETH through yvWETH-1, and `maxWithdraw` for the TroveManager covers the market's full 355.38 WETH of collateral. That capacity is shared with yvWETH-2's other holders (68.6% is one `mixWETH` adapter), and the accumulator (51.1%) returns a withdraw limit of 0. The two loopers sit outside the default queue.
- **Large holder impact.** The Recovery Vault holds 96.8% of shares and the vault is the market's only lender, so a full exit means auctioning essentially all of the market's yvWETH-2 collateral.
- **Same-value asset:** WETH in, WETH out; the auctioned collateral is WETH-denominated.

## Centralization & Control Risks

### Governance

The vault uses the **standard Yearn V3 governance pattern**: immutable vault, Yearn `RoleManager`, 7-day timelock on adding strategies and changing the accountant (Daddy, 6-of-9, is the sole proposer), and no EOA roles — the same setup as yvWETH-1. Brain (3-of-6) and the debt allocator can move debt between the three approved strategies without a timelock. Daddy's owner set changed one-for-one on November 16 (still 6-of-9); the same transaction queued the third strategy's addition through the timelock.

**Flex governance is outside this layer.** Flex's `Daddy` contract is the Lender's `management` and performance-fee recipient and can change its fee, keeper, deposit limit and shutdown, with no timelock; independent control of its 3-of-5 Safe is unconfirmed, and Yearn's Strategist MultiSig, one of its owners since November 8, 2026, is not needed for a quorum ([Flex report](./flex.md#governance)). No Yearn role can override it. It cannot seize Lender assets or borrower collateral. The yvWETH-2 market's oracle has no admin switch.

### Critical Permission Paths and Weakest Link

Roles were read at block 26536830 with `roles(address)` on the vault and yvWETH-2, `management()` / `emergencyAdmin()` / `keeper()` on the strategy and Lender, `getThreshold()` on each Safe, and `hasRole` plus a full `RoleGranted` scan (from the timelock's creation block 24242692) on the [TimelockController](https://etherscan.io/address/0x88ba032be87d5eF1FbE87336B7090767F367BF73). Every holder below is a Safe or a contract; no EOA holds a vault, strategy or Lender role. The [`TimelockExecutor`](https://etherscan.io/address/0xF8f60BF9456A6e0141149Db2DD6f02C60da5779B) that holds `EXECUTOR_ROLE` lists only Brain in `getExecutors()`, and the keeper and debt allocator are governed by Brain.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Add a strategy or change the accountant on the vault (`add_strategy`, `set_accountant`) | [Timelock](https://etherscan.io/address/0x88ba032be87d5eF1FbE87336B7090767F367BF73) (bitmask `143`); Daddy is the sole proposer | 7-day delay; Daddy 6-of-9 to propose; Brain can cancel | All 310.61 WETH |
| Write off a strategy's debt (`force_revoke_strategy`) or reorder/revoke strategies on the vault | [Daddy](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) (bitmask `16374`) | 6-of-9 Safe; **no timelock** | Debt of the revoked strategy, up to 310.61 WETH booked as loss |
| Move debt between approved strategies (`update_debt`), set queue, deposit limit, profit unlock | [Brain](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7) (`14706`), [Security](https://etherscan.io/address/0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0) (`8384`), [debt allocator](https://etherscan.io/address/0x1e9eB053228B1156831759401dE0E115356b8671) (`96`, governed by Brain) | 3-of-6 / 4-of-7 Safes; **no timelock**; only the vault's three approved strategies (yvWETH-1 and two Flex Lenders) | Allocation only; funds stay in Yearn or Flex |
| Force a Lender redemption (`FlexLenderStrategy.forceFreeFunds(_amount, _minOut)`) | Brain as strategy `management` | 3-of-6 Safe; **no timelock**; `_minOut` covers only atomically delivered WETH, no collateral minimum | Lender position; collateral sold in one-day Dutch auctions floored at 99% of oracle value |
| Shut down the strategy and `emergencyWithdraw` | Security as strategy `emergencyAdmin`; Brain as `management` | 4-of-7 / 3-of-6 Safe; no minimum on the redemption | Same as above |
| yvWETH-2 strategy parameters (looper leverage, lender-borrower LTV targets) | Brain as `management` of the yvWETH-2 strategies | 3-of-6 Safe; no timelock; code caps such as the Spark looper's 8.5x and the Flex looper's 11x max | yvWETH-2 PPS, which is this market's only collateral price input |
| Lender fee, keeper, deposit limit, shutdown | Flex [`Daddy`](https://etherscan.io/address/0x4e8341C77c94cCE982AB96d92BB28D69f4638290) contract, owned by the [Flex 3-of-5 Safe](https://etherscan.io/address/0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67) (independent control unconfirmed; Yearn SMS one of five owners since November 8, 2026) | No timelock; `performanceFee` capped by `MAX_FEE() = 5000` (50% of profit); Lender has no `_emergencyWithdraw` ([Flex report](./flex.md#governance)) | Yield only; cannot move principal or collateral |
| Market oracle and TroveManager parameters | None: immutable EIP-1167 clones; oracle has no admin switch | Code | — |

**Weakest credible path to material loss:** **Brain (3-of-6 Safe, no timelock)**. As strategy `management` it can force a Lender redemption that auctions the market's yvWETH-2 collateral with no collateral minimum, and as `management` of the yvWETH-2 strategies it can push the leverage that sets this market's collateral price. Neither action can send funds to Brain; losses are bounded by the auction floor (99%) and by yvWETH-2's strategy caps, but they would land on this vault as the market's sole lender. Comparably weak: **Daddy (6-of-9)** can instantly `force_revoke_strategy`, writing off the Flex strategy's 310.61 WETH of debt as a vault loss. The **Flex 3-of-5 Safe** has unconfirmed independent control, but its Lender powers are yield-side only. No EOA or Safe below three signers holds a fund-moving, loss-reporting or oracle path, so the total-centralization gate is not triggered.

### Programmability

- Vault PPS, deposits and withdrawals are onchain and programmatic; reports are keeper-driven.
- A pending Flex redemption auction blocks the strategy's report until it settles.
- yvWETH-2's lender-borrowers and looper rely on Yearn keepers to tend LTV and leverage.

### External Dependencies

| Dependency | Criticality | Notes |
|---|---|---|
| **Flex — yvWETH-2/WETH market** | Critical | 100% of debt in one isolated market of a ~6-month-old protocol with untimelocked governance with unconfirmed independent control and a new bug bounty (Mantis, since November 18, 2026, paused by December 1, max $200K). [Flex report](./flex.md) |
| **yvWETH-2** | Critical | Sole collateral and sole price input (feedless Morpho oracle on its `convertToAssets`). Leveraged, partly illiquid, unassessed |
| **yvUSD** | High | ~51% of yvWETH-2 lends borrowed USDS into it. [yvUSD report](./yearn-yvusd.md) |
| **Spark / Lido wstETH** | High | Venue for yvWETH-2's lender-borrower and Spark looper; wstETH collateral |
| **yvWETH-1 / Flex wstETH market** | Medium | 25.9% of yvWETH-2 is yvWETH-1, which lends to yvWETH-2's Flex looper. [yvWETH-1 report](./yearn-yvweth.md) |
| **Yearn V3 framework** | High | Vault, strategy and yvWETH-2 inherit Yearn's audited V3 contracts |

## Operational Risk

- **Vault operator:** Yearn — established team, named Daddy signers, BORG legal wrapper.
- **Underlying operator:** Flex's team is pseudonymous with no legal entity; its risks page denies the admin powers its governance contract holds.
- **Documentation:** neither Yearn nor Flex documents or exposes the router exit for this vault; yvWETH-2's strategy mix is not documented outside onchain state.
- **Monitoring:** generic Yearn vault-flow and timelock monitors apply; [`yearn/monitoring-scripts-py`](https://github.com/yearn/monitoring-scripts-py) has no Flex-specific monitor. Flex runs an open-source [`monitoring-bot`](https://github.com/flexmeow/monitoring-bot) (last commit [`30eedda`](https://github.com/flexmeow/monitoring-bot/commit/30eedda), which added this vault) that posts Telegram notifications for Trove, redemption, liquidation, auction, registry and allocator-vault events. It has no `BadDebt` subscription and no CR or PPS thresholds. Flex also publishes [liquidator](https://github.com/flexmeow/liquidator-bot) and [Dutch-auction taker](https://github.com/flexmeow/dutch-taker-bot) bots.

## Monitoring

Existing coverage: Yearn's generic Large Flows and timelock monitors (the vault is Kong-indexed) and Flex's Telegram event feed (see *Operational Risk*). Nothing alerts on yvWETH-2 PPS, market CR, or bad debt; the items below are recommendations.

### Key Contracts

| Contract | Address | Monitor |
|---|---|---|
| yvFlexWETH Vault | [`0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F`](https://etherscan.io/address/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F) | `pricePerShare()`, `totalAssets()`, `strategies(address)`, `StrategyReported` with loss, `StrategyChanged`, `Shutdown` |
| FlexLenderStrategy | [`0x7E4a6A89583e117C641aB3ce8897209800A3F2E3`](https://etherscan.io/address/0x7E4a6A89583e117C641aB3ce8897209800A3F2E3) | `totalAssets()`, `pendingAuctionId()`, report freshness |
| Flex Lender `ysWETH` | [`0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36`](https://etherscan.io/address/0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36) | `pricePerShare()`, `Reported` with `loss > 0`, `performanceFee()`, `isShutdown()` |
| Flex TroveManager | [`0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C`](https://etherscan.io/address/0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C) | `sync_total_debt()`, Trove CRs, `BadDebt`, `LiquidateTrove`, `unclaimed_protocol_fees()` |
| yvWETH-2 | [`0xAc37729B76db6438CE62042AE1270ee574CA7571`](https://etherscan.io/address/0xAc37729B76db6438CE62042AE1270ee574CA7571) | `pricePerShare()` (any decrease), strategy losses, standard withdrawable amount |
| yvWETH-2 lender-borrowers / looper | [`0x41cfE42D221a591C6308Dcea419015Ba8570B380`](https://etherscan.io/address/0x41cfE42D221a591C6308Dcea419015Ba8570B380), [`0x5E8A9Acd00AdCED69b30D36929CbF7D4d4F9AE1F`](https://etherscan.io/address/0x5E8A9Acd00AdCED69b30D36929CbF7D4d4F9AE1F), [`0x68A14629cb07c74259f481382fE8b6cFD8970121`](https://etherscan.io/address/0x68A14629cb07c74259f481382fE8b6cFD8970121) | `getCurrentLTV()` vs liquidation factor; looper `getCurrentLeverageRatio()` |
| Flex governance Safe | [`0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67`](https://etherscan.io/address/0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67) | any execution; signer/threshold changes |

### Critical Events & Thresholds

- **Any yvWETH-2 PPS decrease** — immediate; it is this market's only price input.
- **Market backing CR** below 111%, any `BadDebt`, any Trove below 105% CR unliquidated for over an hour, or a Lender `Reported` loss — page.
- **yvWETH-2 leverage:** lender-borrower LTV above 80% of its liquidation factor (the strategies' warning level), Spark looper leverage above 8.5x, or Flex looper leverage above 11x.
- **yvWETH-2 liquidity:** standard withdrawable amount below the market's pledged collateral value.
- **Flex governance:** Lender fee, keeper, deposit limit or shutdown change.
- **Holder movement:** any Recovery Vault debt change on this vault; any router exit; any debt to the approved Flex wstETH/WETH Lender strategy.

## Risk Summary

### Key Strengths

- **Standard Yearn governance** at the vault: immutable, RoleManager, 7-day timelock on strategy additions, no EOA roles.
- **Over-collateralized, alike-asset lending:** WETH lent against a WETH vault share at 114.31%, with no oracle admin switch.
- **Clean record so far:** no liquidation, bad debt or Lender loss in the market; no material loss in 401 yvWETH-2 reports.

### Key Risks

- **Single market, single collateral:** 100% of the vault depends on one Flex market whose only collateral is yvWETH-2.
- **Leveraged, unassessed collateral:** yvWETH-2 runs a Spark lender-borrower into yvUSD, a 6.59x Spark looper and a ~10x Flex looper funded by yvWETH-1, and it has nearly quadrupled since mid-October.
- **No standard exit:** `maxWithdraw` is 0 and neither yearn.fi nor Flex's interface offers the router path; holders must call `FlexExitRouter` directly and wait on auctions that depend on yvWETH-2's limited standard liquidity.
- **Who bears losses:** 96.8% of the vault belongs to the yETH Recovery Vault, so about a third of any loss falls on yETH claimants; that vault also holds yvWETH-2 directly.
- **Thin buffer and young history:** 27.2% of debt within 0.5% of liquidation; ~11 weeks in production.

### Critical Risks

- None identified. A yvWETH-2 PPS fall of about 4.7% from the snapshot, if it outran liquidation, would start to socialize bad debt to this vault after Flex's small fee reserve — the designed loss path of a CDP lender, but here concentrated on one market and one collateral.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [ ] **Unverified contract source** — *Not triggered.* Vault, strategy, Flex contracts, yvWETH-2 and its strategies are Etherscan-verified.
- [ ] **No audit** — *Not triggered.* Yearn V3 and Flex are audited.
- [ ] **Unverifiable reserves** — *Not triggered.* All positions are onchain.
- [ ] **Total centralization** — *Not triggered.* Multisig roles with a 7-day timelock.

**All gates pass.** Proceed to category scoring.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits** — Yearn V3 audited by three top firms and Flex reviewed six times, but the vault runs v3.1.0 and the yvWETH-2 strategies have no published external audit. Yearn (Immunefi) and Flex (Mantis, launched November 18, 2026) bounties each cap at $200K, not above the rubric's >$200K bar. → **2**

**Subcategory B: Historical Track Record** — ~11 weeks in production, ~7 weeks at its current ~$523K: the rubric's <3 months row. → **5**

**Audits & Historical Score = (2 + 5) / 2 = 3.5**

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance** — Standard Yearn setup, identical to yvWETH-1: immutable vault, 7-day timelock, multisig roles, no EOA roles. Flex's governance is scored as a dependency. → **1**

**Subcategory B: Programmability** — Onchain, keeper-driven. → **1**

**Subcategory C: External Dependencies** — 100% of debt sits in one Flex market whose sole collateral and sole price input is yvWETH-2, a leveraged, unassessed vault that itself depends on Spark, Lido, yvUSD and a Yearn-funded Flex loop. That is the rubric's single-point-of-failure row. → **5**

**Centralization Score = (1 + 1 + 5) / 3 = 2.33**

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization** — Onchain over-collateralization at 114.31%, but in a single, leveraged, partly illiquid and unassessed collateral, with 27.2% of debt within 0.5% of liquidation and the lowest Trove ~4.7% above the bad-debt line: the rubric's "mixed quality or newer protocols" row. → **3**

**Subcategory B: Provability** — Fully onchain at every layer, though yvWETH-2's valuation passes through strategy models and Spark's oracle. → **1**

**Funds Management Score = (3 + 1) / 2 = 2.0**

#### Category 4: Liquidity Risk (Weight: 15%)

No standard redemption is available (`maxWithdraw = 0`); every exit is asynchronous through the router and one-day auctions, which neither yearn.fi nor Flex's interface offers. Auction takers rely on yvWETH-2's standard liquidity (~1,272 WETH via yvWETH-1, shared with its other holders), and the single 96.8% holder's exit would auction the whole market. Same-value assets temper the score. → **4**

#### Category 5: Operational Risk (Weight: 5%)

Yearn operates the vault; the underlying is run by a pseudonymous team with no legal entity, no Flex-specific monitoring, and an undocumented exit path. → **2**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|------:|-------:|---------:|
| Audits & Historical | 3.5 | 20% | 0.700 |
| Centralization & Control | 2.33 | 30% | 0.700 |
| Funds Management | 2.0 | 30% | 0.600 |
| Liquidity Risk | 4.0 | 15% | 0.600 |
| Operational Risk | 2.0 | 5% | 0.100 |
| **Final Score** | | | **2.70/5.0** |

The Centralization score is (1 + 1 + 5) / 3 = 2.3333, weighted 0.700. The weighted sum is 2.70.

**Optional Modifiers:** None apply (vault < 2 years).

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| 1.00–1.49 | Minimal Risk | Approved, high confidence |
| 1.50–2.49 | Low Risk | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | **Approved with enhanced monitoring** |
| 3.50–4.49 | Elevated Risk | Limited approval, strict limits |
| 4.50–5.00 | High Risk | Not recommended |

**Final Risk Tier: Medium Risk (2.70/5.0)**. The vault layer is standard Yearn, but the whole position depends on one young Flex market collateralized by a single leveraged, unassessed Yearn vault, with no standard exit. Assessing yvWETH-2 in its own report and implementing the yvWETH-2 PPS and Flex `BadDebt` monitors above are recommended before the Recovery Vault's allocation grows.

---

## Reassessment Triggers

- **Time-based:** reassess in 2 months (January 2027), or with the next Flex reassessment.
- **TVL-based:** reassess if TVL changes by more than ±50% from ~310 WETH, or if a depositor other than the Recovery Vault exceeds 10% of shares.
- **Collateral-based:** reassess on any yvWETH-2 PPS decrease, any yvWETH-2 strategy loss, a new yvWETH-2 strategy, Spark looper leverage above 8.5x, or yvWETH-2 assets moving ±50% from 4,905 WETH.
- **Allocation-based:** reassess if the approved Flex wstETH/WETH Lender strategy receives debt or another strategy is added.
- **Flex-based:** reassess on any `BadDebt` or `LiquidateTrove` in this market, a Lender loss, a market backing CR below 111%, or a Flex governance change.
- **Liquidity-based:** reassess if yvWETH-2's standard withdrawable amount falls below the market's pledged collateral, if the router changes, or after a router exit that realizes a material loss.
- **Governance-based:** reassess on any change to the vault's role holders or the Yearn timelock delay.

## Assessment History

| Date | Score | Notes |
|------|------:|-------|
| [December 1, 2026](https://github.com/yearn/risk-score/pull/589) | 2.70 | Initial assessment at block 26536830. 310.61 WETH, 100% in the Flex yvWETH-2/WETH Lender (114.31% backing, 10 Troves, lowest ~4.7% above the 105% bad-debt line); a second Flex wstETH/WETH Lender strategy approved November 24 with no debt; 96.8% held by the yETH Recovery Vault; yvWETH-2 collateral (4,905 WETH) runs a Spark lender-borrower into yvUSD, a 6.59x Spark looper and a ~10x Flex looper funded by yvWETH-1; no standard exit (`maxWithdraw = 0`) |

---

## Appendix: Contract Architecture

```
   yETH claimants ─► yETHRecoveryVault wrapper (34.2%) ┐
   Yearn Treasury (33.3%) · yChad (32.5%) ─────────────┤
                                                       ▼
            Yearn yETH Recovery Vault  0xd7a540ba…95B6   (2,435 WETH)
              ├─ yvWETH-1 1,643 WETH · yvWETH-2 491 WETH (direct)
              └─ yvFlexWETH 301 WETH
                                   │
                                   ▼
   ┌──────────────────────────────────────────────────────────┐
   │ yvFlexWETH — Yearn V3 vault (v3.1.0)   310.61 WETH        │
   │ 0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F                │
   └──────────────────────────────────────────────────────────┘
     Yearn RoleManager · 7-day timelock · Daddy 6/9 · Brain 3/6 · Security 4/7
                   │ 100%                    ┆ 0% (approved Nov 24)
                   ▼                         ┆
       FlexLenderStrategy 0x7E4a6A89…F2E3    Flex wstETH/WETH Lender strategy 0x7f33b05c…76C4
                   │ deposit   ◄── FlexExitRouter (async exit)
                   ▼
       Flex Lender ysWETH 0x0d57098e…9E36   management: Flex Daddy (3-of-5, no timelock)
                   │ lends WETH
                   ▼
       TroveManager yvWETH-2/WETH 0xEe27D81B…334C   10 Troves · CR 114.31%
         └─ oracle 0x4E2cAD94…B96C → Morpho (feedless) → yvWETH-2 convertToAssets
                   │ collateral
                   ▼
       yvWETH-2 (Yearn V3, 4,905 WETH) 0xAc37729B76db6438CE62042AE1270ee574CA7571
         ├─ 51.1% Spark wstETH→USDS lender-borrower ─► yvUSD   (withdraw limit 0)
         ├─ 25.9% yvWETH-1 ─► (lends 717 WETH to the Flex looper below via Flex wstETH market)
         ├─ 21.3% wstETH/WETH Spark looper 6.59x                (not in default queue)
         └─  1.6% wstETH/WETH Flex looper ~10x                  (not in default queue)
```

**Trust boundaries:** Yearn governs this vault and yvWETH-2. Flex's governance controls the Lender's parameters and cannot be overridden by Yearn, but cannot seize funds. Borrower collateral sits in an immutable Flex TroveManager. This vault, as sole lender, bears any bad debt in the market; its losses pass to the yETH Recovery Vault and, through it, partly to yETH claimants.
