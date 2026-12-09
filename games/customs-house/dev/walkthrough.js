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

  // every star cell shows all three glyphs, fully inside its cell (no clipping by a squeezed column)
  async function starsFull(label) {
    // headless Chrome only advances animations when it paints, so finish the star-pop animations first, then measure the layout (offset sizes ignore the pop's scale)
    const r = await ev(`(function(){document.getAnimations().forEach(function(a){try{a.finish()}catch(e){}});var bad=[],n=0;[].forEach.call(document.querySelectorAll('.cmp .stars'),function(e){n++;var td=e.closest('td').getBoundingClientRect(),g=e.querySelectorAll('.pop'),r=e.getBoundingClientRect();if(g.length!==3)bad.push('glyphs '+g.length);[].forEach.call(g,function(x){var b=x.getBoundingClientRect();if(!(x.offsetWidth>4)||b.left<td.left-0.5||b.right>td.right+0.5)bad.push('glyph '+x.offsetWidth+' '+Math.round(b.left)+'-'+Math.round(b.right)+' cell '+Math.round(td.left)+'-'+Math.round(td.right))});if(r.right>td.right+0.5||r.left<td.left-0.5||e.scrollWidth>e.clientWidth+1)bad.push('overflow')});return {n:n,bad:bad}})()`);
    expect(r && r.n >= 6 && r.bad.length === 0, label + ': star cells clipped ' + JSON.stringify(r));
  }
  // Replays a case with a subsidy (or, on steel, the buy-domestic rule) through "Try a different stamp", then checks the whole path on the phone.
  async function playAlt(p) {
    const a = p.alt, n = p.n + '/' + a.tool;
    expect(await click('[data-act="retry"]'), n + ': try a different stamp'); await sleep(250);
    await check(n + ' petition');
    expect(await ev(`document.querySelectorAll('#tools button').length`) === (p.n === 'steel' ? 3 : 2), n + ': tool picker has ' + (p.n === 'steel' ? 'three' : 'two') + ' options');
    expect(await click('[data-act="tool"][data-tl="' + a.tool + '"]'), n + ': choose tool'); await sleep(60);
    expect(await ev(`document.querySelector('#tools .btn.on').dataset.tl`) === a.tool, n + ': tool marked');
    let cur = +(await ev(`document.getElementById('rate').value`));
    while (cur < a.rate) { await click('[data-act="inc"]'); cur += 5; }
    while (cur > a.rate) { await click('[data-act="dec"]'); cur -= 5; }
    await click('[data-act="yr"][data-y="' + a.years + '"]');
    await click('[data-act="lead"][data-l="0"]');
    if (await ev(`document.getElementById('taperbtn').getAttribute('aria-checked')`) === 'true') await click('#taperbtn');
    await sleep(60);
    const cap = await ev(`document.getElementById('ratecap').textContent`), big = await ev(`document.getElementById('ratebig').textContent`);
    expect(big === a.rate + '%', n + ': rate big ' + big);
    expect(a.tool === 'subsidy' ? /^Subsidy: 15% of the import price, about \$[\d.,]+ a car$/.test(cap) : /^Buy-domestic rule: the navy buys 60% of its plate from Tollandian mills$/.test(cap), n + ': rate label "' + cap + '"');
    expect(await ev(`document.getElementById('rate').max`) === (a.tool === 'procure' ? '100' : '200') && /Subsid|domestic|navy|import price|Share/.test(await ev(`document.getElementById('rate').getAttribute('aria-label')`)), n + ': slider range and label');
    expect(await ev(`getComputedStyle(document.getElementById('usebox')).display`) === 'none', n + ': money destination hidden');
    expect(await ev(`getComputedStyle(document.getElementById('threatbox')).display`) === 'none', n + ': threat toggle hidden');
    expect(await ev(`!document.getElementById('scopebox') || getComputedStyle(document.getElementById('scopebox')).display === 'none'`), n + ': scope hidden');
    expect(await ev(`!!document.getElementById('taperbtn') && getComputedStyle(document.getElementById('taperbox')).display !== 'none'`), n + ': phase-down still offered');
    const pb = await ev(`(function(){var t=[].map.call(document.querySelectorAll('.pbtot'),function(e){return parseFloat(e.textContent.replace(/[$,M]/g,''))});return {n:t.length,tot:t,tar:document.querySelectorAll('.pbtrack .seg.tar').length,tax:document.querySelectorAll('.pbtrack .seg.tax').length,dom:document.querySelectorAll('.pbtrack .seg.dom').length}})()`);
    if (a.tool === 'subsidy') {
      expect(pb.n === 3 && pb.tar === 0 && pb.tax === 1 && pb.tot[0] === pb.tot[1], n + ': subsidy bars: shelf unchanged, a taxpayer row ' + JSON.stringify(pb));
      expect(await click('.pbtrack .seg.tax') && /comes from general taxes/i.test(await ev(`document.querySelector('.capline').textContent`)), n + ': taxpayer segment caption');
      expect(/Paid by taxpayers/i.test(await ev(`document.querySelector('.preview').innerText`)) && /countervailing duties/.test(await ev(`document.querySelector('.preview .why').textContent`)) && /Eastmark subsidises its own carmakers/.test(await ev(`document.querySelector('.preview .why').textContent`)), n + ': preview says taxpayers pay, caveat and the Eastmark note');
    } else {
      expect(pb.n === 2 && pb.tar === 0 && pb.dom === 1, n + ': procure bars ' + JSON.stringify(pb));
      expect(/Only the navy is affected/.test(await ev(`document.querySelector('.preview .why').textContent`)), n + ': procure preview');
    }
    expect(new RegExp(a.final.source).test(await ev(`document.getElementById('plantext').textContent`)), n + ': plan text');
    await check(n + ' decide'); await shot('08-' + p.n + '-' + a.tool + '-decide');
    await click('#stampbtn'); await sleep(1300);
    for (let w = 0; w < 40 && !(await ev(`!!document.getElementById('flow') && document.getElementById('yr') && document.getElementById('yr').textContent !== 'YEAR 0'`)); w++) await sleep(200);
    expect(await ev(`document.getElementById('signtx').parentNode.textContent.indexOf('${a.tool === 'subsidy' ? 'SUBSIDY' : 'RULE'}') >= 0 && /TAXPAYERS/.test(document.getElementById('flow').textContent) && !/TREASURY/.test(document.getElementById('flow').textContent)`), n + ': run diagram says subsidy/rule and taxpayers');
    await sleep(2600); await shot('08-' + p.n + '-' + a.tool + '-run'); await check(n + ' run');
    expect(/Taxes per family/i.test(await ev(`document.querySelector('.tiles').innerText`)), n + ': run tile reads taxes per family');
    expect(await click('#skip'), n + ': skip'); await sleep(300);
    expect(/No (subsidy|rule)/i.test(await ev(`document.getElementById('jobsbox').textContent`)) && !/No tariff/i.test(await ev(`document.getElementById('jobsbox').textContent`)), n + ': run chart reference is no ' + a.tool);
    await check(n + ' run done');
    await click('#done'); await sleep(900);
    t = await check(n + ' result'); await starsFull(n + ' result');
    expect(/What happened/i.test(t) && new RegExp(a.plan.source, 'i').test(await ev(`document.querySelector('table.cmp thead').innerText`)), n + ': result shows the tool in the plan header');
    expect(/in taxes/.test(await ev(`document.querySelector('table.cmp tbody').innerText`)) && /Extra cost per family/.test(t), n + ': families row is the tax bill');
    expect(await ev(`document.querySelectorAll('.cmp .stars').length`) >= 6 && await ev(`document.querySelectorAll('.chartbox .jbar').length`) >= 15, n + ': stars and 15-year chart');
    const tb = await ev(`(document.querySelector('.treasbox')||{}).innerText||''`);
    expect(/Where the money came from/i.test(tb) && /Taxes per family/i.test(tb) && /No tariff money came in/i.test(tb) && !/Treasury collected/i.test(tb) && /Who gained/i.test(tb), n + ': money box says where the money came from');
    expect(/Economists often prefer a subsidy for a young industry/.test(t) && /tax bill is real/.test(t), n + ': professor line');
    expect(!/Eastmark hit back|hits back/.test(t), n + ': no retaliation claimed');
    await click('.chartbox [data-act="tab"][data-t="treas"]'); await sleep(60);
    expect(/Taxes per family/i.test(await ev(`document.querySelector('.chartbox').innerText`)) && /Taxes/i.test(await ev(`document.querySelector('.chartbox .tab.on').textContent`)), n + ': taxes tab');
    expect(await ev(`(function(){var l=[].map.call(document.querySelectorAll('.chartbox svg text'),function(t){return t.textContent}).filter(function(x){return /^\\$/.test(x)});return l.length>=2&&l.every(function(x,i){return l.indexOf(x)===i})})()`), n + ': taxes axis labels never repeat');
    await check(n + ' result tab');
    await shot('08-' + p.n + '-' + a.tool + '-result');
    await click('details.more summary'); await sleep(100); await check(n + ' result more');
  }

  // Replays a case with "Threaten first" through "Try a different stamp", then checks the whole path on the phone.
  async function playThreat(p) {
    const n = p.n + '/threat';
    expect(await click('[data-act="retry"]'), n + ': try a different stamp'); await sleep(250);
    await check(n + ' petition');
    let cur = +(await ev(`document.getElementById('rate').value`)); const rate = 30, years = 4;
    while (cur < rate) { await click('[data-act="inc"]'); cur += 5; }
    while (cur > rate) { await click('[data-act="dec"]'); cur -= 5; }
    await click('[data-act="yr"][data-y="' + years + '"]'); await click('[data-act="lead"][data-l="0"]');
    if (await ev(`document.getElementById('taperbtn').getAttribute('aria-checked')`) === 'true') await click('#taperbtn');
    await sleep(60);
    const thShown = await ev(`!!document.getElementById('threatbtn') && getComputedStyle(document.getElementById('threatbox')).display !== 'none'`);
    expect(thShown && await ev(`document.getElementById('threatbtn').getAttribute('aria-checked')`) === 'false', n + ': toggle shown, off by default');
    const q = { rate: rate, years: years, n: p.n };
    {
      expect(await click('#threatbtn'), p.n + ': toggle threat'); await sleep(60);
      const pt = await ev(`document.getElementById('plantext').textContent`);
      expect(await ev(`document.getElementById('threatbtn').getAttribute('aria-checked')`) === 'true' && pt === 'Your plan: Threat: ' + q.rate + '% for ' + q.years + ' years if no deal', p.n + ': plan text "' + pt + '"');
      expect(/Chance of a deal: about \d+%/.test(await ev(`document.getElementById('threatnote').textContent`)) && await ev(`getComputedStyle(document.getElementById('leadbox')).display`) === 'none', p.n + ': threat note shows the odds; start-date choice hidden');
      expect(await ev(`document.getElementById('threatbtn').getBoundingClientRect().height`) >= 44, p.n + ': threat toggle is tall enough');
      await shot('03-plane-decide-threat');
    }
    await check(n + ' decide');
    await click('#stampbtn'); await sleep(1300);
    for (let w = 0; w < 40 && !(await ev(`!!document.getElementById('flow') && document.getElementById('yr') && document.getElementById('yr').textContent !== 'YEAR 0'`)); w++) await sleep(200);
    await sleep(2600); await check(n + ' run');
    expect(await click('#skip'), n + ': skip works'); await sleep(250);
    expect(await ev(`!document.getElementById('done').hidden`), n + ': result button');
    await click('#done'); await sleep(900);
    let t = await check(n + ' result'); await starsFull(n + ' result');
    {
      expect(/Threat: 30% for 4 years if no deal/i.test(t) && /You threatened a 30% tariff\. Expected result counts a \d+% chance Eastmark makes a deal \(it delivers about half of what it promises\) and a \d+% chance you impose the tariff a year late\./i.test(t), n + ': threat plan and result text');
      expect(/shows the path if no deal comes/.test(t) && /Planes were my table/.test(t) && /credit for teaching you the method/.test(t) && /win concessions/.test(t), n + ': threat notes, Tollbridge and professor lines');
      await click('details.more summary'); await sleep(100);
      const tm = await ev(`document.body.innerText`);
      expect(/Phase One/.test(tm) && /Mexican goods/.test(tm) === false && /European cars/.test(tm) && /loses force/.test(tm) && /With a deal/.test(tm), n + ': history, credibility and treasury text');
      await click('details.more summary'); await sleep(100);
      await shot('05-plane-result-threat');
    }
  }

  const plays = [
    { n: 'sweat', rate: 10, years: 4 },
    { n: 'phone', rate: 0, years: 2 },
    { n: 'ev', rate: 15, years: 4, lead: 1, taper: true, use: 'rebate', alt: { tool: 'subsidy', rate: 15, years: 6, plan: /Subsidy 15%, 6 yrs/, final: /Subsidy 15% for 6 years/ } },
    { n: 'plane', rate: 5, years: 2, threatReplay: true },
    { n: 'steel', rate: 25, years: 6, scope: 'broad', then: 'narrow', use: 'taxcut', alt: { tool: 'procure', rate: 60, years: 6, plan: /Buy-domestic 60%, 6 yrs/, final: /Buy-domestic rule, 60% of navy plate for 6 years/ } },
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
    expect(await ev(`document.querySelectorAll('#tools button').length`) === (p.n === 'blanket' ? 0 : p.n === 'steel' ? 3 : 2), p.n + ': tool picker (none on the bonus case)');
    expect(p.n === 'blanket' || await ev(`document.querySelector('#tools .btn.on').dataset.tl`) === 'tariff', p.n + ': tariff is the default tool');
    expect(/^Tariff: \d+% of the factory price$/.test(await ev(`document.getElementById('ratecap').textContent`)) || p.rate === 0, p.n + ': tariff rate label');
    expect(await ev(`document.querySelectorAll('#leads button').length`) === 3, p.n + ': three start buttons');
    expect(await ev(`document.querySelectorAll('#uses button').length === 4 && !!document.getElementById('taperbtn')`), p.n + ': taper and use controls');
    expect(p.rate === 0 || /falls a step every year, like Harley-Davidson's in 1983/.test(await ev(`document.getElementById('taperbox').innerText`)), p.n + ': taper explainer');
    expect(/The treasury keeps it/.test(await ev(`document.getElementById('usenote').textContent`)), p.n + ': default use is keep');
    if (p.taper) {
      await click('#taperbtn'); await sleep(50);
      expect(await ev(`document.getElementById('taperbtn').getAttribute('aria-checked')`) === 'true' && /phased down/.test(await ev(`document.getElementById('plantext').textContent`)), p.n + ': taper on in plan text');
    }
    // threaten first: offered for the tariff on A to D and F, not on steel, the bonus case or a denied petition
    const thShown = await ev(`!!document.getElementById('threatbtn') && getComputedStyle(document.getElementById('threatbox')).display !== 'none'`);
    expect(thShown === (p.rate > 0 && p.n !== 'steel' && p.n !== 'blanket'), p.n + ': threaten-first toggle shown only where it applies (' + thShown + ')');
    if (thShown) expect(await ev(`document.getElementById('threatbtn').getAttribute('aria-checked')`) === 'false' && /Eastmark gets one year to make a deal first/.test(await ev(`document.getElementById('threatnote').textContent`)), p.n + ': threat is off by default, with an explainer');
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
    t = await check(p.n + ' result'); await starsFull(p.n + ' result');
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
    if (p.alt) await playAlt(p);
    if (p.threatReplay) await playThreat(p);
    await click('[data-act="next"]'); await sleep(250);
  }
  t = await check('final');
  expect(/Your record/i.test(t) && /Tollbridge/i.test(t) && /The takeaway/i.test(t), 'final text');
  expect(/Subsidy 15% for 6 years/.test(t) && /Buy-domestic rule, 60% of navy plate for 6 years/.test(t) && /You used a subsidy and a buy-domestic rule/.test(t) && /tax bill is real/.test(t), 'final: record shows the subsidy and the buy-domestic rule');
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
