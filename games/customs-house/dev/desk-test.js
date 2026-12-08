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

test('six cases in plan order, then the bonus blanket tariff', function () {
  ok(D.ORDER.join('') === 'ABCDEFG');   // G is the bonus case
  ok(D.ORDER.map(function (i) { return D.CASES[i].key; }).join() === 'sweat,phone,ev,plane,steel,chips,blanket');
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
  var bp = D.bestPlay('C'), good = D.run('C', bp.rate, bp.years); ok(good.stars.total >= r.stars.total + 2, good.stars.total + ' vs ' + r.stars.total);
  var ys = r.years10.filter(function (y) { return y.notes.some(function (n) { return n.tag === 'lazy'; }); });
  ok(/\d+%/.test(ys[2].notes[0].text) && ys[2].domCost > ys[0].domCost, 'creep grows');
});
test('EV learning (excluding the world trend) stops at the 20% cap', function () {
  var r = D.run('C', 0.15, 6), c = D.CASES.C, tf = 1, prev = r.base.share;
  r.years10.forEach(function (y) {
    tf *= 1 - c.trend * Math.min(1, Math.max(0, prev / c.learn.from)); prev = y.share;   // the trend factor the model applied this year
    ok(y.domCost / (c.domCost * tf) >= 0.8 - 1e-6, 'year ' + y.year + ' ratio ' + y.domCost / (c.domCost * tf));
  });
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
test('deny resolves in one animated year; without a trend nothing changes, with a trend domestic making falls', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) {
    var r = D.run(id, 0, 2, sc); ok(r.anim === 1);
    if (!D.CASES[id].trend) r.years10.forEach(function (y) { near(y.famExtra, 0, 1e-6); if (!D.CASES[id].shock) near(y.netJobs, 0, 1e-6); });
    else {
      ok(r.years10[9].jobsMaking < r.years10[0].jobsMaking, id + ' jobsMaking falls');
      ok(r.years10[9].share < r.base.share, id + ' share ends below baseline');
      ok(/Domestic share falls to \d+%/.test(r.years10[0].notes[0].text) && !/Nothing changes/.test(r.years10[0].notes[0].text), id + ' note says so');
    }
  }); });
});
test('trend cases lose domestic jobs when denied; others do not', function () {
  ['E', 'F'].forEach(function (id) { ok(D.CASES[id].trend > 0); ok(D.run(id, 0, 2, scopesOf(id)[0]).sum.jobsAvg < 0, id); });
  // C (hopeful case): imports get cheaper and the market grows, so the job count can edge up, but Volta's share still falls to a small player
  var cd = D.run('C', 0, 2); ok(D.CASES.C.trend > 0 && cd.sum.shareEnd < cd.sum.baseShare - 0.05 && cd.sum.shareEnd < 0.12, 'deny: share ' + cd.sum.baseShare + ' -> ' + cd.sum.shareEnd);
  ['A', 'B', 'D'].forEach(function (id) { ok(!D.CASES[id].trend); });
});
test('EV best play ends with more jobsMaking than deny in year 10', function () {
  var b = D.bestPlay('C'); ok(D.run('C', b.rate, b.years).years10[9].jobsMaking > D.run('C', 0, 2).years10[9].jobsMaking);
});
test('chain(id, t) is year 0; a third argument applies the trend', function () {
  near(D.chain('C', 0.1).factory, 28000, 1e-9); ok(D.chain('C', 0.1, 5).factory < 28000); near(D.chain('A', 0.1, 5).factory, 10, 1e-9);
  near(D.baseline('C').landed, D.chain('C', 0, 0).landed, 1e-9);
});
test('treasury per family: sweatpants at 20% (about $80 more, about $20 collected)', function () {
  [2, 4, 8].forEach(function (yrs) {
    var r = D.run('A', 0.2, yrs), y1 = r.years10[0];
    near(y1.famExtra, 80, 8); ok(y1.treasuryPerFam > 15 && y1.treasuryPerFam < 21, 'treasuryPerFam ' + y1.treasuryPerFam);
    ok(r.sum.rebateGap > 50 && D.HOUSEHOLDS === 130e6);
    near(r.sum.treasuryTotalB, r.years10.reduce(function (a, y) { return a + (y.active ? y.treasuryPerFam : 0); }, 0) * 130e6 / 1e9, 1e-6);
  });
});
test('treasuryTotalB > 0 iff rate > 0', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { D.RATES.forEach(function (r) {
    var s = D.run(id, r, 4, sc).sum; ok(r > 0 ? s.treasuryTotalB > 0 && s.treasuryPerFamAvg > 0 : s.treasuryTotalB === 0 && s.treasuryPerFamAvg === 0 && s.rebateGap === 0, id + r);
  }); }); });
  ok(D.run('E', 0.25, 4, 'broad').years10[0].treasuryPerFam > 30);
});
test('treasuryText is one plain sentence pair', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { [[0, 2], [0.05, 2], [0.2, 4], [0.6, 8]].forEach(function (p) {
    var t = D.treasuryText(id, D.run(id, p[0], p[1], sc));
    ok(t.length > 20 && !/NaN|undefined|-0\b|home|Infinity/i.test(t), t);
    if (p[0] === 0) ok(t === 'No tariff, so nothing collected.'); else ok(/^The treasury collected/.test(t) && /rebate/.test(t), t);
  }); }); });
  ok(/families paid \$\d+ more/.test(D.treasuryText('A', D.run('A', 0.2, 4))));
});
test('GDP change is shown in dollars a year and percent of output', function () {
  var r = D.run('F', 0.4, 8); ok(/^\u2212\$[\d.,]+ (billion|million|trillion) a year \((\u2212\d+\.\d\d%|under 0\.01%)\)$/.test(D.gdpText(r)), D.gdpText(r));
  ok(D.gdpText(D.run('A', 0, 2)) === 'about zero');
  ok(D.OUTPUT === 29.3e6);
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

test('treasuryText branches on family cost vs treasury', function () {
  var ev = D.run('C', 0.15, 6); ok(ev.sum.famAvg < ev.sum.treasuryPerFamAvg);
  ok(/but families paid only \$\d+ more overall, because protected domestic makers got cheaper\.$/.test(D.treasuryText('C', ev)), D.treasuryText('C', ev));
  var pl = D.run('D', 0.2, 6); ok(pl.sum.famAvg >= 0, 'planes: a tariff never makes families pay less');   // was <= 0: that was the price-falls-when-buyers-switch bug
  ok(!/came out ahead/.test(D.treasuryText('D', pl)), D.treasuryText('D', pl));
  ok(/so most of the cost never reached the treasury\.$/.test(D.treasuryText('A', D.run('A', 0.2, 4))));
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) {
    var x = D.treasuryText(id, D.run(id, r, y, sc)); ok(!/\u2212\$|\$-|-\$/.test(x), x);
  }); }); }); });
});
test('families always pay at least what the treasury collects; deny famExtra is 0', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) {
    D.run(id, 0, 2, sc).years10.forEach(function (y) { ok(y.famExtra === 0, id + ' deny famExtra ' + y.famExtra); });
    if (D.CASES[id].learn) return;   // with learning, protected makers can end up cheaper than no tariff, so families can pay less than the treasury collects
    [0.1, 0.2, 0.4].forEach(function (r) { [2, 4, 6, 8].forEach(function (yr) {
      var res = D.run(id, r, yr, sc), a = res.years10.filter(function (y) { return y.active; });
      var avg = a.reduce(function (x, y) { return x + y.treasuryPerFam; }, 0) / a.length;
      ok(avg <= res.sum.famAvg + 1, id + sc + r + 'x' + yr + ': treasury ' + avg + ' vs fam ' + res.sum.famAvg);
    }); });
  }); });
});

