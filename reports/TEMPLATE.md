# Protocol Risk Assessment: [Protocol Name]

- **Assessment Date:** [Month Day, Year]
<!--
  Keep the ORIGINAL assessment date here. When a report is reassessed/updated,
  do NOT overwrite it — append the latest date in parentheses using the
  "Updated:" prefix, showing ONLY the single most recent date:
    - **Assessment Date:** March 20, 2026 (Updated: July 31, 2026)
  The website reads both: the earliest date becomes "Original", the latest
  becomes "Latest", and the page is tagged "Updated report". Overwriting the
  single date loses that history and the report shows as brand new.
-->
- **Token:** [Token Name]
- **Chain:** [Chain Name]
- **Token Address:** [`[Token Address]`]([Token Explorer Link])
- **Final Score: X/5.0**
<!-- Status: omit this line entirely for normal/active reports. See the Status comment below. -->
<!-- Visibility: omit this line entirely for listed reports. See the Visibility comment below. -->

<!--
Visibility field (optional — omit for listed reports):
  Add a "- **Visibility:** Hidden" line to keep a report out of the site's
  listings: the /reports/ index, the homepage highlights, and the report count
  shown on the site. The report is unlisted, not unpublished — its
  /report/<slug>/ page, OG image, graph page and bridge rows still build, so a
  direct link keeps working and nothing else on the site degrades. Remove the
  line to list it again.
-->

<!--
Status field (optional — omit for active reports):
  Add a "- **Status:** <TAG>" line only when a report is an exception. The
  taxonomy is:
    - GATED   — score is retained but was capped by a critical gate (e.g. no
                audit) rather than earned organically. Keep the numeric
                "Final Score: X/5.0"; the site shows it with an amber GATED chip.
    - HACKED  — confirmed exploit / unbacked mint / realized loss event.
    - DEAD    — deprecated, wind-down, or discretionary-only redemption.
  HACKED and DEAD are "terminal": a realized event supersedes a forward-looking
  score, so set the header to "- **Final Score: N/A**" (the site renders these
  off the 1–5 scale under a separate "Not Rated" section). Retain the gate/
  override derivation in the Risk Score Assessment section for the record.

Assessment Date format:
  - Use full English month name and four-digit year, e.g. "March 4, 2026".
  - When a report is reassessed, append the latest update date in parentheses
    with the "Updated:" prefix, showing ONLY the single most recent date:
        **Assessment Date:** February 8, 2026 (Updated: March 22, 2026)
    Do NOT stack multiple dates or add prose like "rechecked," "reassessed,"
    or "corrected" — collapse all prior updates into the single latest date.
  - Scheduled reassessment covers yearn-*.md reports automatically and external
    dependencies listed in reports/reassessment.json. When authoring or updating
    an external report, add its slug if Yearn uses it or has approved an unfunded
    integration; remove it when no qualifying Yearn use remains. Keep the list
    sorted and unique and document the Yearn use in the report or PR.
  - For eligible reports, reassessment-scan uses the latest date on this line
    against its 60-day threshold. Other reports can still have manual time-based
    or event-based review triggers; these do not imply scheduled GitHub issues.
-->


## Overview + Links

Explain what the protocol does, its usage, and yield sources.

**Links:**

- [Protocol Documentation](URL)
- [Protocol Dashboard/App](URL)
- [GitHub Repository](URL)
- [Security/Audits Page](URL)
- [Third-Party Analysis](URL) - LlamaRisk, etc.

## Audits and Due Diligence Disclosures

- List all audits with firm names, dates, and links to reports
- How complex is the onchain smart contract architecture?
- Are there any unresolved findings from audits?

### Bug Bounty `[If Applicable]`

