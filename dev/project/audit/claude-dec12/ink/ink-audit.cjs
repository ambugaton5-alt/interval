// Opus fretboard-ink audit probe. Disposable profiles, counts only, optional PNG crops to argv[2].
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const root = require('node:path').resolve(__dirname, '../../../../..');
const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });

const diff = (a, b) => { let n = 0; for (let i = 0; i < a.data.length; i += 4) if (a.data.readUInt32LE(i) !== b.data.readUInt32LE(i)) n++; return n; };

async function open(browser, base, route, vp, webgl) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem('interval.tour.v1', 'done');
    localStorage.setItem('interval.quality.visual', 'high');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: 'light' }));
  });
  await page.goto(base + 'index.html' + route);
  const board = page.locator('.iv-at-neck .udf-board:visible').first();
  await board.locator('.udf-n[data-s]').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => window.IntervalFretboardState && window.IVFbCalliper);
  if (webgl) await board.locator('canvas.fo-cards').waitFor({ state: 'visible' });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  return { page, board, errors };
}

async function shot(loc) { return PNG.sync.read(await loc.screenshot({ animations: 'disabled' })); }
const settle = (page, ms = 500) => page.waitForTimeout(ms);

async function run(base, webgl) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', webgl ? '--enable-unsafe-swiftshader' : '--disable-webgl'] });
  const tag = webgl ? 'lit' : 'nogl';
  const res = { webgl };
  try {
    const { page, board, errors } = await open(browser, base, '#/fretboard/shapes?box=all&calliper=1', { width: 1366, height: 768 }, webgl);
    const scroller = board.locator('.udf-scroller');

    // 1. paint order around the board
    res.stack = await scroller.evaluate(el => Array.from(el.children, c => {
      const cs = getComputedStyle(c);
      return `${c.tagName.toLowerCase()}.${(c.getAttribute('class') || '').trim().replace(/\s+/g, '.')} z=${cs.zIndex} blend=${cs.mixBlendMode} op=${cs.opacity}`;
    }));
    res.groups = await board.evaluate(el => Array.from(el.querySelectorAll('svg g[class^="udf-l-"], svg g[class^="udf-g-"]'), g => {
      const cs = getComputedStyle(g);
      return `${g.getAttribute('class')} n=${g.childElementCount} op=${cs.opacity} vis=${cs.visibility}`;
    }).filter(s => !/ n=0 /.test(s)));

    // 2. each optional printed relationship, toggled on then off, measured on the visible scroller
    const modes = {
      octaves: [{ octaves: false }, { octaves: true }],
      triadsInBox: [{ triadsInBox: false }, { triadsInBox: true }],
      rectstack: [{ boxSys: 'caged' }, { boxSys: 'rectstack' }],
      chunks3nps: [{ boxSys: '3nps', chunks3nps: false }, { boxSys: '3nps', chunks3nps: true }],
    };
    const before = await page.evaluate(() => JSON.stringify(window.IntervalFretboardState.get()));
    res.modes = {};
    for (const [name, [a, b]] of Object.entries(modes)) {
      await page.evaluate(s => window.IntervalFretboardState.set(s), a); await settle(page);
      const off = await shot(scroller);
      const nodesOff = await board.evaluate(el => el.querySelectorAll('.fb-fb2-layer *').length);
      await page.evaluate(s => window.IntervalFretboardState.set(s), b); await settle(page);
      const on = await shot(scroller);
      const nodesOn = await board.evaluate(el => el.querySelectorAll('.fb-fb2-layer *').length);
      if (out) writeFileSync(join(out, `${tag}-${name}-on.png`), PNG.sync.write(on));
      await page.evaluate(s => window.IntervalFretboardState.set(s), a); await settle(page);
      const back = await shot(scroller);
      res.modes[name] = { nodesOff, nodesOn, changedOn: diff(off, on), changedBack: diff(off, back) };
    }
    await page.evaluate(s => window.IntervalFretboardState.set(JSON.parse(s)), before); await settle(page);

    // 3. ownership: hide each visible paint source in turn and count the pixels it contributed
    const base0 = await shot(scroller);
    if (out) writeFileSync(join(out, `${tag}-base.png`), PNG.sync.write(base0));
    const sources = await board.evaluate(el => {
      const list = [];
      el.querySelectorAll('.udf-scroller > *').forEach((c, i) => list.push({ sel: `.udf-scroller > :nth-child(${i + 1})`, name: (c.tagName + '.' + (c.getAttribute('class') || '')).trim() }));
      el.querySelectorAll('svg g[class^="udf-l-"], svg g[class^="udf-g-"]').forEach(g => { if (g.childElementCount) list.push({ sel: `g.${g.getAttribute('class').split(' ')[0]}`, name: g.getAttribute('class') }); });
      return list;
    });
    res.ownership = {};
    for (const s of sources) {
      const n = await board.evaluate((el, sel) => { const t = el.querySelectorAll(sel); t.forEach(x => x.style.setProperty('visibility', 'hidden', 'important')); return t.length; }, s.sel);
      if (!n) continue;
      await settle(page, 80);
      const h = await shot(scroller);
      await board.evaluate((el, sel) => el.querySelectorAll(sel).forEach(x => x.style.removeProperty('visibility')), s.sel);
      res.ownership[s.name] = diff(base0, h);
    }
    await settle(page, 200);

    // 4. Calliper: measure 1st and 5th, capture, then look for the sibling
    await scroller.evaluate(el => {
      const c = Array.from(el.querySelectorAll('.udf-n[data-s]'), n => ({ s: +n.dataset.s, f: +n.dataset.f }));
      return window.IVFbCalliper.measureCells(el, c[0], c[4]);
    });
    await settle(page);
    const cal = await shot(scroller);
    if (out) writeFileSync(join(out, `${tag}-calliper.png`), PNG.sync.write(cal));
    res.calliper = await scroller.evaluate(el => {
      const o = el.querySelector(':scope > svg.fb-calliper-overlay');
      if (!o) return null;
      const cs = getComputedStyle(o);
      return { z: cs.zIndex, kids: Array.from(o.querySelectorAll('*'), k => k.getAttribute('class')).filter(Boolean).slice(0, 20) };
    });
    res.calliperPixels = diff(base0, cal);
    res.errors = errors;
    await page.close();
  } finally { await browser.close(); }
  console.log(JSON.stringify(res, null, 1));
}

(async () => {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { cwd: root, windowsHide: true });
  try {
    const [msg] = await once(server.stdout, 'data');
    const base = msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    for (const w of (process.env.ONLY ? [process.env.ONLY === 'lit'] : [true, false])) await run(base, w);
  } finally { server.kill(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
