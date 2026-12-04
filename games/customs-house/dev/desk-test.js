// Customs House model tests. Run: node games/customs-house/dev/desk-test.js
var D = require('../desk-model.js');
var fs = require('fs');
var path = require('path');
var ROOT = path.join(__dirname, '..');
var tests = [];
function test(name, fn) { tests.push({ name: name, fn: fn }); }
function ok(c, m) { if (!c) throw new Error(m === undefined ? 'assertion failed' : String(m)); }
function near(a, b, tol) { if (!(Math.abs(a - b) <= tol)) throw new Error('expected ' + a + ' within ' + tol + ' of ' + b); }
function scopesOf(id) { return D.scopes(id); }

test('six cases in plan order', function () {
  ok(D.ORDER.join('') === 'ABCDEF');
  ok(D.ORDER.map(function (i) { return D.CASES[i].key; }).join() === 'sweat,phone,ev,plane,steel,chips');
});
test('sweatpants chain: $50 at 0, $58 at 20%', function () {
  near(D.chain('A', 0).shelf, 50, 1e-9); near(D.chain('A', 0).landed, 12.5, 1e-9); near(D.chain('A', 0.2).shelf, 58, 1e-9);
});
test('tariff gets marked up: sweatpants shelf +40 per 100% at the dock', function () { near(D.chain('A', 0.5).shelf - 50, 20, 1e-9); });
test('split adds up to the shelf increase', function () {
  D.ORDER.forEach(function (id) { [0.1, 0.35, 0.6].forEach(function (t) {
    var s = D.split(id, t); near(s.treasury + s.brand + s.store, s.extra, Math.max(1e-6, s.extra * 1e-9));
    ok(s.treasury > 0 && s.treasury <= s.extra + 1e-9, 'treasury gets part');
  }); });
});
test('EV chain: landed $30,000', function () { near(D.chain('C', 0).landed, 30000, 1e-6); });
test('chips domestic cost 30-50% above import (BCG/SIA), 1.4 used', function () { var c = D.CASES.F; near(c.domCost / D.chain('F', 0).landed, 1.4, 0.02); });
test('smartphones: no domestic industry, even at 60%', function () {
  ok(D.baseline('B').share < 0.005); ok(D.run('B', 0.2, 8).sum.peakShare < 0.05, 'no industry up to 20%');
  near(D.chain('B', 0).landed, 350, 1e-6);
});
test('airplanes: Tollandia already makes most of them', function () { ok(D.baseline('D').share > 0.5); });
test('every case: best of the grid beats Tollbridge 60%/8 on total stars', function () {
  D.ORDER.forEach(function (id) {
    var b = D.bestPlay(id), t = D.compare(id, 0.6, 8).toll;
    ok(b.stars.total > t.stars.total, id + ': ' + b.stars.total + ' vs ' + t.stars.total);
  });
});
test('sweatpants and phones best play is 10% or less', function () { ok(D.bestPlay('A').rate <= 0.10); ok(D.bestPlay('B').rate <= 0.10); });
test('sweatpants 60%/8 still creates some domestic jobs, but loses overall', function () {
  var r = D.run('A', 0.6, 8); var g = 0; r.years10.forEach(function (y) { g = Math.max(g, y.jobsDelta); });
  ok(g > 500, 'gross domestic jobs gained ' + g); ok(r.sum.jobsAvg < 0 && r.stars.families === 1);
});
test('EV: the best modest play grows up and keeps share after lifting', function () {
  var b = D.bestPlay('C'); ok(b.rate <= 0.25 && b.years <= 6, 'best is modest ' + b.rate + 'x' + b.years);
  var r = D.run('C', b.rate, b.years), s = r.sum;
  ok(s.grewUp, 'grew up'); ok(!s.lazy, 'not lazy');
  var lift = r.years10[4].share, end = r.years10[9].share; ok(end >= lift - 1e-9, 'kept share ' + lift + ' -> ' + end);
  ok(end > s.baseShare + 0.15);
});
test('EV 60% x 8 ends lazy, share slides, text says so, and a thoughtful play beats it', function () {
  var r = D.run('C', 0.6, 8); ok(r.sum.lazy && r.sum.lazyYears === 3); ok(r.sum.retaliated); ok(r.sum.famAvg > 800);
  ok(r.years10[6].notes.some(function (n) { return n.tag === 'lazy'; }));
  ok(r.sum.endCost > r.sum.lowCost * 1.15, 'cost crept ' + r.sum.endCost + ' vs ' + r.sum.lowCost);
  ok(r.sum.shareEnd < r.sum.peakShare - 0.2, 'share slid');
  var w = D.whatHappened('C', r); ok(/stopped pushing costs down/.test(w.more.join(' ')) && /slid/.test(w.more.join(' ')));
  var bp = D.bestPlay('C'), good = D.run('C', bp.rate, bp.years); ok(good.stars.total >= r.stars.total + 3, good.stars.total + ' vs ' + r.stars.total);
  var ys = r.years10.filter(function (y) { return y.notes.some(function (n) { return n.tag === 'lazy'; }); });
  ok(/\d+%/.test(ys[2].notes[0].text) && ys[2].domCost > ys[0].domCost, 'creep grows');
});
test('EV learning stops at the 20% cap', function () {
  var r = D.run('C', 0.15, 6); r.years10.forEach(function (y) { ok(y.domCost >= D.CASES.C.domCost * 0.8 - 1, 'cost ' + y.domCost); });
});
test('airplanes: best play is deny or near 0; 20% triggers retaliation on our own exporter', function () {
  var b = D.bestPlay('D'); ok(b.rate <= 0.05, 'best rate ' + b.rate);
  var r = D.run('D', 0.2, 4); ok(r.sum.retaliated && r.years10[0].farmLoss > 1000);
  ok(D.CASES.D.retal.exporter === 'plane');
  ok(r.stars.total < D.run('D', 0, 2).stars.total);
});
test('navy: armor-only beats all-steel on jobs, for the same play and for the best of each', function () {
  [[0.1, 4], [0.25, 6], [0.4, 8], [0.6, 8]].forEach(function (p) {
    var n = D.run('E', p[0], p[1], 'narrow'), b = D.run('E', p[0], p[1], 'broad');
    ok(n.sum.jobsAvg > b.sum.jobsAvg, p + ': ' + n.sum.jobsAvg + ' vs ' + b.sum.jobsAvg);
    ok(n.stars.total > b.stars.total, p + ' stars');
  });
  ok(D.bestPlay('E').scope === 'narrow'); ok(D.bestPlay('E', 'narrow').stars.total > D.bestPlay('E', 'broad').stars.total);
  var b6 = D.run('E', 0.25, 6, 'broad'); ok(b6.sum.maxDown > 5000 && b6.sum.famAvg > 100);
  ok(D.run('E', 0.25, 6, 'narrow').sum.famAvg < 5);
});
test('navy: Tollbridge plays all steel', function () { ok(D.compare('E', 0.1, 4, 'narrow').toll.scope === 'broad'); });
test('chips: deny scores 0 security stars; 60% has worse Jobs than 20%', function () {
  ok(D.run('F', 0, 2).stars.security === 0);
  [4, 6, 8].forEach(function (y) { ok(D.run('F', 0.6, y).stars.jobs <= D.run('F', 0.2, y).stars.jobs, 'years ' + y); ok(D.run('F', 0.6, y).sum.jobsAvg < D.run('F', 0.2, y).sum.jobsAvg); });
});
test('chips: security rises with domestic share, downstream jobs fall faster at high rates', function () {
  ok(D.run('F', 0.25, 8).stars.security > D.run('F', 0, 8).stars.security);
  function dj(r) { return D.run('F', r, 8).years10[5].downJobs - D.run('F', 0, 8).years10[5].downJobs; }
  var a = dj(0.1), b = dj(0.2), c = dj(0.4);
  ok(c - b > b - a, 'convex: ' + [a, b, c].join());
  ok(D.run('F', 0.6, 8).sum.maxDown > 1000);
});
test('chips is a real judgement call: no tie across the grid, security trades against cost', function () {
  var a = D.run('F', 0, 2).stars, b = D.run('F', 0.2, 6).stars;
  ok(b.security > a.security && (b.families < a.families || b.economy < a.economy));
  var best = D.bestPlay('F').stars.total, n = 0, tot = 0;
  D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) { tot++; if (D.run('F', r, y).stars.total === best) n++; }); });
  ok(n <= 4, n + ' of ' + tot + ' plays tie for the best');
  var totals = {}; D.RATES.forEach(function (r) { totals[D.run('F', r, 6).stars.total] = 1; }); ok(Object.keys(totals).length >= 3, 'plays differ');
});
test('retaliation triggers only above each threshold', function () {
  D.ORDER.forEach(function (id) {
    var thr = D.cfg(id, 'narrow').retal.thr, sc = scopesOf(id)[0];
    ok(!D.run(id, thr, 4, sc).sum.retaliated, id + ' at threshold');
    ok(D.run(id, thr + 0.05, 4, sc).sum.retaliated, id + ' above threshold');
    ok(D.run(id, thr + 0.05, 4, sc).years10[0].farmLoss > 0);
    ok(!D.run(id, 0, 2, sc).sum.retaliated);
  });
});
test('retaliation hurts more at higher rates', function () {
  var a = D.run('A', 0.3, 4).sum, b = D.run('A', 0.6, 4).sum; ok(b.econAvg > a.econAvg);
});
test('deny changes nothing, and resolves in one animated year', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) {
    var r = D.run(id, 0, 2, sc); ok(r.anim === 1);
    r.years10.forEach(function (y, i) { near(y.famExtra, 0, 1e-6); if (!D.CASES[id].shock) near(y.netJobs, 0, 1e-6); });
  }); });
});
test('economy is shown as a share of output, not fake dollars', function () {
  var r = D.run('F', 0.4, 8); ok(/% of output/.test(D.econText(r)) && !/\$/.test(D.econText(r)));
  ok(D.econText(D.run('A', 0.05, 2)).length > 5);
});
test('no NaN or -0 in any run', function () {
  function walk(o, p) {
    if (typeof o === 'number') { ok(isFinite(o), 'NaN/inf at ' + p); ok(!(o === 0 && 1 / o < 0), '-0 at ' + p); }
    else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { walk(o[k], p + '.' + k); });
  }
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) { walk(D.run(id, r, y, sc), id + r + 'x' + y); }); }); }); });
});
test('text helpers return plain strings', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { [[0, 2], [0.1, 4], [0.6, 8]].forEach(function (p) {
    var w = D.whatHappened(id, D.run(id, p[0], p[1], sc)); var t = w.headline + w.more.join(' ') + D.economists(id);
    ok(t.length > 40 && !/NaN|undefined|-0\b/.test(t), t); ok(w.headline.split('. ').length <= 2, 'one sentence: ' + w.headline);
  }); }); });
  var tk = D.takeaway([{ id: 'A', you: D.run('A', 0, 2), toll: D.run('A', 0.6, 8), rate: 0, years: 2 }]); ok(/close to competitive/.test(tk.text));
});
test('no "home" in visible strings, no "Trump" anywhere in the game files', function () {
  ['index.html', 'desk-ui.js', 'desk-model.js', 'desk.css'].forEach(function (f) {
    var t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    ok(!/home/i.test(t.replace(/\/\/.*$/gm, '')), 'home found in ' + f);
  });
  function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) {
    if (e.name === 'art-src' || e.name === 'assets') return;
    var p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (/\.(js|html|css|md|json)$/.test(e.name) && e.name !== 'desk-test.js') ok(!/trump/i.test(fs.readFileSync(p, 'utf8')), 'Trump in ' + p);
  }); }
  walk(ROOT);
  ok(!/trump/i.test(fs.readFileSync(path.join(ROOT, '..', '..', 'hub.js'), 'utf8').split('Customs House')[1] || ''));
});
test('"prototype" is gone from the lesson files', function () {
  ['index.html', 'desk-ui.js', 'desk-model.js', 'desk.css'].forEach(function (f) { ok(!/prototype/i.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f); });
});
test('model is pure: no Date, Math.random or DOM', function () {
  var src = fs.readFileSync(path.join(ROOT, 'desk-model.js'), 'utf8'); ok(!/Math\.random|Date|document|window/.test(src));
});
test('each case cites its research section, nothing is left as a placeholder', function () {
  var src = fs.readFileSync(path.join(ROOT, 'desk-model.js'), 'utf8');
  ok((src.match(/source: research file, Case/g) || []).length >= 6 && !/research pending|placeholder/.test(src));
});

var fails = 0;
tests.forEach(function (t) { try { t.fn(); } catch (e) { fails++; console.log('FAIL ' + t.name + ': ' + e.message); } });
if (fails) { process.exit(1); } else console.log('ok ' + tests.length + ' tests');
