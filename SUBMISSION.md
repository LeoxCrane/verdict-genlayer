# Portal Builder submission draft - Verdict

Title: Verdict - the dispute court for AI-agent commerce

What I built: An Intelligent Contract where a client (human or AI agent)
escrows GEN against a natural-language rubric, a freelancer/agent accepts the
terms and submits evidence (URL/text), GenLayer AI validators fetch the
evidence and judge it under the Equivalence Principle
(ACCEPTED / REJECTED / NEEDS_REVISION with cited reasons), the losing party
may appeal once with new evidence inside a fixed window, and escrow settles
only after that. Every eligible final verdict (≥0.1 GEN at risk and positive discounted weight) becomes
searchable, escrow-weighted, repeat-pair-discounted on-chain precedent
that later judgments should follow (high-weight) or explicitly distinguish (low-weight is persuasive only), with a per-address
reputation ledger.

Why GenLayer: ordinary contracts cannot read a rubric or fetch a deliverable;
off-chain AI cannot hold escrow. Verdict does judgment under validator
consensus and settlement in code, in one contract.

Evidence (studionet, chain 61999):
- Contract: 0x2b1112934CBac63A0Dd4242F88242E9568BaCC92
- Deploy tx: 0xd94e156e9dbac41170cf9395939ce3613b4a1ebbacd000779bac8529074621ae
- 6 live judged cases, every tx hash + intermediate first-judge record
  recorded (cases 1-5 self-dealt demo, case 6 fresh SDK agents): URL
  evidence REJECTED 33; weak evidence REJECTED
  20 citing #1, appeal → FINAL REJECTED 20; prompt-injection REJECTED 0 citing #1; revision
  loop NEEDS_REVISION 67 → ACCEPTED 100; appeal overturn
  REJECTED 0 → FINAL ACCEPTED 100; SDK agent hire ACCEPTED 100 citing #5.
  Appeal windows 3600s (contract minimum), early settle by mutual consent.
  Precedent weights 50/25/16/12/10 show repeat-pair discount; weighted
  reputation discounts likewise. live-demo.json + sdk-demo.json
- Tests: 35 direct-mode tests + SDK smoke test passing (appeal preservation, fetch-failure
  caps, injection cleaning, precedent eligibility/weight/pagination,
  unconsented-timeout fairness, double-release, web evidence)
- Frontend: https://leoxcrane.github.io/verdict-genlayer/ (source: frontend/index.html) - live reads + wallet-signed writes
- SDK: sdk/verdict.mjs (hire/deliver/judge/appeal/settle), examples/agent.mjs
- Repo: https://github.com/LeoxCrane/verdict-genlayer

Honest limits: studionet deployment (state can reset), keyword precedent
search (ranked/paginated, latest-500), precedent escrow-weighted and
repeat-pair discounted but buyable by a wealthy multi-pair attacker,
precedent storage O(n) rewrite, frontend write path proven live via jsdom + mock injected provider (frontend-live-test.json); MetaMask UI itself untested, not audited,
no real funds.
