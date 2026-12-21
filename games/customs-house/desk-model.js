// Customs House model. Pure: no page access, no clock, no randomness.
// One case = one product. A run simulates 10 years: the tariff is on for `years`, then lifted.
// Every number in CASES is a rounded example for a fictional country (Tollandia, based on the US).
// Each case cites the section of docs/research/2026-12-04-tariff-desk-cases.md it comes from; values the research calls estimate or illustrative are labelled so.
var Desk = (function () {
  var HORIZON = 10;                       // scoring span: years 1 to 10
  var CHART_YEARS = 15;                   // years simulated for the charts; stars and sums use only the first HORIZON
  var RATES = []; for (var rr = 0; rr <= 200; rr += 5) RATES.push(rr / 100);   // 0 to 200% in 5% steps; the model keeps behaving up to a prohibitive tariff
  var PROHIBITIVE = 1.0;                  // from 100% up, imports collapse and history notes appear
  var COLLAPSE_FROM = 0.6;                // above this rate imports fall faster than the product model's own demand curve says
  var COLLAPSE_POW = 2;                   // illustrative: import volume at rate t is ((1 + 0.6) / (1 + t)) ^ 2 of the 60% level
  var YEARS = [2, 4, 6, 8];
  var USES = [{ key: 'keep', label: 'Keep it in the treasury' }, { key: 'rebate', label: 'Send it back to families' }, { key: 'taxcut', label: 'Cut income tax' }, { key: 'buyers', label: 'Rebate for every buyer' }];
  var LAZY_BELOW = 0.45;                  // competition under this, while protected, builds laziness
  var LAZY_RISE = 0.2, LAZY_FALL = 0.25;  // lazyRisk change per year (illustrative); cost starts creeping once it passes 1
  var PRESSURE_BAND = 0.35;               // imports count as a threat while their dock price is within this fraction above domestic cost
  var TAXCUT_GAIN = 0.1;                  // illustrative: income tax distorts work and saving; cutting it with the revenue adds 10% of the revenue to the economy (research file: income-tax cut vs rebate)
  var LEARN_GAIN_WEIGHT = 1;              // full weight: the early costs of protection are already counted in ineff (dearer domestic units) and famExtra (higher prices), so halving the later learning saving would double count them. Infant-industry gains are still rare in practice (research file, Case 3); the case numbers, not this weight, keep them modest
  var BIG_REVENUE = 100;                  // $ per family a year at which tariff revenue is "enough to matter"
  var LEADS = [0, 1, 2];                  // years of warning before the tariff starts (year 1 is the announcement)
  var TOLLBRIDGE = { rate: 0.60, years: 8 };
  var ECONOMIST = { name: 'Professor Hugo Ledger' };
  var HOUSEHOLDS = 130e6;                 // US-based: about 130 million households
  var OUTPUT = 29.3e6;                    // Tollandia's yearly output (GDP) in $M: US GDP 2024 was about $29.3 trillion (BEA); used for the GDP change in dollars and percent

  function poss(n) { return /s$/.test(n) ? n + '\'' : n + '\'s'; }
  function clean(x) { return x === 0 ? 0 : x; }                       // turns -0 into 0
  function logistic(x) { return 1 / (1 + Math.exp(-x)); }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

  var CASES = {
    A: {  // source: research file, Case 1. Josh's chosen teaching example, kept exactly: $50 shelf, factory $10, shipping $1, old duty 15% (rounded; real knit-trouser duties are about 15 to 28%), brand x2, store x2, domestic $18 (research (b) suggests a 3x gap; kept at Josh's 1.8x), 10 pairs a family a year. Market, jobs and retaliation are illustrative.
      maker: 'Tollandia mills',
      advice: { rate: 0, years: 2, scope: null, line: "Tollandia makes almost none of these, so a tariff is just a tax on shoppers, marked up twice. I would deny it." },
      id: 'A', key: 'sweat', title: 'Fashionable sweatpants',
      product: 'sweatpants', unit: 'pair', picture: 'item-sweatpants.jpg', noun: 'Sweatpants', priceLabel: 'Shelf price',
      asker: 'Tollandia Garment Guild', askerLine: 'Three small mills ask for protection from imported sweatpants.',
      market: 10e6, unitsPerWorker: 4000, unitsPerRetailJob: 15000,
      factory: 10, ship: 1, oldDuty: 0.15, brandMk: 1.0, storeMk: 1.0,
      domCost: 18, spread: 1.6, maxGrow: 0.06, fall: 0.15, demand: 1.2,
      famUnits: 10, learn: null,
      retal: { thr: 0.25, jobs: 2500, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: null,
      fam: [60, 130], jobsStars: [0, -300], econ: [15, 60], sec: null,
      labels: { brand: 'Brand and design', store: 'The store' },
      noGain: 'Barely any domestic production started: the mills were too far behind to catch up, so the tariff mostly just raised prices.',
      denyNote: 'The few Tollandia mills carry on as a niche.'
    },
    B: {  // source: research file, Case 2 (b): import $350 at the dock (USITC unit value, solid), existing duty 0% (estimate), domestic about 1.5x (estimate), domestic share 0%, family spend about $600 (estimate), retaliation risk high. Market of 130 million phones is $55B / $350 rounded (OEC, rough). Markups, jobs, downstream are illustrative.
      maker: 'Tollandia assemblers',
      advice: { rate: 0, years: 2, scope: null, line: "Nobody in Tollandia makes phones, and the cost gap is huge. A tariff would only tax every family and every business that uses one. Deny it." },
      id: 'B', key: 'phone', title: 'Smartphones',
      product: 'smartphones', unit: 'phone', picture: 'item-phone.jpg', icon: 'phone', noun: 'Smartphones', priceLabel: 'Shelf price',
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
    C: {  // source: research file, Case 3 (b): import $30,000 at the dock, existing duty 2.5%, retaliation medium. Market 1.3 million is US EV sales 2024 (Cox, solid). HOPEFUL MIDDLE CASE: the research file has domestic cost about 20% above import (estimate) and learning about 4% a year (estimate, illustrative). Here domestic cost is 13% above ($34,000) and learning is 6% a year, between the research values and the earlier, rosier setting, so a well-timed tariff can work but by less. It assumes Volta really can learn this fast, which no official could know in advance. Jobs, markups and the creep after lost competition are illustrative.
      maker: 'Volta',
      advice: { rate: 0.15, years: 6, scope: null, line: "Volta is close to competitive and can learn, if it gets the sales. Give it a modest tariff for a few years, then take it away so it keeps cutting costs: 15% for 6 years." },
      id: 'C', key: 'ev', title: 'Electric cars',
      product: 'electric cars', unit: 'car', picture: 'item-car.jpg', noun: 'Electric cars', priceLabel: 'Dealer price',
      asker: 'Volta Motors', askerLine: 'Tollandia\'s own electric carmaker asks for time to catch up.',
      market: 1.3e6, unitsPerWorker: 16, unitsPerRetailJob: 40,
      factory: 28000, ship: 1300, oldDuty: 0.025, brandMk: 0, storeMk: 0.10,
      domCost: 34000, spread: 2000, maxGrow: 0.06, fall: 0.15, demand: 1.0, growBy: 0.10,   // domCost 13% above landed; spread widened a little (illustrative) so Volta starts at about 11%; growth speed unchanged
      trend: 0.03, trendNote: 'Eastmark cars get cheaper.',   // illustrative: Eastmark's subsidised EV makers keep cutting prices (real Chinese EV prices fell fast 2022 to 2024; the research suggests about 3%). Domestic cost now also follows the trend in proportion to scale, so a grown-up Volta keeps pace; see research file, Trends
      famUnits: 0.13,
      learn: { rate: 0.06, from: 0.15, cap: 0.20, creep: 0.04, creepStep: 0.03 },   // 6% a year (research: about 4%); learning starts at 15% of sales (illustrative, was 25%: Volta starts smaller now); creep unchanged
      retal: { thr: 0.30, jobs: 3000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: null,
      fam: [400, 900], jobsStars: [9000, 0], econ: [200, 600], sec: null,
      labels: { brand: 'Importer', store: 'The dealer' },
      noGain: 'Volta never got big enough to start learning, so the tariff mostly just raised car prices.',
      denyNote: 'Volta Motors stays a small player with no push to cut costs.'
    },
    D: {  // source: research file, Case 4 (b): import $100M and domestic about the same, existing duty 0% (estimate), learning about 1% a year, retaliation very high, family cost about $300 a year through fares (estimate). Domestic share 70%, market and jobs are illustrative (not sourced).
      maker: 'Aerolux',
      advice: { rate: 0, years: 2, scope: null, line: "Aerolux already wins orders in Tollandia and abroad, and the first thing partners hit back at is its exports. A wall around the market protects nothing it needs. Deny it." },
      id: 'D', key: 'plane', title: 'Passenger airplanes',
      product: 'passenger airplanes', unit: 'plane', picture: 'item-plane.jpg', icon: 'plane', noun: 'Passenger airplanes', priceLabel: 'Airline price',
      asker: 'Aerolux Aircraft', askerLine: 'Aerolux wants a wall around the domestic market. It already sells planes around the world.',
      market: 400, unitsPerWorker: 0.015, unitsPerRetailJob: 1e12,
      factory: 99.4e6, ship: 0.6e6, oldDuty: 0, brandMk: 0, storeMk: 0,
      domCost: 97e6, spread: 3e6, maxGrow: 0.05, fall: 0.15, demand: 0.5,
      famUnits: 0.000003, learn: null,   // the research file estimates about 1% a year, but Aerolux is already a mature, world-competitive maker; protection buys it no learning it isn't already getting from world sales (illustrative)
      retal: { thr: 0, floor: 0.5, histNote: 'History: any US tax on planes brought tit-for-tat in the Airbus-Boeing fight. Tariffs in 2019, EU tariffs back in 2020, then a truce in 2021.', jobs: 30000, jobValue: 150000, recover: 0.5, hit: 'Tollandia\'s aircraft sales', loss: 'aircraft jobs', tile: 'Plane exports', exporter: 'plane' },
      down: null, scopes: null,
      fam: [8, 25], jobsStars: [0, -400], econ: [250, 700], sec: null,
      labels: { brand: 'Brokers', store: '' },
      noGain: 'Aerolux already builds most of the planes Tollandia buys, so a tariff added almost no protection.',
      denyNote: 'Aerolux keeps winning orders in Tollandia and abroad.'
    },
    E: {  // source: research file, Case 5 (b): import $1,000/ton and domestic $1,200/ton (illustrative, not sourced), existing duty 0%, learning 0 (mature). Defense is about 3% of steel output (CRS). Broad scope per 2018 evidence: about 1,000 steel jobs gained vs about 75,000 manufacturing jobs lost at a 25% tariff (Econofact; Flaaen and Pierce), family cost $100-300 (estimate). Scope = what the tariff covers.
      maker: 'Tollandia armor mills',
      advice: { rate: 0.4, years: 8, scope: 'narrow', line: "There is a real security reason here, so keep it narrow: tariff armor plate only, not all steel, or every steel user pays. 40% for 8 years." },
      id: 'E', key: 'steel', title: 'Armor steel for the navy',
      product: 'armor plate', unit: 'ton', picture: 'item-armor.jpg', icon: 'steel', noun: 'Armor plate', priceLabel: 'Navy price',
      asker: 'Tollandia Navy Yard', askerLine: 'The navy says its warships cannot depend on armor plate from abroad.',
      market: 200000, unitsPerWorker: 120, unitsPerRetailJob: 1e12,   // market and workers: illustrative
      factory: 960, ship: 40, oldDuty: 0, brandMk: 0, storeMk: 0,
      domCost: 1200, spread: 100, maxGrow: 0.14, fall: 0.12, demand: 0.2,
      trend: 0.015, trendNote: 'Imported steel gets cheaper.',   // illustrative: global steel overcapacity (OECD Steel Committee); see research file, Trends
      famUnits: 0.002,
      learn: null,
      retal: { thr: 0.35, jobs: 1500, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: {
        narrow: { label: 'Armor plate only' },
        broad: { label: 'All steel',
          retal: { thr: 0.20, jobs: 5000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
          extra: { famPerRate: 800, treasuryPerRate: 150,   // treasuryPerRate: illustrative; the 2018 US steel and aluminum tariffs raised a few $B a year (about $5B / 130M households is about $38 at 25%)
             downJobsPerRate: 300000, downValue: 90000, millJobsPerRate: 4000 } }
      },
      fam: [20, 120], jobsStars: [300, -1500], econ: [80, 400], sec: [0.2, 0.35, 0.5],
      labels: { brand: 'Steel traders', store: '' },
      noGain: 'Domestic armor plate did not grow much.',
      denyNote: 'The navy keeps buying most of its armor plate abroad.'
    },
    F: {  // source: research file, Case 6 (b): domestic share about 10%, domestic cost 1.4x import (BCG 30%, SIA up to 50%), existing duty 0% (estimate), learning 4% a year (estimate), retaliation medium, family cost about $150 a year through cars, phones and appliances (estimate). Jobs, market size and the supply-cutoff shock are illustrative (chip jobs: not found).
      maker: 'Tollandia fabs',
      advice: { rate: 0.1, years: 8, scope: null, line: "Honestly, chips are a judgement call: security against cost and jobs downstream. My own pick is a modest tariff held for a long while: 10% for 8 years." },
      id: 'F', key: 'chips', title: 'Computer chips',
      product: 'computer chips', unit: 'chip', picture: 'item-chip.jpg', icon: 'chip', noun: 'Computer chips', priceLabel: 'Buyer price',
      asker: 'Tollandia Fab Alliance', askerLine: 'Chip makers say a country that cannot make its own chips is at the mercy of others.',
      market: 600e6, unitsPerWorker: 40000, unitsPerRetailJob: 1e12,
      factory: 80, ship: 3, oldDuty: 0, brandMk: 0.25, storeMk: 0,
      domCost: 116, spread: 14.5, maxGrow: 0.08, fall: 0.12, demand: 0.3,
      trend: 0.02, trendNote: 'Imported chips get cheaper.',   // US share of world chip making fell from about 37% in 1990 to about 12% in 2020 (SIA/BCG 2020); see research file, Trends
      famUnits: 1.5,
      learn: { rate: 0.03, from: 0, cap: 0.20, creep: 0 },
      retal: { thr: 0.35, jobs: 3000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: { jobs: 40000, costShare: 0.10, elast: 3, convex: 3, jobValue: 100000 },
      shock: { year: 4, len: 2, jobs: 30000, jobValue: 100000 },   // illustrative: a supply cutoff: the fewer chips made in Tollandia, the more jobs lost
      scopes: null,
      fam: [15, 40], jobsStars: [-1000, -3000], econ: [1200, 3000], sec: [0.2, 0.32, 0.45],
      labels: { brand: 'Chip distributors', store: '' },
      noGain: 'Tollandia fabs barely grew.',
      denyNote: 'The few Tollandia fabs stay small, and the country keeps relying on imported chips.'
    },
    G: {  // BONUS. source: research file, "Blanket tariff" section. One rate on ALL imports from every country, in a simple whole-economy model (runAgg), not the product model. Rounded examples based on the US: goods imports $3.3T, GDP $29.3T, consumer spending 68% of GDP, 130 million households.
      agg: true, maker: 'Tollandia factories',
      advice: { rate: 0, years: 2, scope: null, line: "A tariff on everything taxes every family, every factory that uses imported parts, and every exporter that gets hit back. The numbers do not work, even at a low rate. Deny it." },
      id: 'G', key: 'blanket', title: 'A tariff on everything', bonus: true,
      product: 'goods', unit: 'basket', picture: 'item-crates.jpg', icon: 'steel', noun: 'Everything imported', priceLabel: 'Price of a basket of goods',
      asker: 'Tollandia First Committee', askerLine: 'Bonus case. The committee wants one tariff on every import from every country.',
      market: 1, unitsPerWorker: 1, unitsPerRetailJob: 1e12,
      factory: 100, ship: 0, oldDuty: 0, brandMk: 0, storeMk: 0,
      domCost: 100, spread: 10, maxGrow: 0.12, fall: 0.15, demand: 1, famUnits: 1, learn: null,
      retal: { thr: 0, jobs: 0, jobValue: 150000, recover: 0.5, hit: 'Tollandia\'s exports, in every industry', loss: 'export jobs', tile: 'Exports', exporter: 'crates' },
      down: null, scopes: null,
      fam: [500, 2000], jobsStars: [0, -100000], econ: [5000, 25000], sec: null,
      labels: { brand: '', store: '' },
      noGain: 'Few new factories opened, so the tariff mostly just raised prices.',
      denyNote: 'Trade carries on as before.'
    }
  };
  var AGG = {
    goodsImports: 3.3e6,      // $M: US goods imports 2024 about $3.3 trillion (BEA: total $4.1T less services $0.81T)
    cover: 0.7,               // share of goods imports a uniform tariff would really tax; calibrated so a 17% average rate collects about $250B a year (CBO, Nov 2025: $2.5 trillion over 10 years at 16.5%)
    elast: 3,                 // import volume ~ (1 + t) ^ -3 (illustrative, between the 2 to 4 the research file lists)
    speed: 0.85,              // share of the gap to the new import level closed each year
    capGrow: 0.12, capFall: 0.15,   // domestic makers can add 12% of the old import volume a year; capacity melts away 15% a year when it is not needed
    theta: 0.5,               // domestic substitutes cost, on average, half the tariff more than the import did
    pce: 0.68,                // consumer spending is 68% of GDP (BEA 2024: $19.9T of $29.3T)
    exportJobs: 5.8e6,        // jobs supported by goods exports: 5.7 to 5.9 million (ITA, 2022-23)
    exportLoss: 0.20,         // share of export jobs lost at retaliation strength 1 (60%): illustrative
    userJobs: 12.8e6,         // manufacturing jobs 2024 (BLS): factories that use imported parts
    userElast: 1.0,           // jobs lost in import-using industries per 1% rise in consumer prices: illustrative
    baseJobs: 12.8e6, nu: 0.15, perJob: 500000,   // jobs gained in import-competing factories: output replaced / 500,000 per job, and only 15% are net new (illustrative: the rest come from other work)
    jobValue: 150000, userValue: 90000,   // $ of output per job lost in exports / import-using industries (illustrative)
    importShare0: 0.10        // imports are about 10% of everything bought: 3.3 / (29.3 + 3.3)
  };
  var HIST_SMOOT = 'History: under the Smoot-Hawley tariff of 1930 and falling prices, US duties on dutiable imports went from about 40% (1929) to about 59% (1932). Partners hit back and trade collapsed.';
  var HIST_CHINA = 'History: in April 2025 the US tariff on China reached 145% and China\'s on the US 125%. By May, US sea imports from China were down about 29% on the year, and both sides cut the rates in a truce.';
  var ORDER = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  function cfg(id, scope) {
    var c = CASES[id];
    if (!c.scopes) return c;
    var s = c.scopes[scope || 'narrow'], o = {};
    Object.keys(c).forEach(function (k) { o[k] = c[k]; });
    Object.keys(s).forEach(function (k) { o[k] = s[k]; });
    return o;
  }
  // y = years from today (default 0). A trend makes the import's factory price fall every year, tariff or not.
  function chain(id, t, y) {
    var c = CASES[id], f = c.factory * Math.pow(1 - (c.trend || 0), y || 0);
    var oldDuty = f * c.oldDuty, tariff = f * t;
    var landed = f + c.ship + oldDuty + tariff;
    var wholesale = landed * (1 + c.brandMk), shelf = wholesale * (1 + c.storeMk);
    return { factory: f, ship: c.ship, oldDuty: oldDuty, tariff: tariff, landed: landed,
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
    if (c.agg) return { share: 1 - AGG.importShare0, p: 100, landed: 100, jobs: AGG.baseJobs };
    var share = target(id, lan.landed, c.domCost);
    var p = share * domShelf(id, c.domCost) + (1 - share) * lan.shelf;
    return { share: share, p: p, landed: lan.landed, jobs: share * c.market / c.unitsPerWorker };
  }

  var NOTAX = {};   // memo: the no-tariff path per case and scope
  function noTariff(id, scope) { var k = id + '/' + (scope || ''); return NOTAX[k] || (NOTAX[k] = run(id, 0, 2, scope).yearsAll); }
  function run(id, rate, years, scope, lead, opts) {
    if (CASES[id].agg) return runAgg(id, rate, years, lead, opts);
    lead = rate > 0 ? (lead || 0) : 0;
    opts = opts || {};
    var taper = !!opts.taper && rate > 0, use = (rate > 0 && opts.use) ? opts.use : 'keep';
    var ret = use === 'rebate' || use === 'taxcut';   // the money comes back to families
    var c = cfg(id, scope), base = baseline(id), lan0 = base.landed, X = c.extra || null;
    var share = base.share, dc = c.domCost, prot = 0, lazy = false, lazyYears = 0, retalPrev = 0, retalEver = false;
    var nt = rate > 0 ? noTariff(id, scope) : null;   // families are measured against the no-tariff price of the same year
    var sumParts = { buys: 0, dom: 0, exports: 0, users: 0, gains: 0 };
    var out = [], sumFam = 0, famYears = 0, sumJobs = 0, sumEcon = 0, sumShare = 0;
    var treasuryTotal = 0, sumTreas = 0, treasYears = 0, treasTotalB = 0, grewUp = false, peakShare = share, lowCost = dc, maxDown = 0;
    var snap = null, building = share;
    var tf = 1, lazyRaw = 0, histDone = false, peakRev = 0, bigNoted = false, laffNoted = false, buyNoted = false;
    var sumFamNet = 0, sumRebate = 0, cheaper = false, sumMaker = 0;
    for (var y = 1; y <= CHART_YEARS; y++) {
      var active = y > lead && y <= lead + years, notes = [], hist = null;
      var t = active ? (taper ? rate * (years - (y - lead) + 1) / years : rate) : 0;
      var announced = rate > 0 && y <= lead, launch = lead > 0 && y === lead + 1, launchNote = false;
      var verb = /s$/.test(c.maker) ? ' start building.' : ' starts building.';
      var ch = chain(id, t, y), prevShare = share;
      var L = c.learn, dcStart = dc, creeping = false;
      // the world keeps getting cheaper: a domestic industry with scale keeps pace, a tiny one falls behind
      if (c.trend) { var sf = clamp(share / ((L && L.from > 0) ? L.from : 0.25), 0, 1), tfy = 1 - c.trend * sf; dc = dc * tfy; tf = tf * tfy; }
      // competition: how much real pressure the domestic makers face (imports still on the shelf, and close on price at the dock)
      var pressure = clamp(1 - (ch.landed / dc - 1) / PRESSURE_BAND, 0, 1), competition = clamp(0.5 * (1 - share) + 0.5 * pressure, 0, 1);
      var protectedNow = active && t > 0;
      if (protectedNow && competition < LAZY_BELOW) lazyRaw = Math.min(1.4, lazyRaw + LAZY_RISE); else lazyRaw = Math.max(0, lazyRaw - LAZY_FALL);
      // learning or laziness (only while the tariff is on)
      if (protectedNow) {
        prot++;
        if (L && L.creep && lazyRaw > 1 + 1e-9) {
          var cr = L.creep + (L.creepStep || 0) * lazyYears;      // creep gets stronger every lazy year
          dc = dc * (1 + cr); lazy = true; lazyYears++; creeping = true;
          notes.push({ tag: 'lazy', text: 'Little competition left: ' + c.maker + ' stops cutting costs (+' + Math.round(cr * 100) + '%).' });
          if (!histDone) hist = 'History: India\'s Ambassador car barely changed for decades behind high tariffs.';
        } else if (L && share > L.from && dc > c.domCost * tf * (1 - L.cap) + 1e-9) {
          dc = Math.max(c.domCost * tf * (1 - L.cap), dc * (1 - L.rate));
        }
      }
      var costNote = !creeping && dc < dcStart * 0.98 - 1e-9 ? { tag: 'learn', text: poss(c.maker) + ' cost per ' + c.unit + ' falls to ' + money(dc) + ' (\u2212' + Math.max(1, Math.round((1 - dc / c.domCost) * 100)) + '%).' } : null;
      if (costNote && protectedNow) { notes.push(costNote); costNote = null; }
      if (!creeping) lowCost = Math.min(lowCost, dc / tf);   // best cost so far in start-of-run prices, so the world trend does not hide the creep
      // domestic share chases the target, limited by how fast factories can be built
      var tg = target(id, ch.landed, dc);
      var grow = c.growBy ? c.maxGrow * clamp(0.5 + (ch.landed - dc) / (c.growBy * dc), 0, 1) : c.maxGrow;
      var delta = clamp(tg - share, -c.fall, grow);
      share = clamp(share + delta, 0, 0.95);
      if (announced) {
        // makers build for the coming tariff but produce nothing yet; share keeps its normal path
        var chA = chain(id, rate, y), tgA = target(id, chA.landed, dc);
        var growA = c.growBy ? c.maxGrow * clamp(0.5 + (chA.landed - dc) / (c.growBy * dc), 0, 1) : c.maxGrow;
        var before = building;
        building = Math.max(building, Math.min(tgA, building + growA));
        if (y === 1) notes.push(tgA - share < 0.02 ? { tag: 'build', text: 'Tariff announced. Nobody builds: still far cheaper to import.' } : { tag: 'build', text: 'Tariff announced for year ' + (lead + 1) + '. ' + c.maker + verb });
        else if (building - before >= 0.005) notes.push({ tag: 'build', text: c.maker + (/s$/.test(c.maker) ? ' keep' : ' keeps') + ' building: capacity for ' + Math.round(building * 100) + '% of the market.' });
        if (y === lead) notes.push({ tag: 'stock', text: 'Importers stock up before the tariff starts.' });
      }
      if (launch && active) {
        var growL = c.growBy ? c.maxGrow * clamp(0.5 + (ch.landed - dc) / (c.growBy * dc), 0, 1) : c.maxGrow;
        var opened = Math.max(share, Math.min(tg, building + growL));   // the built plants open at once, and the usual first-year growth comes on top
        if (opened > share + 0.005) { share = clamp(opened, 0, 0.95); launchNote = true; notes.push({ tag: 'grow', text: 'New plants open as the tariff starts: domestic share ' + Math.round(share * 100) + '%.' }); }
      }
      peakShare = Math.max(peakShare, share);
      // prices
      if (!launchNote && share - prevShare >= 0.05 - 1e-9) notes.push({ tag: 'grow', text: 'New factories open: domestic share ' + Math.round(share * 100) + '%.' });
      var stockCut = launch ? 0.75 : 1;   // importers stocked up before the tariff, so the first tariff year collects less
      // buyers rebate: the tariff money lowers the price of every unit sold, whoever made it
      var rbUnit = use === 'buyers' && t > 0 ? (1 - share) * ch.tariff * stockCut : 0;
      // prohibitive tariffs: fewer and fewer imports arrive, and domestic makers (limited by how fast factories go up) charge more as they cannot fill the gap
      var coll = t > COLLAPSE_FROM ? Math.pow((1 + COLLAPSE_FROM) / (1 + t), COLLAPSE_POW) : 1;
      var shelfImp = ch.shelf - rbUnit, pDomRaw = domShelf(id, dc) - rbUnit;
      var pDom = pDomRaw + Math.max(0, shelfImp - pDomRaw) * (1 - coll) * (1 - share);
      var impW = (1 - share) * coll, p = (share * pDom + impW * shelfImp) / (share + impW);
      var q = c.market * Math.pow(p / base.p, -c.demand), qAct = q * (share + impW);   // qAct: units really bought (the rest go without)
      // retaliation
      var R = c.retal, intensity = (t > R.thr + 1e-9) ? clamp((t - R.thr) / (0.6 - R.thr), R.floor || 0.15, 1) + (t > 0.6 ? 0.75 * (t - 0.6) / 1.4 : 0) : 0;   // keeps worsening above 60%: 1.75 at 200%
      var farm = intensity > 0 ? R.jobs * intensity : retalPrev * R.recover;
      if (coll < 0.5) notes.push({ tag: 'collapse', text: 'Almost no ' + c.product + ' can be imported now. Domestic makers cannot fill the gap, so prices jump.' });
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
      var domJobs = share * q / c.unitsPerWorker, retailD = c.unitsPerRetailJob < 1e9 ? (qAct - c.market) / c.unitsPerRetailJob : 0;
      var netJobs = (domJobs - base.jobs) + retailD - farm - downJobs + millJobs;
      // families and the treasury
      // buyers who are pushed from an import they chose onto a domestic one are not better off: those extra units count at no less than the no-tariff import price,
      // less any saving that came from the tariff making domestic makers cheaper than they would have been (learning)
      var floorAdj = 0, learnGain = 0, ntY = nt ? nt[y - 1] : null;
      if (ntY && !announced) {
        var mult = (1 + c.brandMk) * (1 + c.storeMk), floorP = ntY.shelfImport - Math.max(0, ntY.domCost - dc) * mult;
        floorAdj = Math.max(0, share - ntY.share) * Math.max(0, floorP - domShelf(id, dc));
      }
      var famExtra = nt && !announced ? (p + floorAdj - nt[y - 1].p) * c.famUnits + famExtraBroad : 0;
      var treasury = (1 - share) * q * coll * c.factory * t / 1e6 * stockCut;
      // who gained: the price premium protected domestic makers get over what buyers would have paid with no tariff, on every domestic unit, at the maker's own price (shelf price less brand and store markups), $M a year.
      // It is money moved from buyers to the makers' owners and workers (it pays their higher costs as well as any profit), not new output; zero if learning has made them cheaper than the no-tariff price
      var makerGain = ntY && !announced && t > 0 ? Math.max(0, pDom - ntY.p) / ((1 + c.brandMk) * (1 + c.storeMk)) * share * q / 1e6 : 0;
      var treasPerFam = ((1 - share) * (q / c.market) * coll * c.famUnits * ch.tariff + (X && t > 0 ? X.treasuryPerRate * t * coll : 0)) * stockCut;
      // economy: lost sales, wasted domestic cost, lost export and downstream output ($M a year)
      var dw = 0.5 * Math.max(0, p - base.p) * Math.max(0, c.market - qAct);
      var ineff = Math.max(0, domJobs * c.unitsPerWorker - base.jobs * c.unitsPerWorker) * Math.max(0, dc - lan0);
      var econ = (dw + ineff) / 1e6 + farm * R.jobValue / 1e6 + downVal / 1e6;
      // gain: cheaper domestic makers than the tariff-free path would have had, beating the no-tariff import price (infant-industry success; rare in practice)
      var gainRaw = share * q * Math.max(0, chain(id, 0, y).landed - dc);
      if (ntY && !announced && dc < ntY.domCost - 1e-9) learnGain = LEARN_GAIN_WEIGHT * Math.max(0, gainRaw - ntY.gainRaw) / 1e6;
      econ -= learnGain;
      if (ntY && !announced && y <= HORIZON && dc < ntY.domCost * 0.99) cheaper = true;
      var taxGain = use === 'taxcut' && t > 0 ? TAXCUT_GAIN * treasury : 0;
      econ -= taxGain;
      var parts = { buys: dw / 1e6, dom: ineff / 1e6, exports: farm * R.jobValue / 1e6, users: downVal / 1e6, gains: learnGain + taxGain };
      // taxGain: illustrative: a cut in income tax distorts work and saving less than the tariff money would
      var rebatePF = ret && t > 0 ? treasPerFam : 0, famNet = famExtra - rebatePF;
      if (!active && !announced && y === lead + years + 1) {
        var wins = dc < lan0 - 1e-9 && share > base.share + 0.02;
        notes.unshift({ tag: 'lift', text: wins ? 'Tariff lifted. Domestic ' + c.product + ' now beat imports on their own.' : 'Tariff lifted.' });
        if (wins) grewUp = true;
      }
      if (notes.length === 0 && announced) notes.push({ tag: 'plain', text: 'Tariff starts in year ' + (lead + 1) + '. Domestic share ' + Math.round(share * 100) + '%.' });
      if (notes.length === 0 && c.trend && active && t === 0 && share < prevShare - 1e-9) notes.push({ tag: 'trend', text: c.trendNote + ' Domestic share falls to ' + Math.round(share * 100) + '%.' });
      if (notes.length === 0) notes.push({ tag: 'plain', text: !active ? 'Tariff gone. Domestic share ' + Math.round(share * 100) + '%.' : t > 0 ? 'Domestic share ' + Math.round(share * 100) + '%.' : 'Petition denied. Nothing changes.' });
      if (costNote) notes.push(costNote);   // no tariff: the cost fall is only the world trend, so it goes after the share note
      // revenue, rebate and history notes (added last so they never replace the plain note)
      var revBig = t > 0 && treasPerFam >= BIG_REVENUE;
      if (revBig && !bigNoted) { bigNoted = true; notes.push({ tag: 'revenue', text: 'The tariff now raises about ' + money(treasPerFam) + ' per family a year: enough to matter.' }); }
      if (t > 0 && !launch) {
        var perPt = treasPerFam / t;
        if (perPt > peakRev) peakRev = perPt;
        else if (!laffNoted && peakRev > 0 && perPt <= peakRev * 0.7 && treasPerFam > 0) { laffNoted = true; notes.push({ tag: 'revenue', text: 'Imports are drying up, so the tariff collects less each year.' }); }
      }
      if (use === 'buyers' && t > 0 && !buyNoted) { buyNoted = true; notes.push({ tag: 'rebate', text: 'Every buyer gets a rebate, whoever made it \u2014 allowed under trade rules.' }); }
      if (!hist && !histDone) {
        if (t >= PROHIBITIVE - 1e-9) hist = t >= 1.4 - 1e-9 ? HIST_CHINA : HIST_SMOOT;
        else if (R.histNote && intensity > 0) hist = R.histNote;
        else if (taper && !active && !announced && y === lead + years + 1 && !lazy && share > base.share + 0.03) hist = 'History: Harley-Davidson\'s 1983 tariff fell every year, and Harley asked to end it early.';
        else if (id === 'C' && rate >= 0.4 && active && y === lead + years) hist = 'History: in 1981 the US limited Japanese car imports. Car prices rose, and Japan\'s makers moved upmarket and built plants in the US.';
      }
      if (hist && !histDone) { histDone = true; notes.push({ tag: 'history', text: hist }); }
      out.push({ year: y, active: active, announced: announced, building: building, t: t, landed: ch.landed, importDock: ch.landed, importDockNoTariff: chain(id, 0, y).landed, pNoTariff: nt ? nt[y - 1].p : p, shelfDom: pDom, shelfImport: shelfImp, share: share, domCost: dc, pDom: pDom, p: p,
                 q: q, qRatio: q / c.market, domJobs: domJobs, jobsMaking: domJobs, jobsDelta: domJobs - base.jobs, retailDelta: retailD, farmLoss: farm, downJobs: downJobs,
                 netJobs: netJobs, famExtra: clean(famExtra), treasury: treasury, treasuryPerFam: clean(treasPerFam), makerGain: clean(makerGain), econ: econ, parts: parts, gainRaw: gainRaw, econGain: learnGain, retaliating: intensity > 0, intensity: intensity,
                 importShare: 1 - share, competition: competition, lazyRisk: Math.min(1, lazyRaw), rebatePerFam: clean(rebatePF), famNet: clean(famNet), revenueBig: revBig, notes: notes });
      if (y > HORIZON) continue;
      sumJobs += netJobs; sumEcon += econ; sumShare += share; Object.keys(parts).forEach(function (k) { sumParts[k] += parts[k]; });
      if (y === HORIZON) snap = { peakShare: peakShare, maxDown: maxDown };
      if (active) { sumFam += famExtra; sumFamNet += famNet; sumRebate += rebatePF; famYears++; treasuryTotal += treasury; if (t > 0) { sumTreas += treasPerFam; treasYears++; treasTotalB += treasPerFam * HOUSEHOLDS / 1e9; sumMaker += makerGain; } }
    }
    peakShare = snap.peakShare; maxDown = snap.maxDown;
    var last = out[HORIZON - 1];
    if (lead + years < HORIZON && !(dc < lan0 - 1e-9 && last.share > base.share + 0.02)) grewUp = false;
    var tpf = treasYears ? sumTreas / treasYears : 0, famA = famYears ? sumFam / famYears : 0;
    var sum = {
      treasuryPerFamAvg: clean(tpf), treasuryTotalB: clean(treasTotalB), rebateGap: clean(treasYears ? famA - tpf : 0), makerGainAvg: clean(treasYears ? sumMaker / treasYears : 0),
      famAvg: clean(famYears ? sumFam / famYears : 0), famNetAvg: clean(famYears ? sumFamNet / famYears : 0), rebateAvg: clean(famYears ? sumRebate / famYears : 0), use: use, taper: taper, jobsAvg: clean(sumJobs / HORIZON), econAvg: clean(sumEcon / HORIZON),
      econPct: clean(sumEcon / HORIZON / OUTPUT * 100), gdpAvg: clean(-sumEcon / HORIZON), gdpPct: clean(-sumEcon / HORIZON / OUTPUT * 100),
      parts: { buys: sumParts.buys / HORIZON, dom: sumParts.dom / HORIZON, exports: sumParts.exports / HORIZON, users: sumParts.users / HORIZON, gains: sumParts.gains / HORIZON },
      shareAvg: sumShare / HORIZON, shareEnd: last.share, shareBase: base.share, peakShare: peakShare,
      cheaper: cheaper, lazy: lazy, lazyYears: lazyYears, retaliated: retalEver, grewUp: grewUp, treasuryTotal: clean(treasuryTotal),
      jobsEnd: clean(last.netJobs), baseShare: base.share, maxDown: clean(maxDown), endCost: dc, lowCost: lowCost * tf
    };
    var stars = score(c, sum);
    return { id: id, rate: rate, years: years, lead: lead, opts: { taper: taper, use: use }, scope: c.scopes ? (scope || 'narrow') : null, years10: out.slice(0, HORIZON), yearsAll: out, anim: rate === 0 ? 1 : Math.min(HORIZON, lead + years + 2), base: base, sum: sum, stars: stars };
  }

  // ---- the bonus case: one tariff on everything, a whole-economy model ----
  // Same output shape as run(), so every screen works. Money in $M. m = imports as a share of the usual volume; f = share of the usual import volume that domestic makers now fill; u = the part nobody fills (bought by no one).
  function runAgg(id, rate, years, lead, opts) {
    lead = rate > 0 ? (lead || 0) : 0; opts = opts || {};
    var A = AGG, c = CASES[id], base = baseline(id), R = c.retal;
    var taper = !!opts.taper && rate > 0, use = (rate > 0 && opts.use) ? opts.use : 'keep', ret = use === 'rebate' || use === 'taxcut';
    var I0 = A.goodsImports * A.cover, M = 1, cap = 0, retalPrev = 0, retalEver = false, peakRev = 0, laffNoted = false, histDone = false, bigNoted = false, collNoted = false;
    var sumMaker = 0, out = [], sumFam = 0, famYears = 0, sumJobs = 0, sumEcon = 0, sumShare = 0, sumFamNet = 0, sumRebate = 0, sumTreas = 0, treasYears = 0, treasTotalB = 0, treasuryTotal = 0, maxDown = 0, peakShare = base.share;
    var sumParts = { buys: 0, dom: 0, exports: 0, users: 0, gains: 0 };
    for (var y = 1; y <= CHART_YEARS; y++) {
      var active = y > lead && y <= lead + years, notes = [];
      var t = active ? (taper ? rate * (years - (y - lead) + 1) / years : rate) : 0;
      var announced = rate > 0 && y <= lead, launch = lead > 0 && y === lead + 1;
      var tgt = Math.pow(1 + t, -A.elast); M = M + A.speed * (tgt - M);
      var gap = Math.max(0, 1 - M);
      if (gap > cap) cap = Math.min(gap, cap + A.capGrow); else cap = Math.max(gap, cap - A.capFall);
      var f = Math.min(gap, cap), u = gap - f;
      var theta = A.theta + (1 - A.theta) * (gap > 1e-9 ? u / gap : 0) * 0.5;   // while domestic makers cannot fill the gap they charge nearer the import price
      var spend = I0 * t * (M + theta * f);                              // extra yearly cost to buyers, $M
      var dP = spend / (OUTPUT * A.pce);                                  // consumer price rise, fraction
      var treasury = I0 * t * M, treasPF = treasury * 1e6 / HOUSEHOLDS;
      var famExtra = spend * 1e6 / HOUSEHOLDS - (use === 'buyers' ? treasPF : 0);
      var iy = t > 0 ? clamp(t / 0.6, 0.05, 1) + (t > 0.6 ? 0.75 * (t - 0.6) / 1.4 : 0) : 0;
      var expLost = iy > 0 ? A.exportJobs * A.exportLoss * iy : retalPrev * R.recover; retalPrev = expLost;
      var downJobs = A.userJobs * A.userElast * dP, gained = A.nu * f * I0 * 1e6 / A.perJob;
      var netJobs = gained - expLost - downJobs;
      var makerGain = Math.max(0, theta - A.theta) * t * f * I0;   // the price premium domestic makers charge above the basic half-tariff cost gap, while they cannot fill the gap, $M a year (money moved from buyers)
      var parts = { buys: 0.5 * t * u * I0, dom: 0.5 * t * f * I0, exports: expLost * A.jobValue / 1e6, users: downJobs * A.userValue / 1e6, gains: use === 'taxcut' ? TAXCUT_GAIN * treasury : 0 };
      var econ = parts.buys + parts.dom + parts.exports + parts.users - parts.gains;
      var impUnits = A.importShare0 * M / (1 - A.importShare0 + A.importShare0 * (M + f)), share = 1 - impUnits;
      peakShare = Math.max(peakShare, share);
      var rebatePF = ret && t > 0 ? treasPF : 0, famNet = famExtra - rebatePF;
      var pDomY = 100 * (1 + theta * t);
      if (announced) notes.push({ tag: 'build', text: y === 1 ? 'Tariff announced for year ' + (lead + 1) + '. Nothing changes yet.' : 'Importers wait. Tariff starts in year ' + (lead + 1) + '.' });
      if (iy > 0) { retalEver = true; notes.push({ tag: 'retal', text: 'Partners hit back at every export: ' + (Math.round(expLost / 1000) * 1000).toLocaleString('en-US') + ' export jobs lost.' }); }
      else if (expLost > 1000) notes.push({ tag: 'retal', text: 'Exports are still recovering.' });
      if (t > 0 && M < 0.5) notes.push({ tag: 'collapse', text: 'Imports fall to ' + Math.round(M * 100) + '% of their old level, from 10% of what is bought to ' + (Math.round(impUnits * 1000) / 10) + '%. Domestic makers cannot fill the gap, so prices jump.' });
      if (downJobs > 20000) notes.push({ tag: 'down', text: 'Factories that use imported parts pay more: ' + (Math.round(downJobs / 1000) * 1000).toLocaleString('en-US') + ' jobs lost.' });
      if (launch && active) notes.push({ tag: 'grow', text: 'The tariff starts. Importers have no stock left.' });
      if (!active && !announced && y === lead + years + 1) notes.unshift({ tag: 'lift', text: 'Tariff lifted. Trade slowly recovers.' });
      if (t > 0 && treasPF > peakRev) peakRev = treasPF; else if (t > 0 && !laffNoted && peakRev > 0 && treasPF <= peakRev * 0.7) { laffNoted = true; notes.push({ tag: 'revenue', text: 'Imports are drying up, so the tariff collects less each year.' }); }
      if (t > 0 && !bigNoted && treasPF >= BIG_REVENUE) { bigNoted = true; notes.push({ tag: 'revenue', text: 'The tariff now raises about ' + money(treasPF) + ' per family a year: enough to matter.' }); }
      if (use === 'buyers' && t > 0 && !collNoted) { collNoted = true; notes.push({ tag: 'rebate', text: 'Every buyer gets a rebate, whoever made it — allowed under trade rules.' }); }
      if (!histDone && t >= PROHIBITIVE - 1e-9) { histDone = true; notes.push({ tag: 'history', text: t >= 1.4 - 1e-9 ? HIST_CHINA : HIST_SMOOT }); }
      if (notes.length === 0) notes.push({ tag: 'plain', text: !active ? (announced ? 'Waiting.' : 'Tariff gone. Domestic share ' + Math.round(share * 100) + '%.') : t > 0 ? 'Domestic share ' + Math.round(share * 100) + '%.' : 'Petition denied. Nothing changes.' });
      out.push({ year: y, active: active, announced: announced, building: share, t: t, landed: 100 * (1 + t), importDock: 100 * (1 + t), importDockNoTariff: 100, pNoTariff: 100, shelfDom: pDomY, shelfImport: 100 * (1 + t), share: share, domCost: 100, pDom: pDomY, p: 100 * (1 + dP),
        q: 1 - u * 0.1, qRatio: 1 - u * 0.1, domJobs: A.baseJobs + gained, jobsMaking: A.baseJobs + gained, jobsDelta: gained, retailDelta: 0, farmLoss: expLost, downJobs: downJobs,
        netJobs: netJobs, famExtra: clean(famExtra), treasury: treasury, treasuryPerFam: clean(treasPF), makerGain: clean(makerGain), econ: econ, parts: parts, gainRaw: 0, econGain: 0, retaliating: iy > 0, intensity: iy,
        importShare: 1 - share, competition: clamp(impUnits / A.importShare0, 0, 1), lazyRisk: 0, rebatePerFam: clean(rebatePF), famNet: clean(famNet), revenueBig: t > 0 && treasPF >= BIG_REVENUE, notes: notes, importVolume: M });
      if (y > HORIZON) continue;
      sumJobs += netJobs; sumEcon += econ; sumShare += share; maxDown = Math.max(maxDown, downJobs);
      Object.keys(parts).forEach(function (k) { sumParts[k] += parts[k]; });
      if (active) { sumFam += famExtra; sumFamNet += famNet; sumRebate += rebatePF; famYears++; treasuryTotal += treasury; if (t > 0) { sumTreas += treasPF; treasYears++; treasTotalB += treasPF * HOUSEHOLDS / 1e9; sumMaker += makerGain; } }
    }
    var last = out[HORIZON - 1], tpf = treasYears ? sumTreas / treasYears : 0, famA = famYears ? sumFam / famYears : 0;
    var sum = {
      treasuryPerFamAvg: clean(tpf), treasuryTotalB: clean(treasTotalB), rebateGap: clean(treasYears ? famA - tpf : 0), makerGainAvg: clean(treasYears ? sumMaker / treasYears : 0),
      famAvg: clean(famA), famNetAvg: clean(famYears ? sumFamNet / famYears : 0), rebateAvg: clean(famYears ? sumRebate / famYears : 0), use: use, taper: taper, jobsAvg: clean(sumJobs / HORIZON), econAvg: clean(sumEcon / HORIZON),
      econPct: clean(sumEcon / HORIZON / OUTPUT * 100), gdpAvg: clean(-sumEcon / HORIZON), gdpPct: clean(-sumEcon / HORIZON / OUTPUT * 100),
      parts: { buys: sumParts.buys / HORIZON, dom: sumParts.dom / HORIZON, exports: sumParts.exports / HORIZON, users: sumParts.users / HORIZON, gains: sumParts.gains / HORIZON },
      shareAvg: sumShare / HORIZON, shareEnd: last.share, shareBase: base.share, peakShare: peakShare, cheaper: false,
      lazy: false, lazyYears: 0, retaliated: retalEver, grewUp: false, treasuryTotal: clean(treasuryTotal),
      jobsEnd: clean(last.netJobs), baseShare: base.share, maxDown: clean(maxDown), endCost: 100, lowCost: 100
    };
    return { id: id, rate: rate, years: years, lead: lead, opts: { taper: taper, use: use }, scope: null, years10: out.slice(0, HORIZON), yearsAll: out, anim: rate === 0 ? 1 : Math.min(HORIZON, lead + years + 2), base: base, sum: sum, stars: score(c, sum) };
  }

  function starsLow(v, lines) { return v <= lines[0] ? 3 : v <= lines[1] ? 2 : 1; }      // lower is better
  function starsHigh(v, lines) { return v >= lines[0] ? 3 : v >= lines[1] ? 2 : 1; }     // higher is better
  function score(c, s) {
    var st = { families: starsLow(s.use === 'rebate' || s.use === 'taxcut' ? s.famNetAvg : s.famAvg, c.fam), jobs: starsHigh(s.jobsAvg, c.jobsStars), economy: starsLow(s.econAvg, c.econ), security: null };
    if (c.sec) st.security = s.shareAvg >= c.sec[2] ? 3 : s.shareAvg >= c.sec[1] ? 2 : s.shareAvg >= c.sec[0] ? 1 : 0;
    st.total = st.families + st.jobs + st.economy + (st.security === null ? 0 : st.security);
    st.max = st.security === null ? 9 : 12;
    return st;
  }

  // Tollbridge always stamps 60% for 8 years, and on everything (all steel, in the navy case).
  function compare(id, rate, years, scope, lead, opts) { return { you: run(id, rate, years, scope, lead, opts), toll: run(id, TOLLBRIDGE.rate, TOLLBRIDGE.years, CASES[id].scopes ? 'broad' : null) }; }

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
  // GDP change: the negative of the economy cost the model keeps (cost positive, gain negative). Dollars a year and percent of output.
  function bigMoney(m) { var a = Math.abs(m); if (a >= 1e6) return '$' + (Math.round(a / 1e5) / 10) + ' trillion'; return a >= 1000 ? '$' + (a >= 10000 ? Math.round(a / 1000).toLocaleString('en-US') : (Math.round(a / 100) / 10)) + ' billion' : '$' + (a >= 100 ? Math.round(a / 10) * 10 : Math.round(a)) + ' million'; }
  function gdpText(r) {
    var v = r.sum.gdpAvg, p = r.sum.gdpPct, sg = v < 0 ? '\u2212' : '+';
    if (Math.abs(v) < 20) return 'about zero';
    var pt = Math.abs(p) < 0.005 ? 'under 0.01%' : sg + (Math.round(Math.abs(p) * 100) / 100).toFixed(2) + '%';
    return sg + bigMoney(v) + ' a year (' + pt + ')';
  }
  var GDP_NOTE = 'Tariff money is moved from buyers to the treasury, not new output, and jobs in a protected industry mostly come from other work. So GDP only rises when the protected industry ends up cheaper than imports, or when the money cuts a distorting tax.';
  function gdpBreakdown(r) {
    var P = r.sum.parts, items = [];
    function add(label, v, gain) { if (Math.abs(v) >= 5) items.push(label + ': ' + (gain ? '+' : '\u2212') + bigMoney(v) + ' a year'); }
    add('Lost purchases (things people stopped buying)', P.buys, false);
    add('Costlier domestic production', P.dom, false);
    add('Lost exports from retaliation', P.exports, false);
    add('Hurt industries that buy the product', P.users, false);
    add('Gains from cheaper domestic makers or the tax cut', P.gains, true);
    return { items: items, note: GDP_NOTE };
  }
  // who gained: the protected makers' extra income, a yearly average over the years the tariff was on; '' when it is too small to say
  function makerGainText(id, r) {
    var v = r.sum.makerGainAvg;
    if (!(r.rate > 0) || !(v >= 1)) return '';
    return 'Who gained: ' + poss(CASES[id].maker) + ' owners and workers got about ' + bigMoney(v) + ' a year more. That is money moved from buyers, not new output.';
  }
  function treasuryText(id, r) {
    var s = r.sum;
    if (!(r.rate > 0)) return 'No tariff, so nothing collected.';
    var per = s.treasuryPerFamAvg;
    var perTxt = per < 1 ? 'less than $1' : 'about ' + money(per);
    var perYr = per * HOUSEHOLDS / 1e9;
    var bTxt = perYr < 0.1 ? 'under $0.1 billion a year across Tollandia' : 'about $' + (perYr >= 10 ? Math.round(perYr) : (Math.round(perYr * 10) / 10)) + ' billion a year across Tollandia';
    var use = s.use || 'keep';
    if (use !== 'keep') {
      var head = 'The treasury collected ' + perTxt + ' per family a year (' + bTxt + ')';
      if (use === 'buyers') return head + ', and gave it back as money off for every buyer, so prices rose less.';
      var N = s.famNetAvg, net = N >= 1 ? 'Net, families paid ' + money(N) + ' more.' : N <= -1 ? 'Net, families came out ' + money(-N) + ' ahead.' : 'Net, families broke even.';
      if (use === 'rebate') return head + ', and sent it all back to families. ' + net;
      return head + ', and returned it through lower income tax. ' + net + ' The tax cut also gave the economy a small lift.';
    }
    var t = 'The treasury collected ' + perTxt + ' per family a year (' + bTxt + '). In theory it could come back as a rebate or a cut in income tax';
    var F = s.famAvg, T = per;
    if (F <= 0) return t + (s.cheaper ? ', and families came out ahead overall, because protected domestic makers got cheaper.' : ', and families paid nothing extra overall.');
    if (F >= T * 1.5) return t + ', but families paid ' + money(F) + ' more, so most of the cost never reached the treasury.';
    if (F >= T) return t + ', but families paid ' + money(F) + ' more, and the rest went to markups and higher domestic prices.';
    if (F < 1) return t + ', but families paid almost nothing extra overall' + (s.cheaper ? ', because protected domestic makers got cheaper.' : ', because the tariff moved few buyers off imports.');
    return t + ', but families paid only ' + money(F) + ' more overall' + (s.cheaper ? ', because protected domestic makers got cheaper.' : ', because the tariff moved few buyers off imports.');
  }
  // returns { headline, more: [sentences] }
  function whatHappenedAgg(id, r) {
    var c = CASES[id], s = r.sum, more = [], Y = r.years10;
    if (r.rate === 0) return { headline: 'You denied the petition. Trade carries on as before.', more: ['A basket of goods stays at $100. ' + c.denyNote] };
    var rise = Y.reduce(function (m, y) { return Math.max(m, y.p - 100); }, 0), lowM = Y.reduce(function (m, y) { return Math.min(m, y.importVolume); }, 1);
    var head = 'Families paid about ' + money(s.famAvg) + ' more a year, and prices rose up to ' + (Math.round(rise * 10) / 10) + '%.';
    more.push('Imports fell to ' + pct(lowM) + ' of their old level. Domestic makers could only add so much a year, so they could not fill the gap at first.');
    more.push('Tariff money collected: about ' + money(s.treasuryPerFamAvg) + ' per family a year' + (r.rate >= 1 ? ', less than it would have been at a lower rate, because imports dried up.' : '.'));
    if (s.retaliated) more.push('Partners hit back at Tollandia\'s exports in every industry, and up to ' + (Math.round(Y.reduce(function (m, y) { return Math.max(m, y.farmLoss); }, 0) / 1000) * 1000).toLocaleString('en-US') + ' export jobs were lost.');
    if (s.maxDown > 1000) more.push('Factories that use imported parts paid more, costing up to ' + (Math.round(s.maxDown / 1000) * 1000).toLocaleString('en-US') + ' jobs.');
    return { headline: head, more: more };
  }
  function whatHappened(id, r) {
    if (CASES[id].agg) return whatHappenedAgg(id, r);
    var c = cfg(id, r.scope), s = r.sum, ch0 = chain(id, 0), ch = chain(id, r.rate), more = [], R = c.retal;
    if (r.rate === 0) {
      if (CASES[id].trend) return { headline: 'You denied the petition. Prices hold, but imports keep getting cheaper.', more: [CASES[id].noun + ' stay at ' + money(ch0.shelf) + ' at first. ' + CASES[id].trendNote + ' Domestic share falls from ' + pct(s.baseShare) + ' to ' + pct(s.shareEnd) + ' by year 10. ' + c.denyNote] };
      return { headline: 'You denied the petition. Nothing changed for anyone.', more: [CASES[id].noun + ' stay at ' + money(ch0.shelf) + '. ' + c.denyNote] };
    }
    var gain = Math.round((s.peakShare - s.baseShare) * 100);
    var head = (s.famAvg >= 1 ? 'Families paid about ' + money(s.famAvg) + ' more a year' : s.famAvg > 0 ? 'Families paid almost nothing extra' : 'Families paid no more overall') + (gain >= 3 ? ', and domestic share rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : ', and domestic production barely moved.');
    if (id === 'E' && r.scope === 'narrow') head = 'A narrow tariff lifted domestic armor plate from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + ' and families barely noticed.';
    if (id === 'E' && r.scope === 'broad') head = 'A tariff on all steel raised costs for every steel user' + (gain >= 3 ? ', while armor plate rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : '.');
    more.push('The ' + c.priceLabel.toLowerCase() + ' went from ' + money(ch0.shelf) + ' to ' + money(ch.shelf) + ' while the tariff was on.');
    if (gain >= 3) more.push('Domestic share climbed from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + (s.grewUp ? ', and it held after the tariff lifted because domestic ' + c.product + ' were now cheap enough to compete.' : (s.shareEnd < s.peakShare - 0.03 && !s.lazy ? ', but it slid back after the tariff ended because the industry was never cheap enough.' : '.')));
    else more.push(c.noGain);
    if (s.lazy) more.push('With little competition left, ' + c.maker + ' stopped pushing costs down: its cost crept back up to ' + Math.round((s.endCost / s.lowCost - 1) * 100) + '% above its best, and domestic share slid once the tariff ended.');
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
    G: 'Most economists: a tariff on everything is a tax on every family and on every business that uses imported parts. It invites retaliation on every export, and it shrinks the economy.',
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
    var cy = byId.C && byId.C.you, dy = byId.D && byId.D.you, ey = byId.E && byId.E.you;
    if (cy) {
      if (cy.rate === 0) lines.push('On electric cars, you denied it. Volta stayed small and imports got cheaper.');
      else if (cy.sum.lazy) lines.push('A big, long tariff on electric cars let the industry go lazy.');
      else if (cy.sum.grewUp) lines.push('Your electric-car stamp was limited, and Volta grew up: it beat imports on its own after the tariff lifted.');
      else lines.push('Your electric-car tariff did not make Volta strong enough to stand alone.');
    }
    if (dy) {
      if (dy.rate === 0) lines.push('On planes, you kept the market open and Aerolux\'s exports safe.');
      else if (dy.sum.retaliated) lines.push('On planes, even a small tariff drew a hit back at Aerolux\'s exports, as in the real Airbus-Boeing fight.');
    }
    if (ey && ey.scope === 'broad') lines.push('On steel, going broad taxed every steel user. Narrow is cheaper.');
    else if (ey && ey.scope === 'narrow') lines.push(ey.rate === 0 ? 'On steel, you denied it, so the navy keeps buying most of its armor plate abroad.' : 'On steel, you kept it narrow, which protects the navy without taxing everyone.');
    var gy = byId.G && byId.G.you;
    if (gy) lines.push(gy.rate === 0 ? 'On the tariff on everything, you said no: trade and exports carry on.' : gy.rate >= 1 ? 'A tariff on everything above 100% made imports nearly vanish, and the treasury collected less, not more.' : 'A tariff on everything hit families, factories that use imports and exporters all at once.');
    if (byId.F) lines.push(byId.F.you.rate === 0 ? 'Chips were the hard one: you kept costs down but gave up security, and reasonable people stamp it differently.' : 'Chips were the hard one: more security meant higher costs for every industry that buys chips, and reasonable people stamp it differently.');
    var base = 'Tariffs helped where a domestic industry was close to competitive and could learn, for a limited time, or where there was a real security reason, aimed narrowly. Blanket tariffs where there is little domestic production mostly raised prices and invited retaliation.';
    return { you: you, toll: toll, wins: wins, head: head, lines: lines, text: base };
  }

  return { CASES: CASES, ORDER: ORDER, RATES: RATES, YEARS: YEARS, LEADS: LEADS, HORIZON: HORIZON, CHART_YEARS: CHART_YEARS, ECONOMIST: ECONOMIST, TOLLBRIDGE: TOLLBRIDGE, OUTPUT: OUTPUT, HOUSEHOLDS: HOUSEHOLDS, treasuryText: treasuryText,
           cfg: cfg, chain: chain, split: split, baseline: baseline, run: run, compare: compare, bestPlay: bestPlay, scopes: scopes,
           makerGainText: makerGainText, USES: USES, whatHappened: whatHappened, economists: function (id) { return ECON[id]; }, verdictLine: verdictLine, takeaway: takeaway,
           money: money, pct: pct, gdpText: gdpText, gdpBreakdown: gdpBreakdown, GDP_NOTE: GDP_NOTE };
})();
if (typeof module !== 'undefined') module.exports = Desk;
