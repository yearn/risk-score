---
name: generating-fund-flows
description: Generate, update or re-verify a report's fund-flow file (deposit, redeem, harvest and rebalance routes with live parameters and blockers) in reports/flows/<slug>.yaml.
---

# Generating fund flows

Produce `reports/flows/<slug>.yaml` from a completed
`reports/report/<slug>.md` and its graph. Follow [AGENTS.md](../../../AGENTS.md).
The site renders it at `/flows/<slug>/` as route cards, and the report page
links there.

The report judges risks; the flows file shows how money moves, which live
values set cost and delay, and where each route can stop. Keep each fact in
one place: the report links to a route card instead of describing the steps.

## When a flows file is needed

- **New reports:** required when a holder's exit has more than one step or a
  delay: a request queue, a cooldown, a swap module (PSM, GSM), a wrapper to
  unwrap, or a permissioned redeemer. Optional otherwise.
- **Reassessments:** update an existing file. Create a missing one when the
  report meets the condition above.
- Skip it for a plain ERC-4626 vault whose redeem is one atomic call with no
  fee, cap or queue.

## Authoring

1. Read the report's Accessibility, Liquidity Risk, Critical Permission Paths
   and Monitoring sections, and the graph. Reuse graph node ids; declare only
   the contracts, tokens and actors the graph leaves out.
2. Read the [schema](references/schema.md) and the closest example it links.
3. Choose flows: Deposit and Redeem (or Withdraw) always; system flows such as
   harvest, rebalance or liquidation only when they change what holders
   receive or when they receive it.
4. Write one route per path a holder can actually take, including the
   secondary-market exit the report names. Put steps in execution order, one
   per asset movement or call a reader needs. Give every call an `action` in
   plain words; leave `action` off purely internal calls. Mark side paths
   `optional: true`. When one call covers several assets (a swap per reward
   token), say so in the step instead of merging them into one swap.
5. Parameters:
   - Every mutable number a contract exposes gets `read` with its getter,
     read at the report's snapshot block. Pass contract arguments as ids and
     another parameter's value as `{ param: id }`.
   - A value only a protocol states (typical processing time) is
     `estimate: true` with `evidence` linking the statement.
   - `limit` is only for a cap the code enforces, with the source line as
     evidence. Never turn a stated maximum into a `limit`.
   - Exchange rates matter: a wrapper or module priced at underlying value is
     not 1:1 with the wrapper token. Read the rate and say which value is
     1:1.
6. Blockers go on the step that reverts or stalls, or on the flow when every
   route shares them. Mark `active` only for conditions true at the snapshot,
   with evidence. State the consequence for the holder.
7. Risks: one sentence each, with `link` to the report section that judges it.
   `fee` is only what the holder pays on that route; other cuts are `terms`.
   Use `unknown` rather than guessing a fee or delay.
8. Set `as_of` to the report's snapshot date and block. Then link the report's
   Liquidity Risk exit bullets to the cards with links of the form
   `../flows/<slug>.yaml#<flow>-<route>` (for example `#redeem-queue`).

## Verification

```bash
uv run scripts/verify_flow_params.py <slug>   # every getter value matches at as_of
npm run check-flows                           # strict: no todos, unused ids or stale as_of
npm test
npm run build
```

When browser access is available, open `/flows/<slug>/` at phone width. Read
each collapsed card alone: it must say what the holder gives and gets, the
cost, the delay, and what can stop it. Expand the steps and check they agree.
Report any visual checks that could not run.

## Reassessment

Move the file to the new snapshot with
`uv run scripts/verify_flow_params.py <slug> --block <chain>=<number> --write`,
using the report's new snapshot block; pass one `--block` for each chain in
`as_of`. The script updates `raw` values and `as_of` only. Then review the diff and re-judge by hand:

- each blocker's status (an `active` shortfall may have closed, a `potential`
  one may now be active), and any text that describes the old values;
- estimates and `evidence`-backed values, which the script lists as manual;
- routes, steps and roles, against the report's updated permissions and
  Liquidity Risk.

List the flows file as a companion artifact in the PR.
