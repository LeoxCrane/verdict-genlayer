const CONFIG = {
  contract: "0x2b1112934CBac63A0Dd4242F88242E9568BaCC92",
  deployTx: "0xd94e156e9dbac41170cf9395939ce3613b4a1ebbacd000779bac8529074621ae",
  chainIdHex: "0xf22f", // 61999
  rpc: "https://studio.genlayer.com/api",
  repo: "https://github.com/LeoxCrane/verdict-genlayer",
};
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl = (u) => /^https?:\/\//i.test(String(u ?? "")) ? esc(u) : "#";
const gen = (wei) => { const w = BigInt(wei ?? 0); const whole = w / 10n**18n;
  const frac = (w % 10n**18n).toString().padStart(18, "0").replace(/0+$/, "");
  return frac ? whole + "." + frac : whole.toString(); };
const vclass = (v) => v === "ACCEPTED" ? "ok" : v === "REJECTED" ? "rej" : "rev";
const stripClass = (v) => v ? "verdict-stripe-" + esc(v) : "";
const fmtTime = (s) => s ? new Date(Number(s) * 1000).toLocaleString() : "";
$("contract-addr").textContent = CONFIG.contract;
$("deploy-tx").textContent = CONFIG.deployTx;
$("explorer-link").href = "https://explorer-studio.genlayer.com/tx/" + CONFIG.deployTx;

let readClient, writeClient, walletAddress = null, GL = null;
let caseOffset = 0, precOffset = 0, allCases = [], currentCaseId = null, currentCase = null;
let lastPrecQuery = "";

let toastTimer = null;
function hideToast() {
  const t = $("toast");
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  if (t.showPopover && t.matches(":popover-open")) t.hidePopover();
}
function toast(msg, bad=false) {
  const t = $("toast");
  t.innerHTML = `<div class="toast-box${bad ? " bad" : ""}"><span>${esc(msg)}</span><button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button></div>`;
  const close = t.querySelector(".toast-close");
  if (close) close.onclick = hideToast;
  if (t.showPopover) { if (t.matches(":popover-open")) t.hidePopover(); t.showPopover(); }
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, bad ? 9000 : 6000);
}
function setMore(btn, hasMore) {
  if (!btn) return;
  btn.hidden = !hasMore;
  btn.disabled = !hasMore;
}
async function init() {
  try {
    GL = { ...(await import("./vendor/genlayer-js.mjs")) };
    const { studionet } = await import("./vendor/chains.mjs");
    GL.studionet = studionet;
    readClient = GL.createClient({ chain: studionet, account: GL.createAccount() });
    await refresh();
    $("live-status").textContent = "Live studionet reads OK";
    $("live-status").classList.remove("err");
  } catch (e) {
    $("live-status").textContent = "Live read unavailable";
    $("live-status").classList.add("err");
    const fallback = '<div class="empty">Live read unavailable (' + esc(e.message) + '). Recorded evidence is in live-demo.json and deployment.json in the <a href="' + CONFIG.repo + '" target="_blank" rel="noopener">GitHub repo</a>.</div>';
    $("case-list").innerHTML = fallback;
    $("prec-list").innerHTML = fallback;
    setMore($("cases-more"), false);
    setMore($("prec-more"), false);
  }
}
const read = (fn, args=[]) => readClient.readContract({ address: CONFIG.contract, functionName: fn, args });

