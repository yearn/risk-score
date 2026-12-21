# Fund Flows

> **Status: proposal.** This note defines how fund-flow diagrams are stored. It
> becomes the format spec once approved; the rollout below lists what is not
> built yet. Worked example: [fx-fxusd.md](fx-fxusd.md).

A fund-flow file shows, step by step, how money moves through a protocol:
deposit, redeem, rebalance or liquidate, harvest, bridge. Reports link to it
instead of drawing the flows inline, so they stay near the 300-line target.
Until now these diagrams lived in report appendices (over 40 reports have
one, often over 100 lines) or in personal gists, which are unreviewed, can't
be validated and drift away from the report.

## Recommendation

Store flows as **markdown with ASCII diagrams in `reports/flows/<slug>.md`**,
one file per report, rendered on the site at `/flows/<slug>/` and checked by a
small validator. Don't extend the dependency-graph YAML and don't adopt
Mermaid for now.

| | A. Markdown + ASCII (recommended) | B. Mermaid | C. Structured YAML on the graph |
|---|---|---|---|
| Agent authoring cost | Lowest: agents already write these appendices | Medium: syntax errors show only when rendered | Highest: every step needs node ids, kinds and parameters |
| Expressiveness | Branches, conditions, fees and "why it matters" notes fit beside the arrows | Good for sequences; side notes and economic consequences get cramped | Linear steps only; branches and conditions need new schema |
| Validation | Header, report link, freshness, address links, width | Same, plus a parse step that needs a Mermaid runtime | Strong: node ids, step order, kinds |
| Site rendering | Existing `marked` pipeline; no client JS | Client-side Mermaid bundle, or build-time render through headless Chromium (`mermaid-cli`) | New Cytoscape mode to highlight a path; most build work |
| GitHub rendering | Yes | Yes | Raw YAML only |
| Sync with report | As-of date check against the report's latest date | Same | Same, plus node ids break loudly when the graph changes |

C is the only option that ties flows to graph nodes mechanically, but the
fxSAVE example shows where its cost lands: the redeem flow is two routes with
a fee or cooldown choice, and the rebalance flow's point is an economic
consequence (which token the pool ends up holding). Both would lose their
substance as `from/to/kind` steps. Revisit C if the site later needs to
animate a flow on the graph canvas; the markdown files remain its input.

## File format

```text
reports/flows/<slug>.md      one per report; <slug> matches reports/report/<slug>.md
```

~~~markdown
# <Protocol> <Asset>: Fund Flows

- **Report:** [<Report name>](../report/<slug>.md)
- **As of:** <Month D, YYYY> (<Chain> block [<number>](<explorer block URL>))

<One paragraph: what the flows cover and which report sections judge the risks.>

Contracts: <named explorer links to the contracts the diagrams use>.

## Deposit

<One or two sentences that state the outcome first.>

```text
<diagram, at most 100 columns>
```

## Redeem
...
~~~

Rules:

- **Sections.** One `##` heading per flow, named for what the user or keeper
  does: `Deposit`, `Redeem`, `Rebalance and liquidate`, `Harvest`, `Bridge`.
  Reports link to these anchors (`../flows/<slug>.md#redeem`).
- **What goes in.** Mechanism only: calls, who pays whom, fees, delays,
  thresholds, oracle checks and live parameters. No scores, no risk verdicts.
- **One home per fact.** The report owns the risk judgement and any parameter
  a score depends on; the flow file may repeat that parameter on its arrow.
  The freshness check below keeps both in step.
- **Evidence.** Same rules as reports: link every contract, transaction and
  block; mark unverified steps `TODO` with the missing getter; no multisig
  owner lists.
- **Diagrams.** Fenced `text` blocks, at most 100 columns so they render
  without horizontal scroll on GitHub.

## Validation (`npm run check-flows`, part of `npm run build`)

Errors: no matching `reports/report/<slug>.md`; missing or malformed
`Report` / `As of` header; a bare or truncated address outside a link.
Warnings (errors with `--strict`):

- `As of` is earlier than the report's latest assessment date, so a
  reassessment that didn't re-verify the flows fails CI;
- the report doesn't link to its flows file;
- a diagram line is wider than 100 columns.

The validator reads only `reports/flows/` and the report header, so
`src/lib/parseReport.ts`, the score test, `update_stats` and
`check_bridges` are unaffected; all of them read `reports/report/` only.

## Site rendering

- `src/pages/flows/[slug].astro`: renders the file with the report page's
  `marked` setup and heading anchors; no client JS.
- `rewriteReportLink()` in `src/lib/markdownAnchors.ts` maps
  `../flows/<slug>.md#x` to `/flows/<slug>/#x`. Without this, a report link
  to a flows file 404s on the site, so it must ship before any report links
  here.
- Report page: a "View fund flows" button beside "View dependency graph"
  when the file exists; the graph page links to it too.

## Agent workflow changes

- `AGENTS.md`: flows live in `reports/flows/<slug>.md` per this README, never
  in gists or report appendices; add `npm run check-flows` to Validation.
  The report-scope rule needs no change, since the folder is inside `reports/`.
- `reports/TEMPLATE.md`: the optional `Appendix: Contract Architecture`
  becomes one line linking the flows file; the Length rule says diagrams go
  there.
- `generating-risk-reports`: draw flows when a deposit, redeem or liquidation
  path crosses more than two contracts or has a fee, delay or branch.
- `reassessing-risk-reports`: re-verify every flow parameter and bump
  `As of`; move any appendix diagram into the flows file.
- `reviewing-risk-reports`: check flow parameters against the report and
  onchain values.
- `generating-dependency-graphs`: every contract a flow names should be a
  graph node.
- `.github/pull_request_template.md`: add the flows file to Companion
  artifacts.

## Rollout

1. This note and the fx-fxusd example (no report links yet).
2. On approval: renderer, link rewrite, validator with tests, and the
   workflow changes above, in one PR.
3. Point fx-fxusd's appendix at `../flows/fx-fxusd.md` instead of the gist.
4. Migrate existing appendix diagrams when each report is next reassessed,
   or in one mechanical PR if preferred.
