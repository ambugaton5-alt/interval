// node --test dev/tests/tempo.cjs (Playwright and Chrome)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');

let server, base, browser, context;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  const [line] = await once(server.stdout, 'data');
  base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  context = await browser.newContext({ viewport: { width: 412, height: 749 }, serviceWorkers: 'block' });
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(t, route, { tempo, pulse } = {}) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  await page.addInitScript(({ tempo, pulse }) => {
    // Each case owns a fresh tab on this test's disposable loopback origin.
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.clear();
      localStorage.setItem('interval.tour.v1', 'done');
      if (tempo) localStorage.setItem('interval.context.v1', JSON.stringify({ tempo }));
      if (pulse) localStorage.setItem('interval.pulse.v1', JSON.stringify(pulse));
    }
    // A later navigation or subscriber repaint must not hide a stale first frame.
    new MutationObserver((_, observer) => {
      const chip = document.querySelector('[data-k=pulse-chip]');
      if (!chip) return;
      window.firstTempo = {
        visible: chip.querySelector('.iv-pulsechip-bpm').textContent,
        label: chip.getAttribute('aria-label'),
        clock: interval.context.get().tempo,
        bpm: IntervalRhythm.tempo().bpm,
      };
      observer.disconnect();
    }).observe(document, { subtree: true, childList: true });
  }, { tempo, pulse });
  await page.goto(base + '#/' + route);
  await page.waitForFunction(() => window.firstTempo);
  return page;
}

async function check(page, expected) {
  const now = await page.evaluate(() => {
    const chip = document.querySelector('[data-k=pulse-chip]');
    return {
      visible: chip.querySelector('.iv-pulsechip-bpm').textContent,
      label: chip.getAttribute('aria-label'),
      clock: interval.context.get().tempo,
      bpm: IntervalRhythm.tempo().bpm,
    };
  });
  assert.equal(now.visible, String(expected));
  assert.match(now.label, new RegExp('\\b' + expected + ' bpm\\b'));
  assert.equal(now.clock, expected);
  assert.equal(now.bpm, expected);
  return now;
}

async function checkSummary(page, bpm) {
  const control = page.locator('[data-k=stand-clip-tempo]');
  assert.equal(await control.textContent(), bpm + ' bpm');
  assert.ok((await control.getAttribute('aria-label')).includes(bpm + ' bpm'));
}

for (const route of ['stand', 'practice', 'practice/find-note?level=1&today=1', 'library', 'fretboard', 'jam']) {
  for (const saved of [false, true]) {
    test(route + (saved ? ' with a saved pulse' : ' cold') + ' agrees from the first paint', async t => {
      const page = await open(t, route, saved ? { tempo: 84, pulse: { bpm: 117 } } : {});
      const bpm = saved ? 117 : 92;
      if (route === 'stand') {
        const clip = page.locator('[data-k=stand-clip-tempo]');
        assert.equal(await clip.textContent(), bpm + ' bpm');
      }
      if (route === 'stand') await checkSummary(page, bpm);
      if (route === 'practice') {
        assert.equal(await page.locator('.iv-place-practice .iv-daily').count(), 0);
        await page.locator('[data-k=tool-pulse]').waitFor();
        assert.equal(await page.evaluate(()=>interval.api.context.get().tempo), bpm);
      }
      const now = await check(page, bpm);
      assert.deepEqual(await page.evaluate(() => window.firstTempo), now);
    });
  }
}

test('a context-only save, Pulse edits, silent context changes and reload stay in sync', async t => {
  const page = await open(t, 'practice', { tempo: 106 });
  assert.deepEqual(await page.evaluate(() => window.firstTempo), await check(page, 106));
  await page.click('[data-k=pulse-chip]');
  await page.click('[data-k=pulse-plus]');
  await check(page, 107);
  assert.equal(await page.evaluate(() => interval.api.context.get().tempo), 107);
  await page.keyboard.press('Escape');
  await page.click('[data-k=nav-stand]');
  await checkSummary(page, 107);
  await page.evaluate(() => interval.context.set({ tempo: 101 }, { silent: true }));
  await check(page, 101);
  await page.reload();
  await page.waitForFunction(() => window.firstTempo);
  assert.deepEqual(await page.evaluate(() => window.firstTempo), await check(page, 101));
});

test('a pulse without a tempo keeps its metre and takes the context tempo', async t => {
  const page = await open(t, 'stand', { tempo: 105, pulse: { meter: '5/4' } });
  const now = await check(page, 105);
  assert.match(now.label, /5\/4/);
  assert.deepEqual(await page.evaluate(() => window.firstTempo), now);
  await page.waitForSelector('[data-k=stand-clip-tempo]');
  await page.evaluate(() => interval.context.set({ tempo: 99 }));
  await check(page, 99);
  await checkSummary(page, 99);
  assert.equal(await page.locator('[data-k=stand-clip-tempo]').textContent(), '99 bpm');
});

test('an explicit Jam link outranks a saved tempo at launch', async t => {
  const page = await open(t, 'jam?tempo=123', { pulse: { bpm: 96 } });
  assert.deepEqual(await page.evaluate(() => window.firstTempo), await check(page, 123));
  assert.match(await page.locator('.ivj-trackbar-m').textContent(), /123 bpm/);
});

test('metronome-only speeds survive settings and Jam’s narrower range', async t => {
  const page = await open(t, 'stand', { pulse: { bpm: 300, meter: '5/4' } });
  await page.evaluate(() => interval.context.setPrefs({ theme: 'dark' }));
  assert.equal(await page.evaluate(() => IntervalRhythm.tempo().bpm), 300);
  await page.evaluate(() => location.hash = '#/jam?tempo=112');
  await page.waitForSelector('.ivj-trackbar');
  await check(page, 112);
  await page.click('[data-k=jam-tempo-top-next]');
  await check(page, 116);
  assert.equal(await page.evaluate(() => IntervalStore.getJSON('interval.pulse.v1').bpm), 300);
  await page.evaluate(() => location.hash = '#/practice');
  await page.waitForFunction(() => document.querySelector('.iv-pulsechip-bpm')?.textContent === '300');
  assert.equal(await page.locator('.iv-pulsechip-m').textContent(), '5/4');
});
