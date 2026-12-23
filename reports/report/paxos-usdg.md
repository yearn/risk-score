# Protocol Risk Assessment: Paxos USDG (Global Dollar)

- **Assessment Date:** March 20, 2026 (Updated: December 17, 2026)
- **Snapshot:** December 17, 2026
- **Token:** USDG (Global Dollar)
- **Chain:** Ethereum
- **Token Address:** [`0xe343167631d89B6Ffc58B88d6b7fB0228795491D`](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D)
- **Final Score: 2.25/5.0**

## Overview + Links

USDG (Global Dollar) is a 1:1 fiat-backed USD stablecoin issued by Paxos Digital Singapore Pte. Ltd. (PDS), a Major Payments Institution supervised by the Monetary Authority of Singapore (MAS), assessed for Ethereum and cross-chain Yearn use (including Robinhood Chain). Reserves are cash and short-duration U.S. Treasury Bills held offchain in segregated accounts with monthly KPMG attestations; reserve yield is shared offchain with distribution partners rather than paid onchain. Multi-chain supply is [$2.58B](https://stablecoins.llama.fi/stablecoin/286) ([418M USDG](https://etherscan.io/token/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) on Ethereum). Main risks are untimelocked issuer mint, supply-controller, bridge-config, and freeze/wipe keys (institutional HSM/MPC wallets whose exact signing thresholds are unverified onchain), an unaudited 300M-burst attestor bridge, and offchain reserves without real-time PoR.

**Links:** [Docs](https://docs.paxos.com/guides/stablecoin/usdg) · [App](https://globaldollar.com/) · [Transparency](https://www.paxos.com/usdg-transparency) · [DefiLlama](https://stablecoins.llama.fi/stablecoin/286) · [CoinGecko](https://www.coingecko.com/en/coins/global-dollar)

## Audits and Due Diligence Disclosures

Paxos publishes 10 USDG-relevant audits from 3 firms across [paxos-token-contracts](https://github.com/paxosglobal/paxos-token-contracts/tree/master/audits), [cross-chain-contracts](https://github.com/paxosglobal/cross-chain-contracts/tree/master/audits), and [solana-programs](https://github.com/paxosglobal/solana-programs/tree/master/audits) (token deployment repo: [usdg-contract](https://github.com/paxosglobal/usdg-contract)):

| Firm | Scope | Report |
|------|-------|--------|
| Zellic | Core stablecoin contracts | [PDF](https://github.com/paxosglobal/paxos-token-contracts/blob/master/audits/Paxos%20Stablecoin%20-%20Zellic%20Audit%20Report.pdf) |
| Trail of Bits | Cross-chain integration (Nov 2024) | [PDF](https://github.com/paxosglobal/paxos-token-contracts/blob/master/audits/Paxos%20-%20Cross%20Chain%20Integration%20-%20Trail%20Of%20Bits%20Audit%20Report.pdf) |
| Halborn | Token contracts & domain separator (2 reports) | [Token](https://github.com/paxosglobal/paxos-token-contracts/blob/master/audits/Paxos%20Token%20Contracts%20Halborn%20Audit%20Report.pdf) · [Domain](https://github.com/paxosglobal/paxos-token-contracts/blob/master/audits/Domain%20Separator%20-%20Halborn.pdf) |
| Zellic | EIP-1271 signature validation | [PDF](https://github.com/paxosglobal/paxos-token-contracts/blob/master/audits/Enhance%20Signature%20Validation%20-%20Zellic%20Audit%20Report.pdf) |
| Zellic | V3 claimable rewards (Feb 2026; 1.2 person-weeks, private repo) | [PDF](https://github.com/paxosglobal/paxos-token-contracts/blob/master/audits/Paxos%20USDG%20Rewards%20-%20Zellic%20Audit%20Report.pdf) |
| Zellic | LayerZero `OFTWrapper` (Oct 2024) & `OFTWrapperUpgradeable` (Mar 2026) | [OFTWrapper](https://github.com/paxosglobal/cross-chain-contracts/blob/master/audits/Paxos%20Cross%20Chain%20Contracts%20-%20Zellic%20Audit%20Report.pdf) · [Upgradeable](https://github.com/paxosglobal/cross-chain-contracts/blob/master/audits/Paxos%20OFTWrapperUpgradeable%20-%20Zellic%20Audit%20Report.pdf) |
| Zellic | Solana `minter-controller` & patch (Feb & Oct 2024) | [Main](https://github.com/paxosglobal/solana-programs/blob/master/audits/Paxos%20Mint%20Controller%20-%20Zellic%20Audit%20Report.pdf) · [Patch](https://github.com/paxosglobal/solana-programs/blob/master/audits/Paxos%20Mint%20Controller%20Patch%20-%20Zellic%20Audit%20Report.pdf) |

- **Unaudited mint path:** [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (`CrossChainBridgeMessenger`, "PATH") holds a 300M USDG burst mint capacity and has minted 221M USDG on Ethereum since October 21, 2026. Its [implementation](https://etherscan.io/address/0xb9de5840469185bc07c217077685fa1eec7b362f#code) is source-verified, but no audit or repository is public, and the [PATH guide](https://docs.paxos.com/guides/path) (public since December 7, 2026) cites none (`TODO`: obtain audit report).
- **Contract surface:** moderate complexity. [USDG Token](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) and [SupplyControl](https://etherscan.io/address/0x9a7164112029b81c07636AB7b59fA813E0883BBF) are UUPS proxies backed by source-verified implementations ([USDG implementation](https://etherscan.io/address/0xFACd5ff359adf87822374275699DD518Aaf9A65f#code) and [SupplyControl implementation](https://etherscan.io/address/0x9e12c058a20c5b0eebaa00e44a712ec54b838971#code)). On December 16, 2026, Paxos executed a timelocked [`batchSetFacet`](https://etherscan.io/tx/0xa4124defcb977900ee5a9b4332edb97e1746bfe2ea942f398657b5187922d34e) removing 58 V3 claimable-rewards selectors (`ClaimableRewardsFacet` and `MultiplierMgmtFacet` unrouted; rollback [cancelled](https://etherscan.io/tx/0xb9ab6f003a03defc569e4d6db18c6d36d039e6ce7508f4f4787e47006af4837f) December 17), leaving 60 routed selectors across three verified facets ([PayoutGroupFacet](https://etherscan.io/address/0x77fe0365db15a1ec05833b7c1802d68356a363df), [TokenExtensionsFacet](https://etherscan.io/address/0x7569ae2be6ac51ed7f92f8167090b52615f86497), [TokenAdminFacet](https://etherscan.io/address/0xe90c0e2fecd06c5875b50f6b13f3b8dbdb4ce946)).

### Bug Bounty

- [Paxos Bug Bounty on Cantina](https://cantina.xyz/bounties/6a6ef71c-383d-4357-85c1-a0d1dbb6659b) (also indexed on [bugbounty.fyi](https://bugbounty.fyi/programs/paxos-bug-bounty)): live since March 27, 2026, **$1M max payout** in USDG ($2M annual cap), Cantina-triaged, **invite-only with KYC**. Covers the seven public Paxos repositories; [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) is not listed in scope.
- Not listed on [SEAL Safe Harbor](https://safeharbor.securityalliance.org/).

## Historical Track Record

- **Production age & incidents:** deployed October 7, 2024 (>2 years in production). Zero exploits, hacks, or depegs across USDG or Paxos's older stablecoins (USDP since 2018, PYUSD since 2023).
- **Scale:** [$2.58B](https://stablecoins.llama.fi/stablecoin/286) multi-chain circulating supply (−1.56% over 30 days; peak $3.44B on May 12, 2026), continuously above $500M since August 19, 2025 (485 days). Every chain's supply is the same issuer liability: X Layer $1.07B (41.5%), Robinhood Chain $660M (25.6%), Ethereum [418M onchain](https://etherscan.io/token/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) ($412M DeFiLlama circulating, 16.0%), Solana $329M (12.7%), Arbitrum [66.7M onchain](https://arbiscan.io/token/0x004b506865409877c9fa29bfb1eba929984b9bbc) (2.6%), Ink $40.9M (1.6%), Hyperliquid `USDG0` [830K escrowed](https://hyperevmscan.io/token/0x9522133c663ba8C2a8A7b4F63Dd2aC8DccCe1505) (<0.1%), Mantle [501K onchain](https://mantlescan.xyz/token/0x063C1d1ef6e9099Ce3E8e9AD5C6173d12C49C086) (<0.1%).
- **Peg stability:** 365-day daily close **$0.9993–$1.0351** ([CoinGecko](https://www.coingecko.com/en/coins/global-dollar); spot $0.9999); the high print is a thin-venue artifact.

## Funds Management

All reserve assets sit offchain in segregated institutional accounts managed by PDS; onchain supply changes are detected via `totalSupply()` and `SupplyControl` events, and reserve compliance is verified monthly via third-party attestation.

### Accessibility

- Direct minting and 1:1 redemption require a KYC-verified Paxos account or distribution partner API; there is no permissionless onchain mint/redeem and zero protocol fee (network gas only).

### Token Mint Authority

Minting is gated by [SupplyControl](https://etherscan.io/address/0x9a7164112029b81c07636AB7b59fA813E0883BBF) with no onchain backing check. Five controllers hold token-bucket rate limits (`limitCapacity` burst plus continuous `refillPerSecond`): SC1 (500M burst, treasury-whitelisted), SC2 (1B burst, self-whitelisted), [OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) (225M burst, ~450M/24h, any destination), SC4 (10 USDG, treasury-whitelisted), and [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (300M burst, ~600M/24h, any destination). All material mint paths are listed in [Critical Permission Paths](#critical-permission-paths-and-weakest-link).

### Collateralization

- **Backing:** 100% offchain cash and cash equivalents (primarily short-duration U.S. Treasury Bills) held in bankruptcy-remote segregated accounts at regulated custodians, required 1:1 under MAS supervision.
- **Lending market acceptance:** major Ethereum venues (Aave v3, Aave v4, Morpho Blue) list USDG only as a borrowable/supply asset with zero collateral factor, reflecting freeze risk rather than collateral quality.

### Provability

- **Onchain supply, offchain reserves:** `totalSupply()` is verifiable onchain on every chain, while reserves have no Chainlink Proof of Reserves or real-time onchain feed.
- **Monthly attestations:** [KPMG LLP](https://www.paxos.com/usdg-transparency) conducts monthly reserve examinations under Institute of Singapore Chartered Accountants (ISCA) standards for all reports since February 27, 2026 (latest published: October 2026).

## Liquidity Risk

- **Normal exit:** Direct 1:1 USD redemption via Paxos (unlimited, zero fee, KYC account, business-hours settlement) or instant DEX swap on Ethereum ([Curve USDG/USDC](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) executes a $10M USDG→USDC sell at **0.048%** slippage, measured onchain via `get_dy`).
- **Under stress:** No onchain redemption queue, but [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) can immediately pause all transfers (`PAUSE_ROLE`) or freeze/wipe individual addresses (`ASSET_PROTECTION_ROLE`; 32 EOA freezes between Aug–Nov 2026, zero since Nov 24, zero wipes, none against DeFi contracts).
- **Other way out:** Ethereum DEX liquidity totals ~$23.4M across 6 pools ([DeFiLlama yields](https://yields.llama.fi/pools)), 86% in [Curve USDG/USDC](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) ($7.41M USDG / $12.6M USDC; single-pool ceiling under 0.5% slippage is **~$12.4M**, with $12.25M at 0.312%, $12.5M at 0.620%, and $15M at 15.8%). Named CEX venues carry ~$35M of the [$216M 24h volume](https://www.coingecko.com/en/coins/global-dollar) (mostly Robinhood Chain DEXes, behind a bridge from Ethereum).

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** Three untimelocked Paxos issuer keys appear as EOAs onchain and can mint unbacked canonical USDG or seize balances with no onchain quorum or delay: (1) [SC2 `0x2fb0…41a4`](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) is whitelisted to itself and can mint **1B USDG immediately** (~39% of supply, ~25B/24h) and transfer it in the same block (re-simulated onchain) on Ethereum and five other EVM chains; (2) [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) holds untimelocked `SUPPLY_CONTROLLER_MANAGER_ROLE` (can add an uncapped, unrestricted minter instantly), [OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) ownership/LayerZero delegate (225M burst), `ASSET_PROTECTION_ROLE` (freeze/wipe any address), and untimelocked `DEFAULT_ADMIN` on remote PATH messengers; (3) Solana keypair [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) (re-read December 18, 2026 at slot 482,972,424; also the mint's freeze authority) is a direct, uncapped signer on the 1-of-6 Solana mint authority [`8kC6…Dkwy`](https://solscan.io/account/8kC6WyMQvcKynL3oXxJdH1aH6sEpuL4KQHX2tY8nDkwy) and upgrades the Solana PATH program. [LlamaRisk's Aave V3 onboarding review](https://governance.aave.com/t/arfc-onboard-usdg-to-aave-v3-core-instance/23271) documents [`0x3Af3…024B`](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) as backed by Paxos's proprietary offline HSMs enforcing multi-person approvals, and Paxos operates regulated institutional custody infrastructure (including its [Fordefi MPC acquisition](https://www.paxos.com/blog/paxos-acquires-fordefi-to-build-the-custody-infrastructure-layer-to-power-the-on%2Dchain-economy)). X Layer, Ink, and Robinhood Chain mirror Ethereum (read December 18, 2026): SC2 is a 1B self-whitelisted controller, the MPC wallet holds untimelocked `SUPPLY_CONTROLLER_MANAGER_ROLE`, `PAUSE_ROLE`, and `ASSET_PROTECTION_ROLE`, and token and SupplyControl admin is a 24h timelock ([Robinhood Chain](https://robinhoodchain.blockscout.com/address/0xcfa0388f5ddf905fdc08c45c716c15dc10a14c6f), [Ink](https://explorer.inkonchain.com/address/0x2b534e4fE7bC54a35Aab64fef94a1c2cFF03eB59), [X Layer](https://www.oklink.com/x-layer/evm/address/0x9a74BEc7b416fc907dB9ea9cB2b9619B89bee5d4)) with the MPC wallet as sole proposer, executor, and canceller. Holders on all three chains match their complete role-event histories. Per Paxos's [PATH guide](https://docs.paxos.com/guides/path/how-it-works), Paxos operates the attestation service and signs every SC5 mint with two separately managed keys (the witness and attestor EOAs).

> **MPC quorum needs validation:** [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (along with Paxos institutional mint wallets [SC2 `0x2fb0…41a4`](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) and Solana [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk)) is accepted as multi-party institutional HSM/MPC custody based on [LlamaRisk's Aave V3 onboarding review](https://governance.aave.com/t/arfc-onboard-usdg-to-aave-v3-core-instance/23271) and Paxos's regulated issuer controls. This can't be confirmed onchain. Validation: `TODO: ask the team for proof of the signing threshold and transaction policy`. If the quorum is below 3 signers, the Total centralization gate applies.

Token and SupplyControl UUPS upgrades and token facet changes sit behind [Token Admin Timelock (24h)](https://etherscan.io/address/0x9036566eAa5F83E0b9E1161C6c602b0Adf997654), and [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) upgrades sit behind [SC5 Bridge Admin Timelock (24h)](https://etherscan.io/address/0xDd05D7769C622Ab60Aed26318B2a5b0308b77683). However, [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) is the sole `PROPOSER`, `EXECUTOR`, and `CANCELLER` on both timelocks, making the 24h delay an exit window rather than an independent circuit breaker. Both legacy 3-of-20 multisigs ([DEFAULT_ADMIN Multisig](https://etherscan.io/address/0x137Dcd97872dE27a4d3bf36A4643c5e18FA40713), [Operational Multisig](https://etherscan.io/address/0x0644Bd0248d5F89e4F6E845a91D15c23591e5D33)) hold zero onchain roles, contradicting the stale [usdg-contract README](https://github.com/paxosglobal/usdg-contract).

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Self-mint & transfer USDG (`increaseSupplyToAddress`) | [SC2 `0x2fb0…41a4`](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) (issuer wallet, unverified quorum) | No timelock; 1B burst, 277,778/s refill (~25B/24h) per chain across 6 EVM chains | Unbacked supply diluting all holders |
| Add/modify supply controllers, limits & whitelists (`SUPPLY_CONTROLLER_MANAGER_ROLE`) | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (HSM/MPC, unverified quorum) | No timelock; no cap | Unbounded unbacked supply |
| Set OFT peers & DVN quorum, mint via [OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (HSM/MPC, unverified quorum) | No timelock; 225M burst (~450M/24h) | Up to ~450M/24h unbacked supply |
| Freeze & wipe any holder balance (`ASSET_PROTECTION_ROLE`) | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (HSM/MPC, unverified quorum) | No timelock; regulatory control | Any single address's balance |
| Direct Solana USDG mint & PATH program upgrade | [Keypair `2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) (1-of-6 mint signer and freeze authority; re-read Dec 18) | No rate limit, whitelist, or timelock | Unbounded Solana USDG (bridgeable via SC3/SC5) |
| Mint via [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (`completeSend`) | Paxos attestation service: witness [EOA `0x800a…8025`](https://etherscan.io/address/0x800ac3242a6bacfca4b510be2cc6a156f9c28025) + attestor [EOA `0x531f…bfea`](https://etherscan.io/address/0x531f8a5df301199c1a307fdf0353335f0295bfea) | 2 distinct keys (mutually exclusive); 100M/route inbound bucket; 300M burst (~600M/24h) | Up to ~600M/24h unbacked supply |
| Upgrade remote PATH messengers (Arbitrum, Mantle, Ink, X Layer, Robinhood) | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (HSM/MPC, unverified quorum) | No timelock; Ethereum mints still need witness + attestor | 300M remote USDG per chain; 100M/route on ETH |
| Upgrade token/facets, SupplyControl, or SC5 | [Token Admin Timelock (24h)](https://etherscan.io/address/0x9036566eAa5F83E0b9E1161C6c602b0Adf997654) / [SC5 Timelock (24h)](https://etherscan.io/address/0xDd05D7769C622Ab60Aed26318B2a5b0308b77683) ← [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) | 24h delay; no independent canceller | All Ethereum USDG / SC5 mint path |
| Mint to issuance treasury only (SC1 / SC4) | [EOA `0xf845…Abb7`](https://etherscan.io/address/0xf845a0A05Cbd91Ac15C3E59D126DE5dFbC2aAbb7) / [EOA `0x835e…1691`](https://etherscan.io/address/0x835e20DA02D830d6074Ca2341e2928f438121691) | Whitelisted only to [Treasury `0x264b…97B5`](https://etherscan.io/address/0x264bd8291fAE1D75DB2c5F573b07faA6715997B5) (12.6M USDG) | Requires second key (treasury) to move |

**Emergency roles:** [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) holds `PAUSE_ROLE` on [USDG Token](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) and [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (can halt transfers/bridging immediately; cannot move funds via pause alone). Three rewards hot-wallet EOAs ([`0x4e43…eef8`](https://etherscan.io/address/0x4e4336d068df68000d6d6ab326feef9ad4faeef8), [`0x55f7…9684`](https://etherscan.io/address/0x55f78e37adb9d1f6931c1da7314b374558ae9684), [`0x5fd9…2e38`](https://etherscan.io/address/0x5fd949b0fd3a994a6d7e364c82e43be23de22e38)) retain role flags, but their rewards facets were unrouted on December 16, 2026 and the former claim source holds 0 USDG.

### Programmability

- Token transfers, EIP-2612/3009/1271 permits, and `SupplyControl` token-bucket limits execute programmatically onchain with a fixed 1:1 USD peg (no oracle or admin exchange rate).
- Minting, burning, reserve custody, and partner yield distribution are offchain and Paxos-operated (Ethereum V3 onchain claimable-rewards facets were removed on December 16, 2026).

### External Dependencies

- **Banking custodians:** inherent to fiat-backed stablecoins; segregated offchain custody under MAS supervision.
- **LayerZero V2 OFT ([OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4)):** non-critical to holding or transferring Ethereum USDG, but 84% of supply sits on remote chains and SC3 can mint a 225M burst (~450M/24h) to any address. All 6 configured peers (Solana, X Layer, Ink, Arbitrum, Robinhood Chain, Mantle) enforce a 3-of-3 DVN quorum (LayerZero Labs, Canary, Paxos — two independent of Paxos), though the wrapper owner can rewrite peers or DVNs without delay.
- **Paxos attestor bridge ([SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4)):** Paxos-operated burn-and-mint bridge (300M burst, ~600M/24h, unaudited) connecting Ethereum to Arbitrum, Ink, X Layer, Solana, Robinhood Chain, and Mantle (100M inbound bucket per route). Cumulative Ethereum volume reached 221M USDG minted and 169M burned since October 21, 2026.
- **[USDG0 Lock Adapter](https://etherscan.io/address/0xa755782A71Bb7ae05cE9B74646ddb52206b96A65):** Paxos Labs / LayerZero escrow adapter backing [HyperEVM USDG0](https://hyperevmscan.io/token/0x9522133c663ba8C2a8A7b4F63Dd2aC8DccCe1505) (830K USDG escrowed, matching HyperEVM `totalSupply()`; 3-of-3 DVN quorum: Deutsche Telekom, LayerZero Labs, Nethermind; owned by [LayerZero OneSig (3/5)](https://etherscan.io/address/0xD3f64a0018F3eEC5CFf4D2e7e0BD1626Baeb697d)). Not a USDG supply controller — cannot dilute canonical USDG.

## Operational Risk

Paxos (founded 2012, 200+ employees, led by Charles Cascarilla and Rich Teo) has operated regulated stablecoins (USDP, PYUSD, USDG) for 7+ years with zero security incidents. USDG is issued by Paxos Digital Singapore Pte. Ltd. under MAS supervision, claims EU MiCA compliance, and is a sister entity to Paxos Trust Company, N.A. (converted from NYDFS to federal [OCC Charter 25379](https://www.occ.gov/news-issuances/news-releases/2025/nr-occ-2025-125e.pdf) on December 12, 2025; uninsured). Integration docs are strong, but governance disclosure is materially stale: the [usdg-contract README](https://github.com/paxosglobal/usdg-contract) still lists role-less multisigs and omits the MPC wallet, timelocks, facets, and SC5 bridge.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [USDG Token](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) | `paused()`, `isFrozen(vault)`, `FacetUpdate`, `Upgraded`, `RoleGranted` | Any pause, freeze of Yearn address, or unexpected role/facet change | Hourly |
| [USDG Token](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) | `totalSupply()` | >5% change in 24h or >50% cumulative supply shift | Every 6h |
| [SupplyControl](https://etherscan.io/address/0x9a7164112029b81c07636AB7b59fA813E0883BBF) | `SupplyControllerAdded`, `LimitConfigUpdated`, `AllowAnyMintAndBurnAddressUpdated`, whitelist events | Any event (untimelocked; alert immediately on SC1/SC2 whitelist change) | Real-time / Daily |
| [OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) | `PeerSet`, `OwnershipTransferred`, `EndpointV2` DVN config / `delegates()` | Any change (untimelocked, upstream of 225M burst) | Daily |
| [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) | `CrossChainSendCompleted`, `RoleGranted`, `Upgraded`, `mintsPaused()` | Single mint >10M USDG, >100M/24h, or any role/upgrade change | Daily |
| [Token Timelock](https://etherscan.io/address/0x9036566eAa5F83E0b9E1161C6c602b0Adf997654) & [SC5 Timelock](https://etherscan.io/address/0xDd05D7769C622Ab60Aed26318B2a5b0308b77683) | `CallScheduled`, `getMinDelay()`, `hasRole(CANCELLER_ROLE, …)` | Any `CallScheduled` (24h exit window) or delay <24h | Hourly |
| [Solana Mint Authority](https://solscan.io/account/8kC6WyMQvcKynL3oXxJdH1aH6sEpuL4KQHX2tY8nDkwy) | `setAuthority`, direct `mintTo` by [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk), PATH upgrades | Any direct [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) mint or authority change | Daily |
| [Curve USDG/USDC](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) | `balances(1)` (USDC side) | <$10M USDC (10M exit would breach 0.5% slippage) | Daily |
| [Paxos Transparency](https://www.paxos.com/usdg-transparency) | Monthly KPMG attestation | Missed monthly cadence or attestor change | Monthly |

---

## Risk Summary

### Key Risks

- **Critical: Untimelocked issuer mint and admin paths (unverified HSM/MPC quorum).** [SC2 `0x2fb0…41a4`](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) can mint 1B USDG immediately (~25B/24h) to itself across six EVM chains; Solana [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) holds uncapped direct mint power; and [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) can add unlimited supply controllers and reconfigure [OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) peers/DVNs without delay. Signing thresholds cannot be verified onchain; validation remains `TODO` (see [Critical Permission Paths](#critical-permission-paths-and-weakest-link)).
- **Critical: Instant freeze/wipe capability.** `ASSET_PROTECTION_ROLE` can freeze and wipe any holder's USDG immediately (32 EOA freezes recorded, none against DeFi protocols); a frozen vault or collateral contract loses access to funds and becomes unliquidatable.
- **Critical: Unaudited 300M-burst attestor bridge in heavy production.** [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) has minted 221M USDG on Ethereum with no public audit, no bounty scope coverage, mints authorized only by two Paxos-operated keys, and untimelocked remote messenger upgrades.
- **No independent timelock canceller.** [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) is sole proposer, executor, and canceller on both 24h timelocks, making the delay an exit window rather than a circuit breaker.
- **Offchain reserves and stale public docs.** Reserves lack real-time onchain PoR (monthly KPMG attestations only), and the [usdg-contract README](https://github.com/paxosglobal/usdg-contract) contradicts onchain governance by over a year.

### Key Strengths

- **Regulated issuer and 7+ year clean record:** PDS is MAS-supervised, Paxos's US sister entity holds an OCC national trust charter, and no Paxos stablecoin (USDP, PYUSD, USDG) has suffered an exploit or depeg.
- **High-quality, KPMG-attested reserves:** 100% cash and short-duration U.S. Treasury Bills in segregated accounts, examined monthly by KPMG LLP under ISCA standards.
- **Strong core audit coverage and active $1M bounty:** 10 audits across Zellic, Trail of Bits, and Halborn covering core contracts, OFTWrapper, and Solana minter-controller, plus a live $1M Cantina bounty (invite-only).
- **Deep, verified Ethereum exit liquidity:** $10M USDG→USDC clears at 0.048% slippage on [Curve USDG/USDC](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) ($12.4M single-pool ceiling under 0.5%), backed by unlimited 1:1 KYC redemption from Paxos.
- **Over 2 years in production at $2.58B scale:** Sustained >$500M supply for 485 days with tight peg stability ($0.9993–$1.0351 over 365 days).

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Pass, pending offchain threshold validation. Onchain, [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B), [SC2 `0x2fb0…41a4`](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4), and Solana [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) appear as EOAs without an onchain multisig, and Paxos does not publish an exact signer threshold. The gate is lifted because Paxos is an established, regulated issuer (MAS-supervised PDS, OCC-chartered US sister entity) and [LlamaRisk's Aave V3 onboarding review](https://governance.aave.com/t/arfc-onboard-usdg-to-aave-v3-core-instance/23271) documents [`0x3Af3…024B`](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) as backed by Paxos's proprietary offline HSMs enforcing multi-person approvals (`TODO`: validate exact signing thresholds and policies offchain).
- **No audit:** Pass, pending a public audit of [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4). Ten audits cover the core token, [OFTWrapper (SC3)](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4), and Solana `minter-controller`, but SC5 (300M burst, 221M minted) has no public audit; an unmitigated critical defect or failure to publish an audit for SC5 would flip this gate.
- **Unverifiable reserves:** Pass, pending continued monthly [KPMG LLP examinations](https://www.paxos.com/usdg-transparency). Reserves sit fully offchain with no real-time Proof of Reserves; a lapsed attestation cadence or adverse examination would flip this gate.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 1.5/5** - Audits 2.0, Historical 1.0. Ten audits from Zellic, Trail of Bits, and Halborn plus a live $1M invite-only Cantina bounty are offset by [SC5 Attestor Bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (300M burst, 221M minted) running in production with no public audit or bounty scope. Historical scores 1.0 for >2 years live (since Oct 7, 2024), $2.58B supply (>$500M for 485 days), and zero incidents.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.0/5** - Governance 4.0, Programmability 3.0, Dependencies 2.0. Governance matches row 4 on the weakest paths: [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B), [SC2 `0x2fb0…41a4`](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4), and Solana [`2apB…YJjk`](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) are accepted as institutional multi-party HSM/MPC wallets (per [LlamaRisk's Aave V3 onboarding review](https://governance.aave.com/t/arfc-onboard-usdg-to-aave-v3-core-instance/23271) and Paxos's regulated custody controls), but they exercise zero-delay mint, supply-controller-manager, OFTWrapper, and freeze powers with no independent timelock canceller despite 24h timelocks on proxy upgrades. Programmability is row 3 (onchain ERC-20/SupplyControl operations, fixed 1:1 peg, offchain reserves). External Dependencies is row 2 (banking custodians and LayerZero V2 OFT are non-critical to Ethereum transfers; SC5 is issuer infrastructure scored under Audits and Governance).

#### Category 3: Funds Management (Weight: 30%)

**Score: 2.5/5** - Collateralization 2.0, Provability 3.0. Reserves are 100% highest-quality cash and U.S. Treasury Bills in segregated MAS-supervised accounts, but fully offchain (2.0). Monthly KPMG LLP examinations under ISCA standards match row 3 provability with no onchain Proof of Reserves (3.0).

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 1.5/5** - Measured onchain via `get_dy`, a $10M USDG→USDC sell clears at 0.048% slippage on [Curve USDG/USDC](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) ($12.4M ceiling under 0.5%, row 1 depth and large-holder impact), paired with unlimited 1:1 KYC Paxos redemption during business hours (row 2 exit mechanism) for a same-value USD asset.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 1.5/5** - Paxos (since 2012, MAS-supervised issuer, OCC-chartered US sister entity, MiCA) clears row 1 on team and legal/compliance, held at 1.5 by materially stale governance documentation (year-old wrong role holders in GitHub README and undocumented MPC/SC5 infrastructure).

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 1.5 | 20% | 0.30 |
| Centralization & Control | 3.0 | 30% | 0.90 |
| Funds Management | 2.5 | 30% | 0.75 |
| Liquidity Risk | 1.5 | 15% | 0.225 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Final Score** | | | **2.25/5.0** |

Optional age (>2y) and sustained-TVL (>$500M >1y) modifiers are not applied given the unaudited SC5 bridge and untimelocked mint/freeze authority.

### Risk Tier

**Final Risk Tier: Low Risk (Approved with standard monitoring)** — Score 2.25/5.0 (range 1.50–2.49).

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 20, 2026](https://github.com/yearn/risk-score/pull/102) | 2.4 | Initial assessment |
| [June 26, 2026](https://github.com/yearn/risk-score/pull/270) | 2.4 | Reassessment: governance consolidated to MPC wallet, timelock 3h → 24h; score unchanged |
| [July 30, 2026](https://github.com/yearn/risk-score/pull/366) | 2.4 | Reassessment: Robinhood Chain added, LayerZero peers and DVN quorum verified onchain; score unchanged |
| [August 15, 2026](https://github.com/yearn/risk-score/pull/406) | 2.16 | Full review ([#388](https://github.com/yearn/risk-score/issues/388)): US regulator corrected to OCC, SC1/SC2 whitelists and SC3 200M cap corrected, V3 rewards and untimelocked OFTWrapper/no-independent-canceller identified. Audits 2.0→1.5, Centralization 2.8→2.7, Funds 2.75→2.5, Liquidity 2.0→1.5 |
| [December 17, 2026](https://github.com/yearn/risk-score/pull/537) | 2.25 | Reassessment ([#535](https://github.com/yearn/risk-score/issues/535)) and template migration: SC5 unaudited attestor bridge added (300M burst, 221M minted), V3 rewards facets removed Dec 16, supply $2.58B ($418M ETH), Curve 10M slippage 0.048%. Governance 3.0→4.0 (Centralization 2.7→3.0; Total centralization gate lifted accepting Paxos institutional HSM/MPC wallets per LlamaRisk Aave V3 review), Audits 1.5→2.0, Historical 1.5→1.0 |