- Bug bounty program link, platform (Immunefi, Code4rena, HackerOne, Sherlock, Cantina, or self-hosted), and maximum payout. Search [bugbounty.fyi](https://bugbounty.fyi/) for self-hosted programs (e.g. `https://bugbounty.fyi/programs/<protocol>`) before reporting that none exists
- Check if the protocol is using Safe Harbor build by SEAL team. Try using [website](https://safeharbor.securityalliance.org/) to check if the protocol is using it.

## Historical Track Record

- How long has the protocol been in production?
- Past security incidents or exploits? How were they handled?
- TVL history, stability, and volatility patterns
- Any concentration risk from large depositors?
- Any historical peg deviations or depegging events?

## Funds Management

- Is the protocol delegating funds to other protocol/s? If so, which ones?
- How will we monitor changes in funds delegation?

### Accessibility `[If Applicable]`

- Who can mint/redeem the token? Anyone or whitelisted addresses?
- Is minting/redeeming atomic in a single transaction?
- Are there fees, rate limits, or cooldown periods?

### Token Mint Authority

Enumerate every address that can mint the assessed token, and the mechanism that gates them. Treat any address with mint authority as part of the trust surface even if it is intended only for a narrow purpose. Onchain enumeration procedure: see [onchain verification](../.agents/skills/verifying-onchain-data/SKILL.md#permission-and-mint-authority-enumeration-workflow).

**Mint mechanism:** [Open mint via collateral deposit / Role-gated AccessControl / Whitelist mapping / Ownable / Custodial bridge / Other — describe]

**Mint requires backing:** [Yes — collateral must transfer in same tx / No — minter can issue unbacked tokens]

**Per-address mint authority** (verified onchain on [date], from token contract `0x…`):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| [`0x…`](etherscan link) | ✓ | ✓ | `MINTER_ROLE` | Multisig, 3/5, named signers |
| [`0x…`](etherscan link) | ✓ | — | `mintList` entry | Bridge contract (e.g. Wormhole NTT) |

**Rate limits / supply caps:** [None / Max mint per block of X / Global supply cap of Y / Per-minter caps — describe]

**Backing check at mint time:** [Atomic — minter must deposit collateral in same tx / Deferred — backing settled offchain / None — minter can issue unbacked tokens]

See `reports/report/mezo-musd.md` for a worked example.

### Collateralization

- Is it collateralized onchain?
- What is the collateral quality? Which assets are accepted?
- What are the over-collateralization and maintenance ratios?
- Are liquidations onchain? What peg stability mechanisms exist?
- If funds are controlled by an EOA, multisig, or custodian, are the possible actions on those funds explicitly disclosed?
- What are the reserves used for? What risk level are the strategies?
- Does the system require risk curation (e.g., max mintable caps, liquidation thresholds)? If yes, who manages it?

### Provability

- How easy is it to prove that reserves exist where documentation claims?
- If yield-bearing, how is the yield calculated? onchain or offchain? Can anyone compute it?
- How does onchain reporting work? Is the exchange rate computed programmatically or updated by a privileged role?
- If collateral is offchain, how transparent is the team? How frequently are reserves verified?
- Are there third-party verification mechanisms? (Chainlink PoR, Merkle proofs, custodian attestations)

(Mint-authority enumeration and unbacked-mint risk are captured in the *Token Mint Authority* subsection above.)

## Liquidity Risk

- What is the exit liquidity for the token?
- onchain liquidity depth across DEXes
- Slippage analysis for different redemption sizes
- Redemption mechanism: Direct (1:1 with collateral) vs market-based?
- Are there withdrawal queues or delays? If so, how do they work? (ordering, processing, yield during queue)
- Historical liquidity during market stress periods
- Can large holders exit without significant price impact?

## Centralization & Control Risks

### Governance

- Are the contracts upgradable? Define the owner, multisig, or timelock.
- Multisig threshold (N/M)? Timelock delay? Don't validate onchain multisig signers, just check docs.
- Are there privileged roles capable of causing serious harm to token holders?
- Can governance pause, freeze, or seize user funds?

### Critical Permission Paths and Weakest Link

A **material loss** is a loss of the collateral or main asset that users
deposited. Inventory every permissioned role on contracts that hold, account
for, or can move those deposits, including token, vault, strategy, custody,
redemption, oracle, bridge, proxy, access manager, and critical dependencies.
For each capability that can cause a material loss, trace both direct callers
and indirect controllers who can grant the role, change its constraints, or
upgrade the implementation. Follow the
[onchain verification procedure](../.agents/skills/verifying-onchain-data/SKILL.md#permission-and-mint-authority-enumeration-workflow).

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| [e.g. withdraw collateral via `Contract.function`] | [linked EOA, Safe, or contract; role admin and upgrade path] | [threshold, delay, caps, allowlist, or none] | [asset and verified amount, or `TODO` with getter] |

**Weakest credible path to material loss:** [Name the holder and the exact
direct or indirect action; explain why its effective approval threshold,
timelock, and code-enforced limits make it the least protected material path.
State the deposited assets at risk, with links to source and onchain evidence.
Name comparably weak paths if needed. If the inventory is incomplete, mark the
missing contracts or role history `TODO`; do not claim that no weaker path
exists.]

An EOA or low-threshold Safe that can move funds, mint unbacked tokens, change
an oracle, set loss-causing parameters (slippage tolerance, swap or recipient
allowlists, fees, strategy approvals), or acquire those powers must be called
out here and in Key or Critical Risks as warranted. An EOA may hold a
pause-only role: list it for liquidity and monitoring, but it cannot cause a
material loss and does not set the weakest link. A low-impact role does not
become a critical risk solely because an EOA holds it.

### Programmability

- How programmatic is the system? How much is handled by smart contracts vs manual intervention?
- If the protocol relies on vaults, how is PPS (price per share) defined? onchain or offchain accounting?
- Are there offchain dependencies for critical functions? (keepers, relayers, backends)

### External Dependencies

- What external protocols does this depend on?
- How critical are these dependencies? Would failure break core functionality?
- What oracle systems are used? Multiple sources or single point of failure? Is the oracle upgradeable?
- Are there fallback mechanisms if dependencies fail?
- Cross-chain or centralized infrastructure dependencies?

## Operational Risk

- Team transparency: public, known anons, or unknown? Reputation and track record?
- Documentation quality: complete, maintained, and clear?
- Legal structure: DAO, foundation, company? Jurisdiction?
- Incident response: documented plan? Previously tested?

## Monitoring

List key contracts and events to monitor. At minimum, cover governance changes and backing ratio.

- Key contract addresses to monitor, always define which addresses should be monitored.
- Critical values or events to watch like parameter changes, governance actions, redemption liquidity, collateral allocation.
- If protocol is using trenches or some kind of loss coverage define which contracts should be monitored to track the coverage ratio.
- Define which functions can be used to get specific data.
- If data can't be fetched onchain then fallback to using offchain data.
- Try to define threshold values.
- Recommended monitoring frequency, hourly, daily, weekly, etc.

## Appendix: Contract Architecture

Include an ASCII or text-based diagram showing the contract dependency graph. Group contracts by layer:

1. **Vault / Token Layer** — the assessed token contract, strategies, proxy admins
2. **Protocol Layer** — core protocol contracts (factories, kernels, markets, tranching)
3. **Underlying Layer** — external protocols, yield sources, oracles
4. **Governance** — multisigs, timelocks, access managers

Show the data/fund flow between layers. Note key admin powers and trust boundaries. This diagram should be created during the pre-assessment architecture mapping phase (see `skill.md`).

```
[Replace with actual architecture diagram]
```

---

## Risk Summary

### Key Strengths

- (3-5 bullet points summarizing the strongest aspects)

### Key Risks

- (3-5 bullet points summarizing the most significant concerns)

### Critical Risks `[If Any]`

- (Issues that could lead to loss of funds or protocol failure)

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

If ANY gate is triggered, the protocol automatically receives a score of **5** (High Risk).

- [ ] **Unverified contract source** - The assessed contract, or its implementation behind a proxy, is not source-verified on a public block explorer (bytecode cannot be independently reviewed)
- [ ] **No audit** - Protocol has not been audited by reputable firms
- [ ] **Unverifiable reserves** - Reserves cannot be verified onchain or through transparent attestation
- [ ] **Total centralization** - An EOA, or a multisig with fewer than 3 signers, holds a path to material loss: it can move deposited collateral or the main asset (including as the custody wallet that holds it), mint unbacked tokens, or set loss-causing parameters such as oracles, slippage, allowlists, or fees, or it can grant itself that power. Count an MPC wallet as a multisig only if it meets the MPC wallet rule below. Pause-only EOAs are exempt. Use the weakest path identified in Critical Permission Paths and Weakest Link, including custody or operating permissions outside the upgrade path.

**MPC wallet rule.** An MPC wallet looks like an EOA onchain. Treat it as a multisig with its documented threshold when all three conditions hold:

1. The MPC provider is named (e.g. Fireblocks, Fordefi).
2. The protocol documents a threshold of at least 3 signers for that wallet, or for a wallet class that clearly includes it.
3. A source other than the protocol's own docs, such as an auditor's report, ties the address to that provider.

If any condition is missing, treat the wallet as an EOA. Secure key storage (TEE, HSM) without a signer threshold does not qualify. Link the evidence for each condition. Give no credit for offchain policies: without a timelock or allowlist enforced onchain, score the path as having neither.

**An MPC quorum can't be confirmed onchain, so it must be validated offchain.** Onchain, a 3-of-5 MPC wallet and a single-key wallet look the same. Whenever the rule counts a wallet as a multisig, add this notice to Critical Permission Paths and Key Risks:

> **MPC quorum needs validation:** [wallet] is treated as [N-of-M] based on [source]. This can't be confirmed onchain. Validation: [evidence and date, or `TODO: ask the team for proof of the signing threshold and transaction policy`]. If the quorum is below 3 signers, the Total centralization gate applies.

Acceptable validation is evidence of the threshold itself, such as an auditor's test of it or the provider's policy configuration shared by the team. Watching someone log in or sign a transaction proves access, not the threshold. Pending validation doesn't trigger the gate, but recheck it at every reassessment.

**If ALL gates pass**, proceed to category scoring.

> **A triggered gate is not the same as a realized loss.** A gate on an
> otherwise-live protocol caps the score at 5.0 — set `Status: GATED` in the
> header and keep the number so it stays comparable on the scale. Reserve
> `N/A` / the "Not Rated" bucket for **terminal** states (`HACKED` / `DEAD`),
> where an actual exploit or wind-down has occurred. Do not let a gate flatten
> a distinguishable, still-live protocol into the same cell as a corpse — record
> the ungated weighted score in the reasoning so the underlying risk stays
> visible.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits & Security Reviews**

| Score | Audit coverage | Bug bounty |
|-------|-----------------|------------|
| **1** | 3+ audits by top firms | Active, max payout >$1M |
| **2** | 2+ audits by reputable firms | Max payout >$200K |
| **3** | 1 audit by reputable firm | Bounty program present |
| **4** | 1 audit by lesser-known firm or dated | Minimal or no bounty |
| **5** | No audit (CRITICAL GATE) | — |

- Simple contract surface scores better than highly complex ones

**Subcategory B: Historical Track Record**

| Score | Time in production | Scale (TVL) |
|-------|-------------------|-------------|
| **1** | >2 years | Sustained >$100M |
| **2** | 1–2 years | >$50M |
| **3** | 6–12 months | >$10M |
| **4** | 3–6 months | <$10M |
| **5** | <3 months | No meaningful TVL |

**Audits & Historical Score = (Audits + Historical) / 2**

**Score: X/5** - [Justification]

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

| Score | Contract Upgradeability | Timelock | Privileged Roles |
|-------|------------------------|----------|-----------------|
| **1** | Immutable or fully decentralized DAO | 48h+ timelock on critical operations | Multisig above 3/5 threshold, no EOA roles. Multi-party approval required |
| **2** | Multisig 7/11+ with timelock | 24-48 hours | Limited roles, cannot seize funds |
| **3** | Multisig 5/9 with timelock | 12-24 hours | Some powerful roles, constrained by timelock |
| **4** | Multisig 3/5 or low threshold | <12 hours | Powerful admin roles with limited constraints |
| **5** | EOA or <3 signers (CRITICAL GATE) | No timelock | Unlimited admin powers |

- **Timelock** is measured on the path that can change the protocol - upgrades, role changes, and parameter authority - end-to-end from proposal to execution. A 48h delay clears the score-1 bar on its own; there is no extra credit above it.
- Operational roles (moving funds between already-approved strategies, pausing, keeper calls such as rebase or harvest) are scored in **Subcategory B: Programmability** only when the bounded-role checks show their cumulative loss stays immaterial. Cumulative loss is immaterial only when code bounds it: a rate limit, cooldown, cumulative or per-period loss cap, or an oracle-based slippage reference the caller cannot set. Unbounded repeated calls are a material path. An EOA may hold a pause-only role without triggering the critical gate. Score this subcategory on the weakest path to a material loss (see Critical Permission Paths and Weakest Link): who can change the protocol itself, move deposited funds outside those constraints, set the constraints (slippage tolerance, swap or recipient allowlists, oracles, fees, strategy approvals), or cause material cumulative loss through repeated in-bounds calls. If an EOA or fewer than 3 signers hold such a path, apply the critical gate.
- Score the row that matches the weakest path's holder and delay, not the upgrade path's. A 3-of-5 Safe with a zero-delay power to move deposits is row 4 even if upgrades sit behind a 48h timelock, and so is a 3-of-5 MPC wallet accepted under the MPC wallet rule. Name that row in the justification.

**Subcategory B: Programmability**

| Score | System Operations | PPS/Rate Definition |
|-------|------------------|---------------------|
| **1** | Fully programmatic | Calculated onchain algorithmically |
| **2** | Mostly programmatic with minor admin input | onchain with some parameters |
| **3** | Hybrid onchain/offchain operations | onchain but reliant on admin updates |
| **4** | Significant manual intervention required | Offchain accounting with periodic reporting |
| **5** | Fully custodial/centralized operations | Admin-controlled rate, no transparency |

**Subcategory C: External Dependencies**

| Score | Protocol Dependencies | Criticality |
|-------|----------------------|-------------|
| **1** | No external dependencies | N/A |
| **2** | 1-2 blue-chip dependencies | Non-critical |
| **3** | 2-3 established protocol dependencies | Some critical functions depend on them |
| **4** | Many or newer protocol dependencies | Critical functionality depends on them |
| **5** | Single point of failure dependency | Failure breaks entire protocol |

**Centralization Score = (Governance + Programmability + Dependencies) / 3**

**Score: X/5** - [Justification]

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

| Score | Backing | Collateral Quality | Verifiability |
|-------|---------|-------------------|---------------|
| **1** | 100%+ onchain, over-collateralized | Blue-chip assets (ETH, WBTC, stablecoins) | Real-time onchain verification |
| **2** | 100% onchain collateral | High-quality DeFi assets (LSTs, major LPs) | onchain with some complexity |
| **3** | 100% collateral, some offchain | Mixed quality or newer protocols | Periodic custodian attestation |
| **4** | Partially collateralized or custodial | Lower-quality or illiquid assets | Opaque or infrequent reporting |
| **5** | Uncollateralized or unverifiable (CRITICAL GATE) | Unknown or very high-risk assets | No verification possible |

**Subcategory B: Provability**

| Score | Reserve Transparency | Reporting Mechanism | Third-Party Verification |
|-------|---------------------|--------------------|-----------------------|
| **1** | Fully onchain, anyone can verify | Programmatic, real-time | Multiple verification sources |
| **2** | Mostly onchain, some offchain | onchain with periodic updates | Single reliable source |
| **3** | Hybrid onchain/offchain | Manual reporting by admins | Known custodian attestation |
| **4** | Primarily offchain | Infrequent reporting | Self-reported only |
| **5** | Opaque, cannot verify | No reporting | No verification |

**Funds Management Score = (Collateralization + Provability) / 2**

**Score: X/5** - [Justification]

#### Category 4: Liquidity Risk (Weight: 15%)

| Score | Exit Mechanism | Liquidity Depth | Large Holder Impact |
|-------|---------------|----------------|---------------------|
| **1** | Direct 1:1 redemption, instant | >$10M, <0.5% slippage | Full exit with <0.5% impact |
| **2** | Direct redemption with minor delays | >$5M, <1% slippage | Exit with <1% impact over 1-3 days |
| **3** | Market-based or short queues | >$1M, 1-3% slippage | 3-7 days for full exit |
| **4** | Withdrawal queues or restrictions | <$1M, >3% slippage | >1 week or >10% impact |
| **5** | No clear exit mechanism | No liquidity | Cannot exit without massive losses |

- Maintained liquidity during major drawdowns: -0.5
- Throttle mechanisms delaying large exits: +0.5
- Same-value assets can accept higher exit times

**Score: X/5** - [Justification]

#### Category 5: Operational Risk (Weight: 5%)

| Score | Team Transparency | Documentation | Legal/Compliance |
|-------|------------------|---------------|-----------------|
| **1** | Fully doxxed or well-known, established reputation | Excellent, comprehensive | Clear legal structure |
| **2** | Mostly public or known anons | Good, mostly complete | Established entity |
| **3** | Mixed unknown and known anons | Adequate, some gaps | Uncertain structure |
| **4** | Mostly unknown, limited info | Poor or outdated | No clear legal entity |
| **5** | Fully unknown, no reputation | No documentation | No legal structure |

**Score: X/5** - [Justification]

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | X | 20% | X |
| Centralization & Control | X | 30% | X |
| Funds Management | X | 30% | X |
| Liquidity Risk | X | 15% | X |
| Operational Risk | X | 5% | X |
| **Final Score** | | | **X/5.0** |

**Optional Modifiers:**
- Protocol live >2 years with no incidents: **-0.5**
- TVL maintained >$500M for >1 year: **-0.5**
- Final score capped at 1.0 minimum and 5.0 maximum

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.00–1.49** | **Minimal Risk** | Approved, high confidence |
| **1.50–2.49** | **Low Risk** | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | Approved with enhanced monitoring |
| **3.50–4.49** | **Elevated Risk** | Limited approval, strict limits |
| **4.50–5.00** | **High Risk** | Not recommended |
| **N/A** | **Not Rated** | Terminal — do not use (exploited or wound down) |

Record the Final Score to two decimals, rounded down (1.475 → 1.47); never
round it to one decimal. Boundaries are lower-inclusive: a Final Score of
exactly 2.50 is Medium Risk.
The site shows scores rounded down (two decimals; one on the home page and reports list).

**Final Risk Tier: [TIER]**

<!--
Not Rated: for terminal reports (Status: HACKED / DEAD), set Final Score to
"N/A" and Final Risk Tier to "Not Rated". These are excluded from the numeric
1–5 ranking and grouped separately on the site.
-->



---

## Reassessment Triggers `[If Applicable]`

- **Time-based**: Reassess in [X months]
- **TVL-based**: Reassess if TVL changes by more than [X%]
- **Incident-based**: Reassess after any exploit, governance change, or collateral modification

## Assessment History

<!--
  If history is absent, seed the original assessment before adding the update.
  One row per PR, oldest first. Add a row for each reassessment PR. If you
  correct the report within the same PR, update that PR's row in place — do
  not append a new row. The website renders this table at the bottom of the
  report so score changes are traceable over time. Keep the date format
  consistent with the header "Assessment Date". Score is the Final Score at that
  point in time (or the status tag, e.g. HACKED, for Not Rated reports).

  Use exactly three columns: | Date | Score | Notes |. The Date cell is a
  hyperlink to the PR (e.g. `[July 13, 2026](https://github.com/.../pull/313)`).
  Do not add a separate PR column.

  Keep Notes to at most three short sentences: the main changed facts, then
  the category score changes (e.g. `Liquidity 2.5 → 3.0; Governance held`).
  Put supporting detail, addresses, and evidence in the report body and the PR
  description, not in this table.
-->

| Date | Score | Notes |
| --- | --- | --- |
| [Month Day, Year] | [X.X] | Initial assessment |
