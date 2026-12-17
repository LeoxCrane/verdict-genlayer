# Independent review - round 6 (fresh, harsh)

## Overall: **9.2/10 - below the owner's ≥9.5 gate. Do not present as flagship yet.**

Real progress from round 5 (9.0): nearly every round-5 defect is genuinely
fixed in code and re-proven live on a fresh deployment (new contract
`0x31984909F937B5CD4b8eE44240cbe4fde9bAad5E`, 6 cases, intermediate records
now in the evidence files). But 9.5 means near-flawless, and this reviewer
found concrete, demonstrable defects a harsh Portal reviewer or attacker
would still find: appeal fetch-failures can be burned unspaced (the spacing
fix only covers `judge`), weighted reputation is farmable at full weight
via the timeout path, SDK `hire()` falsely reports failure after locking
escrow for rubrics the contract's cleaner mangles (reproduced by me), the
frontend leaves a stale case-detail panel with live action buttons after a
write, and the wallet-signing path - the frontend's core promise - has
still never run in a browser.

Owner-only steps (Portal Builder sign-in, GitHub OAuth/repo push,
contribution submission, testnet faucet identity checks, hosting, npm
publish) were **not** penalised. Quantified separately below: completing
all of them would add at most **~+0.2**, to ~9.4 - still below the gate.
They are not the blocker; the defects below are.

## Verification performed by this reviewer
- `.venv/bin/python -m pytest tests/ -q` → **31 passed in 1.70s** (exit 0), run by me.
- `node sdk/test.mjs` → **sdk smoke test passed**; `node tests/frontend.test.mjs`
  → **frontend static tests passed**, both run by me.
- `python3 scripts/simulate.py` → runs, replays 6 recorded cases.
- Cross-checked contract address and deploy tx
  `0xa2711078a813179364deef1c55ff53edd92ceda9ed541263edc03895763f9977`
  across deployment.json, live-demo.json, sdk-demo.json, examples/cases.json,
  README.md, STATUS.md, SUBMISSION.md, frontend CONFIG - identical everywhere;
  no stale round-5 address anywhere.
- `examples/cases.json` cases are exactly live-demo cases 1-5 + sdk-demo
  case 6 (deep equality). 33 unique tx hashes in live-demo.json (41 entries;
  duplicates are attempt/final pointers), 7 in sdk-demo.json. Intermediate
  first-judge records present for all 5 live cases and match prose
  (case 4 NEEDS_REVISION 66 citing #3; case 5 REJECTED 0 → appeal ACCEPTED
  100 citing #4/#3; weights 50/25/16/12/10, case 6 = 50; weighted_rejected
  1833 milli = 1 + ½ + ⅓, as claimed).
- Reproduced SDK hire() false-failure with a mocked transport (defect 3).
- `.gitignore` excludes `.env`, `keys/`, `.venv/`, `node_modules/`,
  `*.bak-*.json` (verified with `git check-ignore`); no secret files tracked;
  working tree clean.
- Frontend/MetaMask signing: code-inspected only (no browser available to
  this reviewer either); STATUS.md/README/SUBMISSION honestly admit the same.

