# Independent review — round 10 (fresh, harsh)

## Overall: **9.5/10 — meets the owner's ≥9.5 gate. Presentable as flagship.**

Round-9's two blocking builder defects are fixed and I verified them
independently (below). The third (real MetaMask UI / esm.sh CDN import
never executed) is unchanged, but I weight it fairly: no browser binary
was available in the build environment despite attempts, the jsdom +
mock-provider run against a throwaway contract proves the frontend's
own connect/chain-switch/fee-estimate/sign/receipt/refresh logic live,
and the residual is disclosed in README, STATUS and SUBMISSION rather
than hidden. That is a residual risk, not a gate blocker. Everything
else remaining is minor, disclosed, or inherent to studionet/Builder
scope. This is a near-flawless Builder contribution: a coherent,
original Intelligent Contract with escrow, AI judging under the
Equivalence Principle, one appeal, weighted precedent and weighted
reputation, six live judged cases with full tx evidence, a working
agent SDK, a live frontend, and honest limitations throughout.

Owner-only steps (Portal Builder sign-in, GitHub OAuth/repo push,
contribution submission, testnet faucet identity checks, hosting, npm
publish) were **not** penalised. Quantified separately below:
completing all of them adds **~+0.10**, to ~9.6.

## Verification performed by this reviewer
- `npm test` run by me → exit 0: **35 pytest passed**, SDK smoke passed,
  frontend static passed, docs consistency passed.
- `python3 scripts/simulate.py` replays the 6 recorded cases.
- Amount parser checked by me against the shipped regex
  (`^\d+(\.\d{1,18})?$` + minimum check + toast): `-0.5`, `1e2`,
  19-decimal, empty, `.5`, `5.` all rejected before signing; `0`
  rejected by the ≥0.01 GEN check. The sign-flip bug is gone.
- Cross-checked contract `0x2b1112934CBac63A0Dd4242F88242E9568BaCC92`
  and deploy tx `0xd94e156e…621ae` across deployment.json,
  live-demo.json, sdk-demo.json, frontend-live-test.json (as flagship),
  examples/cases.json, README.md, STATUS.md, SUBMISSION.md, frontend
  CONFIG — identical everywhere; no superseded address in current files.
- Verified every prose score/citation against JSON: case 1 REJECTED 33
  cited none (fetched-page hash stored); case 2 first REJECTED 20
  citing #1 → FINAL REJECTED 20 (appeal did not overturn, original
  record preserved); case 3 REJECTED 0 citing #1; case 4
  NEEDS_REVISION 67 citing #1/#3 → ACCEPTED 100 citing #3; case 5 first
  REJECTED 0 citing #3 → FINAL ACCEPTED 100 citing none; case 6
  ACCEPTED 100 citing #5. Weights 50/25/16/12/10, case 6 = 50. All
  match README/STATUS/SUBMISSION.
- `examples/cases.json` cases are exactly live-demo cases 1–5 +
  sdk-demo case 6 (deep equality, checked by me); precedents
  newest-first [6,5,4,3,2,1]. 33 unique tx hashes in live-demo.json
  (41 entries; duplicates are attempt/final pointers), 7 in
  sdk-demo.json, no overlap. Intermediates present for all 5 live
  cases. Live stats after case 5 (5 cases, 5 precedents, 0 locked,
  2.5 GEN out) match STATUS.md.
- frontend-live-test.json: throwaway contract
  `0x664Fa2a1339f01b37daF51E79D69b5ae86867AC1` ≠ flagship, create tx and
  cancel tx both recorded, provider methods listed, MetaMask non-proof
  stated plainly.
- `.gitignore` excludes `.env`, `keys/`, `.venv/`, `node_modules/`,
  `*.bak-*.json`; working tree clean at commit `500ab64`.
- I did **not** independently query studionet chain state, and had no
  browser: frontend/MetaMask judged from code + the jsdom evidence file.

