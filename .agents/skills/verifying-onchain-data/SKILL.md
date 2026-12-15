---
name: verifying-onchain-data
description: Reading roles, permissions, and mint authority directly from contracts with cast and the Etherscan API, for the privileged-access sections of a risk report.
---

# Verifying onchain data

First follow the [environment requirements](../../../AGENTS.md#environment)
and the [Etherscan reference](https://docs.etherscan.io/llms.txt) for current
endpoint parameters, supported chains, and response handling.

## Snapshot

Confirm the RPC chain ID and choose a fixed block for related supply, balance,
role, and proxy reads. Record its number, hash, and timestamp once in the PR's
Snapshot section; the report header carries only the date. Pass `--rpc-url "$RPC_URL" --block "$SNAPSHOT_BLOCK"` to
`cast call` and `cast storage`; end log scans at that block.

For cross-chain checks, choose a block per chain near the same timestamp and
record each separately. Never reuse a block number across chains. If an API only
serves current data or historical reads fail, label the different timestamp or
unverified check; do not present mixed states as one snapshot.

## Permission and mint-authority enumeration workflow

Use these steps for every permissioned role on contracts that hold, account
for, or can move user deposits: token, vault, strategy, custody, redemption,
oracle, bridge, proxy, access manager, and critical dependency contracts.
Include timelock proposer/executor/canceller/admin roles. Inventory each role
and its holders, then identify which capabilities can cause a material loss: a
loss of the collateral or main asset users deposited. Pause-only roles block
exits but cannot cause a material loss; record them and accept EOA holders.
The same applies to emergency roles held by an EOA or low-threshold Safe (e.g.
2/7) when code limits them to pausing, shutting down, or returning funds to the
vault or protocol; confirm they cannot upgrade, grant roles, send funds to an
arbitrary address, or set loss-causing parameters.

Custody wallets are part of this inventory. Any address that holds deposited
collateral or reserves can move it, so list each reserve-holding EOA, MPC, or
Safe wallet with its balance and onchain safeguards. Record the demonstrated
custody authority in Critical Permission Paths. For each MPC wallet, record the
provider, the documented threshold, and the independent source tying the address
to the provider, then apply the [MPC wallet rule](../../../reports/README.md#mpc-wallet-rule).
Check the threshold per wallet: a figure given for controller wallets does not
cover custody wallets. The quorum can't be confirmed onchain, so add the rule's
validation notice to the report and mark missing proof `TODO`. Apply the Total centralization gate to demonstrated
material loss paths.

1. Read verified source for each privileged entrypoint and its access checks.
   Map direct transfers or withdrawals, unbacked minting, strategy or collateral
   changes, oracle or accounting changes, pausing or redemption blocks, fee
   changes, role grants, and upgrades. Include custom access managers, owner
   checks, whitelists, and delegated or module execution paths; a role name
   alone does not establish its effective power. Resolve role constants from
   source or getters; commonly
   `cast keccak "MINTER_ROLE"`. `DEFAULT_ADMIN_ROLE` is zero bytes32.
2. Enumerate every holder using the contract's actual mechanism:
   - **AccessControlEnumerable:** `getRoleMemberCount(role)`, then
     `getRoleMember(role, i)` for every index from zero to count minus one.
   - **Plain AccessControl:** scan `RoleGranted`/`RoleRevoked` from deployment
     through the snapshot block and confirm candidates with `hasRole`.
     Paginate all results and split capped block ranges. API errors or partial
     history do not establish an empty role set.
   - **Whitelist mappings:** scan grant/removal events and check current mapping
     values, such as Liquity-style `mintList(address)`.
   - **Ownable:** read `owner()` and verify its protected functions. Ownership
     alone does not imply mint authority.
3. Resolve `getRoleAdmin(role)` and enumerate its holders using the same steps
   to identify who can grant or revoke authority. Follow ownership, proxy
   admin, upgrade, and timelock paths to the ultimate controller. For timelocks,
   read `getMinDelay()` and verify whether the specific action must pass through
   it or has a faster path. For an OpenZeppelin `AccessManager`, read
   `canCall(caller, target, selector)` for each material function and
   `getTargetAdminDelay(target)` for each managed target; values differ per
   target, so do not extrapolate one to all.
4. Classify holders as EOA, Safe, or identified contract using verified source
   and public attribution. Apply the [multisig standard](references/governance.md).
   For each material power, record the target contract and function, current
   holder, effective approval threshold, delay, caps or allowlists, and assets
   exposed. Distinguish a direct ability to move funds from an indirect ability
   to obtain it through role changes or upgrades. Before treating a
   code-enforced restriction (slippage, allowlist, fixed recipient, cap) as
   limiting, dig deeper:
   - Who sets the bound, and is that setter weaker than the caller? A
     slippage or allowlist setter held by an EOA is itself a material path.
   - Can the caller manipulate the price reference, such as a spot pool
     price, a caller-supplied quote, or a stale oracle?
   - Can repeated calls compound per-call losses, for example swapping back
     and forth between allowlisted assets at maximum slippage? Look for rate
     limits, cooldowns, and cumulative caps.
   - Can an allowlisted router, solver, or target execute arbitrary calldata,
     or can the caller pick a counterparty it controls?
   - Do approvals or residual balances outlive the call?
   - For every restricted function that writes a price, NAV, exchange rate,
     or accounting value, read the per-call limit in **both** directions,
     including emergency, markdown, and protection-mode paths. A delay, mode
     switch, or cooldown is not a limit on size; record the floor or ceiling
     one call can reach and what it reprices.
   Record a bounded role as low-impact only when code bounds its cumulative
   loss (rate limit, cooldown, cumulative or per-period loss cap, or an
   oracle-based slippage reference the caller cannot set); cite the code that
   enforces each bound. Unbounded repeated calls are a material path.
5. Reconcile each privileged minter with a `mints` edge in
   `reports/graph/<slug>.yaml`.

Compare the material paths by potential loss and enforceable barriers. Identify
the weakest credible path, including an EOA or low-threshold Safe that can move
funds or acquire that power, even if another path has a stronger timelock. Show
the concrete call/control chain and evidence. If multiple paths are comparably
weak, name them. If source, events, or historical reads cannot establish a
complete role inventory, mark the gap `TODO` and do not claim exclusivity.

## Contract verification status

Apply the [source-verification gate](../../../reports/README.md#critical-risk-gates).
For proxies, verify the implementation's source. On EIP-1967 proxies, use
`cast storage` and decode the last 20 bytes of these slots:

- Implementation: `0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc`
- Admin: `0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103`

Query `GET /v2/api?module=contract&action=getsourcecode&address=0xADDR&chainid=<id>`.
Check API success before interpreting an empty `SourceCode` as unverified.
Resolve other proxy patterns from source; do not invent an admin for an
immutable contract or minimal proxy.
