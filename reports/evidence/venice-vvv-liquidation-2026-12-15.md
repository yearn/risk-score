# Venice VVV liquidation sale replay

Replayed December 15, 2026 on a local Anvil fork of [Base block 70,371,841](https://basescan.org/block/70371841).
The block hash is `0xe42aeb06be6379256ffe027fdb73a22de725e922d03ed71352b36737d3105b36`.

## Inputs and execution

- **Prices.** Oracle reference $22.5453 at snapshot spot and $15.8774 at the main borrower's trigger. ETH was held at $1,462.4152 and USDC was valued at $1. The Morpho market LLTV is 77%.
- **Fork setup.** A local swap helper was funded with 20M VVV from the Venice treasury's fork balance. The helper called the listed pools directly. Each tested tranche started from a fresh snapshot of either the spot state or the repriced state.
- **Trigger repricing.** Sell VVV into each concentrated pool with 5M VVV as the input limit and `sqrtPriceLimitX96 = floor(sqrt(rawPrice × 2^192))`. VVV is token1 in these pools. Use `rawPrice = ETH_USD / 15.8774` for WETH pairs or `10^12 / 15.8774` for USDC pairs. The vAMM was repriced with up to six iterations. While its reserve-ratio price exceeded `15.8774 × 1.0005`, sell `max(1 VVV, reserveVVV × (sqrt(currentPrice / 15.8774) − 1) / 0.997)` using the pool's actual `getAmountOut`. LP positions stayed fixed.
- **Routing.** Split each tranche in raw token units into 80 chunks, with any remainder in the final chunk. Use `eth_call` to quote each chunk against the pools in the order below and reject reverted or partial fills. Execute the best quote by USDC-equivalent output, favoring the first pool on ties. The next chunk sees the updated pool state.
- **Settlement assumption.** Count USDC received and value WETH received at the ETH reference less 0.5%. The swaps ran in sequential fork transactions. Actual WETH-to-USDC conversion, Morpho seizure and repayment in the same transaction, transaction gas, financing costs, LP withdrawals and offchain liquidity refill are outside the replay.
- **Break-even.** With a liquidation incentive factor of `1 / 0.931`, repaying USDC to seize a tranche costs `VVV sold × oracle price × 0.931`, before rounding and execution costs. A sale clears modeled break-even when proceeds meet that repayment, equivalent to a maximum 6.90% sale discount. [Morpho Blue liquidation](https://docs.morpho.org/learn/concepts/blue/liquidation/)

## Pools and route allocations

The 1-VVV quotes are USDC equivalents gross of the WETH valuation haircut. They reflect pool fees and the trade's price impact. Repricing and tranche columns count executed pool swaps.

| Pool | Shape | Quote asset | Spot quote | Trigger quote | Reprice swaps | 23,000 VVV at trigger | Full seizure at trigger |
|------|-------|-------------|-----------:|--------------:|--------------:|---------------------:|------------------------:|
| [`0xdeBA…1626`](https://basescan.org/address/0xdeBAEbE5B2729f7D62072b2eA40472d78d2C1626) | Concentrated | WETH | 22.503 | 15.820 | 1 | 29 | 3 |
| [`0x0178…A5Ce`](https://basescan.org/address/0x01784ef301D79e4B2DF3a21ad9a536d4cF09A5Ce) | vAMM | WETH | 22.501 | 15.830 | 1 | 37 | 72 |
| [`0x1D2b…bB69`](https://basescan.org/address/0x1D2bdB7117a5A7D7fE4c1d95681a92e4Df13bB69) | Concentrated | WETH | 22.502 | 15.718 | 1 | 6 | 2 |
| [`0x67A1…6530`](https://basescan.org/address/0x67A11022B7B6ed66f81233F6C8Ed6e48F7826530) | Concentrated | USDC | 22.508 | 15.828 | 1 | 2 | 1 |
| [`0xc5De…533A`](https://basescan.org/address/0xc5De7F0514E7531dea5d71A30597c4cf131f533A) | Concentrated | USDC | 22.530 | 15.635 | 1 | 0 | 0 |
| [`0x7eC6…Bc6c`](https://basescan.org/address/0x7eC6C9D993D9832Aa654593f2Dbc21303650Bc6c) | Concentrated | WETH | 22.493 | 15.819 | 1 | 4 | 1 |
| [`0x9f11…3ffE`](https://basescan.org/address/0x9f11C9E86Ef74dD8Bc6b3eEfA9Ff20a96B7f3ffE) | Concentrated | WETH | 22.520 | 15.709 | 1 | 0 | 0 |
| [`0xA135…9fbE`](https://basescan.org/address/0xA135B59Fe221C0c8D441294f97f96Fbc37Bc9fbE) | Concentrated | WETH | 22.498 | 15.819 | 1 | 2 | 1 |
| [`0x8eaF…A0D9`](https://basescan.org/address/0x8eaF39189c73819D3949cAB2b1a7AFCE8e3bA0D9) | Concentrated | WETH | 22.521 | 15.817 | 1 | 0 | 0 |
| [`0x46D3…d7dd`](https://basescan.org/address/0x46D398A5b33709877f50c8918A7eE96F1Be1d7dd) | Concentrated | WETH | 22.501 | 15.711 | 1 | 0 | 0 |
| [`0xF85f…9191`](https://basescan.org/address/0xF85fA96193f411AE7bAA892Dd4AbB7dAceDF9191) | Concentrated | USDC | 22.451 | 15.635 | 1 | 0 | 0 |

## Trigger results

| VVV sold | Oracle value | USDC-equivalent proceeds | Sale discount | Modeled repayment | Surplus before costs |
|---------:|-------------:|-------------------------:|--------------:|------------------:|---------------------:|
| 2,000 | $31,754.80 | $31,307.53 | 1.4085% | $29,563.72 | 1,743.81 USDC |
| 10,000 | $158,774.00 | $153,173.54 | 3.5273% | $147,818.59 | 5,354.94 USDC |
| 20,000 | $317,548.00 | $298,144.46 | 6.1104% | $295,637.19 | 2,507.28 USDC |
| 22,000 | $349,302.80 | $326,178.24 | 6.6202% | $325,200.91 | 977.34 USDC |
| 23,000 | $365,180.20 | $340,076.77 | 6.8743% | $339,982.77 | 94.00 USDC |
| 25,000 | $396,935.00 | $367,640.29 | 7.3802% | $369,546.49 | -1,906.19 USDC |
| 50,000 | $793,870.00 | $684,209.89 | 13.8134% | $739,092.97 | -54,883.08 USDC |
| 100,000 | $1,587,740.00 | $1,146,894.07 | 27.7656% | $1,478,185.94 | -331,291.87 USDC |
| 200,000 | $3,175,480.00 | $1,676,169.36 | 47.2152% | $2,956,371.88 | -1,280,202.52 USDC |
| 250,000 | $3,969,350.00 | $1,836,937.04 | 53.7220% | $3,695,464.85 | -1,858,527.81 USDC |
| 300,000 | $4,763,220.00 | $1,965,154.54 | 58.7431% | $4,434,557.82 | -2,469,403.28 USDC |
| 386,159 | $6,131,200.91 | $2,131,022.58 | 65.2430% | $5,708,148.04 | -3,577,125.46 USDC |

## Snapshot spot results

| VVV sold | Oracle value | USDC-equivalent proceeds | Sale discount | Modeled repayment | Surplus before costs |
|---------:|-------------:|-------------------------:|--------------:|------------------:|---------------------:|
| 25,000 | $563,632.50 | $559,628.89 | 0.7103% | $524,741.86 | 34,887.04 USDC |
| 50,000 | $1,127,265.00 | $1,118,314.98 | 0.7940% | $1,049,483.72 | 68,831.27 USDC |
| 100,000 | $2,254,530.00 | $2,233,398.07 | 0.9373% | $2,098,967.43 | 134,430.64 USDC |
| 200,000 | $4,509,060.00 | $4,442,406.49 | 1.4782% | $4,197,934.86 | 244,471.63 USDC |
| 250,000 | $5,636,325.00 | $5,442,645.40 | 3.4363% | $5,247,418.58 | 195,226.83 USDC |
| 300,000 | $6,763,590.00 | $6,240,495.27 | 7.7340% | $6,296,902.29 | -56,407.02 USDC |
| 386,159 | $8,706,070.50 | $7,156,551.05 | 17.7981% | $8,105,351.64 | -948,800.59 USDC |

The 23,000 VVV trigger run passes before costs with about $94 of modeled headroom. The 25,000 VVV run loses money before costs. The full-seizure run uses a whole-token approximation of the borrower's ~386,160 VVV seizure to compare with the original simulation.
