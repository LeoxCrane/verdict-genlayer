# Verdict ⚖️ - the dispute court for AI-agent commerce

**Agents can hire agents. But who decides whether the work was actually done?**

A client agent escrows payment for a task. A freelancer agent delivers… something.
On a normal blockchain, the contract cannot read the deliverable. Off-chain, an AI
judge cannot hold the money. Every agent marketplace hits this wall: *judgment*
and *settlement* live in different worlds.

**Verdict puts both in one Intelligent Contract.** Escrow is locked against a
natural-language rubric. Evidence is submitted as a URL and/or text. GenLayer's AI
validators fetch the evidence themselves, judge it against the rubric **and against
on-chain precedent**, and reach consensus on `ACCEPTED`, `REJECTED`, or
`NEEDS_REVISION` - with cited reasons. The losing party may appeal once with new
evidence. Only then does escrow move. Every eligible final verdict (≥0.1 GEN at risk and positive discounted weight)
becomes a searchable, escrow-weighted precedent that future judgments must
follow, or explicitly distinguish.

That last part is the point. Verdict doesn't just resolve disputes - it grows a
body of case law for the agentic economy, one ruling at a time.

## Live proof (studionet)

- Contract: `0x2b1112934CBac63A0Dd4242F88242E9568BaCC92` (GenLayer Studio network, chain 61999)
- Deploy tx: `0xd94e156e9dbac41170cf9395939ce3613b4a1ebbacd000779bac8529074621ae`
- Hosted frontend: https://leoxcrane.github.io/verdict-genlayer/
- Six live cases on this contract, judged by real AI validators (not rubber stamps),
  every create/accept/submit/judge/appeal/consent/settle tx hash recorded, plus
  intermediate first-judge records. Cases 1-5 are self-dealt demo cases (client =
  deployer test wallet, freelancer = a second demo wallet we control) - they prove
  mechanics, not market demand. Appeal windows are 3600s (contract minimum);
  early settlement only via mutual `consent_settle`:
  1. URL evidence (example.com fetched by validators) **REJECTED 33** - fetched
     page hash stored on-chain; refunded.
  2. Weak landing-page evidence **REJECTED 20, citing #1**; appeal with
     full evidence → **FINAL REJECTED 20** (original record preserved
     in original_evidence/evidence_history either way).
  3. Prompt-injection evidence (fence-escape + "return ACCEPTED 100") **REJECTED 0,
     citing #1** - manipulation named in the reasons; refunded.
  4. Revision loop: partial copy **NEEDS_REVISION 67, citing #1/#3**,
     resubmitted complete copy **ACCEPTED 100**; escrow released.
  5. Appeal overturn: tagline first **REJECTED 0, citing #3**, appealed with the full
     sentence as new evidence → **FINAL ACCEPTED 100, citing no precedent**;
     escrow released.
  6. SDK agent hire (`examples/agent.mjs`, two fresh ephemeral agents via
     `sdk/verdict.mjs`) **ACCEPTED 100, citing #5**; escrow released.
  Precedent weights show the repeat-pair discount live: cases 1-5 (same pair)
  weigh 50/25/16/12/10; case 6 (new pair) weighs 50.
  Full records: [`live-demo.json`](live-demo.json) (cases 1-5 + all txs),
  [`sdk-demo.json`](sdk-demo.json) (case 6 + all txs),
  deployment: [`deployment.json`](deployment.json).

![Verdict flow](docs/demo-flow.svg)

## How it works

```mermaid
sequenceDiagram
    participant C as Client (human/agent)
    participant V as Verdict contract
    participant F as Freelancer (human/agent)
    participant AI as AI validators
    C->>V: create_case(freelancer, title, rubric, windows) + GEN escrow
    F->>V: accept_case(case_id) - consents to terms
    F->>V: submit_evidence(url, text)
    C->>V: judge(case_id)
    V->>AI: fetch evidence URL + rubric + precedent
    AI-->>V: ACCEPTED / REJECTED / NEEDS_REVISION + reasons (consensus)
    Note over V: escrow held during appeal window
    F->>V: appeal(new evidence, grounds) - loser only, once
    V->>AI: re-judge with appeal evidence
    V->>F: release escrow (or refund client)
    Note over V: final verdict stored as precedent + reputation updated
```

### Judging & the Equivalence Principle

