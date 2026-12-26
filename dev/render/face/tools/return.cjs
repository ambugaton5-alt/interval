// Run with serve.mjs. Visit real rows, including a return through another page.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const address = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    for (const fault of [null, 'scroll', 'query']) {
      const p = await b.newPage({ viewport: { width: 1720, height: 900 } });
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      if (fault) await p.route('**/stage.js', async route => {
        const response = await route.fetch(), code = await response.text();
        const body = fault === 'scroll' ? code.replace('body.scrollTop = top;', 'body.scrollTop = 0;') :
          code.replace('rows: shelf ?', 'rows: false ?');
        assert.notEqual(code, body);
        await route.fulfill({ response, body });
      });
      await p.goto(address);
      await p.waitForFunction(() => window.stage?.glossary && stage.library && stage.band.ready() && stage.catalogue);
      const check = async (tab, query, selector) => {
        const data = () => p.evaluate(() => {
          const body = document.querySelector('#panel .body');
          return [stage.ui.panel?.id, stage.ui.books, body?.querySelector('.find')?.value, body?.scrollTop,
            document.activeElement?.textContent.slice(0, 50)];
        });
        if (tab === 'find') await p.keyboard.press('/');
        else {
          await p.evaluate(() => stage.go('library'));
          await p.click('[data-k=t' + tab + ']');
        }
        await p.locator('#panel input.find').fill(query);
        const target = p.locator('#panel ' + selector).last();
        await target.scrollIntoViewIfNeeded();
        await target.focus();
        const before = await data();
        if (tab !== 'find' && tab !== 'chords') assert.ok(before[3] > 0, 'must scroll ' + tab);
        await target.click();
        await p.waitForFunction(id => stage.ui.panel?.id !== id, before[0]);
        await p.keyboard.press('Escape');
        const after = await data();
        if (fault) {
          const index = fault === 'scroll' ? 3 : 2;
          assert.notEqual(after[index], before[index], 'planted ' + fault + ' missed');
        } else assert.deepEqual(after, before, tab);
        console.log(fault || tab, before.slice(2, 4), after.slice(2, 4));
        await p.evaluate(() => stage.open(null));
      };
      await check('pictures', 'rhythm', '.card_');
      if (!fault) {
        await check('lessons', 'a', '.shelves button');
        await check('words', 'a', '.shelves button');
        await check('chords', 'Fm', 'button.pic');
        await check('find', 'voice leading', '.first');
        await check('find', 'tuner', '.first');
        await check('find', 'Fm', '.first');
        await check('find', 'D Dorian', '.first');
        // No frame between Enter and Escape. Simulate a native search
        // clear on the hidden field as well as verifying focus ownership.
        await p.keyboard.press('/');
        const again = await p.evaluate(() => {
          const box = document.querySelector('#panel input.find');
          box.value = 'tonicization';
          box.dispatchEvent(new Event('input'));
          box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
          const open = [stage.ex?.id, document.activeElement === box];
          box.value = '';
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
          return [...open, stage.ui.panel?.id, document.querySelector('#panel input.find')?.value, document.activeElement === box];
        });
        assert.deepEqual(again, ['secondary', false, 'find', 'tonicization', true]);
        await p.evaluate(() => stage.open(null));
        // Songs has its own field, sharing the results but not Find's return stack.
        await p.evaluate(() => stage.open({ id: 'songs' }));
        await p.locator('#panel input.find').fill('D Dorian funk');
        await p.locator('#panel .first').first().waitFor({ timeout: 3000 });
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