test('professor advice earns the top stars in every case; no plan beats it', function () {
  D.ORDER.forEach(function (id) {
    var c = D.CASES[id], a = c.advice, adv = D.run(id, a.rate, a.years, a.scope).stars.total, top = 0;
    scopesOf(id).forEach(function (sc) { [0.05, 0.1, 0.15, 0.25, 0.4, 0.6, 1, 2].forEach(function (r) { [2, 4, 6, 8].forEach(function (y) { [false, true].forEach(function (tp) {
      var x = D.run(id, r, y, sc, 0, { taper: tp }); if (x.stars.total > top) top = x.stars.total;
      ok(x.stars.total <= adv, id + ' ' + sc + ' ' + r + 'x' + y + (tp ? ' taper' : '') + ': ' + x.stars.total + ' beats advice ' + adv);
    }); }); }); });
    var dn = D.run(id, 0, 2, c.scopes ? 'narrow' : null).stars.total; ok(adv >= dn, id + ' advice at least as good as deny');
  });
  // A, B, D and the bonus G: the advice is deny, and deny scores the full 9. Any tariff either scores lower, or ties only with a visible cost (families pay more, the economy pays more, or jobs are lost).
  ['A', 'B', 'D', 'G'].forEach(function (id) {
    var dn = D.run(id, 0, 2); ok(D.CASES[id].advice.rate === 0 && dn.stars.total === 9, id + ' deny is 9/9');
    [0.05, 0.1, 0.15, 0.25, 0.4, 0.6, 1, 2].forEach(function (r) { [2, 4, 6, 8].forEach(function (y) { [false, true].forEach(function (tp) {
      var x = D.run(id, r, y, null, 0, { taper: tp });
      if (x.stars.total === 9) ok(x.sum.famAvg > 0 || x.sum.econAvg > 0 || x.sum.jobsAvg < 0, id + ' ' + r + 'x' + y + ' ties deny with no visible cost');
    }); }); });
  });
});
test('planes: any tariff draws retaliation on the exporter; a tariff never lowers what families pay unless learning made domestic cheaper', function () {
  [0.05, 0.1, 0.4].forEach(function (r) { var x = D.run('D', r, 4); ok(x.sum.retaliated && x.years10[0].farmLoss > 5000, r + ' retaliates'); });
  ok(/Airbus/.test(JSON.stringify(D.run('D', 0.05, 4).years10.map(function (y) { return y.notes; }))), 'history note');
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { [0.05, 0.1, 0.25, 0.6].forEach(function (r) { [2, 6].forEach(function (y) {
    var x = D.run(id, r, y, sc);
    if (!x.sum.cheaper) ok(x.sum.famAvg >= -1e-9, id + sc + r + 'x' + y + ' famAvg ' + x.sum.famAvg);
  }); }); }); });
});
test('EV: a successful domestic industry adds to the economy; denying does not', function () {
  var good = D.run('C', 0.15, 6); ok(good.sum.econAvg < 0 && good.stars.economy === 3 && /^\+\$/.test(D.gdpText(good)), D.gdpText(good));
  ok(D.run('C', 0, 2).sum.econAvg === 0 && D.gdpText(D.run('C', 0, 2)) === 'about zero');
  ok(/^\u2212/.test(D.gdpText(D.run('F', 0.4, 8))), D.gdpText(D.run('F', 0.4, 8)));
});
test('takeaway lines follow the plans', function () {
  function R(id, r, y, sc) { return { id: id, you: D.run(id, r, y, sc), toll: D.run(id, 0.6, 8, D.CASES[id].scopes ? 'broad' : null) }; }
  var t = D.takeaway([R('D', 0, 2)]).lines.join(' '); ok(/kept the market open and Aerolux's exports safe/.test(t), t);
  t = D.takeaway([R('D', 0.05, 4)]).lines.join(' '); ok(/hit back at Aerolux/.test(t) && !/kept the market open/.test(t), t);
  t = D.takeaway([R('C', 0.6, 8)]).lines.join(' '); ok(/lazy/.test(t), t);
  t = D.takeaway([R('C', 0, 2)]).lines.join(' '); ok(/denied/.test(t), t);
});
test('prohibitive tariffs: 200% is worse than 100% in every case, revenue peaks and falls, everything finite', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { [4, 8].forEach(function (yr) {
    var a = D.run(id, 1, yr, sc), b = D.run(id, 2, yr, sc), tag = id + sc + 'x' + yr;
    ok(b.sum.famAvg > a.sum.famAvg, tag + ' families ' + b.sum.famAvg + ' vs ' + a.sum.famAvg);
    ok(b.sum.gdpAvg < a.sum.gdpAvg, tag + ' GDP');
    var peak = 0, peakR = 0;
    D.RATES.forEach(function (r) { var t = D.run(id, r, yr, sc).sum.treasuryPerFamAvg; if (t > peak) { peak = t; peakR = r; } });
    ok(b.sum.treasuryPerFamAvg < peak - 1e-9 && peakR < 2, tag + ' treasury at 200% ' + b.sum.treasuryPerFamAvg + ' vs peak ' + peak + ' at ' + peakR);
  }); }); });
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { [1, 1.5, 2].forEach(function (r) { [{}, { taper: true }, { use: 'rebate' }, { use: 'taxcut' }, { use: 'buyers' }].forEach(function (o) {
    var x = D.run(id, r, 6, sc, 1, o);
    function fin(v, k) { ok(typeof v === 'number' && isFinite(v), id + ' ' + r + ' ' + k + ' ' + v); }
    ['famAvg', 'famNetAvg', 'jobsAvg', 'econAvg', 'gdpAvg', 'gdpPct', 'shareAvg', 'treasuryPerFamAvg'].forEach(function (k) { fin(x.sum[k], k); });
    ok(x.stars.total >= 3 && x.stars.total <= x.stars.max, 'stars in range');
    x.yearsAll.forEach(function (y) {
      ['p', 'q', 'share', 'netJobs', 'famExtra', 'treasuryPerFam', 'econ', 'jobsMaking', 'shelfDom', 'shelfImport', 'domCost', 'farmLoss', 'intensity', 'competition'].forEach(function (k) { fin(y[k], 'y' + y.year + k); });
      ok(y.share >= 0 && y.share <= 0.95 + 1e-9 + (id === 'G' ? 0.05 : 0) && y.importShare >= 0, id + ' share ' + y.share);
    });
  }); }); }); });
  ok(D.run('A', 2, 6).years10[2].intensity > D.run('A', 0.6, 6).years10[2].intensity && D.run('A', 2, 6).years10[2].intensity <= 2, 'retaliation keeps rising, capped');
  var h1 = JSON.stringify(D.run('D', 1, 4).years10.map(function (y) { return y.notes; })), h2 = JSON.stringify(D.run('D', 1.5, 4).years10.map(function (y) { return y.notes; }));
  ok(/Smoot-Hawley/.test(h1) && /145%/.test(h2) && !/Smoot-Hawley|145%/.test(JSON.stringify(D.run('D', 0.6, 4).years10.map(function (y) { return y.notes; }))), 'history notes only at prohibitive rates');
});
test('bonus case G: a tariff on everything', function () {
  var g = D.CASES.G; ok(g.bonus && g.picture === 'item-crates.jpg' && g.advice.rate === 0);
  var r17 = D.run('G', 0.17, 8);
  ok(r17.sum.treasuryPerFamAvg * D.HOUSEHOLDS / 1e9 > 200 && r17.sum.treasuryPerFamAvg * D.HOUSEHOLDS / 1e9 < 300, 'about $250B a year at 17% (CBO)');
  ok(r17.sum.famAvg > 1900 && r17.sum.famAvg < 2900, 'Yale: about $1,900 to $2,700 a household at 17%: ' + r17.sum.famAvg);
  ok(r17.sum.gdpPct < -0.25 && r17.sum.gdpPct > -0.65, 'GDP about -0.3% to -0.6% at 17%: ' + r17.sum.gdpPct);
  var r2 = D.run('G', 2, 8); ok(r2.sum.gdpPct < -4 && r2.sum.famAvg > 5000, '200% crashes things ' + r2.sum.gdpPct + ' ' + r2.sum.famAvg);
  ok(D.run('G', 0, 2).stars.total === 9);
  ok(D.run('G', 0.6, 8).sum.retaliated && D.run('G', 0.05, 4).sum.retaliated);
});
test('15-year chart: yearsAll has 15 years, years10 is its first 10, scoring numbers unchanged from the 10-year model', function () {
  var SNAP = {"A":529602,"B":4184550,"C":4798187,"D":-1657806,"E":29533072,"F":20409671,"G":66565633};   // checksum per case over the whole grid (now 0 to 200%) with default opts. Deliberately updated for the 0-200% grid and the new case G. Checked: restricted to rates up to 60%, A to F give exactly the previous sums (A 298543, B 529498, C 2199252, D 18849, E 3405123, F 1466044), so nothing at or below 60% moved.
  var got = {};
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) {
    var x = D.run(id, r, y, sc), s = x.sum, x0 = D.run(id, r, y, sc, 0);
    ok(JSON.stringify(x0.years10) === JSON.stringify(x.years10) && JSON.stringify(x0.sum) === JSON.stringify(x.sum) && x0.anim === x.anim, 'lead 0 explicit equals omitted');
    ok(D.CHART_YEARS === 15 && x.yearsAll.length === 15 && x.years10.length === 10 && x.yearsAll[9] === x.years10[9]);
    got[id] = (got[id] || 0) + x.stars.total * 1000 + Math.round(s.famAvg) + Math.round(s.jobsAvg) + Math.round(s.econAvg) + Math.round(s.shareAvg * 1000) + Math.round(s.peakShare * 1000) + Math.round(s.maxDown);
  }); }); }); });
  D.ORDER.forEach(function (id) { ok(got[id] === SNAP[id], id + ': ' + got[id] + ' vs ' + SNAP[id]); });
});
test('per-year price fields and cost-change notes', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) {
    var r = D.run(id, 0.2, 4, sc);
    r.yearsAll.forEach(function (y) { ['importDock', 'importDockNoTariff', 'pNoTariff', 'shelfDom', 'domCost', 'p'].forEach(function (k) { ok(isFinite(y[k]) && y[k] > 0, id + ' ' + k); }); });
    ok(r.yearsAll[0].importDock > r.yearsAll[0].importDockNoTariff && r.yearsAll[5].importDock === r.yearsAll[5].importDockNoTariff);
    ok(D.CASES[id].maker);
    r.yearsAll.forEach(function (y, i) {
      var prev = i ? r.yearsAll[i - 1].domCost : D.CASES[id].domCost;
      if (Math.abs(y.domCost / prev - 1) >= 0.0201) ok(y.notes.some(function (n) { return n.tag === 'learn' || n.tag === 'lazy'; }), id + ' year ' + y.year + ' cost note');
      if (i && y.share - r.yearsAll[i - 1].share >= 0.0501) ok(y.notes.some(function (n) { return n.tag === 'grow'; }), id + ' grow note');
    });
  }); });
  var ev = D.run('C', 0.15, 6); ok(/^Volta's cost per car falls to \$[\d,]+ \(\u2212\d+%\)\.$/.test(ev.years10[1].notes[0].text), ev.years10[1].notes[0].text);
  ok(/^Little competition left: Volta stops cutting costs \(\+\d+%\)\.$/.test(D.run('C', 0.6, 8).years10[5].notes[0].text), D.run('C', 0.6, 8).years10[5].notes[0].text);
  ok(D.run('C', 0.15, 6).years10.some(function (y) { return y.notes.some(function (n) { return n.tag === 'grow' && /New factories open: domestic share \d+%\./.test(n.text); }); }));
});
test('economist advice: a legal grid play within 1 star of the best, plain text', function () {
  ok(D.ECONOMIST.name === 'Professor Hugo Ledger');
  D.ORDER.forEach(function (id) {
    var a = D.CASES[id].advice, b = D.bestPlay(id);
    ok(D.RATES.indexOf(a.rate) >= 0 && D.YEARS.indexOf(a.years) >= 0 && (D.CASES[id].scopes ? D.scopes(id).indexOf(a.scope) >= 0 : a.scope === null), id + ' legal');
    ok(D.run(id, a.rate, a.years, a.scope).stars.total >= b.stars.total - 1, id + ' within 1 star');
    ok(a.line.length > 40 && !/home|trump|NaN|undefined/i.test(a.line), a.line);
  });
});

