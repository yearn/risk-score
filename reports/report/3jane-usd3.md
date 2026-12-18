# Protocol Risk Assessment: 3Jane — USD3

- **Assessment Date:** March 4, 2026 (Updated: December 18, 2026)
- **Token:** USD3
- **Chain:** Ethereum
- **Token Address:** [`0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc`](https://etherscan.io/address/0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc)
- **Final Score: 5.00/5.0**
- **Snapshot:** December 17, 2026
- **Status:** GATED — score capped by the Total centralization gate: every draw of pool cash passes through single-key off-ramp accounts whose operator 3Jane has not named. The ungated weighted score is 4.03 (Elevated). No realized loss.

## Overview + Links

USD3 is the senior tranche of 3Jane, a credit protocol on Ethereum built on a Morpho Blue fork with Yearn V3 tokenized-strategy vaults. Depositors supply USDC. About 96% of the $111M pool is lent to an account 3Jane itself controls, which moves the cash off-chain to buy U.S. fintech receivables; those loans pay the yield. sUSD3, the junior tranche, takes losses first. Yearn's exposure is the matured PT-USD3 held by [yvUSD](./yearn-yvusd.md) and USD3 as Morpho collateral in markets the Yearn OG USDC vault has lent to ($0 supplied at the snapshot, per the Morpho API). Redemptions at NAV have been closed since November 22, 2026, and 3Jane plans weekly discount auctions from December 25.

**Links:** [Docs](https://docs.3jane.xyz/) · [App](https://app.3jane.xyz/) · [DefiLlama](https://defillama.com/protocol/3jane)

## Audits and Due Diligence Disclosures

Code: [moneymarket-contracts](https://github.com/3jane-protocol/moneymarket-contracts). Reports: [audits repository](https://github.com/3jane-protocol/audits), listed on the [Audits page](https://docs.3jane.xyz/resources/audits.md).

| Auditor | Date | Scope | Critical / High / Medium |
|---------|------|-------|--------------------------|
| [Veridise](https://github.com/3jane-protocol/audits/blob/main/veridise-audit.pdf) | Aug 2025 | Core money market, USD3/sUSD3 | 1 / 2 / 2 |
| [Sherlock](https://github.com/3jane-protocol/audits/blob/main/sherlock-audit.pdf) | Aug 2025 | Core money market, USD3/sUSD3 | 0 / 7 / 5 |
| [Electisec](https://github.com/3jane-protocol/audits/blob/main/electisec-audit.pdf) | Oct 2025 | Full money market, JANE token | 0 / 1 / 2 |
| [Sherlock contest](https://github.com/3jane-protocol/audits/blob/main/sherlock-2-audit.pdf) | Oct 2025 | Full money market, USD3/sUSD3 | 0 / 1 / 7 |
| [yAudit](https://github.com/3jane-protocol/audits/blob/main/yaudit-usd3-susd3-may-2026-audit.pdf) | May 2026 | USD3/sUSD3 update | 0 / 3 / 5 |
| [Guardian](https://github.com/3jane-protocol/audits/blob/main/guardian-lcc-august-2026-audit.pdf) | Aug 2026 | LCC vaults, USD3 ring-fence integration | 0 / 0 / 20 |
| [Guardian](https://github.com/3jane-protocol/audits/blob/main/guardian-lcc-leveraged-fund-helper-october-2026-audit.pdf) | Oct 2026 | LCC leveraged-funding helper | 0 / 0 / 0 |

- Every Critical and High finding is fixed. Two yAudit Mediums are acknowledged rather than fixed: deposits can capture premiums earned before entry, and stale borrower markdowns let redeemers exit at an inflated NAV. Guardian's August audit of the LCC and ring-fence code left 12 Mediums acknowledged and 2 declined.
- The EmergencyController is outside the listed scope of every audit above; 3Jane's May 2026 due-diligence document, which is not public, says it was added after the audit window.
- The redemption auction 3Jane plans to launch on December 25 ("SEAL") is not deployed, and 3Jane says its audits are still in progress ([December 17 update](https://www.3jane.xyz/reports/3jane-protocol-update)).
- The contract surface is large: a modified Morpho Blue, two tokenized-strategy vaults, a config registry, credit-line and markdown controllers, and the LCC vault system.

No bug bounty found (checked Immunefi, Cantina, HackerOne, Sherlock, Code4rena, bugbounty.fyi and the protocol's docs), and 3Jane is not listed on [SEAL Safe Harbor](https://safeharbor.securityalliance.org/).

## Historical Track Record

- **Time in production:** USD3 launched August 25, 2025, about 16 months before the snapshot. It ran "risk-off" (Aave only) at first; the off-chain lending that now dominates dates from May 2026.
- **Scale:** `totalAssets()` is $111M ([DefiLlama](https://defillama.com/protocol/3jane) shows the same). It fell to about $8M in April 2026, has stayed above $50M since late June and above $100M since late September, and peaked near $130M in mid-November 2026.
- **April 19 – May 1, 2026, strategy shutdown.** 3Jane shut the USD3 strategy and pulled idle cash out of Aave during the KelpDAO exploit. Redemptions stayed open against that cash; deposits were blocked until a contract upgrade added a restart function ([PR #112](https://github.com/3jane-protocol/moneymarket-contracts/pull/112)). No funds were lost.
- **November 20–24, 2026, redemption run.** About $20M of net withdrawals emptied the idle buffer on November 22. Redemption at NAV has been unavailable since, apart from the hours after each 3Jane repayment. See [Liquidity Risk](#liquidity-risk).
- **December 16–17, 2026, automated pause.** The Hypernative automation account paused borrowing and zeroed the debt and supply caps ([tx](https://etherscan.io/tx/0xfa5c451a9912cbbc319a2840e93616110c1ea0af6c8b18b17b972473a51b9ea3)). Governance restored them about 25 hours later through the 24h timelock ([tx](https://etherscan.io/tx/0x8f26fa54436e4e648fec782683ecc3717f28ae574a39214037cb3f2557f90f0b)). Deposits were blocked meanwhile. 3Jane has not explained the trigger (`TODO`).
- **Losses:** none recognized. `CreditLine.settle()` has never written down a loan and the Insurance Fund has never been drawn.

## Funds Management

USD3 supplies everything to one MorphoCredit market in `waEthUSDC` (wrapped Aave V3 USDC). Borrowers draw against admin-set credit lines with no collateral.

| Use of funds | Amount | Share of `totalAssets` |
|---|---|---|
| Idle `waEthUSDC` in [MorphoCredit](https://etherscan.io/address/0xDe6e08ac208088cc62812Ba30608D852c6B0EcBc), earning Aave yield | $3.08M | 2.8% |
| Debt of the [Origination Safe](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b) | $107M | 96.4% |
| Debt of remaining third-party borrowers (retired program) | $1.03M | 0.9% |

- **Origination account.** The Origination Safe is a 1-of-1 Safe whose only owner is the [Governance Safe (3/5)](https://etherscan.io/address/0x33333333Bd7045F1A601A1E289D7AB21036fB5EF). 3Jane's repository calls it the "protocol-owned origination account" ([`AGENTS.md`](https://github.com/3jane-protocol/moneymarket-contracts/blob/main/AGENTS.md)). It pays no risk premium, only the base rate, and has no posted repayment obligations.
- **Where the cash goes.** Drawn USDC leaves through the off-ramp accounts listed under [Critical Permission Paths](#critical-permission-paths-and-weakest-link) to 3Jane's account at Erebor Bank, then by wire to fintech lenders ([Erebor flow of funds](https://docs.3jane.xyz/backing/fcc/banking-rail-erebor.md)). Repayments return along the same path.
- **Levered Callable Capital (LCC).** Third parties stake margin and commit to deposit USDC into USD3 when 3Jane calls. The first call delivered $9.80M between December 2 and 11, after an auction covered the roughly 9% that stakers missed. The cash is ring-fenced for the origination account's loan purchases and is not available to redeemers. The origination account drew $6.76M of it on December 14 in two transactions ([tx](https://etherscan.io/tx/0xfbb4142714242ee4968e6b11d67743b5c846388efabfe5ba6e46d550096cfce5), [tx](https://etherscan.io/tx/0x9c99c5750af0d4867b1c968eebab68ad3f43578c5440b69aa0a315589c5ed695)).
- **Detecting changes.** Draws, repayments, credit-line changes and write-downs are onchain events on MorphoCredit and [CreditLine](https://etherscan.io/address/0x26389b03298BA5DA0664FfD6bF78cF3A7820c6A9). What happens to the cash after it leaves the chain is visible only on 3Jane's dashboard.

### Accessibility

Anyone can deposit USDC and receive USD3 atomically at the current share price, with a 1,000 USDC minimum and no fee. The supply cap is $130M, leaving $18.8M of room. Deposits stop when the strategy is shut down or the cap is set to zero, as on December 16–17. Staking USD3 mints sUSD3.

### Token Mint Authority

USD3 is minted only against a USDC deposit in the same transaction; no role can mint it without backing. The two LCC vaults are exempt from the supply cap but still pay USDC for what they mint. Since December 12, 2026, USD3 can move to Base through a Chainlink CCIP lock-and-release pool: mainnet USD3 is escrowed in a lockbox and a separate Base token is minted. The bridge cannot mint mainnet USD3; its exposure is the escrow, 1,506 USD3 at the snapshot. The pool appears in the permission table below.

### Collateralization

- **No onchain collateral.** About 96% of assets is an unsecured claim on 3Jane's own origination account. Its ability to repay rests on off-chain loans and bank cash.
- **What 3Jane reports behind that debt** ([FCC dashboard](https://app.3jane.xyz/info/pulls/fcc), December 17, 2026): $100.0M of loan principal plus $6.67M of cash at Erebor, 99.5% of the $107M debt, or 101% with $1.67M of accrued interest.

  | Facility | Type | Principal | Share of `totalAssets` | Notes |
  |---|---|---|---|---|
  | Settle | Purchased loans, inventory financing | $51.3M | 46.1% | 1,813 loans, 129-day average remaining term, 100% current |
  | Slope | Purchased loans, trade credit | $40.4M | 36.3% | 1,200 loans; 94.9% current, 4.1% more than 60 days late |
  | LendSwift | Senior warehouse loan, consumer installment | $6.56M | 5.9% | 75% advance rate; lender holds first loss |
  | WTDS, GigFi | Senior warehouse loans | $1.76M | 1.6% | 80% and 70% advance rates |

- **Credit enhancement is thin.** The purchased loans, 92% of the book, carry no originator first-loss, so 3Jane bears their full credit risk. Only the warehouse loans are over-collateralized.
- **Loss order.** Losses reach USD3 after sUSD3. [sUSD3](https://etherscan.io/address/0xf689555121e529Ff0463e191F9Bd9d1E496164a7) holds $7.50M of USD3, 7.0% of the origination debt. The [Insurance Fund](https://etherscan.io/address/0x4507B5B23340D248457d955a211C8B0634D29935) holds $1.04M but, per 3Jane's [Risks page](https://docs.3jane.xyz/risks.md), backs only the retired third-party credit lines. Together they cover 7.9% of all loans.
- **Junior capital is locked in.** sUSD3 has a 30-day cooldown and a $7.5M backing floor. It sits at the floor, so `availableWithdrawLimit()` on sUSD3 is 0.
- **No liquidation.** There is nothing onchain to seize. Recovery depends on the SPV and servicing arrangements 3Jane describes in its [legal structuring docs](https://docs.3jane.xyz/backing/fcc/legal-structuring.md); the agreements and entities are not public (`TODO`).

### Provability

- **Share price.** USD3's price per share is ERC-4626 math onchain, but its main input is the origination account's debt at face value plus accrued interest. Nothing onchain reflects how the off-chain loans perform.
- **Loss recognition is discretionary.** 3Jane has turned off the markdown module, posts no repayment obligations and has disabled payment cycles ([operations runbook](https://github.com/3jane-protocol/moneymarket-contracts/blob/main/docs/operations-runbook.md)). A loss reaches the share price only when governance calls `CreditLine.settle()` through the 24h timelock.
- **Interest is mostly accrued, not paid.** The origination account's interest is added to its debt. Its cash repayments since November 30 total $8.97M, all sent to fund redemptions.
- **Reporting.** 3Jane's dashboard publishes hourly totals, per-facility tables and delinquency data. Its debt and TVL figures match the chain. The asset side is 3Jane's own carrying value.
- **Third-party verification.** 3Jane says DefiLlama verifies loan principal from originator documents and reads the Erebor balance about hourly ([announcement](https://www.3jane.xyz/reports/3jane-x-defillama-proof-of-reserves)). The DefiLlama record at `defillama.com/verified/3jane` blocks automated access and was not reviewed (`TODO`). No bank, custodian or auditor attestation has been published.

## Liquidity Risk

- **Normal exit:** redeem USD3 for USDC at NAV, atomically and without a fee, from idle cash in MorphoCredit. `availableWithdrawLimit()` is 0 at the snapshot.
- **Under stress:** there is no queue. Exits wait for cash 3Jane sends onchain, and from December 25 3Jane plans to hand that cash out through a weekly sealed-bid auction that pays NAV less the discount each holder bids.
- **Other way out:** the [Curve frxUSD/USD3 pool](https://etherscan.io/address/0x7ba89bc658c07569cfa6d7947adaa80181a24568) quotes 2.7% below NAV for 1,000 USD3 and 15.7% below for 100,000 USD3.

Figures are onchain reads at the snapshot unless linked.

- **Why the limit is zero with $3.08M idle.** The LCC ring fence is $9.80M and is subtracted from idle cash before any redemption. It falls only when the 24h timelock calls `releaseRingFence()`. A $6.74M release was scheduled on December 17 and had not executed at the snapshot ([tx](https://etherscan.io/tx/0x3a74ae18704cf22beb3a8d5b94e9e3a52d0204fc71043582ef2a8104c3f97115)); after it, the fence still roughly equals the idle cash.
- **What has been paid.** The origination account repaid $8.97M in four transfers between December 1 and 11, matching the first two weeks of 3Jane's [November 29 schedule](https://www.3jane.xyz/reports/3jane-liquidity-performance-update). Each was redeemed the same day; withdrawals since November 30 total $11.6M. 3Jane reports $47.9M of redemptions from November 1 to December 13 ([December 17 update](https://www.3jane.xyz/reports/3jane-protocol-update)).
- **What changes on December 25.** The $6.14M scheduled for the week of December 14 was not sent to the buffer. 3Jane redirected $4.14M to the first auction epoch ($5.56M–$7.78M in total) and up to $2.00M to discretionary Curve purchases below NAV. It expects $16.5M–$30.9M of cash over the following four weeks and calls the auction USD3's "primary redemption system for the foreseeable future" (same update). The auction contract is not deployed.
- **Cash can be drawn before redeemers get it.** The origination account has $13.3M of undrawn credit line and can borrow idle cash, fenced or not, with no timelock.
- **Secondary depth.** The Curve pool holds 1.34M USD3 against 118K frxUSD. A new Pendle [PT-USD3 July 2027 market](https://etherscan.io/address/0x386c162c69e984876c877cf6b75fc2ec507b247e) has $2.9M of liquidity (Pendle API).
- **Leverage on top.** Morpho Blue holds 33.8% of USD3 supply as collateral and Pendle 23.6%. Eight Morpho markets lend $40.8M against USD3, PT-USD3 and LCC-funded USD3 (Morpho API); the largest are [USD3/USDC](https://app.morpho.org/ethereum/market/0xe3df58f9d3011b7481ff36b939fa5f8da642f34ea5792d25d3958dbf1efa26d7) at $21.3M and [USD3/USDT](https://app.morpho.org/ethereum/market/0xd10718e2454aab539f7b128f46fd4248347bf3da0b360f5e5496709b29d3a4b3) at $11.3M. The USD3/USDC market's [oracle](https://etherscan.io/address/0x68b4c2B2b2e245AB54a3bD55DfD5A9d84f029C06) returns USD3's own share price, so the Curve discount does not trigger liquidations there; the other markets' oracles were not re-read. A recognized loss larger than sUSD3 could, and liquidators could not redeem the USD3 they seize.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [Governance Safe (3/5)](https://etherscan.io/address/0x33333333Bd7045F1A601A1E289D7AB21036fB5EF), acting through the [Origination Safe](https://etherscan.io/address/0x3Ff3ff33D20a086834A095ed6ed562c9e189291b) it solely owns, can borrow idle pool cash and send it off-chain with no timelock. The limit is the credit line, which leaves $13.3M undrawn; at the snapshot that exposes all $3.08M of idle cash and whatever arrives next. The $107M already drawn left the same way. Each draw goes first to a single-key account that forwards it within minutes to two commingled single-key wallets holding eight-figure USDC balances. All three are EIP-7702-delegated EOAs whose operator 3Jane has not named, so they count as EOAs and fail the Total centralization gate. Beyond them the cash is protected only by 3Jane's banking controls.

All five core proxies and the LCC beacon are upgradeable by the Governance Safe after 7 days. Configuration, credit lines, caps and write-downs take 24 hours. Both timelocks are self-administered, with the Safe as the only proposer and canceller. Neither Safe has modules or a guard. One Safe signer was replaced on October 30, 2026 ([tx](https://etherscan.io/tx/0xbb8896a6aaff1a3a8acb20bc00a8c40352ab648916e33c43e74d3c158152890a)). Governance cannot seize a holder's USD3, but it decides when losses are recognized.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Borrow pool cash and send it off-chain | Governance Safe (3/5) via Origination Safe | No delay; credit line of 100.58M `waEthUSDC` | $3.08M idle and incoming cash, up to $13.3M |
| Hold drawn USDC on its way to the bank | Off-ramp accounts [`0x3835…a42e`](https://etherscan.io/address/0x3835350170db8e093576fab23d5b934fbbb9a42e), [`0x755b…702f`](https://etherscan.io/address/0x755bc7104b98ea061197be76d1e49fa84e3e702f), [`0x95ad…2c7f`](https://etherscan.io/address/0x95ad969cd40be146d46f0ec05439ab9f515c2c7f), dependency | None onchain; first account forwards within minutes, the other two are commingled; operator `TODO` | Each draw ($6.76M on December 14) |
| Custody of the off-chain assets | 3Jane's Erebor account and SPVs; signatories `TODO` | Not verifiable onchain | $107M self-reported |
| Raise credit lines and caps | Governance Safe via [24h Timelock](https://etherscan.io/address/0x1dCcD4628d48a50C1A7adEA3848bcC869f08f8C2) | 24h; per-borrower cap is lifted and restored in the same batch | All idle cash and future deposits |
| Write down a borrower's debt (`settle`) | Governance Safe via 24h Timelock | 24h | Up to the full $107M, sUSD3 first |
| Keep or release the LCC ring fence | Governance Safe via 24h Timelock | 24h | Blocks up to $9.80M of redemptions; not a loss |
| Upgrade USD3, sUSD3, MorphoCredit, ProtocolConfig, rate model, LCC vaults | Governance Safe via [7-day Timelock](https://etherscan.io/address/0x3D3C41419Ab401cd25055E8f9421D7D96d887885) | 7 days | All deposits |
| Release USD3 escrowed for Base | [CCIP token pool](https://etherscan.io/address/0xdeba6Bd02fA37180113C2820beFC85Da8911599A), owned by the 24h Timelock; dependency | 5.5M USD3 inbound rate limit, set by the Governance Safe | Escrow only (1,506 USD3) |

**Emergency roles:** the [EmergencyController](https://etherscan.io/address/0x84b31b84917485e221305edf590b8e3660d2e051) lets the Governance Safe or the [Hypernative account](https://etherscan.io/address/0x48c59b01Af01515E69460B6B5b55E557E914941d), an EOA 3Jane identifies in [PR #111](https://github.com/3jane-protocol/moneymarket-contracts/pull/111), pause borrowing and new supply, zero the debt and supply caps, and revoke a credit line with no delay. It cannot move funds, upgrade or grant itself other powers, and it does not block withdrawals or repayments. Undoing it takes the 24h timelock.

### Programmability

- Deposits, redemptions, interest accrual and the share price run onchain.
- Everything that determines value is manual and off-chain: which loans to buy, the off-ramp, wires, collections, valuation, and the decision to recognize a loss.
- 3Jane's plan for redemptions adds an off-chain step: it will compute auction fills and post a Merkle root onchain.
- The [KeeperRelayer](https://etherscan.io/address/0xc22158100B823e1Ef612fBA265941efE9E7d7975) lets the Governance Safe and one EOA call `report()`, `tend()` and `syncTrancheShare()`. These apply the onchain NAV under health checks and cannot inject a value.

### External Dependencies

- **Fintech originators and servicers** (critical). Settle and Slope loans are 82% of assets. Their performance and servicing cannot be monitored onchain.
- **Erebor Bank and the off-ramp rail** (critical). One bank holds 3Jane's cash and settles every wire; the stablecoin off-ramp provider is unnamed.
- **Aave V3** (critical for idle cash). Idle funds are `waEthUSDC`; a pause of that wrapper blocks deposits and redemptions.
- **Hypernative** (medium). Its account can stop borrowing and deposits alone, as it did on December 16.
- **Chainlink CCIP** (low). The lock-and-release route to Base exposes only the escrowed USD3.
- **Oracles.** USD3 needs no price oracle. The LCC margin oracles price staker margin only.

## Operational Risk

The founder, Jacob Chudnovsky (ex-Ribbon/Aevo), is public; the rest of the team is not. 3Jane raised a [$5.2M seed led by Paradigm](https://www.3jane.xyz/reports/3jane-raises-5-2m-led-by-paradigm-to-enable-cryptonative-credit-creation). No legal entity is disclosed, although the structure depends on SPVs, a bank account and an unnamed "sponsor entity". Documentation is detailed and candid on mechanics, with a public operations runbook, and 3Jane published schedules within a week of the buffer running out. Gaps remain: the [Addresses page](https://docs.3jane.xyz/developers/addresses.md) omits the origination account and lists a superseded helper, and the December 16 pause is unexplained.

## Monitoring

Live alerts: [3Jane monitoring](https://curation.yearn.fi/monitoring/3jane/) covers share price, TVL, the junior buffer ratio, shutdown, the debt cap and both timelocks.

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [USD3](https://etherscan.io/address/0x056B269Eb1f75477a8666ae8C7fE01b64dD55eCc) | `availableWithdrawLimit()`, `ringFencedLiquidity()` | Limit at 0; fence above idle cash for more than 48h | Daily |
| [MorphoCredit](https://etherscan.io/address/0xDe6e08ac208088cc62812Ba30608D852c6B0EcBc) | `Borrow` / `Repay` for the Origination Safe; idle `waEthUSDC` balance | Any draw; weekly repayments against 3Jane's schedule | Daily |
| [CreditLine](https://etherscan.io/address/0x26389b03298BA5DA0664FfD6bF78cF3A7820c6A9) | `settle()`, `setCreditLines()` | Any call | Hourly |
| [ProtocolConfig](https://etherscan.io/address/0x6b276A2A7dd8b629adBA8A06AD6573d01C84f34E) | `config()` for `IS_PAUSED`, `USD3_SUPPLY_CAP`, `MAX_CREDIT_LINE` | Any change from 0, 130M, 850,911 | Hourly |
| Governance Safe, Origination Safe | `getOwners()`, `getThreshold()`, modules | Any change from 3/5 and 1/1 | Daily |
| [EmergencyController](https://etherscan.io/address/0x84b31b84917485e221305edf590b8e3660d2e051) | `setConfig` calls; role members | Any call or change | Hourly |
| Off-ramp accounts | USDC transfers from the Origination Safe; USDC balance of `0x3835…a42e` | A new recipient; balance above dust for more than one hour | Daily |
| sUSD3, Insurance Fund | `nominalBackingFloor()`; `waEthUSDC` balance | Any change from $7.5M; any fund outflow | Daily |
| Morpho USD3 markets | Total borrow, `Liquidate` events | Any liquidation above $1M | Daily |
| Curve frxUSD/USD3 pool | `get_dy` for 100,000 USD3 against NAV | Discount above 20% | Daily |
| CCIP token pool | Lockbox balance against Base supply; rate-limit changes | Mismatch or any change | Weekly |
| 3Jane dashboard | Principal plus Erebor cash against origination debt; Slope 60+ days late | Below 97%; above 5% | Weekly |

---

## Risk Summary

### Key Risks

- **Critical: pool cash leaves through unnamed single-key accounts.** The Governance Safe (3/5) can send idle cash off-chain with no delay, and every draw passes through EOAs of undisclosed operator; this fails the Total centralization gate. See [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: redemptions at NAV are closed.** `availableWithdrawLimit()` is 0; exits wait for cash 3Jane sends onchain, soon through weekly discount auctions, and Curve costs 2.7% to 15.7%.
- **Critical: backing is off-chain and self-reported.** About 96% of assets is a claim on 3Jane's own account, and losses reach the share price only when governance chooses to recognize them.
- **Concentrated credit with little first-loss.** Settle and Slope loans are 82% of assets with no originator first-loss, Slope's 60+ day late balance is 4.1%, and sUSD3 covers 7.0% of the origination debt.
- **Leveraged holders.** A third of USD3 supply sits in Morpho, where USD3 and PT-USD3 back $40.8M of loans; a recognized loss could force liquidations into a token that cannot be redeemed.

### Key Strengths

- **Timelocked governance.** Upgrades wait 7 days and configuration 24 hours, so changes are visible before they land; the emergency role can only stop activity.
- **Broad audit coverage.** Seven public audits, with every Critical and High finding fixed.
- **No recognized loss, and the first repayments arrived.** The first two weekly repayments ($8.97M) came onchain as scheduled; the third was redirected to the auction.
- **Reporting that reconciles to chain.** Dashboard debt and TVL match onchain values, and reported principal plus bank cash is 99.5% of the origination debt.
- **Junior capital cannot run.** sUSD3's 30-day cooldown and $7.5M floor keep first-loss capital in place.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Fail. Every draw of pool cash is sent to EIP-7702-delegated EOAs whose operator 3Jane has not named; without a named provider and threshold they count as EOAs holding a material share of deposits in transit ($6.76M on December 14). Naming the off-ramp provider, with independent evidence that it controls these accounts under a quorum of at least 3, would clear the gate.
- **Unverifiable reserves:** Pass, pending review of DefiLlama's proof-of-reserves record. 3Jane says DefiLlama checks loan principal and the bank balance; that record could not be opened. Without it the reserves are self-reported only and the gate fails.

The category scores below give the ungated score.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 3.0/5** - Audits 3.5, Historical 2.5. Seven audits by reputable firms would score 2, but there is no bug bounty for $111M of deposits, the EmergencyController is unaudited and the surface is complex. The protocol is 16 months old with more than $50M for about six months, offset by a four-week redemption freeze and two emergency stops.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 4.33/5** - Governance 4.0, Programmability 4.5, Dependencies 4.5. Governance takes the rubric's row 4: a 3/5 Safe with a zero-delay power to move deposits through the Origination Safe, even though upgrades wait 7 days. Operations and valuation are almost fully manual and custodial. Nearly all value depends on two originators, one bank and an unnamed off-ramp, none visible onchain.

#### Category 3: Funds Management (Weight: 30%)

**Score: 4.375/5** - Collateralization 4.75, Provability 4.0. The pool is an unsecured claim on 3Jane's own account, backed off-chain by loans with little first-loss, rising Slope delinquencies and a junior tranche worth 7.0% of the origination debt. Reporting is frequent and reconciles to chain, but it is 3Jane's own, with no reviewed third-party verification.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.5/5** - Redemption at NAV is unavailable and is being replaced by weekly discount auctions; a full exit takes well over a week. Curve depth is under $1M with a 15.7% discount at 100,000 USD3. That is the rubric's row 4, plus 0.5 for the ring fence and weekly allocation that throttle exits.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 3.0/5** - A public founder, strong backers and unusually open engineering documentation, against an undisclosed team and legal entity and an unexplained pause.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.0 | 20% | 0.600 |
| Centralization & Control | 4.33 | 30% | 1.299 |
| Funds Management | 4.375 | 30% | 1.3125 |
| Liquidity Risk | 4.5 | 15% | 0.675 |
| Operational Risk | 3.0 | 5% | 0.150 |
| Ungated weighted score | | | 4.03 |
| **Final Score** | | | **5.00/5.0** |

### Risk Tier

**Final Risk Tier: High Risk (GATED)**

The Total centralization gate caps the score at 5.00. Without the gate the weighted score is 4.03, Elevated Risk.

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 4, 2026](https://github.com/yearn/risk-score/pull/77) | 3.5 | Initial assessment |
| [July 3, 2026](https://github.com/yearn/risk-score/pull/168) | 3.4 | Reassessment after April 2026 emergency shutdown |
| [September 5, 2026](https://github.com/yearn/risk-score/pull/444) | 3.46 | Reassessment: thinner loss buffer, higher utilization; LCC launch noted but not risk-scored (deposit path disabled at snapshot) |
| [December 18, 2026](https://github.com/yearn/risk-score/pull/562) | 5.00 | GATED under the custody-EOA rule: draws pass through unnamed single-key off-ramp accounts; ungated 4.03. Redemptions at NAV closed since November 22 and about 96% of assets lent to 3Jane's own off-chain account. Governance 3.0 → 4.0 (rubric), Programmability and Dependencies 4 → 4.5, Provability 3.5 → 4.0, Liquidity 2.5 → 4.5. |
