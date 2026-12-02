# Customs House Stage 2 "Play it": Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Read `RUNBOOK.md` in this folder first. **Stage 1 must be finished and merged (or at least committed on the branch) before this starts.**

**Goal:** Customs House becomes a game the player takes part in. Stage 2 adds:
- a one-tap bet on every chapter's promise
- a ledger that says what the president got right and what he left out
- a newspaper front page each year
- a mandate to deliver in Your Plan
- a household vote at the end
- a one-screen verdict, with new art and a stamp sound

**Architecture:**
- Three small pure modules sit on top of Stage 1's reports: `vote.js`, `mandates.js` and `gazette.js`.
- Bets reuse the promise stamps, so they need no new economics: Kept is Tollbridge's answer, Partly kept is "in between", and Broken is the economists' answer.
- `game.js` swaps the per-year report modal for a Gazette page, and rebuilds the verdict as the Gazette's final edition.

**Tech stack:** as in Stage 1, plus WebAudio for one synthesized sound.

**Spec:** `docs/superpowers/specs/2026-12-02-customs-house-economy-design.md` (design v3). The relevant sections are "The bet, and an honest ledger", "The year loop", "Your Plan", "Sound and motion" and "New art". Calibration: `calibration/proto-votes-output.txt`.

## Global Constraints

- Every Global Constraint in `STAGE-1.md` applies.
- **Script order in `index.html`:** `params.js, content.js, sim.js, rules.js, verdict.js, flow.js, chapters.js, promises.js, pictures.js, vote.js, mandates.js, gazette.js, ui.js, game.js`, plus any UI split files after `game.js`.
- **Do not change** `sim.js`, the PARAMS values, the `verdict.js` formulas, or the promise thresholds in `promises.js`. All existing tests keep passing.
- **Reading per year must not grow.** The Gazette page replaces the report modal as the default. The full report is one tap behind it.
- **The verdict fits one screen's worth of sections,** with detail behind taps. On a 390×844 phone the verdict page is at most 1,800px tall with everything collapsed.
- **Honest in both directions.** Every promise row shows a "what he got right" line and a "what he left out" line, whatever its stamp. The Vote and the mandate never change a grade or a stamp.
- **No Gazette headline, vote line or other new text may state the whole-economy number as fact.** It is part assumption (see Stage 1, `economy.directPct` and `assumedPct`). Where it appears, it keeps the counted, assumed and total split, with the "How is this counted?" note.
- **Sound** is off until the player's first tap and has a mute button. No sound plays when `prefers-reduced-motion` is set, unless the player unmutes.
- **Art** is already in `games/customs-house/assets/`, generated before Stage 1: `president-bet`, `president-caught`, `chap-who-pays|mill|one-country|hit-back|letting-go|your-plan`, `gaz-steel-town|car-plant|silo|port|diner-busy|diner-empty|court`, `factory-young|grown|lazy` (all `.jpg`). Do not regenerate it.

## Review Focus

1. **A bet can only be placed once, before the chapter's first year,** and a double tap places exactly one. Tests: `bets: one bet, before year 1` (Task 1) and a walkthrough double-tap on a bet button (Task 3).
2. **Skipping the bet.** The player must still be able to play. The dials unlock after a bet **or** after pressing "Skip the bet". The takeaway then shows no "called it" line and never shows a wrong one. Tests: `bets: no bet gives null` (Task 1) and walkthrough step 4 (Task 3).
3. **The Vote with nothing to vote on** (a no-tariff plan) says so plainly. It does not show five shrugs and "the motion passes". Test: `vote: free trade has nothing to vote on` (Task 1).
4. **The Gazette's forecast line** only appears when a forecast existed and reality differed for a named reason. It never says "forecast missed" over a rounding difference. Test: `gazette: miss only for a named reason` (Task 1).
5. **Old saved progress** (the Stage 1 shape, or the pre-Stage-1 shape with a `takingAway` key) loads without errors and ignores unknown keys. Test: walkthrough step 1 seeds an old-shape value before load (Task 3).

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `games/customs-house/vote.js` | `Vote`: how each household votes on the plan | 1 |
| `games/customs-house/mandates.js` | `Mandate`: whether the chosen mandate was delivered, and at what price | 1 |
| `games/customs-house/gazette.js` | `Gazette`: the year's headline key, three numbers, forecast vs what happened | 1 |
| `games/customs-house/promises.js` | Adds bet helpers only (no threshold changes) | 1 |
| `games/customs-house/chapters.js`, `flow.js` | `placeBet`, `skipBet`, `lastForecast`, `mandate` | 1 |
| `games/customs-house/content.js` | Stage 2 text | 2 |
| `games/customs-house/index.html`, `style.css`, `ui.js`, `game.js` | Bet strip, takeaway, Gazette, final edition, mandate picker, Vote, art, sound | 3 |
| `games/customs-house/dev/check.js`, `dev/walkthrough.js` | Tests | 1, 2, 3 |

