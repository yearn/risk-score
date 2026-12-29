import assert from "node:assert/strict";
import { test } from "node:test";
import { assignHeadingIds, headingId, rewriteReportLink } from "../src/lib/markdownAnchors.ts";

test("sibling report links point at report pages", () => {
  assert.equal(rewriteReportLink("./flex.md"), "/report/flex/");
  assert.equal(rewriteReportLink("flex.md"), "/report/flex/");
  assert.equal(
    rewriteReportLink("./flex.md#historical-track-record"),
    "/report/flex/#historical-track-record",
  );
});

test("links between flow files and reports point at site pages", () => {
  assert.equal(rewriteReportLink("../report/fx-fxusd.md#liquidity-risk"), "/report/fx-fxusd/#liquidity-risk");
  assert.equal(rewriteReportLink("../flows/fx-fxusd.yaml#redeem"), "/flows/fx-fxusd/#redeem");
  assert.equal(rewriteReportLink("../flows/fx-fxusd.yaml"), "/flows/fx-fxusd/");
  assert.equal(rewriteReportLink("../monitoring/fx-fxusd.yaml#pool-oracles"), "/report/fx-fxusd/monitoring/#pool-oracles");
  assert.equal(rewriteReportLink("../monitoring/fx-fxusd.yaml"), "/report/fx-fxusd/monitoring/");
});

test("other links are left alone", () => {
  for (const href of [
    "https://github.com/yearn/risk-score/blob/master/reports/report/flex.md",
    "#key-risks",
    "../README.md#scoring-rubric",
    "./graph/flex.yaml",
  ]) {
    assert.equal(rewriteReportLink(href), href);
  }
});

test("duplicate headings are numbered in file order, like GitHub", () => {
  const ids = assignHeadingIds(
    [
      "## Contract Addresses",
      "### Governance",
      "```",
      "### Governance",
      "```",
      "## Centralization & Control Risks",
      "### Governance",
      "### Bug Bounty `[If Applicable]`",
    ].join("\n"),
  );
  assert.deepEqual(ids.get("governance"), ["governance", "governance-1"]);
  assert.deepEqual(ids.get("centralization--control-risks"), ["centralization--control-risks"]);
  assert.deepEqual(ids.get("bug-bounty-if-applicable"), ["bug-bounty-if-applicable"]);
});

test("headings that slug to an existing page id get a suffix", () => {
  assert.equal(headingId("Score Details"), "score-details-section");
});
