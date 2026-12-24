// Plays the finished offline file with the network off.
const { chromium } = require('playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  for (const [w, h] of [[412, 749], [360, 640], [320, 568], [808, 325], [1366, 768]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, offline: true }), p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => ok(false, `${w} page error: ${e.message}`));
    await p.goto(pathToFileURL(path.join(__dirname, 'Interval-lessons.html')).href);
    const at = `${w}×${h}`;
    const shot = (n) => w === 412 && p.screenshot({ path: path.join(__dirname, 'proof', 'phone-' + n + '.png') });
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const small = () => p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).length);
    ok((await wide()) <= 0 && (await small()) === 0, `${at} lesson 1 fits, every button 44 px`);
    const neck = p.locator('#LX-FIFTHS .neck');
    if (w === 412) { const r = await neck.locator('.play').boundingBox(); ok(r.y + r.height < h, `${at} first Play key is on the first screen (${Math.round(r.y + r.height)} px)`); }
    await neck.getByText('Move up to fret 6').tap();
    await neck.locator('.play').tap();
    await p.waitForFunction(() => live && document.querySelector('.board i') && (ctx.currentTime > 2.9));
    await shot('neck');
    ok(await neck.locator('i').count() === 1, `${at} the sounding note is ringed`);
    await p.waitForFunction(() => !live, null, { timeout: 8000 });
    ok(await neck.locator('i').count() === 0 && (await neck.locator('.play').innerText()) === 'Play', `${at} neck ends cleanly`);
    await p.locator('#LX-FIFTHS .chord').nth(0).tap(); await p.waitForTimeout(200); await p.locator('#LX-FIFTHS .chord').nth(1).tap(); await p.waitForTimeout(200);
    ok(await p.locator('.chord.on').count() === 1, `${at} Am then A, one at a time`);
    await shot('chords');
    await p.locator('#LX-FIFTHS a[href="#HLS-KEYS"]').last().tap();
    ok(await p.locator('#HLS-KEYS h1').isVisible() && !(await p.evaluate(() => !!live)) && (await wide()) <= 0, `${at} link opens lesson 2, sound stops, page fits`);
    const band = p.locator('#HLS-KEYS .band'), bar = () => band.locator('.now').allInnerTexts().then((x) => x.join());
    await band.locator('.play').tap();
    await p.waitForTimeout(700);
    ok(/Count-in: [1-4]/.test(await band.locator('.cue').innerText()) && (await bar()) === '', `${at} four clicks first`);
    if (w === 412) {
      const seen = [];
      for (let i = 0; i < 78; i++) { const x = await bar(); if (x && x !== seen.at(-1)) seen.push(x); await p.waitForTimeout(250); }
      ok(seen.join(' ').startsWith('Am Dm G C Am'), `${at} loops: ${seen.join(' ')}`);
      await p.waitForFunction(() => document.querySelector('#HLS-KEYS .now')?.textContent === 'Dm');
      await band.getByText('In D', { exact: true }).tap(); await p.waitForTimeout(250);
      ok((await bar()) === 'Em', `${at} switching to D during Dm lands on ${await bar()}`);
      await shot('band');
      await p.locator('#HLS-KEYS .neck .play').tap(); await p.waitForTimeout(200);
      ok((await band.locator('.play').innerText()) === 'Play along', `${at} Play on the neck stops the band`);
      await p.locator('#HLS-KEYS .scroll').first().scrollIntoViewIfNeeded(); await shot('help');
    }
    await c.close();
  }
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exitCode = fails ? 1 : 0;
})();
