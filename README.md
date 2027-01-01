<p align="center"><img src="docs/logo.svg" width="96" alt="Dhafra Asks logo"></p>
<h1 align="center">Dhafra Asks</h1>
<p align="center"><b>Know what visitors wished for in Al Dhafra and could not find.</b><br>
A free, anonymous wish board that turns visitor wishes into ranked evidence local businesses can act on.</p>
<p align="center">Tatweer Hackathon Edition 2 &middot; Track 2: Community (From visitors to opportunity)</p>
<p align="center">
<a href="https://a-rahim1.github.io/tatweer-dhafra-asks/board.html"><img src="https://img.shields.io/badge/LIVE%20BOARD-1F4A37?style=for-the-badge" alt="LIVE BOARD"></a>
<a href="https://a-rahim1.github.io/tatweer-dhafra-asks/"><img src="https://img.shields.io/badge/WISH%20FORM-A84A21?style=for-the-badge" alt="WISH FORM"></a>
<a href="https://drive.google.com/file/d/1YVu0l_Zq0hqfK2rMHFTQL-IsF5H4ydOG/view?usp=sharing"><img src="https://img.shields.io/badge/DEMO%20VIDEO-2A1F17?style=for-the-badge" alt="DEMO VIDEO"></a>
<a href="deck/dhafra-asks.pdf"><img src="https://img.shields.io/badge/PITCH%20DECK-A84A21?style=for-the-badge" alt="PITCH DECK"></a>
<a href="JUDGES.md"><img src="https://img.shields.io/badge/JUDGES%20FILE-6B5A3A?style=for-the-badge" alt="JUDGES FILE"></a>
<a href="evidence/README.md"><img src="https://img.shields.io/badge/EVIDENCE-1F4A37?style=for-the-badge" alt="EVIDENCE"></a>
</p>
<p align="center">English and Arabic launch kits</p>

| 65 | 24 | 5 | 4 | Free |
|:---:|:---:|:---:|:---:|:---:|
| wishes | visitor numbers | business offers | testers and businesses | open source, free hosting |

<p align="center"><sub>Data as of 23 Dec 2026. Early data, partly from the builder's own network. Offers show interest, not sales. No formal partnership is claimed.</sub></p>

**How it works:** a visitor sends a wish in 15 seconds (no login, no name) &rarr; personal details are removed before any AI sees it &rarr; AI sorts wishes into themes, then plain Python ranks each theme on five visible checks &rarr; a business filters by what it does, reads a launch kit and answers "I already offer this" or "I could start offering it".

**For judges, start with [JUDGES.md](JUDGES.md):** what is real, the data-flow diagram, what is new and where in the code, and how to run it.

