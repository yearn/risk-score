// @ts-check
/**
 * Monitoring schema (version 1): validation and value arithmetic.
 *
 * Shared by the CLI validator (scripts/check_monitoring.mjs) and the tests,
 * and written for a site loader to use as well, so what the build accepts and
 * what a page renders can't drift apart. Callers pass in parsed YAML, the
 * graph and the report date; nothing here touches the filesystem.
 *
 * Format reference:
 * .agents/skills/generating-monitoring-files/references/schema.md
 */

import { graphPowers, isTagged } from "./graphTags.mjs";

export const SCHEMA_VERSION = 1;

export const STATUSES = ["live", "planned", "not-monitored"];
export const MEANINGS = ["loss", "exit", "warning"];
export const PERIODS = ["10m", "1h", "1d"];
export const VALUE_FORMATS = ["percent", "usd", "amount", "number"];
export const CONDITIONS = ["changes", "above", "below", "outside", "falls", "drop"];
export const BASES = ["invariant", "mechanism", "history", "exposure"];
export const SEVERITIES = ["low", "medium", "high", "critical"];

const TOP_FIELDS = ["version", "slug", "title", "as_of", "summary", "monitor", "nodes", "timelocks", "safes", "events", "checks", "unwatched"];
const SHARED_FIELDS = ["status", "reason", "covered_by", "covers", "note"];
const TIMELOCK_FIELDS = ["node", "delay", "delay_getter", "queue_event", "events", ...SHARED_FIELDS];
const SAFE_FIELDS = ["node", "threshold", "owners", "powers", "activity", ...SHARED_FIELDS];
const EVENT_FIELDS = ["id", "label", "node", "event", "when", "meaning", ...SHARED_FIELDS];
const CHECK_FIELDS = [
  "id", "label", "period", "meaning", "reads", "offchain", "value", "levels",
  "independent_of", "blind_to", "see", "reverts_when", ...SHARED_FIELDS,
];
const READ_FIELDS = ["contract", "getter", "args", "index", "decimals", "raw"];
const LEVEL_FIELDS = [...CONDITIONS, "window", "basis", "basis_note", "severity", "meaning"];
/** Bases whose limit rests on a count or a reference that must be stated. */
const NOTED_BASES = ["history", "exposure"];

const ID = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const READ_NAME = /^[a-z][a-z0-9_]*$/;
const EVENT_NAME = /^[A-Z][A-Za-z0-9_]*$/;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const INTEGER = /^\d+$/;
const GETTER = /^\w+\([^)]*\)\([^)]*\)$/;

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isNumber = (v) => typeof v === "number" && Number.isFinite(v);

/** What a stored `raw` is: an integer, an address, a flag, or nothing valid. */
export function rawKind(raw) {
  if (typeof raw !== "string") return null;
  if (INTEGER.test(raw)) return "integer";
  if (ADDRESS.test(raw)) return "address";
  if (raw === "true" || raw === "false") return "flag";
  return null;
}

// ---------------------------------------------------------------------------
// Value arithmetic. Exact fractions of BigInts, so a reconciliation of
// 1e18-scaled reads comes out as 0 and not as float noise.
// ---------------------------------------------------------------------------

const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};

function frac(n, d = 1n) {
  if (d === 0n) throw new Error("division by zero");
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}

/** Fraction for a decimal literal ("1.25") or for raw / 10^decimals. */
export function toFraction(value, decimals = 0) {
  const m = String(value).match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!m) throw new Error(`'${value}' is not a number`);
  const digits = m[3] ?? "";
  const n = BigInt(m[2] + digits) * (m[1] ? -1n : 1n);
  return frac(n, 10n ** BigInt(digits.length + decimals));
}

/** Decimal string of a fraction, rounded half up to `places`. */
export function fractionToDecimal(f, places = 6) {
  const scale = 10n ** BigInt(places);
  const neg = f.n < 0n;
  const abs = neg ? -f.n : f.n;
  const scaled = (abs * scale * 2n + f.d) / (f.d * 2n);
  const int = scaled / scale;
  const rest = (scaled % scale).toString().padStart(places, "0");
  return `${neg && scaled !== 0n ? "-" : ""}${int}${places ? `.${rest}` : ""}`;
}

