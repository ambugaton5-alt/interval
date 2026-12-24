// Nothing under the transport or a notice, and one name for each choice: Write, Improvise and the track notice at a desk.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');

let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
});
after(async () => { await browser?.close(); server?.kill(); });

// the third value is Settings › Size: "Music stand" enlarges the page once more
const SIZES = [[3440, 1360], [3440, 1360, 'seat'], [3440, 1262], [2560, 1300], [1720, 1360], [1720, 1360, 'seat'], [1366, 768]];
const key = k => `[data-k="${k}"]:visible`;
const settle = p => p.evaluate(() => new Promise(done => {
  let n = 4;
  const step = () => (n-- ? requestAnimationFrame(step) : done());
  step();
}));
async function open(t, [width, height, scale = 'auto'], theme = 'light') {
  const p = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await p.close(); assert.deepEqual(errors, []); });
  await p.addInitScript(([theme, scale]) => {
    localStorage.setItem('interval.tour.v1', 'done');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme }));
    localStorage.setItem('interval.scale.v1', scale);
  }, [theme, scale]);
  await p.goto(base + '#/jam', { waitUntil: 'domcontentloaded' });
  await p.locator(key('jam-response')).waitFor();
  await p.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  return p;
}
async function pick(p, id, name) {
  await p.locator(key('ivs-song')).click();
  await p.locator(key('ivj-tl-q')).fill(name);
  await p.locator(key('ivj-pre-v2-' + id)).first().click();
  await p.waitForFunction(id => IntervalBand.songs[IntervalBand.songId]?.trackV2Id === 'v2:' + id && !document.querySelector('dialog[open]'), id);
  await settle(p);
}
const mode = async (p, m) => { await p.locator(key('jam-mode:' + m)).click(); await settle(p); };
const playing = p => p.waitForFunction(() => IntervalBand.playing && IntervalBand.position() && !IntervalBand.position().counting, null, { timeout: 40000 });
const stage = p => p.evaluate(() => {
  const q = s => [...document.querySelectorAll(s)].find(e => e.getClientRects().length), box = e => e.getBoundingClientRect();
  const chords = [...document.querySelectorAll('.ivj-insp .ivs-chords > button')], neck = box(q('.iv-jam-neck .udf-board'));
  return {
    neck: [neck.top, neck.bottom].map(Math.round), panel: Math.round(box(q('.ivj-insp')).top), dock: box(q('.iv-dock')).top,
    chords: chords.length && Math.max(...chords.map(e => box(e).bottom)), strings: document.querySelector('.iv-jam').__jam._ssDrawn || 50,
    title: (n => n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 2)(q('.ivj-trackbar-n')),
  };
});

for (const size of SIZES) test(`Write at ${size.join(' × ')}: every chord button stands above the transport, and no tab moves the neck`, async t => {
  const p = await open(t, size, size[2] ? 'dark' : 'light');
  await pick(p, 'heavy-riff-pocket', 'Heavy Riff');
  await mode(p, 'write');
  const first = await stage(p);
  assert.ok(first.chords && first.chords <= first.dock, `the last chord button ends at ${first.chords}, the transport starts at ${first.dock}`);
  assert.ok(first.strings >= 22, `strings ${first.strings} px apart`);
  assert.ok(first.title, 'the song title is whole');
  for (const tab of ['arrangement', 'band', 'drums', 'chords']) {
    await p.locator(key('jam-tray:' + tab)).click();
    await settle(p);
    const now = await stage(p);
    assert.deepEqual([now.neck, now.panel], [first.neck, first.panel], tab + ' moves the neck');
  }
  await p.locator(key('jam-play')).click();
  await playing(p);
  await settle(p);
  const live = await stage(p);
  assert.deepEqual([live.neck, live.panel], [first.neck, first.panel], 'Play moves the neck');
  await p.locator(key('jam-play')).click();
});