Tasks 1 and 2 run in parallel. Task 2 writes its tests to `dev/content4-check.js`, and the orchestrator merges them. Then Task 3, then the final review.

---

### Task 1: Bets, the Vote, mandates, the Gazette (pure logic)

**Files:** create `vote.js`, `mandates.js` and `gazette.js`; modify `promises.js`, `chapters.js`, `flow.js` and `dev/check.js`.

**Interfaces (Produces):**

- **Bets:**
  - `Promises.BET_OF = {kept:'tollbridge', partly:'between', broken:'economists'}`.
  - `Promises.called(result, bet) -> true|false|null`. It returns null when `bet` is null or missing, or when the stamp is `untried`.
  - `Chapters.start` gives `cg.bet = null` and `cg.betOpen = true`.
  - `Chapters.placeBet(cg, pick)` accepts `'tollbridge'|'between'|'economists'`, only while `cg.betOpen && cg.year === 0`. It then sets `cg.bet` and `cg.betOpen = false`.
  - `Chapters.skipBet(cg)` sets `betOpen = false` and leaves `bet` null.
  - `Chapters.dialsLocked(cg)` is also true while `cg.betOpen`.
  - `Chapters.result(cg)` gains `bet` and `called`. `called` is judged on the promise shown, including the what-if case.
- **Forecast memory:** `Flow.nextYear` and `Chapters.nextYear` store `game.lastForecast` / `cg.lastForecast`. This is the forecast report computed just before the real step, from the final policy for that year.
- **Mandate choice:** `Flow.newGame().mandate = 'none'`. `Flow.setMandate(game, id)` works only while `game.year === 0`.
- **`Vote.tally(game) -> {votes:[{who, vote:'yes'|'no'|'shrug', reason}], yes, no, shrug, result}`** over `game.sim.history`. `who` runs in this order: `steelworker, carworker, farmer, shopper, diner`. In the rules below, mean and min are taken over all reports.

  | who | yes when | no when | otherwise shrug, with reason |
  |---|---|---|---|
  | steelworker | `mean(effect.jobs.steel) >= 0.5`; reason `jobSaved` | `<= -0.5`; reason `jobLost` | `nothing` |
  | carworker | `mean(effect.jobs.cars) >= 2`; reason `jobSaved` | some year has `households.carworker.status` `'At Risk'` or `'Laid Off'` **and** `effect.jobs.cars < -1` that year; reason `layoffs` | `didNotNotice` if the mean is `< -0.5`, else `nothing` |
  | farmer | never | at least 2 years with `effect.farmLoss - aid > 1`; reason `lostSales` | `checkCame` if any year had `aid > 0`, else `nothing` |
  | shopper | `pct <= -0.25`; reason `rebate` | `pct >= 2`; reason `prices` | `didNotNotice` if `pct >= 0.25`, else `nothing`. Here `pct = mean(households.shopper.tariffPart - economy.returned) / 32000 * 100` |
  | diner | never | `mean(economy.squeeze) >= 1500`; reason `emptyTables` | `didNotNotice` if the mean is `>= 100`, else `nothing` |

  `result` is:
  - `'nothing'` when every reason is `nothing`
  - `'passes'` when `yes > no`
  - `'fails'` when `no > yes`
  - `'split'` otherwise

