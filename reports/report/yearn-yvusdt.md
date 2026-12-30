# Protocol Risk Assessment: Yearn — yvUSDT-1

- **Assessment Date:** May 11, 2026 (Updated: December 29, 2026)
- **Token:** yvUSDT-1 (USDT-1 yVault)
- **Chain:** Ethereum
- **Token Address:** [`0x310B7Ea7475A0B449Cfd73bE81522F1B88eFAFaa`](https://etherscan.io/address/0x310B7Ea7475A0B449Cfd73bE81522F1B88eFAFaa)
- **Final Score: 1.40/5.0**
- **Snapshot:** December 29, 2026

## Overview + Links

yvUSDT-1 is a Yearn V3 vault on Ethereum. Depositors supply USDT and receive shares that rise in value as the vault earns lending interest. At the snapshot it held $5.34M, all of it lent out: 60% through a Yearn-run Morpho vault, mainly against wstETH and WBTC, and 40% on Spark Lend. Yearn shifts the split a few times a week, and either side can hold nearly everything. There is no leverage, bridge or swap of deposits. Holders can redeem for USDT in one transaction, free, as long as the lending markets have cash; at the snapshot they had enough for everyone. An older Yearn vault holds 81% of the shares.

**Links:** [Docs](https://docs.yearn.fi/getting-started/products/yvaults/v3) · [App](https://yearn.fi/v3/1/0x310B7Ea7475A0B449Cfd73bE81522F1B88eFAFaa) · [DefiLlama](https://defillama.com/protocol/yearn-finance)

## Audits and Due Diligence Disclosures

The vault framework and the Morpho vault code are audited. Code: [yearn-vaults-v3](https://github.com/yearn/yearn-vaults-v3), [tokenized-strategy](https://github.com/yearn/tokenized-strategy) and [metamorpho-v1.1](https://github.com/morpho-org/metamorpho-v1.1). Security page: [yearn-security](https://github.com/yearn/yearn-security/blob/master/SECURITY.md).

| Auditor | Published | Scope |
|---------|-----------|-------|
| [ChainSecurity](https://github.com/yearn/yearn-security/tree/master/audits/20230504_ChainSecurity_Yearn_V3) | May 2024 | V3 vaults and TokenizedStrategy |
| [Statemind](https://github.com/yearn/yearn-security/blob/master/audits/20240301_Statemind_Yearn_V3.0.2/Yearn%20V3%20report.pdf) | May 2024 | V3 vaults |
| [yAcademy](https://github.com/yearn/yearn-security/blob/master/audits/20230728_YAcademy_Yearn_V3.0.1/07-2023-Yearn-Vault-V3_yAcademy_Report.pdf) | Jun 2024 | V3 vaults |
| [OpenZeppelin and Cantina](https://github.com/morpho-org/metamorpho-v1.1/tree/main/audits) | Jan and Feb 2025 | MetaMorpho V1.1, the code of the Morpho vault |

- **Not covered:** no external audit was found for the [Spark USDT Lender](https://etherscan.io/address/0x176Caf15f1793fc16898458E0ba295ec6523E9E2#code) strategy. It only supplies USDT to Spark and withdraws it. Yearn reviews strategies internally under its [12-metric framework](https://github.com/yearn/risk-score/blob/master/vaults/RISK_FRAMEWORK.md).
- **Complexity:** low. The vault is immutable and has two strategies, both plain USDT lending.

### Bug Bounty

Yearn runs two programs, each paying up to $200,000: [Immunefi](https://immunefi.com/bug-bounty/yearnfinance/information/) for core contracts and [Sherlock](https://audits.sherlock.xyz/bug-bounties/30) for strategies. Yearn was not on the [SEAL Safe Harbor](https://safeharbor.securityalliance.org/) registry when last checked in October 2026.

## Historical Track Record

- **Yearn V3 code:** live since May 2024, about 31 months, with no known exploit of a V3 vault. Yearn's TVL was $126M at the snapshot and has not closed a day below $100M since then ([DefiLlama](https://defillama.com/protocol/yearn-finance)).
- **This vault:** live since [July 23, 2024](https://etherscan.io/tx/0x05681fd5be0e925bb720450418d20eda99bb22adc72be3d702de70368d7cd3ea), about 29 months. Its TVL ranged from about $5M to $8M.
- **Share price:** 1.1027 USDT, up 10.3% since launch, with no decrease across 102 samples. Only one of 266 strategy reports recorded a loss, of less than a cent.
- **April 2026:** Yearn moved the vault fully into idle USDT, then lent it out again in May. Yearn gave the [rsETH bridge exploit](./kerneldao-hgeth.md) as the reason; that was not confirmed independently.
- **Concentration:** Yearn's older [USDT vault (V2)](https://etherscan.io/address/0x3B27F92C0e212C671EA351827EDF93DB27cc0c65) holds 80.9% of the shares and one wallet holds 11.5%.

## Funds Management

A [Debt Allocator](https://etherscan.io/address/0x1e9eB053228B1156831759401dE0E115356b8671) contract [moves funds](../flows/yearn-yvusdt.yaml#rebalance-venues) between the two strategies. It did so 18 times in the four weeks before the snapshot, and far more often in October. From September 28 to December 29 the average split was 57% Morpho and 43% Spark. Morpho reached 100% at times and Spark 94%.

| Strategy | Assets | Share | What it does |
|---|---|---|---|
| [Yearn USDT Morpho vault](https://etherscan.io/address/0x0963232eB842BAF53E8e517691f81745C1F228a0) | $3.19M | 59.7% | Lends USDT in Morpho markets chosen by a Yearn curator |
| [Spark USDT Lender](https://etherscan.io/address/0x176Caf15f1793fc16898458E0ba295ec6523E9E2) | $2.15M | 40.3% | Lends USDT on Spark Lend |

The Morpho vault's markets, each isolated from the others:

| Collateral | Lent by the vault | Share of yvUSDT-1 | Liquidation LTV | Cap |
|---|---|---|---|---|
| [wstETH](https://app.morpho.org/ethereum/market/0xe7e9694b754c4d4f7e21faf7223f6fa71abaeb10296a4c43a54a7977149687d2/) | $1.80M | 33.7% | 86% | $50M |
| [WBTC](https://app.morpho.org/ethereum/market/0xa921ef34e2fc7a27ccc50ae7e4b154e16c9799d3387076c421423ef52ac4df99/) | $1.20M | 22.5% | 86% | $50M |
| [XAUt](https://app.morpho.org/ethereum/market/0xb7843fe78e7e7fd3106a1b939645367967d1f986c2e45edb8932ad1896450877/) | $125K | 2.3% | 77% | $2M |
| [sUSDS](https://app.morpho.org/ethereum/market/0x3274643db77a064abd3bc851de77556a4ad2e2f502f4f0c80845fa8f909ecf0b/) | $34.4K | 0.6% | 96.5% | $50M |
| [cbBTC](https://app.morpho.org/ethereum/market/0x45671fb8d5dea1c4fbca0b8548ad742f6643300eeb8dbd34ad64a658b2b05bca/) | $31.8K | 0.6% | 86% | $50M |
| [3Jane USD3](https://app.morpho.org/ethereum/market/0xd10718e2454aab539f7b128f46fd4248347bf3da0b360f5e5496709b29d3a4b3/) | $0 | 0% | 91.5% | $1M |

**The USD3 market is the weak one.** [3Jane USD3](./3jane-usd3.md) is a claim on private credit that scores 4.03 and closed redemptions on November 22. The curator [proposed the market](https://etherscan.io/tx/0x6824ae86e39cc7049646f3f735d79172ff87c81fcfc0c4da47b1c54ac800e173) on December 8. On December 11, two minutes after the cap took effect, the vault [lent $269K](https://etherscan.io/tx/0xc5a2bc60d3c0c98fe3afc36e879ed960a8071891452aef184edaf766f7c250fe) there, about 5% of yvUSDT-1. It was [fully withdrawn](https://etherscan.io/tx/0xdd169274125035b8f10af88c2cb4a015c30388cf7c9939d751edae15e0499b2a) by December 15, without a loss, but up to $1M can be [lent again](../flows/yearn-yvusdt.yaml#rebalance-markets) at any time.

### Accessibility

Anyone can [deposit](../flows/yearn-yvusdt.yaml#deposit-direct) USDT atomically, up to a $50M limit. There are no deposit, withdrawal or management fees. Yearn takes 10% of profit, and the Morpho vault takes 5% of its own interest.

### Collateralization

- **Backing:** every share is a claim on USDT lent onchain. Morpho loans are overcollateralized; if a market's collateral fails to cover its loans, that market's lenders share the loss.
- **Collateral quality:** wstETH and WBTC secure 94% of the Morpho vault's lending. XAUt, sUSDS and cbBTC make up the rest.
- **USDT itself** is issued by Tether, which can freeze balances. That risk comes with the asset, not the vault.

### Provability

- The share price is computed onchain and no role can set it. Vault debt and idle USDT [add up to total assets](../monitoring/yearn-yvusdt.yaml#vault-reconciles).
- Both strategies' balances can be read directly from Morpho and Spark. Profit is released over 10 days.

## Liquidity Risk

- **Normal exit:** [redeem for USDT](../flows/yearn-yvusdt.yaml#redeem-queue) in one transaction, free, with no queue or cooldown. At the snapshot both strategies could return their full balances, and a simulated exit of the largest holder paid out all $4.32M.
- **Under stress:** a redemption fails for any amount the lending markets cannot pay in cash. Spark's USDT market was 95% lent out, leaving [$12.8M](https://etherscan.io/address/0xe7dF13b8e3d6740fe17CBE928C7334243d86c92f) free against the vault's $2.15M. Every Morpho market had more free cash than the vault had lent there. The tightest was XAUt, with $367K free against $125K.
- **Other way out:** none needed at current size; no DEX pool was checked.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [Curator (2/3)](https://etherscan.io/address/0x90D0f26025571295D18a6c041E47450B81886B51), a Yearn multisig, can approve a new lending market in the [Morpho vault](https://etherscan.io/address/0x0963232eB842BAF53E8e517691f81745C1F228a0#code) after a 3-day delay. Funds can then be moved into it at once. A market with bad collateral or a bad price source could lose everything lent there. That is 60% of deposits now, and up to 100% when the vault is fully in Morpho. Two signatures can start the change but cannot rush it: it is public and [monitored](../monitoring/yearn-yvusdt.yaml#ymv-usdt) for 3 days, [Daddy (6/9)](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) can cancel it, and holders can redeem first while the lending markets have cash.

The vault and its strategies cannot be upgraded. New strategies wait 7 days in Yearn's [timelock](https://etherscan.io/address/0x88Ba032be87d5EF1fbE87336b7090767F367BF73), where only Daddy can propose. No role can seize or freeze a holder's shares. [Brain (3/6)](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7), Yearn's operations multisig, manages the Spark strategy, but neither strategy swaps deposits, so it has no way to force a losing trade here as it does in [yvDAI-1](./yearn-yvdai.md). These limits were read from the contracts' source.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Approve a new Morpho market or raise a cap | Curator (2/3) | 3-day delay; Daddy can cancel | The Morpho share, 60% to 100% of deposits |
| Lend into the approved USD3 market | [`0x75a1…780D`](https://etherscan.io/address/0x75a1253432356f90611546a487b5350CEF08780D) and [`0x50B7…A8fA`](https://etherscan.io/address/0x50B75d586929Ab2F75dC15f07E1B921b7C4Ba8fA), single keys; also the Curator and Security | None ([not monitored yet; check planned](../monitoring/yearn-yvusdt.yaml#usd3-market)); $1M cap, approved markets only | Up to $1M, 19% of deposits, if USD3 fails |
| Write off a strategy, or add a contract that limits withdrawals | Daddy (6/9) | None ([monitored](../monitoring/yearn-yvusdt.yaml#daddy)) | Share price; every exit |
| Remove a strategy from the withdrawal queue | Brain (3/6) or Daddy (6/9) | None ([monitored](../monitoring/yearn-yvusdt.yaml#brain)) | Exits, until it is restored |
| Take the vault out of the timelock's control | Brain (3/6) and Daddy (6/9) together | None ([monitored](../monitoring/yearn-yvusdt.yaml#brain)) | All deposits |
| Add a strategy, or change the accountant | Daddy (6/9) through the timelock | 7-day delay | All deposits |
| Change Spark Lend's code, prices or limits | Spark's [governance contract](https://etherscan.io/address/0x3300f198988e4C9C63F75dF86De36421f06af8c4), dependency | Sky governance; see [Sky](./sky-usds.md) | The Spark share, 40% now and up to 94% |

**Emergency roles:** [Security (4/7)](https://etherscan.io/address/0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0) and Brain can shut down the vault and the Spark strategy, which stops deposits but not withdrawals. Security also owns the Morpho vault: it can replace the Curator and the two keys at once, but not skip the 3-day delay.

### Programmability

- Deposits, redemptions, the share price and profit reporting run onchain.
- Yearn's keeper bots split funds between the strategies through the Debt Allocator. Inside the Morpho vault, a single key moves funds between approved markets; there were 68 such reallocations from September 28 to December 29.

### External Dependencies

- **Morpho (high, 57% on average, up to 100%).** Its core contracts are immutable. The risk is in the markets Yearn picks, their collateral and their price feeds.
- **Spark Lend (high, 43% on average, up to 94%).** It is governed through [Sky](./sky-usds.md), which scores 1.30.
- **Tether (critical).** USDT is the deposited asset.
- **3Jane (approved, not in use).** See [Funds Management](#funds-management).
- **Bridges:** none.

## Operational Risk

Yearn has operated since 2020 with a publicly known team, thorough documentation and a Cayman foundation structure ([YIP-87](https://gov.yearn.fi/t/yip-87-convert-ychad-eth-into-a-borg/14540)). In April 2026 it pulled all of this vault's funds into idle USDT as a precaution.

## Monitoring

What is watched, and the limits that raise an alert, are in the [monitoring file](../monitoring/yearn-yvusdt.yaml).

- **Covered:** the 7-day timelock queue, new markets and caps proposed in the Morpho vault, pending transactions of Brain and Daddy, and large deposits or withdrawals.
- **Not covered:** lending into the [USD3 market](../monitoring/yearn-yvusdt.yaml#usd3-market), the share price and the cash available for exits. Checks for all three are planned but do not run yet.

---

## Risk Summary

### Key Risks

- **Single keys can lend up to $1M against 3Jane USD3.** That is 19% of deposits, with no delay, against collateral that cannot currently be redeemed; $269K was lent there for four days in December. Holders lose only if USD3 itself fails.
- **Two venues hold everything.** A failure at Morpho or Spark could reach nearly all deposits, because either can hold almost the whole vault.
- **Two signatures can propose a bad lending market.** It could take the Morpho share, 60% to 100% of deposits, but only after a 3-day delay in which a 6-of-9 multisig can cancel it. See [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Exits depend on free cash in the lending markets.** Spark's USDT market is 95% lent out, so a rush there could delay redemptions.
- **USDT issuer risk.** Holders carry Tether's reserve and freeze risk.

### Key Strengths

- **Instant, free exits.** Everything could be redeemed at the snapshot, including the 81% holder.
- **Simple lending.** No leverage, no bridges and no swaps of deposits.
- **Strong collateral.** wstETH and WBTC secure 94% of the Morpho lending.
- **Immutable code with a long record.** The vault has run for about 29 months and its share price has not fallen.
- **New strategies wait 7 days.** Only a 6-of-9 multisig can propose them.

---

## Risk Score Assessment

### Critical Risk Gates

All gates pass.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 1.5/5** - Audits 2.0, Historical 1.0. The vault framework and the Morpho vault code each have several audits, but Yearn's bounties stop at $200,000. Yearn V3 has over two years in production above $100M with no exploit.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 2.0/5** - Governance 2.5, Programmability 1.0, Dependencies 2.5. The weakest path is a 2-of-3 multisig that decides where most deposits may be lent. That holder is weak, but its 3-day delay meets the rubric's row 1 and a 6-of-9 multisig can cancel. The score stays above 2 because safety depends on someone objecting in time, and because single keys can lend up to $1M against USD3 with no delay. [yvDAI-1](./yearn-yvdai.md) scores 3.5 because its weakest path has no delay. Morpho and Spark are established, but either can hold nearly all funds.

#### Category 3: Funds Management (Weight: 30%)

**Score: 1.0/5** - Collateralization 1.0, Provability 1.0. All USDT is lent onchain against overcollateralized loans, mostly wstETH and WBTC, and every balance can be read directly. Nothing was lent against USD3 at the snapshot; a new position there would raise this score.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 1.0/5** - Redemption is direct, instant and free. Free cash in both venues covered the vault's full position, and a full exit of the 81% holder was simulated successfully.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 1.0/5** - A known team, good documentation, a legal entity and a demonstrated emergency response.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 1.5 | 20% | 0.30 |
| Centralization & Control | 2.0 | 30% | 0.60 |
| Funds Management | 1.0 | 30% | 0.30 |
| Liquidity Risk | 1.0 | 15% | 0.15 |
| Operational Risk | 1.0 | 5% | 0.05 |
| **Final Score** | | | **1.40/5.0** |

### Risk Tier

**Final Risk Tier: Minimal Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [May 11, 2026](https://github.com/yearn/risk-score/pull/148) | 1.3 | Initial assessment; ~46/54 Spark/Morpho Gauntlet split |
| [July 13, 2026](https://github.com/yearn/risk-score/pull/315) | 1.25 | Strategy-queue replacement: MetaMorpho vault + new Spark USDT Lender; ~44/56 split; Sky dependency increased to ~56% |
| [September 28, 2026](https://github.com/yearn/risk-score/pull/496) | 1.25 | Refresh: TVL $5.74M; unchanged queue and governance; continuous allocator rebalancing documented; MetaMorpho market collateral mapped |
| [December 29, 2026](https://github.com/yearn/risk-score/pull/662) | 1.40 | The Morpho vault approved a 3Jane USD3 market with a $1M cap and used it for four days. Governance 1.0 → 2.5 comes from the newer weakest-path rule, not from a change at Yearn. Centralization 1.5 → 2.0; all other categories held. |
