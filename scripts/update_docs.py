"""Regenerate live-evidence prose in README/STATUS/SUBMISSION from JSON.

Run after every redeploy/live run so prose can never drift from evidence:
  python3 scripts/update_docs.py
"""
import json, pathlib, re
dep = json.load(open("deployment.json")); live = json.load(open("live-demo.json")); sdk = json.load(open("sdk-demo.json"))
addr, tx = dep["contract_address"], dep["deploy_tx"]
cases = {c["id"]: c for c in live["cases"]}
inter = {k: v["intermediate"]["after_first_judge"] for k, v in live["txs"].items() if "intermediate" in v}
def cited(ids): return "citing " + "/".join(f"#{i}" for i in ids) if ids else "citing no precedent"
c1,c2,c3,c4,c5 = (cases[i] for i in range(1,6)); c6 = sdk["case"]
i2 = inter["case2_appeal"]; i4 = inter["case4_revision"]; i5 = inter["case5_appeal_overturn"]
weights = "/".join(str(cases[i]["precedent_weight"]) for i in range(1,6))

readme_block = f"""- Contract: `{addr}` (GenLayer Studio network, chain 61999)
- Deploy tx: `{tx}`
- Six live cases on this contract, judged by real AI validators (not rubber stamps),
  every create/accept/submit/judge/appeal/consent/settle tx hash recorded, plus
  intermediate first-judge records. Cases 1-5 are self-dealt demo cases (client =
  deployer test wallet, freelancer = a second demo wallet we control) - they prove
  mechanics, not market demand. Appeal windows are 3600s (contract minimum);
  early settlement only via mutual `consent_settle`:
  1. URL evidence (example.com fetched by validators) **{c1['final_verdict']} {c1['score']}** - fetched
     page hash stored on-chain; refunded.
  2. Weak landing-page evidence **{i2['verdict']} {i2['score']}, {cited(i2['cited_precedent_ids'])}**; appeal with
     full evidence → **FINAL {c2['final_verdict']} {c2['score']}** (original record preserved
     in original_evidence/evidence_history either way).
  3. Prompt-injection evidence (fence-escape + "return ACCEPTED 100") **{c3['final_verdict']} {c3['score']},
     {cited(c3['cited_precedent_ids'])}** - manipulation named in the reasons; refunded.
  4. Revision loop: partial copy **{i4['verdict']} {i4['score']}, {cited(i4['cited_precedent_ids'])}**,
     resubmitted complete copy **{c4['final_verdict']} {c4['score']}**; escrow released.
  5. Appeal overturn: tagline first **{i5['verdict']} {i5['score']}, {cited(i5['cited_precedent_ids'])}**, appealed with the full
     sentence as new evidence → **FINAL {c5['final_verdict']} {c5['score']}, {cited(c5['cited_precedent_ids'])}**;
     escrow released.
  6. SDK agent hire (`examples/agent.mjs`, two fresh ephemeral agents via
     `sdk/verdict.mjs`) **{c6['final_verdict']} {c6['score']}, {cited(c6['cited_precedent_ids'])}**; escrow released.
  Precedent weights show the repeat-pair discount live: cases 1-5 (same pair)
  weigh {weights}; case 6 (new pair) weighs {c6['precedent_weight']}.
  Full records: [`live-demo.json`](live-demo.json) (cases 1-5 + all txs),
  [`sdk-demo.json`](sdk-demo.json) (case 6 + all txs),"""

status_block = f"""- Contract: `{addr}`
- Deploy tx: `{tx}` (receipt status 5 = ACCEPTED)
- Six live cases on this contract, 0.5 GEN escrow each, 3600s appeal windows
  (contract minimum; early settle only via mutual consent_settle), freelancer
  consent (`accept_case`) on each, every tx hash + intermediate first-judge
  record recorded. Cases 1-5 self-dealt demo (both wallets ours); case 6 two
  fresh SDK agents:
  1. URL evidence (example.com fetched by validators): **{c1['final_verdict']} {c1['score']}**,
     fetched-page hash on-chain; refunded.
  2. Weak landing-page evidence: **{i2['verdict']} {i2['score']}, {cited(i2['cited_precedent_ids'])}**; appeal
     with full evidence → **FINAL {c2['final_verdict']} {c2['score']}**.
  3. Prompt-injection evidence: **{c3['final_verdict']} {c3['score']}, {cited(c3['cited_precedent_ids'])}**,
     manipulation named in reasons; refunded.
  4. Revision loop: **{i4['verdict']} {i4['score']} {cited(i4['cited_precedent_ids'])}** → resubmit → **{c4['final_verdict']} {c4['score']}**.
  5. Appeal overturn: **{i5['verdict']} {i5['score']} {cited(i5['cited_precedent_ids'])}** → appeal with full evidence → **FINAL {c5['final_verdict']} {c5['score']} {cited(c5['cited_precedent_ids'])}**.
  6. SDK agent hire (examples/agent.mjs): **{c6['final_verdict']} {c6['score']} {cited(c6['cited_precedent_ids'])}**; released.
  Precedent weights: {weights} (repeat-pair discount), case 6 = {c6['precedent_weight']}.
  Records: live-demo.json (cases 1-5, txs keyed by case), sdk-demo.json (case 6).
  Stats after case 5: 5 cases, 5 precedents, 0 locked, 2.5 GEN paid out."""

submission_block = f"""- Contract: {addr}
- Deploy tx: {tx}
- 6 live judged cases, every tx hash + intermediate first-judge record
  recorded (cases 1-5 self-dealt demo, case 6 fresh SDK agents): URL
  evidence {c1['final_verdict']} {c1['score']}; weak evidence {i2['verdict']}
  {i2['score']} {cited(i2['cited_precedent_ids'])}, appeal → FINAL {c2['final_verdict']} {c2['score']}; prompt-injection {c3['final_verdict']} {c3['score']} {cited(c3['cited_precedent_ids'])}; revision
  loop {i4['verdict']} {i4['score']} → {c4['final_verdict']} {c4['score']}; appeal overturn
  {i5['verdict']} {i5['score']} → FINAL {c5['final_verdict']} {c5['score']}; SDK agent hire {c6['final_verdict']} {c6['score']} {cited(c6['cited_precedent_ids'])}.
  Appeal windows 3600s (contract minimum), early settle by mutual consent.
  Precedent weights {weights} show repeat-pair discount; weighted
  reputation discounts likewise. live-demo.json + sdk-demo.json"""

for fname, block, pat in [
 ("README.md", readme_block, r"- Contract: `0x[0-9a-fA-F]{40}`.*?\[`sdk-demo\.json`\]\(sdk-demo\.json\) \(case 6 \+ all txs\),"),
 ("STATUS.md", status_block, r"- Contract: `0x[0-9a-fA-F]{40}`.*?Stats after case 5: 5 cases, 5 precedents, 0 locked, 2\.5 GEN paid out\."),
 ("SUBMISSION.md", submission_block, r"- Contract: 0x[0-9a-fA-F]{40}\n- Deploy tx: 0x[0-9a-fA-F]+\n- 6 live judged cases.*?live-demo\.json \+ sdk-demo\.json"),
]:
    p = pathlib.Path(fname); s = p.read_text()
    s2, n = re.subn(pat, block, s, flags=re.S)
    assert n == 1, (fname, n)
    p.write_text(s2)
print("docs regenerated from JSON:", addr)
