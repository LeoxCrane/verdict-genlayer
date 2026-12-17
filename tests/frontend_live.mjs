// Frontend write-path test WITHOUT a browser binary: runs the real
// frontend/index.html script in jsdom against live studionet, with an
// injected EIP-1193 provider mock (eth_requestAccounts, chain switch,
// personal_sign, eth_sendTransaction signed locally with an ephemeral
// test key). This proves the frontend's connect/fee/sign/receipt code
// path end-to-end; it does NOT prove MetaMask's own UI.
// Run: node tests/frontend_live.mjs   (needs jsdom: npm i --no-save jsdom)
import { readFileSync, writeFileSync } from "fs";
import { JSDOM } from "jsdom";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const RPC = "https://studio.genlayer.com/api";
const deployment = JSON.parse(readFileSync("deployment.json", "utf8"));
// NEVER write-test against the flagship contract: deploy a throwaway
// Verdict with the ephemeral key, point the frontend CONFIG at it, and
// cancel the created case afterwards so no escrow is stranded.
const key = generatePrivateKey();
const acct = privateKeyToAccount(key);
const rpc = async (method, params = []) => {
  const r = await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const j = await r.json();
  if (j.error) throw new Error(method + ": " + JSON.stringify(j.error).slice(0, 300));
  return j.result;
};
await rpc("sim_fundAccount", [acct.address, (100n * 10n ** 18n).toString()]);
const { createClient, createAccount } = await import("genlayer-js");
const { studionet } = await import("genlayer-js/chains");
const { TransactionStatus } = await import("genlayer-js/types");
const deployClient = createClient({ chain: studionet, account: createAccount(key) });
const est = await deployClient.estimateTransactionFees({ leaderTimeunitsAllocation: 100n, validatorTimeunitsAllocation: 200n });
const deployTx = await deployClient.deployContract({ code: new Uint8Array(readFileSync("contracts/verdict.py")), args: [],
  fees: { distribution: est.distribution, feeValue: est.feeValue } });
const dreceipt = await deployClient.waitForTransactionReceipt({ hash: deployTx, status: TransactionStatus.ACCEPTED, retries: 120, interval: 3000 });
const throwaway = dreceipt.data?.contract_address ?? dreceipt.txDataDecoded?.contractAddress;
if (!throwaway) throw new Error("throwaway deploy failed");
console.log("ephemeral wallet", acct.address, "throwaway contract", throwaway, "flagship untouched", deployment.contract_address);

const calls = [];
const ethereum = {
  isMetaMask: false, // honest: this is a mock injected provider
  on: () => {},
  request: async ({ method, params = [] }) => {
    calls.push(method);
    if (method === "eth_requestAccounts" || method === "eth_accounts") return [acct.address];
    if (method === "eth_chainId") return "0xf21f";
    if (method === "wallet_switchEthereumChain" || method === "wallet_addEthereumChain") return null;
    if (method === "personal_sign") return acct.signMessage({ message: { raw: params[0] } });
    if (method === "eth_signTypedData_v4") return acct.signTypedData(JSON.parse(params[1]));
    if (method === "eth_sendTransaction") {
      const tx = params[0];
      const nonce = Number(await rpc("eth_getTransactionCount", [acct.address, "latest"]));
      const gasPrice = BigInt(await rpc("eth_gasPrice"));
      const signed = await acct.signTransaction({
        to: tx.to, data: tx.data, value: BigInt(tx.value ?? 0),
        nonce, gas: BigInt(tx.gas ?? 3000000), gasPrice, chainId: 61999,
      });
      return rpc("eth_sendRawTransaction", [signed]);
    }
    return rpc(method, params);
  },
};

const html = readFileSync("frontend/index.html", "utf8");
const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
dom.window.ethereum = ethereum;
globalThis.ethereum = ethereum;

let script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
script = script
  .replace(deployment.contract_address, throwaway)
  .replaceAll("https://esm.sh/genlayer-js@2.2.1/chains", "genlayer-js/chains")
  .replaceAll("https://esm.sh/genlayer-js@2.2.1/types", "genlayer-js/types")
  .replaceAll("https://esm.sh/genlayer-js@2.2.1", "genlayer-js");
writeFileSync("./tests/.frontend-under-test.mjs", script);
await import("./.frontend-under-test.mjs");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (id) => document.getElementById(id);
for (let i = 0; i < 40 && !$("live-status").textContent.includes("Live studionet"); i++) await sleep(1000);
console.log("live-status:", $("live-status").textContent);
if (!$("live-status").textContent.includes("Live studionet")) throw new Error("frontend reads failed");

$("nc-freelancer").value = "0x000000000000000000000000000000000000dEaD";
$("nc-title").value = "Frontend live test case";
$("nc-rubric").value = "Deliver a one-sentence tagline that mentions escrow and precedent, visible in the evidence text.";
$("nc-amount").value = "0.5";
$("nc-appeal").value = "3600";
$("nc-delivery").value = "86400";
$("connect").click();
await sleep(2000);
console.log("wallet:", $("wallet").textContent);
$("nc-create").click();
let toast = "";
for (let i = 0; i < 90; i++) { await sleep(2000); toast = $("toast").textContent;
  if (/accepted|failed|undecided/.test(toast)) break; }
console.log("toast:", toast.trim());
console.log("provider calls:", [...new Set(calls)].join(","));
if (!/accepted/.test(toast)) throw new Error("frontend create_case not accepted: " + toast);
const tx = toast.match(/0x[0-9a-fA-F]{64}/)?.[0];
// Cancel the created case with the retained ephemeral key: no stranded escrow.
const { VerdictClient } = await import("../sdk/verdict.mjs");
const vc = new VerdictClient({ contractAddress: throwaway, privateKey: key });
const cancel = await vc.cancel(1);
console.log("cancelled throwaway case 1", cancel.hash);
writeFileSync("frontend-live-test.json", JSON.stringify({
  note: "Real frontend/index.html script run in jsdom against a THROWAWAY studionet deployment (flagship contract untouched) with a mock injected EIP-1193 provider (ephemeral test key, retained in-process to cancel the case). Proves connect/chain-switch/fee-estimate/sign/receipt/refresh. Does NOT prove MetaMask UI itself.",
  flagship_contract_address: deployment.contract_address,
  throwaway_contract_address: throwaway, throwaway_deploy_tx: deployTx,
  wallet: acct.address, cancel_tx: cancel.hash,
  create_case_tx: tx, toast: toast.trim(), provider_methods: [...new Set(calls)],
  live_status: $("live-status").textContent, at: new Date().toISOString(),
}, null, 2));
console.log("frontend live test passed, tx", tx);
