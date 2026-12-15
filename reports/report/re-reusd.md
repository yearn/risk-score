# Protocol Risk Assessment: Re Protocol reUSD

- **Assessment Date:** April 17, 2026 (Updated: December 15, 2026)
- **Token:** reUSD (Re Protocol Deposit Token)
- **Chain:** Ethereum (primary), multi-chain via Chainlink CCIP (Arbitrum, Avalanche, Base, BNB Chain, Katana, Ink, Plasma, Berachain, Tempo, Monad, Sei, Solana)
- **Token Address:** [`0x5086bf358635B81D8C47C66d1C8b9E567Db70c72`](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72)
- **Final Score: 3.67/5.0**
- **Snapshot:** December 15, 2026, Ethereum block [26,636,119](https://etherscan.io/block/26636119), for supply, price, reserves, custody balances, redemption state, and Safe and Timelock state. The full role and permission enumeration is from December 7, 2026, block [26,577,392](https://etherscan.io/block/26577392); event logs for the main contracts were checked from there to the December 15 block.

## Overview + Links

Re Protocol is a decentralized onchain reinsurance marketplace that tokenizes real-world reinsurance treaties, enabling DeFi participants to earn insurance-backed yields. The protocol is designed as a blockchain-native version of Lloyd's of London, connecting onchain capital with regulated reinsurance programs.

**reUSD** is the protocol's senior, yield-accruing deposit token (branded "Basis-Plus"). It is designed as the "stable core" of the Re Protocol, analogous to a tokenized money-market fund with blockchain composability.

**Yield Mechanism:**
reUSD accrues yield daily. The base rate is a **single blended rate** — a weighted average of (i) **deployed** capital earning the risk-free rate (SOFR) and (ii) **undeployed** capital capturing the Ethena USDe hedged basis trade — plus a single spread applied to the blend. The spread was **250 bps** until December 13. [Re announced](https://x.com/re/status/2131901338988826928) a **350 bps** spread effective December 13, also shown on the [reUSD product page](https://app.re.xyz/reusd).

The resulting "Applicable APY" is converted to a daily rate, and reUSD's **token price** (not quantity) increases daily. A third-party write-up cites a seven-day annualized reUSD yield of 6.82% as of October 30, 2026 ([MEXC Learn](https://www.mexc.com/learn/article/what-is-re-protocol-crypto-reinsurance-yield-explained/1)). See Funds Management → Token Mechanism for how the price is written onchain.

**Capital Deployment:**
- Users deposit admitted assets (e.g., USDC) into the Insurance Capital Layer (ICL) smart contracts and receive reUSD
- A portion of the pool is converted into cash/T-Bills held in a **§114 Reinsurance Trust Account**, providing regulatory collateral to a Cayman-domiciled partner reinsurer (licensed by CIMA under Class B(iii))
- The offchain entity issues **Surplus Notes** to the ICL, contractually locking in principal protection and an interest rate matching the Applicable APY
- Offchain balances are attested by **The Network Firm** (with read-only account access) and published through a **Chainlink Proof-of-Reserve feed on Avalanche** ("Re Offchain Reserves," proxy [`0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607`](https://snowscan.xyz/address/0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607#readContract), [data.chain.link](https://data.chain.link/feeds/avalanche/mainnet/re-reserves); `latestRoundData()` read December 15, 2026: **~$255.28M**, updated December 14, 2026 16:06 UTC). The feed is **not consumed by reUSD's Ethereum contracts**, its source is TNF's LedgerLens™ API (the same attestor), Chainlink labels it "non-value-securing," and it reports Re's offchain reserves generically rather than a reUSD-only figure. See the Chainlink usage appendix.

**Key metrics (December 15, 2026):**
- reUSD share price: `1.120015` (onchain `SharePriceCalculator.getSharePrice()`); CoinGecko ~$1.12 ([CoinGecko](https://www.coingecko.com/en/coins/re-protocol-reusd))
- Market cap: ~$159.6M; CoinGecko circulating supply ~142.71M reUSD (all chains)
- Ethereum `totalSupply()`: ~137.95M reUSD; Ethereum NAV (supply × share price): **~$154.51M**
- 24h trading volume: ~$4.83M (CoinGecko)
- TVL (DeFi Llama, includes reUSDe and Re Capital): ~$269.7M, down ~45% from the peak of ~$488.3M on November 13, 2026 ([DeFi Llama](https://defillama.com/protocol/re))
- Ethereum supply path (onchain `totalSupply()`): 215.04M (Sep 7) → 254.90M (Oct 7) → 320.41M (Nov 7) → 292.66M (Nov 21) → 281.36M (Dec 1) → 263.39M (Dec 7) → 137.95M (Dec 15)

**Links:**

- [Protocol Documentation](https://docs.re.xyz/)
- [Protocol App (reUSD)](https://app.re.xyz/)
- [Oracles documentation](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/oracles)
- [Audits, attestations and custody structure](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/audits-attestations-custody-structure)
- [DeFiLlama](https://defillama.com/protocol/re)
- [CoinGecko](https://www.coingecko.com/en/coins/re-protocol-reusd)
- [RWA.xyz](https://app.rwa.xyz/assets/reUSD)
- [Transparency Dashboard](https://app.re.xyz/transparency)
- [Backing & Redemptions (DeBank)](https://debank.com/bundles/220455/portfolio)

## Contract Addresses

### Ethereum Network

| Contract | Address |
|----------|---------|
| reUSD Token (UUPS proxy) | [`0x5086bf358635B81D8C47C66d1C8b9E567Db70c72`](https://etherscan.io/address/0x5086bf358635B81D8C47C66d1C8b9E567Db70c72) (impl. [`0xb5276c436f65913cd5332de745d04fedeb4a21d4`](https://etherscan.io/address/0xb5276c436f65913cd5332de745d04fedeb4a21d4)) |
| reUSD Insurance Capital Layer (ICL, UUPS proxy) | [`0x4691C475bE804Fa85f91c2D6D0aDf03114de3093`](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093) (impl. [`0x06d4acc104b974cd99bf22e4572f48a051e59670`](https://etherscan.io/address/0x06d4acc104b974cd99bf22e4572f48a051e59670)) |
| reUSD ICL Custodial Wallet (Fireblocks MPC, 3-of-5 per docs; EOA onchain) | [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) |
| Deposit Token Registry | [`0x73d37A98C0fCBd049BfFFfe67Bf9af36d603c0F6`](https://etherscan.io/address/0x73d37A98C0fCBd049BfFFfe67Bf9af36d603c0F6) |
| KYC Registry | [`0x82F1806AEab5Ecb9a485eb041d5Ed4940b123995`](https://etherscan.io/address/0x82F1806AEab5Ecb9a485eb041d5Ed4940b123995) |
| Decentralized Fund | [`0xF04422E68f55E7C25724128692C3063A775472f2`](https://etherscan.io/address/0xF04422E68f55E7C25724128692C3063A775472f2) |
| Share Price Calculator | [`0xd1D104a7515989ac82F1AFDa15a23650411b05B8`](https://etherscan.io/address/0xd1D104a7515989ac82F1AFDa15a23650411b05B8) |
| NAVOracle (reUSD, CRE-fed) | [`0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6`](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) |
| CREReportProvider (reUSD) | [`0x501C493635c29d5705EB3bd85A046f4B3c5E39be`](https://etherscan.io/address/0x501C493635c29d5705EB3bd85A046f4B3c5E39be) |
| Chainlink KeystoneForwarder (CRE) | [`0x0b93082D9b3C7C97fAcd250082899BAcf3af3885`](https://etherscan.io/address/0x0b93082D9b3C7C97fAcd250082899BAcf3af3885) |
| LegacyConsumerSinkAdapter | [`0xe888DF3218E070fAe8D90d2bA6fCAc5520217484`](https://etherscan.io/address/0xe888DF3218E070fAe8D90d2bA6fCAc5520217484) |
| NAVConsumer (legacy sink; Chainlink Functions automation disabled) | [`0x84d4eaeb10f9e57b67622f667c6c13e22fa4b2b6`](https://etherscan.io/address/0x84d4eaeb10f9e57b67622f667c6c13e22fa4b2b6) |
| Redemption Reserves Custodian (Fireblocks MPC, threshold not documented; EOA onchain) | [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) |
| Daily Instant Redemption Vault (`RedemptionVault`) | [`0x5C454f5526e41fBE917b63475CD8CA7E4631B147`](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) |
| InstantRedemption (fee + limits) | [`0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40`](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) |
| Instant Redemption Interaction | [`0x8aEb9453EF22Cb38abC7a3Af9c208F65C1BfE31e`](https://etherscan.io/address/0x8aEb9453EF22Cb38abC7a3Af9c208F65C1BfE31e) |
| PayoutTokenRegistry | [`0xf788624278Dc0D5b4e494F834932e6938AA2Bdc3`](https://etherscan.io/address/0xf788624278Dc0D5b4e494F834932e6938AA2Bdc3) |
| Chainlink CCIP `BurnWithFromMintTokenPool` 2.0.0 (reUSD) | [`0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465`](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) |
| Chainlink CCIP `TokenAdminRegistry` | [`0xb22764f98dD05c789929716D677382Df22C05Cb6`](https://etherscan.io/address/0xb22764f98dD05c789929716D677382Df22C05Cb6) |
| Share Token Minter/Burner (LayerZero wrapper; no `MINTER_ROLE`) | [`0x0dFb42aa18CEeD719617cd554304F6cA412A6b18`](https://etherscan.io/address/0x0dFb42aa18CEeD719617cd554304F6cA412A6b18) |
| ReMintBurnAdapter (LayerZero OFT; inactive mint path) | [`0x2BB4046022B9161f3F84Ad8E35cac1d5946e0e85`](https://etherscan.io/address/0x2BB4046022B9161f3F84Ad8E35cac1d5946e0e85) |
| Redemption Reserve Calculator | [`0x7E499842E7634cce793FFD5D44383BB4a2F086e0`](https://etherscan.io/address/0x7E499842E7634cce793FFD5D44383BB4a2F086e0) |
| PriceRouter | [`0xFe76cF5eD606593fB7764f33627B8D7E0f9Fab66`](https://etherscan.io/address/0xFe76cF5eD606593fB7764f33627B8D7E0f9Fab66) |
| SharePriceOracle (reUSD PriceFeed) | [`0x0764BFa862164D28799F31e7e1e7206F5177B6bB`](https://etherscan.io/address/0x0764BFa862164D28799F31e7e1e7206F5177B6bB) |
| SimpleOracle (sUSDe PriceFeed wrapper) | [`0xb6aD3633cB3FAfed3D375d8c64240f122E19fB4D`](https://etherscan.io/address/0xb6aD3633cB3FAfed3D375d8c64240f122E19fB4D) |
| Chainlink sUSDe/USD aggregator | [`0xFF3BC18cCBd5999CE63E788A1c250a88626aD099`](https://etherscan.io/address/0xFF3BC18cCBd5999CE63E788A1c250a88626aD099) |
| AccessManager (OZ v5) | [`0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8`](https://etherscan.io/address/0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8) |
| Governance Safe (3-of-5) | [`0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd`](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) |
| Timelock Controller (48h) | [`0x69dDEa332723cF5407151aAF68B9b076557FCA93`](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) |

### Protocol Controls (Ethereum)

MPC providers and thresholds come from Re's [contracts page](https://docs.re.xyz/products/smart-contracts) and cannot be verified onchain (MPC signer sets are offchain); see Funds Management → Collateralization for how the custody wallets are treated. Onchain-verified at the December 7 block, with the Safe owner set, threshold, and Timelock delay rechecked on December 15:

- The **Governance Safe** [`0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd`](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) is a 3-of-5 Safe (no modules, no guard; no owner or threshold change since September 7, 2026; nonce 62 → 92). It holds `PROPOSER_ROLE` and `CANCELLER_ROLE` on the Timelock and several **zero-delay** AccessManager roles (see the permission table below).
- The **Timelock** [`0x69dDEa332723cF5407151aAF68B9b076557FCA93`](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) has `getMinDelay() = 172800` (48h); its only `EXECUTOR_ROLE` holder is EOA [`0x4BFea59b948a1a0FAC3C8C40BfD86E0e740738F3`](https://etherscan.io/address/0x4BFea59b948a1a0FAC3C8C40BfD86E0e740738F3) (open execution is disabled). It is the sole verified `DEFAULT_ADMIN_ROLE` holder on reUSD, ICL, SharePriceCalculator, NAVConsumer, KYC Registry, and Deposit Token Registry; it holds `UPGRADER_ROLE` on reUSD and ICL, `CUSTODIAN_MANAGER_ROLE` on ICL, ownership of the CCIP pool, the CCIP `TokenAdminRegistry` administrator slot for reUSD, and is the **sole `ADMIN_ROLE` holder of the AccessManager** (the Safe's AccessManager admin role was revoked through the Timelock, [tx `0xa1ee8c0c…4cb7`](https://etherscan.io/tx/0xa1ee8c0cace2eccd8829cdfb4d1164b0f978c9c59b4bbbc881ed4d3ae9ab4cb7), September 15, 2026).
- The **AccessManager** [`0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8`](https://etherscan.io/address/0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8) is the `authority()` of InstantRedemption, RedemptionVault, PriceRouter, NAVOracle, and CREReportProvider, and holds `ADMIN_ROLE` on NAVConsumer and `OPERATOR_ROLE` on ICL (so those functions are called through `AccessManager.execute`). Every managed target has a 48h target-admin delay.

| Role | Holder | Onchain authority (verified) | Permissions |
|------|--------|------------------------------|-------------|
| Governance Safe (3-of-5) | [`0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd`](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd) | Timelock PROPOSER + CANCELLER; AccessManager roles with **0 execution delay**: `eth.emergency` (RedemptionVault `emergencyWithdraw`, NAVOracle `forceNAVUpdate` / `enterProtectionMode` / `exitProtectionMode` / `rearmProtectionEntry` / `applyMarkdown`), `eth.pause`, `NAV_PAUSER`, `NAV_OPS`, `ICL_OPS`, `ICL_GUARDIAN`, `KYC_REMOVE`, `PRICE_FEED_REMOVER_ROLE` (PriceRouter `removePriceFeed`, since [December 8](https://etherscan.io/tx/0x5bdf53c28b8397910224c4ae05e024a2bafdd5c1940f6fa47d56679b0856ca8e)); delayed roles `NAV_CONFIG` (24h), `NAV_RECEIVER_CONFIG`, `ICL_CONFIG`, `KYC_ADD` (48h). Also CCIP pool `rateLimitAdmin` and CRE workflow owner. | Queues all Timelock actions; emergency withdraw from the vault; bounded NAV force-updates; pause; CCIP rate limits |
| Timelock Controller | [`0x69dDEa332723cF5407151aAF68B9b076557FCA93`](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93) | See above | Upgrades, role grants (incl. `MINTER_ROLE`), custodian registry, CCIP lanes, `PriceRouter.setPriceFeed`, AccessManager administration — all 48h |
| Timelock executor | [`0x4BFea59b948a1a0FAC3C8C40BfD86E0e740738F3`](https://etherscan.io/address/0x4BFea59b948a1a0FAC3C8C40BfD86E0e740738F3) | EOA; `EXECUTOR_ROLE` | Executes queued operations after 48h |
| Redemptions Admin | [`0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8`](https://etherscan.io/address/0xEE16bE0374f2eFb34218affC1a8EbEe9310c47f8) | EOA (MPC 3-of-5 per docs); AccessManager role `11723228863651074278`, 0 delay | InstantRedemption `updateFee` (capped at 10%), `updateLimitPercentages`, `updateRedemptionRange`, `setFeeVault`, `updateHighWatermark`; PayoutTokenRegistry `setTokenConfig` / `emergencySwitch`; WindowRedemption `setFeeVault` / `updateMinimumRequest` |
| Pause / guardian EOA | [`0x07e5faC51aD770e23F5399d51070647E16e75F4F`](https://etherscan.io/address/0x07e5faC51aD770e23F5399d51070647E16e75F4F) | EOA; AccessManager `eth.pause`, `NAV_PAUSER`, `ICL_GUARDIAN`, `KYC_REMOVE`, global-pause role; ICL `PAUSER_ROLE` | Pause/unpause redemptions and NAV, toggle ICL deposits, remove KYC providers — liveness only |
| ICL operator EOA | [`0x99177B4E1Ec3076BE0a91511aabB9cC9aFA61989`](https://etherscan.io/address/0x99177B4E1Ec3076BE0a91511aabB9cC9aFA61989) | EOA; AccessManager `ICL_OPS`, 0 delay | ICL `withdrawToCustodian` (to Timelock-registered custodians only) |
| Redemption Reserves Custodian | [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) | EOA (Fireblocks MPC per docs, no threshold given); RedemptionVault `deposit` role | Refills the vault; holds $0 (was ~$68.67M on December 7); no onchain restriction on any balance it receives |
| Oracle Admin | [`0x49BC5A880f77247A348764DdB95951cd9212A0ee`](https://etherscan.io/address/0x49BC5A880f77247A348764DdB95951cd9212A0ee) | EOA (MPC 3-of-5 per docs); **no current role found** — its PriceRouter `setPriceFeed`/`removePriceFeed` AccessManager role was moved to the Timelock ([tx `0x325c8468…acd4e`](https://etherscan.io/tx/0x325c84689478b4266ddfae26e31dd889ca04361050944687d49c012a579acd4e), November 25, 2026) | — |
| Access Admin | [`0x80a62B72dF1136aCBc57141FB67Aa46812fECAFc`](https://etherscan.io/address/0x80a62B72dF1136aCBc57141FB67Aa46812fECAFc) | EOA (MPC 5-of-8 per docs); **not** an AccessManager admin (`hasRole(0)` = false) and no AccessManager role found | — |

### Cross-Chain Deployments

reUSD crosses chains through the Chainlink CCIP pool [`0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465`](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465). Remote tokens are the pool's `getRemoteToken()` values.

| Chain | reUSD Address | Supply (Dec 7, 2026) |
|-------|---------------|----------------------|
| Arbitrum | [`0x76cE01F0Ef25AA66cC5F1E546a005e4A63B25609`](https://arbiscan.io/address/0x76cE01F0Ef25AA66cC5F1E546a005e4A63B25609) | ~3.585M |
| Base | [`0x7D214438D0F27AfCcC23B3d1e1a53906aCE5CFEa`](https://basescan.org/address/0x7D214438D0F27AfCcC23B3d1e1a53906aCE5CFEa) | ~0.476M |
| Avalanche | [`0x180aF87b47Bf272B2df59dccf2D76a6eaFa625Bf`](https://snowscan.xyz/address/0x180aF87b47Bf272B2df59dccf2D76a6eaFa625Bf) | ~0.394M |
| BNB Chain | [`0xbA9425EC55ee0E72216D18e0ad8BBbA2553bFb60`](https://bscscan.com/address/0xbA9425EC55ee0E72216D18e0ad8BBbA2553bFb60) | ~0.001M |
| Katana | [`0xe08853433fDBC504240455e295B644E0F44c3B29`](https://katanascan.com/address/0xe08853433fDBC504240455e295B644E0F44c3B29) | ~0 |
| Ink | [`0x5BCf6B008bf80b9296238546BaCE1797657B05d6`](https://explorer.inkonchain.com/address/0x5BCf6B008bf80b9296238546BaCE1797657B05d6) | TODO (`totalSupply()`) |
| Plasma | [`0xe08853433fDBC504240455e295B644E0F44c3B29`](https://plasmascan.to/address/0xe08853433fDBC504240455e295B644E0F44c3B29) | TODO |
| Berachain | [`0xd156A8E80A6593DdAFa099F76754FdCE0F808A55`](https://berascan.com/address/0xd156A8E80A6593DdAFa099F76754FdCE0F808A55) | TODO |
| Tempo | `0x20C000000000000000000000e09A4CfEc804f102` | TODO |
| Monad | [`0xD25f563e12FF616262F8c947feC108db934F8059`](https://monadscan.com/address/0xD25f563e12FF616262F8c947feC108db934F8059) | TODO |
| Sei | [`0x0A790E1F85594e27d8eb26907Fe280F0e0F166De`](https://seiscan.io/address/0x0A790E1F85594e27d8eb26907Fe280F0e0F166De) | TODO |
| Solana | [`2uxaYT1fVrp6Fg2BrxQcyKSW91hefM6dG9krpbeDiirT`](https://solscan.io/token/2uxaYT1fVrp6Fg2BrxQcyKSW91hefM6dG9krpbeDiirT) | TODO |

On December 7, CoinGecko's ~277.55M circulating supply versus ~267.85M summed over Ethereum and the five measured remote chains implies ~9.7M reUSD on the unmeasured lanes. On December 15, supply was ~0.027M on Arbitrum, ~0.532M on Base, and ~0.394M on Avalanche.

## Audits and Due Diligence Disclosures

Re Protocol has 5 public smart-contract audit reports from Hacken, Certora, and Sherlock, plus a 2025 Agreed-Upon Procedures (AUP) report from The Network Firm for offchain reserve/custody verification and a 2026 financial-statement audit of the reinsurer entity by Grant Thornton.

### Audit / Due Diligence History

| # | Date | Scope | Firm | Key Findings | Report |
|---|------|-------|------|-------------|--------|
| 1 | Sep 2024 | Smart Contract Audit (DeFi) | Hacken | 29 findings (0 Critical, 0 High, 4 Medium, 7 Low, 18 Observations), all resolved. Centralized minting, unaudited libraries, gas risk, 42.11% branch coverage | [Hacken](https://hacken.io/audits/re-protocol/sca-re-re-defi-aug2024/) |
| 2 | Dec 2024 | Smart Contract Audit | Hacken | Follow-up audit, issues remediated | [Hacken](https://hacken.io/audits/re-protocol/sca-re-re-contracts-nov2024/) |
| 3 | Apr 2025 | NAV Oracle Audit | Hacken | Scope: the Chainlink-Functions-based `NAVConsumer` at `github.com/resilience-foundation/nav-oracle`. 8 findings, all resolved. The audited contract [`0x84d4eaeb10f9e57b67622f667c6c13e22fa4b2b6`](https://etherscan.io/address/0x84d4eaeb10f9e57b67622f667c6c13e22fa4b2b6) still holds `PRICE_SETTER_ROLE` but now acts as a legacy sink: its Chainlink Automation is disabled and it is written through `forceNAVUpdate` by the CRE path. | [Hacken](https://hacken.io/audits/re-protocol/sca-re-nav-oracle-mar2025/) |
| 4 | Sep 2025 | Re Core (comprehensive) | Certora | 13 issues identified, all addressed and fixed. Formal verification and manual review. | [Certora](https://www.certora.com/reports/re-core) |
| 5 | Oct 2025 | Agreed-Upon Procedures (reserve/custody verification; not a smart-contract audit) | The Network Firm | Independent verification of offchain operational controls and reserve attestation | [AUP Report](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) |
| 6 | Jul 15–18, 2026 | "NAV oracle stack … responsible for pricing reUSD and reUSDe onchain" | Sherlock (KupiaSec, vinica_boy) | 0 High, 1 Medium (exploitable only with an authorized NAV-submission key), 5 Low/Informational; all resolved before publication. Public materials do not name the contracts or commit reviewed; the review window matches the CRE `NAVOracle` deployment ([block 25,626,513](https://etherscan.io/block/25626513), late July 2026). Mapping the report to the deployed `NAVOracle` / `CREReportProvider` / `LegacyConsumerSinkAdapter` bytecode is TODO (Sherlock PDF scope table). | [Re Insights](https://re.xyz/insights/auditing-the-oracle-sherlock-review) |
| 7 | FY2025 (published ~Aug 2026) | Financial-statement audit (not a smart-contract audit) of **Cover Reinsurance SPC Ltd.** | Grant Thornton | Opinion on fair presentation of the reinsurer's financials, produced for exchange-listing purposes. | [Re Insights](https://re.xyz/insights/re-first-protocol-audited-financials) |

No public audit was found for the Chainlink CCIP `BurnWithFromMintTokenPool` 2.0.0 deployment beyond Chainlink's own pool code, nor for `PayoutTokenRegistry` or `RedemptionVault` as separate engagements (TODO: confirm whether they fall inside the Certora scope).

### Hacken Aug 2024 Findings (Detail)

- **Centralization**: USDRWA and ReToken contracts concentrate minting/burning in a single address
- **Unaudited Dependencies**: Protocol uses libraries/contracts without security audits
- **Gas Risk**: Iteration over large dynamic arrays risks denial of service from out-of-gas errors
- **Missing Governance Audit**: Governance code was not covered in the audit scope
- **Low Test Coverage**: 42.11% branch coverage -- deployment and basic interactions tested, multi-user interactions not thoroughly tested

### Bug Bounty

- **No bug bounty program found** for Re Protocol on Immunefi or Cantina (searched December 7, 2026); neither Re's docs nor the Sherlock review post mentions one.
- **No Safe Harbor** adoption found via [SEAL Safe Harbor Registry](https://safeharbor.securityalliance.org/)

### Known Issues

- Centralized NAV source: the value is Re's own NAV, delivered daily by a Chainlink CRE workflow owned by the Governance Safe
- `LegacyConsumerSinkAdapter` documents that the legacy NAVConsumer's `latestTimestamp` records delivery time, not source-data time, and that `NAVOracle.syncSink` can replay an old round — an acknowledged transitional risk in the contract's NatSpec
- Governance code not yet audited

## Historical Track Record

- **Production History**: Re Protocol launched in late 2022. reUSD token deployed at Ethereum [block 21,675,057](https://etherscan.io/tx/0x3094948b3dbe89f4824217e37b8667fbb4d89e18b0b426a453fe7377095c26ea) (January 2025); token inception June 12, 2025 per RWA.xyz — ~18 months in production.
- **TVL**: ~$421.4M (DeFi Llama, includes reUSDe and Re Capital); 30-day peak ~$488.3M on November 13, 2026. Re reported combined reUSD + reUSDe deposits above $400M on November 4, 2026, rising from $300M in 40 days, and >$13M of cumulative yield paid to holders ([PR Newswire](https://www.prnewswire.com/news-releases/re-protocol-tops-400-million-in-deposits-reaching-latest-100-million-milestone-80-faster-than-the-last-302928840.html)).
- **Redemption wave (Nov 7 – Dec 7, 2026)**: Ethereum supply fell from ~320.41M to ~263.39M reUSD (−18%). In those 30 days, 75.36M reUSD was burned — 68.21M through 567 `InstantRedemption` burns and 7.15M through 56 CCIP outbound burns — against 18.34M minted. Instant redemptions were not paused; the Redemption Reserves Custodian's sUSDe balance fell from ~111.91M to ~54.41M sUSDe over the same period as it refilled the vault. Onchain reserve coverage of Ethereum NAV fell to ~54.8% all-in / ~50.5% reUSD-only (see Collateralization). The cause is not established from onchain data; the window precedes the December 10, 2026 maturity of the ~$144M Pendle `PT-REUSD-10DEC2026` collateral market on Morpho.
- **Instant redemptions exhausted (Dec 7 – Dec 15, 2026)**: Ethereum supply fell a further 48%, from ~263.39M to ~137.95M reUSD. The RedemptionVault paid out ~116.98M sUSDe through `InstantRedemption`, funded by five Redemption Reserves Custodian deposits totalling ~102.39M sUSDe, of which 47.98M came from the ICL Custodial Wallet ([transaction](https://etherscan.io/tx/0x96db61ed6b039c5cd5e311caba4ef3a3f86cc2111a5fced27314b0a5f2e43e26)). Every sUSDe transfer out of the Custodian in this period went to the vault. The last payout was on [December 14, 00:00 UTC](https://etherscan.io/tx/0x19157920f8484c6a3e1035c07b4b6df8a17fd6feee17ffe4bfb27a2ec35e5994). The vault and the Custodian are now empty.
- **Written Premiums** (Re-reported): **~$500M premiums written inception-to-date** (~$310M in 2026), reinsurance provided to **~1M US policyholders** across **~40 carriers/insurance partners**, per Re's June 18, 2026 $RE token-generation-event materials ([blog.re.xyz](https://blog.re.xyz/re-tge-launch/), [GlobeNewswire](https://www.globenewswire.com/news-release/2026/05/26/3300870/0/en/Resilience-Foundation-to-Launch-The-RE-Governance-Token.html)). Cumulative *premium written*, not earned premium and not reUSD TVL; not independently verified onchain.
- **Exchange Rate History**: reUSD has appreciated from ~$1.00 to `1.120015`, ~12.0% cumulative since inception (June 2025). The CRE `NAVOracle` has recorded 140 rounds since its first round on July 27, 2026 (`1.091317`), all non-decreasing by construction.
- **Governance token launch ($RE, Jun 18, 2026)**: Resilience Foundation launched **$RE** ([`0x526526528F35AC738177003b8773B402B8Df8143`](https://etherscan.io/address/0x526526528F35AC738177003b8773B402B8Df8143), 1B total supply). No DAO/Governor contract holds any role on the reUSD contracts; admin authority remains the 3-of-5 Safe and the 48h Timelock it proposes to.
- **Incident (Aug 25, 2026) — Pendle/Morpho PT-reUSD TWAP manipulation, $36.4M liquidated**: An anonymous wallet executed 11 trades on Pendle between 04:28–04:37 UTC, converting ~$320K of SY-reUSD into >9.5M YT-reUSD, pushing the PT-reUSD price down ~3%. Morpho's 15-minute TWAP oracle on the PT-reUSD collateral market picked up the move and forced ~$36.4M of liquidations; the attacker profited an estimated ≥$360K. **Re's reUSD token and core contracts were not compromised and the Morpho market incurred no bad debt.** Sources: [CryptoTimes](https://www.cryptotimes.io/2026/08/25/morphos-15-minute-twap-oracle-exploited-in-36-4m-liquidation-attack/), [CryptoBriefing](https://cryptobriefing.com/morpho-liquidations-pendle-reusd-cascade/), [CryptoRank/Pendle statement](https://cryptorank.io/news/feed/2af08-pendle-reusd-liquidations-pt-price-drop-oracle).
- **Other incidents**: No reported security incidents, exploits, or hacks for Re Protocol's own reUSD contracts on Rekt News or the DeFi Llama hacks database. Resupply Protocol's unrelated reUSD (different token, `0x57aB1E00…`) suffered a $9.6M exploit in June 2025.
- **Peg/Price Stability**: reUSD is not a stablecoin. Its price is designed to increase monotonically; the CRE `NAVOracle` rejects any automated decrease, and a markdown requires Protection Mode plus a 24h in-contract delay.

## Funds Management

### Token Mechanism

reUSD is an **ERC-20 deposit token** that uses a **price-appreciation model** (not rebasing):
- Users deposit admitted assets (USDC) into the ICL and receive reUSD; the token price increases daily based on the Applicable APY.
- **Onchain price path (verified at the snapshot block):** a Chainlink CRE workflow delivers a daily report through the `KeystoneForwarder` [`0x0b93082D9b3C7C97fAcd250082899BAcf3af3885`](https://etherscan.io/address/0x0b93082D9b3C7C97fAcd250082899BAcf3af3885) to `CREReportProvider` [`0x501C493635c29d5705EB3bd85A046f4B3c5E39be`](https://etherscan.io/address/0x501C493635c29d5705EB3bd85A046f4B3c5E39be), which pins the forwarder, the workflow id, name, and owner (the Governance Safe) and calls `NAVOracle.submitReport` on [`0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6`](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6). `NAVOracle` fans out to its single sink, `LegacyConsumerSinkAdapter` [`0xe888DF3218E070fAe8D90d2bA6fCAc5520217484`](https://etherscan.io/address/0xe888DF3218E070fAe8D90d2bA6fCAc5520217484), which calls `NAVConsumer.forceNAVUpdate` (it holds `EMERGENCY_UPDATER_ROLE` there); `NAVConsumer` then calls `SharePriceCalculator.setSharePrice`. Example: [tx `0x8648ff50…e181`](https://etherscan.io/tx/0x8648ff50818b0b4570fb7aff309640a7689264813f2f6b066f9cc70fc1fee181) (December 7, 2026). `PRICE_SETTER_ROLE` on `SharePriceCalculator` is held only by `NAVConsumer` (full `RoleGranted`/`RoleRevoked` history checked); `EMERGENCY_UPDATER_ROLE` on `NAVConsumer` is held only by the adapter (the Safe's was revoked October 14, 2026); `NAVConsumer.automationEnabled()` is `false`.
- **Price guards live in `NAVOracle`, not `NAVConsumer`.** Because the adapter uses `forceNAVUpdate`, the legacy `NAVConsumer` 10% deviation cap (`maxDeviationBps = 1000`) is bypassed (its force path is limited only to one update per 4h). `NAVOracle` enforces: automated reports are non-decreasing, within `normalBandBps = 50` (0.5%) per write, within a velocity bucket of `maxCumulativeBps = 200` (2%) per `velocityWindow = 14 days` (immutable), observation age ≤ `stalenessWindow = 36h`, and `NAV ≤ maxNAV = 2.0` (increase-only setter). `forceNAVUpdate` is up-or-flat within `forceBandBps = 150` (1.5%), once per 4h. Decreases need `applyMarkdown`, which requires Protection Mode and a 24h in-contract `markdownDelay`. Re's [docs](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/audits-attestations-custody-structure) describe force updates as gated through "the existing AccessManager scheduled-op (delayed) flow", but onchain `AccessManager.canCall(Safe, NAVOracle, forceNAVUpdate)` returns `(true, 0)` — **the Safe can force-update immediately**.
- **Consumers of the price**: `PriceRouter` [`0xFe76cF5eD606593fB7764f33627B8D7E0f9Fab66`](https://etherscan.io/address/0xFe76cF5eD606593fB7764f33627B8D7E0f9Fab66) reads the calculator via `SharePriceOracle` [`0x0764BFa862164D28799F31e7e1e7206F5177B6bB`](https://etherscan.io/address/0x0764BFa862164D28799F31e7e1e7206F5177B6bB) and sUSDe via `SimpleOracle` [`0xb6aD3633cB3FAfed3D375d8c64240f122E19fB4D`](https://etherscan.io/address/0xb6aD3633cB3FAfed3D375d8c64240f122E19fB4D) wrapping Chainlink's `sUSDe/USD` aggregator. PriceRouter feeds (`setPriceFeed`/`removePriceFeed`) are now set by the Timelock through the AccessManager (48h target-admin delay). Pending, executable Timelock operations map `removePriceFeed` to a new `PRICE_FEED_REMOVER_ROLE` already granted to the Safe.
- **Token- and oracle/ICL-level admin**: the Timelock holds `DEFAULT_ADMIN_ROLE` on reUSD (since [Aug 10, 2026](https://etherscan.io/tx/0x6ea549c77800ce8d14aa710b3999dee0a6175b62ed9aad36a5f588e32d662254)) and on ICL, SharePriceCalculator, NAVConsumer, KYC Registry, and Deposit Token Registry (since [Sep 9, 2026](https://etherscan.io/tx/0xef2b8171d06c92f7e67d973ef562ab71fa1b73d570101a98d834303fc3a346ae)); the Safe holds none of these. Any `MINTER_ROLE` or `PRICE_SETTER_ROLE` grant is 48h Timelock-gated.
- **NAV formula**: `(Spread/365) + max[sUSDe(T)/sUSDe(T-7d) - 1 ; TBILL(T)/TBILL(T-7d) - 1] × (undeployed capital / total capital) + SOFR × (deployed capital / total capital)`. Spread = 250 bps until December 13, 2026, then 350 bps ([announcement](https://x.com/re/status/2131901338988826928)).

### Capital Deployment

1. **Onchain**: a portion of deposits is held as onchain backing — ~0.65% of Ethereum NAV for reUSD at the snapshot (see Collateralization), nearly all at the ICL Custodial Wallet. The Redemption Reserves Custodian and the Redemption Vault are empty.
2. **Offchain (§114 Trust)**: Remainder deployed offchain into U.S.-domiciled §114 Reinsurance Trust Accounts, providing admitted collateral for the partner reinsurer's insurance programs
3. **Surplus Notes**: The offchain entity issues legally binding surplus notes back to the ICL, contractually guaranteeing principal protection and the Applicable APY interest rate
4. **Yield Sources**: Delta-neutral ETH strategy (Ethena basis trade) or T-Bills, plus protocol spread from reinsurance premiums

### Reinsurance Portfolio (summary)

Re reinsures a diversified book of U.S. insurance programs. Per Re's public materials and a May 2026 press release ([GlobeNewswire](https://www.globenewswire.com/news-release/2026/05/26/3300870/0/en/Resilience-Foundation-to-Launch-The-RE-Governance-Token.html)) and the June 2026 TGE materials, the book spans **~40 carriers / insurance partners** and **~1M policyholders**, with **inception-to-date premiums written of ~$500M** (~$310M of it written in 2026). The premium base is a **multiple of reUSD TVL** — Re cites roughly **7:1 authorized leverage** of premium to capital. Re classifies the book as "low-volatility" and claims a ~92% combined ratio over 2022-2024 with no capital impairment. Re's own modeled loss ladder (LP memo) ties combined-ratio levels to probabilities of the portfolio reaching them: **105% → 3.9%** (Re Capital attaches), **110% → 1.9%** (reUSDe attaches), **115% → 0.9% (reUSD attaches)**, **135% → 0.03%** (deep stress). **All portfolio composition, carrier/policyholder counts, leverage, combined-ratio, ROE, pipeline, and stress-testing figures are sourced from Re's own materials — none are independently verified onchain.**

### Capital Structure: reUSDe (Mezzanine / Second-Loss Tranche)

reUSDe is the protocol's **mezzanine / second-loss** tranche ([docs](https://docs.re.xyz/products/about-reusde)). Per Re's loss waterfall, the **first-loss buffer is Re Capital (the reinsurer's own equity)**; reUSDe absorbs losses only after reinsurer equity is exhausted; reUSD is the senior, last-to-be-impaired layer. reUSDe earns the **risk-free/SOFR rate plus a fixed 850 bps spread** (vs +250 bps for reUSD) per [docs.re.xyz](https://docs.re.xyz/products/about-reusde).

**Loss waterfall** (losses absorbed in order, by portfolio combined ratio):
1. **No losses below ~105%** combined ratio.
2. **Re Capital** (~$73M, the reinsurer's equity) — **first-loss** buffer, absorbs losses in the **105–110%** band.
3. **reUSDe** (mezzanine / second-loss) — absorbs losses in the **110–115%** band, after Re Capital is exhausted.
4. **reUSD** (senior) — **starts taking losses above 115%** combined ratio, after both Re Capital and all reUSDe reserves are depleted.

Re's modeled impairment likelihoods: **105% → ~3.9%**, **110% → ~1.9%**, **115% → ~0.9% (reUSD attaches)**, **135% → ~0.03%** (deep stress). **The relevant figure for reUSD is ~0.9%.** These numbers come from a single chart in the Nov 2025 LP Memo; **the model is undisclosed** (no distributional assumptions, correlation structure, calibration window, or actuarial sign-off published) and assumes the subordinated buffer is intact at the time of stress. Treat as Re-asserted.

**reUSDe mechanics:**
- Price based on quarterly-refreshed target NAV derived from actuarial reports; compounds daily but surplus realization occurs quarterly
- Idle capital earns sUSDe basis-trade yield until called for underwriting
- Redemptions are quarterly (72h window at fiscal quarter start), pro-rata if requests exceed capacity; unfilled rolls to next quarter
- Re's public materials describe a restoration order in which later reinsurance profits first recapitalize reUSD/reUSDe before the Re Capital buffer (not verifiable onchain).
- **Issuer:** reUSD and reUSDe are issued through **Resilience Foundation Cayman LLC** (Cayman Islands Exempted Limited Guarantee Foundation Company), per Re's [Legal Disclosures](https://re.xyz/disclosure). **Resilience (BVI) Ltd is an affiliate service provider**, not the token issuer.
- reUSD is stated to be protected by subordinated assets (Re Capital + reUSDe combined); only Re Capital ~$73M is directly referenced in the LP Memo. The total subordinated buffer amount is a protocol claim.

### Accessibility

- **Deposits**: KYC/AML required (via SumSub and Chainalysis), because part of protocol capital is deployed with a CIMA-regulated Cayman reinsurer.
- **KYC on redemption — enforced onchain**: every redemption entrypoint on the Interaction contract [`0x8aEb9453EF22Cb38abC7a3Af9c208F65C1BfE31e`](https://etherscan.io/address/0x8aEb9453EF22Cb38abC7a3Af9c208F65C1BfE31e) (`redeemInstant`, `submitWindowRequest`, `adjustWindowRequest`, `claimWindowPayout`) reverts with `KYCRequired` for non-approved callers, and `InstantRedemption._processRedemption` repeats the check. A KYC revocation blocks protocol redemption; DEX sales remain possible.
- **reUSD — Instant Redemption**: `redeemInstant(uint256 shares, uint256 minPayout)` on the Interaction contract delegates to `InstantRedemption` [`0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40`](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40). Atomic settlement; **payment comes only from `vault.withdraw`** on the RedemptionVault. Parameters at the snapshot: `minRedemption = 0.01 reUSD`, `maxRedemption = 1,000,000 reUSD`, `dailyLimitBps = 2000` (20% of capacity), `userLimitBps = 1000` (10% per wallet), `feeBps = 6` (0.06%; code cap `MAX_FEE_BPS = 1000`), `dayPayoutToken = sUSDe`, `paused = false`. `getTotalCapacity()` = ~1.73 sUSDe (vault and custodian both empty), so **instant redemption has no capacity**; `highWatermark` ~164.51M.
- **reUSD — Windowed Redemption**: once the instant buffer is exhausted, Re's docs say redemptions move to a pro-rata queue, with proceeds claimable for two months. **The queue was not operational at the snapshot.** The gateway points to `WindowRedemption` [`0xb5930ad554f9da6783a3dd259a111e9d1bd85b75`](https://etherscan.io/address/0xb5930ad554f9da6783a3dd259a111e9d1bd85b75), which does not hold `MINTER_ROLE` (needed to burn reUSD), and no window has been opened. A Timelock batch scheduled on December 12 ([transaction](https://etherscan.io/tx/0xd3e293129d0341b837d2b3d087b8357e237ad101816bc7af7383217b3e5644ca)) would switch the gateway to a new [verified](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175#code) `WindowRedemption` [`0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175`](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175) and grant it `MINTER_ROLE`. It became executable on December 14 at 22:53 UTC and had not been executed at the snapshot.
- **reUSDe**: no instant redemption; quarterly 72h request windows, an actuarial gate (≤10 business days), pro-rata payouts against Available Surplus, unfilled balances roll forward ([docs](https://docs.re.xyz/products/about-reusde)).
- **DEX Trading (Re reUSD only, DeFi Llama yields API filtered by underlying token)**: Fluid reUSD/USDT ~$25.28M; Curve reUSD/sUSDe ~$2.25M and reUSD/USDC ~$0.02M on Ethereum; Fluid reUSD/USDC ~$3.50M on Arbitrum. Pools labelled reUSD/scrvUSD, reUSD/sfrxUSD, reUSD/fxUSD, reUSD/sDOLA are **Resupply Protocol's reUSD** and are excluded.
- **Not available to U.S. persons**
- **Fees**: Redemption fee 6 bps onchain ([docs](https://docs.re.xyz/products/about-reusd)); the Redemptions Admin EOA can raise it to at most 10% without delay, but each redemption is protected by the caller's `minPayout`. RWA.xyz reports 0.18% subscription and redemption fees — discrepancy may reflect different fee tiers or methodology. Hacken finding F-2024-5214 ("Unclaimed Deposit Fees Unaccounted For") indicates a small deposit-fee mechanism.

### Collateralization

- **Onchain reserve target**: Re's public materials describe a target of ≥50% of deposits kept in onchain backing.
- **Onchain reserves at the December 15 block, against the AUP address list**: The Network Firm's Oct-2025 AUP lists **15 Fireblocks-MPC-controlled addresses** for Re's supporting assets ([`AUP-Report-2025.pdf`](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf), Procedure 3). USDC / USDT / USDe / sUSDe / BUIDL balances on Ethereum:

| # | AUP-listed address | Type (Ethereum) | USD value | Share | Dec 7 value |
|---|---|---|---|---|---|
| 1 | [`0xd4374008c88321Eb2e59ABD311156C44B25831e9`](https://etherscan.io/address/0xd4374008c88321Eb2e59ABD311156C44B25831e9) reUSDe ICL custodian | MPC wallet (EOA onchain) | **$12.82M** (sUSDe $12.68M + USDe $0.15M) | 92.0% | $12.74M |
| 2 | [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) reUSD ICL Custodial Wallet | MPC wallet (EOA onchain) | **$1.00M** (USDC $0.46M + sUSDe $0.40M + USDe $0.13M + USDT $0.02M) | 7.2% | $61.55M |
| 3 | [`0xE1886BE2bA8B2496c2044a77516F63a734193082`](https://etherscan.io/address/0xE1886BE2bA8B2496c2044a77516F63a734193082) reUSDe ICL (proxy, same implementation as reUSD ICL) | Contract | $0.11M | 0.8% | $0.11M |
| 4 | [`0x4691C475bE804Fa85f91c2D6D0aDf03114de3093`](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093) reUSD ICL | Contract (proxy) | ~$3K | — | ~$2K |
| 5 | [`0x5C454f5526e41fBE917b63475CD8CA7E4631B147`](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) Daily Instant Redemption Vault | Contract (`RedemptionVault`) | **~$2** | — | $18.42M |
| 6 | [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) Redemption Reserves Custodian | MPC wallet (EOA onchain) | **$0** | — | $68.67M |
| 7-15 | [`0x19aff1C007397Bdb7f82BdA18151C28AB4335896`](https://etherscan.io/address/0x19aff1C007397Bdb7f82BdA18151C28AB4335896), [`0x4F1ff9b995472B27A6BAfEc967986F35Bf1aDaE4`](https://etherscan.io/address/0x4F1ff9b995472B27A6BAfEc967986F35Bf1aDaE4), [`0x802eDbB1Ec20548A4388ABC337E4011718eb0291`](https://etherscan.io/address/0x802eDbB1Ec20548A4388ABC337E4011718eb0291), [`0x9AB62AebAbE738AB233C447eEdCE88D1D0a61FE3`](https://etherscan.io/address/0x9AB62AebAbE738AB233C447eEdCE88D1D0a61FE3), [`0xb22a8533e6cd81598f82514a42F0B3161745fbe1`](https://etherscan.io/address/0xb22a8533e6cd81598f82514a42F0B3161745fbe1), [`0xD75Ea2fd3D00399df7b7241AB7A189085aB2eDE9`](https://etherscan.io/address/0xD75Ea2fd3D00399df7b7241AB7A189085aB2eDE9), [`0xe13292F97E38da0C64398De5E0bFc95180DE9d23`](https://etherscan.io/address/0xe13292F97E38da0C64398De5E0bFc95180DE9d23), [`0xfB602cb83c9c15b4cc49340dc9aD7a8C23754BB0`](https://etherscan.io/address/0xfB602cb83c9c15b4cc49340dc9aD7a8C23754BB0), [`0xfd4016Ea13ca8acc04A11a99702dF076A4d3B852`](https://etherscan.io/address/0xfd4016Ea13ca8acc04A11a99702dF076A4d3B852) | 9 × EOA | $0 | — | $0 |
| **Total** | | | **~$13.94M** | **100%** | **~$161.49M** |

  sUSDe valued at `convertToAssets` = `1.263627` USDe per sUSDe, assuming USDe ≈ $1. Several AUP addresses that are empty EOAs on Ethereum are contracts on other chains: [`0x802eDbB1Ec20548A4388ABC337E4011718eb0291`](https://arbiscan.io/address/0x802eDbB1Ec20548A4388ABC337E4011718eb0291) (Arbitrum), [`0xb22a8533e6cd81598f82514a42F0B3161745fbe1`](https://snowscan.xyz/address/0xb22a8533e6cd81598f82514a42F0B3161745fbe1) (Avalanche), and [`0xD75Ea2fd3D00399df7b7241AB7A189085aB2eDE9`](https://basescan.org/address/0xD75Ea2fd3D00399df7b7241AB7A189085aB2eDE9) (Base) hold `MINTER_ROLE` on the remote reUSD tokens (remote ICL-style mint paths). At AUP addresses on other chains, reads on December 15 found ~$0.53M on Base (mostly sUSDe at [`0x9AB62AebAbE738AB233C447eEdCE88D1D0a61FE3`](https://basescan.org/address/0x9AB62AebAbE738AB233C447eEdCE88D1D0a61FE3)) and ~$0.01M on Arbitrum; these are excluded from the totals above.

  **Coverage ratio: reUSD-only onchain reserves are ~$1.00M against $154.51M of Ethereum NAV, or ~0.65%** (50.5% on December 7; Re's stated target is 50%). Including the reUSDe custodian and ICL it is ~$13.94M, or ~9.0%, but those balances back reUSDe. **Almost all reUSD backing is therefore offchain**, in the §114 Trust and surplus notes. The PoR feed reports ~$255.28M, but it is not a reUSD-only figure.

  **Curve LP position, excluded above**: the ICL Custodial Wallet also holds ~1.35M LP tokens, ~65% of the Curve reUSD/sUSDe pool [`0x5C2ab69Eb2BF12A2f4572D178687Bd4660512972`](https://etherscan.io/address/0x5C2ab69Eb2BF12A2f4572D178687Bd4660512972). Its share is ~1.18M reUSD, which is Re's own token and not outside backing, plus ~0.113M sUSDe (~$0.14M). Counting that sUSDe raises reUSD-only coverage to ~0.74%. Other token balances in the four main custody and vault addresses were checked across their full transfer history; no other material asset and no sUSDe in unstaking cooldown was found.

  **reUSDe attribution of `0xd4374008…31e9`** is now onchain-verified: a Timelock operation registered it as the USDC custodian of the reUSDe ICL `0xE1886…3082` (`addCustodian`, [tx `0x53a0d4c2…2973`](https://etherscan.io/tx/0x53a0d4c243c868e30f8ae3330af3a945aad9bf12367d1413fd8334e8e8072973), October 2026).

- **Composition**: of the ~$13.94M total, ~93.8% is sUSDe, ~4.0% USDC, ~2.0% USDe, and ~0.1% USDT. The ~$1.00M attributable to reUSD is ~46% USDC and ~40% sUSDe. No BUIDL balance is held at any AUP address. Ethena is now a small exposure for reUSD; it will grow again if released capital is returned as sUSDe.

- **Custody wallets — Fireblocks MPC**: Re holds onchain reserves in wallets that look like EOAs onchain but are documented as Fireblocks MPC wallets, where a threshold of key-share holders must jointly sign. This report counts an MPC wallet as a multisig only if the provider is named, a threshold of at least 3 signers is documented for that wallet or its class, and a source other than Re ties the address to the provider.

| Wallet | Provider | Documented threshold | Independent attribution | Treated as |
|---|---|---|---|---|
| reUSD ICL Custodial Wallet [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) | Fireblocks | **3-of-5** ("Idle ICL balances are swept daily into Fireblocks custody (3-of-5 MPC)", [Re docs](https://docs.re.xyz/products/smart-contracts)) | Listed in the [AUP](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) | **3-of-5 multisig, no delay** |
| reUSDe ICL custodial wallet [`0xd4374008c88321Eb2e59ABD311156C44B25831e9`](https://etherscan.io/address/0xd4374008c88321Eb2e59ABD311156C44B25831e9) | Fireblocks | **3-of-5** (same statement) | Listed in the [AUP](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) | **3-of-5 multisig, no delay** |
| Redemption Reserves Custodian [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) | Fireblocks ("Fireblocks custody", [Re docs](https://docs.re.xyz/products/smart-contracts)) | **Not documented. TODO: Re to confirm the threshold** | Listed in the [AUP](https://storage.googleapis.com/foundation-files/AUP-Report-2025.pdf) | **EOA** |

  - **What is verified**: the AUP procedure was to *"observe Re Management access the Fireblocks blockchain-based MPC wallet"* and query the addresses. This supports the link between address and provider. It does not test the signing threshold, and the AUP disclaims operating-effectiveness testing of internal controls. The 3-of-5 quorum is documented, not verifiable onchain.
  - **What the wallets can do**: whoever meets a wallet's signing threshold can send its whole balance to any address in one transaction. No onchain delay, destination allowlist, or cap applies, and the 48-hour Timelock does not cover these wallets. Re's docs say the Fireblocks vaults are ["governed by multisig policy"](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/audits-attestations-custody-structure) but publish no transaction rules or destination whitelist.
  - **How funds reach redeemers**: the ICL Custodial Wallet sends sUSDe to the Redemption Reserves Custodian with a plain `transfer` ([example](https://etherscan.io/tx/0x96db61ed6b039c5cd5e311caba4ef3a3f86cc2111a5fced27314b0a5f2e43e26)), and the Custodian calls `deposit` on the RedemptionVault ([example](https://etherscan.io/tx/0x8f476af7fd7d1e13787eec6658e7f7338166865b45f54dd41b91ec67275403f0)). Both steps are Re's operating practice, not enforced by code.
  - **Exposure**: ~$1.00M at the reUSD ICL Custodial Wallet and $0 at the Redemption Reserves Custodian. On December 7 they held $61.55M and $68.67M. Balances will rise again if offchain capital is released and returned through these wallets.

- **Onchain buffer**: the RedemptionVault is the **only** balance that funds atomic `redeemInstant` payouts, and it is empty (~1.4 sUSDe). Refills require an operator `deposit` from the Redemption Reserves Custodian, which is also empty. The Governance Safe can move any future vault balance to any address through `emergencyWithdraw` with no delay (see Critical Permission Paths).
- **Offchain trust**: §114 Reinsurance Trust holds cash and T-Bills at banks Re does not name. Independent evidence: (a) the Oct 31, 2025 TNF AUP, (b) Grant Thornton's FY2025 financial-statement audit of Cover Reinsurance SPC Ltd., and (c) the Chainlink "Re Offchain Reserves" PoR feed on Avalanche (~$255.28M, updated December 14, 2026), which transports TNF's attestation and is not consumed by reUSD's Ethereum contracts.
- **Surplus Note protection**: Surplus notes rank junior to policyholders but contractually protect depositor principal
- **Re Capital buffer**: ~$73M subordinated **first-loss** layer ahead of reUSDe and reUSD (105–110% combined-ratio band)
- **reUSDe as backstop**: mezzanine / second-loss layer (110–115% band). reUSD's modeled loss likelihood is ~0.9% (portfolio reaching 115%).

### Provability

- **reUSD price**: written daily by the CRE → `NAVOracle` → adapter → `NAVConsumer` → `SharePriceCalculator` path (see Token Mechanism). The NAV value itself is Re's own offchain calculation; Re's docs state the CRE/CCIP wrappers "are not independent Chainlink price oracles: the value is Re's NAV". Onchain, `NAVOracle` bounds every automated write (0.5% per write, 2% per 14 days, non-decreasing, ≤ 2.0) and keeps a public round history (`getRound`), so a manipulated NAV can move the price by at most ~2% per 14 days through the automated path and +1.5% per 4h through the Safe's force path.
- **Onchain reserves**: visible at the AUP-listed addresses and the RedemptionVault.
- **Offchain reserves**: attested by The Network Firm and published through the Avalanche Chainlink PoR feed (~$255.28M, updated December 14, 2026). Caveats: same attestor (LedgerLens source), "non-value-securing," not consumed onchain, not reUSD-specific. Complemented by the Grant Thornton FY2025 financial audit of the reinsurer.
- **Insurance performance**: inherently offchain; depends on claim experience over multi-year treaty periods.
- **Minting requires backing (ICL path)**: ICL deposit paths (`deposit`, `depositFromCustodian`, `processPrestakedDeposit`) enforce `safeTransferFrom` before minting (source at [implementation `0x06d4acc104b974cd99bf22e4572f48a051e59670`](https://etherscan.io/address/0x06d4acc104b974cd99bf22e4572f48a051e59670)). The token's `mint(address, uint256)` is gated only by `MINTER_ROLE`.
- **`MINTER_ROLE` holders on Ethereum reUSD (full `RoleGranted`/`RoleRevoked` history since deployment)** — three contracts:
  1. `InsuranceCapitalLayer` [`0x4691C475bE804Fa85f91c2D6D0aDf03114de3093`](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093) — backed mint path (granted at deployment).
  2. `InstantRedemption` [`0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40`](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) — burns on redemption.
  3. **Chainlink CCIP `BurnWithFromMintTokenPool`** [`0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465`](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) — granted by the Safe on June 10, 2026 ([tx `0x183a08f4…353ae`](https://etherscan.io/tx/0x183a08f4dd66c2e99323679e344fc65019f763be828734b8d8e775ac61a5353a)); mints on inbound CCIP transfers (see Token Mint Authority below).
  - `ShareTokenMinterBurner` [`0x0dFb42aa18CEeD719617cd554304F6cA412A6b18`](https://etherscan.io/address/0x0dFb42aa18CEeD719617cd554304F6cA412A6b18) lost `MINTER_ROLE` on May 16, 2026 ([tx `0x8aa47506…0f6390`](https://etherscan.io/tx/0x8aa47506ade09ee445283762f504cf6b28a85192ac1e030ff6ea1bf3df0f6390)), and the LayerZero `ReMintBurnAdapter` does not hold it, so the LayerZero OFT path can no longer mint Ethereum reUSD.
- **Grant of `MINTER_ROLE` is timelock-gated** (token `DEFAULT_ADMIN_ROLE` = Timelock only).
- **Pending fourth `MINTER_ROLE` holder**: the executable Timelock batch described under Accessibility would grant the role to `WindowRedemption` [`0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175`](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175). The role permits minting; the contract's verified source calls only `burn` on reUSD.

#### Token Mint Authority — Chainlink CCIP

- `TokenAdminRegistry.getPool(reUSD)` returns the `BurnWithFromMintTokenPool` 2.0.0 above; the registry administrator for reUSD is the Timelock. Pool `owner()` is the Timelock (ownership accepted November 25, 2026, [tx `0x325c8468…acd4e`](https://etherscan.io/tx/0x325c84689478b4266ddfae26e31dd889ca04361050944687d49c012a579acd4e); previously the Safe). `getDynamicConfig()` returns router [`0x80226fc0Ee2b096224EeAc085Bb9a8cba1146f7D`](https://etherscan.io/address/0x80226fc0Ee2b096224EeAc085Bb9a8cba1146f7D), **`rateLimitAdmin` = Governance Safe** (no delay), fee admin unset. No advanced pool hooks and no pool-required cross-chain verifiers (`getRequiredCCVs` returns empty), so message verification is Chainlink's default DON + Risk Management Network.
- **12 supported lanes**: Solana, Katana, Ink, Arbitrum, Avalanche, Plasma, BNB Chain, Base, Berachain, Tempo, Monad, Sei. **Inbound (mint on Ethereum) is enabled on all 12 lanes with a 1.1M reUSD bucket refilling at ~305.6 reUSD/s (~1.1M/hour)**. Outbound is a 1M bucket at ~277.8 reUSD/s on Solana, Arbitrum, Avalanche, Base, Monad, and Sei, and zero capacity on the other six. A pending, executable Timelock batch ([tx `0x4b93fff1…a7e2`](https://etherscan.io/tx/0x4b93fff13f66138cd16c138930fcee750ffb314b18fb5e78f6487aacad8ca7e2), December 3, 2026) adds an X Layer lane with the same limits.
- **Remote mint authority (measured lanes)**: on Arbitrum, Base, and Avalanche the remote pool ([`0xd156A8E80A6593DdAFa099F76754FdCE0F808A55`](https://arbiscan.io/address/0xd156A8E80A6593DdAFa099F76754FdCE0F808A55), [`0x76EB70425066B4F260e23492575a5835DAf9EF46`](https://basescan.org/address/0x76EB70425066B4F260e23492575a5835DAf9EF46), [`0xd75E543C68a80A05F281aaCaD649c18661719DdD`](https://snowscan.xyz/address/0xd75E543C68a80A05F281aaCaD649c18661719DdD)) holds `MINTER_ROLE`, alongside a remote ERC1967 proxy deployed at an AUP-listed address (ICL-style backed mint path: [`0x802eDbB1Ec20548A4388ABC337E4011718eb0291`](https://arbiscan.io/address/0x802eDbB1Ec20548A4388ABC337E4011718eb0291), [`0xD75Ea2fd3D00399df7b7241AB7A189085aB2eDE9`](https://basescan.org/address/0xD75Ea2fd3D00399df7b7241AB7A189085aB2eDE9), [`0xb22a8533e6cd81598f82514a42F0B3161745fbe1`](https://snowscan.xyz/address/0xb22a8533e6cd81598f82514a42F0B3161745fbe1)) and a remote `InstantRedemption` ([`0x121e2Db2F8eeD242D7265d2e2bD9a527843f9De4`](https://arbiscan.io/address/0x121e2Db2F8eeD242D7265d2e2bD9a527843f9De4), [`0x36D954469E49E6F271f9E9a1e905c397882d9CAa`](https://basescan.org/address/0x36D954469E49E6F271f9E9a1e905c397882d9CAa), [`0x9C75C979E61f65F7A1c516E6fd6bF14B7A48B63D`](https://snowscan.xyz/address/0x9C75C979E61f65F7A1c516E6fd6bF14B7A48B63D)); full role-event history checked. Remote token `DEFAULT_ADMIN_ROLE` and `UPGRADER_ROLE` are held by per-chain 48h TimelockControllers ([Arbitrum](https://arbiscan.io/address/0x98bddEd5056C1aA6A2532F006A3c45986eaEe9E9), [Base](https://basescan.org/address/0xcE978312695C307A9810AD49Ecc74A9743e8C605), [Avalanche](https://snowscan.xyz/address/0x99C83EF05F249247312e95653764794728c63467)) whose proposer is a 3-of-5 Safe at the same address as the Ethereum Safe. The BNB Chain and Katana pools do not hold `MINTER_ROLE` on their tokens. Remote mint authority on Ink, Plasma, Berachain, Tempo, Monad, Sei, and Solana is **TODO** (no RPC enumeration this cycle).
- **Blast radius**: a forged or mis-verified inbound message (Chainlink DON + RMN failure) or an unbacked remote mint on any lane can mint Ethereum reUSD up to 1.1M immediately per lane and ~1.1M per hour thereafter; the Safe can raise these limits without delay. Unbacked reUSD would then compete for the RedemptionVault and DEX liquidity.

## Liquidity Risk

**Protocol redemption has no capacity at the December 15 snapshot.** The RedemptionVault and the Redemption Reserves Custodian are empty, and the windowed queue is not yet operational (see Accessibility). DEX sales are the only working exit.

[Re announced](https://x.com/re/status/2131901338988826928) that it was seeking to release reinsurance surplus and would open a pro-rata queue if available onchain liquidity was exhausted. [Re's redemption documentation](https://docs.re.xyz/minting-and-redemptions/redemptions) sets the queue threshold at a buffer below 1% of reUSD supply, which has been crossed. The size and timing of any release are not published (TODO).

[Re's metrics dashboard](https://app.re.xyz/metrics) showed **$16.83M** of onchain capital across the whole protocol on December 14 and **$255.25M** of offchain capital deployed into insurance and reinsurance markets. Both cover more than reUSD.

### Primary Exit Mechanisms

1. **Instant Redemption**: atomic, paid in sUSDe from the RedemptionVault within 20%/day and 10%/wallet caps. **Currently empty.**
2. **Windowed Redemption**: pro-rata against released capital. **Not yet operational**; its Timelock batch is executable but not executed.
3. **DEX Swap**: primarily Fluid reUSD/USDT on Ethereum.

### DeFi Integrations

DeFi Llama yields API, matched on Re reUSD as an underlying token (December 15, 2026):

| Protocol | Type | Notes |
|----------|------|-------|
| Fluid DEX | DEX | reUSD/USDT ~$25.34M (Ethereum); reUSD/USDC ~$0.85M (Arbitrum). |
| Fluid Lending | Lending | Ethereum ~$31.58M across three markets; Arbitrum ~$1.52M across two. |
| Curve | DEX | reUSD/sUSDe ~$2.26M; reUSD/USDC ~$0.02M; sUSG/reUSD ~$0.79M. (reUSD/scrvUSD, reUSD/sfrxUSD, reUSD/fxUSD, reUSD/sDOLA are Resupply reUSD.) |
| Uniswap v3 | DEX | reUSD/USDT ~$0.43M. |
| Morpho (direct reUSD collateral) | Lending | Two markets, ~$17.89M combined. |
| Morpho (PT-reUSD collateral) | Lending | Pendle `PT-REUSD-10DEC2026`, **~$119.22M** across two Ethereum markets, still listed after the December 10 maturity; `PT-REUSD-20MAY2027`, ~$25.86M across two. The PT-reUSD market family was affected by the Aug 25, 2026 TWAP manipulation. |
| Pendle | Yield | `PT-reUSD-20MAY2027` market ~$3.49M. |
| Euler v2 | Lending | ereUSD-1 vault ~$0.07M. |
| Convex / Stake-DAO / Beefy | Vault | sUSG/reUSD on Convex ~$0.56M and Stake-DAO ~$0.54M; Beefy Pendle vaults ~$0.20M. |

Avalanche: no Re reUSD pool appears in DeFi Llama's listings, and Avalanche reUSD `totalSupply()` is only ~0.394M, which bounds any Avalanche DEX liquidity.

### Liquidity Summary

- **DEX liquidity (Re reUSD only)**: ~$28.05M on Ethereum (Fluid reUSD/USDT ~$25.34M, Curve ~$2.28M, Uniswap v3 ~$0.43M) plus ~$0.85M on Arbitrum, **~$28.90M or ~18% of the ~$159.6M market cap**. Fluid reUSD/USDT is ~88% of the total.
- **Executable sale size** (KyberSwap aggregator quotes into USDT, December 15, 2026, against NAV of $1.120015): 100K reUSD at −0.10%, 1M at −0.11%, 5M at −0.16%. A 10M sale returned only ~$7.73M (−31%), and a 15M sale returned the same amount, so **~$7.7M is the most the DEX route pays out**. That is ~5% of market cap.
- **Curve depth is mostly Re's own**: Re's ICL Custodial Wallet owns ~65% of the reUSD/sUSDe pool, which holds ~1.82M reUSD against only ~0.17M sUSDe (~$0.22M). It offers little exit capacity.
- **24h volume (CoinGecko)**: ~$4.83M.
- **Instant redemption buffer**: RedemptionVault [`0x5C454f5526e41fBE917b63475CD8CA7E4631B147`](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147) and the Redemption Reserves Custodian [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) are both empty. `dayPayoutToken` = sUSDe; `paused` = false.
- **Stress observed**: instant redemptions ran without a pause from November 7 until the buffer ran out on December 14, while Ethereum supply fell ~57% (320.41M → 137.95M). The mechanism honored redemptions while funded and then stopped for lack of funds.
- **Onchain capital**: ICL Custodial Wallet [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) holds ~$1.00M; the ICL contract holds ~$3K.
- **KYC required**: for deposit and protocol redemption.

## Centralization & Control Risks

### Governance

- **Root of control**: the 3-of-5 Governance Safe proposes to the 48h Timelock, which holds every verified admin role over the token, ICL, price path, CCIP pool, and AccessManager (see Protocol Controls). No Safe owner or threshold change since September 7, 2026 (rechecked December 15).
- **Governance actions since September 7, 2026 (Timelock, 41 calls executed, 0 cancelled, no `MinDelayChange`)**: Safe's AccessManager admin role revoked (Sep 15); CCIP `TokenAdminRegistry` administration for $RE, reUSDe, and reUSD transferred to the Timelock and the CCIP pools' and ERC20LockBox ownership accepted by the Timelock (Nov 25); Oracle Admin EOA's PriceRouter role moved to the Timelock (Nov 25); reUSDe ICL custodian registered (Oct 14); a one-shot `SingleUseExactAmountBurner` granted and revoked `MINTER_ROLE` on **reUSDe** within one batch (Nov 2); `PRICE_FEED_REMOVER_ROLE` granted to the Safe (Dec 3) and mapped to PriceRouter `removePriceFeed` (Dec 8), so the Safe can remove a price feed without delay.
- **Pending, executable Timelock operations** (not executed at the snapshot): the windowed-redemption batch ([transaction](https://etherscan.io/tx/0xd3e293129d0341b837d2b3d087b8357e237ad101816bc7af7383217b3e5644ca), Dec 12), which grants `MINTER_ROLE` to `WindowRedemption` [`0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175`](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175) and sets it on the gateway; add the X Layer CCIP lane, configure `ReserveFeedBroadcasterV2` [`0x92422275E6b108DCD69e8522c25373a6e74fB9D7`](https://etherscan.io/address/0x92422275E6b108DCD69e8522c25373a6e74fB9D7) `broadcastLatest` for a new role holder, and register a remote receiver (Dec 3).
- **Upgrade Pattern**: UUPS / ERC1967. reUSD and ICL implementations unchanged (no `Upgraded` events since September 7, 2026); `UPGRADER_ROLE` = Timelock.
- **$RE governance token**: no DAO/Governor contract holds any role on the reUSD contracts.
- **MPC signers**: Re team members, not publicly identified. Re documents 3-of-5 for ICL custody sweeps and for the Oracle, Redemptions, and Custodian Manager wallets, and 5-of-8 for the Access Manager wallet ([contracts page](https://docs.re.xyz/products/smart-contracts)). No threshold is documented for the Redemption Reserves Custodian. All quorums are offchain and unverifiable onchain.

### Critical Permission Paths and Weakest Link

Inventory covers reUSD token, ICL, InstantRedemption, RedemptionVault, PayoutTokenRegistry, PriceRouter, SharePriceCalculator, NAVConsumer, NAVOracle, CREReportProvider, CCIP pool, AccessManager, Timelock, the reserve EOAs, and the Arbitrum/Base/Avalanche remote tokens. AccessManager state was reconstructed from its full event history (49 grants, 4 revokes, 121 target-function mappings). The inventory is from the December 7 block; balances and the changes noted above are from December 15.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Transfer reserves out of the reUSD custody wallets | [ICL Custodial Wallet](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E): Fireblocks MPC, 3-of-5 per docs. [Redemption Reserves Custodian](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8): Fireblocks MPC, threshold not documented (TODO) | Documented offchain quorum only; no onchain delay, allowlist, or cap | $1.00M / $0 (December 7: $61.55M / $68.67M) |
| Transfer reserves out of the reUSDe custody wallet | [reUSDe custodian](https://etherscan.io/address/0xd4374008c88321Eb2e59ABD311156C44B25831e9): Fireblocks MPC, 3-of-5 per docs | Documented offchain quorum only | $12.82M, backing reUSDe |
| `RedemptionVault.emergencyWithdraw(asset, to, amount)` | Governance Safe via AccessManager `eth.emergency`; `canCall` = `(true, 0)` | 3-of-5 signatures; **no delay, any recipient** | ~$2 now; any future refill ($18.42M on December 7) |
| Inflate the share price, then redeem at the inflated price | Safe via `NAVOracle.forceNAVUpdate` (`eth.emergency`, no delay) | +1.5% per call, one call per 4h, ≤ `maxNAV` 2.0; non-decreasing; redemption caps 20%/day and 10%/wallet | Vault and refill buffer, gradually (~9% per day maximum price drift) |
| Reduce reported NAV | Governance Safe via AccessManager `eth.emergency` and `NAVOracle.applyMarkdown` | Protection Mode and an enforced 24-hour in-contract delay | reUSD redemption value |
| Automated NAV write | CRE workflow (owner: Safe) → `CREReportProvider` → `NAVOracle.submitReport` | Pinned forwarder + workflow id; +0.5% per write, +2% per 14 days (immutable), non-decreasing, 36h staleness | Price drift ≤ 2% per 14 days |
| Mint reUSD via CCIP inbound | CCIP pool (`MINTER_ROLE`), Chainlink DON + RMN; remote pools/minters on 12 lanes | Inbound rate limit 1.1M bucket + ~1.1M/hour per lane; **Safe (rateLimitAdmin) can raise limits without delay**; lane changes need Timelock | Unbacked supply competing for vault + DEX liquidity |
| Grant `MINTER_ROLE` / `PRICE_SETTER_ROLE`, upgrade reUSD or ICL, change custodians, PriceRouter feeds, CCIP lanes, AccessManager roles | Timelock (proposer: Safe; executor: EOA) | 48h public delay; Safe can cancel | All deposits, after delay |
| InstantRedemption fee / limits, payout token | Redemptions Admin (MPC 3-of-5 per docs) via AccessManager, no delay | Fee ≤ 10%; users' `minPayout`; payout token must be configured and priced by PriceRouter | Per-redemption value, not reserves |
| ICL `withdrawToCustodian` | Safe or ICL operator EOA via AccessManager `ICL_OPS`, no delay | Destination limited to Timelock-registered custodians | ICL balance (~$3K) |
| Pause redemptions / NAV / deposits; remove KYC providers | Pause EOA and Safe | Liveness only | None directly |

**Weakest credible path to material loss:** 3 of 5 key-share holders of the **reUSD ICL Custodial Wallet** [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) can send its balance (~$1.00M, ~0.65% of Ethereum NAV) to any address in one transaction, with no onchain delay or allowlist. The 3-of-5 quorum is documented by Re and not verifiable onchain. The 3-of-5 Governance Safe's zero-delay `RedemptionVault.emergencyWithdraw` is equally weak and covers any future vault balance. The **Redemption Reserves Custodian** [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) would be weaker than both, because no threshold is documented for it and it counts as an EOA, but it holds nothing at the snapshot. Onchain losses through these paths are small today only because the reserves have been paid out. Most of the backing is offchain, where the controls over §114 Trust withdrawals are not public (TODO). Remote-chain mint authority on Ink, Plasma, Berachain, Tempo, Monad, Sei, and Solana is not enumerated (TODO); an unbacked remote mint on any of those lanes would be bounded on Ethereum by the 1.1M-per-hour inbound limits.

> **MPC quorum needs validation:** the reUSD ICL Custodial Wallet [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) and the reUSDe ICL custodial wallet [`0xd4374008c88321Eb2e59ABD311156C44B25831e9`](https://etherscan.io/address/0xd4374008c88321Eb2e59ABD311156C44B25831e9) are treated as 3-of-5 based on [Re's contracts page](https://docs.re.xyz/products/smart-contracts). This can't be confirmed onchain. Validation: `TODO: ask the team for proof of the signing threshold and transaction policy`, including for the Redemption Reserves Custodian, which has no documented threshold. If the quorum is below 3 signers, the Total centralization gate applies.

### Programmability

- **reUSD price**: Re's NAV, computed offchain and delivered daily by Chainlink CRE; onchain `NAVOracle` enforces per-write, cumulative, monotonicity, staleness, and absolute bounds (see Token Mechanism). `PRICE_SETTER_ROLE` is held only by `NAVConsumer`, whose only emergency updater is the CRE adapter.
- **Deposits**: KYC-gated through the KYC Registry; backed mint via ICL.
- **Redemptions**: instant redemptions programmatic from the vault; vault refills are operator-driven from the Redemption Reserves Custodian; windowed redemptions are admin-managed.
- **Capital deployment**: offchain, through Fireblocks custody and the §114 Trust.
- **Cross-chain**: CCIP burn/mint with per-lane rate limits.

### External Dependencies

- **Chainlink**: (a) CRE + KeystoneForwarder deliver the daily NAV (Ethereum); (b) CCIP (DON + RMN) authorizes cross-chain mints on 12 lanes; (c) the `sUSDe/USD` price feed is used in PriceRouter; (d) the Avalanche PoR feed is a transparency mirror. Chainlink Functions/Automation is no longer used (`NAVConsumer.automationEnabled()` = false).
- **The Network Firm**: offchain reserve attestation (LedgerLens source of the PoR feed).
- **Ethena**: ~94% of the remaining onchain reserves are sUSDe, mostly backing reUSDe — solvency, USDe peg, and the 7-day unstake cooldown are single-counterparty exposures.
- **Fireblocks**: MPC custody of the onchain reserve wallets.
- **§114 Reinsurance Trust / Cayman Reinsurer**: holds almost all reUSD backing as offchain regulatory collateral and surplus notes; reinsurer FY2025 financials audited by Grant Thornton.
- **SumSub / Chainalysis**: KYC/AML.
- **Pendle / Morpho**: not a dependency of Re's contracts, but ~$119M of matured PT-reUSD collateral remains on Morpho and can convert to reUSD and add selling or redemption pressure.
- **LayerZero**: the `ReMintBurnAdapter` remains deployed but has no Ethereum mint path (`ShareTokenMinterBurner` lost `MINTER_ROLE` May 16, 2026).

## Operational Risk

- **Team**: CEO **Karn Saroya** (publicly known). Previously co-founded Cover (YC-backed insurtech) and Stylekick (acquired by Shopify). Underwriting: **James Norris (Chief Underwriting Officer**, 30+ years; [Reinsurance News](https://www.reinsurancene.ws/re-appoints-james-norris-as-chief-underwriting-officer/)) and **Jonathan Lim (Head of Underwriting**, actuarial background).
- **Company**: Re (re.xyz), founded 2022. **Token issuer: Resilience Foundation Cayman LLC** (per Re's [Legal Disclosures](https://re.xyz/disclosure)); Resilience (BVI) Ltd is an affiliate service provider.
- **Legal Structure**: Partner reinsurer (Cover Re SPC) in the Cayman Islands, CIMA-regulated. Offchain trust accounts in U.S. jurisdiction (§114 Trust).
- **Investors**: $14M seed at $100M post-money; Electric Capital, Tribe Capital, Stratos, SiriusPoint, Exor, Defy, Framework Ventures, Morgan Creek Digital.
- **Custody**: Fireblocks MPC per Re's docs and the AUP; 3-of-5 documented for ICL custody, no threshold documented for the Redemption Reserves Custodian, and no quorum verified onchain. Banking counterparties for the §114 Trust are not named.
- **Documentation**: comprehensive at docs.re.xyz, including an oracle-guardrails page. One onchain mismatch: docs say NAV force-updates go through a delayed AccessManager flow, but the Safe's role has a 0 execution delay.
- **Financial transparency**: Grant Thornton FY2025 financial-statement audit of Cover Reinsurance SPC Ltd. (published ~Aug 2026).
- **Runtime Monitoring**: Chainalysis for onchain transaction monitoring.
- **Incident Response**: pause roles on InstantRedemption, Interaction, WindowRedemption, NAVConsumer, and ICL deposits (Safe + pause EOA); NAVOracle Protection Mode (one-shot entry per governance re-arm, `protectionEntryArmed = true`); RedemptionVault `emergencyWithdraw`. Instant redemptions stayed open through the Nov–Dec 2026 redemption wave until the buffer ran out on December 14.
- **KYC/AML**: required for all participants. **Not available to U.S. persons.**

## Monitoring

### reUSD Price Monitoring

- **NAVOracle** [`0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6`](https://etherscan.io/address/0xb45AC37Cc7fF7ec317e7D8C308781ECe431639f6) — current NAV `1.120015`, round 140.
  - **Alert (Critical)**: any `forceNAVUpdate`, `enterProtectionMode`, `applyMarkdown`, `exitProtectionMode`, `addSink` / `removeSink`, `setMaxNAV`, `setNormalBandBps` (currently 50), `setForceBandBps` (currently 150).
  - **Alert (High)**: no new round within 36h (the `stalenessWindow`); any round whose value differs from the share price written to `SharePriceCalculator` in the same transaction.
- **CREReportProvider** [`0x501C493635c29d5705EB3bd85A046f4B3c5E39be`](https://etherscan.io/address/0x501C493635c29d5705EB3bd85A046f4B3c5E39be): **Alert (Critical)** on `expectedWorkflowId` rotation or any new `submitReport` role holder on NAVOracle.
- **Share Price Calculator** [`0xd1D104a7515989ac82F1AFDa15a23650411b05B8`](https://etherscan.io/address/0xd1D104a7515989ac82F1AFDa15a23650411b05B8)
  - **Alert**: price decrease; no increase for >48h.
  - **Alert (Critical)**: any `PRICE_SETTER_ROLE` grant (currently only `NAVConsumer`); any `setSharePrice` not originating from the CRE → NAVOracle → adapter path.
- **NAVConsumer** [`0x84d4eaeb10f9e57b67622f667c6c13e22fa4b2b6`](https://etherscan.io/address/0x84d4eaeb10f9e57b67622f667c6c13e22fa4b2b6)
  - **Alert (Critical)**: any `EMERGENCY_UPDATER_ROLE` grant (currently only the adapter `0xe888…7484`); `setNAVReceiver`; `automationEnabled` flipped to `true`; `paused` flipped to `true`.

### ICL and Redemption Monitoring

- **reUSD ICL** [`0x4691C475bE804Fa85f91c2D6D0aDf03114de3093`](https://etherscan.io/address/0x4691C475bE804Fa85f91c2D6D0aDf03114de3093): large deposits/withdrawals (>$1M); `CustodianAdded`/removed.
- **WindowRedemption** [`0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175`](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175): Timelock `CallExecuted` for its setup batch; `openWindow`, `fundWindow`, and `settleWindow` (fulfillment rate).
- **RedemptionVault** [`0x5C454f5526e41fBE917b63475CD8CA7E4631B147`](https://etherscan.io/address/0x5C454f5526e41fBE917b63475CD8CA7E4631B147)
  - **Alert (Critical)**: any `emergencyWithdraw`.
  - **Alert (High)**: `RefillNeeded`; vault below 1% of reUSD supply (**currently breached**); any refill.
- **InstantRedemption** [`0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40`](https://etherscan.io/address/0xa31DeeBB3680A3007120e74bcBdf4dF36F042a40) and **PayoutTokenRegistry** [`0xf788624278Dc0D5b4e494F834932e6938AA2Bdc3`](https://etherscan.io/address/0xf788624278Dc0D5b4e494F834932e6938AA2Bdc3): **Alert** on `FeeUpdated`, `LimitsUpdated`, `FeeVaultSet`, `EmergencySwitch`, `TokenConfigured`, pause/unpause; **Alert (High)** if 7-day redemptions exceed 10% of supply (breached: ~125M net supply decrease from Dec 7 to Dec 15).
- **Custody wallets** (Fireblocks MPC; EOAs onchain):
  - **Redemption Reserves Custodian** [`0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8`](https://etherscan.io/address/0x9eA38e09F41A9DE53972a68268BA0Dcc6d2fAdf8) ($0): **Alert (Critical)** if it receives more than 1% of reUSD NAV while its signing threshold is undocumented (gate trigger); **Alert (Critical)** on any sUSDe transfer to a destination other than the RedemptionVault or Ethena staking contracts; **Alert (High)** on any single outbound >$5M.
  - **ICL Custodial Wallet** [`0x295F67Fdb21255A3Db82964445628a706FBe689E`](https://etherscan.io/address/0x295F67Fdb21255A3Db82964445628a706FBe689E) (~$1.00M): **Alert (Critical)** on transfers to first-time destinations; **Alert (High)** on any outbound >$1M.
  - **reUSDe custodian** [`0xd4374008c88321Eb2e59ABD311156C44B25831e9`](https://etherscan.io/address/0xd4374008c88321Eb2e59ABD311156C44B25831e9) (~$12.82M): **Alert (High)** on outbound >$1M.
  - **Other AUP addresses** (empty on Ethereum): alert on any incoming deposit >$1M.

### Cross-Chain (CCIP) Monitoring

- **CCIP pool** [`0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465`](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465)
  - **Alert (Critical)**: rate-limit config changes (Safe can change instantly); `applyChainUpdates`; remote pool additions; `setDynamicConfig`.
  - **Alert (High)**: inbound mints >500K reUSD in an hour on any lane.
- **Remote reUSD tokens**: `MINTER_ROLE` grants on every lane; supply on unmeasured lanes (Ink, Plasma, Berachain, Tempo, Monad, Sei, Solana).

### Governance & Upgrade Monitoring

- **Governance Safe** [`0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd`](https://etherscan.io/address/0x8EEc10616802Ef639ca55C98Ac856553FadeFbAd): every executed transaction (it holds zero-delay emergency powers); owner/threshold/module/guard changes.
- **Timelock** [`0x69dDEa332723cF5407151aAF68B9b076557FCA93`](https://etherscan.io/address/0x69dDEa332723cF5407151aAF68B9b076557FCA93): decode every `CallScheduled` (48h review window); `CallExecuted`, `Cancelled`, `MinDelayChange`; track the pending Dec 3 and Dec 12 operations.
- **AccessManager** [`0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8`](https://etherscan.io/address/0x3f0DA1C363e34802C6f12F9C27276dC0e6696FD8): `RoleGranted`, `RoleRevoked`, `TargetFunctionRoleUpdated`, `TargetAdminDelayUpdated`, `RoleGrantDelayChanged`, `OperationScheduled`.
- **UUPS upgrades**: `Upgraded` on reUSD and ICL — must be preceded by a `CallScheduled` ≥48h earlier.
- **Role changes**: `MINTER_ROLE` on reUSD (expected: ICL, InstantRedemption, CCIP pool, and WindowRedemption [`0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175`](https://etherscan.io/address/0x8a3eDbC36b7D1BbD4DF0A702bC518d0e5fac0175) once the pending batch executes); `DEFAULT_ADMIN_ROLE` on reUSD / ICL / SharePriceCalculator / NAVConsumer (expected: Timelock only).

### Liquidity Monitoring

- **Fluid reUSD/USDT** (~$25.34M): alert below $10M.
- **Curve Re reUSD pools** (reUSD/sUSDe ~$2.26M, reUSD/USDC ~$0.02M): alert if combined below $1M or imbalance >80/20.
- **Pendle PT-reUSD / Morpho** (~$119.22M of matured PT-REUSD-10DEC2026 collateral): monitor the unwind, PT redemptions into reUSD, and follow-on selling; liquidation volume >$5M in 24h.
- **CoinGecko price**: alert if >2% from the onchain share price.

### Offchain Reserve Monitoring

- **Chainlink "Re Offchain Reserves" PoR feed (Avalanche)** [`0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607`](https://snowscan.xyz/address/0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607#readContract): ~$255.28M, updated December 14, 2026. Alert on stale `updatedAt` (>48h) or a material drop.
- **The Network Firm attestation**: only one public AUP (Oct 31, 2025). Alert on a new AUP whose address list differs from the 15 addresses above.
- **Onchain coverage ratio**: `(USDC + USDT + USDe + sUSDe in USDe)` across the AUP addresses ÷ `reUSD totalSupply × getSharePrice()`. Currently ~9.0% all-in / ~0.65% reUSD-only.
  - **Alert — currently breached**: reUSD-only coverage below 50% (Re's stated target).
  - **Alert — currently breached**: sUSDe share >80% or USDC share <15% (current ~93.8% / ~4.0% all-in).

### Monitoring Frequency

| Category | Frequency | Priority |
|----------|-----------|----------|
| Custody wallet inflows and outflows; RedemptionVault `emergencyWithdraw` | Real-time | Critical |
| NAVOracle force/markdown/protection/sink/bound changes | Real-time | Critical |
| Timelock `CallScheduled` / `CallExecuted` / `Cancelled` / `MinDelayChange` | Real-time | Critical |
| AccessManager role and target-function changes | Real-time | Critical |
| CCIP pool rate-limit and lane changes; reUSD `MINTER_ROLE` changes | Real-time | Critical |
| Governance Safe transactions / owner / threshold changes | Real-time | Critical |
| UUPS proxy upgrade events | Real-time | Critical |
| Instant redemption cap / fee / payout-token changes | Real-time | High |
| Onchain coverage ratio + composition; vault and custodian balances | Every 6 hours | High |
| NAVOracle round freshness; share price | Daily | High |
| Redemption volume (7-day) and supply changes | Daily | High |
| DEX pool TVL / balance; Pendle/Morpho PT-reUSD | Hourly | Medium |
| PoR feed freshness / value | Daily | Medium |

## Risk Summary

### Key Strengths

- **Senior tranche position (structural)**: reUSD sits senior to reUSDe and Re Capital; both subordinated layers must be breached before reUSD is impaired (>115% combined ratio).
- **Timelock is the admin root**: Timelock holds every verified admin, upgrade, minter-grant, CCIP-ownership, and AccessManager-admin role; the Safe's AccessManager admin and the Oracle Admin EOA's price-feed role were moved under it (Sep 15 and Nov 25, 2026).
- **Bounded oracle**: the CRE-fed `NAVOracle` limits automated price movement to +0.5% per write and +2% per 14 days (immutable), forbids automated decreases, and requires a 24h-delayed markdown flow; the Safe's force path is capped at +1.5% per 4h.
- **Redemptions were honored while funded**: ~117M sUSDe was paid out from December 7 to 14 without a pause, and every traced custody outflow went to the redemption path.
- **Third-party offchain verification**: TNF AUP, the Avalanche PoR feed (~$255.28M), and Grant Thornton's FY2025 audit of the reinsurer.
- **Multiple audits**: Hacken (3), Certora (formal verification), Sherlock (NAV oracle stack).
- **Rate-limited CCIP bridging**: all 12 inbound lanes are capped at 1.1M reUSD per bucket.

### Key Risks

- **Almost no onchain backing**: reUSD-only onchain reserves are ~$1.00M, ~0.65% of Ethereum NAV. Holders depend on offchain capital being released by the reinsurer and trust.
- **No working protocol redemption**: the vault is empty and the windowed queue awaits a Timelock execution and funding. The DEX route pays out at most ~$7.7M.
- **MPC quorum needs validation**: the ICL Custodial Wallet is treated as 3-of-5 based on [Re's contracts page](https://docs.re.xyz/products/smart-contracts). This can't be confirmed onchain, and proof from the team is pending (`TODO`). No threshold is documented for the Redemption Reserves Custodian, which refills the vault and held ~$68.67M on December 7. If a custody quorum is below 3 signers, the Total centralization gate applies.
- **Safe zero-delay powers**: `RedemptionVault.emergencyWithdraw` to any address, NAV force-updates, and CCIP rate limits — contrary to Re's docs, which describe force updates as delayed.
- **CCIP mint path across 12 lanes**: Ethereum reUSD can be minted by inbound CCIP messages; remote mint authority is unverified on 7 lanes.
- **Matured PT-reUSD collateral**: ~$119M of PT-REUSD-10DEC2026 remains on Morpho.
- **Offchain capital deployment**: counterparty risk with the trust bank, reinsurer, and custodians.
- **KYC gating** on deposits and redemptions.
- **Reinsurance tail risk**: reUSD impaired above a 115% combined ratio (~0.9% modeled, Re-asserted).
- **No bug bounty program**.

### Critical Risks

- **Liquidity mismatch**: ~$159.6M of reUSD is outstanding against ~$1.00M of onchain reUSD reserves, no protocol redemption capacity, and ~$7.7M of executable DEX exits. Holders beyond that must wait for an offchain release of unknown size and timing.
- **Offchain dependency concentration**: almost all backing sits with offchain entities (reinsurer, §114 Trust) and is verified by one attestor (TNF), whose latest public AUP report is from October 2025. The PoR feed is not reUSD-specific.
- **Custody wallets can move funds without delay**: no onchain delay, allowlist, or cap applies to released capital that returns through the MPC wallets. This exposure is small today and grows with every refill.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [x] **Unverified contract source** -- The reUSD proxy and its implementation [`0xb5276c436f65913cd5332de745d04fedeb4a21d4`](https://etherscan.io/address/0xb5276c436f65913cd5332de745d04fedeb4a21d4) are source-verified on Etherscan. **PASS**
- [x] **No audit** -- 5 public smart-contract audit reports (Hacken ×3, Certora, Sherlock). **PASS**
- [x] **Unverifiable reserves** -- Onchain reserves are verifiable but cover only ~0.65% of Ethereum NAV. The rest is offchain, attested by TNF and published through the Avalanche PoR feed, and covered by a Grant Thornton financial audit of the reinsurer. **CONDITIONAL PASS** -- this attestation now supports almost all of the backing. The gate would trigger if the feed goes stale or TNF stops attesting.
- [x] **Total centralization** -- Contract control is a 3-of-5 Safe behind a 48h Timelock. Both custody wallets holding a balance are Fireblocks MPC wallets with a documented 3-of-5 threshold and are listed in the AUP, so they count as multisigs. The Redemption Reserves Custodian has no documented threshold and counts as an EOA, but it holds $0. **CONDITIONAL PASS** -- the gate triggers if the Custodian again holds more than 1% of reUSD NAV before Re documents a threshold of at least 3 signers, or if any custody threshold proves to be below 3.

**No gate is triggered at the December 15 snapshot.** On December 7 balances the Custodian held $68.67M with no documented threshold, which would have triggered the centralization gate.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

- **Audits**: Hacken (Sep 2024, Dec 2024, Apr 2025 NAVConsumer), Certora (Sep 2025, formal verification), Sherlock (Jul 2026, NAV oracle stack, 0 High). The CCIP pool is Chainlink's 2.0.0 code; no Re-specific review of its configuration was found.
- **Bug Bounty**: none found.
- **Time in Production**: ~18 months (reUSD inception June 2025).
- **TVL**: ~$269.7M (DeFi Llama); ~$159.6M reUSD market cap.
- **Incidents**: Aug 25, 2026 Pendle/Morpho PT-reUSD TWAP manipulation (downstream; Re's contracts unaffected, no bad debt).

**Score: 2.5/5** -- Multiple audits and ~18 months in production with >$250M TVL support a lower score, offset by the downstream incident, no bug bounty, and no public audit mapping for the deployed CRE oracle contracts.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

- 3-of-5 Safe → 48h Timelock holds all verified admin, upgrade, minter-grant, CCIP-ownership, and AccessManager-admin roles.
- The Safe keeps zero-delay emergency powers: RedemptionVault `emergencyWithdraw` (any recipient; vault currently empty), price-feed removal, NAV force-updates (+1.5% per 4h), and CCIP rate limits.
- The ICL Custodial Wallet is a Fireblocks MPC wallet with a documented 3-of-5 threshold. It can send its balance anywhere with no onchain delay.
- Per-function admin EOAs (Redemptions, pause, ICL operator) hold bounded or liveness-only powers.
- No onchain DAO governance; signers not public; KYC required.

**Governance Score: 4.0** -- Scored on the weakest path to a material loss: row 4, "Multisig 3/5 or low threshold". Both the 3-of-5 MPC custody wallet and the 3-of-5 Safe (`emergencyWithdraw`) can move deposits with no delay. The 48h Timelock on upgrades does not cover either path. The prior 3.0 scored the upgrade path.

**Subcategory B: Programmability**

- reUSD price: Re's offchain NAV delivered by Chainlink CRE into `NAVOracle`, which enforces +0.5% per write, +2% per 14 days (immutable), non-decreasing, 36h staleness, and a 24h-delayed markdown path.
- Deposits and instant redemptions programmatic; vault refills and windowed/quarterly redemptions operator-driven.
- Capital deployment entirely offchain.

**Programmability Score: 3.25** -- Hybrid: PPS is onchain but sourced from admin-controlled offchain accounting. The CRE-fed `NAVOracle` (live since July 27, 2026) bounds price movement far more tightly than the legacy `NAVConsumer` 10% cap the prior score assumed, so manipulation through the price path is limited to ~2% per 14 days automatically and +1.5% per 4h through the Safe.

**Subcategory C: External Dependencies**

- Chainlink CRE (NAV delivery), CCIP (12-lane mint path), sUSDe/USD feed, PoR mirror
- Ethena (~94% of the remaining onchain reserves, mostly for reUSDe)
- Fireblocks, §114 Trust, Cayman reinsurer, TNF, SumSub/Chainalysis

**Dependencies Score: 4.25** -- Many dependencies on which critical functionality relies, and the offchain trust and reinsurer now hold almost all backing. CCIP adds a rate-limited mint dependency; LayerZero no longer has a mint path.

**Centralization Score = (4.0 + 3.25 + 4.25) / 3 = 3.83**

**Score: 3.83/5** -- Timelocked upgrades, but zero-delay 3-of-5 paths over custody and vault funds, an admin-sourced NAV, and heavy offchain dependency.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

- Onchain: ~$1.00M for reUSD, ~0.65% of $154.51M Ethereum NAV.
- Custody: Fireblocks MPC wallets, 3-of-5 documented for the ICL Custodial Wallet, no onchain controls on transfers.
- Offchain: §114 Trust (TNF attestation, PoR feed ~$255.28M, Grant Thornton audit of the reinsurer); surplus notes; subordinated Re Capital (~$73M) and reUSDe.

**Collateralization Score: 4.5** -- Between row 4 (custodial) and row 5. Two changes offset each other: the balance exposed to custody wallets fell from ~$130M to ~$1.00M, and onchain coverage fell from ~50.5% to ~0.65%.

**Subcategory B: Provability**

- Onchain reserves and the oracle round history are verifiable; the NAV value, offchain reserves, and reinsurance performance are not.

**Provability Score: 4.0** -- Row 4, "Primarily offchain". Holders now rely on one attestor and a PoR feed that is not reUSD-specific. Daily publication and the Grant Thornton audit keep it from scoring higher.

**Funds Management Score = (4.5 + 4.0) / 2 = 4.25**

**Score: 4.25/5** -- Nearly all backing is offchain and depends on one attestor; onchain coverage is far below Re's 50% target.

#### Category 4: Liquidity Risk (Weight: 15%)

- **Instant exit**: none; the vault and the Custodian are empty.
- **Windowed exit**: not operational; pro-rata, with unknown funding and timing once opened.
- **DEX**: ~$28.90M of pool value; up to 5M reUSD sells within 0.2% of NAV, and the route pays out at most ~$7.7M.
- **Volume**: ~$4.83M/day.
- **Stress**: Ethereum supply fell ~57% from November 7 to December 15, and the instant path ran out of funds.
- **PT collateral**: ~$119M of matured PT-reUSD remains on Morpho.
- **KYC** required for protocol redemption.

**Score: 4.25/5** -- Redemptions are restricted and large holders cannot exit in full (row 4 or worse). DEX depth up to 5M reUSD with under 0.2% impact keeps it below 4.5.

#### Category 5: Operational Risk (Weight: 5%)

- Public CEO and underwriting leadership; strong investors; comprehensive documentation (with the force-update delay mismatch noted above); Grant Thornton audit of the reinsurer; pause and Protection Mode mechanisms; Cayman/CIMA legal structure.

**Score: 2.25/5** -- Experienced, identified team and above-average financial transparency for a DeFi-adjacent protocol.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.5 | 20% | 0.50 |
| Centralization & Control | 3.83 | 30% | 1.15 |
| Funds Management | 4.25 | 30% | 1.275 |
| Liquidity Risk | 4.25 | 15% | 0.6375 |
| Operational Risk | 2.25 | 5% | 0.1125 |
| **Final Score** | | | **3.67** |

**Final Score: 3.67** (`2.5×0.20 + (11.5/3)×0.30 + 4.25×0.30 + 4.25×0.15 + 2.25×0.05 = 3.675`, rounded down to two decimals).

### Risk Tier

**Final Risk Tier: Elevated Risk** (3.67): limited approval, strict limits. The score assumes the documented 3-of-5 MPC quorum is real. If the MPC wallets were counted as EOAs, the Total centralization gate would cap the score at 5.00.

---

reUSD is a novel product that bridges DeFi capital with traditional reinsurance markets. Re reports ~$500M of premiums written inception-to-date across ~40 carriers and ~1M policyholders (Re-asserted), and reUSD sits in the senior tranche behind Re Capital (~$73M) and reUSDe, attaching above a 115% combined ratio (~0.9% modeled). Control is rooted in a 3-of-5 Safe behind a 48h Timelock that now also administers the AccessManager, the CCIP pool, and price-feed additions; the daily NAV arrives through a Chainlink CRE workflow into a tightly bounded `NAVOracle`. The dominant risk is liquidity: redemptions drained the onchain reserves between November 7 and December 14, leaving ~$1.00M onchain against ~$154.5M of Ethereum NAV, no protocol redemption capacity, and ~$7.7M of executable DEX exits. Reserves that return onchain pass through Fireblocks MPC wallets whose quorum is documented only in part and cannot be verified onchain.

**Monitoring and reassessment:**
- Monitor execution of the windowed-redemption batch, the first window, its funding, and its fulfillment rate
- Monitor refills of the Redemption Reserves Custodian, and ask Re to document its MPC threshold
- Monitor NAVOracle force-updates, Protection Mode, and round freshness
- Monitor CCIP rate-limit and lane changes and inbound mint volume
- Monitor custody wallet outflows and any RedemptionVault `emergencyWithdraw`
- Monitor Timelock `CallScheduled` and AccessManager role changes
- Track DEX depth on Fluid reUSD/USDT (~$25.34M)

---

## Reassessment Triggers

- **Time-based**: Reassess in 1 month (January 2027) given exhausted redemptions
- **Coverage-based**: Reassess when reserves return onchain, or if the PoR feed goes stale (>48h) or drops materially
- **Custody-based**: Reassess if the Redemption Reserves Custodian receives more than 1% of reUSD NAV (gate trigger while its threshold is undocumented), or when Re documents or changes any custody threshold
- **Governance-based**: Reassess on any Timelock grant of `MINTER_ROLE`, `PRICE_SETTER_ROLE`, or `DEFAULT_ADMIN_ROLE` to a new holder; any change to NAVOracle bounds or sinks; any CCIP rate-limit increase; any DAO/Governor role grant
- **Incident-based**: Reassess after any exploit, NAVOracle Protection Mode entry or markdown, reinsurer insolvency, material claim event, or repeat incident in reUSD-linked markets
- **Liquidity-based**: Reassess if DEX liquidity drops below $5M, the RedemptionVault stays empty for >7 days (empty since December 14), or the windowed queue opens or settles below 100%
- **Regulatory-based**: Reassess if CIMA regulatory status changes or new jurisdictional restrictions apply

---

## Appendix: Contract Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     VAULT / TOKEN LAYER                             │
│                                                                     │
│  ┌──────────────┐   ┌──────────────────┐   ┌──────────────────────┐ │
│  │ reUSD Token  │◄──│ Share Price Calc │◄──│ NAVConsumer (legacy) │ │
│  │ UUPS 0x5086  │   │ 0xd1D1..05B8     │   │ 0x84d4..2b6          │ │
│  └──────┬───────┘   └──────────────────┘   └──────────▲───────────┘ │
│         │ MINTER_ROLE: ICL, InstantRedemption,         │ forceNAV    │
│         │              CCIP pool 0xF00B..8465          │             │
│  ┌──────▼─────────┐   ┌─────────────────┐   ┌──────────┴───────────┐ │
│  │ ICL 0x4691..   │──►│ Custodial MPC   │   │ SinkAdapter 0xe888   │ │
│  │ (KYC gate)     │   │ 0x295F ($1.0M)  │   └──────────▲───────────┘ │
│  └────────────────┘   └─────────────────┘   ┌──────────┴───────────┐ │
│  ┌────────────────┐   ┌─────────────────┐   │ NAVOracle 0xb45A     │ │
│  │ RedemptionVault│◄──│ Custodian MPC   │   │ 0.5%/write, 2%/14d   │ │
│  │ 0x5C45 (empty) │   │ 0x9eA3 (empty)  │   └──────────▲───────────┘ │
│  └──────▲─────────┘   └─────────────────┘   ┌──────────┴───────────┐ │
│  ┌──────┴─────────┐                          │ CREReportProvider    │ │
│  │InstantRedemption│                         │ ◄ KeystoneForwarder  │ │
│  │ 0xa31D          │                         └──────────────────────┘ │
│  └────────────────┘                                                  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                     GOVERNANCE                                      │
│  Governance Safe 3-of-5 (0x8EEc..FadeFbAd)                          │
│    ├─ PROPOSER/CANCELLER ─► Timelock 48h (0x69dD..CA93)             │
│    │                          ├─ DEFAULT_ADMIN token/ICL/SPC/NAV/KYC│
│    │                          ├─ UPGRADER reUSD + ICL               │
│    │                          ├─ owner CCIP pool; registry admin    │
│    │                          └─ sole ADMIN of AccessManager        │
│    └─ zero-delay AM roles: vault emergencyWithdraw, NAV force,      │
│       pause; CCIP rateLimitAdmin; CRE workflow owner                │
│  Redemptions Admin MPC 3/5: IR fee (≤10%) / limits / payout token   │
│  Pause EOA 0x07e5: pause / guardian only                            │
└─────────────────────────────────────────────────────────────────────┘

Fund Flow:
  User ──USDC──► ICL (KYC gate) ──mint──► reUSD
  ICL ──sweep──► Custodial MPC wallet ──deploy──► §114 Trust (offchain)
  Custodial MPC wallet ──transfer──► Custodian
  Custodian ──deposit──► RedemptionVault ──withdraw──► InstantRedemption ──sUSDe──► user (burns reUSD)
  CRE ──► CREReportProvider ──► NAVOracle ──► SinkAdapter ──► NAVConsumer.forceNAVUpdate ──► SharePriceCalculator
  CCIP inbound ──► pool mints reUSD (1.1M bucket + ~1.1M/h per lane); outbound burns
  Network Firm (LedgerLens) ──► Chainlink PoR "Re Offchain Reserves" (Avalanche; not consumed on Ethereum)

Trust Boundaries:
  ⚠ Custody wallets are Fireblocks MPC (3-of-5 documented for ICL custody,
    none for the Custodian); no onchain delay or allowlist on transfers
  ⚠ Safe can emergencyWithdraw the vault and force NAV +1.5%/4h with no delay
  ⚠ CCIP inbound can mint reUSD on 12 lanes; Safe sets rate limits instantly
  ⚠ reUSD-only onchain coverage ~0.65%; vault empty; backing almost all offchain
  ⚠ KYC Registry gates deposits and protocol redemptions
```

---

## Appendix: Chainlink usage by Re Protocol — what is real vs what is marketing

_Verified December 7, 2026; PoR value updated December 15, 2026._

Re's documentation ties reserve and price publication to Chainlink. The [oracles page](https://docs.re.xyz/transparency-and-data-show-me-the-receipts/oracles) states that "Automated writes to the oracle are performed by the Chainlink Runtime Environment (CRE) daily" and that the CRE and CCIP wrappers "are not independent Chainlink price oracles: the value is Re's NAV".

**What's actually onchain (verified):**

1. **Chainlink Runtime Environment (CRE)** — `KeystoneForwarder` [`0x0b93082D9b3C7C97fAcd250082899BAcf3af3885`](https://etherscan.io/address/0x0b93082D9b3C7C97fAcd250082899BAcf3af3885) delivers a daily report to `CREReportProvider` [`0x501C493635c29d5705EB3bd85A046f4B3c5E39be`](https://etherscan.io/address/0x501C493635c29d5705EB3bd85A046f4B3c5E39be), which checks the forwarder and the pinned workflow id/name/owner (owner = Governance Safe) and submits to `NAVOracle`. (Ethereum.)
2. **Chainlink CCIP** — `BurnWithFromMintTokenPool` 2.0.0 [`0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465`](https://etherscan.io/address/0xF00B3b06690bC7E2bC6A9ccae55d17b7CD818465) holds `MINTER_ROLE` on reUSD; 12 lanes, rate-limited. (Ethereum + remote chains.)
3. **Chainlink Price Feed — `sUSDe / USD`** ([`0xFF3BC18cCBd5999CE63E788A1c250a88626aD099`](https://etherscan.io/address/0xFF3BC18cCBd5999CE63E788A1c250a88626aD099)) wrapped by `SimpleOracle` and read by `PriceRouter` for the sUSDe leg. (Ethereum.)
4. **Chainlink Proof-of-Reserve — "Re Offchain Reserves"** ([proxy `0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607`](https://snowscan.xyz/address/0xc79a363a3f849d8b3F6A1932f748eA9d4fB2f607#readContract), Avalanche): `latestRoundData()` read December 15, 2026 returned ~**$255.28M**, updated 2026-12-14 16:06 UTC. Data source: TNF's LedgerLens™ API; Chainlink marks it "non-value-securing." ([data.chain.link](https://data.chain.link/feeds/avalanche/mainnet/re-reserves))

Chainlink Functions + Automation (the original `NAVConsumer` design, Hacken-audited) is no longer the active path: `NAVConsumer.automationEnabled()` is `false`, and the consumer is written only through the CRE adapter.

**Bottom line:**

- "NAV pushed onchain via Chainlink" → **true** (CRE delivery; Re-computed value).
- "Offchain balances published via Chainlink" → **true** — the Avalanche PoR feed, sourced from TNF.
- "Proof-of-reserves, publicly auditable" → **substantially true, with caveats**: the feed mirrors TNF's attestation, is non-value-securing, and is not consumed by reUSD's Ethereum logic. Reserve assurance rests on the direct onchain balance audit of the AUP addresses, TNF's attestation, and the Grant Thornton financial audit.

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [April 17, 2026](https://github.com/yearn/risk-score/pull/84) | 3.6 | Initial assessment |
| [June 21, 2026](https://github.com/yearn/risk-score/pull/262) | 3.51 | Reassessment: governance improvements (EOA PRICE_SETTER revoked; Timelock CUSTODIAN_MANAGER/UPGRADER); score held near Elevated floor after coverage/attachment review |
| [September 7, 2026](https://github.com/yearn/risk-score/pull/446) | 3.45 | Sep 7 economic snapshot; Sep 23 verification update: phase-2 Timelock migration executed Sep 9 (12 revoke targets); InstantRedemption vault-vs-custodian split; EOA loss scenario per-wallet max ~$93.50M; critical gates unchecked; scores → Final 3.45 |
| [December 15, 2026](https://github.com/yearn/risk-score/pull/627) | 3.67 | Redemptions emptied the vault and the Redemption Reserves Custodian; reUSD-only onchain coverage fell to ~0.65%. Funds Management 4.0 → 4.25 and Liquidity 3.75 → 4.25. Governance 3.0 → 4.0 from a rubric change (weakest path: zero-delay 3-of-5 MPC custody and Safe withdrawal). Programmability 3.5 → 3.25 on corrected oracle-path facts. Custody gate not triggered: wallets holding reserves are documented 3-of-5 Fireblocks MPC; the Custodian has no documented threshold but is empty. |
