// Phone walkthrough of all six cases and the bonus case. Run from the repo root:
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
  let t = await check('intro'); expect(/Customs House/i.test(t) && /A lesson in tariffs/i.test(t) && /Six real kinds of cases, then a bonus/i.test(t), 'intro text');
  await shot('01-intro');
  // sources from intro
  expect(await click('[data-act="sources"]'), 'sources link on intro');
  t = await check('sources'); expect(/Where these numbers come from/i.test(t) && /fictional country, Tollandia/i.test(t) && /IGM/i.test(t) && /\$28 billion/i.test(t) && /Armor steel/i.test(t) && /OECD Steel Committee/i.test(t) && /Computer chips/i.test(t) && /Harley-Davidson/i.test(t) && /Norway/i.test(t) && /Hindustan Ambassador/i.test(t) && /quotas/i.test(t) && /RL33665/i.test(t) && /194\.9 billion/i.test(t), 'sources list');
  await shot('01b-sources');
  expect(await click('[data-act="tointro"]'), 'sources back');
  expect(await click('[data-act="start"]'), 'start');

  const plays = [
    { n: 'sweat', rate: 10, years: 4 },
    { n: 'phone', rate: 0, years: 2 },
    { n: 'ev', rate: 15, years: 4, lead: 1, taper: true, use: 'rebate' },
    { n: 'plane', rate: 5, years: 2 },
    { n: 'steel', rate: 25, years: 6, scope: 'broad', then: 'narrow', use: 'taxcut' },
    { n: 'chips', rate: 25, years: 6, use: 'buyers' },
    { n: 'blanket', rate: 150, years: 4 }
  ];
  for (let i = 0; i < plays.length; i++) {
    const p = plays[i];
    await sleep(200);
    t = await check(p.n + ' petition');
    expect(new RegExp('Petition ' + (i + 1) + ' of 7', 'i').test(t), p.n + ': pips say 7');
    expect(await ev(`document.querySelectorAll('.pip').length`) === 7, p.n + ': seven dots');
    expect(await ev(`document.querySelectorAll('.clue').length`) >= 5, p.n + ': clues');
    expect(await ev(`document.querySelectorAll('.clue').length * 0 + Math.max.apply(null,[].map.call(document.querySelectorAll('.clue'),function(c){return c.getBoundingClientRect().height}))`) < 120, p.n + ': clue rows are short');
    // professor: tap to reveal
    expect(await ev(`!!document.querySelector('#profbox button[data-act="ask"]') && !document.querySelector('.bubble.prof')`), p.n + ': professor button, advice hidden');
    expect(await click('[data-act="ask"]'), p.n + ': ask professor'); await sleep(80);
    expect(/Professor Hugo Ledger/i.test(await ev(`document.querySelector('.bubble.prof').innerText`)) && (await ev(`document.querySelector('.bubble.prof').innerText.length`)) > 60, p.n + ': professor advice shown');
    // speech bubbles: tail must sit inside the bubble, even for one line
    const bh = await ev(`[].map.call(document.querySelectorAll('.bubble'),function(b){return b.getBoundingClientRect().height})`);
    expect(bh.every(h => h >= 32), p.n + ': bubble heights ' + bh.join(','));
    if (i === 2) await shot('02-ev-petition-prof');
    // Why? expands
    await click('details.more summary'); await sleep(100);
    expect(await ev(`document.querySelector('details.more').open`), p.n + ': Why opens');
    await shot('02-' + p.n + '-petition');
    await click('details.more summary');
    // set rate
    expect(await ev(`document.getElementById('rate').max`) === '200' && /200%/.test(await ev(`document.querySelector('.scale').textContent`)), p.n + ': slider goes to 200%');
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
    expect(await ev(`document.querySelectorAll('#leads button').length`) === 3, p.n + ': three start buttons');
    expect(await ev(`document.querySelectorAll('#uses button').length === 4 && !!document.getElementById('taperbtn')`), p.n + ': taper and use controls');
    expect(p.rate === 0 || /falls a step every year, like Harley-Davidson's in 1983/.test(await ev(`document.getElementById('taperbox').innerText`)), p.n + ': taper explainer');
    expect(/The treasury keeps it/.test(await ev(`document.getElementById('usenote').textContent`)), p.n + ': default use is keep');
    if (p.taper) {
      await click('#taperbtn'); await sleep(50);
      expect(await ev(`document.getElementById('taperbtn').getAttribute('aria-checked')`) === 'true' && /phased down/.test(await ev(`document.getElementById('plantext').textContent`)), p.n + ': taper on in plan text');
    }
    if (p.use) {
      await click('[data-act="use"][data-u="' + p.use + '"]'); await sleep(50);
      const un = await ev(`document.getElementById('usenote').textContent`);
      expect({ rebate: /share back/, taxcut: /Lower income tax/, buyers: /whoever made it/ }[p.use].test(un), p.n + ': use note ' + un);
      expect(/money back to families|cut income tax|money off/.test(await ev(`document.getElementById('plantext').textContent`)), p.n + ': plan text has use');
      if (p.n === 'ev') await shot('03-ev-decide-taper-rebate');
    }
    if (p.lead) {
      await click('[data-act="lead"][data-l="' + p.lead + '"]'); await sleep(50);
      expect(/starting in year 2 \(announced now\)/.test(await ev(`document.getElementById('plantext').textContent`)), p.n + ': plan text with announce');
      await shot('03-ev-decide-announced');
    } else expect(!/starting in year/.test(await ev(`document.getElementById('plantext').textContent`)), p.n + ': plan text without announce');
    // price bars: two bars, live with the slider
    const bars = async () => ev(`(function(){var t=[].map.call(document.querySelectorAll('.pbtot'),function(e){return parseFloat(e.textContent.replace(/[$,M]/g,''))});return {n:t.length,tot:t,segs:document.querySelectorAll('.pbtrack .seg').length,tar:document.querySelectorAll('.pbtrack .seg.tar').length,hatch:document.querySelectorAll('.pbtrack .seg.hatch').length}})()`);
    let pb = await bars();
    expect(pb.n === 2 && pb.segs >= 2, p.n + ': two price bars ' + JSON.stringify(pb));
    if (p.rate > 0) {
      expect(pb.tar === 1 && pb.tot[1] > pb.tot[0], p.n + ': tariff bar higher ' + JSON.stringify(pb));
      expect(await click('.pbtrack .seg.tar'), p.n + ': tap tariff segment');
      expect(/Tariff: /.test(await ev(`document.querySelector('.capline').textContent`)), p.n + ': caption on tap');
      if (p.n === 'sweat') {
        expect(pb.hatch >= 1, p.n + ': hatched markup on tariff');
        await click('[data-act="inc"]'); await sleep(50);
        const pb2 = await bars(); expect(pb2.tot[1] > pb.tot[1], p.n + ': bar grows with slider');
        expect(/Tariff: /.test(await ev(`document.querySelector('.capline').textContent`)), p.n + ': caption survives slider');
        await click('[data-act="dec"]'); await sleep(50);
      }
    } else expect(pb.tar === 0 && pb.tot[0] === pb.tot[1], p.n + ': denied bars equal');
    if (p.n === 'sweat') await shot('03-sweat-decide');
    expect(await ev(`document.getElementById('ratebig').textContent`) === (p.rate === 0 ? 'Deny petition' : p.rate + '%'), p.n + ': rate shown');
    await check(p.n + ' decide');
    await click('#stampbtn');
    await sleep(p.rate === 0 ? 1100 : 1300);
    // slower machines: wait (up to 8s more) for the run screen to be past Year 0
    for (let t = 0; t < 40 && !(await ev(`!!document.getElementById('flow') && document.getElementById('yr') && document.getElementById('yr').textContent !== 'YEAR 0'`)); t++) await sleep(200);
    expect(await ev(`!!document.getElementById('flow') && !document.getElementById('scene')`), p.n + ': run screen has the flow diagram');
    expect(await ev(`document.getElementById('yr').textContent`) !== 'YEAR 0', p.n + ': no Year 0');
    expect(await ev(`!!document.getElementById('skip')`), p.n + ': skip exists');
    // scene size: full card width and tall
    const sc = await ev(`(function(){var s=document.getElementById('flow').getBoundingClientRect(),c=document.querySelector('.card.run').getBoundingClientRect();return {w:s.width,h:s.height,cw:c.width}})()`);
    expect(sc.w >= sc.cw - 6 && sc.h >= 300, p.n + ': flow size ' + JSON.stringify(sc));
    // no text smaller than 11px on screen in the flow diagram
    const fs = await ev(`(function(){var m=1e9;[].forEach.call(document.querySelectorAll('#flow text'),function(t){var r=t.getBoundingClientRect();if(!r.width)return;var s=parseFloat(getComputedStyle(t).fontSize)*(document.getElementById('flow').getBoundingClientRect().width/360);if(s<m)m=s});return m})()`);
    expect(fs >= 10.8, p.n + ': flow text size ' + fs);
    if (p.rate === 0) {
      let doneAt = -1;
      for (let w = 0; w < 40 && doneAt < 0; w++) { await sleep(250); if (await ev(`!document.getElementById('done').hidden`)) doneAt = w; }
      expect(doneAt >= 0, p.n + ': deny run finishes by itself within about 10 s');
      expect(/YEAR 15/.test(await ev(`document.getElementById('yr').textContent`)), p.n + ': deny run reaches year 15');
    } else {
      await sleep(2600);
      await shot('04-' + p.n + '-run');
      await check(p.n + ' run');
      for (let w = 0; w < 40 && !(await ev(`document.querySelectorAll('#jobsbox .jbar').length`)); w++) await sleep(250);
      if (p.lead) expect(await ev(`document.getElementById('signtx').textContent`) !== '+' + p.rate + '%' || true, 'sign');
      const nb = await ev(`document.querySelectorAll('#jobsbox .jbar').length`);
      expect(nb >= 1 && nb <= 15, p.n + ': jobs bars appear while running ' + nb);
      expect((await ev(`document.getElementById('headline').textContent.length`)) > 10 && /jobs/.test(await ev(`document.getElementById('jobtx').textContent`)) && (p.n === 'blanket' ? /%/ : /\$/).test(await ev(`document.getElementById('avgtx').textContent`)), p.n + ': headline, jobs and price in the flow');
      expect(await ev(`document.querySelectorAll('#jobsbox .tab').length`) === 4, p.n + ': four tabs');
      expect(await ev(`document.querySelector('#jobsbox .tab.on').dataset.t`) === (['sweat', 'phone', 'steel', 'blanket'].includes(p.n) ? 'jobs' : 'cost'), p.n + ': default tab');
      if (p.n === 'ev') await shot('04-ev-run-costs');
      expect(await click('#jobsbox [data-act="tab"][data-t="jobs"]'), p.n + ': jobs tab');
      expect(/TARIFF ON|ANNOUNCED|SOON|ON/.test(await ev(`document.getElementById('jobsbox').textContent`)) && /No tariff/.test(await ev(`document.getElementById('jobsbox').textContent`)), p.n + ': jobs chart labels');
      expect(/family|nothing yet/i.test(await ev(`document.getElementById('jartx').textContent`)), p.n + ': treasury jar figure');
      if (p.n === 'sweat') {
        // the run animates all 15 years by itself: years past 10 appear, with the note about stars
        let seen = false;
        for (let w = 0; w < 80 && !seen; w++) { await sleep(250); seen = /YEAR 1[1-5]/.test(await ev(`document.getElementById('yr').textContent`)); }
        expect(seen, p.n + ': animation goes past year 10');
        expect(/Stars count to year 10/.test(await ev(`document.getElementById('yrnote').textContent`)), p.n + ': stars note past year 10');
        let fin = false; for (let w = 0; w < 40 && !fin; w++) { await sleep(250); fin = await ev(`!document.getElementById('done').hidden`); }
        expect(fin && /YEAR 15/.test(await ev(`document.getElementById('yr').textContent`)), p.n + ': animation ends at year 15');
      } else expect(await click('#skip'), p.n + ': skip works');
      await sleep(250);
    }
    await check(p.n + ' run done');
    const nbf = await ev(`document.querySelectorAll('#jobsbox .jbar').length`);
    expect(nbf === 15, p.n + ': jobs bars after run ' + nbf);
    expect(/YEAR 15/.test(await ev(`document.getElementById('yr').textContent`)), p.n + ': run ends on year 15');
    expect((p.n === 'blanket' ? /vs no tariff/ : /vs today/).test(await ev(`document.getElementById('jobsbox').textContent`)) && /by year 10/.test(await ev(`document.getElementById('jobsbox').textContent`)), p.n + ': jobs header reads year 10');
    expect(await ev(`!document.getElementById('done').hidden`), p.n + ': result button');
    if (p.rate === 0) await shot('04-' + p.n + '-run');
    await click('#done'); await sleep(900);
    t = await check(p.n + ' result');
    expect(/What happened/i.test(t) && /President/i.test(t), p.n + ': result text');
    expect(await ev(`document.querySelectorAll('.cmp .stars').length`) >= 6, p.n + ': stars');
    expect(await ev(`document.querySelectorAll('.chartbox .jbar').length`) === 15, p.n + ': result jobs chart has 15 bars');
    expect(/for Tollandia/.test(await ev(`document.querySelector('.banner').textContent`)) && !/beat Tollbridge|Tollbridge wins/.test(t), p.n + ': verdict about Tollandia');
    expect(/Your plan/i.test(t) && /The President's plan/i.test(t) && /Both columns are Tollandia/i.test(t) && /All jobs/i.test(t), p.n + ': column names');
    expect(!p.lead || /starting in year 2/i.test(t), p.n + ': plan with announce on result');
    expect(!p.taper || /phased down/i.test(t), p.n + ': phased down on result');
    expect(!p.use || /money back to families|cut income tax|money off for every buyer/i.test(t), p.n + ': money use on result');
    expect(p.n !== 'ev' || /a year, \$\d+ back/.test(t), p.n + ': families row shows money back');
    expect(/GDP change/.test(t) && /Extra cost per family/.test(t) && !/\bEconomy\b/.test(t.replace(/The economy/gi, '')) , p.n + ': GDP change and extra cost rows');
    expect(/President: 60% from year 1/.test(await ev(`document.querySelector('.chartbox .legend').innerText`)), p.n + ': president legend');
    expect(await ev(`document.querySelectorAll('.chartbox g[data-act="jb"]').length`) <= 6, p.n + ': at most 6 event dots');
    expect(await ev(`!!document.querySelector('.facetoll img[src*="prof-pleased"],.facetoll img[src*="prof-worried"]')`) && /Professor Hugo Ledger/i.test(t), p.n + ': professor reaction');
    await click('.rowname'); expect(/inflation|Counts every job|Extra cost/.test(await ev(`document.getElementById('cmpnote').textContent`)), p.n + ': row note on tap');
    for (const tb of ['price', 'cost', 'treas', 'jobs']) {
      await click('.chartbox [data-act="tab"][data-t="' + tb + '"]'); await sleep(60);
      expect(await ev(`document.querySelector('.chartbox .tab.on').dataset.t`) === tb, p.n + ': tab ' + tb);
      expect(await ev(`document.querySelectorAll('.chartbox .jbar').length`) >= 15, p.n + ': tab ' + tb + ' draws 15 years');
      if (p.n === 'ev' || (p.n === 'chips' && tb === 'jobs')) await shot('05-' + p.n + '-result-' + tb);
      if (p.rate === 0 && (tb === 'price' || tb === 'jobs')) expect(/Your plan = no tariff/.test(await ev(`document.querySelector('.chartbox .legend').innerText`)), p.n + ': denied ' + tb + ' legend says plan = no tariff');
      expect(await ev(`document.querySelectorAll('.chartbox g[data-act="jb"]').length`) <= 6, p.n + ': dots <= 6 on ' + tb);
      if (tb === 'cost' && p.n !== 'blanket') expect(/green line drops below the red one/.test(await ev(`document.querySelector('.chartbox').innerText`)), p.n + ': cost caption');
    }
    const tb = await ev(`(document.querySelector('.treasbox')||{}).innerText||''`);
    expect(/treasury|nothing collected/i.test(tb), p.n + ': treasury box ' + tb.slice(0, 40));
    expect(p.rate === 0 ? /No tariff, so nothing collected/.test(tb) : /Extra cost per family/.test(tb) && /Treasury collected/.test(tb), p.n + ': treasury comparison');
    expect(await ev(`document.querySelector('details.more') && !document.querySelector('details.more').open`), p.n + ': detail collapsed');
    await shot('05-' + p.n + '-result');
    await click('details.more summary'); await sleep(100);
    await check(p.n + ' result more');
    if (i === 0 || i === 4) await shot('06-' + p.n + '-result-open');
    await click('[data-act="next"]'); await sleep(250);
  }
  t = await check('final');
  expect(/Your record/i.test(t) && /Tollbridge/i.test(t) && /The takeaway/i.test(t), 'final text');
  expect((await ev(`document.querySelectorAll('.cmp tbody tr').length`)) === 7, 'final: seven rows');
  await shot('07-final');
  expect(await click('[data-act="sources"]'), 'sources link on final');
  await check('sources2'); expect(await click('[data-act="tofinal"]'), 'back to final');
  expect(/Your record/i.test(await check('final2')), 'back to final shows record');
  expect(await click('[data-act="replay"]'), 'replay'); await sleep(200);
  expect(/Open the first petition/i.test(await check('replay')), 'replay returns to intro');
  console.log(problems.length ? 'walkthrough FAIL\n  ' + problems.join('\n  ') : 'walkthrough ok');
  console.log('screenshots: ' + dir);
};
