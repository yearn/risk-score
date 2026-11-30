# Protocol Risk Assessment: 3Jane — USD3

- **Assessment Date:** March 4, 2026 (Updated: November 30, 2026)
- **Token:** USD3
- **Chain:** Ethereum
- **Token Address:** [`0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc`](https://etherscan.io/address/0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc)
- **Snapshot:** Ethereum block [26,530,975](https://etherscan.io/block/26530975) (hash `0xf3295a7a86c247e2d7c2e109ec01cec9b67cb2669b83c38a866fa7e13ae0f9fc`, November 30, 2026 22:06:11 UTC). All onchain figures below are read at this block unless another block is stated.
- **Final Score: 3.92/5.0**

## Overview + Links

3Jane is a **credit-based money market** on Ethereum. It is built as a **modified fork of Morpho Blue** that replaces collateral logic with admin-set credit lines, and it uses the **Yearn V3 tokenized strategy** architecture for its vault contracts. 3Jane's docs describe two credit sleeves behind USD3/sUSD3. **Fintech Credit Conduits (FCC)** are off-chain warehouse loans and forward-flow purchases of U.S. fintech receivables, held through bankruptcy-remote SPVs; the docs call this "the pool's primary backing." **Crypto Credit Lines (CCL)** are unsecured USDC lines to crypto-native borrowers ([Backing overview](https://docs.3jane.xyz/backing/backing.md)).

USD3 deposits sit in one MorphoCredit market, denominated in `waEthUSDC`. Idle reserves earn Aave V3 yield, and the rest is drawn against credit lines. At the snapshot, **~99.1% of the borrow book (~$109.16M of ~$110.21M) is drawn by a single borrower, and idle cash is effectively zero: USD3's `availableWithdrawLimit()` is ~$1.40.** That borrower is the 1-of-1 Safe [`0x3Ff3ff33D20a086834A095ed6ed562c9e189291b`](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b), and its sole owner is 3Jane's 3-of-5 governance multisig. 3Jane's repository calls it the "protocol-owned origination account" ([moneymarket-contracts `AGENTS.md`](https://github.com/3jane-protocol/moneymarket-contracts/blob/main/AGENTS.md)). Borrowed USDC leaves the chain through EOAs, consistent with the documented FCC flow (off-ramp to 3Jane's Erebor bank account, then wires to originators). 3Jane's [FCC dashboard](https://app.3jane.xyz/info/pulls/fcc) reports the matching assets at the snapshot: $103.91M of facility principal (Slope and Settle forward-flow whole loans, plus three senior warehouses) and $3.54M of cash at Erebor, 98.4% of the debt (100.2% with accrued interest). These figures are self-reported and not independently verified. The same file states that the third-party CCL program is retired: 75 of 76 borrowers ever issued a line are at zero. Remaining third-party CCL debt is ~$1.08M. **USD3 is now in substance an off-chain asset-backed-finance vehicle, with an onchain senior/junior tranche wrapper.**

**Levered Callable Capital (LCC)** is a separate inbound funding rail. Third parties stake margin and earn standby fees in exchange for an obligation to deposit USDC into USD3 when called. Since the September 25, 2026 USD3 upgrade, both LCC facilities are `supplyCapExempt` and registered as ring-fence conduits, so the funding path is operational. The first capital call ($9.80M across both facilities) opened on November 30, 2026, with a funding window that closes December 11.

**November 2026 liquidity crunch:** net redemptions of ~$20M between November 20 and 24 emptied the idle buffer on November 22. Since then, USD3 has had essentially no onchain redemption capacity; it depends on 3Jane sending collections back onchain. 3Jane's [November 29 liquidity update](https://www.3jane.xyz/reports/3jane-liquidity-performance-update) attributes the run to "broader market conditions and worries around the PT rollover" (PT-USD3 matures December 17). It schedules ≥$17.49M to return onchain over four weeks, after up to $21M of collections is set aside for committed loan purchases. See *Liquidity Risk*.

**USD3** is the **senior tranche**. Users deposit USDC to mint USD3. Idle capital earns baseline yield via the **Aave V3 USDC market** (held as `waEthUSDC`). When the origination account or a CCL borrower draws, funds are withdrawn from Aave and lent at the IRM base rate plus any per-borrower premium. The origination account's premium rate is zero.

**Dual-Tranche Structure:**

- **USD3 (Senior Tranche):** Priority claim on pool income, lower risk, lower yield. ERC-4626 compliant.
- **sUSD3 (Junior/Subordinated Tranche):** First-loss capital at the pool level. Users stake USD3 to mint sUSD3. Higher yield, but it absorbs pool losses before USD3. Withdrawal requires a 30-day cooldown (`cooldownDuration() = 2,592,000`). The onchain lock duration is zero (`lockDuration() = 0`), even though the [Liquidity docs](https://docs.3jane.xyz/usd3-susd3/liquidity.md) still describe a 1-month lock.

**Tranche split:** sUSD3's share of USD3 profit is paid as a USD3 performance fee to sUSD3. It is currently configured at **7.5%** (`TRANCHE_SHARE_VARIANT = 750` in ProtocolConfig; USD3 `performanceFee() = 750`, `performanceFeeRecipient() = sUSD3`). That gives a 92.5/7.5 senior/junior profit split at the snapshot, not the 85/15 split described in earlier 3Jane materials.

**Links:**

- [3Jane Documentation](https://docs.3jane.xyz/)
- [3Jane Backing Overview](https://docs.3jane.xyz/backing/backing.md), [FCC Facilities](https://docs.3jane.xyz/backing/fcc/facilities.md), [FCC Legal Structuring](https://docs.3jane.xyz/backing/fcc/legal-structuring.md), [Banking Rail (Erebor)](https://docs.3jane.xyz/backing/fcc/banking-rail-erebor.md)
- [3Jane Risks](https://docs.3jane.xyz/risks.md)
- [3Jane FCC dashboard](https://app.3jane.xyz/info/pulls/fcc) (self-reported facility data)
- [Independent onchain investigation of USD3 leverage and borrowers](https://github.com/tapired/onchain-asset-reports/tree/main/3Jane) (third-party, October 22, 2026; claims used here were re-verified at the snapshot block)
- [3Jane App](https://www.3jane.xyz/)
- [3Jane Whitepaper](https://www.3jane.xyz/pdf/whitepaper.pdf)
- [3Jane Introduction](https://paragraph.com/@3jane-protocol/introducing-3jane)
- [LCC (Levered Callable Capital) Introduction](https://docs.3jane.xyz/levered-callable-capital-lcc/introduction)
- [LCC Risks Disclosure](https://docs.3jane.xyz/levered-callable-capital-lcc/risks)
- [Veridise Audit Report](https://github.com/3jane-protocol/audits/blob/main/veridise-audit.pdf)
- [GitHub: moneymarket-contracts](https://github.com/3jane-protocol/moneymarket-contracts)
- [GitHub: audits](https://github.com/3jane-protocol/audits)
- [DefiLlama: 3Jane](https://defillama.com/protocol/3jane)

## Audits and Due Diligence Disclosures

### 3Jane-Specific Audits

| Auditor | Date | Type | Scope | Critical | High | Medium | Low/Info | Status |
|---------|------|------|-------|----------|------|--------|----------|--------|
| [Veridise](https://github.com/3jane-protocol/audits/blob/main/veridise-audit.pdf) (4 analysts, 20 person-days) | Aug 7–18, 2025 | Audit | MorphoCredit, USD3/sUSD3, ProtocolConfig, CreditLine, Helper, MarkdownController, InsuranceFund, IRM | 1 | 2 | 2 | 5 | 6 Fixed, 4 Acknowledged |
| [Sherlock](https://github.com/3jane-protocol/audits/blob/main/sherlock-audit.pdf) (Kirkeelee, mstpr-brainbot) | Aug 4–20, 2025 | Collaborative Audit | MorphoCredit, USD3/sUSD3, CreditLine, Helper, IRM (2 repos: 3jane-morpho-blue + usd3) | 0 | 7 | 5 | 3 | All fixed/acknowledged |
| [Electisec](https://github.com/3jane-protocol/audits/blob/main/electisec-audit.pdf) (Panda, Fede — 10 days, 13 contracts ~2000 LoC) | Oct 18, 2025 | Audit | Full moneymarket + Jane token, RewardsDistributor, PYTLocker | 0 | 1 | 2 | 10 | All fixed/acknowledged |
| [Sherlock 2](https://github.com/3jane-protocol/audits/blob/main/sherlock-2-audit.pdf) (Obsidian lead, ~40 wardens) | Oct 7–17, 2025 | Private Contest | Full moneymarket + USD3/sUSD3 + Jane/PYTLocker/RewardsDistributor | 0 | 1 | 7 | 0 | All fixed/acknowledged |
| [yAudit](https://github.com/3jane-protocol/audits/blob/main/yaudit-usd3-susd3-may-2026-audit.pdf) (Panda, Fedebianlu) | May 26–28, 2026 | Audit | USD3/sUSD3 update (PR #116): `USD3.sol`, `sUSD3.sol`, `ProtocolConfigLib.sol`, `BaseHooksUpgradeable.sol` | 0 | 3 | 5 | 1 | 3/3 High fixed; 3/5 Medium fixed, 2/5 Medium acknowledged (operational mitigation only, not code-fixed) |
| [Guardian](https://github.com/3jane-protocol/audits/blob/main/guardian-lcc-august-2026-audit.pdf) (0xCiphky, Wafflemakr) | Aug 3–26, 2026 | Audit (main + remediation review) | LCC protocol: `LCCVault.sol`, `LCCVaultFactory.sol`, `NotificationVault.sol`, `USD3.sol`, LCC libraries (1,947 SLOC) | 0 | 0 | 20 | 34 | High Confidence (4/5); 12/20 Medium acknowledged, 2 declined, 6 resolved |
| [Guardian](https://github.com/3jane-protocol/audits/blob/main/guardian-lcc-leveraged-fund-helper-october-2026-audit.pdf) (main + remediation review, commits `fdd6a7222195` / `8d1fd2e4a09a`) | Oct 19–27, 2026 | Audit | `LCCLeveragedFundHelper` | 0 | 0 | 0 | 3 (Info) | Very High Confidence (5/5); all 3 Informational resolved |

**Notable findings across all audits:**

- **V-3JNE-VUL-001 (Veridise Critical):** Funds draining via malicious market creation — attacker could create fake markets with malicious MarkdownManager and CreditLine contracts to drain the MorphoCredit waUSDC wallet. **Fixed** via access control on market creation.
- **Sherlock H-1:** Settlement flow double deduction and incorrect balance clearing — `MorphoCredit` settlement flow contained critical accounting vulnerabilities that could lead to protocol insolvency. **Fixed**.
- **Sherlock H-2 through H-7:** Various high-severity issues across credit line settlement, repayment flows, and balance tracking. **All fixed**.
- **Electisec H-1:** Pendle YT token interests lost during lock period in PYTLocker — locker never claims accrued yield, so YT tokens are worth $0 at expiry. **Feature subsequently removed from codebase**.
- **Sherlock 2 H-1:** Loss of all YT yield accrued due to PYTLocker staleness (same root cause as Electisec H-1). **Fixed**.
- **Veridise H-1/H-2:** Griefing via small donations resetting lock timer; lock period bypass via uncontrolled `startCooldown()`. **Both fixed**.
- **Electisec M-1/M-2:** Cooldown restart allows users to bypass cooldown mechanism; JANE burn mechanism is unfair and gameable. **Acknowledged/Fixed**.
- **yAudit High (×3), all fixed:** (1) an sUSD3-withdrawal timing gap let the senior-tranche deployment cap be computed against post-withdrawal debt without first reclaiming the now-excess Morpho supply, stranding senior liquidity above the live subordination cap (fixed in `bfa8c39`); (2) `USD3.report()` did not refresh Yearn's cached `totalAssets()` after `MorphoCredit.settleAccount()` realized a loss, letting early redeemers exit at a stale, pre-loss share price (fixed in `8ab2d6c`, which adds a live-NAV guard to `availableWithdrawLimit()`); (3) the subordination deployment cap could finish a loss-absorption report above the post-burn backing cap because `_tend()` ran before the sUSD3 burn (fixed in `24c4642`).
- **yAudit Medium, acknowledged (design choice / operational mitigation, not code-fixed):** (1) *"USD3 deposits can capture borrower premiums earned before entry at a stale share price"* — bounded in practice by USD3's profit-unlock period; 3Jane and reviewers regard this as informational rather than a live exploit path. (2) *"Stale borrower markdowns let USD3 redeemers exit at an inflated NAV"* — 3Jane characterizes this as an intentional design tradeoff, mitigated operationally via frequent touches of defaulted borrowers rather than a code change.
- **Guardian LCC (Aug 2026), notable Medium findings (0 High/Critical in either round):** *"Shutdown exits remain coupled to a failed high-utilization Morpho valuation"* (M-11, acknowledged) and *"waUSDC pauses can block willing LCC funders and expose their entire margin to auction"* (M-12, resolved) — both bear on how the LCC facility behaves if the underlying USD3/Morpho position is stressed or Aave's `waUSDC` wrapper is paused.
- **Private audit engagement:** 3Jane has also engaged an independent security researcher for a private review of the LCC facility, separate from the public Guardian engagement above. Scope and findings are not publicly disclosed.

**Veridise auditor recommendations:** Split the `ProtocolConfig.owner` role into separate keys with different delays for emergency vs. configuration actions. Enforce access control on market creation (least privilege approach).

**Total across all 7 public audits:** 1 Critical, 14 High, 41 Medium — all Critical/High findings fixed; remaining findings are fixed or acknowledged.

### Inherited Morpho Blue Audits

The core lending logic is a modified fork of Morpho Blue, which has been extensively audited:

| Auditor | Date | Scope |
|---------|------|-------|
| OpenZeppelin | Sep–Oct 2023 | Morpho Blue & Speed Jump IRM |
| Cantina | Nov 2023 – Mar 2024 | Morpho Blue managed review, IRM, Competition, Periphery, Fixed rate IRM |

**Note:** The inherited audits cover the base Morpho Blue logic. 3Jane's modifications (credit-based lending, tranche system, markdown controller) are the novel risk surface covered by the 7 3Jane-specific audits above.

The source code includes a `/certora` directory indicating formal verification efforts for rate math.

### Bug Bounty

- **Not listed** on Immunefi (`immunefi.com/bug-bounty/3jane` returns 404, checked November 30, 2026), Sherlock, or Cantina
- **Not listed** on [SEAL Safe Harbor](https://safeharbor.securityalliance.org/)
- No active bug bounty program found; the [3Jane audits page](https://docs.3jane.xyz/resources/audits.md) lists no bounty

### Due Diligence Document Disclosure (protocol-provided, May 2026)

3Jane provided a 15-page "USD3 — Due Diligence Document" (primary contact: Josh Fong, Head of DeFi). It is a useful primary source on design intent, but **several claims could not be reconciled with onchain data or public docs and should be treated with caution:**

- **Incorrect contract addresses.** The DD doc's market/token addresses (USD3, sUSD3, MorphoCredit, Helper, MarkdownController) match onchain, but its **governance and insurance addresses are wrong** — the listed TimelockController, Multisig, EmergencyController, InsuranceFund, and RewardsDistributor addresses do not match the live contracts (e.g. its InsuranceFund `0x45077D8e…9935` has no code and a zero `waEthUSDC` balance, whereas the real fund [`0x4507B5B23340D248457d955a211C8B0634D29935`](https://etherscan.io/address/0x4507B5B23340D248457d955a211C8B0634D29935) holds ~868K). This report uses the **onchain-verified** addresses throughout.
- **Yield split.** The DD doc says the USD3/sUSD3 split is ~70/30, and earlier public materials said 85/15. Onchain, sUSD3 receives **7.5%** of USD3 profit (`TRANCHE_SHARE_VARIANT = 750`). This report uses the onchain value.
- **Loss-waterfall ordering.** The DD doc places the Insurance Fund ahead of sUSD3 (Step 2, after net yield) — this is **corroborated** by the [debt-write-off docs](https://docs.3jane.xyz/backing/ccl/credit-slasher/debt-write-off.md) ("first-loss capital … preemptively makes funds whole at default"), for the CCL sleeve (Insurance Fund → sUSD3 → USD3). The Insurance Fund is not part of the FCC loss order; see *Collateralization*.
- **Off-chain ABF sleeve, now the dominant use of funds.** The DD doc describes an Asset-Backed Financing sleeve (SPV bank accounts, ~$13M "deploying"). 3Jane's public docs now describe it as the FCC sleeve and "primary backing." Onchain, it appears as the protocol-owned origination account's ~$109.16M draw. The DD doc said interest would be "pushed via the protocol multisig" through `report()`. Onchain, the position instead accrues IRM interest on face debt inside MorphoCredit; see *Provability*.
- **EmergencyController excluded from audit scope.** The DD doc states the EmergencyController "was added after the audit window," so the four audits do **not** cover it — relevant given it can pause the protocol, zero caps, and revoke credit lines. A claimed audited-vs-deployed code-delta gist is at [gist.github.com/fp-crypto/0c7dd772…](https://gist.github.com/fp-crypto/0c7dd772f20d8867d276d644f0774346).
- **Corroborated governance details:** 3-of-5 Gnosis Safe with **4 of 5 signers on hardware wallets**, anonymous signer identities, yearly rotation; timelock currently 24h with a **stated plan to extend to 7 days**; no protocol-level management fee (the USD3 `performanceFee` of 7.5% is the sUSD3 tranche share, paid to sUSD3, not to 3Jane); target yield SOFR + 300–500 bps.

## Historical Track Record

- **Production time:** USD3 deployed August 25, 2025 (~14 months as of October 2026)
- **TVL:** ~$110.20M `USD3.totalAssets()`. That is ~$0 idle (1.17 `waEthUSDC` held by MorphoCredit at `convertToAssets` = 1.195714) plus ~$110.21M outstanding borrows (92,171,876.37 `waEthUSDC` `totalBorrowAssets` in market [`0xc2c3e4b6…0d75`](https://etherscan.io/address/0xDe6e08ac208088cc62812Ba30608D852c6B0EcBc#readProxyContract) — full ID `0xc2c3e4b656f4b82649c8adbe82b3284c85cc7dc57c6dc8df6ca3dad7d2740d75`). [DeFiLlama](https://defillama.com/protocol/3jane) tracks only idle reserves, so it has shown ~$0 since November 22, 2026.
- **TVL trend:** `totalAssets()` peaked at ~$130.0M on November 14, after the supply cap was raised from $115M to $130M on November 12 ([tx](https://etherscan.io/tx/0x241c598c27b2e3bd85156102a692b0274f58f5023bf4beb3acf21f01a0c39900)). It fell to ~$110.2M after the November 20–24 redemptions, still ~38% above ~$80.01M on September 5, 2026. Since November 9, USD3 `Deposit` events total ~$30.55M against ~$35.92M of `Withdraw` events. Earlier raises: $80M → $100M on September 29 ([tx](https://etherscan.io/tx/0x327f96bc4eff71943f4bb6f05ae9a9d3e0b7dc0266ce22c8af9c6eb2e792b454)) and → $115M on October 26 ([tx](https://etherscan.io/tx/0xbe053d448e1d74373e8db1c7034d5778065c238d720dd594f50d22dae02b6fa1)). A temporary `supplyCapExempt` list of ~47 depositor addresses (September 25 – October 22) has been revoked; only the two LCC vaults remain exempt.
- **Token supply:** ~92.35M USD3 (`totalSupply()`), ~5.56M sUSD3. PPS = `1.193249` USDC/USD3 (+1.55% since September 5) and `1.130825` USD3/sUSD3. 3Jane reports USD3's share price rose from 1.1556 on June 3 to 1.1929, a 6.69% realized APY.
- **Utilization:** ~$110.21M borrowed / ~$110.21M market supply → **~100%**. Utilization was ~90% from late October until November 21; the November 20–24 redemptions drew the remaining idle cash out of the market.
- **Borrower concentration:** the protocol-owned origination account holds 87.528e18 of 88.368e18 borrow shares (**99.1%**), i.e. ~$109.16M. That account already held ~97.4% of borrows (~$65.83M) on September 5, 2026. Its first borrow dates to May 2026, and its credit line was 60,000,000 at block 25,741,635 per 3Jane's `AGENTS.md`.
- **Notable events:**
  - **April 19 – May 1, 2026 — strategy shutdown / restart.** `USD3.isShutdown()` flipped `true` at block [24,911,272](https://etherscan.io/tx/0x4c1611d4cad8436f243122a7c30042253c0dacc12995554d825f3a81ef1aab87) (April 19, 03:34 UTC) and back to `false` at block [25,001,386](https://etherscan.io/tx/0x3aaf4b1ed755a946c7b3e9bebd2f6d657f78e50490a629f81b40a6dd974aa9af) (May 1, 16:47 UTC), after the `USD3.restartStrategy()` reinitializer from PR [#112](https://github.com/3jane-protocol/moneymarket-contracts/pull/112) was deployed. `emergencyWithdraw` pulled idle funds out of MorphoCredit/Aave into raw USDC held by USD3: ~$3.81M on April 19, falling to ~$2.60M by April 29. DeFiLlama's idle-reserve series tracks only MorphoCredit's `waEthUSDC`, so it showed a collapse to ~$120K–$273K, but that liquidity had moved rather than disappeared. **Redemptions stayed open.** `availableWithdrawLimit()` remained ~$3.05–3.81M at sampled blocks, and 82 `Withdraw` events totaling ~$2.32M ($2,319,662.52, blocks 24,911,272–25,001,385) executed during the shutdown (largest ~$505.7K, [tx](https://etherscan.io/tx/0xeda78ddfaad7f9a0522a7ee59a1fc12ce7eef6b2ddfb6df917d47bba7dc6c653); a $250K withdrawal on April 30, [tx](https://etherscan.io/tx/0x391221990cc323c41181d3966fc8a6cbf49d1b2dd5acc329c30139b55e5a2ba4)). What shutdown blocked was **deposits and minting**: Yearn TokenizedStrategy 3.0.4 returns zero from `maxDeposit`/`maxMint` while shut down. The real liquidity constraint was that only idle cash (~$2.6–3.8M of ~$11M `totalAssets`) was redeemable; borrowed funds could return only through borrower repayment.
    - **Protocol's framing (per 3Jane DD document, received May 2026):** 3Jane characterizes the action not as an incident but as operational discipline — "3Jane preemptively withdrew its idle USDC from Aave during the Kelp exploit as a precautionary measure" — and states "no prior security incidents have occurred on the 3Jane protocol." The timing supports the precautionary reading: the [KelpDAO/rsETH bridge exploit](https://governance.aave.com/t/rseth-incident-report-april-20-2026/24580) occurred April 18–20, 2026, exactly when idle reserves were pulled out of Aave. **However**, the protocol's "no incident / routine precaution" framing partially conflicts with the onchain evidence: a precautionary Aave de-risk would not normally require a full `shutdownStrategy()` + a new `restartStrategy()` reinitializer (a 24h-timelocked code upgrade) to reopen deposits and redeploy funds. Treat the event as a successfully-handled but non-routine stress episode.
  - **July 29 – August 5, 2026 — sharp idle-reserve compression, no shutdown.** Idle `waEthUSDC` held by MorphoCredit fell from ~$9.62M (block near July 29) to ~$2.89M (block near Aug 1) and recovered to ~$9.16M by Aug 5; DeFiLlama's idle-reserve series shows the same pattern at protocol level, bottoming near $3.5M on Aug 1–4 before recovering. Onchain `isShutdown()` was confirmed `false` at all three sampled blocks. Unlike April, this was **not** an emergency shutdown, and no corresponding GitHub incident PR exists. The swing was driven by the protocol-owned origination account. It drew ~$8.2M USDC between July 29 and 31, then returned $7.25M through the Helper on August 4, funded by a $7.14M inflow from the off-chain-facing EOA [`0x95ad969cd40be146d46f0ec05439ab9f515c2c7f`](https://etherscan.io/address/0x95ad969cd40be146d46f0ec05439ab9f515c2c7f). The buffer therefore moves with 3Jane's own off-chain deployment and recall decisions.
  - **September 1, 2026 — Levered Callable Capital (LCC) epoch clock starts.** The factory, beacon, and two facilities were deployed with ~$7.55M standby commitment. See *Levered Callable Capital (LCC)* under Funds Management.
  - **September 25, 2026 — USD3/sUSD3 implementation upgrade.** The upgrade was scheduled on the 7-day timelock on September 18 ([tx](https://etherscan.io/tx/0xf07101d3b936d74e603a53fb0bc9e0ab59ba8188a88339621dff8110ea9dd77c)) and executed September 25 ([tx](https://etherscan.io/tx/0xfe5683b394e9ee06378f87a6df75fd668c1193f14d2af752d7facf19f67b8472)). The new implementation adds the `supplyCapExempt` / `ringFenceConduit` / `ringFencedLiquidity` / `releaseRingFence` integration. Both LCC vaults were enabled as ring-fence conduits the same day ([tx](https://etherscan.io/tx/0xf23f9dbd589a901228db474da0c3544c2ad5a18f845cf76859e1655f4e85a149), [tx](https://etherscan.io/tx/0xee2b3db0e6f2d6b213fe80d77a1fff36d70d85123a4f2756dc6b5da5eccf9a9b)).
  - **September 28 – October 27, 2026 — origination-account credit line raised three times**, to 73.0M, 81.5M, and 94.06M (`waEthUSDC` units), each through the 24h timelock ([latest tx](https://etherscan.io/tx/0x35e5d81652c148750079fceb778239f9b7286eba72f69e3bcef686767150e28b)). Each batch temporarily lifts the global `MAX_CREDIT_LINE` (normally 850,911.12) to the new line, sets the line, raises `DEBT_CAP` to just above total borrows plus the new headroom, then restores `MAX_CREDIT_LINE`. The account drew ~$18.6M on September 30 ([tx](https://etherscan.io/tx/0xb5917dc819f1f44a5ce68afebdd50a154248d2e71dca7f863283c022b656d64c)) and ~$1.8M on October 14 ([tx](https://etherscan.io/tx/0x370cd2a1409a2b85b6be65279a27966270f0f0eb03b738a01104728a2ecfc1d7)).
  - **October 8, 2026 — payment cycles disabled and a JANE redistribution.** `CYCLE_DURATION` was set to `type(uint128).max` ([tx](https://etherscan.io/tx/0xe3377143ee6d36f2db46e84b7be3bcb5c094a31abf0554d7d95b270051254757)), so the market can no longer freeze for a missed cycle close. In a separate batch ([tx](https://etherscan.io/tx/0x05facabacbce50e3803c4cd15973bf45e3e38d098641c53755fb0755f011ab5e)), governance temporarily pointed the JANE token's markdown controller at the timelock, redistributed 639,697.68 JANE from CCL borrower [`0x14FAa112a14b70328D2cA17102aAfE398F0c369c`](https://etherscan.io/address/0x14FAa112a14b70328D2cA17102aAfE398F0c369c) to the multisig, and restored the controller. The borrower had repaid ~424,289 `waEthUSDC` on October 7 and has zero debt. The Insurance Fund balance did not change, so no USD3 loss was recognized.
  - **October 28 – November 2, 2026 — origination draws absorb the new deposits.** The account drew ~$13.0M on October 28 ([tx](https://etherscan.io/tx/0x7175fc54b4292e60ee7706d09288a5577b0c3a25be73fe41923aa2004808d06f)), ~$7.49M on October 29 ([tx](https://etherscan.io/tx/0xa135a608ebee8dba53fd683820e743637c55a581c0b30af9f46e122bfb7d214e)), and ~$0.85M on November 2. On October 30 the governance multisig repaid exactly the October 29 amount (7,486,914 USDC, [tx](https://etherscan.io/tx/0x0bfc0c832d601af31bff798e5b90ad9f5d4b881a9d16ccbc784211065815267e)) on the account's behalf. Idle fell from ~$25.2M to ~$11.1M. The credit line and `DEBT_CAP` did not change.
  - **October 30 – November 2, 2026 — signer rotation.** One of the five multisig signers was replaced with a new EOA ([add](https://etherscan.io/tx/0xbb8896a6aaff1a3a8acb20bc00a8c40352ab648916e33c43e74d3c158152890a), [remove](https://etherscan.io/tx/0x1635719858b48d0713a298867bad22b4ceed29ed7ae5ef4d265f15998730fb73)); threshold stays 3. On November 2, a 24h-timelock batch ([tx](https://etherscan.io/tx/0xf8c091a2312a61108e25292e100bb33cb037104a2d0ccc5654c0c9a1417c7e1c)) moved that signer's timelock `EXECUTOR_ROLE` to the new signer, removed the old EOA as a KeeperRelayer keeper, and changed sUSD3's `performanceFeeRecipient` from that EOA to the multisig (sUSD3's fee is 0). The matching 7-day-timelock executor swap ([schedule](https://etherscan.io/tx/0xc9bd0de2a222555a1e1526c2fa2b83a777156952d0eed2aeb4e9a72539eb2e95)) has been executable since November 6 but was not executed at the snapshot.
  - **October 30, 2026 — USD3l cooldown bypass granted** to `LCCLeveragedFundHelper` ([tx](https://etherscan.io/tx/0xc57bc8381333ed346ff7f2127eff52b248f09d2ed99b4a617595c0dc0ac2e074)); see *Levered Callable Capital (LCC)*.
  - **November 11–12, 2026 — credit line and supply cap raised.** A 24h-timelock batch ([tx](https://etherscan.io/tx/0xfa58b30f8a31492b91c6933db5cbe7946898d88ae7ff3c42bdb59b54d03a9d09)) raised the origination account's line to 100,576,556.50 `waEthUSDC` and `DEBT_CAP` to 101,479,293.26, using the same lift-and-restore `MAX_CREDIT_LINE` pattern. The supply cap went to $130M the next day. The account drew ~$12.0M on November 12 ([tx](https://etherscan.io/tx/0xa7c45f02489d8018379506d1b9a5e7b1bfd8af6c5c685c52db8460fcbf5749b5)) as ~$15.1M of deposits arrived.
  - **November 20–24, 2026 — redemption run empties the buffer.** `Withdraw` events totalled ~$26.8M against ~$6.8M of deposits, including ~$12.5M on November 22 and ~$9.8M on November 24. Idle `waEthUSDC` in MorphoCredit went from ~11.7M (~$14.0M) on November 20 to ~0 by midday November 22, and `availableWithdrawLimit()` has stayed at ~$0 since. The governance multisig repaid ~$6.0M of origination debt on November 24 ([tx](https://etherscan.io/tx/0x7845720522aee8eaf10279c174004b6f4a23ced3bd58aaa6c90a347a46ff5897)), using USDC received the same day from the off-ramp EOA [`0x755bc7104b98ea061197be76d1e49fa84e3e702f`](https://etherscan.io/address/0x755bc7104b98ea061197be76d1e49fa84e3e702f); it was redeemed the same day. The 7-day-timelock executor rotation also executed on November 28 ([tx](https://etherscan.io/tx/0x613950863da61acbfea70bcb7cc6f36b4792c3b119bc47eb9d8b94b551609d01)).
  - **November 29–30, 2026 — 3Jane liquidity update and first LCC capital call.** 3Jane published a [liquidity and performance update](https://www.3jane.xyz/reports/3jane-liquidity-performance-update) (see *Liquidity Risk*). On November 30 the 24h timelock opened epoch-4 capital calls of $9,407,053 (USDC facility) and $392,947 (USDT facility) ([tx](https://etherscan.io/tx/0x2525894caa650b6a8d331fbb8d021217d51b90a0b5eef6adda1a9e180309382c)).
- **Peg history:** USD3 is USDC-denominated and redeemable from idle reserves; no NAV loss recorded. Since November 22, 2026, redemption at NAV has been unavailable for lack of idle cash; on Curve, USD3 sells at ~0.7% below NAV for $1K and ~1.5% for $100K (see *Liquidity Risk*). During the April 2026 shutdown, redemptions continued against the emergency-withdrawn USDC (~$2.32M redeemed); deposits were blocked.
- **Phase 1 (bootstrapping, historical):** At launch USD3 ran "fully risk-off", with funds only in Aave's USDC market. That phase has ended: ~100% of market supply is now drawn, almost all of it by the protocol-owned origination account.

**Funding:** $5.2M seed round (June 2025) led by **Paradigm**, with participation from Coinbase Ventures, Robot Ventures, Wintermute Ventures, Breed VC, and Bodhi Ventures. Andre Cronje listed among backers.

## Funds Management

USD3 assets are deployed through one MorphoCredit market (loan token `waEthUSDC`, credit-line manager = CreditLine):

| Use of funds | Amount (USDC) | Share of `totalAssets` | Evidence |
|---|---|---|---|
| Idle `waEthUSDC` in MorphoCredit (Aave V3) | ~$0 | ~0% | `waEthUSDC.balanceOf(MorphoCredit)` = 1.17 |
| Protocol-owned origination account (FCC) | ~$109.16M | ~99.1% | `position(marketId,` [`0x3Ff3ff33D20a086834A095ed6ed562c9e189291b`](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b)`)` = 87.528e18 borrow shares |
| Remaining third-party CCL borrowers | ~$1.05M | ~0.9% | residual borrow shares (0.839e18) |

1. **Aave V3 USDC market:** baseline yield on idle capital, and the only onchain redemption liquidity.
2. **Protocol-owned origination account:** a credit line to a 3Jane-controlled Safe, which moves USDC off-chain into FCC facilities. See *Protocol-Owned Origination Account* below.
3. **Legacy CCL credit lines:** unsecured lines to crypto-native borrowers. The program is retired; residual balances are repaying.

**LCC is an inbound funding rail, not a deployment destination.** Its stakers supply new USDC into USD3 when called. Both LCC vaults are now `supplyCapExempt` and registered as ring-fence conduits, so a capital call can deliver capital even when the ordinary supply cap is full. Ordinary deposit headroom is ~$19.80M at the snapshot (`availableDepositLimit()`; $130M cap).

### Protocol-Owned Origination Account

- **Identity and control:** [`0x3Ff3ff33D20a086834A095ed6ed562c9e189291b`](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b) is a Gnosis Safe with threshold 1. Its single owner is 3Jane's 3-of-5 multisig [`0x33333333Bd7045F1A601A1E289D7AB21036fB5EF`](https://etherscan.io/address/0x33333333Bd7045F1A601A1E289D7AB21036fB5EF), so the same signers that govern the protocol also operate the pool's dominant borrower. 3Jane's repository names it the "protocol-owned origination account" ([`AGENTS.md`](https://github.com/3jane-protocol/moneymarket-contracts/blob/main/AGENTS.md)). The account is not listed on 3Jane's [Addresses page](https://docs.3jane.xyz/developers/addresses.md), but the 3Jane app's address constants label it `EREBOR_STAGING_MULTISIG` (`app.3jane.xyz/_next/static/chunks/6233-7ce3afaea7a8fff3.js`, checked November 9, 2026). That makes it the official staging account for the Erebor/FCC funding path rather than an arm's-length borrower.
- **Credit terms:** credit line 100,576,556.50 `waEthUSDC` (~$120.26M), drawn ~91,296,583 `waEthUSDC` (~$109.16M). `borrowerPremium` rate is **0**, so the account pays only the AdaptiveCurveIRM base rate. `repaymentObligation` is empty. Line increases require the 24h timelock. Draws within the line are executed by the multisig-owned Safe with no timelock. `MorphoCredit._isHealthy` compares the line (stored as position collateral) with borrowed assets in `waEthUSDC` units. The global `DEBT_CAP` is 101,479,293.26 `waEthUSDC` against 92,171,876.37 borrowed. The account can therefore draw a further ~9.28M `waEthUSDC` (**~$11.1M**) without any new governance action. Idle cash is ~$0 at the snapshot, so that headroom applies to cash as it arrives: deposits, repayments, and LCC call proceeds.
- **Flow of funds:** borrowed `waEthUSDC` is redeemed through Aave and the USDC is sent to the Safe. Since May 2026, the Safe has forwarded ~$128.31M of USDC to the EOA [`0x3835350170db8e093576fab23d5b934fbbb9a42e`](https://etherscan.io/address/0x3835350170db8e093576fab23d5b934fbbb9a42e). That EOA forwarded it to [`0x755bc7104b98ea061197be76d1e49fa84e3e702f`](https://etherscan.io/address/0x755bc7104b98ea061197be76d1e49fa84e3e702f) (~$11.32M, 16 transfers) and [`0x95ad969cd40be146d46f0ec05439ab9f515c2c7f`](https://etherscan.io/address/0x95ad969cd40be146d46f0ec05439ab9f515c2c7f) (~$104.99M, 14 transfers). Both are EIP-7702-delegated EOAs with no public Etherscan label; the latter has routed >$1.3B of USDC in total. Cash also returns along this path: the November 24 repayment was funded by $6.0M sent from [`0x755bc7104b98ea061197be76d1e49fa84e3e702f`](https://etherscan.io/address/0x755bc7104b98ea061197be76d1e49fa84e3e702f) to the multisig. The Safe's history also contains look-alike zero-value transfers (address-poisoning spam); the figures above count only canonical USDC ([`0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`](https://etherscan.io/address/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)).
- **Interpretation:** this path is consistent with 3Jane's [Erebor flow of funds](https://docs.3jane.xyz/backing/fcc/banking-rail-erebor.md): "Capital deposited into 3Jane is converted from stablecoin to USD and parked in 3Jane's Erebor account", then wired to originators. The identities of the off-ramp EOAs are not public, and the Erebor balance and facility positions cannot be verified onchain.
- **Self-reported reconciliation (3Jane [FCC dashboard](https://app.3jane.xyz/info/pulls/fcc), hourly series, record at 2026-11-30 20:59 UTC, ~66 minutes before the snapshot):** the dashboard's `tvl` (110,199,833.13), `totalDebt` (110,210,835.00), and `retailTotalDebt` (1,046,597.02) match the onchain `totalAssets`, total borrows, and residual CCL debt. Against the ~$109.16M origination-account debt it reports:

  | Self-reported asset | Amount | Share of origination debt |
  |---|---|---|
  | FCC deployed principal (`facilityDeployedPrincipal`) | $103,910,863 | 95.2% |
  | — forward-flow principal | $96,672,905 | 88.6% |
  | — warehouse principal (LendSwift, WTDS, GigFi) | $7,237,958 | 6.6% |
  | Cash at Erebor (`ereborTotal`) | $3,538,469 | 3.2% |
  | **Principal + Erebor cash** | **$107,449,332** | **98.4%** |
  | Accrued interest (forward flow $1,802,109 + warehouse $95,734) | $1,897,842 | 1.7% |
  | **Assets attributable to 3Jane (principal + accrued interest + Erebor cash)** | **$109,347,175** | **100.2%** |
  | *Memo:* dashboard `facilityVerifiedValue` + Erebor (uses warehouse **gross** collateral value of $10,941,685 in place of 3Jane's $7,333,692 warehouse claim) | $112,955,168 | 103.5% |

  3Jane labels the dashboard field `facilityVerifiedValue`, but it is a value computed by 3Jane: amortized cost for forward flows, and the warehouses' gross collateral value (`warehouseReceivablesValue`). The ~$3.61M gap between the two warehouse figures is originator first-loss equity and overcollateralization. It protects 3Jane's claim but is not an asset of the pool, so the attributable coverage is **100.2%**; the 103.5% figure measures gross collateral, not pool assets. Forward-flow carrying values (dated November 24–25) already net ~$2.1M of collections wired on November 27. The Erebor figure is the full bank balance, including cash earmarked for committed purchases. **No independent party has verified these balances.** 3Jane's November 29 update cites a DefiLlama "Proof of Reserves" page ([defillama.com/verified/3jane](https://defillama.com/verified/3jane)) as "independent verification of the loans and bank cash behind USD3." That page refuses automated access, so its method, scope, and data source are not reviewed here (**TODO**).
- **Disclosed counterparties** (dashboard facility tables, as of November 30, 2026; carrying dates November 20–25):

  | Facility | Structure | Amount | Share of deployed | Loans | Remaining term | Tape status |
  |---|---|---|---|---|---|---|
  | **Settle** | Forward flow, back-book purchase, inventory financing | $49.06M | 47.2% | 1,629 | ~126 days avg | 100% current |
  | **Slope** | Forward flow, back-book purchase, trade credit | $47.61M | 45.8% | 1,364 | ~44 days avg | 94.24% current; 1.81% 1–29d, 0.64% 30–59d, 2.74% 60–89d, 0.57% 90+d late; 0 charged off |
  | **LendSwift** | Senior warehouse, consumer installment ($10M limit, 75% advance, 25% originator first-loss) | $6.56M drawn | 6.3% | 21,982 | matures Nov 26, 2027 | collateral value $9.00M |
  | **WTDS** | Senior warehouse, vacation down-payment advances ($20M limit, 80% advance) | $0.47M drawn | 0.5% | 33 | matures Aug 15, 2028 | — |
  | **GigFi** | Senior warehouse, gig-worker advances ($5M limit, 70% advance) | $0.20M drawn | 0.2% | 1,547 | May 2028 | — |

  The forward-flow facilities, 93.0% of deployed capital, are whole-loan purchases with `forwardFlowWeightedLtv = 1`. They carry **no originator first-loss or overcollateralization**, so 3Jane holds the loans' full credit risk. The dashboard's aggregate `avgCreditEnhancementPct` is ~2.8%. The first-loss / overcollateralization structure in 3Jane's docs applies only to the warehouses. Concentration is in two counterparties: Settle ~$49.1M (~45% of USD3 `totalAssets`) and Slope ~$47.6M (~43%). Slope's late buckets have risen since November 9 (60–89 days 2.11% → 2.74%, 90+ days 0.03% → 0.57%); 3Jane reports 1.9% of forward-flow balance 30+ days late across the book. Undrawn warehouse commitments total ~$27.8M (`committedCapital` $35M).
- **Operating decisions recorded by 3Jane:** the markdown module "will not be activated." Non-empty repayment obligations are not posted onchain ([operations runbook](https://github.com/3jane-protocol/moneymarket-contracts/blob/main/docs/operations-runbook.md)). Cycle closing stopped being required on October 8 (`CYCLE_DURATION = type(uint128).max`, so a missed close can no longer freeze the market). As a result, the onchain market carries no delinquency or default state for the origination account. Its face debt plus IRM interest counts in full in USD3 NAV until governance calls `CreditLine.settle()`.

### Accessibility

- **Minting:** Deposit USDC → receive USD3 at the current PPS. Anyone can mint while supply-cap headroom exists (~$19.80M at the snapshot under the $130M cap).
- **Staking:** Stake USD3 → receive sUSD3 (junior tranche). Onchain `lockDuration() = 0` and `cooldownDuration() = 30 days`.
- **Redemption:** USD3 is redeemable for USDC **atomically (T+0) against idle reserves** only. At the snapshot `availableWithdrawLimit()` is ~$1.40, and it has been ~$0 since November 22, 2026. 3Jane now targets a 10–15% buffer ([November 29 update](https://www.3jane.xyz/reports/3jane-liquidity-performance-update)); the DD document targeted ~15%. A **FIFO redemption queue is described as "under development"** and is not live, so redemptions are first-come against whatever cash arrives.
- Redemption is atomic only while idle reserves suffice. Beyond the buffer, redemption depends on the origination account repaying, which means 3Jane recalling USD from Erebor (~$3.54M self-reported) or letting FCC receivables run off. Per the dashboard, forward-flow loans have ~44–126-day average remaining terms; the LendSwift warehouse revolves to May 2027. The IRM can raise the base rate, but the origination account is 3Jane itself, so the rate is not an external repayment incentive. An `isShutdown()` flip blocks deposits, not redemptions: during shutdown `availableWithdrawLimit()` returns all available liquidity and bypasses the ring fence and redemption floors.

### Collateralization

USD3 is fundamentally different from traditional overcollateralized stablecoins:

- **No onchain collateral:** about 99% of `totalAssets` is a claim on 3Jane's own origination account. Its repayment capacity rests on off-chain assets: USD at Erebor and senior positions in fintech-receivable SPVs. None of these assets are visible or enforceable onchain.
- **Off-chain credit enhancement (FCC) — limited to the warehouse:** 3Jane's docs describe originator first-loss equity (LendSwift 25%, 1.33x OC), borrowing-base haircuts, reserves and triggers, and DACA control of collections ([Credit Enhancement & Loss Distribution](https://docs.3jane.xyz/backing/fcc/credit-enhancement-and-loss-distribution.md), [Legal Structuring](https://docs.3jane.xyz/backing/fcc/legal-structuring.md)). Per the dashboard, this structure covers only the warehouses (~$7.24M, mostly LendSwift). The forward-flow purchases (Settle, Slope; ~$96.7M) are true-sale whole loans with no originator first-loss, protected only by underwriting, short duration, and diversification across ~3,000 loans. All of this is self-reported; no facility agreements, SPV entities, or third-party attestations are public (**TODO**).
- **Pool-level loss waterfall:** losses that reach USD3 are absorbed by **sUSD3 (junior) before USD3 (senior)**. The **Insurance Fund** is a CCL-sleeve backstop: 3Jane's [Risks page](https://docs.3jane.xyz/risks.md) lists it as a mitigant for Crypto Credit Lines only, and the FCC loss-order page does not mention it. Order for FCC losses: originator first-loss / OC (off-chain) → sUSD3 → USD3. Order for residual CCL losses: Insurance Fund → sUSD3 → USD3.
- **Insurance Fund:** [`0x4507B5B23340D248457d955a211C8B0634D29935`](https://etherscan.io/address/0x4507B5B23340D248457d955a211C8B0634D29935) holds **868,288.86 waEthUSDC** (~$1.04M). The token is the static-wrapped Aave V3 USDC at [`0xd4fa2d31b7968e448877f69a96de69f5de8cd23e`](https://etherscan.io/address/0xd4fa2d31b7968e448877f69a96de69f5de8cd23e). The balance is unchanged since the initial seed and grows only through Aave yield.
- **Onchain first-loss buffer:** sUSD3 holds 6,285,418.83 USD3 (~$7.50M, 6.8% of `totalAssets`) plus the ~$1.04M fund, ~$8.54M in total. That covers **~7.7%** of the ~$110.21M borrow book. Only sUSD3 applies to FCC losses: ~6.9% of the origination account's debt.
- **Junior-tranche holder concentration:** the Pendle sUSD3 SY [`0x77D2Bc95ab51b75960EC3a01E112460ea7BaFb20`](https://etherscan.io/address/0x77D2Bc95ab51b75960EC3a01E112460ea7BaFb20) holds **40.95%** of sUSD3 and the EOA [`0xBCB76036c703eA46710bC7995A71ED00334f98b0`](https://etherscan.io/address/0xBCB76036c703eA46710bC7995A71ED00334f98b0) **21.67%**; that EOA cut its position from 2,511,156 to 1,204,576 sUSD3 after November 9. sUSD3 shrank from ~7.17M to ~6.29M USD3 over the same period. The 30-day cooldown gives roughly a month's warning of further exits. An exiting sUSD3 holder receives USD3, which itself waits for idle cash.
- **Markdown mechanism inactive:** `MarkdownController` ([`0xF0eaE71092F3c9411A9EAb8F81E7d91D29726214`](https://etherscan.io/address/0xF0eaE71092F3c9411A9EAb8F81E7d91D29726214)) remains wired as `CreditLine.mm()`. However, 3Jane's standing operating decision is not to activate the markdown module and not to post repayment obligations. There is therefore no programmatic write-down path; losses are recognized only when governance calls `CreditLine.settle()`.
- **No liquidation mechanism:** there is no onchain collateral to liquidate. FCC recovery relies on SPV/DACA enforcement against originators. CCL recovery relies on offchain legal enforcement and collection agencies.

### Default Recovery Process

This sequence applies to the residual CCL sleeve (~$1.05M). FCC defaults are handled off-chain: inside the LendSwift warehouse through haircuts, triggers, 25% originator first-loss, and DACA collections; on the Slope and Settle forward flows (whole-loan purchases, no first-loss), directly as 3Jane credit losses on purchased loans, and reach USD3 only through a governance `settle()` on the origination account.

Per-loan recovery sequence applied to a defaulted CCL credit line:

1. Immediate credit score reduction (slashing 3Jane score)
2. Overdue interest reallocation
3. Markdown: protocol marks down delinquent/defaulted positions to reflect recovery rate
4. NPL Auction: non-performing loans sold to registered U.S. collection agencies via Dutch-style auctions
5. Offchain legal recovery via credit bureau reporting and regulatory enforcement

Any residual loss after the per-loan recovery above is then absorbed in the **loss waterfall** (see *Collateralization* above):

1. **Insurance Fund** — 868,288.86 `waEthUSDC` (≈$1.04M USDC, November 30, 2026); first-loss capital for cryptonative credit/fraud losses via preemptive `settle()` (per [3Jane docs](https://docs.3jane.xyz/backing/ccl/credit-slasher/debt-write-off.md)). See *Collateralization* for address details.
2. **sUSD3** (junior tranche) — absorbs losses beyond the fund's capacity
3. **USD3** (senior tranche) — impaired only after junior + Insurance Fund are exhausted

### Provability

- **USD3/sUSD3 share prices** are computed onchain via the ERC-4626 standard
- **Outstanding loans and interest accruals** are tracked onchain in MorphoCredit, but only as face debt plus IRM interest
- **~99% of `totalAssets` is an off-chain claim.** The origination account's ~$109.16M debt is valued onchain at face plus interest. The assets behind it are reported only through 3Jane's self-published [FCC dashboard](https://app.3jane.xyz/info/pulls/fcc): hourly aggregate series, per-facility tables, delinquency tapes, and loan tapes "where a facility publishes it." At the snapshot, the self-reported principal plus Erebor cash covers 98.4% of the debt (see *Protocol-Owned Origination Account*). No third-party attestation has been reviewed; 3Jane cites a DefiLlama "Proof of Reserves" page whose method is not yet verified (**TODO**). With markdown inactive, no repayment obligations posted, and payment cycles disabled, an off-chain impairment does not move USD3 PPS until governance chooses to call `CreditLine.settle()`. 3Jane's runbook describes bundling `settle()` with `USD3.report()`/`sUSD3.report()` privately to avoid front-running, which confirms that loss recognition is a discretionary admin action.
- **Interest without cash:** the origination account pays only the IRM base rate on face debt. Interest accrues as debt rather than being paid in cash: the account has made only three repayments since May (~$7.25M on August 4, ~$7.49M on October 30 reversing the prior day's draw, and ~$6.0M on November 24 to fund redemptions). USD3 profit therefore includes accrued interest owed by 3Jane's own account. 3Jane's `AGENTS.md` notes that base interest "mints tranche fee shares with no cash behind them."
- **Credit assessment is offchain:** CCL underwriting (3CA) and FCC facility selection, eligibility, and haircuts are offchain decisions
- **zkTLS + Reclaim Protocol** provides zero-knowledge proofs of offchain data for CCL borrowers (bank statements, credit scores), verified by **EigenLayer AVS** nodes; this pipeline is now relevant only to the ~$1.05M residual CCL book
- **Offchain data sources:** Plaid (bank data), Credit Karma (credit scores) for CCL; originator servicer reports for FCC
- Total reserves cannot be verified onchain: only the ~$0 idle `waEthUSDC` and the ~$1.04M Insurance Fund are directly verifiable
- **The ABF / FCC sleeve is live and dominant.** The DD document's Asset-Backed Financing sleeve and the public docs' **Fintech Credit Conduits** describe the same channel: warehouse loans, forward-flow purchases, and participations with U.S. fintech lenders, held through "bankruptcy-remote SPVs that insulate the collateral from the originator and from 3Jane's sponsor entity." The sponsor entity is unnamed; see Operational Risk. The channel does not use a `report()` push. It is wired into MorphoCredit as a credit line to the protocol-owned origination account, so its valuation is the account's face debt. That debt was ~$65.8M on September 5, 2026 and is ~$109.16M now. The provability gap is that the onchain NAV cannot reflect the off-chain assets' performance; it changes only through discretionary `settle()` calls.

### Levered Callable Capital (LCC)

LCC is a leveraged capital-commitment primitive whose deployed facilities began their epoch clock on **September 1, 2026** (`epochConfig().startTimestamp = 1788220800`), audited separately from the core money market by Guardian (Aug 3–26, 2026; 0 High/Critical, 20 Medium, 34 Low/Info — see Audits). It lets third parties ("stakers") post margin against a callable obligation to fund USD3 on demand, in exchange for standby fees. Since the September 25, 2026 USD3 upgrade, the deposit leg into USD3 is enabled; the first call opened on November 30, 2026.

**Mechanics (per [3Jane's LCC docs](https://docs.3jane.xyz/levered-callable-capital-lcc/mechanism) and onchain `epochConfig()`/`riskConfig()` reads, November 30, 2026):**

- **Leverage:** stakers post margin at a **7.5% margin ratio** (`marginRatioBps = 750`), i.e. up to **13.33×** standby leverage — a $75,000 margin stake backs up to $1,000,000 of callable standby capital.
- **Epoch structure:** 21-day epochs (`epochLength = 1,814,400s`), each with a 2-day call-decisioning window (`preCallDuration`), a 9-day funding window (`fundingDuration`) once a call is opened, and the remaining time as a 4-day auction window for any missed obligations.
- **Capital calls:** 3Jane (via the `OWNER_ROLE`, held by the 24h TimelockController) can open at most one capital call per epoch, sized up to the total active standby.
- **Default handling:** a staker who misses a funding obligation has their **full margin slashed into an auction pool**; backstop bidders compete in a rising-price Dutch auction (`maxAuctionAwardBps = 10000`, i.e. up to 100% of the missed amount can be awarded), with any unfilled residual absorbed by 3Jane. `slashFeeBps = 0` (no protocol auction fee).
- **Exit:** unstaking requires a 2-epoch delay (`exitDelayEpochs = 2`) and is capped per epoch at 6.67% of the USDC facility (`exitCapBps = 667`, lowered from 2000 on October 27, 2026 — [tx](https://etherscan.io/tx/0xc55899d18e6c34a61268308f9f8c699d381c6566eb14bf3c8d5e6dc270d4a2d3)) and 20% of the USDT facility (`exitCapBps = 2000`). Funded USD3 is additionally locked in a 35-day cooldown vault before it becomes redeemable.
- **Trust model:** the **margin oracle is "fully trusted"** for pricing margin assets into USDC — a per-facility oracle dependency (see External Dependencies). The deployed oracles are feedless ERC-4626 share-rate oracles, so waEthUSDT is priced at USDT = USDC par; 3Jane records this as an accepted risk. 3Jane can also rotate the margin oracle and adjust risk caps. A guardian or owner can `pause()` a facility, only the owner can `unpause()` it, and owner-triggered `shutdown()` is terminal.

**Deployed contracts (Ethereum, verified onchain November 30, 2026):**

| Contract | Address | Role |
|----------|---------|------|
| LCCVaultFactory | [`0x95431c2Fbfe3E0f17a61EF1d7601Eb34aE6cd6ba`](https://etherscan.io/address/0x95431c2Fbfe3E0f17a61EF1d7601Eb34aE6cd6ba) | Deploys/registers official LCCVault facilities; role registry |
| LCCVault — LCC-WAETHUSDC-01 | [`0x8350ba7c69aeADD74b891EFc53F52a0f592aD796`](https://etherscan.io/address/0x8350ba7c69aeADD74b891EFc53F52a0f592aD796) | waEthUSDC-margined facility, $30M protocol commitment cap, $1M per-user cap (raised from $10M on October 20, 2026 — [tx](https://etherscan.io/tx/0xd2746a858b51be86b103f32e1beeb393d0fe50a331a3719eee57c95889eb2470)) |
| LCCVault — LCC-WAETHUSDT-01 | [`0xF4ae98CD6ef156aD87C1f004BBF0cdaB6442042f`](https://etherscan.io/address/0xF4ae98CD6ef156aD87C1f004BBF0cdaB6442042f) | waEthUSDT-margined facility, $5M protocol commitment cap, $1M per-user cap |
| LCC beacon (shared implementation) | [`0xa767a51810644dDc34588cB8392EFd2591350302`](https://etherscan.io/address/0xa767a51810644dDc34588cB8392EFd2591350302) | Owned by the 7-day TimelockController; implementation [`0xf543F3C822b48f833f27e6c41F344012362F1627`](https://etherscan.io/address/0xf543F3C822b48f833f27e6c41F344012362F1627) (unchanged) |
| USD3l — funding cooldown vault | [`0xDF697c55f0D696CA9E3E624cD52d8186C6745904`](https://etherscan.io/address/0xDF697c55f0D696CA9E3E624cD52d8186C6745904) | Holds funded USD3 through the 35-day cooldown before staker claim |
| LCCMarginDepositHelper (v1) | [`0x7C3c37dF5508103Ec0E5eE4B3715f2fB58962c66`](https://etherscan.io/address/0x7C3c37dF5508103Ec0E5eE4B3715f2fB58962c66) | `DEPOSIT_OPERATOR_ROLE` holder; margin deposit entry point |
| LCCMarginDepositHelper (referral version) | [`0x061654840aE779b902D3a4D615De1Ceda4DA01cE`](https://etherscan.io/address/0x061654840aE779b902D3a4D615De1Ceda4DA01cE) | `DEPOSIT_OPERATOR_ROLE` granted October 8, 2026 ([tx](https://etherscan.io/tx/0x18c8fc76d3c994068e1fba2bb2bb9ba512cd158195c2ab1f4248b48ea2e07bdf)); adds an unauthenticated referral event (PR [#139](https://github.com/3jane-protocol/moneymarket-contracts/pull/139)) |
| LCCLeveragedFundHelper | [`0xf50bE32d233d8005b4BD8d3eAA89A3E416d86C0f`](https://etherscan.io/address/0xf50bE32d233d8005b4BD8d3eAA89A3E416d86C0f#code) | Non-upgradeable "promise looping" helper (PR [#140](https://github.com/3jane-protocol/moneymarket-contracts/pull/140)); holds the `USD3l` cooldown bypass since October 30, 2026 |
| Margin oracle — waEthUSDC/USDC | [`0xb6F6BAF2532859e8482A89FF75563426417f70fa`](https://etherscan.io/address/0xb6F6BAF2532859e8482A89FF75563426417f70fa) | Fully-trusted price feed for the USDC facility |
| Margin oracle — waEthUSDT/USDC | [`0x6e93B9C9a09aD1Fc1Dd5316b525BFFE1ec3a8b91`](https://etherscan.io/address/0x6e93B9C9a09aD1Fc1Dd5316b525BFFE1ec3a8b91) | Fully-trusted price feed for the USDT facility |

**Current state (onchain, snapshot block):** both facilities are in epoch 4 with the **first capital call open** (`calledEpochs() = [4]`, [tx](https://etherscan.io/tx/0x2525894caa650b6a8d331fbb8d021217d51b90a0b5eef6adda1a9e180309382c)). The calls total **$9.80M**: $9,407,053 against ~$20.10M of USDC-facility commitment and $392,947 against ~$0.84M of USDT-facility commitment. `fundedAmount` is 0 at the snapshot. Per `phaseEndsAt`, the pre-call phase ends December 2, funding closes December 11, and the shortfall-auction window closes December 15, 2026 (00:00 UTC). Posted active margin is **1,266,852.87 waEthUSDC (~$1.51M)** and **53,294.55 waEthUSDT**. A further $300K of USDT-facility commitment was bounced by governance on November 29 ([tx](https://etherscan.io/tx/0xaf84a2eefdb5fa98dadf195857971b3e5d31c4f02d9da92b1c8baf89726137bc)). On September 28, 2026, governance used the newly granted `BOUNCER_ROLE` to bounce ~$500K of commitment from staker [`0x66C0d9152209B51977047b9DC3b0B5bf2339b67C`](https://etherscan.io/address/0x66C0d9152209B51977047b9DC3b0B5bf2339b67C) ([tx](https://etherscan.io/tx/0x63db2e600b18e780a7d3ffc5b59e9e56db6cb711d90962e12a259003e8ba4896)).

`LCCLeveragedFundHelper` lets a funder finance a capital call with Morpho debt against the delivered `USD3l`, and unwind under a helper-enforced cooldown. A Morpho USD3l/USDC 86% market ([`0xed3aa18a…7437d`](https://app.morpho.org/ethereum/market/0xed3aa18ac0d78ccc436b17927f22cdb8f6bdee7d4bb7f0d1260d9a64357a437d)) exists but has no supply or borrow at November 30, 2026 (Morpho API), so this path is deployed but unused. If a market appears, it adds a further leverage layer on any LCC-funded USD3.

The LCC funding path is **operational**. USD3 implementation [`0xd1f1c3f485063712873285bf4ef25ab068f13893`](https://etherscan.io/address/0xd1f1c3f485063712873285bf4ef25ab068f13893#code) (verified, upgraded September 25, 2026) exposes `supplyCapExempt`, `ringFenceConduit`, `ringFencedLiquidity`, and `releaseRingFence`. Both LCC vaults return `true` for `supplyCapExempt` and `ringFenceConduit`, and `ringFencedLiquidity() = 0` before any call funding arrives. A capital call can therefore mint USD3 above the ordinary $115M supply cap. Only a zero supply cap blocks exempt deposits.

**What LCC changes for an ordinary USD3/sUSD3 holder:** LCC is a parallel capital-raising rail. Staker margin sits in the LCC vault contracts, separate from USD3. `LCCVault._deliverWrapped()` deposits received USDC through USD3's `deposit()` and sends the resulting fungible USD3 shares to the `USD3l` cooldown vault. Conduit deposits increase `ringFencedLiquidity`, which is **subtracted from every holder's withdrawal capacity** until management (the 24h timelock) calls `releaseRingFence()`. Per 3Jane's `AGENTS.md`, the ring fence "reserves *pool cash* for the off-chain asset purchases an LCC capital call funds", i.e. it earmarks the new cash for the origination account. Release is an "owner-discipline duty," and "a stale reservation haircuts every unrelated depositor's withdrawal capacity." LCC calls therefore scale the FCC book directly and can temporarily reduce redeemable liquidity for existing holders.

**The open call and redemptions:** 3Jane's November 29 update says new loan purchases "can also be funded through LCC capital calls rather than from collections." Funded call proceeds increase `ringFencedLiquidity`, which `availableWithdrawLimit()` subtracts until management calls `releaseRingFence()`. Unless governance releases the fence, the $9.80M call adds cash for the origination account's purchases, not redemption capacity for existing holders.

**Unfilled-residual mechanics, confirmed from source:** cross-checking `LCCVault.sol` against the Guardian-audited commit and the live Etherscan-verified beacon implementation (`0xf543f3c822b48f833f27e6c41f344012362f1627`) confirms the "3Jane absorbs any unfilled residual" language has no code path into InsuranceFund, MorphoCredit, CreditLine, or USD3 beyond ordinary deposits. If a capital call goes fully unfilled, USD3 simply never receives that portion of the intended funding — a missed capital raise for 3Jane, not a liability transferred to USD3/sUSD3/the Insurance Fund. Slashed staker margin is split between treasury and the defaulting staker per the auction's fill outcome; existing USD3/sUSD3 holders do not inherit the funding shortfall either way.

## Liquidity Risk

- **Primary exit:** Redeem USD3 for USDC from idle reserves in the Aave V3 pool
- **Throttling:** No live redemption queue; a FIFO queue is "under development" (per DD doc). Refilling the idle buffer beyond third-party CCL repayments requires 3Jane to repay its own origination account from off-chain FCC assets.
- **Utilization risk:** If a high percentage of deposited USDC is lent out, idle reserves shrink and redemptions are delayed. At the snapshot utilization is ~100% and redemption capacity is ~$0. The origination account still has ~$11.1M of undrawn headroom, so it can absorb incoming cash before redeemers do, with no governance action.
- **November 2026 liquidity crunch (onchain):** idle `waEthUSDC` was ~11.7M (~$14.0M) on November 20, ~10.3M on November 21, and ~0 from midday November 22 onward (daily samples). Net withdrawals were ~$20M over November 20–24, and no Morpho liquidations on the USD3 or PT-USD3 markets occurred. The only new redemption cash since then was the ~$6.0M repayment on November 24, which was redeemed the same day.
- **3Jane's November 29 disclosure (self-reported, [source](https://www.3jane.xyz/reports/3jane-liquidity-performance-update)):** "approximately $20M of redemptions, about 15% of TVL" since November 20, "roughly $14M … from the buffer and $6M from loan repayments sent onchain on November 24." The update lists $3.6M at Erebor "not earmarked for purchases," and states that 36% of forward-flow principal is due within 30 days. Its four-week schedule:

  | Week of | Collections | Set aside for committed purchases | Sent onchain to USD3 |
  |---|---|---|---|
  | November 30 | $8.07M | $7.00M | $4.63M (includes $3.56M already at Erebor) |
  | December 7 | $9.34M | $5.00M | $4.34M |
  | December 14 | $11.14M | $5.00M | $6.14M |
  | December 21 | $6.38M | $4.00M | $2.38M |
  | **Total** | **$34.93M** | **$21.00M** | **$17.49M** |

  The schedule gives committed loan purchases priority over the redemption buffer: up to $21M of collections goes to new purchases while redemptions wait for the remaining ≥$17.49M. The stated policy is that "when redemptions exceed deposits, collections not committed to new purchases go to the buffer," and "the buffer may sit below its target until collections restore it." None of these amounts is verifiable onchain until it arrives (**TODO:** track weekly against MorphoCredit idle).
- **Current utilization:** ~$110.21M borrowed out of ~$110.21M market supply (~100%). Idle reserves have repeatedly spiked after a cap raise and then been drawn by the origination account: ~$29.6–30.4M on September 29–30 → ~$12.2M on October 1; ~$25.2M on October 27–28 → ~$11M within days; ~$14.0M on November 14–20 → ~$0 after the November 20–24 redemptions. `isShutdown()` is `false`.
- **Duration mismatch:** self-reported forward-flow assets (93% of FCC) have ~44-day (Slope) and ~126-day (Settle) average remaining terms, with a ~2-month weighted-average life per 3Jane; the LendSwift warehouse revolves to May 26, 2027, with final maturity November 26, 2027. 3Jane's [Liquidity page](https://docs.3jane.xyz/usd3-susd3/liquidity.md) acknowledges that credit assets are "longer-dated than instant redemption" and lists committed liquidity facilities as roadmap only.
- **Stress event (April 19 – May 1, 2026):** during the strategy shutdown, Yearn TokenizedStrategy blocked deposits and minting, but redemptions stayed open against ~$2.6–3.8M of emergency-withdrawn USDC; ~$2.32M was redeemed across 82 withdrawals. DeFiLlama's idle series dropped to ~$120K–$273K only because it tracks MorphoCredit's `waEthUSDC`, not USD3's raw USDC. Reopening deposits and redeploying funds required a contract upgrade (`restartStrategy()` reinitializer). The current implementation has no such function, so reversing a future shutdown would again need an upgrade behind the 7-day timelock. That delay applies to deposits and redeployment, not to redemptions.
- **Compression event (late July – early August 2026), no shutdown:** idle `waEthUSDC` fell from ~$9.62M to ~$2.89M onchain (DeFiLlama's series bottomed near $3.5M) over roughly three days before recovering to ~$9.16M by August 5. `isShutdown()` stayed `false` throughout. The compression came from origination-account draws and a later $7.25M repayment, showing that the idle buffer can fall well under $5M in normal operation at 3Jane's discretion.
- **DEX liquidity:** the Curve frxUSD/USD3 pool [`0x7ba89bc658c07569cfa6d7947adaa80181a24568`](https://etherscan.io/address/0x7ba89bc658c07569cfa6d7947adaa80181a24568) holds ~1,119,089 USD3 against ~215,335 frxUSD at the snapshot (it held ~243,882 USD3 on November 9), so it is heavily skewed toward sellers. `get_dy` quotes: selling 1,000 USD3 yields ~1.1851 frxUSD per USD3 (~0.7% below NAV), and selling 100,000 USD3 yields ~1.1759 (~1.5% below NAV). Pendle's PT-USD3-17DEC2026 market ([`0x4a5067c3ff1abb7449244025b0e37feaf77d8e3e`](https://etherscan.io/address/0x4a5067c3ff1abb7449244025b0e37feaf77d8e3e), ~$5.7M liquidity) prices PT at ~$0.987, a ~14.5% implied APY against ~7.3% underlying (Pendle API, November 30). The Uniswap V3 USD3/USDC pool [`0x8E12388Ea7366Aa87445d747F83B810aD538a981`](https://etherscan.io/address/0x8E12388Ea7366Aa87445d747F83B810aD538a981) holds dust. Secondary liquidity is the only immediate exit while idle is ~$0, and it is shallow relative to ~$110M of USD3.
- **Leverage built on USD3 (secondary markets):** most USD3 supply sits in wrappers used for leveraged yield (onchain at the snapshot block):
  - **Holders:** Pendle SY [`0xeA3BC608F32847B97965C5e1648BDFCd4C2C40d0`](https://etherscan.io/address/0xeA3BC608F32847B97965C5e1648BDFCd4C2C40d0) holds 60.44M USD3 (**65.4%** of supply). Morpho Blue holds 12.63M USD3 (**13.7%**) as collateral and 46.74M of 70.02M PT-USD3-17DEC2026 (**66.8%**). PT-USD3 matures **December 17, 2026** (`expiry()` = 1797465600). At maturity PT holders receive USD3 through the SY rather than USDC, so maturing loops that want USDC add to the redemption queue for idle cash.
  - **Borrowing:** five funded Morpho markets lend **~$47.7M** of stablecoins against these claims, ~43% of USD3 `totalAssets`: [USD3 / USDC 91.5% LLTV](https://app.morpho.org/ethereum/market/0xe3df58f9d3011b7481ff36b939fa5f8da642f34ea5792d25d3958dbf1efa26d7) $12.82M; [USD3 / USDT 91.5%](https://app.morpho.org/ethereum/market/0xd10718e2454aab539f7b128f46fd4248347bf3da0b360f5e5496709b29d3a4b3) $0.39M; [PT-USD3 / USDC 86%](https://app.morpho.org/ethereum/market/0xecabc12c73a97c766d0c6aeb4c15c635630d78158b2ac8370455a09efcc50837) $11.55M; [PT-USD3 / USDC 86%](https://app.morpho.org/ethereum/market/0xf8c5aa31ea6b2a068a9eddb46dd110cae57bf0f12be9583a3f9a818effecba89) $10.63M; [PT-USD3 / USDT 91.5%](https://app.morpho.org/ethereum/market/0x37a584c981f6f59f7532ae5565732ee54647773d425978eb94d4cd29c21ff53b) $12.32M (82% supplied by a "Flowdesk Confidential High Yield USDT" vault adapter, [`0x31313494dE579734fDe0b9b6ce7006a92B093C3C`](https://etherscan.io/address/0x31313494dE579734fDe0b9b6ce7006a92B093C3C)). Utilization in these markets is 79–91%.
  - **Example loop:** one transaction turned 750K USDC of equity into ~6.72M of USD3/PT positions via a flash loan, repaid by Morpho borrows ([tx](https://etherscan.io/tx/0xb0d4f67fc6a3972925ac7138b6f9189a089f7c0c0e91b4a6082137101d0c9355)). The two largest borrowers in the larger PT/USDC market on November 9 (~$9.13M combined debt) exchanged USDC directly ([tx](https://etherscan.io/tx/0x470fba59b4bad456737845aa2f29d2c027ac621266f9d7faf39705defdb20d34), [tx](https://etherscan.io/tx/0x40c68cb0045f164c6243c454c741b45006828602ec4064e39b15e96f8421e369)). Their ownership and any 3Jane affiliation are unknown.
  - **Mechanical link to USD3 liquidity:** the USD3 market's oracle ([`0x68b4c2B2b2e245AB54a3bD55DfD5A9d84f029C06`](https://etherscan.io/address/0x68b4c2B2b2e245AB54a3bD55DfD5A9d84f029C06), `BASE_VAULT` = USD3) prices collateral at USD3's ERC-4626 rate (1.193249), not at the Curve discount. So the redemption freeze has not by itself triggered liquidations. Recomputed from every `Borrow`-event borrower at the snapshot (batched `position` reads), $0.21M of the USD3/USDC market's debt has a health factor below 1.01 and **$10.15M below 1.05**. Across the three PT markets, $0.99M is below 1.01 and $10.99M below 1.05. A `CreditLine.settle()` write-down does not move the USD3 price by itself. Until `USD3.report()` runs, `_pendingLoss()` halts USD3 withdrawals and the stored `totalAssets` (and hence the oracle) are unchanged. `report()` then burns locked-profit shares (~34,493 USD3, ~$41K) and sUSD3's USD3 (6.29M USD3, ~$7.50M) at the pre-report PPS before any senior loss (`USD3._postReportHook`). Senior PPS falls only for the part of a recognized loss above that ~$7.54M. Starting the cascade takes a ~1.0% senior PPS drop (largest USD3-market borrower, HF 1.0100; ~$1.03M on ~$102.7M of senior value), and reaching all USD3-market debt below HF 1.05 takes ~4.8% (~$4.9M). The trigger is therefore a recognized loss of roughly **$8.6M** (~7.9% of the origination account's debt), rising to ~$12.4M for the HF<1.05 cohort. Liquidators who seize USD3 can only redeem it against idle cash, which is ~$0 today; they would have to sell into Curve or hold. An unwind of the leveraged carry (borrow APY above USD3 yield, PT maturity, or lower JANE incentives) adds to redemption demand without any loss event.
  - **Yearn exposure:** Yearn OG USDC vaults supply ~$3.57M to these markets: [`0xF9bdDd4A9b3A45f980e11fDDE96e16364dDBEc49`](https://etherscan.io/address/0xF9bdDd4A9b3A45f980e11fDDE96e16364dDBEc49) $2.02M, and the Morpho adapter [`0xBA77D947E23710a397Dd777A47254E1c2bd612C1`](https://etherscan.io/address/0xBA77D947E23710a397Dd777A47254E1c2bd612C1) of Yearn OG USDC vault [`0xB885F6d448dA7E2C642Ec31190B629E40E87B069`](https://etherscan.io/address/0xB885F6d448dA7E2C642Ec31190B629E40E87B069) $1.55M (USD3/USDC and the larger PT/USDC market). Because the USD3 oracle tracks a NAV that recognizes losses only on settlement, and liquidated USD3 cannot currently be redeemed, those lenders carry gap and exit risk.
  - The largest USDC lender is the "3Jane Ecosystem Vault" (Clearstar, [`0xe05faDf242331808f504661BEA65972594869826`](https://etherscan.io/address/0xe05faDf242331808f504661BEA65972594869826)), with ~$7.74M across the three USDC markets through adapter [`0xB26E1c6E89fA002A0751d84C0e99D66657654186`](https://etherscan.io/address/0xB26E1c6E89fA002A0751d84C0e99D66657654186) (~$16.25M on November 9). Whether its deposits originate from 3Jane is not established (**TODO**).
- **sUSD3 exit:** 30-day cooldown (`cooldownDuration() = 2,592,000`); onchain `lockDuration() = 0`.
- **LCC cooldown and ring fence:** any USD3 minted from an LCC capital call is held in the `USD3l` cooldown vault for **35 days** before the funding staker can claim it. The cash it brings in is ring-fenced (`ringFencedLiquidity`) and excluded from every holder's `availableWithdrawLimit` until management releases it, so a call adds deposits without adding redeemable liquidity for existing holders. `ringFencedLiquidity() = 0` at the snapshot; the first call ($9.80M) is open and unfunded, with funding due by December 11, 2026.

## Centralization & Control Risks

### Governance

**Ownership structure:**

All core contracts use a **two-tier TimelockController system** (verified onchain November 30, 2026; role holders enumerated from all `RoleGranted`/`RoleRevoked` events):

- **TimelockController (7d, upgrades):** [`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`](https://etherscan.io/address/0x3D3C41419Ab401cd25055E8f9421D7D96d887885) — 7-day minimum delay (`getMinDelay() = 604800`). Owns all five ProxyAdmins (USD3, sUSD3, MorphoCredit, ProtocolConfig, AdaptiveCurveIRM). Controls implementation upgrades only. Self-administered.
- **TimelockController (24h, config):** [`0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2`](https://etherscan.io/address/0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2) — 24h minimum delay (`getMinDelay() = 86400`). Remains `owner()` of MorphoCredit (proxy), ProtocolConfig (proxy), CreditLine, and MarkdownController. Controls configuration changes. Self-administered.
- **Proposer and Canceller (both timelocks):** only the 3-of-5 Gnosis Safe [`0x33333333bd7045f1a601a1e289d7ab21036fb5ef`](https://etherscan.io/address/0x33333333bd7045f1a601a1e289d7ab21036fb5ef).
- **Executor (both timelocks):** the same Safe plus one EOA per timelock (the same current signer on both; the 7-day-timelock rotation from the signer replaced on October 30 executed on November 28). An executor can only trigger operations the Safe has already scheduled and that have cleared the delay, so these EOAs control timing, not content.
- **Safe signers:** 5 EOAs, anonymous (not publicly labeled). Threshold is 3. One signer was replaced on October 30, 2026 ([add](https://etherscan.io/tx/0xbb8896a6aaff1a3a8acb20bc00a8c40352ab648916e33c43e74d3c158152890a), [remove](https://etherscan.io/tx/0x1635719858b48d0713a298867bad22b4ceed29ed7ae5ef4d265f15998730fb73)); the new signer is a low-activity EOA with no public attribution.
- **Overlap with the origination account:** the same Safe is the sole owner of the 1-of-1 origination-account Safe [`0x3Ff3ff33D20a086834A095ed6ed562c9e189291b`](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b). Governance and the pool's dominant borrower are controlled by the same three-of-five signers.

**Contracts are upgradeable** — MorphoCredit, USD3, sUSD3, ProtocolConfig, and AdaptiveCurveIRM use TransparentUpgradeableProxy patterns. Each proxy has a dedicated ProxyAdmin whose `owner()` is the **7-day TimelockController** (`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`). The 3-of-5 multisig can upgrade contract logic after a **7-day** timelock delay. CreditLine and Helper are standalone (non-proxy) contracts.

**Implementation upgrade history:** USD3 and sUSD3 were upgraded to v1.1.4 between May and June 2026. They were upgraded again on September 25, 2026 via the 7-day timelock ([tx](https://etherscan.io/tx/0xfe5683b394e9ee06378f87a6df75fd668c1193f14d2af752d7facf19f67b8472)) to implementations carrying the v1.2 `supplyCapExempt` / ring-fence integration (3Jane release [v1.2.0](https://github.com/3jane-protocol/moneymarket-contracts/releases/tag/v1.2.0), September 15, 2026). Current implementations, both Etherscan-verified: USD3 → [`0xd1f1c3f485063712873285bf4ef25ab068f13893`](https://etherscan.io/address/0xd1f1c3f485063712873285bf4ef25ab068f13893#code), sUSD3 → [`0x6093d95f6c102163d19f5681e7d84997060bbaed`](https://etherscan.io/address/0x6093d95f6c102163d19f5681e7d84997060bbaed#code). MorphoCredit ([`0xb326c390a607b4317a1d205dff4afb1a42ca7157`](https://etherscan.io/address/0xb326c390a607b4317a1d205dff4afb1a42ca7157#code)), ProtocolConfig ([`0x64bc68ea388e42c73747668122eee3a5bfb70b98`](https://etherscan.io/address/0x64bc68ea388e42c73747668122eee3a5bfb70b98#code)), and AdaptiveCurveIRM ([`0xdced1a6264a598d3fc07a4b502d1e06a0d210627`](https://etherscan.io/address/0xdced1a6264a598d3fc07a4b502d1e06a0d210627)) implementations are unchanged since September 5. USD3 `management()` is the 24h timelock, and `keeper()` is the KeeperRelayer [`0xc22158100B823e1Ef612fBA265941efE9E7d7975`](https://etherscan.io/address/0xc22158100B823e1Ef612fBA265941efE9E7d7975).

**EmergencyController v2 — deployed Feb 25, 2026** at [`0x84b31b84917485e221305edf590b8e3660d2e051`](https://etherscan.io/address/0x84b31b84917485e221305edf590b8e3660d2e051) (verified onchain as the active `ProtocolConfig.emergencyAdmin` and `CreditLine.ozd`). Migrated from `Ownable` to `AccessControlEnumerable` per PR [#109](https://github.com/3jane-protocol/moneymarket-contracts/pull/109), introducing role separation:

- `OWNER_ROLE` (count 1): the 3-of-5 multisig [`0x33333333Bd7045F1A601A1E289D7AB21036fB5EF`](https://etherscan.io/address/0x33333333Bd7045F1A601A1E289D7AB21036fB5EF)
- `EMERGENCY_AUTHORIZED_ROLE` (count 2): the multisig + an EOA [`0x48c59b01af01515e69460b6b5b55e557e914941d`](https://etherscan.io/address/0x48c59b01af01515e69460b6b5b55e557e914941d) — per PR #111 description, this is the **Hypernative monitoring/automation address**. (Identity inferred from PR text "Hypernative + multisig"; not labeled on Etherscan.)
- Capabilities: pause protocol, set debt cap to 0, stop USD3 deployments to MorphoCredit, stop new deposits, revoke individual borrower credit lines. Emergency actions bypass the 24h timelock (binary stop controls only).

**OperationalController (PR [#111](https://github.com/3jane-protocol/moneymarket-contracts/pull/111), merged Apr 29, 2026, included in v1.1.4 release June 5, 2026 — NOT yet wired in onchain):** designed to introduce an additional `OPERATOR_ROLE` for routine credit operations (`setCreditLines`, `closeCycleAndPostObligations`, `addObligationsToLatestCycle`, `settle`) so frequent ops can run via a smaller operational multisig while emergency actions remain on Hypernative + main multisig. As of November 30, 2026, `ProtocolConfig.emergencyAdmin` and `CreditLine.ozd` still resolve to the v2 EmergencyController above — i.e. the role split is **code-complete but not yet executed onchain**.

**Privileged roles (from Veridise audit trust model):**

- `ProtocolConfig.owner` (= 24h TimelockController, behind 3/5 Safe): pauses protocol, sets bounds on grace/delinquency periods, loan sizes, tranche ratios, interest rate configurations, and rotates `emergencyAdmin`.
- `CreditLine.owner` (= 24h TimelockController) and `CreditLine.ozd` (= EmergencyController v2): `CreditLine` lets either set credit lines, post obligations, and call `settle()`. However, EmergencyController v2's verified ABI forwards only `emergencyRevokeCreditLine` and `setConfig`, so credit-line increases, obligation posting, and settlement run through the 24h timelock in practice. The pending OperationalController is the planned split for routine operations. All origination-account line changes since September were executed by the 24h timelock.
- **Global caps are not binding on governance:** `MAX_CREDIT_LINE` (850,911.12) is lifted and restored inside the same timelock batch whenever the origination account's line is raised. The effective constraint on that account is therefore the 24h delay, not the configured cap.

**Auditor (Veridise) recommendation status:** The original recommendation to split `ProtocolConfig.owner`/`CreditLine.ozd` into separate keys with different delays for emergency vs configuration actions has been **substantially addressed**: the two-tier timelock system (7d for upgrades, 24h for config) directly implements different delays by action type, and the EmergencyController v2 + Hypernative integration handles emergency role separation. The final OperationalController split (PR #111, v1.1.4) is **code-complete but not yet executed onchain**, unchanged as of November 30, 2026.

**LCC governance (verified onchain November 30, 2026):** the `LCCVaultFactory` largely reuses the existing trust model but adds one new privileged key:

- `OWNER_ROLE` (count 1): the 24h TimelockController — parameter/risk-cap changes, same governance path as the rest of the protocol.
- `GUARDIAN_ROLE` (count 2): the 3-of-5 multisig + the Hypernative EOA [`0x48c59b01Af01515E69460B6B5b55E557E914941d`](https://etherscan.io/address/0x48c59b01Af01515E69460B6B5b55E557E914941d) — pause-only, same holders as `EMERGENCY_AUTHORIZED_ROLE` on EmergencyController v2.
- `DEPOSIT_OPERATOR_ROLE` (count 2): the original `LCCMarginDepositHelper` and the referral-version helper [`0x061654840aE779b902D3a4D615De1Ceda4DA01cE`](https://etherscan.io/address/0x061654840aE779b902D3a4D615De1Ceda4DA01cE). Both are self-only margin-deposit entry points.
- `LISTER_ROLE` (count 1): a single EOA, [`0x485828f6373c5FB1aA1DD8A58D6A6E7803fC5b15`](https://etherscan.io/address/0x485828f6373c5FB1aA1DD8A58D6A6E7803fC5b15) — **held directly by an EOA, not gated by the multisig or a timelock**. It can set and clear per-depositor caps, controlling who may enter/top up and at what size; only `OWNER_ROLE` can create vaults. It cannot move deposited margin.
- `BOUNCER_ROLE` (count 1): the 24h TimelockController, granted September 26, 2026 ([tx](https://etherscan.io/tx/0xc80c6a7835b2bff2395acde862c0cb575d863c30721752e5d2929b1dde4ea3de)). It can reduce a staker's active commitment and return the paired margin, bypassing ordinary exit timing and caps. It was used once, on September 28, 2026 (~$500K).
- The beacon controlling both vaults' shared implementation ([`0xa767a51810644dDc34588cB8392EFd2591350302`](https://etherscan.io/address/0xa767a51810644dDc34588cB8392EFd2591350302)) is owned by the same 7-day TimelockController as the core proxies — upgrade risk is symmetric with the rest of the protocol.
- Each vault's `assetConfig().treasury` is the 3-of-5 multisig directly (not a separate treasury contract) — auction fees and treasury-allocated surplus accrue to the multisig.

### Critical Permission Paths and Weakest Link

Material loss here means loss of the USDC deposited into USD3, held as idle `waEthUSDC` in MorphoCredit or lent out of it. The inventory covers USD3, sUSD3, MorphoCredit, CreditLine, ProtocolConfig, MarkdownController, the five ProxyAdmins, both timelocks, EmergencyController v2, KeeperRelayer, the origination Safe, and the Safes behind them. Read at the snapshot block. Neither Safe has modules or a guard (`getModulesPaginated` empty; guard slot zero), so the effective threshold is the 3-of-5 multisig everywhere.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Draw USDC within the existing credit line: `MorphoCredit.borrow` (via Helper) on behalf of the origination account, sent off-chain | Origination Safe [`0x3Ff3ff33D20a086834A095ed6ed562c9e189291b`](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b) (threshold 1; sole owner = 3/5 multisig [`0x33333333Bd7045F1A601A1E289D7AB21036fB5EF`](https://etherscan.io/address/0x33333333Bd7045F1A601A1E289D7AB21036fB5EF)) | 3/5 signatures; **no timelock**; capped by the credit line (100.58M `waEthUSDC`) and `DEBT_CAP` (101.48M `waEthUSDC`) | ~9.28M `waEthUSDC` (**~$11.1M**) of undrawn headroom, applied to any cash that reaches MorphoCredit (idle is ~$0 at the snapshot). The ~$109.16M already drawn left the chain the same way |
| Raise any borrower's credit line, `DEBT_CAP`, or `MAX_CREDIT_LINE`: `CreditLine.setCreditLines`, `ProtocolConfig.setConfig` | CreditLine / ProtocolConfig `owner` = 24h timelock [`0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2`](https://etherscan.io/address/0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2); proposer/canceller = 3/5 multisig | 3/5 + 24h delay; global caps are lifted and restored inside the same batch, so they do not bind governance | All idle USDC (~$0 at the snapshot) and all future deposits |
| Recognize a loss / write down NAV: `CreditLine.settle` → `MorphoCredit.settleAccount` | CreditLine `owner` = 24h timelock. `ozd` = EmergencyController v2, which exposes no `settle` forwarder | 3/5 + 24h | Any amount up to a borrower's debt (origination account: ~$109.16M), sUSD3 first |
| Redirect or raise fees: USD3 `setPerformanceFee` / `setPerformanceFeeRecipient` (TokenizedStrategy; fee ≤ 50%); `ProtocolConfig.TRANCHE_SHARE_VARIANT` applied by `syncTrancheShare`; `MorphoCredit.setFee` | USD3/sUSD3 `management` and MorphoCredit/ProtocolConfig `owner` = 24h timelock | 3/5 + 24h | Future yield, not principal |
| Upgrade logic: USD3, sUSD3, MorphoCredit, ProtocolConfig, AdaptiveCurveIRM | 5 ProxyAdmins owned by 7-day timelock [`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`](https://etherscan.io/address/0x3D3C41419Ab401cd25055E8f9421D7D96d887885); proposer/canceller = 3/5 multisig | 3/5 + 7 days | All deposits (~$110.20M) |
| Off-chain custody of drawn funds: Erebor account and FCC SPV positions | 3Jane off-chain signatories (**TODO:** account mandates and authorized signers not disclosed) | Not verifiable onchain | ~$107.45M self-reported principal + cash |

**Recorded, not material (pause-only or bounded):**
- **EmergencyController v2** [`0x84b31b84917485e221305edf590b8e3660d2e051`](https://etherscan.io/address/0x84b31b84917485e221305edf590b8e3660d2e051) (multisig + Hypernative EOA [`0x48c59b01Af01515E69460B6B5b55E557E914941d`](https://etherscan.io/address/0x48c59b01Af01515E69460B6B5b55E557E914941d), no delay). `ProtocolConfig.setEmergencyConfig` only accepts `IS_PAUSED = 1` and `DEBT_CAP` / `MAX_ON_CREDIT` / `USD3_SUPPLY_CAP = 0`; any other key reverts. `emergencyRevokeCreditLine` only removes a line and cannot move funds.
- **KeeperRelayer** [`0xc22158100B823e1Ef612fBA265941efE9E7d7975`](https://etherscan.io/address/0xc22158100B823e1Ef612fBA265941efE9E7d7975), the USD3 keeper. Its authorized keepers (from `KeeperSet` events and `keepers()`) are the multisig and one EOA, the LCC `LISTER_ROLE` EOA. They can only call `report()`, `tend()`, and `syncTrancheShare()`. These realize the onchain NAV under health checks and apply the ProtocolConfig tranche share; they cannot inject a value or move funds.
- **Timelock `EXECUTOR_ROLE` EOAs** (one signer-linked EOA per timelock, unnamed here) can only execute operations already scheduled by the 3/5 multisig after the delay. They cannot propose or alter calldata.
- **LCC** `LISTER_ROLE` EOA and `BOUNCER_ROLE` (24h timelock) act on LCC staker margin, not USD3 deposits.

**Weakest credible path to material loss:** the 3-of-5 multisig, acting through the 1-of-1 origination Safe, can borrow the remaining ~9.28M `waEthUSDC` (~$11.1M) of credit-line headroom out of MorphoCredit and send it off-chain **with no timelock**. Idle cash is ~$0 at the snapshot, so the path currently applies to cash as it arrives, ahead of redeemers. It has repeatedly been used to take idle cash down after each cap raise. Only the 3/5 signature threshold stands in the way, and once off-chain the funds are protected only by 3Jane's undisclosed banking controls. Every larger path (more headroom, write-downs, upgrades) needs the same multisig plus the 24h or 7-day timelock, which are publicly visible in advance. No EOA or sub-3-signer holder can move deposits or set loss-causing parameters, so the critical gate is not triggered.

### Programmability

- **Onchain:** Interest accruals, share price computation (ERC-4626), and loan state tracking are programmatic. Markdown decay exists in code but is deliberately not activated.
- **Offchain (critical):** FCC facility selection, off-ramping, wires, collections, and valuation run through 3Jane's Erebor account and SPVs. CCL underwriting (3CA), credit-line sizing, and settlement are admin actions.
- **Custodial deployment:** ~99% of `totalAssets` is drawn by a Safe controlled by the governance multisig and moved off-chain (the permission path is scored under Governance; the off-chain operation of those funds is scored here).
- **PPS (price per share):** computed onchain via ERC-4626, but it reflects the origination account's face debt plus IRM interest. Losses on the off-chain assets reach PPS only when governance calls `CreditLine.settle()`, which in effect makes NAV admin-attested for the dominant asset.

### External Dependencies

| Dependency | Criticality | Notes |
|-----------|-------------|-------|
| **Aave V3** | Critical | Base yield on idle USDC (held as `waEthUSDC` static-wrapped Aave aToken). Well-audited, blue-chip dependency |
| **Morpho Blue** (forked) | Critical | Core lending logic. Modifications (credit, tranches, markdown) are the novel risk surface |
| **Yearn V3 TokenizedStrategy** | Critical | USD3 is a Yearn V3 tokenized strategy proxy (TokenizedStrategy 3.0.4). Shutdown is one-way in TokenizedStrategy: it blocks deposits/mints while withdrawals continue. Reopening deposits required a `restartStrategy()` reinitializer in April 2026 (PR #112); the current implementation has none |
| **FCC originators / SPVs** (Settle, Slope, LendSwift, WTDS, GigFi) | Critical | ~99% of `totalAssets` relies on off-chain originator performance and servicing. Settle (~$49.1M, ~45% of `totalAssets`) and Slope (~$47.6M, ~43%) dominate. Forward flows (93% of FCC) are whole-loan purchases with no originator first-loss or OC; only the warehouses have first-loss/OC structuring |
| **Erebor (banking rail)** | Critical | Holds 3Jane's USD staging balance and settles all FCC wires and collections ([docs](https://docs.3jane.xyz/backing/fcc/banking-rail-erebor.md)). Single bank dependency for the dollar leg; balances unverifiable onchain |
| **Reclaim Protocol / zkTLS** | Medium (CCL only) | Offchain data verification for credit scores and bank data. Novel technology with limited battle-testing |
| **EigenLayer AVS** | Medium (CCL only) | ZK proof distribution and verification for the ~$1.05M residual CCL book. Early-stage infrastructure |
| **Hypernative** | Medium-High | Automated monitoring + emergency response (one of two `EMERGENCY_AUTHORIZED_ROLE` holders on EmergencyController v2, and `GUARDIAN_ROLE` on LCCVaultFactory). New runtime trust dependency; failure mode is a missed-or-malicious automated pause |
| **LCC (Levered Callable Capital)** | Medium; active | First capital call ($9.80M) opened November 30, 2026; funding closes December 11. Proceeds mint USD3 above the supply cap and are ring-fenced for the origination account's purchases rather than redemptions |
| **Margin oracles (waEthUSDC/USDC, waEthUSDT/USDC)** | Low (confined to LCC) | "Fully trusted" per 3Jane's own LCC risk disclosure — prices *staker margin* for slashing/auction/standby sizing within LCC. Does not price USD3/sUSD3 itself and has no direct read-path into USD3 share price |
| **Plaid** | Low (CCL only) | Bank account data access. Centralized offchain dependency |
| **Credit Karma** | Low (CCL only) | VantageScore/FICO data. Centralized offchain dependency |

## Operational Risk

- **Founder:** Jacob Chudnovsky — publicly identified, previously at Ribbon Finance / Aevo. Active on [X/Twitter](https://x.com/_yakovsky)
- **Team:** Only founder is publicly known. Rest of team not disclosed
- **Developed in stealth** before the June 2025 funding announcement
- **Legal entity:** Not publicly disclosed. 3Jane's own docs refer only to an unnamed "3Jane's sponsor entity" in the context of bankruptcy-remote SPVs for offchain financing (see Fintech Credit Conduits under Provability); no Delaware or other jurisdiction filing, LLC/Inc. name, or registered agent could be found in public searches as of November 30, 2026.
- **Documentation:** Detailed on mechanics: architecture, FCC structure, LCC risk disclosures, and an unusually candid public operations runbook and `AGENTS.md`. The FCC dashboard publishes hourly aggregates, per-facility tables, and delinquency tapes that reconcile to onchain debt. Gaps remain: the protocol-owned origination account is absent from the [Addresses page](https://docs.3jane.xyz/developers/addresses.md), which also lists a superseded Helper, and the docs' Facilities page still describes only LendSwift, even though Settle and Slope hold ~93% of deployed capital. 3Jane did publish a detailed liquidity update with a four-week collection schedule within a week of the buffer running out.
- **Incident response:** First real-world test occurred April 19 – May 1, 2026. The team executed `shutdownStrategy()` + `emergencyWithdraw()`, which kept redemptions open against withdrawn USDC while blocking deposits. It then had to ship new code (`USD3.restartStrategy()` reinitializer in PR #112) to reopen deposits, because a Yearn V3 shutdown cannot otherwise be reversed. No second shutdown has occurred since; the late-July/early-August idle-reserve compression (see Historical Track Record) resolved without invoking emergency powers.
- **Funding:** $5.2M seed from tier-1 investors (Paradigm, Coinbase Ventures)

## Monitoring

### Key Contracts (Ethereum)

| Contract | Address | Monitor |
|----------|---------|---------|
| USD3 Token (Proxy) | [`0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc`](https://etherscan.io/address/0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc) | Supply changes, large deposits/withdrawals, share price, `availableWithdrawLimit()`, `supplyCapExempt` / `ringFenceConduit` changes, `RingFencedLiquidityIncreased` and `releaseRingFence` |
| sUSD3 Token (Proxy) | [`0xf689555121e529Ff0463e191F9Bd9d1E496164a7`](https://etherscan.io/address/0xf689555121e529Ff0463e191F9Bd9d1E496164a7) | Supply and `totalAssets` changes (junior buffer), lock/cooldown changes, loss burns on `report()` |
| MorphoCredit (Proxy) | [`0xDe6e08ac208088cc62812Ba30608D852c6B0EcBc`](https://etherscan.io/address/0xDe6e08ac208088cc62812Ba30608D852c6B0EcBc) | Borrow/repay events, utilization ratio, `totalSupplyAssets` drops (settlement write-downs), new market creation, `setFee` (must stay 0 per 3Jane's M-04 precondition) |
| ProtocolConfig (Proxy) | [`0x6b276A2A7dd8b629adBA8A06AD6573d01C84f34E`](https://etherscan.io/address/0x6b276A2A7dd8b629adBA8A06AD6573d01C84f34E) | `setConfig` for `USD3_SUPPLY_CAP` (115M), `DEBT_CAP` (95.02M `waEthUSDC`), `MAX_CREDIT_LINE` (850,911.12; temporarily raised inside line-increase batches), `TRANCHE_SHARE_VARIANT` (750), `MIN_SUSD3_BACKING_RATIO` (0), `CYCLE_DURATION` (uint128 max), `IS_PAUSED` |
| CreditLine | [`0x26389b03298BA5DA0664FfD6bF78cF3A7820c6A9`](https://etherscan.io/address/0x26389b03298BA5DA0664FfD6bF78cF3A7820c6A9) | `setCreditLines` (any third-party line re-arms 14 dormant audit findings per 3Jane), `settle()` calls (the only loss-recognition path), repayment postings |
| Helper (live, `MorphoCredit.helper()`) | [`0x2A66F992bF227D2e50eF19EDD21503C3c4F3f682`](https://etherscan.io/address/0x2A66F992bF227D2e50eF19EDD21503C3c4F3f682) | Borrower borrow/repay routing. 3Jane's Addresses page still lists the superseded [`0x82736F81A56935c8429ADdbDa4aEBec737444505`](https://etherscan.io/address/0x82736F81A56935c8429ADdbDa4aEBec737444505) |
| Origination account (1-of-1 Safe) | [`0x3Ff3ff33D20a086834A095ed6ed562c9e189291b`](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b) | **Highest priority.** `Borrow`/`Repay` events, outflows of USDC, `SetCreditLine` changes, owner/threshold changes, and borrow-share share of the market (99.1% today) |
| Morpho USD3 / PT-USD3 markets | [`0xe3df58f9…a26d7`](https://app.morpho.org/ethereum/market/0xe3df58f9d3011b7481ff36b939fa5f8da642f34ea5792d25d3958dbf1efa26d7), [`0xecabc12c…50837`](https://app.morpho.org/ethereum/market/0xecabc12c73a97c766d0c6aeb4c15c635630d78158b2ac8370455a09efcc50837), [`0xf8c5aa31…cba89`](https://app.morpho.org/ethereum/market/0xf8c5aa31ea6b2a068a9eddb46dd110cae57bf0f12be9583a3f9a818effecba89), [`0x37a584c9…ff53b`](https://app.morpho.org/ethereum/market/0x37a584c981f6f59f7532ae5565732ee54647773d425978eb94d4cd29c21ff53b) (USDT) | Total borrow, debt at HF < 1.01, liquidations (seized USD3 is redeemed against the idle buffer) |
| Pendle SY (USD3 / sUSD3) | [`0xeA3BC608F32847B97965C5e1648BDFCd4C2C40d0`](https://etherscan.io/address/0xeA3BC608F32847B97965C5e1648BDFCd4C2C40d0), [`0x77D2Bc95ab51b75960EC3a01E112460ea7BaFb20`](https://etherscan.io/address/0x77D2Bc95ab51b75960EC3a01E112460ea7BaFb20) | Share of USD3/sUSD3 supply (65.4% / 41.0%), large redemptions, and PT-USD3 maturity flows on December 17, 2026 |
| Off-ramp EOA | [`0x3835350170db8e093576fab23d5b934fbbb9a42e`](https://etherscan.io/address/0x3835350170db8e093576fab23d5b934fbbb9a42e) | USDC inflows from the origination account and onward transfers |
| AdaptiveCurveIRM (Proxy) | [`0x1d434D2899f81F3C3fdf52C814A6E23318f9C7Df`](https://etherscan.io/address/0x1d434D2899f81F3C3fdf52C814A6E23318f9C7Df) | Rate model parameter changes |
| TimelockController (24h, config) | [`0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2`](https://etherscan.io/address/0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2) | Scheduled/executed/cancelled operations on config contracts (`getMinDelay()` = 86400). Owner of MorphoCredit, ProtocolConfig, CreditLine, MarkdownController. |
| TimelockController (7d, upgrades) | [`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`](https://etherscan.io/address/0x3D3C41419Ab401cd25055E8f9421D7D96d887885) | Owns all 5 ProxyAdmins and the LCC beacon (`getMinDelay()` = 604800). Scheduled/executed/cancelled operations for implementation upgrades. Self-administered; multisig holds PROPOSER/EXECUTOR/CANCELLER. |
| Multisig (3/5 Safe) | [`0x33333333bd7045f1a601a1e289d7ab21036fb5ef`](https://etherscan.io/address/0x33333333bd7045f1a601a1e289d7ab21036fb5ef) | Signer/threshold changes, submitted transactions (threshold = 3) |
| EmergencyController v2 | [`0x84b31b84917485e221305edf590b8e3660d2e051`](https://etherscan.io/address/0x84b31b84917485e221305edf590b8e3660d2e051) | Pause/cap/revoke actions, `EMERGENCY_AUTHORIZED_ROLE` membership changes (Hypernative + multisig today) |
| Hypernative agent (EOA) | [`0x48c59b01af01515e69460b6b5b55e557e914941d`](https://etherscan.io/address/0x48c59b01af01515e69460b6b5b55e557e914941d) | Automated emergency calls; nonce/activity spikes |
| InsuranceFund | [`0x4507B5B23340D248457d955a211C8B0634D29935`](https://etherscan.io/address/0x4507B5B23340D248457d955a211C8B0634D29935) | `waEthUSDC` balance (currently ≈$1.04M USDC at `waEthUSDC` rate); `bring()` calls (drain to CreditLine) |
| MarkdownController | [`0xF0eaE71092F3c9411A9EAb8F81E7d91D29726214`](https://etherscan.io/address/0xF0eaE71092F3c9411A9EAb8F81E7d91D29726214) | `setEnableMarkdown` for any borrower (activation would reverse the standing decision); JANE redistributions |
| LCCVaultFactory | [`0x95431c2Fbfe3E0f17a61EF1d7601Eb34aE6cd6ba`](https://etherscan.io/address/0x95431c2Fbfe3E0f17a61EF1d7601Eb34aE6cd6ba) | Vault creation (`OWNER_ROLE`); depositor-cap changes (`LISTER_ROLE`); role membership, default-cap, and pending-owner changes |
| LCCVault — LCC-WAETHUSDC-01 | [`0x8350ba7c69aeADD74b891EFc53F52a0f592aD796`](https://etherscan.io/address/0x8350ba7c69aeADD74b891EFc53F52a0f592aD796) | Capital call openings, funding shortfalls/slashes, auction outcomes, standby/margin totals |
| LCCVault — LCC-WAETHUSDT-01 | [`0xF4ae98CD6ef156aD87C1f004BBF0cdaB6442042f`](https://etherscan.io/address/0xF4ae98CD6ef156aD87C1f004BBF0cdaB6442042f) | Capital call openings, funding shortfalls/slashes, auction outcomes, standby/margin totals |
| Margin oracles (waEthUSDC, waEthUSDT) | [`0xb6F6BAF2532859e8482A89FF75563426417f70fa`](https://etherscan.io/address/0xb6F6BAF2532859e8482A89FF75563426417f70fa), [`0x6e93B9C9a09aD1Fc1Dd5316b525BFFE1ec3a8b91`](https://etherscan.io/address/0x6e93B9C9a09aD1Fc1Dd5316b525BFFE1ec3a8b91) | Oracle rotation (24h timelock), reported price sanity |
| USD3l (LCC cooldown vault) | [`0xDF697c55f0D696CA9E3E624cD52d8186C6745904`](https://etherscan.io/address/0xDF697c55f0D696CA9E3E624cD52d8186C6745904) | USD3 balance changes (first inflow marks the first funded capital call) |

**Critical Events to Monitor:**

- Protocol pause/unpause events
- `USD3.isShutdown()` flips (the April 2026 incident was visible here days before the protocol publicly acknowledged it)
- Debt cap or supply cap changes
- New credit line approvals (borrowers being approved)
- Origination-account draws, repayments, and credit-line increases; borrower-share concentration
- `CreditLine.settle()` and any drop in MorphoCredit `totalSupplyAssets` (loss recognition)
- Any non-empty `closeCycleAndPostObligations` / repayment-obligation posting or markdown enablement (would reverse 3Jane's standing decision)
- Any new third-party credit line (re-arms dormant audit findings)
- 3Jane FCC dashboard status changes (Watch / Trigger Tripped / Default) and reconciliation of reported deployed + staged capital to the origination account's debt
- USD3/sUSD3 share price deviations
- Insurance Fund `waEthUSDC` balance changes (esp. outflows via `bring()`)
- Contract upgrades via BOTH TimelockControllers (`CallScheduled` / `CallExecuted` events on [`0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2`](https://etherscan.io/address/0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2) for config changes and [`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`](https://etherscan.io/address/0x3D3C41419Ab401cd25055E8f9421D7D96d887885) for implementation upgrades)
- Multisig signer/threshold changes
- `EMERGENCY_AUTHORIZED_ROLE` / `OPERATOR_ROLE` grants/revokes on EmergencyController v2 (and on the future OperationalController once deployed)
- Large withdrawal requests and redemption queue depth
- Aave V3 USDC utilization (affects idle reserve availability)
- DeFiLlama TVL series for 3Jane (idle reserves only) — sharp idle-reserve drops signal origination-account draws, a strategy shutdown, or mass redemption
- **Redemption capacity:** MorphoCredit idle `waEthUSDC` and `USD3.availableWithdrawLimit()` daily against 3Jane's published schedule (≥$17.49M onchain by the week of December 21, 2026)
- **LCC:** epoch-4 call funding by December 11 (`getEpochState(4).fundedAmount`), any shortfall auction, `ringFencedLiquidity` increases and releases; `ringFencedLiquidity` increases and releases; auction/slash events; `setRiskCaps` changes; depositor-cap changes by `LISTER_ROLE`; `bounceCommitment` calls; `DEPOSIT_OPERATOR_ROLE` grants; margin-oracle rotations; beacon ([`0xa767a51810644dDc34588cB8392EFd2591350302`](https://etherscan.io/address/0xa767a51810644dDc34588cB8392EFd2591350302)) upgrade schedules; any Morpho market listing `USD3l` as collateral; `USD3l.setCooldownBypass` changes; `USD3l` cooldown-vault balance

## Appendix: Contract Architecture

```
 Governance Layer
 ┌─────────────────────────────────────────────────────────────────────┐
 │  3-of-5 Safe  ──owns──►  TimelockController (24h, config changes)   │
 │  0x33333333…              0x1dCcD4628d…                             │
 │                              │                                      │
 │                              ├──owner──► MorphoCredit (proxy)        │
 │                              ├──owner──► ProtocolConfig (proxy)      │
 │                              ├──owner──► CreditLine (non-proxy)      │
 │                              └──owner──► MarkdownController           │
 │                                                                     │
 │  3-of-5 Safe  ──owns──►  TimelockController (7d, upgrades)          │
 │  0x33333333…              0x3D3C4141…                                │
 │                              │                                      │
 │                              ├──owner──► ProxyAdmin(USD3)  0x41c8…  │
 │                              ├──owner──► ProxyAdmin(sUSD3) 0xecda…  │
 │                              ├──owner──► ProxyAdmin(MorphoCr) 0x0b0…│
 │                              ├──owner──► ProxyAdmin(ProtConf) 0x2c4…│
 │                              └──owner──► ProxyAdmin(IRM)    0x5b79… │
 │                                                                     │
 │  EmergencyController v2  0x84b31b8…  (AccessControlEnumerable)      │
 │   ├─ OWNER_ROLE: 3/5 Safe                                           │
 │   └─ EMERGENCY_AUTHORIZED_ROLE: 3/5 Safe + Hypernative EOA 0x48c5…  │
 │   ⇧ wired in as: ProtocolConfig.emergencyAdmin AND CreditLine.ozd   │
 │                                                                     │
 │  [PENDING] OperationalController (PR #111 merged Apr 29 2026,       │
 │            included in v1.1.4 release but NOT yet executed onchain  │
 │            — would replace EC v2 above and add OPERATOR_ROLE)       │
 └─────────────────────────────────────────────────────────────────────┘

 Token / Vault Layer (Yearn V3 TokenizedStrategy)
 ┌─────────────────────────────────────────────────────────────────────┐
 │  USD3 (proxy)   0x056B269E…   impl 0xd1f1c3f4… (v1.2, Sep 25 2026)  │
 │     ▲ deposits USDC, mints USD3; $115M cap; LCC vaults exempt       │
 │     │ ringFencedLiquidity / releaseRingFence() (management)         │
 │     │ shutdownStrategy() / emergencyWithdraw() / restartStrategy()  │
 │  sUSD3 (proxy)  0xf6895551…   impl 0x6093d95f… (v1.2, Sep 25 2026)  │
 │     ▲ stake USD3, mint sUSD3, 30-day cooldown, 7.5% profit share    │
 └─────────────────────────────────────────────────────────────────────┘

 Protocol Layer (forked Morpho Blue)
 ┌─────────────────────────────────────────────────────────────────────┐
 │  MorphoCredit (proxy)   0xDe6e08ac…   ←  market state, accruals     │
 │  ProtocolConfig (proxy) 0x6b276A2A…   ←  global params, emergency   │
 │  CreditLine             0x26389b03…   ←  borrower approval,         │
 │                                          repayment posting,         │
 │                                          settlement                 │
 │  Helper                 0x2A66F992…   ←  borrower entry point       │
 │  AdaptiveCurveIRM(prox) 0x1d434D28…   ←  rate model                 │
 │  MarkdownController     0xF0eaE710…   ←  wired but NOT activated    │
 │  InsuranceFund          0x4507B5B2…   ←  ~$1.04M waEthUSDC,         │
 │                                          .bring() ⇒ CreditLine      │
 │                                                                     │
 │  Borrowers: origination account 0x3Ff3ff33… (1-of-1 Safe, owner =   │
 │             3/5 Safe) ≈ 99.1% of borrows; legacy CCL ≈ 0.9%         │
 └─────────────────────────────────────────────────────────────────────┘

 Off-chain FCC Layer (not verifiable onchain)
 ┌─────────────────────────────────────────────────────────────────────┐
 │  origination Safe ⇒ EOA 0x38353501… ⇒ EOAs 0x755bc710… / 0x95ad969c…│
 │     ⇒ (per docs) off-ramp to 3Jane's Erebor USD account ("staging") │
 │     ⇒ forward flows Settle $49.1M + Slope $47.6M;                   │
 │       warehouses $7.2M; Erebor cash $3.5M (self-rep., Nov 30)       │
 │     ⇐ collections via DACA accounts ⇒ onramp ⇒ repay MorphoCredit   │
 └─────────────────────────────────────────────────────────────────────┘

 LCC Layer (epoch clock started Sept 1; funding path live, no call yet)
 ┌─────────────────────────────────────────────────────────────────────┐
 │  LCCVaultFactory  0x95431c2F…  (AccessControlEnumerable)             │
 │   ├─ OWNER_ROLE: 24h Timelock          ├─ GUARDIAN_ROLE: Safe + HN    │
 │   ├─ LISTER_ROLE: EOA 0x485828… (depositor caps)                    │
 │   ├─ BOUNCER_ROLE: 24h Timelock                                      │
 │   └─ DEPOSIT_OPERATOR_ROLE: helpers 0x7C3c37… + 0x061654…            │
 │        │ deploys (beacon proxy, owner = 7d Timelock 0xa767a5…)       │
 │        ▼                                                            │
 │  LCCVault LCC-WAETHUSDC-01  0x8350ba7c…  (cap $30M, margin waEthUSDC)│
 │  LCCVault LCC-WAETHUSDT-01  0xF4ae98CD…  (cap $5M, margin waEthUSDT) │
 │   ├─ margin oracle (per vault, "fully trusted")                      │
 │   ├─ margin ⇒ commitment ⇒ [call] ⇒ USD3 (cap-exempt, ring-fenced)   │
 │   └─ missed call ⇒ slash margin ⇒ Dutch auction ⇒ backstop bidders   │
 │  USD3l cooldown vault  0xDF697c55…  ←  funded USD3, 35-day lock      │
 └─────────────────────────────────────────────────────────────────────┘

 Underlying / Offchain Layer
 ┌─────────────────────────────────────────────────────────────────────┐
 │  Aave V3 USDC market  ←  base yield on idle (held as waEthUSDC      │
 │                          0xd4fa2d31…)                               │
 │  Reclaim / zkTLS, EigenLayer AVS, Plaid, Credit Karma  ←  CCL only  │
 │  Hypernative (offchain)    ←  monitoring agent that drives the      │
 │                                EOA holding EMERGENCY_AUTHORIZED_ROLE│
 └─────────────────────────────────────────────────────────────────────┘
```

**Trust boundaries**

- The 3-of-5 Safe is the PROPOSER/EXECUTOR/CANCELLER on **both** timelocks. The 24h timelock controls configuration (contract owners, parameter changes); the 7-day timelock ([`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`](https://etherscan.io/address/0x3D3C41419Ab401cd25055E8f9421D7D96d887885)) controls implementation upgrades (all five ProxyAdmins). Both timelocks are self-administered (`DEFAULT_ADMIN_ROLE` held by the timelock itself).
- `EmergencyController v2` bypasses both timelocks for binary stop controls only (pause / set caps to zero / revoke a credit line). Both the multisig and the Hypernative agent EOA can invoke it.
- The CreditLine contract trusts an `ozd` for credit-line approval / repayment posting / debt settlement; today this resolves to EmergencyController v2, which is the same address as `emergencyAdmin`. The pending OperationalController (PR #111) is the planned split.
- The `restartStrategy()` reinitializer added in PR #112 showed that reversing a Yearn V3 shutdown sits behind the upgrade path. The current implementation has no restart function, so reopening **deposits** after a future shutdown would take at least 7 days (the upgrade timelock). Redemptions are not affected: during shutdown `availableWithdrawLimit()` returns all available liquidity.
- **The largest trust boundary is the origination account.** The governance multisig both sets credit lines (24h timelock) and operates the Safe that draws them (no timelock). It moves ~99% of `totalAssets` off-chain into assets whose existence and value are attested only by 3Jane.
- LCC largely reuses the existing trust boundaries (24h timelock for parameters and `BOUNCER_ROLE`, 7d timelock for the shared beacon, multisig+Hypernative for pause). It adds `LISTER_ROLE` on `LCCVaultFactory`, held directly by a single EOA with no timelock or multisig gate. That EOA can set or clear per-depositor caps, controlling admission and top-up sizing, but cannot create vaults or move margin.
- The LCC margin oracle is described by 3Jane itself as "fully trusted" — there is no fallback price source or onchain sanity bound disclosed. A stale or manipulated oracle read would misprice staker margin for slashing/auction purposes.

## Appendix: Default → USD3 Loss Flow

USD3 PPS is defined by the ERC-4626 standard: `convertToAssets(1 share) = totalAssets() / totalSupply()`. The calculation is programmatic, but its main input, the origination account's debt, is carried at face value plus IRM interest. With the markdown module inactive, no repayment obligations posted, and payment cycles disabled, **no onchain mechanism recognizes a loss automatically**. Losses reach PPS only through a governance `CreditLine.settle()`.

```
  OFF-CHAIN (FCC, ~99% of totalAssets)            ONCHAIN
  ═══════════════════════════════════             ═══════════════════════════

  Fintech receivables default
        │
        ▼
  Forward flows (93%): no first-loss; losses accrue to 3Jane directly
  Warehouse (7%): originator first-loss / OC absorb first
  (all self-reported on the 3Jane dashboard)
        │  residual loss reaches 3Jane's
        ▼  claim on the receivables
  3Jane decides to recognize the loss ────────►  CreditLine.settle()  (owner = 24h
                                                 timelock; EmergencyCtrl v2 as ozd
                                                 exposes no settle() forwarder)
                                                        │
                                                        ▼
                                                 MorphoCredit.totalSupplyAssets ↓
                                                        │
                                                        ▼
                                                 USD3.report(): sUSD3 shares burned
                                                 first; excess socialized to USD3

  Until settle() is called: USD3 PPS keeps accruing IRM interest on the full face debt.

  CCL residual (~$1.05M): Insurance Fund (~$1.04M) via settle() → sUSD3 → USD3.
```

| Step | Who | Timelock? |
|------|-----|-----------|
| Off-chain impairment assessment | 3Jane (servicer reports, weekly surveillance) | **N/A — off-chain** |
| Recognize loss (`CreditLine.settle`) | CreditLine owner (24h timelock). `ozd` = EmergencyController v2, whose verified ABI exposes only `emergencyRevokeCreditLine` and `setConfig` | **24h** |
| Junior absorption | `USD3.report()` burns sUSD3 shares on pending loss | **N/A — programmatic once settled** |
| PPS change | `totalAssets() / totalSupply()` | **N/A — pure math** |
| Activate markdown for a borrower | MarkdownController owner (24h timelock) | **24h** (standing decision: not to activate) |

Key takeaway: the timing and size of any loss on ~99% of the backing is a discretionary governance decision. 3Jane's runbook commits to bundling `settle()` with `USD3.report()` and `sUSD3.report()` privately to prevent front-running. The same design means holders cannot observe an impairment onchain before it is recognized.

## Risk Summary

### Key Strengths

- **Tier-1 backing:** $5.2M seed led by Paradigm, with Coinbase Ventures, Robot Ventures, Wintermute Ventures
- **Two-tier timelock with an unchanged signer set:** 3-of-5 multisig with a 7-day delay on implementation upgrades (proxy admins and the LCC beacon) and a 24h delay on configuration. Credit-line increases, supply-cap raises, and LCC risk caps all went through the 24h timelock, so they were publicly visible in advance. Owner set and threshold are unchanged since September.
- **Inherited Morpho Blue security:** core lending logic based on the extensively audited Morpho Blue codebase
- **Granular self-reporting that reconciles to chain:** 3Jane's FCC dashboard publishes hourly aggregates, per-facility tables, and delinquency tapes. At the snapshot its reported principal plus Erebor cash ($107.45M) covers 98.4% of the origination account's debt (100.2% with accrued interest), and its TVL and debt fields match onchain values. 3Jane also published a [liquidity update](https://www.3jane.xyz/reports/3jane-liquidity-performance-update) with a four-week collection schedule soon after the buffer ran out. The self-reported book is short-duration (~44–126-day forward-flow remaining terms, 36% of forward-flow principal due within 30 days), with no charge-offs to date.
- **Audit coverage, all severe findings fixed:** 7 public audits across the core money market, the USD3/sUSD3 update, and the LCC facility and its leveraged-funding helper; every Critical/High finding fixed. 3Jane also publishes unusually detailed accepted-risk preconditions (`AGENTS.md`, operations runbook).
- **Recognized loss history is clean:** no `settle()` write-down has been recorded, the Insurance Fund has never been drawn, and the October 2026 CCL delinquency case (JANE redistribution) ended with full repayment.

### Key Risks

- **No redemption capacity since November 22, 2026:** idle cash is ~$0, utilization ~100%, and there is no queue. Exit is first-come against cash 3Jane chooses to send onchain, and its four-week schedule sends committed purchases (up to $21M) ahead of the redemption buffer (≥$17.49M). Secondary exit is shallow (Curve ~0.7–1.5% below NAV).
- **Weakest permission path is untimelocked:** the 3/5 multisig can draw up to ~$11.1M of incoming cash through its 1-of-1 origination Safe and send it off-chain with no timelock, ahead of redeemers.
- **Single-borrower concentration in a protocol-controlled account:** 99.1% of borrows (~$109.16M, ~99% of `totalAssets`) are owed by a 1-of-1 Safe owned by the governance multisig. That account pays a zero premium and has made three repayments since May.
- **Off-chain, self-attested backing:** the assets behind that debt (Erebor cash, Slope and Settle forward-flow loans, the LendSwift warehouse) are unverifiable onchain and lack any third-party attestation. The dashboard's "verified value" is 3Jane's own carrying value.
- **Counterparty concentration without first-loss:** Settle ~$49.1M (47.2% of deployed FCC) and Slope ~$47.6M (45.8%). The forward flows (93% of FCC) are whole-loan purchases with no originator first-loss. Slope's 60+ day late buckets rose to ~3.3% of its balance.
- **Discretionary loss recognition:** markdown is deliberately inactive, no repayment obligations are posted, and payment cycles are disabled. USD3 PPS accrues interest on face debt until governance chooses to call `CreditLine.settle()`.
- **Bank and originator dependencies:** a single U.S. bank (Erebor) carries the dollar leg; servicing by Slope, Settle, and LendSwift and SPV bankruptcy remoteness are critical and documented only by 3Jane.
- **No bug bounty program** despite ~$115M of user funds
- **Limited team transparency:** only the founder is publicly known, and no legal entity or "sponsor entity" is disclosed even though the FCC structure depends on SPVs and bank accounts
- **EmergencyController outside audit scope** (per the DD document), and the OperationalController split is still undeployed
- **Leveraged, wrapper-concentrated holder base:** 65.4% of USD3 sits in Pendle SY and 13.7% is Morpho collateral, with ~$47.7M of stablecoins borrowed against USD3/PT-USD3. PT-USD3 matures December 17, 2026, which 3Jane names as a driver of the run. Morpho's USD3 oracle reads USD3's own share price, so a recognized loss above the ~$7.5M junior buffer (~$8.6M+) would turn into correlated liquidations of a token that currently cannot be redeemed.
- **LCC accelerates the FCC book:** the funding path is live. A capital call mints USD3 above the supply cap and ring-fences the cash for off-chain purchases, excluding it from holders' withdrawal capacity until management releases it. Release is a manual "owner-discipline duty."

### Critical Risks

- **Off-chain credit or custody failure:** ~93% of FCC capital is forward-flow whole loans with no originator first-loss, split almost evenly between Settle and Slope. A default spike in those loans, or a failure at Erebor or a servicer, hits a pool whose onchain junior buffer covers **~7.7%** of borrows (~$7.50M sUSD3 + ~$1.04M Insurance Fund, of which only sUSD3 applies to FCC). Because recognition is discretionary, holders may exit or enter at a stale NAV during the gap.
- **Liquidity dependent on 3Jane's own recall:** with idle cash at ~$0, every redemption depends on 3Jane recalling USD from Erebor (~$3.54M self-reported, partly earmarked for purchases) or sending collections onchain. 3Jane schedules ≥$17.49M over four weeks against ~$110M of USD3. No committed liquidity facility exists.
- **Upgrade risk and Yearn V3 shutdown semantics:** reopening deposits after the April 2026 `shutdownStrategy()` required a new `restartStrategy()` reinitializer (PR #112). A future shutdown would again require an upgrade behind the 7-day timelock to resume deposits and redeployment. Redemptions continue during shutdown.
- **Scale outpacing the verifiable buffer:** TVL grew ~44% in seven weeks, while the onchain junior buffer fell to ~7.7% of borrows and the idle buffer ran out and the off-chain asset base remained only self-reported.

---

## Risk Score Assessment

### Critical Risk Gates

- [x] **No audit** — Veridise, Sherlock ×2, Electisec, yAudit (May 2026), and Guardian ×2 (LCC, Aug 2026; LCC helper, Oct 2026): 7 audits total, plus inherited Morpho Blue audits. ✅ PASS
- [ ] **Unverifiable reserves** — Only the ~$1.04M Insurance Fund is verifiable onchain; idle `waEthUSDC` is ~$0. The remaining ~99% is a claim on 3Jane's own origination account, backed by off-chain assets that 3Jane reports on its own dashboard. The dashboard publishes hourly aggregates, per-facility tables, and delinquency tapes; at the snapshot, self-reported principal plus Erebor cash covers 98.4% of that debt (100.2% with accrued interest). 3Jane cites a DefiLlama "Proof of Reserves" page that could not be reviewed (**TODO**). ⚠️ CONDITIONAL PASS — granular self-reported reporting that reconciles to onchain liabilities exists, so the gate is not triggered, but this is the binding constraint on the score. An independent attestation would firm it up; evidence of a material unreported shortfall would trigger the gate.
- [x] **Total centralization** — 3/5 multisig with 24h/7d two-tier timelock; ProxyAdmins and LCC beacon owned by timelock. The multisig also directly controls the dominant borrower, but no single EOA controls the protocol. ✅ PASS

**All gates pass (conditional).** Proceed to category scoring.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

| Factor | Assessment |
|--------|-----------|
| Audits | 7 public audits: Veridise, Sherlock ×2, Electisec (2025, 1 critical + 11 high + 16 medium, all fixed); yAudit (May 2026) on the live USD3/sUSD3 update, 3 high + 5 medium, **all 3 High fixed**; Guardian (Aug 2026) on LCC and the v1.2 USD3 integration, 0 high/critical, 20 medium/34 low; Guardian (Oct 2026) on the LCC leveraged-funding helper, 3 informational only. A private LCC review is undisclosed. Inherited Morpho Blue audits (OpenZeppelin, Cantina). Certora formal verification present. 3Jane classifies 14 round-3 findings as dormant only while no third-party CCL line is drawn. |
| Production history | ~15 months (Aug 2025 deployment). TVL ~$110.20M `totalAssets` (~$0 idle + ~$110.2M borrowed); peak ~$130.0M on November 14, 2026. |
| Notable events | November 20–24, 2026 redemption run (~$20M net) emptied the idle buffer; redemption capacity ~$0 since November 22. April 19 – May 1, 2026 strategy shutdown + restart (precautionary, no loss of funds; deposits blocked, ~$2.32M redeemed during shutdown). Late July – early August 2026 idle-reserve compression driven by origination-account draws. September 25, 2026 v1.2 upgrade. |
| Bug bounty | None — Immunefi 404 (November 30, 2026); not on Sherlock, Cantina, or SEAL Safe Harbor |

**Score: 3.0/5** — Audit coverage is broad and frequent, and the v1.2 USD3 changes that went live in September were inside Guardian's scope. Offsets are the absence of a bug bounty for a ~$115M protocol and 3Jane's own acknowledgment that several audit findings stay dormant only by operating policy.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

| Factor | Assessment |
|--------|-----------|
| Upgradeability | MorphoCredit, USD3, sUSD3, ProtocolConfig, AdaptiveCurveIRM upgradeable via TransparentUpgradeableProxy; **all five ProxyAdmins and the LCC beacon are owned by the 7-day TimelockController** (`0x3D3C41419Ab401cd25055E8f9421D7D96d887885`). USD3 → `0xd1f1c3f485063712873285bf4ef25ab068f13893` and sUSD3 → `0x6093d95f6c102163d19f5681e7d84997060bbaed` since September 25, 2026 |
| Timelock | **Two-tier system** (verified November 30, 2026): 7-day `getMinDelay() = 604800` for upgrades; 24h `getMinDelay() = 86400` for configuration. The 24h timelock is `owner()` of MorphoCredit, CreditLine, ProtocolConfig, MarkdownController, and JANE, USD3/sUSD3 `management()`, and `OWNER_ROLE`/`BOUNCER_ROLE` on `LCCVaultFactory`. Both are self-administered; the 3-of-5 multisig is the only PROPOSER and CANCELLER on both; each timelock also has one EOA EXECUTOR, which can only trigger already-scheduled operations. |
| Privileged roles | **Weakest path:** 3/5 multisig → origination Safe → untimelocked draw of up to ~$11.1M of incoming cash. Pause, config changes, credit lines, settlement, upgrades. Global caps (`MAX_CREDIT_LINE`) are lifted and restored within governance batches, so the 24h delay, not the cap, constrains credit-line growth. The OperationalController split is still not executed onchain. LCC adds a single-EOA `LISTER_ROLE` (depositor caps only). |
| Emergency | EmergencyController v2 ([`0x84b31b84917485e221305edf590b8e3660d2e051`](https://etherscan.io/address/0x84b31b84917485e221305edf590b8e3660d2e051)): multisig + Hypernative EOA can pause, zero caps, and revoke credit lines, bypassing both timelocks. `LCCVaultFactory.GUARDIAN_ROLE` reuses the same holders. |

**Subcategory A Score: 4.0/5** — Scored on the weakest permission path to material loss (see *Critical Permission Paths and Weakest Link*). The 3/5 multisig can draw up to ~$11.1M of incoming cash through the origination Safe with no timelock, bounded only by a credit line that it raises every few weeks after 24h. A 3/5 threshold with untimelocked fund movement maps to 4. Upgrade (7-day) and parameter (24h) paths are stronger but do not set the score. No EOA holds a material path.

**Subcategory B: Programmability**

| Factor | Assessment |
|--------|-----------|
| Onchain | ERC-4626 share price, interest accruals, loan state tracking are programmatic |
| Offchain | ~99% of `totalAssets` deployed off-chain by a multisig-controlled Safe; off-ramp, wires, facility selection, collections, and valuation run outside the chain |
| PPS | Onchain math, but the dominant input is face debt; losses enter only via discretionary `settle()` (markdown inactive, no obligations, cycles disabled) |
| Yearn V3 strategy semantics | `shutdownStrategy()` / `emergencyWithdraw()` are admin-callable; shutdown blocks deposits (not redemptions) and needs an upgrade to reverse |

**Subcategory B Score: 4.5/5** — Under the rubric, the dominant asset now sits between "offchain accounting with periodic reporting" (4) and "fully custodial operations" (5). Deployment is custodial through 3Jane's own Safe and bank account, and its valuation changes only by admin action. The onchain share-price mechanics and the timelocked credit-line limit keep it below 5.

**Subcategory C: External Dependencies**

| Factor | Assessment |
|--------|-----------|
| FCC originators / SPVs | Critical — ~99% of backing across five self-reported facilities; Settle 47% and Slope 46% of deployed FCC; forward flows (93%) carry no originator first-loss |
| Erebor (bank) | Critical — single bank for staging, wires, and collections |
| Aave V3 | Critical for idle liquidity; blue-chip |
| Morpho Blue (forked) / Yearn V3 TokenizedStrategy | Critical; reopening deposits after shutdown requires an upgrade |
| Hypernative | Medium-High — automated emergency-response role |
| LCC + margin oracles | Low today ($0 called); feedless par oracles are an accepted LCC-staker risk |
| zkTLS / Reclaim / EigenLayer AVS / Plaid / Credit Karma | Now confined to the ~$1.05M residual CCL book |

**Subcategory C Score: 4.5/5** — The critical dependencies have shifted from early-stage onchain infrastructure to off-chain counterparties (originators, SPVs, servicers, one bank). Their failure would impair most of the backing, and none can be monitored onchain. Two counterparties (Settle ~45%, Slope ~43% of `totalAssets`) back nearly everything. The score is held below 5 by diversification across ~26,500 underlying loans, short duration, and SPV structuring, all self-reported.

**Centralization Score = (4.0 + 4.5 + 4.5) / 3 = 4.33/5**

**Score: 4.33/5** — Upgrades and parameter changes go through timelocks. However, the same 3/5 multisig can move pool capital off-chain without a timelock and values it through off-chain counterparties.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

| Factor | Assessment |
|--------|-----------|
| Backing | **No onchain collateral.** ~99% of `totalAssets` is a claim on 3Jane's own origination account; ~0% idle `waEthUSDC`; ~1% residual CCL |
| Collateral quality | Self-reported: Settle inventory-financing forward flow $49.06M, Slope trade-credit forward flow $47.61M, warehouses $7.24M (LendSwift 25% first-loss, $9.00M collateral; WTDS; GigFi), Erebor cash $3.54M. Short duration; 94.24% current on Slope (0.57% 90+ days), 100% on Settle; no charge-offs. Forward flows have no originator first-loss or OC (aggregate credit enhancement ~2.8%) |
| Default protection | Pool level: sUSD3 ~$7.50M (+ Insurance Fund ~$1.04M for CCL only) ≈ **~7.7%** of ~$110.21M borrows. Facility level: originator first-loss only on the warehouses (self-reported) |
| Verifiability | Idle reserves and Insurance Fund verifiable onchain; dominant asset self-reported only (principal + cash = 98.4% of origination debt) |

**Subcategory A Score: 4.5/5** — 3Jane's self-reported book maps the origination debt to named, short-duration receivables plus bank cash (100.2% attributable coverage), which rules out a large unexplained gap. The score stays in the 4–5 band because the backing is custodial, off-chain, and not independently verified. Facility-level first-loss covers only ~7% of FCC, two counterparties back ~88% of `totalAssets`, Slope delinquencies are rising, and the onchain junior buffer has fallen to ~7.7% of borrows as sUSD3 holders exit.

**Subcategory B: Provability**

| Factor | Assessment |
|--------|-----------|
| Reserve transparency | ~1% verifiable onchain; ~99% primarily offchain |
| Reporting mechanism | 3Jane's own FCC dashboard: hourly aggregate series, per-facility tables, delinquency tapes; aggregate fields reconcile exactly to onchain `totalAssets` and total debt. Onchain NAV reflects face debt, not off-chain performance |
| Third-party verification | None found — no bank, custodian, or auditor attestation of Erebor balances or SPV assets |

**Subcategory B Score: 4.0/5** — This matches the rubric's "primarily offchain / self-reported only" row. Reporting is frequent and granular, and its aggregates reconcile to chain, which keeps the score from going higher. It does not go lower because no third party verifies the off-chain balances, and the onchain NAV cannot reflect the reported performance: loss recognition is discretionary and the markdown path is disabled by policy.

**Funds Management Score = (4.5 + 4.0) / 2 = 4.25/5**

**Score: 4.25/5** — USD3 functions as an off-chain asset-backed-finance vehicle. Its dominant asset is a claim on the protocol's own account, backed by a self-reported, concentrated, mostly unenhanced receivables book.

#### Category 4: Liquidity Risk (Weight: 15%)

| Factor | Assessment |
|--------|-----------|
| Exit mechanism | Redeem USD3 for USDC from idle reserves only. `availableWithdrawLimit()` ~$1.40 at the snapshot and ~$0 since November 22, 2026. No queue: first-come against cash 3Jane sends onchain. Shutdown blocks deposits only. |
| Liquidity depth | ~$0 idle. Curve frxUSD/USD3 ~0.7% below NAV for $1K, ~1.5% for $100K (pool skewed ~84% USD3); Pendle PT-USD3 ~$5.7M liquidity at ~$0.987; Uniswap V3 dust. |
| Utilization risk | ~100%. The origination account can draw up to ~$11.1M of incoming cash without governance action, and has repeatedly drawn idle down after cap raises. |
| Refill path | 3Jane's self-reported schedule: ≥$17.49M onchain over four weeks (weeks of November 30 – December 21), after up to $21M of collections set aside for committed purchases. LCC call proceeds ($9.80M) are ring-fenced for purchases. |
| Leverage on top | ~$47.7M of stablecoins borrowed in Morpho against USD3 / PT-USD3; 79.1% of USD3 supply in Pendle SY or Morpho collateral; PT-USD3 matures December 17, 2026; $10.15M of USD3-market debt at HF < 1.05 under an oracle equal to USD3 PPS |
| Lock periods | sUSD3 30-day cooldown; LCC-funded USD3 35-day cooldown and ring-fenced cash (currently $0) |
| Same-value asset | USDC-denominated — lower urgency for exit speed |

**Score: 4.0/5** — Per the rubric, exit now sits in the "withdrawal queues or restrictions" / ">1 week for full exit" row. Direct redemption has been unavailable since November 22, 2026, with no queue. 3Jane's own schedule returns ≥$17.49M over four weeks, about 16% of TVL, and gives committed purchases priority over the buffer. Secondary exit is shallow but orderly (~0.7–1.5% below NAV on Curve), and the asset is same-value with short-duration receivables. That keeps it out of the 5 row ("cannot exit without massive losses"). Leverage on top (~$47.7M of Morpho debt, 79% of USD3 in Pendle/Morpho, PT maturity December 17) concentrates further redemption demand on the same restricted path.

#### Category 5: Operational Risk (Weight: 5%)

| Factor | Assessment |
|--------|-----------|
| Team | Founder publicly known (Jacob Chudnovsky, ex-Ribbon/Aevo). Rest of team undisclosed |
| Documentation | Detailed mechanics, runbook, accepted-risk register, and a granular FCC dashboard; the origination account is undocumented on the Addresses page and the docs' Facilities page lists only LendSwift |
| Funding | $5.2M seed from Paradigm, Coinbase Ventures, and other reputable investors |
| Legal | No publicly disclosed legal entity or sponsor entity, despite the SPV/bank structure |
| Incident response | April 2026 precautionary shutdown (redemptions kept open) and recovery; CCL delinquency in October 2026 resolved with full repayment |

**Score: 3.0/5** — Doxxed founder with strong VC backing and an unusually transparent engineering record. The legal entity is undisclosed and the dominant position is under-disclosed.

### Final Score Calculation

```
Final Score = (Centralization × 0.30) + (Funds Mgmt × 0.30) + (Audits × 0.20) + (Liquidity × 0.15) + (Operational × 0.05)
```

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical Track Record | 3.0 | 20% | 0.60 |
| Centralization & Control | 4.33 | 30% | 1.30 |
| Funds Management | 4.25 | 30% | 1.275 |
| Liquidity Risk | 4.0 | 15% | 0.60 |
| Operational Risk | 3.0 | 5% | 0.15 |
| **Final Score** | | | **3.92/5.0** |

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| 1.00–1.49 | Minimal Risk | Approved, high confidence |
| 1.50–2.49 | Low Risk | Approved with standard monitoring |
| 2.50–3.49 | Medium Risk | Approved with enhanced monitoring |
| **3.50–4.49** | **Elevated Risk** | **Limited approval, strict limits** |
| 4.50–5.00 | High Risk | Not recommended |

**Final Risk Tier: Elevated Risk (3.92/5.0) — Limited approval, strict limits**

The tier is **Elevated** because ~99.1% of the borrow book (~99% of `totalAssets`) is owed by 3Jane's own multisig-controlled origination account. The account funds off-chain fintech receivables through a bank account. Its backing is self-attested only, it is concentrated in two counterparties (Settle and Slope) without originator first-loss, and losses on it reach USD3 PPS only when governance chooses to settle. Since November 22, 2026, USD3 has had no onchain redemption capacity, and 3Jane's repayment schedule ranks committed purchases ahead of redemptions. The weakest permission path, an untimelocked 3/5 draw of incoming cash, sets Governance at 4.0. Weighted sum is 3.925, reported as 3.92 under the template's round-down rule. Mitigants: a sound two-tier timelock, broad audit coverage, granular self-reported facility data that reconciles to onchain debt, short-duration receivables with no charge-offs, a published four-week liquidity schedule, and no recognized loss to date. Restored redemption capacity at or above 3Jane's 10–15% target, an independent attestation of the Erebor balances and FCC assets, or a live redemption queue could lower the score.

---

## Reassessment Triggers

- **Time-based:** Reassess in 2–3 weeks (mid-December 2026), after the December 11 LCC funding deadline and the December 17 PT-USD3 maturity, and weekly while redemption capacity is below 3Jane's 10% target
- **TVL-based:** Reassess if `USD3.totalAssets()` changes by more than ±30% from the November 30, 2026 baseline of ~$110.20M, or if idle reserves stay below $5M for >7 days after December 21, 2026 (end of 3Jane's published schedule)
- **Concentration-based:** Reassess on any origination-account credit-line increase, any `DEBT_CAP` / `USD3_SUPPLY_CAP` increase, any new third-party credit line, any new FCC counterparty, or if any single FCC counterparty exceeds 80% of deployed FCC (Settle: 47.2%)
- **Loss-based:** Reassess on any `CreditLine.settle()`, any drop in MorphoCredit `totalSupplyAssets`, any sUSD3 share burn, any FCC facility moving to Watch / Trigger Tripped / Default, or any Insurance Fund outflow
- **Provability-based:** Reassess if 3Jane publishes a third-party attestation of Erebor/SPV assets (could improve score), or if the dashboard's principal + Erebor cash falls below 97% of the origination account's debt (98.4% at the snapshot)
- **Shutdown-based:** Reassess on any `USD3.isShutdown() = true` event, with target turnaround <72h
- **Governance-based:** Reassess once OperationalController (PR #111) is deployed onchain, on any multisig signer/threshold change, or on any change to the origination Safe's owners
- **Liquidity-based:** Reassess weekly against 3Jane's schedule (cumulative onchain receipts of $4.63M / $8.97M / $15.11M / $17.49M by the weeks of November 30 / December 7 / December 14 / December 21); on any shortfall, any LCC call shortfall auction, any `ringFencedLiquidity` release or retention, or any Morpho liquidation of USD3/PT-USD3 collateral
- **Leverage-based:** Reassess if Morpho debt against USD3/PT-USD3 exceeds $75M, any liquidation over $1M occurs, or the largest non-Pendle sUSD3 holder (21.67%) starts a cooldown on more than half its position
- **Buffer-based:** Reassess if the combined sUSD3 + Insurance Fund buffer falls below 6% of the outstanding borrow book (currently ~7.7%)
- **Policy-based:** Reassess if markdown is activated for any borrower, non-empty repayment obligations are posted, or `MIN_SUSD3_BACKING_RATIO` becomes nonzero (each re-arms audit findings 3Jane classifies as dormant)
- **Audit-based:** Reassess if additional audits are completed or a bug bounty is established (could improve score)
- **Dependency-based:** Reassess on any Erebor, originator, Aave V3, or Hypernative security or solvency event
- **LCC-based:** Reassess on the first opened call and first successful funding; any `ringFencedLiquidity` that remains unreleased for more than one epoch; any staker default/slash/auction event; or any margin-oracle rotation

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 4, 2026](https://github.com/yearn/risk-score/pull/77) | 3.5 | Initial assessment |
| [July 3, 2026](https://github.com/yearn/risk-score/pull/168) | 3.4 | Reassessment after April 2026 emergency shutdown |
| [September 5, 2026](https://github.com/yearn/risk-score/pull/444) | 3.46 | Reassessment: thinner loss buffer, higher utilization; LCC launch noted but not risk-scored (deposit path disabled at snapshot) |
| [November 30, 2026](https://github.com/yearn/risk-score/pull/562) | 3.92 | 99% of USD3 is lent to 3Jane's own origination account funding off-chain fintech loans, and a ~$20M run emptied the redemption buffer on November 22. Governance 3.0 → 4.0 (weakest-link rule, no onchain change); Programmability 4 → 4.5; Dependencies 4 → 4.5; Collateralization 4.75 → 4.5; Provability 3.5 → 4.0; Liquidity 2.5 → 4.0. |
