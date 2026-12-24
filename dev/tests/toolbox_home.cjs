// Disposable Chrome. IV_HOME_SOURCE=1 lets the two source modules run over a
// frozen site before regeneration. The default verifies the assembled app.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

let server, browser, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
});
after(async () => { await browser?.close(); server?.kill(); });

const key = name => '[data-k="' + name + '"]';
async function home(t, width, height, storage = {}) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: width < 900,
    permissions: [], serviceWorkers: 'block', reducedMotion: 'reduce'
  });
  const errors = [];
  page.on('pageerror', e => { t.diagnostic(e.stack); errors.push(e.message); });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(12000);
  if (process.env.IV_HOME_SOURCE) {
    const read = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
    const stand = read('stand/stand.js').replace('`/*@@CSS@@*/`', () => JSON.stringify(read('stand/stand.css')));
    const tour = read('tour/tour.js');
    await page.route(/\/(stand|tour)\.js(?:\?|$)/, route => route.fulfill({
      contentType: 'text/javascript', body: route.request().url().includes('/stand.js') ? stand : tour
    }));
  }
  await page.addInitScript(values => {
    for (const [key, value] of Object.entries(values)) localStorage.setItem(key, JSON.stringify(value));
  }, storage);
  await page.goto(base + '#/stand', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector(key('stand-guide'));
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function screenshot(page, suffix) {
  if (!process.env.IV_SHOTS) return;
  await page.screenshot({ path: path.join(process.env.IV_SHOTS, page.viewportSize().width + '-' + suffix + '.png') });
}

for (const [width, height] of [[320,600], [390,844], [808,325], [1366,768]]) {
  test('Home and optional guide at ' + width, async t => {
    const p = await home(t, width, height, width === 390 ? {'interval.prefs.v1': {theme:'dark'}} : {});
    const guide = p.locator('dialog.ivt-guide');
    assert.equal(await p.locator('dialog[open], .ivt-root, .iv-daily, .iv-sth-remedy').count(), 0);
    assert.equal(await p.locator('.iv-sth-string').count(), 6);
    // Play leads the column and always offers Jam, so Quick access has five tools (home_music.cjs).
    assert.deepEqual(await p.locator('.iv-sth-col.is-lead > *').evaluateAll(parts => parts.map(x => x.getAttribute('aria-labelledby') || x.getAttribute('aria-label'))),
      ['iv-sth-play', 'Current setup']);
    assert.equal(await p.locator('.iv-sth-shortcuts a').count(), 5);
    await p.waitForSelector('.iv-st-fact');
    await screenshot(p, 'home');
    const bounds = await p.locator('.iv-sth :is(button,a)').evaluateAll(buttons =>
      buttons.filter(b => {
        const r = b.getBoundingClientRect();
        return r.width < 43 || r.height < 43 || r.left < -0.1 || r.right > innerWidth + 0.1;
      }).map(b => [b.textContent, b.offsetWidth, b.offsetHeight]));
    assert.deepEqual(bounds, []);
    await p.locator(key('stand-guide')).click();
    await guide.waitFor();
    assert.deepEqual(await guide.locator('a').evaluateAll(links => links.map(a => a.hash)),
      ['#/stand', '#/fretboard', '#/library', '#/practice', '#/jam']);
    assert.equal(await guide.evaluate(el => el.scrollWidth <= el.clientWidth), true);
    await screenshot(p, 'guide');
    await p.keyboard.press('Escape');
    await guide.waitFor({ state: 'hidden' });
    assert.equal(await p.evaluate(() => location.hash), '#/stand');
    const original = await p.locator('[data-card]').getAttribute('data-card');
    await p.locator(key('stand-next')).click();
    assert.notEqual(await p.locator('[data-card]').getAttribute('data-card'), original);
    await p.locator(key('stand-card-hide')).click();
    await p.locator(key('stand-card-show')).click();
    await p.waitForSelector('.iv-st-fact');
    assert.equal(await p.evaluate(() => ['interval.start.v1', 'interval.srs.v1', 'interval.practice.v3']
      .some(k => localStorage.getItem(k) != null)), false);
  });
}

test('open strings respect capo, re-entrant tunings and the banjo drone', async t => {
  const p = await home(t, 390, 844);
  await p.evaluate(() => {
    window.notes = [];
    window.addEventListener('ivl-notes', e => { if (e.detail.src === 'home') notes.push(...e.detail.midis); });
  });
  for (const [instrument, tuning, capo, expected] of [
    ['guitar', 'standard', 0, [40,45,50,55,59,64]],
    ['bass', 'bassStandard', 0, [28,33,38,43]],
    ['ukulele', 'ukuleleHighG', 0, [67,60,64,69]],
    ['banjo', 'banjoOpenG', 2, [67,52,57,61,64]]
  ]) {
    await p.evaluate(ctx => { notes.length = 0; interval.context.set(ctx); }, {instrument, tuning, capo});
    assert.equal(await p.locator('.iv-sth-string').count(), expected.length);
    for (let i = 0; i < expected.length; i++) {
      await p.locator(key('stand-string-' + (expected.length - i))).click();
      await p.waitForFunction(n => notes.length >= n, i + 1);
    }
    assert.deepEqual(await p.evaluate(() => notes), expected);
  }
});

test('old pins retain their setup and stored records without reviving an assignment', async t => {
  const pin = { id:'old', place:'practice', href:'#/practice/find-note?level=2',
    title:'Note Finder', sub:'Level 2', ctx:{instrument:'bass',tuning:'bassStandard'} };
  const stand = {pins:[pin], week:{yesterday:51}, drafts:{jam:{t:'Bridge in D'}}, checkpoint:{
    ...pin, today:'1', instr:'Try another exercise'
  }};
  const p = await home(t, 390, 844, {'interval.stand.v1':stand});
  const links = await p.evaluate(() => {
    const href = '#/practice/compare?root=F&from=sus4&to=min';
    return [IVStand.cleanHref(href), IVStand.cleanHref('#/library/B03?from=jam&today=1')];
  });
  assert.deepEqual(links, ['#/practice/compare?root=F&from=sus4&to=min', '#/library/B03']);
  const text = await p.locator(key('stand-home')).innerText();
  assert.doesNotMatch(text, /level 2|note finder|another exercise|today.s set/i);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('interval.stand.v1')));
  for (const name of ['pins', 'drafts', 'week', 'checkpoint']) assert.deepEqual(saved[name], stand[name]);
  const link = p.locator('.iv-sth [data-pin=old]');
  assert.doesNotMatch(await link.getAttribute('href'), /find-note|level=/);
  await link.click();
  await p.waitForFunction(() => interval.context.get().instrument === 'bass');
});
