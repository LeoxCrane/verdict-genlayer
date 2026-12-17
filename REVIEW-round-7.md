# Independent review - round 7 (fresh, harsh)

## Overall: **9.3/10 - below the owner's ≥9.5 gate. Do not present as flagship yet.**

Genuine progress from round 6 (9.2): appeal fetch-spacing, timeout/cancel
reputation weighting, raw-count gating, SDK clean-text hire verification,
frontend stale-panel/synchronous-disable/role gating, `fetch_failed` in the
equivalence rule, prompt-id persistence, capped precedent ranking,
package `version`, `npm test` including the frontend suite, and a real
frontend write executed live (jsdom + mock injected provider) are all real.
But 9.5 means near-flawless, and this reviewer found concrete defects a
harsh Portal reviewer would catch in minutes: the prose evidence claims
contradict the JSON evidence in three places (including in SUBMISSION.md
itself), the frontend live test polluted the flagship contract with a 7th
open case whose 0.5 GEN escrow is locked to a discarded ephemeral key, and
the new appeal fetch-spacing combines with the deadline extension to make
appeal retry practically impossible at the minimum appeal window - the
exact configuration all six live cases used.

Owner-only steps (Portal Builder sign-in, GitHub OAuth/repo push,
contribution submission, testnet faucet identity checks, hosting, npm
publish) were **not** penalised. Quantified separately below: completing
all of them adds at most **~+0.15**, to ~9.45 - still below the gate.
The blockers are builder-fixable defects, not the owner's steps.

## Verification performed by this reviewer
- `.venv/bin/python -m pytest tests/ -q` → **33 passed in 1.76s**, run by me.
- `node sdk/test.mjs` → passed; `node tests/frontend.test.mjs` → passed;
  `npm test` (all three suites) → exit 0; `python3 scripts/simulate.py`
  replays the 6 recorded cases. All run by me.
- Cross-checked contract `0xe61d9310B1877407cdF1bb1B0Fa6999D0215986F` and
  deploy tx `0x3356aea0…f47a1` across deployment.json, live-demo.json,
  sdk-demo.json, frontend-live-test.json, examples/cases.json, README.md,
  STATUS.md, SUBMISSION.md, frontend CONFIG - identical everywhere; no
  stale address anywhere. deployment.json now has
  `receipt_status_name: "ACCEPTED"`.
- `examples/cases.json` cases are exactly live-demo cases 1-5 + sdk-demo
  case 6 (deep equality, checked by me); precedents now list all 6,
  newest-first [6,5,4,3,2,1]. 33 unique tx hashes in live-demo.json
  (41 entries; duplicates are attempt/final pointers), 7 in sdk-demo.json,
  no overlap. Intermediates present for all 5 live cases; weights
  50/25/16/12/10, case 6 = 50; weighted_rejected 1833 milli = 1 + ½ + ⅓.
- The JSON evidence is internally consistent. The **prose about it is
  not** - see defect 1. Every score/citation below was read from the JSON.
- `.gitignore` excludes `.env`, `keys/`, `.venv/`, `node_modules/`,
  `*.bak-*.json`; working tree clean; no secret files tracked.
- Frontend/MetaMask: code-inspected plus the jsdom evidence file; no
  browser available to this reviewer either.

