# Independent review — round 5 (fresh, harsh)

## Overall: **9.0/10 — below the owner's ≥9.5 gate. Do not present as flagship yet.**

Big improvement from round 4 (8.3): almost every round-4 defect is genuinely
fixed in code, tested, and — for the revision loop and appeal overturn — now
proven live. What keeps it under 9.5 is not polish; it is a set of concrete,
demonstrable defects a harsh Portal reviewer (or an attacker) would find:
escrow can still lock if both parties vanish in two states, precedent/reputation
are still cheaply manufacturable with fresh address pairs (README overclaims
otherwise), citations can point at precedents the judge never saw, the
precedent pagination returns oldest-first despite claiming newest-first, the
frontend "More precedents" button skips a page, and the wallet-signing path —
the frontend's central claim — has never been run in a browser.

Owner-only steps (Portal Builder sign-in, GitHub OAuth/repo push, contribution
submission, testnet faucet identity checks, hosting) were **not** penalised.
Completing all of them would add at most **~+0.2** (submission-readiness /
hosted demo), taking this to ~9.2 — still below the gate. They are not the
blocker; the defects below are.

## Verification performed by this reviewer
- `.venv/bin/python -m pytest tests/ -q` → **26 passed in 1.38s** (exit 0), run by me.
- `node sdk/test.mjs` → **sdk smoke test passed**, run by me.
- `python3 scripts/simulate.py` → runs, replays 6 recorded cases.
- Cross-checked contract address `0x772d98CDB572A444c6637E3f269E6C79b490b830`
  and deploy tx `0x0b82ccc2…7284dd` across deployment.json, live-demo.json,
  sdk-demo.json, examples/cases.json, README.md, STATUS.md, SUBMISSION.md,
  frontend CONFIG — identical everywhere.
- `examples/cases.json` cases 1–5 are byte-identical to live-demo.json cases;
  case 6 identical to sdk-demo.json case. 34 unique tx hashes across both demo
  files (duplicates are judge/appeal attempt + final pointers to the same hash).
- `.gitignore` excludes `.env`, `keys/`, `.venv/`, `node_modules/`, `*.bak-*.json`
  (verified with `git check-ignore`); no secret files tracked.
- Frontend and MetaMask signing: code-inspected only (this reviewer cannot
  browser-test a wallet); STATUS.md/README honestly admit the same.

## Rubric
| Area | /10 | Why |
|---|---|---|
| 1. Originality / wow | 8.8 | Escrow + AI judging + appeal + weighted precedent + reputation + agent SDK remains a strong, coherent combination, and now every transition (URL fetch, injection rejection, NEEDS_REVISION loop, appeal overturn, SDK hire) has a live case. Docked: all 6 cases self-dealt, rubrics are trivial string-presence checks, zero third-party users, no hosted demo (hosting itself is owner-only and not penalised; the absence of any external validation is). |
| 2. GenLayer judgment / equivalence / web | 9.0 | Real leader/validator re-judging, real web fetch with stored page hash, precedent cited live, zero-overlap precedents now excluded, band tightened 30→20. Docked: reasons/citations/precedent_note are leader-only and never equivalence-checked, and citations are validated against *all* precedents, not the ones in the prompt (defect 3). |
| 3. Escrow / state-machine safety | 8.9 | CEI, settled guards, consent, escape hatch for unjudged evidence, revision-right preservation, appeal preservation — all real and tested. Docked for defects 1, 2, 4, 5 below. |
| 4. Tests | 8.8 | 26 direct-mode tests + SDK smoke, all passing on my run, covering most dangerous paths incl. the new escape hatches. Docked: no equivalence-disagreement test, no incoherent-judgment revert test, no fetched-page injection assertion, no balance assertions (stats only), no frontend tests, CI runs Python only (SDK test not in CI). |
| 5. Deployment evidence | 9.4 | Address/deploy tx/outcomes/weights consistent across all seven artifacts; per-case tx hashes complete; self-dealt nature now stated plainly. Docked: intermediate scores (case 4 NEEDS_REVISION 67, case 5 initial REJECTED 0) appear in prose but in no evidence file (final records only; the transition itself is corroborated by resubmit/appeal txs and script logic); case 2 prose says "the appeal tx" singular but live-demo.json records two appeal attempts. |
| 6. Frontend usability | 8.4 | Live reads, signed writes for all actions, status-aware buttons, receipt-status handling, esc() escaping, `?contract=` override removed. Docked: "More precedents" skips a page (defect 6), write() re-enables status-disabled buttons, buttons are status-aware but not role-aware, no account/chain-change handling, CDN import with no integrity pinning — and MetaMask signing has never been browser-tested, which matters a lot because signing is the page's core promise; the SDK path being proven does not prove the injected-provider path. |
| 7. SDK quality | 8.7 | Real API, types file, exports map, hire() race largely fixed, fundStudio exact-string + errors propagate, judge() re-checks state, smoke test with mocked transport. Docked: hire() verification still ambiguous for repeat identical hires and scans only 20 cases; write() returns undecided/reverted statuses without throwing; judge() fabricates `status: 5` when the case is not awaiting judgment; types are mostly `any`; package.json is `private: true`, so it still cannot be published/installed by third parties. |
| 8. README quality/accuracy | 9.2 | Clear, honest limitations, accurate live proof, self-dealt disclosure. Docked: "colluding pairs cannot manufacture case law" (line 128) is false as stated and contradicts the limitations section; intro "must follow, or explicitly distinguish" overstates low-weight precedent; the pytest command comment claims it also runs the SDK smoke test (it does not; `npm test` does). |
| 9. Submission-readiness (excl. owner-only) | 9.0 | SUBMISSION.md is complete and honest; evidence, limits, and placeholders are exactly where they should be. Docked: no screenshots/visuals/demo narrative assets (builder-producible, not owner-only), and the defects above would be visible to a technical reviewer. |

