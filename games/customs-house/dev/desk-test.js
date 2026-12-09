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
  var b = D.bestPlay('C'); ok(b.rate <= 0.25 && b.years <= 8, 'best is modest ' + b.rate + 'x' + b.years);   // was years <= 6: the ending is capped at the import price now, so the best play is 15% for 8 years (still modest, still lifted before the end)
  var m = D.run('C', 0.15, 6); ok(m.stars.total >= 8 && m.sum.grewUp && m.sum.shareEnd > m.sum.baseShare + 0.15, 'a modest 6-year play still reaches 8 and grows up');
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
  ok(n <= 5, n + ' of ' + tot + ' plays tie for the best');   // was n <= 4: the cutoff now counts at its 30% chance, so 35% for 8 years joins the top tier (5 plays, same 10 stars)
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
  // no EV play has families paying less than the treasury collects any more (the ending is capped at the import price), so the "makers got cheaper" branches are checked on a result with those sums set by hand
  var ev = D.run('C', 0.15, 6); ev.sum.famAvg = ev.sum.treasuryPerFamAvg * 0.5; ev.sum.cheaper = true; ok(ev.sum.famAvg < ev.sum.treasuryPerFamAvg);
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
  var good = D.run('C', 0.15, 8); ok(good.sum.econAvg < 0 && good.stars.economy === 3 && /^\+\$/.test(D.gdpText(good)), D.gdpText(good));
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
  var SNAP = {"A":-1631210,"B":4098052,"C":2995541,"D":-1949988,"E":28157914,"F":19991664,"G":51592412};   // checksum per case over the whole grid (now 0 to 200%) with default opts. Deliberately updated for the 0-200% grid and the new case G, then again for the displaced-worker rule (lost jobs cost full output once, then 20%) and the EV learning ramp and import-price floor. Checked: restricted to rates up to 60%, A to F give exactly the previous sums (A 298543, B 529498, C 2199252, D 18849, E 3405123, F 1466044), so nothing at or below 60% moved. A updated again (Josh OK, 2026-12-09) for the sweatpants recalibration: market = famUnits x households, 1 in 7 policy-made jobs net new, and the charge for factory jobs that end with the policy. B to F moved slightly from that charge alone, Josh OK (economy loss only; grid star sums C -2, D -5, E -7, F -1; no best play, advice or Tollbridge score changed except D threat best play).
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
  var flat = D.run('C', 0.6, 8), tap = D.run('C', 0.6, 8, null, 0, { taper: true });   // was 0.5: with the capped ending, 50% for 8 years just stops short of going lazy; 60% still does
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
  var T = function (u) { var r = D.run('C', 0.15, 6, null, 0, { use: u }); r.sum.famNetAvg = r.sum.famAvg = r.sum.treasuryPerFamAvg * 0.5; if (u === 'rebate' || u === 'taxcut') r.sum.famNetAvg = r.sum.famAvg - r.sum.treasuryPerFamAvg; r.sum.cheaper = true; return D.treasuryText('C', r); };   // famAvg set by hand to half the treasury take: EV plays no longer leave families ahead
  ok(/rebate or a cut in income tax/.test(T('keep')), T('keep'));
  var kd = D.treasuryText('C', D.run('C', 0.15, 6, null, 0, { use: 'keep' })); ok(kd === D.treasuryText('C', D.run('C', 0.15, 6)) && /rebate or a cut in income tax/.test(kd), kd);   // restored: the default is the keep branch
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
  var ui = fs.readFileSync(path.join(ROOT, 'desk-ui.js'), 'utf8'); ok((ui.match(/A hopeful case: you can see how fast/g) || []).length === 2);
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
  ok(ht / hn < 4.77, 'heavy plays score lower than before the ending cap and the learning ramp (4.77): ' + ht / hn);
  var bp = D.bestPlay('C'), toll = D.run('C', 0.6, 8);
  ok(toll.stars.total <= 6 && bp.stars.total >= toll.stars.total + 2, bp.stars.total + ' vs Tollbridge ' + toll.stars.total);
});

test('EV: no cliff between adjacent rates, and the ending never beats the import price', function () {
  // 6 years, rates 5% to 30%: how far the end share can jump between neighbours (before the learning ramp: 0.43 per point, 0.57 on the 5% grid)
  var prev = null, big = 0, bigE = 0, pe = null;
  for (var r = 5; r <= 30; r++) { var x = D.run('C', r / 100, 6).sum; if (prev !== null) { big = Math.max(big, Math.abs(x.shareEnd - prev.shareEnd)); bigE = Math.max(bigE, Math.abs(x.econAvg - prev.econAvg)); } prev = x; }
  ok(big <= 0.10, 'end share moves at most 10 points per 1% of tariff, saw ' + big); ok(bigE <= 100, 'GDP moves at most $100M a year per 1% of tariff, saw ' + bigE);
  var pg = null, bg = 0; [0.05, 0.1, 0.15, 0.2, 0.25, 0.3].forEach(function (r) { var e = D.run('C', r, 6).sum.shareEnd; if (pg !== null) bg = Math.max(bg, Math.abs(e - pg)); pg = e; });
  ok(bg <= 0.25, 'on the 5% grid the end share moves at most 25 points, saw ' + bg);
  // the end domestic cost is never below 95% of the import's price at the dock with no tariff, in any play, any lead, any year
  D.RATES.forEach(function (r) { D.YEARS.forEach(function (y) { D.LEADS.forEach(function (l) { D.run('C', r, y, null, l).yearsAll.forEach(function (q) {
    ok(q.domCost >= 0.95 * q.importDockNoTariff - 1e-6, r + 'x' + y + ' lead ' + l + ' year ' + q.year + ': ' + q.domCost + ' vs ' + q.importDockNoTariff);
  }); }); }); });
  ok(D.CASES.C.learn.cap === 0.2 && D.CASES.C.learn.floor >= 0.95 && D.CASES.C.learn.floor <= 1);
});
test('jobs lost cost full output in the first year, then a lasting share of it (displaced workers)', function () {
  var r = D.run('D', 0.05, 6), a = r.years10[0].parts.exports, b = r.years10[1].parts.exports, f = r.years10[0].farmLoss * D.CASES.D.retal.jobValue / 1e6;
  near(a, f, 1e-6); near(b / a, 0.2, 1e-6);   // retaliation holds steady: year 1 full output, later years 20%
  var p = D.run('B', 0.3, 6).years10; ok(p[0].parts.users > p[3].parts.users * 0 && p[5].parts.users > 0 && p[0].parts.users > 0);
  var g = D.run('G', 0.17, 8).years10; ok(g[0].parts.exports > 4 * g[5].parts.exports, 'blanket case: first-year export loss is the biggest');
  ok(/first year/.test(D.GDP_NOTE) && /fifth/.test(D.GDP_NOTE));
});

