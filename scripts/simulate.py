"""Offline replay of the recorded live cases (examples/cases.json).

Does NOT call an LLM or re-implement contract logic: prints each recorded
case lifecycle (escrow -> evidence -> judgment -> appeal/revision -> final)
so the flow can be inspected in milliseconds. Real judging happened
on-chain (live-demo.json / sdk-demo.json); tests/test_verdict.py covers logic.

Run: python3 scripts/simulate.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def simulate(case):
    amount = int(case["amount_wei"]) / 10**18
    print(f"\nCase {case['id']}: {case['title']}")
    print(f"  rubric: {case['rubric']}")
    print(f"  escrow locked: {amount} GEN -> OPEN -> ACCEPTED_TERMS")
    for h in case.get("evidence_history", []):
        print(f"  evidence #{h.get('n')} ({h.get('kind')}): {h.get('url') or h.get('text','')[:90]}")
    print(f"  judgment: {case['verdict']} score={case['score']} cited={case['cited_precedent_ids']}")
    for r in case.get("reasons", []):
        print(f"    - {r}")
    if case.get("appeal_used"):
        print("  appeal: losing party appealed with new evidence; re-judged")
    final = case["final_verdict"]
    paid_to = "freelancer" if final == "ACCEPTED" else "client (refund)"
    print(f"  final: {final} -> {amount} GEN to {paid_to}; "
          f"precedent weight={case.get('precedent_weight')}")
    return {"case": case["id"], "final": final, "paid_to": paid_to}


def main():
    data = json.loads((ROOT / "examples" / "cases.json").read_text())
    print(f"Contract: {data['contract_address']} (studionet, recorded live cases)")
    results = [simulate(c) for c in data["cases"]]
    print("\nSummary:", json.dumps(results))


if __name__ == "__main__":
    main()
