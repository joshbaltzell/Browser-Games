// Customs House: shared year-independent rules (retaliation, choices, step options, locked supply chains). Pure, no DOM.
var Rules = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var Sim = (typeof globalThis.Sim !== 'undefined') ? globalThis.Sim : require('./sim.js');
  var KEYS = P.PRODUCT_KEYS;

  function clonePolicy(p) {
    var o = {};
    KEYS.forEach(function (k) { o[k] = Sim.norm(p[k]); });
    return o;
  }

  // Sets every rate to 0 and keeps the targets (mutates).
  function zeroRates(policy) {
    KEYS.forEach(function (k) { policy[k] = Sim.norm({ base: 0, extra: 0, target: policy[k].target }); });
  }

  function retaliates(policy, eligible) {
    return !!eligible && Sim.avgEastTariff(policy) >= P.RETAL_TRIGGER;
  }

  // Mutates policy and flags.
  function applyChoice(policy, flags, eventId, choiceId) {
    if (eventId === 'surge') {
      if (choiceId === 'protect') { policy.steel = Sim.norm({ rate: 0.25, target: 'all' }); flags.lobby = 'accepted'; }
      else if (choiceId === 'decline') flags.lobby = 'declined';
    } else if (eventId === 'eastmark') {
      if (choiceId === 'hold') flags.retalHold = true;
      else if (choiceId === 'deal') { zeroRates(policy); flags.deal = true; }
    } else if (eventId === 'farmaid') {
      if (choiceId === 'pay') flags.payAid = true;
    } else if (eventId === 'treasury') {
      if (choiceId === 'rebate') flags.rebate = true;
      else if (choiceId === 'keep') flags.rebate = false;
    } else if (eventId === 'election') {
      if (choiceId === 'drop') zeroRates(policy);
    }
  }

  function stepOpts(a) {
    var opts = {
      world: a.world || {},
      retal: retaliates(a.policy, a.retalEligible),
      grainBonus: a.flags.deal ? P.DEAL_GRAIN_BONUS : 0,
      payAid: !!a.flags.payAid,
      exemptParts: !!a.flags.exemptParts,
      rebate: !!a.flags.rebate
    };
    if (a.refund > 0) opts.refund = a.refund;
    return opts;
  }

  // Supply chains that moved while tariffs were on stay moved: lock the Eastmark share from the given report.
  function lockMoved(sim, keys, fromReport) {
    keys.forEach(function (k) { sim.econ.prod[k].eastBase = fromReport.actual.prod[k].shE; });
  }

  // Keys whose policy aimed at Eastmark with a rate above 0 in at least 2 of the given reports.
  function movedKeys(reports) {
    return KEYS.filter(function (k) {
      var n = 0;
      reports.forEach(function (r) { if (r.policy[k].target === 'east' && r.policy[k].rate > 0) n++; });
      return n >= 2;
    });
  }

  return {
    clonePolicy: clonePolicy, zeroRates: zeroRates, retaliates: retaliates, applyChoice: applyChoice,
    stepOpts: stepOpts, lockMoved: lockMoved, movedKeys: movedKeys
  };
})();
if (typeof module !== 'undefined') module.exports = Rules;