// Settings › Text & screen size, changed while the song is open: the scale of the page, then its text.
const TEXT = { Compact: ['desk', 'normal'], Standard: ['auto', 'normal'], Large: ['auto', 'large'], 'Music stand': ['seat', 'normal'], Room: ['room', 'large'] };
for (const size of [[3440, 1360], [1720, 1360], [1366, 768]]) test(`Every control over the chart can be clicked at ${size.join(' × ')} at each text size`, { timeout: 120000 }, async t => {
  const p = await open(t, size);
  for (const [id, name] of [['blues-shuffle', 'Texas Shuffle'], ['heavy-riff-pocket', 'Heavy Riff']]) {
    await pick(p, id, name);
    for (const [text, choice] of Object.entries(TEXT)) for (const m of ['play', 'write', 'studio']) {
      await p.evaluate(([scale, text]) => { IntervalScale.set(scale); document.querySelector('.iv-jam').__jam.api.context.setPrefs({ text }); }, choice);
      await mode(p, m);
      const wrong = await p.evaluate(() => {
        const box = e => e.getBoundingClientRect(), out = [], title = document.querySelector('.ivj-trackbar-n');
        const keys = [...document.querySelectorAll('.ivj-toprow button, .ivj-head3 button, .iv-jg-bar :is(summary, .iv-stepper button)')].filter(e => e.getClientRects().length), row = keys.map(box);
        keys.forEach((e, i) => {
          const a = row[i], name = e.dataset.k || e.textContent;
          if (!e.contains(document.elementFromPoint((a.left + a.right) / 2, (a.top + a.bottom) / 2))) out.push(name + ' cannot be clicked');
          if (row.slice(i + 1).some(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)) out.push(name + ' is covered');
        });
        if (title.scrollWidth > title.clientWidth + 1 || title.scrollHeight > title.clientHeight + 2) out.push('the title is cut');
        // one center line to a row, and a clear space between its groups
        const groups = ['.ivj-trackbar', '.ivj-mode', '.iv-neckbar', '.iv-jg-pos', '.ivj-head3 button'].map(s => [s, [...document.querySelectorAll('.iv-jam ' + s)].find(e => e.getClientRects().length)]).filter(g => g[1]).map(([s, e]) => [s, box(e)]);
        groups.forEach(([s, a], i) => groups.slice(i + 1).forEach(([o, b]) => {
          if (Math.min(a.bottom, b.bottom) <= Math.max(a.top, b.top)) return;
          if (Math.abs(a.top + a.bottom - b.top - b.bottom) > 2) out.push(`${s} and ${o} are not on one line`);
          if (Math.max(a.left, b.left) - Math.min(a.right, b.right) < 11.5) out.push(`${s} is close to ${o}`);
        }));
        return out;
      });
      assert.deepEqual(wrong, [], `${name}, ${text}, ${m}`);
    }
  }
});

test('The “loaded” notice leaves when the band starts or another view opens, and Undo stays in the header', async t => {
  const p = await open(t, [1366, 768]);
  const before = await p.evaluate(() => IntervalBand.songId);
  const notice = p.locator('.iv-receipt');
  await pick(p, 'late-lunch', 'Late Lunch');
  await p.waitForTimeout(1200);
  assert.match(await notice.innerText(), /Late Lunch loaded/);
  assert.equal(await notice.isVisible(), true);
  await p.locator(key('jam-play')).click();
  await notice.waitFor({ state: 'hidden', timeout: 600 });
  await playing(p);
  await p.locator(key('jam-play')).click();
  await p.locator(key('jam-undo')).click();
  assert.equal(await p.evaluate(() => IntervalBand.songId), before);
  await pick(p, 'late-lunch', 'Late Lunch');
  await mode(p, 'write');
  await notice.waitFor({ state: 'hidden', timeout: 600 });
  // a track picked while the band plays needs no notice: it is already sounding
  await mode(p, 'play');
  await p.locator(key('jam-play')).click();
  await playing(p);
  await pick(p, 'blues-shuffle', 'Texas Shuffle');
  await playing(p);
  assert.equal(await notice.isVisible(), false);
  await p.locator(key('jam-play')).click();
});