test('chips: the supply cutoff is a risk scored at its chance; the display shows the path if it comes', function () {
  var sh = D.CASES.F.shock, keep = sh.chance; ok(keep >= 0.25 && keep <= 0.40, 'chance ' + keep);
  function at(ch) { sh.chance = ch; var r = D.run('F', 0.05, 6); return { j: r.sum.jobsAvg, e: r.sum.econAvg, u: r.sum.parts.users }; }
  var a = at(0), b = at(1), m = at(keep); sh.chance = keep;
  ok(b.j < a.j && b.e > a.e, 'a certain cutoff costs more than none');
  near(m.j, a.j + keep * (b.j - a.j), 1e-6); near(m.e, a.e + keep * (b.e - a.e), 1e-6); near(m.u, a.u + keep * (b.u - a.u), 1e-6);   // expected value, exactly linear in the chance
  var r = D.run('F', 0, 2), y = r.years10; ok(y[3].downJobs > y[2].downJobs + 5000 && y[3].notes.some(function (n) { return n.tag === 'shock' && /^If the cutoff comes/.test(n.text); }), 'display shows the cutoff path, labelled');
  ok(r.sum.shockChance === keep && r.sum.shockJobsMax > 10000 && D.run('F', 0.25, 8).sum.shockJobsMax < r.sum.shockJobsMax, 'more home chips, smaller cutoff');
  ok(/counted at a 30% chance/.test(D.whatHappened('F', r).more.join(' ')) && /counted at a 30% chance/.test(D.whatHappened('F', D.run('F', 0.1, 8)).more.join(' ')));
  var best = D.bestPlay('F').stars.total; ok(D.run('F', 0, 2).stars.total >= best - 2 && D.run('F', 0.05, 6).stars.total >= best - 1, 'deny and near-deny stay within 2 stars of the best');
  ok(D.run('F', 0.25, 8).stars.security > D.run('F', 0, 2).stars.security && D.run('F', 0, 2).stars.security === 0);
});

var fails = 0;
test('Tollbridge jobs credit: never claimed when his own retaliation cancels it in the same industry; blanket case states the 15% rule', function () {
  var d = D.compare('D', 0, 2); ok(!D.tollCredit('D', d.you, d.toll).some(function (o) { return o.key === 'jobs'; }), 'D: no jobs credit, net same-industry jobs are lower');
  var d2 = D.compare('D', 0.1, 4); ok(!D.tollCredit('D', d2.you, d2.toll).some(function (o) { return o.key === 'jobs'; }), 'D 10%: no jobs credit');
  var g = D.compare('G', 0, 2), j = D.tollCredit('G', g.you, g.toll).filter(function (o) { return o.key === 'jobs'; })[0];
  ok(j && /moved over from other work/.test(j.fact) && /truly new/.test(j.fact), 'G: ' + (j && j.fact));
});