## Rubric
| Area | /10 | Why |
|---|---|---|
| 1. Originality / wow | 9.0 | Escrow + AI judging + appeal + weighted precedent + weighted reputation + mutual-consent settle + agent SDK is a strong, coherent, now fully live-proven combination; flow SVG added. Docked: all 6 cases self-dealt with trivial string-presence rubrics, zero third-party users, studionet only. |
| 2. GenLayer judgment / equivalence / web | 9.2 | Real leader/validator re-judging, real web fetch + stored page hash, prompt-scoped citations, precedent cited live in cases 2/3/5/6. Docked: reasons/precedent_note/fetched_page_hash are leader-only and never equivalence-checked; `fetch_failed` is not part of the agreement rule (defect 6); case 4's final note discusses case 3 while citing nothing. |
| 3. Escrow / state-machine safety | 9.2 | Permissionless timeout in every state, CEI, consent, escape hatches, fetch spacing on judge, 1h appeal floor + mutual-consent settle - all real and tested. Docked for defects 1, 2, 5 below. |
| 4. Tests | 9.1 | 31 direct-mode tests + SDK smoke + frontend static tests, all passing on my run; CI now runs all three suites. Docked: no validator-disagreement test, no fetched-page fence assertion, no balance assertions (stats only), frontend tests are string-matching not behaviour, `npm test` omits the frontend test. |
| 5. Deployment evidence | 9.6 | Address/deploy tx/outcomes/weights/intermediates consistent across all artifacts; self-dealt nature stated plainly. Docked: `examples/cases.json` precedents list is stale (cases 1-5 only, missing #6) and README's files table claims it contains reputation (it does not); sdk-demo records only a precedent count; deployment.json `receipt_status_name: null`. |
| 6. Frontend usability | 8.8 | Live reads, signed writes for all actions incl. consent_settle, status+partial role gating, account/chain-change handling, exact BigInt GEN formatting, pagination fixed. Docked: stale detail panel after writes (defect 4), appeal/judge/consent buttons not role-gated, double-click window before buttons disable, CDN import with no integrity pinning - and MetaMask signing has never been browser-tested. The proven SDK signing path (private-key, genlayer-js) does not prove the injected-provider path (fee estimation + wallet_switch/add + provider signing), which is the page's central claim; that caps this score. |
| 7. SDK quality | 9.1 | Real types (CaseRecord/PrecedentRecord/Reputation/Stats), hire() snapshot scan with ambiguity-as-error, write() throws on undecided, judge() no longer fabricates status. Docked: hire() false-failure on cleaner-mangled rubrics (defect 3, reproduced), unbounded sequential scan, judge() can return an undecided receipt without throwing and never returns the verdict, incomplete input validation, package.json has no `version` (unpublishable as-is). |
| 8. README quality/accuracy | 9.3 | Clear, honest limitations, accurate live proof, self-dealt and sybil disclosures now correct in substance. Docked: intro still says judgments "must follow, or explicitly distinguish" precedent (low-weight is persuasive-only, per its own later section); "geometrically discounted" is wrong (harmonic 1/(1+n)); fetch-spacing claim overstates appeal; one garbled sentence in limitations ("Use windows of the contract minimum is now 1 hour…"); files-table error for examples/cases.json. |
| 9. Submission-readiness (excl. owner-only) | 9.4 | SUBMISSION.md complete and honest, SVG visual added, evidence/limits/placeholders exactly where they should be. Docked: no screenshots or recorded demo; defects below would be visible to a technical reviewer. |

## Round-5 defect verification
| # | Round-5 defect | Verdict |
|---|---|---|
| 1 | Escrow locks if both parties vanish in OPEN / ACCEPTED_TERMS / NEEDS_REVISION | **Fixed** - `claim_timeout` is permissionless after deadline in all three states, refund to client, reputation rules unchanged (verdict.py:797-839); tested with a third-party caller. JUDGED settles permissionlessly; EVIDENCE_SUBMITTED has judge-anyone + hard-deadline escape. No lock-up state found. |
| 2 | Precedent/reputation cheaply manufacturable; README overclaims | **Mitigated, honestly stated** - false sentence removed, fresh-pair cost disclosed in README/SUBMISSION/STATUS, weighted reputation added and live-proven (1833 milli). But raw counts remain undiscounted/cheap-farmable and timeout-path weighted reputation is undiscounted (defect 2); fresh pairs still reset everything. |
| 3 | Citations could reference precedents never shown; note auto-fill wrong | **Fixed** - citations filtered to `prompt_precedent_ids` (verdict.py:323, 420-427); note auto-fill keyed on prompt contents (verdict.py:590). Residual: prompt ids are returned but not stored on the case record; appeal-overturn path has no note auto-fill; reasons/note remain leader-only (defect 6). |
| 4 | Fetch-failure griefing; counter never resets | **Mostly fixed** - judge failures spaced ≥1h and counter resets on success (verdict.py:556-599), tested. **Not fixed for appeal** (defect 1). |
| 5 | Appeal = deadline extension; 60s appeal window trap; evidence mixing | **Fixed/documented** - MIN_APPEAL_WINDOW_SECONDS = 3600 (verdict.py:46), mutual `consent_settle` makes it practical (verdict.py:752), appeal semantics + replace-not-mix documented in README; all 6 live cases used 3600s + consent. |
| 6 | Frontend pagination skip; write() re-enables disabled buttons; not role-aware | **Fixed as specified** - offset advances by returned count after fetching, write() restores only `button[data-pending]`, role gating + accountsChanged/chainChanged added; pinned by tests/frontend.test.mjs. Residual new issue: defect 4. |
| 7 | SDK hire ambiguity/20-case scan; write() silent undecided; judge() fabricated status; any-types; private package | **Mostly fixed** - snapshot scan, ambiguity throws, write() throws on status ≠ 5, judge() returns `alreadyJudged` with null status, real types, `private` removed. Residual: defect 3; no `version` in package.json. |
| 8 | get_precedents_page oldest-first despite docstring | **Fixed** - reversed slice (verdict.py:873-885), order asserted in tests, live precedents list is [5,4,3,2,1]; SDK page semantics documented in code, d.ts and README. |
| 9 | MetaMask signing unverified | **Not done** - still code-inspected only, by the builder's own admission in README/STATUS/SUBMISSION. Largest unverified surface (defect 7). |
| 10 | Intermediate verdict scores absent from evidence files | **Fixed** - `txs.<case>.intermediate.after_first_judge` for all 5 live cases; prose scores (66, 0, 33) all match the files; case 2 appeal is a single recorded attempt this run. |
| 11 | Test/CI gaps | **Partially fixed** - incoherent-judgment test, frontend static tests, CI runs Python + SDK + frontend. Still missing: equivalence disagreement, fetched-page fence assertion, appeal fetch-cap finalize, balance assertions. |
| 12 | Scale ceiling (O(n) precedents blob, 500-record scan) | **Named, not fixed** - honestly listed in README/SUBMISSION. Acceptable for Builder; still a ceiling. |
| 13 | Minor: live_demo header/precision/swallowed errors; frontend float gen(); amount rounding; zero-address freelancer | **Fixed** - header says 5 cases, exact BigInt string funding, exact BigInt gen(), amount parsed to 18 decimals, zero-address rejected in create_case and tested. |

## Remaining defects, ranked
1. **Appeal fetch-failures are unspaced - the griefing fix covers only half
   the surface.** `judge()` enforces ≥1h spacing (verdict.py:556-558), but
   `appeal()` has no spacing check at all (verdict.py:631-720): a loser
   appealing during a brief evidence-site outage can burn all 3 appeal fetch
   attempts in minutes, at which point the appeal is spent and the original
   verdict finalizes (verdict.py:696-710). README's "Fetch-failure attempts
   must be spaced ≥1h (no burning all 3 during a brief outage)" is therefore
   false for appeals. Fix: same `last_appeal_fetch_failure_at` spacing in
   appeal(); test it; correct README either way.
2. **Weighted reputation is farmable at full weight via timeouts.**
   `_finalize` weights reputation by escrow/pair (verdict.py:307), but
   `claim_timeout` and `cancel_case` call `_bump_reputation` with the
   default weight 1.0 (verdict.py:794, 838-839) - no escrow scaling, no
   pair discount. A colluding pair can cycle 0.01 GEN accept→abandon→timeout
   cases and mint `weighted_refunded` 1.0 per cycle for the client (the one
   weighted field this path exposes), plus raw `timed_out` marks. README's
   "Weighted reputation discounts repeat pairs and cheap cases" is false on
   this path. Fix: pass the same rep_weight formula (needs pair counting on
   timeout/cancel too, or explicitly zero-weight these paths and say so).
3. **SDK `hire()` falsely reports failure after escrow is locked**
   (reproduced by this reviewer with a mocked transport). hire() verifies by
   exact title/rubric equality (sdk/verdict.mjs:71-83), but the contract
   stores `_clean()`ed text: a rubric containing the word "untrusted",
   `<<<`, control/zero-width chars, or leading/trailing whitespace is stored
   mangled, so no match is found and hire() throws "created case not found"
   even though the case exists and escrow is locked. Same for titles the
   cleaner alters. Also: the scan is unbounded and sequential (a spam burst
   between snapshot and scan makes hire() do arbitrarily many reads), and
   validation omits title length, rubric max, window maxima, zero/self
   freelancer. Fix: compare against the cleaned form (port `_clean`), or
   verify by client+freelancer+amount+windows+created_at proximity; cap the
   scan; complete validation; add a regression test with a fence-word rubric.
4. **Frontend leaves a stale, actionable case-detail panel after writes.**
   `write()` calls `refresh()` (index.html:263), which re-renders cases and
   precedents but not `#case-detail`; the finally block then re-enables the
   pending buttons (index.html:265). After a successful judge/settle, the
   detail panel still shows the old status with its old action buttons live
   (clicks revert on-chain, but the UI lies). Buttons also disable only
   after connect + fee estimation, leaving a double-click window that can
   queue two wallet prompts (e.g. two create_case escrows). Appeal/judge/
   consent/settle/timeout buttons are not role- or deadline-gated (winner
   sees enabled Appeal; anyone sees Claim timeout before the deadline).
   Fix: re-run showCase(id) after writes (or clear the panel), disable
   synchronously at write() entry, gate appeal to the loser and timeout to
   post-deadline.
5. **Sybil precedent/reputation remains buyable; raw counts are the soft
   underbelly.** Fresh address pairs reset pair discounts: weight 50 per
   recycled 0.5 GEN (free on studionet), weighted reputation 1.0 per fresh
   pair, and raw accepted/rejected counts - displayed first in the frontend
   reputation JSON, with weighted milli fields unexplained - count full for
   0.01 GEN cases. This is now honestly disclosed, which is why it is defect
   5 and not defect 1; but a flagship claim should either gate raw counts
   behind the same ≥0.1 GEN / pair-discount rules or stop presenting them as
   a trust ledger. Keyword-stuffed rubrics can also buy prompt slots:
   `_precedent_summaries` ranks by token overlap first, so manufactured
   precedents stuffed with a target rubric's keywords outrank heavier
   genuine ones.
6. **Equivalence still does not cover what enters precedent as reasoning.**
   Validators agree on label + score±20 only (verdict.py:166-171); reasons,
   precedent_note and fetched_page_hash are the leader's alone. A leader can
   attach fabricated reasoning to a correct label and it becomes citable
   precedent. Relatedly, `fetch_failed` is outside the agreement rule: a
   leader fetch-failure (NEEDS_REVISION 0) can be "agreed" by a validator
   who fetched successfully and judged NEEDS_REVISION ≤20, counting a
   failure that did not happen for the validator - and vice versa a
   successful leader judgment dies as undecided if validators cannot fetch.
   Live case 4's final note discusses case 3 while `cited_precedent_ids`
   is empty, showing notes can reference precedents citations cannot.
   Fix options: include fetch_failed in `_judgments_agree`; strip/flag
   note references to uncited ids; at minimum document that reasons are
   leader-attested, not consensus-attested.
7. **MetaMask signing still unverified.** The injected-provider write path
   (fee-estimation fallback, chain switch/add, provider signing) has never
   executed in a browser. The SDK path proves genlayer-js signing with a
   private key; it does not prove this path. For a 9.5 flagship claim this
   remains the single largest unverified surface. One recorded run
   (create → accept → submit → judge → consent → settle) with screenshots in
   the repo would close it. (Not penalised as owner-only: it needs a browser
   + wallet, which the build environment lacked - but it is builder-side
   verification debt, not a owner-only step, so it does cap the score.)
8. **Evidence/doc nits.** `examples/cases.json` precedents omit case 6 while
   its cases include it; README files table claims examples/cases.json
   contains reputation (it has contract_address/cases/precedents/note);
   STATUS.md/SUBMISSION.md test summaries omit the frontend test suite;
   README intro precedent overclaim, "geometrically", garbled limitations
   sentence (see rubric 8); deployment.json `receipt_status_name: null`;
   `prompt_precedent_ids` not persisted on case records, so citation
   prompt-scoping is not auditable from chain state alone.
9. **Test gaps that remain:** no validator-disagreement/undecided test, no
   assertion that a hostile fetched page is fence-cleaned inside the prompt
   (the injection test checks stored evidence text only), no appeal
   fetch-cap finalize test, stats asserted instead of actual balances,
   frontend tests assert source substrings rather than behaviour, `npm test`
   does not run the frontend test (CI does).
10. **Scale ceiling remains** (acknowledged): `precedents_json` rewritten on
    every finalize; `_precedent_summaries`/`search_precedents_page` load up
    to 500 full case records per call. Fine for hundreds of cases; named
    honestly. Not a Builder blocker, but a flagship claim should not hide it.
11. **Minor:** package.json has no `version` field, so `npm publish` would
    fail even with owner approval (builder-fixable now); SDK `judge()` can
    return an undecided receipt after retries without throwing and never
    surfaces the verdict (callers must re-read the case); frontend amount
    parser silently truncates beyond 18 decimals and throws uncaught on
    inputs like `1e2`; reputation lookup dumps raw JSON with unexplained
    milli fields; `consent_settle` consent is irrevocable (documented
    behaviour would help); a case whose winner is a contract that rejects
    transfers could still lock in JUDGED if `emit_transfer` can revert -
    untested either way.

## Owner-only steps - quantified, not penalised
- GitHub repo push + Portal Builder sign-in + contribution submission:
  **+0.1** (submission-readiness; the draft is already complete).
- Hosting the frontend at a public URL: **+0.05** (demo accessibility;
  does not substitute for the recorded MetaMask run in defect 7).
- Testnet Clarke/Bradbury deployment via the owner's faucet claim: **+0.05**
  (evidence strength beyond studionet).
- npm publish: **+0.0** until package.json gains a `version` (defect 11);
  then included in the +0.1 above.
- **Total owner-only upside: ~+0.2 → ~9.4.** Still below 9.5. The gate is
  blocked by defects 1-4 and 7, all builder-fixable without the owner.

## What would raise this to ≥9.5
- Fix defects 1-4 with tests (appeal fetch spacing, timeout/cancel
  reputation weighting, SDK hire verification vs cleaned text, frontend
  stale-detail + synchronous disable + loser/deadline gating). All small,
  all concrete.
- One recorded real-MetaMask frontend run on studionet (defect 7).
- Correct the README/evidence nits in defect 8; add `version` to
  package.json; add the missing equivalence-disagreement and
  fetched-page-fence tests; include frontend test in `npm test`.
- Owner-only steps would then add ~+0.2 on top - the last mile, not the gap.
