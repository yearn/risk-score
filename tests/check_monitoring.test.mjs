import { test } from "node:test";
import assert from "node:assert/strict";

import {
  validateMonitoringFile,
  evalExpr,
  exprNames,
  toFraction,
  fractionToDecimal,
  monitoringAnchors,
  monitoringStatuses,
  nodeChain,
  knownAddress,
  rawKind,
  formatValue,
  formatSeconds,
  conditionText,
  checkValues,
  snapshotValues,
} from "../src/lib/monitoringSchema.mjs";
import { checkMonitoringCorpus, checkReportMonitoringLinks } from "../scripts/check_monitoring.mjs";
import { KNOWN_CHAINS } from "../scripts/check_graphs.mjs";

const A = (n) => `0x${String(n).repeat(40)}`;

const GRAPH = {
  chain: "ethereum",
  nodes: [
    { id: "token", address: A(1) },
    { id: "pool", address: A(2) },
    { id: "pool-oracle", address: A(3) },
    { id: "safe", address: A(4) },
    { id: "timelock", address: A(5) },
    { id: "dep", label: "No address" },
  ],
  edges: [
    { from: "safe", to: "pool", kind: "holds-role" },
    { from: "timelock", to: "token", kind: "controls" },
  ],
};

/** Minimal valid monitoring file; tests mutate a deep copy. */
function base() {
  return {
    version: 1,
    slug: "demo",
    title: "Demo — Monitoring",
    as_of: { date: "2026-12-01", blocks: [{ chain: "ethereum", number: 1 }] },
    summary: "Demo monitoring.",
    monitor: { id: "demo" },
    nodes: { feed: { label: "Price feed", address: A(9) } },
    timelocks: [{ node: "timelock", delay: 172800, queue_event: "CallScheduled", events: ["MinDelayChange"], status: "live" }],
    safes: [
      {
        node: "safe",
        threshold: 3,
        owners: 5,
        powers: "Replace the pool oracle.",
        activity: { executed: 2, days: 30 },
        status: "not-monitored",
        reason: "Too busy to watch.",
        covered_by: ["oracle"],
        covers: [{ from: "safe", to: "pool" }],
      },
    ],
    events: [{ id: "role", label: "Role granted", node: "token", event: "RoleGranted", meaning: "loss", status: "planned" }],
    checks: [
      {
        id: "oracle",
        label: "Pool oracle",
        period: "1h",
        meaning: "loss",
        status: "live",
        reads: { oracle: { contract: "pool", getter: "priceOracle()(address)", raw: A(3) } },
        levels: [{ changes: true, severity: "critical", basis: "invariant" }],
      },
      {
        id: "ratio",
        label: "Collateral ratio",
        period: "1h",
        meaning: "warning",
        status: "live",
        reads: {
          collateral: { contract: "pool", getter: "info()(uint256,uint256)", index: 0, decimals: 18, raw: "3000000000000000000" },
          debt: { contract: "pool", getter: "info()(uint256,uint256)", index: 1, decimals: 18, raw: "1000000000000000000" },
          price: { contract: "feed", getter: "latestAnswer()(int256)", decimals: 8, raw: "100000000" },
        },
        value: { expr: "collateral * price / debt", format: "percent" },
        levels: [
          { below: 1.5, severity: "high", basis: "history", basis_note: "Never below this in 300 samples." },
          { below: 1.05, severity: "critical", meaning: "loss", basis: "mechanism" },
        ],
        independent_of: ["pool-oracle"],
        blind_to: "A replaced oracle.",
        see: "oracle",
      },
      {
        id: "price",
        label: "Market price",
        period: "10m",
        meaning: "exit",
        status: "live",
        offchain: { source: "Aggregator", url: "https://example.com/price" },
        value: { format: "usd" },
        levels: [{ drop: 0.01, window: 86400, basis: "history", basis_note: "One alert in a year." }],
      },
    ],
  };
}

const run = (doc, ctx = {}) =>
  validateMonitoringFile(doc, { slug: "demo", graph: GRAPH, hasReport: true, knownChains: KNOWN_CHAINS, ...ctx });
const errors = (issues) => issues.filter((i) => i.level === "error").map((i) => i.message);
const warns = (issues) => issues.filter((i) => i.level === "warn").map((i) => i.message);
const mutate = (fn) => {
  const doc = base();
  fn(doc);
  return doc;
};
const check = (doc, id) => doc.checks.find((c) => c.id === id);

