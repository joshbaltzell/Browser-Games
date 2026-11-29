// Customs House: game flow. Act I runs, Act II years, telegram events, lessons. Deterministic, no DOM.
var Flow = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var Sim = (typeof globalThis.Sim !== 'undefined') ? globalThis.Sim : require('./sim.js');
  var KEYS = P.PRODUCT_KEYS;
  var YEARS = 8;

  function clonePolicy(p) {
    var o = {};
    KEYS.forEach(function (k) { o[k] = { rate: p[k].rate, target: p[k].target }; });
    return o;
  }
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
      flags: { lobby: null, retalHold: false, warnShot: false, deal: false, payAid: false, courtStruck: false, moved: [] },
      changes: 0, prevKey: null,
      startPolicy: clonePolicy(policy), // policy as it stood when the current year began (stable event variants)
      chosenYear: 0
    };
  }

  function movedProducts(game) {
    var h = game.sim.history.slice(0, 4);
    return KEYS.filter(function (k) {
      var n = 0;
      h.forEach(function (r) { if (r.policy[k].target === 'east' && r.policy[k].rate > 0) n++; });
      return n >= 2;
    });
  }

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
    game.policy[key] = { rate: rate, target: target === 'all' ? 'all' : 'east' };
  }

  function choose(game, choiceId) {
    var ev = currentEvent(game);
    if (ev.choices.indexOf(choiceId) < 0 || game.chosenYear === game.year + 1) return;
    game.chosenYear = game.year + 1;
    var f = game.flags;
    if (ev.id === 'surge') {
      if (choiceId === 'protect') { game.policy.steel = { rate: 0.25, target: 'all' }; f.lobby = 'accepted'; }
      else f.lobby = 'declined';
    } else if (ev.id === 'eastmark') {
      if (choiceId === 'hold') f.retalHold = true;
      else { KEYS.forEach(function (k) { game.policy[k] = { rate: 0, target: game.policy[k].target }; }); f.deal = true; }
    } else if (ev.id === 'farmaid') {
      if (choiceId === 'pay') f.payAid = true;
    } else if (ev.id === 'election') {
      if (choiceId === 'drop') KEYS.forEach(function (k) { game.policy[k] = { rate: 0, target: game.policy[k].target }; });
    }
  }

  function nextYear(game) {
    var Y = game.year + 1, f = game.flags, h = game.sim.history, ev = currentEvent(game), refund = 0;
    if (ev.id === 'eastmark' && ev.variant === 'warning') f.warnShot = true;
    if (Y === 5) {
      KEYS.forEach(function (k) { game.policy[k] = { rate: 0, target: game.policy[k].target }; });
      refund = h[3].actual.revenue;
      f.courtStruck = ev.variant === 'struck';
      // Supply chains that moved while tariffs were on stay moved: lock the shares from the last tariff year (year 4)
      // before the first tariff-free year, so year 5 does not snap back to the old split.
      movedProducts(game).forEach(function (k) { game.sim.econ.prod[k].eastBase = h[3].actual.prod[k].shE; });
    }
    if (Y === 6) {
      movedProducts(game).forEach(function (k) { if (f.moved.indexOf(k) < 0) f.moved.push(k); });
    }
    var key = JSON.stringify(game.policy);
    if (game.prevKey !== null && key !== game.prevKey) game.changes++;
    game.prevKey = key;
    var avg = Sim.avgEastTariff(game.policy);
    var opts = {
      world: (Y >= 2 && Y <= 4) ? { steel: P.SURGE_PRICE } : {},
      retal: Y >= 3 && avg >= P.RETAL_TRIGGER, // the year-3 "warning" telegram says Eastmark will not answer yet, so it never fires retaliation on its own
      grainBonus: f.deal ? P.DEAL_GRAIN_BONUS : 0,
      payAid: f.payAid
    };
    if (refund) opts.refund = refund;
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
    setDial: setDial, dialsLocked: dialsLocked, nextYear: nextYear, isOver: isOver, movedProducts: movedProducts,
    lessonFor: lessonFor
  };
})();
if (typeof module !== 'undefined') module.exports = Flow;