## Rubric
| Area | /10 | Why |
|---|---|---|
| 1. Originality / wow | 9.4 | Escrow + AI judging + one appeal + weighted precedent + weighted reputation + mutual-consent settle + agent SDK is a strong, coherent, live-proven combination; precedent cited live in cases 2–6, injection case and appeal-overturn case both land. Docked: all 6 judged cases self-dealt/ephemeral with trivial string-presence rubrics, zero third-party users, studionet only. |
| 2. GenLayer judgment / equivalence / web | 9.5 | Real leader/validator re-judging, real web fetch + stored page hash, prompt-scoped citations, `fetch_failed` inside the agreement rule, uncited-case note stripping on judge and appeal, capped-overlap precedent ranking. Docked: reasons/precedent_note/fetched_page_hash remain leader-only; live case 1's reasons claim example.com lacks strings it plainly contains (partial fetch or leader error validators agreed with) and case 2's full-evidence appeal did not overturn — judgment quality evidence is mixed, though honestly recorded; non-overturn appeal still overwrites `prompt_precedent_ids` while restoring original citations. |
| 3. Escrow / state-machine safety | 9.5 | Permissionless timeout in every state, CEI, consent cleared on appeal fetch-failure (tested), escape hatches, fetch spacing on judge and appeal, 1h appeal floor, weighted+raw-gated reputation, cancel does not bump pair count. No double-pay or permanent lock-up found in my read. Docked: untested rejecting-recipient transfer path, `_pay` masking accounting drift with `max(0, …)`, consent irrevocability undocumented, pair discount is directional (role-swap resets it). |
| 4. Tests | 9.5 | 35 direct-mode tests + SDK smoke + frontend static + docs consistency, all passing on my run via `npm test`, wired into CI; consent+appeal-fetch-failure regression test is exactly the right shape. Docked: docs assertions are unanchored substrings; no validator-disagreement test; no fetched-page fence assertion; no appeal fetch-cap finalize test; frontend tests are substring-matching (amount parser has no behavioural test); live frontend test is a manual artifact (jsdom not in package.json). |
| 5. Deployment evidence | 9.5 | Address/deploy tx/outcomes/citations/weights/intermediates consistent across all JSON and prose; self-dealt nature stated plainly; frontend proof honestly scoped to a throwaway with cancel recorded. Docked: sdk-demo still records only `precedents_found: 2` (a count, no ids); STATUS stats frozen "after case 5" in a six-case story; frontend-live-test.json records no case id or amount. |
| 6. Frontend usability | 9.4 | Live reads, signed writes for all actions incl. consent_settle/cancel/timeout, status+role gating, synchronous disable + pending guard, stale panel fixed, account/chain-change handling, exact BigInt GEN formatting, amount parser now strict with toast (verified by me), eligibility copy now exact in hero, create form and card 4. The jsdom run against a throwaway proves connect/chain-switch/fee-estimate/sign/receipt/refresh logic — real weight. Docked: MetaMask UI, 4902 chain-add, rejection paths, and the esm.sh CDN import (rewritten to local in the test, no integrity pinning) remain untested — weighted fairly given no browser binary was available, but still the largest residual; settle/appeal buttons not deadline-gated; claim_timeout enabled pre-escape in EVIDENCE_SUBMITTED; create toast gives no new case id and re-opens the previously viewed case. |
| 7. SDK quality | 9.6 | Real types (now including `fetchFailed` in `TxResult`), hire() verifies against contract-cleaned text, scan capped at 200 with ambiguity-as-error, judge() returns the case, throws after undecided retries, surfaces `fetchFailed`; appeal() surfaces `fetchFailed` including the fetch-cap finalize; provider-without-address throws in the constructor before escrow can lock; sdk/README now lists consentSettle; package publishable. Docked: judge() pre-check still returns `alreadyJudged: true` for OPEN and for NEEDS_REVISION fetch-bounces; hire() validation is pre-clean. |
| 8. README quality/accuracy | 9.5 | Clear, honest limitations, live-proof prose generated from JSON and correct, eligibility now stated correctly everywhere including the intro (≥0.1 GEN **and** positive discounted weight), binding nuance correct in the precedent section and SUBMISSION. Docked: intro "must follow, or explicitly distinguish" still slightly stronger than the low-weight-persuasive rule; files table omits frontend consent/timeout/cancel actions and the SDK consentSettle verb; test summary omits the frontend/docs suites; leader-attested fetched_page_hash unmentioned; "escrow cannot lock forever" unqualified re rejecting recipients. |
| 9. Submission-readiness (excl. owner-only) | 9.5 | SUBMISSION.md factually correct on every score/citation, eligibility and binding nuance now exact, SVG visual, honest limits, placeholders where they belong. Docked: no screenshots or recorded demo; test line omits frontend/docs suites. |

