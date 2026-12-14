# Protocol Risk Assessment: Venice — VVV (Morpho collateral)

- **Assessment Date:** December 14, 2026
- **Token:** VVV (Venice Token)
- **Chain:** Base
- **Token Address:** [`0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf)
- **Final Score: 3.15/5.0**

## Overview + Links

**VVV** is the utility token of [Venice.ai](https://venice.ai/), a privacy-focused AI inference platform. Holders stake VVV for emissions-based yield and Venice Pro access. Staked VVV (sVVV) can be locked to mint **DIEM**, a token worth $1 of daily Venice API credit ([DIEM page](https://cdn.venice.ai/lp/diem)). VVV is not backed by reserves and cannot be redeemed. Its value is set by the market. Venice says it buys back and burns VVV each month from revenue ([VVV page](https://venice.ai/lp/vvv)).

> **Scope (issue [yearn/risk-score#635](https://github.com/yearn/risk-score/issues/635)).** This report assesses VVV **as collateral in the Morpho Blue USDC/VVV market** [`0x6b18063d…fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv) on Base. It focuses on the **oracle** and on whether **liquidations can clear** at the market's 77% LLTV. The material loss for a USDC lender is **bad debt**: a borrower's debt exceeds the value of collateral that can be seized and sold. The score covers VVV's quality as collateral. It is not a recommendation to hold VVV. Staking (sVVV) and DIEM appear only where they control VVV supply.
>
> **Planned Yearn use.** Yearn plans to add this market to the [Yearn OG USDC](https://basescan.org/address/0xef417a2512C5a41f69AE4e021648b69a7CdE5D03) MetaMorpho vault on Base ([`0xef417a2512C5a41f69AE4e021648b69a7CdE5D03`](https://basescan.org/address/0xef417a2512C5a41f69AE4e021648b69a7CdE5D03)). At Base block 70,380,636 the vault held 2,019,111.56 USDC, and this market was not yet enabled (`config(id)` cap 0, no `pendingCap`). The vault has a 3-day `timelock`. Its `curator` is a 2-of-3 Safe [`0x90D0f26025571295D18a6c041E47450B81886B51`](https://basescan.org/address/0x90D0f26025571295D18a6c041E47450B81886B51), its `guardian` a 3-of-5 Safe [`0xbfAABa9F56A39B814281D68d2Ad949e88D06b02E`](https://basescan.org/address/0xbfAABa9F56A39B814281D68d2Ad949e88D06b02E), and its `owner` a 4-of-7 Safe [`0xFEaE2F855250c36A77b8C68dB07C4dD9711fE36F`](https://basescan.org/address/0xFEaE2F855250c36A77b8C68dB07C4dD9711fE36F). Yearn's exposure would be a supply position in this market, sized by the cap the curator submits.

**Key metrics (Base block [70,371,841](https://basescan.org/block/70371841), December 14, 2026 16:12:23 UTC):**

| Metric | Value |
|--------|-------|
| VVV total supply (onchain) | **115,372,924.71 VVV** (`totalSupply()`; 100M genesis + 15.37M staking emissions) |
| VVV oracle price | **$22.5453** (Chainlink VVV/USD `latestRoundData`, updated 949 s before snapshot) |
| Market cap / FDV ([CoinGecko](https://www.coingecko.com/en/coins/venice-token)) | ~$1.12B circulating / ~$1.84B FDV; 24h volume ~$20.8M |
| Current emission rate | **2,000,000 VVV / year** (`emissionRatePerSecond` = 63419583967529173), down from 14M/year at launch |
| Morpho USDC/VVV market collateral | **511,935.90 VVV** (~$11.54M) |
| Market supply / borrow | **7,190,848 USDC / 6,248,405 USDC** (86.9% utilization, $942K withdrawable) |
| Aggregate market LTV | **54.1%** vs LLTV **77%** |
| Largest borrower | [`0xc99882e7eFB11e4258dFEe59954226e53Fef4e68`](https://basescan.org/address/0xc99882e7eFB11e4258dFEe59954226e53Fef4e68) (EOA): **466,901.73 VVV / 5,708,167 USDC** (91.2% of collateral, 91.4% of debt), LTV 54.2% |
| Only lender today | Re7 "Venice ecosystem USDC" Morpho Vault V2 [`0xcC4e96a59599A121014CB3351eaAc44020ACeD29`](https://basescan.org/address/0xcC4e96a59599A121014CB3351eaAc44020ACeD29) (via adapter [`0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da`](https://basescan.org/address/0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da)), 100% of supply |
| Market created | October 30, 2026 (block [53,289,979](https://basescan.org/block/53289979)), ~45 days |
| Liquidations to date | 2 (total $589 repaid), **no bad debt** |
| VVV launched | January 27, 2025 ([launch post](https://venice.ai/blog/introducing-the-venice-token-vvv)), ~22.5 months |

**Snapshot provenance:** Base block 70,371,841, hash `0xe42aeb06be6379256ffe027fdb73a22de725e922d03ed71352b36737d3105b36`, timestamp 1797264743. All `cast` reads were pinned to this block. Log scans ended at it. The Morpho API, KyberSwap, CoinGecko and DexScreener figures were read within about 30 minutes of the snapshot.

**Links:**

- [Venice VVV page](https://venice.ai/lp/vvv) and [token page](https://venice.ai/token)
- [VVV launch post (January 27, 2025)](https://venice.ai/blog/introducing-the-venice-token-vvv)
- [DIEM page](https://cdn.venice.ai/lp/diem)
- [Venice fact sheet (PDF)](https://assets.basehub.com/eb97382a728a10de/7cf0146d64ca7572abae0ac91d1993eb/venice-fact-sheet-%2810%29.pdf)
- [Morpho USDC/VVV market](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv)
- [Chainlink VVV/USD feed (Base)](https://data.chain.link/feeds/base/base/vvv-usd)
- [Aerodrome VVV pools](https://aerodrome.finance/liquidity?query=vvv)
- [whatisvenice.com](https://whatisvenice.com/): a third-party explainer, not affiliated with Venice. It is used here only for context and labelled where cited.

## Contract Addresses

| Contract | Address | Notes |
|----------|---------|-------|
| VVV token | [`0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf) | `Venice`: solmate ERC-20 + `Owned`. Not a proxy. Sole privileged function: `mint(to, amount)` `onlyOwner`, uncapped |
| sVVV Staking (ERC1967/UUPS proxy) | [`0x321b7ff75154472B18EDb199033fF4D116F340Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) | `owner()` of VVV, the only minter. Holds 33,701,712.64 VVV of staked principal and rewards |
| Staking implementation (`StakingV2`) | [`0xe37a7920dbc11253ac6d031c29f592f71b348dca`](https://basescan.org/address/0xe37a7920dbc11253ac6d031c29f592f71b348dca) | Source-verified. Upgraded from V1 on [August 20, 2025](https://basescan.org/tx/0x247f927eebcec64c48ded89759f0676db3ee310e22e0cbc6fe5e0392ccca9abc) |
| Venice Safe (Staking owner + treasury) | [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | Safe v1.4.1, **4-of-6**, no modules, no guard. Holds 20,614,822.35 VVV |
| DIEM | [`0xF4d97F2da56e8c3098f3a8D538DB630A2606a024`](https://basescan.org/address/0xF4d97F2da56e8c3098f3a8D538DB630A2606a024) | 37,444.96 DIEM supply. Minted by Staking against locked sVVV |
| Utilization oracle (legacy) | [`0x9c4De891E14ffb39D5972814EE6CF60936C7Da39`](https://basescan.org/address/0x9c4De891E14ffb39D5972814EE6CF60936C7Da39) | V1 emission-split input. `StakingV2.getVenicePercentage()` no longer reads it |
| Morpho Blue | [`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://basescan.org/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) | Immutable lending core. Holds 583,873.77 VVV across three VVV markets |
| Morpho oracle (`MorphoChainlinkOracleV2`) | [`0xFc48e69A7eEB1BEE57d3A937912b32b0182A1ED9`](https://basescan.org/address/0xFc48e69A7eEB1BEE57d3A937912b32b0182A1ED9) | Immutable. `BASE_FEED_1` = Chainlink VVV/USD; no quote feed, so USDC is valued at $1; no vaults; `SCALE_FACTOR` 1e6 |
| Chainlink VVV/USD proxy (`EACAggregatorProxy`) | [`0xaABc55Ca55D70B034e4daA2551A224239890282F`](https://basescan.org/address/0xaABc55Ca55D70B034e4daA2551A224239890282F) | 18 decimals, phase 2. Owner: Chainlink Safe |
| Chainlink aggregator (`AccessControlledOCR2Aggregator 1.0.0`) | [`0xe18a8d430d611e79d978cf7396fDa01018b1102b`](https://basescan.org/address/0xe18a8d430d611e79d978cf7396fDa01018b1102b) | 10 transmitters. `minAnswer` 1 wei, `maxAnswer` ~9.58e52 (no meaningful bounds) |
| Chainlink feed owner Safe | [`0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b) | Safe, 4-of-9 |
| Adaptive Curve IRM | [`0x46415998764C29aB2a25CbeA6254146D50D22687`](https://basescan.org/address/0x46415998764C29aB2a25CbeA6254146D50D22687) | Morpho's standard IRM on Base |
| USDC (loan asset) | [`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`](https://basescan.org/address/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) | Native Circle USDC on Base |

**Morpho market parameters** (`idToMarketParams`, immutable): loan USDC, collateral VVV, oracle [`0xFc48…1ED9`](https://basescan.org/address/0xFc48e69A7eEB1BEE57d3A937912b32b0182A1ED9), IRM [`0x4641…2687`](https://basescan.org/address/0x46415998764C29aB2a25CbeA6254146D50D22687), **LLTV 77%**. Under Morpho's formula `LIF = min(1.15, 1 / (1 − 0.3 × (1 − LLTV)))`, the liquidation incentive is **7.41%**. A position becomes liquidatable above 77% LTV. It can create bad debt only above **93.1% LTV** (1 / 1.0741).

## Audits and Due Diligence Disclosures

- **Claimed audit:** Venice's [fact sheet](https://assets.basehub.com/eb97382a728a10de/7cf0146d64ca7572abae0ac91d1993eb/venice-fact-sheet-%2810%29.pdf) (§4 "Security") says "Audit Completed By: Trust Security". The [launch post](https://venice.ai/blog/introducing-the-venice-token-vvv) lists "Audit" under token details with no firm or link. **TODO:** no public report has been found. Trust Security's audits repository, Venice's public GitHub ([veniceai](https://github.com/veniceai)) and a web search turned up nothing. The audit's scope, its date, and whether it covers `StakingV2` (deployed August 2025, after launch) and DIEM cannot be confirmed. Third-party aggregators report no audit on file ([CertiK Skynet](https://skynet.certik.com/projects/venice-ai), [Cyberscope](https://www.cyberscope.io/audits/coin-venice-token)).
- **Contract complexity:** low for the collateral itself. VVV is 20 lines of Solidity on top of solmate `ERC20` and `Owned`. It has no hooks, blacklist, pause, fee-on-transfer, rebasing or upgradeability. The complexity, and all VVV supply risk, sits in the upgradeable `StakingV2` (emission accounting, DIEM mint curve).
- **Morpho Blue and `MorphoChainlinkOracleV2`** are widely audited, immutable Morpho contracts. Their review is out of scope here.
- **Source verification:** the VVV token, `StakingV2` implementation, Morpho oracle, Chainlink proxy and aggregator, and Aerodrome gauge are all verified on Basescan.

### Bug Bounty

- **Self-hosted program, live:** [venice.ai/bug-bounty](https://venice.ai/bug-bounty), also tracked by [bugbounty.fyi](https://bugbounty.fyi/programs/venice).
  - **Scope:** "VVV and DIEM smart contracts" are in scope alongside the web app, the API and the mobile apps. bugbounty.fyi records the contract scope as added on December 5, 2026.
  - **Not listed:** neither page lists contract addresses, so it is unconfirmed whether the sVVV Staking proxy and `StakingV2`, the only VVV minter, count as "VVV smart contracts". **TODO:** confirm with Venice.
  - **Rewards:** Low from $200, Medium from $750, High from $2,500, and Critical "case-by-case, scaled to impact". No maximum payout is stated.
  - **Payment:** USDC and/or VVV on Base, at Venice's discretion.
  - **Terms:** no KYC is stated, and no Safe Harbor is mentioned.
  - **Size:** the bounty column scores 3 ("program present"). The published tiers are small next to a token with a ~$1.1B market cap and a treasury Safe holding ~$465M of VVV.
- Safe Harbor: not found in the [SEAL Safe Harbor registry](https://safeharbor.securityalliance.org/).

## Historical Track Record

- **VVV in production:** since January 27, 2025, ~22.5 months. The token contract has never changed. The staking proxy has been upgraded **once** ([V1 → V2, August 20, 2025](https://basescan.org/tx/0x247f927eebcec64c48ded89759f0676db3ee310e22e0cbc6fe5e0392ccca9abc)), and ownership has not changed since deployment ([transfer to Safe, January 23, 2025](https://basescan.org/tx/0x88b8fa595a1764e0eea85042d6e104ede9305c39ae1b6f8027c675b19bed5725)).
- **Emission history (verified from `EmissionRateUpdated` events):** 14M/yr at launch, then 10M (Aug 20, 2025), 8M (Oct 23, 2025), 6M (Feb 11, 2026), 5M (May 1, 2026), 4M (Jun 1, 2026), 3M (Jul 1, 2026), 2.5M (Sep 1, 2026) and 2M/yr ([Oct 1, 2026](https://basescan.org/tx/0xe7297702f9dfd683c9c645e3abb49888addd3e47e2d1fdebf89c6349008a2799)). Every change so far has *reduced* inflation. Each was a single Safe transaction with no delay.
- **Price history ([CoinGecko](https://www.coingecko.com/en/coins/venice-token), daily closes, Dec 15, 2025 – Dec 14, 2026):** all-time low $0.92 (Dec 1, 2025), all-time high $34.53 (Sep 21, 2026), now $22.55, about 35% below the ATH. The worst rolling moves were **−20.1% in 1 day** (Feb 5, 2026), **−26.6% in 3 days**, **−40.9% in 7 days** and **−46.1% in 14 days** (late January – early February 2026). The maximum drawdown was −52.4% (Jan 14 → Feb 6, 2026). Since the Morpho market opened on October 30, 2026, VVV has traded between $17.35 (Nov 15) and $29.24 (Nov 26). Intraday moves were larger than these daily closes.
- **Market track record:** ~45 days. Two liquidations: [$188.60 repaid / 9.83 VVV seized](https://basescan.org/tx/0xebf6709b905018630623834dc2b557c2a18b7d6a431870fafe2022f7cf35af18) and [$400.43 repaid / 19.33 VVV seized](https://basescan.org/tx/0xe39f8b529096bf4a336d2b7e524ab4c75eed88394ca0a10145427d3fa31429fb). Both left zero bad debt. Liquidation at size has **not** been tested.
- **Chainlink feed:** phase 1 (`AccessControlledOffchainAggregator`) went live on February 20, 2026. The current OCR2 aggregator (phase 2) has been live since April 15, 2026, about 8 months. Chainlink lists the feed in its **"New Token"** risk category with `attributeType: cex_price`.
- **No security incident** on the token or staking contracts was found. The third-party [whatisvenice.com](https://whatisvenice.com/) says that two Aerodrome liquidity contributors were suspended over launch-period trading. That did not involve a contract exploit.

## Funds Management

VVV does not delegate funds. It is a plain ERC-20 with no reserves. This section covers (a) who can change VVV supply, which drives price risk to lenders, and (b) how the Morpho market protects lenders.

### Accessibility

- VVV is freely transferable. There is no mint/redeem path against collateral, so exit is market-only (see [Liquidity Risk](#liquidity-risk)).
- Staking: anyone can `stake`. Unstaking has a **7-day cooldown** (`cooldownDuration` = 604,800 s), which the Safe can change at will. Staked VVV is not the Morpho collateral. This matters only because stakers cannot quickly add sell-side liquidity in a crash.
- Morpho: anyone can supply VVV collateral and borrow USDC up to 77% LTV. Liquidation is permissionless and can be partial or full, with no close factor.

### Token Mint Authority

**Mint mechanism:** Ownable. `Venice.mint(address,uint256)` is `onlyOwner`. The owner is the sVVV `Staking` UUPS proxy, which mints only inside `_updateGlobalReward()` at `emissionRatePerSecond`. The Venice 4-of-6 Safe owns Staking and can call `setEmissionRate` (no upper bound) or `upgradeToAndCall` (UUPS `_authorizeUpgrade` is `onlyOwner`), with no timelock.

**Mint requires backing:** No. Emissions are unbacked inflation by design.

**Per-address mint authority** (verified onchain at block 70,371,841, from token contract [`0xacfE…21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf)):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| [`0x321b7ff75154472B18EDb199033fF4D116F340Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) | ✓ | — | `Owned.owner` | sVVV Staking UUPS proxy. Mints emissions to itself (stakers) and, when the Venice share is non-zero, to `treasury`. `veniceEmissionsPercentage` = 0; `veniceEmissionsPercentageWhenLocked` = 20% of the locked-stake portion |
| [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | indirect | — | Owner of Staking | 4-of-6 Safe. Can set any emission rate, upgrade Staking to code that calls `venice.mint` arbitrarily, or have Staking `transferOwnership` of VVV. **No timelock** |

The token has no burn function. Burns are transfers to dead addresses: [`0x…dEaD`](https://basescan.org/address/0x000000000000000000000000000000000000dEaD) holds 3.85 VVV and [`0x…0001`](https://basescan.org/address/0x0000000000000000000000000000000000000001) holds 22.06 VVV. **TODO:** reconcile the large reported burns, such as the March 2025 airdrop burn on the [fact sheet](https://assets.basehub.com/eb97382a728a10de/7cf0146d64ca7572abae0ac91d1993eb/venice-fact-sheet-%2810%29.pdf), with burn addresses. Onchain `totalSupply()` still counts 100M genesis + 15.37M emissions. CoinGecko's ~81.3M "total" therefore excludes some balances.

**Rate limits / supply caps:** none in code. Emissions are linear in time at an owner-set rate, which is currently 2M VVV/yr (~1.7% of supply). Nothing caps the rate the Safe can set, and an upgrade bypasses it entirely.

**Backing check at mint time:** none.

### Collateralization

For a USDC lender, the backing is **overcollateralization in a volatile, unbacked token**:

- **Aggregate:** 511,935.90 VVV (~$11.54M) secures 6,248,405 USDC of debt, a **54.1% LTV**. Every open borrower has a health factor of ≥ 1.16 ([Morpho API positions](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv)).
- **Concentration:** one EOA, [`0xc99882e7…4e68`](https://basescan.org/address/0xc99882e7eFB11e4258dFEe59954226e53Fef4e68), is **91.2% of the collateral and 91.4% of the debt** (466,901.73 VVV / 5,708,167 USDC, HF 1.42).
  - Its **liquidation price is $15.88**, 29.6% below spot.
  - Its **bad-debt price is $13.13**, 41.8% below spot: there, debt × 1.0741 exceeds collateral value.
  - A full liquidation at $15.88 would seize ~**386,160 VVV** (~$6.13M).
  - The borrower received [104,125 VVV directly from the Venice treasury Safe](https://basescan.org/tx/0x132b34adaa4b996fe544134b3daaad210aaa2ccc8c7d7c04e48333f7d94c1142) in February 2026. **TODO:** whether it is affiliated with Venice or an investor is unconfirmed.
- **Other borrowers:** 18 positions, ~$540K of debt in total. The weakest, [`0x13F210c8…AF12`](https://basescan.org/address/0x13F210c8bAf5f5DBAFf3E917E2e5A49E73BBAF12), has HF 1.16 and is 13.9% from liquidation.
- **Co-lender (Re7):** today 100% of supply comes from the Re7 Morpho Vault V2. Its governance is **not a loss path for Yearn**: Morpho Blue isolates supply positions, so Re7's `owner`/`curator` (an EOA, [`0xa58f41ddFD3E8e601349DbF5ac0213F614150f0f`](https://basescan.org/address/0xa58f41ddFD3E8e601349DbF5ac0213F614150f0f)) cannot touch a Yearn position. Re7 matters to Yearn in two ways only:
  - **Shared bad debt.** Morpho writes bad debt off against `totalSupplyAssets`, so every supplier loses pro rata. If Yearn supplies `X` USDC beside Re7's 7.19M, Yearn bears `X / (7.19M + X)` of any loss.
  - **Shared exit liquidity.** Both lenders withdraw from the same unborrowed USDC ($942K today). Re7's allocators (no timelock on `setIsAllocator`) or its depositors can pull that first, leaving Yearn's position illiquid until borrowers repay or are liquidated. See [Liquidity Risk](#liquidity-risk).
- **Other VVV markets on Morpho Base:** USDC/VVV at 62.5% LLTV ([`0x7d3f751b…6755`](https://app.morpho.org/base/market/0x7d3f751bf7006ac705a32784935410ccd661f1c92a96b67df51107fc4ca56755), 50,173 VVV, $502K borrowed) and WETH/VVV at 62.5% LLTV ([`0xa84351c9…3c5b`](https://app.morpho.org/base/market/0xa84351c9d5be1d05f6b2d93df58ff8764ba54b70daa6c41529278ac4d1bc3c5b), 21,764 VVV, $223K borrowed). With this market they account for Morpho's full 583,873.77 VVV balance. In a crash their liquidations would compete for the same DEX depth.
- **Risk curation:** the market is immutable. LLTV, oracle and IRM cannot change. The only lever is supply-side: each vault's cap. Yearn's cap also sets how much more USDC borrowers can draw against VVV, and therefore how large future liquidations can become.

### Provability

- VVV supply, mint authority, emission rate, and Morpho collateral and debt are all readable onchain in real time.
- The **price is offchain**: Chainlink's OCR network aggregates CEX prices (`attributeType: cex_price`). The feed is updated about every 25 minutes on average: 79 rounds between blocks timestamped 1797142706 and 1797263794. Its trigger is a 0.5% deviation or a 24h heartbeat ([Chainlink directory](https://data.chain.link/feeds/base/base/vvv-usd)). At the snapshot, the oracle ($22.5453) matched the DEX spot price (DexScreener $22.52–$22.69 across pools) and KyberSwap's $22.51 valuation.
- Holders cannot verify any treasury or buyback-and-burn claims except through Safe balances.

## Liquidity Risk

VVV has no redemption path, so liquidators must sell seized collateral on the market. Profitability needs execution within the **7.41% incentive**, net of gas and fees.

**Onchain venues (Base)** ([DexScreener](https://dexscreener.com/base/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf); reserves read onchain at the snapshot; ETH at $1,462.42 per Chainlink ETH/USD):

| Pool | Type | VVV side | Other side | ~TVL |
|------|------|---------:|-----------:|-----:|
| [`0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626) | Aerodrome Slipstream CL VVV/WETH (tick 100) | 93,514 VVV | 3,134.89 WETH | $6.69M |
| [`0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | Aerodrome vAMM VVV/WETH | 136,518 VVV | 2,106.81 WETH | $6.16M |
| [`0x1D2bdB7117a5A7D7fE4c1d95681a92e4Df13bB69`](https://basescan.org/address/0x1D2bdB7117a5A7D7fE4c1d95681a92e4Df13bB69) | Uniswap V3 VVV/WETH 1% | 25,001 VVV | 397.48 WETH | $1.14M |
| [`0x67A11022B7B6ed66f81233F6C8Ed6e48F7826530`](https://basescan.org/address/0x67A11022B7B6ed66f81233F6C8Ed6e48F7826530) | Uniswap V3 VVV/USDC 0.3% | 35,452 VVV | 313,350 USDC | $1.11M |
| [`0xc5De7F0514E7531dea5d71A30597c4cf131f533A`](https://basescan.org/address/0xc5De7F0514E7531dea5d71A30597c4cf131f533A) | Aerodrome Slipstream CL VVV/USDC | 18,022 VVV | 124,129 USDC | $0.53M |

Smaller Uniswap V4, Aerodrome and PancakeSwap pools add under $0.5M. The non-VVV side of the five main pools is about **$8.7M**, which caps the USD a single atomic sale can extract.

**Executable sell quotes, VVV → USDC** ([KyberSwap aggregator](https://aggregator-api.kyberswap.com/base/api/v1/routes), two sweeps; impact vs the $22.5453 oracle). The aggregator's routing is non-monotonic between calls, so the table gives ranges:

| Sell size | ≈ USD | Impact, all sources incl. RFQ | Impact, AMM pools only |
|-----------|------:|------------------------------:|-----------------------:|
| 25,000 VVV | $0.56M | 0.69% | 0.76% |
| 50,000 VVV | $1.13M | 0.52–0.95% | 1.06% |
| 100,000 VVV | $2.25M | 0.88–1.50% | 1.58% |
| 150,000 VVV | $3.38M | 3.79% | 3.73% |
| 200,000 VVV | $4.51M | 1.87–7.93% | 2.69% |
| 250,000 VVV | $5.64M | 10.5–14.5% | 5.72% |
| 300,000 VVV | $6.76M | 7.96–20.7% | 9.87% |
| 386,000 VVV (main borrower's full liquidation) | $8.70M | 32.2% | 21.2% |
| 466,902 VVV (main borrower's full collateral) | $10.53M | 27.9% | — |

- **Atomic liquidation capacity is ~$4–5M at today's price.** Below about 150–200k VVV, a single swap clears within the 7.41% incentive. A one-shot full liquidation of the main borrower (~386k VVV seized) would lose 21–32% to slippage, so it is unprofitable atomically. Morpho allows partial liquidation, so liquidators can work in tranches and let arbitrage from CEXes refill the pools between them.
- **Depth shrinks in a crash.** The main borrower's liquidation starts only after a 29.6% fall. AMM depth in USD falls with price (roughly √price for constant-product pools), and concentrated-liquidity managers may pull or re-range liquidity. Executable depth at $15.88 should be assumed **below** today's figures.
- **LP concentration (largest pool):** 99.3% of the Slipstream VVV/WETH pool's in-range liquidity is staked in its [Aerodrome gauge](https://basescan.org/address/0xFc8922E268CCcbe8160e5C1AD546Af9705Cf0A61). Enumerating all 442 gauge depositors (`stakedValues` × NFPM `positions`) reconciles exactly to `stakedLiquidity()` = 4,647,383,006,301,496,747,797,885. Five **unverified contracts**, likely automated LP managers, hold **~95.5%** of in-range liquidity:
  - [`0xc67489dbd11f4d980db4313890dcfe4ca3f3ea27`](https://basescan.org/address/0xc67489dbd11f4d980db4313890dcfe4ca3f3ea27): 46.3%
  - [`0x61040e143a77f165ba44543af4a079f2c809d14b`](https://basescan.org/address/0x61040e143a77f165ba44543af4a079f2c809d14b): 16.0%
  - [`0x4a8e3dc4ff7b435732fca201348f38af8eda1ee5`](https://basescan.org/address/0x4a8e3dc4ff7b435732fca201348f38af8eda1ee5): 15.2%
  - [`0x96d5f4ceb694a5ef4ae6f27fd9a384762cd0f2ab`](https://basescan.org/address/0x96d5f4ceb694a5ef4ae6f27fd9a384762cd0f2ab): 9.9%
  - [`0x604d9cb8f7cbd05b9d56206112ca9ea13304f1ea`](https://basescan.org/address/0x604d9cb8f7cbd05b9d56206112ca9ea13304f1ea): 8.1%

  The gauge's early-withdraw penalty applies only to AERO rewards, so principal can be withdrawn at any time. **TODO:** identify the operators, including whether any are Venice-controlled (Venice allocated 5M VVV to "liquidity deployment" at launch).
- **Offchain venues:** [CoinGecko](https://www.coingecko.com/en/coins/venice-token) lists Coinbase (~$4.9M/24h), Bybit, Gate, Kraken, OKX, Upbit, KuCoin, Bitstamp and others, ~$20.8M of total daily volume. CEX depth helps liquidators who can bridge and settle offchain, and it drives the Chainlink price. It does not help a single-transaction liquidation.
- **Stress history:** no liquidation at size has happened in this market. During the January–February 2026 crash (−52%), the market did not exist. **TODO:** historical DEX depth during that period.
- **Lender exit (relevant to Yearn OG USDC):** a supplier can withdraw only unborrowed liquidity. At 86.9% utilization that is $942K, shared first-come-first-served with Re7, whose withdrawals Yearn does not control. The Adaptive Curve IRM raises rates as utilization nears 100%, which pushes borrowers to repay. Yearn's added supply would initially lower utilization. However, if borrowers draw it, or Re7 exits, Yearn's USDC in this market can become unwithdrawable for the duration. The OG USDC vault's other markets in its withdraw queue cushion this at the vault level.

## Centralization & Control Risks

### Governance

- **VVV token:** not upgradeable. Its only privileged power is uncapped `mint`, held by the Staking proxy.
- **Staking (UUPS):** upgradeable by its owner, the **Venice 4-of-6 Safe** [[`0x2D8C…1524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524)](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524), with **no timelock**. The Safe has no modules or guard. Its signers are not publicly attributed. The Safe also controls `setEmissionRate` (unbounded), `setTreasury`, `setCooldownDuration` (unbounded, which could block unstaking), the DIEM mint curve and the emission split. The Safe is also the treasury, holding 20.6M VVV (~$465M). A third-party summary ([Blockworks token transparency](https://blockworks.com/token-transparency/filing/venice-token)) describes the same structure.
- **Venice's own statement:** the launch post says "No governance". VVV gives holders no vote.
- **Morpho market and oracle:** immutable; no admin.
- **Chainlink VVV/USD:** the proxy owner, a Chainlink 4-of-9 Safe [[`0xf0Db…5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b)](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b), can propose and confirm a new aggregator. The aggregator's owner (the same Safe) manages the OCR config and transmitters. This is Chainlink's standard trust model with no onchain delay.

### Critical Permission Paths and Weakest Link

A material loss here is **USDC lenders taking bad debt** because the collateral is overvalued or cannot be sold.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Mint unlimited VVV via `Staking.setEmissionRate` → `Venice.mint` | Venice Safe [`0x2D8C…1524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) (4-of-6) → Staking [`0x321b…40Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) (owner) → VVV | 4 signatures; no timelock; no rate cap; event `EmissionRateUpdated` | All Morpho VVV collateral value (~$13.2M across 3 markets); this market's $6.25M debt |
| Upgrade Staking to arbitrary code (direct `mint`, `transferOwnership` of VVV) | Same Safe via UUPS `upgradeToAndCall` | 4 signatures; no timelock; event `Upgraded` | Same; also 33.7M VVV of staker principal held in Staking (out of scope) |
| Change the VVV/USD price used by Morpho | Chainlink Safe [`0xf0Db…5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b) (4-of-9): `proposeAggregator` + `confirmAggregator` on the proxy, or OCR config | Chainlink operational controls; no onchain delay | All $7.19M of USDC supply (borrowable against an inflated price) |
| Report a wrong price | Chainlink OCR2 aggregator, 10 transmitters | Quorum of node operators; CEX-sourced median | Same |
| Change market LLTV, oracle or IRM | None (Morpho market immutable) | — | — |
| Enable this market in Yearn OG USDC and set its cap | Yearn OG USDC curator Safe [`0x90D0…6B51`](https://basescan.org/address/0x90D0f26025571295D18a6c041E47450B81886B51) (2-of-3) `submitCap`; owner Safe [`0xFEaE…E36F`](https://basescan.org/address/0xFEaE2F855250c36A77b8C68dB07C4dD9711fE36F) (4-of-7) | 3-day `timelock` on cap increases; guardian 3-of-5 can `revokePendingCap` | Yearn OG USDC deposits up to the cap (vault TVL 2.02M USDC) |
| Withdraw co-lender liquidity | Re7 vault EOA owner/curator [`0xa58f…0f0f`](https://basescan.org/address/0xa58f41ddFD3E8e601349DbF5ac0213F614150f0f) and its allocators | No timelock on allocator changes | Not a loss path for Yearn: cannot touch Yearn's position, but can drain shared withdrawable USDC |

**Weakest credible path to material loss:** the **Venice 4-of-6 Safe**. Four signatures, with no timelock and no code-enforced cap, can make Staking mint any amount of VVV: either through `setEmissionRate` followed by any `stake`/`claim` call, or through a UUPS upgrade. The minted VVV could:

- be posted as Morpho collateral to borrow all withdrawable USDC ($942K now, more as suppliers add) at the CEX-anchored oracle price; or
- be sold on DEXes and CEXes, driving VVV below the main borrower's $13.13 bad-debt price.

Either way, USDC lenders would absorb bad debt. The mint shows up onchain immediately (`EmissionRateUpdated`, `Upgraded`, `Transfer` from `address(0)`), but a lender cannot exit inside the same block, and only about 13% of supply is withdrawable today.

The Chainlink feed Safe also has a 4-signature threshold. It is established oracle infrastructure that secures many feeds, with no specific incentive to target this market, so it ranks as the less likely path. It is the standard dependency of Chainlink-based Morpho markets. The market itself has no privileged path.

### Programmability

- The VVV token and Morpho market are fully programmatic. Liquidations are permissionless and need offchain liquidator bots, which are standard for Morpho.
- Emissions are computed onchain, but the Safe sets the rate. It has changed it eight times since launch.
- Price data is offchain (Chainlink OCR, CEX-derived) and pushed onchain on a deviation or heartbeat trigger.

### External Dependencies

| Dependency | Criticality | Notes |
|------------|-------------|-------|
| **Chainlink VVV/USD (Base)** | Critical: sole price source | Single feed in Chainlink's "New Token" category, CEX-priced, 0.5% / 24h. `MorphoChainlinkOracleV2` has no staleness check, fallback or bounds. This matches established Morpho practice: the Base cbBTC/USDC market ([`0x9103c3b4…1836`](https://app.morpho.org/base/market/0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836/cbbtc-usdc)) uses the same one-feed `BASE_FEED_1` design with Chainlink BTC/USD [`0x64c911996D3c6aC71f9b455B1E8E7266BcbD848F`](https://basescan.org/address/0x64c911996D3c6aC71f9b455B1E8E7266BcbD848F) |
| **USDC price assumed $1** | Moderate | No quote feed. A USDC depeg would not be reflected, which is standard for USDC-loan Morpho markets |
| **Aerodrome / Uniswap liquidity** | Critical for liquidations | ~$4–5M atomic capacity. LP is concentrated in unverified managers and can be withdrawn |
| **Morpho Blue** | Critical, immutable | Blue-chip, immutable core |
| **CEX venues** | Indirect | Drive the oracle price and arbitrage refill of DEX pools |

## Operational Risk

- **Team:** Venice.ai is led by its publicly known founder Erik Voorhees (founder of ShapeShift). The third-party [whatisvenice.com](https://whatisvenice.com/) names him as founder and CEO and Jesse Proudman as co-founder and CTO. Venice says it is "owned exclusively by its team" ([launch post](https://venice.ai/blog/introducing-the-venice-token-vvv)). The Safe signers are not publicly attributed.
- **Legal:** the structured data on Venice's site names "Venice.ai", founded 2024, at a registered-agent address in Sheridan, Wyoming, US. **TODO:** confirm the legal entity and jurisdiction from terms of service.
- **Documentation:** the token page is JavaScript-rendered with few details. There is no technical documentation of staking, the emission controls or the multisig. Emission changes are announced offchain and verifiable onchain. There is no public audit report. A self-hosted [bug bounty](https://venice.ai/bug-bounty) covers the VVV and DIEM contracts.
- **Incident response:** no contract incident to evaluate.

## Monitoring

### Key Contracts to Monitor

| Contract | Address | What to Monitor |
|----------|---------|-----------------|
| VVV | [`0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf) | `totalSupply()`, `Transfer` from `address(0)`, `OwnershipTransferred` |
| sVVV Staking | [`0x321b7ff75154472B18EDb199033fF4D116F340Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) | `Upgraded`, `OwnershipTransferred`, `EmissionRateUpdated`, `TreasuryUpdated`, `CooldownDurationUpdated`, `VeniceEmissionsPercentage*Updated` |
| Venice Safe | [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | Owner/threshold changes, module/guard changes, large VVV outflows (20.6M VVV treasury) |
| Morpho Blue market | [`0x6b18063d…fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv) on [`0xBBBB…FFCb`](https://basescan.org/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) | `market(id)` totals, `position(id, user)` for the main borrower, `Liquidate` events with `badDebtAssets` |
| Chainlink VVV/USD | [`0xaABc55Ca55D70B034e4daA2551A224239890282F`](https://basescan.org/address/0xaABc55Ca55D70B034e4daA2551A224239890282F) | `latestRoundData` age, `AggregatorProposed`/`AggregatorConfirmed`, `phaseId` change |
| Yearn OG USDC (Base) | [`0xef417a2512C5a41f69AE4e021648b69a7CdE5D03`](https://basescan.org/address/0xef417a2512C5a41f69AE4e021648b69a7CdE5D03) | `config(0x6b18…fee92)` cap, `SubmitCap`/`SetCap` events, `position(id, vault)` supply share |
| Re7 Venice USDC V2 (co-lender) | [`0xcC4e96a59599A121014CB3351eaAc44020ACeD29`](https://basescan.org/address/0xcC4e96a59599A121014CB3351eaAc44020ACeD29) | Supply withdrawals from this market (shrink Yearn's exit liquidity) |
| Main DEX pools | [`0xdeBA…1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626), [`0x0178…A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | WETH-side reserves, `liquidity()`, `stakedLiquidity()` |

### Critical Events & Thresholds

| Signal | Threshold | Why |
|--------|-----------|-----|
| `EmissionRateUpdated` increase or `Upgraded` on Staking | Any | Only path to unbacked VVV supply |
| VVV `totalSupply()` growth | > 2.5M VVV / 30 days (current rate is ~164K/30d) | Unannounced inflation |
| Main borrower health factor | < 1.15 (≈ VVV $18.26) | Liquidation of ~$6M position approaching |
| Spot VVV price vs Chainlink | Deviation > 3% for > 1h | Oracle lag during volatility |
| Oracle `updatedAt` age | > 2h during > 5% daily move, or > 24h at any time | Staleness (no onchain staleness check) |
| Executable sell depth | 200k VVV → USDC impact > 7.4% | Liquidations of the main borrower become unprofitable in tranches |
| Slipstream VVV/WETH in-range liquidity | Drop > 30% in 24h | LP managers withdrawing |
| Market `Liquidate` with `badDebtAssets > 0` | Any | Realized lender loss |
| Market utilization | > 95% | Lender exit blocked |
| Re7 supply in market | Drop > 25% in 24h | Co-lender exiting; Yearn's share of supply and of any bad debt rises |

### Key View Functions

- `Morpho.market(0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92)` → total supply/borrow assets and shares
- `Morpho.position(id, 0xc99882e7eFB11e4258dFEe59954226e53Fef4e68)` → collateral and borrow shares of the main borrower
- [`MorphoChainlinkOracleV2(0xFc48e69A7eEB1BEE57d3A937912b32b0182A1ED9).price()`](https://basescan.org/address/0xFc48e69A7eEB1BEE57d3A937912b32b0182A1ED9#readContract) → collateral price scaled 1e24 per VVV (USDC 6 decimals)
- `Staking.emissionRatePerSecond()`, `Staking.owner()`, EIP-1967 implementation slot
- `Venice.totalSupply()`, `Venice.owner()`

### Recommended Monitoring Frequency

- Staking/Safe admin events, VVV supply and oracle age: **real-time / hourly**
- Main borrower health factor and market state: **hourly**
- DEX depth quotes and LP concentration: **daily**

## Appendix: Contract Architecture

```
                         ┌───────────────────────────────────────┐
  GOVERNANCE             │ Venice Safe 0x2D8C…1524 (4-of-6)      │
                         │ no timelock · also treasury (20.6M)   │
                         └───────────────┬───────────────────────┘
                                         │ owner (UUPS upgrade, setEmissionRate,
                                         │        setTreasury, setCooldownDuration)
                                         ▼
  PROTOCOL               ┌───────────────────────────────────────┐      ┌──────────────┐
                         │ sVVV Staking proxy 0x321b…40Ff        │─────▶│ DIEM 0xF4d9… │
                         │ impl StakingV2 0xe37a…8dca            │ mint └──────────────┘
                         │ emissions 2M VVV/yr                   │
                         └───────────────┬───────────────────────┘
                                         │ owner → mint() (uncapped)
                                         ▼
  TOKEN                  ┌───────────────────────────────────────┐
                         │ VVV 0xacfE…21bf (immutable ERC-20)    │
                         │ supply 115.37M                        │
                         └───────────────┬───────────────────────┘
                                         │ collateral 511,936 VVV
                                         ▼
  LENDING                ┌───────────────────────────────────────┐   supply 7.19M USDC
                         │ Morpho Blue USDC/VVV, LLTV 77%        │◀── Re7 Venice USDC V2 (7.19M)
                         │ market 0x6b18…fee92 (immutable)       │◀ ─ Yearn OG USDC (planned)
                         │ borrow 6.25M USDC · 91% one borrower  │
                         └──────┬─────────────────────────┬──────┘
                                │ price()                 │ liquidators sell seized VVV
                                ▼                         ▼
  ORACLE / EXIT    ┌────────────────────────────┐  ┌───────────────────────────────┐
                   │ MorphoChainlinkOracleV2    │  │ Aerodrome CL VVV/WETH $6.7M   │
                   │ 0xFc48…1ED9 (immutable)    │  │ Aerodrome vAMM VVV/WETH $6.2M │
                   │  └ Chainlink VVV/USD proxy │  │ Uniswap V3 VVV pools ~$2.3M   │
                   │    0xaABc…282F (4-of-9     │  │ ~$4–5M atomic depth <7.4%     │
                   │    Chainlink Safe owner)   │  └───────────────────────────────┘
                   └────────────────────────────┘
```

Full addresses for the diagram are in [Contract Addresses](#contract-addresses); the market ID is [`0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv).

---

## Risk Summary

### Key Strengths

- **Immutable, minimal collateral contract.** VVV has no pause, blacklist, fee or upgrade path. The Morpho market and its oracle are also immutable.
- **Standard oracle design.** The market uses one Chainlink VVV/USD feed (OCR2, 10 transmitters, 0.5% deviation) in the same configuration as established Base Morpho markets. The oracle matched DEX spot at the snapshot.
- **Large cushion today.** Aggregate LTV is 54.1% against a 77% LLTV. VVV must fall 29.6% before the main position is liquidatable and 41.8% before bad debt is possible. There are two small liquidations so far and no bad debt.
- **Inflation has only been cut.** Emissions went from 14M/yr to 2M/yr in eight onchain-verified steps. VVV is listed on major CEXes (Coinbase, Kraken, Bybit, OKX) with ~$20.8M of daily volume.

### Key Risks

- **Uncapped mint behind a 4-of-6 Safe with no timelock.** The Venice Safe can raise emissions without limit or upgrade the Staking minter. Nothing onchain limits VVV supply.
- **One borrower is 91% of the market.** At $15.88 the main borrower's liquidation would seize ~386k VVV (~$6.1M). Today's DEX depth clears only about $4–5M within the 7.41% incentive, and depth will be lower after a 30% fall. Clearing the position depends on tranche liquidations and CEX arbitrage.
- **High volatility.** VVV has fallen 20% in a day, 41% in a week and 52% peak to trough within the past year. The 17.3% gap between the liquidation and bad-debt prices can be crossed within days.
- **Concentrated, mercenary LP.** In the largest pool, five unverified contracts hold ~95.5% of in-range liquidity, staked for AERO emissions and withdrawable at any time.
- **Young feed and young market.** The Chainlink feed is in the "New Token" category (~8 months on the current aggregator), and the market is 45 days old. There is no public audit report, and the self-hosted bug bounty states no maximum Critical payout.

### Critical Risks

- No critical gate is triggered. The issuer-controlled, uncapped mint without a timelock is the dominant tail risk to lenders.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [ ] **Unverified contract source**: not triggered. VVV, the `StakingV2` implementation, the Morpho oracle and the Chainlink contracts are source-verified.
- [ ] **No audit**: not triggered, but weak. Venice's fact sheet names a Trust Security audit, but no report is public (`TODO`). The collateral contract is a 20-line solmate ERC-20. If the audit claim proves false, or the audit did not cover the deployed contracts, reassess this gate.
- [ ] **Unverifiable reserves**: not applicable. VVV is an unbacked utility token. Supply, mint authority and lending-market collateral are fully onchain.
- [ ] **Total centralization**: not triggered. The minting path is controlled by a 4-of-6 Safe, not an EOA.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

- **Audits: 4.0.** One claimed audit by a reputable firm, but its report, scope and date are unverifiable (audit column 4–5). A live self-hosted [bug bounty](https://venice.ai/bug-bounty) covers the VVV and DIEM contracts, with High from $2,500 and Critical case-by-case (bounty column 3). The tiny token surface is a mitigant, but the upgradeable minter post-dates launch, and the bounty's coverage of Staking is unconfirmed.
- **Historical: 2.5.** The token has ~22.5 months in production, a ~$1.1B market cap, and no contract incidents (score 2). The assessed use is new: the market is ~45 days old, the current oracle aggregator ~8 months, and price drawdowns reached 52%.

**Score: 3.25/5** = (4.0 + 2.5) / 2

#### Category 2: Centralization & Control Risks (Weight: 30%)

- **Governance: 4.5.** A 4-of-6 Safe with anonymous signers and **no timelock** holds UUPS upgrade and unbounded emission control over the only VVV minter. This is an "unlimited admin power" over supply (timelock column 5, threshold column 4). It does not trigger the gate because more than 3 signers are required.
- **Programmability: 2.0.** The token, emissions accounting and Morpho liquidations run onchain. The emission rate is admin-set, and the price comes from an offchain-sourced Chainlink feed.
- **External Dependencies: 3.0.** Critical reliance on a single "New Token"-category Chainlink feed and on DEX liquidity concentrated in unverified LP managers. Morpho Blue is blue-chip and immutable.

**Score: 3.17/5** = (4.5 + 2.0 + 3.0) / 3

#### Category 3: Funds Management (Weight: 30%)

- **Collateralization: 4.0.** Loans are over-collateralized onchain (54.1% aggregate LTV), but the collateral is a volatile, unbacked token with uncapped issuer mint. 91% of the collateral sits in one position whose full liquidation exceeds atomic DEX depth.
- **Provability: 2.0.** Supply, positions and mint authority are verifiable onchain in real time. The price is CEX-derived through Chainlink, with no independent onchain reference in the oracle.

**Score: 3.0/5** = (4.0 + 2.0) / 2

#### Category 4: Liquidity Risk (Weight: 15%)

Exit is market-based only. About $15.6M of DEX TVL gives ~$4–5M of executable sell depth within 7.4% impact (≤1.6% impact up to $2.25M), and CEX volume is ~$20.8M/day. That is between score rows 2 and 3 on depth. On large-holder impact, liquidating the main borrower in one shot costs 21–32% slippage (row 4), and LP is concentrated and removable.

**Score: 3.5/5**

#### Category 5: Operational Risk (Weight: 5%)

A publicly known founder and an established company with a stated revenue model. Technical documentation of controls is thin, there is no public audit report, the bug bounty is small and self-hosted, the signers are unattributed, and the legal structure is only partly disclosed.

**Score: 2.5/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.25 | 20% | 0.650 |
| Centralization & Control | 3.17 | 30% | 0.950 |
| Funds Management | 3.00 | 30% | 0.900 |
| Liquidity Risk | 3.50 | 15% | 0.525 |
| Operational Risk | 2.50 | 5% | 0.125 |
| **Final Score** | | | **3.15/5.0** |

No optional modifiers apply: the market is new, and the token is under 2 years old.

### Risk Tier

**Final Risk Tier: Medium Risk.** Approved with enhanced monitoring.

For the planned Yearn OG USDC allocation, size the cap to liquidation capacity, not to available yield. Today's atomic depth of ~$4–5M within the 7.41% incentive is already smaller than the main borrower's ~$6.1M full-liquidation seizure, and every USDC Yearn supplies can be borrowed against VVV, enlarging that gap. A cap of $0.5–1M (25–50% of the vault's 2.02M USDC) would give Yearn 6.5–12.2% of the market's supply, and so of any bad debt. Watch the borrower's health factor, Re7's supply, and the Venice Safe's Staking admin events in real time.

---

## Reassessment Triggers

- **Time-based:** reassess in 3 months; the market and oracle are young.
- **Governance-based:** any `Upgraded`, `OwnershipTransferred` or emission-rate *increase* on Staking; any change to the Venice Safe threshold or owners; any VVV `owner()` change. Introducing a timelock would improve Governance.
- **Market-based:** main-borrower HF < 1.15, any bad debt, market collateral > 600k VVV, a single borrower > 95% of debt, or Yearn OG USDC becoming the majority supplier.
- **Integration-based:** when the Yearn OG USDC cap for this market is submitted or raised, re-check that total market borrow stays within liquidation depth.
- **Liquidity-based:** atomic depth for a 7.41%-impact sale falls below $3M, or Slipstream in-range liquidity falls more than 30%.
- **Oracle-based:** a Chainlink aggregator change (`phaseId` > 2), a change of feed category, or heartbeat/deviation parameter changes.
- **Audit-based:** publication of the Trust Security report, which may lower Audits, or confirmation that none covers `StakingV2`, which would mean reassessing the audit gate. Also reassess if the bug bounty's scope, tiers or status change, or if it is moved to a platform with a stated Critical maximum.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 14, 2026](https://github.com/yearn/risk-score/pull/636) | 3.15 | Initial assessment of VVV as Morpho USDC/VVV (77% LLTV) collateral on Base, ahead of the planned Yearn OG USDC allocation. |
