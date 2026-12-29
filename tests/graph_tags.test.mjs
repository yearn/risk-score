import { test } from "node:test";
import assert from "node:assert/strict";

import {
  HOLDERS,
  DELAY_KINDS,
  isDelay,
  delaySeconds,
  delayText,
  nodeTagProblem,
  edgeTagProblem,
  isTagged,
  graphPowers,
} from "../src/lib/graphTags.mjs";
import { findGraphIssues } from "../scripts/check_graphs.mjs";

test("a delay is none or a whole number of minutes, hours or days", () => {
  for (const ok of ["none", "30m", "48h", "3d", "14d"]) assert.equal(isDelay(ok), true, ok);
  for (const bad of ["", "0d", "3", "3 days", "3D", "1w", "1.5d", "-1d", "no", 3, null, undefined]) {
    assert.equal(isDelay(bad), false, String(bad));
  }
  assert.equal(delaySeconds("none"), 0);
  assert.equal(delaySeconds("30m"), 1800);
  assert.equal(delaySeconds("48h"), 172800);
  assert.equal(delaySeconds("3d"), 259200);
  assert.throws(() => delaySeconds("soon"), /not a delay/);
  assert.equal(delayText("none"), "no delay");
  assert.equal(delayText("3d"), "3-day delay");
  assert.equal(delayText("48h"), "48-hour delay");
});

test("tag problems name the node or edge", () => {
  assert.equal(nodeTagProblem({ id: "a" }), null);
  for (const holder of HOLDERS) assert.equal(nodeTagProblem({ id: "a", holder }), null);
  assert.match(nodeTagProblem({ id: "a", holder: "multisig" }), /node 'a' has unknown holder 'multisig'/);
  assert.equal(edgeTagProblem({ from: "a", to: "b", kind: "holds-role" }), null);
  for (const kind of DELAY_KINDS) assert.equal(edgeTagProblem({ from: "a", to: "b", kind, delay: "none" }), null);
  assert.match(edgeTagProblem({ from: "a", to: "b", kind: "controls", delay: "3 days" }), /invalid delay '3 days'/);
  assert.match(edgeTagProblem({ from: "a", to: "b", kind: "proposes-on", delay: "3d" }), /proposes-on edge, which takes no delay/);
  assert.match(edgeTagProblem({ from: "a", to: "b", kind: "allocates-to", delay: "none" }), /takes no delay/);
});

const GRAPH = {
  nodes: [
    { id: "safe", category: "governance", holder: "safe" },
    { id: "lock", category: "governance", holder: "timelock" },
    { id: "idle-lock", category: "governance", holder: "timelock" },
    { id: "dao", category: "governance" },
    { id: "token", category: "governance" },
    { id: "vault", category: "vault" },
    { id: "minter", category: "infra" },
  ],
  edges: [
    { from: "safe", to: "vault", kind: "holds-role", delay: "none", label: "PAUSER" },
    { from: "safe", to: "minter", kind: "controls" },
    { from: "safe", to: "lock", kind: "proposes-on" },
    { from: "lock", to: "vault", kind: "controls", delay: "2d" },
    { from: "dao", to: "safe", kind: "controls" },
    { from: "minter", to: "vault", kind: "mints" },
  ],
};

test("a tagged graph says which timelocks and zero-delay powers need watching", () => {
  const p = graphPowers(GRAPH);
  // A timelock that acts on nothing asks for no entry.
  assert.deepEqual(p.timelocks, ["lock"]);
  assert.deepEqual(p.zeroDelay.map((e) => `${e.from}>${e.to}`), ["safe>vault"]);
  // A signer's untagged authority edge and an acting governance node with no
  // holder are gaps; a contract-to-contract edge and an idle token are not.
  assert.deepEqual(p.untagged, ["edge 'safe' → 'minter' has no delay tag", "governance node 'dao' has no holder tag"]);
});

test("tags turn the coverage rules on", () => {
  assert.equal(isTagged(GRAPH), true);
  assert.equal(isTagged({ nodes: [{ id: "a" }], edges: [{ from: "a", to: "a", kind: "controls" }] }), false);
  assert.equal(isTagged({ nodes: [{ id: "a" }], edges: [{ from: "a", to: "a", kind: "controls", delay: "none" }] }), true);
  assert.equal(isTagged(undefined), false);
  assert.deepEqual(graphPowers(undefined), { timelocks: [], zeroDelay: [], untagged: [] });
});

test("the graph linter rejects bad tags", () => {
  const graph = {
    slug: "demo",
    chain: "ethereum",
    categories: [{ id: "vault", label: "Vault" }],
    nodes: [
      { id: "vault", label: "Demo Vault", category: "vault", address: "0xAAA" },
      { id: "gov", label: "Multisig", category: "vault", address: "0xBBB", holder: "committee" },
    ],
    edges: [
      { from: "gov", to: "vault", kind: "holds-role", label: "ADMIN", delay: "later" },
      { from: "gov", to: "vault", kind: "proposes-on", label: "PROPOSER", delay: "3d" },
    ],
  };
  const errors = findGraphIssues([{ slug: "demo", graph }], new Set(["demo"]))
    .filter((i) => i.level === "error")
    .map((i) => i.message);
  assert.equal(errors.length, 3);
  assert.match(errors.join("\n"), /unknown holder 'committee'/);
  assert.match(errors.join("\n"), /invalid delay 'later'/);
  assert.match(errors.join("\n"), /proposes-on edge, which takes no delay/);
  graph.nodes[1].holder = "safe";
  graph.edges = [{ from: "gov", to: "vault", kind: "holds-role", label: "ADMIN", delay: "none" }];
  assert.deepEqual(findGraphIssues([{ slug: "demo", graph }], new Set(["demo"])), []);
});
