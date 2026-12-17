# Independent review — round 9 (fresh, harsh)

## Overall: **9.45/10 — below the owner's ≥9.5 gate. Do not present as flagship yet.**

Very close. Round-8 defects 1, 3 and 4 are substantially fixed and I
verified them in code and by running the suites myself; defect 2 is
half-fixed; defect 5 (real MetaMask UI / esm.sh CDN import) is untouched.
What still blocks 9.5 is a short, builder-fixable list a harsh Portal
reviewer finds in minutes: the frontend hero and README/SUBMISSION intro
still state a precedent-eligibility rule that is false for repeat pairs,
the frontend amount parser silently turns `-0.5` into a **+0.5 GEN**
escrow and throws uncaught on `1e2`, and the exact remote code a
visitor's browser loads before signing has still never executed anywhere.
None of these need the owner. Fix defects 1–3 below and this crosses 9.5
without any owner-only step.

Owner-only steps (Portal Builder sign-in, GitHub OAuth/repo push,
contribution submission, testnet faucet identity checks, hosting, npm
publish) were **not** penalised. Quantified separately below: completing
all of them adds at most **~+0.10**, to ~9.55 — but that would paper over
builder defects, not clear the gate on merit.

## Verification performed by this reviewer
- `npm test` run by me → exit 0: **35 pytest passed**, SDK smoke passed,
  frontend static passed, **docs consistency passed** (now wired in).
- `python3 scripts/simulate.py` replays the 6 recorded cases.
- Cross-checked contract `0x63f19bd3Fd612F2bF359562749059fF913d7613C` and
  deploy tx `0x38dd0120…17075` across deployment.json, live-demo.json,
  sdk-demo.json, frontend-live-test.json (as flagship),
  examples/cases.json, README.md, STATUS.md, SUBMISSION.md, frontend
  CONFIG — identical everywhere; no superseded address in current prose.
- Verified every prose score/citation against JSON by hand: case 1
  REJECTED 33 cited none; case 2 first REJECTED 33 citing #1 → FINAL
  ACCEPTED 100 citing none; case 3 REJECTED 0 citing #1; case 4
  NEEDS_REVISION 67 citing #1/#3 → ACCEPTED 100 citing #3; case 5 first
  REJECTED 10 citing #3 → FINAL ACCEPTED 100 citing #4; case 6 ACCEPTED
  100 citing #5. Weights 50/25/16/12/10, case 6 = 50. All match
  README/STATUS/SUBMISSION (SUBMISSION omits some citations but states
  none falsely).
- `examples/cases.json` cases are exactly live-demo cases 1–5 + sdk-demo
  case 6 (deep equality, checked by me); precedents newest-first
  [6,5,4,3,2,1]. 34 unique tx hashes in live-demo.json (42 entries;
  duplicates are attempt/final pointers), 7 in sdk-demo.json, no overlap.
  Intermediates present for all 5 live cases. Live stats after case 5
  (5 cases, 5 precedents, 0 locked, 2.5 GEN out) match STATUS.md.
- frontend-live-test.json: throwaway contract
  `0x516343eBf20222f9b3cB2f6E8FbB4F5F722f1d9c` ≠ flagship, create tx and
  cancel tx both recorded, provider methods listed, MetaMask non-proof
  stated plainly. `tests/frontend_live.mjs` deploys the throwaway,
  rewrites CONFIG to it, cancels case 1 with the retained key.
- `.gitignore` excludes `.env`, `keys/`, `.venv/`, `node_modules/`,
  `*.bak-*.json`; no secret files tracked. (Backup `*.bak-*.json` files
  exist locally but are ignored/untracked.)
- I did **not** independently query studionet chain state, and had no
  browser: frontend/MetaMask judged from code + the jsdom evidence file.

