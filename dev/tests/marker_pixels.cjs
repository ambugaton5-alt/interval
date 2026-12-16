// node --test dev/tests/marker_pixels.cjs (Playwright, Chrome, pngjs)
// Set MARKER_EVIDENCE to an output directory to retain captures and measurements.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const out = process.env.MARKER_EVIDENCE;
// Optional local finish, supplied exactly as in the matched whole-neck study.
const finish = process.env.MARKER_FINISH;
const viewport = { width: 1366, height: 768 };
const rows = [];
let server, url, browser;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  const [msg] = await once(server.stdout, 'data');
  url = msg.toString().match(/http:\/\/127.0.0.1:\d+\//)[0] + 'index.html#/fretboard/shapes?box=all';
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  if (out) mkdirSync(out, { recursive: true });
});
after(async () => {
  await browser?.close();
  server?.kill();
  if (out) writeFileSync(join(out, 'pixels.json'), JSON.stringify({ chrome: browser.version(), viewport, rows }, null, 2) + '\n');
});

// On the vermilion home square, isolate the pale lettering by green + blue.
// Exclude the bevel and the string. Screen pixels, not SVG or font metrics.
function ink(png, cx, cy, left = -10, right = 10) {
  const xs = [], ys = [];
  for (let y = -10; y <= 10; ++y) for (let x = left; x <= right; ++x) {
    // The square corners of the old sample reached the reflected strip
    // light on the curved shoulder. Measure the inscribed area only.
    if (Math.hypot(x+.5,y+.5)>10) continue;
    const i = 4 * ((cy + y) * png.width + cx + x);
    if (png.data[i + 1] + png.data[i + 2] > 300) { xs.push(x); ys.push(y); }
  }
  assert.ok(xs.length, 'no inscription in marker');
  return [Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1];
}

for (const theme of ['light', 'dark']) for (const [name, label, letter, acc] of [
  ['C', 'C', 0, 0], ['Db', 'D♭', 1, -1], ['Cs', 'C♯', 0, 1]
]) test(theme + ' ' + label + ' cold High / Standard → High', async t => {
  const p = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  t.after(() => p.close());
  if (finish) {
    const { variant } = require('../render/realism/material/variant.cjs');
    const body = variant(require('node:fs').readFileSync(join(__dirname, '../../folio-studio.js'), 'utf8'), finish);
    await p.route(/\/folio-studio\.js(?:\?.*)?$/, route => route.fulfill({ contentType:'application/javascript', body }));
  }
  await p.addInitScript(({ theme, letter, acc }) => {
    localStorage.setItem('interval.tour.v1', 'done');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme }));
    localStorage.setItem('interval.quality.visual', 'high');
    localStorage.setItem('interval.context.v1', JSON.stringify({ tonic: { letter, acc } }));
    window.bakes = [];
    const proto = CanvasRenderingContext2D.prototype, draw = proto.fillText;
    proto.fillText = function (text, ...rest) {
      const m = this.getTransform();
      // Match the measured centre at capture. The centred desktop neck
      // can put the second-fret accidental past x=300 in the 2× texture.
      if (this.canvas.width > 1000 && (text === 'C' || text === 'D'))
        window.bakes.push({ width: this.canvas.width, x: m.e, y: m.f, scale: m.a, fonts: document.fonts.status });
      return draw.call(this, text, ...rest);
    };
  }, { theme, letter, acc });
  await p.goto(url);
  const selector = '.iv-at-neck .udf-board g.k-tonic[data-id="4:' + (acc ? 2 : 1) + '"]';
  const mark = p.locator(selector);
  await mark.waitFor({ state: 'visible' });
  async function settle(scale) {
    await p.waitForFunction(selector => document.querySelector(selector)?.hasAttribute('data-glaze'), selector);
    await p.waitForFunction(scale => {
      const c = document.querySelector('.iv-at-neck canvas.pc-porcelain') ||
        document.querySelector('.iv-at-neck canvas.fo-cards');
      return c?.width > 0 && c.width === scale * c.clientWidth && document.fonts.status === 'loaded';
    }, scale);
    // The entry animation overshoots its final size. Two frames can still
    // catch udf-pop in flight, especially when High is ready immediately.
    await p.waitForFunction(selector => {
      const face = document.querySelector(selector + ' .udf-n-shape');
      return face && !face.getAnimations().some(a => a.animationName === 'udf-pop' && a.playState !== 'finished');
    }, selector);
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  }
  async function capture(stage) {
    const data = await mark.evaluate(e => {
      const r = e.querySelector('.udf-n-shape').getBoundingClientRect();
      const board=e.closest('.udf-board');
      const c = board.querySelector('canvas.pc-porcelain') || board.querySelector('canvas.fo-cards');
      const x = r.x + r.width / 2, y = r.y + r.height / 2;
      const a = c.getBoundingClientRect();
      const bake = window.bakes.findLast(b => b.width === c.width &&
        Math.abs(b.x - 2 * (x - a.x)) < 2 && Math.abs(b.y - 2 * (y - a.y)) < 2);
      return { x: Math.round(x), y: Math.round(y), label: e.dataset.label, dpr: devicePixelRatio,
        face: r.width, backing: c.width, bake };
    });
    const { x, y } = data;
    const clip = (acc || stage === 'attack') ? { x: x - 65, y: y - 55, width: 130, height: 110 } : undefined;
    const filename = [theme, name, stage].join('-') + '.png';
    const png = PNG.sync.read(await p.screenshot({ clip, path: out && join(out, filename) }));
    const cx = clip ? 65 : x, cy = clip ? 55 : y;
    const bounds = ink(png, cx, cy);
    const accidental = acc ? ink(png, cx, cy, 4, 10) : null;
    rows.push({ filename, ...data, bounds, accidental });
    t.diagnostic(JSON.stringify(rows.at(-1)));
    assert.equal(data.label, label);
    assert.equal(await p.evaluate(() => document.documentElement.style.colorScheme), theme);
    assert.equal(data.dpr, 1);
    assert.ok(bounds[0] >= (acc ? 12 : 9) && bounds[1] >= (acc ? 8 : 10), 'undersized glyph');
    if (acc) assert.ok(accidental[0] >= 3 && accidental[1] >= 6, 'missing accidental');
    if (stage !== 'attack') {
      // DOMRect edges can land on adjacent float values after translation.
      assert.ok(Math.abs(data.face - 27) < .0001, 'expected a 27 px face, measured ' + data.face);
      assert.equal(data.bake?.scale, 2);
    }
    return bounds.concat(accidental || []);
  }
  await settle(2);
  const cold = await capture('cold');
  await p.evaluate(() => IntervalQuality.set('visual', 'standard'));
  await settle(1);
  await p.evaluate(() => IntervalQuality.set('visual', 'high'));
  await settle(2);
  const warm = await capture('warm');
  assert.ok(warm.every((v, i) => Math.abs(v - cold[i]) <= 1), 'cold and warm disagree');
  if (!acc) {
    const { x, y } = rows.at(-1);
    await p.mouse.click(x, y);
    await p.waitForFunction(({ x, y }) => {
      if(window.porcelain?.ready){
        const board=porcelain.board;
        const mark=board.marks.find(k=>k.id==='4:1');
        return !!mark && porcelain.active.some(a=>a.id===mark.id&&a.gain>.25);
      }
      const c = document.querySelector('.iv-at-neck canvas.ivl-glass'), a = c.getBoundingClientRect();
      return c.getContext('2d').getImageData(2 * (x - a.x), 2 * (y - a.y - 7), 1, 1).data[3] > 200;
    }, { x, y });
    await capture('attack');
  }
});
