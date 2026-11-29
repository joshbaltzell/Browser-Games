// Customs House tests. Run: node games/customs-house/dev/check.js
// Prints "ok <n> tests" and exits 0, or "FAIL <name>: <message>" per failure and exits 1.
// Later tasks append their test sections above the "// ---- run ----" marker.
var PARAMS = require('../params.js');
var Sim = require('../sim.js');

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

// ---- run ----
var failed = 0;
tests.forEach(function (t) {
  try { t.fn(); } catch (e) { failed++; console.log('FAIL ' + t.name + ': ' + e.message); }
});
if (failed) { console.log(failed + ' of ' + tests.length + ' tests failed'); process.exit(1); }
console.log('ok ' + tests.length + ' tests');
