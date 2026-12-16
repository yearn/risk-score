# Protocol Risk Assessment: Drakewell USDdw

- **Assessment Date:** December 16, 2026
- **Token:** USDdw (onchain name `JUSD Credit Vault`, symbol `JUSD`)
- **Chain:** Ethereum
- **Token Address:** [`0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69`](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69)
- **Final Score: 5.00/5.0**
- **Status:** GATED
- **Snapshot:** December 15, 2026

## Overview + Links

This report assesses Ethereum USDdw as collateral for a proposed Flex `USDdw/USDC` market. USDdw, formerly JUSD, is a fixed-rate credit token: depositors hand over USDC, and one borrower draws it for offchain trading and private credit. Yield is the 12.5% rate that borrower owes.

Nearly all of the $19.8M claim is that loan; the vault holds about $93K. Holders can lose principal if the borrower does not repay, and redemptions beyond idle cash have no deadline. One key can upgrade the loan contract and take everything.

**Links:** [Docs](https://docs.drakewell.fi/) · [App](https://drakewell.fi/app) · [Vault page](https://yield.accountable.capital/vaults/1/0x4c376DF2f5182F5373502ccAB12700c479d8A128) · [Proof of solvency](https://drakewell.accountable.capital/) · [DefiLlama](https://defillama.com/protocol/drakewell-usddw)

## Audits and Due Diligence Disclosures

USDdw runs on contracts built by Accountable, a credit-vault platform. Drakewell's own docs name no audit. Accountable [publishes](https://docs.accountable.capital/accountable-documentation/vault-as-a-service/audits) these reviews:

- **Cyfrin** (October 2025, with formal verification), **Quantstamp** (October 2025) and a **Cyfrin re-audit** (January 23, 2026) cover the vault, open-term loan and fee manager. **ABA** reviewed an earlier version in April 2025.
- **Cyfrin** (January 30, 2026) covers later changes to the open-term loan and fee manager, including the rate-publisher feature in the live version. It found 5 medium issues and none higher.
- **Acknowledged, not fixed:** Cyfrin's October 2025 report (M-08) says a borrower "can stay delinquent effectively forever" by briefly topping up the vault.

The [live loan code](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6#code) was [deployed](https://etherscan.io/tx/0xf2d4c340c52e6dbc729169c26708bf6c2f2ec63255afe3e6466fbc27d56a7ed7) on April 22, 2026, after those reviews. The audited repository is private. TODO: a statement from Accountable matching the deployed code to an audited commit.

The contract surface is small: one upgradeable loan, one vault and a shared fee manager. No audit covers the offchain book.

### Bug Bounty

Accountable has adopted [SEAL Safe Harbor](https://safeharbor.securityalliance.org/database/accountable), which pays 10% of recovered funds up to $150K and lists the factories that deployed this vault. No other program was found (checked Immunefi, Cantina, HackerOne, Sherlock, Code4rena, bugbounty.fyi and the protocol's docs).

## Historical Track Record

- **Protocol code:** [Accountable](https://defillama.com/protocol/accountable) has been tracked since December 2025. Outstanding loans have stayed above $100M since mid-February 2026 and are now about $279M.
- **This vault:** created on [May 25, 2026](https://etherscan.io/tx/0x25bb77b272ae52924424abb38a693e426ea4f7f75748e8bbe11e3c14dba8291b), but nothing was lent until [July 8](https://etherscan.io/tx/0x809fdfd70924f7fc8172c3fb999833b6c4345c43eb8b420ea27f6a6b6f8ffedb). There has been no default, pause or upgrade.
- **Late redemptions:** the vault could not cover its redemption queue seven times between July and November. The longest spell ran [4.2 days](https://etherscan.io/tx/0xf65d0ce459395d545eed4730b0ccac0419a7009995cdfe2048d6d9b60e84156f). In September, a redemption of [about $1.7K](https://etherscan.io/tx/0x4a2f4778fd1e5f7c458d4f86c2f7295d2caa744c8215fd91d11e65c3f124980d) went unpaid for six hours.

### Circular Deposits and Concentration

Part of the vault's size is the borrower's own money going around in a circle. On August 4, the wallet [`0xaF9d…f952`](https://etherscan.io/address/0xaF9d8Bf2E300D5D4a66aE92D90C20B201BB4f952) [deposited $1M](https://etherscan.io/tx/0xafc169f2f1becdaa1d1b6a1b7441e564e4b3d6c08e6eace2b1eb418c68bd64ad), the borrower [drew it](https://etherscan.io/tx/0xe39c3a2f5b50b1a8f2a02000ee3c89be56a551df5fda6ee7cf716a65c74de153) and [sent it back](https://etherscan.io/tx/0xf465228ccb59dad898a520aa74de0b4c898408fdbc5b2e575e9d2ca78075de8b), and the wallet [deposited it again](https://etherscan.io/tx/0x1ace9f74ee1641b76fa682dcddcad21750ceafb51326549f05d664a9e0be94a0). Eight such $1M deposits in under an hour raised supply from 1.98M to 9.91M shares.

- The borrower funded $8.46M of that wallet's $9.99M of deposits.
- The wallet still holds 21.3% of supply. It also [transferred shares](https://etherscan.io/tx/0xa3377b476d299c9211978ad1c6e2a0960d942fcdf7eb2c78352d89ab5a2c4c1b) to [`0xC6AF…b952`](https://etherscan.io/address/0xC6AF88dd0cD44E6Abb2564dD8e96BeF465e4b952), which holds 5.4%. Together they hold about $5.3M.
- Of the $7.5M the current borrower has repaid, about $5.4M was circular: the cash came from the wallet being redeemed, or had just been drawn. One [$986K draw](https://etherscan.io/tx/0x957e4492365c3c95e66b00e9f309d202d0a53e2a81eb430cbf7b9337eb9fca3b) was [repaid](https://etherscan.io/tx/0xa7105ae2670855c542145d4045bef3400a7c40df0031658e846678fc719e2e98) 20 minutes later.
- Without these linked wallets, the vault has held more than $10M only since about November 20.

Drakewell's [docs](https://docs.drakewell.fi/usddw/how-it-works) say its strategies use no looping. TODO: who controls these wallets; the docs do not name them.

The [largest holder](https://etherscan.io/address/0x65DD658a02FaAdD866423cc08Dde9c89fFE345aA), with 46.4%, has unverified code. Its balance matches the adapter that [DefiLlama](https://defillama.com/protocol/drakewell-usddw) says holds USDdw for depositors on Aleo.

## Funds Management

The vault lends USDC to a single [borrower wallet](https://etherscan.io/address/0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789), which forwards it to other wallets. Drakewell [says](https://docs.drakewell.fi/usddw/how-it-works) the money goes into hedged trading, mostly on centralized exchanges, and over-collateralized private credit. No contract enforces how it is used.

### Accessibility

Anyone can deposit, redeem or transfer; the [docs](https://docs.drakewell.fi/trust/disclosures) limit the product to eligible institutions, but the contract does not. Deposits mint shares in the same transaction, up to a $20M loan cap that is nearly full.

### Token Mint Authority

Deposits mint shares against USDC received in the same transaction. The only other mint is fee shares, which dilute holders: currently 3% of interest, with no supply cap of their own. The loan contract makes those mints using fee levels read from the fee manager, so whoever upgrades either contract can mint unbacked shares. See [Critical Permission Paths](#critical-permission-paths-and-weakest-link).

### Collateralization

Onchain, holders have $92.8K of USDC and a $19.7M loan claim. There is no onchain collateral, minimum reserve or first-loss cover.

Offchain, Accountable attests one pool of reserves behind both the Ethereum and Arbitrum vaults ([dashboard](https://drakewell.accountable.capital/), [data feed](https://drakewell.accountable.capital:8443/dashboard), December 16):

| Reserves | Amount | Share |
|----------|-------:|------:|
| Binance | $16.2M | 51.4% |
| Private credit (signed report, August 12) | $8.50M | 26.9% |
| Plume | $5.64M | 17.8% |
| Other exchanges and wallets | $1.22M | 3.9% |
| **Total** | **$31.6M** | **100.27% of $31.5M supply** |

- **The cushion is gone.** The ratio was 144% on August 12, 105% in mid-November and 102% on December 15. It is now 100.27%.
- **A quarter of it is stale.** Without the four-month-old private-credit report, reserves cover 73.3% of supply.
- **Nothing is set aside for this vault.** The feed does not show how reserves would be split between the two vaults. TODO: proof of segregation, what the Plume balance holds, and whether reserves include USDdw itself.

**Losses do not lower the price on their own.** The share price accrues at the loan rate whatever the reserves are worth. Only the investment manager can start a default, and the price falls only when the manager then calls `coverDefault`. Between those steps, idle USDC can still be redeemed at the full price, so early exits win, and the [code](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6#code) blocks the borrower from repaying.

For Flex lenders, this means USDdw could keep its full collateral value after its backing is lost.

### Provability

Anyone can read the size of the claim onchain. The backing depends on Accountable, which polls exchanges and wallets every 15 minutes and signs the result. The wallet addresses are private, so outsiders cannot recompute the total. The private-credit figure rests on one signed report with no public detail.

## Liquidity Risk

- **Normal exit:** redeem for USDC in two calls, at no fee, up to the [vault's idle cash](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69#readContract): about $92.7K on December 15, or 0.5% of the claim.
- **Under stress:** larger requests wait in a queue until the borrower repays or new deposits arrive; two of the seven shortfalls ended [only](https://etherscan.io/tx/0xaf315ef5f3d575f82f8033c8d1507d890b25131f196de8713924d08159a4c91a) through [new deposits](https://etherscan.io/tx/0x4e14d56aba58dc8f8ba4769769f6bab6908d36c155e7d8d08b3112c071a09466). The docs say up to 7 days, but the contract sets no deadline, and the borrower can draw idle cash at any time. The late penalty is 0.01% a day after 9 days.
- **Other way out:** none found. Uniswap V2, V3 and V4, Curve and Balancer hold no USDdw, and [Dexscreener](https://api.dexscreener.com/latest/dex/tokens/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69) lists no pairs. A Flex liquidator would have to join the redemption queue.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** one EOA, the [investment manager](https://etherscan.io/address/0x2aa53F1b5b1aEb17b908842858725F95c190d2a3), can replace the [loan contract's](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) code in a single transaction, with no delay. New code could mint or seize any shares and take the vault's USDC, putting the full $19.8M claim at risk. Nobody can block it.

Two more paths are nearly as weak. The borrower EOA already controls the money that was lent. Accountable's [2-of-3 Safe](https://etherscan.io/address/0x4B07AaA370189E5603DF56C84f59c5A59181BFB1) can instantly replace the [fee manager](https://etherscan.io/address/0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24), whose fee values the loan trusts without a cap, and so dilute every holder. Moving the two EOA roles to multisigs would therefore not clear the gate.

No path has a timelock. The loan's optional security-admin setting, currently off, would not add a second signature: it would let the Safe upgrade the loan on its own as well.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Upgrade the loan contract | [Investment manager](https://etherscan.io/address/0x2aa53F1b5b1aEb17b908842858725F95c190d2a3) (EOA) | None | Full $19.8M claim |
| Draw and hold lent USDC | [Borrower](https://etherscan.io/address/0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789) (EOA) | None; no minimum reserve | $19.1M drawn, plus idle cash and new deposits |
| Set the interest rate | Investment manager (EOA) | Below 1000% a year; it can approve itself as proposer | Inflated share price, so Flex lenders could lend against too much value |
| Upgrade the fee manager | [Accountable Safe (2/3)](https://etherscan.io/address/0x4B07AaA370189E5603DF56C84f59c5A59181BFB1), dependency | None; current fee caps do not survive an upgrade | Full $19.8M claim, through dilution |
| Raise fees | Accountable Safe (2/3), dependency; the manager can also raise the performance fee | Current caps: 10% of the loan a year, 50% of interest | Up to about $1.97M a year, or half of interest |
| Pause, or turn off transfers | Investment manager (EOA) | None | No direct loss, but blocks redemptions and Flex liquidations |

**Emergency roles:** the Safe has a [Hypernative module](https://etherscan.io/address/0x4e22A922002494E0f016e96289e946B9F32dcc07) that can only pause and unpause. It has no effect on this loan while the security-admin setting is off.

### Programmability

Share price, interest and fees are computed onchain, and anyone can trigger accrual and queue processing. Setting the rate, funding redemptions and recognizing a default are manual, and everything the borrower does with the money is offchain.

### External Dependencies

- **Accountable** supplies the contracts, controls the fee manager through its 2-of-3 Safe, and produces the only reserve attestation. A failure there affects every deposit.
- **Binance** holds about half of the attested reserves.
- **Price oracle:** none on this loan. A Flex market would probably read the share price, which the manager can inflate and which does not reflect losses.

## Operational Risk

Drakewell is run by Farthings Inc (Panama) and says it was incubated by JPEG Trading; the vault is operated by Accountable Limited (BVI) ([disclosures](https://docs.drakewell.fi/trust/disclosures)). No individuals are named, and the docs do not identify the borrower or investment manager. The docs are readable but differ from the live contracts on access limits and redemption timing. No incident-response plan was found.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Loan](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) and [fee manager](https://etherscan.io/address/0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24) | `Upgraded` | Any event | Hourly |
| [Loan](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) | `InvestmentManagerSet`, `BorrowerChanged`, `SecurityAdminEnabledSet` | Any event | Hourly |
| [Loan](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) | `LoanDefaultInitiated`, `Paused`, `loanState()` | Any event, or state other than 3 | Hourly |
| [Loan](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) | `loan().interestRate`, `ProposerSet`, `DVNPublisherSet` | Rate above 20% (`200000`), or any event | Hourly |
| [Loan](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) | `delinquencyStartTime()` | Non-zero for over 24 hours | Hourly |
| [Vault](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69) | `transferableShares()` | `false` | Hourly |
| [Vault](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69) | `totalAssets()` minus `reservedLiquidity()` | Below $50K | Daily |
| [Fee manager](https://etherscan.io/address/0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24) | `performanceFee(loan)`, `managementFee(loan)` | Above 3% (`30000`), or above 0 | Daily |
| [Reserve feed](https://drakewell.accountable.capital:8443/dashboard) | `collateralization`, private-credit `lastUpdated` | Below 1.00, or still August 12, 2026 | Daily |
| [Flex registry](https://etherscan.io/address/0x9117440a7D03238905d1C8908157Bd7a547c77c8) | `get_all_markets()` | Any market using USDdw (none on December 15) | Daily |

---

## Risk Summary

### Key Risks

- **Critical: One key controls everything.** A single EOA can upgrade the loan contract with no timelock, exposing the full $19.8M claim. See [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: A second upgrade path.** Accountable's 2-of-3 Safe can dilute every holder by replacing the fee manager, also with no delay.
- **Critical: Circular deposits.** Wallets holding about 27% of supply got their shares largely with the borrower's own USDC. In a Flex market they could borrow lenders' real USDC against them. See [Circular Deposits](#circular-deposits-and-concentration).
- **Critical: The reserve cushion is gone.** Attested reserves fell from 144% to 100.27% of supply in four months, and a quarter rests on an August report. Losses do not lower the token price.
- **Almost no exit liquidity.** About $93K can be redeemed at once, the queue has no deadline, and there is no secondary market.

### Key Strengths

- **Reviewed code.** Cyfrin and Quantstamp audited the vault platform, and all core contracts are source-verified.
- **Regular attestation.** Accountable signs a reserve reading every 15 minutes, broken down by venue.
- **No default so far.** All seven redemption shortfalls cleared, the longest in 4.2 days.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Fail. The investment-manager EOA can upgrade the loan with no delay, and the borrower EOA holds the lent USDC. The Accountable Safe, which needs only 2 signers, independently fails this gate by controlling the fee manager.
- **Unverifiable reserves:** Pass, pending a current private-credit report. It would fail if Accountable stopped attesting.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.75/5** - Audits 3.0, Historical 2.5. Two reputable firms reviewed the code, but the live version is not matched to an audited commit and the bounty is capped at $150K. Accountable's code has about a year of use and over $100M in loans; the score is held half a point above that band because Drakewell itself has been lending for only five months and part of its size is circular.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 4.50/5** - Governance 5.0, Programmability 3.5, Dependencies 5.0. A single EOA can upgrade the loan with no timelock (row 5). Pricing is onchain, but rates, redemptions and defaults are manual. Accountable is a single point of failure: its 2-of-3 Safe can dilute every holder and it is the only source of reserve data.

#### Category 3: Funds Management (Weight: 30%)

**Score: 4.25/5** - Collateralization 4.5, Provability 4.0. Backing is custodial and offchain, barely matches supply, and covers only 73.3% without a stale report. Accountable attests it regularly, but the wallets are private and the token price ignores the result.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.50/5** - Redemption is queued and instant capacity is well under $1M (4.0). The open-ended queue adds 0.5, and there is no market to sell into.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 3.50/5** - Legal entities are named, but no individuals are, and the docs differ from the live contracts.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.75 | 20% | 0.550 |
| Centralization & Control | 4.50 | 30% | 1.350 |
| Funds Management | 4.25 | 30% | 1.275 |
| Liquidity Risk | 4.50 | 15% | 0.675 |
| Operational Risk | 3.50 | 5% | 0.175 |
| **Category-weighted score (before gate)** | | | **4.02/5.0** |
| **Final Score** | | | **5.00/5.0** |

### Risk Tier

**Final Risk Tier: High Risk**

USDdw should not be enabled as Flex collateral while any of the paths that fail the centralization gate remain.

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 16, 2026](https://github.com/yearn/risk-score/pull/640) | 5.00 | Initial assessment. Gated for total centralization; 4.02 before the gate. |
