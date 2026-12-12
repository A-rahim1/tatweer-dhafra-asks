# Status

Last updated: 10 Dec 2026

## Summary

Dhafra Asks (Track 2). Solo builder. Build phase.

## Milestones

| Date | Milestone | State |
|---|---|---|
| 5 Dec | Check-in 1 | Done |
| 10 Dec | Check-in 2 (repo, plan, first work link) | Done |
| 15 Dec | Milestone 3: working core tested with at least 2 real people (pass/fail) | In progress |
| 19 Dec | Final submission (pass/fail) | To do |

## Build parts

- [x] Part 1: repo, README, wish form prototype, GitHub Pages
- [x] Part 2: Supabase, wishes really save
- [x] Part 3: Python pipeline
  - [x] Gemini client with 6-model fallback
  - [x] Scrub personal data before any AI call
  - [x] Categorise and tag each wish (1 to 3 tags from a fixed list)
  - [x] Group similar wishes into themes and export board data
  - [x] Scheduled automatic run (GitHub Actions, every 30 minutes)
- [ ] Part 4: Demand board for businesses
  - [x] Board with tag lookup, filters, demand bars (design 2.1)
  - [x] "I could offer this" button
  - [x] Launch kits (English and Arabic)
  - [ ] Arabic interface
- [ ] Part 5: real visitors, offer signals, proof collection
- [ ] Part 6: polish, WHAT_EXISTS note, deck, demo video, submission

## What works right now

- Wish form (price per person and per group, anytime option, send another wish)
- Wishes save to a Supabase database
- Pipeline: removes personal details, filters junk, tags each wish with an AI model and a fallback chain, groups wishes into themes
- Public demand board: pick the tags that match your business, filter by place, time, group size and price
- Board data updates automatically through GitHub Actions
- one-page launch kit (English and Arabic) for top wishes.

## Proof tracker (update as it grows)

| Measure | Count |
|---|---|
| Real wishes collected | 22 |
| Real people who tested | 10+ |
| "I could offer this" signals (confirmed) | 0 (0) |
| Local Al Dhafra entities in contact | FILL |

## Outreach log

| Date | Business | Place | Channel | Replied | Screenshot OK | Demo mention OK |
|---|---|---|---|---|---|---|
| 9 Dec | (messages sent to cafes, camps and other businesses) | | | No reply yet | | |

## Known risks

- Wishes come from the builder's own network at first (sampling bias, stated openly).
- Impact on locals is indirect until a local acts on a wish.
- AI tags can vary between runs, so the board shows the cleaned wish next to each tag.
- Offers are self-reported until confirmed.
- Free-tier services have limits, so the design avoids needing a paid server.

## Log

- 7 Dec: chose the Dhafra Asks concept, created the repo, wish form live
- 8 Dec: form updated from first-user feedback (clearer prices, group price, anytime, send another, solo)
- 9 Dec: pipeline scrubs personal data and tags wishes; board with tag lookup live; outreach to local businesses started
- 10 Dec: board redesign (icon facts, demand bars), scheduled GitHub Actions run working, added one-page launch kit (English and Arabic)
- 12 Dec: form v3: optional "why couldn't you find it" and "trip type", anonymous visitor number
- 12 Dec: optional "tell me if someone offers this" on the form, waiting counts on the board