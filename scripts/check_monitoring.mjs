#!/usr/bin/env node
/**
 * Lints the monitoring files in reports/monitoring/ against schema version 1
 * (src/lib/monitoringSchema.mjs, which the site loader also uses).
 *
 * Errors break the build: schema violations, ids that don't resolve against
 * the graph or the file, `covers` edges the graph does not have, a read
 * through a contract the check must be independent of, YAML anchors.
 * Reports that link into a monitoring file
 * (`../monitoring/<slug>.yaml#<anchor>`) must name a file and an anchor that
 * exist; those are errors too.
 * Warnings (errors with --strict): a monitoring file older than its report's
 * latest assessment date, unused nodes, reads an expression leaves out.
 *
 * Usage:  node scripts/check_monitoring.mjs [--strict]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { marked } from "marked";
import { KNOWN_CHAINS } from "./check_graphs.mjs";
import { reportLatestTime } from "./check_flows.mjs";
import { monitoringAnchors, monitoringStatuses, validateMonitoringFile } from "../src/lib/monitoringSchema.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const MONITORING_HREF = /^\.\.\/monitoring\/([a-z0-9][a-z0-9-]*)\.ya?ml(?:#(.+))?$/i;

/**
 * Issues for report links into monitoring files: links that don't resolve
 * (errors), and a "monitored" or "not monitored" mark whose entry has another
 * status (warning). Links come from the markdown parser the site uses, so
 * titled and reference-style links are checked and examples inside code are
 * not.
 */
export function checkReportMonitoringLinks(reportContent, docsBySlug) {
  const issues = [];
  const links = [];
  marked.walkTokens(marked.lexer(reportContent), (t) => {
    if (t.type === "link" && typeof t.href === "string") links.push({ href: t.href, text: String(t.text ?? "") });
  });
  for (const { href, text } of links) {
    const m = href.match(MONITORING_HREF);
    if (!m) continue;
    const [, slug, anchor] = m;
    const doc = docsBySlug.get(slug.toLowerCase());
    if (!doc) issues.push({ level: "error", message: `links to a missing monitoring file: ${href}` });
    else if (anchor && !monitoringAnchors(doc).has(anchor)) {
      issues.push({ level: "error", message: `links to a missing monitoring anchor: ${href}` });
    } else if (anchor) {
      // The template's two marks state a status, so they must match the entry.
      const mark = text.trim().toLowerCase();
      const status = monitoringStatuses(doc).get(anchor);
      const wanted = mark === "monitored" ? "live" : mark === "not monitored" ? "not-monitored" : undefined;
      if (wanted && status && status !== wanted) {
        issues.push({ level: "warning", message: `marks ${href} as "${mark}" but its entry is ${status}` });
      }
    }
  }
  return issues;
}

/** Validate every monitoring file under `root`; returns per-file issues. */
export function checkMonitoringCorpus(root = ROOT) {
  const dir = path.join(root, "reports", "monitoring");
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith(".yaml") || f.endsWith(".yml")).sort()
    : [];
  const results = [];
  const docsBySlug = new Map();
  for (const f of files) {
    const slug = f.replace(/\.ya?ml$/, "");
    const source = fs.readFileSync(path.join(dir, f), "utf-8");
    let parsed;
    try {
      parsed = yaml.load(source);
    } catch (e) {
      results.push({ slug, issues: [{ level: "error", message: `YAML does not parse: ${e.message}` }] });
      continue;
    }
    const reportFile = path.join(root, "reports", "report", `${slug}.md`);
    const graphFile = path.join(root, "reports", "graph", `${slug}.yaml`);
    const report = fs.existsSync(reportFile) ? fs.readFileSync(reportFile, "utf-8") : undefined;
    const graph = fs.existsSync(graphFile) ? yaml.load(fs.readFileSync(graphFile, "utf-8")) : undefined;
    const issues = validateMonitoringFile(parsed, {
      slug,
      source,
      graph,
      hasReport: report !== undefined,
      reportLatest: report ? reportLatestTime(report) : undefined,
      knownChains: KNOWN_CHAINS,
    });
    results.push({ slug, issues });
    docsBySlug.set(slug, parsed);
  }
  const reportDir = path.join(root, "reports", "report");
  for (const f of fs.existsSync(reportDir) ? fs.readdirSync(reportDir).filter((n) => n.endsWith(".md")).sort() : []) {
    const issues = checkReportMonitoringLinks(fs.readFileSync(path.join(reportDir, f), "utf-8"), docsBySlug);
    if (issues.length) results.push({ slug: `report/${f}`, issues });
  }
  return results;
}

function main() {
  const strict = process.argv.includes("--strict");
  const results = checkMonitoringCorpus();
  let errors = 0;
  let warns = 0;
  for (const { slug, issues } of results) {
    for (const i of [...issues].sort((a, b) => (a.level === b.level ? 0 : a.level === "error" ? -1 : 1))) {
      console.log(`[check-monitoring] ${i.level === "error" ? "ERROR" : "warn "} ${slug}: ${i.message}`);
      if (i.level === "error") errors++;
      else warns++;
    }
  }
  const fileCount = results.filter((r) => !r.slug.startsWith("report/")).length;
  console.log(`[check-monitoring] ${fileCount} monitoring file(s) checked — ${errors} error(s), ${warns} warning(s)`);
  if (errors > 0) process.exit(1);
  if (strict && warns > 0) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
