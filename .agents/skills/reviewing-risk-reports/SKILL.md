---
name: reviewing-risk-reports
description: Procedure for reviewing an existing Yearn risk report for factual correctness, evidence quality, unsupported claims, scoring consistency, and missing monitoring detail.
---

# Reviewing risk reports

Review `reports/report/<slug>.md`. Return findings; edit only if the user asks
for corrections. Follow [AGENTS.md](../../../AGENTS.md).

## Check

- Scope and evidence. Check each material claim against the intended use and
  each score against its cited evidence. When evidence moves out of the report,
  flag any retained figure that lacks a link to the source. Prefer the shortest
  correction that makes the claim verifiable.
- Length, against the template's writing rules. Flag repeated facts, details
  outside the assessed scope, dated snapshot sections or change narration,
  figures more precise than the claim needs, copied rubric or tier tables, a
  Reassessment Triggers or Contract Addresses section, a separate Critical
  Risks list, a Snapshot header longer than a date, a Monitoring section
  that repeats getters or limits the monitoring file holds, and reports over
  300 lines.
  Also flag raw hex in prose where a named link would do, non-material
  emergency roles listed as permission-table rows, exit mechanics outside
  Liquidity Risk, and template tags or comments (`[If Applicable]`) left in
  headings. For each, propose the cut, not just the finding.
- Template migration. A reassessed report must follow the current template
  structure throughout, per the reassessment skill's
  [Template migration](../reassessing-risk-reports/SKILL.md#template-migration)
  step: gate checkboxes, Key Strengths before Key Risks, a separate Governance
  section, or any dropped section is a finding. Older reports not yet
  reassessed are noted for their next reassessment, not failed.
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
  conclusion, but not a code-limited pause or emergency role; distinguish verified absence from
  incomplete enumeration. Check that bounded roles were tested for setter
  control, price manipulation, and repeated-call losses. If an existing
  report lacks the Critical Permission Paths and Weakest Link section, note it
  for the next reassessment rather than failing the review.
- Applicable sections, critical gates, exception status, category scores, weighted
  total, and tier against the [template](../../../reports/TEMPLATE.md) and
  [scoring framework](../../../reports/README.md). Check that the header,
  calculation, assessment history, and PR summary agree. Flag protocol-level
  subscores (audits, track record) that disagree with a sibling report (same
  assessed protocol code) without a stated reason, and an underlying
  protocol's record or governance scored in the Historical or Governance row
  instead of under Dependencies (dependency paths still count for the Total
  centralization gate). Check the Total
  centralization gate and the Governance row against the weakest path,
  including custody EOAs and zero-delay fund-moving powers, and against
  scoring-rule commits made since the report's last history date. For each MPC
  wallet counted as a multisig, check the evidence for all three conditions of
  the [MPC wallet rule](../../../reports/README.md#mpc-wallet-rule), and that
  the report carries its validation notice.
- Monitoring. The report's Monitoring section is the template's three lines;
  the detail is in the monitoring file. Run
  `uv run scripts/verify_monitoring_params.py <slug>` and check the file
  against the [monitoring skill](../generating-monitoring-files/SKILL.md).
  Flag a graph with no holder and delay tags (nothing checks coverage without
  them), an `unwatched` power that can cause a material loss or block exits,
  a zero-delay row of Critical Permission Paths with no entry and no
  "(not monitored)" mark, an entry for a setting only a timelock can change, a
  queue event that timelock never emits, a collateral check that reads
  through the oracle it should detect, a `history` limit with no count or one
  already breached at the snapshot, a `live` status the monitoring repository
  does not confirm, a "Not covered" line that omits a `not-monitored` or
  `planned` entry, and dependency internals that are not a loss or exit path.
  An older report without a monitoring file keeps its table; note it for the
  next reassessment.
- Oracle dependencies: for Chainlink feeds, the published market-risk tier for
  the exact feed and chain.
- Companion graph consistency with contracts, allocations, and mint authority.
  Check bridge-index coverage using the [bridge skill](../assessing-bridge-dependencies/SKILL.md).
- Companion flows file, when present: run
  `uv run scripts/verify_flow_params.py <slug>` and check that the report's
  fees, delays, caps and exit paths agree with the route cards. Flag a route
  without the liquidity, cap or pause blocker the report describes, an
  `active` blocker without evidence, a protocol's stated maximum used as a
  `limit`, and a wrapper or module rate shown as 1:1 when it is not. A new
  report whose exit has more than one step or a delay needs a flows file
  ([fund-flows skill](../generating-fund-flows/SKILL.md#when-a-flows-file-is-needed)).

## Output

Findings first, ordered by severity. Each needs file/section, the claim at issue,
evidence, and a concrete correction. Separate confirmed errors from facts you
could not verify. If no findings are established, say so and state verification
limits.
