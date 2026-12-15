# Protocol Risk Assessment: Drakewell USDdw

- **Assessment Date:** December 15, 2026
- **Token:** USDdw (onchain name `JUSD Credit Vault`, symbol `JUSD`)
- **Chain:** Ethereum
- **Token Address:** [`0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69`](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69)
- **Final Score: 5.00/5.0**
- **Status:** GATED — score capped by the total-centralization gate. One EOA can upgrade the loan contract with no timelock, a second EOA can pull the vault's USDC, and the 2-of-3 Accountable Safe can upgrade the fee manager and dilute the claim. The category-weighted score is 4.05 (Elevated). No realized loss event.

**Snapshot:** Ethereum block [26,636,588](https://etherscan.io/block/26636588) (`0x22a55482966d61290c82e4caa45d5f55f5f4759834234c890b4350385325730c`), December 15, 2026, 15:25:59 UTC. Accountable proof-of-solvency figures are from the dashboard retrieval labeled 2026-12-15 10:16:07. DeFiLlama's chain totals are from 15:13:11 UTC the same day.

Issue [#639](https://github.com/yearn/risk-score/issues/639) links [`0x4c376DF2f5182F5373502ccAB12700c479d8A128`](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) as the token. That address is the loan strategy, an ERC-1967 proxy. The transferable share token is the vault above. Drakewell's docs list the same pair and call the proxy the vault contract and the ERC-20 the USDdw token ([vaults](https://docs.drakewell.fi/usddw/vaults)).

## Overview + Links

Drakewell, formerly JUSD Finance, issues USDdw as a fixed-rate credit vault. On Ethereum the position is an Accountable open-term loan: depositors send USDC into an ERC-4626 vault and receive shares. The borrower can draw the USDC. The share price then rises at the loan's interest rate, whether or not USDC has come back.

Holders can lose principal. The vault holds the loan receivable and a thin USDC balance, not the trading book. If the borrower does not return USDC, holders are paid only what is still in the vault, and only after the investment manager calls `coverDefault`. That call is what moves the loan to `InDefaultClaims` and marks the price down to the USDC still in the vault. Until then the share price keeps accruing.

At the snapshot the share-price net asset value is **$19,787,615.29**. The vault holds **$92,752.90** of USDC (0.47%). The marked loan is **$19,695,005.14**. Nominal principal still outstanding, `netPrincipal`, is **$19,094,976.46**. The share price is **1.051885 USDC** per share. Supply is **18,811,569.874210** shares.

USDdw is also issued on other networks through separate contracts: a Venzo vault on Arbitrum ([`0x9519217E8926A2B39BAcD2d6EC3EfD02503595E2`](https://arbiscan.io/address/0x9519217E8926A2B39BAcD2d6EC3EfD02503595E2)) and a Drakewell vault on Aleo. Those are not this token. This score is the Ethereum share token. The Accountable dashboard and DeFiLlama combine the venues, so the combined solvency ratio is context for the shared book, not a ring-fenced reserve for this contract.

The request says USDdw is collateral in a Flex `USDdw/USDC` market. At the snapshot Flex [`Registry.get_all_markets()`](https://etherscan.io/address/0x9117440a7D03238905d1C8908157Bd7a547c77c8#readContract) returns ten TroveManagers. None uses this share token or the strategy proxy as `collateral_token`. Relative to the December 1 Flex assessment, the registry has one added market, yvUSDS-1/sUSDS. This report does not treat a Flex market as live exposure. Yearn has no confirmed allocation, so the slug is not in `reports/reassessment.json`.

**Links:**

- [Drakewell docs](https://docs.drakewell.fi/)
- [How USDdw works](https://docs.drakewell.fi/usddw/how-it-works)
- [Vault addresses](https://docs.drakewell.fi/usddw/vaults)
- [Risks](https://docs.drakewell.fi/usddw/risks)
- [Disclosures](https://docs.drakewell.fi/trust/disclosures)
- [Rename from JUSD](https://drakewell.fi/rename)
- [Official addresses](https://drakewell.fi/official-links)
- [App](https://drakewell.fi/app)
- [Accountable vault page](https://yield.accountable.capital/vaults/1/0x4c376DF2f5182F5373502ccAB12700c479d8A128)
- [Proof of solvency](https://drakewell.accountable.capital/) (also linked as [jusd.accountable.capital](https://jusd.accountable.capital/))
- [Accountable vault docs](https://docs.accountable.capital/accountable-documentation/vault-as-a-service/accountable-open-term)
- [Accountable audits](https://docs.accountable.capital/accountable-documentation/vault-as-a-service/audits)
- [DeFiLlama](https://defillama.com/protocol/drakewell-usddw)

## Audits and Due Diligence Disclosures

The live contracts are Accountable's, and the source is verified:

| Contract | Address | Verified name |
| --- | --- | --- |
| Share token / vault | [`0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69`](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69#code) | `AccountableAsyncRedeemVault` |
| Strategy proxy | [`0x4c376DF2f5182F5373502ccAB12700c479d8A128`](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128#code) | `ERC1967Proxy` |
| Strategy implementation | [`0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6`](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6#code) | `AccountableOpenTerm` |

The implementation was deployed on April 22, 2026, in [tx `0xf2d4c340…`](https://etherscan.io/tx/0xf2d4c340c52e6dbc729169c26708bf6c2f2ec63255afe3e6466fbc27d56a7ed7), from [`0xD6e677392016c2EB7663da524c34BcA5dba6127A`](https://etherscan.io/address/0xD6e677392016c2EB7663da524c34BcA5dba6127A). The proxy and the vault were created together on May 25, 2026, in [tx `0x25bb77b2…`](https://etherscan.io/tx/0x25bb77b272ae52924424abb38a693e426ea4f7f75748e8bbe11e3c14dba8291b). `Upgraded` fired once, in that creation transaction. There is no later upgrade. `version()` is 2.

Accountable publishes audits of the vaults protocol by ABA (April 25, 2025), Cyfrin (October 16, 2025, plus a formal-verification companion), Quantstamp (October 28, 2025), and a Cyfrin re-audit (January 23, 2026). Later Cyfrin reviews cover the NAV vault and deposit gateway (January 30 and June 26, 2026). This deployment is the open-term loan, not the NAV vault. The index is [Accountable's audit page](https://docs.accountable.capital/accountable-documentation/vault-as-a-service/audits). Cyfrin's public report list is in [cyfrin-audit-reports](https://github.com/Cyfrin/cyfrin-audit-reports). This assessment did not diff the April 22 bytecode against a named audit commit. Drakewell does not publish a separate audit of the offchain book.

The onchain surface is one upgradeable loan strategy plus an async ERC-4626 vault. That is smaller than a lending-market system, and the upgrade key is the main residual.

### Bug Bounty

Accountable is on the SEAL Safe Harbor registry, agreement dated August 5, 2026: **10% of recovered funds, capped at $150,000**, reports to `security@accountable.capital` ([registry entry](https://safeharbor.securityalliance.org/database/accountable)). The asset list includes this deployment's factories with child scope "All":

- Open-term factory [`0xB4082B8126AF8B5345CfB159AC5d4b4F05F54bC5`](https://etherscan.io/address/0xB4082B8126AF8B5345CfB159AC5d4b4F05F54bC5), which created the strategy proxy
- Async vault factory [`0x859A15b7c2b4fD0641424342130f2B073a115Dc4`](https://etherscan.io/address/0x859A15b7c2b4fD0641424342130f2B073a115Dc4), which created the share token
- The global registry proxy and the fee-manager proxy used here, listed directly

No Drakewell, JUSD, or Accountable program was found on Immunefi, Cantina, Sherlock, HackerOne, Code4rena, or [bugbounty.fyi](https://bugbounty.fyi/) (the `drakewell`, `accountable`, and `jusd` program URLs returned 404). The $150,000 cap is the public bounty. It is well below 10% of the $19.8 million claim.

## Historical Track Record

The vault was created on May 25, 2026, and the borrower accepted terms the same day ([block 25,172,859](https://etherscan.io/block/25172859)). Time in production at the snapshot is **204 days**, about 6.7 months.

The deployment-day terms, from `LoanTermsSet` in [tx `0x551244e5…`](https://etherscan.io/tx/0x551244e5030cde5894163f2f65b6cb0a3dfeba705729435ef2f5b093e76647e8), were a **12%** rate, a **30-day** interest interval, and a **$2 million** capacity. On July 8 the original operator proposed, and accepted the same day, a **$20 million** cap at the same 12% rate and 30-day interval ([proposal](https://etherscan.io/tx/0x3794b2b6aec871f14f0d15ac3a163d28fa47c7541e172b9d822512fad79de422), [acceptance](https://etherscan.io/tx/0x26110863a528da16f4f7d6059e5c117c2d12af758c7433ef64fce889224ade85)). The 7-day interval arrived on September 1, when the current investment manager proposed **12.9%** and a **7-day** interval ([tx `0xc8a121f2…`](https://etherscan.io/tx/0xc8a121f2c78d5cae139d128d4863b8a172840f4a126e254d5d654fd7ba675bd4)). On September 23 the same manager proposed **12.5%**, and the 7-day interval stayed ([tx `0x799f69c7…`](https://etherscan.io/tx/0x799f69c78920b39d3cc58c6bb0448d7d1aee1b6df878bdbd148d21332545947f)). The borrower accepted both September proposals. Those are the live terms.

No `Paused`, `LoanDefaultInitiated`, or `RatePublished` event has been emitted. `delinquencyStartTime` is 0 at the snapshot, which means the loan is not delinquent now. It has been. `DelinquencyStatusChanged` fired for seven episodes. With `reserveThreshold` at 0, delinquency means the USDC in the vault was below the value of queued redemptions plus USDC already reserved for claims, so those redemptions were waiting on the borrower:

| Start (UTC) | End (UTC) | Length | Start transaction |
| --- | --- | --- | --- |
| July 24, 14:37 | July 24, 16:42 | 2.1 hours | [`0xd71af8f7…`](https://etherscan.io/tx/0xd71af8f73510864b3e4be51663b8ae785caeeb896f367eeb78233536b38cbcfd) |
| September 9, 00:39 | September 9, 12:46 | 12.1 hours | [`0x8aad8760…`](https://etherscan.io/tx/0x8aad87607307048fa18015ff1933579a456ef46201c19d0cfa77e443947aabe8) |
| September 24, 03:45 | September 24, 10:03 | 6.3 hours | [`0x4a2f4778…`](https://etherscan.io/tx/0x4a2f4778fd1e5f7c458d4f86c2f7295d2caa744c8215fd91d11e65c3f124980d) |
| September 28, 17:04 | September 29, 12:45 | 19.7 hours | [`0x3f8a1c6a…`](https://etherscan.io/tx/0x3f8a1c6a654355b56c5f7b3602439b24ac85a4f48974ddf34e4576248cd7efef) |
| October 2, 18:36 | October 2, 18:39 | 3 minutes | [`0x0107b661…`](https://etherscan.io/tx/0x0107b661dd1d8f9abc39eec8c9cf8a31576edd26fa393f100b47ea5844acdb30) |
| October 30, 09:08 | November 3, 14:14 | 4.2 days | [`0xf65d0ce4…`](https://etherscan.io/tx/0xf65d0ce459395d545eed4730b0ccac0419a7009995cdfe2048d6d9b60e84156f) |
| November 26, 14:29 | November 27, 10:40 | 20.2 hours | [`0xf9c44df7…`](https://etherscan.io/tx/0xf9c44df7bda3ebf9f90b472da0f565c9a3bc32104c09c6a1b7df00c50f39a635) |

The last `LoanRepaid` before the snapshot is November 25, 2026, 20:03:59 UTC. The November 26 episode started the next day.

DeFiLlama's [drakewell-usddw](https://defillama.com/protocol/drakewell-usddw) series starts October 1, 2026. Its Ethereum line is the share-price NAV after the Aleo sleeve and the SPYdw holding are removed. That line was under $10 million from November 26 through December 14: **$9.56 million** on November 26, and about **$9.95 million** on December 3 and December 10. It was **$10.03 million** at 15:13 UTC on December 15, inside a $30,935,141 three-chain total (Arbitrum $11,717,256, Aleo $9,188,791). The historical score below uses the onchain share-price NAV, $19.8 million at the snapshot, not this split.

Share ownership is concentrated. A full `Transfer` scan from deployment through the snapshot (1,505 transfers) leaves **53** positive balances:

| Holder | Shares | Share of supply | What it is |
| --- | --- | ---: | --- |
| [`0x65DD658a02FaAdD866423cc08Dde9c89fFE345aA`](https://etherscan.io/address/0x65DD658a02FaAdD866423cc08Dde9c89fFE345aA) | 8,736,958.65 | 46.44% | Unverified ERC-1967 proxy, implementation [`0xA3bD6FAd1b04b532316215f080b7455B45f2d101`](https://etherscan.io/address/0xA3bD6FAd1b04b532316215f080b7455B45f2d101) also unverified |
| [`0xaF9d8Bf2E300D5D4a66aE92D90C20B201BB4f952`](https://etherscan.io/address/0xaF9d8Bf2E300D5D4a66aE92D90C20B201BB4f952) | 4,015,144.03 | 21.34% | EOA. Also a large USDC counterparty of the borrower |
| [`0x3055C11f319CE93D50a5523e854D197502b52D6E`](https://etherscan.io/address/0x3055C11f319CE93D50a5523e854D197502b52D6E) | 2,065,739.16 | 10.98% | EIP-7702 account delegated to [`EIP7702StatelessDeleGator`](https://etherscan.io/address/0x63c0c19a282a1B52b07dD5a65b58948A07DAE32B) |
| [`0x6B99CCE3c492f0e5d0D089A3364145AFa673adfb`](https://etherscan.io/address/0x6B99CCE3c492f0e5d0D089A3364145AFa673adfb) | 1,502,848.71 | 7.99% | Same delegation target |
| [`0xC6AF88dd0cD44E6Abb2564dD8e96BeF465e4b952`](https://etherscan.io/address/0xC6AF88dd0cD44E6Abb2564dD8e96BeF465e4b952) | 1,017,544.19 | 5.41% | EOA |
| [`0x88e570F58881d8b200CA58B5a050fb5C9BAC8deb`](https://etherscan.io/address/0x88e570F58881d8b200CA58B5a050fb5C9BAC8deb) | 539,177.20 | 2.87% | SPYdw token contract (`name` and `symbol` both `SPYdw`) |

The top five addresses hold **92.16%** of supply. The largest holding lines up with the Aleo sleeve DeFiLlama moves out of the Ethereum total (see *Provability*). Its source is unverified, so that role is an inference from the balance, not from the bytecode. TODO: verified source for `0x65DD…345aA`, or a Drakewell statement that names it.

The share price has risen from 1 to 1.051885 because the loan accrues. That is the designed path, not a market depeg. There is no secondary-market price history. No exploit, default, or pause was found in the strategy's events.

## Funds Management

Users deposit USDC and the strategy lends it to one borrower. Drakewell describes the use of proceeds as delta-neutral and market-neutral trades, including basis and arbitrage, plus over-collateralized private credit ([how it works](https://docs.drakewell.fi/usddw/how-it-works)). None of that book is held by the vault. The vault's asset is the loan, marked at the contractual rate.

### Accessibility

`permissionLevel` is **0 (`None`)**. For that level the vault's access check returns true for every caller, so deposits, mints, transfers, and redemptions are permissionless. `transferableShares` is true. Drakewell's disclosures say the product is for eligible institutional participants and is not offered to U.S. persons ([disclosures](https://docs.drakewell.fi/trust/disclosures)). That restriction is not in this contract. A signer for EIP-712 KYC is unset, which matches `permissionLevel` not being KYC.

Deposits are atomic. `deposit` pulls USDC and mints shares in the same call, at `sharePrice()`. `maxDeposit` is **812,270.64 USDC**, the room under the $20 million capacity after `netPrincipal` and the USDC already in the vault. `minDeposit` is 0.

Redemption is two calls. `requestRedeem` either marks the request claimable, if the vault's free USDC covers it, or parks the shares in the queue. `redeem` then pays USDC and burns the shares. The two calls can be bundled when cash is available. `previewRedeem` and `previewWithdraw` revert. `withdrawalPeriod` is **0**, so the strategy's batch window is off. If free USDC is short, the request waits until someone calls `processAvailableWithdrawals` and the borrower has returned enough USDC. There is no coded deadline. Docs describe settlement of up to 7 days ([how it works](https://docs.drakewell.fi/usddw/how-it-works)). The 7-day figure onchain is the interest interval, not an unbonding period.

Free USDC at the snapshot is total assets $92,752.90 minus `reservedLiquidity` **$100.31**, about **$92,652.59**. That $100.31 is already claimable and not yet withdrawn. `totalQueuedShares` is 0, so nobody is waiting. A redemption larger than the free balance depends on the borrower sending USDC back. That wait has already happened. The seven delinquency episodes above are the times vault USDC did not cover the queue. The longest ran **4.2 days** (October 30 to November 3). September 28–29 and November 26–27 each ran about **20 hours**.

### Token Mint Authority

**Mint mechanism:** Open deposit of USDC, plus fee-share minting by the strategy. The vault's `mintShares`, `burnShares`, `forceTransferShares`, `lockAssets`, and `releaseAssets` are `onlyStrategy`.

**Mint requires backing:** User deposits do. The USDC moves in the same transaction. Fee shares do not bring new USDC. They dilute holders by the performance fee on accrued interest. An upgraded strategy could call `mintShares` or `forceTransferShares` without new USDC. The current implementation mints shares only for fees.

**Per-address mint authority** (block 26,636,588, vault `0x2B5895…C1A69`):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
| --- | :---: | :---: | --- | --- |
| Any caller | ✓ | — | `deposit` / `mint` while `permissionLevel` is `None` | USDC in, shares out, same transaction. Capped by `maxDeposit` |
| [`0x4c376DF2f5182F5373502ccAB12700c479d8A128`](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) | ✓ | ✓ | Strategy, `onlyStrategy` `mintShares` / `burnShares` | Mints the performance fee. Also the only caller of `forceTransferShares` |
| [`0x2aa53F1b5b1aEb17b908842858725F95c190d2a3`](https://etherscan.io/address/0x2aa53F1b5b1aEb17b908842858725F95c190d2a3) | via upgrade | via upgrade | Investment manager, UUPS `_authorizeUpgrade` | EOA. `securityAdminEnabled` is false, so no second party has to agree |

There is no bridge minter on this token. `dvnPublisher` is the zero address, so `publishRate` cannot move the interest rate. No `ProposerSet` event has been emitted, so only the borrower can `proposeInterestRate`, and the manager must `approveInterestRateChange` before it takes effect. The manager can also `updateTerms`, which the borrower must `acceptTerms` to apply.

**Rate limits / supply caps:** `maxCapacity` is 20,000,000 USDC of net principal. `MAX_PUBLISH_RATE` is 1000% and applies to `publishRate` and `proposeInterestRate`. It does not cap `updateTerms`. The live rate is 12.5% (`125000` / `1e6`).

**Backing check at mint time:** Atomic for user deposits. Fee mints are backed only by the interest the scale factor has already added to the loan receivable.

The fee manager ([`0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24`](https://etherscan.io/address/0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24)) charges a **3%** performance fee on accrued interest. The manager split is **0**, so the shares go to the treasury. Management and establishment fees are 0. `prepay()` on the strategy reverts, so the stored 2% prepayment fee is not an exit charge. Caps in the fee manager are 50% performance, 10% management, 10% establishment, and 50% prepayment (`MAX_*` constants, basis `1e6` = 100%). The investment manager can call `setPerformanceFee` up to 50% immediately. The fee-manager owner can `setFeeStructure` immediately inside those caps.

The treasury, [`0x4B07AaA370189E5603DF56C84f59c5A59181BFB1`](https://etherscan.io/address/0x4B07AaA370189E5603DF56C84f59c5A59181BFB1), holds **18,041.60** shares (0.10% of supply).

### Collateralization

Onchain backing is the USDC still in the vault plus the borrower's promise, marked up by the scale factor.

| Item | Value | Getter |
| --- | --- | --- |
| Share-price NAV | $19,787,615.29 | `totalSupply` × `sharePrice()` / `1e36` |
| USDC in the vault | $92,752.90 | `totalAssets()` and USDC `balanceOf` |
| Marked loan | $19,695,005.14 | `outstandingPrincipal` × `scaleFactor()` / `1e36` |
| Nominal principal | $19,094,976.46 | `netPrincipal()` |
| Reserve ratio | 0 | `loan().reserveThreshold` |
| Safety module | unset | `safetyModule()` |
| Loan state | `OngoingDynamic` (3) | `loanState()` |

`reserveThreshold` of 0 means `borrow()` can take every USDC above `reservedLiquidity`. About **$92,652.59** is still available to the borrower. The scale factor is **1.066502**. The share price is lower, **1.051885**, because the price divides liquid USDC plus the marked loan, minus the virtual performance fee, by supply. Liquid assets plus the marked loan are $19,787,758, about **$143** above the share-price NAV, which is that unminted fee.

The current borrower, [`0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789`](https://etherscan.io/address/0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789), is an EOA (nonce 112). Its USDC balance is **$0.02**. Its USDC transfer history shows **$24,635,481.95** received from the vault and **$7,525,207.02** sent to the strategy, and the residual has been forwarded to other EOAs that themselves hold about $0 of USDC at the snapshot. The largest of those, [`0x611b2b987d6a983526105fc1dc244a847284d58f`](https://etherscan.io/address/0x611b2b987d6a983526105fc1dc244a847284d58f) and [`0xaF9d8Bf2E300D5D4a66aE92D90C20B201BB4f952`](https://etherscan.io/address/0xaF9d8Bf2E300D5D4a66aE92D90C20B201BB4f952), are EOAs with a zero USDC balance. This assessment does not label them as a named exchange. The borrower before July 24 was a different EOA, so those two totals are not the lifetime loan. Lifetime nominal principal is the `netPrincipal` figure above.

Accountable's dashboard, retrieval label 2026-12-15 10:16:07, reports a combined book ([drakewell.accountable.capital](https://drakewell.accountable.capital/)):

| Line | Amount | Share |
| --- | ---: | ---: |
| Total reserves | $34,221,889 | 108.62% of supply |
| Total supply | $31,506,044 | |
| Ethereum | $19,787,547 | 62.81% |
| Arbitrum | $11,718,496 | 37.19% |
| Quantitative arbitrage | $25,721,854 | 75.16% of reserves |
| Private credit | $8,500,035 | 24.84% of reserves |

The Ethereum liability matches this vault's share-price NAV within $68. The supply split does not list Aleo. DeFiLlama's methodology treats Aleo deposits as USDdw held on Ethereum by an adapter and counts them on Aleo instead, and it also removes USDdw held by SPYdw. At the snapshot price, the 8,736,958.65-share proxy is about $9.19 million and the SPYdw contract holds about $0.57 million. Subtracting both from $19,787,615 leaves about $10.03 million, against DeFiLlama's Ethereum line of $10,029,094 at 15:13 UTC. The Arbitrum line matches the dashboard. The gap between "Ethereum NAV" and "DeFiLlama Ethereum TVL" is that reattribution, not missing collateral inside this vault.

The private-credit connection is type "Report (Signed)", last updated **2026-08-12 14:00:16**, and it is still inside the $34.2 million total. The other connections (Binance API, private wallets, private DeFi, and the share-token liability) are labeled as retrieved on a 15-minute cycle. Removing the August private-credit line leaves **$25,721,854** of reserves against **$31,506,044** of combined supply, **81.6%**. The dashboard's 108.62% ratio depends on that four-month-old report. Wallet addresses and DeFi positions are marked private, so a third party cannot recompute the $25.7 million from chain data. The merkle root shown on the dashboard is `HgCzRG7KiBQnkYFMErmFzizkcPuc9Bx7A8myXsVdMNKW`.

The onchain price does not follow this dashboard. `_sharePrice` accrues the loan at `interestRate` in every state except `Repaid` and `InDefaultClaims`, where it switches to `assetShareRatio` (USDC in the vault per share, currently about **$0.00493**). `acceptDefault` only moves the loan to `InDefault`. The price keeps accruing there. The markdown happens in `coverDefault`, which sets `InDefaultClaims`. `safetyModule` is unset, so only the investment manager can call `coverDefault`, and only the manager can start `defaultLoan` or cancel it with `rejectDefault`. Anyone can call `acceptDefault` one day after `defaultLoan`, and that call does not change the price.

There is no onchain collateral module, no oracle (`priceOracle` is unset), and no per-venue cap in the contract. Docs say loans are substantially over-collateralized and that exposure to any one venue is capped. Those limits are offchain policy.

### Provability

Anyone can read supply, USDC in the vault, `netPrincipal`, `scaleFactor`, `sharePrice`, and the loan tuple. That proves the size of the claim. It does not prove the borrower still holds assets worth the claim.

The Accountable dashboard is a third-party attestation: Accountable says it reads exchange, wallet, and DeFi sources itself and signs the result. The underlying positions for this book are private, and a quarter of the reported reserves sit on a signed report from August 12, 2026. The share price is a contractual accrual, not that attestation. DefiLlama's adapter values this token with `convertToAssets()`, which is the same contractual price, and its chain split matches the holder balances above.

TODO: a public list of the wallets and accounts behind the Binance, wallet, and DeFi connections, and a current private-credit report, so the 108.62% ratio can be recomputed. Until then the live-polled reserves do not cover the combined supply.

## Liquidity Risk

The primary exit is redemption against the vault. Free USDC is about **$92,653**. A request inside that amount can be made claimable in `requestRedeem` and paid in `redeem`. Anything larger sits in the queue until the borrower returns USDC and `processAvailableWithdrawals` runs. The queue is empty at the snapshot. There is no maximum wait.

Secondary markets were checked at the snapshot:

- Uniswap V3 factory [`0x1F98431c8aD98523631AE4a59f267346ea31F984`](https://etherscan.io/address/0x1F98431c8aD98523631AE4a59f267346ea31F984): no pool against USDC, USDT, DAI, or WETH at fees 100, 500, 3000, or 10000.
- Uniswap V2 factory [`0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f`](https://etherscan.io/address/0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f): no pair against those four assets.
- Curve MetaRegistry [`0xF98B45FA17DE75FB1aD0e7aFD971b0ca00e379fC`](https://etherscan.io/address/0xF98B45FA17DE75FB1aD0e7aFD971b0ca00e379fC): `find_pools_for_coins` against USDC returned an empty list.
- [Dexscreener](https://api.dexscreener.com/latest/dex/tokens/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69) returned no pairs.

There is no pool at which to quote `get_dy` or `quoteExactInputSingle`. The largest holder, about $9.2 million at the share price, cannot exit through a market and cannot redeem unless the borrower returns that USDC. DeFiLlama's price endpoint reports about $1.0515, which is the contractual share price ([coins.llama.fi](https://coins.llama.fi/prices/current/ethereum:0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69)), not a traded price.

## Centralization & Control Risks

### Governance

The strategy is a UUPS proxy. `_authorizeUpgrade` is `onlyManagerOrSecurityAdmin`. `securityAdminEnabled` is **false**, so the investment manager alone can upgrade. `operationsAdminEnabled` is **false**, so the 12-hour `rollbackRate` path is off, and `dvnPublisher` is unset anyway.

The investment manager is the EOA [`0x2aa53F1b5b1aEb17b908842858725F95c190d2a3`](https://etherscan.io/address/0x2aa53F1b5b1aEb17b908842858725F95c190d2a3) (nonce 3, no contract code). It can upgrade, pause and unpause, replace itself, nominate a new borrower, set and update terms, set the reserve ratio, enable the security and operations admins, set the fee recipient, call `setPerformanceFee` up to 50%, call `setSharesTransferable`, start `defaultLoan`, call `coverDefault`, and `rejectDefault`. None of those calls has a timelock. `acceptDefault` is permissionless one day after `defaultLoan`, and it does not mark the price down.

The borrower is the EOA [`0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789`](https://etherscan.io/address/0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789). It can `borrow` the free USDC, `repay`, accept or reject terms, and propose a rate. It cannot upgrade the strategy.

Until July 24, 2026, one EOA held both roles: [`0xCc7728362831cD92806c40afB5BD8f773a9c6CDC`](https://etherscan.io/address/0xCc7728362831cD92806c40afB5BD8f773a9c6CDC). That address deployed the vault, was the first borrower ([tx `0x4326aba3…`](https://etherscan.io/tx/0x4326aba3bd423760644f7e404a3aaecd4e7dcfc85f22141da964b0c25cfd031c)), and then set the investment manager to the current EOA ([tx `0x94a58691…`](https://etherscan.io/tx/0x94a58691c798a2c7bdefd661b7f21f28da1c344cab6021a3010b34d9f0d14c21)). The new manager nominated the current borrower ([tx `0x5f13467f…`](https://etherscan.io/tx/0x5f13467f4ec38e6b2c7c0794495fca92b3ff7ba18e55c2ef8e95aca43ff7f86b)), who accepted ([tx `0x790d621f…`](https://etherscan.io/tx/0x790d621f2dc8064e76580e39018a0dcfc4fdd4a787a5f0c538259dc4b60a6664)). The original EOA is still `managerFeeRecipient`. The manager fee split is 0, so it receives no fee shares unless the split changes. Its USDC balance at the snapshot is 0. No public name was found for any of the three EOAs.

Accountable's global registry, [`0xA330BEF5d7E1B5c059d24cF0251eF41556312470`](https://etherscan.io/address/0xA330BEF5d7E1B5c059d24cF0251eF41556312470), points `securityAdmin`, `operationsAdmin`, and `treasury` at a Safe, [`0x4B07AaA370189E5603DF56C84f59c5A59181BFB1`](https://etherscan.io/address/0x4B07AaA370189E5603DF56C84f59c5A59181BFB1). `getThreshold()` is **2** and `getOwners()` returns **3** owners. The signers are not named in Drakewell's or Accountable's docs. The borrower EOA and the investment-manager EOA are not among them. Because both admin flags on this strategy are false, that Safe cannot pause this vault, roll back a rate, or block a strategy upgrade. It also does not custody the vault's USDC.

It can still reach the whole claim. The Safe owns the fee manager, a UUPS proxy whose `_authorizeUpgrade` is `onlyOwner` with no timelock. The current implementation is [`0x0f7a48C19B358083b0818dC589C5E151f69260C0`](https://etherscan.io/address/0x0f7a48C19B358083b0818dC589C5E151f69260C0). On every accrual the strategy reads `performanceFee`, `managementFee`, `managerSplit`, and `treasury` from the fee manager and does not cap those return values itself. `accrueInterest()` is permissionless. A replacement fee manager can return a fee large enough to mint shares that dilute holders out of the $19.8 million claim, and it can name the recipient. If those reads revert, `accrueInterest` reverts, and with it deposits and new redemption requests. The caps below exist only in the current fee-manager bytecode.

### Critical Permission Paths and Weakest Link

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
| --- | --- | --- | --- |
| `upgradeToAndCall` on the strategy | Investment-manager EOA. `securityAdminEnabled` is false, so the registry's security admin is not a required signer | None. No timelock, no second signer | The full claim, $19,787,615.29 of share-price NAV. A new implementation can call `forceTransferShares`, `mintShares`, and `releaseAssets` |
| `borrow` on the strategy, which `releaseAssets` to the borrower | Borrower EOA | Leaves `reservedLiquidity` ($100.31). `reserveThreshold` is 0 | $92,652.59 still in the vault, plus any later deposits. The $19,094,976.46 already drawn is whatever the borrower did with it |
| `upgradeToAndCall` on the fee manager | Accountable Safe, 2 of 3. `_authorizeUpgrade` is `onlyOwner` | No timelock. The current bytecode's fee caps do not survive a new implementation | The full claim, $19,787,615.29. A new fee manager can mint dilutive shares to an address it chooses, or revert and freeze deposits and new redemptions |
| `setPerformanceFee` up to 50% | Investment-manager EOA, immediate | Cap is 50% of accrued interest, in the current fee-manager code | Future interest on the loan |
| `setFeeStructure`, including the management fee | Accountable Safe, 2 of 3, immediate | Current cap is 10% a year (`MAX_MANAGEMENT_FEE`). Charged on marked loan value, not on interest. Establishment and management cannot both be non-zero | About **$1.97 million a year** at the 10% cap on the $19.70 million marked loan. That is principal dilution, minted as shares |
| `defaultLoan`, `acceptDefault`, `coverDefault` | The manager starts and can cancel a default. Anyone can `acceptDefault` after 1 day. Only the manager can `coverDefault` | `acceptDefault` sets `InDefault` and the price keeps accruing. `coverDefault` sets `InDefaultClaims`, which is the markdown | Recognition of a loss. Without `coverDefault`, the share price does not fall |
| `pause` / `unpause`, and `setSharesTransferable` | Investment-manager EOA | `onRedeem`, `onWithdraw`, and `onTransfer` are `whenNotPaused`, so a pause blocks claims that are already claimable and blocks every transfer. `setSharesTransferable(false)` blocks transfers while the strategy is unpaused | Exit, secondary transfer, and a Flex liquidation that needs to move the shares |

**Weakest credible path to material loss:** the investment-manager EOA upgrades [`0x4c376DF2f5182F5373502ccAB12700c479d8A128`](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) and the new code moves the shares or the USDC. One signature, no delay. `securityAdminEnabled` is false, so the Accountable Safe cannot block that upgrade. The same EOA can appoint a new borrower first. The borrower EOA is a direct path for the cash: `borrow()` sends the vault's free USDC to that EOA today, and repayment is a call only that EOA can make. The strategy upgrade is the weakest of those two because it reaches the whole claim, including shares already outstanding, not only the $92,652.59 of idle USDC.

The 2-of-3 Safe is a separate path to the same claim. It upgrades the fee manager, then anyone calls `accrueInterest()`, and the strategy mints whatever shares the new fee code demands. That takes two signatures and no timelock. It is stronger than the single EOA and still enough to dilute the $19.8 million.

### Programmability

The share price is computed onchain from the scale factor, the USDC balance, supply, and the virtual fee. Accrual is linear in time at the stored rate and does not need a keeper. `accrueInterest` and `processAvailableWithdrawals` are permissionless.

The rate, the capacity, and the decision to recognize a default are manual. So is funding a redemption above the idle USDC. The price users see is not a mark of the Binance or private-credit book.

### External Dependencies

The deposit asset is [USDC](https://etherscan.io/token/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48). The loan has one borrower. The attested book, on the dashboard, depends on a Binance API connection, private wallets, private DeFi positions, and the August private-credit report. There is no Chainlink or other price oracle on this strategy. A failure of that borrower, or of the venues holding the forwarded USDC, is a failure of the whole Ethereum claim. The Arbitrum Venzo vault and the Aleo vault are separate contracts. The dashboard does not show a reserve segregated to this loan, so this vault's holders are exposed to how that combined book is actually divided. TODO: evidence that the attested assets are earmarked to this vault rather than to the Arbitrum vault or to SPYdw.

## Operational Risk

Drakewell's docs say [drakewell.fi](https://drakewell.fi/) is operated by **Farthings Inc**, incorporated in Panama, and that the product was incubated by JPEG Trading ([docs index](https://docs.drakewell.fi/llms.txt), [disclosures](https://docs.drakewell.fi/trust/disclosures)). The Ethereum vault is hosted by **Accountable Limited**, a BVI company, under Accountable's agreements. The docs name companies and not individuals. No public names were found for the borrower or the investment manager.

The docs are clear about the product story and wrong about several live settings: the token symbol is still `JUSD`; access is permissionless; `withdrawalPeriod` is 0 rather than a 7-day unbond; the share price is the loan accrual, not a mark of reserves; and the contract has no collateral module and a zero reserve ratio. No incident-response post was found. The Safe Harbor contact is Accountable's, not a Drakewell runbook.

## Monitoring

Watch the strategy and the vault at least daily, and on every `Upgraded`, `BorrowerChanged`, `InvestmentManagerSet`, `Borrowed`, and `LoanDefaultInitiated` event.

| Watch | Where | Threshold |
| --- | --- | --- |
| Strategy implementation | EIP-1967 slot `0x3608…2bbc` on [`0x4c376D…A128`](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128) | Any change from [`0x616ecA…dd3B6`](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6) |
| Fee-manager implementation | Same slot on [`0x25cf00…9C24`](https://etherscan.io/address/0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24) | Any change from [`0x0f7a48…60C0`](https://etherscan.io/address/0x0f7a48C19B358083b0818dC589C5E151f69260C0). This is the Safe's upgrade path |
| `investmentManager()` and `borrower()` | Strategy | Any address change |
| `securityAdminEnabled()` / `operationsAdminEnabled()` | Strategy | Turning either on changes who can pause, upgrade, or roll back a rate |
| `loanState()` | Strategy | Leaving `3` (`OngoingDynamic`). `6` (`InDefault`) still accrues. The markdown is `7` (`InDefaultClaims`), which only `coverDefault` sets |
| `DelinquencyStatusChanged` | Strategy | Any new episode. The October 30 episode ran 4.2 days. Alert if one is still open after 24 hours |
| `transferableShares()` | Vault | A change to `false`. Combined with `paused()`, this is what blocks a transfer or a claim |
| `totalAssets()` vs `reservedLiquidity()` | Vault | Free USDC under $50,000, or `totalQueuedShares()` above 0 for more than a day |
| `netPrincipal()` and `loan().maxCapacity` | Strategy | `netPrincipal` above $20,000,000, or a capacity increase |
| `loan().interestRate` and `loan().reserveThreshold` | Strategy | Rate above 20% (`200000`) or a reserve-ratio change |
| `performanceFee(strategy)` on the fee manager | [`0x25cf00…9C24`](https://etherscan.io/address/0x25cf00Fce3368b7145A5CCc2989233DFdCDE9C24) | Above 3% (`30000`), and any move toward the 50% cap |
| Share-price NAV vs USDC in the vault | `sharePrice`, `totalSupply`, `totalAssets` | USDC in the vault under 1% of NAV for a sustained period, which is already true (0.47%) |
| Dashboard private-credit timestamp | [drakewell.accountable.capital](https://drakewell.accountable.capital/) | Still dated August 12, 2026, or the ratio falling through 100% on the live-polled lines alone |
| Flex registry | [`0x911744…77c8`](https://etherscan.io/address/0x9117440a7D03238905d1C8908157Bd7a547c77c8) `get_all_markets()` | A new market whose `collateral_token` is this share token |

`sharePrice()` is the right exchange-rate read. `totalAssets()` is only the USDC sitting in the vault.

## Appendix: Contract Architecture

```
Depositors --USDC--> AccountableAsyncRedeemVault (JUSD / USDdw)
                         |  sharePrice() = loan accrual, not the PoR mark
                         |  deposit mints shares; redeem pays USDC if cash is reserved
                         v
                    AccountableOpenTerm (UUPS proxy)
                         |  borrow() releases USDC above reservedLiquidity
                         |  repay() pulls USDC back and locks it in the vault
                         v
                    Borrower EOA --forwards USDC--> other EOAs (balances ~0 at the snapshot)
                         |
                         +-- attested offchain book (Accountable dashboard):
                             Binance API, private wallets, private DeFi, private-credit report

Controls, all immediate:
  Investment-manager EOA --> upgrade strategy, pause (blocks claims and transfers),
                             setSharesTransferable, terms, coverDefault, setPerformanceFee (<= 50% of interest)
  Borrower EOA           --> borrow, repay, accept terms
  Accountable Safe 2/3   --> upgrade FeeManager (no timelock)
  FeeManager             --> strategy reads fees on every accrual
                             a new implementation can mint uncapped shares or revert and freeze deposits
                             securityAdmin and operationsAdmin on this strategy are disabled, so the Safe
                             cannot block the manager's strategy upgrade
```

The strategy holds an unlimited USDC allowance from itself to the vault and to the fee manager, set in `initialize`. The vault's USDC moves when the strategy calls `lockAssets` or `releaseAssets`.

---

## Risk Summary

### Key Strengths

- The vault, the proxy, and `AccountableOpenTerm` are source-verified. Accountable has Cyfrin, Quantstamp, and ABA reviews of the vaults protocol, and a Safe Harbor bounty that lists this deployment's factories.
- A user deposit pulls USDC and mints shares in one transaction. The share price, principal, and USDC balance are readable onchain.
- In the current fee-manager bytecode, the performance fee is capped at 50% of interest and the management fee at 10% of the marked loan per year. The live performance fee is 3%, and the treasury holds 0.10% of supply. The Safe can replace that bytecode.
- The loan has not paused or defaulted in 6.7 months, and the share price has accrued from 1 to 1.051885 along the stored rate.

### Key Risks

- About 99.5% of the claim is a loan to one EOA. The vault holds $92,752.90 of USDC. The borrower can take what remains above $100.31.
- The share price accrues at 12.5% through `InDefault`. It falls only when the investment manager calls `coverDefault`. Losses in the offchain book do not mark the token down on their own.
- The 108.62% dashboard ratio counts an August 12, 2026 private-credit report as $8.5 million. Without that line, the other attested reserves are 81.6% of combined supply, and the positions are not public.
- Redemptions above about $92,653 wait on the borrower with no deadline. Queued redemptions have already waited 4.2 days. No Uniswap V2, Uniswap V3, or Curve USDC pool was found.
- Five addresses hold 92% of the shares. The largest is an unverified proxy whose balance matches DeFiLlama's Aleo sleeve.

### Critical Risks

- The investment-manager EOA can upgrade the strategy immediately and then move shares or USDC. One signature, no timelock. `securityAdminEnabled` is false, so the Safe cannot block that upgrade.
- The 2-of-3 Accountable Safe can upgrade the fee manager, which the strategy trusts on every `accrueInterest()`. A new implementation can mint shares to an address it chooses and dilute the $19.8 million claim, or revert and freeze deposits and new redemptions. No timelock.
- The borrower EOA already draws the USDC and is the only address that can repay. The price falls only if the manager then calls `coverDefault`. A pause also blocks claimable redemptions and every transfer, and `setSharesTransferable(false)` blocks transfers on its own. Either would stop a Flex liquidation.

---

## Risk Score Assessment

Scores use the December 15, 2026 snapshot and the published rubric. The category-weighted score is the underlying risk. The governance gate sets the published score.

### Critical Risk Gates

- [x] **Unverified contract source** — **PASS.** The share token, the ERC-1967 proxy, and `AccountableOpenTerm` are verified. [Vault](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69#code), [proxy](https://etherscan.io/address/0x4c376DF2f5182F5373502ccAB12700c479d8A128#code), [implementation](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6#code).
- [x] **No audit** — **PASS.** Accountable publishes Cyfrin, Quantstamp, and ABA reviews of the vault contracts. The offchain book is outside those reviews. [Audit index](https://docs.accountable.capital/accountable-documentation/vault-as-a-service/audits).
- [x] **Unverifiable reserves** — **PASS.** The claim size is onchain, and Accountable publishes a signed solvency dashboard. The pass is narrow: the positions are private, and the ratio above 100% uses a private-credit report from August 12, 2026. Those limits are scored below, not as a failed gate. [Dashboard](https://drakewell.accountable.capital/).
- [ ] **Total centralization** — **TRIGGERED.** The investment-manager EOA can upgrade the strategy with no timelock and no second signer. The borrower EOA can pull the vault's USDC. The rubric's governance row treats an EOA on a material-loss path as the critical gate.

**Critical gate "Total centralization" is triggered.** The final score is capped at 5.00. The category-weighted score of 4.05 is kept so the underlying risk stays visible.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits & Security Reviews — 3.5/5.** More than one reputable firm has reviewed Accountable's vault code, and Safe Harbor lists this deployment's factories with a $150,000 cap. The cap is under the $200,000 bounty bar, the April 22 implementation was not matched to a specific audit commit, and the later Cyfrin reviews that are easy to separate are of the NAV vault, which this loan does not use. [Audits](https://docs.accountable.capital/accountable-documentation/vault-as-a-service/audits), [Safe Harbor](https://safeharbor.securityalliance.org/database/accountable).

**Subcategory B: Historical Track Record — 3.0/5.** Live since May 25, 2026 (6.7 months). The onchain share-price claim is $19.8 million, which is the rubric's 6–12 month and above-$10 million band. DeFiLlama's Ethereum line, after it removes the Aleo sleeve and the SPYdw holding, was under $10 million from November 26 through December 14. That split is not the claim this score uses. There has been no default or pause. There have been seven delinquency episodes, the longest 4.2 days. [Creation](https://etherscan.io/tx/0x25bb77b272ae52924424abb38a693e426ea4f7f75748e8bbe11e3c14dba8291b), [DeFiLlama](https://defillama.com/protocol/drakewell-usddw).

**Score: 3.25/5** — (3.5 + 3.0) / 2.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance — 5.0/5.** One EOA upgrades the strategy and can reach every share. Another EOA withdraws the USDC. The 2-of-3 Safe upgrades the fee manager and, through `accrueInterest()`, can dilute the same claim. The EOA is the weakest of the three because it is one signature. [Strategy source](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6#code), [fee manager](https://etherscan.io/address/0x0f7a48C19B358083b0818dC589C5E151f69260C0#code), [manager](https://etherscan.io/address/0x2aa53F1b5b1aEb17b908842858725F95c190d2a3), [borrower](https://etherscan.io/address/0xb1D98a5578E5d9e972e5EFE618682Eb4CF161789).

**Subcategory B: Programmability — 3.5/5.** The share price and fee math run onchain from the stored rate. Changing the rate, funding a large redemption, and recognizing a default are manual. [Open-term share price](https://etherscan.io/address/0x616ecA2310Eb1A0bD620aFBf916314F3702dd3B6#code).

**Subcategory C: External Dependencies — 5.0/5.** One borrower is the obligor for the whole claim. If that EOA does not repay, the vault's USDC is the only onchain asset, and the share price does not fall until the manager calls `coverDefault`. USDC, Binance, and the private-credit report sit behind that single address. That is the rubric's single point of failure. [Dashboard](https://drakewell.accountable.capital/).

**Score: 4.50/5** — (5.0 + 3.5 + 5.0) / 3.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization — 4.0/5.** Holders have a contractual loan claim. Onchain assets are $92,752.90 of USDC against a $19.8 million claim, with a zero reserve ratio and no safety module. The dashboard reports a combined book at 108.62%, including $8.5 million from an August 12 report. That is custodial, offchain backing, not blue-chip collateral locked in the vault. [Vault `totalAssets`](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69#readContract), [dashboard](https://drakewell.accountable.capital/).

**Subcategory B: Provability — 4.0/5.** The claim is fully onchain. The assets behind it are attested in aggregate, with private line items and a stale private-credit report, and the token price does not follow the attestation. [Dashboard](https://drakewell.accountable.capital/), [DeFiLlama methodology](https://defillama.com/protocol/drakewell-usddw).

**Score: 4.00/5** — (4.0 + 4.0) / 2.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.50/5.** The base score is 4.0. The exit is redemption, paid only when the vault has USDC, and free USDC is about $92,653, under $1 million. A holder of the $9.2 million proxy cannot exit at the share price unless the borrower returns the USDC, and there is no market quote to use instead. The score adds 0.5 because a redemption above the cash balance waits with no deadline. That wait has already reached 4.2 days. The stress-liquidity adjustment does not apply: there is no traded history. [Vault reads](https://etherscan.io/address/0x2B5895b716311A1eaC8f93fB88C56aF9eC8C1A69#readContract).

#### Category 5: Operational Risk (Weight: 5%)

**Score: 3.50/5.** Farthings Inc (Panama) and Accountable Limited (BVI) are named, and the docs cover the product. Individuals behind the borrower and the manager are not named. Several live settings differ from the docs: permissionless access, no unbonding period, and a contractual share price. [Disclosures](https://docs.drakewell.fi/trust/disclosures), [how it works](https://docs.drakewell.fi/usddw/how-it-works).

### Final Score Calculation

| Category | Score | Weight | Weighted |
| --- | ---: | ---: | ---: |
| Audits & Historical | 3.25 | 20% | 0.650 |
| Centralization & Control | 4.50 | 30% | 1.350 |
| Funds Management | 4.00 | 30% | 1.200 |
| Liquidity Risk | 4.50 | 15% | 0.675 |
| Operational Risk | 3.50 | 5% | 0.175 |
| **Category-weighted score** | | | **4.05/5.0** |
| **Final Score** | | | **5.00/5.0** |

The age and sustained-TVL modifiers do not apply. The governance gate sets the final score to 5.00.

### Risk Tier

**Final Risk Tier: High Risk (GATED).** 5.00 is in the 4.50–5.00 tier. The Ethereum share token should not be enabled as Flex collateral while one EOA can upgrade the strategy and another can pull the USDC.

## Reassessment Triggers

- **Before a Flex market.** Reassess before any `USDdw/USDC` market is endorsed or funded. At this snapshot the Flex registry has no such market.
- **Control changes.** Reassess if the investment manager or the borrower changes, if either role moves to a multisig, if `securityAdminEnabled` is turned on, or if the implementation changes.
- **Backing.** Reassess if the dashboard ratio falls through 100%, if the private-credit line is updated or removed, or if free USDC stays under $50,000 while `totalQueuedShares` is non-zero.
- **Size.** Reassess if the share-price NAV moves by more than 25% from $19.8 million, or if `maxCapacity` is raised above $20 million.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 15, 2026](https://github.com/yearn/risk-score/pull/640) | 5.00 | Initial assessment of Ethereum USDdw. The 2-of-3 Safe can upgrade the fee manager and dilute the claim; seven delinquency episodes are included, the longest 4.2 days. Dependencies 4.5 → 5.0; category-weighted score 3.99 → 4.05. |
