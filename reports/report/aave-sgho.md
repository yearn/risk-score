# Protocol Risk Assessment: Aave — sGHO

- **Assessment Date:** April 2, 2026 (Updated: December 4, 2026)
- **Token:** sGho (GHO Savings Vault)
- **Chain:** Ethereum
- **Token Address:** [`0xE1753F2e00940cC31213dd92013cF019DFE4ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d)
- **Final Score: 2.58/5.0** (December 4 snapshot)

> **STATUS (December 4, 2026, [block 26,556,841](https://etherscan.io/block/26556841), hash `0xb9a70594131a7c68fdac5e18cfee41aa2c71744fbe9ac29938173018bc93676c`, 12:38 UTC):** sGho is live on Ethereum mainnet with **202 days of production history** and `totalAssets() = 200,045,869 GHO` (~$199.7M at a DeFiLlama GHO price of $0.9980). Implementation, ProxyAdmin, supply cap, pause state, and sGho role assignments are unchanged since [AIP 484](https://app.aave.com/governance/v3/proposal/?proposalId=484). The Aave Savings Rate is **4.50%** (`targetRate() = 450`), raised from 4.25% by the GHO Risk Council on September 1, 2026 (tx [`0x7aa9fd…001f`](https://etherscan.io/tx/0x7aa9fd1ced00357442edddc4011fb3c11886fecbe3ab90f3cfd5c1ebec63001f)). **Conditions at that block:**
>
> 1. **Yield backing is a thin surplus, after a larger November deficit.** `GHO.balanceOf(sGho) = 200,090,250` against `totalAssets() = 200,045,869` — a **44,381 GHO surplus (+0.022%, ~1.8 days)** at ~24,663 GHO/day. The last top-up was 374,000 GHO on November 24. Immediately before the November 12 top-up the buffer was **−425,240 GHO (−0.20%, about −16 days)** at [block 26,399,427](https://etherscan.io/block/26399427), and **−94,212 GHO** immediately before the November 24 top-up. Fifteen AFC top-ups now total **3,956,000 GHO**. The Collector→AFC GHO allowance is **4,043,000** and is not reserved for sGho.
> 2. **GSM USDC had limited inventory at this snapshot.** Inventory is **68,395 waEthUSDC shares (≈81,810 GHO)**. On December 2 the Risk Council cut the exposure cap from 175M to **10M shares (≈11.96M GHO)** and the facilitator limit from 210M to **15M GHO** (tx [`0x09d850…d2bc6`](https://etherscan.io/tx/0x09d85040fc3e55709de75413e399bd4775b677c74ffa8cab17f0cdf51b5d2bc6)). GSM USDT, the deepest deterministic exit, holds **20.75M waEthUSDT shares (≈24.59M GHO)**. Its cap moved from 85M to 25M shares on October 30 and to **50M shares (≈59.25M GHO)** on November 4. The buy fee is still 10 bps; a **10 bps sell fee** was added on October 28. KyberSwap quotes on December 4 route ~25M GHO to USDC at ≤0.31%, and ~30M at 11.4%.
> 3. **The Risk Council is still 2-of-3, with a new signer set as of November 18.** The August 23 Aave Labs and LlamaRisk Safes were removed. The new signers are a 2-of-5 Safe ([`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA)), a 2-of-4 Safe ([`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c)), and the TokenLogic execution Safe. The AFC still uses the previous three Safes, so the council and the funding Safe are no longer the same set. GhoRouter source is merged and audited; no mainnet deployment was identified.
>
> Legacy stkGHO ([`0x1a88…885d`](https://etherscan.io/address/0x1a88Df1cFe15Af22B3c4c783D4e6F7F9e0C1885d)) holds **11.25M** stkGHO. `TokenAdminRegistry.getPool(sGho)` is still the zero address.

## Overview + Links

sGHO is an **ERC-4626 compliant yield-bearing savings vault** for GHO, Aave's native stablecoin. It replaces the legacy stkGHO staking model with a native, on-chain yield mechanism that automatically accrues interest through an internal yield index.

**Yearn use case per issue #123:** Yearn USDC strategy that acquires GHO (via the GSM USDC module) and deposits into sGHO to earn the Aave Savings Rate (ASR).

**Strategy pipeline:**

- **Deposit:** USDC → waEthUSDC (Aave staticAToken) → GHO (via GSM USDC) → sGHO (direct `deposit()`)
- **Withdrawal:** sGHO → GHO → waEthUSDC (via GSM USDC) → USDC. The December 4 snapshot had little GSM USDC inventory. December 14 published inventory is larger. See [Liquidity Risk](#liquidity-risk) for the inventory, fees, and remaining execution checks.

**Key architecture:**

- **sGHO Vault:** Upgradeable ERC-4626 vault (TransparentUpgradeableProxy) with internal index-based yield accounting. GHO deposited remains in the contract — no rehypothecation, no external strategy deployment
- **GhoRouter:** Source is on `main` via [gho-origin PR #50](https://github.com/aave-dao/gho-origin/pull/50) (merged November 27, 2026; [PR #34](https://github.com/aave-dao/gho-origin/pull/34) was closed as superseded). [ChainSecurity's November 27 report](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf) covers `GhoRouter.sol`. There is no `GHO_ROUTER` entry in the [Aave Address Book](https://github.com/bgd-labs/aave-address-book/blob/main/src/GhoEthereum.sol) and no `GhoRouter` path in [`aave-proposals-v3`](https://github.com/aave-dao/aave-proposals-v3). No mainnet deployment was identified, so conversions are still composed manually
- **GSM USDC (Gsm4626):** GHO Stability Module that converts waEthUSDC (wrapped Aave USDC) to/from GHO at a fixed 1 USDC = 1 GHO price. Each waEthUSDC share is priced at the USDC it redeems for (`FixedPriceStrategy4626` applies the vault's share conversion: 1 share = 1.187281 GHO at the snapshot), so share amounts and GHO amounts are not 1:1. Uses a pre-minted GHO reserve (does not mint GHO directly). Its underlying-asset inventory is a **shared pool with no per-depositor reservation** — capacity created by one participant's `sellAsset` can be consumed by any other participant's `buyAsset`
- **Yield source:** The Aave Savings Rate (ASR) is set by governance and the GHO Risk Council. Yield is **virtual** — the yield index grows over time, but the actual GHO to back it must be transferred into the vault by the Aave Finance Committee Safe, currently from Aave Collector funds. No strategy or lending is involved, and no on-chain mechanism enforces or schedules the funding
- **Governance:** Aave DAO on-chain governance via Executor Level 1, with GHO Stewards (Risk Council 2-of-3 Safe) for rate adjustments. Since November 18, 2026 the council's nested Safes are not the same contracts as the AFC's

**Key parameters (from ARFC, March 25, 2026):**

- **Initial ASR:** 4.25% APR (fixed rate; amplification=0, premium=425 bps). **Current ASR: 4.50%** (`fixedRate = 450`, set September 1, 2026)
- **Supply Cap:** 400,000,000 GHO
- **Maximum Safe Rate Cap:** 50% APR (hardcoded constant)
- **Cooldown:** None
- **Lock-up:** None
- **Slashing:** None
- **Rehypothecation:** None
- **Fees:** None (0% deposit/withdrawal fees on sGHO itself)
- **GSM USDC sell fee:** 0 bps (waEthUSDC → GHO)
- **GSM USDC buy fee:** 15 bps (GHO → waEthUSDC), verified on fee strategy [`0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE) — `getBuyFee(1_000_000) = 1500`

**Links:**

- [ARFC: sGHO Launch Configuration](https://governance.aave.com/t/arfc-sgho-launch-configuration/24346)
- [ARFC: GHO Savings Upgrade](https://governance.aave.com/t/arfc-gho-savings-upgrade/21680)
- [ARFC: Launch sGHO Cross-Chain](https://governance.aave.com/t/arfc-launch-sgho-cross-chain/25217) (June 24, 2026 — thread auto-closed August 6, 2026 without a Snapshot; would add a Chainlink CCIP dependency if revived)
- [ARFC: GHO Stewards Signer Update](https://governance.aave.com/t/arfc-gho-stewards-signer-update/25452) (August 8, 2026 — Risk Council to 2-of-3 Aave Labs / LlamaRisk / TokenLogic)
- [ARFC: June — Update Signers and SAFE Configuration](https://governance.aave.com/t/arfc-june-update-signers-and-safe-configuration/25023) (AFC and other DAO budget Safes to 2-of-3 nested organisation Safes)
- [GHO Stewards: September 2026 GHO Parameter Update](https://governance.aave.com/t/gho-stewards-september-2026-gho-parameter-update/25644) (GSM fee changes and GSM drain rationale)
- [Snapshot Vote](https://snapshot.org/#/s:aavedao.eth/proposal/0xb9e9b01efcf6151bade78546d0f51f11d7961939b649fb7717e82ea3d43d4f47)
- [Implementation PR #29](https://github.com/aave-dao/gho-origin/pull/29)
- [sGHO Source (gho-origin)](https://github.com/aave-dao/gho-origin/tree/main/src/contracts/sgho)
- [TokenLogic Collaborative Audit (gho-origin/audits)](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-03-04_sGHO_Sherlock.pdf)
- [GHO Core Contracts](https://github.com/aave/gho-core)
- [Aave GHO Documentation](https://aave.com/docs/developers/gho)
- [TokenLogic: GHO On-Chain Analytics](https://aave.tokenlogic.xyz/gho) — live GHO, sGHO, GSM, and market analytics; supplementary to direct contract reads
- [DeFiLlama: Aave](https://defillama.com/protocol/aave)
- [LlamaRisk: sGHO Analysis](https://llamarisk.com/research/2025-04-11t20-52-28-000z)

## Contract Addresses

### sGho Contracts (Deployed May 5, 2026; activated by AIP 484 on May 16, 2026)

| Contract | Address | Type |
|----------|---------|------|
| sGho Vault (proxy) | [`0xE1753F2e00940cC31213dd92013cF019DFE4ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) | ERC-4626, TransparentUpgradeableProxy |
| sGho Implementation | [`0xff229a0bbb614a284de8ae0e41e5974878fd7c04`](https://etherscan.io/address/0xff229a0bbb614a284de8ae0e41e5974878fd7c04) | `sGho.sol` |
| sGho ProxyAdmin | [`0xc15700631020eba02317964550365b95a9a28adb`](https://etherscan.io/address/0xc15700631020eba02317964550365b95a9a28adb) | Owner = Aave Governance Executor L1 |
| sGho Steward | [`0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757`](https://etherscan.io/address/0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757) | Rate/cap governance (`sGhoSteward.sol`) |
| Aave Finance Committee Safe (AFC) | [`0x22740deBa78d5a0c24C58C740e3715ec29de1bFa`](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa) | 2-of-3 Gnosis Safe of nested organisation Safes — **executes every sGho yield top-up** (`MiscEthereum.AFC_SAFE`) |
| Aave Collector | [`0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c`](https://etherscan.io/address/0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c) | DAO treasury — source of sGho top-ups since August 11, 2026 via a GHO allowance to the AFC (`allowance(Collector, AFC) = 4,043,000` GHO). The allowance is shared: since October 15 the AFC also sent 1,991,000 GHO to [`0xaa24…94e`](https://etherscan.io/address/0xaa2461f0f0a3de5feaf3273eae16def861cf594e), a 2-of-3 Safe with the same signers as the AFC |
| GhoRouter | Not identified on mainnet | Source merged in [gho-origin PR #50](https://github.com/aave-dao/gho-origin/pull/50); [ChainSecurity report](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf) published. No Address Book entry, no `GhoRouter` path in `aave-proposals-v3` |

Source-of-truth references: [`aave-address-book/GhoEthereum.sol`](https://github.com/bgd-labs/aave-address-book/blob/main/src/GhoEthereum.sol) (`SGHO`, `SGHO_STEWARD`); [`aave-address-book/MiscEthereum.sol`](https://github.com/bgd-labs/aave-address-book/blob/main/src/MiscEthereum.sol) (`AFC_SAFE`); [AIP-484 payload diff](https://github.com/aave-dao/aave-proposals-v3/blob/main/diffs/AaveV3Ethereum_SGhoLaunch_20260427_before_AaveV3Ethereum_SGhoLaunch_20260427_after.md) (`AaveV3Ethereum_SGhoLaunch_20260427`); [contract creator](https://etherscan.io/address/0x3765a685a401622c060e5d700d9ad89413363a91).

### GHO Ecosystem Contracts (Deployed)

| Contract | Address | Type |
|----------|---------|------|
| GHO Token | [`0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f`](https://etherscan.io/address/0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) | `GhoToken` ERC-20, **not a proxy** on Ethereum; Executor L1 holds `DEFAULT_ADMIN`, `FACILITATOR_MANAGER`, and `BUCKET_MANAGER` roles |
| Legacy stkGHO | [`0x1a88Df1cFe15Af22B3c4c783D4e6F7F9e0C1885d`](https://etherscan.io/address/0x1a88Df1cFe15Af22B3c4c783D4e6F7F9e0C1885d) | Legacy staking (being sunset) |
| GHO Reserve | [`0x54C58157DeF387A880AE62332D1445f03adbE7E9`](https://etherscan.io/address/0x54C58157DeF387A880AE62332D1445f03adbE7E9) | Pre-minted GHO pool for GSMs |

### GSM USDC Contracts (Deployed)

| Contract | Address | Type |
|----------|---------|------|
| GSM USDC (Gsm4626) | [`0x3A3868898305f04beC7FEa77BecFf04C13444112`](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) | TransparentUpgradeableProxy |
| GSM USDC Implementation | [`0x320be97b4d10b6d20a05cae53a479fa2a0187e8e`](https://etherscan.io/address/0x320be97b4d10b6d20a05cae53a479fa2a0187e8e) | Gsm4626 |
| GSM USDC ProxyAdmin | [`0x51bbc06d0032f8fea31f4f7a39e369c5e282cc21`](https://etherscan.io/address/0x51bbc06d0032f8fea31f4f7a39e369c5e282cc21) | EIP-1967 admin slot |
| waEthUSDC (Underlying) | [`0xD4fa2D31b7968E448877f69A96DE69f5de8cD23E`](https://etherscan.io/address/0xD4fa2D31b7968E448877f69A96DE69f5de8cD23E) | Wrapped Aave USDC (ERC-4626); `convertToAssets(1e6) = 1.196141` USDC |
| GSM USDC Fee Strategy | [`0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE) | FixedFeeStrategy (0 bps sell, 15 bps buy) — live value from `GSM.getFeeStrategy()` |
| GSM USDC Price Strategy | [`0xEE73e0c5Cc8E4cAf400baB5239860696Ff44D64f`](https://etherscan.io/address/0xEE73e0c5Cc8E4cAf400baB5239860696Ff44D64f) | FixedPriceStrategy4626 — 1 USDC = 1 GHO after converting waEthUSDC shares to USDC (`getAssetPriceInGho(1e6, true) = 1.196142e18`) |
| GSM USDT Price Strategy | [`0x19804d58eF1721E199E59e10A028991ED1CfaCE9`](https://etherscan.io/address/0x19804d58eF1721E199E59e10A028991ED1CfaCE9) | FixedPriceStrategy4626 — 1 USDT = 1 GHO after converting waEthUSDT shares ([`0x7Bc3…3Af8`](https://etherscan.io/address/0x7Bc3485026Ac48b6cf9BaF0A377477Fff5703Af8)) to USDT (`getAssetPriceInGho(1e6, true) = 1.185045e18`) |
| GSM USDT (Gsm4626) | [`0x882285E62656b9623AF136Ce3078c6BdCc33F5E3`](https://etherscan.io/address/0x882285E62656b9623AF136Ce3078c6BdCc33F5E3) | Alternative GHO exit — 20.75M waEthUSDT shares available (≈24.59M USDT / GHO value), 50M-share exposure cap (≈59.25M GHO), 10 bps buy and 10 bps sell (strategy [`0xF36c…E4fE`](https://etherscan.io/address/0xF36c2C24bfa22905BBd0517bE06d9b1281cEE4fE)) |
| Oracle Swap Freezer (USDC) | [`0x6e51936e0ED4256f9dA4794B536B619c88Ff0047`](https://etherscan.io/address/0x6e51936e0ED4256f9dA4794B536B619c88Ff0047) | Chainlink-based auto-freeze on GSM USDC |
| Oracle Swap Freezer (USDT) | [`0x733AB16005c39d07FD3D9d1A350AA6768D10125b`](https://etherscan.io/address/0x733AB16005c39d07FD3D9d1A350AA6768D10125b) | Chainlink-based auto-freeze on GSM USDT (`GSM_USDT_ORACLE_SWAP_FREEZER`) |
| GSM Registry | [`0x167527DB01325408696326e3580cd8e55D99Dc1A`](https://etherscan.io/address/0x167527DB01325408696326e3580cd8e55D99Dc1A) | GSM registry |

> The Aave Address Book entries `GSM_USDC_FEE_STRATEGY` ([`0xE502…6D64`](https://etherscan.io/address/0xE5025A7c15a44283A0616567181587eE6A646D64)) and `GSM_USDC_PRICE_STRATEGY` ([`0x00e8…3b72`](https://etherscan.io/address/0x00e89F4022FD13AD56e321D50612Eec598eF3b72)) do **not** match what GSM USDC actually points at on-chain (`getFeeStrategy()` / `PRICE_STRATEGY()`). Read the strategies from the GSM, not the Address Book.

### Governance Contracts

| Contract | Address | Configuration |
|----------|---------|---------------|
| Aave Governance Executor L1 | [`0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A) | On-chain DAO executor — DEFAULT_ADMIN, CONFIGURATOR, SWAP_FREEZER on GSM |
| GHO Risk Council (Stewards) | [`0x8513e6F37dBc52De87b166980Fa3F50639694B60`](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) | 2-of-3 Safe (v1.4.1). Since November 18, 2026 the signers are [`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA) (2-of-5), [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c) (2-of-4), and TokenLogic [`0x9DE1…1193`](https://etherscan.io/address/0x9DE1d45e2786b03498289959203F25b29B4D1193) (2-of-5). No modules; guard storage slot is zero |
| Aave Protocol Guardian | [`0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30`](https://etherscan.io/address/0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30) | Emergency pause capability |
| GHO GSM Steward | [`0xD1E856a947CdF56b4f000ee29d34F5808E0A6848`](https://etherscan.io/address/0xD1E856a947CdF56b4f000ee29d34F5808E0A6848) | CONFIGURATOR on GSMs, rate-limited |
| GHO Aave Core Steward | [`0x98217A06721Ebf727f2C8d9aD7718ec28b7aAe34`](https://etherscan.io/address/0x98217A06721Ebf727f2C8d9aD7718ec28b7aAe34) | Aave protocol parameter steward |
| GHO Bucket Steward | [`0x46Aa1063e5265b43663E81329333B47c517A5409`](https://etherscan.io/address/0x46Aa1063e5265b43663E81329333B47c517A5409) | GHO bucket capacity management |
| GHO CCIP Steward | [`0xC5BcC58BE6172769ca1a78B8A45752E3C5059c39`](https://etherscan.io/address/0xC5BcC58BE6172769ca1a78B8A45752E3C5059c39) | Cross-chain bridge steward |

### GSM USDC On-Chain Verification

| Contract | Etherscan Verified | Proxy |
|----------|-------------------|-------|
| GSM USDC | Yes | Yes (TransparentUpgradeableProxy → Gsm4626) |
| waEthUSDC | Yes | Yes |
| Fee Strategy | Yes | No (immutable) |
| Price Strategy | Yes | No (immutable) |
| Oracle Swap Freezer | Yes | No |
| GHO Reserve | Yes | Yes (TransparentUpgradeableProxy) |

### On-Chain State Verification (December 4, 2026, block 26,556,841)

| Check | Result | Source |
|-------|--------|--------|
| sGho / SGHO_STEWARD entries in Aave Address Book | **Present** | [`GhoEthereum.sol`](https://github.com/bgd-labs/aave-address-book/blob/main/src/GhoEthereum.sol) |
| AIP 484 payload state | **Executed** at block 25,109,406 (2026-05-16 18:04 UTC) | [tx 0x48ef4e…d404e](https://etherscan.io/tx/0x48ef4e0de1e5684ee05ae0e49c67af781bd497b675c0ea1a24193a5a499d404e) |
| sGho contract is ERC-4626 with GHO as asset | **Yes** — `asset()` = [`0x40D1…6C2f`](https://etherscan.io/address/0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f) (GHO Token) | `cast call SGHO asset()` |
| sGho `targetRate` | **450** (4.50% APR) — one `TargetRateUpdated` event, 425 → 450 on 2026-09-01 via sGhoSteward, executed by the GHO Risk Council Safe | [tx `0x7aa9fd…001f`](https://etherscan.io/tx/0x7aa9fd1ced00357442edddc4011fb3c11886fecbe3ab90f3cfd5c1ebec63001f) |
| sGho `supplyCap` matches AIP spec (400M) | **Yes** — `supplyCap() = 4e26` (400M·1e18); no `SupplyCapUpdated` event since launch | `cast call SGHO supplyCap()` |
| sGho `MAX_SAFE_RATE` is 50% APR | **Yes** — `MAX_SAFE_RATE() = 5000` (bps) | `cast call SGHO MAX_SAFE_RATE()` |
| sGho `paused` | **false** — no `Paused` event since launch | `cast call SGHO paused()` |
| sGho `totalAssets()` | **200,045,869 GHO** (~$199.7M); `totalSupply() = 195,275,126` shares | `cast call SGHO totalAssets()` |
| sGho `Deposit` / `Withdraw` logs | **4,114 deposits** totaling 618,573,574.26 GHO from 1,483 addresses, and **3,160 withdrawals** totaling 422,439,323.77 GHO, from block 25,109,427 (2026-05-16 18:08 UTC) through block 26,556,822. Net assets 196,134,250.49087245 GHO, equal to `balanceOf(sGho) − 3,956,000` | Etherscan `getLogs` through block 26,556,841 |
| sGho `convertToAssets(1e18)` | `1.024431e18` — 2.44% accrued over 202 days | `cast call SGHO convertToAssets(uint256) 1e18` |
| **sGho GHO balance vs `totalAssets()`** | **Surplus — `balanceOf(sGho) = 200,090,250` > `totalAssets() = 200,045,869`; buffer 44,381 GHO (0.022%, ~1.8 days).** Sampled deficits since the October 15 top-up: −127,249 GHO on November 1, **−425,240 GHO** just before the November 12 top-up, and −94,212 GHO just before the November 24 top-up | `cast call GHO balanceOf(SGHO)` |
| sGho implementation unchanged | **Yes** — EIP-1967 impl slot = [`0xff229a…7c04`](https://etherscan.io/address/0xff229a0bbb614a284de8ae0e41e5974878fd7c04); no `Upgraded` event | `cast storage SGHO 0x3608…2bbc` |
| sGho ProxyAdmin owner | Aave Governance Executor L1 ([`0x5300…192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A)) | `cast call ProxyAdmin owner()` |
| sGho role assignments changed? | **No** — zero `RoleGranted`/`RoleRevoked` events after the AIP-484 execution block | Etherscan `getLogs` on sGho |
| Steward `getRateConfig()` | `(0, 0, 450)` — one `RateConfigUpdated` event since launch (2026-09-01, caller GHO Risk Council Safe); none since; no steward role changes | `cast call SGHO_STEWARD getRateConfig()` |
| Steward `MAX_RATE` = 5000 bps | **Yes** | `cast call SGHO_STEWARD MAX_RATE()` |
| Steward `sGHO()` points to sGho proxy | **Yes** — returns [`0xE175…ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) | `cast call SGHO_STEWARD sGHO()` |
| **GHO Risk Council Safe** | **2-of-3**, threshold unchanged. On 2026-11-18 the August signer set was replaced: Aave Labs [`0x4b75…1a74`](https://etherscan.io/address/0x4b752551fC6345A7de82F76fd7a5015CA16d1a74) and LlamaRisk [`0xb291…Afef`](https://etherscan.io/address/0xb291232F480F41c75802C4a60F1D2AC03404Afef) (internal 1-of-3) were removed. Added: [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c) (2-of-4; its owners are the three owners of the removed LlamaRisk Safe plus [`0xCAC6…985C`](https://etherscan.io/address/0xCAC616Fffb687cBDDD250b2aE6F672449462985C); [tx](https://etherscan.io/tx/0xdbd17bd6fe83c2dafe87940dc8ce086845beea40c80b0aee28a33464545802bc)) and [`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA) (2-of-5; shares owner [`0x606d…3bAc`](https://etherscan.io/address/0x606dC57cd166643760E049609bfd1D8a698D3bAc), which [LlamaRisk's April 2026 post](https://governance.aave.com/t/llamarisk-ensuring-continuity-of-aaves-risk-management/24397) attributes to Aave Labs, with the removed Aave Labs Safe; [tx](https://etherscan.io/tx/0xdaf47cd79622775689961281d58971123c4e68a4744f04f93ddde4d033ecc952)). TokenLogic [`0x9DE1…1193`](https://etherscan.io/address/0x9DE1d45e2786b03498289959203F25b29B4D1193) (`TOKENLOGIC_EXECUTION_SAFE`) is unchanged, internal 2-of-5. No modules; guard slot zero. Compared with `getOwners()` at block 26,181,150 | [August reconstitution tx `0x9f0f43…5e3e`](https://etherscan.io/tx/0x9f0f435d8d37f9e3446fad0737b57ba37ac00ac841da1bd432085b481bd15e3e) |
| **AFC Safe** | 2-of-3, owner set **unchanged** since the October 13 snapshot: TokenLogic, Aave Labs [`0x4b75…1a74`](https://etherscan.io/address/0x4b752551fC6345A7de82F76fd7a5015CA16d1a74) (internal 2-of-6), and LlamaRisk [`0xb291…Afef`](https://etherscan.io/address/0xb291232F480F41c75802C4a60F1D2AC03404Afef) (internal **1-of-3**). This is no longer the council's signer set. No modules; guard slot zero | [tx `0x523d68…f761`](https://etherscan.io/tx/0x523d6801929e300a7ce2208b8a60f8c976cb60125af6b0ae37095c28aebdf761), [ARFC](https://governance.aave.com/t/arfc-june-update-signers-and-safe-configuration/25023) |
| Protocol Guardian | 4-of-7, owner set unchanged since July 27 and unchanged versus block 26,181,150. The LlamaRisk nested Safe [`0xb291…Afef`](https://etherscan.io/address/0xb291232F480F41c75802C4a60F1D2AC03404Afef) is still one of its signers | `getOwners()` |
| **GSM USDC underlying inventory** | **68,395.23 waEthUSDC shares (≈81,810 GHO)** — `buyAsset()` reverts above this size. Exposure cap is now **10M shares (≈11.96M GHO)**; `getAvailableUnderlyingExposure()` ≈ 9.93M shares (≈11.88M GHO). Facilitator `getLimit()` is **15M GHO** (`getUsed() ≈ 81,808`) | `getAvailableLiquidity()`, `getExposureCap()`, `getLimit()` |
| GSM USDC frozen / seized | **No / No** — no `SwapFreeze` or `Seized` event; the exit route is exhausted, not administratively blocked | `getIsFrozen()`, `getIsSeized()` |
| GSM USDC fee strategy | **Changed 2026-09-17**: [`0x06fb…AcC1`](https://etherscan.io/address/0x06fbDE909B43f01202E3C6207De1D27cC208AcC1) (10 bps buy) → [`0xfDB0…23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE) (15 bps buy, 0 bps sell) via GhoGsmSteward, executed by the Risk Council Safe | [`FeeStrategyUpdated` tx](https://etherscan.io/tx/0xe967a8ea12c94ed48deffa425dfb2ec2bfa2da1d0063b8d7d29d6dfb5df7b0b6) |
| GSM USDT fee strategy | **10 bps buy and 10 bps sell** on [`0xF36c…E4fE`](https://etherscan.io/address/0xF36c2C24bfa22905BBd0517bE06d9b1281cEE4fE), set 2026-10-28 by the Risk Council (tx [`0x19144b…99a5`](https://etherscan.io/tx/0x19144b59093aaae26e535cbd9cb7c129abd0c21df1c1a78631e5e058b1a099a5)). The previous strategy ([`0x06fb…AcC1`](https://etherscan.io/address/0x06fbDE909B43f01202E3C6207De1D27cC208AcC1)) charged 10 bps buy and 0 bps sell. September 2026 had briefly moved the buy fee 10 → 15 → 10 bps | `getBuyFee(1e6) = 1000`, `getSellFee(1e6) = 1000` |
| **GSM USDT underlying inventory** | **20.75M waEthUSDT shares ≈ 24.59M USDT / GHO**; `getUsed() = 24.59M` GHO of a 100M limit; not frozen. Exposure cap **50M shares (≈59.25M GHO)**: 85M → 25M shares on 2026-10-30 (tx [`0x4c36b8…8123`](https://etherscan.io/tx/0x4c36b87b7027c1785ef37cdac23569cb2691f0c09228b1c6960ed5b277a98123)), then 25M → 50M on 2026-11-04 (tx [`0xe6ed4c…ee47`](https://etherscan.io/tx/0xe6ed4ca2f2b7f44012e0d70591e06de2beca850b7c198e064648e22072abee47)). Both executions were sent to the Risk Council Safe | `getAvailableLiquidity()` → `getAssetPriceInGho(shares, false)` |
| GSM USDC exposure cap | **Cut on 2026-12-02 from 175M to 10M waEthUSDC shares** (≈11.96M GHO at the snapshot share price), in the same Risk Council execution as the facilitator-limit cut (210M → 15M GHO) | [tx `0x09d850…d2bc6`](https://etherscan.io/tx/0x09d85040fc3e55709de75413e399bd4775b677c74ffa8cab17f0cdf51b5d2bc6) |
| GSM implementation | GSM USDC impl slot unchanged at [`0x320be9…7e8e`](https://etherscan.io/address/0x320be97b4d10b6d20a05cae53a479fa2a0187e8e); GSM USDT impl slot unchanged at [`0x31fe…8788`](https://etherscan.io/address/0x31fe806ead0a800e68627aa49bab478d20a28788). No `Upgraded` event on sGho since AIP 484. No `RoleGranted`/`RoleRevoked` on sGho, sGhoSteward, or either GSM from block 26,181,150 through 26,556,841 | `cast storage` EIP-1967 impl slot |
| GSM `LIQUIDATOR_ROLE` | **Never granted** — zero `RoleGranted`/`RoleRevoked` logs on either GSM since July 27; zero for `LIQUIDATOR_ROLE` over full history | Etherscan `getLogs` on GSM |
| Legacy stkGHO | Separate contract, `totalSupply() = 11,246,906` stkGHO — down from 30.51M on October 13 and 216.75M in May | [`0x1a88…885d`](https://etherscan.io/address/0x1a88Df1cFe15Af22B3c4c783D4e6F7F9e0C1885d) |
| GhoRouter deployment status | **No mainnet deployment identified.** [PR #50](https://github.com/aave-dao/gho-origin/pull/50) merged to `gho-origin` `main` on 2026-11-27 (head `8f7eafe`); [PR #34](https://github.com/aave-dao/gho-origin/pull/34) was closed the same day as superseded. [ChainSecurity's report](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf) is in `gho-origin/audits` (0 critical/high/medium; 2 low, both corrected). No `GHO_ROUTER` in the Address Book. A code search of `aave-proposals-v3` on December 4 returned no `GhoRouter` path | [PR #50](https://github.com/aave-dao/gho-origin/pull/50) |
| sGho cross-chain (CCIP) live? | **No** — `TokenAdminRegistry.getPool(sGho)` returns the zero address. The [cross-chain ARFC](https://governance.aave.com/t/arfc-launch-sgho-cross-chain/25217) thread auto-closed on 2026-08-06 with no Snapshot or AIP | `getPool(address)` on [TokenAdminRegistry `0xb227…5Cb6`](https://etherscan.io/address/0xb22764f98dD05c789929716D677382Df22C05Cb6) |
| Aave bug bounty (Immunefi) sGho coverage | **Still not enumerated** (re-checked December 4, 2026). "Sub-systems of GHO" covers: GHO stablecoin, GHO reserve of Aave Pool, GHO FlashMinter, GSM/GSM4626, CCIP GHO bridge, GHO stewards, GHO Remote Facilitators. sGho, sGhoSteward, and GhoRouter are not in that list | [Immunefi Aave information](https://immunefi.com/bug-bounty/aave/information/) |

**Conclusion:** the sGho contract's code, admin, and role surface are unchanged after 202 days. Its only sGho parameter change remains the September 1 rate increase, made by the Risk Council under its existing unrate-limited steward authority. Around the vault, the AFC has kept funding from the Collector, including through a November deficit, while the same council has cut GSM USDC capacity and resized GSM USDT. GSM USDC exit inventory is still dust relative to sGho claims. GSM USDT is the working fixed-price exit, at ≈24.59M GHO.

## Audits and Due Diligence Disclosures

### GHO Ecosystem Audits (12+ since 2022)

GHO is one of the most extensively audited DeFi stablecoin systems:

| Auditor | Date | Scope | Report |
|---------|------|-------|--------|
| OpenZeppelin | Aug 2022 | GHO Token v1 | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2022-08-12_Openzeppelin-v1.pdf) |
| OpenZeppelin | Nov 2022 | GHO Token v2 | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2022-11-10_Openzeppelin-v2.pdf) |
| ABDK | Mar 2023 | GHO Core | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2023-03-01_ABDK.pdf) |
| Sigma Prime | Jun 2023 | GHO Steward | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2023-06-13_GhoSteward_SigmaPrime.pdf) |
| Sigma Prime | Jul 2023 | GHO Core | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2023-07-06_SigmaPrime.pdf) |
| Stermi | Sep 2023 | GSM | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2023-09-20_GSM_Stermi.pdf) |
| Sigma Prime | Oct 2023 | GSM | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2023-10-23_GSM_SigmaPrime.pdf) |
| Certora | Mar 2024 | GHO Steward V2 | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2024-03-14_GhoStewardV2_Certora.pdf) |
| Certora | Jun 2024 | Upgradeable GHO | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2024-06-11_UpgradeableGHO_Certora.pdf) |
| Certora | Sep 2024 | Modular GHO Stewards | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2024-09-15_ModularGhoStewards_Certora.pdf) |
| Certora | Jul 2025 | Remote GSM | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2025-07-15_RemoteGSM_Certora.pdf) |
| **Certora** | **Sep 2025** | **sGHO Vault** | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2025-09-09_sGHO_Certora.pdf) |
| TokenLogic Collaborative | Mar 2026 | sGHO + sGhoSteward | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-03-04_sGHO_Sherlock.pdf) |
| Pashov Audit Group | Oct 2026 | Permissioned GSM (not the live Gsm4626 implementation; that slot is unchanged) | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-10-28_PermissionedGSM_Pashov.pdf) |
| Certora | Nov 2026 | Permissioned GSM, marked draft on the report cover (live Gsm4626 slot unchanged) | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-06_PermissionedGSM_Certora.pdf) |
| ChainSecurity | Nov 2026 | GhoRouter (source merged; no mainnet deployment identified) | [PDF](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf) |

### sGHO-Specific Audit: Certora (September 2025)

- **Auditor:** Certora
- **Dates:** September 3-8, 2025
- **Scope:** `sGho.sol` in aave-dao/gho-origin
- **Findings:**
  - **0 Critical, 0 High, 0 Medium**
  - **1 Low (L-01):** Users can DoS vault actions by triggering `maxAction()` requires — Status: **Acknowledged**
  - **1 Informational (I-01):** Lack of pausability mechanism — Status: **Fixed** (pausability added)
- **Formal verification:** The published Certora sGHO engagement is a **manual code review** (September 3–8, 2025), not a formal-verification report. Separate Certora Prover suites exist under `certora/` for GHO token, GSM/GSM4626, and stewards; there is **no `certora/sgho` suite** and no published sGHO FV report. Do not treat the sGHO audit as formal verification.

### TokenLogic Collaborative Audit (February 2026, report dated March 4, 2026)

- **Facilitated through:** Sherlock collaborative audit program (Blackthorn)
- **Dates:** February 24 - 26, 2026
- **Lead Security Experts:** `0x52`, `pkqs90`
- **Audited Commit:** `f46868277c5e8b715cb33dcd6564e98cb73d064f`
- **Final Commit (post-fixes):** `646ab32b290b0dd34934c867a69b26579a9b3ef4`
- **Scope:** `src/contracts/sgho/sGho.sol`, `src/contracts/sgho/interfaces/IsGho.sol`, `src/contracts/misc/sGhoSteward.sol`, plus 12 test files under `tests/unit/` and `tests/misc/`. **No GhoRouter files are listed in scope**
- **Findings:** **0 High, 0 Medium, 2 Low/Info** — both **RESOLVED** (not merely acknowledged)
  - **I-1 [RESOLVED]:** Configured 50% target rate realizes ~64.87% annual yield under frequent updates. Root cause: `_getCurrentYieldIndex()` applies a linear step over elapsed time, but `_update()` runs on every share movement (deposit/withdraw/transfer), so the step compounds intra-year. With `newRate=5000` and 12-second updates, `yearly_factor = step_factor^(2,628,000) ≈ 1.6487`
  - **I-2 [RESOLVED]:** Role documentation and code mismatch. Pause is enforced in `_update()`, so it also blocks `transfer()`/`transferFrom()` (not only deposits/withdrawals). `YIELD_MANAGER_ROLE` can also call `setSupplyCap()`, not only `setTargetRate()`
- **Note:** Router-specific risk must be assessed separately — this audit does not cover `GhoRouter.sol`

### GhoRouter Audit Status

ChainSecurity's GhoRouter report is now public (November 27, 2026): 0 critical, 0 high, 0 medium, and 2 low findings, both marked code-corrected. Scope is `GhoRouter.sol` and `IGhoRouter.sol`. [AIP 492](https://github.com/aave-dao/aave-proposals-reports/blob/master/reports/v3-492-aave-v3-MayJune-2026-Funding-Update.md) had reimbursed TokenLogic 11,655 aEthLidoGHO for that audit. The report does not cover the live sGho vault. The router itself still has no identified mainnet deployment.

### Aave V3 Platform Audits

The broader Aave V3 platform (which sGHO integrates with for GSM and governance) has been audited extensively:

- Sherlock: Aave V3.3 contest ($230K prize pool, Jan 2025)
- Multiple prior audits from OpenZeppelin, Trail of Bits, SigmaPrime, Certora, and others

### Bug Bounty

- **Aave on Immunefi:** Active bug bounty covering GHO sub-systems. Max payout: **$1,000,000** (Critical)
  - Scope explicitly includes: GHO Token, GSM, stkGHO, GHO FlashMinter, CCIP bridge, stewards
  - Reward tiers: Critical $50K-$1M, High $10K-$75K, Medium $10K, Low $1K
  - Link: https://immunefi.com/bug-bounty/aave/
- **Note:** sGho vault is **still not** in Immunefi scope (re-checked December 4, 2026 — Aave Immunefi "Sub-systems of GHO" enumerates GHO stablecoin, GHO reserve of the Aave Pool, GHO FlashMinter, GSM/GSM4626, CCIP GHO bridge, GHO stewards, and GHO Remote Facilitators; sGho vault, sGho Steward, and GhoRouter are not listed). A ~$200M vault sitting outside the enumerated bounty scope is a material gap. Reassess scope after each Immunefi update

### LlamaRisk Analysis

LlamaRisk published multiple analyses supporting sGHO but flagging key risks:

- **Arbitrage risk:** If ASR significantly exceeds GHO borrow rates, users could borrow-and-deposit for risk-free profit
- **Peg vulnerability:** Large sGHO withdrawals could pressure GHO stability
- **Index rate feedback loop:** High sGHO adoption via GSMs could depress USDC supply rates
- **Regulatory concerns:** sGHO does not meet EU MiCA, Singapore, or UAE stablecoin requirements (MiCA explicitly prohibits interest on stablecoins)
- Sources: [ARFC Analysis](https://llamarisk.com/research/2025-04-11t20-52-28-000z), [Legal Analysis](https://llamarisk.com/research/2025-03-26t17-58-30-000z)

## Security Deep-Dive: Admin Powers & Rug Vectors

### sGHO Vault — Can Admin Steal Funds?

| Vector | Possible? | Details |
|--------|-----------|---------|
| **Mint sGHO shares out of thin air** | **No** (in current implementation) | No admin mint function. All minting requires depositing GHO via standard ERC-4626 `deposit()`/`mint()` |
| **Drain GHO from vault** | **No** (in current implementation) | `TOKEN_RESCUER_ROLE` explicitly **cannot** rescue GHO — `maxRescue()` returns 0 for the underlying asset (hardcoded) |
| **Upgrade implementation to steal funds** | **YES** | TransparentUpgradeableProxy — the ProxyAdmin owner can replace the implementation with arbitrary code. **This is the primary rug vector.** Gated by Aave DAO governance |
| **Freeze all user funds via pause** | **YES** | `PAUSE_GUARDIAN_ROLE` can call `pause()`, blocking ALL deposits, withdrawals, and transfers. Admin functions (`setTargetRate`, `setSupplyCap`, `emergencyTokenTransfer`) continue to work while paused |
| **Set yield rate to 0 (steal future yield)** | **YES** (future yield only) | `YIELD_MANAGER_ROLE` can set rate to 0. **Accrued yield is preserved** — `_updateYieldIndex()` is called before rate change, permanently recording all yield up to that moment. Only future accrual stops |
| **Set supply cap to 0 (block deposits)** | **YES** | `YIELD_MANAGER_ROLE` can set cap to 0. Blocks new deposits but does **not** affect existing depositors' ability to withdraw |
| **Donation attack** | **Not possible** | `totalAssets()` is computed from `totalSupply() * yieldIndex`, NOT from actual GHO balance. Donating GHO does not affect share pricing |

**sGho Roles (Verified On-Chain, December 4, 2026, block 26,556,841):**

| Role | Power | Holder (verified via `hasRole`) |
|------|-------|-----------------|
| `DEFAULT_ADMIN_ROLE` (`0x00…00`) | Grant/revoke all roles, full role management | Aave Governance Executor L1 ([`0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A)) |
| `YIELD_MANAGER_ROLE` (`0x470f…fe27`) | `setTargetRate()` (max 50% APR), `setSupplyCap()` | sGho Steward ([`0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757`](https://etherscan.io/address/0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757)) |
| `PAUSE_GUARDIAN_ROLE` (`0x3bb1…21dd`) | `pause()`, `unpause()` — freezes all token operations | Aave Protocol Guardian ([`0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30`](https://etherscan.io/address/0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30)) **and** Aave Governance Executor L1 |
| `TOKEN_RESCUER_ROLE` (`0xbf63…9c06`) | `emergencyTokenTransfer()` — can rescue any token EXCEPT GHO | Aave Governance Executor L1 ([`0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A)) |

No `RoleGranted` or `RoleRevoked` event has been emitted on sGho since the AIP-484 execution block (25,109,406).

**sGho Steward Roles (Verified On-Chain, December 4, 2026, block 26,556,841):**

| Role | Power | Holder(s) |
|------|-------|-----------|
| `DEFAULT_ADMIN_ROLE` | Grant/revoke steward sub-roles | Aave Governance Executor L1 ([`0x5300…192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A)) — Risk Council does **not** hold this |
| `FIXED_RATE_MANAGER_ROLE` (`0x9720…1e0e`) | Update `fixedRate` component of `targetRate` | Aave Governance Executor L1 **AND** GHO Risk Council Safe ([`0x8513e6F37dBc52De87b166980Fa3F50639694B60`](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60)) (2-of-3) |
| `SUPPLY_CAP_MANAGER_ROLE` (`0xd80d…6c04`) | Update `supplyCap` on sGho | Aave Governance Executor L1 **AND** GHO Risk Council Safe |
| `AMPLIFICATION_MANAGER_ROLE` (`0xf8fb…6f6a`) | Update `amplification` component | GHO Risk Council Safe (Executor L1 has DEFAULT_ADMIN and can self-grant if needed) |
| `FLOAT_RATE_MANAGER_ROLE` (`0xdfb8…50d2`) | Update `floatRate` component | GHO Risk Council Safe |

**Consequence:** the GHO Risk Council 2-of-3 Safe can change `fixedRate` (the ASR), the supply cap, and the floatRate/amplification components **without a full DAO vote**, subject only to the `MAX_RATE` cap of 50% APR enforced inside sGho's `setTargetRate`. There is no per-second/per-day rate-limit on the Steward itself — the rate-limited stewardship pattern applies to `GhoGsmSteward`, not `sGhoSteward`. The Risk Council can set `fixedRate` anywhere in `[0, 5000]` bps in a single Safe execution, and **has now used this authority once**: on September 1, 2026 it raised `fixedRate` 425 → 450 bps in a MultiSend batch that also updated GHO borrow-rate parameters through the Aave Core stewards ([tx `0x7aa9fd…001f`](https://etherscan.io/tx/0x7aa9fd1ced00357442edddc4011fb3c11886fecbe3ab90f3cfd5c1ebec63001f)). The change was small and upward, but it increased the vault's unfunded accrual obligation by ~6% with no DAO vote.

**Signer overlap with the funding Safe.** From August 23 until November 18, 2026 the Risk Council and the AFC used the same three nested Safes ([ARFC](https://governance.aave.com/t/arfc-gho-stewards-signer-update/25452)). On November 18 the council removed the Aave Labs Safe [`0x4b75…1a74`](https://etherscan.io/address/0x4b752551fC6345A7de82F76fd7a5015CA16d1a74) and the LlamaRisk Safe [`0xb291…Afef`](https://etherscan.io/address/0xb291232F480F41c75802C4a60F1D2AC03404Afef) and added [`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA) (2-of-5) and [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c) (2-of-4). TokenLogic's execution Safe is still on both. The new 2-of-5 Safe shares owner [`0x606d…3bAc`](https://etherscan.io/address/0x606dC57cd166643760E049609bfd1D8a698D3bAc) with the Aave Labs Safe that still signs the AFC. The new 2-of-4 Safe's other three owners are exactly the owners of the removed LlamaRisk Safe, which still signs the AFC at an internal **1-of-3** and is still a Protocol Guardian signer. A single LlamaRisk key can still approve the AFC's signature. A council signature from that organisation now needs 2 of 4 on [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c). The organisations that set the rate can still fund it, through different Safes.

The Risk Council **has** exercised its parallel GSM authority: on May 23, 2026 it swapped the GSM USDC fee strategy from [`0x73bf…3080`](https://etherscan.io/address/0x73bf24cd7ba43803961c80ee678a5445ec413080) to [`0x06fb…AcC1`](https://etherscan.io/address/0x06fbDE909B43f01202E3C6207De1D27cC208AcC1), raising the buy (exit) fee from 7 bps to 10 bps ([tx `0xd47810…f0d8`](https://etherscan.io/tx/0xd47810e272039dea4b03d90a1352e9e405e9fee6fdd75b3fd8f733030d83f0d8)). On September 17, 2026 it raised the GSM USDC buy fee again, to 15 bps ([`0xfDB0…23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE), [tx `0xe967a8…b0b6`](https://etherscan.io/tx/0xe967a8ea12c94ed48deffa425dfb2ec2bfa2da1d0063b8d7d29d6dfb5df7b0b6)), and moved GSM USDT back to 10 bps after a brief increase to 15 bps on September 4. TokenLogic's [September parameter update](https://governance.aave.com/t/gho-stewards-september-2026-gho-parameter-update/25644) gives the rationale: with GHO about 10 bps below USDC, the higher USDC redemption fee is meant to stop arbitrageurs from draining the module at a DAO loss. These are within-rate-limit steward actions, but they show that the exit cost is a live, multisig-adjustable parameter.

**Mitigations:** (a) the `MAX_RATE = 5000` bps constant caps the worst case; (b) Safe execution emits `RateConfigUpdated`/`SupplyCapUpdated` events that are easy to monitor; (c) DEFAULT_ADMIN (Executor L1) can revoke Risk Council roles via a DAO vote if abuse is observed.

### GSM USDC — Can Admin Steal Funds?

| Vector | Possible? | Details |
|--------|-----------|---------|
| **Seize all waEthUSDC** | **YES** (but gated) | `seize()` sends all waEthUSDC to GHO Treasury. Requires `LIQUIDATOR_ROLE`, which has **never been granted** on GSM USDC or GSM USDT (zero `RoleGranted` logs for that role over full history, re-checked through block 26,556,841). Aave Governance can grant this role and then call seize. Irreversible — permanently disables the GSM. Currently near-moot for USDC: the GSM holds ≈81,810 GHO of waEthUSDC |
| **Freeze swaps (trap funds)** | **YES** | `SWAP_FREEZER_ROLE` can call `setSwapFreeze(true)`. Both Aave Governance and the ChainlinkOracleSwapFreezer hold this role. Freezes both `buyAsset` and `sellAsset` |
| **Auto-freeze on USDC depeg** | **YES** (automatic) | OracleSwapFreezer freezes swaps if USDC price falls outside [$0.99, $1.01]. Unfreezes when price returns to [$0.995, $1.005]. In a permanent depeg, funds could be trapped indefinitely |
| **Change fee to extract value** | **YES** (rate-limited, and exercised) | `CONFIGURATOR_ROLE` can call `updateFeeStrategy()`. The GhoGsmSteward is rate-limited to **+/- 0.5%/day** using the FixedFeeStrategyFactory (max 50% per strategy). Governance can deploy any fee strategy. The Risk Council raised the buy fee 7 → 10 bps on May 23, 2026 and 10 → 15 bps on September 17, 2026 |
| **Upgrade implementation** | **YES** | TransparentUpgradeableProxy — ProxyAdmin owned by Aave Governance Executor. Can replace implementation with arbitrary code |
| **Rescue underlying tokens** | **Protected** | `TOKEN_RESCUER_ROLE` (currently unassigned) can rescue only surplus waEthUSDC above `_currentExposure` — user funds are protected in code |

**GSM USDC Roles (verified on-chain):**

| Role | Holder | Identity |
|------|--------|----------|
| `DEFAULT_ADMIN_ROLE` | [`0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A) | Aave Governance Executor L1 |
| `CONFIGURATOR_ROLE` | [`0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A), [`0xD1E856a947CdF56b4f000ee29d34F5808E0A6848`](https://etherscan.io/address/0xD1E856a947CdF56b4f000ee29d34F5808E0A6848) | Aave Governance + GhoGsmSteward |
| `SWAP_FREEZER_ROLE` | [`0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A), [`0x6e51936e0ED4256f9dA4794B536B619c88Ff0047`](https://etherscan.io/address/0x6e51936e0ED4256f9dA4794B536B619c88Ff0047) | Aave Governance + OracleSwapFreezer |
| `TOKEN_RESCUER_ROLE` | Unassigned | — |
| `LIQUIDATOR_ROLE` | Unassigned (never granted) | — |

Role holders re-checked December 4, 2026 via `hasRole`. GSM USDC: Executor L1 holds `DEFAULT_ADMIN_ROLE`, `CONFIGURATOR_ROLE`, and `SWAP_FREEZER_ROLE`; `GhoGsmSteward` holds `CONFIGURATOR_ROLE`; the USDC Oracle Swap Freezer holds `SWAP_FREEZER_ROLE`. GSM USDT matches that pattern, except `SWAP_FREEZER_ROLE` is held by the USDT freezer [`0x733A…125b`](https://etherscan.io/address/0x733AB16005c39d07FD3D9d1A350AA6768D10125b), not the USDC freezer. `TOKEN_RESCUER_ROLE` and `LIQUIDATOR_ROLE` are unassigned on both. No `RoleGranted` or `RoleRevoked` log on either GSM from block 26,181,150 through 26,556,841. `LIQUIDATOR_ROLE` has never been granted.

### GhoRouter — Can Admin Steal Funds?

Read from `GhoRouter.sol` at commit `429f25de`, which ChainSecurity records as review version 5 (October 21, 2026). [PR #50](https://github.com/aave-dao/gho-origin/pull/50) merged that line, plus later review commits, to `main` on November 27. The PR description says the only `src` change after the ChainSecurity review commit is comment-tag wording. `GhoRouter` inherits `Ownable2StepWithGuardian`, `Pausable`, and `ReentrancyGuard`; `GHO` and `sGHO` are immutable. No mainnet deployment was identified, so the owner and guardian are not yet known. The powers below are what a deployed router would have.

| Vector | Possible? | Details |
|--------|-----------|---------|
| **Add malicious GSM to allowlist** | **YES** (owner) | `allowGsm()` only checks that the address has code, that `GHO_TOKEN()` returns GHO, and that `UNDERLYING_ASSET()` is non-zero. A malicious contract passing these checks could take tokens from users who route a swap through it. `revokeGsm()` removes an entry |
| **Map a token to a malicious wrapper** | **YES** (owner) | `setTokenToStata()` only checks that the wrapper's `asset()` returns the token (and that the token is not GHO or sGHO). Paired with a malicious allowlisted GSM whose `UNDERLYING_ASSET()` is that wrapper, user deposits of the token could be wrapped into an attacker contract. An existing mapping cannot be overwritten without first calling `removeTokenToStata()` |
| **Drain user wallets** | **No** (beyond the swap amount) | The router only pulls the `exactAmountIn` the caller approves for that call. `swap()` takes `minAmountOut` and `deadline`, but the slippage checks compare amounts *returned by* the GSM or wrapper (`sellAsset`, `buyAsset`, `redeem`), not balance changes. Where the router then pays out of its own balance, a falsified return reverts because the router holds nothing. On the GHO → token path through a mapped wrapper, `redeem()` sends output straight to the user, so a malicious owner-approved wrapper could report output it never delivered and keep the user's GHO. User protection on these paths therefore depends on the owner's allowlist and mapping choices |
| **Rescue stranded tokens** | **YES** (owner) | `rescueToken()` sends any ERC-20 held by the router to any address. The draft returns unused GHO to the user, so the router should not hold balances during normal flow |
| **Pause the router** | **YES** | `pause()` can be called by the owner or the guardian; `unpause()` by the owner only. Pausing blocks `swap()` and `previewSwap()`; it does not affect funds already in sGho or the GSMs |
| **Ownership takeover** | Two-step | Ownership transfer requires the new owner to accept (`Ownable2Step`) |

**GhoRouter status (December 4, 2026): source merged and audited; no mainnet deployment identified.** The powers above are not live risk today.

| Gate from [issue #194](https://github.com/yearn/risk-score/issues/194) | Status (December 4, 2026) |
|---|---|
| `GhoRouter` proposal in [`aave-proposals-v3`](https://github.com/aave-dao/aave-proposals-v3) | **No** — a code search of the repo returned no `GhoRouter` path |
| `GHO_ROUTER` entry in [`GhoEthereum.sol`](https://github.com/bgd-labs/aave-address-book/blob/main/src/GhoEthereum.sol) | **No** — the library lists `SGHO`, `SGHO_STEWARD`, GSMs, stewards, reserve, and facilitators; no router constant |
| Router source merged **and** deployed on mainnet | **Source only.** [PR #50](https://github.com/aave-dao/gho-origin/pull/50) merged on 2026-11-27. [PR #34](https://github.com/aave-dao/gho-origin/pull/34) was closed as superseded. No mainnet address was identified |
| Aave Immunefi scope includes `GhoRouter` | **No** — "Sub-systems of GHO" does not enumerate any router |
| Published audit | **Yes** — [ChainSecurity, November 27, 2026](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf): 0 critical / 0 high / 0 medium, 2 low corrected |

[AIP 492](https://github.com/aave-dao/aave-proposals-reports/blob/master/reports/v3-492-aave-v3-MayJune-2026-Funding-Update.md) reimbursed TokenLogic 11,655 aEthLidoGHO for the GhoRouter audit. That report is now in [`gho-origin/audits`](https://github.com/aave-dao/gho-origin/tree/main/audits). Deployment still needs a payload and an on-chain address.

**Yearn's USDC → sGho strategy must therefore continue to compose USDC → waEthUSDC → GHO → sGho manually.** Even once deployed, the router would not change the economics: it wraps `GSM.sellAsset()`/`buyAsset()` calls, so the GSM exit fee (15 bps on USDC) and the GSM's exhausted underlying inventory both apply identically. When a payload deploys it, verify the owner and guardian addresses and re-read the admin surface (`allowGsm`, `setTokenToStata`, `rescueToken`, pause) against the deployed source.

## Critical Design Characteristic: Virtual/Unfunded Yield

**sGho's yield is accounting-based, not strategy-based.** This is fundamentally different from most ERC-4626 vaults:

1. The `yieldIndex` grows over time at `ratePerSecond`, making each sGho share worth more GHO. `totalAssets()` is defined as `_convertToAssets(totalSupply())` (sGho.sol:243-245) — it is a **pure function of shares × index and never reads the contract's GHO balance**
2. The actual GHO to back this growing obligation **must be transferred into the vault by the Aave DAO** (operationally, by the AFC Safe from treasury funds)
3. If the vault is not topped up, withdrawals become **first-come-first-served** — `maxWithdraw(owner) = min(super.maxWithdraw(owner), IERC20(GHO).balanceOf(sGho))` (sGho.sol:197-205). The single-owner cap is the vault's *entire* GHO balance, not a pro-rata share
4. There is **no mechanism to automatically mint GHO** to cover the yield, and no on-chain schedule, escrow, or keeper that enforces funding
5. The yield index grows independently of the actual GHO balance in the contract

### Who actually funds it, and how well

Every GHO `Transfer` into sGho from block 25,080,000 through 26,556,841 was matched, by transaction, to the vault's `Deposit` events. **4,114** deposits brought in **618,573,574.26 GHO**. **3,160** withdrawals took out **422,439,323.77 GHO**. The 4,129 inbound transfers exceed deposit assets by exactly **3,956,000 GHO**, in **fifteen** transactions, and there are no negative residuals. That remainder is the yield funding. Every one of those fifteen was executed by the **Aave Finance Committee (AFC) Safe** ([`0x22740deBa78d5a0c24C58C740e3715ec29de1bFa`](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa), `MiscEthereum.AFC_SAFE`, 2-of-3). The first seven came from the AFC's own GHO balance. Since August 11, 2026 the AFC has pulled GHO from the Aave Collector ([`0x464C…e18c`](https://etherscan.io/address/0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c)). `GHO.allowance(Collector, AFC)` is **4,043,000 GHO**. That allowance is not an sGho escrow. At block 26,198,170 (October 15) it was 7,406,000. Of the 3,363,000 spent since then, **1,372,000** reached sGho and **1,991,000** went to [`0xaa24…94e`](https://etherscan.io/address/0xaa2461f0f0a3de5feaf3273eae16def861cf594e), a 2-of-3 Safe with the same three signers as the AFC. At ~24,663 GHO/day the remaining allowance is about 164 days of accrual only if none of it is spent elsewhere:

| Date | Amount (GHO) | Token source | Tx |
|---|---|---|---|
| 2026-05-17 | 40,000 | AFC Safe | [`0x66184c…8792`](https://etherscan.io/tx/0x66184c2b22f33dc4f3fa7070f32e2647dc2a48db5ae4d5e9c6527fa5bf08b792) |
| 2026-05-26 | 100,000 | AFC Safe | [`0xbf2c34…f28a7`](https://etherscan.io/tx/0xbf2c34c0eec3aa8c12b25c11fc475e33a198e81ff5a470155fa993d8034f28a7) |
| 2026-06-04 | 150,000 | AFC Safe | [`0xf1fa6e…1863`](https://etherscan.io/tx/0xf1fa6e7e419d1c70e1b39f85f32f5b90c6689b18ae2413221409829ee6b17863) |
| 2026-06-18 | 250,000 | AFC Safe | [`0xed6919…f08c42`](https://etherscan.io/tx/0xed69196deb1f63d27362bbef0f8a9d3c61e8e570f7ac58948cbcf40147f08c42) |
| 2026-06-25 | 150,000 | AFC Safe | [`0x3333cd…73fd`](https://etherscan.io/tx/0x3333cd52c0f55fca91ade84249836424aa6d11983a578fba8052b19e12ad73fd) |
| 2026-06-29 | 150,000 | AFC Safe | [`0x3c049b…c9f5`](https://etherscan.io/tx/0x3c049b8e025fc7dd77c5e1f41c0bebee155be96c728697aa106b1f1efbcbc9f5) |
| 2026-07-31 | 500,000 | AFC Safe | [`0xe2e955…a49d`](https://etherscan.io/tx/0xe2e9556a24687bd724c5eab47346671b5d72a106aaf294966347b854a9a2a49d) |
| 2026-08-11 | 290,000 | Aave Collector (via AFC) | [`0x606984…3275`](https://etherscan.io/tx/0x606984498f2e623b55cea4bc22ae4f4ba19816de8c5b78ddc4216d4c62983275) |
| 2026-08-27 | 154,000 | Aave Collector (via AFC) | [`0xb79b3d…ec70`](https://etherscan.io/tx/0xb79b3d5cb92c760b869e1ccc83cc5ff31bbb5dc0aace941791534383efb2ec70) |
| 2026-09-08 | 330,000 | Aave Collector (via AFC) | [`0x75c05b…c7a5`](https://etherscan.io/tx/0x75c05b4763629b4d2c54d2a91e8b3a11401a0ebf7b670a1db5e0d9c66bc9c7a5) |
| 2026-09-20 | 250,000 | Aave Collector (via AFC) | [`0x499f2d…4e9d`](https://etherscan.io/tx/0x499f2dd731ee77a22325ca50210084d9283010885d0edeaa24882432a0bb4e9d) |
| 2026-09-30 | 220,000 | Aave Collector (via AFC) | [`0x3e7faa…a6ff`](https://etherscan.io/tx/0x3e7faa2077cc4aa14ddf4d5ba29826f1bcd80aa7df131495fa0714868c9ea6ff) |
| 2026-10-15 | 365,000 | Aave Collector (via AFC) | [`0xb18f9b…4cbc`](https://etherscan.io/tx/0xb18f9b40ea276ffdfc2148618b2858bc6512beda570af888e3e7ce187fae4cbc) |
| 2026-11-12 | 633,000 | Aave Collector (via AFC) | [`0x6636a6…95f2`](https://etherscan.io/tx/0x6636a6ecf6dc5b04b67b8d1986316e07cb729c6bdcc7ca8f4917136300ad95f2) |
| 2026-11-24 | 374,000 | Aave Collector (via AFC) | [`0x0e19fc…8fd3`](https://etherscan.io/tx/0x0e19fc343c957ff8c35f3a87a7cedf1cb19ddb7c07e3d21a7b4e96d0ce8a8fd3) |
| **Total** | **3,956,000** | | |

No top-up has been executed by the Governance Executor L1 or any party other than the AFC Safe. `balanceOf(sGho) − 3,956,000` equals the deposit-minus-withdrawal net (**196,134,250.49087245 GHO**) exactly, and `totalAssets() −` that net equals accrued yield.

### Current funding position (December 4, 2026, block 26,556,841)

| Quantity | Value | Derivation |
|---|---|---|
| `totalAssets()` (obligation) | 200,045,869.45 | `cast call SGHO totalAssets()` |
| `GHO.balanceOf(sGho)` (actual) | 200,090,250.49 | `cast call GHO balanceOf(SGHO)` |
| Net principal | 196,134,250.49087245 | Σ `Deposit` assets − Σ `Withdraw` assets, and also `balance − 3,956,000` |
| Yield obligation accrued since launch | 3,911,618.96 | `totalAssets` − net principal |
| Yield funded | 3,956,000.00 | fifteen transfers above |
| **Funding buffer** | **+44,381.04** (+0.022%, ~1.8 days) | `balance − totalAssets`; daily accrual `totalAssets × 4.50% / 365` ≈ **24,663 GHO/day** |

`targetRate()` is 450. The last top-up was 10 days before the snapshot.

**Sampled buffer around the later top-ups** (`balanceOf − totalAssets` in the block of each transfer):

| Moment | Block | Buffer (GHO) | Days of accrual |
|---|---|---|---|
| October 15, immediately before the 365,000 top-up | 26,200,060 | −19,440 | −0.7 |
| October 15, after that top-up | 26,200,061 | +345,556 | +12.2 |
| November 1, 12:44 UTC | 26,320,000 | −127,249 | −5.1 |
| November 12, immediately before the 633,000 top-up | 26,399,427 | **−425,240** | **−16.0** |
| November 12, after that top-up | 26,399,428 | +207,757 | +7.8 |
| November 24, immediately before the 374,000 top-up | 26,487,853 | −94,212 | −3.9 |
| November 24, after that top-up | 26,487,854 | +279,784 | +11.6 |
| December 4 snapshot | 26,556,841 | +44,381 | +1.8 |

Deposits and withdrawals move `balanceOf` and `totalAssets` together, so they do not repair a deficit. The full transfer log has no funding inflow other than the fifteen above, so between those transfers the buffer only falls as the index accrues. The block before each top-up is the low of that gap, to within one block. The October 15 top-up bought about 12 days of accrual. The next top-up was 28 days later. By November 12 the deficit was 425,240 GHO, 0.20% of `totalAssets` (215.96M) and larger in GHO terms than the ~269,000 peak before July 31. The November 24 top-up closed a smaller −94,212 GHO gap.

**December 4 withdrawal coverage.** At the snapshot the balance exceeded claims by 44,381 GHO, so every holder can redeem in full at this snapshot. While a buffer is negative, `maxWithdraw` still lets early redeemers take their full indexed claim, and the shortfall lands on whoever exits last. A 425,240 GHO hole is still under one large top-up, and the AFC closed it in the same block it was measured. It was large enough that a late redeemer in that window could have lost principal.

**The mechanism that makes a deficit dangerous is unchanged.** Because `maxWithdraw` lets a single owner extract up to the *full* GHO balance (capped only by the vault total, not by a fair-share-of-shortfall), **early redeemers take their full virtual entitlement out of the shared GHO pool, and the residual is borne entirely by whoever is last**. The buffer was negative in July, around September 6–8, on the morning of October 15, through early November (measured −425,240 GHO on November 12), and again just before the November 24 top-up. Any of those shortfalls could reach a late redeemer's principal. Historical funding is not a protected cushion.

Illustrative worst case: 100 users each deposit 1 GHO at index 1.0. `yieldIndex` grows to 1.1 (10% virtual accrual) with no top-up — vault holds 100 GHO against 110 GHO of claims. If users 1–90 redeem first they each take 1.1 GHO (99 GHO drained). Users 91–100 then share the remaining 1 GHO — 0.1 GHO each, a **90% principal loss**.

**Implications for Yearn:**
- The funding is discretionary, manual, unscheduled, and executed by a **2-of-3 multisig**. There is no contract-enforced obligation, no escrow, and no rate limit on how long it can lapse. The Collector allowance improves the source of funds, but a top-up still needs an AFC transaction
- The AFC and the Risk Council are no longer the same three Safes, but TokenLogic's Safe is on both, and the new council Safes are controlled by owners of the Aave Labs and LlamaRisk Safes that still sign the AFC. A rate increase and the decision to fund it can still be made by the same organisations. No rule links the two actions
- The buffer is deliberately thin. Top-ups roughly cover accrual to date, so a gap of a few weeks reopens a deficit. The October 15 to November 12 gap was 28 days and the deficit reached 425,240 GHO
- The right monitoring metric is the **signed buffer and its slope**: track `(balance − totalAssets) / totalAssets` and days since the last top-up. At the snapshot: +0.022% and 10 days, with about 1.8 days of surplus left
- A negative buffer is a principal-risk signal for a late redeemer. Monitor its size and slope to determine urgency
- A Yearn strategy holding a large share of sGho would be structurally *late* in any exit race, since unwinding a vault position is slower than an individual EOA redemption

## Historical Track Record

On-chain numbers below are from block 26,556,841 (2026-12-04 12:38 UTC) unless a different block is named.

- **sGho vault:** **Live since May 16, 2026 (AIP 484 execution) — 202 days of production history, no security incidents.** `totalAssets() = 200,045,869 GHO` (~$199.7M at a GHO price of $0.9980), `totalSupply() = 195,275,126` shares. `convertToAssets(1e18) = 1.024431e18` → 2.44% accrued since launch. The ASR was 4.25% until September 1, 2026 and 4.50% since. The contract was deployed on May 5, 2026 and became operational when AIP 484 wired up the roles and supply cap on May 16. From the first `Deposit` (block 25,109,427, 2026-05-16 18:08 UTC) through block 26,556,822 the vault processed **4,114 deposits** (618,573,574.26 GHO from 1,483 addresses) and **3,160 withdrawals** (422,439,323.77 GHO)
- **sGho funding:** 3,956,000 GHO of yield backing across fifteen AFC-executed transactions (May 17 – November 24, 2026). Deficits include mid-July to July 31 (peak ~269,000 GHO), September 6–8 (peak ~32,600 GHO), the morning of October 15 (−19,440 GHO immediately before that day's 365,000 top-up), November 12 (−425,240 GHO immediately before the 633,000 top-up), and November 24 (−94,212 GHO immediately before the 374,000 top-up). The December 4 snapshot is a 44,381 GHO surplus
- **GHO stablecoin:** Launched July 2023 — **~3.4 years** in production
- **GHO mainnet supply:** 699.0M GHO (on-chain `totalSupply()`), up from 649.0M on July 27 and 584.0M in May
- **GHO market price:** $0.9980 ([DeFiLlama](https://coins.llama.fi/prices/current/ethereum:0x40D16FC0246aD3160Ccc09B8D0D3A2cD28aE6C2f), December 4, 2026, 12:22 UTC); 30-day daily range $0.9977–$0.9994 through December 3. TokenLogic attributes the persistent discount mainly to Horizon looping activity ([September parameter update](https://governance.aave.com/t/gho-stewards-september-2026-gho-parameter-update/25644)). The Horizon GHO base rate is still 3.25% (`getInterestRateDataBps(GHO) = (9900, 325, 0, 0)` on [`0x8759…b521`](https://etherscan.io/address/0x87593272C06f4FC49EC2942eBda0972d2F1Ab521); raised from 3.00% on September 16, [tx](https://etherscan.io/tx/0x66ed50895fadfff18313f6a61caa4f6e02738fa86fbf97251b8fa442719a9dc8))
- **GSM USDC:** `getAvailableLiquidity() = 68,395` waEthUSDC shares (≈81,810 GHO) against a **10M-share** exposure cap (≈11.96M GHO); `getAvailableUnderlyingExposure()` ≈ 9.93M shares (≈11.88M GHO); `getUsed() ≈ 81,808` GHO of a **15M** facilitator limit; not frozen, not seized. Inventory fell from 111.25M waEthUSDC shares on May 19 to ~27 by June 12 and was still ~0.03 shares on October 13. The December 2 cap cut (175M → 10M shares, and the GHO bucket 210M → 15M) did not refill it. About 81,810 GHO of exit inventory is ~0.04% of sGho claims
- **GSM USDT:** `getAvailableLiquidity() = 20.75M` waEthUSDT shares, worth **≈24.59M USDT / GHO**, against a **50M-share** exposure cap (≈59.25M GHO); `getUsed() = 24.59M` GHO of a 100M limit; not frozen. Value was ≈50.81M GHO on July 27, ≈18.94M on September 27, and ≈34.60M on October 13. The cap was 85M shares in October, 25M on October 30, and 50M from November 4. It remains the only GSM route with meaningful exit depth. Buy and sell fees are both 10 bps
- **GHO Reserve (GSM facilitator):** GHO balance = **285.32M**. The pre-minted pool available to GSMs is ample; the GSM constraint is underlying-asset inventory and the exposure caps, not the reserve balance
- **Legacy stkGHO:** Holds **11.25M stkGHO**, down from 30.51M on October 13, 42.03M on July 27, and 216.75M in May. Still on the legacy staking implementation (no proxy upgrade; sGho was launched as a separate ERC-4626 contract)
- **Aave V3 USDC market:** aEthUSDC holds 484.65M USDC of underlying liquidity (`USDC.balanceOf(aEthUSDC)`, aEthUSDC [`0x98C2…6F5c`](https://etherscan.io/address/0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c); 139.93M on October 13). The final `waEthUSDC → USDC` unwrap leg is unconstrained at current position sizes (`waEthUSDC.convertToAssets(1e6) = 1.196141` USDC)
- **Aave protocol:** One of the largest DeFi protocols, ~$13.74B Aave V3 TVL ([DeFiLlama](https://defillama.com/protocol/aave-v3), December 4, 2026; about $13.74B–$15.82B over the prior 30 days), live since January 2020 (~6.9 years)
- **Security incidents (GHO):** No known exploits on GHO token, GSM, sGho, or stkGHO
- **Security incidents (Aave):** Aave V3 has not been exploited. Historical V1/V2 incidents exist but are not relevant to the V3 architecture

## Funds Management

### Strategy Pipeline: USDC → sGHO

**Step 1: USDC → waEthUSDC**

USDC is deposited into the Aave V3 USDC market and wrapped as waEthUSDC ([`0xD4fa2D31b7968E448877f69A96DE69f5de8cD23E`](https://etherscan.io/address/0xD4fa2D31b7968E448877f69A96DE69f5de8cD23E)), a staticAToken (ERC-4626) that represents an Aave V3 USDC supply position.

**Step 2: waEthUSDC → GHO (via GSM USDC)**

waEthUSDC is sold to the GSM USDC ([`0x3A3868898305f04beC7FEa77BecFf04C13444112`](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112)) at a fixed 1 USDC = 1 GHO price with no oracle. The price strategy converts each waEthUSDC share to its USDC value first, so the GHO received equals the USDC value of the shares, not the share count. The GSM draws GHO from the GHO Reserve ([`0x54C58157DeF387A880AE62332D1445f03adbE7E9`](https://etherscan.io/address/0x54C58157DeF387A880AE62332D1445f03adbE7E9)) and transfers it to the caller. Sell fee: 0 bps. Deposit-direction headroom is the remaining exposure under the **10M-share cap (≈11.88M GHO)** and the **15M GHO** facilitator limit. The cap was 175M shares (≈208M GHO) until December 2.

**Step 3: GHO → sGHO (deposit)**

GHO is deposited into the sGHO ERC-4626 vault. Shares are issued based on the current `yieldIndex`. No fee.

**Withdrawal pipeline:** Reverse path (sGHO → GHO → waEthUSDC → USDC), GSM buy fee 15 bps. **Step 2 of this path is blocked above ≈81,810 GHO**: GSM USDC holds 68,395 waEthUSDC shares, so `buyAsset()` reverts with `INSUFFICIENT_AVAILABLE_EXOGENOUS_ASSET_LIQUIDITY` (Gsm.sol `_buyAsset`) for any larger size. See *Liquidity Risk* for the working alternatives.

> **Shared-pool caveat.** The GSM's underlying inventory (`_currentExposure`) is a single shared pool. Depositing via `sellAsset` raises it and creates exit capacity, but grants the depositor **no reserved claim** — any other participant can consume that capacity with `buyAsset`. A strategy that sizes its exit on the capacity its own deposit created is exposed to exactly the drain that emptied the GSM between May 19 and June 12, 2026.

### Accessibility

- **Deposits:** Permissionless — anyone can deposit GHO and receive sGHO shares (ERC-4626). Subject to supply cap (400M GHO; 200.05M used, 199.95M headroom)
- **Withdrawals:** Permissionless, atomic, no cooldown. Capped by actual GHO balance in vault (see Virtual Yield section above) — 200.09M GHO available today
- **GSM:** Permissionless — `sellAsset` and `buyAsset` available to anyone. GSM USDC is subject to a 10M-share exposure cap (≈11.96M GHO) and, on the `buyAsset` side, to 68,395 shares of inventory. GSM USDT `sellAsset` charged 10 bps at the December 4 snapshot. Either GSM can be frozen by its oracle freezer or by governance
- **Fees:** 0% on sGHO deposit/withdrawal. 0 bps GSM USDC sell fee (waEthUSDC → GHO). 15 bps GSM USDC buy fee (GHO → waEthUSDC). GSM USDT is 10 bps on both buy and sell

### Collateralization

- **sGHO:** GHO deposited remains in the contract — **no rehypothecation**. On December 4 `balanceOf(sGho) = 200.09M` exceeds `totalAssets() = 200.05M` by 44,381 GHO and exceeds net principal of 196.13M. Yield backing still depends on discretionary AFC Safe transfers. The surplus is about 1.8 days of accrual. Measured deficits since October include −425,240 GHO on November 12 and −94,212 GHO on November 24, in addition to July and September. During a deficit, withdrawals do not preserve principal for late users
- **GSM USDC:** Holds waEthUSDC (wrapped Aave USDC supply position). Each waEthUSDC is redeemable for USDC from Aave V3 (subject to Aave V3 liquidity, currently 484.65M USDC). Present waEthUSDC inventory: **68,395 shares (≈81,810 GHO)**
- **GSM USDT:** 20.75M waEthUSDT shares (≈24.59M USDT) — the deepest currently available GSM redemption route for GHO
- **No leverage** in the pipeline
- **GHO itself:** Backed by over-collateralized Aave V3 loans and GSM stablecoin reserves; 699.0M mainnet supply

### Provability

- **sGHO exchange rate:** On-chain via ERC-4626 `convertToAssets()`/`convertToShares()`. Computed from `yieldIndex`, fully deterministic
- **sGHO actual backing:** `IERC20(GHO).balanceOf(sGHO)` shows actual GHO in vault. Compare to `totalAssets()` to detect any shortfall — this comparison is the only way to see the gap, since `totalAssets()` never reads the balance
- **Yield funding history:** fully reconstructible on-chain by differencing GHO `Transfer` logs into sGho against the vault's `Deposit` events (the residual is yield funding). No protocol-side accounting surfaces it
- **GSM exposure:** `getAvailableLiquidity()`, `getAvailableUnderlyingExposure()`, `getUsed()`, and `getLimit()` readable on-chain
- **GSM fees:** `getBuyFee()` / `getSellFee()` readable on-chain from the strategy returned by `getFeeStrategy()` (not from the Address Book, which is stale for this GSM)
- **GHO Reserve balance:** On-chain verifiable at [`0x54C58157DeF387A880AE62332D1445f03adbE7E9`](https://etherscan.io/address/0x54C58157DeF387A880AE62332D1445f03adbE7E9)

## Liquidity Risk

**December 14 published evidence.** [TokenLogic's Ethereum GSM dashboard](https://aave.tokenlogic.xyz/gho) showed both modules operational:

| Module | Wrapped shares held | Exposure cap (shares) | GHO used / limit | Fee to sell GHO |
|---|---:|---:|---:|---:|
| USDC | 9.38M waEthUSDC | 20M | 11.23M / 30M | 15 bps |
| USDT | 37.82M waEthUSDT | 65M | 44.83M / 100M | 10 bps |

The inventory is shared. The direct stablecoin exit is bounded by the wrapped shares the module can sell, the amount the wrapper can redeem into liquid underlying, and the applicable fee and freeze state. Exposure-cap headroom is room for new backing deposits. The dashboard does not give an executable end-to-end quote. The two GSMs settle into different stablecoins.

The December 4 funding buffer and route quotes are historical inputs to the 2.58 score. **TODO:** At one Ethereum block, recompute `GHO.balanceOf(sGho) - totalAssets()`, identify subsequent funding transfers, verify both GSMs' inventory and wrapper liquidity, and quote the full sGHO-to-USDC exit at strategy size before refreshing the liquidity score. The published router source and audit are tracked in [issue #194](https://github.com/yearn/risk-score/issues/194) pending deployment confirmation.

**Leg 1 — sGho → GHO: atomic and, at this snapshot, fully backed.** ERC-4626 `withdraw()`/`redeem()` has no cooldown or queue. On December 4 the vault holds 200.09M GHO against 200.05M of claims, a 44,381 GHO surplus. When the funding buffer is negative, as it was by 425,240 GHO on November 12, early redeemers can still exit in full and the deficit falls on the last claims, including those holders' principal.

**Leg 2 — GHO → stablecoin: impaired, with no direct USDC route.** This is where the exit constraint sits:

| Route | Observed liquidity (December 4, 2026) | Cost | Notes |
|---|---|---|---|
| **GSM USDC** `buyAsset` | **68,395 waEthUSDC shares (≈81,810 GHO)** | 15 bps | Not a strategy-sized exit (~0.04% of claims). Reverts above inventory. Not frozen, not seized. Exposure cap is now 10M shares (≈11.96M GHO), cut from 175M on December 2 |
| **GSM USDT** `buyAsset` | **20.75M waEthUSDT shares ≈ 24.59M USDT / GHO** (50M-share cap ≈ 59.25M GHO) | 10 bps buy; 10 bps also on `sellAsset` | The deepest deterministic route. Value ≈50.81M GHO on July 27, ≈34.60M on October 13, ≈24.59M now. Exits to **USDT**, not USDC — a USDC-denominated strategy pays an additional USDT→USDC conversion |
| DEX routes (Fluid, Uniswap, Curve, and others) | See the KyberSwap size table below | swap fee + slippage | Pool TVL is not executable USDC capacity. December 4 quotes are the depth evidence |

**Executable GHO → USDC depth (aggregator quotes, December 4, 2026).** [KyberSwap aggregator](https://docs.kyberswap.com/developer-guide/aggregator-api/aggregator-api-specification/evm-swaps) route quotes for GHO → USDC on Ethereum, taken the same day as the snapshot block and not pinned to it. These are point-in-time routing estimates, not executed trades:

| Size (GHO) | USDC out | Shortfall vs 1:1 |
|---|---|---|
| 1M | 998,306 | 0.17% |
| 5M | 4,988,460 | 0.23% |
| 10M | 9,976,202 | 0.24% |
| 20M | 19,945,968 | 0.27% |
| 25M | 24,923,118 | 0.31% |
| 30M | 26,576,100 | **11.41%** |
| 40M | 26,425,817 | **33.94%** |

About **25M GHO (~12.5% of sGho claims)** exits to USDC at under 0.31%, and the cost jumps past 10% by 30M, in line with GSM USDT inventory of ≈24.59M GHO. On October 13 the same cliff was between 30M and 40M, when GSM USDT held ≈34.60M GHO. Executable depth is still bounded mainly by that shared pool.

**How the GSMs empty and refill.** `sellAsset` (stablecoin → GHO) raises `_currentExposure`; `buyAsset` (GHO → stablecoin) lowers it. Between mid-May and mid-June, GHO holders redeemed roughly 111M waEthUSDC shares out of GSM USDC, and TokenLogic reports GSM USDT falling from 40.8M to 18.6M (USD value) in the 30 days before September 15. An arbitrage refill needs GHO at or above $1 net of fees; GHO has traded at $0.9977–$0.9994 over the 30 days through December 3. GSM USDT inventory rose from ≈18.94M GHO on September 27 to ≈34.60M on October 13 while GHO stayed below $1, then fell to ≈24.59M by December 4. The sellers and their motives are not identified here. GSM USDC inventory is ≈81,810 GHO, up from ~0.03 shares on October 13 and still negligible against sGho claims. The Risk Council raised the GSM USDC redemption fee to 15 bps in September ([rationale](https://governance.aave.com/t/gho-stewards-september-2026-gho-parameter-update/25644)), added a 10 bps GSM USDT sell fee on October 28, and on December 2 cut the USDC exposure cap and facilitator bucket. It also raised the Horizon GHO base rate from 3.00% to 3.25% on September 16, 2026 ([tx](https://etherscan.io/tx/0x66ed50895fadfff18313f6a61caa4f6e02738fa86fbf97251b8fa442719a9dc8)); that rate is unchanged.

**Other liquidity factors:**

- **GSM freeze risk:** Oracle auto-freezes if USDC depegs outside [$0.99, $1.01]. Manual freeze possible by governance. During freeze, no `buyAsset` or `sellAsset`. Currently `getIsFrozen() = false` on both GSMs — the exit blockage is inventory exhaustion, not a freeze
- **GSM buy fee:** 15 bps on GSM USDC and 10 bps on GSM USDT. At the 4.50% ASR, breakeven against simply holding USDC requires holding sGho for ≥ **~12.2 days** via GSM USDC (~8.1 days via GSM USDT, before the USDT→USDC conversion). Entering through GSM USDT now also costs 10 bps
- **Aave V3 USDC market:** the final `waEthUSDC → USDC` unwrap is unconstrained at current sizes (484.65M USDC of underlying liquidity, up from 139.93M on October 13), though Aave V3 USDC has previously pinned near 100% utilization
- **Deposit limit:** 400M GHO supply cap on sGho (199.95M headroom). GSM USDC deposit headroom is ≈11.88M GHO under the 10M-share cap, and the facilitator bucket is 15M GHO with ≈81,808 used
- **Largest risk:** the strategy's documented USDC exit has been without strategy-sized inventory since mid-June. Executable USDC depth of ~25M GHO depends mostly on GSM USDT inventory of ≈24.59M GHO. A Yearn USDC strategy larger than ~25M must accept a large price impact, a USDT hop, or a wait for GSM capacity

## Centralization & Control Risks

### Governance

sGHO and the GSM are governed through the **Aave DAO governance framework** — one of the most established on-chain governance systems in DeFi.

**Governance hierarchy:**

| Level | Entity | Power |
|-------|--------|-------|
| **Aave DAO** | On-chain governance (AAVE token voting) | Full control: upgrades, role changes, parameter changes, emergency actions |
| **Executor Level 1** ([`0x5300...`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A)) | Timelock executor | Executes passed proposals. DEFAULT_ADMIN on GSM and sGho |
| **GHO Risk Council** ([`0x8513...`](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60)) | **2-of-3** Safe. Signers since November 18, 2026: [`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA) (2-of-5), [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c) (2-of-4), and TokenLogic (2-of-5). Was 3-of-4 until August 23, then the AFC's three Safes until November 18. No timelock on its steward actions | Parameter changes via steward contracts — rate-limited on GSMs, **not** rate-limited on sGhoSteward. Raised the ASR 4.25% → 4.50% on September 1. Executed the October–December GSM fee and cap changes |
| **Aave Finance Committee (AFC)** ([`0x2274...`](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa)) | **2-of-3** Safe. Signers unchanged since October 13: TokenLogic, Aave Labs [`0x4b75…1a74`](https://etherscan.io/address/0x4b752551fC6345A7de82F76fd7a5015CA16d1a74), and LlamaRisk [`0xb291…Afef`](https://etherscan.io/address/0xb291232F480F41c75802C4a60F1D2AC03404Afef) (internal 1-of-3). Not the council's current signer set | Executes every sGho yield top-up, since August 2026 from Collector GHO via a shared allowance. Discretionary, unscheduled, not enforced by any contract |
| **Protocol Guardian** ([`0x2CFe...`](https://etherscan.io/address/0x2CFe3ec4d5a6811f4B8067F0DE7e47DfA938Aa30)) | 4-of-7 emergency multisig (owner set unchanged since July 27, 2026, and unchanged versus block 26,181,150; includes the LlamaRisk nested Safe) | Pause capability |
| **Oracle swap freezers** | Automated (Chainlink). USDC: [`0x6e51…0047`](https://etherscan.io/address/0x6e51936e0ED4256f9dA4794B536B619c88Ff0047). USDT: [`0x733A…125b`](https://etherscan.io/address/0x733AB16005c39d07FD3D9d1A350AA6768D10125b) | Auto-freeze the matching GSM on a depeg |

**Rate-limiting on GHO Stewards:** The GhoGsmSteward contract limits CONFIGURATOR actions:
- Fee changes: max +/- 0.5% per update, 1-day minimum delay between updates
- Exposure cap changes: max +/- 100% of current value, 1-day delay
- Uses FixedFeeStrategyFactory (capped at <50% per fee)

**sGHO Steward (sGhoSteward):** Decomposes `YIELD_MANAGER_ROLE` into sub-roles:
- `AMPLIFICATION_MANAGER_ROLE`
- `FLOAT_RATE_MANAGER_ROLE`
- `FIXED_RATE_MANAGER_ROLE`
- `SUPPLY_CAP_MANAGER_ROLE`

### Critical Permission Paths and Weakest Link

Material loss here means loss of GHO that sGho depositors can claim, or of the stablecoin inventory a depositor needs in order to exit GHO at the GSM's fixed price. Pause-only roles are listed under Monitoring. They are not on this list.

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Set sGho `fixedRate` up to 5,000 bps via `sGhoSteward` | GHO Risk Council [`0x8513…4B60`](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60), 2-of-3, holding `FIXED_RATE_MANAGER_ROLE`. Nested signers are 2-of-5, 2-of-4, and TokenLogic 2-of-5. Executor L1 can also call it, or revoke the role | `MAX_RATE` = 50% inside `setTargetRate`. No per-day limit and no timelock on the council path. Revoking the role takes an Aave vote: 1-day cooldown, 3-day vote, 1-day Executor L1 delay (`getVotingConfig(1)` and `getExecutorSettingsByAccessControl(1)` at the snapshot) | The vault's GHO, 200.09M. A move to 50% accrues about **274,035 GHO/day**. The 44,381 GHO surplus covers ~0.16 days at that rate. After that, `maxWithdraw` lets early redeemers take full indexed claims and the unfunded accrual is principal loss for whoever is last. The council cannot transfer the GHO itself |
| Decline or delay the GHO top-up | AFC [`0x2274…1bFa`](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa), 2-of-3, including LlamaRisk at an internal 1-of-3. Same organisations as the council, different Safes since November 18. TokenLogic's Safe sits on both | No schedule, escrow, or keeper. Collector allowance is 4,043,000 GHO and is also spendable elsewhere (1,991,000 GHO went to [`0xaa24…94e`](https://etherscan.io/address/0xaa2461f0f0a3de5feaf3273eae16def861cf594e) since October 15) | Same vault GHO. Accrual at the live 4.50% rate is ~24,663 GHO/day. The November 12 reading was a 425,240 GHO hole after a 28-day gap |
| Replace sGho or GSM implementation | Executor L1 via the sGho ProxyAdmin [`0xc157…8adb`](https://etherscan.io/address/0xc15700631020eba02317964550365b95a9a28adb) and the GSM ProxyAdmin [`0x51bb…cc21`](https://etherscan.io/address/0x51bbc06d0032f8fea31f4f7a39e369c5e282cc21). Both `owner()` values are Executor L1. Implementation slots unchanged at the snapshot | Aave governance, ≥5 days end to end, as above. No faster admin on these proxies | Entire sGho GHO balance, plus GSM inventory (≈81,810 GHO of waEthUSDC and ≈24.59M GHO of waEthUSDT) |
| `GSM.seize()` after `LIQUIDATOR_ROLE` is granted | Role is unassigned and has never been granted. Granting it is an Executor L1 `DEFAULT_ADMIN` action | The grant itself waits on the governance delay above. `seize()` is then immediate and irreversible | GSM underlying only. sGho's own GHO is not in the GSM |
| `GSM.updateFeeStrategy()` / exposure cap | Risk Council through `GhoGsmSteward` (`CONFIGURATOR_ROLE`), plus Executor L1 directly | Steward: ±0.5% fee per update and ±100% of the current cap, 1-day spacing, factory fee strategies capped at 50%. The council used this path on October 28 (USDT sell fee), October 30 and November 4 (USDT cap), and December 2 (USDC cap and bucket) | Exit cost and future GSM capacity, not the sGho balance directly. USDC deposit headroom is now ≈11.88M GHO |
| `sGho.emergencyTokenTransfer()` | Executor L1, `TOKEN_RESCUER_ROLE` | `maxRescue()` returns 0 for GHO | Non-GHO tokens only |

**Weakest credible path to material loss:** the Risk Council 2-of-3 sets `fixedRate` to 5,000 bps in one Safe execution, and the AFC does not match it with GHO. There is no timelock and no per-day cap on `sGhoSteward`. The loss is not an immediate transfer. It is unfunded index growth that `maxWithdraw` assigns to the last redeemers, at about 274,035 GHO per day once the current 1.8-day surplus is gone, until governance revokes the role (≥5 days) or the AFC tops up. The nested Safes are all at least 2-of-N, so this is not an EOA and not a 1-of-1 path. It is still the lowest-threshold path that can turn depositor GHO into a shortfall.

The path that can take the whole balance is an Executor L1 upgrade of sGho. That can move all 200.09M GHO, and only after the same ≥5-day vote. `TOKEN_RESCUER_ROLE` cannot take GHO. `LIQUIDATOR_ROLE` cannot be used until governance grants it. The Protocol Guardian can pause exits; that blocks withdrawals and is not itself a loss of the deposited GHO.

The inventory is complete for sGho, sGhoSteward, both GSMs, and the Safes on this page at block 26,556,841: `hasRole` against the known holders, no `RoleGranted`/`RoleRevoked` since block 26,181,150, and `LIQUIDATOR_ROLE` never granted. sGho is not `AccessControlEnumerable` (`getRoleMemberCount` reverts), so a holder that never emitted `RoleGranted` would be missed. None appeared in the log scan.

### Upgradeability

| Contract | Upgradeable | Upgrade Authority |
|----------|-------------|-------------------|
| sGho Vault | **YES** (TransparentUpgradeableProxy) | Aave Governance Executor L1 (via ProxyAdmin [`0xc15700631020eba02317964550365b95a9a28adb`](https://etherscan.io/address/0xc15700631020eba02317964550365b95a9a28adb), `owner()` = [`0x5300…192A`](https://etherscan.io/address/0x5300A1a15135EA4dc7aD5a167152C01EFc9b192A)). Implementation slot unchanged at [`0xff229a…7c04`](https://etherscan.io/address/0xff229a0bbb614a284de8ae0e41e5974878fd7c04) |
| GSM USDC | **YES** (TransparentUpgradeableProxy) | Aave Governance Executor L1 (via ProxyAdmin [`0x51bbc06d0032f8fea31f4f7a39e369c5e282cc21`](https://etherscan.io/address/0x51bbc06d0032f8fea31f4f7a39e369c5e282cc21)). Implementation slot unchanged at [`0x320be9…7e8e`](https://etherscan.io/address/0x320be97b4d10b6d20a05cae53a479fa2a0187e8e) |
| GHO Token | **No** — Ethereum `GhoToken` is not a proxy (Etherscan proxy flag 0, empty EIP-1967 slot). The Certora "Upgradeable GHO" audit covers the upgradeable deployment used on other chains | Aave Governance controls facilitators and bucket capacities (mint authority), not the code |
| GhoRouter | N/A — not deployed | (Draft is non-upgradeable; `Ownable2StepWithGuardian` owner manages the GSM allowlist and token-to-wrapper mappings) |
| GHO Reserve | **YES** (TransparentUpgradeableProxy) | Aave Governance |

**All upgradeable contracts can have their implementation replaced by governance, which is the most powerful rug vector.** This is standard for Aave-governed contracts and relies on the trust assumption that Aave DAO governance (on-chain AAVE token voting with timelock) will not pass a malicious proposal.

### Programmability

| Factor | Assessment |
|--------|-----------|
| sGHO exchange rate | On-chain, algorithmic (yieldIndex-based), no admin input |
| sGHO yield rate | Set by YIELD_MANAGER_ROLE, max 50% APR (constant), updates index before changing. Currently 4.50% |
| GSM price | Fixed 1 stablecoin = 1 GHO, applied after converting wrapped shares to stablecoins (immutable FixedPriceStrategy4626). No price oracle; the share conversion reads the Aave static-aToken's own exchange rate |
| GSM fees | Set by CONFIGURATOR_ROLE, rate-limited via steward (GSM USDC buy fee 7 → 10 → 15 bps; GSM USDT sell fee 0 → 10 bps on October 28) |
| GSM freeze | Automatic (oracle-based) or manual (SWAP_FREEZER_ROLE) |
| Vault operations | Permissionless ERC-4626 deposit/withdraw |

### External Dependencies

| Dependency | Criticality | Notes |
|-----------|-------------|-------|
| **Aave DAO Governance** | Critical | Controls upgrades of sGHO, GSM, and GHO Reserve, GHO facilitator (mint) roles, and emergency actions |
| **GHO Token** | Critical | The underlying asset. Not upgradeable on Ethereum, but governance can add facilitators and change their mint buckets |
| **AFC Safe (2-of-3)** | Critical | **Only party that has ever topped up the vault.** No contract enforces it. Gaps include 32 days ending July 31 and 28 days from October 15 to November 12, when the deficit reached 425,240 GHO. The council no longer uses this Safe's signers, but the same organisations control both |
| **GSM USDC** | Critical | USDC↔GHO conversion path. Upgradeable, freezeable, and still not a usable exit (≈81,810 GHO). Exposure cap cut to 10M shares (≈11.96M GHO) on December 2 |
| **GSM USDT** | High | Deepest working GHO exit (≈24.59M GHO, down from ≈34.60M on October 13 and ≈50.81M in July). Exits to USDT. Cap is 50M shares |
| **GHO Reserve** | Critical | Pre-minted GHO pool for GSM operations. 285.32M GHO held — ample |
| **Aave V3 USDC Market** | Critical | waEthUSDC (underlying for GSM) is an Aave V3 supply position; 484.65M USDC of underlying liquidity |
| **GHO DEX liquidity** | High | With the GSM USDC route short of strategy size, direct GHO→USDC output is size-dependent. December 4 KyberSwap quotes: ~25M GHO at ≤0.31%, ~30M at 11.4% |
| **Chainlink Oracle** | Medium | Powers auto-freeze via separate USDC and USDT OracleSwapFreezer contracts. Oracle failure could cause incorrect freeze/unfreeze |
| **Aave Collector / DAO revenue** | Medium | Source of the GHO that the AFC pulls into sGho (4.043M GHO allowance remaining, shared with other AFC spends). If revenue declines, or the allowance is spent elsewhere, yield backing can run short |

## Operational Risk

- **Team:** Aave DAO — one of the most established DeFi protocols. Created by Aave Companies (formerly ETHLend), founded by Stani Kulechov in 2017. Publicly known team
- **Governance:** Fully on-chain Aave DAO governance with AAVE token voting. Established governance framework with multiple safety layers (guardian, stewards, timelocks)
- **Documentation:** Comprehensive Aave and GHO documentation. Source code verified on Etherscan (sGho implementation [`0xff229a…7c04`](https://etherscan.io/address/0xff229a0bbb614a284de8ae0e41e5974878fd7c04) and GSM) and on GitHub
- **Legal:** GHO is a decentralized stablecoin governed by the Aave DAO. LlamaRisk flagged regulatory concerns under MiCA (EU prohibits interest on stablecoins) — potential legal risk for sGHO in regulated jurisdictions
- **Incident response:** Aave has a Protocol Guardian for emergency pauses. $1M Immunefi bug bounty (sGho not enumerated). Multiple steward contracts with rate-limited powers for rapid parameter adjustments without full governance votes
- **Yield-funding process:** This is still the weakest operational link. Top-ups are Safe transactions with no published cadence, no on-chain commitment, and no public dashboard reporting the funding gap. After a 32-day gap ending July 31, the AFC mostly funded every 11–16 days, then waited 28 days after October 15. That gap produced a 425,240 GHO deficit. The November 24 top-up closed a 94,212 GHO deficit. The snapshot surplus is 1.8 days
- **GSM operations:** GSM USDC has not had a strategy-sized USDC exit since mid-June. The published September response raised the USDC redemption fee. Since then the council added a USDT sell fee and cut the USDC cap and bucket rather than seeding inventory. GSM USDT is ≈24.59M GHO, down from ≈34.60M on October 13
- **Track record:** Aave V3 has not been exploited. GHO has operated without security incidents since its July 2023 launch (~3.4 years); sGho has run 202 days without a security incident. The funding deficits above are operational shortfalls, not exploits

## Monitoring

### Key Contracts to Monitor

| Contract | Address | Monitor |
|----------|---------|---------|
| sGho Vault | [`0xE1753F2e00940cC31213dd92013cF019DFE4ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) | `totalAssets()`, `convertToAssets(1e18)` (PPS), `IERC20(GHO).balanceOf(sGho)` vs `totalAssets()` (funding gap), `targetRate()`, `paused()`, Deposit/Withdraw/TargetRateUpdated/Paused events |
| sGho Steward | [`0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757`](https://etherscan.io/address/0x60Bf2DF49F17529Cf956D57848ebEB8a0d0a2757) | `getRateConfig()`, `RateConfigUpdated`/`SupplyCapUpdated`/`RoleGranted`/`RoleRevoked` events |
| **AFC Safe** | [`0x22740deBa78d5a0c24C58C740e3715ec29de1bFa`](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa) | GHO `Transfer` logs with `to = sGho` not matched by a `Deposit` — the yield top-ups (token source may be the AFC or the Collector). Alert on days-since-last-top-up; threshold + signer-set changes |
| Aave Collector | [`0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c`](https://etherscan.io/address/0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c) | `GHO.allowance(Collector, AFC)` — remaining pre-approved funding (4.043M GHO, not sGho-only) |
| GSM USDC | [`0x3A3868898305f04beC7FEa77BecFf04C13444112`](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) | `getAvailableLiquidity()` (**exit capacity — currently ≈81,810 GHO**), `getAvailableUnderlyingExposure()`, `getUsed()`, `getLimit()` (15M GHO), `getExposureCap()` (10M shares), `getIsFrozen()`, `getIsSeized()`, `getFeeStrategy()` |
| GSM USDT | [`0x882285E62656b9623AF136Ce3078c6BdCc33F5E3`](https://etherscan.io/address/0x882285E62656b9623AF136Ce3078c6BdCc33F5E3) | `getAvailableLiquidity()` in waEthUSDT shares; convert with `getAssetPriceInGho(shares, false)` — fallback exit depth (≈24.59M GHO). Also `getExposureCap()` (50M shares) and `getSellFee()` (10 bps) |
| GHO Reserve | [`0x54C58157DeF387A880AE62332D1445f03adbE7E9`](https://etherscan.io/address/0x54C58157DeF387A880AE62332D1445f03adbE7E9) | GHO balance (285.32M), limit vs used for each GSM |
| GHO Risk Council | [`0x8513e6F37dBc52De87b166980Fa3F50639694B60`](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60) | Signer/threshold changes on the Council and on [`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA), [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c), and TokenLogic. The AFC's LlamaRisk Safe is still internally 1-of-3 |
| Oracle swap freezers | USDC [`0x6e51…0047`](https://etherscan.io/address/0x6e51936e0ED4256f9dA4794B536B619c88Ff0047); USDT [`0x733A…125b`](https://etherscan.io/address/0x733AB16005c39d07FD3D9d1A350AA6768D10125b) | Freeze/unfreeze events |

### Critical Events to Monitor

- **sGHO funding gap** — `IERC20(GHO).balanceOf(sGHO) < totalAssets()`. Currently **false** (+44,381 GHO at block 26,556,841, ~1.8 days). It was true on November 12 (−425,240 GHO) and November 24 (−94,212 GHO), and earlier in July, September, and the morning of October 15. Monitor the signed ratio `(balance − totalAssets) / totalAssets` and its slope, not just the boolean
- **Top-up lapse** — no unmatched GHO `Transfer` into sGho (AFC- or Collector-sourced) for > 21 days. Currently **10 days** (last top-up November 24). The October 15 → November 12 gap was 28 days and did open a deficit
- **sGHO rate changes** — `TargetRateUpdated` event (yield rate changed by steward or governance). Last fired September 1, 2026 (425 → 450 bps)
- **sGHO pause/unpause** — `Paused`/`Unpaused` events
- **GSM exit capacity** — `getAvailableLiquidity()` on both GSMs. This is the metric that failed silently: no event fires when the module drains
- **GSM freeze** — `SwapFreeze` event (manual or oracle-triggered)
- **GSM seize** — `Seized` event (last resort, irreversible)
- **GSM fee changes** — fee-strategy updates (GSM USDC buy fee 15 bps; GSM USDT buy and sell both 10 bps since October 28, tx [`0x19144b…99a5`](https://etherscan.io/tx/0x19144b59093aaae26e535cbd9cb7c129abd0c21df1c1a78631e5e058b1a099a5))
- **GSM exposure cap changes** — USDC cap is 10M shares since December 2 (tx [`0x09d850…d2bc6`](https://etherscan.io/tx/0x09d85040fc3e55709de75413e399bd4775b677c74ffa8cab17f0cdf51b5d2bc6)); USDT cap is 50M shares since November 4 (tx [`0xe6ed4c…ee47`](https://etherscan.io/tx/0xe6ed4ca2f2b7f44012e0d70591e06de2beca850b7c198e064648e22072abee47))
- **Proxy upgrades** — `Upgraded` event on any TransparentUpgradeableProxy
- **Role changes** — `RoleGranted`/`RoleRevoked` events on sGHO and GSM
- **Safe signer changes** — `AddedOwner`/`RemovedOwner`/`ChangedThreshold` on the Risk Council and AFC Safes, and on their three nested signer Safes
- **GHO peg** — a sustained GHO price below $1 removes the arbitrage incentive that refills GSM exit inventory

### Monitoring Functions

| Function | Contract | Purpose | Frequency |
|----------|----------|---------|-----------|
| `convertToAssets(1e18)` | sGHO | PPS tracking | Every 6 hours |
| `totalAssets()` | sGHO | Total yield obligations | Daily |
| `balanceOf(sGHO)` | GHO Token | Actual GHO in vault — **alert when it falls below `totalAssets()`; escalate if the deficit exceeds 0.25% of `totalAssets`** | Daily |
| GHO `Transfer(* → sGho)` logs not matched by `Deposit` | GHO Token | Days since last yield top-up — **alert at 21 days** | Daily |
| `allowance(Collector, AFC)` | GHO Token | Remaining pre-approved treasury funding for top-ups | Weekly |
| `getAvailableLiquidity()` | GSM USDC | waEthUSDC available for exit — **alert below the strategy's position size** | Every 6 hours |
| `getAvailableLiquidity()` | GSM USDT | Fallback exit depth — **alert below the strategy's position size** | Every 6 hours |
| `getAvailableUnderlyingExposure()` | GSM USDC | Remaining deposit-side headroom | Daily |
| `getUsed()` / `getLimit()` | GSM USDC | GHO reserve usage / limit for this facilitator | Daily |
| `getFeeStrategy()` + `getBuyFee()` | GSM USDC | Live exit fee (do not read from the Address Book) | Daily |
| `getIsFrozen()` | GSM USDC | Swap freeze status | Every 6 hours |
| `getIsSeized()` | GSM USDC | Seize status | Daily |

## Risk Summary

### Key Strengths

- **Extensive audit coverage:** 12+ audits since 2022 by top firms (OpenZeppelin, Certora, Sigma Prime, ABDK). Two sGHO-specific reviews (Certora Sep 2025 manual audit; TokenLogic Collaborative Mar 2026) found 0 critical/high/medium issues. Certora FV exists for GHO/GSM/stewards, not for sGHO itself
- **Stable sGho contract surface for 202 days:** no upgrade, supply-cap change, pause, or role grant or revocation on sGho or sGhoSteward since AIP 484 executed. The only sGho parameter change is the September 1, 2026 rate increase (4.25% → 4.50%). GSM fee and cap changes since October sit on the steward, not on sGho's code
- **Aave DAO governance:** One of DeFi's most established on-chain governance systems. Upgrades and role changes require a DAO vote with timelock. Stewards handle day-to-day parameter management, rate-limited on the GSMs
- **Simple sGHO design:** No rehypothecation, no external strategies, no leverage. GHO stays in the vault. Yield is purely accounting-based
- **Backed at the snapshot, with a thin surplus:** on December 4 the vault's GHO balance (200.09M) exceeds `totalAssets()` (200.05M) by 44,381 GHO (~1.8 days) and exceeds net principal (196.13M). Top-ups come from a Collector allowance (4.043M GHO remaining, shared). The same mechanism left a 425,240 GHO deficit on November 12
- **GHO ecosystem maturity:** GHO live since July 2023 (~3.4 years), GSMs operational, 699M mainnet supply, no security incidents. Migration out of legacy stkGHO is well advanced (216.75M → 11.25M)
- **Aave protocol backing:** ~$13.74B Aave V3 TVL (DeFiLlama, December 4, 2026), 6+ years of operation, $1M bug bounty
- **Token rescue protection:** sGHO `maxRescue()` returns 0 for GHO (underlying asset cannot be rescued by admin). GSM protects user funds tracked in `_currentExposure`
- **GSM dangerous roles never granted:** `LIQUIDATOR_ROLE` (seize) has zero `RoleGranted` events over the GSM's full history; `TOKEN_RESCUER_ROLE` is likewise unassigned

### Medium-Severity Issues

- **Yield backing is discretionary and runs a thin buffer (MEDIUM):** On December 4 `balanceOf(sGho) = 200,090,250` against `totalAssets() = 200,045,869` — a **44,381 GHO surplus**, about 1.8 days at ~24,663 GHO/day, 10 days after the November 24 top-up. On November 12, immediately before a 633,000 GHO top-up, the buffer was **−425,240 GHO** (−0.20%, about −16 days) after a 28-day gap. Every top-up is a manual AFC Safe transaction ([`0x2274…1bFa`](https://etherscan.io/address/0x22740deBa78d5a0c24C58C740e3715ec29de1bFa), 2-of-3). No contract enforces, schedules, or escrows this funding. Earlier deficits peaked near 269,000 GHO before July 31 and near 32,600 GHO around September 6–8. This remains a medium-severity strategy risk. Implications for Yearn:
  - `maxWithdraw` is capped by the vault's whole GHO balance rather than a pro-rata share. Whenever the buffer turns negative, the entire shortfall lands on whoever exits last. A vault-sized position is structurally slower to unwind than an EOA
  - Top-ups roughly match accrual to date, so a gap of a few weeks reopens a deficit. The October 15 surplus (~12 days) was gone before the November 12 top-up
  - Treat any negative buffer as an active principal-risk signal; monitor the signed ratio, its slope, and days since the last top-up to size or exit the position

- **Rate-setting and funding still sit with the same organisations (MEDIUM):** the GHO Risk Council can set the ASR anywhere in `[0, 5000]` bps in one transaction. Since November 18 its 2-of-3 signers are no longer the AFC's three Safes. TokenLogic's Safe is on both, the new 2-of-5 Safe shares an Aave Labs owner with the AFC's Aave Labs Safe, and the new 2-of-4 Safe is owned by the same people as the AFC's LlamaRisk Safe (that AFC Safe is still internally 1-of-3). The council used the unrate-limited sGhoSteward on September 1 to raise the ASR to 4.50%. No DAO vote is required to raise the rate or to fund it

- **The documented USDC exit is still not strategy-sized, and executable depth depends on GSM USDT (MEDIUM):** GSM USDC holds **68,395 waEthUSDC shares (≈81,810 GHO)**. `buyAsset()` reverts above that. The module is **not** frozen or seized. On December 2 the Risk Council cut its exposure cap from 175M to 10M shares (≈11.96M GHO) and its facilitator limit from 210M to 15M GHO. GSM USDT is **≈24.59M GHO** (20.75M waEthUSDT shares), down from ≈34.60M on October 13 and ≈50.81M on July 27. Its cap is 50M shares. Arbitrage refills need GHO at or above $1; GHO is about $0.998. Implications for Yearn:
  - A USDC-denominated strategy has no fixed-price GSM path back to USDC above ~82k GHO
  - GSM USDT offers ≈24.59M USDT at 10 bps but delivers **USDT**, adding a cross-stable conversion. `sellAsset` into GSM USDT also costs 10 bps
  - December 4 KyberSwap quotes route ~25M GHO to USDC at ≤0.31%; 30M costs about 11.4%. Executable depth is about 12.5% of sGho claims
  - GSM USDC capacity above the new 10M-share cap cannot be created by a deposit. Capacity under the cap is a shared pool that any participant can consume
  - GSM capacity created by a Yearn deposit is **not reserved** for Yearn

- **15 bps GSM USDC exit fee on every USDC withdrawal (MEDIUM):** Exiting from sGho back to USDC through GSM USDC requires a `GSM.buyAsset()` call charging **15 bps (0.15%)** on the GHO→waEthUSDC leg (verified on-chain at fee strategy [`0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE): `getBuyFee(1_000_000) = 1500`). The Risk Council raised it from 7 to 10 bps on May 23, 2026 ([tx](https://etherscan.io/tx/0xd47810e272039dea4b03d90a1352e9e405e9fee6fdd75b3fd8f733030d83f0d8)) and to 15 bps on September 17, 2026 ([tx](https://etherscan.io/tx/0xe967a8ea12c94ed48deffa425dfb2ec2bfa2da1d0063b8d7d29d6dfb5df7b0b6)). It applies on **every** withdrawal, so partial rebalances pay it repeatedly. At the 4.50% ASR, breakeven against holding raw USDC requires holding sGho for ≥**~12.2 days** (15 / 450 of a year). Implications for Yearn:
  - The fee is a flat percentage (`getBuyFee(1_000_000) = 1500`, `getBuyFee(10_000_000) = 15000`), so batching or splitting the same total does not change it; batching only saves gas
  - Every GHO → USDC conversion pays it, so rebalancing or harvest flows that round-trip through USDC add to the drag
  - Deposit direction is fee-free (`sellAsset` charges 0 bps), so the cost is purely on the exit path
  - **A GhoRouter would NOT eliminate this fee** — the router is a UX wrapper; it still calls `GSM.buyAsset()` under the hood
  - The fee is multisig-adjustable via the GhoGsmSteward (rate-limited to ±0.5%/day, max 50% per FixedFeeStrategy), and the Risk Council has moved it twice

### Other Key Risks

- **Production history is now in the 6–12 month band:** sGho went live on May 16, 2026 — 202 days (≈6.6 months). Clean of security incidents. No depeg, mass-redemption, or pause stress event has been observed. The funding deficits are the stress the vault has actually shown
- **sGho outside the bug-bounty scope:** a ~$200M vault that Immunefi's "Sub-systems of GHO" enumeration does not cover (re-checked December 4)
- **GhoRouter not identified on mainnet:** source is merged ([PR #50](https://github.com/aave-dao/gho-origin/pull/50)) and [ChainSecurity's report](https://github.com/aave-dao/gho-origin/blob/main/audits/2026-11-27_GhoRouter_ChainSecurity.pdf) is published (0 critical/high/medium). There is no address-book entry and no `GhoRouter` path in `aave-proposals-v3`. Yearn's USDC strategy still composes GSM USDC + sGho itself. A deployed router would not remove the 15 bps USDC exit fee or create GSM inventory
- **Upgradeable contracts (rug via governance):** sGho, the GSMs, and GHO Reserve are upgradeable proxies controlled by Aave Governance, and governance can grant GHO facilitator (mint) roles. A malicious governance proposal could drain all funds or dilute GHO. Mitigated by Aave's established governance framework and community oversight; implementation slots verified unchanged
- **Unrate-limited Steward multisig:** the Risk Council 2-of-3 Safe can set the ASR anywhere in `[0, 5000]` bps and change the supply cap in a single execution, with no per-day limit. Used once so far (4.25% → 4.50% on September 1, 2026)
- **GSM freeze can trap funds:** oracle auto-freezes on USDC depeg, manual freeze by governance. Distinct from — and additive to — the current inventory exhaustion
- **Pause can freeze sGho:** PAUSE_GUARDIAN (Protocol Guardian and Executor L1) can freeze all sGho token operations (deposits, withdrawals, transfers). Mitigated by governance ability to revoke the guardian role
- **Cross-chain expansion dormant:** [ARFC Launch sGHO Cross-Chain](https://governance.aave.com/t/arfc-launch-sgho-cross-chain/25217) proposed extending sGho to Arbitrum via Chainlink CCIP with a pre-provisioned "fast path" liquidity buffer. The thread auto-closed on August 6, 2026 without a Snapshot, and no CCIP token pool is registered for sGho. If revived, it would add a messaging-layer dependency and a remote-liquidity trust assumption

### Critical Risks

- **Upgrade-based rug pull:** The theoretical worst case — a malicious Aave governance proposal that upgrades sGho or GSM to steal funds. The sGho ProxyAdmin owner is the DAO Executor L1, so this requires corrupting Aave's on-chain governance process, which has never happened in 6+ years of operation

---

## Risk Score Assessment

> **Note:** Scores below reflect on-chain state at block 26,556,841 (December 4, 2026, 12:38 UTC). KyberSwap quotes are same-day routing estimates, not pinned to that block. The sGho contract's code, admin, and roles are unchanged. The main penalties are (a) discretionary yield funding with a thin buffer — a 44,381 GHO surplus today, a 425,240 GHO deficit on November 12 — set by a 2-of-3 council the AFC's organisations still control, (b) no strategy-sized GSM USDC exit, with executable USDC depth bounded by ≈24.59M GHO of GSM USDT, and (c) sGho still outside the Immunefi enumeration. Vault age is now in the 6–12 month band.

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize on-chain evidence over documentation claims

### Critical Risk Gates

- [x] **No audit** — 12+ GHO-ecosystem audits plus two sGHO-specific reviews (Certora manual audit; TokenLogic Collaborative). ✅ PASS
- [x] **Unverifiable reserves** — sGHO is ERC-4626, on-chain verifiable. GSM exposure on-chain. ✅ PASS
- [x] **Total centralization** — Aave DAO on-chain governance with timelock, stewards, and guardian. ✅ PASS
- [x] **Unverified contract source** — every contract in the deposit and withdrawal paths has verified source on Etherscan (checked September 27, 2026; implementation slots re-checked unchanged December 4, 2026): sGho implementation [`0xff22…7c04`](https://etherscan.io/address/0xff229a0bbb614a284de8ae0e41e5974878fd7c04) (`sGho`), sGho ProxyAdmin, `sGhoSteward`, GHO token (`GhoToken`), GHO Reserve implementation [`0x4f38…efe6`](https://etherscan.io/address/0x4f381f0827cb081b3ce2b7d7062402d43c4efbe6) (`GhoReserve`), GSM USDC and GSM USDT implementations [`0x320b…7e8e`](https://etherscan.io/address/0x320be97b4d10b6d20a05cae53a479fa2a0187e8e) / [`0x31fe…8788`](https://etherscan.io/address/0x31fe806ead0a800e68627aa49bab478d20a28788) (`Gsm4626`), waEthUSDC/waEthUSDT implementation [`0x487c…9ad1`](https://etherscan.io/address/0x487c2c53c0866f0a73ae317bd1a28f63adcd9ad1) (`StataTokenV2`), both fee strategies (`FixedFeeStrategy`, including GSM USDT [`0xF36c…E4fE`](https://etherscan.io/address/0xF36c2C24bfa22905BBd0517bE06d9b1281cEE4fE)), both price strategies (`FixedPriceStrategy4626`), `GhoGsmSteward`, and both Chainlink oracle swap freezers. ✅ PASS

**All gates pass.** Proceed to category scoring.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

**Subcategory A: Audits & Security Reviews — 2.0**

| Factor | Assessment |
|--------|-----------|
| Audits | sGHO: **2 protocol-specific reviews** — Certora (Sep 2025, manual code review of `sGho.sol`) and TokenLogic Collaborative via Sherlock (Feb–Mar 2026, `sGho` + `sGhoSteward`). Broader GHO stack has 12+ audits by top firms (OpenZeppelin, Certora, Sigma Prime, ABDK). **No published sGHO formal-verification suite** (Certora Prover covers GHO/GSM/stewards under `certora/`; no `certora/sgho`) |
| Bug bounty | Aave Immunefi max payout **$1,000,000**, but **sGho vault is still outside** the enumerated "Sub-systems of GHO" (re-verified December 4, 2026). Vault bounty coverage is therefore unconfirmed for scoring purposes |

→ **Audit score 2.0** — two reputable sGHO-specific reviews clear the rubric's "2+ audits" row. Held at 2 (rather than 1) because vault bounty coverage is unconfirmed and the sGHO engagement is a manual audit, not formal verification. ChainSecurity's November 27 GhoRouter report and the Permissioned GSM reviews do not add a third review of the live sGho vault, and the live GSM implementation slots are unchanged. This is the generous read of the audit column given those caveats.

**Subcategory B: Historical Track Record — 3.0**

| Factor | Assessment |
|--------|-----------|
| Production history | **sGho: 202 days** from AIP 484 activation (May 16, 2026) to the snapshot (December 4, 2026) ≈ **6.6 months** → TEMPLATE band **6–12 months = 3**. No upgrade, pause, or role change. Funding deficits recurred; no security incident |
| Scale (TVL) | sGho: 200.05M GHO (~$199.7M) — above the >$10M cell in this band. Age of the **assessed vault** sets the History subscore |
| Parent longevity | GHO ~3.4 years / Aave V3 ~6.9 years do **not** establish this vault's reliability, especially its discretionary AFC funding mechanism |
| Security incidents | None on GHO, GSM, sGho, or Aave V3 |

→ **History score 3.0** — the vault crossed six months on November 16, 2026. High TVL does not pull History to 2, which requires 1–2 years. The unenforced funding path is scored in Collateralization and Operational, not by keeping History at 4 after the age band has changed.

**Audits & Historical Score = (2.0 + 3.0) / 2 = 2.50**

**Score: 2.50/5** — Audit 2 averaged with a 6–12 month vault. Improves if sGho is added to Immunefi (Audit toward 1). History moves to 2 only after a year of production.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

| Rubric column | Evidence | Row |
|--------|-----------|-----|
| Contract upgradeability | sGho, both GSMs, and GHO Reserve are TransparentUpgradeableProxies owned by Executor L1, so only an Aave DAO vote can upgrade them. GHO itself is not upgradeable on Ethereum | 1 |
| Timelock | **Upgrades and role changes:** ≥5 days end-to-end — 1-day voting cooldown, 3-day vote, 1-day Executor L1 payload delay (`getVotingConfig(1)`, `getExecutorSettingsByAccessControl(1)` on the [Governance](https://etherscan.io/address/0x9AEE0B04504CeF83A65AC3f0e838D0593BCb2BC7) and [PayloadsController](https://etherscan.io/address/0xdAbad81aF85554E9ae636395611C58F7eC1aAEc5) contracts). **sGho rate and supply cap:** no timelock — the Risk Council executes `sGhoSteward` changes immediately | 1 for code / 5 for sGho parameters |
| Privileged roles | GHO Risk Council: **2-of-3** over three nested Safes (2-of-5, 2-of-4, and TokenLogic 2-of-5). Holds all four `sGhoSteward` roles with **no per-day rate limit**, so it can set the ASR anywhere in `[0, 5000]` bps and change the supply cap. It cannot move principal, upgrade code, or grant roles. The AFC that funds the rate is a different 2-of-3, still including a LlamaRisk Safe that is internally 1-of-3. Owner overlap means the same organisations can do both | 4 |

**Governance Score: 3.5/5** — Code and role changes sit with Aave's DAO process (row 1). The sGho parameter path is the weak point: a 2-of-3 with no timelock and no rate limit sets the obligation, up to 50% APR, and the organisations that sign it can also decide the funding (rows 4–5). November 18 removed the identical-Safe overlap and raised the LlamaRisk council signature from 1-of-3 to 2-of-4. That does not add a timelock or a per-day cap, so the score stays 3.5 rather than moving to 3.25. Supporting facts:

- sGho ProxyAdmin ([`0xc157…8adb`](https://etherscan.io/address/0xc15700631020eba02317964550365b95a9a28adb)) is owned by the DAO Executor L1, and both the sGho and GSM implementation slots are verified unchanged. Voting config re-read at the snapshot: 86,400-second cooldown, 259,200-second vote, 86,400-second Executor L1 delay.
- **The GHO Risk Council Safe ([`0x8513…4B60`](https://etherscan.io/address/0x8513e6F37dBc52De87b166980Fa3F50639694B60)) holds all four sGhoSteward management roles**, in addition to Executor L1 holding `FIXED_RATE_MANAGER_ROLE` and `SUPPLY_CAP_MANAGER_ROLE`. It used the rate power on September 1, 2026 (425 → 450 bps) and has since executed GSM fee and cap changes.
- **The council threshold is still 2-of-3.** It is no longer the same three Safes as the AFC. TokenLogic is on both. The other two council Safes are controlled by owners of the Aave Labs and LlamaRisk Safes that still sign the AFC.

The August signer set was adopted through a public [ARFC](https://governance.aave.com/t/arfc-gho-stewards-signer-update/25452). The November 18 rotation was two Safe transactions, not a new ARFC located for this refresh. The one sGho rate change was small and upward. The score reflects the untimelocked rate path, not a finding that the new signers misused it.

**Subcategory B: Programmability**

| Factor | Assessment |
|--------|-----------|
| sGHO PPS | On-chain, algorithmic (yieldIndex-based ERC-4626) |
| sGHO yield | Set by YIELD_MANAGER_ROLE — admin-controlled rate (not market-driven) |
| GSM price | Fixed 1 stablecoin = 1 GHO after wrapped-share conversion (immutable FixedPriceStrategy4626), fully deterministic |
| Vault operations | Permissionless ERC-4626 deposit/withdraw |
| Yield funding | **Off-chain and discretionary** — a 2-of-3 Safe must manually transfer GHO; `totalAssets()` never reads the balance, so the protocol accrues obligations regardless. Snapshot surplus is ~1.8 days. The November 12 reading was −16 days |

**Programmability Score: 2.5/5** — Rubric: PPS definition is on-chain with an admin-set rate parameter (row 2); system operations are hybrid because solvency depends on manual top-ups (row 3). The sGHO exchange rate is fully on-chain and deterministic, and the GSM price strategy is immutable. The yield-funding dependency remains the limiting factor. Every top-up is still a manual multisig transaction with no contract-level schedule, escrow, or enforcement. A 28-day gap after October 15 reopened a 425,240 GHO deficit. A vault whose stated price-per-share can diverge from its assets through an admin's inaction is materially less programmatic than one whose PPS is asset-derived. Held at 2.5.

**Subcategory C: External Dependencies**

| Factor | Assessment |
|--------|-----------|
| Protocol count | Aave DAO (governance), AFC Safe + Aave Collector (yield funding), Aave V3 (waEthUSDC), GSM USDC + GSM USDT, GHO Reserve, Chainlink (oracle for freeze), GHO DEX liquidity |
| Criticality | Mostly within the Aave ecosystem — a single governance trust root — but with two critical single points: the AFC 2-of-3 Safe for yield backing, and third-party arbitrage flow for GSM exit inventory |
| Quality | Blue-chip: Aave is one of the largest DeFi lending protocols, ~$13.74B Aave V3 TVL, 6+ years |

**Dependencies Score: 3.0/5** — Rubric row 3 ("2–3 established protocol dependencies; some critical functions depend on them"). Solvency depends on the AFC Safe and Collector, and the documented exit depends on GSM inventory. GSM USDC exit inventory is ≈81,810 GHO inside an 11.96M GHO cap. GSM USDT moved from ≈50.81M (July) to ≈34.60M (October 13) to ≈24.59M GHO. The dependencies are blue-chip and share one Aave trust root, which keeps this below row 4. Held at 3.0.

**Centralization Score = (3.5 + 2.5 + 3.0) / 3 = 3.0**

**Score: 3.0/5** — Aave DAO governance remains the path for code and role changes. An un-timelocked 2-of-3 still sets the rate, and the organisations behind it can still fund it, through different Safes since November 18. Solvency and exit still rest on discretionary funding and third-party GSM inventory. Programmability stays 2.5.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

| Factor | Assessment |
|--------|-----------|
| Backing | GHO deposits stay in sGHO contract (no rehypothecation). GSM holds waEthUSDC (wrapped Aave USDC) |
| Collateral quality | GHO: backed by over-collateralized Aave V3 loans and GSM stablecoins. waEthUSDC: USDC supply on Aave V3 |
| Leverage | None |
| Yield backing | **Virtual.** Snapshot surplus +44,381 GHO (~1.8 days). Measured deficits: ~269,000 GHO before July 31, ~32,600 GHO around September 6–8, −425,240 GHO (−0.20%) on November 12, −94,212 GHO on November 24 |

**Collateralization Score: 2.75/5** — There is no rehypothecation, GHO stays in the vault, the December 4 balance covers every indexed claim, and the underlying assets are blue-chip with no leverage. The score stays at 2.75 rather than returning to 2.5 because the unfunded-yield condition is recurrent. The November 12 hole was 0.20% of claims, about the same share as the July peak and larger in GHO terms, and it followed a 28-day gap. It was closed by the same block's top-up. During any deficit, `maxWithdraw` assigns the shortfall to whoever exits last. That is a medium-severity impairment path. It does not move to 3 while the hole stays well under 1% of claims and an Aave-controlled Safe keeps closing it. Returns to 2.5 only if the buffer stays positive for a full quarter.

**Subcategory B: Provability**

| Factor | Assessment |
|--------|-----------|
| Reserve transparency | sGHO: on-chain (ERC-4626). GSM: on-chain (`getAvailableLiquidity()`, `getUsed()`, `getLimit()`). GHO Reserve: on-chain |
| Exchange rate | sGHO: on-chain via yieldIndex. GSM: fixed 1 stablecoin = 1 GHO after on-chain share conversion |
| Funding gap | Detectable: compare `balanceOf(GHO, sGHO)` vs `totalAssets()`; funding history reconstructible by differencing `Transfer` against `Deposit` logs |
| Third-party | Chainlink oracle for GSM freeze. [TokenLogic's GHO dashboard](https://aave.tokenlogic.xyz/gho) provides live sGHO supply, rate, mint/burn, holder, user-activity, GHO, and Stability Module analytics. All data remains independently verifiable on-chain |

**Provability Score: 1.25/5** — Excellent on-chain transparency, strengthened by [TokenLogic's GHO dashboard](https://aave.tokenlogic.xyz/gho), which presents live sGHO, GHO, and Stability Module analytics without requiring an integrator to reconstruct basic activity and market data from logs. Every claim in this report remains reproducible from primary on-chain data. The score stays above 1.0 because the most safety-critical reconciliation — `totalAssets() − balanceOf(GHO, sGho)` and the attribution of top-ups — is still not surfaced as a first-class protocol or dashboard health metric, and neither a funding-gap opening nor a GSM inventory drain emits an event.

**Funds Management Score = (2.75 + 1.25) / 2 = 2.0**

**Score: 2.0/5** — Provability remains a genuine strength. The vault is 44,381 GHO over-backed at the snapshot and was 425,240 GHO short on November 12. Collateralization stays at 2.75 because that score already prices a recurrent deficit of this size. Unchanged.

#### Category 4: Liquidity Risk (Weight: 15%)

| Factor | Assessment |
|--------|-----------|
| sGHO exit (leg 1) | Atomic ERC-4626 redemption, no cooldown. 200.09M GHO backs 200.05M of claims (44,381 GHO surplus). During a deficit, early users exit in full and the last claims absorb it |
| GHO → USDC via GSM USDC (leg 2) | **68,395 waEthUSDC shares (≈81,810 GHO)** — not a strategy-sized exit. Cap is 10M shares (≈11.96M GHO) since December 2 |
| GHO → USDT via GSM USDT | 20.75M waEthUSDT shares ≈ 24.59M USDT / GHO at 10 bps buy (≈34.60M on October 13, ≈50.81M on July 27), delivers USDT not USDC — ~12% of sGho claims. Sell fee is also 10 bps |
| GHO → USDC executable (aggregator) | ~25M GHO at ≤0.31% shortfall; 30M at 11.41% (KyberSwap quotes, December 4, 2026) |
| Exit fee | 15 bps at GSM USDC; ~12.2-day breakeven at the 4.50% ASR. 10 bps at GSM USDT |
| Freeze risk | Each GSM has its own Chainlink freezer. Manual freeze possible. Additive to the thin USDC inventory |
| Pause risk | sGHO pause blocks all token operations including withdrawal |
| Supply cap | 400M GHO on sGho (199.95M headroom). GSM USDC deposit headroom ≈11.88M GHO |

| Rubric column | Evidence | Row |
|---|---|---|
| Exit mechanism | sGho → GHO is direct and instant (row 1). GHO → USDC has no strategy-sized direct route (≈82k GHO in GSM USDC). GHO → USDT is a direct fixed-price redemption at 10 bps (row 2), in a different stablecoin. GHO → USDC via aggregators is market-based (row 3) | 2.5–3 |
| Liquidity depth | ~25M GHO → USDC at ≤0.31%, and 24.59M GHO via GSM USDT at 10 bps — ">$10M, <0.5% slippage" | 1 |
| Large-holder impact | Executable depth is about 12.5% of sGho claims. A position above ~25M takes >10% impact or must wait for GSM refills. GSM USDT fell from ≈34.60M to ≈24.59M GHO since October 13 | 4 |

**Score: 3.25/5** — The columns still average about 2.6, and the same two adjustments apply: depth is a shared GSM USDT pool with no reservation for the depositor, and there is no direct USDC route at strategy size. The cliff moved in (30M is now 11.4%, where 30M was 0.30% on October 13) but stays above the 20M GHO level that would return this to 3.5, and 25M still clears the >$10M / <0.5% depth row. Held at 3.25. Moves to 3.5 if GSM USDT falls below ~20M GHO. Improves toward 2.75 if GSM USDC inventory recovers to a multiple of the position size and holds.

#### Category 5: Operational Risk (Weight: 5%)

| Factor | Assessment |
|--------|-----------|
| Team | Aave — top-tier DeFi team, publicly known, 6+ years of operation. Risk Council and AFC signers are publicly attributed service providers (Aave Labs, LlamaRisk, TokenLogic) |
| Governance | Fully on-chain Aave DAO. Multiple safety layers (guardian, stewards, timelocks, auto-freezer) |
| Documentation | Comprehensive Aave and GHO docs. Source code open and verified. GSM fee changes are explained in public steward posts |
| Legal | LlamaRisk flagged MiCA (EU) prohibits interest on stablecoins — regulatory risk for sGHO |
| Incident response | Protocol Guardian for emergencies. $1M bug bounty (sGho not enumerated). Rate-limited stewards on the GSM |
| Yield funding process | **Weakest link** — top-ups are manual. Gaps of 32 days (into July 31) and 28 days (October 15 to November 12) each opened a ~0.20% deficit. No published schedule or on-chain commitment. Snapshot surplus is 1.8 days |
| GSM operations | GSM USDC exit inventory is ≈81,810 GHO, not strategy-sized, and the cap was cut to ≈11.96M GHO. GSM USDT is ≈24.59M GHO |
| Monitoring | Separate Chainlink freezers on each GSM. sGho-specific monitoring remains ad-hoc — no published alerting for the funding gap or GSM inventory, and neither emits an event |

**Score: 2.0/5** — Top-tier team, documentation, and governance infrastructure; sGho contract operations have been clean for 202 days. The yield-funding routine still has multi-week gaps, the GSM USDC exit is not strategy-sized, and the two health metrics that matter can only be polled. Regulatory uncertainty (LlamaRisk MiCA concerns) is unchanged. Held at 2.0. The November deficit is the same pattern this score already includes, not a new operational failure mode.

### Final Score Calculation

```
Final Score = (Centralization × 0.30) + (Funds Mgmt × 0.30) + (Audits × 0.20) + (Liquidity × 0.15) + (Operational × 0.05)
            = (3.0 × 0.30) + (2.0 × 0.30) + (2.50 × 0.20) + (3.25 × 0.15) + (2.0 × 0.05)
            = 0.90 + 0.60 + 0.50 + 0.4875 + 0.10
            = 2.5875
```

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 2.50 | 20% | 0.50 |
| Centralization & Control | 3.0 | 30% | 0.90 |
| Funds Management | 2.0 | 30% | 0.60 |
| Liquidity Risk | 3.25 | 15% | 0.4875 |
| Operational Risk | 2.0 | 5% | 0.10 |
| **Final Score** | | | **2.58/5.0** |

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| 1.00–1.49 | Minimal Risk | Approved, high confidence |
| 1.50–2.49 | Low Risk | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | **Approved with enhanced monitoring** |
| 3.50–4.49 | Elevated Risk | Limited approval, strict limits |
| 4.50–5.00 | High Risk | Not recommended |

**Risk Tier: Medium Risk (2.58/5.0) — Approved with enhanced monitoring**

> The sGho contract itself has been clean for 202 days: no upgrade, pause, or role change, TVL about $200M. Audits & Historical is **(Audit 2 + History 3) / 2 = 2.50** because the vault is in the 6–12 month band. Centralization is **3.0** because an un-timelocked 2-of-3 still sets the rate, and the same organisations can fund it. Liquidity is **3.25**: there is no strategy-sized USDC exit, and quoted executable depth is ~25M GHO (about 12.5% of claims), bounded by GSM USDT at ≈24.59M GHO. Funds Management (2.0) and Operational (2.0) are unchanged. Final **2.58 Medium** (2.5875 floored).
>
> **Enhanced monitoring for this position must cover the two event-less conditions:** poll the signed buffer `(balanceOf − totalAssets) / totalAssets` and days since the last top-up daily, treating any negative buffer as active late-redeemer principal risk; and poll `GSM.getAvailableLiquidity()` on both GSMs at least every 6 hours, sizing any position against observed inventory plus size-specific quotes rather than exposure caps.
>
> The six-month History step (4 → 3) is already in this score. The Low-risk band (~2.47) needs GSM USDC exit inventory to recover and hold (Liquidity → 2.75) and the funding buffer to stay positive for a quarter (Collateralization → 2.5). Further improvement needs sGho in Immunefi scope or a per-day cap / timelock on `sGhoSteward`. Score worsens if a deficit again exceeds a few days without a top-up, if GSM USDT falls below ~20M GHO, if the ASR is raised without matching funding, if the cross-chain CCIP proposal ships without a re-review, or if a GhoRouter is deployed and its owner is not the Executor.

---

## Appendix: USDC ↔ sGho Conversion Flows

Step-by-step view of the Yearn USDC strategy's two flows, with explicit fees at each leg. All values verified on-chain at block 26,556,841 (December 4, 2026).

### Deposit Flow: USDC → sGho

| # | From → To | Contract | Call | Fee | Notes |
|---|---|---|---|---|---|
| 1 | USDC → waEthUSDC | Aave V3 USDC market + static-aToken wrapper [`0xD4fa…D23E`](https://etherscan.io/address/0xD4fa2D31b7968E448877f69A96DE69f5de8cD23E) | `deposit(usdc, receiver)` | **0%** | USDC starts earning Aave V3 supply APY while held as waEthUSDC |
| 2 | waEthUSDC → GHO | GSM USDC [`0x3A38…4112`](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) | `sellAsset(waEthUSDC_amount, receiver)` | **0 bps (0%)** | Fixed 1 USDC = 1 GHO after share conversion (FixedPriceStrategy4626 [`0xEE73…D64f`](https://etherscan.io/address/0xEE73e0c5Cc8E4cAf400baB5239860696Ff44D64f)), so 1 waEthUSDC share yields ≈1.196 GHO; fee strategy [`0xfDB0…23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE) returns 0 for sell side. About 9.93M shares (≈11.88M GHO) of headroom under the 10M-share exposure cap |
| 3 | GHO → sGho | sGho [`0xE175…ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) | `deposit(gho_amount, receiver)` | **0%** | Standard ERC-4626 — no deposit fee. 199.95M GHO of headroom under the 400M supply cap |

**Total deposit-side fees: 0%.** Step 2 is capped at about 11.88M GHO of remaining GSM USDC exposure, and the facilitator bucket is 15M GHO. Costs are otherwise gas + any GSM unavailability (oracle freeze) + sGho pause. Capacity created by step 2 is not reserved for the depositor.

### Withdrawal Flow: sGho → USDC

| # | From → To | Contract | Call | Fee | Notes |
|---|---|---|---|---|---|
| 1 | sGho → GHO | sGho [`0xE175…ca1d`](https://etherscan.io/address/0xE1753F2e00940cC31213dd92013cF019DFE4ca1d) | `withdraw(gho_amount, receiver, owner)` or `redeem(shares, receiver, owner)` | **0%** | No withdrawal fee. Capped by `IERC20(GHO).balanceOf(sGho)` = 200,090,250 GHO (single-owner cap, not pro-rata) — see "Virtual/Unfunded Yield" for the first-come-first-served shortfall allocation |
| 2 | GHO → waEthUSDC | GSM USDC [`0x3A38…4112`](https://etherscan.io/address/0x3A3868898305f04beC7FEa77BecFf04C13444112) | `buyAsset(waEthUSDC_amount, receiver)` | **15 bps (0.15%)** ⚠️ | **Reverts above ≈81,810 GHO** (`INSUFFICIENT_AVAILABLE_EXOGENOUS_ASSET_LIQUIDITY`). Fee strategy [`0xfDB0…23dE`](https://etherscan.io/address/0xfDB0090A92d20EE39d82ac680477b1F58f0A23dE): `getBuyFee(1_000_000) = 1500`. A GhoRouter would not remove this fee |
| 3 | waEthUSDC → USDC | static-aToken wrapper + Aave V3 USDC market | `redeem` / `withdraw(usdc, receiver, owner)` | **0%** | Subject to Aave V3 USDC pool liquidity — 484.65M USDC available today |

**Total withdrawal-side fees: 15 bps (0.15%)** — but step 2 is unavailable above ≈81,810 GHO. At the 4.50% sGho APR, breakeven against just holding raw USDC is ~12.2 days (15 / 450 of a year).

**Working substitute for step 2 today:**

| Route | Call | Liquidity indicator | Cost | Output |
|---|---|---|---|---|
| GSM USDT | `buyAsset` on [`0x8822…F5E3`](https://etherscan.io/address/0x882285E62656b9623AF136Ce3078c6BdCc33F5E3) | 20.75M waEthUSDT shares ≈ 24.59M USDT | 10 bps + USDT→USDC conversion | USDT |
| Aggregator (GHO → USDC) | swap | ~25M GHO at ≤0.31% shortfall; 30M at 11.41% (December 4, 2026 KyberSwap quotes) | quoted shortfall | USDC |

### Failure Modes That Block These Flows (no fee, but liquidity risk)

| Condition | Blocks | Recovery |
|---|---|---|
| `sGho.paused = true` | Steps 1+3 of deposit (the sGho `deposit` call) and step 1 of withdrawal | Protocol Guardian or DAO `unpause()` |
| `GSM.isFrozen() = true` (oracle auto-freeze on USDC depeg outside [$0.99, $1.01], or manual governance freeze) | Step 2 of both flows | Oracle unfreezes when USDC returns to [$0.995, $1.005]; or DAO unfreezes manually |
| **`GSM.getAvailableLiquidity()` below the requested size — active above ≈81,810 GHO** | Step 2 of withdrawal (`buyAsset` reverts) | Refills when someone calls `sellAsset`. GHO is at $0.9980, below $1, so arbitrage does not refill the module. The 15 bps `buyAsset` fee slows drains; it does not seed inventory |
| GSM USDC exposure at the 10M-share cap (≈11.96M GHO) | Step 2 of deposit (`sellAsset`) | About 11.88M GHO of headroom remains. The Risk Council can raise the cap within the steward's ±100% / 1-day limit |
| sGho `supplyCap` (400M GHO) reached | Step 3 of deposit | Steward `SUPPLY_CAP_MANAGER_ROLE` or the DAO raises the cap. Not binding today (199.95M headroom) |
| `IERC20(GHO).balanceOf(sGho) < totalAssets()` — **not active at the snapshot** (+44,381 GHO). It was active on November 12 (−425,240 GHO) and November 24 (−94,212 GHO), and earlier in July, September, and the morning of October 15 | Step 1 of withdrawal for the last claims out — **any deficit can become principal loss for late redeemers** | AFC Safe tops up GHO from the Collector allowance (last done November 24, 2026). Treat any negative buffer as principal risk |
| Aave V3 USDC pool at high utilization | Step 3 of withdrawal | Wait for borrowers to repay, or use another path. Not binding today (484.65M USDC available) |

---

## Reassessment Triggers

- **Time-based:** Reassess by June 4, 2027, when sGho reaches one year (History 3 → 2 if still incident-free), or sooner if any trigger below fires
- **Funding-based:** Reassess if `balanceOf(GHO, sGho) < totalAssets()` for more than 5 consecutive days, if the deficit exceeds **0.25%** of `totalAssets()`, if no top-up occurs for **21 days** after November 24, 2026 (December 15), or if the Collector → AFC GHO allowance (4.043M) is revoked or exhausted without replacement
- **Liquidity-based (USDC leg still impaired):** GSM USDC inventory is ≈81,810 GHO. Re-review if it recovers above the intended position size and holds for 30 days, or if GSM USDT capacity (≈24.59M GHO; 20.75M shares) falls below ~20M GHO or the intended position size
- **TVL-based:** Reassess if sGho TVL changes by more than ±50% from 200.05M GHO, or if it approaches the 400M supply cap
- **Incident-based:** Reassess after any exploit, governance attack, or Aave protocol incident
- **Peg-based:** Reassess if GHO trades below $0.99 for more than 48 hours — this both removes the GSM refill incentive and stresses the exit path
- **Rate-based:** Reassess on any `TargetRateUpdated` / `RateConfigUpdated` event (last: 425 → 450 bps on September 1, 2026), or if the ASR exceeds the GHO borrow rate (arbitrage risk per LlamaRisk)
- **Fee-based:** Reassess on any GSM USDC or GSM USDT fee-strategy change (USDC buy fee is 15 bps; USDT buy and sell are both 10 bps)
- **GSM-based:** Reassess if a GSM freeze lasts >24 hours, if `LIQUIDATOR_ROLE` is granted, or if either exposure cap moves again
- **Governance-based:** Reassess if sGho proxy admin, implementation, or role assignments change; if the Risk Council or AFC threshold or signer set changes, including the internal thresholds of [`0x2B99…B1cA`](https://etherscan.io/address/0x2B99790c35a401be873FA7Eb514D9220736BB1cA), [`0x0341…8e3c`](https://etherscan.io/address/0x0341F189E9a56bd146E6FC4F6295ced38B6A8e3c), TokenLogic, and the AFC's nested Safes; if per-day rate limits are added to `sGhoSteward`; or if a GhoRouter is deployed ([issue #194](https://github.com/yearn/risk-score/issues/194))
- **Cross-chain:** Reassess if [ARFC Launch sGHO Cross-Chain](https://governance.aave.com/t/arfc-launch-sgho-cross-chain/25217) is revived and escalated to Snapshot or AIP, or if a CCIP token pool is ever registered for sGho — this would add a messaging-layer dependency and require a `src/data/bridges.json` entry
- **Bug bounty:** Reassess if sGho or sGho Steward are added to the Aave Immunefi scope
- **Migration-based:** Legacy stkGHO is down to 11.25M from 216.75M. Reassess if the residual is force-migrated or unwound via a mechanism that touches sGho
- **Regulatory:** Monitor MiCA enforcement actions related to interest-bearing stablecoins

## Assessment History

| Date | Score | Notes |
| --- | --- | --- |
| April 2, 2026 | 2.1 | Pre-deployment assessment from ARFC/audit material; rechecked April 22, 2026 |
| May 19, 2026 | 2.3 | Post-deployment refresh after AIP 484. On-chain roles, ProxyAdmin, rate, and supply cap verified. Centralization 2.0 → 2.5 (Risk Council holds unrate-limited sGhoSteward roles); Collateralization 2.0 → 2.5 (late-withdrawer impairment path) |
| July 27, 2026 (updated Aug 6) | 2.50 | 72-day reassessment. sGho contract itself unchanged and clean; TVL 37.3M → 136.5M GHO. Live 205,146 GHO unfunded-yield gap (AFC Safe funding lapsed 28 days); GSM USDC exit inventory exhausted (111.25M → 9.95 waEthUSDC); GSM buy fee 7 → 10 bps. The funding gap, GSM USDC exhaustion, and exit fee are classified as medium-severity strategy risks, not high-severity protocol failures. Liquidity 2.5 → 3.5, Centralization 2.5 → 2.75, Funds Mgmt remains 2.0 after Collateralization 2.5 → 2.75 and Provability 1.5 → 1.25 (TokenLogic dashboard), Operational 1.5 → 2.0, Audits 2.5 → 2.25 |
| [December 4, 2026](https://github.com/yearn/risk-score/pull/494) | 2.58 | Snapshot at block 26,556,841: TVL 200.05M GHO and a 44,381 GHO surplus, after a 425,240 GHO deficit on November 12; GSM USDT exit inventory 24.59M GHO; Risk Council signers rotated November 18. Audits 2.25 → 2.50 (History 4 → 3); Centralization 2.75 → 3.0; Liquidity 3.5 → 3.25. Funds Management and Operational held; final 2.50 → 2.58. |
