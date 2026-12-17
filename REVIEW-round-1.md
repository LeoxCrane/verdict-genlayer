# Independent review — round 1
Score: 6.2/10 (harsh independent reviewer, did not edit project; verified 7 tests passed at that time)

Rubric: originality 6.0, GenLayer use 7.5, escrow safety 6.0, tests 7.0,
deployment evidence 6.5, frontend 4.5, README 8.0, submission readiness 4.0.

Key defects raised: live proof exercised least-interesting path (text evidence,
0s appeal window, no precedent, self-dealt); escrow could lock forever on
abandoned NEEDS_REVISION/unjudged evidence; client could cancel instantly and
set 0s appeal window, freelancer never consented; coerced verdicts not reflected
in return values; appeal NEEDS_REVISION asymmetry + dead code; precedent
poisonable/unverified citations; prompt fencing weak, evidence mutable/no hash,
http allowed, fetch failures judged anyway; unbounded views; duplicate contract
file; dead deploy code; hardcoded case id in demo; test gaps; no repo/hosted
demo/submission text.

Fixes applied after round 1: freelancer accept_case consent; min appeal window
60s; delivery window + claim_timeout refund; coerced verdicts returned;
appeal NEEDS_REVISION = original stands; appeal updates evidence_text;
cited precedent IDs validated against on-chain precedents; untrusted prompt
fencing; evidence SHA-256 snapshot hash; https-only; fetch failure =
NEEDS_REVISION; get_cases_page pagination; duplicate contract deleted;
deploy/demo scripts cleaned, dynamic case ids; tests expanded to 10
(timeout, coercion, fabricated citations); 3-case live demo (URL evidence,
rejection/appeal-or-revision, precedent) on redeployed contract;
SUBMISSION.md draft; local git repo initialized (push needs the owner's GitHub).
