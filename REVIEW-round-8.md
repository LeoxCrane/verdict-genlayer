# Independent review — round 8 (fresh, harsh)

## Overall: **9.4/10 — below the owner's ≥9.5 gate. Do not present as flagship yet.**

Real progress from round 7 (9.3): the prose evidence now matches the JSON
evidence everywhere I checked, the flagship contract is a clean redeploy
with exactly six settled cases, the frontend write proof ran against a
throwaway contract and cancelled its case, the minimum-window appeal
fetch-retry trap is fixed and end-to-end tested, unconsented cancel no
longer poisons the pair count, and `weighted_cancelled_milli` /
`weighted_timed_out_milli` are now exposed. That closes round-7 defects
1–3 as specified.

It is still not 9.5. 9.5 means near-flawless, and a harsh Portal reviewer
can still find, in minutes: a consent/appeal interaction that re-creates
the appeal-extinguishing trap round 7 flagged, eligibility and raw-count
claims that are false for repeat pairs in README/SUBMISSION/frontend, a
doc-consistency test that checks neither citations nor intermediates and
is wired into neither `npm test` nor CI, an SDK path that locks escrow
and then throws, a frontend amount parser that throws uncaught, and the
still-unproven MetaMask UI / esm.sh CDN import. None of these need the owner;
all are builder-fixable, most in an afternoon. Fix the top five below and
this crosses 9.5 without any owner-only step.

Owner-only steps (Portal Builder sign-in, GitHub OAuth/repo push,
contribution submission, testnet faucet identity checks, hosting, npm
publish) were **not** penalised. Quantified separately below: completing
all of them adds at most **~+0.10**, to ~9.50 — borderline, and not a
substitute for the builder fixes.

## Verification performed by this reviewer
- `.venv/bin/python -m pytest tests/ -q` → **34 passed in 1.75s**, run by me.
- `node sdk/test.mjs` → passed; `node tests/frontend.test.mjs` → passed;
  `node tests/docs.test.mjs` → passed; `npm test` → exit 0 (but see
  defect 3: `npm test` and CI do **not** run the docs suite).
  `python3 scripts/simulate.py` replays the 6 recorded cases. All run by me.
- Cross-checked contract `0x9C79417F8D84E8028F58A26FEB1DEF99C7Ded4a8` and
  deploy tx `0x6029e1dc…83edb` across deployment.json, live-demo.json,
  sdk-demo.json, frontend-live-test.json (as flagship), examples/cases.json,
  README.md, STATUS.md, SUBMISSION.md, frontend CONFIG — identical
  everywhere; the round-7 contract address appears nowhere in current prose.
- Verified every prose score/citation against JSON by hand: case 1
  REJECTED 33; case 2 first REJECTED 33 citing #1 → FINAL ACCEPTED 100;
  case 3 REJECTED 0 citing none; case 4 NEEDS_REVISION 67 citing #1 →
  ACCEPTED 100; case 5 first REJECTED 10 citing #3/#1 → FINAL ACCEPTED 100
  citing none; case 6 ACCEPTED 100 citing #5. Weights 50/25/16/12/10,
  case 6 = 50. All match README/STATUS/SUBMISSION.
- `examples/cases.json` cases are exactly live-demo cases 1–5 + sdk-demo
  case 6 (deep equality, checked by me); precedents list all 6,
  newest-first [6,5,4,3,2,1]. 33 unique tx hashes in live-demo.json
  (41 entries; duplicates are attempt/final pointers), 7 in sdk-demo.json,
  no overlap. Intermediates present for all 5 live cases. Live stats after
  case 5 (5 cases, 5 precedents, 0 locked, 2.5 GEN out) match STATUS.md.
- frontend-live-test.json: throwaway contract
  `0x33f151F1500D0573e8355F10525e68608f65CD3c` ≠ flagship, create tx and
  cancel tx both recorded, provider methods listed, MetaMask non-proof
  stated plainly. `tests/frontend_live.mjs` deploys the throwaway, rewrites
  CONFIG to it, and cancels case 1 with the retained key.
