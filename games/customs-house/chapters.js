// Customs House: the five chapters (one idea each) and a chapter runner. Pure, no DOM.
var Chapters = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var Sim = (typeof globalThis.Sim !== 'undefined') ? globalThis.Sim : require('./sim.js');
  var Rules = (typeof globalThis.Rules !== 'undefined') ? globalThis.Rules : require('./rules.js');
  var Flow = (typeof globalThis.Flow !== 'undefined') ? globalThis.Flow : require('./flow.js');
  var KEYS = P.PRODUCT_KEYS;
  var IDS = ['whoPays', 'savingMill', 'oneCountry', 'hitBack', 'takingAway'];

  // Promises loads after this file in the browser, so it is looked up when first used.
  function promises() { return (typeof globalThis.Promises !== 'undefined') ? globalThis.Promises : require('./promises.js'); }

  function pol(o) {
    var p = Sim.zeroPolicy();
    Object.keys(o).forEach(function (k) { p[k] = { rate: o[k][0], target: o[k][1] }; });
    return p;
  }

  var DEFS = {
    whoPays: { n: 1, years: 3, dials: ['clothing'], target: 'all', start: {}, lockedYears: [], showGrain: false,
      households: ['shopper'], report: ['lesson', 'bar', 'people'], promise: 'foreignPays', preRun: null, courtYear: null },
    savingMill: { n: 2, years: 3, dials: ['steel'], target: 'all', start: {}, lockedYears: [], showGrain: false,
      households: ['steelworker', 'carworker'], report: ['lesson', 'jobs', 'people'], promise: 'jobsBack', preRun: null, courtYear: null },
    oneCountry: { n: 3, years: 3, dials: ['electronics'], target: null, start: {}, lockedYears: [], showGrain: false,
      households: ['shopper'], report: ['lesson', 'trade', 'jobs'], promise: 'factoriesHome', preRun: null, courtYear: null },
    hitBack: { n: 4, years: 3, dials: ['steel', 'cars', 'electronics', 'clothing'], target: 'east',
      start: { steel: [0.25, 'east'], cars: [0.25, 'east'], electronics: [0.25, 'east'], clothing: [0.25, 'east'] },
      lockedYears: [1], showGrain: true, households: ['farmer', 'shopper'], report: ['lesson', 'grain', 'people', 'treasury'],
      promise: 'theyFold', preRun: null, courtYear: null },
    takingAway: { n: 5, years: 2, dials: [], target: null, start: {}, lockedYears: [1, 2], showGrain: false,
      households: ['shopper', 'steelworker'], report: ['lesson', 'prices', 'jobs', 'treasury'], promise: 'treasuryBillions',
      preRun: { years: 3, policy: { steel: [0.25, 'all'], clothing: [0.25, 'east'] } }, courtYear: 1 }
  };

  function def(id) {
    var d = DEFS[id];
    return {
      id: id, n: d.n, years: d.years, dials: d.dials.slice(), target: d.target, start: pol(d.start),
      lockedYears: d.lockedYears.slice(), showGrain: d.showGrain, households: d.households.slice(), report: d.report.slice(),
      promise: d.promise, preRun: d.preRun ? { years: d.preRun.years, policy: pol(d.preRun.policy) } : null, courtYear: d.courtYear
    };
  }

  function start(id) {
    var d = def(id), sim = Sim.create(), pre = [], i;
    if (d.preRun) for (i = 0; i < d.preRun.years; i++) pre.push(Sim.step(sim, Rules.clonePolicy(d.preRun.policy), {}));
    var policy = Rules.clonePolicy(d.start);
    return {
      id: id, def: d, sim: sim, year: 0, policy: policy, startPolicy: Rules.clonePolicy(policy),
      flags: { deal: false, payAid: false, retalHold: false, standoff: false, courtStruck: false, moved: [] },
      chosenYear: 0, preReports: pre
    };
  }

  function currentEvent(cg) {
    var Y = cg.year + 1, id = cg.id;
    if (Y > cg.def.years) return null;
    if (id === 'hitBack') {
      if (Y === 2) return { id: 'eastmark', variant: 'standoff', choices: ['hold', 'deal'] };
      if (Y === 3) {
        var h = cg.sim.history, hit = !!(h[1] && h[1].actual.farmLoss > 0);
        return { id: 'farmaid', variant: hit ? 'hit' : 'harvest', choices: hit ? ['pay', 'refuse'] : [] };
      }
    }
    if (id === 'takingAway' && Y === cg.def.courtYear) return { id: 'court', variant: 'struck', choices: [] };
    return null;
  }

  function choose(cg, choiceId) {
    var ev = currentEvent(cg);
    if (!ev || ev.choices.indexOf(choiceId) < 0 || cg.chosenYear === cg.year + 1) return;
    cg.chosenYear = cg.year + 1;
    Rules.applyChoice(cg.policy, cg.flags, ev.id, choiceId);
  }

  function dialsLocked(cg) {
    return cg.def.dials.length === 0 || cg.def.lockedYears.indexOf(cg.year + 1) >= 0;
  }

  function setDial(cg, key, rate, target) {
    if (dialsLocked(cg) || cg.def.dials.indexOf(key) < 0) return;
    var t = cg.def.target !== null ? cg.def.target : (target === 'all' ? 'all' : 'east');
    cg.policy[key] = { rate: rate, target: t };
  }

  function nextYear(cg) {
    var Y = cg.year + 1, f = cg.flags, ev = currentEvent(cg), refund = 0;
    if (ev && ev.id === 'eastmark' && ev.variant === 'standoff') f.standoff = true;
    if (cg.id === 'takingAway') {
      Rules.zeroRates(cg.policy);
      if (Y === cg.def.courtYear) {
        var last = cg.preReports[cg.preReports.length - 1], moved = Rules.movedKeys(cg.preReports);
        refund = last.actual.revenue;
        Rules.lockMoved(cg.sim, moved, last);
        f.courtStruck = true;
        f.moved = moved;
      }
    }
    var opts = Rules.stepOpts({ policy: cg.policy, flags: f, retalEligible: cg.id === 'hitBack', refund: refund, world: {} });
    var rep = Sim.step(cg.sim, Rules.clonePolicy(cg.policy), opts);
    cg.year = Y;
    cg.startPolicy = Rules.clonePolicy(cg.policy);
    return rep;
  }

  function isOver(cg) { return cg.year >= cg.def.years; }

  function reports(cg) { return cg.preReports.concat(cg.sim.history.slice(cg.preReports.length)); }

  function mustSee(cg) {
    var R = cg.sim.history.slice(cg.preReports.length), last = R[R.length - 1], i;
    if (cg.id === 'hitBack' || cg.id === 'takingAway') return true;
    if (!last) return false;
    if (cg.id === 'whoPays') {
      for (i = 0; i < R.length; i++) if (R[i].policy.clothing.rate > 0) return true;
      return false;
    }
    if (cg.id === 'savingMill') return last.effect.jobs.steel > 0.2 && last.effect.jobs.cars < -0.2;
    if (cg.id === 'oneCountry') {
      return last.policy.electronics.target === 'east' && last.policy.electronics.rate > 0 &&
        last.actual.prod.electronics.shE < P.PRODUCTS.electronics.east - 0.02;
    }
    return false;
  }

  function whatIf(id) {
    var cg = start(id), d = cg.def, key = d.dials[0], target = id === 'oneCountry' ? 'east' : d.target;
    while (!isOver(cg)) {
      var ev = currentEvent(cg);
      if (id === 'hitBack' && ev && ev.choices.length) choose(cg, ev.id === 'eastmark' ? 'hold' : 'refuse');
      if (key) setDial(cg, key, 0.25, target);
      nextYear(cg);
    }
    return cg;
  }

  function lessonFor(cg, report, prev) {
    if (cg.id === 'takingAway') return report.year === cg.preReports.length + 1 ? 'refunds' : 'removal';
    var l = Flow.lessonFor(report, prev, cg);
    return l === 'surge' ? 'calm' : l;
  }

  function result(cg) {
    var shown = mustSee(cg), from = shown ? cg : whatIf(cg.id);
    return { shown: shown, from: from, promise: promises().judge(cg.def.promise, reports(from), from.flags) };
  }

  return {
    IDS: IDS, def: def, start: start, currentEvent: currentEvent, choose: choose, setDial: setDial, dialsLocked: dialsLocked,
    nextYear: nextYear, isOver: isOver, reports: reports, mustSee: mustSee, whatIf: whatIf, lessonFor: lessonFor, result: result
  };
})();
if (typeof module !== 'undefined') module.exports = Chapters;
