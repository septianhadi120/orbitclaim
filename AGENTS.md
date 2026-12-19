# AGENTS.md — OrbitClaim

## Run it
```bash
npm install
npm start   # demo at http://localhost:4173
npm test    # unit tests
```
No env vars or secrets needed. Node 20+. Talks to Stellar **testnet** Horizon
and Friendbot only.

## Verify it yourself in 2 minutes
1. Open the demo, keep the default 90 XLM / Ana,Budi,Citra weights 2:1:1.
2. Click "Create batch on testnet" — one transaction creates 3 claimable
   balances (45 / 22.5 / 22.5 XLM). Open the explorer link.
3. Click "Claim as Ana" — a second transaction claims her balance.
4. Click "Reclaim all" before expiry — the ledger rejects it
   (`op_cannot_claim`); predicates, not app code, enforce the window.
5. Wait for expiry (set the window to 1 minute to test fast), reclaim again —
   unclaimed funds return to the payer in one transaction.

## Map
- `lib/split.js` — exact BigInt stroop splitting, deterministic remainder.
- `lib/stellar.js` — `createBatch`, `claimBalances`, `balancesForClaimant`.
  Two claimants per balance: recipient `before expiry` (optionally windowed
  with a start), payer `not before expiry`.
- `api/*.js` — thin HTTP handlers shared by Vercel and `server.js`.
- `evidence-testnet.json` — hashes from a verified end-to-end testnet run.

## Guardrails
- Testnet only. Demo secrets are throwaway, session-only, never persisted.
- If a submit connection drops, the code looks the tx up by hash instead of
  blindly resubmitting (avoids double-apply).
