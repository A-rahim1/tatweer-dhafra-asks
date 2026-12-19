"""Check the published ranking without any keys or network.

Reads docs/data/board.json (the public, cleaned data) and recomputes each theme's five checks
with the same function the real pipeline uses (theme_evidence in build_board.py).
Prints one line per theme and says whether it matches what the board shows.

Run from the repository root:   python pipeline/verify_ranking.py
"""
import json
import os
import sys
from pathlib import Path

# build_board.py reads these at import time. They are not used here, nothing is sent anywhere.
for name in ("GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_KEY"):
    os.environ.setdefault(name, "unused")

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_board import theme_evidence  # noqa: E402

BOARD = Path(__file__).resolve().parent.parent / "docs" / "data" / "board.json"
FIELDS = ("met", "evidence", "visitors", "days", "priced", "checks")


def main():
    board = json.loads(BOARD.read_text(encoding="utf-8"))
    wishes = board["wishes"]
    bad = 0
    print(f"{len(wishes)} wishes, {len(board['themes'])} themes, built {board['generated_at']}\n")
    print(f"{'checks':<7}{'label':<14}{'wishes':<8}{'visitors':<10}{'days':<6}theme")
    for theme in board["themes"]:
        members = [w for w in wishes if w["theme"] == theme["title"]]
        again = theme_evidence(members)
        same = len(members) == theme["count"] and all(again[f] == theme[f] for f in FIELDS)
        bad += not same
        print(f"{again['met']} of 5  {again['evidence']:<14}{len(members):<8}{again['visitors']:<10}"
              f"{again['days']:<6}{theme['title']}{'' if same else '   <-- DIFFERENT FROM BOARD'}")
    print("\nAll themes reproduce from the public data." if not bad else f"\n{bad} theme(s) differ.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
