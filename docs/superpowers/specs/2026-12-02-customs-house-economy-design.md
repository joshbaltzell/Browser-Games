# Customs House: see it, guess it, feel it (design v2)

This is a follow-up to `2026-11-29-customs-house-design.md` and `2026-12-02-customs-house-chapters-design.md`. Version 2 folds in the mockup rounds, Josh's nine picks and a critique pass (2026-12-02).

## Why

Josh played the chapters build and asked, in order:

1. **Charts.** Show how much is imported and bought, plus home jobs, and show the lines change when he sets a tariff.
2. **An honest home-competitor trade-off.** A taxed import should let the home competitor sell more and hire, and the game must show that.
3. **The ripple.** What a family gains or loses on prices changes what it spends everywhere else, and that reaches the whole economy.
4. **Controls.** Product tabs, draggable rates, and a way to set both a flat tariff and a targeted one.
5. **Whether home prices come down over time.** They mostly don't. The exception is a young industry, and the game should show that honestly.
6. **Easier to understand, more interesting, more fun.** "Add all of them", then critique again.

Josh chose to keep the game fictional and borrow ideas from the KITE model (option A). The first mockup (`games/customs-house/dev/mockup-charts.html`, throwaway) was accurate but read like an analyst's dashboard.

## The one-screen rule (from the critique)

The board has **three zones and nothing else**:

1. **Dials:** product tabs and sliders.
2. **The picture:** one picture for the selected product, with one live sentence under it.
3. **The people:** the household cards.

Everything else is sequential (telegram, then Gazette) or behind a tap (the full report, the lines over time). **On a phone, the slider being dragged and the picture must be visible together.** The active tab's sliders dock in a bottom sheet while the picture stays above. If a player drags a dial and can't see what it did, the design has failed.

## What the player sees

### Dials
- **A flat tariff master slider** above the tabs sets "On all countries" for every product at once. Moving a product's own slider afterwards detaches only that product, which is marked "custom".
- **Product tabs:** Steel, Cars, Electronics, Clothing. Each has two sliders, 0–100% in 5% steps: **On all countries** and **Extra on Eastmark**. Each tab shows the result in words: "Eastmark pays 35% · Others pay 10%".
- **One country-wide switch, "Exempt parts and materials".** This is not one switch per product.
- **Treasury choice:** Rebate to every household, Cut taxes, or Pay down debt.
- **Chapters unlock these one at a time** (see Chapters). Only Your Plan has them all.

### The picture (three kinds, drawn in inline SVG, in the 1930s Isotype style)
- **Crates: where it comes from.** There are 20 crates for the selected product: "of every 20 bought". They are colored and patterned by origin (Eastmark, other countries, Tollandia). Quarter-crates show small shares. Crates slide between stacks as the dial moves, and when people buy less, the total drops below 20.
- **Figures: jobs gained and lost.** Only the change is drawn, at a fixed scale of one figure per 250 jobs. Green figures are jobs gained and red figures are jobs lost, in facing rows. For example, steel shows +8 against −10 for car plants. The scale never auto-zooms, because the mockup's auto-zoom exaggerated small changes.
- **Price tag: one item.** Each product has a signature item: a $20 shirt, a $60 radio, a $30,000 car, a $900 ton of steel. The tag shows the new price and splits the extra: treasury, Tollandia factories, wasted, plus the small part the foreign seller ate.
- **One live sentence** under the picture rewrites as the player drags. Example: "At 25%, a family pays $310 more a year for clothing. About 60 more people work in the mills. Eastmark sells less; other countries sell most of the difference." Below a floor it says "no noticeable change", so it never narrates noise.
- **Lines over time** are behind a "Show over time" tap: the change vs no tariffs for the selected product, on a fixed scale.
- **The forecast is live.** Pictures and the sentence show "the advisers' forecast, if nothing else changes" for the coming year while the player drags, before Next Year is pressed.