/** Tokens of an expression: read names, decimal numbers, + - * / ( ). */
export function tokenizeExpr(expr) {
  if (typeof expr !== "string") throw new Error("expr must be text");
  const tokens = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|([a-z][a-z0-9_]*)|([-+*/()]))/y;
  let pos = 0;
  while (pos < expr.length) {
    if (/^\s*$/.test(expr.slice(pos))) break;
    re.lastIndex = pos;
    const m = re.exec(expr);
    if (!m) throw new Error(`unexpected '${expr.slice(pos).trim()[0]}' in expr`);
    tokens.push(m[1] !== undefined ? { type: "num", value: m[1] } : m[2] !== undefined ? { type: "name", value: m[2] } : { type: "op", value: m[3] });
    pos = re.lastIndex;
  }
  if (!tokens.length) throw new Error("expr is empty");
  return tokens;
}

/** Read names an expression uses. Throws on a syntax error. */
export function exprNames(expr) {
  evalExpr(expr, new Proxy({}, { get: () => frac(1n), has: () => true }));
  return [...new Set(tokenizeExpr(expr).filter((t) => t.type === "name").map((t) => t.value))];
}

/**
 * Evaluate `expr` over `values` (name → fraction). Left-associative, `*` and
 * `/` before `+` and `-`, parentheses; no unary minus and no exponent.
 */
export function evalExpr(expr, values) {
  const tokens = tokenizeExpr(expr);
  let i = 0;
  const peek = () => tokens[i];
  const isOp = (v) => peek()?.type === "op" && peek().value === v;
  const atom = () => {
    const t = tokens[i++];
    if (!t) throw new Error("expr ends early");
    if (t.type === "num") return toFraction(t.value);
    if (t.type === "name") {
      if (!(t.value in values)) throw new Error(`expr names '${t.value}', which is not a read`);
      return values[t.value];
    }
    if (t.value === "(") {
      const v = sum();
      if (!isOp(")")) throw new Error("expr is missing ')'");
      i++;
      return v;
    }
    throw new Error(`unexpected '${t.value}' in expr`);
  };
  const product = () => {
    let v = atom();
    while (isOp("*") || isOp("/")) {
      const op = tokens[i++].value;
      const r = atom();
      v = op === "*" ? frac(v.n * r.n, v.d * r.d) : frac(v.n * r.d, v.d * r.n);
    }
    return v;
  };
  function sum() {
    let v = product();
    while (isOp("+") || isOp("-")) {
      const op = tokens[i++].value;
      const r = product();
      v = frac(op === "+" ? v.n * r.d + r.n * v.d : v.n * r.d - r.n * v.d, v.d * r.d);
    }
    return v;
  }
  const out = sum();
  if (i < tokens.length) throw new Error(`unexpected '${tokens[i].value}' in expr`);
  return out;
}

// ---------------------------------------------------------------------------
// Display. Three significant figures by default, as reports round.
// ---------------------------------------------------------------------------

/** A fraction as a display string in the check's `value` format. */
export function formatValue(f, spec = {}) {
  const precision = spec.precision ?? 3;
  const x = Number(fractionToDecimal(f, 15));
  const plain = (v) => new Intl.NumberFormat("en-US", { maximumSignificantDigits: precision }).format(v);
  const compact = (v) => new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: precision }).format(v);
  switch (spec.format) {
    case "percent":
      return `${plain(x * 100)}%`;
    case "usd":
      return `${x < 0 ? "-" : ""}$${compact(Math.abs(x))}`;
    case "amount":
      return `${compact(x)} ${spec.unit ?? ""}`.trim();
    default:
      return plain(x);
  }
}

/** "3 days", "24 hours", "90 minutes", "45 seconds". */
export function formatSeconds(seconds) {
  const unit = (n, name) => `${n} ${name}${n === 1 ? "" : "s"}`;
  if (seconds % 86400 === 0 && seconds >= 172800) return unit(seconds / 86400, "day");
  if (seconds % 3600 === 0 && seconds >= 3600) return unit(seconds / 3600, "hour");
  if (seconds % 60 === 0 && seconds >= 60) return unit(seconds / 60, "minute");
  return unit(seconds, "second");
}

/** A level's condition in words, with limits in the check's value format. */
export function conditionText(level, spec = {}) {
  const limit = (n) => formatValue(toFraction(String(n)), spec);
  switch (levelCondition(level)) {
    case "changes":
      return "Any change";
    case "falls":
      return "Any fall";
    case "above":
      return `Above ${limit(level.above)}`;
    case "below":
      return `Below ${limit(level.below)}`;
    case "outside":
      return `Outside ${limit(level.outside[0])}–${limit(level.outside[1])}`;
    case "drop": {
      const by = formatValue(toFraction(String(level.drop)), { format: "percent" });
      return level.window === "all" ? `${by} below its peak` : `${by} below its ${formatSeconds(level.window).replace(" ", "-").replace(/s$/, "")} high`;
    }
    default:
      return "";
  }
}

