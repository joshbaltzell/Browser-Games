# Customs House — design

A light, turn-based game about what tariffs do to the people in the country that sets them. Working title: **Customs House**. Folder: `games/customs-house/`.

## Why

Josh wants to think through what happens when tariffs are added and then removed, prompted by recent US tariffs going on and then being struck down. **The most important goal is understanding what tariffs actually do.** The game is a teaching toy first; "winning" comes second.

Research basis: `docs/research/2026-11-29-tariff-economics.md` (pass-through, cost per job, retaliation, trade diversion, household cost, removal, economist consensus).

## Goals

- Show clearly who pays for a tariff and when: shoppers, domestic-made prices, protected workers, downstream workers, farmers, the treasury.
- Show the extremes first (no tariffs at all versus very high tariffs on everything), then let the player try their own balanced plan.
- Show what happens when a tariff is **removed**: import prices drop fast, domestic prices stay high longer, supply chains that moved elsewhere stay there, and protected jobs disappear.
- End with a verdict that reflects economist consensus, alongside a panel of economist archetypes who disagree, so it's clear there are several schools of thought.
- Numbers loosely grounded in the research, with a "Where these numbers come from" page.

## Non-goals

- Not a real macro model: no exchange rates, interest rates, or GDP accounting beyond simple totals.
- No real countries, politicians, or parties named in the game. Real studies are named only on the sources page.
- No accounts, saving across devices, or multiplayer.

## Anti-goals (failure even if it works)

- Reads as partisan or preachy. The verdict states the consensus plainly, and the panel shows the real arguments for tariffs fairly.
- Numbers that look precise but can't be traced. Every effect on screen can be explained in a sentence.
- Complexity that hides cause and effect. If the player can't tell what their tariff did, the game failed.

## Constraints

- Single page, runs from `file://` (double-click), no ES modules, no build step. Plain HTML/CSS/JS like the other games.
- Portrait phone playable (390×844, touch), with touch wording on touch devices. Set `play: 'phone'` in `hub.js`.
- Add a hub card in `hub.js`.
- Look: vintage 1930s board-game style (cream card stock, property-deed cards, rubber stamps, engraved-banknote borders, serif display type). It's inspired by that era of board games, **not** a copy of Monopoly: no Monopoly name, mascot, board layout, or trade dress.

## Approaches considered

1. **Turn-based table with deed cards (chosen).** Each product is a deed card with its own tariff dial. One turn = one year. Event cards prompt decisions. Household cards and an annual report show the effects. Everything is on one screen, so cause and effect stay visible.
2. **Board loop.** Move a token around a board of countries and products, and landing triggers decisions. More game-like, but dice randomness muddies what *your* tariff did.
3. **Pure card game.** A policy dilemma each turn, pick an option. Fastest to play, but the weakest feel for the numbers.

Josh picked 1.

## The world

**Home country:** the Commonwealth of Tollandia (the player's country).

**Trading partners** (fictional, loosely shaped like real patterns):

| Partner | Role | Sells to Tollandia | Buys from Tollandia |
|---|---|---|---|
| Eastmark | big low-cost factory exporter | electronics, clothing, steel | grain (big buyer) |
| Norland | close ally, rich | steel, cars | grain |
| Southvale | neighbour, assembly hub | cars, clothing | grain |
| Islevia | small, fast-growing | little at first; gains when trade is diverted | — |

**Products (deed cards):**

| Product | Mostly imported? | Home industry | Notes |
|---|---|---|---|
| Steel | partly | Steel mills (small workforce) | input to cars: steel tariffs raise car costs |
| Cars | partly | Car plants (big workforce, buy steel) | downstream industry |
| Electronics | almost all | almost none | pure price hit, little home industry to protect |
| Clothing | almost all | small | big share of poor households' spending |
| Grain | Tollandia **exports** it | Farms | the retaliation target |

**Tariff controls per deed card:** a rate dial (0 / 10 / 25 / 50 / 100%) and a target switch: **Eastmark only** or **all countries**. Targeting one country causes trade diversion (Islevia and Southvale pick up the business) instead of jobs coming home. Applying it to all countries brings some reshoring but raises prices more.

## The President

Tollandia's head of state is **President Duke Tollbridge**, a comic caricature inspired by Trump (Josh's request): swoop of golden hair, deep orange tan, extra-long red tie, thumbs-up, speaks in superlatives ("The most beautiful tariff anyone has ever seen"). He is never named Trump in the game.

- He opens Act II by pitching tariffs, comments on event cards in speech bubbles, and reacts on the verdict screen (proud or sulking).
- He is the comic voice and pushes for tariffs, but the numbers, the consensus verdict, and the economist panel stay grounded and fair. The satire lives in his lines, not in the model.
- Art is drawn as an exaggerated vintage cartoon, not a photo-like likeness. Image prompts describe the character's traits and never name a real person, since image models refuse or water down real-politician prompts.

## Households (character cards)

Four recurring people, each with an income, a yearly shopping basket, and a job-security meter:

- **The Shopper:** low-income retail worker. Spends heavily on clothing and electronics, so feels price rises most as a share of income.
- **The Steelworker:** protected industry. Gains job security from steel tariffs and loses it suddenly when tariffs are removed.
- **The Car-plant worker:** downstream. Steel tariffs raise their plant's costs, and job security falls.
- **The Farmer:** exporter. Retaliation cuts grain sales, and government aid partly covers the loss (and costs the treasury).

Each card shows yearly change in cost of living ($), change in income ($), and job security (a stamped label: Secure / Uneasy / At Risk / Laid Off).

## Game flow

