import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { getGraphBySlug, explorerUrl } from "./graph";
import { renderInline } from "./parseReport";
import { rewriteReportLink } from "./markdownAnchors";
import {
  validateFlowFile,
  resolveRoute,
  formatParamValue,
  displayParam,
  interpolate,
  assetIds,
  mixShares,
} from "./flowSchema.mjs";
import { laneDiagram } from "./flowLanes.mjs";

/**
 * Loads reports/flows/<slug>.yaml (schema: src/lib/flowSchema.mjs) and turns
 * it into a render-ready model: ids resolved to labels and explorer links,
 * parameters formatted, `{{param}}` placeholders filled and markdown rendered.
 * Schema errors throw, as graph errors do, so a bad file fails the build.
 */

const FLOWS_DIR = path.resolve("reports/flows");

export interface Party {
  label: string;
  url?: string;
}

export interface FlowParamView {
  id: string;
  label: string;
  value: string;
  /** Stated or typical value that nothing onchain enforces. */
  estimate: boolean;
  limit?: string;
  limitNote?: string;
  limitEvidence?: { url: string; label: string };
  source?: { kind: "read"; getter: string; contract: Party; args: string[] } | { kind: "evidence"; url: string; label: string };
  todo?: string;
}

export interface BlockView {
  condition: string;
  consequence: string;
  status: "potential" | "active" | "unknown";
  evidenceUrl?: string;
}

export interface StepView {
  type: string;
  /** Economic sentence, or the call's user-facing action. HTML. */
  text: string;
  /** For calls: the technical form ("fxSAVE.redeem(shares, receiver, owner)"). HTML. */
  technical?: string;
  /** Calls without an action, blocker or todo show only in the technical view. */
  technicalOnly: boolean;
  details: string[];
  optional: boolean;
  blocked: BlockView[];
  todo?: string;
}

export interface RiskView {
  type: string;
  html: string;
  href?: string;
}

export interface RouteView {
  id: string;
  anchor: string;
  label: string;
  actor: string;
  when?: string;
  gives?: string;
  receives?: string;
  fee: string;
  /** "max 5%", "estimate, not guaranteed", ... */
  feeQualifier?: string;
  delay: string;
  delayQualifier?: string;
  terms: { label: string; value: string; note?: string }[];
  risks: RiskView[];
  blocked: BlockView[];
  /** Risks and blockers the card shows: the route's own when the flow has a
      comparison strip that already shows the shared ones, otherwise all. */
  cardRisks: RiskView[];
  cardBlocked: BlockView[];
  /** Gives and receives are the same on every route, so the strip shows them. */
  sharedEcon: boolean;
  /** Calls the route's actor makes, out of all steps. */
  actorCalls: number;
  lanes: LaneDiagram;
  note?: string;
  steps: StepView[];
}

export type LaneDiagram = ReturnType<typeof laneDiagram>;

/** What every route of a flow has in common, shown once above the routes. */
export interface SharedView {
  gives?: string;
  receives?: string;
  risks: RiskView[];
  blocked: BlockView[];
}

export interface MixPart {
  label: string;
  /** 0–100, for the bar width. */
  percent: number;
  text: string;
}

export interface FlowView {
  id: string;
  title: string;
  summary: string;
  outcome?: string;
  observed?: string;
  /** Present when the flow has two or more routes to compare. */
  shared?: SharedView;
  mix?: MixPart[];
  routes: RouteView[];
}