- **`Mandate.IDS = ['steelTown','treasury','lowPrices','none']`.**
- **`Mandate.judge(game) -> {id, delivered:bool|null, price:{costPerFamily, carJobsWorst, steelJobsLow, netTreasuryB}}`,** using `Verdict.judge(game).metrics` where it already has the number.

  | id | delivered when |
  |---|---|
  | steelTown | `metrics.steelEnd >= 60 && metrics.steelMin >= 57`. This is the same rule the Strategist uses |
  | treasury | `totals.revenueB - aidB - refundB - rebateB >= 150` |
  | lowPrices | `mean(shopper.tariffPart - economy.returned) / 32000 * 100 <= 0.25` |
  | none | `delivered` is null |

  `price` is:
  - `costPerFamily = metrics.avgTariffCostPerHH`
  - `carJobsWorst = metrics.worstCarJobs`
  - `steelJobsLow = (metrics.steelMin - 60) * 1000`
  - `netTreasuryB` as in the treasury rule above

- **`Gazette.edition(report, prev, lessonKey, forecast) -> {headline, image, numbers:{familyCost, jobs, treasuryB}, miss}`.**
  - `headline = lessonKey`, the key that `Flow.lessonFor` or `Chapters.lessonFor` already picks. There are two overrides:
    - `'rebate'` when `economy.returned > 0` and `prev` had none
    - `'quietShops'` when `economy.dinerStatus` is `'Slow'` or `'Empty tables'` and the key would otherwise be `passThrough` or `domesticFollow`
  - `image` by headline:
    - refunds: `gaz-court`
    - retaliation: `gaz-silo`
    - downstream: `gaz-car-plant`
    - removal: `gaz-car-plant`
    - diversion: `gaz-port`
    - domesticFollow: `gaz-steel-town`
    - passThrough: `gaz-port`
    - surge: `gaz-steel-town`
    - calm: `gaz-port`
    - rebate: `gaz-diner-busy`
    - quietShops: `gaz-diner-empty`
  
    Each is an `assets/…jpg` path.
  - `numbers`:
    - `familyCost = effect.cost`
    - `jobs = (Σ effect.jobs over the four products + effect.jobs.farm + economy.shopJobs) * 1000`
    - `treasuryB = money.netB`
  - `miss = Gazette.miss(forecast, report)`.
- **`Gazette.miss(forecast, report) -> null | {why, forecastCost, actualCost, forecastJobs, actualJobs}`.**
  - It is null when `forecast` is null.
  - Otherwise `why` is the first that applies:
    - `'court'` when `report.refund > 0`
    - `'retaliation'` when `report.actual.retal && !forecast.actual.retal`
    - `'surge'` when `|report.actual.prod.steel.PE − forecast.actual.prod.steel.PE| > 0.01` for the same steel policy
  - If none applies, it returns null. It never returns a `miss` for small differences.
  - Costs are `effect.cost`. Jobs are the same sum as in `numbers`.

- [ ] **Step 1: Append the failing tests to `dev/check.js`**

