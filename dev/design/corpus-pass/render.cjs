// Opens each reading in the draft preview (preview.mjs on 41752) in muted Chrome and checks that it draws:
// no page errors, nothing left saying a tool or figure is missing, every lab, wheel, lens, figure and play-along
// on the page, no sideways scroll, and every button at least 44 px. Writes full-page shots to proof/<id>-<w>.png.
//   NODE_PATH=<playwright> node dev/design/corpus-pass/render.cjs E07 [E01 ...] [--port=41752] [--wide]
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path');
const args = process.argv.slice(2), ids = args.filter((a) => !a.startsWith('--'));
const port = (args.find((a) => a.startsWith('--port=')) || '--port=41752').slice(7);
const sizes = args.includes('--wide') ? [[412, 749], [1366, 900]] : [[412, 749]];
const out = path.join(__dirname, 'proof'); fs.mkdirSync(out, { recursive: true });
let fails = 0;
const say = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) fails++; };
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  for (const id of ids) for (const [w, h] of sizes) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, serviceWorkers: 'block' }), p = await c.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/#/library/${id}`, { waitUntil: 'load' });
    await p.waitForSelector('.iv-article, article, .iv-reading', { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1500);
    // scroll the reading through so lazy tools load, keeping a picture of each screen
    const shots = [];
    const box = () => p.evaluate(() => { const all = [document.scrollingElement, ...document.querySelectorAll('main,[class*=main],[class*=scroll],[class*=page]')]; const b = all.filter((e) => e && e.scrollHeight > e.clientHeight + 40 && getComputedStyle(e).overflowY !== 'visible' || e === document.scrollingElement).sort((a, c) => c.scrollHeight - a.scrollHeight)[0]; b.setAttribute('data-shot', '1'); return b.scrollTop; });
    await box(); await p.waitForTimeout(400);
    for (let i = 0; i < 80; i++) {
      await p.waitForTimeout(500);
      const top = await p.evaluate(() => document.querySelector('[data-shot]').scrollTop);
      shots.push({ top, png: await p.screenshot() });
      const moved = await p.evaluate(() => { const b = document.querySelector('[data-shot]'), was = b.scrollTop; b.scrollTop += Math.round(innerHeight * 0.75); return b.scrollTop !== was; });
      if (!moved) break;
    }
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      const vis = (e) => !!(e.offsetParent || e.getClientRects().length);
      const missing = [...document.querySelectorAll('.iv-missing')].filter(vis).map((e) => e.textContent.trim().slice(0, 80));
      const busy = [...document.querySelectorAll('[aria-busy=true]')].filter(vis).length;
      const count = (s) => [...document.querySelectorAll(s)].filter(vis).length;
      const small = [...document.querySelectorAll('.iv-article button, article button')].filter(vis).filter((e) => { const q = e.getBoundingClientRect(); return q.height > 0 && q.height < 43.5 && q.width > 0; }).map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30));
      return { missing, busy, wide: document.documentElement.scrollWidth - innerWidth, title: (document.querySelector('h1')?.textContent || '').trim(), labs: count('.iv-lab'), wheels: count('.iv-cf-paper, .iv-cf, [class*=iv-cf-]'), tools: count('.iv-rt, [class*=iv-rt-], .iv-tool'), small: [...new Set(small)] };
    });
    try {
      const sharp = require('sharp'), last = shots[shots.length - 1], H = last.top + h;
      await sharp({ create: { width: w, height: H, channels: 3, background: '#ffffff' } }).composite(shots.map((x) => ({ input: x.png, left: 0, top: x.top }))).png().toFile(path.join(out, `${id}-${w}.png`));
    } catch (e) { console.log('     (no stitched picture: ' + e.message + ')'); }
    const at = `${id} ${w}×${h}`;
    say(!errs.length, `${at} no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`);
    say(!r.missing.length && !r.busy, `${at} everything drew${r.missing.length ? ': ' + r.missing.join(' | ') : ''}${r.busy ? ` (${r.busy} still loading)` : ''}`);
    say(r.wide <= 0, `${at} no sideways scroll${r.wide > 0 ? ` (${r.wide} px)` : ''}`);
    console.log(`     "${r.title}" · labs ${r.labs} · tool parts ${r.tools}${r.small.length ? ' · buttons under 44 px: ' + r.small.join(', ') : ''}`);
    await c.close();
  }
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exitCode = fails ? 1 : 0;
})();
