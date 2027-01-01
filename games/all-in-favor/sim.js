// All times in minutes after midnight. All transactions are whole dollars.
const Hours = (() => {
  'use strict';
  const budget = 960, serviceDay = 240, shiftPay = 4 * 18, saturdays = 4;
  const regularArrival = 7 * 60 + 50;
  const shiftStart = { early: 7 * 60, regular: 8 * 60 };

  function assign(vote, previousCare, { order = ['Nora', 'Mika'], earlyArrival = 410, pickup = 760 } = {}) {
    if (!['care', 'bus', 'save'].includes(vote)) throw new RangeError('Choose a vote');
    const schoolFits = vote === 'care' && pickup <= 13 * 60;
    const firstBus = vote === 'bus' ? Math.min(earlyArrival, regularArrival) : regularArrival;
    const lenRested = previousCare !== 'Len';
    const availableCare = schoolFits ? 'School' : lenRested ? 'Len' : null;
    const early = firstBus <= shiftStart.early ? 'Jo' : null;
    const regular = order.find(name => regularArrival <= shiftStart.regular &&
      (name === 'Mika' || (name === 'Nora' && availableCare))) || null;
    // Only commit Len's morning if Nora actually works.
    const care = regular === 'Nora' ? availableCare : 'Nora';
    return { early, regular, care, lenRested, firstBus };
  }

  function run(vote, options) {
    const weeks = [];
    const shifts = { Nora: 0, Mika: 0, Jo: 0 };
    let funds = budget, club = 0, wages = 0;
    const cost = vote === 'save' ? 0 : serviceDay;

    for (let i = 0; i < saturdays; i++) {
      const { early, regular, care, lenRested, firstBus } = assign(vote, weeks[i - 1]?.care, options);
      if (care !== 'Len') club++;
      const workers = [early, regular].filter(Boolean);
      for (const name of workers) shifts[name]++;
      wages += workers.length * shiftPay;
      funds -= cost;
      weeks.push({ early, regular, care, lenRested, cost, funds, firstBus });
    }
    return { vote, weeks, shifts, wages, club, spent: budget - funds, funds };
  }

  return { run, assign, budget, serviceDay, shiftPay, saturdays };
})();
if (typeof module !== 'undefined') module.exports = Hours;
