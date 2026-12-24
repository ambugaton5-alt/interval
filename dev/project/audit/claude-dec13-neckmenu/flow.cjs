const { chromium } = require('playwright');
const port = process.argv[2], out = process.argv[3];
const assert = (c, m) => { if (!c) throw new Error('FAIL ' + m); console.log('ok  ' + m); };
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--mute-audio'] });
  const errs = [];
  for (const [sn, w, h] of [['phone', 412, 749], ['desk', 1366, 768]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: sn === 'phone', isMobile: sn === 'phone' });
    await ctx.addInitScript(() => { try { localStorage.setItem('interval.tour.v1', 'done'); } catch (e) {} });
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(`${sn}: ${e.message}`));
    const k = (x) => p.locator(`[data-k="${x}"]:visible`).first();
    const tools = async (nb) => { await k(`${nb}-more`).click(); await p.waitForTimeout(250); };
    const items = async (nb) => p.$$eval(`[data-k="${nb}-more-pop"] .iv-menu > *`, (els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => (e.classList.contains('iv-menu-h') ? '## ' : (e.getAttribute('aria-checked') === 'true' ? '[x] ' : e.getAttribute('aria-checked') === 'false' ? '[ ] ' : '- ')) + (e.querySelector('.iv-menu-t') || e).textContent.trim()));
    await p.goto(`http://localhost:${port}/#/fretboard/shapes`); await p.waitForTimeout(2500);
    await tools('at-nb'); const list = await items('at-nb'); console.log(sn, 'Neck Tools:', list.join(' | '));
    assert(list.some((x) => x.includes('Compare with C minor')) === (sn === 'phone'), `${sn}: Compare in menu only on narrow`);
    assert(!list.some((x) => /Live Listen|CAGED|Ghost|Formula|Octave|Triads|3NPS/.test(x)), `${sn}: no duplicates of Show / Box display / Listen`);
    await p.keyboard.press('Escape');
    // Compare on
    if (sn === 'phone') { await tools('at-nb'); await k('at-nb-more:fb-compare').click(); } else await k('at-nb-key:fb-compare').click();
    await p.waitForTimeout(900);
    const chip = await k('at-nb-key:fb-compare').innerText().catch(() => '');
    assert(/Comparing/.test(chip), `${sn}: compare key on bar reads "${chip}"`);
    const keyChip = await p.locator('[aria-label^="Key:"]').first().getAttribute('aria-label');
    assert(/C (natural )?minor/.test(keyChip), `${sn}: key chip follows (${keyChip})`);
    await p.screenshot({ path: `${out}/flow-${sn}-compare.png` });
    await k('at-nb-key:fb-compare').click(); await p.waitForTimeout(900);
    const keyBack = await p.locator('[aria-label^="Key:"]').first().getAttribute('aria-label');
    assert(/C major/.test(keyBack), `${sn}: back to C major`);
    assert(sn === 'desk' || !(await p.locator('[data-k="at-nb-key:fb-compare"]').first().isVisible()), `${sn}: compare key hides again on narrow`);
    // Measure
    if (sn === 'phone') { await tools('at-nb'); await k('at-nb-more:fb-calliper').click(); } else await k('at-nb-key:fb-calliper').click();
    await p.waitForTimeout(1200);
    const mtxt = await k('at-nb-key:fb-calliper').innerText().catch(() => '');
    assert(/Measuring/.test(mtxt), `${sn}: measure key reads "${mtxt}"`);
    await p.screenshot({ path: `${out}/flow-${sn}-measure.png` });
    await k('at-nb-key:fb-calliper').click(); await p.waitForTimeout(800);
    // Box display and Show menus
    await k('at-nb-boxes').click(); await p.waitForTimeout(250);
    const bx = await p.$$eval('[data-k="at-nb-boxes-pop"] .iv-menu > *', (els) => els.map((e) => e.textContent.trim().split('\n')[0]));
    console.log(sn, 'Box display:', bx.join(' | ')); assert(bx.some((x) => /Rectangles and stacks/.test(x)), `${sn}: outlines in Box display`);
    await p.screenshot({ path: `${out}/flow-${sn}-boxes.png` }); await p.keyboard.press('Escape');
    await k('at-nb-show').click(); await p.waitForTimeout(250);
    const sh = await p.$$eval('[data-k="at-nb-show-pop"] .iv-menu > *', (els) => els.map((e) => e.textContent.trim()));
    assert(sh.some((x) => /Where the B string shifts/.test(x)), `${sn}: B-string guide in Show`); await p.keyboard.press('Escape');
    // Chords, Intervals, Jam
    await p.goto(`http://localhost:${port}/#/fretboard/chords`); await p.waitForTimeout(1800);
    await tools('fb-nb'); console.log(sn, 'Chords Tools:', (await items('fb-nb')).join(' | ')); await p.screenshot({ path: `${out}/flow-${sn}-chords-tools.png` }); await p.keyboard.press('Escape');
    await k('fb-nb-show').click(); await p.waitForTimeout(250);
    console.log(sn, 'Chords Show:', (await p.$$eval('[data-k="fb-nb-show-pop"] .iv-menu > *', (els) => els.map((e) => e.textContent.trim()))).join(' | ')); await p.keyboard.press('Escape');
    await p.goto(`http://localhost:${port}/#/fretboard/intervals`); await p.waitForTimeout(1800);
    await tools('ig-nb'); console.log(sn, 'Intervals Tools:', (await items('ig-nb')).join(' | ')); await p.keyboard.press('Escape');
    await p.goto(`http://localhost:${port}/#/fretboard/string`); await p.waitForTimeout(1800);
    if (await k('ln-nb-more').count()) { await tools('ln-nb'); console.log(sn, 'One string Tools:', (await items('ln-nb')).join(' | ')); await p.keyboard.press('Escape'); }
    await p.goto(`http://localhost:${port}/#/jam`); await p.waitForTimeout(2500);
    if (await k('jg-nb-more').count()) { await tools('jg-nb'); console.log(sn, 'Jam Options:', (await items('jg-nb')).join(' | ')); await p.screenshot({ path: `${out}/flow-${sn}-jam.png` }); }
    await ctx.close();
  }
  console.log('page errors', errs.length, errs.slice(0, 5));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
