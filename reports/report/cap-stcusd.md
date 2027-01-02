# Protocol Risk Assessment: Cap — stcUSD

- **Assessment Date:** March 20, 2026 (Updated: December 27, 2026)
- **Token:** stcUSD (Staked cap USD)
- **Chain:** Ethereum
- **Token Address:** [`0x88887bE419578051FF9F4eb6C858A951921D8888`](https://etherscan.io/address/0x88887bE419578051FF9F4eb6C858A951921D8888)
- **Final Score: 2.70/5.0**
- **Snapshot:** December 27, 2026

## Overview + Links

stcUSD is the yield-bearing ERC-4626 vault for cUSD, Cap's USDC-backed dollar. Yearn's [Flex](./flex.md) accepts it as collateral. About a third of the USDC behind cUSD is lent to trading firms, whose loans are covered by crypto collateral that third-party underwriters post and can lose. The rest is USDC supplied to Aave, plus Ondo's tokenized Treasuries (rUSDY). Loan interest and reserve yield raise the stcUSD rate.

Holders can unstake and redeem for USDC in the same block, but only up to the USDC not lent out: $33.6M of $51.2M today. A 3-of-5 multisig can still redirect that USDC without a delay.

**Links:** [Docs](https://docs.cap.app/) · [App](https://cap.app/) · [DefiLlama](https://defillama.com/protocol/cap)

## Audits and Due Diligence Disclosures

Cap publishes [11 reports from 8 firms](https://github.com/cap-labs-dev/cap-audits). Source is on [GitHub](https://github.com/cap-labs-dev/cap-contracts).

| Auditor | Date | Scope |
|---------|------|-------|
| [Zellic](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-03-17-Zellic.pdf) | Mar 2025 | Core protocol |
| [Trail of Bits](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-05-15-TrailOfBits.pdf) | May 2025 | Core protocol |
| [Electisec](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-05-25-Electisec.pdf) | May 2025 | LayerZero vault |
| [Spearbit](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-06-23-Spearbit.pdf) | Jun 2025 | Core protocol |
| [Recon](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-07-04-Recon.pdf) | Jul 2025 | Invariant testing |
| [Sherlock](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-09-03-Sherlock.pdf) | Sep 2025 | Core protocol contest |
| [Certora](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-09-15-Certora%20(EigenAVS).pdf) | Sep 2025 | EigenLayer integration |
| [Spearbit](https://github.com/cap-labs-dev/cap-audits/blob/main/2025-11-27-Spearbit%20(PR%20Review).pdf) | Nov 2025 | Incremental review |
| [Octane](https://github.com/cap-labs-dev/cap-audits/blob/main/octane_audit_jan_8.pdf) | Undated (filename: Jan 8) | `Delegation.sol` |
| [Octane](https://github.com/cap-labs-dev/cap-audits/blob/main/2026-03-24-Octane.pdf) | Mar 2026 | `Token.sol` |
| [Octane](https://github.com/cap-labs-dev/cap-audits/blob/main/2026-9-26-Octane%20(Upgrade).pdf) | Sep 2026 | cUSD and rate-oracle upgrade |

Two deployed pieces have no published review:

- **[OndoHolder](https://etherscan.io/address/0x9939009295eAD3c67259aF3b93C284079ffE931e#code)**, the strategy holding $10.0M of reserves (19.6% of cUSD backing). Neither the audit repository nor the [strategy repository](https://github.com/cap-labs-dev/cap-yearn-strategies) contains a review of it.
- **The [EigenServiceManager implementation](https://etherscan.io/address/0xcd1bfbb7a72b773813a0b5283eed3201b834e35d#code)** installed on [November 20, 2026](https://etherscan.io/tx/0xc57a260e6f4417c90261adfc0ba3f8caf88465009edd3af9a5aa3e1113e732df), which changes how slashed EigenLayer collateral is paid out. It covers 4.9% of loans.

The contract surface is large: more than ten upgradeable core contracts, two security networks, a Yearn V3 reserve vault and a LayerZero bridge.

### Bug Bounty

[Sherlock](https://app.sherlock.xyz/bug-bounties/9) runs a critical-only program paying up to $1M, capped at 10% of funds at risk. It excludes external integrations. No Cap entry was found in the [SEAL Safe Harbor](https://safeharbor.securityalliance.org/) list when last checked on December 28, 2026.

## Historical Track Record

- **Time in production:** about 16 months, since August 19, 2025, with no known exploit.
- **Scale:** [$105M protocol TVL](https://defillama.com/protocol/cap), which includes underwriters' collateral, down from a $484M peak on January 28, 2026. cUSD supply is [51.2M](https://etherscan.io/address/0xcCcc62962d17b8914c62D74FfB843d73B2a3cccC#readProxyContract).
- **Share price:** `convertToAssets` never fell across daily readings since September 2025 and stands at [1.0970 cUSD](https://etherscan.io/address/0x88887bE419578051FF9F4eb6C858A951921D8888#readProxyContract).
- **First sizeable liquidation:** earlier ones were under $160 each. On December 5, 2026, the largest borrower fell below its liquidation threshold. Five outside liquidators repaid $100,000 in total ([first](https://etherscan.io/tx/0xa147a0bc60d6564f2aca6e00e2e5b9e194d4150ee65a6a4607b4fdbcd1828cd4), [last](https://etherscan.io/tx/0xda3a36f7d4c7a0fc80b611723055849232ec3dbf8e5e8e8b7f5581ca91cd6eeb)), and depositors took no loss. A full default has not been tested.
- **Largest repayment:** a borrower that owed $28.9M in October had repaid all but about $170 by December 17, including a [final $9.57M payment](https://etherscan.io/tx/0xa5ab0ee3dfa09977ac7c65ef7117a6a74b2e5d2157734b4cfdc5f6703c8fd933).
- **Related-party repayment:** in May 2026, a [Cap-linked Safe (2/3)](https://etherscan.io/address/0x97f478562cfc6e4c88b125bac83f2ad83a203d8e) [repaid $4.5M](https://etherscan.io/tx/0xc3afbb05b630671037a7b5f965a8700a74b4047a48e9f44038539039f8aad286) of a borrower's loan and was [paid back in June](https://etherscan.io/tx/0x1f7a5623d54d60704d01c70376442196a88c255194e986da6e981c1e01aac511). Repayment history is therefore not proof of borrower strength.
- **Redemption pauses:** cUSD was paused twice on June 9, 2026, for [13](https://etherscan.io/tx/0x9907b9d025edc334869d3e5ade824832b08a3ac6448c31ecc88db42907edcd53) and [20 minutes](https://etherscan.io/tx/0x9d7eee1581865a470bc9d6aecd877bea0440afcfe81cb79149dcb26dad222945).

**Holder concentration:** [Pendle's stcUSD wrapper](https://etherscan.io/address/0x25fc71c5db3feee24c404883b77c6a30fae93246) holds 48.1% of supply on behalf of its users. The EOA [`0x826d…4765`](https://etherscan.io/address/0x826da79a1d269ccaeda0b0a2820b278545214765) holds 23.1%, an unidentified [Subvault contract](https://etherscan.io/address/0x31b7d5a2b1ce1871dd642f6aecc0ef68d126b95a) 14.1%, and Cap's own [CapFarm](https://etherscan.io/address/0xac21b22b5aeb11bc32de4ecf59e4538fca48b694) 7.5%.

## Funds Management

cUSD's accounted reserves are 100% USDC. They are deployed in three places:

| Where | Amount | Share of cUSD backing |
|-------|-------:|------:|
| [Aave V3 strategy](https://etherscan.io/address/0x7D7F72d393F242DA6e22D3b970491C06742984Ff) | $23.6M | 46.0% |
| [Operator loans](https://etherscan.io/address/0x15622c3dbbc5614E6DFa9446603c1779647f01FC) | $17.6M | 34.3% |
| [OndoHolder strategy](https://etherscan.io/address/0x9939009295eAD3c67259aF3b93C284079ffE931e) (Ondo rUSDY) | $10.0M | 19.6% |

The two strategies sit in one Yearn V3 [reserve vault](https://etherscan.io/address/0x3Ed6aa32c930253fc990dE58fF882B9186cd0072). Its limits allow up to $50M in Aave and $15M in Ondo. The rest of the backing is about $42,000 of idle USDC.

### Accessibility

Anyone can mint cUSD with USDC at the oracle price and stake it, in one block and with no fee ([deposit route](../flows/cap-stcusd.yaml#deposit-stake)). There is no deposit cap. Cap takes [10% of yield](https://etherscan.io/tx/0x6e5b748d9663363bfb5c5cdb83046737a3290b9f877dd41e982f5af8f687c742) before it reaches stcUSD holders, and the 3-of-5 multisig can raise that to 100% without delay. Principal is not affected.

### Token Mint Authority

No role can mint cUSD or stcUSD without backing. The [verified cUSD code](https://etherscan.io/address/0xbdaa34082f1a1a3c32190a672bc9dd1b69791b97#code) mints only against a USDC transfer in the same call, and stcUSD only against cUSD. A malicious upgrade, reserve asset or price source could still create unbacked cUSD; all three sit behind the 24-hour Timelock.

**Bridge:** a [LayerZero lockbox](https://etherscan.io/address/0x983aeaaa0d0426839158435c43725ea7f45d4137) escrows stcUSD for Katana, MegaETH and Tempo. It holds 94,000 stcUSD (0.21% of supply) and cannot mint on Ethereum. All three routes into Ethereum need 3-of-3 verifiers, and only the Timelock can change them. The 3-of-5 multisig still controls verifier settings on all three remote chains, but the escrow caps the loss. Remote supplies are fully covered by the escrow (Tempo was read through its public RPC).

### Collateralization

Each loan is backed only by its own underwriter's collateral, held in [Symbiotic](https://etherscan.io/address/0x09A3976d8D63728d20DCDFEe1e531C206Ba91225) (95.1% of debt) or [EigenLayer](https://etherscan.io/address/0xE65c3eccd18879E103dBC96D854e376Ced4cC7dd) (4.9%). If the debt exceeds the liquidation threshold, normally 80% of collateral value, anyone can liquidate after a 12-hour grace period. cUSD holders bear any shortfall that liquidation cannot recover.

| Borrower (self-reported label) | Collateral | Debt | Share of loans | Health |
|----------|------------|-----:|------:|-------:|
| [Odyssey Finance](https://etherscan.io/address/0x7F2165014A477f6ABA532000d8088Ed64dD1eBA1) | wstETH | $6.14M | 34.9% | 1.297 |
| [M11 Credit](https://etherscan.io/address/0x3fA0d4Ce8c396B03beB3D8411e10b0126A1B913d) | weETH | $5.19M | 29.5% | 1.499 |
| [StakeStone](https://etherscan.io/address/0x4Cd7C473985Ca1399810536e0482dF1e4E0672D6) | wstETH | $2.80M | 15.9% | 1.653 |
| [Selini Capital](https://etherscan.io/address/0xaCaaF5AAc016257BF305640fc7D7239648A0D34A) | uniBTC | $1.79M | 10.2% | 1.629 |

Health below 1 allows liquidation. The largest loan reaches that point if wstETH falls about 23%. Names come from [Symbiotic vault metadata](https://github.com/symbioticfi/metadata-mainnet/tree/main/vaults) and are not verified identities. Borrowers' trading strategies are offchain.

**Undrawn credit line:** one [borrower with no debt](https://etherscan.io/address/0xdeBecd97c5E91463472CD4396250EfE1cb33c21e), labelled Susquehanna Crypto (its affiliate SIG is a Cap investor), has $42.2M of uniBTC coverage and can borrow [$21.1M](https://etherscan.io/address/0x15622c3dbbc5614E6DFa9446603c1779647f01FC#readProxyContract) at any time. That would make uniBTC the collateral for more than half of all loans. Cap [prices uniBTC at BTC/USD](https://etherscan.io/address/0xcD7f45566bc0E7303fB92A93969BB4D3f6e662bb#readProxyContract), so a uniBTC depeg would not trigger liquidation.

### Provability

- **Onchain:** the stcUSD rate, loan principal, collateral coverage and reserve positions can all be read by anyone. Reserves and loans together equal 99.999% of cUSD supply ([check planned](../monitoring/cap-stcusd.yaml#cusd-backing)). No role sets the rate by hand.
- **Offchain:** what borrowers do with the USDC, and the Treasuries behind Ondo's token. OndoHolder [values rUSDY at exactly $1](https://etherscan.io/address/0x9939009295eAD3c67259aF3b93C284079ffE931e#code), so a loss at Ondo would not show in the rate until redemption.

## Liquidity Risk

- **Normal exit:** [unstake and redeem for USDC](../flows/cap-stcusd.yaml#redeem-usdc) in one block, with no fee, at the oracle price. If price feeds go stale, holders can still [redeem for a share of reserves](../flows/cap-stcusd.yaml#redeem-basket), which reads no price. A simulated full exit by the 23.1% holder returned $11.5M.
- **Under stress:** redemptions beyond the [USDC not lent out](https://etherscan.io/address/0xcCcc62962d17b8914c62D74FfB843d73B2a3cccC#readProxyContract) ($33.6M, 65.7% of reserves) revert until loans are repaid; there is no queue. The two largest positions together need about $35.6M. The available share was under 15% for about half of November 2026 and fell to 4.0% ($1.9M) on December 1 after [one $3.3M redemption](https://etherscan.io/tx/0x052404dfa4f45df265251ba12f99e26ed659c3628bd9e04e7428f40e187afc2b). The undrawn credit line above could cut it to about 24%. Exits also need cash in Aave's USDC pool. That fell below $25M for about 25 minutes on almost every night from August 31 to October 29, 2026 ([example](https://etherscan.io/tx/0x8cec38e93794d01241b25aa457a753cd4ea90ca61658440541fce6b21a637c7b)), and was nearly empty for about 8 hours on October 30, when only $5.0M was redeemable. The Ondo part also depends on Ondo's fees, compliance checks and a $15M redemption limit that refills over 24 hours and is shared by all its users.
- **Other way out:** none of useful size. The [DEX pools](https://dexscreener.com/ethereum/0x88887be419578051ff9f4eb6c858a951921d8888) indexed for stcUSD hold under $2,000. Pendle's [March 2027 market](https://app.pendle.finance/trade/markets/0x0a215d6032a73c3fe9022365f10ff76a977b9dd0) has about $650,000.

## Centralization & Control Risks

### Critical Permission Paths and Weakest Link

**Weakest credible path to material loss:** the [Governance Safe (3/5)](https://etherscan.io/address/0xb8FC49402dF3ee4f8587268FB89fda4d621a8793) can take the $33.6M of USDC not lent out, 65.7% of cUSD's backing, with no delay. It is the reserve vault's current [role manager](https://etherscan.io/address/0x3Ed6aa32c930253fc990dE58fF882B9186cd0072#readContract), so it can grant itself any vault role, add a strategy it controls and move the USDC there.

Cap has started to close this path but has not finished. On [December 8, 2026](https://etherscan.io/tx/0xb84f841a9df2f727a1baf013c20f030b6002e9e25ddf46b64fec4c8ecc62a6c1), the Safe cut its own vault roles and scheduled the [Timelock](https://etherscan.io/address/0xD8236031d8279d82E615aF2BFab5FC0127A329ab) to become role manager and strategy manager. That operation has been ready since December 9 but was still not executed at the snapshot. Until it is, the Safe can also cancel the handoff. Executing it closes the first two rows below, but not the third or fourth.

Core contracts are upgradeable through the Timelock after 24 hours. The Safe is its only proposer, and a separate [Canceller Safe (3/6)](https://etherscan.io/address/0xfbf18b80569b29c897c6a857456b5adea720b984) can veto. The Timelock also controls price sources, price-staleness limits, new reserve assets and the bridge.

| Power | Controlled by | Limits & delay | At risk |
|-------|---------------|----------------|---------|
| Grant vault roles, add a strategy and send it the reserves | Governance Safe (3/5) | None ([monitored](../monitoring/cap-stcusd.yaml#multisig)) | $33.6M |
| Replace the Ondo exchange with a malicious one | Governance Safe (3/5) | $15M strategy cap; no delay ([monitored](../monitoring/cap-stcusd.yaml#multisig)) | $10.0M now, up to $15M |
| Approve a borrower whose collateral cannot be seized | Governance Safe (3/5) | Borrower must first post collateral worth more than the loan; no delay ([monitored](../monitoring/cap-stcusd.yaml#multisig)) | Up to $33.6M |
| Loosen loan terms (LTV, liquidation threshold, grace period) | Governance Safe (3/5) | Code caps the threshold at 100% of collateral; no delay ([monitored](../monitoring/cap-stcusd.yaml#multisig)) | $17.6M of loans |
| Raise Ondo's fees, up to 100% | [Ondo admin Safe (3/5)](https://etherscan.io/address/0x5AE21c99FC5f1584D8Cb09a298CFFd92B5d178eF), no owners shared with Cap | User redemptions revert rather than take the loss, but a Cap reallocation would realize it; no delay (not monitored yet; [check planned](../monitoring/cap-stcusd.yaml#ondo-fees)) | $10.0M now, up to $15M |
| Upgrade contracts, change price sources or reserve assets, grant roles | [Timelock](https://etherscan.io/address/0xD8236031d8279d82E615aF2BFab5FC0127A329ab), proposed by the Governance Safe (3/5) | 24 hours; Canceller Safe can veto | All backing |

**Borrower approval:** the Safe adds borrowers through Cap's [Symbiotic](https://etherscan.io/address/0x08A728CF4E6b39f4AFa059c6eE376103722953eA) and [EigenLayer](https://etherscan.io/address/0xa82f6f9E67E127621F3e5F3953bEEf926b4B5bA9) agent managers. The [middleware code](https://etherscan.io/address/0x7d0a7f14fc99f9a61748b1f924934966857d0227#code) checks that seized collateral will reach Cap by asking the collateral vault's own burner contract, without checking that the burner is genuine. A dishonest burner would make liquidation revert, letting the borrower default and later withdraw its collateral. A fork test confirmed both steps: Cap accepted a borrower whose burner only claimed to pay it, and liquidation through that burner reverted.

**Deployer EOA:** [`0xc1ab…6b52`](https://etherscan.io/address/0xc1ab5a9593e6e1662a9a44f84df4f31fc8a76b52) can move reserves between Aave and Ondo, directly and through the [DebtAllocator](https://etherscan.io/address/0x8b1a141a3147c9dce90e286f940cbd5bd5929677) it governs. This is not a material loss path. It cannot add a destination, raise a limit or set Ondo's price or fees. Repeated round trips cost only rounding, whatever the volume: Ondo charges [no subscription](https://etherscan.io/address/0xeac2181075ba0fc53d5141b17943ea9f913954e6#readContract) or [redemption fee](https://etherscan.io/address/0xe1cb24077d77d2fe763fcac63e5653d97dc8d20c#readContract), fixes USDC at $1, and uses [one price feed](https://etherscan.io/address/0x9cad45a8bf0ed41ff33074449b357c7a1fab4094#readContract) in both directions. In a fork test, moving $22.3M over 12 hours produced no measurable loss. A loss would need Ondo to change its fees or pricing first (see the table).

**Emergency roles:** the Governance Safe, the deployer EOA and the EOA [`0x5143…d77a`](https://etherscan.io/address/0x5143957cfCA5c683a2b6B4Bdb715a9d9aCF6d77a) can each pause cUSD ([monitored](../monitoring/cap-stcusd.yaml#cusd-pauses)). A pause blocks minting, redemptions, loan repayments and liquidations, and only the Safe can lift it. Unstaking stcUSD for cUSD still works. The deployer can also shut down a strategy and pull its funds back.

### Programmability

Deposits, redemptions, the stcUSD rate, loan accounting and liquidations run onchain without an operator. People decide which borrowers to approve, their loan terms and how reserves are split.

### External Dependencies

- **Symbiotic (critical):** holds the collateral for 95.1% of loans. If slashing fails, loans are effectively unsecured.
- **Aave V3 (critical):** holds $23.6M, the main source of exit liquidity. Its USDC market has [$387M](https://etherscan.io/address/0x7D7F72d393F242DA6e22D3b970491C06742984Ff#readContract) available to withdraw.
- **Ondo (high):** holds $10.0M. It can block redemption through compliance checks, pauses or rate limits, and can raise its fees without delay; OndoHolder sets no minimum output. See the [Ondo USDY report](./ondo-usdy.md).
- **Collateral tokens (high):** Lido wstETH backs 54.0% of loans, ether.fi weETH 29.5%, Bedrock uniBTC 10.2%, Origin OETH 4.9% and Coinbase cbBTC 1.5%.
- **Price feeds (high):** Chainlink rates its [USDC/USD](https://data.chain.link/feeds/ethereum/mainnet/usdc-usd), [BTC/USD](https://data.chain.link/feeds/ethereum/mainnet/btc-usd) and [ETH/USD](https://data.chain.link/feeds/ethereum/mainnet/eth-usd) feeds low market risk. cUSD uses [RedStone USDC](https://etherscan.io/address/0xeef31c7d9f2e82e8a497b140cc60cc082be4b94e) first and falls back to Chainlink when that price is over 86,600 seconds old.
- **EigenLayer (low):** covers $857,000 of loans whose borrowers can no longer draw more.

## Operational Risk

Cap Labs is led by two pseudonymous but established DeFi founders, Benjamin918 (QiDAO) and the_weso (Beefy Finance). It has raised $11M from investors including Franklin Templeton. Documentation is thorough. The [platform terms](https://docs.cap.app/resources/terms-and-conditions/platform-terms-of-use) name Covered Agents S.A. (Panama) as operator. Borrower and underwriter agreements are not public, so depositors cannot check what legal recourse exists after a default. The multisig signers are not publicly named.

## Monitoring

What is watched, and the limits that raise an alert, are in the [monitoring file](../monitoring/cap-stcusd.yaml). Live alerts: [Cap monitoring](https://curation.yearn.fi/monitoring/cap/).

- **Covered:** the [24-hour Timelock queue](../monitoring/cap-stcusd.yaml#timelock), the [Governance Safe's](../monitoring/cap-stcusd.yaml#multisig) pending transactions, and hourly checks on redeemable USDC, the stcUSD rate and backing, borrower health, new borrowers and cUSD pauses.
- **Not covered:** checks are planned but do not run yet for [cUSD supply against reserves](../monitoring/cap-stcusd.yaml#cusd-backing), [control of the reserve vault](../monitoring/cap-stcusd.yaml#reserve-vault-control), [reserves sent to a new strategy](../monitoring/cap-stcusd.yaml#reserve-destinations), [the Ondo strategy's exchange](../monitoring/cap-stcusd.yaml#ondo-exchange-address), [loan terms](../monitoring/cap-stcusd.yaml#loan-terms), and Ondo's [default fee](../monitoring/cap-stcusd.yaml#ondo-fees), [per-user fee](../monitoring/cap-stcusd.yaml#ondo-user-fee) and [redemption pause](../monitoring/cap-stcusd.yaml#ondo-redemptions). Until then, the Governance Safe's own actions show only in its queue, and Ondo's raise no alert. The [bridge Timelock and Safes on other chains](../monitoring/cap-stcusd.yaml#remote-timelocks) are not watched because the escrow limits that loss to 0.21% of supply. A uniBTC depeg would not show in borrower health.

---

## Risk Summary

### Key Risks

- **Critical: undelayed control of reserves.** A 3-of-5 multisig can redirect the $33.6M of unlent USDC with no delay; a handoff to the 24-hour Timelock is ready but not executed.
- **Critical: borrower default.** $17.6M (34.3% of backing) is lent to trading firms, 64% of it to two borrowers. A sharp ETH fall or a failed liquidation could leave a loss for cUSD holders.
- **Exits can stop.** Redemptions work only up to the USDC not lent out. One borrower can draw $21.1M of it at any time, and Aave, which holds most of it, can run short of cash.
- **Concentrated holders, no secondary market.** The two largest positions exceed the available USDC, and DEX liquidity is negligible.
- **Unaudited Ondo strategy.** $10.0M sits in a strategy with no published review, and Ondo can block its redemptions.

### Key Strengths

- **Direct redemption.** stcUSD converts to USDC in one block with no fee, and available USDC covers any single holder today.
- **Covered, isolated loans.** Every material loan is overcollateralized onchain, and liquidation is open to anyone; it worked in December without depositor losses.
- **Onchain accounting.** Reserves, debts, collateral and the stcUSD rate can all be read directly.
- **Timelocked core.** Upgrades, price sources, reserve assets and the bridge have a 24-hour delay and a separate Safe that can veto.
- **Broad audits.** Eight firms reviewed the protocol, backed by a bounty of up to $1M.

---

## Risk Score Assessment

### Critical Risk Gates

All gates pass.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Score: 2.25/5** - Audits 2.5, Historical 2.0. Eight firms and a $1M bounty support a 2, but $10.0M of reserves sits in an unaudited strategy and the November EigenLayer upgrade has no published review. Cap has 16 months in production and more than $50M TVL.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Score: 3.17/5** - Governance 4.0, Programmability 2.5, Dependencies 3.0. The weakest path is a 3-of-5 Safe with zero-delay power over deposits, which is rubric row 4 even though upgrades wait 24 hours. Rates and accounting are onchain, but people approve borrowers and allocate reserves. Aave and Symbiotic are both critical; Ondo is now a sizeable third dependency.

#### Category 3: Funds Management (Weight: 30%)

**Score: 2.5/5** - Collateralization 2.5, Provability 2.5. Loans are a smaller share of backing and are overcollateralized with major staking tokens. Two borrowers still owe 64% of them, and nearly a fifth of backing is now an offchain Treasury product. Balances are readable onchain; borrower strategies and Ondo's assets are not.

#### Category 4: Liquidity Risk (Weight: 15%)

**Score: 3.0/5** - Redemption is instant and free, and $33.6M covers any single holder today. It does not score better because redemptions stop when that USDC runs out. It was under 15% of reserves for about half of November and touched 4.0% on December 1, one borrower can draw most of it without notice, Aave's pool ran nearly dry for 8 hours in October, the two largest positions exceed it, and there is no secondary market to fall back on.

#### Category 5: Operational Risk (Weight: 5%)

**Score: 2.0/5** - Known founders, thorough documentation and a named legal entity. Loan agreements and multisig signers are undisclosed.

### Final Score Calculation

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.25 | 20% | 0.45 |
| Centralization & Control | 3.17 | 30% | 0.95 |
| Funds Management | 2.5 | 30% | 0.75 |
| Liquidity Risk | 3.0 | 15% | 0.45 |
| Operational Risk | 2.0 | 5% | 0.10 |
| **Final Score** | | | **2.70/5.0** |

### Risk Tier

**Final Risk Tier: Medium Risk**

---

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| [March 20, 2026](https://github.com/yearn/risk-score/pull/101) | 2.4 | Initial assessment |
| [May 23, 2026](https://github.com/yearn/risk-score/pull/214) | 2.4 | USDC reserves moved from Aave to Morpho. LayerZero bridge to Katana documented. |
| [July 31, 2026](https://github.com/yearn/risk-score/pull/369) | 2.39 | Bridge escrow figures corrected to about 38% of supply. Scores unchanged. |
| [October 13, 2026](https://github.com/yearn/risk-score/pull/509) | 2.45 | Reserves moved to Aave and Ondo; operator debt concentrated in one LBTC-backed borrower. Funds Management 2.3 → 2.5. |
| [October 27, 2026](https://github.com/yearn/risk-score/pull/555) | 2.77 (provisional) | Rescored under the weakest-link governance rule, with no onchain change: Governance 2.0 → 4.5. Liquidity 3.0 → 3.5 on holder concentration. Deployer EOA's loss bound left open. |
| [December 27, 2026](https://github.com/yearn/risk-score/pull/657) | 2.70 | Operator loans fell from $56.0M to $17.6M; the reserve-vault handoff to the Timelock is pending. Governance 4.5 → 4.0 (rubric change); Audits 2.0 → 2.5; Liquidity 3.5 → 3.0. |
