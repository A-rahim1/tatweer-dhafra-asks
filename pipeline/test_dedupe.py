"""Run: python pipeline/test_dedupe.py  (no keys or network needed)"""
from dedupe import drop_repeats


def w(i, text, code, visitor):
    return {"id": i, "wish_clean": text, "same_device": code, "visitor_id": visitor}


def check(name, rows, wishes, visitors, offer_count=lambda w: 0):
    kept, _ = drop_repeats(rows, offer_count)
    got = (len(kept), len({r["visitor_id"] for r in kept}))
    assert got == (wishes, visitors), f"{name}: expected {(wishes, visitors)}, got {got}"
    print("ok ", name)


BAG = "I want to rent a sleeping bag."
check("same wish again and again in private windows",
      [w(i, BAG, "A", f"v{i}") for i in range(6)], 1, 1)
check("small rewording still counts once",
      [w(1, BAG, "A", "v1"), w(2, "Rent sleeping bags.", "A", "v2")], 1, 1)
check("different wishes all count, as one visitor",
      [w(1, BAG, "A", "v1"), w(2, "Join a date farm tour.", "A", "v2")], 2, 1)
check("same wish from different devices on one Wi-Fi",
      [w(i, BAG, f"D{i}", f"v{i}") for i in range(5)], 5, 5)
check("older wishes without a code are untouched",
      [w(1, BAG, None, "v1"), w(2, BAG, None, "v2")], 2, 2)
check("a repeat that already has a business offer is kept",
      [w(1, BAG, "A", "v1"), w(2, BAG, "A", "v2")], 2, 1, lambda r: r["id"] == 2)
print("All repeat rules pass.")
