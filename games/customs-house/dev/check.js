// Customs House tests. Run: node games/customs-house/dev/check.js
// Prints "ok <n> tests" and exits 0, or "FAIL <name>: <message>" per failure and exits 1.
// Later tasks append their test sections above the "test('ui: stamp kinds', () => { var U = require('../ui.js'); ok(typeof U.stamp === 'function'); ok(typeof U.mark === 'function'); });

// ---- run ----" marker.
var PARAMS = require('../params.js');
var Sim = require('../sim.js');
var Flow = require('../flow.js');
var Verdict = require('../verdict.js');
var Rules = require('../rules.js');
var Chapters = require('../chapters.js');
var Promises = require('../promises.js');
var Pic = require('../pictures.js');

var tests = [];
function test(name, fn) { tests.push({ name: name, fn: fn }); }
function ok(cond, msg) { if (!cond) throw new Error(msg === undefined ? 'assertion failed' : String(msg)); }
function near(a, b, tol) { if (!(Math.abs(a - b) <= tol)) throw new Error('expected ' + a + ' to be within ' + tol + ' of ' + b); }

// run(years, policyFn, optsFn) -> YearReport[]; y starts at 1
function run(years, policyFn, optsFn) {
  var s = Sim.create(), out = [];
  for (var y = 1; y <= years; y++) out.push(Sim.step(s, policyFn(y), optsFn ? optsFn(y) : {}));
  return out;
}
// pol({steel:[0.25,'all']}) -> full Policy; missing products are zero
function pol(o) {
  var p = Sim.zeroPolicy();
  Object.keys(o).forEach(function (k) { p[k] = { rate: o[k][0], target: o[k][1] }; });
  return p;
}
// true unless some nested number is non-finite
function allFinite(obj) {
  if (typeof obj === 'number') return isFinite(obj);
  if (obj && typeof obj === 'object') return Object.keys(obj).every(function (k) { return allFinite(obj[k]); });
  return true;
}

// ---- sim tests ----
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

// ---- flow and verdict tests ----
// playGame(script): script = { dials(y, game) -> Policy|null, choices: {surge, eastmark, farmaid, election}, stopAfter }
function playGame(script) {
  const g = Flow.newGame(), last = script.stopAfter || 8;
  for (let y = 1; y <= last; y++) {
    const ev = Flow.currentEvent(g), c = script.choices[ev.id];
    if (c && ev.choices.includes(c)) Flow.choose(g, c);
    const p = script.dials(y, g);
    if (p) Object.keys(p).forEach(k => Flow.setDial(g, k, p[k].rate, p[k].target));
    Flow.nextYear(g);
  }
  return g;
}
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
test('flow: supply chains that moved stay moved', () => { const g = playGame({...DEAL, dials: y => y <= 4 ? pol({electronics:[.25,'east']}) : pol({}), choices:{...DEAL.choices, eastmark:'hold'}}); ok(g.flags.moved.includes('electronics')); ok(g.sim.econ.prod.electronics.eastBase < 0.7); });
test('flow: a full game is 8 years', () => { const g = playGame(FREE); ok(Flow.isOver(g) && g.sim.history.length === 8); });
test('flow: newGame after a finished game is fresh', () => { playGame(DEAL); const g = Flow.newGame(); ok(g.year === 0 && !g.flags.deal && g.flags.moved.length === 0 && g.sim.econ.prod.electronics.eastBase === 0.7); });
test('flow: extremes', () => { const f = Flow.runExtreme('free'), x = Flow.runExtreme('fortress'); ok(f.length === 4 && x.length === 4); ok(x.every(y => y.actual.retal)); ok(f.every(y => y.effect.cost === 0)); });
test('flow: lessons', () => { const g = playGame({...STEEL, stopAfter: 5}); ok(Flow.lessonFor(g.sim.history[4], g.sim.history[3], g) === 'refunds'); const h = playGame({...FREE, stopAfter: 1}); ok(Flow.lessonFor(h.sim.history[0], null, h) === 'calm'); });
test('verdict: free trade', () => { const v = Verdict.judge(playGame(FREE)); ok(v.consensus.grade === 'A'); ok(v.panel.strategist.grade === 'D'); ok(v.panel.realist.grade === 'A'); ok(v.panel.labor.reasonKey === 'steelTown'); });
test('verdict: fortress', () => { const v = Verdict.judge(playGame(FORT)); ok(v.consensus.grade === 'F'); ok(v.panel.freeTrader.grade === 'F'); ok(v.presidentMood === 'proud'); });
test('verdict: steel protection is a real tradeoff', () => { const s = Verdict.judge(playGame(STEEL)), f = Verdict.judge(playGame(FREE)); ok(s.consensus.grade === 'B', s.consensus.score); ok(s.panel.labor.score > f.panel.labor.score); ok(['A','B'].includes(s.panel.strategist.grade)); });
test('verdict: leverage that worked', () => { ok(Verdict.judge(playGame(DEAL)).panel.strategist.grade === 'A'); });
test('verdict: flip-flopping', () => { ok(['D','F'].includes(Verdict.judge(playGame(FLIP)).panel.realist.grade)); });

