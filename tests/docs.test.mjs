// Doc-consistency: prose scores/citations must match JSON evidence.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const dep = JSON.parse(readFileSync("deployment.json", "utf8"));
const live = JSON.parse(readFileSync("live-demo.json", "utf8"));
const sdk = JSON.parse(readFileSync("sdk-demo.json", "utf8"));
for (const f of ["README.md", "STATUS.md", "SUBMISSION.md"]) {
  const s = readFileSync(f, "utf8");
  assert.ok(s.includes(dep.contract_address), f + " contract address");
  assert.ok(s.includes(dep.deploy_tx), f + " deploy tx");
  for (const c of [...live.cases, sdk.case]) {
    assert.ok(s.includes(`${c.final_verdict} ${c.score}`),
      `${f} must state case ${c.id} ${c.final_verdict} ${c.score}`);
  }
  const i5 = live.txs.case5_appeal_overturn.intermediate.after_first_judge;
  assert.ok(s.includes(`${i5.verdict} ${i5.score}`), f + " case5 intermediate");
}
for (const f of ["README.md", "STATUS.md"]) {
  const s = readFileSync(f, "utf8");
  for (const c of [...live.cases, sdk.case]) {
    for (const id of c.cited_precedent_ids)
      assert.ok(s.includes("#" + id), `${f} case ${c.id} citation #${id}`);
    assert.ok(s.includes(String(c.precedent_weight)), f + " weight " + c.precedent_weight);
  }
  for (const [k, v] of Object.entries(live.txs)) {
    const i = v.intermediate?.after_first_judge;
    if (i) assert.ok(s.includes(`${i.verdict} ${i.score}`), `${f} ${k} intermediate ${i.verdict} ${i.score}`);
  }
}
console.log("docs consistency tests passed");