async function refresh() {
  const s = await read("get_stats");
  $("stat-cases").textContent = s.cases; $("stat-prec").textContent = s.precedents;
  $("stat-locked").textContent = gen(s.total_locked_wei); $("stat-paid").textContent = gen(s.total_paid_out_wei);
  const total = Number(s.cases);
  caseOffset = Math.max(0, total - 20);
  allCases = (await read("get_cases_page", [caseOffset, 20])).slice().reverse();
  renderCases();
  setMore($("cases-more"), caseOffset > 0);
  const list = await read("get_precedents_page", [0, 20]);
  precOffset = list.length;
  lastPrecQuery = "";
  renderPrecedents(list);
  setMore($("prec-more"), list.length === 20);
}
function renderCases() {
  const q = $("case-filter").value.toLowerCase(), st = $("case-status").value;
  const statuses = [...new Set(allCases.map(c => c.status))];
  const sel = $("case-status");
  const key = statuses.join("|");
  if (sel.dataset.key !== key) {
    sel.dataset.key = key;
    sel.innerHTML = '<option value="">All statuses</option>' + statuses.map(s=>`<option ${s===st?"selected":""}>${esc(s)}</option>`).join("");
  }
  const rows = allCases.filter(c => (!st || c.status===st) &&
    (!q || (c.title+" "+c.status+" "+(c.final_verdict||c.verdict)).toLowerCase().includes(q)));
  $("case-list").innerHTML = rows.length ? rows.map(c => {
    const v = c.final_verdict || c.verdict;
    const closed = ["FINAL","CANCELLED","TIMED_OUT"].includes(c.status);
    return `
    <article class="case-card clickable ${stripClass(v)}${currentCaseId===c.id?" selected":""}">
      <a class="case-open" href="#case-detail" data-case="${c.id}" aria-expanded="${currentCaseId===c.id}">
        <div class="case-top">
          <div><div class="case-id">CASE #${c.id}</div><h3 class="case-title" id="case-title-${c.id}">${esc(c.title)}</h3></div>
          <span class="pill">${esc(c.status)}</span>
        </div>
        ${v ? `<p class="verdict ${vclass(v)}">${esc(v)}${c.score != null ? " · SCORE " + c.score : ""}</p>` : ""}
        <p class="case-meta">${gen(c.amount_wei)} GEN escrow<br>client <code>${esc(c.client.slice(0,10))}...</code> · freelancer <code>${esc(c.freelancer.slice(0,10))}...</code></p>
        <p class="case-foot">${closed ? "Read the full record, rubric and citations." : "Open for rubric, evidence, reasons, citations and actions."}</p>
      </a>
    </article>`;
  }).join("") : '<div class="empty">No cases match that filter.</div>';
  document.querySelectorAll("[data-case]").forEach(el => {
    el.onclick = (ev) => { ev.preventDefault(); showCase(Number(el.dataset.case)); };
  });
}
async function showCase(id) {
  const dlg = $("case-detail");
  if (!dlg.open) {
    dlg.innerHTML = '<div class="detail-panel"><button class="detail-close" data-close-detail aria-label="Close case detail">Close</button><p class="mut">Loading case...</p></div>';
    dlg.showModal();
  }
  let c;
  try { c = await read("get_case", [id]); }
  catch (e) { dlg.innerHTML = `<div class="detail-panel"><button class="detail-close" data-close-detail aria-label="Close case detail">Close</button><p class="mut">Could not load case #${esc(id)}: ${esc(e.message || e)}</p></div>`; bindClose(); return; }
  currentCaseId = id; currentCase = c;
  document.querySelectorAll("[data-case]").forEach(el => {
    const on = Number(el.dataset.case) === id;
    el.setAttribute("aria-expanded", String(on));
    const card = el.closest(".case-card");
    if (card) card.classList.toggle("selected", on);
  });
  const v = c.final_verdict || c.verdict;
  const hist = (c.evidence_history||[]).map(h => {
    const kind = esc(h.kind || "evidence");
    const at = h.at ? ` <small>${esc(fmtTime(h.at))}</small>` : "";
    const url = h.url ? `<a href="${safeUrl(h.url)}" target="_blank" rel="noopener">${esc(h.url)}</a> ` : "";
    const grounds = h.grounds ? `<br><small><b>Grounds:</b> ${esc(h.grounds)}</small>` : "";
    const hash = h.hash ? ` <small>sha256 ${esc(h.hash.slice(0,16))}...</small>` : "";
    return `<li><b>${kind}</b>${at}: ${url}${esc(h.text||"")}${grounds}${hash}</li>`;
  }).join("");
  dlg.innerHTML = `<div class="detail-panel">
    <div class="case-top">
      <div><div class="case-id">CASE #${c.id}</div><h3 id="detail-title">${esc(c.title)}</h3></div>
      <div class="detail-head-actions"><span class="pill">${esc(c.status)}</span><button class="detail-close" data-close-detail aria-label="Close case detail">Close</button></div>
    </div>
    <p class="verdict ${vclass(v)}">${esc(v||"")}${c.score != null ? " · SCORE " + c.score : ""}</p>
    <div class="detail-grid">
      <div class="detail-block">
        <h4>Rubric</h4><p>${esc(c.rubric)}</p>
        <h4>Reasons</h4><ul>${(c.reasons||[]).map(r=>`<li>${esc(r)}</li>`).join("")||"<li>-</li>"}</ul>
        <h4>Precedent</h4><p>Cited [${esc((c.cited_precedent_ids||[]).join(", "))}] ${esc(c.precedent_note||"")}</p>
        <h4>Evidence history</h4>
        <p>Original preserved even if an appeal fails.</p>
        <ul>${hist||"<li>none yet</li>"}</ul>
      </div>
      <div class="detail-block">
        <h4>Escrow</h4>
        <p>${gen(c.amount_wei)} GEN · precedent weight ${esc(c.precedent_weight ?? "-")} · eligible ${esc(c.precedent_eligible ?? "-")}</p>
        <h4>Parties</h4>
        <p><b>Client</b><br><button type="button" class="addr-link" data-rep="${esc(c.client)}">${esc(c.client)}</button></p>
        <p><b>Freelancer</b><br><button type="button" class="addr-link" data-rep="${esc(c.freelancer)}">${esc(c.freelancer)}</button></p>
        <h4>Deadlines</h4>
        <p>Delivery: ${esc(fmtTime(c.deadline))}<br>Appeal: ${c.appeal_deadline ? esc(fmtTime(c.appeal_deadline)) : "-"}<br>Appeal used: ${esc(c.appeal_used)}${c.settle_consent_client || c.settle_consent_freelancer ? `<br>Early-settle consent: client ${esc(!!c.settle_consent_client)}, freelancer ${esc(!!c.settle_consent_freelancer)}` : ""}</p>
      </div>
    </div>
    <h4 class="mini-head">Case actions</h4>
    <div class="actions-grid">
      <div class="field"><label for="act-url">Evidence URL (https://)</label><input id="act-url" maxlength="500" placeholder="https://..."></div>
      <div class="field"><label for="act-text">Evidence text</label><textarea id="act-text" rows="2" maxlength="4000" placeholder="Deliverable or new evidence text"></textarea></div>
      <div class="field"><label for="act-grounds">Appeal grounds (appeal only)</label><input id="act-grounds" maxlength="1000" placeholder="Why the ruling was wrong"></div>
    </div>
    <div class="btn-row">
      <button data-act="accept_case">Accept terms (freelancer)</button>
      <button data-act="submit_evidence">Submit evidence (freelancer)</button>
      <button data-act="judge">Request judgment (either party)</button>
      <button data-act="appeal">Appeal (loser, once)</button>
      <button data-act="consent_settle" class="ghost">Consent to early settle (both parties)</button>
      <button data-act="settle" class="ghost">Settle after appeal window / mutual consent</button>
      <button data-act="cancel_case" class="ghost">Cancel (client, pre-acceptance)</button>
      <button data-act="claim_timeout" class="ghost">Claim timeout</button>
    </div>
    <p class="boundary">Every button signs a real studionet transaction with your connected wallet; the contract enforces who may call what. Wrong-party calls revert on-chain.</p>
  </div>`;
  bindClose();
  dlg.querySelectorAll("[data-rep]").forEach(b => b.onclick = async () => {
    const addr = b.dataset.rep;
    closeDetail();
    $("rep-addr").value = addr;
    await lookupRep();
    $("reputation").scrollIntoView({behavior:"smooth"});
    const out = $("rep-out");
    out.focus({preventScroll:true});
  });
  applyActionGating(c);
  ["act-url","act-text","act-grounds"].forEach(id => { const el = $(id); if (el) el.oninput = () => applyActionGating(currentCase); });
  document.querySelectorAll("[data-act]").forEach(b => b.onclick = async () => {
    const fn = b.dataset.act;
    if (!writeClient && !(await connect().catch(e => { toast("Connect failed: " + e.message, true); return false; }))) return;
    applyActionGating(currentCase);
    if (b.disabled) return toast(b.title || "Action unavailable", true);
    const args = fn === "submit_evidence" ? [id, $("act-url").value.trim(), $("act-text").value.trim()]
      : fn === "appeal" ? [id, $("act-url").value.trim(), $("act-text").value.trim(), $("act-grounds").value.trim()]
      : [id];
    await write(fn, args);
  });
  const heading = $("detail-title");
  if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({preventScroll:true}); }
}
function bindClose() {
  const dlg = $("case-detail");
  dlg.querySelectorAll("[data-close-detail]").forEach(b => b.onclick = () => closeDetail());
  dlg.onclick = (ev) => { if (ev.target === dlg) closeDetail(); };
  dlg.oncancel = () => {
    currentCaseId = null; currentCase = null;
    document.querySelectorAll("[data-case]").forEach(el => {
      el.setAttribute("aria-expanded", "false");
      const card = el.closest(".case-card");
      if (card) card.classList.remove("selected");
    });
    hideToast();
  };
}
function closeDetail() {
  const dlg = $("case-detail");
  if (dlg.open) dlg.close();
  currentCaseId = null; currentCase = null;
  document.querySelectorAll("[data-case]").forEach(el => {
    el.setAttribute("aria-expanded", "false");
    const card = el.closest(".case-card");
    if (card) card.classList.remove("selected");
  });
  hideToast();
}
function applyActionGating(c) {
  if (!c) return;
  const allowed = {
    OPEN: ["accept_case","cancel_case","claim_timeout"],
    ACCEPTED_TERMS: ["submit_evidence","claim_timeout"],
    NEEDS_REVISION: ["submit_evidence","claim_timeout"],
    EVIDENCE_SUBMITTED: ["judge","claim_timeout"],
    JUDGED: ["appeal","settle","consent_settle"],
  }[c.status] || [];
  const now = Date.now() / 1000;
  const me = (walletAddress || "").toLowerCase();
  const client = (c.client || "").toLowerCase(), freelancer = (c.freelancer || "").toLowerCase();
  const isParty = me && (me === client || me === freelancer);
  const loser = (c.verdict === "REJECTED" ? freelancer : client);
  const role = { accept_case: freelancer, submit_evidence: freelancer,
    cancel_case: client, appeal: loser, consent_settle: null, judge: null,
    settle: null, claim_timeout: null };
  const url = ($("act-url")?.value || "").trim();
  const text = ($("act-text")?.value || "").trim();
  const grounds = ($("act-grounds")?.value || "").trim();
  const urlInvalid = url.length > 0 && !/^https:\/\/\S+$/.test(url);
  const urlTooLong = url.length > 500;
  const textTooLong = text.length > 4000;
  const hasEvidence = !urlInvalid && !urlTooLong && !textTooLong && (text.length > 0 || url.length > 0);
  const bothConsented = !!(c.settle_consent_client && c.settle_consent_freelancer);
  const escapeAt = Number(c.hard_deadline || 0) + Number(c.appeal_window_seconds || 0);
  document.querySelectorAll("[data-act]").forEach(b => {
    const fn = b.dataset.act;
    let reason = "";
    if (!allowed.includes(fn)) reason = "Not available in status " + c.status;
    else if (role[fn] && me && me !== role[fn]) reason = "Connected wallet is not the required party for this action";
    else if (fn === "submit_evidence") {
      if (urlInvalid) reason = "Evidence URL must start with https:// and contain no spaces";
      else if (urlTooLong || textTooLong) reason = "Evidence is too long (URL max 500 characters, text max 4000 characters)";
      else if (now > Number(c.deadline || 0)) reason = "Delivery deadline has passed";
      else if (!hasEvidence) reason = "Enter an https:// URL or evidence text first";
    } else if (fn === "appeal") {
      if (urlInvalid) reason = "Evidence URL must start with https:// and contain no spaces";
      else if (urlTooLong || textTooLong) reason = "Evidence is too long (URL max 500 characters, text max 4000 characters)";
      else if (c.appeal_used) reason = "Appeal already used";
      else if (now > Number(c.appeal_deadline || 0)) reason = "Appeal window has closed";
      else if (!grounds) reason = "Enter appeal grounds first";
      else if (!hasEvidence) reason = "Enter new evidence (https:// URL or text) first";
    } else if (fn === "settle") {
      if (now <= Number(c.appeal_deadline || 0) && !bothConsented) reason = "Appeal window still open; both parties must consent_settle";
    } else if (fn === "consent_settle") {
      if (me && !isParty) reason = "Only a party to this case can consent";
    } else if (fn === "judge") {
      if (me && !isParty && now <= Number(c.deadline || 0)) reason = "Only a party to this case until delivery deadline";
    } else if (fn === "claim_timeout") {
      if (c.status === "EVIDENCE_SUBMITTED") {
        if (now <= escapeAt) reason = "Evidence awaits judgment; escape timeout opens after hard deadline + appeal window";
      } else if (now <= Number(c.deadline || 0)) reason = "Delivery deadline has not passed yet";
    }
    b.disabled = !!reason;
    b.title = reason;
    b.setAttribute("aria-label", b.textContent.trim() + (reason ? ". Unavailable: " + reason : ""));
  });
}
function renderPrecedents(list) {
  $("prec-list").innerHTML = list.length ? list.map(p => `
    <article class="prec-card ${stripClass(p.final_verdict)}">
      <div class="case-id">CASE #${p.case_id}</div>
      <h3 class="case-title">${esc(p.title)}</h3>
      <p class="verdict ${vclass(p.final_verdict)}">${esc(p.final_verdict)} · SCORE ${p.score} · WEIGHT ${esc(p.precedent_weight)}</p>
      <p class="case-meta prec-snippet">${esc(p.precedent_note||"")}</p>
      <details class="reasons"><summary>Rubric, reasons and note (${(p.reasons||[]).length})</summary><p class="case-meta prec-rubric">${esc(p.rubric)}</p><ul class="case-meta">${(p.reasons||[]).slice(0,5).map(r=>`<li>${esc(r)}</li>`).join("")}</ul><p class="case-foot">${esc(p.precedent_note||"")}</p></details>
    </article>`).join("")
    : '<div class="empty">No precedents match.</div>';
}
async function connect() {
  if (!window.ethereum) { toast("No injected wallet found. Install MetaMask (or similar), then connect. Reads above need no wallet.", true); return false; }
  if (!GL || !readClient) { toast("Live contract client is still loading or unavailable. Try again in a moment.", true); return false; }
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  walletAddress = accounts[0];
  try { await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CONFIG.chainIdHex }] }); }
  catch (e) {
    if (e.code === 4902) await window.ethereum.request({ method: "wallet_addEthereumChain", params: [{
      chainId: CONFIG.chainIdHex, chainName: "GenLayer Studio", rpcUrls: [CONFIG.rpc],
      nativeCurrency: { name: "GEN", symbol: "GEN", decimals: 18 } }] });
    else throw e;
  }
  writeClient = GL.createClient({ chain: GL.studionet, account: walletAddress, provider: window.ethereum });
  $("wallet").textContent = "Connected: " + walletAddress + " (studionet). Writes will ask this wallet to sign.";
  $("wallet").classList.add("connected");
  $("connect").textContent = "Wallet connected";
  if (currentCase) applyActionGating(currentCase);
  return true;
}
let writePending = false;
async function write(fn, args, value = 0n) {
  if (writePending) return toast("A transaction is already pending.", true);
  writePending = true;
  document.querySelectorAll("button:not(:disabled)").forEach(b => { b.disabled = true; b.dataset.pending = "1"; });
  try {
    if (!writeClient && !(await connect())) return;
    toast("Signing " + fn + " in your wallet...");
    let fees;
    try {
      const r = await writeClient.estimateTransactionFeesForWrite({ address: CONFIG.contract, functionName: fn, args, value });
      fees = { distribution: r.distribution, messageAllocations: r.messageAllocations, feeValue: r.feeValue };
    } catch {
      const r = await writeClient.estimateTransactionFees({ leaderTimeunitsAllocation: 200n, validatorTimeunitsAllocation: 400n });
      fees = { distribution: r.distribution, feeValue: r.feeValue };
    }
    const hash = await writeClient.writeContract({ address: CONFIG.contract, functionName: fn, args, value, fees });
    toast(fn + " submitted: " + hash + ". Waiting for acceptance...");
    const { TransactionStatus } = await import("./vendor/types.mjs");
    const receipt = await writeClient.waitForTransactionReceipt({ hash, status: TransactionStatus.ACCEPTED, retries: 180, interval: 3000 });
    if (receipt.status === 5) toast(fn + " accepted. Tx " + hash);
    else toast(fn + " undecided (status " + receipt.status + "). Validators did not reach equivalence. Tx " + hash + ". For judge/appeal, simply retry.", true);
    await refresh();
    if (currentCaseId != null) await showCase(currentCaseId);  // no stale panel
  } catch (e) { toast(fn + " failed: " + (e.message || e), true); }
  finally { writePending = false;
    document.querySelectorAll("button[data-pending]").forEach(b => { b.disabled = false; delete b.dataset.pending; }); }
}
$("connect").onclick = () => connect().catch(e => toast("Connect failed: " + e.message, true));
$("case-filter").oninput = renderCases; $("case-status").onchange = renderCases;
$("cases-more").onclick = async () => {
  if (caseOffset <= 0) return setMore($("cases-more"), false);
  const next = Math.max(0, caseOffset - 20);
  const more = (await read("get_cases_page", [next, caseOffset - next])).slice().reverse();
  allCases = allCases.concat(more); caseOffset = next; renderCases();
  setMore($("cases-more"), caseOffset > 0);
};
async function searchPrecedents() {
  const q = $("prec-q").value.trim();
  const list = await read("search_precedents_page", [q, 0, 20]);
  lastPrecQuery = q;
  precOffset = list.length;
  renderPrecedents(list);
  setMore($("prec-more"), list.length === 20);
}
$("prec-search").onclick = searchPrecedents;
$("prec-q").onkeydown = (ev) => { if (ev.key === "Enter") searchPrecedents(); };
$("prec-q").oninput = () => { if ($("prec-q").value.trim() !== lastPrecQuery) setMore($("prec-more"), false); };
$("prec-more").onclick = async () => {
  const q = lastPrecQuery;
  const list = q ? await read("search_precedents_page", [q, precOffset, 20])
                 : await read("get_precedents_page", [precOffset, 20]);
  precOffset += list.length;
  if (!list.length) { setMore($("prec-more"), false); return toast("No more precedents."); }
  const prev = $("prec-list").innerHTML;
  renderPrecedents(list);
  $("prec-list").innerHTML = prev + $("prec-list").innerHTML;
  setMore($("prec-more"), list.length === 20);
};
async function lookupRep() {
  const addr = $("rep-addr").value.trim();
  if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
    $("rep-out").innerHTML = '<p class="mut">Enter a valid 0x address with 40 hex characters.</p>';
    return;
  }
  try {
    const r = await read("get_reputation", [addr]);
    const row = (label, rawKey, wKey) => `<tr><td>${label}</td><td>${esc(r[rawKey] ?? 0)}</td><td>${esc(((r[wKey] ?? 0) / 1000).toFixed(3))}</td></tr>`;
    $("rep-out").innerHTML = `<p class="rep-addr"><code>${esc(r.address || addr)}</code></p>
      <table class="rep-table"><thead><tr><th scope="col">Outcome</th><th scope="col">Count</th><th scope="col">Weighted</th></tr></thead>
      <tbody>${row("Accepted","accepted","weighted_accepted_milli")}${row("Rejected","rejected","weighted_rejected_milli")}${row("Paid out","paid_out","weighted_paid_out_milli")}${row("Refunded","refunded","weighted_refunded_milli")}${row("Cancelled","cancelled","weighted_cancelled_milli")}${row("Timed out","timed_out","weighted_timed_out_milli")}</tbody></table>
      <p class="hint">Raw counts only include cases whose discounted reputation weight is at least 0.2 (roughly 0.1 GEN for a first-time pair; repeat pairs need more). Weighted values are the discounted reputation score for each outcome (cheap cases and repeat counterparty pairs weigh less).</p>`;
  } catch (e) {
    $("rep-out").innerHTML = `<p class="mut">Lookup failed: ${esc(e.message || e)}</p>`;
  }
}
$("rep-go").onclick = lookupRep;
$("rep-addr").onkeydown = (ev) => { if (ev.key === "Enter") lookupRep(); };
$("rep-sample").onclick = () => { $("rep-addr").value = "0x58bb69E44da42e668D8888fD5bA3b83d32fC02e3"; lookupRep(); };
function formFail(id, msg) {
  const el = $(id);
  if (el) { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", "nc-error"); el.focus(); }
  const err = $("nc-error");
  err.textContent = msg; err.hidden = false;
  toast(msg, true);
  return false;
}
document.querySelectorAll("#open-case input, #open-case textarea").forEach(el => {
  el.addEventListener("input", () => { el.removeAttribute("aria-invalid"); const err = $("nc-error"); if (err) err.hidden = true; });
});
$("nc-create").onclick = async () => {
  const freelancer = $("nc-freelancer").value.trim();
  const title = $("nc-title").value.trim();
  const rubric = $("nc-rubric").value.trim();
  const appeal = Number($("nc-appeal").value);
  const delivery = Number($("nc-delivery").value);
  const rawAmt = $("nc-amount").value.trim();
  const err = $("nc-error"); err.hidden = true; err.textContent = "";
  document.querySelectorAll("#open-case [aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
  if (!/^0x[0-9a-fA-F]{40}$/.test(freelancer) || /^0x0{40}$/i.test(freelancer)) return formFail("nc-freelancer", "Enter a valid non-zero freelancer address (0x + 40 hex characters).");
  if (title.length < 3 || title.length > 120) return formFail("nc-title", "Title must be 3 to 120 characters.");
  if (rubric.length < 40 || rubric.length > 4000) return formFail("nc-rubric", "Rubric must be 40 to 4000 characters; write checkable acceptance criteria.");
  if (!Number.isInteger(appeal) || appeal < 3600 || appeal > 604800) return formFail("nc-appeal", "Appeal window must be between 3600 and 604800 seconds (1 hour to 7 days).");
  if (!Number.isInteger(delivery) || delivery < 3600 || delivery > 2592000) return formFail("nc-delivery", "Delivery window must be between 3600 and 2592000 seconds (1 hour to 30 days).");
  if (!/^\d+(\.\d{1,18})?$/.test(rawAmt)) return formFail("nc-amount", "Escrow amount must be a positive decimal with at most 18 decimal places.");
  const [w, f = ""] = rawAmt.split(".");
  const amount = BigInt(w) * 10n**18n + BigInt((f + "0".repeat(18)).slice(0, 18));
  if (amount < 10n**16n) return formFail("nc-amount", "Escrow must be at least 0.01 GEN.");
  await write("create_case", [freelancer, title, rubric, appeal, delivery], amount);
};
if (window.ethereum?.on) {
  window.ethereum.on("accountsChanged", (a) => { walletAddress = a[0] || null; writeClient = null;
    $("wallet").textContent = walletAddress ? "Account changed: " + walletAddress + ". Reconnect to sign." : "Wallet disconnected.";
    $("wallet").classList.remove("connected"); $("connect").textContent = "Connect wallet (signing)";
    if (currentCase) applyActionGating(currentCase); });
  window.ethereum.on("chainChanged", () => { writeClient = null; toast("Chain changed. Reconnect to sign on studionet.", true); });
}
init();
