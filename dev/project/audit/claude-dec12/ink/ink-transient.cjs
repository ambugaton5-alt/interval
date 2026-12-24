// Opus fretboard-ink audit: transient cues on the lit Shapes board. Disposable profile, counts + crops.
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const root = require('node:path').resolve(__dirname, '../../../../..');
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const diff = (a, b) => { let n = 0; for (let i = 0; i < a.data.length; i += 4) if (a.data.readUInt32LE(i) !== b.data.readUInt32LE(i)) n++; return n; };

(async () => {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { cwd: root, windowsHide: true });
  const [msg] = await once(server.stdout, 'data');
  const base = msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const res = {};
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem('interval.tour.v1', 'done');
      localStorage.setItem('interval.quality.visual', 'high');
      localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: 'light' }));
    });
    await page.goto(base + 'index.html#/fretboard/shapes?box=all');
    const board = page.locator('.iv-at-neck .udf-board:visible').first();
    await board.locator('canvas.fo-cards').waitFor({ state: 'visible' });
    await page.waitForFunction(() => window.IntervalFretboardLayers);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.mouse.move(0, 0); await page.waitForTimeout(800);
    const scroller = board.locator('.udf-scroller');
    const shot = async () => PNG.sync.read(await scroller.screenshot({ animations: 'disabled' }));
    const hideSvg = v => board.evaluate((el, v) => { const s = el.querySelector('svg.udf-neck'); s.style.visibility = v ? 'hidden' : ''; }, v);
    const rest = await shot();

    // 1. keyboard focus on an empty cell
    const empty = await board.evaluate(el => {
      const taken = new Set(Array.from(el.querySelectorAll('.udf-n[data-s]'), n => n.dataset.s + ':' + n.dataset.f));
      const c = Array.from(el.querySelectorAll('.udf-cell[data-s]')).find(c => !taken.has(c.dataset.s + ':' + c.dataset.f));
      if (!c) return null;
      c.setAttribute('data-probe', '1');
      return { s: c.dataset.s, f: c.dataset.f, tab: c.getAttribute('tabindex'), focusable: c.tabIndex };
    });
    res.emptyCell = empty;
    const anyFocusable = await board.evaluate(el => Array.from(el.querySelectorAll('[tabindex]')).slice(0, 3).map(n => n.tagName + '.' + n.getAttribute('class') + ' ti=' + n.getAttribute('tabindex')));
    res.focusables = anyFocusable;
    await scroller.focus().catch(() => {});
    await page.keyboard.press('Tab');
    await page.waitForTimeout(300);
    res.focusAfterTab = await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + (a.getAttribute('class') || '') + ' ' + (a.getAttribute('aria-label') || '') : null; });
    const f1 = await shot(); res.focusPixels = diff(rest, f1);
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
    const f2 = await shot(); res.focusMovedPixels = diff(f1, f2);
    res.focusAfterArrow = await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + (a.getAttribute('class') || '') + ' ' + (a.getAttribute('aria-label') || '') : null; });
    writeFileSync(join(out, 'focus.png'), PNG.sync.write(f2));
    await page.mouse.click(5, 5); await page.waitForTimeout(400);

    // 2. tap an empty cell: the temporary note visit
    if (empty) {
      const box = await board.locator('.udf-cell[data-probe="1"]').boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(140);
      const v = await shot();
      res.visit = { nodes: await board.evaluate(el => el.querySelectorAll('.fw-visit').length), pixels: diff(rest, v) };
      await hideSvg(true); const vh = await shot(); await hideSvg(false);
      res.visit.fromSvg = diff(v, vh);
      writeFileSync(join(out, 'visit.png'), PNG.sync.write(v));
      await page.waitForTimeout(2500);
    }

    // 3. a struck note: what the colour-dodge and glass canvases contribute at the same moment
    const strike = async (hide) => {
      await board.evaluate((el, h) => el.querySelectorAll('canvas.ivl-over:not(.fo-cards)').forEach(c => { c.style.visibility = h ? 'hidden' : ''; }), hide);
      const n = board.locator('.udf-n[data-s="3"][data-f="5"]');
      const b = await n.boundingBox();
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await page.waitForTimeout(90);
      const s = await shot();
      await page.waitForTimeout(2500);
      return s;
    };
    const s1 = await strike(false), s2 = await strike(true), s3 = await strike(false);
    await board.evaluate(el => el.querySelectorAll('canvas.ivl-over').forEach(c => { c.style.visibility = ''; }));
    res.strike = { vsRest: diff(rest, s1), overGlassContribution: diff(s1, s2), repeatNoise: diff(s1, s3) };
    writeFileSync(join(out, 'strike.png'), PNG.sync.write(s1));

    // 4. live listening: bend lock ring on a sounding note
    const midi = await board.evaluate(el => { const n = el.querySelector('.udf-n[data-s="3"][data-f="5"]'); return n ? +(n.dataset.midi || 0) : 0; });
    await page.evaluate(m => window.IntervalFretboardLayers.handleLiveListenEvent({ type: 'frame', midi: (m || 60) + 0.3, conf: 0.9, bendSemis: 0.3, poly: false }), midi);
    await page.waitForTimeout(200);
    const bl = await shot();
    res.bendLock = { midi, nodes: await board.evaluate(el => el.querySelectorAll('.fb-bend-lock').length), pixels: diff(rest, bl) };
    await hideSvg(true); const blh = await shot(); await hideSvg(false);
    res.bendLock.fromSvg = diff(bl, blh);
    writeFileSync(join(out, 'bendlock.png'), PNG.sync.write(bl));
    res.errors = errors;
  } finally { await browser.close(); server.kill(); }
  console.log(JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exitCode = 1; });
