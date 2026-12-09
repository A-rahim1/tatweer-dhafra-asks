# Status

Last updated: 9 Dec 2026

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
- [ ] Part 3: Python pipeline (in progress)
  - [x] Gemini client with 6-model fallback
  - [x] Scrub personal data before any AI call
  - [x] Categorise and tag each wish (1 to 3 tags from a fixed list)
  - [X] Group similar wishes into themes and export board data
  - [ ] Scheduled automatic run
- [x] Part 4: Demand board for businesses (look up wishes by tag), launch kits, Arabic
- [ ] Part 5: real visitors, reserve-interest test, proof collection
- [ ] Part 6: polish, WHAT_EXISTS note, deck, demo video, submission

## What works right now

- Wish form (price per person and per group, anytime option, send another wish)
- Wishes save to a Supabase database
- Pipeline: removes personal details, filters junk, tags each wish with an AI model and a fallback chain
- Group wishes and export the board data 

## Proof tracker (update as it grows)

| Measure | Count |
|---|---|
| Real wishes collected | 21 |
| Real people who tested | 10+ |
| Reserve-interest taps | 0 |
| Local Al Dhafra entities in contact | 0 |

## Outreach log

| Date | Business | Place | Channel | Replied | Screenshot OK | Demo mention OK |
|---|---|---|---|---|---|---|

## Known risks

- Wishes come from the builder's own network at first (sampling bias, stated openly).
- Impact on locals is indirect until a local acts on a wish.
- AI tags can vary between runs, so the board shows the cleaned wish next to each tag.
- Free-tier services have limits, so the design avoids needing a paid server.

## Log

- 7 Dec: chose the Dhafra Asks concept, created the repo, wish form live
- 8 Dec: form updated from first-user feedback (clearer prices, group price, anytime, send another, solo)
- 9 Dec: pipeline reads wishes, scrubs personal data and tags them
- 10 Dec: Website UI redesigned to create Al Dhafra vibe.