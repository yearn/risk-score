---
name: reviewing-risk-reports
description: Procedure for reviewing an existing Yearn risk report for factual correctness, evidence quality, unsupported claims, scoring consistency, and missing monitoring detail.
---

# Reviewing risk reports

Review `reports/report/<slug>.md`. Return findings; edit only if the user asks
for corrections. Follow [AGENTS.md](../../../AGENTS.md).

## Check

- Scope and evidence. Check each material claim against the intended use and
  each score against its cited evidence. Flag substantive repetition and
  details outside the assessed scope. When evidence moves out of the report,
  flag any retained figure that lacks a link to the source. Prefer the shortest
  correction that makes the claim verifiable.
- Unsupported, stale, contradictory, or inaccessible evidence; incorrect
  identifiers and missing `TODO` markers. Apply the report skill's
  [negative-claim checklist](../generating-risk-reports/SKILL.md#negative-claims-and-liquidity)
  before accepting assertions that functionality or liquidity does not exist.
- Mutable onchain facts: roles, proxy/admin addresses, parameters, supply and
  backing. Use [onchain verification](../verifying-onchain-data/SKILL.md) for
  disputed claims and [supply reconciliation](../generating-risk-reports/SKILL.md#investigation)
  when assessing backing completeness.
- Governance characterization and reassessment continuity under the
  [multisig standard](../verifying-onchain-data/references/governance.md).
- Completeness of the permission inventory across material fund and control
  paths. Check direct fund-moving powers and indirect paths through role grants,
  upgrades, and timelock bypasses. Verify that the report identifies the weakest
  credible path, its actual holder and safeguards, and the deposited funds
  exposed. Flag a material EOA or low-threshold Safe path omitted from the
  conclusion, but not an EOA pause-only role; distinguish verified absence from
  incomplete enumeration. Check that bounded roles were tested for setter
  control, price manipulation, and repeated-call losses. If an existing
  report lacks the Critical Permission Paths and Weakest Link section, note it
  for the next reassessment rather than failing the review.
- Applicable sections, critical gates, exception status, category scores, weighted
  total, and tier against the [template](../../../reports/TEMPLATE.md) and
  [scoring framework](../../../reports/README.md). Check that the header,
  calculation, assessment history, and PR summary agree.
- Concrete monitoring addresses, getters, thresholds, and observable triggers.
- Companion graph consistency with contracts, allocations, mint authority and
  material dependency facts such as a Chainlink feed's published tier. Check
  bridge-index coverage using the [bridge skill](../assessing-bridge-dependencies/SKILL.md).

## Output

Findings first, ordered by severity. Each needs file/section, the claim at issue,
evidence, and a concrete correction. Separate confirmed errors from facts you
could not verify. If no findings are established, say so and state verification
limits.