test("a complete file has no issues", () => {
  assert.deepEqual(run(base()), []);
});

test("the monitoring files in the repository pass", () => {
  const results = checkMonitoringCorpus();
  assert.ok(results.some((r) => r.slug === "fx-fxusd"));
  assert.deepEqual(results.filter((r) => r.issues.length), []);
});

const REJECTED = [
  ["wrong version", (d) => (d.version = 2), /version must be 1/],
  ["slug mismatch", (d) => (d.slug = "other"), /does not match the filename/],
  ["unknown top-level field", (d) => (d.params = {}), /unknown field 'params'/],
  ["missing as_of blocks", (d) => (d.as_of.blocks = []), /as_of.blocks needs at least one/],
  ["monitor without id", (d) => (d.monitor = {}), /monitor must be \{ id \}/],
  ["live without a monitor", (d) => delete d.monitor, /status is live but the file names no monitor/],
  ["node without address", (d) => delete d.nodes.feed.address, /node 'feed' needs a full address/],
  ["node colliding with the graph", (d) => (d.nodes.pool = { label: "Pool", address: A(8) }), /collides with graph node 'pool'/],
  ["unknown status", (d) => (d.events[0].status = "todo"), /status must be one of/],
  ["not-monitored without reason", (d) => delete d.safes[0].reason, /needs a reason/],
  ["reason on a live entry", (d) => (d.timelocks[0].reason = "x"), /reason is only for a not-monitored entry/],
  ["covered_by an unknown check", (d) => (d.safes[0].covered_by = ["nope"]), /covered_by 'nope' is not a check id/],
  ["covers a missing edge", (d) => (d.safes[0].covers = [{ from: "safe", to: "token" }]), /is not a graph edge/],
  ["covers with extra keys", (d) => (d.safes[0].covers = [{ from: "safe", to: "pool", kind: "x" }]), /covers entries must be \{ from, to \}/],
  ["timelock on an unknown node", (d) => (d.timelocks[0].node = "nope"), /'nope' is not a graph node/],
  ["timelock on an addressless node", (d) => (d.timelocks[0].node = "dep"), /'dep' has no address/],
  ["timelock delay as text", (d) => (d.timelocks[0].delay = "2d"), /delay must be an integer number of seconds/],
  ["timelock without queue event", (d) => delete d.timelocks[0].queue_event, /queue_event must be an event name/],
  ["safe threshold above owners", (d) => (d.safes[0].threshold = 6), /threshold 6 exceeds 5 owners/],
  ["safe without activity", (d) => delete d.safes[0].activity, /activity must be \{ executed, days \}/],
  ["safe without powers", (d) => delete d.safes[0].powers, /powers is missing/],
  ["two entries for one holder", (d) => d.safes.push({ ...d.safes[0] }), /'safe' already has an entry/],
  ["event without meaning", (d) => delete d.events[0].meaning, /meaning must be one of/],
  ["event name with a signature", (d) => (d.events[0].event = "RoleGranted(bytes32)"), /event must be an event name/],
  ["duplicate id across events and checks", (d) => (d.events[0].id = "oracle"), /id 'oracle' is used more than once/],
  ["an id that is also a Safe's node", (d) => (d.events[0].id = "safe"), /id 'safe' is used more than once/],
  ["unknown period", (d) => (check(d, "oracle").period = "hourly"), /period must be one of/],
  ["reads and offchain together", (d) => (check(d, "oracle").offchain = { source: "x", url: "https://x.y" }), /exactly one of reads or offchain/],
  ["neither reads nor offchain", (d) => delete check(d, "price").offchain, /exactly one of reads or offchain/],
  ["offchain without https", (d) => (check(d, "price").offchain.url = "http://x.y"), /offchain must be \{ source, url \}/],
  ["read on an unknown contract", (d) => (check(d, "oracle").reads.oracle.contract = "nope"), /'nope' is not a graph node/],
  ["read name not snake_case", (d) => (check(d, "oracle").reads = { "the-oracle": check(d, "oracle").reads.oracle }), /name must be snake_case/],
  ["getter without return types", (d) => (check(d, "oracle").reads.oracle.getter = "priceOracle()"), /getter must be a cast signature/],
  ["partial address as raw", (d) => (check(d, "oracle").reads.oracle.raw = "0x1234"), /raw must be a quoted integer/],
  ["unquoted integer raw", (d) => (check(d, "ratio").reads.price.raw = 100000000), /raw must be a quoted integer/],
  ["decimals on an address", (d) => (check(d, "oracle").reads.oracle.decimals = 18), /decimals is only for an integer raw/],
  ["bad read arg", (d) => (check(d, "ratio").reads.price.args = [{ asset: "token" }]), /an arg must be an integer string/],
  ["reading through an excluded contract", (d) => (check(d, "ratio").reads.price.contract = "pool-oracle"), /reads through 'pool-oracle'/],
  ["independent_of an unknown node", (d) => (check(d, "ratio").independent_of = ["nope"]), /independent_of 'nope' is not a node/],
  ["see without blind_to", (d) => delete check(d, "ratio").blind_to, /see needs blind_to/],
  ["see an unknown check", (d) => (check(d, "ratio").see = "nope"), /see 'nope' is not another check id/],
  ["unknown value format", (d) => (check(d, "ratio").value.format = "duration"), /value.format must be one of/],
  ["amount without unit", (d) => (check(d, "ratio").value.format = "amount"), /an amount value needs a unit/],
  ["expr naming a missing read", (d) => (check(d, "ratio").value.expr = "collateral / supply"), /expr names 'supply', which is not a read/],
  ["expr with a syntax error", (d) => (check(d, "ratio").value.expr = "collateral ** 2"), /unexpected '\*' in expr/],
  ["expr over an address", (d) => {
    const c = check(d, "oracle");
    c.value = { expr: "oracle * 2", format: "number" };
  }, /expr uses 'oracle', which is not a number/],
  ["value on an address read", (d) => (check(d, "oracle").value = { format: "number" }), /value needs every read to be a number/],
  ["no levels", (d) => (check(d, "oracle").levels = []), /needs one or more levels/],
  ["two conditions in one level", (d) => (check(d, "ratio").levels[0].above = 2), /needs exactly one of/],
  ["changes: false", (d) => (check(d, "oracle").levels[0].changes = false), /changes must be true/],
  ["threshold as text", (d) => (check(d, "ratio").levels[0].below = "150%"), /below must be a number/],
  ["outside out of order", (d) => (check(d, "ratio").levels[0] = { outside: [2, 1], basis: "invariant" }), /outside must be \[low, high\]/],
  ["drop without window", (d) => delete check(d, "price").levels[0].window, /drop needs a window/],
  ["drop above 1", (d) => (check(d, "price").levels[0].drop = 5), /drop must be a fraction/],
  ["window without drop", (d) => (check(d, "ratio").levels[0].window = 60), /window is only for drop/],
  ["numeric condition on an address", (d) => (check(d, "oracle").levels[0] = { above: 1, basis: "invariant" }), /above needs a number/],
  ["unknown basis", (d) => (check(d, "oracle").levels[0].basis = "guess"), /basis must be one of/],
  ["history without a note", (d) => delete check(d, "ratio").levels[0].basis_note, /a history basis needs a basis_note/],
  ["unknown severity", (d) => (check(d, "oracle").levels[0].severity = "urgent"), /severity must be one of/],
  ["bare address in text", (d) => (d.safes[0].powers = `Owns ${A(7)}.`), /an address in text must be a markdown link/],
];

