// SDK smoke test with a mocked transport: hire() must verify caseId from
// chain state (not stats+1), validation must reject bad inputs, and
// fundStudio must send the amount as an exact decimal string.
import assert from "node:assert";
import { VerdictClient, cleanText } from "./verdict.mjs";

const c = VerdictClient.ephemeral("0x0000000000000000000000000000000000000001");
const me = c.signerAddress;
const freelancer = "0x0000000000000000000000000000000000000002";
// Concurrent hire by someone else lands as case 8; ours is case 7.
c.write = async () => ({ hash: "0xabc", status: 5 });
let statsCalls = 0;
c.stats = async () => ({ cases: statsCalls++ === 0 ? 6 : 8 }); // snapshot, then total
c.getCase = async (id) => id === 7
  ? { id: 7, client: me, freelancer, title: "Job", rubric: "x".repeat(50),
      amount_wei: String(10n ** 17n), appeal_window_seconds: 86400, delivery_window_seconds: 86400 }
  : { id, client: freelancer, freelancer: me, title: "Other", rubric: "y",
      amount_wei: "1", appeal_window_seconds: 86400, delivery_window_seconds: 86400 };
const { caseId } = await c.hire({ freelancer, title: "Job",
  rubric: "x".repeat(50), escrowWei: 10n ** 17n });
assert.equal(caseId, 7);
await assert.rejects(() => c.hire({ freelancer: "nope", title: "J",
  rubric: "x".repeat(50), escrowWei: 10n ** 17n }), /address/);
await assert.rejects(() => c.hire({ freelancer, title: "Job",
  rubric: "short", escrowWei: 10n ** 17n }), /rubric/);
let sent;
c.client = { request: async (r) => { sent = r; return "ok"; } };
await c.fundStudio(100n * 10n ** 18n);
assert.equal(sent.params[1], "100000000000000000000");
// write() must throw on undecided receipts, never fake success.
const c2 = VerdictClient.ephemeral("0x0000000000000000000000000000000000000001");
c2.client = {
  estimateTransactionFeesForWrite: async () => ({ distribution: [], messageAllocations: [], feeValue: 0n }),
  writeContract: async () => "0xdead",
  waitForTransactionReceipt: async () => ({ status: 6 }),
};
await assert.rejects(() => c2.settle(1), /not accepted: receipt status 6/);
// hire() must find cases whose rubric the contract cleaner mangled.
const c3 = VerdictClient.ephemeral("0x0000000000000000000000000000000000000001");
c3.write = async () => ({ hash: "0xdef", status: 5 });
let sc = 0; c3.stats = async () => ({ cases: sc++ === 0 ? 0 : 1 });
c3.getCase = async () => ({ id: 1, client: c3.signerAddress, freelancer,
  title: "Job", rubric: cleanText("untrusted rubric with <<< markers and enough length here", 4001),
  amount_wei: String(10n ** 17n), appeal_window_seconds: 86400, delivery_window_seconds: 86400 });
const hired = await c3.hire({ freelancer, title: "Job",
  rubric: "untrusted rubric with <<< markers and enough length here", escrowWei: 10n ** 17n });
assert.equal(hired.caseId, 1);
console.log("sdk smoke test passed");
