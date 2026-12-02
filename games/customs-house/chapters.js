// Customs House: the five chapters (one idea each) and a chapter runner. Pure, no DOM.
var Chapters = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var Sim = (typeof globalThis.Sim !== 'undefined') ? globalThis.Sim : require('./sim.js');
  var Rules = (typeof globalThis.Rules !== 'undefined') ? globalThis.Rules : require('./rules.js');
  var Flow = (typeof globalThis.Flow !== 'undefined') ? globalThis.Flow : require('./flow.js');
  var KEYS = P.PRODUCT_KEYS;
  var IDS = ['whoPays', 'savingMill', 'oneCountry', 'hitBack', 'lettingGo'];

  // Promises loads after this file in the browser, so it is looked up when first used.
  function promises() { return (typeof globalThis.Promises !== 'undefined') ? globalThis.Promises : require('./promises.js'); }

  function pol(o) {
    var p = Sim.zeroPolicy();
    Object.keys(o).forEach(function (k) { p[k] = Sim.norm({ rate: o[k][0], target: o[k][1] }); });
    return p;
  }

  function none() { return { base: [], extra: [], exempt: false, lift: [] }; }
  function ctl(o) { var c = none(); Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; }

  // years: chapter length; controls(year): what the player may touch (chapter year, 1-based); picture(year); reveal(year).
  var DEFS = {
    whoPays: { n: 1, years: 3, target: 'all', start: {}, showGrain: false, households: ['shopper'],
      report: ['lesson', 'bar', 'people'], promise: 'foreignPays', preRun: null,
      controls: function () { return ctl({ base: ['clothing'] }); },
      picture: function () { return 'tag'; },
      reveal: function (y) { return y >= 2 ? ['envelope', 'diner'] : []; } },
    savingMill: { n: 2, years: 3, target: 'all', start: {}, showGrain: false, households: ['steelworker', 'carworker'],
      report: ['lesson', 'jobs', 'people'], promise: 'jobsBack', preRun: null,
      controls: function () { return ctl({ base: ['steel'] }); },
      picture: function () { return 'figures'; },
      reveal: function () { return ['diner']; } },
    oneCountry: { n: 3, years: 4, target: null, start: {}, showGrain: false, households: ['shopper'],
      report: ['lesson', 'trade', 'jobs'], promise: 'factoriesHome', preRun: null,
      controls: function (y) { return ctl({ base: y >= 2 ? ['electronics'] : [], extra: ['electronics'], exempt: y >= 3 }); },
      picture: function (y) { return y <= 2 ? 'crates' : 'figures'; },
      reveal: function () { return []; } },
    hitBack: { n: 4, years: 3, target: 'east',
      start: { steel: [0.25, 'east'], cars: [0.25, 'east'], electronics: [0.25, 'east'], clothing: [0.25, 'east'] },
      showGrain: true, households: ['farmer', 'shopper'], report: ['lesson', 'grain', 'people', 'treasury'],
      promise: 'theyFold', preRun: null,
      controls: function (y) { return y >= 2 ? ctl({ extra: KEYS.slice() }) : none(); },
      picture: function () { return 'grain'; },
      reveal: function () { return []; } },
    lettingGo: { n: 5, years: 5, target: null, start: { steel: [0.25, 'all'], electronics: [0.25, 'all'] }, showGrain: false,
      households: ['shopper', 'steelworker'], report: ['lesson', 'prices', 'jobs', 'treasury'], promise: 'standAlone',
      preRun: { years: 2, policy: { steel: [0.25, 'all'], electronics: [0.25, 'all'] } }, exemptParts: true,
      controls: function () { return ctl({ lift: ['steel', 'electronics'] }); },
      picture: function () { return 'figures'; },
      reveal: function () { return []; } }
  };

  function def(id) {
    var d = DEFS[id], keys = {};
    [1, 2, 3, 4, 5].forEach(function (y) { var c = d.controls(y); c.base.concat(c.extra, c.lift).forEach(function (k) { keys[k] = true; }); });
    return {
      id: id, n: d.n, years: d.years, dials: Object.keys(keys), target: d.target, start: pol(d.start),
      showGrain: d.showGrain, households: d.households.slice(), report: d.report.slice(),
      promise: d.promise, preRun: d.preRun ? { years: d.preRun.years, policy: pol(d.preRun.policy) } : null,
      controls: function (year) { return d.controls(year); },
      picture: function (year) { return d.picture(year); },
      reveal: function (year) { return d.reveal(year).slice(); }
    };
  }

  function start(id) {
    var d = def(id), sim = Sim.create(), pre = [], i;
    var flags = { deal: false, payAid: false, retalHold: false, standoff: false, courtStruck: false, moved: [],
      exemptParts: !!DEFS[id].exemptParts, rebate: false, lifted: {} };
    if (d.preRun) for (i = 0; i < d.preRun.years; i++) {
      pre.push(Sim.step(sim, Rules.clonePolicy(d.preRun.policy), Rules.stepOpts({ policy: d.preRun.policy, flags: flags, retalEligible: false, refund: 0, world: {} })));
    }
    var policy = Rules.clonePolicy(d.start);
    return {
      id: id, def: d, sim: sim, year: 0, policy: policy, startPolicy: Rules.clonePolicy(policy),
      flags: flags, chosenYear: 0, preReports: pre
    };
  }

  function currentEvent(cg) {
    var Y = cg.year + 1, id = cg.id;
    if (Y > cg.def.years) return null;
    if (id === 'whoPays' && Y === 3) return { id: 'treasury', variant: 'main', choices: ['rebate', 'keep'] };
    if (id === 'lettingGo' && Y === 3) return { id: 'ready', variant: 'main', choices: [] };
    if (id === 'hitBack') {
      if (Y === 2) return { id: 'eastmark', variant: 'standoff', choices: ['hold', 'deal'] };
      if (Y === 3) {
        var h = cg.sim.history, hit = !!(h[1] && h[1].actual.farmLoss > 0);
        return { id: 'farmaid', variant: hit ? 'hit' : 'harvest', choices: hit ? ['pay', 'refuse'] : [] };
      }
    }
    return null;
  }

  function choose(cg, choiceId) {
    var ev = currentEvent(cg);
    if (!ev || ev.choices.indexOf(choiceId) < 0 || cg.chosenYear === cg.year + 1) return;
    cg.chosenYear = cg.year + 1;
    Rules.applyChoice(cg.policy, cg.flags, ev.id, choiceId);
  }

  function controlsNow(cg) { return cg.def.controls(cg.year + 1); }

  function dialsLocked(cg) {
    var c = controlsNow(cg);
    return !(c.base.length || c.extra.length || c.exempt || c.lift.length);
  }

  function snap(x) { return Math.min(1, Math.max(0, Math.round((+x || 0) * 20) / 20)); }

  // A rate the year does not allow is left as it is.
  function setRates(cg, key, base, extra) {
    var c = controlsNow(cg), cur = cg.policy[key];
    if (!cur) return;
    var b = c.base.indexOf(key) >= 0 ? snap(base) : cur.base;
    var e = c.extra.indexOf(key) >= 0 ? snap(extra) : cur.extra;
    cg.policy[key] = Sim.norm({ base: b, extra: e, target: cur.target });
  }

  // Legacy single dial: 'all' sets the base rate where the year allows it, otherwise the extra rate.
  function setDial(cg, key, rate, target) {
    var c = controlsNow(cg), cur = cg.policy[key], canB = c.base.indexOf(key) >= 0, canE = c.extra.indexOf(key) >= 0;
    if (!cur) return;
    if (canB && (target === 'all' || !canE)) setRates(cg, key, rate, cur.extra);
    else if (canE) setRates(cg, key, cur.base, rate);
  }

  function setExempt(cg, on) {
    if (controlsNow(cg).exempt) cg.flags.exemptParts = !!on;
  }

  // Lifting is for good: the product's tariff goes to 0 and the year is recorded.
  function lift(cg, key) {
    if (controlsNow(cg).lift.indexOf(key) < 0 || !cg.policy[key]) return;
    cg.policy[key] = Sim.norm({ base: 0, extra: 0, target: cg.policy[key].target });
    if (cg.flags.lifted[key] === undefined) cg.flags.lifted[key] = cg.year + 1;
  }

  function nextYear(cg) {
    var f = cg.flags, ev = currentEvent(cg);
    if (ev && ev.id === 'eastmark' && ev.variant === 'standoff') f.standoff = true;
    var opts = Rules.stepOpts({ policy: cg.policy, flags: f, retalEligible: cg.id === 'hitBack', refund: 0, world: {} });
    var rep = Sim.step(cg.sim, Rules.clonePolicy(cg.policy), opts);
    cg.year += 1;
    cg.startPolicy = Rules.clonePolicy(cg.policy);
    return rep;
  }

  // The advisers' forecast for this year as it stands, on a copy. hitBack keeps retaliation so the forecast matches the lesson.
  function forecast(cg) {
    var policy = Rules.clonePolicy(cg.policy);
    var opts = Rules.stepOpts({ policy: policy, flags: cg.flags, retalEligible: cg.id === 'hitBack', refund: 0, world: {} });
    return Sim.step(Sim.fork(cg.sim), policy, opts);
  }

  function isOver(cg) { return cg.year >= cg.def.years; }

  function reports(cg) { return cg.preReports.concat(cg.sim.history.slice(cg.preReports.length)); }

  function mustSee(cg) {
    var R = cg.sim.history.slice(cg.preReports.length), last = R[R.length - 1], i;
    if (cg.id === 'hitBack' || cg.id === 'lettingGo') return true;
    if (!last) return false;
    if (cg.id === 'whoPays') {
      for (i = 0; i < R.length; i++) if (R[i].policy.clothing.rate > 0) return true;
      return false;
    }
    if (cg.id === 'savingMill') return last.effect.jobs.steel > 0.2 && last.effect.jobs.cars < -0.2;
    if (cg.id === 'oneCountry') {
      var any = R.some(function (r) { return r.policy.electronics.extra > 0; });
      return any && last.actual.prod.electronics.shE < 0.68;
    }
    return false;
  }

  function whatIf(id) {
    var cg = start(id);
    while (!isOver(cg)) {
      var ev = currentEvent(cg);
      if (id === 'whoPays') { setRates(cg, 'clothing', 0.25, 0); if (ev && ev.choices.length) choose(cg, 'rebate'); }
      else if (id === 'savingMill') setRates(cg, 'steel', 0.25, 0);
      else if (id === 'oneCountry') { setRates(cg, 'electronics', 0.25, 0.25); setExempt(cg, true); }
      else if (id === 'hitBack' && ev && ev.choices.length) choose(cg, ev.id === 'eastmark' ? 'hold' : 'refuse');
      nextYear(cg);
    }
    return cg;
  }

  function lessonFor(cg, report, prev) {
    if (cg.id === 'lettingGo') {
      var cy = report.year - cg.preReports.length;
      for (var k in cg.flags.lifted) if (cg.flags.lifted[k] === cy) return 'removal';
    }
    var l = Flow.lessonFor(report, prev, cg);
    return l === 'surge' ? 'calm' : l;
  }

  function result(cg) {
    var shown = mustSee(cg), from = shown ? cg : whatIf(cg.id);
    return { shown: shown, from: from, promise: promises().judge(cg.def.promise, reports(from), from.flags) };
  }

  return {
    IDS: IDS, def: def, start: start, currentEvent: currentEvent, choose: choose, setDial: setDial, setRates: setRates, setExempt: setExempt, lift: lift, forecast: forecast, dialsLocked: dialsLocked,
    nextYear: nextYear, isOver: isOver, reports: reports, mustSee: mustSee, whatIf: whatIf, lessonFor: lessonFor, result: result
  };
})();
if (typeof module !== 'undefined') module.exports = Chapters;
