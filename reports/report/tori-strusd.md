# Protocol Risk Assessment: Tori Finance

- **Assessment Date:** December 18, 2026
- **Token:** strUSD (Staked trUSD)
- **Chain:** Ethereum
- **Token Address:** [`0x280839980a7eD0D7717F64125fE241012E5F5815`](https://etherscan.io/address/0x280839980a7eD0D7717F64125fE241012E5F5815)
- **Final Score: 5.00/5.0**
- **Snapshot:** December 17, 2026
- **Status:** GATED — capped by the Total centralization gate: wallets that do not qualify as multisigs can burn vault trUSD, move reserve assets and release bridge escrow with no onchain delay. Ungated weighted score is 3.65 (Elevated). No realized loss event.

## Overview + Links

Tori Finance issues trUSD, a dollar token backed mostly by offchain money-market instruments and bank deposits held with custodians, plus onchain lending positions. strUSD is the ERC-4626 vault for staked trUSD: Tori streams yield from the reserve portfolio into the vault, so each strUSD redeems for more trUSD over time (1.0487 on December 17, 2026). This report assesses strUSD on Ethereum as collateral in the [strUSD/USDC Morpho market](https://app.morpho.org/ethereum/variable/0x975c6e8b71073a82216ae464bc44f67d71988450d2542d635d88bc78fca344b1/usdc-strusd) (86% LLTV) requested in [issue #576](https://github.com/yearn/risk-score/issues/576). Unstaking takes a 7-day cooldown, and only whitelisted accounts can redeem trUSD for USDC or USDT.

**Links:** [Docs](https://docs.tori.finance/) · [App](https://app.tori.finance) · [Transparency](https://app.tori.finance/transparency) · [DefiLlama](https://defillama.com/protocol/tori-finance)

## Audits and Due Diligence Disclosures

| Firm | Date | Scope | Report |
|------|------|-------|--------|
| Sherlock (collaborative) | Jan 15–22, 2026 | strUSD, trUSD, Minting, Silo, ToriTimelock, LayerZero bridge contracts | [PDF](https://github.com/sherlock-protocol/sherlock-reports/blob/main/audits/2026.02.10%20-%20Final%20-%20Tori%20Finance%20Collaborative%20Audit%20Report%201770734349.pdf) |
| Nethermind | Mar 24–26, 2026 | Same, plus the Staking Rewards Distributor | [PDF](https://github.com/NethermindEth/PublicAuditReports/blob/main/NM_0854_Tori.pdf) |

The [audits page](https://docs.tori.finance/security/audits) says every finding was fixed or acknowledged. Source: [Tori-Finance/tori-contracts](https://github.com/Tori-Finance/tori-contracts), which matches the verified strUSD implementation.

The deployed code is not exactly the audited code:

- Nethermind lists `StakedTrUSD.sol` at 516 lines; the [deployed implementation](https://etherscan.io/address/0x6561272e3EbC9f2e07cDB12B7c474Db9132b977a#code) has 594. Neither report mentions the 5% daily cap on `reportLoss`, the only code limit on the [weakest permission path](#critical-permission-paths-and-weakest-link).
- Both audits reviewed a LayerZero bridge. The live bridge is Chainlink CCIP with separate remote token contracts that neither audit covers.
- The public repository has one "as deployed" commit, so the audited commits cannot be compared. **TODO:** ask Tori for a review of the post-audit changes.

The contract surface is moderate: two UUPS tokens, a non-upgradeable Minting contract with signed orders, and an ERC-4626 vault with cooldown, silo and 8-hour reward vesting.

### Bug Bounty

- Self-hosted program on the [audits page](https://docs.tori.finance/security/audits): up to $1,000,000 for critical contract bugs, reported by email to security@tori.finance. No bounty platform is named and [bugbounty.fyi](https://bugbounty.fyi/) has no listing.
- The docs do not mention SEAL Safe Harbor.

## Historical Track Record

- **Age:** strUSD was deployed on June 8, 2026 (193 days). [DefiLlama](https://defillama.com/protocol/tori-finance) first shows TVL above $1M on June 26, 2026.
- **Scale:** [DefiLlama](https://defillama.com/protocol/tori-finance) TVL has stayed between $45.9M (June 26, 2026) and its $77.9M peak (September 30) and was $60.7M on December 17. It fell $8.36M on December 13 alone.
- **Redemptions:** Between November 4 and December 17, 2026 the [Minting](https://etherscan.io/address/0xe16b821B9F6B0a6f06a2C4a61D5d1f71cFa53F1E) contract processed 97 redemptions of 19.1M trUSD and 66 mints of 7.14M trUSD. Minting was not paused.
- **Incidents:** None found. strUSD has never emitted `LossReported`, `LockedAmountRedistributed` or `CooldownSeized`.
- **Concentration:** 52.7% of strUSD is bridged out of Ethereum, mostly to Monad, where 12.3M strUSD is posted as Morpho collateral. Holder concentration on Ethereum was not measured.

## Funds Management

USDC and USDT paid in at mint go from Minting to a registered [custodian wallet](https://etherscan.io/address/0x63392EaB47926f6Ee3E6ACA285B367A952001CC7), then offchain to bank and broker accounts. A separate DeFi Operator wallet runs the onchain lending positions. Neither movement is visible in advance; the [Accountable feed](https://tori.accountable.capital/) reports the result every 15 minutes.

### Accessibility

- **trUSD:** Whitelist only. A verified user signs an order and one of Tori's minter keys submits it. Minting is capped at 5M trUSD per block.
- **strUSD:** Anyone holding trUSD can deposit, unless blacklisted.

### Token Mint Authority

strUSD shares are minted only against trUSD deposited in the same transaction. Minting is the sole `minter()` of trUSD. Each mint needs an order signed by a whitelisted user and sends the collateral to the custodian in the same transaction. With `stablesDeltaLimit` at 0, the trUSD minted cannot exceed the stablecoin paid in. Three minter keys submit these orders; they appear in the [permissions table](#critical-permission-paths-and-weakest-link). The timelock can replace the minter after 24 hours.

### Collateralization

trUSD is backed about 1:1, mostly offchain. The [Accountable feed](https://tori.accountable.capital:8443/dashboard) on December 17, 2026 reported $60.89M of reserves against 60.84M trUSD: **100.08%**, a buffer of $51.3k.

| Reserve | USD | Share |
|---------|-----|-------|
| Money markets: overnight Treasury repo $41.8M, term bank deposits $6.88M | 48.7M | 80.0% |
| Derivatives margin | 5.88M | 9.65% |
| Morpho loans against Tori-token collateral | 5.39M | 8.86% |
| Other onchain balances and Morpho loans | 0.71M | 1.16% |
| Bank cash and protocol-owned liquidity | 0.20M | 0.32% |

- **Circular backing:** 8.86% of reserves is AUSD and USDC lent on Morpho against strUSD and other Tori tokens. If strUSD is impaired, these loans can go bad at the same time. Counting them at zero, coverage is 91.2%. Most of it sits in the [Monad strUSD/AUSD market](https://monadscan.com/address/0xD5D960E8C380B724a48AC59E2DfF1b2CB4a1eAee), both directly and through the [SharpByte AUSD vault](https://monadscan.com/address/0x790e4f829fe865d432c4ea83b8b15f8871415b6c).
- **Custody:** 80.3% with custodian banks, 9.67% with investment banks and 10.0% onchain. The bank and broker accounts' approval policies are not public (**TODO**).
- **Equity book:** The feed showed no delta-neutral equity position on December 16, 2026. The docs still list it as a reserve strategy, so it can return.
- There is no onchain liquidation or junior tranche. A reserve loss reaches strUSD holders through `reportLoss`, which lowers the vault rate.

### Provability

- **strUSD rate:** Computed onchain as `totalAssets / totalSupply`. It moves only through 8-hour reward vesting, `reportLoss`, donations and burns of seized shares. No role can set it directly.
- **trUSD backing:** 89.7% of reserves come from a private asset-manager API that cannot be checked independently. The 10.0% held onchain can.
- **Third party:** HT Digital has signed nine proof-of-reserves letters since October 16, 2026. The [December 14 letter](https://stablecoin.accountable.capital/file/HTDS_Tori_BVI_PoR_Letter_2026-12-14.pdf?v=20261215) records sight of $63.3M of collateral against 63.1M trUSD (100.30%). It relies on management's statement that the accounts are reserved for trUSD and describes assurance over ownership and controls (ISAE 3000) as future work.
- The feed's cryptographic proof blobs were not verified.

## Liquidity Risk

- **Normal exit:** Start the 7-day cooldown, claim trUSD, then redeem with Tori (whitelisted accounts only, 500k trUSD per block, about 9 bps) or sell trUSD on Fluid.
- **Under stress:** The Admin Safe can extend the cooldown to 90 days with no delay, gatekeeper keys can switch redemptions off, and payouts depend on Tori returning funds from custody.
- **Other way out:** The [Curve strUSD/trUSD pool](https://etherscan.io/address/0x25a637c80ad90177d0b3ff28aa2d3f74f7165ccb) fills 25k strUSD 0.7% below the vault rate, 50k 2.3% below and 100k 40% below.

Quotes are executable `get_dy` and Fluid estimate calls on December 17, 2026, when Curve held 110k strUSD and 63.7k trUSD; the [Fluid trUSD/USDC pool](https://etherscan.io/address/0x97f32e5091d0e6aee24beb398e6592ae111dee9c) converted 200k trUSD at 0.13% below par and reverted at 300k, and [DexScreener](https://dexscreener.com/ethereum/0x280839980a7eD0D7717F64125fE241012E5F5815) lists no other strUSD pool. One address, [`0xa8a6…a60e`](https://etherscan.io/address/0xa8a697f7fec0e99c1e6d82add6c80aafb07da60e), supplies 99.99% of the Curve and 99.6% of the Fluid liquidity and can withdraw it at any time (**TODO:** identity not published). Redemptions since November 4 paid out $0.9991 per trUSD on average. A Morpho liquidator seizing more than about 50k strUSD cannot sell it within 3%.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** The Reward Operator [`0xA2AD…F006`](https://etherscan.io/address/0xA2ADCD948DCFB8AF6dB60c43C1c1B841e6d7F006), a wallet with no contract code, can call `reportLoss` through the [Distributor](https://etherscan.io/address/0xa0C49fFa4B7941830235cde974d9B2a8420CD375#code) and burn up to 5% of the vault's trUSD (2.52M) once every 24 hours. No Safe approval or delay applies, and the call can be repeated daily. Three paths are comparably weak. The DeFi Operator holds about $5.4M of reserve lending positions (8.8% of reserves), and the custodian receives all mint collateral. On Pharos and Solana, Tori's [roles page](https://docs.tori.finance/security/roles) lists an MPC vault, not the Safe, as CCIP pool owner, token owner and token admin: it could mint unbacked remote tokens and bridge them back to release up to 1.5M tokens per 6 hours per lane from the 25.3M strUSD escrow, a loss that falls first on bridged holders.

None of these wallets, nor the Pharos and Solana MPC vault, counts as a multisig under the [MPC wallet rule](https://github.com/yearn/risk-score/blob/master/reports/README.md#mpc-wallet-rule). The only threshold evidence is a statement Tori publishes through the [Accountable feed](https://tori.accountable.capital:8443/dashboard) (`policy_attestation`, dated October 26, 2026), saying Fordefi confirmed these approval policies:

- **Custodian, DeFi Operator, timelock executor and canceller, collateral manager:** 2/4, below the rule's three-signer minimum.
- **Reward Operator:** 3/4 for manual transactions, but 2/4 for message signing and token allowances, and "specified Tori API operations follow separate rules". All 505 of its transactions are automated reward top-ups about every 8 hours, so its real signing path is the API rule, whose scope is not published. **TODO:** ask Tori whether that rule can sign `reportLoss`.

Tori's [roles page](https://docs.tori.finance/security/roles) gives the Safe's 3-of-5 but no MPC thresholds, saying they are enforced in the provider's policy engine. The gate can be revisited if Tori shows that `reportLoss` needs three approvers and raises the custody wallets to at least 3 approvers, or moves these powers behind the Safe.

strUSD and trUSD are UUPS proxies. Upgrades go through [ToriTimelock](https://etherscan.io/address/0xcd3c66e73abF927EAAF1238aEB5F251b4f2f667b) (24 hours), which replaced the earlier timelock on [November 19, 2026](https://etherscan.io/tx/0xcef9c03a16ca790187027409c95f5771cd9060720935c7c9c57a05da12633543). The Safe cannot grant itself the timelock's role: `grantRole` reverts for it. Minting is not upgradeable. The [Admin Safe (3/5)](https://etherscan.io/address/0x0C6Bbfd2d5666d44bf28580eDEec0263692C8316), with no modules or guard, holds every other admin power with no delay, including seizure of a blacklisted holder's funds.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Burn vault trUSD (`reportLoss`) | Reward Operator [`0xA2AD…F006`](https://etherscan.io/address/0xA2ADCD948DCFB8AF6dB60c43C1c1B841e6d7F006); Admin Safe (3/5) directly | 5% of vault per 24h; no delay | 2.52M trUSD a day |
| Replace the Reward Operator | Admin Safe (3/5) | None | Same path |
| Mint trUSD | [Minting](https://etherscan.io/address/0xe16b821B9F6B0a6f06a2C4a61D5d1f71cFa53F1E), called by minter keys [`0x2ba9…8f70`](https://etherscan.io/address/0x2ba9857e5b1099f3809e0304a8f789659e7a8f70), [`0x7713…51ab`](https://etherscan.io/address/0x7713ba984fdfd4053ace737761de903b10c351ab), [`0xca43…fbce`](https://etherscan.io/address/0xca4317c842b5d52fd0cb3a5b11d9f8fe8281fbce) | Whitelisted user's signed order; no more trUSD than the stablecoin paid in; 5M per block | None unbacked |
| Move onchain reserve positions | DeFi Operator [`0xD07d…00eb`](https://etherscan.io/address/0xD07d31698E9689Af5954698b08e0c963ad9c00eb) | None onchain | $5.4M (8.8% of reserves) |
| Move mint collateral | Custodian [`0x6339…1CC7`](https://etherscan.io/address/0x63392EaB47926f6Ee3E6ACA285B367A952001CC7); collateral manager [`0x39c9…4213`](https://etherscan.io/address/0x39c9106e9be3622104a1ab97f3fcc88b65874213) sends to it | Registered custodian only; no cap | All new mint collateral |
| Seize a blacklisted holder's strUSD or cooled trUSD | Admin Safe (3/5); blacklist by Safe or [`0xb1e5…a169`](https://etherscan.io/address/0xb1e50b7a19b8f650a6ee77dc0ac52b88059fa169) | Needs prior blacklist; no delay | Any targeted holder |
| Withdraw bridge escrow | Admin Safe (3/5), owner of both lockboxes | No delay | 25.3M strUSD, 0.50M trUSD |
| Mint remote tokens, then bridge back | Admin Safe (3/5) on Monad and Arbitrum | 1.5M per 6h per lane; [`0x5a54…66c7`](https://etherscan.io/address/0x5a54bbae78a3f043a1a41d6f9eb39fb2a1f766c7) can lift it with no delay | Same escrow |
| Same, on Pharos and Solana | Tori MPC vault per the [roles page](https://docs.tori.finance/security/roles); address **TODO** | Same lane limit; no onchain quorum | Same escrow |
| Extend cooldown to 90 days | Admin Safe (3/5) | 90-day maximum; no delay | Blocks exits |
| Upgrade strUSD or trUSD, replace the trUSD minter, add a custodian or collateral | Admin Safe (3/5) proposes, [ToriTimelock](https://etherscan.io/address/0xcd3c66e73abF927EAAF1238aEB5F251b4f2f667b), executor [`0x039e…0ce7`](https://etherscan.io/address/0x039e71e865a34bcaaebfc641291bec6517ea0ce7) | 24h | All deposits |

**Emergency roles:** Gatekeepers [`0x5a54…66c7`](https://etherscan.io/address/0x5a54bbae78a3f043a1a41d6f9eb39fb2a1f766c7) and [`0xb044…183d`](https://etherscan.io/address/0xb0444060adcc379e57b72c5eb7e09530351b183d) can switch off minting and redemption and remove minter, redeemer and collateral-manager keys; canceller [`0x6022…d065`](https://etherscan.io/address/0x60226cbb34445143e5f923abe2d42e5df852d065) can cancel queued timelock calls. Neither can move funds. [`0x5a54…66c7`](https://etherscan.io/address/0x5a54bbae78a3f043a1a41d6f9eb39fb2a1f766c7) can also lift the bridge rate limits.

**Inventory limits (TODO):** Role holders on strUSD, trUSD, Minting, the Distributor, both timelocks and the Ethereum, Monad and Arbitrum bridge contracts were read. Not read onchain: token and pool controls on Pharos, Solana and Canton (no RPC configured), and the "CCIP Admin" wallet [`0x07aD…0E64`](https://etherscan.io/address/0x07aDFa5E8C7E8E80d1449DAC46C3d6e739850E64) (2/4) named in the policy statement, which has no transactions on Ethereum, Monad or Arbitrum and may be the Pharos and Solana MPC vault. Canton's controls are not documented, so a weaker path there is not ruled out.

### Programmability

Vault accounting is onchain, but its inputs are not. An operator key pushes rewards and would push losses from offchain accounting. Mints and redemptions need Tori's keys to submit each order and to move collateral to and from custody. Reserve valuation is offchain.

### External Dependencies

- **Offchain custody:** Several custodian banks, investment banks and an asset manager hold 90% of reserves. A freeze at any of them would impair trUSD's backing; the quality of those assets is scored under [Collateralization](#collateralization).
- **Morpho:** Holds the circular reserve loans described under [Collateralization](#collateralization), and is where bridged strUSD is used as collateral.
- **Chainlink CCIP:** strUSD and trUSD are locked on Ethereum and minted on remote chains. The [strUSD lockbox](https://etherscan.io/address/0xc1A9e4BBb58573B8971C9b3C24e17f9851268F86) holds 25.3M strUSD (52.7% of supply). Monad supply is 17.6M; about 7.66M strUSD on Pharos, Solana and Canton was not read (**TODO**), so remote supply is not reconciled to escrow. Lanes are limited to 1.5M tokens per 6 hours, and Canton to 100k. Tori's docs do not list the Canton lane.
- **Oracle (Morpho use):** The [market oracle](https://etherscan.io/address/0x1506c98cE61aC63c8438B710C054a51c5dD9A6A4#code) divides RedStone [`strUSD_FUNDAMENTAL`](https://etherscan.io/address/0x7fdA577c085330E69df3179A2A5867751A9D0cAA) (0.1% deviation, 6h heartbeat) by Chainlink [USDC/USD](https://data.chain.link/feeds/ethereum/mainnet/usdc-usd), a Low Market Risk feed (0.25%, 23h). The RedStone feed follows the vault rate, not a market price: it read 1.0486 against a vault rate of 1.0487. It would not show a trUSD depeg or an unreported reserve loss.
- **Accountable:** Reporting only; it does not enforce solvency onchain.

## Operational Risk

The issuer is Tori (BVI) Ltd. Documentation is good: roles, contract addresses and risks are published, and the docs were updated for the November timelock replacement. The team is not publicly identified in the material reviewed. Tori says Hypernative monitors the contracts, which was not verified. There is no public incident to judge the response process by.

## Monitoring

| Target | Getter or event | Threshold | Frequency |
|--------|-----------------|-----------|-----------|
| [Distributor](https://etherscan.io/address/0xa0C49fFa4B7941830235cde974d9B2a8420CD375), [strUSD](https://etherscan.io/address/0x280839980a7eD0D7717F64125fE241012E5F5815) | `LossReported`, `OperatorUpdated`, `remainingDailyLoss()` | Any loss report or operator change | Every block |
| strUSD, [trUSD](https://etherscan.io/address/0xd0580192E98eA6CEB9c7b6191Ed2E27560911697), [Minting](https://etherscan.io/address/0xe16b821B9F6B0a6f06a2C4a61D5d1f71cFa53F1E) | `Upgraded`, `RoleGranted`, `RoleRevoked`, `TimelockAdminUpdated`, `minter()` | Any change | Every block |
| [ToriTimelock](https://etherscan.io/address/0xcd3c66e73abF927EAAF1238aEB5F251b4f2f667b) | `CallScheduled`, `getMinDelay()` | Any scheduled call; delay below 86,400 | Every block |
| [Admin Safe (3/5)](https://etherscan.io/address/0x0C6Bbfd2d5666d44bf28580eDEec0263692C8316) | `getThreshold()`, `getOwners()`, modules, guard | Any change | Hourly |
| strUSD | `LockedAmountRedistributed`, `CooldownSeized`, `cooldownDuration()` | Any seizure; cooldown above 604,800 | Every block |
| [Accountable feed](https://tori.accountable.capital:8443/dashboard) | `data.ts`, `collateralization`, Tori-collateral Morpho loans | Coverage below 100%; feed older than 48h; circular share above 10% | Hourly |
| [Custodian](https://etherscan.io/address/0x63392EaB47926f6Ee3E6ACA285B367A952001CC7) | USDC and USDT `Transfer` from the wallet | Recipient other than Minting or a known Tori account | Every block |
| DeFi Operator on [Monad](https://monadscan.com/address/0xD07d31698E9689Af5954698b08e0c963ad9c00eb) and [Ethereum](https://etherscan.io/address/0xD07d31698E9689Af5954698b08e0c963ad9c00eb) | [AUSD](https://monadscan.com/address/0x00000000eFE302BEAA2b3e6e1b18d08D69a9012a), USDC and USDT `Transfer` from the wallet; [Monad Morpho](https://monadscan.com/address/0xD5D960E8C380B724a48AC59E2DfF1b2CB4a1eAee) `position()` in the strUSD/AUSD market; [SharpByte vault](https://monadscan.com/address/0x790e4f829fe865d432c4ea83b8b15f8871415b6c) `balanceOf` | Transfer to an unknown address; Tori-collateral loans above 10% of reserves | Hourly |
| [Curve pool](https://etherscan.io/address/0x25a637c80ad90177d0b3ff28aa2d3f74f7165ccb), [Fluid pool](https://etherscan.io/address/0x97f32e5091d0e6aee24beb398e6592ae111dee9c) | `get_dy` at 25k and 50k strUSD; LP balance of [`0xa8a6…a60e`](https://etherscan.io/address/0xa8a697f7fec0e99c1e6d82add6c80aafb07da60e) | Impact above 3%; any LP withdrawal | Hourly |
| [Morpho oracle](https://etherscan.io/address/0x1506c98cE61aC63c8438B710C054a51c5dD9A6A4) | `price()` against `convertToAssets(1e18)`; both feeds' `latestRoundData()` | Divergence above 0.5%; RedStone older than 6h; Chainlink older than 23h | Hourly |
| [strUSD lockbox](https://etherscan.io/address/0xc1A9e4BBb58573B8971C9b3C24e17f9851268F86), [trUSD lockbox](https://etherscan.io/address/0x8D21EB2945c6084797De85D7AE0c163e1971a37f) | `getAllAuthorizedCallers()`, `balanceOf`, remote `totalSupply()` | New caller (every block); escrow below remote supply (daily) | Every block |

---

## Risk Summary

### Key Risks

- **Critical: wallets that are not multisigs can cause losses.** One operator wallet can burn up to 5% of vault trUSD a day, 2/4 wallets hold about 9% of reserves and receive all mint collateral, and an MPC vault controls the Pharos and Solana bridges; see [Critical Permission Paths](#critical-permission-paths-and-weakest-link).
- **Critical: backing is mostly offchain and barely above 100%.** Reported coverage is 100.08%, 89.7% of it from private custodian data, and 8.86% of reserves are loans against Tori's own tokens.
- **Exits are slow and thin.** Unstaking takes 7 days, redemption is whitelist-only, and DEX pools absorb about 50k strUSD within 3%.
- **The Admin Safe (3/5) acts with no delay.** It can seize a blacklisted holder's strUSD, withdraw the 25.3M strUSD bridge escrow and extend the cooldown to 90 days.
- **The Morpho oracle follows the vault rate, not the market.** A trUSD depeg or unreported reserve loss would not trigger liquidations, so bad debt could build first.

### Key Strengths

- **Redemptions held up under outflows.** 19.1M trUSD was redeemed between November 4 and December 17, 2026 at about $0.9991, with no pause.
- **Upgrades wait 24 hours.** Token upgrades and minter changes go through a timelock the Safe cannot bypass.
- **Frequent third-party reporting.** Accountable updates every 15 minutes and HT Digital signs a reserves letter about every week.
- **Plain reserve mix.** 80% of reserves are overnight Treasury repo and bank deposits.
- **Two audits and a $1M bounty.** Sherlock and Nethermind reviewed the core contracts.

---

## Risk Score Assessment

### Critical Risk Gates

- **Total centralization:** Fail. The Reward Operator can burn up to 5% of vault trUSD a day, the DeFi Operator and custodian wallets (2/4) hold or receive reserves, and an MPC vault owns the Pharos and Solana bridge contracts, all with no onchain delay. None qualifies as a multisig under the MPC wallet rule.
- **Unverifiable reserves:** Pass, pending independent assurance. 89.7% of reserves are reported from private custodian data and HT Digital's letters record sight of collateral only. Reported coverage below 100%, a stale feed, or a failed ownership review would flip it.
- **No audit:** Pass, pending a review of the post-audit code. Two firms audited the core contracts, but the deployed strUSD loss cap and the CCIP bridge contracts are not in either report.

A failed gate caps the Final Score at 5.00. The category scores below give the ungated result.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.75/5** - Audits 2.5, Historical 3.0. Two reputable audits and a $1M self-hosted bounty, but the deployed strUSD and the bridge contracts include code neither audit covers. strUSD is 193 days old (the 6–12 month row) and its TVL has not fallen below $45.9M since it passed $1M; see [Historical Track Record](#historical-track-record).

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 4.33/5** - Governance 5.0, Programmability 4.0, Dependencies 4.0. Governance is the EOA row: the Reward Operator's `reportLoss` path and the 2/4 custody wallets have no qualifying threshold and no delay. Rewards, losses, minting and redemption all depend on Tori's keys and offchain accounting. Value depends on several offchain custodians, with CCIP, Morpho and two oracle providers also critical; no single protocol failure breaks it, which keeps Dependencies at row 4.

#### Category 3: Funds Management (Weight: 30%)

**Score: 3.25/5** - Collateralization 3.5, Provability 3.0. Reserves are reported at 100.08% and are mostly Treasury repo and bank deposits, but 90% is offchain and 8.86% is lent against Tori's own tokens (91.2% coverage without it). Reporting is frequent, yet the auditor's letters stop short of ownership and controls assurance.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 4.5/5** - Exit needs a 7-day cooldown and a whitelist seat. DEX depth is under $0.2M and 100k strUSD sells 40% below the vault rate, with nearly all of it supplied by one address. The cooldown adds the 0.5 throttle modifier to a base of 4.0.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 3.0/5** - Documentation and the named issuing entity sit at row 2, but the team is not publicly identified (row 3 to 4); scored conservatively at 3.0.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.75 | 20% | 0.550 |
| Centralization & Control | 4.33 | 30% | 1.300 |
| Funds Management | 3.25 | 30% | 0.975 |
| Liquidity Risk | 4.5 | 15% | 0.675 |
| Operational Risk | 3.0 | 5% | 0.150 |
| **Ungated weighted score** | | | **3.65/5.0** |
| **Final Score** | | | **5.00/5.0** |

### Risk Tier

**Final Risk Tier: High Risk (GATED)**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [December 18, 2026](https://github.com/yearn/risk-score/pull/577) | 5.00 | Initial assessment, started November 4, 2026. Total centralization gate applies; ungated score 3.65. |
