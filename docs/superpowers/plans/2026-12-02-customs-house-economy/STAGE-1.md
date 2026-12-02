# Customs House Stage 1 "See it": Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Read `RUNBOOK.md` in this folder first.

**Goal:** The player sees what a tariff does as they drag. Stage 1 adds:
- sliders, with a flat rate and an extra rate on Eastmark
- three pictures: a price tag, job figures and crates
- a live sentence and a live forecast
- the Diner Owner and a family budget
- five reshaped chapters that start the moment the player presses Play

**Architecture:**
- The economic model gains four small layers in `sim.js`: base and extra rates, exempt parts, electronics learning, and a rest-of-economy line. All four are ported from a tested prototype (`calibration/proto-sim.js`).
- A new pure module, `pictures.js`, turns a year report into picture data and SVG.
- `chapters.js` and `promises.js` are reshaped to the new chapter list.
- `game.js` gets the new board: tabs, sliders in a bottom sheet, one picture, and the people.

**Tech stack:** HTML, CSS, classic-script JavaScript (no modules, no build, no dependencies), inline SVG, Node 22 for `dev/check.js`, and headless Chrome over CDP for the walkthrough.

**Spec:** `docs/superpowers/specs/2026-12-02-customs-house-economy-design.md` (design v3). Earlier specs: `2026-11-29-customs-house-design.md` and `2026-12-02-customs-house-chapters-design.md`. Research: `docs/research/2026-11-29-tariff-economics.md`. Calibration: `calibration/` beside this plan; read its README.

## Global Constraints

- **Runs from `file://` by double-click.** Classic `<script>` tags only, no ES modules, no `fetch` of local files, no libraries.
- **Module pattern:** `var Name = (function(){ ... })(); if (typeof module !== 'undefined') module.exports = Name;`. A dependency is read as `(typeof X !== 'undefined') ? X : require('./x.js')`. Copy how `rules.js` reads `Sim`, through `globalThis`.
- **Pure modules** (`params.js`, `sim.js`, `rules.js`, `flow.js`, `chapters.js`, `promises.js`, `pictures.js`) use no DOM, no `Date` and no `Math.random`.
- **Script order in `index.html`:** `params.js, content.js, sim.js, rules.js, verdict.js, flow.js, chapters.js, promises.js, pictures.js, ui.js, game.js`.
- **Phone portrait at 390×844, touch:** no horizontal scroll on any screen, tap targets at least 44px tall, and wording that works for touch ("Drag", "Choose", "Press", never "Click").
- **Look:** 1930s board-game lithograph. Palette variables: `--paper #F3E9D2`, `--paper-dark #E6D6B0`, `--ink #1D1A16`, `--oxblood #8E2A22`, `--green #2F5D46`, `--mustard #D9A436`, `--slate #3B4652`. Fonts: Rye and Courier Prime, with fallbacks. No Monopoly trade dress.
- **Names:** the president is **President Duke Tollbridge**, and "Trump" never appears in game files. The home country is Tollandia. Partners are Eastmark, Norland, Southvale and Islevia.
- **Wording changes everywhere:** "Tollandia factories" replaces "home makers" and "home maker". "Lost: nobody gets it" replaces "Wasted".
- **`verdict.js`:** do not change its formulas or the existing PARAMS values. New constants are added to `params.js`, each with a `// source:` comment.
- **All 59 existing tests keep passing,** except the ones this plan names as replaced. Never loosen a calibrated range to make a test pass. If one fails after you have checked your code against the plan and `calibration/proto-sim.js`, stop and report it.
- **Subagents never run git.** The orchestrator checks and commits.
- **Stamps and numbers on screen come only from `Promises`, `Sim` reports and `Pic`.** Never hard-code one.
- **Pictures never auto-zoom.** Their scales are fixed by the rules in Task 4.

## Review Focus

1. **Dragging a slider fast, or on a slow phone,** must never leave the picture showing a different setting from the slider. The forecast is recomputed from the game state on every `input` event and is never incremental. Test: the walkthrough sets a slider through several values in a row and checks that the sentence matches the final value (Task 5).
2. **A mixed setting** (base and extra both above 0, or extra with base 0, or both 0) must give sensible legacy fields everywhere old code reads `rate` and `target`. Test: `sim: norm round-trips both shapes` (Task 1).
3. **Forecasting must not change the game.** Running a forecast any number of times leaves the real state identical. Test: `flow: forecast does not mutate the game` (Task 1).
4. **Zero and tiny changes:** with no tariffs every picture shows the baseline. There are no figures, the crates are at their starting split, the tag shows no extra, and the sentence is the "no noticeable change" one. `-0`, `NaN` or an empty SVG must never appear. Tests: `pic: no tariffs shows the baseline` (Task 4) and the walkthrough bad-text scan (Task 5).
5. **Leaving a chapter midway and starting another, or Your Plan,** starts fresh, with no leftover sliders, exempt switch, rebate, learning state or lift choices. Tests: `chapters: start() is fresh` (Task 2) and the walkthrough replay step (Task 5).

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `games/customs-house/params.js` | New constants (learning, economy, items, picture scales) | 1 |
| `games/customs-house/sim.js` | Base and extra rates, exempt parts, learning, economy, `pricePerJob`, `fork` | 1 |
| `games/customs-house/rules.js` | Policy helpers on the new shape; pass `exemptParts` and `rebate` | 1 |
| `games/customs-house/flow.js` | `setRates`, `setExempt`, `setTreasury`, `forecast` | 1 |
| `games/customs-house/chapters.js` | Five reshaped chapters, per-year unlocks, `lift`, `forecast` | 2 |
| `games/customs-house/promises.js` | Six promises on the new measures | 2 |
| `games/customs-house/content.js` | Stage 1 text | 3 |
| `games/customs-house/pictures.js` | `Pic`: picture data and SVG strings | 4 |
| `games/customs-house/index.html`, `style.css`, `ui.js`, `game.js` | The new board, start flow, chapter screens | 5 |
| `games/customs-house/dev/check.js` | Tests (each task appends above `// ---- run ----`) | 1, 2, 3, 4 |
| `games/customs-house/dev/walkthrough.js` | Rewritten playthrough | 5 |

**Order:**
- Task 1 goes first.
- Then Tasks 2, 3 and 4 run in parallel. They touch different files, except `dev/check.js`: **Task 3 writes its tests to `dev/content3-check.js`, Task 4 writes its tests to `dev/pic-check.js`,** and the orchestrator merges both into `check.js`.
- Then Task 5.
- Then the final review.

---

### Task 1: Model layers (`params.js`, `sim.js`, `rules.js`, `flow.js`)

**Files:** modify `params.js`, `sim.js`, `rules.js`, `flow.js` and `dev/check.js`.

**Port from `calibration/proto-sim.js`.** It is the current `sim.js` with every change below already working. Its constants live in a local `E` object; move them into `PARAMS`. Keep the code style of the existing file.