- `.gitignore` excludes `.env`, `keys/`, `.venv/`, `node_modules/`,
  `*.bak-*.json`; `git status` clean; no secret files tracked. (Backup
  `*.bak-*.json` files exist locally but are ignored/untracked.)
- I did **not** independently query studionet chain state, and had no
  browser: frontend/MetaMask judged from code + the jsdom evidence file.

## Rubric
| Area | /10 | Why |
|---|---|---|
| 1. Originality / wow | 9.2 | Escrow + AI judging + one appeal + weighted precedent + weighted reputation + mutual-consent settle + agent SDK is a strong, coherent, live-proven combination, and the court now shows exactly the six-case story told about it. Docked: all 6 judged cases self-dealt with trivial string-presence rubrics, zero third-party users, studionet only. |
| 2. GenLayer judgment / equivalence / web | 9.5 | Real leader/validator re-judging, real web fetch + stored page hash, prompt-scoped citations, `fetch_failed` inside the agreement rule, uncited-case note stripping on judge **and** appeal, capped-overlap precedent ranking, prompt ids now persisted on the appeal path, precedent cited live in cases 2/4/5/6. Docked: reasons/precedent_note/fetched_page_hash remain leader-only (hash still undocumented); prompt-id audit breaks on fetch-failure and non-overturn paths (defect 6). |
| 3. Escrow / state-machine safety | 9.4 | Permissionless timeout in every state, CEI, consent, escape hatches, fetch spacing on judge and appeal, 1h appeal floor, minimum-window retry fixed, weighted+raw-gated reputation, cancel no longer bumps pair count. Docked for defect 1 (consent + appeal fetch-failure re-extinguishes the retry), the untested rejecting-recipient transfer path, and `_pay` masking accounting drift with `max(0, …)`. No double-pay or permanent lock-up found apart from the rejecting-recipient unknown. |
| 4. Tests | 9.4 | 34 direct-mode tests + SDK smoke + frontend static + docs consistency, all passing on my run; new minimum-window appeal-retry test is exactly the right shape. Docked: docs suite not in `npm test`/CI and asserts almost nothing (defect 3); no validator-disagreement test; no fetched-page fence assertion; no appeal fetch-cap finalize test; stats asserted instead of balances; frontend tests are substring-matching; live frontend test is a manual artifact (jsdom is not even in package.json). |
| 5. Deployment evidence | 9.4 | Address/deploy tx/outcomes/citations/weights/intermediates consistent across all JSON and prose; self-dealt nature stated plainly; frontend proof honestly scoped to a throwaway with cancel recorded. Docked: sdk-demo still records only `precedents_found: 2` (a count, no ids); STATUS stats are frozen "after case 5" in a six-case story; README's "undecided appeal tx (live case 2)" claim is not evidenced anywhere in the JSON (single appeal attempt recorded); frontend-live-test.json records no case id or amount. |
| 6. Frontend usability | 9.2 | Live reads, signed writes for all actions incl. consent_settle/cancel/timeout, status+role+deadline gating, synchronous disable + pending guard, stale panel fixed, account/chain-change handling, exact BigInt GEN formatting. The jsdom run against a throwaway proves connect/chain-switch/fee-estimate/sign/receipt/refresh logic — real weight. Docked: MetaMask UI, 4902 chain-add, rejection paths, and the esm.sh CDN import (rewritten to local in the test) remain untested; amount parser still throws uncaught on `1e2`, silently truncates >18 decimals, accepts negatives into a confusing wallet error; settle/appeal buttons not deadline/appeal-used gated; claim_timeout enabled pre-escape in EVIDENCE_SUBMITTED; create toast gives no new case id and re-opens the previously viewed case; raw-count explanation is false for repeat pairs (defect 2). |
| 7. SDK quality | 9.4 | Real types (cleanText now declared), hire() verifies against contract-cleaned text, scan capped at 200 with ambiguity-as-error, judge() returns the case and throws after undecided retries, package publishable. Docked: provider-without-address construction still makes hire() throw only **after** escrow is locked (defect 4); hire() validation is pre-clean; judge() reports `alreadyJudged: true` when a fetch failure bounced the case back to ACCEPTED_TERMS/NEEDS_REVISION; appeal() returns success on a fetch-failed appeal that restored the original; sdk/README method list still omits consentSettle. |
| 8. README quality/accuracy | 9.3 | Clear, honest limitations, live-proof prose now generated from JSON and correct. Docked: intro still says future judgments "must follow, or explicitly distinguish" precedent while its own later section makes low-weight persuasive-only; "eligible ≥0.1 GEN" ignores weight-0 repeat pairs; files table omits frontend consent/timeout/cancel actions and the SDK consentSettle verb; test summary omits the frontend/docs suites; leader-attested fetched_page_hash unmentioned. |
| 9. Submission-readiness (excl. owner-only) | 9.4 | SUBMISSION.md is now factually correct on every score/citation — the round-7 disqualifier is gone. SVG visual, honest limits, placeholders where they belong. Docked: no screenshots or recorded demo; "must follow or distinguish" / "≥0.1 GEN" overclaims carried into the Portal text; test line omits frontend/docs suites; defects below would be visible to a technical reviewer. |