## Rubric
| Area | /10 | Why |
|---|---|---|
| 1. Originality / wow | 9.1 | Escrow + AI judging + appeal + weighted precedent + weighted reputation + mutual-consent settle + agent SDK remains a strong, coherent, live-proven combination. Docked: all 6 judged cases self-dealt with trivial string-presence rubrics, zero third-party users, studionet only, and the live court now also shows an abandoned frontend-test case (defect 2). |
| 2. GenLayer judgment / equivalence / web | 9.5 | Real leader/validator re-judging, real web fetch + stored page hash, prompt-scoped citations now persisted (`prompt_precedent_ids` on case records), `fetch_failed` inside the agreement rule, uncited-case note stripping, capped-overlap precedent ranking, precedent cited live in cases 3/4/6. Docked: reasons/precedent_note/fetched_page_hash remain leader-only (now honestly documented for reasons); appeal path does not refresh `prompt_precedent_ids`. |
| 3. Escrow / state-machine safety | 9.4 | Permissionless timeout in every state, CEI, consent, escape hatches, fetch spacing on judge **and** appeal, 1h appeal floor, weighted+raw-gated reputation on timeout/cancel. Docked for defect 3 (appeal retry trap at minimum window), cancel pair-count poisoning without freelancer consent, and the untested rejecting-recipient transfer path. No double-pay or permanent lock-up state found in the state machine itself. |
| 4. Tests | 9.3 | 33 direct-mode tests + SDK smoke + frontend static tests, all passing on my run; CI and `npm test` both run all three. New tests pin appeal spacing and cheap-timeout weighted reputation. Docked: appeal-spacing test uses an 86400s window and misses the minimum-window trap (defect 3); no validator-disagreement test; no fetched-page fence assertion; stats asserted instead of balances; frontend tests are substring-matching, and the live frontend test is not in CI/`npm test` (it needs jsdom + network, but then it is a manual artifact, not a regression gate). |
| 5. Deployment evidence | 9.3 | Address/deploy tx/outcomes/weights/intermediates consistent across all JSON artifacts; self-dealt nature stated plainly; frontend-live-test.json honestly scoped. Docked: prose contradicts JSON on case 2/3/5 scores and citations (defect 1), and the live contract no longer matches the "six live cases" story because of the frontend-test case 7 (defect 2). sdk-demo still records only a precedent count. |
| 6. Frontend usability | 9.2 | Live reads, signed writes for all actions incl. consent_settle, status+role+deadline gating, synchronous disable + pending guard, stale panel fixed via re-`showCase`, account/chain-change handling, exact BigInt GEN formatting, weighted-reputation explanation. The jsdom run proves connect/chain-switch/fee-estimate/sign/receipt/refresh logic against live studionet - real weight. Docked: MetaMask UI itself, the 4902 chain-add path, account rejection, and the esm.sh CDN import (the jsdom test rewrites it to local genlayer-js) remain untested; amount parser still throws uncaught on `1e2` and silently truncates >18 decimals / extra dots; settle/appeal buttons not deadline/appeal-used gated; claim_timeout enabled pre-escape in EVIDENCE_SUBMITTED; create toast gives no new case id. |
| 7. SDK quality | 9.4 | Real types, hire() verifies against the contract-cleaned text (regression-tested with a fence-word rubric), scan capped at 200 with ambiguity-as-error, complete-ish validation, judge() returns the case and throws after undecided retries, package.json has `version: 0.1.0` + exports/types/files. Docked: hire() validation is pre-clean (a title/rubric that cleans below minimum passes SDK then reverts on-chain; a >120-char title that cleans to ≤120 is falsely rejected); provider-without-address construction makes hire() throw only after escrow is locked; judge() reports `alreadyJudged: true` when a fetch failure bounced the case back to ACCEPTED_TERMS/NEEDS_REVISION; `cleanText` exported but absent from verdict.d.ts; sdk/README method list omits consentSettle. |
| 8. README quality/accuracy | 9.1 | Clear, honest limitations, accurate mechanics, harmonic discount and leader-attested reasons now correct. Docked: live-proof citations for cases 3 and 5 are wrong against its own evidence files (defect 1); intro still says future judgments "must follow, or explicitly distinguish" precedent while its own later section makes low-weight persuasive-only; "eligible ≥0.1 GEN" ignores weight-0 repeat pairs; files table omits frontend consent/timeout/cancel actions. |
| 9. Submission-readiness (excl. owner-only) | 9.3 | SUBMISSION.md complete and honest in structure, SVG visual, limits/placeholders where they belong. Docked: SUBMISSION.md's case-2 line is factually wrong (defect 1) - the single worst place for an evidence error; no screenshots or recorded demo; defects below would be visible to a technical reviewer. |

