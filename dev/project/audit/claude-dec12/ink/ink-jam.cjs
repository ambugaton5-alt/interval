// Opus fretboard-ink audit: Jam Write at 412 x 749, lit, light and dark. Crops only.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const root = require('node:path').resolve(__dirname, '../../../../..');
const out = process.argv[2]; mkdirSync(out, { recursive: true });
(async () => {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { cwd: root, windowsHide: true });
  const [msg] = await once(server.stdout, 'data');
  const base = msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  const res = {};
  try {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width: 412, height: 749 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(t => {
        localStorage.setItem('interval.tour.v1', 'done');
        localStorage.setItem('interval.quality.visual', 'high');
        localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: t }));
      }, theme);
      await page.goto(base + 'index.html#/jam?key=F&bars=F%20Fm%20F%20Fm');
      await page.waitForSelector('[data-k="jam-mode:write"]', { timeout: 20000 });
      await page.click('[data-k="jam-mode:write"]');
      await page.waitForTimeout(2500);
      const neck = page.locator('.iv-jam-neck').first();
      await neck.screenshot({ path: join(out, `jam-write-${theme}.png`) });
      res[theme] = await page.evaluate(() => {
        const host = document.querySelector('.iv-jam-neck');
        const ns = Array.from(host.querySelectorAll('.udf-n[data-s]'));
        const b = ns.map(n => n.getBoundingClientRect()).filter(r => r.width);
        const labels = ns.map(n => (n.querySelector('.udf-n-label') || {}).textContent).filter(Boolean);
        const rings = host.querySelectorAll('.udf-n-ring > *, [class*="ring"]').length;
        const canv = Array.from(host.querySelectorAll('canvas'), c => c.className);
        const leg = host.querySelector('.iv-mk-legend');
        return { notes: ns.length, w: b.length ? Math.round(Math.min(...b.map(r => r.width))) : null, labels: [...new Set(labels)], ringNodes: rings, canvases: canv, legend: leg ? leg.innerText.replace(/\s+/g, ' ') : null, lit: !!host.querySelector('.ivl-lit') };
      });
      res[theme].errors = errors;
      await page.close();
    }
  } finally { await browser.close(); server.kill(); }
  console.log(JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exitCode = 1; });