test('announced tariffs: lead years build capacity, share opens at launch, stockpiling, no family cost', function () {
  var L0 = D.run('C', 0.1, 4, null, 0), L1 = D.run('C', 0.1, 4, null, 1);
  ok(D.LEADS.join() === '0,1,2');
  ok(L1.years10[0].announced && !L1.years10[0].active && L1.years10[1].active && !L0.years10[0].announced);
  ok(/Tariff announced for year 2\. Volta starts building\./.test(L1.years10[0].notes[0].text), L1.years10[0].notes[0].text);
  ok(L1.years10[1].share > L0.years10[0].share, 'EV first tariff year ' + L1.years10[1].share + ' vs ' + L0.years10[0].share);
  ok(L1.years10[1].notes.some(function (n) { return /^New plants open as the tariff starts: domestic share \d+%\.$/.test(n.text); }));
  ok(L1.years10[0].notes.some(function (n) { return n.tag === 'stock'; }), 'stock note in last lead year');
  ok(L1.years10[0].famExtra === 0 && L1.years10[0].treasuryPerFam === 0);
  ok(L1.years10[1].treasuryPerFam < L0.years10[0].treasuryPerFam, 'treasury lower in first tariff year');
  ok(L1.anim === 7 && L0.anim === 6 && D.run('C', 0, 2, null, 2).anim === 1);
  var P0 = D.run('B', 0.4, 8, null, 0), P2 = D.run('B', 0.4, 8, null, 2);
  ok(P2.years10[0].announced && P2.years10[1].announced && P2.years10[2].share > P0.years10[0].share, 'phones ' + P2.years10[2].share + ' vs ' + P0.years10[0].share);
  ok(P2.years10[2].treasuryPerFam < P0.years10[0].treasuryPerFam);
  ok(/Nobody builds: still far cheaper to import\./.test(D.run('B', 0.1, 4, null, 2).years10[0].notes[0].text));
  ok(D.run('B', 0.4, 8, null, 2).years10[0].share === D.run('B', 0, 2).years10[0].share, 'share follows the no-tariff path during the lead');
  var cm = D.compare('C', 0.1, 4, null, 2); ok(cm.you.lead === 2 && cm.toll.lead === 0 && cm.toll.rate === 0.6);
});
test('no NaN or -0 across all leads', function () {
  function walk(o, p) {
    if (typeof o === 'number') { ok(isFinite(o), 'NaN/inf at ' + p); ok(!(o === 0 && 1 / o < 0), '-0 at ' + p); }
    else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { walk(o[k], p + '.' + k); });
  }
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) { D.LEADS.forEach(function (l) {
    var x = D.run(id, r, y, sc, l); walk(x, id + r + 'x' + y + 'L' + l);
    x.years10.forEach(function (q) { ok(q.notes.length > 0 && !/Tariff gone/.test(q.announced ? q.notes[0].text : ''), 'note in announced year'); });
    var tt = D.treasuryText(id, x) + D.whatHappened(id, x).headline; ok(!/NaN|undefined|-0\b/.test(tt), tt);
  }); }); }); }); });
});

