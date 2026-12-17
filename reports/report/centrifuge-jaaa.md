# Protocol Risk Assessment: Centrifuge JAAA

- **Assessment Date:** May 28, 2026 (Updated: December 16, 2026)
- **Snapshot:** December 16, 2026
- **Token:** JAAA (Janus Henderson Anemoy AAA CLO Fund Token)
- **Chain:** Ethereum
- **Token Address:** [`0x5a0F93D040De44e78F251b03c43be9CF317Dcf64`](https://etherscan.io/address/0x5a0F93D040De44e78F251b03c43be9CF317Dcf64)
- **Final Score: 5.00/5.0**
- **Status:** GATED — score capped by the "total centralization" critical gate (one EOA can mint JAAA and move any holder's balance with no delay); ungated weighted score is 2.92 (Medium). No realized loss event.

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
- **Price history:** 1 JAAA is worth 1.0609 USDC. The largest daily fall found on V3.1 and V3.3 was [0.21% on March 4, 2026](https://etherscan.io/tx/0x68419900e25e5933b30152be759dae7d145fb7984ac5ac75a019d11f6b8aa6bc). Published prices did not fall between October 26 and December 15, 2026.
- **Holder concentration:** [Grove](https://etherscan.io/address/0x491edfb0b8b608044e227225c715981a30f3a44e) holds 40.6% of Ethereum supply and [Aave Horizon](https://etherscan.io/address/0xb0ec6c4482ac1ef77be239c0ac833cf37a27c876) 24.4%. rwa.xyz counts 35 holders.

## Funds Management

Investor cash funds CLO purchases held offchain by the fund's custodian. The contracts hold only a small settlement balance, $6,750 in the [JAAA escrow](https://etherscan.io/address/0xD7e43ad1eE56CFb2D3B71741f099FD0E977a99ea) at the snapshot.

### Accessibility

- Allowlisted non-US professional investors only, with a $500,000 minimum.
- Subscriptions are requested, approved by the pool manager, then claimed. They are not atomic.
- The fund charges 0.50% a year plus service-provider costs, with no entry or exit fee ([pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreiauaazfd67dsxvihul4vrckaymurmxpetfaz2o77l2nnsbgv7tkry)).

### Token Mint Authority

The [share token registrar](https://etherscan.io/address/0x40528a15450A9347E4459cdcE8fa79EF08EeD4b4) mints JAAA when the [Spoke](https://etherscan.io/address/0xFD45a51C54D9A5C96019a61664AD69480c52ee97) or an incoming bridge message tells it to. Any address with the Spoke manager role can call `issue` directly. That call needs no deposit and has no supply cap or rate limit. The recipient must be allowlisted. [Root](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) is the only other address that can mint.

### Collateralization

- **Backing:** the fund holds AAA-rated, floating-rate CLO tranches, the most senior part of the CLO structure. [Pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreiauaazfd67dsxvihul4vrckaymurmxpetfaz2o77l2nnsbgv7tkry) lists 36 positions worth $577M. The largest is 5.2%.
- **Custody:** the metadata names J.P. Morgan as custodian, Trident Trust as administrator and MHA Cayman as auditor. All CLOs are offchain.
- **Rating:** the metadata cites a Particula AAA rating from November 2025.
- **Losses:** there is no onchain liquidation or reserve. Any fall in CLO value passes to holders through the price.

### Provability

- **Reserves can't be checked onchain.** The published holdings list is priced on September 22, 2026. It is 85 days old and covers 93% of reported assets. A signed custody statement, or a same-date reconciliation of assets to share supply, was not available (`TODO`: request from Anemoy).
- **The price is set by the pool manager.** Trident Trust calculates the fund's value daily. The manager publishes it on weekdays, usually about a day later and about three days later after a weekend.
- **Price limits are new and not yet active.** The [pool policy](https://etherscan.io/address/0x95536Fb5D83E01A5B9F48E2FCEC91f5AF3Ae6795), installed on [December 16](https://etherscan.io/tx/0x5b7689be28f2e8bc4a90f79f78111bb5d48e26689991732d36bc59eaefc6b67c), makes any move of 0.1% or more, or faster than about 0.1% a day, wait 6 hours. The first price after installation is exempt, and it had not been published at the snapshot. The limits cap the size of a move, not whether the price is right.
- **[Chronicle](https://chroniclelabs.org/dashboard/proof-of-asset/janus-henderson-anemoy-aaa-clo-fund)** publishes fund data for comparison. It does not audit the assets or block a bad price.

### deJAAA wrapper

[deJAAA](https://etherscan.io/address/0xAAA0008C8CF3A7Dca931adaF04336A5D808C82Cc) is a tokenized note issued by Open Market Factory Limited, not a fund share ([pool metadata](https://ipfs.centrifuge.io/ipfs/bafkreibaigdkggcqvg67kcgjfmnjnvsaczi5a2csmar356anotdi46leyi)). Ethereum supply is 17.1M, priced at 1.0593 USDC.

- **Backing:** the [deJAAA escrow](https://etherscan.io/address/0x798712d8fea603e007a43f4705af98dc6b76258a) holds 17.3M JAAA, which covers deJAAA supply at current prices.
- **Its backing can be taken in two ways, with no delay.** The EOA described [below](#critical-permission-paths-and-weakest-link) can move the escrow's JAAA. deJAAA's own manager EOA [`0x6525…80a9`](https://etherscan.io/address/0x65251e0918cbecf3663af33c4d0508661ebd80a9) can withdraw all of it to itself.
- **No price limits:** a third EOA, [`0x24e6…4b8c`](https://etherscan.io/address/0x24e671c4be31f19dde3b02fac62ca467f61d4b8c), can set any deJAAA price. A [3/8 Safe](https://etherscan.io/address/0x742d100011ffbc6e509e39dbcb0334159e86be1e) holds the same role.
- **Most supply sits in one EOA:** the [Stellar escrow](https://etherscan.io/address/0x665ec2ceb9996e7e130a095ca36956aab8a71703) holds 96.5% of Ethereum deJAAA. Who controls it is undisclosed (`TODO`).

## Liquidity Risk

- **Normal exit:** redeem through Anemoy at fund value, in USDC, AUSD or USDT. Stated settlement is same day for requests before 10:00 ET and next business day before 15:00 ET. Centrifuge reports [93 redemptions totaling $717M](https://governance.aave.com/t/risk-stewards-jaaa-reserve-parameter-update-on-aave-v3-horizon-2026-10-15/25854) from October 2025 to October 2026. All were paid within two business days, including one of $327M.
- **Under stress:** Anemoy must sell CLOs to fund large exits and the pool manager must approve each batch. The manager can also freeze a holder. Exits during a long CLO market freeze are untested.
- **Other way out:** none verified for JAAA, since buyers must be allowlisted. deJAAA can trade on DEXes, but its executable depth is unverified.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** a single EOA, [`0x42b7…208f`](https://etherscan.io/address/0x42b71ced90c43c7ab3cfc5e975e9502884c2208f), can take any JAAA balance on Ethereum in one transaction, or mint JAAA with nothing behind it. All 308M Ethereum JAAA ($326M) is exposed. It holds the manager role on the [Spoke registry](https://etherscan.io/address/0x6a5FDE6D790993a3E5d07d7D05F1345354470F48), and that role has no delay, limit or allowlist on force-transfers.

The December upgrade put limits on the pool manager but not on this EOA. The new policy covers calls to the [Hub](https://etherscan.io/address/0x85056A78e79E5D17A9b25a09377EaA310f69B743). Minting, force-transfers and escrow withdrawals happen on the Spoke, where JAAA has no policy installed. The migration [granted the EOA its role again](https://etherscan.io/tx/0xde5ccbcb9d46bb9163943794a381decad4e5a1b446f624932b1a815ffa1a4e19). Read-only simulations at the snapshot confirmed that it can move Grove's full 125M JAAA to an address that is not allowlisted. The EOA has used this power before, moving [76.2M JAAA](https://etherscan.io/tx/0x5b876192e6acd565a4ca8828c49c262611f5c2b52b8b3d1c67b6fb00c7594ccf) on September 22, 2026.

The pool manager is the second weak path. [Fordefi wallet `0x7bf0…02ec`](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) is the only Hub manager. It can give itself the same Spoke role after 6 hours. Only a Hub manager can cancel a pending action, and it is the only one. Centrifuge's optional [Supervisor](https://github.com/centrifuge/protocol/blob/main/src/managers/hub/Supervisor.sol), which lets outsiders veto, has not been deployed for JAAA.

Both wallets count as EOAs under the [MPC wallet rule](https://github.com/yearn/risk-score/blob/master/reports/README.md#mpc-wallet-rule). Pool metadata names Fordefi as the wallet provider, but no published signing threshold or independent source ties either address to one (`TODO`: ask Centrifuge for the threshold and transaction policy of both).

Core contracts are not upgradeable proxies. New protocol permissions go through Root, controlled by the [Protocol Admin Safe (4/9)](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) with a 48-hour delay.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Move any holder's JAAA to any address | [EOA `0x42b7…208f`](https://etherscan.io/address/0x42b71ced90c43c7ab3cfc5e975e9502884c2208f) | None | All Ethereum, Base and BNB JAAA |
| Mint unbacked JAAA | [EOA `0x42b7…208f`](https://etherscan.io/address/0x42b71ced90c43c7ab3cfc5e975e9502884c2208f) | No cap or delay; allowlisted recipient | All holders, through dilution |
| Withdraw the settlement balance | [EOA `0x42b7…208f`](https://etherscan.io/address/0x42b71ced90c43c7ab3cfc5e975e9502884c2208f) | None | Cash in escrow ($6,750 at snapshot) |
| Appoint Spoke or Hub managers, change bridge adapters | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | 6h delay, no independent veto | All JAAA |
| Remove the pool policy | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | 24h delay, no independent veto | All JAAA |
| Set the JAAA price | [Fordefi wallet](https://etherscan.io/address/0x7bf090b97f896fb77e852cc98aa52a8cb7dc02ec) | 6h delay above the limits; first update exempt | Pending requests; lenders pricing JAAA |
| Mint or take over through new permissions | [Protocol Admin Safe (4/9)](https://etherscan.io/address/0x9711730060C73Ee7Fcfe1890e8A0993858a7D225) via [Root](https://etherscan.io/address/0x7Ed48C31f2fdC40d37407cBaBf0870B2b688368f) | 48h timelock | All JAAA |
| Withdraw deJAAA's backing | [EOA `0x6525…80a9`](https://etherscan.io/address/0x65251e0918cbecf3663af33c4d0508661ebd80a9) | None | All deJAAA (17.3M JAAA) |
| Withdraw deJAAA's backing | [deJAAA Safe (2/7)](https://etherscan.io/address/0x227942bd9c3e4eca1b76e8199e407e6c52fdacd6) | None | All deJAAA (17.3M JAAA) |

On Ethereum, the other JAAA Spoke managers are the [request manager](https://etherscan.io/address/0x6Be399321C6c4Ea0C1446FA5bDC05DB4a01C3851) and an [off-ramp contract](https://etherscan.io/address/0x987e6723e6b73814dadafe05c68af815c1e984b4) that pays only allowlisted receivers. `TODO`: the operators allowed to use deJAAA's [onchain portfolio manager](https://etherscan.io/address/0x3deac8a895a3bcbdad206e3fb6105bc7a71d94d4), which can also move its backing. `TODO`: complete Spoke manager lists for Base and BNB (event history unavailable), and for Monad, Pharos, X Layer and Arc (no configured RPC).

**Emergency roles:** the Protocol Admin Safe, or any one of its owners, can pause cross-chain messages at once; only the Safe can unpause. The pause does not stop calls on Ethereum, so it would not stop either wallet above. The Fordefi wallet can freeze a holder at once.

### Programmability

Deposits and redemptions follow onchain accounting, but the pool manager approves every batch. Batch prices more than 0.25% away from the published price wait 6 hours. The price itself is calculated offchain and published by the manager, within the [limits above](#provability) once they become active.

### External Dependencies

- **Fund service providers:** Anemoy (issuer), Janus Henderson (portfolio), J.P. Morgan (custody) and Trident Trust. Failure of any of them could delay or impair redemptions.
- **Bridges:** JAAA is minted on arrival, so a forged message would create unbacked tokens. Every route into Ethereum needs both LayerZero and Chainlink CCIP ([MultiAdapter](https://etherscan.io/address/0x108a78487c9A2D5fd4435B64392D806392Bc0B92)). A [rate limit](https://etherscan.io/address/0xCfCEec14c7cddF25A800c0Bc49a0Fa457cB4b605) caps bridging at 10M JAAA a day from each larger chain and 1M from Monad, Pharos, X Layer and Arc. deJAAA still uses the V3.1 routes, which pair LayerZero with Axelar on Base, Arbitrum, Avalanche and BNB.
- **Undisclosed escrow wallets:** 83.5M Ethereum JAAA (27%) sits in two EOAs, [`0x5d2c…d03b`](https://etherscan.io/address/0x5d2c428e04f3a10b963f5c8f216071ddcdbdd03b) and the [Stellar escrow](https://etherscan.io/address/0xf26efa5b4a207f63fdd8bb881ca789ded2ab4836). The balances match JAAA supply on Solana and Stellar. The link is inferred, and who controls the wallets is undisclosed (`TODO`).
- **Stablecoins:** settlement relies on USDC, AUSD and USDT, whose issuers can freeze balances.

## Operational Risk

The Centrifuge, Anemoy and Janus Henderson teams are public, and the protocol is well documented. The fund is a BVI Professional Fund regulated by the BVI Financial Services Commission. The main gaps are undisclosed operators and signing thresholds for the wallets above. No public incident-response plan was found.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Spoke registry](https://etherscan.io/address/0x6a5FDE6D790993a3E5d07d7D05F1345354470F48) | `manager(281474976710663, 0x42b7…208f)`; `UpdateManager`, `SetPolicy` | Any change; removal of the EOA or a Spoke policy would reopen the gate decision | Hourly |
| [Spoke](https://etherscan.io/address/0xFD45a51C54D9A5C96019a61664AD69480c52ee97) | `TransferSharesFrom`, `Issue`, `Withdraw` for pool 281474976710663 | Any call by an EOA | Hourly |
| [Hub registry](https://etherscan.io/address/0xC81236A945503DdA6eCC4E544A5060a554e58745) | `AuthorizationScheduled`, `UpdateManager`, `SetPolicy` | Any event; leaves at least 6h to react | Hourly |
| [Pool policy](https://etherscan.io/address/0x95536Fb5D83E01A5B9F48E2FCEC91f5AF3Ae6795) | `lastPriceUpdate(281474976710663, 0x00010000000000070000000000000001)` | 0 means price limits are inactive | Daily |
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

- **Critical: one EOA can take or mint JAAA.** It can move any holder's tokens or mint unbacked ones, with no delay; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: the pool manager can gain the same power in 6 hours.** No one else can veto it, and its signing threshold is undisclosed.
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

- **Total centralization:** Fail. One EOA can mint JAAA and move any holder's balance with no delay. The Fordefi pool manager can grant itself the same power after 6 hours. Passing needs the EOA's Spoke role removed or limited on every chain, and evidence that the Fordefi wallet meets the [MPC wallet rule](https://github.com/yearn/risk-score/blob/master/reports/README.md#mpc-wallet-rule).
- **Unverifiable reserves:** Pass, pending a current custody statement. It rests on the administrator's daily value and the dated holdings list.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.25/5** - Audits 1.5, Historical 3.0. Several top firms audited V3.3, but the surface is large and the bounty is $250,000. Centrifuge V3 has run 17 months above $100M without an incident. JAAA now runs on materially changed contracts that have been live for three weeks.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.50/5** - Governance 5.0, Programmability 3.0, Dependencies 2.5. The weakest path is an EOA with unlimited mint and transfer power and no delay. The price is offchain but now has onchain limits, which start after the next update. Two-bridge approval and rate limits offset the reliance on fund service providers and undisclosed escrow wallets.

#### Category 3: Funds Management (Weight: 30%)

**Score: 3.25/5** - Collateralization 3.0, Provability 3.5. Assets are AAA-rated but fully offchain. The administrator reports the value daily, while the holdings list is 85 days old and no custody statement was available.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 2.5/5** - Direct redemptions have been paid within two business days, including $327M in one order. Stressed exits and secondary depth are unverified.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 1.5/5** - Public teams, strong documentation and a regulated fund, with undisclosed wallet operators.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.25 | 20% | 0.450 |
| Centralization & Control | 3.50 | 30% | 1.050 |
| Funds Management | 3.25 | 30% | 0.975 |
| Liquidity Risk | 2.5 | 15% | 0.375 |
| Operational Risk | 1.5 | 5% | 0.075 |
| **Category-weighted score** | | | **2.92/5.0** |
| **Final Score** | | | **5.00/5.0** |

The total centralization gate sets the final score to 5.00.

### Risk Tier

**Final Risk Tier: High Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [May 28, 2026](https://github.com/yearn/risk-score/pull/173) | 2.60 | Initial assessment |
| [July 14, 2026](https://github.com/yearn/risk-score/pull/320) | 2.60 | Refreshed management, assets, holdings, custody and mint authority. Score unchanged. |
| [August 20, 2026](https://github.com/yearn/risk-score/pull/418) | 2.60 | Corrected the second bridge on four routes from Chainlink CCIP to Axelar. Score unchanged. |
| [October 26, 2026](https://github.com/yearn/risk-score/pull/554) | 2.70 | Governance and Provability raised for pool-manager powers without a delay and limited offchain evidence. Liquidity lowered after reviewing 93 settlements. |
| [December 16, 2026](https://github.com/yearn/risk-score/pull/643) | 5.00 | JAAA moved to V3.3 with limits on the pool manager, but an EOA kept unlimited mint and transfer power. Gated under the updated total centralization rule; the EOA already held these powers in October. Ungated 2.70 → 2.92: Governance 5.0, Historical 3.0, Provability 3.5, Programmability 3.0. |
