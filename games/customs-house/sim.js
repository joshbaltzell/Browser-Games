// Customs House: one-year economy step, with a shadow no-tariff world. Deterministic, no DOM.
var Sim = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var KEYS = P.PRODUCT_KEYS;

  // Accepts {base, extra} or the legacy {rate, target}; always returns all four fields.
  function norm(p) {
    p = p || {};
    var base, extra;
    if (p.base != null || p.extra != null) {
      base = p.base || 0; extra = p.extra || 0;
      return { base: base, extra: extra, rate: base + extra, target: extra > 0 ? 'east' : (base > 0 ? 'all' : (p.target || 'east')) };
    }
    var r = p.rate || 0, t = p.target === 'all' ? 'all' : 'east';
    return { base: t === 'all' ? r : 0, extra: t === 'all' ? 0 : r, rate: r, target: t };
  }

  function zeroPolicy() {
    var p = {};
    KEYS.forEach(function (k) { p[k] = norm({ base: 0, extra: 0 }); });
    return p;
  }

  function newEcon() {
    var e = { prod: {}, retalYears: 0, grainLost: 0, absorbed: 0 };
    KEYS.forEach(function (k) {
      e.prod[k] = { base: 0, extra: 0, learn: 0, protYears: 0, grown: false, lazy: false, rate: 0, target: 'east', years: 0, D: 0, jobs: P.PRODUCTS[k].jobs, eastBase: P.PRODUCTS[k].east };
    });
    return e;
  }

  function create() {
    return { year: 0, econ: newEcon(), shadow: newEcon(), history: [], totals: { revenueB: 0, aidB: 0, refundB: 0, rebateB: 0 } };
  }

  function ces(ws, ps, s) {
    var i, r;
    if (Math.abs(1 - s) < 1e-6) {
      r = 1;
      for (i = 0; i < ws.length; i++) r *= Math.pow(ps[i], ws[i]);
      return r;
    }
    r = 0;
    for (i = 0; i < ws.length; i++) r += ws[i] * Math.pow(ps[i], 1 - s);
    return Math.pow(r, 1 / (1 - s));
  }

  function stepEconomy(econ, policy, opts) {
    opts = opts || {};
    var out = { prod: {}, cost: 0, revenue: 0, foreign: 0, domExtra: 0, wasted: 0 };
    var steelPc = 1;
    KEYS.forEach(function (key) {
      var b = P.PRODUCTS[key], st = econ.prod[key], pol = norm(policy[key]);
      if (pol.base !== st.base || pol.extra !== st.extra || pol.target !== st.target) st.years = 0;
      st.base = pol.base; st.extra = pol.extra; st.rate = pol.rate; st.target = pol.target; st.years += 1;
      var w = (opts.world && opts.world[key] != null) ? opts.world[key] : 1;
      var tE = st.base + st.extra, tO = st.base;
      var PE = w * (1 + P.PASS_THROUGH * tE), PO = w * (1 + P.PASS_THROUGH * tO);
      var sigma = (P.SIGMA_SR + (P.SIGMA_LR - P.SIGMA_SR) * Math.min(1, (st.years - 1) / (P.SIGMA_YEARS - 1))) * b.sm;
      var sigF = sigma * P.SIGMA_FOREIGN;
      var wE = st.eastBase, wO = 1 - wE;
      var PM = ces([wE, wO], [PE, PO], sigF);
      var aE = wE * Math.pow(PE, -sigF), aO = wO * Math.pow(PO, -sigF);
      var shE = aE / (aE + aO);
      var Dstar = P.DOM_FOLLOW * (PM - 1);
      if (Dstar >= st.D) st.D += (Dstar - st.D) * P.RISE;
      else st.D = Dstar + (st.D - Dstar) * P.STICKY;
      if (b.young) {
        if (tE > 0 || tO > 0) {
          st.protYears += 1;
          if (st.protYears > P.LAZY_AFTER) { st.lazy = true; st.learn = Math.max(0, st.learn - P.LEARN_RATE); }
          else if (st.protYears > P.LEARN_DELAY) st.learn = Math.min(P.LEARN_CAP, st.learn + P.LEARN_RATE);
        } else {
          if (st.protYears > 0 && !st.grown) { st.grown = st.learn >= P.GROWN_AT - 1e-9 && !st.lazy; st.protYears = 0; }
          if (!st.grown) { st.learn *= 0.5; if (st.learn < 0.001) st.learn = 0; }
        }
      }
      var PD = 1 + st.D + (opts.exemptParts ? 0 : b.parts * (PM - 1)) - st.learn;
      if (key === 'cars') PD += P.STEEL_IN_CARS * (steelPc - 1);
      var wD = b.dom, wM = 1 - b.dom;
      var dD = wD * Math.pow(PD, -sigma), dM = wM * Math.pow(PM, -sigma);
      var shD = dD / (dD + dM);
      var Pc = ces([wD, wM], [PD, PM], sigma);
      if (key === 'steel') steelPc = Pc;
      var Q = Math.pow(Pc, -P.ETA);
      var qD = Q * shD, qM = Q * (1 - shD), qE = qM * shE, qO = qM * (1 - shE);
      var target = b.jobs * qD / b.dom;
      if (target > st.jobs) st.jobs += (target - st.jobs) * P.HIRE;
      else st.jobs = target;
      var cost = b.spend * (wD * (PD - 1) + wM * (wE * (PE - 1) + wO * (PO - 1)));
      var revenue = b.spend * w * (tE * qE + tO * qO);
      var foreign = (1 - P.PASS_THROUGH) * revenue;
      var domExtra = b.spend * (PD - 1) * qD;
      var wasted = 0.5 * b.spend * w * P.PASS_THROUGH * (tE * Math.max(0, wM * wE - qE) + tO * Math.max(0, wM * wO - qO));
      out.prod[key] = { PE: PE, PO: PO, PM: PM, PD: PD, Pc: Pc, shD: shD, shE: shE, qD: qD, qE: qE, qO: qO,
        learn: st.learn, grown: st.grown, lazy: st.lazy, jobs: st.jobs, cost: cost, revenue: revenue, foreign: foreign, domExtra: domExtra, wasted: wasted };
      out.cost += cost; out.revenue += revenue; out.foreign += foreign; out.domExtra += domExtra; out.wasted += wasted;
    });
    if (opts.retal) {
      econ.retalYears += 1;
      econ.grainLost = econ.retalYears === 1 ? P.RETAL_CUT1 : P.RETAL_CUT2;
    } else {
      econ.retalYears = 0;
      econ.grainLost *= (1 - P.REGAIN);
      if (econ.grainLost < 0.01) econ.grainLost = 0;
    }
    out.grainLost = econ.grainLost;
    out.retal = !!opts.retal;
    out.farmLoss = P.GRAIN_EXPORT * (P.GRAIN_EAST * econ.grainLost * (1 - P.RESELL) - (opts.grainBonus || 0));
    out.farmIncomeRatio = 1 - out.farmLoss / P.GRAIN_EXPORT;
    out.farmJobs = P.FARM_JOBS * (1 - 0.5 * (1 - out.farmIncomeRatio));
    out.mfgJobs = 0;
    KEYS.forEach(function (k) { out.mfgJobs += out.prod[k].jobs; });
    return out;
  }

  function avgEastTariff(policy) {
    var s = 0;
    KEYS.forEach(function (k) { s += norm(policy[k]).rate; });
    return s / KEYS.length;
  }

  function lockDiversion(state, key) {
    var last = state.history[state.history.length - 1];
    if (last) state.econ.prod[key].eastBase = last.actual.prod[key].shE;
  }

  function status(ratio, prevRatio) {
    var s = ratio >= 1 ? 0 : ratio >= 0.97 ? 1 : ratio >= 0.92 ? 2 : 3;
    if (prevRatio - ratio >= 0.03) s = Math.min(3, s + 1);
    return ['Secure', 'Uneasy', 'At Risk', 'Laid Off'][s];
  }

  function budgetStatus(costPct) {
    return costPct < 2 ? 'Comfortable' : costPct < 4 ? 'Tight' : costPct < 7 ? 'Squeezed' : 'Struggling';
  }

  function dinerStatus(squeeze) {
    return squeeze < 50 ? 'Steady' : squeeze < 500 ? 'Quieter' : squeeze < 1500 ? 'Slow' : 'Empty tables';
  }

  // Deep copy that can be stepped without touching the original; keeps only the last history entry.
  function fork(state) {
    var last = state.history.length ? state.history[state.history.length - 1] : null;
    return {
      year: state.year, econ: JSON.parse(JSON.stringify(state.econ)), shadow: JSON.parse(JSON.stringify(state.shadow)),
      history: last ? [last] : [], totals: JSON.parse(JSON.stringify(state.totals))
    };
  }

  function step(state, policy, opts) {
    opts = opts || {};
    var np = {};
    KEYS.forEach(function (k) { np[k] = norm(policy[k]); });
    policy = np; // reports always carry {base, extra, rate, target}
    var actual = stepEconomy(state.econ, policy, opts);
    var noTariff = stepEconomy(state.shadow, zeroPolicy(), { world: opts.world });
    var prev = state.history.length ? state.history[state.history.length - 1] : null;

    var effect = { cost: actual.cost - noTariff.cost, prodCost: {}, jobs: {}, farmLoss: actual.farmLoss - noTariff.farmLoss };
    KEYS.forEach(function (k) {
      effect.prodCost[k] = actual.prod[k].cost - noTariff.prod[k].cost;
      effect.jobs[k] = actual.prod[k].jobs - noTariff.prod[k].jobs;
    });
    effect.jobs.farm = actual.farmJobs - noTariff.farmJobs;

    var bar = {
      treasury: actual.revenue - actual.foreign,
      homeMakers: Math.max(0, actual.domExtra - noTariff.domExtra),
      wasted: actual.wasted,
      foreignPaid: actual.foreign
    };
    var aid = opts.payAid ? Math.max(0, actual.farmLoss) * P.AID_RATIO : 0;
    var refund = opts.refund || 0;

    var jobRatios = { steel: actual.prod.steel.jobs / P.PRODUCTS.steel.jobs, cars: actual.prod.cars.jobs / P.PRODUCTS.cars.jobs, farm: actual.farmJobs / P.FARM_JOBS };
    var households = {};
    Object.keys(P.HOUSEHOLDS_DEF).forEach(function (hk) {
      var d = P.HOUSEHOLDS_DEF[hk], cost = 0, tariffPart = 0;
      KEYS.forEach(function (k) {
        cost += d.basket[k] * actual.prod[k].cost;
        tariffPart += d.basket[k] * (actual.prod[k].cost - noTariff.prod[k].cost);
      });
      var income = hk === 'farmer' ? d.income * (actual.farmIncomeRatio + aid / P.GRAIN_EXPORT) : d.income;
      var costPct = cost / income * 100;
      var jobRatio = d.job ? jobRatios[d.job] : null;
      var st;
      if (d.job) {
        var prevRatio = 1;
        if (prev && prev.households[hk].jobRatio != null) prevRatio = prev.households[hk].jobRatio;
        st = status(jobRatio, prevRatio);
      } else st = budgetStatus(costPct);
      households[hk] = { income: income, cost: cost, tariffPart: tariffPart, costPct: costPct, jobRatio: jobRatio, status: st };
    });

    var returned = opts.rebate ? Math.max(0, actual.revenue - aid - refund) : 0;
    var squeeze = Math.max(0, effect.cost - returned - bar.homeMakers) + Math.max(0, effect.farmLoss - aid);
    var gap = squeeze - state.econ.absorbed;
    var shopJobs = -gap * P.HOUSEHOLDS * P.REST_JOB_SHARE / P.SPEND_PER_JOB / 1000;
    state.econ.absorbed += gap * P.ADJUST;
    var gparts = { foreign: actual.foreign, lost: -actual.wasted, drag: -P.DRAG * Math.max(0, effect.cost), farm: -Math.max(0, effect.farmLoss) };
    var economy = {
      pulled: effect.cost, returned: returned, homeKept: bar.homeMakers, squeeze: squeeze, shopJobs: shopJobs,
      gdpPct: 100 * (gparts.foreign + gparts.lost + gparts.drag + gparts.farm) / P.AVG_INCOME,
      directPct: 100 * (gparts.foreign + gparts.lost + gparts.farm) / P.AVG_INCOME,
      assumedPct: 100 * gparts.drag / P.AVG_INCOME,
      parts: gparts, dinerStatus: dinerStatus(squeeze)
    };
    var pricePerJob = {};
    KEYS.forEach(function (k) {
      pricePerJob[k] = effect.jobs[k] > 0.2 ? (effect.prodCost[k] - P.PASS_THROUGH * actual.prod[k].revenue) * P.HOUSEHOLDS / (effect.jobs[k] * 1000) : null;
    });

    var f = P.HOUSEHOLDS / 1e9;
    var money = { revenueB: actual.revenue * f, aidB: aid * f, refundB: refund * f, rebateB: returned * f };
    money.netB = money.revenueB - money.aidB - money.refundB - money.rebateB;
    state.totals.rebateB += money.rebateB;
    state.totals.revenueB += money.revenueB;
    state.totals.aidB += money.aidB;
    state.totals.refundB += money.refundB;

    state.year += 1;
    var rep = {
      year: state.year, policy: policy, opts: opts, actual: actual, noTariff: noTariff, effect: effect, bar: bar,
      aid: aid, refund: refund, households: households, money: money, economy: economy, pricePerJob: pricePerJob,
      costPerSteelJob: effect.jobs.steel > 0.2 ? effect.prodCost.steel * P.HOUSEHOLDS / (effect.jobs.steel * 1000) : null
    };
    state.history.push(rep);
    return rep;
  }

  return {
    norm: norm, dinerStatus: dinerStatus, fork: fork, zeroPolicy: zeroPolicy, create: create, step: step, avgEastTariff: avgEastTariff, lockDiversion: lockDiversion,
    status: status, budgetStatus: budgetStatus, _stepEconomy: stepEconomy
  };
})();
if (typeof module !== 'undefined') module.exports = Sim;
