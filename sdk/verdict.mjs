// Verdict SDK - hire, deliver, judge, appeal, settle in a few calls.
// Works in Node (>=18) and browsers. Signing: pass a private key (agents,
// testnet only) or an injected EIP-1193 provider + address (browser wallet).
// The SDK never custodies funds: escrow lives in the Verdict contract.
import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

export const STUDIONET = studionet;
// Port of contract _clean(): stored title/rubric are fence/control-cleaned,
// so hire() verification must compare against the cleaned form.
export const cleanText = (text, limit) => String(text ?? "")
  .replace(/[\x00-\x08\x0b-\x1f\x7f\u200b-\u200f\u202a-\u202e\ufeff]/g, "")
  .replace(/(end[_ ]?untrusted|untrusted[_ ]?\w*|end[_ ]?precedent|<<<|>>>)/gi, "[fence-removed]")
  .trim().slice(0, limit);
const clean = (x) => JSON.parse(JSON.stringify(x, (_, v) => (typeof v === "bigint" ? v.toString() : v)));

export class VerdictClient {
  /** @param {{contractAddress:string, privateKey?:string, provider?:object, address?:string, chain?:object}} opts */
  constructor({ contractAddress, privateKey, provider, address, chain = studionet }) {
    if (!contractAddress) throw new Error("contractAddress required");
    if (provider && !address && !privateKey) throw new Error("provider signing requires address (signerAddress would be undefined and hire() could lock escrow then fail verification)");
    this.address = contractAddress;
    this.account = privateKey ? createAccount(privateKey) : address;
    this.client = createClient({ chain, account: this.account, provider });
    this.signerAddress = privateKey ? this.account.address : address;
  }
  static ephemeral(contractAddress) {
    const acct = createAccount();
    const c = new VerdictClient({ contractAddress, privateKey: acct.privateKey ?? undefined, address: acct.address });
    // genlayer-js createAccount() hides the key; keep the account object:
    c.account = acct; c.signerAddress = acct.address;
    c.client = createClient({ chain: studionet, account: acct });
    return c;
  }
  async fundStudio(amountWei = 100n * 10n ** 18n) {
    // Official Studio faucet RPC only (studionet). Amount is sent as a
    // decimal string to avoid Number() precision loss above 2^53;
    // errors propagate so an unfunded agent fails loudly, here.
    return this.client.request({
      method: "sim_fundAccount",
      params: [this.signerAddress, amountWei.toString()],
    });
  }
  read(fn, args = []) { return this.client.readContract({ address: this.address, functionName: fn, args }).then(clean); }
  async write(fn, args = [], value = 0n, { allowUndecided = false } = {}) {
    let fees;
    try {
      const r = await this.client.estimateTransactionFeesForWrite({ address: this.address, functionName: fn, args, value });
      fees = { distribution: r.distribution, messageAllocations: r.messageAllocations, feeValue: r.feeValue };
    } catch {
      const r = await this.client.estimateTransactionFees({ leaderTimeunitsAllocation: 200n, validatorTimeunitsAllocation: 400n });
      fees = { distribution: r.distribution, feeValue: r.feeValue };
    }
    const hash = await this.client.writeContract({ address: this.address, functionName: fn, args, value, fees });
    const receipt = await this.client.waitForTransactionReceipt({ hash, status: TransactionStatus.ACCEPTED, retries: 180, interval: 3000 });
    if (receipt.status !== 5 && !allowUndecided) {
      // Undecided (6) / reverted receipts must never look like success.
      const err = new Error(`${fn} not accepted: receipt status ${receipt.status} (tx ${hash})`);
      err.hash = hash; err.status = receipt.status;
      throw err;
    }
    return { hash, status: receipt.status };
  }
  // ── agent commerce verbs ──────────────────────────────────────────────
  /** Client: escrow `escrowWei` against a rubric. Returns {caseId, hash}. */
  async hire({ freelancer, title, rubric, escrowWei, appealWindowSeconds = 86400, deliveryWindowSeconds = 86400 }) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(freelancer || "")) throw new Error("freelancer must be an address");
    if (!title || title.length < 3 || title.length > 120) throw new Error("title must be 3-120 chars");
    if (!rubric || rubric.length < 40 || rubric.length > 4000) throw new Error("a checkable rubric (40-4000 chars) required");
    if (/^0x0{40}$/i.test(freelancer)) throw new Error("freelancer must not be the zero address");
    if (this.signerAddress && freelancer.toLowerCase() === String(this.signerAddress).toLowerCase())
      throw new Error("client and freelancer must differ");
    if (appealWindowSeconds > 604800 || deliveryWindowSeconds < 3600 || deliveryWindowSeconds > 2592000)
      throw new Error("windows out of contract range (appeal 3600-604800, delivery 3600-2592000)");
    if (BigInt(escrowWei) < 10n ** 16n) throw new Error("escrow must be at least 0.01 GEN");
    if (appealWindowSeconds < 3600) throw new Error("appeal window must be at least 3600s (contract minimum)");
    // Snapshot BEFORE creating, then scan every case created since -
    // no fixed 20-case window, and ambiguity is an error, not a guess.
    const before = Number((await this.stats()).cases);
    const { hash } = await this.write("create_case",
      [freelancer, title, rubric, appealWindowSeconds, deliveryWindowSeconds], BigInt(escrowWei));
    const total = Number((await this.stats()).cases);
    const matches = [];
    if (total - before > 200) throw new Error(`too many concurrent cases (${total - before}) to verify hire safely; check tx ${hash}`);
    for (let id = before + 1; id <= total; id++) {
      const c = await this.getCase(id);
      if (c.client.toLowerCase() === String(this.signerAddress).toLowerCase()
          && c.freelancer.toLowerCase() === freelancer.toLowerCase()
          && c.title === cleanText(title, 200) && c.rubric === cleanText(rubric, 4001)
          && BigInt(c.amount_wei) === BigInt(escrowWei)
          && Number(c.appeal_window_seconds) === appealWindowSeconds
          && Number(c.delivery_window_seconds) === deliveryWindowSeconds) matches.push(id);
    }
    if (matches.length === 1) return { caseId: matches[0], hash };
    if (matches.length > 1) throw new Error(
      `ambiguous hire: ${matches.length} identical cases created concurrently (${matches.join(",")}); check tx ${hash}`);
    throw new Error("created case not found after creation; check tx " + hash);
  }
  accept(caseId) { return this.write("accept_case", [caseId]); }               // freelancer consents
  deliver(caseId, { url = "", text = "" } = {}) { return this.write("submit_evidence", [caseId, url, text]); }
  async judge(caseId, { retries = 3 } = {}) {  // either party; validators may not reach equivalence first try
    let last;
    for (let i = 0; i <= retries; i++) {
      const before = await this.getCase(caseId);
      if (before.status !== "EVIDENCE_SUBMITTED") {
        const bounced = before.status === "ACCEPTED_TERMS" && Number(before.fetch_failures) > 0;
        return { hash: null, status: null, alreadyJudged: !bounced, fetchFailed: bounced, case: before };
      }
      last = await this.write("judge", [caseId], 0n, { allowUndecided: true });
      if (last.status === 5) {
        const c = await this.getCase(caseId);
        if (c.status === "ACCEPTED_TERMS" || (c.status === "NEEDS_REVISION" && Number(c.fetch_failures) > 0))
          return { ...last, fetchFailed: true, case: c };
        return { ...last, case: c };
      }
    }
    const err = new Error(`judge undecided after ${retries + 1} attempts (tx ${last?.hash}); retry judge()`);
    err.hash = last?.hash; err.status = last?.status;
    throw err;
  }
  async appeal(caseId, { url = "", text = "", grounds }) {
    const r = await this.write("appeal", [caseId, url, text, grounds]);
    const c = await this.getCase(caseId);
    return { ...r, fetchFailed: (c.status === "JUDGED" && !c.appeal_used) || Number(c.appeal_fetch_failures) >= 3, case: c };
  }
  settle(caseId) { return this.write("settle", [caseId]); }
  consentSettle(caseId) { return this.write("consent_settle", [caseId]); } // both parties => settle before window ends
  cancel(caseId) { return this.write("cancel_case", [caseId]); }
  claimTimeout(caseId) { return this.write("claim_timeout", [caseId]); }
  // ── reads ─────────────────────────────────────────────────────────────
  stats() { return this.read("get_stats"); }
  getCase(caseId) { return this.read("get_case", [caseId]); }
  /** Cases oldest-first: offset 0 = case 1. (precedentsPage is newest-first.) */
  casesPage(offset = 0, limit = 20) { return this.read("get_cases_page", [offset, limit]); }
  precedentsPage(offset = 0, limit = 20) { return this.read("get_precedents_page", [offset, limit]); }
  searchPrecedents(keyword, offset = 0, limit = 20) { return this.read("search_precedents_page", [keyword, offset, limit]); }
  reputation(address) { return this.read("get_reputation", [address]); }
  /** Poll until a case reaches one of `statuses` (judging is async). */
  async waitForStatus(caseId, statuses, { tries = 60, intervalMs = 3000 } = {}) {
    for (let i = 0; i < tries; i++) {
      const c = await this.getCase(caseId);
      if (statuses.includes(c.status)) return c;
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    throw new Error(`case ${caseId} did not reach ${statuses.join("/")}`);
  }
}
export default VerdictClient;
