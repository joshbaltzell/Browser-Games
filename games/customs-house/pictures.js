// Customs House: picture data and SVG strings (crates, figures, price tag, sentence, envelope). Pure, no DOM.
var Pic = (function () {
  var P = (typeof PARAMS !== 'undefined') ? PARAMS : require('./params.js');
  var PT = P.PASS_THROUGH;

  // Finite number with no negative zero.
  function cl(x) { return (typeof x === 'number' && isFinite(x)) ? x + 0 : 0; }
  function rd(x, n) { var f = Math.pow(10, n || 0); return cl(Math.round(cl(x) * f) / f); }
  // Coordinates: never negative-looking, never longer than 1 decimal.
  function c(x) { return String(rd(Math.max(0, x), 1)); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lab(L, k, d) { return (L && L[k] !== undefined && L[k] !== null && L[k] !== '') ? L[k] : d; }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function money(v) {
    v = cl(v);
    var a = Math.abs(v), s = a < 100 ? a.toFixed(2) : commas(String(Math.round(a)));
    if (/^0\.00$/.test(s) || s === '0') return '$0';
    return (v < 0 ? 'minus $' : '$') + s;
  }
  function pk(r, k) { return r.actual.prod[k]; }

  // ---- crates ----
  function split(q) {
    var raw = [q[0] * P.CRATES, q[1] * P.CRATES, q[2] * P.CRATES];
    var total = Math.round(raw[0] + raw[1] + raw[2]);
    var out = raw.map(function (x) { return Math.floor(x + 1e-9); });
    var left = total - out[0] - out[1] - out[2];
    var order = [0, 1, 2].sort(function (a, b) {
      var ra = raw[a] - out[a], rb = raw[b] - out[b];
      return rb - ra || a - b;
    });
    for (var i = 0; left > 0 && i < 3; i++, left--) out[order[i]] += 1;
    return { east: out[0], other: out[1], home: out[2], total: out[0] + out[1] + out[2] };
  }
  function crates(report, key) {
    var a = pk(report, key), b = report.noTariff.prod[key];
    var now = split([a.qE, a.qO, a.qD]), was = split([b.qE, b.qO, b.qD]);
    now.was = was;
    return now;
  }

  // ---- figures ----
  var FIG_KEYS = ['steel', 'cars', 'electronics', 'clothing', 'farm', 'shop'];
  function figures(report, keys) {
    var rows = [];
    (keys || FIG_KEYS).forEach(function (k) {
      var j = (k === 'shop') ? report.economy.shopJobs : report.effect.jobs[k];
      j = cl(j) * 1000;
      if (Math.abs(j) < P.FIGURE_UNIT / 2) return;
      rows.push({ key: k, jobs: j, count: 0, sign: j > 0 ? 1 : -1 });
    });
    var crowd = rows.some(function (r) { return Math.round(Math.abs(r.jobs) / P.FIGURE_UNIT) > P.FIGURE_MAX; });
    var unit = crowd ? P.CROWD_UNIT : P.FIGURE_UNIT;
    rows.forEach(function (r) { r.count = Math.max(1, Math.round(Math.abs(r.jobs) / unit)); });
    return { unit: unit, crowd: crowd, rows: rows };
  }

  // ---- tag ----
  function tag(report, key) {
    var a = pk(report, key), n = report.noTariff.prod[key];
    var was = P.ITEMS[key].price, now = was * a.Pc, extra = cl(now - was);
    if (Math.abs(extra) < 1e-12) extra = 0;
    var w = [PT * a.revenue, Math.max(0, a.domExtra - n.domExtra), a.wasted].map(function (x) { return Math.max(0, cl(x)); });
    var sum = w[0] + w[1] + w[2];
    var parts = { treasury: 0, factories: 0, lost: 0 };
    if (sum > 0 && extra > 0) {
      parts.treasury = extra * w[0] / sum; parts.factories = extra * w[1] / sum; parts.lost = extra * w[2] / sum;
    }
    return { was: was, now: cl(now), extra: extra, parts: parts, foreign: cl(parts.treasury * (1 - PT) / PT) };
  }

  // ---- sentence / envelope ----
  function sentence(report, key) {
    var cost = rd(report.effect.prodCost[key] / 10) * 10;
    var jobs = rd(cl(report.effect.jobs[key]) * 1000 / 10) * 10;
    var cr = crates(report, key);
    var pol = report.policy && report.policy[key];
    return {
      none: Math.abs(cost) < 5 && Math.abs(jobs) < 50,
      cost: cl(cost), jobs: cl(jobs),
      moved: !!(pol && pol.extra > 0 && cr.other > cr.was.other)
    };
  }
  function envelope(report, hk) {
    var h = report.households[hk];
    var tariff = cl(h.tariffPart), rebate = cl(report.economy.returned), net = cl(tariff - rebate);
    return { income: h.income, tariff: tariff, rebate: rebate, net: net, pct: cl(net / h.income * 100) };
  }

  // ---- svg ----
  var INK = '#1D1A16', PAPER = '#F3E9D2', PAPER_D = '#E6D6B0', RED = '#8E2A22', GREEN = '#2F5D46', MUSTARD = '#D9A436', SLATE = '#3B4652';
  var FONT = 'font-family="Courier Prime, Courier New, monospace"';

  function svgOpen(w, h, aria) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + c(w) + ' ' + c(h) + '" role="img" aria-label="' + esc(aria) + '" preserveAspectRatio="xMidYMid meet" style="max-width:100%;height:auto">';
  }
  function text(x, y, s, size, anchor, fill, weight) {
    return '<text x="' + c(x) + '" y="' + c(y) + '" font-size="' + size + '" text-anchor="' + (anchor || 'start') + '" fill="' + (fill || INK) + '"' + (weight ? ' font-weight="' + weight + '"' : '') + ' ' + FONT + '>' + esc(s) + '</text>';
  }

  function svgCrates(d, L) {
    var names = { east: lab(L, 'east', 'Eastmark'), other: lab(L, 'other', 'Other countries'), home: lab(L, 'home', 'Tollandia') };
    var W = 360, H = 214, pitch = 24, size = 21, gap = 18, x0 = 18, y0 = 40;
    var aria = lab(L, 'title', 'Of every ' + d.total + ' bought') + ': ' + d.east + ' from ' + names.east + ', ' + d.other + ' from ' + names.other + ', ' + d.home + ' from ' + names.home + '.';
    var s = svgOpen(W, H, aria);
    s += '<defs>' +
      '<pattern id="pc-east" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="' + PAPER + '"/><rect width="3" height="6" fill="' + RED + '"/></pattern>' +
      '<pattern id="pc-other" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="' + MUSTARD + '"/><circle cx="3" cy="3" r="1.6" fill="' + INK + '"/></pattern>' +
      '</defs>';
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="' + PAPER + '"/>';
    s += text(W / 2, 20, lab(L, 'title', 'Of every ' + d.total + ' bought'), 13, 'middle', INK, 'bold');
    [['east', 'url(#pc-east)', RED], ['other', 'url(#pc-other)', INK], ['home', GREEN, INK]].forEach(function (o, si) {
      var origin = o[0], fill = o[1], stroke = o[2], n = d[origin], was = d.was ? d.was[origin] : n;
      var sx = x0 + si * (4 * pitch + gap);
      for (var i = 0; i < 20; i++) {
        var col = i % 4, row = Math.floor(i / 4);
        var x = sx + col * pitch, y = y0 + (4 - row) * pitch;
        if (i < n) {
          s += '<rect data-origin="' + origin + '"' + (i >= was ? ' data-new="1"' : '') + ' x="' + c(x) + '" y="' + c(y) + '" width="' + size + '" height="' + size + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>';
        } else {
          s += '<rect class="slot" x="' + c(x) + '" y="' + c(y) + '" width="' + size + '" height="' + size + '" fill="none" stroke="' + SLATE + '" stroke-width="0.8" stroke-dasharray="2 2" opacity="0.5"/>';
        }
      }
      s += text(sx + 2 * pitch - 1.5, y0 + 5 * pitch + 16, names[origin], 11, 'middle', INK, 'bold');
      s += text(sx + 2 * pitch - 1.5, y0 + 5 * pitch + 30, String(n), 14, 'middle', INK, 'bold');
    });
    return s + '</svg>';
  }

  function figGlyph(x, y, color, crowd, flip) {
    var g = '<g fill="' + color + '" transform="translate(' + c(x + (flip ? 12 : 0)) + ' ' + c(y) + ')' + (flip ? ' scale(-1 1)' : '') + '">';
    if (crowd) {
      g += '<circle cx="3" cy="5" r="2.6"/><circle cx="9" cy="5" r="2.6"/><circle cx="6" cy="3.2" r="2.8"/>' +
        '<path d="M0 22 L1 11 Q3 8 5 11 L6 9 L7 11 Q9 8 11 11 L12 22 Z"/>';
    } else {
      g += '<circle cx="6" cy="3.5" r="3.2"/><path d="M1.5 22 L2.5 10 Q6 7 9.5 10 L10.5 22 Z"/>';
    }
    return g + '</g>';
  }
  function svgFigures(d, L) {
    var W = 360, perLine = 24, pitch = 14, lineH = 26, head = 20, MAXDRAW = 120;
    var unitTxt = d.crowd ? lab(L, 'unitCrowd', '1 crowd = ' + commas(d.unit) + ' jobs') : lab(L, 'unit', '1 figure = ' + commas(d.unit) + ' jobs');
    if (!d.rows.length) {
      var e = svgOpen(W, 70, lab(L, 'none', 'No noticeable change in jobs.'));
      e += '<rect x="0" y="0" width="' + W + '" height="70" fill="' + PAPER + '"/>';
      return e + text(W / 2, 40, lab(L, 'none', 'No noticeable change in jobs.'), 13, 'middle', INK) + '</svg>';
    }
    var y = 6, body = '', aria = [];
    d.rows.forEach(function (r) {
      var name = lab(L, r.key, r.key), n = Math.min(r.count, MAXDRAW), lines = Math.ceil(n / perLine);
      var col = r.sign > 0 ? GREEN : RED;
      var jobsTxt = commas(Math.round(Math.abs(r.jobs) / 10) * 10);
      var verb = r.sign > 0 ? lab(L, 'gain', 'gained') : lab(L, 'loss', 'lost');
      aria.push(jobsTxt + ' ' + name + ' jobs ' + verb);
      body += '<g data-key="' + esc(r.key) + '" data-sign="' + r.sign + '">';
      body += text(8, y + 12, name + ': ' + (r.sign > 0 ? '+' : 'minus ') + jobsTxt + ' ' + verb, 12, 'start', col, 'bold');
      for (var i = 0; i < n; i++) {
        body += figGlyph(8 + (i % perLine) * pitch, y + head + Math.floor(i / perLine) * lineH, col, d.crowd, r.sign < 0);
      }
      body += '</g>';
      y += head + lines * lineH + 8;
    });
    var H = y + 18;
    var s = svgOpen(W, H, aria.join('; ') + '. ' + unitTxt + '.');
    s += '<rect x="0" y="0" width="' + W + '" height="' + c(H) + '" fill="' + PAPER + '"/>' + body;
    s += text(W - 8, H - 5, unitTxt, 11, 'end', SLATE);
    return s + '</svg>';
  }

  function svgTag(d, L, itemImage) {
    var W = 300, H = 464;
    var item = lab(L, 'item', 'item');
    var aria = item + ': was ' + money(d.was) + ', now ' + money(d.now) + '. The extra ' + money(d.extra) + ' goes ' + money(d.parts.treasury) + ' to the treasury, ' + money(d.parts.factories) + ' to Tollandia factories, ' + money(d.parts.lost) + ' lost to nobody. The foreign seller paid ' + money(d.foreign) + '.';
    var s = svgOpen(W, H, aria);
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="' + PAPER + '"/>';
    // luggage tag body: clipped top corners
    s += '<path d="M60 8 L220 8 L250 40 L250 458 L50 458 L50 40 Z" fill="' + PAPER_D + '" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<circle cx="150" cy="30" r="9" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="2"/>';
    s += '<path d="M150 21 Q175 4 195 14" fill="none" stroke="' + SLATE + '" stroke-width="2"/>';
    // item image
    if (itemImage) s += '<image href="' + esc(itemImage) + '" x="90" y="48" width="120" height="84" preserveAspectRatio="xMidYMid meet"/>';
    else s += '<rect x="90" y="48" width="120" height="84" fill="' + PAPER + '" stroke="' + SLATE + '" stroke-width="1" stroke-dasharray="3 3"/>';
    s += text(150, 148, item, 13, 'middle', INK, 'bold');
    s += text(150, 172, lab(L, 'was', 'Was') + ' ' + money(d.was), 13, 'middle', SLATE);
    s += text(150, 200, lab(L, 'now', 'Now') + ' ' + money(d.now), 22, 'middle', d.extra > 0 ? RED : INK, 'bold');
    if (d.extra > 0) s += '<line x1="108" y1="168" x2="192" y2="168" stroke="' + SLATE + '" stroke-width="1.5"/>';
    // bands: label on its own line, bar below with the amount to its right; width is the share of the extra
    var bands = [['treasury', lab(L, 'treasury', 'Treasury'), GREEN], ['factories', lab(L, 'factories', 'Tollandia factories'), MUSTARD], ['lost', lab(L, 'lost', 'Lost: nobody gets it'), SLATE]];
    var bx = 62, bw = 104, by = 218;
    bands.forEach(function (b, i) {
      var v = d.parts[b[0]], share = d.extra > 0 ? v / d.extra : 0, y = by + i * 50;
      s += text(bx, y + 13, b[1], 13, 'start', INK);
      s += '<rect x="' + bx + '" y="' + (y + 20) + '" width="' + bw + '" height="16" fill="none" stroke="' + SLATE + '" stroke-width="0.8"/>';
      if (share > 0) s += '<rect data-part="' + b[0] + '" x="' + bx + '" y="' + (y + 20) + '" width="' + c(Math.max(2, bw * share)) + '" height="16" fill="' + b[2] + '"/>';
      s += text(bx + bw + 8, y + 33, money(v), 13, 'start', INK, 'bold');
    });
    // torn-off corner for what the foreign seller paid, label to its left
    if (d.foreign > 0) {
      s += '<path data-part="foreign" d="M204 394 L266 382 L258 402 L268 414 L256 424 L262 454 L198 454 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="4 2"/>';
      s += text(230, 428, money(d.foreign), 13, 'middle', PAPER, 'bold');
      var fl = String(lab(L, 'foreign', 'Eastmark paid this')), cut = fl.lastIndexOf(' ');
      if (cut < 0) s += text(192, 430, fl, 13, 'end', INK, 'bold');
      else { s += text(192, 418, fl.slice(0, cut), 13, 'end', INK, 'bold'); s += text(192, 434, fl.slice(cut + 1), 13, 'end', INK, 'bold'); }
    }
    return s + '</svg>';
  }

  return {
    crates: crates, figures: figures, tag: tag, sentence: sentence, envelope: envelope,
    svgCrates: svgCrates, svgFigures: svgFigures, svgTag: svgTag,
    money: money
  };
})();
if (typeof module !== 'undefined') module.exports = Pic;
