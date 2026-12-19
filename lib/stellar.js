import {
  Asset,
  Claimant,
  Horizon,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
  getClaimableBalanceIdFromResult,
  xdr,
} from "@stellar/stellar-sdk";
import { parseXlmToStroops, splitByWeight, stroopsToXlm, validateRecipients } from "./split.js";

export const HORIZON_URL = "https://horizon-testnet.stellar.org";
export const EXPLORER_TX = "https://stellar.expert/explorer/testnet/tx/";
export const EXPLORER_ACCOUNT = "https://stellar.expert/explorer/testnet/account/";

const server = new Horizon.Server(HORIZON_URL);

// One base reserve (0.5 XLM) is locked per claimant while a balance is
// unclaimed. OrbitClaim uses two claimants per recipient (recipient +
// payer reclaim), so 1 XLM of payer reserve is locked per recipient.
export const RESERVE_LOCKED_PER_RECIPIENT_XLM = 1;

async function friendbotFund(publicKey) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`);
  if (!res.ok) throw new Error(`Friendbot funding failed for ${publicKey}: HTTP ${res.status}`);
  return res.json();
}

async function submit(keypair, operations, memoText) {
  const account = await server.loadAccount(keypair.publicKey());
  const builder = new TransactionBuilder(account, {
    fee: String(100 * operations.length),
    networkPassphrase: Networks.TESTNET,
  });
  for (const op of operations) builder.addOperation(op);
  if (memoText) builder.addMemo(Memo.text(memoText.slice(0, 28)));
  const tx = builder.setTimeout(120).build();
  tx.sign(keypair);
  try {
    return await server.submitTransaction(tx);
  } catch (err) {
    // A dropped connection leaves the outcome unknown: the transaction
    // may have landed. Never blindly resubmit (that could double-apply).
    // Instead, look the transaction up by its hash; only if Horizon has
    // no record of it after a short wait do we surface the error.
    const transient = !err?.response && /fetch failed|ECONNRESET|ETIMEDOUT/i.test(err?.message ?? "");
    if (!transient) throw err;
    const hash = tx.hash().toString("hex");
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      try {
        return await server.transactions().transaction(hash).call();
      } catch { /* not landed yet, keep polling */ }
    }
    throw new Error(`Submit outcome unknown; check transaction ${hash} on an explorer before retrying`);
  }
}

/**
 * Create a payout batch: one CreateClaimableBalance operation per
 * recipient, all in a single atomic transaction.
 *
 * Each balance has two claimants:
 *  - recipient: can claim inside the window [startAt, expiry)
 *  - payer:     can reclaim at/after expiry (NOT before expiry)
 *
 * Demo keys are throwaway testnet keypairs generated per batch. Secrets
 * are returned to the browser session only so judges can execute the
 * claim/reclaim flows without a wallet extension. Never use this key
 * handling with real funds.
 */
export async function createBatch({ totalXlm, recipients, expiryMinutes = 10, startDelayMinutes = 0 }) {
  const clean = validateRecipients(recipients);
  const totalStroops = parseXlmToStroops(totalXlm);
  if (totalStroops > parseXlmToStroops("500")) {
    throw new Error("Demo batches are capped at 500 testnet XLM");
  }
  const expiry = Number(expiryMinutes);
  const startDelay = Number(startDelayMinutes);
  if (!Number.isFinite(expiry) || expiry < 1 || expiry > 60 * 24 * 30) {
    throw new Error("Expiry must be between 1 minute and 30 days");
  }
  if (!Number.isFinite(startDelay) || startDelay < 0 || startDelay >= expiry) {
    throw new Error("Start delay must be >= 0 and before expiry");
  }

  const parts = splitByWeight(totalStroops, clean.map((r) => r.weight));
  const payer = Keypair.random();
  const recipientKeys = clean.map(() => Keypair.random());

  await Promise.all([
    friendbotFund(payer.publicKey()),
    ...recipientKeys.map((k) => friendbotFund(k.publicKey())),
  ]);

  const nowSec = Math.floor(Date.now() / 1000);
  const startAt = nowSec + Math.round(startDelay * 60);
  const expiryAt = nowSec + Math.round(expiry * 60);

  const operations = clean.map((recipient, i) => {
    const windowPredicate =
      startDelay > 0
        ? Claimant.predicateAnd(
            Claimant.predicateNot(Claimant.predicateBeforeAbsoluteTime(String(startAt))),
            Claimant.predicateBeforeAbsoluteTime(String(expiryAt)),
          )
        : Claimant.predicateBeforeAbsoluteTime(String(expiryAt));
    return Operation.createClaimableBalance({
      asset: Asset.native(),
      amount: stroopsToXlm(parts[i]),
      claimants: [
        new Claimant(recipientKeys[i].publicKey(), windowPredicate),
        new Claimant(
          payer.publicKey(),
          Claimant.predicateNot(Claimant.predicateBeforeAbsoluteTime(String(expiryAt))),
        ),
      ],
    });
  });

  const result = await submit(payer, operations, "OrbitClaim batch");
  const txResult = xdr.TransactionResult.fromXdr(result.result_xdr, "base64");

  return {
    network: "testnet",
    txHash: result.hash,
    explorerUrl: EXPLORER_TX + result.hash,
    payer: { publicKey: payer.publicKey(), secret: payer.secret() },
    totalXlm: stroopsToXlm(totalStroops),
    startAt,
    expiryAt,
    reserveLockedXlm: RESERVE_LOCKED_PER_RECIPIENT_XLM * clean.length,
    recipients: clean.map((recipient, i) => ({
      name: recipient.name,
      weight: recipient.weight,
      amountXlm: stroopsToXlm(parts[i]),
      publicKey: recipientKeys[i].publicKey(),
      secret: recipientKeys[i].secret(),
      balanceId: getClaimableBalanceIdFromResult(txResult, i),
    })),
  };
}

/** Claim (or reclaim) one or more balances in a single transaction. */
export async function claimBalances({ secret, balanceIds }) {
  if (!Array.isArray(balanceIds) || balanceIds.length === 0 || balanceIds.length > 20) {
    throw new Error("Provide 1-20 balance IDs");
  }
  const keypair = Keypair.fromSecret(String(secret).trim());
  const operations = balanceIds.map((balanceId) =>
    Operation.claimClaimableBalance({ balanceId: String(balanceId).trim() }),
  );
  const result = await submit(keypair, operations, "OrbitClaim claim");
  const account = await server.loadAccount(keypair.publicKey());
  const native = account.balances.find((b) => b.asset_type === "native");
  return {
    txHash: result.hash,
    explorerUrl: EXPLORER_TX + result.hash,
    account: keypair.publicKey(),
    balanceXlm: native?.balance ?? "0",
  };
}

/** Live status of claimable balances for one claimant, straight from Horizon. */
export async function balancesForClaimant(publicKey) {
  Keypair.fromPublicKey(String(publicKey).trim()); // validates format
  const page = await server
    .claimableBalances()
    .claimant(publicKey)
    .limit(50)
    .call();
  return page.records.map((r) => ({
    id: r.id,
    amount: r.amount,
    asset: r.asset,
    sponsor: r.sponsor,
    claimants: r.claimants.map((c) => ({
      destination: c.destination,
      predicate: c.predicate,
    })),
  }));
}

export async function accountBalance(publicKey) {
  const account = await server.loadAccount(publicKey);
  const native = account.balances.find((b) => b.asset_type === "native");
  return native?.balance ?? "0";
}
