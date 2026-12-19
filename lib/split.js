// Exact split math in stroops (1 XLM = 10,000,000 stroops).
// Money never goes through floating point: totals are parsed to BigInt
// stroops, split by weight, and the rounding remainder is allocated
// deterministically so sum(parts) === total, always.

export const STROOPS_PER_XLM = 10_000_000n;

export function parseXlmToStroops(value) {
  const text = String(value).trim();
  if (!/^\d+(\.\d{1,7})?$/.test(text)) {
    throw new Error(`Invalid XLM amount: ${value}`);
  }
  const [whole, frac = ""] = text.split(".");
  return BigInt(whole) * STROOPS_PER_XLM + BigInt(frac.padEnd(7, "0"));
}

export function stroopsToXlm(stroops) {
  const value = BigInt(stroops);
  const whole = value / STROOPS_PER_XLM;
  const frac = (value % STROOPS_PER_XLM).toString().padStart(7, "0");
  return `${whole}.${frac}`;
}

/**
 * Split `totalStroops` across recipients by positive integer weights.
 * Remainder stroops go one each to the earliest recipients, so the
 * allocation is deterministic and reproducible from the inputs alone.
 */
export function splitByWeight(totalStroops, weights) {
  const total = BigInt(totalStroops);
  if (total <= 0n) throw new Error("Total must be positive");
  if (!Array.isArray(weights) || weights.length === 0) {
    throw new Error("At least one recipient is required");
  }
  const clean = weights.map((w) => {
    const n = Number(w);
    if (!Number.isInteger(n) || n <= 0) {
      throw new Error(`Weight must be a positive integer, got ${w}`);
    }
    return BigInt(n);
  });
  const weightSum = clean.reduce((a, b) => a + b, 0n);
  const parts = clean.map((w) => (total * w) / weightSum);
  let remainder = total - parts.reduce((a, b) => a + b, 0n);
  for (let i = 0; remainder > 0n; i = (i + 1) % parts.length) {
    parts[i] += 1n;
    remainder -= 1n;
  }
  if (parts.some((p) => p <= 0n)) {
    throw new Error("Total is too small to give every recipient a positive amount");
  }
  return parts;
}

export function validateRecipients(recipients) {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    throw new Error("At least one recipient is required");
  }
  if (recipients.length > 20) {
    throw new Error("Demo batches are capped at 20 recipients");
  }
  const seen = new Set();
  return recipients.map((r, i) => {
    const name = String(r?.name ?? "").trim().slice(0, 40) || `Recipient ${i + 1}`;
    const key = name.toLowerCase();
    if (seen.has(key)) throw new Error(`Duplicate recipient name: ${name}`);
    seen.add(key);
    const weight = Number(r?.weight ?? 1);
    if (!Number.isInteger(weight) || weight <= 0 || weight > 1000) {
      throw new Error(`Invalid weight for ${name}`);
    }
    return { name, weight };
  });
}
