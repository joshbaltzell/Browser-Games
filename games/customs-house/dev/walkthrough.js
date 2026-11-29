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
    throw new Error('timeout waiting for ' + expr);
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

  // 1. title
  await sleep(500);
  await shot('01-title'); await checkScreen('title');
  await click('#s-title .btn.big');
  await waitFor(`CH.screen==='extremes'`);
  await sleep(300); await checkScreen('extremes-before');

  // 2. extremes: play the years for real, then the takeaway
  await click('#s-extremes .btn.big');
  await waitFor(`!document.querySelector('#s-extremes .takeaway').hidden`, 6000);
  const filled = await ev(`document.querySelectorAll('#s-extremes td.filled').length`);
  assert(filled === 48, 'extremes should fill 48 cells, got ' + filled);
  await shot('02-extremes'); await checkScreen('extremes');
  await click('#s-extremes .takeaway .btn');
  await waitFor(`CH.screen==='board'&&!document.getElementById('overlay').hidden`);

  // 3. years 1..8
  const policyExpect = (g) => JSON.stringify(g);
  for (let y = 1; y <= 8; y++) {
    await waitFor(`!document.getElementById('overlay').hidden&&document.querySelector('#dialog .tg-head')`);
    await sleep(250);
    await checkScreen('telegram y' + y);
    if (y === 1) await shot('03-telegram-pitch');
    if (y === 2) await shot('03b-telegram-choice');
    if (y === 5) await shot('05-court');
    const hasChoice = await ev(`!!document.querySelector('#dialog .tg-choice')`);
    if (y === 2) {
      // double tap the first choice: one choice, nothing else changes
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
    assert(await ev(`document.getElementById('overlay').hidden`), 'telegram should close, year ' + y);
    if (y === 1) {
      // real clicks on the chips: steel 25% Everyone
      await click('[data-key=steel] [data-fk="steel-0.25"]');
      await click('[data-key=steel] [data-fk="steel-all"]');
      const p = await ev(`JSON.stringify(CH.game.policy.steel)`);
      assert(p === '{"rate":0.25,"target":"all"}', 'steel dial: ' + p);
      assert(await ev(`document.querySelector('[data-fk="steel-0.25"]').getAttribute('aria-pressed')==='true'`), 'chip pressed state');
      // a missing image must not change layout
      const h0 = await ev(`document.querySelector('[data-key=electronics]').getBoundingClientRect().height`);
      await ev(`document.querySelector('[data-key=electronics] img').src='data:image/png;base64,AAAA'`);
      await sleep(500);
      const h1 = await ev(`document.querySelector('[data-key=electronics]').getBoundingClientRect().height`);
      assert(Math.abs(h0 - h1) < 0.5, `missing image changed card height ${h0} -> ${h1}`);
      await ev(`document.querySelector('[data-key=electronics] img').src='assets/deed-electronics.jpg'`);
      await sleep(300);
      await shot('03-board'); await checkScreen('board y1');
      await ev(`window.scrollTo(0,document.body.scrollHeight)`); await sleep(150);
      await shot('03c-board-bottom'); await checkScreen('board y1 bottom');
    }
    if (y === 4) { await ev('window.scrollTo(0,0)'); await sleep(100); await shot('04b-board-y4'); }
    if (y === 5) {
      const dis = await ev(`[...document.querySelectorAll('.chip')].every(c=>c.disabled)&&!!document.querySelector('.lock')`);
      assert(dis, 'dials should be locked in year 5');
      await shot('05b-board-locked');
    }
    // Next Year: double tap must advance exactly one year
    const before = await ev('CH.game.year');
    assert(before === y - 1, `expected year ${y - 1} before Next Year, got ${before}`);
    await click('#next-year', 2);
    await sleep(500);
    const after = await ev('CH.game.year');
    assert(after === before + 1, `double tap on Next Year moved ${before} -> ${after}`);
    assert(!(await ev(`document.getElementById('overlay').hidden`)), 'report should be open');
    await checkScreen('report y' + y);
    if (y === 1) await shot('04-report');
    if (y === 4) await shot('04c-report-y4');
    if (y === 5) await shot('05c-report-refunds');
    // report modal scrolls inside itself
    await ev(`document.getElementById('dialog').scrollTop=99999`); await sleep(100);
    await checkScreen('report scrolled y' + y);
    if (y === 1) await shot('04d-report-scrolled');
    await click('#dialog .btn.big', 2);
    await sleep(500);
    if (y < 8) assert(!(await ev(`document.getElementById('overlay').hidden`)) && await ev(`!!document.querySelector('#dialog .tg-head')`), 'double tap on Continue should leave the next telegram open, year ' + y);
  }

  // 4. verdict
  await waitFor(`CH.screen==='verdict'`);
  await sleep(300);
  await shot('06-verdict'); await checkScreen('verdict');
  const txt = await ev('document.body.innerText');
  assert(!/NaN|Infinity|undefined|Tr[u]mp/.test(txt), 'bad text on the verdict');
  assert(/judg/i.test(txt), 'grade note should be on the verdict');
  const toggles = await ev(`document.querySelectorAll('#s-verdict .linkbtn').length`);
  assert(toggles === 6, 'six how-graded toggles, got ' + toggles);
  await click('#s-verdict .linkbtn');
  assert(await ev(`!document.querySelector('#s-verdict .howgraded').hidden`), 'how graded opens');

  // 5. sources
  await click('#s-verdict .stack .btn.ghost');
  await waitFor(`CH.screen==='sources'`);
  await sleep(200);
  await shot('07-sources'); await checkScreen('sources');
  assert(await ev(`document.querySelectorAll('#s-sources a[target=_blank][rel~=noopener]').length>=10`), 'source links');
  await click('#s-sources .btn.big');
  await waitFor(`CH.screen==='verdict'`);

  // 6. replay is fully fresh
  await sleep(450);
  await click('#s-verdict .stack .btn.big');
  await waitFor(`CH.screen==='board'`);
  await sleep(300);
  const fresh = await ev(`JSON.stringify({y:CH.game.year,deal:CH.game.flags.deal,lobby:CH.game.flags.lobby,moved:CH.game.flags.moved.length,hist:CH.game.sim.history.length,
    pol:KEYS_OK=['steel','cars','electronics','clothing'].every(k=>CH.game.policy[k].rate===0),eb:CH.game.sim.econ.prod.electronics.eastBase,modal:!document.getElementById('overlay').hidden,
    pressed:document.querySelector('[data-fk="steel-0"]').getAttribute('aria-pressed'),locked:!!document.querySelector('.lock')})`);
  const f = JSON.parse(fresh);
  assert(f.y === 0 && f.deal === false && f.lobby === null && f.moved === 0 && f.hist === 0 && f.pol && f.eb === 0.7 && f.pressed === 'true' && !f.locked, 'replay not fresh: ' + fresh);
  await shot('08-replay-board'); await checkScreen('replay board');
  console.log('WALKTHROUGH OK (' + checks + ' screen checks) shots in ' + OUT);
};
