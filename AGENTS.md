# Yearn Curation Score — Agent Guide

An Astro site publishing risk assessments in `reports/report/`. Site code is
in `src/`; validators and onchain/API tooling are in `scripts/`.

## Shared skills and commands

Edit canonical skills in `.agents/skills/` and commands in `.agents/commands/`;
Claude and pi share them. `CLAUDE.md` links to this guide.

| Task | Skill | Claude / pi command |
|------|-------|---------------------|
| New or substantially updated report | [generating-risk-reports](.agents/skills/generating-risk-reports/SKILL.md) | `/report <target>` |
| Refresh and migrate to the current template | [reassessing-risk-reports](.agents/skills/reassessing-risk-reports/SKILL.md) | `/reassess <slug>` |
| Review a report | [reviewing-risk-reports](.agents/skills/reviewing-risk-reports/SKILL.md) | `/review-report <slug>` |
| Dependency graph | [generating-dependency-graphs](.agents/skills/generating-dependency-graphs/SKILL.md) | `/graph <slug>` |
| Fund flows (deposit and exit routes) | [generating-fund-flows](.agents/skills/generating-fund-flows/SKILL.md) | `/flows <slug>` |
| Monitoring file (what is watched, with limits) | [generating-monitoring-files](.agents/skills/generating-monitoring-files/SKILL.md) | `/monitoring <slug>` |
| Onchain verification | [verifying-onchain-data](.agents/skills/verifying-onchain-data/SKILL.md) | — |
| Bridge dependencies | [assessing-bridge-dependencies](.agents/skills/assessing-bridge-dependencies/SKILL.md) | — |
| Publish a file to Yearn Artifacts | [post-artifact](.agents/skills/post-artifact/SKILL.md) | — |

Codex: `$<skill-name> <target>`. Pi also supports `/skill:<skill-name> <target>`.

Markdown links resolve relative to their containing file. Backtick paths and
shell commands are relative to the repository root; run commands there.

## Report writing

- Write for depositors and allocators who know DeFi but not this protocol.
  State each material risk's consequence for them before its mechanism.
- Investigate thoroughly, report selectively: publish what changes a score, a
  key risk, or monitoring; investigation detail goes in the PR.
- Structure and writing rules: [reports/TEMPLATE.md](reports/TEMPLATE.md).
  Scoring rubric: [reports/README.md](reports/README.md#scoring-rubric); never
  copy it into a report. Keep the template's headings: the site's parser
  (`src/lib/parseReport.ts`) and the score test depend on them.

## Evidence

- Never guess unavailable facts. Mark them `TODO` with the missing source or getter.
- Use protocol docs to map intended architecture; verify mutable contract facts onchain.
- Link material claims, including TVL and allocation data, to their evidence.
  Use named links (e.g. Governance Safe (3/5)); show a truncated address only
  for unnamed EOAs. Link every named contract, truncated address, transaction,
  or market identifier to its full value on the correct explorer. This
  includes bridge-index `detail` strings.
- Trace indirect loss paths: minting, upgrades, role escalation, oracle control,
  custody, redemption gates, fees, migrations, and dependency failures.
- Investigate every permissioned role on the assessed fund and control paths,
  but publish only those that can cause a material loss (of user-deposited
  collateral or main asset) or block withdrawals. Record the weakest credible
  path in the template's
  [Critical Permission Paths](reports/TEMPLATE.md#critical-permission-paths-and-weakest-link)
  section; mark
  incomplete enumeration or unverifiable exposure `TODO`.

## Report and graph authoring workflow

- Before report work, fetch `origin`. Create a new branch from `origin/master`,
  or merge `origin/master` into the existing report branch, including in worktrees.
  Preserve uncommitted work and resolve merge conflicts before editing the report.
- Read an existing report end-to-end before editing it. Keep report work within
  `reports/`, plus `src/data/bridges.json` for bridge dependency changes, and
  `scripts/dependencies/` and the generated `src/data/dependencies.json` for the
  protocol dependency entry.
- New reports require `reports/graph/<slug>.yaml` and a `scripts/dependencies/protocols.yaml`
  entry with a `report:` field.
  After any `protocols.yaml` change, run `uv run scripts/dependencies/render.py json`
  and commit the regenerated `src/data/dependencies.json` (the site's tokens page).
  A report whose exit has more than one step or a delay also needs
  `reports/flows/<slug>.yaml` ([fund-flows skill](.agents/skills/generating-fund-flows/SKILL.md)).
  New and reassessed reports also need `reports/monitoring/<slug>.yaml`
  ([monitoring skill](.agents/skills/generating-monitoring-files/SKILL.md)).
  Keep companion artifacts consistent.
- Run the [validation](#validation) appropriate to the changed files. When the
  requested authoring task is ready, read the Overview and Risk Summary alone:
  they must convey what the asset does, where yield comes from, its main
  risks, and any material withdrawal limits. Then open a draft PR using the
  [PR template](.github/pull_request_template.md). Review-only tasks return findings.

## Validation

Node ≥22.12 is required. The build validates reports, graph schema, and bridge data.
Run relevant checks for changed or reviewed artifacts.

```bash
npm run build       # check_bridges → check_graphs → check_flows → check_monitoring → astro build
npm test            # run after any change, including reports (checks report scores)
npm run check-graphs    # strict graph warnings
npm run check-bridges   # strict bridge-mention coverage
npm run check-flows     # strict fund-flow warnings (todos, stale as_of, unused ids)
uv run scripts/verify_flow_params.py <slug>   # flow getter values vs onchain at as_of
npm run check-monitoring   # strict monitoring-file warnings (stale as_of, unused nodes)
uv run scripts/verify_monitoring_params.py <slug>   # monitoring stored values vs onchain at as_of
uv run scripts/check_defillama_links.py <files>
uv run scripts/check_dependency_coverage.py  # reports ↔ protocols.yaml ↔ dependencies.json sync
```

Resolve warnings introduced by the change; report unrelated existing failures
without expanding the task. For Python changes, run the relevant checks and
`uv run -m ruff format <files>`. If validation cannot run, state what remains unverified.

Optional behavioral checks: [manual smoke cases](tests/skill_scenarios.md).

## Environment

For tasks requiring RPC or explorer access, load the repository-root `.env`
at task start; [.env.example](.env.example) documents the variables.
Use [scripts/env.py](scripts/env.py): `load_repo_env()`, then
`get_rpc_url(chain_id)` / `get_explorer_api_key("etherscan")` for configured
values and aliases, including `ETHERSCAN_TOKEN`. Preserve existing environment
values; in worktrees, load `.env` from the original checkout if needed.

If required RPC or Etherscan/explorer access is missing or unusable, **stop
immediately**, ask the user to configure or restore it in `.env`, and wait.
Never fall back to public RPCs or continue the assessment with unverified claims.
Never print or commit secrets; report missing variable names only.

Use Foundry `cast` for onchain reads. Pass resolved configuration to subprocesses;
loading `.env` in one process does not configure another. Batch and cache RPC calls.
