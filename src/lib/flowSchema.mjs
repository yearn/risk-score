// @ts-check
/**
 * Fund-flow schema (version 1): validation, defaults, parameter formatting.
 *
 * Shared by the site loader (src/lib/flows.ts), the CLI validator
 * (scripts/check_flows.mjs) and the tests, so what the build accepts and what
 * the page renders can't drift apart. Dependency-free on purpose: callers pass
 * in parsed YAML, the graph and the report date.
 *
 * Format reference: https://github.com/yearn/risk-score/issues/648
 */

export const SCHEMA_VERSION = 1;

export const STEP_TYPES = ["transfer", "mint", "burn", "swap", "wait", "call"];
export const RISK_TYPES = [
  "liquidity",
  "permission",
  "oracle",
  "pause",
  "payout",
  "capacity",
  "counterparty",
  "other",
];
export const PARAM_FORMATS = ["percent", "usd", "amount", "duration"];
export const BLOCK_STATUSES = ["potential", "active", "unknown"];

/** Fields each step type may carry, beyond the common ones. */
const STEP_FIELDS = {
  transfer: { required: ["from", "to", "asset"], optional: [] },
  mint: { required: ["to", "asset"], optional: [] },
  burn: { required: ["holder", "asset"], optional: [] },
  swap: { required: ["at", "from_asset", "to_asset"], optional: [] },
  wait: { required: ["duration"], optional: [] },
  // `function` names the contract call; an offchain step (asking a backend to
  // sign) has only an `action`. One of the two is required.
  call: { required: ["from", "to"], optional: ["function", "signature", "action"] },
};
const STEP_COMMON = ["type", "note", "when", "by", "optional", "todo", "blocked_when"];

/** Route fields a flow may set as defaults. Risks and terms add up instead. */
const INHERITED = ["actor", "when", "gives", "receives", "fee", "delay"];

const TOP_FIELDS = ["version", "slug", "title", "as_of", "summary", "actors", "nodes", "assets", "params", "flows"];
const FLOW_FIELDS = ["id", "title", "summary", "outcome", "observed", "risks", "terms", "blocked_when", "mix", ...INHERITED, "routes"];
const ROUTE_FIELDS = ["id", "label", "note", "risks", "terms", "blocked_when", ...INHERITED, "steps"];
// `estimate: true` marks a stated or typical value nothing onchain enforces
// (Maple's "most withdrawals within 24 hours"); `limit` is always an enforced
// cap (a contract constant or setter bound), never a protocol's stated maximum.
const PARAM_FIELDS = ["label", "format", "decimals", "unit", "precision", "raw", "read", "evidence", "todo", "limit", "estimate"];

/** Formats a parameter may have where a route or step uses it. */
const FEE_FORMATS = ["percent", "usd", "amount"];
const DURATION_FORMATS = ["duration"];

const ID = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const ROLE = /^[A-Z][A-Z0-9_]*$/;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const INTEGER = /^\d+$/;
const PLACEHOLDER = /\{\{([A-Za-z0-9_-]+)(\.limit)?\}\}/g;

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

/** Asset ids named by an asset expression: `X`, `{one_of}`, `{pro_rata}`, `{all_of}`. */
export function assetIds(expr) {
  if (typeof expr === "string") return [expr];
  if (isObj(expr)) return Object.values(expr).flat().filter((v) => typeof v === "string");
  return [];
}

function assetExprProblem(expr) {
  if (typeof expr === "string") return ID.test(expr) ? null : `'${expr}' is not an id`;
  if (!isObj(expr)) return "must be an id or { one_of | pro_rata | all_of: [ids] }";
  const keys = Object.keys(expr);
  if (keys.length !== 1 || !["one_of", "pro_rata", "all_of"].includes(keys[0])) {
    return "must have exactly one of one_of, pro_rata, all_of";
  }
  const list = expr[keys[0]];
  if (!Array.isArray(list) || list.length < 2) return `${keys[0]} needs a list of two or more ids`;
  const bad = list.filter((v) => typeof v !== "string" || !ID.test(v));
  if (bad.length) return `${keys[0]} entries must be asset ids, found ${bad.map((v) => JSON.stringify(v)).join(", ")}`;
  const dupes = list.filter((v, i) => list.indexOf(v) !== i);
  if (dupes.length) return `${keys[0]} lists '${dupes[0]}' more than once`;
  return null;
}

