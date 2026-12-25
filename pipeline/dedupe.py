"""Catch quick repeats from the same device, without merging different people in a crowd.

Each new wish carries `same_device`: a private scrambled code of network + basic device
details, made inside the database (supabase/repeat-protection.sql). It is never published.
Phones of the same model on the same Wi-Fi can share a code, so the code alone is not
treated as one person. It only counts when wishes arrive close together.

Within WINDOW of the first wish from a code, in plain code:
  * the same wish (near-identical wording) is counted once;
  * different wishes each count, but as one visitor.
After WINDOW, a new round starts and wishes count normally again.
Wishes without the code are left exactly as they were.
"""
import re
from datetime import datetime, timedelta

SIMILAR = 0.6  # share of meaningful words two cleaned wishes must have in common
WINDOW = timedelta(minutes=10)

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


def when(wish):
    return datetime.fromisoformat(wish["created_at"].replace("Z", "+00:00"))


def drop_repeats(wishes, offer_count=lambda w: 0):
    """wishes: oldest first. Returns (kept wishes, number of repeats left out).

    A wish that already has a business offer is always kept, so an offer is never lost.
    """
    kept, rounds, repeats = [], {}, 0
    for w in wishes:
        code = w.get("same_device")
        if not code:
            kept.append(w)
            continue
        current = rounds.get(code)
        if not current or when(w) - current["start"] > WINDOW:
            current = rounds[code] = {"start": when(w), "wishes": [], "visitor": None}
        earlier = next((k for k in current["wishes"] if same_wish(k["wish_clean"], w["wish_clean"])), None)
        if earlier is not None and not offer_count(w):
            repeats += 1
            # if the repeat asked to be told, keep that request on the wish we count
            if w.get("notify_consent") and w.get("notify_contact") and not earlier.get("notify_contact"):
                earlier.update(notify_consent=True, notify_contact=w["notify_contact"])
            continue
        w = dict(w)
        if w.get("visitor_id"):
            # quick private windows make new numbers: count them as one visitor
            current["visitor"] = current["visitor"] or w["visitor_id"]
            w["visitor_id"] = current["visitor"]
        current["wishes"].append(w)
        kept.append(w)
    return kept, repeats
