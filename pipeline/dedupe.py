"""Count repeats of the same wish from the same device once.

Each new wish carries `same_device`: a private scrambled code of network + basic device
details, made inside the database (supabase/repeat-protection.sql). It is never published.

Rules, in plain code:
  * Same device, same wish (near-identical wording)  -> counted once.
  * Same device, different wishes                    -> each wish counts, one visitor.
  * Different devices                                -> counted separately.
Wishes without the code (sent before this was added) are left exactly as they were.
"""
import re

SIMILAR = 0.6  # share of meaningful words two cleaned wishes must have in common

STOP = set("a an and at be book can could do for from get go have i in is it like my of on or "
           "some someone somewhere the to want wish with would".split())


def words(text):
    found = re.findall(r"[^\W_]+", (text or "").lower())
    # crude plural stripping, so "bags" matches "bag"
    return {w[:-1] if len(w) > 3 and w.endswith("s") else w for w in found if w not in STOP}


def same_wish(a, b):
    x, y = words(a), words(b)
    if not x or not y:
        return (a or "").strip().lower() == (b or "").strip().lower()
    return len(x & y) / len(x | y) >= SIMILAR


def drop_repeats(wishes, offer_count=lambda w: 0):
    """wishes: oldest first. Returns (kept wishes, number of repeats left out).

    A wish that already has a business offer is always kept, so an offer is never lost.
    """
    kept, seen, visitor_of, repeats = [], {}, {}, 0
    for w in wishes:
        code = w.get("same_device")
        if not code:
            kept.append(w)
            continue
        earlier = next((k for k in seen.get(code, []) if same_wish(k["wish_clean"], w["wish_clean"])), None)
        if earlier is not None and not offer_count(w):
            repeats += 1
            # if the repeat asked to be told, keep that request on the wish we count
            if w.get("notify_consent") and w.get("notify_contact") and not earlier.get("notify_contact"):
                earlier.update(notify_consent=True, notify_contact=w["notify_contact"])
            continue
        w = dict(w)
        if w.get("visitor_id"):
            # one device = one visitor, even if a private window made a new number
            w["visitor_id"] = visitor_of.setdefault(code, w["visitor_id"])
        seen.setdefault(code, []).append(w)
        kept.append(w)
    return kept, repeats