/**
 * The numbers a check's levels apply to, from its stored reads: one value for
 * an `expr`, otherwise one per numeric read. Empty when a read is an address
 * or a flag, or the check is offchain.
 * @returns {Array<{ name: string, value: { n: bigint, d: bigint } }>}
 */
export function checkValues(check) {
  const reads = isObj(check?.reads) ? check.reads : {};
  const numbers = {};
  for (const [name, r] of Object.entries(reads)) {
    if (isObj(r) && rawKind(r.raw) === "integer") numbers[name] = toFraction(r.raw, r.decimals ?? 0);
  }
  const expr = check?.value?.expr;
  if (expr !== undefined) return [{ name: "", value: evalExpr(expr, numbers) }];
  const names = Object.keys(reads);
  if (!names.length || names.length !== Object.keys(numbers).length) return [];
  return names.map((name) => ({ name: names.length > 1 ? name : "", value: numbers[name] }));
}

/**
 * `checkValues` for a page: a schema-valid file can still hold reads its
 * `expr` cannot combine (a ratio whose stored denominator is 0, such as a pool
 * with no debt), and that must show as "no value", not fail the build.
 * @returns {{ values: ReturnType<typeof checkValues>, error?: string }}
 */
export function snapshotValues(check) {
  try {
    return { values: checkValues(check) };
  } catch (e) {
    return { values: [], error: e instanceof Error ? e.message : String(e) };
  }
}

/** The single condition a level carries, or null when it has none or several. */
export function levelCondition(level) {
  const found = CONDITIONS.filter((c) => isObj(level) && level[c] !== undefined);
  return found.length === 1 ? found[0] : null;
}

/**
 * Page anchors a monitoring file defines: every event and check id, and the
 * node id of every timelock and Safe entry.
 */
export function monitoringAnchors(doc) {
  const ids = new Set();
  for (const [key, field] of [["timelocks", "node"], ["safes", "node"], ["events", "id"], ["checks", "id"]]) {
    for (const it of Array.isArray(doc?.[key]) ? doc[key] : []) if (isObj(it) && typeof it[field] === "string") ids.add(it[field]);
  }
  return ids;
}

/** Status of every entry a report can link to, by anchor. */
export function monitoringStatuses(doc) {
  const out = new Map();
  for (const [key, field] of [["timelocks", "node"], ["safes", "node"], ["events", "id"], ["checks", "id"]]) {
    for (const it of Array.isArray(doc?.[key]) ? doc[key] : []) {
      if (isObj(it) && typeof it[field] === "string" && typeof it.status === "string") out.set(it[field], it.status);
    }
  }
  return out;
}

/**
 * Chain a node lives on: its own `chain` (a node of the monitoring file wins
 * over a graph node of the same id), else the graph's chain.
 */
export function nodeChain(id, doc, graph) {
  const own = isObj(doc?.nodes) ? doc.nodes[id] : undefined;
  const node = own ?? (Array.isArray(graph?.nodes) ? graph.nodes.find((n) => n?.id === id) : undefined);
  return String(node?.chain ?? graph?.chain ?? "ethereum").toLowerCase();
}

/**
 * Id of the node at `address` on `chain`, from the monitoring file's nodes or
 * the graph's. The chain is part of the match: the same address on another
 * chain is a different contract.
 */
