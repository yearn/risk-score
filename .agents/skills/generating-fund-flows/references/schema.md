# Fund-flow schema (version 1)

[flowSchema.mjs](../../../../src/lib/flowSchema.mjs) defines and validates the
schema; the site page and `check-flows` both use it. For complete examples,
read [fx-fxusd.yaml](../../../../reports/flows/fx-fxusd.yaml) (four flows,
keeper and permissioned steps),
[aave-sgho.yaml](../../../../reports/flows/aave-sgho.yaml) (active blockers,
wrapper exchange rates) and
[maple-syrupusdc.yaml](../../../../reports/flows/maple-syrupusdc.yaml)
(offchain step, estimated delay).

| Top-level | Required | Notes |
|-----------|----------|-------|
| `version` | yes | `1`. |
| `slug` | yes | Matches the filename, the report and the graph. |
| `title` | yes | `<Asset> — Fund Flows`. |
| `as_of` | yes | `{ date: YYYY-MM-DD, blocks: [{ chain, number }] }`: the snapshot every getter value is read at. Write blocks in flow style (`- { chain: ethereum, number: 123 }`); the verify script edits them in place. |
| `summary` | yes | One or two sentences, with a link to the report's Liquidity Risk section. |
| `actors` | no | `id: { label }` for participants that are not contracts (holder, keeper, offchain service). |
| `nodes` | no | `id: { label, address?, chain?, note? }` for contracts a flow needs that the graph leaves out. A duplicate of a graph node is flagged. |
| `assets` | no | `id: { label, address?, chain? }` for tokens that are not graph nodes. An addressed asset is also a contract (it can be read or pay out on unwrap). |
| `params` | no | Live values; see [Parameters](#parameters). |
| `flows` | yes | List of flows; see [Flows and routes](#flows-and-routes). |

Graph node ids from `reports/graph/<slug>.yaml` are used directly as
participants, contracts and assets; do not redeclare them.

## Parameters

| Field | Required | Notes |
|-------|----------|-------|
| `label` | yes | What the value is, as a reader would name it. |
| `format` | yes | One of the formats below. |
| `decimals` | no | Scale of `raw`; for `percent`, 10^decimals is 100%. |
| `unit` | amount only | Token or unit symbol shown after the value. |
| `precision` | no | Significant figures shown (default 3). |
| `raw` | yes | The value as a quoted integer string, exactly as the getter returns it. |
| `read` | one of three | `{ contract, getter, args?, index? }`. `getter` is a `cast` signature, e.g. `getBuyFee(uint256)(uint256)`. `args` are integer strings, addresses, `{ node: id }`, `{ asset: id }` or `{ param: id }` (another read parameter's value, so the argument follows it on re-reads; no cycles). `index` (from 0) picks one value from a multi-value return, which must be an unsigned integer. |
| `evidence` | one of three | URL, or `{ url, file?, symbol?, line? }` for a source-code line. |
| `todo` | one of three | What is missing and where to find it. Fails `check-flows --strict`. |
| `estimate` | no | `true` for a stated or typical value nothing onchain enforces (a protocol's "most withdrawals within 24 hours"). Shown as `~1 day (estimate, not guaranteed)`. Cannot have `read`. |
| `limit` | no | `{ raw, note?, evidence }`: a cap the code enforces (a constant or a setter bound), with source evidence. Never a maximum a protocol only states. Shown as `(max …)`. |

### Formats (4)

| Format | Shown as |
|----------|----------|
| `percent` | `1%`; `raw` / 10^`decimals` is the fraction. |
| `usd` | `$995M`, compact. |
| `amount` | `37.9M USDC`, compact, with `unit`. |
| `duration` | Seconds in `raw`, shown as days, hours, minutes or seconds. |

## Flows and routes

A flow is one thing a holder or the system does (Deposit, Redeem, Harvest,
Rebalance). A route is one path through it that a holder could choose or that
the system takes. Each route renders as a card with a lane diagram drawn from
its steps: one column per participant, a dashed arrow per `call`, a solid
arrow per `transfer`, a pill for a `mint`, `burn` or `swap`, and a band for a
`wait`. The step list folds below it. A flow with two or more routes also gets
a comparison strip: what the routes share (flow-level risks and blockers, the
`mix`, and `gives`/`receives` when every route has the same) shown once, then
fee, delay and each route's own risks side by side.

| Flow field | Required | Notes |
|------------|----------|-------|
| `id`, `title`, `summary` | yes | `id` is the page anchor (`#redeem`). |
| `outcome`, `observed` | no | What the flow results in; what was observed onchain. |
| `routes` | yes | One or more routes. |
| `actor`, `when`, `gives`, `receives`, `fee`, `delay` | no | Defaults for every route; a route's own value wins. |
| `risks`, `terms`, `blocked_when` | no | Shared by every route; added to each route's own. |
| `mix` | no | `[{ asset, param }]`, two or more: what the flow pays out or holds at the snapshot. Each `param` is an `amount`; the page draws their shares of the sum as one bar, so the amounts must be in comparable units. |

| Route field | Required | Notes |
|-------------|----------|-------|
| `id`, `label` | yes | Anchor `#<flow>-<route>` (`#redeem-queue`). |
| `actor` | yes* | Who starts the route. |
| `gives`, `receives` | no | Asset expressions: an id, or `{ one_of \| pro_rata \| all_of: [ids] }`. |
| `fee` | yes* | A `percent`, `usd` or `amount` parameter, `none` or `unknown`. |
| `delay` | yes* | A `duration` parameter, `none` or `unknown`. A parameter needs a `wait` step on it; `none` allows no `wait` step. |
| `when` | no | Condition under which the route applies. |
| `terms` | no | `{ label, param, note? }`: cuts that are not the holder's fee (bonuses, protocol share, bounty). |
| `risks`, `blocked_when` | no | See below. |
| `note` | no | One line shown in the expanded card. |
| `steps` | yes | In execution order. |

\* after flow defaults are applied.

### Step types (6)

| Type | Fields | Use for |
|--------|--------|---------|
| `transfer` | `from`, `to`, `asset` | Any movement of an asset between participants. |
| `mint` | `to`, `asset` | New tokens issued. |
| `burn` | `holder`, `asset` | Tokens destroyed. |
| `swap` | `at`, `from_asset`, `to_asset` | An exchange at a venue or module. |
| `wait` | `duration` | A delay; `duration` is a `duration` parameter. |
| `call` | `from`, `to`, `function` and/or `action`, `signature?` | A contract call (`function: redeem`, `signature: redeem(shares, receiver, owner)`), or an offchain request with `action` only. `action` is the plain-language sentence a reader sees; a call without `action`, blocker or `todo` shows only when readers ask for contract calls. |

Every step may also carry `note`, `when`, `by` (a participant or an
`UPPER_SNAKE` role name), `optional: true`, `todo` and `blocked_when`.

### Blocker statuses (3)

`blocked_when` entries are `{ condition, consequence, status?, evidence? }`,
on a step, a route or a flow. The collapsed card lists every blocker on the
route, active ones first.

| Status | Meaning |
|----------|---------|
| `potential` | Default. Can happen; not the case at the snapshot. |
| `active` | True at the snapshot. Requires `evidence`. |
| `unknown` | Could not be established; say what is missing in the report or PR. |

### Risk types (8)

Risks are `{ type, description, link?, see? }`. `link` points to the report
section that judges the risk (`../report/<slug>.md#liquidity-risk`); `see`
names another flow on the page (`rebalance`).

| Type | Use for |
|--------|---------|
| `liquidity` | Exit depends on pool, market or venue depth. |
| `permission` | A role can change, block or redirect the flow. |
| `oracle` | A price feed sets what the holder gets. |
| `pause` | A pause or freeze stops the flow. |
| `payout` | What the holder receives can differ from what they expect (mix, rate, haircut). |
| `capacity` | A cap or limit can be reached. |
| `counterparty` | An offchain party must act or approve. |
| `other` | Anything else; prefer a specific type. |

## Text

Text fields accept markdown and `{{param}}` (formatted value) or
`{{param.limit}}` (its cap). An unknown placeholder is an error. Addresses in
text must be markdown links to their explorer page. YAML anchors and aliases
are rejected: use flow-level defaults instead.

## Checks

`npm run check-flows` (part of `npm run build`) reports:

- **Errors:** schema violations; ids that don't resolve against the graph or
  the file; `{ param: id }` arguments that form a cycle; a route header that
  contradicts its steps; YAML anchors; report links to a missing flows file or
  anchor (`../flows/<slug>.yaml#<anchor>`).
- **Warnings** (errors with `--strict`): `as_of` older than the report's latest
  assessment date; unused actors, nodes, assets or parameters; `todo`s.

`uv run scripts/verify_flow_params.py <slug>` re-reads every `read` parameter
at `as_of` and fails on a changed value. It first checks that each configured
RPC serves the expected chain id, and rejects any result that is not an
unsigned integer. `--write` edits only `params.<id>.raw` and `as_of`, and
writes nothing unless the re-parsed file matches the intended change.