## Round-6 defect verification
| # | Round-6 defect | Verdict |
|---|---|---|
| 1 | Appeal fetch-failures unspaced | **Fixed in code, with a new trap** - spacing check in `appeal()` (verdict.py:648-650), tested. But spacing + extension arithmetic makes retry near-impossible at the 3600s minimum window (defect 3). |
| 2 | Weighted reputation farmable via timeouts | **Fixed** - `claim_timeout`/`cancel_case` use `_rep_weight_and_bump_pair` (escrow-scaled, pair-discounted); cheap-timeout test asserts 20 milli, not 1000. Residual: `weighted_cancelled`/`weighted_timed_out` are stored but never exposed by `get_reputation`; cancel bumps the pair count without freelancer consent (defect 5). |
| 3 | SDK hire() false-failure on cleaner-mangled rubrics | **Fixed** - `cleanText` port of `_clean`, hire compares cleaned title/rubric, regression test with "untrusted … <<<" rubric passes; scan capped at 200; validation completed for zero/self freelancer, windows, lengths. Residual pre-clean validation edges (rubric 7). |
| 4 | Frontend stale detail panel, double-click window, ungated buttons | **Fixed as specified** - write() re-runs `showCase(currentCaseId)`, disables synchronously with a `writePending` guard, appeal gated to loser, timeout gated to post-deadline, consent/judge gated to parties. Residual gating nits in rubric 6. |
| 5 | Sybil precedent/reputation; raw counts soft; keyword-stuffed prompt slots | **Mitigated, honestly stated** - raw counts now gated (weight ≥0.2, i.e. ≥0.1 GEN first-pair), weighted fields explained in the frontend, precedent ranking overlap bonus capped at +20 so light stuffed precedents cannot outrank heavy genuine ones. Fresh pairs still reset everything; disclosed. |
| 6 | Equivalence doesn't cover reasons/note/hash; `fetch_failed` outside agreement; note citing uncited case | **Mostly fixed** - `fetch_failed` is in `_judgments_agree` (verdict.py:166-171); notes referencing a case when nothing was cited are stripped in `judge()`; README now states reasons are leader-attested. Reasons/note/hash remain leader-only by design. |
| 7 | MetaMask signing unverified | **Substantially closed, not fully** - real frontend script executed live in jsdom with a mock EIP-1193 provider: connect, chain-switch, fee estimation, `eth_sendTransaction`, receipt, refresh, create_case accepted (frontend-live-test.json). MetaMask's own UI, chain-add (4902), rejection paths, and the CDN import remain unproven (defect 4). But the test polluted the flagship contract (defect 2). |
| 8 | Evidence/doc nits | **Partially fixed, new errors introduced** - examples precedents include #6, deployment receipt name fixed, prompt ids persisted, "geometrically" and the garbled sentence fixed. But README/STATUS/SUBMISSION prose now contradicts the JSON on cases 2/3/5 (defect 1), and STATUS/SUBMISSION test summaries still omit the frontend suite. |
| 9 | Test gaps | **Partially fixed** - appeal-spacing and timeout-weighting tests added; `npm test` now runs the frontend suite. Still missing: validator disagreement, fetched-page fence assertion, appeal fetch-cap finalize, balance assertions, behavioural frontend tests. |
| 10 | Scale ceiling | **Named, not fixed** - honestly listed. Acceptable for Builder; still a ceiling. |
| 11 | Minor: no package version; judge() undecided; amount parser; milli fields; consent irrevocable; rejecting recipient | **Mostly fixed** - version 0.1.0 added; judge() returns case + throws after retries; milli fields explained in frontend. Amount parser still uncaught-throws on `1e2` and truncates silently; consent irrevocability undocumented; rejecting-recipient transfer still untested. |

