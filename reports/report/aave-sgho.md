# Protocol Risk Assessment: Aave — sGHO

- **Assessment Date:** April 2, 2026 (Updated: December 29, 2026)
- **Token:** sGho (GHO Savings Vault)
- **Chain:** Ethereum
- **Token Address:** [`0xE1753F2e00940cC31213dd92013cF019DFE4ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d)
- **Final Score: 2.61/5.0**
- **Snapshot:** December 29, 2026

## Overview + Links

sGHO is Aave's ERC-4626 savings vault for GHO on Ethereum. This report assesses it for a Yearn USDC strategy that converts USDC to GHO through the GSM USDC stability module, deposits into sGHO, and reverses the path to exit. Deposited GHO stays in the vault and is not lent out. Yield is the Aave Savings Rate (4.41% APR, 4.5% APY): a governance-set index that grows every second whether or not the vault is funded. The GHO that pays it comes from the DAO treasury, and only when the GHO Risk Council has a steward contract move it in. Exits to GHO are instant; exits to USDC depend on shared stability-module inventory and cost 15 bps.

**Links:** [Docs](https://aave.com/docs/developers/gho) · [App](https://app.aave.com/) · [DefiLlama](https://defillama.com/protocol/aave) · [GHO analytics](https://aave.tokenlogic.xyz/gho)

## Audits and Due Diligence Disclosures

Source and reports are in [aave-dao/gho-origin](https://github.com/aave-dao/gho-origin) ([audits](https://github.com/aave-dao/gho-origin/tree/main/audits)).

| Auditor | Date | Scope | Result |
|---------|------|-------|--------|
| [Certora](https://github.com/aave-dao/gho-origin/blob/main/audits/2025-09-09_sGHO_Certora.pdf) | Sep 2025 | Original `sGho.sol`, manual review | 0 critical/high/medium; 1 low acknowledged |
| [Sherlock collaborative audit](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-03-04_sGHO_Sherlock.pdf) | Feb–Mar 2026 | Original `sGho` and steward | 0 high/medium; 2 informational resolved |
| [Certora](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-12-11_sGHOUpgrade_Certora.pdf) | Nov–Dec 2026 | sGho upgrade and new steward, manual review | 1 low, 4 informational |

**The vault was upgraded in place on December 23, 2026** ([proposal 564](https://app.aave.com/governance/v3/proposal/?proposalId=564), [payload description](https://github.com/aave-dao/aave-proposals-v3/blob/main/src/20261216_AaveV3Ethereum_SGhoUpgrade/SGhoUpgrade.md), [execution](https://etherscan.io/tx/0x1d0f1ba7d1c4a92288e9457e325076fad8303f88420cb57d205eb29fd757e857)). The new [implementation](https://etherscan.io/address/0xA69112F6F7eBaF8B898f69e9D78123acaa13863b) compounds every second, schedules rate changes ahead of time, and repacked the vault's storage through a one-time [patch contract](https://etherscan.io/address/0xfD710510526D3C428f40C8A05C98F755601E0C15). The first two reviews cover the implementation it replaced.

The deployed source matches the repository at [`4053331`](https://github.com/aave-dao/gho-origin/tree/4053331). The vault's code is identical to the commit Certora reviewed ([`40a7e52`](https://github.com/aave-dao/gho-origin/commit/40a7e52)) apart from its licence line. The new [steward](https://etherscan.io/address/0x3F3af17Ca524c80dc54bd8Fd8EF8184C90F41AE6) carries one later change that the manual review did not see: it returns only the tokens the Collector sent and adds a token-rescue function ([PR #74](https://github.com/aave-dao/gho-origin/pull/74)). Certora added formal-verification specs for both contracts the next day ([PR #72](https://github.com/aave-dao/gho-origin/pull/72)).

The contract surface is small: one vault and one steward, with index accounting and no strategies. The GHO token, stability modules and stewards have 13 other audits in the same folder.

### Bug Bounty

- Aave runs a bounty on [Immunefi](https://immunefi.com/bug-bounty/aave/information/) with a $1M maximum ([bugbounty.fyi](https://bugbounty.fyi/programs/aave) lists the same program). Its GHO scope names the GHO token, GHO reserve of the Aave Pool, FlashMinter, GSMs, CCIP bridge, stewards and remote facilitators. sGHO is not named (checked December 29, 2026), so coverage of the vault is unconfirmed.
- Aave adopted [SEAL Safe Harbor](https://safeharbor.securityalliance.org/database/aave) on October 15, 2025, with a 10% bounty capped at $1M.

## Historical Track Record

- sGho has been live since May 16, 2026 ([AIP 484](https://app.aave.com/governance/v3/proposal/?proposalId=484)): 227 days at the snapshot. It is new code, not a clone of an existing Aave contract, so its own age is the measure, and the implementation running today is 6 days old. There has been no exploit or pause.
- It holds 205M GHO (about $205M) per [`totalAssets()`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d#readProxyContract).
- The vault held less GHO than it owed on 69 of 228 roughly daily samples since launch, by up to 0.19%. Each gap was closed by a top-up, the last one 680k GHO on [December 18, 2026](https://etherscan.io/tx/0x54b05ff411fba8cc4b6008eeed6a18bacdf586214461d9992df03fbddd0936a1). See [Collateralization](#collateralization).
- GHO has been live since July 2023 with no exploit of the token or stability modules. It trades at [$0.9989](https://coins.llama.fi/prices/current/ethereum:0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f); its lowest daily price since sGho launched was $0.9970.

## Funds Management

Deposited GHO sits in the vault contract. Nothing is delegated, lent or bridged, and there is no leverage.

The yield is an accounting entry. `totalAssets()` is the share supply times a yield index that compounds every second at the governance-set rate; it never reads the vault's GHO balance. No contract mints or schedules the GHO that the index promises.

### Accessibility

Anyone can deposit GHO and receive shares in the same transaction, with no fee, up to a 400M GHO supply cap (205M used). A USDC depositor first sells waEthUSDC to [GSM USDC](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) for GHO at no fee ([deposit route](../flows/aave-sgho.yaml#deposit-gsm)). That module can take about 9.61M GHO more before it reaches its exposure cap.

### Collateralization

**The vault was funded at the snapshot, with a thin cushion.** It held 205.50M GHO against 205.40M GHO of claims. The 98.9k GHO surplus (0.05%) covers about 4 days of yield at 24.8k GHO a day.

A shortfall is not shared pro rata. `maxWithdraw` lets each holder redeem their full claim until the vault's GHO runs out, so early redeemers are paid in full and the whole gap falls on whoever exits last. A large position is slower to unwind than a small one.

Funding is discretionary. The [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) funds the vault by calling the [sGho Steward](https://etherscan.io/address/0x3F3af17Ca524c80dc54bd8Fd8EF8184C90F41AE6), which moves GHO from the [Aave Collector](https://etherscan.io/address/0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c) straight into the vault ([funding route](../flows/aave-sgho.yaml#funding-collector)). One call can send at most 100,000 GHO, once a day, about four times the daily yield. Nothing schedules the call and no keeper makes it. The steward had not been used at the snapshot, 11 days after the last top-up.

The Collector held 70.0k GHO, plus 2.92M GHO in Aave GHO aTokens that the steward can also draw. Together that is about 120 days of yield.

GHO itself is backed by over-collateralized Aave V3 loans and by the stablecoins held in the stability modules.

### Provability

The exchange rate is computed onchain from the index, and the vault's GHO balance is readable by anyone: comparing `GHO.balanceOf(sGho)` with `totalAssets()` shows whether the vault is funded, and it was at the snapshot. Each steward funding emits `SGhoFunded`; earlier top-ups can be rebuilt by comparing GHO transfers into the vault with its `Deposit` events. No event fires when a deficit opens.

## Liquidity Risk

- **Normal exit:** sGHO redeems to GHO in one transaction with no fee, cooldown or queue. GHO then converts at a fixed price [to USDC](../flows/aave-sgho.yaml#withdraw-gsm-usdc) through GSM USDC for 15 bps (14.4M USDC of inventory) or [to USDT](../flows/aave-sgho.yaml#withdraw-gsm-usdt) through GSM USDT for 10 bps (49.2M USDT).
- **Under stress:** If the vault is underfunded, the last claims cannot redeem until it is topped up. A pause blocks all withdrawals and transfers. Each module freezes automatically if its stablecoin leaves $0.99–$1.01, and its inventory is shared: any GHO holder can use it up.
- **Other way out:** [Aggregator quotes](../flows/aave-sgho.yaml#withdraw-dex) on December 29, 2026 routed up to 70M GHO to USDC within 0.21% of par; 75M GHO lost 3.8% and 100M lost 29%.

The quotes are KyberSwap routing estimates, not executed trades. Depth follows module inventory: the two modules held 63.6M of stablecoins, 31% of sGHO claims. That inventory moves quickly. GSM USDC held under 1M GHO on 173 of those 228 samples, and filled only after the Risk Council [raised both exposure caps](https://etherscan.io/tx/0x3d161c4353aa3a903e47769f123a4dd146e92eea5f753ce30eff9f49624d9735) on December 11 ([rationale](https://governance.aave.com/t/gho-stewards-gsm-cap-increases-and-prime-and-horizon-gho-burn-december-2026/26728)). The 15 bps USDC exit fee equals about 12 days of yield.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) decides whether the vault's yield is funded, and can schedule a savings rate of up to 50% APR. A new rate needs 5 days' notice, and the [Aave Protocol Guardian (4/7)](https://etherscan.io/address/0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30) can cancel it before it takes effect. If a 50% rate did take effect and was not funded, claims would outgrow the vault's balance by about 281k GHO a day, and that gap would fall on the last redeemers; the steward's 100,000 GHO a day covers at most about 17.8% APR at the vault's size. At the current rate, unfunded yield grows by 24.8k GHO a day (0.012% of deposits). The council cannot move GHO out of the vault.

sGho, both stability modules and the GHO Reserve are upgradeable proxies whose admins are owned by the [Aave Governance Executor](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A). A DAO proposal needs a 1-day cooldown, a 3-day vote and a 1-day execution delay; the December upgrade took 5 days from proposal to execution. The Executor also holds every admin role on the vault and can set the rate itself. The vault's token-rescue function cannot take GHO, so only an upgrade can move deposits. Role holders were checked with `hasRole` and against every role event on the vault and both stewards since deployment; the retired steward holds no role on the vault.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Schedule a new savings rate | [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) via [sGho Steward](https://etherscan.io/address/0x3F3af17Ca524c80dc54bd8Fd8EF8184C90F41AE6) | Capped at 50% APR; at least 5 days' notice; the Guardian can cancel (not monitored yet; [check planned](../monitoring/aave-sgho.yaml#pending-rate)) | Unfunded yield, up to 281k GHO a day |
| Fund the vault's yield, or withhold it | Same council and steward | No delay and no schedule; at most 100,000 GHO a day, only into the vault (not monitored yet; [check planned](../monitoring/aave-sgho.yaml#backing)) | Accrued yield: 24.8k GHO a day at the current rate |
| Upgrade the vault or change its roles | Aave DAO via [Executor](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A) and [ProxyAdmin](https://etherscan.io/address/0xc15700631020eba02317964550365b95a9a28adb) | At least 5 days | All deposits (205M GHO) |
| Upgrade or seize the stability modules | Aave DAO via [Executor](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A) | At least 5 days; the seize role is unassigned | Exit inventory (63.6M of stablecoins), not vault GHO |
| Change module fees and caps | [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) via [GSM Steward](https://etherscan.io/address/0xD1E856a947CdF56b4f000ee29d34F5808E0A6848) | ±0.5% fee and ±100% cap per update, 1 day apart; no delay (not monitored yet; [check planned](../monitoring/aave-sgho.yaml#gsm-settings)) | Exit cost and capacity |

**Emergency roles:** the [Aave Protocol Guardian (4/7)](https://etherscan.io/address/0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30) and the Executor can pause the vault, which blocks deposits, withdrawals and share transfers. The Guardian can also cancel a scheduled rate. It cannot upgrade the vault, set a rate or move GHO, and its Safe queue is [monitored](../monitoring/aave-sgho.yaml#protocol-guardian).

The Risk Council is a 2/3 Safe whose three owners are themselves Safes (thresholds 2/5, 2/4 and 2/5), so each action needs at least four keys. It has no modules or guard.

### Programmability

The share price is computed onchain and deposits and withdrawals are permissionless. The rate is an admin-set parameter, and solvency depends on funding calls that a Safe makes by hand: the steward bounds their size and destination, but nothing triggers them. The stability modules price stablecoins at a fixed 1:1 after converting wrapped shares onchain.

### External Dependencies

- **GHO.** The deposited asset. The Aave DAO controls who can mint it and how much.
- **Aave Collector.** The DAO treasury is the only source of the GHO that pays the yield.
- **Stability modules and Aave V3.** The USDC route runs through GSM USDC and its wrapped Aave V3 USDC position; the deeper route runs through GSM USDT. Both Aave markets had over 380M of idle stablecoins at the snapshot, so unwrapping was not the constraint.
- **Oracle.** No price oracle sits in the value path. Chainlink-fed swap freezers can only freeze or unfreeze a module.
- **Bridges.** None. No CCIP pool is registered for sGho.

## Operational Risk

Aave is a publicly known team that has operated since 2020, with extensive documentation, verified source and onchain governance. The weak point is the funding routine: it has an onchain path with a daily cap but no published cadence or commitment, and that path had not been used at the snapshot. LlamaRisk has [flagged](https://llamarisk.com/research/2025-03-26t17-58-30-000z) that interest-bearing stablecoin products do not fit EU MiCA rules.

## Monitoring

What is watched, and the limits that raise an alert, are in the [monitoring file](../monitoring/aave-sgho.yaml). Live alerts: [Aave monitoring](https://curation.yearn.fi/monitoring/aave/).

- **Covered:** the [Aave governance queue](../monitoring/aave-sgho.yaml#payloads-controller), which shows every upgrade and role change a day before it executes, and the pending transactions of the [Protocol Guardian Safe](../monitoring/aave-sgho.yaml#protocol-guardian).
- **Not covered:** nothing specific to sGHO runs yet. Checks are planned for the vault's [backing](../monitoring/aave-sgho.yaml#backing), the [Collector's funding source](../monitoring/aave-sgho.yaml#funding-source), a [scheduled rate](../monitoring/aave-sgho.yaml#pending-rate), the [Risk Council Safe's queue](../monitoring/aave-sgho.yaml#risk-council), the pause flag, module freezes and settings, [exit inventory](../monitoring/aave-sgho.yaml#exit-inventory) and the GHO price. Until they run, a funding gap or a scheduled rate raises no alert.

---

## Risk Summary

### Key Risks

- **Yield is not funded automatically.** The vault had a 4-day cushion, funding depends on a 2/3 Safe calling a steward it has not used yet, and any shortfall falls on the last redeemers; see [Collateralization](#collateralization).
- **The code is days old.** The vault was upgraded on December 23, 2026 with an in-place storage migration; see [Audits](#audits-and-due-diligence-disclosures).
- **The USDC exit depends on shared inventory.** 63.6M GHO could exit at a fixed price, 14.4M of it to USDC, and GSM USDC was nearly empty on most days since launch.
- **A 2/3 Safe can schedule a rate of up to 50% APR.** It takes 5 days and the Guardian can cancel it, but an unfunded high rate would grow the shortfall by up to 281k GHO a day; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Bug bounty coverage is unconfirmed.** Aave's Immunefi scope does not name sGHO.

### Key Strengths

- **Deposits stay in the vault.** No lending, strategies, bridges or leverage.
- **No admin can withdraw GHO.** Only a DAO upgrade, with at least 5 days' notice, can move deposits.
- **Rate changes are announced.** A new rate waits 5 days and can be cancelled before it applies.
- **Fully verifiable.** Backing, rate, roles and exit inventory are all readable onchain.
- **Audited code.** Three sGHO-specific reviews, one of them on the upgrade, found nothing above low severity.

---

## Risk Score Assessment

### Critical Risk Gates

All gates pass.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 3.25/5** - Audits 2.5, Historical 4.0. Three reputable reviews, but only one covers the implementation now deployed, the steward's last change came after it, and the $1M bounty does not name sGHO. sGho is new code, so its own age sets the history score: 4 sits between the vault's 227 days at about $205M (6–12 month band) and the 6 days its current implementation has run (under 3 months).

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 2.83/5** - Governance 3.0, Programmability 2.5, Dependencies 3.0. Governance is scored on the weakest path, the Risk Council's rate power: a powerful role constrained by a delay (rubric row 3). The 5-day notice, 50% cap and Guardian cancel are stronger than that row asks for, but the holder is a 2/3 Safe, weaker than the row's 5/9, and it can withhold funding with no delay. Upgrades sit behind a 5-day DAO process. Programmability reflects an onchain share price that relies on hand-made funding calls. Dependencies are GHO, the Collector, the stability modules and Aave V3.

#### Category 3: Funds Management (Weight: 30%)

**Score: 1.88/5** - Collateralization 2.5, Provability 1.25. Deposits are held 1:1 in GHO with no rehypothecation and the vault was funded at the snapshot. Yield is unfunded by design, the cushion was 4 days, and the steward's funding path had not been used. Backing is verifiable in real time; no event marks a deficit.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 3.0/5** - Exit mechanism 3 (instant to GHO, then shared fixed-price inventory or the market), depth 1 (63.6M of fixed-price module inventory; quotes put 70M GHO within 0.21%), large-holder impact 4 (100M GHO, half the vault, loses 29%). The 2.67 average is rounded up because the inventory is shared and GSM USDC was nearly empty on most days since launch.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.0/5** - Established public team, documentation and governance. Held at 2 for the unscheduled funding routine and the open MiCA question.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.25 | 20% | 0.65 |
| Centralization & Control | 2.83 | 30% | 0.85 |
| Funds Management | 1.88 | 30% | 0.56 |
| Liquidity Risk | 3.0 | 15% | 0.45 |
| Operational Risk | 2.0 | 5% | 0.10 |
| **Final Score** | | | **2.61/5.0** |

### Risk Tier

**Final Risk Tier: Medium Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| April 2, 2026 | 2.1 | Pre-deployment assessment from the ARFC and audit material |
| [May 19, 2026](https://github.com/yearn/risk-score/pull/124) | 2.3 | First post-deployment assessment after AIP 484. Centralization 2.0 → 2.5; Collateralization 2.0 → 2.5 |
| [July 27, 2026](https://github.com/yearn/risk-score/pull/349) | 2.50 | Vault 205k GHO underfunded and GSM USDC exit inventory exhausted. Liquidity 2.5 → 3.5; Centralization 2.5 → 2.75; Operational 1.5 → 2.0 |
| [December 29, 2026](https://github.com/yearn/risk-score/pull/494) | 2.61 | sGho upgraded in place on December 23: rate changes need 5 days' notice and a capped steward funds yield from the Collector. Vault funded with a 4-day cushion; exit inventory back to 63.6M GHO. Audits & Historical 2.25 → 3.25 (new implementation); Centralization 2.75 → 2.83; Funds 2.0 → 1.88; Liquidity 3.5 → 3.0 |
