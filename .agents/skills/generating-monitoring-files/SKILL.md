---
name: generating-monitoring-files
description: Generate, update or re-verify a report's monitoring file (timelocks, Safes, events and periodic checks, with snapshot values, alert limits and whether each runs today) in reports/monitoring/<slug>.yaml.
---

# Generating monitoring files

Produce `reports/monitoring/<slug>.yaml` from a completed
`reports/report/<slug>.md` and its graph. Follow [AGENTS.md](../../../AGENTS.md).
The site renders it as the report's Monitoring tab at
`/report/<slug>/monitoring/`.

The report says which powers and conditions can cost depositors money. The
monitoring file says how each one is watched: the getter, its value at the
snapshot, the limit that raises an alert, and whether a monitor runs it today.
A monitor is built from this file, so it must carry everything the builder
would otherwise re-derive. Keep each fact in one place: the report links to an
entry instead of repeating its getter or limit.

## When a monitoring file is needed

- **New reports:** always.
- **Reassessments:** update an existing file. Create a missing one and replace
  the report's Monitoring table with it, as the
  [template](../../../reports/TEMPLATE.md#monitoring) describes.
- A report not yet reassessed keeps its Monitoring table until then.

## Authoring

1. Read the report's Critical Permission Paths, Collateralization, Provability
   and Liquidity Risk sections, the graph, and the flows file when there is
   one. Reuse graph node ids; declare only contracts the graph leaves out,
   such as price feeds.
2. Read the [schema](references/schema.md) and the example it links. If the
   graph has no
   [holder and delay tags](../generating-dependency-graphs/references/schema.md#holder-and-delay-tags),
   add them first: `npm run check-monitoring` then lists every zero-delay
   power the file does not account for.
3. **Timelocks.** One entry per timelock on a material control path, with the
   delay read onchain and the queue event as the contract emits it. It covers
   everything behind that timelock: add no entry for upgrades, parameters or
   roles that only the timelock controls.
4. **Safes.** One entry per Safe that can cause a material loss or block exits
   with no delay. Read its threshold, owner count and `nonce()` at the
   snapshot and 30 days earlier for `activity`. A Safe too busy to watch is
   `not-monitored` with that reason, and `covered_by` names the checks that
   catch its powers after the fact.
5. **Zero-delay powers.** For each one in Critical Permission Paths, find the
   getter the action changes (an oracle address, a pause flag, a supply, a
   role member) and write a periodic check on it. State works in any
   monitoring system and catches the change whoever made it. Add an `events`
   entry only where no getter shows the action: an EOA or MPC wallet, a facet
   or module change, a transfer to an unexpected receiver. Name the graph
   edges each check or event catches in `covers`. A zero-delay power that
   cannot cause a material loss or block exits goes under `unwatched` with the
   reason; a material one that is not watched gets a `not-monitored` entry.
6. **Invariants.** Every equality or bound the report's Provability or
   Collateralization section verified onchain becomes a check with a formula
   (`total_supply - debt - legacy`, escrow against bridged supply, assets
   against shares). Say in `blind_to` what the formula cannot see, and name
   the check that covers it in `see`.
7. **Health.** A few checks on backing, share price or NAV, and exit
   liquidity. Price collateral from a source the attack does not control and
   list the contracts it bypasses in `independent_of`: a collateral ratio read
   through the protocol's own oracle cannot detect a replaced oracle. Leave
   out dependency internals that are neither a loss path nor an exit path.
8. **Pauses.** Read what each pause flag blocks from the code. A pause that
   stops liquidations or redemptions is not the same as one that stops new
   deposits: split them into separate checks with their own `meaning`.
9. **Levels.** Give every limit its `basis`:
   - `invariant` and `mechanism` first. Tie a limit to a protocol parameter
     (a liquidation ratio, a fee above which a liquidation loses money) when
     one exists.
   - `history` only with a count: how many of how many samples, over what
     period, the limit would have fired. A limit that fires on a large share
     of days is a status, not an alert; move it or lower its severity.
   - `exposure` for an absolute amount. Prefer a ratio to supply or position
     size; when it must be absolute, say what it was set against.
   - `severity` is the default for the Yearn use the report states. Leave it
     out when the report states none.
10. **Failure modes.** When a getter can revert or return a stale value, say
    so in `reverts_when`.
11. **Status.** `live` means the entry runs today in the monitor named by
    `monitor.id`. Confirm each one in the monitoring repository: the
    protocol's entry in
    [monitoring.yaml](https://github.com/yearn/monitoring/blob/main/monitoring.yaml),
    the [Safe list](https://github.com/yearn/monitoring/blob/main/protocols/safe/addresses.py)
    and the [timelock list](https://github.com/yearn/monitoring/blob/main/protocols/timelock/timelock_alerts.py),
    and whether the indexer the timelock monitor reads includes the contract.
    Everything else is `planned`, or `not-monitored` with a reason. With no
    monitor yet, omit `monitor` and mark every entry `planned`.
12. Set `as_of` to the report's snapshot date and block (the flows file's when
    there is one). Then write the report's Monitoring section and mark each
    zero-delay row of Critical Permission Paths, as the
    [template](../../../reports/TEMPLATE.md#monitoring) describes.

## Verification

```bash
uv run scripts/verify_monitoring_params.py <slug>   # every stored value matches at as_of
npm run check-monitoring                            # strict: schema, ids, coverage, stale as_of
npm test
npm run build
```

The verify script also prints each check's value at the snapshot and any limit
it already breaches. A limit breached at the snapshot is either a real finding
for the report or a limit set in the wrong place.

When browser access is available, open `/report/<slug>/monitoring/`. Check
that the coverage counts match the file, that every "Not monitored" entry
gives its reason, and that the report's links land on the right entries.
Report any visual checks that could not run.

## Reassessment

Move the file to the new snapshot with
`uv run scripts/verify_monitoring_params.py <slug> --block <chain>=<number> --write`,
using the report's new snapshot block; pass one `--block` for each chain in
`as_of`. The script updates stored values and `as_of` only. Then review the
diff and re-judge by hand:

- a changed address, flag, delay, threshold or owner count: it is a finding
  for the report before it is a new baseline;
- every `history` limit, against samples that now include the period since the
  last assessment, and every `exposure` limit, against the supply or position
  it was set for;
- every `status`, against what the monitoring repository runs today;
- entries for powers the report added or removed, and `covers` against the
  updated graph.

List the monitoring file as a companion artifact in the PR.