## Remaining defects, ranked
1. **Prose evidence contradicts the JSON evidence - including in
   SUBMISSION.md.** Verified against live-demo.json by me:
   - README case 3: "REJECTED 0, citing precedents #1 and #2" - actual
     `cited_precedent_ids: [1]`, prompt was [1,2]. #2 was shown, not cited.
   - README case 5: appeal → "FINAL ACCEPTED 100, citing precedents
     #4/#3" - actual final `cited_precedent_ids: []`, note "No materially
     similar precedents on record". The #3/#4 citation was the *first*
     (rejected) judgment, not the appeal.
   - SUBMISSION.md case 2: "weak evidence REJECTED 33 citing precedent
     #1" - actual REJECTED **15**, cited **[]** (prompt [1]). Both the
     score and the citation are wrong, in the document the owner would paste
     into the Portal.
   - STATUS.md case 5: "REJECTED 0" - actual first judgment REJECTED 10.
   These read like carry-overs from the previous deployment's outcomes
   that were not updated after redeploy. For a project whose pitch is
   "every ruling is auditable precedent," misstating its own rulings is
   disqualifying at 9.5. Fix: regenerate every prose score/citation from
   the JSON (script it, so the next redeploy cannot drift), and add a
   doc-consistency check to the test suite.
2. **The frontend live test polluted the flagship contract.** 
   `tests/frontend_live.mjs` creates a real 0.5 GEN case on the flagship
   contract with freelancer `0x0000…dEaD`, client = an ephemeral key that
   is generated in-process and discarded. That is case 7: OPEN, escrow
   locked, freelancer will never accept, client key lost. After the
   delivery deadline anyone can `claim_timeout`, but the refund goes to
   the lost ephemeral address. The live court therefore no longer shows
   "six live cases, 0 locked" - it shows 7 cases and 0.5 GEN locked in
   an abandoned test case, contradicting README/STATUS/SUBMISSION, and
   frontend-live-test.json records neither the case id, amount, nor the
   locked-escrow consequence. Fix: disclose case 7 explicitly everywhere
   the six-case story is told, or redeploy clean and re-run the frontend
   proof against a throwaway contract (or with a retained key so the
   case can be cancelled). Never run write-tests against the flagship
   deployment again.
3. **Appeal fetch-failure retry is practically impossible at the minimum
   appeal window.** Spacing requires retry ≥ failure+3600s
   (verdict.py:648-650); the deadline extension is
   `max(deadline, now + min(appeal_window, 86400))` (verdict.py:730-733).
   At the 3600s minimum - used by all six live cases - a fetch failure
   near the deadline extends it to exactly failure+3600s, so the retry
   must land in the single instant that is both ≥ spacing expiry and
   ≤ deadline. In practice the appeal is extinguished by a brief outage,
   contradicting the README's fetch-failure story. The new spacing test
   uses an 86400s window and cannot see this. Fix: extend by
   spacing + window (e.g. `now + 3600 + min(window, 86400)`), and test
   the minimum-window retry end-to-end. Requires redeploy to matter
   on-chain.
4. **MetaMask UI, chain-add, and CDN import remain unproven.** The jsdom
   proof is real and moves this a long way, but: the mock provider
   returns success for chain-switch unconditionally (4902 add path never
   runs), account/transaction rejection never runs, `personal_sign` /
   typed-data paths are mocked but were never called, and the test
   rewrites the esm.sh CDN imports to local genlayer-js - so the exact
   code a visitor's browser loads (remote module, no integrity pinning,
   on a page that asks for wallet signatures) has never executed
   anywhere. One recorded real-MetaMask run (create → accept → submit →
   judge → consent → settle) with screenshots, against a throwaway
   contract, closes this. Builder-side verification debt, not owner-only,
   so it caps the score; weighted less than round 6 because the logic
   path is now proven.
5. **Reputation/pair-count warts.** `cancel_case` increments the pair
   count (diluting that pair's future precedent weight and reputation)
   although the freelancer never consented to anything - a client can
   poison a pair unilaterally with recycled 0.01 GEN create/cancel
   cycles. `weighted_cancelled` and `weighted_timed_out` are stored but
   `get_reputation` never returns them, so the timeout weighting fix is
   only half-visible (weighted_refunded shows; weighted_timed_out does
   not). Raw-count gating is weight ≥0.2, so the frontend/README claim
   "raw counts only include cases with ≥0.1 GEN" is false for repeat
   pairs (0.1 GEN, second case: weight 0.1, raw not counted). Similarly
   "eligible ≥0.1 GEN" precedent is false once pair discount drives
   weight to 0. Fix: don't bump pair count on unconsented cancel (or
   document why), expose the two weighted fields, state the gating rule
   as it actually is.