### The people
- **A fifth household: the Diner Owner.** This card stands for "the rest of the economy": customers have less to spend. It shows customers' spending (per family), shop and service jobs, and a status stamp.
- **The shopper's budget envelope.** One bar shows a family's year: the tariff slice grows, "everything else" shrinks, and the rebate check or tax cut comes back as a visible piece. GDP is one small line under it ("The whole economy: −0.2% vs no tariffs").
- **Home maker is renamed "Tollandia factories" everywhere.** "Home maker" reads as "homemaker".
- **One price per job, the same for every product:** "Each new job costs families $X a year". It is defined as (extra that households paid for that product − tariff money collected on it) ÷ jobs gained. That is the definition behind the washer study's roughly $815k. It is shown whenever jobs are gained, on the figures picture.

### Guess before you see
- **Each chapter's promise card shows Tollbridge's promise, then asks the player to guess** the chapter's key number on a slider ("Of each tariff dollar, how many cents do foreigners pay?"). The guess locks before play.
- **The economists' line moves to the reveal.** Showing it before the guess would give the answer away.
- **The takeaway shows four values on one scale:** Tollbridge said, You guessed, Economists expected, It was.
- **The verdict screen gains a Forecaster rating,** based on how close the player's guesses were across the chapters. It is a second, personal score. It tests the player as well as the president, and it improves on replay.

### The year loop: fewer screens than today
The year loop is: telegram, then set the dials, then Next Year, then the Gazette, then continue.

- **The Tollandia Gazette front page replaces the annual report as what the player sees each year.** It has:
  - one headline from the year's biggest effect
  - the picture
  - three key numbers
  - a **"Forecast vs what happened"** line when they differ ("Advisers forecast 6 crates from Eastmark. 4 arrived. Why: retaliation.")
- **The full report is one tap behind it** ("Full report"), with its sections unchanged.

### The young industry (electronics)
- **Electronics factories show a "growing up" meter** (one, two, three smokestacks). Under protection, home costs fall slowly after a delay. The effect is modest.
- **Timing decides the result.** If protection is removed once the industry has grown up, it keeps its gains. If protection is kept too long, the industry turns **lazy** and the gains fade.
- **True to life:** the factory owner's telegrams always ask to keep the protection. Only the Strategist says when the industry is ready. The player decides whom to believe.
- **Labeled with its source and its caveat:** Juhász 2018, and rare in mature industries. Steel, cars and clothing never get this effect.

### Mandates (promoted from "later" by the critique)
- **Your Plan opens with a choice of mandate:** Protect the steel town, Fill the treasury, Keep prices low, or No mandate.
- **The verdict adds one card:** "Your mandate: delivered or not, and what it cost".
- **Why now:** this is what makes Your Plan a game and not a toy. It makes the player feel the trade-off they picked.
- **No new mechanics.** It reuses existing metrics and does not change the grades.

### Sound and motion
- **Sounds:** a stamp thunk, telegraph ticks, a crate slide. They are synthesized with WebAudio (no files), with a mute button, and are off until the first tap.
- **Motion:** crates and figures animate. `prefers-reduced-motion` is respected.

## Chapters (8, each introducing one picture or one control)

| # | Chapter | New thing it introduces | Promise (Tollbridge) | Can it be Kept? |
|---|---|---|---|---|
| 1 | Who Pays? | Price tag; one slider | "Foreigners pay it." | No (model: about 10%), disclosed |
| 2 | Saving the Mill | Figures (green steel, red cars) | "The jobs will come roaring back." | Partly at best, disclosed |
| 3 | The Home Team (new) | Exempt-parts switch; growing-up meter | "Our factories will grow strong." | **Yes**, with parts exempt and good timing. This is the earnable promise |
| 4 | Aim at One Country | Crates; the "Extra on Eastmark" slider | "The factories will come home." | No, disclosed |
| 5 | They Hit Back | Grain crates; the farmer | "They'll fold fast." | Partly at best, disclosed |
| 6 | Taking It Away | Price tag over time (sticky) | "Billions for the treasury." | Partly, disclosed |
| 7 | Ripples (new) | Budget envelope; Diner Owner; treasury choice | "The whole economy will boom." | No, disclosed. Rebate softens it |
| 8 | Your Plan | Everything; mandates; live forecast | All seven in the ledger | n/a |

