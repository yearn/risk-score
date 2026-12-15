import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPORTS_DIR = join(ROOT, "reports", "report");

// Reports in a legacy format with no "| Category | Score | Weight | Weighted |"
// table. Do not add new entries: new and reassessed reports use the template table.
const LEGACY_NO_TABLE = new Set(["kerneldao-hgeth.md"]);

// Centralization is an average of three subscores and is often written rounded
// (3.83 for 3.833…). That moves the weighted sum by at most ~0.0015.
const SUBSCORE_ROUNDING = 0.002;

const num = (s) => parseFloat(String(s).replace(/[*\s]/g, "").replace(/[−–]/g, "-"));
const floor2 = (x) => Math.floor(Math.round(x * 1e6) / 1e4) / 100;
const clamp = (x) => Math.min(5, Math.max(1, x));

const CATEGORY_WEIGHTS = new Map([
  ["Audits & Historical", 20],
  ["Centralization & Control", 30],
  ["Funds Management", 30],
  ["Liquidity Risk", 15],
  ["Operational Risk", 5],
]);

/** Weighted category sum plus signed modifier rows from the score table. */
function scoreTable(content) {
  const table = content.match(
    /\| Category \| Score \| Weight \| Weighted \|[\s\S]*?(?=\n\n|\n[^|])/,
  );
  if (!table) return null;
  let base = 0;
  let modifiers = 0;
  const seen = new Set();
  for (const row of table[0].split("\n").slice(2)) {
    const cells = row.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 4) continue;
    const [label, score, weight, weighted] = cells;
    if (/final|subtotal|raw score|weighted score|category-weighted/i.test(label)) continue;
    const category = label.replace(/\*/g, "").trim().replace(/ Track Record$/, "");
    const expectedWeight = CATEGORY_WEIGHTS.get(category);
    if (expectedWeight !== undefined) {
      const decimalScore = score.replace(/\*/g, "").replace(/…$/, "");
      const numericScore = Number(decimalScore);
      assert.match(decimalScore, /^\d+(?:\.\d+)?$/, `Invalid score for ${category}`);
      assert.ok(numericScore >= 1 && numericScore <= 5, `Score outside 1–5 for ${category}`);
      assert.equal(weight.replace(/\*/g, ""), `${expectedWeight}%`, `Wrong weight for ${category}`);
      assert.ok(!seen.has(category), `Duplicate category: ${category}`);
      seen.add(category);
      base += numericScore * (expectedWeight / 100);
    } else if (score && weight.includes("%")) {
      assert.fail(`Unknown weighted category: ${category}`);
    } else if (!score && !weight && /^\**\s*[+\-−–]\s*\d/.test(weighted)) {
      modifiers += num(weighted.match(/[+\-−–]\s*[\d.]+/)[0]);
    }
  }
  return { base, modifiers, categories: seen.size };
}

/** Header values the template's round-down rule allows for a weighted total. */
function allowedRange(total) {
  return [floor2(clamp(total - SUBSCORE_ROUNDING)), floor2(clamp(total + SUBSCORE_ROUNDING))];
}

const reports = readdirSync(REPORTS_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort();

for (const file of reports) {
  test(`${file}: header Final Score matches the score table`, () => {
    const content = readFileSync(join(REPORTS_DIR, file), "utf8");
    const header = content.split(/\n## /)[0];
    if (/\*\*Final Score:\s*N\/?A/i.test(header)) return; // Not Rated

    const match = header.match(/\*\*Final Score:\s*([\d.]+)\/5\.0\*\*/);
    assert.ok(match, `${file}: header needs "**Final Score: X.XX/5.0**" or N/A`);
    const recorded = Number(match[1]);
    const status = header.match(/\*\*Status:\*\*\s*(.+)/)?.[1] ?? "";

    if (/\bGATED\b/.test(status)) {
      assert.equal(recorded, 5, `${file}: a GATED report records Final Score 5.00`);
      return;
    }

    const table = scoreTable(content);
    if (!table) {
      assert.ok(LEGACY_NO_TABLE.has(file), `${file}: missing the Final Score Calculation table`);
      return;
    }
    assert.equal(table.categories, 5, `${file}: score table needs the five weighted categories`);

    // Custom modifiers written as prose: "**Adjusted Final Score: 2.51 − 0.5 + 1.0 = 3.01**".
    const adjusted = content.match(/\*\*Adjusted Final Score:\s*([^*=]+)=\s*([\d.]+)\*\*/);
    if (adjusted) {
      const terms = [...adjusted[1].matchAll(/([+\-−–]?)\s*([\d.]+)/g)].map(
        ([, sign, n]) => (sign && sign !== "+" ? -1 : 1) * Number(n),
      );
      const [lo, hi] = allowedRange(table.base + table.modifiers);
      assert.ok(terms[0] >= lo && terms[0] <= hi, `${file}: adjusted subtotal ${terms[0]} ≠ table ${lo}`);
      const result = Number(adjusted[2]);
      assert.equal(floor2(clamp(terms.reduce((a, b) => a + b, 0))), result, `${file}: adjusted arithmetic`);
      assert.equal(recorded, result, `${file}: header ${recorded} ≠ adjusted final ${result}`);
      return;
    }

    const total = table.base + table.modifiers;
    const [lo, hi] = allowedRange(total);
    assert.ok(
      recorded >= lo && recorded <= hi,
      `${file}: header ${recorded} but weighted total ${total.toFixed(4)} records as ${floor2(clamp(total)).toFixed(2)} (two decimals, rounded down)`,
    );
  });
}

test("round-down rule: 3.425 records as 3.42, not 3.43", () => {
  const [lo, hi] = allowedRange(3.425);
  assert.ok(3.42 >= lo && 3.42 <= hi);
  assert.ok(!(3.43 >= lo && 3.43 <= hi));
});

test("a report cannot substitute its own category weights", () => {
  const table = [
    "| Category | Score | Weight | Weighted |",
    "|----------|-------|--------|----------|",
    "| Liquidity Risk | 3.0 | 30% | 0.90 |",
    "",
    "",
  ].join("\n");
  assert.throws(() => scoreTable(table), /Wrong weight for Liquidity Risk/);
});
