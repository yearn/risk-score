# Protocol Risk Assessment: [Protocol Name]

- **Assessment Date:** [Month Day, Year]
- **Token:** [Token Name]
- **Chain:** [Chain Name]
- **Token Address:** [`[Token Address]`]([Token Explorer Link])
- **Final Score: X.XX/5.0**
<!-- Snapshot (optional): "- **Snapshot:** [Month Day, Year]", the date of the onchain reads. Date only: block numbers and hashes go in the PR description. -->
<!-- Status: omit this line entirely for normal/active reports. See the Status comment below. -->
<!-- Visibility: omit this line entirely for listed reports. See the Visibility comment below. -->

<!--
Assessment Date:
  Use the full English month name and four-digit year, e.g. "March 4, 2026".
  Keep the ORIGINAL date. On reassessment, append only the single latest date:
      - **Assessment Date:** March 20, 2026 (Updated: July 31, 2026)
  Do not overwrite the original, stack dates, or add prose like "rechecked".
  The website shows the earliest date as "Original" and the latest as "Latest";
  reassessment-scan compares the latest date against its 60-day threshold.
  Eligibility: yearn-*.md reports are scheduled automatically. Add an external
  report's slug to reports/reassessment.json when Yearn uses it or has approved
  an unfunded integration; remove it when no qualifying use remains.

Visibility (optional): "- **Visibility:** Hidden" unlists a report from the
  /reports/ index, homepage highlights and report count. Its page, OG image,
  graph page and bridge rows still build. Remove the line to list it again.

Status (optional, exceptions only): "- **Status:** <TAG>"
  - GATED  — score capped by a critical gate. Keep the numeric Final Score.
  - HACKED — confirmed exploit, unbacked mint or realized loss.
  - DEAD   — deprecated, wound down, or discretionary-only redemption.
  HACKED and DEAD are terminal: set "- **Final Score: N/A**" and Final Risk Tier
  "Not Rated". Keep the gate/override derivation in Risk Score Assessment.
-->

<!--
Writing rules. A reviewer will flag violations.

  - Scope: state the assessed subject and Yearn's intended use in the first
    paragraph. Leave out facts that do not affect a score, a key risk, or
    monitoring for that use.
  - Prompts: the bullets under each heading guide research. Answer only the
    ones that matter for this asset; do not answer every bullet. Omit sections
    marked optional when they do not apply instead of writing "N/A". Never copy
    template comments or tags such as `[If Applicable]` into a report: the site
    renders headings as written.
  - One home per fact: give each finding one detailed section and link to it
    elsewhere instead of restating it. Risk Summary bullets are one line each.
  - Current state only: no dated snapshot sections, baselines, or "previously X,
    now Y" narration. History goes in Assessment History and the PR.
  - Numbers: round to 3 significant figures (17.4M USDC, 73.9%). Give exact
    values only when the exact value is the point (thresholds, delays, caps,
    role parameters). Prices, pegs and exchange rates near 1 keep enough
    decimals to show the deviation ($0.9985, 1.004). Link the source for any
    figure used in a score.
  - Scoring: do not copy rubric tables, scoring guidelines, modifiers or the
    tier table from reports/README.md. Write the scores and justifications only.
  - Addresses: do not add a Contract Addresses section. The dependency graph
    (reports/graph/<slug>.yaml, shown on the site at /graph/<slug>/ and linked
    from the report header) is the address list. Link a contract inline only
    where the text discusses it, with a named link such as
    [Governance Safe (3/5)](URL) or [Vault](URL). Show a
    truncated `0x1234…abcd` only for an unnamed EOA or to tell apart contracts
    that share a name.
  - Fund flows: step-by-step deposit, redemption, harvest or rebalance
    sequences go in reports/flows/<slug>.yaml (shown at /flows/<slug>/), not
    in the report. Link a route card where the text needs it.
  - Monitoring: getters, snapshot values, alert limits and frequencies go in
    reports/monitoring/<slug>.yaml (shown at /report/<slug>/monitoring/), not
    in the report. Link an entry where the text needs it.
  - Length: target under 300 lines. If a report needs more, say why in the PR.
    Snapshot blocks, exact figures and investigation notes go in the PR
    description (see .github/pull_request_template.md).
-->

## Overview + Links

Identify the assessed asset or protocol, relevant deployment, and intended use.
Explain how it works and where any yield comes from when relevant to the risk.
This section is shown at the top of the website report: 120 words or fewer.

**Links:** [Docs](URL) · [App](URL) · [DefiLlama](URL)

<!-- One line only. Audit, bug bounty and repository links belong in Audits. -->

## Audits and Due Diligence Disclosures

- List audits with firm, date and report link; note unresolved findings.
  Link the protocol's GitHub repository and security page here.