## Round-7 defect verification
| # | Round-7 defect | Verdict |
|---|---|---|
| 1 | Prose evidence contradicts JSON (incl. SUBMISSION.md) | **Fixed for current prose** — clean redeploy, `scripts/update_docs.py` regenerates README/STATUS/SUBMISSION blocks from JSON, every score/citation verified by me. Residual: the pinning test is weak and unwired (defect 3); update_docs hardcodes six cases, 0.5 GEN, 3600s, and "stats after case 5", so a structurally different rerun can still drift. |
| 2 | Frontend live test polluted flagship (case 7, stranded escrow) | **Fixed** — flagship redeployed clean (six settled cases, 0 locked in the recorded stats), frontend proof re-run against a throwaway contract with the ephemeral key retained and the case cancelled; both txs recorded. Residual: evidence JSON omits case id/amount; script hardcodes cancelling case 1. |
| 3 | Appeal fetch-retry impossible at minimum window | **Fixed in code and tested** — extension is now `now + 3600 + min(window, 86400)` (verdict.py appeal fetch-failure branch), with `test_min_window_appeal_fetch_retry_possible` retrying end-to-end at the 3600s floor. Residual: consent interaction re-opens the trap (defect 1). |
| 4 | MetaMask UI / chain-add / CDN import unproven | **Not fixed** — same jsdom + mock-provider proof (now on a throwaway, which is better hygiene, not more MetaMask coverage). Mock still succeeds chain-switch unconditionally, rejection paths never run, esm.sh imports rewritten to local genlayer-js. Builder-side debt, caps the score (defect 5). |
| 5 | Reputation/pair-count warts | **Mostly fixed** — cancel reads pair count without bumping it (verdict.py:819); `weighted_cancelled_milli`/`weighted_timed_out_milli` exposed by `get_reputation` (verdict.py:958-959) and present in live/sdk JSON. Residual: raw-gating and eligibility rules still misstated in prose/frontend (defect 2). |
| 6 | Sybil precedent/reputation buyable (disclosed) | **Unchanged, disclosed** — fresh pairs reset discounts; weight 50 per recycled 0.5 GEN, weighted reputation 1.0 per fresh pair. Frontend now presents weighted fields as the trust signal; README "portable trust ledger" still oversells raw counts. |
| 7 | Leader-attested reasoning enters precedent | **Partially fixed** — appeal path now persists `prompt_precedent_ids` and strips uncited-case notes, matching judge(). Reasons/note/hash remain leader-only; hash attestation still undocumented; prompt-id audit still breaks on fetch-failure/non-overturn paths (defect 6). |
| 8 | Test gaps | **Partially fixed** — minimum-window retry test added; docs suite added. Still missing: validator disagreement, fetched-page fence assertion, appeal fetch-cap finalize, balance assertions, behavioural frontend tests; docs suite not wired into `npm test`/CI. |
| 9 | Scale ceiling | **Named, not fixed** — `precedents_json` rewritten per finalize; scans load up to 500 full case records. Honestly listed; acceptable for Builder. |
| 10 | Minor list | **Partially fixed** — `cleanText` added to verdict.d.ts. Still open: frontend amount parser, settle/appeal/claim_timeout gating nits, create toast without case id, connect-before-CDN-load raw error, SDK pre-clean validation and provider-without-address late failure, sdk/README omits consentSettle, consent irrevocability undocumented, rejecting-recipient transfer untested, ADDRESS.txt unexplained. |

