# Customs House: see it, bet on it, feel it (design v3)

This is a follow-up to `2026-11-29-customs-house-design.md` and `2026-12-02-customs-house-chapters-design.md`. Branch: `customs-house-economy`. It was cut from `customs-house` and will target main once PR #25 is merged, so it is not stacked. Version 3 folds in the mockup rounds, Josh's nine picks, his go-ahead for new art, and three critique rounds. The last was by a fresh reviewer.

## Why

Josh played the chapters build and asked for:

1. **Charts.** Show how much is imported and bought, plus home jobs, and show the change when he sets a tariff.
2. **An honest home-competitor trade-off.** Taxing an import should let the home competitor sell more and hire. Show that, with its price.
3. **The ripple.** What a family loses or gains on prices changes what it spends everywhere else.
4. **Controls.** Product tabs, draggable rates, and a way to set both a flat tariff and a targeted one.
5. **Whether home prices come down over time.** Mostly not. The exception is a young industry.
6. **Easier to understand, more interesting, more fun, better designed.** New or replaced images are fine.

Josh chose to keep the game fictional and borrow ideas from KITE, with no KITE code or data. The first mockup (`games/customs-house/dev/mockup-charts.html`, throwaway) was accurate but read like a dashboard.

## Goals, non-goals, anti-goals

- **Goals:**
  - A new player is dragging a dial within 10 seconds.
  - After each chapter, the player can say in one sentence what the picture showed.
  - Your Plan feels like a game with a goal.
  - Every number traces to the model.
  - The game is honest in both directions.
- **Non-goals:** real countries or data; a trade-model solver; changing the economists' grade formulas.
- **Anti-goals:**
  - a dashboard
  - a picture whose scale flatters or exaggerates
  - a loss shown without the returned revenue, or a gain shown without its price
  - a ledger that reads as rigged
  - overselling small whole-economy effects
  - more reading per year than today

## The first 60 seconds

Today the path is title, chapter list, promise modal, board, tap, report: four reads before the first touch. In the new flow:

- **Play drops the player straight onto the chapter 1 board.** Tollbridge's promise is in his speech bubble.
- **The first touch is the bet** (see below). The second is the clothing slider, with the price tag repricing live.
- **The chapter list appears after chapter 1.** Returning players land on it.

## The one-screen rule

The board has three zones and nothing else: **dials**, **one picture with one live sentence**, and **the people**. Everything else is sequential (telegram, then Gazette) or one tap away (the full report).

**On a phone,** the active tab's sliders sit in a bottom sheet capped at about 35% of the height. The tab switcher is in the sheet header, so the picture never scrolls away while the player drags.

## Dials

- **Product tabs:** Steel, Cars, Electronics, Clothing. Each has two sliders, 0–100% in 5% steps: **On all countries** and **Extra on Eastmark**. Each tab states the result in words: "Eastmark pays 35% · Others pay 10%".
- **A "Copy to all products" button** on the "On all countries" slider. This is how the player sets a flat tariff. There is no master slider and no detach logic.
- **One country-wide switch: "Exempt parts and materials".**
- **Treasury: Rebate to families, or Keep.** The earlier three-way choice is dropped.
- **Chapters unlock controls one at a time.** Your Plan has them all.

## The three pictures (inline SVG, 1930s Isotype style, animated)

- **Price tag: one item.** Each product has a signature item with a small illustration: a $20 shirt, a $60 radio, a $30,000 car, a $900 ton of steel. The tag shows the new price and where the extra goes: treasury, Tollandia factories, and "Lost: nobody gets it" (renamed from "Wasted"). **The foreign seller's share is a torn-off corner of the tag, labelled "Eastmark paid this".** That makes the main lesson of chapter 1 visible. Today's bar leaves it out.
- **Figures: jobs gained and lost.** Only the change is drawn, with green figures facing red figures. The scale is fixed at one figure per 250 jobs. Past 40 figures, the picture switches to crowd icons worth 2,500 jobs each, and says so. It never zooms continuously.
- **Crates: where it comes from.** There are 20 whole crates in a 4×5 grid ("of every 20 bought"), patterned and colored by origin: Eastmark, other countries (Islevia is named), and Tollandia. There are no quarter-crates; the exact numbers go in the sentence. **When Eastmark's crates leave, they visibly slide into the other-countries stack, and few slide to Tollandia.** That one motion is the lesson of chapter 3.
- **One live sentence** under the picture rewrites as the player drags, and says "no noticeable change" below a floor.
- **The forecast is live.** While the player drags, the picture and sentence show "the advisers' forecast, if nothing else changes".
- **Cut: line charts over time.** They were the dashboard. If Josh still wants a view over time, it becomes a row of small year-by-year pictures in the full report.

