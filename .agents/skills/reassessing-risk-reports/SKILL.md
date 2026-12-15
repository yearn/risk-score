---
name: reassessing-risk-reports
description: Focused procedure for refreshing existing risk reports by validating mutable onchain roles, proxy implementations, TVL, strategy allocations, and other current-state data without rewriting the full assessment.
---

# Reassessing risk reports

## Contents

- [Check current state](#check-current-state)
- [Rubric changes](#rubric-changes)
- [Editing](#editing)
- [Self-review](#self-review)

Refresh `reports/report/<slug>.md` in place. Follow [AGENTS.md](../../../AGENTS.md).
Re-derive static background only when verified changes justify it. Re-derive a
score when verified facts changed or when the rubric changed since the last
assessment (see [Rubric changes](#rubric-changes)).

## Check current state

Read the report end-to-end and extract its mutable claims and reassessment
triggers. Verify:

- Privileged roles and holders, timelock delays, proxy implementations/admins,
  and mint-authority paths with [onchain verification](../verifying-onchain-data/SKILL.md).
- The material permission inventory and weakest-link conclusion: recheck
  direct fund-moving powers, role-admin and upgrade paths, effective Safe
  thresholds, timelock bypasses, caps, and assets exposed. Update the conclusion
  when a holder, control path, or enforceable limit changes; mark incomplete
  re-enumeration `TODO` rather than treating old holders as current. If the
  report lacks the template's Critical Permission Paths and Weakest Link
  section, add it, covering only permissions that can cause a material loss;
  mark contracts you could not enumerate `TODO`.
- Multisig changes using the [governance standard](../verifying-onchain-data/references/governance.md).
- TVL and trend: `uv run reports/scripts/fetch_defillama_tvl.py <slug> --days 30`.
- Strategy/farm/collateral allocations and report-specific monitoring values:
  deposit/debt limits, redemption liquidity, queues, and active/queued strategies.
  Prefer onchain getters documented in the report. For ERC-4626 dependencies,
  use asset/share conversions; for Yearn V3, check debt and debt limits as well
  as `totalAssets()`. Recompute allocation percentages and identify dust,
  revoked, matured, or disabled positions.

If allocations, dependencies, governance, proxies, or mint authority changed,
update the [graph](../generating-dependency-graphs/SKILL.md). Create a missing
graph when sufficient report evidence exists. For added, removed, or changed
cross-chain exposure, use the [bridge skill](../assessing-bridge-dependencies/SKILL.md)
to keep the index consistent.

When Yearn usage changes, maintain the external dependency list in
[reassessment.json](../../../reports/reassessment.json) under the
[eligibility rules](../../../reports/README.md#scheduled-reassessment). Include
approved but unfunded integrations; remove an entry only when no qualifying
Yearn use remains. Yearn asset reports named `yearn-*.md` are included automatically.

## Rubric changes

List the scoring-rule commits since the report's latest Assessment History date:

```bash
git log --since="<latest history date>" --oneline -- reports/TEMPLATE.md reports/README.md
```

Read each diff and re-apply the changed rules: critical gates first, then every
affected subcategory. A score that holds only because it was last set under an
older rule is not "unchanged." In particular, check the weakest path from
Critical Permission Paths and Weakest Link against the Total centralization
gate and the Governance row. Custody EOAs holding deposits, and zero-delay
fund-moving powers, count even when upgrades are timelocked. Recheck MPC wallets
against the template's MPC wallet rule, read their current balances, and
follow up on any pending quorum validation.

## Editing

- Preserve structure and update affected sections in place. When the audit
  table changes, recheck findings and Known Issues that came from older audits
  against the newer scopes; date and attribute any that remain, or fold them
  into a scope `TODO`.
- Claims with "every", "only", "all", or "none" need a check on each item, such
  as each target's admin delay or each role's holders. Otherwise name the items
  you checked. Describe current facts
  without change narration or a changelog; put snapshot provenance in the header.
- Keep the original assessment date and one latest update date:
  `- **Assessment Date:** May 27, 2026 (Updated: June 17, 2026)`.
  Never overwrite the original date or stack update dates; the site reads both.
- Maintain [Assessment History](../../../reports/TEMPLATE.md#assessment-history)
  using the template's rules.
- Keep incidents, depegs, and large historical TVL changes as dated facts in
  Historical Track Record, not comparisons with the previous assessment.
- Change scores only under the [scoring framework](../../../reports/README.md).
  If a score changes because the rubric changed rather than the protocol, say
  so in the Assessment History notes, e.g. `Rescored under weakest-link
  governance rule; no onchain change`.
  Update dependent summaries, final tier, concentration discussion, and
  graph-related appendices when their supporting facts change.

## Self-review

Before opening the PR, apply the [review skill](../reviewing-risk-reports/SKILL.md)
in a separate review pass over the finished report, graph, and bridge changes.
Give a separate reviewer the slug, snapshot block, and files when one is available.
Fix each confirmed finding or explain its disposition in the PR summary. Rerun validation.

In the task/PR summary, give the snapshot date, changed facts, graph status,
unchanged critical controls, score changes, self-review outcome, and remaining
unverified facts.
