import { test } from "node:test";
import assert from "node:assert/strict";

import {
  validateFlowFile,
  formatParamValue,
  displayParam,
  interpolate,
  resolveRoute,
  scaleRaw,
  mixShares,
} from "../src/lib/flowSchema.mjs";
import { checkFlowCorpus, reportLatestTime, checkReportFlowLinks, flowAnchors } from "../scripts/check_flows.mjs";
import { assignHeadingIds } from "../src/lib/markdownAnchors.ts";
import fs from "node:fs";
import { KNOWN_CHAINS } from "../scripts/check_graphs.mjs";

const GRAPH = {
  chain: "ethereum",
  nodes: [
    { id: "vault", address: "0x1111111111111111111111111111111111111111" },
    { id: "pool", address: "0x2222222222222222222222222222222222222222" },
  ],
};

/** Minimal valid flow file; tests mutate a deep copy. */
function base() {
  return {
    version: 1,
    slug: "demo",
    title: "Demo — Fund Flows",
    as_of: { date: "2026-12-01", blocks: [{ chain: "ethereum", number: 1 }] },
    summary: "Demo flows.",
    actors: { user: { label: "Holder" } },
    assets: { USDC: { label: "USDC", address: "0x3333333333333333333333333333333333333333" } },
    params: {
      cooldown: { label: "Cooldown", format: "duration", raw: "3600", read: { contract: "pool", getter: "cooldown()(uint256)" } },
    },
    flows: [
      {
        id: "redeem",
        title: "Redeem",
        summary: "Redeem shares.",
        actor: "user",
        gives: "vault",
        receives: "USDC",
        fee: "none",
        risks: [{ type: "payout", description: "Shared risk." }],
        routes: [
          {
            id: "queue",
            label: "Queue",
            delay: "cooldown",
            steps: [
              { type: "call", from: "user", to: "pool", function: "requestRedeem", action: "Request redemption" },
              { type: "wait", duration: "cooldown" },
              { type: "burn", holder: "user", asset: "vault" },
              { type: "transfer", from: "pool", to: "user", asset: "USDC" },
            ],
          },
        ],
      },
    ],
  };
}

const run = (flow, ctx = {}) =>
  validateFlowFile(flow, { slug: "demo", graph: GRAPH, hasReport: true, knownChains: KNOWN_CHAINS, ...ctx });
const errors = (issues) => issues.filter((i) => i.level === "error").map((i) => i.message);
const warns = (issues) => issues.filter((i) => i.level === "warn").map((i) => i.message);
const mutate = (fn) => {
  const f = structuredClone(base());
  fn(f);
  return f;
};
const route = (f) => f.flows[0].routes[0];

test("a well-formed flow file has no issues", () => {
  assert.deepEqual(run(base()), []);
});

test("every flow file in the repository passes without errors", () => {
  for (const { slug, issues } of checkFlowCorpus()) {
    assert.deepEqual(errors(issues), [], `${slug} has errors`);
  }
});

test("schema version, slug, report and graph are required", () => {
  assert.ok(errors(run(mutate((f) => (f.version = 2)))).some((m) => /version must be 1/.test(m)));
  assert.ok(errors(run(mutate((f) => (f.slug = "other")))).some((m) => /does not match the filename/.test(m)));
  assert.ok(errors(run(base(), { hasReport: false })).some((m) => /no matching report/.test(m)));
  assert.ok(errors(run(base(), { graph: undefined })).some((m) => /no matching graph/.test(m)));
});

test("YAML anchors and aliases are rejected, emphasis in text is not", () => {
  assert.ok(errors(run(base(), { source: "risks: &shared\n  - a\nother: *shared\n" })).some((m) => /anchors/.test(m)));
  assert.deepEqual(errors(run(base(), { source: "summary: Pays *pro rata* & more\n" })), []);
});

test("unknown fields and mismatched step fields are errors", () => {
  assert.ok(errors(run(mutate((f) => (route(f).colour = "red")))).some((m) => /unknown field 'colour'/.test(m)));
  assert.ok(
    errors(run(mutate((f) => (route(f).steps[2].to = "user")))).some((m) => /\(burn\): unknown field 'to'/.test(m)),
  );
  assert.ok(errors(run(mutate((f) => (route(f).steps[0].type = "teleport")))).some((m) => /type must be one of/.test(m)));
});