for (const [name, fn, pattern] of REJECTED) {
  test(`rejects ${name}`, () => {
    const found = errors(run(mutate(fn)));
    assert.ok(found.some((m) => pattern.test(m)), `expected ${pattern}, got:\n${found.join("\n") || "(no errors)"}`);
  });
}

test("a missing report or graph is an error", () => {
  assert.match(errors(run(base(), { hasReport: false })).join("\n"), /no matching report/);
  assert.match(errors(run(base(), { graph: undefined })).join("\n"), /no matching graph/);
});

test("anchors and aliases are rejected", () => {
  const found = errors(run(base(), { source: "checks:\n  - &a { id: x }\n  - *a\n" }));
  assert.match(found.join("\n"), /anchors and aliases are not allowed/);
});

test("warnings: stale snapshot, unused node, read left out of expr", () => {
  assert.match(warns(run(base(), { reportLatest: Date.UTC(2026, 11, 20) })).join("\n"), /earlier than the report's latest assessment date/);
  assert.deepEqual(warns(run(base(), { reportLatest: Date.UTC(2026, 11, 1) })), []);
  const unused = mutate((d) => (d.nodes.spare = { label: "Spare", address: A(6) }));
  assert.deepEqual(warns(run(unused)), ["node 'spare' is not used"]);
  const left = mutate((d) => (check(d, "ratio").value.expr = "collateral / debt"));
  assert.deepEqual(warns(run(left)), ["check 'ratio': read 'price' is not used in expr"]);
  assert.deepEqual(errors(run(left)), []);
});

test("a duplicate of a graph node at the same address is only a warning", () => {
  const doc = mutate((d) => (d.nodes.pool = { label: "Pool", address: A(2) }));
  assert.deepEqual(errors(run(doc)), []);
  assert.match(warns(run(doc)).join("\n"), /duplicates graph node 'pool'/);
});

test("raw kinds", () => {
  assert.equal(rawKind("123"), "integer");
  assert.equal(rawKind(A(1)), "address");
  assert.equal(rawKind("false"), "flag");
  for (const bad of [123, false, "-1", "0x12", "1.5", "", undefined]) assert.equal(rawKind(bad), null, String(bad));
});

test("expressions are exact and follow the usual precedence", () => {
  const v = {
    supply: toFraction("9529326687676769676987852", 18),
    debt_a: toFraction("3776923789320186682483538", 18),
    debt_b: toFraction("5752329192131978398267009", 18),
    legacy: toFraction("73706224604596237305", 18),
    a: toFraction("6"),
    b: toFraction("4"),
  };
  assert.equal(fractionToDecimal(evalExpr("supply - debt_a - debt_b - legacy", v), 18), "0.000000000000000000");
  assert.equal(fractionToDecimal(evalExpr("a + b * 2", v), 2), "14.00");
  assert.equal(fractionToDecimal(evalExpr("(a + b) * 2", v), 2), "20.00");
  assert.equal(fractionToDecimal(evalExpr("a - b - 1", v), 0), "1");
  assert.equal(fractionToDecimal(evalExpr("a / b / 2", v), 3), "0.750");
  assert.equal(fractionToDecimal(evalExpr("b / (a + b)", v), 4), "0.4000");
  assert.equal(fractionToDecimal(evalExpr("1.5 * b", v), 1), "6.0");
  assert.equal(fractionToDecimal(evalExpr("b - a", v), 2), "-2.00");
  assert.deepEqual(exprNames("a / (a + b)"), ["a", "b"]);
});

test("expressions reject anything outside the grammar", () => {
  const v = { a: toFraction("1"), zero: toFraction("0") };
  for (const [expr, pattern] of [
    ["", /empty/],
    ["-a", /unexpected '-'/],
    ["a +", /ends early/],
    ["a b", /unexpected 'b'/],
    ["(a", /missing '\)'/],
    ["a ** 2", /unexpected '\*'/],
    ["a % 2", /unexpected '%'/],
    ["A + 1", /unexpected 'A'/],
    ["1e5", /unexpected 'e5'|unexpected 'e'/],
    ["a + missing", /'missing', which is not a read/],
    ["a / zero", /division by zero/],
  ]) {
    assert.throws(() => evalExpr(expr, v), pattern, expr);
  }
});

test("fractions round half up", () => {
  assert.equal(fractionToDecimal(toFraction("1.005"), 2), "1.01");
  assert.equal(fractionToDecimal(toFraction("0.004"), 2), "0.00");
  assert.equal(fractionToDecimal(toFraction("-0.004"), 2), "0.00");
  assert.equal(fractionToDecimal(toFraction("-1.5"), 0), "-2");
  assert.equal(fractionToDecimal(toFraction("123456789", 6), 3), "123.457");
});

test("report links into monitoring files must resolve", () => {
  const docs = new Map([["demo", base()]]);
  assert.deepEqual([...monitoringAnchors(base())].sort(), ["oracle", "price", "ratio", "role", "safe", "timelock"]);
  const ok = "See [the check](../monitoring/demo.yaml#oracle), [the Safe](../monitoring/demo.yaml#safe) and [the file](../monitoring/demo.yaml).";
  assert.deepEqual(checkReportMonitoringLinks(ok, docs), []);
  const bad = "[a](../monitoring/demo.yaml#nope) [b](../monitoring/other.yaml#oracle) `[c](../monitoring/none.yaml)`";
  assert.deepEqual(
    checkReportMonitoringLinks(bad, docs).map((i) => i.message),
    ["links to a missing monitoring anchor: ../monitoring/demo.yaml#nope", "links to a missing monitoring file: ../monitoring/other.yaml#oracle"],
  );
});

test("a report's monitored / not monitored mark must match the entry's status", () => {
  const docs = new Map([["demo", base()]]);
  assert.deepEqual(Object.fromEntries(monitoringStatuses(base())), {
    timelock: "live",
    safe: "not-monitored",
    role: "planned",
    oracle: "live",
    ratio: "live",
    price: "live",
  });
  const ok =
    "None ([monitored](../monitoring/demo.yaml#oracle)); none ([not monitored](../monitoring/demo.yaml#safe)); " +
    "none (not monitored yet; [check planned](../monitoring/demo.yaml#role)); see [the role event](../monitoring/demo.yaml#role).";
  assert.deepEqual(checkReportMonitoringLinks(ok, docs), []);
  const bad =
    "[not monitored](../monitoring/demo.yaml#role) [Monitored](../monitoring/demo.yaml#role) " +
    "[monitored](../monitoring/demo.yaml#safe) [not monitored](../monitoring/demo.yaml#oracle)";
  assert.deepEqual(checkReportMonitoringLinks(bad, docs), [
    { level: "warning", message: 'marks ../monitoring/demo.yaml#role as "not monitored" but its entry is planned' },
    { level: "warning", message: 'marks ../monitoring/demo.yaml#role as "monitored" but its entry is planned' },
    { level: "warning", message: 'marks ../monitoring/demo.yaml#safe as "monitored" but its entry is not-monitored' },
    { level: "warning", message: 'marks ../monitoring/demo.yaml#oracle as "not monitored" but its entry is live' },
  ]);
});

test("a stored address is resolved on the chain of the contract it was read from", () => {
  const graph = {
    chain: "ethereum",
    nodes: [
      { id: "pool", address: A(2) },
      { id: "oracle-eth", address: A(3) },
      { id: "base-token", address: A(6), chain: "base" },
      { id: "base-oracle", address: A(3), chain: "Base" },
    ],
  };
  const doc = { nodes: { feed: { label: "Feed", address: A(9), chain: "arbitrum" }, pool: { label: "Pool", address: A(2), chain: "base" } } };

  // A node's own chain, then the graph's; a file node wins over a graph node.
  assert.equal(nodeChain("oracle-eth", doc, graph), "ethereum");
  assert.equal(nodeChain("base-token", doc, graph), "base");
  assert.equal(nodeChain("base-oracle", doc, graph), "base");
  assert.equal(nodeChain("feed", doc, graph), "arbitrum");
  assert.equal(nodeChain("pool", doc, graph), "base");
  assert.equal(nodeChain("missing", doc, graph), "ethereum");
  assert.equal(nodeChain("missing", {}, undefined), "ethereum");

  // The same address is a different contract on another chain.
  assert.equal(knownAddress(A(3), "ethereum", doc, graph), "oracle-eth");
  assert.equal(knownAddress(A(3), "base", doc, graph), "base-oracle");
  assert.equal(knownAddress(A(3), "arbitrum", doc, graph), undefined);
  // Nodes of the monitoring file are known too, and matching ignores case.
  assert.equal(knownAddress(A(9).toUpperCase().replace("0X", "0x"), "arbitrum", doc, graph), "feed");
  assert.equal(knownAddress(A(9), "ethereum", doc, graph), undefined);
  assert.equal(knownAddress(A(7), "ethereum", doc, graph), undefined);
});

test("values are shown to three significant figures unless the check says otherwise", () => {
  const f = (v) => toFraction(v);
  assert.equal(formatValue(f("1.678032"), { format: "percent" }), "168%");
  assert.equal(formatValue(f("0.203848"), { format: "percent" }), "20.4%");
  assert.equal(formatValue(f("1.138048"), { format: "usd", precision: 4 }), "$1.138");
  assert.equal(formatValue(f("0.99"), { format: "usd" }), "$0.99");
  assert.equal(formatValue(f("3919886.55"), { format: "amount", unit: "USDC" }), "3.92M USDC");
  assert.equal(formatValue(f("73.706"), { format: "amount", unit: "fxUSD" }), "73.7 fxUSD");
  assert.equal(formatValue(f("0"), { format: "amount", unit: "fxUSD" }), "0 fxUSD");
  assert.equal(formatValue(f("1.000372"), { format: "number", precision: 5 }), "1.0004");
  assert.equal(formatValue(f("1.12402"), {}), "1.12");
});

test("durations", () => {
  assert.equal(formatSeconds(259200), "3 days");
  assert.equal(formatSeconds(86400), "24 hours");
  assert.equal(formatSeconds(3600), "1 hour");
  assert.equal(formatSeconds(5400), "90 minutes");
  assert.equal(formatSeconds(45), "45 seconds");
});

test("conditions read in the check's own units", () => {
  const percent = { format: "percent" };
  assert.equal(conditionText({ changes: true }), "Any change");
  assert.equal(conditionText({ falls: true }), "Any fall");
  assert.equal(conditionText({ below: 1.2 }, percent), "Below 120%");
  assert.equal(conditionText({ above: 0.98 }, percent), "Above 98%");
  assert.equal(conditionText({ above: 74 }, { format: "amount", unit: "fxUSD" }), "Above 74 fxUSD");
  assert.equal(conditionText({ below: 2000000 }, { format: "amount", unit: "USDC" }), "Below 2M USDC");
  assert.equal(conditionText({ outside: [0.995, 1.005] }, { format: "number", precision: 5 }), "Outside 0.995–1.005");
  assert.equal(conditionText({ drop: 0.0025, window: 86400 }), "0.25% below its 24-hour high");
  assert.equal(conditionText({ drop: 0.01, window: "all" }), "1% below its peak");
  assert.equal(conditionText({ drop: 0.05, window: 604800 }), "5% below its 7-day high");
});

test("check values come from the stored reads", () => {
  const doc = base();
  const show = (id) => checkValues(check(doc, id)).map((v) => `${v.name}=${fractionToDecimal(v.value, 2)}`);
  assert.deepEqual(show("ratio"), ["=3.00"]);
  assert.deepEqual(show("oracle"), []);
  assert.deepEqual(show("price"), []);
  check(doc, "ratio").value = { format: "number" };
  assert.deepEqual(show("ratio"), ["collateral=3.00", "debt=1.00", "price=1.00"]);
});

// The same graph with holder and delay tags, which turn the coverage rules on.
const TAGGED = {
  ...GRAPH,
  nodes: GRAPH.nodes.map((n) =>
    n.id === "safe" ? { ...n, category: "governance", holder: "safe" } : n.id === "timelock" ? { ...n, category: "governance", holder: "timelock" } : n,
  ),
  edges: [
    { from: "safe", to: "pool", kind: "holds-role", label: "ORACLE_ROLE", delay: "none" },
    { from: "safe", to: "token", kind: "holds-role", label: "PAUSER", delay: "none" },
    { from: "timelock", to: "token", kind: "controls", delay: "2d" },
  ],
};
/** base(), with every zero-delay power of TAGGED accounted for. */
const covered = (fn) =>
  mutate((d) => {
    check(d, "oracle").covers = [{ from: "safe", to: "pool" }];
    d.unwatched = [{ from: "safe", to: "token", reason: "Pauses transfers only." }];
    fn?.(d);
  });
const tagged = (doc) => run(doc, { graph: TAGGED });

test("a tagged graph with every power accounted for has no issues", () => {
  assert.deepEqual(tagged(covered()), []);
});

test("coverage: a zero-delay power needs a cover, a watched Safe or a stated reason", () => {
  const uncovered = covered((d) => delete check(d, "oracle").covers);
  assert.deepEqual(warns(tagged(uncovered)), [
    "zero-delay power 'safe' → 'pool' (ORACLE_ROLE) has no entry: cover it with a check or event, watch its Safe, or list it under unwatched with a reason",
  ]);
  // The Safe's own `covers` does not count while it is not watched ...
  assert.deepEqual(uncovered.safes[0].covers, [{ from: "safe", to: "pool" }]);
  // ... but a watched Safe's queue accounts for every power it holds.
  for (const status of ["live", "planned"]) {
    const watched = covered((d) => {
      delete check(d, "oracle").covers;
      delete d.unwatched;
      delete d.safes[0].reason;
      d.safes[0].status = status;
    });
    assert.deepEqual(tagged(watched), [], status);
  }
  const event = covered((d) => {
    delete check(d, "oracle").covers;
    d.events[0].covers = [{ from: "safe", to: "pool" }];
  });
  assert.deepEqual(tagged(event), []);
});

test("coverage: an unwatched power must be a zero-delay edge, with a reason, and not covered as well", () => {
  for (const [name, fn, pattern] of [
    ["not an edge", (d) => (d.unwatched[0].to = "pool-oracle"), /unwatched 1: 'safe' → 'pool-oracle' is not a graph edge/],
    ["an edge with a delay", (d) => (d.unwatched[0] = { from: "timelock", to: "token", reason: "x" }), /does not tag 'timelock' → 'token' as delay: none/],
    ["no reason", (d) => delete d.unwatched[0].reason, /unwatched 1 must be \{ from, to, reason \}/],
    ["extra key", (d) => (d.unwatched[0].note = "x"), /unwatched 1 must be \{ from, to, reason \}/],
    ["listed twice", (d) => d.unwatched.push({ ...d.unwatched[0] }), /is listed more than once/],
    ["not a list", (d) => (d.unwatched = {}), /'unwatched' must be a list/],
  ]) {
    const found = errors(tagged(covered(fn)));
    assert.ok(found.some((m) => pattern.test(m)), `${name}: expected ${pattern}, got:\n${found.join("\n") || "(no errors)"}`);
  }
  const both = covered((d) => d.unwatched.push({ from: "safe", to: "pool", reason: "Covered too." }));
  assert.deepEqual(warns(tagged(both)), ["unwatched 'safe' → 'pool' (ORACLE_ROLE) is already covered; remove it from unwatched"]);
});

test("coverage: a timelock that acts needs an entry, and entries sit on the right kind of node", () => {
  assert.deepEqual(warns(tagged(covered((d) => (d.timelocks = [])))), ["timelock 'timelock' has no entry under timelocks"]);
  const swapped = covered((d) => {
    d.timelocks[0].node = "safe";
    d.safes[0].node = "timelock";
  });
  const found = errors(tagged(swapped)).join("\n");
  assert.match(found, /the graph tags 'safe' as a safe, not a timelock/);
  assert.match(found, /the graph tags 'timelock' as a timelock, not a safe/);
});

test("coverage: a tagged graph must be tagged all the way", () => {
  const partial = {
    ...TAGGED,
    nodes: [...TAGGED.nodes, { id: "council", category: "governance", address: A(7) }],
    edges: [...TAGGED.edges, { from: "safe", to: "pool-oracle", kind: "controls" }, { from: "council", to: "safe", kind: "controls" }],
  };
  assert.deepEqual(warns(run(covered(), { graph: partial })), [
    "graph: edge 'safe' → 'pool-oracle' has no delay tag",
    "graph: governance node 'council' has no holder tag",
  ]);
});

test("coverage: an untagged graph asks for nothing, but unwatched then has nothing to point at", () => {
  assert.deepEqual(run(base()), []);
  const found = errors(run(mutate((d) => (d.unwatched = [{ from: "safe", to: "pool", reason: "x" }]))));
  assert.deepEqual(found, ["unwatched 1: the graph does not tag 'safe' → 'pool' as delay: none"]);
});

test("a value the stored reads cannot give is reported, not thrown", () => {
  // Zero debt is a valid state for a pool, and the file that records it is
  // valid: the page must still build.
  const doc = mutate((d) => (check(d, "ratio").reads.debt.raw = "0"));
  assert.deepEqual(run(doc), []);
  assert.throws(() => checkValues(check(doc, "ratio")), /division by zero/);
  assert.deepEqual(snapshotValues(check(doc, "ratio")), { values: [], error: "division by zero" });
  const ok = snapshotValues(check(base(), "ratio"));
  assert.equal(ok.error, undefined);
  assert.equal(fractionToDecimal(ok.values[0].value, 2), "3.00");
  assert.deepEqual(snapshotValues(check(base(), "oracle")), { values: [] });
});
