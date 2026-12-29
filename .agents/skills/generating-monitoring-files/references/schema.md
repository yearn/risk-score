# Monitoring schema (version 1)

[monitoringSchema.mjs](../../../../src/lib/monitoringSchema.mjs) defines and
validates the schema; the site page and `check-monitoring` both use it. For a
complete example, read
[fx-fxusd.yaml](../../../../reports/monitoring/fx-fxusd.yaml) (a timelock,
three Safes, two events and fourteen checks).

A monitoring file lists what should be watched for one report and whether it
is watched today. It follows the
[fund-flow schema](../../generating-fund-flows/references/schema.md) where it
can: the same `as_of`, the same `read` blocks, and graph node ids from
`reports/graph/<slug>.yaml` used directly. The site shows the file as the
report's Monitoring tab, at `/report/<slug>/monitoring/`.

| Top-level | Required | Notes |
|-----------|----------|-------|
| `version` | yes | `1`. |
| `slug` | yes | Matches the filename, the report and the graph. |
| `title` | yes | `<Asset> — Monitoring`. |
| `as_of` | yes | `{ date: YYYY-MM-DD, blocks: [{ chain, number }] }`: the snapshot every `raw` value is read at. Use the flows file's snapshot when the report has one. |
| `summary` | yes | One or two sentences, with a link to the report's Critical Permission Paths section. |
| `monitor` | no | `{ id }`: the protocol's id in the monitoring repository's `monitoring.yaml`. Omit when nothing runs yet. |
| `nodes` | no | `id: { label, address, chain? }` for contracts a check reads that the graph leaves out, such as price feeds. |
| `timelocks` | no | See [Timelock monitoring](#timelock-monitoring). |
| `safes` | no | See [Safe monitoring](#safe-monitoring). |
| `events` | no | See [Events](#events). |
| `checks` | no | See [Periodic checks](#periodic-checks). |
| `unwatched` | no | See [Unwatched powers](#unwatched-powers). |

The four lists are the four ways something is watched. The file names the
mechanism and what it must catch. How often a queue or an event is polled is
the monitoring system's choice; only a periodic check states a period.

## Fields every entry shares

| Field | Required | Notes |
|-------|----------|-------|
| `status` | yes | One of the statuses below. |
| `reason` | `not-monitored` only | Why it is left out, in one sentence. |
| `covered_by` | no | Ids of periodic checks that catch the same action after it happens. |
| `covers` | no | Graph edges this entry catches, as `{ from, to }` node ids. On an event or check, it accounts for a zero-delay power; see [Coverage](#coverage). |
| `note` | no | One line of context. |

### Statuses (3)

| Status | Meaning |
|--------|---------|
| `live` | Runs today in the monitor named by `monitor.id`. |
| `planned` | Should run; not running yet. Say what is missing in `note`. |
| `not-monitored` | Deliberately left out. Requires `reason`. |

### Breach meanings (3)

`meaning` says what a breach means for a holder. It does not depend on who
holds the asset or how much.

| Meaning | Use for |
|---------|---------|
| `loss` | Funds are lost, or unbacked supply exists or can now be created. |
| `exit` | Holders are blocked from leaving or pay more to leave. |
| `warning` | Drift toward one of the two above. |

## Timelock monitoring

One entry per timelock. It covers every action behind that timelock, so no
other entry repeats its upgrades, parameters or role changes.

| Field | Required | Notes |
|-------|----------|-------|
| `node` | yes | Graph node id of the timelock. Also the entry's page anchor. |
| `delay` | yes | Seconds, as the contract returns it. The queue must be checked more often than this. |
| `delay_getter` | no | `cast` signature of the delay getter. Default `getMinDelay()(uint256)`. |
| `queue_event` | yes | The event the contract emits when a call is queued (`CallScheduled`, `QueueTransaction`). |
| `events` | no | Other events to alert on: delay and role changes. |

## Safe monitoring

One entry per Safe that can cause a loss or block exits with no delay. The
monitor watches its pending transactions, which also shows signer changes
before they execute.

| Field | Required | Notes |
|-------|----------|-------|
| `node` | yes | Graph node id of the Safe. Also the entry's page anchor. |
| `threshold`, `owners` | yes | Integers, e.g. `3` and `4`. Never list owner addresses. |
| `powers` | yes | One line: what it can do with no delay. |
| `activity` | yes | `{ executed, days }`: transactions executed in the days before the snapshot (the Safe's `nonce()` at both ends). A busy Safe is noisy to watch; this is the evidence for leaving one out. |

## Events

For a zero-delay action that no queue shows: an EOA, an MPC wallet, a contract
role, or a Safe that is not watched. When the action also changes a getter,
prefer a periodic check on the getter and list the event only if it adds
something.

| Field | Required | Notes |
|-------|----------|-------|
| `id`, `label` | yes | `id` is the page anchor (`#router-facets`). |
| `node` | yes | Contract that emits the event. |
| `event` | yes | Event name as the contract emits it. |
| `when` | no | Condition on the event's arguments, in words. |
| `meaning` | yes | One of the breach meanings. |

## Periodic checks

A check reads one or more getters and compares the result with its levels.

| Field | Required | Notes |
|-------|----------|-------|
| `id`, `label` | yes | `id` is the page anchor (`#pool-oracles`). |
| `period` | yes | `10m`, `1h` or `1d`. |
| `meaning` | yes | One of the breach meanings. A level may override it. |
| `reads` | one of two | Named getter reads; see [Reads](#reads). |
| `offchain` | one of two | `{ source, url }` for a value that is not a contract read, such as an aggregator price. |
| `value` | no | `{ expr?, format, unit?, precision? }`; see [Value](#value). |
| `levels` | yes | One or more levels; see [Levels](#levels). |
| `independent_of` | no | Node ids the check must not read through, because changing them is the attack it has to survive. No read may name one. |
| `blind_to` | no | What the check cannot see, in one sentence. `see` names the check that covers it. |
| `reverts_when` | no | When a getter can revert or return an unusable value. The monitor must fail this check alone, not the run. |

### Reads

`reads` maps a name (`snake_case`, used in `value.expr`) to a read:

| Field | Required | Notes |
|-------|----------|-------|
| `contract` | yes | Graph node id, or an id from this file's `nodes`. |
| `getter` | yes | `cast` signature, e.g. `getPoolInfo(address)(uint256,uint256,uint256,uint256,uint256)`. |
| `args` | no | Integer strings, addresses or `{ node: id }`. |
| `index` | no | From 0; picks one value from a multi-value return. |
| `decimals` | no | Scale of `raw` for integers. Default 0. |
| `raw` | yes | The value at `as_of`, quoted, exactly as the getter returns it: an integer, an address or `true`/`false`. |

### Value

Without `value`, each read is compared with the levels on its own; this suits
addresses, flags and single numbers. With `value.expr`, the reads are combined
first: `expr` is arithmetic over read names (`+`, `-`, `*`, `/`, parentheses,
numbers), each read divided by 10^`decimals`. A reconciliation proved in the
report's Provability section belongs here as a formula.

`format` is `percent` (the value is a fraction), `usd`, `amount` (with
`unit`) or `number`.

### Levels

Each level is one condition plus what it means. Limits are in display units,
after `decimals` and `expr`.

| Field | Required | Notes |
|-------|----------|-------|
| condition | yes | Exactly one of the conditions below. |
| `basis` | yes | One of the bases below. |
| `basis_note` | no | The parameter, sample count or reference the limit rests on. Required for `history` and `exposure`. |
| `severity` | no | `low`, `medium`, `high` or `critical`: the default for the use the report states. Another holder sets their own. |
| `meaning` | no | Overrides the check's meaning for this level. |

#### Conditions (6)

| Condition | Value | Breached when |
|-----------|-------|---------------|
| `changes` | `true` | The value differs from `raw`. After a reviewed change, update `raw`. |
| `above` | number | The value is above it. |
| `below` | number | The value is below it. |
| `outside` | `[low, high]` | The value is below `low` or above `high`. |
| `falls` | `true` | The value is lower than at the previous run. |
| `drop` | fraction, with `window` | The value is at least that fraction below its highest value in the window. `window` is seconds, or `all` for the highest value seen. |

#### Bases (4)

The basis says why the limit is where it is, and so when it needs another look.

| Basis | Meaning | Recheck |
|-------|---------|---------|
| `invariant` | Must always hold: an address, an equality, a flag. | Only `raw`, after a reviewed change. |
| `mechanism` | Tied to a protocol parameter, such as a liquidation ratio. | When that parameter changes. |
| `history` | Set from how often it would have fired. `basis_note` gives the count and period. | Every reassessment. |
| `exposure` | An absolute amount that depends on supply or position size. | Every reassessment, and when the reference moves. |

## Unwatched powers

`unwatched` lists zero-delay powers the file deliberately leaves with no
entry, each as `{ from, to, reason }`. The edge must be tagged `delay: none` in
the graph. Use it for a power that cannot cause a material loss or block
exits, and say why in one sentence. A material power that is not watched gets
a `not-monitored` entry instead, so it has an anchor the report can link.

## Coverage

When the graph carries
[holder and delay tags](../../generating-dependency-graphs/references/schema.md#holder-and-delay-tags),
the validator derives what the file must account for:

- Every node tagged `timelock` that acts on something has an entry under
  `timelocks`.
- Every edge tagged `delay: none` is accounted for in one of three ways: an
  event or check names it in `covers`; its Safe has an entry that is `live` or
  `planned`, whose queue shows every action before it executes; or it is
  listed under `unwatched`.
- A `safes` entry sits on a node tagged `safe`, and a `timelocks` entry on a
  node tagged `timelock`.

A graph with no tags asks for nothing.

## Text and anchors

Text fields accept markdown. Addresses in text must be markdown links to their
explorer page. YAML anchors and aliases are not used.

Every entry is a page anchor: an event or check by its `id`, a timelock or
Safe by its `node`. Ids must not repeat across the four lists. A report links
an entry as `../monitoring/<slug>.yaml#<id>`; the site rewrites the link to
the Monitoring tab.

## Checks

`npm run check-monitoring` (part of `npm run build`) reports:

- **Errors:** schema violations; ids that don't resolve against the graph or
  the file; a `covers` edge the graph does not have; a read through a contract
  named in `independent_of`; a `live` entry in a file with no `monitor`; two
  entries for one timelock or Safe; an id used twice; an `expr` that does not parse or names
  something that is not a numeric read; YAML anchors; report links to a
  missing monitoring file or anchor (`../monitoring/<slug>.yaml#<id>`).
- **Warnings** (errors with `--strict`): `as_of` older than the report's latest
  assessment date; unused `nodes`; a read that `expr` leaves out; a report
  link whose text is "monitored" or "not monitored" to an entry with another
  status (a `planned` entry is neither); and, on a tagged graph, the [coverage](#coverage) gaps: a zero-delay power with no
  entry, a timelock with no entry, an `unwatched` power that is already
  covered, a signer's authority edge with no `delay`, and a governance node
  that acts on something with no `holder`.

`uv run scripts/verify_monitoring_params.py <slug>` re-reads every stored
value at `as_of` and fails on a changed one: each `raw`, each timelock's
`delay`, and each Safe's `threshold`, `owners` and `activity.executed`. It
first checks that each configured RPC serves the expected chain id. It then
prints each check's value at that block and any `above`, `below` or `outside`
level the value already breaches. `--write` (with `--block`) stores the values
read and moves `as_of`, and writes nothing unless the re-parsed file matches
the intended change. Offchain checks are listed for a manual recheck.

## Limits of the format

- Coverage is derived only for a graph that carries the holder and delay
  tags. Most graphs do not yet; each gets them when its report gets a
  monitoring file.
- `covers` and a watched Safe account for an edge as a whole. An edge that
  carries two roles is accounted for when either is covered.
- Checks that matter only to one integration, such as a lending market against
  the asset, have no place here yet. Keep them in the report's appendix for
  that integration.