export function knownAddress(address, chain, doc, graph) {
  const wanted = String(address).toLowerCase();
  const on = String(chain).toLowerCase();
  const own = isObj(doc?.nodes) ? Object.entries(doc.nodes) : [];
  const fromGraph = (Array.isArray(graph?.nodes) ? graph.nodes : []).map((n) => [n?.id, n]);
  for (const [id, n] of [...own, ...fromGraph]) {
    if (typeof n?.address !== "string" || n.address.toLowerCase() !== wanted) continue;
    if (nodeChain(id, doc, graph) === on) return id;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/**
 * @param {any} doc Parsed YAML document.
 * @param {{
 *   slug: string,
 *   source?: string,
 *   graph?: { nodes?: Array<any>, edges?: Array<any>, chain?: string },
 *   hasReport?: boolean,
 *   reportLatest?: number,
 *   knownChains?: Set<string>,
 * }} ctx
 * @returns {Array<{ level: "error" | "warn", message: string }>}
 */
export function validateMonitoringFile(doc, ctx) {
  /** @type {Array<{ level: "error" | "warn", message: string }>} */
  const issues = [];
  const err = (m) => issues.push({ level: "error", message: m });
  const warn = (m) => issues.push({ level: "warn", message: m });

  const ANCHOR = /(?::[ \t]+|^[ \t]*-[ \t]+)(?:&[A-Za-z][\w-]*(?:[ \t]|$)|\*[A-Za-z][\w-]*[ \t]*$)/m;
  if (ctx.source && ANCHOR.test(ctx.source.replace(/[ \t]#.*$/gm, ""))) err("YAML anchors and aliases are not allowed");
  if (!isObj(doc)) {
    err("file is empty or not a mapping");
    return issues;
  }

  const unknownKeys = (obj, allowed, where) => {
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) err(`${where}: unknown field '${k}'`);
  };
  unknownKeys(doc, TOP_FIELDS, "top level");

  if (doc.version !== SCHEMA_VERSION) err(`version must be ${SCHEMA_VERSION}, found '${doc.version}'`);
  if (doc.slug !== ctx.slug) err(`slug '${doc.slug}' does not match the filename '${ctx.slug}'`);
  for (const k of ["title", "summary"]) if (!isText(doc[k])) err(`missing '${k}'`);
  if (!ctx.hasReport) err(`no matching report at reports/report/${ctx.slug}.md`);
  if (!ctx.graph) err(`no matching graph at reports/graph/${ctx.slug}.yaml`);

  const asOf = doc.as_of;
  if (!isObj(asOf)) {
    err("missing 'as_of: { date, blocks }'");
  } else {
    const asOfTime = Date.parse(String(asOf.date instanceof Date ? asOf.date.toISOString().slice(0, 10) : asOf.date));
    if (Number.isNaN(asOfTime)) err(`as_of.date '${asOf.date}' is not an ISO date`);
    if (!Array.isArray(asOf.blocks) || asOf.blocks.length === 0) err("as_of.blocks needs at least one { chain, number }");
    for (const b of Array.isArray(asOf.blocks) ? asOf.blocks : []) {
      if (!isObj(b) || !Number.isInteger(b.number)) err("as_of.blocks entries need an integer 'number'");
      else if (ctx.knownChains && !ctx.knownChains.has(String(b.chain).toLowerCase())) err(`as_of block chain '${b.chain}' is unknown`);
    }
    if (!Number.isNaN(asOfTime) && ctx.reportLatest !== undefined && !Number.isNaN(ctx.reportLatest) && asOfTime < ctx.reportLatest) {
      warn("as_of.date is earlier than the report's latest assessment date; re-verify the monitoring file (freshness only)");
    }
  }

  if (doc.monitor !== undefined) {
    if (!isObj(doc.monitor) || typeof doc.monitor.id !== "string" || !ID.test(doc.monitor.id)) err("monitor must be { id }");
    else unknownKeys(doc.monitor, ["id"], "monitor");
  }
  const hasMonitor = isObj(doc.monitor);

  // Identity maps
  const graphNodes = new Map((ctx.graph?.nodes ?? []).map((n) => [n.id, n]));
  const graphEdges = new Set((ctx.graph?.edges ?? []).map((e) => `${e.from}\u0000${e.to}`));
  const nodes = isObj(doc.nodes) ? doc.nodes : {};
  if (doc.nodes !== undefined && !isObj(doc.nodes)) err("'nodes' must be a mapping of id → entry");
  for (const [id, n] of Object.entries(nodes)) {
    if (!ID.test(id)) err(`node id '${id}' is not a valid id`);
    if (!isObj(n) || typeof n.label !== "string") {
      err(`node '${id}' needs a label`);
      continue;
    }
    unknownKeys(n, ["label", "address", "chain"], `node '${id}'`);
    if (!ADDRESS.test(String(n.address))) err(`node '${id}' needs a full address`);
    if (n.chain !== undefined && ctx.knownChains && !ctx.knownChains.has(String(n.chain).toLowerCase())) err(`node '${id}' is on unknown chain '${n.chain}'`);
    const g = graphNodes.get(id);
    if (g) {
      const same = g.address && n.address && g.address.toLowerCase() === String(n.address).toLowerCase();
      if (same) warn(`node '${id}' duplicates graph node '${id}' at the same address; remove it from this file`);
      else err(`node '${id}' collides with graph node '${id}' at a different address`);
    }
  }
  const addressOf = (id) => graphNodes.get(id)?.address ?? nodes[id]?.address;
  const isNode = (id) => typeof id === "string" && (graphNodes.has(id) || Object.hasOwn(nodes, id));
  const usedNodes = new Set();
  const checkContract = (id, where) => {
    if (!isNode(id)) return err(`${where}: '${id}' is not a graph node or a node of this file`);
    if (!addressOf(id)) return err(`${where}: '${id}' has no address`);
    if (Object.hasOwn(nodes, id)) usedNodes.add(id);
  };

  const checkText = (text, where, required = false) => {
    if (text === undefined) {
      if (required) err(`${where} is missing`);
      return;
    }
    if (!isText(text)) return err(`${where} must be text`);
    const stripped = text.replace(/\[[^\]]*\]\([^)\s]+\)/g, "");
    if (/\b0x[0-9a-fA-F]{4,}/.test(stripped)) err(`${where}: an address in text must be a markdown link to its explorer page`);
  };
  checkText(doc.title, "title");
  checkText(doc.summary, "summary");

  const list = (key) => {
    if (doc[key] === undefined) return [];
    if (!Array.isArray(doc[key])) {
      err(`'${key}' must be a list`);
      return [];
    }
    return doc[key];
  };
  const checks = list("checks");
  const events = list("events");
  const checkIds = new Set(checks.filter(isObj).map((c) => c.id).filter((id) => typeof id === "string"));

  // Every entry is a page anchor (a timelock or Safe by its node id), so ids
  // must not repeat across the four lists.
  const seenIds = new Set();
  const claimId = (id, where) => {
    if (typeof id !== "string" || !ID.test(id)) return err(`${where}: needs a valid id`);
    if (seenIds.has(id)) err(`${where}: id '${id}' is used more than once`);
    seenIds.add(id);
  };

  /** Fields every entry shares. */
  const checkShared = (it, where) => {
    if (!STATUSES.includes(it.status)) err(`${where}: status must be one of ${STATUSES.join(", ")}`);
    if (it.status === "not-monitored" && !isText(it.reason)) err(`${where}: a not-monitored entry needs a reason`);
    if (it.status !== "not-monitored" && it.reason !== undefined) err(`${where}: reason is only for a not-monitored entry`);
    if (it.status === "live" && !hasMonitor) err(`${where}: status is live but the file names no monitor`);
    checkText(it.reason, `${where} reason`);
    checkText(it.note, `${where} note`);
    if (it.covered_by !== undefined) {
      if (!Array.isArray(it.covered_by) || it.covered_by.length === 0) err(`${where}: covered_by must be a list of check ids`);
      else for (const id of it.covered_by) if (!checkIds.has(id)) err(`${where}: covered_by '${id}' is not a check id`);
    }
    if (it.covers !== undefined) {
      if (!Array.isArray(it.covers) || it.covers.length === 0) err(`${where}: covers must be a list of { from, to }`);
      else {
        for (const e of it.covers) {
          if (!isObj(e) || Object.keys(e).sort().join() !== "from,to") err(`${where}: covers entries must be { from, to }`);
          else if (!graphEdges.has(`${e.from}\u0000${e.to}`)) err(`${where}: covers '${e.from}' → '${e.to}', which is not a graph edge`);
        }
      }
    }
  };

  const nonNegInt = (v) => Number.isInteger(v) && v >= 0;
  const posInt = (v) => Number.isInteger(v) && v > 0;

  // What the coverage rules need, collected while the entries are checked.
  const edgeKey = (e) => `${e.from}\u0000${e.to}`;
  const timelockEntries = new Set();
  const safeStatus = new Map();
  const coveredEdges = new Set();
  const collectCovers = (it) => {
    for (const e of Array.isArray(it.covers) ? it.covers : []) if (isObj(e)) coveredEdges.add(edgeKey(e));
  };
  const holderOf = (id) => graphNodes.get(id)?.holder;

  // Timelocks
  const seenHolders = new Set();
  const claimHolder = (node, where) => {
    if (seenHolders.has(node)) err(`${where}: '${node}' already has an entry`);
    seenHolders.add(node);
    seenIds.add(node);
  };
  for (const [i, t] of list("timelocks").entries()) {
    const where = `timelock ${isObj(t) && typeof t.node === "string" ? `'${t.node}'` : i + 1}`;
    if (!isObj(t)) {
      err(`${where} must be a mapping`);
      continue;
    }
    unknownKeys(t, TIMELOCK_FIELDS, where);
    checkContract(t.node, where);
    claimHolder(t.node, where);
    timelockEntries.add(t.node);
    if (holderOf(t.node) !== undefined && holderOf(t.node) !== "timelock") err(`${where}: the graph tags '${t.node}' as a ${holderOf(t.node)}, not a timelock`);
    if (!nonNegInt(t.delay)) err(`${where}: delay must be an integer number of seconds`);
    if (t.delay_getter !== undefined && (typeof t.delay_getter !== "string" || !GETTER.test(t.delay_getter))) {
      err(`${where}: delay_getter must be a cast signature like 'delay()(uint256)'`);
    }
    if (typeof t.queue_event !== "string" || !EVENT_NAME.test(t.queue_event)) err(`${where}: queue_event must be an event name`);
    if (t.events !== undefined && !(Array.isArray(t.events) && t.events.every((e) => typeof e === "string" && EVENT_NAME.test(e)))) {
      err(`${where}: events must be a list of event names`);
    }
    checkShared(t, where);
  }

  // Safes
  for (const [i, s] of list("safes").entries()) {
    const where = `safe ${isObj(s) && typeof s.node === "string" ? `'${s.node}'` : i + 1}`;
    if (!isObj(s)) {
      err(`${where} must be a mapping`);
      continue;
    }
    unknownKeys(s, SAFE_FIELDS, where);
    checkContract(s.node, where);
    claimHolder(s.node, where);
    safeStatus.set(s.node, s.status);
    if (holderOf(s.node) !== undefined && holderOf(s.node) !== "safe") err(`${where}: the graph tags '${s.node}' as a ${holderOf(s.node)}, not a safe`);
    if (!posInt(s.threshold) || !posInt(s.owners)) err(`${where}: threshold and owners must be positive integers`);
    else if (s.threshold > s.owners) err(`${where}: threshold ${s.threshold} exceeds ${s.owners} owners`);
    checkText(s.powers, `${where} powers`, true);
    if (!isObj(s.activity) || !nonNegInt(s.activity.executed) || !posInt(s.activity.days)) err(`${where}: activity must be { executed, days }`);
    else unknownKeys(s.activity, ["executed", "days"], `${where} activity`);
    checkShared(s, where);
  }

  // Events
  for (const [i, e] of events.entries()) {
    const where = `event ${isObj(e) && typeof e.id === "string" ? `'${e.id}'` : i + 1}`;
    if (!isObj(e)) {
      err(`${where} must be a mapping`);
      continue;
    }
    unknownKeys(e, EVENT_FIELDS, where);
    claimId(e.id, where);
    checkText(e.label, `${where} label`, true);
    checkContract(e.node, where);
    if (typeof e.event !== "string" || !EVENT_NAME.test(e.event)) err(`${where}: event must be an event name`);
    checkText(e.when, `${where} when`);
    if (!MEANINGS.includes(e.meaning)) err(`${where}: meaning must be one of ${MEANINGS.join(", ")}`);
    checkShared(e, where);
    collectCovers(e);
  }

  // Periodic checks
  for (const [i, c] of checks.entries()) {
    const where = `check ${isObj(c) && typeof c.id === "string" ? `'${c.id}'` : i + 1}`;
    if (!isObj(c)) {
      err(`${where} must be a mapping`);
      continue;
    }
    unknownKeys(c, CHECK_FIELDS, where);
    claimId(c.id, where);
    checkText(c.label, `${where} label`, true);
    if (!PERIODS.includes(c.period)) err(`${where}: period must be one of ${PERIODS.join(", ")}`);
    if (!MEANINGS.includes(c.meaning)) err(`${where}: meaning must be one of ${MEANINGS.join(", ")}`);
    checkShared(c, where);
    collectCovers(c);
    for (const k of ["blind_to", "reverts_when"]) checkText(c[k], `${where} ${k}`);
    if (c.see !== undefined) {
      if (c.blind_to === undefined) err(`${where}: see needs blind_to`);
      if (!checkIds.has(c.see) || c.see === c.id) err(`${where}: see '${c.see}' is not another check id`);
    }

    if ((c.reads === undefined) === (c.offchain === undefined)) err(`${where}: needs exactly one of reads or offchain`);
    if (c.offchain !== undefined) {
      if (!isObj(c.offchain) || !isText(c.offchain.source) || typeof c.offchain.url !== "string" || !/^https:\/\//.test(c.offchain.url)) {
        err(`${where}: offchain must be { source, url } with an https URL`);
      } else unknownKeys(c.offchain, ["source", "url"], `${where} offchain`);
    }

    // Reads
    const reads = isObj(c.reads) ? c.reads : {};
    if (c.reads !== undefined && (!isObj(c.reads) || Object.keys(c.reads).length === 0)) err(`${where}: reads must be a mapping of name → read`);
    const kinds = {};
    for (const [name, r] of Object.entries(reads)) {
      const rw = `${where} read '${name}'`;
      if (!READ_NAME.test(name)) err(`${rw}: the name must be snake_case`);
      if (!isObj(r)) {
        err(`${rw} must be a mapping`);
        continue;
      }
      unknownKeys(r, READ_FIELDS, rw);
      checkContract(r.contract, rw);
      if (typeof r.getter !== "string" || !GETTER.test(r.getter)) err(`${rw}: getter must be a cast signature like 'name(uint256)(uint256)'`);
      if (r.index !== undefined && !nonNegInt(r.index)) err(`${rw}: index must be an integer ≥ 0`);
      if (r.args !== undefined) {
        if (!Array.isArray(r.args)) err(`${rw}: args must be a list`);
        for (const a of Array.isArray(r.args) ? r.args : []) {
          if (typeof a === "string") {
            if (!INTEGER.test(a) && !ADDRESS.test(a)) err(`${rw}: arg '${a}' must be an integer string or address`);
          } else if (isObj(a) && Object.keys(a).join() === "node") {
            checkContract(a.node, `${rw} arg`);
          } else err(`${rw}: an arg must be an integer string, an address or { node: id }`);
        }
      }
      kinds[name] = rawKind(r.raw);
      if (!kinds[name]) err(`${rw}: raw must be a quoted integer, a full address or "true"/"false"`);
      if (r.decimals !== undefined) {
        if (!(Number.isInteger(r.decimals) && r.decimals >= 0 && r.decimals <= 36)) err(`${rw}: decimals must be an integer 0–36`);
        else if (kinds[name] && kinds[name] !== "integer") err(`${rw}: decimals is only for an integer raw`);
      }
    }

    if (c.independent_of !== undefined) {
      if (!Array.isArray(c.independent_of) || c.independent_of.length === 0) err(`${where}: independent_of must be a list of node ids`);
      else {
        for (const id of c.independent_of) {
          if (!isNode(id)) err(`${where}: independent_of '${id}' is not a node`);
          for (const [name, r] of Object.entries(reads)) {
            if (isObj(r) && r.contract === id) err(`${where}: read '${name}' reads through '${id}', which the check must be independent of`);
          }
        }
      }
    }

    // Value
    const allNumeric = Object.keys(reads).length > 0 && Object.values(kinds).every((k) => k === "integer");
    let numeric = c.offchain !== undefined || allNumeric;
    if (c.value !== undefined) {
      if (!isObj(c.value)) err(`${where}: value must be { expr?, format, unit?, precision? }`);
      else {
        unknownKeys(c.value, ["expr", "format", "unit", "precision"], `${where} value`);
        if (!VALUE_FORMATS.includes(c.value.format)) err(`${where}: value.format must be one of ${VALUE_FORMATS.join(", ")}`);
        if (c.value.format === "amount" && !isText(c.value.unit)) err(`${where}: an amount value needs a unit`);
        if (c.value.format !== "amount" && c.value.unit !== undefined) err(`${where}: unit is only for an amount value`);
        if (c.value.precision !== undefined && !(Number.isInteger(c.value.precision) && c.value.precision >= 1 && c.value.precision <= 10)) {
          err(`${where}: value.precision must be an integer 1–10`);
        }
        if (c.value.expr !== undefined) {
          if (c.offchain !== undefined) err(`${where}: expr needs reads`);
          try {
            const names = exprNames(c.value.expr);
            for (const n of names) {
              if (!Object.hasOwn(reads, n)) err(`${where}: expr names '${n}', which is not a read`);
              else if (kinds[n] && kinds[n] !== "integer") err(`${where}: expr uses '${n}', which is not a number`);
            }
            for (const n of Object.keys(reads)) if (!names.includes(n)) warn(`${where}: read '${n}' is not used in expr`);
          } catch (e) {
            err(`${where}: ${e.message}`);
          }
        } else if (c.reads !== undefined && !allNumeric) {
          err(`${where}: value needs every read to be a number`);
        }
      }
    }
    if (isObj(c.value) && c.value.expr !== undefined) numeric = true;

    // Levels
    if (!Array.isArray(c.levels) || c.levels.length === 0) {
      err(`${where}: needs one or more levels`);
      continue;
    }
    for (const [li, l] of c.levels.entries()) {
      const lw = `${where} level ${li + 1}`;
      if (!isObj(l)) {
        err(`${lw} must be a mapping`);
        continue;
      }
      unknownKeys(l, LEVEL_FIELDS, lw);
      const cond = levelCondition(l);
      if (!cond) err(`${lw}: needs exactly one of ${CONDITIONS.join(", ")}`);
      else if ((cond === "changes" || cond === "falls") && l[cond] !== true) err(`${lw}: ${cond} must be true`);
      else if ((cond === "above" || cond === "below") && !isNumber(l[cond])) err(`${lw}: ${cond} must be a number`);
      else if (cond === "outside" && !(Array.isArray(l.outside) && l.outside.length === 2 && l.outside.every(isNumber) && l.outside[0] < l.outside[1])) {
        err(`${lw}: outside must be [low, high]`);
      } else if (cond === "drop") {
        if (!(isNumber(l.drop) && l.drop > 0 && l.drop < 1)) err(`${lw}: drop must be a fraction between 0 and 1`);
        if (!(posInt(l.window) || l.window === "all")) err(`${lw}: drop needs a window in seconds, or 'all'`);
      }
      if (cond && cond !== "drop" && l.window !== undefined) err(`${lw}: window is only for drop`);
      if (cond && cond !== "changes" && !numeric) err(`${lw}: ${cond} needs a number, but a read is an address or a flag`);
      if (!BASES.includes(l.basis)) err(`${lw}: basis must be one of ${BASES.join(", ")}`);
      else if (NOTED_BASES.includes(l.basis) && !isText(l.basis_note)) err(`${lw}: a ${l.basis} basis needs a basis_note`);
      checkText(l.basis_note, `${lw} basis_note`);
      if (l.severity !== undefined && !SEVERITIES.includes(l.severity)) err(`${lw}: severity must be one of ${SEVERITIES.join(", ")}`);
      if (l.meaning !== undefined && !MEANINGS.includes(l.meaning)) err(`${lw}: meaning must be one of ${MEANINGS.join(", ")}`);
    }
  }

  // Zero-delay powers the file deliberately leaves with no entry.
  const powers = graphPowers(ctx.graph);
  const zeroDelay = new Map(powers.zeroDelay.map((e) => [edgeKey(e), e]));
  const unwatched = new Set();
  for (const [i, u] of list("unwatched").entries()) {
    const where = `unwatched ${i + 1}`;
    if (!isObj(u) || Object.keys(u).sort().join() !== "from,reason,to") {
      err(`${where} must be { from, to, reason }`);
      continue;
    }
    checkText(u.reason, `${where} reason`, true);
    const key = edgeKey(u);
    if (!graphEdges.has(key)) err(`${where}: '${u.from}' → '${u.to}' is not a graph edge`);
    else if (!zeroDelay.has(key)) err(`${where}: the graph does not tag '${u.from}' → '${u.to}' as delay: none`);
    if (unwatched.has(key)) err(`${where}: '${u.from}' → '${u.to}' is listed more than once`);
    unwatched.add(key);
  }

  // Coverage, derived from the graph's `holder` and `delay` tags. A graph
  // with no tags asks for nothing, so untagged reports are left alone.
  if (isTagged(ctx.graph)) {
    for (const message of powers.untagged) warn(`graph: ${message}`);
    for (const id of powers.timelocks) {
      if (!timelockEntries.has(id)) warn(`timelock '${id}' has no entry under timelocks`);
    }
    // A watched Safe's queue shows every action before it executes; any
    // other zero-delay power needs an entry of its own or a stated reason.
    const queued = (id) => ["live", "planned"].includes(safeStatus.get(id));
    for (const [key, e] of zeroDelay) {
      const accounted = coveredEdges.has(key) || queued(e.from);
      const power = `'${e.from}' → '${e.to}'${e.label ? ` (${e.label})` : ""}`;
      if (!accounted && !unwatched.has(key)) {
        warn(`zero-delay power ${power} has no entry: cover it with a check or event, watch its Safe, or list it under unwatched with a reason`);
      }
      if (accounted && unwatched.has(key)) warn(`unwatched ${power} is already covered; remove it from unwatched`);
    }
  }

  for (const id of Object.keys(nodes)) if (!usedNodes.has(id)) warn(`node '${id}' is not used`);
  return issues;
}
