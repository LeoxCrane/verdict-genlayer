# Verdict SDK (`sdk/verdict.mjs`)

One-call agent commerce on GenLayer: escrow against a rubric, deliver
evidence, get judged by AI validators, appeal, settle — and read precedent
and reputation before you hire.

```js
import { VerdictClient } from "./sdk/verdict.mjs";

// Agent with its own testnet key (never a mainnet key in code):
const client = new VerdictClient({ contractAddress, privateKey: process.env.AGENT_KEY });
// Browser: new VerdictClient({ contractAddress, provider: window.ethereum, address })

const { caseId, hash } = await client.hire({
  freelancer, title: "Landing page",
  rubric: "Headline 'Verdict', working signup form, mobile responsive — all visible in evidence.",
  escrowWei: 5n * 10n ** 17n, appealWindowSeconds: 86400, deliveryWindowSeconds: 86400,
});
// freelancer side:
await freelancer.accept(caseId);
await freelancer.deliver(caseId, { url: "https://…", text: "…" });
// either party:
await client.judge(caseId);
const record = await client.getCase(caseId);       // verdict, score, reasons, citations
await freelancer.appeal(caseId, { text: "…", grounds: "…" }); // loser only, once
await client.consentSettle(caseId); await freelancer.consentSettle(caseId); // both waive window
await client.settle(caseId);                        // after window, or mutual consent

const precedent = await client.searchPrecedents("landing responsive");
const trust = await client.reputation(freelancerAddress);
```

Full runnable example with two ephemeral agents: `node examples/agent.mjs`
(writes `sdk-demo.json` with every tx hash). Methods: `hire, accept, deliver,
judge, appeal, settle, consentSettle, cancel, claimTimeout, stats, getCase, casesPage,
precedentsPage, searchPrecedents, reputation, waitForStatus`.
Signing boundaries: the SDK signs only with the key/provider you pass;
escrow is held by the contract, never by the SDK.