```js
const FORTNOAID = {...FORT, choices: {...FORT.choices, farmaid: 'refuse'}};
const MILD = {dials: () => pol(ALL(.1)), choices: {surge:'decline', eastmark:'hold', farmaid:'refuse', election:'keep'}};
const votes = g => Object.fromEntries(Vote.tally(g).votes.map(v => [v.who, v.vote]));
test('bets: one bet, before year 1', () => { const cg = Chapters.start('savingMill'); ok(Chapters.dialsLocked(cg), 'locked until the bet'); Chapters.placeBet(cg, 'economists'); Chapters.placeBet(cg, 'tollbridge'); ok(cg.bet === 'economists' && !Chapters.dialsLocked(cg)); const d = chap('savingMill', (c, y) => { if (y === 1) Chapters.placeBet(c, 'economists'); Chapters.setRates(c, 'steel', .25, 0); if (y === 2) Chapters.placeBet(c, 'tollbridge'); }, true); const r = Chapters.result(d); ok(r.bet === 'economists' && r.called === true && r.promise.stamp === 'broken'); });
test('bets: no bet gives null', () => { const d = chap('savingMill', (c, y) => { if (y === 1) Chapters.skipBet(c); Chapters.setRates(c, 'steel', .25, 0); }); const r = Chapters.result(d); ok(r.bet === null && r.called === null); ok(Promises.called({stamp:'untried'}, 'tollbridge') === null); ok(Promises.called({stamp:'kept'}, 'tollbridge') === true && Promises.called({stamp:'partly'}, 'tollbridge') === false); });
test('vote: free trade has nothing to vote on', () => { const t = Vote.tally(playGame(FREE)); ok(t.result === 'nothing' && t.yes === 0 && t.no === 0 && t.votes.length === 5); });
test('vote: a mild tariff passes because only the steelworker notices', () => { const g = playGame(MILD), t = Vote.tally(g), v = votes(g); ok(v.steelworker === 'yes' && v.shopper === 'shrug' && v.carworker === 'shrug' && v.diner === 'shrug', JSON.stringify(v)); ok(t.result === 'passes' && t.yes === 1 && t.no === 0); ok(t.votes.find(x => x.who === 'shopper').reason === 'didNotNotice'); ok(Verdict.judge(g).metrics.costPct > 0.5, 'and yet families paid'); });
test('vote: fortress loses once people notice', () => { const v = votes(playGame(FORT)), t = Vote.tally(playGame(FORT)); ok(v.steelworker === 'yes' && v.carworker === 'no' && v.shopper === 'no' && v.diner === 'no' && v.farmer === 'shrug', JSON.stringify(v)); ok(t.result === 'fails'); ok(Vote.tally(playGame(FORT)).votes.find(x => x.who === 'farmer').reason === 'checkCame'); ok(votes(playGame(FORTNOAID)).farmer === 'no'); });
test('vote: steel plan wins one to nothing', () => { const t = Vote.tally(playGame(STEEL)); ok(t.yes === 1 && t.no === 0 && t.result === 'passes'); });
test('mandate: each can be delivered, at a price', () => { const m = (s, id) => { const g = Flow.newGame(); Flow.setMandate(g, id); return Mandate.judge(playGameOn(g, s)); }; ok(m(STEEL, 'steelTown').delivered === true && m(FREE, 'steelTown').delivered === false); ok(m(FORT, 'treasury').delivered === true && m(STEEL, 'treasury').delivered === false); ok(m(FREE, 'lowPrices').delivered === true && m(STEEL, 'lowPrices').delivered === true && m(FORT, 'lowPrices').delivered === false); ok(m(FREE, 'none').delivered === null); const p = m(STEEL, 'steelTown').price; ok(p.costPerFamily > 0 && p.carJobsWorst < 0 && allFinite(p)); });
test('mandate: only before year 1', () => { const g = playGame({...FREE, stopAfter: 1}); Flow.setMandate(g, 'treasury'); ok(g.mandate === 'none'); });
test('gazette: miss only for a named reason', () => { const f = playGame({...FORT, stopAfter: 5}), H = f.sim.history; ok(Gazette.miss(null, H[0]) === null); const free = playGame({...FREE, stopAfter: 2}); ok(Gazette.miss(free.lastForecast, free.sim.history[1]).why === 'surge'); const y1 = playGame({...FREE, stopAfter: 1}); ok(Gazette.miss(y1.lastForecast, y1.sim.history[0]) === null); const f3 = playGame({...FORT, stopAfter: 3}); ok(Gazette.miss(f3.lastForecast, f3.sim.history[2]).why === 'retaliation'); ok(Gazette.miss(f.lastForecast, H[4]).why === 'court'); });
test('gazette: edition picks a headline, an image and three numbers', () => { const g = playGame({...FORT, stopAfter: 3}), H = g.sim.history; const e = Gazette.edition(H[2], H[1], Flow.lessonFor(H[2], H[1], g), g.lastForecast); ok(e.headline === 'retaliation' && /gaz-silo\.jpg$/.test(e.image)); ok(e.numbers.familyCost > 3000 && e.numbers.jobs < 0 && allFinite(e.numbers)); const fs = require('fs'), path = require('path'); ['refunds','retaliation','downstream','removal','diversion','domesticFollow','passThrough','surge','calm','rebate','quietShops'].forEach(k => { const img = Gazette.edition({...H[2], economy: {...H[2].economy}}, H[1], k, null).image; ok(fs.existsSync(path.join(__dirname, '..', img)), k + ' ' + img); }); });
test('pure modules: stage 2', () => { ['vote.js','mandates.js','gazette.js'].forEach(f => ok(!/Math\.random|Date|document|window/.test(require('fs').readFileSync(__dirname + '/../' + f, 'utf8')), f)); });
```

