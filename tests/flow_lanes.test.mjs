import { test } from "node:test";
import assert from "node:assert/strict";

import { laneDiagram, laneWidth, wrapLabel, stepParticipants } from "../src/lib/flowLanes.mjs";

const TEXT = {
  label: (id) => ({ user: "Holder", vault: "Vault", pool: "Stability Pool", gauge: "Gauge" })[id] ?? id,
  asset: (expr) => (typeof expr === "string" ? expr : Object.values(expr)[0].join(" + ")),
  wait: (id) => (id === "cooldown" ? "60 min · max 7 days" : id),
};

const COOLDOWN = [
  { type: "call", from: "user", to: "vault", function: "redeem", action: "Redeem" },
  { type: "burn", holder: "user", asset: "SHARE" },
  { type: "transfer", from: "gauge", to: "vault", asset: "LP" },
  { type: "transfer", from: "vault", to: "user", asset: "LP" },
  { type: "call", from: "user", to: "pool", function: "requestRedeem", action: "Request redemption" },
  { type: "wait", duration: "cooldown" },
  { type: "call", from: "user", to: "pool", function: "redeem" },
  { type: "transfer", from: "pool", to: "user", asset: { pro_rata: ["A", "B"] } },
];

test("lanes follow first appearance and rows follow the steps", () => {
  const d = laneDiagram(COOLDOWN, TEXT);
  assert.deepEqual(d.lanes.map((l) => l.id), ["user", "vault", "gauge", "pool"]);
  assert.deepEqual(d.lanes.map((l) => l.label.join(" ")), ["Holder", "Vault", "Gauge", "Stability Pool"]);
  assert.deepEqual(
    d.rows.map((r) => r.kind),
    ["call", "pill", "transfer", "transfer", "call", "wait", "call", "transfer"],
  );
  assert.equal(d.width, 2 * 20 + 4 * 200);
  // Rows never overlap and stay above the end of the lifelines.
  const ys = d.rows.map((r) => r.y);
  assert.deepEqual(ys, [...ys].sort((a, b) => a - b));
  assert.equal(new Set(ys).size, ys.length);
  assert.ok(ys.at(-1) < d.lifeline.bottom && d.lifeline.bottom < d.height);
});

test("arrows run between the lanes of their step, labelled above the line", () => {
  const d = laneDiagram(COOLDOWN, TEXT);
  const x = Object.fromEntries(d.lanes.map((l) => [l.id, l.x]));
  const [redeem, , unstake, , request, , claim, payout] = d.rows;
  assert.deepEqual([redeem.x1, redeem.x2], [x.user, x.vault]);
  assert.deepEqual(redeem.label, ["Redeem"]);
  assert.deepEqual([unstake.x1, unstake.x2], [x.gauge, x.vault]);
  assert.deepEqual(unstake.label, ["LP"]);
  assert.deepEqual([request.x1, request.x2], [x.user, x.pool]);
  assert.equal(request.labelX, (x.user + x.pool) / 2);
  assert.ok(request.labelY < request.y);
  // A call with no action falls back to its function name.
  assert.deepEqual(claim.label, ["redeem()"]);
  assert.deepEqual(payout.label, ["A + B"]);
});

test("mint, burn and swap sit on a lane; wait spans every lane", () => {
  const d = laneDiagram(
    [
      { type: "mint", to: "user", asset: "SHARE" },
      { type: "swap", at: "pool", from_asset: "REWARD", to_asset: "USDC" },
      { type: "wait", duration: "cooldown" },
      { type: "burn", holder: "user", asset: "SHARE", optional: true },
    ],
    TEXT,
  );
  const [mint, swap, wait, burn] = d.rows;
  assert.equal(mint.text, "SHARE minted");
  assert.equal(mint.x, d.lanes[0].x);
  assert.equal(swap.text, "REWARD → USDC");
  assert.equal(swap.tone, "swap");
  assert.equal(wait.text, "Wait 60 min · max 7 days");
  assert.equal(wait.width, d.width - 20);
  assert.equal(burn.text, "SHARE burned (optional)");
});

test("a step between one lane and itself becomes a pill, kept inside the drawing", () => {
  const d = laneDiagram(
    [{ type: "call", from: "user", to: "user", function: "poke", action: "A very long self call label that would overflow the edge" }],
    TEXT,
  );
  const [row] = d.rows;
  assert.equal(row.kind, "pill");
  assert.equal(row.tone, "call");
  assert.ok(row.x - row.width / 2 >= 4 && row.x + row.width / 2 <= d.width - 4);
});

test("a step's blockers mark its row with the worst status", () => {
  const steps = [
    { type: "transfer", from: "user", to: "pool", asset: "USDC", blocked_when: [{ condition: "a", consequence: "b" }] },
    {
      type: "transfer",
      from: "pool",
      to: "user",
      asset: "USDC",
      blocked_when: [{ condition: "a", consequence: "b" }, { condition: "c", consequence: "d", status: "active" }],
    },
    { type: "burn", holder: "user", asset: "SHARE", blocked_when: [{ condition: "a", consequence: "b", status: "unknown" }] },
    { type: "transfer", from: "user", to: "pool", asset: "USDC" },
  ];
  assert.deepEqual(laneDiagram(steps, TEXT).rows.map((r) => r.blocked), ["potential", "active", "unknown", undefined]);
});