test("ids must resolve against the graph, actors, assets and params", () => {
  assert.ok(errors(run(mutate((f) => (route(f).steps[3].from = "ghost")))).some((m) => /unknown participant 'ghost'/.test(m)));
  assert.ok(errors(run(mutate((f) => (route(f).steps[3].asset = "DAI")))).some((m) => /unknown asset 'DAI'/.test(m)));
  assert.ok(errors(run(mutate((f) => (f.flows[0].summary = "Fee {{nope}}")))).some((m) => /unknown parameter/.test(m)));
  assert.ok(errors(run(mutate((f) => (f.flows[0].summary = "Cap {{cooldown.limit}}")))).some((m) => /has no limit/.test(m)));
});

test("asset expressions are machine-readable", () => {
  assert.deepEqual(errors(run(mutate((f) => (route(f).steps[3].asset = { pro_rata: ["USDC", "vault"] })))), []);
  assert.ok(errors(run(mutate((f) => (route(f).steps[3].asset = ["USDC", "vault"])))).some((m) => /one_of \| pro_rata \| all_of/.test(m)));
  assert.ok(errors(run(mutate((f) => (route(f).steps[3].asset = { one_of: ["USDC"] })))).some((m) => /two or more/.test(m)));
});

test("route header must agree with its steps", () => {
  const noWait = mutate((f) => route(f).steps.splice(1, 1));
  assert.ok(errors(run(noWait)).some((m) => /no step waits for it/.test(m)));
  const instant = mutate((f) => (route(f).delay = "none"));
  assert.ok(errors(run(instant)).some((m) => /delay is 'none' but a step waits/.test(m)));
  const undelivered = mutate((f) => (route(f).steps[3].to = "pool"));
  assert.ok(warns(run(undelivered)).some((m) => /receives USDC but no transfer or mint/.test(m)));
});

test("fee and delay are required after defaults, and may be 'unknown'", () => {
  assert.ok(errors(run(mutate((f) => delete f.flows[0].fee))).some((m) => /no fee/.test(m)));
  assert.deepEqual(errors(run(mutate((f) => (f.flows[0].fee = "unknown")))), []);
});

test("an active blocker needs evidence; status values are closed", () => {
  const active = mutate((f) => (route(f).steps[0].blocked_when = [{ condition: "x", consequence: "y", status: "active" }]));
  assert.ok(errors(run(active)).some((m) => /active constraint needs evidence/.test(m)));
  active.flows[0].routes[0].steps[0].blocked_when[0].evidence = { url: "https://example.org", symbol: "X" };
  assert.deepEqual(errors(run(active)), []);
  const bad = mutate((f) => (route(f).steps[0].blocked_when = [{ condition: "x", consequence: "y", status: "maybe" }]));
  assert.ok(errors(run(bad)).some((m) => /status must be one of/.test(m)));
});

test("calls need a function or an action", () => {
  assert.ok(
    errors(run(mutate((f) => { delete route(f).steps[0].function; delete route(f).steps[0].action; }))).some((m) =>
      /needs a 'function', an 'action'/.test(m),
    ),
  );
  assert.deepEqual(errors(run(mutate((f) => delete route(f).steps[0].function))), []);
});

test("parameters need a source, integer raw values and resolvable getter args", () => {
  assert.ok(errors(run(mutate((f) => delete f.params.cooldown.read))).some((m) => /needs read \(getter\), evidence or todo/.test(m)));
  assert.ok(errors(run(mutate((f) => (f.params.cooldown.raw = "1e18")))).some((m) => /quoted integer string/.test(m)));
  const withArg = mutate((f) => (f.params.cooldown.read.args = [{ node: "vault" }, "1000000"]));
  assert.deepEqual(errors(run(withArg)), []);
  const badArg = mutate((f) => (f.params.cooldown.read.args = [{ node: "user" }]));
  assert.ok(errors(run(badArg)).some((m) => /does not resolve to an address/.test(m)));
});

test("a flow node duplicating a graph node warns at the same address, errors at another", () => {
  const same = mutate((f) => (f.nodes = { pool: { label: "Pool", address: GRAPH.nodes[1].address } }));
  assert.ok(warns(run(same)).some((m) => /duplicates graph node 'pool'/.test(m)));
  const other = mutate((f) => (f.nodes = { pool: { label: "Pool", address: GRAPH.nodes[0].address } }));
  assert.ok(errors(run(other)).some((m) => /collides with graph node 'pool'/.test(m)));
});