**New PARAMS** (each needs a `// source:` comment; the sources are in the spec's "Research grounding"):

| Key | Value | Meaning |
|---|---|---|
| LEARN_DELAY | 1 | Protected years before a young industry starts learning |
| LEARN_RATE | 0.01 | Fall in home costs per protected year while learning |
| LEARN_CAP | 0.04 | Largest total fall |
| GROWN_AT | 0.03 | Learning needed to stand alone when protection ends |
| LAZY_AFTER | 5 | Protected years after which the industry turns lazy |
| REST_JOB_SHARE | 0.3 | Share of a spending squeeze that shows up as lost shop and service jobs in the first year |
| SPEND_PER_JOB | 150000 | Dollars of household spending per shop or service job |
| ADJUST | 0.4 | Share of the remaining squeeze the economy absorbs each year |
| DRAG | 0.2 | **An assumption, not a measured number.** The "slower economy" loss per dollar of tariff cost. It was chosen so that a broad 10–12.5% tariff lands in the Yale Budget Lab's range (about −0.1% to −0.4%). Its `// source:` comment must say so: "assumption, tuned to Yale Budget Lab April 2026 and Furceri et al. 2022; no study gives this number" |
| ITEMS | `{steel:{price:900}, cars:{price:30000}, electronics:{price:60}, clothing:{price:20}}` | Signature item prices for the price tag |
| FIGURE_UNIT | 250 | Jobs per figure |
| FIGURE_MAX | 40 | Above this many figures, switch to crowd icons |
| CROWD_UNIT | 2500 | Jobs per crowd icon |
| CRATES | 20 | Crates per product |

Also set `PRODUCTS.electronics.young = true`.

**Interfaces (Produces):**
- **`Sim.norm(entry) -> {base, extra, rate, target}`.**
  - An entry with `base` or `extra` gives `rate = base + extra`, and `target = extra > 0 ? 'east' : (base > 0 ? 'all' : (entry.target || 'east'))`.
  - A legacy entry `{rate, target}` gives `base = target==='all' ? rate : 0`, `extra = target==='all' ? 0 : rate`, and keeps `rate` and `target`.
- **`Sim.zeroPolicy()`** returns normalized entries: `{base:0, extra:0, rate:0, target:'east'}`.
- **`Sim.step(state, policy, opts)`** normalizes every entry first, so `report.policy[k]` always has all four fields. Eastmark pays `base + extra`, and others pay `base`.
- **New opts:** `exemptParts` (bool) and `rebate` (bool).
- **A product's `years` counter** resets when `base`, `extra` or `target` changes.
- **Each `actual.prod[k]` gains** `learn`, `grown` and `lazy`. They are always 0 or false, except for products with `young: true`.
- **Learning rule** (young products only, inside `_stepEconomy`, before `PD`):
  - Protected means `tE > 0 || tO > 0`.
  - If protected: `protYears += 1`. If `protYears > LAZY_AFTER`: `lazy = true` and `learn = max(0, learn - LEARN_RATE)`. Otherwise, if `protYears > LEARN_DELAY`: `learn = min(LEARN_CAP, learn + LEARN_RATE)`.
  - If not protected:
    - If `protYears > 0 && !grown`: `grown = (learn >= GROWN_AT - 1e-9 && !lazy)`, and `protYears = 0`.
    - If `!grown`: `learn *= 0.5`, then set `learn` to 0 if it is below 0.001.
  - `PD = 1 + D + (opts.exemptParts ? 0 : parts*(PM-1)) - learn`. For cars, add the steel term as before.
- **`report.economy`** `= {pulled, returned, homeKept, squeeze, shopJobs, gdpPct, parts:{foreign, lost, drag, farm}, dinerStatus}`. Money is dollars per household per year, and `shopJobs` is in thousands, measured against no tariffs.
  - `returned = opts.rebate ? max(0, actual.revenue - aid - refund) : 0`
  - `squeeze = max(0, effect.cost - returned - bar.homeMakers) + max(0, effect.farmLoss - aid)`
  - `gap = squeeze - econ.absorbed`; `shopJobs = -gap * HOUSEHOLDS * REST_JOB_SHARE / SPEND_PER_JOB / 1000`; then `econ.absorbed += gap * ADJUST`. `absorbed` starts at 0 on a new econ.
  - `parts = {foreign: actual.foreign, lost: -actual.wasted, drag: -DRAG * max(0, effect.cost), farm: -max(0, effect.farmLoss)}`; `gdpPct = 100 * (sum of parts) / AVG_INCOME`
  - `directPct = 100 * (parts.foreign + parts.lost + parts.farm) / AVG_INCOME`. This is what the model counts directly, without the assumed drag. It can be slightly positive for a tariff with no retaliation, because foreign sellers pay about 10%. `assumedPct = 100 * parts.drag / AVG_INCOME`. The game always shows the two separately (see Task 5).
  - `dinerStatus = Sim.dinerStatus(squeeze)`: below 50 is `'Steady'`, below 500 is `'Quieter'`, below 1500 is `'Slow'`, and anything higher is `'Empty tables'`.
- **`report.money`** gains `rebateB = returned * HOUSEHOLDS / 1e9`, and `netB` now also subtracts it. `state.totals` gains `rebateB`.
- **`report.pricePerJob[k]`** `= effect.jobs[k] > 0.2 ? (effect.prodCost[k] - PASS_THROUGH * actual.prod[k].revenue) * HOUSEHOLDS / (effect.jobs[k] * 1000) : null`. This is the one "each new job costs families $X a year" number. `report.costPerSteelJob` stays for the old tests, but nothing new uses it.
- **`Sim.fork(state) -> state`:** a deep copy that can be stepped without touching the original. It only needs to keep the last history entry.
- **`Sim.avgEastTariff(policy)`** uses `norm(...).rate`.
- **`Rules`:**
  - `clonePolicy` returns normalized entries.
  - `zeroRates` sets `base` and `extra` to 0 and keeps each entry's legacy `target`.
  - `applyChoice` is unchanged in effect: `protect` sets steel to `norm({rate:0.25, target:'all'})`. It gains `treasury/rebate`, which sets `flags.rebate = true`, and `treasury/keep`, which sets `flags.rebate = false`.
  - `stepOpts` also passes `exemptParts: !!flags.exemptParts` and `rebate: !!flags.rebate`.
- **`Flow`:**
  - `newGame().flags` gains `exemptParts:false, rebate:false`.
  - `Flow.setRates(game, key, base, extra)` rounds each to the nearest 0.05 and clamps to 0–1. It does nothing while the dials are locked.
  - `Flow.setDial(game, key, rate, target)` keeps working, through `norm`.
  - `Flow.setExempt(game, bool)` and `Flow.setTreasury(game, 'rebate'|'keep')` do nothing while the dials are locked.
  - `Flow.copyBaseToAll(game, key)` copies that product's `base` to every product.
  - `Flow.forecast(game) -> YearReport` steps a `Sim.fork` of the game's sim with the current policy and flags, but with `retal:false`, no refund and `world:{}` ("the advisers' forecast, if nothing else changes"). In a locked court year it forecasts the zero policy.

- [ ] **Step 1: Append the failing tests to `dev/check.js`**

```js
const BE = o => { const p = Sim.zeroPolicy(); for (const k in o) p[k] = {base: o[k][0], extra: o[k][1]}; return p; };
const ALLB = r => ({steel:[r,0],cars:[r,0],electronics:[r,0],clothing:[r,0]});
test('sim: norm round-trips both shapes', () => { const a = Sim.norm({rate:.25,target:'all'}), b = Sim.norm({rate:.25,target:'east'}), c = Sim.norm({base:.1,extra:.25}), z = Sim.norm({base:0,extra:0}); ok(a.base===.25&&a.extra===0&&a.target==='all'); ok(b.base===0&&b.extra===.25&&b.target==='east'); near(c.rate,.35,1e-12); ok(c.target==='east'); ok(z.rate===0&&z.target==='east'); const y = run(1, () => BE({steel:[.1,.25]}))[0]; near(y.actual.prod.steel.PE, 1+.9*.35, 1e-9); near(y.actual.prod.steel.PO, 1+.9*.1, 1e-9); ok(y.policy.steel.rate!==undefined && y.policy.cars.target==='east'); });
test('sim: legacy and new shapes give the same year', () => { const a = run(3, () => pol({steel:[.25,'all'],clothing:[.25,'east']})), b = run(3, () => BE({steel:[.25,0],clothing:[0,.25]})); near(a[2].actual.cost, b[2].actual.cost, 1e-9); near(a[2].actual.mfgJobs, b[2].actual.mfgJobs, 1e-9); });
test('sim: broad tariff shrinks the economy a little, like the research', () => { const r = run(4, () => BE(ALLB(.125))); ok(r[3].economy.gdpPct < -0.1 && r[3].economy.gdpPct > -0.4, r[3].economy.gdpPct); ok(r[0].economy.shopJobs < -70 && r[0].economy.shopJobs > -120, r[0].economy.shopJobs); ok(r[3].economy.shopJobs > r[0].economy.shopJobs * 0.4, 'the job loss fades'); const f = run(3, () => BE({})); near(f[2].economy.gdpPct, 0, 1e-12); near(f[2].economy.shopJobs, 0, 1e-12); ok(f[2].economy.dinerStatus === 'Steady'); });
test('sim: the whole-economy number keeps its assumption separate', () => { const y = run(1, () => BE({clothing:[.25,0]}))[0].economy; ok(y.directPct > 0 && y.directPct < 0.15, 'counted directly, a tariff with no retaliation is about even: ' + y.directPct); ok(y.assumedPct < 0); near(y.directPct + y.assumedPct, y.gdpPct, 1e-12); const r = run(2, () => BE(ALLB(.5)), () => ({retal:true}))[1].economy, n = run(2, () => BE(ALLB(.5)))[1].economy; ok(r.directPct < n.directPct - 0.1, 'retaliation lowers the direct count'); const b = run(1, () => BE(ALLB(.125)))[0].economy; ok(b.directPct > 0 && b.gdpPct < 0, 'for a broad tariff the minus sign comes from the assumption'); ok(/assumption/i.test(require('fs').readFileSync(__dirname + '/../params.js', 'utf8').split('DRAG')[1].split('\n')[0]), 'DRAG is labelled an assumption in params.js'); });
test('sim: a rebate gives the squeeze back but not the lost efficiency', () => { const k = run(3, () => BE(ALLB(.125))), b = run(3, () => BE(ALLB(.125)), () => ({rebate:true})); ok(b[2].economy.squeeze < 1 && k[2].economy.squeeze > 800); near(b[2].economy.gdpPct, k[2].economy.gdpPct, 1e-9); ok(b[2].money.netB < 1e-6 && b[2].money.rebateB > 40); ok(b[2].households.shopper.tariffPart - b[2].economy.returned < 0, 'the shopper comes out ahead'); });
test('sim: exempt parts lets the home factories hire', () => { const t = run(4, () => BE({electronics:[.25,0]})), e = run(4, () => BE({electronics:[.25,0]}), () => ({exemptParts:true})); ok(t[3].effect.jobs.electronics < 0, 'taxed parts: no hiring'); ok(e[3].effect.jobs.electronics > 1.5 && e[3].effect.jobs.electronics < 3.2, e[3].effect.jobs.electronics); ok(e[3].pricePerJob.electronics > 1e6 && e[3].pricePerJob.electronics < 2.2e6, e[3].pricePerJob.electronics); ok(t[3].pricePerJob.electronics === null); });
test('sim: price per job for steel sits near the research', () => { const y = run(3, () => BE({steel:[.25,0]}))[2]; ok(y.pricePerJob.steel > 4.2e5 && y.pricePerJob.steel < 5.8e5, y.pricePerJob.steel); });
test('sim: a young industry stands alone only if protection ends on time', () => { const go = L => run(7, y => BE({electronics:[(y-2 >= L) ? 0 : .25, 0]}), () => ({exemptParts:true})); const onTime = go(3)[6], early = go(1)[6], late = go(5)[6], never = go(6)[6]; ok(onTime.actual.prod.electronics.grown && onTime.effect.jobs.electronics > 0.3 && onTime.actual.prod.electronics.PD < 0.99, onTime.effect.jobs.electronics); ok(!early.actual.prod.electronics.grown && early.effect.jobs.electronics < 0.05); ok(late.actual.prod.electronics.lazy && late.effect.jobs.electronics < 0.05); ok(never.actual.prod.electronics.lazy && never.actual.prod.electronics.PD > 1.04); const s = run(4, () => BE({steel:[.25,0]}))[3]; ok(s.actual.prod.steel.learn === 0, 'mature industries never learn'); });
test('flow: setRates, exempt, treasury and copy', () => { const g = Flow.newGame(); Flow.setRates(g, 'clothing', .12, .26); near(g.policy.clothing.base, .10, 1e-9); near(g.policy.clothing.extra, .25, 1e-9); Flow.copyBaseToAll(g, 'clothing'); ok(PARAMS.PRODUCT_KEYS.every(k => Math.abs(g.policy[k].base - .10) < 1e-9)); ok(g.policy.steel.extra === 0); Flow.setExempt(g, true); Flow.setTreasury(g, 'rebate'); const r = Flow.nextYear(g); ok(r.opts.exemptParts === true && r.opts.rebate === true && r.economy.returned > 0); });
test('flow: forecast does not mutate the game', () => { const g = playGame({...STEEL, stopAfter: 2}); const before = JSON.stringify(g.sim); const f1 = Flow.forecast(g), f2 = Flow.forecast(g); ok(JSON.stringify(g.sim) === before); near(f1.actual.cost, f2.actual.cost, 1e-12); ok(f1.year === 3 && g.sim.history.length === 2); ok(f1.actual.retal === false); });
```

- [ ] **Step 2: Run and see them fail.** Run `node games/customs-house/dev/check.js`. The new tests fail and the 59 old tests still pass.
- [ ] **Step 3: Add the PARAMS, then port `sim.js`** from `calibration/proto-sim.js`. Add `Sim.fork` and `Sim.dinerStatus`.
- [ ] **Step 4: Update `rules.js` and `flow.js`.**
- [ ] **Step 5: Run and see everything pass.** Expected: `ok 69 tests`. The 59 old tests must pass **unchanged**. The prototype proves they can.
- [ ] **Step 6: Commit** (orchestrator). Message: "Customs House: base and extra rates, exempt parts, young industry, rest of the economy".

---

### Task 2: Chapters and promises (`chapters.js`, `promises.js`)

**Files:** modify `chapters.js`, `promises.js` and `dev/check.js`.

**Interfaces:**
- **Consumes:** Task 1.
- **Produces `Chapters`** (the same API as today, plus the additions below):
  - `Chapters.IDS = ['whoPays','savingMill','oneCountry','hitBack','lettingGo']`. `takingAway` is removed.
  - `Chapters.def(id)` gains:
    - `controls(year) -> {base:string[], extra:string[], exempt:bool, lift:string[]}`: what the player may touch in chapter year `year`.
    - `picture(year) -> 'tag'|'figures'|'crates'|'grain'`
    - `reveal(year) -> string[]`: extra people or panels shown from that year, drawn from `'envelope'` and `'diner'`.
  - `Chapters.setRates(cg, key, base, extra)` honours `controls`: a rate the year does not allow is left as it is. It rounds to 0.05.
  - `Chapters.setDial` stays as a wrapper.
  - `Chapters.setExempt(cg, bool)` works only when `controls.exempt` is true.
  - `Chapters.lift(cg, key)` works only for keys in `controls.lift`. It sets that product's `base` and `extra` to 0 for good and records it in `cg.flags.lifted[key] = chapterYear`.
  - `Chapters.forecast(cg) -> YearReport` follows the same rules as `Flow.forecast`. `hitBack` is the exception: it keeps `retal` as the real rule would give it, so the forecast matches the lesson.
  - `Chapters.start`'s flags gain `exemptParts`, `rebate` and `lifted:{}`.

**Chapter definitions:**

| id | years | Controls by year | Picture | Reveal | Events | Promise |
|---|---|---|---|---|---|---|
| whoPays | 3 | every year: base `clothing` | tag | Y2 onward: envelope, diner | Y3: `{id:'treasury', variant:'main', choices:['rebate','keep']}` | foreignPays |
| savingMill | 3 | every year: base `steel` | figures | diner from Y1 | none | jobsBack |
| oneCountry | 4 | Y1: extra `electronics`. Y2 onward: also base `electronics`. Y3 onward: also exempt | Y1–2 crates; Y3–4 figures | none | none | factoriesHome |
| hitBack | 3 | Y1: none (locked). Y2–3: extra on all four | grain | none | as today (Y2 standoff, Y3 farm aid) | theyFold |
| lettingGo | 5 | every year: lift `steel`, `electronics` | figures | none | Y3: `{id:'ready', variant:'main', choices:[]}` | standAlone |

- **`hitBack`** starts with `extra: 0.25` on all four products. In old terms that is 25% on Eastmark only.
- **`lettingGo`** has a 2-year pre-run with `steel` and `electronics` at `base 0.25` and `flags.exemptParts = true`. That flag stays true for the whole chapter.
- **`mustSee`:**
  - `whoPays`: some year has clothing `rate > 0`.
  - `savingMill`: as today.
  - `oneCountry`: some year has electronics `extra > 0`, and the final electronics `shE < 0.68`.
  - `hitBack` and `lettingGo`: always true.
- **`whatIf`:**
  - `whoPays`: base 0.25 every year, and choose `rebate`.
  - `savingMill`: base 0.25.
  - `oneCountry`: Y1 extra 0.25; Y2 also base 0.25; Y3 exempt on.
  - `hitBack`: `hold`, then `refuse`.
  - `lettingGo` has none.
- **`lessonFor`:** `lettingGo` returns `'removal'` in any year in which a lift took effect, and otherwise uses the existing rule. The others are unchanged.

**Promises** (`Promises.IDS = ['foreignPays','jobsBack','factoriesHome','theyFold','standAlone','treasuryBillions']`). `judge` and `ledger` keep their shapes, and `ledger(game)` returns 6 rows.

| id | untried when | Measure | kept | partly | numbers |
|---|---|---|---|---|---|
| foreignPays | as today | as today | as today | as today | as today |
| jobsBack | no year has any `rate > 0` | over years with any tariff: `net = mean(Σ effect.jobs[k] over the four products + effect.jobs.farm + economy.shopJobs)` | `net > 0.5` | `net >= -0.5` | `steelJobs`, `carJobs`, `shopJobs` (each mean × 1000) and `netJobs` (net × 1000); `costPerJob` = the last non-null `pricePerJob.steel` |
| factoriesHome | no year has any `rate > 0` | in the last year with any tariff, over products `k` with `rate > 0` in any year: `home = Σ effect.jobs[k]` | `home >= 1.0` | `home >= 0.25` | `homeJobs` (home × 1000); `otherPct` (today's calculation: the share of Eastmark's lost sales that other countries picked up, over products with `extra > 0`, or 0 if there are none); `costPerJob` = `Σ (prodCost[k] − PASS_THROUGH·revenue[k])·HOUSEHOLDS / (home·1000)` over those products in that year when `home > 0.2`, otherwise null |
| theyFold | as today | as today | as today | as today | as today |
| standAlone | electronics never had `rate > 0` | on the final report | electronics `rate === 0`, `grown`, and `effect.jobs.electronics > 0.1` | electronics `rate > 0` (still protected) | `elecJobs` (final effect × 1000), `homePricePct` (`(PD−1)·100` for electronics, final), `steelJobs` (final steel effect × 1000) |
| treasuryBillions | as today | as today | as today | as today | as today, plus `rebateB` |

Anything not kept or partly is broken, as today.

**Existing tests to replace** in `dev/check.js`. Delete the old ones and add the new ones below. Leave every other test alone.

| Old test | Why it goes |
|---|---|
| `chapters: savingMill costs more car jobs than it saves` | jobsBack now counts shop jobs: the stamp becomes `broken`, with a new `costPerJob` |
| `chapters: oneCountry diverts trade, home gains nothing` | new 4-year chapter |
| `chapters: oneCountry with Everyone falls back to the what-if` | new rules |
| `chapters: takingAway removal is not a clean undo` | chapter removed |
| `chapters: start() is fresh after a finished chapter` | names `takingAway` |
| `chapters: lessons` | names `takingAway` |
| `promises: untried when nothing to judge` | 6 rows |
| `promises: ledger for fortress` | factoriesHome now `broken` |

- [ ] **Step 1: Replace those tests with these, and see them fail**

```js
test('chapters: savingMill saves steel jobs and loses more elsewhere', () => { const r = Chapters.result(chap('savingMill', c => Chapters.setRates(c, 'steel', .25, 0))); ok(r.shown && r.promise.stamp === 'broken', r.promise.stamp); const n = r.promise.numbers; ok(n.steelJobs > 1500 && n.steelJobs < 2500, n.steelJobs); ok(n.carJobs < -n.steelJobs); ok(n.shopJobs < -500 && n.shopJobs > -2500, n.shopJobs); ok(n.netJobs < -1000 && n.netJobs > -2600, n.netJobs); ok(n.costPerJob > 4.2e5 && n.costPerJob < 5.8e5, n.costPerJob); });
test('chapters: oneCountry unlocks one control a year', () => { const cg = Chapters.start('oneCountry'); Chapters.setRates(cg, 'electronics', .25, .25); ok(cg.policy.electronics.base === 0 && cg.policy.electronics.extra === .25, 'year 1: extra only'); Chapters.setExempt(cg, true); ok(!cg.flags.exemptParts, 'no exempt yet'); Chapters.nextYear(cg); Chapters.setRates(cg, 'electronics', .25, .25); ok(cg.policy.electronics.base === .25); Chapters.nextYear(cg); Chapters.setExempt(cg, true); ok(cg.flags.exemptParts === true); ok(Chapters.def('oneCountry').picture(1) === 'crates' && Chapters.def('oneCountry').picture(3) === 'figures'); });
test('chapters: oneCountry, Eastmark only moves trade elsewhere', () => { const cg = chap('oneCountry', c => Chapters.setRates(c, 'electronics', 0, .25)); ok(Chapters.mustSee(cg)); const p = Chapters.result(cg).promise; ok(p.stamp === 'broken', p.stamp); ok(p.numbers.otherPct > 55 && p.numbers.otherPct < 80, p.numbers.otherPct); ok(p.numbers.homeJobs < 250); });
test('chapters: oneCountry, everyone plus exempt parts brings jobs home at a price', () => { const cg = chap('oneCountry', (c, y) => { Chapters.setRates(c, 'electronics', .25, .25); if (y >= 3) Chapters.setExempt(c, true); }); const p = Chapters.result(cg).promise; ok(p.stamp === 'kept', p.stamp); ok(p.numbers.homeJobs > 1500 && p.numbers.homeJobs < 2800, p.numbers.homeJobs); ok(p.numbers.costPerJob > 3e6 && p.numbers.costPerJob < 8e6, p.numbers.costPerJob); const taxed = Chapters.result(chap('oneCountry', c => Chapters.setRates(c, 'electronics', .25, .25))).promise; ok(taxed.stamp === 'broken' && taxed.numbers.homeJobs < 0, 'taxing everyone with parts taxed costs home jobs'); });
test('chapters: whoPays ends with the treasury choice', () => { const cg = chap('whoPays', (c, y) => { Chapters.setRates(c, 'clothing', .25, 0); const e = Chapters.currentEvent(c); if (e) Chapters.choose(c, 'rebate'); }); const R = Chapters.reports(cg); ok(R[0].economy.squeeze > 600 && R[0].economy.shopJobs < -50); ok(R[2].opts.rebate === true && R[2].economy.squeeze < 1 && R[2].economy.shopJobs > 0, 'the rebate brings customers back'); ok(Chapters.def('whoPays').reveal(1).length === 0 && Chapters.def('whoPays').reveal(2).includes('diner')); ok(Chapters.result(cg).promise.stamp === 'broken'); });
test('chapters: lettingGo rewards lifting on time', () => { const play = (L, key) => chap('lettingGo', (c, y) => { if (y === L) Chapters.lift(c, key || 'electronics'); }); const onTime = Chapters.result(play(3)).promise, early = Chapters.result(play(1)).promise, late = Chapters.result(play(5)).promise, never = Chapters.result(play(9)).promise; ok(onTime.stamp === 'kept', onTime.stamp); ok(onTime.numbers.elecJobs > 300 && onTime.numbers.homePricePct < -1, onTime.numbers.elecJobs); ok(early.stamp === 'broken' && late.stamp === 'broken', early.stamp + ' ' + late.stamp); ok(never.stamp === 'partly'); const s = play(3, 'steel'); ok(Chapters.reports(s)[4].effect.jobs.steel < -0.8, 'steel jobs go when the tariff does'); ok(s.flags.lifted.steel === 3); Chapters.lift(s, 'cars'); ok(s.flags.lifted.cars === undefined); });
test('chapters: start() is fresh after a finished chapter', () => { chap('lettingGo', (c, y) => { if (y === 2) Chapters.lift(c, 'electronics'); }); chap('oneCountry', (c, y) => { Chapters.setRates(c, 'electronics', .25, .25); if (y >= 3) Chapters.setExempt(c, true); }); const a = Chapters.start('lettingGo'), b = Chapters.start('oneCountry'), h = Chapters.start('hitBack'); ok(a.year === 0 && a.preReports.length === 2 && Object.keys(a.flags.lifted).length === 0 && a.policy.electronics.base === .25 && a.flags.exemptParts === true); ok(!b.flags.exemptParts && b.policy.electronics.rate === 0 && b.sim.econ.prod.electronics.learn === 0); ok(h.policy.steel.extra === .25 && !h.flags.deal); });
test('chapters: lessons', () => { const cg = chap('lettingGo', (c, y) => { if (y === 3) Chapters.lift(c, 'steel'); }); const R = Chapters.reports(cg); ok(Chapters.lessonFor(cg, R[4], R[3]) === 'removal'); const z = chap('savingMill', () => {}); ok(Chapters.lessonFor(z, z.sim.history[1], z.sim.history[0]) === 'calm'); });
test('chapters: forecast matches the next year when nothing else changes', () => { const cg = Chapters.start('savingMill'); Chapters.setRates(cg, 'steel', .25, 0); const f = Chapters.forecast(cg), before = JSON.stringify(cg.sim); const r = Chapters.nextYear(cg); near(f.effect.jobs.steel, r.effect.jobs.steel, 1e-9); ok(before !== JSON.stringify(cg.sim)); });
test('promises: untried when nothing to judge', () => { const L = Promises.ledger(playGame(FREE)); ok(L.length === 6 && L.every(p => p.stamp === 'untried'), L.map(p => p.stamp).join()); ok(allFinite(L.map(p => p.numbers))); });
test('promises: ledger for fortress', () => { const s = Object.fromEntries(Promises.ledger(playGame(FORT)).map(p => [p.id, p.stamp])); ok(s.foreignPays === 'broken' && s.theyFold === 'broken' && s.jobsBack === 'broken' && s.factoriesHome === 'broken'); ok(['partly','kept'].includes(s.treasuryBillions)); });
test('promises: steel plan gets the factories promise and loses the jobs one', () => { const s = Object.fromEntries(Promises.ledger(playGame(STEEL)).map(p => [p.id, p.stamp])); ok(s.factoriesHome === 'kept', s.factoriesHome); ok(s.jobsBack === 'broken', s.jobsBack); ok(s.standAlone === 'untried'); });
```

These expected values come from `calibration/proto-run-output.txt` and `proto-votes-output.txt`:
- steel 25%: steel +2,030, cars −2,520, shop −1,970/−1,160/−680, net −1,760, price per job $688k/$564k/$493k
- electronics, Eastmark only: other countries pick up about 67%, home jobs +150 by year 4
- electronics with base, extra and exempt: +2,160 jobs
- Letting Go: on time gives +470 jobs and a home price 2.8% below the no-tariff price; early or late gives about 0; never lifting gives "partly"

- [ ] **Step 2: Reshape `chapters.js`** per the tables.
- [ ] **Step 3: Update `promises.js`** per the table.
- [ ] **Step 4: Run and see everything pass.** Run `node games/customs-house/dev/check.js`. Expected: `ok 73 tests` (69 after Task 1, minus 8 replaced, plus 12). Content tests that name `takingAway` belong to Task 3, so if Task 3 has not landed, report those failures as expected.
- [ ] **Step 5: Commit** (orchestrator). Message: "Customs House: five reshaped chapters, six promises".

---

### Task 3: Stage 1 text (`content.js`)

**Files:** modify `content.js`; create `dev/content3-check.js`, a standalone runner like the earlier `content2-check.js`.

Follow the writing rules in `docs/superpowers/plans/2026-11-29-customs-house/PLAN.md`, Task 3. The facts must match the research file.

**Produces** (additions and edits to `CONTENT`):
- **`chapters`:**
  - Remove `takingAway`.
  - Add `lettingGo: {title:'Letting Go', short, coach, takeaway, takeawayDetail}`, with placeholders `{elecJobs} {homePricePct} {steelJobs}`.
  - Every chapter gains `byYear: {1:'...', 2:'...', ...}`: one short line saying what is new this year and what to try. Each chapter has one line per year.
  - **Rewrite** the `whoPays`, `savingMill` and `oneCountry` `short`, `coach` and `takeawayDetail` text for the new flows:
    - `whoPays` uses `{foreignCents}`.
    - `savingMill` uses `{steelJobs} {carJobs} {shopJobs} {costPerJob}`.
    - `oneCountry` uses `{otherPct} {homeJobs} {costPerJob}`.
  - Takeaways:
    - whoPays, savingMill, hitBack: as today.
    - oneCountry: "Trade moves to other countries. Bringing it home takes a tariff on everyone, and it costs."
    - lettingGo: "A young industry can outgrow its tariff. A grown one just loses the jobs."
- **`promises`:**
  - Add `standAlone: {promise:'Our factories will stand on their own, stronger than ever.' plus bluster, economists, happened:{kept, partly, broken, untried}, howChecked}`.
  - Rewrite the `jobsBack` and `factoriesHome` `happened` and `howChecked` lines for the new measures. Promise lines: jobsBack "Count every job. Tollandia will have more."; factoriesHome "The factories will come home."
  - Keep `treasuryBillions`.
  - Every `howChecked` says plainly when the model fixes the outcome.
- **`events`:**
  - Add `treasury.main` `{title, body, choices:{rebate, keep}, teach}`.
  - Add `ready.main` `{title, body, teach}`: the Strategist says electronics is ready to stand alone, while both factory owners ask to keep their tariffs.
  - Remove nothing else.
- **`president.events`:** add lines for `treasury` and `ready`.
- **`pictures`:**
  - `tag: {title, wasNow:'Was {was}. Now {now}.', treasury:'To the treasury', factories:'To Tollandia factories', lost:'Lost: nobody gets it', foreign:'Eastmark paid this', none:'No tariff on this.'}`
  - `figures: {title, unit:'Each figure is {n} jobs.', crowd:'Each crowd is {n} jobs.', gained:'Jobs gained', lost:'Jobs lost', none:'No jobs gained or lost.', perJob:'Each new job costs families {n} a year.', rows:{steel, cars, electronics, clothing, farm, shop}}`
  - `crates: {title:'Of every 20 bought', east:'From Eastmark', other:'From other countries', home:'Made in Tollandia', fewer:'{n} fewer bought'}`
  - `sentence: {none:'No noticeable change.', cost:'A family pays {n} more a year for {product}.', jobsUp:'About {n} more people work in {product}.', jobsDown:'About {n} fewer people work in {product}.', moved:'Eastmark sells less; other countries sell most of the difference.', forecast:"The advisers' forecast, if nothing else changes."}`
  - `items: {steel:'a ton of steel', cars:'a family car', electronics:'a radio', clothing:'a shirt'}`
- **`people`:**
  - `diner: {name:'The Diner Owner', role:'Runs the diner on Main Street', image:'assets/house-diner.jpg', blurb, customers:'Customers spend {n} less per family', back:'Customers are back', jobs:'Shop and service jobs {n}', statuses:{'Steady','Quieter','Slow','Empty tables'}}`
  - `envelope: {title:"A family's year", tariff:'Tariffs', rebate:'Rebate check', rest:'Everything else', net:'{n} a year after the rebate', scale:'Small for the whole country ({pct}). Big for some families.'}`
  - `economy`:
    - `{title:'The whole economy', counted:'Counted directly: {pct}', assumed:'Assumed slowdown: {pct}', total:'Together: {pct}', how:'How is this counted?', note}`
    - **`note` is two or three plain sentences** that say:
      - The first number adds up what the model counts: what foreign sellers paid, minus what was lost, minus lost farm sales. Without retaliation it can come out about even.
      - The second number is the game's own assumption. Studies of past tariffs find economies end up slightly smaller (Yale Budget Lab; Furceri and others), but no study gives this exact number.
      - One study of the 2025 tariffs puts the total anywhere from −0.13% to +0.10%, so the direction itself is uncertain for small tariffs.
      - **It must say plainly that in this game the minus sign comes from the assumption.** Counted directly, most plans come out about even or slightly ahead (calibration: a broad 12.5% tariff counts +0.10% directly and −0.18% with the assumption; even Fortress with retaliation counts +0.02% directly).
    - It must contain the word "assumption".
- **`controls`:** `{allCountries:'On all countries', extraEast:'Extra on Eastmark', pays:'Eastmark pays {e} · Others pay {o}', copyAll:'Copy to all products', exempt:'Exempt parts and materials', exemptNote:"Tollandia factories' imported parts are not taxed.", treasury:'Tariff money', rebate:'Rebate to families', keep:'Keep', lift:'Lift the {product} tariff', lifted:'Lifted in year {n}', lockedYear:'Set for this year'}`
- **`report.barLabels.homeMakers`** becomes "Tollandia factories (higher prices)", and `barLabels.wasted` becomes "Lost: nobody gets it". Search the whole file for "home maker", "home makers" and "wasted" in player text and fix each one.
- **`young`:** `{young:'Young', grown:'Grown up', lazy:'Grown lazy', note:'Young industries can learn under protection (Juhász 2018). It is rare in mature ones.'}`
- **`sources`:** add entries for the new research, with the URLs given in the spec's "Research grounding":
  - Yale Budget Lab, "State of U.S. Tariffs", April 2026
  - the Kansas City Fed bulletin, Dec 2025
  - Richmond Fed WP 26-08
  - Chicago Fed, Aug 2026
  - Boston Fed, 2026
  - Irwin, NBER w5509
  
  Add glossary entries for `squeeze` ("money families can no longer spend elsewhere") and `youngIndustry`.

**Also in this task (a docs file, not game code):** append a section "## Whole-economy effects (added 2026-12-02)" to `docs/research/2026-11-29-tariff-economics.md`, holding the spec's "Research grounding" list word for word. Mark the Furceri et al. item "from search summaries; verify before quoting numbers". Then add a short table of the new PARAMS and the source each one leans on.

- [ ] **Step 1: Write the failing tests in `dev/content3-check.js`**

```js
const C = require('../content.js');
test('content3: chapters match the new list', () => { ok(!C.chapters.takingAway); ['whoPays','savingMill','oneCountry','hitBack','lettingGo'].forEach(id => { const c = C.chapters[id]; ok(c && c.title && c.short && c.coach && c.takeaway && c.takeawayDetail && c.byYear && c.byYear[1], id); }); ok(C.chapters.oneCountry.byYear[3] && C.chapters.lettingGo.byYear[5] && C.chapters.whoPays.byYear[3]); ok(C.chapters.savingMill.takeawayDetail.includes('{shopJobs}') && C.chapters.lettingGo.takeawayDetail.includes('{elecJobs}')); });
test('content3: six promises', () => { ['foreignPays','jobsBack','factoriesHome','theyFold','standAlone','treasuryBillions'].forEach(id => { const p = C.promises[id]; ok(p && p.promise && p.economists && p.howChecked, id); ['kept','partly','broken','untried'].forEach(s => ok(p.happened[s], id + '.' + s)); }); });
test('content3: new events, pictures, people, controls', () => { ok(C.events.treasury.main.choices.rebate && C.events.treasury.main.choices.keep && C.events.ready.main.body && C.president.events.treasury && C.president.events.ready); ['tag','figures','crates','sentence','items'].forEach(k => ok(C.pictures[k], k)); ok(C.pictures.tag.foreign && C.pictures.figures.perJob.includes('{n}') && C.pictures.sentence.none); ok(C.people.diner.image === 'assets/house-diner.jpg' && Object.keys(C.people.diner.statuses).length === 4 && C.people.envelope.scale.includes('{pct}')); ok(/assumption/i.test(C.people.economy.note) && C.people.economy.counted.includes('{pct}') && C.people.economy.assumed.includes('{pct}')); ['allCountries','extraEast','pays','copyAll','exempt','rebate','keep','lift'].forEach(k => ok(C.controls[k], k)); ok(C.young.note); });
test('content3: renamed terms', () => { const src = require('fs').readFileSync(__dirname + '/../content.js', 'utf8'); ok(!/home makers?/i.test(src), 'home maker'); ok(!/\bwasted\b/i.test(src.replace(/wasted:/g, '')), 'wasted in player text'); ok(!/trump/i.test(src)); ok(!/\bclick/i.test(src)); });
```

(The `wasted:` key name in `report.barLabels` and the glossary may stay. Only the player-facing wording changes.)

- [ ] **Step 2: Run and see it fail.** Run `node games/customs-house/dev/content3-check.js`.
- [ ] **Step 3: Write the content.**
- [ ] **Step 4: Run and see it pass.** Expected: `ok 4 tests`. Also run `node games/customs-house/dev/check.js`. The older content tests that name `takingAway` (`content2: chapters`) must be updated in `check.js` by the **orchestrator** when it merges. Tell the orchestrator exactly which assertions to change.
- [ ] **Step 5: Commit** (orchestrator, after merging the tests into `check.js`). Message: "Customs House: Stage 1 text".

---

### Task 4: Pictures (`pictures.js`)

**Files:** create `games/customs-house/pictures.js` and `dev/pic-check.js`, a standalone runner.

**Interfaces:**
- **Consumes:** `PARAMS` and YearReport (Task 1). It does not consume `CONTENT`; callers pass labels in.
- **Produces `Pic`** (pure; SVG is returned as strings so it can be tested in Node):
  - **`Pic.crates(report, key) -> {east, other, home, total, was:{east, other, home, total}}`.**
    - Each is a whole number of crates. Quantity × `CRATES`, where the no-tariff total is 20.
    - `total = round((qE+qO+qD)·20)`. Share the total out by flooring each part, then giving the leftover crates to the largest remainders, breaking ties in the order east, other, home.
    - `was` is the same calculation on `report.noTariff`.
  - **`Pic.figures(report, keys) -> {unit, crowd:bool, rows:[{key, jobs, count, sign}]}`.**
    - `keys` is a list drawn from `steel, cars, electronics, clothing, farm, shop`. `jobs` is `effect.jobs[k]·1000`, or `economy.shopJobs·1000` for `shop`.
    - Rows with `|jobs| < FIGURE_UNIT/2` are dropped.
    - `unit` is `FIGURE_UNIT`, unless any row would need more than `FIGURE_MAX` figures. Then `unit = CROWD_UNIT` and `crowd = true` for the whole picture.
    - `count = max(1, round(|jobs|/unit))`.
  - **`Pic.tag(report, key) -> {was, now, extra, parts:{treasury, factories, lost}, foreign}`.**
    - `was = ITEMS[key].price`, `now = was·Pc`, `extra = now − was`.
    - The three `parts` share `extra` in proportion to `PASS_THROUGH·revenue_k`, `max(0, domExtra_k − noTariff domExtra_k)` and `wasted_k`. If all three are 0, every part is 0.
    - `foreign = parts.treasury·(1−PASS_THROUGH)/PASS_THROUGH`. This is the torn corner, on top of `now`.
  - **`Pic.sentence(report, key) -> {none:bool, cost, jobs, moved:bool}`.**
    - `cost = effect.prodCost[key]` rounded to the nearest 10.
    - `jobs = effect.jobs[key]·1000` rounded to the nearest 10.
    - `moved` is true when the policy has `extra > 0` and `crates.other > crates.was.other`.
    - `none` is true when `|cost| < 5 && |jobs| < 50`.
  - **`Pic.envelope(report, hk) -> {income, tariff, rebate, net, pct}`** for a household key. `tariff = households[hk].tariffPart`, `rebate = economy.returned`, `net = tariff − rebate`, and `pct = net/income·100`.
  - **`Pic.svgCrates(data, labels)`, `Pic.svgFigures(data, labels)`, `Pic.svgTag(data, labels, itemImage)` -> string.**
    - Each returns one `<svg viewBox=...>` with `role="img"` and an `aria-label` that states the numbers in words.
    - **Crates:** a 4×5 grid per stack, with three stacks side by side. Each origin has its own **pattern as well as a color** (for example, stripes for Eastmark, dots for other countries, solid for Tollandia), so the picture reads without color. Each crate carries `data-origin`.
    - **Figures:** a green row facing a red row for each key, one simple standing-figure glyph per count (a cluster glyph when `crowd`), with `data-key` and `data-sign`.
    - **Tag:** a luggage-tag shape with a string hole, the item image at the top, the was and now prices, three labelled bands sized by the parts, and a torn-off corner piece for `foreign`.
    - All sizes come from the viewBox. Nothing is ever wider than its container.

- [ ] **Step 1: Write the failing tests in `dev/pic-check.js`.** It needs the same `run`, `near` and `ok` helpers as `check.js`, plus the `BE` helper from Task 1. Define them locally.

```js
test('pic: no tariffs shows the baseline', () => { const y = run(1, () => BE({}))[0]; const c = Pic.crates(y, 'electronics'); ok(c.east === 13 && c.other === 5 && c.home === 2 && c.total === 20, JSON.stringify(c)); ok(Pic.figures(y, ['steel','cars','shop']).rows.length === 0); const t = Pic.tag(y, 'clothing'); near(t.now, 20, 1e-9); near(t.extra, 0, 1e-9); ok(t.parts.treasury === 0 && t.foreign === 0); ok(Pic.sentence(y, 'clothing').none === true); ok(!/NaN|undefined|-0\b/.test(Pic.svgCrates(c, {}) + Pic.svgTag(t, {}, '') + Pic.svgFigures(Pic.figures(y, ['steel']), {}))); });
test('pic: Eastmark-only tariff slides crates to other countries', () => { const y = run(4, () => BE({electronics:[0,.25]}))[3]; const c = Pic.crates(y, 'electronics'); ok(c.east <= c.was.east - 2 && c.other >= c.was.other + 2 && c.home === c.was.home, JSON.stringify(c)); ok(c.east + c.other + c.home === c.total && c.total <= 20); ok(Pic.sentence(y, 'electronics').moved === true); const svg = Pic.svgCrates(c, {}); ok((svg.match(/data-origin="east"/g) || []).length === c.east); });
test('pic: steel figures face car and shop figures at a fixed scale', () => { const y = run(3, () => BE({steel:[.25,0]}))[2]; const f = Pic.figures(y, ['steel','cars','shop']); ok(f.unit === 250 && !f.crowd); const by = Object.fromEntries(f.rows.map(r => [r.key, r])); ok(by.steel.sign === 1 && by.steel.count >= 10 && by.steel.count <= 12, by.steel.count); ok(by.cars.sign === -1 && by.cars.count >= 12 && by.cars.count <= 14, by.cars.count); ok(by.shop.sign === -1 && by.shop.count >= 2 && by.shop.count <= 4); const big = Pic.figures(run(1, () => BE({clothing:[.25,0]}))[0], ['shop']); ok(big.crowd && big.unit === 2500 && big.rows[0].count >= 28 && big.rows[0].count <= 32, big.rows[0].count); });
test('pic: the price tag splits the extra and tears off the foreign corner', () => { const y = run(1, () => BE({clothing:[.25,0]}))[0]; const t = Pic.tag(y, 'clothing'); ok(t.now > 23.5 && t.now < 25.5, t.now); near(t.parts.treasury + t.parts.factories + t.parts.lost, t.extra, 1e-9); ok(t.parts.treasury / t.extra > 0.8); near(t.foreign, t.parts.treasury / 9, 1e-9); ok(/role="img"/.test(Pic.svgTag(t, {}, 'assets/item-shirt.jpg'))); });
test('pic: envelope shows the rebate coming back', () => { const y = run(1, () => BE({clothing:[.25,0]}), () => ({rebate:true}))[0]; const e = Pic.envelope(y, 'shopper'); ok(e.tariff > 600 && e.rebate > 700 && e.net < 0 && e.income === 32000); });
test('pic: pure module', () => { ok(!/Math\.random|Date|document|window/.test(require('fs').readFileSync(__dirname + '/../pictures.js', 'utf8'))); });
```

- [ ] **Step 2: Run and see it fail.** Run `node games/customs-house/dev/pic-check.js`.
- [ ] **Step 3: Write `pictures.js`.**
- [ ] **Step 4: Run and see it pass.** Expected: `ok 6 tests`.
- [ ] **Step 5: Commit** (orchestrator, after merging the tests into `check.js`). Message: "Customs House: picture data and SVG (crates, figures, price tag)".

---

### Task 5: The board, the start, the chapter screens (`index.html`, `style.css`, `ui.js`, `game.js`, walkthrough)

**Files:** modify `index.html`, `style.css`, `ui.js`, `game.js` and `dev/walkthrough.js`. You may create `board-ui.js`, loaded after `game.js`, if `game.js` would pass about 900 lines; add it to the script order if you do. Do not change any pure module. If you find a bug in one, report it.

**Art** (already in `games/customs-house/assets/`, generated by the orchestrator before this task): `house-diner.jpg` and `item-shirt|radio|car|steel.jpg`. Stage 2 uses the rest. Images sit in fixed `aspect-ratio` boxes with `alt` text, as today.

**Interfaces:**
- **Consumes:** everything from Tasks 1–4.
- **Produces:** `window.CH` gains `CH.forecast()` (the current forecast report), `CH.picture` (the current picture kind) and `CH.tab` (the selected product).

**What to build:**

1. **Start flow.** On Play, if no chapter is marked done in progress, go straight to the chapter 1 board, with no chapter list and no modal. Tollbridge's promise for the chapter is in his speech bubble on the board. Otherwise show the chapter list. The promise modal is removed for all chapters; the bubble replaces it. The chapter's `byYear` line shows as a coach strip above the picture and changes each year.
2. **The board has three zones, in this order:** header (year, treasury, Tollbridge bubble), **picture** (with the live sentence under it), **people**. On screens under 700px wide the **dials live in a bottom sheet**:
   - It is fixed to the bottom and at most 35% of the viewport height.
   - Its header is the product tabs.
   - Its body is the selected product's sliders, plus the country-wide controls when unlocked.
   - Next Year sits in the sheet's top-right corner.
   - The page has bottom padding so nothing hides behind the sheet.
   
   On wide screens the dials are a left column, with the picture and people to the right.
3. **Dials.**
   - Tabs, as `role="tablist"`, for the products the chapter or year allows. Your Plan has all four.
   - Per product: two `input type="range"` sliders (0–100, step 5, thumb at least 44px), **On all countries** and **Extra on Eastmark**, each shown only when allowed. Under them is a line from `controls.pays`.
   - A **Copy to all products** button beside the first slider (Your Plan only).
   - **Exempt parts and materials**: one switch, shown when allowed.
   - **Tariff money: Rebate to families / Keep** (Your Plan: always; chapter 1: set by its telegram).
   - `lettingGo` shows **Lift** buttons instead of sliders. They are one-way, and a lifted product shows `controls.lifted`.
   - Locked years show the controls disabled, with the existing locked notes.
4. **The live forecast.** On every slider `input` event, switch change or tab change: write the setting into the game (`Flow.setRates`, `Chapters.setRates` and so on), compute `Flow.forecast` or `Chapters.forecast`, and redraw the picture and sentence from that report. Label it with `pictures.sentence.forecast`. After Next Year, the picture shows the real report until the player next touches a dial.
5. **The picture zone.** It draws one picture for the selected product:
   - In chapters, the kind comes from `def.picture(year)`.
   - In Your Plan, a three-way toggle (Price tag, Jobs, Crates) lets the player choose, defaulting to Price tag.
   - It uses `Pic.svg*`, with labels from `CONTENT.pictures`.
   - **Figures:** rows for the chapter's keys. `savingMill` shows steel, cars, shop. `oneCountry` shows electronics, shop. `lettingGo` shows steel, electronics. Your Plan shows the selected product plus shop and farm. Under them is the `perJob` line when `pricePerJob` for the product is not null.
   - **Grain** (`hitBack`): keep today's grain card as the picture.
   - **Sentence:** built from `Pic.sentence` and the `sentence.*` templates. Use `none` when it says so.
   - **Animation:** when crate or figure counts change, animate the change with a CSS transition on position or opacity, for 300ms at most. Use no animation under `prefers-reduced-motion`.
   - **Electronics' young, grown and lazy state:** a text chip from `CONTENT.young` on the electronics tab and in `lettingGo`. Stage 2 adds the art.
6. **The people zone.**
   - The existing household cards, with the tariff cost as the main line, as today.
   - **The Diner Owner card** (from `report.economy` and `CONTENT.people.diner`): portrait, status stamp from `dinerStatus`, `customers` with `squeeze` (or `back` when `shopJobs > 0`), and `jobs` with `shopJobs`.
   - **The budget envelope** (`Pic.envelope` for the shopper): one horizontal bar with three labelled pieces (tariffs, rebate check, everything else), the `net` line, and the `scale` line with `economy.gdpPct`.
   - **The whole-economy line is never shown as one bare number.** Wherever `gdpPct` appears (under the envelope and in the report's "Rest of the economy" section), show three lines from `CONTENT.people.economy`: `counted` with `directPct`, `assumed` with `assumedPct`, and `total` with `gdpPct`. Add a "How is this counted?" toggle that shows `note`. `directPct` may be positive, and when it is, show it with a plus sign.
   - In chapters, show only `def.households` plus whatever `def.reveal(year)` adds. In Your Plan, show all.
7. **Reports and takeaways.**
   - The annual report modal stays as it is, with the two renames.
   - It gains a short "Rest of the economy" section: `pulled`, `returned`, `shopJobs`, `gdpPct`, and the four `parts` in plain words.
   - Chapter takeaways use the new `takeawayDetail` placeholders.
   - The verdict's ledger shows 6 rows.
   - Every "cost per job" on screen uses `pricePerJob` or the promise's `costPerJob`. The "By the numbers" steel cost-per-job row switches to the last non-null `pricePerJob.steel`, so the two figures can no longer disagree.
8. **Chapter list:** five chapters plus Your Plan, with DONE marks, as today.
9. **Accessibility:**
   - Sliders work from the keyboard (native range inputs with visible labels and `aria-valuetext` such as "25 percent").
   - The live sentence is in an `aria-live="polite"` region that updates on slider `change` (release), not on every `input`, so screen readers are not flooded.
   - Every picture SVG keeps its `aria-label`.
   - Tabs follow the `tablist` / `tab` / `tabpanel` pattern.

- [ ] **Step 1: Rewrite `dev/walkthrough.js`** (it will fail until the screens exist). Keep the existing helpers: bad-text scan, scroll-width check, 44px check, double-tap check, missing-image check, and `clickUntil`. Steps:
  1. With storage stubbed to throw: press Play and assert that the **chapter 1 board** is showing (not the list) and Tollbridge's bubble has text. `api.shot('01-ch1-board')`.
  2. Set the clothing slider to 10, then 50, then 25 through the real `input` element (set `value`, then dispatch `input`). Assert the sentence mentions the cost for 25%: it must equal the text built from `CH.forecast()`. Assert the tag SVG is present and `CH.picture === 'tag'`. `api.shot('02-tag')`.
  3. Double-tap Next Year and assert the year rose by exactly 1. In year 2, assert the Diner Owner card and the envelope are present. In year 3, choose Rebate at the telegram; after the year, assert the envelope shows a rebate piece. Finish, then `api.shot('03-takeaway-ch1')`. Assert the chapter list now shows, with chapter 1 done.
  4. Chapter 2: steel to 25. Assert there are green and red figures (`data-sign`) and that the per-job line shows. `api.shot('04-figures')`.
  5. Chapter 3:
     - Year 1: assert only the Extra slider exists; set it to 25; assert crates with `data-origin`. `api.shot('05-crates')`.
     - Year 2: assert the base slider exists.
     - Year 3: assert the exempt switch exists; turn it on.
     - Finish, and assert the stamp text is "Kept" only if base was also raised. Play it with base 25 so the stamp is Kept.
  6. Chapter 4: play with `deal`. Chapter 5: assert the Lift buttons; lift electronics in year 3; assert "Kept" on the takeaway. `api.shot('06-letting-go')`.
  7. Your Plan:
     - Assert four tabs, both sliders, Copy to all, the exempt switch and the treasury toggle.
     - Set steel base to 25, switch the picture to Jobs and then Crates, and play all 8 years with the first choice at each telegram.
     - `api.shot('07-plan-board')` and `api.shot('08-verdict')`. Assert the ledger has 6 rows.
     - At 390px wide, assert the bottom sheet's height is at most 36% of `innerHeight`, and that the picture's top is visible (`getBoundingClientRect().top < innerHeight − sheetHeight`) while a slider is focused.
  8. Play again, open chapter 3 again, and assert a fresh state (no exempt, sliders at 0).
  
  Run the bad-text and scroll checks on every screen.
- [ ] **Step 2: Run it and see it fail.**
- [ ] **Step 3: Build the board and screens.**
- [ ] **Step 4: Run every check.**
  - `node games/customs-house/dev/check.js` prints `ok` with every test passing.
  - `node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js` passes.
  - `MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js` passes **three runs in a row**.
  - `node tools/pages-check.js games/customs-house` prints `pages ok`.
  - `node tools/cdp-smoke.js games/customs-house/index.html` prints `smoke ok`.
  
  Open the phone screenshots yourself (at most 2 rounds of visual fixes) and report honestly what still looks weak.
- [ ] **Step 5: Commit** (orchestrator, after viewing the screenshots). Message: "Customs House: sliders, pictures, live forecast, Diner Owner, straight-into-play".

---

## Final check (orchestrator)

- Run all five commands from Task 5 Step 4. Look at the phone screenshots `01`, `02`, `04`, `05`, `07` and `08`, and the desktop `07`.
- Run `grep -rl "Trump" games/customs-house --exclude-dir=art-src --exclude-dir=assets`. It prints nothing.
- Run one Sonnet review of the stage's diff against the spec. It covers:
  - the Review Focus list
  - whether every number and picture on screen matches the report it claims to show (units, sign, forecast or actual)
  - whether any text overstates the research
  
  At most one fix round, made by that agent.
- Push the branch, open a PR into main (or update it if it exists), and give Josh a short summary with screenshots, what looks weak, and the actual cost.