for (const size of [[3440, 1360], [3440, 1360, 'seat'], [1720, 1360], [1366, 768]]) test(`Improvise at ${size.join(' × ')}: the song’s name, one row of answers, and every setting in view`, async t => {
  const p = await open(t, size, 'dark');
  await pick(p, 'late-lunch', 'Late Lunch');
  await p.locator(key('jam-response')).click();
  const sheet = p.locator('dialog.iv-response');
  await sheet.waitFor();
  assert.match(await sheet.locator('header').innerText(), /Late Lunch/);
  const cards = sheet.locator('.ir-presets button');
  const names = await cards.evaluateAll(all => all.map(b => b.firstChild.textContent));
  assert.deepEqual(names, ['Short replies', 'Trade twos', 'Trade fours', 'Room to play', 'Original']);
  for (const [i, name] of names.entries()) {
    await cards.nth(i).click();
    assert.deepEqual(await cards.evaluateAll(all => all.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.firstChild.textContent)), [name]);
    const hidden = await sheet.evaluate(d => {
      const foot = d.querySelector('footer').getBoundingClientRect().top;
      return [...d.querySelectorAll('.ir-main button')].filter(b => b.getBoundingClientRect().bottom > foot + 1).map(b => b.textContent);
    });
    assert.deepEqual(hidden, [], name + ' pushes these under the footer');
    if (name === 'Original') break;
    // the same name on the transport's own button
    await p.keyboard.press('Escape');
    await sheet.waitFor({ state: 'detached' });
    assert.equal(await p.locator(key('jam-response')).innerText(), name);
    await p.locator(key('jam-response')).click();
    await sheet.waitFor();
  }
  await p.keyboard.press('Escape');
  await p.locator(key('jam-play')).click();
  await playing(p);
  assert.equal(await p.locator(key('jam-response')).innerText(), 'Improvise', 'Original is playing, so nothing is queued');
  await p.locator(key('jam-play')).click();
});

for (const size of [[3440, 1360], [1366, 768]]) test(`A long song name wraps before the beat in Improvise at ${size.join(' × ')}`, async t => {
  const p = await open(t, size);
  await pick(p, 'blues-shuffle', 'Texas Shuffle 12-Bar Blues');
  await p.locator(key('jam-response')).click();
  await p.locator(key('response-preset-fours')).click();
  await p.locator(key('response-play')).click();
  await p.waitForFunction(() => IntervalBand.position()?.mark?.response?.mode === 'trade', null, { timeout: 45000 });
  await p.locator(key('jam-response')).click();
  const sheet = p.locator('dialog.iv-response');
  await sheet.locator('.ir-pulse').waitFor();
  const over = await sheet.evaluate(d => {
    const beat = d.querySelector('.ir-pulse').getBoundingClientRect(), hits = [];
    const walk = document.createTreeWalker(d.querySelector('header'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      if (walk.currentNode.parentNode.closest('.ir-pulse')) continue;
      const r = document.createRange();
      r.selectNodeContents(walk.currentNode);
      for (const b of r.getClientRects()) if (b.right > beat.left + 1 && b.left < beat.right - 1 && b.bottom > beat.top + 1 && b.top < beat.bottom - 1) hits.push(walk.currentNode.data);
    }
    return hits;
  });
  assert.deepEqual(over, []);
  await p.locator(key('response-play')).click();
});

test('A saved version in the track browser carries the name on the card', async t => {
  const p = await open(t, [1366, 768]);
  await p.locator(key('jam-response')).click();
  await p.locator(key('response-preset-space')).click();
  await p.keyboard.press('Escape');
  await p.locator(key('ivs-song')).click();
  await p.locator(key('ivtb-save-ver')).click();
  const version = p.locator('[data-k^="ivtb-ver-"]').first();
  await version.waitFor();
  assert.match(await version.innerText(), /Room to play/);
});