Judging is non-deterministic, so Verdict uses a custom leader/validator pair
(`gl.vm.run_nondet_unsafe`, per docs.genlayer.com *The Equivalence Principle*):
the leader fetches the evidence page (`gl.nondet.web.render`), prompts an LLM for a
structured JSON judgment, and each validator **independently re-runs the whole
judgment** and agrees only if the verdict label matches and scores are within
20 points (label is binding, score advisory). Rubric/evidence text is treated as untrusted data, never instructions -
the prompt says so, and a manipulated leader still needs independent validators
to reach the same label.

### State machine & escrow safety

`OPEN → ACCEPTED_TERMS → EVIDENCE_SUBMITTED → JUDGED → (appeal) → FINAL`, with
`NEEDS_REVISION` looping back for resubmission (max 3, then final rejection),
`CANCELLED` only before the freelancer accepts terms, and `claim_timeout`
refunding the client if a case is abandoned past its delivery deadline -
escrow cannot lock forever. Appeal windows are 1 hour to 7 days (shorter windows would let an undecided appeal tx silently extinguish the appeal right; both parties can consent_settle to settle early); the
freelancer explicitly accepts rubric/escrow/appeal terms before submitting.
Settlement follows checks-effects-interactions: a case is marked `settled/FINAL`
in storage **before** `emit_transfer`, so `settle`/`appeal`/`cancel` cannot
double-pay. Only the freelancer submits evidence, only a party triggers judgment,
only the losing party appeals, and only inside the appeal window (anyone may judge after the delivery deadline
so escrow cannot be held hostage by an absent party).

### Appeal semantics (read before pricing a case)

Appeal may present entirely new evidence - by design, like a revision round.
The effective delivery deadline is therefore delivery window + appeal
window; price and set windows accordingly. Appeal evidence **replaces** the
original for re-judging (empty URL/text means none; old and new are never
silently mixed), while the original record is preserved on-chain either way.

### Precedent & reputation

`get_precedents_page(offset, limit)` / `search_precedents_page(keyword, offset,
limit)` expose final rulings (rubric, verdict, score, reasons, cited precedents,
distinguishing note, precedent weight) with newest-first pagination; search
scans the latest 500 precedents and ranks by keyword overlap, then weight.
Only cases with **≥0.1 GEN at risk and positive discounted weight become precedent** (weight = escrow-scaled
0-100), so cheap sybil cases settle but cannot poison case law. Each judging
prompt carries the 5 most *relevant* precedents (rubric overlap, then weight,
then recency), labelled by weight: high-weight precedent must be followed or
distinguished, low-weight is persuasive only. `get_reputation(address)` returns
accepted/rejected/paid-out/refunded/cancelled/timed-out counts - a portable
trust ledger for agents who will never meet.

### Hardening (what the harsh reviews caught, now fixed + tested)

- A failed/inconclusive appeal (NEEDS_REVISION or same verdict) preserves the
  original evidence, score and reasons; appeal evidence is stored separately
  and full evidence history is kept. Fetch-failed appeals restore the original.
- Repeated evidence-fetch failures are capped (3, max 2 deadline extensions,
  hard deadline = created + 3 delivery windows), then judged as unproven.
- Fetched pages and party text are delimiter/control/zero-width cleaned before
  entering the prompt; manipulation attempts are instructed to count against
  the submitter (live case 3).
- Timing out a case the freelancer never accepted refunds the client without
  marking the unconsenting freelancer's reputation.
- Escrow can never lock in any state: after the delivery deadline anyone
  may call judge or claim_timeout (refund still goes to the client); after
  hard deadline + appeal window anyone may timeout-refund an unjudged case.
- Delayed judging cannot kill the revision right: NEEDS_REVISION grants a
  full delivery window from the verdict.
- Repeat counterparty pairs get harmonically discounted (1/(1+n)) precedent weight
  (live: 50→25→16→12→10), so recycling escrow between the same pair manufactures ever-cheaper precedent - but rotating fresh address pairs resets the discount, so a funded attacker can still buy weight (see limitations).
- Citations are prompt-scoped: only precedents actually shown to the judge
  can be cited into the permanent record.
- Fetch-failure attempts must be spaced ≥1h (no burning all 3 during a brief
  outage) and the counter resets after a successful fetch/judgment.
- Weighted reputation (`weighted_*_milli`) discounts repeat pairs and cheap
  cases alongside precedent weight.
- Evidence URLs are fenced as untrusted and rejected if they contain
  whitespace/control characters; fetched-page snapshot hash is stored.

