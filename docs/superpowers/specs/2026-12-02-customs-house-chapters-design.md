# Customs House: chapters and clarity pass

Follow-up to `2026-11-29-customs-house-design.md`. Same branch (`customs-house`, PR #25, still open).

## Why

The game's main goal is understanding what tariffs do. A look at the built game (2026-12-02) found that it shows too much at once:

- **Act I teaches little on one side.** Every number is "compared with no tariffs", so the Free Market receipt is all `$0` and `0`.
- **Year 1 asks for everything at once.** The player gets 4 products × 5 rates × an Eastmark-only/Everyone toggle, plus grain and 4 households. The toggle has no explanation until diversion appears years later.
- **The annual report crams in about six ideas**, and the lesson explains only one of them.
- **Telegrams bring in a new mechanic each year, whatever the player did.** Diversion only gets taught if the player happened to target Eastmark in years 1–4.
- **Household cards show two cost figures**: cost of living, which includes the steel surge, and the tariff-only part. They are easy to mix up.

Josh asked for an understandability pass, suggested chapters, and left the design to the orchestrator ("You decide").

## Goals

- Each core idea gets its own short chapter. The idea is **guaranteed** to happen in that chapter, and the chapter ends with one plain takeaway.
- Within a chapter, the player only sees the dials and numbers for that idea.
- The full 8-year game stays as the last chapter. It plays as it does now, with the verdict, plus clarity fixes.
- Every chapter is playable on a phone in portrait (390×844), like the rest of the game.

## Non-goals

- No change to `params.js`, `sim.js` or `verdict.js` formulas, and no PARAMS retuning.
- No new art. Chapters reuse the existing images.
- No translations. This game is English only.

## Anti-goals

- Chapters that feel like a lecture. Each one is played (the player sets a dial and presses Next Year), not read.
- Locking players out. Every chapter, including Your Plan, can be opened from the start.
- Chapter outcomes that depend on luck or on the player playing "right". If the player refuses to set a tariff, the chapter says what would have happened, using a pre-run of the same scenario.

## Approaches

1. **Chapters first, then the full game (chosen).** There are five short guided chapters, then "Your Plan" (the current Act II and III). Each chapter has a fixed setup, so its idea always shows up. The model and verdict are untouched.
2. **Unlock the dials one by one inside the 8-year game.** This needs less new content. It was rejected because what gets taught still depends on the player's choices, and the verdict's calibration would shift.
3. **A clarity pass only**, with tooltips and a simpler report. It was rejected because it leaves the year-1 overload in place.

The orchestrator picked 1. Josh delegated the choice.

## Structure

The title screen leads to the **chapter list**: six deed-style cards in order, each stamped DONE when finished. Progress is kept in `localStorage`, wrapped in try/catch, and the list works without it. **Act I (the extremes) is removed** from the main path. Its Fortress run comes back as the opening card of chapter 6, labelled against the no-tariff yardstick.

| # | Chapter | Dials shown | Setup | What the player must see | Takeaway (one sentence, in content.js) |
|---|---|---|---|---|---|
| 1 | Who Pays? | clothing rate only (target fixed: Everyone) | 3 years, no events | The household's tariff cost, and the "where the extra went" bar with the foreign ~10¢ | About 90 cents of every tariff dollar is paid at home. |
| 2 | Saving the Mill | steel rate only (Everyone) | 3 years, **no surge**. Calibration (2026-12-02): with the surge, steel gains beat car losses, which contradicts the research. Without it, car losses exceed steel gains every year, and the cost per job is $780k–$1.3M | Steel jobs saved, the cost per job saved, and car jobs lost | A few protected jobs cost a lot each, and steel users lose more jobs than steel gains. |
| 3 | Aim at One Country | electronics rate plus the Eastmark-only/Everyone toggle, first time shown | 3 years | Eastmark's share falls while other countries' share rises, and home jobs barely move | Trade moves to other countries more than it comes home. |
| 4 | They Hit Back | all four rates, fixed at Eastmark only; the grain card and the farmer are shown | Opens with Eastmark tariffs already at 25%, so retaliation fires in year 1 of the chapter. In year 2, the hold/deal choice appears, then the farm-aid choice | Grain sales fall, farmer income falls, and aid costs the treasury. A deal brings grain back | Exporters pay for import tariffs. |
| 5 | Taking It Away | none (the court has locked them) | 2 years pre-run with steel and clothing at 25% Everyone, then the court strikes them down. The player watches 2 years | Import prices drop at once, home prices fall slowly, protected steel jobs go, refunds go to importers, and moved supply chains stay | Removing a tariff is not a clean undo. |
| 6 | Your Plan | everything | The current 8-year game and verdict, after a recap card (the Fortress receipt and "every number is measured against a Tollandia with no tariffs") | The verdict | none (the verdict is the ending) |

Chapters 1–5 each end on a **takeaway card**: a big rubber stamp with the takeaway, one or two of the player's own numbers filled in, and a "Next chapter" button. Chapters have no grades.

**Chapter reports** reuse the annual report modal, showing only the sections that chapter teaches:
- ch1: the bar and the households
- ch2: jobs (steel, cars) and the cost per job
- ch3: the trade-share line and jobs
- ch4: grain, the farmer and the treasury
- ch5: prices, jobs and refunds

The lesson moves to the **top** of the report.

**If the player does nothing:** after the chapter's last year, if its key dial was never above 0, the takeaway card says "You didn't set one. Here's what a 25% tariff would have done:" and shows numbers from a pre-run of the same scenario.

## The Promise Ledger (Josh approved 2026-12-02)

Josh asked: can the game show that what the president says will happen and what most economists expect are very different, while staying truthful? The answer is the ledger. It checks Tollbridge's promises against the player's own numbers. Because the stamps come from the numbers, they can say **KEPT** or **PARTLY KEPT** when the run supports it, which keeps the ledger honest and not preachy.

- **Each chapter opens with a promise card.** It shows Tollbridge's promise, which is absolute and blustering, next to "What most economists expect", a single plain line drawn from the research consensus.
- **The takeaway card stamps the promise** KEPT, PARTLY KEPT or BROKEN, using numbers from the player's run (or from the what-if run, when the chapter's idea did not show). It also has a "How we checked" toggle that states the threshold in one sentence.
- **Your Plan's verdict screen gets a Promise Ledger card.** It lists all five promises, each stamped from the 8-year run, and sits above the economist panel.
- **Stamps are pure functions in `chapters.js`**, `Promises.judge(id, report|reports)`, and are tested. Thresholds:

| Promise | Chapter | Measure | KEPT | PARTLY | BROKEN |
|---|---|---|---|---|---|
| `foreignPays`: "Foreigners pay it. Not one cent from you." | 1 | foreign share of the tariff | ≥ 50% | 25–50% | < 25% (the model gives ~10%) |
| `jobsBack`: "The jobs will come roaring back." | 2 | steel jobs gained, and the net with car jobs | steel gained and net ≥ 0 | steel gained, net < 0 | steel did not gain |
| `factoriesHome`: "The factories will come home." | 3 | of Eastmark's lost sales, the share made at home vs moved to other countries | home share ≥ 50% | 20–50% | < 20% |
| `theyFold`: "They will fold fast, and farmers will be fine." | 4 | deal made; farm loss | deal and average farm loss ≤ 5% of grain income | deal, or the loss was paid by aid | no deal, with an unpaid loss |
| `treasuryBillions`: "Billions and billions for the treasury." | 5 / 6 | net treasury after aid and refunds, as a share of gross revenue | ≥ 75% | 25–75% | < 25% |

- **Truthfulness rules:**
  - **Tollbridge stays fictional, and no real person is quoted.** The economist lines restate the research: about 90% pass-through; 0 of 43 in the 2018 IGM survey; protected jobs cost $650k–$900k each; trade diversion beats reshoring; soybean exports fell 75% and $28B in aid followed; refunds went to importers.
  - **The sources page gets one line:** the promises echo common arguments made for tariffs in 2018 and 2025, and the stamps are the game's own checks against its model.
  - **Outcomes the model fixes are disclosed** (side-agent note, 2026-12-02). "Foreigners pay" is always Broken, because the model holds foreign sellers to about 10%, as the research found. "They'll fold" is at best Partly kept, because a deal means dropping your own tariffs. Each one's "How we checked" line says this plainly, so the ledger can't read as rigged.
- **The strategist and labor economists keep their real arguments for some protection.** The ledger checks promises; it does not grade the policy.

## Clarity fixes in Your Plan (and wherever the same parts appear)