## Rubric
| Area | /10 | Why |
|---|---|---|
| 1. Originality / wow | 9.3 | Escrow + AI judging + one appeal + weighted precedent + weighted reputation + mutual-consent settle + agent SDK is a strong, coherent, live-proven combination, and the court shows exactly the six-case story told about it, with precedent cited live in cases 2–6. Docked: all 6 judged cases self-dealt/ephemeral with trivial string-presence rubrics, zero third-party users, studionet only. |
| 2. GenLayer judgment / equivalence / web | 9.5 | Real leader/validator re-judging, real web fetch + stored page hash, prompt-scoped citations, `fetch_failed` inside the agreement rule, uncited-case note stripping on judge **and** appeal, capped-overlap precedent ranking, precedent cited live in cases 2/3/4/5/6. Docked: reasons/precedent_note/fetched_page_hash remain leader-only (hash attestation still undocumented); prompt-id audit breaks on fetch-failure and non-overturn paths (defect 4). |
| 3. Escrow / state-machine safety | 9.5 | Permissionless timeout in every state, CEI, consent, escape hatches, fetch spacing on judge and appeal, 1h appeal floor, minimum-window retry fixed, consent cleared on appeal fetch-failure (round-8 defect 1, now tested), weighted+raw-gated reputation, cancel does not bump pair count. No double-pay or permanent lock-up found. Docked: untested rejecting-recipient transfer path, `_pay` masking accounting drift with `max(0, …)`, consent irrevocability undocumented, pair discount is directional (role-swap resets it). |
| 4. Tests | 9.5 | 35 direct-mode tests + SDK smoke + frontend static + docs consistency, all passing on my run via `npm test`; docs suite now wired into `npm test` **and** CI and asserts citations/intermediates/weights; new consent+appeal-fetch-failure regression test is exactly the right shape. Docked: docs assertions are still unanchored substrings (four cases share "ACCEPTED 100"); no validator-disagreement test; no fetched-page fence assertion; no appeal fetch-cap finalize test; stats asserted instead of balances; frontend tests are substring-matching; live frontend test is a manual artifact (jsdom not in package.json). |
| 5. Deployment evidence | 9.5 | Address/deploy tx/outcomes/citations/weights/intermediates consistent across all JSON and prose; self-dealt nature stated plainly; frontend proof honestly scoped to a throwaway with cancel recorded. Docked: sdk-demo still records only `precedents_found: 2` (a count, no ids); STATUS stats frozen "after case 5" in a six-case story; frontend-live-test.json records no case id or amount. |
| 6. Frontend usability | 9.2 | Live reads, signed writes for all actions incl. consent_settle/cancel/timeout, status+role+deadline gating, synchronous disable + pending guard, stale panel fixed, account/chain-change handling, exact BigInt GEN formatting, raw-count explanation now accurate. The jsdom run against a throwaway proves connect/chain-switch/fee-estimate/sign/receipt/refresh logic — real weight. Docked: MetaMask UI, 4902 chain-add, rejection paths, and the esm.sh CDN import (rewritten to local in the test) remain untested; amount parser turns `-0.5` into +0.5, throws uncaught on `1e2`, silently truncates >18 decimals (defect 2); settle/appeal buttons not deadline-gated; claim_timeout enabled pre-escape in EVIDENCE_SUBMITTED; create toast gives no new case id and re-opens the previously viewed case; hero eligibility claim false for repeat pairs (defect 1). |
| 7. SDK quality | 9.5 | Real types, hire() verifies against contract-cleaned text, scan capped at 200 with ambiguity-as-error, judge() returns the case, throws after undecided retries, and now surfaces `fetchFailed`; appeal() surfaces `fetchFailed`; provider-without-address now throws in the constructor before any escrow can lock; package publishable. Docked: `fetchFailed` missing from `TxResult` in verdict.d.ts; appeal fetch-cap finalize reports `fetchFailed: false`; judge() pre-check still returns `alreadyJudged: true` for a fetch-failure bounce (and for OPEN); hire() validation is pre-clean; sdk/README method list still omits consentSettle. |
| 8. README quality/accuracy | 9.4 | Clear, honest limitations, live-proof prose generated from JSON and correct, eligibility stated correctly in the precedent section (≥0.1 GEN **and** positive discounted weight). Docked: intro still says every eligible verdict "(≥0.1 GEN at risk)" becomes precedent that future judgments "must follow, or explicitly distinguish" — false for weight-0 repeat pairs and low-weight precedent; files table omits frontend consent/timeout/cancel actions and the SDK consentSettle verb; test summary omits the frontend/docs suites; leader-attested fetched_page_hash unmentioned; "escrow cannot lock forever" unqualified re rejecting recipients. |
| 9. Submission-readiness (excl. owner-only) | 9.5 | SUBMISSION.md is factually correct on every score/citation, SVG visual, honest limits, placeholders where they belong. Docked: no screenshots or recorded demo; "≥0.1 GEN" eligibility overclaim carried into the Portal text; test line omits frontend/docs suites; defects below would be visible to a technical reviewer. |