- How complex is the onchain contract surface?

### Bug Bounty

<!-- Optional. If no program exists, omit this heading and add one line under
Audits: "No bug bounty found (checked Immunefi, Cantina, HackerOne, Sherlock,
Code4rena, bugbounty.fyi and the protocol's security page)." -->

- Program link, platform and maximum payout. Search [bugbounty.fyi](https://bugbounty.fyi/) for self-hosted programs (e.g. `https://bugbounty.fyi/programs/<protocol>`) before reporting that none exists.
- Whether the protocol has adopted [SEAL Safe Harbor](https://safeharbor.securityalliance.org/).

## Historical Track Record

- Time in production, incidents and how they were handled. Measure the
  assessed protocol's code, not one vault or market built from it, and not an
  underlying protocol (that belongs in Dependencies). When a sibling report
  covers the same protocol code, link its track record and give this
  deployment's own age and TVL in one line.
- Scale of the assessed subject and the measure used in the score. For
  collateral, use the asset's own history.
- Depositor concentration and past peg deviations, when material.

## Funds Management

- Where are funds delegated, and how will changes be detected?

### Accessibility

<!-- Optional. Redemptions, queues and cooldowns belong in Liquidity Risk. -->

- Who can deposit or mint, whether it is atomic, and any fees, caps or allowlists.

### Token Mint Authority

<!-- Optional. -->

Describe in two to four lines how minting works, whether it requires backing in
the same transaction, and any rate limits or supply caps. List each address that
can mint as a row in the [Critical Permission Paths](#critical-permission-paths-and-weakest-link)
table; do not keep a separate minter table. Follow the
[onchain enumeration procedure](../.agents/skills/verifying-onchain-data/SKILL.md#permission-and-mint-authority-enumeration-workflow).
Omit this section when the token has no privileged mint path.

### Collateralization

- Is it collateralized onchain? Collateral quality and accepted assets?
- Over-collateralization and maintenance ratios; onchain liquidations and peg mechanisms.
- If an EOA, multisig or custodian controls funds, are its possible actions disclosed?
- What are reserves used for, and who curates risk parameters?

### Provability

- How can reserves be proven where the docs claim they are? State a
  reconciliation you verified (supply against debt, escrow against bridged
  supply) in one sentence; its formula goes in the monitoring file as a check.
- Is the exchange rate or yield computed onchain, or set by a privileged role?
- For offchain collateral: reporting frequency and third-party verification (Chainlink PoR, Merkle proofs, attestations).

## Liquidity Risk

Everything about getting money out lives here, in up to three one-line bullets:

- **Normal exit:** [redemption path, time and cost]
- **Under stress:** [queues, cooldowns, gates or pauses that could delay or block exits]
- **Other way out:** [DEX or secondary market, and the discount it may take]

When the report has a flows file, link each exit to its route card
(`../flows/<slug>.yaml#<flow>-<route>`, e.g. `#redeem-queue`) instead of
listing the steps.
Date and link any figures used in the score, and distinguish executable depth
from pool TVL, or removable LP liquidity. If executable depth is unverified, say
so; the rubric scores unverified depth conservatively.

Do not size positions or caps here. Liquidity limits and caps depend on each
integrator's risk appetite and on current onchain liquidity, so define them per
integration and monitor them continuously. Include swap or stress simulations
only when explicitly requested.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

This section is the governance analysis; there is no separate Governance
section. Open with the weakest link, then two to four lines on upgradeability,
ownership, the effective timelock, and whether governance can pause, freeze or
seize funds. The table follows for readers who want the breakdown.

**Weakest credible path to material loss:** [In one or two plain sentences:
who can cause the worst loss, by what direct or indirect action, and how much
of the deposited assets is at risk. Explain why its effective approval
threshold, timelock, and code-enforced limits make it the least protected
material path, with links to source and onchain evidence. Name comparably weak
paths if needed. If the inventory is incomplete, mark the missing contracts or
role history `TODO`; do not claim that no weaker path exists.]

[Two to four lines of governance summary.]

<!--
A **material loss** is a loss of the collateral or main asset that users
deposited. Inventory every permissioned role on contracts that hold, account
for, or can move those deposits, including token, vault, strategy, custody,
redemption, oracle, bridge, proxy, access manager, and critical dependencies.
For each capability that can cause a material loss, trace both direct callers
and indirect controllers who can grant the role, change its constraints, or
upgrade the implementation. Verify effective multisig thresholds and delays
onchain with the
[onchain verification procedure](../.agents/skills/verifying-onchain-data/SKILL.md#permission-and-mint-authority-enumeration-workflow).

For a Safe, record only its threshold and owner count (e.g. 3/5). Signer
identities are not needed: do not research or list who the signers are.

List powers held in an underlying protocol (its admin, Safe or oracle) in the
table, marked as dependency paths, e.g. "Flex Safe (3/5), dependency". They are
scored under External Dependencies, not Governance, unless the assessed
protocol's own team controls them. The Total centralization gate still applies
when such a path is held by an EOA or fewer than 3 signers and can take a
material share of deposits.

Describe each power in plain English (Upgrade vault, Withdraw collateral). Add
the function name in code only when it matters. List only material loss paths;
the table must fit the site's 960px column without wide cells.

End the "Limits & delay" cell of every row that has no delay with how it is
watched: "(monitored)" linked to its entry in the monitoring file
(`../monitoring/<slug>.yaml#<id>`), or "(not monitored)". When the entry is
planned but does not run yet, write "(not monitored yet; check planned)" with
"check planned" as the link. A row behind a timelock needs no mark: the
timelock's entry covers it.

An EOA or low-threshold Safe that can move funds, mint unbacked tokens, change
an oracle, set loss-causing parameters (slippage tolerance, swap or recipient
allowlists, fees, strategy approvals), or acquire those powers must be called
out here and in Key Risks. Custody wallets holding deposits count as holders.
An MPC wallet counts as a multisig only under the
[MPC wallet rule](README.md#mpc-wallet-rule); when it does, put the rule's
full validation notice here, once. In Key Risks add a one-line bullet that
states the validation status and links here, e.g. "**Critical: unvalidated MPC
quorum.** [Wallet] is treated as 3/5 [Provider] MPC but this can't be confirmed
onchain; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link)."
(or "validated [date]").

Emergency roles may sit behind a lower threshold than admin roles, for example
a 2/7 Safe or an EOA that can pause, shut down, or pull funds back into the
vault or protocol itself. That is expected so they can act fast. If the role
cannot upgrade contracts, grant roles, send funds to an arbitrary address, or
set loss-causing parameters, it cannot cause a material loss: keep it out of
the table and summarize it in the one line below it. It does not set the
weakest link, the governance score, or the critical gate. Verify those limits
in code; an "emergency" role that can do any of them is a material path.
-->

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| [e.g. Upgrade vault] | [[Governance Safe (3/5)](URL) via [Timelock](URL)] | [48h timelock] | [all deposits] |
| [e.g. Mint unbacked tokens] | [[Minter](URL)] | [rate limit, cap, or "None (monitored)"] | [unbacked supply possible] |

**Emergency roles:** [One line: holder, threshold and what it can do, e.g.
"[Guardian (2/7)](URL) can pause deposits and withdrawals; it cannot
upgrade or move funds." Say what each pause blocks: new deposits, exits, or
liquidations. Omit when there are none.]

### Programmability

- How much is handled by contracts versus manual or offchain operators (keepers, relayers, backends)?
- If vault-based, is PPS computed onchain?

### External Dependencies

- Which external protocols does it depend on, and would their failure break core functionality?
- Identify any material oracle dependency and its controls or failure modes,
  such as a replaceable feed, staleness checks, or fallback pricing. For
  Chainlink, lead with the published market-risk tier when available and link
  the page for the exact feed and chain.
- Cross-chain or centralized infrastructure dependencies, and fallbacks.

## Operational Risk

One short paragraph: team transparency and track record, documentation
quality, legal structure, and incident response.

## Monitoring

What is watched lives in the monitoring file, `reports/monitoring/<slug>.yaml`
([monitoring skill](../.agents/skills/generating-monitoring-files/SKILL.md)),
which the site shows as the report's Monitoring tab. It holds every getter,
snapshot value, alert limit and frequency. This section only tells a reader
whether the asset is watched, in three lines:

[One sentence linking the file, written as `../monitoring/<slug>.yaml`, e.g.
"What is watched, and the limits that raise an alert, are in the monitoring
file."]

- **Covered:** [In plain words: the timelock queue, the Safes whose pending
  transactions are watched, and the checks on backing, price and exit
  liquidity.]
- **Not covered:** [Each zero-delay power or exit condition that nothing
  watches, and why. Say so when an entry is planned but does not run yet.
  Write "Nothing material." when there is none.]

The file is built from
[Critical Permission Paths](#critical-permission-paths-and-weakest-link) and
stays lean. Each entry must catch a way depositors can lose funds or be
blocked from exiting, or track the asset's health:

- **Timelock monitoring:** one entry per timelock. It covers everything behind
  that timelock: no entries for upgrades, parameters or roles that only the
  timelock controls.
- **Safe monitoring:** one entry per Safe that can cause a material loss or
  block exits without a delay.
- **Zero-delay powers:** a check on the getter the action changes (an oracle
  address, a pause flag, a supply), or an event where no getter shows it.
- **Health:** a few checks on backing, share price or NAV, and exit liquidity
  (peg, pool depth), each reconciliation from Provability among them. Leave
  out dependency internals such as oracle owners, gauges or strategy balances
  unless they meet one of the rules above.

Do not repeat getters, limits or frequencies here. Rows that matter only to
one integration, such as a lending market against the asset, go with that
integration's appendix. If the protocol has a live monitoring page on the
site, link it, e.g.
`Live alerts: [Cap monitoring](https://curation.yearn.fi/monitoring/cap/)`.
The page exists when this report's slug is a value in `SLUG_TO_REPORT` in
`src/data/monitoring.ts`; the URL uses that entry's key (`/monitoring/maker/`
for `sky-usds`), not the `FALLBACK_PROTOCOLS` id.

## Appendix: Contract Architecture

<!-- Optional. -->

Use a short diagram here when it explains a material control path that needs
more context than the companion dependency graph provides. Deposit, redemption
and other fund-movement sequences go in the flows file instead.

---

## Risk Summary

<!-- Key Risks come first: the homepage card shows the start of this section. -->

### Key Risks

- **Critical: [Short label].** [One line on the impact on depositors, e.g. "A
  single EOA can upgrade the vault with no timelock, exposing all deposits."]
- **[Short label].** [One line.] Up to 5 bullets, most severe first. Use the
  **Critical:** prefix only for a risk that could lead to loss of funds or
  protocol failure.

### Key Strengths

- **[Short label].** [One line on what it means for depositors.] Up to 5 bullets.

---

<!--
  Score with the rubric in reports/README.md#scoring-rubric. Do not copy its
  tables, guidelines, modifiers or tier table into the report. Keep the
  headings below: the website parses them. Keep this comment above the
  heading: anything between the heading and the first ### renders on the site.
-->

## Risk Score Assessment

### Critical Risk Gates

All gates pass.

<!--
  Gate definitions: reports/README.md#critical-risk-gates. When every gate
  passes outright, keep the single line above. Otherwise replace it with one
  bullet per gate that fails or passes only pending an unverified fact (an MPC
  quorum awaiting validation, reserves partly offchain with attestation only,
  audits that miss the deployed version):
  - **Total centralization:** Fail. [Holder] can [action] with no delay.
  - **Unverifiable reserves:** Pass, pending [attestation]. [What would flip it.]
  No checkboxes and no "conditional" or "borderline" verdicts. A failed gate
  sets Status: GATED.
-->

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: X/5** - Audits X, Historical X. [One or two sentences of justification.]

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: X/5** - Governance X, Programmability X, Dependencies X. [Justification, naming the weakest path.]

#### Category 3: Funds Management (Weight: 30%)

**Score: X/5** - Collateralization X, Provability X. [Justification.]

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: X/5** - [Justification.]

#### Category 5: Operational Risk (Weight: 5%)

**Score: X/5** - [Justification.]

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | X | 20% | X |
| Centralization & Control | X | 30% | X |
| Funds Management | X | 30% | X |
| Liquidity Risk | X | 15% | X |
| Operational Risk | X | 5% | X |
| **Final Score** | | | **X.XX/5.0** |

<!--
  Modifiers go in the table as a signed row above Final Score, with the Score
  and Weight cells empty, e.g. "| Live >2y, no incidents | | | -0.50 |". Omit
  the row when no modifier applies. Never describe modifiers only in prose
  below the table: tests/report-scores.test.mjs checks the header against the
  table and does not count them. Delete this comment.
-->

### Risk Tier

**Final Risk Tier: [TIER]**

---

## Assessment History

<!--
  If history is absent, seed the original assessment before adding the update.
  One row per PR, oldest first. Add a row for each reassessment PR. If you
  correct the report within the same PR, update that PR's row in place — do
  not append a new row. The website renders this table at the bottom of the
  report so score changes are traceable over time. Keep the date format
  consistent with the header "Assessment Date". Score is the Final Score at that
  point in time (or the status tag, e.g. HACKED, for Not Rated reports).

  Use exactly three columns: | Date | Score | Notes |. The Date cell is a
  hyperlink to the PR (e.g. `[July 13, 2026](https://github.com/.../pull/313)`).
  Do not add a separate PR column.

  Keep Notes to at most three short sentences: the main changed facts, then
  the category score changes (e.g. `Liquidity 2.5 → 3.0; Governance held`).
  Put supporting detail, addresses, and evidence in the report body and the PR
  description, not in this table.
-->

| Date | Score | Notes |
| --- | --- | --- |
| [Month Day, Year] | [X.XX] | Initial assessment |
