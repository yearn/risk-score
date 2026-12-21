# f(x) Protocol fxSAVE: Fund Flows

- **Report:** [f(x) Protocol fxUSD](../report/fx-fxusd.md)
- **As of:** December 21, 2026 (Ethereum block [26,678,250](https://etherscan.io/block/26678250))

How funds move through fxSAVE and the Stability Pool. Parameters are live values at the block
above. The report judges the risks: see [Liquidity Risk](../report/fx-fxusd.md#liquidity-risk)
for withdrawal limits and [Collateralization](../report/fx-fxusd.md#collateralization) for what
backs the pool.

Contracts: [fxSAVE](https://etherscan.io/address/0x7743e50F534a7f9F1791DdE7dCD89F7783Eefc39)
([implementation](https://etherscan.io/address/0xe4031e271809d20074e4bef1caeefec5f710e8a6#code)),
[Stability Pool fxSP](https://etherscan.io/address/0x65C9A641afCEB9C0E6034e558A319488FA0FA3be)
([implementation](https://etherscan.io/address/0x9cfefd90d4c8428d4cbac9baaa6d52c6ba7897f9#code)),
[PoolManager](https://etherscan.io/address/0x250893CA4Ba5d05626C785e8da758026928FCD24)
([implementation](https://etherscan.io/address/0xa70dddb8ddd06b1c26061d998e041748b18ecf85#code)),
[fxUSD](https://etherscan.io/address/0x085780639CC2cACd35E474e71f4d000e2405d8f6)
([implementation](https://etherscan.io/address/0xf729422d68c2cf00574fb5712972454cf402a9b1#code)).

## Deposit

Deposits enter the Stability Pool first; fxSAVE stakes the pool shares and compounds rewards
back into them.

```text
 user
   |  USDC  (valued at Chainlink USDC/USD; reverts below $0.995)
   |  or fxUSD (valued at exactly $1)
   v
 Stability Pool (fxSP) ......... mints fxSP at the pool's USD value per share
   |      `-- asset manager can move pool USDC into the Aave V3 strategy (no delay)
   |  fxSP
   v
 fxSAVE (ERC-4626) ............. mints fxSAVE at convertToAssets()
   |  fxSP, batched once above a threshold
   v
 Convex vault --> f(x) gauge ... earns FXN + wstETH rewards
                      |
                      |  harvest(): caller gets a 0.01% bounty, protocol fee 0%;
                      |  the harvester sells the rest for USDC and deposits it
                      |  into the Stability Pool
                      v
 fxSAVE receives the new fxSP --> share rate (fxSP per fxSAVE) rises
```

## Redeem

Both routes end in a pro-rata mix of fxUSD and USDC, priced at payout time. The holder cannot
choose USDC.

```text
 A) fxSAVE.redeem()                          B) fxSAVE.requestRedeem()
    burn fxSAVE, unstake from gauge,            burn fxSAVE, unstake from gauge,
    send fxSP to the holder at once             move fxSP to the holder's LockedFxSaveProxy,
          |                                     which calls pool.requestRedeem()
          v                                              |
    holder then calls either:                            |  wait the cooldown (60 min;
     - pool.instantRedeem(): now,                        |  timelock can raise it to 7 days)
       1% fee, kept by the pool                          v
       (timelock can raise it to 5%)              fxSAVE.claim(receiver)
     - pool.requestRedeem(), wait 60 min,         -> proxy calls pool.redeem(), no fee
       pool.redeem(): no fee                      (CLAIM_FOR_ROLE holders can claim
          |                                        any owner's request to any receiver)
          v                                              v
 Stability Pool pays shares x (fxUSD, USDC) / total shares
 USDC comes from the pool's balance first, then from the Aave strategy
```

## Rebalance and liquidate

A long position is rebalanced when its debt reaches 88% of its collateral (2.5% bonus, partial)
and liquidated at 95% (4% bonus, whole position). The pool keeps its USD value but not the bonus,
and its fxUSD/USDC mix becomes whatever keepers pay in.

```text
 keeper --- pool.rebalance(pool, tokenIn, maxAmount, minCollOut) ---> Stability Pool
                                                                          |
          uses the pool's fxUSD first, its USDC only once fxUSD runs out  |
                                                                          v
                                    PoolManager.rebalance() / liquidate()
                                    (only the pool may call while it has >= 10,000 shares)
                                                                          |
        +-----------------------------------+-----------------------------+
        v                                   v                             v
 pool fxUSD burned                  pool USDC, if used:          collateral + bonus,
 = position debt repaid             -> fxUSD contract reserve,   minus 10% of the bonus
                                    later spent by the peg       to the protocol
                                    keeper to buy back and           |
                                    burn fxUSD                       v
                                                                   keeper

 keeper pays the pool the same USD value in tokenIn:
   fxUSD counted at exactly $1   |   USDC at Chainlink USDC/USD (reverts below $0.995)

    fxUSD >= $1: USDC is cheaper to pay  -> pool shifts to USDC
    fxUSD <  $1: fxUSD is cheaper to pay -> pool fills with fxUSD
```

From November 21 to December 21, 2026, 177 of 182 rebalances burned 3.23M of the pool's fxUSD
and keepers paid back 3.23M USDC; none used the pool's USDC and there were no liquidations
(event scan in [PR #645](https://github.com/yearn/risk-score/pull/645)).