- **Households:** the main number is "Tariffs cost them $X/yr", the tariff-only part. Cost of living, which includes the steel surge, moves to a small second line labelled "All price changes".
- **The Eastmark-only / Everyone toggle** gets a one-line note under it: "Eastmark only: other countries can still sell at the old price."
- **The report:** the lesson goes first. Each section gets a one-line heading that says what it answers ("Who paid?", "Which jobs changed?", "What did the treasury get?").
- **Telegrams:** "STOP" goes at the end of each line, not the start.
- **The court year:** the year-6 telegram (`newlaw`) says plainly that the dials are free again, so players know they can re-set tariffs. This fixes the "You guarded nothing" surprise.

## Code shape (builder's call within these lines)

- **`chapters.js`** (new, pure, no DOM): the chapter definitions, in the same classic-script pattern as the other modules. Each one holds:
  - visible dials
  - fixed targets
  - pre-run policy and options
  - world options per year
  - which events can appear
  - report sections
  - the "must see" check
  
  It also has a `runChapter`/`stepChapter` API built on `Sim`, and a `whatIf(chapterId)` pre-run.
- **`content.js`**: a new `chapters` key with titles, intro coach lines (1–2 sentences each), takeaways and the "you didn't set one" lines. Follow the existing writing rules: short, plain, touch wording, and never "Trump".
- **`game.js`, `ui.js`, `index.html`, `style.css`**: the chapter list screen, the chapter board (the existing board with dials filtered), the takeaway card, the section-filtered report and the clarity fixes.
- **`dev/check.js`**: one test per chapter proving its idea actually happens with the scripted "set the key dial to 25%" play. For example:
  - ch2 has steel jobs gained > 0 and car jobs lost > 0
  - ch3 has a diverted share between 0.3 and 0.8
  - ch4 has retaliation in its first year
  - ch5 has the import price back to 1 at once and the home price still above 1
  
  Add one test that the "did nothing" pre-run also shows the idea.
- **`dev/walkthrough.js`**: play every chapter on desktop and on a 390×844 phone, then Your Plan to the verdict. Keep the existing Review Focus checks (double tap, no horizontal scroll, missing image, fresh replay, no NaN).

## Settled after the builder check (orchestrator's calls)

The reviewer ran each chapter's setup through `sim.js`. Chapters 1–3 work as written. These calls close the gaps it found:

1. **Ch5 pre-run.** Three pre-run years with steel at 25% Everyone and clothing at 25% **Eastmark only**. Clothing's Eastmark share falls from 0.60 to about 0.50 and is locked at the strike, using the same rule as `flow.js`, so the player can see "moved supply chains stay". Steel jobs and the price lag show as before.
2. **Shared rules, not copies.** Pull the year-independent rules out of `flow.js` into small shared helpers, and have both `flow.js` and `chapters.js` call them. The helpers cover:
   - when retaliation fires
   - applying hold, deal, pay and refuse
   - building the step options
   - locking moved supply chains
   
   Every existing `flow` and `verdict` test must still pass unchanged.
3. **Ch4 runs for 3 years.**
   - **Year 1:** all four rates at 25% Eastmark only, locked for that year, so retaliation always fires.
   - **Year 2:** the hold/deal telegram opens the year. A deal zeroes all four rates and turns on the grain bonus.
   - **Year 3:** the farm-aid telegram (pay/refuse) opens the year if year 2 had a farm loss; otherwise the harvest note shows.
   - From year 2 the rates are unlocked. Retaliation follows the normal rule (average Eastmark tariff of 25% or more).
4. **Ch3 target.** The target starts at Eastmark only, and the player may switch it.
5. **One rule for "did the idea show".** The player may set any rate. After a chapter's last year, its "must see" check runs on the player's own run. If the check fails (rate 0, rate too low, or Everyone in ch3), the takeaway card shows "Here's what a 25% tariff would have done:" with numbers from the scripted what-if. This replaces the "never above 0" rule.
6. **Cost per job.** `report.costPerSteelJob` is already in dollars per job per year. At 25% with no surge, ch2 gives about $1.29M, $940k and $777k over its 3 years, shown as they come out. The takeaway fills in the player's own number and does not hard-code $650k–$900k.

## Left to the builder

The exact chapter list layout, the coach-line wording within the writing rules, the takeaway card's look (it should match the existing stamp style), and how `game.js` is split up if it gets large.
