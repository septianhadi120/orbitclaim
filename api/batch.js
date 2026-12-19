import { createBatch } from "../lib/stellar.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const batch = await createBatch(req.body ?? {});
    return res.status(200).json(batch);
  } catch (err) {
    const detail = err?.response?.data?.extras?.result_codes ?? err.message;
    return res.status(400).json({ error: String(detail?.transaction ?? detail) });
  }
}