Helper to add: `playGameOn(game, script)`, the existing `playGame` loop run on a game that already exists. `playGame(script)` becomes `playGameOn(Flow.newGame(), script)`.

**Existing chapter tests need a bet first.** `Chapters.dialsLocked` is now true until a bet is placed or skipped. Give the `chap` helper a third argument, `chap(id, fn, ownBet)`. When `ownBet` is not true, the helper calls `Chapters.skipBet(cg)` right after `Chapters.start`. When it is true, the script places or skips the bet itself in year 1. Do not weaken any other assertion.

The expected votes come from `calibration/proto-votes-output.txt`:
- **MILD:** steel mean +1.10, car status never worse than Uneasy, shopper 1.72%, squeeze $659.
- **FORT:** steel +3.32, car workers laid off, shopper 8.7%, squeeze $3,329, one unpaid farm year then aid.
- **STEEL:** steel +2.34, shopper 0.06%.

- [ ] **Step 2: Run and see them fail.** Run `node games/customs-house/dev/check.js`.
- [ ] **Step 3: Add the bet helpers and forecast memory** to `promises.js`, `chapters.js` and `flow.js`. Update the `chap` helper.
- [ ] **Step 4: Write `vote.js`, `mandates.js` and `gazette.js`.**
- [ ] **Step 5: Run and see everything pass.** Every earlier test still passes, and there are 11 new tests.
- [ ] **Step 6: Commit** (orchestrator). Message: "Customs House: bets, the Vote, mandates, Gazette logic".

---

### Task 2: Stage 2 text (`content.js`)

**Files:** modify `content.js`; create `dev/content4-check.js`, a standalone runner.

Follow the same writing rules as before. Tollbridge is comic about his own bluster, never cruel. The Vote lines are warm and specific. Nothing here lectures.

**Produces:**
- **For each of the six promises** in `promises`:
  - `question`: the one-line bet question.
  - `answers: {tollbridge, between, economists}`: three short answers. `economists` is what most economists expect.
  - `gotRight: {kept, partly, broken}` and `leftOut: {kept, partly, broken}`: one sentence each, using the placeholders that promise already has.
    - `gotRight.broken` must still find something true. For example, foreignPays: "Foreign sellers did pay a little: {foreignCents} cents of each dollar."
    - `leftOut.kept` must still name the price. For example, standAlone: "Families paid more for radios for years to get there."
  - **Questions (fixed):**
    - foreignPays: "Who pays most of a tariff?"
    - jobsBack: "Counting every job, does Tollandia end up with more?"
    - factoriesHome: "Do the factories come home?"
    - theyFold: "Does Eastmark fold?"
    - standAlone: "Will our factories stand on their own?"
    - treasuryBillions: "Does the treasury keep the money?"
  - Remove "0 of 43" from `jobsBack.economists` and replace it with the mechanism, in one line. Add `sourcesSurveyNote`: one sentence with the 2018 survey fact (0 of 43 economists agreed steel tariffs would help), for the sources page.
