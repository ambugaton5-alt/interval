'use strict';
// Start node dev/render/face/serve.mjs first. Each address gets an empty profile.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { join } = require('node:path');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute&day';
const failures = [];
function check(ok, message) { if (!ok) failures.push(message); }

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    for (const [width, height] of [[1720, 900], [3440, 1440]]) {
      for (const route of ['chunks', 'rects']) {
        const page = await browser.newPage({ viewport: { width, height } });
        page.on('pageerror', e => failures.push(e.message));
        // Simulate a link resolving to the wrong view without touching the checkout.
        if (process.env.FAULT === 'route') await page.route('**/face/addresses.js', async r => {
          const response = await r.fetch();
          const body = (await response.text()).replace("return view('chunks')", "return view('string')");
          await r.fulfill({ response, body });
        });
        await page.goto(url + '#/fretboard/shapes?route=' + route);
        await page.waitForFunction(() => window.stage?.lent && stage.glossary && stage.library);
        const actual = await page.evaluate(() => {
          const { state, scene, menu } = stage;
          return {
            name: menu.chosen(state).name,
            letters: scene.ink.filter(x => x.t === 'text' && /^[XYZ]$/.test(x.text)).length,
            blocks: scene.ink.filter(x => x.closed && ['first', 'second'].includes(x.tone)).length
          };
        });
        const ok = route === 'chunks'
          ? actual.name === 'Three-note chunks' && actual.letters === 6
          : actual.name === 'Blocks of the pentatonic' && actual.blocks > 0;
        check(ok, width + ' ' + route + ' drew ' + JSON.stringify(actual));
        if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, route + '-' + width + '.png') });
        if (route === 'chunks') {
          await page.evaluate(() => stage.open({ id: 'find' }));
          await page.locator('input.find').fill('Na System');
          const hit = await page.locator('ul.list button.first').allTextContents();
          check(hit[0]?.startsWith('3 notes per string'), width + ' Na System found ' + JSON.stringify(hit));
          await page.evaluate(() => stage.goTo(stage.glossary.t['three-nps'].g.see[1]));
          const sys = await page.evaluate(() => stage.state.sys);
          check(sys === 'nps', width + ' 3NPS word link opened ' + sys);
        }
        await page.close();
      }
    }
    if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
    else console.log('1720 and 3440 passed. Six chunk letters, pentatonic blocks, Na System first result and 3NPS word link.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
