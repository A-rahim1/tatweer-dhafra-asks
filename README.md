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
2. **Cluster and rank:** a Python pipeline with a free AI model groups similar wishes and scores them by demand, price willingness, place and time of day.
3. **Opportunity Board:** locals see ranked, evidence-backed opportunities, each with a one-page launch kit (English and Arabic).
4. **Validate:** top opportunities get a "reserve interest" button, so intent is measured before anyone invests.

## Who gains

- Families, farms and young people in Al Dhafra who want to start or extend something, with demand evidence instead of guesswork.
- Visitors, whose wishes can become real services.

## What exists already, and how this differs

(To be completed before final submission. See [WHAT_EXISTS.md](WHAT_EXISTS.md).)

## How it works (architecture)

- `docs/` : the website (HTML, CSS, JavaScript), served by GitHub Pages
- Supabase (free tier): stores anonymous wishes (planned, Part 2)
- `pipeline/` : Python scripts for cleaning, clustering, scoring and launch kits (planned, Part 3)
- GitHub Actions: re-runs the pipeline on a schedule (planned)

## Run locally

    git clone https://github.com/A-rahim1/tatweer-dhafra-asks.git
    cd tatweer-dhafra-asks
    python -m http.server 8000 --directory docs

Then open http://localhost:8000

## Data and privacy

- No accounts. We do not ask for names, phone numbers or emails.
- Wishes are anonymous free text plus place, time of day, group size and price band.
- Wishes are filtered for personal details before anything is shown publicly.

## AI tools used

See [AI_TOOLS.md](AI_TOOLS.md).

## Honest limits

- Early wishes come from the builder's own network of visitors and are not a representative sample.
- Demand scores are indicative, not forecasts.
- "Reserve interest" measures intent, not sales.

## Partnership
(To be added)

