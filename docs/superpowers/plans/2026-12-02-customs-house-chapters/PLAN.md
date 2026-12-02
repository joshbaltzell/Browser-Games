# Customs House Chapters and Promise Ledger: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Customs House teaches one idea at a time. There are five short chapters, each with a promise that is stamped against the player's own numbers. The 8-year "Your Plan" game follows, with a Promise Ledger and clarity fixes.

**Architecture:**
- The model is not changed: `params.js`, `sim.js` and the `verdict.js` formulas stay as they are.
- The year-independent rules move out of `flow.js` into a new pure module, `rules.js`. `flow.js` and the new `chapters.js` both use it, so chapters and Your Plan cannot drift apart.
- `promises.js` (pure) stamps each promise from a list of reports.
- `game.js` gains a chapter list, a chapter board, promise and takeaway cards, and the ledger.

**Tech stack:** HTML, CSS, classic-script JavaScript (no modules, no build), Node 22 for `dev/check.js`, and headless Chrome over CDP for the walkthrough.

**Spec:** `docs/superpowers/specs/2026-12-02-customs-house-chapters-design.md`. It builds on `docs/superpowers/specs/2026-11-29-customs-house-design.md`. The research is in `docs/research/2026-11-29-tariff-economics.md`.

**Branch:** `customs-house` (PR #25 is still open). Add to that PR. Do not open a new one.

## How this runs (orchestrator)

| Step | Agent | Model | Runs |
|---|---|---|---|
| Task 1: rules, chapters, promises (pure logic and tests) | general-purpose | **sonnet** | in parallel with Task 2 |
| Task 2: all new text | general-purpose | **sonnet** | in parallel with Task 1 |
| Task 3: screens, clarity fixes, walkthrough | general-purpose | **sonnet** | after Tasks 1 and 2; at most 2 screenshot rounds |
| Final review | general-purpose | **sonnet** | one review of the whole branch, at most one fix round |

- Always pass `model: "sonnet"`. Never use Fable. Use Opus only if a task reports BLOCKED twice.
- **Subagents write all the code, including one-line fixes, and never run git.** The orchestrator runs the checks, looks at the screenshots itself, and commits.
- There are no review agents per task and no feel-tuning loops.
- Expected cost is about **$12–18**. Tell Josh if it looks like going over $25.
- Brief each agent with: the task number; the files it may touch; "Read the plan's Global Constraints, Review Focus and your task, plus the spec"; "Do not run git. Do not change params.js, sim.js or the verdict formulas. If a calibrated test fails after you've checked your code against the plan, stop and report it"; and "Report honestly what still looks weak."

**Orchestrator checks before each commit:**
- `node games/customs-house/dev/check.js` passes with the expected test count.
- After Task 3, also run:
  - both walkthroughs (desktop, and `MOB=1 VW=390 VH=844`)
  - `node tools/pages-check.js games/customs-house`
  - `node tools/cdp-smoke.js games/customs-house/index.html`
- After Task 3, look at the phone screenshots: chapter list, one promise card, one takeaway, the ledger.
- `grep -rl "Trump" games/customs-house --exclude-dir=art-src --exclude-dir=assets` prints nothing.

## Global Constraints

- **Everything from the first plan still applies** (`docs/superpowers/plans/2026-11-29-customs-house/PLAN.md`, Global Constraints):
  - it runs from `file://`
  - modules use the classic-script pattern `var X = (function(){...})(); if (typeof module !== 'undefined') module.exports = X;`
  - pure modules use no DOM, `Date` or `Math.random`
  - the palette and fonts are unchanged
  - no Monopoly trade dress
  - touch wording
  - the word "Trump" never appears
- **Script order in `index.html`:** `params.js, content.js, sim.js, rules.js, verdict.js, flow.js, chapters.js, promises.js, ui.js, game.js`.
- **No changes** to `params.js`, `sim.js`, or the metrics and score formulas in `verdict.js`. All 35 existing tests must still pass unchanged.
- **Phone portrait at 390×844:** no horizontal scroll on any new screen, and tap targets at least 44px tall.
- **Progress storage:** `localStorage` key `customs-house-progress`, value `{"done":{"<chapterId>":true}}`. Every read and write goes in try/catch, and the game works without storage.
- **Promise stamps** come only from `Promises.judge` or `Promises.ledger`. Never hard-code a stamp.
- **English only.** This game has no translations.

## Review Focus

1. **A chapter where the player never triggers the idea** (key dial left at 0 or too low, or Everyone chosen in chapter 3) shows the what-if numbers with the `whatIfLead` line. It never shows a stamp or numbers from an empty run. Tests: `chapters: mustSee false at rate 0 and whatIf shows it` (Task 1) and walkthrough step 4 (Task 3).
2. **Replaying a chapter, or jumping between chapters and Your Plan,** starts fresh, with no leftover policy, flags or locked supply chains. Tests: `chapters: start() is fresh after a finished chapter` (Task 1) and walkthrough step 7 (Task 3).
3. **Blocked or empty storage** (private mode) still shows the chapter list with nothing stamped DONE, and finishing a chapter does not throw. Test: walkthrough step 1 runs with `localStorage` stubbed to throw (Task 3).
4. **A promise with nothing to judge** (for example, no steel tariff in Your Plan) stamps `untried`. It never shows NaN, or a BROKEN stamp built from zeros. Test: `promises: untried when nothing to judge` (Task 1).
5. **Double taps** on chapter buttons, telegram choices, Next Year and Next chapter apply exactly once. Test: the walkthrough double-clicks Next Year in a chapter and checks that `CH.cg.year` rose by 1 (Task 3).

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `games/customs-house/rules.js` | `Rules`: the shared year-independent rules (retaliation, choices, step options, locking moved supply chains) | 1 |
| `games/customs-house/flow.js` | Delegates to `Rules`; adds `flags.standoff` | 1 |
| `games/customs-house/chapters.js` | `Chapters`: five chapter definitions and a chapter runner | 1 |
| `games/customs-house/promises.js` | `Promises`: promise measures and stamps | 1 |
| `games/customs-house/content.js` | Adds `chapters`, `promises`, `clarity` and `promiseSourceNote`; fixes STOP placement and the `newlaw` text | 2 |
| `games/customs-house/dev/check.js` | Appends Task 1 and Task 2 test sections above `// ---- run ----` | 1, 2 |
| `games/customs-house/index.html`, `style.css`, `ui.js`, `game.js` | Chapter list, chapter board, promise and takeaway cards, section-filtered report, ledger, clarity fixes; removes the Act I screen | 3 |
| `games/customs-house/dev/walkthrough.js` | Plays every chapter, then Your Plan | 3 |

Tasks 1 and 2 touch different files except `dev/check.js`. **Task 2 writes its tests to `dev/content2-check.js`**, and the orchestrator merges them into `check.js`, as last time.

---

### Task 1: Shared rules, chapters, promises

**Files:**
- Create: `games/customs-house/rules.js`, `chapters.js`, `promises.js`
- Modify: `games/customs-house/flow.js` (delegate to `Rules`; record `flags.standoff`)
- Modify: `games/customs-house/dev/check.js` (append sections; add `Rules`, `Chapters` and `Promises` globals at the top)

**Interfaces:**
- **Consumes:** `PARAMS`, `Sim` (Task 1 of the first plan). The YearReport fields are listed in the first plan's Task 1 Interfaces: `actual`, `noTariff`, `effect`, `bar`, `aid`, `refund`, `households`, `money`, `costPerSteelJob`, `policy`, `opts`.
- **Produces `Rules`** (pure):
  - `Rules.clonePolicy(p) -> Policy`
  - `Rules.zeroRates(policy)`: sets every rate to 0 and keeps the targets (mutates).
  - `Rules.retaliates(policy, eligible) -> bool`: `eligible && Sim.avgEastTariff(policy) >= RETAL_TRIGGER`.
  - `Rules.applyChoice(policy, flags, eventId, choiceId)` (mutates):
    - `surge/protect`: steel becomes `{0.25,'all'}` and `lobby='accepted'`. `surge/decline`: `lobby='declined'`.
    - `eastmark/hold`: `retalHold=true`. `eastmark/deal`: `zeroRates`, and `deal=true`.
    - `farmaid/pay`: `payAid=true`.
    - `election/drop`: `zeroRates`.
  - `Rules.stepOpts({policy, flags, world, retalEligible, refund}) -> opts`, where opts is `{world, retal: retaliates(policy, retalEligible), grainBonus: flags.deal ? DEAL_GRAIN_BONUS : 0, payAid: !!flags.payAid}`, plus `refund` when it is above 0.
  - `Rules.lockMoved(sim, keys, fromReport)`: for each key, sets `sim.econ.prod[k].eastBase = fromReport.actual.prod[k].shE`.
  - `Rules.movedKeys(reports) -> string[]`: keys whose policy had `target==='east' && rate>0` in at least 2 of the given reports.
- **Changes to `Flow`:**
  - It uses the `Rules` functions above in place of its private copies. Behavior is identical.
  - `newGame().flags` gains `standoff:false`. `nextYear` sets `flags.standoff=true` when that year's event is `eastmark/standoff`.
  - It exports `Flow.lessonFor` unchanged.
- **Produces `Chapters`** (pure):
  - `Chapters.IDS = ['whoPays','savingMill','oneCountry','hitBack','takingAway']`.
  - `Chapters.def(id) -> {id, n, years, dials:string[], target:'all'|'east'|null, start:Policy, lockedYears:number[], showGrain:bool, households:string[], report:string[], promise:string, preRun:{years, policy}|null, courtYear:number|null}`. `target:null` means the toggle is shown and the player chooses.
  - `Chapters.start(id) -> ChapterGame {id, def, sim, year:0, policy, startPolicy, flags:{deal:false, payAid:false, retalHold:false, standoff:false, courtStruck:false, moved:[]}, chosenYear:0, preReports:YearReport[]}`.
  - `Chapters.currentEvent(cg) -> {id, variant, choices}|null` for chapter year `cg.year+1`.
  - `Chapters.choose(cg, choiceId)`: ignores a choice that isn't offered, and a second choice in the same year.
  - `Chapters.setDial(cg, key, rate, target)`: ignores keys not in `def.dials`, and ignores everything while `dialsLocked`. Forces `target` to `def.target` when that is not null.
  - `Chapters.dialsLocked(cg) -> bool`: true when `cg.year+1` is in `def.lockedYears`, or `def.dials` is empty.
  - `Chapters.nextYear(cg) -> YearReport`
  - `Chapters.isOver(cg) -> bool`: `cg.year >= def.years`.
  - `Chapters.reports(cg) -> YearReport[]`: `preReports` followed by the player's years.
  - `Chapters.mustSee(cg) -> bool`
  - `Chapters.whatIf(id) -> ChapterGame`: a finished run with the scripted play.
  - `Chapters.lessonFor(cg, report, prev) -> lessonKey`
  - `Chapters.result(cg) -> {shown:bool, from:ChapterGame /* cg if shown, else whatIf(id) */, promise:PromiseResult}`.
- **Produces `Promises`** (pure):
  - `Promises.IDS = ['foreignPays','jobsBack','factoriesHome','theyFold','treasuryBillions']`.
  - `Promises.judge(id, reports, flags) -> PromiseResult {id, stamp:'kept'|'partly'|'broken'|'untried', value:number|null, numbers:{...}}`.
  - `Promises.ledger(game) -> PromiseResult[5]`: Your Plan, using `game.sim.history` and `game.flags`.
  - **Units in `numbers`, which Task 2's placeholders and Task 3's formatting rely on:**
    - `foreignCents` is a number from 0 to 100.
    - `steelJobs` and `carJobs` are whole jobs (×1000 already applied). `carJobs` is negative when jobs were lost.
    - `costPerJob` is dollars per year, or null.
    - `homePct`, `otherPct` and `farmLossPct` are percents.
    - `aidB`, `grossB`, `netB` and `refundB` are dollars in billions.

**Chapter definitions** (all are 3 years except `takingAway`, which is 2; `households` is listed in display order):

| id | n | dials | target | start | lockedYears | showGrain | households | report | promise | preRun / court |
|---|---|---|---|---|---|---|---|---|---|---|
| whoPays | 1 | clothing | all | zero | [] | no | shopper | lesson, bar, people | foreignPays | none |
| savingMill | 2 | steel | all | zero | [] | no | steelworker, carworker | lesson, jobs, people | jobsBack | none |
| oneCountry | 3 | electronics | null (starts `east`) | zero | [] | no | shopper | lesson, trade, jobs | factoriesHome | none |
| hitBack | 4 | steel, cars, electronics, clothing | east | all four at 0.25 east | [1] | yes | farmer, shopper | lesson, grain, people, treasury | theyFold | none |
| takingAway | 5 | none | n/a | zero | [1,2] | no | shopper, steelworker | lesson, prices, jobs, treasury | treasuryBillions | preRun 3 years of `{steel:[.25,'all'], clothing:[.25,'east']}`; courtYear 1 |

**Chapter rules:**
- **No chapter uses a world price change** (`world: {}`). There is no surge anywhere in the chapters.
- **`hitBack`:**
  - Retaliation is eligible from chapter year 1 (`retalEligible = true`).
  - In year 2, the event is `{id:'eastmark', variant:'standoff', choices:['hold','deal']}`, and `flags.standoff=true` is set.
  - In year 3, the event is `farmaid`: variant `hit` with choices `['pay','refuse']` if year 2 had `actual.farmLoss > 0`, otherwise `harvest` with no choices.
  - Choices go through `Rules.applyChoice`.
- **`takingAway`:**
  - `start()` runs the pre-run years into `preReports` (`Sim.step` with `{}` options).
  - In chapter year 1, the event is `{id:'court', variant:'struck', choices:[]}`. `nextYear` then uses a zero policy and `refund = preReports[2].actual.revenue`. Before the step, it calls `Rules.lockMoved(sim, Rules.movedKeys(preReports), preReports[2])`, then sets `flags.courtStruck = true` and `flags.moved = movedKeys`.
  - In chapter year 2, there is no event and the policy is zero.
- **Other chapters have no events** (`null`).
- **`mustSee(cg)`**, checked on the player's years only, ignoring `preReports`. Let `last` be the final report.
  - **`whoPays`:** some year has `policy.clothing.rate > 0`.
  - **`savingMill`:** `last.effect.jobs.steel > 0.2 && last.effect.jobs.cars < -0.2`.
  - **`oneCountry`:** `last.policy.electronics.target === 'east' && last.policy.electronics.rate > 0 && last.actual.prod.electronics.shE < 0.7 - 0.02`.
  - **`hitBack`:** always true, because year 1 is locked at 25%.
  - **`takingAway`:** always true.
- **`whatIf(id)`:** `start(id)`. The key dial (the first entry of `def.dials`) goes to 0.25 with `def.target` (`'east'` for `oneCountry`). For `hitBack`, choose `hold` and then `refuse`. Then step to the end.
- **`lessonFor(cg, report, prev)`:**
  - `takingAway` year 1 returns `'refunds'`, and year 2 returns `'removal'`.
  - Otherwise it returns `Flow.lessonFor(report, prev, cg)`, with `'surge'` mapped to `'calm'`. `cg` carries `flags.courtStruck=false` and `sim`, so `Flow.lessonFor` works on it.

**Promise measures.** Here `R` is the report list and `flags` the game flags. Thresholds are taken from the spec.

| id | untried when | value | kept | partly | numbers |
|---|---|---|---|---|---|
| foreignPays | `Σ actual.revenue <= 0` | `Σ actual.foreign / Σ actual.revenue` | ≥ 0.5 | ≥ 0.25 | `foreignCents = value*100` |
| jobsBack | no report has `policy.steel.rate > 0` | over those reports: `gained = mean(effect.jobs.steel)`, `net = mean(effect.jobs.steel + effect.jobs.cars)`; value = net | `gained > 0.2 && net >= 0` | `gained > 0.2` | `steelJobs = gained*1000`, `carJobs = mean(effect.jobs.cars)*1000`, `costPerJob` = the last non-null `costPerSteelJob` in those reports, or null |
| factoriesHome | `lost <= 1e-6` | over reports and keys with `policy[k].target==='east' && rate>0`, weighted by `PRODUCTS[k].spend`: `lost += noTariff.qE - actual.qE`, `home += actual.qD - noTariff.qD`, `other += actual.qO - noTariff.qO`; value = `home/lost` | ≥ 0.5 | ≥ 0.2 | `homePct = max(0, home/lost)*100`, `otherPct = max(0, other/lost)*100` |
| theyFold | `!flags.standoff && no report has actual.retal` | `flags.deal ? 1 : 0` | never (a deal needs dropping your own tariffs) | `flags.deal` | `farmLossPct = mean(actual.farmLoss)/GRAIN_EXPORT*100`, `aidB = Σ money.aidB` |
| treasuryBillions | `Σ money.revenueB <= 0` | `Σ money.netB / Σ money.revenueB` | ≥ 0.75 | ≥ 0.25 | `grossB`, `netB`, `refundB = Σ money.refundB` |

The prev/actual/noTariff product fields used above (`qD`, `qE`, `qO`, `shE`) are defined in the first plan's `EconYear`. **For chapters, `Chapters.result` judges over `Chapters.reports(from)`.** That includes the pre-run, so `takingAway`'s revenue counts.

- [ ] **Step 1: Append the failing tests to `dev/check.js`**

Helper: `chap(id, fn)` starts a chapter, calls `fn(cg, y)` at the start of each year (`y` from 1), then `nextYear` until the chapter is over, and returns `cg`.

```js
const P25 = {steel:[.25,'all'],cars:[.25,'all'],electronics:[.25,'all'],clothing:[.25,'all']};
test('rules: flow still behaves after the move', () => { const g = playGame(STEEL); ok(g.sim.history.length === 8); ok(typeof Rules.applyChoice === 'function' && typeof Rules.stepOpts === 'function'); });
test('rules: retaliation needs eligibility and a 25% Eastmark average', () => { const p = pol(P25); ok(Rules.retaliates(p, true)); ok(!Rules.retaliates(p, false)); ok(!Rules.retaliates(pol({steel:[.25,'all']}), true)); });
test('flow: standoff is recorded', () => { const g = playGame({...FORT, stopAfter: 3}); ok(g.flags.standoff === true); ok(playGame({...FREE, stopAfter: 3}).flags.standoff === false); });
test('chapters: whoPays at 25% shows who pays', () => { const cg = chap('whoPays', (c) => Chapters.setDial(c, 'clothing', .25, 'east')); ok(cg.policy.clothing.target === 'all', 'target forced'); ok(Chapters.mustSee(cg)); const r = Chapters.result(cg); ok(r.shown && r.promise.stamp === 'broken'); near(r.promise.numbers.foreignCents, 10, 1e-6); });
test('chapters: savingMill costs more car jobs than it saves', () => { const r = Chapters.result(chap('savingMill', c => Chapters.setDial(c, 'steel', .25, 'all'))); ok(r.shown && r.promise.stamp === 'partly', r.promise.stamp); ok(r.promise.numbers.steelJobs > 1500 && r.promise.numbers.steelJobs < 2500, r.promise.numbers.steelJobs); ok(r.promise.numbers.carJobs < -r.promise.numbers.steelJobs); ok(r.promise.numbers.costPerJob > 6.5e5 && r.promise.numbers.costPerJob < 1e6, r.promise.numbers.costPerJob); });
test('chapters: oneCountry diverts trade, home gains nothing', () => { const cg = chap('oneCountry', c => Chapters.setDial(c, 'electronics', .25, 'east')); ok(Chapters.mustSee(cg)); const p = Chapters.result(cg).promise; ok(p.stamp === 'broken'); ok(p.numbers.otherPct > 60 && p.numbers.otherPct < 80, p.numbers.otherPct); ok(p.numbers.homePct < 5); });
test('chapters: oneCountry with Everyone falls back to the what-if', () => { const cg = chap('oneCountry', c => Chapters.setDial(c, 'electronics', .25, 'all')); ok(!Chapters.mustSee(cg)); const r = Chapters.result(cg); ok(!r.shown && r.from !== cg && r.promise.stamp === 'broken'); });
test('chapters: hitBack retaliates in year 1 and the dials are locked', () => { const cg = Chapters.start('hitBack'); ok(Chapters.dialsLocked(cg)); Chapters.setDial(cg, 'steel', 0, 'east'); const y1 = Chapters.nextYear(cg); ok(y1.actual.retal); near(y1.actual.farmLoss, 109.2, 0.01); ok(Chapters.currentEvent(cg).variant === 'standoff'); });
test('chapters: hitBack deal is partly kept, hold is broken', () => { const play = c1 => chap('hitBack', (c, y) => { const e = Chapters.currentEvent(c); if (e && e.choices.length) Chapters.choose(c, e.id === 'eastmark' ? c1 : 'refuse'); }); const d = Chapters.result(play('deal')).promise, h = Chapters.result(play('hold')).promise; ok(d.stamp === 'partly' && h.stamp === 'broken'); ok(h.numbers.farmLossPct > 25 && h.numbers.farmLossPct < 35, h.numbers.farmLossPct); });
test('chapters: takingAway removal is not a clean undo', () => { const cg = chap('takingAway', () => {}); const R = Chapters.reports(cg); ok(R.length === 5); const y1 = R[3]; near(y1.actual.prod.clothing.PE, 1, 1e-9); ok(y1.actual.prod.clothing.PD > 1.005); ok(y1.refund > 0); ok(y1.actual.prod.steel.jobs < R[2].actual.prod.steel.jobs); ok(cg.flags.moved.includes('clothing')); ok(R[4].actual.prod.clothing.shE < 0.55); const p = Chapters.result(cg).promise; ok(p.stamp === 'partly', p.stamp + ' ' + p.value); });
test('chapters: mustSee false at rate 0 and whatIf shows it', () => { Chapters.IDS.slice(0, 3).forEach(id => { const cg = chap(id, () => {}); ok(!Chapters.mustSee(cg), id); const r = Chapters.result(cg); ok(!r.shown && Chapters.mustSee(r.from), id + ' whatIf'); ok(r.promise.stamp !== 'untried', id); }); });
test('chapters: start() is fresh after a finished chapter', () => { chap('takingAway', () => {}); chap('hitBack', (c) => { const e = Chapters.currentEvent(c); if (e && e.choices.length) Chapters.choose(c, e.choices[1]); }); const a = Chapters.start('takingAway'), b = Chapters.start('hitBack'); ok(a.year === 0 && a.preReports.length === 3 && a.flags.moved.length === 0); ok(!b.flags.deal && b.policy.steel.rate === .25); ok(Chapters.start('oneCountry').sim.econ.prod.electronics.eastBase === 0.7); });
test('chapters: lessons', () => { const cg = chap('takingAway', () => {}); const R = Chapters.reports(cg); ok(Chapters.lessonFor(cg, R[3], R[2]) === 'refunds' && Chapters.lessonFor(cg, R[4], R[3]) === 'removal'); const z = chap('savingMill', () => {}); ok(Chapters.lessonFor(z, z.sim.history[1], z.sim.history[0]) === 'calm'); });
test('promises: untried when nothing to judge', () => { const L = Promises.ledger(playGame(FREE)); ok(L.length === 5 && L.every(p => p.stamp === 'untried'), L.map(p => p.stamp).join()); ok(allFinite(L.map(p => p.numbers))); });
test('promises: ledger for fortress', () => { const L = Promises.ledger(playGame(FORT)); const s = Object.fromEntries(L.map(p => [p.id, p.stamp])); ok(s.foreignPays === 'broken' && s.theyFold === 'broken'); ok(['partly','kept'].includes(s.treasuryBillions)); ok(s.factoriesHome === 'untried', 'fortress targets everyone'); });
test('promises: deal ledger', () => { const s = Object.fromEntries(Promises.ledger(playGame(DEAL)).map(p => [p.id, p.stamp])); ok(s.theyFold === 'partly'); });
test('pure modules: no Date or Math.random', () => { ['rules.js','chapters.js','promises.js'].forEach(f => ok(!/Math\.random|Date/.test(require('fs').readFileSync(__dirname + '/../' + f, 'utf8')), f)); });
```

These expected values come from a calibration run of the same model on 2026-12-02:
- `savingMill` at 25%: steel jobs 1.33/2.08/2.67 thousand, cars −1.84/−2.54/−3.16, cost per job about $1.29M/$940k/$777k (the last is the one used).
- `oneCountry`: about 71% diverted, home about −1%.
- `hitBack` hold: farm loss 109.2/126/126, mean about 30%.
- `takingAway`: treasury net/gross about 0.68, and the clothing Eastmark share is locked at about 0.47.

- [ ] **Step 2: Run the tests and see them fail.** Run `node games/customs-house/dev/check.js`. Expected: the new tests fail (`Rules` and the other new modules are missing), and the 35 old tests still pass.

- [ ] **Step 3: Write `rules.js` and change `flow.js` to use it.** Run the checks. The 35 old tests and the three `rules`/`flow` tests pass.

- [ ] **Step 4: Write `chapters.js`, then `promises.js`.**

- [ ] **Step 5: Run the tests and see them pass.** Run `node games/customs-house/dev/check.js`. Expected: `ok 52 tests` (35 old + 17 new).

- [ ] **Step 6: Commit** (orchestrator). Message: "Customs House: shared rules, chapter runner, promise stamps".

---

### Task 2: All new text

**Files:**
- Modify: `games/customs-house/content.js`
- Create: `games/customs-house/dev/content2-check.js` (a standalone runner, like last time's `content-check.js`; the orchestrator merges it)

**Interfaces:**
- **Consumes:**
  - chapter ids, promise ids and `numbers` keys and units (Task 1 Interfaces)
  - the report section keys `lesson, bar, people, jobs, trade, grain, treasury, prices`
  - the existing CONTENT keys
- **Produces:** these additions to `CONTENT`. All strings follow the first plan's writing rules (plain and short, sentences under about 20 words, touch wording, Tollbridge's bluster never cruel, never "Trump").
  - `chapters`:
    - `{ listTitle, listIntro, yourPlan:{title, short, coach, recapTitle, recap} }`
    - plus, for each of the five ids, `{ title, short /* one line on the list card */, coach /* 1–2 sentences before year 1: what to try */, takeaway /* one sentence */, takeawayDetail /* one sentence with that chapter's placeholders */ }`.
    - **Titles:** Who Pays?, Saving the Mill, Aim at One Country, They Hit Back, Taking It Away, Your Plan.
    - **Takeaways** (from the spec):
      - whoPays: "About 90 cents of every tariff dollar is paid at home."
      - savingMill: "A few protected jobs cost a lot each, and steel users lose more jobs than steel gains."
      - oneCountry: "Trade moves to other countries more than it comes home."
      - hitBack: "Exporters pay for import tariffs."
      - takingAway: "Removing a tariff is not a clean undo."
    - **`takeawayDetail` placeholders:**
      - whoPays `{foreignCents}`
      - savingMill `{steelJobs} {carJobs} {costPerJob}`
      - oneCountry `{otherPct} {homePct}`
      - hitBack `{farmLossPct} {aidB}`
      - takingAway `{grossB} {refundB}`
    - **`yourPlan.recap`:** a Fortress recap sentence with `{cost} {shopperPct} {steelJobs} {carJobs} {farm} {treasury}`, plus the sentence "Every number is measured against a Tollandia that never set a tariff."
  - `promises`:
    - `{ title:'The Promise Ledger', intro /* one sentence: the president's promises, checked against your numbers */, economistsLabel:'What most economists expect', happenedLabel:'What happened', stamps:{kept:'Kept', partly:'Partly kept', broken:'Broken', untried:'Not tried'}, howCheckedLabel:'How we checked' }`
    - plus, for each promise id, `{ promise /* Tollbridge, absolute and blustering */, economists /* one plain line from the research */, happened:{kept, partly, broken, untried} /* with the placeholders above */, howChecked /* one sentence stating the threshold from Task 1's table */ }`.
    - **Promise lines** (spec): foreignPays "Foreigners pay it. Not one cent from you."; jobsBack "The jobs will come roaring back."; factoriesHome "The factories will come home."; theyFold "They will fold fast, and farmers will be fine."; treasuryBillions "Billions and billions for the treasury." Add bluster around these core claims.
    - **Economist lines must match the research:**
      - foreignPays: about 90% passed through to buyers.
      - jobsBack: the 2018 IGM survey found 0 of 43 agreed that steel tariffs help; steel-using jobs were lost; $650k–$900k per job.
      - factoriesHome: trade moved to other countries more than it came home.
      - theyFold: soybean exports fell 75% and $28B in aid followed.
      - treasuryBillions: the revenue is real but shrinks, and court refunds went to importers.
    - **`theyFold.happened.kept`** must still exist. It is never shown, so make it short.
  - **Fixed outcomes are disclosed.** Two promises cannot go another way in this model, and their text must say so plainly:
    - **`foreignPays.howChecked`:** foreign sellers always absorb about 10% of a tariff here, because that is what the studies found, so no plan can keep this promise.
    - **`theyFold.howChecked`:** a deal here means dropping your own tariffs, and Eastmark always answers a 25% tariff, so the best this promise can get is "Partly kept".
    
    The other three `howChecked` lines state their threshold and that the result depends on the player's choices.
  - `clarity`:
    - `{ tariffCost:'Tariffs cost them {n}/yr', allPrices:'All price changes {n}/yr', toggleNote:'Eastmark only: other countries can still sell at the old price.', chapterYear:'Year {n} of {m}', startChapter:'Start', nextChapter:'Next chapter', backToChapters:'All chapters', done:'Done', whatIfLead:"You didn't try it here. This is what a 25% tariff would have done:" }`
    - `sections: {bar:'Who paid?', people:'How households did', jobs:'Which jobs changed?', trade:'Where did the trade go?', grain:'What happened to grain?', treasury:'What did the treasury get?', prices:'What happened to prices?'}`
    - `courtLocked: 'The court has struck down the tariffs. Watch what happens next.'`
  - `promiseSourceNote`: "The president's promises echo common arguments made for tariffs in 2018 and 2025. The stamps are the game's own checks against its model."
  - **Edit existing text:**
    - In every `events.*.*.body` that starts lines with "STOP.", move each STOP to the end of its clause ("STEEL PRICES HAVE FALLEN FAST. STOP.").
    - `events.newlaw.moved.body` and `events.newlaw.none.body` must say plainly that the tariff dials are free to set again.

- [ ] **Step 1: Write the failing tests in `dev/content2-check.js`**

```js
const C = require('../content.js');
test('content2: chapters', () => { ['whoPays','savingMill','oneCountry','hitBack','takingAway'].forEach(id => { const c = C.chapters[id]; ok(c && c.title && c.short && c.coach && c.takeaway && c.takeawayDetail, id); }); ok(C.chapters.yourPlan.recap.includes('{cost}') && /never set a tariff/.test(C.chapters.yourPlan.recap)); ok(C.chapters.whoPays.takeawayDetail.includes('{foreignCents}') && C.chapters.savingMill.takeawayDetail.includes('{carJobs}')); });
test('content2: promises', () => { ['foreignPays','jobsBack','factoriesHome','theyFold','treasuryBillions'].forEach(id => { const p = C.promises[id]; ok(p && p.promise && p.economists && p.howChecked, id); ['kept','partly','broken','untried'].forEach(s => ok(p.happened[s], id + '.' + s)); }); ok(/43/.test(C.promises.jobsBack.economists) && /90/.test(C.promises.foreignPays.economists)); ['kept','partly','broken','untried'].forEach(s => ok(C.promises.stamps[s], s)); });
test('content2: clarity and sources note', () => { ['tariffCost','allPrices','toggleNote','chapterYear','nextChapter','backToChapters','whatIfLead','courtLocked'].forEach(k => ok(C.clarity[k], k)); ['bar','people','jobs','trade','grain','treasury','prices'].forEach(k => ok(C.clarity.sections[k], k)); ok(/2018/.test(C.promiseSourceNote)); });
test('content2: STOP ends clauses and newlaw frees the dials', () => { const bodies = []; for (const id in C.events) for (const v in C.events[id]) bodies.push(C.events[id][v].body); ok(bodies.every(b => !/(^|\n)\s*STOP\./.test(b) && !/^STOP/.test(b)), 'no line starts with STOP'); ok(/dial|tariff/i.test(C.events.newlaw.moved.body) && /again/i.test(C.events.newlaw.none.body + C.events.newlaw.moved.body)); });
test('content2: fixed outcomes are disclosed', () => { ok(/always|no plan|every plan/i.test(C.promises.foreignPays.howChecked)); ok(/best|at most|cannot/i.test(C.promises.theyFold.howChecked)); });
test('content2: still never names the real president', () => { ok(!/trump/i.test(require('fs').readFileSync(__dirname + '/../content.js', 'utf8'))); });
```

- [ ] **Step 2: Run it and see it fail.** Run `node games/customs-house/dev/content2-check.js`.
- [ ] **Step 3: Write the content.**
- [ ] **Step 4: Run it and see it pass.** Expected: `ok 6 tests`. Then run `node games/customs-house/dev/check.js`, which must still pass, because the existing content tests use the same file.
- [ ] **Step 5: Commit** (orchestrator). Merge the six tests into `check.js` above `// ---- run ----`, delete `content2-check.js`, and run the checks, expecting `ok 58 tests` if Task 1 has already been merged. Message: "Customs House: chapter, promise and clarity text".

---

### Task 3: Screens, clarity fixes, walkthrough

**Files:**
- Modify: `games/customs-house/index.html` (script order from Global Constraints; new screens), `style.css`, `ui.js`, `game.js`, `dev/walkthrough.js`

**Interfaces:**
- **Consumes:** `Chapters`, `Promises`, `Rules` and `Flow` (Task 1), and `CONTENT.chapters`, `promises`, `clarity`, `promiseSourceNote` (Task 2). Existing UI helpers: `UI.money`, `billions`, `jobs`, `pct`, `fill`, `el`, `img`.
- **Produces:**
  - `window.CH` gains:
    - `cg`: the current ChapterGame, or null
    - `startChapter(id)`
    - `progress()`, which returns the done map
    - `debug.storageBroken`: true when storage threw
  - `CH.show` gains the screen names `chapters`, `chapter` and `takeaway`. The `extremes` screen is removed.
  - `UI.stamp(kind, text) -> Element`: `kind` is `kept|partly|broken|untried`. It uses the existing rubber-stamp style: green for kept, mustard for partly, oxblood for broken, slate for untried.

**Screens:**
- **title:** Start opens `chapters`.
- **chapters:** `listTitle` and `listIntro`, then six deed-style cards in order (1–5, then Your Plan). Each card shows its number, title, `short`, and a DONE stamp from progress. Every card can be opened. Tapping a card opens its promise card (chapters 1–5), or the recap card and then the board (Your Plan).
- **Promise card** (a modal at the start of chapters 1–5): Tollbridge's portrait with `promises[id].promise`, then the `economistsLabel` line `promises[id].economists`, then the chapter's `coach`, then Start.
- **chapter:** reuses the board, with:
  - the header showing `clarity.chapterYear` and the treasury
  - only `def.dials` deed cards (the toggle only when `def.target === null`, with `clarity.toggleNote` under it)
  - the grain card only when `def.showGrain`
  - only `def.households`
  - locked dials showing `clarity.courtLocked` (takingAway) or the existing locked note (hitBack year 1)
  - in `takingAway`, the pre-run shown as a small "Before the court" strip: the steel and clothing prices and the steel jobs from the last pre-run report
  
  Chapter telegrams use the existing telegram modal with `Chapters.currentEvent`. Next Year opens the report modal, which shows **only** the sections in `def.report`, in that order, each under its `clarity.sections` heading, with the lesson first (`Chapters.lessonFor`). New sections:
  - `trade`: for each dial product with an Eastmark target, Eastmark's share now vs at the start, and other countries' share.
  - `prices`: for steel and clothing, import price and home price as `+X%` vs before tariffs.
  - `grain`: grain sold to Eastmark as % of normal, farm income lost %, and aid paid.
- **takeaway** (after the last report of chapters 1–5):
  - When `!result.shown`, the `whatIfLead` line comes first.
  - Then: the takeaway as a big stamp-style line; `takeawayDetail` filled from `result.promise.numbers`, formatted with `UI` (use `UI.jobs(n/1000)` for jobs and `UI.money` for `costPerJob`; drop the sentence holding `{costPerJob}` when it is null); and the promise block (promise, then the economists line, then `happenedLabel` with `happened[stamp]` filled in, then `UI.stamp`).
  - Then a `howCheckedLabel` toggle showing `howChecked`.
  - Buttons: Next chapter (or Your Plan after chapter 5), and All chapters.
  - Finishing marks progress done.
- **Your Plan:** the recap card first (`chapters.yourPlan.recap`, filled from `Flow.runExtreme('fortress')` the way the old Act I summary was). Then the existing 8-year board, with the clarity fixes below. On the verdict screen, a **Promise Ledger** card (`promises.title`, `intro`, five rows of promise, happened and stamp, from `Promises.ledger(game)`) sits between the Consensus card and the economist panel. Play again returns to `chapters`.
- **Clarity fixes in Your Plan:**
  - Household cards show `clarity.tariffCost` with `households[k].tariffPart` as the main line, and `clarity.allPrices` with `cost` as a small second line.
  - The toggle gets `toggleNote`.
  - The report shows the lesson first and the section headings (`bar, people, jobs, treasury`).
- **Sources:** add `promiseSourceNote` above the source list.

- [ ] **Step 1: Update `dev/walkthrough.js`** (it will fail until the screens exist). Keep the existing helpers and Review Focus checks (scroll width, bad text, missing image, double tap). Steps:
  1. Before load, stub `localStorage` to throw (`Object.defineProperty(window, 'localStorage', {get(){ throw new Error('blocked'); }})` via `Page.addScriptToEvaluateOnNewDocument`, if the driver supports it; otherwise call the stub before the first `CH` call), then reload. Title, then Start. Assert the `chapters` screen shows 6 cards and 0 DONE stamps. `api.shot('01-chapters')`.
  2. Open chapter 1. `api.shot('02-promise')`. Start. Set clothing to 25% with real clicks on the chips. Double-click Next Year, then assert `CH.cg.year === 1`. Continue to the end. `api.shot('03-report-ch1')` on the first report. On the takeaway, assert that the stamp text is "Broken". `api.shot('04-takeaway')`.
  3. Chapters 2 and 3: set the key dial to 25% (chapter 3 stays on Eastmark only). Play to the takeaway. Assert that the chapter 2 stamp is "Partly kept" and the chapter 3 stamp is "Broken".
  4. Chapter 2 again, leaving the dial at 0. Assert that the takeaway includes the `whatIfLead` text.
  5. Chapter 4: assert that year 1's dials are disabled. Choose `deal` in year 2, then play to the end. Assert "Partly kept". Chapter 5: assert the dials are locked and the court telegram shows. `api.shot('05-court-chapter')`. Play to the end.
  6. Your Plan: recap, then the existing full playthrough (steel 25% Everyone in year 1, first choice at each telegram). `api.shot('06-board')`, `api.shot('07-verdict')`. Assert the ledger card has 5 rows, each with a stamp.
  7. Play again. Assert the `chapters` screen shows, `CH.game.year === 0`, and `CH.cg` is null or fresh. Open chapter 5 again and assert `CH.cg.year === 0 && CH.cg.flags.moved.length === 0`.
  8. Sources: assert `promiseSourceNote` is present. `api.shot('08-sources')`.
  
  Run the scroll-width and bad-text checks on every screen and modal. Throw on any failed assertion.

- [ ] **Step 2: Run it and see it fail.** Run `node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js`.

- [ ] **Step 3: Add `UI.stamp`, and a ui test to `dev/check.js`.**

```js
test('ui: stamp kinds', () => { ok(typeof UI.stamp === 'function'); });
```

(DOM building is checked in the walkthrough. In Node, `UI.stamp` may return null when `document` is undefined.)

- [ ] **Step 4: Build the screens and clarity fixes** in `index.html`, `style.css` and `game.js`. Remove the Act I screen and its code. If `game.js` grows past about 800 lines, move the chapter screens into `chapters-ui.js`, loaded after `game.js`, and add it to the script order.

- [ ] **Step 5: Run every check.**
  - `node games/customs-house/dev/check.js` prints `ok 59 tests`.
  - Both walkthroughs pass: desktop, and `MOB=1 VW=390 VH=844`.
  - `node tools/pages-check.js games/customs-house` prints `pages ok`.
  - `node tools/cdp-smoke.js games/customs-house/index.html` prints `smoke ok`.
  
  Open the phone screenshots yourself (at most 2 rounds of fixes) and report honestly what still looks weak.

- [ ] **Step 6: Commit** (orchestrator, after viewing the screenshots). Message: "Customs House: chapters, promise ledger, clarity fixes".

---

## Final check (orchestrator)

- Run all four commands from Task 3 Step 5, and look at the phone and desktop screenshots.
- Run one Sonnet review of the branch diff since `f67b383` against both specs. It focuses on:
  - the Review Focus list
  - whether every promise stamp and number on screen matches `Promises` and the sim
  - whether any text overstates the research
  
  At most one fix round, made by that agent.
- Push to `customs-house`. Update the PR #25 description with a "Chapters and Promise Ledger" section, and give Josh a short summary, screenshots and the actual cost.
