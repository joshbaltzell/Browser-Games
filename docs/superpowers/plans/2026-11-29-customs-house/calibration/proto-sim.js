// Calibration prototype for Customs House model. Not shipped.
const P = {
  HH: 50e6, PT: 0.9, DOM_FOLLOW: process.env.FOL? +process.env.FOL : 0.4, STICKY: 0.3,
  SIG_SR: 0.8, SIG_LR: 2.0, SIG_YEARS: 6, SIG_FOREIGN: 2.0, ETA: 0.3,
  HIRE: 0.5, RISE: 0.5, STEEL_IN_CARS: 0.08,
  RETAL_TRIGGER: 0.25, RETAL_CUT1: 0.65, RETAL_CUT2: 0.75, RESELL: 0.3, REGAIN: 0.5,
  GRAIN_EXPORT: 400, GRAIN_EAST: 0.6, FARM_JOBS: 300, FARM_INCOME: 60000,
};
const PROD = {
  steel: { spend: 300, dom: 0.70, east: 0.40, jobs: 60, sm: 2.5, parts: 0.1 },
  cars: { spend: 4000, dom: 0.55, east: 0.10, jobs: 400, sm: 1.0, parts: 0.3 },
  electronics: { spend: 3500, dom: 0.10, east: 0.70, jobs: 20, sm: 1.0, parts: 0.5 },
  clothing: { spend: 3500, dom: 0.05, east: 0.60, jobs: 15, sm: 1.0, parts: 0.4 },
};
const KEYS = Object.keys(PROD);
function sigma(years) { return P.SIG_SR + (P.SIG_LR - P.SIG_SR) * Math.min(1, Math.max(0, years - 1) / (P.SIG_YEARS - 1)); }
function create() {
  const s = { year: 0, prod: {}, retal: false, retalYears: 0, grainLost: 0, treasury: 0, history: [] };
  for (const k of KEYS) s.prod[k] = { rate: 0, target: 'east', years: 0, D: 0, Dstar: 0, jobs: PROD[k].jobs };
  return s;
}
function step(s, policy, opts = {}) {
  s.year++;
  const rep = { year: s.year, prod: {}, cost: 0, revenue: 0, foreign: 0, domExtra: 0, dead: 0 };
  // steel composite price needed for cars: compute steel first (KEYS order has steel first)
  let steelP = 1;
  let sumTE = 0;
  for (const k of KEYS) {
    const b = PROD[k], st = s.prod[k], pol = policy[k] || { rate: 0, target: 'east' };
    if (pol.rate !== st.rate || pol.target !== st.target) st.years = 0;
    st.rate = pol.rate; st.target = pol.target; st.years++;
    const tE = st.rate, tO = st.target === 'all' ? st.rate : 0;
    sumTE += tE;
    const w = (opts.world && opts.world[k]) || 1; const PE = w * (1 + P.PT * tE), PO = w * (1 + P.PT * tO);
    const sig = sigma(st.years) * b.sm, sigF = sig * P.SIG_FOREIGN;
    // foreign nest
    const wE = b.east, wO = 1 - b.east;
    const PM = Math.pow(wE * Math.pow(PE, 1 - sigF) + wO * Math.pow(PO, 1 - sigF), 1 / (1 - sigF));
    const shE = wE * Math.pow(PE, -sigF) / (wE * Math.pow(PE, -sigF) + wO * Math.pow(PO, -sigF));
    // domestic price
    const Dstar = P.DOM_FOLLOW * (PM - 1);
    let D;
    if (Dstar >= st.D) D = st.D + (Dstar - st.D) * P.RISE;
    else D = Dstar + (st.D - Dstar) * P.STICKY;
    st.Dstar = Dstar; st.D = D;
    let PD = 1 + D + b.parts * (PM - 1);
    if (k === 'cars') PD += P.STEEL_IN_CARS * (steelP - 1);
    const wD = b.dom, wM = 1 - b.dom;
    const shD = wD * Math.pow(PD, -sig) / (wD * Math.pow(PD, -sig) + wM * Math.pow(PM, -sig));
    const Pc = Math.pow(wD * Math.pow(PD, 1 - sig) + wM * Math.pow(PM, 1 - sig), 1 / (1 - sig));
    const Q = Math.pow(Pc, -P.ETA);
    const qD = Q * shD, qM = Q * (1 - shD), qE = qM * shE, qO = qM * (1 - shE);
    if (k === 'steel') steelP = Pc;
    // jobs
    const target = b.jobs * qD / b.dom;
    st.jobs = target > st.jobs ? st.jobs + (target - st.jobs) * P.HIRE : target;
    // money, per household
    const cost = b.spend * (wD * (PD - 1) + wM * (wE * (PE - 1) + wO * (PO - 1)));
    const revenue = b.spend * w * (tE * qE + tO * qO);
    const foreign = b.spend * (1 - P.PT) * (tE * qE + tO * qO);
    const domExtra = b.spend * (PD - 1) * qD;
    const dead = b.spend * 0.5 * ((PE - 1) * Math.max(0, wM * wE - qE) + (PO - 1) * Math.max(0, wM * wO - qO));
    rep.prod[k] = { PE, PO, PM, PD, Pc, shD, shE, qD, qE, qO, jobs: st.jobs, cost, revenue, Dstar, D, sig };
    rep.cost += cost; rep.revenue += revenue; rep.foreign += foreign; rep.domExtra += domExtra; rep.dead += dead;
  }
  // retaliation
  const avgTE = sumTE / KEYS.length;
  const on = opts.retal !== undefined ? opts.retal : avgTE >= P.RETAL_TRIGGER;
  if (on) { s.retalYears++; s.grainLost = s.retalYears === 1 ? P.RETAL_CUT1 : P.RETAL_CUT2; }
  else { s.retalYears = 0; s.grainLost *= (1 - P.REGAIN); if (s.grainLost < 0.01) s.grainLost = 0; }
  const eastLost = P.GRAIN_EXPORT * P.GRAIN_EAST * s.grainLost;
  rep.farmLoss = eastLost * (1 - P.RESELL);
  rep.farmIncomeRatio = 1 - rep.farmLoss / P.GRAIN_EXPORT;
  rep.retal = on; rep.avgTE = avgTE;
  s.history.push(rep);
  return rep;
}
module.exports = { P, PROD, create, step, KEYS };