## Round-8 defect verification
| # | Round-8 defect | Verdict |
|---|---|---|
| 1 | Mutual consent + appeal fetch-failure re-extinguishes the appeal | **Fixed in code and tested** — appeal fetch-failure branch clears both `settle_consent_*` flags (verdict.py appeal, ~line 735) before extending the deadline; `test_consent_does_not_extinguish_appeal_after_fetch_failure` consents both parties, fetch-fails the appeal, and asserts settle reverts. Residual: consent remains irrevocable by any other route and that is undocumented; an *undecided* appeal tx cannot clear consent on-chain (inherent — consent is a waiver until an accepted appeal revokes it). |
| 2 | Eligibility and raw-count claims false for repeat pairs | **Half-fixed** — README precedent section, STATUS, frontend card 4 and the frontend raw-count note now state the rules correctly (positive discounted weight; raw gate is discounted weight ≥0.2); SUBMISSION precedent-binding nuance fixed. Still false: README intro (lines 15–17), SUBMISSION (lines 11–13) and frontend hero (lines 30–31) say every final ruling "(≥0.1 GEN at risk)" becomes precedent / must be followed or distinguished; frontend create form label "≥0.1 to become precedent" likewise; contract docstring repeats it. |
| 3 | Doc-consistency pin weak and unwired | **Mostly fixed** — `tests/docs.test.mjs` now asserts address, deploy tx, every final verdict+score, **all** intermediates, cited ids and weights in README/STATUS (scores in SUBMISSION), and is wired into both `npm test` (package.json) and CI (.github/workflows/tests.yml); I ran it green. Residual: assertions are unanchored substrings — deleting one of four "ACCEPTED 100" lines, or a citation that appears elsewhere, still passes; no frontend CONFIG check; `scripts/update_docs.py` still hardcodes six cases, 0.5 GEN, 3600s and "stats after case 5"; STATUS/SUBMISSION/README test summaries still omit the frontend/docs suites. |
| 4 | SDK locks escrow then throws; judge/appeal success ambiguous | **Mostly fixed** — constructor throws on provider-without-address-and-key (sdk/verdict.mjs:25); judge() returns `fetchFailed: true` on the bounce; appeal() returns `fetchFailed` when restored to JUDGED. Residual: `fetchFailed` absent from verdict.d.ts `TxResult`; appeal fetch-cap finalize (FINAL, original stands) reports `fetchFailed: false`; judge() called *after* a bounce still returns `alreadyJudged: true`; pre-clean hire() validation and sdk/README omitting consentSettle remain. |
| 5 | MetaMask UI, chain-add, rejection, CDN import unproven | **Not fixed** — same jsdom + mock-provider proof (on a throwaway, good hygiene, not more MetaMask coverage). Mock still succeeds chain-switch unconditionally, rejection paths never run, esm.sh imports rewritten to local genlayer-js. Builder-side debt, caps the score (defect 3). |
| 6 | Citation audit trail breaks on unhappy paths | **Not fixed** — appeal fetch-failure/cap and judge fetch-cap still leave `prompt_precedent_ids` stale; non-overturning appeal overwrites prompt ids with the appeal prompt while restoring original cited ids/note (live case 2: prompt [1], final cited []); fetched_page_hash leader-attestation undocumented. |
| 7 | Test gaps | **Partially fixed** — consent+appeal regression test added (35 total); docs suite wired in. Still missing: validator disagreement, fetched-page fence assertion, appeal fetch-cap finalize, balance assertions, behavioural frontend tests; live frontend test in no suite, jsdom not declared in package.json. |
| 8 | Sybil precedent/reputation buyable (disclosed) | **Unchanged, disclosed** — fresh pairs reset discounts; worse, the pair key is directional (`client\|freelancer`), so the *same two addresses* swapping roles also reset it. Frontend presents weighted fields as the trust signal; README "portable trust ledger" still oversells raw counts. |
| 9 | Scale ceiling | **Named, not fixed** — `precedents_json` rewritten per finalize; scans load up to 500 full case records. Honestly listed; acceptable for Builder. |
| 10 | Minor list | **Partially fixed** — raw-count text corrected. Still open: frontend amount parser (now confirmed worse: `-0.5` → +0.5), settle/appeal/claim_timeout gating nits, create toast without case id, connect-before-CDN-load raw error, consent irrevocability undocumented, rejecting-recipient transfer untested, sdk-demo `precedents_found` bare count, STATUS stats frozen after case 5, ADDRESS.txt unexplained in files table. (README "undecided appeal (live case 2)" claim is gone.) |

