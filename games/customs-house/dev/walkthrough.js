// Phone walkthrough of all six cases. Run from the repo root:
//   MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js
// Optional: SHOTS=/some/folder (default: <tmp>/customs-house-shots). Prints "walkthrough ok" or "walkthrough FAIL ...".
const fs = require('fs'), os = require('os'), path = require('path');
const dir = process.env.SHOTS || path.join(os.tmpdir(), 'customs-house-shots');
fs.mkdirSync(dir, { recursive: true });
const problems = [];
const BAD = /NaN|undefined|Infinity|(^|[\s(])-0([\s%).,]|$)|\[object/;

module.exports = async (api) => {
  const ev = api.eval, sleep = api.sleep;
  const click = (sel) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e||e.hidden)return false;e.click();return true})()`);
  async function check(label) {
    const r = await ev(`(function(){var t=document.body.innerText,sw=document.documentElement.scrollWidth,iw=window.innerWidth;
      var small=[].slice.call(document.querySelectorAll('button,summary,a.backlink')).filter(function(b){var r=b.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<43.5&&!b.closest('[hidden]')}).map(function(b){return (b.textContent||'').slice(0,20)+':'+Math.round(b.getBoundingClientRect().height)});
      return {t:t,sw:sw,iw:iw,small:small}})()`);
    if (!r) { problems.push(label + ': no page'); return; }
    if (r.sw > r.iw + 1) problems.push(label + ': horizontal scroll ' + r.sw + ' > ' + r.iw);
    if (BAD.test(r.t)) problems.push(label + ': bad text ' + (r.t.match(BAD) || [])[0]);
    if (/prototype/i.test(r.t)) problems.push(label + ': prototype');
    if (/\bhome\b/i.test(r.t)) problems.push(label + ': home');
    if (r.small.length) problems.push(label + ': small tap targets ' + r.small.join(', '));
    return r.t;
  }
  const shot = (n) => api.shot(path.join(dir, n + '.png'));
  const expect = (cond, msg) => { if (!cond) problems.push(msg); };

  await sleep(300);
  let t = await check('intro'); expect(/Customs House/i.test(t) && /A lesson in tariffs/i.test(t) && /Six real kinds of cases/i.test(t), 'intro text');
  await shot('01-intro');
  // sources from intro
  expect(await click('[data-act="sources"]'), 'sources link on intro');
  t = await check('sources'); expect(/Where these numbers come from/i.test(t) && /fictional country, Tollandia/i.test(t) && /IGM/i.test(t) && /\$28 billion/i.test(t) && /Armor steel/i.test(t) && /Computer chips/i.test(t), 'sources list');
  await shot('01b-sources');
  expect(await click('[data-act="tointro"]'), 'sources back');
  expect(await click('[data-act="start"]'), 'start');

  const plays = [
    { n: 'sweat', rate: 10, years: 4 },
    { n: 'phone', rate: 0, years: 2 },
    { n: 'ev', rate: 15, years: 4 },
    { n: 'plane', rate: 5, years: 2 },
    { n: 'steel', rate: 25, years: 6, scope: 'broad', then: 'narrow' },
    { n: 'chips', rate: 25, years: 6 }
  ];
  for (let i = 0; i < plays.length; i++) {
    const p = plays[i];
    await sleep(200);
    t = await check(p.n + ' petition');
    expect(new RegExp('Petition ' + (i + 1) + ' of 6', 'i').test(t), p.n + ': pips say 6');
    expect(await ev(`document.querySelectorAll('.pip').length`) === 6, p.n + ': six dots');
    expect(await ev(`document.querySelectorAll('.clue').length`) >= 5, p.n + ': clues');
    expect(await ev(`document.querySelectorAll('.clue').length * 0 + Math.max.apply(null,[].map.call(document.querySelectorAll('.clue'),function(c){return c.getBoundingClientRect().height}))`) < 120, p.n + ': clue rows are short');
    // Why? expands
    await click('details.more summary'); await sleep(100);
    expect(await ev(`document.querySelector('details.more').open`), p.n + ': Why opens');
    await shot('02-' + p.n + '-petition');
    await click('details.more summary');
    // set rate
    let cur = 20;
    while (cur < p.rate) { await click('[data-act="inc"]'); cur += 5; }
    while (cur > p.rate) { await click('[data-act="dec"]'); cur -= 5; }
    if (p.rate > 0) await click('[data-act="yr"][data-y="' + p.years + '"]');
    if (p.scope) {
      expect(await ev(`!!document.querySelector('[data-act="scope"][data-s="broad"]')`), 'scope toggle on steel');
      await click('[data-act="scope"][data-s="' + p.scope + '"]'); await sleep(50);
      expect(/steel users|car plants/i.test(await ev(`document.querySelector('.preview').innerText`)), 'broad scope note');
      await shot('03-steel-broad-decide');
      await click('[data-act="scope"][data-s="' + p.then + '"]');
    } else expect(await ev(`!document.querySelector('[data-act="scope"]')`), p.n + ': no scope toggle');
    expect(await ev(`document.getElementById('ratebig').textContent`) === (p.rate === 0 ? 'Deny petition' : p.rate + '%'), p.n + ': rate shown');
    await check(p.n + ' decide');
    await click('#stampbtn');
    await sleep(p.rate === 0 ? 1100 : 1300);
    expect(await ev(`!!document.getElementById('scene')`), p.n + ': run screen');
    expect(await ev(`document.getElementById('yr').textContent`) !== 'YEAR 0', p.n + ': no Year 0');
    expect(await ev(`!!document.getElementById('skip')`), p.n + ': skip exists');
    // scene size: full card width and tall
    const sc = await ev(`(function(){var s=document.getElementById('scene').getBoundingClientRect(),c=document.querySelector('.card.run').getBoundingClientRect();return {w:s.width,h:s.height,cw:c.width}})()`);
    expect(sc.w >= sc.cw - 6 && sc.h >= 300, p.n + ': scene size ' + JSON.stringify(sc));
    if (p.rate === 0) {
      await sleep(2100);
      expect(await ev(`!document.getElementById('done').hidden`), p.n + ': deny run finished in about 3 seconds');
    } else {
      await sleep(2600);
      await shot('04-' + p.n + '-run');
      await check(p.n + ' run');
      expect(await click('#skip'), p.n + ': skip works');
      await sleep(250);
    }
    await check(p.n + ' run done');
    expect(await ev(`!document.getElementById('done').hidden`), p.n + ': result button');
    if (p.rate === 0) await shot('04-' + p.n + '-run');
    await click('#done'); await sleep(900);
    t = await check(p.n + ' result');
    expect(/What happened/i.test(t) && /Tollbridge/i.test(t), p.n + ': result text');
    expect(await ev(`document.querySelectorAll('.cmp .stars').length`) >= 6, p.n + ': stars');
    expect(await ev(`document.querySelector('details.more') && !document.querySelector('details.more').open`), p.n + ': detail collapsed');
    await shot('05-' + p.n + '-result');
    await click('details.more summary'); await sleep(100);
    await check(p.n + ' result more');
    if (i === 0 || i === 4) await shot('06-' + p.n + '-result-open');
    await click('[data-act="next"]'); await sleep(250);
  }
  t = await check('final');
  expect(/Your record/i.test(t) && /Tollbridge/i.test(t) && /The takeaway/i.test(t), 'final text');
  expect((await ev(`document.querySelectorAll('.cmp tbody tr').length`)) === 6, 'final: six rows');
  await shot('07-final');
  expect(await click('[data-act="sources"]'), 'sources link on final');
  await check('sources2'); expect(await click('[data-act="tofinal"]'), 'back to final');
  expect(/Your record/i.test(await check('final2')), 'back to final shows record');
  expect(await click('[data-act="replay"]'), 'replay'); await sleep(200);
  expect(/Open the first petition/i.test(await check('replay')), 'replay returns to intro');
  console.log(problems.length ? 'walkthrough FAIL\n  ' + problems.join('\n  ') : 'walkthrough ok');
  console.log('screenshots: ' + dir);
};