**Act I: The Extremes (guided, about 2 minutes).** Two auto-played runs of 4 years each, shown side by side as receipts:
- **Free Market:** all tariffs 0%.
- **Fortress:** all tariffs 50% on all countries, with retaliation.

Each run ends with a short "what happened" card in plain words, with a number or two (for example, "Each steel job saved cost shoppers $780,000 a year").

**Act II: Your Plan (8 years, one turn per year).**
- Each turn: adjust deed cards, press **Next Year**, then read the Annual Report.
- **Annual Report:** household cards update. A "**Where your tariff dollar went**" bar splits every $1 of tariff into: paid by foreign sellers (~10%), collected by the treasury, extra kept by domestic producers (higher prices on home-made goods), and lost to everyone (deadweight). This bar is the main teaching device.
- **Event cards are telegrams** (one per year, some with choices):
  - Year 2: Eastmark steel floods in (cheap steel for 3 years helps shoppers and hurts the steel town), and the steel lobby asks for protection.
  - Year 3: Eastmark answers high tariffs with a choice: hold firm (retaliation against grain) or make a deal (drop tariffs, and Eastmark buys more grain). This is tariffs as leverage.
  - Year 4: a farm aid bill.
  - Year 5: a court strikes down tariffs (forced removal; refunds go to importers, not shoppers).
  - Year 6: a new law, and supply chains that moved to Islevia stay there.
  - Year 7: an election-year "keep it or drop it" choice.

  The court event happens in every playthrough, so every player sees a removal.
- **Compared with no tariffs:** each year the game also runs a hidden Tollandia that never set a tariff, so every effect shown is the tariff's own effect, separate from world events like the steel surge.
- Effects use lags: import prices react within the year, domestic prices the next year, and import volumes shift slowly over several years (long-run elasticity is bigger).

**Act III: The Verdict.**
- **The Consensus** (main verdict): a letter grade A to F with a two-line explanation, based on the overall gain or loss to households, weighted toward lower incomes.
- **The Panel:** five fictional economist archetypes, each with an illustrated avatar, a grade for the player's plan, and a one-line reason in their own voice:
  - **The Free-Trader:** prices and efficiency.
  - **The Industrial Strategist:** home production of essentials (steel), leverage won in negotiations.
  - **The Labor Economist:** concentrated local job losses and gains, and who gets hurt.
  - **The Budget Hawk:** revenue collected versus aid paid out, and how heavily the cost falls on poorer households.
  - **The Realist:** retaliation, lobbying, and whether the policy can be undone cleanly.
- A replay button and a "Where these numbers come from" link.
- **The grades are labelled honestly.** The prices, jobs and farm losses are calibrated to research, but the letter grades come from simple point rules the game invented to stand for each school's priorities. The verdict screen says so in plain words, and every grade can show how it was scored.

## Model (simplified, from the research)

Per product, per year:

- **Import price** = world price × (1 + tariff × pass-through). Pass-through is 0.9 (foreign sellers absorb 10%).
- **Domestic-made price** rises toward the import price with a one-year lag, by about 60% of the tariff on that product (washer/dryer evidence).
- **Steel → cars:** a car plant's costs rise with the steel price. Higher car prices mean fewer car sales, and some car-plant jobs move toward At Risk.
- **Volumes:** import demand responds with short-run elasticity 0.8, moving toward 2.0 over about 6 years.
- **Eastmark-only targeting:** 30–70% of the lost Eastmark volume is picked up by other countries within 1–2 years (diversion). Applying to all countries gives a small amount of reshoring.
- **Protected jobs:** gained slowly and in small numbers. Cost per job shown, calibrated to about $650k–$900k a year.
- **Retaliation:** triggered when Eastmark-targeted tariffs average 25% or more (or by an event card). Cuts grain exports 50–75% in year one, offered farm aid around 0.8–1.3× the loss (paid from the treasury).
- **Removal:** import prices drop back within the year. Domestic prices keep a "stickiness" share (default 30%) of their rise for a year, then fade. Diverted supply chains keep half their gain. Protected jobs added since the tariff go to At Risk right away.
- **Household cost:** basket × price changes, with the Shopper's basket weighted toward clothing and electronics. Scaled so a broad 10–15% tariff costs a typical household roughly $1,000 a year.
- **Treasury:** tariff revenue minus farm aid minus any court refunds.

All parameters live in one `PARAMS` object at the top of the code, each with a source comment.

## Art

Generated with the existing `tools/gen-art.js` (OpenAI image API, key already set up in `~/.config/openai/api_key`, cap of 20 images per game). One consistent style: 1930s board-game lithograph, cream paper, limited palette (oxblood, bottle green, mustard, ink black). About 15 images:

- Title screen illustration (customs house, docks, crates).
- President Tollbridge: 3 poses (pitching, proud, sulking).
- 5 economist avatars.
- 4 household portraits.
- 5 deed-card vignettes (steel mill, car plant, electronics, clothing, grain farm).

Card frames, stamps, dials, and borders stay in CSS/SVG. The game still works if an image is missing.

## Left to the builder

- Exact layout of cards, avatars, and stamps.
- Exact event card text and choice effects, within the list above.
- Exact verdict grading formula, as long as broad high tariffs get a poor consensus grade and free trade gets a good one, with the panel's grades reflecting each archetype's priorities.
- Font choices (system serif fallback so it works offline).

## Calls made by Claude (Josh to check)

- Name "Customs House" and the country names.
- Five products and four households as listed.
- Per-product dial plus Eastmark-only / all-countries switch, instead of a full country-by-product grid.
- The court-ruling removal event happens in every playthrough.
- Act I runs automatically (watch, not play).
- 8-year Act II.
