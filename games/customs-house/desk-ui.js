// Customs House UI: screens, the animated street scene, results. Classic script, no modules.
(function () {
  var D = Desk, root = document.getElementById('screen');
  var IMG = 'assets/';
  var st = { i: 0, rate: 20, years: 4, lead: 0, scope: 'narrow', results: [], timers: [], cur: null, back: 'intro', asked: {}, cx: {}, tab: 'jobs', taper: false, use: 'keep' };
  var LEADS = D.LEADS || [0, 1, 2];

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
  var USE_PLAN = { rebate: 'money back to families', taxcut: 'money used to cut income tax', buyers: 'money off for every buyer' };
  var USE_NOTE = { keep: 'The treasury keeps it.', rebate: 'Every family gets its share back.', taxcut: 'Lower income tax: a small boost to work and saving.', buyers: 'Every buyer gets money off, whoever made it. Allowed under trade rules.' };
  var USE_LIST = (D.USES && D.USES.length) ? D.USES : [{ key: 'keep', label: 'Treasury keeps it' }, { key: 'rebate', label: 'Rebate to families' }, { key: 'taxcut', label: 'Cut income tax' }, { key: 'buyers', label: 'Money off for buyers' }];
  function optsOf() { return { taper: !!st.taper, use: st.use || 'keep' }; }
  function planText(rate, years, id, scope, lead, opts) {
    if (rate === 0) return 'Denied';
    opts = opts || {};
    return rate + '% for ' + years + ' years' + (id === 'E' ? (scope === 'broad' ? ', all steel' : ', armor only') : '') + (opts.taper ? ', phased down' : '') + (USE_PLAN[opts.use] ? ', ' + USE_PLAN[opts.use] : '') + (lead > 0 ? ', starting in year ' + (lead + 1) + ' (announced now)' : '');
  }

  // ---- case text kept in the UI: Tollbridge lines, why text, item pictures ----
  var TOLL = {
    A: 'Sweatpants! Foreign sweatpants, folks. Sixty percent. Eight years. Tremendous!',
    B: 'Phones! Everybody has one, so everybody pays. I mean, everybody wins. Sixty percent!',
    C: 'Cars! Beautiful Tollandian cars. Sixty percent for eight years. Nobody beats us!',
    D: 'Planes! Big, beautiful planes. Sixty percent on every one. What could go wrong?',
    E: 'Steel! All of it. Sixty percent on every ton, eight years. We build the navy on it.',
    F: 'Chips! Very strategic, very big. Sixty percent, eight years, we win so much!',
    G: 'Everything! Every ship, every country. Sixty percent, eight years. Nobody wins like us!'
  };
  var WHY = {
    A: 'Tollandia\'s three small mills are far behind imports on cost, so even a high tariff creates few jobs. The tariff is a tax on shoppers, and every markup on the way multiplies it: a few dollars at the dock becomes much more on the shelf. Above the warning line, Eastmark answers by cutting its soybean purchases.',
    B: 'Tollandia builds no phones, and a domestic phone would cost about half again as much, so a modest tariff cannot create a phone industry. It is a tax on every family and on every business that uses phones, and it hands Eastmark a reason to retaliate.',
    C: 'Volta is close to competitive and learns by building cars: each year of real sales cuts its cost. A modest tariff for a few years can give it the sales to get there. Protect it too long and the pressure to improve goes away, and its costs creep back up. A hopeful case: it assumes Volta really can learn this fast.',
    D: 'Aerolux already builds most of the planes Tollandia buys and sells many abroad, so it does not need protection. Planes are Tollandia\'s own export, which makes them the first target when Eastmark retaliates. Even a small tariff can start that.',
    E: 'Armor plate is a tiny market, but the navy cannot let it depend on a supplier that could be cut off. A tariff aimed only at armor plate protects that capacity at very little cost. A tariff on all steel also taxes car plants, builders and every other steel user, and hurts them far more than it helps steel mills.',
    F: 'Chips go into cars, phones, radar and hospital machines. If imports were cut off, Tollandia would stop. Making more chips in Tollandia raises security, but a high tariff raises costs for every industry that buys chips, and those industries employ far more people than the fabs.',
    G: 'This is the bonus case. One tariff on every import from every country. Families pay more on almost everything, factories that use imported parts pay more, and every partner can hit back at every export. Tariff money only comes in while imports still arrive: at a very high rate they stop, and the treasury collects less. Numbers are rounded examples built from real estimates.'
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
  function cluesForAgg() {
    var rows = [['Imports', 'info', 'About 10% of everything Tollandia buys is imported: about $3.3 trillion of goods a year.' + bar('Made here', 0.9, 'sh', '90%')],
      ['Revenue', 'key', 'Tariff money rises at first, then falls once imports dry up.'],
      ['Who pays?', 'warn', 'Every family, and every factory that uses imported parts.'],
      ['Can it improve?', 'warn', 'No: a tariff on everything does not make any one industry learn faster.'],
      ['Hits back', 'warn', 'Every partner, at <b>every</b> export. Tollandia sells about $2.1 trillion of goods abroad.']];
    return '<ul class="clues">' + rows.map(function (r) { return '<li class="clue"><span class="chip ' + r[1] + '">' + r[0] + '</span><span class="fact">' + r[2] + '</span></li>'; }).join('') + '</ul>';
  }
  function cluesFor(id) {
    if (D.CASES[id].agg) return cluesForAgg();
    var c = D.CASES[id], b = D.baseline(id), imp = b.landed, dom = c.domCost, R = c.retal, rows = [];
    var madeHere = b.share < 0.005 ? 'None. Every one is imported.' : pct(b.share) + ' of the ' + c.product + ' Tollandia buys.';
    rows.push(['Made here', 'key', madeHere + bar('Domestic', b.share, 'sh', b.share < 0.005 ? '0%' : pct(b.share))]);
    rows.push(['Cost', 'info', 'Domestic ' + money(dom) + ', import ' + money(imp) + ' at the dock.' + (c.trend ? ' Imports get about ' + pct(c.trend) + ' cheaper every year.' : '')]);
    var learn = {
      A: ['warn', 'No sign it can get cheaper.'],
      B: ['warn', 'Not close: about ' + (Math.round(dom / imp * 10) / 10) + ' times the import cost, and no plant exists.'],
      C: ['good', c.learn ? 'Yes: ' + pct(c.learn.rate) + ' cheaper a year, up to ' + pct(c.learn.cap) + ', once ' + c.maker + ' holds ' + pct(c.learn.from) + ' of sales. A hopeful case: it assumes ' + c.maker + ' really can learn this fast.' : ''],
      D: ['good', 'Already competitive, and it exports.'],
      E: ['warn', 'No: a mature industry with little left to learn.'],
      F: ['good', 'Slowly: about ' + pct(c.learn && c.learn.rate) + ' a year, up to ' + pct(c.learn && c.learn.cap) + '.']
    }[id];
    rows.push([id === 'D' ? 'Competitive?' : 'Can it improve?', learn[0], learn[1]]);
    var buyers = {
      A: 'Families, about ' + c.famUnits + ' pairs a year each.',
      B: 'Every family, and most businesses.',
      C: 'Families, about one car every ' + Math.round(1 / c.famUnits) + ' years.',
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


  // ---- visuals: price bars, jobs chart, treasury ----
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function capNameBrand(c) { return c.labels.brand + ' markup'; }
  function capNameStore(c) { var n = c.labels.store.replace(/^The /, ''); return n.charAt(0).toUpperCase() + n.slice(1) + ' markup'; }
  var SEG_DEFAULT = 'Tap or hover a block to see what it is.';
  // Two bars on one dollar scale: import cost | tariff | brand | store, with the markup on the tariff hatched.
  function priceBarsHTML(id, rate) {
    var c = D.CASES[id], a = D.chain(id, 0), b = D.chain(id, rate), top = D.chain(id, 0.6).shelf;
    var scale = Math.max(top, b.shelf);
    function seg(key, cls, v, label, cap, hatch) {
      if (!(v > 1e-9)) return '';
      var w = v / scale * 100;
      return '<button class="seg ' + cls + (hatch ? ' hatch' : '') + '" type="button" data-act="seg" data-key="' + key + '" data-cap="' + esc(cap) + '" style="flex:0 0 ' + (v / (key.charAt(0) === 'a' ? a.shelf : b.shelf) * 100).toFixed(2) + '%">' +
        (!hatch && w >= 15 ? '<span>' + label + '</span>' : '') + '</button>';
    }
    var impParts = ['factory ' + money2(a.factory), 'shipping ' + money2(a.ship)].concat(a.oldDuty > 0 ? ['old duty ' + money2(a.oldDuty)] : []).join(', ');
    var impCap = 'Import cost at the dock: ' + money2(a.landed - a.tariff) + ' (' + impParts + ').';
    var bMk = Math.round(c.brandMk * 100) + '% on top of what they pay', sMk = Math.round(c.storeMk * 100) + '% on top of what they pay';
    var bx = b.brand - a.brand, sx = b.store - a.store;
    function bar(p, title, x, hasTar) {
      var cap = function (t) { return t; };
      var tariffCap = 'Tariff: ' + money2(x.tariff) + ', ' + Math.round(rate * 100) + '% of the factory price, collected at the dock.';
      var html = seg(p + 'imp', 'imp', x.landed - x.tariff, 'Import', impCap) +
        (hasTar ? seg(p + 'tar', 'tar', x.tariff, 'Tariff', tariffCap) : '') +
        seg(p + 'brand', 'brand', a.brand, 'Brand', capNameBrand(c) + ': ' + money2(a.brand) + ' (' + bMk + ').') +
        (hasTar ? seg(p + 'brandx', 'brand', bx, '', 'Markup on the tariff: ' + money2(bx) + '. ' + c.labels.brand + ' also marks up the tariff (' + bMk + '), so buyers pay more than the government collects.', true) : '') +
        seg(p + 'store', 'store', a.store, 'Store', capNameStore(c) + ': ' + money2(a.store) + ' (' + sMk + ').') +
        (hasTar ? seg(p + 'storex', 'store', sx, '', 'Markup on the tariff: ' + money2(sx) + '. The ' + c.labels.store.replace(/^The /, '') + ' marks up the tariff too (' + sMk + ').', true) : '');
      return '<div class="pbrow"><div class="pblab">' + title + '</div><div class="pbline"><div class="pbtrack" style="width:calc((100% - 74px) * ' + (x.shelf / scale).toFixed(4) + ')">' + html + '</div><b class="pbtot">' + money2(x.shelf) + '</b></div></div>';
    }
    var t2 = rate > 0 ? 'With ' + Math.round(rate * 100) + '% tariff' : 'With no tariff (denied)';
    return '<div class="pricebox">' + bar('a', 'Without tariff', a, false) + bar('b', t2, b, rate > 0) +
      '<div class="capline" id="segcap">' + SEG_DEFAULT + '</div></div>';
  }
  function setCap(el, text) { var box = el.closest('.pricebox,.chartbox,.cmpbox'); var cl = box && box.querySelector('.capline'); if (cl) cl.textContent = text; }

  var FACT = { A: 'sewing mills', B: 'phone factories', C: 'car plants', D: 'plane factories', E: 'armor plate mills', F: 'chip fabs', G: 'factories' };
  function jto(n) { return Math.abs(n) >= 1e5 ? 1000 : Math.abs(n) >= 1000 ? 100 : 10; }
  function jfmt(n) { var a = Math.abs(n); if (a >= 1e6) return (n < 0 ? '\u2212' : '') + (Math.round(a / 1e5) / 10) + 'M'; return rnd(n, jto(n)).toLocaleString('en-US'); }
  function jdelta(n) { return rnd(n, jto(n)) === 0 ? 'no change' : Math.abs(n) >= 1e6 ? (n > 0 ? '+' : '') + jfmt(n) : signed(n, jto(n)); }
  function niceStep(v) {
    if (!(v > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), m = v / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  }
  function niceRange(lo, hi, zero) {
    if (zero) return [0, niceStep(hi)];
    var span = hi - lo; if (span < hi * 0.02) span = Math.max(hi * 0.1, 1e-6);
    var l2 = lo - span * 0.15, h2 = hi + span * 0.15, step = niceStep((h2 - l2) / 3);
    var l = Math.max(0, Math.floor(l2 / step) * step), h = Math.ceil(h2 / step) * step;
    return [l, h > l ? h : l + step];
  }
  var NOCACHE = {};
  function noTariff(id, scope) { var k = id + (scope || ''); return NOCACHE[k] || (NOCACHE[k] = D.run(id, 0, 2, scope)); }
  function tollRun(id) { var k = 'T' + id; return NOCACHE[k] || (NOCACHE[k] = D.run(id, 0.6, 8, D.CASES[id].scopes ? 'broad' : null, 0)); }
  function rangeTxt(a) { var s = a.slice(0, 6).join(', '); return a.length > 6 ? s + ' and later' : s; }
  function mkCx(id, res, scope, toll, showToll) { return { id: id, res: res, no: noTariff(id, scope), toll: toll || tollRun(id), showToll: !!showToll, upTo: 0 }; }
  var TABS = [['jobs', 'Jobs'], ['price', 'Prices'], ['cost', 'Costs'], ['treas', 'Treasury']];
  var TABS_AGG = [['jobs', 'Jobs'], ['price', 'Prices'], ['cost', 'Imports'], ['treas', 'Treasury']];
  var EVTAGS = { learn: 1, lazy: 1, grow: 1, retal: 1, lift: 1, history: 1, collapse: 1 };
  var EVPRI = { history: 5, lift: 4, lazy: 3, retal: 3, collapse: 3, grow: 2, learn: 1 };
  var EVCOL = { learn: ['#2F5D46', '#F3E9D2'], grow: ['#2F5D46', '#F3E9D2'], lazy: ['#8E2A22', '#F3E9D2'], collapse: ['#8E2A22', '#F3E9D2'], retal: ['#8E2A22', '#F3E9D2'], lift: ['#D9A436', '#1D1A16'], history: ['#3B4652', '#F3E9D2'] };
  function isAnn(r, y) { return !!(y.announced || (r.rate > 0 && !(y.t > 0) && y.year <= (r.lead || 0))); }
  function chartHTML(name) {
    var cx = st.cx[name], id = cx.id, c = D.CASES[id], res = cx.res, ys = res.yearsAll, no = cx.no.yearsAll, toll = cx.toll.yearsAll, upTo = cx.upTo, tab = st.tab, N = ys.length;
    var base = res.base.jobs, unit = c.unit, i;
    var T = {
      jobs: { title: 'Jobs making ' + c.product + ' in Tollandia', bars: function (k) { return ys[k].jobsMaking; }, refNo: function (k) { return no[k].jobsMaking; }, refToll: function (k) { return toll[k].jobsMaking; }, fmt: jfmt, zero: true,
        cap: function (k) { return 'Year ' + (k + 1) + ': about ' + jfmt(ys[k].jobsMaking) + ' people making ' + c.product + ' in Tollandia (' + jdelta(ys[k].jobsMaking - base) + ' vs today). With no tariff: ' + jfmt(no[k].jobsMaking) + ' (' + jdelta(no[k].jobsMaking - base) + ').'; },
        desc: 'Counts only people making the ' + c.product + '. The All jobs row counts more.', leg: [['dash', 'No tariff']] },
      price: { title: 'Price buyers pay for one ' + unit, line: { f: function (k) { return ys[k].p; }, col: '#8E2A22' }, refNo: function (k) { return ys[k].pNoTariff; }, refToll: function (k) { return toll[k].p; }, fmt: money2, zero: false,
        cap: function (k) { return 'Year ' + (k + 1) + ': buyers pay about ' + money2(ys[k].p) + ' for one ' + unit + ' on average. With no tariff: ' + money2(ys[k].pNoTariff) + '.'; },
        desc: 'The average price across domestic and imported ' + c.product + '.', leg: [['solid', 'Your plan', '#8E2A22'], ['dash', 'No tariff']] },
      cost: { title: 'What it costs to make one ' + unit, lines: [{ f: function (k) { return ys[k].domCost; }, col: '#2F5D46' }, { f: function (k) { return ys[k].importDock; }, col: '#8E2A22' }], refNo: function (k) { return ys[k].importDockNoTariff; }, fmt: money2, zero: false,
        cap: function (k) { return 'Year ' + (k + 1) + ': a domestic maker needs ' + money2(ys[k].domCost) + ' to make one ' + unit + '. An import costs ' + money2(ys[k].importDock) + ' at the dock (with no tariff: ' + money2(ys[k].importDockNoTariff) + ').'; },
        desc: 'When the green line drops below the red one, domestic makers can win on price.', leg: [['solid', 'Domestic maker', '#2F5D46'], ['solid', 'Import at the dock', '#8E2A22'], ['dash', 'Import, no tariff']] },
      treas: { title: 'Tariff money collected per family', bars: function (k) { return ys[k].treasuryPerFam; }, refToll: function (k) { return toll[k].treasuryPerFam; }, fmt: function (v) { return '$' + Math.round(v).toLocaleString('en-US'); }, zero: true,
        cap: function (k) { return 'Year ' + (k + 1) + ': the treasury collects about ' + (ys[k].treasuryPerFam < 1 ? 'nothing' : '$' + Math.round(ys[k].treasuryPerFam).toLocaleString('en-US') + ' per family') + '.'; },
        desc: (res.use && res.use !== 'keep') ? 'This is the money collected, before it goes where you chose.' : 'In theory this money could come back as a rebate or an income tax cut.', leg: [] }
    }[tab];
    if (c.agg) {
      var pc = function (k) { return ys[k].p - 100; }, pct1 = function (v) { return (v > 0 ? '+' : v < 0 ? '\u2212' : '') + (Math.round(Math.abs(v) * 10) / 10) + '%'; };
      if (tab === 'jobs') T = { title: 'Jobs in Tollandia vs no tariff', bars: function (k) { return ys[k].netJobs; }, refNo: function () { return 0; }, refToll: function (k) { return toll[k].netJobs; }, fmt: jfmt, zero: false, diverge: true,
        cap: function (k) { var v = ys[k].netJobs; return 'Year ' + (k + 1) + ': ' + (rnd(v, jto(v)) === 0 ? 'about the same number of jobs as with no tariff.' : jfmt(Math.abs(v)) + ' ' + (v < 0 ? 'fewer' : 'more') + ' jobs than with no tariff, counting exports, factories that use imports and import-competing factories.'); },
        desc: 'All jobs in Tollandia compared with no tariff: lost in exports and in factories that use imports, a few gained in import-competing factories.', leg: [['dash', 'No tariff']] };
      else if (tab === 'price') T = { title: 'Price level vs no tariff', line: { f: pc, col: '#8E2A22' }, refNo: function () { return 0; }, refToll: function (k) { return toll[k].p - 100; }, fmt: pct1, zero: false,
        cap: function (k) { return 'Year ' + (k + 1) + ': prices are about ' + pct1(pc(k)) + ' vs no tariff.'; },
        desc: 'How much more the same basket of goods costs than with no tariff.', leg: [['solid', 'Your plan', '#8E2A22'], ['dash', 'No tariff']] };
      else if (tab === 'cost') T = { title: 'Imports as a share of the usual level', line: { f: function (k) { return ys[k].importVolume * 100; }, col: '#3B4652' }, refNo: function () { return 100; }, refToll: function (k) { return toll[k].importVolume * 100; }, fmt: function (v) { return Math.round(v) + '%'; }, zero: true,
        cap: function (k) { return 'Year ' + (k + 1) + ': imports are at ' + Math.round(ys[k].importVolume * 100) + '% of their usual level.'; },
        desc: 'The higher the tariff, the fewer imports arrive, and the less tariff money there is to collect.', leg: [['solid', 'Imports', '#3B4652'], ['dash', 'No tariff']] };
    }
    function allNear(a, b, tol) { for (var q = 0; q < N; q++) if (Math.abs(a(q) - b(q)) > tol) return false; return true; }
    var same = false;
    if (tab === 'jobs') same = allNear(T.bars, T.refNo, 0.5);
    else if (tab === 'price') same = allNear(T.line.f, T.refNo, 0.005);
    else if (tab === 'cost') same = allNear((T.lines ? T.lines[1] : T.line).f, T.refNo, 0.005);
    var vals = [];
    for (i = 0; i < N; i++) {
      if (T.bars) vals.push(T.bars(i)); if (T.line) vals.push(T.line.f(i)); if (T.lines) T.lines.forEach(function (l) { vals.push(l.f(i)); });
      if (T.refNo) vals.push(T.refNo(i)); if (T.refToll) vals.push(T.refToll(i));
    }
    if (tab === 'jobs' && !c.agg) vals.push(base);
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    var flat = tab === 'jobs' ? ((mx - mn) < 30 && mx < 50) : mx - mn < 1e-9;
    var none = tab === 'jobs' && !c.agg && base < 50 && mx < 50;
    var rg = flat ? [0, tab === 'jobs' ? 100 : Math.max(1, niceStep(mx))] : niceRange(mn, mx, T.zero);
    if (T.diverge && !flat) { var stp = niceStep(Math.max(mx, -mn, 1) / 2.5); rg = [Math.min(0, Math.floor(mn / stp) * stp), Math.max(0, Math.ceil(mx / stp) * stp)]; if (rg[1] === rg[0]) rg[1] = rg[0] + stp; }
    var X0 = 50, SL = (360 - X0) / N, TOPY = 30, BOT = 164, PH = BOT - TOPY;
    function Y(v) { return BOT - (v - rg[0]) / (rg[1] - rg[0]) * PH; }
    function X(k) { return X0 + k * SL + SL / 2; }
    var g = '', k0;
    // shaded bands: tariff on (darker) and announced (lighter)
    var runs = [], cur = null;
    for (i = 0; i < N; i++) {
      var st0 = ys[i].t > 0 ? 'on' : isAnn(res, ys[i]) ? 'ann' : '';
      if (st0 && (!cur || cur.k !== st0 || cur.to !== i - 1)) { cur = { k: st0, from: i, to: i }; runs.push(cur); } else if (st0) cur.to = i; else cur = null;
    }
    runs.forEach(function (r) {
      var w = (r.to - r.from + 1) * SL, x = X0 + r.from * SL;
      g += '<rect x="' + x.toFixed(1) + '" y="' + (TOPY - 14) + '" width="' + w.toFixed(1) + '" height="' + (PH + 14) + '" fill="#D9A436" opacity="' + (r.k === 'on' ? '.3' : '.13') + '"/>';
      var lab = r.k === 'on' ? (w >= 56 ? 'TARIFF ON' : 'ON') : (w >= 62 ? 'ANNOUNCED' : w >= 40 ? 'SOON' : '');
      if (lab) g += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (TOPY - 3) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#1D1A16">' + lab + '</text>';
    });
    var xs = (X0 + 10 * SL).toFixed(1);
    g += '<line x1="' + xs + '" x2="' + xs + '" y1="' + (TOPY - 14) + '" y2="' + BOT + '" stroke="#1D1A16" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/><text x="' + (+xs + 3) + '" y="' + (TOPY - 3) + '" font-size="8" fill="#4a4338">stars count to here</text>';
    g += '<line x1="' + X0 + '" x2="360" y1="' + BOT + '" y2="' + BOT + '" stroke="#1D1A16" stroke-width="1.5"/>';
    g += '<text x="2" y="' + (TOPY + 6) + '" font-size="9" fill="#4a4338">' + (flat && tab === 'jobs' || (T.diverge && rg[1] === 0) ? '' : T.fmt(rg[1])) + '</text>';
    g += '<text x="2" y="' + BOT + '" font-size="9" fill="#4a4338">' + T.fmt(rg[0]) + '</text>';
    if (tab === 'jobs') {
      var yb = Y(c.agg ? 0 : base), tlab = c.agg ? 'no tariff' : 'today';
      g += '<line x1="' + X0 + '" x2="360" y1="' + yb.toFixed(1) + '" y2="' + yb.toFixed(1) + '" stroke="#1D1A16" stroke-width="1" opacity=".35"/>';
      if (yb > BOT - 3 || yb < BOT - 24) g += '<text x="2" y="' + (yb - 2).toFixed(1) + '" font-size="9" fill="#4a4338">' + tlab + '</text>';
      else g += '<text x="2" y="' + (BOT - 12) + '" font-size="9" fill="#4a4338">' + tlab + '</text>';
    }
    for (i = 0; i < N; i++) g += '<text x="' + X(i).toFixed(1) + '" y="178" text-anchor="middle" font-size="9" fill="#4a4338">' + (i + 1) + '</text>';
    function poly(f, n, col, w, dash, op) {
      var pts = []; for (var q = 0; q < n; q++) pts.push(X(q).toFixed(1) + ',' + Y(f(q)).toFixed(1));
      return '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '" stroke-linecap="round"' : '') + (op ? ' opacity="' + op + '"' : '') + ' pointer-events="none"/>';
    }
    if (T.bars) {
      for (i = 0; i < upTo; i++) {
        var v = T.bars(i), yy = Y(v), on = ys[i].t > 0;
        if (T.diverge) { var y0 = Y(0); g += '<rect class="jbar" x="' + (X(i) - SL / 2 + 2).toFixed(1) + '" y="' + Math.min(yy, y0).toFixed(1) + '" width="' + (SL - 4).toFixed(1) + '" height="' + Math.max(1.5, Math.abs(yy - y0)).toFixed(1) + '" fill="' + (v < 0 ? '#8E2A22' : '#2F5D46') + '" stroke="#1D1A16" stroke-width="1"/>'; }
        else g += '<rect class="jbar" x="' + (X(i) - SL / 2 + 2).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + (SL - 4).toFixed(1) + '" height="' + Math.max(1.5, BOT - yy).toFixed(1) + '" fill="' + (on ? '#2F5D46' : '#3B4652') + '" stroke="#1D1A16" stroke-width="1"/>';
      }
    }
    if (T.refNo) g += poly(T.refNo, N, '#F3E9D2', 5, null, '.85') + poly(T.refNo, N, '#3B4652', 2.2, '6 4');
    var L = T.lines || (T.line ? [T.line] : []);
    L.forEach(function (l) {
      if (upTo > 0) g += poly(l.f, upTo, '#F3E9D2', 6.2, null, '.9') + poly(l.f, upTo, l.col, 3.8, null);
      for (var q = 0; q < upTo; q++) g += '<circle class="jbar" cx="' + X(q).toFixed(1) + '" cy="' + Y(l.f(q)).toFixed(1) + '" r="3" fill="' + l.col + '" stroke="#F3E9D2" stroke-width="1.2"/>';
    });
    if (cx.showToll && T.refToll) g += poly(T.refToll, N, '#1D1A16', 1.8, '1.5 3.5', '.8');
    for (i = 0; i < upTo; i++) g += '<rect x="' + (X(i) - SL / 2).toFixed(1) + '" y="' + TOPY + '" width="' + SL.toFixed(2) + '" height="' + PH + '" fill="transparent" data-act="jb" data-cap="' + esc(T.cap(i)) + '"/>';
    // event dots: first time each kind shows up, plus history notes; repeats collapse into the first dot
    var seenK = {}, cand = [];
    for (i = 0; i < upTo; i++) {
      var ev = ys[i].notes.filter(function (z) { return EVTAGS[z.tag]; }), fresh = [];
      ev.forEach(function (z) { if (z.tag === 'history' || !seenK[z.tag]) { fresh.push(z.tag); seenK[z.tag] = 1; } });
      if (fresh.length) cand.push({ i: i, tags: fresh, pri: Math.max.apply(null, fresh.map(function (t2) { return EVPRI[t2] || 0; })) });
    }
    cand = cand.sort(function (p1, p2) { return p2.pri - p1.pri || p1.i - p2.i; }).slice(0, 6).sort(function (p1, p2) { return p1.i - p2.i; });
    var n = 0;
    cand.forEach(function (cd) {
      var yi = cd.i; n++;
      var top = cd.tags.slice().sort(function (p1, p2) { return (EVPRI[p2] || 0) - (EVPRI[p1] || 0); })[0], col = EVCOL[top];
      var also = [];
      cd.tags.forEach(function (tg) { if (tg === 'history') return; for (var q = 0; q < upTo; q++) if (q !== yi && ys[q].notes.some(function (z) { return z.tag === tg; }) && also.indexOf(q + 1) < 0) also.push(q + 1); });
      also.sort(function (p1, p2) { return p1 - p2; });
      var capt = 'Year ' + (yi + 1) + ': ' + ys[yi].notes.map(function (z) { return z.text; }).join(' ') + (also.length ? ' Similar in years ' + rangeTxt(also) + '.' : '');
      g += '<g data-act="jb" data-cap="' + esc(capt) + '"><circle cx="' + X(yi).toFixed(1) + '" cy="196" r="11" fill="transparent"/><circle cx="' + X(yi).toFixed(1) + '" cy="196" r="7.5" fill="' + col[0] + '" stroke="#1D1A16" stroke-width="1.2"/><text x="' + X(yi).toFixed(1) + '" y="199.5" text-anchor="middle" font-size="9" font-weight="700" fill="' + col[1] + '">' + n + '</text></g>';
    });
    var hdr = '';
    var yh = Math.min(upTo, D.HORIZON || 10), yw = yh >= 1 ? ys[yh - 1] : null, byY = ' by year ' + yh;
    if (upTo > 0 && c.agg && tab === 'jobs') { var dn = yw.netJobs, zn = rnd(dn, jto(dn)) === 0; hdr = '<span class="cd ' + (zn ? '' : dn > 0 ? 'good' : 'bad') + '">' + (zn ? 'Same as no tariff' + byY : jdelta(dn) + ' jobs' + byY + ' vs no tariff') + '</span>'; }
    else if (upTo > 0 && tab === 'jobs') { var d = yw.jobsMaking - base, z = rnd(d, jto(d)) === 0; hdr = '<span class="cd ' + (z ? '' : d > 0 ? 'good' : 'bad') + '">' + (z ? 'No change' + byY + ' vs today' : jdelta(d) + ' jobs' + byY + ' vs today') + '</span>'; }
    if (upTo > 0 && c.agg && tab === 'price') { var da = yw.p - 100; hdr = '<span class="cd ' + (Math.abs(da) < 0.05 ? '' : 'bad') + '">' + (Math.abs(da) < 0.05 ? 'Same as no tariff' + byY : '+' + (Math.round(da * 10) / 10) + '% prices' + byY + ' vs no tariff') + '</span>'; }
    else if (upTo > 0 && tab === 'price') { var dp = yw.p - yw.pNoTariff, zp = Math.abs(dp) < 0.005; hdr = '<span class="cd ' + (zp ? '' : dp > 0 ? 'bad' : 'good') + '">' + (zp ? 'Same as no tariff' + byY : (dp > 0 ? '+' : '−') + money2(Math.abs(dp)) + byY + ' vs no tariff') + '</span>'; }
    var tabs = '<div class="tabs" role="tablist">' + (c.agg ? TABS_AGG : TABS).map(function (t) { return '<button type="button" class="tab' + (t[0] === tab ? ' on' : '') + '" data-act="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var leg = T.leg.slice();
    if (same) leg = tab === 'jobs' ? [['dash', 'Your plan = no tariff']] : tab === 'price' ? [['solid', 'Your plan = no tariff', '#8E2A22']] : [['solid', 'Domestic maker', '#2F5D46'], ['solid', 'Import = no tariff', '#8E2A22']];
    if (cx.showToll && T.refToll) leg.push(['dot', 'President: 60% from year 1']);
    var legend = '<div class="legend">' + leg.map(function (e) { return '<span class="lg"><i class="sw ' + e[0] + '"' + (e[2] ? ' style="color:' + e[2] + '"' : '') + '></i>' + e[1] + '</span>'; }).join('') + '</div>';
    return '<div class="chartbox" data-ctx="' + name + '">' + tabs + '<div class="charthead"><span class="ct">' + T.title + '</span>' + hdr + '</div>' +
      '<svg class="jobsvg" viewBox="0 0 360 208" role="img" aria-label="' + esc(T.title + ', year by year') + '">' + g + '</svg>' + legend +
      '<div class="cdesc">' + T.desc + '</div>' +
      '<div class="capline">' + (none && upTo > 0 ? 'No ' + FACT[id] + ' opened. ' : '') + (n ? 'Numbered dots mark events. ' : '') + 'Tap or hover a year.</div></div>';
  }
  function treasuryNow(res, upToYear) {
    var sum = 0, per = 0;
    for (var i = 0; i < upToYear; i++) { var y = res.years10[i]; if (y.t > 0) sum += y.treasuryPerFam * D.HOUSEHOLDS / 1e9; if (i === upToYear - 1) per = y.treasuryPerFam; }
    var bt = sum < 0.05 ? 'under $0.1 billion' : '$' + (sum >= 10 ? Math.round(sum) : Math.round(sum * 10) / 10) + ' billion';
    var pt = per <= 0 ? 'nothing this year' : per < 1 ? 'under $1 per family' : '$' + Math.round(per).toLocaleString('en-US') + ' per family';
    return pt + ' · ' + bt + ' so far';
  }
  function treasuryBoxHTML(id, you, opts) {
    var s = you.sum, use = (opts && opts.use) || 'keep', txt = D.treasuryText(id, you);
    var per = s.treasuryPerFamAvg, perTxt = per < 1 ? 'less than $1' : 'about $' + Math.round(per).toLocaleString('en-US');
    if (you.rate > 0 && use !== 'keep') {
      var back = Math.round(s.rebateAvg || 0);
      txt = 'The treasury collected ' + perTxt + ' per family a year. ' + ({
        rebate: 'You sent it back as a rebate' + (back >= 1 ? ': about $' + back.toLocaleString('en-US') + ' a year to each family.' : '.') + ' The rebate softens the price rise, but the higher prices are still there.',
        taxcut: 'You used it to cut income tax, a small boost to work and saving. The higher prices are still there.',
        buyers: 'You gave it back as money off for every buyer' + (back >= 1 ? ': about $' + back.toLocaleString('en-US') + ' a year per family' : '') + ', whoever made the product. Because it does not favor domestic makers, trade rules allow it.'
      }[use] || '');
    }
    var mg = D.makerGainText(id, you);
    var h = '<div class="box treasbox"><h3>Where the tariff money went</h3><p>' + txt + '</p>' + (mg ? '<p>' + mg + '</p>' : '');
    if (you.rate > 0) {
      var fam = Math.max(0, s.famAvg), tr = Math.max(0, s.treasuryPerFamAvg), mx = Math.max(fam, tr, 1);
      var row = function (lab, v, cls) { return '<div class="tbar"><span class="tl">' + lab + '</span><span class="tt"><span class="tf ' + cls + '" style="width:' + Math.max(1.5, v / mx * 100).toFixed(1) + '%"></span></span><b>' + (v < 1 ? '<$1' : '$' + Math.round(v).toLocaleString('en-US')) + '</b></div>'; };
      h += '<div class="tbars"><div class="tcap">Per family, per year</div>' + row('Extra cost per family', fam, 'fam') + row('Treasury collected', tr, 'trs') + ((s.rebateAvg || 0) >= 1 ? row('Families got back', Math.max(0, s.rebateAvg), 'trs') : '') + '</div>';
    }
    return h + '</div>';
  }

  // ---- screens ----
  function intro() {
    st.i = 0; st.results = []; st.asked = {}; st.back = 'intro';
    show('<section class="card"><div class="title"><h1>Customs House</h1><div class="sub">A lesson in tariffs</div></div>' +
      '<div class="hero"><img src="' + IMG + 'president-pitch.jpg" alt="President Duke Tollbridge"><div class="cap">President Tollbridge wants a 60% tariff on everything. For eight years.</div></div>' +
      '<p class="lede">Six real kinds of cases, then a bonus. You decide each one. The model then shows what economists would expect to happen. The numbers are rounded examples, not forecasts.</p>' +
      '<ol class="steps"><li>Read the petition. Six industries ask for protection, then a bonus case asks for a tariff on everything.</li><li>Set a tariff rate and how many years. Stamp it.</li><li>Watch prices, factories, families and exports change.</li><li>See how you did against the President.</li></ol>' +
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
        'The case is a hopeful middle one: the research file puts Volta\'s cost about 20% above imports and its learning at about 4% a year (estimates); the game uses 12% above and 6% a year.',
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
        'The CHIPS Act put about $52.7 billion toward US chip making (CFR, 2022). Chip job numbers were not found, so the case uses an illustration.'],
    G: ['The US imported about $3.3 trillion of goods in 2024 and had a GDP of about $29.3 trillion; consumer spending was about $19.9 trillion (BEA).',
        'Yale Budget Lab, 2025: all 2025 US tariffs together raised consumer prices about 1.7% at first (1.4% once buyers switch), a loss of about $1,900 per household, with an average effective rate near 17 to 18%, and a long-run hit to output of about 0.3 to 0.4%.',
        'CBO, 2025: tariffs at a 16.5% effective rate cut deficits by about $2.5 trillion over 10 years (about $250 billion a year). In June 2025 it put real GDP 0.6% lower by 2035. Tax Foundation: about 0.4% lower long-run GDP.',
        'Goods exports support 5.7 to 5.9 million US jobs (International Trade Administration). Manufacturing employs about 12.8 million (BLS, 2024).',
        'Studies of the 2018 tariffs found the cost fell almost entirely on US buyers (Amiti, Redding and Weinstein, 2019; Fajgelbaum and coauthors, 2020).',
        'The import response (about 3), the half-cost of domestic substitutes, the share of exports lost to retaliation and jobs per dollar are illustrative choices, not sourced.']
  };
  var HIST = [
    'Smoot-Hawley, 1930: US duties on dutiable imports rose from about 40% (1929) to about 59% (1932), partly from the 1930 law and partly from falling prices (Irwin, NBER). Partners hit back, and US trade fell sharply with the Depression; economists disagree on how much the tariff itself caused.',
    'US-China, April 2025: the US tariff on China reached 145% and China\'s on the US 125%. After a truce on 12 May cut them, US sea imports from China were still down about 29% on the year in May (Descartes, via Reuters).',
    'Harley-Davidson, 1983: a tariff on heavy motorcycles was signed on 1 April 1983 at 45% on top of the existing duty, then stepped down to about 35%, 20%, 15% and 10% over five years. Harley asked in 1987 for it to end a year early (Reagan memos, 1983 and 1987, reaganlibrary.gov).',
    'US-Japan car quotas, 1981: Japan limited its car exports to the US from May 1981. Feenstra (NBER, 1984) finds most of the import price rise followed from the limit. Berry, Levinsohn and Pakes (American Economic Review, 1999) estimate a net US welfare loss near $3 billion and about $10 billion of extra profit to Detroit. Japanese makers moved to pricier cars and opened US plants.',
    'Hindustan Ambassador: built on the Morris Oxford Series III, produced from 1957 to 2014 with mostly grille and trim changes, and for decades it held about 70% of a market with few rivals (Wikipedia; Autocar India). Whether trade protection caused that is the usual account, but the sources do not prove it.',
    'Tariffs paid for the US government: tariffs were nearly all of federal revenue from 1789 to 1862 and about half from 1863 to 1914, until the 1913 income tax overtook them (Congressional Research Service, RL33665 and IN12482).',
    'Today: US customs duties were $194.9 billion in fiscal 2025, up $117.8 billion from 2024 and about 3.7% of federal revenue (US Treasury, Combined Statement, FY2025).',
    'Origin-neutral help: a buyer rebate that does not look at where the product was made is the kind WTO rules allow. China challenged US tax credits that depend on US-made content (WTO dispute DS623, 2024). Norway\'s electric car tax breaks apply whoever builds the car.'
  ];
  function sources() {
    var back = st.back;
    var rows = D.ORDER.map(function (id) { var c = D.CASES[id];
      return '<li class="src"><b>' + c.title + '</b><ul>' + SRC[id].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></li>'; }).join('');
    show('<section class="card"><h2>Where these numbers come from</h2>' +
      '<p class="lede">' + SRC_NOTE + ' Each fact names its source so you can look it up.</p>' +
      '<ul class="srcs"><li class="src"><b>All cases</b><ul>' +
      '<li>In a March 2018 survey of leading economists (IGM Forum, Chicago Booth), 0 of 40 agreed that the 2018 steel and aluminum tariffs would improve Americans\' welfare.</li>' +
      '<li>Trends: imports of some products keep getting cheaper, so with no tariff domestic jobs fall year by year. Chips: the US share of world chip making fell from about 37% in 1990 to about 12% in 2020 (SIA and BCG, 2020). Steel: global overcapacity keeps import prices falling (OECD Steel Committee). Electric cars: Eastmark makers keep cutting prices (illustrative).</li>' +
      '<li>Announcing a tariff ahead of time is real policy: India phased in duties on phones from 2016 (Phased Manufacturing Programme), and the 2024 US tariff steps on chips and batteries were announced years before they rose.</li>' +
      '<li>After China retaliated in 2018, US soybean sales to China fell from $12.2 billion (2017) to $3.1 billion (2018) (USITC). The government then announced about $28 billion in farm aid for 2018-19 (Congressional Research Service).</li></ul></li>' +
      '<li class="src"><b>History used in the notes</b><ul>' + HIST.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></li>' +
      rows + '</ul>' +
      '<button class="btn alt" data-act="' + (back === 'final' ? 'tofinal' : 'tointro') + '">Back</button></section>');
  }

  function petition() {
    st.segKey = null;
    var id = D.ORDER[st.i], c = D.CASES[id];
    var pips = D.ORDER.map(function (k, n) { return '<span class="pip ' + (n < st.i ? 'done' : n === st.i ? 'now' : '') + '"></span>'; }).join('');
    var scopeBox = id === 'E' ? '<div class="scope" id="scopebox"><div class="yrlabel">What does the tariff cover?</div><div class="two"><button class="btn" data-act="scope" data-s="narrow">Armor plate only</button><button class="btn" data-act="scope" data-s="broad">All steel</button></div></div>' : '';
    show('<div class="pips">' + pips + '<span style="margin-left:6px">Petition ' + (st.i + 1) + ' of ' + D.ORDER.length + (c.bonus ? ' \u00b7 Bonus' : '') + '</span></div>' +
      '<section class="card"><div class="pethead">' + picture(c) + '<div><span class="stampbox">' + (c.bonus ? 'Bonus petition' : 'Petition') + '</span><h2>' + c.title + '</h2><div class="small">' + c.asker + '</div></div></div>' +
      '<p class="small" style="margin-bottom:6px">' + c.askerLine + '</p>' + cluesFor(id) + details('Why?', WHY[id]) + '</section>' +
      '<div class="toll"><img src="' + IMG + 'president-pitch.jpg" alt="Tollbridge"><div class="bubble"><small>President Tollbridge</small>' + TOLL[id] + '</div></div>' +
      '<div class="toll prof" id="profbox"></div>' +
      '<section class="card decide"><h2>Your decision</h2>' + scopeBox +
      '<div class="ratebig" id="ratebig"></div>' +
      '<div class="sliderrow"><button class="btn alt" data-act="dec" aria-label="Lower the rate">−</button><input id="rate" type="range" min="0" max="200" step="5" value="' + st.rate + '" aria-label="Tariff rate"><button class="btn alt" data-act="inc" aria-label="Raise the rate">+</button></div>' +
      '<div class="scale"><span>0%</span><span>50%</span><span>100%</span><span>150%</span><span>200%</span></div>' +
      '<div id="yearsbox"><div class="yrlabel">For how many years?</div><div class="years" id="years">' + D.YEARS.map(function (y) { return '<button class="btn" data-act="yr" data-y="' + y + '">' + y + '</button>'; }).join('') + '</div></div>' +
      '<div id="leadbox"><div class="yrlabel">When does it start?</div><div class="years leads" id="leads">' + LEADS.map(function (l) { return '<button class="btn" data-act="lead" data-l="' + l + '">' + (l === 0 ? 'Now' : 'In ' + l + (l === 1 ? ' year' : ' years')) + '</button>'; }).join('') + '</div></div>' +
      '<div id="taperbox"><button class="toggle" type="button" id="taperbtn" data-act="taper" role="switch" aria-checked="false"><span>Phase it down</span><b id="tapervalue">Off</b></button>' +
      '<div class="optnote">The tariff falls a step every year, like Harley-Davidson\'s in 1983.</div></div>' +
      '<div id="usebox"><div class="yrlabel">Tariff money goes to:</div><div class="years uses" id="uses">' + USE_LIST.map(function (u) { return '<button class="btn" data-act="use" data-u="' + u.key + '">' + u.label + '</button>'; }).join('') + '</div><div class="optnote" id="usenote"></div></div>' +
      '<div class="preview" id="preview"></div><div class="plantext" id="plantext"></div>' +
      '<button class="btn big" id="stampbtn" data-act="stamp">Stamp it</button></section>');
    profView();
    $('rate').addEventListener('input', function () { st.rate = +this.value; updateDecide(); });
    updateDecide();
  }
  function profView() {
    var id = D.ORDER[st.i], el = $('profbox'); if (!el) return;
    el.innerHTML = '<img src="' + IMG + 'prof-advise.jpg" alt="' + D.ECONOMIST.name + '">' + (st.asked[id] ?
      '<div class="bubble prof"><small>' + D.ECONOMIST.name + '</small>' + D.CASES[id].advice.line + '</div>' :
      '<button class="btn alt" type="button" data-act="ask">Ask the professor</button>');
  }
  function updateDecide() {
    var id = D.ORDER[st.i], c = D.CASES[id], r = st.rate / 100;
    var rb = $('ratebig'); rb.textContent = st.rate === 0 ? 'Deny petition' : st.rate + '%'; rb.className = 'ratebig' + (st.rate === 0 ? ' deny' : '');
    $('rate').value = st.rate;
    $('yearsbox').style.visibility = st.rate === 0 ? 'hidden' : 'visible';
    $('leadbox').style.visibility = st.rate === 0 ? 'hidden' : 'visible';
    var lb = $('leads').children; for (var kk = 0; kk < lb.length; kk++) lb[kk].className = 'btn' + (+lb[kk].getAttribute('data-l') === st.lead ? ' on' : '');
    $('taperbox').style.visibility = st.rate === 0 ? 'hidden' : 'visible';
    $('usebox').style.visibility = st.rate === 0 ? 'hidden' : 'visible';
    var tbn = $('taperbtn'); tbn.className = 'toggle' + (st.taper ? ' on' : ''); tbn.setAttribute('aria-checked', st.taper ? 'true' : 'false'); $('tapervalue').textContent = st.taper ? 'On' : 'Off';
    var ub = $('uses').children; for (var ku = 0; ku < ub.length; ku++) ub[ku].className = 'btn' + (ub[ku].getAttribute('data-u') === st.use ? ' on' : '');
    $('usenote').textContent = USE_NOTE[st.use] || '';
    $('plantext').textContent = 'Your plan: ' + (st.rate === 0 ? 'deny the petition' : planText(st.rate, st.years, id, st.scope, st.lead, optsOf()));
    var btns = $('years').children; for (var k = 0; k < btns.length; k++) btns[k].className = 'btn' + (+btns[k].getAttribute('data-y') === st.years ? ' on' : '');
    var sb = $('scopebox');
    if (sb) { sb.style.visibility = st.rate === 0 ? 'hidden' : 'visible'; var sbs = sb.getElementsByTagName('button'); for (k = 0; k < sbs.length; k++) sbs[k].className = 'btn' + (sbs[k].getAttribute('data-s') === st.scope ? ' on' : ''); }
    $('stampbtn').textContent = st.rate === 0 ? 'Deny it' : 'Stamp it';
    var b = D.chain(id, r), s = D.split(id, r);
    var why;
    if (st.rate === 0) why = 'No tariff, no change. Good or bad? You will see.';
    else why = id === 'E' ? (st.scope === 'broad' ? 'A tariff on all steel also raises costs for car plants and builders.' : 'Only armor plate is covered. Other steel users pay nothing extra.') :
        'The tariff adds ' + money2(b.tariff) + ' at the dock, but ' + money2(s.extra) + ' by the time it reaches the buyer.';
    var html = priceBarsHTML(id, r) + '<div class="why">' + why + '</div>';
    $('preview').innerHTML = html;
    if (st.segKey) { var sg = $('preview').querySelector('[data-key="' + st.segKey + '"]'); if (sg) $('segcap').textContent = sg.getAttribute('data-cap'); }
  }

  function stampOverlay(then) {
    var deny = st.rate === 0;
    var o = document.createElement('div'); o.className = 'stampover';
    o.innerHTML = '<div class="st ' + (deny ? 'deny' : '') + '">' + (deny ? 'PETITION<br>DENIED' : 'APPROVED') + (deny ? '' : '<small>' + st.rate + '% · ' + st.years + ' YEARS' + (st.lead ? ' · IN ' + st.lead + ' YR' : '') + '</small>') + '</div>';
    document.body.appendChild(o); document.body.classList.add('thump');
    setTimeout(function () { document.body.classList.remove('thump'); }, 700);
    setTimeout(function () { o.remove(); then(); }, deny ? 800 : 1050);
  }

  // ---- the run: a flow diagram, year by year ----
  var HRANK = { lift: 9, collapse: 8, retal: 8, lazy: 7, history: 7, grow: 6, learn: 5, down: 4, shock: 4, stock: 3, build: 3, trend: 2, plain: 1 };
  function headlineOf(y) {
    var best = null, br = -1;
    (y.notes || []).forEach(function (z) { var r = HRANK[z.tag] || 1; if (r > br) { br = r; best = z; } });
    return best ? best.text : '';
  }
  function exporterIcon(kind) {
    if (kind === 'plane') {
      return '<path class="xb1" d="M196 330 L228 322 L238 326 L228 330 L196 336Z" fill="#F3E9D2" stroke="#1D1A16" stroke-width="2" stroke-linejoin="round"/><path class="xb2" d="M214 328 L206 312 L214 312 L226 324Z" fill="#8E2A22" stroke="#1D1A16" stroke-width="1.5"/>';
    }
    return '<rect class="xb1" x="196" y="314" width="34" height="24" fill="#8E2A22" stroke="#1D1A16" stroke-width="2"/><path class="xb2" d="M192 316 L213 300 L234 316Z" fill="#6d1f19" stroke="#1D1A16" stroke-width="2"/><rect x="207" y="324" width="12" height="14" fill="#F3E9D2" stroke="#1D1A16" stroke-width="1.5"/>';
  }
  function flowSVG(id) {
    var c = D.CASES[id], i, waves = '', figs = '', stripes = '', wins = '';
    for (var wx = 0; wx < 62; wx += 22) for (var wy = 40; wy < 108; wy += 22) waves += '<path d="M' + wx + ' ' + wy + ' q5 -4 11 0 t11 0" stroke="#7fa1b0" stroke-width="1.5" fill="none"/>';
    for (i = 0; i < 10; i++) figs += '<g class="fig" id="fg' + i + '" opacity="0"><circle cx="' + (13 + i * 15) + '" cy="268" r="4.6" fill="#D9A436" stroke="#1D1A16" stroke-width="1.3"/><rect x="' + (9.5 + i * 15) + '" y="273" width="7" height="13" fill="#1D1A16"/></g>';
    for (i = 0; i < 6; i++) stripes += '<rect x="' + (272 + i * 14) + '" y="30" width="14" height="18" fill="' + (i % 2 ? '#F3E9D2' : '#8E2A22') + '" stroke="#1D1A16" stroke-width="1.2"/>';
    for (i = 0; i < 3; i++) wins += '<rect x="' + (14 + i * 22) + '" y="184" width="14" height="14" fill="#D9A436" stroke="#1D1A16" stroke-width="1.2"/>';
    var jar = 'M91 108 H123 V114 Q131 120 131 132 V152 Q131 160 123 160 H91 Q83 160 83 152 V132 Q83 120 91 114 Z';
    return '<svg id="flow" viewBox="0 0 360 344" role="img" aria-label="Flow diagram: Eastmark imports and domestic makers feed the store; the treasury jar, factory workers, competition and exports are shown year by year">' +
      '<defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".8" fill="#1D1A16" opacity=".09"/></pattern><clipPath id="jarclip"><path d="' + jar + '"/></clipPath></defs>' +
      '<rect width="360" height="344" fill="#F8F0DC"/><rect width="360" height="344" fill="url(#dots)"/>' +
      // row A: Eastmark, ship, dock pipe, gate
      '<rect x="0" y="30" width="62" height="80" fill="#3B5A6B"/>' + waves +
      '<text class="fl" x="4" y="18">EASTMARK</text>' +
      '<g id="shipg"><path d="M4 76 L58 76 L50 94 L12 94Z" fill="#3B4652" stroke="#1D1A16" stroke-width="2"/>' +
      '<rect id="ic0" x="8" y="52" width="14" height="24" fill="#8E2A22" stroke="#1D1A16" stroke-width="1.5"/><rect id="ic1" x="24" y="52" width="14" height="24" fill="#D9A436" stroke="#1D1A16" stroke-width="1.5"/><rect id="ic2" x="40" y="52" width="14" height="24" fill="#2F5D46" stroke="#1D1A16" stroke-width="1.5"/></g>' +
      '<line x1="62" y1="70" x2="272" y2="70" stroke="#1D1A16" stroke-width="1.4" stroke-dasharray="3 5" opacity=".4"/>' +
      '<line class="pipeo" id="pIo" x1="62" y1="70" x2="272" y2="70" stroke="#1D1A16" stroke-width="0"/><line class="pipei" id="pIi" x1="62" y1="70" x2="272" y2="70" stroke="#3B4652" stroke-width="0"/><line class="pipef" id="pIf" x1="62" y1="70" x2="272" y2="70" stroke="#F3E9D2" stroke-width="0" stroke-dasharray="7 11"/>' +
      '<text class="fl" id="capI" x="154" y="46">IMPORTS</text>' +
      '<rect x="74" y="42" width="6" height="56" fill="#1D1A16"/><rect x="134" y="42" width="6" height="56" fill="#1D1A16"/>' +
      '<g id="sign"><rect id="signbg" x="64" y="4" width="86" height="38" rx="4" fill="#8E2A22" stroke="#1D1A16" stroke-width="2"/><text x="107" y="18" text-anchor="middle" font-size="11" fill="#F3E9D2">TARIFF</text><text id="signtx" x="107" y="37" text-anchor="middle" font-size="19" fill="#F3E9D2">0%</text></g>' +
      '<g id="tagI"><rect x="190" y="55" width="70" height="30" rx="4" fill="#D9A436" stroke="#1D1A16" stroke-width="2"/><text x="225" y="67" text-anchor="middle" font-size="11" fill="#1D1A16">IMPORT</text><text id="tagItx" x="225" y="81" text-anchor="middle" font-size="15" fill="#1D1A16">$0</text></g>' +
      // treasury jar
      '<ellipse id="jarglow" class="glow" cx="107" cy="134" rx="40" ry="38" fill="#D9A436" opacity="0"/>' +
      '<g id="drip" opacity="0"><circle class="drip d1" cx="107" cy="98" r="4" fill="#D9A436" stroke="#1D1A16" stroke-width="1.2"/><circle class="drip d2" cx="107" cy="98" r="4" fill="#D9A436" stroke="#1D1A16" stroke-width="1.2"/></g>' +
      '<rect x="83" y="108" width="48" height="52" fill="#F3E9D2" clip-path="url(#jarclip)"/><g clip-path="url(#jarclip)"><rect id="jarfill" x="83" y="108" width="48" height="52" fill="#D9A436" style="transform-origin:107px 160px;transform:scaleY(0)"/></g>' +
      '<path d="' + jar + '" fill="none" stroke="#1D1A16" stroke-width="2.5"/><rect x="89" y="103" width="36" height="6" rx="2" fill="#8a6a3c" stroke="#1D1A16" stroke-width="1.5"/>' +
      '<text class="fl" x="140" y="122" fill="#3B4652">TREASURY</text><text id="jartx" x="140" y="140" font-size="13" fill="#1D1A16">nothing yet</text>' +
      '<g id="big" opacity="0"><text class="fl" x="140" y="156" fill="#8E2A22">Big enough</text><text class="fl" x="140" y="168" fill="#8E2A22">to matter</text></g>' +
      // row B: factory, domestic pipe
      '<text class="fl" id="capD" x="92" y="188">DOMESTIC</text>' +
      '<line x1="86" y1="212" x2="272" y2="212" stroke="#1D1A16" stroke-width="1.4" stroke-dasharray="3 5" opacity=".4"/>' +
      '<line class="pipeo" id="pDo" x1="82" y1="212" x2="272" y2="212" stroke="#1D1A16" stroke-width="0"/><line class="pipei" id="pDi" x1="82" y1="212" x2="272" y2="212" stroke="#2F5D46" stroke-width="0"/><line class="pipef" id="pDf" x1="82" y1="212" x2="272" y2="212" stroke="#F3E9D2" stroke-width="0" stroke-dasharray="7 11"/>' +
      '<rect x="62" y="128" width="11" height="40" fill="#5b4a3a" stroke="#1D1A16" stroke-width="1.5"/>' +
      '<g id="smoke" opacity=".2"><circle class="puff p1" cx="67" cy="124" r="6" fill="#8a8579"/><circle class="puff p2" cx="67" cy="124" r="6" fill="#8a8579"/><circle class="puff p3" cx="67" cy="124" r="6" fill="#8a8579"/></g>' +
      '<rect x="8" y="170" width="74" height="66" fill="#8E2A22" stroke="#1D1A16" stroke-width="2"/><path d="M8 170 L8 154 L26 170 L26 154 L44 170 L44 154 L62 170 L62 154 L82 170Z" fill="#6d1f19" stroke="#1D1A16" stroke-width="1.6"/>' + wins + '<rect x="60" y="212" width="16" height="24" fill="#1D1A16"/>' +
      '<text id="zz" class="zz" x="14" y="148" font-size="20" fill="#3B4652" opacity="0">Zz</text>' +
      '<g id="tagD"><rect x="190" y="197" width="70" height="30" rx="4" fill="#D9A436" stroke="#1D1A16" stroke-width="2"/><text x="225" y="209" text-anchor="middle" font-size="11" fill="#1D1A16">DOMESTIC</text><text id="tagDtx" x="225" y="223" text-anchor="middle" font-size="15" fill="#1D1A16">$0</text></g>' +
      // store
      '<rect x="272" y="30" width="84" height="220" fill="#F3E9D2" stroke="#1D1A16" stroke-width="2"/>' + stripes +
      '<text class="fl" x="314" y="68" text-anchor="middle">' + (c.agg ? 'PRICES' : 'BUYERS PAY') + '</text><text id="avgtx" x="314" y="96" text-anchor="middle" font-size="22" fill="#1D1A16">$0</text><text class="fl" x="314" y="112" text-anchor="middle" fill="#4a4338">' + (c.agg ? 'all goods' : 'on average') + '</text>' +
      '<text class="fl" x="314" y="146" text-anchor="middle" fill="#3B4652">NO TARIFF</text><text id="avgno" x="314" y="164" text-anchor="middle" font-size="15" fill="#3B4652">$0</text>' +
      '<rect id="deltabg" x="286" y="176" width="56" height="24" rx="4" fill="#E6D6B0" stroke="#1D1A16" stroke-width="1.6"/><text id="deltatx" x="314" y="193" text-anchor="middle" font-size="14" fill="#1D1A16">+$0</text>' +
      (c.agg ? '<text class="fl" x="314" y="211" text-anchor="middle" fill="#4a4338">per family/yr</text>' : '') +
      '<rect x="302" y="214" width="24" height="36" fill="#3B4652" stroke="#1D1A16" stroke-width="1.6"/>' +
      // workers
      '<text class="fl" x="6" y="256">' + esc(c.maker.toUpperCase()) + '</text>' + figs +
      '<text id="jobtx" x="168" y="273" font-size="13" fill="#1D1A16">0 jobs</text><text id="figtx" class="fl" x="168" y="288" fill="#4a4338">1 figure = 100 jobs</text>' +
      // competition + exports
      '<line x1="0" y1="298" x2="360" y2="298" stroke="#1D1A16" stroke-width="1.5" stroke-dasharray="4 4" opacity=".5"/>' +
      '<text class="fl" x="8" y="314">COMPETITION</text><text id="comptx" class="fl" x="168" y="314" text-anchor="end">sharp</text>' +
      '<rect x="8" y="320" width="160" height="14" fill="#F3E9D2" stroke="#1D1A16" stroke-width="2"/><rect id="compfill" x="8" y="320" width="160" height="14" fill="#2F5D46" style="transform-origin:8px 327px;transform:scaleX(.5)"/>' +
      '<g id="xi">' + exporterIcon(c.retal.exporter) + '<path class="xx" d="M194 304 L236 340 M236 304 L194 340" stroke="#8E2A22" stroke-width="4" opacity="0"/></g>' +
      '<text class="fl" x="246" y="316">' + esc(c.retal.tile.toUpperCase()) + '</text><text id="xtx" x="246" y="334" font-size="13" fill="#2F5D46">OK</text>' +
      '<g id="lifted" opacity="0"><rect x="60" y="130" width="240" height="52" fill="#F3E9D2" stroke="#2F5D46" stroke-width="5"/><text x="180" y="165" text-anchor="middle" font-size="24" fill="#2F5D46" style="font-family:Rye,Georgia,serif;font-weight:400">TARIFF LIFTED</text></g>' +
      '</svg>';
  }

  function startRun() {
    var id = D.ORDER[st.i], c = D.CASES[id], deny = st.rate === 0, opts = optsOf();
    var scope = c.scopes ? st.scope : null;
    var lead = deny ? 0 : st.lead, res = D.run(id, st.rate / 100, deny ? 2 : st.years, scope, lead, opts);
    var mj = res.base.jobs; res.yearsAll.forEach(function (y) { mj = Math.max(mj, y.jobsMaking); });
    var mt = 1; res.yearsAll.forEach(function (y) { mt = Math.max(mt, y.treasuryPerFam); });
    st.cur = { id: id, res: res, lifted: false, rate: st.rate, years: deny ? 2 : st.years, scope: scope, lead: lead, opts: opts, per: Math.max(10, niceStep(mj / 10)), maxT: mt };
    st.tab = c.learn || id === 'D' ? 'cost' : 'jobs'; st.cx.run = mkCx(id, res, scope, null, false);
    var netLbl = opts.use !== 'keep' && !deny ? 'Extra cost per family, net' : 'Extra cost per family';
    show('<section class="card run"><div class="runhead"><div class="yr" id="yr">BEFORE</div><div class="tagbadge" id="tagb">' + (deny ? 'Denied' : 'Tariff ' + st.rate + '%') + '</div></div>' +
      '<div class="headline" id="headline"></div><div class="yrnote" id="yrnote">&nbsp;</div>' + flowSVG(id) +
      '<div class="tiles two"><div class="tile"><div class="k">Net jobs, all industries</div><div class="n" id="t3">-</div></div><div class="tile"><div class="k">' + netLbl + '</div><div class="n" id="t4">-</div></div></div>' +
      '<div id="jobsbox" class="runchart"></div>' +
      '<div class="ticker" id="ticker"></div>' +
      '<div class="skiprow"><button class="btn alt" id="skip" data-act="skip">Skip »</button><button class="btn green" id="done" data-act="result" style="flex:1" hidden>See the result</button></div></section>');
    var a = D.baseline(id), ch0 = D.chain(id, 0);
    var y0 = { year: 0, share: a.share, importShare: 1 - a.share, shelfImport: ch0.shelf, shelfDom: c.domCost * (1 + c.brandMk) * (1 + c.storeMk), p: a.p, pNoTariff: a.p, t: 0, treasuryPerFam: 0, jobsMaking: a.jobs,
      competition: res.yearsAll[0].competition, lazyRisk: 0, farmLoss: 0, netJobs: 0, famExtra: 0, notes: [] };
    flowYear(y0, 'before');
    $('t3').textContent = '0'; $('t4').textContent = '$0';
    $('jobsbox').innerHTML = chartHTML('run');
    var first = deny ? 'You denied the petition. Here is what happens with no tariff.' : lead > 0 ? 'A ' + st.rate + '% tariff is announced. It starts in year ' + (lead + 1) + '.' : 'The ship docks. A ' + st.rate + '% tariff is waiting at the dock' + (opts.taper ? ', and it will fall a step every year.' : '.');
    $('headline').textContent = first;
    pushLine(first);
    var t = 1100, anim = res.anim || 10;
    for (var y = 1; y <= res.yearsAll.length; y++) (function (yy) {
      later(function () { applyYear(res.yearsAll[yy - 1]); }, t);
      t += deny ? (yy === 1 ? 900 : 300) : (yy <= anim ? 1000 : 350);
    })(y);
    later(function () { finishRun(); }, t + 200);
  }
  function setSign(line, lifted) {
    var e = $('signtx'); e.textContent = line; e.setAttribute('font-size', line.length > 5 ? '13' : '19');
    $('signbg').setAttribute('fill', lifted ? '#2F5D46' : line === 'COMING' ? '#3B4652' : '#8E2A22');
  }
  function tagMoney(n) { return n >= 1e6 ? '$' + (Math.round(n / 1e5) / 10) + 'M' : money(n); }
  function setPriceText(el, text, big) { el.textContent = text; el.setAttribute('font-size', text.length > 6 ? '13' : text.length > 5 ? '14' : big || '15'); }
  function pipe(key, share) {
    var w = share > 0.005 ? 3 + 31 * share : 0;
    $('p' + key + 'o').setAttribute('stroke-width', w ? (w + 5).toFixed(1) : 0);
    $('p' + key + 'i').setAttribute('stroke-width', w.toFixed(1));
    $('p' + key + 'f').setAttribute('stroke-width', w ? Math.max(2, w * 0.28).toFixed(1) : 0);
  }
  function flowYear(y, mode) {
    var cc = st.cur, id = cc.id, c = D.CASES[id], k;
    var imp = y.importShare, dom = y.share;
    pipe('I', imp); pipe('D', dom);
    $('capI').textContent = 'IMPORTS · ' + pct(imp);
    $('capD').textContent = dom < 0.005 ? 'DOMESTIC · none made' : 'DOMESTIC · ' + pct(dom);
    var n = imp > 0.02 ? Math.max(1, Math.round(imp * 3)) : 0;
    for (k = 0; k < 3; k++) $('ic' + k).setAttribute('opacity', k < n ? 1 : 0);
    setPriceText($('tagItx'), tagMoney(y.shelfImport));
    setPriceText($('tagDtx'), tagMoney(y.shelfDom));
    $('tagD').setAttribute('opacity', dom < 0.005 ? 0.4 : 1);
    var dp = y.p - y.pNoTariff, zero = Math.abs(dp) < 0.005 || mode === 'before';
    if (c.agg) {
      setPriceText($('avgtx'), zero ? '0%' : '+' + (Math.round(dp * 10) / 10) + '%', 22); setPriceText($('avgno'), '0%', 15);
      var fe = y.famExtra || 0; $('deltatx').textContent = zero || Math.abs(fe) < 1 ? 'same' : (fe > 0 ? '+$' : '\u2212$') + Math.abs(Math.round(fe)).toLocaleString('en-US'); $('deltatx').setAttribute('font-size', $('deltatx').textContent.length > 7 ? '11' : '14');
    } else {
      setPriceText($('avgtx'), tagMoney(y.p), 22); setPriceText($('avgno'), tagMoney(y.pNoTariff), 15);
      $('deltatx').textContent = zero ? 'same' : (dp > 0 ? '+' : '−') + tagMoney(Math.abs(dp));
    }
    $('deltabg').setAttribute('fill', zero ? '#E6D6B0' : dp > 0 ? '#e7b9b1' : '#bcd6c6');
    // treasury jar
    var tp = y.treasuryPerFam, fr = tp > 0 ? Math.max(0.08, Math.min(1, tp / cc.maxT)) : 0;
    $('jarfill').style.transform = 'scaleY(' + fr.toFixed(3) + ')';
    $('jartx').textContent = tp >= 1 ? '$' + Math.round(tp).toLocaleString('en-US') + ' / family' : tp > 0 ? '<$1 / family' : 'nothing yet';
    $('drip').setAttribute('opacity', tp > 0 ? 1 : 0);
    var big = !!y.revenueBig;
    $('big').setAttribute('opacity', big ? 1 : 0); $('jarglow').setAttribute('opacity', big ? 0.55 : 0);
    // factory: workers, smoke, competition
    var jobs = y.jobsMaking, nf = jobs >= cc.per * 0.3 ? Math.max(1, Math.min(10, Math.round(jobs / cc.per))) : 0;
    for (k = 0; k < 10; k++) $('fg' + k).setAttribute('opacity', k < nf ? 1 : 0);
    $('jobtx').textContent = jfmt(jobs) + ' jobs'; $('figtx').textContent = '1 figure = ' + jfmt(cc.per) + ' jobs';
    $('smoke').setAttribute('opacity', (0.12 + 0.88 * Math.min(1, dom / 0.7)).toFixed(2));
    var comp = y.competition === undefined ? 0.5 : y.competition, lazy = (y.lazyRisk || 0) > 0.6;
    $('compfill').style.transform = 'scaleX(' + Math.max(0.03, comp).toFixed(3) + ')';
    $('compfill').setAttribute('fill', lazy || comp < 0.34 ? '#8E2A22' : comp < 0.67 ? '#D9A436' : '#2F5D46');
    var ct = $('comptx'); ct.textContent = lazy ? 'sleepy! Zz' : comp >= 0.67 ? 'sharp' : comp >= 0.34 ? 'easing off' : 'easy life'; ct.setAttribute('fill', lazy ? '#8E2A22' : '#1D1A16');
    $('zz').setAttribute('opacity', lazy ? 1 : 0);
    // retaliation
    var hit = y.retaliating || y.farmLoss > 5, xi = $('xi');
    xi.setAttribute('class', hit ? 'hit' : '');
    var xt = $('xtx'); xt.textContent = hit ? '\u2212' + jfmt(y.farmLoss) + ' jobs' : 'OK'; xt.setAttribute('fill', hit ? '#8E2A22' : '#2F5D46');
  }
  function pushLine(t) {
    var el = $('ticker'); if (!el) return; var d = document.createElement('div'); d.textContent = t; el.appendChild(d);
    while (el.children.length > YEAR_NOTE_LIMIT) el.removeChild(el.firstChild);
  }
  var YEAR_NOTE_LIMIT = 3;
  function finishRun() { var d = $('done'); if (d) d.hidden = false; var s = $('skip'); if (s) s.hidden = true; }
  function applyYear(y) {
    var cc = st.cur;
    var ann = isAnn(cc.res, y), over = cc.rate > 0 && !(y.t > 0) && !ann;
    $('yr').textContent = 'YEAR ' + y.year + (over ? ' · OVER' : '');
    var tb = $('tagb');
    if (ann) { tb.textContent = 'Starts year ' + (cc.lead + 1); tb.className = 'tagbadge off'; setSign('COMING'); }
    else if (cc.rate > 0 && y.t > 0) { var tp = Math.round(y.t * 100); tb.textContent = 'Tariff ' + tp + '%'; tb.className = 'tagbadge'; setSign('+' + tp + '%'); }
    if (over) { tb.textContent = 'Tariff lifted'; tb.className = 'tagbadge off'; setSign('0%', true); if (!cc.lifted) { cc.lifted = true; var L = $('lifted'); L.setAttribute('opacity', 1); L.setAttribute('class', 'show'); later(function () { var l2 = $('lifted'); if (l2) l2.setAttribute('opacity', 0); }, 1100); } }
    if (cc.rate === 0) setSign('0%');
    flowYear(y, 'year');
    var tj = $('t3'); tj.textContent = signed(y.netJobs, Math.abs(y.netJobs) > 1e5 ? 1000 : Math.abs(y.netJobs) > 2000 ? 100 : 10); tj.className = 'n ' + (y.netJobs > 20 ? 'good' : y.netJobs < -20 ? 'bad' : '');
    var fb = y.famNet !== undefined ? y.famNet : y.famExtra;
    var tf = $('t4'); tf.textContent = (fb < 0 ? '−' : '+') + '$' + Math.abs(Math.round(fb)).toLocaleString('en-US'); tf.className = 'n ' + (fb > 20 ? 'bad' : fb < -20 ? 'good' : '');
    st.cx.run.upTo = y.year; $('jobsbox').innerHTML = chartHTML('run');
    var hl = headlineOf(y); $('headline').textContent = hl;
    $('yrnote').innerHTML = y.year > D.HORIZON ? 'Stars count to year 10. These years show what lasts.' : '&nbsp;';
    var note = y.notes.slice(0, 2).map(function (n) { return n.text; }).join(' ');
    pushLine('Year ' + y.year + ': ' + note);
  }
  function skipRun() {
    clearTimers(); var cc = st.cur, res = cc.res, N = res.yearsAll.length;
    applyYear(res.yearsAll[N - 1]);
    $('ticker').innerHTML = ''; for (var k = Math.max(1, N - 2); k <= N; k++) pushLine('Year ' + k + ': ' + res.yearsAll[k - 1].notes.slice(0, 2).map(function (n) { return n.text; }).join(' '));
    var L = $('lifted'); if (L) L.setAttribute('opacity', 0);
    finishRun();
  }

  // ---- result ----
  function result() {
    var cc = st.cur, id = cc.id, c = D.CASES[id];
    var opts = cc.opts, cmp = D.compare(id, st.rate / 100, cc.years, cc.scope, cc.lead, opts), you = cmp.you, toll = cmp.toll;
    st.results[st.i] = { id: id, you: you, toll: toll, rate: st.rate, years: cc.years, scope: cc.scope, lead: cc.lead, opts: opts };
    var d = you.stars.total - toll.stars.total;
    var frac = you.stars.total / you.stars.max, klass = frac >= 0.85 ? 'win' : frac >= 0.6 ? 'tie' : 'lose', word = frac >= 0.85 ? 'Good for Tollandia' : frac >= 0.6 ? 'Mixed for Tollandia' : 'Costly for Tollandia';
    function numFam(r) {
      var v = Math.round(r.sum.famAvg), rb = Math.round(r.sum.rebateAvg || 0);
      if (rb >= 1 && v > 0) return '+$' + v.toLocaleString('en-US') + ' a year, $' + rb.toLocaleString('en-US') + ' back';
      return v === 0 ? 'no change' : v < 0 ? '\u2212$' + (-v).toLocaleString('en-US') + ' a year' : '+$' + v.toLocaleString('en-US') + ' a year';
    }
    function numJobs(r) { var v = r.sum.jobsAvg, x = Math.abs(rnd(v, Math.abs(v) > 1e5 ? 1000 : Math.abs(v) > 2000 ? 100 : 10)); return x === 0 ? 'no change' : (v >= 0 ? '+' : '−') + x.toLocaleString('en-US') + ' avg'; }
    function numEcon(r) { var t = D.gdpText(r), m = /^(.*) \((.*)\)$/.exec(t); return m ? m[1] + '<br>(' + m[2] + ')' : t; }
    function numSec(r) { return pct(r.sum.shareAvg) + ' made here'; }
    var NOTE = { families: id === 'G' ? 'Works like inflation on everything families buy: how much more each family pays a year than with no tariff.' : 'Works like inflation on this product: how much more each family pays a year than with no tariff.', jobs: 'Counts every job: people making the product, plus store, farm and factory jobs gained or lost elsewhere.', economy: 'Change in Tollandia\'s yearly output (GDP), in dollars and as a share of it. Lost purchases, costlier domestic production, lost exports and hurt industries lower it; cheaper domestic makers or a tax cut raise it.', security: 'How much of what Tollandia buys is made in Tollandia.' };
    var rows = [['Extra cost per family', 'families', numFam], ['All jobs', 'jobs', numJobs], ['GDP change', 'economy', numEcon]];
    if (you.stars.security !== null) rows.push(['Security', 'security', numSec]);
    var advRes = D.run(id, c.advice.rate, c.advice.years, c.advice.scope, 0), pleased = you.stars.total >= advRes.stars.total;
    var tr = rows.map(function (r) {
      return '<tr><td><button type="button" class="rowname" data-act="note" data-cap="' + esc(NOTE[r[1]]) + '">' + r[0] + '</button></td><td><span class="stars">' + stars(you.stars[r[1]], 3) + '</span><span class="num">' + r[2](you) + '</span></td><td><span class="stars">' + stars(toll.stars[r[1]], 3) + '</span><span class="num">' + r[2](toll) + '</span></td></tr>';
    }).join('');
    var last = st.i === D.ORDER.length - 1;
    var tollLine = d > 0 ? 'Sad! Very unfair numbers, folks.' : d < 0 ? 'Tremendous. I told you. Nobody does it better.' : 'A tie! I never lose a tie.';
    var gb = D.gdpBreakdown(you);
    var wh = D.whatHappened(id, you), tw = D.whatHappened(id, toll);
    var more = '<p>' + wh.more.join(' ') + '</p>' +
      '<h4>Tollbridge\'s plan' + (id === 'E' ? ' (all steel)' : '') + '</h4><p>' + tw.headline + ' ' + tw.more.slice(1).join(' ') + '</p>' +
      '<h4>GDP change, in plain words</h4><p>On average each year: ' + D.gdpText(you) + '.</p>' + (gb.items.length ? '<ul class="gdpparts">' + gb.items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '') + '<p>' + gb.note + '</p>' +
      '<h4>What most economists would say</h4><p>' + D.economists(id) + '</p>' +
      (id === 'F' ? '<h4>No single right answer</h4><p>Security, cost and jobs pull in different directions. Reasonable people stamp this one differently.</p>' : '') +
      '<p class="small">Numbers are rounded examples. GDP change is the average yearly change in Tollandia\'s output.</p>';
    show('<section class="card"><h2>' + c.title + ': result</h2><div class="banner ' + klass + '">' + word + '</div>' +
      '<div class="cmpbox"><table class="cmp"><thead><tr><th></th><th class="me">Your plan<br>' + planText(st.rate, cc.years, id, cc.scope, cc.lead, opts) + '</th><th class="tb">The President\'s plan<br>60% for 8 years' + (id === 'E' ? ', all steel' : '') + '</th></tr></thead><tbody>' + tr +
      '<tr class="tot"><td>Total</td><td>' + you.stars.total + ' / ' + you.stars.max + '</td><td>' + toll.stars.total + ' / ' + toll.stars.max + '</td></tr></tbody></table><div class="small both">Both columns are Tollandia: the same country under two plans.</div><div class="capline" id="cmpnote">Tap a row name to see what it counts.</div></div>' +
      '<div class="box"><h3>What happened</h3>' + wh.headline + '</div>' +
      (st.cx.result = mkCx(id, you, cc.scope, toll, true), st.cx.result.upTo = D.CHART_YEARS || 15, chartHTML('result')) + treasuryBoxHTML(id, you, opts) +
      details('Why? More detail', more) +
      '<div class="facetoll"><img src="' + IMG + (pleased ? 'prof-pleased.jpg' : 'prof-worried.jpg') + '" alt="' + D.ECONOMIST.name + '"><div class="bubble"><small>' + D.ECONOMIST.name + '</small>' + (pleased ? 'Well judged. Your plan scored ' + you.stars.total + '/' + you.stars.max + ' for Tollandia. Mine scored ' + advRes.stars.total + '/' + advRes.stars.max + '.' : 'My plan would have scored ' + advRes.stars.total + '/' + advRes.stars.max + ' for Tollandia. Yours: ' + you.stars.total + '/' + you.stars.max + '.') + '</div></div>' +
      '<div class="facetoll"><img src="' + IMG + (d > 0 ? 'president-caught.jpg' : d < 0 ? 'president-proud.jpg' : 'president-sulk.jpg') + '" alt=""><div class="bubble">' + tollLine + '</div></div>' +
      '<div class="btnrow"><button class="btn alt" data-act="retry">Try a different stamp</button><button class="btn green" data-act="next">' + (last ? 'Final report' : 'Next petition') + '</button></div></section>');
  }

  function final() {
    st.back = 'final';
    var tk = D.takeaway(st.results);
    var rows = st.results.map(function (r) {
      return '<tr><td>' + D.CASES[r.id].noun + '</td><td>' + planText(r.rate, r.years, r.id, r.scope, r.lead, r.opts) + '<span class="num">' + r.you.stars.total + ' / ' + r.you.stars.max + ' stars</span></td><td>60% for 8 years<span class="num">' + r.toll.stars.total + ' / ' + r.toll.stars.max + ' stars</span></td></tr>';
    }).join('');
    var win = tk.you > tk.toll;
    show('<section class="card"><h2>Your record</h2><div class="bigtotal"><div class="me"><b>' + tk.you + '</b><span>You</span></div><div class="tb"><b>' + tk.toll + '</b><span>Tollbridge</span></div></div>' +
      '<div class="banner ' + (win ? 'win' : tk.you === tk.toll ? 'tie' : 'lose') + '">' + tk.head + '</div>' +
      '<table class="cmp"><thead><tr><th>Case</th><th class="me">Your plan</th><th class="tb">The President\'s plan</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="facetoll"><img src="' + IMG + (win ? 'president-caught.jpg' : 'president-proud.jpg') + '" alt=""><div class="bubble">' + (win ? 'You were lucky. Sixty percent is still a beautiful number.' : 'Told you. Sixty percent. Always sixty.') + '</div></div>' +
      '<div class="box econ"><h3>The takeaway</h3><ul class="takes">' + tk.lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul><p class="take">' + tk.text + '</p></div>' +
      '<div class="btnrow"><button class="btn green" data-act="replay">Play again</button></div>' +
      '<button class="btn link" data-act="sources">Where these numbers come from</button></section>');
  }

  // ---- events ----
  root.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'ask') { st.asked[D.ORDER[st.i]] = true; profView(); }
    else if (a === 'note') setCap(b, b.getAttribute('data-cap'));
    else if (a === 'lead') { st.lead = +b.getAttribute('data-l'); updateDecide(); }
    else if (a === 'taper') { st.taper = !st.taper; updateDecide(); }
    else if (a === 'use') { st.use = b.getAttribute('data-u'); updateDecide(); }
    else if (a === 'tab') { st.tab = b.getAttribute('data-t'); var cb = b.closest('.chartbox'); cb.outerHTML = chartHTML(cb.getAttribute('data-ctx')); }
    else if (a === 'seg') { st.segKey = b.getAttribute('data-key'); setCap(b, b.getAttribute('data-cap')); }
    else if (a === 'jb') setCap(b, b.getAttribute('data-cap'));
    else if (a === 'start') petition();
    else if (a === 'inc') { st.rate = Math.min(200, st.rate + 5); updateDecide(); }
    else if (a === 'dec') { st.rate = Math.max(0, st.rate - 5); updateDecide(); }
    else if (a === 'yr') { st.years = +b.getAttribute('data-y'); updateDecide(); }
    else if (a === 'scope') { st.scope = b.getAttribute('data-s'); updateDecide(); }
    else if (a === 'stamp') stampOverlay(startRun);
    else if (a === 'skip') skipRun();
    else if (a === 'result') result();
    else if (a === 'retry') petition();
    else if (a === 'next') { if (st.i < D.ORDER.length - 1) { st.i++; st.rate = 20; st.years = 4; st.lead = 0; st.scope = 'narrow'; st.taper = false; st.use = 'keep'; petition(); } else final(); }
    else if (a === 'replay') { st.rate = 20; st.years = 4; st.lead = 0; st.scope = 'narrow'; st.taper = false; st.use = 'keep'; intro(); }
    else if (a === 'sources') sources();
    else if (a === 'tointro') intro0();
    else if (a === 'tofinal') final();
  });
  root.addEventListener('mouseover', function (e) {
    var b = e.target.closest ? e.target.closest('[data-cap]') : null; if (b) setCap(b, b.getAttribute('data-cap'));
  });
  function intro0() { var r = st.results; intro(); st.results = r; }

  window.TariffDesk = { st: st, petition: petition, final: final, intro: intro };
  intro();
})();