// ---- laziness, phase-downs, tariff money ----
function walkNum(o, p) {
  if (typeof o === 'number') { ok(isFinite(o), 'NaN/inf at ' + p); ok(!(o === 0 && 1 / o < 0), '-0 at ' + p); }
  else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { walkNum(o[k], p + '.' + k); });
}
function hasTag(r, tag) { return r.yearsAll.filter(function (y) { return y.notes.some(function (n) { return n.tag === tag; }); }); }
test('USES lists the four ways to spend the money; default opts equal no opts', function () {
  ok(D.USES.map(function (u) { return u.key; }).join() === 'keep,rebate,taxcut,buyers' && D.USES.every(function (u) { return u.label.length > 5; }));
  [['A', 0.2, 4], ['C', 0.3, 8], ['F', 0.15, 8]].forEach(function (p) {
    var a = D.run(p[0], p[1], p[2]), b = D.run(p[0], p[1], p[2], null, 0, { taper: false, use: 'keep' });
    ok(JSON.stringify(a.yearsAll) === JSON.stringify(b.yearsAll) && JSON.stringify(a.sum) === JSON.stringify(b.sum), p.join());
  });
  var cm = D.compare('C', 0.15, 4, null, 0, { use: 'rebate', taper: true });
  ok(cm.you.sum.use === 'rebate' && cm.you.sum.taper === true && cm.toll.sum.use === 'keep' && cm.toll.sum.taper === false && cm.toll.rate === 0.6 && cm.toll.years === 8 && cm.toll.lead === 0);
});
test('taper: the rate falls in equal steps, year k of n gets rate x (n-k+1)/n, then zero', function () {
  var r = D.run('C', 0.4, 4, null, 0, { taper: true }).years10;
  [0.4, 0.3, 0.2, 0.1, 0, 0].forEach(function (t, i) { near(r[i].t, t, 1e-9); });
  var r2 = D.run('C', 0.4, 4, null, 2, { taper: true }).years10;
  ok(r2[0].t === 0 && r2[1].t === 0 && near(r2[2].t, 0.4, 1e-9) === undefined && Math.abs(r2[5].t - 0.1) < 1e-9 && r2[6].t === 0);
  ok(D.run('C', 0, 2, null, 0, { taper: true }).sum.taper === false, 'no tariff, nothing to taper');
});
test('EV: laziness comes from lost competition; a phase-down avoids it where a flat tariff goes lazy', function () {
  var flat = D.run('C', 0.5, 8), tap = D.run('C', 0.5, 8, null, 0, { taper: true });
  ok(flat.sum.lazy && !tap.sum.lazy, 'flat lazy ' + flat.sum.lazyYears + ', taper ' + tap.sum.lazyYears);
  ok(tap.stars.total >= flat.stars.total);
  var short = D.run('C', 0.15, 4); ok(!short.sum.lazy && !D.run('C', 0.1, 8).sum.lazy);
  var hi = D.run('C', 0.6, 8); ok(hi.sum.lazy);
  ok(hi.years10[0].competition < D.run('C', 0.1, 4).years10[0].competition, 'a big shield leaves less pressure');
  ok(hi.years10[5].lazyRisk === 1 && hi.years10[0].lazyRisk < 1 && hi.years10[0].lazyRisk > 0);
  ok(D.run('C', 0, 2).yearsAll.every(function (y) { return y.lazyRisk === 0 && y.competition > 0.8; }), 'no tariff, no laziness');
  ok(hi.yearsAll[14].lazyRisk < hi.years10[5].lazyRisk, 'risk falls once competition returns');
});
test('the world gets cheaper: a grown-up industry keeps pace, a tiny one falls behind', function () {
  var big = D.run('C', 0.15, 6), small = D.run('C', 0, 2), c = D.CASES.C;
  ok(small.years10[9].domCost > c.domCost * 0.8 && small.years10[9].domCost < c.domCost, 'a shrinking industry only creeps along: ' + small.years10[9].domCost);
  ok(big.years10[9].domCost < big.years10[5].domCost * 0.98 && big.years10[9].domCost < small.years10[9].domCost, 'a big one keeps cutting after the tariff');
  ok(big.years10[9].domCost < c.domCost * 0.8, 'below the learning cap thanks to the world trend');
  ok(big.years10[9].importDock < big.years10[0].importDockNoTariff);
});
test('rebate: families get the treasury money back, famNet = famExtra - rebatePerFam', function () {
  [['A', 0.2, 4], ['C', 0.15, 4], ['F', 0.15, 8], ['B', 0.3, 6]].forEach(function (p) { D.LEADS.forEach(function (l) {
    var k = D.run(p[0], p[1], p[2], null, l), r = D.run(p[0], p[1], p[2], null, l, { use: 'rebate' });
    near(r.sum.famNetAvg, r.sum.famAvg - r.sum.treasuryPerFamAvg, 1e-6); near(r.sum.rebateAvg, r.sum.treasuryPerFamAvg, 1e-6);
    r.years10.forEach(function (y) { near(y.famNet, y.famExtra - y.rebatePerFam, 1e-9); near(y.rebatePerFam, y.active ? y.treasuryPerFam : 0, 1e-9); });
    ok(k.sum.famNetAvg === k.sum.famAvg && k.sum.rebateAvg === 0 && k.years10.every(function (y) { return y.rebatePerFam === 0 && y.famNet === y.famExtra; }), 'keep: nothing comes back');
    ok(r.sum.famAvg === k.sum.famAvg && r.sum.econAvg === k.sum.econAvg, 'a rebate changes who gets the money, not the market');
  }); });
  var A = D.run('A', 0.2, 4, null, 0, { use: 'rebate' }); ok(A.stars.families >= D.run('A', 0.2, 4).stars.families);
  var F = D.run('F', 0.15, 8, null, 0, { use: 'rebate' }); ok(F.stars.families > D.run('F', 0.15, 8).stars.families, 'families stars use the net cost');
});
test('tax cut: same money back, plus a small economy gain', function () {
  [['C', 0.15, 4], ['A', 0.2, 4], ['F', 0.15, 8], ['B', 0.2, 4]].forEach(function (p) {
    var k = D.run(p[0], p[1], p[2]), r = D.run(p[0], p[1], p[2], null, 0, { use: 'rebate' }), t = D.run(p[0], p[1], p[2], null, 0, { use: 'taxcut' });
    ok(t.sum.econAvg < k.sum.econAvg, p.join() + ' econ ' + t.sum.econAvg + ' vs ' + k.sum.econAvg);   // lower is better
    near(t.sum.famNetAvg, r.sum.famNetAvg, 1e-9); ok(t.stars.families === r.stars.families && t.stars.economy >= k.stars.economy);
    ok(t.sum.jobsAvg === k.sum.jobsAvg && t.sum.shareAvg === k.sum.shareAvg);
  });
});
test('buyers rebate: every buyer pays less, whoever made it; the tariff still shifts share to domestic', function () {
  var none = D.run('C', 0, 2), k = D.run('C', 0.25, 6), b = D.run('C', 0.25, 6, null, 0, { use: 'buyers' });
  [0, 1, 2, 3].forEach(function (i) {
    var y = b.years10[i], z = k.years10[i];
    ok(y.p < z.p && y.q > z.q, 'year ' + (i + 1) + ' q ' + y.q + ' vs ' + z.q);
    ok(y.shelfDom < z.shelfDom && y.shelfImport < z.shelfImport && y.share > none.years10[i].share + 0.05, 'share');
    near(z.shelfDom - y.shelfDom, z.shelfImport - y.shelfImport, 1e-6);   // the same amount off both
  });
  ok(b.sum.famAvg < k.sum.famAvg && b.sum.rebateAvg === 0);
  var notes = hasTag(b, 'rebate'); ok(notes.length === 1 && /^Every buyer gets a rebate, whoever made it/.test(b.yearsAll[notes[0].year - 1].notes.filter(function (n) { return n.tag === 'rebate'; })[0].text) && /allowed under trade rules/.test(JSON.stringify(b.yearsAll[notes[0].year - 1].notes)));
  ok(hasTag(k, 'rebate').length === 0);
});
test('big revenue and the tariff Laffer effect get a note, once', function () {
  var hi = D.run('C', 0.6, 8);
  ok(hi.years10[0].revenueBig && hi.years10.filter(function (y) { return y.revenueBig; }).length >= 4);
  var big = hasTag(hi, 'revenue'); ok(big.length === 2, 'two revenue notes ' + big.length);
  ok(/^The tariff now raises about \$[\d,]+ per family a year: enough to matter\.$/.test(hi.years10[0].notes.filter(function (n) { return n.tag === 'revenue'; })[0].text));
  var laff = hi.yearsAll.filter(function (y) { return y.notes.some(function (n) { return n.text === 'Imports are drying up, so the tariff collects less each year.'; }); });
  ok(laff.length === 1 && laff[0].active && laff[0].year > 3, 'Laffer note year ' + (laff[0] && laff[0].year));
  var small = D.run('A', 0.05, 2); ok(hasTag(small, 'revenue').length === 0 && small.yearsAll.every(function (y) { return !y.revenueBig; }));
  ok(D.run('C', 0, 2).yearsAll.every(function (y) { return !y.revenueBig; }));
  ok(D.run('E', 0.6, 8, 'broad').years10[0].treasuryPerFam > 60);
});
test('history notes: at most one a run, tagged, first time the condition fires', function () {
  var cases = [['C', 0.6, 8, 0, null], ['C', 0.3, 8, 0, { taper: true }], ['C', 0.4, 6, 0, null], ['C', 0.15, 4, 0, null]], seen = {};
  cases.forEach(function (p) {
    var r = D.run(p[0], p[1], p[2], null, p[3], p[4] || undefined), h = [];
    r.yearsAll.forEach(function (y) { y.notes.forEach(function (n) { if (n.tag === 'history') h.push(n.text); }); });
    ok(h.length <= 1 && h.every(function (t) { return /^History: /.test(t) && t.length < 150; }), JSON.stringify(h));
    seen[p.slice(0, 3).join('x') + (p[4] ? 'T' : '')] = h[0] || '';
  });
  ok(/Ambassador/.test(seen['C x0.6x8'.replace(/ /g, '')]), 'lazy: Ambassador');
  ok(/Harley-Davidson/.test(seen['Cx0.3x8T']), 'phase-down: Harley ' + seen['Cx0.3x8T']);
  ok(/1981/.test(seen['Cx0.4x6']), 'high-rate cars: 1981 ' + seen['Cx0.4x6']);
  ok(seen['Cx0.15x4'] === '', 'a short modest tariff has no history note');
  var hl = D.run('C', 0.6, 8).yearsAll.filter(function (y) { return y.notes.some(function (n) { return n.tag === 'history'; }); })[0];
  ok(hl.notes.some(function (n) { return n.tag === 'lazy'; }), 'the Ambassador note comes with the lazy year');
});
test('competition and lazyRisk stay in 0-1; no NaN or -0 across all leads, tapers and uses', function () {
  D.ORDER.forEach(function (id) { scopesOf(id).forEach(function (sc) { [0, 0.1, 0.25, 0.4, 0.6].forEach(function (r) { D.YEARS.forEach(function (y) { D.LEADS.forEach(function (l) { [false, true].forEach(function (tp) { D.USES.forEach(function (u) {
    var x = D.run(id, r, y, sc, l, { taper: tp, use: u.key }); walkNum(x, id + r + 'x' + y + 'L' + l + tp + u.key);
    x.yearsAll.forEach(function (q) {
      ok(q.competition >= 0 && q.competition <= 1 && q.lazyRisk >= 0 && q.lazyRisk <= 1, 'range');
      ok(q.notes.length > 0 && q.notes.every(function (n) { return n.text && !/NaN|undefined|home|trump/i.test(n.text); }), 'notes');
      ok(typeof q.revenueBig === 'boolean' && isFinite(q.rebatePerFam) && isFinite(q.famNet));
    });
    var tt = D.treasuryText(id, x) + D.whatHappened(id, x).headline; ok(!/NaN|undefined|-0\b/.test(tt), tt);
  }); }); }); }); }); }); });
});

