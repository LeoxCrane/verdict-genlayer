// Example autonomous agents using the Verdict SDK end-to-end on studionet:
// a client agent hires a freelancer agent, evidence is judged by AI
// validators, escrow settles, precedent + reputation are read back.
// Run: node examples/agent.mjs   (ephemeral test accounts, Studio faucet only)
// Writes sdk-demo.json with every tx hash.
import { readFileSync, writeFileSync } from "fs";
import { VerdictClient } from "../sdk/verdict.mjs";
import { existsSync, copyFileSync } from "fs";
function backupEvidence(path) { try { if (existsSync(path)) copyFileSync(path, String(path).replace(/\.json$/, "") + ".bak-" + Date.now() + ".json"); } catch {} }

const deployment = JSON.parse(readFileSync(new URL("../deployment.json", import.meta.url), "utf8"));
const contract = deployment.contract_address;
const client = VerdictClient.ephemeral(contract);
const freelancer = VerdictClient.ephemeral(contract);
console.log(`Contract ${contract}\nClient agent ${client.signerAddress}\nFreelancer agent ${freelancer.signerAddress}`);
await client.fundStudio(); await freelancer.fundStudio();

const txs = {};
const { caseId, hash } = await client.hire({
  freelancer: freelancer.signerAddress,
  title: "SDK agent hire: tagline",
  rubric: "Write a one-sentence tagline for an AI dispute court. It must: (1) mention escrow, (2) mention precedent, (3) be a single sentence. All three must be visible in the evidence text.",
  escrowWei: 5n * 10n ** 17n, appealWindowSeconds: 3600, deliveryWindowSeconds: 86400,
});
txs.create = hash; console.log(`Case ${caseId} created ${hash}`);
txs.accept = (await freelancer.accept(caseId)).hash;
txs.submit = (await freelancer.deliver(caseId, {
  text: "Escrow holds the payment while AI validators judge the evidence and every ruling becomes precedent.",
})).hash;
txs.judge = (await client.judge(caseId)).hash;
let record = await client.getCase(caseId);
console.log(`Judged: ${record.verdict} score=${record.score} reasons=${JSON.stringify(record.reasons)}`);
if (record.status === "JUDGED") {
  // Appeal window is 3600s; both agents consent to settle immediately.
  txs.consent_client = (await client.consentSettle(caseId)).hash;
  txs.consent_freelancer = (await freelancer.consentSettle(caseId)).hash;
  txs.settle = (await client.settle(caseId)).hash;
  record = await client.getCase(caseId);
}
const precedents = await client.searchPrecedents("escrow precedent", 0, 5);
const reputation = await client.reputation(freelancer.signerAddress);
console.log(`Final: ${record.status} ${record.final_verdict} · precedents found=${precedents.length} · freelancer reputation=${JSON.stringify(reputation)}`);
backupEvidence(new URL("../sdk-demo.json", import.meta.url)); writeFileSync(new URL("../sdk-demo.json", import.meta.url), JSON.stringify({
  network: "studionet", contract_address: contract,
  client_agent: client.signerAddress, freelancer_agent: freelancer.signerAddress,
  case_id: caseId, txs, case: record, precedents_found: precedents.length, freelancer_reputation: reputation,
}, null, 2));