Chapter 3 answers Josh's second question directly, and it is the one promise a player can keep through skill. That keeps the ledger from reading as rigged. Chapters 1–7 stay short at 2–3 years each, and all are open from the start.

## Model changes (the plan fixes the formulas by calibration, as in earlier rounds)

- **Policy shape.** Each product becomes `{base, extra}`: Eastmark pays `base + extra` and others pay `base`. Old `{rate, target}` settings convert exactly ('all' becomes base, 'east' becomes extra). Every existing test and grade must hold after the conversion.
- **Exempt parts.** When this is on, the parts term in the home price rule is not taxed.
- **Young industry.** The learning effect, the maturity state and the lazy state apply to electronics only.
- **Economy layer.** The household budget rule, rest-of-economy jobs that fade as the economy adjusts, the treasury choice and a GDP line.
- **Defaults reproduce today's numbers exactly:** parts taxed, treasury on Pay down debt, no extra.
- **Calibration targets:**
  - A broad 10–12.5% tariff gives long-run GDP of about −0.1% to −0.4% (Yale Budget Lab; Furceri et al.).
  - A rebate softens the hit but never erases it.
  - Parts exempt with 25% on Eastmark electronics gives home units up more than 5% and +700 to +1,600 jobs by year 3.
  - Young-industry gains are visible but modest. The mockup's +3,400 jobs was too generous.
  - The cost per job on the net definition lands near the research ($650k–$900k for steel, about $815k for washers). If steel's number moves under the new definition, the plan says so and re-anchors it.
  - With no tariffs, every line is exactly zero.

## Research grounding

This list moves into `docs/research/2026-11-29-tariff-economics.md` as a "Whole-economy effects" section during the build.

- **Yale Budget Lab, April 2026:**
  - The US economy ends up about **0.1% smaller for good** (about $30B a year) under the post-ruling tariffs, and 0.16% if Section 122 is extended.
  - Unemployment rises **0.04–0.16 points** by the end of 2026.
  - Manufacturing grows slightly, while construction (−2.5%) and mining (−1.0%) shrink more.
  - Sources: https://budgetlab.yale.edu/research/state-us-tariffs-april-2-2026. Code: Yale Budget Lab's public Tariff-Model and Tariff-ETRs GitHub repositories.
- **Furceri, Hannan, Ostry & Rose (2022), 151 countries:** tariff rises are followed by lasting drops in output and productivity, and higher unemployment and inequality. The effects are larger in expansions. (From search summaries; verify before quoting numbers.)
- **Kansas City Fed (Dec 2025):** about 19,000 fewer US jobs a month than without the tariffs, with an uncertain size. https://www.kansascityfed.org/documents/13574/EconomicBulletin25MatschkeDzholos1212.pdf
- **Richmond Fed WP 26-08:** unlike 2018–19, when input costs dominated, 2025 shows few big labor-market changes either way. https://www.richmondfed.org/-/media/RichmondFedOrg/publications/research/working_papers/2026/wp26-08.pdf
- **Chicago Fed (Aug 2026):** both the costs and the protection are concentrated in manufacturing. https://www.chicagofed.org/publications/chicago-fed-insights/2026/2025-tariffs-short-run-employment-effects
- **Boston Fed (2026):** the average realized tariff rose from about 2.5% to about 10%. Productivity gains offset most of it, for about +0.5 points of core inflation. https://www.bostonfed.org/publications/current-policy-perspectives/2026/how-much-did-labor-productivity-gains-offset-inflation-impacts-2025-tariffs
- **Smoot-Hawley:** the tariff explains about a quarter of the 40% import collapse (Irwin, NBER w5509), or 27% with a welfare loss of about 0.2% of GDP (Mitchener & Pedemonte 2026, working paper). Importers bore almost all of the cost. Retaliation deepened the collapse (NBER w28616).
- **Flaaen, Hortaçsu & Tintelnot (washers, already in the research file):** the home competitor raised prices and hired, at about $815k per job net of tariff revenue. This anchors the home-competitor trade-off and the price per job.
- **Juhász 2018 (Napoleonic blockade, already in the research file):** temporary protection let French cotton spinning modernize. This anchors the young-industry effect. It is rare in mature industries.
- **KITE (Kiel Institute):** an in-browser trade model covering 81 economies and 7 sectors, at https://kite-model.org/. It was used only as inspiration. Its code is GPL-3 and its calibrated data is GTAP-based, and neither is used.

