# Protocol Risk Assessment: Flex

- **Assessment Date:** June 19, 2026 (Updated: December 1, 2026)
- **Token:** Flex yvUSD/USDC Lender position token (`ysUSDC`)
- **Chain:** Ethereum Mainnet
- **Token Address:** [`0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA)
- **Snapshot:** Onchain reads at Ethereum block [26536830](https://etherscan.io/block/26536830) (December 1, 2026, 17:42 UTC); USD values for WETH use the Chainlink ETH/USD feed ([`0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419`](https://etherscan.io/address/0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419)) at $1,685.39 at the same block.
- **Final Score: 2.57/5.0**

## Overview + Links

Flex is a **fixed-rate, CDP-style lending protocol inspired by Liquity V2**. Borrowers lock collateral in *Troves* and borrow a *borrow token*, paying a **fixed annual interest rate that they choose themselves** (bounded and adjustable with a cooldown). Lenders deposit the borrow token into a Yearn-V3-compatible *Lender* vault (an ERC-4626 tokenized strategy) and earn borrower interest plus surplus proceeds from collateral auctions. In exchange, lenders **absorb bad debt** from underwater liquidations, which is socialized atomically across the vault.

Liquidity is managed Liquity-V2-style through **redemptions**: when idle lender liquidity is insufficient (for a new borrow or for a lender withdrawal), the protocol redeems Troves — starting with the lowest interest-rate Troves — and **Dutch-auctions the seized collateral** to raise the borrow token. Borrowers can be liquidated by anyone once their collateralization ratio (CR) falls below the market's Minimum Collateral Ratio (MCR), with a liquidation fee that scales with how far below MCR the Trove sits.

The deployed protocol is the **v1.1 ("v2") revision**, merged to `master` on August 7, 2026 ([PR #20](https://github.com/flexmeow/flex-contracts/pull/20)) and deployed as new markets from `Factory` v1.1.0. The v2 revision reworks borrow and leverage flows around authenticated `troveCallback`s and direct auction settlement (the leverage zapper takes the redemption auction instead of using a flashloan), **redirects the borrower upfront fee from lenders to the protocol** as a first-loss buffer against bad debt, adds a configurable repay cooldown of up to one hour on newly created debt, and shortens the Lender's profit-unlock window to 4 days. The allocator layer Yearn deposits through was moved to a separate public repository, [`flexmeow/flex-allocator`](https://github.com/flexmeow/flex-allocator).

**Assessed token.** The token under assessment is the lending position token — the **Lender** ERC-4626 share (`ysUSDC`) of the largest live market: **yvUSD collateral / USDC borrow**. End users do not lend directly to Flex markets. They deposit USDC into Yearn's allocator vault `yvFlexUSDC` → `FlexLenderStrategy` → `Lender` (see *Appendix: Contract Architecture*). Direct Lender depositors would bear the curator-style risks that Yearn takes on as allocator. Flex now runs **seven endorsed markets**, six of them funded, and every funded Lender is held by a Yearn strategy:

- `yvFlexUSDC` lends USDC into the **yvUSD/USDC**, **ysyBOLD/USDC** and **yvcrvUSD-2/USDC** markets.
- `yvFlexWETH` lends WETH into the **yvWETH-2/WETH** market.
- Yearn's core [yvUSDC-1](./yearn-yvusdc.md) lends $250,000 into **siUSD/USDC**.
- [yvWETH-1](./yearn-yvweth.md) lends 717.05 WETH into **wstETH/WETH**.
- The **stcUSD/USDC** market is endorsed but has no lender or debt.

All six funded Lenders are described here because they share the same Lender code, the same Daddy-controlled parameters and the same lender-loss mechanics.

**Scoring scope.** The score applies to the assessed token, the **yvUSD/USDC Lender** (`ysUSDC`). Protocol-level factors count fully: shared code, audits, Flex governance and track record. Market-level factors use that Lender's own market: its collateral and oracle dependency, collateralization and exit liquidity. The other markets are isolated — bad debt in one is socialized only to that market's Lender — so they appear as context, not inputs to the score. Yearn's other Flex positions are scored in their own vault reports. Each market is isolated: it has its own TroveManager and Lender, and bad debt in one market is socialized only to that market's Lender. The collateral asset **yvUSD** is itself a Yearn V3 USDC vault that Yearn has assessed separately ([`yearn-yvusd.md`](./yearn-yvusd.md)).

**Links:**

- [Protocol Documentation](https://flexmeow.com/docs)
- [GitHub Repository — core](https://github.com/flexmeow/flex-contracts)
- [GitHub Repository — allocator](https://github.com/flexmeow/flex-allocator)
- [Audits folder](https://github.com/flexmeow/flex-contracts/tree/master/audits)
- [Risks page](https://flexmeow.com/risks)
- [Bug bounty (Mantis)](https://mantis.inverse.finance/bounties/flex/flex)
- [DeFiLlama](https://defillama.com/protocol/flex) - TVL tracking
- Collateral asset assessment: [yvUSD report](./yearn-yvusd.md)

## Audits and Due Diligence Disclosures

Flex has undergone **six security reviews**, all published in the repo's [`audits/`](https://github.com/flexmeow/flex-contracts/tree/master/audits) folder:

| Date | Reviewer(s) | Scope / commit | Headline result |
|------|-------------|----------------|-----------------|
| Feb 28, 2026 | Independent review (`FLEX-Audit-28-February-2026.md`) | commit `10ef9ed…` | 4 Medium (zombie-trove tracking, partial-liq, redemption of unhealthy troves, re-kick price-freeze) + several Low/Info; some marked "will not fix" (Liquity-V2-inherited behaviors) |
| March 2026 | **HHK** & **adriro** (`2026-03-Flex-report.pdf`) | v1 core | 1 High (arbitrary `raw_call` in LeverageZapper enabling trove theft), 3 Medium, 7 Low |
| April 27, 2026 | Independent review (`flex-audit-27-april.md`) | v1 core | FLEX-001 High (stale Lender PPS enabling atomic bad-debt-escape / auction-surplus capture), FLEX-002 (upfront-fee basis) + others |
| May 7, 2026 | **Dedaub** (`Flex-May-07-2026-Dedaub.pdf`) | v1 core, commit `b4b9656…` | 0 Critical, 0 High; Medium issues reported RESOLVED |
| **Aug 5, 2026** | **Dedaub** (`Flex-v1.1-August-05-2026-dedaub.pdf`) | v1.1/v2 upgrade, commit `92dfb87b…`; `auction.vy`, `factory.vy`, `Lender.sol`, `LenderFactory.sol`, `leverage_zapper.vy`, `trove_manager.vy` | **0 Critical, 0 High, 0 Medium, 0 Low**; two advisory issues (A1 upfront-fee suppression via helper Trove, A2 same-ID re-kick repricing stale takes), both **DISMISSED** by the team |
| **Aug 11, 2026** | **Zero Cool** (`zero-cool-flex-v2-review.pdf`) — [autonomous AI security agents](https://zerocool.ai/) | deployed `master`, commit `b96c12a1…`; 10 files incl. `trove_manager.vy`, `Lender.sol`, `auction.vy`, `dutch_desk.vy`, `registry.vy` | 1 High, 7 Medium, 4 Low reported. Yearn security review concluded most are invalid; the rest are low/info or intended behavior, not open blockers |

Dedaub's review of the v2 upgrade is a genuinely clean result: three auditors, two weeks, and no findings above advisory severity. Its two advisories were both dismissed by the team — A1 (a helper Trove at the minimum rate depresses the debt-weighted average that sets the upfront fee, undercollecting up to ~$24K on a $1M position in an empty market) reduces `unclaimed_protocol_fees`, which is precisely the first-loss reserve standing between bad debt and lender principal.

The **Zero Cool review** is an autonomous-agent report against the deployed commit. It classified 12 items as open; Yearn security's review of those items concluded that **most are invalid**, and that the remainder are low/informational or **intended protocol behavior** rather than exploitable lender-loss bugs. Cached Lender share price and Yearn profit-unlock are intentional: realized profit unlocks over 4 days, so a depositor cannot atomically harvest previously accrued interest, and the Lender keeper is a hard-coded address rather than a permissionless caller. Exiting before a loss is socialized is available to any shareholder by withdrawing — it is not a callback-specific hole. Partial bounded redemptions are not a practical concern at current Trove counts.

When the v1 market was wound down in August 2026 the exiting allocator strategy redeemed at the cached price and ~$913 of interest accrued since the prior report was left behind, lifting the residual Lender's price per share to ~1.51 for the ~1,327 shares that stayed ([`Reported` event, block 25756324](https://etherscan.io/tx/0x20ba4c339bba4c750fa2a19d2caf762512b22232a122c41284b95eb4caa0c254)). That leftover is the intended profit-unlock / cached-PPS behavior of a Yearn TokenizedStrategy, not evidence of an unpatched bug.

**Audit scope vs. deployed/Yearn-path code.** The six reviews cover the **core protocol**; `flex-contracts` `master` has had no code change since the Zero Cool report was added on August 11, 2026, and every live TroveManager — including the three markets endorsed since October 28 — is a byte-identical clone of the same template deployed through `Factory` v1.1.0. The yvUSD, yvWETH-2, wstETH/WETH and stcUSD/USDC markets use the `morpho_oracle.vy` wrapper merged to `master` in [PR #19](https://github.com/flexmeow/flex-contracts/pull/19). The ysyBOLD and yvcrvUSD-2 oracles live on open pull requests ([#22](https://github.com/flexmeow/flex-contracts/pull/22), [#23](https://github.com/flexmeow/flex-contracts/pull/23)) and are Etherscan-verified; both were reviewed by Yearn security and Zero Cool even though they are not yet merged to `master`. The siUSD oracle backing the siUSD/USDC market lives on open [PR #27](https://github.com/flexmeow/flex-contracts/pull/27) and is Etherscan-verified; whether it was reviewed by Yearn security or an external party is not documented — `TODO`: confirm its review status with the Flex team. The wstETH/WETH and stcUSD/USDC deployments are on open PRs [#28](https://github.com/flexmeow/flex-contracts/pull/28) and [#29](https://github.com/flexmeow/flex-contracts/pull/29); locked-yvUSD ([#24](https://github.com/flexmeow/flex-contracts/pull/24)) and sDOLA ([#26](https://github.com/flexmeow/flex-contracts/pull/26)) oracle PRs back no endorsed market. The **allocator layer** (`Strategy.sol`, `StrategyFactory.sol`, `ExitRouter.sol` and the newer `LidoFlexLenderStrategy` / `InfinifiFlexLenderStrategy` in [`flexmeow/flex-allocator`](https://github.com/flexmeow/flex-allocator)) is Yearn V3 strategy code, not protocol core — it is covered by Yearn's strategy-security process and was reviewed by Zero Cool plus Yearn internal security. On November 12, 2026 the allocator added minimum-collateral checks to `forceFreeFunds` and a new `FlexExitRouter` ([PR #3](https://github.com/flexmeow/flex-allocator/pull/3)); on November 18 it removed the pending-auction guards ([PR #4](https://github.com/flexmeow/flex-allocator/pull/4)). Those changes apply to strategies deployed from that code — the yvUSDC-1 and yvWETH-1 strategies — not to the four older allocator strategies, which are immutable.

**Complexity:** The onchain surface is **substantial** — a full Liquity-V2-style CDP engine (`trove_manager.vy`, `sorted_troves.vy`, `dutch_desk.vy`, `auction.vy`, `factory.vy`, `registry.vy`) written in Vyper, plus a Solidity Yearn-V3 lender layer (`Lender.sol`, `LenderFactory.sol`), a per-market price oracle, and an allocator strategy with an exit router. The v2 callback-based borrow and leverage flow adds re-entrancy-adjacent surface that did not exist in v1. The codebase ships a Slither config and Foundry invariant tests (e.g. `test/invariant/DebtInvariant.sol`).

**Other unresolved items:** A few low-severity items are explicitly "will not fix" as inherited Liquity V2 behavior (interest-dust rounding, small-repay interest baking). No outstanding Critical finding exists on any reviewed component.

### Bug Bounty `[If Applicable]`

- **[Flex bug bounty on Mantis](https://mantis.inverse.finance/bounties/flex/flex) — currently paused.** Published November 18, 2026 and verified by Mantis staff. Rewards are set by the project: **Critical $20,000–$200,000, High $5,000–$20,000**. Scope is Flex-owned code in [`flex-contracts`](https://github.com/flexmeow/flex-contracts) and [`flex-allocator`](https://github.com/flexmeow/flex-allocator), including the allocator strategies and exit router. Out of scope are findings that originate in third-party dependencies or shared Yearn contracts, findings that depend on an administrator using existing privileges, and known issues. At the December 1, 2026 page read (last updated November 30) the program shows **"Paused — Not accepting new reports"**; existing conversations stay open and the page notes that closed bounties can reopen.
- **Listed known issue (Medium).** A Lender redemption that must sell collateral examines at most 1,000 Troves; if those Troves cannot cover the request, the auction sells only the collateral it reached while the Lender still burns all submitted shares. The bounty page lists two protections: management can set a minimum collateral amount on `forceFreeFunds`, and users exiting through `ExitRouter` can set a minimum per strategy. Onchain, those parameters exist only on the strategies and router deployed from the November 12 allocator code (yvUSDC-1's siUSD leg and yvWETH-1's wstETH leg, router [`0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a`](https://etherscan.io/address/0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a)). The four older allocator strategies keep the original router ([`0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD)) and a `forceFreeFunds(_amount, _minOut)` that bounds only the asset delivered atomically. The issue is not reachable at current Trove counts — the largest market has 10 Troves, against the 1,000-Trove limit.
- Dedaub's report recommended "a public bug bounty program" alongside multiple independent audits; the program now exists but is not accepting reports.

## Historical Track Record