## Remaining defects, ranked
1. **Mutual consent + appeal fetch-failure re-extinguishes the appeal.**
   `consent_settle` flags are never cleared, and `appeal()` does not check
   or clear them. Sequence: both parties consent → loser appeals anyway
   (allowed) → appeal evidence fetch fails → appeal restored to JUDGED with
   an extended deadline, but `settle()` (callable by anyone) sees
   `both_consented` and finalizes immediately, inside the spacing window.
   The round-7 trap returns through the consent door. Semantics are
   incoherent either way: consent should bar the consenter's appeal, or
   appealing should clear both consents. Fix one, test the sequence.
   (verdict.py `appeal`/`consent_settle`/`settle`, ~645–803.)
2. **Eligibility and raw-count claims are false for repeat pairs.**
   Precedent eligibility is `amount ≥ 0.1 GEN AND weight > 0`; a repeat
   pair's weight reaches 0, so "every final ruling (≥0.1 GEN at risk)
   becomes precedent" (README:15,114; SUBMISSION.md:11; frontend hero and
   create form) is false. Raw counts gate on weight ≥ 0.2, so the
   frontend's "Raw counts only include cases with >=0.1 GEN at risk"
   (frontend/index.html:308) is false for a second 0.1 GEN case (weight
   0.1, raw not counted). For a project whose pitch is auditable rules,
   state the rules as they are, everywhere, including the Portal text.
   Same family: intro/SUBMISSION "must follow or distinguish" vs the
   contract's low-weight persuasive-only instruction.
3. **The doc-consistency pin is weak and unwired.** `tests/docs.test.mjs`
   asserts only that each final `VERDICT score` string appears somewhere
   in each doc (four cases share "ACCEPTED 100", so three could vanish
   undetected), plus case-5's intermediate. It checks no citations, no
   case-2/4 intermediates, no weights, no frontend CONFIG. And neither
   `npm test` (package.json:8) nor CI (.github/workflows/tests.yml) runs
   it — the exact drift round 7 caught can return silently. Fix: assert
   per-case score+citation strings, wire into both suites. Also
   `scripts/update_docs.py` hardcodes the six-case narrative, 0.5 GEN,
   3600s, receipt status, and "stats after case 5" — generate or assert
   those too. STATUS/SUBMISSION test summaries still omit the
   frontend/docs suites.
4. **SDK can lock escrow and then throw; judge/appeal success is
   ambiguous.** `new VerdictClient({contractAddress, provider})` without
   `address` leaves `signerAddress` undefined (sdk/verdict.mjs:25); hire()
   sends create_case, escrow locks, then the verification scan compares
   against `String(undefined)` and throws "created case not found".
   Require address-with-provider (or resolve it) in the constructor.
   Separately, judge() returns `alreadyJudged: true` for any
   non-EVIDENCE_SUBMITTED status — including the ACCEPTED_TERMS/
   NEEDS_REVISION bounce after a fetch failure — and appeal() returns a
   plain success when the appeal fetch failed and the original verdict
   was restored. Surface fetch-failed/bounced outcomes distinctly.
   Pre-clean hire() validation edges and sdk/README omitting consentSettle
   remain from round 7.
5. **MetaMask UI, chain-add, rejection, and CDN import remain unproven.**
   The jsdom proof is real and now hygienic (throwaway + cancel), but the
   mock provider returns success for chain-switch unconditionally (4902
   add path never runs), account/transaction rejection never runs, and
   the test rewrites the esm.sh CDN imports to local genlayer-js — so the
   exact code a visitor's browser loads (remote module, no integrity
   pinning, on a page that asks for wallet signatures) has never executed
   anywhere. One recorded real-MetaMask run (create → accept → submit →
   judge → consent → settle) with screenshots, against a throwaway
   contract, closes this and doubles as the missing demo visual.
   Builder-side, not owner-only, so it caps the score.
