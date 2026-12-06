# Customs House Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A light, turn-based tariff game in a 1930s board-game style. It shows what tariffs do to the people of the country that sets them, including what happens when tariffs are removed, and ends with an economist verdict.

**Architecture:** Plain DOM game (no canvas) in `games/customs-house/`. Four pure modules (`params.js`, `sim.js`, `flow.js`, `verdict.js`) hold all rules and numbers and run in Node for tests. `content.js` holds every player-facing string. `ui.js` and `game.js` render screens and wire buttons. Each year the sim runs the player's economy and a shadow "no-tariff world" side by side, so every effect is reported "compared with no tariffs".

**Tech Stack:** HTML, CSS, classic-script JavaScript (no modules, no build, no dependencies). Node 22 for `dev/check.js`. Headless Chrome over CDP for the walkthrough.

**Spec:** `docs/superpowers/specs/2026-11-29-customs-house-design.md`. Research: `docs/research/2026-11-29-tariff-economics.md`. Calibration prototype (reference only): `calibration/` beside this plan. Art prompts: `art-requests.json` (run with `node tools/gen-refs.js`, already generated, 18/20 images used, $0.93).

## Global Constraints

- Runs from `file://` by double-click: classic `<script>` tags only, no ES modules, no `fetch` of local files.
- Every JS file uses this pattern so it loads in the browser and in Node: `var Name = (function(){ ... return {...}; })(); if (typeof module !== 'undefined') module.exports = Name;`. A module that needs another reads the global if present, else `require('./x.js')`, for example `var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');`.
- `params.js`, `sim.js`, `flow.js` and `verdict.js`: no DOM, no `Date`, no `Math.random`. They are deterministic.
- Portrait phone playable at 390×844 with touch: no horizontal scroll, tap targets at least 44px tall, wording that works for touch and mouse ("Choose", "Press Next Year", never "Click" or key names).
- Look: 1930s board-game lithograph (cream card stock, deed cards, rubber stamps, telegram cards, banknote borders). **No Monopoly name, mascot, board layout, "Chance" or "Community Chest" cards, or trade dress.** Event cards are **telegrams**.
- Palette as CSS variables: `--paper #F3E9D2`, `--paper-dark #E6D6B0`, `--ink #1D1A16`, `--oxblood #8E2A22`, `--green #2F5D46`, `--mustard #D9A436`, `--slate #3B4652`.
- Fonts: Google Fonts `Rye` (display) and `Courier Prime` (receipts and telegrams), loaded non-blocking (`media="print" onload="this.media='all'"`), with fallbacks `Georgia, serif` and `"Courier New", monospace`.
- The president is **President Duke Tollbridge**. The string "Trump" never appears in game files.
- Country names: home **Tollandia** (Commonwealth of Tollandia). Partners: **Eastmark**, **Norland**, **Southvale**, **Islevia**.
- Art already exists in `games/customs-house/assets/` (JPEG): `title-harbour`, `hub-card`, `president-pitch|proud|sulk`, `econ-free-trader|strategist|labor|budget-hawk|realist`, `house-shopper|steelworker|carworker|farmer`, `deed-steel|cars|electronics|clothing|grain`. Do not regenerate art. `art-src/` is git-ignored.
- **Subagents never run git.** The orchestrator checks the work and commits. "Commit" steps below are orchestrator steps.
- Tests: `node games/customs-house/dev/check.js` prints `ok <n> tests` and exits 0, or prints each `FAIL <name>: <message>` and exits 1. Plain Node, no test framework.

## Review Focus

1. **Double taps on Next Year or a choice button** must advance exactly one year or apply one choice. Buttons are disabled while a step or modal is in progress. Test: walkthrough double-clicks Next Year and checks that the year rose by 1 (Task 4).
2. **Phone portrait 390×844:** no horizontal scroll on any screen, and modals scroll inside themselves. Test: walkthrough checks `document.documentElement.scrollWidth <= 390` on every screen with `MOB=1 VW=390 VH=844` (Task 4).
3. **A missing image** (offline, or a renamed file) must not break layout or flow. Images sit in fixed `aspect-ratio` boxes with `alt` text. Test: walkthrough points one `<img>` at a missing file and checks that the card height is unchanged (Task 4).
4. **Replay after the verdict** starts completely fresh, with no leftover flags or locked diversion. Test: `flow: newGame after a finished game is fresh` (Task 2) and the walkthrough's replay step (Task 4).
5. **Extreme dial combinations** (100% on everything, mixed targets, removal right after a big tariff) never show `NaN`, `Infinity` or `-0`. Test: `sim: every rate/target combo stays finite` (Task 1) and `UI.money(-0) === '$0'` (Task 4).

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `games/customs-house/params.js` | `PARAMS`: every number, each with a source comment | 1 |
| `games/customs-house/sim.js` | `Sim`: one-year economy step, shadow no-tariff world, households | 1 |
| `games/customs-house/dev/check.js` | Node test runner plus all tests (each task appends its section) | 1, 2, 3 |
| `games/customs-house/content.js` | `CONTENT`: every player-facing string, sources, glossary | 3 |
| `games/customs-house/flow.js` | `Flow`: Act I runs, Act II years and telegram events, lessons | 2 |
| `games/customs-house/verdict.js` | `Verdict`: consensus grade and the five economists' grades | 2 |
| `games/customs-house/index.html` | Page shell, screen containers, script order | 4 |
| `games/customs-house/style.css` | The whole look | 4 |
| `games/customs-house/ui.js` | `UI`: formatting and DOM builders (cards, bars, receipts, stamps) | 4 |
| `games/customs-house/game.js` | Screen controller: wires `Flow`, `Verdict`, `UI`, `CONTENT` | 4 |
| `games/customs-house/dev/cdp-drive.js` | Copy of `games/look-alive/dev/cdp-drive.js` (it navigates to `../index.html`) | 4 |
| `games/customs-house/dev/walkthrough.js` | CDP steps: full playthrough, screenshots, Review Focus checks | 4 |
| `hub.js` | One new `GAMES` entry | 4 |

Script order in `index.html`: `params.js, content.js, sim.js, verdict.js, flow.js, ui.js, game.js`.

Execution order: Task 1 and Task 3 can run in parallel. Then Task 2, then Task 4.

---

### Task 1: Economic model (`params.js`, `sim.js`, tests)

**Files:**
- Create: `games/customs-house/params.js`, `games/customs-house/sim.js`, `games/customs-house/dev/check.js`

