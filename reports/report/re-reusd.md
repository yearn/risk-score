# Protocol Risk Assessment: Re Protocol reUSD

- **Assessment Date:** April 17, 2026 (Updated: December 16, 2026)
- **Token:** reUSD (Re Protocol senior tranche token)
- **Chain:** Ethereum (primary), bridged to 13 chains via Chainlink CCIP
- **Token Address:** [`0x5086bf358635B81D8C47C66d1C8b9E567Db70c72`](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72)
- **Final Score: 3.67/5.0**
- **Snapshot:** December 16, 2026

## Overview + Links

reUSD is the senior tranche token of Re Protocol, assessed here as collateral. Deposited stablecoins fund collateral for a Cayman reinsurer, Cover Re, and holders earn a floating rate plus 350 bps that accrues in the token price. Principal is not protected: reUSD absorbs reinsurance losses last, after Re's own capital and the reUSDe tranche.

Almost all backing now sits offchain. Redemptions emptied the onchain reserves on December 14, and no protocol redemption route is working. Selling on DEXs is the only exit, and it pays out about $6.2M at most against $161M of reUSD outstanding.

**Links:** [Docs](https://docs.re.xyz/) · [App](https://app.re.xyz/) · [DefiLlama](https://defillama.com/protocol/re)

## Audits and Due Diligence Disclosures

| Date | Scope | Firm | Result |
|------|-------|------|--------|
| Aug 2024 | DeFi contracts | Hacken | [29 findings, none critical or high, all resolved](https://hacken.io/audits/re-protocol/sca-re-re-defi-aug2024/) |
| Nov 2024 | Core contracts | Hacken | [Follow-up, issues remediated](https://hacken.io/audits/re-protocol/sca-re-re-contracts-nov2024/) |
| Mar 2025 | Original NAV consumer | Hacken | [8 findings, all resolved](https://hacken.io/audits/re-protocol/sca-re-nav-oracle-mar2025/) |
| Sep 2025 | Re Core, with formal verification | Certora | [13 issues, all addressed](https://www.certora.com/reports/re-core) |
| Jul 2026 | Current NAV oracle, its Chainlink report provider and price adapter | Sherlock | [0 high, 1 medium, 5 low, all resolved](https://sherlock-files.ams3.digitaloceanspaces.com/reports/2026.07.25%20-%20Final%20-%20Re.xyz%20Collaborative%20Audit%20Report%201784984640.pdf) |

- **Scope gaps:** `TODO`: confirm whether Certora's scope covers the deployed [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147). No Re-specific review of the [CCIP bridge pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) configuration was found; the pool is Chainlink's standard code.
- **Complexity:** moderate to high, with upgradeable token and deposit contracts, a separate redemption stack, an access manager and a multi-step price path.
- **Reserve and financial checks:** The Network Firm's [October 2025 procedures report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) covers custody wallets and trust balances. Grant Thornton audited the reinsurer's [FY2025 financial statements](https://re.xyz/insights/re-first-protocol-audited-financials). Neither is a smart-contract audit.
- **No bug bounty found** (checked Immunefi, Cantina, Sherlock, bugbounty.fyi and Re's documentation). No [SEAL Safe Harbor](https://safeharbor.securityalliance.org/) adoption found.

## Historical Track Record

- **Time in production:** about 18 months since token inception in June 2025 ([RWA.xyz](https://app.rwa.xyz/assets/reUSD)). No exploit of Re's own reUSD contracts was found.
- **Scale:** $161M of reUSD across all chains ([CoinGecko](https://www.coingecko.com/en/coins/re-protocol-reusd)) and $269M of protocol TVL including reUSDe and Re's own capital, down from a $488M peak on November 13, 2026 ([DefiLlama](https://defillama.com/protocol/re)).
- **Redemption wave (November 7 to December 14, 2026):** [Ethereum supply](https://etherscan.io/token/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72) fell 57%, from 320M to 138M reUSD. Redemptions were never paused and stopped only when the funds ran out, with the [last payout](https://etherscan.io/tx/0x19157920f8484c6a3e1035c07b4b6df8a17fd6feee17ffe4bfb27a2ec35e5994) on December 14.
- **Downstream incident (August 25, 2026):** manipulation of the Pendle PT-reUSD price triggered [$36.4M of Morpho liquidations](https://www.cryptotimes.io/2026/08/25/morphos-15-minute-twap-oracle-exploited-in-36-4m-liquidation-attack/). reUSD itself was not compromised and Morpho took no bad debt.
- **Peg:** not a $1 token. Its price has risen from $1.00 to $1.1202, and the [current oracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6), live since July 2026, has never applied a markdown.

## Funds Management

Deposits go into the [Insurance Capital Layer](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093) (ICL) contract and are swept daily to a [custody wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E). From there Re sends capital offchain to trust accounts that back reinsurance contracts, or holds it onchain, mostly as sUSDe, to pay redemptions. New custodians can be added only through the 48h Timelock, but transfers out of a custody wallet have no onchain limits.

### Accessibility

Minting and protocol redemption require KYC approval, checked onchain, and are closed to U.S. persons. Losing that approval leaves DEX sales as the only exit.

### Token Mint Authority

Three contracts can mint on Ethereum. The ICL mints only after taking in the deposit, and [InstantRedemption](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) uses the role only to burn. The [CCIP bridge pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) mints on verified inbound messages, up to 1.1M reUSD per lane at once and about 1.1M per hour after that. There is no supply cap, and new minters need the 48h Timelock.

On the remote chains checked (Arbitrum, Base, Avalanche, Plasma, Berachain, Monad, Sei), a 48h Timelock administers the token. On Solana, the [mint authority](https://solscan.io/account/ALGjEEQcjtJS7aQXvDPoFTLdp74t1ub9w8rVwKbsSHB2) accepts either of two signers alone: the CCIP pool program, or a [3/5 Squads multisig](https://solscan.io/account/GdGXtkMcZsnprpEwUWHizx9qTszWZsb8nPwP3Rsp6w7f) with a 48h time lock. `TODO`: enumerate minters on Ink, Tempo, BNB Chain, Katana and X Layer, which was added on December 16.

### Collateralization

- **Onchain:** about $1.0M, or 0.6% of the $156M of reUSD on Ethereum, held in the [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E). The [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) and the [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) that refills it are empty. Re's policy is to keep [at least 50%](https://docs.re.xyz/products/risks) onchain whenever capital moves offchain.
- **Offchain:** the [reserve feed](https://data.chain.link/feeds/avalanche/mainnet/re-reserves) reports $255M of cash and T-Bills in §114 reinsurance trusts. The figure covers the whole protocol, not reUSD alone. With $13.9M of protocol-wide onchain reserves it exceeds the value of all reUSD ($161M) and [reUSDe](https://etherscan.io/token/0xdDC0f880ff6e4e22E4B74632fBb43Ce4DF6cCC5a) ($28M), but the same trust money also secures insurance claims.
- **Legal claim:** depositors' money reaches the reinsurer through [Principal-at-Risk Notes](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/audits-attestations-custody-structure). The notes are unsecured, carry no guarantee and rank below policyholder claims. They mature on April 2, 2031, can be extended by up to five years, and can defer coupons. Token holders have no direct claim on the trust assets and would be [unsecured creditors](https://storage.googleapis.com/re-files-production/docs/ppm_v2.pdf) of the token issuer in an insolvency.
- **Note size:** Re documents a $100M note program, well below the $255M reported offchain. `TODO`: ask Re what instrument covers the rest, and for the address of the note registry its docs mention.
- **Loss order:** Re's capital ($77M) absorbs losses first, then reUSDe, then reUSD. Re's [own stress model](https://docs.re.xyz/capital-stack-and-loss-waterfall/loss-waterfall-order) puts reUSD losses at a combined ratio (claims and expenses over premiums) above 115%, with a 0.9% probability. The model's assumptions are not published.

### Provability

- **Offchain reserves:** one firm, The Network Firm, attests the trust balances, and the [Chainlink feed](https://data.chain.link/feeds/avalanche/mainnet/re-reserves) republishes them daily on Avalanche. Chainlink labels the feed non-value-securing, and no Ethereum reUSD contract reads it. The last full public report is from October 2025.
- **Trust details:** Re does not publish the trust banks or who can approve withdrawals (`TODO`).
- **Price:** Re calculates it offchain and publishes it daily. See [Programmability](#programmability) for the onchain limits.

## Liquidity Risk

- **Normal exit:** none working. Instant redemption pays sUSDe from the [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147), which is empty. Refills are manual and follow no schedule: Re made [41 since October 2025](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8), up to 60 days apart.
- **Under stress:** Re plans a [pro-rata queue](https://x.com/re/status/2131901338988826928) funded by released reinsurance capital, with no published size or date. The [contract upgrade](https://etherscan.io/tx/0xd3e293129d0341b837d2b3d087b8357e237ad101816bc7af7383217b3e5644ca) it needs has been executable since December 14 but has not run, and each window must then be opened and funded by hand. Re's [offering memorandum](https://storage.googleapis.com/re-files-production/docs/ppm_v2.pdf) leaves redemptions to its directors' sole discretion.
- **Other way out:** DEX sales, mainly [Fluid reUSD/USDT](https://defillama.com/protocol/fluid-dex) with $25.3M of TVL. [KyberSwap](https://kyberswap.com/) quotes on December 16 were 0.22% below NAV for 5M reUSD, but payouts stop at about $6.2M however much is sold. Another [$119M of matured PT-reUSD collateral](https://defillama.com/protocol/morpho) on Morpho can convert to reUSD and compete for that depth.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** three signers can move all onchain reserves anywhere, with no delay. Three of five key holders of the [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) can send its $1.0M to any address, and the [Governance Safe (3/5)](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) can do the same with any RedemptionVault balance. Neither path has an onchain allowlist or cap. Little is exposed today only because reserves were paid out: on December 7 these wallets and the vault held $149M. Capital released for redemptions would return through them.

The [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) and [Redemptions Admin](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) would be weaker still: both count as EOAs under the MPC rule (the Custodian has no documented threshold; Redemptions Admin is documented as 3/5 Fireblocks MPC on [Re's contracts page](https://docs.re.xyz/products/smart-contracts) but is not among the 15 addresses in the [2025 AUP report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) and has no third-party attribution to Fireblocks). Neither exposes material funds today because the Custodian and [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) are empty, but once the vault is refilled, Redemptions Admin can raise instant-redemption fees to 10%, redirect `feeVault` to any address, tighten limits, or switch the payout token with no delay.

Contract control is stronger. A [48h Timelock](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93), proposed to by the Governance Safe, controls upgrades, minters, custodians and bridge lanes. Protocol redemption can be paused, or blocked by KYC removal. The [token](https://etherscan.io/address/0xb5276c436f65913cd5332de745d04fedeb4a21d4#code) has no transfer freeze, but any contract with the minter role can burn a holder's balance, so a new minter is a seizure path behind the same 48h delay.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Move custody reserves | [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) (3/5 MPC, unvalidated) | None onchain | $1.0M, plus future releases |
| Move redemption reserves | [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) (EOA; threshold undocumented) | None onchain | Empty; $68.7M on December 7 |
| Set instant-redemption fees (≤10%), `feeVault`, limits and payout token | [Redemptions Admin](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) (EOA; unattributed MPC) via [AccessManager](https://etherscan.io/address/0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8) | No delay; bounded by caller `minPayout` and Timelock-set [PriceRouter](https://etherscan.io/address/0xFe76cF5eD606593fB7764f33627B8D7E0f9Fab66) feeds | Vault empty; up to 10% of refilled instant redemptions |
| Withdraw the vault to any address | [Governance Safe (3/5)](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) | No delay | Empty; $18.4M on December 7 |
| Raise the reUSD price | Governance Safe (3/5) via [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) | No delay; +1.5% per 4h, up to $2.00 | Redemptions, and lenders that price reUSD from this NAV |
| Lower the reUSD price | Governance Safe (3/5) via NAVOracle | 24h delay; one cut can take it to near zero | Redemption value, and liquidations at lenders that use this NAV |
| Raise bridge mint limits | Governance Safe (3/5) on the [CCIP pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) | No delay; also needs a forged or unbacked inbound message | Dilution of all reUSD |
| Upgrade contracts, add minters (who can also burn balances) or custodians | Governance Safe (3/5) via [Timelock](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) | 48h delay | All deposits |
| Release trust capital | Reinsurer and trustee (offchain) | Not public (`TODO`) | $255M protocol-wide |

**Emergency roles:** a [guardian EOA](https://etherscan.io/address/0x07e5faC51aD770e23F5399d51070647E16e75F4F) can pause redemptions and price updates, close deposits and remove KYC providers; it cannot move funds or upgrade.

> **MPC quorum needs validation:** the [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) is treated as 3-of-5 based on [Re's contracts page](https://docs.re.xyz/products/smart-contracts#custody-and-sweeps), which says idle balances are swept to Fireblocks custody with a 3-of-5 MPC. The Network Firm's [procedures report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) ties the address to Fireblocks but did not test the threshold. This can't be confirmed onchain. Validation: `TODO: ask the team for proof of the signing threshold and transaction policy`, including for the Redemption Reserves Custodian, and third-party Fireblocks attribution plus threshold proof for [Redemptions Admin](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8). If the quorum is below 3 signers, the Total centralization gate applies.

### Programmability

- **Price:** Re's offchain calculation reaches the [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) daily through a Chainlink workflow that the Governance Safe owns. Code limits automated updates to +0.5% each and 2% per 14 days, and never lets them lower the price.
- **Manual steps:** custody transfers, vault refills, offchain deployment and redemption windows all depend on Re's operators. Deposits and funded instant redemptions run onchain.

### External Dependencies

- **Reinsurer and trusts:** [Cover Reinsurance SPC](https://docs.re.xyz/getting-started-with-re/re-and-cover-re), licensed in Cayman, receives the offchain capital. Its claims experience and regulator decide how much comes back, and when.
- **Chainlink CCIP:** authorizes mints on 13 lanes. A forged message could mint reUSD within the rate limits above.
- **Chainlink data delivery:** brings Re's daily price onchain; the value is Re's own, not an independent Chainlink price.
- **Fireblocks:** holds the keys for the custody wallets.
- **Ethena:** sUSDe is 40% of reUSD's remaining onchain reserves and the payout token for redemptions. Payouts are priced with Chainlink's [sUSDe/USD feed](https://data.chain.link/feeds/ethereum/mainnet/susde-usd), which Chainlink rates low market risk.

## Operational Risk

CEO Karn Saroya is public and previously founded Cover and Stylekick, and underwriting is led by [James Norris](https://www.reinsurancene.ws/re-appoints-james-norris-as-chief-underwriting-officer/), with over 30 years of experience. Resilience (BVI) Ltd [issues the token](https://storage.googleapis.com/re-files-production/docs/token_agreement_reUSD_v2.pdf), and the reinsurer is regulated by the Cayman Islands Monetary Authority. Documentation is broad, but parts lag the contracts: it describes manual price updates as delayed when the Safe can make them immediately. Signers are not publicly identified. Re kept redemptions open through the November–December wave and announced its queue plan before funds ran out.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) | sUSDe `balanceOf()`, `Transfer` | Balance over 1% of reUSD value while its threshold is undocumented; any transfer not to the vault | Hourly |
| [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) | sUSDe, USDe, USDC, USDT `Transfer` | Outflow over $1M, or any new destination | Hourly |
| [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) | sUSDe `balanceOf()`, `emergencyWithdraw()` | Any emergency withdrawal; any refill; balance under 1% of supply (breached) | Hourly |
| [InstantRedemption](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) & [PayoutTokenRegistry](https://etherscan.io/address/0xf788624278Dc0D5b4e494F834932e6938AA2Bdc3) | `FeeUpdated`, `FeeVaultSet`, `LimitsUpdated`, `RedemptionRangeUpdated`, `EmergencySwitch`, `TokenConfigured` | Any fee above 6 bps, `feeVault` change, payout-token switch, or limit tightening | Hourly |
| [New WindowRedemption](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175) | `openWindow()`, `fundWindow()`, `settleWindow()` | First window; any fill below 100% | Hourly |
| [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) | `NAVUpdated`, `forceNAVUpdate()`, `applyMarkdown()` | Any forced update or markdown; no update for 36h | Hourly |
| [Timelock](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) | `CallScheduled`, `CallExecuted`, `MinDelayChange` | Any event | Hourly |
| [Governance Safe](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) | `nonce()`, `getThreshold()` | Any transaction or threshold change | Hourly |
| [AccessManager](https://etherscan.io/address/0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8) | `RoleGranted`, `TargetFunctionRoleUpdated` | Any event | Hourly |
| [CCIP pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) | Rate-limit changes, `ReleasedOrMinted` | Any limit change; over 500K reUSD minted in an hour | Hourly |
| [reUSD](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72) | `RoleGranted`, `Upgraded`, `totalSupply()` | Any new minter or upgrade; supply down over 10% in 7 days | Daily |
| [Reserve feed (Avalanche)](https://snowscan.xyz/address/0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607) | `latestRoundData()` | Older than 48h, or a 5% drop | Daily |
| [Fluid reUSD/USDT](https://defillama.com/protocol/fluid-dex) | Pool TVL and a 5M reUSD quote | TVL under $10M, or a discount over 1% | Hourly |

---

## Risk Summary

### Key Risks

- **Critical: No working redemption.** The vault is empty and the queue is not live, so holders of $161M of reUSD share about $6.2M of DEX exits.
- **Critical: Principal at risk offchain.** Over 99% of backing is offchain. Re's documented notes are unsecured, rank below insurance claims and can run to 2031 or later.
- **Critical: Unvalidated MPC quorums.** The main custody wallet is treated as 3/5 Fireblocks MPC without onchain proof, while the Redemption Reserves Custodian and Redemptions Admin count as EOAs; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **One attestor for almost all reserves.** The daily figure comes from a single firm, is not split by token, and the last full public report is from October 2025.
- **Fast 3/5 powers.** The Governance Safe can empty any refilled vault or raise the price 1.5% every four hours with no delay, and cut the price to near zero after 24 hours.

### Key Strengths

- **Senior position.** Re's $77M of capital and the reUSDe tranche absorb losses before reUSD does.
- **Timelocked contract control.** Upgrades, new minters, custodians and bridge lanes wait 48 hours, giving holders notice.
- **Bounded automated price.** Daily updates cannot raise the price by more than 2% per 14 days or lower it.
- **Redemptions honored while funded.** Re paid out about 117M sUSDe from December 7 to 14 without a pause.
- **Broad review.** Three firms audited the contracts, and Grant Thornton audited the reinsurer's accounts.

---

## Risk Score Assessment

### Critical Risk Gates

- **Unverifiable reserves:** Pass, pending continued daily attestation by The Network Firm. The gate applies if the reserve feed goes stale or the firm stops attesting.
- **Total centralization:** Pass, pending proof of the 3-of-5 quorum on the ICL Custodial Wallet. The gate applies if that quorum is below 3 signers, if the Redemption Reserves Custodian again holds over 1% of reUSD value while its threshold is undocumented (it held $68.7M on December 7), or if the RedemptionVault is refilled while [Redemptions Admin](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) retains zero-delay fee and `feeVault` authority without third-party Fireblocks attribution and a validated 3+ signer threshold.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.5/5** - Audits 3.0, Historical 2.0. Five audits by three firms, including the current price oracle, are offset by the lack of a bug bounty and a moderately complex contract set. The token has 18 months in production at over $100M without an exploit of its own contracts.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.83/5** - Governance 4.0, Programmability 3.25, Dependencies 4.25. Governance follows the weakest path, a 3/5 MPC wallet and a 3/5 Safe that can move reserves with no delay (row 4), not the 48h Timelock on upgrades. The price is bounded onchain but calculated offchain, and refills are manual. The reinsurer, its trusts and Chainlink CCIP are all critical.

#### Category 3: Funds Management (Weight: 30%)

**Score: 4.25/5** - Collateralization 4.5, Provability 4.0. Only 0.6% of backing is onchain. The rest is illiquid and secures insurance claims first, which places it worse than row 4, but daily attestation keeps it short of unverifiable. Provability is row 4: primarily offchain, with one attestor.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.25/5** - No protocol redemption works, and large holders cannot exit through DEXs. Sales of up to 5M reUSD at a 0.22% discount keep the score below row 5.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.25/5** - Public, experienced leadership, a regulated reinsurer and audited accounts, offset by anonymous signers and documentation that does not always match the contracts.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.5 | 20% | 0.50 |
| Centralization & Control | 3.83 | 30% | 1.15 |
| Funds Management | 4.25 | 30% | 1.275 |
| Liquidity Risk | 4.25 | 15% | 0.6375 |
| Operational Risk | 2.25 | 5% | 0.1125 |
| **Final Score** | | | **3.67/5.0** |

### Risk Tier

**Final Risk Tier: Elevated Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [April 17, 2026](https://github.com/yearn/risk-score/pull/84) | 3.6 | Initial assessment |
| [June 21, 2026](https://github.com/yearn/risk-score/pull/262) | 3.51 | Reassessment: governance improvements (EOA PRICE_SETTER revoked; Timelock CUSTODIAN_MANAGER/UPGRADER); score held near Elevated floor after coverage/attachment review |
| [September 7, 2026](https://github.com/yearn/risk-score/pull/446) | 3.45 | Admin roles moved to the 48h Timelock on September 9. Redemption vault and custodian balances separated. Final score 3.51 → 3.45. |
| [December 16, 2026](https://github.com/yearn/risk-score/pull/627) | 3.67 | Redemptions emptied the onchain reserves, and the offchain notes are documented as principal-at-risk. Funds Management 4.0 → 4.25; Liquidity 3.75 → 4.25; Programmability 3.5 → 3.25. Governance 3.0 → 4.0 from the weakest-path rubric change. |