6. **Sybil precedent/reputation remains buyable** (disclosed, hence
   defect 6 not 1). Fresh address pairs reset pair discounts: weight 50
   per recycled 0.5 GEN (free on studionet), weighted reputation 1.0 per
   fresh pair. Raw counts are now gated, which helps. A flagship claim
   should keep presenting weighted fields as the trust signal and raw
   counts as audit detail - the frontend now does this; README's
   "portable trust ledger" line still oversells the raw counts.
7. **Leader-attested reasoning enters precedent.** Validators agree on
   label + score±20 + fetch success; reasons, precedent_note, and
   fetched_page_hash are the leader's alone. A leader can attach
   fabricated reasoning to a correct label and it becomes citable
   precedent. Now honestly documented for reasons; fetched_page_hash
   leader-only is not mentioned. Appeal finalize does not refresh
   `prompt_precedent_ids`, so citation prompt-scoping on the appeal path
   is not auditable from chain state. Fix options: document hash
   attestation, persist prompt ids on appeal, or strip note references
   to uncited ids on the appeal path too (judge() does; appeal doesn't).
8. **Test gaps that remain:** no validator-disagreement/undecided test,
   no assertion that a hostile fetched page is fence-cleaned inside the
   prompt, no appeal fetch-cap finalize test, no minimum-window appeal
   retry test (defect 3), stats asserted instead of balances, frontend
   tests assert substrings, live frontend test not wired into any suite.
9. **Scale ceiling remains** (acknowledged): `precedents_json` rewritten
   on every finalize; precedent scans load up to 500 full case records.
   Fine for hundreds of cases; named honestly.
10. **Minor:** frontend amount parser uncaught-throws on `1e2`, silently
    truncates >18 decimals and extra decimal points, accepts negative
    input into a confusing wallet error; settle button enabled before
    deadline without consent and appeal enabled after deadline/used
    (clicks revert on-chain, UI misleads); claim_timeout enabled in
    EVIDENCE_SUBMITTED before the escape time; create-case toast gives
    no new case id and re-opens the previously viewed case; connect
    before CDN load finishes fails with a raw error and no retry; SDK
    hire() pre-clean validation edges and provider-without-address
    late failure (rubric 7); `cleanText` missing from verdict.d.ts;
    sdk/README omits consentSettle; consent_settle irrevocability
    undocumented; a winner contract that rejects transfers could lock
    a JUDGED case if `emit_transfer` can revert - untested either way;
    ADDRESS.txt is unexplained in the files table.

## Owner-only steps - quantified, not penalised
- GitHub repo push + Portal Builder sign-in + contribution submission:
  **+0.1** (submission-readiness; the draft is complete once defect 1
  is corrected).
- Hosting the frontend at a public URL: **+0.03** (demo accessibility;
  does not substitute for the recorded MetaMask run in defect 4).
- Testnet Clarke/Bradbury deployment via the owner's faucet claim: **+0.02**
  (evidence strength beyond studionet; note defects 2-3 argue for a
  clean redeploy anyway, which is builder-side).
- npm publish: **+0.0** beyond the above (package is now publishable;
  value is in the submission story, already counted).
- **Total owner-only upside: ~+0.15 → ~9.45.** Still below 9.5. The gate
  is blocked by defects 1-4, all builder-fixable without the owner.

## What would raise this to ≥9.5
- Fix defect 1 by generating prose outcomes from the JSON evidence and
  pinning them with a doc-consistency test; correct SUBMISSION.md,
  README, STATUS.
- Resolve defect 2: disclose case 7 everywhere or (better) clean
  redeploy + re-run live cases and the frontend proof against a
  throwaway contract with a retained key.
- Fix defect 3 (appeal extension = spacing + window) with a
  minimum-window retry test; ship it in the same redeploy.
- One recorded real-MetaMask frontend run with screenshots (defect 4).
- Expose weighted_cancelled/timed_out, stop unconsented pair poisoning
  or document it, state raw-gating/eligibility rules accurately
  (defect 5); add the missing disagreement/fence tests (defect 8).
- Owner-only steps would then add ~+0.15 on top - the last mile, not
  the gap.
