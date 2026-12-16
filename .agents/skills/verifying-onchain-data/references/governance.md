# Governance and multisigs

For each Safe, read `getThreshold()` and `getOwners()`. Record threshold and
owner count. Signer identities are not needed: do not research, attribute or
list who the signers are.

Check owner overlap between Safes presented as independent, owners that hold
other privileged roles, and contract owners. Describe material overlap directly
with linked addresses; an exhaustive signer list is unnecessary. Listing signer
addresses is not itself a review finding.

For reassessments, compare the **owner address set**, not just its count, and
threshold against the previous snapshot. A one-for-one owner replacement leaves
both count and threshold unchanged. Use historical `getOwners()` at the previous
snapshot block, a recorded owner set, or owner-change events since that snapshot.
If no reliable baseline can be recovered, mark continuity unverified and assess
the current composition; do not assume it is unchanged.

Revisit overlap when the threshold or owner set changed. Keep snapshot
provenance available for the next refresh without adding signer lists to the
report.
