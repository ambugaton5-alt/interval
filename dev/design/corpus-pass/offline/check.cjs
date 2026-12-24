// Plays the finished offline file with the network off, at phone and desktop sizes.
//   NODE_PATH=<playwright> node dev/design/corpus-pass/offline/check.cjs <file.html> [--shots]
const { chromium } = require('playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const file = process.argv[2], shots = process.argv.includes('--shots');
let fails = 0;
const ok = (c, m) => { if (!c || process.argv.includes('-v')) console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h] of [[412, 749], [320, 568], [808, 325], [1366, 768]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, offline: true }), p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => ok(false, `${w} page error: ${e.message}`));
    await p.goto(pathToFileURL(path.resolve(file)).href);
    const at = `${w}×${h}`;
    const ids = await p.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.id));
    const fit = () => p.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('button, a.back, a.next')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim().slice(0, 20)) }));
    let f = await fit(); ok(f.wide <= 0 && !f.small.length, `${at} contents fit${f.small.length ? ' small: ' + f.small.join(',') : ''}`);
    if (shots && w === 412) await p.screenshot({ path: path.join(__dirname, 'cache', 'shot-contents.png') });
    for (const id of ids) {
      await p.evaluate((id) => { location.hash = id; }, id); await p.waitForTimeout(150);
      f = await fit(); ok(f.wide <= 0 && !f.small.length && (await p.locator(`#${id}`).isVisible()), `${at} ${id} shows and fits${f.wide > 0 ? ' wide ' + f.wide : ''}${f.small.length ? ' small: ' + f.small.join(',') : ''}`);
      if (w !== 412) continue;
      // every sound button starts something and the page stays error-free
      const n = await p.locator(`#${id} [data-w=hear] [data-clip]`).count();
      for (let i = 0; i < n; i++) { await p.locator(`#${id} [data-w=hear] [data-clip]`).nth(i).tap(); await p.waitForTimeout(120); ok(await p.evaluate(() => !!live), `${id} sound ${i + 1} plays`); }
      const st = p.locator(`#${id} [data-w=states]`);
      for (let i = 0; i < (await st.count()); i++) {
        const fig = st.nth(i), segs = fig.locator('.seg button');
        for (let k = 0; k < Math.max(1, await segs.count()); k++) {
          if (await segs.count()) await segs.nth(k).tap();
          if (await fig.locator('.play').count()) { await fig.locator('.play').tap(); await p.waitForTimeout(120); ok(await p.evaluate(() => !!live), `${id} figure ${i + 1} state ${k + 1} plays`); await fig.locator('.play').tap(); }
        }
      }
      const band = p.locator(`#${id} [data-w=band]`);
      for (let i = 0; i < (await band.count()); i++) {
        const bd = band.nth(i), now = () => bd.locator('.now').allInnerTexts().then((x) => x.join());
        await bd.locator('.play').scrollIntoViewIfNeeded(); await bd.locator('.play').tap(); await p.waitForTimeout(500);
        ok(/Count-in/.test(await bd.locator('.count').innerText()), `${id} band ${i + 1} counts in`);
        const bar = await bd.evaluate((e) => JSON.parse(e.dataset.vars)[0]); const secs = (bar.beats * 60) / bar.bpm;
        await p.waitForTimeout(secs * 1000 * 1.5);
        const first = await now();
        ok(first.length > 0, `${id} band ${i + 1} lights bar 1 (${first})`);
        if (await bd.locator('.seg button').count() > 1) {
          await p.waitForTimeout(secs * 1000); const was = await bd.evaluate((e) => [...e.querySelectorAll('.bars span')].findIndex((s) => s.classList.contains('now')));
          await bd.locator('.seg button').nth(1).tap(); await p.waitForTimeout(200);
          const after = await bd.evaluate((e) => [...e.querySelectorAll('.bars span')].findIndex((s) => s.classList.contains('now')));
          ok(after === was && (await p.evaluate(() => !!live)), `${id} band ${i + 1} switch keeps its place (bar ${was + 1} → ${after + 1})`);
          if (shots) await bd.screenshot({ path: path.join(__dirname, 'cache', `shot-${id}-band${i}.png`) });
        }
        await bd.locator('.play').tap(); ok(!(await p.evaluate(() => !!live)), `${id} band ${i + 1} stops`);
      }
      if (shots) await p.screenshot({ path: path.join(__dirname, 'cache', `shot-${id}.png`) });
    }
    await c.close();
  }
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exitCode = fails ? 1 : 0;
})();
