"""Deploy Verdict to studionet. Keystore decrypted in-process only;
key handed to the JS SDK script via stdin, never printed or written.
Usage: .venv/bin/python scripts/deploy_studionet.py
"""
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    from eth_account import Account
    from genlayer_py.chains import studionet
    from genlayer_py.client import create_client

    env = {}
    for line in (ROOT / ".env").read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    private_key = Account.decrypt(
        (ROOT / "keys" / "builder.json").read_text(),
        env["GENLAYER_BUILDER_KEYSTORE_PASSWORD"],
    )
    account = Account.from_key(private_key)
    print(f"Deployer (test-only): {account.address}")
    expected = env.get("GENLAYER_EXPECTED_ADDRESS") or (
        (ROOT / "ADDRESS.txt").read_text().strip()
        if (ROOT / "ADDRESS.txt").exists() else ""
    )
    if expected and account.address.lower() != expected.lower():
        raise SystemExit(f"Keystore address {account.address} != expected {expected}")
    client = create_client(chain=studionet, account=account)
    # Official Studio faucet RPC (docs: DApp Development Workflow), only if low.
    if client.w3.eth.get_balance(account.address) < 10 * 10**18:
        client.provider.make_request(
            method="sim_fundAccount", params=[account.address, 100 * 10**18]
        )
        print("Funded via sim_fundAccount (Studio faucet RPC)")
    print(f"Studionet balance (wei): {client.w3.eth.get_balance(account.address)}")
    key_hex = private_key.hex()
    if not key_hex.startswith("0x"):
        key_hex = "0x" + key_hex
    return subprocess.run(
        ["node", "scripts/deploy_studionet.mjs"], input=key_hex, text=True, cwd=ROOT
    ).returncode


if __name__ == "__main__":
    sys.exit(main())