- **Time in production: ~6.5 months; the v1.1 code ~4 months.** The first live core contracts and the original yvUSD/USDC market were deployed May 12–14, 2026. The markets carrying debt today run the v1.1 code: [yvUSD/USDC](https://etherscan.io/address/0x8ee72c388aA73096338EE18CD46a39D98b8983c9) deployed **August 5** and endorsed August 7; [ysyBOLD/USDC](https://etherscan.io/address/0xADf4E0226d59aac20272023c04B4DcF5Ade7Fc6E) deployed **August 12** and endorsed August 13; [yvcrvUSD-2/USDC](https://etherscan.io/address/0x7582b47486F75F5D675f260d357972cD0DbEeA2E) deployed **August 23** and endorsed August 24; [yvWETH-2/WETH](https://etherscan.io/address/0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C) deployed **September 16** and endorsed September 17; [siUSD/USDC](https://etherscan.io/address/0x0D50e97b521D62E1509Ca408ADE621658c367bed) deployed **October 28** and endorsed October 29; [wstETH/WETH](https://etherscan.io/address/0x5fF405CC51705D609F7F2CCc2Bb36a66675938fC) deployed **November 5** and endorsed November 8; and [stcUSD/USDC](https://etherscan.io/address/0x29e3962CB7a153bFB79c2a5b4466121422154ff9) deployed **November 18** and endorsed **November 24, 2026** (no debt yet). Earlier broadcast artifacts date to October 2025, indicating an extended testnet/redeploy history.
- **TVL: ~$3.11M.** [DeFiLlama](https://defillama.com/protocol/flex) reports $3,113,422 for Flex on December 1, 2026, its highest reading, up from $1,936,779 on October 27 (+61%) and $1,090,024 on September 2. TVL drifted down to $1.67M by November 24, mostly as yvUSD/USDC debt fell from $607K to $434K between November 12 and 19. It then rose once Yearn's core vaults started lending: yvUSDC-1 put $250,000 into siUSD/USDC on November 24, and yvWETH-1 lent 145 WETH into wstETH/WETH the same day, raised to 347.83 WETH on November 29 and to 717.05 WETH on November 30. This reconciles with onchain collateral at the snapshot: $509,767 (yvUSD) + $235,867 (ysyBOLD, of which $8,702 is unpledged residue) + $66,939 (yvcrvUSD-2) + $598,947 (yvWETH-2) + $287,598 (siUSD) + $1,346,583 (wstETH) + $24,336 (retired v1 market) = **$3,070,038**, within 1.4% of DeFiLlama.
- **Security incidents:** None known. From October 27 to the snapshot, no market emitted a `BadDebt` event, and no Lender or Yearn allocator strategy reported a loss across 47 Lender reports and 51 strategy reports. The redemption path was exercised 119 times (`RedeemTrove`), 93 of them in the ysyBOLD market. Four liquidations cleared without bad debt:
  - October 29: a 29,615.78 USDC yvcrvUSD-2 Trove ([tx](https://etherscan.io/tx/0x8eb59160be130df9df88873a85f85279291d2e1daefe110e004046dc59ad60a7)).
  - November 5: a 28,538.62 USDC ysyBOLD Trove ([tx](https://etherscan.io/tx/0x57562632c3e878446c2e4cd1bb09f00684e21a824fe859ea37fda7b820ee7281)) and a 28,449.37 USDC yvcrvUSD-2 Trove ([tx](https://etherscan.io/tx/0xc7b922ee1450fcad9133cab270f90487e07b7176d365801612f61b8e46f66c33)).
  - November 8: a 1,285.89 USDC yvcrvUSD-2 Trove ([tx](https://etherscan.io/tx/0x172b4fad2ad3a56af27323fad0647b1a5eb0fd283b22084361d4661950b83e7a)).

  The yvcrvUSD-2 liquidations followed the crvUSD price slipping to ~0.995 — the looped Troves that sat at 110.25–110.47% in October. The earlier record: one 2,682.35 USDC ysyBOLD liquidation on September 16, 2026 ([tx](https://etherscan.io/tx/0x760628050580eafab0cc188b106f467c334784d0ddd442c1d42ce4ec186a426f)), also without bad debt.
- **Migration event, August 2026.** The original yvUSD/USDC market was wound down and replaced rather than upgraded — the v1 market's Troves closed, the allocator strategy [`0x467Ce108…7751`](https://etherscan.io/address/0x467Ce10870747372968ba98463A1d9af9Fb27751) redeemed its ~$800K of Lender shares in three tranches between August 13 and August 19, and the strategy was revoked from the `yvFlexUSDC` vault. No loss was reported on any of the exits. The retired v1 `TroveManager` still holds 23,327.17 yvUSD (~$24,336) against 147 wei of debt in a zombie Trove; its Lender retains $2,001 against 1,232 shares, a price per share of **1.62** built from interest that accrued after the large holder exited (Yearn TokenizedStrategy profit-unlock: remaining shares keep interest that was not yet unlocked).
- **Governance actions, August 24, 2026.** Daddy executed two transactions three minutes apart. The first ([`0xe1e6f4b0…`](https://etherscan.io/tx/0xe1e6f4b0a3c67389804fbcf80acbf29dc46e923de7f24ca56f76471ca194bf63)) **unendorsed the retired v1 yvUSD/USDC market and the never-funded siUSD/USDC market** — both now report `market_status = 2` — and simultaneously set **`depeg_mode = true`** on the ysyBOLD oracle, removing that market's artificial 0.99 floor on BOLD/USDC. The second ([`0xe292a429…`](https://etherscan.io/tx/0xe292a42968fa1b2b5b406c8e7819ad2a404aaedb7e3afaf7864d5af6a5379290)) endorsed the new yvcrvUSD-2/USDC market. Both the retirement of dead markets and the removal of the price floor are lender-protective choices; the point of record is that all three took effect immediately, with no timelock.
- **Governance action, September 17, 2026.** The Safe configured the new ysWETH Lender through Daddy and endorsed the yvWETH-2/WETH market in one transaction ([`0xfb37c1c9…`](https://etherscan.io/tx/0xfb37c1c926d7527c79f9c0549d6d9394ffefc68f02ac3a7b76ecb813bcdc99ff)). Like the August actions, it took effect immediately.
- **Governance actions, October 29 – November 24, 2026.** Four Safe executions, all effective on signature:
  - October 29: endorsed siUSD/USDC ([tx](https://etherscan.io/tx/0x33bcc5ea34f70c94c690f73e4947efc6c183c4b3b4f3ce2d27ffd0b2cf17f18e)).
  - November 8: endorsed wstETH/WETH ([tx](https://etherscan.io/tx/0xb5b2c353282bd647282ef2eafe899403ed5abf20ffcd4ac591479afd3acde4a1)), and three blocks later **changed the Safe's owner set** ([tx](https://etherscan.io/tx/0x0eeacaf38f11be074a691ef623e15700900cd59563fe2564b7f7d11a8e8cdb8d)): two original owners were removed and two added, one of them the Yearn Strategist MultiSig (see *Governance*).
  - November 24: endorsed stcUSD/USDC ([tx](https://etherscan.io/tx/0x7dcfbff1b06696428a573d7b39b2f995ab3f43c75baaddb18e4bb37235bff997)).
- **Concentration risk:** Every funded Lender is ≥96% held by a Yearn strategy: the four allocator strategies hold 99.81–99.97% of their Lenders, yvUSDC-1's strategy 96.08% of the siUSD Lender and yvWETH-1's strategy 99.51% of the wstETH Lender, with the Yearn Strategist MultiSig holding the remainder. Behind the allocators, **the Yearn Treasury holds 90.9% of `yvFlexUSDC`** ([`0x93A62dA5a14C80f265DAbC077fCEE437B1a0Efde`](https://etherscan.io/address/0x93A62dA5a14C80f265DAbC077fCEE437B1a0Efde), 1.0M of 1.10M shares) and **the Yearn yETH Recovery Vault 96.8% of `yvFlexWETH`** ([`0xd7a540ba3626c0aa66e7DB4088971d0CD64695B6`](https://etherscan.io/address/0xd7a540ba3626c0aa66e7DB4088971d0CD64695B6)). The TVL growth is therefore Yearn's own allocation, now including two of its core vaults, rather than third-party lending. Borrowers are concentrated: 34 Troves across six funded markets. In the two newest funded markets **Yearn is on both sides**:
  - siUSD/USDC's single Trove belongs to yvUSD's `InfinifiFlexLooperStrategy` ([`0x763907dF6CE37BAEf1b7EAf7E67E43Ac59578568`](https://etherscan.io/address/0x763907dF6CE37BAEf1b7EAf7E67E43Ac59578568), 8.0x leverage, max 9x) and is funded by yvUSDC-1.
  - wstETH/WETH's 717-WETH Trove belongs to yvWETH-2's `LidoFlexLooperStrategy` ([`0xFEDBE4377C42365b2349f85869e8464d15bA704b`](https://etherscan.io/address/0xFEDBE4377C42365b2349f85869e8464d15bA704b), 9.99x leverage, max 11x) and is funded by yvWETH-1.

  Yearn's SMS manages all four of these strategies. The largest position is 26.6% of debt in yvUSD, 53.0% in ysyBOLD, 44.4% in yvcrvUSD-2 and 17.7% in yvWETH-2.
- **Peg / depeg history:** No depeg event. Each market's collateral and borrow token share a denomination. The yvcrvUSD-2 oracle's implied crvUSD/USDC price dipped to ~0.995 on October 29 and November 8, which preceded three liquidations in that market; it reads 0.99841 at the snapshot. The ysyBOLD oracle's implied BOLD/USDC price reads 1.00454 (the Curve pool's `price_oracle(0)` quotes the inverse, 0.99548).

## Funds Management

Flex runs **seven endorsed markets**, six of which carry debt. Every funded Lender is held by a Yearn strategy:

- **User USDC → `yvFlexUSDC` (Yearn V3 allocator vault) → `FlexLenderStrategy` → `Lender` (`ysUSDC`) → market lending** for the yvUSD, ysyBOLD and yvcrvUSD-2 markets. The assessed token sits on this path.
- **`yvFlexWETH` → `FlexLenderStrategy` → `Lender` (`ysWETH`)** for the yvWETH-2 market.
- **Yearn's core vaults** lend directly through the newer strategy type: [yvUSDC-1](https://etherscan.io/address/0xBe53A109B494E5c9f97b9Cd39Fe969BE68BF6204) through `InfinifiFlexLenderStrategy` ([`0x774b9e40C571867cA5f5660D245467Ff631126ef`](https://etherscan.io/address/0x774b9e40C571867cA5f5660D245467Ff631126ef), $250,000, 1.38% of yvUSDC-1) into siUSD/USDC, and [yvWETH-1](https://etherscan.io/address/0xc56413869c6CDf96496f2b1eF801fEDBdFA7dDB0) through `LidoFlexLenderStrategy` ([`0x61b1DEf6D44D5052dBAc0aD20E4648F7F9d708d5`](https://etherscan.io/address/0x61b1DEf6D44D5052dBAc0aD20E4648F7F9d708d5), 717.05 WETH, 13.31% of yvWETH-1) into wstETH/WETH. Both are managed by Yearn's Strategist MultiSig, and neither sits in its vault's default withdrawal queue.

The `yvFlexUSDC` vault holds **$1,121,972** and allocates it across four strategies — **62.3% of it sits in Flex**:

| Strategy | Address | Allocation | Underlying | Withdrawable now |
|----------|---------|-----------:|------------|----------:|
| Flex yvUSD/USDC Lender | [`0x7501EAE6…D737b`](https://etherscan.io/address/0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b) | $436,496 (38.9%) | Flex Lender [`0xD93Dade7…e8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA) | $2,978 (Lender idle) |
| USDC to yvUSDS-1 Depositor | [`0x3bf60b6C…544b`](https://etherscan.io/address/0x3bf60b6Cd2a0d5543Fbb680a287E204B49B3544b) | $423,464 (37.7%) | [yvUSDS-1](./yearn-yvusds.md) — not a Flex position | $423,661 |
| Flex ysyBOLD/USDC Lender | [`0xDd58AeFE…b5176`](https://etherscan.io/address/0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176) | $191,604 (17.1%) | Flex Lender [`0xf4996Ca4…a03C`](https://etherscan.io/address/0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C) | $0 |
| Flex yvcrvUSD-2/USDC Lender | [`0xC818A0Be…f39d`](https://etherscan.io/address/0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d) | $70,409 (6.3%) | Flex Lender [`0xc1f281A3…eC84`](https://etherscan.io/address/0xc1f281A3643F219636F97F6E687A33704950eC84) | $13,164 (Lender idle) |

On November 24, 2026 the vault revoked its Sky sUSDS strategy and replaced it in the same transaction with the USDC to yvUSDS-1 Depositor ([tx](https://etherscan.io/tx/0x68dfc3526fa2c10620c0a08533b2afd7903adfd4acc52bd2c0efa4c3754b115c)), a `USDCToUSDS` strategy holding 378,116.85 yvUSDS-1 (423,661 USDS).

The `yvFlexWETH` vault ([`0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F`](https://etherscan.io/address/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F)) holds **310.61 WETH (~$523,500)**. All of it sits in the Flex yvWETH-2/WETH Lender strategy ([`0x7E4a6A89583e117C641aB3ce8897209800A3F2E3`](https://etherscan.io/address/0x7E4a6A89583e117C641aB3ce8897209800A3F2E3)); the second queued strategy, yvWETH-1 ([`0xc56413869c6CDf96496f2b1eF801fEDBdFA7dDB0`](https://etherscan.io/address/0xc56413869c6CDf96496f2b1eF801fEDBdFA7dDB0)), holds 1 wei of debt.

The endorsed market set is enumerable onchain via `Registry.get_all_markets()`, which returns nine `TroveManager`s of which seven carry `market_status = 1` (endorsed) and two `market_status = 2` (unendorsed). Endorsement and unendorsement are Daddy-only and observable through `EndorseMarket` / `UnendorseMarket`. Both allocator vaults are governed by Yearn's standard [`RoleManager`](https://etherscan.io/address/0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41) (see *Centralization*).

| Market | TroveManager | Lender | Collateral | Debt | Pledged collateral value | Backing CR | Troves |
|--------|--------------|--------|------------|-----:|-----------------:|----------:|-------:|
| yvUSD/USDC | [`0x8ee72c38…83c9`](https://etherscan.io/address/0x8ee72c388aA73096338EE18CD46a39D98b8983c9) | [`0xD93Dade7…e8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA) | yvUSD | $435,173 | $508,750 | **116.91%** | 9 |
| ysyBOLD/USDC | [`0xADf4E022…Fc6E`](https://etherscan.io/address/0xADf4E0226d59aac20272023c04B4DcF5Ade7Fc6E) | [`0xf4996Ca4…a03C`](https://etherscan.io/address/0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C) | ysyBOLD | $192,331 | $227,165 | **118.11%** | 6 |
| yvcrvUSD-2/USDC | [`0x7582b474…eA2E`](https://etherscan.io/address/0x7582b47486F75F5D675f260d357972cD0DbEeA2E) | [`0xc1f281A3…eC84`](https://etherscan.io/address/0xc1f281A3643F219636F97F6E687A33704950eC84) | yvcrvUSD-2 | $57,422 | $66,939 | **116.58%** | 6 |
| yvWETH-2/WETH | [`0xEe27D81B…334C`](https://etherscan.io/address/0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C) | [`0x0d57098e…9E36`](https://etherscan.io/address/0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36) | yvWETH-2 | 310.89 WETH ($523,963) | 355.38 WETH ($598,947) | **114.31%** | 10 |
| siUSD/USDC | [`0x0D50e97b…7bed`](https://etherscan.io/address/0x0D50e97b521D62E1509Ca408ADE621658c367bed) | [`0xd3E15f39…0071`](https://etherscan.io/address/0xd3E15f39A381620c1400cEBd06CF92AD100E0071) | siUSD | $249,655 | $285,244 | **114.26%** | 1 |
| wstETH/WETH | [`0x5fF405CC…38fC`](https://etherscan.io/address/0x5fF405CC51705D609F7F2CCc2Bb36a66675938fC) | [`0xa411c4D2…498D`](https://etherscan.io/address/0xa411c4D26EF24e8A727F1cdeeabf85F1fA50498D) | wstETH | 719.10 WETH ($1,211,967) | 798.97 WETH ($1,346,583) | **111.11%** (MCR 104%) | 2 |
| stcUSD/USDC | [`0x29e3962C…4ff9`](https://etherscan.io/address/0x29e3962CB7a153bFB79c2a5b4466121422154ff9) | [`0x25E69d52…b507`](https://etherscan.io/address/0x25E69d5256b7c47541C203d2324BE2CD0898b507) | stcUSD | $0 | $0 | — | 0 |
| yvUSD/USDC (unendorsed) | [`0xd82DB989…2e49`](https://etherscan.io/address/0xd82DB9893751E9C90E2a6C3bE31183048E8E2e49) | [`0x33C45216…B732`](https://etherscan.io/address/0x33C45216E121E31f1a8CD24C7E9d0d0C9e29B732) | yvUSD | 147 wei | $24,336 | — | 0 |
| siUSD/USDC v1 (unendorsed) | [`0x484E3c28…C09D`](https://etherscan.io/address/0x484E3c28A99282Ce0682f65A5F902876f370C09D) | [`0x9a28d962…2456`](https://etherscan.io/address/0x9a28d962aF18B304cA2bA16bf998D1EaF8452456) | siUSD | $0 | $0 | — | 0 |

The collateral column counts only collateral pledged against Troves. The yvUSD, ysyBOLD and siUSD markets also hold unpledged residue in fully-redeemed Troves: $1,017, $8,702 and $2,354 respectively (see *Collateralization*). Lenders keep idle cash near zero by design — deployed cash earns borrower interest; idle at the snapshot is $2,978 (yvUSD), $13,164 (yvcrvUSD-2), $10,743 (siUSD) and 1.60 WETH (wstETH). Lender withdrawals beyond idle cash go through the `FlexExitRouter`, which Dutch-auctions borrower collateral and delivers proceeds to the exiting user.

### Accessibility `[If Applicable]`

- **Lending (mint of `ysUSDC`):** Permissionless ERC-4626 deposit of USDC into the Lender — anyone can mint Lender shares against deposited assets, up to the $2,000,000 per-Lender `depositLimit` on USDC Lenders (10,000 WETH on the two WETH Lenders). The Yearn strategies in front of them are access-gated: `open = false` and `availableDepositLimit` returns 0 for any address other than the allow-listed Yearn vault, so vault users cannot lend directly to a market.
- **Redeeming (burn of `ysUSDC`):** Permissionless `withdraw`/`redeem` at the Lender. At the strategy layer, `availableWithdrawLimit` is **$2,978** on the yvUSD leg, $0 on ysyBOLD, $13,164 on yvcrvUSD-2 and 0 on yvWETH-2 — Lenders stay essentially fully deployed by design. Users exit through the `FlexExitRouter`, which sets a proceeds receiver so the withdrawal is delivered directly to the exiting user: any idle cash atomically, the remainder asynchronously via a redemption auction. Anyone can exit at any time this way; Yearn SMS `forceFreeFunds` is an optional management path, not a gate on user exit.
- **Borrowing:** Permissionless — anyone can open a Trove. A configurable `repay_cooldown` (max 1 hour) must elapse between opening or increasing debt and repaying or closing it.
- **Fees / rate limits:** Borrowers pay an **upfront fee** (~1 week of the market-average rate) and a **premature-rate-adjustment fee**; both now accrue to the protocol as a first-loss buffer against bad debt rather than to lenders. Lenders pay a **10% performance fee** — `performanceFee` reads **1000 bps** on all six funded Lenders with `performanceFeeRecipient = Daddy`. Realized lender profit unlocks linearly over `profitMaxUnlockTime = 4 days`. Both allocator vaults' own deposit limits are effectively uncapped.

### Token Mint Authority

The assessed token `ysUSDC` is a **Yearn V3 `BaseHooks` TokenizedStrategy** (ERC-4626). Shares are not mintable by any privileged role — they are minted/burned **only** through permissionless `deposit`/`mint`/`withdraw`/`redeem`, and every mint is **fully backed in the same transaction** by the USDC the depositor transfers in. There is no `MINTER_ROLE`, no whitelist mapping, and no owner mint path.

**Mint mechanism:** Permissionless ERC-4626 deposit (asset deposited atomically; shares priced off the strategy's cached `totalAssets`).

**Mint requires backing:** Yes — USDC must transfer in the same transaction; no admin can issue unbacked shares.

**Per-address mint authority** (Lender [`0xD93Dade7…e8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA)):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| Any depositor | ✓ | ✓ | Permissionless ERC-4626 `deposit`/`redeem` | Shares priced against cached `totalAssets`; no privileged minter exists |

**Rate limits / supply caps:** `depositLimit = 2,000,000 USDC` per Lender (settable by management/Daddy via `setDepositLimit`); `availableDepositLimit` returns 0 once total assets reach the cap. Current headroom on the yvUSD Lender is ~$1.56M.

**Backing check at mint time:** Atomic — the depositor transfers USDC in the same transaction. Share **price** is computed against a cached `totalAssets` refreshed by the designated keeper's `report()`, with realized profit unlocking linearly over 4 days — standard Yearn TokenizedStrategy accounting, not an unbacked-mint surface.

There is **no privileged minter** — a positive signal. The dependency graph therefore contains **no `mints` edge** into `ysUSDC`.

### Collateralization

- **Onchain and over-collateralized, with a thin buffer.** Debt is measured as `sync_total_debt()` / `get_trove_debt_after_interest()`, the interest-accrued figures the protocol itself uses to decide liquidations — stored `trove.debt` lags accrual and flatters the ratio slightly. Collateral is counted only where it is actually pledged against a Trove. Against each market's MCR (110%, except 104% for wstETH/WETH):
  - **yvUSD/USDC:** debt **435,173.37 USDC**; pledged collateral **487,652.62 yvUSD** at **1.043264 USDC/yvUSD** → **$508,750.42**; **backing CR = 116.91%**.
  - **ysyBOLD/USDC:** debt **192,331.23 USDC**; pledged collateral **200,567.97 ysyBOLD** at **1.132610 USDC/ysyBOLD** → **$227,165.32**; **backing CR = 118.11%**.
  - **yvcrvUSD-2/USDC:** debt **57,421.75 USDC**; pledged collateral **57,219.52 yvcrvUSD-2** at **1.169871 USDC/yvcrvUSD-2** → **$66,939.44**; **backing CR = 116.58%**.
  - **yvWETH-2/WETH:** debt **310.8856 WETH**; pledged collateral **324.7338 yvWETH-2** at **1.094361 WETH/yvWETH-2** → **355.3761 WETH**; **backing CR = 114.31%**.
  - **siUSD/USDC:** debt **249,655.38 USDC**; pledged collateral **258,437.43 siUSD** at **1.103725 USDC/siUSD** → **$285,243.95**; **backing CR = 114.26%**.
  - **wstETH/WETH:** debt **719.1025 WETH**; pledged collateral **638.8742 wstETH** at **1.250598 WETH/wstETH** → **798.9747 WETH**; **backing CR = 111.11%** against a **104% MCR**.
- **Not all collateral in a market backs debt.** Fully-redeemed Troves that carry zero debt still hold their owners' collateral until withdrawn. That residue is borrower property and cannot absorb lender losses:
  - The ysyBOLD `TroveManager` holds **208,250.90 ysyBOLD**, of which **7,682.93 (~$8,702) is unpledged residue**, so its naive `collateral_balance / total_debt` ratio reads **122.64%** against a true backing ratio of 118.11%.
  - The siUSD market holds 2,132.54 siUSD (~$2,354) of residue (naive 115.20% versus 114.26%).
  - The yvUSD market holds 974.69 yvUSD (~$1,017) (naive 117.14% versus 116.91%).
  - The yvcrvUSD-2, yvWETH-2 and wstETH markets have none.

  Any monitoring built on the naive ratio will overstate protection.
- **Trove-level distribution.** Walking all 34 Troves gives a book-wide debt-weighted average of **113.60%** (WETH debt converted at the snapshot ETH price). **77.6% of debt sits below 112% CR**, most of it the wstETH/WETH market's main Trove, which runs against a lower MCR. Per market:
  - **yvUSD:** 116.91%, range 110.34–185.71%, 23.4% of debt below 110.5%.
  - **ysyBOLD:** 118.11%, range 111.10–183.26%, none below 110.5%; one Trove holds 53.0% of debt.
  - **yvcrvUSD-2:** 116.58%, range 110.66–120.43%, none below 110.5%. Of the looped Troves that sat at 110.25–110.47% in October, the largest was liquidated between October 29 and November 8; the lowest remaining Trove now sits at 110.66%.
  - **yvWETH-2:** 114.31%, range 110.17–131.85%, 27.2% below 110.5%.
  - **siUSD:** one Trove at 114.26% carries all $249,655 of debt; it belongs to yvUSD's siUSD looper.
  - **wstETH:** two Troves — 717.03 WETH of debt at 111.13% (yvWETH-2's wstETH looper) and 2.07 WETH at 104.11%, just above the 104% MCR.

  **When lenders lose money.** A liquidation takes `debt × (1 + fee)` in collateral. The fee rises linearly from 0.5% at the MCR to its maximum at the max-penalty CR (5% at 105% in the 110% markets; 2% at 102% in wstETH/WETH), and the shortfall is socialized to the Lender only when collateral is below `debt × (1 + fee)` ([`trove_manager.vy`](https://github.com/flexmeow/flex-contracts/blob/ac0835f47e8cf7a3b3e7db2dbe3ac5cbebd5148d/src/trove_manager.vy#L1078-L1143)). Bad debt therefore starts once a Trove falls **below the max-penalty CR**, not below 100%. For the assessed yvUSD market's lowest Trove (110.34%), that is a **4.8%** fall in yvUSD's price per share (`1 − 105/110.34`), assuming no earlier liquidation and before the protocol fee reserve. Collateral prices that move in discrete steps — vault PPS updated at strategy reports — can cross that band without any chance to liquidate earlier. Redemption-auction execution is different: a redemption sells collateral at no less than 99% of oracle value, and that discount falls on the exiting lender, not on the remaining Lender holders. Every collateral is a yield-bearing or liquid-staking share of the same asset class as the borrow token. Running near the MCR is therefore the intended looping design rather than a volatility buffer, and the practical trigger for lender loss is an impairment in an underlying vault or staking token, not ordinary price swings. The four recent liquidations confirmed the path: each cleared without bad debt.
- **First-loss reserve is small.** The v2 upfront fee is meant to buffer lenders against bad debt. `unclaimed_protocol_fees` reads **$251.04** (yvUSD), **$407.76** (ysyBOLD), **$50.08** (yvcrvUSD-2) and **$45.21** (siUSD), plus **0.0662 WETH** (yvWETH-2) and **0.0459 WETH** (wstETH) — about **$943 against ~$2.67M of debt**. Dedaub advisory A1 describes a way for borrowers to suppress it further. Because the collaterals are alike assets, the reserve is a rounding buffer rather than the system's primary protection.
- **Collateral quality:** High-quality but concentrated per market, and spread across six funded dependency chains:
  - **yvUSD** is a Yearn V3 USDC vault assessed in [`yearn-yvusd.md`](./yearn-yvusd.md). Because both legs are USD, the market is effectively leveraged USDC-yield exposure; the dominant residual risk is a yvUSD loss feeding through the oracle.
  - **ysyBOLD** ([`0x23346B04…91cD`](https://etherscan.io/address/0x23346B04a7f55b8760E5860AA5A77383D63491cD), Staked yBOLD) is a Yearn V3 vault over [yBOLD](https://etherscan.io/address/0x9F4330700a36B29952869fac9b33f45EEdd8A3d8), which is itself a vault over Liquity V2's [BOLD](https://etherscan.io/address/0x6440f144b7e50D6a8439336510312d2F54beB01D). A three-layer chain terminating in **Liquity V2, which Yearn has not assessed**, and one that introduces genuine USD price discovery: BOLD is not USDC.
  - **yvcrvUSD-2** ([`0xBF319dDC…805F`](https://etherscan.io/address/0xBF319dDC2Edc1Eb6FDf9910E39b37Be221C8805F)) is a publicly-listed Yearn V3 vault over crvUSD over Curve's [crvUSD](https://etherscan.io/address/0xf939E0A03FB07F59A73314E73794Be0E57ac1b4E). Same structural shape as the ysyBOLD leg — a Yearn vault wrapping a third-party CDP stablecoin — and **neither the vault nor Curve/crvUSD has a report in this repository**.
  - **yvWETH-2** ([`0xAc37729B76db6438CE62042AE1270ee574CA7571`](https://etherscan.io/address/0xAc37729B76db6438CE62042AE1270ee574CA7571)) is a Yearn V3 (v3.0.2) WETH vault under Yearn's `RoleManager`, holding 4,904.96 WETH, of which Flex's market holds ~7.2%. It is a leveraged-yield vault rather than a plain lender. Its debt is split across:
    - [Spark wstETH to yvUSD Lender Borrower Accumulator](https://etherscan.io/address/0x13f6Cb609959a43c3bE29407766A683b42e26D28): 2,508.66 WETH (51.1%).
    - yvWETH-1: 1,271.97 WETH (25.9%), assessed in [`yearn-yvweth.md`](./yearn-yvweth.md).
    - [wstETH/WETH Spark Looper](https://etherscan.io/address/0x68A14629cb07c74259f481382fE8b6cFD8970121): 1,044.88 WETH (21.3%).
    - [wstETH/WETH Flex Looper](https://etherscan.io/address/0xFEDBE4377C42365b2349f85869e8464d15bA704b): 79.46 WETH (1.6%), added through the Yearn timelock on November 24, 2026; it borrows 717 WETH from Flex's wstETH/WETH market.
    - The [Spark WETH/USDS (yvUSD) Lender Borrower](https://etherscan.io/address/0x5E8A9Acd00AdCED69b30D36929CbF7D4d4F9AE1F) is at zero.

    The accumulator posts wstETH on Spark, borrows USDS and deposits it into yvUSD through the [USDS to USD yVault Convertor](https://etherscan.io/address/0x7a716dA432531c0DCeC0F4915d877631AA258fa3). So about half of yvWETH-2 carries Spark liquidation risk, Lido wstETH risk and **yvUSD** exposure — the same vault that collateralizes the yvUSD/USDC market. **yvWETH-2 itself has no report in this repository.** The two markets remain separate Lenders, so a yvUSD loss would reach each market's lenders only through that market's own collateral.
  - **siUSD** ([`0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB`](https://etherscan.io/address/0xDBDC1Ef57537E34680B898E1FEBD3D68c7389bCB)) is infiniFi's staked iUSD (1.103725 iUSD per share), assessed in [`infinifi.md`](./infinifi.md). The market's oracle prices iUSD at 1 USDC unless Flex's Daddy approves a lower infiniFi accounting price (see *Provability*). The market's single Trove holds 258,437 siUSD against $249,655 of debt.
  - **wstETH** ([`0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0`](https://etherscan.io/address/0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0)) is Lido's wrapped staked ETH, priced at its stETH exchange rate (1.250598) with stETH taken at 1 ETH. Lending WETH against it at 104–106% is the standard ETH-correlated looping market; the risk is a Lido slashing or accounting loss, not ETH price.
  - **stcUSD** (Cap) backs an endorsed market with no lender or debt yet; assessed in [`cap-stcusd.md`](./cap-stcusd.md).
- **Ratios:** In the five 110%-MCR markets, MCR = **110%**, "safe" CR = **120%**, max-penalty CR = **105%**, liquidation fee 0.5–5%. The **wstETH/WETH market is parameterized for ETH-correlated looping**: MCR **104%**, safe CR **106%**, max-penalty CR **102%**, liquidation fee 0.5–2%. Minimum debt is 500 USDC in the USDC markets and 0.1 WETH in the WETH markets. `repay_cooldown` is 10 minutes in the yvUSD, yvWETH-2, siUSD and wstETH markets and 1 hour in the ysyBOLD and yvcrvUSD-2 markets.
- **Liquidations:** Onchain and permissionless. Below MCR, anyone can liquidate; the fee scales linearly with shortfall. If seized collateral (including fee) exceeds the Trove's collateral, the shortfall is **socialized to lenders** atomically after the protocol fee reserve is consumed. Redemptions Dutch-auction collateral via `dutch_desk.vy` / `auction.vy`: 1-day auctions, 1-minute price steps, starting at 100% of oracle value (100.1% on a re-kick) and stopping at 99%, identically parameterized in all six funded markets.
- **Admin control over funds:** The immutable market contracts hold collateral; no admin can withdraw borrower collateral. Daddy (3-of-5 multisig) is each Lender's *management*, the Registry owner, and the recipient of both fee streams in every market. It cannot seize collateral or user shares, but it can change Lender parameters, shut a Lender down, change the keeper, set fees, endorse and unendorse markets, move the ysyBOLD oracle's depeg floor, and **approve the iUSD price the siUSD oracle uses** (see *Centralization*).
- **Risk curation:** Market parameters (MCR, fees, auction params, oracle) are **fixed at market-deploy time** by the `factory.vy` deploy call and are **immutable** for that market. Adding markets with different parameters or collateral requires a factory deployment plus Daddy endorsement, as happened for all seven endorsed markets. Every live TroveManager is a clone of the same template ([`0x41D491d261ad0D34bBFFFb3e2098f57beC4139cE`](https://etherscan.io/address/0x41D491d261ad0D34bBFFFb3e2098f57beC4139cE)) deployed through `Factory` v1.1.0 ([`0xfFc787AD990dA8f73dDA2B971Dce31C0D9d2501F`](https://etherscan.io/address/0xfFc787AD990dA8f73dDA2B971Dce31C0D9d2501F)).

### Provability

- **Fully onchain and independently verifiable.** Total debt, collateral balance and CR are readable from each `TroveManager`; a Lender's assets are idle USDC plus `TROVE_MANAGER.sync_total_debt()`. Anyone can recompute the backing ratio.
- **Exchange rate / PPS:** Each Lender is a Yearn TokenizedStrategy whose `pricePerShare` (1.012101 on the yvUSD Lender, 1.007773 on ysyBOLD, 1.009206 on yvcrvUSD-2, 1.002316 on yvWETH-2, 1.002985 on siUSD, 1.000536 on wstETH) derives from a **cached `totalAssets`** refreshed when the designated keeper ([`0x52605Bbf…b2f8`](https://etherscan.io/address/0x52605BbF54845f520a3E94792d019f62407db2f8), hard-coded in `LenderFactory`) calls `report()`. Interest accrues continuously in the `TroveManager` but is only priced into shares at report time. Realized profit unlocks over 4 days. This is standard Yearn TokenizedStrategy accounting, not a mispricing bug: profit locking prevents just-in-time capture of accrued interest, and liquidation still calls `lender.disableHealthCheck()` and forces a keeper report in the same transaction.
- **Reporting can be blocked by a pending auction.** In the four allocator strategies, `FlexLenderStrategy._harvestAndReport()` reverts while the strategy's last redemption auction is unsettled, so allocator-level accounting pauses until the auction clears or is re-kicked. The newer yvUSDC-1 and yvWETH-1 strategies were deployed after the allocator removed these guards on November 18.
- **Oracles:** Each market has its own immutable Vyper oracle; the six funded markets use five designs:
  - **yvUSD/USDC:** [`0xDB8DBB6c…7D2e`](https://etherscan.io/address/0xDB8DBB6c0548341Aea85ebAAFa681B4A8c077D2e) wraps a Morpho [`MorphoChainlinkOracleV2`](https://etherscan.io/address/0xC44Ee741C22957e6b3d40022894Eb50e6a7069EF) configured with yvUSD as `BASE_VAULT` and **no price feeds**, so the reported price is yvUSD's own `convertToAssets` rescaled (1.043264 at the snapshot, equal to yvUSD's `convertToAssets`). Appropriate for the pair: yvUSD's underlying asset is USDC and lenders deposit USDC, so there is no separate USDC→USD price-discovery problem — only whether the yvUSD vault correctly reports its own USDC-denominated value, which is a Yearn framework concern covered in [`yearn-yvusd.md`](./yearn-yvusd.md).
  - **yvWETH-2/WETH:** [`0x4E2cAD94…B96C`](https://etherscan.io/address/0x4E2cAD94B2139f03C65B5677A84C2aeAC259B96C) is the same `morpho_oracle.vy` wrapper over a second feedless [`MorphoChainlinkOracleV2`](https://etherscan.io/address/0xcDf094B6Ba4a90A9d6c06F2b8D00D2a74920Cb52) with yvWETH-2 as `BASE_VAULT`; it reads 1.094361, exactly yvWETH-2's `convertToAssets`. Same reasoning as yvUSD: both legs are WETH, so the price is purely the vault's own accounting. That accounting includes the lender-borrower and looper strategies described under *Collateralization*.
  - **ysyBOLD/USDC:** [`0x40556811…AE65`](https://etherscan.io/address/0x405568114Ee8058d0ca1Bbe95DA1f929279BaE65) converts ysyBOLD → yBOLD → BOLD through the two vaults' exchange rates, then prices BOLD/USDC off the **Curve BOLD/USDC pool's EMA oracle** ([`0xEFc65163…4B3E`](https://etherscan.io/address/0xEFc6516323FbD28e80B85A497B65A86243a54B3E); implied BOLD/USDC 1.00454 at the snapshot; 0.99 floor currently disabled). The BOLD/USDC leg is **capped at 1.01**, and a 0.99 floor applies unless Daddy sets `set_depeg_mode(true)`. **Daddy set it to `true` on August 24, 2026** and `depeg_mode()` still reads `true` at the snapshot (no `DepegModeSet` event since), so the floor is currently lifted and the oracle tracks a real BOLD depeg downward — the lender-protective configuration. The residual governance risk is symmetric: the same key can switch the floor back on, at which point a depegging market would again be valued at 0.99.
  - **yvcrvUSD-2/USDC:** [`0x01821e20…a8B2`](https://etherscan.io/address/0x01821e20e102A9c9878298fde6b87B1885Baa8B2) converts yvcrvUSD-2 → crvUSD through the vault rate and prices crvUSD/USDC off the **Curve USDC/crvUSD pool's EMA oracle** ([`0x4DEcE678…d69E`](https://etherscan.io/address/0x4DEcE678ceceb27446b35C672dC7d61F30bAD69E), 0.99841 at the snapshot). This design is **capped at 1.01 with no floor and no privileged switch at all**, so it recognizes a crvUSD depeg without needing anyone to act. Its dips to ~0.995 on October 29 and November 8 passed straight through to Trove CRs and triggered three liquidations, which cleared without bad debt.
  - **siUSD/USDC:** [`0xb11a3D2F05fc9424325ACBcB38eEC59e7745C297`](https://etherscan.io/address/0xb11a3D2F05fc9424325ACBcB38eEC59e7745C297) converts siUSD to iUSD through the vault rate (1.103725) and prices iUSD off infiniFi's accounting contract ([`0x7A5C5dbA4fbD0e1e1A2eCDBe752fAe55f6E842B3`](https://etherscan.io/address/0x7A5C5dbA4fbD0e1e1A2eCDBe752fAe55f6E842B3)), but **only if Daddy has approved that exact price**; otherwise iUSD is valued at 1. `approve_iusd_price` is Daddy-only, capped at 1, and emits `ApproveIusdPrice`. At the snapshot both the approved and the accounting price are 1. The design ignores upward moves and requires a Daddy action — with no timelock, but also with no other path — before an infiniFi markdown of iUSD reaches Trove CRs. Until Daddy acts, a markdown leaves the market valuing collateral at par: the inverse of the ysyBOLD floor now that `depeg_mode` is on.
  - **wstETH/WETH:** [`0xd70329b03B368529E6FeC2d231Af534Be4cD6432`](https://etherscan.io/address/0xd70329b03B368529E6FeC2d231Af534Be4cD6432) is the `morpho_oracle.vy` wrapper over a [`MorphoChainlinkOracleV2`](https://etherscan.io/address/0xbD60A6770b27E084E8617335ddE769241B0e71D8) whose only feed is Chainlink's [wstETH/stETH exchange-rate adapter](https://etherscan.io/address/0x905b7dAbCD3Ce6B792D874e303D336424Cdb1421). It reads 1.250598, Lido's `stEthPerToken`, and treats stETH as 1 ETH — the exchange-rate design standard for wstETH/WETH Morpho markets. A secondary-market stETH discount does not move CRs; a Lido rate loss does.
  - **stcUSD/USDC** (no debt): [`0x29F3293720Ae1f43ffB9521d4d70EE748297EAbe`](https://etherscan.io/address/0x29F3293720Ae1f43ffB9521d4d70EE748297EAbe) wraps the same Ojo/RedStone/Chainlink `MorphoChainlinkOracleV2` ([`0x8E3386B2f6084eB1B0988070c3d826995BD175c0`](https://etherscan.io/address/0x8E3386B2f6084eB1B0988070c3d826995BD175c0)) used by yvUSDC-1's Pawn Broker, priced from stcUSD's redemption value (1.093544).
  - **Oracle code review status.** The ysyBOLD, yvcrvUSD-2 and siUSD oracles are Etherscan source-verified and live on open pull requests ([#22](https://github.com/flexmeow/flex-contracts/pull/22), [#23](https://github.com/flexmeow/flex-contracts/pull/23), [#27](https://github.com/flexmeow/flex-contracts/pull/27)) rather than on `flex-contracts` `master`. The first two were reviewed by Yearn security and Zero Cool. The siUSD oracle's review is undocumented (`TODO`). The Morpho wrapper used by four markets is on `master`. Dedaub's August audit scoped `auction.vy`, `factory.vy`, `Lender.sol`, `LenderFactory.sol`, `leverage_zapper.vy` and `trove_manager.vy`, so none of the oracles were in that engagement.
- **Third-party verification:** The yvUSD, yvWETH-2, ysyBOLD and yvcrvUSD-2 markets rely on direct onchain reads only. The wstETH market uses a Chainlink exchange-rate adapter and the stcUSD market Ojo, RedStone and Chainlink feeds; no market has a PoR or custodian.

## Liquidity Risk

- **Exit is permissionless via `FlexExitRouter`.** Lenders keep idle cash near zero by design — capital stays deployed in Troves. `FlexLenderStrategy.availableWithdrawLimit()` returns **$2,978 on the yvUSD leg**, $0 on ysyBOLD, $13,164 on yvcrvUSD-2 and 0 on yvWETH-2, which is not a gate on user exit. A user routes through the `FlexExitRouter`, which delivers any idle cash atomically and the remainder asynchronously as the redemption auction is taken. Yearn SMS `forceFreeFunds` is an optional management unwind, not a requirement for depositors to leave. Two paths should be kept apart:
  - A **direct Lender holder** redeeming `ysUSDC` triggers the collateral redemption itself, with no intermediary.
  - An **allocator-vault holder** gets past the strategy's idle-cash limit only through `FlexExitRouter.redeem()`, which sets the proceeds receiver on the strategies. A plain vault `withdraw`/`redeem` stops at the liquid legs.

  The yearn.fi interface's withdraw paths (`yearn/yearn.fi` `main` at [`1e0f1b7`](https://github.com/yearn/yearn.fi/commit/1e0f1b7)) do not call the router. Flex's own lend page doesn't either: for allocator vaults it calls the vault's `withdraw(amount, user, user, maxLoss = 0)`, capped at `maxWithdraw` (page source read November 10, 2026). Interface users of either front end therefore reach only the liquid portion; the router exit requires calling the contract directly. The original v1 allocator strategy ([`0x467Ce10870747372968ba98463A1d9af9Fb27751`](https://etherscan.io/address/0x467Ce10870747372968ba98463A1d9af9Fb27751), May–August 2026) had no router hook. For it, Yearn management calling `forceFreeFunds` was the only way to start a redemption once idle cash was exhausted. The router was deployed on August 8, 2026 and is wired into the four allocator strategies. The yvUSDC-1 and yvWETH-1 strategies use a newer router ([`0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a`](https://etherscan.io/address/0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a)) whose `redeem` takes a minimum collateral amount per strategy (see *Bug Bounty*).

  Of `yvFlexUSDC`'s $1,121,972, **$423,661 (37.7%) sits in the non-Flex yvUSDS-1 Depositor** and is withdrawable atomically; with Lender idle cash, a standard redemption reaches **$439,605** (`maxWithdraw` for the Yearn Treasury). The Flex legs exit through the router instead. `yvFlexWETH` has no non-Flex leg.
- **Depth:** TVL is small (~$3.11M) and entirely Yearn-sourced (90.9% of `yvFlexUSDC` is the Yearn Treasury; 96.8% of `yvFlexWETH` is the yETH Recovery Vault; the two newest markets are funded by yvUSDC-1 and yvWETH-1). There is no external DEX market for `ysUSDC` or `ysWETH`. Exit relies on the protocol's redemption machinery — 119 `RedeemTrove` events between October 27 and December 1 show it working in every funded market — against $1,088,099 of pledged collateral in the four USDC markets (and 1,154.35 WETH, ~$1.95M, in the two WETH markets), and on the collateral assets' own exit liquidity. Each market's auction can only be taken in its own collateral.
- **Stress behavior:** Auctions run 1 day with 1-minute steps, starting at 100% of oracle value and stopping at 99%, so a taker willing to redeem the collateral vault share for its underlying can clear near par in benign conditions. Under stress the same auction becomes the throttle: redemptions and liquidations can deliver less than 1:1, bad debt is socialized to lenders, and `_harvestAndReport` is blocked while an auction remains unsettled.
- **Same-value assets:** Every market's collateral and borrow token share a denomination (USD or ETH), so modest exit delays carry limited directional price risk. In the ysyBOLD and yvcrvUSD-2 markets that holds only while BOLD and crvUSD hold their pegs; both oracles now track a depeg downward, so the price feed will register it rather than mask it. Redeeming yvWETH-2 for WETH depends on that vault unwinding Spark lender-borrower and looper positions, so in an ETH stress event its own exit liquidity could slow auction takers. wstETH clears through Lido's withdrawal queue or secondary markets.

## Centralization & Control Risks

### Governance

- **Core market contracts are immutable.** Each market's TroveManager, SortedTroves, DutchDesk and Auction are **EIP-1167 minimal clones** of fixed implementations held by `Factory` v1.1.0 — all seven live TroveManagers are byte-identical clones of [`0x41D491d2…39cE`](https://etherscan.io/address/0x41D491d261ad0D34bBFFFb3e2098f57beC4139cE). The implementation address is baked into the clone bytecode and both EIP-1967 slots read zero, so there is **no admin and no upgrade path**. The Lenders and `FlexLenderStrategy` instances are non-upgradeable Yearn TokenizedStrategy clones. Every deployed contract in the stack is source-verified on Etherscan.
- **But there *is* privileged control — the protocol's "no admin keys" claim is false.** The [risks page](https://flexmeow.com/risks) still states that Flex has *"no admin keys, no privileged users, and no ability to pause, upgrade, or modify"* the protocol after deployment. This holds only for the immutable market mechanics. Onchain, a **`Daddy` contract** ([`0x4e8341C7…8290`](https://etherscan.io/address/0x4e8341C77c94cCE982AB96d92BB28D69f4638290)) — a generalized arbitrary-`execute` owner — holds real powers:
  - It is each **Lender's `management`** (can `setDepositLimit`, `setPerformanceFee`, `setPerformanceFeeRecipient`, `setKeeper`, `setProfitMaxUnlockTime`, and `shutdownStrategy`),
  - It is the **Registry owner** (can `endorse`/`unendorse` markets — exercised on August 24, September 17, October 29, November 8 and November 24, 2026),
  - It is the **`performanceFeeRecipient`** on every Lender, collecting the live 10% lender performance fee and the borrower upfront fees,
  - It is the sole caller of **`set_depeg_mode`** on the ysyBOLD oracle, a switch that changes how collateral in a live market is valued; it currently reads `true`, the lender-protective setting,
  - It is the sole caller of **`approve_iusd_price`** on the siUSD oracle, which decides whether an infiniFi markdown of iUSD is reflected in that market's collateral value; the approved price is 1 at the snapshot.
- **Note on emergency withdrawal:** `Lender.sol` does **not** override `_emergencyWithdraw`, so the inherited Yearn default is a **no-op** — Daddy *cannot* pull a Lender's deployed assets out of its market. Its emergency lever is limited to `shutdownStrategy` (blocks new deposits; existing lenders can still withdraw through the normal redemption path). The `FlexLenderStrategy` *does* implement `_emergencyWithdraw`, but that strategy is controlled by Yearn SMS, not Daddy.
- **Daddy is owned by a 3-of-5 Safe multisig** ([`0x687b82dA…3B67`](https://etherscan.io/address/0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67), Safe v1.4.1, nonce 25). Its owner history:
  - The threshold was raised from 2 to 3 on June 24, 2026 (block 25388899).
  - A fifth owner ([`0x0Dca0FDC170baA4CA9c1dCd37Ffe01f97bCfD504`](https://etherscan.io/address/0x0Dca0FDC170baA4CA9c1dCd37Ffe01f97bCfD504)) was added on August 13, 2026 (block 25747928).
  - On **November 8, 2026** ([tx](https://etherscan.io/tx/0x0eeacaf38f11be074a691ef623e15700900cd59563fe2564b7f7d11a8e8cdb8d)) two of the original four owners were removed. In their place came the **Yearn Strategist MultiSig** ([`0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7`](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7), a 3-of-6 Safe) and a new key ([`0x80a3887BA60F76acAb48EE4aEAd0a71A0774A8B2`](https://etherscan.io/address/0x80a3887BA60F76acAb48EE4aEAd0a71A0774A8B2)).

  The current five owners are the developer's deployer EOA [`johnny.flexmeow.eth`](https://etherscan.io/address/0x000005281a2b04A182085D37cC9E6dD552795caa), one remaining original owner, the August key, the November key, and Yearn's SMS. The threshold is still 3. Apart from the deployer and SMS, the signers are pseudonymous.
- **Independent control is still unconfirmed.** During review of the [initial assessment](https://github.com/yearn/risk-score/pull/220) the Flex team stated that two of the original four keys belonged to the developer and the other two to the pseudonymous Yearn-ecosystem reviewers "corn" and Schlagonia. Two of those four keys are now gone, and no public source attributes the August and November keys, so the developer's share of today's set cannot be established.

  Recovering the signers of all 25 Safe executions shows the deployer key on every one. Every execution since September 17 was also signed by the August key. The November 8 owner change and the three endorsements since October were signed by the deployer, the August key and one other owner. **Yearn's SMS has not signed any execution**, and a quorum does not need it. `TODO`: confirm with the Flex team who holds [`0x0Dca0FDC170baA4CA9c1dCd37Ffe01f97bCfD504`](https://etherscan.io/address/0x0Dca0FDC170baA4CA9c1dCd37Ffe01f97bCfD504) and [`0x80a3887BA60F76acAb48EE4aEAd0a71A0774A8B2`](https://etherscan.io/address/0x80a3887BA60F76acAb48EE4aEAd0a71A0774A8B2).
- **No timelock** sits in front of Daddy. There is no delay between a signed transaction and its effect — including for market endorsement, the ysyBOLD depeg switch and the siUSD price approval.
- **Weakest credible path to lender loss.** Any three Safe signers acting through Daddy have the following powers, with no delay:
  - **Withhold an iUSD markdown in the siUSD/USDC market.** By not approving infiniFi's lower accounting price, Daddy leaves collateral valued at par, delays liquidations, and lets bad debt reach the yvUSDC-1-funded Lender. At risk: $249,655 of debt against 258,437 siUSD. The power is bounded: the approved price can never exceed 1.
  - **Re-enable the ysyBOLD 0.99 floor.** At risk: that market's $192,331.
  - **Raise a Lender's performance fee.** TokenizedStrategy caps the fee at 50%, and it applies to profit only.

  Daddy cannot move Lender assets or borrower collateral, and endorsing a new market does not move existing lenders' funds. Yearn's allocators decide which markets they fund, behind the 7-day Yearn timelock for new strategies.
- **Yearn-side control:** Both allocator vaults now sit under Yearn's standard [`RoleManager`](https://etherscan.io/address/0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41). `yvFlexUSDC` accepted it on September 8, 2026 ([tx](https://etherscan.io/tx/0xddff074807d813fbc600b0d42c23b457da751d422488926ee8971e17541c0d73)) and `yvFlexWETH` on September 25, 2026 ([tx](https://etherscan.io/tx/0x27144919a3b6fc636c9dc0ed2369b82f9cf03c949018ca51979d30010232d788)); both are registered as category 420. The vault roles are distributed the standard way:
  - The **Yearn 7-day TimelockController** ([`0x88ba032be87d5eF1FbE87336B7090767F367BF73`](https://etherscan.io/address/0x88ba032be87d5eF1FbE87336B7090767F367BF73), `getMinDelay() = 604800`) holds `ADD_STRATEGY`, `REVOKE_STRATEGY`, `FORCE_REVOKE`, `ACCOUNTANT_MANAGER` and `MAX_DEBT_MANAGER`. Routing a vault into a new strategy therefore now takes a week.
  - **yChad** ([`0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52`](https://etherscan.io/address/0xFEB4acf3df3cDEA7399794D0869ef76A6EfAff52), 6-of-9; one owner was replaced one-for-one on November 16, 2026, [tx](https://etherscan.io/tx/0xf2ac69b26faa0ebcffcf6bdc8ea20263ca70331dc28336121a053b0d180b63ac)) holds every role except `ADD_STRATEGY` and `ACCOUNTANT_MANAGER`. The same transaction queued, through the 7-day timelock, the strategy additions that created the yvUSDC-1/yvWETH-1 Flex Lenders and the yvUSD/yvWETH-2 Flex loopers; all executed on November 24.
  - The **Yearn Strategist MultiSig (SMS / Brain, [`0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7`](https://etherscan.io/address/0x16388463d60FFE0661Cf7F1f31a7D658aC790ff7))** holds the revoke, queue, reporting, debt, deposit-limit, profit-unlock, debt-purchaser and emergency roles.
  - Yearn security ([`0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0`](https://etherscan.io/address/0xe5e2Baf96198c56380dDD5E992D7d1ADa0e989c0)) holds the emergency, max-debt and debt roles.
  - The debt allocator ([`0x1e9eB053228B1156831759401dE0E115356b8671`](https://etherscan.io/address/0x1e9eB053228B1156831759401dE0E115356b8671)) holds the reporting and debt roles; the yHaaS keeper ([`0x604e586F17cE106B64185A7a0d2c1Da5bAce711E`](https://etherscan.io/address/0x604e586F17cE106B64185A7a0d2c1Da5bAce711E)) holds reporting only.

  SMS is `management` on all four `FlexLenderStrategy` instances and on the yvUSDC-1 and yvWETH-1 Flex strategies; Yearn security is `emergencyAdmin` on the WETH strategy. Daddy cannot seize lender shares or borrower collateral; its worst case is parameter abuse, fee extraction, lender shutdown, oracle-parameter changes on the ysyBOLD and siUSD markets, and endorsing a malicious new market.

### Programmability

- **Highly programmatic.** Borrowing, interest accrual, redemptions, liquidations and auctions are all onchain, and share price is computed onchain from `idle + sync_total_debt`.
- **Keeper dependency:** Lender accounting (`report()`) is driven by a **designated keeper** hard-coded in `LenderFactory`; the Yearn allocator and strategies use Yearn's **yHaaS keeper**. Share price refreshes at report time, with profit unlocking over 4 days — intended TokenizedStrategy accounting.
- **Callback surface:** v2 hands control to `troveCallback` and `takeCallback` receivers mid-operation — during borrow, during leverage, and during liquidation. This is deliberate design that enables swapless looping and lender-side auction takes.
- **Management-gated liquidity:** `forceFreeFunds` and `deployIdleFunds` on the Yearn strategies are `onlyManagement`. Users exit through the `FlexExitRouter` without that call; Yearn SMS uses `forceFreeFunds` when it wants to unwind a position as curator.

### External Dependencies

- **yvUSD** — collateral and price source for the largest market. A yvUSD loss (strategy underperformance, strategy-level exploit, or a bridge/CCTP failure) flows directly into Flex solvency. yvUSD *depeg* vs USDC is not a distinct risk: yvUSD's underlying asset is USDC and Flex lenders deposit USDC, so only yvUSD correctly reporting the USDC value of its positions matters. Assessed in [`yearn-yvusd.md`](./yearn-yvusd.md).
- **ysyBOLD → yBOLD → BOLD → Liquity V2** — collateral for the second market, a three-layer chain terminating in a protocol **Yearn has not assessed**. Unlike yvUSD this introduces real USD price discovery: BOLD is a CDP stablecoin, not USDC.
- **yvcrvUSD-2 → crvUSD → Curve** — collateral for the third market. A publicly-listed Yearn V3 vault over Curve's crvUSD; **neither the vault nor crvUSD has a report in this repository**.
- **yvWETH-2 → Spark lender-borrower / looper strategies → Spark, Lido wstETH, yvUSD** — collateral for the WETH market. A Yearn-managed vault that is **not assessed in this repository**. It concerns only `ysWETH` lenders: the yvUSD/USDC Lender assessed here has no claim on, or exposure to, the WETH market. Its yvUSD leg means a yvUSD loss would hit two Flex markets at once, each through its own collateral.
- **siUSD → iUSD → infiniFi** — collateral for the siUSD/USDC market, funded by yvUSDC-1. Assessed in [`infinifi.md`](./infinifi.md). The oracle's dependence on a Daddy approval to recognize an iUSD markdown is covered under *Provability*.
- **wstETH → Lido** — collateral for the wstETH/WETH market, funded by yvWETH-1, priced through Chainlink's wstETH/stETH exchange-rate adapter.
- **stcUSD → Cap** — collateral for the endorsed but unfunded stcUSD/USDC market, priced through Ojo and RedStone feeds (upgradeable proxies). Assessed in [`cap-stcusd.md`](./cap-stcusd.md). Not a live exposure.
- **Curve pools as price sources** — the BOLD/USDC pool ([`0xEFc65163…4B3E`](https://etherscan.io/address/0xEFc6516323FbD28e80B85A497B65A86243a54B3E)) and the USDC/crvUSD pool ([`0x4DEcE678…d69E`](https://etherscan.io/address/0x4DEcE678ceceb27446b35C672dC7d61F30bAD69E)) are the sole price inputs for two of the six funded markets, read through their EMA `price_oracle`. The EMA smoothing and the 1.01 caps bound manipulation impact; the ysyBOLD oracle's 0.99 floor is currently disabled.
- **Morpho `MorphoChainlinkOracleV2`** — the yvUSD and yvWETH-2 markets' price paths each run through an immutable, feedless instance of this Morpho contract; the wstETH and stcUSD markets use instances configured with feeds. Well-audited, but an added link in the chain.
- **Yearn V3 / TokenizedStrategy framework** — the Lenders, strategies and allocator vault inherit Yearn's audited base contracts; a framework-level bug would affect Flex.
- **USDC** — the borrow token in the four USDC markets (Circle centralization/freeze risk, standard). The two WETH markets borrow canonical WETH.
- No L2 or bridge dependency on the Flex side; yvUSD's CCTP bridging is yvUSD's own dependency.

## Operational Risk

- **Team:** Pseudonymous. The lead developer is **`johnnyonline` / `johnny.flexmeow.eth`**, an active contributor in the Yearn ecosystem (the protocol reuses Yearn's TokenizedStrategy, SMS, yHaaS and Vault Factory).
- **Documentation:** User-facing docs are clear on mechanics and were updated for the v2 fee model (upfront fee to protocol as first-loss buffer, 10% lender performance fee). However, there is **no governance or ownership documentation** and the docs do not list the live markets. The [risks page](https://flexmeow.com/risks) still states, as of December 1, 2026, that there are "no admin keys, no privileged users, and no ability to pause, upgrade, or modify the protocol after deployment". That contradicts the onchain reality: Daddy collects both fee streams, endorses markets, and holds two oracle switches that change how live markets value collateral. The site footer now links to the bug bounty.
- **Development transparency:** The allocator layer is public in [`flexmeow/flex-allocator`](https://github.com/flexmeow/flex-allocator), including its deployment broadcasts for the WETH vault and strategy, and both August audits were published to the core repo, including the Zero Cool report. Markets are developed in the open as pull requests, but the three markets endorsed since October 29 went live while their PRs (#27–#29) were still unmerged.
- **Legal structure:** **None.** Flex has no legal entity, jurisdiction, or foundation. There is no counterparty to pursue and, per the risks page, no bailout: losses from market conditions, execution prices, liquidations, redemptions or bugs are borne entirely by users.
- **Incident response:** No documented or tested incident-response plan. A [Mantis bug bounty](https://mantis.inverse.finance/bounties/flex/flex) was published on November 18, 2026 but is paused and not accepting new reports. Daddy can shut down a Lender in an emergency, lift or restore the ysyBOLD oracle floor, and approve iUSD markdowns on the siUSD oracle.

## Monitoring

**Key addresses to monitor (Ethereum mainnet):**

| Contract | Address | Why monitor |
|----------|---------|-------------|
| Lender `ysUSDC` — yvUSD/USDC (assessed token) | [`0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA`](https://etherscan.io/address/0xD93Dade7Ac8b5d1687da5d074835cB4404Dee8bA) | `pricePerShare`, `totalAssets`, idle balance, `depositLimit`, `performanceFee`, management/keeper changes, `Reported(profit, loss, protocolFees, performanceFees)` with `loss > 0` emitted by the Lender |
| Lender `ysUSDC` — ysyBOLD/USDC | [`0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C`](https://etherscan.io/address/0xf4996Ca4190A1a3e7CF19AbE2F6eb712abd4a03C) | same |
| TroveManager — yvUSD/USDC | [`0x8ee72c388aA73096338EE18CD46a39D98b8983c9`](https://etherscan.io/address/0x8ee72c388aA73096338EE18CD46a39D98b8983c9) | `total_debt`, `collateral_balance`, `unclaimed_protocol_fees`; liquidations / bad-debt events |
| TroveManager — ysyBOLD/USDC | [`0xADf4E0226d59aac20272023c04B4DcF5Ade7Fc6E`](https://etherscan.io/address/0xADf4E0226d59aac20272023c04B4DcF5Ade7Fc6E) | same |
| Lender `ysUSDC` — yvcrvUSD-2/USDC | [`0xc1f281A3643F219636F97F6E687A33704950eC84`](https://etherscan.io/address/0xc1f281A3643F219636F97F6E687A33704950eC84) | same |
| TroveManager — yvcrvUSD-2/USDC | [`0x7582b47486F75F5D675f260d357972cD0DbEeA2E`](https://etherscan.io/address/0x7582b47486F75F5D675f260d357972cD0DbEeA2E) | same |
| Price Oracle — yvcrvUSD-2→USDC | [`0x01821e20e102A9c9878298fde6b87B1885Baa8B2`](https://etherscan.io/address/0x01821e20e102A9c9878298fde6b87B1885Baa8B2) | `get_price()` vs Curve USDC/crvUSD EMA and the vault rate |
| Price Oracle — yvUSD→USDC (Morpho wrapper) | [`0xDB8DBB6c0548341Aea85ebAAFa681B4A8c077D2e`](https://etherscan.io/address/0xDB8DBB6c0548341Aea85ebAAFa681B4A8c077D2e) | `get_price()` vs yvUSD PPS; abnormal moves |
| Price Oracle — ysyBOLD→USDC | [`0x405568114Ee8058d0ca1Bbe95DA1f929279BaE65`](https://etherscan.io/address/0x405568114Ee8058d0ca1Bbe95DA1f929279BaE65) | `depeg_mode` flag, `DepegModeSet` event, `get_price()` vs Curve EMA and vault rates |
| Lender `ysWETH` — yvWETH-2/WETH | [`0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36`](https://etherscan.io/address/0x0d57098e501D68905fC4B0A3397f7D4Aa4889E36) | same as the USDC Lenders |
| TroveManager — yvWETH-2/WETH | [`0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C`](https://etherscan.io/address/0xEe27D81Bd4f54bA978e5dC0C335fC25C00e8334C) | same as the USDC TroveManagers |
| Price Oracle — yvWETH-2→WETH (Morpho wrapper) | [`0x4E2cAD94B2139f03C65B5677A84C2aeAC259B96C`](https://etherscan.io/address/0x4E2cAD94B2139f03C65B5677A84C2aeAC259B96C) | `get_price()` vs yvWETH-2 `convertToAssets`; abnormal moves |
| Lender `ysUSDC` — siUSD/USDC | [`0xd3E15f39A381620c1400cEBd06CF92AD100E0071`](https://etherscan.io/address/0xd3E15f39A381620c1400cEBd06CF92AD100E0071) | same as the other Lenders; funded by yvUSDC-1 |
| TroveManager — siUSD/USDC | [`0x0D50e97b521D62E1509Ca408ADE621658c367bed`](https://etherscan.io/address/0x0D50e97b521D62E1509Ca408ADE621658c367bed) | same; single-Trove market |
| Price Oracle — siUSD→USDC | [`0xb11a3D2F05fc9424325ACBcB38eEC59e7745C297`](https://etherscan.io/address/0xb11a3D2F05fc9424325ACBcB38eEC59e7745C297) | `approved_iusd_price()` vs infiniFi `Accounting.price(iUSD)`; `ApproveIusdPrice` events |
| Lender `ysWETH` — wstETH/WETH | [`0xa411c4D26EF24e8A727F1cdeeabf85F1fA50498D`](https://etherscan.io/address/0xa411c4D26EF24e8A727F1cdeeabf85F1fA50498D) | same; funded by yvWETH-1 |
| TroveManager — wstETH/WETH | [`0x5fF405CC51705D609F7F2CCc2Bb36a66675938fC`](https://etherscan.io/address/0x5fF405CC51705D609F7F2CCc2Bb36a66675938fC) | same; 104% MCR, one Trove holds 99.7% of debt |
| TroveManager — stcUSD/USDC | [`0x29e3962CB7a153bFB79c2a5b4466121422154ff9`](https://etherscan.io/address/0x29e3962CB7a153bFB79c2a5b4466121422154ff9) | first deposit or borrow |
| Registry | [`0x9117440a7D03238905d1C8908157Bd7a547c77c8`](https://etherscan.io/address/0x9117440a7D03238905d1C8908157Bd7a547c77c8) | `EndorseMarket`/`UnendorseMarket` — new market risk |
| Daddy (protocol owner) | [`0x4e8341C77c94cCE982AB96d92BB28D69f4638290`](https://etherscan.io/address/0x4e8341C77c94cCE982AB96d92BB28D69f4638290) | `OwnershipTransferred`; any `execute` call |
| Daddy owner Safe (3/5) | [`0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67`](https://etherscan.io/address/0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67) | signer/threshold changes |
| yvFlexUSDC allocator vault | [`0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8`](https://etherscan.io/address/0x863687e4E9751b57F38b4B0ebA04744C72d0f7B8) | Yearn-side roles, debt allocation, deposit limit |
| yvFlexWETH allocator vault | [`0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F`](https://etherscan.io/address/0xfaC55fAFD0b55BFb8dD41F735EfCc195adA9891F) | same; yETH Recovery Vault share |
| FlexLenderStrategy — yvWETH-2 | [`0x7E4a6A89583e117C641aB3ce8897209800A3F2E3`](https://etherscan.io/address/0x7E4a6A89583e117C641aB3ce8897209800A3F2E3) | same as the USDC strategies |
| FlexLenderStrategy — yvUSD | [`0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b`](https://etherscan.io/address/0x7501EAE6b5C2Cb0A6EDAC908E3A679B20eDd737b) | `availableWithdrawLimit`, `ForceFreeFunds`, pending auction, health-check losses |
| FlexLenderStrategy — ysyBOLD | [`0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176`](https://etherscan.io/address/0xDd58AeFE74585DA2C7Ad3D3dF0F3aeEAb05b5176) | same |
| FlexLenderStrategy — yvcrvUSD-2 | [`0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d`](https://etherscan.io/address/0xC818A0Be1BB2cE820CfdefAD5f890667e885f39d) | same |
| FlexExitRouter (allocator strategies) | [`0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD`](https://etherscan.io/address/0xe8a511403B0C83e7b85513e00Ed39996B48c2aeD) | permissionless user exit with a proceeds receiver |
| FlexExitRouter (yvUSDC-1 / yvWETH-1 strategies) | [`0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a`](https://etherscan.io/address/0xFf492Abc3f45e482Ad5C7aF22e045cEDcA207f7a) | same, with per-strategy minimum collateral |
| Collateral yvUSD | [`0x696d02Db93291651ED510704c9b286841d506987`](https://etherscan.io/address/0x696d02Db93291651ED510704c9b286841d506987) | PPS, see `yearn-yvusd.md` triggers |
| Collateral ysyBOLD | [`0x23346B04a7f55b8760E5860AA5A77383D63491cD`](https://etherscan.io/address/0x23346B04a7f55b8760E5860AA5A77383D63491cD) | PPS; and BOLD peg via the Curve pool |
| Collateral yvcrvUSD-2 | [`0xBF319dDC2Edc1Eb6FDf9910E39b37Be221C8805F`](https://etherscan.io/address/0xBF319dDC2Edc1Eb6FDf9910E39b37Be221C8805F) | PPS; and crvUSD peg via the Curve pool |
| Collateral yvWETH-2 | [`0xAc37729B76db6438CE62042AE1270ee574CA7571`](https://etherscan.io/address/0xAc37729B76db6438CE62042AE1270ee574CA7571) | PPS, strategy losses, Spark lender-borrower health, yvUSD PPS |

**Existing monitoring coverage (verified December 1, 2026).** [`yearn/monitoring-scripts-py`](https://github.com/yearn/monitoring-scripts-py) has **no Flex-specific monitor** at `main` commit [`ba89a20`](https://github.com/yearn/monitoring-scripts-py/commit/ba89a20). None of the Flex protocol addresses above appear in it: Registry, Daddy, Daddy Safe, TroveManagers, Lenders and oracles. Coverage today is indirect and Yearn-side only:

- Both allocator vaults are indexed in Kong as Yearn V3 vaults (`vaultType: 1`, `yearn: true`), so the generic Yearn **Large Flows** monitor applies to them: deposits or withdrawals ≥ $500K on mainnet. It sees only flows larger than ~45% of `yvFlexUSDC`. yvUSDC-1 and yvWETH-1 carry their own Yearn monitoring, which does not look inside their Flex strategies. The **Small Parent Vault Flows** monitor also applies.
- Strategy additions and accountant changes on both vaults now go through the Yearn 7-day timelock, which the Yearn **Timelock Events** monitor covers. Yearn-side Safe queues are covered by the **Safe Multisigs** monitor.
- Flex runs its own open-source [`monitoring-bot`](https://github.com/flexmeow/monitoring-bot) (last commit [`30eedda`](https://github.com/flexmeow/monitoring-bot/commit/30eedda), September 18, 2026). It posts Telegram notifications for Trove, redemption, liquidation, auction, registry and allocator-vault events, but it has no `BadDebt` subscription and no CR, PPS or oracle thresholds. Its configuration has not changed since; whether it reads the newer markets from the Registry is not verified. Flex also publishes [liquidator](https://github.com/flexmeow/liquidator-bot) and [Dutch-auction taker](https://github.com/flexmeow/dutch-taker-bot) bots.
- No alert covers Trove CRs, bad debt, Lender losses, Flex oracle prices, `depeg_mode`, `approved_iusd_price`, or the Daddy Safe. The values and thresholds below are recommendations to implement, not existing alerts.

**Critical values / events & thresholds:**

- **Backing ratio** per market = (pledged Trove collateral × oracle price) / `sync_total_debt()`. Use interest-accrued debt (`sync_total_debt()`, `get_trove_debt_after_interest()`), not stored `trove.debt`, and count only collateral pledged against Troves. `collateral_balance` includes residue in fully-redeemed Troves and overstates the ratio: 122.64% versus a true 118.11% in the ysyBOLD market today. Markets run close to their MCR by design, so set thresholds relative to each market's MCR. Alert if a market's **backing CR < MCR + 0.5 pp** (110.5%; 104.5% for wstETH/WETH). Page if it falls below the MCR, on any `BadDebt` event, or on a Lender `Reported` event with non-zero loss. The book-wide debt-weighted CR is 113.60%.
- **Liquidation backlog** (lender-loss early warning): any single Trove below its market's max-penalty CR (105%; 102% for wstETH/WETH) that stays unliquidated for more than one hour. Below that level the fee no longer grows and the remaining buffer before bad debt is thin. The share of a market's debt in Troves within 0.5 pp of the MCR is a *borrower-liquidation* signal, not a lender-loss one (23.4% in yvUSD and 27.2% in yvWETH-2 today), so report it daily rather than paging on it.
- **Idle liquidity** = idle cash in the Lender and in the strategy. It stays near zero by design (capital stays deployed). Users exit via `FlexExitRouter`; track `FlexLenderStrategy.availableWithdrawLimit(vault)` as an idle-cash signal, not as a binary "can exit" flag.
- **First-loss buffer**: `unclaimed_protocol_fees` per market. Alert if it falls relative to debt, or if a borrow-side operation collects a materially below-average upfront fee (the A1 suppression path).
- **Oracle:** `get_price()` deviating from the underlying vault rates; **any `DepegModeSet` event** — in particular a switch back to `false`, which would restore the 0.99 floor and let the ysyBOLD market over-value collateral during a depeg; BOLD/USDC or USDC/crvUSD moving off peg on their Curve pools; **infiniFi's `Accounting.price(iUSD)` falling below 1 while `approved_iusd_price` stays at 1** (the siUSD market would still value collateral at par); any `ApproveIusdPrice` event; a fall in Lido's `stEthPerToken`.
- **Governance:** any `Daddy.execute`, ownership transfer, Safe signer/threshold change, performance-fee change, `setKeeper`, Lender shutdown, or new `EndorseMarket`. The Daddy Safe is the cheapest high-value addition: it is a single address, and every privileged Flex action passes through it.
- **Recommended frequency:** backing ratio, liquidation backlog, idle liquidity and withdraw limit **hourly**; governance, registry, `BadDebt` and depeg-mode events **real-time**; collateral vault PPS **daily**.

Onchain reads: `Lender.totalAssets()`, `Lender.pricePerShare()`, `TroveManager.sync_total_debt()`, `TroveManager.get_trove_debt_after_interest(id)`, `TroveManager.collateral_balance()`, `SortedTroves.size()/first()/next(id)`, `TroveManager.troves(id)`, `TroveManager.unclaimed_protocol_fees()`, `Oracle.get_price()`, `ysybold_oracle.depeg_mode()`, `siusd_oracle.approved_iusd_price()`, `Registry.get_all_markets()`, `FlexLenderStrategy.availableWithdrawLimit(vault)`, `Daddy.owner()`, Safe `getOwners()/getThreshold()`.

## Appendix: Contract Architecture

```
   YEARN CAPITAL ─────────────────────────────────────────────────────────────────────────────────
   yvFlexUSDC $1,121,972          yvFlexWETH 310.61 WETH       yvUSDC-1                yvWETH-1
   0x863687e4…f7B8 (Treasury 90.9%)  0xfaC55fAF…891F (yETH rec.)  0xBe53A109…6204       0xc5641386…dDB0
    │38.9%   │17.1%   │6.3%   │37.7%        │100%                  │$250,000             │717.05 WETH
    ▼        ▼        ▼       ▼             ▼                      ▼                     ▼
   FlexLenderStrategy ×3   yvUSDS-1      FlexLenderStrategy     InfinifiFlex-         LidoFlex-
   0x7501EAE6… 0xDd58AeFE…  Depositor     0x7E4a6A89…            LenderStrategy        LenderStrategy
   0xC818A0Be…             (not Flex)                           0x774b9e40…           0x61b1DEf6…
   router 0xe8a51140…2aeD ─────────────────────────────────►    router 0xFf492Abc…7f7a (min collateral out)
    │                                       │                      │                     │
    ▼                                       ▼                      ▼                     ▼
   ── LENDERS (management + perf-fee recipient = Daddy; 10% fee; keeper 0x52605Bbf…b2f8) ─────────
   yvUSD/USDC   ysyBOLD/USDC  yvcrvUSD-2/USDC  yvWETH-2/WETH     siUSD/USDC          wstETH/WETH
   0xD93Dade7…  0xf4996Ca4…   0xc1f281A3…      0x0d57098e…       0xd3E15f39…         0xa411c4D2…
   ASSESSED
    │
    ▼
   ── PROTOCOL LAYER (EIP-1167 clones of TM template 0x41D491d2…39cE; Factory v1.1.0) ────────────
   TroveManager 0x8ee72c38…  0xADf4E022…   0x7582b474…  0xEe27D81B…   0x0D50e97b…   0x5fF405CC…
   CR           116.91% ·9   118.11% ·6    116.58% ·6   114.31% ·10   114.26% ·1    111.11% ·2
   MCR          110%         110%          110%         110%          110%          104%
   Oracle       Morpho       Curve BOLD    Curve        Morpho        siUSD rate ×  Morpho + Chainlink
                (feedless)   EMA, floor    crvUSD EMA   (feedless)    iUSD price    wstETH/stETH rate
                             off (Daddy)   (no switch)                (Daddy-approved)
   + stcUSD/USDC 0x29e3962C…4ff9 endorsed, unfunded (Ojo/RedStone/Chainlink oracle)
   ── shared ──  Factory 0xffc787ad…501f · LenderFactory 0x98f678aa…B856 · Registry 0x9117440a…77c8
   ── GOVERNANCE ───────────────────────────────────────────────────────────────────────────────────
   Daddy (arbitrary execute) 0x4e8341C77c94cCE982AB96d92BB28D69f4638290
     └─ owner: Safe 3/5 0x687b82dA9753C9db280d4D9aBD7BCAC022Ef3B67 (deployer, Yearn SMS, 3 others; no timelock)
   Yearn RoleManager 0xb3bd6B2E61753C311EFbCF0111f75D29706D9a41 · Yearn 7-day timelock 0x88ba032be87d5eF1FbE87336B7090767F367BF73
```

Two markets were unendorsed on August 24, 2026 and carry no live exposure: the **retired v1 yvUSD/USDC** market (TroveManager [`0xd82DB989…2e49`](https://etherscan.io/address/0xd82DB9893751E9C90E2a6C3bE31183048E8E2e49), a zombie Trove holding 23,327.17 yvUSD (~$24,336) against 147 wei of debt) and the never-funded first **siUSD/USDC** market (TroveManager [`0x484E3c28…C09D`](https://etherscan.io/address/0x484E3c28A99282Ce0682f65A5F902876f370C09D)).

**Trust boundaries:** Borrower collateral is held by non-upgradeable TroveManager clones — no admin withdrawal path. Daddy (3-of-5 multisig, no timelock) controls Lender parameters, both fee streams, market endorsement and unendorsement, the ysyBOLD oracle's depeg floor and the siUSD oracle's iUSD price approval, but cannot seize funds. All lending capital comes from Yearn vaults governed by Yearn's RoleManager, with strategy additions behind a 7-day timelock; end users do not lend directly to Flex markets. Markets are isolated from each other.

---

## Risk Summary

### Key Strengths

- **Immutable core protocol** — every market is an EIP-1167 clone of a fixed template with no admin and no upgrade path; market parameters are set at deploy, and every deployed contract is source-verified.
- **A clean audit on the deployed upgrade** — Dedaub's August 5 review of the v1.1/v2 changes (three auditors, six contracts) found **no Critical, High, Medium or Low** issues. Subsequent Zero Cool findings were reviewed by Yearn security and are not treated as open blockers.
- **All lending capital comes through Yearn vaults.** `yvFlexUSDC`, `yvFlexWETH`, yvUSDC-1 and yvWETH-1 decide which markets to fund, behind Yearn's 7-day timelock for new strategies; end users never lend directly to a market.
- **Growing, loss-free production record** — TVL reached ~$3.11M on December 1, 2026. Between October 27 and December 1 the redemption path ran 119 times and four liquidations cleared without bad debt, with no `BadDebt` event and no reported Lender or strategy loss.
- **Permissionless exit via `FlexExitRouter`** — Lenders stay essentially fully deployed by design; anyone can still exit at any time through the router.
- **Governance used in the lender's favour** — on August 24 Daddy retired two dead markets and lifted the ysyBOLD oracle's artificial 0.99 price floor, the configuration that lets a real BOLD depeg register. Its powers remain non-custodial: it cannot seize borrower collateral or lender shares.
- **Alike-asset over-collateralization** — USD vault shares vs USDC and ETH-denominated shares vs WETH, with a book-wide debt-weighted collateral ratio of 113.60% on interest-accrued debt and pledged collateral only. Running near the MCR is the intended looping design.
- **Fully onchain, verifiable** — backing is recomputable by anyone from `total_debt` and `collateral_balance`; **no privileged minter** exists on the lending token.
- **Transparency improved** — the allocator layer is a public repository, both August reviews were published, and a Mantis bug bounty was launched (now paused).
- **Yearn-grade integration layer** — both allocator vaults sit under Yearn's standard `RoleManager`, with strategy additions behind the 7-day Yearn timelock; strategies are managed by Yearn SMS and kept by yHaaS. Since November 8, Yearn's SMS is also one of the five owners of Flex's governance Safe.

### Key Risks

- **Two Daddy-controlled oracle switches.** The ysyBOLD oracle's 0.99 floor is disabled, the safe setting, but the same 3-of-5 key can re-enable it with no timelock. The siUSD oracle values iUSD at 1 unless Daddy approves infiniFi's lower accounting price, so in that Yearn-funded market a markdown is ignored until Daddy acts.
- **Unconfirmed independent control, no timelock.** Every one of the 25 Safe executions carries the developer's deployer key, and every one since September 17 also carries the same unattributed August key. Two of the five current owners are unattributed, and Yearn's SMS, the one institutional owner, is not needed for a quorum and has signed nothing. The Safe controls Lender parameters, both fee streams, market endorsement and two oracle switches. Its powers are non-custodial, but nothing delays them.
- **Governance overclaim** — the risks page still advertises "no admin keys, no privileged users, no ability to pause, upgrade, or modify" while Daddy collects both fee streams, endorses and unendorses markets, and holds the depeg switch. Seven governance transactions since August 24 are concrete demonstrations that the surface is live.
- **Deeper, partly unassessed dependency chain** — two of the four USDC collaterals terminate in protocols this repository has not assessed (Liquity V2/BOLD and Curve/crvUSD), each priced from a single Curve pool. The yvWETH-2 collateral is a leveraged Spark/Lido strategy mix with a yvUSD leg and no report of its own. These concern only the Lenders of those markets.
- **Markets going live on unmerged, partly unreviewed code.** The siUSD/USDC, wstETH/WETH and stcUSD/USDC markets were endorsed while their PRs (#27–#29) were open; the siUSD oracle's review status is undocumented. Two of those markets are Yearn-to-Yearn loops on Flex. yvUSDC-1 lends $249,655 to yvUSD's siUSD looper. yvWETH-1 lends 717 WETH to yvWETH-2's ~10x wstETH looper — and yvWETH-1 is itself 25.9% of yvWETH-2. These concern those Lenders, not the assessed `ysUSDC`.
- **No Flex-specific alerting exists.** Yearn's monitoring repo covers only the allocator vaults' flows and Yearn-side timelock/Safe actions. Flex's own bot posts events but has no bad-debt, CR or oracle thresholds.
- **Headline CR can be misread.** The ysyBOLD market's naive collateral-to-debt ratio reads 122.64% because $8,702 of collateral sits in fully-redeemed Troves that back no debt — its true backing ratio is 118.11%. Monitoring must use pledged collateral.

### Critical Risks `[If Any]`

- No standalone fund-loss critical was identified. A collateral impairment in an underlying vault would still socialize bad debt to lenders after the small first-loss reserve is consumed; that is the protocol's designed loss path, not a hidden one.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [ ] **No audit** — *Not triggered.* Six reviews; Dedaub (twice) and HHK/adriro reputable, all deployed contracts source-verified.
- [ ] **Unverifiable reserves** — *Not triggered.* Fully onchain; CR recomputable per market.
- [ ] **Total centralization** — *Not triggered.* Core immutable; control via a 3-of-5 Safe rather than a lone EOA, and Daddy cannot seize funds. Independent control of the Safe is unconfirmed (see *Governance*); this gate would need re-checking if the developer were shown to hold three keys.

**All gates pass.** Proceed to category scoring.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits & Security Reviews** — Coverage is broad (six reviews) and the most recent human audit of the deployed upgrade is exemplary: Dedaub found nothing above advisory severity. Yearn security reviewed the subsequent Zero Cool agent report and judged **most items invalid**, with the rest low/info or intended Yearn TokenizedStrategy behavior (cached PPS, profit unlock). The ysyBOLD and yvcrvUSD-2 oracles were reviewed by Yearn security and Zero Cool even though those PRs are unmerged. The allocator is a Yearn V3 strategy, reviewed internally and by Zero Cool — it does not need a separate protocol audit. A [Mantis bug bounty](https://mantis.inverse.finance/bounties/flex/flex) (up to $200,000 Critical) was published on November 18, 2026 but is **paused and not accepting reports**, so it gives no live coverage on a complex, callback-heavy surface. The siUSD oracle went live on an unmerged PR with undocumented review. → **2**

**Subcategory B: Historical Track Record** — The protocol has been in production ~6.5 months (first core contracts May 12, 2026); the assessed yvUSD/USDC market has run since August 5, 2026 (~4 months) and the v1.1 code it uses has not changed. Time in production sits between the rubric's 3–6 and 6–12 month rows, and scale — $437,687 in the assessed Lender, ~$3.11M protocol-wide — is in the **<$10M** column, so the conservative reading is the riskier row. The record is clean and exercised: 119 redemptions and four liquidations protocol-wide between October 27 and December 1, none with bad debt, and no reported loss on any Lender or strategy. All lending capital is Yearn's own, so growth is not yet evidence of external demand. → **4**

**Audits & Historical Score = (2 + 4) / 2 = 3.0**

**Score: 3.0/5** — Strong audit breadth on the v2 upgrade and a growing, loss-free record, offset by a still-short production history, small TVL and a bug bounty that is paused.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance** — On paper, the rubric's row 4 (*"Multisig 3/5 or low threshold | <12 hours | Powerful admin roles with limited constraints"*) fits: a 3-of-5 Safe with no timelock, holding powerful but bounded roles — Lender parameters, both fee streams, market endorsement and unendorsement, keeper, shutdown, and two oracle switches (ysyBOLD depeg floor, siUSD iUSD-price approval). Scored on independent controllers, it is weaker than the threshold suggests. The developer's deployer key and one unattributed key have co-signed every execution since September 17. The November 8 owner change removed two of the four owners the team had attributed in June and added an unattributed key, so the developer's share of the current set is unknown. Adding Yearn's SMS as an owner is a real improvement, but a quorum does not need SMS and it has signed nothing. Seven governance transactions since August 24 confirm the surface is live, all effective on signature. The choices made were sane and lender-protective, but that is evidence about the operators, not the control structure. It stops short of row 5 because Daddy's powers are bounded: it cannot seize collateral or lender shares, cannot pull Lender assets, and the market contracts are immutable clones. For the assessed Lender specifically, Daddy's powers are yield-side and operational (fee up to 50% of profit, keeper, deposit limit, shutdown); its two oracle switches act on the ysyBOLD and siUSD markets, not this one. The score rests on the untimelocked control path and the unconfirmed signer independence, which apply to every Lender alike. Docs continue to deny that any of it exists. → **4.5** (to **4** if the Flex team confirms at least two of the non-SMS signers are independent of the developer, or SMS is made a required signer; to **5** if the developer is shown to hold three keys)

The score is driven entirely by Daddy and its effectively two-party signing set. The Yearn allocator layer above the Lenders (`yvFlexUSDC`, `yvFlexWETH`) would score 1 on its own: at the snapshot both vaults carry the same `RoleManager` and role bitmasks as [yvWETH-1](./yearn-yvweth.md) (timelock 143, yChad 16374, Brain 14706, Security 8384, debt allocator 96, keeper 32). That includes the 7-day timelock on `ADD_STRATEGY` and `ACCOUNTANT_MANAGER`. Yearn's vault roles cannot override Daddy on a Lender; they only govern how much the allocator lends into Flex. SMS's seat on the Flex Safe is one vote of three needed, not a veto.

**Subcategory B: Programmability** — Borrowing, interest, redemptions, liquidations and auctions are fully onchain. Share price is computed onchain from `idle + sync_total_debt`, with cached PPS and 4-day profit unlock as **intended** Yearn TokenizedStrategy accounting, not a keeper-chosen mispricing window. The designated Lender keeper is a hard-coded address. Users exit through the `FlexExitRouter` without a management call. → **1**

**Subcategory C: External Dependencies** — The assessed Lender's market depends on **yvUSD**, its sole collateral and, through an immutable feedless Morpho oracle, its sole price input. yvUSD is a Yearn-assessed USDC vault ([report](./yearn-yvusd.md), 2.46/5.0; $12.63M) with leveraged and cross-chain strategies of its own, now including a small siUSD looper on Flex ($34,594 of debt, 0.27% of yvUSD). The market also depends on the Morpho oracle contract, Yearn's V3/TokenizedStrategy framework and USDC. That is the rubric's "2–3 established dependencies, some critical functions depend on them" row. The other markets' chains (Liquity/BOLD, Curve/crvUSD, yvWETH-2, infiniFi, Lido, Cap) cannot reach this Lender, because markets are isolated; they are tracked as context and reassessment items. → **3**

**Centralization Score = (4.5 + 1 + 3) / 3 = 2.83**

**Score: 2.83/5** — Immutable mechanics, fully programmatic accounting, and non-custodial powers, held back by an untimelocked Safe whose independent control is unconfirmed and a single critical collateral dependency on yvUSD.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization** — The assessed market is over-collateralized onchain and verifiable in real time: $508,750 of pledged yvUSD against $435,173 of interest-accrued debt, a **116.91%** backing CR across 9 Troves. 23.4% of its debt sits within 0.5 pp of the 110% MCR, and its lowest Trove (110.34%) is 4.8% of yvUSD price away from the 105% level where bad debt can start. yvUSD is a USDC-denominated vault share against a USDC borrow, so running near the MCR is the intended looping design. The thin buffer above the bad-debt line and yvUSD's own strategy complexity keep this at 2.5. Four liquidations protocol-wide since October 27 cleared without bad debt; the market's first-loss reserve is $251. → **2.5**

**Subcategory B: Provability** — Total debt, collateral and Lender assets are readable directly and the backing ratio is recomputable by anyone, with no offchain reserve or admin reporting dependency. Cached PPS plus profit unlock is standard Yearn TokenizedStrategy reporting. Oracle source for every market is Etherscan-verified; the newer wstETH and stcUSD markets add Chainlink, Ojo and RedStone feeds. → **1**

**Funds Management Score = (2.5 + 1) / 2 = 1.75**

**Score: 1.75/5** — Transparent onchain over-collateralization in a Yearn USDC vault share, with the usual CDP socialization of residual bad debt.

#### Category 4: Liquidity Risk (Weight: 15%)

The assessed Lender holds $437,687 and keeps idle cash near zero **by design** ($2,978 at the snapshot). Holders exit through the `FlexExitRouter` (allocator) or a direct Lender redemption; both deliver auction proceeds asynchronously. Auctions run one day, start at 100% of oracle value and are floored at 99%. In this market a taker can clear near par: yvUSD's `maxWithdraw` for the TroveManager covers the market's entire $509,768 of yvUSD atomically. Collateral and borrow token are both USD, so price risk over short delays is limited. The constraint is depth and concentration: the Lender is under $1M and 99.81% is one Yearn strategy, whose full exit would redeem essentially the whole market. → **3**

**Score: 3/5** — Auction-mediated but permissionless, with same-value collateral and a 1-day near-par Dutch auction. Small depth is the remaining constraint.

#### Category 5: Operational Risk (Weight: 5%)

Pseudonymous but Yearn-ecosystem-known lead dev; mechanics docs are accurate and were updated for v2; the allocator code and both August audits were published; the August 24 housekeeping and the market launches since September were competent operations, and adding Yearn's SMS to the Safe and launching a bug bounty are steps forward. Against that: a **misleading "no admin keys" claim** that the onchain role set plainly contradicts, no governance or legal disclosure, markets going live on unmerged PRs, and a bounty that is paused. → **3**

**Score: 3/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.0 | 20% | 0.60 |
| Centralization & Control | 2.83 | 30% | 0.85 |
| Funds Management | 1.75 | 30% | 0.525 |
| Liquidity Risk | 3.0 | 15% | 0.45 |
| Operational Risk | 3.0 | 5% | 0.15 |
| **Final Score** | | | **2.57/5.0** |

**Optional Modifiers:** None apply (protocol < 2 years; TVL not sustained). Final score 2.575, recorded as **2.57/5.0** (two decimals, rounded down). Scope: the yvUSD/USDC Lender (see *Overview*).

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.00–1.49** | **Minimal Risk** | Approved, high confidence |
| **1.50–2.49** | **Low Risk** | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | Approved with enhanced monitoring |
| **3.50–4.49** | **Elevated Risk** | Limited approval, strict limits |
| **4.50–5.00** | **High Risk** | Not recommended |

**Final Risk Tier: Medium Risk** — *Approved with enhanced monitoring* for the yvUSD/USDC Lender, in the lower half of the band. The remaining constraints are:

- a 3-of-5 multisig with no timelock whose independent control is unconfirmed, though Yearn's SMS now holds one seat;
- two Daddy-controlled oracle switches, including a siUSD oracle that ignores an iUSD markdown until Daddy approves it;
- a single critical collateral dependency (yvUSD) with a thin buffer — about a 4.8% yvUSD price fall from the lowest Trove to the bad-debt line;
- protocol practices visible in other markets: new markets going live on unmerged PRs, two of them Yearn-to-Yearn loops;
- a production history still under a year and a bug bounty that is paused;
- the absence of any Flex-specific alerting.

These are offset by non-upgradeable market clones, a clean Dedaub audit of the v2 upgrade, a loss-free record through 119 redemptions and four liquidations, fully programmatic Yearn TokenizedStrategy accounting, permissionless `FlexExitRouter` exits, and transparent onchain over-collateralization in alike assets. Recommendations:

- Keep position sizes limited while TVL is small and entirely Yearn-sourced.
- Implement the Daddy-Safe, `BadDebt`, backing-CR and siUSD price-approval monitors listed above.
- Treat a `DepegModeSet` back to `false`, or an infiniFi iUSD markdown left unapproved, as an immediate reassessment.

---

## Reassessment Triggers `[If Applicable]`

- **Time-based:** Reassess in **2 months** (early-stage protocol still adding markets).
- **Collateralization:** Reassess if any market's **backing CR** (pledged collateral over interest-accrued debt) falls below **110.5%**, if any Trove below **105%** CR remains unliquidated for more than an hour, or if `unclaimed_protocol_fees` is materially depleted. Compute backing CR from pledged collateral only — the naive `collateral_balance / total_debt` ratio is inflated wherever fully-redeemed Troves retain collateral.
- **Oracle / governance switch:** Reassess on any `DepegModeSet` event — in particular a switch back to `false` — on any `ApproveIusdPrice` event or an infiniFi iUSD accounting price below 1, if BOLD or crvUSD trades materially off peg on its Curve pool, or if any market's oracle design changes.
- **TVL-based:** Reassess if Flex TVL changes by **>50%** in either direction, if the Yearn Treasury's share of `yvFlexUSDC` or the yETH Recovery Vault's share of `yvFlexWETH` changes materially, if yvUSDC-1 or yvWETH-1 changes its Flex allocation materially (yvWETH-1 is at 13.3%), or if a Lender `depositLimit` is raised.
- **Collateral/market:** Reassess if a **new market is endorsed** (`Registry.EndorseMarket`) — the open locked-yvUSD and sDOLA oracle PRs are candidates — if the stcUSD/USDC market is funded, if a live market is unendorsed, or if a market is added whose collateral and borrow token are not the same asset class.
- **Liquidity:** Reassess after any `ForceFreeFunds` or ExitRouter exit that realizes a material loss, or if the ExitRouter path is disabled.
- **Governance:** Reassess on any Daddy ownership transfer, Safe signer/threshold change, addition of a timelock, performance-fee change, or keeper change, as soon as the Flex team attributes the unattributed Safe owners, and if the Mantis bug bounty resumes or closes.
- **Incident-based:** Reassess after any bad-debt socialization event, liquidation failure, auction freeze, collateral depeg or loss, or any exploit affecting Flex, Yearn V3, yvUSD, ysyBOLD/yBOLD/Liquity V2, yvcrvUSD-2/Curve, yvWETH-2 and its Spark/Lido strategies, infiniFi, or Lido.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [June 19, 2026](https://github.com/yearn/risk-score/pull/220) | 2.53 | Initial assessment — single yvUSD/USDC market, ~$0.97M TVL, 120.7% system CR, 2-of-4 Daddy Safe |
| [September 7, 2026](https://github.com/yearn/risk-score/pull/425) | 2.67 | Reassessment: v1.1/v2 redeploy — original market retired, Yearn migrated to three Lenders (yvUSD, ysyBOLD, yvcrvUSD-2); upfront fee to protocol and 10% lender performance fee live; Safe 3-of-5; ysyBOLD depeg floor lifted. Scores revised after Flex-expert review: Zero Cool items not treated as open blockers, oracles and allocator reviewed, ExitRouter is the designed permissionless exit, alike-asset CR near MCR is intended. Remaining drivers are governance (3-of-5, no timelock), unassessed Liquity/Curve dependencies, and short track record. |
| [December 1, 2026](https://github.com/yearn/risk-score/pull/563) | 2.57 | Reassessment at block 26536830, scored for the yvUSD/USDC Lender with other markets as context: TVL ~$3.11M (from $1.09M in September); seven endorsed markets, six funded, all lenders Yearn vaults (`yvFlexUSDC`, `yvFlexWETH`, yvUSDC-1, yvWETH-1); 34 Troves, 113.60% book-wide CR; four liquidations and 119 redemptions since October 27 without bad debt or Lender loss; Mantis bug bounty launched November 18 but paused; Yearn SMS added to the Flex Safe on November 8. Two new markets are Yearn-to-Yearn loops (yvUSDC-1 → yvUSD siUSD looper; yvWETH-1 → yvWETH-2 wstETH looper). Historical track record 5 → 4; Governance 4 → 4.5 (independent control of the Safe unconfirmed); External Dependencies 3.5 → 3 (scoped to the yvUSD market). Lender-loss threshold corrected: bad debt starts below the max-penalty CR, ~4.8% yvUSD PPS below the lowest Trove. |
