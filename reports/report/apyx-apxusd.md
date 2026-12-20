# Protocol Risk Assessment: Apyx

- **Assessment Date:** April 19, 2026 (Updated: December 20, 2026)
- **Token:** apxUSD
- **Chain:** Ethereum + Base + BNB Chain + Solana + Monad
- **Token Address:** [`0x98a878B1CD98131b271883b390F68d2c90674665`](https://etherscan.io/address/0x98a878B1CD98131b271883b390F68d2c90674665)
- **Final Score: 5.00/5.0**
- **Snapshot:** December 20, 2026
- **Status:** GATED

## Overview + Links

This report assesses apxUSD on Ethereum for prospective use in Morpho markets, as collateral or as the loan asset against apyUSD.

apxUSD is Apyx's synthetic dollar. Its backing is not cash: it is mostly STRC, Strategy Inc's Nasdaq-listed preferred stock, held at brokerages and onchain as tokenized STRCx, plus a cash buffer. apxUSD pays no yield; stakers receive apyUSD, a vault token that grows as Apyx deposits STRC dividends.

Holders can lose money. apxUSD has traded below $1 since June 2026, only whitelisted parties can redeem, at a below-par value, and Apyx reports reserves covering 95.2% of circulating supply. No third party has checked that figure live since December 19.

**Links:** [Docs](https://docs.apyx.fi) · [App](https://apyx.fi/) · [DefiLlama](https://defillama.com/stablecoin/apxusd)

## Audits and Due Diligence Disclosures

Five audits are listed on the [Apyx audits page](https://docs.apyx.fi/resources/audits); code is in [apyx-labs/evm-contracts](https://github.com/apyx-labs/evm-contracts).

| Firm | Date | Scope | Report |
|------|------|-------|--------|
| Quantstamp | Feb 2026 | apxUSD stablecoin | [Certificate](https://certificate.quantstamp.com/full/apx-usd-stablecoin/2a5be074-3d9f-49e7-aa08-46fb5f1e5bd6/index.html) |
| Zellic | Mar 2026 | Apyx stablecoin | [Report](https://github.com/Zellic/publications/blob/master/Apyx%20Stablecoin%20-%20Zellic%20Audit%20Report.pdf) |
| Certora | Mar 2026 | apxUSD, formal verification | [Report](https://www.certora.com/reports/apyx-apxusd) |
| Quantstamp | Apr 2026 | Bridged apxUSD / apyUSD token | [Certificate](https://certificate.quantstamp.com/full/apyx-apx-usd-apy-usd-bridged-token/22bc8135-312c-452d-b885-754645a97076/index.html) |
| Halborn | Jun 2026 | apyUSD vault and its exit queue | [Report](https://www.halborn.com/audits/apyx/smart-contract-assessment-02a20a) |

- Certora reported 14 findings, including one High (fixed). Its M-01 notes that backing is trust-based with no onchain verification, which is still the design.
- No audit covers the unverified apxUSD→USDC redemption, peg-liquidity, or CoW order contracts. They hold under $2K and are not an exit path.
- The contract surface is moderate: UUPS proxies for apxUSD and apyUSD, one OpenZeppelin [AccessManager](https://etherscan.io/address/0xe167330e2eac88666de253e9607c6d9ae0ca2824) for all roles, a rate-limited minter, a vesting contract for yield, and an NFT exit queue.

No bug bounty found (checked Immunefi, Cantina, HackerOne, Sherlock, Code4rena, bugbounty.fyi and the Apyx docs). Apyx is not listed on [SEAL Safe Harbor](https://safeharbor.securityalliance.org/).

## Historical Track Record

- **Time in production:** apxUSD was [deployed on February 18, 2026](https://etherscan.io/tx/0xfb528661b410cce683a1ee40b49a5249dbd677e8304a102927bc6639486f450b), about 10 months before the snapshot.
- **Scale:** Ethereum supply is 259M apxUSD, down from a 525M peak in late May. Apyx itself holds 56.6% of that supply as inventory and liquidity positions; the [Apyx API](https://api.apyx.fi/v1/protocol/apxUSD/nav) counts 112M as circulating. DefiLlama tracks [$242M](https://defillama.com/stablecoin/apxusd) across five chains.
- **Incidents:** no exploit or smart-contract failure. The peg has broken three times, each time when STRC fell with Bitcoin. Prices are [DefiLlama daily marks](https://coins.llama.fi/chart/ethereum:0x98a878B1CD98131b271883b390F68d2c90674665?start=1779667200&span=210&period=1d).

| Episode | apxUSD low | Reported reserve low | What happened |
|---------|-----------|----------------------|---------------|
| June 2026 | $0.749 (June 26–29) | NAV feed 0.799 (June 26) | STRC fell to $90.38. The Guardian Safe withdrew 88% of its Curve liquidity in the first week, and the public dashboard overstated NAV because of a pricing-feed bug. Apyx published a [post-mortem](https://blog.apyx.fi/post-mortem/). Recovery to $0.99 took four months. |
| November 2026 | $0.931 (November 21) | Coverage 93.8% (November 20) | STRC closed at $93.60. No statement from Apyx. |
| December 2026 | $0.833 (December 6) | Coverage 87.5% (December 5) | STRC [closed at $87.06](https://www.nasdaq.com/market-activity/stocks/strc/historical) on December 4 as [Bitcoin fell 28%](https://coins.llama.fi/chart/coingecko:bitcoin?start=1795996800&span=20&period=1d) in four days. No statement from Apyx. apxUSD was $0.940 at the snapshot. |

apxUSD has not held $0.99 since early June. After the June episode Apyx moved to an explicit [redemption-value model](https://blog.apyx.fi/apyx-2-0-redemption-value-total-collateralization-evolution-of-the-dividend-backed-dollar/), so $1 is not a floor: the market prices apxUSD near the value of its reserves.

## Funds Management

Funds are held offchain by Preference Foundation at U.S. brokerages and onchain in two Apyx Safes. Changes are visible through Apyx's own reserve API, monthly attestations, and the Safes' STRCx balances (see [Monitoring](#monitoring)).

### Accessibility

Minting and redeeming apxUSD is limited to whitelisted parties and settles largely offchain. Everyone else buys and sells on secondary markets. Staking apxUSD into apyUSD is permissionless and atomic. The Apyx frontend blocks the US, EU, and EEA.

### Token Mint Authority

`mint` creates apxUSD with no collateral transfer in the transaction; backing is checked afterwards, offchain. The only mint path is the [Guardian Safe (4/7)](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2) requesting a mint through [MinterV0](https://etherscan.io/address/0x2c36e1adfaa80ee0324b04cc814f5207bb7ba76e), which enforces a 4-hour delay, a 10M-per-day rate limit, and a 750M supply cap. No apxUSD has been minted since October 5.

Those limits do not cover apxUSD that already exists. Apyx holds about 146M of pre-minted apxUSD and apyUSD that reserves do not back, and moves it with ordinary Safe transactions. See [Critical Permission Paths](#critical-permission-paths-and-weakest-link), which also lists the remote-chain minters.

### Collateralization

- **Coverage is below 100%.** The [Apyx API](https://api.apyx.fi/v1/protocol/apxUSD/nav), which feeds the [Apyx dashboard](https://app.apyx.fi/dashboard), reports $106.8M of reserves against 112M circulating apxUSD: 95.2% coverage and a $5.41M shortfall. These are Apyx's own figures (see [Provability](#provability)). Coverage has been below 100% since October 12 and fell to 87.5% on December 5, when Accountable still reported it.
- **The ratio depends on a classification Apyx controls.** Apyx excludes 146M of "protocol inventory", which now includes protocol-owned liquidity, from circulating supply. Reserves equal 41.3% of total supply.
- **Reserves are one issuer's preferred stock.** Apyx's split is 80.4% STRC, 19.3% cash and equivalents, and 0.3% other. STRC is equity, subordinate to Strategy's debt, and its price follows Bitcoin.
- **Composition changes within the month.** Wolf's [November report](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#november-2026) shows $96.5M on November 30: $79.6M onchain STRCx, $14.6M STRC at brokerages, and $2.31M of "preferred stock derivatives". On November 11 the derivatives were $49.8M of $109M. The instruments, counterparties, and venues are not disclosed.
- **Custody.** The two Apyx Safes held 655K STRCx at the snapshot, about $61.7M at the [DefiLlama mark](https://coins.llama.fi/prices/current/ethereum:0x1aad217b8f78dba5e6693460e8470f8b1a3977f3) and nearly two-thirds of asset reserves. STRCx is issued by Payward's xStocks line against STRC held 1:1. Wolf's reports through September name Alpaca as the brokerage; the October and November reports name none. The cash custodian has never been named.

### Provability

- **Attestations.** Wolf & Company has issued nine [monthly examination reports](https://docs.apyx.fi/collateral-and-custody/third-party-attestation) (March–November 2026) under AICPA standards, each covering two dates. They attest that the investments exist, are owned, and are valued at market closes. They do not cover cash, apxUSD liabilities, or the coverage ratio.
- **Live reporting is now self-reported.** Accountable, the third-party feed with enclave attestations, stopped updating Apyx on December 19: its [registry](https://www.accountable.capital/data-feeds) still refreshes other issuers but not Apyx, and Apyx's Accountable dashboard returns errors. Apyx did not announce the change, and its docs still describe the Accountable dashboard. Its replacement, the [Apyx API](https://api.apyx.fi/v1/protocol/apxUSD/nav), carries no attestation, and its endpoints disagree: the dashboard's 112M circulating supply sits beside 192M and 43M on other endpoints, and a "collateralization 1.00" field beside the 0.952 NAV. It shows a redemption value of $0.9603, above its own 95.2% coverage. During the June episode Apyx's own dashboard showed an inflated NAV.
- **Onchain.** The STRCx in the [Operations Safe (3/6)](https://etherscan.io/address/0x37b0779a66edc491df83e59a56d485835323a555) and the [STRCx Safe (3/6)](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1) matches Wolf's onchain figure on both October 31 and November 30. About $97M of the inventory and liquidity positions was matched to Apyx addresses on November 30; the rest is not reconciled (`TODO`: Apyx publishes no wallet list).
- **Rates.** The apyUSD exchange rate (1.476) is computed onchain from the vault's balance and vested yield. The amount of yield deposited is set by Apyx and not checked against real dividends. A Chainlink [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) feed publishes NAV onchain; it read 0.952 at the snapshot, matching the Apyx API rather than Accountable's last 95.8%, and 0.886 on December 4. Its upstream source is not published.

## Liquidity Risk

- **Normal exit:** sell on the [Curve apxUSD-USDC pool](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c). Small sales clear near the $0.940 market price, 6.0% below par. Redemption with Apyx is whitelisted and pays redemption value ($0.9603 per Apyx), not $1.
- **Under stress:** depth is thin and issuer-owned. The pool holds 3.60M apxUSD against 0.581M USDC, and the [Liquidity Safe (2/4)](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46) owns 99.98% of the LP, removable in one transaction. Apyx withdrew its Curve liquidity as the peg broke in June. Apyx can also pause transfers or deny-list an address with no delay.
- **Other way out:** stakers exit apyUSD through the [UnlockReceipt](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237) queue into apxUSD, not dollars: a 3-day minimum wait and a fee of 2.6% at day 3 falling to 0.1% at day 20.

Curve `get_dy` quotes at the snapshot block:

| apxUSD sold | USDC received | Below par |
|-------------|---------------|-----------|
| 100K | 92,800 | 7.2% |
| 500K | 410,528 | 17.9% |
| 1M | 538,571 | 46.1% |

KyberSwap routed across Curve and [Uniswap V4](https://etherscan.io/address/0x000000000004444c5dc75cb358380d2e3de08a90) returned 463K USDC for 500K apxUSD (7.3% below par) and 880K for 1M (12% below), the same in two sweeps. Uniswap V4 now adds bid-side depth; who supplies it was not checked. The apxUSD→USDC redemption contracts Apyx deployed in November are limited to four whitelisted addresses and have processed one test redemption.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** any two of the four signers of the [Liquidity Safe (2/4)](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46) can put about 12.4M apxUSD of pre-minted inventory into circulation: 4.23M apxUSD, 3.08M apyUSD, and the apxUSD side of the Curve pool, where it owns 99.98% of the liquidity. Reserves do not back that balance, because Apyx counts it as protocol inventory. Releasing it without adding reserves would cut coverage from 95.2% to about 86%, the same effect on holders as an unbacked mint of 11% of circulating supply. It takes one Safe transaction, with no timelock, rate limit, or role check, and the mint path's limits do not apply to tokens already minted. The Safe moves this balance routinely: it sent 2.0M to an EOA that forwarded it onward ([example](https://etherscan.io/tx/0x8bf14cb5bfcbf875482a663fdf0d083f5e04210fce16550c8469d64ece526415)), and on December 18 it moved [45M apxUSD to the Guardian Safe](https://etherscan.io/tx/0x343d061037b4f37ab061831eaac7b397c259bad139d7468f00f82f45d9f13bd2). Two signers is below the three-signer floor, so the Total centralization gate fails.

All roles sit in one AccessManager whose admin is the [Admin Safe (4/6)](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96). apxUSD and apyUSD upgrades need the Guardian Safe and a 3-day delay, and the Admin Safe cannot shorten that without a 3-day scheduled operation. All six Admin Safe signers also sign the Guardian Safe, so the two are not independent. Several other fund-holding contracts have no delay at all: the exit queue, the CCIP escrow, and the remote-chain tokens. The Guardian Safe can pause apxUSD, apyUSD, and the exit queue, and deny-list any address, instantly.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Release pre-minted apxUSD into circulation | [Liquidity Safe (2/4)](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46) | None | 4.23M apxUSD, 3.08M apyUSD and the Curve LP (~12.4M apxUSD); coverage 95.2% → ~86% |
| Release pre-minted apxUSD into circulation | [Guardian Safe (4/7)](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2) | None | 47.0M apxUSD and 3.39M apyUSD (~52.0M apxUSD); coverage 95.2% → ~65% |
| Move onchain STRCx reserves | [Operations Safe (3/6)](https://etherscan.io/address/0x37b0779a66edc491df83e59a56d485835323a555), [STRCx Safe (3/6)](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1) | None | 655K STRCx, nearly two-thirds of asset reserves |
| Move brokerage STRC, derivatives and cash | Preference Foundation accounts; signers and policy `TODO` (not disclosed) | Unknown | About one-third of asset reserves |
| Upgrade the apyUSD exit queue | [Admin Safe (4/6)](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96), by remapping the upgrade role | None: [UnlockReceipt](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237) has a 0-second admin delay | 7.13M apxUSD of pending exits |
| Withdraw the CCIP escrow | [Guardian Safe (4/7)](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2), owner of the [token pool](https://etherscan.io/address/0x0e9cA42Bc60bE25F9A67f52173067Cc0Bb405BB5) | None | 20.2M apxUSD backing remote holders |
| Mint apxUSD on a remote chain | BNB Chain [Safe (3/6)](https://bscscan.com/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2); Base [Admin Safe (4/6)](https://basescan.org/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96); Solana [Squads (3 of 6 voters)](https://solscan.io/account/4RkAxZdhbLKxTi3G7okdMG7xqBZPi9QfemDUtHgZRMp5) | None on the remote chain. Bridging back is capped per day: 0.1M BNB, 5M Base, 2M Solana | Remote holders diluted; escrow drained up to the caps |
| Raise the exit fee or wait on existing exits; redirect new exits | Guardian Safe (4/7) | Code caps: 5% fee, 90-day wait. No delay | Up to 0.36M of pending exits, plus all new exits |
| Mint apxUSD | Guardian Safe (4/7) via [MinterV0](https://etherscan.io/address/0x2c36e1adfaa80ee0324b04cc814f5207bb7ba76e) | 4-hour delay, 10M per day, cancel role | Up to 10M unbacked apxUSD per day |
| Upgrade apxUSD or apyUSD | Guardian Safe (4/7) | 3-day delay | All apxUSD; 124M apxUSD in apyUSD |
| Deny-list a holder | Guardian Safe (4/7) via [AddressList](https://etherscan.io/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa) | None | That holder's apxUSD, apyUSD and exits are frozen |

BNB Chain roles were checked with `hasRole` against known Apyx addresses only (`TODO`: full BNB `RoleGranted` history; no configured RPC serves the log range).

**Emergency roles:** six individual addresses and the Guardian Safe can cancel a pending mint during its 4-hour delay; they cannot mint, upgrade, or move funds.

### Programmability

apxUSD is a plain ERC-20 and the apyUSD rate is computed onchain. Minting, redemption, yield deposits, reserve management, and inventory movements are manual Safe transactions and offchain processes. Circulating supply, and with it the coverage ratio, changes at Apyx's discretion.

### External Dependencies

- **STRC and Strategy Inc (critical).** A single issuer's preferred stock is 86.7% of asset reserves. Each of the three STRC drawdowns in 2026 broke the apxUSD peg.
- **Custodians (critical).** U.S. brokerages hold offchain STRC, and Payward's xStocks holds the shares behind STRCx. The derivative venues and cash custodian are undisclosed.
- **Reporting.** Live coverage figures come from Apyx itself since Accountable stopped on December 19; Wolf & Company attests investments monthly. The Chainlink APXUSD / USD feed is a [`custom`-category feed](https://reference-data-directory.vercel.app/feeds-mainnet.json) with a 0.2% deviation threshold and 24-hour heartbeat. It is capped at 1.0 and is not read by apxUSD, apyUSD, or the minter.
- **Chainlink CCIP.** Canonical apxUSD is locked on Ethereum for the Base (9.65M), Solana (7.07M), BNB Chain (2.75M), and Monad (0.771M) representations. The 20.2M escrow matched remote supply at the snapshot. On Solana the mint authority also accepts an Apyx Squads vault, outside CCIP.
- **Liquidity venues.** Curve and Uniswap V4 hold nearly all exit liquidity, most of it supplied by Apyx.

## Operational Risk

Six founding contributors are [named publicly](https://apyx.fi/#team); five are executives at DeFi Development Corp. (Nasdaq: DFDV), which is also Apyx's first institutional investor. The issuer is Preference Capital (BVI) Ltd., and reserves are held by Preference Foundation, whose relationship to the BVI entity is not disclosed. Documentation lags the contracts: the [unlocking page](https://docs.apyx.fi/technical-overview/unlocking) describes a 3.5% fee and a retired queue, and nothing documents the derivatives or the redemption contracts. Apyx published a post-mortem for June but has said nothing about the November or December drawdowns. Five further product families share apxUSD's AccessManager and Admin Safe; none can mint apxUSD.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Liquidity Safe](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46) and [Guardian Safe](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2) | apxUSD and apyUSD `Transfer` out; Curve LP `Transfer`; `AddedOwner`, `RemovedOwner`, `ChangedThreshold` | Outflow above 1M in a day; any LP or signer change | hourly |
| [Operations Safe](https://etherscan.io/address/0x37b0779a66edc491df83e59a56d485835323a555) and [STRCx Safe](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1) | [STRCx](https://etherscan.io/token/0x1aad217b8f78dba5e6693460e8470f8b1a3977f3) `balanceOf` | Combined balance down more than 5% in 24 hours | daily |
| [Apyx API](https://api.apyx.fi/v1/protocol/apxUSD/nav) | `collateral.totalUsd / circulatingSupply`; check `circulatingSupply + inventory` equals onchain `totalSupply()` | Coverage below 90%; inventory moves more than $10M in a day; mismatch with onchain supply; stale `updatedAt` | daily |
| [Accountable registry](https://www.accountable.capital/data-feeds) | Apyx entry `fetchedAt` | Resumes updating (third-party verification restored) | weekly |
| [Wolf attestations](https://docs.apyx.fi/collateral-and-custody/third-party-attestation) | New monthly report | Not published 30 days after month-end; derivatives above 10% of the total | monthly |
| apxUSD price ([DefiLlama](https://coins.llama.fi/prices/current/ethereum:0x98a878B1CD98131b271883b390F68d2c90674665)) | Market price | Below $0.90, or down 3% in 24 hours | hourly |
| [Chainlink APXUSD / USD](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) | `latestRoundData()` | Answer below 0.90; `updatedAt` older than 26 hours | hourly |
| [apxUSD](https://etherscan.io/address/0x98a878B1CD98131b271883b390F68d2c90674665) | `Transfer` from the zero address; `SupplyCapUpdated`; `Upgraded` | Any mint, cap change or upgrade | hourly |
| [apyUSD](https://etherscan.io/address/0x38eeb52f0771140d10c4e9a9a72349a329fe8a6a) | `Upgraded`; `UnlockReceiptUpdated` | Any | hourly |
| [UnlockReceipt](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237) | `Upgraded`; `FeeCurveUpdated` | Any | hourly |
| [AccessManager](https://etherscan.io/address/0xe167330e2eac88666de253e9607c6d9ae0ca2824) | `RoleGranted`, `TargetFunctionRoleUpdated`, `TargetAdminDelayUpdated`, `OperationScheduled` | Any on roles 0, 1, 2, 4, 21–25, or on the apxUSD, apyUSD, MinterV0 or UnlockReceipt targets | hourly |
| [Admin Safe](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96) and [Guardian Safe](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2) | `AddedOwner`, `RemovedOwner`, `ChangedThreshold` | Any | daily |
| [CCIP token pool](https://etherscan.io/address/0x0e9cA42Bc60bE25F9A67f52173067Cc0Bb405BB5) | `RebalancerSet`, `LiquidityRemoved`, `ChainConfigured`; apxUSD `balanceOf` against remote supplies | Any event; remote supply above escrow | hourly |
| Remote apxUSD on [Base](https://basescan.org/address/0xd993935e13851dd7517af10687ec7e5022127228), [BNB Chain](https://bscscan.com/token/0x6b3788fd6604bbf03c5378d24e57bb334baad4af) and [Monad](https://monadscan.com/address/0x3d78455e22d5dd49709ec135a59cb1c5a87ac3c6) | `CCIPPoolUpdated`, `Upgraded`, `SupplyCapUpdated` | Any | hourly |
| [Solana apxUSD mint](https://solscan.io/token/HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe) | `MintTo` signed by the [Squads vault](https://solscan.io/account/5CcTTUPtSxF1iB5d2fGR7gYHbUBHL1orwzbuZdQGJ1CG); `SetAuthority` | Any | daily |
| [Curve apxUSD-USDC pool](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c) | `balances(1)`; `RemoveLiquidity` by the Liquidity Safe | USDC side below 0.3M; any removal | daily |
| [AddressList](https://etherscan.io/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa) | `Added` | Any | daily |

---

## Risk Summary

### Key Risks

- **Critical: two signers control unbacked supply.** A 2-of-4 Safe holds about 12.4M of pre-minted apxUSD that reserves do not cover and can release it with no delay, cutting coverage from 95.2% to about 86%.
- **Critical: reserves are below liabilities, and only Apyx reports them live.** Apyx reports 95.2% coverage ($5.41M short); it fell to 87.5% on December 5, and the independent live feed stopped on December 19.
- **Critical: the peg has broken three times in 2026.** apxUSD fell to $0.749 in June, $0.931 in November and $0.833 in December, and trades at $0.940.
- **Exits are thin and issuer-owned.** A 500K apxUSD sale clears 18.7% below par; Apyx owns 99.98% of the pool's liquidity and withdrew it during the June break.
- **No-delay powers over user funds.** Apyx Safes can release 52M more uncovered inventory, upgrade the 7.13M exit queue, withdraw the 20.2M bridge escrow, and move the STRCx reserves without a timelock.

### Key Strengths

- **Core contracts are timelocked.** apxUSD and apyUSD upgrades wait 3 days, and mints wait 4 hours under a 10M-per-day limit.
- **Monthly third-party attestations.** Wolf has attested investments every month since March, most recently for November 30.
- **Part of the backing is visible onchain.** About two-thirds of asset reserves sits as STRCx in two Apyx Safes and matches the attested figure.
- **Five audits, stable code.** Quantstamp (twice), Zellic, Certora and Halborn; no core implementation change since May 27.
- **Public team.** Six named founding contributors with verifiable backgrounds.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Fail. The [Liquidity Safe (2/4)](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46) can release about 12.4M of pre-minted apxUSD that reserves do not cover, with no delay. Moving that inventory behind three or more signers and a timelock, or burning it, would clear the gate.
- **Unverifiable reserves:** Pass, pending continued attestation. The live third-party feed stopped on December 19, so reserves rest on Wolf's monthly reports and the onchain STRCx. The gate fails if the December report is not published by late January, or if undisclosed derivatives again make up a large share of month-end investments.

The gate caps the score at 5.00. Category scores are kept to show the underlying risk: 4.12 without the gate.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 3.75/5** - Audits 3.0, Historical 4.5. Five reputable audits including the exit queue, pulled to the middle by the lack of a bug bounty and by unaudited operational contracts. Ten months live at over $100M would anchor at 3; three peg breaks in seven months and coverage below par for most of that time raise it.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 4.17/5** - Governance 5.0, Programmability 3.5, Dependencies 4.0. Governance takes the rubric's "fewer than 3 signers, no timelock" row for the 2-of-4 Liquidity Safe; the 4-of-6 and 4-of-7 no-delay paths over the Guardian Safe's 52M of inventory, the exit queue and the bridge escrow would alone score about 4. Operations are a hybrid of onchain vault accounting and manual Safe and offchain processes. The protocol depends critically on one issuer's preferred stock and on brokerage and tokenization custodians.

#### Category 3: Funds Management (Weight: 30%)

**Score: 4.25/5** - Collateralization 4.5, Provability 4.0. Partially collateralized at a self-reported 95.2%, and 87.5% on December 5, with single-issuer equity as collateral, a coverage ratio that depends on excluding 56.6% of supply, and undisclosed derivatives that were 45.6% of investments mid-November. That sits between the rubric's partially collateralized and uncollateralized rows. Since Accountable stopped, live reserve data is self-reported, with endpoints that contradict each other. What is independent is Wolf's monthly attestation of investments and the onchain STRCx (about 58% of reserves); cash, derivatives terms, and custody of the rest are not disclosed.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.5/5** - No redemption for general holders, under $1M of USDC depth, and a 500K sale at 18.7% below par put every rubric dimension at 4 or worse. Rounded up because the liquidity is issuer-owned and was withdrawn in a past drawdown, so the maintained-liquidity credit does not apply.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 3.5/5** - Public team and a legal entity, offset by documentation that lags the contracts, an undisclosed relationship between the issuer and the reserve-holding foundation, and no communication on two of three peg breaks.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.75 | 20% | 0.75 |
| Centralization & Control | 4.17 | 30% | 1.251 |
| Funds Management | 4.25 | 30% | 1.275 |
| Liquidity Risk | 4.5 | 15% | 0.675 |
| Operational Risk | 3.5 | 5% | 0.175 |
| **Category-weighted score** | | | **4.12** |
| **Final Score** | | | **5.00/5.0** |

### Risk Tier

**Final Risk Tier: High Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 26, 2026](https://github.com/yearn/risk-score/pull/110) | 5.0 (Gated) | Initial assessment. Failed the no-audit, unverifiable-reserves and total-centralization gates. |
| [April 19, 2026](https://github.com/yearn/risk-score/pull/140) | 3.5 | All gates cleared after the governance restructure and first attestation. Supply ~175M. |
| [May 29, 2026](https://github.com/yearn/risk-score/pull/227) | 3.66 | Tier raised to Elevated. Issuer-owned Curve liquidity (99.96% of LP) and supply growth ahead of attestations. |
| [August 1, 2026](https://github.com/yearn/risk-score/pull/373) | 3.72 | June depeg recorded: low ~$0.75, and the Guardian Safe withdrew its Curve liquidity as the peg broke. Supply contracted from 524M to 312M. Audits & Historical 3.5 → 4.0; Liquidity 4.0 → 4.5; Funds Management 3.875 → 3.5. |
| [October 5, 2026](https://github.com/yearn/risk-score/pull/511) | 3.57 | apxUSD recovered to $0.988 and coverage to 100.70%; Apyx re-seeded issuer-owned liquidity. Solana lane and alqUSD/aptUSD added. Audits & Historical 4.0 → 3.75; Centralization 3.5 → 3.67; Funds Management 3.5 → 3.25; Liquidity 4.5 → 4.0. |
| [December 20, 2026](https://github.com/yearn/risk-score/pull/625) | 5.0 (Gated) | Total centralization gate fails: a 2-of-4 Safe can release ~12.4M of pre-minted apxUSD outside reserve coverage (rescored under the weakest-link governance rule; the threshold is unchanged). Peg broke again in November ($0.931) and December ($0.833), Accountable stopped verifying reserves on December 19, and the report was migrated to the current template. Category-weighted 4.12: Centralization 3.67 → 4.17 (Governance 3.5 → 5.0); Funds Management 3.25 → 4.25; Liquidity 4.0 → 4.5; Operational 3.0 → 3.5; Audits held. |
