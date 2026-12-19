# Stellar Hacks: Full Orbit — submission draft (DO NOT SUBMIT before Septian approves)

Deadline: **29 Dec 2026 20:00 UTC = 30 Dec 2026 03:00 WIB**. Target submit T-24h: by 29 Dec 03:00 WIB.
Event: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail

## Title
OrbitClaim — batch payouts on Stellar claimable balances

## One-liner
Split one Stellar payment into many claimable balances: recipients claim with
a link before expiry, unclaimed money returns to the payer automatically —
enforced by Stellar predicates, no escrow contract, no custodian.

## Description (paste-ready)
OrbitClaim is for community treasurers, aid distributors, event organizers,
and creator/freelancer payout operators who still send money one recipient at
a time and have no clean way to recover funds nobody claimed.

Paste a recipient list (CSV `name, weight` works), set a total and a claim
window, and OrbitClaim creates one CreateClaimableBalance operation per
recipient in a single atomic Stellar transaction. Each balance has two
claimants: the recipient, who can claim inside the window, and the payer, who
can reclaim at/after expiry. An optional start delay turns the recipient
predicate into a scheduled window, so milestone tranches can be created up
front and unlock on time.

Split math is exact to the stroop (BigInt, deterministic remainder), status is
read live from Horizon, and the whole flow runs on testnet with no login and
no wallet extension so judges can verify it in two minutes.

Verified end to end on testnet: 90 XLM split 45/22.5/22.5 in one transaction,
recipient claim, early reclaim correctly rejected by the ledger
(op_cannot_claim), and payer reclaim of unclaimed balances after expiry.
Transaction hashes are in the README and evidence-testnet.json.

Honest limits: native XLM only in this build (issued assets need a recipient
trustline preflight), demo keys are throwaway testnet keypairs kept only in
the browser session, and 1 XLM of payer base reserve stays locked per
recipient until claim/reclaim — the UI shows that cost up front.

## Links
- Live demo: https://orbitclaim.vercel.app
- Repo: TBD — Septian creates public repo `orbitclaim`, grants Meta Muse AI app access, then Gibran pushes.
- Testnet evidence:
  - Create: https://stellar.expert/explorer/testnet/tx/00a1d2046baf02f83c30719113d05659755f951659754b03a3e70394ee202685
  - Claim: https://stellar.expert/explorer/testnet/tx/e827409fa60aa34c12d37d79b664d6d69e357cf061624537aaec3d8e5ab6a7e1
  - Reclaim: https://stellar.expert/explorer/testnet/tx/ebea9111a6b72f22150bae4bd4056f53e78ecae1c2dcd88a6554e20e03a6f97f
  - Live-demo batch: https://stellar.expert/explorer/testnet/tx/c8c92572528fe5c07e1abf152785cb89daee40a4d0dbe750ecceae6c5a58f1e7
  - Live-demo claim: https://stellar.expert/explorer/testnet/tx/3d99b97bb339a0878bfb95ad82da1812e3d7e829c6d13aa5136ed6f6b5913711

## Requirements checklist (official)
- [x] Runs on Stellar testnet, tx hashes included
- [x] Clear run instructions (README "How to run" + AGENTS.md), live link
- [x] Honest about unfinished/mocked parts (README "Honest limits")
- [ ] Public open-source repo — needs Septian to create `orbitclaim` repo + grant app access
- [ ] DoraHacks registration/submission — needs Septian login; do not submit before his approval
- [ ] Re-read full Official Rules in live browser before submit (text fetch of /rules returned 405)
- [ ] Winner-side verification decision: Didit ID+selfie + W-8BEN within 14 days if win (per rules summaries)

## Steps that need Septian
1. GitHub: create public empty repo named `orbitclaim` (no README/gitignore/license), then add it to the Meta Muse AI GitHub App (https://github.com/apps/meta-muse-ai/installations/new → Only select repositories → tick orbitclaim → Save). Tell Gibran "repo done", Gibran pushes.
2. DoraHacks: log in / register for Stellar Hacks: Full Orbit at https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail (account creation is his; Gibran does not create accounts with his data).
3. Approve final submit after repo link is in and rules re-read live. Target submit by 29 Dec 03:00 WIB (T-24h).
4. If win: Didit ID+selfie check + W-8BEN within 14 days, prize paid in XLM — his decision, never claim without him.
