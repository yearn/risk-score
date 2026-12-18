# Protocol Risk Assessment: Aave — sGHO

- **Assessment Date:** April 2, 2026 (Updated: December 18, 2026)
- **Token:** sGho (GHO Savings Vault)
- **Chain:** Ethereum
- **Token Address:** [`0xE1753F2e00940cC31213dd92013cF019DFE4ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d)
- **Final Score: 2.60/5.0**
- **Snapshot:** December 17, 2026

## Overview + Links

sGHO is Aave's ERC-4626 savings vault for GHO on Ethereum. This report assesses it for a Yearn USDC strategy that converts USDC to GHO through the GSM USDC stability module, deposits into sGHO, and reverses the path to exit. Deposited GHO stays in the vault and is not lent out. Yield is the Aave Savings Rate (4.50%): a governance-set index that grows whether or not the vault is funded. The GHO that pays it is sent in by hand by the Aave Finance Committee Safe from the DAO treasury. Exits to GHO are instant; exits to USDC depend on shared stability-module inventory and cost 10–15 bps.

**Links:** [Docs](https://aave.com/docs/developers/gho) · [App](https://app.aave.com/) · [DefiLlama](https://defillama.com/protocol/aave) · [GHO analytics](https://aave.tokenlogic.xyz/gho)

## Audits and Due Diligence Disclosures

Source and reports are in [aave-dao/gho-origin](https://github.com/aave-dao/gho-origin) ([audits](https://github.com/aave-dao/gho-origin/tree/main/audits)).

| Auditor | Date | Scope | Result |
|---------|------|-------|--------|
| [Certora](https://github.com/aave-dao/gho-origin/blob/main/audits/2025-09-09_sGHO_Certora.pdf) | Sep 2025 | `sGho.sol`, manual review | 0 critical/high/medium; 1 low acknowledged |
| [Sherlock collaborative audit](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-03-04_sGHO_Sherlock.pdf) | Feb–Mar 2026 | `sGho`, `sGhoSteward` | 0 high/medium; 2 informational resolved |
| [Certora](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-12-11_sGHOUpgrade_Certora.pdf) | Nov–Dec 2026 | sGho upgrade and new steward, manual review | 1 low, 4 informational. Covers code that is not deployed |
| [ChainSecurity](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf) | Nov 2026 | GhoRouter | 0 critical/high/medium. Router is not deployed ([issue #194](https://github.com/yearn/risk-score/issues/194)) |

The first two reviews cover the deployed [implementation](https://etherscan.io/address/0xff229a0bbb614a284de8ae0e41e5974878fd7c04). The GHO token, stability modules and stewards have twelve earlier audits in the same folder.

**An upgrade is pending.** A new sGho implementation was merged on December 10, 2026 ([PR #42](https://github.com/aave-dao/gho-origin/pull/42), [#43](https://github.com/aave-dao/gho-origin/pull/43), [#68](https://github.com/aave-dao/gho-origin/pull/68)). It compounds per second, schedules rate changes at least 5 days ahead, migrates the vault's storage layout in place, and replaces the steward with one that can pull funding from the Collector once a day up to a cap. Certora added formal-verification specs for it on December 16 ([PR #72](https://github.com/aave-dao/gho-origin/pull/72)). The proxy still points to the original implementation, so `main` in the repository is no longer the deployed code. No upgrade payload was found in [aave-proposals-v3](https://github.com/aave-dao/aave-proposals-v3) or among December governance forum topics. `TODO`: review the payload and its storage migration when it is published.

The deployed contract surface is small: one vault and one steward, with index accounting and no strategies.

### Bug Bounty

- Aave runs a bounty on [Immunefi](https://immunefi.com/bug-bounty/aave/information/) with a $1M maximum ([bugbounty.fyi](https://bugbounty.fyi/programs/aave) lists the same program). Its GHO scope names the GHO token, GHO reserve of the Aave Pool, FlashMinter, GSMs, CCIP bridge, stewards and remote facilitators. sGHO and its steward are not named (checked December 18, 2026), so coverage of the vault is unconfirmed.
- `TODO`: SEAL Safe Harbor adoption could not be checked; the registry page did not load.

## Historical Track Record

- sGho has been live since May 16, 2026 ([AIP 484](https://app.aave.com/governance/v3/proposal/?proposalId=484)): 215 days at the snapshot. It is new code, not a clone of an existing Aave contract, so its own age is the measure. There has been no exploit, pause, upgrade or role change.
- It holds 201M GHO (about $201M) per [`totalAssets()`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d#readProxyContract).
- The vault has been underfunded in most gaps between top-ups: about 269k GHO short before July 31, 425k (0.20%) on November 12, 94.2k on November 24, and 283k (0.14%) at the snapshot. Each earlier gap was closed by a top-up. See [Collateralization](#collateralization).
- GHO has been live since July 2023 with no exploit of the token or stability modules. It trades at [$0.9985](https://coins.llama.fi/prices/current/ethereum:0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) and stayed between $0.9974 and $0.9997 over the prior 30 days.

## Funds Management

Deposited GHO sits in the vault contract. Nothing is delegated, lent or bridged, and there is no leverage.

The yield is an accounting entry. `totalAssets()` is the share supply times a yield index that grows at the governance-set rate; it never reads the vault's GHO balance. No contract mints or schedules the GHO that the index promises. Compare `GHO.balanceOf(sGho)` with `totalAssets()` to see whether the vault is funded.

### Accessibility

Anyone can deposit GHO and receive shares in the same transaction, with no fee, up to a 400M GHO supply cap (201M used). A USDC depositor first sells waEthUSDC to [GSM USDC](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) for GHO at no fee. That module can take about 12.3M GHO more before it reaches its exposure cap.

### Collateralization

**The vault was 283k GHO short at the snapshot.** It held 201.04M GHO against 201.32M GHO of claims, a 0.14% gap equal to about 11 days of yield. The gap opened on December 6. The last top-up was 374k GHO on [November 24](https://etherscan.io/tx/0x0e19fc343c957ff8c35f3a87a7cedf1cb19ddb7c07e3d21a7b4e96d0ce8a8fd3), 23 days before the snapshot.

A shortfall is not shared pro rata. `maxWithdraw` lets each holder redeem their full claim until the vault's GHO runs out, so early redeemers are paid in full and the whole gap falls on whoever exits last. A large position is slower to unwind than a small one.

Every top-up so far, 15 transfers totalling 3.96M GHO, was sent by the [Aave Finance Committee Safe (2/3)](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa). Since August it draws GHO from the [Aave Collector](https://etherscan.io/address/0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c) through an allowance with 4.04M GHO left, which the committee also spends on other things. There is no schedule, escrow or keeper. Top-ups have roughly matched yield already accrued, so a gap of two to four weeks reopens a deficit.

GHO itself is backed by over-collateralized Aave V3 loans and by the stablecoins held in the stability modules.

### Provability

The exchange rate is computed onchain from the index, and the vault's GHO balance is readable by anyone, so backing can be checked in real time. Funding history can be rebuilt by comparing GHO transfers into the vault with its `Deposit` events. No event fires when a deficit opens, and neither Aave nor the [TokenLogic dashboard](https://aave.tokenlogic.xyz/gho) reports the gap as a metric.

## Liquidity Risk

- **Normal exit:** sGHO redeems to GHO in one transaction with no fee, cooldown or queue. GHO then converts at a fixed price to USDC through [GSM USDC](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) for 15 bps (11.7M GHO of inventory) or to USDT through [GSM USDT](https://etherscan.io/address/0x882285E62656b9623AF136Ce3078c6BdCc33F5E3) for 10 bps (47.1M GHO).
- **Under stress:** While the vault is underfunded, the last 0.14% of claims cannot redeem. A pause blocks all withdrawals and transfers. Each module freezes automatically if its stablecoin leaves $0.99–$1.01, and its inventory is shared: any GHO holder can use it up.
- **Other way out:** KyberSwap quotes on December 17, 2026 routed up to 60M GHO to USDC within 0.24% of par; 75M GHO lost 7.5% and 100M lost 30%.

The quotes are routing estimates, not executed trades. Depth follows module inventory: the two modules held 58.8M GHO of stablecoins, 29% of sGHO claims. That inventory moves quickly. GSM USDC held about 82k GHO on December 4, before the Risk Council [raised both exposure caps](https://etherscan.io/tx/0x3d161c4353aa3a903e47769f123a4dd146e92eea5f753ce30eff9f49624d9735) on December 11, from 10M to 20M shares for USDC and from 50M to 65M for USDT ([rationale](https://governance.aave.com/t/gho-stewards-gsm-cap-increases-and-prime-and-horizon-gho-burn-december-2026/26728)). The 15 bps USDC exit fee equals about 12 days of yield at 4.50%.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) can raise the savings rate to 50% APR in one transaction, with no timelock and no per-day limit. If the Finance Committee does not send matching GHO, claims outgrow the vault's balance by about 276k GHO a day, and that gap falls on the last redeemers until the DAO revokes the role, which takes at least 5 days. The council cannot move GHO out of the vault.

sGho, both stability modules and the GHO Reserve are upgradeable proxies whose admins are owned by the [Aave Governance Executor](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A). A DAO proposal needs a 1-day cooldown, a 3-day vote and a 1-day execution delay. The Executor also holds every admin role on the vault. The vault's token-rescue function cannot take GHO, so only an upgrade can move deposits. Role holders were checked with `hasRole`, and no role was granted or revoked on the vault or its steward since launch. The vault's roles are not enumerable, so a holder that never emitted a grant event would be missed.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Set the savings rate and supply cap | [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) via [sGho Steward](https://etherscan.io/address/0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757) | Rate capped at 50% APR; no delay | Unfunded yield, up to 276k GHO a day |
| Send, delay or withhold yield funding | [Aave Finance Committee Safe (2/3)](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa) | None; no schedule | The shortfall: 283k GHO at the snapshot |
| Upgrade the vault | Aave DAO via [Executor](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A) and [ProxyAdmin](https://etherscan.io/address/0xc15700631020eba02317964550365b95a9a28adb) | At least 5 days | All deposits (201M GHO) |
| Upgrade or seize the stability modules | Aave DAO via [Executor](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A) | At least 5 days; the seize role is unassigned | Exit inventory (58.8M GHO), not vault GHO |
| Change module fees and caps | [GHO Risk Council (2/3)](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) via [GSM Steward](https://etherscan.io/address/0xD1E856a947CdF56b4f000ee29d34F5808E0A6848) | ±0.5% fee and ±100% cap per update, 1 day apart | Exit cost and capacity |

**Emergency roles:** the [Aave Protocol Guardian (4/7)](https://etherscan.io/address/0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30) and the Executor can pause vault deposits, withdrawals and transfers; they cannot upgrade it or move GHO.

The Risk Council and the Finance Committee are each 2/3 Safes whose three owners are themselves Safes (thresholds 2/4 to 2/6), so each action needs at least four keys. One owner Safe sits on both, and the others share individual signers. The same organisations can therefore set the rate and decide whether to fund it. Neither Safe has modules or a guard.

### Programmability

The share price is computed onchain and deposits and withdrawals are permissionless. The rate is an admin-set parameter, and solvency depends on manual transfers that no contract enforces. The stability modules price stablecoins at a fixed 1:1 after converting wrapped shares onchain.

### External Dependencies

- **GHO.** The deposited asset. The Aave DAO controls who can mint it and how much.
- **Stability modules and Aave V3.** The USDC route runs through GSM USDC and its wrapped Aave V3 USDC position; the deeper route runs through GSM USDT. Both Aave markets had over 500M of idle stablecoins at the snapshot, so unwrapping was not the constraint.
- **Oracle.** No price oracle sits in the value path. Chainlink-fed swap freezers can only freeze or unfreeze a module.
- **Bridges.** None. No CCIP pool is registered for sGho.

## Operational Risk

Aave is a publicly known team that has operated since 2020, with extensive documentation, verified source and onchain governance. The weak point is the funding routine: top-ups are Safe transactions with no published cadence or commitment, and gaps of three to five weeks have each opened a deficit. LlamaRisk has [flagged](https://llamarisk.com/research/2025-03-26t17-58-30-000z) that interest-bearing stablecoin products do not fit EU MiCA rules.

## Monitoring

Live alerts: [Aave monitoring](https://curation.yearn.fi/monitoring/aave/) covers Aave V3 markets. The checks below are specific to sGHO.

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [sGho](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) and [GHO](https://etherscan.io/address/0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) | `GHO.balanceOf(sGho) - totalAssets()` | Below 0; escalate below −0.25% of `totalAssets()` | daily |
| [GHO](https://etherscan.io/address/0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) | `Transfer` to sGho with no matching `Deposit` | None for 21 days | daily |
| [GHO](https://etherscan.io/address/0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) | `allowance(Collector, AFC)` | Below 1M GHO | weekly |
| [sGho](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) | `TargetRateUpdated`, `SupplyCapUpdated`, `Paused`, `Upgraded`, `RoleGranted`, `RoleRevoked` | Any | hourly |
| [sGho Steward](https://etherscan.io/address/0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757) | `RateConfigUpdated`, `RoleGranted`, `RoleRevoked` | Any | hourly |
| [GSM USDC](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112), [GSM USDT](https://etherscan.io/address/0x882285E62656b9623AF136Ce3078c6BdCc33F5E3) | `getAvailableLiquidity()` | Below the position size | hourly |
| [GSM USDC](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112), [GSM USDT](https://etherscan.io/address/0x882285E62656b9623AF136Ce3078c6BdCc33F5E3) | `getIsFrozen()`, `getIsSeized()`, `FeeStrategyUpdated`, `ExposureCapUpdated`, `RoleGranted` | Any change | hourly |
| [Risk Council](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60), [Finance Committee](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa) and their owner Safes | `AddedOwner`, `RemovedOwner`, `ChangedThreshold` | Any | daily |
| [aave-proposals-v3](https://github.com/aave-dao/aave-proposals-v3) | sGho upgrade or GhoRouter payload | Appears | weekly |
| [GHO price](https://coins.llama.fi/prices/current/ethereum:0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) | Market price | Below $0.99 for 48 hours | daily |

---

## Risk Summary

### Key Risks

- **Yield is not funded automatically.** The vault was 283k GHO (0.14%) short after 23 days without a top-up, and any shortfall falls on the last redeemers; see [Collateralization](#collateralization).
- **A 2/3 Safe sets the rate with no delay.** It can raise the rate to 50% APR in one transaction, growing unfunded claims by up to 276k GHO a day; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **The USDC exit depends on shared inventory.** 58.8M GHO could exit at a fixed price, only 11.7M of it to USDC, and GSM USDC held 82k GHO two weeks earlier.
- **An upgrade is pending.** A new implementation with an in-place storage migration is merged and audited but not deployed, and no payload is published yet.
- **Bug bounty coverage is unconfirmed.** Aave's Immunefi scope does not name sGHO.

### Key Strengths

- **Deposits stay in the vault.** No lending, strategies, bridges or leverage.
- **No admin can withdraw GHO.** Only a DAO upgrade, with at least 5 days' notice, can move deposits.
- **Stable deployment.** No upgrade, pause or role change in 215 days, at about $200M.
- **Fully verifiable.** Backing, rate, roles and exit inventory are all readable onchain.
- **Audited code.** Two sGHO-specific reviews found nothing above low severity.

---

## Risk Score Assessment

### Critical Risk Gates

All gates pass.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.5/5** - Audits 2.0, Historical 3.0. Two reputable reviews cover the deployed vault; the score stays at 2 because the $1M bounty does not name sGHO. sGho is new code, so its own 215 days (6–12 month band) set the history score, at about $200M.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.17/5** - Governance 4.0, Programmability 2.5, Dependencies 3.0. Governance is scored on the weakest path, the Risk Council's untimelocked rate power (rubric row 4: low-threshold multisig, no delay, power bounded by the 50% cap); upgrades sit behind a 5-day DAO process. Programmability reflects an onchain share price that relies on manual funding. Dependencies are GHO, the stability modules and Aave V3, all needed for the USDC route.

#### Category 3: Funds Management (Weight: 30%)

**Score: 2.0/5** - Collateralization 2.75, Provability 1.25. Deposits are held 1:1 in GHO with no rehypothecation, but yield is unfunded by design and the vault was 0.14% short at the snapshot, the same pattern and size as earlier gaps. Backing is verifiable in real time; the funding gap is not reported as a metric or event.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 3.0/5** - Exit mechanism 3 (instant to GHO, then shared fixed-price inventory or the market), depth 1 (60M GHO within 0.24%), large-holder impact 4 (100M GHO, half the vault, loses 30%). The 2.67 average is rounded up because the inventory is shared and GSM USDC was near empty two weeks before the snapshot.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.0/5** - Established public team, documentation and governance. Held at 2 for the unscheduled funding routine and the open MiCA question.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.5 | 20% | 0.50 |
| Centralization & Control | 3.17 | 30% | 0.95 |
| Funds Management | 2.0 | 30% | 0.60 |
| Liquidity Risk | 3.0 | 15% | 0.45 |
| Operational Risk | 2.0 | 5% | 0.10 |
| **Final Score** | | | **2.60/5.0** |

### Risk Tier

**Final Risk Tier: Medium Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| April 2, 2026 | 2.1 | Pre-deployment assessment from the ARFC and audit material |
| [May 19, 2026](https://github.com/yearn/risk-score/pull/124) | 2.3 | First post-deployment assessment after AIP 484. Centralization 2.0 → 2.5; Collateralization 2.0 → 2.5 |
| [July 27, 2026](https://github.com/yearn/risk-score/pull/349) | 2.50 | Vault 205k GHO underfunded and GSM USDC exit inventory exhausted. Liquidity 2.5 → 3.5; Centralization 2.5 → 2.75; Operational 1.5 → 2.0 |
| [December 18, 2026](https://github.com/yearn/risk-score/pull/494) | 2.60 | Vault 283k GHO short after 23 days without a top-up; exit inventory back to 58.8M GHO; an sGho upgrade is audited but not deployed. Audits & Historical 2.25 → 2.5; Liquidity 3.5 → 3.0; Centralization 2.75 → 3.17. Governance rescored to 4.0 under the weakest-path rule |
