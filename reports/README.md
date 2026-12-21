# Protocol & Asset Risk Reports

This directory contains Yearn's risk assessment framework for evaluating protocols and assets before integration with Yearn vaults.

## Framework Purpose

The risk framework provides a structured approach to evaluating the safety and reliability of DeFi protocols and assets. It covers technical, operational, and organizational risks that could impact user funds.

**All assessments—protocols, assets, tokens—use the same template and scoring methodology.**

## File Structure

```
reports/
├── TEMPLATE.md           # Risk assessment template (rubric is in this README)
├── README.md             # This file
├── reassessment.json     # External dependencies eligible for scheduled reassessment
├── report/               # All risk assessments
│   ├── reserve-ethplus.md      # Example: ETH+ asset
│   ├── origin-arm.md           # Example: Origin ARM protocol
│   ├── infinifi.md             # Example: InfiniFi protocol
│   └── ...
├── graph/                # Dependency graph YAML, one per report slug
├── flows/                # Fund-flow YAML (deposit/exit routes), where a report needs one
└── scripts/              # Report-specific data-fetching scripts
```

Authoring procedures: [shared agent skills](../AGENTS.md#shared-skills-and-commands).

## Scheduled Reassessment

The weekly [reassessment workflow](../.github/workflows/reassessment-scan.yml)
automatically includes every `report/yearn-*.md` asset report and the external
dependency slugs in [reassessment.json](reassessment.json). Include external
protocols/assets used by Yearn, including collateral, infrastructure with a
documented integration, and approved integrations that are currently unfunded.
A requested or completed assessment alone does not qualify an external report.

The scanner keeps its existing 60-day threshold, assessment-date parsing, terminal
status exclusions, and open-issue deduplication. Reports outside this scope remain
available on the website but do not generate scheduled reassessment issues. The
list itself is used only by automation and is not rendered on the website.

To change external eligibility, add or remove a report slug (the filename under
`report/` without `.md`). Keep entries sorted and unique; do not list `yearn-*`
reports, which are discovered automatically. Invalid slugs, duplicates, unsorted
entries, and malformed lists fail before GitHub operations. An empty array leaves
only Yearn asset reports eligible.

CI validates the list whenever reports are added, renamed, removed, or edited,
as well as when the list itself changes. A missing or unreadable report at runtime
is logged as an error; the scanner processes the remaining reports and returns a
failure status afterward. Live scans flag open reassessment issues whose slugs
have left the scope for manual review and closure.

The scope is based on existing assessments and confirmed Yearn integration context:

- The `yearn-*` reports cover Yearn's own assessed vaults and are discovered automatically.
- `3jane-usd3`, `cap-stcusd`, and `sky-usds` are funded dependencies in
  [yvUSD](report/yearn-yvusd.md#strategy-protocol-dependencies-with-existing-reports).
  Cap and Sky also appear in [yvUSDC-1](report/yearn-yvusdc.md).
- `infinifi`, `maple-syrupusdc`, and `origin-ousd` are approved but unfunded
  integrations in [yvUSD](report/yearn-yvusd.md#active-but-unfunded-10-all-at-0-debt).
- `flex` covers the [Flex allocator and lending markets](report/flex.md) used by Yearn.
- `paxos-usdg` covers [USDG](report/paxos-usdg.md), used by Yearn on Robinhood Chain
  as confirmed in the scope request.

Maintain this list when Yearn integrations are added or removed, including uses
outside the currently assessed vaults. External eligibility is maintained manually;
it is not live exposure discovery. Revoked integrations and historical incident
references alone do not qualify. Preview eligible stale reports locally:

```bash
DRY_RUN=true uv run scripts/check_stale_reports.py
```

Dry runs make no GitHub calls and require no `gh` authentication. They do not check
existing issues, so the preview can include reports that already have open issues.

## Scoring

Copy [TEMPLATE.md](TEMPLATE.md) to `reports/report/<slug>.md`, check the critical
gates first, then score each category with the [rubric](#scoring-rubric) below.
Reports record scores and justifications only; they do not copy the rubric.

| Category | Weight | What it evaluates |
|----------|--------|-------------------|
| Audits & Historical Track Record | 20% | Security posture, code quality, past performance |
| Centralization & Control Risks | 30% | Governance, programmability, external dependencies |
| Funds Management | 30% | Collateralization, provability, asset control |
| Liquidity Risk | 15% | Exit mechanisms and market depth |
| Operational Risk | 5% | Team, documentation, and processes |

Each category receives a score from 1-5 (1 = safest, 5 = highest risk), which are then weighted to produce a final risk score and tier classification.

Governance is scored on the assessed protocol's own weakest permission path to
a material loss: a loss of the collateral or main asset users deposited.
Control held in an underlying protocol is scored under External Dependencies. An EOA may hold a pause-only
role without triggering the critical gate, and an emergency role held by a
low-threshold Safe is scored the same way when it cannot upgrade, grant roles,
or send funds elsewhere; an EOA that can move deposits or set
loss-causing parameters such as slippage, allowlists, oracles, or fees triggers
it. An MPC wallet counts as a multisig only when it meets the
[MPC wallet rule](#mpc-wallet-rule); otherwise it counts as an EOA. Rubric changes apply to an existing report at its next reassessment, and a
score change caused only by a rubric change is noted in its Assessment History.

### Scoring Rubric

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

#### Critical Risk Gates

If ANY gate is triggered, the protocol automatically receives a score of **5** (High Risk).

- **Unverified contract source** - The assessed contract, or its implementation behind a proxy, is not source-verified on a public block explorer (bytecode cannot be independently reviewed)
- **No audit** - Protocol has not been audited by reputable firms
- **Unverifiable reserves** - Reserves cannot be verified onchain or through transparent attestation
- **Total centralization** - An EOA, or a multisig with fewer than 3 signers, holds a path to material loss: it can move deposited collateral or the main asset (including as the custody wallet that holds it), mint unbacked tokens, or set loss-causing parameters such as oracles, slippage, allowlists, or fees, or it can grant itself that power. Count an MPC wallet as a multisig only if it meets the [MPC wallet rule](#mpc-wallet-rule). Pause-only EOAs are exempt. Use the weakest path identified in Critical Permission Paths and Weakest Link, including custody or operating permissions outside the upgrade path, and dependency paths that can take a material share of deposits.

**If ALL gates pass**, proceed to category scoring. In the report, write "All gates pass." or list only gates that fail or pass pending an unverified fact (see the template); do not copy these descriptions.

> **A triggered gate is not the same as a realized loss.** A gate on an
> otherwise-live protocol caps the score at 5.0 — set `Status: GATED` in the
> header and keep the number so it stays comparable on the scale. Reserve
> `N/A` / the "Not Rated" bucket for **terminal** states (`HACKED` / `DEAD`),
> where an actual exploit or wind-down has occurred. Do not let a gate flatten
> a distinguishable, still-live protocol into the same cell as a corpse — record
> the ungated weighted score in the reasoning so the underlying risk stays
> visible.

##### MPC Wallet Rule

An MPC wallet looks like an EOA onchain. Treat it as a multisig with its documented threshold when all three conditions hold:

1. The MPC provider is named (e.g. Fireblocks, Fordefi).
2. The protocol documents a threshold of at least 3 signers for that wallet, or for a wallet class that clearly includes it.
3. A source other than the protocol's own docs, such as an auditor's report, ties the address to that provider.

If any condition is missing, treat the wallet as an EOA. Secure key storage (TEE, HSM) without a signer threshold does not qualify. Link the evidence for each condition. Give no credit for offchain policies: without a timelock or allowlist enforced onchain, score the path as having neither.

**An MPC quorum can't be confirmed onchain, so it must be validated offchain.** Onchain, a 3-of-5 MPC wallet and a single-key wallet look the same. Whenever the rule counts a wallet as a multisig, add this notice once, to Critical Permission Paths. Key Risks gets a one-line bullet that states the validation status and links to the notice:

> **MPC quorum needs validation:** [wallet] is treated as [N-of-M] based on [source]. This can't be confirmed onchain. Validation: [evidence and date, or `TODO: ask the team for proof of the signing threshold and transaction policy`]. If the quorum is below 3 signers, the Total centralization gate applies.

Acceptable validation is evidence of the threshold itself, such as an auditor's test of it or the provider's policy configuration shared by the team. Watching someone log in or sign a transaction proves access, not the threshold. Pending validation doesn't trigger the gate, but recheck it at every reassessment.

#### Category Scores

##### Category 1: Audits & Historical Track Record (Weight: 20%)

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

- Score the track record of the assessed protocol's code and team, not of one deployment. A vault, strategy or market deployed from that protocol's existing code (factory clone, new market on the same contracts) uses the protocol's time in production and protocol-wide TVL.
- A deployment's own age counts only when it runs new or materially changed code; say so in the justification. Underlying protocols' track records and market-specific risk (new collateral, concentration, a thin market) are scored under Funds Management, Dependencies and Liquidity, not here.

**Audits & Historical Score = (Audits + Historical) / 2**

##### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

| Score | Contract Upgradeability | Timelock | Privileged Roles |
|-------|------------------------|----------|-----------------|
| **1** | Immutable or fully decentralized DAO | 48h+ timelock on critical operations | Multisig above 3/5 threshold, no EOA roles. Multi-party approval required |
| **2** | Multisig 7/11+ with timelock | 24-48 hours | Limited roles, cannot seize funds |
| **3** | Multisig 5/9 with timelock | 12-24 hours | Some powerful roles, constrained by timelock |
| **4** | Multisig 3/5 or low threshold | <12 hours | Powerful admin roles with limited constraints |
| **5** | EOA or <3 signers (CRITICAL GATE) | No timelock | Unlimited admin powers |

- **Timelock** is measured on the path that can change the protocol - upgrades, role changes, and parameter authority - end-to-end from proposal to execution. A 48h delay clears the score-1 bar on its own; there is no extra credit above it.
- Operational roles (moving funds between already-approved strategies, pausing, keeper calls such as rebase or harvest) are scored in **Subcategory B: Programmability** only when the bounded-role checks show their cumulative loss stays immaterial. Cumulative loss is immaterial only when code bounds it: a rate limit, cooldown, cumulative or per-period loss cap, or an oracle-based slippage reference the caller cannot set. Unbounded repeated calls are a material path. An EOA or low-threshold Safe (e.g. 2/7) may hold an emergency role without triggering the critical gate or lowering this score, provided code limits it to pausing, shutting down, or returning funds to the vault or protocol, with no upgrade, role-grant, arbitrary-transfer, or loss-causing parameter power. Score this subcategory on the weakest path to a material loss (see Critical Permission Paths and Weakest Link): who can change the protocol itself, move deposited funds outside those constraints, set the constraints (slippage tolerance, swap or recipient allowlists, oracles, fees, strategy approvals), or cause material cumulative loss through repeated in-bounds calls. If an EOA or fewer than 3 signers hold such a path, apply the critical gate.
- Score the assessed protocol's own control paths. A power held in an underlying protocol is listed in Critical Permission Paths as a dependency path and scored under External Dependencies, unless the assessed protocol's own team controls it; only the Total centralization gate applies across both.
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

- Include each dependency's control (threshold, timelock) and track record here; they are not scored again in Governance or Historical.

**Centralization Score = (Governance + Programmability + Dependencies) / 3**

##### Category 3: Funds Management (Weight: 30%)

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

##### Category 4: Liquidity Risk (Weight: 15%)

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
- If executable depth is unverified, score Liquidity Depth and Large Holder Impact no better than 3 unless direct redemption covers the exit

##### Category 5: Operational Risk (Weight: 5%)

| Score | Team Transparency | Documentation | Legal/Compliance |
|-------|------------------|---------------|-----------------|
| **1** | Fully doxxed or well-known, established reputation | Excellent, comprehensive | Clear legal structure |
| **2** | Mostly public or known anons | Good, mostly complete | Established entity |
| **3** | Mixed unknown and known anons | Adequate, some gaps | Uncertain structure |
| **4** | Mostly unknown, limited info | Poor or outdated | No clear legal entity |
| **5** | Fully unknown, no reputation | No documentation | No legal structure |

#### Final Score

Final Score = sum of category score × weight, then any modifiers:

**Optional Modifiers:**
- Protocol live >2 years with no incidents: **-0.5**
- TVL maintained >$500M for >1 year: **-0.5**
- Final score capped at 1.0 minimum and 5.0 maximum
- Record each applied modifier as a signed row in the report's score table (see the template)

#### Risk Tier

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

### Key Principles

- **Evidence-Based**: Link to contracts, transactions, and documentation
- **Transparent**: Document both strengths and weaknesses
- **Actionable**: Focus on risks that can be monitored or mitigated
- **Living Document**: Update report as protocols evolve

## Risk Assessment Philosophy

### What We Look For

**Technical Safety**
- Audited and battle-tested code
- Onchain verifiability of reserves
- Programmatic operations (minimal admin intervention)
- Robust liquidation and peg stability mechanisms

**Organizational Maturity**
- Transparent team and operations
- Strong documentation and communication
- Proven incident response capabilities

**Systemic Resilience**
- Limited dependencies on external protocols
- Adequate liquidity for user exits
- Decentralized governance with appropriate safeguards
- Monitoring and alerting systems in place

### Red Flags

- Unverified contract source (bytecode cannot be independently reviewed)
- Unaudited or poorly audited code
- Unlimited admin powers without timelocks
- Opaque reserves or offchain dependencies
- History of incidents with poor response
- Insufficient liquidity for expected TVL
- Single points of failure in critical infrastructure

## Related Resources

- [Yearn Monitoring Scripts](https://github.com/yearn/monitoring)
- [Safe Multisig Monitoring](https://github.com/yearn/monitoring/blob/main/protocols/safe/main.py)
- [Job Definitions](https://github.com/yearn/monitoring/blob/main/automation/jobs.yaml)