**Interfaces:**
- Produces:
  - `PARAMS` (values below), plus `PARAMS.PRODUCT_KEYS = ['steel','cars','electronics','clothing']` (this order matters: steel is computed before cars) and `PARAMS.RATES = [0, 0.10, 0.25, 0.50, 1.00]`.
  - `Policy = { steel:{rate, target}, cars:{...}, electronics:{...}, clothing:{...} }`, where `target` is `'east'` (Eastmark only) or `'all'` (every country).
  - `Sim.zeroPolicy() -> Policy` (all rates 0, all targets `'east'`).
  - `Sim.create() -> SimState` `{ year:0, econ, shadow, history:[], totals:{revenueB:0, aidB:0, refundB:0} }`.
  - `Sim.step(state, policy, opts) -> YearReport`, where `opts = { world?:{[key]:number}, retal?:bool, grainBonus?:number, payAid?:bool, refund?:number /* $ per household */ }`.
  - `Sim.avgEastTariff(policy) -> number` (mean of the four rates; every tariff hits Eastmark).
  - `Sim.lockDiversion(state, key)`: sets `state.econ.prod[key].eastBase` to the last report's `actual.prod[key].shE`.
  - `Sim.status(ratio, prevRatio) -> 'Secure'|'Uneasy'|'At Risk'|'Laid Off'`.
  - `Sim.budgetStatus(costPct) -> 'Comfortable'|'Tight'|'Squeezed'|'Struggling'`.
  - `Sim._stepEconomy(econ, policy, opts) -> EconYear` (exposed for tests).
  - `EconYear = { prod:{[key]:{PE,PO,PM,PD,Pc,shD,shE,qD,qE,qO,jobs,cost,revenue,foreign,domExtra,wasted}}, cost, revenue, foreign, domExtra, wasted, grainLost, farmLoss, farmIncomeRatio, farmJobs, retal, mfgJobs }`. Money is $ per household per year. Jobs are in thousands.
  - `YearReport = { year, policy, opts, actual:EconYear, noTariff:EconYear, effect:{cost, prodCost:{[key]}, jobs:{steel,cars,electronics,clothing,farm}, farmLoss}, bar:{treasury, homeMakers, wasted, foreignPaid}, aid, refund, households:{shopper, steelworker, carworker, farmer}, money:{revenueB, aidB, refundB, netB}, costPerSteelJob }`. Each household is `{income, cost, tariffPart, costPct, jobRatio /* null for shopper */, status}`.

