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
  var DISPLACED = 0.20;                   // illustrative, within the 15 to 25% range the displaced-worker studies suggest (Jacobson, LaLonde and Sullivan 1993; Davis and von Wachter 2011): a job lost to retaliation or to dearer inputs costs full output in the first year, then this share of it a year
  // Jobs a policy created in domestic factories that vanish again (the tariff or subsidy ends, or the factories lose out) are charged the same way as jobs lost to retaliation: full output in the year they go, then DISPLACED of it a year, on a stock of displaced workers that shrinks by ENDED_RECOVER a year. Without this, jobs that last only as long as the money flows (and are paid for by buyers or taxpayers) would count in full towards the jobs star. Per-job output is `domJobValue` in each case (illustrative).
  // Set a tool to false to switch the charge off for it.
  var CHARGE_ENDED_JOBS = { tariff: true, subsidy: true, procure: true };
  var ENDED_RECOVER = 0.5;                // illustrative: each year this share of the workers still displaced from ended policy jobs have found other work, so the loss fades over several years (like the retaliation blocks' recover)
  var TAXCUT_GAIN = 0.1;                  // illustrative: income tax distorts work and saving; cutting it with the revenue adds 10% of the revenue to the economy (research file: income-tax cut vs rebate)
  var LEARN_GAIN_WEIGHT = 1;              // full weight: the early costs of protection are already counted in ineff (dearer domestic units) and famExtra (higher prices), so halving the later learning saving would double count them. Infant-industry gains are still rare in practice (research file, Case 3); the case numbers, not this weight, keep them modest
  var EXCESS_BURDEN = 0.25;               // illustrative: every $1 of tax raised to pay for a subsidy or a navy premium costs the economy about $0.25 more, because taxes distort work and saving. Estimates for the US run from about 0.2 to 0.3 for a typical dollar and wider (about 0.17 to 0.56) across taxes (Ballard, Shoven and Whalley 1985; Auerbach and Hines 2002; see research file, Subsidy and buy-domestic)
  var TOOLS = ['tariff', 'subsidy', 'procure'];   // 'tariff' is the default and the original model; 'subsidy' pays domestic makers per unit; 'procure' (case E only) makes the navy buy domestic plate
  var WORD = { tariff: 'tariff', subsidy: 'subsidy', procure: 'buy-domestic rule' };
  var BIG_REVENUE = 100;                  // $ per family a year at which tariff revenue is "enough to matter"
  var LEADS = [0, 1, 2];                  // years of warning before the tariff starts (year 1 is the announcement)
  var TOLLBRIDGE = { rate: 0.60, years: 8 };
  // "Threaten first" (tariff tool, cases A to D and F; not E, where the navy is the only buyer, and not G, a blanket threat at every partner). All values illustrative.
  // The tariff is announced as a threat with a one-year deadline for Eastmark to make a deal. Two paths, scored by their chances like the chip cutoff:
  //   deal (chance p): no tariff is ever imposed; Eastmark concedes extra exports for the case's exporter, but delivers only part of what it promised.
  //   no deal (1 - p): the tariff starts one year late, exactly the lead = 1 run, retaliation included.
  // Both paths: an investment chill in the threat year (firms wait to see what happens).
  // p = maxChance x min(1, rate / fullRate) x (floorDep + (1 - floorDep) x import share of the market), rounded to a whole percent.
  var THREAT = {
    maxChance: 0.5,    // illustrative: even a big, well-aimed threat settles by deal at most half the time
    fullRate: 0.25,    // illustrative: a threat of 25% or more is fully credible as leverage; smaller threats cost the partner little, so settle less often
    floorDep: 0.4,     // illustrative: the partner's reliance on selling to Tollandia, measured by the import share of this market (1 less Tollandia's own share), never counts for less than 40%
    promise: 0.6,      // illustrative: the concession promised is worth 60% of the export jobs a full retaliation would cost the case's exporter
    delivery: 0.55,    // illustrative: deals deliver only part of what they promise. In the 2020 US-China Phase One deal China bought roughly 58% of the extra US goods it promised (Chad Bown, PIIE)
    dealYears: 3,      // illustrative: the promised purchases run for years 2 to 4
    chill: 0.01        // illustrative: 1% of a year's spending on the product is not invested while the threat hangs, in the threat year. Trade-policy uncertainty depressed US business investment in 2018-19 by roughly 1 to 2 percentage points (Caldara, Iacoviello, Molligo, Prestipino and Raffo 2020, Federal Reserve)
  };
  var ECONOMIST = { name: 'Professor Hugo Ledger' };
  var HOUSEHOLDS = 130e6;                 // US-based: about 130 million households
  var OUTPUT = 29.3e6;                    // Tollandia's yearly output (GDP) in $M: US GDP 2024 was about $29.3 trillion (BEA); used for the GDP change in dollars and percent

  function poss(n) { return /s$/.test(n) ? n + '\'' : n + '\'s'; }
  function clean(x) { return x === 0 ? 0 : x; }                       // turns -0 into 0
  function logistic(x) { return 1 / (1 + Math.exp(-x)); }
  // output charged for jobs lost: the jobs lost this year (level above last year's) cost full output, jobs still lost from before cost DISPLACED of it
  function lostJobs(level, prev) { var nw = Math.max(0, level - prev); return nw + DISPLACED * (level - nw); }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }

  var CASES = {
    A: {  // source: research file, Case 1. Josh's chosen teaching example, kept exactly: $50 shelf, factory $10, shipping $1, old duty 15% (rounded; real knit-trouser duties are about 15 to 28%), brand x2, store x2, domestic $18 (research (b) suggests a 3x gap; kept at Josh's 1.8x), 10 pairs a family a year. Market, jobs and retaliation are illustrative.
      maker: 'Tollandia mills',
      advice: { rate: 0, years: 2, scope: null, line: "Tollandia makes almost none of these, so a tariff is just a tax on shoppers, marked up twice. I would deny it." },
      id: 'A', key: 'sweat', title: 'Fashionable sweatpants',
      product: 'sweatpants', unit: 'pair', picture: 'item-sweatpants.jpg', noun: 'Sweatpants', priceLabel: 'Shelf price',
      asker: 'Tollandia Garment Guild', askerLine: 'Three small mills ask for protection from imported sweatpants.',
      market: 1.3e9, unitsPerWorker: 4000, unitsPerRetailJob: 15000,
      factory: 10, ship: 1, oldDuty: 0.15, brandMk: 1.0, storeMk: 1.0,
      domCost: 18, spread: 1.6, maxGrow: 0.06, fall: 0.15, demand: 1.2,
      famUnits: 10, learn: null,
      domJobValue: 80000,   // illustrative: $ of output per job in the domestic factories, charged when jobs the policy made are lost again (see CHARGE_ENDED_JOBS)
      jobWord: 'mill',
      netNew: 0.15,         // illustrative, the same idea as the bonus case G's nu: with a market this size the mills draw workers from other low-wage work, so only 15% of the sewing jobs a policy makes are truly new (applied to policy-made domestic jobs under every tool). Other cases count all of them (1)
      retal: { thr: 0.25, jobs: 2500, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: null, scopes: null,
      fam: [60, 130], jobsStars: [0, -4000], econ: [300, 2000], sec: null,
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
      domJobValue: 80000,   // illustrative: $ of output per job in the domestic factories, charged when jobs the policy made are lost again (see CHARGE_ENDED_JOBS)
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
      advice: { rate: 0.15, years: 8, scope: null, line: "Economists split on this one. Volta is close to competitive and can learn, if it gets the sales, so a modest tariff, then taken away, can work: 15% for 8 years. Learning takes time, so I would not cut it short, but it still has an end date. Many of us would rather pay Volta a direct subsidy, which is easier to aim and to end." },
      id: 'C', key: 'ev', title: 'Electric cars',
      product: 'electric cars', unit: 'car', picture: 'item-car.jpg', noun: 'Electric cars', priceLabel: 'Dealer price',
      asker: 'Volta Motors', askerLine: 'Tollandia\'s own electric carmaker asks for time to catch up.',
      market: 1.3e6, unitsPerWorker: 16, unitsPerRetailJob: 40,
      factory: 28000, ship: 1300, oldDuty: 0.025, brandMk: 0, storeMk: 0.10,
      domCost: 34000, spread: 2000, maxGrow: 0.06, fall: 0.15, demand: 1.0, growBy: 0.10,   // domCost 13% above landed; spread widened a little (illustrative) so Volta starts at about 11%; growth speed unchanged
      trend: 0.03, trendNote: 'Eastmark cars get cheaper.',   // illustrative: Eastmark's subsidised EV makers keep cutting prices (real Chinese EV prices fell fast 2022 to 2024; the research suggests about 3%). Domestic cost now also follows the trend in proportion to scale, so a grown-up Volta keeps pace; see research file, Trends
      famUnits: 0.13,
      learn: { rate: 0.06, from: 0.15, start: 0.10, full: 0.60, floor: 0.97, cap: 0.20, creep: 0.04, creepStep: 0.03 },
      // rate: 6% a year at full speed (source: research file about 4%, estimate). start/full: illustrative: learning by doing grows with scale, from nothing at 10% of the market to the full rate at 60%, so a small change in the tariff makes a small change in the outcome (no cliff). from: illustrative: scale at which the world trend is fully followed (see Trends). cap: 20% off in all (source: research, battery learning about 20% per doubling). floor: illustrative: learning can bring Volta's cost to 97% of the best import price, about matching it, but not below, because the importers keep learning too; creep: unchanged
      domJobValue: 100000,   // illustrative: $ of output per job in the domestic factories, charged when jobs the policy made are lost again (see CHARGE_ENDED_JOBS)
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
      domJobValue: 150000,   // illustrative: $ of output per job in the domestic factories, charged when jobs the policy made are lost again (see CHARGE_ENDED_JOBS)
      retal: { thr: 0, floor: 0.5, histNote: 'History: any US tax on planes brought tit-for-tat in the Airbus-Boeing fight. Tariffs in 2019, EU tariffs back in 2020, then a truce in 2021.', jobs: 30000, jobValue: 150000, recover: 0.5, hit: 'Tollandia\'s aircraft sales', loss: 'aircraft jobs', tile: 'Plane exports', exporter: 'plane' },
      down: null, scopes: null,
      fam: [8, 25], jobsStars: [0, -400], econ: [250, 700], sec: null,
      labels: { brand: 'Brokers', store: '' },
      noGain: 'Aerolux already builds most of the planes Tollandia buys, so a tariff added almost no protection.',
      denyNote: 'Aerolux keeps winning orders in Tollandia and abroad.'
    },
    E: {  // source: research file, Case 5 (b): import $1,000/ton and domestic $1,200/ton (illustrative, not sourced), existing duty 0%, learning 0 (mature). Defense is about 3% of steel output (CRS). Broad scope per 2018 evidence: about 1,000 steel jobs gained vs about 75,000 manufacturing jobs lost at a 25% tariff (Econofact; Flaaen and Pierce), family cost $100-300 (estimate). Scope = what the tariff covers.
      maker: 'Tollandia armor mills',
      advice: { rate: 0.4, years: 8, scope: 'narrow', line: "There is a real security reason here, and economists differ on how far to go. I would keep it narrow: armor plate only, not all steel, or every steel user pays. 40% for 8 years. A direct subsidy can be cheaper, and for armor the usual US tool is a buy-domestic rule on defense purchases." },
      id: 'E', key: 'steel', title: 'Armor steel for the navy',
      product: 'armor plate', unit: 'ton', picture: 'item-armor.jpg', icon: 'steel', noun: 'Armor plate', priceLabel: 'Navy price',
      asker: 'Tollandia Navy Yard', askerLine: 'The navy says its warships cannot depend on armor plate from abroad.',
      market: 200000, unitsPerWorker: 120, unitsPerRetailJob: 1e12,   // market and workers: illustrative
      factory: 960, ship: 40, oldDuty: 0, brandMk: 0, storeMk: 0,
      domCost: 1200, spread: 100, maxGrow: 0.14, fall: 0.12, demand: 0.2,
      trend: 0.015, trendNote: 'Imported steel gets cheaper.',   // illustrative: global steel overcapacity (OECD Steel Committee); see research file, Trends
      famUnits: 0.002,
      learn: null,
      domJobValue: 100000,   // illustrative: $ of output per job in the domestic factories, charged when jobs the policy made are lost again (see CHARGE_ENDED_JOBS)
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
      advice: { rate: 0.1, years: 8, scope: null, line: "Economists split on this one: security against cost and jobs downstream. My own pick is a modest tariff held for a long while: 10% for 8 years. Some of my colleagues would use a subsidy instead." },
      id: 'F', key: 'chips', title: 'Computer chips',
      product: 'computer chips', unit: 'chip', picture: 'item-chip.jpg', icon: 'chip', noun: 'Computer chips', priceLabel: 'Buyer price',
      asker: 'Tollandia Fab Alliance', askerLine: 'Chip makers say a country that cannot make its own chips is at the mercy of others.',
      market: 600e6, unitsPerWorker: 40000, unitsPerRetailJob: 1e12,
      factory: 80, ship: 3, oldDuty: 0, brandMk: 0.25, storeMk: 0,
      domCost: 116, spread: 14.5, maxGrow: 0.08, fall: 0.12, demand: 0.3,
      trend: 0.02, trendNote: 'Imported chips get cheaper.',   // US share of world chip making fell from about 37% in 1990 to about 12% in 2020 (SIA/BCG 2020); see research file, Trends
      famUnits: 1.5,
      learn: { rate: 0.03, from: 0, cap: 0.20, creep: 0 },
      domJobValue: 100000,   // illustrative: $ of output per job in the domestic factories, charged when jobs the policy made are lost again (see CHARGE_ENDED_JOBS)
      retal: { thr: 0.35, jobs: 3000, jobValue: 80000, recover: 0.5, hit: 'Tollandia soybean farms', loss: 'soybean farm jobs', tile: 'Farm exports', exporter: 'farm' },
      down: { jobs: 40000, costShare: 0.10, elast: 3, convex: 3, jobValue: 100000 },
      shock: { year: 4, len: 2, jobs: 30000, jobValue: 100000, chance: 0.30 },   // illustrative: a two-year supply cutoff starting in year 4: the fewer chips made in Tollandia, the more jobs lost. It is a risk, not a certainty: scores use the expected result, a 30% chance it comes over the decade (illustrative: analysts warn of a Taiwan-linked cutoff but no source gives a probability; 30% makes security worth buying without making it decisive). The year-by-year display shows the path if it comes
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
  var HIST_SMOOT = 'History: US duties rose from about 40% (1929) to 59% (1932) under Smoot-Hawley and falling prices. Partners hit back and trade fell. Bank failures and money did more to deepen the Depression.';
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

  // which tool really runs: the subsidy fits every product case; the buy-domestic rule only fits armor plate, where the navy is the only buyer
  function toolFor(id, tool) { return (tool === 'subsidy' || (tool === 'procure' && id === 'E')) ? tool : 'tariff'; }
  function toolsFor(id) { return CASES[id].agg ? ['tariff'] : id === 'E' ? ['tariff', 'subsidy', 'procure'] : ['tariff', 'subsidy']; }
  var NOTAX = {};   // memo: the no-tariff path per case and scope
  function noTariff(id, scope) { var k = id + '/' + (scope || ''); return NOTAX[k] || (NOTAX[k] = run(id, 0, 2, scope).yearsAll); }
  function run(id, rate, years, scope, lead, opts) {
    if (CASES[id].agg) return runAgg(id, rate, years, lead, opts);
    if (opts && opts.threat && rate > 0 && threatOk(id, opts.tool)) return runThreat(id, rate, years, scope, opts);
    lead = rate > 0 ? (lead || 0) : 0;
    opts = opts || {};
    var tool = toolFor(id, opts.tool), sub = rate > 0 && tool === 'subsidy', pro = rate > 0 && tool === 'procure', alt = sub || pro;
    if (alt) scope = 'narrow';              // a subsidy or a buy-domestic rule is aimed at the one product, so the tariff's scope choice does not apply
    var taper = !!opts.taper && rate > 0, use = (rate > 0 && opts.use && !alt) ? opts.use : 'keep';
    var ret = use === 'rebate' || use === 'taxcut';   // the money comes back to families
    var Wd = WORD[alt ? tool : 'tariff'], WdCap = Wd.charAt(0).toUpperCase() + Wd.slice(1);
    var c = cfg(id, scope), base = baseline(id), lan0 = base.landed, X = c.extra || null;
    var share = base.share, dc = c.domCost, prot = 0, lazy = false, lazyYears = 0, retalPrev = 0, retalEver = false;
    var nt = rate > 0 ? noTariff(id, scope) : null;   // families are measured against the no-tariff price of the same year
    var sumParts = { buys: 0, dom: 0, exports: 0, users: 0, gains: 0, ended: 0 };
    var domPeak = 0, domLostPrev = 0;   // last year's level of policy-made domestic jobs, and the stock of workers still displaced from them
    var out = [], sumFam = 0, famYears = 0, sumJobs = 0, sumEcon = 0, sumShare = 0;
    var treasuryTotal = 0, sumTreas = 0, treasYears = 0, treasTotalB = 0, grewUp = false, peakShare = share, lowCost = dc, maxDown = 0;
    var snap = null, building = share, downPrev = 0;
    var shockSumJobs = 0, shockSumVal = 0, shockMax = 0;
    var tf = 1, lazyRaw = 0, histDone = false, peakRev = 0, bigNoted = false, laffNoted = false, buyNoted = false;
    var sumFamNet = 0, sumRebate = 0, cheaper = false, sumMaker = 0, sumSubB = 0, subNoted = false;
    if (alt) sumParts.tax = 0;
    var dcX = function (cost, sb) { return Math.max(cost - sb, 0.1 * cost); };   // effective cost after a subsidy; exactly the cost when there is none
    for (var y = 1; y <= CHART_YEARS; y++) {
      var active = y > lead && y <= lead + years, notes = [], hist = null;
      var rt = active ? (taper ? rate * (years - (y - lead) + 1) / years : rate) : 0;   // the policy's rate this year
      var t = alt ? 0 : rt;                  // the tariff itself: zero under a subsidy or a buy-domestic rule
      var announced = rate > 0 && y <= lead, launch = lead > 0 && y === lead + 1, launchNote = false;
      var verb = /s$/.test(c.maker) ? ' start building.' : ' starts building.';
      var ch = chain(id, t, y), prevShare = share;
      // subsidy: rt x the import's landed price, in dollars per domestic unit; it comes off the domestic maker's cost when the market decides how much to make here
      var S = sub ? rt * ch.landed : 0, req = pro ? Math.min(1, rt) : 0;
      var L = c.learn, dcStart = dc, creeping = false;
      // the world keeps getting cheaper: a domestic industry with scale keeps pace, a tiny one falls behind
      if (c.trend) { var sf = clamp(share / ((L && L.from > 0) ? L.from : 0.25), 0, 1), tfy = 1 - c.trend * sf; dc = dc * tfy; tf = tf * tfy; }
      // competition: how much real pressure the domestic makers face (imports still on the shelf, and close on price at the dock)
      var pressure = clamp(1 - (ch.landed / dcX(dc, S) - 1) / PRESSURE_BAND, 0, 1), competition = clamp(0.5 * (1 - share) + 0.5 * pressure, 0, 1);
      var protectedNow = active && rt > 0;
      if (protectedNow && competition < LAZY_BELOW) lazyRaw = Math.min(1.4, lazyRaw + LAZY_RISE); else lazyRaw = Math.max(0, lazyRaw - LAZY_FALL);
      // learning or laziness (only while the tariff is on)
      if (protectedNow) {
        prot++;
        if (L && L.creep && lazyRaw > 1 + 1e-9) {
          var cr = L.creep + (L.creepStep || 0) * lazyYears;      // creep gets stronger every lazy year
          dc = dc * (1 + cr); lazy = true; lazyYears++; creeping = true;
          notes.push({ tag: 'lazy', text: 'Little competition left: ' + c.maker + ' stops cutting costs (+' + Math.round(cr * 100) + '%).' });
          if (!histDone) hist = 'History: India\'s Ambassador car barely changed for decades behind high tariffs.';
        } else if (L && L.full && share > L.start && dc > c.domCost * tf * (1 - L.cap) + 1e-9) {
          // learning by doing grows with scale: the full rate only once the maker holds `full` of the market, a smaller rate below that (no cliff)
          dc = Math.max(c.domCost * tf * (1 - L.cap), dc * (1 - L.rate * clamp((share - L.start) / (L.full - L.start), 0, 1)));
        } else if (L && !L.full && share > L.from && dc > c.domCost * tf * (1 - L.cap) + 1e-9) {
          dc = Math.max(c.domCost * tf * (1 - L.cap), dc * (1 - L.rate));
        }
      }
      var costNote = !creeping && dc < dcStart * 0.98 - 1e-9 ? { tag: 'learn', text: poss(c.maker) + ' cost per ' + c.unit + ' falls to ' + money(dc) + ' (\u2212' + Math.max(1, Math.round((1 - dc / c.domCost) * 100)) + '%).' } : null;
      if (costNote && protectedNow) { notes.push(costNote); costNote = null; }
      // the world frontier: a maker with learning can catch the best import price but not pass it, because the importers keep learning too
      if (L && L.floor && !creeping) dc = Math.max(dc, L.floor * chain(id, 0, y).landed);
      if (!creeping) lowCost = Math.min(lowCost, dc / tf);   // best cost so far in start-of-run prices, so the world trend does not hide the creep
      // domestic share chases the target, limited by how fast factories can be built
      var tg = target(id, ch.landed, dcX(dc, S));
      if (pro && req > 0) tg = Math.max(tg, Math.min(req, 0.95));   // the navy must buy this share at home; plants still go up only as fast as maxGrow allows
      var grow = c.growBy ? c.maxGrow * clamp(0.5 + (ch.landed - dcX(dc, S)) / (c.growBy * dc), 0, 1) : c.maxGrow;
      var delta = clamp(tg - share, -c.fall, grow);
      share = clamp(share + delta, 0, 0.95);
      if (announced) {
        // makers build for the coming tariff but produce nothing yet; share keeps its normal path
        var chA = chain(id, alt ? 0 : rate, y), SA = sub ? rate * chA.landed : 0, tgA = target(id, chA.landed, dcX(dc, SA));
        if (pro) tgA = Math.max(tgA, Math.min(Math.min(1, rate), 0.95));
        var growA = c.growBy ? c.maxGrow * clamp(0.5 + (chA.landed - dcX(dc, SA)) / (c.growBy * dc), 0, 1) : c.maxGrow;
        var before = building;
        building = Math.max(building, Math.min(tgA, building + growA));
        if (y === 1) notes.push(tgA - share < 0.02 ? { tag: 'build', text: WdCap + ' announced. Nobody builds: still far cheaper to import.' } : { tag: 'build', text: WdCap + ' announced for year ' + (lead + 1) + '. ' + c.maker + verb });
        else if (building - before >= 0.005) notes.push({ tag: 'build', text: c.maker + (/s$/.test(c.maker) ? ' keep' : ' keeps') + ' building: capacity for ' + Math.round(building * 100) + '% of the market.' });
        if (y === lead && !alt) notes.push({ tag: 'stock', text: 'Importers stock up before the tariff starts.' });
      }
      if (launch && active) {
        var growL = c.growBy ? c.maxGrow * clamp(0.5 + (ch.landed - dcX(dc, S)) / (c.growBy * dc), 0, 1) : c.maxGrow;
        var opened = Math.max(share, Math.min(tg, building + growL));   // the built plants open at once, and the usual first-year growth comes on top
        if (opened > share + 0.005) { share = clamp(opened, 0, 0.95); launchNote = true; notes.push({ tag: 'grow', text: 'New plants open as the ' + Wd + ' starts: domestic share ' + Math.round(share * 100) + '%.' }); }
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
      // subsidy: competition passes it on to buyers, but only down to the world price (a maker cannot sell below what imports cost, and keeps any subsidy beyond that)
      if (sub) pDomRaw = pDomRaw - Math.min(S * (1 + c.brandMk) * (1 + c.storeMk), Math.max(0, pDomRaw - shelfImp));
      var pDom = pDomRaw + Math.max(0, shelfImp - pDomRaw) * (1 - coll) * (1 - share);
      var impW = (1 - share) * coll, p = (share * pDom + impW * shelfImp) / (share + impW);
      if (sub && nt) p = Math.min(p, nt[y - 1].p);   // buyers can always buy at the world price, so a subsidy never raises the shelf price above the no-subsidy path
      var q = c.market * Math.pow(p / base.p, -c.demand), qAct = q * (share + impW);   // qAct: units really bought (the rest go without)
      // retaliation
      var R = c.retal, intensity = (t > R.thr + 1e-9) ? clamp((t - R.thr) / (0.6 - R.thr), R.floor || 0.15, 1) + (t > 0.6 ? 0.75 * (t - 0.6) / 1.4 : 0) : 0;   // keeps worsening above 60%: 1.75 at 200%
      var farm = intensity > 0 ? R.jobs * intensity : retalPrev * R.recover;
      if (coll < 0.5) notes.push({ tag: 'collapse', text: 'Almost no ' + c.product + ' can be imported now. Domestic makers cannot fill the gap, so prices jump.' });
      if (intensity > 0) { retalEver = true; notes.push({ tag: 'retal', text: 'Eastmark hits back: ' + Math.round(farm / 10) * 10 + ' ' + R.loss + ' lost.' }); }
      else if (farm > 1) notes.push({ tag: 'retal', text: 'Exports to Eastmark still recovering.' });
      var farmPrev = retalPrev; retalPrev = farm;
      // downstream (industries that buy the product, or steel users under a broad tariff)
      var downJobs = 0, downVal = 0, millJobs = 0, famExtraBroad = 0, downCharged = 0;
      if (c.down && !sub) {   // a subsidy does not raise what downstream users pay (a buy-domestic rule only touches the navy)
        var costUp = (p - base.p) / base.p * c.down.costShare;
        downJobs = c.down.jobs * c.down.elast * costUp * (1 + (c.down.convex || 0) * Math.max(0, costUp) / 0.02);
        downCharged = downJobs;
        if (downJobs > 20) notes.push({ tag: 'down', text: (id === 'F' ? 'Chip users' : 'Phone users') + ' pay more: ' + Math.round(downJobs / 10) * 10 + ' jobs lost.' });
      }
      if (X && t > 0) {
        downJobs = X.downJobsPerRate * t; downCharged = downJobs; millJobs = X.millJobsPerRate * t;
        famExtraBroad = X.famPerRate * t;
        if (downJobs > 20) notes.push({ tag: 'down', text: 'Steel users pay more: ' + Math.round(downJobs / 10) * 10 + ' jobs lost in car plants and building.' });
      }
      downVal = lostJobs(downCharged, downPrev) * (X && t > 0 ? X.downValue : c.down ? c.down.jobValue : 0); downPrev = downCharged;
      var shockJobs = 0, shockVal = 0;
      if (c.shock && y >= c.shock.year && y < c.shock.year + c.shock.len) {
        shockJobs = c.shock.jobs * Math.pow(1 - share, 2); shockVal = shockJobs * c.shock.jobValue; downVal += shockVal;
        notes.push({ tag: 'shock', text: 'If the cutoff comes: imports are cut off for a while. ' + Math.round(shockJobs / 100) * 100 + ' jobs lost at chip users.' });
      }
      maxDown = Math.max(maxDown, downJobs);   // price effect only; the cutoff is a possibility, tracked apart
      downJobs += shockJobs;
      // jobs
      var domJobs = share * q / c.unitsPerWorker, retailD = c.unitsPerRetailJob < 1e9 ? (qAct - c.market) / c.unitsPerRetailJob : 0;
      var netJobs = (domJobs - base.jobs) * (c.netNew === undefined ? 1 : c.netNew) + retailD - farm - downJobs + millJobs;
      // families and the treasury
      // buyers who are pushed from an import they chose onto a domestic one are not better off: those extra units count at no less than the no-tariff import price,
      // less any saving that came from the tariff making domestic makers cheaper than they would have been (learning)
      var floorAdj = 0, learnGain = 0, ntY = nt ? nt[y - 1] : null;
      if (ntY && !announced) {
        var mult = (1 + c.brandMk) * (1 + c.storeMk), floorP = ntY.shelfImport - Math.max(0, ntY.domCost - dc) * mult;
        floorAdj = Math.max(0, share - ntY.share) * Math.max(0, floorP - domShelf(id, dc));
      }
      var famExtra = nt && !announced ? (p + floorAdj - nt[y - 1].p) * c.famUnits + famExtraBroad : 0;
      // subsidy: families' cost is their share of the tax bill, S per domestic unit (per-family units as for a tariff). Buy-domestic: the navy's extra bill is paid from taxes, so it is the tariff formula's price gap
      var subPF = sub ? S * share * (q / c.market) * c.famUnits : 0;
      var subM = sub ? S * share * q / 1e6 : 0;                      // $M a year paid to domestic makers
      var premM = pro && ntY ? Math.max(0, p - ntY.p) * q / 1e6 : 0;     // $M a year the navy pays above the no-rule price
      if (sub) famExtra = subPF;
      var taxM = subM + premM, ebM = alt ? EXCESS_BURDEN * taxM : 0;
      var treasury = (1 - share) * q * coll * c.factory * t / 1e6 * stockCut;
      // who gained: the price premium protected domestic makers get over what buyers would have paid with no tariff, on every domestic unit, at the maker's own price (shelf price less brand and store markups), $M a year.
      // It is money moved from buyers to the makers' owners and workers (it pays their higher costs as well as any profit), not new output; zero if learning has made them cheaper than the no-tariff price
      var makerGain = sub ? subM : ntY && !announced && rt > 0 ? Math.max(0, pDom - ntY.p) / ((1 + c.brandMk) * (1 + c.storeMk)) * share * q / 1e6 : 0;
      var treasPerFam = ((1 - share) * (q / c.market) * coll * c.famUnits * ch.tariff + (X && t > 0 ? X.treasuryPerRate * t * coll : 0)) * stockCut;
      // economy: lost sales, wasted domestic cost, lost export and downstream output ($M a year)
      var dw = sub ? 0 : 0.5 * Math.max(0, p - base.p) * Math.max(0, c.market - qAct);   // no consumer-side loss under a subsidy: shelf prices do not rise
      var ineff = Math.max(0, domJobs * c.unitsPerWorker - base.jobs * c.unitsPerWorker) * Math.max(0, dc - lan0);
      var farmOut = lostJobs(farm, farmPrev) * R.jobValue / 1e6;   // retaliation losses charged by the displaced-worker rule
      // domestic factory jobs the policy made that have since gone: charged by the displaced-worker rule (not jobs the factories would have had anyway: those are in base.jobs)
      var polJobs = Math.max(0, domJobs - base.jobs), endedOut = 0;
      if (rate > 0 && CHARGE_ENDED_JOBS[tool]) {
        var held = domLostPrev * (1 - ENDED_RECOVER), domLost = held + Math.max(0, domPeak - polJobs);   // domPeak here is last year's policy-made level
        endedOut = lostJobs(domLost, held) * c.domJobValue / 1e6; domLostPrev = domLost;
      }
      domPeak = polJobs;
      var econ = (dw + ineff) / 1e6 + farmOut + downVal / 1e6 + endedOut;
      // gain: cheaper domestic makers than the tariff-free path would have had, beating the no-tariff import price (infant-industry success; rare in practice)
      var gainRaw = share * q * Math.max(0, chain(id, 0, y).landed - dc);
      if (ntY && !announced && dc < ntY.domCost - 1e-9) learnGain = LEARN_GAIN_WEIGHT * Math.max(0, gainRaw - ntY.gainRaw) / 1e6;
      econ -= learnGain;
      if (ntY && !announced && y <= HORIZON && dc < ntY.domCost * 0.99) cheaper = true;
      var taxGain = use === 'taxcut' && t > 0 ? TAXCUT_GAIN * treasury : 0;
      econ -= taxGain;
      econ += ebM;                           // excess burden of the taxes that pay for it (zero for a tariff)
      var parts = { buys: dw / 1e6, dom: ineff / 1e6, exports: farmOut, users: downVal / 1e6, gains: learnGain + taxGain, ended: endedOut };
      if (alt) parts.tax = ebM;
      // taxGain: illustrative: a cut in income tax distorts work and saving less than the tariff money would
      var rebatePF = ret && t > 0 ? treasPerFam : 0, famNet = famExtra - rebatePF;
      if (!active && !announced && y === lead + years + 1) {
        var wins = dc < lan0 - 1e-9 && share > base.share + 0.02;
        notes.unshift({ tag: 'lift', text: wins ? WdCap + ' ' + (alt ? 'ended' : 'lifted') + '. Domestic ' + c.product + ' now compete with imports on their own.' : WdCap + ' ' + (alt ? 'ended' : 'lifted') + '.' });
        if (wins) grewUp = true;
      }
      if (notes.length === 0 && announced) notes.push({ tag: 'plain', text: WdCap + ' starts in year ' + (lead + 1) + '. Domestic share ' + Math.round(share * 100) + '%.' });
      if (notes.length === 0 && c.trend && active && rt === 0 && share < prevShare - 1e-9) notes.push({ tag: 'trend', text: c.trendNote + ' Domestic share falls to ' + Math.round(share * 100) + '%.' });
      if (notes.length === 0) notes.push({ tag: 'plain', text: !active ? WdCap + ' gone. Domestic share ' + Math.round(share * 100) + '%.' : rt > 0 ? 'Domestic share ' + Math.round(share * 100) + '%.' : 'Petition denied. Nothing changes.' });
      if (costNote) notes.push(costNote);   // no tariff: the cost fall is only the world trend, so it goes after the share note
      // revenue, rebate and history notes (added last so they never replace the plain note)
      var revBig = t > 0 && treasPerFam >= BIG_REVENUE;
      if (revBig && !bigNoted) { bigNoted = true; notes.push({ tag: 'revenue', text: 'The tariff now raises about ' + money(treasPerFam) + ' per family a year: enough to matter.' }); }
      if (t > 0 && !launch) {
        var perPt = treasPerFam / t;
        if (perPt > peakRev) peakRev = perPt;
        else if (!laffNoted && peakRev > 0 && perPt <= peakRev * 0.7 && treasPerFam > 0) { laffNoted = true; notes.push({ tag: 'revenue', text: 'Imports are drying up, so the tariff collects less each year.' }); }
      }
      if (alt && rt > 0 && !subNoted && (subPF >= 1 || (pro && famExtra >= 1))) { subNoted = true; notes.push({ tag: 'revenue', text: (sub ? 'The subsidy now costs taxpayers about ' : 'The navy\'s extra bill now costs taxpayers about ') + money(sub ? subPF : famExtra) + ' per family a year.' }); }
      if (use === 'buyers' && t > 0 && !buyNoted) { buyNoted = true; notes.push({ tag: 'rebate', text: 'Every buyer gets a rebate, whoever made it \u2014 allowed under trade rules.' }); }
      if (!hist && !histDone) {
        if (t >= PROHIBITIVE - 1e-9) hist = t >= 1.4 - 1e-9 ? HIST_CHINA : HIST_SMOOT;
        else if (R.histNote && intensity > 0) hist = R.histNote;
        else if (!alt && taper && !active && !announced && y === lead + years + 1 && !lazy && share > base.share + 0.03) hist = 'History: Harley-Davidson\'s 1983 tariff fell every year, and Harley asked to end it early.';
        else if (!alt && id === 'C' && rate >= 0.4 && active && y === lead + years) hist = 'History: in 1981 the US limited Japanese car imports. Car prices rose, and Japan\'s makers moved upmarket and built plants in the US.';
      }
      if (hist && !histDone) { histDone = true; notes.push({ tag: 'history', text: hist }); }
      out.push({ year: y, active: active, announced: announced, building: building, t: rt, landed: ch.landed, importDock: ch.landed, importDockNoTariff: chain(id, 0, y).landed, pNoTariff: nt ? nt[y - 1].p : p, shelfDom: pDom, shelfImport: shelfImp, share: share, domCost: dc, pDom: pDom, p: p,
                 q: q, qRatio: q / c.market, domJobs: domJobs, jobsMaking: domJobs, jobsDelta: domJobs - base.jobs, retailDelta: retailD, farmLoss: farm, downJobs: downJobs,
                 netJobs: netJobs, famExtra: clean(famExtra), treasury: treasury, treasuryPerFam: clean(treasPerFam), makerGain: clean(makerGain), econ: econ, parts: parts, gainRaw: gainRaw, econGain: learnGain, retaliating: intensity > 0, intensity: intensity,
                 importShare: 1 - share, competition: competition, lazyRisk: Math.min(1, lazyRaw), rebatePerFam: clean(rebatePF), famNet: clean(famNet), revenueBig: revBig, notes: notes });
      if (alt) { var oy = out[out.length - 1]; oy.tool = tool; oy.subUnit = S; oy.taxM = taxM; oy.taxPerFam = clean(sub ? subPF : famExtra); }
      if (y > HORIZON) continue;
      shockSumJobs += shockJobs; shockSumVal += shockVal / 1e6; shockMax = Math.max(shockMax, shockJobs);
      sumJobs += netJobs; sumEcon += econ; sumShare += share; Object.keys(parts).forEach(function (k) { sumParts[k] += parts[k]; });
      if (y === HORIZON) snap = { peakShare: peakShare, maxDown: maxDown };
      if (active) { sumFam += famExtra; sumFamNet += famNet; sumRebate += rebatePF; famYears++; treasuryTotal += treasury; if (rt > 0) { sumTreas += treasPerFam; treasYears++; treasTotalB += treasPerFam * HOUSEHOLDS / 1e9; sumMaker += makerGain; sumSubB += taxM / 1e3; } }
    }
    peakShare = snap.peakShare; maxDown = snap.maxDown;
    // a possible supply cutoff counts at its chance: the sums above include it as if it happens, so take back the part that does not
    if (c.shock) { var miss = 1 - c.shock.chance; sumJobs += miss * shockSumJobs; sumEcon -= miss * shockSumVal; sumParts.users -= miss * shockSumVal; }
    var last = out[HORIZON - 1];
    if (lead + years < HORIZON && !(dc < lan0 - 1e-9 && last.share > base.share + 0.02)) grewUp = false;
    var tpf = treasYears ? sumTreas / treasYears : 0, famA = famYears ? sumFam / famYears : 0;
    var sum = {
      treasuryPerFamAvg: clean(tpf), treasuryTotalB: clean(treasTotalB), rebateGap: clean(treasYears ? famA - tpf : 0), makerGainAvg: clean(treasYears ? sumMaker / treasYears : 0),
      famAvg: clean(famYears ? sumFam / famYears : 0), famNetAvg: clean(famYears ? sumFamNet / famYears : 0), rebateAvg: clean(famYears ? sumRebate / famYears : 0), use: use, taper: taper, jobsAvg: clean(sumJobs / HORIZON), econAvg: clean(sumEcon / HORIZON),
      econPct: clean(sumEcon / HORIZON / OUTPUT * 100), gdpAvg: clean(-sumEcon / HORIZON), gdpPct: clean(-sumEcon / HORIZON / OUTPUT * 100),
      parts: { buys: sumParts.buys / HORIZON, dom: sumParts.dom / HORIZON, exports: sumParts.exports / HORIZON, users: sumParts.users / HORIZON, gains: sumParts.gains / HORIZON, ended: sumParts.ended / HORIZON },
      shareAvg: sumShare / HORIZON, shareEnd: last.share, shareBase: base.share, peakShare: peakShare,
      cheaper: cheaper, lazy: lazy, lazyYears: lazyYears, retaliated: retalEver, grewUp: grewUp, treasuryTotal: clean(treasuryTotal),
      jobsEnd: clean(last.netJobs), baseShare: base.share, maxDown: clean(maxDown), shockJobsMax: clean(shockMax), shockChance: c.shock ? c.shock.chance : 0, endCost: dc, lowCost: lowCost * tf
    };
    if (alt) { sum.parts.tax = sumParts.tax / HORIZON; sum.tool = tool; sum.taxBillB = sumSubB; }   // taxBillB: $ billion paid out over the ten scored years
    var stars = score(c, sum);
    return { id: id, rate: rate, years: years, lead: lead, opts: alt ? { taper: taper, use: use, tool: tool } : { taper: taper, use: use }, scope: c.scopes ? (scope || 'narrow') : null, years10: out.slice(0, HORIZON), yearsAll: out, anim: rate === 0 ? 1 : Math.min(HORIZON, lead + years + 2), base: base, sum: sum, stars: stars };
  }

  // ---- threaten first: expected value over a deal and a late tariff ----
  function threatOk(id, tool) { return !CASES[id].agg && id !== 'E' && toolFor(id, tool) === 'tariff'; }
  function threatChance(id, rate) {
    if (!(rate > 0) || !threatOk(id, 'tariff')) return 0;
    var dep = THREAT.floorDep + (1 - THREAT.floorDep) * (1 - baseline(id).share);
    return Math.round(THREAT.maxChance * clamp(rate / THREAT.fullRate, 0, 1) * dep * 100) / 100;
  }
  // what the deal is worth if it is delivered in full, and what arrives, in export jobs a year
  function threatDeal(id) { var pr = THREAT.promise * CASES[id].retal.jobs; return { promised: pr, delivered: THREAT.delivery * pr }; }
  function threatChill(id) { return THREAT.chill * CASES[id].market * chain(id, 0).shelf / 1e6; }   // $M of output not invested in the threat year
  function withEcon(s, dEcon, dJobs) {   // then pairs of (part name, value) to set
    var o = {}; Object.keys(s).forEach(function (k) { o[k] = s[k]; });
    o.parts = {}; Object.keys(s.parts).forEach(function (k) { o.parts[k] = s.parts[k]; });
    o.econAvg = clean(s.econAvg + dEcon); o.jobsAvg = clean(s.jobsAvg + dJobs);
    o.econPct = clean(o.econAvg / OUTPUT * 100); o.gdpAvg = clean(-o.econAvg); o.gdpPct = clean(-o.econAvg / OUTPUT * 100);
    for (var i = 3; i + 1 < arguments.length; i += 2) o.parts[arguments[i]] = arguments[i + 1];
    return o;
  }
  var DEALRUN = {};   // memo: the no-tariff run per case and scope
  function runThreat(id, rate, years, scope, opts) {
    var c = cfg(id, scope), nd = run(id, rate, years, scope, 1, { taper: opts.taper, use: opts.use });
    var k = id + '/' + (scope || ''), dl = DEALRUN[k] || (DEALRUN[k] = run(id, 0, 2, scope));
    var p = typeof opts.threatP === 'number' ? opts.threatP : threatChance(id, rate);   // threatP: a hook for tests; the game never sets it
    var D0 = threatDeal(id), chill = threatChill(id), chillAvg = chill / HORIZON;
    var dealJobsAvg = D0.delivered * THREAT.dealYears / HORIZON, dealValAvg = dealJobsAvg * c.retal.jobValue / 1e6;
    var ns = withEcon(nd.sum, chillAvg, 0, 'chill', chillAvg, 'deal', 0), ds = withEcon(dl.sum, chillAvg - dealValAvg, dealJobsAvg, 'chill', chillAvg, 'deal', dealValAvg);
    var S = {};
    Object.keys(ns).forEach(function (key) { S[key] = (typeof ns[key] === 'number' && typeof ds[key] === 'number') ? clean((1 - p) * ns[key] + p * ds[key]) : ns[key]; });
    S.parts = {}; Object.keys(ns.parts).forEach(function (key) { S.parts[key] = (1 - p) * ns.parts[key] + p * (ds.parts[key] || 0); });
    S.threat = true; S.threatP = p;
    var rows = nd.yearsAll, r0 = rows[0], r1 = rows[1], pc = Math.round(rate * 100);
    r0.econ += chill; r0.parts.chill = chill;
    r0.notes = r0.notes.filter(function (n) { return n.tag !== 'build' && n.tag !== 'plain'; });
    r0.notes.unshift({ tag: 'threat', text: 'You threaten a ' + pc + '% tariff. Eastmark has one year to make a deal. Firms hold back investment while they wait. This run shows what happens if no deal comes.' });
    r1.notes.unshift({ tag: 'threat', text: 'No deal came, so the tariff starts now.' });
    return { id: id, rate: rate, years: years, lead: 1, opts: { taper: nd.opts.taper, use: nd.opts.use, threat: true }, scope: nd.scope, years10: nd.years10, yearsAll: rows, anim: nd.anim, base: nd.base, sum: S, stars: score(c, S),
             threat: { p: p, delivery: THREAT.delivery, promised: D0.promised, delivered: D0.delivered, dealYears: THREAT.dealYears, chill: chill, noDeal: nd, deal: dl, noDealSum: ns, dealSum: ds } };
  }

  // ---- the bonus case: one tariff on everything, a whole-economy model ----
  // Same output shape as run(), so every screen works. Money in $M. m = imports as a share of the usual volume; f = share of the usual import volume that domestic makers now fill; u = the part nobody fills (bought by no one).
  function runAgg(id, rate, years, lead, opts) {
    lead = rate > 0 ? (lead || 0) : 0; opts = opts || {};
    var A = AGG, c = CASES[id], base = baseline(id), R = c.retal;
    var taper = !!opts.taper && rate > 0, use = (rate > 0 && opts.use) ? opts.use : 'keep', ret = use === 'rebate' || use === 'taxcut';
    var I0 = A.goodsImports * A.cover, M = 1, cap = 0, retalPrev = 0, downPrev = 0, retalEver = false, peakRev = 0, laffNoted = false, histDone = false, bigNoted = false, collNoted = false;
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
      var expLost = iy > 0 ? A.exportJobs * A.exportLoss * iy : retalPrev * R.recover, expPrev = retalPrev; retalPrev = expLost;
      var downJobs = A.userJobs * A.userElast * dP, downOut = lostJobs(downJobs, downPrev) * A.userValue / 1e6, expOut = lostJobs(expLost, expPrev) * A.jobValue / 1e6, gained = A.nu * f * I0 * 1e6 / A.perJob;
      var netJobs = gained - expLost - downJobs; downPrev = downJobs;
      var makerGain = Math.max(0, theta - A.theta) * t * f * I0;   // the price premium domestic makers charge above the basic half-tariff cost gap, while they cannot fill the gap, $M a year (money moved from buyers)
      var parts = { buys: 0.5 * t * u * I0, dom: 0.5 * t * f * I0, exports: expOut, users: downOut, gains: use === 'taxcut' ? TAXCUT_GAIN * treasury : 0 };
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
  // best play on the grid (start now, no phase-down). Tariffs only, unless a tool is named: that keeps the professor's advice and every tariff test as they were.
  function bestSearch(id, onlyScope, tool, threat) {
    var best = null, alt = tool && tool !== 'tariff';
    if (threat && !threatOk(id, 'tariff')) return null;
    (alt ? [CASES[id].scopes ? 'narrow' : null] : scopes(id)).forEach(function (sc) {
      if (onlyScope && sc !== onlyScope) return;
      RATES.forEach(function (r) { YEARS.forEach(function (y) {
        if (r === 0 && (threat || y !== YEARS[0])) return;   // a threat of nothing is no threat
        if (tool === 'procure' && r > 1) return;   // a buy-domestic rule cannot ask for more than all of the navy's plate
        var res = threat ? run(id, r, y, sc, 0, { threat: true }) : alt ? run(id, r, y, sc, 0, { tool: tool }) : run(id, r, y, sc);
        var tot = res.stars.total * 1000 - r * 100 - y;   // ties go to the lighter touch
        if (!best || tot > best.tot) { best = { rate: r, years: y, scope: sc, stars: res.stars, tot: tot, tool: alt ? tool : 'tariff' }; if (threat) best.p = res.threat.p; }
      }); });
    });
    return best;
  }
  function bestPlay(id, onlyScope, tool) { return bestSearch(id, onlyScope, tool); }
  // searches every tool that fits the case; for the owner's information, it changes no advice. beats[tool] is true when that tool's best play scores more total stars than the best tariff play
  function bestPlayAll(id) {
    var out = { tariff: bestSearch(id, null, 'tariff'), subsidy: null, procure: null, threat: bestSearch(id, null, 'tariff', true), beats: { subsidy: false, procure: false, threat: false }, overall: 'tariff' };
    if (out.threat) out.beats.threat = out.threat.stars.total > out.tariff.stars.total;   // reported on its own: 'overall' and the advice stay with the plain tools
    toolsFor(id).forEach(function (tl) {
      if (tl === 'tariff') return;
      out[tl] = bestSearch(id, null, tl);
      out.beats[tl] = out[tl].stars.total > out.tariff.stars.total;
      if (out[tl].stars.total > out[out.overall].stars.total) out.overall = tl;
    });
    return out;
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
  var GDP_NOTE = 'Tariff money is moved from buyers to the treasury, not new output, and jobs in a protected industry mostly come from other work. Workers who lose a job cost the full year\'s output in the first year, then about a fifth of it each year after, because most find other work. So GDP only rises when the protected industry ends up cheaper than imports, or when the money cuts a distorting tax.';
  var GDP_NOTE_ALT = 'The payments to makers are moved from taxpayers, not new output, and no buyer pays a higher shelf price. What costs output is making things in Tollandia that cost more than imports, and the cost of raising the taxes: about a quarter of a dollar for every dollar raised (illustrative; US estimates run from about 0.2 to 0.3, and wider across taxes). Jobs in a protected industry mostly come from other work. So GDP only rises when the industry ends up cheaper than imports.';
  function gdpBreakdown(r) {
    var P = r.sum.parts, items = [];
    function add(label, v, gain) { if (Math.abs(v) >= 5) items.push(label + ': ' + (gain ? '+' : '\u2212') + bigMoney(v) + ' a year'); }
    add('Lost purchases (things people stopped buying)', P.buys, false);
    add('Costlier domestic production', P.dom, false);
    add('Lost exports from retaliation', P.exports, false);
    add('Hurt industries that buy the product', P.users, false);
    add('Factory jobs that ended with the policy', P.ended || 0, false);
    add('Gains from cheaper domestic makers or the tax cut', P.gains, true);
    var alt = r.sum.tool === 'subsidy' || r.sum.tool === 'procure';
    if (alt) add('Cost of raising the taxes that pay for it', P.tax || 0, false);
    if (r.threat) { add('Investment held back while the threat hangs', P.chill || 0, false); add('Extra exports if Eastmark delivers on a deal', P.deal || 0, true); }
    return { items: items, note: (alt ? GDP_NOTE_ALT : GDP_NOTE) + (r.threat ? ' With a threat, each figure is an expected value: the deal and no-deal cases weighted by their chances.' : '') };
  }
  // who gained: the protected makers' extra income, a yearly average over the years the tariff was on; '' when it is too small to say
  function makerGainText(id, r) {
    var v = r.sum.makerGainAvg;
    if (!(r.rate > 0) || !(v >= 1)) return '';
    var from = r.sum.tool === 'subsidy' ? 'taxpayers' : r.sum.tool === 'procure' ? 'the navy and taxpayers' : 'buyers';
    return 'Who gained: ' + poss(CASES[id].maker) + ' owners and workers got about ' + bigMoney(v) + ' a year more' + (r.threat ? ' on average (with a deal there is no tariff and nobody gains)' : '') + '. That is money moved from ' + from + ', not new output.';
  }
  // where the money came from under a subsidy or a buy-domestic rule: taxpayers, not a tariff
  function taxText(id, r) {
    var s = r.sum, per = s.famAvg, perTxt = per < 1 ? 'less than $1' : 'about ' + money(per);
    // no national total here: per-family figures use family units, production uses market units, so a total built from them would not match the other figures (see research file)
    if (s.tool === 'procure') return 'No tariff money came in. The navy paid more for the domestic plate it had to buy, and taxpayers covered it: ' + perTxt + ' per family a year. Nobody else who buys steel paid a cent more.';
    return 'No tariff money came in. The subsidy was paid out of general taxes: ' + perTxt + ' per family a year. Shelf prices did not rise. Raising that money also costs the economy a little, which is counted in the GDP change.';
  }
  // What each job the policy made cost, per job per year: the money buyers (tariff) or taxpayers (subsidy, buy-domestic rule) paid over the years the policy ran, divided by the job-years of domestic factory jobs it made.
  // Returns null when no jobs were made (or for the all-goods case and a threat, which have no such jobs). gone: years after the policy ended until those jobs were down to a tenth of their peak (null if they were not gone within the simulated years).
  var CPJ_ROUND = 1000;   // dollars: the figure is shown to the nearest thousand
  function costPerJob(id, r) {
    var c = CASES[id];
    if (!r || c.agg || r.threat || !(r.rate > 0)) return null;
    var alt = r.sum.tool === 'subsidy' || r.sum.tool === 'procure', base = r.base.jobs, costM = 0, jobYears = 0, peak = 0, end = r.lead + r.years;
    r.yearsAll.forEach(function (y) {
      var pj = Math.max(0, y.domJobs - base);
      peak = Math.max(peak, pj);
      if (y.year > end || y.year > HORIZON) return;
      jobYears += pj;
      costM += alt ? y.taxM : Math.max(0, y.p - y.pNoTariff) * y.q / 1e6;
    });
    if (!(jobYears >= 1) || !(costM > 0)) return null;
    var gone = null;
    for (var i = end; i < r.yearsAll.length; i++) { if (Math.max(0, r.yearsAll[i].domJobs - base) <= peak * 0.1) { gone = i + 1 - end; break; } }
    var per = costM * 1e6 / jobYears;
    return { perJob: Math.round(per / CPJ_ROUND) * CPJ_ROUND, perJobExact: per, jobYears: jobYears, costM: costM, peakJobs: peak, gone: gone, ended: end < HORIZON };
  }
  function costPerJobText(id, r) {
    var k = costPerJob(id, r); if (!k || k.perJob < CPJ_ROUND) return '';
    var tax = r.sum.tool === 'subsidy' || r.sum.tool === 'procure', nn = CASES[id].netNew === undefined ? 1 : CASES[id].netNew;
    var who = tax ? 'of tax money' : 'paid by shoppers';
    var t = 'That came to about $' + k.perJob.toLocaleString('en-US') + ' ' + who + ' per ' + (CASES[id].jobWord || 'factory') + ' job, per year.';
    if (nn < 1) {
      var inN = Math.round(1 / nn), pn = Math.round(k.perJobExact / nn / CPJ_ROUND) * CPJ_ROUND;
      t += ' Most of those workers would have had other jobs anyway: only about 1 in ' + inN + ' was truly new, so each new job cost about $' + pn.toLocaleString('en-US') + ' a year.';
    }
    if (k.ended && k.gone !== null && k.gone <= 3) t += ' The jobs lasted only while the ' + (r.sum.tool === 'subsidy' ? 'money flowed' : r.sum.tool === 'procure' ? 'rule held' : 'tariff held') + ': within ' + (k.gone === 1 ? 'a year' : k.gone + ' years') + ' of the end, they were gone.';
    return t;
  }
  function treasuryText(id, r) {
    var s = r.sum;
    if (r.threat && r.rate > 0) {
      var tp = r.threat.p, ns = r.threat.noDeal, per0 = s.treasuryPerFamAvg;
      return 'With a deal (' + pct(tp) + ' chance) no tariff is ever imposed, so the treasury collects nothing. Without one (' + pct(1 - tp) + '): ' + treasuryText(id, ns) + ' Expected over both: ' + (per0 < 1 ? 'less than $1' : 'about ' + money(per0)) + ' per family a year.';
    }
    if (s.tool === 'subsidy' || s.tool === 'procure') return taxText(id, r);
    if (!(r.rate > 0)) return 'No tariff, so nothing collected.';
    var per = s.treasuryPerFamAvg;
    var perTxt = per < 1 ? 'less than $1' : 'about ' + money(per);
    // a national total only for the bonus case, whose per-family figure is itself built from a national total; for A to F it would mix family units with market units
    var bTxt = '';
    if (CASES[id].agg) { var perYr = per * HOUSEHOLDS / 1e9; bTxt = perYr < 0.1 ? 'under $0.1 billion a year across Tollandia' : 'about $' + (perYr >= 10 ? Math.round(perYr) : (Math.round(perYr * 10) / 10)) + ' billion a year across Tollandia'; }
    var use = s.use || 'keep';
    if (use !== 'keep') {
      var head = 'The treasury collected ' + perTxt + ' per family a year' + (bTxt ? ' (' + bTxt + ')' : '');
      if (use === 'buyers') return head + ', and gave it back as money off for every buyer, so prices rose less.';
      var N = s.famNetAvg, net = N >= 1 ? 'Net, families paid ' + money(N) + ' more.' : N <= -1 ? 'Net, families came out ' + money(-N) + ' ahead.' : 'Net, families broke even.';
      if (use === 'rebate') return head + ', and sent it all back to families. ' + net;
      return head + ', and returned it through lower income tax. ' + net + ' The tax cut also gave the economy a small lift.';
    }
    var t = 'The treasury collected ' + perTxt + ' per family a year' + (bTxt ? ' (' + bTxt + ')' : '') + '. In theory it could come back as a rebate or a cut in income tax';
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
    if (s.retaliated) more.push('Partners hit back at Tollandia\'s exports in every industry, and up to ' + (Math.round(Y.reduce(function (m, y) { return Math.max(m, y.farmLoss); }, 0) / 1000) * 1000).toLocaleString('en-US') + ' export jobs were lost. Retaliation is a choice partners make: likely here, not guaranteed.');
    if (s.maxDown > 1000) more.push('Factories that use imported parts paid more, costing up to ' + (Math.round(s.maxDown / 1000) * 1000).toLocaleString('en-US') + ' jobs.');
    return { headline: head, more: more };
  }
  // the supply cutoff is a risk: scored at its chance, shown as what happens if it comes
  function shockText(r) {
    var s = r.sum; if (!(s.shockChance > 0) || !(s.shockJobsMax >= 100)) return '';
    return 'A two-year cutoff of imports in year 4 is counted at a ' + pct(s.shockChance) + ' chance (an illustrative figure). If it came, about ' + (Math.round(s.shockJobsMax / 100) * 100).toLocaleString('en-US') + ' jobs at chip users would be lost' + (s.peakShare > s.baseShare + 0.05 ? ', fewer because Tollandia makes more of its own chips.' : '.');
  }
  // the one-line caveat on subsidies, and the extra note for electric cars
  var CVD_NOTE = 'Partners usually tolerate subsidies, but a partner that decides one hurts its own makers can answer with extra duties on the subsidised goods (countervailing duties). Retaliation is not modelled here.';
  var CVD_NOTE_C = 'Eastmark subsidises its own carmakers, so a complaint from it would be awkward, but it could still answer with countervailing duties. Retaliation is not modelled here.';
  var PRO_NOTE = 'Defense purchases sit outside most trade rules, so partners are unlikely to answer. Retaliation is not modelled here.';
  function whatHappenedAlt(id, r) {
    var c = cfg(id, 'narrow'), s = r.sum, ch0 = chain(id, 0), more = [], pro = s.tool === 'procure';
    var gain = Math.round((s.peakShare - s.baseShare) * 100), per = s.famAvg;
    var bill = per >= 1 ? 'about ' + money(per) + ' per family a year in taxes' : 'under $1 per family a year in taxes';
    var head = pro ? 'The navy\'s rule lifted domestic armor plate from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + ', and the extra cost was ' + bill + '.' :
      'The subsidy cost ' + bill + (gain >= 3 ? ', and domestic share rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : ', and domestic production barely moved.');
    if (pro) more.push('Only the navy\'s own purchases changed: it paid about ' + money(Math.max(0, c.domCost - ch0.shelf)) + ' more a ton on the domestic plate it had to buy. There was no tariff, and no other steel buyer paid more.');
    else more.push('Buyers still paid the world price: the ' + c.priceLabel.toLowerCase() + ' for imports stayed at ' + money(ch0.shelf) + ' at the start, and nobody paid more at the shelf. The cost shows up as taxes instead.');
    if (gain >= 3) more.push('Domestic share climbed from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + (s.grewUp ? ', and it held after the ' + WORD[s.tool] + ' ended because domestic ' + c.product + ' were now cheap enough to compete.' : (s.shareEnd < s.peakShare - 0.03 && !s.lazy ? ', but it slid back after the ' + WORD[s.tool] + ' ended because the industry was never cheap enough.' : '.')));
    else more.push(c.noGain.replace(/the tariff/g, 'the ' + WORD[s.tool]).replace(/a tariff/g, 'a ' + WORD[s.tool]).replace(/tariff mostly just raised prices/, WORD[s.tool] + ' mostly just cost taxpayers money'));
    if (shockText(r)) more.splice(2, 0, shockText(r));
    if (s.lazy) more.push('With little competition left, ' + c.maker + ' stopped pushing costs down: its cost crept back up to ' + Math.round((s.endCost / s.lowCost - 1) * 100) + '% above its best, and domestic share slid once the ' + WORD[s.tool] + ' ended.');
    more.push(pro ? PRO_NOTE : id === 'C' ? CVD_NOTE_C : CVD_NOTE);
    return { headline: head, more: more.slice(0, 5) };
  }
  // the professor's line when the player used a subsidy or a buy-domestic rule ('' for a tariff)
  function profToolNote(r) {
    var s = r.sum; if (!(r.rate > 0) || (s.tool !== 'subsidy' && s.tool !== 'procure')) return '';
    return 'Economists often prefer a subsidy for a young industry, and a buy-domestic rule for defense, because they aim at the goal without taxing every buyer. The tax bill is real, though: here it was ' + (s.famAvg >= 1 ? 'about ' + money(s.famAvg) : 'under $1') + ' per family a year. And where Tollandia has no real edge, the best subsidy is usually none: it is still public money spent on dearer production.';
  }
  // ---- threaten first: text ----
  var HIST_PHASE1 = 'In January 2020 the US and China signed the Phase One deal after a tariff fight. By the end of 2021 China had bought roughly 58% of the extra US goods it promised (Chad Bown, Peterson Institute).';
  var HIST_MEXICO = 'In June 2019 the US threatened a tariff on all Mexican goods, 5% rising to 25%, over migration. Days before it was due the two sides announced a migration deal and the tariffs were dropped.';
  var HIST_EU = 'In July 2018 the US held off tariffs on European cars while talks went on, and the EU agreed to talks and to buy more US soybeans and gas. The steel tariffs stayed.';
  var CRED_NOTE = 'A threat you do not carry out loses force the next time. That is not modelled here.';
  function threatSentence(r) {
    var p = r.threat.p;
    return 'You threatened a ' + pct(r.rate) + ' tariff. Expected result counts a ' + pct(p) + ' chance Eastmark makes a deal (it delivers about half of what it promises) and a ' + pct(1 - p) + ' chance you impose the tariff a year late.';
  }
  function threatHistory(id) { return (id === 'A' || id === 'F' ? HIST_MEXICO : HIST_EU) + ' ' + HIST_PHASE1; }
  function whatHappenedThreat(id, r) {
    var c = CASES[id], T = r.threat, p = T.p, R = c.retal, nd = whatHappened(id, T.noDeal);
    function k(n) { return (Math.round(n / 10) * 10).toLocaleString('en-US'); }
    var more = [
      'If Eastmark makes a deal (' + pct(p) + '): the tariff is never imposed, so ' + c.maker + ' gains nothing and the treasury collects nothing. The deal is worth about ' + k(T.promised) + ' extra ' + R.loss + ' for ' + T.dealYears + ' years if delivered in full; about half of it, ' + k(T.delivered) + ', arrives.',
      'Either way, firms hold back investment while the threat hangs: about ' + bigMoney(T.chill) + ' of output in year 1 (illustrative; trade-policy uncertainty did this in 2018-19, Caldara et al. 2020, Federal Reserve).',
      'If there is no deal (' + pct(1 - p) + '): ' + nd.headline + ' ' + nd.more.slice(0, 3).join(' '),
      threatHistory(id), CRED_NOTE
    ];
    return { headline: threatSentence(r), more: more };
  }
  // the professor's line when the player threatened first ('' otherwise)
  function profThreatNote(r) {
    if (!r || !r.threat || !(r.rate > 0)) return '';
    return 'A threat can win concessions, but deals are uncertain and often deliver less than they promise: China bought roughly 58% of what it agreed to in 2020. And if the threat fails, the tariff comes anyway, a year late and with the retaliation. Waiting also costs investment. Here I counted a ' + pct(r.threat.p) + ' chance of a deal.';
  }
  // Tollbridge when the player threatened: he loves the deal table. d = your stars less his.
  function tollThreatLines(id, d, n) {
    var l = ['Now you are speaking my language: threaten first, make them come to the table, and I want credit for teaching you the method.'];
    l.push(d > 0 ? 'And you beat my straight stamp, so I respect a competitor who closes: next time I open with the threat.' : d < 0 ? 'My plain 60% still took the round, but the threat was a smart opening: check the delivery, because a deal on paper is not goods on the dock.' : 'Dead level with my stamp, so the table is worth sitting at: check the delivery, because a deal on paper is not goods on the dock.');
    if (id === 'D') l.push('Planes were my table from the start.');
    return l.join(' ');
  }
  function whatHappened(id, r) {
    if (CASES[id].agg) return whatHappenedAgg(id, r);
    if (r.threat && r.rate > 0) return whatHappenedThreat(id, r);
    var c = cfg(id, r.scope), s = r.sum, ch0 = chain(id, 0), ch = chain(id, r.rate), more = [], R = c.retal;
    if (r.rate === 0) {
      if (CASES[id].trend) return { headline: 'You denied the petition. Prices hold, but imports keep getting cheaper.', more: [CASES[id].noun + ' stay at ' + money(ch0.shelf) + ' at first. ' + CASES[id].trendNote + ' Domestic share falls from ' + pct(s.baseShare) + ' to ' + pct(s.shareEnd) + ' by year 10. ' + c.denyNote + (shockText(r) ? ' ' + shockText(r) : '')] };
      return { headline: 'You denied the petition. Nothing changed for anyone.', more: [CASES[id].noun + ' stay at ' + money(ch0.shelf) + '. ' + c.denyNote] };
    }
    if (s.tool === 'subsidy' || s.tool === 'procure') return whatHappenedAlt(id, r);
    var gain = Math.round((s.peakShare - s.baseShare) * 100);
    var head = (s.famAvg >= 1 ? 'Families paid about ' + money(s.famAvg) + ' more a year' : s.famAvg > 0 ? 'Families paid almost nothing extra' : 'Families paid no more overall') + (gain >= 3 ? ', and domestic share rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : ', and domestic production barely moved.');
    if (id === 'E' && r.scope === 'narrow') head = 'A narrow tariff lifted domestic armor plate from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + ' and families barely noticed.';
    if (id === 'E' && r.scope === 'broad') head = 'A tariff on all steel raised costs for every steel user' + (gain >= 3 ? ', while armor plate rose from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + '.' : '.');
    more.push('The ' + c.priceLabel.toLowerCase() + ' went from ' + money(ch0.shelf) + ' to ' + money(ch.shelf) + ' while the tariff was on.');
    if (gain >= 3) more.push('Domestic share climbed from ' + pct(s.baseShare) + ' to ' + pct(s.peakShare) + (s.grewUp ? ', and it held after the tariff lifted because domestic ' + c.product + ' were now cheap enough to compete.' : (s.shareEnd < s.peakShare - 0.03 && !s.lazy ? ', but it slid back after the tariff ended because the industry was never cheap enough.' : '.')));
    else more.push(c.noGain);
    if (shockText(r)) more.splice(2, 0, shockText(r));
    if (s.lazy) more.push('With little competition left, ' + c.maker + ' stopped pushing costs down: its cost crept back up to ' + Math.round((s.endCost / s.lowCost - 1) * 100) + '% above its best, and domestic share slid once the tariff ended.');
    if (s.retaliated) more.push('Eastmark hit back at ' + R.hit + ' and ' + R.loss + ' were lost. Retaliation is a choice partners make: likely here, not guaranteed.');
    if (s.maxDown > 100) more.push((id === 'F' ? 'Car and electronics makers' : id === 'B' ? 'Businesses that use phones' : 'Car plants and builders') + ' paid more, costing up to ' + (Math.round(s.maxDown / 100) * 100).toLocaleString('en-US') + ' jobs elsewhere.');
    return { headline: head, more: more.slice(0, 5) };
  }
  var ECON = {
    A: 'Most economists: a tariff on something the country barely makes mostly just taxes shoppers, and costs more in lost sales and retaliation than it saves in jobs.',
    B: 'Most economists: with no domestic industry to protect, a phone tariff is a tax on every family and every business that uses phones, and it invites retaliation.',
    C: 'Economists: possible in theory, rare in practice, and most usually prefer a direct subsidy to a tariff. If it is tried, it needs an end date, because permanent protection breeds laziness.',
    D: 'Most economists: a country that already exports planes does not need protection, and its exporter is the first to get hit when partners retaliate.',
    E: 'Most economists: a narrow tariff on a product with a real security reason protects capacity cheaply. A tariff on all steel taxes every industry that uses steel.',
    G: 'Most economists: a tariff on everything is a tax on every family and on every business that uses imported parts. It invites retaliation on every export, and it shrinks the economy.',
    F: 'Most economists: chips are a real judgement call. Security can justify some help, but a high tariff on something other industries buy hurts those industries first.'
  };

  // ---- President Tollbridge: where his 60% / 8 year pitch really does well, by the model's own numbers ----
  var STAR_LABEL = { families: 'extra cost per family', jobs: 'all jobs', economy: 'GDP change' };
  // peak jobs in the protected industry vs today; when retaliation lands on that same industry (the exporter is the case's own product), its lost export jobs are subtracted
  function peakJobs(r, same) { var m = -1e12; (r.years10 || []).forEach(function (y) { if (typeof y.jobsDelta === 'number') { var v = y.jobsDelta - (same ? (y.farmLoss || 0) : 0); if (v > m) m = v; } }); return m < -1e11 ? 0 : m; }
  function r100(n) { return Math.round(n / 100) * 100; }
  // returns a list, strongest first: { key, fact (a plain sentence for the professor), quip (what Tollbridge says) }
  function tollCredit(id, you, toll) {
    var c = CASES[id], out = [], ys = you.stars, ts = toll.stars, ty = you.sum, tt = toll.sum;
    if (ts.security !== null && ys.security !== null && ts.security > ys.security) out.push({ key: 'security', fact: 'His plan scored more security stars (' + ts.security + ' to your ' + ys.security + ').', quip: 'Count the security stars. Supply that cannot be cut off. I would put that on a plaque.' });
    var same = !!(c.retal && c.retal.exporter === c.key), pt = peakJobs(toll, same), py = peakJobs(you, same) * (you.threat ? 1 - you.threat.p : 1), what = c.agg ? 'truly new factory jobs' : 'jobs making ' + c.product + (same ? ', after the export jobs lost to retaliation' : '');
    if (r100(pt) >= 100 && r100(pt) - r100(py) >= 100) out.push({ key: 'jobs', fact: 'His plan did add more ' + what + ': up to ' + r100(pt).toLocaleString('en-US') + ' more than today, against ' + (r100(py) >= 100 ? 'up to ' + r100(py).toLocaleString('en-US') : 'few or none') + ' under yours.' + (c.agg ? ' Only 15% of protected jobs count as new; the rest moved over from other work.' : ''), quip: 'Look at the jobs line. Real paychecks, real shifts. I would frame that one.' });
    if (tt.treasuryPerFamAvg >= 1 && tt.treasuryPerFamAvg >= ty.treasuryPerFamAvg * 1.1 + 0.5) out.push({ key: 'revenue', fact: 'His plan did raise more tariff money: about ' + money(tt.treasuryPerFamAvg) + ' per family a year, against ' + (ty.treasuryPerFamAvg < 1 ? 'almost none' : 'about ' + money(ty.treasuryPerFamAvg)) + ' under yours.', quip: 'The Treasury got its check. Somebody hang that on the wall.' });
    if (!c.agg && tt.shareAvg - ty.shareAvg >= 0.03) out.push({ key: 'share', fact: 'His plan did keep more of the ' + c.product + ' Tollandia buys made here: ' + pct(tt.shareAvg) + ' on average, against ' + pct(ty.shareAvg) + '.', quip: 'More of it built here. That was the whole pitch, and the number backs it.' });
    ['families', 'jobs', 'economy'].forEach(function (k) {
      if (ts[k] > ys[k] && !out.some(function (o) { return o.key === 'jobs' && k === 'jobs'; })) out.push({ key: 'stars-' + k, fact: 'His plan scored more stars on ' + STAR_LABEL[k] + ' (' + ts[k] + ' to your ' + ys[k] + ').', quip: 'I will take ' + STAR_LABEL[k] + '. A win is a win, even a small one.' });
    });
    return out;
  }
  var TOLL_WON = ['Fine. Good numbers. I would have called it something bigger. Rematch?', 'You take this round. Here is a deal: your rate, my sign over the door.', 'Well played. I will take partial credit for getting you to the table.', 'Round to you. Same product, one more try, winner buys the stamp pad.'];
  var TOLL_TIE = ['A tie. I will shake on that, and I will want the next one.', 'Dead even. Two sound plans. Let us see who blinks on the next petition.'];
  var TOLL_WON_SUB = ['A subsidy. The Treasury writes the check and the label still says made here. Take the round, and when the ribbon gets cut, put my name on the scissors.', 'You paid the mills straight and left the shelves alone. That is a clean play. I would have made the check bigger and the announcement louder.'];
  var TOLL_WON_PRO = ['A navy that buys its plate from Tollandian mills. That is a plan with a flag on it. The round is yours; I will take the photograph with the first ton.'];
  var TOLL_LOST = ['That is the pitch working. You made a fair plan, though. Come back and make it a better offer.', 'My plan takes this one. I will say it plainly: yours was no pushover. Rematch any time.'];
  function tollLine(d, credits, n, tool) {
    var pick = function (a) { return a[n % a.length]; };
    var base = d > 0 ? pick(tool === 'subsidy' ? TOLL_WON_SUB : tool === 'procure' ? TOLL_WON_PRO : TOLL_WON) : d < 0 ? pick(TOLL_LOST) : pick(TOLL_TIE);
    return (d >= 0 && credits.length && d > 0 ? credits[0].quip + ' ' : '') + (d >= 0 && credits.length && d === 0 ? credits[0].quip + ' ' : '') + base;
  }
  function tollFinal(tk, results) {
    var k = 0; results.forEach(function (r) { var cr = tollCredit(r.id, r.you, r.toll); if (cr.some(function (o) { return o.key === 'jobs' || o.key === 'revenue' || o.key === 'share' || o.key === 'security'; })) k++; });
    var tail = k > 0 ? ' I will point at the ' + k + (k === 1 ? ' case' : ' cases') + ' where the pitch did real work.' : '';
    if (tk.you > tk.toll) return 'Good record. I want a rematch, or better, a deal: your numbers, my sign on the door.' + tail;
    if (tk.you === tk.toll) return 'Dead even. Handshake first, rematch second.' + tail;
    return 'My pitch took the record. Study the cases it won and the ones it did not, then come back with a better offer.' + tail;
  }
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
    var nSub = 0, nPro = 0; results.forEach(function (r) { if (r.you.sum && r.you.sum.tool === 'subsidy') nSub++; else if (r.you.sum && r.you.sum.tool === 'procure') nPro++; });
    if (nSub + nPro > 0) lines.push('You used ' + (nSub ? (nSub === 1 ? 'a subsidy' : nSub + ' subsidies') : '') + (nSub && nPro ? ' and ' : '') + (nPro ? 'a buy-domestic rule' : '') + '. These aim at the goal without taxing every buyer, which is why many economists prefer them to a tariff, but the tax bill is real.');
    var nTh = 0; results.forEach(function (r) { if (r.you.threat && r.you.rate > 0) nTh++; });
    if (nTh > 0) lines.push('You threatened first in ' + nTh + (nTh === 1 ? ' case' : ' cases') + '. A threat can win a deal, but deals often deliver only part of what they promise, and a threat that fails ends in the tariff anyway.');
    var cy = byId.C && byId.C.you, dy = byId.D && byId.D.you, ey = byId.E && byId.E.you;
    if (cy) {
      if (cy.rate === 0) lines.push('On electric cars, you denied it. Volta stayed small and imports got cheaper.');
      else if (cy.sum.lazy) lines.push('A big, long tariff on electric cars let the industry go lazy.');
      else if (cy.sum.grewUp) lines.push('Your electric-car stamp was limited, and Volta grew up: it caught up with imports and held its share on its own after the tariff lifted.');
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
    var kr = 0, kj = 0, ks = 0;
    results.forEach(function (r) { tollCredit(r.id, r.you, r.toll).forEach(function (o) { if (o.key === 'revenue') kr++; else if (o.key === 'jobs') kj++; else if (o.key === 'share') ks++; }); });
    if (kr + kj + ks > 0) lines.push('The President\'s 60% pitch did have real upsides: it raised more tariff money than your plan in ' + kr + ' of ' + n + ' cases, added more jobs in the protected industry in ' + kj + ', and kept more production in Tollandia in ' + ks + '. The question is the cost.');
    lines.push('Who pays most: tariffs take a bigger share of income from lower-income households, because they spend more of what they earn on goods (Yale Budget Lab and CBO distribution estimates, 2025).');
    var base = 'Tariffs helped where a domestic industry was close to competitive and could learn, for a limited time, or where there was a real security reason, aimed narrowly. Blanket tariffs where there is little domestic production mostly raised prices and invited retaliation.';
    return { you: you, toll: toll, wins: wins, head: head, lines: lines, text: base };
  }

  return { CASES: CASES, ORDER: ORDER, RATES: RATES, YEARS: YEARS, LEADS: LEADS, HORIZON: HORIZON, CHART_YEARS: CHART_YEARS, ECONOMIST: ECONOMIST, TOLLBRIDGE: TOLLBRIDGE, OUTPUT: OUTPUT, HOUSEHOLDS: HOUSEHOLDS, treasuryText: treasuryText, costPerJob: costPerJob, costPerJobText: costPerJobText,
           cfg: cfg, chain: chain, split: split, baseline: baseline, run: run, compare: compare, bestPlay: bestPlay, scopes: scopes,
           makerGainText: makerGainText, caveat: function (id, tool) { return tool === 'procure' ? PRO_NOTE : id === 'C' ? CVD_NOTE_C : CVD_NOTE; }, profToolNote: profToolNote, bestPlayAll: bestPlayAll, toolsFor: toolsFor, threatOk: threatOk, threatChance: threatChance, THREAT: THREAT, profThreatNote: profThreatNote, tollThreatLines: tollThreatLines, threatHistory: threatHistory, threatSentence: threatSentence, TOOLS: TOOLS, EXCESS_BURDEN: EXCESS_BURDEN, USES: USES, whatHappened: whatHappened, economists: function (id) { return ECON[id]; }, verdictLine: verdictLine, tollCredit: tollCredit, tollLine: tollLine, tollFinal: tollFinal, takeaway: takeaway,
           money: money, pct: pct, gdpText: gdpText, gdpBreakdown: gdpBreakdown, GDP_NOTE: GDP_NOTE };
})();
if (typeof module !== 'undefined') module.exports = Desk;
