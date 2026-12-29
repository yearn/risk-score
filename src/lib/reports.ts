import fs from "node:fs";
import path from "node:path";
import { parseReport, type ReportData } from "./parseReport";

const REPORTS_DIR = path.resolve("reports/report");

// Each report is read and rendered once per build, not once per page that asks
// for it. Off in `astro dev`, where the markdown changes under a long-lived module.
const reportCache = new Map<string, ReportData>();

export function getReportBySlug(slug: string): ReportData | undefined {
  const cached = reportCache.get(slug);
  if (cached) return cached;
  const file = path.join(REPORTS_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return undefined;
  const report = parseReport(slug, fs.readFileSync(file, "utf-8"));
  if (!import.meta.env.DEV) reportCache.set(slug, report);
  return report;
}

export function getAllReports(): ReportData[] {
  return getAllSlugs()
    .map((slug) => getReportBySlug(slug)!)
    .sort((a, b) => {
      // Not Rated (null score) reports sort to the end.
      if (a.finalScore == null && b.finalScore == null) return 0;
      if (a.finalScore == null) return 1;
      if (b.finalScore == null) return -1;
      return a.finalScore - b.finalScore;
    });
}

/**
 * Reports shown in the site's listings: the /reports/ index and the homepage
 * highlights. Reports marked "**Visibility:** Hidden" in their header are
 * dropped here only — their page, OG image, graph and bridge rows still build,
 * so a direct link keeps working and nothing else on the site degrades.
 */
export function getListedReports(): ReportData[] {
  return getAllReports().filter((r) => !r.hidden);
}

export function getAllSlugs(): string[] {
  return fs
    .readdirSync(REPORTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(".md", ""));
}