if (require.main === module) {
  const pol = (o) => Object.fromEntries(KEYS.map((k) => [k, o[k] || { rate: 0, target: 'east' }]));
  const run = (name, years, polFn) => {
    const s = create(); const out = [];
    for (let y = 1; y <= years; y++) out.push(step(s, pol(polFn(y))));
    return out;
  };
  const f = (n) => Math.round(n);
  const show = (name, reps) => {
    console.log('\n== ' + name);
    for (const r of reps) {
      const j = Object.fromEntries(KEYS.map((k) => [k, (r.prod[k].jobs).toFixed(1)]));
      console.log(`y${r.year} cost $${f(r.cost)}/hh rev $${f(r.revenue)} dom $${f(r.domExtra)} for $${f(r.foreign)} dead $${f(r.dead)} farmLoss $${f(r.farmLoss)} retal ${r.retal} jobs ${JSON.stringify(j)}`);
    }
  };
  const all = (rate, target = 'all') => Object.fromEntries(KEYS.map((k) => [k, { rate, target }]));
  show('free', run('free', 4, () => ({})));
  show('broad 12.5% all', run('b', 4, () => all(0.125)));
  show('fortress 50% all', run('f', 6, () => all(0.5)));
  const steel = run('s', 4, () => ({ steel: { rate: 0.25, target: 'all' } }));
  show('steel 25% all', steel);
  for (const r of steel) {
    const gained = (r.prod.steel.jobs - PROD.steel.jobs) * 1000;
    const costNat = r.prod.steel.cost * P.HH;
    console.log(`  y${r.year} steel jobs +${f(gained)} cost/job $${f(costNat / gained)} cars jobs ${(r.prod.cars.jobs - 400).toFixed(2)}k`);
  }
  const el = run('e', 3, () => ({ electronics: { rate: 0.25, target: 'east' } }));
  show('electronics 25% east', el);
  for (const r of el) {
    const p = r.prod.electronics, b = PROD.electronics;
    const lostE = (1 - b.dom) * b.east - p.qE, gainO = p.qO - (1 - b.dom) * (1 - b.east);
    console.log(`  y${r.year} lostE ${lostE.toFixed(4)} gainO ${gainO.toFixed(4)} diverted ${(gainO / lostE * 100).toFixed(0)}% domJobs ${(p.jobs / b.jobs * 100 - 100).toFixed(1)}%`);
  }
  const rm = run('r', 6, (y) => (y <= 3 ? { clothing: { rate: 0.25, target: 'all' }, steel: { rate: 0.25, target: 'all' } } : {}));
  show('clothing+steel 25% all then removed y4', rm);
  for (const r of rm) console.log(`  y${r.year} clothing PE ${r.prod.clothing.PE.toFixed(3)} PD ${r.prod.clothing.PD.toFixed(3)} steel PD ${r.prod.steel.PD.toFixed(3)}`);
}