test('treasuryText follows the use of the money', function () {
  var T = function (u) { return D.treasuryText('C', D.run('C', 0.15, 6, null, 0, { use: u })); };
  ok(T('keep') === D.treasuryText('C', D.run('C', 0.15, 6)) && /rebate or a cut in income tax/.test(T('keep')), T('keep'));
  ok(/and sent it all back to families\. Net, families came out \$\d+ ahead\.$/.test(T('rebate')), T('rebate'));
  ok(/^The treasury collected about \$[\d,]+ per family a year/.test(T('rebate')));
  ok(/through lower income tax\. Net, families came out \$\d+ ahead\. The tax cut also gave the economy a small lift\.$/.test(T('taxcut')), T('taxcut'));
  ok(/and gave it back as money off for every buyer, so prices rose less\.$/.test(T('buyers')) && !/got cheaper/.test(T('buyers')), T('buyers'));
  ok(/Net, families paid \$\d+ more\./.test(D.treasuryText('A', D.run('A', 0.2, 4, null, 0, { use: 'rebate' }))));
  D.ORDER.forEach(function (id) { D.USES.forEach(function (u) { [0, 0.1, 0.4].forEach(function (r) {
    var x = D.treasuryText(id, D.run(id, r, 4, scopesOf(id)[0], 0, { use: u.key })); ok(!/\u2212\$|\$-|-\$|NaN|undefined/.test(x), x);
  }); }); });
});

