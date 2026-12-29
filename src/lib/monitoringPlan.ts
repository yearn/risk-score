import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { getGraphBySlug, explorerUrl } from "./graph";
import { renderInline } from "./parseReport";
import {
  validateMonitoringFile,
  snapshotValues,
  conditionText,
  formatSeconds,
  formatValue,
  knownAddress,
  nodeChain,
  rawKind,
} from "./monitoringSchema.mjs";

/**
 * Loads reports/monitoring/<slug>.yaml (schema: src/lib/monitoringSchema.mjs)
 * and turns it into a render-ready model: ids resolved to labels and explorer
 * links, snapshot values worked out and formatted, markdown rendered.
 * Schema errors throw, as graph and flow errors do, so a bad file fails the
 * build.
 */

const MONITORING_DIR = path.resolve("reports/monitoring");

export type Status = "live" | "planned" | "not-monitored";
export type Meaning = "loss" | "exit" | "warning";

export interface Party {
  label: string;
  url?: string;
}

interface Shared {
  status: Status;
  reason?: string;
  note?: string;
  coveredBy: { id: string; label: string }[];
  /** "Emergency Safe → xstETH Pool": the graph edges this entry catches. */
  covers: string[];
}

export interface TimelockView extends Shared {
  /** Page anchor: the entry's node id. */
  anchor: string;
  party: Party;
  delay: string;
  events: string[];
}

export interface SafeView extends Shared {
  /** Page anchor: the entry's node id. */
  anchor: string;
  party: Party;
  signers: string;
  powers: string;
  activity: string;
}

export interface EventView extends Shared {
  id: string;
  label: string;
  party: Party;
  event: string;
  when?: string;
  meaning: Meaning;
}

export interface LevelView {
  condition: string;
  meaning: Meaning;
  severity?: string;
  basis: string;
  basisNote?: string;
}

export interface CheckView extends Shared {
  id: string;
  label: string;
  period: string;
  meaning: Meaning;
  /** What is read: getter and contract, with a count when one getter repeats. */
  sources: { text: string; party?: Party; count: number }[];
  offchain?: { source: string; url: string };
  /** Value lines at the snapshot. HTML. */
  snapshot: string[];
  levels: LevelView[];
  independentOf: Party[];
  blindTo?: string;
  see?: { id: string; label: string };
  revertsWhen?: string;
}

/** A zero-delay power the file leaves with no entry, with its reason. */
export interface UnwatchedView {
  from: Party;
  to: Party;
  /** The graph edge's label: the role or ownership the power comes from. */
  role?: string;
  reason: string;
}

export interface MonitoringPlan {
  slug: string;
  title: string;
  asOfDate: string;
  blocks: { chain: string; number: number; url: string }[];
  summary: string;
  monitorId?: string;
  timelocks: TimelockView[];
  safes: SafeView[];
  events: EventView[];
  checks: CheckView[];
  unwatched: UnwatchedView[];
  /** Entries per list, and how many of them run today. */
  counts: Record<"timelocks" | "safes" | "events" | "checks", { live: number; total: number }>;
  notMonitored: number;
  planned: number;
}