- **`bets`:** `{prompt:'Place your bet', skip:'Skip the bet', youBet:'You bet: {answer}', calledIt:'You called it.', missedIt:'Not this time.', who:{tollbridge:'President Tollbridge', between:'Somewhere in between', economists:'Most economists'}}`
- **`takeaway`:** `{gotRight:'What he got right', leftOut:'What he left out', economists:'What most economists expected', whatIfLead}`. `whatIfLead` moves here from `clarity`.
- **`gazette`:**
  - `{masthead:'The Tollandia Gazette', edition:'Year {n}', finalEdition:'Final Edition', fullReport:'Full report', numbers:{familyCost:'A family paid', jobs:'Jobs, all told', treasuryB:'Treasury'}, missLead:'Forecast and what happened', miss:{retaliation, court, surge}}`. Each `miss` line uses `{forecastCost} {actualCost}`.
  - `headlines:{refunds, retaliation, downstream, removal, diversion, domesticFollow, passThrough, surge, calm, rebate, quietShops}`: one newspaper headline each, in plain words, at most 8 words, with no placeholders.
- **`mandates`:** `{title:'Your mandate', pick:'What did you promise the voters?', steelTown:{name, pitch}, treasury:{name, pitch}, lowPrices:{name, pitch}, none:{name, pitch}, delivered:'Delivered', notDelivered:'Not delivered', price:'What it cost: {costPerFamily} a family each year. Worst year for car plants: {carJobsWorst} jobs.'}`
- **`vote`:**
  - `{title:'The Vote', intro, yes:'Yes', no:'No', shrug:'Shrug', lines:{steelworker:{jobSaved, jobLost, nothing}, carworker:{jobSaved, layoffs, didNotNotice, nothing}, farmer:{lostSales, checkCame, nothing}, shopper:{rebate, prices, didNotNotice, nothing}, diner:{emptyTables, didNotNotice, nothing}}, result:{passes, fails, split, nothing}, lesson, tollbridge:{passes, fails, split, nothing}}`
  - Each line is one short first-person sentence. For example, shopper.didNotNotice: "Everything costs a bit more. I couldn't tell you why."
  - `lesson` is one plain sentence: the gains are concentrated and easy to see, and the costs are spread thin and easy to miss.
- **`chapters.*.image`:** `assets/chap-who-pays.jpg` and so on, for the five chapters and `yourPlan`.
- **`president.images`** gains `bet: 'assets/president-bet.jpg'` and `caught: 'assets/president-caught.jpg'`.
- **`young.images`:** `{young:'assets/factory-young.jpg', grown:'assets/factory-grown.jpg', lazy:'assets/factory-lazy.jpg'}`.
- **`ui`** gains `mute:'Sound off'` and `unmute:'Sound on'`.

- [ ] **Step 1: Write the failing tests in `dev/content4-check.js`**

```js
const C = require('../content.js');
test('content4: every promise has a bet and two honest lines', () => { ['foreignPays','jobsBack','factoriesHome','theyFold','standAlone','treasuryBillions'].forEach(id => { const p = C.promises[id]; ok(p.question && p.answers.tollbridge && p.answers.between && p.answers.economists, id); ['kept','partly','broken'].forEach(s => ok(p.gotRight[s] && p.leftOut[s], id + '.' + s)); }); ok(!/43/.test(C.promises.jobsBack.economists) && /43/.test(C.sourcesSurveyNote)); });
test('content4: gazette, mandates, vote', () => { ['refunds','retaliation','downstream','removal','diversion','domesticFollow','passThrough','surge','calm','rebate','quietShops'].forEach(k => { ok(C.gazette.headlines[k] && C.gazette.headlines[k].split(' ').length <= 8 && !/[{}]/.test(C.gazette.headlines[k]), k); }); ['retaliation','court','surge'].forEach(k => ok(C.gazette.miss[k], k)); ['steelTown','treasury','lowPrices','none'].forEach(k => ok(C.mandates[k].name && C.mandates[k].pitch, k)); const L = C.vote.lines; ok(L.steelworker.jobSaved && L.carworker.layoffs && L.carworker.didNotNotice && L.farmer.checkCame && L.shopper.didNotNotice && L.shopper.rebate && L.diner.emptyTables); ['passes','fails','split','nothing'].forEach(k => ok(C.vote.result[k] && C.vote.tollbridge[k], k)); ok(C.vote.lesson && C.bets.skip && C.takeaway.gotRight); });
test('content4: every new image exists', () => { const fs = require('fs'), path = require('path'); const imgs = JSON.stringify(C).match(/assets\/[a-z-]+\.jpg/g); ok(imgs.length >= 35, imgs.length); imgs.forEach(p => ok(fs.existsSync(path.join(__dirname, '..', p)), p)); });
test('content4: tone checks', () => { const src = require('fs').readFileSync(__dirname + '/../content.js', 'utf8'); ok(!/trump/i.test(src) && !/\bclick/i.test(src) && !/home makers?/i.test(src)); });
```

