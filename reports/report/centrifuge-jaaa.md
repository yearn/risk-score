# Protocol Risk Assessment: Centrifuge JAAA

- **Assessment Date:** May 28, 2026 (Updated: December 17, 2026)
- **Snapshot:** December 17, 2026
- **Token:** JAAA (Janus Henderson Anemoy AAA CLO Fund Token)
- **Chain:** Ethereum
- **Token Address:** [`0x5a0F93D040De44e78F251b03c43be9CF317Dcf64`](https://etherscan.io/address/0x5a0F93D040De44e78F251b03c43be9CF317Dcf64)
- **Final Score: 2.72/5.0**

## Overview + Links

JAAA is a tokenized share of a BVI fund, managed by Anemoy and sub-advised by Janus Henderson, that buys AAA-rated collateralized loan obligations (CLOs). Yield is the floating interest on those CLOs, and the token price rises with it. This report assesses Ethereum JAAA as collateral or a vault holding for Yearn. Only allowlisted non-US professional investors can hold it. They subscribe and redeem in stablecoins through Anemoy, usually within one business day.

[deJAAA](#dejaaa-wrapper) is a freely transferable note backed by JAAA. It carries every JAAA risk below plus its own. It is not scored separately.

Centrifuge JAAA is not the NYSE-listed Janus Henderson ETF with the same ticker.

**Links:** [Docs](https://docs.centrifuge.io/) · [JAAA pool](https://app.centrifuge.io/pool/281474976710663) · [deJAAA pool](https://app.centrifuge.io/pool/281474976710659) · [Fund page](https://www.anemoy.io/funds/jaaa) · [rwa.xyz](https://app.rwa.xyz/assets/JAAA) · DefiLlama: [JAAA](https://defillama.com/rwa/asset/JAAA), [Centrifuge](https://defillama.com/protocol/centrifuge)

## Audits and Due Diligence Disclosures

JAAA moved from Centrifuge V3.1 to V3.3 on December 15, 2026. deJAAA still runs on V3.1. Code is in the [protocol repository](https://github.com/centrifuge/protocol), and all reports are in its [audits folder](https://github.com/centrifuge/protocol/tree/main/docs/audits).

| Date | Firm | Scope |
|------|------|-------|
| Nov 2026 | Sherlock | [V3.3 deployment check](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-11-Sherlock.pdf): bytecode, ownership and constructors match the release; no findings |
| Aug–Sep 2026 | Sherlock, BurraSec, Certora | V3.3: [Sherlock Aug](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-08-Sherlock.pdf), [Sherlock Sep](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-09-Sherlock.pdf), [BurraSec](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-09-burraSec.pdf), [formal verification](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-09-FV.pdf) |
| Jun–Aug 2026 | yAudit, BurraSec | V3.3 policy layer and bridge: [yAudit](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-06-yAudit-v3.3.pdf), [BurraSec](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-08-burraSec-v3.3.pdf), [bridge](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-07-burraSec-bridge.pdf) |
| Sep 2025–Feb 2026 | BurraSec, yAudit, Sherlock | V3.1: [yAudit](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-01-yAudit.pdf), [Sherlock contest](https://audits.sherlock.xyz/contests/1028), [deployment](https://github.com/centrifuge/protocol/blob/main/docs/audits/2026-02-Sherlock-deployment.pdf) |
| Feb–Aug 2025 | Cantina, yAudit, BurraSec, Recon, xmxanuel | V3.0, in the [audits folder](https://github.com/centrifuge/protocol/tree/main/docs/audits) |

The audits cover what managers can do; they do not cover who holds the manager roles. The contract surface is large: a Hub and Spoke on every chain, asynchronous vaults, transfer hooks, a policy layer and cross-chain messaging.

### Bug Bounty

[Cantina](https://cantina.xyz/bounties/6cc9d51a-ac1e-4385-a88a-a3924e40c00e) runs a live program covering V3.3 with a $250,000 maximum payout.

## Historical Track Record

- **Time in production:** Centrifuge V3 launched on [July 24, 2025](https://centrifuge.io/blog/centrifuge-v3-multichain-launch). The V3.3 contracts JAAA now uses were [activated on November 25, 2026](https://etherscan.io/tx/0x30a4d0aa613c83b562952e58d81e14bb651a28d9b8747f4e766f504803be0c72). No security incidents were found on V3.
- **Scale:** fund assets are [$621M](https://app.rwa.xyz/assets/JAAA). They started with a [$1B Grove allocation](https://centrifuge.io/blog/centrifuge-janus-henderson-grove-tokenized-aaa-clo-fund) in June 2025 and fell to [about $438M](https://github.com/yearn/risk-score/pull/173) in May 2026.
- **Price history:** 1 JAAA is worth 1.0610 USDC. The largest daily fall found on V3.1 and V3.3 was [0.21% on March 4, 2026](https://etherscan.io/tx/0x68419900e25e5933b30152be759dae7d145fb7984ac5ac75a019d11f6b8aa6bc). Published prices did not fall between October 26 and December 16, 2026.
- **Holder concentration:** [Grove](https://etherscan.io/address/0x491edfb0b8b608044e227225c715981a30f3a44e) holds 40.7% of Ethereum supply and [Aave Horizon](https://etherscan.io/address/0xb0ec6c4482ac1ef77be239c0ac833cf37a27c876) 24.2%. rwa.xyz counts 35 holders.

## Funds Management

Investor cash funds CLO purchases held offchain by the fund's custodian. The contracts hold only a small settlement balance, $0.95M in the [JAAA escrow](https://etherscan.io/address/0xD7e43ad1eE56CFb2D3B71741f099FD0E977a99ea) at the snapshot.

### Accessibility

- Allowlisted non-US professional investors only, with a $500,000 minimum.
- Subscriptions are requested, approved by the pool manager, then claimed. They are not atomic.
- The fund charges 0.50% a year plus service-provider costs, with no entry or exit fee ([pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreiauaazfd67dsxvihul4vrckaymurmxpetfaz2o77l2nnsbgv7tkry)).

### Token Mint Authority

The [share token registrar](https://etherscan.io/address/0x40528a15450A9347E4459cdcE8fa79EF08EeD4b4) mints JAAA when the [Spoke](https://etherscan.io/address/0xFD45a51C54D9A5C96019a61664AD69480c52ee97) or an incoming bridge message tells it to. Contracts with the Spoke manager role can call `issue` directly. One of them, the [ShareManager](https://etherscan.io/address/0xee60164f414d1129315edb65670ef155d57fd0f7), lets the pool manager mint with no deposit, supply cap or rate limit, after a 6-hour delay. The recipient must be allowlisted. [Root](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) is the only other address that can mint.

### Collateralization

- **Backing:** the fund holds AAA-rated, floating-rate CLO tranches, the most senior part of the CLO structure. [Pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreiauaazfd67dsxvihul4vrckaymurmxpetfaz2o77l2nnsbgv7tkry) lists 36 positions worth $577M. The largest is 5.2%.
- **Custody:** the metadata names J.P. Morgan as custodian, Trident Trust as administrator and MHA Cayman as auditor. All CLOs are offchain.
- **Rating:** the metadata cites a Particula AAA rating from November 2025.
- **Losses:** there is no onchain liquidation or reserve. Any fall in CLO value passes to holders through the price.

### Provability

- **Reserves can't be checked onchain.** The published holdings list is priced on September 22, 2026. It is 86 days old and covers 93% of reported assets. A signed custody statement, or a same-date reconciliation of assets to share supply, was not available (`TODO`: request from Anemoy).
- **The price is set by the pool manager.** Trident Trust calculates the fund's value daily. The manager publishes it on weekdays, usually about a day later and about three days later after a weekend.
- **Price limits are new.** The [pool policy](https://etherscan.io/address/0x95536Fb5D83E01A5B9F48E2FCEC91f5AF3Ae6795), installed on [December 16](https://etherscan.io/tx/0x5b7689be28f2e8bc4a90f79f78111bb5d48e26689991732d36bc59eaefc6b67c), makes any move of 0.1% or more, or faster than about 0.1% a day, wait 6 hours. They took effect with the [December 17 price update](https://etherscan.io/tx/0x1b4d07494637f25780868be2c5005b5252abbdad7ab63140ca82ab28e23240c4). The limits cap the size of a move, not whether the price is right.
- **[Chronicle](https://chroniclelabs.org/dashboard/proof-of-asset/janus-henderson-anemoy-aaa-clo-fund)** publishes fund data for comparison. It does not audit the assets or block a bad price.

### deJAAA wrapper

[deJAAA](https://etherscan.io/address/0xAAA0008C8CF3A7Dca931adaF04336A5D808C82Cc) is a tokenized note issued by Open Market Factory Limited, not a fund share ([pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreibaigdkggcqvg67kcgjfmnjnvsaczi5a2csmar356anotdi46leyi)). Ethereum supply is 18.5M, priced at 1.0593 USDC.

- **Backing:** the [deJAAA escrow](https://etherscan.io/address/0x798712d8fea603e007a43f4705af98dc6b76258a) holds 17.3M JAAA. It covered deJAAA supply until [$1.5M of deJAAA](https://etherscan.io/tx/0x8af92415c433195100c13ede6b58227fc8e98ff98a5ba48be96ef3694839ea25) was minted on December 17; a JAAA mint of the same value is scheduled for December 18.
- **Its backing can be taken with no delay.** deJAAA's manager EOA [`0x6525…80a9`](https://etherscan.io/address/0x65251e0918cbecf3663af33c4d0508661ebd80a9) can withdraw all of it to itself. A [2/7 Safe](https://etherscan.io/address/0x227942bd9c3e4eca1b76e8199e407e6c52fdacd6) holds the same role.
- **No price limits:** a third EOA, [`0x24e6…4b8c`](https://etherscan.io/address/0x24e671c4be31f19dde3b02fac62ca467f61d4b8c), can set any deJAAA price. A [3/8 Safe](https://etherscan.io/address/0x742d100011ffbc6e509e39dbcb0334159e86be1e) holds the same role.
- **Most supply mirrors Stellar:** 96.7% of Ethereum deJAAA sits at a keyless [Stellar mirror address](https://etherscan.io/address/0x665ec2ceb9996e7e130a095ca36956aab8a71703) that no one controls. `TODO`: who can mint deJAAA on Stellar.

## Liquidity Risk

- **Normal exit:** redeem through Anemoy at fund value, in USDC, AUSD or USDT. Stated settlement is same day for requests before 10:00 ET and next business day before 15:00 ET. Centrifuge reports [93 redemptions totaling $717M](https://governance.aave.com/t/risk-stewards-jaaa-reserve-parameter-update-on-aave-v3-horizon-2026-10-15/25854) from October 2025 to October 2026. All were paid within two business days, including one of $327M.
- **Under stress:** Anemoy must sell CLOs to fund large exits and the pool manager must approve each batch. The manager can also freeze a holder. Exits during a long CLO market freeze are untested.
- **Other way out:** none verified for JAAA, since buyers must be allowlisted. deJAAA can trade on DEXes, but its executable depth is unverified.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the pool manager, a [Fordefi wallet (3+ signers)](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec), can mint unbacked JAAA or burn any holder's balance after a 6-hour delay. All 307M Ethereum JAAA ($326M) is exposed. It does this through the [ShareManager](https://etherscan.io/address/0xee60164f414d1129315edb65670ef155d57fd0f7), added on [December 17](https://etherscan.io/tx/0x887afb521510633f9130efd10c02ab71af3cacf9ad906bafb24871e5f1876939). It can also appoint a new Spoke manager after 6 hours, and a Spoke manager can move any balance with no further delay.

**No one else can stop it.** Only a Hub manager can cancel a pending action, and this wallet is the only one. Centrifuge's optional [Supervisor](https://github.com/centrifuge/protocol/blob/main/src/managers/hub/Supervisor.sol), which lets outsiders veto, has not been deployed for JAAA. The delay gives holders a warning, but redemptions usually take longer than 6 hours. The wallet has [scheduled a mint of 1.41M JAAA](https://etherscan.io/tx/0x449775697778ab7ad22d33b02bce58adba550d6c6690e4d432e63888a80b552f) to deJAAA's manager EOA, executable from 01:30 UTC on December 18. Its value matches [deJAAA minted](https://etherscan.io/tx/0x8af92415c433195100c13ede6b58227fc8e98ff98a5ba48be96ef3694839ea25) the same day (`TODO`: confirm with Centrifuge).

> **MPC quorum needs validation:** the [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) is treated as a multisig of at least 3 signers based on a Fordefi attestation held by Yearn, under the [MPC wallet rule](https://github.com/yearn/risk-score/blob/master/reports/README.md#mpc-wallet-rule). This can't be confirmed onchain. Validation: the Yearn team confirmed the attestation on December 17, 2026; it is not public. `TODO`: record the exact threshold and who can change the signing policy. If the quorum is below 3 signers, the Total centralization gate applies.

An EOA that could mint or move any JAAA with no delay lost that role on December 17, on [Ethereum](https://etherscan.io/tx/0x63bbd26b35e064e6e21e0757a519817a2325e0ff1f6a32d8e23b9ac941c97589), [Base](https://etherscan.io/tx/0x7b76e9ff59655cf49d140ce198cb7cf5f35898c5c97f8f63198ddbf058625a1f) and [BNB](https://etherscan.io/tx/0xdda2e824b90318e9e30c9b5b8758e647507fa20407e4cdbb0ac4fc9a55829899). Hub records show no other chain had granted it.

Core contracts are not upgradeable proxies. New protocol permissions go through Root, controlled by the [Protocol Admin Safe (4/9)](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) with a 48-hour delay.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Mint unbacked JAAA, or burn any holder's balance | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) via [ShareManager](https://etherscan.io/address/0xee60164f414d1129315edb65670ef155d57fd0f7) | 6h delay, no cap, no independent veto | All Ethereum JAAA |
| Appoint managers that can move any balance; change bridge adapters | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | 6h delay, no independent veto | All JAAA |
| Remove the pool policy | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | 24h delay, no independent veto | All JAAA |
| Set the JAAA price | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | 6h delay above the limits | Pending requests; lenders pricing JAAA |
| Mint or take over through new permissions | [Protocol Admin Safe (4/9)](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) via [Root](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) | 48h timelock | All JAAA |
| Withdraw deJAAA's backing | [EOA `0x6525…80a9`](https://etherscan.io/address/0x65251e0918cbecf3663af33c4d0508661ebd80a9) | None | All deJAAA (17.3M JAAA) |
| Withdraw deJAAA's backing | [deJAAA Safe (2/7)](https://etherscan.io/address/0x227942bd9c3e4eca1b76e8199e407e6c52fdacd6) | None | All deJAAA (17.3M JAAA) |

Hub records list two other JAAA Spoke managers across all chains: the [request manager](https://etherscan.io/address/0x6Be399321C6c4Ea0C1446FA5bDC05DB4a01C3851) and an [off-ramp contract](https://etherscan.io/address/0x987e6723e6b73814dadafe05c68af815c1e984b4) that pays only allowlisted receivers. `TODO`: the operators allowed to use deJAAA's [onchain portfolio manager](https://etherscan.io/address/0x3deac8a895a3bcbdad206e3fb6105bc7a71d94d4), which can also move its backing.

**Emergency roles:** the Protocol Admin Safe, or any one of its owners, can pause cross-chain messages at once; only the Safe can unpause. The pause does not stop calls on Ethereum, so it would not stop the pool manager. The Fordefi wallet can freeze a holder at once.

### Programmability

Deposits and redemptions follow onchain accounting, but the pool manager approves every batch. Batch prices more than 0.25% away from the published price wait 6 hours. The price itself is calculated offchain and published by the manager, within the [limits above](#provability).

### External Dependencies

- **Fund service providers:** Anemoy (issuer), Janus Henderson (portfolio), J.P. Morgan (custody) and Trident Trust. Failure of any of them could delay or impair redemptions.
- **Bridges:** JAAA is minted on arrival, so a forged message would create unbacked tokens. Every route into Ethereum needs both LayerZero and Chainlink CCIP ([MultiAdapter](https://etherscan.io/address/0x108a78487c9A2D5fd4435B64392D806392Bc0B92)). A [rate limit](https://etherscan.io/address/0xCfCEec14c7cddF25A800c0Bc49a0Fa457cB4b605) caps bridging at 10M JAAA a day from each larger chain and 1M from Monad, Pharos, X Layer and Arc. deJAAA still uses the V3.1 routes, which pair LayerZero with Axelar on Base, Arbitrum, Avalanche and BNB.
- **Solana and Stellar supply:** 83.5M Ethereum JAAA (27%) sits at two keyless addresses, the [Solana mirror](https://etherscan.io/address/0x5d2c428e04f3a10b963f5c8f216071ddcdbdd03b) and the [Stellar mirror](https://etherscan.io/address/0xf26efa5b4a207f63fdd8bb881ca789ded2ab4836), matching JAAA issued on those chains. No one holds their keys; only a Spoke manager can move them. On Solana, a single key, [`BUo4…oRK4`](https://solscan.io/account/BUo4FKP1hSAZ1zcNGzJHTS1V9zcQM8fzUFpYj1NboRK4), can mint [JAAA](https://solscan.io/token/AAAJXeGjpKu7W3X4QTSU4pm1Wbj4G2LPcdg7A6xJLLyG) and move any holder's balance there, but not on Ethereum. `TODO`: that key's signing setup, and who can mint on Stellar.
- **Stablecoins:** settlement relies on USDC, AUSD and USDT, whose issuers can freeze balances.

## Operational Risk

The Centrifuge, Anemoy and Janus Henderson teams are public, and the protocol is well documented. The fund is a BVI Professional Fund regulated by the BVI Financial Services Commission. The main gaps are undisclosed operators and signing thresholds for the wallets above. No public incident-response plan was found.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Spoke registry](https://etherscan.io/address/0x6a5FDE6D790993a3E5d07d7D05F1345354470F48) | `UpdateManager`, `SetPolicy` for pool 281474976710663 | Any change; a new EOA manager would fail the centralization gate | Hourly |
| [Spoke](https://etherscan.io/address/0xFD45a51C54D9A5C96019a61664AD69480c52ee97) | `TransferSharesFrom`, `Issue`, `Withdraw` for pool 281474976710663 | Any call by an EOA | Hourly |
| [ShareManager](https://etherscan.io/address/0xee60164f414d1129315edb65670ef155d57fd0f7) | `Issue`, `Revoke` for pool 281474976710663 | Any event; check what backs each mint | Hourly |
| [Hub registry](https://etherscan.io/address/0xC81236A945503DdA6eCC4E544A5060a554e58745) | `AuthorizationScheduled`, `UpdateManager`, `SetPolicy` | Any event; leaves at least 6h to react | Hourly |
| [JAAA vault](https://etherscan.io/address/0x4880799ee5200fc58da299e965df644fbf46780b) | `convertToAssets(1e6)` | Move over 0.25% in a day | Daily |
| [Spoke registry](https://etherscan.io/address/0x6a5FDE6D790993a3E5d07d7D05F1345354470F48) | `pricePoolPerShareComputedAt(281474976710663, 0x00010000000000070000000000000001)` | Older than 120h | Daily |
| [JAAA](https://etherscan.io/address/0x5a0F93D040De44e78F251b03c43be9CF317Dcf64) | `totalSupply()` against [reported assets](https://app.rwa.xyz/assets/JAAA) | Supply change with no matching request or bridge transfer | Daily |
| [MultiAdapter](https://etherscan.io/address/0x108a78487c9A2D5fd4435B64392D806392Bc0B92) | `SetAdapters`; `quorum` and `threshold` | Any change, or either below 2 | Daily |
| [Root](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) | `paused()`, `ScheduleRely`, `Rely` | Any change | Hourly |
| [deJAAA escrow](https://etherscan.io/address/0x798712d8fea603e007a43f4705af98dc6b76258a) | JAAA balance × price against deJAAA supply × price | Below 100%, or migration of the pool to V3.3 | Daily |
| [Pool metadata](https://app.centrifuge.io/pool/281474976710663) | Holdings price date and total | Older than 45 days, or under 95% of reported assets | Weekly |

---

## Risk Summary

### Key Risks

- **Critical: one wallet can mint or burn JAAA after 6 hours.** The pool manager can dilute or wipe out holders, and no one else can veto it.
- **Critical: MPC quorum is validated offchain only.** The pool manager is treated as a 3+ signer Fordefi wallet, confirmed December 17, 2026; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: deJAAA's backing can be drained.** Its own manager EOA can withdraw all 17.3M JAAA, on top of the JAAA risks.
- **Reserves are offchain.** Holders rely on the administrator's price and a holdings list last priced on September 22.
- **Exits depend on Anemoy.** Redemptions need manager approval and CLO sales, and no other JAAA exit was verified.

### Key Strengths

- **High-quality assets.** The fund holds AAA-rated senior CLO tranches.
- **Redemptions have worked at size.** 93 exits totaling $717M were paid within two business days.
- **New limits on the pool manager.** Large price moves, new managers and bridge changes now wait at least 6 hours.
- **Heavily audited code.** Several firms reviewed V3.3, and Sherlock matched the deployment to the release.
- **Safer bridging.** Every route into Ethereum needs two independent bridges and has a daily limit.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Pass. It relies on the Fordefi attestation of at least 3 signers for the pool manager; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link). A lower quorum, or a new EOA manager on any Spoke, would fail it.
- **Unverifiable reserves:** Pass, pending a current custody statement. It rests on the administrator's daily value and the dated holdings list.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 1.75/5** - Audits 1.5, Historical 2.0. Several top firms audited V3.3, but the surface is large and the bounty is $250,000. Centrifuge V3 has run for almost 17 months above $100M without an incident, and Historical is scored on that record. The V3.3 release JAAA now uses [reworked the Hub and Spoke contracts](https://github.com/centrifuge/protocol/compare/v3.1.1...v3.3.0) and has been live for three weeks.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.17/5** - Governance 4.0, Programmability 3.0, Dependencies 2.5. The weakest path is a wallet of at least 3 signers with a 6-hour delay (row 4), and no one else can veto it. The price is offchain but has onchain limits. Two-bridge approval and rate limits offset the reliance on fund service providers and on a single key for Solana supply.

#### Category 3: Funds Management (Weight: 30%)

**Score: 3.25/5** - Collateralization 3.0, Provability 3.5. Assets are AAA-rated but fully offchain. The administrator reports the value daily, while the holdings list is 86 days old and no custody statement was available.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 2.5/5** - Direct redemptions have been paid within two business days, including $327M in one order. Stressed exits and secondary depth are unverified.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 1.5/5** - Public teams, strong documentation and a regulated fund, with undisclosed wallet operators.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 1.75 | 20% | 0.350 |
| Centralization & Control | 3.17 | 30% | 0.950 |
| Funds Management | 3.25 | 30% | 0.975 |
| Liquidity Risk | 2.5 | 15% | 0.375 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Final Score** | | | **2.72/5.0** |

### Risk Tier

**Final Risk Tier: Medium Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [May 28, 2026](https://github.com/yearn/risk-score/pull/173) | 2.60 | Initial assessment |
| [July 14, 2026](https://github.com/yearn/risk-score/pull/320) | 2.60 | Refreshed management, assets, holdings, custody and mint authority. Score unchanged. |
| [August 20, 2026](https://github.com/yearn/risk-score/pull/418) | 2.60 | Corrected the second bridge on four routes from Chainlink CCIP to Axelar. Score unchanged. |
| [October 26, 2026](https://github.com/yearn/risk-score/pull/554) | 2.70 | Governance and Provability raised for pool-manager powers without a delay and limited offchain evidence. Liquidity lowered after reviewing 93 settlements. |
| [December 17, 2026](https://github.com/yearn/risk-score/pull/643) | 2.72 | JAAA moved to V3.3 with a 6-hour delay on the pool manager. The EOA with unlimited mint and transfer power was removed, and the pool manager counts as a 3+ signer wallet under the MPC wallet rule. Historical held at 2.0 on V3's record, Provability 3.5 (old holdings list), Programmability 3.0 (price limits). |
