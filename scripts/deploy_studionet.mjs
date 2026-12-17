// Deploy Verdict to studionet with genlayer-js. Private key arrives on
// stdin from scripts/deploy_studionet.py (keystore decrypted in-process
// there); it is never printed or written to disk.
import { readFileSync, writeFileSync } from "fs";
import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";
import { existsSync, copyFileSync } from "fs";
function backupEvidence(path) { try { if (existsSync(path)) copyFileSync(path, String(path).replace(/\.json$/, "") + ".bak-" + Date.now() + ".json"); } catch {} }

const privateKey = readFileSync(0, "utf8").trim();
const account = createAccount(privateKey);
console.log(`Deployer (test-only): ${account.address}`);
const client = createClient({ chain: studionet, account });
const code = new Uint8Array(readFileSync("contracts/verdict.py"));
const estimate = await client.estimateTransactionFees({
  leaderTimeunitsAllocation: 100n,
  validatorTimeunitsAllocation: 200n,
});
console.log(`Fee estimate (wei): ${estimate.feeValue}`);
const txHash = await client.deployContract({
  code,
  args: [],
  fees: { distribution: estimate.distribution, feeValue: estimate.feeValue },
});
console.log(`Deploy tx: ${txHash}`);
const receipt = await client.waitForTransactionReceipt({
  hash: txHash,
  status: TransactionStatus.ACCEPTED,
  retries: 120,
  interval: 3000,
});
console.log(`Receipt status: ${receipt.status} ${receipt.statusName ?? ""}`);
const address =
  receipt.data?.contract_address ??
  receipt.txDataDecoded?.contractAddress ??
  receipt.txDataDecoded?.contract_address ??
  null;
console.log(`Contract address: ${address}`);
const out = {
  network: "studionet",
  chain_id: 61999,
  rpc: "https://studio.genlayer.com/api",
  deployer: account.address,
  deploy_tx: txHash,
  contract_address: address,
  receipt_status: receipt.status,
  receipt_status_name: receipt.statusName ?? null,
};
if (address) {
  const stats = await client.readContract({
    address,
    functionName: "get_stats",
    args: [],
  });
  console.log(`get_stats(): ${JSON.stringify(stats, (_, v) => (typeof v === "bigint" ? v.toString() : v))}`);
  out.get_stats = JSON.parse(JSON.stringify(stats, (_, v) => (typeof v === "bigint" ? v.toString() : v)));
}
backupEvidence("deployment.json"); writeFileSync("deployment.json", JSON.stringify(out, null, 2));
process.exit(address ? 0 : 1);