- [ ] **Step 2: Run and see it fail. Step 3: Write the content. Step 4: Run and see it pass** (`ok 4 tests`, and `dev/check.js` still passes).
- [ ] **Step 5: Commit** (orchestrator, after merging the tests). Message: "Customs House: Stage 2 text".

---

### Task 3: Bet strip, Gazette, final edition, mandate, the Vote, art, sound

**Files:** modify `index.html`, `style.css`, `ui.js`, `game.js` (and its split file if one exists) and `dev/walkthrough.js`. Do not change pure modules. If you find a bug in one, report it.

**Produces:** `UI.thunk()` plays the stamp sound: a short low thud made with WebAudio (one oscillator, about 90Hz dropping to 50Hz, plus a 60ms noise burst). It does nothing when muted, before the first tap, or when there is no `AudioContext`. `window.CH` gains `CH.muted`.

**What to build:**

1. **Bet strip** (chapters 1–5).
   - When a chapter board opens, a strip sits above the bottom sheet. It shows `president-bet.jpg`, the promise in the bubble, the `question`, three large answer buttons from `answers`, and a small "Skip the bet" link.
   - The dials are disabled until `placeBet` or `skipBet`. After that, the strip collapses to one line built from `bets.youBet`.
   - The economists' expectation is **not** shown before the takeaway, except as the wording of the `economists` answer button.
2. **Takeaway** (rewritten so each fact is said once).
   - Chapter title.
   - One big stamp (`UI.stamp`, with `UI.thunk()` as it lands).
   - One sentence: `takeawayDetail`, filled in.
   - Three short labelled lines: `gotRight[stamp]`, `leftOut[stamp]`, and the economists' line.
   - The bet line: `youBet`, plus `calledIt` or `missedIt`. Nothing is shown when `called` is null.
   - The "How we checked" toggle.
   - The Next chapter and All chapters buttons.
   - Tollbridge's portrait matches the stamp: `proud` for kept, `caught` for partly, `sulk` for broken.
   - The what-if lead still shows when the result is not `shown`.
3. **Gazette page.** This replaces the report modal after every Next Year, in chapters and in Your Plan.
   - The masthead (in Rye), the edition line, the headline from `gazette.headlines[edition.headline]`, and the engraving image.
   - The current picture, reusing the picture zone's renderer on the real report.
   - The three numbers.
   - The lesson sentence (the existing `lessons[...]` text), as the article's first line.
   - The `miss` block, when there is one.
   - **Full report**, which opens the existing report modal, and **Continue**.
   - In chapters, the same page is used with the chapter's picture.