## Remaining defects, ranked
1. **Eligibility/binding overclaim survives in the three most-read
   places.** Precedent eligibility is `amount ≥ 0.1 GEN AND discounted
   weight > 0`; a repeat pair's weight reaches 0 (0.1 GEN pair: 11th
   case; 0.5 GEN pair: 51st), so "turns every final ruling (≥0.1 GEN at
   risk) into weighted on-chain precedent" (frontend/index.html:30),
   "Every eligible final verdict (≥0.1 GEN at risk) becomes … precedent
   that future judgments must follow, or explicitly distinguish"
   (README.md:15–17; SUBMISSION.md:11–13) and the create-form label
   "≥0.1 to become precedent" are false as stated — the correct rule is
   already written in README:114 and frontend card 4, so this is a
   copy-consistency fix, including the contract docstring. For a project
   whose pitch is auditable rules, the hero copy must state the rule as
   it is.
2. **Frontend amount parser can escrow the opposite sign.**
   `frontend/index.html` nc-create handler: `-0.5` parses as
   `BigInt("-0")*10^18 + 0.5*10^18` = **+0.5 GEN** (sign silently
   dropped; the wallet prompt is the only backstop), `1e2` throws
   uncaught outside any try (dead button, no toast), >18 decimals
   silently truncate, empty amount becomes 0 and fails opaquely
   on-chain. Fix: strict regex `^\d+(\.\d{1,18})?$`, reject with a toast
   before signing, and add it to the frontend tests behaviourally.
   Same family: settle enabled before deadline without consent, appeal
   enabled after deadline, claim_timeout enabled in EVIDENCE_SUBMITTED
   before the escape time, create toast gives no new case id and
   re-opens the previously viewed case.
3. **MetaMask UI, chain-add, rejection, and CDN import remain
   unproven.** The jsdom proof is real and hygienic (throwaway +
   cancel), but the mock provider returns success for chain-switch
   unconditionally (4902 add path never runs), account/transaction
   rejection never runs, and the test rewrites the esm.sh CDN imports
   to local genlayer-js — so the exact code a visitor's browser loads
   (remote module, no integrity pinning, on a page that asks for wallet
   signatures) has never executed anywhere. One recorded real-MetaMask
   run (create → accept → submit → judge → consent → settle) with
   screenshots, against a throwaway contract, closes this and doubles
   as the missing demo visual. Builder-side, not owner-only, so it caps
   the score. Minimum fallback: vendor/pin the genlayer-js import and
   say so — that alone would not fully close it.
4. **Citation audit trail breaks on the unhappy paths** (round-8
   defect 6, unchanged). Appeal fetch-failure/cap and judge fetch-cap
   leave `prompt_precedent_ids` stale; a non-overturning appeal
   overwrites prompt ids with the appeal prompt while cited ids/note
   are restored from the original — stored citations may not be in the
   stored prompt list. Persist prompt ids per judgment (or append),
   and document that fetched_page_hash is leader-attested like reasons.
