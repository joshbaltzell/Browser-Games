// Customs House tests. Run: node games/customs-house/dev/check.js
// Prints "ok <n> tests" and exits 0, or "FAIL <name>: <message>" per failure and exits 1.
// Later tasks append their test sections above the "// ---- run ----" marker.
var PARAMS = require('../params.js');
var Sim = require('../sim.js');
var Flow = require('../flow.js');
var Verdict = require('../verdict.js');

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

// ---- run ----
var failed = 0;
tests.forEach(function (t) {
  try { t.fn(); } catch (e) { failed++; console.log('FAIL ' + t.name + ': ' + e.message); }
});
if (failed) { console.log(failed + ' of ' + tests.length + ' tests failed'); process.exit(1); }
console.log('ok ' + tests.length + ' tests');
