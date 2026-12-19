# OrbitClaim

**Split one Stellar payment into many claimable balances. Recipients claim
with a link before expiry; whatever is not claimed returns to the payer —
enforced by Stellar predicates, not by a custodian or an escrow contract.**

Live demo (testnet, no login, no wallet extension): https://orbitclaim.vercel.app

## Who it is for

Community treasurers, aid distributors, event organizers, and creator/freelancer
payout operators who today send money one recipient at a time, chase wrong
addresses, and have no clean way to recover money nobody claimed. OrbitClaim
turns a payout list into one atomic transaction plus a claim link per person.

## How it works

1. Paste recipients (CSV `name, weight` works), set a total and a claim window.
2. OrbitClaim creates **one `CreateClaimableBalance` operation per recipient in
   a single atomic transaction** on Stellar testnet.
3. Each balance has exactly two claimants:
   - the recipient, who can claim inside the window `[start, expiry)`;
   - the payer, who can reclaim at/after expiry (`NOT before expiry`).
4. Recipients claim from their link. After expiry the payer reclaims all
   unclaimed balances in one transaction. Status is read live from Horizon.

Optional scheduled release: set "opens after" and the recipient predicate
becomes a window (`AND(NOT before start, before expiry)`), so milestone
tranches can be created up front and unlock on schedule.

Split math is exact: totals are parsed to stroops (BigInt, never floats),
split by weight, and rounding remainder is allocated deterministically, so
`sum(parts) === total` always. See `lib/split.js` and its tests.

## Verified on Stellar testnet

A real end-to-end run (90 XLM split 45 / 22.5 / 22.5 by weights 2:1:1):

| Step | Transaction |
| --- | --- |
| Create batch (3 claimable balances, one tx) | [`00a1d204…2685`](https://stellar.expert/explorer/testnet/tx/00a1d2046baf02f83c30719113d05659755f951659754b03a3e70394ee202685) |
| Recipient claims 45 XLM | [`e827409f…a6e1`](https://stellar.expert/explorer/testnet/tx/e827409fa60aa34c12d37d79b664d6d69e357cf061624537aaec3d8e5ab6a7e1) |
| Early reclaim attempt | correctly rejected by the ledger (`op_cannot_claim`) |
| Payer reclaims the 2 unclaimed balances after expiry | [`ebea9111…f97f`](https://stellar.expert/explorer/testnet/tx/ebea9111a6b72f22150bae4bd4056f53e78ecae1c2dcd88a6554e20e03a6f97f) |

Full evidence (balance IDs, accounts, balances): `evidence-testnet.json`.

## How to run

```bash
npm install
npm start        # http://localhost:4173
npm test         # unit tests for split math + validation
```

No environment variables, no secrets, no API keys. The demo talks to public
Stellar testnet Horizon (`https://horizon-testnet.stellar.org`) and Friendbot.
Node.js 20+ required.

## Honest limits

- **Testnet demo keys.** Each batch generates throwaway testnet keypairs;
  secrets live only in the browser session so judges can execute claim/reclaim
  without a wallet extension. Never paste a real secret key anywhere —
  OrbitClaim will never ask for one. A production version would sign with the
  payer's own wallet (e.g. Freighter/Varial) and deliver claim authorization
  to recipients' existing accounts.
- **Reserve cost is real.** Stellar locks one base reserve (0.5 XLM) per
  claimant while a balance is unclaimed; with two claimants that is **1 XLM
  locked per recipient** until claim or reclaim. The UI shows this before you
  create a batch. For 100 recipients that is 100 XLM of working capital.
- **Native XLM only in this build.** Issued assets (USDC etc.) additionally
  require recipients to hold a trustline before claiming; that preflight check
  is the first production extension.
- Demo caps: 20 recipients and 500 testnet XLM per batch (Stellar itself
  allows up to 100 operations per transaction).
- Claim links in the demo are in-page anchors; production would deliver a
  signed, expiring link per recipient out of band.

## Project layout

```
lib/split.js     exact stroop split math + recipient validation (tested)
lib/stellar.js   claimable-balance create/claim/status against Horizon testnet
api/             Vercel serverless handlers (batch, claim, status)
public/          demo UI (no build step)
server.js        zero-dependency local server running the same handlers
test/            node --test unit tests
```

## License

MIT