5. **SDK type/edge residue:** `fetchFailed` returned by judge()/appeal()
   is not declared in verdict.d.ts `TxResult`; appeal fetch-cap
   finalize reports `fetchFailed: false` though the appeal died of
   fetch failures; judge() pre-check returns `alreadyJudged: true` for
   OPEN/ACCEPTED_TERMS/NEEDS_REVISION bounces; hire() validates
   title/rubric length pre-clean (contract validates post-clean);
   sdk/README method list omits consentSettle. Small, but an SDK is
   judged on exactly these edges.
6. **Doc pin still substring-based; update_docs hardcodes the
   narrative.** Four "ACCEPTED 100" cases mean one could vanish from
   prose undetected; citations are checked as bare "#id" anywhere;
   frontend CONFIG is unchecked; `scripts/update_docs.py` hardcodes
   six cases, 0.5 GEN, 3600s, receipt status and "stats after case 5",
   so a structurally different rerun can still drift; test summaries in
   README/STATUS/SUBMISSION omit the frontend/docs suites. Anchor
   assertions per case line and generate/assert the hardcoded values.
7. **Test gaps that remain:** no validator-disagreement/undecided
   test, no assertion that a hostile fetched page is fence-cleaned
   inside the prompt, no appeal fetch-cap finalize test, stats asserted
   instead of balances, frontend tests assert substrings, live
   frontend test not in any suite and jsdom not declared in
   package.json (reproducing it needs an undocumented-in-package
   `npm i --no-save jsdom`).
8. **Sybil precedent/reputation remains buyable** (disclosed, hence
   rank 8). Fresh pairs reset pair discounts, and the directional pair
   key means role-swapping the same two addresses resets it too. Keep
   presenting weighted fields as the trust signal; drop the raw-count
   "portable trust ledger" oversell; consider an unordered pair key.
9. **Scale ceiling remains** (acknowledged): `precedents_json`
   rewritten on every finalize; precedent scans load up to 500 full
   case records. Fine for hundreds of cases; named honestly.
10. **Minor:** connect before CDN load finishes fails with a raw error
    and no retry; consent_settle irrevocability undocumented; a winner
    contract that rejects transfers could lock a JUDGED case if
    `emit_transfer` can revert — untested either way, and "escrow
    cannot lock forever" should be qualified until known; `_pay`'s
    `max(0, …)` masks accounting drift; `_bump_reputation` comment says
    raw counts are ">=0.1 GEN" when the gate is discounted weight
    ≥0.2; `precedent_eligible` is set true at create_case on amount
    alone and displayed pre-finalization even for weight-0 repeat
    pairs; sdk-demo `precedents_found` is a bare count; STATUS stats
    frozen after case 5; ADDRESS.txt unexplained in the files table.

## Owner-only steps — quantified, not penalised
- GitHub repo push + Portal Builder sign-in + contribution submission:
  **+0.05** (submission-readiness; the draft is factually correct on
  evidence, modulo defect 1's overclaim).
- Hosting the frontend at a public URL: **+0.03** (demo accessibility;
  does not substitute for the recorded MetaMask run in defect 3).
- Testnet Clarke/Bradbury deployment via the owner's faucet claim: **+0.02**
  (evidence strength beyond studionet).
- npm publish: **+0.0** beyond the above (package is publishable; value
  is in the submission story, already counted).
- **Total owner-only upside: ~+0.10 → ~9.55.** The gate should be
  cleared by builder fixes first; the owner's steps are the last mile, not
  the gap.

## What would raise this to ≥9.5
- State the eligibility/binding rule accurately in the README intro,
  SUBMISSION, frontend hero + create form, and contract docstring
  (defect 1) — copy already exists elsewhere in the project.
- Strict frontend amount validation with a toast on bad input, plus a
  behavioural test for `-0.5` / `1e2` / >18 decimals (defect 2).
- One recorded real-MetaMask frontend run with screenshots against a
  throwaway contract (defect 3) — or, if no browser is genuinely
  available, vendor/pin the genlayer-js import and disclose; that
  alone would not fully close it.
- Owner-only steps would then add ~+0.10 on top.
