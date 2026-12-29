# Protocol Risk Assessment: Paxos USDG (Global Dollar)

- **Assessment Date:** March 20, 2026 (Updated: December 29, 2026)
- **Snapshot:** December 29, 2026
- **Token:** USDG (Global Dollar)
- **Chain:** Ethereum
- **Token Address:** [`0xe343167631d89B6Ffc58B88d6b7fB0228795491D`](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D)
- **Final Score: 2.25/5.0**

## Overview + Links

USDG (Global Dollar) is a dollar stablecoin issued by Paxos through payments firms supervised in Singapore and Finland. This report covers holding USDG on Ethereum and other chains, including Robinhood Chain, for Yearn. Cash, short-term U.S. Treasuries and government money-market funds, all held offchain, back it 1:1. Holders earn nothing onchain; reserve income goes to Paxos's partners.

The main risk is Paxos itself: single wallets, whose signing quorum is unproven, can mint unbacked USDG or freeze any holder with no delay. Only verified Paxos customers can redeem at $1. Everyone else exits through DEXes, where about 11M USDG can be sold at once on Ethereum.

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

- **Unaudited mint path:** the [PATH bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (`CrossChainBridgeMessenger`) can mint 300M USDG in one burst and has minted 312M on Ethereum since October 21, 2026. Its [implementation](https://etherscan.io/address/0xb9de5840469185bc07c217077685fa1eec7b362f#code) is source-verified, but no audit or repository is public and the [PATH guide](https://docs.paxos.com/guides/path) cites none (`TODO`: obtain the audit report from Paxos).
- **Contract surface:** moderate. The [USDG token](https://etherscan.io/address/0xe343167631d89B6Ffc58B88d6b7fB0228795491D) and [SupplyControl](https://etherscan.io/address/0x9a7164112029b81c07636AB7b59fA813E0883BBF) are upgradeable proxies with source-verified implementations ([token](https://etherscan.io/address/0xFACd5ff359adf87822374275699DD518Aaf9A65f#code), [SupplyControl](https://etherscan.io/address/0x9e12c058a20c5b0eebaa00e44a712ec54b838971#code)). The token also routes calls to three verified facets: [payout groups](https://etherscan.io/address/0x77fe0365db15a1ec05833b7c1802d68356a363df), [extensions](https://etherscan.io/address/0x7569ae2be6ac51ed7f92f8167090b52615f86497) and [admin](https://etherscan.io/address/0xe90c0e2fecd06c5875b50f6b13f3b8dbdb4ce946).

### Bug Bounty

- [Paxos on Cantina](https://cantina.xyz/bounties/6a6ef71c-383d-4357-85c1-a0d1dbb6659b) (also on [bugbounty.fyi](https://bugbounty.fyi/programs/paxos-bug-bounty)): live since March 27, 2026, up to **$1M** per finding, invite-only with KYC. The PATH bridge is not listed in scope.
- Paxos has not adopted [SEAL Safe Harbor](https://safeharbor.securityalliance.org/).

## Historical Track Record

- **Time in production:** live since October 7, 2024, with no known exploit. Paxos's older stablecoins are USDP (2018) and PYUSD (2023).
- **Minting error on a sister coin:** on October 15, 2025, the wallet that is SC2 for USDG [minted 300 trillion unbacked PYUSD](https://etherscan.io/tx/0xc45dd1a77c05d9ae5b2284eea5393ecce2ac8a7e88e973c6ba3fe7a18bf45634) by mistake and [burned it](https://etherscan.io/tx/0xaa532ae7f06cccdbdc226f59b68733ae8594464a98e128365f8170e305c34f4b) 22 minutes later. Paxos called it an [internal technical error](https://www.theblock.co/post/374870/paxos-mistakenly-mints-300-trillion); the tokens never left its wallet. SC2 then had no mint cap on either coin.
- **Scale:** [$2.56B](https://stablecoins.llama.fi/stablecoin/286) across all chains, above $500M since August 19, 2025. The largest shares are X Layer (41.9%), Robinhood Chain (21.5%), Ethereum (19.2%, [492M USDG](https://etherscan.io/token/0xe343167631d89B6Ffc58B88d6b7fB0228795491D)) and Solana (12.8%). Every chain's USDG is the same claim on Paxos.
- **Peg:** daily closes over the past year ranged from $0.9993 to $1.0351 ([CoinGecko](https://www.coingecko.com/en/coins/global-dollar)); the high came from a thinly traded venue.

## Funds Management

Paxos holds all reserves offchain in segregated accounts. Changes in supply show onchain; changes in reserves show only in monthly attestations.

### Accessibility

- Minting and redeeming with Paxos needs a verified account, at 1:1 with no protocol fee. Anyone can hold, transfer or trade USDG. Steps are in the [fund flows](../flows/paxos-usdg.yaml#deposit).

### Token Mint Authority

[SupplyControl](https://etherscan.io/address/0x9a7164112029b81c07636AB7b59fA813E0883BBF) limits how fast each of five minters can create USDG, but checks no backing. SC1 (500M burst) can mint only to Paxos's treasury and SC2 (1B) only to itself. The [OFTWrapper](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) (225M) and the [PATH bridge](https://etherscan.io/address/0x40D16A860e295fb4E096Cdb5e99C32721194add4) (300M) can mint to any address. SC4 is capped at 10 USDG. SC2 has the same 1B limit on the five other EVM chains.

### Collateralization

- **Backing:** at [November 30, 2026](https://framerusercontent.com/assets/c843uA8uUisbW2KlVFJsqHa3Vo.pdf), $2.59B of reserves covered 2.58B USDG: 47% U.S. Treasury bills due within three months, 45% government money-market funds and 8% uninsured bank deposits. They sit in segregated accounts, and Singapore's rules require 1:1 cover.
- **Use as collateral:** Aave v3, Aave v4 and Morpho Blue list USDG on Ethereum to supply and borrow, with no borrowing power, because Paxos can freeze it.

### Provability

- Supply is verifiable onchain on every chain. Reserves are not: there is no onchain proof of reserves.
- [KPMG LLP](https://www.paxos.com/usdg-transparency) examines the reserves monthly under Institute of Singapore Chartered Accountants standards; the latest report covers November 2026.

## Liquidity Risk

- **Normal exit:** verified customers [redeem with Paxos](../flows/paxos-usdg.yaml#redeem-paxos) at $1; domestic wires take [1–3 business days](https://docs.paxos.com/guides/developer/fiat-transfers). Others [sell on Curve](../flows/paxos-usdg.yaml#redeem-curve), where the [Curve USDG/USDC pool](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) pays 0.096% below par for 10M USDG, 0.27% for 11M and 4.3% for 12M.
- **Under stress:** Paxos can pause all transfers or freeze one address at once, which blocks both exits. Holders on other chains first need a [bridge to Ethereum](../flows/paxos-usdg.yaml#bridge), and Paxos does not return USDG burned in a PATH transfer it [declines to sign](https://docs.paxos.com/guides/path/how-it-works).
- **Other way out:** three smaller Ethereum pools hold about $4.7M ([DefiLlama](https://yields.llama.fi/pools)). About half of all trading is on Robinhood Chain DEXes; centralized exchanges handle about $34M a day ([CoinGecko](https://www.coingecko.com/en/coins/global-dollar)).

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [SC2 mint wallet](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) can mint 1B unbacked USDG to itself in one transaction and spend it in the same block, on Ethereum (simulated onchain) and on five other EVM chains. That is about 39% of total supply, and it dilutes every holder. Onchain it is a single address, with no delay or visible quorum, and it is the wallet that [minted 300 trillion PYUSD by mistake](#historical-track-record). Two more wallets are comparably weak: the [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B), which can add an uncapped minter or lift SC2's cap, and the [Solana admin key](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk), any one of six signers that can mint on Solana with no cap.

> **MPC quorum needs validation:** the [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B), [SC2 mint wallet](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) and [Solana admin key](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) are accepted as multi-party HSM/MPC custody based on [LlamaRisk's Aave V3 review](https://governance.aave.com/t/arfc-onboard-usdg-to-aave-v3-core-instance/23271), which describes offline HSMs with multi-person approval for the Operations wallet, and on Paxos's regulated issuer controls. This can't be confirmed onchain. Validation: `TODO: ask the team for proof of the signing threshold and transaction policy`. If the quorum is below 3 signers, the Total centralization gate applies.

Upgrades wait 24 hours: the [Token Admin Timelock](https://etherscan.io/address/0x9036566eAa5F83E0b9E1161C6c602b0Adf997654) controls the token and SupplyControl, and the [PATH Admin Timelock](https://etherscan.io/address/0xDd05D7769C622Ab60Aed26318B2a5b0308b77683) controls the PATH bridge. The Operations wallet is the only proposer, executor and canceller on both, so the delay gives holders time to leave but nobody independent can stop a change. It can also pause and freeze with no delay. The five other EVM chains have the same roles and a 24-hour timelock on the token ([Arbitrum](https://arbiscan.io/address/0x6C9e821aDE9EfC1bcDA763f9942DD7822d6e86b4), [Mantle](https://mantlescan.xyz/address/0xc23fDC608765fADB5A6CAffd288226E1E6681f73), [X Layer](https://www.oklink.com/x-layer/evm/address/0x9a74BEc7b416fc907dB9ea9cB2b9619B89bee5d4), [Ink](https://explorer.inkonchain.com/address/0x2b534e4fE7bC54a35Aab64fef94a1c2cFF03eB59), [Robinhood Chain](https://robinhoodchain.blockscout.com/address/0xcfa0388f5ddf905fdc08c45c716c15dc10a14c6f)).

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Mint USDG to itself | [SC2 mint wallet](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) (unproven quorum) | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#sc2-mint)); 1B burst, ~25B a day on each of six chains | Backing of all USDG |
| Add a minter, or change caps and allowed addresses | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (unproven quorum) | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#controller-added)); no cap | Backing of all USDG |
| Mint USDG on Solana | [Solana admin key](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk), one of six signers on the [mint authority](https://solscan.io/account/8kC6WyMQvcKynL3oXxJdH1aH6sEpuL4KQHX2tY8nDkwy) | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#solana-supply)); no cap | Backing of all USDG |
| Change the LayerZero route's peers or verifiers | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (unproven quorum) | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#oft-config)); 225M burst, ~450M a day | ~450M unbacked USDG a day |
| Sign a false PATH mint | Paxos's [witness](https://etherscan.io/address/0x800ac3242a6bacfca4b510be2cc6a156f9c28025) and [attestor](https://etherscan.io/address/0x531f8a5df301199c1a307fdf0353335f0295bfea) keys (EOAs), both needed | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#path-large-mint)); 100M per source chain, 300M burst, ~600M a day | ~600M unbacked USDG a day |
| Upgrade the PATH contracts on the other EVM chains | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (unproven quorum) | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#remote-path-upgrade), Arbitrum only); 300M burst per chain | 300M unbacked USDG per chain |
| Freeze and wipe a holder's balance | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) (unproven quorum) | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#address-frozen)) | Any one address's full balance |
| Mint to Paxos's treasury | [SC1](https://etherscan.io/address/0xf845a0A05Cbd91Ac15C3E59D126DE5dFbC2aAbb7) (EOA); the [treasury](https://etherscan.io/address/0x264bd8291fAE1D75DB2c5F573b07faA6715997B5) key must also act | None (not monitored yet; [check planned](../monitoring/paxos-usdg.yaml#ethereum-supply)); 500M burst | 500M unbacked USDG |
| Upgrade the token, SupplyControl or PATH bridge | [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B) through the two timelocks | 24h delay | All USDG on Ethereum |

**Emergency roles:** the Operations wallet can also pause USDG transfers, which blocks every exit and liquidation, and pause PATH burns or mints. A pause alone cannot move funds.

### Programmability

- Transfers and mint limits run onchain, and USDG has no exchange rate or oracle. Minting decisions, redemptions, reserves and partner income are run by Paxos offchain.

### External Dependencies

- **Banks and custodians:** hold all reserves. Their failure would hit backing directly; the accounts are segregated and supervised.
- **LayerZero:** the [OFTWrapper](https://etherscan.io/address/0x147BdE4F997f0d4C7544ED0C55eAcf1E5E6bf9c4) links Ethereum to Solana, X Layer, Ink, Arbitrum, Robinhood Chain and Mantle. Each route needs three of three verifiers: LayerZero Labs, Canary and Paxos. Holding USDG on Ethereum does not depend on it.
- **PATH:** Paxos's own burn-and-mint bridge to the same six chains, live since October 21, 2026. Paxos runs the [signing service](https://docs.paxos.com/guides/path/how-it-works) and both keys, so holders on other chains rely on Paxos to complete a transfer.
- **USDG0 on HyperEVM:** a separate [LayerZero lock adapter](https://etherscan.io/address/0xa755782A71Bb7ae05cE9B74646ddb52206b96A65) holds 654,000 USDG. It cannot mint USDG, so its failure would reach only that amount.

## Operational Risk

Paxos was founded in 2012, names its leadership and has issued regulated stablecoins since 2018. Its record has blemishes: the October 2025 [PYUSD minting error](#historical-track-record), and a [$48.5M settlement](https://www.mofo.com/resources/insights/250812-nydfs-settles-with-stablecoin-issuer) with New York's regulator in August 2025 over anti-money-laundering controls and its former Binance USD partnership. USDG has [two issuers](https://framerusercontent.com/assets/c843uA8uUisbW2KlVFJsqHa3Vo.pdf): Paxos Digital Singapore, supervised by the Monetary Authority of Singapore, and the much smaller Paxos Issuance Europe, supervised by Finland's FIN-FSA. A sister company, Paxos Trust Company, holds a [U.S. national trust charter](https://www.occ.gov/news-issuances/news-releases/2025/nr-occ-2025-125e.pdf). Integration docs are strong, but governance disclosure is out of date: the [usdg-contract README](https://github.com/paxosglobal/usdg-contract) still names [two](https://etherscan.io/address/0x137Dcd97872dE27a4d3bf36A4643c5e18FA40713) [multisigs](https://etherscan.io/address/0x0644Bd0248d5F89e4F6E845a91D15c23591e5D33) that hold no roles and omits the MPC wallet, the timelocks and PATH.

## Monitoring

What should be watched, and the limits that would raise an alert, are in the [monitoring file](../monitoring/paxos-usdg.yaml).

- **Covered:** nothing yet. Alerts are planned for both timelock queues, new minters and cap changes, unusual mints, LayerZero and PATH settings, pauses and freezes, supply, the Curve pool and the monthly attestation.
- **Not covered:** every zero-delay power in the table above, until those alerts run. Minter, freeze and bridge changes on X Layer, Ink, Robinhood Chain, Mantle and Arbitrum have no planned check beyond total supply and the Arbitrum bridge contract.

---

## Risk Summary

### Key Risks

- **Critical: Unvalidated MPC quorum.** Three Paxos wallets that look like single keys can mint unbacked USDG with no delay. They are treated as multi-party custody, which can't be confirmed onchain, and one minted 300 trillion PYUSD by mistake in 2025; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: Instant freeze and wipe.** Paxos can freeze any address and destroy its USDG with no delay, so a frozen vault or market loses its USDG.
- **Critical: Unaudited bridge that can mint.** PATH can mint 300M USDG at once on two Paxos-run signatures, with no public audit or bounty coverage.
- **Redemption is permissioned.** Holders without a Paxos account depend on DEXes: about 11M USDG can be sold on Curve before the loss passes 0.5%.
- **Reserves are offchain.** Backing is proved only by a monthly KPMG report, so a shortfall could go unseen for weeks.

### Key Strengths

- **Regulated issuer.** Paxos companies are supervised in Singapore, Finland and the U.S. and have issued stablecoins since 2018 with no known exploit.
- **High-quality reserves.** Treasury bills, government money-market funds and cash in segregated accounts, examined monthly by KPMG.
- **Audited core contracts.** Ten audits by Zellic, Trail of Bits and Halborn cover the token, LayerZero wrapper and Solana minter, with a $1M bounty.
- **Real exit liquidity.** Selling 10M USDG on Curve costs 0.096%.
- **Scale and age.** Over two years live, with more than $500M outstanding since August 2025.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Pass, pending proof of the signing quorum. The [Operations MPC Wallet](https://etherscan.io/address/0x3Af3e85f4f97De7AD0f000B724Fb77fE5ffc024B), [SC2 mint wallet](https://etherscan.io/address/0x2fb074FA59c9294c71246825C1c9A0c7782d41a4) and [Solana admin key](https://solscan.io/account/2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk) look like single keys onchain, and Paxos publishes no signer threshold. They are accepted as multi-party custody on the strength of [LlamaRisk's Aave V3 review](https://governance.aave.com/t/arfc-onboard-usdg-to-aave-v3-core-instance/23271) and Paxos's regulated status. A quorum below 3 signers would fail this gate (`TODO`: proof of the threshold and policy from Paxos).
- **No audit:** Pass, pending a public audit of the PATH bridge. Ten audits cover the token, LayerZero wrapper and Solana minter, but none covers PATH.
- **Unverifiable reserves:** Pass, pending continued [monthly KPMG reports](https://www.paxos.com/usdg-transparency). A lapsed or adverse report would fail this gate.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 1.5/5** - Audits 2.0, Historical 1.0. Ten audits and a $1M invite-only bounty are held back by PATH, which mints in production with no public audit or bounty coverage. USDG has been live for over two years with no known exploit and more than $500M outstanding for over a year; the rubric scores age and scale, so the 2025 PYUSD minting error is weighed under Governance.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.0/5** - Governance 4.0, Programmability 3.0, Dependencies 2.0. The weakest path is a zero-delay 1B mint by the SC2 wallet, accepted as multi-party custody with an unproven quorum and a past minting error; the 24-hour timelocks cover only upgrades and have no independent canceller. Transfers and mint limits run onchain, but issuance and reserves are offchain. LayerZero is not needed to hold or transfer USDG on Ethereum; PATH is Paxos's own and is scored under Audits and Governance.

#### Category 3: Funds Management (Weight: 30%)

**Score: 2.5/5** - Collateralization 2.0, Provability 3.0. Reserves are Treasury bills, government money-market funds and cash in supervised accounts, but fully offchain. Proof is a monthly KPMG report with no onchain feed.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 1.5/5** - A 10M USDG sale on the [Curve USDG/USDC pool](https://etherscan.io/address/0xc061caa073f3d95F80f8e5428d32D2d76F5e1622) costs 0.096%, which meets row 1 for depth and large-holder impact, though only by about 1M USDG. Redemption at $1 needs a Paxos account and takes days by wire, which is row 2.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 1.5/5** - A named, regulated team with a clear legal structure, held at 1.5 by governance documentation that names the wrong role holders and by the 2025 regulatory settlement.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 1.5 | 20% | 0.30 |
| Centralization & Control | 3.0 | 30% | 0.90 |
| Funds Management | 2.5 | 30% | 0.75 |
| Liquidity Risk | 1.5 | 15% | 0.225 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Final Score** | | | **2.25/5.0** |

### Risk Tier

**Final Risk Tier: Low Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 20, 2026](https://github.com/yearn/risk-score/pull/102) | 2.4 | Initial assessment |
| [June 26, 2026](https://github.com/yearn/risk-score/pull/270) | 2.4 | Governance consolidated to an MPC wallet; timelock 3h → 24h. Scores held. |
| [July 30, 2026](https://github.com/yearn/risk-score/pull/366) | 2.4 | Robinhood Chain added; LayerZero peers and verifier quorum checked onchain. Scores held. |
| [August 15, 2026](https://github.com/yearn/risk-score/pull/406) | 2.16 | US regulator, minter whitelists and the LayerZero cap corrected; onchain rewards and the wrapper's missing timelock identified. Audits 2.0 → 1.5; Centralization 2.8 → 2.7; Funds 2.75 → 2.5; Liquidity 2.0 → 1.5. |
| [December 29, 2026](https://github.com/yearn/risk-score/pull/537) | 2.25 | An unaudited Paxos bridge (PATH) went live with a 300M USDG burst, and the zero-delay mint and freeze powers were rescored under the weakest-link rule. The Total centralization gate passes pending proof of the MPC quorum. Governance 3.0 → 4.0; Audits 1.5 → 2.0; Historical 1.5 → 1.0. |
