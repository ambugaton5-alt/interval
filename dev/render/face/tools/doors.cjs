'use strict';
// Run serve.mjs first. Set SHOTS to a directory for the review sheets.
const { chromium } = require(process.env.PW || 'playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const cases = [
  ['Am', 'dorian', 5],
  ['E', 'phrygianDominant', 1],
  ['Em', 'minor', 1]
];
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: [
      '--mute-audio',
      '--enable-unsafe-webgpu',
      '--use-webgpu-adapter=swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-gpu-watchdog'
    ]
  });
  try {
    let checks = 0;
    for (const [width, height] of [
      [1720, 900],
      [3440, 1440]
    ])
      for (const light of ['day', 'night']) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }),
          errors = [];
        page.on('pageerror', (e) => errors.push(e.stack));
        await page.goto(
          'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?mute&' + (process.env.LIT ? '' : 'flat&') + light
        );
        await page.waitForFunction(() => window.stage?.library && stage.catalogue);
        const check = async () => {
          const bad = await page.evaluate(() => {
            const e = stage.ex,
              g = stage.M.idea,
              r = g.pic,
              err = [],
              col = document.querySelector('#idea');
            if (!stage.scene.drawn?.length && e.step !== 'alone') err.push('no ink');
            if (col.scrollWidth > col.clientWidth + 2) err.push('column too wide');
            for (const p of e.at) {
              if (p.x < r.x + 4 * g.k || p.y < r.y + 4 * g.k || p.x > r.x + r.w - 4 * g.k || p.y > r.y + r.h - 4 * g.k)
                err.push('off paper');
              if (e.at.some((q) => p !== q && Math.hypot(p.x - q.x, p.y - q.y) < 8.2 * g.k)) err.push('pieces touch');
              if (!stage.scene.notes.some((q) => q.s === p.note.s && q.f === p.note.f && q.midi === p.note.midi))
                err.push('missing on neck');
            }
            return err;
          });
          assert.deepEqual(bad, []);
          checks++;
        };
        const shot = async (name) => {
          if (!process.env.SHOTS) return;
          fs.mkdirSync(process.env.SHOTS, { recursive: true });
          await page.waitForTimeout(process.env.LIT ? 2500 : 380);
          await page.screenshot({ path: process.env.SHOTS + '/' + width + '-' + light + '-' + name + '.png' });
        };
        const click = (k) => page.locator('[data-k="' + k + '"]').click({ timeout: 3000 });
        const original = await page.evaluate(() => {
          stage.openSong(stage.list.find((t) => t.id === 'v2:four-chords-g'));
          const s = JSON.stringify(stage.state);
          stage.showIdea('doors');
          return s;
        });
        assert.equal(await page.evaluate(() => stage.ex?.id), 'doors');
        assert.equal(await page.evaluate(() => stage.ex.symbol), 'Em');
        assert.equal(await page.evaluate(() => stage.scene.notes.length), 3);
        await check();
        await shot('chord');
        await click('d5notes');
        await check();
        await shot('five');
        await click('d7notes');
        await check();
        await click('dopen');
        assert(!(await page.evaluate(() => stage.scene.notes.some((p) => p.ring))));
        await click('dshow');
        await check();
        await click('idone');
        assert.equal(await page.evaluate(() => JSON.stringify(stage.state)), original);
        for (const [symbol, scale, from] of cases) {
          await page.evaluate((o) => stage.showIdea('doors', o), { symbol, scale, from, count: 7, seen: true });
          await check();
          await shot(symbol + '-grown');
          if (symbol === 'Am') {
            await click('d6');
            await check();
            await shot('colour');
          }
          await click('dopen');
          await check();
          await shot(symbol + '-ask');
          await click('dshow');
          await check();
          await shot(symbol + '-out');
          await click('dswap');
          await check();
          await click('dplay');
          await check();
          await shot(symbol + '-play');
          await click('dmemory');
          await check();
          await shot(symbol + '-memory');
          await click('dalone');
          await check();
          await shot(symbol + '-alone');
          assert.equal(await page.evaluate(() => stage.scene.notes.length), 0);
          await click('dlook');
          await check();
        }
        assert.deepEqual(errors, []);
        console.log(width, light, 'checked', checks);
        await page.close();
      }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