test("a flows file older than the report warns, it does not fail", () => {
  const issues = run(base(), { reportLatest: Date.parse("December 5, 2026") + 86400000 * 30 });
  assert.deepEqual(errors(issues), []);
  assert.ok(warns(issues).some((m) => /earlier than the report/.test(m)));
});

test("route fields override flow defaults; risks and terms add up", () => {
  const flow = { actor: "user", fee: "none", risks: [{ type: "payout" }], terms: [{ label: "a" }] };
  const r = resolveRoute(flow, { fee: "instant-fee", risks: [{ type: "permission" }] });
  assert.equal(r.actor, "user");
  assert.equal(r.fee, "instant-fee");
  assert.deepEqual(r.risks.map((k) => k.type), ["payout", "permission"]);
  assert.equal(r.terms.length, 1);
});

test("parameter values are derived from raw with integer-safe scaling", () => {
  assert.equal(scaleRaw("10000000000000000", 18), "0.01");
  assert.equal(scaleRaw("136466586273874693089551052", 18), "136466586.273874693089551052");
  assert.equal(formatParamValue({ format: "percent", decimals: 18, raw: "10000000000000000" }), "1%");
  assert.equal(formatParamValue({ format: "percent", decimals: 9, raw: "25000000" }), "2.5%");
  assert.equal(formatParamValue({ format: "percent", decimals: 6, raw: "1000" }), "0.1%");
  assert.equal(formatParamValue({ format: "percent", decimals: 9, raw: "0" }), "0%");
  assert.equal(formatParamValue({ format: "usd", decimals: 18, raw: "995000000000000000" }), "$0.995");
  assert.equal(formatParamValue({ format: "duration", raw: "3600" }), "60 min");
  assert.equal(formatParamValue({ format: "duration", raw: "604800" }), "7 days");
  assert.equal(formatParamValue({ format: "amount", decimals: 6, unit: "waEthUSDC", raw: "9949883" }), "9.95 waEthUSDC");
  assert.equal(formatParamValue({ format: "amount", decimals: 6, unit: "USDC", raw: "37884484803151" }), "37.9M USDC");
  assert.equal(
    formatParamValue({ format: "amount", decimals: 18, unit: "GHO", precision: 6, raw: "136261439779805994627333090" }),
    "136.261M GHO",
  );
  const params = { fee: { format: "percent", decimals: 18, raw: "10000000000000000", limit: { raw: "50000000000000000" } } };
  assert.equal(interpolate("{{fee}} (max {{fee.limit}})", params), "1% (max 5%)");
});

test("asset combinators reject non-id and duplicate entries", () => {
  const withNull = mutate((f) => (route(f).steps[3].asset = { one_of: ["USDC", null] }));
  assert.match(errors(run(withNull)).join("\n"), /one_of entries must be asset ids, found null/);
  const dupe = mutate((f) => (route(f).steps[3].asset = { pro_rata: ["USDC", "USDC"] }));
  assert.match(errors(run(dupe)).join("\n"), /pro_rata lists 'USDC' more than once/);
});

test("delays and waits need duration parameters; fees cannot be durations", () => {
  const pct = { label: "Fee", format: "percent", decimals: 2, raw: "1", evidence: "https://example.com" };
  const asDelay = mutate((f) => {
    f.params.pct = pct;
    route(f).delay = "pct";
    route(f).steps[1].duration = "pct";
  });
  const msgs = errors(run(asDelay)).join("\n");
  assert.match(msgs, /delay: parameter 'pct' is a percent; expected duration/);
  assert.match(msgs, /duration: parameter 'pct' is a percent; expected duration/);
  const durationFee = mutate((f) => (f.flows[0].fee = "cooldown"));
  assert.match(errors(run(durationFee)).join("\n"), /fee: parameter 'cooldown' is a duration; expected percent or usd or amount/);
});

test("the document title and summary are checked like every other text", () => {
  const bad = mutate((f) => (f.summary = "Fee {{absent}}"));
  assert.match(errors(run(bad)).join("\n"), /^summary: unknown parameter '\{\{absent\}\}'/m);
  const routeLabel = mutate((f) => (route(f).label = "Queue {{absent}}"));
  assert.match(errors(run(routeLabel)).join("\n"), /label: unknown parameter/);
});