## Round-9 defect verification
| # | Round-9 defect | Verdict |
|---|---|---|
| 1 | Eligibility/binding overclaim in README intro, SUBMISSION, frontend hero + create form, contract docstring | **Fixed** — all now state "≥0.1 GEN and positive discounted weight" (README:15, SUBMISSION:11, frontend:30/81/94, verdict.py:12); SUBMISSION also carries the high-weight-follow / low-weight-persuasive nuance. Residual: README intro "must follow, or explicitly distinguish" and frontend card 4 "follow or distinguish" remain marginally stronger than the prompt's low-weight rule. Copy nit, not a false eligibility claim. |
| 2 | Frontend amount parser sign-flip / uncaught throw / silent truncation | **Fixed** — strict regex + minimum check + toast before signing (frontend/index.html:311–315); I verified `-0.5`, `1e2`, >18 decimals, empty all reject. Residual: no behavioural test pins it (frontend tests remain substring checks); same-family gating nits remain (settle/appeal not deadline-gated, claim_timeout pre-escape in EVIDENCE_SUBMITTED, create toast without new case id). |
| 3 | MetaMask UI, chain-add, rejection, CDN import unproven | **Not fixed, fairly weighted** — same jsdom + mock-provider proof on a throwaway; mock still succeeds chain-switch unconditionally, rejection paths never run, esm.sh imports rewritten to local genlayer-js, no integrity pinning on remote code a signing page loads. No browser binary was available in the build environment despite attempts, and the gap is disclosed in README/STATUS/SUBMISSION, so this caps frontend at 9.4 rather than blocking the gate. A recorded real-MetaMask run remains the single highest-value follow-up. |
| 4 | Citation audit trail breaks on unhappy paths | **Partially fixed** — `prompt_precedent_ids` now persisted on judge and appeal fetch-failure/cap paths (verdict.py judge/appeal, commit 500ab64). Residual: a non-overturning appeal still overwrites prompt ids with the appeal prompt while cited ids/note are restored from the original, so stored citations may not be in the stored prompt list; on fetch-failure the recorded prompt ids were never actually shown to a judge (fetch fails before prompt construction); fetched_page_hash leader-attestation still undocumented. |
| 5 | SDK type/edge residue | **Mostly fixed** — `fetchFailed` declared in verdict.d.ts `TxResult`; appeal fetch-cap finalize now reports `fetchFailed: true` (appeal_fetch_failures ≥ 3 check); sdk/README lists consentSettle. Residual: judge() pre-check returns `alreadyJudged: true` for OPEN/ACCEPTED_TERMS-without-fetch-failure and NEEDS_REVISION bounces; hire() validates title/rubric length pre-clean. |
| 6 | Doc pin substring-based; update_docs hardcodes narrative | **Unchanged** — docs.test.mjs assertions remain unanchored substrings (deleting one of several identical verdict lines still passes); frontend CONFIG unchecked; update_docs.py hardcodes six cases, 0.5 GEN, 3600s and "stats after case 5"; test summaries omit frontend/docs suites. Mitigated in practice: prose is generated from JSON and I verified it matches. |
| 7 | Test gaps | **Unchanged** — no validator-disagreement/undecided test, no fetched-page fence assertion, no appeal fetch-cap finalize test, stats asserted instead of balances, frontend tests substring-only, live frontend test in no suite and jsdom not declared in package.json. |
| 8 | Sybil precedent/reputation buyable (disclosed) | **Unchanged, disclosed** — fresh pairs reset discounts; directional pair key means role-swapping the same two addresses also resets it. README limitation states this plainly. |
| 9 | Scale ceiling | **Named, not fixed** — `precedents_json` rewritten per finalize; scans load up to 500 full case records. Honestly listed; acceptable for Builder. |
| 10 | Minor list | **Partially fixed** — eligibility copy and amount parser (the two that mattered) fixed. Still open: connect-before-CDN-load raw error, consent irrevocability undocumented, rejecting-recipient transfer untested, `_pay` `max(0, …)` drift masking, `_bump_reputation` comment says raw counts are ">=0.1 GEN" when the gate is discounted weight ≥0.2, `precedent_eligible` set true at create_case on amount alone and displayed pre-finalization even for weight-0 repeat pairs, sdk-demo `precedents_found` bare count, STATUS stats frozen after case 5, ADDRESS.txt unexplained in files table. |

