"""Run live_demo.mjs, handing the decrypted test key over stdin only."""
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    env = {}
    for line in (ROOT / ".env").read_text().splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    from eth_account import Account

    key = Account.decrypt(
        (ROOT / "keys" / "builder.json").read_text(),
        env["GENLAYER_BUILDER_KEYSTORE_PASSWORD"],
    ).hex()
    if not key.startswith("0x"):
        key = "0x" + key
    return subprocess.run(
        ["node", "scripts/live_demo.mjs"], input=key, text=True, cwd=ROOT
    ).returncode


if __name__ == "__main__":
    sys.exit(main())
