// Optional development check. Set MARKET_PAGE to an unpacked index.html.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const Market = require('../market-model.js');
let pw;
try { pw = require('playwright'); } catch (err) {
  if (err.code !== 'MODULE_NOT_FOUND') throw err;
}
const file = process.env.MARKET_PAGE || path.join(__dirname,'../market.html');

test('Market Street plays offline and each comparison uses the last completed month', {
  skip: !pw && 'Install Playwright to run the browser walkthrough'
},async t=>{
  assert.ok(require('node:fs').existsSync(file), 'Market Street entry point exists');
  const browser = await pw[process.env.ENGINE || 'chromium'].launch();
  t.after(()=>browser.close());
  for (const [width,height] of [[1440,900],[390,844],[320,600],[1024,768]]) {
    const touch = width < 500;
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    page.setDefaultTimeout(3500);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push(r.url()));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
    await page.goto(pathToFileURL(file).href);
    const el = s => page.locator(s);
    const hit = s => touch ? el(s).tap() : el(s).click();
    const read = s=> el(s).innerText();
    const close = async()=>{
      await page.keyboard.press('Escape');
      await el('dialog').waitFor({state:'hidden'});
    };
    const fit = async()=>{
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
      assert.ok(await page.evaluate(()=>!document.querySelector('dialog[open]') ||
        document.querySelector('dialog').scrollWidth <= document.querySelector('dialog').clientWidth+1));
    };
    const vote = async v=>{
      assert.ok(await el('#vote').isDisabled());
      await hit('[data-vote="'+v+'"]');
      await hit('#vote');
    };
    await fit();
    if (width===390) {
      const btn=await el('#vote').boundingBox();
      assert.ok(btn.y + btn.height <= height-4, 'Vote fits at phone size');
    }
    for(const id of ['diner','grocer','flats']){
      const pin='.places [data-open="'+id+'"]';
      await hit(pin);
      await fit();
      assert.match(await read('dialog'),/Dot|Ray|Alma/);
      await close();
      assert.ok(await el(pin).evaluate(e=>document.activeElement===e));
    }
    if(touch) await hit('#directory');
    const people=touch?'dialog':'#people';
    assert.equal(await el(people+' .family').count(),8);
    await hit(people+' [data-open="Fay"]');
    assert.match(await read('dialog'), /Pip/);
    await close();
    let previous=Market.run('save','save');
    for(const [first,second] of [['care','relief'],['bus','bus'],['save','care'],['save','care']]){
      const run=Market.run(first,second);
      await vote(first);
      await fit();
      const week1=await read('#work');
      await hit('#next');
      const week2=await read('#work');
      await hit('[data-week="0"]');
      assert.equal(await read('#work'),week1);
      await hit('[data-week="1"]');
      assert.equal(await read('#work'),week2);
      await hit('#next');
      await fit();
      assert.equal(await read('#cash'),'$'+run.weeks[1].cash.town);
      await vote(second);
      assert.equal(await read('#cash'),'$'+run.weeks[2].cash.town);
      if (run.weeks[1].broken) assert.match(await read('#work'), /cooler.*two/i);
      if (run.weeks[2].repaired) assert.match(await read('#work'), /next Saturday/);
      await hit('.places [data-open="flats"]');
      assert.match(await read('dialog'),/cooler/i);
      if(second==='relief') assert.match(await read('dialog'),/relief/i);
      await hit('dialog [data-open="Mika"]');
      await fit();
      assert.match(await read('dialog'),/Mika/);
      await hit('#back');
      assert.match(await read('dialog'),/cooler/i);
      await close();
      await hit('#next');
      await hit('#next');
      await fit();
      await hit('[data-open=compare]');
      await fit();
      assert.match(await read('dialog'),run.first===previous.first && run.second===previous.second ?
        /same decisions/i : /first changed/i);
      await close();
      for (const key of ['Fay','Mika','Jo','Sol','Nora','spent','arrears','lunches','baskets','help','club']){
        const value=r=>r.totals.wages[key]??r.totals[key];
        const metric=el('[data-metric="'+key+'"]');
        assert.equal(+await metric.getAttribute('data-value'),value(run));
        const diff=value(run)-value(previous);
        const dollars=!['lunches','baskets','help','club'].includes(key);
        assert.equal(await metric.locator('small').innerText(),diff ?
          (diff>0?'+':'−')+(dollars?'$':'')+Math.abs(diff) : 'Same');
      }
      previous=run;
      const receipt=await read('#work');
      await hit('#review');
      await hit('[data-week="3"]');
      await hit('#next');
      assert.equal(await read('#work'),receipt);
      await hit('#again');
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('Verified at '+width+' × '+height);
  }
});