test("estimates are offchain values, render with ~, and cannot carry a getter", () => {
  const est = { label: "Typical wait", format: "duration", raw: "86400", estimate: true, evidence: "https://example.com" };
  assert.equal(displayParam(est), "~1 day");
  assert.equal(interpolate("within {{w}}", { w: est }), "within ~1 day");
  const withRead = mutate((f) => (f.params.cooldown.estimate = true));
  assert.match(errors(run(withRead)).join("\n"), /a getter value is enforced onchain/);
  const ok = mutate((f) => {
    f.params.wait = est;
    route(f).delay = "wait";
    route(f).steps[1].duration = "wait";
  });
  assert.deepEqual(errors(run(ok)), []);
});

test("flow- and route-level blockers are validated and add up on every route", () => {
  const f = mutate((x) => {
    x.flows[0].blocked_when = [{ condition: "paused", consequence: "reverts" }];
    route(x).blocked_when = [{ condition: "short", consequence: "partial", status: "active", evidence: "https://example.com" }];
  });
  assert.deepEqual(errors(run(f)), []);
  assert.deepEqual(
    resolveRoute(f.flows[0], route(f)).blocked_when.map((b) => b.condition),
    ["paused", "short"],
  );
  const noEvidence = mutate((x) => (x.flows[0].blocked_when = [{ condition: "c", consequence: "d", status: "active" }]));
  assert.match(errors(run(noEvidence)).join("\n"), /flow 'redeem' blocked_when 1: an active constraint needs evidence/);
});

test("list fields of the wrong type are reported, not thrown", () => {
  for (const key of ["blocked_when", "risks", "terms"]) {
    for (const level of ["flow", "route"]) {
      const f = mutate((x) => {
        const target = level === "flow" ? x.flows[0] : route(x);
        target[key] = { condition: "c", consequence: "d" };
      });
      let issues;
      assert.doesNotThrow(() => (issues = run(f)), `${level} ${key} as a mapping`);
      assert.match(errors(issues).join("\n"), new RegExp(`${key} must be a list`), `${level} ${key}`);
    }
  }
});

test("report dates compare as calendar days in any timezone", () => {
  const saved = process.env.TZ;
  try {
    for (const tz of ["America/Los_Angeles", "UTC", "Pacific/Auckland"]) {
      process.env.TZ = tz;
      assert.equal(reportLatestTime("**Assessment Date:** July 27, 2026"), Date.UTC(2026, 6, 27), tz);
      const same = mutate((f) => (f.as_of.date = "2026-07-27"));
      assert.deepEqual(warns(run(same, { reportLatest: reportLatestTime("**Assessment Date:** July 27, 2026") })), [], tz);
    }
  } finally {
    if (saved === undefined) delete process.env.TZ;
    else process.env.TZ = saved;
  }
});

test("a getter argument can be another read parameter's value", () => {
  const ok = mutate((f) => {
    f.params.cost = { label: "Cost", format: "amount", unit: "USDC", raw: "5", read: { contract: "pool", getter: "quote(uint256)(uint256)", args: [{ param: "cooldown" }] } };
    f.flows[0].summary = "Cost {{cost}}.";
  });
  assert.deepEqual(errors(run(ok)), []);
  const self = mutate((f) => (f.params.cooldown.read.args = [{ param: "cooldown" }]));
  assert.match(errors(run(self)).join("\n"), /read arg param 'cooldown' is not another parameter/);
  const offchain = mutate((f) => {
    f.params.est = { label: "Est", format: "duration", raw: "1", estimate: true, evidence: "https://example.com" };
    f.params.cooldown.read.args = [{ param: "est" }];
  });
  assert.match(errors(run(offchain)).join("\n"), /read arg param 'est' must itself be read onchain/);
});

test("report links into flows files must name an existing file and anchor", () => {
  const flows = new Map([["demo", base()]]);
  assert.deepEqual([...flowAnchors(base())].sort(), ["parameters", "redeem", "redeem-queue"]);
  const report = [
    "[ok](../flows/demo.yaml#redeem-queue)",
    "[ok](../flows/demo.yaml)",
    "[bad](../flows/demo.yaml#redeem-instant)",
    "[gone](../flows/other.yaml#redeem)",
  ].join("\n");
  assert.deepEqual(
    checkReportFlowLinks(report, flows).map((i) => i.message),
    [
      "links to a missing flows anchor: ../flows/demo.yaml#redeem-instant",
      "links to a missing flows file: ../flows/other.yaml#redeem",
    ],
  );
});