4. **Mandate picker.** After the recap card and before year 1 of Your Plan, a modal offers four cards (name and pitch). It calls `Flow.setMandate`. A small "Mandate: …" chip sits in the board header.
5. **Final edition** (the verdict screen, rebuilt). It is one page, in this order:
   - The masthead with "Final Edition", and a headline: the consensus title with its grade.
   - **The mandate stamp** (DELIVERED or NOT DELIVERED, with the `price` line). Skip this when the mandate is `none`.
   - **The consensus grade** on one line, with its reason and the "How is this graded?" toggle, which also shows `gradeNote`.
   - **The Vote:** five small portraits in a row, each with a YES, NO or SHRUG mark. Tapping one shows its line. Under them: the result line, the `lesson` sentence, and Tollbridge's closing line with a matching portrait.
   - **The ledger:** six small stamps in a row or a 2×3 grid. Tapping one expands its question, `gotRight`, `leftOut` and "How we checked". Untried rows show the untried text.
   - **The economists:** five portrait chips with grade letters. Tapping one shows that economist's line and the "How is this graded?" text.
   - The buttons **Full report** (the "By the numbers" facts), **Play again** and **Sources**.
   - On a 390px phone, with everything collapsed, the page is at most 1,800px tall.
6. **Art.**
   - The chapter list cards get their vignette, in a fixed `aspect-ratio` box with `alt` text.
   - The electronics tab and `lettingGo` show the `young`, `grown` or `lazy` factory image, with the text chip kept as its caption.
   - The sources page shows `sourcesSurveyNote` with the promise note.
7. **Sound.** A mute button sits in the page header, with its state kept in the progress storage under `muted` (default: sound on). `UI.thunk()` plays on every stamp landing.
8. **Progress storage** gains `bets:{chapterId: pick}`, `called:{chapterId: bool}` and `muted`. Unknown or old keys are ignored. The chapter list shows a small tick on chapters where the player called it.

- [ ] **Step 1: Update `dev/walkthrough.js`.** Keep the Stage 1 steps, and change or add these:
  1. Before load, seed storage with the old shape `{"done":{"takingAway":true,"whoPays":true}}` (on a second pass; the first pass keeps storage throwing). Assert there are no errors and that the chapter list shows.
  2. Chapter 1: assert the dials are disabled before a bet. Double-tap the `economists` answer and assert `CH.cg.bet === 'economists'`. After the chapter, assert the takeaway has the "You called it." text, exactly one stamp, and both the got-right and left-out labels. `api.shot('03-takeaway-ch1')`.
  3. After the first Next Year in chapter 1, assert the **Gazette** page shows (masthead text, a headline, an image, three numbers). Then tap Full report and assert the report modal opens. `api.shot('02b-gazette')`.
  4. Chapter 2: press "Skip the bet". Assert the dials unlock, and that the takeaway has neither "You called it." nor "Not this time.".
  5. Your Plan: pick the "Protect the steel town" mandate and assert the header chip. In year 3 or year 5, assert the Gazette shows the `miss` block (the first-choice script reaches the court year). At the end, assert:
     - the mandate stamp text
     - five vote marks, and that tapping one shows a line
     - six ledger stamps, and that tapping one expands it
     - five economist chips
     - `document.documentElement.scrollHeight <= 1800` at 390px wide with everything collapsed
     
     `api.shot('08-final-edition')`.
  6. Mute: tap the mute button and assert `CH.muted === true` and that it persists after Play again.
- [ ] **Step 2: Run it and see it fail. Step 3: Build.**
- [ ] **Step 4: Run every check,** the same five commands as Stage 1 Task 5 Step 4, with the phone walkthrough passing three runs in a row. Open the phone screenshots yourself (at most 2 rounds of fixes) and report honestly what still looks weak.
- [ ] **Step 5: Commit** (orchestrator, after viewing the screenshots). Message: "Customs House: bets, Gazette, mandates, the Vote, final edition".

---

## Final check (orchestrator)

- Run all five commands. Look at the phone screenshots: a chapter board with the bet strip, a Gazette page, a takeaway, the mandate picker and the final edition.
- Run `grep -rl "Trump" games/customs-house --exclude-dir=art-src --exclude-dir=assets`. It prints nothing.
- Run one Sonnet review of the stage's diff against the spec. It covers:
  - the Review Focus list
  - whether every stamp, vote and number matches its module's output
  - whether any line is preachy or overstates the research
  - whether the got-right and left-out lines are fair in both directions
  
  At most one fix round, made by that agent.
- Push, then open or update the PR into main. Give Josh a short summary with screenshots, what looks weak, and the actual cost.
