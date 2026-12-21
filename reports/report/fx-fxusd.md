# Protocol Risk Assessment: f(x) Protocol — fxUSD and fxSAVE

- **Assessment Date:** May 13, 2026 (Updated: December 20, 2026)
- **Token:** fxUSD (f(x) USD) and fxSAVE (its Stability Pool vault)
- **Chain:** Ethereum
- **Token Address:** fxUSD [`0x085780639CC2cACd35E474e71f4d000e2405d8f6`](https://etherscan.io/address/0x085780639CC2cACd35E474e71f4d000e2405d8f6), fxSAVE [`0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39`](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39)
- **Final Score: 2.45/5.0**
- **Snapshot:** December 20, 2026

## Overview + Links

f(x) Protocol (AladdinDAO) issues fxUSD, an overcollateralized stablecoin on Ethereum. Users lock wstETH or WBTC and mint fxUSD interest-free, or as the debt of a leveraged long position. A Stability Pool of fxUSD and USDC funds rebalances and defends the peg. fxSAVE is the auto-compounding vault over that pool; its yield is gauge rewards, paid in wstETH, plus Aave interest on the pool's USDC. This report scores both tokens together, each category on the weaker one. Yearn's intended uses are borrowing fxUSD against BTC in yvBTC strategies, an fxUSD vault ([issue #116](https://github.com/yearn/risk-score/issues/116)), and lending USDC against fxSAVE in a [Morpho market](https://app.morpho.org/ethereum/variable/0x17f7ae1b52670010976b3fe41324cbb2b1eb7dd8f492e51764b2828371b86b84/usdc-fxsave) from the Yearn OG USDC vault. At the snapshot 9.52M fxUSD was backed 184% and fxSAVE held $25.2M.

**Links:** [Docs](https://fxprotocol.gitbook.io/fx-docs) · [App](https://fx.aladdin.club) · [Statistics](https://fx.aladdin.club/v2/statistics) · [DefiLlama](https://defillama.com/protocol/fx-protocol)

## Audits and Due Diligence Disclosures

Code: [fx-protocol-contracts](https://github.com/AladdinDAO/fx-protocol-contracts) (V2) and [aladdin-v3-contracts](https://github.com/AladdinDAO/aladdin-v3-contracts) (V1). Reports: [audit list](https://fxprotocol.gitbook.io/fx-docs/risk-management/audit-reports). The reports that cover the contracts fxUSD runs on today:

| Auditor | Date | Scope |
|---------|------|-------|
| [Trail of Bits](https://github.com/trailofbits/publications/blob/master/reviews/2024-03-aladdinfxprotocol-securityreview.pdf) | Apr 2024 | f(x) Protocol overall |
| [Secbit](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_New_Oracle_Report_v1.0_20240514.pdf) | May 2024 | Price oracle design |
| [Trail of Bits](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/TrailofBits_fx_oracle_202406.pdf) | Jul 2024 | Price oracle design |
| [Secbit](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_V2_Report_v1.2_20250101.pdf) | Jan 2025 | f(x) V2 |
| [Secbit](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_Update_Batch_Rebalance_WBTC_Oracle_Report_v1.0_20250317.pdf) | Mar 2025 | WBTC oracle, batch rebalance |
| [Secbit](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_fxSAVE_And_StabilityPoolUSDCStrategy_Report_v1.1_20250317.pdf) | Mar 2025 | fxSAVE, Stability Pool USDC strategy |
| [Secbit](https://github.com/AladdinDAO/audit-reports/blob/main/SECBIT_FX_V2.1_Report_v1.2_20250813.pdf) | Jul–Aug 2025 | V2.1 short positions, peg oracle |
| [OpenZeppelin](https://www.openzeppelin.com/news/fx-v2-audit) | Aug 2025 | f(x) V2, including the Stability Pool, fxSAVE and the Aave strategy |
| [Secbit](https://github.com/AladdinDAO/audit-reports/blob/main/SECBIT_FX_LimitOrder_fxMint_Report_v1.1_20251128.pdf) | Oct–Nov 2025 | Limit orders, fxMINT, Stability Pool changes |
| [Secbit](https://github.com/AladdinDAO/aladdin-v3-contracts/blob/main/audit-reports/SECBIT_f(x)_FxUSD_Base_EIP3009_Report_2026_01_26.pdf) | Jan 2026 | Omnichain fxUSD (Base) |

- Eleven further Secbit reports cover V1 and related products (June 2023 to July 2024) and the Katana deployment (March 2026), for 21 reports from three firms.
- fxSAVE runs the implementation it launched with on March 17, 2025, which the Secbit fxSAVE report and the OpenZeppelin audit both cover.
- fxSAVE's NAV is computed by the Stability Pool and the peg oracle, both upgraded since the OpenZeppelin audit. The deployed pool matches the [public repository](https://github.com/AladdinDAO/fx-protocol-contracts/blob/2b8e6756/contracts/core/FxUSDBasePool.sol) line for line; its changes since that audit are small (prices read from the peg oracle, live USDC balance in views, a fee-free exit role, a USDC-depeg check) and fall within the two later Secbit reviews. The peg oracle's one change since Secbit reviewed it is the USDC/USD read, moved unchanged from the pool.
- The April 2026 upgrade that changed who can replace pool oracles postdates every report above; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- The surface is large: pool managers, four pools, a stability pool, a vault, three oracle contracts, a peg keeper, a router and a bridge adapter, all behind upgradeable proxies.

### Bug Bounty

AladdinDAO runs a self-hosted [security bounty](https://docs.aladdin.club/security-bounty) that names f(x) V1 and V2 in scope, pays up to $500,000 for a critical finding and takes reports by email. It is not on Immunefi, and no bugbounty.fyi listing was found. In April 2025 ChainSecurity [disclosed](https://www.chainsecurity.com/blog/f-x-protocol-circumventing-access-control-with-a-double-flash-loan-attack) a double flash-loan bug that could have cost more than $2M; the team removed the Balancer flash-loan integration before any exploit.

## Historical Track Record

- **Time in production:** fxUSD launched February 23, 2024, about 34 months before the snapshot. The V2 contracts that back it today went live around the start of 2025 ([protocol history](https://fxprotocol.gitbook.io/fx-docs/overview/abstract)).
- **fxSAVE:** live since March 17, 2025, about 21 months. It held $95.1M on October 3, 2025 and $25.2M at the snapshot. Its share rate has not fallen in 303 daily samples since February 20, 2026, and its NAV never fell more than 0.093% from one sample to the next.
- **Scale:** [DefiLlama](https://defillama.com/protocol/fx-protocol) TVL was $29.3M on December 20, 2026. It peaked at $271M on August 24, 2025 and stayed above $100M from May 23 to November 20, 2025 and from August 18 to November 6, 2026. fxUSD supply fell from 80.9M on October 18, 2026 to 9.52M at the snapshot.
- **Behaviour in the contraction:** between October 15 and December 20, 2026, keepers rebalanced about 14.2M fxUSD of long-position debt through the Stability Pool, including 6.40M on November 5 and 3.20M on November 8. The [PoolManager](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24#events) has emitted no `Liquidate` event since July 28, 2025, and both pools ended the period above 175% collateralization.
- **Peg:** no verified depeg. CoinGecko lists a $0.9531 low for December 5, 2024, but the Curve USDC/fxUSD EMA price that morning ([block 21,334,890](https://etherscan.io/block/21334890)) was 0.9989. The oracle price at the snapshot was $1.0002.
- **Incidents:** no disclosed exploit or loss of user funds. The April 2025 disclosure above was fixed before exploitation.
- **Concentration:** the Stability Pool holds 56.2% of fxUSD supply and the Curve USDC/fxUSD pool 27.1%.

## Funds Management

All V2 collateral is accounted for by the [PoolManager](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24), which holds the tokens directly. `getPoolInfo` gives each pool's collateral and debt; values below use the pool oracles' anchor prices ($1,570 per stETH, $47,100 per WBTC).

| Collateral | Amount | Value | fxUSD debt | Collateral ratio |
|---|---|---|---|---|
| wstETH ([xstETH pool](https://etherscan.io/address/0x6ecfa38fee8a5277b91efda204c235814f0122e8)) | 3,380 wstETH | $6.64M | 3.78M | 176% |
| WBTC ([xWBTC pool](https://etherscan.io/address/0xab709e26fa6b0a30c119d8c55b887ded24952473)) | 230 WBTC | $10.9M | 5.75M | 189% |
| **Total** | | **$17.5M** | **9.52M** | **184%** |

- **Delegation to Aave.** The Operational Safe, the Emergency Safe and the timelock can each move funds into a preconfigured Aave strategy with `manage`, without a delay. Only the timelock can choose the strategy or its capacity. The [wstETH strategy](https://etherscan.io/address/0xFd3A6540e21D0E285f88FBFd904883B23e08F5C8) holds nothing but its 100,000 wstETH capacity exceeds the whole wstETH leg. The [USDC strategy](https://etherscan.io/address/0xd023Aac0e2D46c93d4c6e8e2A449bF2d4687804f) holds 10.4M of the Stability Pool's 20.9M USDC. Each strategy's `totalSupply()` shows what is deployed.
- **Short positions.** Short pools post fxUSD (58,600 at the snapshot) and borrow collateral from the PoolManager, capped at 50% of each long pool's collateral. They had borrowed 2.97 wstETH and 0.478 WBTC.
- **Reserves.** The [Reserve Pool](https://etherscan.io/address/0xE93F5DD55eC9bdAbbba5eA88E4b4f3C253ee45Ed) holds about $70K of wstETH, WBTC and fxUSD for recapitalization, too small to matter against $17.5M of collateral.

**fxSAVE.** [fxSAVE](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39) is an ERC-4626 vault over Stability Pool shares. It held 24.9M of them, 95.9% of the pool, worth $25.2M at a NAV of $1.138 per fxSAVE. It charges no performance fee. The gauge pays rewards, in wstETH over the month before the snapshot, which a harvester sells for USDC and deposits back into the pool; Aave interest accrues inside the pool. Each fxSAVE is a pro rata claim on:

| fxSAVE's claim on the Stability Pool | Amount | Share |
|---|---|---|
| USDC held in the pool | 10.0M | 39.9% |
| USDC lent on Aave V3 | 10.0M | 39.7% |
| fxUSD | 5.14M | 20.4% |

- **The mix moves.** Rebalances, peg-keeper swaps and deposits change it without any holder acting. In 303 daily samples since February 20, 2026 the pool was more than half fxUSD on 210 days and more than 99% fxUSD on 17. Treat fxSAVE as an fxUSD position that sometimes holds USDC.

### Accessibility

Anyone can mint by depositing wstETH or WBTC through fxMINT or a long position; minting is atomic. [PoolConfiguration](https://etherscan.io/address/0x16b334f2644cc00b85DB1A1efF0C2C395e00C28d) charges long pools 0.5% to open and 0.2% to close. Debt caps are 150M fxUSD for the wstETH pool and 200M for the WBTC pool, far above current debt. fxSAVE is open to anyone: deposit fxUSD or USDC into the Stability Pool, then the shares into fxSAVE. The pool refuses deposits while Chainlink prices USDC below $0.995.

### Token Mint Authority

Only the PoolManager can mint V2 fxUSD, and only in the transaction that opens or enlarges a position within the 85.5% loan-to-value cap, priced by the pool's oracle. Minting is therefore as sound as that oracle pointer. A second path remains from V1: `wrap` mints fxUSD 1:1 against legacy fTokens with no cap. Public fToken minting is closed and only 73.7 fxUSD of supply is legacy, but the admin of the legacy treasuries can create fTokens without collateral; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link). The Base OFT mints only the Base representation, against fxUSD locked on Ethereum.

### Collateralization

- **Backing:** 184% onchain, 62.0% WBTC and 38.0% wstETH by value. The BTC behind WBTC is held by [custodians](https://docs.wbtc.network/overview/wbtc-overview).
- **Position limits:** long positions open at up to 85.5% loan-to-value, are rebalanced from 88% and liquidated from 95%, with 2.5% and 4% bonuses. Short pools use 87.5%, 90% and 95%. Aggregate long loan-to-value is 54.4%; collateral prices would have to fall about 38% for the aggregate to reach 88%, and individual positions get there sooner.
- **Peg defense:** the [Stability Pool](https://etherscan.io/address/0x65C9A641afCEB9C0E6034e558A319488FA0FA3be) holds 5.35M fxUSD and 20.9M USDC (79.6% USDC), which fund rebalances and peg-keeper purchases. Collateral redemption opens when the oracle price falls below $0.998.
- **fxSAVE backing:** each share is a claim on the pool's fxUSD and USDC and has no direct claim on the wstETH and WBTC. Its backing equals fxUSD's when the pool is all fxUSD and is better when the pool holds USDC.
- **Who sets parameters:** ratios, caps, fees and strategies change only through the 3-day timelock. The oracle each pool reads does not; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).

### Provability

- Collateral, debt and prices are onchain and readable by anyone. Supply reconciles exactly: 9,524,702 fxUSD equals 9,524,629 of V2 pool debt plus 73.7 of legacy supply.
- fxSP and fxSAVE share prices are computed onchain from pool balances; no role sets a rate. `previewRedeem` on the pool shows the fxUSD and USDC behind a share, and fxSAVE's `nav()` values it.
- The exception is WBTC, whose BTC backing rests on the custodians' own reserve reporting.

## Liquidity Risk

**fxUSD**

- **Normal exit:** sell on the [Curve USDC/fxUSD pool](https://etherscan.io/address/0x5018BE882DccE5E3F2f3B0913AE2096B9b3fB61f), which held 3.93M USDC and 2.58M fxUSD. At the snapshot block `get_dy` returned par for 1M fxUSD, 0.03% below par for 2M, 0.10% for 3M and 2.76% for 4M, which is the pool's whole USDC side. Borrowers exit by repaying their debt.
- **Under stress:** fxUSD can be redeemed for collateral only while the oracle price is below $0.998 (it was $1.0002), at a 0.5% fee and up to 20% of each price tick's debt per call. The emergency role can pause the managers and pool redemptions.
- **Other way out:** the other Curve pools with fxUSD hold about $1.39M in total ([Curve API](https://api.curve.finance/v1/getPools/ethereum/factory-stable-ng), December 20), paired with smaller stablecoins that need a second swap to reach USDC.

**fxSAVE**

- **Normal exit:** `redeem` on fxSAVE returns Stability Pool shares in the same call, with no fee, queue or cap. The pool then pays those shares out pro rata in its fxUSD and USDC after a 60-minute wait, or at once for a 1% fee. A holder cannot choose USDC. Through the timelock the wait can be raised to 7 days and the fee to 5%.
- **Depth at the snapshot:** in a simulation on a mainnet fork of the snapshot block (not an onchain trade), redeeming 1M, 5M and 11.4M fxSAVE at once and selling the fxUSD leg on Curve returned 99.0% of NAV each time; the missing 1% is the fee. The largest exit drew 10.2M USDC, all from the 10.5M the pool holds directly; a larger one would draw on Aave V3, whose USDC market had $478M idle.
- **Under stress:** the exit is only as good as [what the pool holds](#funds-management). When the pool is all fxUSD, fxSAVE pays out fxUSD and the holder is left with the fxUSD exit above.
- **As Morpho collateral:** the [USDC/fxSAVE market](https://app.morpho.org/ethereum/variable/0x17f7ae1b52670010976b3fe41324cbb2b1eb7dd8f492e51764b2828371b86b84/usdc-fxsave) (91.5% LLTV) had 11.6M USDC supplied and 10.8M borrowed by 55 borrowers against $12.6M of fxSAVE. Morpho held 11.4M fxSAVE in all, 51.3% of the supply. A liquidator can seize fxSAVE and reach USDC in one transaction: the 2.62% liquidation incentive covers the 1% fee. The market prices fxSAVE at its own NAV; [External Dependencies](#external-dependencies) covers how that price can be overstated and what lenders can lose.
- **What can break a liquidation:** with the pool all fxUSD, liquidating the market means selling $12.6M of fxUSD into a Curve pool with 3.93M USDC. The NAV reverts when Chainlink's [USDC/USD](https://etherscan.io/address/0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6) answer is more than 36 hours old, which stops liquidations. Borrowers are looped close to the limit: health factors start at 1.004, 79.9% of the debt is below 1.10 and the top four owe 58.4%.
- **Lender exit and record:** utilization was 93.3% with $777K idle, so a lender leaves only as borrowers repay. Two RockawayX vaults ([USDC Yield](https://etherscan.io/address/0xE0181090c22579B6A217f1522cbf8c9f1F0C1965), [f(x) Ecosystem USDC](https://etherscan.io/address/0x2cA22cb25558fa2018ecb1CE4eD8AF92Ee7ea423)) supply 81.9% of the USDC. Since opening on August 20, 2026 the market has had one liquidation ([$25,900](https://etherscan.io/tx/0xffbb3c3842acd9b3e14b2b4cac1af09b07bffba85b8b0fa4bf4c0c1c3f4a13c5), no bad debt) while Morpho's fxSAVE balance fell from 31.3M in late October to 11.4M. [Yearn OG USDC](https://etherscan.io/address/0xF9bdDd4A9b3A45f980e11fDDE96e16364dDBEc49) ($1.91M) had no cap and no position.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [Emergency Safe (3/4)](https://etherscan.io/address/0x28c921adAC4c1072658eB01a28DA06b5F651eF62) can point any of the four pools at a new price oracle in one transaction, with no delay and no allowlist. A false price lets a caller mint fxUSD against almost no collateral or liquidate healthy positions, so all $17.5M of collateral behind fxUSD is exposed. The setter is `updatePriceOracle` in the [pool implementation](https://etherscan.io/address/0x25739865593fa498e92d91e62019dbc051bdc993#code), gated by `EMERGENCY_ROLE`; a call simulated from the Safe at the snapshot block succeeds on each pool. The [Operational Safe (6/9)](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF) holds the same role and a second zero-delay path: it administers the two legacy V1 treasuries ([wstETH](https://etherscan.io/address/0xED803540037B0ae069c93420F89Cd653B6e3Df1f), [sfrxETH](https://etherscan.io/address/0xcfEEfF214b256063110d3236ea12Db49d2dF2359)), can grant itself their market role, mint legacy fTokens without depositing collateral and wrap them into fxUSD. Because the Stability Pool accepts fxUSD at exactly $1, that fxUSD can buy the pool's USDC directly without moving fxSAVE's NAV; see the [simulated attack](#simulated-attack-unbacked-fxusd-drains-stability-pool-usdc).

Every V2 core contract is an upgradeable proxy. Its upgrades, role grants and parameters go through a [Timelock](https://etherscan.io/address/0x68863fb8855b04509a835082478D6E3D0bE4E61a) with a 3-day delay, which only the Operational Safe can propose to or cancel on and which anyone can execute once the delay passes. The timelock owns the [ProxyAdmin](https://etherscan.io/address/0x9b54b7703551d9d0ced177a78367560a8b2edda4) and the existing oracle contracts and is the sole admin of every V2 core contract except fxSAVE. That delay does not protect holders from the paths above. The April 2026 upgrade that introduced the timelock moved the pool oracle setter from the admin role to the emergency role ([commit](https://github.com/AladdinDAO/fx-protocol-contracts/commit/13e7b0037396c42e0d42aee7eea877fca9306141), published December 10, 2026), and the legacy treasuries, markets and oracles, the Router and the bridge adapter were never moved under it. The Emergency Safe's four owners are also owners of the Operational Safe, and the fxSAVE-admin Safe has the same nine owners, so the three Safes are one signer group. fxSAVE's Stability Pool shares are staked in a [gauge](https://etherscan.io/address/0xEd92dDe3214c24Ae04F5f96927E3bE8f8DbC3289) through an immutable [Convex vault](https://etherscan.io/address/0x4bFc5292DA18e32ED2354350e07e417cE4796f9C) that only fxSAVE can withdraw from; the gauge's upgrades and admin role sit under the same timelock. fxSAVE is a claim on a pool that holds fxUSD and buys it to defend the peg, so the oracle and legacy-mint rows below reach fxSAVE collateral as well.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Replace a long pool's price oracle | Emergency Safe (3/4), Operational Safe (6/9) or Timelock | None for either Safe | All $17.5M of collateral, and with it the fxUSD that the Stability Pool and fxSAVE hold |
| Replace a short pool's price oracle | Same three holders | None; borrowing capped at 50% of each long pool's collateral | Up to $8.75M of the same collateral, plus 58,600 fxUSD of short collateral |
| Mint fxUSD against V2 collateral | [PoolManager](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24) contract only | Collateral at up to 85.5% loan-to-value under the pool oracle; debt caps | Unbacked supply only through the oracle rows above |
| Mint unbacked fxUSD through a legacy treasury | Operational Safe (6/9), admin of both legacy treasuries and markets | None; treasury caps of 20,000 wstETH and 5,000 sfrxETH are set by the same Safe | fxUSD's backing; the Stability Pool's 20.9M USDC, without fxSAVE's NAV falling ([simulation](#simulated-attack-unbacked-fxusd-drains-stability-pool-usdc)); Curve's 3.93M USDC |
| Redirect matured fxSAVE exits to another address | [fxSAVE-admin Safe (6/9)](https://etherscan.io/address/0xa0fb1b11cca5871fb0225b64308e249b97804e99) by granting `CLAIM_FOR_ROLE`; Operational Safe (6/9) by adding a facet to the [Router](https://etherscan.io/address/0x33636d49fbefbe798e15e7f356e8dbef543cc708), which holds that role | No delay; the request's cooldown must have passed | $34,200 in 35 matured requests at the snapshot; any request left unclaimed later |
| Lengthen the Stability Pool exit: wait up to 7 days, instant-exit fee up to 5% | Operational Safe (6/9) through the Timelock | 3-day delay | Speed and cost of every fxSAVE exit; a fee above 2.62% makes a one-transaction Morpho liquidation lose money |
| Change the Curve USDC/fxUSD pool's EMA window, amplification or fee | Curve DAO vote, or Curve's [Emergency DAO Safe (5/9)](https://etherscan.io/address/0x467947EE34aF926cF1DCac093870f613C96B1E0c), through the [owner proxy](https://etherscan.io/address/0xeDA010c47aeF0574fe98D02B0de3648f81Daf149) (dependency path) | None for the Emergency Safe | A one-second window makes the peg price and fxSAVE's NAV follow the last block's spot; the fee on the main fxUSD exit can go to 50% |
| Upgrade contracts, grant roles, set parameters and strategies | Operational Safe (6/9) through the Timelock | 3-day delay | All collateral, Stability Pool and fxSAVE assets |

The Router's current facets claim only for the caller. Its owner can add facets without a delay, so integrators should not leave token approvals on it.

**Emergency roles:** both Safes can pause the PoolManager and ShortPoolManager and stop borrowing or redemption on a pool, and the Emergency Safe can kill a short pool once it is undercollateralized. These block activity; none can send funds to an address of the holder's choosing.

### Simulated Attack: Unbacked fxUSD Drains Stability Pool USDC

> **Not live data.** None of this happened onchain. Live legacy supply is 73.7 fxUSD, and the Stability Pool holds 20.9M USDC. The steps below were run on a local copy of Ethereum mainnet (an Anvil fork) to test what the Operational Safe can do today with no delay.

**The problem.** Two facts combine:

- The [Operational Safe (6/9)](https://etherscan.io/address/0x26B2ec4E02ebe2F54583af25b647b1D619e67BbF) administers the legacy V1 treasuries outside the timelock and can mint fxUSD with no collateral ([Critical Permission Paths](#critical-permission-paths-and-weakest-link)).
- The [Stability Pool](https://etherscan.io/address/0x65C9A641afCEB9C0E6034e558A319488FA0FA3be) credits fxUSD deposits at exactly $1 ([source](https://etherscan.io/address/0x9cfefd90d4c8428d4cbac9baaa6d52c6ba7897f9#code)). fxSAVE's NAV, which is the Morpho price, values the pool's fxUSD at the Curve EMA. Neither checks whether fxUSD is backed.

Unbacked fxUSD can therefore buy the pool's USDC at par, and the Morpho price does not react until fxUSD trades lower on Curve.

**Steps**, all from the Safe with no delay:

1. Grant itself the market role on the [legacy wstETH treasury](https://etherscan.io/address/0xED803540037B0ae069c93420F89Cd653B6e3Df1f).
2. Mint legacy fTokens without depositing wstETH, and wrap them into fxUSD.
3. Deposit the fxUSD into the Stability Pool and redeem at once for the 1% fee, receiving its share of the pool's USDC. Repeat.

**Result** on a fork of [block 26,677,905](https://etherscan.io/block/26677905) (December 21, 2026). An earlier run at the snapshot block minted 7.83M fxUSD the same way.

| | Live state at that block | After the simulated attack |
|---|---|---|
| fxUSD supply | 9.53M | 31.90M (22.4M minted without collateral) |
| Stability Pool USDC | 20.90M | 3.63M (17.27M taken) |
| Stability Pool fxUSD | 5.35M (20.4% of the pool) | 23.17M (86.5%) |
| Curve EMA | 1.0002 | 1.0002 |
| fxSAVE NAV and Morpho price | $1.138 | $1.163 |

- **Why the price rose.** The 1% instant-exit fee stays in the pool, and the oracle still counts every fxUSD at about $1.
- **What it was really worth.** About $17.5M of collateral now stands behind 31.9M fxUSD, or $0.55 each, which puts an fxSAVE near $0.71. The oracle overstates it by 64%, and a loan at the 91.5% LLTV is about 32% larger than its collateral's backing.
- **Limits.** Minting stopped at the treasury's 20,000 wstETH cap, which the same Safe can raise. The price falls only once fxUSD trades lower on Curve, by which time the USDC that liquidations need has left the pool. The Emergency Safe's oracle path should reach the same state through V2 minting; it was not simulated.
- **Detection.** Legacy supply above 73.7 fxUSD and role grants on the treasuries are checked every block ([Monitoring](#monitoring)).

### Programmability

- Minting, redemption, rebalancing, liquidation and share pricing are onchain. No operator posts a price or rate.
- Rebalancing and liquidation need keepers; they are open to anyone for a bounty but may lag in a fast market.
- Peg-keeper roles are held by a keeper EOA and a treasury contract. Their swaps revert unless the Stability Pool receives at least the oracle value of what it paid, so they cannot extract value.

### External Dependencies

- **Chainlink (critical).** Pool oracles anchor on [ETH/USD](https://data.chain.link/feeds/ethereum/mainnet/eth-usd) and [BTC/USD](https://data.chain.link/feeds/ethereum/mainnet/btc-usd), both in Chainlink's Low Market Risk tier, and on [WBTC/BTC](https://data.chain.link/feeds/ethereum/mainnet/wbtc-btc), a Medium Market Risk feed. Curve and Uniswap spot prices set the exchange and redeem prices within 1% (stETH) and 2% (WBTC) of the anchor; the [spot reader](https://etherscan.io/address/0xc2312caf0de62ec9b4adc785c79851cb989c9abc) is owned by the Operational Safe without a timelock, bounded by that band. The peg oracle multiplies the Curve USDC/fxUSD EMA by the Low-tier [USDC/USD](https://data.chain.link/feeds/ethereum/mainnet/usdc-usd) feed.
- **Curve (critical).** The USDC/fxUSD pool is both the main exit and the price that gates borrowing, funding and redemption, and its EMA feeds fxSAVE's NAV. Curve DAO owner proxies administer it and the two stETH pools the collateral oracle reads; they can change amplification, fees and the EMA window but cannot move pool funds. On the USDC/fxUSD pool Curve's Emergency DAO Safe (5/9) can do so without a vote. The Twocrypto-NG withdrawal bug [disclosed on December 18, 2026](https://banteg.xyz/posts/twocrypto/) does not reach these pools: all three are StableSwap pools, and neither f(x) nor fxSAVE holds a Curve LP token or reads a pool's virtual price. The five Uniswap V3 pools the oracles read have no admin over price or funds.
- **WBTC custody.** 62.0% of collateral depends on the WBTC custodians and their redemption process.
- **Lido.** wstETH is 38.0% of collateral.
- **Aave V3.** Holds 10.4M of the Stability Pool's USDC; withdrawals depend on Aave liquidity.
- **Convex and the f(x) gauge (fxSAVE only).** fxSAVE's pool shares are staked in f(x)'s gauge through a Convex vault, and every fxSAVE redemption unstakes through both. Convex cannot move the shares; a fault in either contract would block redemptions.
- **Morpho oracle for fxSAVE (lending use).** The [oracle](https://etherscan.io/address/0x16931Dcc888754Ae780B153598376a6474DE4440) is a standard MorphoChainlinkOracleV2 from Morpho's factory with one input, an immutable [adapter](https://etherscan.io/address/0x9dd65b6d956e31f4dc093372d975275986695827) that returns fxSAVE's `nav()` ($1.138). That NAV is the Stability Pool's fxUSD valued at the Curve USDC/fxUSD EMA plus its USDC, both converted at Chainlink USDC/USD, per pool share, times fxSAVE's share rate. It has no cap and no market price for fxSAVE. With no USDC quote feed, a USDC price below $1 marks collateral down and liquidates borrowers early, and one above $1 overstates it by the same amount. fxSAVE, the pool and the peg oracle are upgradeable through the 3-day timelock. The same timelock, sole admin of the [peg oracle](https://etherscan.io/address/0x3eC677Ba393f2257ED0E1d37aA8442EB7F0953Fa) and the pool, can point the peg oracle at any contract as its Curve pool, or the pool's USDC at any strategy, with no bound on the price or balance either reports. No zero-delay role sets a NAV input: fxSAVE's own admin Safe controls only reward fees, the harvester and claims.
- **How that price can be overstated without moving: unbacked fxUSD.** NAV values the pool's fxUSD at the Curve EMA, and the pool accepts fxUSD deposits at exactly $1, so neither checks whether fxUSD is backed. Unbacked fxUSD from either Critical path can be swapped for the pool's USDC while the Morpho price holds or rises; the [simulated attack](#simulated-attack-unbacked-fxusd-drains-stability-pool-usdc) shows the flow and its size.
- **How that price can be pushed up: the Curve EMA.** A donation to the pool or vault adds less to any holder's collateral than it costs, and no point was found in the deposit, redeem, rebalance or peg-keeper flows where outside code runs on half-updated balances. The EMA has a 10-minute half-life, so it cannot move within one transaction, and Curve caps its input at $2. The pool is thin: about $2.6M of USDC would buy 97% of its fxUSD and put the spot price at that cap. NAV then overstates collateral by the pool's fxUSD share times the EMA premium, and a loan exceeds the collateral's true value once the overstatement passes 9.3%. At the snapshot's 20.4% fxUSD share that needs the spot held at the cap for about 9 minutes, against anyone who mints fxUSD at $1 and sells it. Depositing fxUSD into the pool raises the share at a capital cost, and with the pool all fxUSD it takes about 85 seconds. Curve's Emergency DAO Safe can remove the delay by shortening the window. In 303 daily samples the EMA stayed between 0.9992 and 1.0010.
- **What lenders can lose.** Through the EMA, up to about 47% of what they supplied if the pool is all fxUSD and the EMA reaches the cap, and about 11.5% at the snapshot mix, shared pro rata. Unbacked fxUSD has no such bound: in the simulated attack a loan at the 91.5% LLTV ended about 32% larger than its collateral's backing. Idle USDC bounds neither: borrowers can withdraw collateral against the overstated price, and anyone can supply the USDC they then borrow. The vault's cap on this market is therefore the amount at risk. Yearn OG USDC has the [public allocator](https://etherscan.io/address/0xfd32fA2ca22c76dD6E550706Ad913FC6CE91c75D) enabled with flow caps into this market at zero; a non-zero cap would let anyone pull the vault's USDC from other markets into this one.
- **LayerZero V2 (optional).** The [Ethereum adapter](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438) locks 39,200 fxUSD (0.41% of supply), matching the [Base OFT](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) supply exactly. It cannot mint Ethereum fxUSD, so a bridge failure is limited to that escrow. Releases need 20 confirmations and three required verifiers (LayerZero Labs, Twinstake, Google) plus one of three optional ones. The adapter is owned by the Operational Safe and the Base OFT by a [Base Safe (3/4)](https://basescan.org/address/0x44E4158d93ACCf19F7B97a28B88A26DfF3c3D6d2), neither behind a timelock.

## Operational Risk

f(x) is built by AladdinDAO, which was launched by a [group of known DeFi contributors and funds](https://medium.com/aladdindao/aladdindao-4e181ac5baa); the current core team is only partly public. Documentation is thorough and the published fees match onchain values. There is no disclosed legal entity. Token-holder governance is dormant: the last [Snapshot proposal](https://snapshot.org/#/fxn.eth) was FIP-30 on February 4, 2026, with four voters, so the Safes run the protocol. The one known vulnerability was fixed promptly.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| The four pools ([xstETH](https://etherscan.io/address/0x6ecfa38fee8a5277b91efda204c235814f0122e8), [xWBTC](https://etherscan.io/address/0xab709e26fa6b0a30c119d8c55b887ded24952473), [stETH short](https://etherscan.io/address/0x25707b9e6690b52c60ae6744d711cf9c1dfc1876), [WBTC short](https://etherscan.io/address/0xa0cc8162c523998856d59065faa254f87d20a5b0)) | `priceOracle()`, `UpdatePriceOracle`, `EMERGENCY_ROLE` grants | Any change | Every block |
| [Timelock](https://etherscan.io/address/0x68863fb8855b04509a835082478D6E3D0bE4E61a) | `CallScheduled`, `MinDelayChange`, role changes | Any; 3 days to react to a scheduled call | Every block |
| [ProxyAdmin](https://etherscan.io/address/0x9b54b7703551d9d0ced177a78367560a8b2edda4) | `Upgraded` on core proxies, `owner()` | Any upgrade; owner other than the timelock | Every block |
| Emergency, Operational and fxSAVE-admin Safes | `getOwners()`, `getThreshold()`, modules | Any change from 3/4, 6/9 and 6/9 | Daily |
| [PoolManager](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24) | `getPoolInfo(pool)` with the pool oracle price | Pool collateral ratio below 125%; critical below 100% | Hourly |
| PoolManager, [fxSP](https://etherscan.io/address/0x65C9A641afCEB9C0E6034e558A319488FA0FA3be) | `manage()` calls, `allocations(asset)`, strategy `totalSupply()` | Any wstETH sent to Aave; change of strategy or capacity | Hourly |
| PoolManager, ShortPoolManager | `Paused`, `UpdateBorrowStatus`, `UpdateRedeemStatus` | Any | Hourly |
| [fxUSD](https://etherscan.io/address/0x085780639CC2cACd35E474e71f4d000e2405d8f6) | `totalSupply()` against pool debt plus `legacyTotalSupply()` | Any mismatch; supply change above 50% in 24h | Daily |
| fxUSD, legacy treasuries ([wstETH](https://etherscan.io/address/0xED803540037B0ae069c93420F89Cd653B6e3Df1f), [sfrxETH](https://etherscan.io/address/0xcfEEfF214b256063110d3236ea12Db49d2dF2359)) | `legacyTotalSupply()`, `Wrap`; treasury `RoleGranted`, `UpdatePriceOracle`, `UpdateBaseTokenCap` | Legacy supply above 73.7 fxUSD; any event | Every block |
| [FxUSDPriceOracle](https://etherscan.io/address/0x3eC677Ba393f2257ED0E1d37aA8442EB7F0953Fa), [PoolConfiguration](https://etherscan.io/address/0x16b334f2644cc00b85DB1A1efF0C2C395e00C28d) | `getPrice()`, `isRedeemAllowed()`, `oracle()`, `curvePool()` | Price below $0.998 or beyond 2% of $1; oracle or Curve pool pointer change | Every 15 minutes |
| [Curve USDC/fxUSD](https://etherscan.io/address/0x5018BE882DccE5E3F2f3B0913AE2096B9b3fB61f) | `balances(0)`, `balances(1)`, `get_dy(1, 0, 1e24)` | USDC side below 2M; fxUSD side below 1M; 1M fxUSD sale more than 0.5% below par | Every 15 minutes |
| Curve USDC/fxUSD, price inputs | `price_oracle(0)`, `last_price(0)`, `ma_exp_time()`, `fee()`, `A()`; Morpho oracle `price()` against NAV with fxUSD capped at $1 | EMA above 1.005 or spot above 1.02; oracle more than 0.5% above the capped NAV; window other than 866; fee or A change. Detection only: a withdrawal may not be possible in time | Every block |
| [fxSAVE](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39) | `convertToAssets(1e18)`, `nav()`; `totalAssets()` against gauge `balanceOf(vault)` | Share rate below the last read; NAV down 0.25% in a day; mismatch above 100 fxSP | Hourly |
| fxSP | `previewRedeem(1e18)` split; fxUSD held against fxUSD `totalSupply()` | fxUSD above 50% of the pool (warning) or 90% (critical); fxSP above 95% of fxUSD supply | Hourly |
| fxSP | `Deposit` in fxUSD, `InstantRedeem`; `totalStableToken()` | fxUSD deposit above 1M followed by an instant redeem from the same address; pool USDC down 20% in an hour | Every block |
| fxSP | `redeemCoolDownPeriod()`, `instantRedeemFeeRatio()`, `stableDepegPrice()`; `NO_INSTANT_REDEEM_FEE_ROLE` grants | Any change from 3,600 seconds, 1% and $0.995; any grant | Daily |
| [Gauge](https://etherscan.io/address/0xEd92dDe3214c24Ae04F5f96927E3bE8f8DbC3289), [Convex vault](https://etherscan.io/address/0x4bFc5292DA18e32ED2354350e07e417cE4796f9C) | Gauge `manager()`, `isActive()`, `RoleGranted`, `Upgraded` | Manager set; gauge disabled; any grant or upgrade | Every block |
| [USDC strategy](https://etherscan.io/address/0xd023Aac0e2D46c93d4c6e8e2A449bF2d4687804f), Aave V3 | Strategy `totalSupply()`; USDC held by Aave's aUSDC | Aave idle USDC below $50M | Hourly |
| Chainlink [USDC/USD](https://etherscan.io/address/0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6) | `latestRoundData()` | Answer older than 25 hours (the NAV reverts at 36); price below $0.995 or above $1.005 | Every 15 minutes |
| [StETHPriceOracle](https://etherscan.io/address/0x0C5C61025f047cB7e3e85852dC8eAFd7b9a4Abfb), [WBTCPriceOracle](https://etherscan.io/address/0xb3c90e64EB6f456A5F5C17Aa99b6aecA6f4a6390) | `owner()`, `UpdateMaxPriceDeviation` | Owner other than the timelock; any change | Daily |
| [fxSAVE](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39), [Router](https://etherscan.io/address/0x33636d49fbefbe798e15e7f356e8dbef543cc708) | `RoleGranted` for admin and `CLAIM_FOR_ROLE`; `Claim(owner, receiver)`; `DiamondCut` | Any grant or facet change; receiver that is neither the owner nor the Router | Every block |
| [Morpho USDC/fxSAVE market](https://app.morpho.org/ethereum/variable/0x17f7ae1b52670010976b3fe41324cbb2b1eb7dd8f492e51764b2828371b86b84/usdc-fxsave) | `market(id)` supply and borrow; `Liquidate`; collateral withdrawals | Utilization above 95% for 24 hours; a liquidation above $250K or with bad debt; collateral withdrawn while the EMA is above 1.005 | Hourly |
| Yearn OG USDC, [public allocator](https://etherscan.io/address/0xfd32fA2ca22c76dD6E550706Ad913FC6CE91c75D) | `config(id)` cap; `flowCaps(vault, id)` | Flow cap into the market above zero; cap above the approved amount at risk | Daily |
| Morpho market, exit check | Morpho's fxSAVE balance × NAV × the pool's fxUSD share, against Curve `balances(0)` | The fxUSD leg of a full liquidation exceeds the Curve pool's USDC | Hourly |
| Morpho borrowers | `position(id, user)` for each borrower | More than $1M of debt within 1% of liquidation; Morpho holding above 60% of fxSAVE | Daily |
| [Ethereum adapter](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438), [Base OFT](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) | Escrow balance against Base `totalSupply()`; peer, library and verifier settings | Any mismatch or change | Daily |

---

## Risk Summary

### Key Risks

- **Critical: a 3-of-4 Safe can replace the price oracles with no delay.** A false price would allow unbacked minting or forced liquidations against all $17.5M of collateral, and holders get no exit window.
- **Critical: the 6-of-9 Safe can mint unbacked fxUSD with no delay.** It administers the legacy V1 treasuries outside the timelock and can wrap uncollateralized legacy tokens into fxUSD.
- **fxSAVE carries the same two paths.** It is a claim on a pool of fxUSD and USDC, so both reach it, and a Morpho lender against it has an 8.5% buffer.
- **fxSAVE turns into fxUSD under stress.** The pool was more than 99% fxUSD on 17 of 303 days; in that state the $12.6M of Morpho collateral does not fit the Curve pool.
- **The Morpho oracle does not see unbacked fxUSD.** The 6-of-9 Safe could, with no delay, swap unbacked fxUSD for most of the Stability Pool's USDC while the Morpho price holds ([simulated attack](#simulated-attack-unbacked-fxusd-drains-stability-pool-usdc)). Separately, holding the thin Curve pool's EMA up for minutes could cost lenders up to 47% of what they supplied, and Curve's 5/9 Emergency Safe can remove the delay.
- **Collateral is concentrated and partly custodial.** WBTC is 62.0% of backing and depends on its custodians.
- **One Curve pool is the exit.** It holds 3.93M USDC, selling 4M fxUSD costs 2.76%, and redemption for collateral opens only below $0.998.
- **Critical external dependencies.** Chainlink and the Curve EMA price every position and gate redemption, and Aave holds half of the Stability Pool's USDC.

### Key Strengths

- **Overcollateralized and verifiable onchain.** Collateral is 184% of supply and reconciles to the unit.
- **V2 upgrades and parameters wait 3 days.** The timelock is the sole admin of every V2 core contract except fxSAVE, and anyone can execute after the delay.
- **No admin can change the Morpho fxSAVE price quickly.** The oracle and its adapter are immutable, and every admin setting that feeds fxSAVE's NAV (the peg oracle's Curve pool, the pool's USDC strategy, and the code of all three contracts) waits 3 days. The price can still be wrong when fxUSD loses its backing; see Key Risks.
- **Broad audit coverage.** 21 reports from Secbit, Trail of Bits and OpenZeppelin, plus a $500,000 bounty.
- **Held up through a sharp contraction.** About 14.2M fxUSD of debt was rebalanced in two months without a long-pool liquidation, after 34 months in production with no disclosed loss.
- **Deep peg buffer at the snapshot.** The Stability Pool held 20.9M USDC, more than twice the fxUSD supply.
- **fxSAVE exits at NAV today.** All of Morpho's fxSAVE ($12.9M) reached USDC at 99.0% of NAV in a simulated exit, at once and inside the liquidation incentive.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Pass for both tokens. Every enumerated path to fxUSD's collateral or minting, and to the gauge and Convex vault that hold fxSAVE's Stability Pool shares, is held by the timelock or a Safe with at least 3 signers.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.0/5** - Audits 1.5, Historical 2.5. Twenty-one reports from three reputable firms and a $500,000 bounty, held off 1.0 by the bounty size, a complex surface and an unaudited April 2026 access-control change. More than two years in production with no loss, but TVL of $29.3M sits in the $10M to $50M band after an 89% fall from the peak. fxSAVE alone scores the same: its launch code is covered by two firms, and 21 months with $25.2M also gives 2.5.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.17/5** - Governance 4.0, Programmability 1.5, Dependencies 4.0. Governance takes the rubric's row 4 for the weakest path: a 3/4 Safe with a zero-delay power to replace pool oracles, alongside a 6/9 Safe's zero-delay legacy mint, even though V2 upgrades wait 3 days. Operations are onchain with keeper dependence. Chainlink, Curve, WBTC custody and Aave are each critical to pricing, exits or backing. fxSAVE sits under the same Safes and adds a zero-delay 6/9 admin limited to matured claims and reward fees, plus timelocked staking custody, so it scores the same.

#### Category 3: Funds Management (Weight: 30%)

**Score: 1.75/5** - Collateralization 2.0, Provability 1.5. Backing is 184% in wstETH and WBTC, fully onchain, with WBTC's custodial BTC and the option to move collateral into Aave keeping it off 1.0. Reserves and share prices are verifiable in real time; only WBTC's backing needs an offchain check. fxSAVE holds only fxUSD and USDC, so it scores no worse than fxUSD.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 3.0/5** - The exit is market-based. One $6.51M Curve pool absorbs 3M fxUSD within 0.10% of par, but 4M costs 2.76% and collateral redemption is closed at par. fxUSD sets this score. fxSAVE redeems at NAV within an hour or for 1% but pays out fxUSD when the pool is all fxUSD; scored alone at the snapshot mix it would get 2.5 (2.37 overall), and with the pool mostly fxUSD it scores as fxUSD.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.5/5** - Good documentation and a known builder, against a partly anonymous team, no disclosed legal entity and dormant token-holder governance.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.0 | 20% | 0.400 |
| Centralization & Control | 3.17 | 30% | 0.950 |
| Funds Management | 1.75 | 30% | 0.525 |
| Liquidity Risk | 3.0 | 15% | 0.450 |
| Operational Risk | 2.5 | 5% | 0.125 |
| **Final Score** | | | **2.45/5.0** |

### Risk Tier

**Final Risk Tier: Low Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| March 29, 2026 | 2.5 | Initial assessment |
| May 13, 2026 | 2.2 | A 3-day timelock took ownership of the ProxyAdmin on April 20, 2026; supply rose from 18.1M to 53.9M. Governance 4.0 → 2.5; Historical 2.5 → 2.0. |
| [August 15, 2026](https://github.com/yearn/risk-score/pull/352) | 2.15 | Both price oracles were still owned by the Operational Safe outside the timelock; active collateral corrected to wstETH and WBTC only. Historical 2.0 → 1.5; Governance 2.5 → 3.0. |
| [December 5, 2026](https://github.com/yearn/risk-score/pull/539) | 2.50 | Immediate pool-oracle replacement by the Emergency Safe and fxSAVE redemption control identified; TVL fell 77.8% to $27.0M. Governance 3.0 → 4.5; Historical 1.5 → 2.5; Dependencies 3.0 → 4.0. |
| [December 20, 2026](https://github.com/yearn/risk-score/pull/645) | 2.45 | Supply 9.52M, collateralization 184%; no role, proxy, Safe or oracle change. Found a zero-delay unbacked-mint path through the legacy V1 treasuries held by the Operational Safe (6/9); a simulation on a mainnet fork showed that fxUSD could take 17.3M of the Stability Pool's USDC while fxSAVE's NAV and the Morpho price rose. Governance 4.5 → 4.0: rescored under the weakest-path row rule (3/4 Safe with zero delay is row 4), no onchain change. Report now covers fxUSD and fxSAVE (Morpho collateral for Yearn OG USDC), each category scored on the weaker token; no score change. |
