# Protocol Risk Assessment: Re Protocol reUSD

- **Assessment Date:** April 17, 2026 (Updated: December 21, 2026)
- **Token:** reUSD (Re Protocol senior tranche token)
- **Chain:** Ethereum (primary), bridged to 13 chains via Chainlink CCIP
- **Token Address:** [`0x5086bf358635B81D8C47C66d1C8b9E567Db70c72`](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72)
- **Final Score: 5.00/5.0**
- **Status:** GATED — score capped by the Total centralization gate (EOAs control a bridge minter and a $20.4M reserve wallet); ungated weighted score is 3.77 (Elevated). No realized loss event.
- **Snapshot:** December 21, 2026

## Overview + Links

reUSD is the senior tranche token of Re Protocol, assessed here as collateral. Deposited stablecoins fund collateral for a Cayman reinsurer, Cover Re, and holders earn a floating rate plus 350 bps that accrues in the token price. Principal is not protected: reUSD absorbs reinsurance losses last, after Re's own capital and the reUSDe tranche.

Most backing sits offchain, and protocol redemption is barely funded. After a week with nothing to pay, Re added $7.0M on December 21, a third of which was redeemed within minutes. The $4.6M left covers about 3% of the $159M of reUSD outstanding, and DEX sales pay out about $8.2M at most. Two addresses that count as single keys can also cause material losses, which caps the score.

