# Status

Last updated: 23 Dec 2026

## Summary

Dhafra Asks (Track 2). Solo builder. Top 10 finalist, preparing for the demo day on 26 Dec.

## Milestones

| Date | Milestone | State |
|---|---|---|
| 5 Dec | Check-in 1 | Done |
| 10 Dec | Check-in 2 (repo, plan, first work link) | Done |
| 15 Dec | Milestone 3: working core tested with at least 2 real people (pass/fail) | Done |
| 19 Dec | Final submission (pass/fail) | Done |
| 21 Dec | Track 2 top 10 announced | Done |
| 26 Dec | Demo day, Liwa | To do |

## Build parts

- [x] Part 1: repo, README, wish form, GitHub Pages
- [x] Part 2: Supabase, wishes really save
- [x] Part 3: Python pipeline (scrub, tag, group, evidence tiers, scheduled GitHub Actions run)
- [x] Part 4: Demand board for businesses
  - [x] Tag lookup, filters, details or one-line view with paging
  - [x] Snapshot for the chosen tags (peak time, main place, price, visitors counted, gap type)
  - [x] Themes ranked by five visible evidence checks, with a "how this is ranked" note
  - [x] "I could offer this" with unconfirmed and confirmed counts
  - [x] Launch kits (English and Arabic)
  - [x] Opportunity journey card (three tracked opportunities, sample mode)
  - [x] Optional "tell me if someone offers this" box, only the number waiting is shown
  - [x] When and where heatmap
  - [ ] Arabic interface (not built)
- [x] Part 5: more real visitors, journey evidence, proof collection
- [x] Part 6: polish, WHAT_EXISTS, AI_TOOLS, deck, demo video, submission

## What works right now

- Wish form with optional questions (why it could not be found, trip type, notification contact) and an anonymous visitor number
- Wishes save to Supabase; the pipeline scrubs personal details, tags and groups them
- Public board updates automatically through GitHub Actions
- Businesses can pick their tags and see matching wishes, respond with "I could offer this", and read launch kits

## Proof tracker

| Measure | Count | How it is counted |
|---|---|---|
| Wishes counted (approved) | 66 | Passed the privacy and spam filter, as of the 23 Dec 18:14 UAE board update |
| Different visitor numbers | 24 | From 30 wishes that carry a number |
| Wishes without a visitor number | 36 | The number of people behind them is unknown |
| Testers who used the board and gave written feedback | 2 | See [evidence/](evidence/README.md) |
| Where the link was shared | 6 WhatsApp communities and 15+ direct messages | Names withheld; the number of members who saw it is not known |
| "I could offer this" signals (confirmed) | 5 (5) | Confirmed means a person at the business confirmed in writing |
| Local businesses engaged | 2 | Rub' Al Khali Desert Tourism LLC and a local honey producer |

## Outreach log

 
| Date | Business | Place | Channel | Replied | Screenshot OK | Demo mention OK |
|---|---|---|---|---|---|---|
| 9 Dec | Cafes, camps and other businesses (generic message) | Al Dhafra | Instagram, LinkedIn, Email | No reply yet | | |
| 12 to 13 Dec | Local honey producer (name withheld until permission) | to confirm | WhatsApp | Yes: automated assistant first, then a person; submitted 2 offers on the board. Follow-up sent | Pending(name withheld) | Pending (name withheld) |
| 12 Dec | Rub' Al Khali Desert Tourism LLC (licensed tour operator) | Al Dhafra | WhatsApp | Yes: two written replies on 12 and 13 Dec, reviewed the board, submitted 3 offers | OK| OK |

## Known risks

- Wishes come from the builder's own network at first, so a few people sent many wishes (sampling bias, stated openly). Different visitors are counted only for wishes sent since 12 Dec.
- Impact on locals is indirect until a business acts on a wish.
- AI tags and themes can vary between runs, so the board shows the cleaned wish next to each tag.
- "Confirmed" means a person at the business confirmed in writing. Everything else is unconfirmed.
- Notifications to visitors are sent by hand in this MVP; contact details are private and deleted by the stated date.
- Free-tier services have limits, so the design avoids needing a paid server.

## Log

- 7 Dec: chose the Dhafra Asks concept, created the repo, wish form live
- 8 Dec: form updated from first-user feedback (prices, group price, anytime, send another, solo)
- 9 Dec: pipeline scrubs and tags wishes; board with tag lookup live; outreach started
- 10 Dec: board redesign, scheduled GitHub Actions run, launch kits
- 12 Dec: form v3 (anonymous visitor number, optional questions), snapshot tiles, evidence tiers
- 12-13 Dec: journey card and sample mode, optional notification box; first local business engaged (WhatsApp); follow-up sent.
- 13 Dec : Heatmap for wishes When and where is added
- 14-15 Dec: second tester session; evidence organised into one folder per source
- 18 Dec: ranking explained with thresholds and checks met; offers split into "already offer" and "could start"; judges guide, SUSTAINABILITY.md and closest-tool comparison added
- 18 Dec: board gets a jump bar, an at-a-glance card, folding sections, a themes limit and a phone layout fix
- 18 Dec: logo and favicon added
- 19 Dec: JUDGES.md, database schema file and a keyless ranking check added; final submission prepared
- 21 Dec: announced as a Track 2 top 10 finalist
- 21-22 Dec: Link shared across more whatsapp communities
- 23 Dec: board updates switched back on; repeat protection and a clearer form confirmation added.