6. **Citation audit trail breaks on the unhappy paths.** On appeal
   fetch-failure (and fetch-cap finalize), `prompt_precedent_ids` is not
   updated, so the appeal prompt is not auditable from chain state. On a
   non-overturning appeal, prompt ids **are** overwritten with the appeal
   prompt while cited ids/note are restored from the original judgment —
   stored citations may not be in the stored prompt list. Judge fetch-cap
   finalize likewise leaves prompt ids stale. Persist prompt ids per
   judgment (or append), and document that fetched_page_hash is
   leader-attested like reasons.
7. **Test gaps that remain:** no validator-disagreement/undecided test,
   no assertion that a hostile fetched page is fence-cleaned inside the
   prompt, no appeal fetch-cap finalize test, no consent+appeal test
   (defect 1), stats asserted instead of balances, frontend tests assert
   substrings, live frontend test not in any suite and jsdom not declared
   in package.json (reproducing it needs an undocumented-in-package
   `npm i --no-save jsdom`).
8. **Sybil precedent/reputation remains buyable** (disclosed, hence rank
   8). Fresh address pairs reset pair discounts. Keep presenting weighted
   fields as the trust signal; drop the raw-count "portable trust ledger"
   oversell.
9. **Scale ceiling remains** (acknowledged): `precedents_json` rewritten
   on every finalize; precedent scans load up to 500 full case records.
   Fine for hundreds of cases; named honestly.
10. **Minor:** frontend amount parser uncaught-throws on `1e2`, silently
    truncates >18 decimals, accepts negatives; settle enabled before
    deadline without consent and appeal enabled after deadline/used
    (clicks revert on-chain, UI misleads); claim_timeout enabled in
    EVIDENCE_SUBMITTED before the escape time; create-case toast gives no
    new case id and re-opens the previously viewed case; connect before
    CDN load finishes fails with a raw error and no retry; consent_settle
    irrevocability undocumented; a winner contract that rejects transfers
    could lock a JUDGED case if `emit_transfer` can revert — untested
    either way, and "escrow cannot lock forever" should be qualified
    until known; sdk-demo `precedents_found` is a bare count; STATUS
    stats frozen after case 5; README "undecided appeal (live case 2)"
    unevidenced in JSON; ADDRESS.txt unexplained in the files table.

## Owner-only steps — quantified, not penalised
- GitHub repo push + Portal Builder sign-in + contribution submission:
  **+0.05** (submission-readiness; the draft is now factually correct,
  modulo defect 2's overclaims).
- Hosting the frontend at a public URL: **+0.03** (demo accessibility;
  does not substitute for the recorded MetaMask run in defect 5).
- Testnet Clarke/Bradbury deployment via the owner's faucet claim: **+0.02**
  (evidence strength beyond studionet).
- npm publish: **+0.0** beyond the above (package is publishable; value
  is in the submission story, already counted).
- **Total owner-only upside: ~+0.10 → ~9.50.** Borderline at best. The
  gate should be cleared by builder fixes, not by the owner's steps.

## What would raise this to ≥9.5
- Fix defect 1 (consent/appeal semantics) with a regression test for the
  consent → appeal → fetch-fail → settle sequence.
- State eligibility/raw-gating/precedent-binding rules accurately in
  README, STATUS, SUBMISSION, and the frontend (defect 2).
- Strengthen `tests/docs.test.mjs` to per-case score+citation assertions
  and wire it into `npm test` and CI (defect 3).
- SDK constructor guard for provider-without-address; distinct
  fetch-failed outcomes from judge()/appeal() (defect 4).
- One recorded real-MetaMask frontend run with screenshots against a
  throwaway contract (defect 5) — or, if no browser is genuinely
  available, pin/vendor the genlayer-js import and say so; that alone
  would not fully close it.
- Owner-only steps would then add ~+0.10 on top — the last mile, not
  the gap.
