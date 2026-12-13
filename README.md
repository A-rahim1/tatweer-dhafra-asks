# Dhafra Asks

**Tatweer Hackathon Edition 2, Track 2: Community (From visitors to opportunity)**

Live site: https://a-rahim1.github.io/tatweer-dhafra-asks/
Status and progress log: see [STATUS.md](STATUS.md)

## The problem

Al Dhafra receives huge numbers of visitors. The Liwa International Festival 2026 reported more than 700,000 visitors over 23 days ([WAM](https://www.wam.ae/en/article/bywhjcw-liwa-international-festival-2026-welcomes-over)). The next edition runs 11 December 2026 to 2 January 2027. Most of the value of those visits leaves when the visitors do.

Today, services and experiences for visitors are decided from the supply side: what operators and organisers choose to offer. Visitors' unmet wishes are invisible to the families and young people of Al Dhafra who could serve them.

## The idea

Dhafra Asks flips the direction. Visitors tell us what they wish they could do, buy or see in Al Dhafra and could not find. We turn those wishes into evidence for the people of Al Dhafra.

1. **Wish:** a visitor completes "I wish I could..." in about 15 seconds. No login, no personal data.
2. **Cluster and rank:** a Python pipeline with a free AI model tags each wish and groups similar wishes into themes. Each theme is then checked against five transparent questions (at least 5 wishes, at least 3 different visitors, seen on at least 2 days, a price on at least half of the wishes, and at least 1 business showing interest). Themes are ordered by how many they meet, labelled early signal, emerging or strong. Place, time of day and group size are shown as supporting information and are not part of the rank. The labels describe evidence in a small dataset, not market size.
3. **Opportunity Board:** locals see ranked, evidence-backed opportunities, each with a one-page launch kit (English and Arabic).
4. **Respond:** businesses can tap "I could offer this" on a wish. These offers are self-reported interest signals, shown as "not yet confirmed" until the builder confirms them with the business.

## Who gains

- Families, farms and young people in Al Dhafra who want to start or extend something, with demand evidence instead of guesswork.
- Visitors, whose wishes can become real services.

## What exists already, and how this differs

(To be completed before final submission. See [WHAT_EXISTS.md](WHAT_EXISTS.md).)

## How it works (architecture)

- `docs/` : the website (HTML, CSS, JavaScript), served by GitHub Pages
- Supabase (free tier): stores anonymous wishes (planned, Part 2)
- `pipeline/` : Python scripts for cleaning, clustering, scoring and launch kits (planned, Part 3)
- `docs/data/opportunities.json`: a hand-edited list of tracked opportunities (defined by tags). The first two journey stages update from the data. Later stages (contacted, pilot planned, available, fulfilled) are added by hand only with real evidence and a date, kept in `partnership/`. Git history shows when each was added. `board.html?demo=1` shows a clearly labelled sample for demonstration only.
- GitHub Actions: re-runs the pipeline on a schedule (live)

## Run locally

    git clone https://github.com/A-rahim1/tatweer-dhafra-asks.git
    cd tatweer-dhafra-asks
    python -m http.server 8000 --directory docs

Then open http://localhost:8000

## Data and privacy

- No accounts. We do not ask for names, phone numbers or emails.
- Wishes are anonymous free text plus place, time of day, group size and price band.
- Wishes are filtered for personal details before anything is shown publicly.
- The "I could offer this" form has an optional contact field with a consent tick box. It is private, never published, never put in this repository, used only to confirm a business. Business contact details are likewise private.
- Each wish is stored with a random anonymous number generated in the visitor's browser, only so one person's wishes are not counted as many visitors. It is not linked to a name, phone number or account. Two optional questions (why the wish could not be fulfilled, and trip type) are stored without any personal detail. The public data file only contains a one-way short code derived from that number, used to count different visitors; the number itself is never published.
- Optional notification: a visitor can leave a WhatsApp number or email, with an explicit tick box, to be told once if their wish becomes available. It is stored privately, never published, never shared with businesses, never put in this repository, and will be deleted by [DATE YOU WILL KEEP, e.g. 15 January 2027]. Only the number of people waiting is shown on the board. Notifications are sent by hand in this MVP.

## AI tools used

See [AI_TOOLS.md](AI_TOOLS.md).

## Honest limits

- Early wishes come from the builder's own network of visitors and are not a representative sample.
- Demand scores are indicative, not forecasts.
- "I could offer this" offers are self-reported interest signals, not sales or commitments, until confirmed.
- Launch kits are written by an AI from aggregated wish data only, with prices limited to bands seen in that data. They are early guidance, not business or legal advice, and the Arabic text needs native review.
- Notifications are manual. Automatic sending would need a verified channel and is part of the post-hackathon plan.
- "Confirmed" means a person at the business confirmed in writing. Offers submitted through the board stay "unconfirmed" until then. Contacts made by the builder are recorded separately as dated events.

## Partnership
(To be added)