## The people

- **The Diner Owner is a fifth household** (new portrait). The card shows that customers have less to spend: spending per family, shop and service jobs, and a status stamp.
- **The shopper's budget envelope.** One bar shows a family's year: the tariff slice grows, "everything else" shrinks, and a rebate check comes back as a visible piece.
- **The whole-economy number is part assumption, and the game says so** (side-agent note, 2026-12-02).
  - Counted directly, a tariff with no retaliation comes out about even in this model, because foreign sellers pay about 10%.
  - The planner added a "slower economy" factor, tuned so that broad tariffs land in the Yale Budget Lab's range. No study supplies that factor, and one study of the 2025 tariffs puts the total between −0.13% and +0.10%.
  - So the game always shows two lines, "Counted directly" and "Assumed slowdown", with a note explaining both. This is the same kind of labelling the letter grades get.
  - **Calibration check:** counted directly, a broad 12.5% tariff comes to +0.10%, and −0.18% with the assumption. Fortress with retaliation counts +0.02% directly. So in this game the minus sign comes from the assumption, and the note says so.
- **Honest scale.** The Gazette and the envelope say it plainly: "Small for the whole country (about −0.2%). Big for some families." The Diner Owner's losses are calibrated small.
- **"Tollandia factories" replaces "home maker" everywhere.**
- **One price per job, with one definition for every product and every screen:** "Each new job costs families $X a year". It is (extra that households paid for that product − tariff money collected on it) ÷ jobs gained, which is the washer study's definition. This fixes today's verdict, which shows two different steel figures.

## The bet, and an honest ledger

- **Each chapter asks one question with three answers:** Tollbridge's claim, "somewhere in between", and what most economists expect. The player bets before playing. This is the bet on who to believe that Josh asked for, and it takes one tap.
- **The result lands in one of the three bands,** and that sets the promise stamp. Tollbridge's band is KEPT, the middle is PARTLY KEPT, and the economists' band is BROKEN. The player gets a **"You called it"** tick when their bet matches.
- **Every promise shows two lines:**
  - **"What he got right",** such as "Steel jobs did come back: +2,000."
  - **"What he left out",** such as "2,500 jobs lost at car plants."
  
  This is honest in both directions on every row, including the Broken ones.
- **Three of the five chapter bets depend on how the player plays** (chapters 3, 4 and 5). Chapters 1 and 2 are fixed by the research. They say so, and they still show what he got right.
- **"0 of 43 economists" moves to the sources page.** The chapters show the mechanism and do not appeal to authority.
- **No numeric Forecaster score.** The units differ across chapters, and replays would only test memory.
- **One takeaway, said once:** one stamp, one sentence with the player's numbers, and the two lines. Today's takeaway states the same fact three times.

## Chapters: 5 + Your Plan (not 8)

Each year inside a chapter adds at most one new thing.

| # | Chapter | Year by year | The bet |
|---|---|---|---|
| 1 | **Who Pays?** (clothing) | Y1: the price tag reprices as the player drags. Y2: the budget envelope and the Diner Owner appear ("what the family gave up"). Y3: a telegram offers Rebate or Keep, and the check comes back | "Who pays most of a tariff?" Fixed: buyers at home pay about 90% |
| 2 | **Saving the Mill** (steel) | Y1–3: green steel figures face red car-plant figures, plus a few red shop figures (the ripple). The price per job is shown | "Counting every job, does Tollandia end up with more?" Fixed: fewer |
| 3 | **Aim at One Country** (electronics) | Y1: only "Extra on Eastmark"; the crates slide to other countries. Y2: "On all countries" unlocks; some crates come home and the price rises more. Y3: "Exempt parts" unlocks; Tollandia factories hire | "Do the factories come home?" **Depends on play.** The price per job is always shown |
| 4 | **They Hit Back** (grain) | As today: retaliation, hold or deal, farm aid | "Do they fold?" Depends on play |
| 5 | **Letting Go** (steel and electronics, 5 years) | Both start protected. Each year the player may lift either tariff. Both factory owners always ask to keep protection, and only the Strategist says when electronics is ready. Electronics keeps its gains if it has grown up. Steel jobs go, and prices stay sticky | "Will our factories stand on their own?" **Earnable Kept,** with good timing |
| 6 | **Your Plan** | Everything: the mandate, 8 years, the court, the live forecast | The ledger shows all five, judged on the 8 years |