test("report flow links are read as markdown: titles, references, not code", () => {
  const flows = new Map([["demo", base()]]);
  const report = [
    '[titled](../flows/demo.yaml#nope "Route card")',
    "[ref][r]",
    "`[in code](../flows/demo.yaml#code-example)`",
    "",
    "```",
    "[in a fence](../flows/demo.yaml#fenced)",
    "```",
    "",
    "| Exit |",
    "|---|",
    "| [cell](../flows/demo.yaml#table-cell) |",
    "",
    "[r]: ../flows/demo.yaml#ref-target",
  ].join("\n");
  assert.deepEqual(
    checkReportFlowLinks(report, flows).map((i) => i.message).sort(),
    [
      "links to a missing flows anchor: ../flows/demo.yaml#nope",
      "links to a missing flows anchor: ../flows/demo.yaml#ref-target",
      "links to a missing flows anchor: ../flows/demo.yaml#table-cell",
    ],
  );
});

test("parameter read args may not form a cycle of any length", () => {
  const read = (ref) => ({ contract: "pool", getter: "f(uint256)(uint256)", args: [{ param: ref }] });
  const cyc = mutate((f) => {
    for (const [id, ref] of [["a", "b"], ["b", "c"], ["c", "a"]]) {
      f.params[id] = { label: id, format: "amount", unit: "X", raw: "1", read: read(ref) };
    }
    f.flows[0].summary = "{{a}} {{b}} {{c}}";
  });
  assert.match(errors(run(cyc)).join("\n"), /read args form a cycle: a → b → c → a/);
  const neg = mutate((f) => (f.params.cooldown.read.index = -1));
  assert.match(errors(run(neg)).join("\n"), /read.index must be an integer ≥ 0/);
});

test("every report anchor a flows file links to exists", () => {
  const dir = new URL("../reports/flows/", import.meta.url);
  for (const file of fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))) {
    const text = fs.readFileSync(new URL(file, dir), "utf8");
    for (const [, slug, anchor] of text.matchAll(/reports?\/(?:report\/)?([a-z0-9-]+)\.md#([a-z0-9-]+)/g)) {
      const report = fs.readFileSync(new URL(`../reports/report/${slug}.md`, import.meta.url), "utf8");
      const ids = [...assignHeadingIds(report).values()].flat();
      assert.ok(ids.includes(anchor), `${file}: ${slug}.md#${anchor} is not a heading`);
    }
  }
});

test("a flow's mix names two or more assets with amount parameters", () => {
  const withMix = (fn) =>
    mutate((f) => {
      f.params.a = { label: "A per share", format: "amount", unit: "A", decimals: 18, raw: "250000000000000000", evidence: "https://example.com" };
      f.params.b = { label: "B per share", format: "amount", unit: "B", decimals: 6, raw: "750000", evidence: "https://example.com" };
      f.flows[0].mix = [
        { asset: "vault", param: "a" },
        { asset: "USDC", param: "b" },
      ];
      fn?.(f);
    });
  assert.deepEqual(run(withMix()), []);
  const shares = mixShares(withMix().flows[0].mix, withMix().params);
  assert.deepEqual(shares, [
    { asset: "vault", share: 0.25 },
    { asset: "USDC", share: 0.75 },
  ]);
  for (const [name, fn, pattern] of [
    ["one part", (f) => f.flows[0].mix.pop(), /mix needs a list of two or more/],
    ["not a list", (f) => (f.flows[0].mix = { asset: "vault", param: "a" }), /mix needs a list of two or more/],
    ["extra key", (f) => (f.flows[0].mix[0].note = "x"), /mix 1 must be \{ asset, param \}/],
    ["unknown asset", (f) => (f.flows[0].mix[0].asset = "nope"), /unknown asset 'nope'/],
    ["unknown parameter", (f) => (f.flows[0].mix[1].param = "nope"), /'nope' is not a parameter id/],
    ["a duration parameter", (f) => (f.flows[0].mix[1].param = "cooldown"), /parameter 'cooldown' is a duration; expected amount/],
    ["the same asset twice", (f) => (f.flows[0].mix[1].asset = "vault"), /asset 'vault' is listed more than once/],
  ]) {
    const found = errors(run(withMix(fn)));
    assert.ok(found.some((m) => pattern.test(m)), `${name}: expected ${pattern}, got:\n${found.join("\n") || "(no errors)"}`);
  }
  // Nothing to divide by: every share is zero rather than NaN.
  const empty = withMix((f) => {
    f.params.a.raw = "0";
    f.params.b.raw = "0";
  });
  assert.deepEqual(mixShares(empty.flows[0].mix, empty.params).map((m) => m.share), [0, 0]);
});
