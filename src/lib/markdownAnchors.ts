/**
 * Heading anchors and report-to-report links shared by the report renderer.
 * Kept free of imports so tests can load it directly.
 */

// Ids the report page already uses; a heading that slugs to one gets a suffix.
const RESERVED_IDS = new Set(["score-details", "chart-tooltip", "theme-toggle"]);

/** GitHub-style heading slug, so in-report links like #key-risks resolve on the site. */
export function headingId(text: string): string {
  const id = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .replace(/ /g, "-");
  return RESERVED_IDS.has(id) ? `${id}-section` : id;
}

/**
 * Unique ids for every heading in a markdown file, in file order, numbered the
 * way GitHub does it (governance, governance-1, ...). Returns a queue per base
 * slug so the renderer can hand them out as it meets each heading.
 */
export function assignHeadingIds(markdown: string): Map<string, string[]> {
  const queues = new Map<string, string[]>();
  const used = new Map<string, number>();
  let fence: string | null = null;
  for (const line of markdown.split("\n")) {
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/)?.[1];
    if (marker) {
      if (!fence) fence = marker[0];
      else if (marker[0] === fence) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = line.match(/^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/);
    if (!heading) continue;
    const base = headingId(heading[1]);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    queues.set(base, [...(queues.get(base) ?? []), id]);
  }
  return queues;
}

/**
 * A relative link to a sibling report (`./flex.md#audits`, `flex.md`) works on
 * GitHub but not on the site; point it at the report page instead. Other links
 * are returned unchanged.
 */
export function rewriteReportLink(href: string): string {
  const match = href.match(/^(?:\.\/)?([a-z0-9][a-z0-9-]*)\.md(#[^\s]*)?$/i);
  if (!match) return href;
  return `/report/${match[1].toLowerCase()}/${match[2] ?? ""}`;
}
