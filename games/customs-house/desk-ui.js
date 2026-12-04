// Customs House UI: screens, the animated street scene, results. Classic script, no modules.
(function () {
  var D = Desk, root = document.getElementById('screen');
  var IMG = 'assets/';
  var st = { i: 0, rate: 20, years: 4, scope: 'narrow', results: [], timers: [], cur: null, back: 'intro' };

  function $(id) { return document.getElementById(id); }
  function stars(n, max) { var s = ''; for (var k = 0; k < max; k++) s += '<span class="pop" style="animation-delay:' + (k * 70) + 'ms">' + (k < n ? '★' : '☆') + '</span>'; return s; }
  function money(n) {
    if (n >= 1e6) return '$' + (Math.round(n / 1e5) / 10) + 'M';
    return n < 100 && n !== Math.round(n) ? '$' + n.toFixed(2) : '$' + Math.round(n).toLocaleString('en-US');
  }
  function money2(n) {
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    return n >= 100 ? '$' + Math.round(n).toLocaleString('en-US') : '$' + n.toFixed(2);
  }
  function rnd(n, to) { return Math.round(n / to) * to; }
  function signed(n, to) { var r = rnd(n, to); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en-US'); }
  function pct(n) { return Math.round(n * 100) + '%'; }
  function clearTimers() { st.timers.forEach(clearTimeout); st.timers = []; }
  function later(fn, ms) { st.timers.push(setTimeout(fn, ms)); }
  function show(html) { clearTimers(); root.innerHTML = html; window.scrollTo(0, 0); }
  function planText(rate, years, id, scope) {
    if (rate === 0) return 'Denied';
    return rate + '% × ' + years + ' yrs' + (id === 'E' ? (scope === 'broad' ? ', all steel' : ', armor only') : '');
  }

  // ---- case text kept in the UI: Tollbridge lines, why text, item pictures ----
  var TOLL = {
    A: 'Sweatpants! Foreign sweatpants, folks. Sixty percent. Eight years. Tremendous!',
    B: 'Phones! Everybody has one, so everybody pays. I mean, everybody wins. Sixty percent!',
    C: 'Cars! Beautiful Tollandian cars. Sixty percent for eight years. Nobody beats us!',
    D: 'Planes! Big, beautiful planes. Sixty percent on every one. What could go wrong?',
    E: 'Steel! All of it. Sixty percent on every ton, eight years. We build the navy on it.',
    F: 'Chips! Very strategic, very big. Sixty percent, eight years, we win so much!'
  };
  var WHY = {
    A: 'Tollandia\'s three small mills are far behind imports on cost, so even a high tariff creates few jobs. The tariff is a tax on shoppers, and every markup on the way multiplies it: a few dollars at the dock becomes much more on the shelf. Above the warning line, Eastmark answers by cutting its soybean purchases.',
    B: 'Tollandia builds no phones, and a domestic phone would cost about half again as much, so a modest tariff cannot create a phone industry. It is a tax on every family and on every business that uses phones, and it hands Eastmark a reason to retaliate.',
    C: 'Volta is close to competitive and learns by building cars: each year of real sales cuts its cost. A modest tariff for a few years can give it the sales to get there. Protect it too long and the pressure to improve goes away, and its costs creep back up.',
    D: 'Aerolux already builds most of the planes Tollandia buys and sells many abroad, so it does not need protection. Planes are Tollandia\'s own export, which makes them the first target when Eastmark retaliates. Even a small tariff can start that.',
    E: 'Armor plate is a tiny market, but the navy cannot let it depend on a supplier that could be cut off. A tariff aimed only at armor plate protects that capacity at very little cost. A tariff on all steel also taxes car plants, builders and every other steel user, and hurts them far more than it helps steel mills.',
    F: 'Chips go into cars, phones, radar and hospital machines. If imports were cut off, Tollandia would stop. Making more chips in Tollandia raises security, but a high tariff raises costs for every industry that buys chips, and those industries employ far more people than the fabs.'
  };
  function iconSVG(kind) {
    var g = {
      phone: '<rect x="30" y="12" width="28" height="52" rx="5" fill="#3B4652" stroke="#1D1A16" stroke-width="3"/><rect x="34" y="19" width="20" height="34" fill="#cfe0e6"/><circle cx="44" cy="58" r="2.5" fill="#F3E9D2"/>',
      plane: '<path d="M10 46 L70 40 L78 44 L70 48 L10 52Z" fill="#F3E9D2" stroke="#1D1A16" stroke-width="3" stroke-linejoin="round"/><path d="M38 44 L26 18 L36 18 L56 42Z M38 48 L26 74 L36 74 L56 50Z" fill="#8E2A22" stroke="#1D1A16" stroke-width="3" stroke-linejoin="round"/><path d="M12 46 L6 32 L14 32 L22 44Z" fill="#8E2A22" stroke="#1D1A16" stroke-width="2.5"/>',
      steel: '<path d="M14 54 L64 54 L74 40 L24 40Z" fill="#8a9099" stroke="#1D1A16" stroke-width="3" stroke-linejoin="round"/><path d="M14 54 L64 54 L64 64 L14 64Z" fill="#3B4652" stroke="#1D1A16" stroke-width="3"/><path d="M14 30 L64 30 L74 18 L24 18Z" fill="#a9afb7" stroke="#1D1A16" stroke-width="3" stroke-linejoin="round"/><path d="M14 30 L64 30 L64 38 L14 38Z" fill="#3B4652" stroke="#1D1A16" stroke-width="3"/>',
      chip: '<rect x="24" y="24" width="40" height="40" rx="4" fill="#2F5D46" stroke="#1D1A16" stroke-width="3"/><rect x="34" y="34" width="20" height="20" fill="#1D1A16"/><path d="M32 24V14M44 24V14M56 24V14M32 64V74M44 64V74M56 64V74M24 32H14M24 44H14M24 56H14M64 32H74M64 44H74M64 56H74" stroke="#1D1A16" stroke-width="4"/>'
    }[kind];
    return '<svg class="icon" viewBox="0 0 88 88" role="img" aria-label="">' + '<rect width="88" height="88" fill="#E6D6B0"/>' + g + '</svg>';
  }
  function picture(c) { return c.picture ? '<img src="' + IMG + c.picture + '" alt="">' : iconSVG(c.icon); }

  function bar(label, frac, cls, val) { return '<span class="bar"><span>' + label + '</span><span class="tr"><span class="fl ' + cls + '" style="width:' + Math.round(Math.min(1, frac) * 100) + '%"></span></span><span class="v">' + val + '</span></span>'; }
  function cluesFor(id) {
    var c = D.CASES[id], b = D.baseline(id), imp = b.landed, dom = c.domCost, R = c.retal, rows = [];
    var madeHere = b.share < 0.005 ? 'None. Every one is imported.' : pct(b.share) + ' of the ' + c.product + ' Tollandia buys.';
    rows.push(['Made here', 'key', madeHere + bar('Domestic', b.share, 'sh', b.share < 0.005 ? '0%' : pct(b.share))]);
    rows.push(['Cost', 'info', 'Domestic ' + money(dom) + ', import ' + money(imp) + ' at the dock.']);
    var learn = {
      A: ['warn', 'No sign it can get cheaper.'],
      B: ['warn', 'Not close: about 1.5 times the import cost, and no plant exists.'],
      C: ['good', 'Yes: 4% cheaper a year, up to 20%, once Volta holds a quarter of sales.'],
      D: ['good', 'Already competitive, and it exports.'],
      E: ['warn', 'No: a mature industry with little left to learn.'],
      F: ['good', 'Slowly: about 4% a year, up to 20%.']
    }[id];
    rows.push([id === 'D' ? 'Competitive?' : 'Can it improve?', learn[0], learn[1]]);
    var buyers = {
      A: 'Families, about 10 pairs a year each.',
      B: 'Every family, and most businesses.',
      C: 'Families, about one car every ten years.',
      D: 'Airlines. Families feel it in fares.',
      E: 'The navy, paid for by taxpayers.',
      F: 'Car, phone and radar makers. Not families directly.'
    }[id];
    rows.push(['Who buys it?', 'info', buyers]);
    if (id === 'E') rows.push(['Security', 'key', 'Warships need armor plate that cannot be cut off.']);
    if (id === 'F') rows.push(['Security', 'key', 'Radar and hospitals run on chips. A cutoff would hurt.']);
    var hit = id === 'E' ? 'Eastmark above ' + pct(R.thr) + ' (' + pct(D.cfg('E', 'broad').retal.thr) + ' on all steel), at soybean farms.' :
      'Eastmark above <b>' + pct(R.thr) + '</b>, at ' + R.hit + '.';
    rows.push(['Hits back', 'warn', hit]);
    return '<ul class="clues">' + rows.map(function (r) { return '<li class="clue"><span class="chip ' + r[1] + '">' + r[0] + '</span><span class="fact">' + r[2] + '</span></li>'; }).join('') + '</ul>';
  }
  function details(summary, body, cls) { return '<details class="more' + (cls ? ' ' + cls : '') + '"><summary>' + summary + '</summary><div class="morebody">' + body + '</div></details>'; }

  // ---- screens ----
  function intro() {
    st.i = 0; st.results = []; st.back = 'intro';
    show('<section class="card"><div class="title"><h1>Customs House</h1><div class="sub">A lesson in tariffs</div></div>' +
      '<div class="hero"><img src="' + IMG + 'president-pitch.jpg" alt="President Duke Tollbridge"><div class="cap">President Tollbridge wants a 60% tariff on everything. For eight years.</div></div>' +
      '<p class="lede">Six real kinds of cases. You decide each one. The model then shows what economists would expect to happen. The numbers are rounded examples, not forecasts.</p>' +
      '<ol class="steps"><li>Read the petition. Six industries ask for protection.</li><li>Set a tariff rate and how many years. Stamp it.</li><li>Watch prices, factories, families and exports change.</li><li>See how you did against the President.</li></ol>' +
      '<button class="btn big" data-act="start">Open the first petition</button>' +
      '<button class="btn link" data-act="sources">Where these numbers come from</button></section>');
  }

  var SRC_NOTE = 'Numbers are rounded examples for a fictional country, Tollandia, based on the US.';
  var SRC = {
    A: ['About 97% of clothes and shoes bought in the US are imported (AAFA, via a press report, 2025). Euromonitor puts apparel at about 78% by another measure.',
        'Retail price is typically 4 to 8 times the factory price (CBI, Dutch import agency, cbi.eu).',
        'Real duties on knit trousers are roughly 15 to 28% (28.2% on synthetic knit trousers, HTS 6104.63.20, tariff-site data). The case rounds the old duty to 15%.',
        'US households spend $2,041 a year on apparel and services (BLS Consumer Expenditure Survey, 2023, bls.gov).'],
    B: ['The US imported about $55 billion of smartphones in 2022, about 76% from China (OEC, 2023, oec.world).',
        'The average import value of a US cellphone was $352 in 2022 (USITC, usitc.gov).',
        'Smartphones were exempted from the 2025 reciprocal tariffs (NPR, April 2025). A 10% tariff planned for 2019 was delayed and then suspended (USTR, 2019).',
        'No mass-market US phone assembly was found, so the case uses none.'],
    C: ['74.4% of EVs sold in the US in Q2 2024 were built in North America, including Canada and Mexico (EIA, citing Wards, eia.gov/todayinenergy/detail.php?id=64127). US sales were 1.3 million in 2024 (Cox Automotive).',
        'Chinese EVs cost 30 to 40% less to make (IEA and Rhodium Group, 2024). The US raised its tariff on Chinese EVs to 100% (USTR, May 2024).',
        'Battery cell prices fell about 19 to 20% per doubling of output (Ziegler and Trancik, 2021).',
        'Protected French regions built an industrial edge during the 1803-15 blockade, but it faded (Juhász, American Economic Review, 2018).'],
    D: ['US aerospace exports were about $125 billion in 2023 (Statista, 2023).',
        'In the Airbus-Boeing dispute the US put tariffs on about $7.5 billion of EU goods in 2019, and the EU was authorized to answer on about $4 billion in 2020. Both sides suspended them in 2021 (EU Commission, American Action Forum).',
        'The domestic share and the size of the plane market in the case are illustrative, not sourced.'],
    E: ['Defense needs are about 3% of US steel output (Congressional Research Service, 2018; AISI, 2020).',
        'After the 25% steel tariff of 2018, steel jobs rose by about 1,000 (Econofact, 2019) while about 75,000 manufacturing jobs were lost (Flaaen and Pierce, Federal Reserve Board, 2019; derived by Cox and Russ).',
        'More than 12 million jobs are in steel-using industries (Cox and Russ, 2019).',
        'Mexico, the EU, Canada, Turkey and India all retaliated against the 2018 steel tariffs (USITC; Steptoe summary).',
        'Armor plate prices and shares in the case are illustrative, not sourced.'],
    F: ['The US made about 12% of the world\'s chips in 2020, down from 37% in 1990 (SIA and BCG, 2020).',
        'A US chip plant costs about 25 to 50% more to build and run than one in Asia (BCG, 2020; SIA).',
        'A chip tariff could add about $200 to a US vehicle (S&P Global Mobility, 2025). A modern car holds 1,000 to 3,000 chips (ITIF).',
        'The CHIPS Act put about $52.7 billion toward US chip making (CFR, 2022). Chip job numbers were not found, so the case uses an illustration.']
  };
  function sources() {
    var back = st.back;
    var rows = D.ORDER.map(function (id) { var c = D.CASES[id];
      return '<li class="src"><b>' + c.title + '</b><ul>' + SRC[id].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></li>'; }).join('');
    show('<section class="card"><h2>Where these numbers come from</h2>' +
      '<p class="lede">' + SRC_NOTE + ' Each fact names its source so you can look it up.</p>' +
      '<ul class="srcs"><li class="src"><b>All cases</b><ul>' +
      '<li>In a March 2018 survey of leading economists (IGM Forum, Chicago Booth), 0 of 40 agreed that the 2018 steel and aluminum tariffs would improve Americans\' welfare.</li>' +
      '<li>After China retaliated in 2018, US soybean sales to China fell from $12.2 billion (2017) to $3.1 billion (2018) (USITC). The government then announced about $28 billion in farm aid for 2018-19 (Congressional Research Service).</li></ul></li>' +
      rows + '</ul>' +
      '<button class="btn alt" data-act="' + (back === 'final' ? 'tofinal' : 'tointro') + '">Back</button></section>');
  }

  function petition() {
    var id = D.ORDER[st.i], c = D.CASES[id];
    var pips = D.ORDER.map(function (k, n) { return '<span class="pip ' + (n < st.i ? 'done' : n === st.i ? 'now' : '') + '"></span>'; }).join('');
    var scopeBox = id === 'E' ? '<div class="scope" id="scopebox"><div class="yrlabel">What does the tariff cover?</div><div class="two"><button class="btn" data-act="scope" data-s="narrow">Armor plate only</button><button class="btn" data-act="scope" data-s="broad">All steel</button></div></div>' : '';
    show('<div class="pips">' + pips + '<span style="margin-left:6px">Petition ' + (st.i + 1) + ' of ' + D.ORDER.length + '</span></div>' +
      '<section class="card"><div class="pethead">' + picture(c) + '<div><span class="stampbox">Petition</span><h2>' + c.title + '</h2><div class="small">' + c.asker + '</div></div></div>' +
      '<p class="small" style="margin-bottom:6px">' + c.askerLine + '</p>' + cluesFor(id) + details('Why?', WHY[id]) + '</section>' +
      '<div class="toll"><img src="' + IMG + 'president-pitch.jpg" alt="Tollbridge"><div class="bubble"><small>President Tollbridge</small>' + TOLL[id] + '</div></div>' +
      '<section class="card decide"><h2>Your decision</h2>' + scopeBox +
      '<div class="ratebig" id="ratebig"></div>' +
      '<div class="sliderrow"><button class="btn alt" data-act="dec" aria-label="Lower the rate">−</button><input id="rate" type="range" min="0" max="60" step="5" value="' + st.rate + '" aria-label="Tariff rate"><button class="btn alt" data-act="inc" aria-label="Raise the rate">+</button></div>' +
      '<div class="scale"><span>0%</span><span>20%</span><span>40%</span><span>60%</span></div>' +
      '<div id="yearsbox"><div class="yrlabel">For how many years?</div><div class="years" id="years">' + D.YEARS.map(function (y) { return '<button class="btn" data-act="yr" data-y="' + y + '">' + y + '</button>'; }).join('') + '</div></div>' +
      '<div class="preview" id="preview"></div>' +
      '<button class="btn big" id="stampbtn" data-act="stamp">Stamp it</button></section>');
    $('rate').addEventListener('input', function () { st.rate = +this.value; updateDecide(); });
    updateDecide();
  }
  function updateDecide() {
    var id = D.ORDER[st.i], c = D.CASES[id], r = st.rate / 100;
    var rb = $('ratebig'); rb.textContent = st.rate === 0 ? 'Deny petition' : st.rate + '%'; rb.className = 'ratebig' + (st.rate === 0 ? ' deny' : '');
    $('rate').value = st.rate;
    $('yearsbox').style.visibility = st.rate === 0 ? 'hidden' : 'visible';
    var btns = $('years').children; for (var k = 0; k < btns.length; k++) btns[k].className = 'btn' + (+btns[k].getAttribute('data-y') === st.years ? ' on' : '');
    var sb = $('scopebox');
    if (sb) { sb.style.visibility = st.rate === 0 ? 'hidden' : 'visible'; var sbs = sb.getElementsByTagName('button'); for (k = 0; k < sbs.length; k++) sbs[k].className = 'btn' + (sbs[k].getAttribute('data-s') === st.scope ? ' on' : ''); }
    $('stampbtn').textContent = st.rate === 0 ? 'Deny it' : 'Stamp it';
    var a = D.chain(id, 0), b = D.chain(id, r), s = D.split(id, r);
    var html;
    if (st.rate === 0) html = '<div class="row"><span>At the dock</span><b>' + money2(a.landed) + '</b></div><div class="row"><span>' + c.priceLabel + '</span><b>' + money2(a.shelf) + '</b></div><div class="why">No tariff, no change. Good or bad? You will see.</div>';
    else {
      var why = id === 'E' ? (st.scope === 'broad' ? 'A tariff on all steel also raises costs for car plants and builders.' : 'Only armor plate is covered. Other steel users pay nothing extra.') :
        'The tariff adds ' + money2(b.tariff) + ' at the dock, but ' + money2(s.extra) + ' by the time it reaches the buyer.';
      html = '<div class="row"><span>At the dock</span><b>' + money2(a.landed) + ' → ' + money2(b.landed) + '</b></div><div class="row"><span>' + c.priceLabel + '</span><b>' + money2(a.shelf) + ' → ' + money2(b.shelf) + '</b></div><div class="why">' + why + '</div>';
    }
    $('preview').innerHTML = html;
  }

  function stampOverlay(then) {
    var deny = st.rate === 0;
    var o = document.createElement('div'); o.className = 'stampover';
    o.innerHTML = '<div class="st ' + (deny ? 'deny' : '') + '">' + (deny ? 'PETITION<br>DENIED' : 'APPROVED') + (deny ? '' : '<small>' + st.rate + '% · ' + st.years + ' YEARS</small>') + '</div>';
    document.body.appendChild(o); document.body.classList.add('thump');
    setTimeout(function () { document.body.classList.remove('thump'); }, 700);
    setTimeout(function () { o.remove(); then(); }, deny ? 800 : 1050);
  }

  // ---- the run ----
  var ICON_FULL = 6;
  // viewBox 360 x 332: top row = dock, factory, exporter; bottom row = store, family. A big scene is the heart of the lesson.
  function exporterSVG(kind) {
    if (kind === 'plane') {
      return '<path d="M268 150 V112 Q310 70 352 112 V150Z" fill="#cfc3a0" stroke="#1D1A16" stroke-width="2"/><rect x="286" y="124" width="42" height="26" fill="#3B4652" stroke="#1D1A16" stroke-width="2"/>' +
        '<path d="M276 70 L330 62 L340 66 L330 70 L276 76Z" fill="#F3E9D2" stroke="#1D1A16" stroke-width="2"/><path d="M300 68 L292 52 L300 52 L314 66Z" fill="#8E2A22" stroke="#1D1A16" stroke-width="1.5"/>';
    }
    return '<rect x="270" y="76" width="20" height="74" fill="#cfc3a0" stroke="#1D1A16" stroke-width="2"/><path d="M270 76 Q280 58 290 76Z" fill="#8a8579" stroke="#1D1A16" stroke-width="2"/>' +
      '<rect x="296" y="108" width="58" height="42" fill="#8E2A22" stroke="#1D1A16" stroke-width="2"/><path d="M290 108 L325 82 L360 108Z" fill="#6d1f19" stroke="#1D1A16" stroke-width="2"/><path d="M306 114 L344 148 M344 114 L306 148" stroke="#F3E9D2" stroke-width="3"/>';
  }
  function sceneSVG(id) {
    var c = D.CASES[id];
    var crates = [[108, 134], [124, 134], [140, 134], [116, 118], [132, 118], [124, 102]].map(function (p, n) { return '<rect class="crate" id="cr' + n + '" x="' + p[0] + '" y="' + p[1] + '" width="16" height="16" fill="#B9853F" stroke="#1D1A16" stroke-width="1.6"/><path d="M' + p[0] + ' ' + (p[1] + 8) + ' H' + (p[0] + 16) + '" stroke="#1D1A16" stroke-width="1"/>'; }).join('');
    var workers = ''; for (var w = 0; w < ICON_FULL; w++) workers += '<g class="worker" id="wk' + w + '" opacity="0"><circle cx="' + (170 + w * 13) + '" cy="157" r="5.5" fill="#D9A436" stroke="#1D1A16" stroke-width="1.4"/><rect x="' + (166.5 + w * 13) + '" y="162" width="7" height="13" fill="#1D1A16"/></g>';
    var stripes = ''; for (var s = 0; s < 8; s++) stripes += '<rect x="' + (14 + s * 15) + '" y="216" width="15" height="20" fill="' + (s % 2 ? '#F3E9D2' : '#8E2A22') + '" stroke="#1D1A16" stroke-width="1.2"/>';
    var waves = ''; for (var x = 0; x < 86; x += 24) for (var wy = 114; wy < 180; wy += 20) waves += '<path d="M' + x + ' ' + wy + ' q6 -5 12 0 t12 0" stroke="#7fa1b0" stroke-width="1.6" fill="none"/>';
    var expLabel = c.retal.exporter === 'plane' ? 'JETS' : 'FARM';
    return '<svg id="scene" viewBox="0 0 360 332" role="img" aria-label="Street scene from the dock to the factory, the store and the family">' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8F0DC"/><stop offset="1" stop-color="#E6D6B0"/></linearGradient></defs>' +
      '<rect width="360" height="332" fill="url(#sky)"/>' +
      '<path d="M0 112 Q60 78 120 108 T240 96 T360 106 V160 H0Z" fill="#d9c9a0"/>' +
      '<rect x="0" y="188" width="360" height="144" fill="#E9DDB8"/><path d="M0 214 Q70 194 140 212 T280 206 T360 210 V250 H0Z" fill="#d9c9a0"/>' +
      '<circle cx="332" cy="26" r="15" fill="#D9A436" opacity=".85"/>' +
      // sea + dock
      '<rect x="0" y="100" width="86" height="82" fill="#3B5A6B"/>' + waves +
      '<rect x="86" y="150" width="274" height="32" fill="#6b5a3e"/><rect x="86" y="150" width="274" height="3" fill="#2d2820"/>' +
      '<rect x="74" y="146" width="30" height="8" fill="#8a6a3c" stroke="#1D1A16" stroke-width="1.5"/>' + crates +
      '<g id="ishipg" style="transform:translateX(-96px)"><path d="M4 130 L72 130 L64 154 L14 154 Z" fill="#3B4652" stroke="#1D1A16" stroke-width="2"/>' +
      '<rect id="ic0" x="8" y="104" width="18" height="26" fill="#8E2A22" stroke="#1D1A16" stroke-width="1.6"/><rect id="ic1" x="28" y="104" width="18" height="26" fill="#D9A436" stroke="#1D1A16" stroke-width="1.6"/><rect id="ic2" x="48" y="104" width="18" height="26" fill="#2F5D46" stroke="#1D1A16" stroke-width="1.6"/></g>' +
      '<g id="sign"><rect x="38" y="38" width="68" height="32" rx="4" fill="#8E2A22" stroke="#1D1A16" stroke-width="2"/><rect x="70" y="70" width="4" height="32" fill="#1D1A16"/><text id="signtx" x="72" y="61" text-anchor="middle" font-size="20" fill="#F3E9D2">+0%</text></g>' +
      // factory
      '<rect x="236" y="40" width="13" height="46" fill="#5b4a3a" stroke="#1D1A16" stroke-width="1.6"/>' +
      '<rect x="158" y="84" width="96" height="66" fill="#8E2A22" stroke="#1D1A16" stroke-width="2"/>' +
      '<path d="M158 84 L158 68 L182 84 L182 68 L206 84 L206 68 L230 84 L230 68 L254 84Z" fill="#6d1f19" stroke="#1D1A16" stroke-width="1.6"/>' +
      '<rect x="166" y="98" width="14" height="14" fill="#D9A436"/><rect x="190" y="98" width="14" height="14" fill="#D9A436"/><rect x="214" y="98" width="14" height="14" fill="#D9A436"/><rect x="236" y="122" width="12" height="28" fill="#1D1A16"/>' +
      '<g id="smoke" opacity=".2"><circle class="puff p1" cx="243" cy="38" r="7" fill="#8a8579"/><circle class="puff p2" cx="243" cy="38" r="7" fill="#8a8579"/><circle class="puff p3" cx="243" cy="38" r="7" fill="#8a8579"/></g>' + workers +
      // exporter (farm or jet maker)
      exporterSVG(c.retal.exporter) +
      '<g id="xship" style="transform:translateX(0)"><g id="xflip" style="transform-origin:280px 170px"><rect x="262" y="163" width="26" height="12" fill="#D9A436" stroke="#1D1A16" stroke-width="1.5"/><rect x="288" y="167" width="11" height="8" fill="#3B4652" stroke="#1D1A16" stroke-width="1.5"/><circle cx="270" cy="177" r="4" fill="#1D1A16"/><circle cx="293" cy="177" r="4" fill="#1D1A16"/></g></g>' +
      '<g id="xsign" opacity="0"><circle cx="276" cy="138" r="14" fill="#8E2A22" stroke="#F3E9D2" stroke-width="2.5"/><text x="276" y="144" text-anchor="middle" font-size="18" fill="#F3E9D2">X</text></g>' +
      // store
      '<rect x="14" y="216" width="120" height="74" fill="#F3E9D2" stroke="#1D1A16" stroke-width="2"/>' + stripes +
      '<rect x="22" y="244" width="70" height="36" fill="#cfe0e6" stroke="#1D1A16" stroke-width="1.6"/><rect x="100" y="252" width="26" height="38" fill="#3B4652" stroke="#1D1A16" stroke-width="1.6"/>' +
      '<g id="tag" style="transform-origin:57px 262px"><rect x="23" y="247" width="68" height="30" rx="4" fill="#D9A436" stroke="#1D1A16" stroke-width="2"/><text id="tagtx" x="57" y="268" text-anchor="middle" font-size="20" fill="#1D1A16">$0</text></g>' +
      // family house and wallet
      '<rect x="214" y="258" width="100" height="32" fill="#E6D6B0" stroke="#1D1A16" stroke-width="2"/><path d="M206 258 L264 226 L322 258Z" fill="#3B4652" stroke="#1D1A16" stroke-width="2"/>' +
      '<rect x="256" y="266" width="16" height="24" fill="#8E2A22"/><rect x="224" y="266" width="18" height="14" fill="#cfe0e6" stroke="#1D1A16" stroke-width="1.4"/><rect x="288" y="266" width="18" height="14" fill="#cfe0e6" stroke="#1D1A16" stroke-width="1.4"/>' +
      '<g id="wallet"><rect x="240" y="198" width="48" height="26" rx="4" fill="#5b3d22" stroke="#1D1A16" stroke-width="2"/><path d="M240 207 H288" stroke="#1D1A16" stroke-width="1.6"/><circle cx="279" cy="215" r="3.5" fill="#D9A436"/></g>' +
      '<g id="fly" opacity="0"><circle class="flycoin c1" cx="248" cy="212" r="6" fill="#D9A436" stroke="#1D1A16" stroke-width="1.5"/><circle class="flycoin c2" cx="248" cy="212" r="6" fill="#D9A436" stroke="#1D1A16" stroke-width="1.5"/><circle class="flycoin c3" cx="248" cy="212" r="6" fill="#D9A436" stroke="#1D1A16" stroke-width="1.5"/></g>' +
      '<rect x="0" y="290" width="360" height="24" fill="#6b5a3e"/><rect x="0" y="290" width="360" height="3" fill="#2d2820"/>' +
      '<text class="lab" x="43" y="200" text-anchor="middle">IMPORTS</text><text class="lab" x="206" y="200" text-anchor="middle">FACTORY</text><text class="lab" x="314" y="200" text-anchor="middle">' + expLabel + '</text>' +
      '<text class="lab" x="74" y="326" text-anchor="middle">STORE</text><text class="lab" x="264" y="326" text-anchor="middle">FAMILY</text>' +
      '<g id="lifted" opacity="0"><rect x="60" y="116" width="240" height="56" fill="#F3E9D2" stroke="#2F5D46" stroke-width="5"/><text x="180" y="153" text-anchor="middle" font-size="26" fill="#2F5D46" style="font-family:Rye,Georgia,serif;font-weight:400">TARIFF LIFTED</text></g>' +
      '</svg>';
  }
  function splitSVG() {
    return '<svg id="splitsvg" viewBox="0 0 360 96" role="img" aria-label="Who gets the extra shelf price">' +
      '<text id="sptitle" x="180" y="16" text-anchor="middle" font-size="13" fill="#1D1A16"></text>' +
      [60, 180, 300].map(function (cx, n) { return '<path d="M' + (cx - 30) + ' 40 L' + (cx - 26) + ' 70 H' + (cx + 26) + ' L' + (cx + 30) + ' 40" fill="none" stroke="#1D1A16" stroke-width="2.5"/><text id="jl' + n + '" x="' + cx + '" y="83" text-anchor="middle" font-size="10" fill="#4a4338"></text><text id="jv' + n + '" x="' + cx + '" y="94" text-anchor="middle" font-size="12" fill="#1D1A16"></text>'; }).join('') +
      '<g id="coins"></g></svg>';
  }

  var YEAR_NOTE_LIMIT = 3;
  function startRun() {
    var id = D.ORDER[st.i], c = D.CASES[id], deny = st.rate === 0;
    var scope = c.scopes ? st.scope : null;
    var res = D.run(id, st.rate / 100, deny ? 2 : st.years, scope);
    st.cur = { id: id, res: res, lifted: false, rate: st.rate, years: deny ? 2 : st.years, scope: scope };
    show('<section class="card run"><div class="runhead"><div class="yr" id="yr">BEFORE</div><div class="tagbadge" id="tagb">' + (deny ? 'Denied' : 'Tariff ' + st.rate + '%') + '</div></div>' +
      sceneSVG(id) + '<div class="splitbox">' + splitSVG() + '<div class="splitnote" id="splitnote"></div></div>' +
      '<div class="tiles"><div class="tile"><div class="k">Dock price</div><div class="n" id="t0">-</div></div><div class="tile"><div class="k">' + c.priceLabel + '</div><div class="n" id="t1">-</div></div><div class="tile"><div class="k">Domestic share</div><div class="n" id="t2">-</div></div>' +
      '<div class="tile"><div class="k">Net jobs</div><div class="n" id="t3">-</div></div><div class="tile"><div class="k">Family bill</div><div class="n" id="t4">-</div></div><div class="tile"><div class="k">' + c.retal.tile + '</div><div class="n" id="t5">-</div></div></div>' +
      '<div class="ticker" id="ticker"></div>' +
      '<div class="skiprow"><button class="btn alt" id="skip" data-act="skip">Skip »</button><button class="btn green" id="done" data-act="result" style="flex:1" hidden>See the result</button></div></section>');
    var a = D.baseline(id);
    setYearView(null, a); setTag(tagMoney(D.chain(id, 0).shelf)); $('signtx').textContent = deny ? '0%' : '+' + st.rate + '%';
    $('t0').textContent = money2(a.landed); $('t1').textContent = money2(D.chain(id, 0).shelf); $('t2').textContent = pct(a.share);
    $('t3').textContent = '0'; $('t4').textContent = '$0'; $('t5').textContent = 'OK';
    pushLine(deny ? 'You denied the petition. Here is a year of nothing changing.' : 'The ship docks. A ' + st.rate + '% tariff is waiting on the dock.');
    if (deny) {
      later(function () { $('ishipg').style.transform = 'translateX(0)'; }, 60);
      $('sptitle').textContent = 'No tariff: no change at the dock.'; $('splitnote').textContent = 'Nothing is added to the price at any step.';
      later(function () { applyYear(res.years10[0]); }, 800);
      later(function () { finishRun(); }, 2000);
      return;
    }
    later(function () { $('ishipg').style.transform = 'translateX(0)'; }, 60);
    var s = D.split(id, st.rate / 100), t0 = 1400, splitMs = coinShow(id, s) + 600;
    var yMs = 1000, startY = t0 + splitMs;
    for (var y = 1; y <= res.anim; y++) (function (yy) { later(function () { applyYear(res.years10[yy - 1]); }, startY + (yy - 1) * yMs); })(y);
    later(function () { finishRun(); }, startY + res.anim * yMs + 300);
  }
  function setTag(text) { var tx = $('tagtx'); tx.textContent = text; tx.setAttribute('font-size', text.length > 5 ? '15' : '20'); }
  function tagMoney(n) { return n >= 1e6 ? '$' + (Math.round(n / 1e5) / 10) + 'M' : money(n); }
  function pushLine(t) {
    var el = $('ticker'); if (!el) return; var d = document.createElement('div'); d.textContent = t; el.appendChild(d);
    while (el.children.length > YEAR_NOTE_LIMIT) el.removeChild(el.firstChild);
  }
  function finishRun() { var d = $('done'); if (d) d.hidden = false; var s = $('skip'); if (s) s.hidden = true; }
  function setYearView(y, b) {
    var id = st.cur.id, c = D.CASES[id];
    var share = y ? y.share : b.share, imp = y ? y.importShare : 1 - b.share;
    var n = imp > 0.02 ? Math.max(1, Math.round(imp * 6)) : 0;
    for (var k = 0; k < 6; k++) { var cr = $('cr' + k); if (cr) cr.setAttribute('opacity', k < n ? 1 : 0.0); }
    var cn = Math.max(imp > 0.02 ? 1 : 0, Math.ceil(imp * 3 - 0.001));
    for (k = 0; k < 3; k++) { var ic = $('ic' + k); if (ic) ic.setAttribute('opacity', k < cn ? 1 : 0); }
    $('smoke').setAttribute('opacity', (0.12 + 0.88 * Math.min(1, share / 0.7)).toFixed(2));
    var icons = share > 0.005 ? Math.max(1, Math.round(share / 0.95 * ICON_FULL)) : 0;
    for (k = 0; k < ICON_FULL; k++) { var wk = $('wk' + k); if (wk) wk.setAttribute('opacity', k < icons ? 1 : 0); }
  }
  function flipTag(text) {
    var tag = $('tag'), tx = $('tagtx'); if (!tag) return;
    if (tx.textContent === text) return;
    tag.style.transform = 'scaleY(0.05)';
    later(function () { tx.textContent = text; tx.setAttribute('font-size', text.length > 5 ? '15' : '20'); tag.style.transform = 'scaleY(1)'; }, 190);
  }
  function applyYear(y) {
    var cc = st.cur;
    $('yr').textContent = 'YEAR ' + y.year + (y.active ? '' : ' · OVER');
    var tb = $('tagb');
    if (!y.active && cc.rate > 0) { tb.textContent = 'Tariff lifted'; tb.className = 'tagbadge off'; $('signtx').textContent = '0%'; if (!cc.lifted) { cc.lifted = true; var L = $('lifted'); L.setAttribute('opacity', 1); L.setAttribute('class', 'show'); } }
    setYearView(y, cc.res.base);
    flipTag(tagMoney(y.shelfImport));
    $('t0').textContent = money2(y.landed); $('t1').textContent = money2(y.shelfImport); $('t2').textContent = pct(y.share);
    var tj = $('t3'); tj.textContent = signed(y.netJobs, y.netJobs > 2000 || y.netJobs < -2000 ? 100 : 10); tj.className = 'n ' + (y.netJobs > 20 ? 'good' : y.netJobs < -20 ? 'bad' : '');
    var tf = $('t4'); tf.textContent = (y.famExtra < 0 ? '−' : '+') + '$' + Math.abs(Math.round(y.famExtra)).toLocaleString('en-US'); tf.className = 'n ' + (y.famExtra > 20 ? 'bad' : y.famExtra < -20 ? 'good' : '');
    var tx = $('t5'); tx.textContent = y.farmLoss > 5 ? '−' + (Math.round(y.farmLoss / 10) * 10).toLocaleString('en-US') + ' jobs' : 'OK'; tx.className = 'n ' + (y.farmLoss > 5 ? 'bad' : '');
    $('fly').setAttribute('opacity', y.famExtra > 8 ? 1 : 0);
    // export truck drives to the dock, or turns back
    var xs = $('xship'), xf = $('xflip'), xg = $('xsign');
    if (y.retaliating || y.farmLoss > 5) {
      xs.style.transform = 'translateX(-50px)';
      later(function () { xf.style.transform = 'scaleX(-1)'; xg.setAttribute('opacity', 1); xs.style.transform = 'translateX(0px)'; }, 650);
    } else {
      xf.style.transform = 'scaleX(1)'; xg.setAttribute('opacity', 0);
      xs.style.transform = 'translateX(-150px)'; later(function () { xs.style.transition = 'none'; xs.style.transform = 'translateX(0)'; later(function () { xs.style.transition = ''; }, 50); }, 950);
    }
    var note = y.notes.slice(0, 2).map(function (n) { return n.text; }).join(' ');
    pushLine((y.year === 1 && cc.rate === 0 ? 'Year 1: ' : 'Year ' + y.year + ': ') + note);
  }
  function skipRun() {
    clearTimers(); var cc = st.cur, res = cc.res;
    $('ishipg').style.transform = 'translateX(0)';
    applyYear(res.years10[res.anim - 1]);
    if (res.anim > 1) { $('ticker').innerHTML = ''; for (var k = Math.max(1, res.anim - 2); k <= res.anim; k++) pushLine('Year ' + k + ': ' + res.years10[k - 1].notes.slice(0, 2).map(function (n) { return n.text; }).join(' ')); }
    var s = D.split(cc.id, cc.rate / 100); if (s.extra > 0) coinEnd(cc.id, s); else { $('sptitle').textContent = 'No tariff: no change at the dock.'; $('splitnote').textContent = 'Nothing is added to the price at any step.'; }
    finishRun();
  }

  // coins splitting the extra shelf price
  var JAR_X = [60, 180, 300];
  function splitParts(id, s) { var c = D.CASES[id]; return [{ k: 'treasury', label: 'Treasury', v: s.treasury }, { k: 'brand', label: c.labels.brand, v: s.brand }, { k: 'store', label: c.labels.store || '(none)', v: s.store }]; }
  function splitNote(id, s) {
    var c = D.CASES[id];
    if (!c.brandMk && !c.storeMk) return 'The tariff adds ' + money2(s.treasury) + ' at the dock and that is the whole increase.';
    return 'The tariff is only ' + money2(s.treasury) + ' at the dock. ' + (c.brandMk ? c.labels.brand + ' add ' + pct(c.brandMk) + ' on top of what they pay' : '') + (c.brandMk && c.storeMk ? ', then ' : '') + (c.storeMk ? c.labels.store.toLowerCase() + ' adds ' + pct(c.storeMk) + ' on top of that' : '') + '. The tariff gets marked up.';
  }
  function coinShow(id, s) {
    var parts = splitParts(id, s), total = 8, coinsEl = $('coins');
    $('sptitle').textContent = 'Shelf price goes up ' + money2(s.extra) + ' per ' + D.CASES[id].unit;
    parts.forEach(function (p, n) { $('jl' + n).textContent = p.label; $('jv' + n).textContent = '$0.00'; });
    var counts = parts.map(function (p) { return p.v > 0 ? Math.max(1, Math.round(p.v / s.extra * total)) : 0; });
    $('splitnote').textContent = splitNote(id, s);
    var stack = [0, 0, 0], order = [], idx = [0, 0, 0], left = counts[0] + counts[1] + counts[2];
    while (left > 0) { for (var j = 0; j < 3; j++) { if (idx[j] < counts[j]) { order.push(j); idx[j]++; left--; } } }
    var done = [0, 0, 0];
    order.forEach(function (j, n) {
      later(function () {
        var el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        el.setAttribute('class', 'coin'); el.setAttribute('r', 5.5); el.setAttribute('cx', 180); el.setAttribute('cy', 30); el.setAttribute('fill', '#D9A436'); el.setAttribute('stroke', '#1D1A16'); el.setAttribute('stroke-width', 1.4);
        coinsEl.appendChild(el);
        var targetY = 64 - Math.floor(stack[j] / 2) * 7, dx = JAR_X[j] - 180 + ((stack[j] % 2) ? 7 : -7);
        stack[j]++;
        setTimeout(function () { el.style.transform = 'translate(' + dx + 'px,' + (targetY - 30) + 'px)'; }, 20);
        done[j]++; var jj = j, f = done[j] / counts[j];
        setTimeout(function () { var t = $('jv' + jj); if (t) t.textContent = money2(parts[jj].v * f); }, 560);
      }, 300 + n * 150);
    });
    return 300 + order.length * 150 + 500;
  }
  function coinEnd(id, s) {
    var parts = splitParts(id, s), coinsEl = $('coins'); coinsEl.innerHTML = '';
    $('sptitle').textContent = 'Shelf price goes up ' + money2(s.extra) + ' per ' + D.CASES[id].unit;
    parts.forEach(function (p, n) {
      $('jl' + n).textContent = p.label; $('jv' + n).textContent = money2(p.v);
      var cnt = p.v > 0 ? Math.max(1, Math.round(p.v / s.extra * 8)) : 0;
      for (var q = 0; q < cnt; q++) { var el = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); el.setAttribute('r', 5.5); el.setAttribute('cx', JAR_X[n] + ((q % 2) ? 7 : -7)); el.setAttribute('cy', 64 - Math.floor(q / 2) * 7); el.setAttribute('fill', '#D9A436'); el.setAttribute('stroke', '#1D1A16'); el.setAttribute('stroke-width', 1.4); coinsEl.appendChild(el); }
    });
    $('splitnote').textContent = splitNote(id, s);
  }

  // ---- result ----
  function result() {
    var cc = st.cur, id = cc.id, c = D.CASES[id];
    var cmp = D.compare(id, st.rate / 100, cc.years, cc.scope), you = cmp.you, toll = cmp.toll;
    st.results[st.i] = { id: id, you: you, toll: toll, rate: st.rate, years: cc.years, scope: cc.scope };
    var d = you.stars.total - toll.stars.total;
    var klass = d > 0 ? 'win' : d < 0 ? 'lose' : 'tie', word = id === 'F' ? 'A judgement call' : d > 0 ? 'You beat Tollbridge' : d < 0 ? 'Tollbridge wins this one' : 'A tie with Tollbridge';
    function numFam(r) { var v = Math.round(r.sum.famAvg); return v === 0 ? 'no change' : v < 0 ? 'save $' + (-v).toLocaleString('en-US') + '/yr' : '+$' + v.toLocaleString('en-US') + '/yr each'; }
    function numJobs(r) { var v = r.sum.jobsAvg, x = Math.abs(rnd(v, Math.abs(v) > 2000 ? 100 : 10)); return x === 0 ? 'no change' : (v >= 0 ? '+' : '−') + x.toLocaleString('en-US') + ' avg'; }
    function numEcon(r) { return r.sum.econAvg === 0 ? 'no cost' : r.sum.econPct < 0.005 ? 'under 0.01%' : '−' + D.econText(r).replace(' of output', ''); }
    function numSec(r) { return pct(r.sum.shareAvg) + ' made here'; }
    var rows = [['Families', 'families', numFam], ['Jobs', 'jobs', numJobs], ['Economy', 'economy', numEcon]];
    if (you.stars.security !== null) rows.push(['Security', 'security', numSec]);
    var tr = rows.map(function (r) {
      return '<tr><td>' + r[0] + '</td><td><span class="stars">' + stars(you.stars[r[1]], 3) + '</span><span class="num">' + r[2](you) + '</span></td><td><span class="stars">' + stars(toll.stars[r[1]], 3) + '</span><span class="num">' + r[2](toll) + '</span></td></tr>';
    }).join('');
    var last = st.i === D.ORDER.length - 1;
    var tollLine = d > 0 ? 'Sad! Very unfair numbers, folks.' : d < 0 ? 'Tremendous. I told you. Nobody does it better.' : 'A tie! I never lose a tie.';
    var wh = D.whatHappened(id, you), tw = D.whatHappened(id, toll);
    var more = '<p>' + wh.more.join(' ') + '</p>' +
      '<h4>Tollbridge\'s plan' + (id === 'E' ? ' (all steel)' : '') + '</h4><p>' + tw.headline + ' ' + tw.more.slice(1).join(' ') + '</p>' +
      '<h4>What most economists would say</h4><p>' + D.economists(id) + '</p>' +
      (id === 'F' ? '<h4>No single right answer</h4><p>Security, cost and jobs pull in different directions. Reasonable people stamp this one differently.</p>' : '') +
      '<p class="small">Numbers are rounded examples. Economy is the average yearly cost as a share of Tollandia\'s output.</p>';
    show('<section class="card"><h2>' + c.title + ': result</h2><div class="banner ' + klass + '">' + word + '</div>' +
      '<table class="cmp"><thead><tr><th></th><th class="me">You<br>' + planText(st.rate, cc.years, id, cc.scope) + '</th><th class="tb">Tollbridge<br>60% × 8 yrs' + (id === 'E' ? ', all steel' : '') + '</th></tr></thead><tbody>' + tr +
      '<tr class="tot"><td>Total</td><td>' + you.stars.total + ' / ' + you.stars.max + '</td><td>' + toll.stars.total + ' / ' + toll.stars.max + '</td></tr></tbody></table>' +
      '<div class="box"><h3>What happened</h3>' + wh.headline + '</div>' +
      details('Why? More detail', more) +
      '<div class="facetoll"><img src="' + IMG + (d > 0 ? 'president-caught.jpg' : d < 0 ? 'president-proud.jpg' : 'president-sulk.jpg') + '" alt=""><div class="bubble">' + tollLine + '</div></div>' +
      '<div class="btnrow"><button class="btn alt" data-act="retry">Try a different stamp</button><button class="btn green" data-act="next">' + (last ? 'Final report' : 'Next petition') + '</button></div></section>');
  }

  function final() {
    st.back = 'final';
    var tk = D.takeaway(st.results);
    var rows = st.results.map(function (r) {
      return '<tr><td>' + D.CASES[r.id].noun + '</td><td>' + planText(r.rate, r.years, r.id, r.scope) + '<span class="num">' + r.you.stars.total + ' / ' + r.you.stars.max + ' stars</span></td><td>60% × 8 yrs<span class="num">' + r.toll.stars.total + ' / ' + r.toll.stars.max + ' stars</span></td></tr>';
    }).join('');
    var win = tk.you > tk.toll;
    show('<section class="card"><h2>Your record</h2><div class="bigtotal"><div class="me"><b>' + tk.you + '</b><span>You</span></div><div class="tb"><b>' + tk.toll + '</b><span>Tollbridge</span></div></div>' +
      '<div class="banner ' + (win ? 'win' : tk.you === tk.toll ? 'tie' : 'lose') + '">' + tk.head + '</div>' +
      '<table class="cmp"><thead><tr><th>Case</th><th class="me">You</th><th class="tb">Tollbridge</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="facetoll"><img src="' + IMG + (win ? 'president-caught.jpg' : 'president-proud.jpg') + '" alt=""><div class="bubble">' + (win ? 'You were lucky. Sixty percent is still a beautiful number.' : 'Told you. Sixty percent. Always sixty.') + '</div></div>' +
      '<div class="box econ"><h3>The takeaway</h3><ul class="takes">' + tk.lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul><p class="take">' + tk.text + '</p></div>' +
      '<div class="btnrow"><button class="btn green" data-act="replay">Play again</button></div>' +
      '<button class="btn link" data-act="sources">Where these numbers come from</button></section>');
  }

  // ---- events ----
  root.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'start') petition();
    else if (a === 'inc') { st.rate = Math.min(60, st.rate + 5); updateDecide(); }
    else if (a === 'dec') { st.rate = Math.max(0, st.rate - 5); updateDecide(); }
    else if (a === 'yr') { st.years = +b.getAttribute('data-y'); updateDecide(); }
    else if (a === 'scope') { st.scope = b.getAttribute('data-s'); updateDecide(); }
    else if (a === 'stamp') stampOverlay(startRun);
    else if (a === 'skip') skipRun();
    else if (a === 'result') result();
    else if (a === 'retry') petition();
    else if (a === 'next') { if (st.i < D.ORDER.length - 1) { st.i++; st.rate = 20; st.years = 4; st.scope = 'narrow'; petition(); } else final(); }
    else if (a === 'replay') { st.rate = 20; st.years = 4; st.scope = 'narrow'; intro(); }
    else if (a === 'sources') sources();
    else if (a === 'tointro') intro0();
    else if (a === 'tofinal') final();
  });
  function intro0() { var r = st.results; intro(); st.results = r; }

  window.TariffDesk = { st: st, petition: petition, final: final, intro: intro };
  intro();
})();
