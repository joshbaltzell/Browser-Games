// Customs House model. Pure: no page access, no clock, no randomness.
// One case = one product. A run simulates 10 years: the tariff is on for `years`, then lifted.
// Every number in CASES is a rounded example for a fictional country (Tollandia, based on the US).
// Each case cites the section of docs/research/2026-12-04-tariff-desk-cases.md it comes from; values the research calls estimate or illustrative are labelled so.
var Desk = (function () {
  var HORIZON = 10;
  var RATES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map(function (n) { return n / 100; });
  var YEARS = [2, 4, 6, 8];
  var TOLLBRIDGE = { rate: 0.60, years: 8 };
  var OUTPUT = 2e6;                       // illustrative: Tollandia's yearly output in $M, used only for the "% of output" figure

  function clean(x) { return x === 0 ? 0 : x; }                       // turns -0 into 0
  function logistic(x) { return 1 / (1 + Math.exp(-x)); }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

  var CASES = {
    A: {  // source: research file, Case 1. Josh's chosen teaching example, kept exactly: $50 shelf, factory $10, shipping $1, old duty 15% (rounded; real knit-trouser duties are about 15 to 28%), brand x2, store x2, domestic $18 (research (b) suggests a 3x gap; kept at Josh's 1.8x), 10 pairs a family a year. Market, jobs and retaliation are illustrative.
      id: 'A', key: 'sweat', title: 'Fashionable sweatpants',
      product: 'sweatpants', unit: 'pair', picture: 'item-shirt.jpg', noun: 'Sweatpants', priceLabel: 'Shelf price',
      asker: 'Tollandia Garment Guild', askerLine: 'Three small mills ask for protection from imported sweatpants.',
      market: 10e6, unitsPerWorker: 4000, unitsPerRetailJob: 15000,
      factory: 10, ship: 1, oldDuty: 0.15, brandMk: 1.0, storeMk: 1.0,
      domCost: 18, spread: 1.6, maxGrow: 0.06, fall: 0.15, demand: 1.2,
      famUnits: 10, learn: null,
      retal: { thr: 0.25, jobs: 2500, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: null,
      fam: [60, 130], jobsStars: [300, -300], econ: [15, 60], sec: null,
      labels: { brand: 'Brand and design', store: 'The store' },
      noGain: 'Barely any domestic production started: the mills were too far behind to catch up, so the tariff mostly just raised prices.',
      denyNote: 'The few Tollandia mills carry on as a niche.'
    },
    B: {  // source: research file, Case 2 (b): import $350 at the dock (USITC unit value, solid), existing duty 0% (estimate), domestic about 1.5x (estimate), domestic share 0%, family spend about $600 (estimate), retaliation risk high. Market of 130 million phones is $55B / $350 rounded (OEC, rough). Markups, jobs, downstream are illustrative.
      id: 'B', key: 'phone', title: 'Smartphones',
      product: 'smartphones', unit: 'phone', picture: null, icon: 'phone', noun: 'Smartphones', priceLabel: 'Shelf price',
      asker: 'Tollandia Gadget League', askerLine: 'A few assemblers say Tollandia should build its own phones.',
      market: 130e6, unitsPerWorker: 2000, unitsPerRetailJob: 25000,
      factory: 342, ship: 8, oldDuty: 0, brandMk: 0.5, storeMk: 0.15,
      domCost: 525, spread: 30, maxGrow: 0.04, fall: 0.15, demand: 0.9,
      famUnits: 1.0, learn: null,
      retal: { thr: 0.15, jobs: 4000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: { jobs: 200000, costShare: 0.06, elast: 1.5, convex: 0, jobValue: 90000 },
      scopes: null,
      fam: [60, 150], jobsStars: [0, -1500], econ: [100, 450], sec: null,
      labels: { brand: 'Phone brands', store: 'The store' },
      noGain: 'No domestic phone industry could start: the cost gap was far too wide, so the tariff only raised prices and hit everyone who uses a phone.',
      denyNote: 'Tollandia keeps buying its phones abroad, as it always did.'
    },
    C: {  // source: research file, Case 3 (b): import $30,000 at the dock, existing duty 2.5%, learning about 4% a year (estimate, illustrative), retaliation medium. Market 1.3 million is US EV sales 2024 (Cox, solid). Domestic cost is 13% above import (research: about 20%, estimate; model switching curve needs it nearer). Jobs, markups, laziness timing are illustrative.
      id: 'C', key: 'ev', title: 'Electric cars',
      product: 'electric cars', unit: 'car', picture: 'item-car.jpg', noun: 'Electric cars', priceLabel: 'Dealer price',
      asker: 'Volta Motors', askerLine: 'Tollandia\'s own electric carmaker asks for time to catch up.',
      market: 1.3e6, unitsPerWorker: 16, unitsPerRetailJob: 40,
      factory: 28000, ship: 1300, oldDuty: 0.025, brandMk: 0, storeMk: 0.10,
      domCost: 33800, spread: 3000, maxGrow: 0.06, fall: 0.15, demand: 1.0, growBy: 0.10,
      famUnits: 0.1,
      learn: { rate: 0.04, from: 0.25, cap: 0.20, lazyAfter: 5, creep: 0.04, creepStep: 0.03 },
      retal: { thr: 0.30, jobs: 3000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: null,
      fam: [400, 900], jobsStars: [3000, 0], econ: [200, 600], sec: null,
      labels: { brand: 'Importer', store: 'The dealer' },
      noGain: 'Volta never got big enough to start learning, so the tariff mostly just raised car prices.',
      denyNote: 'Volta Motors stays a small player with no push to cut costs.'
    },
    D: {  // source: research file, Case 4 (b): import $100M and domestic about the same, existing duty 0% (estimate), learning about 1% a year, retaliation very high, family cost about $300 a year through fares (estimate). Domestic share 70%, market and jobs are illustrative (not sourced).
      id: 'D', key: 'plane', title: 'Passenger airplanes',
      product: 'passenger airplanes', unit: 'plane', picture: null, icon: 'plane', noun: 'Passenger airplanes', priceLabel: 'Airline price',
      asker: 'Aerolux Aircraft', askerLine: 'Aerolux wants a wall around the domestic market. It already sells planes around the world.',
      market: 400, unitsPerWorker: 0.015, unitsPerRetailJob: 1e12,
      factory: 99.4e6, ship: 0.6e6, oldDuty: 0, brandMk: 0, storeMk: 0,
      domCost: 97e6, spread: 3e6, maxGrow: 0.05, fall: 0.15, demand: 0.5,
      famUnits: 0.000003, learn: { rate: 0.01, from: 0, cap: 0.05, lazyAfter: 0, creep: 0 },
      retal: { thr: 0.05, jobs: 30000, jobValue: 150000, recover: 0.5, hit: 'Tollandia\'s aircraft sales', loss: 'aircraft jobs', tile: 'Plane exports', exporter: 'plane' },
      down: null, scopes: null,
      fam: [8, 25], jobsStars: [400, -400], econ: [250, 700], sec: null,
      labels: { brand: 'Brokers', store: '' },
      noGain: 'Aerolux already builds most of the planes Tollandia buys, so a tariff added almost no protection.',
      denyNote: 'Aerolux keeps winning orders in Tollandia and abroad.'
    },
    E: {  // source: research file, Case 5 (b): import $1,000/ton and domestic $1,200/ton (illustrative, not sourced), existing duty 0%, learning 0 (mature). Defense is about 3% of steel output (CRS). Broad scope per 2018 evidence: about 1,000 steel jobs gained vs about 75,000 manufacturing jobs lost at a 25% tariff (Econofact; Flaaen and Pierce), family cost $100-300 (estimate). Scope = what the tariff covers.
      id: 'E', key: 'steel', title: 'Armor steel for the navy',
      product: 'armor plate', unit: 'ton', picture: null, icon: 'steel', noun: 'Armor plate', priceLabel: 'Navy price',
      asker: 'Tollandia Navy Yard', askerLine: 'The navy says its warships cannot depend on armor plate from abroad.',
      market: 200000, unitsPerWorker: 120, unitsPerRetailJob: 1e12,   // market and workers: illustrative
      factory: 960, ship: 40, oldDuty: 0, brandMk: 0, storeMk: 0,
      domCost: 1200, spread: 100, maxGrow: 0.14, fall: 0.12, demand: 0.2,
      famUnits: 0.002,
      learn: null,
      retal: { thr: 0.35, jobs: 1500, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: {
        narrow: { label: 'Armor plate only' },
        broad: { label: 'All steel',
          retal: { thr: 0.20, jobs: 5000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
          extra: { famPerRate: 800, downJobsPerRate: 300000, downValue: 90000, millJobsPerRate: 4000 } }
      },
      fam: [20, 120], jobsStars: [300, -1500], econ: [80, 400], sec: [0.2, 0.35, 0.5],
      labels: { brand: 'Steel traders', store: '' },
      noGain: 'Domestic armor plate did not grow much.',
      denyNote: 'The navy keeps buying most of its armor plate abroad.'
    },
    F: {  // source: research file, Case 6 (b): domestic share about 10%, domestic cost 1.4x import (BCG 30%, SIA up to 50%), existing duty 0% (estimate), learning 4% a year (estimate), retaliation medium, family cost about $150 a year through cars, phones and appliances (estimate). Jobs, market size and the supply-cutoff shock are illustrative (chip jobs: not found).
      id: 'F', key: 'chips', title: 'Computer chips',
      product: 'computer chips', unit: 'chip', picture: null, icon: 'chip', noun: 'Computer chips', priceLabel: 'Buyer price',
      asker: 'Tollandia Fab Alliance', askerLine: 'Chip makers say a country that cannot make its own chips is at the mercy of others.',
      market: 600e6, unitsPerWorker: 40000, unitsPerRetailJob: 1e12,
      factory: 80, ship: 3, oldDuty: 0, brandMk: 0.25, storeMk: 0,
      domCost: 116, spread: 14.5, maxGrow: 0.08, fall: 0.12, demand: 0.3,
      famUnits: 1.5,
      learn: { rate: 0.04, from: 0, cap: 0.20, lazyAfter: 0, creep: 0 },
      retal: { thr: 0.35, jobs: 3000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: { jobs: 40000, costShare: 0.10, elast: 3, convex: 3, jobValue: 100000 },
      shock: { year: 4, len: 2, jobs: 30000, jobValue: 100000 },   // illustrative: a supply cutoff: the fewer chips made in Tollandia, the more jobs lost
      scopes: null,
      fam: [15, 40], jobsStars: [0, -3500], econ: [1200, 3200], sec: [0.2, 0.32, 0.45],
      labels: { brand: 'Chip distributors', store: '' },
      noGain: 'Tollandia fabs barely grew.',
      denyNote: 'The few Tollandia fabs stay small, and the country keeps relying on imported chips.'
    }
  };
  var ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];

  function cfg(id, scope) {
    var c = CASES[id];
    if (!c.scopes) return c;
    var s = c.scopes[scope || 'narrow'], o = {};
    Object.keys(c).forEach(function (k) { o[k] = c[k]; });
    Object.keys(s).forEach(function (k) { o[k] = s[k]; });
    return o;
  }
  function chain(id, t) {
    var c = CASES[id];
    var oldDuty = c.factory * c.oldDuty, tariff = c.factory * t;
    var landed = c.factory + c.ship + oldDuty + tariff;
    var wholesale = landed * (1 + c.brandMk), shelf = wholesale * (1 + c.storeMk);
    return { factory: c.factory, ship: c.ship, oldDuty: oldDuty, tariff: tariff, landed: landed,
             brand: wholesale - landed, store: shelf - wholesale, wholesale: wholesale, shelf: shelf };
  }
  // who gets the extra shelf price: treasury, brand, store
  function split(id, t) {
    var a = chain(id, 0), b = chain(id, t);
    return { extra: clean(b.shelf - a.shelf), treasury: clean(b.tariff), brand: clean(b.brand - a.brand), store: clean(b.store - a.store) };
  }
  function domShelf(id, dc) { var c = CASES[id]; return dc * (1 + c.brandMk) * (1 + c.storeMk); }
  function target(id, landed, dc) { return logistic((landed - dc) / CASES[id].spread) * 0.95; }
  function baseline(id) {
    var c = CASES[id], lan = chain(id, 0);
    var share = target(id, lan.landed, c.domCost);
    var p = share * domShelf(id, c.domCost) + (1 - share) * lan.shelf;
    return { share: share, p: p, landed: lan.landed, jobs: share * c.market / c.unitsPerWorker };
  }

  function run(id, rate, years, scope) {
    var c = cfg(id, scope), base = baseline(id), lan0 = base.landed, X = c.extra || null;
    var share = base.share, dc = c.domCost, prot = 0, lazy = false, lazyYears = 0, retalPrev = 0, retalEver = false;
    var out = [], sumFam = 0, famYears = 0, sumJobs = 0, sumEcon = 0, sumShare = 0;
    var treasuryTotal = 0, grewUp = false, peakShare = share, lowCost = dc, maxDown = 0;
    for (var y = 1; y <= HORIZON; y++) {
      var active = y <= years, t = active ? rate : 0, notes = [];
      var ch = chain(id, t);
      // learning or laziness (only while the tariff is on)
      if (active && t > 0) {
        prot++;
        var L = c.learn;
        if (L && L.lazyAfter && prot > L.lazyAfter) {
          var cr = L.creep + (L.creepStep || 0) * lazyYears;      // creep gets stronger every lazy year
          dc = dc * (1 + cr); lazy = true; lazyYears++;
          notes.push({ tag: 'lazy', text: 'Protected too long: cost creeping up ' + Math.round(cr * 100) + '%.' });
        } else if (L && share > L.from && dc > c.domCost * (1 - L.cap) + 1e-9) {
          var nd = Math.max(c.domCost * (1 - L.cap), dc * (1 - L.rate));
          notes.push({ tag: 'learn', text: 'Domestic cost down to ' + Math.round((1 - nd / c.domCost) * 100) + '% under its start.' });
          dc = nd; lowCost = Math.min(lowCost, dc);
        }
      }
      // domestic share chases the target, limited by how fast factories can be built
      var tg = target(id, ch.landed, dc);
      var grow = c.growBy ? c.maxGrow * clamp(0.5 + (ch.landed - dc) / (c.growBy * dc), 0, 1) : c.maxGrow;
      var delta = clamp(tg - share, -c.fall, grow);
      share = clamp(share + delta, 0, 0.95);
      peakShare = Math.max(peakShare, share);
      // prices
      var pDom = domShelf(id, dc), p = share * pDom + (1 - share) * ch.shelf;
      var q = c.market * Math.pow(p / base.p, -c.demand);
      // retaliation
      var R = c.retal, intensity = (t > R.thr + 1e-9) ? clamp((t - R.thr) / (0.6 - R.thr), 0.15, 1) : 0;
      var farm = intensity > 0 ? R.jobs * intensity : retalPrev * R.recover;
      if (intensity > 0) { retalEver = true; notes.push({ tag: 'retal', text: 'Eastmark hits back: ' + Math.round(farm / 10) * 10 + ' ' + R.loss + ' lost.' }); }
      else if (farm > 1) notes.push({ tag: 'retal', text: 'Exports to Eastmark still recovering.' });
      retalPrev = farm;
      // downstream (industries that buy the product, or steel users under a broad tariff)
      var downJobs = 0, downVal = 0, millJobs = 0, famExtraBroad = 0;
      if (c.down) {
        var costUp = (p - base.p) / base.p * c.down.costShare;
        downJobs = c.down.jobs * c.down.elast * costUp * (1 + (c.down.convex || 0) * Math.max(0, costUp) / 0.02);
        downVal = downJobs * c.down.jobValue;
        if (downJobs > 20) notes.push({ tag: 'down', text: (id === 'F' ? 'Chip users' : 'Phone users') + ' pay more: ' + Math.round(downJobs / 10) * 10 + ' jobs lost.' });
      }
      if (X && t > 0) {
        downJobs = X.downJobsPerRate * t; downVal = downJobs * X.downValue; millJobs = X.millJobsPerRate * t;
        famExtraBroad = X.famPerRate * t;
        if (downJobs > 20) notes.push({ tag: 'down', text: 'Steel users pay more: ' + Math.round(downJobs / 10) * 10 + ' jobs lost in car plants and building.' });
      }
      var shockJobs = 0;
      if (c.shock && y >= c.shock.year && y < c.shock.year + c.shock.len) {
        shockJobs = c.shock.jobs * Math.pow(1 - share, 2); downVal += shockJobs * c.shock.jobValue;
        notes.push({ tag: 'shock', text: 'Imports are cut off for a while. ' + Math.round(shockJobs / 100) * 100 + ' jobs lost at chip users.' });
      }
      downJobs += shockJobs;
      maxDown = Math.max(maxDown, downJobs);
      // jobs
      var domJobs = share * q / c.unitsPerWorker, retailD = c.unitsPerRetailJob < 1e9 ? (q - c.market) / c.unitsPerRetailJob : 0;
      var netJobs = (domJobs - base.jobs) + retailD - farm - downJobs + millJobs;
      // families and the treasury
      var famExtra = (p - base.p) * c.famUnits + famExtraBroad;
      var treasury = (1 - share) * q * c.factory * t / 1e6;
      // economy: lost sales, wasted domestic cost, lost export and downstream output ($M a year)
      var dw = 0.5 * Math.max(0, p - base.p) * Math.max(0, c.market - q);
      var ineff = Math.max(0, domJobs * c.unitsPerWorker - base.jobs * c.unitsPerWorker) * Math.max(0, dc - lan0);
      var econ = (dw + ineff) / 1e6 + farm * R.jobValue / 1e6 + downVal / 1e6;
      if (!active && y === years + 1) {
        var wins = dc < lan0 - 1e-9 && share > base.share + 0.02;
        notes.unshift({ tag: 'lift', text: wins ? 'Tariff lifted. Domestic ' + c.product + ' now beat imports on their own.' : 'Tariff lifted.' });
        if (wins) grewUp = true;
      }
      if (notes.length === 0) notes.push({ tag: 'plain', text: !active ? 'Tariff gone. Domestic share ' + Math.round(share * 100) + '%.' : t > 0 ? 'Domestic share ' + Math.round(share * 100) + '%.' : 'Petition denied. Nothing changes.' });
      out.push({ year: y, active: active, t: t, landed: ch.landed, shelfImport: ch.shelf, share: share, domCost: dc, pDom: pDom, p: p,
                 q: q, qRatio: q / c.market, domJobs: domJobs, jobsDelta: domJobs - base.jobs, retailDelta: retailD, farmLoss: farm, downJobs: downJobs,
                 netJobs: netJobs, famExtra: famExtra, treasury: treasury, econ: econ, retaliating: intensity > 0, intensity: intensity,
                 importShare: 1 - share, notes: notes });
      sumJobs += netJobs; sumEcon += econ; sumShare += share;
      if (active) { sumFam += famExtra; famYears++; treasuryTotal += treasury; }
    }
    var last = out[HORIZON - 1];
    if (years < HORIZON && !(dc < lan0 - 1e-9 && last.share > base.share + 0.02)) grewUp = false;
    var sum = {
      famAvg: clean(famYears ? sumFam / famYears : 0), jobsAvg: clean(sumJobs / HORIZON), econAvg: clean(sumEcon / HORIZON),
      econPct: clean(sumEcon / HORIZON / OUTPUT * 100),
      shareAvg: sumShare / HORIZON, shareEnd: last.share, shareBase: base.share, peakShare: peakShare,
      lazy: lazy, lazyYears: lazyYears, retaliated: retalEver, grewUp: grewUp, treasuryTotal: clean(treasuryTotal),
      jobsEnd: clean(last.netJobs), baseShare: base.share, maxDown: clean(maxDown), endCost: dc, lowCost: lowCost
    };
    var stars = score(c, sum);
    return { id: id, rate: rate, years: years, scope: c.scopes ? (scope || 'narrow') : null, years10: out, anim: rate === 0 ? 1 : Math.min(HORIZON, years + 2), base: base, sum: sum, stars: stars };
  }

  function starsLow(v, lines) { return v <= lines[0] ? 3 : v <= lines[1] ? 2 : 1; }      // lower is better
  function starsHigh(v, lines) { return v >= lines[0] ? 3 : v >= lines[1] ? 2 : 1; }     // higher is better
  function score(c, s) {
    var st = { families: starsLow(s.famAvg, c.fam), jobs: starsHigh(s.jobsAvg, c.jobsStars), economy: starsLow(s.econAvg, c.econ), security: null };
    if (c.sec) st.security = s.shareAvg >= c.sec[2] ? 3 : s.shareAvg >= c.sec[1] ? 2 : s.shareAvg >= c.sec[0] ? 1 : 0;
    st.total = st.families + st.jobs + st.economy + (st.security === null ? 0 : st.security);
    st.max = st.security === null ? 9 : 12;
    return st;
  }

  // Tollbridge always stamps 60% for 8 years, and on everything (all steel, in the navy case).
  function compare(id, rate, years, scope) { return { you: run(id, rate, years, scope), toll: run(id, TOLLBRIDGE.rate, TOLLBRIDGE.years, CASES[id].scopes ? 'broad' : null) }; }

  function scopes(id) { return CASES[id].scopes ? Object.keys(CASES[id].scopes) : [null]; }
  function bestPlay(id, onlyScope) {
    var best = null;
    scopes(id).forEach(function (sc) {
      if (onlyScope && sc !== onlyScope) return;
      RATES.forEach(function (r) { YEARS.forEach(function (y) {
        if (r === 0 && y !== YEARS[0]) return;
        var res = run(id, r, y, sc);
        var tot = res.stars.total * 1000 - r * 100 - y;   // ties go to the lighter touch
        if (!best || tot > best.tot) best = { rate: r, years: y, scope: sc, stars: res.stars, tot: tot };
      }); });
    });
    return best;
  }

  // ---- plain-language text ----
  function money(n) { return n >= 1e6 ? '$' + (Math.round(n / 1e5) / 10) + ' million' : '$' + Math.round(n).toLocaleString('en-US'); }
  function pct(n) { return Math.round(n * 100) + '%'; }
  function econText(r) {
    var v = r.sum.econPct;
    return v < 0.005 ? 'less than 0.01% of output' : (Math.round(v * 100) / 100).toFixed(2) + '% of output';
  }
  // returns { headline, more: [sentences] }
  function whatHappened(id, r) {
    var c = cfg(id, r.scope), s = r.sum, ch0 = chain(id, 0), ch = chain(id, r.rate), more = [], R = c.retal;
    if (r.rate === 0) {
      return { headline: 'You denied the petition. Nothing changed for anyone.', more: [CASES[id].noun + ' stay at ' + money(ch0.shelf) + '. ' + c.denyNote] };
    }
    var gain = Math.round((s.peakShare - s.baseShare) * 100);
    var head = 'Families paid about ' + money(s.famAvg) + ' more a year' + (gain >= 3 ? ', and domestic share rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : ', and domestic production barely moved.');
    if (id === 'E' && r.scope === 'narrow') head = 'A narrow tariff lifted domestic armor plate from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + ' and families barely noticed.';
    if (id === 'E' && r.scope === 'broad') head = 'A tariff on all steel raised costs for every steel user' + (gain >= 3 ? ', while armor plate rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : '.');
    more.push('The ' + c.priceLabel.toLowerCase() + ' went from ' + money(ch0.shelf) + ' to ' + money(ch.shelf) + ' while the tariff was on.');
    if (gain >= 3) more.push('Domestic share climbed from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + (s.grewUp ? ', and it held after the tariff lifted because domestic ' + c.product + ' were now cheap enough to compete.' : (s.shareEnd < s.peakShare - 0.03 && !s.lazy ? ', but it slid back after the tariff ended because the industry was never cheap enough.' : '.')));
    else more.push(c.noGain);
    if (s.lazy) more.push('After ' + c.learn.lazyAfter + ' protected years Volta stopped pushing costs down: its cost crept back up to ' + Math.round((s.endCost / s.lowCost - 1) * 100) + '% above its best, and domestic share slid once the tariff ended.');
    if (s.retaliated) more.push('Eastmark hit back at ' + R.hit + ' and ' + R.loss + ' were lost.');
    if (s.maxDown > 100) more.push((id === 'F' ? 'Car and electronics makers' : id === 'B' ? 'Businesses that use phones' : 'Car plants and builders') + ' paid more, costing up to ' + (Math.round(s.maxDown / 100) * 100).toLocaleString('en-US') + ' jobs elsewhere.');
    return { headline: head, more: more.slice(0, 5) };
  }
  var ECON = {
    A: 'Most economists: a tariff on something the country barely makes mostly just taxes shoppers, and costs more in lost sales and retaliation than it saves in jobs.',
    B: 'Most economists: with no domestic industry to protect, a phone tariff is a tax on every family and every business that uses phones, and it invites retaliation.',
    C: 'Most economists: temporary help can work for an industry that is close to competitive and can learn, but it should have an end date, and permanent protection breeds laziness.',
    D: 'Most economists: a country that already exports planes does not need protection, and its exporter is the first to get hit when partners retaliate.',
    E: 'Most economists: a narrow tariff on a product with a real security reason protects capacity cheaply. A tariff on all steel taxes every industry that uses steel.',
    F: 'Most economists: chips are a real judgement call. Security can justify some help, but a high tariff on something other industries buy hurts those industries first.'
  };
  function verdictLine(id, you, toll) {
    var d = you.stars.total - toll.stars.total;
    if (id === 'F') return 'Chips have no single right answer: you are trading security against cost and jobs downstream.';
    return d > 0 ? 'You beat the blanket tariff.' : d === 0 ? 'A tie with the blanket tariff.' : 'The blanket tariff did better here.';
  }
  function takeaway(results) {
    var you = 0, toll = 0, wins = 0, n = results.length;
    results.forEach(function (r) { you += r.you.stars.total; toll += r.toll.stars.total; if (r.you.stars.total > r.toll.stars.total) wins++; });
    var head = you > toll ? 'You beat Tollbridge by ' + (you - toll) + ' stars.' : you === toll ? 'You tied Tollbridge.' : 'Tollbridge beat you by ' + (toll - you) + ' stars.';
    var lines = [];
    var byId = {}; results.forEach(function (r) { byId[r.id] = r; });
    lines.push('You beat the blanket tariff in ' + wins + ' of ' + n + ' cases.');
    if (byId.C && byId.C.rate > 0 && byId.C.rate <= 0.3 && byId.C.years <= 6) lines.push('Your electric-car stamp was a limited, modest one, the kind that can help an industry grow up.');
    else if (byId.C && byId.C.rate >= 0.4 && byId.C.years >= 6) lines.push('A big, long tariff on electric cars let the industry go lazy.');
    if (byId.D && byId.D.rate > 0.05) lines.push('On planes, the tariff mostly hit Tollandia\'s own exporter.');
    if (byId.E && byId.E.scope === 'broad') lines.push('On steel, going broad taxed every steel user. Narrow is cheaper.');
    else if (byId.E && byId.E.scope === 'narrow') lines.push('On steel, you kept it narrow, which protects the navy without taxing everyone.');
    if (byId.F) lines.push('Chips were the hard one: more security meant higher costs for every industry that buys chips, and reasonable people stamp it differently.');
    var base = 'Tariffs helped where a domestic industry was close to competitive and could learn, for a limited time, or where there was a real security reason, aimed narrowly. Blanket tariffs where there is little domestic production mostly raised prices and invited retaliation.';
    return { you: you, toll: toll, wins: wins, head: head, lines: lines, text: base };
  }

  return { CASES: CASES, ORDER: ORDER, RATES: RATES, YEARS: YEARS, HORIZON: HORIZON, TOLLBRIDGE: TOLLBRIDGE, OUTPUT: OUTPUT,
           cfg: cfg, chain: chain, split: split, baseline: baseline, run: run, compare: compare, bestPlay: bestPlay, scopes: scopes,
           whatHappened: whatHappened, economists: function (id) { return ECON[id]; }, verdictLine: verdictLine, takeaway: takeaway,
           money: money, pct: pct, econText: econText };
})();
if (typeof module !== 'undefined') module.exports = Desk;
