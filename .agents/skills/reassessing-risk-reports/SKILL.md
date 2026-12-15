---
name: reassessing-risk-reports
description: Focused procedure for refreshing existing risk reports by validating mutable onchain roles, proxy implementations, TVL, strategy allocations, and other current-state data without rewriting the full assessment.
---

# Reassessing risk reports

## Contents

- [Check current state](#check-current-state)
- [Editing](#editing)

Refresh `reports/report/<slug>.md` in place. Follow [AGENTS.md](../../../AGENTS.md).
Re-derive static background or scores only when verified changes justify it.

## Check current state

Read the report end-to-end and extract its mutable claims and monitoring
thresholds. Verify:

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

## Editing

- Preserve structure and update affected sections in place. Describe current facts
  without change narration or a changelog. The header carries only the snapshot
  date (`- **Snapshot:** December 13, 2026`); block numbers, hashes and other
  provenance go in the PR. Shorten an existing long Snapshot line the same way.
  Replace superseded snapshots instead of adding dated sections beside them.
- Shrink as you go, following the template's writing rules: in each section you
  touch, cut repeated facts and over-precise figures. Delete copied rubric,
  scoring-guideline and tier tables, and any Reassessment Triggers section;
  move a still-useful trigger's getter and threshold into the Monitoring table.
  Drop a Contract Addresses section or architecture appendix once the
  dependency graph covers those contracts. Fold Critical Risks into Key Risks
  with a **Critical:** prefix, and collapse the Overview links into one line.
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

Fill the [PR template](../../../.github/pull_request_template.md): snapshot
date, changed facts, graph status, unchanged critical controls, score changes,
and remaining unverified facts. Detail cut from the report goes there.
