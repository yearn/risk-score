# Protocol Risk Assessment: Venice — VVV (Morpho collateral)

- **Assessment Date:** December 14, 2026
- **Token:** VVV (Venice Token)
- **Chain:** Base
- **Token Address:** [`0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf)
- **Final Score: 3.15/5.0**

## Overview + Links

**VVV** is the utility token of [Venice.ai](https://venice.ai/), a privacy-focused AI inference platform. Holders stake VVV for emissions-based yield and Venice Pro access. Staked VVV (sVVV) can be locked to mint **DIEM**, a token worth $1 of daily Venice API credit ([DIEM page](https://cdn.venice.ai/lp/diem)). VVV is not backed by reserves and cannot be redeemed. Its value is set by the market. Venice says it buys back and burns VVV each month from revenue ([VVV page](https://venice.ai/lp/vvv)).

**Key metrics (Base block [70,371,841](https://basescan.org/block/70371841), December 14, 2026 16:12:23 UTC):**

| Metric | Value |
|--------|-------|
| VVV total supply (onchain) | **115,372,924.71 VVV** (`totalSupply()`; 100M genesis + 15.37M staking emissions) |
| VVV oracle price | **$22.5453** (Chainlink VVV/USD `latestRoundData`, updated 949 s before snapshot) |
| Market cap / FDV ([CoinGecko](https://www.coingecko.com/en/coins/venice-token)) | ~$1.12B circulating / ~$1.84B FDV; 24h volume ~$20.8M |
| Current emission rate | **2,000,000 VVV / year** (`emissionRatePerSecond` = 63419583967529173), down from 14M/year at launch |
| Morpho USDC/VVV market collateral | **511,935.90 VVV** (~$11.54M) |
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

## Audits and Due Diligence Disclosures

- **Trust Security, "Venice.ai Staking" ([PDF](https://d2xsxph8kpxj0f.cloudfront.net/310519663342786996/GuA8nKEGypgt3m3gzCq6aL/audit-pdfs/31ead346-421e-8106-aa36-f1e90bfe0be2-dff09b014030.pdf), signed January 21, 2025):** scope `Staking.sol`, `Venice.sol`, `Oracle.sol` and the deploy script, at commit `dbe5714f4b1ff77b5e0db6e93e8e56f7b506cd51` of `shafu0x/venice`. 2 High and 4 Medium findings, all fixed in the mitigation review. Centralization finding TRST-CR-1, "Staking owner is trusted", names the same weakest link this report does: the owner has absolute control over the implementation.
- **Trust Security, "Venice Staking Upgrade" ([PDF](https://d2xsxph8kpxj0f.cloudfront.net/310519663342786996/GuA8nKEGypgt3m3gzCq6aL/audit-pdfs/31ead346-421e-8186-a6cd-c886a459af9b-bbde94488e01.pdf), signed April 30, 2025):** scope `StakingV2.sol`, `Diem.sol` and the V2 migration script, at commit `a296db8b6d1e201117de72eb5e36c8accf340fe5` of `veniceai/token`, fix review at `3cd3d6655c36dd20bfeacabcc24be608e664be5d`. 4 High findings, all fixed; 0 Medium.
- **Deployed code vs audited code:** both repositories are private (GitHub returns 404), so the fixed commits cannot be matched to the verified Basescan sources. **TODO:** obtain the repositories or a Venice statement mapping commits to deployments. `StakingV2` went live on August 20, 2025, after the April audit.
- Venice's [fact sheet](https://assets.basehub.com/eb97382a728a10de/7cf0146d64ca7572abae0ac91d1993eb/venice-fact-sheet-%2810%29.pdf) (§4 "Security") names Trust Security as auditor. Some aggregators still show no audit on file ([CertiK Skynet](https://skynet.certik.com/projects/venice-ai)).
- **Contract complexity:** low for the collateral itself. VVV is 20 lines of Solidity on top of solmate `ERC20` and `Owned`. It has no hooks, blacklist, pause, fee-on-transfer, rebasing or upgradeability. The complexity, and all VVV supply risk, sits in the upgradeable `StakingV2` (emission accounting, DIEM mint curve).
- **Source verification:** the VVV token, `StakingV2` implementation, Morpho oracle, Chainlink proxy and aggregator, and Aerodrome gauge are all verified on Basescan.

### Bug Bounty

- **Self-hosted program, live:** [venice.ai/bug-bounty](https://venice.ai/bug-bounty), also tracked by [bugbounty.fyi](https://bugbounty.fyi/programs/venice).

## Historical Track Record

- **VVV in production:** since January 27, 2025, ~22.5 months. The token contract has never changed. The staking proxy has been upgraded **once** ([V1 → V2, August 20, 2025](https://basescan.org/tx/0x247f927eebcec64c48ded89759f0676db3ee310e22e0cbc6fe5e0392ccca9abc)), and ownership has not changed since deployment ([transfer to Safe, January 23, 2025](https://basescan.org/tx/0x88b8fa595a1764e0eea85042d6e104ede9305c39ae1b6f8027c675b19bed5725)).
- **Emission history (verified from `EmissionRateUpdated` events):** 14M/yr at launch, then 10M (Aug 20, 2025), 8M (Oct 23, 2025), 6M (Feb 11, 2026), 5M (May 1, 2026), 4M (Jun 1, 2026), 3M (Jul 1, 2026), 2.5M (Sep 1, 2026) and 2M/yr ([Oct 1, 2026](https://basescan.org/tx/0xe7297702f9dfd683c9c645e3abb49888addd3e47e2d1fdebf89c6349008a2799)). Every change so far has *reduced* inflation. Each was a single Safe transaction with no delay.
- **Price history ([CoinGecko](https://www.coingecko.com/en/coins/venice-token), daily closes, Dec 15, 2025 – Dec 14, 2026):** all-time low $0.92 (Dec 1, 2025), all-time high $34.53 (Sep 21, 2026), now $22.55, about 35% below the ATH.
- **VVV liquidations in this market:** two so far: [$188.60 repaid / 9.83 VVV seized](https://basescan.org/tx/0xebf6709b905018630623834dc2b557c2a18b7d6a431870fafe2022f7cf35af18) and [$400.43 repaid / 19.33 VVV seized](https://basescan.org/tx/0xe39f8b529096bf4a336d2b7e524ab4c75eed88394ca0a10145427d3fa31429fb). Both left zero bad debt. Liquidation at size has **not** been tested.
- **Chainlink feed:** [Low Risk Market Tier](https://data.chain.link/feeds/base/base/vvv-usd)

## Funds Management

VVV does not delegate funds. It is a plain ERC-20 with no reserves. This section covers (a) who can change VVV supply, which drives price risk to lenders, and (b) how the Morpho market protects lenders.

### Accessibility

- VVV is freely transferable. There is no mint/redeem path against collateral, so exit is market-only (see [Liquidity Risk](#liquidity-risk)).
- Staking: anyone can `stake`. Unstaking has a **7-day cooldown**, which the Safe can change at will. Staked VVV is not the Morpho collateral. This matters only because stakers cannot quickly add sell-side liquidity in a crash.
- Morpho: anyone can supply VVV collateral and borrow USDC up to 77% LTV. Liquidation is permissionless. While a position is below health factor 1, a liquidator can repay any portion of its debt up to the full balance, subject to available collateral. [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

### Token Mint Authority

**Mint mechanism:** Ownable. `Venice.mint(address,uint256)` is `onlyOwner`. The owner is the sVVV `Staking` UUPS proxy, which mints only inside `_updateGlobalReward()` at `emissionRatePerSecond`. The Venice 4-of-6 Safe owns Staking and can call `setEmissionRate` (no upper bound) or `upgradeToAndCall` (UUPS `_authorizeUpgrade` is `onlyOwner`), with no timelock.

**Mint requires backing:** No. Emissions are unbacked inflation by design.

**Per-address mint authority** (verified onchain at block 70,371,841, from token contract [`0xacfE…21bf`](https://basescan.org/address/0xacfE6019Ed1A7Dc6f7B508C02d1b04ec88cC21bf)):

| Address | Can Mint | Can Burn | Role / Mechanism | Notes |
|---------|:--------:|:--------:|------------------|-------|
| [`0x321b7ff75154472B18EDb199033fF4D116F340Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) | ✓ | — | `Owned.owner` | sVVV Staking UUPS proxy. Mints emissions to itself (stakers) and, when the Venice share is non-zero, to `treasury`. `veniceEmissionsPercentage` = 0; `veniceEmissionsPercentageWhenLocked` = 20% of the locked-stake portion |
| [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | indirect | — | Owner of Staking | 4-of-6 Safe. Can set any emission rate, upgrade Staking to code that calls `venice.mint` arbitrarily, or have Staking `transferOwnership` of VVV. **No timelock** |

The token has no burn function: solmate's `transfer` accepts `address(0)`, so Venice burns by transferring there without reducing `totalSupply()`. At the snapshot [`address(0)`](https://basescan.org/address/0x0000000000000000000000000000000000000000) held **34,023,330.59 VVV**, including the [32,509,739.37 VVV airdrop burn](https://basescan.org/tx/0xf5a19b79b13274faf19c46b404a36699990cad18e907aece0ab26671ff4a37af) (block 27,484,391).

**Rate limits / supply caps:** none in code. Emissions are linear in time at an owner-set rate, which is currently 2M VVV/yr (~1.7% of supply). Nothing caps the rate the Safe can set, and an upgrade bypasses it entirely.

**Backing check at mint time:** none.

### Collateralization

Morpho requires VVV collateral against USDC debt at the market's 77% LLTV. VVV is a volatile utility token with no reserve redemption. Lender recovery depends on the value of seized VVV and executable sell liquidity when a position becomes unhealthy. The Venice Safe's uncapped mint authority can impair both the price and the depth available to liquidators. Morpho charges realized bad debt against market supply, so lenders share losses pro rata.

The Base [USDC/VVV 62.5% LLTV market](https://app.morpho.org/base/market/0x7d3f751bf7006ac705a32784935410ccd661f1c92a96b67df51107fc4ca56755) and [WETH/VVV 62.5% LLTV market](https://app.morpho.org/base/market/0xa84351c9d5be1d05f6b2d93df58ff8764ba54b70daa6c41529278ac4d1bc3c5b) use the same collateral. Liquidations across those markets may compete for the same VVV sell liquidity.

### Provability

- VVV supply, mint authority, emission rate, and Morpho collateral and debt are all readable onchain in real time.
- The **price is offchain**: Chainlink's OCR network aggregates CEX prices (`attributeType: cex_price`). The feed is updated about every 25 minutes on average. Its trigger is a 0.5% deviation or a 24h heartbeat ([Chainlink directory](https://data.chain.link/feeds/base/base/vvv-usd)).

## Liquidity Risk <span id="liquidity-risk"></span>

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

## Centralization & Control Risks

### Governance <span id="governance"></span>

- **VVV token:** not upgradeable. Its only privileged power is uncapped `mint`, held by the Staking proxy.
- **Staking (UUPS):** upgradeable by its owner, the **Venice 4-of-6 Safe** [`0x2D8C…1524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524), with **no timelock**. The Safe has no modules or guard. Its signers are not publicly attributed. The Safe also controls `setEmissionRate` (unbounded), `setTreasury`, `setCooldownDuration` (unbounded, which could block unstaking), the DIEM mint curve and the emission split. The Safe is also the treasury, holding 20.6M VVV (~$465M). A third-party summary ([Blockworks token transparency](https://blockworks.com/token-transparency/filing/venice-token)) describes the same structure.
- **Venice's own statement:** the launch post says "No governance". VVV gives holders no vote.
- **Morpho market and oracle:** the market's parameters (loan, collateral, oracle, IRM, LLTV) and the `MorphoChainlinkOracleV2` are immutable. 
- **Chainlink VVV/USD:** the proxy owner, a Chainlink 4-of-9 Safe [`0xf0Db…5B1b`](https://basescan.org/address/0xf0Db7318A51a21C413CaDd4AbDC1E8a500fE5B1b), can propose and confirm a new aggregator. The aggregator's owner (the same Safe) manages the OCR config and transmitters. This is Chainlink's standard trust model with no onchain delay.
  - **Module:** the Safe has one enabled module, `ConfirmedTransactionModule` [`0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237`](https://basescan.org/address/0xf3c72D97A5Dcf0449e89BBCE1A0581d8d15c0237) (`manager()` = the Safe). It lets 7 allowlisted executors run transactions only after the Safe itself has confirmed their hash through a Safe transaction. It defers execution but does not lower the 4-signature threshold. A scan of all the module's logs, from genesis to the latest block on December 14, 2026, found 9 events, all `ExecutorUpdated` (blocks 1,452,219 to 11,396,473). It found **no** `Confirmed`, `Executed` or `Revoked` events, so no pre-approved transaction is pending.
  - **OCR quorum:** 10 signers and 10 transmitters with `f` = 3, so every report needs 4 oracle signatures ([`ConfigSet`, June 11, 2026](https://basescan.org/tx/0x7dff7ad073ae30912e0e055bfe3ba6677f41becc78ff4dde632959d5f6e2e8af)).
- **USDC (loan asset, scope note):** the `FiatTokenProxy` admin is the Circle EOA [`0x4fc7850364958d97B4d3f5A08f79db2493f8cA44`](https://basescan.org/address/0x4fc7850364958d97B4d3f5A08f79db2493f8cA44), with instant upgrade authority. This is the issuer trust every USDC vault accepts; it is recorded here and treated as an accepted dependency, not as part of the VVV score.

### Critical Permission Paths and Weakest Link

A material loss here is **USDC lenders taking bad debt** because the collateral is overvalued or cannot be sold.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Mint unlimited VVV via `Staking.setEmissionRate` → `Venice.mint` | Venice Safe [`0x2D8C…1524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) (4-of-6) → Staking [`0x321b…40Ff`](https://basescan.org/address/0x321b7ff75154472B18EDb199033fF4D116F340Ff) (owner) → VVV | 4 signatures; no timelock; no rate cap; event `EmissionRateUpdated` | VVV collateral across the three Base Morpho markets and lender assets exposed to bad debt if VVV depreciates |
| Upgrade Staking to arbitrary code (direct `mint`, `transferOwnership` of VVV) | Same Safe via UUPS `upgradeToAndCall` | 4 signatures; no timelock; event `Upgraded` | Same; also 33.7M VVV of staker principal held in Staking (out of scope) |
| Run a Safe-confirmed transaction later | 7 executors via `ConfirmedTransactionModule` on the Chainlink Safe | Only hashes the Safe confirmed (4-of-9); none pending at snapshot | Same as above |

**Weakest credible path to material loss:** the **Venice 4-of-6 Safe**. With four signatures and no timelock, the Safe can raise the emission rate without a code-enforced limit or upgrade the Staking proxy to mint directly. Unbacked VVV can be posted as collateral against available USDC while the oracle still reflects earlier prices, or sold into thin pools and drive down the value of existing collateral. Either route can leave lenders with bad debt. Monitor Staking updates and mint events.

### Programmability

- The VVV token and Morpho market are fully programmatic. Liquidations are permissionless and need offchain liquidator bots, which are standard for Morpho.
- Emissions are computed onchain, but the Safe sets the rate. It has changed it eight times since launch.
- Price data is offchain (Chainlink OCR, CEX-derived) and pushed onchain on a deviation or heartbeat trigger.

### External Dependencies

| Dependency | Criticality | Notes |
|------------|-------------|-------|
| **Chainlink VVV/USD (Base)** | Critical: sole price source | Single feed in Chainlink's "New Token" category, CEX-priced, 0.5% / 24h. `MorphoChainlinkOracleV2` has no staleness check, fallback or bounds. This matches established Morpho practice: the Base cbBTC/USDC market ([`0x9103c3b4…1836`](https://app.morpho.org/base/market/0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836/cbbtc-usdc)) uses the same one-feed `BASE_FEED_1` design with Chainlink BTC/USD [`0x64c911996D3c6aC71f9b455B1E8E7266BcbD848F`](https://basescan.org/address/0x64c911996D3c6aC71f9b455B1E8E7266BcbD848F) |
| **USDC price assumed $1** | Moderate | No quote feed. A USDC depeg would not be reflected, which is standard for USDC-loan Morpho markets |
| **Aerodrome / Uniswap liquidity** | Critical for liquidations | Largest tested VVV sales inside break-even before execution costs are ~$5.6M at snapshot spot and ~$0.37M in the $15.88 drawdown scenario, measured at oracle value. LP is concentrated in unverified managers and can be withdrawn |
| **Morpho Blue** | Critical, immutable | Blue-chip, immutable core |
| **CEX venues** | Indirect | Inform the oracle price and can refill DEX pools through arbitrage. Five venues showed ~$1.29M in bids within 10% of snapshot spot. Executable depth and refill during a comparable drawdown are unverified |
| **USDC (Circle)** | Loan asset; accepted issuer dependency | EOA proxy admin with instant upgrade; outside the VVV score |

## Operational Risk

- **Team:** Venice.ai is led by its publicly known founder Erik Voorhees (founder of ShapeShift). The third-party [whatisvenice.com](https://whatisvenice.com/) names him as founder and CEO and Jesse Proudman as co-founder and CTO. Venice says it is "owned exclusively by its team" ([launch post](https://venice.ai/blog/introducing-the-venice-token-vvv)). The Safe signers are not publicly attributed.
- **Legal:** the structured data on Venice's site names "Venice.ai", founded 2024, at a registered-agent address in Sheridan, Wyoming, US.
- **Documentation:** the token page is JavaScript-rendered with few details. There is no technical documentation of staking, the emission controls or the multisig. Emission changes are announced offchain and verifiable onchain. Two Trust Security audit reports are published as PDFs, and a self-hosted [bug bounty](https://venice.ai/bug-bounty) covers the VVV and DIEM contracts.
- **Incident response:** no contract incident to evaluate.

## Monitoring

This section covers VVV itself: supply, control, price feed and sell liquidity. Monitoring of the Morpho market is out of scope.

### Key Contracts to Monitor

| Contract | Address | What to Monitor |
|----------|---------|-----------------|
| Venice Safe | [`0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524`](https://basescan.org/address/0x2D8CB8DC596daD0e1E34E2042E7ae6Df93B11524) | Owner/threshold changes, module/guard changes, large VVV outflows. This will cover upgrades to VVV and sVVV. |
| Main DEX pools | [`0xdeBA…1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626), [`0x0178…A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | WETH-side reserves, `liquidity()`, `stakedLiquidity()` |

### Critical Events & Thresholds

| Signal | Threshold | Why |
|--------|-----------|-----|
| `EmissionRateUpdated` increase or `Upgraded` on Staking | Any | Only path to unbacked VVV supply |
| VVV `totalSupply()` growth | > 2.5M VVV / 30 days (current rate is ~164K/30d) | Unannounced inflation |
| Spot VVV price vs Chainlink | Deviation > 3% for > 1h | Oracle lag during volatility |
| Oracle `updatedAt` age | > 2h during > 5% daily move, or > 24h at any time | Staleness (no onchain staleness check) |
| Modeled sell depth | Largest VVV tranche selling within 6.90% of oracle < 150k VVV at spot (250k passed at the snapshot), or < 22k VVV in the 29.6% drawdown replay (23k passed at the snapshot) | Liquidation capacity shrinking |
| Slipstream VVV/WETH in-range liquidity | Drop > 30% in 24h | LP managers withdrawing |

### Key View Functions

- `Staking.emissionRatePerSecond()`, `Staking.owner()`, EIP-1967 implementation slot
- Chainlink VVV/USD [`0xaABc55Ca55D70B034e4daA2551A224239890282F`](https://basescan.org/address/0xaABc55Ca55D70B034e4daA2551A224239890282F) `latestRoundData()` → price (18 decimals) and `updatedAt`
- `Venice.totalSupply()`, `Venice.owner()`

### Recommended Monitoring Frequency

- Staking/Safe admin events, VVV supply and oracle age: **real-time / hourly**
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
  LENDING                ┌───────────────────────────────────────┐
                         │ Morpho Blue USDC/VVV, LLTV 77%        │
                         │ market 0x6b18…fee92 (immutable)       │
                         └──────┬─────────────────────────┬──────┘
                                │ price()                 │ liquidators sell seized VVV
                                ▼                         ▼
  ORACLE / EXIT    ┌────────────────────────────┐  ┌───────────────────────────────┐
                   │ MorphoChainlinkOracleV2    │  │ Aerodrome CL VVV/WETH $6.7M   │
                   │ 0xFc48…1ED9 (immutable)    │  │ Aerodrome vAMM VVV/WETH $6.2M │
                   │  └ Chainlink VVV/USD proxy │  │ Uniswap V3 VVV pools ~$2.3M   │
                   │    0xaABc…282F (4-of-9     │  │ ~$0.37M within 6.9% in stress │
                   │    Chainlink Safe owner)   │  └───────────────────────────────┘
                   └────────────────────────────┘
```

Full addresses for the diagram are in the Contract Addresses section; the market ID is [`0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92`](https://app.morpho.org/base/market/0x6b18063dad27c7493f47350f7c066f430e004feb78d00e9b1d46d6b5098fee92/usdc-vvv).

---

## Risk Summary

### Key Strengths

- **Immutable, minimal collateral contract.** VVV has no pause, blacklist, fee or upgrade path. The Morpho market and its oracle are also immutable.
- **Standard oracle design.** The market uses one Chainlink VVV/USD feed (OCR2, 10 transmitters, 0.5% deviation) in the same configuration as established Base Morpho markets. The oracle matched DEX spot at the snapshot.
- **Inflation has only been cut.** Emissions went from 14M/yr to 2M/yr in eight onchain-verified steps. VVV is listed on major CEXes (Coinbase, Kraken, Bybit, OKX) with ~$20.8M of daily volume.

### Key Risks

- **Uncapped mint behind a 4-of-6 Safe with no timelock.** The Venice Safe can raise emissions without limit or upgrade the Staking minter. Nothing onchain limits VVV supply.
- **Oracle administration.** The immutable market adapter reads a Chainlink proxy. A 4-of-9 Chainlink Safe can replace its aggregator or change OCR configuration without an onchain delay. The adapter has no freshness check or secondary price source.
- **Depth falls in a drawdown.** The largest tested sale within the pre-cost break-even discount falls from 250k VVV at snapshot spot to 23k VVV in the 29.6% drawdown. Refill and end-to-end liquidation proceeds remain unverified.
- **High volatility.** VVV has fallen 20% in a day, 41% in a week and 52% peak to trough within the past year.
- **Concentrated, mercenary LP.** In the largest pool, five unverified contracts hold ~95.5% of in-range liquidity, staked for AERO emissions and withdrawable at any time.
- **Audit gaps.** The audited commits cannot be matched to deployed code (private repositories), and the self-hosted bug bounty states no maximum Critical payout.

### Critical Risks

- No critical gate is triggered.
- **A fast drawdown can leave bad debt.** Liquidators need enough WETH or USDC bid depth to sell seized VVV at a profit. If that depth disappears while prices continue falling, liquidation may be delayed until collateral value falls below debt.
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

- **Audits: 2.5.** Two audits by a reputable firm (Trust Security, January and April 2025), covering the token, both staking versions and DIEM, with all High and Medium findings fixed. That is audit column 2. A live self-hosted [bug bounty](https://venice.ai/bug-bounty) covers the VVV and DIEM contracts, with High from $2,500 and Critical case-by-case. Not lower: both audits are by one firm, the audited commits cannot be matched to deployed code, and the bounty's coverage of Staking is unconfirmed.
- **Historical: 2.5.** VVV has been live for ~22.5 months with a ~$1.1B market cap and no known contract incident. Not lower: VVV fell 52% peak to trough within the past year, the current oracle aggregator has only ~8 months of history, and VVV has not been liquidated at size in this market.

**Score: 2.5/5** = (2.5 + 2.5) / 2

#### Category 2: Centralization & Control Risks (Weight: 30%)

- **Governance: 4.5.** A 4-of-6 Safe with anonymous signers and **no timelock** holds UUPS upgrade and unbounded emission control over the only VVV minter. This is an "unlimited admin power" over supply (timelock column 5, threshold column 4). It does not trigger the gate because more than 3 signers are required.
- **Programmability: 2.0.** The token, emissions accounting and Morpho liquidations run onchain. The emission rate is admin-set, and the price comes from an offchain-sourced Chainlink feed.
- **External Dependencies: 2.0.** Reliance on a low risk Chainlink feed and on DEX liquidity concentrated in unverified LP managers. Morpho Blue is blue-chip and immutable.

**Score: 2.83/5** = (4.5 + 2.0 + 2.0) / 3

#### Category 3: Funds Management (Weight: 30%)

- **Collateralization: 4.5.** The immutable 77% LLTV and onchain collateral provide an initial buffer. VVV is a volatile, unbacked token with uncapped issuer mint and a market-only exit. If its price drops sharply, the loss of executable bid depth can erode the value lenders can recover from the collateral.
- **Provability: 2.0.** Supply, positions and mint authority are verifiable onchain in real time. The price is CEX-derived through Chainlink, with no independent onchain reference in the oracle.

**Score: 3.25/5** = (4.5 + 2.0) / 2

#### Category 4: Liquidity Risk (Weight: 15%)

Exit is market-based only.

- **At snapshot spot:** the five largest listed pools held ~$15.6M in combined TVL. A 250k VVV sale (~$5.6M at the oracle) gave up 3.44% relative to the oracle, which fits rows 2–3.
- **In the 29.6% drawdown:** the largest tested sale within break-even was ~$0.37M at oracle value before gas and financing. Selling a 100,000 VVV tranche costs 27.77% relative to the oracle. That fits row 4 (under $1M of depth and more than 10% impact for a large holder). Profitable exchange depth and refill at $15.88 remain unverified, so the score uses the modeled DEX liquidity.
- LP is concentrated in unverified managers and can be removed.

**Score: 4.0/5**

#### Category 5: Operational Risk (Weight: 5%)

A publicly known founder and an established company with a stated revenue model. Technical documentation of controls is thin, the audited repositories are private, the bug bounty is small and self-hosted, the signers are unattributed, and the legal structure is only partly disclosed.

**Score: 2.5/5**

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.50 | 20% | 0.500 |
| Centralization & Control | 2.83 | 30% | 0.849 |
| Funds Management | 3.25 | 30% | 0.975 |
| Liquidity Risk | 4.00 | 15% | 0.600 |
| Operational Risk | 2.50 | 5% | 0.125 |
| **Final Score** | | | **3.05/5.0** |

No optional modifiers apply: the token is under 2 years old.

### Risk Tier

**Final Risk Tier: Medium Risk.** The 4-of-6 Venice Safe's immediate control over the uncapped minter and the loss of sell depth in a drawdown are the main risks to VVV as collateral.

---

## Reassessment Triggers

- **Time-based:** reassess in 3 months; the current oracle aggregator has a short history.
- **Governance-based:** any `Upgraded`, `OwnershipTransferred` or emission-rate increase on Staking, any change to the Venice or Chainlink Safe signer set, threshold, modules or guard, or any change to VVV `owner()`. Introducing a timelock for the minter would improve Governance.
- **Supply-based:** VVV `totalSupply()` grows by more than 2.5M in 30 days.
- **Liquidity-based:** the largest tranche that sells within 6.90% of the oracle at spot falls below 150k VVV (baseline ~250k), or Slipstream in-range liquidity falls more than 30%. A drop below $1M in exchange bids within 10% of spot is a separate market deterioration signal and triggers a new liquidation-depth check.
- **Oracle-based:** a Chainlink aggregator change (`phaseId` > 2), a change of feed category, or heartbeat/deviation parameter changes.
- **Audit-based:** a new Staking implementation (`Upgraded`) without a published audit; evidence that deployed code differs from the audited fix commits; or changes to the bug bounty's scope, tiers or status.

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 14, 2026](https://github.com/yearn/risk-score/pull/636) | 3.05 | Initial assessment of VVV as Morpho USDC/VVV (77% LLTV) collateral on Base. Assess issuer and oracle control, executable VVV sell depth at snapshot spot and in a drawdown, and LP concentration. |