**PARAMS values** (calibrated against the research targets in the tests; copy exactly, and give each a `// source:` comment from the research file's parameter table):

| Key | Value | Key | Value |
|---|---|---|---|
| HOUSEHOLDS | 50e6 | AVG_INCOME | 80000 |
| PASS_THROUGH | 0.9 | DOM_FOLLOW | 0.4 |
| RISE | 0.5 | STICKY | 0.3 |
| SIGMA_SR | 0.8 | SIGMA_LR | 2.0 |
| SIGMA_YEARS | 6 | SIGMA_FOREIGN | 2.0 |
| ETA | 0.3 | HIRE | 0.5 |
| STEEL_IN_CARS | 0.08 | RETAL_TRIGGER | 0.25 |
| RETAL_CUT1 | 0.65 | RETAL_CUT2 | 0.75 |
| RESELL | 0.3 | REGAIN | 0.5 |
| GRAIN_EXPORT | 400 | GRAIN_EAST | 0.6 |
| FARM_JOBS | 300 | AID_RATIO | 1.0 |
| SURGE_PRICE | 0.85 | DEAL_GRAIN_BONUS | 0.10 |

`PARAMS.PRODUCTS` (spend is $ per average household per year; `dom` is the home-made share of spending; `east` is Eastmark's share of imports; `jobs` in thousands; `sm` is a substitution multiplier; `parts` is the share of home makers' costs that are imported inputs):

| key | spend | dom | east | jobs | sm | parts |
|---|---|---|---|---|---|---|
| steel | 300 | 0.70 | 0.40 | 60 | 2.5 | 0.10 |
| cars | 4000 | 0.55 | 0.10 | 400 | 1.0 | 0.30 |
| electronics | 3500 | 0.10 | 0.70 | 20 | 1.0 | 0.50 |
| clothing | 3500 | 0.05 | 0.60 | 15 | 1.0 | 0.40 |

`PARAMS.HOUSEHOLDS_DEF` (basket = multiplier on the average household's spend per product; `job` names the jobs series used for `jobRatio`):

| key | income | basket steel/cars/electronics/clothing | job |
|---|---|---|---|
| shopper | 32000 | 0.5 / 0.35 / 0.8 / 0.9 | null |
| steelworker | 72000 | 0.9 / 0.9 / 0.9 / 0.9 | steel |
| carworker | 65000 | 0.85 / 0.85 / 0.85 / 0.85 | cars |
| farmer | 60000 | 0.8 / 0.8 / 0.8 / 0.8 | farm |

**The step algorithm** (`_stepEconomy`; the signature does not determine this, so follow it exactly). A new econ is `{ prod:{[key]:{rate:0, target:'east', years:0, D:0, jobs:PRODUCTS[key].jobs, eastBase:PRODUCTS[key].east}}, retalYears:0, grainLost:0 }`. For each key in `PRODUCT_KEYS` order, with `b = PRODUCTS[key]`, `st = econ.prod[key]`, `pol = policy[key]`:

1. If `pol.rate !== st.rate || pol.target !== st.target`, set `st.years = 0`. Copy `rate` and `target`, then `st.years += 1`.
2. `w = opts.world?.[key] ?? 1`, `tE = rate`, `tO = target === 'all' ? rate : 0`, `PE = w*(1 + PASS_THROUGH*tE)`, `PO = w*(1 + PASS_THROUGH*tO)`.
3. `σ = (SIGMA_SR + (SIGMA_LR - SIGMA_SR) * min(1, (st.years - 1)/(SIGMA_YEARS - 1))) * b.sm`, and `σF = σ * SIGMA_FOREIGN`.
4. Foreign nest, with `wE = st.eastBase`, `wO = 1 - wE`: `PM = ces([wE,wO],[PE,PO],σF)` and `shE = wE*PE^-σF / (wE*PE^-σF + wO*PO^-σF)`. Here `ces(ws, ps, s) = (Σ w*p^(1-s))^(1/(1-s))`; when `|1-s| < 1e-6`, use `Π p^w`.
5. Home price markup: `Dstar = DOM_FOLLOW*(PM - 1)`. If `Dstar >= st.D`, then `st.D += (Dstar - st.D)*RISE`. Otherwise `st.D = Dstar + (st.D - Dstar)*STICKY`.
6. `PD = 1 + st.D + b.parts*(PM - 1)`, plus `STEEL_IN_CARS*(steelPc - 1)` when `key === 'cars'` (`steelPc` is steel's `Pc` from this same step).
7. Top nest, with `wD = b.dom`, `wM = 1 - b.dom`: `shD = wD*PD^-σ/(wD*PD^-σ + wM*PM^-σ)`, `Pc = ces([wD,wM],[PD,PM],σ)`, `Q = Pc^-ETA`, `qD = Q*shD`, `qM = Q*(1-shD)`, `qE = qM*shE`, `qO = qM*(1-shE)`.
8. Jobs: `target = b.jobs*qD/b.dom`. If `target > st.jobs`, then `st.jobs += (target - st.jobs)*HIRE` (hiring is slow). Otherwise `st.jobs = target` (layoffs are immediate).
9. Money per household: `cost = b.spend*(wD*(PD-1) + wM*(wE*(PE-1) + wO*(PO-1)))`. `revenue = b.spend*w*(tE*qE + tO*qO)`. `foreign = (1 - PASS_THROUGH)*revenue`. `domExtra = b.spend*(PD-1)*qD`. `wasted = 0.5*b.spend*w*PASS_THROUGH*(tE*max(0, wM*wE - qE) + tO*max(0, wM*wO - qO))`.

After the products:

10. If `opts.retal`: `retalYears += 1` and `grainLost = retalYears === 1 ? RETAL_CUT1 : RETAL_CUT2`. Otherwise `retalYears = 0` and `grainLost *= (1 - REGAIN)`, then set it to 0 if below 0.01.
11. `farmLoss = GRAIN_EXPORT*(GRAIN_EAST*grainLost*(1 - RESELL) - (opts.grainBonus || 0))`, `farmIncomeRatio = 1 - farmLoss/GRAIN_EXPORT`, `farmJobs = FARM_JOBS*(1 - 0.5*(1 - farmIncomeRatio))`, `mfgJobs = Σ prod.jobs`. Totals are the sums over products.

`Sim.step` runs `_stepEconomy(state.econ, policy, opts)` and `_stepEconomy(state.shadow, zeroPolicy, {world: opts.world})`, then builds the report:

- `effect.cost = actual.cost - noTariff.cost`; `effect.prodCost[k]` is the same per product. `effect.jobs` gives actual minus shadow jobs per product, plus `farm`. `effect.farmLoss = actual.farmLoss - noTariff.farmLoss`.
- `bar = { treasury: actual.revenue - actual.foreign, homeMakers: max(0, actual.domExtra - noTariff.domExtra), wasted: actual.wasted, foreignPaid: actual.foreign }`.
- `aid = opts.payAid ? max(0, actual.farmLoss)*AID_RATIO : 0`, and `refund = opts.refund || 0`.
- Households: `cost = Σ basket_k*actual.prod[k].cost`, `tariffPart = Σ basket_k*(actual.prod[k].cost - noTariff.prod[k].cost)`, `costPct = cost/income*100`. Farmer income is `60000*(farmIncomeRatio + aid/GRAIN_EXPORT)`; the others' income is fixed. `jobRatio` is steel jobs/60, cars jobs/400, or farmJobs/300. `status = Sim.status(jobRatio, prevJobRatio || 1)` for job holders, and `Sim.budgetStatus(costPct)` for the shopper.
- `money`: each per-household figure × `HOUSEHOLDS / 1e9` ($ billions). `netB = revenueB - aidB - refundB`. Add these to `state.totals`.
- `costPerSteelJob = effect.jobs.steel > 0.2 ? effect.prodCost.steel*HOUSEHOLDS/(effect.jobs.steel*1000) : null`.
- Push the report to `state.history` and set `state.year += 1`.

`Sim.status`: start from `ratio >= 1 ? Secure : ratio >= 0.97 ? Uneasy : ratio >= 0.92 ? At Risk : Laid Off`, then move one step worse if `prevRatio - ratio >= 0.03`. `Sim.budgetStatus`: `<2` Comfortable, `<4` Tight, `<7` Squeezed, else Struggling.

- [ ] **Step 1: Write `dev/check.js` with a tiny runner and the failing sim tests**

Runner: `test(name, fn)` collects tests, `near(a, b, tol)` and `ok(cond, msg)` throw on failure, and the end of the file runs all tests and prints the summary. Helpers: `run(years, policyFn, optsFn) -> YearReport[]` (calls `policyFn(y)` and `optsFn(y)` with `y` starting at 1), `pol({steel:[0.25,'all']})`, which builds a full Policy (missing products are zero), and `allFinite(obj)`, which walks every nested number and returns false on any non-finite one.

```js
test('sim: free trade is the baseline', () => { const r = run(4, () => pol({})); r.forEach(y => { near(y.effect.cost, 0, 1e-9); near(y.actual.prod.steel.jobs, 60, 1e-9); near(y.actual.revenue, 0, 1e-9); }); });
test('sim: 90% pass-through on the targeted source', () => { const y = run(1, () => pol({steel:[0.25,'east']}))[0]; near(y.actual.prod.steel.PE, 1.225, 1e-9); near(y.actual.prod.steel.PO, 1, 1e-9); });
test('sim: broad 12.5% costs a household ~$1,000 a year', () => { const y = run(2, () => pol({steel:[.125,'all'],cars:[.125,'all'],electronics:[.125,'all'],clothing:[.125,'all']}))[1]; ok(y.actual.cost > 900 && y.actual.cost < 1400, y.actual.cost); });
test('sim: steel tariff saves few, very costly jobs and costs car jobs', () => { const y = run(3, () => pol({steel:[.25,'all']}))[2]; const gain = y.actual.prod.steel.jobs - 60; ok(gain > 1.5 && gain < 5, gain); ok(y.costPerSteelJob > 5e5 && y.costPerSteelJob < 1.2e6, y.costPerSteelJob); ok(400 - y.actual.prod.cars.jobs > gain, 'car losses exceed steel gains'); });
test('sim: Eastmark-only tariff diverts 30-80% to other countries', () => { const y = run(2, () => pol({electronics:[.25,'east']}))[1]; const p = y.actual.prod.electronics, lostE = 0.9*0.7 - p.qE, gainO = p.qO - 0.9*0.3; ok(gainO/lostE > 0.3 && gainO/lostE < 0.8, gainO/lostE); ok(p.jobs <= 20*1.05, p.jobs); });
test('sim: removal drops import prices at once, home prices stay sticky', () => { const r = run(5, y => y <= 3 ? pol({clothing:[.25,'all'], steel:[.25,'all']}) : pol({})); near(r[3].actual.prod.clothing.PE, 1, 1e-9); ok(r[3].actual.prod.clothing.PD > 1.005); ok(r[4].actual.prod.clothing.PD < r[3].actual.prod.clothing.PD); ok(r[3].actual.prod.steel.jobs < r[2].actual.prod.steel.jobs, 'protected jobs vanish'); });
test('sim: fortress is very costly and loses manufacturing jobs', () => { const all = pol({steel:[.5,'all'],cars:[.5,'all'],electronics:[.5,'all'],clothing:[.5,'all']}); const r = run(4, () => all, () => ({retal:true})); ok(r[1].actual.cost > 3000); ok(r[3].actual.mfgJobs < 495); near(r[0].actual.farmLoss, 109.2, 0.01); near(r[1].actual.farmLoss, 126, 0.01); });
test('sim: grain sales come back slowly after retaliation ends', () => { const r = run(3, () => pol({}), y => ({retal: y <= 2})); near(r[2].actual.farmLoss, 63, 0.01); });
test('sim: shadow world isolates the tariff effect', () => { const y = run(2, () => pol({}), () => ({world:{steel:0.85}}))[1]; near(y.effect.cost, 0, 1e-9); ok(y.actual.cost < 0); });
test('sim: tariffs hit the shopper harder as a share of income', () => { const y = run(2, () => pol({steel:[.125,'all'],cars:[.125,'all'],electronics:[.125,'all'],clothing:[.125,'all']}))[1]; ok(y.households.shopper.tariffPart/32000 > y.effect.cost/80000); });
test('sim: status thresholds', () => { ok(Sim.status(1.0, 1.0) === 'Secure'); ok(Sim.status(0.98, 0.98) === 'Uneasy'); ok(Sim.status(0.95, 0.95) === 'At Risk'); ok(Sim.status(0.9, 0.9) === 'Laid Off'); ok(Sim.status(1.0, 1.04) === 'Uneasy'); ok(Sim.budgetStatus(3) === 'Tight'); });
test('sim: locked diversion persists after the tariff goes', () => { const s = Sim.create(); for (let i = 0; i < 2; i++) Sim.step(s, pol({electronics:[.25,'east']}), {}); Sim.lockDiversion(s, 'electronics'); const y = Sim.step(s, pol({}), {}); ok(s.econ.prod.electronics.eastBase < 0.7); near(y.actual.prod.electronics.shE, s.econ.prod.electronics.eastBase, 1e-9); });
test('sim: every rate/target combo stays finite', () => { for (const r1 of PARAMS.RATES) for (const t of ['east','all']) { const rep = run(8, y => pol({steel:[r1,t], cars:[PARAMS.RATES[y%5],'all'], electronics:[1,t], clothing:[y%2?r1:0,t]}), y => ({retal: y%3===0, world: y<4?{steel:.85}:{} })); rep.forEach(y => ok(allFinite({...y, costPerSteelJob: 0}), 'every number finite')); } });
test('sim: deterministic, no Math.random or Date', () => { const src = require('fs').readFileSync(__dirname + '/../sim.js', 'utf8'); ok(!/Math\.random|Date/.test(src)); ok(JSON.stringify(run(3, () => pol({steel:[.25,'all']}))) === JSON.stringify(run(3, () => pol({steel:[.25,'all']})))); });
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `node games/customs-house/dev/check.js`. Expected: FAIL (cannot find `../sim.js`).

- [ ] **Step 3: Write `params.js` with the values above**

- [ ] **Step 4: Write `sim.js` following the step algorithm above**

- [ ] **Step 5: Run the tests and see them pass**

Run: `node games/customs-house/dev/check.js`. Expected: `ok 14 tests`. If a calibration test fails, recheck the algorithm against this plan. Do not retune PARAMS: these values were tuned in a prototype and pass every range above.

- [ ] **Step 6: Commit** (orchestrator): `git add games/customs-house/params.js games/customs-house/sim.js games/customs-house/dev/check.js games/customs-house/assets` with the message "Customs House: economic model with no-tariff shadow world".

---

### Task 2: Game flow and verdict (`flow.js`, `verdict.js`, tests)

**Files:**
- Create: `games/customs-house/flow.js`, `games/customs-house/verdict.js`
- Modify: `games/customs-house/dev/check.js` (append a flow section and a verdict section)

**Interfaces:**
- Consumes: everything in Task 1's Produces.
- Produces:
  - `Flow.EXTREMES = { free: Policy /* all 0 */, fortress: Policy /* all 0.5, 'all' */ }`.
  - `Flow.runExtreme(name) -> YearReport[4]`. `free` has no options. `fortress` has `{retal:true}` every year. Neither has a surge.
  - `Flow.newGame() -> Game` `{ sim, year:0, policy:Sim.zeroPolicy(), flags:{lobby:null, retalHold:false, warnShot:false, deal:false, payAid:false, courtStruck:false, moved:[]}, changes:0, prevKey:null }`.
  - `Flow.currentEvent(game) -> {id, variant, choices:string[]}` for year `game.year + 1` (pure).
  - `Flow.choose(game, choiceId)`.
  - `Flow.setDial(game, key, rate, target)` does nothing when `Flow.dialsLocked(game)`.
  - `Flow.dialsLocked(game) -> bool`.
  - `Flow.nextYear(game) -> YearReport`.
  - `Flow.isOver(game) -> bool` (`game.year >= 8`).
  - `Flow.movedProducts(game) -> string[]`.
  - `Flow.lessonFor(report, prevReport, game) -> lessonKey`.
  - `Verdict.grade(score) -> 'A'|'B'|'C'|'D'|'F'` (`>=90 A, >=80 B, >=65 C, >=50 D`, else F).
  - `Verdict.judge(game) -> { metrics, consensus, panel:{freeTrader, strategist, labor, hawk, realist}, presidentMood }`. Each grade is `{score /* clamped 0..100 */, grade, reasonKey}`. `presidentMood` is `'proud'` when `metrics.protectedYears >= 4`, else `'sulk'`.

**Act II events.** One telegram per year, shown at the start of that year, before the player sets the dials. A choice applies immediately.

| Year | id | variant rule | choices and effects |
|---|---|---|---|
| 1 | `pitch` | always `main` | none |
| 2 | `surge` | always `main` | `protect`: steel = `{0.25,'all'}`, `flags.lobby='accepted'`. `decline`: `flags.lobby='declined'` |
| 3 | `eastmark` | `standoff` if `avgEastTariff(policy) >= RETAL_TRIGGER`, `warning` if `>= 0.10`, else `calm` | standoff: `hold` (`flags.retalHold = true`) or `deal` (every rate becomes 0, targets kept, `flags.deal = true`). Warning: none, but sets `flags.warnShot = true` when shown. Calm: none |
| 4 | `farmaid` | `hit` if the year-3 report has `actual.farmLoss > 0`, else `harvest` | hit: `pay` (`flags.payAid = true`) or `refuse` |
| 5 | `court` | `struck` if any year-4 rate > 0, else `nothing` | none. The dials are locked at 0 for year 5 |
| 6 | `newlaw` | `moved` if `movedProducts` is non-empty, else `none` | none |
| 7 | `election` | `main` | `keep` (no change) or `drop` (every rate becomes 0) |
| 8 | `final` | `main` | none |

`Flow.nextYear(game)` for year `Y = game.year + 1`:

- When `Y === 5`: set the policy to zero, then `refund = history[3].actual.revenue`, and `flags.courtStruck = variant === 'struck'`.
- When `Y === 6`: for each product in `movedProducts`, call `Sim.lockDiversion` and push it to `flags.moved`.
- `opts.world = (Y >= 2 && Y <= 4) ? {steel: SURGE_PRICE} : {}`. The surge happens in every game.
- `opts.retal = (flags.retalHold && Y >= 3 && avgEastTariff(policy) >= RETAL_TRIGGER) || (Y === 3 && flags.warnShot)`.
- `opts.grainBonus = flags.deal ? DEAL_GRAIN_BONUS : 0`, and `opts.payAid = flags.payAid`.
- Count `changes` when `JSON.stringify(policy)` differs from `prevKey` (year 1 is not counted).
- Then step the sim, store the report, and set `game.year = Y`.

`movedProducts(game)` lists the products whose policy in years 1–4 had `target === 'east' && rate > 0` in at least 2 of those years.

`lessonFor` takes the first rule that matches, in this order:
- `refunds` if `Y === 5 && flags.courtStruck`
- `removal` if any rate fell versus the previous year
- `retaliation` if `actual.retal`
- `downstream` if `effect.jobs.cars < -0.5` and steel's rate > 0
- `diversion` if any product has target `east`, rate > 0, and its `shE` is below `eastBase - 0.02`
- `domesticFollow` if any product has rate > 0 for a second straight year
- `passThrough` if any rate > 0
- `surge` if `Y` is between 2 and 4
- otherwise `calm`

**Verdict metrics** (over all 8 reports, means are per year):
- `costPct = mean(effect.cost)/AVG_INCOME*100`
- `shopperPct = mean(households.shopper.tariffPart)/32000*100`
- `retalYears = count(actual.retal)`
- `protectedYears = count(any rate > 0)`
- `steelMin = min(actual.prod.steel.jobs)`, `steelEnd = last actual.prod.steel.jobs`
- `worstMfg = min(actual.mfgJobs) - 495`
- `farmLossMean = mean(actual.farmLoss)`
- `revTotal = Σ actual.revenue`, `aidTotal = Σ aid`, `refundTotal = Σ refund`, `netRev = (revTotal - aidTotal - refundTotal)/8`
- `avgEastY4 = avgEastTariff(year-4 policy)`, `changes`, `deal`
- display figures: `avgTariffCostPerHH = mean(effect.cost)`, `maxSteelJobsSaved = max(effect.jobs.steel)*1000`, `costPerSteelJob` (the last non-null value), `worstCarJobs = min(effect.jobs.cars)*1000`, `netTreasuryB = state.totals revenueB - aidB - refundB`

**Scores** (each term is a named contribution. `reasonKey` is the key of the term with the largest absolute value. If every term is 0, `reasonKey` is `clean`, except the strategist, who uses `noIndustry`):

| Grader | Formula: term keys |
|---|---|
| consensus | `100` − `cost: 15*(costPct+shopperPct)/2` − `retal: 3*retalYears` − `protection: 2*protectedYears` |
| freeTrader | `100` − `cost: 20*costPct` − `retal: 5*retalYears` − `protection: 3*protectedYears` |
| strategist | `60` + `steelSecure: (steelEnd >= 60 && steelMin >= 57) ? 25 : 0` + `deal: deal ? 15 : 0` − `tooCostly: costPct > 4 ? 10 : 0` − `retal: retalYears >= 3 ? 10 : 0` |
| labor | `100` + `layoffs: 2*min(0, worstMfg)` + `steelTown: 3*min(0, steelMin - 60)` − `farm: 0.05*farmLossMean` − `squeeze: 6*shopperPct` |
| hawk | `70` + `revenue: min(20, netRev/50)` − `squeeze: 5*shopperPct` − `refunds: 20*refundTotal/max(1, revTotal)` |
| realist | `100` − `retal: 6*retalYears` − `flipflop: 8*max(0, changes - 2)` − `messyUnwind: (refundTotal > 0 && avgEastY4 > 0.15) ? 10 : 0` |

- [ ] **Step 1: Append the failing flow and verdict tests to `dev/check.js`**

Helper: `playGame(script)`, where `script = { dials(y, game) -> Policy|null, choices: {surge, eastmark, farmaid, election} }`. It loops 8 years. At each year it applies `currentEvent`'s choice from `script.choices[id]` when that choice is offered, then applies `dials(y)` via `setDial` (if it returns a policy), then calls `nextYear`. It returns the game.

```js
const ALL = r => ({steel:[r,'all'],cars:[r,'all'],electronics:[r,'all'],clothing:[r,'all']});
const FREE = {dials: () => pol({}), choices:{surge:'decline', eastmark:'hold', farmaid:'refuse', election:'keep'}};
const FORT = {dials: () => pol(ALL(.5)), choices:{surge:'protect', eastmark:'hold', farmaid:'pay', election:'keep'}};
const STEEL = {dials: y => y >= 2 ? pol({steel:[.25,'all']}) : pol({}), choices:{surge:'protect', eastmark:'hold', farmaid:'refuse', election:'keep'}};
const DEAL = {dials: y => y <= 2 ? pol({steel:[.25,'east'],cars:[.25,'east'],electronics:[.25,'east'],clothing:[.25,'east']}) : null, choices:{surge:'decline', eastmark:'deal', farmaid:'refuse', election:'keep'}};
const FLIP = {dials: y => pol(y % 2 ? ALL(.25) : {}), choices:{surge:'decline', eastmark:'hold', farmaid:'refuse', election:'keep'}};
test('flow: year 1 is the pitch', () => { const g = Flow.newGame(); ok(Flow.currentEvent(g).id === 'pitch'); });
test('flow: protect sets a 25% steel tariff on everyone', () => { const g = Flow.newGame(); Flow.nextYear(g); Flow.choose(g, 'protect'); ok(g.policy.steel.rate === .25 && g.policy.steel.target === 'all'); });
test('flow: standoff offers hold or deal; deal clears tariffs and adds a grain bonus', () => { const g = playGame({...DEAL, stopAfter: 3}); ok(g.flags.deal); ok(Sim.avgEastTariff(g.policy) === 0); ok(g.sim.history[2].opts.grainBonus === .1); });
test('flow: court year locks dials at zero and refunds last year', () => { const g = playGame({...FORT, stopAfter: 4}); ok(Flow.currentEvent(g).id === 'court' && Flow.dialsLocked(g)); Flow.setDial(g, 'steel', .5, 'all'); const r = Flow.nextYear(g); ok(r.policy.steel.rate === 0); near(r.refund, g.sim.history[3].actual.revenue, 1e-9); });
test('flow: supply chains that moved stay moved', () => { const g = playGame({...DEAL, dials: y => y <= 4 ? pol({electronics:[.25,'east']}) : pol({}), choices:{...DEAL.choices, eastmark:'hold'}}); ok(g.flags.moved.includes('electronics')); });
test('flow: a full game is 8 years', () => { const g = playGame(FREE); ok(Flow.isOver(g) && g.sim.history.length === 8); });
test('flow: newGame after a finished game is fresh', () => { playGame(DEAL); const g = Flow.newGame(); ok(g.year === 0 && !g.flags.deal && g.flags.moved.length === 0 && g.sim.econ.prod.electronics.eastBase === 0.7); });
test('flow: extremes', () => { const f = Flow.runExtreme('free'), x = Flow.runExtreme('fortress'); ok(f.length === 4 && x.length === 4); ok(x.every(y => y.actual.retal)); ok(f.every(y => y.effect.cost === 0)); });
test('flow: lessons', () => { const g = playGame({...STEEL, stopAfter: 5}); ok(Flow.lessonFor(g.sim.history[4], g.sim.history[3], g) === 'refunds'); const h = playGame({...FREE, stopAfter: 1}); ok(Flow.lessonFor(h.sim.history[0], null, h) === 'calm'); });
test('verdict: free trade', () => { const v = Verdict.judge(playGame(FREE)); ok(v.consensus.grade === 'A'); ok(v.panel.strategist.grade === 'D'); ok(v.panel.realist.grade === 'A'); ok(v.panel.labor.reasonKey === 'steelTown'); });
test('verdict: fortress', () => { const v = Verdict.judge(playGame(FORT)); ok(v.consensus.grade === 'F'); ok(v.panel.freeTrader.grade === 'F'); ok(v.presidentMood === 'proud'); });
test('verdict: steel protection is a real tradeoff', () => { const s = Verdict.judge(playGame(STEEL)), f = Verdict.judge(playGame(FREE)); ok(s.consensus.grade === 'B', s.consensus.score); ok(s.panel.labor.score > f.panel.labor.score); ok(['A','B'].includes(s.panel.strategist.grade)); });
test('verdict: leverage that worked', () => { ok(Verdict.judge(playGame(DEAL)).panel.strategist.grade === 'A'); });
test('verdict: flip-flopping', () => { ok(['D','F'].includes(Verdict.judge(playGame(FLIP)).panel.realist.grade)); });
```

(`stopAfter: n` makes `playGame` stop after year n.)

- [ ] **Step 2: Run and see the new tests fail**

Run: `node games/customs-house/dev/check.js`. Expected: FAIL on the flow and verdict tests. The sim tests still pass.

- [ ] **Step 3: Write `flow.js` per the table and rules above**

- [ ] **Step 4: Write `verdict.js` per the metrics and score table above**

- [ ] **Step 5: Run and see everything pass**

Run: `node games/customs-house/dev/check.js`. Expected: `ok 28 tests`. These grade expectations come from a prototype run of the same formulas. If one misses, recheck the formulas before changing anything, and report it rather than retuning.

- [ ] **Step 6: Commit** (orchestrator) with the message "Customs House: telegram events, Act I runs, economist verdict".

---

### Task 3: All player-facing text (`content.js`, tests)

**Files:**
- Create: `games/customs-house/content.js`
- Modify: `games/customs-house/dev/check.js` (append a content section; if the file doesn't exist yet because Task 1 runs in parallel, create `dev/content-check.js` instead and the orchestrator merges it)

**Interfaces:**
- Produces `CONTENT`, which has these keys (all strings may contain `{placeholders}` filled later by `UI.fill`):
  - `title: 'Customs House'`, `tagline: 'Set the tariffs. See who pays.'`
  - `country: {name:'Tollandia', long:'the Commonwealth of Tollandia'}`
  - `partners: {eastmark, norland, southvale, islevia}`, each `{name, blurb}` (one line on what it sells or buys)
  - `products: {steel, cars, electronics, clothing}`, each `{name, image:'assets/deed-<key>.jpg', blurb, color /* a palette var name */}`. Grain: `grain: {name, image, blurb, retalNote}`
  - `households: {shopper, steelworker, carworker, farmer}`, each `{name, role, image, blurb}`
  - `economists: {freeTrader, strategist, labor, hawk, realist}`, each `{name, school, caresAbout, image, lines:{[reasonKey]: {good, bad}}}`. Use `good` when the grade is A–C and `bad` when it is D–F. Reason keys: freeTrader `cost, retal, protection, clean`; strategist `steelSecure, deal, tooCostly, retal, noIndustry`; labor `layoffs, steelTown, farm, squeeze, clean`; hawk `revenue, squeeze, refunds, clean`; realist `retal, flipflop, messyUnwind, clean`
  - `consensus: {title:'The Consensus', A, B, C, D, F}`: a two-sentence explanation per grade, plus `reasons:{cost, retal, protection, clean}` (one line each)
  - `president: {name:'President Duke Tollbridge', images:{pitch, proud, sulk}, pitch: string[], dialQuips: string[] /* 8+ lines when the player raises a tariff */, removeQuips: string[] /* 6+ when lowering */, events:{[eventId]: string}, verdict:{proud, sulk}}`
  - `events`: for each event id and variant, `{title, body, choices:{[choiceId]: label}, teach}`. Ids and variants: `pitch.main, surge.main, eastmark.standoff, eastmark.warning, eastmark.calm, farmaid.hit, farmaid.harvest, court.struck, court.nothing, newlaw.moved, newlaw.none, election.main, final.main`. `teach` is one plain sentence on the economics
  - `lessons: {passThrough, domesticFollow, downstream, diversion, retaliation, removal, refunds, surge, calm}`: one or two sentences each, with placeholders such as `{foreignCents}`, `{carJobs}`, `{steelJobs}`, `{costPerJob}`
  - `extremes: {intro, free:{title, summary}, fortress:{title, summary}, takeaway}`. The summaries use placeholders `{cost}, {shopperPct}, {steelJobs}, {carJobs}, {farm}, {treasury}`
  - `report: {title, barTitle:'Where the extra you paid went', barLabels:{treasury, homeMakers, wasted}, foreignNote, jobsTitle, vsNote:'Compared with a Tollandia that never set a tariff.'}`
  - `ui: {start, sources, playYears, skip, tryPlan, nextYear, continueBtn, replay, back, eastOnly:'Eastmark only', everyone:'Everyone', locked}`
  - `sources: [{title, who, year, url, usedFor}]`, at least 10, taken from `docs/research/2026-11-29-tariff-economics.md`
  - `glossary: {passThrough, retaliation, diversion, wasted, stickyPrices}`
  - `disclaimer`: one short paragraph saying the model is simplified, the numbers are rounded, and it's based on the sources listed
  - `gradeNote`: one or two plain sentences shown on the verdict screen. It says the prices, jobs and farm losses come from research, but the letter grades are the game's own judgment calls: simple point rules that weigh what each school of economists cares about most. Different weights would give different grades.
  - `howGraded: {consensus, freeTrader, strategist, labor, hawk, realist}`: one plain sentence per grader saying what it adds and subtracts points for, matching Task 2's score table (for example, "Loses points for each 1% of income households pay, each year of retaliation, and each year with tariffs in place.")

**Writing rules:**
- Plain, short, warm. Sentences under about 20 words. No jargon in player text (say "wasted", not "deadweight"). Put real-world facts in `teach` and `lessons`.
- Tollbridge talks in bombastic superlatives and loves tariffs ("The most beautiful tariff anyone has ever seen. People are saying it."). He is a comic figure, but the jokes are about his bluster, never cruelty, and the economics stays honest around him. Never write the word "Trump".
- The economists each have a distinct voice. They disagree with each other fairly. The strategist and the labor economist make real arguments for some protection.
- The facts must match the research file: about 90% of a tariff reaches import prices; home makers raise prices too (washers +12%, and untariffed dryers too); protected jobs cost $650k–$900k each; steel-using factories lost more jobs than steel gained; soybean exports to China fell 75% and $28B in aid followed; trade moved to other countries more than it came home; court refunds went to importers, not shoppers.

- [ ] **Step 1: Write the failing content tests**

```js
const C = require('../content.js');
test('content: every event variant has text and choice labels', () => { const need = {'pitch.main':[], 'surge.main':['protect','decline'], 'eastmark.standoff':['hold','deal'], 'eastmark.warning':[], 'eastmark.calm':[], 'farmaid.hit':['pay','refuse'], 'farmaid.harvest':[], 'court.struck':[], 'court.nothing':[], 'newlaw.moved':[], 'newlaw.none':[], 'election.main':['keep','drop'], 'final.main':[]}; for (const k in need) { const [id, v] = k.split('.'); const e = C.events[id][v]; ok(e && e.title && e.body && e.teach, k); need[k].forEach(c => ok(e.choices[c], k + ' ' + c)); } });
test('content: every economist reason key has good and bad lines', () => { const keys = {freeTrader:['cost','retal','protection','clean'], strategist:['steelSecure','deal','tooCostly','retal','noIndustry'], labor:['layoffs','steelTown','farm','squeeze','clean'], hawk:['revenue','squeeze','refunds','clean'], realist:['retal','flipflop','messyUnwind','clean']}; for (const a in keys) keys[a].forEach(k => ok(C.economists[a].lines[k].good && C.economists[a].lines[k].bad, a + '.' + k)); });
test('content: lessons, grades and sources', () => { ['passThrough','domesticFollow','downstream','diversion','retaliation','removal','refunds','surge','calm'].forEach(k => ok(C.lessons[k], k)); 'ABCDF'.split('').forEach(g => ok(C.consensus[g], g)); ok(C.sources.length >= 10 && C.sources.every(s => /^https?:\/\//.test(s.url))); });
test('content: every image path exists', () => { const fs = require('fs'), path = require('path'); const imgs = JSON.stringify(C).match(/assets\/[a-z-]+\.jpg/g); ok(imgs.length >= 17); imgs.forEach(p => ok(fs.existsSync(path.join(__dirname, '..', p)), p)); });
test('content: grades are labelled as judgment calls', () => { ok(/judg/i.test(C.gradeNote)); ['consensus','freeTrader','strategist','labor','hawk','realist'].forEach(k => ok(C.howGraded[k], k)); });
test('content: never names the real president', () => { ok(!/trump/i.test(require('fs').readFileSync(__dirname + '/../content.js', 'utf8'))); });
```

- [ ] **Step 2: Run and see them fail.** Run `node games/customs-house/dev/check.js` (or `dev/content-check.js`). Expected: FAIL (no `content.js`).

- [ ] **Step 3: Write `content.js`**

- [ ] **Step 4: Run and see them pass.** Expected: the content tests pass.

- [ ] **Step 5: Commit** (orchestrator) with the message "Customs House: game text, president lines, sources".

---

### Task 4: Screens, look and hub entry (`index.html`, `style.css`, `ui.js`, `game.js`, walkthrough)

**Files:**
- Create: `games/customs-house/index.html`, `style.css`, `ui.js`, `game.js`, `dev/cdp-drive.js` (a copy of `games/look-alive/dev/cdp-drive.js`, unchanged), `dev/walkthrough.js`
- Modify: `hub.js` (add one entry after Beat Drop)

**Interfaces:**
- Consumes: `PARAMS`, `Sim`, `Flow`, `Verdict`, `CONTENT` as defined in Tasks 1–3.
- Produces:
  - `UI.money(n) -> string`: `$1,120`, `-$80`, `$0` for `-0`, and finite only (`—` otherwise)
  - `UI.billions(n) -> '$50.3B'`, `UI.jobs(k) -> '61,300'`, `UI.pct(n, digits=1) -> '2.4%'`
  - `UI.fill(str, obj) -> string`, which replaces `{key}`
  - `UI.el(tag, attrs, children) -> Element`
  - `window.CH = { game, screen, show(name), debug:{ playTo(year, script) } }`, so the walkthrough can drive the game

**Screens** (one `<section data-screen>` each, shown with `CH.show(name)`): `title`, `extremes`, `board`, `verdict`, `sources`. Modals: `report`, `telegram`.

- **title:** the `title-harbour.jpg` banner, the name in `Rye` on a deed-style ribbon, the tagline, and buttons Start and "Where the numbers come from".
- **extremes (Act I):** two receipt columns, "Free Market" and "Fortress: 50% on everything", stacked on a phone. A **Play the years** button fills one year per 700 ms (4 rows per column): average household tariff cost, the shopper's share of income, steel jobs, car jobs, farm income, and treasury. Then the takeaway card and **Try your own plan**. A Skip link fills everything instantly.
- **board (Act II):**
  - A header strip: "Year N of 8", treasury `UI.billions`, and the president's thumbnail with a speech bubble (a quip after each dial change, from `dialQuips`/`removeQuips`).
  - A grid of deed cards: four tariff cards plus the grain card. Two columns at 390px, wrapping to five across on wide screens. Each tariff card shows:
    - the image (fixed `aspect-ratio: 3/2`)
    - a name banner in the product color
    - a small "Imports X% · Eastmark Y%" line
    - a row of five rate chips (`aria-pressed`)
    - an Eastmark only / Everyone toggle
    - a status line: "Price +12% · Jobs 61,300". Price = `(Pc-1)` of the last report, and jobs = `actual.prod[key].jobs`.
  - The grain card shows exports to Eastmark and a retaliation stamp when active.
  - Household cards: a portrait (`aspect-ratio: 1`), name, a rotated status **stamp**, "Cost of living ±$X/yr", and a job meter for job holders.
  - A sticky **Next Year** button at the bottom.
  - Dials appear disabled with a "Locked by the court" note when `Flow.dialsLocked`.
- **telegram modal:** shown at the start of each year from `Flow.currentEvent`. A telegram look: Courier Prime, a paper strip, "STOP" style breaks optional. The president's portrait and line, the body, the choice buttons (or Continue), and the `teach` sentence in small type.
- **report modal:** opens after each Next Year. Contents:
  - Title "Annual Report, Year N" with a stamped seal.
  - The bar: a stacked horizontal bar of `treasury | homeMakers | wasted` as shares of their sum, labelled with ¢ per $1, plus `foreignNote` showing `foreignPaid` as ¢ per $1 of tariff. Hidden with "No tariffs this year" when the sum is 0.
  - The four households' changes.
  - A jobs table versus the no-tariff world: steel, cars, electronics, clothing and farm, as `effect.jobs` × 1000 with a sign.
  - The treasury line (revenue, aid, refunds).
  - The lesson from `Flow.lessonFor`, filled with numbers.
  - Continue: opens the next telegram, or the verdict after year 8.
- **verdict (Act III):** the president image (`proud` or `sulk`) with his line, the Consensus grade as a big rubber stamp with explanation and reason, then the five economists as rows (avatar, name, school, grade stamp, line). `CONTENT.gradeNote` sits right under the Consensus stamp in plain (not small-print) type. Each grade has a "How is this graded?" toggle that shows its `howGraded` sentence. The sources screen repeats `gradeNote` above the source list. Then headline facts from `metrics`: tariff cost per household per year, the shopper's share, the most steel jobs saved and the cost per job, the worst car jobs, average farm loss and net treasury. Buttons Play again (calls `Flow.newGame()` and shows the board at year 1, skipping Act I) and Sources.
- **sources:** the disclaimer, the glossary, and the source list with links (`target="_blank" rel="noopener"`). A back button returns to the previous screen.

**Style notes:** a cream paper background with a subtle CSS noise or gradient. Cards get ink borders, a double rule inside, and slightly rounded corners. Stamps are uppercase, rotated −8°, in a double border, oxblood or green. The receipt and telegram use Courier Prime. No canvas. Respect `prefers-reduced-motion` (no fill animation).

**Hub entry:**
```js
{ title: "Customs House",
  description: "Set tariffs for a small country and see who really pays: shoppers, steelworkers, car plants and farmers. Then five economists grade your plan.",
  path: "games/customs-house/index.html", play: "phone", tags: ["Strategy", "Simulation"], accent: "#D9A436",
  art: `<img class="scene" src="games/customs-house/assets/hub-card.jpg" alt="" loading="lazy" />` },
```

- [ ] **Step 1: Write `dev/walkthrough.js` (it will fail until the game exists)**

It exports `async (api) => {...}`. Steps:
1. `api.shot('01-title')`.
2. Start, skip Act I, `api.shot('02-extremes')`, then Try your own plan.
3. At each telegram, choose the first choice. Year 1: set steel to 25% Everyone via real clicks on the chips, `api.shot('03-board')`.
4. Double-click Next Year and assert that `CH.game.year` rose by exactly 1. `api.shot('04-report')`.
5. Continue through all 8 years. `api.shot('05-court')` at the year-5 telegram. `api.shot('06-verdict')`.
6. Assert there are no `NaN`, `Infinity` or `undefined` strings in `document.body.innerText`.
7. On every screen, assert `document.documentElement.scrollWidth <= innerWidth`.
8. Set one deed `<img>` src to `assets/missing.jpg` and assert that its card's height is unchanged.
9. Press Play again and assert `CH.game.year === 0 && !CH.game.flags.deal`.
10. `api.shot('07-sources')`.

Throw on any failed assertion. The driver also reports console errors.

- [ ] **Step 2: Run it and see it fail.** From the repo root: `node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js`. Expected: failure (no `index.html`).

- [ ] **Step 3: Write `ui.js`** (formatters and builders), and add these to `dev/check.js`:

```js
const UI = require('../ui.js');
test('ui: money formatting', () => { ok(UI.money(1120.4) === '$1,120'); ok(UI.money(-80) === '-$80'); ok(UI.money(-0) === '$0'); ok(UI.money(NaN) === '—'); ok(UI.billions(50.34) === '$50.3B'); ok(UI.jobs(61.3) === '61,300'); ok(UI.fill('a {x} b', {x: 2}) === 'a 2 b'); });
```

(`ui.js` must load in Node: guard DOM use behind `typeof document !== 'undefined'`.)

- [ ] **Step 4: Write `index.html`, `style.css` and `game.js`** per the screens above. Add the hub entry.

- [ ] **Step 5: Run every check**

- `node games/customs-house/dev/check.js` should print `ok 35 tests` (or more).
- `node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js` should pass at desktop.
- `MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js` should pass on a phone.
- `node tools/pages-check.js games/customs-house` should report no problems.

Open the phone screenshots yourself (at most 2 screenshot rounds) and report honestly what still looks weak.

- [ ] **Step 6: Commit** (orchestrator, after viewing the screenshots itself) with the message "Customs House: board, telegrams, reports, verdict, hub card".

---

## Final check (orchestrator)

- Run all four commands from Task 4 Step 5. Look at the phone and desktop screenshots yourself.
- One Sonnet review of the whole branch against the spec, focused on the Review Focus list and on whether the numbers shown match the sim. At most one fix round.
- Josh playtests. Feel and copy tuning come from his notes.