test('who gained: protected makers get a premium from buyers; zero with no tariff; text is clean', function () {
  D.ORDER.forEach(function (id) {
    var x0 = D.run(id, 0, 2, scopesOf(id)[0]); ok(x0.sum.makerGainAvg === 0 && D.makerGainText(id, x0) === '', id);
    [0.1, 0.3, 0.6].forEach(function (r) {
      var x = D.run(id, r, 6, scopesOf(id)[0]), m = x.sum.makerGainAvg, tx = D.makerGainText(id, x);
      ok(isFinite(m) && m >= 0 && !Object.is(m, -0), id + ' ' + m); ok(x.yearsAll.every(function (y) { return isFinite(y.makerGain) && y.makerGain >= 0 && !Object.is(y.makerGain, -0); }), id);
      ok(!/NaN|undefined|\u2212|-\$/.test(tx), tx); ok(tx === '' || /^Who gained: .* owners and workers got about \$[\d.,]+ (million|billion|trillion) a year more\. That is money moved from buyers, not new output\.$/.test(tx), tx);
    });
  });
  ok(D.run('A', 0.3, 6).sum.makerGainAvg > 0 && D.run('F', 0.3, 6).sum.makerGainAvg > D.run('A', 0.3, 6).sum.makerGainAvg);
});

