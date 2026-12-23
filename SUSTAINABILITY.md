# Sustainability

This is a plan, not an agreement with anyone. No body has agreed to run Dhafra Asks.

## What it costs to run

| Part | Service | Cost | Limit to watch |
|---|---|---|---|
| Website | GitHub Pages | Free | None for this size |
| Daily updates | GitHub Actions | Free | Scheduled runs can be delayed |
| Storing wishes and offers | Supabase free tier | Free | The project can pause after a period of no activity |
| Tagging, grouping, launch kits | Google AI Studio free tier | Free | Daily quota. Several models are tried in order |
| Ranking | Plain Python | Free | None |

The public board reads static files, so visitors can still see the last published board if an AI service is down.

## Who could run it

Any of these could adopt it without writing code. None has been asked.

- A festival organiser, as a visitor tool beside the festival's own app.
- A chamber of commerce, municipality or tourism office, as a seasonal report of what visitors could not find.
- A youth enterprise programme, as a source of ideas for young people who want to start something.
- A group of tour operators, to share what visitors ask for.

Businesses use the board for free. There are no ads, commissions, listing fees or sale of data, and we do not plan any.

## What still needs a person

| Task | About how often |
|---|---|
| Check that "I could offer this" offers are real, and mark them confirmed | When one arrives |
| Send "tell me when this is offered" notifications by hand | When a wish is fulfilled |
| Have a native speaker review the Arabic launch kits | Once per kit update |
| Keep the free Supabase project active and delete contact details by the stated date | Weekly check |
| Update `opportunities.json` when a tracked opportunity moves, with date and evidence | When it happens |

## Hand-over

1. Fork the repository.
2. Create a free Supabase project and recreate the tables from `supabase/schema.sql`, then run `supabase/repeat-protection.sql`.
3. Add the keys listed in `.env.example` as GitHub secrets.
4. Turn on GitHub Pages for the `docs/` folder.
5. Run the "Update board" workflow.

## Risks and what we would do

| Risk | Response |
|---|---|
| A free tier changes or runs out | The pipeline already tries other models. The board keeps showing the last data. A paid tier or another host can replace any one part |
| Wishes come from a small group | State the sample openly, count different visitors, and widen where the link is shared |
| Spam or personal details in wishes | Personal details are removed locally first, and spam is flagged before anything is shown |
| No one owns it after the hackathon | The builder keeps it running through the judging and finals, and would look for an adopter from the list above |

## After the festival

The festival season ends on 2 Jan 2027, but wishes about camping, farm visits and desert activities are not tied to one event. We would keep collecting, and report by season so that a business can see what visitors asked for before it plans the next one.
