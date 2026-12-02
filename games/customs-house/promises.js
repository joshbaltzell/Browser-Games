// Customs House: the five promises and how they are stamped. Pure, no DOM.
var Promises = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var KEYS = P.PRODUCT_KEYS;
  var IDS = ['foreignPays', 'jobsBack', 'factoriesHome', 'theyFold', 'treasuryBillions'];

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

  function jobsBack(R) {
    var S = R.filter(function (r) { return r.policy.steel.rate > 0; });
    if (!S.length) return untried('jobsBack', { steelJobs: 0, carJobs: 0, costPerJob: null });
    var gained = mean(S, function (r) { return r.effect.jobs.steel; });
    var net = mean(S, function (r) { return r.effect.jobs.steel + r.effect.jobs.cars; });
    var cpj = null;
    S.forEach(function (r) { if (r.costPerSteelJob != null) cpj = r.costPerSteelJob; });
    var st = gained > 0.2 ? (net >= 0 ? 'kept' : 'partly') : 'broken';
    return { id: 'jobsBack', stamp: st, value: net,
      numbers: { steelJobs: gained * 1000, carJobs: mean(S, function (r) { return r.effect.jobs.cars; }) * 1000, costPerJob: cpj } };
  }

  function factoriesHome(R) {
    var lost = 0, home = 0, other = 0;
    R.forEach(function (r) {
      KEYS.forEach(function (k) {
        if (r.policy[k].target !== 'east' || !(r.policy[k].rate > 0)) return;
        var w = P.PRODUCTS[k].spend, a = r.actual.prod[k], n = r.noTariff.prod[k];
        lost += w * (n.qE - a.qE);
        home += w * (a.qD - n.qD);
        other += w * (a.qO - n.qO);
      });
    });
    if (lost <= 1e-6) return untried('factoriesHome', { homePct: 0, otherPct: 0 });
    var v = home / lost;
    return { id: 'factoriesHome', stamp: stamp(v, 0.5, 0.2), value: v,
      numbers: { homePct: Math.max(0, v) * 100, otherPct: Math.max(0, other / lost) * 100 } };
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
    if (gross <= 0) return untried('treasuryBillions', { grossB: 0, netB: 0, refundB: 0 });
    var v = net / gross;
    return { id: 'treasuryBillions', stamp: stamp(v, 0.75, 0.25), value: v, numbers: { grossB: gross, netB: net, refundB: refund } };
  }

  var JUDGES = { foreignPays: foreignPays, jobsBack: jobsBack, factoriesHome: factoriesHome, theyFold: theyFold, treasuryBillions: treasuryBillions };

  function judge(id, reports, flags) { return JUDGES[id](reports || [], flags || {}); }

  function ledger(game) {
    return IDS.map(function (id) { return judge(id, game.sim.history, game.flags); });
  }

  return { IDS: IDS, judge: judge, ledger: ledger };
})();
if (typeof module !== 'undefined') module.exports = Promises;
