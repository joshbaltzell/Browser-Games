// Customs House: the board. Dials (tabs, sliders, switches), the live picture, the people zone.
// Loads before game.js: game.js calls Board.init() with a small host object, then Board.render().
var Board = (function () {
  'use strict';
  var C = CONTENT, P = PARAMS, KEYS = P.PRODUCT_KEYS, el = UI.el;
  var host = null, body = null;
  var S = { tab: null, pic: 'tag', touched: false, ecoOpen: false, prev: null, prevId: '' };

  var L = {
    lastYear: 'Last year, as it happened.', thePeople: 'How they are doing', setTariffs: 'Set the tariffs', showMe: 'Show me',
    pTag: 'Price tag', pJobs: 'Jobs', pCrates: 'Crates', yearOf: 'Year {n} of 8', chapterYear: 'Year {n} of {m}', treasury: 'Treasury',
    sold: 'Grain sold to Eastmark', ofNormal: '{n}% of normal', retal: 'Retaliation',
    price: 'Price', jobs: 'Jobs', jobSecurity: 'Job security', gained: 'gained', lost: 'lost',
    ecoTitle: 'The whole economy', chapterN: 'Chapter {n}: {t}',
    restTitle: 'Rest of the economy', pulled: 'Prices pulled from the average family', returned: 'Sent back as rebate checks', shopJobs: 'Shop and service jobs',
    pForeign: 'Foreign sellers paid', pLost: 'Lost: nobody gets it', pDrag: 'Slower economy (assumed)', pFarm: 'Lost farm sales',
    perYear: '{n} a year', lockedPlan: C.ui.locked, speech: 'Tollbridge says', money: 'Tariff money',
    note: 'Eastmark paid this: {n}', fewerBought: '{n} fewer bought', envBar: 'Where a family\'s year of income goes'
  };
  var ITEM_IMG = { steel: 'assets/item-steel.jpg', cars: 'assets/item-car.jpg', electronics: 'assets/item-radio.jpg', clothing: 'assets/item-shirt.jpg' };
  var HOUSES = ['shopper', 'steelworker', 'carworker', 'farmer'];
  var TONE = { Secure: 'green', Comfortable: 'green', Uneasy: 'mustard', Tight: 'mustard', 'At Risk': 'oxblood', Squeezed: 'oxblood', 'Laid Off': 'oxblood', Struggling: 'oxblood',
    Steady: 'green', Quieter: 'mustard', Slow: 'oxblood', 'Empty tables': 'oxblood' };

  // ---------- small helpers ----------
  function sg(n, d) {
    var s = Math.abs(n).toFixed(d);
    if (+s === 0) return (0).toFixed(d) + '%';
    return (n < 0 ? '−' : '+') + s + '%';
  }
  function cpj(x) { return UI.money(Math.round(x / 1000) * 1000); }
  function lc(s) { return String(s).toLowerCase(); }
  function pname(k) { return C.products[k].name; }
  function isCh() { return host.isCh(); }
  function g() { return host.g(); }
  function yearNo() { return g().year + 1; }
  function hist() { return g().sim.history; }
  function lastRep() { var h = hist(); return h.length ? h[h.length - 1] : null; }
  function treasuryB() { var t = g().sim.totals; return t.revenueB - t.aidB - t.refundB - (t.rebateB || 0); }

  function forecast() { return isCh() ? Chapters.forecast(g()) : Flow.forecast(g()); }
  function locked() { return isCh() ? Chapters.dialsLocked(g()) : Flow.dialsLocked(g()); }
  function controlsNow() {
    if (isCh()) return g().def.controls(yearNo());
    return { base: KEYS.slice(), extra: KEYS.slice(), exempt: true, lift: [] };
  }
  // controls shown (disabled) when the year is locked: everything the chapter ever allows
  function controlsEver() {
    if (!isCh()) return controlsNow();
    var all = { base: [], extra: [], exempt: false, lift: [] };
    [1, 2, 3, 4, 5].forEach(function (y) {
      var c = g().def.controls(y);
      ['base', 'extra', 'lift'].forEach(function (w) { c[w].forEach(function (k) { if (all[w].indexOf(k) < 0) all[w].push(k); }); });
      if (c.exempt) all.exempt = true;
    });
    return all;
  }
  function pol(k) {
    var p = g().policy[k];
    return locked() && !isCh() ? { base: 0, extra: 0, rate: 0, target: p.target } : p;
  }
  function setRates(k, b, e) { if (isCh()) Chapters.setRates(g(), k, b, e); else Flow.setRates(g(), k, b, e); }

  function shown() {
    var lr = lastRep();
    if (!S.touched && lr) return { r: lr, fc: false };
    return { r: forecast(), fc: true };
  }

  function tabKeys() {
    var c = controlsNow(), out = KEYS.filter(function (k) { return c.base.indexOf(k) >= 0 || c.extra.indexOf(k) >= 0 || c.lift.indexOf(k) >= 0; });
    if (!out.length) out = isCh() ? g().def.dials.slice() : KEYS.slice();
    return out.length ? out : KEYS.slice(0, 1);
  }
  function pictureKind() { return isCh() ? g().def.picture(yearNo()) : S.pic; }
  function figureKeys(tab) {
    if (!isCh()) return [tab, 'shop', 'farm'];
    var id = g().id;
    if (id === 'savingMill') return ['steel', 'cars', 'shop'];
    if (id === 'oneCountry') return ['electronics', 'shop'];
    if (id === 'lettingGo') return ['steel', 'electronics'];
    return [tab, 'shop'];
  }

  // ---------- sentence ----------
  function sentenceText(rep, key) {
    var s = Pic.sentence(rep, key), F = C.pictures.sentence, parts = [], t;
    if (s.none) return F.none;
    if (Math.abs(s.cost) >= 5) {
      t = UI.fill(F.cost, { n: UI.money(Math.abs(s.cost)), product: lc(pname(key)) });
      if (s.cost < 0) t = t.replace(' more ', ' less ');
      parts.push(t);
    }
    if (Math.abs(s.jobs) >= 50) parts.push(UI.fill(s.jobs > 0 ? F.jobsUp : F.jobsDown, { n: UI.jobs(Math.abs(s.jobs) / 1000), product: lc(C.pictures.figures.rows[key]) }));
    if (s.moved) parts.push(F.moved);
    return parts.length ? parts.join(' ') : F.none;
  }

  // ---------- pictures ----------
  function tagLabels(key) {
    var T = C.pictures.tag;
    return { item: C.pictures.items[key], treasury: T.treasury, factories: T.factories, lost: T.lost, foreign: T.foreign };
  }
  function figLabels(d) {
    var F = C.pictures.figures, o = { none: F.none, gain: L.gained, loss: L.lost };
    o.unit = UI.fill(F.unit, { n: String(d.unit).replace(/\B(?=(\d{3})+(?!\d))/g, ',') });
    o.unitCrowd = UI.fill(F.crowd, { n: String(d.unit).replace(/\B(?=(\d{3})+(?!\d))/g, ',') });
    Object.keys(F.rows).forEach(function (k) { o[k] = F.rows[k]; });
    return o;
  }
  function crateLabels(d) {
    var K = C.pictures.crates;
    return { title: K.title.replace(/\d+/, String(d.total)), east: K.east, other: K.other, home: K.home };
  }

  // mark the pieces that were not in the last picture so CSS can pop them in (only when the same picture is redrawn)
  function animate(box, id) {
    var keys = {}, cnt = {}, fresh = [];
    var nodes = box.querySelectorAll('rect[data-origin], g[data-key] > g');
    Array.prototype.forEach.call(nodes, function (n) {
      var base = n.hasAttribute('data-origin') ? 'c:' + n.getAttribute('data-origin') : 'f:' + n.parentNode.getAttribute('data-key') + n.parentNode.getAttribute('data-sign');
      cnt[base] = (cnt[base] || 0) + 1;
      var k = base + ':' + cnt[base];
      keys[k] = 1;
      if (S.prev && S.prevId === id && !S.prev[k]) fresh.push(n);
    });
    fresh.forEach(function (n) { n.setAttribute('class', ((n.getAttribute('class') || '') + ' pop').trim()); });
    S.prev = keys; S.prevId = id;
  }

  function grainCard(rep) {
    var gr = C.grain, lost = rep.actual.grainLost, retal = rep.actual.retal;
    return el('article', { class: 'deed card grain', style: '--c: var(' + gr.color + ')' }, [
      el('div', { class: 'deed-top' }, [
        UI.img(gr.image, gr.name, 'deed-img'),
        el('div', { class: 'deed-info' }, [
          el('h3', { class: 'banner', text: gr.name }),
          el('p', { class: 'small', text: gr.blurb }),
          el('p', { class: 'status', text: L.sold + ': ' + UI.fill(L.ofNormal, { n: Math.round((1 - lost) * 100) }) })
        ])
      ]),
      retal ? el('div', { class: 'retal' }, [UI.mark(L.retal, 'oxblood'), el('p', { class: 'small', text: gr.retalNote })]) : null
    ]);
  }

  function youngChip(rep) {
    var e = rep.actual.prod.electronics, state = e.lazy ? 'lazy' : e.grown ? 'grown' : 'young';
    return el('div', { class: 'young' }, [el('span', { class: 'chipstate ' + state, 'data-young': state, text: C.young[state] }), el('span', { class: 'small', text: C.young.note })]);
  }

  function buildPicture(sh) {
    var rep = sh.r, kind = pictureKind(), tab = S.tab, d, box = el('div', { class: 'pic-svg' }), extra = [], id = kind + '|' + tab + '|' + yearNo();
    var zone = el('section', { class: 'zone picture', 'data-kind': kind, 'aria-label': 'Picture' });
    var sentenceKey = tab;
    if (kind === 'grain') {
      zone.appendChild(grainCard(rep));
      sentenceKey = null;
    } else {
      if (kind === 'tag') {
        d = Pic.tag(rep, tab);
        box.innerHTML = Pic.svgTag(d, tagLabels(tab), ITEM_IMG[tab]);
        extra.push(el('p', { class: 'small tagcap', text: d.extra > 0 ? UI.fill(C.pictures.tag.wasNow, { was: Pic.money(d.was), now: Pic.money(d.now) }) + (d.foreign > 0 ? ' ' + UI.fill(L.note, { n: Pic.money(d.foreign) }) : '') : C.pictures.tag.none }));
      } else if (kind === 'crates') {
        d = Pic.crates(rep, tab);
        box.innerHTML = Pic.svgCrates(d, crateLabels(d));
        if (d.total < d.was.total) extra.push(el('p', { class: 'small', text: UI.fill(C.pictures.crates.fewer, { n: d.was.total - d.total }) }));
      } else {
        d = Pic.figures(rep, figureKeys(tab));
        box.innerHTML = Pic.svgFigures(d, figLabels(d));
        var pj = rep.pricePerJob[tab];
        if (pj != null) extra.push(el('p', { class: 'perjob', text: UI.fill(C.pictures.figures.perJob, { n: cpj(pj) }) }));
      }
      animate(box, id);
      zone.appendChild(el('div', { class: 'pic-frame' }, [box]));
      extra.forEach(function (x) { zone.appendChild(x); });
    }
    var text = sentenceKey ? sentenceText(rep, sentenceKey) : L.sold + ': ' + UI.fill(L.ofNormal, { n: Math.round((1 - rep.actual.grainLost) * 100) });
    zone.appendChild(el('p', { class: 'sentence', id: 'sentence', 'data-sentence': '1', text: text }));
    zone.appendChild(el('p', { class: 'fc-label small', text: sh.fc ? C.pictures.sentence.forecast : L.lastYear }));
    if (tab === 'electronics' || (isCh() && g().id === 'lettingGo')) zone.appendChild(youngChip(rep));
    return { zone: zone, text: text };
  }

  // ---------- people ----------
  function costLines(h) {
    return [el('p', { class: 'small costline', text: UI.fill(C.clarity.tariffCost, { n: UI.money(h ? h.tariffPart : 0) }) }),
      el('p', { class: 'small allprices', text: UI.fill(C.clarity.allPrices, { n: UI.moneySigned(h ? h.cost : 0) }) })];
  }
  function householdCard(hk, h) {
    var d = C.households[hk], def = P.HOUSEHOLDS_DEF[hk], st = h.status, meter = null;
    if (h.jobRatio != null) {
      var w = Math.max(0, Math.min(1, h.jobRatio)) * 100;
      meter = el('div', { class: 'meter', role: 'img', 'aria-label': L.jobSecurity }, [el('div', { class: 'meter-fill', style: 'width:' + w.toFixed(0) + '%' })]);
    }
    return el('article', { class: 'house card', 'data-house': hk }, [
      UI.img(d.image, d.name, 'house-img'),
      el('div', { class: 'house-info' }, [el('h3', { text: d.name }), UI.mark(st, TONE[st] || 'oxblood', 'tilt')].concat(costLines(h), [meter]))
    ]);
  }
  function dinerCard(rep) {
    var D = C.people.diner, e = rep.economy, st = e.dinerStatus;
    var cust = e.shopJobs > 0 ? D.back : UI.fill(D.customers, { n: UI.money(e.squeeze) });
    return el('article', { class: 'house card diner', 'data-card': 'diner' }, [
      UI.img(D.image, D.name, 'house-img'),
      el('div', { class: 'house-info' }, [
        el('h3', { text: D.name }), UI.mark(st, TONE[st] || 'oxblood', 'tilt dinerstamp'),
        el('p', { class: 'small', text: D.statuses[st] || '' }),
        el('p', { class: 'small costline', text: cust }),
        el('p', { class: 'small allprices', text: UI.fill(D.jobs, { n: UI.jobsSigned(e.shopJobs) }) })
      ])
    ]);
  }

  function economyBlock(eco, persist) {
    var E = C.people.economy, open = persist ? S.ecoOpen : false;
    var note = el('p', { class: 'small eco-note', hidden: !open, text: E.note });
    var btn = el('button', { class: 'linkbtn', type: 'button', 'aria-expanded': String(open), text: E.how, onclick: function () {
      note.hidden = !note.hidden; btn.setAttribute('aria-expanded', String(!note.hidden)); if (persist) S.ecoOpen = !note.hidden;
    } });
    return el('div', { class: 'eco', 'data-eco': '1' }, [
      el('p', { class: 'eco-line counted', text: UI.fill(E.counted, { pct: sg(eco.directPct, 2) }) }),
      el('p', { class: 'eco-line assumed', text: UI.fill(E.assumed, { pct: sg(eco.assumedPct, 2) }) }),
      el('p', { class: 'eco-line total', text: UI.fill(E.total, { pct: sg(eco.gdpPct, 2) }) }),
      btn, note
    ]);
  }

  function envelopeCard(rep) {
    var E = C.people.envelope, v = Pic.envelope(rep, 'shopper'), eco = rep.economy;
    var tShare = Math.max(0, v.tariff / v.income * 100), rShare = Math.max(0, v.rebate / v.income * 100), rest = Math.max(0, 100 - tShare - rShare);
    function piece(cls, share, color) { return share > 0 ? el('div', { class: 'env-piece ' + cls, style: 'flex:' + share.toFixed(3) + ' 1 0; min-width:' + (cls === 'rest' ? 0 : 6) + 'px; background: var(' + color + ')' }) : null; }
    var netTxt = UI.fill(E.net, { n: UI.money(Math.abs(v.net)) });
    if (v.net < 0) netTxt = netTxt.replace(' a year after the rebate', ' a year ahead after the rebate');
    return el('article', { class: 'card envelope', 'data-card': 'envelope' }, [
      el('h3', { text: E.title }),
      el('div', { class: 'env-bar', role: 'img', 'aria-label': L.envBar + ': ' + E.tariff + ' ' + UI.money(v.tariff) + ', ' + E.rebate + ' ' + UI.money(v.rebate) }, [
        piece('tariff', tShare, '--oxblood'), piece('rebate', rShare, '--green'), piece('rest', rest, '--paper-dark')
      ]),
      el('ul', { class: 'env-legend' }, [
        el('li', {}, [el('i', { style: 'background: var(--oxblood)' }), el('span', { text: E.tariff }), el('b', { text: UI.money(v.tariff) })]),
        el('li', {}, [el('i', { style: 'background: var(--green)' }), el('span', { text: E.rebate }), el('b', { text: UI.money(v.rebate) })]),
        el('li', {}, [el('i', { style: 'background: var(--paper-dark)' }), el('span', { text: E.rest }), el('b', { text: UI.money(Math.max(0, v.income - v.tariff - v.rebate)) })])
      ]),
      el('p', { class: 'small costline env-net', text: netTxt }),
      el('p', { class: 'small env-scale', text: UI.fill(E.scale, { pct: sg(eco.gdpPct, 2) }) }),
      economyBlock(eco, true)
    ]);
  }

  function buildPeople(sh) {
    var rep = sh.r, houses, extras = [];
    if (isCh()) { houses = g().def.households.slice(); extras = g().def.reveal(yearNo()); } else { houses = HOUSES.slice(); extras = ['diner', 'envelope']; }
    var zone = el('section', { class: 'zone people', 'aria-label': L.thePeople });
    zone.appendChild(el('h2', { class: 'sec', text: L.thePeople + (sh.fc ? ' (forecast)' : '') }));
    var grid = el('div', { class: 'houses' });
    houses.forEach(function (hk) { grid.appendChild(householdCard(hk, rep.households[hk])); });
    if (extras.indexOf('diner') >= 0) grid.appendChild(dinerCard(rep));
    zone.appendChild(grid);
    if (extras.indexOf('envelope') >= 0) zone.appendChild(envelopeCard(rep));
    return zone;
  }

  // ---------- the view (picture + people): redrawn on every dial move ----------
  function refresh() {
    var holder = body && body.querySelector('.b-view');
    if (!holder) return;
    var sh = shown();
    window.CH.picture = pictureKind(); window.CH.tab = S.tab;
    var oldPic = holder.querySelector('.zone.picture'), oldPpl = holder.querySelector('.zone.people');
    var pic = buildPicture(sh), ppl = buildPeople(sh);
    oldPic.parentNode.replaceChild(pic.zone, oldPic);
    oldPpl.parentNode.replaceChild(ppl, oldPpl);
    var picHead = body.querySelector('.pic-toggle');
    if (picHead) Array.prototype.forEach.call(picHead.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pic') === S.pic)); });
    return pic.text;
  }

  // ---------- dials ----------
  function sliderRow(key, which, label, enabled, withCopy) {
    var cur = pol(key), val = Math.round((which === 'base' ? cur.base : cur.extra) * 100);
    var id = 'sl-' + which + '-' + key, out = el('output', { class: 'sl-val', for: id, text: val + '%' });
    var input = el('input', { type: 'range', min: '0', max: '100', step: '5', id: id, 'data-slider': which, 'data-key': key, disabled: !enabled, 'aria-valuetext': val + ' percent' });
    input.value = String(val);
    function apply() {
      var p = g().policy[key], v = (+input.value) / 100;
      if (which === 'base') setRates(key, v, p.extra); else setRates(key, p.base, v);
      var now = g().policy[key], nv = Math.round((which === 'base' ? now.base : now.extra) * 100);
      input.value = String(nv);
      out.textContent = nv + '%';
      input.setAttribute('aria-valuetext', nv + ' percent');
      var pays = document.getElementById('pays-line');
      if (pays) pays.textContent = paysText(key);
      S.touched = true;
      return nv;
    }
    input.addEventListener('input', function () { if (host.modalOpen()) return; apply(); refresh(); });
    input.addEventListener('change', function () {
      if (host.modalOpen()) return;
      apply();
      var t = refresh(), live = document.getElementById('sr-live');
      if (live) live.textContent = t;
      host.quip(which, +input.value / 100);
    });
    var row = el('div', { class: 'dial-row', 'data-row': which }, [
      el('label', { class: 'sl-label', for: id, text: label }), out,
      el('div', { class: 'sl-line' }, [input, withCopy ? el('button', { class: 'btn small-btn', type: 'button', 'data-act': 'copy', disabled: !enabled, text: C.controls.copyAll, onclick: function () {
        if (host.modalOpen()) return;
        Flow.copyBaseToAll(g(), key); S.touched = true; refresh();
        var live = document.getElementById('sr-live'); if (live) live.textContent = C.controls.copyAll;
      } }) : null])
    ]);
    return row;
  }
  function paysText(key) {
    var p = g().policy[key], pc = locked() && !isCh() ? { base: 0, extra: 0 } : p;
    return UI.fill(C.controls.pays, { e: Math.round((pc.base + pc.extra) * 100) + '%', o: Math.round(pc.base * 100) + '%' });
  }
  function switchRow(label, note, on, enabled, fn, id) {
    var b = el('button', { class: 'switch', type: 'button', role: 'switch', 'aria-checked': String(on), id: id, disabled: !enabled, onclick: function () {
      if (host.modalOpen()) return;
      var now = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(now)); fn(now); S.touched = true; refresh();
    } }, [el('span', { class: 'sw-label', text: label }), el('span', { class: 'sw-knob', 'aria-hidden': 'true' })]);
    return el('div', { class: 'dial-row switch-row' }, [b, note ? el('p', { class: 'small', text: note }) : null]);
  }
  function treasuryRow(enabled, mode) {
    function seg(name, label) {
      return el('button', { class: 'seg', type: 'button', 'data-treasury': name, 'aria-pressed': String(mode === name), disabled: !enabled, text: label, onclick: function () {
        if (host.modalOpen()) return;
        Flow.setTreasury(g(), name); S.touched = true;
        Array.prototype.forEach.call(document.querySelectorAll('[data-treasury]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-treasury') === name)); });
        refresh();
      } });
    }
    return el('div', { class: 'dial-row treasury-row', role: 'group', 'aria-label': C.controls.treasury }, [
      el('span', { class: 'sl-label', text: C.controls.treasury }), el('div', { class: 'segs' }, [seg('rebate', C.controls.rebate), seg('keep', C.controls.keep)])
    ]);
  }

  function dialBody(key) {
    var cNow = controlsNow(), lk = locked(), cc = lk ? controlsEver() : cNow, f = g().flags;
    var kids = [], hasBase = cc.base.indexOf(key) >= 0, hasExtra = cc.extra.indexOf(key) >= 0, first = true;
    if (hasBase) { kids.push(sliderRow(key, 'base', C.controls.allCountries, !lk && cNow.base.indexOf(key) >= 0, !isCh())); first = false; }
    if (hasExtra) kids.push(sliderRow(key, 'extra', C.controls.extraEast, !lk && cNow.extra.indexOf(key) >= 0, false));
    if (hasBase || hasExtra) kids.push(el('p', { class: 'small pays', id: 'pays-line', text: paysText(key) }));
    if (cc.lift.indexOf(key) >= 0) {
      var lifted = f.lifted && f.lifted[key] !== undefined;
      kids.push(el('div', { class: 'dial-row lift-row' }, [
        el('button', { class: 'btn lift-btn', type: 'button', 'data-lift': key, disabled: lk || lifted || cNow.lift.indexOf(key) < 0,
          text: lifted ? UI.fill(C.controls.lifted, { n: f.lifted[key] }) : UI.fill(C.controls.lift, { product: lc(pname(key)) }), onclick: function () {
            if (host.modalOpen()) return;
            Chapters.lift(g(), key); S.touched = true; host.renderAll();
            var live = document.getElementById('sr-live'); if (live) live.textContent = UI.fill(C.controls.lifted, { n: g().flags.lifted[key] });
          } })
      ]));
    }
    if (isCh() ? cc.exempt : true) kids.push(switchRow(C.controls.exempt, C.controls.exemptNote, !!f.exemptParts, !lk && cNow.exempt, function (on) { if (isCh()) Chapters.setExempt(g(), on); else Flow.setExempt(g(), on); }, 'sw-exempt'));
    if (!isCh()) kids.push(treasuryRow(!lk, f.rebate ? 'rebate' : 'keep'));
    else if (g().id === 'whoPays' && yearNo() >= 3) kids.push(treasuryRow(false, f.rebate ? 'rebate' : 'keep'));
    if (lk) kids.push(el('p', { class: 'lock', text: isCh() ? C.controls.lockedYear : L.lockedPlan }));
    return kids;
  }

  function tabEl(k, idx, keys) {
    var sel = k === S.tab;
    return el('button', { class: 'tab', type: 'button', role: 'tab', id: 'tab-' + k, 'data-tab': k, 'aria-selected': String(sel), 'aria-controls': 'dial-panel', tabindex: sel ? '0' : '-1', text: pname(k),
      onclick: function () { if (S.tab !== k) { S.tab = k; S.prev = null; host.renderAll(); var t = document.getElementById('tab-' + k); if (t) t.focus({ preventScroll: true }); } },
      onkeydown: function (e) {
        var n = keys.length, j = -1;
        if (e.key === 'ArrowRight') j = (idx + 1) % n; else if (e.key === 'ArrowLeft') j = (idx + n - 1) % n;
        else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = n - 1;
        if (j < 0) return;
        e.preventDefault(); S.tab = keys[j]; S.prev = null; host.renderAll();
        var t = document.getElementById('tab-' + keys[j]); if (t) t.focus({ preventScroll: true });
      } });
  }

  function buildSheet(keys) {
    var tabs = keys.map(function (k, i) { return tabEl(k, i, keys); });
    var next = el('button', { class: 'btn nextbtn', type: 'button', id: isCh() ? 'ch-next' : 'next-year', text: C.ui.nextYear, onclick: host.nextYear });
    var head = el('div', { class: 'sheet-head', 'data-tabs': String(keys.length) }, [
      el('div', { class: 'tablist', role: 'tablist', 'aria-label': L.setTariffs }, tabs), next
    ]);
    var panel = el('div', { class: 'sheet-body', role: 'tabpanel', id: 'dial-panel', 'aria-labelledby': 'tab-' + S.tab }, dialBody(S.tab));
    return el('aside', { class: 'sheet', 'aria-label': L.setTariffs }, [head, panel]);
  }

  // ---------- header ----------
  function header() {
    var ch = isCh(), gm = g(), def = ch ? gm.def : null;
    var yearTxt = ch ? UI.fill(L.chapterYear, { n: Math.min(def.years, yearNo()), m: def.years }) : UI.fill(L.yearOf, { n: Math.min(8, yearNo()) });
    return el('div', { class: 'strip card b-head' }, [
      ch ? el('p', { class: 'small chtitle', text: UI.fill(L.chapterN, { n: def.n, t: C.chapters[gm.id].title }) }) : null,
      el('div', { class: 'strip-nums' }, [
        el('div', { class: 'yearno', text: yearTxt }),
        el('div', { class: 'treas' }, [el('span', { class: 'small', text: L.treasury }), el('strong', { text: UI.billions(treasuryB()) })])
      ]),
      el('div', { class: 'pres' }, [
        UI.img(C.president.images.pitch, C.president.name, 'pres-img'),
        el('p', { class: 'bubble', id: 'bubble', text: host.bubble() })
      ])
    ]);
  }
  function coachText() {
    if (!isCh()) return C.chapters.yourPlan.coach;
    var b = C.chapters[g().id].byYear;
    return (b && b[yearNo()]) || C.chapters[g().id].coach;
  }

  function render() {
    var keys = tabKeys();
    if (keys.indexOf(S.tab) < 0) { S.tab = keys[0]; S.prev = null; }
    body.innerHTML = '';
    var root = el('div', { class: 'board', 'data-mode': isCh() ? 'chapter' : 'plan' });
    root.appendChild(header());
    var main = el('div', { class: 'b-main' });
    var sheet = buildSheet(keys);
    var sh = shown();
    var view = el('div', { class: 'b-view' });
    view.appendChild(el('p', { class: 'coach-strip', 'data-coach': '1', text: coachText() }));
    if (!isCh()) {
      var toggle = el('div', { class: 'pic-toggle segs3', role: 'group', 'aria-label': L.showMe }, [['tag', L.pTag], ['figures', L.pJobs], ['crates', L.pCrates]].map(function (o) {
        return el('button', { class: 'seg', type: 'button', 'data-pic': o[0], 'aria-pressed': String(S.pic === o[0]), text: o[1], onclick: function () {
          if (S.pic === o[0]) return;
          S.pic = o[0]; S.prev = null; refresh();
        } });
      }));
      view.appendChild(toggle);
    }
    var pic = buildPicture(sh);
    view.appendChild(pic.zone);
    view.appendChild(buildPeople(sh));
    main.appendChild(sheet); main.appendChild(view);
    root.appendChild(main);
    root.appendChild(el('div', { class: 'sr-only', id: 'sr-live', 'aria-live': 'polite', 'aria-atomic': 'true', text: '' }));
    body.appendChild(root);
    window.CH.picture = pictureKind(); window.CH.tab = S.tab;
  }

  // ---------- public ----------
  function init(h) { host = h; }
  function mount(b) { body = b; }
  function touch() { S.touched = true; }
  function reset(full) { S.touched = false; S.prev = null; if (full) { S.tab = null; S.pic = 'tag'; S.ecoOpen = false; } }

  return {
    init: init, touch: touch, mount: mount, render: render, refresh: refresh, reset: reset, forecast: forecast, sentenceText: sentenceText,
    economyBlock: economyBlock, sg: sg, cpj: cpj, L: L
  };
})();
