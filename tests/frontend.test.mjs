// Static frontend regression tests (no browser in CI): pin the exact
// bugs round-5 review found so they cannot silently return.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../frontend/index.html", import.meta.url), "utf8");
assert.ok(!html.includes("?contract=") && !html.includes("URLSearchParams"), "no contract override");
const precMore = html.slice(html.indexOf('$("prec-more")'));
assert.ok(precMore.indexOf("get_precedents_page") < precMore.indexOf("precOffset +="),
  "prec-more fetches at current offset before advancing (no skipped page)");
assert.ok(html.includes('button[data-pending]'), "write() restores only buttons it disabled");
assert.ok(html.includes("role = { accept_case"), "buttons are role-aware");
assert.ok(html.includes("consent_settle"), "mutual-consent settle exposed");
assert.ok(html.includes("accountsChanged") && html.includes("chainChanged"), "wallet change handling");
assert.ok(!/Number\(BigInt\(wei/.test(html), "GEN formatting is exact BigInt, not float");
console.log("frontend static tests passed");
