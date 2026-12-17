# Verdict - GenLayer Builder project status

Updated: 2026-12-15

## Wallet
- Dedicated test-only EVM wallet: `0x58bb69E44da42e668D8888fD5bA3b83d32fC02e3`
- Encrypted keystore: `keys/builder.json`; password only in `.env` (chmod 600).
  Private key/seed/password were never output, copied, or logged; deployment
  scripts decrypt in-process only.
- Funded on studionet only via the official Studio faucet RPC
  (`sim_fundAccount`, same method as the Studio UI faucet button, per
  docs.genlayer.com DApp Development Workflow). No real funds, no testnet
  faucet claim, no requirement bypassed.

## Project
**Verdict - the dispute court for AI-agent commerce.** Intelligent Contract
where a client escrows test GEN against a natural-language rubric, a
freelancer/agent submits evidence (URL/text), AI validators fetch + judge it
under the Equivalence Principle (ACCEPTED / REJECTED / NEEDS_REVISION with
cited reasons), the loser may appeal once with new evidence, escrow settles
only after the appeal window/appeal, and every eligible final verdict becomes
searchable on-chain precedent (≥0.1 GEN and positive discounted weight, escrow-weighted,
repeat-pair discounted; `get_precedents_page`, `search_precedents_page`) plus a
per-address reputation ledger (`get_reputation`).

Dependency header: `py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6`
(official genlayerlabs/genlayer-project-boilerplate contracts, checked 2026-12-15).

## Deployment (real, studionet)
- Network: GenLayer Studio network (studionet), chain 61999, RPC https://studio.genlayer.com/api
- Contract: `0x2b1112934CBac63A0Dd4242F88242E9568BaCC92`
- Deploy tx: `0xd94e156e9dbac41170cf9395939ce3613b4a1ebbacd000779bac8529074621ae` (receipt status 5 = ACCEPTED)
- Six live cases on this contract, 0.5 GEN escrow each, 3600s appeal windows
  (contract minimum; early settle only via mutual consent_settle), freelancer
  consent (`accept_case`) on each, every tx hash + intermediate first-judge
  record recorded. Cases 1-5 self-dealt demo (both wallets ours); case 6 two
  fresh SDK agents:
  1. URL evidence (example.com fetched by validators): **REJECTED 33**,
     fetched-page hash on-chain; refunded.
  2. Weak landing-page evidence: **REJECTED 20, citing #1**; appeal
     with full evidence → **FINAL REJECTED 20**.
  3. Prompt-injection evidence: **REJECTED 0, citing #1**,
     manipulation named in reasons; refunded.
  4. Revision loop: **NEEDS_REVISION 67 citing #1/#3** → resubmit → **ACCEPTED 100**.
  5. Appeal overturn: **REJECTED 0 citing #3** → appeal with full evidence → **FINAL ACCEPTED 100 citing no precedent**.
  6. SDK agent hire (examples/agent.mjs): **ACCEPTED 100 citing #5**; released.
  Precedent weights: 50/25/16/12/10 (repeat-pair discount), case 6 = 50.
  Records: live-demo.json (cases 1-5, txs keyed by case), sdk-demo.json (case 6).
  Stats after case 5: 5 cases, 5 precedents, 0 locked, 2.5 GEN paid out.
- Earlier superseded deploys exist; the address above is current.
- Studionet state can reset. Testnet Clarke/Bradbury deployment was NOT done:
  the official testnet faucet requires the owner's GitHub (age/repo) and ETH-balance
  checks, which must not be bypassed.

## Tests
`35 passed` + SDK smoke test (`node sdk/test.mjs`) - direct-mode (genlayer-test, web/LLM mocked): lifecycle +
appeal-window hold + double-settle prevention; appeal NEEDS_REVISION and
same-verdict preservation of original evidence/score; appeal fetch-failure
restore; repeated fetch failures capped and judged; prompt-fence injection
cleaning; cheap case settles but never becomes precedent; precedent
pagination/ranked search; unaccepted-case timeout does not grief freelancer;
timeout cannot steal submitted evidence; coercion; fabricated citations
stripped; validation/access control; cancel; web evidence.
Run: `.venv/bin/python -m pytest tests/ -v`
Also: `python3 scripts/simulate.py` replays the 6 live fixtures offline.

## Files
- `contracts/verdict.py`
- `tests/test_verdict.py`, `examples/cases.json`
- `frontend/index.html` (live court: reads + wallet-signed writes, no build step)
- Hosted frontend: https://leoxcrane.github.io/verdict-genlayer/
- `sdk/verdict.mjs`, `sdk/README.md`, `examples/agent.mjs`, `sdk-demo.json`
- `scripts/deploy_studionet.py`, `scripts/deploy_studionet.mjs`,
  `scripts/live_demo.mjs`, `scripts/run_live_demo.py`, `scripts/simulate.py`
- `README.md`, `deployment.json`, `live-demo.json`, `requirements.txt`, `package.json`

## Demo-only / honest limits
Frontend reads live and signs via injected wallet (studionet chain switch/add).
Its real script was run live in jsdom with a mock injected provider
(tests/frontend_live.mjs -> frontend-live-test.json, create_case accepted);
MetaMask's own UI remains untested (no browser binary available here).
Example fixtures mirror the live cases. Precedent search is keyword-ranked
over the latest 500; precedent requires >=0.1 GEN and positive discounted weight, is escrow-weighted and
repeat-pair discounted, but a wealthy multi-pair attacker can still buy
weight. Precedents stored as one JSON blob rewritten per finalization
(O(n) scale ceiling). Undecided appeal txs do not pause the appeal window (minimum window is now 1h; mutual consent_settle enables early settlement). Appeal may present entirely new evidence by design - effective deadline is delivery + appeal window; price accordingly.
Not audited.

## Exact next steps needing the owner
1. Sign in to https://portal.genlayer.foundation as **Builder** - either
   connect this test wallet (`0x58bb…02e3`) or connect his own wallet and
   later switch primary in Profile > Manage Wallets **before** any
   airdrop registration/lock.
2. Connect GitHub (OAuth) - Portal verifies builder repos through GitHub;
   create/push this project to a repo under his account (`.gitignore` already
   excludes `.env`, `keys/`, `.venv/`, `node_modules/`).
3. Approve the contribution submission text (contract address, deploy/judge/
   settle txs, repo link, demo page) before anything is submitted in his name.
4. Optional: claim testnet GEN himself via the official faucet (GitHub +
   ETH checks are his to pass) if he wants a Clarke/Bradbury deployment too.

Nothing above was done: no Portal account, no GitHub connection, no
contribution submission, no airdrop registration, no real funds spent.
