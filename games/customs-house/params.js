// Customs House: every number in the economic model. Deterministic, no DOM.
// "source" notes refer to docs/research/2026-11-29-tariff-economics.md (parameter table).
var PARAMS = (function () {
  return {
    // source: design scale; 50 million households makes $ per household x HOUSEHOLDS / 1e9 = $ billions
    HOUSEHOLDS: 50e6,
    // source: design scale, round figure for an average household income
    AVG_INCOME: 80000,
    // source: pass-through to import price 0.8-1.0, default 0.9 (Amiti 2019; Fajgelbaum 2020; Fajgelbaum-Khandelwal 2026; NBER digest 0.80/0.94)
    PASS_THROUGH: 0.9,
    // source: domestic competitor price rise 50-100% of tariff (Flaaen et al 2020); calibrated to 0.4 of the import price rise so household cost lands at $600-1,300 (Yale Budget Lab, Tax Foundation, TPC)
    DOM_FOLLOW: 0.4,
    // source: domestic price response lag ~6-12 months (NY Fed 2026); half of the gap closes each year
    RISE: 0.5,
    // source: stickiness knob 0-0.5, domestic prices unwind slowly (NY Fed 2026; design parameter)
    STICKY: 0.3,
    // source: short-run import elasticity ~0.8, range 0.5-1 (Boehm, Levchenko, Pandalai-Nayar, AER 2023: -0.76)
    SIGMA_SR: 0.8,
    // source: long-run import elasticity ~2 (Boehm, Levchenko, Pandalai-Nayar 2023)
    SIGMA_LR: 2.0,
    // source: elasticity converges after 7-10 years (Boehm et al 2023); compressed to 6 game years
    SIGMA_YEARS: 6,
    // source: elasticity across foreign sources ~3-6, higher than home-vs-foreign ~1-2 (Broda-Weinstein, Soderbery, Ahmad-Riker); factor 2 on the home-vs-foreign value
    SIGMA_FOREIGN: 2.0,
    // source: design parameter, overall demand response to price (consistent with the short-run 0.76 elasticity); calibrated
    ETA: 0.3,
    // source: reshoring is slow even when tariffs cover all sources (Flaaen et al 2020); half the hiring gap closes per year; layoffs are immediate (reasoning, no direct estimate)
    HIRE: 0.5,
    // source: steel is an input to cars; downstream jobs and costs hit (Flaaen-Pierce 2019: -0.6% from steel input costs); design share
    STEEL_IN_CARS: 0.08,
    // source: farm retaliation followed broad tariffs (2018-19: 5-27.5% on soybeans, ERS); retaliation starts when the average tariff reaches 25%
    RETAL_TRIGGER: 0.25,
    // source: retaliation export loss -50% to -75% in year one (USITC; ERS; soy -75%)
    RETAL_CUT1: 0.65,
    // source: same range, deeper loss in later years (USITC; ERS)
    RETAL_CUT2: 0.75,
    // source: design parameter, share of lost export sales resold to other buyers (trade diversion 30-70%, PIIE/NBER)
    RESELL: 0.3,
    // source: removal unwinds quickly for imports (Canada 2025 study; wine study); half of lost grain sales return each year
    REGAIN: 0.5,
    // source: design scale, grain export value per household in $ (retaliation hit on soybeans, ERS)
    GRAIN_EXPORT: 400,
    // source: design parameter, share of grain exports sold to Eastmark (China in the 2018-19 soybean case, ERS)
    GRAIN_EAST: 0.6,
    // source: design scale, farm jobs in thousands
    FARM_JOBS: 300,
    // source: farm aid ~0.8-1.3x estimated damage, $28B total 2018-19 (CRS; UGA; ERS); default 1.0
    AID_RATIO: 1.0,
    // source: Canada 2025 study: import prices unwind fast after removal; a world price dip of 15% is a game event, design parameter
    SURGE_PRICE: 0.85,
    // source: design parameter, grain sales bonus from a trade deal (reverse of retaliation losses, ERS)
    DEAL_GRAIN_BONUS: 0.10,

    // source: design parameter, protected years before a young industry starts learning (infant-industry case; Juhasz 2018 on temporary protection that is conditional and time-limited)
    LEARN_DELAY: 1,
    // source: design parameter, fall in home costs per protected year while learning (learning-by-doing estimates, Lane 2020 survey of industrial policy; Juhasz 2018)
    LEARN_RATE: 0.01,
    // source: design parameter, largest total fall in home costs from learning (Lane 2020; Juhasz 2018)
    LEARN_CAP: 0.04,
    // source: design parameter, learning needed to stand alone once protection ends (Juhasz 2018: protection that ends on time lets the industry grow up)
    GROWN_AT: 0.03,
    // source: design parameter, protected years after which the industry turns lazy (long protection erodes the learning; Lane 2020 on industries that never graduate)
    LAZY_AFTER: 5,
    // source: design parameter, share of a spending squeeze that shows up as lost shop and service jobs in the first year (Autor-Dorn-Hanson local demand effects; Yale Budget Lab 2026)
    REST_JOB_SHARE: 0.3,
    // source: design scale, dollars of household spending per shop or service job (US consumer spending per retail and service job, round figure)
    SPEND_PER_JOB: 150000,
    // source: design parameter, share of the remaining squeeze the economy absorbs each year (adjustment over a few years; Furceri et al 2022 impulse responses)
    ADJUST: 0.4,
    // source: assumption, tuned to Yale Budget Lab April 2026 and Furceri et al. 2022; no study gives this number. The "slower economy" loss per dollar of tariff cost; chosen so a broad 10-12.5% tariff lands near -0.1% to -0.4% of output
    DRAG: 0.2, // an assumption, not a measured number
    // source: design scale, signature item prices for the price tag (round figures: a ton of steel, a car, a gadget bundle, a shirt)
    ITEMS: { steel: { price: 900 }, cars: { price: 30000 }, electronics: { price: 60 }, clothing: { price: 20 } },
    // source: design scale, jobs per figure in the job pictures
    FIGURE_UNIT: 250,
    // source: design scale, above this many figures the picture switches to crowd icons
    FIGURE_MAX: 40,
    // source: design scale, jobs per crowd icon
    CROWD_UNIT: 2500,
    // source: design scale, crates per product in the supply-chain picture
    CRATES: 20,

    // spend: $ per average household per year; dom: home-made share of spending; east: Eastmark share of imports;
    // jobs: thousands; sm: substitution multiplier; parts: imported-input share of home makers' costs
    PRODUCTS: {
      // source: steel jobs ~60k; steel-using sectors far larger (design ratio 40-80:1, [M] unverified); steel elasticity higher for commodities (3-4, Broda-Weinstein); parts per Flaaen-Pierce 2019
      steel: { spend: 300, dom: 0.70, east: 0.40, jobs: 60, sm: 2.5, parts: 0.10 },
      // source: ~400k jobs is the downstream pool (design ratio to steel); elasticity ~1 for cars (research section 10)
      cars: { spend: 4000, dom: 0.55, east: 0.10, jobs: 400, sm: 1.0, parts: 0.30 },
      // source: mostly imported, small domestic industry (design); elasticity ~1 for electronics; Eastmark main supplier, trade diversion 30-70%
      electronics: { spend: 3500, dom: 0.10, east: 0.70, jobs: 20, sm: 1.0, parts: 0.50, young: true },
      // source: mostly imported, tiny domestic industry (design); Eastmark main supplier, trade diversion 30-70%
      clothing: { spend: 3500, dom: 0.05, east: 0.60, jobs: 15, sm: 1.0, parts: 0.40 }
    },

    // basket: multiplier on the average household's spend per product; job: jobs series for jobRatio
    // source: distribution, bottom decile ~$400 vs top ~$1,800 in dollars but a larger share of income for the poor (Yale Budget Lab Feb 2026; TPC)
    HOUSEHOLDS_DEF: {
      shopper: { income: 32000, basket: { steel: 0.5, cars: 0.35, electronics: 0.8, clothing: 0.9 }, job: null },
      steelworker: { income: 72000, basket: { steel: 0.9, cars: 0.9, electronics: 0.9, clothing: 0.9 }, job: 'steel' },
      carworker: { income: 65000, basket: { steel: 0.85, cars: 0.85, electronics: 0.85, clothing: 0.85 }, job: 'cars' },
      farmer: { income: 60000, basket: { steel: 0.8, cars: 0.8, electronics: 0.8, clothing: 0.8 }, job: 'farm' }
    },

    // computed in this order: steel before cars
    PRODUCT_KEYS: ['steel', 'cars', 'electronics', 'clothing'],
    // tariff rates the player can choose
    RATES: [0, 0.10, 0.25, 0.50, 1.00]
  };
})();
if (typeof module !== 'undefined') module.exports = PARAMS;
