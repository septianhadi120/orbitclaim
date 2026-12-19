import { accountBalance, balancesForClaimant } from "../lib/stellar.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  try {
    const claimant = req.query?.claimant;
    if (!claimant) return res.status(400).json({ error: "claimant query param required" });
    const [balances, balanceXlm] = await Promise.all([
      balancesForClaimant(claimant),
      accountBalance(claimant).catch(() => "0"),
    ]);
    return res.status(200).json({ claimant, balanceXlm, openBalances: balances });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}
