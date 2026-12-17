import hashlib
from db import fetch_offers, fetch_approved

refs = {hashlib.sha256(str(w["id"]).encode()).hexdigest()[:10]: w["wish_clean"]
        for w in fetch_approved() if w.get("wish_clean")}
offers = fetch_offers()
print("offer rows:", len(offers), "| approved wishes:", len(refs))
for o in offers:
    print(o["wish_ref"], "->", refs.get(o["wish_ref"], "NO MATCHING APPROVED WISH"),
          "| confirmed:", o["verified"], "| kind:", o.get("offer_kind", "n/a"))