test("more lanes are narrower, and long names wrap to two lines", () => {
  assert.deepEqual([1, 4, 5, 6, 7, 9].map(laneWidth), [200, 200, 170, 140, 130, 130]);
  const steps = ["a", "b", "c", "d", "e"].map((id) => ({ type: "transfer", from: "user", to: id, asset: "X" }));
  const d = laneDiagram(steps, { ...TEXT, label: (id) => (id === "a" ? "A Contract With A Very Long Descriptive Name Indeed" : id) });
  assert.equal(d.lanes.length, 6);
  assert.equal(d.width, 2 * 20 + 6 * 140);
  const long = d.lanes.find((l) => l.id === "a").label;
  assert.equal(long.length, 2);
  assert.ok(long[1].endsWith("…"));
});

test("labels wrap on spaces, cut long words and end in an ellipsis when they overflow", () => {
  assert.deepEqual(wrapLabel("Request redemption", 30), ["Request redemption"]);
  assert.deepEqual(wrapLabel("Request redemption from the pool", 20), ["Request redemption", "from the pool"]);
  assert.deepEqual(wrapLabel("one two three four five six seven", 10), ["one two", "three fou…"]);
  assert.deepEqual(wrapLabel("INSUFFICIENT_AVAILABLE_LIQUIDITY", 12), ["INSUFFICIEN…"]);
  assert.deepEqual(wrapLabel("", 10), []);
  assert.deepEqual(wrapLabel("a b c", 3, 1), ["a b…"]);
});

test("participants per step type", () => {
  assert.deepEqual(stepParticipants({ type: "call", from: "a", to: "b" }), ["a", "b"]);
  assert.deepEqual(stepParticipants({ type: "mint", to: "a" }), ["a"]);
  assert.deepEqual(stepParticipants({ type: "burn", holder: "a" }), ["a"]);
  assert.deepEqual(stepParticipants({ type: "swap", at: "a" }), ["a"]);
  assert.deepEqual(stepParticipants({ type: "wait", duration: "x" }), []);
});

test("an empty route still has a size", () => {
  const d = laneDiagram([], TEXT);
  assert.equal(d.lanes.length, 0);
  assert.equal(d.rows.length, 0);
  assert.ok(d.width > 0 && d.height > 0);
});

test("a lane with a role shows a one-line name and the role under it", () => {
  const steps = [{ type: "transfer", from: "user", to: "pool", asset: "X" }];
  const d = laneDiagram(steps, { ...TEXT, role: (id) => (id === "pool" ? "Holds the deposits of every depositor in the system" : undefined) });
  const [user, pool] = d.lanes;
  assert.equal(user.role, undefined);
  assert.deepEqual(pool.label, ["Stability Pool"]);
  assert.ok(pool.role.endsWith("…") && pool.role.length <= 28);
  assert.equal(pool.title, "Stability Pool (Holds the deposits of every depositor in the system)");
  assert.equal(user.title, "Holder");
});

test("a label on a short arrow may be wider than the arrow, but stays inside the drawing", () => {
  const steps = [
    { type: "call", from: "user", to: "vault", function: "deposit", action: "Deposit one of the two accepted assets into the pool" },
    { type: "transfer", from: "vault", to: "pool", asset: "X" },
  ];
  const d = laneDiagram(steps, TEXT);
  const [call] = d.rows;
  const widest = Math.max(...call.label.map((l) => l.length)) * 6.5;
  assert.ok(widest > Math.abs(call.x2 - call.x1) - 20, "the label uses more room than the arrow");
  assert.ok(call.labelX - widest / 2 >= 8 && call.labelX + widest / 2 <= d.width - 8);
  assert.equal(call.label.at(-1).endsWith("…"), false);
});

test("a blocker mark stays inside the drawing, also on the last lane", () => {
  const blocked = [{ condition: "c", consequence: "d" }];
  const long = "A token with quite a long descriptive name that fills the lane";
  const steps = [
    { type: "transfer", from: "user", to: "pool", asset: "X", blocked_when: blocked },
    { type: "transfer", from: "pool", to: "user", asset: "X", blocked_when: blocked },
    { type: "burn", holder: "pool", asset: long, blocked_when: blocked },
    { type: "mint", to: "pool", asset: "X", blocked_when: blocked },
    { type: "swap", at: "pool", from_asset: long, to_asset: long, blocked_when: blocked },
    { type: "call", from: "pool", to: "pool", function: "poke", action: long, blocked_when: blocked },
    { type: "burn", holder: "user", asset: long, blocked_when: blocked },
    { type: "burn", holder: "pool", asset: long },
  ];
  const d = laneDiagram(steps, TEXT);
  assert.equal(d.lanes.at(-1).id, "pool");
  for (const r of d.rows.filter((row) => row.blocked)) {
    assert.ok(r.markX - 7 >= 0 && r.markX + 7 <= d.width, `${r.kind} '${r.text ?? r.label}': mark at ${r.markX} of ${d.width}`);
    if (r.kind === "pill") {
      // The mark sits clear of the pill, and the pill stays inside too.
      assert.equal(r.markX, r.x + r.width / 2 + 12);
      assert.ok(r.x - r.width / 2 >= 4);
    } else {
      assert.ok(Math.min(r.x1, r.x2) < r.markX && r.markX < Math.max(r.x1, r.x2));
    }
  }
  // A pill with no blocker has no mark and may use the full width.
  const plain = d.rows.at(-1);
  assert.equal(plain.markX, undefined);
  assert.ok(plain.x + plain.width / 2 <= d.width - 4);
  // A short blocked pill on the last lane is not moved: there is room already.
  const mint = d.rows[3];
  assert.equal(mint.x, d.lanes.at(-1).x);
});