## Round-4 defect verification
| # | Round-4 defect | Verdict |
|---|---|---|
| 1 | Escrow locks forever in EVIDENCE_SUBMITTED | **Fixed** — anyone may judge after delivery deadline; anyone may timeout-refund after hard_deadline + appeal window (verdict.py:749-769); tested. (But see new defect 1 for other states.) |
| 2 | Evidence URL unfenced / newline injection | **Fixed** — URL fenced as UNTRUSTED_EVIDENCE_URL, whitespace/control rejected in _validate_evidence; tested. |
| 3 | Delayed judging kills revision right | **Fixed** — NEEDS_REVISION grants full delivery window from verdict, hard_deadline extends; tested with judging ~1 month late. |
| 4 | Sybil precedent/reputation by collusion | **Mitigated, not solved** — repeat-pair weight decays (live 50/25/16/12/10) and self-dealt demo is now disclosed. But rotating fresh addresses resets the discount, and reputation is not discounted at all (new defect 2). |
| 5 | Loose equivalence; zero-overlap precedent in prompt | **Mostly fixed** — band 30→20, zero-overlap excluded, stopwords added. Reasons/citations still leader-only (new defect 3). |
| 6 | Appeal fetch-failure eats window; shared counter | **Fixed** — separate `appeal_fetch_failures`, deadline extended on fetch-failed appeal; tested. |
| 7 | Frontend: `?contract=`, false toast, pagination, append, buttons | **Mostly fixed** — override gone, receipt status honoured, cases load newest-first with correct "older" paging, precedents append, status-aware buttons, pending-disable. Two new/residual bugs: defect 6. |
| 8 | SDK hire() race, fundStudio precision/swallowing, no types/tests/package | **Mostly fixed** — caseId verified from chain, exact string amount, errors propagate, verdict.d.ts, exports, smoke test. Residual: defect 7; package still `private`. |
| 9 | Cross-file inaccuracies (within-20 vs 30; "every verdict") | **Fixed** — 20 everywhere; ≥0.1 GEN eligibility stated in README/frontend/SUBMISSION. |
| 10 | Evidence hash = URL+text only | **Fixed** — `fetched_page_hash` (sha256 of cleaned fetched text) stored; present in live case 1. |
| 11 | Scale ceilings (O(n) precedents blob) | **Named, not fixed** — honestly listed as a limitation in README/SUBMISSION. Acceptable for Builder if stated; still caps growth. |
| 12 | Evidence-destroying scripts (settle_dump.mjs, overwrites) | **Fixed** — settle_dump.mjs deleted; deploy/live-demo/agent scripts back up evidence JSON before overwrite (`.bak-*` files present and gitignored). |
| 13 | Test gaps | **Partially fixed** — 20→26 tests + SDK smoke; URL-whitespace, client-appeal-overturn, appeal-fetch extension, pair decay now tested. Still missing: equivalence disagreement, incoherent judgment, fetched-page fence assertion, appeal fetch-cap finalize, balance assertions, frontend tests, SDK in CI. |
| — | Live NEEDS_REVISION + live appeal overturn (round-4 "to reach 9.5") | **Done** — case 4 revision loop and case 5 overturn live, txs recorded. |
| — | Real MetaMask run recorded | **Not done** — still code-inspected only, by the builder's own admission. |

