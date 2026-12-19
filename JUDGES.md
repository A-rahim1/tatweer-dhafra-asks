# Judges file: Dhafra Asks (Track 2: Community)

Everything the judges need is on this page, with links. Software project: there is no hardware.

- Live board: https://a-rahim1.github.io/tatweer-dhafra-asks/board.html
- Wish form: https://a-rahim1.github.io/tatweer-dhafra-asks/
- Demo video (3 minutes): https://drive.google.com/file/d/1YVu0l_Zq0hqfK2rMHFTQL-IsF5H4ydOG/view?usp=sharing
- Pitch deck: [deck/dhafra-asks.pdf](deck/dhafra-asks.pdf)
- Evidence from real people and businesses: [evidence/](evidence/README.md)

## 1. What is real and what is not

| Part | Status |
|---|---|
| Wishes on the board | **Real.** Sent by real people through the live form. They came from the builder's own network and from WhatsApp communities beyond it. 36 early wishes carry no visitor number, so the number of people behind them is unknown |
| Visitor numbers | Real. One random number per browser, so one person on two devices counts twice |
| Ranking and the five checks | **Real.** Plain Python. Anyone can recompute it (section 4) |
| Business offers | Real, and self-reported interest, not sales. All 5 so far say the business already offers the service. Each was confirmed with the business in writing |
| Tester sessions | Real. Two user tests and two local business responses, recorded in [evidence/](evidence/README.md) |
| Launch kits | Written by AI from the aggregated wishes. Real output, but early guidance. The Arabic text has not had a native review |
| Journey card (`?demo=1` view) | **Sample.** The "sample view" link shows invented events, each labelled SAMPLE. The normal view shows only dated, evidenced stages |
| Notifications to visitors | Manual. Not automatic |
| Partnership | **None claimed.** A licensed Al Dhafra tour operator reviewed the board, gave written feedback and responded on 3 wishes, and a honey producer responded on 2. Neither is a formal partnership or endorsement. See [partnership/](partnership/README.md) |

## 2. How it works: data flow

```mermaid
flowchart LR
    V["Visitor<br/>phone or laptop"] -->|"wish, place, time,<br/>group, price"| F["Wish form<br/>docs/index.html + app.js"]
    F -->|"insert only"| W[("Supabase: wishes<br/>status = new")]
    B["Local business<br/>docs/board.js"] -->|"I could offer this<br/>already offer / could start"| O[("Supabase: offers")]
    subgraph GH["GitHub Actions, about every 30 minutes"]
      direction TB
      P1["scrub.py<br/>remove phones, emails, links<br/>reject junk"] --> P2["classify.py<br/>AI: translate, tag,<br/>sort into categories"]
      P2 --> P3["build_board.py<br/>AI: group into themes<br/>PLAIN PYTHON: five checks and rank"]
      P3 --> P4["build_kits.py<br/>AI: launch kits<br/>English and Arabic"]
    end
    W --> P1
    O --> P3
    P3 --> D1["docs/data/board.json<br/>public, anonymous"]
    P4 --> D2["docs/data/kits.json"]
    D1 --> BR["Public board<br/>docs/board.html"]
    D2 --> BR
    M["opportunities.json<br/>hand-edited, dated evidence"] --> BR
```

**Structure of the data.** Two tables ([supabase/schema.sql](supabase/schema.sql)): `wishes` (raw text and choices, plus the fields the pipeline adds) and `offers` (a one-way code of the wish, the business type, `verified`, and `offer_kind`). The public key can only insert rows. Raw wishes and contacts are never published: `board.json` holds only the cleaned wish, tags, place, time, group, price band, date, a short one-way visitor code and counts.

## 3. What is new, and where to find it

