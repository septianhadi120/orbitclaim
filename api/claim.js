import { claimBalances } from "../lib/stellar.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const result = await claimBalances(req.body ?? {});
    return res.status(200).json(result);
  } catch (err) {
    const codes = err?.response?.data?.extras?.result_codes;
    const detail = codes ? JSON.stringify(codes) : err.message;
    return res.status(400).json({ error: detail });
  }
}