test('EV is a hopeful middle case: cost 12-15% over landed, learning 5-6% a year, cap 20%, and the player is told', function () {
  var c = D.CASES.C, gap = c.domCost / D.chain('C', 0).landed - 1; ok(gap >= 0.12 - 1e-9 && gap <= 0.15, 'gap ' + gap);
  ok(c.learn.rate >= 0.05 && c.learn.rate <= 0.06 && c.learn.cap === 0.2);
  var ui = fs.readFileSync(path.join(ROOT, 'desk-ui.js'), 'utf8'); ok((ui.match(/A hopeful case: it assumes/g) || []).length === 2);
  ok(D.CASES.D.learn === null);
});

test('EV hopeful case is harder than the first version: grid average and 9-star count do not rise, heavy tariffs do not score higher', function () {
  // original case numbers (domestic 7% over landed, learning 8%) over the same grid (rates 0 to 200%, years 2/4/6/8, no lead, keep): average 5.87 stars, 15 plays at 9, heavy plays (40% and up, 6+ years) averaging 5.08
  var tot = 0, n = 0, n9 = 0, ht = 0, hn = 0;
  D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) {
    if (r === 0 && y !== D.YEARS[0]) return;
    var s = D.run('C', r, y).stars.total; tot += s; n++; if (s === 9) n9++;
    if (r >= 0.4 && y >= 6) { ht += s; hn++; }
  }); });
  ok(tot / n <= 5.89, 'average ' + tot / n); ok(n9 < 15, '9-star plays ' + n9); ok(ht / hn <= 5.08, 'heavy average ' + ht / hn);
  var bp = D.bestPlay('C'), toll = D.run('C', 0.6, 8);
  ok(toll.stars.total <= 6 && bp.stars.total >= toll.stars.total + 2, bp.stars.total + ' vs Tollbridge ' + toll.stars.total);
});

var fails = 0;
tests.forEach(function (t) { try { t.fn(); } catch (e) { fails++; console.log('FAIL ' + t.name + ': ' + e.message); } });
if (fails) { process.exit(1); } else console.log('ok ' + tests.length + ' tests');
