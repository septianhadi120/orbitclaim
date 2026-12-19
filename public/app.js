const $ = (id) => document.getElementById(id);
let batch = null;
let countdownTimer = null;

function parseRecipients() {
  return $("recipients").value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, weight] = line.split(",").map((s) => s.trim());
      return { name, weight: weight ? Number(weight) : 1 };
    });
}

function preflight() {
  const recipients = parseRecipients();
  const total = Number($("total").value || 0);
  const weightSum = recipients.reduce((a, r) => a + (r.weight || 0), 0);
  const shares = recipients
    .map((r) => `${r.name}: ${weightSum ? ((total * r.weight) / weightSum).toFixed(4) : "0"} XLM`)
    .join(" · ");
  $("preflight").textContent =
    `${recipients.length} recipient(s) · ${shares} · ` +
    `${recipients.length} XLM payer reserve locked until claimed/reclaimed (1 XLM per recipient).`;
}

async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function fmtTime(unixSec) {
  return new Date(unixSec * 1000).toLocaleString();
}

function renderBatch() {
  $("batch-card").classList.remove("hidden");
  $("batch-meta").innerHTML =
    `Total <strong>${batch.totalXlm} XLM</strong> · claim window ` +
    `${fmtTime(batch.startAt)} → ${fmtTime(batch.expiryAt)} · ` +
    `<span id="countdown"></span><br>` +
    `Create tx: <a href="${batch.explorerUrl}" target="_blank" rel="noreferrer">${batch.txHash.slice(0, 16)}…</a> · ` +
    `Payer: <code>${batch.payer.publicKey}</code>`;

  $("claims").innerHTML = batch.recipients
    .map(
      (r, i) => `
      <div class="claim" id="claim-${i}">
        <h3>${r.name}</h3>
        <div class="amount">${r.amountXlm} XLM</div>
        <div class="meta">
          Claim link: <a href="#claim-${i}">${location.origin}${location.pathname}#claim-${i}</a><br>
          Balance ID: <code>${r.balanceId}</code><br>
          Recipient account: <code>${r.publicKey}</code><br>
          Status: <span class="claim-status">open on ledger</span>
        </div>
        <p><button data-claim="${i}">Claim as ${r.name}</button></p>
      </div>`,
    )
    .join("");

  document.querySelectorAll("[data-claim]").forEach((btn) => {
    btn.addEventListener("click", () => claimOne(Number(btn.dataset.claim), btn));
  });

  clearInterval(countdownTimer);
  const tick = () => {
    const left = batch.expiryAt - Math.floor(Date.now() / 1000);
    const el = $("countdown");
    if (!el) return;
    el.textContent =
      left > 0
        ? `expires in ${Math.floor(left / 60)}m ${left % 60}s`
        : "expired — payer can reclaim unclaimed balances";
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

async function claimOne(index, btn) {
  const r = batch.recipients[index];
  btn.disabled = true;
  btn.textContent = "Claiming…";
  try {
    const result = await postJson("/api/claim", { secret: r.secret, balanceIds: [r.balanceId] });
    btn.textContent = `Claimed ✓ balance now ${result.balanceXlm} XLM`;
    document.querySelector(`#claim-${index} .claim-status`).innerHTML =
      `claimed · <a href="${result.explorerUrl}" target="_blank" rel="noreferrer">tx ${result.txHash.slice(0, 16)}…</a>`;
  } catch (err) {
    btn.disabled = false;
    btn.textContent = `Claim as ${r.name}`;
    $("batch-status").textContent = `Claim failed: ${err.message}`;
  }
}

$("create").addEventListener("click", async () => {
  const btn = $("create");
  btn.disabled = true;
  $("create-status").textContent = "Funding demo accounts with Friendbot and creating claimable balances…";
  try {
    batch = await postJson("/api/batch", {
      totalXlm: $("total").value,
      recipients: parseRecipients(),
      expiryMinutes: Number($("expiry").value),
      startDelayMinutes: Number($("start-delay").value),
    });
    $("create-status").textContent = "Batch created. Each recipient below can claim now.";
    renderBatch();
    $("batch-card").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    $("create-status").textContent = `Failed: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});

$("reclaim-all").addEventListener("click", async () => {
  if (!batch) return;
  $("batch-status").textContent = "Reclaiming all balances as payer…";
  try {
    const result = await postJson("/api/claim", {
      secret: batch.payer.secret,
      balanceIds: batch.recipients.map((r) => r.balanceId),
    });
    $("batch-status").innerHTML =
      `Reclaimed ✓ payer balance ${result.balanceXlm} XLM · ` +
      `<a href="${result.explorerUrl}" target="_blank" rel="noreferrer">tx ${result.txHash.slice(0, 16)}…</a>`;
  } catch (err) {
    $("batch-status").textContent =
      `Reclaim failed (expected before expiry — predicates block it): ${err.message}`;
  }
});

$("refresh").addEventListener("click", async () => {
  if (!batch) return;
  $("batch-status").textContent = "Reading Horizon…";
  try {
    const res = await fetch(`/api/status?claimant=${batch.payer.publicKey}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    $("batch-status").textContent =
      `Horizon: ${data.openBalances.length} balance(s) still open for this payer, ` +
      `payer account balance ${data.balanceXlm} XLM.`;
  } catch (err) {
    $("batch-status").textContent = `Status check failed: ${err.message}`;
  }
});

["total", "recipients"].forEach((id) => $(id).addEventListener("input", preflight));
preflight();
