// Customs House: the six promises and how they are stamped. Pure, no DOM.
var Promises = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var KEYS = P.PRODUCT_KEYS;
  var IDS = ['foreignPays', 'jobsBack', 'factoriesHome', 'theyFold', 'standAlone', 'treasuryBillions'];

  function sum(R, fn) { var s = 0; R.forEach(function (r) { s += fn(r); }); return s; }
  function mean(R, fn) { return R.length ? sum(R, fn) / R.length : 0; }
  function stamp(v, kept, partly) { return v >= kept ? 'kept' : v >= partly ? 'partly' : 'broken'; }
  function untried(id, numbers) { return { id: id, stamp: 'untried', value: null, numbers: numbers }; }

  function foreignPays(R) {
    var rev = sum(R, function (r) { return r.actual.revenue; });
    if (rev <= 0) return untried('foreignPays', { foreignCents: 0 });
    var v = sum(R, function (r) { return r.actual.foreign; }) / rev;
    return { id: 'foreignPays', stamp: stamp(v, 0.5, 0.25), value: v, numbers: { foreignCents: v * 100 } };
  }

  function anyRate(r) { return KEYS.some(function (k) { return r.policy[k].rate > 0; }); }

  function jobsBack(R) {
    var S = R.filter(anyRate);
    if (!S.length) return untried('jobsBack', { steelJobs: 0, carJobs: 0, shopJobs: 0, netJobs: 0, costPerJob: null });
    var net = mean(S, function (r) {
      return KEYS.reduce(function (s, k) { return s + r.effect.jobs[k]; }, 0) + r.effect.jobs.farm + r.economy.shopJobs;
    });
    var cpj = null;
    S.forEach(function (r) { if (r.pricePerJob.steel != null) cpj = r.pricePerJob.steel; });
    return { id: 'jobsBack', stamp: net > 0.5 ? 'kept' : net >= -0.5 ? 'partly' : 'broken', value: net,
      numbers: { steelJobs: mean(S, function (r) { return r.effect.jobs.steel; }) * 1000,
        carJobs: mean(S, function (r) { return r.effect.jobs.cars; }) * 1000,
        shopJobs: mean(S, function (r) { return r.economy.shopJobs; }) * 1000, netJobs: net * 1000, costPerJob: cpj } };
  }

  function factoriesHome(R) {
    var S = R.filter(anyRate);
    if (!S.length) return untried('factoriesHome', { homeJobs: 0, otherPct: 0, costPerJob: null });
    var last = S[S.length - 1], protectedKeys = KEYS.filter(function (k) { return R.some(function (r) { return r.policy[k].rate > 0; }); });
    var home = 0, cost = 0, lost = 0, other = 0;
    protectedKeys.forEach(function (k) {
      home += last.effect.jobs[k];
      cost += last.effect.prodCost[k] - P.PASS_THROUGH * last.actual.prod[k].revenue;
    });
    R.forEach(function (r) {
      KEYS.forEach(function (k) {
        if (!(r.policy[k].extra > 0)) return;
        var w = P.PRODUCTS[k].spend, a = r.actual.prod[k], n = r.noTariff.prod[k];
        lost += w * (n.qE - a.qE);
        other += w * (a.qO - n.qO);
      });
    });
    return { id: 'factoriesHome', stamp: stamp(home, 1.0, 0.25), value: home,
      numbers: { homeJobs: home * 1000, otherPct: lost > 1e-6 ? Math.max(0, other / lost) * 100 : 0,
        costPerJob: home > 0.2 ? cost * P.HOUSEHOLDS / (home * 1000) : null } };
  }

  function standAlone(R) {
    if (!R.some(function (r) { return r.policy.electronics.rate > 0; })) {
      return untried('standAlone', { elecJobs: 0, homePricePct: 0, steelJobs: 0 });
    }
    var f = R[R.length - 1], e = f.actual.prod.electronics, jobs = f.effect.jobs.electronics;
    var st = f.policy.electronics.rate === 0 ? (e.grown && jobs > 0.1 ? 'kept' : 'broken') : 'partly';
    return { id: 'standAlone', stamp: st, value: jobs,
      numbers: { elecJobs: jobs * 1000, homePricePct: (e.PD - 1) * 100, steelJobs: f.effect.jobs.steel * 1000 } };
  }

  function theyFold(R, flags) {
    var retal = R.some(function (r) { return r.actual.retal; });
    if (!flags.standoff && !retal) return untried('theyFold', { farmLossPct: 0, aidB: 0 });
    return { id: 'theyFold', stamp: flags.deal ? 'partly' : 'broken', value: flags.deal ? 1 : 0,
      numbers: { farmLossPct: mean(R, function (r) { return r.actual.farmLoss; }) / P.GRAIN_EXPORT * 100,
        aidB: sum(R, function (r) { return r.money.aidB; }) } };
  }

  function treasuryBillions(R) {
    var gross = sum(R, function (r) { return r.money.revenueB; });
    var net = sum(R, function (r) { return r.money.netB; }), refund = sum(R, function (r) { return r.money.refundB; });
    var rebate = sum(R, function (r) { return r.money.rebateB; });
    if (gross <= 0) return untried('treasuryBillions', { grossB: 0, netB: 0, refundB: 0, rebateB: 0 });
    var v = net / gross;
    return { id: 'treasuryBillions', stamp: stamp(v, 0.75, 0.25), value: v, numbers: { grossB: gross, netB: net, refundB: refund, rebateB: rebate } };
  }

  var JUDGES = { foreignPays: foreignPays, jobsBack: jobsBack, factoriesHome: factoriesHome, theyFold: theyFold, standAlone: standAlone, treasuryBillions: treasuryBillions };

  function judge(id, reports, flags) { return JUDGES[id](reports || [], flags || {}); }

  function ledger(game) {
    return IDS.map(function (id) { return judge(id, game.sim.history, game.flags); });
  }

  return { IDS: IDS, judge: judge, ledger: ledger };
})();
if (typeof module !== 'undefined') module.exports = Promises;
