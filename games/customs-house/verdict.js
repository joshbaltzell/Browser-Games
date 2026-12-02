// Customs House: the consensus grade and the five economists' grades. Pure, no DOM.
var Verdict = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var Sim = (typeof globalThis.Sim !== 'undefined') ? globalThis.Sim : require('./sim.js');
  var KEYS = P.PRODUCT_KEYS;

  function grade(score) { return score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 65 ? 'C' : score >= 50 ? 'D' : 'F'; }

  function mean(arr, f) { var s = 0; arr.forEach(function (r) { s += f(r); }); return s / arr.length; }
  function anyRate(pol) { return KEYS.some(function (k) { return pol[k].rate > 0; }); }

  function metrics(game) {
    var h = game.sim.history, n = h.length || 1, t = game.sim.totals;
    var m = {};
    m.costPct = mean(h, function (r) { return r.effect.cost; }) / P.AVG_INCOME * 100;
    m.shopperPct = mean(h, function (r) { return r.households.shopper.tariffPart; }) / P.HOUSEHOLDS_DEF.shopper.income * 100;
    m.retalYears = h.filter(function (r) { return r.actual.retal; }).length;
    m.protectedYears = h.filter(function (r) { return anyRate(r.policy); }).length;
    m.steelMin = Math.min.apply(null, h.map(function (r) { return r.actual.prod.steel.jobs; }));
    m.steelEnd = h[h.length - 1].actual.prod.steel.jobs;
    var mfgBase = 0; KEYS.forEach(function (k) { mfgBase += P.PRODUCTS[k].jobs; });
    m.worstMfg = Math.min.apply(null, h.map(function (r) { return r.actual.mfgJobs; })) - mfgBase;
    m.farmLossMean = mean(h, function (r) { return r.actual.farmLoss; });
    m.revTotal = 0; m.aidTotal = 0; m.refundTotal = 0;
    h.forEach(function (r) { m.revTotal += r.actual.revenue; m.aidTotal += r.aid; m.refundTotal += r.refund; });
    m.netRev = (m.revTotal - m.aidTotal - m.refundTotal) / n;
    m.avgEastY4 = h[3] ? Sim.avgEastTariff(h[3].policy) : 0;
    m.changes = game.changes;
    m.deal = !!game.flags.deal;
    m.avgTariffCostPerHH = mean(h, function (r) { return r.effect.cost; });
    m.maxSteelJobsSaved = Math.max.apply(null, h.map(function (r) { return r.effect.jobs.steel; })) * 1000;
    m.costPerSteelJob = null;
    h.forEach(function (r) { if (r.costPerSteelJob != null) m.costPerSteelJob = r.costPerSteelJob; });
    m.worstCarJobs = Math.min.apply(null, h.map(function (r) { return r.effect.jobs.cars; })) * 1000;
    m.netTreasuryB = t.revenueB - t.aidB - t.refundB;
    return m;
  }

  // terms: [[key, signed contribution], ...] after the base score
  function score(base, terms, zeroKey) {
    var total = base, best = null, bestAbs = 0;
    terms.forEach(function (t) {
      total += t[1];
      if (Math.abs(t[1]) > bestAbs) { bestAbs = Math.abs(t[1]); best = t[0]; }
    });
    total = Math.max(0, Math.min(100, total));
    return { score: total, grade: grade(total), reasonKey: best || zeroKey };
  }

  function judge(game) {
    var m = metrics(game);
    var consensus = score(100, [
      ['cost', -15 * (m.costPct + m.shopperPct) / 2],
      ['retal', -3 * m.retalYears],
      ['protection', -2 * m.protectedYears]], 'clean');
    var panel = {
      freeTrader: score(100, [
        ['cost', -20 * m.costPct], ['retal', -5 * m.retalYears], ['protection', -3 * m.protectedYears]], 'clean'),
      strategist: score(60, [
        ['steelSecure', (m.steelEnd >= 60 && m.steelMin >= 57) ? 25 : 0],
        ['deal', m.deal ? 15 : 0],
        ['tooCostly', m.costPct > 4 ? -10 : 0],
        ['retal', m.retalYears >= 3 ? -10 : 0]], 'noIndustry'),
      labor: score(100, [
        ['layoffs', 2 * Math.min(0, m.worstMfg)],
        ['steelTown', 3 * Math.min(0, m.steelMin - 60)],
        ['farm', -0.05 * m.farmLossMean],
        ['squeeze', -6 * m.shopperPct]], 'clean'),
      hawk: score(70, [
        ['revenue', Math.min(20, m.netRev / 50)],
        ['squeeze', -5 * m.shopperPct],
        ['refunds', -20 * m.refundTotal / Math.max(1, m.revTotal)]], 'clean'),
      realist: score(100, [
        ['retal', -6 * m.retalYears],
        ['flipflop', -8 * Math.max(0, m.changes - 2)],
        ['messyUnwind', (m.refundTotal > 0 && m.avgEastY4 > 0.15) ? -10 : 0]], 'clean')
    };
    return { metrics: m, consensus: consensus, panel: panel, presidentMood: m.protectedYears >= 4 ? 'proud' : 'sulk' };
  }

  return { grade: grade, judge: judge };
})();
if (typeof module !== 'undefined') module.exports = Verdict;
