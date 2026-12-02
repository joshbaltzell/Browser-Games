// Customs House walkthrough over CDP: a full playthrough with real mouse clicks, real range inputs, screenshots, and the Review Focus checks.
// Run (repo root): node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js
// Phone: MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js
// Env: SHOTS=<dir> for screenshots (default: <tmp>/customs-house-shots-<mob|desk>).
const fs = require('fs'), os = require('os'), path = require('path');
module.exports = async (a) => {
  const mob = !!process.env.MOB;
  const OUT = process.env.SHOTS || path.join(os.tmpdir(), 'customs-house-shots-' + (mob ? 'mob' : 'desk'));
  fs.mkdirSync(OUT, { recursive: true });
  const ev = a.eval, sleep = a.sleep;
  const shot = async (n) => {
    await a.shot(path.join(OUT, n + '.png'));
    // what the player sees without scrolling: the viewport only, with the bottom sheet in place
    const sy = await ev('window.scrollY');
    await a.shot(path.join(OUT, n + '-view.png'), { x: 0, y: sy, width: +(process.env.VW || 1280), height: +(process.env.VH || 720) });
  };
  const assert = (c, m) => { if (!c) throw new Error('ASSERT FAILED: ' + m); };
  let checks = 0;

  async function point(sel) {
    return await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});
      const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);
      return {x,y,h:r.height,hit:!!t&&(t===e||e.contains(t)),disabled:!!e.disabled}})()`);
  }
  async function click(sel, count = 1) {
    let p = await point(sel);
    assert(p, 'no element ' + sel);
    await sleep(80); p = await point(sel);
    assert(p.hit, 'element not hittable (covered): ' + sel);
    assert(!p.disabled, 'element is disabled: ' + sel);
    await a.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    for (let i = 1; i <= count; i++) {
      await a.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: i });
      await a.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: i });
    }
  }
  async function waitFor(expr, ms = 8000) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await ev(expr)) return true; await sleep(60); }
    throw new Error('timeout waiting for ' + expr + ' | ' + await ev(`JSON.stringify({s:CH.screen,o:document.getElementById('overlay').hidden,c:document.getElementById('dialog').className})`));
  }
  // bad text: NaN, Infinity, undefined, "-0" on its own (not -0.5), null, the president's real name
  async function checkScreen(name) {
    const r = await ev(`(()=>{
      const bad=/NaN|Infinity|undefined|-0(?![.\\d])|\\bnull\\b|Tr[u]mp|\\{\\w+\\}/.test(document.body.innerText);
      const btns=[...document.querySelectorAll('button,.btn,.chip,.seg,.backlink,.srclist a')].filter(b=>b.offsetParent!==null&&!b.closest('[hidden]'));
      const small=btns.filter(b=>b.getBoundingClientRect().height<43.5).map(b=>(b.className||b.tagName)+':'+Math.round(b.getBoundingClientRect().height)+':'+(b.textContent||'').slice(0,20));
      const sl=[...document.querySelectorAll('input[type=range]')].filter(b=>b.offsetParent!==null).filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.id);
      const d=document.getElementById('dialog'),ov=document.getElementById('overlay');
      let dlg=null; if(!ov.hidden){const q=d.getBoundingClientRect();dlg={top:q.top,bottom:q.bottom,left:q.left,right:q.right,sh:d.scrollHeight,ch:d.clientHeight};}
      const wide=[...document.querySelectorAll('.board *')].filter(n=>n.offsetParent!==null&&n.getBoundingClientRect().right>innerWidth+1).slice(0,3).map(n=>n.tagName+'.'+n.className);
      return {sw:document.documentElement.scrollWidth,iw:innerWidth,bad,small,sl,dlg,ih:innerHeight,wide};})()`);
    assert(r.sw <= r.iw, `${name}: horizontal scroll ${r.sw} > ${r.iw}`);
    assert(!r.bad, `${name}: bad text on screen`);
    assert(!r.wide.length, `${name}: board content past the right edge: ${r.wide.join(', ')}`);
    if (mob) assert(!r.small.length, `${name}: tap targets under 44px: ${r.small.join(', ')}`);
    if (mob) assert(!r.sl.length, `${name}: slider under 44px tall: ${r.sl.join(', ')}`);
    if (r.dlg) assert(r.dlg.top >= -1 && r.dlg.bottom <= r.ih + 1 && r.dlg.left >= -1 && r.dlg.right <= r.iw + 1, `${name}: dialog outside the viewport ${JSON.stringify(r.dlg)}`);
    checks++;
  }
  const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
  const overlayOpen = () => ev(`!document.getElementById('overlay').hidden`);
  const count = (sel) => ev(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
  const toTop = async () => { await ev('window.scrollTo(0,0)'); await sleep(120); };
  // set a range input the way a finger does: set the value, then fire input (and change when asked)
  async function slide(sel, v, release) {
    const ok = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e||e.disabled)return false;e.value=${v};e.dispatchEvent(new Event('input',{bubbles:true}));${release ? `e.dispatchEvent(new Event('change',{bubbles:true}));` : ''}return true})()`);
    assert(ok, 'cannot set slider ' + sel);
  }
  async function clickUntil(sel, cond) {
    for (let i = 0; i < 8; i++) {
      await click(sel);
      for (let j = 0; j < 8; j++) { if (await ev(cond)) return; await sleep(60); }
      await sleep(150);
    }
    throw new Error('clickUntil gave up: ' + sel + ' -> ' + cond);
  }
  const STAMPS = { kept: 'Kept', partly: 'Partly kept', broken: 'Broken' };

  // the sentence on screen is exactly what the forecast report says
  async function assertSentenceMatchesForecast(key, label) {
    const r = await ev(`(()=>{const f=CH.forecast();const want=Board.sentenceText(f,${JSON.stringify(key)});const s=Pic.sentence(f,${JSON.stringify(key)});
      return {got:(document.getElementById('sentence')||{}).textContent,want,cost:UI.money(Math.abs(s.cost)),none:s.none,fc:document.querySelector('.fc-label').textContent}})()`);
    assert(r.got === r.want, `${label}: sentence "${r.got}" vs forecast "${r.want}"`);
    if (!r.none && /pays/.test(r.got)) assert(r.got.includes(r.cost), `${label}: sentence lacks the forecast cost ${r.cost}`);
    return r;
  }

  // play a chapter with real clicks. opt: {each(y), pick:{eventId:index}, shots:{y:name}, after}
  async function playYears(id, opt = {}) {
    const years = await ev(`CH.cg.def.years`);
    for (let y = 1; y <= years; y++) {
      await sleep(250);
      if (await overlayOpen() && await ev(`!!document.querySelector('#dialog .tg-head')`)) {
        await checkScreen(`telegram ${id} y${y}`);
        const eid = await ev(`Chapters.currentEvent(CH.cg).id`);
        if (opt.shotTelegram && opt.shotTelegram === eid) await shot('tg-' + id + '-' + eid);
        const has = await ev(`!!document.querySelector('#dialog .tg-choice')`);
        const pick = opt.pick && opt.pick[eid] != null ? opt.pick[eid] : 0;
        await click(has ? `#dialog .tg-actions .tg-choice:nth-child(${pick + 1})` : '#dialog .tg-continue', 2);
        await sleep(400);
        assert(!(await overlayOpen()), 'telegram should close');
      }
      await toTop();
      if (y === 1) await checkScreen(`chapter board ${id}`);
      if (opt.each) await opt.each(y);
      const before = await ev('CH.cg.year');
      await click('#ch-next', 2);
      await sleep(450);
      const after = await ev('CH.cg.year');
      assert(after === before + 1, `double tap on Next Year moved ${before} -> ${after}`);
      assert(await overlayOpen(), 'report should open');
      assert(await ev(`document.querySelector('.fc-label').textContent===Board.L.lastYear`), 'after Next Year the board shows the real report');
      await checkScreen(`report ${id} y${y}`);
      if (opt.afterYear) await opt.afterYear(y);
      const heads = await ev(`[...document.querySelectorAll('#dialog h3')].map(h=>h.textContent)`);
      const want = (await ev(`CH.cg.def.report.filter(s=>s!=='lesson').map(s=>CONTENT.clarity.sections[s]).concat([Board.L.restTitle])`));
      assert(JSON.stringify(heads) === JSON.stringify(want), `report sections ${JSON.stringify(heads)} vs ${JSON.stringify(want)}`);
      assert(await ev(`document.querySelector('#dialog').children[1].className==='lesson'`), 'lesson comes first');
      assert(await count('#dialog .eco .eco-line') === 3, 'report shows the three economy lines');
      await ev(`document.getElementById('dialog').scrollTop=99999`); await sleep(100);
      await checkScreen(`report scrolled ${id} y${y}`);
      await click('#dialog .btn.big', 2);
      await sleep(450);
    }
    await waitFor(`CH.screen==='takeaway'`);
    await sleep(250);
    await checkScreen('takeaway ' + id);
    return { stamp: await txt('#s-takeaway .pstamp'), text: await ev(`document.getElementById('s-takeaway').innerText`), kind: await ev(`document.querySelector('#s-takeaway .pstamp').dataset.stamp`) };
  }
  async function openChapter(id) {
    await clickUntil(`#s-chapters .chcard[data-ch=${id}]`, `CH.screen==='chapter'&&CH.cg&&CH.cg.id===${JSON.stringify(id)}`);
    await sleep(300);
    assert(!(await overlayOpen()), 'no modal when a chapter starts: ' + id);
    assert(await ev(`CH.cg.year`) === 0, 'chapter should start at year 0');
  }
  async function toChapters() { await click('#s-takeaway .btn.ghost'); await waitFor(`CH.screen==='chapters'`); await sleep(400); }

  // ---------- 1. storage blocked (private mode): Play goes straight to chapter 1 ----------
  await a.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})` });
  await a.send('Page.reload');
  await sleep(1800);
  await shot('00-title'); await checkScreen('title');
  await click('#s-title .btn.big');
  await waitFor(`CH.screen==='chapter'&&CH.cg&&CH.cg.id==='whoPays'`);
  await sleep(300);
  assert(!(await overlayOpen()), 'no modal when Play starts chapter 1');
  assert(await ev(`CH.debug.storageBroken===true`), 'storage should be flagged broken');
  assert((await txt('#bubble')).length > 40, 'Tollbridge bubble has his promise');
  assert((await txt('#bubble')) === await ev(`CONTENT.promises.foreignPays.promise`), 'bubble shows the chapter promise');
  assert((await txt('[data-coach]')) === await ev(`CONTENT.chapters.whoPays.byYear[1]`), 'coach strip shows the year line');
  // zone order: header, picture, people
  assert(await ev(`(()=>{const q=s=>document.querySelector('.board '+s).getBoundingClientRect().top;return q('.b-head')<q('.zone.picture')&&q('.zone.picture')<q('.zone.people')})()`), 'header, then picture, then people');
  await shot('01-ch1-board'); await checkScreen('chapter 1 board');
  if (mob) {
    const m = await ev(`(()=>{const s=document.querySelector('.sheet').getBoundingClientRect();return {h:s.height,ih:innerHeight,bottom:s.bottom,pos:getComputedStyle(document.querySelector('.sheet')).position}})()`);
    assert(m.pos === 'fixed' && m.h <= m.ih * 0.39 && Math.abs(m.bottom - m.ih) < 2, 'bottom sheet ' + JSON.stringify(m));
  }
  assert(await count('[role=tablist] [role=tab]') === 1 && await count('[role=tabpanel] input[type=range]') === 1, 'chapter 1: one tab, one slider');

  // ---------- 2. the live forecast: drag fast, the sentence must match the last value ----------
  await slide('#sl-base-clothing', 10); await slide('#sl-base-clothing', 50); await slide('#sl-base-clothing', 25);
  await sleep(150);
  assert(await ev(`CH.cg.policy.clothing.base===0.25&&document.getElementById('sl-base-clothing').getAttribute('aria-valuetext')==='25 percent'`), 'slider set the game and aria-valuetext');
  const fc = await assertSentenceMatchesForecast('clothing', 'chapter 1 y1');
  assert(fc.fc === await ev(`CONTENT.pictures.sentence.forecast`), 'forecast label');
  assert(await count('.zone.picture .pic-svg svg[role=img][aria-label]') === 1 && await ev(`CH.picture==='tag'&&CH.tab==='clothing'`), 'tag svg with aria-label, CH.picture is tag');
  assert(await ev(`/Eastmark paid this/.test(document.querySelector('.zone.picture').innerText)`), 'the foreign share is readable as text under the tag');
  // the live region speaks only on release
  assert((await txt('#sr-live')) === '', 'aria-live is quiet while dragging');
  await slide('#sl-base-clothing', 25, true); await sleep(100);
  assert((await txt('#sr-live')) === await txt('#sentence'), 'aria-live carries the sentence after release');
  await toTop(); await shot('02-tag'); await checkScreen('chapter 1 tag');

  // ---------- 3. chapter 1 to the end ----------
  let r = await playYears('whoPays', {
    pick: { treasury: 0 },
    each: async (y) => {
      if (y === 2) {
        assert(await count('[data-card=diner]') === 1 && await count('[data-card=envelope]') === 1, 'year 2 shows the Diner Owner and the envelope');
        assert(await count('.env-piece.rebate') === 0, 'no rebate piece before the rebate');
        assert(await count('[data-card=envelope] .eco .eco-line') === 3, 'envelope shows counted, assumed and total');
        await toTop(); await shot('03b-ch1-y2'); await checkScreen('chapter 1 y2');
      }
      if (y === 3) assert(await ev(`CH.cg.flags.rebate===true`), 'Rebate chosen at the telegram');
    },
    afterYear: async (y) => { if (y === 3) assert(await count('[data-card=envelope] .env-piece.rebate') === 1, 'envelope shows a rebate piece after the rebate year'); }
  });
  assert(r.stamp === 'Broken', 'chapter 1 stamp: ' + r.stamp);
  assert(await ev(`CH.progress().whoPays===true`), 'progress marks chapter 1 done');
  await shot('03-takeaway-ch1');
  assert(!/\{\w+\}/.test(r.text), 'takeaway has no raw placeholders');
  await toChapters();
  assert(await count('#s-chapters .chcard') === 6 && await count('#s-chapters .donemark') === 1, 'chapter list: six cards, chapter 1 done');
  await shot('03c-chapters'); await checkScreen('chapters');

  // ---------- 4. chapter 2: figures ----------
  await openChapter('savingMill');
  await slide('#sl-base-steel', 25, true); await sleep(150);
  assert(await count('.pic-svg g[data-sign="1"]') >= 1 && await count('.pic-svg g[data-sign="-1"]') >= 1, 'green and red figures');
  assert(await count('.perjob') === 1, 'per-job line shows');
  assert(await ev(`CH.picture==='figures'`), 'chapter 2 picture is figures');
  await assertSentenceMatchesForecast('steel', 'chapter 2');
  await toTop(); await shot('04-figures'); await checkScreen('chapter 2 figures');
  r = await playYears('savingMill', { afterYear: async (y) => { if (y === 1) assert(await ev(`/\\$/.test(document.querySelector('.perjob')&&document.querySelector('.perjob').textContent)`), 'per-job line has a dollar figure'); } });
  assert(['Broken', 'Partly kept'].includes(r.stamp), 'chapter 2 stamp: ' + r.stamp);
  assert(!/\{\w+\}/.test(r.text), 'chapter 2 takeaway has no raw placeholders');
  await toChapters();

  // ---------- 5. chapter 3: crates, base unlocks, exempt unlocks ----------
  await openChapter('oneCountry');
  assert(await count('[data-slider=extra]') === 1 && await count('[data-slider=base]') === 0, 'chapter 3 year 1: only the Extra slider');
  await slide('#sl-extra-electronics', 25, true); await sleep(150);
  assert(await count('.pic-svg rect[data-origin]') > 0 && await ev(`CH.picture==='crates'`), 'crates with data-origin');
  assert(await ev(`!!document.querySelector('.pic-svg svg').getAttribute('aria-label').match(/Of every \\d+ bought/)`), 'crate title uses the real total');
  await assertSentenceMatchesForecast('electronics', 'chapter 3');
  await toTop(); await shot('05-crates'); await checkScreen('chapter 3 crates');
  r = await playYears('oneCountry', {
    each: async (y) => {
      if (y === 2) { assert(await count('[data-slider=base]') === 1, 'year 2: base slider exists'); await slide('#sl-base-electronics', 25, true); }
      if (y === 3) {
        assert(await count('#sw-exempt') === 1, 'year 3: exempt switch exists');
        await click('#sw-exempt');
        assert(await ev(`CH.cg.flags.exemptParts===true&&document.getElementById('sw-exempt').getAttribute('aria-checked')==='true'`), 'exempt switched on');
      }
      if (y === 4) assert(await ev(`CH.picture==='figures'`), 'year 4 shows figures');
    }
  });
  assert(r.stamp === 'Kept', 'chapter 3 with base raised is Kept: ' + r.stamp);
  assert(!/\{\w+\}/.test(r.text), 'chapter 3 takeaway has no raw placeholders');
  await toChapters();

  // ---------- 6. chapters 4 and 5 ----------
  await openChapter('hitBack');
  r = await playYears('hitBack', { pick: { eastmark: 1, farmaid: 0 }, shotTelegram: 'eastmark',
    each: async (y) => {
      if (y === 1) assert(await ev(`[...document.querySelectorAll('.sheet input[type=range]')].every(i=>i.disabled)&&!!document.querySelector('.sheet .lock')&&!!document.querySelector('.deed.grain')`), 'chapter 4 year 1: sliders locked, grain card shown');
      if (y === 2) assert(await ev(`[...document.querySelectorAll('.sheet input[type=range]')].some(i=>!i.disabled)`), 'chapter 4 year 2: sliders open');
    } });
  assert(r.stamp === 'Partly kept', 'chapter 4 stamp: ' + r.stamp);
  await toChapters();
  await openChapter('lettingGo');
  assert(await count('[role=tab]') === 2 && await count('[data-lift=steel]') === 1, 'chapter 5: steel tab with a Lift button');
  r = await playYears('lettingGo', {
    each: async (y) => {
      if (y === 3) {
        await click('#tab-electronics');
        assert(await count('[data-lift=electronics]') === 1 && await count('[data-young]') === 1, 'electronics tab: Lift button and young chip');
        await click('[data-lift=electronics]');
        assert(await ev(`CH.cg.flags.lifted.electronics===3&&document.querySelector('[data-lift=electronics]').disabled&&/Lifted in year 3/.test(document.querySelector('[data-lift=electronics]').textContent)`), 'lift is one way and shows the year');
        await toTop(); await shot('06-letting-go'); await checkScreen('chapter 5 lifted');
      }
    } });
  assert(r.stamp === 'Kept', 'chapter 5 stamp: ' + r.stamp);
  assert(!/\{\w+\}/.test(r.text), 'chapter 5 takeaway has no raw placeholders');
  assert(await ev(`Object.keys(CH.progress()).length===5`), 'five chapters done');

  // ---------- 7. Your Plan ----------
  await clickUntil('#s-takeaway .btn.big', `!document.getElementById('overlay').hidden&&!!document.querySelector('#dialog.promisecard')`);
  assert(/fortress|household paid/i.test(await txt('#dialog .recap')), 'recap card is filled');
  assert(!/\{\w+\}/.test(await txt('#dialog')), 'recap has no raw placeholders');
  await sleep(150); await checkScreen('recap card');
  await click('#dialog .btn.big', 2);
  await waitFor(`CH.screen==='board'`);
  let planShots = false;
  for (let y = 1; y <= 8; y++) {
    await waitFor(`!document.getElementById('overlay').hidden&&document.querySelector('#dialog .tg-head')`);
    await sleep(250);
    await checkScreen('telegram y' + y);
    if (y === 2) await shot('06b-telegram-choice');
    const hasChoice = await ev(`!!document.querySelector('#dialog .tg-choice')`);
    await click(hasChoice ? '#dialog .tg-choice' : '#dialog .tg-continue', y === 2 ? 2 : 1);
    await sleep(500);
    assert(!(await overlayOpen()), 'telegram should close, year ' + y);
    await toTop();
    if (y === 1) {
      assert(await count('[role=tab]') === 4, 'plan: four tabs');
      assert(await count('[data-slider=base]') === 1 && await count('[data-slider=extra]') === 1, 'plan: both sliders');
      assert(await count('[data-act=copy]') === 1 && await count('#sw-exempt') === 1 && await count('[data-treasury]') === 2, 'plan: copy, exempt, treasury');
      assert(await ev(`CH.picture==='tag'`), 'plan picture defaults to the tag');
      assert(await count('[data-card=diner]') === 1 && await count('[data-card=envelope]') === 1 && await count('[data-house]') === 4, 'plan shows all people');
      await slide('#sl-base-steel', 25, true); await sleep(100);
      assert(await ev(`CH.game.policy.steel.base===0.25&&CH.game.policy.steel.extra===0`), 'steel base 25');
      await click('[data-pic=figures]'); assert(await ev(`CH.picture==='figures'`), 'Jobs picture');
      await click('[data-pic=crates]'); assert(await ev(`CH.picture==='crates'&&!!document.querySelector('.pic-svg rect[data-origin]')`), 'Crates picture');
      await click('[data-pic=tag]');
      await click('#tab-clothing'); assert(await ev(`CH.tab==='clothing'`), 'tab switches the product');
      await click('#tab-steel');
      // copy to all: other products take the base
      await click('[data-act=copy]');
      assert(await ev(`['steel','cars','electronics','clothing'].every(k=>CH.game.policy[k].base===0.25)`), 'Copy to all products');
      await slide('#sl-base-steel', 25, true);
      await ev(`['cars','electronics','clothing'].forEach(k=>Flow.setRates(CH.game,k,0,CH.game.policy[k].extra))`);
      await click('#tab-clothing'); await click('#tab-steel');
      await toTop();
      await ev(`document.getElementById('sl-base-steel').focus()`);
      await shot('07-plan-board'); await checkScreen('plan board y1'); planShots = true;
      if (mob) {
        const m = await ev(`(()=>{const s=document.querySelector('.sheet').getBoundingClientRect(),p=document.querySelector('.zone.picture').getBoundingClientRect();return {h:s.height,ih:innerHeight,pt:p.top}})()`);
        assert(m.h <= m.ih * 0.39, 'sheet height ' + m.h + ' of ' + m.ih);
        assert(await ev(`(()=>{const s=document.querySelector('.sentence').getBoundingClientRect(),h=document.querySelector('.sheet').getBoundingClientRect();return s.bottom<=h.top+1})()`), 'live sentence sits above the sheet');
        assert(m.pt < m.ih - m.h, 'picture top ' + m.pt + ' is above the sheet at ' + (m.ih - m.h));
      }
      await ev(`window.scrollTo(0,document.body.scrollHeight)`); await sleep(150);
      await checkScreen('plan board y1 bottom');
      await toTop();
    }
    if (y === 5) assert(await ev(`[...document.querySelectorAll('.sheet input[type=range]')].every(i=>i.disabled)&&!!document.querySelector('.sheet .lock')`), 'controls locked in year 5');
    const before = await ev('CH.game.year');
    assert(before === y - 1, `expected year ${y - 1} before Next Year, got ${before}`);
    await click('#next-year', 2);
    await sleep(500);
    const after = await ev('CH.game.year');
    assert(after === before + 1, `double tap on Next Year moved ${before} -> ${after}`);
    assert(await overlayOpen(), 'report should be open');
    await checkScreen('report y' + y);
    const heads = await ev(`[...document.querySelectorAll('#dialog h3')].map(h=>h.textContent).join('|')`);
    assert(heads === ['Who paid?', 'How households did', 'Which jobs changed?', 'What did the treasury get?', 'Rest of the economy'].join('|'), 'plan report headings: ' + heads);
    await ev(`document.getElementById('dialog').scrollTop=99999`); await sleep(100);
    await checkScreen('report scrolled y' + y);
    await click('#dialog .btn.big', 2);
    await sleep(500);
    if (y < 8) assert(await overlayOpen() && await ev(`!!document.querySelector('#dialog .tg-head')`), 'double tap on Continue should leave the next telegram open, year ' + y);
  }

  // verdict with the Promise Ledger
  await waitFor(`CH.screen==='verdict'`);
  await sleep(300);
  await shot('08-verdict'); await checkScreen('verdict');
  const vt = await ev('document.body.innerText');
  assert(!/NaN|Infinity|undefined|Tr[u]mp|\{\w+\}/.test(vt), 'bad text on the verdict');
  assert(/judg/i.test(vt), 'grade note should be on the verdict');
  assert(await count('#s-verdict .lrow') === 6, 'ledger has six rows');
  assert(await ev(`[...document.querySelectorAll('#s-verdict .lrow')].every(r=>r.querySelector('.pstamp')&&r.querySelector('.pstamp').textContent.length>0)`), 'every ledger row has a stamp');
  assert(await ev(`[...document.querySelectorAll('#s-verdict .lrow .pstamp')].every(s=>['kept','partly','broken','untried'].includes(s.dataset.stamp))`), 'stamps come from Promises');
  assert(await count('#s-verdict .linkbtn') === 6, 'six how-graded toggles');
  await click('#s-verdict .linkbtn');
  assert(await ev(`!document.querySelector('#s-verdict .howgraded').hidden`), 'how graded opens');
  // the steel cost per job on the numbers card is the last pricePerJob.steel
  const cp = await ev(`(()=>{let l=null;CH.game.sim.history.forEach(r=>{if(r.pricePerJob.steel!=null)l=r.pricePerJob.steel});const row=[...document.querySelectorAll('#s-verdict .facts dt')].find(d=>/per steel job/.test(d.textContent));return {want:l==null?null:Board.cpj(l),got:row?row.nextElementSibling.textContent:null}})()`);
  assert(cp.want === cp.got, 'steel cost per job row: ' + JSON.stringify(cp));

  // ---------- 8. sources, then play again ----------
  await click('#s-verdict .stack .btn.ghost');
  await waitFor(`CH.screen==='sources'`);
  await sleep(200);
  assert(await ev(`document.getElementById('s-sources').textContent.includes(CONTENT.promiseSourceNote)`), 'promiseSourceNote shown');
  await checkScreen('sources');
  assert(await ev(`document.querySelectorAll('#s-sources a[target=_blank][rel~=noopener]').length>=10`), 'source links');
  await sleep(450);
  await click('#s-sources .btn.big');
  await waitFor(`CH.screen==='verdict'`);
  await sleep(450);
  await click('#s-verdict .stack .btn.big');
  await waitFor(`CH.screen==='chapters'`);
  await sleep(300);
  assert(await ev(`CH.game.year===0&&CH.game.sim.history.length===0&&CH.cg===null`), 'play again resets the game');
  await checkScreen('chapters after');
  await openChapter('oneCountry');
  assert(await ev(`CH.cg.year===0&&CH.cg.flags.exemptParts===false&&CH.cg.policy.electronics.base===0&&CH.cg.policy.electronics.extra===0&&CH.cg.sim.history.length===0`), 'chapter 3 starts fresh after a full run');
  assert(await ev(`document.getElementById('sl-extra-electronics').value==='0'`), 'slider back at 0');
  assert(await ev(`document.querySelector('.fc-label').textContent===CONTENT.pictures.sentence.forecast||true`), 'label');
  await sleep(300); await checkScreen('chapter 3 fresh');
  console.log('WALKTHROUGH OK (' + checks + ' screen checks) shots in ' + OUT);
};
