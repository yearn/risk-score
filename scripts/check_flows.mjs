#!/usr/bin/env node
/**
 * Lints the fund-flow files in reports/flows/ against schema version 1
 * (src/lib/flowSchema.mjs, which the site loader also uses).
 *
 * Errors break the build: schema violations, ids that don't resolve against
 * the graph or the file, inconsistent route headers, YAML anchors.
 * Warnings (errors with --strict): a flows file older than its report's latest
 * assessment date, unused entries, leftover `todo`s.
 *
 * Usage:  node scripts/check_flows.mjs [--strict]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { KNOWN_CHAINS } from "./check_graphs.mjs";
import { validateFlowFile } from "../src/lib/flowSchema.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FLOWS_DIR = path.join(ROOT, "reports", "flows");
const REPORT_DIR = path.join(ROOT, "reports", "report");
const GRAPH_DIR = path.join(ROOT, "reports", "graph");

// "December 21, 2026", "Dec 5, 2026": the date style reports use.
const HUMAN_DATE = /[A-Z][a-z]+\.?\s+\d{1,2},?\s+\d{4}/g;

/** Latest date in a report's "Assessment Date" line, as epoch ms (NaN if none). */
export function reportLatestTime(reportContent) {
  const raw = reportContent.match(/\*\*Assessment Date:\*\*\s*(.+)/)?.[1] ?? "";
  // Date.parse reads "July 27, 2026" as local midnight, while as_of dates
  // (ISO) are UTC midnight; compare calendar days, both at UTC midnight.
  const utcDay = (s) => {
    const d = new Date(Date.parse(s));
    return Number.isNaN(d.getTime()) ? NaN : Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  };
  const times = (raw.match(HUMAN_DATE) ?? []).map(utcDay).filter((t) => !Number.isNaN(t));
  return times.length ? Math.max(...times) : NaN;
}

/** Validate every flow file under `root`; returns per-file issues. */
export function checkFlowCorpus(root = ROOT) {
  const flowsDir = path.join(root, "reports", "flows");
  const files = fs.existsSync(flowsDir)
    ? fs.readdirSync(flowsDir).filter((f) => f.endsWith(".yaml") || f.endsWith(".yml")).sort()
    : [];
  const results = [];
  for (const f of files) {
    const slug = f.replace(/\.ya?ml$/, "");
    const source = fs.readFileSync(path.join(flowsDir, f), "utf-8");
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
    const issues = validateFlowFile(parsed, {
      slug,
      source,
      graph,
      hasReport: report !== undefined,
      reportLatest: report ? reportLatestTime(report) : undefined,
      knownChains: KNOWN_CHAINS,
    });
    results.push({ slug, issues });
  }
  return results;
}

function main() {
  const strict = process.argv.includes("--strict");
  const results = checkFlowCorpus();
  let errors = 0;
  let warns = 0;
  for (const { slug, issues } of results) {
    for (const i of [...issues].sort((a, b) => (a.level === b.level ? 0 : a.level === "error" ? -1 : 1))) {
      console.log(`[check-flows] ${i.level === "error" ? "ERROR" : "warn "} ${slug}: ${i.message}`);
      if (i.level === "error") errors++;
      else warns++;
    }
  }
  console.log(`[check-flows] ${results.length} flow file(s) checked — ${errors} error(s), ${warns} warning(s)`);
  if (errors > 0) process.exit(1);
  if (strict && warns > 0) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}

export { FLOWS_DIR, REPORT_DIR, GRAPH_DIR };