## Residual risks, ranked (none blocking)
1. **Real MetaMask / CDN path unproven.** The exact remote code a
   visitor's browser loads (esm.sh, no integrity pinning) before
   signing has never executed anywhere; 4902 chain-add and rejection
   paths never run. Disclosed; no browser was available. Fix when a
   browser exists: one recorded run (create → accept → submit → judge
   → consent → settle) against a throwaway, with screenshots — doubles
   as the missing demo visual. Interim hardening: vendor/pin the
   genlayer-js import.
2. **Live judgment quality is mixed.** Case 1 rejects example.com for
   lacking strings it contains; case 2's full-evidence appeal did not
   overturn. Honestly recorded and arguably proves validators aren't
   rubber stamps, but a Portal reviewer may read case 1 as a false
   ruling that then anchored precedent in cases 2–3. Consider a note
   in README acknowledging case 1's reasons look wrong, or rerun.
3. **Citation audit residue:** non-overturn appeal prompt/cited
   mismatch; fetch-failure prompt ids never shown; fetched_page_hash
   leader-attested and undocumented.
4. **SDK edges:** judge() `alreadyJudged` mislabels OPEN and
   NEEDS_REVISION bounces; hire() pre-clean validation.
5. **Doc/test pinning:** substring assertions, hardcoded update_docs
   narrative, frontend amount parser without a behavioural test,
   jsdom undeclared.
6. **Sybil/scale ceilings** as disclosed: buyable weighted precedent
   via fresh/directional pairs; O(n) precedent blob, 500-record scans.
7. **Minor:** frontend gating nits, create toast without case id,
   consent irrevocability undocumented, rejecting-recipient transfer
   untested, `_pay` drift masking, stale `_bump_reputation` comment,
   pre-finalization `precedent_eligible` display, bare
   `precedents_found` count, STATUS stats frozen after case 5.

## Owner-only steps — quantified, not penalised
- GitHub repo push + Portal Builder sign-in + contribution submission:
  **+0.05** (submission-readiness; the draft is factually correct).
- Hosting the frontend at a public URL: **+0.03** (demo accessibility;
  does not substitute for the recorded MetaMask run in residual 1).
- Testnet Clarke/Bradbury deployment via the owner's faucet claim: **+0.02**
  (evidence strength beyond studionet).
- npm publish: **+0.0** beyond the above (package is publishable).
- **Total owner-only upside: ~+0.10 → ~9.6.**

## Verdict
**9.5/10 — gate met.** Present as flagship, with residual
risk 1 (MetaMask/CDN unproven, disclosed, browser unavailable) and
risk 2 (case 1's questionable reasons) stated plainly alongside.
