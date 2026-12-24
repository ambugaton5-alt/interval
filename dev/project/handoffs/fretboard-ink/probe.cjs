// Baseline audit only. Uses disposable profiles, reports counts, saves no images.
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const root = resolve(__dirname, '../../../..');

function changed(a, b) {
  assert.equal(a.width, b.width);
  assert.equal(a.height, b.height);
  let count = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    if (a.data.readUInt32LE(i) !== b.data.readUInt32LE(i)) count++;
  }
  return count;
}

async function inspect(base, webgl) {
  const browser = await chromium.launch({ channel: 'chrome', args: [
    '--mute-audio', webgl ? '--enable-unsafe-swiftshader' : '--disable-webgl'
  ] });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 },
      deviceScaleFactor: 1, serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem('interval.tour.v1', 'done');
      localStorage.setItem('interval.quality.visual', 'high');
      localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: 'light' }));
    });
    const res = await page.goto(base + 'index.html#/fretboard/shapes?box=all&calliper=1');
    const hash = createHash('sha256').update(await res.body()).digest('hex').slice(0, 12);
    const board = page.locator('.iv-at-neck .udf-board:visible').first();
    await board.locator('.udf-n[data-s]').first().waitFor({ state: 'attached' });
    await page.waitForFunction(() => window.IVFbCalliper && window.IntervalFretboardState);
    if (webgl) await board.locator('canvas.fo-cards').waitFor({ state: 'visible' });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.mouse.move(0, 0);
    const scroller = board.locator('.udf-scroller');
    const capture = async () => PNG.sync.read(await scroller.screenshot({ animations: 'disabled' }));
    const octaves = async enabled => {
      await page.evaluate(octaves => window.IntervalFretboardState.set({ octaves }), enabled);
      await board.locator('.fb-octave-arc').first().waitFor({ state: enabled ? 'attached' : 'detached' });
      return capture();
    };
    const off = await octaves(false);
    const on = await octaves(true);
    const info = await board.evaluate(el => {
      const arcs = el.querySelectorAll('.fb-octave-arc');
      const parent = arcs[0].parentElement.parentElement;
      return { printed: el.classList.contains('fw-printed'), arcs: arcs.length,
        parent: parent.getAttribute('class'), opacity: getComputedStyle(parent).opacity };
    });
    assert.equal(info.printed, webgl, 'Expected a lit print and a separate unprinted control');
    const back = await octaves(false);
    const measured = await scroller.evaluate(el => {
      const cells = Array.from(el.querySelectorAll('.udf-n[data-s]'),
        n => ({ s: +n.dataset.s, f: +n.dataset.f }));
      return !!window.IVFbCalliper.measureCells(el, cells[0], cells[4]);
    });
    assert.ok(measured, 'Calliper did not resolve the note pair');
    const overlay = scroller.locator(':scope > svg.fb-calliper-overlay');
    const result = { hash, chrome: browser.version(), webgl, ...info,
      crop: [on.width, on.height], changedOn: changed(off, on), changedBack: changed(off, back),
      calliperSiblings: await overlay.count(), pills: await overlay.locator('.fb-calliper-pill').count() };
    console.log(JSON.stringify(result));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

(async () => {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { cwd: root, windowsHide: true });
  try {
    const [msg] = await once(server.stdout, 'data');
    const base = msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    for (const webgl of [true, false]) await inspect(base, webgl);
  } finally {
    server.kill();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
