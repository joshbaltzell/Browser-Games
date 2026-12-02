// Customs House walkthrough over CDP: a full playthrough with real mouse clicks, screenshots, and the Review Focus checks.
// Run (repo root): node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js
// Phone: MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js
// Env: SHOTS=<dir> for screenshots (default: <tmp>/customs-house-shots-<mob|desk>).
const fs = require('fs'), os = require('os'), path = require('path');
module.exports = async (a) => {
  const mob = !!process.env.MOB;
  const OUT = process.env.SHOTS || path.join(os.tmpdir(), 'customs-house-shots-' + (mob ? 'mob' : 'desk'));
  fs.mkdirSync(OUT, { recursive: true });
  const ev = a.eval, sleep = a.sleep;
  const shot = (n) => a.shot(path.join(OUT, n + '.png'));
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
  async function checkScreen(name) {
    const r = await ev(`(()=>{
      const bad=/NaN|Infinity|undefined|-0\\b|\\bnull\\b|Tr[u]mp/.test(document.body.innerText);
      const btns=[...document.querySelectorAll('button,.btn,.chip,.seg,.backlink,.srclist a')].filter(b=>b.offsetParent!==null&&!b.closest('[hidden]'));
      const small=btns.filter(b=>b.getBoundingClientRect().height<43.5).map(b=>(b.className||b.tagName)+':'+Math.round(b.getBoundingClientRect().height)+':'+(b.textContent||'').slice(0,20));
      const d=document.getElementById('dialog'),ov=document.getElementById('overlay');
      let dlg=null; if(!ov.hidden){const q=d.getBoundingClientRect();dlg={top:q.top,bottom:q.bottom,left:q.left,right:q.right,sh:d.scrollHeight,ch:d.clientHeight};}
      return {sw:document.documentElement.scrollWidth,iw:innerWidth,bad,small,dlg,ih:innerHeight};})()`);
    assert(r.sw <= r.iw, `${name}: horizontal scroll ${r.sw} > ${r.iw}`);
    assert(!r.bad, `${name}: bad text on screen`);
    if (mob) assert(!r.small.length, `${name}: tap targets under 44px: ${r.small.join(', ')}`);
    if (r.dlg) assert(r.dlg.top >= -1 && r.dlg.bottom <= r.ih + 1 && r.dlg.left >= -1 && r.dlg.right <= r.iw + 1, `${name}: dialog outside the viewport ${JSON.stringify(r.dlg)}`);
    checks++;
  }
  const board = (expr) => ev('(' + expr + ')');

  const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
  const overlayOpen = () => ev(`!document.getElementById('overlay').hidden`);

  // 1. storage blocked (private mode): the list still shows, nothing is DONE
  await a.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})` });
  await a.send('Page.reload');
  await sleep(1800);
  await shot('00-title'); await checkScreen('title');
  await click('#s-title .btn.big');
  await waitFor(`CH.screen==='chapters'`);
  await sleep(200);
  assert(await ev(`document.querySelectorAll('#s-chapters .chcard').length`) === 6, 'six chapter cards');
  assert(await ev(`document.querySelectorAll('#s-chapters .donemark').length`) === 0, 'nothing stamped DONE with blocked storage');
  assert(await ev(`CH.debug.storageBroken===true`), 'storage should be flagged broken');
  await shot('01-chapters'); await checkScreen('chapters');

  // click until a condition holds: the game ignores taps within 350ms of the last one, so a test that is fast can be swallowed
  async function clickUntil(sel, cond) {
    for (let i = 0; i < 8; i++) {
      await click(sel);
      for (let j = 0; j < 8; j++) { if (await ev(cond)) return; await sleep(60); }
      await sleep(150);
    }
    throw new Error('clickUntil gave up: ' + sel + ' -> ' + cond);
  }
  const CARD_OPEN = `!document.getElementById('overlay').hidden&&!!document.querySelector('#dialog.promisecard')`;
  // play one chapter with real clicks. opt: {dial:[key,rate], target, pick:{eastmark:1,farmaid:0}, shots:{...}}
  async function playChapter(id, opt = {}) {
    await clickUntil(`#s-chapters .chcard[data-ch=${id}]`, CARD_OPEN);
    await sleep(200);
    if (opt.shotPromise) await shot(opt.shotPromise);
    await checkScreen('promise card ' + id);
    await click('#dialog .btn.big', 2); // double tap on Start starts exactly one chapter
    await waitFor(`CH.screen==='chapter'&&CH.cg&&CH.cg.id===${JSON.stringify(id)}`);
    await sleep(300);
    assert(await ev(`CH.cg.year`) === 0, 'chapter should start at year 0 (double tap on Start)');
    const years = await ev(`CH.cg.def.years`);
    for (let y = 1; y <= years; y++) {
      await sleep(250);
      if (await ev(`!!document.querySelector('#dialog .tg-head')`)) {
        await checkScreen(`telegram ${id} y${y}`);
        const eid = await ev(`Chapters.currentEvent(CH.cg).id`);
        if (opt.shotTelegram && opt.shotTelegram === eid) await shot('tg-' + id + '-' + eid);
        const has = await ev(`!!document.querySelector('#dialog .tg-choice')`);
        const pick = opt.pick && opt.pick[eid] != null ? opt.pick[eid] : 0;
        await click(has ? `#dialog .tg-actions .tg-choice:nth-child(${pick + 1})` : '#dialog .tg-continue', 2);
        await sleep(400);
        assert(!(await overlayOpen()), 'telegram should close');
      }
      if (y === 1 && opt.dial) {
        const [k, r] = opt.dial;
        await click(`[data-key=${k}] [data-fk="${k}-${r}"]`);
        assert(await ev(`CH.cg.policy.${k}.rate===${r}`), 'chip should set ' + k);
        if (opt.target) { await click(`[data-key=${k}] [data-fk="${k}-${opt.target}"]`); assert(await ev(`CH.cg.policy.${k}.target==='${opt.target}'`), 'toggle'); }
      }
      if (y === 1) { await ev('window.scrollTo(0,0)'); await sleep(100); if (opt.shotBoard) await shot(opt.shotBoard); await checkScreen(`chapter board ${id}`); }
      if (opt.each) await opt.each(y);
      const before = await ev('CH.cg.year');
      await click('#ch-next', 2);
      await sleep(450);
      const after = await ev('CH.cg.year');
      assert(after === before + 1, `double tap on Next Year moved ${before} -> ${after}`);
      assert(await overlayOpen(), 'report should open');
      await checkScreen(`report ${id} y${y}`);
      if (y === 1 && opt.shotReport) await shot(opt.shotReport);
      if (y === years && opt.shotLastReport) await shot(opt.shotLastReport);
      // only the sections this chapter asks for, lesson first
      const heads = await ev(`[...document.querySelectorAll('#dialog h3')].map(h=>h.textContent)`);
      const want = (await ev(`CH.cg.def.report.filter(s=>s!=='lesson').map(s=>CONTENT.clarity.sections[s])`));
      assert(JSON.stringify(heads) === JSON.stringify(want), `report sections ${JSON.stringify(heads)} vs ${JSON.stringify(want)}`);
      assert(await ev(`document.querySelector('#dialog').children[1].className==='lesson'`), 'lesson comes first');
      await ev(`document.getElementById('dialog').scrollTop=99999`); await sleep(100);
      await checkScreen(`report scrolled ${id} y${y}`);
      await click('#dialog .btn.big', 2);
      await sleep(450);
    }
    await waitFor(`CH.screen==='takeaway'`);
    await sleep(250);
    await checkScreen('takeaway ' + id);
    if (opt.shotTake) await shot(opt.shotTake);
    return { stamp: await txt('#s-takeaway .pstamp'), text: await ev(`document.getElementById('s-takeaway').innerText`) };
  }
  async function toChapters() { await click('#s-takeaway .btn.ghost'); await waitFor(`CH.screen==='chapters'`); await sleep(500); }

  // 2. chapter 1: double tap on Next Year moves one year; Broken stamp
  let r = await playChapter('whoPays', { dial: ['clothing', 0.25], shotPromise: '02-promise', shotBoard: '02b-board-ch1', shotReport: '03-report-ch1', shotTake: '04-takeaway' });
  assert(r.stamp === 'Broken', 'chapter 1 stamp: ' + r.stamp);
  assert(!/You didn't try it here/.test(r.text), 'chapter 1 was tried, no what-if line');
  assert(await ev(`CH.progress().whoPays===true`), 'progress marks chapter 1 done');
  await toChapters();
  assert(await ev(`document.querySelectorAll('#s-chapters .donemark').length`) === 1, 'one DONE stamp');

  // 3. chapters 2 and 3
  r = await playChapter('savingMill', { dial: ['steel', 0.25], shotBoard: '03b-board-ch2', shotLastReport: '03c-report-ch2', shotTake: '04b-takeaway-ch2' });
  assert(r.stamp === 'Partly kept', 'chapter 2 stamp: ' + r.stamp);
  await toChapters();
  r = await playChapter('oneCountry', { dial: ['electronics', 0.25], shotBoard: '03d-board-ch3', shotLastReport: '03e-report-ch3', shotTake: '04c-takeaway-ch3' });
  assert(r.stamp === 'Broken', 'chapter 3 stamp: ' + r.stamp);
  await toChapters();

  // 4. chapter 2 again with the dial at 0: the what-if line, never a stamp from an empty run
  r = await playChapter('savingMill', { shotTake: '04d-takeaway-whatif' });
  assert(r.text.includes(`You didn't try it here`), 'what-if lead missing when the dial stays at 0');
  assert(r.stamp === 'Partly kept', 'what-if stamp: ' + r.stamp);
  await toChapters();

  // 5. chapter 4: year 1 dials locked; deal in year 2. Chapter 5: dials locked, court telegram.
  r = await playChapter('hitBack', { pick: { eastmark: 1, farmaid: 0 }, shotTelegram: 'eastmark', shotBoard: '05a-board-ch4',
    each: async (y) => {
      if (y === 1) assert(await ev(`[...document.querySelectorAll('#s-chapter .chip')].length>0&&[...document.querySelectorAll('#s-chapter .chip')].every(c=>c.disabled)`), 'chapter 4 year 1 dials are locked');
      if (y === 2) assert(await ev(`[...document.querySelectorAll('#s-chapter .chip')].some(c=>!c.disabled)`), 'chapter 4 year 2 dials are open');
    }, shotLastReport: '05b-report-ch4', shotTake: '05c-takeaway-ch4' });
  assert(r.stamp === 'Partly kept', 'chapter 4 stamp: ' + r.stamp);
  await toChapters();
  r = await playChapter('takingAway', { shotTelegram: 'court', shotBoard: '05-court-chapter', shotReport: '05d-report-ch5',
    each: async (y) => { if (y === 1) { assert(await ev(`document.querySelectorAll('#s-chapter .chip').length===0&&!!document.querySelector('.courtnote')`), 'chapter 5 dials locked'); } },
    shotTake: '05e-takeaway-ch5' });
  assert(r.stamp === 'Partly kept', 'chapter 5 stamp: ' + r.stamp);
  assert(await ev(`Object.keys(CH.progress()).length===5`), 'five chapters done');

  // 6. Your Plan: recap card, then the full 8 years
  await clickUntil('#s-takeaway .btn.big', CARD_OPEN);
  assert(/fortress|household paid/i.test(await txt('#dialog .recap')), 'recap card is filled');
  assert(!/\{\w+\}/.test(await txt('#dialog')), 'recap has no raw placeholders');
  await sleep(150); await shot('05f-recap'); await checkScreen('recap card');
  await click('#dialog .btn.big', 2);
  await waitFor(`CH.screen==='board'`);
  for (let y = 1; y <= 8; y++) {
    await waitFor(`!document.getElementById('overlay').hidden&&document.querySelector('#dialog .tg-head')`);
    await sleep(250);
    await checkScreen('telegram y' + y);
    if (y === 1) await shot('06a-telegram-pitch');
    if (y === 2) await shot('06b-telegram-choice');
    if (y === 5) await shot('06c-court');
    const hasChoice = await ev(`!!document.querySelector('#dialog .tg-choice')`);
    if (y === 2) {
      assert(hasChoice, 'year 2 should have choices');
      await click('#dialog .tg-choice', 2);
      await sleep(500);
      const st = await ev(`JSON.stringify({y:CH.game.year,lobby:CH.game.flags.lobby,steel:CH.game.policy.steel,others:['cars','electronics','clothing'].map(k=>CH.game.policy[k].rate)})`);
      const o = JSON.parse(st);
      assert(o.y === 1 && o.lobby === 'accepted' && o.steel.rate === 0.25 && o.others.every(r => r === 0), 'double tap on a choice must apply one choice only: ' + st);
    } else {
      await click(hasChoice ? '#dialog .tg-choice' : '#dialog .tg-continue', y === 3 ? 2 : 1);
      await sleep(500);
    }
    assert(!(await overlayOpen()), 'telegram should close, year ' + y);
    if (y === 1) {
      await click('[data-key=steel] [data-fk="steel-0.25"]');
      await click('[data-key=steel] [data-fk="steel-all"]');
      const p = await ev(`JSON.stringify(CH.game.policy.steel)`);
      assert(p === '{"rate":0.25,"target":"all"}', 'steel dial: ' + p);
      assert(await ev(`document.querySelector('[data-fk="steel-0.25"]').getAttribute('aria-pressed')==='true'`), 'chip pressed state');
      const h0 = await ev(`document.querySelector('[data-key=electronics]').getBoundingClientRect().height`);
      await ev(`document.querySelector('[data-key=electronics] img').src='data:image/png;base64,AAAA'`);
      await sleep(500);
      const h1 = await ev(`document.querySelector('[data-key=electronics]').getBoundingClientRect().height`);
      assert(Math.abs(h0 - h1) < 0.5, `missing image changed card height ${h0} -> ${h1}`);
      await ev(`document.querySelector('[data-key=electronics] img').src='assets/deed-electronics.jpg'`);
      await sleep(300);
      await ev('window.scrollTo(0,0)'); await sleep(100);
      await shot('06-board'); await checkScreen('board y1');
      await ev(`window.scrollTo(0,document.body.scrollHeight)`); await sleep(150);
      await shot('06d-board-bottom'); await checkScreen('board y1 bottom');
    }
    if (y === 5) {
      assert(await ev(`[...document.querySelectorAll('#s-board .chip')].every(c=>c.disabled)&&!!document.querySelector('#s-board .lock')`), 'dials should be locked in year 5');
    }
    const before = await ev('CH.game.year');
    assert(before === y - 1, `expected year ${y - 1} before Next Year, got ${before}`);
    await click('#next-year', 2);
    await sleep(500);
    const after = await ev('CH.game.year');
    assert(after === before + 1, `double tap on Next Year moved ${before} -> ${after}`);
    assert(await overlayOpen(), 'report should be open');
    await checkScreen('report y' + y);
    if (y === 1) await shot('06e-report-y1');
    const heads = await ev(`[...document.querySelectorAll('#dialog h3')].map(h=>h.textContent).join('|')`);
    assert(heads === ['bar', 'people', 'jobs', 'treasury'].map(s => ({ bar: 'Who paid?', people: 'How households did', jobs: 'Which jobs changed?', treasury: 'What did the treasury get?' }[s])).join('|'), 'plan report headings: ' + heads);
    await ev(`document.getElementById('dialog').scrollTop=99999`); await sleep(100);
    await checkScreen('report scrolled y' + y);
    await click('#dialog .btn.big', 2);
    await sleep(500);
    if (y < 8) assert(await overlayOpen() && await ev(`!!document.querySelector('#dialog .tg-head')`), 'double tap on Continue should leave the next telegram open, year ' + y);
  }

  // verdict with the Promise Ledger
  await waitFor(`CH.screen==='verdict'`);
  await sleep(300);
  await shot('07-verdict'); await checkScreen('verdict');
  const vt = await ev('document.body.innerText');
  assert(!/NaN|Infinity|undefined|Tr[u]mp/.test(vt), 'bad text on the verdict');
  assert(/judg/i.test(vt), 'grade note should be on the verdict');
  assert(await ev(`document.querySelectorAll('#s-verdict .lrow').length`) === 5, 'ledger has five rows');
  assert(await ev(`[...document.querySelectorAll('#s-verdict .lrow')].every(r=>r.querySelector('.pstamp')&&r.querySelector('.pstamp').textContent.length>0)`), 'every ledger row has a stamp');
  assert(await ev(`[...document.querySelectorAll('#s-verdict .lrow .pstamp')].every(s=>['kept','partly','broken','untried'].includes(s.dataset.stamp))`), 'stamps come from Promises');
  assert(await ev(`(()=>{const c=[...document.querySelectorAll('#s-verdict > .card')].map(x=>x.className);return c.findIndex(x=>/consensus/.test(x))<c.findIndex(x=>/ledger/.test(x))&&c.findIndex(x=>/ledger/.test(x))<c.length})()`), 'ledger after the consensus');
  assert(await ev(`document.querySelectorAll('#s-verdict .linkbtn').length`) === 6, 'six how-graded toggles');
  await click('#s-verdict .linkbtn');
  assert(await ev(`!document.querySelector('#s-verdict .howgraded').hidden`), 'how graded opens');

  // 8. sources
  await click('#s-verdict .stack .btn.ghost');
  await waitFor(`CH.screen==='sources'`);
  await sleep(200);
  assert(await ev(`document.getElementById('s-sources').textContent.includes(CONTENT.promiseSourceNote)`), 'promiseSourceNote shown');
  await shot('08-sources'); await checkScreen('sources');
  assert(await ev(`document.querySelectorAll('#s-sources a[target=_blank][rel~=noopener]').length>=10`), 'source links');
  await click('#s-sources .btn.big');
  await waitFor(`CH.screen==='verdict'`);

  // 7. Play again returns to the chapter list, everything fresh
  await sleep(450);
  await click('#s-verdict .stack .btn.big');
  await waitFor(`CH.screen==='chapters'`);
  await sleep(300);
  assert(await ev(`CH.game.year===0&&CH.game.sim.history.length===0&&CH.cg===null`), 'play again resets the game');
  await shot('09-chapters-after'); await checkScreen('chapters after');
  await clickUntil('#s-chapters .chcard[data-ch=takingAway]', CARD_OPEN);
  await click('#dialog .btn.big');
  await waitFor(`CH.screen==='chapter'`);
  assert(await ev(`CH.cg.year===0&&CH.cg.flags.moved.length===0&&!CH.cg.flags.courtStruck&&CH.cg.sim.history.length===3`), 'chapter 5 starts fresh after a full run');
  await sleep(300); await checkScreen('chapter 5 fresh');
  console.log('WALKTHROUGH OK (' + checks + ' screen checks) shots in ' + OUT);
};