const PERIOD_LABEL: Record<string, string> = { "10m": "Every 10 minutes", "1h": "Hourly", "1d": "Daily" };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function planFile(slug: string): string | undefined {
  for (const ext of [".yaml", ".yml"]) {
    const f = path.join(MONITORING_DIR, `${slug}${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return undefined;
}

export function getMonitoringSlugs(): string[] {
  if (!fs.existsSync(MONITORING_DIR)) return [];
  return fs
    .readdirSync(MONITORING_DIR)
    .filter((f) => /\.ya?ml$/.test(f))
    .map((f) => f.replace(/\.ya?ml$/, ""))
    .sort();
}

export function hasMonitoring(slug: string): boolean {
  return planFile(slug) !== undefined;
}

const blockUrl = (chain: string, n: number) => explorerUrl("0x", chain).replace(/\/address\/0x$/, `/block/${n}`);

export function getMonitoringBySlug(slug: string): MonitoringPlan | undefined {
  const file = planFile(slug);
  if (!file) return undefined;
  const source = fs.readFileSync(file, "utf-8");
  const raw = yaml.load(source) as any;
  const graph = getGraphBySlug(slug);

  const errors = validateMonitoringFile(raw, {
    slug,
    source,
    graph,
    hasReport: fs.existsSync(path.resolve("reports/report", `${slug}.md`)),
  }).filter((i: { level: string }) => i.level === "error");
  if (errors.length) {
    throw new Error(`[monitoring:${slug}] ${errors.map((e: { message: string }) => e.message).join("; ")}`);
  }

  const md = (s?: string) => (s ? renderInline(s) : undefined);
  const chainOf = (id: string): string => nodeChain(id, raw, graph);
  const party = (id: string): Party => {
    const n = raw.nodes?.[id] ?? graph?.nodes.find((g) => g.id === id);
    if (!n) return { label: id };
    return { label: n.label, url: n.address ? explorerUrl(n.address, chainOf(id)) : n.link };
  };
  const link = (p: Party) =>
    p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.label)}</a>` : esc(p.label);
  // A stored address lives on the chain of the contract it was read from. It
  // is shown by name when the file or the graph knows a contract there.
  const addressHtml = (address: string, chain: string) => {
    const id = knownAddress(address, chain, raw, graph);
    if (id) return link(party(id));
    return link({ label: `${address.slice(0, 6)}…${address.slice(-4)}`, url: explorerUrl(address, chain) });
  };

  const checks: any[] = raw.checks ?? [];
  const checkLabel = (id: string) => ({ id, label: checks.find((c) => c.id === id)?.label ?? id });
  const shared = (it: any): Shared => ({
    status: it.status,
    reason: md(it.reason),
    note: md(it.note),
    coveredBy: (it.covered_by ?? []).map(checkLabel),
    covers: (it.covers ?? []).map((e: { from: string; to: string }) => `${party(e.from).label} → ${party(e.to).label}`),
  });

  const snapshot = (c: any): string[] => {
    const { values: numbers, error } = snapshotValues(c);
    if (error) return [`No value at the snapshot: ${esc(error)}`];
    if (numbers.length) {
      return numbers.map(({ name, value }) => `${name ? `${esc(name)}: ` : ""}${esc(formatValue(value, c.value))}`);
    }
    const reads = Object.entries((c.reads ?? {}) as Record<string, { raw: string; contract: string }>);
    if (!reads.length) return [];
    if (reads.every(([, r]) => rawKind(r.raw) === "flag") && new Set(reads.map(([, r]) => r.raw)).size === 1) {
      return [reads.length > 1 ? `All ${reads[0][1].raw} (${reads.length} flags)` : reads[0][1].raw];
    }
    return reads.map(([name, r]) => {
      const value = rawKind(r.raw) === "address" ? addressHtml(r.raw, chainOf(r.contract)) : esc(r.raw);
      return reads.length > 1 ? `${esc(name)}: ${value}` : value;
    });
  };

  const sources = (c: any): CheckView["sources"] => {
    const out: CheckView["sources"] = [];
    for (const r of Object.values((c.reads ?? {}) as Record<string, any>)) {
      const name = String(r.getter).replace(/\)\(.*$/, ")");
      const text = r.index !== undefined ? `${name}[${r.index}]` : name;
      // The same getter on several contracts reads as one line with a count.
      const same = out.find((s) => s.text === text);
      if (same) {
        same.count++;
        if (same.party?.label !== party(r.contract).label) same.party = undefined;
      } else out.push({ text, party: party(r.contract), count: 1 });
    }
    return out;
  };

  const view = {
    timelocks: (raw.timelocks ?? []).map(
      (t: any): TimelockView => ({
        ...shared(t),
        anchor: t.node,
        party: party(t.node),
        delay: formatSeconds(t.delay),
        events: [t.queue_event, ...(t.events ?? [])],
      }),
    ),
    safes: (raw.safes ?? []).map(
      (s: any): SafeView => ({
        ...shared(s),
        anchor: s.node,
        party: party(s.node),
        signers: `${s.threshold}/${s.owners}`,
        powers: md(s.powers)!,
        activity: `${s.activity.executed} transaction${s.activity.executed === 1 ? "" : "s"} in ${s.activity.days} days`,
      }),
    ),
    events: (raw.events ?? []).map(
      (e: any): EventView => ({
        ...shared(e),
        id: e.id,
        label: e.label,
        party: party(e.node),
        event: e.event,
        when: md(e.when),
        meaning: e.meaning,
      }),
    ),
    checks: checks.map(
      (c: any): CheckView => ({
        ...shared(c),
        id: c.id,
        label: c.label,
        period: PERIOD_LABEL[c.period] ?? c.period,
        meaning: c.meaning,
        sources: sources(c),
        offchain: c.offchain,
        snapshot: snapshot(c),
        levels: c.levels.map(
          (l: any): LevelView => ({
            condition: conditionText(l, c.value),
            meaning: l.meaning ?? c.meaning,
            severity: l.severity,
            basis: l.basis,
            basisNote: md(l.basis_note),
          }),
        ),
        independentOf: (c.independent_of ?? []).map(party),
        blindTo: md(c.blind_to),
        see: c.see ? checkLabel(c.see) : undefined,
        revertsWhen: md(c.reverts_when),
      }),
    ),
  };

  const unwatched: UnwatchedView[] = (raw.unwatched ?? []).map((u: any) => ({
    from: party(u.from),
    to: party(u.to),
    role: graph?.edges.find((e) => e.from === u.from && e.to === u.to)?.label,
    reason: md(u.reason)!,
  }));

  const all: Shared[] = [...view.timelocks, ...view.safes, ...view.events, ...view.checks];
  const count = (list: Shared[]) => ({ live: list.filter((i) => i.status === "live").length, total: list.length });
  const asOf = raw.as_of.date instanceof Date ? raw.as_of.date : new Date(String(raw.as_of.date));
  return {
    slug,
    title: raw.title,
    asOfDate: asOf.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
    blocks: raw.as_of.blocks.map((b: any) => ({ chain: b.chain, number: b.number, url: blockUrl(b.chain, b.number) })),
    summary: md(raw.summary)!,
    monitorId: raw.monitor?.id,
    ...view,
    unwatched,
    counts: {
      timelocks: count(view.timelocks),
      safes: count(view.safes),
      events: count(view.events),
      checks: count(view.checks),
    },
    notMonitored: all.filter((i) => i.status === "not-monitored").length + unwatched.length,
    planned: all.filter((i) => i.status === "planned").length,
  };
}
