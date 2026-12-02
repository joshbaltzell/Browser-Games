// Customs House: screen controller. Wires Flow, Verdict, UI and CONTENT to the page.
// Every game string comes from CONTENT; the small labels below (T) are the few headings CONTENT has no key for.
(function () {
  'use strict';
  var C = CONTENT, P = PARAMS, KEYS = P.PRODUCT_KEYS, el = UI.el;
  var YEARS = 8;

  var T = {
    cents: '{n}¢', perDollar: 'of every $1 the tariff cost you', noTariffs: 'No tariffs this year',
    revenue: 'Tariff money', aid: 'Farm aid', refunds: 'Refunds', rebates: 'Rebate checks', netTreasury: 'Treasury this year',
    telegram: 'Telegram', year: 'Year {n}', lesson: 'What this shows', steel: 'Steel', cars: 'Cars', electronics: 'Electronics', clothing: 'Clothing', farm: 'Farm',
    howGraded: 'How is this graded?', facts: 'By the numbers',
    fCost: 'Tariff cost per household, per year', fShopper: 'The shopper\'s income lost to tariffs',
    fSteel: 'Most steel jobs saved', fPerJob: 'Cost per steel job saved, per year', fCars: 'Worst car jobs lost',
    fFarm: 'Average farm income lost', fTreasury: 'Net to the treasury, all years', glossary: 'Words used', sourceList: 'Sources',
    chapterN: 'Chapter {n}: {t}', promiseLabel: 'The promise', eastShare: 'Eastmark share of imports',
    otherShare: 'Other countries\' share', product: 'Product', imported: 'Imports', homeMade: 'Tollandia factories', grainSold: 'Grain sold to Eastmark', ofNormal: '{n}% of normal',
    farmLost: 'Farm income lost', farmUp: 'Farm income up', aidPaid: 'Farm aid paid', done: 'DONE', planNo: '6', atStart: 'At start', now: 'Now',
    pricesNote: 'Price change compared with before any tariff.'
  };
    var PROGRESS_KEY = 'customs-house-progress', memDone = {};

  var game = Flow.newGame();
  var CH = window.CH = { game: game, cg: null, screen: 'title', show: show, startChapter: startChapter, progress: progress,
    forecast: function () { return Board.forecast(); }, picture: null, tab: null,
    debug: { playTo: playTo, storageBroken: false, modal: function () { return modalOpen; } } };
  var mode = 'plan'; // 'plan' = the 8-year game, 'ch' = a chapter
  var prevScreen = 'title', lastAct = 0, quipN = 0, bubble = '';

  function $(id) { return document.getElementById(id); }
  function guard() { var n = Date.now(); if (n - lastAct < 350) return false; lastAct = n; return true; }
  function setGame(g) { game = g; CH.game = g; }
  function G() { return mode === 'ch' ? CH.cg : game; }
  function nextBtns() { return [$('next-year'), $('ch-next')].filter(Boolean); }

  // ---------- screens ----------
  function show(name) {
    if (CH.screen !== name) prevScreen = CH.screen;
    CH.screen = name;
    Array.prototype.forEach.call(document.querySelectorAll('[data-screen]'), function (s) { s.hidden = s.getAttribute('data-screen') !== name; });
    window.scrollTo(0, 0);
  }

  // ---------- modal ----------
  var modalOpen = false;
  function openModal(children, cls) {
    var d = $('dialog');
    d.className = 'dialog ' + (cls || '');
    d.innerHTML = '';
    children.forEach(function (c) { d.appendChild(c); });
    d.scrollTop = 0;
    $('overlay').hidden = false;
    document.body.classList.add('modal-open');
    modalOpen = true;
    nextBtns().forEach(function (b) { b.disabled = true; });
    var first = d.querySelector('.btn');
    try { (first || d).focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  function closeModal() {
    $('overlay').hidden = true;
    $('dialog').innerHTML = '';
    document.body.classList.remove('modal-open');
    // the second tap of a double tap on a modal button must not land on the board behind it (Lift cannot be undone)
    document.body.classList.add('shield');
    setTimeout(function () { document.body.classList.remove('shield'); }, 350);
    modalOpen = false;
    nextBtns().forEach(function (b) { b.disabled = false; });
  }

  // ---------- progress (storage may be blocked: the game works without it) ----------
  function progress() {
    var d = {}, raw;
    try { raw = window.localStorage.getItem(PROGRESS_KEY); if (raw) { raw = JSON.parse(raw); if (raw && raw.done) d = raw.done; } } catch (e) { CH.debug.storageBroken = true; }
    Object.keys(memDone).forEach(function (k) { d[k] = true; });
    return d;
  }
  function markDone(id) {
    memDone[id] = true;
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ done: progress() })); } catch (e) { CH.debug.storageBroken = true; }
  }

  // ---------- title ----------
  function buildTitle() {
    var s = $('s-title');
    s.innerHTML = '';
    s.appendChild(el('div', { class: 'title-card card' }, [
      UI.img('assets/title-harbour.jpg', 'A harbour with a customs house and stacked crates', 'wide'),
      el('div', { class: 'ribbon' }, [el('h1', { text: C.title })]),
      el('p', { class: 'tagline', text: C.tagline }),
      el('div', { class: 'stack' }, [
        el('button', { class: 'btn big', type: 'button', text: C.ui.start, onclick: function () { if (guard()) playOrList(); } }),
        el('button', { class: 'btn ghost', type: 'button', text: C.ui.sources, onclick: function () { if (guard()) openSources(); } })
      ])
    ]));
  }

  // ---------- number helpers ----------
  function b1(n) { var s = Math.abs(n).toFixed(1); return (n < 0 && +s !== 0 ? '-' : '') + s; }
  function rnd(n) { var r = Math.round(n); return r === 0 ? 0 : r; }
  // Fill a promise or takeaway line from Promises numbers. signed: show job changes with a sign (promise lines) instead of absolute (takeaways).
  function fillNums(tpl, n, signed) {
    var o = {};
    if (n.costPerJob == null) {
      tpl = tpl.replace(/\s*Each steel job cost (?:families )?about \{costPerJob\} a year\./, '').replace(/,? at about \{costPerJob\} a year for each/, '');
    } else o.costPerJob = Board.cpj(n.costPerJob);
    ['foreignCents', 'homePct', 'otherPct', 'farmLossPct'].forEach(function (k) { if (n[k] != null) o[k] = rnd(n[k]); });
    ['aidB', 'grossB', 'netB', 'refundB', 'rebateB'].forEach(function (k) { if (n[k] != null) o[k] = b1(n[k]); });
    function jobsOf(v, sgn) { var k = Math.round(v / 10) * 10 / 1000; return sgn ? UI.jobsSigned(k) : UI.jobs(Math.abs(k)); }
    if (n.steelJobs != null) o.steelJobs = UI.jobs(Math.round(Math.max(0, n.steelJobs) / 10) * 10 / 1000);
    if (n.carJobs != null) o.carJobs = jobsOf(n.carJobs, signed);
    if (n.shopJobs != null) o.shopJobs = jobsOf(n.shopJobs, signed);
    if (n.netJobs != null) o.netJobs = jobsOf(n.netJobs, true);
    if (n.homeJobs != null) o.homeJobs = jobsOf(n.homeJobs, false);
    if (n.elecJobs != null) o.elecJobs = jobsOf(n.elecJobs, false);
    if (n.homePricePct != null) o.homePricePct = UI.pctSigned(n.homePricePct, 1);
    return UI.fill(tpl, o);
  }
  function happened(res) { return fillNums(C.promises[res.id].happened[res.stamp], res.numbers, true); }
  function stampOf(res) { return UI.stamp(res.stamp, C.promises.stamps[res.stamp]); }

  // ---------- chapter list ----------
  function showChapters() {
    if (modalOpen) closeModal();
    CH.cg = null; mode = 'plan';
    setGame(Flow.newGame());
    var s = $('s-chapters'), done = progress();
    s.innerHTML = '';
    s.appendChild(el('div', { class: 'card intro' }, [el('h2', { text: C.chapters.listTitle }), el('p', { text: C.chapters.listIntro })]));
    var list = el('div', { class: 'chlist' });
    Chapters.IDS.concat(['yourPlan']).forEach(function (id, i) {
      var d = C.chapters[id], isPlan = id === 'yourPlan';
      list.appendChild(el('button', { class: 'chcard card', type: 'button', 'data-ch': id, onclick: function () {
        if (!guard() || modalOpen) return;
        if (isPlan) openPlanCard(); else startChapter(id);
      } }, [
        el('span', { class: 'chnum', text: isPlan ? T.planNo : String(i + 1) }),
        el('span', { class: 'chtext' }, [el('strong', { text: d.title }), el('span', { class: 'small', text: d.short })]),
        el('span', { class: 'chslot' }, [done[id] ? UI.mark(T.done, 'green', 'mini donemark') : null])
      ]));
    });
    s.appendChild(list);
    s.appendChild(el('div', { class: 'stack' }, [el('button', { class: 'btn ghost', type: 'button', text: C.ui.sources, onclick: function () { if (guard()) openSources(); } })]));
    show('chapters');
  }

  function cardButtons(startFn) {
    var go = el('button', { class: 'btn big', type: 'button', text: C.clarity.startChapter, onclick: function () { if (go.disabled) return; go.disabled = true; startFn(); } });
    return el('div', { class: 'stack' }, [go, el('button', { class: 'btn ghost', type: 'button', text: C.ui.back, onclick: closeModal })]);
  }
  // Play: straight into chapter 1 when nothing is done yet, otherwise the chapter list.
  function playOrList() {
    if (Object.keys(progress()).length === 0) startChapter('whoPays'); else showChapters();
  }
  function openPlanCard() {
    var d = C.chapters.yourPlan;
    openModal([
      el('h2', { class: 'pc-title', text: d.title }),
      el('h3', { text: d.recapTitle }),
      el('p', { class: 'recap', text: UI.fill(d.recap, summarize(Flow.runExtreme('fortress'))) }),
      el('p', { class: 'coach', text: d.coach }),
      cardButtons(function () { startPlan(); })
    ], 'promisecard');
  }

  // summary numbers for the recap card (the fortress extreme, 4 years)
  function summarize(reps) {
    var n = reps.length, last = reps[n - 1], cost = 0, sp = 0, treas = 0, farm = 0;
    reps.forEach(function (r) {
      cost += r.effect.cost; treas += r.money.netB;
      sp += r.households.shopper.tariffPart / P.HOUSEHOLDS_DEF.shopper.income * 100;
      farm += r.effect.farmLoss / P.GRAIN_EXPORT * 100;
    });
    return { cost: UI.money(cost / n), shopperPct: UI.pct(sp / n, 1), steelJobs: UI.jobsSigned(last.effect.jobs.steel),
      carJobs: UI.jobsSigned(last.effect.jobs.cars), farm: UI.pct(farm / n, 0), treasury: UI.billions(treas) };
  }

  // ---------- starting a chapter or the 8-year plan ----------
  function startChapter(id) {
    if (modalOpen) closeModal();
    CH.cg = Chapters.start(id);
    mode = 'ch'; quipN = 0; CH.lastDial = 0;
    Board.reset(true);
    show('chapter');
    beginChapterYear();
  }
  function startPlan() {
    if (modalOpen) closeModal();
    CH.cg = null; mode = 'plan';
    setGame(Flow.newGame());
    quipN = 0; CH.lastDial = 0;
    Board.reset(true);
    show('board');
    beginYear();
  }
  function beginYear() {
    var ev = Flow.currentEvent(game);
    bubble = C.president.events[ev.id] || '';
    Board.reset(false);
    renderBoard();
    openTelegram(ev);
  }
  function beginChapterYear() {
    var cg = CH.cg, ev = Chapters.currentEvent(cg), p = C.promises[cg.id === 'whoPays' ? 'foreignPays' : cg.def.promise];
    if (ev) bubble = C.president.events[ev.id] || bubble;
    else if (cg.year === 0 || !bubble) bubble = p.promise;
    Board.reset(false);
    renderBoard();
    if (ev) openTelegram(ev);
  }

  // ---------- the board (both modes): drawn by board-ui.js ----------
  function renderBoard() {
    $(mode === 'ch' ? 'board-body' : 'chapter-body').innerHTML = ''; // one board in the page at a time (ids are unique)
    Board.mount($(mode === 'ch' ? 'chapter-body' : 'board-body'));
    Board.render();
  }
  Board.init({
    isCh: function () { return mode === 'ch'; }, g: G, modalOpen: function () { return modalOpen; }, bubble: function () { return bubble; },
    nextYear: function () { nextYear(); }, renderAll: function () { renderBoard(); },
    quip: function (which, v) {
      var up = v > (CH.lastDial || 0); CH.lastDial = v;
      var list = up ? C.president.dialQuips : C.president.removeQuips, b = $('bubble');
      bubble = list[quipN++ % list.length];
      if (b) b.textContent = bubble;
    }
  });

  var HOUSES = ['shopper', 'steelworker', 'carworker', 'farmer'];
  var STAMP_TONE = { Secure: 'green', Comfortable: 'green', Uneasy: 'mustard', Tight: 'mustard', 'At Risk': 'oxblood', Squeezed: 'oxblood', 'Laid Off': 'oxblood', Struggling: 'oxblood' };
  // the two money lines: what tariffs cost them, then what every price change cost them
  function costLines(h) {
    return [el('p', { class: 'small costline', text: UI.fill(C.clarity.tariffCost, { n: UI.money(h ? h.tariffPart : 0) }) }),
      el('p', { class: 'small allprices', text: UI.fill(C.clarity.allPrices, { n: UI.moneySigned(h ? h.cost : 0) }) })];
  }
  // ---------- telegram ----------
  function openTelegram(ev) {
    var g = G(), data = C.events[ev.id][ev.variant];
    var lines = ev.id === 'pitch' ? C.president.pitch : [C.president.events[ev.id]];
    var face = ev.id === 'court' ? 'sulk' : 'pitch';
    var done = false;
    function finish(choice) {
      if (done || !guard()) return;
      done = true;
      if (choice) { if (mode === 'ch') Chapters.choose(g, choice); else Flow.choose(g, choice); Board.touch(); }
      Array.prototype.forEach.call($('dialog').querySelectorAll('button'), function (b) { b.disabled = true; });
      closeModal();
      bubble = C.president.events[ev.id] || '';
      renderBoard();
    }
    var actions = ev.choices.length
      ? ev.choices.map(function (c) { return el('button', { class: 'btn tg-choice', type: 'button', text: data.choices[c], onclick: function () { finish(c); } }); })
      : [el('button', { class: 'btn tg-continue', type: 'button', text: C.ui.continueBtn, onclick: function () { finish(null); } })];
    openModal([
      el('div', { class: 'tg-head' }, [el('span', { text: T.telegram }), el('span', { text: UI.fill(T.year, { n: g.year + 1 }) })]),
      el('h2', { class: 'tg-title', text: data.title }),
      el('p', { class: 'tg-body', text: data.body }),
      el('div', { class: 'tg-pres' }, [
        UI.img(C.president.images[face], C.president.name, 'pres-img'),
        el('div', {}, [el('strong', { text: C.president.name })].concat(lines.map(function (l) { return el('p', { class: 'quote', text: l }); })))
      ]),
      el('div', { class: 'stack tg-actions' }, actions),
      el('p', { class: 'teach', text: data.teach })
    ], 'telegram');
  }

  // ---------- annual report ----------
  function nextYear() {
    var ch = mode === 'ch', g = G();
    if (modalOpen || (ch ? Chapters.isOver(g) : Flow.isOver(g)) || !guard()) return;
    nextBtns().forEach(function (b) { b.disabled = true; });
    var rep = ch ? Chapters.nextYear(g) : Flow.nextYear(g), h = g.sim.history, prev = h.length > 1 ? h[h.length - 2] : null;
    Board.reset(false);
    renderBoard();
    openReport(rep, prev);
  }

  function lessonText(rep, prev) {
    var key = mode === 'ch' ? Chapters.lessonFor(CH.cg, rep, prev) : Flow.lessonFor(rep, prev, game), cpj = rep.pricePerJob.steel;
    var txt = UI.fill(C.lessons[key], {
      foreignCents: rep.actual.revenue > 0 ? Math.round(rep.actual.foreign / rep.actual.revenue * 100) : Math.round((1 - P.PASS_THROUGH) * 100),
      carJobs: UI.jobs(Math.abs(rep.effect.jobs.cars)),
      steelJobs: UI.jobs(Math.max(0, rep.effect.jobs.steel)),
      costPerJob: cpj == null ? '' : Board.cpj(cpj)
    });
    if (cpj == null) txt = txt.replace(/\s*Steel gained[^.]*\./, '');
    return txt;
  }

  function barBlock(rep) {
    var b = rep.bar, sum = b.treasury + b.homeMakers + b.wasted;
    if (!(sum > 0.0001)) return el('p', { class: 'nobar', text: T.noTariffs });
    var parts = [['treasury', '--green'], ['homeMakers', '--mustard'], ['wasted', '--oxblood']];
    var c0 = Math.round(b.treasury / sum * 100), c1 = Math.round(b.homeMakers / sum * 100), cents = [c0, c1, 100 - c0 - c1];
    var bar = el('div', { class: 'bar' }), legend = el('ul', { class: 'legend' });
    parts.forEach(function (p, i) {
      var share = Math.max(0, b[p[0]] / sum);
      bar.appendChild(el('div', { class: 'seg-bar', style: 'flex:' + share.toFixed(4) + ' 1 0; background: var(' + p[1] + ')' }));
      legend.appendChild(el('li', {}, [el('i', { style: 'background: var(' + p[1] + ')' }),
        el('span', { text: C.report.barLabels[p[0]] }), el('b', { text: UI.fill(T.cents, { n: cents[i] }) })]));
    });
    return el('div', {}, [bar, legend, el('p', { class: 'small', text: UI.fill(T.perDollar, {}) }), el('p', { class: 'foreign', text: C.report.foreignNote })]);
  }

  function kv(rows) { return el('dl', { class: 'kv' }, rows.reduce(function (a, r) { return a.concat([el('dt', { text: r[0] }), el('dd', { text: r[1] })]); }, [])); }
  function table(head, rows) {
    return el('table', { class: 'tbl rep' }, [
      el('thead', {}, [el('tr', {}, head.map(function (t, i) { return el('th', { text: t, scope: i ? 'col' : null }); }))]),
      el('tbody', {}, rows.map(function (r) { return el('tr', {}, r.map(function (t, i) { return el(i ? 'td' : 'th', { text: t, scope: i ? null : 'row' }); })); }))
    ]);
  }

  function farmRow(rep) {
    var v = rep.actual.farmLoss / P.GRAIN_EXPORT * 100;
    return Math.round(v) < 0 ? [T.farmUp, UI.pct(-v, 0)] : [T.farmLost, UI.pct(Math.max(0, v), 0)];
  }

  // one report section: returns the heading and body elements
  function section(sec, rep, houses) {
    var body, m = rep.money;
    if (sec === 'bar') body = barBlock(rep);
    else if (sec === 'people') {
      body = el('ul', { class: 'hlist' }, houses.map(function (hk) {
        var h = rep.households[hk], st = h.status;
        return el('li', { class: 'hrow' }, [
          el('span', { class: 'hname', text: C.households[hk].name }), UI.mark(st, STAMP_TONE[st] || 'oxblood', 'mini')
        ].concat(costLines(h)));
      }));
    } else if (sec === 'jobs') {
      body = el('div', {}, [el('p', { class: 'small', text: C.report.vsNote }),
        el('table', { class: 'tbl jobs' }, [el('tbody', {}, ['steel', 'cars', 'electronics', 'clothing', 'farm'].map(function (k) {
          return el('tr', {}, [el('th', { scope: 'row', text: T[k] }), el('td', { text: UI.jobsSigned(rep.effect.jobs[k]) })]);
        }))])]);
    } else if (sec === 'treasury') {
      body = kv([[T.revenue, UI.billions(m.revenueB)], [T.aid, UI.billions(-m.aidB)], [T.refunds, UI.billions(-m.refundB)]].concat(m.rebateB > 0 ? [[T.rebates, UI.billions(-m.rebateB)]] : [], [[T.netTreasury, UI.billions(m.netB)]]));
    } else if (sec === 'trade') {
      var rows = [];
      CH.cg.def.dials.forEach(function (k) {
        var e0 = P.PRODUCTS[k].east, e1 = rep.actual.prod[k].shE;
        rows.push([C.products[k].name + ': ' + T.eastShare, UI.pct(e0 * 100, 0), UI.pct(e1 * 100, 0)]);
        rows.push([C.products[k].name + ': ' + T.otherShare, UI.pct((1 - e0) * 100, 0), UI.pct((1 - e1) * 100, 0)]);
      });
      body = table(['', T.atStart, T.now], rows);
    } else if (sec === 'prices') {
      body = el('div', {}, [el('p', { class: 'small', text: T.pricesNote }),
        table([T.product, T.imported, T.homeMade], ['steel', 'clothing'].map(function (k) {
          var pr = rep.actual.prod[k];
          return [C.products[k].name, UI.pctSigned((pr.PM - 1) * 100, 0), UI.pctSigned((pr.PD - 1) * 100, 0)];
        }))]);
    } else if (sec === 'grain') {
      body = kv([[T.grainSold, UI.fill(T.ofNormal, { n: Math.round((1 - rep.actual.grainLost) * 100) })],
        farmRow(rep), [T.aidPaid, UI.billions(m.aidB)]]);
    } else if (sec === 'economy') {
      var e = rep.economy, B = Board.L, inc = P.AVG_INCOME;
      var part = function (v) { return Board.sg(v / inc * 100, 2); };
      return [el('h3', { text: B.restTitle }), el('div', { class: 'restecon' }, [
        kv([[B.pulled, UI.fill(B.perYear, { n: UI.money(e.pulled) })], [B.returned, UI.fill(B.perYear, { n: UI.money(e.returned) })], [B.shopJobs, UI.jobsSigned(e.shopJobs)],
          [B.pForeign, part(e.parts.foreign)], [B.pLost, part(e.parts.lost)], [B.pDrag, part(e.parts.drag)], [B.pFarm, part(e.parts.farm)]]),
        Board.economyBlock(e, false)
      ])];
    } else return [];
    return [el('h3', { text: C.clarity.sections[sec] }), body];
  }

  function openReport(rep, prev) {
    var ch = mode === 'ch', g = G(), over = ch ? Chapters.isOver(g) : Flow.isOver(g);
    var secs = ch ? g.def.report : ['lesson', 'bar', 'people', 'jobs', 'treasury'], houses = ch ? g.def.households : HOUSES;
    var go = el('button', { class: 'btn big', type: 'button', text: C.ui.continueBtn, onclick: function () {
      if (!guard()) return;
      go.disabled = true; closeModal();
      if (over) { if (ch) openTakeaway(); else openVerdict(); } else if (ch) beginChapterYear(); else beginYear();
    } });
    var parts = [el('div', { class: 'rep-head' }, [el('h2', { text: C.report.title + ', ' + UI.fill(T.year, { n: g.year }) }), UI.mark(UI.fill(T.year, { n: g.year }), 'green', 'seal')])];
    secs.forEach(function (sec) {
      if (sec === 'lesson') parts.push(el('div', { class: 'lesson' }, [el('strong', { text: T.lesson }), el('p', { text: lessonText(rep, prev) })]));
      else parts = parts.concat(section(sec, rep, houses));
    });
    parts = parts.concat(section('economy', rep, houses));
    parts.push(el('div', { class: 'stack' }, [go]));
    openModal(parts, 'report');
  }

  // ---------- chapter takeaway ----------
  function toggleBlock(label, text) {
    var p = el('p', { class: 'howgraded small', hidden: true, text: text });
    var b = el('button', { class: 'linkbtn', type: 'button', 'aria-expanded': 'false', text: label, onclick: function () {
      p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden));
    } });
    return el('div', {}, [b, p]);
  }
  function openTakeaway() {
    var cg = CH.cg, res = Chapters.result(cg), d = C.chapters[cg.id], pr = C.promises[res.promise.id], idx = Chapters.IDS.indexOf(cg.id);
    var s = $('s-takeaway'), n = res.promise.numbers;
    markDone(cg.id);
    s.innerHTML = '';
    if (!res.shown) s.appendChild(el('div', { class: 'card whatif' }, [el('p', { text: C.clarity.whatIfLead })]));
    s.appendChild(el('div', { class: 'card take' }, [
      el('p', { class: 'small chtitle', text: UI.fill(T.chapterN, { n: cg.def.n, t: d.title }) }),
      el('h2', { class: 'bigtake', text: d.takeaway }),
      el('p', { class: 'takedetail', text: fillNums(d.takeawayDetail, n, false) })
    ]));
    s.appendChild(el('div', { class: 'card promise' }, [
      el('h3', { text: T.promiseLabel }), el('p', { class: 'quote', text: pr.promise }),
      el('h3', { text: C.promises.economistsLabel }), el('p', { class: 'small', text: pr.economists }),
      el('h3', { text: C.promises.happenedLabel }), el('p', { class: 'happened', text: happened(res.promise) }),
      el('div', { class: 'stampline' }, [stampOf(res.promise)]),
      toggleBlock(C.promises.howCheckedLabel, pr.howChecked)
    ]));
    var nextLabel = idx < Chapters.IDS.length - 1 ? C.clarity.nextChapter : C.chapters.yourPlan.title;
    s.appendChild(el('div', { class: 'stack' }, [
      el('button', { class: 'btn big', type: 'button', 'data-act': 'next', text: nextLabel, onclick: function () {
        if (!guard()) return;
        if (idx < Chapters.IDS.length - 1) startChapter(Chapters.IDS[idx + 1]); else openPlanCard();
      } }),
      el('button', { class: 'btn ghost', type: 'button', 'data-act': 'all', text: C.clarity.backToChapters, onclick: function () { if (guard()) showChapters(); } })
    ]));
    show('takeaway');
  }

  // ---------- verdict ----------
  var GRADE_TONE = { A: 'green', B: 'green', C: 'mustard', D: 'oxblood', F: 'oxblood' };
  function gradedToggle(key) { return toggleBlock(T.howGraded, C.howGraded[key]); }

  function ledgerCard() {
    return el('div', { class: 'card ledger' }, [
      el('h2', { text: C.promises.title }), el('p', { class: 'small', text: C.promises.intro }),
      el('ul', { class: 'ledger-list' }, Promises.ledger(game).map(function (r) {
        return el('li', { class: 'lrow', 'data-promise': r.id }, [
          el('p', { class: 'quote', text: C.promises[r.id].promise }),
          el('p', { class: 'small', text: happened(r) }),
          el('div', { class: 'stampline' }, [stampOf(r)])
        ]);
      }))
    ]);
  }

  function openVerdict() {
    var v = Verdict.judge(game), m = v.metrics, s = $('s-verdict'), mood = v.presidentMood;
    markDone('yourPlan');
    s.innerHTML = '';
    var cg = v.consensus.grade;
    s.appendChild(el('div', { class: 'card pres-verdict' }, [
      UI.img(C.president.images[mood], C.president.name, 'pres-img big'),
      el('p', { class: 'quote', text: C.president.verdict[mood] })
    ]));
    s.appendChild(el('div', { class: 'card consensus' }, [
      el('h2', { text: C.consensus.title }),
      UI.mark(cg, GRADE_TONE[cg], 'huge'),
      el('p', { class: 'cons-text', text: C.consensus[cg] }),
      el('p', { class: 'cons-reason', text: C.consensus.reasons[v.consensus.reasonKey] }),
      el('p', { class: 'gradenote', text: C.gradeNote }),
      gradedToggle('consensus')
    ]));
    s.appendChild(ledgerCard());
    var panel = el('div', { class: 'panel' });
    ['freeTrader', 'strategist', 'labor', 'hawk', 'realist'].forEach(function (ek) {
      var e = C.economists[ek], r = v.panel[ek], tone = r.score >= 65 ? 'good' : 'bad';
      panel.appendChild(el('article', { class: 'econ card' }, [
        UI.img(e.image, e.name, 'econ-img'),
        el('div', { class: 'econ-info' }, [
          el('h3', { text: e.name }),
          el('p', { class: 'small', text: e.school + ' · ' + e.caresAbout }),
          el('p', { class: 'quote', text: e.lines[r.reasonKey][tone] }),
          gradedToggle(ek)
        ]),
        UI.mark(r.grade, GRADE_TONE[r.grade], 'tilt grade')
      ]));
    });
    s.appendChild(panel);
    var lastPJ = null;
    game.sim.history.forEach(function (r) { if (r.pricePerJob.steel != null) lastPJ = r.pricePerJob.steel; });
    var facts = [
      [T.fCost, UI.money(m.avgTariffCostPerHH)],
      [T.fShopper, UI.pct(m.shopperPct, 1)],
      [T.fSteel, UI.jobs(Math.max(0, m.maxSteelJobsSaved) / 1000)],
      lastPJ == null ? null : [T.fPerJob, Board.cpj(lastPJ)],
      [T.fCars, UI.jobs(Math.max(0, -m.worstCarJobs) / 1000)],
      [T.fFarm, UI.pct(m.farmLossMean / P.GRAIN_EXPORT * 100, 0)],
      [T.fTreasury, UI.billions(m.netTreasuryB)]
    ].filter(Boolean);
    s.appendChild(el('div', { class: 'card facts' }, [el('h2', { text: T.facts }), kv(facts)]));
    s.appendChild(el('div', { class: 'stack' }, [
      el('button', { class: 'btn big', type: 'button', text: C.ui.replay, onclick: function () { if (guard()) showChapters(); } }),
      el('button', { class: 'btn ghost', type: 'button', text: C.ui.sources, onclick: function () { if (guard()) openSources(); } })
    ]));
    show('verdict');
  }

  // ---------- sources ----------
  function openSources() {
    var s = $('s-sources'), back = CH.screen === 'sources' ? prevScreen : CH.screen;
    s.innerHTML = '';
    s.appendChild(el('div', { class: 'card' }, [
      el('h2', { text: C.ui.sources }),
      el('p', { text: C.disclaimer }),
      el('p', { class: 'gradenote', text: C.gradeNote })
    ]));
    var gl = [];
    Object.keys(C.glossary).forEach(function (k) { gl.push(el('dt', { text: k.replace(/([A-Z])/g, ' $1').replace(/^./, function (c) { return c.toUpperCase(); }) })); gl.push(el('dd', { text: C.glossary[k] })); });
    s.appendChild(el('div', { class: 'card glossary' }, [el('h2', { text: T.glossary }), el('dl', {}, gl)]));
    s.appendChild(el('div', { class: 'card' }, [el('h2', { text: T.sourceList }), el('p', { class: 'small promise-note', text: C.promiseSourceNote }), el('ul', { class: 'srclist' }, C.sources.map(function (r) {
      return el('li', {}, [el('a', { href: r.url, target: '_blank', rel: 'noopener', text: r.title }),
        el('span', { class: 'small', text: ' ' + r.who + ', ' + r.year }), el('p', { class: 'small', text: r.usedFor })]);
    }))]));
    s.appendChild(el('div', { class: 'stack' }, [el('button', { class: 'btn big', type: 'button', text: C.ui.back, onclick: function () { if (guard()) show(back); } })]));
    show('sources');
  }

  // ---------- test hook ----------
  function playTo(year, script) {
    script = script || {};
    mode = 'plan'; CH.cg = null;
    setGame(Flow.newGame());
    Board.reset(true);
    while (game.year < year) {
      var ev = Flow.currentEvent(game);
      if (ev.choices.length) Flow.choose(game, (script.choices && script.choices[ev.id]) || ev.choices[0]);
      Object.keys(script.dials || {}).forEach(function (k) { Flow.setDial(game, k, script.dials[k].rate, script.dials[k].target); });
      Flow.nextYear(game);
      Board.reset(false);
    }
    bubble = C.president.events[Flow.currentEvent(game).id] || '';
    show('board');
    renderBoard();
  }

  buildTitle();
  show('title');
})();
