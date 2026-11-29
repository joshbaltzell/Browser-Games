// Customs House: screen controller. Wires Flow, Verdict, UI and CONTENT to the page.
// Every game string comes from CONTENT; the small labels below (T) are the few headings CONTENT has no key for.
(function () {
  'use strict';
  var C = CONTENT, P = PARAMS, KEYS = P.PRODUCT_KEYS, el = UI.el;
  var YEARS = 8;

  var T = {
    yearOf: 'Year {n} of 8', treasury: 'Treasury', setTariffs: 'Set the tariffs', thePeople: 'How they are doing',
    imports: 'Imports {a}% · Eastmark {b}%', price: 'Price', jobs: 'Jobs', costOfLiving: 'Cost of living',
    perYear: '/yr', jobSecurity: 'Job security', sold: 'Grain sold to Eastmark', ofNormal: '{n}% of normal',
    retalStamp: 'Retaliation', tariffPart: 'tariffs: {n}', telegram: 'Telegram', year: 'Year {n}',
    noTariffs: 'No tariffs this year', cents: '{n}¢', perDollar: 'of every $1 the tariff cost you',
    peopleTitle: 'The people', revenue: 'Tariff money', aid: 'Farm aid', refunds: 'Refunds', netTreasury: 'Treasury this year',
    lesson: 'What this shows', steel: 'Steel', cars: 'Cars', electronics: 'Electronics', clothing: 'Clothing', farm: 'Farm',
    howGraded: 'How is this graded?', facts: 'By the numbers',
    fCost: 'Tariff cost per household, per year', fShopper: 'The shopper\'s income lost to tariffs',
    fSteel: 'Most steel jobs saved', fPerJob: 'Cost per steel job saved, per year', fCars: 'Worst car jobs lost',
    fFarm: 'Average farm income lost', fTreasury: 'Net to the treasury, all years', glossary: 'Words used', sourceList: 'Sources',
    rowCost: 'Cost per household', rowShopper: 'Shopper\'s income lost', rowSteel: 'Steel jobs', rowCars: 'Car jobs',
    rowFarm: 'Farm income lost', rowTreasury: 'Treasury', y: 'Y{n}', consensusBy: 'Consensus grade'
  };

  var game = Flow.newGame();
  var CH = window.CH = { game: game, screen: 'title', show: show, debug: { playTo: playTo } };
  var prevScreen = 'title', lastAct = 0, quipN = 0, bubble = '', replayed = false, extremesTimer = null;

  function $(id) { return document.getElementById(id); }
  function guard() { var n = Date.now(); if (n - lastAct < 350) return false; lastAct = n; return true; }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function setGame(g) { game = g; CH.game = g; }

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
    $('next-year').disabled = true;
    var first = d.querySelector('.btn');
    try { (first || d).focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  function closeModal() {
    $('overlay').hidden = true;
    $('dialog').innerHTML = '';
    document.body.classList.remove('modal-open');
    modalOpen = false;
    $('next-year').disabled = false;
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
        el('button', { class: 'btn big', type: 'button', text: C.ui.start, onclick: function () { if (guard()) startExtremes(); } }),
        el('button', { class: 'btn ghost', type: 'button', text: C.ui.sources, onclick: function () { if (guard()) openSources(); } })
      ])
    ]));
  }

  // ---------- Act I: extremes ----------
  var runs = null;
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
  function extremeCells(r) {
    return [
      UI.money(r.effect.cost),
      UI.pct(r.households.shopper.tariffPart / P.HOUSEHOLDS_DEF.shopper.income * 100, 1),
      UI.jobsSigned(r.effect.jobs.steel),
      UI.jobsSigned(r.effect.jobs.cars),
      UI.pct(r.effect.farmLoss / P.GRAIN_EXPORT * 100, 0),
      UI.billions(r.money.netB)
    ];
  }
  function startExtremes() {
    if (extremesTimer) { clearInterval(extremesTimer); extremesTimer = null; }
    runs = { free: Flow.runExtreme('free'), fortress: Flow.runExtreme('fortress') };
    var s = $('s-extremes'), labels = [T.rowCost, T.rowShopper, T.rowSteel, T.rowCars, T.rowFarm, T.rowTreasury];
    s.innerHTML = '';
    var cols = {};
    function receipt(name) {
      var table = el('table', { class: 'tbl' });
      var head = el('tr', {}, [el('th', { text: '' })]);
      for (var y = 1; y <= 4; y++) head.appendChild(el('th', { text: UI.fill(T.y, { n: y }) }));
      table.appendChild(el('thead', {}, [head]));
      var body = el('tbody');
      cols[name] = [];
      labels.forEach(function (lab, i) {
        var tr = el('tr', {}, [el('th', { scope: 'row', text: lab })]);
        cols[name][i] = [];
        for (var y = 0; y < 4; y++) { var td = el('td', { text: '·' }); cols[name][i][y] = td; tr.appendChild(td); }
        body.appendChild(tr);
      });
      table.appendChild(body);
      var sum = el('p', { class: 'receipt-sum', hidden: true });
      cols[name].sum = sum;
      return el('div', { class: 'receipt card' }, [el('h2', { text: C.extremes[name].title }), table, sum]);
    }
    var play = el('button', { class: 'btn big', type: 'button', text: C.ui.playYears });
    var skip = el('button', { class: 'btn ghost', type: 'button', text: C.ui.skip });
    var take = el('div', { class: 'takeaway card', hidden: true }, [
      el('p', { text: C.extremes.takeaway }),
      el('button', { class: 'btn big', type: 'button', text: C.ui.tryPlan, onclick: function () { if (guard()) startPlan(false); } })
    ]);
    var year = 0;
    function fillYear() {
      ['free', 'fortress'].forEach(function (n) {
        extremeCells(runs[n][year]).forEach(function (t, i) { cols[n][i][year].textContent = t; cols[n][i][year].classList.add('filled'); });
      });
      year++;
      if (year >= 4) finish();
    }
    function finish() {
      if (extremesTimer) { clearInterval(extremesTimer); extremesTimer = null; }
      ['free', 'fortress'].forEach(function (n) {
        cols[n].sum.textContent = UI.fill(C.extremes[n].summary, summarize(runs[n]));
        cols[n].sum.hidden = false;
      });
      take.hidden = false; play.hidden = true; skip.hidden = true;
    }
    play.addEventListener('click', function () {
      if (!guard() || extremesTimer || year > 0) return;
      play.disabled = true;
      if (reduced()) { while (year < 4) fillYear(); return; }
      fillYear();
      if (year < 4) extremesTimer = setInterval(fillYear, 700);
    });
    skip.addEventListener('click', function () {
      if (!guard()) return;
      if (extremesTimer) { clearInterval(extremesTimer); extremesTimer = null; }
      while (year < 4) fillYear();
    });
    s.appendChild(el('div', { class: 'card intro' }, [el('p', { text: C.extremes.intro })]));
    s.appendChild(el('div', { class: 'receipts' }, [receipt('free'), receipt('fortress')]));
    s.appendChild(el('div', { class: 'stack' }, [play, skip]));
    s.appendChild(take);
    show('extremes');
  }

  // ---------- Act II: the board ----------
  function startPlan(skipPitch) {
    setGame(Flow.newGame());
    quipN = 0;
    show('board');
    beginYear(skipPitch);
  }
  function beginYear(skipPitch) {
    var ev = Flow.currentEvent(game);
    bubble = C.president.events[ev.id] || '';
    renderBoard();
    if (skipPitch && ev.id === 'pitch') return;
    openTelegram(ev);
  }

  function shownPolicy(k) {
    var p = game.policy[k];
    return Flow.dialsLocked(game) ? { rate: 0, target: p.target } : p;
  }
  function lastRep() { var h = game.sim.history; return h.length ? h[h.length - 1] : null; }

  function treasuryB() { var t = game.sim.totals; return t.revenueB - t.aidB - t.refundB; }

  function deedCard(k) {
    var pr = C.products[k], b = P.PRODUCTS[k], rep = lastRep(), pol = shownPolicy(k), locked = Flow.dialsLocked(game);
    var shD = rep ? rep.actual.prod[k].shD : b.dom;
    var shE = rep ? rep.actual.prod[k].shE : game.sim.econ.prod[k].eastBase;
    var price = rep ? (rep.actual.prod[k].Pc - 1) * 100 : 0;
    var jobs = rep ? rep.actual.prod[k].jobs : b.jobs;
    var chips = P.RATES.map(function (r) {
      return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(pol.rate === r), disabled: locked, 'data-fk': k + '-' + r,
        text: Math.round(r * 100) + '%', onclick: function () { onDial(k, r, pol.target); } });
    });
    function tgt(name, label) {
      return el('button', { class: 'seg', type: 'button', 'aria-pressed': String(pol.target === name), disabled: locked, 'data-fk': k + '-' + name,
        text: label, onclick: function () { onDial(k, pol.rate, name); } });
    }
    return el('article', { class: 'deed card', style: '--c: var(' + pr.color + '); --cf: var(' + (pr.color === '--mustard' ? '--ink' : '--paper') + ')', 'data-key': k }, [
      el('div', { class: 'deed-top' }, [
        UI.img(pr.image, pr.name, 'deed-img'),
        el('div', { class: 'deed-info' }, [
          el('h3', { class: 'banner', text: pr.name }),
          el('p', { class: 'small', text: UI.fill(T.imports, { a: Math.round((1 - shD) * 100), b: Math.round(shE * 100) }) }),
          el('p', { class: 'status', text: T.price + ' ' + UI.pctSigned(price, 0) + ' · ' + T.jobs + ' ' + UI.jobs(jobs) })
        ])
      ]),
      el('div', { class: 'chips', role: 'group', 'aria-label': pr.name + ' tariff' }, chips),
      el('div', { class: 'segs', role: 'group' }, [tgt('east', C.ui.eastOnly), tgt('all', C.ui.everyone)]),
      locked ? el('p', { class: 'lock', text: C.ui.locked }) : null
    ]);
  }

  function grainCard() {
    var rep = lastRep(), g = C.grain, lost = rep ? rep.actual.grainLost : 0, retal = rep && rep.actual.retal;
    return el('article', { class: 'deed card grain', style: '--c: var(' + g.color + ')' }, [
      el('div', { class: 'deed-top' }, [
        UI.img(g.image, g.name, 'deed-img'),
        el('div', { class: 'deed-info' }, [
          el('h3', { class: 'banner', text: g.name }),
          el('p', { class: 'small', text: g.blurb }),
          el('p', { class: 'status', text: T.sold + ': ' + UI.fill(T.ofNormal, { n: Math.round((1 - lost) * 100) }) })
        ])
      ]),
      retal ? el('div', { class: 'retal' }, [UI.stamp(T.retalStamp, 'oxblood'), el('p', { class: 'small', text: g.retalNote })]) : null
    ]);
  }

  var STAMP_TONE = { Secure: 'green', Comfortable: 'green', Uneasy: 'mustard', Tight: 'mustard', 'At Risk': 'oxblood', Squeezed: 'oxblood', 'Laid Off': 'oxblood', Struggling: 'oxblood' };
  function householdCard(hk, h) {
    var d = C.households[hk], def = P.HOUSEHOLDS_DEF[hk];
    var st = h ? h.status : (def.job ? 'Secure' : 'Comfortable');
    var cost = h ? h.cost : 0, ratio = h ? h.jobRatio : (def.job ? 1 : null);
    var meter = null;
    if (ratio != null) {
      var w = Math.max(0, Math.min(1, ratio)) * 100;
      meter = el('div', { class: 'meter', role: 'img', 'aria-label': T.jobSecurity }, [el('div', { class: 'meter-fill', style: 'width:' + w.toFixed(0) + '%' })]);
    }
    return el('article', { class: 'house card' }, [
      UI.img(d.image, d.name, 'house-img'),
      el('div', { class: 'house-info' }, [
        el('h3', { text: d.name }),
        UI.stamp(st, STAMP_TONE[st] || 'oxblood', 'tilt'),
        el('p', { class: 'small', text: T.costOfLiving + ' ' + UI.moneySigned(cost) + T.perYear }),
        meter
      ])
    ]);
  }

  function renderBoard() {
    var body = $('board-body'), active = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-fk');
    var rep = lastRep();
    body.innerHTML = '';
    body.appendChild(el('div', { class: 'strip card' }, [
      el('div', { class: 'strip-nums' }, [
        el('div', { class: 'yearno', text: UI.fill(T.yearOf, { n: Math.min(YEARS, game.year + 1) }) }),
        el('div', { class: 'treas' }, [el('span', { class: 'small', text: T.treasury }), el('strong', { text: UI.billions(treasuryB()) })])
      ]),
      el('div', { class: 'pres' }, [
        UI.img(C.president.images.pitch, C.president.name, 'pres-img'),
        el('p', { class: 'bubble', text: bubble })
      ])
    ]));
    body.appendChild(el('h2', { class: 'sec', text: T.setTariffs }));
    var grid = el('div', { class: 'deeds' });
    KEYS.forEach(function (k) { grid.appendChild(deedCard(k)); });
    grid.appendChild(grainCard());
    body.appendChild(grid);
    body.appendChild(el('h2', { class: 'sec', text: T.thePeople }));
    var hg = el('div', { class: 'houses' });
    ['shopper', 'steelworker', 'carworker', 'farmer'].forEach(function (hk) { hg.appendChild(householdCard(hk, rep ? rep.households[hk] : null)); });
    body.appendChild(hg);
    if (active) { var f = body.querySelector('[data-fk="' + active + '"]'); if (f && !f.disabled) { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } }
  }

  function onDial(k, rate, target) {
    if (modalOpen || Flow.dialsLocked(game)) return;
    var old = game.policy[k];
    if (old.rate === rate && old.target === target) return;
    Flow.setDial(game, k, rate, target);
    var list = rate < old.rate ? C.president.removeQuips : C.president.dialQuips;
    bubble = list[quipN++ % list.length];
    renderBoard();
  }

  // ---------- telegram ----------
  function openTelegram(ev) {
    var data = C.events[ev.id][ev.variant];
    var lines = ev.id === 'pitch' ? C.president.pitch : [C.president.events[ev.id]];
    var face = ev.id === 'court' ? 'sulk' : 'pitch';
    var done = false;
    function finish(choice) {
      if (done || !guard()) return;
      done = true;
      if (choice) Flow.choose(game, choice);
      Array.prototype.forEach.call($('dialog').querySelectorAll('button'), function (b) { b.disabled = true; });
      closeModal();
      bubble = C.president.events[ev.id] || '';
      renderBoard();
    }
    var actions = ev.choices.length
      ? ev.choices.map(function (c) { return el('button', { class: 'btn tg-choice', type: 'button', text: data.choices[c], onclick: function () { finish(c); } }); })
      : [el('button', { class: 'btn tg-continue', type: 'button', text: C.ui.continueBtn, onclick: function () { finish(null); } })];
    openModal([
      el('div', { class: 'tg-head' }, [el('span', { text: T.telegram }), el('span', { text: UI.fill(T.year, { n: game.year + 1 }) })]),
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
    if (modalOpen || Flow.isOver(game) || !guard()) return;
    $('next-year').disabled = true;
    var rep = Flow.nextYear(game), h = game.sim.history, prev = h.length > 1 ? h[h.length - 2] : null;
    openReport(rep, prev);
  }

  function lessonText(rep, prev) {
    var key = Flow.lessonFor(rep, prev, game), cpj = rep.costPerSteelJob;
    var txt = UI.fill(C.lessons[key], {
      foreignCents: rep.actual.revenue > 0 ? Math.round(rep.actual.foreign / rep.actual.revenue * 100) : Math.round((1 - P.PASS_THROUGH) * 100),
      carJobs: UI.jobs(Math.abs(rep.effect.jobs.cars)),
      steelJobs: UI.jobs(Math.max(0, rep.effect.jobs.steel)),
      costPerJob: cpj == null ? '' : UI.money(cpj)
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

  function openReport(rep, prev) {
    var over = Flow.isOver(game);
    var hh = ['shopper', 'steelworker', 'carworker', 'farmer'].map(function (hk) {
      var h = rep.households[hk], st = h.status;
      return el('li', { class: 'hrow' }, [
        el('span', { class: 'hname', text: C.households[hk].name }),
        UI.stamp(st, STAMP_TONE[st] || 'oxblood', 'mini'),
        el('span', { class: 'hnum', text: UI.moneySigned(h.cost) + T.perYear }),
        el('span', { class: 'small hnum', text: UI.fill(T.tariffPart, { n: UI.moneySigned(h.tariffPart) }) })
      ]);
    });
    var jobRows = ['steel', 'cars', 'electronics', 'clothing', 'farm'].map(function (k) {
      return el('tr', {}, [el('th', { scope: 'row', text: T[k] }), el('td', { text: UI.jobsSigned(rep.effect.jobs[k]) })]);
    });
    var m = rep.money;
    var go = el('button', { class: 'btn big', type: 'button', text: C.ui.continueBtn, onclick: function () {
      if (!guard()) return;
      go.disabled = true; closeModal();
      if (over) openVerdict(); else beginYear(false);
    } });
    openModal([
      el('div', { class: 'rep-head' }, [el('h2', { text: C.report.title + ', ' + UI.fill(T.year, { n: rep.year }) }), UI.stamp(UI.fill(T.year, { n: rep.year }), 'green', 'seal')]),
      el('h3', { text: C.report.barTitle }), barBlock(rep),
      el('h3', { text: T.peopleTitle }), el('ul', { class: 'hlist' }, hh),
      el('h3', { text: C.report.jobsTitle }), el('p', { class: 'small', text: C.report.vsNote }),
      el('table', { class: 'tbl jobs' }, [el('tbody', {}, jobRows)]),
      el('p', { class: 'treasury-line' }, [T.revenue + ' ' + UI.billions(m.revenueB) + ' · ' + T.aid + ' ' + UI.billions(-m.aidB) + ' · ' + T.refunds + ' ' + UI.billions(-m.refundB) + ' · ' + T.netTreasury + ' ' + UI.billions(m.netB)]),
      el('div', { class: 'lesson' }, [el('strong', { text: T.lesson }), el('p', { text: lessonText(rep, prev) })]),
      el('div', { class: 'stack' }, [go])
    ], 'report');
  }

  // ---------- Act III: verdict ----------
  var GRADE_TONE = { A: 'green', B: 'green', C: 'mustard', D: 'oxblood', F: 'oxblood' };
  function gradedToggle(key) {
    var p = el('p', { class: 'howgraded small', hidden: true, text: C.howGraded[key] });
    var b = el('button', { class: 'linkbtn', type: 'button', 'aria-expanded': 'false', text: T.howGraded, onclick: function () {
      p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden));
    } });
    return el('div', {}, [b, p]);
  }

  function openVerdict() {
    var v = Verdict.judge(game), m = v.metrics, s = $('s-verdict'), mood = v.presidentMood;
    s.innerHTML = '';
    var cg = v.consensus.grade;
    s.appendChild(el('div', { class: 'card pres-verdict' }, [
      UI.img(C.president.images[mood], C.president.name, 'pres-img big'),
      el('p', { class: 'quote', text: C.president.verdict[mood] })
    ]));
    s.appendChild(el('div', { class: 'card consensus' }, [
      el('h2', { text: C.consensus.title }),
      UI.stamp(cg, GRADE_TONE[cg], 'huge'),
      el('p', { class: 'cons-text', text: C.consensus[cg] }),
      el('p', { class: 'cons-reason', text: C.consensus.reasons[v.consensus.reasonKey] }),
      el('p', { class: 'gradenote', text: C.gradeNote }),
      gradedToggle('consensus')
    ]));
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
        UI.stamp(r.grade, GRADE_TONE[r.grade], 'tilt grade')
      ]));
    });
    s.appendChild(panel);
    var facts = [
      [T.fCost, UI.money(m.avgTariffCostPerHH)],
      [T.fShopper, UI.pct(m.shopperPct, 1)],
      [T.fSteel, UI.jobs(Math.max(0, m.maxSteelJobsSaved) / 1000)],
      m.costPerSteelJob == null ? null : [T.fPerJob, UI.money(m.costPerSteelJob)],
      [T.fCars, UI.jobs(Math.max(0, -m.worstCarJobs) / 1000)],
      [T.fFarm, UI.pct(m.farmLossMean / P.GRAIN_EXPORT * 100, 0)],
      [T.fTreasury, UI.billions(m.netTreasuryB)]
    ].filter(Boolean);
    s.appendChild(el('div', { class: 'card facts' }, [el('h2', { text: T.facts }),
      el('dl', {}, facts.map(function (f) { return [el('dt', { text: f[0] }), el('dd', { text: f[1] })]; }).reduce(function (a, b) { return a.concat(b); }, []))]));
    s.appendChild(el('div', { class: 'stack' }, [
      el('button', { class: 'btn big', type: 'button', text: C.ui.replay, onclick: function () { if (guard()) { replayed = true; startPlan(true); } } }),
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
    s.appendChild(el('div', { class: 'card' }, [el('h2', { text: T.sourceList }), el('ul', { class: 'srclist' }, C.sources.map(function (r) {
      return el('li', {}, [el('a', { href: r.url, target: '_blank', rel: 'noopener', text: r.title }),
        el('span', { class: 'small', text: ' ' + r.who + ', ' + r.year }), el('p', { class: 'small', text: r.usedFor })]);
    }))]));
    s.appendChild(el('div', { class: 'stack' }, [el('button', { class: 'btn big', type: 'button', text: C.ui.back, onclick: function () { if (guard()) show(back); } })]));
    show('sources');
  }

  // ---------- test hook ----------
  function playTo(year, script) {
    script = script || {};
    setGame(Flow.newGame());
    while (game.year < year) {
      var ev = Flow.currentEvent(game);
      if (ev.choices.length) Flow.choose(game, (script.choices && script.choices[ev.id]) || ev.choices[0]);
      Object.keys(script.dials || {}).forEach(function (k) { Flow.setDial(game, k, script.dials[k].rate, script.dials[k].target); });
      Flow.nextYear(game);
    }
    bubble = C.president.events[Flow.currentEvent(game).id] || '';
    show('board');
    renderBoard();
  }

  $('next-year').addEventListener('click', nextYear);
  buildTitle();
  show('title');
})();