- **"Ripples" and "The Home Team" are not separate chapters.** The ripple lives in chapters 1 and 2. The home-competitor trade-off lives in chapter 3.
- **The old chapter 5** ("Watch the mess") had no dials and broke the "played, not read" rule. It becomes Letting Go, where removal is the decision. The court ruling and the refunds stay in Your Plan.
- **Electronics shows a triptych** (young, grown-up, lazy factory; new art) as its growing-up meter. Protection kept too long turns the factory lazy and the gains fade. The effect is labeled with Juhász 2018 and "rare in mature industries".

## The year loop

The year loop is: telegram, then dials, then Next Year, then **the Tollandia Gazette**, then continue.

- **The Gazette front page replaces the report as the per-year screen.** It has:
  - one headline
  - a small engraving that matches it (new art, 4–6 pieces)
  - the picture
  - three numbers
  - a **"Forecast vs what happened"** line when they differ ("Advisers forecast 12 crates from Eastmark. 9 arrived. Why: retaliation.")
- **The full report is one tap behind it,** and is not extended.

## Your Plan

- **Mandate.** At the start the player chooses one: Protect the steel town, Fill the treasury, Keep prices low, or No mandate. **Each mandate can truly be delivered.** The verdict stamps it DELIVERED or NOT, alongside its price.
- **The surge gap is explained.** If protecting steel during the cheap-steel surge nets positive jobs, the ledger says why it differs from chapter 2 ("cheap foreign steel was closing mills anyway").
- **The Vote (the reviewer's best idea, adopted).** After year 8 each household votes on the player's tariffs:
  - The steelworker who kept his job votes a loud YES.
  - The Shopper, down $300 spread over a hundred receipts, shrugs.
  - The car worker and the farmer vote NO only if the link to tariffs reached them.
  
  It shows the least preachy truth about tariffs: the gains are concentrated and visible, and the costs are spread out and hidden. It needs no new model, only a "did they notice?" rule on the existing household numbers. Tollbridge gets the closing line.
- **The verdict is the Gazette's final edition, on one screen:**
  - the headline
  - the mandate stamp first
  - the consensus grade on one line
  - the Vote
  - the ledger as five small stamps (tap to expand)
  - the economists as five portrait chips with grades (tap for their line)
  
  The numbers go behind "Full report". Today's verdict runs about four phone screens.

## Sound and motion

- **Sound:** one sound, the stamp thunk, made with WebAudio. It has a mute button and is off until the first tap.
- **Motion:** crates and figures animate. `prefers-reduced-motion` is respected.

## New art (existing 1930s lithograph style, `tools/gen-refs.js`, about $1–2 in total)

- **Tollbridge:** two more poses, betting or daring (for the bet) and caught out (for Partly kept). Proud and sulk already cover Kept and Broken.
- **The Diner Owner** portrait.
- **Six chapter vignettes** for the chapter list. It is plain text today.
- **Four to six Gazette engravings:** a busy steel town, a shuttered car plant, an idle grain silo, a quiet port, a crowded diner, an empty diner.
- **The electronics factory triptych:** young, grown-up, lazy.
- **Four signature items:** shirt, radio, car, steel beam.
- **Not raster art:** crates, figures and tags stay SVG so they can animate and be counted. The economists are not redrawn.

## Model changes (formulas fixed by calibration in the plan)

- **Policy shape.** Each product becomes `{base, extra}`: Eastmark pays `base + extra` and others pay `base`. Old settings convert exactly, and every existing grade test must hold after the conversion.
- **Exempt parts.** When on, the parts term in the home price rule is not taxed.
- **Young industry (electronics only).** A slow learning effect after a delay, a grown-up state that keeps the gains after removal, and a lazy state if protected too long. The effect is modest. The mockup's +3,400 jobs was too generous.
- **Economy layer.** A household budget rule, shop and service jobs that fade as the economy adjusts, Rebate or Keep, and a GDP line.
- **Defaults reproduce today's numbers exactly.**
- **Calibration targets:**
  - A broad 10–12.5% tariff gives long-run GDP of about −0.1% to −0.4% (Yale Budget Lab; Furceri et al.).
  - A rebate softens the hit but never erases it.
  - Parts exempt with 25% on electronics gives home units up more than 5% and +700 to +1,600 jobs by year 3.
  - The price per job, on the net definition, lands near the research ($650k–$900k for steel, about $815k for washers). If steel moves, the plan says so and re-anchors it.
  - With no tariffs, every line is exactly zero.
- **Bet bands** are pure functions of the reports, like today's promise thresholds, and are tested.

## Research grounding

This list moves into `docs/research/2026-11-29-tariff-economics.md` as a "Whole-economy effects" section during the build.

- **Yale Budget Lab, April 2026:**
  - The US economy ends up about **0.1% smaller for good** (about $30B a year), and 0.16% if Section 122 is extended.
  - Unemployment rises 0.04–0.16 points.
  - Manufacturing grows slightly, while construction (−2.5%) and mining (−1.0%) shrink more.
  - Source: https://budgetlab.yale.edu/research/state-us-tariffs-april-2-2026
- **Furceri, Hannan, Ostry & Rose (2022), 151 countries:** tariff rises are followed by lasting drops in output and productivity, and higher unemployment and inequality. (From search summaries; verify before quoting numbers.)
- **Kansas City Fed (Dec 2025):** about 19,000 fewer jobs a month, with an uncertain size. https://www.kansascityfed.org/documents/13574/EconomicBulletin25MatschkeDzholos1212.pdf
- **Richmond Fed WP 26-08:** few big labor-market changes either way in 2025. https://www.richmondfed.org/-/media/RichmondFedOrg/publications/research/working_papers/2026/wp26-08.pdf
- **Chicago Fed (Aug 2026):** the costs and the protection are both concentrated in manufacturing. https://www.chicagofed.org/publications/chicago-fed-insights/2026/2025-tariffs-short-run-employment-effects
- **Boston Fed (2026):** the average tariff rose from about 2.5% to about 10%, adding about +0.5 points of core inflation after productivity offsets. https://www.bostonfed.org/publications/current-policy-perspectives/2026/how-much-did-labor-productivity-gains-offset-inflation-impacts-2025-tariffs
- **Smoot-Hawley:** the tariff explains about a quarter of the 40% import collapse (Irwin, NBER w5509), or 27% with a welfare loss of about 0.2% of GDP (Mitchener & Pedemonte 2026). Retaliation deepened it (NBER w28616).
- **Flaaen, Hortaçsu & Tintelnot (washers):** the home competitor raised prices and hired, at about $815k per job net of tariff revenue.
- **Juhász 2018 (Napoleonic blockade):** temporary protection let a young industry modernize. It is rare in mature industries.
- **KITE (Kiel Institute), https://kite-model.org/:** inspiration only. Its code is GPL-3 and its data is GTAP-based, and neither is used.

## Approaches

1. **Pictures, people and a bet on small transparent model layers (chosen).**
2. **A line-chart dashboard on the same layers.** The mockup showed this is accurate but hard to read. Cut.
3. **Port a KITE-style solver.** Rejected: GPL-3 code, licensed data, and results that can't be explained on screen.

## Build in two stages (each one shippable, one PR per stage)

- **Stage 1, "See it"** (about $18–25):
  - the model changes
  - tabs, sliders and the bottom sheet
  - the three pictures and the live sentence
  - the Diner Owner and the envelope
  - the single price per job
  - the chapter restructure (new chapters 1, 3 and 5)
  - the straight-into-play start
  - the "Tollandia factories" rename
- **Stage 2, "Play it"** (about $12–16):
  - the bets, the two-line ledger and "You called it"
  - the yearly Gazette and the final-edition verdict
  - mandates
  - the Vote
  - the stamp sound
  - the new art
- **Art** is generated by the orchestrator at the start of the stage that needs it, at about $1–2.

## Critique log

**Round 2 (own):**
- the one-screen rule
- pictograms that show changes at a fixed scale
- the economists' line moved to the reveal
- an earnable promise
- mandates
- fewer controls
- two units (dollars per family, and jobs)
- the "Tollandia factories" rename
- one price per job
- the forecast moved into the Gazette
- accessibility (patterns as well as color, keyboard sliders, a polite live region)
- two stages

**Round 3 (fresh reviewer, 2026-12-02), adopted:**
- straight into play
- 5 chapters, not 8, with Ripples and Home Team folded in
- Letting Go replaces the no-dials chapter
- the torn-corner foreign share
- whole crates
- a crowd-icon rule for large job counts
- a three-way bet in place of numeric guesses
- no Forecaster score
- "what he got right / what he left out"
- the Gazette final edition as a one-screen verdict
- one cost-per-job figure
- mandates that can be delivered
- the surge gap explained
- "Lost: nobody gets it"
- honest small scale for the whole economy
- "0 of 43" moved to sources
- a "Copy to all" button
- Rebate or Keep
- one sound
- a de-duplicated takeaway
- the diversion animation
- the 35% bottom sheet
- **the Vote**
- the art list

**Round 3, not adopted:** none outright. One item is flagged for Josh: cutting the lines over time, which he asked for by name before the pictures existed.

## Left to the builder

- The exact pictogram drawing, within the Isotype style and the palette.
- The Gazette layout.
- The wording, within the writing rules.
- How the bottom sheet behaves on wide screens.
- The "did they notice?" thresholds for the Vote, within the calibration notes the plan gives.
