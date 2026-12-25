"""Run: python pipeline/test_dedupe.py  (no keys or network needed)"""
from dedupe import drop_repeats


def w(i, text, code, visitor, minute=0):
    return {"id": i, "wish_clean": text, "same_device": code, "visitor_id": visitor,
            "created_at": f"2026-12-26T{12 + minute // 60:02d}:{minute % 60:02d}:00.000000+00:00"}


def check(name, rows, wishes, visitors, offer_count=lambda w: 0):
    kept, _ = drop_repeats(rows, offer_count)
    got = (len(kept), len({r["visitor_id"] for r in kept}))
    assert got == (wishes, visitors), f"{name}: expected {(wishes, visitors)}, got {got}"
    print("ok ", name)


BAG = "I want to rent a sleeping bag."
FARM = "Join a date farm tour."
check("quick repeats in private windows count once",
      [w(i, BAG, "A", f"v{i}", i) for i in range(6)], 1, 1)
check("small rewording still counts once",
      [w(1, BAG, "A", "v1"), w(2, "Rent sleeping bags.", "A", "v2", 2)], 1, 1)
check("quick different wishes all count, as one visitor",
      [w(1, BAG, "A", "v1"), w(2, FARM, "A", "v2", 3)], 2, 1)
check("same phone model and Wi-Fi, same wish, 20 minutes apart: two people",
      [w(1, BAG, "A", "v1"), w(2, BAG, "A", "v2", 20)], 2, 2)
check("a busy day cannot stay merged for ever",
      [w(i, BAG, "A", f"v{i}", i * 6) for i in range(6)], 3, 3)
check("different devices on one Wi-Fi count separately",
      [w(i, BAG, f"D{i}", f"v{i}", i) for i in range(5)], 5, 5)
check("older wishes without a code are untouched",
      [w(1, BAG, None, "v1"), w(2, BAG, None, "v2")], 2, 2)
check("a repeat that already has a business offer is kept",
      [w(1, BAG, "A", "v1"), w(2, BAG, "A", "v2", 1)], 2, 1, lambda r: r["id"] == 2)
print("All repeat rules pass.")