More links: [sample view](https://a-rahim1.github.io/tatweer-dhafra-asks/board.html?demo=1) (invented journey events, clearly labelled) &middot; [STATUS.md](STATUS.md) &middot; [FEEDBACK.md](FEEDBACK.md) &middot; [WHAT_EXISTS.md](WHAT_EXISTS.md) &middot; [SUSTAINABILITY.md](SUSTAINABILITY.md) &middot; [AI_TOOLS.md](AI_TOOLS.md)

## Changes since 19 December

Dhafra Asks was announced as a Track 2 top 10 finalist on 21 December. Since the submission (git tag `submission-19-dec`):

- **Repeat protection.** The same wish from what looks like the same device and network, sent within 10 minutes, is counted once, including from a private window or another browser. Different wishes in that time count as one visitor. The 10-minute limit (25 Dec) avoids merging different people who use similar phones on shared Wi-Fi. Code: [`pipeline/dedupe.py`](pipeline/dedupe.py) and [`supabase/repeat-protection.sql`](supabase/repeat-protection.sql). Tests: `python pipeline/test_dedupe.py`.
- **Stricter junk filter** (24 Dec). The AI is told to reject demands for unrelated free goods, impossible requests and jokes, while keeping sincere complaints about price or public services.
- **Separate list for public bodies** (24 Dec). Wishes a business probably cannot meet are shown apart from the ranked themes, so wish counts on the board can be a little lower than the number collected. The AI's split was checked by hand and corrections are made in the database.
- **Launch kits with local steps** (24 Dec). Each kit now shows licensing and funding steps written and sourced by hand in [`docs/data/routes.json`](docs/data/routes.json). The AI writes only the idea, and Arabic text containing Latin letters is rejected.
- **Clearer confirmation.** After sending, the form now says the wish is saved, when it should appear, and links to the board.
- **Board updates switched back on** (23 Dec). On 23 Dec the board showed 66 wishes, 24 visitor numbers and 5 business offers, compared with 61, 20 and 5 at submission.

## Judges guide

One file has everything in one place: **[JUDGES.md](JUDGES.md)**. It has a real-versus-sample table, the data-flow diagram, what is new with links to the code, and how to run and recompute the ranking. The table below points to the same material by criterion.

| Criterion | Where to look |
|---|---|
| Novelty | [WHAT_EXISTS.md](WHAT_EXISTS.md), including the closest tool we found. Then "The idea" below. |
| Proof | The [live board](https://a-rahim1.github.io/tatweer-dhafra-asks/board.html), the proof tracker in [STATUS.md](STATUS.md), tester and business records in [evidence/](evidence/README.md), code in `docs/` and `pipeline/`. |
| Impact on Al Dhafra | "Who gains" below, the launch kits on the board, and the local business feedback in [evidence/](evidence/README.md). |
| Sustainability | [SUSTAINABILITY.md](SUSTAINABILITY.md) |
| Partnership bonus | [partnership/README.md](partnership/README.md), which links to the evidence. No formal partnership or endorsement is claimed. |

Fastest route: open the [board](https://a-rahim1.github.io/tatweer-dhafra-asks/board.html) (the bar at the top jumps between sections), read the [ranked themes](https://a-rahim1.github.io/tatweer-dhafra-asks/board.html#sec-themes), open one [launch kit](https://a-rahim1.github.io/tatweer-dhafra-asks/board.html#kits-card), then open [evidence/](evidence/README.md). The "sample view" link on the board shows invented journey events and is labelled as such. AI use is listed in [AI_TOOLS.md](AI_TOOLS.md).

## The problem

Al Dhafra receives huge numbers of visitors. The Liwa International Festival 2026 reported more than 700,000 visitors over 23 days ([WAM](https://www.wam.ae/en/article/bywhjcw-liwa-international-festival-2026-welcomes-over)). The next edition runs 11 December 2026 to 2 January 2027. Most of the value of those visits leaves when the visitors do.

Offers for visitors are usually decided from the supply side: what operators and organisers choose to provide. As far as we could find, visitors' unmet wishes rarely reach the families and young people of Al Dhafra who could serve them (see [WHAT_EXISTS.md](WHAT_EXISTS.md)).

## The idea

Dhafra Asks flips the direction. It starts from what visitors cannot find, and ends with something a local person can act on.

1. **Wish:** a visitor completes "I wish I could..." in about 15 seconds. No login, no name.
2. **Sort:** a Python pipeline removes personal details, then a free AI model rewrites each wish in English, gives it 1 to 3 tags (for example farm visits, camping, tour guide) and groups similar wishes into themes.
3. **Rank by evidence:** each theme is checked against five visible questions (below). Place, time of day and group size are shown to help decisions but are not part of the rank.
4. **Act:** a business picks the tags that match what it does and sees matching wishes, a snapshot of when, where and at what price, a when-and-where grid, launch kits in English and Arabic, and can tap "I could offer this", saying whether it already offers the service or could start it.
5. **Follow the journey:** three tracked opportunities show how far each has really come, from identified to fulfilled. Early stages update from the data. Later stages are added by hand only with real evidence and a date.

### How themes are ranked

A theme meets a check if:
- it has at least 5 wishes;
- the wishes come from at least 3 different visitors (only wishes sent since 12 December carry an anonymous visitor number, so earlier wishes cannot be counted as separate people);
- it has been seen on at least 2 different days;
- at least half of its wishes say the visitor would pay something (a price above free; "Free only" and "Not sure" do not count);
- at least 1 business tapped "I could offer this".

Themes are ordered by checks met, then different visitors, then wishes. 0 to 2 checks: early signal. 3 to 4: emerging. All 5: strong. The labels describe how well supported a theme is in a small dataset. They are not market-size estimates or forecasts.

## Who gains

- Families, farms, small businesses and young people in Al Dhafra who want to start or extend something, with evidence of what visitors asked for instead of guesswork.
- Visitors, whose wishes can become real services, and who can optionally ask to be told when one does.

## How it works

- `docs/`: the website (HTML, CSS, JavaScript), served by GitHub Pages.
- Supabase (free tier): stores wishes and offers. The public key can only add rows. Raw wishes are never public.
- `pipeline/`: Python scripts (scrub personal data, tag, group, rank, write launch kits), using Gemini models from Google AI Studio's free tier with a model fallback chain.
- GitHub Actions: about every 30 minutes (GitHub may delay scheduled runs) a workflow runs the pipeline and commits the updated `docs/data/board.json` and `docs/data/kits.json` under the builder's own GitHub account. These files hold only cleaned, anonymous data.
- `docs/data/opportunities.json`: the hand-edited list of tracked opportunities. Each later stage needs a date and evidence (kept in `evidence/` only with the business's permission). Git history shows when each was added.

## Data and privacy

- No accounts. Wishes do not ask for a name, phone number or email, and the form tells visitors not to write any.
- Personal details that slip into a wish (phone numbers, emails, links, handles) are removed locally before any AI sees the text. Raw wishes stay private.
- Each wish carries a random anonymous number made in the visitor's browser, only so one person's wishes are not counted as many visitors. It is not linked to a name, phone or account. The public data file contains only a one-way short code derived from it.
- To limit repeats, the database also makes a scrambled code from the network address and basic device details (system, screen size, time zone) with a private random secret. The details are not stored, the code is never published, and it will be deleted by 15 January 2027.
- Two optional questions (why the wish could not be fulfilled, and trip type) store no personal detail.
- Optional notification: a visitor can leave a WhatsApp number or email, with an explicit tick box, to be told once if their wish becomes available. It is private, never published, never shared with businesses, never stored in this repository, and will be deleted by 15 January 2027. Only the number of people waiting appears on the board. Notifications are sent by hand.
- Businesses using "I could offer this" can leave an optional contact with a consent tick. It is private and deleted by the same date.

## What exists already, and how this differs

See [WHAT_EXISTS.md](WHAT_EXISTS.md).

## AI tools used

See [AI_TOOLS.md](AI_TOOLS.md). AI never decides the ranking: that is plain, rule-based Python. AI output is checked against fixed lists before it is used, and the board never needs a live AI call.

## Sustainability

It runs on free tiers at no cost, the code is open source, and the board never needs a live AI call. Who could run it, what still needs a person and what could go wrong are in [SUSTAINABILITY.md](SUSTAINABILITY.md). Adoption by a local body is a plan, not an agreement with anyone.

## Local engagement

- **Rub' Al Khali Desert Tourism LLC**, a licensed tour operator in Al Dhafra, reviewed the board, gave written feedback and responded on 3 wishes. [Record](evidence/rub-al-khali/README.md)
- **A local honey producer** responded on 2 wishes. Permission to publish its name is pending. [Record](evidence/honey-producer/README.md)

Neither is a formal partnership or endorsement. Two user tests are recorded in [evidence/](evidence/README.md).

## Honest limits

- Early wishes came from the builder's own network and are not a representative sample. A few people sent many wishes, and wishes before 12 December cannot be counted by person.
- Repeat protection is a safeguard, not identity checking. Another device or network still counts again. Identical devices on one network that send the same wish within 10 minutes are counted once. Someone who waits longer can repeat. Differently worded versions of one wish may not be caught. Wishes sent before it was added are unchanged.
- Evidence tiers describe how well supported a theme is, not how big the market is.
- Offers sent before 18 Dec do not say whether the business already offers the service or could start it, so they show as unspecified.
- "I could offer this" offers are self-reported interest, not sales or commitments. "Confirmed" means a person at the business confirmed in writing.
- AI tags and themes can vary between runs, so the board shows the cleaned wish next to its tags.
- Launch kits are written by an AI from aggregated wish data only, with prices limited to bands seen in that data. They are early guidance, not business or legal advice, and the Arabic text needs native review.
- Notifications are manual. Automatic sending would need a verified channel and is part of the post-hackathon plan.

## Run it yourself

Website only:

    git clone https://github.com/A-rahim1/tatweer-dhafra-asks.git
    cd tatweer-dhafra-asks
    python -m http.server 8000 --directory docs

Then open http://localhost:8000

Check the repeat rules: `python pipeline/test_dedupe.py`

Recompute the ranking from the public data (no keys needed): `python pipeline/verify_ranking.py`

Pipeline (needs your own free Supabase project, set up with `supabase/schema.sql` then `supabase/repeat-protection.sql`, and a Google AI Studio key; copy `.env.example` to `.env` and fill it in):

    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
    python pipeline/process_wishes.py
    python pipeline/build_board.py
    python pipeline/build_kits.py

## Repository map

- `docs/`: website and public data files
- `pipeline/`: Python pipeline
- `.github/workflows/update-board.yml`: scheduled board update
- `STATUS.md`, `FEEDBACK.md`, `WHAT_EXISTS.md`, `AI_TOOLS.md`: documentation and evidence
- `JUDGES.md`: one-file guide for judges
- `deck/`: the pitch deck (PDF)
- `supabase/`: database structure and the offer-kind migration
- `evidence/`: tester and business records, one folder each
- `partnership/`: summary of local business engagement

