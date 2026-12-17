// Static frontend regression tests (no browser in CI): pin reviewed bugs.
import assert from "node:assert";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../frontend/index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../frontend/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../frontend/styles.css", import.meta.url), "utf8");
const src = html + "\n" + js;
assert.ok(!src.includes("?contract=") && !src.includes("URLSearchParams"), "no contract override");
assert.ok(!src.includes("esm.sh"), "genlayer-js is self-hosted, not loaded from a third-party CDN");
assert.ok(html.includes('http-equiv="Content-Security-Policy"'), "page ships a CSP");
const chain = js.match(/chainIdHex:\s*"0x([0-9a-fA-F]+)"/);
assert.ok(chain && parseInt(chain[1], 16) === 61999, "studionet chain ID is 61999 (0xf22f)");
const precMore = js.slice(js.indexOf('$("prec-more")'));
assert.ok(precMore.indexOf("get_precedents_page") < precMore.indexOf("precOffset +="),
  "prec-more fetches at current offset before advancing (no skipped page)");
assert.ok(src.includes('button[data-pending]'), "write() restores only buttons it disabled");
assert.ok(js.includes("role = { accept_case"), "buttons are role-aware");
assert.ok(js.includes("applyActionGating"), "action gating is shared across connect/account changes");
assert.ok(js.includes("consent_settle"), "mutual-consent settle exposed");
assert.ok(js.includes("accountsChanged") && js.includes("chainChanged"), "wallet change handling");
assert.ok(src.includes("c.score != null"), "score 0 is rendered, not hidden as falsy");
assert.ok(!css.includes("prec-rubric"), "precedent rubric is never line-clamped");
assert.ok(js.includes("hideToast") && js.includes("toast-close"), "toast has dismiss and auto-hide");
assert.ok(js.includes("formFail") && html.includes('id="nc-error"'), "create-case form reports inline errors");
assert.ok(html.includes('href="./styles.css"') && html.includes('src="./app.js"'), "assets are self-hosted");
assert.ok(js.includes("out.focus({preventScroll:true})") && html.includes('id="rep-out" class="rep-out" tabindex="-1"'), "party lookup hands focus to reputation output");
assert.ok(!/Number\(BigInt\(wei/.test(src), "GEN formatting is exact BigInt, not float");
console.log("frontend static tests passed");