export interface FlowDoc {
  slug: string;
  title: string;
  asOfDate: string;
  blocks: { chain: string; number: number; url: string }[];
  summary: string;
  flows: FlowView[];
  params: FlowParamView[];
  todoCount: number;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function flowFile(slug: string): string | undefined {
  for (const ext of [".yaml", ".yml"]) {
    const f = path.join(FLOWS_DIR, `${slug}${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return undefined;
}

export function getFlowSlugs(): string[] {
  if (!fs.existsSync(FLOWS_DIR)) return [];
  return fs
    .readdirSync(FLOWS_DIR)
    .filter((f) => /\.ya?ml$/.test(f))
    .map((f) => f.replace(/\.ya?ml$/, ""))
    .sort();
}

export function hasFlows(slug: string): boolean {
  return flowFile(slug) !== undefined;
}

const blockUrl = (chain: string, n: number) => explorerUrl("0x", chain).replace(/\/address\/0x$/, `/block/${n}`);

export function getFlowBySlug(slug: string): FlowDoc | undefined {
  const file = flowFile(slug);
  if (!file) return undefined;
  const source = fs.readFileSync(file, "utf-8");
  const raw = yaml.load(source) as any;
  const graph = getGraphBySlug(slug);

  const errors = validateFlowFile(raw, {
    slug,
    source,
    graph,
    hasReport: fs.existsSync(path.resolve("reports/report", `${slug}.md`)),
  }).filter((i: { level: string }) => i.level === "error");
  if (errors.length) {
    throw new Error(`[flows:${slug}] ${errors.map((e: { message: string }) => e.message).join("; ")}`);
  }

  const params = raw.params ?? {};
  const md = (s?: string) => (s ? renderInline(interpolate(s, params)) : "");
  // Titles and labels are rendered as text by Astro, which escapes them.
  const text = (s: string) => interpolate(s, params) as string;

  // Participants and assets, resolved to labels and explorer links.
  const graphChain = graph?.chain ?? "ethereum";
  const party = (id: string): Party => {
    const g = graph?.nodes.find((n) => n.id === id);
    const n = raw.nodes?.[id] ?? g;
    if (n) {
      return {
        label: n.label,
        url: n.address ? explorerUrl(n.address, n.chain ?? graphChain) : n.link,
      };
    }
    const a = raw.actors?.[id] ?? raw.assets?.[id];
    if (a) return { label: a.label, url: a.address ? explorerUrl(a.address, a.chain ?? graphChain) : undefined };
    return { label: id };
  };
  const assetLabel = (id: string) => {
    const a = raw.assets?.[id];
    if (a) return a.label as string;
    const g = graph?.nodes.find((n) => n.id === id);
    // Graph labels often carry a role in parentheses ("fxUSD (Stablecoin)");
    // the bare token name reads better inside a sentence.
    return g ? g.label.replace(/\s*\(.*\)\s*$/, "") : id;
  };
  const link = (p: Party) => (p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.label)}</a>` : esc(p.label));
  const name = (id: string) => link(party(id));
  const listJoin = (xs: string[], word: string) =>
    xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}`;
  const assetText = (expr: any): string => {
    if (typeof expr === "string") return esc(assetLabel(expr));
    const [kind] = Object.keys(expr);
    const labels = assetIds(expr).map((id: string) => esc(assetLabel(id)));
    if (kind === "one_of") return listJoin(labels, "or");
    if (kind === "pro_rata") return `a pro-rata mix of ${listJoin(labels, "and")}`;
    return listJoin(labels, "and");
  };
  // Plain text for the lane diagram, which draws SVG text and cannot hold HTML.
  // A graph label often carries a role in parentheses ("fxSP (Stability
  // Pool)"): the lane shows the name, with the role under it.
  const plainLabel = (id: string) => party(id).label.replace(/\s*\(.*\)\s*$/, "");
  const plainRole = (id: string) => party(id).label.match(/\(([^()]*)\)\s*$/)?.[1];
  const plainAsset = (expr: any): string => {
    if (typeof expr === "string") return assetLabel(expr);
    const [kind] = Object.keys(expr);
    const labels = assetIds(expr).map((id: string) => assetLabel(id));
    if (kind === "one_of") return listJoin(labels, "or");
    if (kind === "pro_rata") return `${labels.join(" + ")}, pro rata`;
    return listJoin(labels, "and");
  };
  const plainText = (s: string) =>
    (interpolate(s, params) as string).replace(/\[([^\]]*)\]\([^)\s]+\)/g, "$1").replace(/[`*_]/g, "");

  const evidenceOf = (ev: any) =>
    typeof ev === "string"
      ? { url: ev, label: "source" }
      : { url: ev.url, label: [ev.file, ev.symbol, ev.line ? `line ${ev.line}` : ""].filter(Boolean).join(" · ") || "source" };

  const paramView = (id: string, p: any): FlowParamView => ({
    id,
    label: p.label,
    value: displayParam(p),
    estimate: p.estimate === true,
    limit: p.limit ? formatParamValue(p, p.limit.raw) : undefined,
    limitNote: p.limit?.note ? interpolate(p.limit.note, params) : undefined,
    limitEvidence: p.limit?.evidence ? evidenceOf(p.limit.evidence) : undefined,
    source: p.read
      ? {
          kind: "read",
          getter: p.read.getter + (p.read.index !== undefined ? ` [${p.read.index}]` : ""),
          contract: party(p.read.contract),
          args: (p.read.args ?? []).map((a: any) =>
            typeof a === "string" ? a : a.param ? `${params[a.param].raw} (${params[a.param].label})` : party(a.node ?? a.asset).label,
          ),
        }
      : p.evidence
        ? { kind: "evidence", ...evidenceOf(p.evidence) }
        : undefined,
    todo: p.todo,
  });
  const valueOf = (ref: string) =>
    ref === "none" ? "None" : ref === "unknown" ? "Unknown" : displayParam(params[ref]);
  // A limit is an enforced cap; an estimate without one has no maximum at all,
  // so the card must say so rather than show a bare typical value.
  const qualifierOf = (ref: string) => {
    const p = params[ref];
    if (!p) return undefined;
    const max = p.limit ? formatParamValue(p, p.limit.raw) : undefined;
    if (p.estimate) return max ? `estimate; enforced max ${max}` : "estimate, not guaranteed";
    return max ? `max ${max}` : undefined;
  };

  let todoCount = 0;
  const blockView = (b: any): BlockView => ({
    condition: md(b.condition),
    consequence: md(b.consequence),
    status: b.status ?? "potential",
    evidenceUrl: b.evidence ? evidenceOf(b.evidence).url : undefined,
  });

  const stepView = (s: any): StepView => {
    let text = "";
    let technical: string | undefined;
    switch (s.type) {
      case "transfer":
        text = `${name(s.from)} → ${name(s.to)}: ${assetText(s.asset)}`;
        break;
      case "mint":
        text = `${assetText(s.asset)} minted to ${name(s.to)}`;
        break;
      case "burn":
        text = `${assetText(s.asset)} burned from ${name(s.holder)}`;
        break;
      case "swap":
        text = `${name(s.at)} swaps ${assetText(s.from_asset)} for ${assetText(s.to_asset)}`;
        break;
      case "wait":
        text = `Wait ${esc(valueOf(s.duration))}`;
        break;
      case "call":
        if (s.function) {
          technical = `${name(s.from)} calls ${name(s.to)}.<code>${esc(s.signature ? `${s.function}(${s.signature.replace(/^\w+\(|\)$/g, "")})` : `${s.function}()`)}</code>`;
        }
        text = s.action ? md(s.action) : technical ?? "";
        if (!s.function) text += ` <span class="offchain">(${name(s.from)} → ${name(s.to)})</span>`;
        break;
    }
    const details: string[] = [];
    if (s.when) details.push(`When ${md(s.when)}`);
    if (s.by) details.push(`By ${/^[A-Z][A-Z0-9_]*$/.test(s.by) ? `<code>${esc(s.by)}</code>` : name(s.by)}`);
    if (s.note) details.push(md(s.note));
    if (s.todo) todoCount++;
    const blocked = (s.blocked_when ?? []).map(blockView);
    return {
      type: s.type,
      text,
      technical: s.type === "call" && s.action ? technical : undefined,
      technicalOnly: s.type === "call" && !s.action && blocked.length === 0 && !s.todo,
      details,
      optional: s.optional === true,
      blocked,
      todo: s.todo,
    };
  };

  const order = { active: 0, unknown: 1, potential: 2 } as const;
  const riskView = (k: any): RiskView => ({
    type: k.type,
    html: md(k.description),
    href: k.see ? `#${k.see}` : k.link ? rewriteReportLink(k.link) : undefined,
  });
  const blockKey = (b: BlockView) => b.condition + b.consequence;
  const waitText = (ref: string) => {
    const max = qualifierOf(ref);
    return `${valueOf(ref)}${max ? ` · ${max}` : ""}`;
  };
  const flows: FlowView[] = raw.flows.map((f: any) => {
    const resolved = f.routes.map((r0: any) => resolveRoute(f, r0));
    // With two or more routes, what they share is shown once in a strip above
    // them and each card keeps only what is its own.
    const compare = f.routes.length > 1;
    const same = (key: "gives" | "receives") =>
      resolved.every((r: any) => r[key] !== undefined && JSON.stringify(r[key]) === JSON.stringify(resolved[0][key]));
    const sharedEcon = compare && same("gives") && same("receives");
    const shared: SharedView | undefined = compare
      ? {
          gives: sharedEcon ? assetText(resolved[0].gives) : undefined,
          receives: sharedEcon ? assetText(resolved[0].receives) : undefined,
          risks: (f.risks ?? []).map(riskView),
          blocked: (f.blocked_when ?? []).map(blockView),
        }
      : undefined;
    const sharedBlocks = new Set((shared?.blocked ?? []).map(blockKey));
    const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumSignificantDigits: 3 });
    return {
      id: f.id,
      title: text(f.title),
      summary: md(f.summary),
      outcome: f.outcome ? md(f.outcome) : undefined,
      observed: f.observed ? md(f.observed) : undefined,
      shared,
      mix: f.mix
        ? mixShares(f.mix, params).map(({ asset, share }: { asset: string; share: number }) => ({
            label: assetLabel(asset),
            percent: share * 100,
            text: percent.format(share),
          }))
        : undefined,
      routes: f.routes.map((r0: any, ri: number) => {
        const r = resolved[ri];
        const steps = r.steps.map(stepView);
        // Every blocker on the route (flow- and route-level, then each step's),
        // de-duplicated, active ones first, so the collapsed card already shows
        // what can stop this route.
        const seen = new Set<string>();
        const blocked = [...r.blocked_when.map(blockView), ...steps.flatMap((s: StepView) => s.blocked)]
          .filter((b: BlockView) => !seen.has(b.condition + b.consequence) && seen.add(b.condition + b.consequence))
          .sort((a: BlockView, b: BlockView) => order[a.status] - order[b.status]);
        return {
          id: r.id,
          anchor: `${f.id}-${r.id}`,
          label: text(r.label),
          actor: party(r.actor).label,
          when: r.when ? md(r.when) : undefined,
          gives: r.gives ? assetText(r.gives) : undefined,
          receives: r.receives ? assetText(r.receives) : undefined,
          fee: valueOf(r.fee),
          feeQualifier: qualifierOf(r.fee),
          delay: valueOf(r.delay),
          delayQualifier: qualifierOf(r.delay),
          terms: r.terms.map((t: any) => ({ label: t.label, value: displayParam(params[t.param]), note: t.note ? md(t.note) : undefined })),
          risks: r.risks.map(riskView),
          blocked,
          cardRisks: (compare ? (r0.risks ?? []) : r.risks).map(riskView),
          cardBlocked: blocked.filter((b: BlockView) => !sharedBlocks.has(blockKey(b))),
          sharedEcon,
          actorCalls: r.steps.filter((s: any) => s.type === "call" && s.from === r.actor).length,
          lanes: laneDiagram(r.steps, { label: plainLabel, role: plainRole, asset: plainAsset, wait: waitText, action: plainText }),
          note: r.note ? md(r.note) : undefined,
          steps,
        };
      }),
    };
  });

  for (const p of Object.values(params) as any[]) if (p.todo) todoCount++;
  const asOf = raw.as_of.date instanceof Date ? raw.as_of.date : new Date(raw.as_of.date);
  return {
    slug,
    title: text(raw.title),
    asOfDate: asOf.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
    blocks: raw.as_of.blocks.map((b: any) => ({ chain: b.chain, number: b.number, url: blockUrl(b.chain, b.number) })),
    summary: md(raw.summary),
    flows,
    params: Object.entries(params).map(([id, p]) => paramView(id, p)),
    todoCount,
  };
}