// ---- content (Task 3) ----
const C = require('../content.js');
test('content: every event variant has text and choice labels', () => { const need = {'pitch.main':[], 'surge.main':['protect','decline'], 'eastmark.standoff':['hold','deal'], 'eastmark.warning':[], 'eastmark.calm':[], 'farmaid.hit':['pay','refuse'], 'farmaid.harvest':[], 'court.struck':[], 'court.nothing':[], 'newlaw.moved':[], 'newlaw.none':[], 'election.main':['keep','drop'], 'final.main':[]}; for (const k in need) { const [id, v] = k.split('.'); const e = C.events[id][v]; ok(e && e.title && e.body && e.teach, k); need[k].forEach(c => ok(e.choices[c], k + ' ' + c)); } });
test('content: every economist reason key has good and bad lines', () => { const keys = {freeTrader:['cost','retal','protection','clean'], strategist:['steelSecure','deal','tooCostly','retal','noIndustry'], labor:['layoffs','steelTown','farm','squeeze','clean'], hawk:['revenue','squeeze','refunds','clean'], realist:['retal','flipflop','messyUnwind','clean']}; for (const a in keys) keys[a].forEach(k => ok(C.economists[a].lines[k].good && C.economists[a].lines[k].bad, a + '.' + k)); });
test('content: lessons, grades and sources', () => { ['passThrough','domesticFollow','downstream','diversion','retaliation','removal','refunds','surge','calm'].forEach(k => ok(C.lessons[k], k)); 'ABCDF'.split('').forEach(g => ok(C.consensus[g], g)); ok(C.sources.length >= 10 && C.sources.every(s => /^https?:\/\//.test(s.url))); });
test('content: every image path exists', () => { const fs = require('fs'), path = require('path'); const imgs = JSON.stringify(C).match(/assets\/[a-z-]+\.jpg/g); ok(imgs.length >= 17); imgs.forEach(p => ok(fs.existsSync(path.join(__dirname, '..', p)), p)); });
test('content: grades are labelled as judgment calls', () => { ok(/judg/i.test(C.gradeNote)); ['consensus','freeTrader','strategist','labor','hawk','realist'].forEach(k => ok(C.howGraded[k], k)); });
test('content: never names the real president', () => { ok(!/trump/i.test(require('fs').readFileSync(__dirname + '/../content.js', 'utf8'))); });

// ---- ui (Task 4) ----
const UI = require('../ui.js');
test('ui: money formatting', () => { ok(UI.money(1120.4) === '$1,120'); ok(UI.money(-80) === '-$80'); ok(UI.money(-0) === '$0'); ok(UI.money(NaN) === '\u2014'); ok(UI.billions(50.34) === '$50.3B'); ok(UI.jobs(61.3) === '61,300'); ok(UI.fill('a {x} b', {x: 2}) === 'a 2 b'); });

// ---- chapter and promise tests ----
// chap(id, fn): start a chapter, call fn(cg, y) at the start of each year (y from 1), step to the end, return the game.
function chap(id, fn) { const cg = Chapters.start(id); for (let y = 1; !Chapters.isOver(cg); y++) { fn(cg, y); Chapters.nextYear(cg); } return cg; }
const P25 = {steel:[.25,'all'],cars:[.25,'all'],electronics:[.25,'all'],clothing:[.25,'all']};
test('rules: flow still behaves after the move', () => { const g = playGame(STEEL); ok(g.sim.history.length === 8); ok(typeof Rules.applyChoice === 'function' && typeof Rules.stepOpts === 'function'); });
test('rules: retaliation needs eligibility and a 25% Eastmark average', () => { const p = pol(P25); ok(Rules.retaliates(p, true)); ok(!Rules.retaliates(p, false)); ok(!Rules.retaliates(pol({steel:[.25,'all']}), true)); });
test('flow: standoff is recorded', () => { const g = playGame({...FORT, stopAfter: 3}); ok(g.flags.standoff === true); ok(playGame({...FREE, stopAfter: 3}).flags.standoff === false); });
test('chapters: whoPays at 25% shows who pays', () => { const cg = chap('whoPays', (c) => Chapters.setDial(c, 'clothing', .25, 'east')); ok(cg.policy.clothing.target === 'all', 'target forced'); ok(Chapters.mustSee(cg)); const r = Chapters.result(cg); ok(r.shown && r.promise.stamp === 'broken'); near(r.promise.numbers.foreignCents, 10, 1e-6); });
test('chapters: hitBack retaliates in year 1 and the dials are locked', () => { const cg = Chapters.start('hitBack'); ok(Chapters.dialsLocked(cg)); Chapters.setDial(cg, 'steel', 0, 'east'); const y1 = Chapters.nextYear(cg); ok(y1.actual.retal); near(y1.actual.farmLoss, 109.2, 0.01); ok(Chapters.currentEvent(cg).variant === 'standoff'); });
test('chapters: hitBack deal is partly kept, hold is broken', () => { const play = c1 => chap('hitBack', (c, y) => { const e = Chapters.currentEvent(c); if (e && e.choices.length) Chapters.choose(c, e.id === 'eastmark' ? c1 : 'refuse'); }); const d = Chapters.result(play('deal')).promise, h = Chapters.result(play('hold')).promise; ok(d.stamp === 'partly' && h.stamp === 'broken'); ok(h.numbers.farmLossPct > 25 && h.numbers.farmLossPct < 35, h.numbers.farmLossPct); });
test('chapters: mustSee false at rate 0 and whatIf shows it', () => { Chapters.IDS.slice(0, 3).forEach(id => { const cg = chap(id, () => {}); ok(!Chapters.mustSee(cg), id); const r = Chapters.result(cg); ok(!r.shown && Chapters.mustSee(r.from), id + ' whatIf'); ok(r.promise.stamp !== 'untried', id); }); });
test('promises: deal ledger', () => { const s = Object.fromEntries(Promises.ledger(playGame(DEAL)).map(p => [p.id, p.stamp])); ok(s.theyFold === 'partly'); });
test('pure modules: no Date or Math.random', () => { ['rules.js','chapters.js','promises.js'].forEach(f => ok(!/Math\.random|Date/.test(require('fs').readFileSync(__dirname + '/../' + f, 'utf8')), f)); });

// ---- content (chapters plan, Task 2) ----
test('content2: chapters', () => { ['whoPays','savingMill','oneCountry','hitBack','lettingGo'].forEach(id => { const c = C.chapters[id]; ok(c && c.title && c.short && c.coach && c.takeaway && c.takeawayDetail, id); }); ok(C.chapters.yourPlan.recap.includes('{cost}') && /never set a tariff/.test(C.chapters.yourPlan.recap)); ok(C.chapters.whoPays.takeawayDetail.includes('{foreignCents}') && C.chapters.savingMill.takeawayDetail.includes('{carJobs}')); });
test('content2: promises', () => { ['foreignPays','jobsBack','factoriesHome','theyFold','treasuryBillions'].forEach(id => { const p = C.promises[id]; ok(p && p.promise && p.economists && p.howChecked, id); ['kept','partly','broken','untried'].forEach(s => ok(p.happened[s], id + '.' + s)); }); ok(/90/.test(C.promises.foreignPays.economists)); ['kept','partly','broken','untried'].forEach(s => ok(C.promises.stamps[s], s)); });
test('content2: clarity and sources note', () => { ['tariffCost','allPrices','toggleNote','chapterYear','nextChapter','backToChapters','whatIfLead','courtLocked'].forEach(k => ok(C.clarity[k], k)); ['bar','people','jobs','trade','grain','treasury','prices'].forEach(k => ok(C.clarity.sections[k], k)); ok(/2018/.test(C.promiseSourceNote)); });
test('content2: STOP ends clauses and newlaw frees the dials', () => { const bodies = []; for (const id in C.events) for (const v in C.events[id]) bodies.push(C.events[id][v].body); ok(bodies.every(b => !/(^|\n)\s*STOP\./.test(b) && !/^STOP/.test(b)), 'no line starts with STOP'); ok(/dial|tariff/i.test(C.events.newlaw.moved.body) && /again/i.test(C.events.newlaw.none.body + C.events.newlaw.moved.body)); });
test('content2: fixed outcomes are disclosed', () => { ok(/always|no plan|every plan/i.test(C.promises.foreignPays.howChecked)); ok(/best|at most|cannot/i.test(C.promises.theyFold.howChecked)); });
test('content2: still never names the real president', () => { ok(!/trump/i.test(require('fs').readFileSync(__dirname + '/../content.js', 'utf8'))); });

test('ui: stamp kinds', () => { var U = require('../ui.js'); ok(typeof U.stamp === 'function'); ok(typeof U.mark === 'function'); });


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

// ---- Stage 1 Task 3: text (merged from content3-check.js) ----
test('content3: chapters match the new list', () => { ok(!C.chapters.takingAway); ['whoPays','savingMill','oneCountry','hitBack','lettingGo'].forEach(id => { const c = C.chapters[id]; ok(c && c.title && c.short && c.coach && c.takeaway && c.takeawayDetail && c.byYear && c.byYear[1], id); }); ok(C.chapters.oneCountry.byYear[3] && C.chapters.lettingGo.byYear[5] && C.chapters.whoPays.byYear[3]); ok(C.chapters.savingMill.takeawayDetail.includes('{shopJobs}') && C.chapters.lettingGo.takeawayDetail.includes('{elecJobs}')); });
test('content3: six promises', () => { ['foreignPays','jobsBack','factoriesHome','theyFold','standAlone','treasuryBillions'].forEach(id => { const p = C.promises[id]; ok(p && p.promise && p.economists && p.howChecked, id); ['kept','partly','broken','untried'].forEach(s => ok(p.happened[s], id + '.' + s)); }); });
test('content3: new events, pictures, people, controls', () => { ok(C.events.treasury.main.choices.rebate && C.events.treasury.main.choices.keep && C.events.ready.main.body && C.president.events.treasury && C.president.events.ready); ['tag','figures','crates','sentence','items'].forEach(k => ok(C.pictures[k], k)); ok(C.pictures.tag.foreign && C.pictures.figures.perJob.includes('{n}') && C.pictures.sentence.none); ok(C.people.diner.image === 'assets/house-diner.jpg' && Object.keys(C.people.diner.statuses).length === 4 && C.people.envelope.scale.includes('{pct}')); ok(/assumption/i.test(C.people.economy.note) && C.people.economy.counted.includes('{pct}') && C.people.economy.assumed.includes('{pct}')); ['allCountries','extraEast','pays','copyAll','exempt','rebate','keep','lift'].forEach(k => ok(C.controls[k], k)); ok(C.young.note); });
test('content3: renamed terms', () => { const src = require('fs').readFileSync(__dirname + '/../content.js', 'utf8'); ok(!/home makers?/i.test(src), 'home maker'); ok(!/\bwasted\b/i.test(src.replace(/wasted:/g, '')), 'wasted in player text'); ok(!/trump/i.test(src)); ok(!/\bclick/i.test(src)); });

// ---- Stage 1 Task 4: pictures (merged from pic-check.js) ----
test('pic: no tariffs shows the baseline', () => { const y = run(1, () => BE({}))[0]; const c = Pic.crates(y, 'electronics'); ok(c.east === 13 && c.other === 5 && c.home === 2 && c.total === 20, JSON.stringify(c)); ok(Pic.figures(y, ['steel','cars','shop']).rows.length === 0); const t = Pic.tag(y, 'clothing'); near(t.now, 20, 1e-9); near(t.extra, 0, 1e-9); ok(t.parts.treasury === 0 && t.foreign === 0); ok(Pic.sentence(y, 'clothing').none === true); ok(!/NaN|undefined|-0\b/.test(Pic.svgCrates(c, {}) + Pic.svgTag(t, {}, '') + Pic.svgFigures(Pic.figures(y, ['steel']), {}))); });
test('pic: Eastmark-only tariff slides crates to other countries', () => { const y = run(4, () => BE({electronics:[0,.25]}))[3]; const c = Pic.crates(y, 'electronics'); ok(c.east <= c.was.east - 2 && c.other >= c.was.other + 2 && c.home === c.was.home, JSON.stringify(c)); ok(c.east + c.other + c.home === c.total && c.total <= 20); ok(Pic.sentence(y, 'electronics').moved === true); const svg = Pic.svgCrates(c, {}); ok((svg.match(/data-origin="east"/g) || []).length === c.east); });
test('pic: steel figures face car and shop figures at a fixed scale', () => { const y = run(3, () => BE({steel:[.25,0]}))[2]; const f = Pic.figures(y, ['steel','cars','shop']); ok(f.unit === 250 && !f.crowd); const by = Object.fromEntries(f.rows.map(r => [r.key, r])); ok(by.steel.sign === 1 && by.steel.count >= 10 && by.steel.count <= 12, by.steel.count); ok(by.cars.sign === -1 && by.cars.count >= 12 && by.cars.count <= 14, by.cars.count); ok(by.shop.sign === -1 && by.shop.count >= 2 && by.shop.count <= 4); const big = Pic.figures(run(1, () => BE({clothing:[.25,0]}))[0], ['shop']); ok(big.crowd && big.unit === 2500 && big.rows[0].count >= 28 && big.rows[0].count <= 32, big.rows[0].count); });
test('pic: the price tag splits the extra and tears off the foreign corner', () => { const y = run(1, () => BE({clothing:[.25,0]}))[0]; const t = Pic.tag(y, 'clothing'); ok(t.now > 23.5 && t.now < 25.5, t.now); near(t.parts.treasury + t.parts.factories + t.parts.lost, t.extra, 1e-9); ok(t.parts.treasury / t.extra > 0.8); near(t.foreign, t.parts.treasury / 9, 1e-9); ok(/role="img"/.test(Pic.svgTag(t, {}, 'assets/item-shirt.jpg'))); });
test('pic: envelope shows the rebate coming back', () => { const y = run(1, () => BE({clothing:[.25,0]}), () => ({rebate:true}))[0]; const e = Pic.envelope(y, 'shopper'); ok(e.tariff > 600 && e.rebate > 700 && e.net < 0 && e.income === 32000); });
test('pic: pure module', () => { ok(!/Math\.random|Date|document|window/.test(require('fs').readFileSync(__dirname + '/../pictures.js', 'utf8'))); });

// ---- run ----
var failed = 0;
tests.forEach(function (t) {
  try { t.fn(); } catch (e) { failed++; console.log('FAIL ' + t.name + ': ' + e.message); }
});
if (failed) { console.log(failed + ' of ' + tests.length + ' tests failed'); process.exit(1); }
console.log('ok ' + tests.length + ' tests');