| What is new | Where to see it |
|---|---|
| **Ranking by evidence, not volume.** A theme earns up to five visible ticks: 5 wishes, 3 different visitors, 2 days, half would pay, 1 business. Eleven wishes from one visitor rank below six wishes from three | Code: [`theme_evidence`](pipeline/build_board.py#L50-L71). On the board: "Themes, ranked by evidence" |
| **AI sorts, code decides.** AI tags and groups wishes, then every field is forced into fixed lists. The rank never comes from an AI | [`classify.py`](pipeline/classify.py#L72-L92) (forced values), [`build_board.py`](pipeline/build_board.py#L50-L71) (rank) |
| **Counting people, not wishes.** A random number made in the browser, one-way hashed before it is published | [`getVisitorId`](docs/app.js#L35), `vh` in [`build_board.py`](pipeline/build_board.py) |
| **Privacy before AI.** Phone numbers, emails, links and handles are removed locally before any AI sees a wish | [`scrub.py`](pipeline/scrub.py) |
| **Two kinds of gap.** A business says "I already offer this" or "I could start". An existing offer means part of the gap is discovery, not supply. This change came from a local operator's feedback | [`count_offers`](pipeline/build_board.py#L102), the offer form in [`board.js`](docs/board.js), [FEEDBACK.md](FEEDBACK.md) |
| **A journey from wish to offer.** Later stages are added by hand, only with a date and evidence | [`opportunities.json`](docs/data/opportunities.json) and the Journey card |
| **A board that does not need live AI.** The page reads static files, so it keeps working if an AI service is down | [`update-board.yml`](.github/workflows/update-board.yml) |

What exists already, and how this differs: [WHAT_EXISTS.md](WHAT_EXISTS.md).

## 4. Technical notes and how to run

**Look at it (no keys).**

    git clone https://github.com/A-rahim1/tatweer-dhafra-asks.git
    cd tatweer-dhafra-asks
    python -m http.server 8000 --directory docs

Open http://localhost:8000/board.html. This shows the real published data.

**Recompute the ranking yourself (no keys, no network).**

    pip install -r requirements.txt
    python pipeline/verify_ranking.py

It rebuilds every theme's five checks from `docs/data/board.json` with the same function the pipeline uses, and prints whether each matches the board.

**Rebuild the data from scratch.** Needs your own free Supabase project (run [supabase/schema.sql](supabase/schema.sql)) and a Google AI Studio key. Copy `.env.example` to `.env`, fill it in, then:

    python pipeline/process_wishes.py
    python pipeline/build_board.py
    python pipeline/build_kits.py

Stack: static HTML, CSS and JavaScript (`docs/`, GitHub Pages), Supabase free tier, Python 3.12 (`pipeline/`), GitHub Actions. Limits and what still needs a person: [SUSTAINABILITY.md](SUSTAINABILITY.md) and the "Honest limits" in the [README](README.md).

## 5. Commit history

The work was built step by step, not in one commit. The history runs from 7 Dec to the submission, with more than 50 commits: the form, the database, the pipeline, the board, the launch kits, the evidence and the features that came from tester and business feedback. Each step is dated in [STATUS.md](STATUS.md).

Commits appear under two names. Both are the same single registered builder: one is the local git name and the other is the GitHub username. The automated board updates are made by the GitHub Actions workflow under the builder's own account (see the last step of [update-board.yml](.github/workflows/update-board.yml)) and change only `docs/data/board.json` and `docs/data/kits.json`.

### Board version and the paused update

The automatic board update is paused after the submission deadline so that the judged version stays fixed. Wishes sent after that are still stored in the database but will not appear on the board until the update is switched on again.

The published board data is the build of 18 Dec, which matches the pitch deck and the demo video. The counts are the same in every build from that day: 61 wishes, 20 visitor numbers and 5 business offers. The AI groups wishes into themes again on each run, so theme names and groupings can differ slightly between builds of the same wishes. A later 19 Dec build is in the commit history. You can recompute any build's ranking with `python pipeline/verify_ranking.py`.

A build on 19 Dec briefly counted 69 wishes because of test wishes sent while recording the demo video. They were deleted from the database, and the later builds are back to 61.

## 6. AI tools

All AI use is listed in [AI_TOOLS.md](AI_TOOLS.md).
