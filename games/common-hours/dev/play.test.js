// Optional dev dependency only. Run node --test games/common-hours/dev/play.test.js
// with Playwright available. Set GAME_PAGE to test an extracted game.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { existsSync } = require('node:fs');
const pageFile = process.env.GAME_PAGE || path.join(__dirname, '../index.html');
let pw;
try { pw = require('playwright'); } catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
}

test('offline ballot, weekly review and comparisons', {
  skip: !pw && 'Install Playwright to run the browser walkthrough'
}, async t => {
  assert.ok(existsSync(pageFile), 'Game entry point exists');
  const browser = await pw[process.env.ENGINE || 'chromium'].launch();
  t.after(() => browser.close());
  for (const [width, height] of [[390,844], [1280,720], [1024,850], [320,600]]) {
    const page = await browser.newPage({ viewport: {width, height}, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', r => errors.push(r.url()));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.setDefaultTimeout(3500);
    await page.goto(pathToFileURL(pageFile).href);
    const click = sel => page.locator(sel).click();
    const read = sel => page.locator(sel).innerText();
    const close = async () => {
      await page.keyboard.press('Escape');
      await page.locator('dialog').waitFor({state: 'hidden'});
    };
    const layout = async () => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (height >= 720) {
        const rect = await page.locator('#sheet .action').boundingBox();
        assert.ok(rect.y + rect.height <= height, 'Main action fits on screen');
      }
      await page.evaluate(() => window.scrollTo(0,0));
      for (const el of await page.locator('.pin, #neighbors button').all()) {
        const box = await el.boundingBox();
        assert.ok(box && box.x >= 0 && box.x + box.width <= width, 'Map targets fit');
        assert.ok(await el.evaluate(btn => {
          const r = btn.getBoundingClientRect();
          return [r.left + 6,r.right - 6].every(x =>
            btn.contains(document.elementFromPoint(x,r.top + r.height/2)));
        }), 'Map target is unobstructed');
      }
    };
    await layout();
    await click('[data-place="diner"]');
    assert.match(await read('dialog'), /Nora[\s\S]*Len[\s\S]*Jo/);
    await close();
    assert.ok(await page.locator('[data-place="diner"]').evaluate(el => el === document.activeElement));
    for (const [place, detail] of [['bus', /6:50/], ['school', /1 pm/i]]) {
      await click('[data-place="'+place+'"]');
      assert.match(await read('dialog'), detail);
      await close();
    }
    await click('#neighbors [data-person="Mika"]');
    assert.match(await read('dialog'), /Nora/);
    await close();
    assert.ok(await page.locator('#review').isDisabled());
    for (const [vote, target, regular, wages, change] of [
      ['save', 'Len', 'Mika', '$288'], ['care', 'Mika', 'Nora', '$288', '−$144'],
      ['bus', 'Jo', 'Mika', '$576', '+$288'], ['bus','Nora','Mika','$576','No change']
    ]) {
      await click('[value="'+vote+'"] + label');
      await click('#review');
      await click('dialog [data-target="'+target+'"]');
      await click('#confirm');
      const stories = new Set();
      for (let week=1; week<=4; week++) {
        assert.equal(await page.locator('[aria-current="step"]').getAttribute('data-week'), String(week));
        assert.equal(await page.locator('.featured').getAttribute('data-person'), target);
        stories.add(await read('.featured'));
        if (week===2) {
          const view = await read('#sheet');
          assert.ok(view.includes(regular));
          await click('[data-week="1"]');
          await click('[data-week="2"]');
          assert.equal(await read('#sheet'), view);
          await click('#neighbors [data-person="Kit"]');
          assert.match(await read('dialog .quote'), vote==='care' ? /school/i : /Mum/);
          await close();
        }
        await click('#next');
      }
      assert.equal(stories.size, 4, 'Each week tells a new part of the story');
      assert.ok((await read('#receipt')).includes(wages));
      assert.match(await read('#receipt'), /Len/);
      if (change) assert.ok((await read('#receipt')).includes(change));
      if (vote === 'care') {
        const beforeReview = await read('#receipt');
        await click('#rewind');
        await click('[data-week="4"]');
        await click('#next');
        assert.equal(await read('#receipt'), beforeReview);
      }
      await layout();
      await click('#again');
      assert.ok(await page.locator('#review').isDisabled());
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log('All choices passed at '+width+' × '+height);
  }
});
