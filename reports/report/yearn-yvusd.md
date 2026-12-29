# Protocol Risk Assessment: Yearn — yvUSD

- **Assessment Date:** March 13, 2026 (Updated: December 29, 2026)
- **Token:** yvUSD (USD yVault)
- **Chain:** Ethereum
- **Token Address:** [`0x696d02Db93291651ED510704c9b286841d506987`](https://etherscan.io/address/0x696d02Db93291651ED510704c9b286841d506987)
- **Final Score: 2.46/5.0**
- **Snapshot:** December 29, 2026

## Overview + Links

yvUSD is a Yearn V3 vault on Ethereum. Depositors supply USDC and receive shares that rise in value as the vault's strategies earn yield. At the snapshot it held $12.5M. About 72% earns Sky farm rewards through Yearn's yvUSDS-1 vault and 11% is lent on Morpho. A further 8% is in two positions borrowed up to 8x against infiniFi and Cap tokens, and 7% is in fixed-term Pendle tokens on 3Jane and infiniFi. About 85% can be redeemed in one transaction; the rest needs a Yearn multisig to act first. Holders can lock yvUSD for extra yield with a 14-day cooldown. Yearn uses yvUSD as collateral on Flex.

**Links:** [Docs](https://docs.yearn.fi/getting-started/products/yvaults/yvusd) · [App](https://yearn.fi/v3/1/0x696d02Db93291651ED510704c9b286841d506987) · [APR API](https://yvusd-api.yearn.fi/api/aprs) · [DefiLlama](https://defillama.com/protocol/yearn-finance)

## Audits and Due Diligence Disclosures

The vault and strategy framework is audited; the strategies that hold yvUSD's riskier 15% are not. Code: [yearn-vaults-v3](https://github.com/yearn/yearn-vaults-v3) and [tokenized-strategy](https://github.com/yearn/tokenized-strategy). Security page: [yearn-security](https://github.com/yearn/yearn-security/blob/master/SECURITY.md).

| Auditor | Published | Scope |
|---------|-----------|-------|
| [ChainSecurity](https://github.com/yearn/yearn-security/tree/master/audits/20230504_ChainSecurity_Yearn_V3) | May 2024 | V3 vaults and TokenizedStrategy |
| [Statemind](https://github.com/yearn/yearn-security/blob/master/audits/20240301_Statemind_Yearn_V3.0.2/Yearn%20V3%20report.pdf) | May 2024 | V3 vaults |
| [yAcademy](https://github.com/yearn/yearn-security/blob/master/audits/20230728_YAcademy_Yearn_V3.0.1/07-2023-Yearn-Vault-V3_yAcademy_Report.pdf) | Jun 2024 | V3 vaults |
| [yAudit](https://github.com/yearn/yearn-security/tree/master/audits/20260601_yAudit_Yearn_V3.1.0) | Jun 2026 | V3.1.0 vaults and TokenizedStrategy, the version the yvUSDS-1 depositor runs on |

- **Not covered:** no external audit was found for the two Flex loopers, the two Pendle strategies, the [Pendle custodian](https://etherscan.io/address/0xf77e66bb0cc7049e01f1dfb9f5cb66bdbb97556d#code), the yvUSDS-1 depositor or the [LockedyvUSD](https://etherscan.io/address/0xAaaFEa48472f77563961Cdb53291DEDfB46F9040#code) wrapper. Yearn reviews strategies internally under its [12-metric framework](https://github.com/yearn/risk-score/blob/master/vaults/RISK_FRAMEWORK.md). Source for all of them is verified on Etherscan.
- **Complexity:** the vault itself is simple and immutable. The surface comes from 21 approved strategies, six of them funded, including flash-loan leverage and fixed-term tokens.

### Bug Bounty

Yearn runs two programs, each paying up to $200,000: [Immunefi](https://immunefi.com/bug-bounty/yearnfinance/information/) for core contracts and [Sherlock](https://audits.sherlock.xyz/bug-bounties/30) for strategies. Yearn was not on the [SEAL Safe Harbor](https://safeharbor.securityalliance.org/) registry when last checked in October 2026.

## Historical Track Record

- **Yearn V3 code:** live since May 2024, about 31 months, with no known exploit of a V3 vault. Yearn's TVL was $126M at the snapshot and has not closed a day below $100M since then ([DefiLlama](https://defillama.com/protocol/yearn-finance)).
- **This vault:** live since January 19, 2026, about 11 months. TVL peaked near $14.6M in November and was $12.5M at the snapshot.
- **Share price:** 1.0484 USDC, up 4.8% since launch, with no decrease across 71 samples. None of the 100 strategy reports since October recorded a loss.
- **New code:** strategies activated since late November hold 82% of assets. The largest, the yvUSDS-1 depositor, only swaps and deposits; the rest are the Flex loopers and one Pendle strategy.
- **Concentration:** [Alchemix mixUSDC](./alchemix-mixusdc.md) holds 27.4% of supply and the LockedyvUSD wrapper 35.1%.

## Funds Management

Funded strategies at the snapshot. Their debts add up exactly to the vault's recorded debt.

| Strategy | Assets | Share | In withdrawal queue | What it holds |
|---|---|---|---|---|
| [USDC to yvUSDS-1 Depositor](https://etherscan.io/address/0x31c92Fe1DEF31e0a280f5a1BB7b30b4BB4B072A0) | $9.08M | 72.4% | Yes | [yvUSDS-1](./yearn-yvusds.md) shares, 36.2% of that vault |
| [Morpho Yearn OG Compounder](https://etherscan.io/address/0x0e297dE4005883C757c9F09fdF7cF1363C20e626) | $1.35M | 10.8% | Yes | Yearn OG USDC, a curated Morpho V1 vault |
| [siUSD/USDC Flex Looper](https://etherscan.io/address/0x763907dF6CE37BAEf1b7EAf7E67E43Ac59578568) | $927K | 7.40% | No | [infiniFi](./infinifi.md) siUSD at 7.97x leverage |
| [USD3 Pendle PT Maxi](https://etherscan.io/address/0x62ebE2ca290DB3B649c390847f8204196771B438) | $670K | 5.35% | No | [3Jane](./3jane-usd3.md) USD3 principal tokens, due July 15, 2027 |
| [siUSD Pendle PT Maxi](https://etherscan.io/address/0x621B4F1308edDd8f8805f17E963d6506b12246C5) | $200K | 1.60% | No | infiniFi siUSD principal tokens, due January 7, 2027 |
| [stcUSD/USDC Flex Looper](https://etherscan.io/address/0xFd9494bFB528a1F63bB3C29682857BBcF829a820) | $71.2K | 0.57% | No | [Cap](./cap-stcusd.md) stcUSD at 7.98x leverage |
| Idle USDC | $235K | 1.87% | n/a | USDC in the vault |

- **Sky, through yvUSDS-1.** The strategy swaps USDC to USDS 1:1 in Sky's [LitePSM](https://etherscan.io/address/0xf6e72Db5454dd049d0788e411b06CfAF16853042) and deposits it in [yvUSDS-1](https://etherscan.io/address/0x182863131F9a4630fF9E27830d945B1413e347E8), which stakes 86.4% for SPK and 13.6% for GROVE rewards. Principal stays in USDS; the yield depends on the market price of those reward tokens.
- **Morpho.** The [Yearn OG USDC vault](https://etherscan.io/address/0xF9bdDd4A9b3A45f980e11fDDE96e16364dDBEc49) lends 51.4% of its assets against infiniFi collateral, 29.9% against fxSAVE and 17.2% against cbBTC. It has no loans against 3Jane collateral now.
- **USD3 principal tokens held outside the strategy.** About $367K, 2.9% of yvUSD, sits in a [custodian contract](https://etherscan.io/address/0xf77e66bb0cc7049e01f1dfb9f5cb66bdbb97556d) rather than in the strategy that reports it. 3Jane has [closed redemptions](./3jane-usd3.md#liquidity-risk), so when the December tokens matured Brain moved them out by [auction](https://etherscan.io/tx/0xb9d43527144cda9016654c79bbc6c703ff837fd50c2b50bb47595f6254f7ecc3) on December 21. It is converting them to July 2027 tokens in batches. The strategy still reports $671K but holds only about $305K; the two parts together match.

### Accessibility

Anyone can [deposit](../flows/yearn-yvusd.yaml#deposit-direct) USDC atomically, up to a $30M limit. There are no deposit, withdrawal, management or performance fees; 10% of profit goes to lockers.

### Collateralization

- **Backing:** every share is a claim on USDC or on onchain dollar positions. About 74% is Sky or USDC, both blue-chip.
- **infiniFi is the largest risky exposure.** It is about 14.5% of assets: the looper, the principal tokens and the Morpho vault's collateral. infiniFi scores [3.15](./infinifi.md) and about two thirds of its own book is real-world credit.
- **Leverage:** the siUSD looper holds $7.42M of siUSD against $6.49M of USDC debt. Its loan-to-value is 87.5% and it is liquidated at 90.9%, so a fall of about 3.8% in siUSD's price would trigger liquidation and could cost most of its $927K. The stcUSD looper has the same margins.
- **3Jane:** 5.35% of assets, now fixed until July 2027, on a credit protocol that scores [4.03](./3jane-usd3.md).
- **Shared risk with yvUSDC-1:** the siUSD looper is 99.8% of its [Flex market's](https://etherscan.io/address/0x0D50e97b521D62E1509Ca408ADE621658c367bed) debt, and that debt is funded almost entirely by [yvUSDC-1](./yearn-yvusdc.md). A loss beyond the looper's equity would land there.

### Provability

- The share price is computed onchain and no role can set it. Vault debt and idle USDC [add up to total assets](../monitoring/yearn-yvusd.yaml#vault-reconciles).
- Loop collateral and debt, vault shares and Morpho positions are all readable onchain.
- **Weaker spots, 7% of assets:** the Pendle strategies value their tokens with a Pendle price oracle, and the siUSD one also assumes iUSD is worth exactly 1 USDC. The USD3 strategy's reported value cannot be confirmed from its own balance while the custodian holds part of it. A report before the conversion finishes would show a loss of about $366K, and the strategy's zero-loss health check would block it.

## Liquidity Risk

- **Normal exit:** [redeem for USDC](../flows/yearn-yvusd.yaml#redeem-queue) in one transaction, free, for up to $10.7M or 85.1% of assets. This covers any single holder, including mixUSDC's $3.43M.
- **Under stress:** the last 14.9% is outside the withdrawal queue, so a Yearn multisig must unwind it first. The Pendle strategies (6.95%) allow no withdrawals now, and a simulated full exit of the siUSD looper reverted even though its limit reads as fully withdrawable. Early redeemers take the liquid assets and leave the rest with those who stay.
- **Other way out:** no DEX pool was found. [Locked yvUSD](../flows/yearn-yvusd.yaml#unlock-cooldown), 35.1% of supply, waits 14 days, which keeps more supply out of a rush than the 14.9% that is hard to exit.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** [Brain (3/6)](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7), Yearn's operations multisig, can lose most of the vault's assets with no delay. It controls both sides of a trade. It can move vault funds into the siUSD Pendle strategy, which may take up to $10M or about 80% of assets. It also sets how much value that strategy may lose on a swap, up to 100%, and governs the [exchange contract](https://etherscan.io/address/0x3E7A91F87c1b6C9D8FA806235fd69Aa0D7577caA#code) that chooses where the swap goes. Nothing in the code limits the total loss. The evidence is the [strategy source](https://etherscan.io/address/0x621B4F1308edDd8f8805f17E963d6506b12246C5#code) and the vault's role settings; the path was read from code and not simulated. The current swap tolerance is 0.5%.

The vault and its strategies cannot be upgraded. New strategies wait 7 days in Yearn's [timelock](https://etherscan.io/address/0x88Ba032be87d5EF1fbE87336b7090767F367BF73), where only [Daddy (6/9)](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) can propose. That delay does not cover the strategies already approved, 15 of which hold no material funds and can be funded at once. No role can freeze or seize a holder's shares.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Fund a Pendle strategy, then set its swap tolerance and route | Brain (3/6) | None ([monitored](../monitoring/yearn-yvusd.yaml#brain)) | At least $10M, about 80% of assets |
| Set the loopers' swap tolerance and leverage | Brain (3/6) | None ([monitored](../monitoring/yearn-yvusd.yaml#brain)); 1% per swap and per day, but no such cap once a looper is shut down | $998K now; each looper may hold $10M |
| Take custody of matured Pendle tokens, and choose the price they are converted at | Brain (3/6), after Daddy (6/9) rolls a strategy to a new maturity | None ([monitored](../monitoring/yearn-yvusd.yaml#brain)) | $671K passed through Brain in December; $367K remains in the custodian |
| Withdraw everything from the Pendle custodian | Daddy (6/9) | None ([monitored](../monitoring/yearn-yvusd.yaml#daddy)) | $367K |
| Change the loopers' exchange or the siUSD strategy's price oracle | Daddy (6/9) | None ([monitored](../monitoring/yearn-yvusd.yaml#daddy)) | $1.20M now |
| Write off a strategy, or add a contract that limits withdrawals | Daddy (6/9) | None ([monitored](../monitoring/yearn-yvusd.yaml#daddy)) | Share price; every exit |
| Take the vault out of the timelock's control | Brain (3/6) and Daddy (6/9) together | None ([monitored](../monitoring/yearn-yvusd.yaml#brain)) | All deposits |
| Change LockedyvUSD's cooldown and fees | Brain (3/6) | None ([monitored](../monitoring/yearn-yvusd.yaml#brain)); no maximum cooldown; fees up to all profit plus 2% a year | Exit of the 35.1% that is locked; yield |
| Add a strategy, or change the accountant | Daddy (6/9) through the timelock | 7-day delay | All deposits |
| Raise lending caps in the Morpho vault | [Curator (2/3)](https://etherscan.io/address/0x90D0f26025571295D18a6c041E47450B81886B51) | 3-day delay in the vault; Daddy can veto | $1.35M |
| Upgrade or reconfigure infiniFi, 3Jane, Cap or Flex | Their own teams, dependency | See their reports: [infiniFi](./infinifi.md), [3Jane](./3jane-usd3.md), [Cap](./cap-stcusd.md), [Flex](./flex.md) | About $2.6M across the positions above |

**Emergency roles:** [Security (4/7)](https://etherscan.io/address/0xe5e2BAf96198c56380DDd5e992D7d1adA0E989C0) and Brain can shut down strategies and the vault, which stops deposits but not withdrawals. Security can also raise approved strategies' limits and move funds between them.

### Programmability

- Deposits, redemptions, the share price and profit reporting run onchain. Profit is released over 5 days.
- Brain and the [Debt Allocator](https://etherscan.io/address/0x1E9eB053228B1156831759401DE0E115356b8671) contract it governs decide how funds are split.
- The Pendle strategies need manual work at each maturity. In December that meant moving tokens through Brain and a custodian built for the purpose, and converting them batch by batch.

### External Dependencies

- **Sky (critical, 72.4%).** USDS, the PSM and the reward farms; [1.30](./sky-usds.md). If Sky adds a PSM exit fee, redeemers bear it. The PSM held $3.69B of USDC at the snapshot.
- **infiniFi (high, about 14.5%).** The looper exits by redeeming siUSD with infiniFi, which reported [$6.19M](./infinifi.md) of immediate liquidity on December 3, less than the looper's $7.42M.
- **Morpho (high).** Holds 10.8% and supplies the loopers' flash loans.
- **3Jane and Pendle (medium, 6.95%).** Redemptions at 3Jane are closed, so USD3 tokens can only be sold or held.
- **Flex and Cap (medium).** [Flex](./flex.md) supplies both loopers' debt. Cap is under 1% of assets.
- **Bridges:** none in use. The Katana strategy holds dust, and the approved Arbitrum strategy is empty but can be funded without a delay.

## Operational Risk

Yearn has operated since 2020 with a publicly known team, thorough documentation and a Cayman foundation structure ([YIP-87](https://gov.yearn.fi/t/yip-87-convert-ychad-eth-into-a-borg/14540)). The yvUSD API publishes each strategy's share, which makes the book easy to check. The book changes fast: 53 strategy additions or removals in 11 months. No public notice was found of the custodian that holds part of the USD3 position.

## Monitoring

What is watched, and the limits that raise an alert, are in the [monitoring file](../monitoring/yearn-yvusd.yaml).

- **Covered:** the 7-day timelock queue, pending transactions of Brain and Daddy, and deposits or withdrawals of $500,000 and more.
- **Not covered:** the loopers' [distance to liquidation](../monitoring/yearn-yvusd.yaml#siusd-looper-ltv), the share price, the liquid share of assets, the Pendle swap settings and the custodian balance. Checks for all of them are planned but do not run yet.

---

## Risk Summary

### Key Risks

- **Critical: a 3-of-6 multisig can lose most deposits with no delay.** Brain controls both the swap settings and the funding of approved strategies; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: 8x leverage on infiniFi.** A fall of about 3.8% in siUSD's price could wipe out most of a 7.40% position; infiniFi is about 14.5% of assets in total.
- **About 15% of assets cannot be redeemed directly.** Holders who leave last depend on a multisig to unwind leveraged and fixed-term positions.
- **3Jane exposure is locked until July 2027.** It is 5.35% of assets on a protocol scored 4.03 that has closed redemptions.
- **Part of the 3Jane position sits outside its strategy.** About $367K is in an unaudited custodian contract and depends on manual conversion.

### Key Strengths

- **Most assets are in Sky.** 72.4% is USDS principal in a Yearn vault scored 1.32.
- **Most exits are instant.** Up to $10.7M can be redeemed for USDC in one transaction, more than any holder owns.
- **Immutable code with a long record.** Yearn V3 has run for about 31 months without a known vault exploit.
- **New strategies wait 7 days.** Only a 6-of-9 multisig can propose them.
- **Transparent accounting.** Strategy debts reconcile exactly and the share price has not fallen.

---

## Risk Score Assessment

### Critical Risk Gates

All gates pass.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.0/5** - Audits 2.5, Historical 1.5. The V3 framework has four reviews and two $200,000 bounties, but the loopers, Pendle strategies and custodian have no external audit. Yearn V3 has over two years in production above $100M; the half point is for new strategy code that holds most of the assets.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.0/5** - Governance 3.5, Programmability 2.5, Dependencies 3.0. The weakest path is a 3-of-6 multisig with no delay and no loss limit over most deposits, which matches row 4 of the rubric. It is held at 3.5, as for [yvDAI-1](./yearn-yvdai.md) under the same multisig, because the vault and strategies are immutable and new strategies wait 7 days. Pendle positions need manual work by Yearn. Sky is the main dependency, but infiniFi, Flex and 3Jane are newer protocols.

#### Category 3: Funds Management (Weight: 30%)

**Score: 2.5/5** - Collateralization 2.5, Provability 2.5. Backing is fully onchain and mostly blue-chip, offset by 8x leverage on infiniFi and Cap and by 3Jane credit. Accounting reconciles, but 7% is priced by oracle and part of the USD3 position is held outside the strategy that reports it.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 2.25/5** - 85.1% of assets, over $10M, can be redeemed at once with no price impact, and locked supply is larger than the illiquid part. The remaining 14.9% needs a multisig to act, and part of it cannot be exited now.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 1.5/5** - A known team, good documentation and a legal entity. The book changes quickly and the custodian was not publicly disclosed.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.0 | 20% | 0.40 |
| Centralization & Control | 3.0 | 30% | 0.90 |
| Funds Management | 2.5 | 30% | 0.75 |
| Liquidity Risk | 2.25 | 15% | 0.34 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Final Score** | | | **2.46/5.0** |

### Risk Tier

**Final Risk Tier: Low Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 13, 2026](https://github.com/yearn/risk-score/pull/89) | 2.6 | Initial assessment |
| [April 3, 2026](https://github.com/yearn/risk-score/pull/126) | 2.3 | Reassessment: governance maturation — 7-day TimelockController confirmed, deployer EOA at 0 vault roles |
| [June 8, 2026](https://github.com/yearn/risk-score/pull/241) | 2.4 | Reassessment: TVL +187% to ~$11.56M; Morpho V2 Sentora PYUSD/RLUSD convertors and Katana cross-chain leg funded |
| [August 8, 2026](https://github.com/yearn/risk-score/pull/390) | 2.45 | Reassessment: convertors and Arbitrum looper de-funded; Morpho V1 OG to 62.4%; three June 26 strategies funded at 20.2% — 7.90x leveraged Cap stcUSD looper (9.5%) and two Pendle PT positions (10.7%) that are currently non-withdrawable. Collateralization, Provability, Programmability and Liquidity subscores all raised |
| [October 12, 2026](https://github.com/yearn/risk-score/pull/523) | 2.46 | Reassessment: TVL to ~$11.60M; new Grove USDS Compounder funded at 8.6% (Sky GROVE farm, in default queue), lifting queue coverage to 75.8% and Sky exposure to 19.9%; Morpho V1 OG 3Jane collateral share up to 60.4% (~40% look-through); Pawn Broker Market now ~30.7% of yvUSDC-1. Dependencies raised to 3.5 (3Jane concentration); Liquidity lowered to 3.25 |
| [December 29, 2026](https://github.com/yearn/risk-score/pull/661) | 2.46 | Most assets moved to Sky through yvUSDS-1 (72.4%), Katana was exited, and the levered position switched from Cap to infiniFi. Governance 1.0 → 3.5 and Historical both come from newer rubric rules, not from a change at Yearn. Audits & Historical 2.5 → 2.0; Centralization 2.17 → 3.0; Liquidity 3.25 → 2.25; Funds Management held. |
