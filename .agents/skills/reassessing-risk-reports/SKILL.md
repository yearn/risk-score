---
name: reassessing-risk-reports
description: Focused procedure for refreshing existing risk reports by validating mutable onchain roles, proxy implementations, TVL, strategy allocations, and other current-state data, and migrating the report to the current template without re-deriving unchanged facts.
---

# Reassessing risk reports

## Contents

- [Check current state](#check-current-state)
- [Rubric changes](#rubric-changes)
- [Template migration](#template-migration)
- [Editing](#editing)
- [Self-review](#self-review)

Refresh `reports/report/<slug>.md` in place. Follow [AGENTS.md](../../../AGENTS.md).
Re-derive static background only when verified changes justify it. Re-derive a
score when verified facts changed or when the rubric changed since the last
assessment (see [Rubric changes](#rubric-changes)).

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
graph when sufficient report evidence exists. If the report has a flows file,
move it to the new snapshot and re-judge its blockers following the
[fund-flows skill](../generating-fund-flows/SKILL.md#reassessment); create a
missing one when the report meets
[its condition](../generating-fund-flows/SKILL.md#when-a-flows-file-is-needed).
If the report has a monitoring file, move it to the new snapshot and re-judge
its limits and statuses following the
[monitoring skill](../generating-monitoring-files/SKILL.md#reassessment);
create a missing one, which replaces the report's Monitoring table. For added, removed, or changed
cross-chain exposure, use the [bridge skill](../assessing-bridge-dependencies/SKILL.md)
to keep the index consistent. If collateral, allocations, or yield sources in
the asset's `scripts/dependencies/protocols.yaml` entry change, update the entry,
run `uv run scripts/dependencies/render.py json`, and commit the regenerated
`src/data/dependencies.json`.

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
against the [MPC wallet rule](../../../reports/README.md#mpc-wallet-rule), read
their current balances, and follow up on any pending quorum validation.

## Template migration

On every reassessment, bring the whole report to the current
[template](../../../reports/TEMPLATE.md) structure and writing rules, not only
the sections whose facts changed. This is a format migration: do not
re-research or re-score facts that did not change, except where
[Rubric changes](#rubric-changes) requires a rescore.

- Remove sections the template dropped: Reassessment Triggers (move a
  still-useful getter and threshold into the monitoring file), Contract
  Addresses and architecture appendices the dependency graph covers (move a
  deposit or exit sequence into the flows file instead), copied
  rubric, scoring-guideline and tier tables, and a separate Critical Risks list
  (fold it into Key Risks with a **Critical:** prefix).
- Fold a separate Governance section into Critical Permission Paths with the
  weakest link first, and move emergency-only roles out of its table into one line.
- Convert gates to the template's format: "All gates pass." or only gates that
  fail or pass pending an unverified fact. No checkboxes.
- Put Key Risks before Key Strengths, collapse the Overview links into one
  line, and rewrite Liquidity Risk as the template's exit bullets.
- Replace the Monitoring table with a
  [monitoring file](../generating-monitoring-files/SKILL.md) and the
  template's three-line Monitoring section, and mark each zero-delay row of
  Critical Permission Paths as monitored or not.
- Strip `[If Applicable]` / `[If Any]` tags and template comments from headings
  and text; use named links instead of raw hex; round figures as the writing
  rules require; cut repeated facts.

Say in the PR Summary that the report was migrated.

## Editing

- Update facts in place within the current template structure. Describe current facts
  without change narration or a changelog. The header carries only the snapshot
  date (`- **Snapshot:** December 13, 2026`); block numbers, hashes and other
  provenance go in the PR. Shorten an existing long Snapshot line the same way.
  Replace superseded snapshots instead of adding dated sections beside them.
- When the audit table changes, recheck findings and Known Issues that came
  from older audits against the newer scopes; date and attribute any that
  remain, or fold them into a scope `TODO`.
- Claims with "every", "only", "all", or "none" need a check on each item, such
  as each target's admin delay or each role's holders. Otherwise name the items
  you checked.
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
in a separate review pass over the finished report, graph, flows, monitoring file, and bridge changes.
Give a separate reviewer the slug, snapshot date, and files when one is available.
Fix each confirmed finding or explain its disposition in the PR. Rerun validation.

Fill the [PR template](../../../.github/pull_request_template.md): snapshot
date, changed facts, graph, flows and monitoring status, unchanged critical controls, score changes,
self-review outcome, and remaining unverified facts. Detail cut from the report
goes there.