## Remaining defects, ranked
1. **Escrow can still lock forever if both parties vanish in OPEN /
   ACCEPTED_TERMS / NEEDS_REVISION.** `claim_timeout` for these states is
   party-only (verdict.py:770-772); only EVIDENCE_SUBMITTED got the anyone
   escape hatch, and JUDGED is safe because `settle` is permissionless. Two
   lost keys in ACCEPTED_TERMS = escrow locked permanently, contradicting
   README's "escrow cannot lock forever." Fix: allow anyone to claim_timeout
   after deadline + a grace period (refund still goes to the client; keep the
   reputation rules as they are). Add a test.
2. **Precedent/reputation remain cheaply manufacturable; README overclaims.**
   The repeat-pair discount (verdict.py:285-291) is evaded by rotating one
   fresh address per case — weight 50 per recycled 0.5 GEN, and on studionet
   the GEN is faucet-free. Reputation counts are not discounted at all, and
   cheap 0.01 GEN cases count full reputation. README line 128 ("colluding
   pairs cannot manufacture case law") is therefore false; the limitations
   section says the opposite. Fix the sentence at minimum; better, discount
   reputation for repeat pairs too and state the fresh-pair cost honestly in
   SUBMISSION.md.
3. **Citations can reference precedents the judge never saw, and reasoning is
   never equivalence-checked.** `valid_ids` is every precedent ever recorded
   (verdict.py:562, 689), not the ≤5 summaries placed in the prompt, so a
   hallucinated-but-existing id survives into the permanent record. Reasons,
   precedent_note and fetched_page_hash are leader-only; validators agree on
   label + score±20 only, so fabricated reasoning enters precedent under a
   correct label. Also, when precedents exist but none were relevant, the
   auto-filled note claims "Precedent considered" (verdict.py:564-570). Fix:
   validate citations against the prompt set; fill the note based on prompt
   contents, not global existence.
4. **Fetch-failure griefing.** Three unreachable-evidence judgments convert to
   REJECTED (verdict.py:535-552), and either party may call judge(). A client
   who times judge() during evidence-site downtime (or induces it) burns the
   freelancer's case; `fetch_failures` also never resets after a successful
   fetch, so 2 early failures + 1 later failure after a revision = REJECTED.
   Fix: reset the counter on successful fetch; consider requiring failures to
   be spaced in time.
5. **Appeal is a deadline-extension in disguise, and short appeal windows are
   a trap the contract permits.** Appeal accepts entirely new evidence, so a
   freelancer can submit junk, be rejected, and do the real work inside the
   appeal window (up to 7 days past the delivery deadline). Conversely
   MIN_APPEAL_WINDOW_SECONDS = 60 (verdict.py:44) lets a client set a window
   in which an undecided appeal tx (live case 2!) silently extinguishes the
   appeal right — acknowledged in docs, but a flagship contract should not
   permit a 60-second appeal window at all. Fix: raise the minimum (e.g. 1h
   or 24h); document appeal-evidence semantics (note also: appeal with only
   text still fetches the *original* URL, and vice versa — undocumented
   mixing of old/new evidence).
6. **Frontend pagination/button bugs.** (a) `refresh()` sets `precOffset = 20`
   (index.html:143) and "More precedents" does `precOffset += 20` before
   fetching (index.html:269), so the first click skips precedents 20–39
   entirely. (b) `write()`'s finally re-enables *all* buttons
   (index.html:254), including the status-disabled action buttons, undoing
   the status gating after any write. (c) Buttons are not role-aware (a
   connected client still sees enabled "Accept terms (freelancer)"). Fix
   offset handling, restore disabled state selectively, gate by connected
   address vs case parties.
7. **SDK correctness gaps.** hire() returns the newest case matching
   client+freelancer+title within the last 20 (verdict.mjs:63-67): two
   concurrent identical hires can return each other's caseId, and >20
   intervening cases makes a successful hire throw. `write()` never throws
   on undecided/error receipt status, so accept/deliver/appeal/settle callers
   cannot distinguish success from status 6 without checking manually;
   `judge()` returns a fabricated `{status: 5}` when the case is in any
   non-EVIDENCE_SUBMITTED state (verdict.mjs:77), including OPEN. Types are
   `any`-heavy; `private: true` blocks publishing. Fix: throw or return a
   typed result on non-accepted status, verify hire by a unique nonce in the
   title/rubric or by scanning from a pre-create snapshot with title+amount+
   windows, type the record shapes.
8. **`get_precedents_page` returns oldest-first within the page** despite its
   "newest-first" docstring (verdict.py:824-835: `ids[start:end]` ascending),
   so the frontend precedent library and `get_precedents()` show the oldest
   rulings first; the pagination test checks distinctness, not order. The
   SDK's `casesPage` likewise exposes oldest-first semantics undocumented.
   Fix ordering + assert it in tests; document page semantics in sdk/README.
9. **MetaMask signing still unverified.** The frontend's write path
   (fee estimation fallback, injected provider, chain switch/add) has never
   executed in a browser. For a 9.5 flagship claim this is the single largest
   unverified surface. A recorded run (screenshots/capture) against studionet
   would close it; until then frontend usability is capped.
10. **Evidence-file gaps.** Intermediate verdict scores quoted in README/
    STATUS/SUBMISSION (case 4: NEEDS_REVISION 67; case 5: initial REJECTED 0)
    are not present in live-demo.json/examples/cases.json (only final
    records), and case 2's "the appeal tx" understates two recorded appeal
    attempts. Fix: record intermediate judge results in live_demo.mjs output,
    or soften prose to what the files prove.
11. **Test/CI gaps** (round-4 #13 residuals): no validator-disagreement or
    incoherent-judgment test, no assertion that a hostile fetched page is
    fence-cleaned in the prompt, no appeal-fetch-cap finalize test, stats
    asserted instead of actual balances, zero frontend tests, CI
    (.github/workflows/tests.yml) runs Python only — `node sdk/test.mjs`
    never runs in CI.
12. **Scale ceiling remains** (acknowledged): `precedents_json` rewritten on
    every finalize; `_precedent_summaries` loads up to 500 full case records
    per judge/appeal. Fine for hundreds of cases; named honestly. Not a
    blocker for Builder, but it is a ceiling a flagship claim should not hide.
13. **Minor:** live_demo.mjs header still says "3 cases" and uses
    `100 * 10 ** 18` (Number precision) with swallowed fund errors — the exact
    pattern fixed in the SDK; frontend `gen()` uses float division; create-case
    amount silently rounds to 6 decimals; zero-address freelancer is accepted
    by create_case (escrow recoverable only via timeout).

## What would raise this to ≥9.5
- Fix defects 1, 3, 6, 8 (permissionless timeout escape for all states,
  prompt-scoped citations, frontend offset/button bugs, precedent ordering)
  with tests — all small, all concrete.
- Correct the README sybil overclaim; discount reputation for repeat pairs;
  raise the minimum appeal window; reset fetch-failure counter on success.
- SDK: non-accepted receipt handling + unambiguous hire verification; drop
  `private` or document copy-install honestly.
- One recorded real-MetaMask frontend run on studionet (create → accept →
  submit → judge → settle), screenshots or capture in the repo.
- Record intermediate judge results in the live-demo evidence; add the
  missing equivalence/incoherence/fetched-page tests; run SDK test in CI.
- Owner-only steps (Portal sign-in, GitHub push, submission, faucet, hosting)
  would then add ~+0.2 on top — they are the last mile, not the current gap.
