# Protocol Risk Assessment: Tangent — sUSG

- **Assessment Date:** November 24, 2026 (Updated: December 11, 2026)
- **Token:** sUSG (Savings USG)
- **Chain:** Ethereum
- **Token Address:** [`0xf17d6f98a5c6eaa99d149079984119e0a4ef6900`](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900)
- **Final Score: 3.40/5.0**

> **Snapshot provenance:** The original assessment and liquidation stress use Ethereum block [26,482,155](https://etherscan.io/block/26482155) (hash `0x63f4ecefc7275d81eaa3d8a36eeeeacbdf50ffeb9e090e763a3efe6d33d84a0d`, November 24, 2026 02:54:59 UTC). The December 11 onchain refresh uses block [26,607,775](https://etherscan.io/block/26607775) (hash `0x8c1b5cbd398e05ffff7854bd9e15ff321a8c66e9f3b30fa80da973f1e8f6b5ca`, 15:09:11 UTC). The 86% LLTV sizing appendix uses a separate December 11 block and fork. The TVL series uses DeFiLlama's own timestamps.

## Overview + Links

sUSG is the savings token for **USG** ("Tangent USD"), the overcollateralized CDP stablecoin issued by [Tangent Finance](https://docs.tangent.finance/docs/overview). sUSG is an unmodified **Yearn V3 vault (API 3.0.4)** deployed by the official [Yearn v3.0.4 Vault Factory](https://etherscan.io/address/0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F) ([docs](https://docs.tangent.finance/docs/usg/susg)). Users deposit USG and receive sUSG instantly, with no fee or cooldown. The vault has **no strategies**: all USG stays idle in the vault.

**Yield source:** The docs say [25% of protocol revenues](https://docs.tangent.finance/docs/usg/financial_flows) fund sUSG. Onchain, yield is a **discretionary weekly top-up**: the Protocol Revenues Treasury Safe ([`0x536d4e9C0944dE2aC6657d610Aa99fA5e97Ce493`](https://etherscan.io/address/0x536d4e9C0944dE2aC6657d610Aa99fA5e97Ce493), 2/3) transfers a round-number amount of USG into the vault and calls `process_report(vault)` in the same Safe transaction (example: [`0xdbaabb9e725b596db4673cf26035f50bd8f6d18ad6c350463ff5a30d216bcdc8`](https://etherscan.io/tx/0xdbaabb9e725b596db4673cf26035f50bd8f6d18ad6c350463ff5a30d216bcdc8)). The gain unlocks linearly over `profitMaxUnlockTime = 604800` (7 days). There have been 29 reports since May 25, 2026, totalling 53,864 USG with **zero losses**. Price per share grew from 1.052470 to 1.059020 over the last 30 days, about **7.8% annualized**.

**USG backing:** USG is minted against Curve, Convex, Stake DAO and f(x) LP collateral in Tangent's isolated markets. It is defended by crvUSD-style [Peg Keepers](https://docs.tangent.finance/docs/usg/peg_keepers), a price-dependent [interest rate](https://docs.tangent.finance/docs/usg/Rewards&interest_rate/interest_rate_model) and a [rewards deduction](https://docs.tangent.finance/docs/usg/Rewards&interest_rate/rewards_deduction_model) model. USG **has no redemption mechanism** ([docs](https://docs.tangent.finance/docs/usg/peg-stability)). The docs state that USG and its infrastructure are "currently undergoing beta testing" ([overview](https://docs.tangent.finance/docs/usg/overview_usg)).

**Assessment scope (issue [#580](https://github.com/yearn/risk-score/issues/580)):** Evaluate sUSG as collateral in a lending market, for example an sUSG/USDC Morpho market, including pricing and oracle design. See [Use as Lending Collateral: Pricing and Oracle](#use-as-lending-collateral-pricing-and-oracle).

**December 11 refresh**

| Metric | Value | Source |
|--------|-------|--------|
| Tangent TVL (DeFiLlama) | **$1,847,575** at 14:44:11 UTC. The September 23 peak was $4,807,810. | [DeFiLlama series](https://api.llama.fi/protocol/tangent-finance) |
| sUSG vault assets | **923,816.73 USG**, all idle, worth about **$919,694** at the Tangent USG mark of $0.995537 | [Vault](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900#readContract) · [USG oracle](https://etherscan.io/address/0x970b2f2cec66f92de81dae6af363d1d135dd2f97#readContract) |
| Tangent market debt and collateral | 2,331,901 USG debt across the same 21 markets, $2,779,148 of oracle-valued collateral and 119.2% coverage at par. All `badDebt()` values were zero. | [MarketViewer](https://etherscan.io/address/0x05aFEe1B483DdA7273be250f93219b607EA2477D#readContract) · [MarketCreator](https://etherscan.io/address/0x214C8A1023B30032a2Eded109146658C6D6F2781#events) |
| Resupply reUSD collateral exposure | Three LP markets with 322,253 USG of debt (13.8% of Tangent market debt) | [reUSD/scrvUSD](https://etherscan.io/address/0x161d6fa48b0e0152763c3929a3813bd177fc099f#readContract) · [reUSD/sDOLA](https://etherscan.io/address/0x244c24c94d5bbdba43c408b702ded98e436df721#readContract) · [reUSD/fxUSD](https://etherscan.io/address/0xa63ded87df22ee573567ad1dd87d0a71c8fcd380#readContract) |

Both Peg Keepers still held 1.5M USG each with zero recorded debt on December 11. They are Peg Keeper V2. `price_deviation()` was $1, `action_delay` was 12 seconds, and `provide_allowed` was 0. The December 11 reads also confirmed the Admin Safe still owns USG and manages sUSG roles with a 3-of-5 threshold and no enabled modules. The vault withdrawal-limit module remained unset. The IRCalculator still pointed to the Tangent USG aggregator. The assessed Frax USDC custodian retained its frxUSD minter permission but held zero USDC in `totalAssets()`. [Admin Safe](https://etherscan.io/address/0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca#readProxyContract) · [sUSG](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900#readContract) · [IRCalculator](https://etherscan.io/address/0xB4e1d3bBd2843263d58B4D648C599512cea6e88b#readContract) · [frxUSD](https://etherscan.io/address/0xCAcd6fd266aF91b8AeD52aCCc382b4e165586E29#readProxyContract) · [Frax USDC custodian](https://etherscan.io/address/0x4F95C5bA0C7c69FB2f9340E190cCeE890B3bd87c#readProxyContract)

**November 24 baseline**

| Metric | Value | Source |
|--------|-------|--------|
| sUSG `totalAssets()` | 1,107,771.72 USG | [sUSG](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900#readContract) |
| sUSG `totalSupply()` | 1,046,034.47 sUSG | same |
| `pricePerShare()` | 1.059020 USG | same |
| `totalIdle()` / `totalDebt()` | 1,107,771.72 / 0 (100% idle) | same |
| `accountant()` | `0x0000000000000000000000000000000000000000` (no fees) | same |
| Factory protocol fee | 0 bps (`protocol_fee_config`) | [Factory](https://etherscan.io/address/0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F#readContract) |
| `deposit_limit()` | `type(uint256).max` (unlimited) | sUSG |
| USG `totalSupply()` | 5,652,556.14 USG | [USG](https://etherscan.io/address/0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1#readContract) |
| USG held idle by the two Peg Keepers | 3,000,000 USG (1,500,000 each), `debt() = 0` | [PK-USDC](https://etherscan.io/address/0xf89615f75c8161dc185c03020240905f6b66bad9#readContract), [PK-frxUSD](https://etherscan.io/address/0x8a7f16508d1e8b48bdf36023f378cc04d9506d4e#readContract) |
| Total market debt (21 markets) | 2,652,730 USG | [MarketViewer](https://etherscan.io/address/0x05aFEe1B483DdA7273be250f93219b607EA2477D#readContract) `totalDebt(market)` |
| Market collateral (Tangent oracles) | $3,316,335 (125.0% coverage with USG debt valued at $1) | per-market `totalCollateral()` × `collatOracle().latestAnswer(true)` |
| USG price (Tangent aggregator) | **$0.994763** | [USG Oracle](https://etherscan.io/address/0x970b2f2cec66f92de81dae6af363d1d135dd2f97#readContract) `price()` |
| DeFiLlama TVL (Tangent Finance) | $2,422,903 (daily point for November 24, 2026 00:00 UTC; peak $4,807,810 on September 23, 2026) | [DeFiLlama](https://defillama.com/protocol/tangent-finance) |

USG supply minus the 3.0M idle Peg Keeper balance is 2,652,556 USG, which matches total market debt (2,652,730 USG) within accrued interest. The November 24 DeFiLlama TVL of $2.42M is lower than the $3.32M of collateral valued by Tangent's own market oracles. The [DeFiLlama adapter](https://github.com/DefiLlama/DefiLlama-Adapters/blob/main/projects/tangent-finance/index.js) discovers all 21 markets from MarketCreator events, and DeFiLlama prices the collateral tokens at $3.32M in total. The gap comes from the adapter's `stakingProxyVault` path. Reproducing that logic at the snapshot returns a balance of 0 for both Convex FXN markets: fxUSD/USDC ($800,524) and reUSD/fxUSD ($113,472). $3.32M minus those $0.91M is about $2.40M, which matches DeFiLlama's TVL.

**Links:**

- [Protocol Documentation](https://docs.tangent.finance/)
- [sUSG docs](https://docs.tangent.finance/docs/usg/susg)
- [App (stake)](https://app.tangent.finance/stake)
- [GitHub — tangent-contracts](https://github.com/Tangent-labs/tangent-contracts)
- [Audits page](https://docs.tangent.finance/docs/faq/audits)
- [Contracts page](https://docs.tangent.finance/docs/faq/contracts)
- [Oracles docs](https://docs.tangent.finance/docs/usg/oracle)
- [DeFiLlama](https://defillama.com/protocol/tangent-finance)
- [Snapshot governance](https://snapshot.box/#/s:tangent-finance.eth)

## Contract Addresses

### sUSG and USG core

| Contract | Address | Notes |
|----------|---------|-------|
| sUSG (Yearn V3 vault, minimal proxy) | [`0xf17d6f98a5c6eaa99d149079984119e0a4ef6900`](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900) | Deployed February 16, 2026 ([tx](https://etherscan.io/tx/0x57d3797eb3d2aee49058ec42f63dfaaa3eba363369bd31e0772314f5b6aab5f5)); `FACTORY()` = Yearn 3.0.4 factory |
| Yearn V3.0.4 vault implementation | [`0xd8063123BBA3B480569244AE66BFE72B6c84b00d`](https://etherscan.io/address/0xd8063123BBA3B480569244AE66BFE72B6c84b00d) | Factory `vault_original()`; immutable |
| Yearn v3.0.4 Vault Factory | [`0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F`](https://etherscan.io/address/0x770D0d1Fb036483Ed4AbB6d53c1C88fb277D812F) | `governance()` = [`0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52`](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52) (Yearn); can set a protocol fee, but with no accountant the fee base is zero |
| USG | [`0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1`](https://etherscan.io/address/0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1) | Not upgradeable; `owner()` = Admin Safe; deployed February 12, 2026 ([tx](https://etherscan.io/tx/0xeae86c6a45b049ab20cb3d7e13b6dcd39e2a5b4b47ac05d79a35cf7c2018a1ed)) |
| ControlTower | [`0xf3f7669dceed2f985815011c19ed68f667267215`](https://etherscan.io/address/0xf3f7669dceed2f985815011c19ed68f667267215) | Market creator, pauser, position migrator and fee treasury registry; `owner()` = Admin Safe |
| MarketCreator | [`0x214C8A1023B30032a2Eded109146658C6D6F2781`](https://etherscan.io/address/0x214C8A1023B30032a2Eded109146658C6D6F2781) | Only active market creator; `owner()` = Admin Safe |
| IRCalculator | [`0xB4e1d3bBd2843263d58B4D648C599512cea6e88b`](https://etherscan.io/address/0xB4e1d3bBd2843263d58B4D648C599512cea6e88b) | Only `isIRProducer`; `mintIR()` mints accrued interest to the fee treasury. The Admin Safe can replace its `USGOracle()`. |
| RewardAccumulator | [`0x1461D76aA1C9c523398301D9174098c6D53ce639`](https://etherscan.io/address/0x1461D76aA1C9c523398301D9174098c6D53ce639) | Splits collateral rewards; `owner()` = Admin Safe |
| MarketViewer | [`0x05aFEe1B483DdA7273be250f93219b607EA2477D`](https://etherscan.io/address/0x05aFEe1B483DdA7273be250f93219b607EA2477D) | Read-only helper |
| ZappingProxy | [`0xa9e0021d8917c51f496823605d218d7e78719c99`](https://etherscan.io/address/0xa9e0021d8917c51f496823605d218d7e78719c99) | Swap router used by zaps, leverage and liquidations |
| PauserProxy | [`0x10b1f36452e27f08b0b5747f577ff816b0e6b5fa`](https://etherscan.io/address/0x10b1f36452e27f08b0b5747f577ff816b0e6b5fa) | `pauser()` = [`0xe08c2512F87cF63fb7D2325EDd08aEC7920aC2f6`](https://etherscan.io/address/0xe08c2512F87cF63fb7D2325EDd08aEC7920aC2f6), `emergencyPauser()` = [`0x433a2561E1A7c2bE3DA5bD8F853093Fc9e5C0F14`](https://etherscan.io/address/0x433a2561E1A7c2bE3DA5bD8F853093Fc9e5C0F14) |
| USG Oracle (AggregatorStablePriceV3) | [`0x970b2f2cec66f92de81dae6af363d1d135dd2f97`](https://etherscan.io/address/0x970b2f2cec66f92de81dae6af363d1d135dd2f97) | Curve LlamaLend-style aggregator over 2 pools; `admin()` = Admin Safe |
| Peg Keeper Regulator | [`0x887706612730b7a227f3bffd8c9a6e6c3cb3f19e`](https://etherscan.io/address/0x887706612730b7a227f3bffd8c9a6e6c3cb3f19e) | `admin()` and `emergency_admin()` = Admin Safe; `fee_receiver()` = PRT Safe. On December 11, `price_deviation()` = 1e18, `worst_price_threshold()` = 9e14, `is_killed()` = 0 |
| Peg Keeper V2 — USDC | [`0xf89615f75c8161dc185c03020240905f6b66bad9`](https://etherscan.io/address/0xf89615f75c8161dc185c03020240905f6b66bad9) | Pool [USG/USDC](https://etherscan.io/address/0x97BA10115da528c113462EDE9C20D7adc806D93f). `debt()` = 0; `action_delay` = 12 seconds |
| Peg Keeper V2 — frxUSD | [`0x8a7f16508d1e8b48bdf36023f378cc04d9506d4e`](https://etherscan.io/address/0x8a7f16508d1e8b48bdf36023f378cc04d9506d4e) | Pool [USG/frxUSD](https://etherscan.io/address/0xEfc056790bb19702b2164ec6Ea6bA3AE01d81195). `debt()` = 0; `action_delay` = 12 seconds |

### Governance and treasuries

| Safe | Address | Threshold | Role |
|------|---------|-----------|------|
| Admin / DAO Treasury | [`0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca`](https://etherscan.io/address/0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca) | **3/5**, Safe 1.4.1, no modules, no guard | Owner of USG, ControlTower, MarketCreator, all 21 markets, IRCalculator, RewardAccumulator, PauserProxy, USG Oracle, Peg Keepers and Regulator; sUSG `role_manager` and `DEPOSIT_LIMIT_MANAGER` |
| Protocol Revenues Treasury (PRT) | [`0x536d4e9C0944dE2aC6657d610Aa99fA5e97Ce493`](https://etherscan.io/address/0x536d4e9C0944dE2aC6657d610Aa99fA5e97Ce493) | **2/3**, Safe 1.4.1, no modules, no guard | ControlTower `feeTreasury()`; sUSG `REPORTING_MANAGER`; funds sUSG yield |
| Protocol Owned Deployments (POD) | [`0xd2c46b4c28f4b7976d9f87687863c46bb2f71dbb`](https://etherscan.io/address/0xd2c46b4c28f4b7976d9f87687863c46bb2f71dbb) | 3/6, Safe 1.3.0 | Protocol-owned liquidity ([docs](https://docs.tangent.finance/docs/dao/dao_wallets)) |
| Operations Treasury (OT) | [`0x0af815364bd9e9e60f3d2d3bac1320b77d3e35f7`](https://etherscan.io/address/0x0af815364bd9e9e60f3d2d3bac1320b77d3e35f7) | 3/6, Safe 1.3.0 | Operating funds |

All three PRT signers are also Admin Safe signers, and the POD and OT Safes share the five Admin signers plus one more. The Safes are therefore one signer group, not independent checks. The docs do not name the signers. Tangent's Admin Safe can exercise its protocol permissions without a timelock. The [governance docs](https://docs.tangent.finance/docs/dao/governance) say only that governance runs through `vsTAN` Snapshot votes and will "be completed with further info before `TAN`'s TGE". Snapshot votes are not enforced onchain.

### USG markets (all minters and burners)

All 21 markets were created by MarketCreator [`0x214C8A1023B30032a2Eded109146658C6D6F2781`](https://etherscan.io/address/0x214C8A1023B30032a2Eded109146658C6D6F2781) (creation events between blocks 25,036,864 and 26,442,041). Each has `USG.isMinter = true` and `USG.isBurner = true`, and `owner()` = Admin Safe. The table gives November 24 debt and collateral, with collateral valued by each market's `collatOracle`. Its reUSD pairs use Resupply's token.

| Market | Address | Debt (USG) | Collateral (USD) | Debt / collateral | `maxLTV` / LT |
|--------|---------|-----------:|-----------------:|------------------:|---------------|
| Convex FXN — fxUSD/USDC | [`0x849cf82e0ebcfeab8270cc5a3ea3b26cd481b754`](https://etherscan.io/address/0x849cf82e0ebcfeab8270cc5a3ea3b26cd481b754) | 707,520 | 800,524 | 88.4% | 90% / 91.25% |
| Stake DAO — BOLD/USDC | [`0xc9c80e8481c2b6f979afc155bc3f979cfad19c56`](https://etherscan.io/address/0xc9c80e8481c2b6f979afc155bc3f979cfad19c56) | 499,748 | 577,569 | 86.5% | 90% / 91.25% |
| Stake DAO — reUSD/scrvUSD | [`0x161d6fa48b0e0152763c3929a3813bd177fc099f`](https://etherscan.io/address/0x161d6fa48b0e0152763c3929a3813bd177fc099f) | 354,263 | 466,809 | 75.9% | 84% / 85% |
| Stake DAO — msETH/WETH | [`0x7b1b38cad63b0715a0adfeeb75e46431b48e73b6`](https://etherscan.io/address/0x7b1b38cad63b0715a0adfeeb75e46431b48e73b6) | 244,693 | 413,341 | 59.2% | 72% / 76% |
| Stake DAO — USDT/crvUSD | [`0xaed9bcae0831caf4a45739ec7910cedf2ac5d9a1`](https://etherscan.io/address/0xaed9bcae0831caf4a45739ec7910cedf2ac5d9a1) | 163,442 | 212,009 | 77.1% | 84% / 85.25% |
| Curve Gauge — PYUSD/USDC | [`0x4742a56668fbacbc11087f516c4b01ebc48f716f`](https://etherscan.io/address/0x4742a56668fbacbc11087f516c4b01ebc48f716f) | 139,913 | 155,510 | 90.0% | 90% / 91.5% |
| Curve Gauge — RLUSD/USDC | [`0xbffbd9c9ac1645285d017a69885304831e8b9b71`](https://etherscan.io/address/0xbffbd9c9ac1645285d017a69885304831e8b9b71) | 117,021 | 138,311 | 84.6% | 90% / 91.5% |
| Stake DAO — PYUSD/crvUSD | [`0xf9fbb128d4569bfc6f97124e13ae32cd6fb6a48b`](https://etherscan.io/address/0xf9fbb128d4569bfc6f97124e13ae32cd6fb6a48b) | 109,070 | 138,383 | 78.8% | 84% / 85.25% |
| Stake DAO — reUSD/sDOLA | [`0x244c24c94d5bbdba43c408b702ded98e436df721`](https://etherscan.io/address/0x244c24c94d5bbdba43c408b702ded98e436df721) | 97,356 | 121,609 | 80.1% | 84% / 85% |
| Convex FXN — reUSD/fxUSD | [`0xa63ded87df22ee573567ad1dd87d0a71c8fcd380`](https://etherscan.io/address/0xa63ded87df22ee573567ad1dd87d0a71c8fcd380) | 94,766 | 113,472 | 83.5% | 84% / 85% |
| Stake DAO — frxUSD/sDOLA | [`0xd3d29a8752fc40d64a20bbc043147077570c1785`](https://etherscan.io/address/0xd3d29a8752fc40d64a20bbc043147077570c1785) | 85,868 | 103,940 | 82.6% | 84% / 85.25% |
| Stake DAO — frxUSD/sUSDS | [`0xd2c7257efe28a1b1446904a371e3d51e1c2f7e0e`](https://etherscan.io/address/0xd2c7257efe28a1b1446904a371e3d51e1c2f7e0e) | 22,495 | 50,513 | 44.5% | 90% / 91.25% |
| Stake DAO — frxUSD/crvUSD | [`0xe1065be419cacaf05477ea77a32cb33e8bcbc7da`](https://etherscan.io/address/0xe1065be419cacaf05477ea77a32cb33e8bcbc7da) | 5,819 | 7,415 | 78.5% | 84% / 85.25% |
| Stake DAO — frxUSD/OUSD | [`0x56dbc69208044748af4d33392e25fc9336f11931`](https://etherscan.io/address/0x56dbc69208044748af4d33392e25fc9336f11931) | 5,592 | 6,753 | 82.8% | 87.5% / 88.75% |
| Stake DAO — CVX/ETH | [`0xe4622622bfb74dce6019d5d41150d8824b83bf9a`](https://etherscan.io/address/0xe4622622bfb74dce6019d5d41150d8824b83bf9a) | 5,165 | 10,073 | 51.3% | 64% / 68% |
| Stake DAO — frxUSD/scrvUSD | [`0x5c996574270f439bfff5b7647ee92c1879d35a4b`](https://etherscan.io/address/0x5c996574270f439bfff5b7647ee92c1879d35a4b) | 0 | 2 | — | 84% / 85.25% |
| Stake DAO — eUSD/USDC | [`0xa6069a4a53b564eb0a312e08f5af19ae2ba5d67e`](https://etherscan.io/address/0xa6069a4a53b564eb0a312e08f5af19ae2ba5d67e) | 0 | 4 | — | 87.5% / 88.75% |
| Stake DAO — msETH/OETH | [`0x2b2962931433fe137fd17cf62df4b9ec84a7de00`](https://etherscan.io/address/0x2b2962931433fe137fd17cf62df4b9ec84a7de00) | 0 | ~1 | — | 72% / 76% (`maxMarketDebt` = 0) |
| Stake DAO — cbBTC/WBTC | [`0x4903f0d3698ddc5ca66040b235de0a2126a41437`](https://etherscan.io/address/0x4903f0d3698ddc5ca66040b235de0a2126a41437) | 0 | ~95 | — | 78% / 82% |
| Stake DAO — frxUSD/DUSD | [`0x420d2d75c69331df6ce4a1a74067d68e82670e13`](https://etherscan.io/address/0x420d2d75c69331df6ce4a1a74067d68e82670e13) | 0 | ~1 | — | 84% / 85.25% (`maxMarketDebt` = 0) |
| Stake DAO — crvUSD/ETH/CRV | [`0xb4edf0dd81b2ad31703b61da098401d0c83607bf`](https://etherscan.io/address/0xb4edf0dd81b2ad31703b61da098401d0c83607bf) | 0 | ~1 | — | 68% / 72% (`maxMarketDebt` = 0) |
| **Total** | | **2,652,730** | **3,316,335** | **80.0%** | |

The debt-to-collateral column values each USG of debt at $1, as Tangent does in its health checks. `badDebt()` is 0 in every market. The [contracts page](https://docs.tangent.finance/docs/faq/contracts) lists only the first 12 markets, and several oracle addresses it lists differ from the onchain `collatOracle()`. For example, the frxUSD/sUSDS market reads [`0x7Ee47D8440928AD1964581bc46819AFc46B899Ac`](https://etherscan.io/address/0x7Ee47D8440928AD1964581bc46819AFc46B899Ac), not the documented [`0x3ccd01e66172b2c1b3c17f485b7f2987ae94da6a`](https://etherscan.io/address/0x3ccd01e66172b2c1b3c17f485b7f2987ae94da6a). Use onchain getters, not the docs page, for monitoring.

**Pause state:** On November 24, 20 of the 21 markets had deposit, borrow and leverage paused (`getPausedSettings() = (1,1,1)`); only PYUSD/crvUSD was not paused. The pause came from the PauserProxy at blocks 26,481,759–26,481,760 (01:35 UTC), about 80 minutes before the snapshot, and still held at block 26,482,203. 17 markets were unpaused at block [26,483,983](https://etherscan.io/tx/0x524590395bdc3d5642e8e1ee6dcab39a5c270176d9b7c319f1595f1eb634123f) (09:01 UTC), about 7.4 hours after the pause. The two Convex FXN markets (fxUSD/USDC, the largest by debt, and reUSD/fxUSD) stayed paused until block [26,484,343](https://etherscan.io/tx/0xb358b6defd951af0ded7051090b22426174ce828f0342a0d0de3b242ea50824b) (10:13 UTC). msETH/WETH and msETH/OETH were paused again at block [26,484,030](https://etherscan.io/tx/0x10868e239618166c4d04b8f528fb271ce0daa0714ef71690b2e6b005ed89da32) (09:10 UTC), and they and crvUSD/ETH/CRV (never unpaused) were still paused at block 26,492,000 (November 25, 2026 11:49 UTC). After the other markets reopened, the Admin Safe raised BOLD/USDC `maxMarketDebt` from 500,000 to 600,000 USG at block 26,484,449 (10:34 UTC, [tx](https://etherscan.io/tx/0xb58ebfc5d7c8792365f1c5ac9ed306ac4d170847036c54598d2153689a3d92b6)). This pattern is consistent with maintenance pauses, but Tangent has not published a reason. `PauseTrigger` history shows about a dozen earlier pause/unpause cycles since June 2026, each reversed within minutes to about 30 hours. Pauses do not block `repay`, `withdraw` or liquidation, and they do not affect sUSG deposits or withdrawals.

## Audits and Due Diligence Disclosures <span id="audits-and-due-diligence-disclosures"></span>

| Auditor | Dates | Scope | Findings | Report |
|---------|-------|-------|----------|--------|
| Egis Security | Report dated August 6, 2025 (commit `eb2a2ea3`) | USG markets, oracles, utilities | 0 Critical, 0 High, 2 Medium, 9 Low | [PDF](https://drive.google.com/file/d/1K4rHyRfI4XWMtEfNe8ykLQu_DYuHxJ-U/view) |
| Sherlock (public contest) | August 28 – September 11, 2025 (audited `d0fe823a`, final `99803b6a`) | Markets, oracles, USG, TAN, vsTAN, WStable, ControlTower, IRCalculator, MarketCreator, Migratoor, RewardAccumulator, ZappingProxy | 2 High, 14 Medium; 0 left unfixed and unacknowledged | [PDF](https://github.com/sherlock-protocol/sherlock-reports/blob/main/audits/2025.09.11%20-%20Final%20-%20USG%20-%20Tangent%20Audit%20Report.pdf) |
| Pashov Audit Group | October 30 – November 12, 2025 (review `687d78d7`, fixes `fc8a8f82`) | Same scope as Sherlock | 23 findings: 3 Medium (resolved), 20 Low (15 resolved, 5 acknowledged) | [PDF](https://github.com/pashov/audits/blob/master/team/pdf/Tangent-security-review_2025-10-30.pdf) |
| Pashov Audit Group | December 8–10, 2025 (review `6fdbf129`, fixes `b79c0f17`) | CurveGauge and Stake DAO markets, USG, ControlTower, IRCalculator, Migratoor, MarketCreator, RewardAccumulator, market core | 2 Medium (resolved), 8 Low (6 resolved, 2 acknowledged) | [PDF](https://github.com/pashov/audits/blob/master/team/pdf/Tangent-security-review_2025-12-08.pdf) |
| Zerocool (AI review) | Not stated | Not stated | Not stated | [Link](https://app.zerocool.ai/share/LazsB_w5GNqH-GQWkZTOTZ6JkOAxbusdcMRrirDEHVg?finding=M-01) |

- **sUSG vault code** is the standard Yearn V3.0.4 vault, covered by Yearn's V3 audits ([Yearn V3 audits](https://github.com/yearn/yearn-vaults-v3/tree/master/audits)). Tangent did not modify it.
- **Not in any Tangent audit scope:** the Peg Keeper V2, Peg Keeper Regulator and AggregatorStablePriceV3 contracts (Vyper forks of [crvUSD](https://docs.curve.finance/developer/crvusd/pegkeepers/peg-keeper-v2/) code), the PauserProxy and the MarketViewer.
- **Deployed source vs. audited commits:** Each deployed contract's Etherscan-verified source was compared file by file with the public [repository](https://github.com/Tangent-labs/tangent-contracts). This is a source-level check; compiled bytecode was not compared. USG, ControlTower, ZappingProxy and MarketViewer are identical to the last audited fix commit `b79c0f17` (Pashov, December 2025). All five market implementations registered in MarketCreator (three of which back the 21 live markets), IRCalculator and MarketCreator are identical to the later commit [`ccaf937d`](https://github.com/Tangent-labs/tangent-contracts/commit/ccaf937d5376fd8fee7e16cf74dd7bddf335e0ac) ("Audit zero cool protocol", February 25, 2026). That commit applies the Zerocool AI-review fixes: a zero-address deposit check, a zero-share repay check, and a `try/catch` around `USGOracle.price_w()` in IRCalculator that keeps the prior rate if the USG oracle reverts. RewardAccumulator matches [`9bc9156`](https://github.com/Tangent-labs/tangent-contracts/commit/9bc9156) (March 30, 2026). The October 2025 Pashov report says commit `ccaf937d` was reviewed after the audit, but it describes only a `RewardNotified` underflow guard. In the repository that guard lands in `9bc9156`, while `ccaf937d` carries the market and IRCalculator changes above. No published report describes a human review of those market and IRCalculator changes. The Peg Keeper, Regulator and aggregator Vyper sources match the repository. PauserProxy and the Morpho adapters are not in the public repository.
- **Audit findings relevant to USG backing:** Sherlock M-3 was acknowledged with no fix planned. Tangent compares USD-valued collateral against nominal USG debt in borrowing limits and liquidation eligibility. The largest market's deployed implementation still does this in `_verifyMaxLTV` and `liquidate`. Below $1, positions can become eligible for liquidation earlier than their mark-to-market LTV implies, and liquidators can buy USG for less than the contract assumes. Above $1, eligibility can come later while liquidators must pay more for the USG they repay. [Sherlock audit, M-3](https://github.com/sherlock-protocol/sherlock-reports/blob/main/audits/2025.09.11%20-%20Final%20-%20USG%20-%20Tangent%20Audit%20Report.pdf) · [Deployed market implementation](https://etherscan.io/address/0xa6c6193abaf2f1b72ed251984d391eaac7c31e77#code)
- **Complexity:** High. There are 21 cloned markets across three deployed implementations ([StakeDaoVaultV2Market](https://etherscan.io/address/0xbce94d131b288590f1ef1f62622865ba1fa514e4#code) ×17, [ConvexFxnLPMarket](https://etherscan.io/address/0xa6c6193abaf2f1b72ed251984d391eaac7c31e77#code) ×2, [CurveGaugeMarket](https://etherscan.io/address/0xd7a63e1ffff888488db275189078282da8a4e638#code) ×2); MarketCreator also registers [ConvexCrvLPMarket](https://etherscan.io/address/0x68e75bFC46FE4cD2eaa1cEB1fD68990916A0ebfB#code) and [BasicERC20Market](https://etherscan.io/address/0xb10Ec742bc530B4FD5484F6364993d9bD98642b8#code), which no live market uses. The system also has collateral wrappers (Convex, Stake DAO, Curve gauges), per-market oracles, leverage and zap routing, migrations, peg keepers and an IR engine.

### Bug Bounty

No bug bounty program was found. Neither the docs nor the repository lists one, and `https://immunefi.com/bug-bounty/tangent/` returns 404. The protocol does not appear in the [SEAL Safe Harbor](https://safeharbor.securityalliance.org/) registry.

## Historical Track Record

- **Deployment:** USG was deployed February 12, 2026 and sUSG on February 16, 2026. DeFiLlama records the first TVL on May 25, 2026 ($293,506), the same day as the first sUSG report. That is about **6 months** of meaningful usage.
- **TVL:** DeFiLlama TVL peaked at $4.81M on September 23, 2026 and reached $1.85M on December 11, about 62% below peak. sUSG held 923,817 USG on December 11, down 16.6% from the November 24 snapshot. [DeFiLlama series](https://api.llama.fi/protocol/tangent-finance) · [sUSG vault](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900#readContract)
- **Predecessor exploit:** The team previously built [Convergence](https://docs.tangent.finance/docs/faq/history). In August 2024 a `CvxRewardDistributor` bug allowed an unauthorized mint of all CVG staking emissions, sending CVG to zero ([post-mortem](https://medium.com/@cvg_wireshark/post-mortem-08-01-2024-e80a49d108a0)). Tangent is the DAO-voted pivot after that exploit. No Tangent incident is known.
- **USG peg history:** USG has traded **below $1 continuously since about June 2026**. The aggregator price stayed between $0.9936 and $0.9970 from June to November.

| Date (approx.) | Block | USG aggregator price | USG supply | sUSG `totalAssets` | sUSG PPS |
|----------------|------:|---------------------:|-----------:|-------------------:|---------:|
| March 28, 2026 | 24,754,155 | 1.000000 | 40,000,000 | 0 | 1.000000 |
| May 28, 2026 | 25,186,155 | 0.999691 | 41,856,591 | 307,391 | 1.005391 |
| June 27, 2026 | 25,402,155 | 0.996979 | 43,304,427 | 828,855 | 1.017383 |
| July 27, 2026 | 25,618,155 | 0.996520 | 43,811,636 | 1,214,095 | 1.027051 |
| August 26, 2026 | 25,834,155 | 0.996262 | 44,175,413 | 978,174 | 1.036462 |
| September 25, 2026 | 26,050,155 | 0.995200 | 44,296,572 | 1,142,200 | 1.044858 |
| October 25, 2026 | 26,266,155 | 0.996010 | 6,873,434 | 1,197,004 | 1.052470 |
| November 17, 2026 | 26,431,755 | 0.994528 | 6,244,195 | 1,304,294 | 1.057296 |
| November 23, 2026 | 26,474,955 | 0.993650 | 5,721,832 | 1,120,705 | 1.058749 |
| **Snapshot** | 26,482,155 | **0.994763** | 5,652,556 | 1,107,772 | 1.059020 |

The 40M+ USG supply through mid-October was mostly USG minted by the Admin Safe to the Peg Keepers through `mintPegKeeper`: a single mint of 20,000,000 to each keeper at block 24,578,388 (March 3, 2026; [tx](https://etherscan.io/tx/0xd4fcf3e7e18b635c1e7c51a635f741e889778dea47a2c85a954cc3549508a2d7)). A single `burnPegKeeper` of 18,500,000 from each keeper at block 26,256,086 (October 23, 2026; [tx](https://etherscan.io/tx/0xddea9cb96b8f435c5d103c2385b0aa43c4a049a0a1f6c74cbded22396eeb43bc)) brought each back to 1,500,000. The keepers did deploy USG while USG traded near or above $1: at the May 28 sample (block 25,186,155), `debt()` was 63,552.56 USG for the USDC keeper and 1,171,397.28 USG for the frxUSD keeper (balances 19,936,447 and 18,828,603). That USG had been withdrawn by the June 27 sample (block 25,402,155), and `debt()` was 0 at every later sampled block and at the snapshot. The keepers therefore have no deployed USG to withdraw when USG trades below peg. Both contracts are Curve Peg Keeper V2. `update()` deposits only when the regulator returns a nonzero `provide_allowed`, which requires aggregator `price()` of at least $1, and withdraws only up to `debt()`. At block 26,607,775, `provide_allowed` was 0 for both keepers. `withdraw_allowed` was unlimited, and the zero debt still makes the withdrawal amount 0. Storage slot 0 (`action_delay`) is 12 seconds on each keeper. `price_deviation()` is 1e18 ($1): spot and the pool EMA have to diverge by a dollar before the V2 range check rejects an update. The constructor default is 5e14 ($0.0005). The Admin Safe widened it in [tx](https://etherscan.io/tx/0x2a24e5affb9abd6fb84fa9c085775f43eb5940a0e7918dffc9350782449c90fc) at block 24,979,274. The same Safe set `worst_price_threshold()` to 9e14 ($0.0009), from the 3e14 default, in [tx](https://etherscan.io/tx/0x202d87fa41aa0d76fede0f4448a0979ea854b7e8efce65fba144a00df336fc31) at block 25,080,342. `is_killed()` was 0. The cross-pool threshold and the ban on deposits while the aggregator is below $1 remain in force. [Regulator](https://etherscan.io/address/0x887706612730b7a227f3bffd8c9a6e6c3cb3f19e#readContract)

- **Holder concentration** at block [26,607,775](https://etherscan.io/block/26607775). `totalSupply()` was 868,317.55 sUSG across 64 addresses with a positive `balanceOf`. EOA [`0xab8c43e0c7358b92b32816c2250aa3cdbb35555a`](https://etherscan.io/address/0xab8c43e0c7358b92b32816c2250aa3cdbb35555a), which held 165,197 sUSG (15.8%) on November 24, held 0 at this block. Shares below are `balanceOf` and use total supply as the denominator.

| Holder | sUSG | Share | Type |
|--------|-----:|------:|------|
| [`0xc6ac08424ee6d1373f03611b96f5da849594b6d8`](https://etherscan.io/address/0xc6ac08424ee6d1373f03611b96f5da849594b6d8) | 583,858 | 67.2% | Curve StableSwap-NG sUSG/reUSD pool |
| [`0xbf337d34be095ec2dabd17388f2e2ef0af2ff00a`](https://etherscan.io/address/0xbf337d34be095ec2dabd17388f2e2ef0af2ff00a) | 137,414 | 15.8% | LlamaLend V2 AMM. `amm()` of controller [`0x50982EE00a61d52FaAdDaCbF42746DC0f764f9BF`](https://etherscan.io/address/0x50982EE00a61d52FaAdDaCbF42746DC0f764f9BF); coin 0 is frxUSD and coin 1 is sUSG |
| [`0xe31b01ce6f29107cf8870599911703fa2aa36e1c`](https://etherscan.io/address/0xe31b01ce6f29107cf8870599911703fa2aa36e1c) | 46,620 | 5.4% | Pendle SY-sUSG. Market [`0x68b647308f86f8669eaced155a9168769ce72265`](https://etherscan.io/address/0x68b647308f86f8669eaced155a9168769ce72265) matured November 26, 2026 (`expiry()` = 1,795,651,200). The SY still held this balance |
| [`0x3e258aae11d7ea394b2eb1176ccd54d9eb83861b`](https://etherscan.io/address/0x3e258aae11d7ea394b2eb1176ccd54d9eb83861b) | 45,295 | 5.2% | EOA |
| [`0x5275817b74021e97c980e95ede6bbac0d0d6f3a2`](https://etherscan.io/address/0x5275817b74021e97c980e95ede6bbac0d0d6f3a2) | 19,359 | 2.2% | EOA. Also one of the two EOAs that hold the Stake DAO sUSG/reUSD LP |
| [`0x0b530e057fdf93cf61df17ddc47e39501242d4f8`](https://etherscan.io/address/0x0b530e057fdf93cf61df17ddc47e39501242d4f8) | 11,226 | 1.3% | EOA |
| [`0xbb852c40eeefc464d613456238c9c125a835c754`](https://etherscan.io/address/0xbb852c40eeefc464d613456238c9c125a835c754) | 11,001 | 1.3% | EOA |
| [`0xeab5b236d05545ef7e1671902ca8fffa194c1d3a`](https://etherscan.io/address/0xeab5b236d05545ef7e1671902ca8fffa194c1d3a) | 10,068 | 1.2% | EOA |

None of those EOAs is an Admin or POD Safe signer. The vault itself held 1,471 sUSG, the shares still unlocking from reported gains.

## Funds Management

sUSG does not delegate funds. All USG sits idle in the vault (`get_default_queue() = []`, `totalDebt() = 0`), and no strategy has ever been added. The economic exposure is to **USG itself**: its market collateral, its peg, and the Admin Safe's authority over the USG token.

### Accessibility

- **sUSG mint and redeem:** Permissionless ERC-4626 `deposit`, `mint`, `withdraw` and `redeem`. They are atomic and have no fee, cooldown or withdraw-limit module. `deposit_limit` is unlimited.
- **USG mint:** Only by borrowing in a Tangent market against collateral (open to anyone, subject to `maxLTV`, `maxMarketDebt`, `minimumLoan` of [3,000 USG](https://docs.tangent.finance/docs/usg/loan-to-value&liquidation) and pause flags).
- **USG exit:** No redemption. Holders exit by selling on Curve or by repaying debt. See [Liquidity Risk](#liquidity-risk).

### Token Mint Authority

The assessed token is sUSG. It is minted only through the vault's ERC-4626 entrypoints against USG deposits. sUSG has **no privileged mint path**. The Yearn V3 vault mints shares to itself only when a report records a gain or fee, and those shares are backed by the reported USG.

Because sUSG is fully backed by USG, the **USG mint authority** is the material mint surface:

**Mint mechanism:** Ownable whitelist mappings on [USG](https://etherscan.io/address/0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1#code). `mintDebt` requires `isMinter[msg.sender]`. `mintIR` requires `isIRProducer` and mints to `controlTower.feeTreasury()`. `mintPegKeeper` is `onlyOwner` and mints to a registered Peg Keeper.

**Mint requires backing:** Market mints require collateral at `maxLTV`, priced by an owner-settable oracle. Owner mints to Peg Keepers and owner-added minters **do not require backing**.

**Per-address mint authority** (verified onchain at block 26,482,155; no `SetIsMinter` or `SetIsBurner` events since deployment; `initializeMarket` emits no event, so markets were enumerated from MarketCreator creation events and confirmed with `isMinter`/`isBurner`):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| 21 markets (table above) | ✓ | ✓ | `isMinter` / `isBurner` via `USG.initializeMarket`, callable only by a ControlTower `isMarketCreator` | Borrow against collateral; burn on repay and liquidation |
| [`0xB4e1d3bBd2843263d58B4D648C599512cea6e88b`](https://etherscan.io/address/0xB4e1d3bBd2843263d58B4D648C599512cea6e88b) (IRCalculator) | ✓ | — | `isIRProducer` | Mints accrued interest to the PRT Safe; bounded by market debt-index growth. `_verifyIRParams` allows `rMax ≤ 400,000`, or a 400% nominal annual rate. The highest configured `rMax` at the November 24 snapshot was 160.944%. The debt index compounds exponentially. |
| [`0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca`](https://etherscan.io/address/0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca) (Admin Safe 3/5) | ✓ (to Peg Keepers) | ✓ (from Peg Keepers) | `owner` → `mintPegKeeper` / `burnPegKeeper` | **Unbounded** mint to a registered Peg Keeper. Also controls `setIsMinter`, `setIsBurner`, `setIsIRProducer`, `setIsPegKeeper` |
| Peg Keepers ([USDC](https://etherscan.io/address/0xf89615f75c8161dc185c03020240905f6b66bad9), [frxUSD](https://etherscan.io/address/0x8a7f16508d1e8b48bdf36023f378cc04d9506d4e)) | — | — | `isPegKeeper` | Hold owner-minted USG (1.5M each), `debt()` = 0. V2 `update()` deposits only when aggregator price ≥ $1 and withdraws only up to `debt()`. `price_deviation()` is $1 and `action_delay` is 12 seconds |
| [`0x214C8A1023B30032a2Eded109146658C6D6F2781`](https://etherscan.io/address/0x214C8A1023B30032a2Eded109146658C6D6F2781) (MarketCreator) | indirect | indirect | ControlTower `isMarketCreator` | `onlyOwner` market creation makes any new clone a minter and burner. The previous creator [`0x51c88d507e0df0d54daae6fea5b037ae39f4f76d`](https://etherscan.io/address/0x51c88d507e0df0d54daae6fea5b037ae39f4f76d) was revoked at block 24,748,515 and created no markets |

**Rate limits / supply caps:** Per-market `maxMarketDebt`, set by the owner (sum 7.2M USG across markets). There is no global cap, and nothing caps `mintPegKeeper` or owner-added minters.

**Backing check at mint time:** Atomic collateral check (`_verifyMaxLTV`) for market borrows. None for owner paths.

**Burn authority:** `USG.burnDebt(address from, uint256 amount)` lets **any `isBurner` burn USG from any address without allowance**. That includes the sUSG vault, which held 923,817 USG on December 11.

### Collateralization

- **sUSG → USG:** 100% backed. `totalAssets()` equals the vault's USG `balanceOf()`, and the full balance is idle and withdrawable atomically.
- **USG → collateral:** Tangent's collateral oracles valued the LP positions at $2.78M against 2.33M USG of debt on December 11. That is 119.2% aggregate coverage with debt valued at $1 per USG. Collateral is Curve stable LP positions, plus some volatile LP (msETH/WETH, CVX/ETH), wrapped in Convex, Stake DAO, f(x) or Curve gauges. Underlying stablecoins include fxUSD, BOLD, reUSD, crvUSD, PYUSD, RLUSD, frxUSD, sDOLA, OUSD and sUSDS. Several are newer or synthetic designs. [Resupply’s reUSD](https://etherscan.io/address/0x57aB1E0003F623289CD798B1824Be09a793e4Bec) appeared in three markets with 546,385 USG of debt (20.6%) on November 24 and 322,253 USG (13.8%) on December 11. The market `collatToken()` and pool `coins()` getters identify the underlying token in each case. [reUSD/scrvUSD pool](https://etherscan.io/address/0xc522A6606BBA746d7960404F22a3DB936B6F4F50#readContract) · [reUSD/sDOLA pool](https://etherscan.io/address/0x48d670D189B4b48757992D36897bCa6E3f889040#readContract) · [reUSD/fxUSD pool](https://etherscan.io/address/0xb0ef04ACE97d350E24Efa5139d2590D26a61A8Dc#readContract)
- **Re Protocol exit custody.** The sUSG/reUSD exit pool uses Re Protocol's deposit token. Its ICL Custodial Wallet held 48.0M sUSDe and its Redemption Reserves Custodian held 69.9M sUSDe on November 24. Both returned empty runtime code. Each can move its own balance without an onchain quorum, delay or transfer cap. Re documents offchain Fireblocks MPC controls. A reserve loss can impair the sUSG/reUSD exit. The loan collateral's exposure runs through Resupply's separate token. [sUSG exit pool](https://etherscan.io/address/0xc6ac08424ee6d1373f03611b96f5da849594b6d8#readContract) · [ICL Custodial Wallet sUSDe balance](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x295F67Fdb21255A3Db82964445628a706FBe689E) · [Redemption Reserves Custodian sUSDe balance](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) · [Re Protocol report](https://curation.yearn.fi/report/re-reusd/)
- **Thin buffers:** On November 24 the two largest markets ran at 88.4% and 86.5% debt/collateral against liquidation thresholds of 91.25%. PYUSD/USDC sat at its 90.0% `maxLTV`. A move of a few percent in an LP's oracle price can liquidate a large share of debt.
- **Oracle design** ([docs](https://docs.tangent.finance/docs/usg/oracle)): Chainlink feeds, with Redstone or Curve `price_oracle` fallbacks. Curve stable LPs are priced with a "pessimistic" min-asset price × `virtual_price`, and crypto LPs with `lp_price`. The Admin Safe can replace any market oracle through `setCollatOracle` with no delay.
- **Tangent liquidation:** Permissionless below health factor 1. All 21 markets charged 20% of the collateral surplus over the debt repaid at both snapshots. The owner can set the fee up to 80%. Partial liquidation takes proportional collateral and debt. A separate seizure path sends underwater collateral to the PRT Safe and records unpaid debt. Anyone can repay registered bad debt by burning USG. Recovery depends on sale proceeds and future earnings. Tangent has no dedicated insurance fund and says its bot liquidates even when unprofitable. [Market implementation](https://etherscan.io/address/0xa6c6193abaf2f1b72ed251984d391eaac7c31e77#code) · [Tangent liquidation docs](https://docs.tangent.finance/docs/usg/health) · [yRisk borrower analysis](https://yrisklabs.com/reports/susg-ethereum/#backing-and-yield)
- **Peg stability:** Each keeper held 1.5M pre-minted USG on December 11. The keeper can deposit that USG into its assigned pool to dampen an above-peg price when the regulator permits. Below peg, it can only withdraw USG it previously deployed. Both keepers had `debt() = 0`, so there was no deployed USG to withdraw. The idle inventory provides zero USDC or frxUSD for buybacks. Below-peg recovery relies on market buyers and incentives for Tangent borrowers to buy USG and repay. With `price_deviation()` at $1, the V2 spot-versus-EMA check would reject a deposit only after a one-dollar divergence. [Tangent Peg Keepers](https://docs.tangent.finance/docs/usg/peg_keepers)

### Provability

- **sUSG:** Fully onchain. `totalAssets()` uses internal `total_idle` accounting and reconciles with `USG.balanceOf(vault)`. Every yield event is a `StrategyReported` log.
- **USG backing:** Fully onchain and verifiable per market (`totalCollateral`, `MarketViewer.totalDebt`, `collatOracle().latestAnswer`). There is no single getter for the value of all assets behind USG. Collateral valuations use Tangent-deployed oracle contracts that the Admin Safe can replace. The sum, and why it is a coverage monitor rather than the Morpho price, is in [Use as Lending Collateral](#use-as-lending-collateral-pricing-and-oracle).
- **Yield:** Set offchain. The PRT Safe decides weekly how much USG to send, in round numbers. The docs' "25% of revenue" share cannot be verified onchain, because revenues accumulate in the PRT Safe and are distributed by multisig. Tangent's own API ([`/revenues/month`](https://api.tangent.finance/revenues/month), self-reported interest and reward revenue in USD) shows $111,936 of revenue from May through November 22, 2026. Over the same period, sUSG received 53,864 USG (**about 48%**, not 25%). The share has fallen over time: 87% in June, then 31–43% from August to November, and about 44% in recent weeks. Weekly revenue fell from $8,768 (week of September 28) to $3,265–$4,322 in November. A strict 25% share of recent weekly revenue (about $1,080 per week) would give sUSG about 5% APY, compared with about 7.8% now. The current yield therefore depends on discretionary distributions above the documented share.
- **Third-party verification:** None beyond DeFiLlama TVL. There is no proof-of-reserve feed.

## Use as Lending Collateral: Pricing and Oracle <span id="use-as-lending-collateral-pricing-and-oracle"></span>

**Defer funding an sUSG/USDC market.** The launch decision depends on a validated USDC-denominated oracle and liquidation proceeds under stress. The existing sUSG/frxUSD deployment has different oracle inputs and limited usage. [Assessment request](https://github.com/yearn/risk-score/issues/580)

**sUSG → USG rate.** Under the snapshot configuration, unsolicited USG transfers enter vault accounting only after a `REPORTING_MANAGER` calls `process_report`, and the resulting gains unlock over seven days. If the vault loses USG outside its accounting, `convertToAssets` can overstate backing until a loss report and withdrawals can revert. While the vault stays fully idle, use the lower of its accounting conversion and actual USG balance per outstanding share. Treat a strategy addition, debt allocation, or withdrawal-limit module as a change to that assumption. [Vault implementation](https://etherscan.io/address/0xd8063123BBA3B480569244AE66BFE72B6c84b00d#code)

**USG → USDC rate.** The direct Curve pool's `price_oracle(0)` is in USDC per USG (0.994763 at the November 24 snapshot; 0.995270 at block 26,607,775), with an EMA half-life of about 10 minutes. Use it as the USDC leg. It can stay below $1, and it was below $1 at both reads. On December 11, sUSG `pricePerShare()` was 1.063916, so one sUSG was 1.0589 USDC. Check `ma_last_time()` for freshness. If a second source uses the USG/frxUSD pool, convert its frxUSD-per-USG price using an independently validated frxUSD/USDC price. Tangent's aggregator blends these two pool EMAs as if the quote assets were interchangeable, and its admin can change the pairs. It returns par when no pool meets its 20,000 LP-token EMA liquidity floor. This fallback would hide the observed discount. No USG or sUSG feed appears in the [Chainlink mainnet feed directory](https://docs.chain.link/data-feeds/price-feeds/addresses), [Pyth Hermes](https://hermes.pyth.network/v2/price_feeds?query=USG), or RedStone's [relayer manifests](https://github.com/redstone-finance/redstone-oracles-monorepo/tree/main/packages/relayer-remote-config) (checked November 24, 2026). Chronicle's public mainnet feed directory also listed neither USG nor sUSG when checked December 11, 2026. Curve EMAs are one candidate. Funding requires an independently validated USG/USDC fallback. [Chronicle data feeds](https://chroniclelabs.org/dashboard/data-feeds) · [USG/USDC pool](https://etherscan.io/address/0x97BA10115da528c113462EDE9C20D7adc806D93f#code) · [USG/frxUSD pool](https://etherscan.io/address/0xEfc056790bb19702b2164ec6Ea6bA3AE01d81195#code) · [Tangent aggregator](https://etherscan.io/address/0x970b2f2cec66f92de81dae6af363d1d135dd2f97#code)

**Collateral backing is a coverage monitor, separate from that USDC price.** No contract returns the value of every asset behind USG. Sum `totalCollateral() × collatOracle().latestAnswer(true) / 10^collatDecimals` across the 21 markets. At block 26,607,775 the sum was $2,779,148 against 2,331,901 USG of market debt, 119.2% with debt valued at $1. Circulating USG, `totalSupply()` minus the 3,000,000 USG sitting in the two Peg Keepers, was 2,331,757. That is $1.192 of collateral per circulating USG. The same collateral divided by total supply (5,331,757 USG) is $0.521 per USG, because the keeper inventory was minted with no collateral. The ratio can be below $1. It already is on a total-supply denominator. On a circulating denominator it falls through $1 when a collateral oracle drops or a market records bad debt. The reUSD/fxUSD market oracle was already $0.996221. Each term is the market's onchain collateral balance times its oracle. On the largest market the USDC leg is Chainlink USDC/USD [`0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6`](https://etherscan.io/address/0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6) inside an `OracleChainlinkWrapper` that has no price setter. A stale Chainlink round falls back to another onchain oracle or to `lastGoodValue`, the last valid Chainlink answer stored by `latestAnswerUpdate`. The Admin Safe can replace a market's `collatOracle` and can change the aggregator's pools. It does not write this sum. Price the Morpho market from the share rate times the USDC-pool EMA. Collateral of $1.192 per circulating USG against that $0.995 EMA would value the collateral above the USDC a liquidator can raise. The $0.521 figure includes the USG held idle by the keepers at that block. The inventory can enter circulation through permitted above-peg deposits. Curve's LlamaLend adapter uses `min($1, aggregator.price())`. The cap leaves a below-$1 price in place. Aggregator `price()` was 0.995537 at this block.

**Existing Morpho market:** A Morpho market already lists sUSG as collateral: sUSG/frxUSD, 86% LLTV, market [`0x2a2f62fe3d123077da35f281fbe69ebc296759b34873d627cf44c94f05fecf7e`](https://app.morpho.org/ethereum/market/0x2a2f62fe3d123077da35f281fbe69ebc296759b34873d627cf44c94f05fecf7e), with about $15 supplied. Its oracle is a `MorphoChainlinkOracleV2` ([`0x983C54E46F6fe7793fA4fD01B72fC3c065AE1b11`](https://etherscan.io/address/0x983C54E46F6fe7793fA4fD01B72fC3c065AE1b11), deployed by Tangent's deployer EOA). It uses `BASE_VAULT = sUSG` and `BASE_FEED_1` = [`USGMorphoAdapter`](https://etherscan.io/address/0xf459fa53B26356132Ef9d6c9fDA29F7D3Eb72A85), which returns the aggregator `price()` with `updatedAt = 0`. `QUOTE_FEED_1` is a [`MorphoOracleAdapter`](https://etherscan.io/address/0xD4FA68a6A591bB8C8e77Db15CE27735f285cf97d) over Tangent's Curve-derived frxUSD oracle [`0x8aa49a3ba86ED4C9fe8FA787934d2F7860509859`](https://etherscan.io/address/0x8aa49a3ba86ED4C9fe8FA787934d2F7860509859). `price()` returns 1.0537 frxUSD per sUSG. The adapters and frxUSD oracle have fixed wiring. The Tangent Admin Safe can change the USG aggregator's inputs via `add_price_pair` and `remove_price_pair`.

**Mutable frxUSD inputs.** At the snapshot, the Tangent frxUSD oracle's `oracleParams()` pointed to the frxUSD/crvUSD Curve pool and a Tangent crvUSD/USD wrapper. The pool's factory admin can change the EMA window via `set_ma_exp_time`. The snapshot `ma_exp_time()` was 866 seconds, equivalent to a half-life of about 10 minutes. The crvUSD/USD wrapper reads a Chainlink proxy whose owner can propose and confirm a replacement aggregator. The wrapper has a 24-hour heartbeat and a separate Curve-derived crvUSD fallback. Either upstream change can alter the quote used for borrowing and liquidation in the existing market. Include both controls in the validation of any fallback that reuses this frxUSD leg. [Curve pool](https://etherscan.io/address/0x13e12BB0E6A2f1A3d6901a59a9d585e89A6243e1#code) · [Tangent crvUSD/USD wrapper](https://etherscan.io/address/0x63f1715e46D9Ce230f09a34c7D051Ec0f738Fe2B#code) · [Chainlink crvUSD/USD proxy](https://etherscan.io/address/0xEEf0C605546958c1f899b6fB336C20671f9cD49F#readContract) · [Curve-derived crvUSD fallback](https://etherscan.io/address/0x31AcD625f66a587fA77c7c7c603240377513eaD7#readContract)

**Oracle requirements.** Multiply USG per sUSG by USDC per USG. With 18-decimal sUSG and 6-decimal USDC, Morpho's `price()` returns this human-readable product scaled by `10^24`. The existing Morpho oracle consumes the adapter's answer without checking freshness. Validate the age of meaningful pool observations, executable depth, source divergence, and vault backing. The direct pool's price timestamp from `ma_last_time()` was 35 minutes old at the snapshot. Set limits against observed trading cadence and test switching to a live, independently validated USDC-denominated fallback. Morpho uses the same oracle for borrowing and liquidation. A blanket revert can block liquidation, and a stale or par fallback can overvalue collateral. **Pre-funding requirement (not yet done):** test healthy borrowing, liquidation through a primary feed outage, and loss recognition with the proposed oracle before allocating. [Existing Morpho oracle implementation](https://etherscan.io/address/0x983C54E46F6fe7793fA4fD01B72fC3c065AE1b11#code) · [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

**Peg Keeper assumption for liquidation.** Give the idle keeper inventory zero credit toward USDC settlement depth. The keepers can dampen a USG premium by depositing USG when permitted. When `debt() = 0`, they have no deployed USG to withdraw during a discount. If USG sells below peg and stressed exits yield less than the USDC debt and liquidation costs, lenders can be left with bad debt.

**Liquidation proceeds in USDC.** For the November 24 simulations at 77% LLTV, Morpho's liquidation incentive factor is 1.0741. Assuming the position holds enough collateral, sUSG seized equals the USDC repaid times that factor, divided by the snapshot USDC price per sUSG (0.994763 USDC per USG × 1.059020 USG per sUSG). The table quotes each route at that input size. Proceeds exclude execution costs such as gas and flash liquidity fees. These are contract quotes for a hypothetical market. [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

| USDC debt repaid | sUSG seized | Redeem → USG/USDC | Redeem → USG/frxUSD → USDC | sUSG/reUSD → USDC | 50/50 USG split across direct and frxUSD routes |
|---:|---:|---:|---:|---:|---:|
| 50,000 | 50,980 | 53,545 | 53,603 | 9,475 | 53,635 |
| 75,000 | 76,469 | 80,142 | 80,325 | 9,479 | 80,410 |
| 100,000 | 101,959 | 106,472 | 106,964 | 9,480 | 107,148 |
| 250,000 | 254,898 | 181,404 | 254,886 | 9,481 | 265,643 |

Curve legs use `get_dy`. The frxUSD leg uses the Frax USDC custodian's `previewRedeem`, with 454,858 USDC in `totalAssets()` and zero redemption fee at the snapshot. The route also requires `frxUSD.minters(custodian) = true`. The custodian calls `minter_burn_from` during `redeem`, which reverts if the frxUSD owner has revoked its minter permission, even if `previewRedeem` still quotes proceeds. On November 24 the custodian had both permission and USDC. On December 11 it still had permission and `previewRedeem` quoted 10,000 USDC for 10,000 frxUSD, even though `totalAssets()` and `maxRedeem` for the tested frxUSD holder were both zero. The reUSD route uses the direct Curve Re Protocol reUSD/USDC pool, which held 9,483 USDC. [Frax USDC custodian](https://etherscan.io/address/0x4F95C5bA0C7c69FB2f9340E190cCeE890B3bd87c#readProxyContract) · [frxUSD permissions](https://etherscan.io/address/0xCAcd6fd266aF91b8AeD52aCCc382b4e165586E29#readProxyContract) · [frxUSD implementation](https://etherscan.io/address/0x5c19d7c2838769ed3c5a1e506600940e62ff901f#code) · [Curve reUSD/USDC](https://etherscan.io/address/0xf74c91b36C26543A0Aa820bEf407A577e5498BF0#readContract)

**One-sided LP exit stress.** On a local fork at the assessment block, each staker unwrapped its Convex position and withdrew with Curve's `remove_liquidity_one_coin`, taking only USDC or frxUSD. The first staker, with 103,906 USG/USDC LP, withdrew about 103,397 USDC (56% of the starting USDC) and left 80,125 USDC in the pool. For the overlapping case, both stakers withdrew from both pools, with the larger USG/USDC staker first in each pool. The second staker withdrew about 76,293 USDC. The two frxUSD withdrawals returned about 49,842 and 74,580 frxUSD. After fees, the pools held about 3,818 USDC and 158,749 frxUSD, respectively. [First staker](https://etherscan.io/address/0x5f3f8af9a7c5c9320d816c575765600d57336dbd) · [Second staker](https://etherscan.io/address/0x4667a7c608a308fd6fd12a66532ca6da392ae039) · [USG/USDC Convex rewards](https://etherscan.io/address/0x3eafd8c2b36b93a8463a5f460a01a1b3d37b6929#readContract) · [USG/frxUSD Convex rewards](https://etherscan.io/address/0x8d79fa117c3b3a4da1d3f1c037f2e500a2f6d70d#readContract)

| USDC debt repaid | One USDC exit, direct only | Overlap, direct only | Overlap, via Frax | Overlap, 50/50 split |
|---:|---:|---:|---:|---:|
| 50,000 | 50,821 | 2,649 | 52,804 | 28,484 |
| 75,000 | 69,359 | 2,983 | 78,651 | 42,075 |
| 100,000 | 75,931 | 3,179 | 103,537 | 55,452 |
| 250,000 | 79,437 | 3,581 | 155,697 | 129,238 |

Each row uses the same seized sUSG and USG input as the baseline at 77% LLTV. The post-withdrawal quotes hold the liquidation oracle mark fixed and assume a single liquidation with no additional trades or depeg. Via-Frax and split quotes assume the custodian retains its minter permission and can settle in USDC. Execution costs are excluded.

**USDC settlement without the Frax custodian.** The table applies the same 77% LLTV inputs after the same overlapping exits. The swap-only frxUSD route uses Curve's frxUSD/crvUSD and crvUSD/USDC pools. The sDOLA route swaps sDOLA into frxUSD, then follows the same pools. The OUSD route swaps directly to USDC in a separate pool. Each quote uses the full USG input on one route. The quotes share input and sometimes downstream pools, so adding them would double-count capacity. [USG/sDOLA](https://etherscan.io/address/0x317837AED98bea887074d1f97Fd3C83eBCA6905b#readContract) · [sDOLA/frxUSD](https://etherscan.io/address/0x9D8AFD5Ce19A3b948049468188f1De13951A4383#readContract) · [frxUSD/crvUSD](https://etherscan.io/address/0x13e12BB0E6A2f1A3d6901a59a9d585e89A6243e1#readContract) · [crvUSD/USDC](https://etherscan.io/address/0x4DEcE678ceceb27446b35C672dC7d61F30bAD69E#readContract) · [USG/OUSD](https://etherscan.io/address/0xf182fE2f1a1014543848E261087B6740b78Acf71#readContract) · [OUSD/USDC](https://etherscan.io/address/0x6d18E1a7faeB1F0467A77C0d293872ab685426dc#readContract)

| USDC debt repaid | USG → frxUSD → crvUSD → USDC | USG → sDOLA → frxUSD → crvUSD → USDC | USG → OUSD → USDC |
|---:|---:|---:|---:|
| 50,000 | 52,764 | 52,320 | 3,054 |
| 75,000 | 78,581 | 58,050 | 3,053 |
| 100,000 | 103,431 | 58,243 | 3,052 |
| 250,000 | 155,496 | 58,346 | 3,050 |

**December 11 settlement check.** The direct pool held 144,064 USDC and the frxUSD pool held 233,487 frxUSD. The following quotes use the December 11 vault conversion at 77% LLTV and take the Tangent USG mark as an assumed USDC/USG rate. They reflect the observed pool state with no additional simulated withdrawals or execution costs. [Direct pool](https://etherscan.io/address/0x97BA10115da528c113462EDE9C20D7adc806D93f#readContract) · [USG/frxUSD pool](https://etherscan.io/address/0xEfc056790bb19702b2164ec6Ea6bA3AE01d81195#readContract)

| USDC debt repaid | Direct USG/USDC | USG → frxUSD → crvUSD → USDC |
|---:|---:|---:|
| 50,000 | 53,493 | 53,565 |
| 75,000 | 79,965 | 80,249 |
| 100,000 | 105,794 | 106,820 |
| 250,000 | 143,223 | 227,175 |

**Exposure and LLTV.** After one USDC LP exit, the direct route covers a 50k repayment with 821 USDC before costs and falls short at 75k. After overlapping exits, the frxUSD-to-crvUSD route covers the 50k, 75k and 100k examples before costs without custodian redemption. None of the tested routes covers a 250k repayment on its own under that stress. At 86% LLTV the incentive drops to 4.38%, and the baseline frxUSD custodian route yields about 249,806 USDC for a 250k repayment before costs. The simulations hold the oracle mark and onward-pool liquidity fixed. yRisk's October LlamaSwap quotes show the value of testing optimized multi-route sales. Before choosing an LLTV or allocation cap, validate the oracle and test simultaneous liquidations, shared pool depth, downstream depegs and execution costs on the intended route against total market borrows. [yRisk exit analysis](https://yrisklabs.com/reports/susg-ethereum/#exits-and-market-liquidity) · [Morpho market mechanics](https://docs.morpho.org/learn/concepts/blue/) · [Morpho vault allocation controls](https://docs.morpho.org/curate/)

See the [three-route sizing appendix](#three-route-liquidation-capacity) for joint route quotes at 86% LLTV and the separate Curve LlamaLend cap.

## Liquidity Risk <span id="liquidity-risk"></span>

**sUSG → USG:** Tangent documents immediate, fee-free redemption into USG. The vault held its assets idle at the report snapshot. Exiting to USDC requires a separate market trade.

**USG / sUSG → USD (November 24 quotes via `get_dy`):**

| Route | 10k | 100k | 250k | 500k |
|-------|----:|-----:|-----:|-----:|
| USG → USDC ([pool](https://etherscan.io/address/0x97BA10115da528c113462EDE9C20D7adc806D93f): 183,539 USDC / 537,489 USG) | 0.61% | 1.27% | 27.68% | 63.41% |
| USG → frxUSD ([pool](https://etherscan.io/address/0xEfc056790bb19702b2164ec6Ea6bA3AE01d81195): 283,193 frxUSD / 829,473 USG) | 0.59% | 0.90% | 3.78% | 43.77% |
| sUSG → Re Protocol reUSD ([pool](https://etherscan.io/address/0xc6ac08424ee6d1373f03611b96f5da849594b6d8): 684,786 sUSG / 189,260 reUSD; value loss vs. `stored_rates`) | 0.53% | 0.99% | (200k: 6.92%) | — |

Losses are measured against $1 per USG, so they include the current ~0.5% discount. Both primary USG peg pools were about 75% USG on November 24. Other USG venues are small: [USG/sDOLA](https://etherscan.io/address/0x317837AED98bea887074d1f97Fd3C83eBCA6905b) about $183k TVL and [USG/OUSD](https://etherscan.io/address/0xf182fE2f1a1014543848E261087B6740b78Acf71) about $12k (Curve API).

**USG peg-pool LP concentration.** The same two Convex stakers held a combined 203,854 USG/USDC LP and 124,900 USG/frxUSD LP. Either can take the quote asset one-sided. The overlapping exits in the lending-collateral section show how the same holders can reduce both settlement routes. [USG/USDC Convex rewards](https://etherscan.io/address/0x3eafd8c2b36b93a8463a5f460a01a1b3d37b6929#readContract) · [USG/frxUSD Convex rewards](https://etherscan.io/address/0x8d79fa117c3b3a4da1d3f1c037f2e500a2f6d70d#readContract)

**sUSG/reUSD LP concentration.** The sUSG/reUSD pool's LP is 97.9% staked in its [gauge](https://etherscan.io/address/0xc58fb163359b8e53c628868ba6c9335d1a6fd16b). The gauge is held 69.5% by the [Convex VoterProxy](https://etherscan.io/address/0x989aeb4d175e16225e39e87d0d97a3360524ad80) and 30.5% by the Stake DAO Curve locker [`0x52f541764e6e90eebc5c21ff570de0e2d63766b6`](https://etherscan.io/address/0x52f541764e6e90eebc5c21ff570de0e2d63766b6). The Convex position (608,606 LP) is 55.9% held by a Stake DAO V2 `ConvexSidecar` ([`0x1156d21b8d5548e1aa1f98b046cb21c95275e68d`](https://etherscan.io/address/0x1156d21b8d5548e1aa1f98b046cb21c95275e68d)), with the rest spread across 15 other stakers. Combined with the locker, Stake DAO's [RewardVault](https://etherscan.io/address/0xD4F41eF4127F07335024278433f928B6bAb023D4) holds 606,785 LP (67.8% of the 894,491 LP supply). Two EOAs hold 71.5% of that vault: [`0x5275817b74021e97c980e95ede6bbac0d0d6f3a2`](https://etherscan.io/address/0x5275817b74021e97c980e95ede6bbac0d0d6f3a2) with 245,707 LP and [`0xb47c72be8a2968dec42d3b9d8c6f464224605bfd`](https://etherscan.io/address/0xb47c72be8a2968dec42d3b9d8c6f464224605bfd) with 188,088 LP. Together that is about **48.5% of the pool's LP**, removable at will. Neither EOA is an owner of the Admin or POD Safe. Their attribution is unknown, so treat this depth as concentrated and removable.

**Stress history:** USG traded below par over the sampled months and the primary pools were USG-heavy. yRisk recorded a brief move to about $0.977 in the USDC pool on October 3 after a large sale and LP withdrawals. [yRisk peg history](https://yrisklabs.com/reports/susg-ethereum/#peg-support) On November 24 the two primary USG pools could not convert the full vault's ~$1.1M of USG to USDC or frxUSD without double-digit losses. This comparison uses the primary pools' reserves and quoted depth.

## Centralization & Control Risks

### Governance

- **Upgradeability:** No proxies in the USG or sUSG path. USG, ControlTower and the market clones (EIP-1167 clones of fixed implementations) are not upgradeable, and sUSG is an immutable Yearn V3 clone. Mutability instead comes from **owner-settable roles and parameters**.
- **Owner:** The Admin Safe [`0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca`](https://etherscan.io/address/0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca) (3/5, signers not publicly named, no modules or guard) owns every Tangent contract. **No timelock.**
- **Owner powers relevant to sUSG holders:**
  - USG: `setIsMinter`, `setIsBurner`, `setIsIRProducer`, `setIsPegKeeper`, `mintPegKeeper`, `burnPegKeeper`, `transferOwnership`.
  - ControlTower: `setIsMarketCreator`, `setIsPositionMigrator`, `setIsPauser`, `setFeeTreasury`.
  - Markets: `setCollatOracle`, `setMaxLTV`, `setLiquidationThreshold`, `setLiquidationFee`, `setMaxMarketDebt`, `setMinimumLoan`.
  - USG Oracle: add or remove price pairs. Peg Keepers and Regulator: admin parameters.
  - IRCalculator: `setUSGOracle` can replace the source used at rate checkpoints without changing the existing aggregator's admin or pairs. At the snapshot `USGOracle()` returned the Tangent aggregator. [IRCalculator](https://etherscan.io/address/0xB4e1d3bBd2843263d58B4D648C599512cea6e88b#code)
  - sUSG: `role_manager` can grant any vault role, including `ADD_STRATEGY_MANAGER`, `DEBT_MANAGER`, `MAX_DEBT_MANAGER`, `ACCOUNTANT_MANAGER` and `EMERGENCY_MANAGER`.
- **Current sUSG roles** (from all `RoleSet` events since deployment; confirmed with `roles()`): Admin Safe = `256` (`DEPOSIT_LIMIT_MANAGER`); PRT Safe = `32` (`REPORTING_MANAGER`). There is no `future_role_manager`.
- **Pausers** (pause-only): ControlTower `isPauser` = deployer EOA [`0xe08c2512F87cF63fb7D2325EDd08aEC7920aC2f6`](https://etherscan.io/address/0xe08c2512F87cF63fb7D2325EDd08aEC7920aC2f6) (EIP-7702-delegated EOA) and the PauserProxy. The PauserProxy is controlled by the same EOA plus EOA [`0x433a2561E1A7c2bE3DA5bD8F853093Fc9e5C0F14`](https://etherscan.io/address/0x433a2561E1A7c2bE3DA5bD8F853093Fc9e5C0F14). Pausing blocks only new deposits, borrows and leverage.
- **Position migrators:** None registered (no `SetIsPositionMigrator` events). A migrator could call `migrateFrom(account, collat, debt, 0, receiver)` and send any borrower's collateral to an arbitrary receiver. Only the Admin Safe can add one.

### Critical Permission Paths and Weakest Link

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Burn USG held by sUSG: `USG.setIsBurner(x, true)` then `burnDebt(sUSG, amount)` | Admin Safe (USG `owner`) | 3/5 multisig; no timelock; no cap | All 923,817 USG in sUSG at the December 11 snapshot |
| Move sUSG's USG: `set_role` → `add_strategy(malicious)` → `update_max_debt_for_strategy` → `update_debt` | Admin Safe (sUSG `role_manager`) | 3/5; no timelock | All 923,817 USG in sUSG at the December 11 snapshot |
| Unbacked USG mint: `setIsMinter(x)` → `mintDebt`, or `mintPegKeeper` | Admin Safe | 3/5; no timelock; no global cap | Dilutes USG and the sUSG backing value |
| Drain market collateral: `setCollatOracle(fake)` then borrow USG up to `maxMarketDebt`, or add a position migrator | Admin Safe (market and ControlTower `owner`) | 3/5; no timelock; `maxMarketDebt` is owner-settable | About $2.78M of market collateral backing USG on December 11 |
| Manipulate the USG price reference: aggregator `add_price_pair`/`remove_price_pair` | Admin Safe | 3/5; no timelock | IR and rewards-deduction behaviour; external lending oracles that use the aggregator |
| Replace the USG reference for borrower interest: `IRCalculator.setUSGOracle` | Admin Safe (IRCalculator `owner`) | 3/5 with no delay or address allowlist. The code caps `rMax` at 400% nominal annual interest. The highest configured cap on November 24 was 160.944%. | Borrower debt accrual across all 21 markets. |
| Change the frxUSD/crvUSD EMA: `set_ma_exp_time` | [Curve StableSwap-NG factory](https://etherscan.io/address/0x6a8cbed756804b16e05e741edabd5cb544ae21bf#readContract) `admin()` is the [AMM Owner Proxy](https://etherscan.io/address/0xeDA0108D5bB8cdE2ba4A59E22F3Ed5d211C77187#code). Its `execute` is restricted to the [Curve DAO address](https://etherscan.io/address/0x40907540d8a6C65c637785e8f8B742ae6b0b9968). | Pool requires nonzero EMA parameters and adds no call delay. | frxUSD quote used by the existing Morpho market and any fallback that reuses it. |
| Replace the crvUSD/USD Chainlink aggregator: `proposeAggregator` and `confirmAggregator` | Chainlink proxy `owner()` is the [4-of-9 Safe](https://etherscan.io/address/0x21f73D42Eb58Ba49dDB685dc29D3bF5c0f0373CA#readProxyContract), with a [module for Safe-confirmed transactions](https://etherscan.io/address/0x2e1B5a40Edc922bCE489668b11749B8eAbd67f6b#code). | Owner must propose and confirm the same address. The proxy adds no delay between calls. | crvUSD/USD input to the frxUSD quote used by Morpho. |
| Revoke the Frax USDC custodian's minter permission: frxUSD `removeMinter` | frxUSD `owner()` is the [4-of-7 Safe](https://etherscan.io/address/0xfFFffF4F3baC444b2C0ecf2A1840d018bE783937#readProxyContract). | Revocation has no token-level delay. Regrant via `addMinter` requires the [24-hour timelock](https://etherscan.io/address/0xb898Ad2976b4d8f2E21521C9db16b7497825E503#readContract). | Entire USG/frxUSD → USDC settlement route via this custodian. |
| Transfer sUSDe held in reUSD reserves | Re ICL Custodial Wallet and Redemption Reserves Custodian, both empty-code addresses. | Offchain MPC controls. No onchain quorum, cap or delay. | 48.0M and 69.9M sUSDe, respectively. A loss can impair the Re Protocol reUSD exit. |
| Block market repayments or liquidations by revoking USG burner permission | Admin Safe (USG `owner`) | 3/5 with no delay. Markets depend on `burnDebt` to settle debt repayment. | Recovery of market collateral and USG backing. |
| Stop sUSG yield | PRT Safe (2/3; the only funding path) | — | Yield only, not principal |
| Pause market deposits, borrows and leverage | Deployer EOA, PauserProxy EOAs | Pause-only | None (no material loss) |

**Weakest credible path to material loss:** The **Admin Safe ([`0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca`](https://etherscan.io/address/0x461B62CB3A7e9Df8f800aE058AE92F855F2c27Ca), 3-of-5, anonymous signers, no timelock)** can grant itself burner permission and burn the vault's entire USG balance in a single Safe batch, with no delay or cap ([USG.sol](https://etherscan.io/address/0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1#code)). That destroys 100% of sUSG's backing. The same Safe can also take the vault's USG through the `role_manager` strategy path, mint unlimited USG, or swap any market oracle. The direct Tangent principal-loss paths converge on this signer set. PRT, POD and OT signers overlap with it. The upstream Re Protocol custody path affects exit liquidity. Resupply's separate stablecoin affects LP collateral value. Inventory caveats: market roles were enumerated from MarketCreator events because `initializeMarket` emits none. Deployed sources match public repository commits, but several post-audit changes have only an AI review. See [Audits](#audits-and-due-diligence-disclosures).

### Programmability

- **Onchain:** sUSG accounting and PPS; market borrowing, interest indexes (IRCalculator), liquidations, Peg Keeper `update()` (permissionless) and USG price aggregation.
- **Manual or offchain:** sUSG yield amount and timing (weekly PRT Safe transfers), market onboarding and parameters, pausing, the Tangent liquidation bot, revenue split, and bad-debt handling (DAO "will try to sell the collateral").
- **PPS:** Computed onchain, but its growth depends on discretionary admin top-ups.

### External Dependencies

- **Curve:** Collateral LP tokens, USG peg pools, the USG price EMA, Peg Keeper target pools, and sUSG/USG secondary liquidity. Critical.
- **Convex, Stake DAO, f(x) Protocol, Curve gauges:** Collateral wrappers that hold the market collateral. Critical for collateral withdrawal.
- **Collateral stablecoins:** fxUSD, BOLD, Resupply reUSD, crvUSD, PYUSD, RLUSD, frxUSD, sDOLA, OUSD, sUSDS, USDT, USDC and msETH. Many are newer or synthetic, and a depeg of any large one creates USG bad debt.
- **fxUSD bridge exposure:** The two fxUSD markets had 822,441 USG of debt (35.3%) on December 11, up from 30.2% on November 24. At the November 24 snapshot, its Ethereum LayerZero adapter escrowed 39,678 fxUSD (0.20% of Ethereum fxUSD supply). The Base→Ethereum release route requires LayerZero Labs, Twinstake, Google, and one of Horizen, Polyhedra zkBridge, or Canary, with 20 confirmations. The LayerZero registry marks the Polyhedra zkBridge DVN as deprecated. The adapter's authority covers the escrowed fxUSD. Loss of that escrow or loss of confidence in the bridge could affect the fxUSD price and the two LP positions that back USG. [Ethereum escrow and receive configuration](https://etherscan.io/address/0xA07d8cc424421cC2bce0544a65481376f010A438#readContract) · [Base fxUSD OFT](https://basescan.org/address/0x55380fe7A1910dFf29A47B622057ab4139DA42C5) · [LayerZero DVN registry](https://metadata.layerzero-api.com/v1/metadata)
- **Re Protocol reUSD bridge status:** The LayerZero OFT adapter has configured peers for Avalanche, Arbitrum, Base and BNB Chain. At the snapshot, `paused()` is true and its downstream `minterBurner()` lacks reUSD's `MINTER_ROLE`. Canonical Ethereum minting through that configured route requires both unpausing the adapter and granting the handler the role. The adapter matters to holders relying on the Re Protocol exit asset. [reUSD adapter](https://etherscan.io/address/0x2BB4046022B9161f3F84Ad8E35cac1d5946e0e85#readContract) · [Mint handler](https://etherscan.io/address/0x0DfB42aA18CEed719617CD554304f6CA412a6B18#code) · [reUSD token permissions](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72#readProxyContract)
- **Resupply reUSD collateral.** Resupply borrowers mint reUSD using positions backed by crvUSD or frxUSD lent through Curve Lend or Fraxlend. Resupply's insurance pool held 1.78M reUSD on December 11 and serves Resupply's liquidations and bad debt. Impairment of Resupply collateral or failure of its liquidation or oracle machinery can weaken reUSD and transmit a loss through Tangent's three LP markets. Resupply recorded 10M reUSD in bad debt after its June 2025 exploit and proposed absorbing 6M through the insurance pool. The Ethereum reUSD token implements LayerZero OFT, with no `PeerSet` events from deployment through December 11. [Resupply token source](https://github.com/resupplyfi/resupply/blob/main/src/protocol/Stablecoin.sol) [Resupply collateral](https://docs.resupply.finance/resupply-protocol/collateralized-debt-positions) · [Insurance pool mechanics](https://docs.resupply.finance/resupply-protocol/insurance-pool) · [Resupply recovery plan](https://gov.resupply.finance/t/resupply-recovery-plan/47) · [Insurance pool onchain](https://etherscan.io/token/0x57aB1E0003F623289CD798B1824Be09a793e4Bec?a=0x00000000efe883b3304aFf71eaCf72Dbc3e1b577)
- **Frax USDC settlement:** The USG/frxUSD pool supplies frxUSD. Atomic USDC settlement through the custodian also depends on USDC reserves, the redemption fee and the revocable frxUSD minter permission. [Frax USDC custodian](https://etherscan.io/address/0x4F95C5bA0C7c69FB2f9340E190cCeE890B3bd87c#readProxyContract)
- **Tangent market oracles:** Chainlink, with Redstone and Curve `price_oracle` fallbacks, all wrapped by Tangent-deployed, admin-replaceable oracle contracts.
- **Yearn V3 vault code:** Immutable, audited and widely used.
- **Enso:** Routing for zaps and leverage ([repo README](https://github.com/Tangent-labs/tangent-contracts)).

## Operational Risk

- **Team:** The team is the former Convergence (CVG) team, which pivoted to Tangent by DAO vote after the August 2024 exploit ([history](https://docs.tangent.finance/docs/faq/history)). Individual team members are not identified in the docs, and no legal entity is disclosed.
- **Documentation:** Mechanism docs are good. Gaps: the governance section is a placeholder until the TAN TGE, the contracts page lists 12 of 21 markets and stale oracle addresses, the WTS list is empty, and no bug bounty or incident-response process is documented. The code is public on [GitHub](https://github.com/Tangent-labs/tangent-contracts).
- **Legal:** No entity is disclosed. The docs say 50% of Peg Keeper profits are shared with Swiss Stake AG, the Curve entity, because the Peg Keepers are forked from crvUSD.
- **Incident response:** Pausers exist and pauses have been used repeatedly. No public incident-response plan exists.

## Monitoring

| Target | What to watch | Getter / event | Threshold | Frequency |
|--------|---------------|----------------|-----------|-----------|
| USG [`0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1`](https://etherscan.io/address/0xb1c2db5d6ca03fce73dbd304d320bf76c55ae1b1) | Minter, burner and Peg Keeper grants; ownership | `SetIsMinter`, `SetIsBurner`, `SetIsIRProducer`, `SetIsPegKeeper`, `OwnershipTransferred` | Any event outside a MarketCreator market creation → **critical alert** | Real-time |
| USG | Supply jumps and burns from sUSG | `totalSupply()`; `Transfer(sUSG → 0x0)` not matched by a vault `Withdraw` | >5% supply change per day; any burn from sUSG | Hourly |
| sUSG [`0xf17d6f98a5c6eaa99d149079984119e0a4ef6900`](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900) | Role, allocation and exit changes | `RoleSet`, `UpdateRoleManager`, `UpdateFutureRoleManager`, `StrategyChanged`, `DebtUpdated`, `UpdateAccountant`, `UpdateWithdrawLimitModule`, `UpdateProfitMaxUnlockTime`, `Shutdown` | Any event → alert | Real-time |
| sUSG | Backing integrity while idle | `totalAssets()` and `USG.balanceOf(sUSG)`; `StrategyReported` with `loss > 0` | USG balance below accounted assets or any reported loss → critical | Hourly and on vault USG outflows |
| sUSG | Yield cadence | `StrategyReported` (vault self-report) | No report in 10 days | Daily |
| USG Oracle [`0x970b2f2cec66f92de81dae6af363d1d135dd2f97`](https://etherscan.io/address/0x970b2f2cec66f92de81dae6af363d1d135dd2f97) | Peg and price-source health | `price()`, `ema_tvl()`, constituent `ma_last_time()`; `AddPricePair`, `RemovePricePair`, `SetAdmin` | `price()` < 0.990 warning, < 0.980 critical; all feeds below 20,000 EMA LP tokens → critical; any pair or admin change | Hourly for prices and depth; real-time for events |
| IRCalculator [`0xB4e1d3bBd2843263d58B4D648C599512cea6e88b`](https://etherscan.io/address/0xB4e1d3bBd2843263d58B4D648C599512cea6e88b#readContract) | Interest oracle replacement | `USGOracle()`, `SetUSGOracle(address)`, `OwnershipTransferred` | Any oracle or owner change → alert and reassess borrower rates across all markets | Real-time events and hourly getter |
| USG/USDC and USG/frxUSD pools and their Convex reward pools | Exit depth and overlapping LP exits | `balances(0)`, `get_dy(1,0,1e23)`, reward-pool `Withdrawn` and Curve `RemoveLiquidityOne` | Quote asset < $100k per pool or 100k-USG loss > 2%. Requote funded liquidation sizes on withdrawals by either of the overlapping stakers. | Hourly quotes and real-time events |
| frxUSD/crvUSD Curve pool and crvUSD/USD Chainlink proxy | Upstream settings for Morpho's frxUSD leg | `ma_exp_time()`, `SetNewMATime`, factory `admin()`, proxy `aggregator()`, `owner()`, and `latestRoundData()` | Alert on any control or aggregator change, an invalid round, or Chainlink `updatedAt` more than 24 hours old. Reassess the leg before relying on its fallback. | Hourly getters and real-time events |
| Frax USDC custodian [`0x4F95C5bA0C7c69FB2f9340E190cCeE890B3bd87c`](https://etherscan.io/address/0x4F95C5bA0C7c69FB2f9340E190cCeE890B3bd87c#readProxyContract) and [frxUSD](https://etherscan.io/address/0xCAcd6fd266aF91b8AeD52aCCc382b4e165586E29#readProxyContract) | USDC settlement capacity and permission | Custodian `totalAssets()`, `previewRedeem()`, `redeemFee()`; frxUSD `minters(custodian)`, `MinterRemoved` and `MinterAdded` | Treat the custodian route as unavailable if `minters(custodian) = false` or available USDC is zero, regardless of the preview. Stop new allocations and reassess if a funded market loses the route or stressed proceeds fall below repayment plus execution costs. | Real-time permission events and hourly checks while exposed |
| Curve and Fluid pools in the [sizing appendix](#three-route-liquidation-capacity) | Swap-only USDC settlement | Curve `balances` and chained `get_dy` quotes with Fluid `estimateSwapIn` for the reUSD leg | Requote without any failed leg. If a funded size falls below repayment plus execution costs after a route loss or depth shock, stop new allocations and reassess. | Hourly while exposed |
| Curve LlamaLend and any funded sUSG/USDC Morpho market | Competing demand for exit depth | LlamaLend `total_debt()`, Morpho `market(id).totalBorrowAssets` and stressed settlement quotes in loan-token units | Reassess the vault cap if shared borrowing or exit withdrawals consume the tested settlement capacity. | Hourly while exposed |
| [Resupply reUSD](https://etherscan.io/address/0x57aB1E0003F623289CD798B1824Be09a793e4Bec) | Collateral impairment | Constituents' trade quotes and three Tangent markets’ oracle and `badDebt()` readings. Compare change in insurance pool reUSD balance. | reUSD market price below $0.99 or new Resupply or Tangent bad debt → reassess affected LPs and repayment capacity. Alert on any `PeerSet` event from the Resupply token and reassess the cross-chain mint path. | Real-time peer events, hourly price, daily debt and reserves |
| Re ICL and redemption reserve wallets | Custody outflows and exit depth | sUSDe `Transfer` events and `balanceOf(wallet)`; Re Protocol reUSD exit quote | Any reserve outflow → reconcile destination and amount with expected reserve movements. Reassess the sUSG/reUSD exit after an unexplained outflow. | Real-time events and daily balances |
| Markets (21) | Oracle and risk-parameter changes; bad debt | `SetOracle`, `SetMaxLTV`, `SetLiquidationThreshold`, `SetMaxMarketDebt`, `SetLiquidationFee`, `badDebt()`, new MarketCreator events | Any oracle or liquidation fee change or `badDebt > 0` | Real-time |
| System collateralization | Aggregate collateral against debt and against circulating USG | Σ `totalCollateral × collatOracle().latestAnswer(true) / 10^collatDecimals`, divided by Σ `MarketViewer.totalDebt` and by `USG.totalSupply() − Σ USG.balanceOf(peg keeper)`. There is no single backing getter | Debt coverage < 115%, or collateral per circulating USG < 1.05 | Daily |
| ControlTower [`0xf3f7669dceed2f985815011c19ed68f667267215`](https://etherscan.io/address/0xf3f7669dceed2f985815011c19ed68f667267215) | Migrators, creators, fee treasury | `SetIsPositionMigrator`, `SetIsMarketCreator`, `SetFeeTreasury`, `SetIsPauser` | Any `SetIsPositionMigrator(_, true)` → critical | Real-time |
| Admin Safe and PRT Safe | Signer and threshold changes | `AddedOwner`, `RemovedOwner`, `ChangedThreshold`, `EnabledModule`, `ChangedGuard` | Any event | Real-time |
| Peg Keepers ([USDC](https://etherscan.io/address/0xf89615f75c8161dc185c03020240905f6b66bad9#readContract), [frxUSD](https://etherscan.io/address/0x8a7f16508d1e8b48bdf36023f378cc04d9506d4e#readContract)) | Idle USG, debt, and the update cooldown | `USG.balanceOf(pk)`, `debt()`, storage slot 0 (`action_delay`) | `debt() > 0` while aggregator `price()` < 1, `action_delay` moved from 12 seconds, or a mint to a keeper above 1M USG | Daily |
| Peg Keeper Regulator [`0x887706612730b7a227f3bffd8c9a6e6c3cb3f19e`](https://etherscan.io/address/0x887706612730b7a227f3bffd8c9a6e6c3cb3f19e#readContract) | Deposit permission and the V2 bounds | `provide_allowed(pk)`, `price_deviation()`, `worst_price_threshold()`, `is_killed()`; `PriceDeviation`, `WorstPriceThreshold`, `SetKilled` | `price_deviation` above 0.001, any threshold or kill-switch change, or `provide_allowed > 0` while aggregator `price()` < 1 | Real-time events and daily getters |
| fxUSD and reUSD adapters | Escrow security and reUSD mint activation | fxUSD `balanceOf(adapter)` and LayerZero receive configuration; reUSD adapter `paused()` and token `hasRole(MINTER_ROLE, minterBurner)` | Unexpected escrow outflow, receive configuration change, or reUSD unpause or mint grant → reassess | Daily and on configuration events |

## Appendix: Contract Architecture

```
                         ┌──────────────────────────────────────────────┐
                         │  Admin Safe (3/5, NO timelock)               │
                         │  owner of every Tangent contract             │
                         └───────┬──────────┬───────────┬───────────────┘
           role_manager +        │ owner    │ owner     │ owner / admin
           DEPOSIT_LIMIT_MANAGER │          │           │
                                 ▼          ▼           ▼
┌──────────── Vault / Token ─────────────┐  ┌──────── Protocol ─────────────────────────┐
│ sUSG (Yearn V3.0.4 clone)              │  │ ControlTower ─ isMarketCreator ─► MarketCreator
│   100% idle USG (0.924M)               │  │   isPauser (EOA, PauserProxy)   │ clones
│   REPORTING_MANAGER: PRT Safe (2/3) ───┼──┤   feeTreasury = PRT Safe        ▼
│   weekly USG top-up + process_report   │  │ 21 Markets (isMinter + isBurner on USG)
└──────────────┬─────────────────────────┘  │   collatOracle (owner-settable)
               │ holds                      │   IRCalculator ─ mintIR ─► PRT Safe
               ▼                            │ Peg Keepers (USDC, frxUSD) ◄─ mintPegKeeper (owner)
┌────────── USG ─────────────────────────┐  │ Peg Keeper Regulator ◄─ USG Oracle (aggregator)
│ mintDebt / burnDebt(from ANY address)  │◄─┤
│ owner: setIsMinter / setIsBurner       │  └───────────────────────────────────────────┘
└────────────────────────────────────────┘
                     │ market backing on Dec 11 ($2.78M / 2.33M USG debt)
                     ▼
┌──────────────── Underlying ──────────────────────────────────────────────────┐
│ Curve LPs (fxUSD/USDC, BOLD/USDC, Resupply reUSD/scrvUSD, msETH/WETH, …)     │
│ wrapped in Convex FXN / Stake DAO / Curve gauges                             │
│ Oracles: Chainlink, Redstone, Curve price_oracle (Tangent wrappers)           │
│ Exit liquidity: Curve USG/USDC, USG/frxUSD, sUSG/Re reUSD; Pendle SY-sUSG    │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Three-route liquidation capacity at 86% LLTV <span id="three-route-liquidation-capacity"></span>

**Curve LlamaLend comparator.** The linked Ethereum controller takes sUSG collateral and lends **frxUSD**. At the appendix block its outstanding debt was 126,537.37 frxUSD against a **370,000 frxUSD borrow cap**. Its lender vault reported 140,536.32 frxUSD of total assets and `maxSupply() = type(uint256).max`. The controller had 14,002.29 frxUSD available to lend against about 243,462.63 frxUSD of remaining nominal borrow-cap headroom. New borrowing was therefore constrained by available frxUSD at that block. LlamaLend liquidators can sell sUSG into the same exit pools, while LLAMMA can also exchange collateral internally during soft liquidation. [Curve market](https://www.curve.finance/lend/ethereum/markets/0x50982EE00a61d52FaAdDaCbF42746DC0f764f9BF/) · [Controller](https://etherscan.io/address/0x50982EE00a61d52FaAdDaCbF42746DC0f764f9BF#readContract) · [Vault](https://etherscan.io/address/0x8B464B2230f74fc5F3B7f76D44280757816698Dd#readContract) · [Curve cap mechanics](https://docs.curve.finance/developer/llamalend-v2/lend-controller/)

**LlamaLend pricing.** The current ERC-4626 EMA wrapper multiplies Tangent's USG aggregator price, capped at 1, by the lower of `sUSG.convertToAssets(1e18)` and the wrapper's EMA of that conversion. It smooths increases in the share rate and passes decreases through immediately. The aggregator blends the USG/USDC and USG/frxUSD pool EMAs and treats both quote assets as $1. It returns par when neither pool reaches its 20,000 LP-token EMA floor. The adapter applies no independent frxUSD conversion, and upstream reverts propagate. At the appendix block the raw USG aggregator price was 0.995538 and the LlamaLend wrapper quoted **1.056445 frxUSD per sUSG**. That is a separate price from the USDC mark used in the Morpho simulations below. [USG aggregator](https://etherscan.io/address/0x970b2f2cec66f92de81dae6af363d1d135dd2f97#code) · [Capped adapter](https://etherscan.io/address/0xb1EE01bE033eAfF846359F2384c19ABdAB8e98D4#code) · [ERC-4626 EMA wrapper](https://etherscan.io/address/0xe36819c89116EDf6BCee2DeD0373e65030180ACC#code)

**Quote snapshot and routing.** Ethereum block [26,608,131](https://etherscan.io/block/26608131) (December 11, 2026 16:20:35 UTC, hash `0x90eab7bfdfc17e60d0327fe7457b5d43d5e8f34de5782ae1500a5c23f4ca9729`). At that block, one sUSG redeemed for 1.06392861 USG. The direct Curve EMA supplied a USDC-per-USG modeling mark of 0.99527030. At 86% LLTV the liquidation incentive factor is 1.04384134, or 4.384% above the debt repaid. The model values each seized share at 1.05889654 USDC and assigns it about 1.014423 USDC of debt repayment. This mark is an assumption for the simulation. The production oracle and fallback still require validation. [sUSG vault](https://etherscan.io/address/0xf17d6f98a5c6eaa99d149079984119e0a4ef6900#readContract) · [Morpho liquidation incentive](https://docs.morpho.org/learn/concepts/blue/liquidation/#liquidation-incentive-factor-lif)

| Route | Settlement path | Starting quote asset in the first pool |
|---|---|---:|
| A | Redeem sUSG to USG, then sell USG for USDC on Curve | 144,064 USDC |
| B | Redeem sUSG to USG, then swap through frxUSD and crvUSD to USDC on Curve | 233,487 frxUSD |
| C | Sell sUSG for Re Protocol reUSD on Curve, swap reUSD for USDT on Fluid, then swap USDT for USDC on Curve 3pool | 182,199 reUSD |

Route C skips the sUSG vault redemption. The Curve sUSG pool pays Re Protocol reUSD. Its separate Curve reUSD/USDC pool started with only 9,215 USDC, so the Fluid and 3pool path materially increases Route C's settlement capacity. Route B uses pool swaps through crvUSD. [Route A pool](https://etherscan.io/address/0x97BA10115da528c113462EDE9C20D7adc806D93f#readContract) · [Route B first pool](https://etherscan.io/address/0xEfc056790bb19702b2164ec6Ea6bA3AE01d81195#readContract) · [frxUSD/crvUSD](https://etherscan.io/address/0x13e12BB0E6A2f1A3d6901a59a9d585e89A6243e1#readContract) · [crvUSD/USDC](https://etherscan.io/address/0x4DEcE678ceceb27446b35C672dC7d61F30bAD69E#readContract) · [Route C first pool](https://etherscan.io/address/0xc6ac08424ee6d1373f03611b96f5da849594b6d8#readContract) · [Curve reUSD/USDC](https://etherscan.io/address/0xf74c91b36C26543A0Aa820bEf407A577e5498BF0#readContract) · [Fluid reUSD/USDT](https://etherscan.io/address/0xb96cee75211700bc148b95b1c907d726791f4457#readContract) · [Curve 3pool](https://etherscan.io/address/0xbEbc44782C7dB0a1A60Cb6fE97d0b483032FF1C7#readContract)

**Joint quote results.** For each scenario, split one position's seized sUSG across the routes in increments of 2,500 shares. Redeem the A and B shares and quote each Curve leg with `get_dy` and the Fluid leg with the resolver's `estimateSwapIn`. Each scenario uses one onward path for Route C and counts each pool once. At the quoted optima the three legs use distinct pools. The 1% margin is relative to repaid USDC debt and excludes gas, flash-liquidity fees and intervening trades. Columns headed A / B / C show shares sent down each route. Each case models enough seizable collateral for the repayment and keeps the oracle mark fixed. [Fluid estimator](https://etherscan.io/address/0x05Bd8269A20C472b148246De20E6852091BF16Ff#readContract)

| Scenario | Largest tested debt at ≥0% gross margin (USDC) | Debt with ≥1% gross margin (USDC) | A / B / C input (sUSG) | USDC proceeds at ≥1% margin |
|---|---:|---:|---:|---:|
| Observed pools, all three routes with Fluid onward | 522,428 | **502,139** | 122,500 / 197,500 / 175,000 | 507,414 |
| Observed pools, all three routes with Curve-only onward | 344,904 | 329,687 | 120,000 / 197,500 / 7,500 | 333,311 |
| Observed pools, A and B only | 337,296 | 322,079 | 120,000 / 197,500 / 0 | 325,772 |
| LP-exit fork, Fluid onward available | 342,368 | **327,151** | 0 / 150,000 / 172,500 | 330,472 |
| LP-exit fork, only Curve onward for C | 162,308 | 152,163 | 0 / 142,500 / 7,500 | 153,944 |
| LP-exit fork, C unavailable | 154,699 | **147,091** | 0 / 145,000 / 0 | 148,654 |

On the fork, the two stakers identified in the November stress withdrew their remaining Convex stakes at the December appendix block into the quote asset one-sided. The first exited both primary pools. The second exited USG/USDC and held zero in the USG/frxUSD reward pool. The withdrawals reduced the direct pool to about 1,210 USDC and the frxUSD pool to 183,583 frxUSD. The fork held the sUSG/reUSD pool and downstream liquidity fixed. The C-unavailable row removes that path to test dependence on it. [USG/USDC Convex rewards](https://etherscan.io/address/0x3eafd8c2b36b93a8463a5f460a01a1b3d37b6929#readContract) · [USG/frxUSD Convex rewards](https://etherscan.io/address/0x8d79fa117c3b3a4da1d3f1c037f2e500a2f6d70d#readContract)

**Provisional Morpho sizing.** Keep the vault allocation at **0 USDC pending oracle and execution validation**. If those checks pass, use **75,000 USDC as the initial per-vault allocation ceiling** at 86% LLTV. This is roughly 80% of the November overlap case's 1% gross-margin debt capacity, rounded down to a 5,000 USDC increment. At the November 24 fork block, a 1,000-USG search across A and B with the November mark and the same 86% LLTV selected a 99,000 USG sale through B alone. That yielded 95,334 USDC on 94,345 USDC of debt repaid, about 989 USDC before execution costs. Before funding, reproduce the proposed liquidation atomically after venue withdrawals, competing sales from LlamaLend or other lenders, and execution costs. A Morpho vault can cap its own allocation. Other lenders can supply directly to the same market, so monitor total borrows and shared exit depth. The 502k quote describes one liquidation against the tested pool state. [Morpho market mechanics](https://docs.morpho.org/learn/concepts/blue/) · [Morpho vault market caps](https://docs.morpho.org/curate/tutorials-v2/market-listing/)

---

## Risk Summary

### Key Strengths

- sUSG is an unmodified, immutable Yearn V3.0.4 vault. Deposits and withdrawals are instant, fee-free and 100% idle, and the accounting is donation-resistant.
- On December 11, Tangent's oracles show 119.2% aggregate collateral coverage with USG debt valued at $1, and all 21 markets report zero bad debt. Liquidations are permissionless and Tangent says it runs a liquidation bot.
- Four human audits (Egis, a Sherlock contest, two Pashov reviews) cover the USG token and markets, and all High and Medium findings were fixed or acknowledged.
- Everything is verifiable onchain: vault balance, market debt and collateral, and every yield report.

### Key Risks

- **USG has traded about 0.3–0.6% below peg since June 2026.** It has no redemption path. At the snapshot both Peg Keepers had zero deployed debt and therefore no below-peg withdrawal capacity. Their idle USG does not fund liquidations into USDC. `price_deviation()` is $1, so the V2 spot-versus-EMA check would constrain a later deposit only after a one-dollar divergence.
- **Exit liquidity is thin and concentrated.** A one-sided LP exit leaves the direct route short on a 75k USDC liquidation. After overlapping exits, the tested frxUSD-to-crvUSD swap route covers 50k–100k before costs, while each tested route falls short at 250k.
- **Distinct reUSD exposures.** A Resupply depeg can affect LPs backing 13.8% of Tangent debt as of December 11. Reserve custody at Re Protocol affects the sUSG/reUSD exit.
- **Tangent's markets apply the $1 USG assumption to borrowing and liquidation.** A depeg changes the economics of repayment and liquidation even while the market's debt inputs stay at par.
- **sUSG yield is discretionary.** It comes from weekly round-number transfers from a 2/3 Safe, not programmatic revenue routing. Those transfers equal about 48% of Tangent's self-reported revenue, not the documented 25%, while weekly revenue has roughly halved since late September.
- The young protocol (about 6 months of usage) has falling TVL ($4.81M peak to $1.85M on December 11), collateral concentrated in newer synthetic stablecoins and LP wrappers, and a predecessor exploit (Convergence, 2024).
- No bug bounty, no disclosed legal entity, and governance docs that are still a placeholder.

### Critical Risks

- **A 3/5 Admin Safe with no timelock can destroy sUSG's backing instantly.** It can grant itself burner rights and burn the vault's USG (`burnDebt` needs no allowance), take the USG through the vault's `role_manager`, mint unbacked USG, or replace market oracles. None of these powers is delayed or capped.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [x] **Unverified contract source** — Pass. sUSG (Yearn 3.0.4), USG, ControlTower, markets, oracles and Peg Keepers are verified on Etherscan.
- [x] **No audit** — Pass. Egis, Sherlock and Pashov (×2) audited the USG system, and Yearn audits cover the V3 vault.
- [x] **Unverifiable reserves** — Pass. Vault balance and market collateral are onchain.
- [x] **Total centralization** — Pass. Direct Tangent principal-loss authority sits with a 3/5 Safe. Tangent's EOAs hold pause-only roles. The Re reserve wallets affect the exit pool through the value of Re Protocol's deposit token. The Resupply token used in Tangent collateral has separate backing.

**All gates pass.**

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

- **Audits: 2.5.** Two or more reputable audits plus a public contest cover the USG code, and the vault uses audited Yearn code. There is no bug bounty, the Peg Keeper, Regulator and aggregator forks fall outside Tangent's audit scope, and complexity is high.
- **Historical: 4.0.** Meaningful usage covers about 6 months (since May 2026), with TVL well under $10M and falling. USG has been off-peg for about 5 months, and the team's previous protocol was exploited.

**Score: 3.25/5** — (2.5 + 4.0) / 2

#### Category 2: Centralization & Control Risks (Weight: 30%)

- **Governance: 4.5.** A 3/5 anonymous-signer Safe with **no timelock** holds unlimited power over USG mint and burn (including burning from sUSG), the sUSG role manager and market oracles. The holder meets the row-4 signer threshold. The lack of a timelock and the absence of meaningful limits on direct principal loss place it at 4.5.
- **Programmability: 3.0.** Accounting, interest and liquidations are onchain, but sUSG yield depends on manual weekly admin reports, and onboarding and parameters are manual.
- **External Dependencies: 4.0.** Critical integrations include Curve, Convex, Stake DAO, f(x), synthetic stablecoins and mutable oracle inputs. Resupply reUSD is a material LP dependency, with 13.8% of market debt exposed at the December 11 snapshot. Re Protocol is an exit dependency. The assessed Frax custodian had zero USDC on December 11. A swap-only route through crvUSD covered the smaller November stress cases and December 11 baseline quotes.

**Score: 3.83/5** — (4.5 + 3.0 + 4.0) / 3 ≈ 3.833

#### Category 3: Funds Management (Weight: 30%)

- **Collateralization: 3.5.** sUSG is fully backed by USG. Tangent's oracles show 119.2% aggregate USG collateral coverage at par on December 11, down from 125.0% on November 24. Collateral consists of mixed-quality LPs, the largest markets run near liquidation thresholds that assume $1 per USG, and USG trades below peg without native redemption. The Admin Safe can bypass the backing through mint and burn authority.
- **Provability: 2.0.** Reserves and collateral are fully onchain and verifiable, but valuations use admin-replaceable oracle wrappers and the yield amount is set offchain.

**Score: 2.75/5** — (3.5 + 2.0) / 2

#### Category 4: Liquidity Risk (Weight: 15%)

sUSG redeems to USG without a built-in delay. At the report snapshots, converting USG to dollars required a market sale from thin, concentrated pools. In the November fork, one-sided and overlapping exits reduced depth in both primary pools. The additional swap paths support smaller liquidations, while all tested standalone routes fall short of a $250k repayment after the overlapping exits. The peg has been persistently discounted.

**Score: 4.0/5**

#### Category 5: Operational Risk (Weight: 5%)

Team members are not individually identified, though the team has a known history. Mechanism docs are good, but governance and contract docs are incomplete. No legal entity, bug bounty or incident-response plan is disclosed.

**Score: 3.5/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.25 | 20% | 0.650 |
| Centralization & Control | 3.83 | 30% | 1.150 |
| Funds Management | 2.75 | 30% | 0.825 |
| Liquidity Risk | 4.0 | 15% | 0.600 |
| Operational Risk | 3.5 | 5% | 0.175 |
| **Final Score** | | | **3.40/5.0** |

No modifiers apply.

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.00–1.49** | **Minimal Risk** | Approved, high confidence |
| **1.50–2.49** | **Low Risk** | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | Approved with enhanced monitoring |
| **3.50–4.49** | **Elevated Risk** | Limited approval, strict limits |
| **4.50–5.00** | **High Risk** | Not recommended |

**Final Risk Tier: Medium Risk**

Defer funding an sUSG/USDC market until the USDC-denominated oracle and its fallback are validated, USDC liquidation proceeds support the proposed allocation under stress, and the curator can monitor coverage, liquidity, oracle controls and settlement permissions in real time.

---

## Reassessment Triggers

- **Time-based:** Reassess in 3 months (March 2027).
- **TVL-based:** Reassess if USG supply outside the Peg Keepers or sUSG `totalAssets` changes by more than 50%.
- **Peg-based:** Reassess if the USG aggregator `price()` stays below 0.990 for more than 24 hours, its eligible liquidity falls to zero, or any market records `badDebt > 0`.
- **Incident-based:** Reassess after any USG minter, burner or Peg Keeper change outside market creation, any change to Peg Keeper `price_deviation`, `worst_price_threshold`, `is_killed`, or `action_delay`, any sUSG role or strategy change, any market oracle or IRCalculator oracle replacement, revocation of Frax settlement permission while exposed, Resupply collateral impairment, an unexplained Re Protocol reserve outflow, a position-migrator registration, a timelock introduction, the TAN TGE or governance launch, or an exploit.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 11, 2026](https://github.com/yearn/risk-score/pull/621) | 3.40 | Refreshed TVL and coverage. Corrected the Resupply collateral and Re Protocol exit exposures, Tangent's liquidation fee and interest cap. Tested swap-only settlement on the November fork and December 11 state. External Dependencies moved from 4.25 to 4.0. Recorded Peg Keeper V2 `price_deviation` of $1 and a 12-second `action_delay`. Refreshed sUSG holders at block 26,607,775. Stated collateral per circulating USG ($1.192) and per total supply ($0.521) as a coverage monitor separate from the USDC-pool price. |
