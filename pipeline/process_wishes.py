import os
import sys
from datetime import datetime, timezone
from db import fetch_new_wishes, update_wish
from scrub import scrub, is_junk
from classify import classify_batch

BATCH = 15
DRY = "--dry" in sys.argv  # dry run: show results, save nothing
CI = bool(os.environ.get("CI"))  # GitHub Actions sets this=


def now():
    return datetime.now(timezone.utc).isoformat()


def save(wish_id, fields):
    if DRY:
        return
    update_wish(wish_id, fields)


def main():
    wishes = fetch_new_wishes()
    print(f"{len(wishes)} new wishes" + (" (DRY RUN, nothing is saved)" if DRY else ""))

    ready = []
    for w in wishes:
        text = scrub(w["wish"])
        if is_junk(text):
            if not CI:
                print(f"  junk -> rejected: {text[:40]!r}")
            save(w["id"], {"status": "rejected", "flag": "spam", "processed_at": now()})
            continue
        ready.append({"id": w["id"], "text": text, "place": w["place"], "time_of_day": w["time_of_day"]})

    for i in range(0, len(ready), BATCH):
        batch = ready[i:i + BATCH]
        try:
            results = classify_batch(batch)
        except Exception as err:
            print("  batch failed, will be retried on the next run:", err)
            continue
        for item in batch:
            fields = results.get(item["id"])
            if not fields:
                continue  # stays "new", so the next run tries again
            fields["wish_clean"] = scrub(fields["wish_clean"])
            fields["status"] = "approved" if fields["flag"] == "ok" else "rejected"
            fields["processed_at"] = now()
            if not CI:
                print(f"  {item['text'][:45]!r} -> {fields['category']} / "
                      f"{', '.join(fields['tags'])} / {fields['flag']}")
            save(item["id"], fields)
    print("Done.")


if __name__ == "__main__":
    main()