test('Tollbridge: no signature catchphrases; credit lines follow the numbers', function () {
  var txt = fs.readFileSync(path.join(ROOT, 'desk-ui.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'desk-model.js'), 'utf8');
  ['Sad!', 'folks', 'very unfair', 'Tremendous', 'believe me', 'Nobody does it better', 'big, beautiful', 'never lose'].forEach(function (w) { ok(txt.toLowerCase().indexOf(w.toLowerCase()) < 0, 'catchphrase: ' + w); });
  D.ORDER.forEach(function (id) { var sc = D.scopes(id)[0]; [[0, 2], [0.1, 4], [0.3, 6]].forEach(function (p) {
    var cmp = D.compare(id, p[0], p[1], sc), cr = D.tollCredit(id, cmp.you, cmp.toll), d = cmp.you.stars.total - cmp.toll.stars.total;
    var t = D.tollLine(d, cr, 1) + cr.map(function (o) { return o.fact + o.quip; }).join(' ');
    ok(!/NaN|undefined|-0\b|\[object/.test(t), t);
    cr.forEach(function (o) { if (o.key === 'revenue') ok(cmp.toll.sum.treasuryPerFamAvg > cmp.you.sum.treasuryPerFamAvg, 'revenue claim'); if (o.key === 'share') ok(cmp.toll.sum.shareAvg > cmp.you.sum.shareAvg, 'share claim'); });
  }); });
  var cm = D.compare('E', 0, 2, 'narrow'); ok(D.tollCredit('E', cm.you, cm.toll).some(function (o) { return o.key === 'revenue'; }), 'denying hands him the revenue line');
});

// ---- the new tools: subsidy (every product case) and buy-domestic rule (armor plate only). The tariff path is untouched: every test above still runs unmodified.
var PRODUCT_IDS = ['A', 'B', 'C', 'D', 'E', 'F'];
var BADTXT = /NaN|undefined|Infinity|-0\b|\[object/;
function altRuns(tool, fn) {
  var ids = tool === 'procure' ? ['E'] : PRODUCT_IDS;
  ids.forEach(function (id) { [0.1, 0.5, 1].forEach(function (r) { [4, 8].forEach(function (y) { fn(id, r, y, D.run(id, r, y, null, 0, { tool: tool })); }); }); });
}
test('tool option is additive: default and "tariff" equal the old run; a buy-domestic rule on a case that has no navy falls back to the tariff; bonus case G has only the tariff', function () {
  D.ORDER.forEach(function (id) {
    var a = JSON.stringify(D.run(id, 0.2, 4)), b = JSON.stringify(D.run(id, 0.2, 4, null, 0, { tool: 'tariff' }));
    ok(a === b, id + ': tool "tariff" changes nothing');
  });
  ok(JSON.stringify(D.run('A', 0.2, 4)) === JSON.stringify(D.run('A', 0.2, 4, null, 0, { tool: 'procure' })), 'buy-domestic on A is the tariff');
  ok(D.toolsFor('G').join() === 'tariff' && D.toolsFor('A').join() === 'tariff,subsidy' && D.toolsFor('E').join() === 'tariff,subsidy,procure');
  ok(D.run('A', 0, 2, null, 0, { tool: 'subsidy' }).opts.tool === undefined, 'a denied petition is the same whichever tool was picked');
  ok(JSON.stringify(D.run('C', 0, 2, null, 0, { tool: 'subsidy' })) === JSON.stringify(D.run('C', 0, 2)));
});
test('subsidy: the shelf price does not rise, imports stay at the world price, no tariff money, no downstream or retaliation harm', function () {
  altRuns('subsidy', function (id, r, y, res) {
    ok(res.opts.tool === 'subsidy' && res.sum.tool === 'subsidy');
    res.yearsAll.forEach(function (yy) {
      near(yy.shelfImport, D.chain(id, 0, yy.year).shelf, 1e-6);
      ok(yy.p <= yy.pNoTariff + 1e-6, id + ' ' + r + ' y' + yy.year + ': price ' + yy.p + ' vs ' + yy.pNoTariff);
      ok(yy.treasury === 0 && yy.treasuryPerFam === 0 && yy.farmLoss === 0 && yy.downJobs <= (id === 'F' ? 1e9 : 0) && !yy.retaliating, id + ': no tariff money, no retaliation');
      if (id !== 'F') ok(yy.downJobs === 0, 'downstream users are not hurt');
    });
    ok(!res.sum.retaliated && res.sum.treasuryPerFamAvg === 0 && res.sum.treasuryTotalB === 0);
  });
  var a = D.run('A', 0.5, 6, null, 0, { tool: 'subsidy' }); near(a.years10[2].p, a.years10[2].pNoTariff, 1.5);   // sweatpants: shelf price within $1.50 of unchanged
});
test('subsidy: taxpayer cost = subsidy x domestic units, shown per family; the Families row is that tax bill', function () {
  altRuns('subsidy', function (id, r, y, res) {
    var fu = D.CASES[id].famUnits, sumF = 0, n = 0;
    res.years10.forEach(function (yy) {
      var want = yy.subUnit * yy.share * yy.qRatio * fu;
      near(yy.famExtra, want, 1e-9 * Math.max(1, want)); near(yy.famNet, yy.famExtra, 1e-9); near(yy.taxPerFam, want, 1e-9 * Math.max(1, want));
      near(yy.taxM * 1e6, yy.subUnit * yy.share * yy.q, 1e-6 * Math.max(1, yy.taxM * 1e6));
      if (yy.active) { near(yy.subUnit, yy.t * yy.landed, 1e-6 * Math.max(1, yy.subUnit)); sumF += yy.famExtra; n++; } else ok(yy.subUnit === 0 && yy.famExtra === 0);
    });
    near(res.sum.famAvg, sumF / n, 1e-9 * Math.max(1, sumF)); ok(res.sum.famAvg > 0, id + ': a subsidy costs something');
    ok(res.stars.families === (res.sum.famAvg <= D.CASES[id].fam[0] ? 3 : res.sum.famAvg <= D.CASES[id].fam[1] ? 2 : 1), 'stars read the tax bill');
  });
  var r = D.run('C', 0.15, 6, null, 0, { tool: 'subsidy' }); near(r.years10[0].subUnit, 0.15 * D.chain('C', 0, 1).landed, 1e-6);
});
test('subsidy: no consumer loss, production inefficiency kept, excess burden of taxation added (0.25 per dollar), subsidies are not free', function () {
  ok(D.EXCESS_BURDEN === 0.25);
  altRuns('subsidy', function (id, r, y, res) {
    ok(res.sum.parts.buys === 0, 'no lost-purchases loss');
    var tax = 0; res.years10.forEach(function (yy) { tax += D.EXCESS_BURDEN * yy.taxM; }); near(res.sum.parts.tax, tax / D.HORIZON, 1e-6 * Math.max(1, tax));
    ok(res.sum.parts.tax > 0 && res.sum.parts.dom >= 0 && res.sum.parts.exports === 0 && (id === 'F' || res.sum.parts.users === 0), 'no downstream loss from prices (chips keep the expected supply-cutoff risk)');
  });
  var r = D.run('C', 0.5, 6, null, 0, { tool: 'subsidy' }); ok(r.sum.parts.dom > 0, 'dearer domestic cars still waste resources'); ok(r.sum.gdpAvg < 0, 'a big subsidy is not free');
  ok(D.gdpBreakdown(r).items.some(function (t) { return /taxes that pay/.test(t); }) && /quarter of a dollar/.test(D.gdpBreakdown(r).note));
  ok(!D.gdpBreakdown(D.run('C', 0.2, 4)).items.some(function (t) { return /taxes that pay/.test(t); }), 'tariff breakdown has no tax line');
});
test('subsidy: learning and security respond to domestic share exactly as under a tariff; scope and money-use options do not apply', function () {
  var r = D.run('C', 0.3, 8, null, 0, { tool: 'subsidy' }); ok(r.sum.peakShare > 0.3 && r.sum.endCost < D.CASES.C.domCost, 'EV learns once the share grows');
  ok(r.years10.some(function (y) { return y.notes.some(function (n) { return n.tag === 'learn'; }); }), 'learning note shows');
  ['E', 'F'].forEach(function (id) {
    var lo = D.run(id, 0.05, 6, null, 0, { tool: 'subsidy' }), hi = D.run(id, 0.8, 6, null, 0, { tool: 'subsidy' });
    ok(hi.sum.shareAvg > lo.sum.shareAvg && hi.stars.security >= lo.stars.security, id + ': security follows share');
    ok(D.run(id, 0, 2).stars.security <= lo.stars.security, id + ': a subsidy never scores worse on security than denial');
  });
  var a = D.run('E', 0.3, 6, 'broad', 0, { tool: 'subsidy', use: 'rebate' }), b = D.run('E', 0.3, 6, 'narrow', 0, { tool: 'subsidy' });
  ok(JSON.stringify(a.years10) === JSON.stringify(b.years10) && a.sum.use === 'keep' && a.scope === 'narrow', 'scope and use are ignored');
});
test('subsidy: no retaliation by default, at any rate, in any case', function () {
  PRODUCT_IDS.forEach(function (id) { [0.05, 0.6, 2].forEach(function (r) {
    var res = D.run(id, r, 8, null, 0, { tool: 'subsidy' }); ok(!res.sum.retaliated && res.years10.every(function (y) { return y.farmLoss === 0 && y.intensity === 0; }), id + ' ' + r);
    ok(!/hits back|hit back at/.test(D.whatHappened(id, res).more.join(' ').replace(/can answer with extra duties/, '')), 'text does not claim retaliation');
  }); });
  ok(/countervailing duties/.test(D.caveat('A', 'subsidy')) && /Retaliation is not modelled/.test(D.caveat('A', 'subsidy')), 'one-line caveat');
  ok(/Eastmark subsidises its own carmakers/.test(D.caveat('C', 'subsidy')) && !/Eastmark subsidises/.test(D.caveat('D', 'subsidy')), 'case C note');
  ok(/countervailing/.test(D.whatHappened('C', D.run('C', 0.15, 6, null, 0, { tool: 'subsidy' })).more.join(' ')));
});
test('buy-domestic rule (armor plate): only navy purchases change; no tariff, no retaliation, no other steel buyer; the navy pays the domestic premium', function () {
  altRuns('procure', function (id, r, y, res) {
    ok(res.opts.tool === 'procure' && res.sum.tool === 'procure');
    var nav = D.run('E', 0, 2);
    res.yearsAll.forEach(function (yy, k) {
      near(yy.shelfImport, D.chain('E', 0, yy.year).shelf, 1e-6);   // imports still cost what they did: nothing is taxed
      ok(yy.treasury === 0 && yy.farmLoss === 0 && yy.downJobs === 0 && !yy.retaliating && yy.famExtra >= 0, 'no tariff, retaliation or steel-user harm');
      ok(yy.p >= nav.yearsAll[k].p - 1e-6, 'the navy pays at least what it paid before');
    });
  });
  var r = D.run('E', 0.6, 6, null, 0, { tool: 'procure' });
  ok(r.sum.peakShare >= 0.55 && r.sum.peakShare <= 0.6 + 1e-9, 'domestic share reaches the share the rule asks for, no more: ' + r.sum.peakShare);
  ok(r.years10[2].share > D.baseline('E').share + 0.3, 'factories grow under the rule');
  var br = D.run('E', 0.6, 6, 'broad', 0, { tool: 'procure' }); ok(JSON.stringify(br.years10) === JSON.stringify(r.years10), 'scope (all steel) does not apply');
  var broadTariff = D.run('E', 0.2, 6, 'broad'); ok(broadTariff.sum.maxDown > 1000 && r.sum.maxDown === 0, 'a broad tariff hurts steel users; the rule does not');
  ok(r.years10.some(function (y) { return y.p > D.run('E', 0, 2).years10[0].p + 1; }) && r.sum.famAvg > 0, 'the navy pays a premium, taxpayers carry it');
  ok(r.sum.parts.tax > 0 && r.sum.parts.exports === 0 && r.sum.parts.users === 0, 'excess burden on the extra navy bill, no other losses');
  ok(r.years10[7].share < r.years10[5].share, 'when the rule ends the mandated share falls away');
  ok(D.run('E', 1, 6, null, 0, { tool: 'procure' }).sum.peakShare <= 0.95 + 1e-9);
  ok(/outside most trade rules/.test(D.whatHappened('E', r).more.join(' ')) && /domestic plate/.test(D.treasuryText('E', r)) && /Nobody else who buys steel/.test(D.treasuryText('E', r)));
});
test('no NaN, undefined, -0 or [object in any text or number: every case x tool x rates x years x leads x phase-down', function () {
  PRODUCT_IDS.forEach(function (id) { ['subsidy', 'procure'].forEach(function (tool) {
    if (tool === 'procure' && id !== 'E') return;
    [0, 0.05, 0.15, 0.5, 1, 2].forEach(function (rate) { if (tool === 'procure' && rate > 1) return; [2, 6, 8].forEach(function (yrs) { [0, 2].forEach(function (lead) { [false, true].forEach(function (tp) {
      var res = D.run(id, rate, yrs, null, lead, { tool: tool, taper: tp }), cmp = D.compare(id, rate, yrs, null, lead, { tool: tool, taper: tp });
      var wh = D.whatHappened(id, res), gb = D.gdpBreakdown(res), cr = D.tollCredit(id, cmp.you, cmp.toll);
      var txt = [wh.headline].concat(wh.more, [D.treasuryText(id, res), D.makerGainText(id, res), D.profToolNote(res), D.gdpText(res), gb.note], gb.items, [D.tollLine(1, cr, 1, tool), D.tollLine(-1, cr, 2, tool)], cr.map(function (o) { return o.fact + o.quip; }));
      res.yearsAll.forEach(function (y) { y.notes.forEach(function (n) { txt.push(n.text); }); Object.keys(y).forEach(function (k) { if (typeof y[k] === 'number') ok(isFinite(y[k]) && !(y[k] === 0 && 1 / y[k] < 0), id + tool + ' ' + k + ' ' + y[k]); }); });
      txt.forEach(function (t) { ok(typeof t === 'string' && !BADTXT.test(t), id + ' ' + tool + ' ' + rate + 'x' + yrs + ' lead ' + lead + ': ' + t); });
      Object.keys(res.sum).forEach(function (k) { if (typeof res.sum[k] === 'number') ok(isFinite(res.sum[k]) && !(res.sum[k] === 0 && 1 / res.sum[k] < 0), id + tool + ' sum.' + k + ' ' + res.sum[k]); });
    }); }); }); });
  }); });
});
test('bestPlay is unchanged (tariffs only); bestPlayAll searches every tool and reports whether one beats the best tariff', function () {
  D.ORDER.forEach(function (id) {
    var b = D.bestPlay(id), all = D.bestPlayAll(id);
    ok(b.rate === all.tariff.rate && b.years === all.tariff.years && b.stars.total === all.tariff.stars.total && b.tool === 'tariff', id + ': same best tariff');
    ok(all.beats.subsidy === (!!all.subsidy && all.subsidy.stars.total > all.tariff.stars.total), id);
    ok(id === 'G' ? all.subsidy === null : !!all.subsidy, id + ': subsidy search'); ok(id === 'E' ? !!all.procure && all.procure.rate <= 1 : all.procure === null, id + ': buy-domestic search only on E');
    ok(typeof all.overall === 'string' && D.TOOLS.indexOf(all.overall) >= 0);
  });
  ok(D.bestPlay('C', null, 'subsidy').tool === 'subsidy' && D.bestPlay('E', null, 'procure').tool === 'procure', 'a tool can be asked for explicitly');
  ok(D.bestPlay('C').tool === 'tariff');
});
test('Tollbridge and the professor: new lines when a subsidy or buy-domestic plan beats his, in his voice; the professor explains why economists like them', function () {
  var sub = D.tollLine(1, [], 0, 'subsidy') + D.tollLine(1, [], 1, 'subsidy'), pro = D.tollLine(1, [], 0, 'procure'), std = D.tollLine(1, [], 0);
  ok(sub !== std && pro !== std && /subsidy|check|mills/i.test(sub) && /navy|plate/i.test(pro), 'tool-specific won lines');
  ok(D.tollLine(1, [], 0, 'tariff') === std && D.tollLine(-1, [], 0, 'subsidy') === D.tollLine(-1, [], 0), 'lost and tied lines are as before');
  ok(/made here/i.test(sub) && /credit|name|scissors|announcement|ribbon|photograph/i.test(sub + pro), 'showman who wants credit');
  ['Sad!', 'folks', 'very unfair', 'Tremendous', 'believe me', 'Nobody does it better', 'big, beautiful', 'never lose'].forEach(function (w) { ok((sub + pro).toLowerCase().indexOf(w.toLowerCase()) < 0, w); });
  var r = D.run('C', 0.15, 6, null, 0, { tool: 'subsidy' }), pn = D.profToolNote(r);
  ok(/subsidy for a young industry/.test(pn) && /buy-domestic rule for defense/.test(pn) && /without taxing every buyer/.test(pn) && /tax bill is real/.test(pn), pn);
  ok(D.profToolNote(D.run('C', 0.15, 6)) === '' && D.profToolNote(D.run('C', 0, 2, null, 0, { tool: 'subsidy' })) === '', 'only for the new tools');
  var tk = D.takeaway([{ id: 'C', you: r, toll: D.compare('C', 0.15, 6).toll }]); ok(tk.lines.some(function (l) { return /a subsidy/.test(l) && /tax bill is real/.test(l); }));
});

// ---- threaten first: additive; a deal path and a late-tariff path scored by their chances
var THREAT_IDS = ['A', 'B', 'C', 'D', 'F'];
test('threat is off by default and additive: no opt, threat false and threat on a denied petition all equal the plain run', function () {
  D.ORDER.forEach(function (id) {
    var a = JSON.stringify(D.run(id, 0.2, 4)), b = JSON.stringify(D.run(id, 0.2, 4, null, 0, { threat: false })), c = JSON.stringify(D.run(id, 0.2, 4, null, 0, { tool: 'tariff', threat: false }));
    ok(a === b && a === c, id + ': threat false changes nothing');
    ok(JSON.stringify(D.run(id, 0, 2, null, 0, { threat: true })) === JSON.stringify(D.run(id, 0, 2)), id + ': a threat of nothing is no threat');
  });
  ok(JSON.stringify(D.compare('C', 0.2, 4).toll) === JSON.stringify(D.run('C', 0.6, 8, null)), 'the President stays a 60% tariff for 8 years, no threat');
});
test('threat applies to the tariff tool in A, B, C, D, F only: hidden for E, G, subsidy and buy-domestic', function () {
  THREAT_IDS.forEach(function (id) { ok(D.threatOk(id, 'tariff') && !D.threatOk(id, 'subsidy'), id); });
  ok(!D.threatOk('E', 'tariff') && !D.threatOk('G', 'tariff') && !D.threatOk('E', 'procure'));
  ['E', 'G'].forEach(function (id) { ok(JSON.stringify(D.run(id, 0.3, 4, null, 0, { threat: true })) === JSON.stringify(D.run(id, 0.3, 4)), id + ': ignored'); });
  THREAT_IDS.forEach(function (id) { ok(JSON.stringify(D.run(id, 0.3, 4, null, 0, { tool: 'subsidy', threat: true })) === JSON.stringify(D.run(id, 0.3, 4, null, 0, { tool: 'subsidy' })), id + ' subsidy'); });
  ok(D.bestPlayAll('E').threat === null && D.bestPlayAll('G').threat === null && !!D.bestPlayAll('A').threat);
});
test('threat: expected value is linear in the chance of a deal', function () {
  THREAT_IDS.forEach(function (id) { [0.1, 0.4].forEach(function (rate) {
    var f = function (p) { return D.run(id, rate, 4, null, 0, { threat: true, threatP: p }); }, r0 = f(0), r5 = f(0.5), r1 = f(1);
    ['econAvg', 'jobsAvg', 'famAvg', 'treasuryPerFamAvg', 'shareAvg', 'makerGainAvg', 'gdpAvg'].forEach(function (k) {
      near(r5.sum[k], (r0.sum[k] + r1.sum[k]) / 2, 1e-9 * Math.max(1, Math.abs(r0.sum[k]), Math.abs(r1.sum[k])));
      near(f(0.25).sum[k], 0.75 * r0.sum[k] + 0.25 * r1.sum[k], 1e-9 * Math.max(1, Math.abs(r0.sum[k]), Math.abs(r1.sum[k])));
    });
  }); });
});
test('threat: the deal path has no tariff revenue and no protected-industry gain; it matches no tariff plus the export gain and the chill', function () {
  THREAT_IDS.forEach(function (id) {
    var r = D.run(id, 0.4, 6, null, 0, { threat: true, threatP: 1 }), no = D.run(id, 0, 2), T = D.THREAT;
    ok(r.sum.treasuryPerFamAvg === 0 && r.sum.treasuryTotalB === 0 && r.sum.makerGainAvg === 0 && r.sum.famAvg === 0, id + ': no revenue, no maker gain, no family cost');
    near(r.sum.shareAvg, no.sum.shareAvg, 1e-12); near(r.sum.peakShare, no.sum.peakShare, 1e-12);
    var gain = T.delivery * T.promise * D.CASES[id].retal.jobs * T.dealYears / D.HORIZON;
    near(r.sum.jobsAvg - no.sum.jobsAvg, gain, 1e-9 * Math.max(1, gain));
    near(r.sum.econAvg - no.sum.econAvg, r.threat.chill / D.HORIZON - gain * D.CASES[id].retal.jobValue / 1e6, 1e-6 * Math.max(1, r.threat.chill));
    ok(r.sum.parts.exports === no.sum.parts.exports && r.sum.parts.users === no.sum.parts.users, id + ': no retaliation or downstream harm');
  });
});
test('threat: the no-deal path equals the announced tariff one year late (lead = 1) plus the investment chill', function () {
  THREAT_IDS.forEach(function (id) { [[0.1, 4, false], [0.3, 6, true], [0.6, 8, false]].forEach(function (q) {
    var o = { taper: q[2] }, r = D.run(id, q[0], q[1], null, 0, { threat: true, threatP: 0, taper: q[2] }), l1 = D.run(id, q[0], q[1], null, 1, o);
    near(r.sum.econAvg - l1.sum.econAvg, r.threat.chill / D.HORIZON, 1e-9 * Math.max(1, r.threat.chill));
    ['jobsAvg', 'famAvg', 'treasuryPerFamAvg', 'shareAvg', 'makerGainAvg', 'peakShare', 'shareEnd'].forEach(function (k) { near(r.sum[k], l1.sum[k], 1e-12 * Math.max(1, Math.abs(l1.sum[k]))); });
    ok(r.lead === 1 && r.years10.length === 10 && r.sum.retaliated === l1.sum.retaliated, id);
    r.years10.forEach(function (y, i) { if (i > 0) near(y.econ, l1.years10[i].econ, 1e-9 * Math.max(1, Math.abs(y.econ))); });
    near(r.years10[0].econ, l1.years10[0].econ + r.threat.chill, 1e-9 * Math.max(1, r.threat.chill)); ok(r.threat.chill > 0);
  }); });
});
test('threat: the chance of a deal rises with the rate up to a cap, is small for tiny rates, never above 50%, and a threat is not a free win', function () {
  THREAT_IDS.forEach(function (id) {
    var prev = 0; D.RATES.forEach(function (r) { if (r === 0) return; var p = D.threatChance(id, r); ok(p >= prev - 1e-9 && p > 0 && p <= D.THREAT.maxChance + 1e-9 && p === Math.round(p * 100) / 100, id + ' ' + r + ' ' + p); prev = p; });
    ok(D.threatChance(id, 0.05) < 0.5 * D.threatChance(id, 0.3), id + ': tiny threats settle less often'); ok(D.threatChance(id, 0.3) === D.threatChance(id, 2), id + ': capped');
    var t = D.run(id, 0.4, 8, null, 0, { threat: true }); ok(t.threat.p < 1 && t.sum.parts.chill > 0, id + ': the chill is a real cost even when a deal comes');
  });
  ok(D.threatChance('A', 0.3) > D.threatChance('D', 0.3), 'a partner that sells more here has more to lose');
  ok(D.THREAT.delivery >= 0.5 && D.THREAT.delivery <= 0.6 && D.THREAT.dealYears >= 2);
  // a failed threat is worse than not threatening at all: the same tariff, a year late, plus the chill
  var bad = D.run('B', 0.3, 6, null, 0, { threat: true, threatP: 0 }); ok(bad.sum.econAvg > D.run('B', 0.3, 6, null, 1).sum.econAvg);
});
test('threat: text names the chance and the delivery, says the tariff comes a year late, cites history, no bad text anywhere', function () {
  THREAT_IDS.forEach(function (id) { [0.05, 0.15, 0.3, 0.6, 1, 2].forEach(function (rate) { [2, 4, 8].forEach(function (yrs) { [false, true].forEach(function (tp) { ['keep', 'rebate'].forEach(function (use) {
    var res = D.run(id, rate, yrs, null, 0, { threat: true, taper: tp, use: use }), cmp = D.compare(id, rate, yrs, null, 0, { threat: true, taper: tp, use: use }), wh = D.whatHappened(id, res), gb = D.gdpBreakdown(res), cr = D.tollCredit(id, cmp.you, cmp.toll), d = cmp.you.stars.total - cmp.toll.stars.total;
    var txt = [wh.headline].concat(wh.more, [D.treasuryText(id, res), D.makerGainText(id, res), D.profThreatNote(res), D.gdpText(res), gb.note], gb.items, [D.tollThreatLines(id, 1, 1), D.tollThreatLines(id, d, 2), D.tollThreatLines(id, -1, 3), D.tollLine(d, cr, 1)], cr.map(function (o) { return o.fact + o.quip; }));
    var p = Math.round(res.threat.p * 100);
    ok(wh.headline === 'You threatened a ' + Math.round(rate * 100) + '% tariff. Expected result counts a ' + p + '% chance Eastmark makes a deal (it delivers about half of what it promises) and a ' + (100 - p) + '% chance you impose the tariff a year late.', wh.headline);
    ok(/Phase One/.test(wh.more.join(' ')) && /Caldara/.test(wh.more.join(' ')) && /loses force/.test(wh.more.join(' ')) && /no tariff|never imposed/.test(wh.more[0]));
    ok(/nothing/.test(D.treasuryText(id, res)) && /Expected over both/.test(D.treasuryText(id, res)));
    res.yearsAll.forEach(function (y) { y.notes.forEach(function (n) { txt.push(n.text); }); Object.keys(y).forEach(function (k) { if (typeof y[k] === 'number') ok(isFinite(y[k]) && !(y[k] === 0 && 1 / y[k] < 0), id + ' ' + k); }); });
    txt.forEach(function (t) { ok(typeof t === 'string' && !BADTXT.test(t), id + ' ' + rate + 'x' + yrs + ': ' + t); });
    Object.keys(res.sum).forEach(function (k) { if (typeof res.sum[k] === 'number') ok(isFinite(res.sum[k]) && !(res.sum[k] === 0 && 1 / res.sum[k] < 0), id + ' sum.' + k + ' ' + res.sum[k]); });
    Object.keys(res.sum.parts).forEach(function (k) { ok(isFinite(res.sum.parts[k]) && !(res.sum.parts[k] === 0 && 1 / res.sum.parts[k] < 0), id + ' parts.' + k); });
    ok(res.stars.total >= 0 && res.stars.total <= res.stars.max);
  }); }); }); }); });
});
test('Tollbridge and the professor: threat lines exist, are in his voice (credit, the deal table), and carry no catchphrases', function () {
  var all = [1, 0, -1].map(function (d) { return D.tollThreatLines('A', d, 1); }).concat(D.tollThreatLines('D', 1, 1)), joined = all.join(' ');
  all.forEach(function (t) { var n = t.split(/\.\s+/).length; ok(n >= 2 && n <= 3, 'two to three lines: ' + t); });
  ok(/credit/.test(all[0]) && /table/.test(joined) && /Planes were my table/.test(D.tollThreatLines('D', 1, 1)) && !/Planes were my table/.test(all[0]), 'method, credit, planes table');
  ok(all[0] !== all[1] && all[1] !== all[2], 'he reacts to the result like a competitor');
  ['Sad!', 'folks', 'very unfair', 'Tremendous', 'believe me', 'Nobody does it better', 'big, beautiful', 'never lose'].forEach(function (w) { ok(joined.toLowerCase().indexOf(w.toLowerCase()) < 0, w); });
  var pn = D.profThreatNote(D.run('D', 0.3, 4, null, 0, { threat: true }));
  ok(/win concessions/.test(pn) && /uncertain/.test(pn) && /deliver less/.test(pn) && /tariff comes anyway/.test(pn) && !BADTXT.test(pn), pn);
  ok(D.profThreatNote(D.run('D', 0.3, 4)) === '' && D.profThreatNote(D.run('D', 0, 2, null, 0, { threat: true })) === '');
  var tk = D.takeaway([{ id: 'D', you: D.run('D', 0.3, 4, null, 0, { threat: true }), toll: D.compare('D', 0.3, 4).toll }]); ok(tk.lines.some(function (l) { return /threatened first/.test(l); }));
});
test('bestPlayAll reports threat plays on their own and leaves bestPlay and the advice alone', function () {
  D.ORDER.forEach(function (id) {
    var b = D.bestPlay(id), all = D.bestPlayAll(id), th = all.threat;
    ok(b.rate === all.tariff.rate && b.years === all.tariff.years && all.overall !== 'threat', id + ': plain best unchanged');
    if (!D.threatOk(id, 'tariff')) { ok(th === null && all.beats.threat === false, id); return; }
    ok(th.rate > 0 && th.p === D.run(id, th.rate, th.years, null, 0, { threat: true }).threat.p && th.stars.total === D.run(id, th.rate, th.years, null, 0, { threat: true }).stars.total, id + ': best threat play is a real play');
    ok(all.beats.threat === (th.stars.total > all.tariff.stars.total), id);
  });
});
test('sweatpants: the market is the same size the families pay for (famUnits x households)', function () {
  var c = D.CASES.A; near(c.market, c.famUnits * D.HOUSEHOLDS, 1);
});
test('sweatpants: denying is best for both the tariff and the subsidy, and the advice still says deny', function () {
  var b = D.bestPlayAll('A');
  ok(b.tariff.rate === 0 && b.tariff.stars.total === 9, 'tariff best ' + b.tariff.rate);
  ok(b.subsidy.rate === 0 && b.subsidy.stars.total === 9, 'subsidy best ' + b.subsidy.rate);
  ok(D.CASES.A.advice.rate === 0 && b.beats.subsidy === false);
  ok(D.run('A', 0.6, 8).stars.total <= 4, 'Tollbridge stays low');
});
test('sweatpants: a big or long subsidy scores below denying, and a larger one is never better than a smaller', function () {
  var t = function (r, y) { return D.run('A', r, y, null, 0, { tool: 'subsidy' }).stars.total; };
  ok(t(1, 8) <= 7 && t(0.6, 8) <= 7 && t(0.4, 4) <= 8, 'big subsidies lose stars: ' + [t(1, 8), t(0.6, 8), t(0.4, 4)]);
  ok(t(1, 8) <= t(0.4, 4) && t(0.4, 4) <= t(0.1, 2) && t(0.1, 2) <= 9);
});
test('cost per job: sane for a subsidy, absent for no policy, and the jobs-gone sentence appears when jobs end fast', function () {
  var r = D.run('A', 1, 8, null, 0, { tool: 'subsidy' }), k = D.costPerJob('A', r);
  ok(k && k.perJob >= 20000 && k.perJob <= 150000, 'cost per job ' + (k && k.perJob));
  ok(k.jobYears > 1000 && k.gone >= 1 && k.gone <= 3, 'gone ' + k.gone);
  var t = D.costPerJobText('A', r); ok(/tax money/.test(t) && /within \d+ years of the end, they were gone/.test(t) && t.indexOf('!') < 0, t);
  ok(D.costPerJob('A', D.run('A', 0, 2)) === null && D.costPerJobText('A', D.run('A', 0, 2)) === '');
  ok(D.costPerJob('G', D.run('G', 0.2, 4)) === null);
  var tar = D.costPerJob('A', D.run('A', 0.6, 8)); ok(tar && tar.perJob > k.perJob, 'a tariff costs more per job than the subsidy here');
});
test('jobs a policy made that vanish are charged to the economy once they go', function () {
  var r = D.run('A', 0.4, 4, null, 0, { tool: 'subsidy' }), Y = r.years10, fell = -1;
  for (var i = 1; i < Y.length; i++) if (Y[i].domJobs < Y[i - 1].domJobs - 100) { fell = i; break; }
  ok(fell > 0 && Y[fell].parts.ended > 0, 'a charge in the year jobs fall');
  ok(Y[0].parts.ended === 0 && Y[fell].econ > Y[fell - 1].econ, 'the economy loss rises when they go');
  ok(r.sum.parts.ended > 0 && D.run('A', 0, 2).sum.parts.ended === 0, 'none without a policy');
});
tests.forEach(function (t) { try { t.fn(); } catch (e) { fails++; console.log('FAIL ' + t.name + ': ' + e.message); } });
if (fails) { process.exit(1); } else console.log('ok ' + tests.length + ' tests');