/**
 * Route with flow defaults applied: scalars inherit; risks, terms and blockers
 * add up. A list field of the wrong type is skipped here (the validator
 * reports it), so a malformed file yields errors rather than a crash.
 */
export function resolveRoute(flow, route) {
  const out = { ...route };
  for (const k of INHERITED) if (out[k] === undefined && flow[k] !== undefined) out[k] = flow[k];
  const list = (v) => (Array.isArray(v) ? v : []);
  for (const k of ["risks", "terms", "blocked_when"]) out[k] = [...list(flow[k]), ...list(route[k])];
  return out;
}

// ---------------------------------------------------------------------------
// Parameter formatting. BigInt throughout until the final rounding, so 1e18-
// scaled values never pass through a float before they are scaled down.
// ---------------------------------------------------------------------------

/** Exact decimal string of raw / 10^decimals. */
export function scaleRaw(raw, decimals = 0) {
  const r = BigInt(raw);
  if (decimals === 0) return r.toString();
  const base = 10n ** BigInt(decimals);
  const whole = r / base;
  const frac = (r % base).toString().padStart(decimals, "0").replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : whole.toString();
}

function sigFig(x, precision) {
  if (x === 0) return "0";
  const rounded = Number(x.toPrecision(precision));
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 20 });
}

function compact(x, precision) {
  const abs = Math.abs(x);
  if (abs >= 1e9) return `${sigFig(x / 1e9, precision)}B`;
  if (abs >= 1e6) return `${sigFig(x / 1e6, precision)}M`;
  return sigFig(x, precision);
}

function formatDuration(seconds) {
  const s = Number(seconds);
  if (s === 0) return "none";
  if (s % 86400 === 0) return `${s / 86400} day${s === 86400 ? "" : "s"}`;
  if (s % 3600 === 0 && s >= 7200) return `${s / 3600} hours`;
  if (s % 60 === 0) return `${s / 60} min`;
  return `${s} s`;
}

/**
 * Display string for a parameter's raw value. Percent values are fractions
 * (10^decimals = 100%); 3 significant figures unless `precision` is set.
 */
export function formatParamValue(param, raw = param.raw) {
  const precision = param.precision ?? 3;
  const decimals = param.decimals ?? 0;
  switch (param.format) {
    case "duration":
      return formatDuration(scaleRaw(raw, decimals));
    case "percent":
      return `${sigFig(Number(scaleRaw(raw, decimals)) * 100, precision)}%`;
    case "usd":
      return `$${compact(Number(scaleRaw(raw, decimals)), precision)}`;
    case "amount":
      return `${compact(Number(scaleRaw(raw, decimals)), precision)} ${param.unit}`;
    default:
      return String(raw);
  }
}

/** Display value of a parameter in text; estimates read "~1 day". */
export function displayParam(param) {
  return `${param.estimate ? "~" : ""}${formatParamValue(param)}`;
}

/**
 * Shares of a flow's `mix`: each part's amount (raw / 10^decimals) over the
 * sum. Amounts are compared as numbers, so the parts must be in comparable
 * units. An empty sum gives zero shares.
 * @returns {Array<{ asset: string, share: number }>}
 */
export function mixShares(mix, params) {
  const amounts = mix.map((m) => Number(scaleRaw(params[m.param].raw, params[m.param].decimals ?? 0)));
  const total = amounts.reduce((a, b) => a + b, 0);
  return mix.map((m, i) => ({ asset: m.asset, share: total > 0 ? amounts[i] / total : 0 }));
}

