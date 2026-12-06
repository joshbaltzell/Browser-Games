// Customs House: number formatting and small DOM builders. Loads in Node (no DOM touched at load time).
var UI = (function () {
  'use strict';

  function fin(n) { return typeof n === 'number' && isFinite(n); }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // $1,120  -$80  $0 (never -$0)  and an em dash for anything that is not a finite number
  function money(n) {
    if (!fin(n)) return '—';
    var r = Math.round(n);
    if (r === 0) return '$0';
    return (r < 0 ? '-' : '') + '$' + commas(Math.abs(r));
  }
  function moneySigned(n) {
    if (!fin(n)) return '—';
    var r = Math.round(n);
    if (r === 0) return '$0';
    return (r < 0 ? '-' : '+') + '$' + commas(Math.abs(r));
  }
  function billions(n) {
    if (!fin(n)) return '—';
    var s = Math.abs(n).toFixed(1);
    if (s === '0.0') return '$0.0B';
    return (n < 0 ? '-' : '') + '$' + s + 'B';
  }
  // thousands of jobs -> 61,300
  function jobs(k) {
    if (!fin(k)) return '—';
    return commas(Math.round(Math.abs(k) * 1000));
  }
  function jobsSigned(k) {
    if (!fin(k)) return '—';
    var r = Math.round(k * 1000);
    if (r === 0) return '0';
    return (r < 0 ? '-' : '+') + commas(Math.abs(r));
  }
  function pct(n, digits) {
    if (!fin(n)) return '—';
    var d = digits == null ? 1 : digits, s = Math.abs(n).toFixed(d);
    if (+s === 0) return (0).toFixed(d) + '%';
    return (n < 0 ? '-' : '') + s + '%';
  }
  function pctSigned(n, digits) {
    if (!fin(n)) return '—';
    var d = digits == null ? 0 : digits, s = Math.abs(n).toFixed(d);
    if (+s === 0) return (0).toFixed(d) + '%';
    return (n < 0 ? '-' : '+') + s + '%';
  }
  function fill(str, obj) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return obj && obj[k] != null ? obj[k] : ''; });
  }

  // el('div', {class:'x', text:'hi', onclick:fn, 'data-a':1}, [child, 'text', null])
  function el(tag, attrs, children) {
    var e = document.createElement(tag), k, v;
    attrs = attrs || {};
    for (k in attrs) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k === 'class') e.className = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else e.setAttribute(k, v);
    }
    (function add(list) {
      if (list == null) return;
      if (!Array.isArray(list)) list = [list];
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) add(c);
        else e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
      });
    })(children);
    return e;
  }

  // An image in a fixed aspect-ratio box. If the file is missing the box keeps its size.
  function img(src, alt, cls) {
    var box = el('div', { class: 'imgbox ' + (cls || '') });
    var im = el('img', { src: src, alt: alt || '', draggable: 'false' });
    im.addEventListener('error', function () { im.style.visibility = 'hidden'; box.classList.add('missing'); });
    im.addEventListener('load', function () { im.style.visibility = ''; box.classList.remove('missing'); });
    box.appendChild(im);
    return box;
  }

  // small rubber-stamp label for statuses and grades
  function mark(text, tone, cls) {
    return el('span', { class: 'stamp ' + (tone || 'oxblood') + ' ' + (cls || ''), text: text });
  }
  // promise stamp: kind is kept | partly | broken | untried. The kind always comes from Promises.
  var STAMP_TONE = { kept: 'green', partly: 'mustard', broken: 'oxblood', untried: 'slate' };
  function stamp(kind, text) {
    if (typeof document === 'undefined') return null;
    return el('span', { class: 'stamp pstamp ' + (STAMP_TONE[kind] || 'slate'), 'data-stamp': kind, text: text });
  }

  return { money: money, moneySigned: moneySigned, billions: billions, jobs: jobs, jobsSigned: jobsSigned,
    pct: pct, pctSigned: pctSigned, fill: fill, el: el, img: img, mark: mark, stamp: stamp };
})();
if (typeof module !== 'undefined') module.exports = UI;