**Links:** [Docs](https://docs.re.xyz/) · [App](https://app.re.xyz/) · [DefiLlama](https://defillama.com/protocol/re)

## Audits and Due Diligence Disclosures

| Date | Scope | Firm | Result |
|------|-------|------|--------|
| Aug 2024 | DeFi contracts | Hacken | [29 findings, none critical or high, all resolved](https://hacken.io/audits/re-protocol/sca-re-re-defi-aug2024/) |
| Nov 2024 | Core contracts | Hacken | [Follow-up, issues remediated](https://hacken.io/audits/re-protocol/sca-re-re-contracts-nov2024/) |
| Mar 2025 | Original NAV consumer | Hacken | [8 findings, all resolved](https://hacken.io/audits/re-protocol/sca-re-nav-oracle-mar2025/) |
| Sep 2025 | Re Core, with formal verification | Certora | [13 issues, all addressed](https://www.certora.com/reports/re-core) |
| Jul 2026 | Current NAV oracle, its Chainlink report provider and price adapter | Sherlock | [0 high, 1 medium, 5 low, all resolved](https://sherlock-files.ams3.digitaloceanspaces.com/reports/2026.07.25%20-%20Final%20-%20Re.xyz%20Collaborative%20Audit%20Report%201784984640.pdf) |
| Nov 2026 | Planned price calculator, cross-chain feed and next token version (not live for reUSD) | Sherlock | [0 high, 3 medium, 22 low or informational, all fixed or acknowledged](https://sherlock-files.ams3.digitaloceanspaces.com/reports/2026.11.24%20-%20Final%20-%20Re.xyz%20Collaborative%20Audit%20Report%201795539942.pdf) |

- **Scope gaps:** Certora's scope was the whole contract repository, and the deployed [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147#code) contains the fix for its finding there. No Re-specific review of the [CCIP bridge pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) configuration was found; the pool is Chainlink's standard code.
- **Complexity:** moderate to high, with upgradeable token and deposit contracts, a separate redemption stack, an access manager and a multi-step price path.
- **Reserve and financial checks:** The Network Firm's [October 2025 procedures report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) covers custody wallets and trust balances. Grant Thornton audited the reinsurer's [FY2025 financial statements](https://re.xyz/insights/re-first-protocol-audited-financials). Neither is a smart-contract audit.
- **No bug bounty found** (checked Immunefi, Cantina, Sherlock, bugbounty.fyi and Re's documentation). No [SEAL Safe Harbor](https://safeharbor.securityalliance.org/) adoption found.

## Historical Track Record

- **Time in production:** about 18 months since token inception in June 2025 ([RWA.xyz](https://app.rwa.xyz/assets/reUSD)). No exploit of Re's own reUSD contracts was found.
- **Scale:** about $159M of reUSD across all chains ([CoinGecko](https://www.coingecko.com/en/coins/re-protocol-reusd)) and $269M of protocol TVL including reUSDe and Re's own capital, down from a $488M peak on November 13, 2026 ([DefiLlama](https://defillama.com/protocol/re)).
- **Redemption wave (November 7 to December 14, 2026):** [Ethereum supply](https://etherscan.io/token/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72) fell 57%, from 320M to 138M reUSD. Redemptions were never paused and stopped only when the funds ran out, with the [last payout](https://etherscan.io/tx/0x19157920f8484c6a3e1035c07b4b6df8a17fd6feee17ffe4bfb27a2ec35e5994) on December 14.
- **Downstream incident (August 25, 2026):** manipulation of the Pendle PT-reUSD price triggered [$36.4M of Morpho liquidations](https://www.cryptotimes.io/2026/08/25/morphos-15-minute-twap-oracle-exploited-in-36-4m-liquidation-attack/). reUSD itself was not compromised and Morpho took no bad debt.
- **Peg:** not a $1 token. Its price has risen from $1.00 to $1.1214, and the [current oracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6), live since July 2026, has never applied a markdown.

## Funds Management

Deposits go into the [Insurance Capital Layer](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093) (ICL) contract and are swept daily to a [custody wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E). From there Re sends capital to trust accounts that back reinsurance contracts, or holds it onchain, mostly as sUSDe, to pay redemptions. New custodians for the ICL can be added only through the 48h Timelock, but transfers out of a custody wallet have no onchain limits.

### Accessibility

Minting and protocol redemption require KYC approval, checked onchain, and are closed to U.S. persons. Losing that approval leaves DEX sales as the only exit.

### Token Mint Authority

Three contracts can mint on Ethereum. The ICL mints only after taking in the deposit, and [InstantRedemption](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) uses the role only to burn. The [CCIP bridge pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) mints on verified inbound messages, up to 1.1M reUSD per lane at once and about 1.1M per hour after that. There is no supply cap, and new minters need the 48h Timelock.

Remote chains matter because reUSD minted there can bridge to Ethereum. **On X Layer, one key can mint without backing:** the [bridge pool](https://www.oklink.com/x-layer/evm/address/0x64189b9bb623f16df64a73fd4d0cc36e8fc60f80) that holds the minter role is still owned by its [deployer EOA](https://www.oklink.com/x-layer/evm/address/0x000000661BACe948bB5835EeC8f5307C2969fD0C). The handover to a 48h Timelock was [proposed on November 27](https://www.oklink.com/x-layer/evm/tx/0x34b969edcf3172cfe3c30cfad7f783fa6764b24b575bac208135797a74661afc) but never accepted, and the lane to Ethereum opened on December 16. See [Critical Permission Paths](#critical-permission-paths-and-weakest-link).

Bridge pools on ten other chains (Arbitrum, Base, Avalanche, BNB Chain, Katana, Plasma, Berachain, Monad, Sei and Ink) are owned by Timelocks that Re documents at 48h; Ink's delay was not read onchain. On BNB Chain, Katana and Berachain no address holds the minter role, so reUSD can neither be minted there nor bridged out. On Solana, the [mint authority](https://solscan.io/account/ALGjEEQcjtJS7aQXvDPoFTLdp74t1ub9w8rVwKbsSHB2) accepts either of two signers alone: the CCIP pool program, or a [3/5 Squads multisig](https://solscan.io/account/GdGXtkMcZsnprpEwUWHizx9qTszWZsb8nPwP3Rsp6w7f) with a 48h time lock.

**A second dormant path exists on Plasma.** Its [deposit contract](https://plasmascan.to/address/0xd9e8fe8c23480588f986b69dd5b5301c4235f8cf) can also mint, at a [price](https://plasmascan.to/address/0x5e5c810b3338b4b9215983db7aee0d592fd9f5a2) that either of two EOAs ([0xb7ac…24b6](https://plasmascan.to/address/0xb7ac2773dafea545453f3520a301d0f533ce24b6), [0x3b01…fc5b](https://plasmascan.to/address/0x3b018ea1105c5b2e14df25e029a1c090ce54fc5b)) can move by up to 15% per update, with no wait between updates. The contract is paused, and only Plasma's 48h Timelock can unpause it.

`TODO`: identify the [second minter on Ink](https://explorer.inkonchain.com/address/0x75c16d2be6ceea2039426ff1f4d87b214ab0be28) and check the pool owner and minters on Tempo; neither chain has a configured RPC. Ask Re why the bridge serves a different [Tempo token](https://explore.tempo.xyz/address/0x20c000000000000000000000e09a4cfec804f102) from the one in its docs.

### Collateralization

- **Onchain:** about $33.6M, or 21% of all reUSD, almost all of it [sUSDe](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x295F67Fdb21255A3Db82964445628a706FBe689E). The [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) holds $29.0M and the [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) held $4.6M on December 21. The [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) that refills the vault is empty. Re's policy is to keep [50% of peak deposits](https://docs.re.xyz/products/risks) onchain for redemptions.
- **Offchain, as reported:** the [reserve feed](https://data.chain.link/feeds/avalanche/mainnet/re-reserves) shows $220M for the whole protocol, not reUSD alone. With about $47M of protocol-wide onchain reserves it exceeds the value of all reUSD ($159M) and [reUSDe](https://etherscan.io/token/0xdDC0f880ff6e4e22E4B74632fBb43Ce4DF6cCC5a) ($30M), but money in the trusts also secures insurance claims.
- **Not all of it is in trusts:** about $20.4M of that figure is [sUSDe in an undisclosed wallet](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x8979e976d211fd9ab99a1f769b7e0e0645fb80a8). Its balances match five large feed moves since April to within about 0.5% (counting a second wallet, now empty, in April and May). For example, the feed rose $64.8M when the wallet [received](https://etherscan.io/tx/0xcabb5cfedd5fcb50c2b4cc04c0360fae58ad6dbd96858922831e01bd1e047675) sUSDe and USDC worth that much on October 14, and fell $35.0M when it [returned](https://etherscan.io/tx/0xa1539d7e4d63e6d2fd0b51813bcb9f442fbecdaed7082856bec133822c19c830) $35.0M on December 18. [Re's own data](https://api.re.xyz/tvl/offchain_capital/history) moved the same $35.0M from offchain to [onchain capital](https://api.re.xyz/tvl/onchain_capital/history) that day. It is also a route offchain: $95.4M of USDC has left through it since April.
- **Legal claim:** depositors' money reaches the reinsurer through [Principal-at-Risk Notes](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/audits-attestations-custody-structure). The notes are unsecured, carry no guarantee and rank below policyholder claims. They mature on April 2, 2031, can be extended by up to five years, and can defer coupons. Token holders have no direct claim on the trust assets and would be [unsecured creditors](https://storage.googleapis.com/re-files-production/docs/ppm_v2.pdf) of the token issuer in an insolvency.
- **Note size:** Re documents a $100M note program, well below the $220M reported offchain. `TODO`: ask Re what instrument covers the rest, and for the address of the note registry its docs mention.
- **Loss order:** Re's capital ($77M) absorbs losses first, then reUSDe, then reUSD. Re's [own stress model](https://docs.re.xyz/capital-stack-and-loss-waterfall/loss-waterfall-order) puts reUSD losses at a combined ratio (claims and expenses over premiums) above 115%, with a 0.9% probability. The model's assumptions are not published.

### Provability

- **Offchain reserves:** one firm, The Network Firm, attests the balances, and the [Chainlink feed](https://data.chain.link/feeds/avalanche/mainnet/re-reserves) republishes them daily on Avalanche. Chainlink labels the feed non-value-securing, and no Ethereum reUSD contract reads it. The last full public report is from October 2025. Re describes the figure as [offchain reserve and Section 114 trust balances](https://docs.re.xyz/products/smart-contracts#reserves-attestation) and does not disclose that it includes sUSDe held in a wallet.
- **Trust details:** the reinsurer names [Truist Bank and Computershare](https://www.coverre.com/) as trustees. The insurers it covers are the sole beneficiaries and can withdraw claims money without its approval, so depositors' capital can leave the trusts without Re's consent. How much sits with each trustee is not published.
- **Price:** Re calculates it offchain and publishes it daily. See [Programmability](#programmability) for the onchain limits.

## Liquidity Risk

- **Normal exit:** open but thinly funded. [Instant redemption](../flows/re-reusd.yaml#redeem-instant) pays sUSDe from the [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147), which was empty from December 14 until Re [deposited $7.0M](https://etherscan.io/tx/0x1db0e8bc6065b450d8e0859ae7cea008eb627640a64517d9e2eb3c4b772130aa) on December 21. Holders took $2.4M in the first six minutes, leaving $4.6M at 16:12 UTC. [Refills](../flows/re-reusd.yaml#reserves-refill) are manual and follow no schedule: Re made [more than 40 since October 2025](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8), up to 60 days apart. The fee is 0.25%, [raised from 0.06%](https://etherscan.io/tx/0x7f698cad679863f564112f6a429e644229120c1b186ead88f7db528fbfc86ab4) with no onchain delay about 20 minutes before this refill.
- **Under stress:** Re dropped its planned pro-rata queue and says it will [fund instant redemptions](https://cryptonews.net/news/market/33901073/) as capital is released, with no amounts or dates. That favors whoever redeems first. The [limits](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) are set from peak reserves, not current ones, and allow $16.5M per wallet per day in redemptions of up to $1M, so one approved wallet could empty the vault. Re's [offering memorandum](https://storage.googleapis.com/re-files-production/docs/ppm_v2.pdf) leaves redemptions to its directors' sole discretion.
- **Other way out:** [DEX sales](../flows/re-reusd.yaml#redeem-secondary), mainly [Fluid reUSD/USDT](https://defillama.com/protocol/fluid-dex) with $25.3M of TVL. [KyberSwap](https://kyberswap.com/) quotes on December 21 were 0.31% below NAV for 5M reUSD, but payouts stop at about $8.2M however much is sold. Liquidations of the [$44M of reUSD and PT-reUSD collateral](https://defillama.com/protocol/morpho) on Morpho would compete for that depth.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** two addresses that count as single keys can each cause a material loss with no delay.

- **Unbacked minting through X Layer.** The [deployer EOA](https://www.oklink.com/x-layer/evm/address/0x000000661BACe948bB5835EeC8f5307C2969fD0C) that owns the X Layer [bridge pool](https://www.oklink.com/x-layer/evm/address/0x64189b9bb623f16df64a73fd4d0cc36e8fc60f80) can replace the pool's [router](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465#code) and its limits, mint reUSD there without backing, and bridge it to Ethereum. Ethereum accepts 1.1M reUSD from that lane at once and about 1.1M per hour after that. The Governance Safe can shut the lane without delay, but only after noticing. All holders are diluted, and DEX pools and lenders that take reUSD are exposed first.
- **Taking $20.4M of reserves.** The [undisclosed reserve wallet](https://etherscan.io/address/0x8979e976d211fd9ab99a1f769b7e0e0645fb80a8) is an EOA holding [16.2M sUSDe](https://etherscan.io/token/0x9D39A5DE30e57443BfF2A8307A4256c8797A3497?a=0x8979e976d211fd9ab99a1f769b7e0e0645fb80a8), equal to 13% of all reUSD. It may belong to a custodian, but no provider, signing threshold or owner is published for it. It is missing from [Re's contracts page](https://docs.re.xyz/products/smart-contracts) and from the 15 wallets in the [2025 procedures report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf).

**Next weakest:** three of five key holders of the [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) can send its $29.0M anywhere, and the [Governance Safe (3/5)](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) can do the same with the RedemptionVault's $4.6M. Neither has an onchain allowlist, cap or delay. [Redemptions Config](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) and the [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) also count as EOAs, because the first has no independent link to its MPC provider and the second no documented threshold. The first can take at most a 10% fee from redemptions. The second can send away any refill passing through it; the $7.0M spent about 20 minutes there on December 21.

Contract control on Ethereum is stronger. A 48h [Timelock](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93), proposed to by the Governance Safe, controls upgrades, minters, custodians and bridge lanes. Protocol redemption can be paused, or blocked by KYC removal. The [token](https://etherscan.io/address/0xb5276c436f65913cd5332de745d04fedeb4a21d4#code) has no transfer freeze, though the [next audited version](https://sherlock-files.ams3.digitaloceanspaces.com/reports/2026.11.24%20-%20Final%20-%20Re.xyz%20Collaborative%20Audit%20Report%201795539942.pdf) adds a blacklist. Any minter can burn a holder's balance, so a new minter is a seizure path behind the same 48h delay.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Mint unbacked reUSD on X Layer and bridge it | [Deployer EOA](https://www.oklink.com/x-layer/evm/address/0x000000661BACe948bB5835EeC8f5307C2969fD0C) via the [X Layer pool](https://www.oklink.com/x-layer/evm/address/0x64189b9bb623f16df64a73fd4d0cc36e8fc60f80) | No delay; Ethereum inflow 1.1M, then ~1.1M per hour | Dilution of all reUSD |
| Move undisclosed reserves | [Reserve wallet](https://etherscan.io/address/0x8979e976d211fd9ab99a1f769b7e0e0645fb80a8) (EOA, unattributed) | None onchain | $20.4M |
| Move custody reserves | [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) (3/5 MPC, unvalidated) | None onchain | $29.0M |
| Move redemption reserves | [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) (EOA; threshold undocumented) | None onchain | Empty; every refill passes through it |
| Set instant-redemption fees (≤10%), fee recipient, limits and payout token | [Redemptions Config](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) (EOA; unattributed MPC) via [AccessManager](https://etherscan.io/address/0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8) | No delay; bounded by the redeemer's `minPayout` and Timelock-set [PriceRouter](https://etherscan.io/address/0xFe76cF5eD606593fB7764f33627B8D7E0f9Fab66) feeds | Up to 10% of amounts redeemed |
| Withdraw the vault to any address | [Governance Safe (3/5)](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) | No delay | $4.6M, and any refill |
| Raise the reUSD price | Governance Safe (3/5) via [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) | No delay; +1.5% per 4h, up to $2.00 | Redemptions, and lenders that price reUSD from this NAV |
| Lower the reUSD price | Governance Safe (3/5) via NAVOracle | 24h delay; one cut can take it to near zero | Redemption value, and liquidations at lenders that use this NAV |
| Raise bridge mint limits | Governance Safe (3/5) on the [CCIP pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) | No delay; also needs a forged or unbacked inbound message | Dilution of all reUSD |
| Upgrade contracts, add minters (who can also burn balances) or custodians | Governance Safe (3/5) via [Timelock](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) | 48h delay | All deposits |
| Withdraw trust capital to pay claims | [Insurers covered by Cover Re](https://www.coverre.com/), as sole beneficiaries | None; no approval from Cover Re needed | About $200M protocol-wide |

**Emergency roles:** a [guardian EOA](https://etherscan.io/address/0x07e5faC51aD770e23F5399d51070647E16e75F4F) can pause redemptions and price updates, close deposits and remove KYC providers; it cannot move funds or upgrade.

> **MPC quorum needs validation:** the [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) is treated as 3-of-5 based on [Re's contracts page](https://docs.re.xyz/products/smart-contracts#custody-and-sweeps), which says idle balances are swept to Fireblocks custody with a 3-of-5 MPC. The Network Firm's [procedures report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) ties the address to Fireblocks but did not test the threshold. This can't be confirmed onchain. Validation: `TODO: ask the team for proof of the signing threshold and transaction policy`. If the quorum is below 3 signers, the Total centralization gate applies to this wallet too.

`TODO`: ask Re who controls the undisclosed reserve wallet and the Redemption Reserves Custodian, and for third-party Fireblocks attribution of Redemptions Config.

### Programmability

- **Price:** Re's offchain calculation reaches the [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) daily through a Chainlink workflow that the Governance Safe owns. Code limits automated updates to +0.5% each and 2% per 14 days, and never lets them lower the price.
- **Manual steps:** custody transfers, vault refills, offchain deployment and redemption windows all depend on Re's operators. Deposits and funded instant redemptions run onchain.

### External Dependencies

- **Reinsurer and trusts:** [Cover Reinsurance SPC](https://docs.re.xyz/getting-started-with-re/re-and-cover-re), licensed in Cayman, receives the offchain capital. Its claims experience and regulator decide how much comes back, and when.
- **Chainlink CCIP:** authorizes mints on 13 lanes. A forged message, or a compromised pool on another chain, could mint reUSD within the rate limits above.
- **Chainlink data delivery:** brings Re's daily price onchain; the value is Re's own, not an independent Chainlink price.
- **Fireblocks:** documented as holding the keys for the main custody wallets.
- **Ethena:** sUSDe is 98% of reUSD's onchain reserves, about a quarter of protocol-wide reserves, and the payout token for redemptions. Payouts are priced with Chainlink's [sUSDe/USD feed](https://data.chain.link/feeds/ethereum/mainnet/susde-usd), which Chainlink rates low market risk.

## Operational Risk

CEO Karn Saroya is public and previously founded Cover and Stylekick, and underwriting is led by [James Norris](https://www.reinsurancene.ws/re-appoints-james-norris-as-chief-underwriting-officer/), with over 30 years of experience. Resilience (BVI) Ltd [issues the token](https://storage.googleapis.com/re-files-production/docs/token_agreement_reUSD_v2.pdf), and the reinsurer is regulated by the Cayman Islands Monetary Authority. Documentation is broad, but parts lag the contracts: it describes manual price updates as delayed when the Safe can make them immediately, still says the Safe can bypass the Timelock on deposit contracts (that role was revoked), and omits the X Layer deployment and a wallet holding $20.4M. Re kept redemptions open through the November–December wave until funds ran out.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Timelock](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) | `CallScheduled`, `MinDelayChange`, `RoleGranted` | Any event | Hourly |
| [X Layer bridge pool](https://www.oklink.com/x-layer/evm/address/0x64189b9bb623f16df64a73fd4d0cc36e8fc60f80) | `DynamicConfigSet`, `ChainAdded`, `RemotePoolAdded`, `RateLimitConfigured`, `OwnershipTransferred` | Any event; `OwnershipTransferred` to the Timelock clears this path | Every block |
| [Plasma deposit contract](https://plasmascan.to/address/0xd9e8fe8c23480588f986b69dd5b5301c4235f8cf) | `Unpaused` | Any event; it activates the EOA price setters | Every block |
| [Undisclosed reserve wallet](https://etherscan.io/address/0x8979e976d211fd9ab99a1f769b7e0e0645fb80a8) | sUSDe, USDC `Transfer` | Any outflow not to the ICL Custodial Wallet | Every block |
| [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) | sUSDe, USDe, USDC, USDT `Transfer` | Outflow over $1M, or any new destination | Every block |
| [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) | sUSDe `Transfer` | Any transfer not to the RedemptionVault | Every block |
| [Redemptions Config](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) on [InstantRedemption](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) and [PayoutTokenRegistry](https://etherscan.io/address/0xf788624278Dc0D5b4e494F834932e6938AA2Bdc3) | `FeeUpdated`, `FeeVaultSet`, `LimitsUpdated`, `RedemptionRangeUpdated`, `PayoutTokenSwitched`, `TokenConfigured` | Any event | Every block |
| Governance Safe powers on [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147), [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) and the [CCIP pool](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) | `Withdrawn` not from InstantRedemption, `NAVForceUpdated`, `MarkdownApplied`, `RateLimitConfigured` | Any event | Every block |
| [Governance Safe (3/5)](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) signers | `AddedOwner`, `RemovedOwner`, `ChangedThreshold`, `EnabledModule`, `ChangedGuard` | Any event | Every block |
| Guardian powers on [InstantRedemption](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) and [ICL](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093) | `Paused` | Any event | Every block |
| [RedemptionVault](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) | sUSDe `balanceOf()` | Any refill; balance under 1% of supply | Hourly |
| [Reserve feed (Avalanche)](https://snowscan.xyz/address/0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607) | `latestRoundData()` | Older than 48h, or a 5% drop without a matching inflow to the custody wallet | Daily |
| [NAVOracle](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) | `getCurrentNAV()` | No update for 36h | Hourly |
| [Fluid reUSD/USDT](https://defillama.com/protocol/fluid-dex) | Pool TVL and a 5M reUSD quote | TVL under $10M, or a discount over 1% | Hourly |

---

## Risk Summary

### Key Risks

- **Critical: Single-key minting.** One EOA owns the X Layer bridge pool and can mint unbacked reUSD that bridges to Ethereum at about 1.1M per hour.
- **Critical: $20.4M in an undisclosed wallet.** An EOA with no named custodian or signing threshold holds reserves that Re's feed reports as offchain backing.
- **Critical: Little money for exits.** The vault held $4.6M and DEXs pay out about $8.2M at most, against $159M of reUSD. Refills have no schedule, and the first to redeem are paid first.
- **Critical: Principal at risk offchain.** Most backing is offchain. Re's documented notes are unsecured, rank below insurance claims and can run to 2031 or later.
- **Critical: unvalidated MPC quorum.** The ICL Custodial Wallet, which holds $29.0M, is treated as 3/5 Fireblocks MPC but this can't be confirmed onchain; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).

### Key Strengths

- **Senior position.** Re's $77M of capital and the reUSDe tranche absorb losses before reUSD does.
- **Timelocked contract control on Ethereum.** Upgrades, new minters, custodians and bridge lanes wait 48 hours, giving holders notice.
- **Bounded automated price.** Daily updates cannot raise the price by more than 2% per 14 days or lower it.
- **Capital can come back.** Re paid out about 117M sUSDe from December 7 to 14 without a pause, then returned $35.0M onchain on December 18 and put $7.0M into the vault on December 21.
- **Broad review.** Three firms audited the contracts, and Grant Thornton audited the reinsurer's accounts.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Fail. The [deployer EOA](https://www.oklink.com/x-layer/evm/address/0x000000661BACe948bB5835EeC8f5307C2969fD0C) can mint unbacked reUSD through the X Layer pool with no delay, and an [unattributed EOA](https://etherscan.io/address/0x8979e976d211fd9ab99a1f769b7e0e0645fb80a8) can move $20.4M of reserves. Clearing the gate needs both fixed: the Timelock accepting the pool's ownership, and proof that the wallet meets the [MPC wallet rule](https://github.com/yearn/risk-score/blob/master/reports/README.md#mpc-wallet-rule), or return of its funds to one that does. The ICL Custodial Wallet's 3-of-5 quorum and the Redemption Reserves Custodian's threshold also still need proof.
- **Unverifiable reserves:** Pass, pending continued daily attestation by The Network Firm. The gate applies if the reserve feed goes stale or the firm stops attesting.

The gate caps the score at 5.00. The category-weighted score of 3.77 is recorded for comparison.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.5/5** - Audits 3.0, Historical 2.0. Six audits by three firms, including the current price oracle, are offset by the lack of a bug bounty and a moderately complex contract set. The token has 18 months in production at over $100M without an exploit of its own contracts.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 4.17/5** - Governance 5.0, Programmability 3.25, Dependencies 4.25. Governance follows the weakest path, an EOA that can mint through the X Layer pool and another holding $20.4M of reserves (row 5), not the 48h Timelock on Ethereum upgrades. The price is bounded onchain but calculated offchain, and refills are manual. The reinsurer, its trusts and Chainlink CCIP are all critical.

#### Category 3: Funds Management (Weight: 30%)

**Score: 4.25/5** - Collateralization 4.5, Provability 4.0. The disclosed onchain wallets cover only 21% of reUSD's value, below Re's own policy. Most of the rest is illiquid and secures insurance claims first, which places it worse than row 4, but daily attestation keeps it short of unverifiable. Provability is row 4: primarily offchain, with one attestor and an undisclosed mix of trust and wallet balances.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.25/5** - Protocol redemption is funded for about 3% of supply, and large holders cannot exit through DEXs. Sales of up to 5M reUSD at a 0.31% discount keep the score below row 5.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.25/5** - Public, experienced leadership, a regulated reinsurer and audited accounts, offset by documentation that lags the contracts and an undisclosed reserve wallet.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.5 | 20% | 0.50 |
| Centralization & Control | 4.17 | 30% | 1.25 |
| Funds Management | 4.25 | 30% | 1.275 |
| Liquidity Risk | 4.25 | 15% | 0.6375 |
| Operational Risk | 2.25 | 5% | 0.1125 |
| **Category-weighted score** | | | **3.77/5.0** |
| **Final Score** | | | **5.00/5.0** |

### Risk Tier

**Final Risk Tier: High Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [April 17, 2026](https://github.com/yearn/risk-score/pull/84) | 3.6 | Initial assessment |
| [June 21, 2026](https://github.com/yearn/risk-score/pull/262) | 3.51 | Reassessment: governance improvements (EOA PRICE_SETTER revoked; Timelock CUSTODIAN_MANAGER/UPGRADER); score held near Elevated floor after coverage/attachment review |
| [September 7, 2026](https://github.com/yearn/risk-score/pull/446) | 3.45 | Admin roles moved to the 48h Timelock on September 9. Redemption vault and custodian balances separated. Final score 3.51 → 3.45. |
| [December 21, 2026](https://github.com/yearn/risk-score/pull/627) | 5.00 | GATED on Total centralization: an EOA owns the X Layer bridge pool, and another holds $20.4M of reserves. Redemptions are thinly funded, and the offchain notes are principal-at-risk. Ungated 3.77: Governance 3.0 → 5.0, Programmability 3.5 → 3.25, Funds Management 4.0 → 4.25, Liquidity 3.75 → 4.25. |