/** Replace `{{id}}` and `{{id.limit}}` with formatted parameter values. */
export function interpolate(text, params) {
  if (typeof text !== "string") return text;
  return text.replace(PLACEHOLDER, (whole, id, limit) => {
    const p = params?.[id];
    if (!p) return whole;
    if (limit) return p.limit ? formatParamValue(p, p.limit.raw) : whole;
    return displayParam(p);
  });
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/**
 * Validate one parsed flow file.
 *
 * @param {object} flow    parsed YAML
 * @param {object} ctx
 * @param {string} ctx.slug           filename slug
 * @param {string} [ctx.source]       raw YAML text (to reject anchors)
 * @param {{nodes: {id: string, address?: string, chain?: string}[], chain?: string} | undefined} ctx.graph
 * @param {boolean} ctx.hasReport
 * @param {number} [ctx.reportLatest] epoch ms of the report's latest assessment date
 * @param {Set<string>} [ctx.knownChains]
 * @returns {{level: "error"|"warn", message: string}[]}
 */
export function validateFlowFile(flow, ctx) {
  const issues = [];
  const err = (m) => issues.push({ level: "error", message: m });
  const warn = (m) => issues.push({ level: "warn", message: m });

  // An anchor (`&name`) or alias (`*name`) sits right after `key: ` or `- `.
  // Matching only there keeps markdown emphasis inside text from tripping it.
  const ANCHOR = /(?::[ \t]+|^[ \t]*-[ \t]+)(?:&[A-Za-z][\w-]*(?:[ \t]|$)|\*[A-Za-z][\w-]*[ \t]*$)/m;
  if (ctx.source && ANCHOR.test(ctx.source.replace(/[ \t]#.*$/gm, ""))) {
    err("YAML anchors and aliases are not allowed; use flow-level defaults and risks instead");
  }
  if (!isObj(flow)) {
    err("file is empty or not a mapping");
    return issues;
  }

  const unknownKeys = (obj, allowed, where) => {
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) err(`${where}: unknown field '${k}'`);
  };
  unknownKeys(flow, TOP_FIELDS, "top level");

  if (flow.version !== SCHEMA_VERSION) err(`version must be ${SCHEMA_VERSION}, found '${flow.version}'`);
  if (flow.slug !== ctx.slug) err(`slug '${flow.slug}' does not match the filename '${ctx.slug}'`);
  for (const k of ["title", "summary"]) if (typeof flow[k] !== "string" || !flow[k].trim()) err(`missing '${k}'`);
  if (!ctx.hasReport) err(`no matching report at reports/report/${ctx.slug}.md`);
  if (!ctx.graph) err(`no matching graph at reports/graph/${ctx.slug}.yaml`);

  // as_of
  const asOf = flow.as_of;
  let asOfTime = NaN;
  if (!isObj(asOf)) {
    err("missing 'as_of: { date, blocks }'");
  } else {
    asOfTime = Date.parse(String(asOf.date instanceof Date ? asOf.date.toISOString().slice(0, 10) : asOf.date));
    if (Number.isNaN(asOfTime)) err(`as_of.date '${asOf.date}' is not an ISO date`);
    if (!Array.isArray(asOf.blocks) || asOf.blocks.length === 0) err("as_of.blocks needs at least one { chain, number }");
    for (const b of asOf.blocks ?? []) {
      if (!isObj(b) || !Number.isInteger(b.number)) err("as_of.blocks entries need an integer 'number'");
      else if (ctx.knownChains && !ctx.knownChains.has(String(b.chain).toLowerCase())) err(`as_of block chain '${b.chain}' is unknown`);
    }
    if (!Number.isNaN(asOfTime) && ctx.reportLatest !== undefined && !Number.isNaN(ctx.reportLatest) && asOfTime < ctx.reportLatest) {
      warn("as_of.date is earlier than the report's latest assessment date; re-verify the flows (freshness only)");
    }
  }

  // Identity maps
  const graphNodes = new Map((ctx.graph?.nodes ?? []).map((n) => [n.id, n]));
  const graphChain = ctx.graph?.chain ?? "ethereum";
  const actors = isObj(flow.actors) ? flow.actors : {};
  const nodes = isObj(flow.nodes) ? flow.nodes : {};
  const assets = isObj(flow.assets) ? flow.assets : {};
  const params = isObj(flow.params) ? flow.params : {};
  for (const [k, v] of [["actors", flow.actors], ["nodes", flow.nodes], ["assets", flow.assets], ["params", flow.params]]) {
    if (v !== undefined && !isObj(v)) err(`'${k}' must be a mapping of id → entry`);
  }

  const checkAddressed = (kind, id, entry, allowed) => {
    if (!ID.test(id)) err(`${kind} id '${id}' is not a valid id`);
    if (!isObj(entry) || typeof entry.label !== "string") {
      err(`${kind} '${id}' needs a label`);
      return;
    }
    unknownKeys(entry, allowed, `${kind} '${id}'`);
    if (entry.address !== undefined && !ADDRESS.test(String(entry.address))) err(`${kind} '${id}' has a partial or malformed address`);
    if (entry.chain !== undefined && ctx.knownChains && !ctx.knownChains.has(String(entry.chain).toLowerCase())) {
      err(`${kind} '${id}' is on unknown chain '${entry.chain}'`);
    }
    const g = graphNodes.get(id);
    if (g) {
      const same = g.address && entry.address && g.address.toLowerCase() === String(entry.address).toLowerCase();
      if (same) warn(`${kind} '${id}' duplicates graph node '${id}' at the same address; remove it from the flow`);
      else err(`${kind} '${id}' collides with graph node '${id}' at a different address`);
    }
  };
  for (const [id, a] of Object.entries(actors)) {
    if (!ID.test(id)) err(`actor id '${id}' is not a valid id`);
    if (!isObj(a) || typeof a.label !== "string") err(`actor '${id}' needs a label`);
    else unknownKeys(a, ["label"], `actor '${id}'`);
    if (graphNodes.has(id) || nodes[id]) err(`actor '${id}' collides with a contract id`);
  }
  for (const [id, n] of Object.entries(nodes)) checkAddressed("node", id, n, ["label", "address", "chain", "note"]);
  for (const [id, a] of Object.entries(assets)) checkAddressed("asset", id, a, ["label", "address", "chain"]);

  // A token with an address is a contract too: it can pay out on unwrap or be read.
  const tokenContracts = Object.keys(assets).filter((id) => isObj(assets[id]) && assets[id].address);
  const contracts = new Set([...graphNodes.keys(), ...Object.keys(nodes), ...tokenContracts]);
  const parties = new Set([...contracts, ...Object.keys(actors)]);
  const assetSet = new Set([...graphNodes.keys(), ...Object.keys(assets)]);
  const addressOf = (id) => graphNodes.get(id)?.address ?? nodes[id]?.address ?? assets[id]?.address;

  const used = { actors: new Set(), nodes: new Set(), assets: new Set(), params: new Set() };
  const useParty = (id) => {
    if (actors[id]) used.actors.add(id);
    if (nodes[id]) used.nodes.add(id);
    if (assets[id]) used.assets.add(id);
  };
  const useAsset = (id) => {
    if (assets[id]) used.assets.add(id);
    if (nodes[id]) used.nodes.add(id);
  };
  const todos = [];

  const checkText = (text, where) => {
    if (text === undefined) return;
    if (typeof text !== "string") {
      err(`${where} must be text`);
      return;
    }
    for (const m of text.matchAll(PLACEHOLDER)) {
      const p = params[m[1]];
      if (!p) err(`${where}: unknown parameter '{{${m[1]}}}'`);
      else {
        used.params.add(m[1]);
        if (m[2] && !p.limit) err(`${where}: '{{${m[1]}.limit}}' but '${m[1]}' has no limit`);
      }
    }
    // Addresses in prose must be links to a full value.
    const stripped = text.replace(/\[[^\]]*\]\([^)\s]+\)/g, "");
    if (/\b0x[0-9a-fA-F]{4,}/.test(stripped)) err(`${where}: an address in text must be a markdown link to its explorer page`);
  };
  const checkEvidence = (ev, where) => {
    if (typeof ev === "string") {
      if (!/^https:\/\//.test(ev)) err(`${where}: evidence must be an https URL`);
      return;
    }
    if (!isObj(ev) || typeof ev.url !== "string" || !/^https:\/\//.test(ev.url)) {
      err(`${where}: evidence must be a URL or { url, file?, symbol?, line? }`);
      return;
    }
    unknownKeys(ev, ["url", "file", "symbol", "line"], where);
    if (ev.line !== undefined && !Number.isInteger(ev.line)) err(`${where}: evidence.line must be an integer`);
  };
  const checkAsset = (expr, where) => {
    const problem = assetExprProblem(expr);
    if (problem) {
      err(`${where}: ${problem}`);
      return;
    }
    for (const id of assetIds(expr)) {
      if (!assetSet.has(id)) err(`${where}: unknown asset '${id}'`);
      else useAsset(id);
    }
  };
  const checkParty = (id, where) => {
    if (typeof id !== "string" || !parties.has(id)) err(`${where}: unknown participant '${id}'`);
    else useParty(id);
  };
  const checkParamRef = (v, where, allowNone, formats) => {
    if (allowNone && (v === "none" || v === "unknown")) return;
    if (typeof v !== "string" || !params[v]) err(`${where}: '${v}' is not a parameter id${allowNone ? ", 'none' or 'unknown'" : ""}`);
    else {
      used.params.add(v);
      if (formats && isObj(params[v]) && !formats.includes(params[v].format)) {
        err(`${where}: parameter '${v}' is a ${params[v].format}; expected ${formats.join(" or ")}`);
      }
    }
  };
  const checkBlockers = (list, where) => {
    if (list === undefined) return;
    if (!Array.isArray(list)) return err(`${where}: blocked_when must be a list`);
    for (const [bi, b] of list.entries()) {
      const bw = `${where} blocked_when ${bi + 1}`;
      if (!isObj(b)) {
        err(`${bw} must be a mapping`);
        continue;
      }
      unknownKeys(b, ["condition", "consequence", "status", "evidence"], bw);
      if (typeof b.condition !== "string" || typeof b.consequence !== "string") err(`${bw}: needs condition and consequence`);
      checkText(b.condition, bw);
      checkText(b.consequence, bw);
      const status = b.status ?? "potential";
      if (!BLOCK_STATUSES.includes(status)) err(`${bw}: status must be one of ${BLOCK_STATUSES.join(", ")}`);
      if (status === "active" && b.evidence === undefined) err(`${bw}: an active constraint needs evidence`);
      if (b.evidence !== undefined) checkEvidence(b.evidence, bw);
    }
  };

  // Every text field is rendered, so every one is checked for placeholders.
  checkText(flow.title, "title");
  checkText(flow.summary, "summary");

  // Parameters
  for (const [id, p] of Object.entries(params)) {
    const where = `param '${id}'`;
    if (!ID.test(id)) err(`${where}: invalid id`);
    if (!isObj(p)) {
      err(`${where} must be a mapping`);
      continue;
    }
    unknownKeys(p, PARAM_FIELDS, where);
    if (typeof p.label !== "string") err(`${where}: missing label`);
    if (!PARAM_FORMATS.includes(p.format)) err(`${where}: format must be one of ${PARAM_FORMATS.join(", ")}`);
    if (p.format === "amount" && typeof p.unit !== "string") err(`${where}: amount parameters need a unit`);
    if (p.format !== "amount" && p.unit !== undefined) err(`${where}: unit is only for amount parameters`);
    if (p.decimals !== undefined && !(Number.isInteger(p.decimals) && p.decimals >= 0 && p.decimals <= 36)) err(`${where}: decimals must be an integer 0–36`);
    if (p.precision !== undefined && !(Number.isInteger(p.precision) && p.precision >= 1 && p.precision <= 10)) err(`${where}: precision must be an integer 1–10`);
    if (typeof p.raw !== "string" || !INTEGER.test(p.raw)) err(`${where}: raw must be a quoted integer string`);
    if (p.read === undefined && p.evidence === undefined && p.todo === undefined) {
      err(`${where}: needs read (getter), evidence or todo`);
    }
    if (p.read !== undefined) {
      if (!isObj(p.read)) err(`${where}: read must be { contract, getter, args?, index? }`);
      else {
        unknownKeys(p.read, ["contract", "getter", "args", "index"], `${where} read`);
        if (!contracts.has(p.read.contract)) err(`${where}: read.contract '${p.read.contract}' is not a graph node, flow node or addressed asset`);
        else if (!addressOf(p.read.contract)) err(`${where}: read.contract '${p.read.contract}' has no address`);
        else useParty(p.read.contract);
        if (typeof p.read.getter !== "string" || !/^\w+\([^)]*\)\([^)]*\)$/.test(p.read.getter)) {
          err(`${where}: read.getter must be a cast signature like 'name(uint256)(uint256)'`);
        }
        if (p.read.index !== undefined && !(Number.isInteger(p.read.index) && p.read.index >= 0)) {
          err(`${where}: read.index must be an integer ≥ 0`);
        }
        if (p.read.args !== undefined) {
          if (!Array.isArray(p.read.args)) err(`${where}: read.args must be a list`);
          for (const a of p.read.args ?? []) {
            if (typeof a === "string") {
              if (!INTEGER.test(a) && !ADDRESS.test(a)) err(`${where}: read arg '${a}' must be an integer string or address`);
            } else if (isObj(a) && a.param !== undefined && Object.keys(a).length === 1) {
              // Another parameter's value, so the argument follows it on re-reads.
              const ref = params[a.param];
              if (!isObj(ref) || a.param === id) err(`${where}: read arg param '${a.param}' is not another parameter`);
              else if (ref.read === undefined) err(`${where}: read arg param '${a.param}' must itself be read onchain`);
              else used.params.add(a.param);
            } else if (isObj(a) && (a.node !== undefined || a.asset !== undefined) && Object.keys(a).length === 1) {
              const ref = a.node ?? a.asset;
              if (!addressOf(ref)) err(`${where}: read arg '${ref}' does not resolve to an address`);
              else if (a.asset) useAsset(ref);
              else useParty(ref);
            } else err(`${where}: read args are integer strings, addresses, { node: id }, { asset: id } or { param: id }`);
          }
        }
      }
    }
    if (p.evidence !== undefined) checkEvidence(p.evidence, where);
    if (p.todo !== undefined) todos.push(`${where}: ${p.todo}`);
    if (p.estimate !== undefined) {
      if (typeof p.estimate !== "boolean") err(`${where}: estimate must be true or false`);
      else if (p.estimate && p.read !== undefined) err(`${where}: a getter value is enforced onchain; drop 'estimate' or 'read'`);
    }
    if (p.limit !== undefined) {
      if (!isObj(p.limit) || typeof p.limit.raw !== "string" || !INTEGER.test(p.limit.raw)) err(`${where}: limit needs a raw integer string`);
      else {
        unknownKeys(p.limit, ["raw", "note", "evidence"], `${where} limit`);
        if (p.limit.evidence === undefined) err(`${where}: limit needs evidence`);
        else checkEvidence(p.limit.evidence, `${where} limit`);
        checkText(p.limit.note, `${where} limit note`);
      }
    }
  }

  // `{ param: id }` getter arguments must form no cycle of any length, or the
  // values can never be re-read (verify_flow_params.py would refuse the file).
  const argParams = (id) =>
    (isObj(params[id]?.read) && Array.isArray(params[id].read.args) ? params[id].read.args : [])
      .filter((a) => isObj(a) && typeof a.param === "string" && params[a.param])
      .map((a) => a.param);
  const done = new Set();
  const visit = (id, path) => {
    if (done.has(id)) return;
    const at = path.indexOf(id);
    if (at !== -1) {
      err(`read args form a cycle: ${[...path.slice(at), id].join(" → ")}`);
      return;
    }
    for (const next of argParams(id)) visit(next, [...path, id]);
    done.add(id);
  };
  for (const id of Object.keys(params)) visit(id, []);

  // Flows
  if (!Array.isArray(flow.flows) || flow.flows.length === 0) err("'flows' needs at least one flow");
  const flowIds = new Set((flow.flows ?? []).map((f) => f?.id));
  const seenFlow = new Set();
  const checkRisks = (risks, where) => {
    if (risks === undefined) return;
    if (!Array.isArray(risks)) {
      err(`${where}: risks must be a list`);
      return;
    }
    risks.forEach((r, i) => {
      const w = `${where} risk ${i + 1}`;
      if (!isObj(r)) return err(`${w} must be a mapping`);
      unknownKeys(r, ["type", "description", "link", "see"], w);
      if (!RISK_TYPES.includes(r.type)) err(`${w}: type must be one of ${RISK_TYPES.join(", ")}`);
      if (typeof r.description !== "string") err(`${w}: missing description`);
      checkText(r.description, w);
      if (r.see !== undefined && !flowIds.has(r.see)) err(`${w}: see '${r.see}' is not a flow id`);
      if (r.link !== undefined && typeof r.link !== "string") err(`${w}: link must be a URL or relative report link`);
    });
  };
  const checkTerms = (terms, where) => {
    if (terms === undefined) return;
    if (!Array.isArray(terms)) return err(`${where}: terms must be a list`);
    terms.forEach((t, i) => {
      const w = `${where} term ${i + 1}`;
      if (!isObj(t)) return err(`${w} must be a mapping`);
      unknownKeys(t, ["label", "param", "note"], w);
      if (typeof t.label !== "string") err(`${w}: missing label`);
      checkParamRef(t.param, w, false);
      checkText(t.note, w);
    });
  };
  const checkInherited = (obj, where) => {
    if (obj.actor !== undefined) checkParty(obj.actor, `${where} actor`);
    checkText(obj.when, `${where} when`);
    if (obj.gives !== undefined) checkAsset(obj.gives, `${where} gives`);
    if (obj.receives !== undefined) checkAsset(obj.receives, `${where} receives`);
    if (obj.fee !== undefined) checkParamRef(obj.fee, `${where} fee`, true, FEE_FORMATS);
    if (obj.delay !== undefined) checkParamRef(obj.delay, `${where} delay`, true, DURATION_FORMATS);
    checkBlockers(obj.blocked_when, where);
  };

  for (const [fi, f] of (flow.flows ?? []).entries()) {
    if (!isObj(f)) {
      err(`flow ${fi + 1} must be a mapping`);
      continue;
    }
    const fw = `flow '${f.id}'`;
    unknownKeys(f, FLOW_FIELDS, fw);
    if (typeof f.id !== "string" || !ID.test(f.id)) err(`flow ${fi + 1}: invalid id '${f.id}'`);
    if (seenFlow.has(f.id)) err(`${fw}: duplicate flow id`);
    seenFlow.add(f.id);
    if (typeof f.title !== "string") err(`${fw}: missing title`);
    checkText(f.title, `${fw} title`);
    for (const k of ["summary", "outcome", "observed"]) checkText(f[k], `${fw} ${k}`);
    if (typeof f.summary !== "string") err(`${fw}: missing summary`);
    checkInherited(f, fw);
    checkRisks(f.risks, fw);
    checkTerms(f.terms, fw);
    // What the flow pays out or holds at the snapshot, as amounts whose
    // shares the page draws as one bar.
    if (f.mix !== undefined) {
      if (!Array.isArray(f.mix) || f.mix.length < 2) err(`${fw}: mix needs a list of two or more { asset, param }`);
      else {
        const seenAsset = new Set();
        for (const [mi, m] of f.mix.entries()) {
          const mw = `${fw} mix ${mi + 1}`;
          if (!isObj(m) || Object.keys(m).sort().join() !== "asset,param" || typeof m.asset !== "string") {
            err(`${mw} must be { asset, param }`);
            continue;
          }
          checkAsset(m.asset, mw);
          checkParamRef(m.param, mw, false, ["amount"]);
          if (seenAsset.has(m.asset)) err(`${mw}: asset '${m.asset}' is listed more than once`);
          seenAsset.add(m.asset);
        }
      }
    }
    if (!Array.isArray(f.routes) || f.routes.length === 0) {
      err(`${fw}: needs at least one route`);
      continue;
    }
    const seenRoute = new Set();
    for (const [ri, rawRoute] of f.routes.entries()) {
      if (!isObj(rawRoute)) {
        err(`${fw} route ${ri + 1} must be a mapping`);
        continue;
      }
      const rw = `${fw} route '${rawRoute.id}'`;
      unknownKeys(rawRoute, ROUTE_FIELDS, rw);
      if (typeof rawRoute.id !== "string" || !ID.test(rawRoute.id)) err(`${fw} route ${ri + 1}: invalid id '${rawRoute.id}'`);
      if (seenRoute.has(rawRoute.id)) err(`${rw}: duplicate route id`);
      seenRoute.add(rawRoute.id);
      if (typeof rawRoute.label !== "string") err(`${rw}: missing label`);
      checkText(rawRoute.label, `${rw} label`);
      checkText(rawRoute.note, `${rw} note`);
      checkInherited(rawRoute, rw);
      checkRisks(rawRoute.risks, rw);
      checkTerms(rawRoute.terms, rw);

      const route = resolveRoute(f, rawRoute);
      if (route.actor === undefined) err(`${rw}: no actor (set it on the route or the flow)`);
      if (route.fee === undefined) err(`${rw}: no fee (a parameter id, 'none' or 'unknown')`);
      if (route.delay === undefined) err(`${rw}: no delay (a parameter id, 'none' or 'unknown')`);

      if (!Array.isArray(rawRoute.steps) || rawRoute.steps.length === 0) {
        err(`${rw}: needs at least one step`);
        continue;
      }
      const waits = [];
      const toActor = new Set();
      rawRoute.steps.forEach((s, si) => {
        const sw = `${rw} step ${si + 1}`;
        if (!isObj(s)) return err(`${sw} must be a mapping`);
        const spec = STEP_FIELDS[s.type];
        if (!spec) return err(`${sw}: type must be one of ${STEP_TYPES.join(", ")}`);
        unknownKeys(s, [...STEP_COMMON, ...spec.required, ...spec.optional], `${sw} (${s.type})`);
        for (const k of spec.required) if (s[k] === undefined) err(`${sw} (${s.type}): missing '${k}'`);
        for (const k of ["from", "to", "holder", "at"]) if (s[k] !== undefined) checkParty(s[k], `${sw} ${k}`);
        for (const k of ["asset", "from_asset", "to_asset"]) if (s[k] !== undefined) checkAsset(s[k], `${sw} ${k}`);
        if (s.type === "wait") {
          checkParamRef(s.duration, `${sw} duration`, false, DURATION_FORMATS);
          waits.push(s.duration);
        }
        if (s.type === "call" && s.function === undefined && s.action === undefined) {
          err(`${sw} (call): needs a 'function', an 'action', or both`);
        }
        if (s.type === "call" && s.signature !== undefined && s.function === undefined) {
          err(`${sw} (call): 'signature' needs 'function'`);
        }
        if (s.type === "call" && s.function !== undefined && !/^\w+$/.test(String(s.function))) {
          err(`${sw}: function is a bare name ('redeem'); put arguments in 'signature'`);
        }
        if (s.by !== undefined) {
          if (typeof s.by === "string" && ROLE.test(s.by)) {
            /* role name: free text by design */
          } else checkParty(s.by, `${sw} by`);
        }
        if (s.optional !== undefined && typeof s.optional !== "boolean") err(`${sw}: optional must be true or false`);
        for (const k of ["note", "when", "action"]) checkText(s[k], `${sw} ${k}`);
        if (s.todo !== undefined) todos.push(`${sw}: ${s.todo}`);
        checkBlockers(s.blocked_when, sw);
        if ((s.type === "transfer" || s.type === "mint") && s.to === route.actor) {
          for (const id of assetIds(s.asset)) toActor.add(id);
        }
      });

      // Header ↔ steps consistency: a card must not advertise what its steps contradict.
      if (route.delay === "none" && waits.length > 0) err(`${rw}: delay is 'none' but a step waits`);
      if (typeof route.delay === "string" && params[route.delay] && !waits.includes(route.delay)) {
        err(`${rw}: delay is '${route.delay}' but no step waits for it`);
      }
      if (route.receives !== undefined) {
        const missing = assetIds(route.receives).filter((id) => !toActor.has(id));
        if (missing.length) warn(`${rw}: receives ${missing.join(", ")} but no transfer or mint sends it to '${route.actor}'`);
      }
    }
  }

  for (const [kind, map] of [["actor", actors], ["node", nodes], ["asset", assets], ["param", params]]) {
    const set = used[`${kind}s`];
    for (const id of Object.keys(map)) if (!set.has(id)) warn(`${kind} '${id}' is never used`);
  }
  for (const t of todos) warn(`todo — ${t}`);
  return issues;
}