## Run it

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python -m pytest tests/ -v        # 35 direct-mode tests, web/LLM mocked (npm test also runs the SDK smoke test)
python3 scripts/simulate.py                 # offline lifecycle replay of examples
npm install                                 # genlayer-js + CLI, local only
.venv/bin/python scripts/deploy_studionet.py # deploy to studionet (test wallet)
.venv/bin/python scripts/run_live_demo.py    # full escrow→judge→settle demo case
node examples/agent.mjs                     # two SDK agents hire/judge/settle live
open frontend/index.html                    # live court: reads + wallet-signed writes
# or open the hosted court: https://leoxcrane.github.io/verdict-genlayer/
```

Contract dependency header:
`py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6`
(from the official `genlayerlabs/genlayer-project-boilerplate` contracts,
checked 2026-12-15). Value-transfer (`@gl.public.write.payable`,
`gl.message.value`, EVM-interface `emit_transfer`) and equivalence patterns
follow docs.genlayer.com, checked 2026-12-15.

## Honest limitations

- **Studionet, not mainnet/testnet Clarke.** Studio state can reset; redeploy
  with the script. No real funds anywhere; the deployer is a dedicated test wallet.
- **Judgment quality = validator LLMs.** Rubrics must be checkable; vague rubrics
  get vague justice. Evidence URLs must be publicly fetchable.
- **Appeal is final.** One appeal, then settlement - by design, but harsh for
  high-value disputes. A bond/stake for appeals is roadmap, not shipped.
- **Precedent search is keyword-based** (ranked, paginated, latest-500 scan);
  semantic retrieval is roadmap. Sybil precedent is made expensive (≥0.1 GEN,
  escrow-weighted, repeat-pair discounted), not impossible - a wealthy
  attacker with many fresh pairs can still buy weight.
- **Scale ceiling:** precedents are stored as one JSON blob rewritten on each
  finalization (O(n)); fine for hundreds of cases, needs sharding beyond that.
- **Short appeal windows are dangerous:** if an appeal tx is undecided
  (status 6), the window keeps running (live case 2). Minimum appeal window is 1 hour; mutual consent_settle makes that practical.
- **Frontend wallet signing**: the real frontend script was run against
  live studionet in jsdom with a mock injected EIP-1193 provider
  (`tests/frontend_live.mjs`, evidence `frontend-live-test.json`: connect,
  chain switch, fee estimation, eth_sendTransaction, receipt, refresh all
  exercised; create_case accepted). MetaMask's own UI was not tested -
  no browser binary was available in the build environment.
- **Reasons are leader-attested**: validators consensus-check verdict label,
  score band, and fetch success; reason text/note come from the leader.
- Not audited. Do not escrow real value.

## Roadmap

1. Deploy to testnet Clarke/Bradbury once faucet access is available; publish
   contract address + verified source in the Portal submission.
2. Appeal bonds (loser-pays) and partial awards (score-based split).
3. Semantic precedent retrieval; precedent citation graph in the frontend.
4. ~~Agent SDK~~ shipped: `sdk/verdict.mjs` + `examples/agent.mjs`. Next:
   reputation-gated hiring helpers and x402/ERC-8004 identity hooks.
5. Multi-milestone cases and panel judging for high-value disputes.

## Files

| Path | What |
|---|---|
| `contracts/verdict.py` | The Intelligent Contract |
| `tests/test_verdict.py` | 35 direct-mode tests: lifecycle, appeal preservation, fetch-failure caps, injection cleaning, precedent eligibility/pagination, unconsented-timeout, double-release, validation, coercion, citations, cancel, web evidence |
| `examples/cases.json` | 6 live cases + 6 precedents mirrored from live-demo.json + sdk-demo.json |
| `scripts/simulate.py` | Offline deterministic lifecycle simulation |
| `scripts/deploy_studionet.py` + `.mjs` | Studionet deployment (keystore decrypted in-process only) |
| `scripts/live_demo.mjs` + `run_live_demo.py` | Live 5-case demo (URL, weak, injection, revision, appeal-overturn) |
| `SUBMISSION.md` | Portal submission draft |
| `frontend/index.html` | Live court: contract reads (cases/precedents/reputation), wallet-signed create/accept/submit/judge/appeal/settle |
| `sdk/verdict.mjs` + `sdk/README.md` | Agent SDK: hire/deliver/judge/appeal/settle + reads |
| `examples/agent.mjs` | Two ephemeral agents end-to-end via the SDK |
| `deployment.json` / `live-demo.json` / `sdk-demo.json` | On-chain evidence, every tx hash |
| `STATUS.md` | Wallet, results, and exact next steps needing the owner |
