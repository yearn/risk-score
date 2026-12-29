---
name: generating-risk-reports
description: Procedure for producing a new or substantially updated Yearn risk assessment report, from architecture mapping through onchain verification to scoring.
---

# Generating risk assessment reports

## Contents

- [Scope](#scope)
- [Investigation](#investigation)
- [Negative claims and liquidity](#negative-claims-and-liquidity)
- [Tools and completion](#tools-and-completion)
- [Source-fetching recipes](references/fetching-sources.md)

Follow [AGENTS.md](../../../AGENTS.md). The [scoring framework](../../../reports/README.md) and
[template](../../../reports/TEMPLATE.md) define the output and scoring rules.
Create `reports/report/<slug>.md`.

## Scope

Use the request's intended use, deployment and scope limits to identify what the
report scores. Infer scope from the issue and linked materials when clear. If
scope limits are absent, apply the template to the stated use. Ask one focused
question when unresolved ambiguity would materially change the assessment.
Continue verification of facts that apply to either scope while awaiting an
answer. Resolve research questions from sources and onchain reads.

For collateral assessments, follow the asset's control and loss paths through
the relevant market dependencies. Do not size positions, caps or borrower
scenarios: they depend on each integrator's risk appetite and current onchain
liquidity, and need continuous monitoring outside the report. Summarize
liquidity as specified in the [template](../../../reports/TEMPLATE.md#liquidity-risk).
Run detailed swap or liquidation simulations only when explicitly requested.

## Investigation

1. **Map architecture before scoring.** Read the protocol repository and docs,
   inspect verified source/ABIs for the assessed contracts, and follow
   references through factories, strategies, markets, and governance. Map the
   contract architecture and trace deposits to the final yield source.
2. **Reconcile supply and backing.** Locate collateral across all known protocol
   contracts, including migrated deployments. Normalize decimals and value both
   liabilities and collateral in the same units; use share conversion where
   relevant. Compute system-wide collateral/debt, not a legacy market's ratio,
   and investigate discrepancies with DeFiLlama TVL. A shortfall may mean missing
   custody locations, actual undercollateralization, or unavailable offchain
   evidence: establish which, or mark the gap `TODO`. Do not assume all deficits
   are undiscovered collateral.
3. **Enumerate permissions and control.** Follow
   [onchain verification](../verifying-onchain-data/SKILL.md) across the full
   assessed fund and control paths. Trace every mint entrypoint and caller-side
   restriction, including who can grant roles or upgrade implementations.
   Explain mint/redemption backing requirements and atomicity. Apply the
   [multisig standard](../verifying-onchain-data/references/governance.md).
   Complete the template's Critical Permission Paths and Weakest Link section;
   do not bury a fund-moving EOA or low-threshold Safe in a generic governance
   description.
4. **Investigate cross-chain exposure** using the
   [bridge skill](../assessing-bridge-dependencies/SKILL.md) when the asset or
   its underlying dependencies cross chains.
5. **Verify and score each component** against the template after mapping its
   fund and control paths. Check for sibling reports: other deployments of
   the same assessed protocol code, such as other Yearn V3 vaults or other
   markets of one lending protocol. Reuse and link their protocol-level facts
   and subscores (audits, bounty, track record, protocol governance) unless
   facts changed, and state why when yours differ. A report on an underlying
   protocol is a dependency: cite it under Funds Management and Dependencies,
   never as this report's own audits, track record or governance.
   Link sibling reports as `./<slug>.md#anchor`; the site rewrites them to
   report pages. Note, as you verify each zero-delay power, backing
   reconciliation and exit condition, the getter that shows it and its value:
   the [monitoring file](../generating-monitoring-files/SKILL.md) is built
   from them. Cross-check relevant independent
   research: [L2BEAT](https://l2beat.com/scaling/risk),
   [LlamaRisk](https://www.llamarisk.com/research),
   [Steakhouse](https://kitchen.steakhouse.financial/archive), and
   [DefiScan](https://www.defiscan.info/).

## Negative claims and liquidity

Before claiming a function or deployment does not exist, check repository code,
known ABIs, protocol docs, factories/deployers, and creation events. An incomplete
search supports “unverified,” not “doesn't exist.”

Before claiming no bug bounty exists, check the major platforms (Immunefi,
Cantina, HackerOne, Sherlock, Code4rena), the protocol's own `/bug-bounty` or
`/security` page, and [bugbounty.fyi](https://bugbounty.fyi/), which also indexes
self-hosted programs (e.g. <https://bugbounty.fyi/programs/venice>). Treat the
protocol's own policy as authoritative for scope and rewards; record whether the
assessed contracts are in scope.

Before claiming no secondary market or exit exists:

- Check Uniswap V3 fee tiers (100 / 500 / 3000 / 10000), V2, Curve StableSwap-NG
  and Twocrypto, Balancer, and relevant chain-specific venues.
- Inspect material token holders for pools or vaults missed by venue searches.
  If reconstructing holders from `Transfer` events, scan the full history and
  confirm current balances.
- Use executable quotes or fills as evidence of depth. Check whether a small
  group of LPs can withdraw a material share of the available depth. Pool TVL
  measures reserves. If executable depth is unverified, state the gap.

## Tools and completion

For TVL, use `uv run reports/scripts/fetch_defillama_tvl.py <slug>`.
Read [source-fetching recipes](references/fetching-sources.md) only when a linked
Google Doc, Notion page, or GitBook page cannot be retrieved normally.

Create or update the [dependency graph](../generating-dependency-graphs/SKILL.md).
When a holder's exit has more than one step or a delay (queue, cooldown, swap
module, wrapper), create the [fund flows](../generating-fund-flows/SKILL.md)
after the graph, and link the Liquidity Risk exit bullets to its route cards
instead of describing the steps in the report.
Create the [monitoring file](../generating-monitoring-files/SKILL.md) last,
from the finished graph and flows, then write the report's Monitoring section
and mark the zero-delay rows of Critical Permission Paths from it.
Add or update the `scripts/dependencies/protocols.yaml` entry (with its `report:`
field). Then run `uv run scripts/dependencies/render.py json` and commit the regenerated
`src/data/dependencies.json`; `uv run scripts/check_dependency_coverage.py` fails
until it matches `protocols.yaml`.

Before publishing, apply the template's writing rules. Check that the report
states the material loss paths, links the evidence used to score them, and keeps
the Monitoring section to the template's three lines. Then cut: repeated facts, investigation narrative,
over-precise figures, copied rubric or tier tables, and prompt answers that do
not affect a score or a key risk. Aim for under 300 lines. Put snapshot
detail and investigation notes in the [PR template](../../../.github/pull_request_template.md).

Check [scheduled reassessment eligibility](../../../reports/README.md#scheduled-reassessment).
Yearn asset reports named `yearn-*.md` are included automatically. For an external
protocol/asset used by Yearn, including collateral and approved but unfunded
integrations, add its slug to [reassessment.json](../../../reports/reassessment.json)
in sorted order. Record the qualifying Yearn use and supporting evidence in the
report or PR. A requested or completed assessment alone does not qualify; mark
unclear usage `TODO` rather than assuming approval. When updating a Yearn vault's
allocations, check eligibility of its added and removed dependencies too; retain
an external slug while any other qualifying Yearn use remains.
