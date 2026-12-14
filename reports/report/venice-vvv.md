# Protocol Risk Assessment: Venice — VVV (Morpho collateral)

- **Assessment Date:** December 14, 2026
- **Token:** VVV (Venice Token)
- **Chain:** Base
- **Token Address:** [`0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf)
- **Final Score: 3.35/5.0**

## Overview + Links

**VVV** is the utility token of [Venice.ai](https://venice.ai/), a privacy-focused AI inference platform. Holders stake VVV for emissions-based yield and Venice Pro access. Staked VVV (sVVV) can be locked to mint **DIEM**, a token worth $1 of daily Venice API credit ([DIEM page](https://cdn.venice.ai/lp/diem)). VVV is not backed by reserves and cannot be redeemed. Its value is set by the market. Venice says it buys back and burns VVV each month from revenue ([VVV page](https://venice.ai/lp/vvv)).

> **Scope (issue [yearn/risk-score#635](https://github.com/yearn/risk-score/issues/635)).** This report assesses VVV **as collateral in the Morpho Blue USDC/VVV market** [`0x6b18063d…fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv) on Base. It focuses on the **oracle** and on whether **liquidations can clear** at the market's 77% LLTV. The material loss for a USDC lender is **bad debt**: a borrower's debt exceeds the value of collateral that can be seized and sold. The score covers VVV's quality as collateral. It is not a recommendation to hold VVV. Staking (sVVV) and DIEM appear only where they control VVV supply.
>
> **Planned Yearn use.** Yearn plans to add this market to the [Yearn OG USDC](https://basescan.org/address/0xef417a2512C5a41f69AE4e021648b69a7CdE5D03) MetaMorpho vault on Base ([`0xef417a2512C5a41f69AE4e021648b69a7CdE5D03`](https://basescan.org/address/0xef417a2512C5a41f69AE4e021648b69a7CdE5D03)). At Base block 70,380,636 the vault held 2,019,111.56 USDC, and this market was not yet enabled (`config(id)` cap 0, no `pendingCap`). The vault has a 3-day `timelock`. Its `curator` is a 2-of-3 Safe [`0x90D0f26025571295D18a6c041E47450B81886B51`](https://basescan.org/address/0x90D0f26025571295D18a6c041E47450B81886B51), its `guardian` a 3-of-5 Safe [`0xbfAABa9F56A39B814281D68d2Ad949e88D06b02E`](https://basescan.org/address/0xbfAABa9F56A39B814281D68d2Ad949e88D06b02E), and its `owner` a 4-of-7 Safe [`0xFEaE2F855250c36A77b8C68dB07C4dD9711fE36F`](https://basescan.org/address/0xFEaE2F855250c36A77b8C68dB07C4dD9711fE36F). Yearn's exposure would be a supply position in this market, sized by the cap the curator submits.
>
> **Loan-asset scope.** USDC itself is out of scope for this score. Its proxy `admin()` is an EOA controlled by Circle ([`0x4fc7850364958d97B4d3f5A08f79db2493f8cA44`](https://basescan.org/address/0x4fc7850364958d97B4d3f5A08f79db2493f8cA44), no bytecode) that can upgrade the token with no delay. That is Circle's issuer trust, which every USDC-denominated Yearn vault already accepts; it is recorded in the permission inventory below but does not set the VVV weakest link or trigger a gate.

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
| Largest lender | Re7 "Venice ecosystem USDC" Morpho Vault V2 [`0xcC4e96a59599A121014CB3351eaAc44020ACeD29`](https://basescan.org/address/0xcC4e96a59599A121014CB3351eaAc44020ACeD29) (via adapter [`0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da`](https://basescan.org/address/0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da)), 99.99997% of market supply shares |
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
| Chainlink aggregator (`AccessControlledOCR2Aggregator 1.0.0`) | [`0xe18a8d430d611e79d978cf7396fDa01018b1102b`](https://basescan.org/address/0xe18a8d430d611e79d978cf7396fDa01018b1102b) | 10 signers / 10 transmitters, `f` = 3, so 4 signatures per report ([`ConfigSet`, June 11, 2026](https://basescan.org/tx/0x7dff7ad073ae30912e0e055bfe3ba6677f41becc78ff4dde632959d5f6e2e8af)). `minAnswer` 1 wei, `maxAnswer` ~9.58e52 (no meaningful bounds) |
| Chainlink feed owner Safe | [`0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b) | Safe, 4-of-9. One enabled module: `ConfirmedTransactionModule` [`0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237`](https://basescan.org/address/0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237) |
| Adaptive Curve IRM | [`0x46415998764C29aB2a25CbeA6254146D50D22687`](https://basescan.org/address/0x46415998764C29aB2a25CbeA6254146D50D22687) | Morpho's standard IRM on Base |
| USDC (loan asset) | [`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`](https://basescan.org/address/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913) | Native Circle USDC on Base. `FiatTokenProxy` `admin()` is the EOA [`0x4fc7850364958d97B4d3f5A08f79db2493f8cA44`](https://basescan.org/address/0x4fc7850364958d97B4d3f5A08f79db2493f8cA44) (Circle), with instant upgrade authority |

**Morpho market parameters** (`idToMarketParams`, immutable): loan USDC, collateral VVV, oracle [`0xFc48…1ED9`](https://basescan.org/address/0xFc48e69A7eEB1BEE57d3A937912b32b0182A1ED9), IRM [`0x4641…2687`](https://basescan.org/address/0x46415998764C29aB2a25CbeA6254146D50D22687), **LLTV 77%**. Under Morpho's formula `LIF = min(1.15, 1 / (1 − 0.3 × (1 − LLTV)))`, the liquidation incentive is **7.41%**. A position becomes liquidatable above 77% LTV. At **93.1% LTV** (1 / 1.0741), full repayment would consume all collateral once the liquidation incentive is included. A liquidator breaks even only if it sells seized VVV within **6.90%** of the oracle price (1 − 1/1.0741).

## Audits and Due Diligence Disclosures

- **Trust Security, "Venice.ai Staking" ([PDF](https://d2xsxph8kpxj0f.cloudfront.net/310519663342786996/GuA8nKEGypgt3m3gzCq6aL/audit-pdfs/31ead346-421e-8106-aa36-f1e90bfe0be2-dff09b014030.pdf), signed January 21, 2025):** scope `Staking.sol`, `Venice.sol`, `Oracle.sol` and the deploy script, at commit `dbe5714f4b1ff77b5e0db6e93e8e56f7b506cd51` of `shafu0x/venice`. 2 High and 4 Medium findings, all fixed in the mitigation review. Centralization finding TRST-CR-1, "Staking owner is trusted", names the same weakest link this report does: the owner has absolute control over the implementation.
- **Trust Security, "Venice Staking Upgrade" ([PDF](https://d2xsxph8kpxj0f.cloudfront.net/310519663342786996/GuA8nKEGypgt3m3gzCq6aL/audit-pdfs/31ead346-421e-8186-a6cd-c886a459af9b-bbde94488e01.pdf), signed April 30, 2025):** scope `StakingV2.sol`, `Diem.sol` and the V2 migration script, at commit `a296db8b6d1e201117de72eb5e36c8accf340fe5` of `veniceai/token`, fix review at `3cd3d6655c36dd20bfeacabcc24be608e664be5d`. 4 High findings, all fixed; 0 Medium.
- **Deployed code vs audited code:** both repositories are private (GitHub returns 404), so the fixed commits cannot be matched to the verified Basescan sources. **TODO:** obtain the repositories or a Venice statement mapping commits to deployments. `StakingV2` went live on August 20, 2025, after the April audit.
- Venice's [fact sheet](https://assets.basehub.com/eb97382a728a10de/7cf0146d64ca7572abae0ac91d1993eb/venice-fact-sheet-%2810%29.pdf) (§4 "Security") names Trust Security as auditor. Some aggregators still show no audit on file ([CertiK Skynet](https://skynet.certik.com/projects/venice-ai)).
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
- Morpho: anyone can supply VVV collateral and borrow USDC up to 77% LTV. Liquidation is permissionless. While a position is below health factor 1, a liquidator can repay any portion of its debt up to the full balance, subject to available collateral. [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

### Token Mint Authority

**Mint mechanism:** Ownable. `Venice.mint(address,uint256)` is `onlyOwner`. The owner is the sVVV `Staking` UUPS proxy, which mints only inside `_updateGlobalReward()` at `emissionRatePerSecond`. The Venice 4-of-6 Safe owns Staking and can call `setEmissionRate` (no upper bound) or `upgradeToAndCall` (UUPS `_authorizeUpgrade` is `onlyOwner`), with no timelock.

**Mint requires backing:** No. Emissions are unbacked inflation by design.

**Per-address mint authority** (verified onchain at block 70,371,841, from token contract [`0xacfE…21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf)):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| [`0x321b7ff75154472B18EDb199033fF4D116F340Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) | ✓ | — | `Owned.owner` | sVVV Staking UUPS proxy. Mints emissions to itself (stakers) and, when the Venice share is non-zero, to `treasury`. `veniceEmissionsPercentage` = 0; `veniceEmissionsPercentageWhenLocked` = 20% of the locked-stake portion |
| [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | indirect | — | Owner of Staking | 4-of-6 Safe. Can set any emission rate, upgrade Staking to code that calls `venice.mint` arbitrarily, or have Staking `transferOwnership` of VVV. **No timelock** |

The token has no burn function: solmate's `transfer` accepts `address(0)`, so Venice burns by transferring there without reducing `totalSupply()`. At the snapshot [`address(0)`](https://basescan.org/address/0x0000000000000000000000000000000000000000) held **34,023,330.59 VVV**, including the [32,509,739.37 VVV airdrop burn](https://basescan.org/tx/0xf5a19b79b13274faf19c46b404a36699990cad18e907aece0ab26671ff4a37af) (block 27,484,391). [`0x…dEaD`](https://basescan.org/address/0x000000000000000000000000000000000000dEaD) and [`0x…0001`](https://basescan.org/address/0x0000000000000000000000000000000000000001) hold another 25.91 VVV. `totalSupply()` minus the zero-address balance is **81,349,594.12 VVV**, which matches CoinGecko's ~81.35M total supply.

**Rate limits / supply caps:** none in code. Emissions are linear in time at an owner-set rate, which is currently 2M VVV/yr (~1.7% of supply). Nothing caps the rate the Safe can set, and an upgrade bypasses it entirely.

**Backing check at mint time:** none.

### Collateralization

For a USDC lender, the backing is **overcollateralization in a volatile, unbacked token**:

- **Aggregate:** 511,935.90 VVV (~$11.54M) secures 6,248,405 USDC of debt, a **54.1% LTV**. Every open borrower has a health factor of ≥ 1.16 ([Morpho API positions](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv)).
- **Concentration:** one EOA, [`0xc99882e7…4e68`](https://basescan.org/address/0xc99882e7eFB11e4258dFEe59954226e53Fef4e68), is **91.2% of the collateral and 91.4% of the debt** (466,901.73 VVV / 5,708,167 USDC, HF 1.42).
  - Its **liquidation price is $15.88**, 29.6% below spot.
  - Its **bad-debt price is $13.13**, 41.8% below spot: there, debt × 1.0741 exceeds collateral value.
  - A full liquidation at $15.88 would repay its ~$5.71M of debt and seize ~**386,160 VVV**, worth ~$6.13M at the oracle price ($5.71M × 1.0741).
  - The borrower received [104,125 VVV directly from the Venice treasury Safe](https://basescan.org/tx/0x132b34adaa4b996fe544134b3daaad210aaa2ccc8c7d7c04e48333f7d94c1142) in February 2026. **TODO:** whether it is affiliated with Venice or an investor is unconfirmed.
- **Other borrowers:** 18 positions, ~$540K of debt in total. The weakest, [`0x13F210c8…AF12`](https://basescan.org/address/0x13F210c8bAf5f5DBAFf3E917E2e5A49E73BBAF12), has HF 1.16 and is 13.9% from liquidation.
- **Co-lender (Re7):** the Re7 Morpho Vault V2 adapter held 99.99997% of market supply shares at the snapshot. Its governance is **not a loss path for Yearn**: Morpho Blue isolates supply positions, so Re7's `owner`/`curator` (an EOA, [`0xa58f41ddFD3E8e601349DbF5ac0213F614150f0f`](https://basescan.org/address/0xa58f41ddFD3E8e601349DbF5ac0213F614150f0f)) cannot touch a Yearn position. Re7 matters to Yearn in two ways only:
  - **Shared bad debt.** Morpho writes bad debt off against `totalSupplyAssets`, so every supplier loses pro rata at the moment the bad debt is realized. Re7's supply is not fixed. With today's 7.19M, Yearn's share of a loss would be `X / (7.19M + X)`. If Re7 first withdraws everything unborrowed, total supply can fall to total borrow, and Yearn's share rises toward `X / totalBorrow`. In stress, when Re7's curator and depositors are most likely to exit, Yearn's effective share is therefore higher than its share of supply today.
  - **Shared exit liquidity.** Both lenders withdraw from the same unborrowed USDC ($942K today). Re7's allocators (no timelock on `setIsAllocator`) or its depositors can pull that first, leaving Yearn's position illiquid until borrowers repay or are liquidated. See [Liquidity Risk](#liquidity-risk).
- **Other VVV markets on Morpho Base:** USDC/VVV at 62.5% LLTV ([`0x7d3f751b…6755`](https://app.morpho.org/base/market/0x7d3f751bf7006ac705a32784935410ccd661f1c92a96b67df51107fc4ca56755), 50,173 VVV, $502K borrowed) and WETH/VVV at 62.5% LLTV ([`0xa84351c9…3c5b`](https://app.morpho.org/base/market/0xa84351c9d5be1d05f6b2d93df58ff8764ba54b70daa6c41529278ac4d1bc3c5b), 21,764 VVV, $223K borrowed). With this market they account for Morpho's full 583,873.77 VVV balance. In a crash their liquidations would compete for the same DEX depth.
- **Risk curation:** the market is immutable. LLTV, oracle and IRM cannot change. The only lever is supply-side: each vault's cap. Yearn's cap also sets how much more USDC borrowers can draw against VVV, and therefore how large future liquidations can become.

### Provability

- VVV supply, mint authority, emission rate, and Morpho collateral and debt are all readable onchain in real time.
- The **price is offchain**: Chainlink's OCR network aggregates CEX prices (`attributeType: cex_price`). The feed is updated about every 25 minutes on average: 79 rounds between blocks timestamped 1797142706 and 1797263794. Its trigger is a 0.5% deviation or a 24h heartbeat ([Chainlink directory](https://data.chain.link/feeds/base/base/vvv-usd)). At the snapshot, the oracle ($22.5453) matched the DEX spot price (DexScreener $22.52–$22.69 across pools) and KyberSwap's $22.51 valuation.
- Holders cannot verify any treasury or buyback-and-burn claims except through Safe balances.

## Liquidity Risk

VVV has no redemption path, so liquidators must sell seized collateral on the market. A liquidator repays `D` USDC and receives collateral worth `D × 1.0741` at the oracle price. Before gas and any financing cost, the maximum sale discount is **6.90%** (1 − 1/1.0741). [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

**Onchain venues (Base)** ([DexScreener](https://dexscreener.com/base/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf); reserves read onchain at the snapshot; ETH at $1,462.42 per Chainlink ETH/USD):

| Pool | Type | VVV side | Other side | ~TVL |
|------|------|---------:|-----------:|-----:|
| [`0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626) | Aerodrome Slipstream CL VVV/WETH (tick 100) | 93,514 VVV | 3,134.89 WETH | $6.69M |
| [`0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | Aerodrome vAMM VVV/WETH | 136,518 VVV | 2,106.81 WETH | $6.16M |
| [`0x1D2bdB7117a5A7D7fE4c1d95681a92e4Df13bB69`](https://basescan.org/address/0x1D2bdB7117a5A7D7fE4c1d95681a92e4Df13bB69) | Uniswap V3 VVV/WETH 1% | 25,001 VVV | 397.48 WETH | $1.14M |
| [`0x67A11022B7B6ed66f81233F6C8Ed6e48F7826530`](https://basescan.org/address/0x67A11022B7B6ed66f81233F6C8Ed6e48F7826530) | Uniswap V3 VVV/USDC 0.3% | 35,452 VVV | 313,350 USDC | $1.11M |
| [`0xc5De7F0514E7531dea5d71A30597c4cf131f533A`](https://basescan.org/address/0xc5De7F0514E7531dea5d71A30597c4cf131f533A) | Aerodrome Slipstream CL VVV/USDC | 18,022 VVV | 124,129 USDC | $0.53M |

Six smaller Aerodrome CL and Uniswap V3 pools ([`0x7eC6C9D993D9832Aa654593f2Dbc21303650Bc6c`](https://basescan.org/address/0x7eC6C9D993D9832Aa654593f2Dbc21303650Bc6c), [`0x9f11C9E86Ef74dD8Bc6b3eEfA9Ff20a96B7f3ffE`](https://basescan.org/address/0x9f11C9E86Ef74dD8Bc6b3eEfA9Ff20a96B7f3ffE), [`0xA135B59Fe221C0c8D441294f97f96Fbc37Bc9fbE`](https://basescan.org/address/0xA135B59Fe221C0c8D441294f97f96Fbc37Bc9fbE), [`0x8eaF39189c73819D3949cAB2b1a7AFCE8e3bA0D9`](https://basescan.org/address/0x8eaF39189c73819D3949cAB2b1a7AFCE8e3bA0D9), [`0x46D398A5b33709877f50c8918A7eE96F1Be1d7dd`](https://basescan.org/address/0x46D398A5b33709877f50c8918A7eE96F1Be1d7dd), [`0xF85fA96193f411AE7bAA892Dd4AbB7dAceDF9191`](https://basescan.org/address/0xF85fA96193f411AE7bAA892Dd4AbB7dAceDF9191)) are also included in the simulation below. The route set excludes Uniswap V4 and PancakeSwap pools.

#### Liquidation simulation (Base fork at block 70,371,841)

On a local Base fork, a helper split each VVV tranche into 80 chunks. Before each swap it quoted all 11 pools and chose the one with the highest USDC-equivalent output. Each successful swap updated the pool state for the next chunk. The helper measured USDC directly and valued WETH at the Chainlink ETH price less 0.5%, based on the observed difference between 2,000-WETH and 100-WETH KyberSwap quotes. The estimate covers the sale leg before gas and financing. The fork executed the swaps in sequence. An end-to-end Morpho liquidation, WETH conversion and USDC repayment in one transaction remain to be tested. [Fork inputs, routes and replay results](#liquidation-sale-replay)

| Tranche sold | At today's price ($22.55): discount | At liquidation trigger ($15.88): discount | Trigger proceeds |
|-------------:|-----------------:|-----------------:|----------------:|
| 2,000 VVV | — | 1.41% | $31K |
| 10,000 VVV | — | 3.53% | $153K |
| 20,000 VVV | — | 6.11% | $298K |
| 22,000 VVV | — | 6.62% | $326K |
| 23,000 VVV | — | 6.87% | $340K |
| 25,000 VVV | 0.71% | **7.38% (loss)** | $368K |
| 50,000 VVV | 0.79% | 13.81% (loss) | $684K |
| 100,000 VVV | 0.94% | 27.77% (loss) | $1.15M |
| 200,000 VVV | 1.48% | 47.22% (loss) | $1.68M |
| 250,000 VVV | 3.44% | 53.72% (loss) | $1.84M |
| 300,000 VVV | **7.73% (loss)** | 58.74% (loss) | $1.97M |
| 386,159 VVV (main borrower, full) | 17.80% (loss) | 65.24% (loss) | $2.13M |

The trigger scenario first sells VVV into the pools to move them toward $15.88. It keeps LP positions fixed, prices ETH at $1,462.4152 and values USDC at $1. Each tranche starts from the same post-repricing state. The results describe individual sale sizes and exclude the price impact of earlier liquidations.

- **At snapshot spot:** the largest tested tranche below the pre-cost break-even discount was **250,000 VVV (~$5.6M at the oracle)**.
- **At the trigger:** **23,000 VVV (~$0.37M at the oracle)** is the largest tested sale inside break-even. Its modeled proceeds exceed the USDC repayment by only **$94 before gas and financing**. At 25,000 VVV the sale is already below break-even. A full ~$5.71M repayment would seize ~386k VVV worth ~$6.13M at the oracle. Selling all of it yields ~$2.13M in modeled proceeds, leaving a ~$3.58M shortfall for the liquidator.
- **Why depth collapses:** the concentrated liquidity that provides today's depth is ranged around $22.5. A 30% fall converts it into VVV, leaving little WETH or USDC bid below. ALM re-ranging can move the remaining WETH closer to the price, but cannot add WETH. Only new capital can. The constant-product vAMM keeps quoting, but its WETH reserve falls with √price. A further stress test that also removes the largest LP manager's position was not run, because the static case already falls below the main position's needs by an order of magnitude.

#### How much a partial liquidation needs to repay

A sufficiently large partial liquidation restores the position to the 77% LLTV at the prevailing oracle price. The position becomes ineligible for further liquidation until its LTV rises above 77% again. Let `D` be debt in USDC, `V` the oracle value of the collateral, and `R` the repayment. After liquidation, debt is `D − R` and collateral value is `V − LIF × R`. Just reaching 77% LTV therefore takes `R = (D − 0.77 × V) / (1 − 0.77 × LIF)`, ignoring rounding. [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

Using the main borrower's snapshot debt and collateral, the minimum repayment grows as the oracle moves further below the $15.88 trigger.

| Oracle price | Partial repayment to reach 77% LTV | VVV seized |
|-------------:|-----------------------------------:|-----------:|
| $15.80 | ~$161K | ~10.9K |
| $15.50 | ~$785K | ~54.4K |
| $15.00 | ~$1.82M | ~130.6K |

These are separate scenarios starting from the same position, before any earlier deleveraging. The table gives the liquidation size implied by Morpho's rules. Executable sales at these prices, including repeat liquidations against pools depleted by earlier trades, still need testing.

**Offchain bid depth (December 14, 2026 17:23 UTC, public order books):**

| Venue | Pair | Bids within 2% | Within 5% | Within 10% |
|-------|------|---------------:|----------:|-----------:|
| [Coinbase](https://api.exchange.coinbase.com/products/VVV-USD/book?level=2) | VVV-USD | $448K | $504K | $649K |
| [Kraken](https://api.kraken.com/0/public/Depth?pair=VVVUSD&count=500) | VVV/USD | $216K | $260K | $394K |
| [OKX](https://www.okx.com/api/v5/market/books?instId=VVV-USDT&sz=400) | VVV-USDT | $58K | $75K | $97K |
| [Bybit](https://api.bybit.com/v5/market/orderbook?category=spot&symbol=VVVUSDT&limit=200) | VVVUSDT | $45K | $51K | $76K |
| [Gate](https://api.gateio.ws/api/v4/spot/order_book?currency_pair=VVV_USDT&limit=500) | VVV_USDT | $36K | $55K | $74K |
| **Total** | | **~$0.80M** | **~$0.94M** | **~$1.29M** |

- **CEX spot depth.** Standing bids within 10% of spot totaled ~$1.29M across the five venues. The band extends beyond the 6.90% break-even discount. Bids can be filled or canceled before the price reaches $15.88, and new bids can enter. Upbit, KuCoin and Bitstamp were outside the sample. **TODO:** measure executable bids and refill during a drawdown to the liquidation trigger.
- **Implication:** a timely partial liquidation just below the trigger can restore the borrower's health. A larger price gap or a continued decline can require larger or repeated liquidations. Pool depletion and time between refills matter in that scenario. With the snapshot debt and collateral held fixed, the oracle has 17.3% to fall from the trigger to the bad-debt price ($15.88 → $13.13). VVV has fallen 26.6% in 3 days and 40.9% in 7 days within the past year.
- **LP concentration (largest pool):** 99.3% of the Slipstream VVV/WETH pool's in-range liquidity is staked in its [Aerodrome gauge](https://basescan.org/address/0xFc8922E268CCcbe8160e5C1AD546Af9705Cf0A61). Enumerating all 442 gauge depositors (`stakedValues` × NFPM `positions`) reconciles exactly to `stakedLiquidity()` = 4,647,383,006,301,496,747,797,885. Five **unverified contracts**, likely automated LP managers, hold **~95.5%** of in-range liquidity:
  - [`0xc67489dbd11f4d980db4313890dcfe4ca3f3ea27`](https://basescan.org/address/0xc67489dbd11f4d980db4313890dcfe4ca3f3ea27): 46.3%
  - [`0x61040e143a77f165ba44543af4a079f2c809d14b`](https://basescan.org/address/0x61040e143a77f165ba44543af4a079f2c809d14b): 16.0%
  - [`0x4a8e3dc4ff7b435732fca201348f38af8eda1ee5`](https://basescan.org/address/0x4a8e3dc4ff7b435732fca201348f38af8eda1ee5): 15.2%
  - [`0x96d5f4ceb694a5ef4ae6f27fd9a384762cd0f2ab`](https://basescan.org/address/0x96d5f4ceb694a5ef4ae6f27fd9a384762cd0f2ab): 9.9%
  - [`0x604d9cb8f7cbd05b9d56206112ca9ea13304f1ea`](https://basescan.org/address/0x604d9cb8f7cbd05b9d56206112ca9ea13304f1ea): 8.1%

  The gauge's early-withdraw penalty applies only to AERO rewards, so principal can be withdrawn at any time. **TODO:** identify the operators, including whether any are Venice-controlled (Venice allocated 5M VVV to "liquidity deployment" at launch).
- **Offchain volume:** [CoinGecko](https://www.coingecko.com/en/coins/venice-token) lists ~$20.8M of daily volume across Coinbase (~$4.9M), Bybit, Gate, Kraken, OKX, Upbit, KuCoin, Bitstamp and others. Volume is not depth; see the order-book table above.
- **Stress history:** no liquidation at size has happened in this market. During the January–February 2026 crash (−52%), the market did not exist. **TODO:** historical DEX depth during that period.
- **Lender exit (relevant to Yearn OG USDC):** a supplier can withdraw only unborrowed liquidity. At 86.9% utilization that is $942K, shared first-come-first-served with Re7, whose withdrawals Yearn does not control. The Adaptive Curve IRM raises rates as utilization nears 100%, which pushes borrowers to repay. Yearn's added supply would initially lower utilization. However, if borrowers draw it, or Re7 exits, Yearn's USDC in this market can become unwithdrawable for the duration. The OG USDC vault's other markets in its withdraw queue cushion this at the vault level.

## Centralization & Control Risks

### Governance

- **VVV token:** not upgradeable. Its only privileged power is uncapped `mint`, held by the Staking proxy.
- **Staking (UUPS):** upgradeable by its owner, the **Venice 4-of-6 Safe** [`0x2D8C…1524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524), with **no timelock**. The Safe has no modules or guard. Its signers are not publicly attributed. The Safe also controls `setEmissionRate` (unbounded), `setTreasury`, `setCooldownDuration` (unbounded, which could block unstaking), the DIEM mint curve and the emission split. The Safe is also the treasury, holding 20.6M VVV (~$465M). A third-party summary ([Blockworks token transparency](https://blockworks.com/token-transparency/filing/venice-token)) describes the same structure.
- **Venice's own statement:** the launch post says "No governance". VVV gives holders no vote.
- **Morpho market and oracle:** the market's parameters (loan, collateral, oracle, IRM, LLTV) and the `MorphoChainlinkOracleV2` are immutable. The Morpho Blue `owner`, a 5-of-9 Safe [`0xcBa28b38103307Ec8dA98377ffF9816C164f9AFa`](https://basescan.org/address/0xcBa28b38103307Ec8dA98377ffF9816C164f9AFa), can `setFee` for this market up to `MAX_FEE` = 25% of accrued interest ([source](https://github.com/morpho-org/morpho-blue/blob/main/src/libraries/ConstantsLib.sol)). The current fee is 0 and `feeRecipient` is unset. A fee cuts lender yield, not principal.
- **Chainlink VVV/USD:** the proxy owner, a Chainlink 4-of-9 Safe [`0xf0Db…5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b), can propose and confirm a new aggregator. The aggregator's owner (the same Safe) manages the OCR config and transmitters. This is Chainlink's standard trust model with no onchain delay.
  - **Module:** the Safe has one enabled module, `ConfirmedTransactionModule` [`0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237`](https://basescan.org/address/0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237) (`manager()` = the Safe). It lets 7 allowlisted executors run transactions only after the Safe itself has confirmed their hash through a Safe transaction. It defers execution but does not lower the 4-signature threshold. A scan of all the module's logs, from genesis to the latest block on December 14, 2026, found 9 events, all `ExecutorUpdated` (blocks 1,452,219 to 11,396,473). It found **no** `Confirmed`, `Executed` or `Revoked` events, so no pre-approved transaction is pending.
  - **OCR quorum:** 10 signers and 10 transmitters with `f` = 3, so every report needs 4 oracle signatures ([`ConfigSet`, June 11, 2026](https://basescan.org/tx/0x7dff7ad073ae30912e0e055bfe3ba6677f41becc78ff4dde632959d5f6e2e8af)).
- **USDC (loan asset, scope note):** the `FiatTokenProxy` admin is the Circle EOA [`0x4fc7850364958d97B4d3f5A08f79db2493f8cA44`](https://basescan.org/address/0x4fc7850364958d97B4d3f5A08f79db2493f8cA44), with instant upgrade authority. This is the issuer trust every USDC vault accepts; it is recorded here and treated as an accepted dependency, not as part of the VVV score.

### Critical Permission Paths and Weakest Link

A material loss here is **USDC lenders taking bad debt** because the collateral is overvalued or cannot be sold.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Mint unlimited VVV via `Staking.setEmissionRate` → `Venice.mint` | Venice Safe [`0x2D8C…1524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) (4-of-6) → Staking [`0x321b…40Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) (owner) → VVV | 4 signatures; no timelock; no rate cap; event `EmissionRateUpdated` | All Morpho VVV collateral value (~$13.2M across 3 markets); this market's $6.25M debt |
| Upgrade Staking to arbitrary code (direct `mint`, `transferOwnership` of VVV) | Same Safe via UUPS `upgradeToAndCall` | 4 signatures; no timelock; event `Upgraded` | Same; also 33.7M VVV of staker principal held in Staking (out of scope) |
| Change the VVV/USD price used by Morpho | Chainlink Safe [`0xf0Db…5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b) (4-of-9): `proposeAggregator` + `confirmAggregator` on the proxy, or OCR config | Chainlink operational controls; no onchain delay | All $7.19M of USDC supply (borrowable against an inflated price) |
| Run a Safe-confirmed transaction later | 7 executors via `ConfirmedTransactionModule` on the Chainlink Safe | Only hashes the Safe confirmed (4-of-9); none pending at snapshot | Same as above |
| Report a wrong price | Chainlink OCR2 aggregator, 10 transmitters, `f` = 3 | 4 signatures per report; CEX-sourced median | Same |
| Set a market fee | Morpho Blue owner Safe [`0xcBa2…9AFa`](https://basescan.org/address/0xcBa28b38103307Ec8dA98377ffF9816C164f9AFa) (5-of-9) `setFee` | Capped at 25% of interest; fee 0 today | Lender yield only, not principal |
| Upgrade USDC (loan asset) | Circle EOA [`0x4fc7…cA44`](https://basescan.org/address/0x4fc7850364958d97B4d3f5A08f79db2493f8cA44) via `FiatTokenProxy` `upgradeTo` | None onchain; accepted issuer dependency (out of VVV score) | All USDC everywhere; not specific to this market |
| Change market LLTV, oracle or IRM | None (Morpho market parameters immutable) | — | — |
| Enable this market in Yearn OG USDC and set its cap | Yearn OG USDC curator Safe [`0x90D0…6B51`](https://basescan.org/address/0x90D0f26025571295D18a6c041E47450B81886B51) (2-of-3) `submitCap`; owner Safe [`0xFEaE…E36F`](https://basescan.org/address/0xFEaE2F855250c36A77b8C68dB07C4dD9711fE36F) (4-of-7) | 3-day `timelock` on cap increases; guardian 3-of-5 can `revokePendingCap` | Yearn OG USDC deposits up to the cap (vault TVL 2.02M USDC) |
| Withdraw co-lender liquidity | Re7 vault EOA owner/curator [`0xa58f…0f0f`](https://basescan.org/address/0xa58f41ddFD3E8e601349DbF5ac0213F614150f0f) and its allocators | No timelock on allocator changes | Not a loss path for Yearn: cannot touch Yearn's position, but can drain shared withdrawable USDC |

**Weakest credible path to material loss:** the **Venice 4-of-6 Safe**. Four signatures, with no timelock and no code-enforced cap, can make Staking mint any amount of VVV: either through `setEmissionRate` followed by any `stake`/`claim` call, or through a UUPS upgrade. The minted VVV could:

- be posted as Morpho collateral to borrow all withdrawable USDC ($942K now, more as suppliers add) at the CEX-anchored oracle price; or
- be sold on DEXes and CEXes, driving VVV below the main borrower's $13.13 bad-debt price.

Either way, USDC lenders would absorb bad debt. The mint shows up onchain immediately (`EmissionRateUpdated`, `Upgraded`, `Transfer` from `address(0)`), but a lender cannot exit inside the same block, and only about 13% of supply is withdrawable today.

The Chainlink feed Safe also has a 4-signature threshold. It is established oracle infrastructure that secures many feeds, with no specific incentive to target this market, so it ranks as the less likely path. It is the standard dependency of Chainlink-based Morpho markets. The market's parameters have no privileged path; the Morpho owner can only set a fee on interest (≤25%, currently 0).

### Programmability

- The VVV token and Morpho market are fully programmatic. Liquidations are permissionless and need offchain liquidator bots, which are standard for Morpho.
- Emissions are computed onchain, but the Safe sets the rate. It has changed it eight times since launch.
- Price data is offchain (Chainlink OCR, CEX-derived) and pushed onchain on a deviation or heartbeat trigger.

### External Dependencies

| Dependency | Criticality | Notes |
|------------|-------------|-------|
| **Chainlink VVV/USD (Base)** | Critical: sole price source | Single feed in Chainlink's "New Token" category, CEX-priced, 0.5% / 24h. `MorphoChainlinkOracleV2` has no staleness check, fallback or bounds. This matches established Morpho practice: the Base cbBTC/USDC market ([`0x9103c3b4…1836`](https://app.morpho.org/base/market/0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836/cbbtc-usdc)) uses the same one-feed `BASE_FEED_1` design with Chainlink BTC/USD [`0x64c911996D3c6aC71f9b455B1E8E7266BcbD848F`](https://basescan.org/address/0x64c911996D3c6aC71f9b455B1E8E7266BcbD848F) |
| **USDC price assumed $1** | Moderate | No quote feed. A USDC depeg would not be reflected, which is standard for USDC-loan Morpho markets |
| **Aerodrome / Uniswap liquidity** | Critical for liquidations | Largest tested VVV sales inside break-even before execution costs are ~$5.6M at snapshot spot and ~$0.37M at the $15.88 trigger, measured at oracle value. LP is concentrated in unverified managers and can be withdrawn |
| **Morpho Blue** | Critical, immutable | Blue-chip, immutable core |
| **CEX venues** | Indirect | Inform the oracle price and can refill DEX pools through arbitrage. Five venues showed ~$1.29M in bids within 10% of snapshot spot. Executable depth and refill at the liquidation trigger are unverified |
| **USDC (Circle)** | Loan asset; accepted issuer dependency | EOA proxy admin with instant upgrade; outside the VVV score |

## Operational Risk

- **Team:** Venice.ai is led by its publicly known founder Erik Voorhees (founder of ShapeShift). The third-party [whatisvenice.com](https://whatisvenice.com/) names him as founder and CEO and Jesse Proudman as co-founder and CTO. Venice says it is "owned exclusively by its team" ([launch post](https://venice.ai/blog/introducing-the-venice-token-vvv)). The Safe signers are not publicly attributed.
- **Legal:** the structured data on Venice's site names "Venice.ai", founded 2024, at a registered-agent address in Sheridan, Wyoming, US. **TODO:** confirm the legal entity and jurisdiction from terms of service.
- **Documentation:** the token page is JavaScript-rendered with few details. There is no technical documentation of staking, the emission controls or the multisig. Emission changes are announced offchain and verifiable onchain. Two Trust Security audit reports are published as PDFs, and a self-hosted [bug bounty](https://venice.ai/bug-bounty) covers the VVV and DIEM contracts.
- **Incident response:** no contract incident to evaluate.

## Monitoring

### Key Contracts to Monitor

| Contract | Address | What to Monitor |
|----------|---------|-----------------|
| VVV | [`0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf) | `totalSupply()`, `Transfer` from `address(0)`, `OwnershipTransferred` |
| sVVV Staking | [`0x321b7ff75154472B18EDb199033fF4D116F340Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) | `Upgraded`, `OwnershipTransferred`, `EmissionRateUpdated`, `TreasuryUpdated`, `CooldownDurationUpdated`, `VeniceEmissionsPercentage*Updated` |
| Venice Safe | [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | Owner/threshold changes, module/guard changes, large VVV outflows (20.6M VVV treasury) |
| Morpho Blue market | [`0x6b18063d…fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv) on [`0xBBBB…FFCb`](https://basescan.org/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) | `market(id)` totals, `position(id, user)` for the main borrower, `Liquidate` events with `badDebtAssets` |
| Chainlink VVV/USD | [`0xaABc55Ca55D70B034e4daA2551A224239890282F`](https://basescan.org/address/0xaABc55Ca55D70B034e4daA2551A224239890282F) | `latestRoundData` age, `AggregatorProposed`/`AggregatorConfirmed`, `phaseId` change; on the aggregator [`0xe18a8d430d611e79d978cf7396fDa01018b1102b`](https://basescan.org/address/0xe18a8d430d611e79d978cf7396fDa01018b1102b), `ConfigSet` (baseline: 10 signers, `f` = 3) |
| Chainlink Safe module | [`0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237`](https://basescan.org/address/0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237) | `Confirmed`, `Executed`, `ExecutorUpdated` (baseline: 7 executors, 0 pending) |
| Morpho Blue (fee) | [`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://basescan.org/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb) | `SetFee(id, newFee)` for this market id, emitted by Morpho Blue (baseline 0); also `SetOwner`. Only the owner Safe [`0xcBa28b38103307Ec8dA98377ffF9816C164f9AFa`](https://basescan.org/address/0xcBa28b38103307Ec8dA98377ffF9816C164f9AFa) can call `setFee` |
| Yearn OG USDC (Base) | [`0xef417a2512C5a41f69AE4e021648b69a7CdE5D03`](https://basescan.org/address/0xef417a2512C5a41f69AE4e021648b69a7CdE5D03) | `config(0x6b18…fee92)` cap, `SubmitCap`/`SetCap` events, `position(id, vault)` supply share |
| Re7 Venice USDC V2 market adapter | [`0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da`](https://basescan.org/address/0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da#code) | `expectedSupplyAssets(id)` for the supplied USDC. Filter Morpho Blue `Withdraw` events by this market ID and adapter as `onBehalf` |
| Main DEX pools | [`0xdeBA…1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626), [`0x0178…A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | WETH-side reserves, `liquidity()`, `stakedLiquidity()` |

### Critical Events & Thresholds

| Signal | Threshold | Why |
|--------|-----------|-----|
| `EmissionRateUpdated` increase or `Upgraded` on Staking | Any | Only path to unbacked VVV supply |
| VVV `totalSupply()` growth | > 2.5M VVV / 30 days (current rate is ~164K/30d) | Unannounced inflation |
| Main borrower health factor | < 1.15 (≈ VVV $18.26) | Liquidation of ~$6M position approaching |
| Spot VVV price vs Chainlink | Deviation > 3% for > 1h | Oracle lag during volatility |
| Oracle `updatedAt` age | > 2h during > 5% daily move, or > 24h at any time | Staleness (no onchain staleness check) |
| Modeled sell depth | Largest VVV tranche selling within 6.90% of oracle < 150k VVV at spot (250k passed at the snapshot), or < 22k VVV in a trigger-price replay (23k passed at the snapshot) | Liquidation capacity shrinking |
| Slipstream VVV/WETH in-range liquidity | Drop > 30% in 24h | LP managers withdrawing |
| Market `Liquidate` with `badDebtAssets > 0` | Any | Realized lender loss |
| Market utilization | > 95% | Lender exit blocked |
| Re7 adapter's `expectedSupplyAssets(id)` | Drop > 25% in 24h. Check matching Morpho Blue `Withdraw` events to confirm an exit | Re7 withdrawals shrink shared exit liquidity and raise Yearn's share of subsequent bad debt |

### Key View Functions

- `Morpho.market(0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92)` → total supply/borrow assets and shares
- `Morpho.position(id, 0xc99882e7eFB11e4258dFEe59954226e53Fef4e68)` → collateral and borrow shares of the main borrower
- [Re7 adapter](https://basescan.org/address/0x5D8D71bCA1711B1265ED477f5a108bBf9d6A20da#readContract) `expectedSupplyAssets(id)` → 7,190,847.431937 USDC at the snapshot. `Morpho.position(id, adapter)` returns the corresponding market supply shares.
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
                   │    0xaABc…282F (4-of-9     │  │ ~$0.37M within 6.9% at trigger│
                   │    Chainlink Safe owner)   │  └───────────────────────────────┘
                   └────────────────────────────┘
```

Full addresses for the diagram are in [Contract Addresses](#contract-addresses); the market ID is [`0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv).

## Appendix: Liquidation Sale Replay <span id="liquidation-sale-replay"></span>

Replayed December 15, 2026 on a local Anvil fork of [Base block 70,371,841](https://basescan.org/block/70371841).
The block hash is `0xe42aeb06be6379256ffe027fdb73a22de725e922d03ed71352b36737d3105b36`.

### Inputs and execution

- **Prices.** Oracle reference $22.5453 at snapshot spot and $15.8774 at the main borrower's trigger. ETH was held at $1,462.4152 and USDC was valued at $1. The Morpho market LLTV is 77%.
- **Fork setup.** A local swap helper was funded with 20M VVV from the Venice treasury's fork balance. The helper called the listed pools directly. Each tested tranche started from a fresh snapshot of either the spot state or the repriced state.
- **Trigger repricing.** Sell VVV into each concentrated pool with 5M VVV as the input limit and `sqrtPriceLimitX96 = floor(sqrt(rawPrice × 2^192))`. VVV is token1 in these pools. Use `rawPrice = ETH_USD / 15.8774` for WETH pairs or `10^12 / 15.8774` for USDC pairs. The vAMM was repriced with up to six iterations. While its reserve-ratio price exceeded `15.8774 × 1.0005`, sell `max(1 VVV, reserveVVV × (sqrt(currentPrice / 15.8774) − 1) / 0.997)` using the pool's actual `getAmountOut`. LP positions stayed fixed.
- **Routing.** Split each tranche in raw token units into 80 chunks, with any remainder in the final chunk. Use `eth_call` to quote each chunk against the pools in the order below and reject reverted or partial fills. Execute the best quote by USDC-equivalent output, favoring the first pool on ties. The next chunk sees the updated pool state.
- **Settlement assumption.** Count USDC received and value WETH received at the ETH reference less 0.5%. The swaps ran in sequential fork transactions. Actual WETH-to-USDC conversion, Morpho seizure and repayment in the same transaction, transaction gas, financing costs, LP withdrawals and offchain liquidity refill are outside the replay.
- **Break-even.** With a liquidation incentive factor of `1 / 0.931`, repaying USDC to seize a tranche costs `VVV sold × oracle price × 0.931`, before rounding and execution costs. A sale clears modeled break-even when proceeds meet that repayment, equivalent to a maximum 6.90% sale discount. [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

### Pools and route allocations

The 1-VVV quotes are USDC equivalents gross of the WETH valuation haircut. They reflect pool fees and the trade's price impact. Repricing and tranche columns count executed pool swaps.

| Pool | Shape | Quote asset | Spot quote | Trigger quote | Reprice swaps | 23,000 VVV at trigger | Full seizure at trigger |
|------|-------|-------------|-----------:|--------------:|--------------:|---------------------:|------------------------:|
| [`0xdeBA…1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626) | Concentrated | WETH | 22.503 | 15.820 | 1 | 29 | 3 |
| [`0x0178…A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | vAMM | WETH | 22.501 | 15.830 | 1 | 37 | 72 |
| [`0x1D2b…bB69`](https://basescan.org/address/0x1D2bdB7117a5A7D7fE4c1d95681a92e4Df13bB69) | Concentrated | WETH | 22.502 | 15.718 | 1 | 6 | 2 |
| [`0x67A1…6530`](https://basescan.org/address/0x67A11022B7B6ed66f81233F6C8Ed6e48F7826530) | Concentrated | USDC | 22.508 | 15.828 | 1 | 2 | 1 |
| [`0xc5De…533A`](https://basescan.org/address/0xc5De7F0514E7531dea5d71A30597c4cf131f533A) | Concentrated | USDC | 22.530 | 15.635 | 1 | 0 | 0 |
| [`0x7eC6…Bc6c`](https://basescan.org/address/0x7eC6C9D993D9832Aa654593f2Dbc21303650Bc6c) | Concentrated | WETH | 22.493 | 15.819 | 1 | 4 | 1 |
| [`0x9f11…3ffE`](https://basescan.org/address/0x9f11C9E86Ef74dD8Bc6b3eEfA9Ff20a96B7f3ffE) | Concentrated | WETH | 22.520 | 15.709 | 1 | 0 | 0 |
| [`0xA135…9fbE`](https://basescan.org/address/0xA135B59Fe221C0c8D441294f97f96Fbc37Bc9fbE) | Concentrated | WETH | 22.498 | 15.819 | 1 | 2 | 1 |
| [`0x8eaF…A0D9`](https://basescan.org/address/0x8eaF39189c73819D3949cAB2b1a7AFCE8e3bA0D9) | Concentrated | WETH | 22.521 | 15.817 | 1 | 0 | 0 |
| [`0x46D3…d7dd`](https://basescan.org/address/0x46D398A5b33709877f50c8918A7eE96F1Be1d7dd) | Concentrated | WETH | 22.501 | 15.711 | 1 | 0 | 0 |
| [`0xF85f…9191`](https://basescan.org/address/0xF85fA96193f411AE7bAA892Dd4AbB7dAceDF9191) | Concentrated | USDC | 22.451 | 15.635 | 1 | 0 | 0 |

### Trigger results

| VVV sold | Oracle value | USDC-equivalent proceeds | Sale discount | Modeled repayment | Surplus before costs |
|---------:|-------------:|-------------------------:|--------------:|------------------:|---------------------:|
| 2,000 | $31,754.80 | $31,307.53 | 1.4085% | $29,563.72 | 1,743.81 USDC |
| 10,000 | $158,774.00 | $153,173.54 | 3.5273% | $147,818.59 | 5,354.94 USDC |
| 20,000 | $317,548.00 | $298,144.46 | 6.1104% | $295,637.19 | 2,507.28 USDC |
| 22,000 | $349,302.80 | $326,178.24 | 6.6202% | $325,200.91 | 977.34 USDC |
| 23,000 | $365,180.20 | $340,076.77 | 6.8743% | $339,982.77 | 94.00 USDC |
| 25,000 | $396,935.00 | $367,640.29 | 7.3802% | $369,546.49 | -1,906.19 USDC |
| 50,000 | $793,870.00 | $684,209.89 | 13.8134% | $739,092.97 | -54,883.08 USDC |
| 100,000 | $1,587,740.00 | $1,146,894.07 | 27.7656% | $1,478,185.94 | -331,291.87 USDC |
| 200,000 | $3,175,480.00 | $1,676,169.36 | 47.2152% | $2,956,371.88 | -1,280,202.52 USDC |
| 250,000 | $3,969,350.00 | $1,836,937.04 | 53.7220% | $3,695,464.85 | -1,858,527.81 USDC |
| 300,000 | $4,763,220.00 | $1,965,154.54 | 58.7431% | $4,434,557.82 | -2,469,403.28 USDC |
| 386,159 | $6,131,200.91 | $2,131,022.58 | 65.2430% | $5,708,148.04 | -3,577,125.46 USDC |

### Snapshot spot results

| VVV sold | Oracle value | USDC-equivalent proceeds | Sale discount | Modeled repayment | Surplus before costs |
|---------:|-------------:|-------------------------:|--------------:|------------------:|---------------------:|
| 25,000 | $563,632.50 | $559,628.89 | 0.7103% | $524,741.86 | 34,887.04 USDC |
| 50,000 | $1,127,265.00 | $1,118,314.98 | 0.7940% | $1,049,483.72 | 68,831.27 USDC |
| 100,000 | $2,254,530.00 | $2,233,398.07 | 0.9373% | $2,098,967.43 | 134,430.64 USDC |
| 200,000 | $4,509,060.00 | $4,442,406.49 | 1.4782% | $4,197,934.86 | 244,471.63 USDC |
| 250,000 | $5,636,325.00 | $5,442,645.40 | 3.4363% | $5,247,418.58 | 195,226.83 USDC |
| 300,000 | $6,763,590.00 | $6,240,495.27 | 7.7340% | $6,296,902.29 | -56,407.02 USDC |
| 386,159 | $8,706,070.50 | $7,156,551.05 | 17.7981% | $8,105,351.64 | -948,800.59 USDC |

The 23,000 VVV trigger run passes before costs with about $94 of modeled headroom. The 25,000 VVV run loses money before costs. The full-seizure run uses a whole-token approximation of the borrower's ~386,160 VVV seizure to compare with the original simulation.

---

## Risk Summary

### Key Strengths

- **Immutable, minimal collateral contract.** VVV has no pause, blacklist, fee or upgrade path. The Morpho market and its oracle are also immutable.
- **Standard oracle design.** The market uses one Chainlink VVV/USD feed (OCR2, 10 transmitters, 0.5% deviation) in the same configuration as established Base Morpho markets. The oracle matched DEX spot at the snapshot.
- **Large cushion today.** Aggregate LTV is 54.1% against a 77% LLTV. VVV must fall 29.6% before the main position is liquidatable and 41.8% before bad debt is possible. There are two small liquidations so far and no bad debt.
- **Inflation has only been cut.** Emissions went from 14M/yr to 2M/yr in eight onchain-verified steps. VVV is listed on major CEXes (Coinbase, Kraken, Bybit, OKX) with ~$20.8M of daily volume.

### Key Risks

- **Uncapped mint behind a 4-of-6 Safe with no timelock.** The Venice Safe can raise emissions without limit or upgrade the Staking minter. Nothing onchain limits VVV supply.
- **One borrower accounts for 91% of the market.** Partial liquidations can restore health near the trigger. At $15.88 the largest tested sale within the pre-cost break-even discount was 23k VVV (~$0.37M at the oracle), with $94 of modeled headroom. The executable depth of partial liquidations further below the trigger and the pace of any pool refill remain unverified.
- **High volatility.** VVV has fallen 20% in a day, 41% in a week and 52% peak to trough within the past year. The 17.3% gap between the liquidation and bad-debt prices can be crossed within days.
- **Concentrated, mercenary LP.** In the largest pool, five unverified contracts hold ~95.5% of in-range liquidity, staked for AERO emissions and withdrawable at any time.
- **Young feed and young market.** The Chainlink feed is in the "New Token" category (~8 months on the current aggregator), and the market is 45 days old. The audited commits cannot be matched to deployed code (private repositories), and the self-hosted bug bounty states no maximum Critical payout.

### Critical Risks

- No critical gate is triggered.
- **Delayed partial liquidation can leave bad debt.** The amount needed to restore health grows quickly when VVV gaps below $15.88. With the snapshot position held fixed, the bad-debt price ($13.13) is 17.3% below the trigger, a move VVV has made within 3 days before. A fast crash can leave bad debt that all suppliers share.
- The issuer-controlled, uncapped mint without a timelock remains the dominant governance tail risk to lenders.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [ ] **Unverified contract source**: not triggered. VVV, the `StakingV2` implementation, the Morpho oracle and the Chainlink contracts are source-verified.
- [ ] **No audit**: not triggered. Trust Security audited `Venice.sol` and `Staking.sol` (January 2025) and `StakingV2.sol` and `Diem.sol` (April 2025). The match between the audited commits and the deployed code is a `TODO`.
- [ ] **Unverifiable reserves**: not applicable. VVV is an unbacked utility token. Supply, mint authority and lending-market collateral are fully onchain.
- [ ] **Total centralization**: not triggered. The VVV minting path is controlled by a 4-of-6 Safe, not an EOA. The Circle EOA that administers the USDC proxy is the loan asset's issuer trust. Every USDC-denominated Yearn vault accepts it, so it is recorded as an accepted dependency outside this score (see [Governance](#governance)).

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

- **Audits: 2.5.** Two audits by a reputable firm (Trust Security, January and April 2025), covering the token, both staking versions and DIEM, with all High and Medium findings fixed. That is audit column 2. A live self-hosted [bug bounty](https://venice.ai/bug-bounty) covers the VVV and DIEM contracts, with High from $2,500 and Critical case-by-case (bounty column 3). Not lower: both audits are by one firm, the audited commits cannot be matched to deployed code, and the bounty's coverage of Staking is unconfirmed.
- **Historical: 4.5.** The assessed lending market has operated for ~45 days (time row 5). It has $7.19M in supplied USDC (lending scale row 4) and $11.54M in posted VVV collateral at the snapshot. The market has cleared two small liquidations totaling $589. VVV's ~22.5 months of operation with no known contract incident and the current oracle aggregator's ~8 months provide component history. The short market record and lack of liquidation at size limit how much that history can improve the score.

**Score: 3.5/5** = (2.5 + 4.5) / 2

#### Category 2: Centralization & Control Risks (Weight: 30%)

- **Governance: 4.5.** A 4-of-6 Safe with anonymous signers and **no timelock** holds UUPS upgrade and unbounded emission control over the only VVV minter. This is an "unlimited admin power" over supply (timelock column 5, threshold column 4). It does not trigger the gate because more than 3 signers are required.
- **Programmability: 2.0.** The token, emissions accounting and Morpho liquidations run onchain. The emission rate is admin-set, and the price comes from an offchain-sourced Chainlink feed.
- **External Dependencies: 3.0.** Critical reliance on a single "New Token"-category Chainlink feed and on DEX liquidity concentrated in unverified LP managers. Morpho Blue is blue-chip and immutable.

**Score: 3.17/5** = (4.5 + 2.0 + 3.0) / 3

#### Category 3: Funds Management (Weight: 30%)

- **Collateralization: 4.5.** Loans are over-collateralized onchain (54.1% aggregate LTV), but the collateral is a volatile, unbacked token with uncapped issuer mint. 91% of the collateral sits in one position. A modest partial liquidation can restore health just below the trigger. A sustained decline can require more profitable tranches after earlier sales have depleted the pools. The fork results cover standalone sales at the trigger.
- **Provability: 2.0.** Supply, positions and mint authority are verifiable onchain in real time. The price is CEX-derived through Chainlink, with no independent onchain reference in the oracle.

**Score: 3.25/5** = (4.5 + 2.0) / 2

#### Category 4: Liquidity Risk (Weight: 15%)

Exit is market-based only.

- **At today's price:** about $15.6M of DEX TVL clears ~250k VVV (~$5.6M) within 3.4%, which is rows 2–3.
- **At the liquidation trigger:** the largest tested sale within break-even was ~$0.37M at oracle value before gas and financing. Selling a 100,000 VVV tranche costs 27.77% relative to the oracle. That fits row 4 (under $1M of depth and more than 10% impact for a large holder). Profitable exchange depth and refill at $15.88 remain unverified, so the score uses the modeled DEX liquidity.
- LP is concentrated in unverified managers and can be removed.

**Score: 4.0/5**

#### Category 5: Operational Risk (Weight: 5%)

A publicly known founder and an established company with a stated revenue model. Technical documentation of controls is thin, the audited repositories are private, the bug bounty is small and self-hosted, the signers are unattributed, and the legal structure is only partly disclosed.

**Score: 2.5/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.50 | 20% | 0.700 |
| Centralization & Control | 3.17 | 30% | 0.950 |
| Funds Management | 3.25 | 30% | 0.975 |
| Liquidity Risk | 4.00 | 15% | 0.600 |
| Operational Risk | 2.50 | 5% | 0.125 |
| **Final Score** | | | **3.35/5.0** |

No optional modifiers apply: the market is new, and the token is under 2 years old.

### Risk Tier

**Final Risk Tier: Medium Risk.** The rating covers VVV as collateral in this market. Yearn OG USDC's recommended cap is 0 USDC pending validation of profitable partial liquidations.

**Yearn OG USDC cap: defer.** The evidence does not support a specific cap for this market today.

- A partial liquidation can restore health near $15.88. The fork measures the sale leg of individual tranches at the trigger. It has yet to establish how much can be repaid after costs during a further price gap or after earlier liquidations consume liquidity.
- Profitable exchange depth and arbitrage refill at $15.88 are unverified. The cap analysis gives the spot order-book snapshot zero credit.
- Every USDC Yearn supplies can be borrowed against VVV, which would enlarge the position that must be liquidated.
- Yearn's share of any bad debt would be at least `X / (7.19M + X)`. It would approach `X / totalBorrow` if Re7 withdraws first.

Revisit the cap after an end-to-end stress replay tests the largest borrower's partial liquidations after execution costs. Include a small move through the trigger and a larger price gap. Carry each repayment forward into the next health-factor check, carry forward the pool impact of earlier trades, and measure residual bad debt with stressed LP liquidity. Re-run the analysis if borrower concentration, the trigger price or executable depth changes materially.

If Yearn allocates before then, size the cap as a loss budget rather than for yield, and monitor the borrower's health factor, Re7's supply and the Venice Safe's Staking admin events in real time.

---

## Reassessment Triggers

- **Time-based:** reassess in 3 months; the market and oracle are young.
- **Governance-based:** any `Upgraded`, `OwnershipTransferred` or emission-rate *increase* on Staking; any change to the Venice Safe threshold or owners; any VVV `owner()` change. Introducing a timelock would improve Governance.
- **Market-based:** main-borrower HF < 1.15, any bad debt, market collateral > 600k VVV, a single borrower > 95% of debt, or Yearn OG USDC becoming the majority supplier.
- **Integration-based:** when a Yearn OG USDC cap for this market is submitted or raised, re-run the partial-liquidation stress replay against the largest position and include the proposed supply cap in the exposure analysis. Add `venice-vvv` to `reports/reassessment.json` only once there is documented Yearn approval or an accepted cap (a `SetCap` above 0 on Yearn OG USDC).
- **Liquidity-based:** the largest tranche that sells within 6.90% of the oracle at spot falls below 150k VVV (baseline ~250k), or Slipstream in-range liquidity falls more than 30%. A drop below $1M in exchange bids within 10% of spot is a separate market deterioration signal and triggers a new liquidation-depth check.
- **Oracle-based:** a Chainlink aggregator change (`phaseId` > 2), a change of feed category, or heartbeat/deviation parameter changes.
- **Audit-based:** a new Staking implementation (`Upgraded`) without a published audit; evidence that deployed code differs from the audited fix commits; or changes to the bug bounty's scope, tiers or status.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 14, 2026](https://github.com/yearn/risk-score/pull/636) | 3.35 | Initial assessment of VVV as Morpho USDC/VVV (77% LLTV) collateral on Base. The Historical score uses the assessed lending market's age and scale. The cap is deferred pending validation of profitable partial liquidations through a price decline. |
