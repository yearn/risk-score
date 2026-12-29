// @ts-check
/**
 * The two graph tags that say who can act and how fast:
 *
 *   node `holder`  what kind of account a governance node is
 *   edge `delay`   how long an action through an authority edge waits
 *
 * Shared by the graph loader (src/lib/graph.ts), the graph linter
 * (scripts/check_graphs.mjs) and the monitoring validator
 * (src/lib/monitoringSchema.mjs), which uses them to find a zero-delay power
 * that nothing watches. Dependency-free.
 */

/** What a governance node is. `contract` is anything code-governed, with no signer. */
export const HOLDERS = ["safe", "eoa", "mpc", "timelock", "contract"];

/** Holders with signers: an action through their edges needs a `delay` tag. */
export const SIGNER_HOLDERS = ["safe", "eoa", "mpc"];

/** Edge kinds an account acts through, and so the only ones that take `delay`. */
export const DELAY_KINDS = ["holds-role", "controls", "manages", "mints"];

const DELAY = /^(\d+)([mhd])$/;
const UNIT_SECONDS = { m: 60, h: 3600, d: 86400 };

/** `none`, or a whole number of minutes, hours or days: `30m`, `48h`, `3d`. */
export function isDelay(value) {
  return value === "none" || (typeof value === "string" && DELAY.test(value) && Number(value.slice(0, -1)) > 0);
}

/** Seconds of a `delay` value; 0 for `none`. */
export function delaySeconds(value) {
  if (value === "none") return 0;
  const m = DELAY.exec(String(value));
  if (!m) throw new Error(`'${value}' is not a delay`);
  return Number(m[1]) * UNIT_SECONDS[m[2]];
}

/** "no delay" or "3-day delay", for a label. */
export function delayText(value) {
  if (value === "none") return "no delay";
  const m = DELAY.exec(String(value));
  if (!m) return "";
  const unit = { m: "minute", h: "hour", d: "day" }[m[2]];
  return `${m[1]}-${unit} delay`;
}

/** Problems with one node's and one edge's tags, as messages. */
export function nodeTagProblem(node) {
  if (node.holder !== undefined && !HOLDERS.includes(node.holder)) {
    return `node '${node.id}' has unknown holder '${node.holder}' (expected ${HOLDERS.join(", ")})`;
  }
  return null;
}

export function edgeTagProblem(edge) {
  if (edge.delay === undefined) return null;
  if (!isDelay(edge.delay)) {
    return `edge '${edge.from}' → '${edge.to}' has invalid delay '${edge.delay}' (expected none, or a number of m, h or d such as 3d)`;
  }
  if (!DELAY_KINDS.includes(edge.kind)) {
    return `edge '${edge.from}' → '${edge.to}' is a ${edge.kind} edge, which takes no delay (only ${DELAY_KINDS.join(", ")})`;
  }
  return null;
}

/** True when a graph uses either tag, which turns the coverage rules on. */
export function isTagged(graph) {
  return (graph?.nodes ?? []).some((n) => n.holder !== undefined) || (graph?.edges ?? []).some((e) => e.delay !== undefined);
}

/**
 * What a tagged graph requires of a monitoring file, before any entry is
 * looked at:
 *
 *   timelocks   nodes tagged `timelock` that act on something
 *   zeroDelay   edges tagged `delay: none`
 *   untagged    what a tagged graph still leaves unsaid: a signer's authority
 *               edge with no `delay`, and a governance node that acts on
 *               something with no `holder`
 */
export function graphPowers(graph) {
  const nodes = graph?.nodes ?? [];
  const edges = graph?.edges ?? [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const acts = (id) => edges.some((e) => e.from === id && DELAY_KINDS.includes(e.kind));
  const untagged = [];
  for (const e of edges) {
    if (!DELAY_KINDS.includes(e.kind) || e.delay !== undefined) continue;
    if (SIGNER_HOLDERS.includes(byId.get(e.from)?.holder)) untagged.push(`edge '${e.from}' → '${e.to}' has no delay tag`);
  }
  for (const n of nodes) {
    if (n.category === "governance" && n.holder === undefined && acts(n.id)) untagged.push(`governance node '${n.id}' has no holder tag`);
  }
  return {
    timelocks: nodes.filter((n) => n.holder === "timelock" && acts(n.id)).map((n) => n.id),
    zeroDelay: edges.filter((e) => e.delay === "none"),
    untagged,
  };
}
