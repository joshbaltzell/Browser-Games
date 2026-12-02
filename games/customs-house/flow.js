// Customs House: game flow. Act I runs, Act II years, telegram events, lessons. Deterministic, no DOM.
var Flow = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var Sim = (typeof globalThis.Sim !== 'undefined') ? globalThis.Sim : require('./sim.js');
  var Rules = (typeof globalThis.Rules !== 'undefined') ? globalThis.Rules : require('./rules.js');
  var KEYS = P.PRODUCT_KEYS;
  var YEARS = 8;

  var clonePolicy = Rules.clonePolicy;
  function allPolicy(rate, target) {
    var o = {};
    KEYS.forEach(function (k) { o[k] = { rate: rate, target: target }; });
    return o;
  }
  var EXTREMES = { free: allPolicy(0, 'east'), fortress: allPolicy(0.5, 'all') };

  function runExtreme(name) {
    var s = Sim.create(), out = [];
    for (var y = 1; y <= 4; y++) {
      out.push(Sim.step(s, clonePolicy(EXTREMES[name]), name === 'fortress' ? { retal: true } : {}));
    }
    return out;
  }

  function newGame() {
    var sim = Sim.create();
    var policy = Sim.zeroPolicy();
    return {
      sim: sim, year: 0, policy: policy,
      flags: { lobby: null, retalHold: false, warnShot: false, deal: false, standoff: false, payAid: false, courtStruck: false, exemptParts: false, rebate: false, moved: [] },
      changes: 0, prevKey: null,
      startPolicy: clonePolicy(policy), // policy as it stood when the current year began (stable event variants)
      chosenYear: 0
    };
  }

  function movedProducts(game) { return Rules.movedKeys(game.sim.history.slice(0, 4)); }

  function currentEvent(game) {
    var Y = game.year + 1, h = game.sim.history, id, variant = 'main', choices = [];
    if (Y === 1) id = 'pitch';
    else if (Y === 2) { id = 'surge'; choices = ['protect', 'decline']; }
    else if (Y === 3) {
      id = 'eastmark';
      var avg = Sim.avgEastTariff(game.startPolicy);
      if (avg >= P.RETAL_TRIGGER) { variant = 'standoff'; choices = ['hold', 'deal']; }
      else variant = avg >= 0.10 ? 'warning' : 'calm';
    } else if (Y === 4) {
      id = 'farmaid';
      variant = h[2] && h[2].actual.farmLoss > 0 ? 'hit' : 'harvest';
      if (variant === 'hit') choices = ['pay', 'refuse'];
    } else if (Y === 5) {
      id = 'court';
      var any = false;
      KEYS.forEach(function (k) { if (h[3] && h[3].policy[k].rate > 0) any = true; });
      variant = any ? 'struck' : 'nothing';
    } else if (Y === 6) {
      id = 'newlaw';
      variant = movedProducts(game).length ? 'moved' : 'none';
    } else if (Y === 7) { id = 'election'; choices = ['keep', 'drop']; }
    else id = 'final';
    return { id: id, variant: variant, choices: choices };
  }

  function dialsLocked(game) { return game.year + 1 === 5; }

  function setDial(game, key, rate, target) {
    if (dialsLocked(game) || !game.policy[key]) return;
    game.policy[key] = Sim.norm({ rate: rate, target: target === 'all' ? 'all' : 'east' });
  }

  function snap(x) { return Math.min(1, Math.max(0, Math.round(x / 0.05) * 0.05)); }

  function setRates(game, key, base, extra) {
    if (dialsLocked(game) || !game.policy[key]) return;
    var b = snap(base), e = snap(extra);
    game.policy[key] = Sim.norm({ base: b, extra: e, target: game.policy[key].target });
  }

  function setExempt(game, on) {
    if (dialsLocked(game)) return;
    game.flags.exemptParts = !!on;
  }

  function setTreasury(game, mode) {
    if (dialsLocked(game)) return;
    game.flags.rebate = mode === 'rebate';
  }

  function copyBaseToAll(game, key) {
    if (!game.policy[key]) return;
    var b = game.policy[key].base;
    KEYS.forEach(function (k) {
      var e = game.policy[k].extra;
      game.policy[k] = Sim.norm({ base: b, extra: e, target: game.policy[k].target });
    });
  }

  // The advisers' forecast, if nothing else changes: this year's policy and flags on a copy of the sim,
  // no retaliation, no refund, no world events. A locked court year forecasts the zero policy.
  function forecast(game) {
    var policy = dialsLocked(game) ? Sim.zeroPolicy() : clonePolicy(game.policy);
    var opts = Rules.stepOpts({ policy: policy, flags: game.flags, retalEligible: false, refund: 0, world: {} });
    opts.retal = false;
    return Sim.step(Sim.fork(game.sim), policy, opts);
  }

  function choose(game, choiceId) {
    var ev = currentEvent(game);
    if (ev.choices.indexOf(choiceId) < 0 || game.chosenYear === game.year + 1) return;
    game.chosenYear = game.year + 1;
    Rules.applyChoice(game.policy, game.flags, ev.id, choiceId);
  }

  function nextYear(game) {
    var Y = game.year + 1, f = game.flags, h = game.sim.history, ev = currentEvent(game), refund = 0;
    if (ev.id === 'eastmark' && ev.variant === 'warning') f.warnShot = true;
    if (ev.id === 'eastmark' && ev.variant === 'standoff') f.standoff = true;
    if (Y === 5) {
      Rules.zeroRates(game.policy);
      refund = h[3].actual.revenue;
      f.courtStruck = ev.variant === 'struck';
      // Supply chains that moved while tariffs were on stay moved: lock the shares from the last tariff year (year 4)
      // before the first tariff-free year, so year 5 does not snap back to the old split.
      Rules.lockMoved(game.sim, movedProducts(game), h[3]);
    }
    if (Y === 6) {
      movedProducts(game).forEach(function (k) { if (f.moved.indexOf(k) < 0) f.moved.push(k); });
    }
    var key = JSON.stringify(game.policy);
    if (game.prevKey !== null && key !== game.prevKey) game.changes++;
    game.prevKey = key;
    // the year-3 "warning" telegram says Eastmark will not answer yet, so it never fires retaliation on its own
    var opts = Rules.stepOpts({
      policy: game.policy, flags: f, retalEligible: Y >= 3, refund: refund,
      world: (Y >= 2 && Y <= 4) ? { steel: P.SURGE_PRICE } : {}
    });
    var rep = Sim.step(game.sim, clonePolicy(game.policy), opts);
    game.year = Y;
    game.startPolicy = clonePolicy(game.policy);
    return rep;
  }

  function isOver(game) { return game.year >= YEARS; }

  function lessonFor(report, prev, game) {
    var Y = report.year, pol = report.policy, i, k;
    if (Y === 5 && game.flags.courtStruck) return 'refunds';
    if (prev) for (i = 0; i < KEYS.length; i++) if (pol[KEYS[i]].rate < prev.policy[KEYS[i]].rate) return 'removal';
    if (report.actual.retal) return 'retaliation';
    if (report.effect.jobs.cars < -0.5 && pol.steel.rate > 0) return 'downstream';
    for (i = 0; i < KEYS.length; i++) {
      k = KEYS[i];
      if (pol[k].target === 'east' && pol[k].rate > 0 && report.actual.prod[k].shE < game.sim.econ.prod[k].eastBase - 0.02) return 'diversion';
    }
    if (prev) for (i = 0; i < KEYS.length; i++) if (pol[KEYS[i]].rate > 0 && prev.policy[KEYS[i]].rate > 0) return 'domesticFollow';
    for (i = 0; i < KEYS.length; i++) if (pol[KEYS[i]].rate > 0) return 'passThrough';
    if (Y >= 2 && Y <= 4) return 'surge';
    return 'calm';
  }

  return {
    EXTREMES: EXTREMES, runExtreme: runExtreme, newGame: newGame, currentEvent: currentEvent, choose: choose,
    setDial: setDial, setRates: setRates, setExempt: setExempt, setTreasury: setTreasury, copyBaseToAll: copyBaseToAll, forecast: forecast, dialsLocked: dialsLocked, nextYear: nextYear, isOver: isOver, movedProducts: movedProducts,
    lessonFor: lessonFor
  };
})();
if (typeof module !== 'undefined') module.exports = Flow;