## Goals, non-goals, anti-goals

- **Goals:** a player can say, after each chapter, what the picture showed in one sentence. Your Plan feels like a game with a goal. Every number traces to the model.
- **Non-goals:** real countries or data; a full trade-model solver; changes to the grade formulas.
- **Anti-goals:**
  - a dashboard
  - a picture whose scale flatters or exaggerates
  - a loss shown without the returned revenue, or a gain shown without its price
  - a guess the screen has already answered
  - more reading per year than today

## Approaches

1. **Pictures, people and a guess on small transparent model layers (chosen).**
2. **Line-chart dashboard on the same layers.** The mockup showed this is accurate but hard to read, so it is kept only behind "Show over time".
3. **Port a KITE-style solver.** Rejected: GPL-3 code, licensed data, and results that can't be explained on screen.

## Build in two stages (each one shippable)

- **Stage 1, "See it":**
  - the model changes
  - tabs and sliders
  - the three pictures and the live sentence
  - the Diner Owner and the budget envelope
  - the price per job
  - chapters 3 and 7
  - the "Tollandia factories" rename
  - about $18–25
- **Stage 2, "Play it":**
  - guess before you see, and the Forecaster rating
  - the Gazette with forecast vs what happened
  - mandates
  - sound and motion polish
  - about $10–15

**Art:** one new portrait, the Diner Owner, in the same style, made with the existing `tools/gen-refs.js` (about $0.10). Crates, figures, tags, smokestacks and the Gazette masthead are inline SVG or CSS.

**Process:** PR #25 is already a complete game. The recommendation is to merge it first and build this on a fresh branch from main, in one PR per stage. This is not stacked.

## Critique pass (2026-12-02): what it changed

1. **Too much on screen** led to the one-screen rule, the phone bottom sheet and the Gazette replacing the report as the per-year screen.
2. **Pictograms hide small changes** led to drawing figures for the change only, at a fixed 250-job scale, with 20 crates and quarter-crates.
3. **The guess was spoiled by the economists' line**, so that line moved to the reveal.
4. **The ledger was mostly fixed outcomes**, so chapter 3 "The Home Team" was added with an earnable promise.
5. **Your Plan had no goal**, so mandates were promoted into this round.
6. **Thirteen controls** became a master slider, one country-wide parts switch and chapter-by-chapter unlocks.
7. **Mixed units** became dollars per family and jobs everywhere, with $B only for the treasury.
8. **"Home maker"** is renamed.
9. **The price per job had two confusing versions**, so there is now one definition for all products, matching the washer study.
10. **The forecast clutters the chart**, so forecast vs actual lives in the Gazette.
11. **Accessibility:** crates carry patterns and labels as well as color, sliders work from the keyboard, and the live sentence is announced politely.
12. **Scope risk** is handled by building in two stages, after PR #25 merges.

## Left to the builder

- The exact pictogram drawing, within the Isotype style and the palette.
- The Gazette layout.
- The wording, within the writing rules.
- How the bottom sheet behaves on wide screens.
