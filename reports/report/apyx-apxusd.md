# Protocol Risk Assessment: Apyx

- **Assessment Date:** April 19, 2026 (Updated: November 30, 2026)
- **Token:** apxUSD
- **Chain:** Ethereum + Base + BNB Chain + Solana + Monad
- **Token Address:** [`0x98a878B1CD98131b271883b390F68d2c90674665`](https://etherscan.io/address/0x98a878B1CD98131b271883b390F68d2c90674665)
- **Final Score: 5.0/5.0**
- **Snapshot:** Ethereum block [26,528,600](https://etherscan.io/block/26528600), November 30, 2026 14:09:59 UTC; Base block [64,287,118](https://basescan.org/block/64287118) and BNB Chain block [136,627,804](https://bscscan.com/block/136627804) at the same timestamp; Accountable API snapshot November 30, 2026 14:16 UTC; Solana slot ~475,795,337 (public RPC `api.mainnet-beta.solana.com`, no Solana RPC configured); Monad supply read through the Etherscan v2 API at latest block (~126,743,786, a few minutes later; no Monad RPC configured)

## Overview + Links

Apyx is a "Dividend-Backed Stablecoin" (DBS) protocol that converts offchain corporate dividend income from publicly-traded Digital Asset Treasury (DAT) preferred shares into onchain programmable yield. The protocol offers two tokens:

- **apxUSD**: A synthetic dollar that Apyx describes as backed by an overcollateralized basket of low-volatility, variable-rate DAT preferred shares. It does NOT pay yield directly to holders and serves as the protocol's primary liquidity and collateral layer.
- **apyUSD**: A yield-bearing ERC-4626 vault token. Users deposit apxUSD and receive apyUSD, which accrues yield through a rising exchange rate (non-rebasing) funded by dividends from the underlying DAT preferred share portfolio.

**Collateral**: The basket consists of preferred shares from publicly-traded companies plus a cash/equivalents buffer:
- **STRC** (Strategy Inc Variable Rate Series A Perpetual Preferred Stock, $100 par value, Nasdaq-listed), held at Alpaca and as onchain STRCx
- **SATA** (Strive Inc Variable Rate Series A Perpetual Preferred Stock, Nasdaq-listed) is an eligible basket asset, but the [July–September 2026 Wolf reports](#reserve-attestations) show a **$0 SATA balance** on every report date, and the October report has no SATA line.
- **Preferred stock derivatives**: first attested in the [October 2026 Wolf report](#reserve-attestations) at **$46.50M (37% of attested investments)** on October 31. The instruments, counterparties, and venues are not named. Wolf values them using "observable pricing inputs from markets with relatively less trading activity than the underlying".

Apyx states that the collateral is dynamically rebalanced based on issuer concentration limits, liquidity needs, and overcollateralization requirements.

### Can Holders Lose Money?

Yes. apxUSD is intended to trade near $1, but it is not backed by onchain stablecoins or cash-equivalents. Its backing is an offchain and tokenized portfolio of DAT preferred shares. If those preferred shares fall in value, dividends are cut, custody fails, reserves are misreported, or liquid secondary markets dry up, apxUSD can trade below $1 and holders can lose principal.

This has already happened twice. **apxUSD traded below par from early June 2026**, reaching a daily low of ~$0.75 in late June after a record STRC drawdown. It recovered to ~$0.99 by October but never held above $0.995. A second leg down began on November 15 and reached a daily mark of **$0.931 on November 21**. It traded at **$0.977 on November 30, 2026 (−2.3%)**. See *Historical Track Record*.

Holders also depend on a **2-of-4 Apyx Safe that holds ~36.9M of unbacked apxUSD inventory** (see *Critical Permission Paths and Weakest Link*). Accountable excludes that balance from the supply that reserves back. If it entered circulation without matching reserves, backing per circulating token would fall by roughly a quarter.

apyUSD inherits the same risk because it is redeemable into apxUSD. Its exchange rate can rise in apxUSD terms while the USD value of apxUSD itself falls. The apyUSD exit takes 3–20 days and carries a fee of up to ~2.6%, which can delay or penalize exits during stress.

**Key metrics (November 30, 2026):**
- apxUSD market price: **$0.977** — 2.3% below par ([DefiLlama](https://coins.llama.fi/prices/current/ethereum:0x98a878B1CD98131b271883b390F68d2c90674665))
- apxUSD Total Supply (Ethereum): **~258.57M** (supply cap 750M). DefiLlama's [stablecoin tracker](https://defillama.com/stablecoin/apxusd) reports ~$252.6M circulating across five chains.
- Accountable Proof of Reserves (November 30, 14:16 UTC): **$119.27M asset reserves / $120.68M circulating supply = 98.83% collateralization**; redemption value **$0.9785** ([dashboard](https://accountable.apyx.fi/), [API](https://api.accountable.apyx.fi/dashboard)). Protocol-held inventory ($67.31M) and protocol-owned liquidity ($70.58M) are excluded from circulating supply. Together they are **53.3% of total supply**.
- Chainlink [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) feed: **0.990809** (last updated November 29, 2026, 21:52 UTC); low of 0.936992 on November 20
- Base supply: ~9.62M apxUSD and ~0.21M apyUSD via Chainlink CCIP
- BNB Chain supply: ~2.69M apxUSD via Chainlink CCIP ([token](https://bscscan.com/token/0x6b3788fd6604bbf03c5378d24e57bb334baad4af))
- Solana supply: ~6.63M apxUSD via Chainlink CCIP ([mint](https://solscan.io/token/HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe)). Its mint authority includes an Apyx Squads vault (threshold 3, six voting members) with **no time lock**, outside the CCIP path (see *Solana Mint Authority*).
- Monad supply: ~0.78M apxUSD via Chainlink CCIP ([token](https://monadscan.com/address/0x3d78455e22d5dd49709ec135a59cb1c5a87ac3c6))
- apyUSD vault totalAssets: ~129.53M apxUSD; exchange rate: ~1.4669 apxUSD per apyUSD
- apyUSD exit queue ([UnlockReceipt](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237)): **~10.34M apxUSD** escrowed for pending unlocks
- Curve apxUSD-USDC v3 Pool: **3.17M apxUSD + 0.96M USDC** ([pool](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c)); **99.98%** of LP is held by the Apyx 2-of-4 Liquidity Safe. A 1M apxUSD sale clears ~15.6% below par. The original Curve pool remains drained (~$5.8K).
- Uniswap V4 PoolManager: ~10.26M apxUSD, of which ~10.08M is a single one-sided Guardian Safe position above the market price (an ask, not bid-side depth)
- Listed on CoinGecko
- Chains: Ethereum, Base, BNB Chain, Solana, and Monad via Chainlink CCIP
- Protocol launched: February 18, 2026 (~285 days ago)

**Links:**

- [Protocol Website](https://apyx.fi/)
- [Protocol Documentation](https://docs.apyx.fi)
- [apxUSD Overview](https://docs.apyx.fi/product-overview/apxusd-overview)
- [apyUSD Overview](https://docs.apyx.fi/product-overview/apyusd-overview)
- [Blog - Introducing Apyx](https://blog.apyx.fi/introducing-apyx/)
- [Post-Mortem: The STRC Drawdown & the apxUSD Price Movement (June 8, 2026)](https://blog.apyx.fi/post-mortem/)
- [Apyx 2.0: Redemption Value & Total Collateralization (June 15, 2026)](https://blog.apyx.fi/apyx-2-0-redemption-value-total-collateralization-evolution-of-the-dividend-backed-dollar/)
- [Introducing aptUSD (September 1, 2026)](https://blog.apyx.fi/introducing-aptusd/)
- [APYX TGE Update (September 23, 2026)](https://blog.apyx.fi/apyx-tge-update/)
- [Audits Page](https://docs.apyx.fi/resources/audits)
- [Third-Party Attestation Page](https://docs.apyx.fi/collateral-and-custody/third-party-attestation)
- [Custody Overview](https://docs.apyx.fi/collateral-and-custody/custody-overview)
- [Transparency](https://docs.apyx.fi/collateral-and-custody/transparency)
- [Accountable Dashboard methodology](https://docs.apyx.fi/collateral-and-custody/accountable-dashboard)
- [Unlocking (apyUSD exit)](https://docs.apyx.fi/technical-overview/unlocking)
- [Accountable Proof-of-Reserves Dashboard](https://accountable.apyx.fi/)
- [DefiLlama stablecoin tracker](https://defillama.com/stablecoin/apxusd)
- [Accountable DVN Registry](https://dvn.accountable.capital/v1/stats)
- [Curve Pool (original, drained)](https://www.curve.finance/dex/ethereum/pools/0xe1b96555bbeca40e583bbb41a11c68ca4706a414)
- [Curve apxUSD-USDC v3 Pool](https://www.curve.finance/dex/ethereum/pools/0x6f63deedc9870d6c16fc644c6654748352cdc87c)
- [Chainlink APXUSD / USD Exchange Rate feed](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5)
- [CoinGecko](https://www.coingecko.com/en/coins/apxusd)
- [GitHub - evm-contracts](https://github.com/apyx-labs/evm-contracts)

## Contract Addresses

### Core Contracts (Ethereum)

| Contract | Address | Type |
|----------|---------|------|
| apxUSD (Proxy) | [`0x98a878B1CD98131b271883b390F68d2c90674665`](https://etherscan.io/address/0x98a878B1CD98131b271883b390F68d2c90674665) | ERC-20, UUPS Proxy |
| apxUSD (Implementation, current) | [`0xdd71fd677fde2ed2579a3c45204f41a11016ccb4`](https://etherscan.io/address/0xdd71fd677fde2ed2579a3c45204f41a11016ccb4) | ApxUSD (upgraded) |
| apyUSD (Proxy) | [`0x38eeb52f0771140d10c4e9a9a72349a329fe8a6a`](https://etherscan.io/address/0x38eeb52f0771140d10c4e9a9a72349a329fe8a6a) | ERC-4626 Vault, UUPS Proxy |
| apyUSD (Implementation, current) | [`0xfd616567ecc1607f61073951a1e822f7315bb112`](https://etherscan.io/address/0xfd616567ecc1607f61073951a1e822f7315bb112) | ApyUSD. Set May 27, 2026 (block 25188571) via [`0x4e5b…696d`](https://etherscan.io/tx/0x4e5b0a6da667cef27e23745f7fd217baa6242b6365ad18b894720cbfb3b4696d). Adds `burnWithAssets`, `denyList`, `feeWallet`, `redeemForMinAssets`, `getCCIPAdmin`. |
| AccessManager | [`0xe167330e2eac88666de253e9607c6d9ae0ca2824`](https://etherscan.io/address/0xe167330e2eac88666de253e9607c6d9ae0ca2824) | OpenZeppelin AccessManager |
| MinterV0 | [`0x2c36e1adfaa80ee0324b04cc814f5207bb7ba76e`](https://etherscan.io/address/0x2c36e1adfaa80ee0324b04cc814f5207bb7ba76e) | Mint Strategy (EIP-712) |
| ApxUSDRateOracle (Proxy) | [`0xa2ef2e7bf32248083e514a737259f3785ea8d37d`](https://etherscan.io/address/0xa2ef2e7bf32248083e514a737259f3785ea8d37d) | Curve Pool Oracle, UUPS Proxy |
| ApxUSDRateOracle (Implementation, current) | [`0x26ea4a9099b4da41b2d0e7e9874a29104d8bb17f`](https://etherscan.io/address/0x26ea4a9099b4da41b2d0e7e9874a29104d8bb17f) | Rate oracle (upgraded) |
| LinearVestV0 | [`0x0d62b4cc02b4b51ed19ddf41d7a7979cf394c99f`](https://etherscan.io/address/0x0d62b4cc02b4b51ed19ddf41d7a7979cf394c99f) | Yield vesting for apyUSD; `vestingPeriod() = 2,419,200s` (28-day linear) since September 2026 |
| YieldDistributor | [`0xdbca79adc13a0fa6f921d5cf5b3fae2b8a739c2a`](https://etherscan.io/address/0xdbca79adc13a0fa6f921d5cf5b3fae2b8a739c2a) | Distributes yield to vesting |
| AddressList | [`0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa`](https://etherscan.io/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa) | Whitelist/Deny List. Wired into apxUSD, apyUSD, and UnlockToken — see *Deny List* under Centralization. |
| UnlockReceipt (Proxy) | [`0x9bf51f33955ec70f87c4b5c49441815589043237`](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237) | **Live apyUSD exit queue.** Soulbound ERC-721 ("apxUSD Unlock Receipt") set via `apyUSD.setUnlockReceipt`; every apyUSD `withdraw`/`redeem` escrows apxUSD here. Holds **~10.34M apxUSD**. UUPS proxy, implementation [`0x54f1…b982`](https://etherscan.io/address/0x54f1c7ffe10bc392f08ae9432a7e21a6e86bb982) (`UnlockReceipt`, verified). Fee curve: 2.5% while elapsed ≤ 3 days (not claimable before then), decaying to 0% at 20 days, curvature 0.75; code caps the fee at 5% and durations at 90 days. `getTargetAdminDelay` is **0**. |
| UnlockToken (legacy) | [`0x93775e2dfa4e716c361a1f53f212c7ae031bf4e6`](https://etherscan.io/address/0x93775e2dfa4e716c361a1f53f212c7ae031bf4e6) | Original apyUSD Unlock Token (`unlockingDelay() = 1,728,000s` = 20 days). Still returned by `apyUSD.unlockToken()` but holds only ~188 apxUSD; the current implementation routes exits through the UnlockReceipt. |
| Fee Wallet | [`0x6F93635F2A1C19b4F7f1BD9BA655F6A073C629Dc`](https://etherscan.io/address/0x6F93635F2A1C19b4F7f1BD9BA655F6A073C629Dc) | Recipient of the apyUSD unlocking fee and UnlockReceipt claim fees; settable via `setFeeWallet` (role 24, 3-day delay). Holds ~67.6K apxUSD. |
| ConvertToAssetsPublisher | [`0xe94ef9a42ef06a224aaff9f0e74e616183a5213e`](https://etherscan.io/address/0xe94ef9a42ef06a224aaff9f0e74e616183a5213e) | Verified; deployed October 14, 2026. `vault()` = apyUSD; `publish()` is gated to role 61 (two EOAs) and sends the vault's onchain conversion rate to receiver [`0x967b…6104`](https://etherscan.io/address/0x967b4167F015feED7F855904a132f043F25E6104). Callers cannot set the published value. |
| CommitToken (apxUSD) | [`0x17122d869d981d184118b301313bcd157c79871e`](https://etherscan.io/address/0x17122d869d981d184118b301313bcd157c79871e) | CT-apxUSD |
| CommitToken (LP) | [`0xdfc3cf7e540628a52862907dc1ab935cd5859375`](https://etherscan.io/address/0xdfc3cf7e540628a52862907dc1ab935cd5859375) | CT-apxUSDUSDC |
| OrderDelegate | [`0x5c697433e214b1a6d7a2ddd4cdca1505c98f75f1`](https://etherscan.io/address/0x5c697433e214b1a6d7a2ddd4cdca1505c98f75f1) | Minting Delegate |
| Mint Pass-Through | [`0xcca1af4d4afccc113d7682fbec1c5888f9b7f7b8`](https://etherscan.io/address/0xcca1af4d4afccc113d7682fbec1c5888f9b7f7b8) | Apyx-controlled hop contract: `asset()` returns apxUSD; `authority()` returns the Apyx AccessManager. Balance is currently 0 apxUSD. |
| Chainlink APXUSD / USD Exchange Rate | [`0x651b101f72f82630cf59c68e6ee4305afbd3b1f5`](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) | Chainlink `EACAggregatorProxy` (18 decimals), deployed April 23, 2026. Apyx describes it as the onchain NAV publication. Read at 1.000000; the price-bounded peg contracts below use it as their reference price. |
| Peg-liquidity contract (unverified) | [`0xc42c921e05e335768878de6484ef0767443845d7`](https://etherscan.io/address/0xc42c921e05e335768878de6484ef0767443845d7) | Deployed August 7, 2026. Getters: `POOL()` = Curve v3 pool, `navOracle()` = the Chainlink feed above, `WITHDRAW_DESTINATION()` = Guardian Safe. Operator role 42 is held by EOA [`0x2a55dd001195eee92aeb8983dccedf1700a077b0`](https://etherscan.io/address/0x2a55dd001195eee92aeb8983dccedf1700a077b0). **Holds 0 apxUSD and 0 USDC** at the snapshot. |
| CoW Protocol order contract (unverified) | [`0xda6977ebdd0ad90c93be11c48fff9950123ef997`](https://etherscan.io/address/0xda6977ebdd0ad90c93be11c48fff9950123ef997) | Deployed October 1, 2026. EIP-1271 order signer for [GPv2Settlement](https://etherscan.io/address/0x9008d19f58aabd9ed0d60971565aa8510560ab41): `BASE()` = apxUSD, `QUOTE()` = USDC, `BASE_ORACLE()` = the Chainlink feed, `ORACLE_STALENESS_THRESHOLD()` = 90,000s, `MAX_ORDER_TTL()` = 3,600s. Role 43 (EOA [`0x58209e67a777132efaaac2d6959d9fa6de330df1`](https://etherscan.io/address/0x58209e67a777132efaaac2d6959d9fa6de330df1)) signs orders; `withdrawReceiver()` is the Liquidity Safe. **Holds 0 apxUSD and 0 USDC** at the snapshot. A predecessor, [`0x2ab07a623a2fe2dce950f1a9012de8f201b4d512`](https://etherscan.io/address/0x2ab07a623a2fe2dce950f1a9012de8f201b4d512), also holds 0. |
| apxUSD→USDC redemption contracts (unverified) | [`0xf91732f47665e6b4e32490f077c1c9c5ea0763e7`](https://etherscan.io/address/0xf91732f47665e6b4e32490f077c1c9c5ea0763e7) (November 16) and [`0xebef87e7e8b3f006193007ea5d7d48e3e7ef934e`](https://etherscan.io/address/0xebef87e7e8b3f006193007ea5d7d48e3e7ef934e) (November 17) | Inferred from selectors and getters: `redeem` / `requestRedemption` / `executeRedemption` are gated to role 1001 (four EOA/7702 addresses). Each pays USDC at a price read from a wrapper oracle ([`0x2772…2ff6`](https://etherscan.io/address/0x2772ef9366cb5673a6b136a6213eddfeb68c2ff6) reads 0.9810; [`0x351e…0a02`](https://etherscan.io/address/0x351ecec37d68607cae5b448fb533f1fb01690a02) reads 0.9910) bounded by `minPrice` 0.95 and `maxPrice` 1.00, with `maxStaleness` 90,000s. Redeemed apxUSD goes to the Liquidity Safe. `setDiscount` and `heartbeat` on the second contract are gated to role 72 (an EOA). **No apxUSD has flowed through either contract**; the second holds ~1,806 USDC. Target admin delay is 0 on both. |

### Cross-Chain Contracts

| Contract | Address | Type |
|----------|---------|------|
| apxUSD (Base) | [`0xd993935e13851dd7517af10687ec7e5022127228`](https://basescan.org/address/0xd993935e13851dd7517af10687ec7e5022127228) | Base deployment of apxUSD |
| apyUSD (Base) | [`0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa`](https://basescan.org/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa) | Base deployment of apyUSD |
| Base AccessManager | [`0x8AFDE6a90d2396A64eB97e8E69e7548289f78A1D`](https://basescan.org/address/0x8AFDE6a90d2396A64eB97e8E69e7548289f78A1D) | AccessManager returned by Base token `authority()` |
| apxUSD (BNB Chain) | [`0x6b3788fd6604bbf03c5378d24e57bb334baad4af`](https://bscscan.com/token/0x6b3788fd6604bbf03c5378d24e57bb334baad4af) | BNB Chain apxUSD representation; ~2.69M supply at the snapshot; `getCCIPAdmin()` returns the Guardian Safe |
| apxUSD (Monad) | [`0x3d78455e22d5dd49709ec135a59cb1c5a87ac3c6`](https://monadscan.com/address/0x3d78455e22d5dd49709ec135a59cb1c5a87ac3c6) | Monad representation (ERC1967 proxy); ~780,983 supply; `authority()` = Monad AccessManager [`0x5f48…6edc`](https://monadscan.com/address/0x5f48866016eb8735a2ea450e66314828bdde6edc). Remote pool [`0x3633…e786`](https://monadscan.com/address/0x363332b186a4afce7a754a49f34d1543aec5e786) is a `BurnMintTokenPool 1.6.1` whose `owner()` is `0xf986…3cE2`. See *Remote-chain admin paths*. |
| apxUSD (Solana) | [`HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe`](https://solscan.io/token/HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe) | Solana mint returned by `getRemoteToken(124615329519749607)` (decoded from bytes32); remote pool config [`AuWWEJVQFesgLLZtbjFTR3wne35tqxWfdoC4zhBdkHPe`](https://solscan.io/account/AuWWEJVQFesgLLZtbjFTR3wne35tqxWfdoC4zhBdkHPe) (PDA `ccip_tokenpool_config` of token-pool program [`41FG…MGVB`](https://solscan.io/account/41FGToCmdaWa1dgZLKFAjvmx6e6AjVTX7SVRibvsMGVB)). Supply **6,634,305.68** (6 decimals). Mint authority is the SPL-Token **1-of-2 multisig** [`pVrU…zkRE`](https://solscan.io/account/pVrU5baovRPoQfaqHMvB1E1HdQvx6dBBFvheN8MzkRE). Its signers are the pool's `ccip_tokenpool_signer` PDA [`DNJ8…CqS`](https://solscan.io/account/DNJ8S3C93eeKS7cTG6uMDX5QTp22b4pjAcYxc4vFrCqS) and the Apyx Squads vault [`5CcT…J1CG`](https://solscan.io/account/5CcTTUPtSxF1iB5d2fGR7gYHbUBHL1orwzbuZdQGJ1CG). The freeze authority is that same Squads vault. |
| Apyx Solana Squads multisig | [`4RkAx…RMp5`](https://solscan.io/account/4RkAxZdhbLKxTi3G7okdMG7xqBZPi9QfemDUtHgZRMp5) | Squads v4, **threshold 3**, `time_lock = 0`, no config authority. It now has **9 members**: 6 with vote permission and 3 proposer-only (7 members with 6 voters at the October 5 snapshot). Vault 0 is [`5CcT…J1CG`](https://solscan.io/account/5CcTTUPtSxF1iB5d2fGR7gYHbUBHL1orwzbuZdQGJ1CG), which has executed `SetChainRateLimit` on the Solana CCIP pool. **The six voters are unchanged:** the only config transactions since the October snapshot (slot 453,623,391) were two `AddMember` actions with proposer-only permission, executed October 6 and November 2. A spending limit lets one key withdraw 0.1 SOL per day from the vault to itself, which is a gas top-up. The vault holds ~329,119 apxUSD and 35,000 USDC, and has deposited into Kamino and Exponent. |
| Ethereum CCIP LockReleaseTokenPool | [`0x0e9cA42Bc60bE25F9A67f52173067Cc0Bb405BB5`](https://etherscan.io/address/0x0e9cA42Bc60bE25F9A67f52173067Cc0Bb405BB5) | Escrows canonical apxUSD (**~19.73M** at the snapshot) and maps CCIP routes to the Base, BNB Chain, Solana, and Monad remote tokens; `owner()` = Guardian Safe; `getRebalancer()` = zero address |

**Bridge / interoperability:** Apyx uses **Chainlink CCIP** with a lock/release model on Ethereum. The Ethereum TokenAdminRegistry maps apxUSD to the LockReleaseTokenPool above. Its onchain `getSupportedChains()` returns four selectors, resolved through Chainlink's [chain-selectors registry](https://github.com/smartcontractkit/chain-selectors): Base `15971525489660198786`, BNB Chain `11344663589394136015`, **Solana mainnet `124615329519749607`**, and **Monad mainnet `8481857512324358265`**. `getRemoteToken` maps each selector to the remote token listed above. Canonical apxUSD is escrowed on Ethereum, and remote tokens are bridged representations. Inbound and outbound rate limits are enabled on every lane:

| Lane | Outbound bucket | Inbound bucket |
|------|-----------------|----------------|
| Base | 5M | 5M |
| BNB Chain | 5M | **0.1M** (was 5M on October 5) |
| Solana | 5.5M | 2M |
| Monad | 2M | 2M |

Each bucket refills to capacity in about a day. The pool owner and the BNB token's `getCCIPAdmin()` are both the Guardian Safe. **Escrow reconciles:** Ethereum escrow of 19,730,220.37 apxUSD matches Base (9,621,139.42) + BNB Chain (2,693,791.03) + Solana (6,634,305.68) + Monad (780,982.92) = 19,730,219.05 to within ~1.32 apxUSD. The Solana and Monad reads came a few minutes after the Ethereum block.

The pool owner can also take the escrow directly. `setRebalancer` is `onlyOwner` with no delay, and the rebalancer can call `withdrawLiquidity` for any amount. A fork of the snapshot block confirmed that the Guardian Safe can set itself as rebalancer and withdraw the full ~19.73M in two transactions. The remote tokens would then have no Ethereum backing.

#### Solana Mint Authority

The Solana apxUSD mint can be minted by **either** the CCIP pool signer PDA **or** the Apyx Squads vault (SPL multisig, 1 of 2 required). The Squads multisig requires 3 of its 6 voting members and has `time_lock = 0`. This is a mint path that bypasses CCIP, the Ethereum AccessManager, MinterV0's delays, and the 750M Ethereum supply cap. Tokens minted this way would have no Ethereum escrow behind them. If bridged back to Ethereum, they would release real escrowed apxUSD at the expense of other remote holders. That path is bounded by the Ethereum pool's Solana **inbound rate limit**: a 2M bucket refilling at ~23.15 apxUSD/s (~2M/day), set by the Ethereum pool owner (Guardian Safe). It is also bounded by the escrow itself (~19.73M, ~7.6% of supply). Ethereum apxUSD supply cannot be created this way. The Squads vault also holds the **freeze authority** over every Solana apxUSD account. Escrow still reconciled at the snapshot, so no excess Solana mint was visible.

#### Remote-chain admin paths

The Base, BNB Chain, and Monad tokens are `BridgedApyxToken` UUPS proxies. `mint`, `burn`, and `burnFrom` accept only the address stored by `setCCIPPool`, which currently equals each chain's CCIP pool (Base [`0x49b5…24B2`](https://basescan.org/address/0x49b577E70Fd22B482aaA94c3799F41f3443C24B2), BNB [`0xFD95…9C49`](https://bscscan.com/address/0xFD957D7E27D239da5455b82303b2F618f73a9C49), Monad [`0x3633…e786`](https://monadscan.com/address/0x363332b186a4AFCe7a754A49F34D1543AEC5e786)). Each pool's `owner()` is `0xf986…3cE2`. **At that address on Base, BNB Chain, and Monad there is a different Safe from the Ethereum Guardian: a 3-of-6** whose six signers are all Ethereum Admin/Guardian signers. Role holders were replayed from `RoleGranted`/`RoleRevoked` on Base ([AccessManager](https://basescan.org/address/0x8AFDE6a90d2396A64eB97e8E69e7548289f78A1D), 629 events) and Monad ([AccessManager](https://monadscan.com/address/0x5F48866016eB8735a2Ea450E66314828BDDE6eDc), 56 events, Etherscan API). BNB Chain was checked with `hasRole` only.

| Chain | ADMIN_ROLE holder | `setCCIPPool` / `upgradeToAndCall` | Delays | Instant mint path |
|-------|-------------------|------------------------------------|--------|-------------------|
| Base | Admin Safe address (4-of-6, same signers as Ethereum) | role 25 (3-of-6 Safe, 7-day execution delay) | Target-admin delay 3 days, but **role-grant delays are 0 for roles 0–25** | **Yes:** ADMIN grants itself role 25 with zero execution delay, then calls `setCCIPPool` |
| BNB Chain | 3-of-6 Safe at `0xf986…3cE2` (no Safe at the Admin address) | **role 0** | **Target-admin delay 0; role-grant delays 0** | **Yes:** ADMIN calls `setCCIPPool` or `upgradeToAndCall` directly |
| Monad | 3-of-6 Safe at the Admin address | role 25 (7-day execution delay) | Target-admin delay 3 days; role-grant delays 7 days for roles 21–25 | No; at least 3 days |

Both instant paths were confirmed on forks of the snapshot blocks: after re-pointing `setCCIPPool` to the admin Safe, a `mint` of 1M apxUSD to an arbitrary address succeeded on Base and on BNB Chain. A Safe that mints this way can dilute that chain's holders up to the supply cap (100M on Base, 200M on BNB), which the same admin can raise. Bridging the minted tokens back releases Ethereum escrow only up to the Ethereum pool's inbound buckets: 5M/day from Base and 0.1M/day from BNB Chain. The Ethereum pool owner (4-of-7) sets those buckets.

### Governance & Multisig Contracts

| Contract | Address | Configuration |
|----------|---------|---------------|
| Admin Safe (current) | [`0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96`](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96) | **4-of-6** Gnosis Safe, current holder of ADMIN_ROLE (0 exec delay). Granted 2026-03-20. Owner set and threshold unchanged since October 5. |
| Guardian/Upgrader Safe (former Admin) | [`0xf9862efc1704ac05e687f66e5cd8c130e5663ce2`](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2) | **4-of-7** Gnosis Safe; owner set and threshold unchanged since October 5 (raised from 3-of-6 on August 31, 2026 in tx [`0xd7692f06…5aae`](https://etherscan.io/tx/0xd7692f068fd795bae4418b828087e0e86c3cc85ad102af25a2717176f87f5aae)). It holds role 2 (MinterV0 `requestMint`/`executeMint`, 0 delay), role 24 (UPGRADER for apxUSD/apyUSD, 3-day exec delay), role 21 (PAUSER and apyUSD `setUnlockReceipt`, 0 delay), role 22 (UNPAUSER, 4-hour delay), role 23 (apxUSD `setSupplyCap`, 1-day delay), role 25 (7-day delay), role 7 (YIELD_OPERATOR, 0 delay), and operational roles 31/44/52/54/82/92/102/112. It owns the Ethereum CCIP token pool and holds ~3.22M apxUSD and ~3.39M apyUSD. |
| Operations Safe | [`0x37b0779a66edc491df83e59a56d485835323a555`](https://etherscan.io/address/0x37b0779a66edc491df83e59a56d485835323a555) | 3-of-6 Gnosis Safe; unchanged. No AccessManager roles. Holds **323,909 STRCx**, down from 713,088 on October 5 (see *Collateralization*). |
| Liquidity Safe (label inferred) | [`0xe6f8ad24367c1038ad1ce15af72a62408ba33c46`](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46) | **2-of-4** Gnosis Safe created May 25, 2026 by an Admin Safe signer; two of its four owners are also Admin Safe owners. Owner set unchanged. It holds **~36.89M apxUSD**, ~3.08M apyUSD, 0 USDC, and **99.98% of the Curve v3 LP**. It is the `withdrawReceiver()` of the CoW order contract and the `redemptionReceiver()` of both redemption contracts. No AccessManager roles. |
| Third-Party Safe | [`0x81f5d98ea5acf65640ce8bb68aa8449b7c304c50`](https://etherscan.io/address/0x81f5d98ea5acf65640ce8bb68aa8449b7c304c50) | 2-of-3 Gnosis Safe; holds ~101K apxUSD and ~0.99M apyUSD (5.79M apyUSD on October 5). |
| New-product minter Safe | [`0xfcf041a869c9da123e0f01f35dc7bf7591079223`](https://etherscan.io/address/0xfcf041a869c9da123e0f01f35dc7bf7591079223) | 3-of-6 Gnosis Safe granted role 82 (`GP_MINTER_ROLE`) on November 28. No apxUSD roles or balance. |

### Liquidity Contracts

| Contract | Address | Type |
|----------|---------|------|
| Curve apxUSD/USDC Pool (original) | [`0xe1b96555bbeca40e583bbb41a11c68ca4706a414`](https://etherscan.io/address/0xe1b96555bbeca40e583bbb41a11c68ca4706a414) | CurveStableSwapNG; drained (~4,391 apxUSD + ~1,382 USDC) |
| Curve apxUSD-USDC v3 Pool | [`0x6f63deedc9870d6c16fc644c6654748352cdc87c`](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c) | CurveStableSwapNG (A = 100, fee 0.20%), created July 30, 2026. Holds ~3.17M apxUSD + ~0.96M USDC. The Liquidity Safe owns 99.98% of the LP. |
| Uniswap V4 Pool Manager | [`0x000000000004444c5dc75cb358380d2e3de08a90`](https://etherscan.io/address/0x000000000004444c5dc75cb358380d2e3de08a90) | Uniswap V4 singleton holding ~10.26M apxUSD. The balance aggregates all pools and includes out-of-range positions, so it is an upper bound on inventory rather than executable depth. |

### Onchain Backing References

| Contract | Address | Type |
|----------|---------|------|
| STRCX (Strategy PP Variable xStock) | [`0x1aad217b8f78dba5e6693460e8470f8b1a3977f3`](https://etherscan.io/token/0x1aad217b8f78dba5e6693460e8470f8b1a3977f3) | Tokenized STRC preferred share (Payward / xStocks line). Ethereum total supply 1,723,042; Apyx Operations Safe holds **323,909 (~18.8%)**. This gives partial onchain visibility into the STRC component of apxUSD backing. |

### Shared AccessManager: alqUSD / aptUSD and New Product Families

Apyx launched [aptUSD](https://blog.apyx.fi/introducing-aptusd/) on September 1, 2026. Apyx describes aptUSD as a Treasury-backed yield token whose accounting asset is alqUSD. Both are governed by the **same AccessManager and Admin Safe** as apxUSD.

On November 24, 2026, four more product families were registered on the same AccessManager: **gpUSD, inUSD, robotUSD, and cfoUSD**. Each has a token, a yield wrapper, an unlock queue, a minter contract, and a yield distributor, with roles 81–84, 91–94, 101–104, and 111–114. Their targets carry a 3-day target-admin delay and 1–3-day role-grant delays. All four tokens have **zero supply** at the snapshot. Their minter roles do not map to `apxUSD.mint`.

| Contract | Address | Notes |
|----------|---------|-------|
| alqUSD (Proxy) | [`0x15c91ebccb2c659b3a208214a103cbcb9d5f9671`](https://etherscan.io/address/0x15c91ebccb2c659b3a208214a103cbcb9d5f9671) | `ApxUSD` implementation code, [`0x7263…7125`](https://etherscan.io/address/0x7263857e9c0f59eb33e3cd9a130cb46827d97125); supply ~5.10M, cap 100M |
| aptUSD (Proxy) | [`0x093df218d70ea6036afa26704a1c70d12010b908`](https://etherscan.io/address/0x093df218d70ea6036afa26704a1c70d12010b908) | `ApyUSD` implementation code, [`0x8971…9bc2`](https://etherscan.io/address/0x8971851e204b525009416268cda59a9e21ef9bc2); `asset()` = alqUSD; supply ~2.10M |
| MinterV0 (alqUSD) | [`0xcbaf4ac85710bc0b678de6a25b33eed85fd1ca15`](https://etherscan.io/address/0xcbaf4ac85710bc0b678de6a25b33eed85fd1ca15) | Role 51 (1-hour exec delay); role 51 is the only role mapped to `alqUSD.mint(address,uint256,uint256)`. It holds no apxUSD mint role (role 4 was granted and then revoked in tx [`0x4d8e…6a7e`](https://etherscan.io/tx/0x4d8e37233ada3d9c82ac5bd0a734908a8b8461945a4ee73cd2ba426c6f816a7e)). |
| ApyxCollateralRatioOracleV1 / ApyxRedemptionOracle | [`0x8dcc40a043d79b93e542cf14e89fe4532a545341`](https://etherscan.io/address/0x8dcc40a043d79b93e542cf14e89fe4532a545341) / [`0xd2b39946f642fbb7db2cd5a817bf6a3f387b60f9`](https://etherscan.io/address/0xd2b39946f642fbb7db2cd5a817bf6a3f387b60f9) | UUPS proxies; ADMIN_ROLE-only `pushRound`. One round each, set to 1.0 on August 28, 2026. No apxUSD contract was found to read them. |

There is no verified mechanical path from alqUSD/aptUSD into apxUSD backing. The new MinterV0 cannot call `apxUSD.mint`, and the Wolf/Accountable reserve figures cover apxUSD. The shared exposure is governance: a compromise of the Admin Safe or AccessManager would affect both product families.

### On-Chain Verification (Etherscan, November 30, 2026)

All core contracts are **verified on Etherscan**. Implementations of apxUSD, apyUSD, and the rate oracle are unchanged since May 27, 2026:

| Contract | Etherscan Name | Verified | Proxy |
|----------|---------------|----------|-------|
| apxUSD | ERC1967Proxy → ApxUSD (impl) | Yes | Yes (UUPS) |
| apyUSD | ERC1967Proxy → ApyUSD (impl) | Yes | Yes (UUPS) |
| UnlockReceipt | ERC1967Proxy → UnlockReceipt (impl) | Yes | Yes (UUPS) |
| AccessManager | AccessManager | Yes | No |
| MinterV0 | MinterV0 | Yes | No |
| ApxUSDRateOracle | ERC1967Proxy → ApxUSDRateOracle (impl) | Yes | Yes (UUPS) |
| LinearVestV0 | LinearVestV0 | Yes | No |
| ConvertToAssetsPublisher | ConvertToAssetsPublisher | Yes | No |
| Peg-liquidity contract ([`0xc42c…45d7`](https://etherscan.io/address/0xc42c921e05e335768878de6484ef0767443845d7)) | — | **No** | No |
| CoW order contracts ([`0xda69…f997`](https://etherscan.io/address/0xda6977ebdd0ad90c93be11c48fff9950123ef997), [`0x2ab0…d512`](https://etherscan.io/address/0x2ab07a623a2fe2dce950f1a9012de8f201b4d512)) | — | **No** | No |
| Redemption contracts ([`0xf917…63e7`](https://etherscan.io/address/0xf91732f47665e6b4e32490f077c1c9c5ea0763e7), [`0xebef…934e`](https://etherscan.io/address/0xebef87e7e8b3f006193007ea5d7d48e3e7ef934e)) and price wrappers ([`0x2772…2ff6`](https://etherscan.io/address/0x2772ef9366cb5673a6b136a6213eddfeb68c2ff6), [`0x351e…0a02`](https://etherscan.io/address/0x351ecec37d68607cae5b448fb533f1fb01690a02)) | — | **No** | No |

The core apxUSD/apyUSD contracts were compiled with Solidity 0.8.30 using OpenZeppelin v5.5.0. The peg-liquidity, CoW order, and redemption contracts are AccessManager-governed, but their source is not verified on Etherscan. Their behaviour above is inferred from public getters and bytecode selectors only. At the snapshot they hold no apxUSD and ~1.8K USDC in total.

## Audits and Due Diligence Disclosures

### Audit History

| # | Firm | Date | Scope | Report |
|---|------|------|-------|--------|
| 1 | **Quantstamp** | Feb 2026 | APX USD Stablecoin | [Certificate](https://certificate.quantstamp.com/full/apx-usd-stablecoin/2a5be074-3d9f-49e7-aa08-46fb5f1e5bd6/index.html) |
| 2 | **Zellic** | Mar 2026 | Apyx Stablecoin | [Report (PDF)](https://github.com/Zellic/publications/blob/master/Apyx%20Stablecoin%20-%20Zellic%20Audit%20Report.pdf) |
| 3 | **Certora** | Mar 2026 | apxUSD (formal verification) | [Report](https://www.certora.com/reports/apyx-apxusd) / [PDF](https://github.com/Certora/SecurityReports/blob/main/Reports/2026/03_02_2026_Apyx_apxUSD.pdf) |
| 4 | **Quantstamp** | Apr 2026 | apxUSD / apyUSD bridged token | [Certificate](https://certificate.quantstamp.com/full/apyx-apx-usd-apy-usd-bridged-token/22bc8135-312c-452d-b885-754645a97076/index.html) |
| 5 | **Halborn** | Jun 10–15, 2026 | `ApyUSD.sol` and `UnlockReceipt.sol` (commit `ff159377`) | [Report](https://www.halborn.com/audits/apyx/smart-contract-assessment-02a20a) |

**Notes:**
- **Certora**: Published March 3, 2026. **14 total findings: 1 High severity (fixed and confirmed), 4 Medium, 9 Low/Informational.** Notable: M-01 flagged the backing model as entirely trust-based with no onchain verification. Repo tag `audit/2026-01-19-certora` confirms.
- **Halborn**: 10 findings (0 Critical, 0 High, 1 Medium solved, 2 Low solved, 7 Informational with 3 solved and 4 acknowledged). One finding recommends checking that a new receipt's `vault()` and `asset()` match before `setUnlockReceipt` assigns it.
- All five audits are listed with direct links on the [Apyx docs audits page](https://docs.apyx.fi/resources/audits). None covers the unverified peg-liquidity, CoW order, or redemption contracts.

### Reserve Attestations

| Period | Report Dates | Opinion Date | Latest Attested Assets | Standard / Opinion | Link |
|--------|--------------|--------------|-------------------------|--------------------|------|
| **March 2026** | March 24 and 31 | April 14 | $52,988,762 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#march-2026) |
| **April 2026** | April 9 and 30 | May 18 | $133,927,390 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#april-2026) |
| **May 2026** | May 5 and 31 | June 17 | $302,457,888 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#may-2026) |
| **June 2026** | June 17 and 30 | July 22 | $193,307,068 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#june-2026) |
| **July 2026** | July 20 and 31 | August 12 | $170,847,984 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#july-2026) |
| **August 2026** | August 13 and 31 | September 11 | $168,458,777 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#august-2026) |
| **September 2026** | September 15 and 30 | October 13 | $130,593,979 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#september-2026) |
| **October 2026** | October 28 and 31 | November 10 | $124,834,238 | AICPA examination; fairly stated in all material respects | [PDF section](https://docs.apyx.fi/collateral-and-custody/third-party-attestation#october-2026) |

**Notes:**
- The March–June PDFs were fetched through Chromium/Playwright on August 3, 2026. The July and August PDFs were downloaded on October 5, 2026. The September and October PDFs were downloaded directly from the GitBook file links on November 30, 2026, returned HTTP 200 `application/pdf`, and were read in full. All eight are Independent Accountant's Reports conducted under AICPA attestation standards to obtain reasonable assurance; Wolf opines that management's assertions are fairly stated in all material respects.
- Scope is narrower than proof of solvency: the opinions cover the reported assets' existence, ownership, custody, and valuation at two dates per month. They do not opine on apxUSD liabilities or collateral coverage. The July–September management reports are titled *Monthly Securities Balance Attestation* and are limited to STRC, SATA, and STRCx. The October report is retitled *Monthly Investments Balance Attestation*. Cash and cash-equivalent balances are outside the attested figures in all four.
- **The October report adds "Preferred Stock Derivatives" as a new attested category.** On October 31: STRC at Alpaca `$5,296,020`, onchain STRCx `$73,041,031`, and preferred stock derivatives **`$46,497,187` (37.2%)**, totaling `$124,834,238`. The report does not name the instruments, counterparties, or venues. It says the term "describes the nature of these investment products and is not intended to indicate their classification for accounting purposes". It values them using "observable pricing inputs from markets with relatively less trading activity than the underlying and the observable closing market prices of the underlying reference securities". The assertion places assets at "financial institutions, brokerages and exchanges, and on chain wallets". No Apyx blog post, doc page, or third-party report found by November 30 names the instruments. [TID Research](https://tidresearch.com/reports/apxusd/) notes the October scope includes derivatives without describing them. Hyperliquid's `xyz:STRC` perpetual market had ~142K contracts of open interest (~$14.1M at a $98.82 mark), well below $46.5M, and none of the Apyx EOAs checked hold positions there. **TODO**: the instruments, counterparties, margin terms, and leverage remain undisclosed.
- Alpaca-held STRC fell from `$66.4M` (August 31) to `$35.4M` (September 30) and `$5.3M` (October 31). Onchain STRCx fell from `$102.1M` to `$95.2M` and then `$73.0M`.
- The reporting entity is **Preference Foundation** (or one of its subsidiaries). Securities are valued at observable closing market prices on each report date. Onchain STRCx is valued at the underlying STRC close because the STRCx market is thinly traded.
- The April–October reports name **Alpaca** as the U.S. brokerage holding offchain STRC/SATA. **SATA is `$0` on every July–September report date**, and the October report has no SATA column. The bank/custodian for cash and cash-equivalent balances is not named.
- **Onchain STRCx wallets.** The Operations Safe held 323,909 STRCx at the snapshot, worth ~$31.9M at DefiLlama's $98.36 STRCx mark and well below the `$73.0M` attested on October 31. Since October 5 the Operations Safe sent **397,347 STRCx** between October 23 and November 20 (e.g. [`0x169e…39f6`](https://etherscan.io/tx/0x169e7c1e590e1b38f0b789d14ec5e074622cdda2f082ba833a87746625c239f6)) to EOA [`0x72f9…8219`](https://etherscan.io/address/0x72f9ff713d4b5879e4debc0ede6791a9ffcb8219). That EOA forwards STRCx from several senders to EOA [`0x5f7a…a2ad`](https://etherscan.io/address/0x5f7a4c11bde4f218f0025ef444c369d838ffa2ad), which is outside the attested set. **The remaining attested STRCx is in the 3-of-6 Safe [`0x7860…52d1`](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1)**, whose signers do not overlap the other Apyx Safes. On October 31 ([block 26,316,188](https://etherscan.io/block/26316188)) it held 40,020 STRCx and the Operations Safe 696,801. Together that is 736,821 STRCx, or $73.04M at the $99.13 STRC close, matching Wolf's `$73,041,031` within ~$40. At the snapshot this Safe holds 488,802 STRCx and 5.20M apxUSD.
- Eight consecutive monthly reports confirm the publication cadence through October, with opinions issued 10–22 days after month-end. On that lag the November report would be due by around December 22.
- Docs mention a cash/short-term Treasuries buffer, but this review did not find a public breakdown of where those cash-equivalent assets are held, whether cash is bank cash, brokerage sweep cash, money-market exposure, Treasury bills/notes, or another instrument, nor maturity/WAM details for the Treasuries component.
- The protocol's target or minimum overcollateralization requirement is not publicly disclosed. Accountable publicly reports the current ratio, which was 98.83% at this snapshot.

### Accountable Data Verification

| Provider | Mechanism | Status | Evidence |
|----------|-----------|--------|----------|
| **Accountable** | Data Verification Network / Proof-of-Reserves dashboard | Live since **April 23, 2026**; `frequency = live`; `connectors = 3`; `verifiability = 4`; `oracle = chainlink` | [Accountable Dashboard](https://accountable.apyx.fi/) / [DVN registry](https://dvn.accountable.capital/v1/stats) |

**Notes:**
- Accountable's registry lists Apyx as a `por` integration for ticker `apxUSD`, with API URL `https://api.accountable.apyx.fi/dashboard`, dashboard URL `https://accountable.apyx.fi`, and `oracle = chainlink`. The registry field indicates Accountable data is delivered through Chainlink, which is consistent with the [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) feed. During the November drawdown the feed tracked Accountable's collateral ratio closely: 0.936992 on November 20 against a 93.84% daily ratio, and 0.945249 on November 22 against 94.52%. Chainlink's [feed registry](https://reference-data-directory.vercel.app/feeds-mainnet.json) lists it as a `custom` exchange-rate feed (aggregator [`0x4e03…943D`](https://etherscan.io/address/0x4e03320eF44B5112C02010121ae82c1dC951943D)) with a **0.2% deviation threshold and a 24-hour heartbeat**. **The feed never answered above 1.000000** in any of its 116 rounds from October 5 to November 30, including October 1–11 when the daily ratio was above 100% (101.68% peak), so it is **capped at 1.0**. Below the cap it matched the dashboard when it moved: 0.999683 on October 18 (99.93%) and 0.997636 on October 20 (99.76%). It still read 1.0 on several days when the daily ratio was 96–99% (for example October 29 and November 3–13). The upstream formula is not documented by Apyx or Chainlink, and Chainlink's feed page blocked automated access.
- [Apyx announced](https://telemetr.io/en/channels/3567636548-apyx_announcements/posts) that Accountable provides third-party assurance on reserves with near-real-time visibility into outstanding supply, reserve composition, collateral coverage, and cross-platform distribution.
- **Live data retrieved on November 30, 2026 at 14:28 UTC (API timestamp 14:16 UTC)** (direct HTTPS request with browser headers): the API returned `$119,269,723.63` of asset reserves against `$120,676,523.53` of circulating supply. That gives a `0.988342` collateral ratio and `net = -$1,406,799.89`, and the API reports a `$0.9785` redemption value. The response separately reported `$67,311,615.60` of inventory and `$70,583,786.19` of protocol-owned liquidity. Including those categories produced `$257,165,125.42` of total reserves against `$258,571,925.31` total supply, which matches onchain Ethereum `totalSupply()`. Accountable marked the snapshot `verifiability = 100` and included Nitro-enclave attestation material, a signed merkle root, and zk proofs over the liability and collateral data.
- The API identities reconcile: asset reserves equal STRC (`$99,944,377.38`) plus Cash & Equivalents (`$19,321,584.46`) plus Other (`$3,761.79`), while circulating supply equals total supply less inventory and protocol-owned liquidity. The displayed collateral ratio is asset reserves divided by circulating supply. **The API has no derivatives category.** Apyx's [dashboard methodology](https://docs.apyx.fi/collateral-and-custody/accountable-dashboard) defines only STRC, SATA, Cash & Equivalents, and Other, so the `$46.5M` of preferred stock derivatives Wolf attested on October 31 is presumably reported inside "STRC". The API has no address- or connector-level breakdown, and the dashboard frontend calls only `/dashboard`, so the mapping cannot be checked.
- **Coverage trend (API daily timeline):** asset-reserve coverage peaked at 101.68% on October 1. It has been **below 100% on every daily point from October 12** (98.39%) through the snapshot. It fell to 95.41% on November 18 and **93.84% on November 20**, then recovered to 98.5–99.1% from November 23. Over October 5 – November 30, circulating supply fell from ~176.54M to ~120.68M, and inventory plus POL rose from ~$125.9M to **~$137.9M (53.3% of total supply)**. Asset reserves cover **46.1% of total supply**. The coverage ratio depends on treating that protocol-held apxUSD as non-circulating.
- **Burns retired inventory, not circulating supply.** Ethereum supply fell by 43.90M through onchain burns since October 5: 37.40M by the Guardian Safe in nine burns (largest 15.0M on [November 18](https://etherscan.io/tx/0x08aa756681bb93c7600e591ea2090fb8097b7146e3e5e9cc742a637665f2ac30)) and 6.50M through `apyUSD.burnWithAssets` calls on November 19 ([`0x84c4…97b2`](https://etherscan.io/tx/0x84c4101ed179e7ceff37a78e737f19ad9479746f36a9608628b5c1fcbf2097b2), [`0xe64d…71cb`](https://etherscan.io/tx/0xe64d4d7a7739324c8d5c5238f40141fd86c3a42bc57ea6eb6b57f1f0cb7a71cb)). The November 18–19 burns of ~21.5M coincide with a ~21.6M fall in reported inventory, so they removed protocol-held supply. No apxUSD was minted between the two snapshots.
- **Onchain reconciliation of inventory and POL (~$137.9M).** Apyx publishes no wallet list, so holders were rebuilt from every apxUSD, apyUSD, and UnlockReceipt `Transfer` since deployment (298,590 / 145,058 / 2,974 events; balances match `balanceOf`). LP positions were valued from pool state at the snapshot block. ~**$97.2M (70%)** is identified:

  | Holder | apxUSD-equivalent | Composition |
  |--------|-------------------|-------------|
  | Liquidity Safe 2-of-4 | ~44.58M | 36.89M apxUSD; 3.08M apyUSD; Curve v3 LP (3.17M apxUSD side) |
  | Guardian Safe 4-of-7 (Ethereum) | ~39.28M | 3.22M apxUSD; 3.39M apyUSD; ~100% of the Curve apyUSD/apxUSD pool [`0xe41b…26b7`](https://etherscan.io/address/0xe41be7b340f7c2eda4da1e99b42ee1b228b526b7) (7.51M apxUSD + 5.55M apyUSD); Uniswap V4 position (10.08M apxUSD, one-sided); Pancake V3 positions (4.07M apxUSD + 0.27M apyUSD); Royco senior tranche (~0.61M apyUSD) |
  | STRCx Safe 3-of-6 [`0x7860…52d1`](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1) | ~5.20M | apxUSD |
  | Guardian-address Safe on Base / BNB Chain | ~4.12M / ~1.42M | apxUSD |
  | Third-Party Safe 2-of-3 | ~1.56M | 0.10M apxUSD; 0.99M apyUSD |
  | Operator EOA [`0x7a27…54e9bc`](https://etherscan.io/address/0x7a27f9586d0895f045b80b3fb1d9d6ef4d54e9bc) (role 1001) | ~0.71M | UnlockReceipt positions |
  | Solana Squads vault | ~0.33M | apxUSD (plus Kamino and Exponent positions, not valued) |

  The remaining **~$40.7M is not reconciled** (**TODO**). No identified Apyx address holds Morpho or material Pendle positions; candidates are the Solana Kamino/Exponent positions, Base Aerodrome/Uniswap pools, and wallets with no link to known Apyx Safes. Roughly 86% of the identified balance sits in the 2-of-4 Liquidity Safe and the 4-of-7 Guardian Safe.
- The remaining methodological limitation is valuation, not availability. The API does not expose source-level timestamps or explain whether STRC/SATA coverage uses last-traded prices, broker/custodian marks, modeled fair values, bid-side liquidation marks, or another source when Nasdaq is closed.

**How Accountable works (as understood from public materials):**
- [Accountable](https://docs.accountable.capital/accountable-documentation/data-verification-network-dvn) is a third-party data-verification provider. Its system connects to data sources, ingests reserve/liability data, and publishes a dashboard/API for proof-of-reserves or proof-of-solvency reporting.
- Accountable's public DVN registry assigns Apyx `verifiability = 4`, `connectors = 3`, and `frequency = live`. In Accountable's own verification-level model, level 3 is direct connector-based data sourcing, level 4 adds secure-enclave based verification (hardware-level attestation such as SGX/Nitro), and level 5 is zkTLS. Therefore, the Apyx integration should be treated as a live third-party connector/enclave verification system, **not** as a fully onchain or fully zkTLS-backed proof.
- For Apyx, the live dashboard compares token liabilities/outstanding supply against offchain reserve assets and shows reserve composition and collateral coverage. Its API `supply_split` itemizes Ethereum only (equal to total supply). Remote supply is therefore counted through the Ethereum CCIP escrow, and route-level Base/BNB/Solana reconciliation is not available there.

**Trustworthiness assessment:**
- **Useful and materially better than self-reporting.** The live Accountable dashboard and public JSON API are independently inspectable and introduce a data-verification layer between attestations. This is sufficient to clear the framework's unverifiable-reserves gate.
- **Inventory/POL classification is self-defined.** The 98.83% ratio excludes ~$137.9M of Apyx-held apxUSD from liabilities. That treatment holds only while the inventory stays with Apyx and does not enter circulation without matching reserves. On a total-supply basis, asset reserves cover 46.1% of supply. The remaining reserve categories are protocol-held apxUSD and liquidity positions rather than external assets. The largest identified block, ~36.9M apxUSD, sits in a 2-of-4 Safe (see *Critical Permission Paths and Weakest Link*).
- **Not trustless.** Accountable does not make the preferred-share collateral onchain, does not by itself enforce minting limits, and does not remove the need to trust the completeness of connected accounts, custody setup, connector configuration, enclave implementation, and Accountable's own operations.
- **Not a substitute for formal attestation/audit.** The Wolf & Company attestation remains important because it is an examination-level accounting opinion. Accountable is best treated as continuous monitoring evidence.

### On-Chain Complexity

The architecture is moderately complex:
- **UUPS Proxy Pattern**: apxUSD, apyUSD, and ApxUSDRateOracle all use ERC-1967 UUPS upgradeable proxies
- **AccessManager**: Centralized role-based access control (OpenZeppelin AccessManager) governs all contracts
- **Two-Step Minting**: EIP-712 signed orders → AccessManager-scheduled execution with rate limiting
- **Yield Distribution**: YieldDistributor → LinearVestV0 (28-day linear vesting) → apyUSD vault
- **Exit Queue**: the UnlockReceipt contract escrows apxUSD for apyUSD exits behind a 3-day minimum and a declining fee curve

### Bug Bounty

**No active bug bounty program found.** Searches across Immunefi, Sherlock, Cantina, HackerOne, and Safe Harbor found no listing. On November 30, 2026, `immunefi.com/bug-bounty/apyx` returned 404, Cantina returned "Bounty not found", and the docs have no bug-bounty page. This is a notable gap.

## Historical Track Record

- **Time in Production**: apxUSD proxy deployed February 18, 2026 (block [24481772](https://etherscan.io/tx/0xfb528661b410cce683a1ee40b49a5249dbd677e8304a102927bc6639486f450b)). In production for **~285 days** as of November 30, 2026, or about 9.4 months.
- **GitHub Repository**: [`apyx-labs/evm-contracts`](https://github.com/apyx-labs/evm-contracts) — public Foundry repo. Contains all core contract source code, comprehensive test suite (invariant tests, audit-remediation tests), Slither CI. No license specified. The Halborn audit names a private `evm-contracts-private` repository for `ApyUSD.sol` and `UnlockReceipt.sol`.
- **TVL History**: No DefiLlama protocol page (`api.llama.fi/protocol/apyx-apxusd` returns 400), but DefiLlama's [stablecoin tracker](https://defillama.com/stablecoin/apxusd) lists apxUSD at ~$252.6M circulating across Ethereum, Base, BNB Chain, Solana, and Monad. Listed on CoinGecko. Based on onchain data (November 30, 2026):
  - Ethereum apxUSD `totalSupply`: **~258.57M** (supply cap 750M)
  - Base supply: ~9.62M apxUSD and ~0.21M apyUSD
  - BNB Chain supply: ~2.69M apxUSD
  - Solana supply: ~6.63M apxUSD
  - Monad supply: ~0.78M apxUSD
  - apyUSD vault totalAssets: ~129.53M apxUSD
  - UnlockReceipt (apyUSD exit queue): ~10.34M apxUSD
  - Curve v3 pool: ~3.17M apxUSD + ~0.96M USDC; original Curve pool ~$5.8K
  - Guardian/Upgrader Safe: **~3.22M apxUSD + ~3.39M apyUSD**, 0 USDC
  - Liquidity Safe: **~36.89M apxUSD + ~3.08M apyUSD** + 99.98% of Curve v3 LP
  - Operations Safe: ~1 apxUSD, holds **323,909 STRCx (~18.8% of Ethereum STRCx supply)** as onchain backing
  - Third-Party Safe: ~101K apxUSD, ~0.99M apyUSD
- **Supply History**: ~13M at launch → ~67M on March 26 → ~175M on April 19 → ~306.86M on May 7 → ~524.66M peak (late May/June) → ~312.07M on August 1 → ~302.47M on October 5 → **~258.57M on November 30**. The contraction from peak was executed through onchain `burn`/`burnFrom` calls. Since October 5 the burns have mostly retired protocol inventory (see *Accountable Data Verification*).
- **Incidents**: **Two depeg episodes: June 2026 and November 2026 (below).** No exploit, realized custody loss, or smart-contract failure was identified. Accountable asset-reserve coverage of circulating supply was above 100% only from September 20 to about October 11. It has been below 100% since, with a low of 93.84% on November 20 and 98.83% at this snapshot.
- **Peg Stability**: **Broken in early June 2026, partly recovered, broken again in mid-November.** apxUSD traded at $0.881 on August 1, crossed $0.95 in mid-August, and spent October 5 – November 14 between $0.973 and $0.996 without holding above $0.99. It fell to a daily mark of **$0.931 on November 21** and was $0.977 on November 30 (−2.3%). Note that Curve `get_virtual_price()` is *not* a peg measure. It is a cumulative LP-share accumulator that only rises with fee accrual and cannot fall during a depeg, so peg quality must be read from market price.

### June 2026 Depeg

The protocol's first major stress event, documented by Apyx in a [post-mortem published June 8, 2026](https://blog.apyx.fi/post-mortem/). Prices below are DefiLlama daily marks for [`0x98a878B1…4665`](https://coins.llama.fi/chart/ethereum:0x98a878B1CD98131b271883b390F68d2c90674665).

| Date | Event | apxUSD |
|------|-------|--------|
| Late May 2026 | BTC falls ~30% in a month, ~20% in a week. STRC declines from par to **$90.38** — its largest drawdown on record. | ~$1.00 |
| ~Jun 1–3 | apxUSD trades below NAV; deepest wicks occur overnight while Nasdaq is closed. | **$0.90** |
| Jun 1–5 | Guardian Safe withdraws ~88% of its Curve LP (40,890,164 → <10,000,000 by block [25252968](https://etherscan.io/block/25252968)). | ~$0.90 |
| Jun 8 | Post-mortem published. Partial recovery as redemptions are processed. | ~$0.96 |
| Jun 15 | [Apyx 2.0](https://blog.apyx.fi/apyx-2-0-redemption-value-total-collateralization-evolution-of-the-dividend-backed-dollar/) announced — redemption value and total collateralization model. | ~$0.96 |
| Jun 26–29 | Second leg down; daily low **$0.749** (−25%). | **$0.75** |
| Jul 6 | Guardian Safe's remaining Curve LP goes to 0 (block [25474518](https://etherscan.io/block/25474518)). | ~$0.88 |
| Jul 30 | Curve apxUSD-USDC v3 pool [created](https://etherscan.io/tx/0x54cba1d2047ad9fd74a965ed23b4ac76376788d87b54eae6154845193d353705). The Liquidity Safe holds 99.98% of its LP at the November 30 snapshot. | ~$0.88 |
| Aug 1 | Discount persists; 8+ weeks without recovery to par. | **$0.881** |
| Aug 7 | Peg-liquidity contract [`0xc42c…45d7`](https://etherscan.io/address/0xc42c921e05e335768878de6484ef0767443845d7) deployed against the Curve v3 pool and the Chainlink NAV feed. | ~$0.93 |
| Aug 21–25 | Recovery through $0.95; Accountable coverage reaches 98.8%. | ~$0.95–0.97 |
| Sep 16 | Chainlink [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) reaches 1.000000. Sampled rounds show it as low as 0.798653 on June 26. | ~$0.97 |
| Sep 20 | Accountable asset-reserve coverage first exceeds 100% (100.49%). | ~$0.98 |
| Oct 1 | CoW Protocol order contract [`0xda69…f997`](https://etherscan.io/address/0xda6977ebdd0ad90c93be11c48fff9950123ef997) deployed. | ~$0.99 |
| Oct 5 | Accountable coverage 100.70%, redemption value $0.9984. | **$0.988** |
| Oct 12 | Accountable coverage falls below 100% (98.39%) and stays below for the rest of the observed window. | ~$0.99 |

### November 2026 Drawdown

A second leg down followed four weeks of trading just below $0.99. Apyx had not published a blog post or post-mortem about it by November 30; the blog's latest post is the [September 23 TGE update](https://blog.apyx.fi/apyx-tge-update/). Prices are DefiLlama daily marks.

| Date | Event | apxUSD |
|------|-------|--------|
| Oct 22 | MinterV0 rate limit lowered from 50M to **10M apxUSD per 24h** (Guardian Safe, scheduled October 16, executed in tx [`0x300f…59d47b`](https://etherscan.io/tx/0x300fd3b92d0a50f882bb25a910cbe7ef77cf8b045c495cc0e89ff2440059d47b)). | ~$0.99 |
| Oct 23 – Nov 20 | Operations Safe sends 397,347 STRCx to an unattributed EOA; Wolf's October 31 report shows Alpaca STRC down to $5.3M and $46.5M in new preferred stock derivatives. | — |
| Nov 10 | Peak of the inter-episode range. | $0.996 |
| Nov 15–17 | Decline begins. | ~$0.98 |
| Nov 16–17 | Two unverified apxUSD→USDC redemption contracts deployed (unused at the snapshot). | ~$0.985 |
| Nov 18 | Guardian Safe burns 15.0M apxUSD of inventory; Accountable coverage 95.41%. | $0.986 |
| Nov 19–20 | Chainlink NAV feed falls to 0.955 and then 0.937; Accountable coverage 93.84% on November 20. | $0.96 → $0.95 |
| Nov 21 | Daily low. | **$0.931** |
| Nov 23 | Coverage back to 98.51%; Chainlink feed 0.984. | $0.949 |
| Nov 30 | Snapshot: coverage 98.83%, redemption value $0.9785, Chainlink feed 0.9908. Curve v3 holds 3.17M apxUSD against 0.96M USDC. | **$0.977** |

This episode differs from June in one respect. The Accountable ratio and the Chainlink NAV feed both fell below 0.94, so the reserve-side reporting moved with the market price instead of lagging it. Apyx's own reserve marks fell, not only the market price. **The decline tracks STRC, which tracked BTC:** BTC fell from ~$75.3K on November 10 to ~$58.8K on November 21 (−22%, [DefiLlama](https://coins.llama.fi/chart/coingecko:bitcoin)). STRC's Nasdaq close fell from $99.91 on November 13 to **$93.60 on November 20** (intraday low $93.03), then recovered to $98.30 on November 23 ([Nasdaq](https://www.nasdaq.com/market-activity/stocks/strc/historical)). The 93.84% coverage low on November 20 matches STRC's $93.60 close. Apyx has not disclosed whether the derivative positions or any sales realized losses.

**Root causes** (Apyx's own accounting, in the post-mortem):
1. **Collateral shock** — STRC, the majority of the backing basket, fell to $90.38 as BTC sold off. Apyx notes STRC is ~80% retail-held, which thinned liquidity into the decline.
2. **Overnight/weekend liquidity gap** — the deepest dislocations occurred while US equity markets were closed. The protocol could neither sell STRC nor confidently bid apxUSD without knowing where STRC would open. This is the structural TradFi/DeFi mismatch flagged as an inferred stress path in the prior assessment; it materialized as described.
3. **Transparency dashboard displayed an incorrect NAV** — a bug in the STRCX pricing feed caused the public dashboard to show a *higher* NAV than the team's internal figures. Users transacted against wrong reserve data during the most critical window. Apyx also notes the Accountable dashboard grouped POL and inventory into "Cash & Equivalents," which led external analysts to misread collateral composition.
4. **Operational plumbing** — mint/redeem is manual by design (multisig, time delays, daily caps); the coordination required exceeded what the setup could deliver at the pace of the event.
5. **POL withdrawal** — the Guardian Safe removed the bulk of the only permissionless exit venue during the drawdown (see *Protocol-Owned Liquidity*).

**What held**: Apyx states that the protocol remained solvent throughout and that reserves exceeded the market value of circulating supply. Accountable's August 3 snapshot reported a 92.24% asset-reserve ratio, consistent with redemption below par rather than full dollar backing during the discount. The current API does not retroactively prove every reserve mark during the June event. Independently observable outcomes are narrower: the apyUSD/apxUSD redemption rate did not decline; the unlock window remained active; and the apyUSD/apxUSD Morpho market saw no STRC-driven liquidations because its oracle is the redemption rate rather than spot or DEX price. Apyx also reports that redemptions were processed proportionally across the asset basket.

**Why recovery took four months**: no deep onchain pool remained for arbitrage, direct apxUSD redemption is permissioned and priced at redemption value, and the separate apyUSD exit can take up to 20 days. Apyx 2.0's explicit redemption-value model means the market prices forward STRC drawdown risk into apxUSD rather than treating $1 as a floor. STRC itself traded around **$84 (−16% below par)** by [July 1, 2026](https://blog.apyx.fi/strategy-strc-everyones-wrong-but-were-right/). The price converged as reserve coverage rebuilt toward 100%, circulating supply contracted to ~176.5M, and Apyx re-seeded protocol-owned venues. These were the new Curve v3 pool, a Chainlink-NAV-bounded peg contract, and CoW Protocol orders. The recovery therefore again rests on **issuer-controlled liquidity**, the same property that failed in June. By November 30 the peg and CoW contracts had been emptied, and the Curve v3 pool was skewed to 77% apxUSD. Apyx's [TGE update](https://blog.apyx.fi/apyx-tge-update/) (September 23, 2026) postponed the APYX token launch, citing STRC's drawdown as having "revealed gaps we needed to close".

### Ethereum apxUSD Supply Distribution

Snapshot at block [26,528,600](https://etherscan.io/block/26528600) (November 30, 2026), supply ~258.57M:

| Holder | Balance | % of Supply |
|--------|---------|-------------|
| apyUSD Vault (`totalAssets`) | ~129.53M apxUSD | ~50.1% |
| Liquidity Safe ([`0xe6f8…3c46`](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46)) | ~36.89M apxUSD | ~14.3% |
| CCIP LockReleaseTokenPool (escrow for Base/BNB/Solana/Monad) | ~19.73M apxUSD | ~7.6% |
| UnlockReceipt (apyUSD exit queue) | ~10.34M apxUSD | ~4.0% |
| Uniswap V4 PoolManager | ~10.26M apxUSD | ~4.0% |
| Guardian/Upgrader Safe ([`0xf986…3ce2`](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2)) | ~3.22M apxUSD | ~1.2% |
| Curve apxUSD-USDC v3 Pool | ~3.17M apxUSD | ~1.2% |
| CommitToken (CT-apxUSD) | ~1.27M apxUSD | ~0.5% |
| CoW order, peg-liquidity, and redemption contracts | 0 | 0% |
| Curve Pool (original) | ~4,391 apxUSD | <0.01% |
| Admin Safe (4-of-6) | 0 | 0% |
| Operations Safe | ~1 apxUSD (holds 323,909 STRCx) | <0.01% |
| Third-Party Safe | ~101K apxUSD (holds ~0.99M apyUSD) | ~0.04% |
| Curve apyUSD/apxUSD pool (Guardian Safe owns ~100% of LP) | ~7.51M apxUSD | ~2.9% |
| Pendle SY-apxUSD [`0x4f11…b3fc`](https://etherscan.io/address/0x4f116ee5bcd227d1a1c4f57918d694a4abe7b3fc) | ~10.17M apxUSD | ~3.9% |
| STRCx Safe 3-of-6 [`0x7860…52d1`](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1) | ~5.20M apxUSD | ~2.0% |
| Pancake V3 pools (mostly Guardian Safe positions) | ~4.10M apxUSD | ~1.6% |
| Morpho Blue | ~3.96M apxUSD | ~1.5% |
| Other (users, smaller pools, etc.) | ~13.1M | ~5.1% |

Notes: the apyUSD vault row is `totalAssets()`, which includes apxUSD held directly by the vault **plus** vested apxUSD claimable from LinearVestV0 — it is not purely a token balance. The original Curve pool was drained by the Guardian Safe in two stages: ~88% of the LP between June 1 and June 5, 2026, and the remainder by July 6 (LP balance 40,890,164 → 0).

Base apxUSD totalSupply is ~9,621,139, Base apyUSD totalSupply is ~214,735, BNB Chain apxUSD supply is ~2,693,791, Solana supply is ~6,634,306 (public RPC), and Monad supply is ~780,983 (Etherscan API). These are claims on the CCIP escrow row above, not additional Ethereum supply. Together they match the Ethereum escrow to within ~1.32 apxUSD. Accountable's `supply_split` still itemizes Ethereum only, so this reconciliation is not published by Apyx.

## Funds Management

### Minting & Redemption

**Minting apxUSD**: **Permissioned, no onchain collateral required.** Minting creates tokens without any backing asset transfer in the transaction. The `ApxUSD.mint()` function only checks that the caller has the authorized mint role and that `totalSupply` does not exceed `supplyCap` — then calls `_mint(to, amount)`. **No `transferFrom`, no collateral deposit, no onchain proof of backing.** The collateral relationship is offchain and is checked after the fact through Accountable's live feed and Wolf's periodic examination reports rather than enforced atomically at mint.

Minting uses EIP-712 structured data signing via MinterV0 with onchain safeguards including per-order limits, rate limits, execution delay, and nonce-based replay protection.

**Minting roles (verified onchain November 30, 2026; full AccessManager `RoleGranted`/`RoleRevoked` history replayed and confirmed with `hasRole`):**
- **MinterV0** ([`0x2c36e1adfaa80ee0324b04cc814f5207bb7ba76e`](https://etherscan.io/address/0x2c36e1adfaa80ee0324b04cc814f5207bb7ba76e)): Holds role 1 (60-second execution delay) and role 4 (**4-hour execution delay**). `getTargetFunctionRole(apxUSD, mint(address,uint256,uint256))` = 4, so the 4-hour path is the live apxUSD mint gate. MinterV0's `requestMint` and `executeMint` are gated to role 2, held only by the Guardian Safe (0 delay). Role 31 can call `cancelMint` during the 4-hour window.
- **Mint limits**: `rateLimit()` = **10M apxUSD per 86,400s**, lowered from 50M on October 22, 2026. `maxMintAmount()` = 50M per order. `setRateLimit` is role 24 (3-day delay) and `setMaxMintAmount` role 23 (1-day delay). No apxUSD was minted between October 5 and the snapshot.
- On August 26, 2026, role 4 was granted to the alqUSD MinterV0 [`0xcbaf…ca15`](https://etherscan.io/address/0xcbaf4ac85710bc0b678de6a25b33eed85fd1ca15) and revoked on August 27 in tx [`0x4d8e…6a7e`](https://etherscan.io/tx/0x4d8e37233ada3d9c82ac5bd0a734908a8b8461945a4ee73cd2ba426c6f816a7e), before its 3-day grant delay elapsed. MinterV0 is the only current holder of roles 1 and 4.
- **Current Admin Safe** ([`0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96`](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96)): Holds ADMIN_ROLE with 0 execution delay. `getRoleGrantDelay` is 3 days for roles 1, 2, and 4, and `getTargetAdminDelay` is 3 days on apxUSD and MinterV0. The admin therefore cannot instantly create a new **minter** path (on a fork of the snapshot block, an immediate attempt to remap `apxUSD.upgradeToAndCall` reverted because the 3-day delay requires a scheduled operation).
- **Pre-minted inventory**: Apyx holds ~$137.9M of apxUSD and apyUSD as Accountable "Inventory" and "POL", which reserves do not cover. Moving that balance into circulation needs only a Safe transaction, with none of the mint path's delays or rate limits (see *Critical Permission Paths and Weakest Link*).
- **Solana (remote) mint**: the Solana apxUSD mint authority is a 1-of-2 SPL multisig. Its signers are the CCIP pool signer PDA and an Apyx Squads vault (threshold 3, six voting members, `time_lock = 0`; see *Solana Mint Authority*). It cannot create Ethereum apxUSD, but it can mint Solana apxUSD that could release up to the ~19.73M Ethereum escrow at the Solana inbound rate limit (~2M/day).
- **Supply cap**: `setSupplyCap` on apxUSD is gated to role 23, held by the Guardian Safe with a 1-day execution delay. The cap is 750M.

General users acquire apxUSD through secondary markets (Curve, Uniswap, CoW Protocol).

**Minting apyUSD**: **Permissionless** -- any user can deposit apxUSD into the ERC-4626 vault to receive apyUSD. No KYB/KYC required (certain jurisdictions restricted via frontend).

**Redeeming apyUSD → apxUSD**: The current apyUSD implementation routes every `withdraw`/`redeem` through the [UnlockReceipt](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237) (verified source, audited by Halborn in June 2026):
1. apyUSD shares are burned immediately and the exchange rate locks. The vault charges `unlockingFee()` = **0.1%** up front to the [Fee Wallet](https://etherscan.io/address/0x6F93635F2A1C19b4F7f1BD9BA655F6A073C629Dc).
2. The vault escrows the apxUSD in the UnlockReceipt and mints the owner a **soulbound NFT** for that position. `receiver` must equal `owner`.
3. The NFT is claimable after **3 days** (`minDuration` 259,200s). The claim fee is 2.5% up to day 3 and decays to 0% at **20 days** (`maxDuration` 1,728,000s, curvature 0.75). The fee goes to the Fee Wallet.
- The combined schedule is therefore about **2.6% at day 3, falling to 0.1% at day 20**. Apyx's [Unlocking docs](https://docs.apyx.fi/technical-overview/unlocking) describe a 3.5% → 0.1% schedule and still show the legacy UnlockToken flow; onchain parameters are authoritative.
- Each unlock is a separate NFT, so queuing more does not reset earlier positions.
- `setFeeCurve` is role 21 (Guardian Safe, **0 delay**). `FeeCurveLib` caps the fee at 5% and the window at 90 days, so the Guardian Safe can instantly raise the fee on **existing** receipts to 5% or extend their wait to 90 days.
- `apyUSD.setUnlockReceipt` is also role 21 (0 delay). Swapping the receipt affects only exits started afterwards, but a malicious receipt would receive those exits' apxUSD.
- `redeemForMinAssets` and `withdrawForMaxShares` let a redeemer bound the conversion at request time.

**Redemption value (Apyx 2.0)**: Following the June depeg, Apyx [announced a redemption-value and total-collateralization model](https://blog.apyx.fi/apyx-2-0-redemption-value-total-collateralization-evolution-of-the-dividend-backed-dollar/) (June 15, 2026). Redemption is priced off protocol-computed redemption value rather than an implicit $1, which means whitelisted redeemers can be paid **below par** when collateral marks are below par. This is a design change to the exit path and a contributor to why the market prices apxUSD below $1 rather than treating par as a floor. Apyx states in its [TGE update](https://blog.apyx.fi/apyx-tge-update/) that NAV "was published onchain throughout via Chainlink". The matching onchain artifact is the [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) feed. It is consumed by Apyx's peg-liquidity and CoW order contracts as their reference price. The new redemption contracts read wrapper oracles that publish on the same rounds (0.9910 and 0.9810 at the snapshot). This review did not identify it as an input to apxUSD, MinterV0, or apyUSD. The feed reads 0.990809 while Accountable's `redemption_value` is 0.9785. Direct apxUSD mint/redeem remains permissioned and largely offchain.

**Onchain apxUSD→USDC redemption (deployed, unused).** Two unverified contracts deployed on November 16–17 would let role-1001 addresses redeem apxUSD for USDC at the wrapper oracle price, bounded to 0.95–1.00. Redeemed apxUSD goes to the Liquidity Safe. Role 1001 is held by four addresses with a 0-second grant delay, so this is a whitelist rather than a public exit. No apxUSD had been redeemed through either contract at the snapshot, and the second holds only ~1,806 USDC. It is not scored as an exit path.

### Accessibility

- **apxUSD deposits (into Morpho, Curve, etc.)**: Permissionless
- **apxUSD minting/redemption**: Permissioned (whitelisted entities only)
- **apyUSD deposits**: Permissionless
- **apyUSD redemptions**: Permissionless but subject to the 3-day minimum, the declining claim fee (full value after 20 days), and the deny list
- **Geographic restrictions**: US, EU, EEA, and sanctioned jurisdictions restricted

### Collateralization

- **Backing**: Preferred shares from publicly-traded DAT companies, preferred stock derivatives, and a documented cash/short-term Treasuries buffer. STRC is held offchain at Alpaca and onchain as STRCx; SATA was $0 on every July–September Wolf report date. Accountable's November 30 snapshot reports **98.83% asset-reserve coverage of circulating supply**, with $99.94M "STRC", $19.32M cash & equivalents, and $3.8K other. The redemption value is **$0.9785** and the shortfall is ~$1.41M (Accountable `net`). Coverage was above 100% only from September 20 to about October 11, and fell to 93.84% on November 20.
- **Collateral quality**: Variable-rate perpetual preferred shares and derivatives on them. These are equities (not stablecoins or crypto assets). They sit subordinated to debt obligations in the capital structure. The preferred shares have dividend adjustment mechanisms that theoretically stabilize their price near par value. Asset reserves are **~83.8% "STRC"**, a single issuer, and ~16.2% cash/equivalents. Of the $124.8M Wolf attested on October 31, only **$5.3M was STRC at Alpaca**; $73.0M was onchain STRCx and **$46.5M (37%) was preferred stock derivatives** whose instruments and counterparties are undisclosed and which Wolf values partly from less-traded markets.
- **Cash & equivalents**: Apyx docs state that the backing includes cash and short-term Treasuries as a liquidity/volatility buffer, but do **not** publicly specify the exact instruments, allocation, maturity profile, account type, bank/broker/custodian, or whether any portion is held as bank cash, brokerage sweep cash, money-market exposure, Treasury bills/notes, or another cash-equivalent instrument. No CEX custody for this buffer is described in the docs reviewed.
- **Custody**: Docs describe collateral as held in third-party prime brokerage accounts with multi-party MPC key management. The April–October Wolf reports name **Alpaca** as the U.S. brokerage holding offchain STRC/SATA, and onchain STRCx is self-custodied. The bank/custodian for cash and cash-equivalent balances and the counterparties or venues for the preferred stock derivatives remain unnamed.
- **Onchain verification**: Partial, and shrinking. The Apyx Operations Safe ([`0x37b0…a555`](https://etherscan.io/address/0x37b0779a66edc491df83e59a56d485835323a555)) holds **323,909 STRCx** ([`0x1aad…77f3`](https://etherscan.io/token/0x1aad217b8f78dba5e6693460e8470f8b1a3977f3)), down from 713,088 on October 5. STRCx is the Payward-issued tokenized version of STRC (xStocks line, custodied 1:1 against the underlying preferred shares). The balance is **~18.8% of Ethereum STRCx supply**. At DefiLlama's STRCx mark of $98.36 it is worth ~$31.9M, about 26% of circulating supply and ~12.3% of total supply. Wolf values STRCx at the underlying STRC close rather than the thin STRCx market. The rest of the attested onchain STRCx is in the 3-of-6 Safe [`0x7860…52d1`](https://etherscan.io/address/0x7860c40ea085a2b4c275900def5f894570b452d1) (488,802 STRCx at the snapshot); the two Safes together match the October 31 attestation. The remaining backing depends on offchain STRC, derivative, and cash attestations.
- Off-chain verification:
  - **Eight downloadable Wolf & Company examination reports** cover March–October 2026. All PDFs returned HTTP 200 with valid extractable content. Conducted under AICPA attestation standards, the opinions cover asset existence, ownership, custody, and valuation, but not liabilities or overall collateral coverage. The July–October reports are limited to securities and, from October, preferred stock derivatives, so cash is not attested.
  - Accountable's public API was retrieved on November 30, 2026. It reports `$119.27M` asset reserves against `$120.68M` circulating supply (98.83%), with `verifiability = 100`, Nitro-enclave attestation material, a signed merkle root, and zk proofs over liability and collateral data.
  - Underlying shares are publicly-traded and priced transparently on Nasdaq — which also means reserve marks move with a volatile equity, as June demonstrated.

### Provability

- **apxUSD backing**: Hybrid offchain and tokenized. The [attestation page](https://docs.apyx.fi/collateral-and-custody/third-party-attestation) publishes eight downloadable Wolf & Company examination reports for March–October 2026. The reports were independently fetched and read. They provide reasonable assurance over reported investments' existence, ownership, custody, and valuation at two dates per month. They do not test token liabilities, cash balances (July onward), or collateral coverage. From October, 37% of the attested total is preferred stock derivatives with undisclosed terms and counterparties.
- **Reserve reporting failed during the stress event.** Apyx's own post-mortem records that the public transparency dashboard displayed an **inflated NAV** throughout the June drawdown, caused by a bug in the STRCX pricing feed, and that the team's internal admin dashboard carried different, more accurate numbers. The Accountable dashboard separately grouped protocol-owned liquidity and inventory into "Cash & Equivalents," which Apyx says led multiple external analysts to misread collateral composition. The proof-of-reserves surface was wrong precisely when holders most needed it — this is the single strongest argument against treating the reporting stack as reliable.
- **Accountable data verification**: Accountable's DVN registry lists an Apyx/apxUSD Proof-of-Reserves dashboard live since April 23, 2026 (`frequency = live`, `connectors = 3`, registry verification level `4`). The [public API](https://api.accountable.apyx.fi/dashboard) returned a fresh, internally reconcilable snapshot on November 30, 2026, with `verifiability = 100` plus Nitro-enclave attestation material. Its total supply matched onchain `totalSupply()`. This is meaningful transparent verification and clears the critical gate. It does not make the reserve assets onchain or eliminate valuation/model risk, particularly given the June NAV incident, the absence of source-level freshness metadata, and the lack of a derivatives category in the API.
- **apyUSD exchange rate**: Calculated onchain via ERC-4626 standard (`convertToAssets()`/`convertToShares()`). The exchange rate is not directly admin-set and does not use the manually-set ApxUSDRateOracle. It is derived from `totalAssets() / totalSupply()`, where `totalAssets()` includes apxUSD held directly by the apyUSD vault plus vested apxUSD available from LinearVestV0. Anyone can verify this onchain. Current rate: **~1.4669 apxUSD per apyUSD** (`totalAssets` ~129.53M / `totalSupply` ~88.30M). This rate held through the June and November drawdowns — LinearVestV0 ingests only realized dividends and never references STRC market price, so the ratchet did not reverse. Note that a stable apyUSD/apxUSD rate says nothing about the USD value of apxUSD itself.
- **Yield distribution**: Semi-programmatic. Authorized operators/admins can initiate the amount of apxUSD yield sent into YieldDistributor/LinearVestV0; there is no onchain oracle that independently verifies the offchain dividend amount before it is distributed. Once apxUSD is deposited into LinearVestV0, vesting is programmatic (28-day linear), and the apyUSD vault pulls vested yield, increasing `totalAssets()` and therefore the ERC-4626 exchange rate. This means the **PPS formula is onchain-verifiable**, but the **correctness of the yield amount relative to real offchain dividends remains trust/attestation-based**.
- **Rate oracle**: The ApxUSDRateOracle is **manually set** by a role-0 caller via `setRate()`. Currently 1.000000. No onchain price feed, no TWAP, no staleness check. **Crucially, `getTargetFunctionRole(oracle, setRate)` is 0 (ADMIN_ROLE) and `getTargetAdminDelay(oracle)` is 0 — the current Admin Safe can change the oracle rate instantly with no timelock.** It prices the original, now-drained Curve pool. The Curve v3 pool was [deployed](https://etherscan.io/tx/0x54cba1d2047ad9fd74a965ed23b4ac76376788d87b54eae6154845193d353705) by `deploy_plain_pool` with zero oracle addresses and method IDs, so the v3 pool does **not** read this oracle.
- **Chainlink NAV feed**: The [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5) Chainlink feed publishes an apxUSD NAV/redemption rate onchain. Feed history tracks both episodes: 0.951185 on June 5, 0.798653 on June 26, 0.913 on July 28, 1.000000 from September 16 to November 16, then 0.955211 on November 19, 0.936992 on November 20, and 0.990809 on November 29. Accountable's registry lists `oracle = chainlink` for Apyx, and the November values match Accountable's daily collateral ratio, so Accountable is the likely upstream. It is a `custom` feed with a 0.2% deviation threshold and 24-hour heartbeat, and it is capped at 1.0 (see *Accountable Data Verification*).
- **Cross-chain supply**: apxUSD and apyUSD trade on Base, and apxUSD is also live on BNB Chain, Solana, and Monad. The Ethereum CCIP LockReleaseTokenPool maps all four remote tokens and escrows canonical apxUSD. This adds a bridge/infrastructure dependency: remote liquidity and cross-chain supply accounting depend on CCIP operation, token-pool/admin configuration, and escrow remaining reconciled to remote supply. Escrow matched remote supply to within ~1.32 apxUSD at the snapshot, but Accountable's API itemizes Ethereum only in `supply_split`. The Solana mint also has a non-CCIP minter (the Squads vault), so reconciliation can break without any Ethereum-side event.

## Liquidity Risk

### Primary Exit Mechanisms

For the Morpho collateral use case, the relevant question is: how can liquidators exit an apxUSD position?

1. **Curve apxUSD-USDC v3 Pool** ([`0x6f63…c87c`](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c)): ~3.17M apxUSD + ~0.96M USDC, A = 100, 0.20% fee. `get_dy` quotes at the snapshot block: 1K apxUSD → 977.17 USDC, 100K → 97,462 USDC (~2.5% below par), 500K → 477,779 USDC (~4.4% below), **1M → 843,921 USDC (~15.6% below)**, and 2M → 943,260 USDC. This is the deepest measured Ethereum exit, but **99.98% of its LP belongs to the Apyx Liquidity Safe** and the pool is 77% apxUSD.
2. **Uniswap V4**: ~10.26M apxUSD sits in the PoolManager singleton. ~10.08M of it is one Guardian Safe position holding only apxUSD, so it sits above the current price and buys no apxUSD from sellers. Pancake V3 is similar: the Guardian's 3.0M apxUSD position holds no stablecoin side. These are issuer sell walls, not exit depth.
3. **CoW Protocol orders and peg-liquidity contract**: both Apyx contracts held **0 apxUSD and 0 USDC** at the snapshot. They are not currently a source of depth.
4. **Direct apxUSD Redemption**: Available only to whitelisted entities and priced at redemption value rather than par (Apyx 2.0). The new onchain redemption contracts are gated to a four-address role and had not processed any apxUSD at the snapshot. Neither is a general exit path.
5. **Pendle**: PT-apxUSD positions provide some additional secondary market activity.
6. **Original Curve pool** ([`0xe1b9…a414`](https://etherscan.io/address/0xe1b96555bbeca40e583bbb41a11c68ca4706a414)): drained (~4,391 apxUSD + ~1,382 USDC). Not an exit path.

### Liquidity Assessment

- **The discount reopened.** apxUSD traded 11–25% below par from early June through July and recovered to ~$0.99 in October. It fell to $0.931 on November 21 and was $0.977 on November 30. A small holder exits ~2.3% below par.
- **Exit depth is ~$100K before slippage exceeds ~2.5%, and ~$0.5M before ~4.4%.** On Curve v3, a 1M apxUSD sale clears ~15.6% below par, and the pool's USDC side (0.96M) caps any larger sale. CoW and peg-contract inventory is gone. Uniswap V4 adds depth that was not measured.
- **Supply-to-liquidity**: ~258.6M supply against ~10.3M of Uniswap V4 inventory plus ~3.2M on Curve v3 is a **~19× ratio** on the most generous reading of depth. Measured USDC exit capacity on Curve is under $1M.
- **Do not read the Curve virtual price as peg health.** `get_virtual_price()` is a cumulative fee accumulator, monotonically non-decreasing, and would keep rising through a depeg. Use market price.
- **Morpho context**: third-party exit depth for liquidators is thin. Almost all measured depth is Apyx-controlled (99.98% of the Curve v3 LP). A liquidator unwinding more than ~$0.5M onchain faces >4% slippage and depends on Apyx keeping that liquidity in place.

### Protocol-Owned Liquidity (POL) Concentration

The concentration risk flagged at the prior assessment materialized, and the timing matters: **the Guardian Safe pulled its liquidity as the peg broke, not after it stabilized.**

Guardian Safe LP balance on the Curve pool, read at block:

| Block | Date | LP balance |
|-------|------|-----------|
| 25200000 | May 29, 2026 | 40,890,163 |
| 25252968 | **Jun 5, 2026** | <10,000,000 |
| 25260000 | Jun 6, 2026 | 4,817,606 |
| 25440000 | Jul 1, 2026 | 4,817,606 |
| 25474518 | Jul 6, 2026 | **0** |

- ~88% of the position was removed between June 1 and June 5 — the same days apxUSD first traded to $0.90 and the post-mortem's "deepest wicks" occurred. The remaining tranche was withdrawn July 6.
- Apyx's post-mortem gives the rationale: with Nasdaq closed the protocol "could not confidently bid apxUSD" without knowing where STRC would open, and defending a price above realizable NAV would have burned cash. That is a coherent treasury decision — but the effect on users is that the only permissionless exit was withdrawn at the moment of maximum need, and the report scores the effect, not the intent.
- The withdrawal required no protocol permission: Curve `remove_liquidity` has no admin gate, no timelock, and no AccessManager involvement. A Safe transaction at the Guardian Safe's then-current 3-of-6 threshold was sufficient, and the same is true of any venue Apyx seeds.
- **Implication for liquidators**: the ~$29M of original Curve depth no longer exists and was never third-party depth to begin with.

**Re-seeded POL (July–November 2026).** Apyx rebuilt issuer-controlled liquidity, then partly withdrew it again:

- **Curve v3** ([`0x6f63…c87c`](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c)): the 2-of-4 Liquidity Safe holds 99.98% of the LP, a lower signing threshold than the 3-of-6 Safe that drained the original pool. The pool's USDC side fell from ~1.66M on October 5 to ~0.96M.
- **Peg-liquidity contract** ([`0xc42c…45d7`](https://etherscan.io/address/0xc42c921e05e335768878de6484ef0767443845d7)): an EOA with role 42 can trade or withdraw against the Curve v3 pool. Withdrawals go to the Guardian Safe. **Empty at the snapshot** (~176K apxUSD + ~101K USDC on October 5).
- **CoW order contract** ([`0xda69…f997`](https://etherscan.io/address/0xda6977ebdd0ad90c93be11c48fff9950123ef997)): an EOA with roles 43/44 signs NAV-bounded orders and can withdraw tokens to the Liquidity Safe. **Empty at the snapshot** (~929K apxUSD + ~357K USDC on October 5).
- Accountable reports POL at ~$70.58M, but only part of that is visible in the venues above (see *Accountable Data Verification*).

The same property that failed in June applies to all of it. Removing the LP or withdrawing inventory needs only a Safe or EOA transaction with no timelock, and the issuer has already shown it will step back when it cannot price STRC. Treat this liquidity as withdrawable at the issuer's discretion when it is most needed.

## Centralization & Control Risks

### Governance

Apyx uses an OpenZeppelin AccessManager v5 (`0xe167330e2eac88666de253e9607c6d9ae0ca2824`) for centralized role-based access control across all contracts. **Governance was restructured on 2026-03-20/21.**

**Role assignments (verified onchain November 30, 2026).** Holders come from replaying every `RoleGranted`/`RoleRevoked` event on the AccessManager since deployment (block 24,481,039) and confirming each candidate with `hasRole` at the snapshot block. Roles for the four new product families (81–114) are summarized under *Shared AccessManager*.

| Role ID | Label (inferred) | Current Holder(s) | Execution Delay |
|---------|------------------|-------------------|-----------------|
| 0 | ADMIN_ROLE | Admin Safe **4-of-6** ([`0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96`](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96)) | 0 seconds |
| 1 | MINT_STRAT | MinterV0 | 60 seconds |
| 2 | MinterV0 `requestMint` / `executeMint` | Guardian/Upgrader Safe 4-of-7 | 0 seconds |
| 4 | apxUSD `mint(address,uint256,uint256)` | MinterV0 | 14,400 seconds (4 hours) |
| 6 | LinearVestV0 `depositYield` | YieldDistributor | 0 seconds |
| 7 | YIELD_OPERATOR (YieldDistributor `depositYield`) | Guardian/Upgrader Safe 4-of-7 | 0 seconds |
| 21 | PAUSER; apyUSD `setUnlockReceipt`, `burnWithAssets*`; UnlockReceipt `setFeeCurve`; AddressList `add` | Guardian/Upgrader Safe 4-of-7 | 0 seconds |
| 22 | UNPAUSER; AddressList `remove`; redemption-contract `withdrawTokens` and price bounds | Guardian/Upgrader Safe 4-of-7 | 14,400 seconds (4 hours) |
| 23 | apxUSD `setSupplyCap`, `setDenyList`; apyUSD `setUnlockingFee`; YieldDistributor `withdraw*` | Guardian/Upgrader Safe 4-of-7 | 86,400 seconds (1 day) |
| 24 | UPGRADER (apxUSD, apyUSD); MinterV0 `setRateLimit`; fee wallets | Guardian/Upgrader Safe 4-of-7 | **259,200 seconds (3 days)** |
| 25 | UPGRADER (UnlockReceipt, alqUSD/aptUSD, oracles); `setAuthority` | Guardian/Upgrader Safe 4-of-7 | 604,800 seconds (7 days) |
| 31 | MinterV0 `cancelMint`; redemption `cancelRedemption`; role guardian for roles 2 and 22–25 | Six individual addresses + Guardian Safe | 0 seconds |
| 41 | (not mapped on apxUSD-core targets) | [`0x83f9…59e7`](https://etherscan.io/address/0x83f9e55508738c3e5ce6395e4ea36bca7ccc59e7) | 0 seconds |
| 42 | Peg-liquidity operator | EOA [`0x2a55…77b0`](https://etherscan.io/address/0x2a55dd001195eee92aeb8983dccedf1700a077b0) | 0 seconds |
| 43 | CoW order signer | EOA [`0x5820…0df1`](https://etherscan.io/address/0x58209e67a777132efaaac2d6959d9fa6de330df1) | 0 seconds |
| 44 | CoW `withdrawTokens` | Guardian Safe, the EOA above, and the retired CoW contract | 0 seconds |
| 51 | alqUSD mint | alqUSD MinterV0 | 3,600 seconds (1 hour) |
| 61 | ConvertToAssetsPublisher `publish` | Two EOAs, including deployer [`0xd6bb…1411`](https://etherscan.io/address/0xd6bb3f9718d4f30ed2851c713275def7529d1411) | 0 seconds |
| 72 | Redemption `heartbeat` / `setDiscount` | EOA [`0xf9f3…080b`](https://etherscan.io/address/0xf9f316010813577bb2290c41ab02384243c4080b) | 0 seconds |
| 1001 | Redemption `redeem` / `requestRedemption` / `executeRedemption` | Three EOAs and one EIP-7702 account | 0 seconds |

Roles 31, 41–44, 51–54, 61, 72, and 1001 have **0-second grant delays** and are administered by ADMIN_ROLE. The Admin Safe can therefore add operators or redeemers instantly. The peg-liquidity, CoW, and redemption contracts send funds only to fixed or role-24-set receivers, but their 0-second target-admin delay lets the Admin Safe remap those setters instantly. Together they held ~$1.8K at the snapshot.

**Global AccessManager parameters (verified onchain):**
- `minSetback` = 432,000 seconds (5 days): minimum delay before any role-delay reduction takes effect.
- `expiration` = 604,800 seconds (7 days): scheduled operations expire after 7 days.
- `getRoleGrantDelay(ADMIN_ROLE)` = 604,800 seconds (7 days); roles 21–25 also 7 days; roles 1, 2, and 4 (apxUSD mint path) 259,200 seconds (3 days).
- `getTargetAdminDelay` (delay for AccessManager-admin operations changing a target's config) = **259,200 seconds (3 days)** on apxUSD, apyUSD, MinterV0, YieldDistributor, LinearVestV0, AddressList, UnlockToken, ConvertToAssetsPublisher, CommitTokens, and the new product families. It is **0 seconds** on the **UnlockReceipt**, the Rate Oracle, the mint pass-through, the peg-liquidity, CoW, and redemption contracts, the AccessManager itself, and the alqUSD/aptUSD family and its oracles.

**Effective delays (verified via `canCall` and a fork of the snapshot block):**
- `upgradeToAndCall` on apxUSD / apyUSD: role 24 → **3-day execution delay**. Remapping the selector needs a 3-day scheduled operation.
- `upgradeToAndCall` on the **UnlockReceipt**: mapped to role 25 (7-day delay), but its target-admin delay is 0. On the fork, the Admin Safe called `setTargetFunctionRole(UnlockReceipt, [upgradeToAndCall], 0)` and `canCall(AdminSafe, UnlockReceipt, upgradeToAndCall)` then returned `(true, 0)`. The Admin Safe can therefore **upgrade the UnlockReceipt immediately**, with ~10.34M apxUSD of pending apyUSD exits inside it.
- `upgradeToAndCall` and `setRate` on the Rate Oracle: ADMIN_ROLE → **0-second delay**.
- `setFeeCurve` on the UnlockReceipt and `setUnlockReceipt` on apyUSD: role 21 → **0-second delay**.
- `pause` on apxUSD / apyUSD / UnlockReceipt: role 21 → **0-second delay** (Guardian Safe can pause instantly).
- `unpause`: role 22 → **4-hour delay**.

**Multisig Details** (owner sets and thresholds unchanged since October 5):
- **Current Admin Safe (4-of-6)**: Sole holder of ADMIN_ROLE (0-sec delay). Can change roles and config (subject to 3-day target-admin-delay on most targets and 7-day role-grant delay). It can act instantly on the zero-delay targets listed above, including the UnlockReceipt. Holds 0 apxUSD.
- **Guardian/Upgrader Safe (4-of-7, former Admin)**: Holds roles 2, 7, 21–25, and several operational roles. Sole initiator of apxUSD mint requests and of proxy upgrades on apxUSD/apyUSD (3-day delay). Can pause instantly, change the UnlockReceipt fee curve instantly, and owns the CCIP token pool. Holds ~3.22M apxUSD and ~3.39M apyUSD.
- **Liquidity Safe (2-of-4)**: No AccessManager roles, but holds ~36.89M apxUSD, ~3.08M apyUSD, and 99.98% of the Curve v3 LP. It receives CoW-contract withdrawals and redeemed apxUSD from the redemption contracts. It is the lowest-threshold Safe controlling material apxUSD.
- **Operations Safe**: 3-of-6 Gnosis Safe. No AccessManager roles. Holds the 323,909 STRCx onchain reserve position.
- **Deployer EOA** [`0xd6bb…1411`](https://etherscan.io/address/0xd6bb3f9718d4f30ed2851c713275def7529d1411): ADMIN_ROLE was revoked shortly after the initial grant. It deployed the new contracts and holds roles 61 and 1001.

**Key concerns:**
- Admin-Safe-to-Upgrader-Safe separation still prevents the 4-of-6 Admin Safe from upgrading apxUSD or apyUSD without a timelock. It would have to schedule a `setTargetFunctionRole` change (3-day target-admin delay) or grant role 24 to a new address (7-day role-grant delay) and then wait the 3-day execution delay.
- **The exit queue sits outside that protection.** The UnlockReceipt holds ~10.34M apxUSD of user exits, has a 0-second target-admin delay, and can be made instantly upgradeable by the Admin Safe.
- **The CCIP escrow has no timelock.** The Guardian Safe owns the LockReleaseTokenPool and can set itself as rebalancer and withdraw the ~19.73M escrow in two transactions.
- **The Rate Oracle remains a zero-delay control with a narrow blast radius.** It prices only the original, drained Curve pool (~$5.8K).
- Admin Safe and Guardian Safe are not independent. All six Admin Safe owners are also owners of the Guardian Safe, which adds one further owner. The 4-of-7 threshold can therefore be met entirely by Admin Safe signers.
- **Remote mint authority without a time lock.** A Squads vault (threshold 3, six voting members) can mint Solana apxUSD outside CCIP and freeze Solana accounts immediately. On BNB Chain a 3-of-6 Safe, and on Base the 4-of-6 Admin Safe, can re-point their token's minter and mint instantly (see *Remote-chain admin paths*). Escrow drain via the bridge is capped by the Ethereum pool's inbound buckets (2M/day Solana, 5M/day Base, 0.1M/day BNB) and the ~19.73M escrow.
- **Shared AccessManager across products.** The alqUSD/aptUSD family and its oracles have 0-second target-admin delays. Four further product families were registered on November 24 with 3-day delays. None carries apxUSD mint authority, but an Admin Safe compromise reaches a growing contract set.
- **apyUSD implementation history** (`Upgraded(address)` events on the proxy): block 24495109 → `0x1c40…531e`; block 24770480 (Mar 30, 2026, tx [`0xd2d6…6eee`](https://etherscan.io/tx/0xd2d6402c540a482a267fa10a168bd6df8d4b53a9fecde093a40cae66a67f6eee)) → `0x2085…cacf`; block 25124599 (May 18, 2026, tx [`0x064b…d441`](https://etherscan.io/tx/0x064b70ff07a642edf4807731e0c4f69fec509eee3bd6a2d8c013f52e2ad7d441)) → `0x6f4d…3173`; block 25188571 (May 27, 2026, tx [`0x4e5b…696d`](https://etherscan.io/tx/0x4e5b0a6da667cef27e23745f7fd217baa6242b6365ad18b894720cbfb3b4696d)) → current [`0xfd61…b112`](https://etherscan.io/address/0xfd616567ecc1607f61073951a1e822f7315bb112). Every upgrade routed through the Guardian Safe under the 3-day execution delay. Implementations of apxUSD, apyUSD, and the rate oracle are unchanged from May 27 through the November 30 snapshot.

### Critical Permission Paths and Weakest Link

A material loss here is a loss of the backing behind apxUSD held by users, or of apxUSD that users have escrowed (apyUSD exits, CCIP escrow). The inventory covers the AccessManager roles above, the Safes that hold protocol apxUSD, the CCIP pools and remote tokens (see *Remote-chain admin paths*), and the Solana mint authority. BNB Chain role holders were checked by `hasRole` against known Apyx addresses because no available BNB RPC serves event logs over the needed range (**TODO**: full BNB `RoleGranted` history).

| Capability and target | Current holder / control path | Safeguards | Assets exposed |
|-----------------------|-------------------------------|------------|----------------|
| Move pre-minted, unbacked apxUSD inventory into circulation (sell, transfer, or LP-withdraw and sell) | **Liquidity Safe 2-of-4** [`0xe6f8…3c46`](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46); two of its owners also sign the Admin Safe | None. Ordinary Safe transaction; no timelock, rate limit, or AccessManager involvement | **~36.89M apxUSD + ~3.08M apyUSD (~4.52M apxUSD) + Curve v3 LP (~3.17M apxUSD)**, against $119.27M of reserves backing 120.68M circulating. Releasing ~36.9M without matching reserves would cut coverage from 98.8% to ~75.7%. |
| Same, for Guardian-held inventory | Guardian Safe 4-of-7 | None | ~3.22M apxUSD + ~3.39M apyUSD (~4.97M apxUSD) |
| Upgrade the UnlockReceipt (apyUSD exit queue) | Admin Safe 4-of-6 via `setTargetFunctionRole` (0-second target-admin delay) then `upgradeToAndCall` | None; fork-tested | ~10.34M apxUSD of pending apyUSD exits |
| Drain the CCIP escrow (`setRebalancer` → `withdrawLiquidity`) | Guardian Safe 4-of-7 (pool `owner()`) | None; fork-tested | ~19.73M apxUSD backing Base, BNB Chain, Solana, and Monad holders |
| Mint Solana apxUSD outside CCIP, then bridge back | Squads vault (threshold 3 of six voters), `time_lock = 0` | Ethereum Solana inbound bucket 2M/day (pool owner can raise it instantly) | Up to the ~19.73M escrow |
| Re-point the BNB Chain token's minter (`setCCIPPool`) or upgrade it, then mint | 3-of-6 Safe at `0xf986…3cE2` on BNB Chain (ADMIN_ROLE) | None; fork-tested | BNB holders (~2.69M) diluted up to a self-settable cap; Ethereum escrow drain capped at 0.1M/day |
| Grant role 25 to itself, re-point the Base token's minter, then mint | Admin Safe 4-of-6 on Base (role-grant delay 0) | None; fork-tested | Base holders (~9.62M) diluted; Ethereum escrow drain capped at 5M/day |
| Raise the claim fee or extend the wait on existing unlock receipts (`setFeeCurve`) | Guardian Safe 4-of-7 (role 21) | Code cap: 5% fee, 90-day window | Up to ~0.52M (5% of ~10.34M); delays exits by up to 90 days |
| Redirect future apyUSD exits (`setUnlockReceipt`) | Guardian Safe 4-of-7 (role 21) | None; affects only new exits | apxUSD of each exit started after the change |
| Mint apxUSD via MinterV0 | Guardian Safe `requestMint` (role 2) → MinterV0 role 4 | 4-hour execution delay; 10M per 24h rate limit; 50M per order; role 31 can cancel | Up to 10M apxUSD per day |
| Upgrade apxUSD / apyUSD | Guardian Safe (role 24); Admin Safe can reroute only through scheduled operations | 3-day execution delay; 3-day target-admin delay; 7-day grant delay | All apxUSD; ~129.53M apxUSD in apyUSD |
| Deny-list a holder (`AddressList.add`) | Guardian Safe (role 21) | None | Freezes a holder's apxUSD, apyUSD, and unlock path |

**Weakest credible path to material loss:** the **2-of-4 Liquidity Safe**. It holds ~36.89M apxUSD, ~3.08M apyUSD, and nearly all of the Curve v3 LP. Accountable classifies these as Inventory and POL, so the reported reserves do not back them. Any two of its four signers can sell or transfer that balance in one Safe transaction, with no timelock, rate limit, or role check. The 4-hour delay, 10M/day rate limit, and cancel guardians on MinterV0 do not apply to apxUSD that has already been minted. Releasing it without matching reserves would dilute every circulating holder's backing by roughly a quarter, the same effect as an unbacked mint. Two signers is below the framework's three-signer floor for a path to material loss, so the **Total centralization gate fails**.

Comparably weak paths sit with 4-of-6 and 4-of-7 Safes but also have no timelock: the Admin Safe can make the UnlockReceipt (~10.34M apxUSD) instantly upgradeable, and the Guardian Safe can withdraw the ~19.73M CCIP escrow. On the remote chains, the BNB Chain 3-of-6 Safe and the Base Admin Safe can each mint their chain's apxUSD instantly. Bridging that back is capped by the Ethereum pool's inbound buckets (0.1M/day from BNB, 5M/day from Base).

### Deny List

The canonical apxUSD token, the current apyUSD implementation, and the redemption queue all read the same deny list:

- `apxUSD.denyList()` → [`0x2c271ddF…F6AA`](https://etherscan.io/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa) (AddressList); the ERC-20 transfer hook rejects transfers involving denied addresses
- `apyUSD.denyList()` → [`0x2c271ddF…F6AA`](https://etherscan.io/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa) (AddressList)
- `UnlockToken.denyList()` → same AddressList (legacy queue)
- apyUSD's `_withdraw` checks the caller, receiver, and owner against the deny list before minting an UnlockReceipt. The receipt's `claim` has no deny check, but the claimed apxUSD transfer still passes through apxUSD's hook.
- The references are settable via `setDenyList` (role 23, 1-day delay). `AddressList.add` is role 21 (Guardian Safe, 0 delay) and `remove` is role 22 (4-hour delay).

This is a **user-level freeze path across the assessed stablecoin, yield vault, and redemption queue**. A listed address can be prevented from transferring apxUSD and blocked from the apyUSD exit path while its principal remains in the system. List-content changes are not rate-limited or protected by a user-visible timelock. Combined with apyUSD's up-to-20-day unlock cooldown and permissioned apxUSD redemption, this concentrates meaningful transfer and exit discretion in the admin path. No evidence was found that the deny list has been used punitively; the risk is the capability itself.

### Programmability

- **apxUSD**: Standard ERC-20 with no onchain exchange rate (it's a 1:1 stablecoin). Minting is permissioned and programmatically rate-limited.
- **apyUSD exchange rate**: Calculated onchain via ERC-4626 (`totalAssets / totalSupply`). Programmatic, no admin input needed for the rate itself. Admins/operators cannot directly type in an arbitrary apyUSD exchange rate without changing onchain assets/share supply or upgrading contracts.
- **Yield distribution**: Semi-manual. Authorized operators/admins deposit apxUSD into YieldDistributor → LinearVestV0 → apyUSD vault pulls vested yield. The yield vesting is programmatic (28-day linear), but the initial deposit amount is admin/operator initiated and is not verified by an onchain dividend oracle.
- **Rate oracle**: **Manually set** by ADMIN_ROLE with 0-second execution delay. The `setRate()` function has no automation, no TWAP, no staleness check, and no onchain price feed.
- **Minting**: Two-step process (Guardian Safe request → execute) with a 4-hour execution delay on `apxUSD.mint`, a 10M/24h rate limit, and a cancel role. To bypass via role self-grant, the Admin Safe would hit a 3-day role-grant delay or a 3-day target-admin-delay for function-role reconfiguration.
- **Inventory**: Apyx holds more than half of total supply as pre-minted inventory and POL and moves it with ordinary Safe transactions. Circulating supply, and therefore the coverage ratio, changes at Apyx's discretion.

### External Dependencies

| Dependency | Type | Criticality | Impact of Failure |
|------------|------|-------------|-------------------|
| **Preferred shares (STRC; SATA eligible but $0)** | Collateral backing | **Critical** | All value derives from STRC exposure held at Alpaca, as onchain STRCx, or through derivatives. Dividend cuts, issuer default, or custody failure would impair backing |
| **Preferred stock derivatives (undisclosed counterparties)** | $46.5M (37%) of attested investments at October 31 | **Critical** | Instruments, counterparties, collateral, and leverage are undisclosed; valued partly from less-traded markets. Counterparty failure or mark error would impair backing |
| **MPC Custody Providers** | Asset custody | **Critical** | Compromise or failure of custody could lead to loss of collateral. Multi-party MPC mitigates single-point risk |
| **STRC (Strategy Inc)** | ~83.8% of asset reserves, single issuer | **Critical** | Concentration in one issuer's preferred stock. STRC's record drawdown to $90.38 in June, and ~$84 by July, transmitted directly into the apxUSD market price |
| **xStocks / Payward (STRCx)** | Tokenized STRC custody | **High** | Onchain STRCx ($73.0M at October 31) depends on the issuer's 1:1 custody of underlying STRC |
| **Curve StableSwap-NG (v3 pool)** | Deepest measured Ethereum exit | **High** | ~$4.1M pool, 99.98% Apyx-owned LP; ~1M apxUSD clears ~15.6% below par |
| **Uniswap V4** | Ethereum spot venue | **High** | ~10.26M apxUSD singleton inventory; balances overstate executable depth |
| **CoW Protocol** | Issuer order venue | **Low** | Apyx's order contract is empty at the snapshot |
| **Chainlink APXUSD / USD feed** | NAV publication | **Medium** | Reference price for the peg-liquidity, CoW, and redemption contracts; not read by apxUSD/apyUSD core contracts |
| **Gnosis Safe** | Multisig infrastructure | **High** | All governance actions flow through Safe multisigs |
| **Ethereum L1 + CCIP** | Canonical settlement and cross-chain transport | **High** | Canonical apxUSD and escrow (~19.73M) are on Ethereum; Base, BNB Chain, Solana, and Monad representations depend on CCIP route and pool configuration |

**Key dependency risk**: The protocol has a **critical dependency on offchain assets, custody, and now undisclosed derivative counterparties**, concentrated in a single issuer's preferred stock. The legacy rate oracle is manually set, but now prices only the drained original pool. Ethereum spot liquidity is concentrated in an issuer-owned Curve v3 pool plus Uniswap V4. Remote supply on four chains adds CCIP and cross-chain reconciliation risk.

## Operational Risk

- **Team Transparency**: **Public**. Six founding contributors are [named on the Apyx website](https://apyx.fi/#team), most with extensive crypto and TradFi backgrounds. Five currently hold C-suite roles at **DeFi Development Corp.** (Nasdaq: DFDV):
  - **Joseph Onorati** — CEO of DFDV. Former CSO at Kraken (8 years), founded a crypto market-making/HFT firm, former CEO of CaVirtEx (Canada's first Bitcoin exchange). Master's in Economics (monetary theory).
  - **Parker White, CFA** — COO & CIO of DFDV. Former Director of Engineering at Kraken (6 years). Background in bond trading and portfolio management (~$2B AUM). Active in DeFi since 2021.
  - **John Han, CFA** — CFO of DFDV. Former CFO of a unicorn L1 blockchain company, VP of Finance at Binance, Head of Strategic Finance at Kraken. Previously at Goldman Sachs equity research.
  - **Dan Kang (DK)** — CSO of DFDV. Former Head of Strategy at Kraken (3 years). Background as a long-short equity analyst (7 years), formerly at Morgan Stanley and Snap. Mathematics degree from Columbia.
  - **Pete Humiston** — CMO of DFDV. In crypto full-time since 2018. Former Sales & Trading at Jefferies. Focus on research, content, and marketing.
  - **Dawson Reid** — Founding contributor. 9 years at Kraken across full engineering stack. 15+ years of software engineering experience, in crypto since 2013.

  The team has strong overlap with DFDV, which is also Apyx's first institutional investor. This dual role (team members = investor executives) is a notable concentration of interest.
- **Fundraising**: Raised $3M across two rounds at a $300M valuation. "No VCs, by design." First institutional capital from DFDV.
- **Documentation**: Adequate, with gaps. Main docs, FAQ, and audits page are functional, and an [Accountable Dashboard methodology page](https://docs.apyx.fi/collateral-and-custody/accountable-dashboard) defines Inventory and POL. The [Unlocking page](https://docs.apyx.fi/technical-overview/unlocking) still describes the legacy UnlockToken flow and a 3.5% → 0.1% fee, while the live UnlockReceipt charges 2.5% → 0% plus the 0.1% vault fee. The derivatives in the October attestation, the redemption contracts, and the November drawdown are not documented.
- **Legal Structure**: **Preference Capital (BVI) Ltd.** and affiliates, incorporated in the British Virgin Islands. Explicitly disclaims being a "marketplace facilitator, broker, financial institution or creditor." Liability capped at $100 per user. US, EU, EEA geo-blocked. The July and August Wolf reports name **Preference Foundation** (or one of its subsidiaries) as the owner of the attested securities. Its jurisdiction and relationship to Preference Capital (BVI) Ltd. are not stated in the reports (**TODO**).
- **Incident Response**: Not formally documented. The Guardian Safe can pause the protocol immediately, and role 31 can cancel pending mints. Apyx published a post-mortem within days of the June depeg but had published nothing on the November drawdown by November 30.
- **Code Availability**: Contracts verified on Etherscan and **open-sourced on GitHub** ([`apyx-labs/evm-contracts`](https://github.com/apyx-labs/evm-contracts)). Full Foundry project with source and tests. No license specified.
- **Points Program**: "Pips" points program active with various multipliers (5x for holding apxUSD, 10x for committing, up to 16x for Curve LP; 24x for holding aptUSD until September 22). This may attract mercenary capital. The APYX token generation event, previously scheduled for October 13, 2026, was [postponed](https://blog.apyx.fi/apyx-tge-update/) on September 23 without a new date; no new date appeared on the blog or docs by November 30. Apyx acknowledged that participants had "committed capital" and "rolled Pendle maturities" around the original date.
- **Product scope expansion**: Apyx launched aptUSD (Treasury-backed, via alqUSD) on September 1, 2026 and says it intends to become a broader RWA issuance platform. Four more product families (gpUSD, inUSD, robotUSD, cfoUSD) were registered on November 24 with zero supply so far. All share apxUSD's AccessManager and Admin Safe (see *Shared AccessManager*).

## Monitoring

### apxUSD Token Monitoring

- **apxUSD contract**: [`0x98a878B1CD98131b271883b390F68d2c90674665`](https://etherscan.io/address/0x98a878B1CD98131b271883b390F68d2c90674665)
  - Monitor `totalSupply()` for unexpected minting events
  - **Alert**: If supply increases by >5M in 24 hours (supply ~258.6M against a 750M cap and a 10M/24h MinterV0 rate limit; unbacked mint is a top-tier risk here, so the threshold stays tight while supply is contracting)
  - Monitor `Transfer` events for large movements (>$500K)
  - Monitor `Paused`/`Unpaused` events
  - Monitor mints (`Transfer` with `from = 0x0`) and **track the destination**. **Alert (Critical)**: if a mint destination is anything other than the documented pass-through [`0xcca1af4d`](https://etherscan.io/address/0xcca1af4d4afccc113d7682fbec1c5888f9b7f7b8), or if the pass-through forwards anywhere other than the Guardian Safe.
  - Monitor burns (`Transfer` with `to = 0x0`) — the redemption pipeline now settles onchain, so burn volume is a usable proxy for redemption pressure.

### Peg Monitoring

apxUSD fell to $0.931 on November 21 and was $0.977 at the snapshot; these are the primary user-impact signals.

- **Market price** (CoinGecko / DefiLlama / GeckoTerminal, not Curve `get_virtual_price()` — see *Liquidity Assessment*)
  - **Alert (Critical)**: price below $0.97 (last breached November 19–25)
  - **Alert (Critical)**: any leg down >3% in 24 hours
  - **Alert**: price above $0.99 sustained for 30 days — the signal that would justify an upward reassessment
- **Chainlink [APXUSD / USD Exchange Rate](https://etherscan.io/address/0x651b101f72f82630cf59c68e6ee4305afbd3b1f5)**: **Alert (High)** if `latestAnswer` falls below 0.99 or `updatedAt` is older than 26 hours; it is the reference price for Apyx's peg-liquidity, CoW, and redemption contracts. It read 0.990809 at the snapshot.
- **STRC market price** — collateral marks transmit directly into apxUSD. Track distance from $100 par. Coverage was already below 100% (shortfall ~$1.41M) at the snapshot.
- **Overnight and weekend windows**: the deepest June dislocations occurred while Nasdaq was closed and STRC marks were stale. Monitor apxUSD price, Curve v3 and Uniswap V4 inventory, and Accountable/Chainlink timestamps through weekends and US market holidays.
- **Public NAV vs. onchain reality**: the June incident was a pricing-feed bug that inflated the published NAV. Cross-check the Accountable/transparency dashboard NAV against independently computed STRCX marks rather than trusting the published figure.

### Mint Pass-Through Monitoring

- **Pass-through contract**: [`0xcca1af4d4afccc113d7682fbec1c5888f9b7f7b8`](https://etherscan.io/address/0xcca1af4d4afccc113d7682fbec1c5888f9b7f7b8)
  - Monitor all apxUSD inflows and outflows
  - **Alert**: If outflow destination is not the Guardian Safe (would indicate fresh mints routed somewhere else)
  - **Alert**: If `authority()` ever returns an address other than the Apyx AccessManager (`0xe167…2824`)

### Rate Oracle Monitoring

- **ApxUSDRateOracle**: [`0xa2ef2e7bf32248083e514a737259f3785ea8d37d`](https://etherscan.io/address/0xa2ef2e7bf32248083e514a737259f3785ea8d37d)
  - Prices only the drained original Curve pool; the Curve v3 pool has no rate oracle
  - Monitor `RateUpdated` events -- any rate change should be investigated
  - **Alert**: If rate deviates from 1.0 by >1%
  - **Alert**: If rate deviates from 1.0 by >5% (critical)
  - Monitor for proxy upgrade events (`Upgraded`)

### Liquidity Venue Monitoring

- **Curve v3 Pool**: [`0x6f63deedc9870d6c16fc644c6654748352cdc87c`](https://etherscan.io/address/0x6f63deedc9870d6c16fc644c6654748352cdc87c)
  - Holds ~3.17M apxUSD + ~0.96M USDC; the Liquidity Safe owns 99.98% of the LP
  - **Alert (Critical)**: any `RemoveLiquidity`/`RemoveLiquidityOne`/`RemoveLiquidityImbalance` by the Liquidity Safe or Guardian Safe, or the USDC side below 0.5M
  - Monitor the pool balance ratio (apxUSD vs USDC sides) for directional pressure. Do **not** alert on `get_virtual_price()`; it is a fee accumulator and cannot detect a depeg.
- **Original Curve Pool**: [`0xe1b96555bbeca40e583bbb41a11c68ca4706a414`](https://etherscan.io/address/0xe1b96555bbeca40e583bbb41a11c68ca4706a414) — drained (~$5.8K); alert only if Apyx re-seeds it
- **Peg-liquidity contract** [`0xc42c…45d7`](https://etherscan.io/address/0xc42c921e05e335768878de6484ef0767443845d7) and **CoW order contract** [`0xda69…f997`](https://etherscan.io/address/0xda6977ebdd0ad90c93be11c48fff9950123ef997)
  - Both empty at the snapshot. **Alert (High)** if either is re-funded or `withdrawReceiver()` changes
- **Redemption contracts** [`0xf917…63e7`](https://etherscan.io/address/0xf91732f47665e6b4e32490f077c1c9c5ea0763e7) and [`0xebef…934e`](https://etherscan.io/address/0xebef87e7e8b3f006193007ea5d7d48e3e7ef934e)
  - **Alert (High)** on the first apxUSD redemption, any USDC funding above $1M, a change to `minPrice`/`maxPrice`/`priceOracle`/`redemptionReceiver`, or a new role-1001 holder
- **UnlockReceipt** [`0x9bf5…3237`](https://etherscan.io/address/0x9bf51f33955ec70f87c4b5c49441815589043237) (apyUSD exit queue, ~10.34M apxUSD)
  - **Alert (Critical)** on `Upgraded`, any `TargetFunctionRoleUpdated` for this target, `FeeCurveUpdated`, `FeeWalletUpdated`, or `apyUSD.UnlockReceiptUpdated`
  - Monitor apxUSD balance against the sum of open positions
- **Uniswap V4 PoolManager**:
  - Monitor [`0x000000000004444c5dc75cb358380d2e3de08a90`](https://etherscan.io/address/0x000000000004444c5dc75cb358380d2e3de08a90) apxUSD balance (~10.26M tokens)
  - **Alert (Critical)**: if the PoolManager apxUSD balance drops below **5M tokens** (~50% of current inventory). Note this is a token balance, not a USD figure, and it overstates executable depth.
  - **Alert (High)**: any large apxUSD withdrawal from the PoolManager attributable to an Apyx Safe — this is the same action that removed the Curve exit in June

### Governance Monitoring

- **Admin Safe (4-of-6, current)**: [`0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96`](https://etherscan.io/address/0xabdd8c8ee69e5f5180eb9352aeffc5ceead65e96)
  - Monitor for owner/signer changes and threshold modifications
  - **Alert**: Immediately on any signer replacement or threshold change
  - Monitor all Safe transaction executions (role grants, rate oracle calls)

- **Guardian/Upgrader Safe (4-of-7)**: [`0xf9862efc1704ac05e687f66e5cd8c130e5663ce2`](https://etherscan.io/address/0xf9862efc1704ac05e687f66e5cd8c130e5663ce2)
  - Monitor Safe transactions — this is the sole initiator of apxUSD mint requests and apxUSD/apyUSD proxy upgrades (3-day delayed) and the CCIP pool owner
  - **Alert**: On any scheduled upgrade operation, owner change, or threshold change
  - **Alert (Critical)**: `RebalancerSet` or `LiquidityRemoved` on the Ethereum CCIP pool, or any `requestMint`

- **Liquidity Safe (2-of-4)**: [`0xe6f8ad24367c1038ad1ce15af72a62408ba33c46`](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46)
  - Holds ~36.89M apxUSD + ~3.08M apyUSD of unbacked inventory; this is the weakest path to material loss
  - **Alert (Critical)**: On any owner/threshold change, module or guard change, Curve v3 LP transfer/removal, or apxUSD/apyUSD outflow above 1M

- **AccessManager**: [`0xe167330e2eac88666de253e9607c6d9ae0ca2824`](https://etherscan.io/address/0xe167330e2eac88666de253e9607c6d9ae0ca2824)
  - Monitor `RoleGranted`, `RoleRevoked`, `TargetFunctionRoleUpdated`, `TargetAdminDelayUpdated`, `RoleGrantDelayChanged` events
  - Monitor `OperationScheduled` / `OperationExecuted` / `OperationCanceled` events for pending admin ops during their delay window
  - **Alert**: On any role change or delay-parameter change; **Alert (Critical)** on any grant of role 1, 2, or 4 (apxUSD mint path), any `TargetFunctionRoleUpdated` on a 0-delay target that holds funds (UnlockReceipt, redemption contracts), or new holders of roles 42–44, 72, or 1001 (0-second grant delay)

### Supply & Holder Monitoring

- Monitor Guardian/Upgrader Safe (`0xf9862efc1704ac05e687f66e5cd8c130e5663ce2`) balance and movements (apxUSD, apyUSD, USDC, and LP tokens of any venue)
- Monitor Operations Safe ([`0x37B0779A66edc491df83e59a56D485835323a555`](https://etherscan.io/address/0x37B0779A66edc491df83e59a56D485835323a555)) **STRCx balance** — the largest identified onchain portion of apxUSD backing (323,909 STRCx, ~$31.9M at the snapshot STRCx mark; 397,347 STRCx left between October 23 and November 20)
  - **Alert (Critical)**: Any STRCX transfer out of the Operations Safe, especially to non-Apyx counterparties (would represent a reduction in onchain reserves)
  - **Alert (High)**: STRCX balance drops by >5% in 24 hours
- Monitor Third-Party Safe (`0x81f5d98ea5acf65640ce8bb68aa8449b7c304c50`) balance
- Monitor MinterV0 for mint execution events
- Monitor the AddressList (`0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa`) for deny-list additions — a listed address can be blocked from transferring apxUSD and from the apyUSD exit path
- **Alert**: If apxUSD `supplyCap` changes from current 750M

### Accountable Proof-of-Reserves Monitoring

- **Dashboard**: [`https://accountable.apyx.fi/`](https://accountable.apyx.fi/)
- **Public JSON API**: [`https://api.accountable.apyx.fi/dashboard`](https://api.accountable.apyx.fi/dashboard). Fetch this endpoint directly or through a browser context; the frontend host's `/dashboard` route is not the JSON endpoint.
- **Registry entry**: [`https://dvn.accountable.capital/v1/stats`](https://dvn.accountable.capital/v1/stats) should continue to list `name = apyx`, `ticker = apxUSD`, `frequency = live`, `connectors = 3`, and `verifiability = 4`.
- **Alert**: If the Accountable dashboard/API becomes unavailable, stale, degraded, or removed from the DVN registry.
- **Alert**: If connector count or verifiability level decreases.
- **Ratio calculation**: Recompute asset coverage from `(STRC + Cash & Equivalents + Other) / (total_supply - inventory - pol)` rather than trusting the rounded `collateralization` field. November 30 baseline: `119,269,723.63 / 120,676,523.53 = 98.8342%`.
- **Alert (Critical)**: Coverage below 100% on two consecutive newer reports (currently breached: below 100% on every daily point since October 12); **Alert (High)** below 105% or on a material shift toward less liquid/non-public assets, including any growth in the preferred-stock-derivatives line of the Wolf reports. Re-polling the same `ts` must not confirm a critical condition.
- **Alert (High)**: inventory + POL changing by >$10M in a day. The coverage ratio excludes these balances from liabilities, so reclassification moves the ratio without any change in reserves.

### Chainlink CCIP / Base / BNB Chain / Solana / Monad Monitoring

- **Base apxUSD**: [`0xd993935e13851dd7517af10687ec7e5022127228`](https://basescan.org/address/0xd993935e13851dd7517af10687ec7e5022127228)
- **Base apyUSD**: [`0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa`](https://basescan.org/address/0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa)
- **BNB Chain apxUSD**: [`0x6b3788fd6604bbf03c5378d24e57bb334baad4af`](https://bscscan.com/token/0x6b3788fd6604bbf03c5378d24e57bb334baad4af)
- **Solana apxUSD**: [`HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe`](https://solscan.io/token/HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe)
- **Monad apxUSD**: [`0x3d78455e22d5dd49709ec135a59cb1c5a87ac3c6`](https://monadscan.com/address/0x3d78455e22d5dd49709ec135a59cb1c5a87ac3c6)
- **Ethereum LockReleaseTokenPool**: [`0x0e9cA42Bc60bE25F9A67f52173067Cc0Bb405BB5`](https://etherscan.io/address/0x0e9cA42Bc60bE25F9A67f52173067Cc0Bb405BB5) — escrow ~19.73M apxUSD
- Monitor Chainlink CCIP status for the Ethereum/Base, Ethereum/BNB, Ethereum/Solana, and Ethereum/Monad routes, remote token supply, token-pool configuration, rate limits, remote-token mappings, and escrow-versus-remote-supply reconciliation.
- **Alert (Critical)**: If Base + BNB + Solana + Monad apxUSD supply exceeds Ethereum escrow, or on `RebalancerSet` / `LiquidityRemoved` on the Ethereum pool.
- **Solana mint authority**: monitor `MintTo` on [`HAYQ…2DYe`](https://solscan.io/token/HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe) signed by the Squads vault [`5CcT…J1CG`](https://solscan.io/account/5CcTTUPtSxF1iB5d2fGR7gYHbUBHL1orwzbuZdQGJ1CG) rather than the CCIP pool signer PDA. **Alert (Critical)** on any such mint, on any `SetAuthority` change to the mint, freeze authority, or SPL multisig, and on any `FreezeAccount`. **Alert** on Squads [`4RkAx…RMp5`](https://solscan.io/account/4RkAxZdhbLKxTi3G7okdMG7xqBZPi9QfemDUtHgZRMp5) member, threshold, or time-lock changes.
- **Alert (Critical)**: `CCIPPoolUpdated`, `Upgraded`, or `SupplyCapUpdated` on the Base, BNB Chain, or Monad apxUSD tokens, and any `RoleGranted` on the Base ([`0x8AFD…8A1D`](https://basescan.org/address/0x8AFDE6a90d2396A64eB97e8E69e7548289f78A1D)) or BNB Chain ([`0x5F48…6eDc`](https://bscscan.com/address/0x5F48866016eB8735a2Ea450E66314828BDDE6eDc)) AccessManagers; these have no timelock.
- **Alert**: If any route is paused, rate-limited, reconfigured, or if remote supply changes without a matching lock/release accounting path.

### Monitoring Frequency

| Category | Frequency | Priority |
|----------|-----------|----------|
| **apxUSD market price / peg** | Real-time | **Critical** |
| Rate oracle changes | Real-time | Critical |
| Proxy upgrade events | Real-time | Critical |
| **Uniswap V4 PoolManager apxUSD inventory** | Real-time | **Critical** |
| **Guardian Safe / Liquidity Safe LP token balances** (POL withdrawal or redeployment) | Real-time | **Critical** |
| **Operations Safe STRCx balance** (onchain reserves) | Real-time | **Critical** |
| **Mint pass-through 0xcca1af4d outflow destination** | Real-time | **Critical** |
| Accountable PoR dashboard freshness / registry status | Real-time | Critical |
| Chainlink CCIP / Base + BNB + Solana + Monad supply reconciliation; pool rebalancer | Real-time | Critical |
| **Liquidity Safe apxUSD / apyUSD outflows** (unbacked inventory) | Real-time | **Critical** |
| **UnlockReceipt upgrades, role remaps, and fee-curve changes** | Real-time | **Critical** |
| **Solana non-CCIP mints / authority changes** (Squads vault) | Real-time | **Critical** |
| **Curve v3 LP held by the Liquidity Safe** (POL withdrawal) | Real-time | **Critical** |
| Chainlink APXUSD / USD feed answer and staleness | Real-time | High |
| Peg-liquidity / CoW / redemption contract balances and parameters | Real-time | High |
| AccessManager role changes | Real-time | Critical |
| Admin Safe transactions | Real-time | Critical |
| Guardian Safe transactions (Safe-level) | Real-time | Critical |
| STRC / SATA distance from par | Daily (market hours) | High |
| Deny-list additions (AddressList) | Real-time | High |
| Curve pool balance ratio | Every 6 hours | High |
| apxUSD supply changes | Every 6 hours | High |
| apxUSD `supplyCap` increases | Real-time | High |
| Large holder movements | Daily | Medium |

## Risk Summary

### Key Strengths

- **Publicly-traded collateral**: The underlying STRC preferred shares are Nasdaq-listed with transparent pricing, dividend policies, and regulatory oversight.
- **Five published audits**: Quantstamp (twice), Zellic, Certora, and Halborn. Halborn's June 2026 review covers `ApyUSD.sol` and the `UnlockReceipt` exit queue.
- **Eight independently readable examination reports**: Wolf & Company reports covering March–October 2026 are downloadable and provide reasonable assurance under AICPA attestation standards over existence, ownership, custody, and valuation. The monthly cadence has held through October.
- **Live third-party reserve verification**: Accountable's public API returned a fresh, internally reconcilable snapshot with 100% dashboard verifiability and Nitro-enclave attestation material. It reported the November coverage drop to 93.84% as it happened.
- **Onchain NAV publication**: The Chainlink APXUSD / USD Exchange Rate feed tracked both episodes, falling to 0.7987 in June and 0.9370 in November.
- **Onchain timelocks on the core contracts**: 3-day execution delay on apxUSD/apyUSD proxy upgrades; 7-day role-grant delay for ADMIN_ROLE and roles 21–25; 3-day grant delay on the apxUSD mint path; 4-hour mint execution delay with a cancel role; 10M/24h mint rate limit (lowered from 50M on October 22); 5-day `minSetback`; 3-day `targetAdminDelay` on apxUSD, apyUSD, and MinterV0.
- **Stable core code since May**: No apxUSD, apyUSD, or rate-oracle upgrades between May 27 and November 30. No apxUSD was minted between October 5 and November 30.
- **Cross-chain escrow reconciles**: Ethereum escrow matched Base, BNB Chain, Solana, and Monad supply to within ~1.32 apxUSD.
- **Open-source code**: Full Foundry project with invariant tests and Slither CI.
- **Public, credentialed team**: Six named founding contributors with verifiable backgrounds at Kraken, Goldman Sachs, Binance, and DeFi Development Corp.

### Key Risks

- **Second depeg**: apxUSD fell to $0.931 on November 21 and was $0.977 on November 30, after bottoming at ~$0.75 in June. It has not held $0.99 since early June.
- **Coverage below par**: Accountable asset-reserve coverage has been below 100% on every daily point since October 12, with a low of 93.84% on November 20 and 98.83% at the snapshot. Coverage depends on excluding ~$137.9M of Apyx-held inventory and POL (53.3% of supply) from liabilities; ~$97.2M of that is reconciled to Apyx addresses, ~86% of it in two Safes.
- **Undisclosed derivatives in the reserve**: $46.5M (37%) of the October 31 attested investments are "preferred stock derivatives" with no named instruments, counterparties, or terms, valued partly from less-traded markets. Accountable's API has no category for them, and no public source describes them.
- **Shrinking backing at named custodians**: Apyx's two STRCx Safes held 736,821 STRCx on October 31 (958,093 on September 30). The Operations Safe sent 397,347 STRCx to a forwarding EOA outside the attested set. Alpaca-held STRC fell to $5.3M by October 31.
- **BTC/DAT stress sensitivity (realized twice)**: the preferred-share collateral is issued by Digital Asset Treasury companies whose market value tracks BTC.
- **Weekend/overnight market-gap risk (realized)**: the deepest June dislocations occurred while Nasdaq was closed and STRC marks were stale.
- **Reserve reporting failed during the June incident**: the public NAV was inflated by a pricing-feed bug. The API now separates categories but does not expose source-level timestamps, the off-hours marking method, or derivatives.
- **Attestation scope**: the Wolf reports cover securities and derivatives only. Cash (~$19.3M per Accountable) is unattested and its custodian unnamed.
- **Zero-delay paths over user funds**: the Admin Safe can make the UnlockReceipt (~10.34M apxUSD of pending exits) instantly upgradeable, and the Guardian Safe can withdraw the ~19.73M CCIP escrow. On BNB Chain a 3-of-6 Safe, and on Base the Admin Safe, can mint remote apxUSD instantly. All four paths were confirmed on forks.
- **Unbacked-mint design**: `ApxUSD.mint()` creates tokens without any onchain collateral transfer — backing is verified only offchain via attestations.
- **Admin freeze path across transfers and the exit**: the deny list gates apxUSD transfers and apyUSD exits, and `AddressList.add` has no delay. The Guardian Safe can also raise existing unlock fees to 5% or extend the wait to 90 days instantly.
- **Issuer-controlled liquidity**: the Curve v3 LP sits in a 2-of-4 Safe and the CoW/peg inventory has been withdrawn.
- **Issuer concentration**: asset reserves are ~83.8% "STRC" exposure, a single issuer; SATA is $0.
- **Unverified contracts**: the peg-liquidity, CoW, and new redemption contracts are unverified and have 0-second target-admin delays. They held only ~$1.8K at the snapshot.
- **Shared AccessManager with new products**: alqUSD/aptUSD and four further product families share apxUSD's Admin Safe and AccessManager.
- **CCIP / remote-chain dependency**: apxUSD is live on Base, BNB Chain, Solana, and Monad. On Solana, a Squads multisig (threshold 3, six voters) with no time lock can mint and freeze apxUSD outside CCIP. On BNB Chain a 3-of-6 Safe, and on Base the Admin Safe, can mint instantly (fork-tested).
- **No public account of the November drawdown**: unlike June, Apyx published no post-mortem.
- **DFDV concentration**: all six founding contributors are executives at DeFi Development Corp. (Nasdaq: DFDV), which is also the protocol's first institutional investor. BVI legal entity with $100 liability cap.
- **No bug bounty program**: notable absence for a protocol with ~$259M Ethereum apxUSD supply.

### Critical Risks

- **Unbacked inventory under a 2-of-4 Safe (gate failure)**: the Liquidity Safe holds ~36.89M apxUSD, ~3.08M apyUSD, and nearly all of the Curve v3 LP. None of it is covered by reserves. Two signers can release it into circulation with no timelock or rate limit, cutting coverage from 98.8% to ~75.7%.
- **Ethereum exit depth is ~$0.5M and issuer-controlled**: Curve v3 absorbs ~500K apxUSD at ~4.4% below par and 1M at ~15.6% below, and its USDC side is under $1M. 99.98% of the LP can be withdrawn by Apyx without a timelock — as the original Curve POL was in June.
- **Reserve coverage below par**: 98.83% at the snapshot after a 93.84% low, with 37% of attested investments in undisclosed derivatives.

---

## Risk Score Assessment

**Scoring Guidelines:**
- Be conservative: when uncertain between two scores, choose the higher (riskier) one
- Use decimals (e.g., 2.5) when a subcategory falls between scores
- Prioritize onchain evidence over documentation claims

### Critical Risk Gates

- [x] **Unverified contract source** -- apxUSD, apyUSD, UnlockReceipt, AccessManager, MinterV0, the rate oracle, and their current implementations are source-verified on Etherscan. The peg-liquidity, CoW order, and redemption contracts are **unverified**. They held ~$1.8K in total at the snapshot, cannot mint apxUSD, and send funds only to Apyx receivers. That is recorded as a category risk rather than a gate failure. **PASS**
- [x] **No audit** -- Five audits: Quantstamp (Feb 2026), Zellic (Mar 2026), Certora (Mar 2026), Quantstamp (Apr 2026, bridged token), and Halborn (Jun 2026, ApyUSD and UnlockReceipt). All publicly published. **PASS**
- [x] **Unverifiable reserves** -- The [Accountable public API](https://api.accountable.apyx.fi/dashboard) was retrieved on November 30, 2026. The fresh response exposes reserve composition, supply (matching onchain `totalSupply()`), a 98.83% collateral ratio, `verifiability = 100`, Nitro-enclave attestation material, and zk proofs. Eight Wolf & Company examination reports (March–October) were independently fetched and read. A Chainlink feed publishes the redemption rate onchain. The undisclosed derivatives, cash scope, and valuation limits are category risks, but reserves remain verifiable through transparent third-party evidence. **PASS**
- [ ] **Total centralization** -- **FAIL.** The weakest path to a material loss is held by a **2-of-4 Safe**, below the three-signer floor. The Liquidity Safe ([`0xe6f8…3c46`](https://etherscan.io/address/0xe6f8ad24367c1038ad1ce15af72a62408ba33c46)) holds ~36.89M apxUSD and ~3.08M apyUSD of pre-minted inventory that Accountable excludes from reserve coverage. Two signers can move it into circulation in one Safe transaction, with no timelock, rate limit, or AccessManager role. That would dilute circulating holders' backing by roughly a quarter, the same effect as an unbacked mint (see *Critical Permission Paths and Weakest Link*). This is the first assessment under the weakest-link rule. The Safe was 2-of-4 with ~15.91M apxUSD on October 5, when the report passed this gate.

**Gate FAILED. Score set to 5.0.** Category scores below are kept for reference and for the conditions that would clear the gate.

### Category Scores

#### Category 1: Audits & Historical Track Record (Weight: 20%)

- **Audits**: 5 audits from reputable firms, all publicly published. Certora identified 14 findings (1 High, fixed). Halborn reviewed the live exit queue (0 Critical/High).
- **Bug Bounty**: None found (Immunefi 404, Cantina "Bounty not found" on November 30, 2026).
- **Time in Production**: ~285 days.
- **TVL**: ~258.57M Ethereum apxUSD supply (cap 750M), including ~19.73M escrowed for Base (~9.62M), BNB Chain (~2.69M), Solana (~6.63M), and Monad (~0.78M). DefiLlama tracks ~$252.6M circulating.
- **Incidents**: **Two depeg episodes.** June 2026: apxUSD fell to a daily low of $0.749 and needed four months to approach par. November 2026: apxUSD fell to $0.931 on November 21 as Accountable coverage fell to 93.84%. No exploit, realized custody loss, or smart-contract failure was identified. Apyx published a post-mortem for June but none for November.

**Audits subcategory: ~3** — broad audit coverage, including the exit queue, pulled toward the middle of the range by the absence of a bug bounty and by unaudited, unverified operational contracts.

**Historical Track Record subcategory: ~4.5** — in the 6–12 month band (anchor 3) with >$100M scale, raised by two depeg episodes in nine months and reserve coverage below par for most of the observed window.

**Score: 3.75/5** — `(3 + 4.5) / 2`. Held. The added audit coverage offsets nothing on the track record, which now has a second depeg.

#### Category 2: Centralization & Control Risks (Weight: 30%)

**Subcategory A: Governance**

- **Weakest link: a 2-of-4 Safe controls ~36.9M of unbacked apxUSD inventory** with no timelock (see *Critical Permission Paths and Weakest Link*).
- Zero-delay paths over user funds held by 4-of-6 and 4-of-7 Safes: Admin Safe → instant UnlockReceipt upgrade (~10.34M apxUSD); Guardian Safe → CCIP escrow withdrawal (~19.73M apxUSD).
- Core apxUSD/apyUSD upgrades and the mint path keep multi-day timelocks: 3-day upgrade delay, 3-day target-admin delay, 7-day role-grant delay for ADMIN_ROLE and roles 21–25, 4-hour mint delay with a 10M/day rate limit and cancel role.
- All six Admin Safe owners also sit on the Guardian Safe, so the two Safes are not independent.
- Rate Oracle has **no timelock** but prices only the drained original Curve pool.
- **Remote chains**: a Squads vault (threshold 3, six voters, `time_lock = 0`) co-signs the Solana mint authority and holds the freeze authority. A 3-of-6 Safe on BNB Chain and the Admin Safe on Base can mint remote apxUSD instantly. Ethereum-side inbound limits: 2M/day Solana, 5M/day Base, 0.1M/day BNB.

**Governance Score: 5.0** — Raised from 3.5. The template's governance row 5 covers a material-loss path held by fewer than three signers, which is the gate condition above. The 4-of-6 and 4-of-7 zero-delay paths would alone support about 4.0. *Rescored under the weakest-link governance rule; the Liquidity Safe threshold is unchanged since October, though its inventory grew from ~15.9M to ~36.9M apxUSD.*

**Subcategory B: Programmability**

- apxUSD: Standard ERC-20, no onchain exchange rate needed (1:1 stablecoin).
- apyUSD: ERC-4626 with programmatic exchange rate; exit via UnlockReceipt with an onchain fee curve.
- Yield distribution: 28-day linear vesting is programmatic, but initial deposits are admin-initiated.
- NAV: published onchain through a Chainlink feed, apparently sourced from Accountable, but not enforced by apxUSD mint/redeem.
- Inventory and circulating supply are managed manually through Safe transfers.
- Rate oracle: Manually set, no automation, no staleness check.

**Programmability Score: 3.5** — Held. Hybrid system with onchain vault accounting and an onchain NAV feed. Mint/redeem, peg operations, and inventory release remain manual.

**Subcategory C: External Dependencies**

- **Critical**: Preferred share collateral (STRC), undisclosed preferred stock derivative counterparties, and custody providers (Alpaca; xStocks/Payward for STRCx)
- **High**: Curve v3 and Uniswap V4 venues; Chainlink CCIP across four remote chains
- **Medium**: Chainlink NAV feed, Gnosis Safe infrastructure

**Dependencies Score: 4.0** — Held. Critical dependency on offchain and tokenized equity custody, concentrated in a single issuer's preferred stock, now with an undisclosed derivative layer. Exit liquidity depends on issuer-owned venues.

**Centralization Score = (5.0 + 3.5 + 4.0) / 3 = 4.17**

**Score: 4.17/5** — Raised from 3.67 by the Governance rescoring.

#### Category 3: Funds Management (Weight: 30%)

**Subcategory A: Collateralization**

- Accountable reports **98.83%** asset-reserve coverage of circulating supply ($119.27M vs 120.68M), a ~$1.41M shortfall, and a $0.9785 redemption value. Coverage has been below 100% on every daily point since October 12, with a low of 93.84%.
- Coverage depends on excluding ~$137.9M of protocol inventory and POL (53.3% of total supply). Asset reserves are 46.1% of total supply.
- October 31 attested investments: $5.3M STRC at Alpaca, $73.0M onchain STRCx, and **$46.5M of undisclosed preferred stock derivatives**.
- Apyx's two STRCx Safes held 736,821 STRCx on October 31, matching Wolf's onchain figure; the Operations Safe alone fell from 713,088 to 323,909 by the snapshot.
- Cash/short-term Treasuries (~$19.3M per Accountable) are undisclosed in instrument and custodian and are outside the Wolf scope.
- Reserve is equity and equity derivatives (not stablecoins). STRC posted its largest-ever drawdown in June.

**Collateralization Score: 4.0** — Raised from 3.5. Coverage is back below par, more than a third of attested assets are derivatives with unknown counterparties, and attested STRC at Alpaca and onchain both fell sharply.

**Subcategory B: Provability**

- apyUSD exchange rate: onchain (ERC-4626)
- apxUSD collateral: hybrid offchain/tokenized/derivative. Eight Wolf & Company reports cover March–October 2026 and are independently downloadable. They do not opine on liabilities, cash, or collateral coverage.
- The Accountable API has no derivatives category, so how the $46.5M of derivatives appears in its "STRC" line is undocumented.
- Accountable is live, reconcilable, and enclave-attested. Its ratio and the Chainlink feed both fell with reserves in November, so the reporting tracked the event this time.
- Onchain STRCx is fully attributable to two Apyx Safes. ~$40.7M of reported inventory/POL is not reconciled to addresses.

**Provability Score: 3.5** — Raised from 3.0. The reporting stack worked in November and onchain STRCx reconciles to two Apyx Safes. Derivatives now make up 37% of attested investments with no disclosed terms, and the share of backing visible onchain fell.

**Funds Management Score = (4.0 + 3.5) / 2 = 3.75**

**Score: 3.75/5** — Raised from 3.25.

#### Category 4: Liquidity Risk (Weight: 15%)

- **Exit mechanism**: no direct redemption for general holders. apxUSD redemption is whitelisted and priced at redemption value; the new onchain redemption contracts are gated to four addresses and unused. apyUSD exits take 3–20 days. Rubric band **4**.
- **Depth**: Curve v3 absorbs ~100K apxUSD at ~2.5% below par and ~500K at ~4.4%; its USDC side is ~0.96M. Band **4**.
- **Large-holder impact**: a 1M apxUSD Curve sale clears ~15.6% below par, and larger sales exhaust the pool's USDC. Band **4–5**.
- **Supply-to-liquidity ratio**: ~258.6M supply against ~13.4M of Curve v3 and V4 apxUSD inventory is **~19×** on the most generous reading.
- **Modifiers**: the "maintained liquidity during major drawdowns: −0.5" modifier does **not** apply — POL was withdrawn in June, and the CoW and peg inventory was gone by the November drawdown.

**Score: 4.5/5** — Raised from 4.0. The rubric dimensions average ~4.2 and round up because nearly all measured depth is Apyx-owned and withdrawable without a timelock. Measured depth fell from ~$1M at 2.5% slippage to ~$0.1M.

#### Category 5: Operational Risk (Weight: 5%)

- **Team**: Public. Six named founding contributors with verifiable backgrounds (Kraken, Goldman Sachs, Binance, DFDV).
- **Documentation**: Gaps. The unlocking docs describe the legacy queue and a different fee schedule, and the derivatives, redemption contracts, and November drawdown are undocumented.
- **Legal Structure**: BVI entity, US/EU/EEA geo-blocked. Attested assets are held by Preference Foundation, whose jurisdiction and relationship to the BVI entity are not disclosed.
- **Incident Response**: Strong in June (post-mortem within days); none published for November.
- **Scope**: Four new product families registered on the shared AccessManager on November 24.
- **Code Availability**: Core contracts verified and open-sourced; the exit-queue contracts were audited from a private repository, and three operational contract types remain unverified.

**Score: 3.5/5** — Raised from 3.0 for the documentation gaps, the missing November disclosure, and product sprawl on shared governance.

### Final Score Calculation

```
Final Score = (Centralization × 0.30) + (Funds Mgmt × 0.30) + (Audits × 0.20) + (Liquidity × 0.15) + (Operational × 0.05)
```

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Audits & Historical | 3.75 | 20% | 0.75 |
| Centralization & Control | 4.17 | 30% | 1.25 |
| Funds Management | 3.75 | 30% | 1.125 |
| Liquidity Risk | 4.5 | 15% | 0.675 |
| Operational Risk | 3.5 | 5% | 0.175 |
| **Category-weighted score** | | | **3.97** |
| **Gate Override** | | | **Total centralization → 5.0** |
| **Final Score** | | | **5.0/5.0** |

**Final Score: 5.0/5.0** (gate failure override — total centralization). The category-weighted score of 3.97 would sit in the Elevated tier.

### Risk Tier

| Final Score | Risk Tier | Recommendation |
|------------|-----------|----------------|
| **1.00–1.49** | **Minimal Risk** | Approved, high confidence |
| **1.50–2.49** | **Low Risk** | Approved with standard monitoring |
| **2.50–3.49** | **Medium Risk** | Approved with enhanced monitoring |
| **3.50–4.49** | **Elevated Risk** | Limited approval, strict limits |
| **4.50–5.00** | **High Risk** | Not recommended |
| **N/A** | **Not Rated** | Terminal — do not use (exploited or wound down) |

**Final Risk Tier: High Risk — Not recommended**

> The Total centralization gate fails. A 2-of-4 Safe holds ~36.9M apxUSD of pre-minted inventory that reserves do not cover, and can release it with no timelock or rate limit. Without the gate the protocol would score 3.97 (Elevated): apxUSD depegged again to $0.931 in November, reserve coverage is below par, 37% of attested investments are undisclosed derivatives, and exit depth is ~$0.5M of issuer-owned liquidity.

---

Apyx's core apxUSD and apyUSD contracts are unchanged since May 27, and their upgrade and mint paths keep multi-day timelocks, a 10M/day mint rate limit, and a cancel role. Those controls do not reach most of the value at risk. Apyx holds more than half of total supply as inventory and POL that the reported reserves do not cover. The largest block, ~36.9M apxUSD, sits in a 2-of-4 Safe and can be moved with an ordinary Safe transaction. The ~10.34M apxUSD apyUSD exit queue and the ~19.73M CCIP escrow can each be taken by a 4-of-6 or 4-of-7 Safe without a timelock.

The November drawdown repeated June on a smaller scale. Reserve coverage fell to 93.84% and apxUSD to $0.931. This time the Accountable ratio and the Chainlink NAV feed both moved with it. Behind the reserve figures, attested STRC at Alpaca fell to $5.3M, onchain STRCx in the Operations Safe more than halved, and $46.5M of undisclosed preferred stock derivatives appeared in the October attestation.

**Residual concerns underlying the gated score:**
- **Unbacked inventory under two signers.** ~36.9M apxUSD plus ~3.08M apyUSD in the 2-of-4 Liquidity Safe (gate failure).
- **Zero-delay paths over user funds.** UnlockReceipt (~10.34M) via the Admin Safe; CCIP escrow (~19.73M) via the Guardian Safe.
- **Second depeg and below-par coverage.** $0.931 low on November 21; coverage below 100% since October 12.
- **Undisclosed derivatives.** $46.5M (37%) of attested investments with no named instruments or counterparties.
- **Issuer-owned exit depth of ~$0.5M.** 99.98% of the Curve v3 LP is in the same 2-of-4 Safe.
- **Shrinking onchain backing.** Apyx STRCx 958,093 (September 30) → 736,821 (October 31); Operations Safe 713,088 → 323,909 at the snapshot.
- **Zero-timelock remote mint authority.** A Squads vault on Solana, a 3-of-6 Safe on BNB Chain, and the Admin Safe on Base can each mint their chain's apxUSD without a timelock.
- **No bug bounty and no November disclosure.**

**Conditions to clear the gate and for continued or increased exposure**, roughly in order of how much each would move the score:

1. **Put protocol inventory behind the same controls as minting.** Hold inventory and POL in a Safe with at least three required signers and a timelock, or burn surplus inventory so that circulating supply is the only supply. This clears the gate.
2. **Set a non-zero target-admin delay on the UnlockReceipt** and move the CCIP pool owner behind a timelock.
3. **Disclose the preferred stock derivatives**: instruments, counterparties, margining, leverage, and how they appear in Accountable's "STRC" line.
4. **Restore coverage above 100% with a buffer** that survives a plausible STRC drawdown, and reconcile inventory/POL and STRCx to published addresses.
5. **Restore a credible onchain exit** that Apyx cannot unilaterally withdraw.
6. **Peg recovery.** apxUSD sustained above $0.99 for 30 days.
7. **Put remote minters behind timelocks.** Remove the Squads vault from the Solana mint authority (or set a Squads time lock) and drop the freeze authority. Set non-zero target-admin and role-grant delays on the BNB Chain and Base AccessManagers.
8. **Publish an account of the November drawdown** and update the unlocking docs to the live fee curve.
9. **Verify the peg-liquidity, CoW, and redemption contracts** on Etherscan.
10. **Launch a bug bounty program** (Immunefi / Cantina / Safe Harbor).

**Monitoring priorities:**
- **Liquidity Safe apxUSD, apyUSD, and LP movements** — the gate-failing path.
- **apxUSD market price** — not the Curve virtual price.
- Accountable coverage, inventory + POL, and any reclassification between them.
- UnlockReceipt upgrades, role remaps, and fee-curve changes; CCIP pool `RebalancerSet` / `LiquidityRemoved`.
- Monthly Wolf reports, especially the derivatives line (November report expected around December 22).
- STRCx balances of the Operations Safe and the 3-of-6 STRCx Safe `0x7860…52d1`.
- Chainlink APXUSD / USD feed answer and staleness.
- Admin, Guardian, and Liquidity Safe owner/threshold changes; AccessManager role and delay changes.
- CCIP route status and escrow reconciliation across Base, BNB Chain, Solana, and Monad.
- STRC market price, especially over weekends and US market holidays.

---

## Reassessment Triggers

- **Gate-clearing**: Reassess when the Liquidity Safe's inventory moves to a Safe with at least three required signers and a timelock, or when that inventory is burned. Reassess immediately on any Liquidity Safe outflow above 1M apxUSD.
- **Peg-based**: Reassess **upward** if apxUSD sustains above $0.99 for 30 days. Reassess **downward** if it falls below $0.95, on any leg down >3% in 24 hours, or if the discount widens past 5% for a sustained period.
- **Attestation cadence**: Reassess when the November 2026 Wolf report is published (expected around December 22), especially if the derivatives line grows or is disclosed. Also reassess if reports stop appearing, links break, or the scope changes.
- **Redemption mechanics**: Reassess if the onchain redemption contracts process apxUSD or open beyond the four-address whitelist, if the UnlockReceipt fee curve or `unlockingFee` changes, if the deny list is used against a non-sanctions counterparty, or if apxUSD redemption is opened beyond the whitelist.
- **Accountable verification**: Reassess if the dashboard/API becomes unavailable or stale, coverage falls below 95%, inventory + POL moves by more than $10M in a day, Accountable removes or downgrades the Apyx registry entry, or a derivatives category appears.
- **Chainlink NAV feed**: Reassess if the APXUSD / USD feed answers below 0.97, goes stale for more than 26 hours, or diverges materially from Accountable's ratio.
- **Cross-chain / CCIP**: Reassess on any `CCIPPoolUpdated` or `Upgraded` event on the Base, BNB Chain, or Monad tokens, any `RoleGranted` on the Base or BNB AccessManagers, any `RebalancerSet` or `LiquidityRemoved` on the Ethereum pool, any lane paused or added, a higher inbound limit, a Solana Squads mint outside CCIP or a Squads threshold/time-lock change, or remote supply diverging from escrow.
- **Governance-based**: Reassess on any ownership/threshold change to the Admin, Guardian, or Liquidity Safe, any change to `targetAdminDelay` or `roleGrantDelay`, any grant of apxUSD mint roles 1/2/4, any rate-oracle change, any UnlockReceipt upgrade or role remap, or any apxUSD/apyUSD implementation upgrade.
- **Shared-product**: Reassess if alqUSD/aptUSD or the gpUSD/inUSD/robotUSD/cfoUSD families gain an apxUSD mint, burn, or reserve-sharing path, or if the peg-liquidity, CoW, or redemption contracts are upgraded, replaced, or verified.
- **Time-based**: Reassess in 1 month (late December 2026).
- **Supply/TVL-based**: Ethereum supply is ~258.57M. Reassess on any apxUSD mint above 5M, if the supply cap changes, or if the Uniswap V4 PoolManager apxUSD balance drops below 5M tokens.
- **Liquidity-based**: Reassess if a durable third-party venue appears, if the Curve v3 USDC side falls below 0.5M, or if Uniswap V4 apxUSD inventory falls materially.
- **Collateral-based**: Reassess if STRC moves more than 5% from par, if issuer dividend policy changes, if Operations Safe STRCx falls further, or if the basket composition shifts.
- **Market-stress based**: Reassess if BTC falls >10% in 1 hour or >20% in 24 hours and STRC prices, Accountable collateral coverage, or apxUSD peg quality deteriorate, especially over a weekend or holiday.
- **Incident-based**: Reassess after any exploit, unplanned oracle change, or any further NAV/reserve-reporting error.
- **Bug bounty**: Reassess if a bug bounty program is launched.

## Assessment History

| Date | Score | Notes |
|------|-------|-------|
| [March 26, 2026](https://github.com/yearn/risk-score/pull/110) | 5.0 (Gated) | Initial assessment. Failed Critical Risk Gates (no audit, unverifiable reserves, total centralization). |
| [April 19, 2026](https://github.com/yearn/risk-score/pull/140) | 3.5 | All critical gates cleared after governance restructure and attestation publication. Supply ~175M. |
| [May 29, 2026](https://github.com/yearn/risk-score/pull/227) | 3.66 | Tier raised to Elevated Risk. POL concentration (99.96% Curve LP), supply growth outpacing attestation (524M vs 67M attested). |
| [August 1, 2026](https://github.com/yearn/risk-score/pull/373) | 3.72 | June 2026 depeg recorded: apxUSD below par since early June, low ~$0.75, $0.881 at eight weeks. Guardian Safe withdrew ~88% of Curve LP June 1–5 and the remainder by July 6 (~$29M → ~$11.9K). Ethereum supply contracted 524M → 312M via onchain burns; Base and BNB Chain routes are live through CCIP. The 20-day cooldown applies to apyUSD, not direct apxUSD redemption. The deny list controls apxUSD transfers, apyUSD, and the unlock queue. Playwright retrieved Accountable's public API (92.24% asset-reserve coverage, $0.9131 redemption value, 100% dashboard verifiability, Nitro attestation) and all four Wolf examination reports for March–June. The Wolf opinions verify asset existence, ownership, custody, and valuation and name Alpaca for offchain STRC/SATA, but do not attest liabilities or coverage. Audits & Historical 3.5→4.0; Liquidity 4.0→4.5; Funds Management 3.875→3.5. |
| [October 5, 2026](https://github.com/yearn/risk-score/pull/511) | 3.57 | apxUSD recovered from $0.881 to $0.988. Accountable asset-reserve coverage rose from 92.24% to 100.70% (above 100% since September 20), with ~$125.9M of Apyx inventory/POL excluded from circulating supply. Chainlink APXUSD/USD NAV feed returned to 1.0 on September 16. Apyx re-seeded issuer-owned liquidity: Curve v3 (~$4.8M, 85.3% LP in a 2-of-4 Safe; ~1M clears ~2.5% below par), an unverified NAV-bounded peg contract, and CoW orders. Wolf July/August reports are securities-only and show SATA at $0. Guardian Safe raised to 4-of-7. The Solana CCIP lane is live (~6.01M; escrow reconciles). Its mint authority includes a 3-of-7 Squads vault with no time lock, which can mint outside CCIP and freeze holders (read via public Solana RPC). alqUSD/aptUSD launched on the shared AccessManager without an apxUSD mint path. Audits & Historical 4.0→3.75; Centralization 3.5→3.67 (Governance 3.0→3.5); Funds Management 3.5→3.25; Liquidity 4.5→4.0. |
| [November 30, 2026](https://github.com/yearn/risk-score/pull/625) | 5.0 (Gated) | Total centralization gate fails under the weakest-link rule added October 30: a 2-of-4 Safe holds ~36.9M of pre-minted apxUSD that reserves do not cover. apxUSD fell to $0.931 on November 21 and Accountable coverage has been below 100% since October 12 (93.84% low, 98.83% at snapshot); Wolf's October report adds $46.5M of undisclosed preferred stock derivatives. Category-weighted 3.97: Centralization 3.67→4.17 (Governance 3.5→5.0); Funds Management 3.25→3.75; Liquidity 4.0→4.5; Operational 3.0→3.5; Audits held. |
