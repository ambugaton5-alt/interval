// usage: node shots.cjs <port> <outdir> <tag>
const { chromium } = require('playwright');
const [port, out, tag] = process.argv.slice(2);
const sizes = [['phone', 412, 749], ['side', 808, 325], ['desk', 1366, 768]];
const routes = [['neck', '#/fretboard/shapes'], ['chords', '#/fretboard/chords'], ['intervals', '#/fretboard/intervals']];
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--mute-audio'] });
  const errs = [];
  for (const [sn, w, h] of sizes) for (const [rn, r] of routes) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: sn !== 'desk', isMobile: sn !== 'desk' });
    await ctx.addInitScript(() => { try { localStorage.setItem('interval.tour.v1', 'done'); localStorage.setItem('interval.start.v1', 'explore'); } catch (e) {} });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(`${sn}/${rn}: ${e.message}`));
    await p.goto(`http://localhost:${port}/${r}`); await p.waitForTimeout(2500);
    const bar = p.locator('.iv-neckbar:visible').first();
    if (await bar.count()) { await bar.scrollIntoViewIfNeeded().catch(() => {}); }
    await p.screenshot({ path: `${out}/${tag}-${sn}-${rn}.png` });
    const info = await p.evaluate(() => { const nb = [...document.querySelectorAll('.iv-neckbar')].find((e) => e.offsetParent); if (!nb) return null; const r = nb.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), top: Math.round(r.top), kids: [...nb.children].filter(c=>c.offsetParent).map((c) => (c.innerText || c.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()), overflowX: document.documentElement.scrollWidth > innerWidth }; });
    console.log(sn, rn, JSON.stringify(info));
    const more = p.locator('.iv-neckbar:visible .iv-mpop.is-more > summary').first();
    if (await more.count()) { await more.click(); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${tag}-${sn}-${rn}-more.png` }); }
    await ctx.close();
  }
  console.log('errors', errs.length, errs.slice(0, 5));
  await b.close();
})();
