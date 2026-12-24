// Every bar of the section is on screen at the desk sizes, and nothing on a chord card prints over anything else.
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

const SIZES = [[3440, 1360], [1720, 1360], [1366, 768]];
// four bars, eight bars with one split, eight bars with six splits, twenty chords in twelve bars, 32 bars, sixteen bars
const TRACKS = [
  ['four-chords-g', 'Four Chords in G', [0, 1]],
  ['heavy-riff-pocket', 'Heavy Riff', [1]],
  ['jazz-bebop-blues', 'Bebop', [0]],
  ['math-rock-58', 'Math Rock', [8]],
  ['college-jangle', 'College', [1]],
];
const key = k => `[data-k="${k}"]:visible`;
const settle = p => p.evaluate(() => new Promise(done => {
  let n = 4;
  const step = () => (n-- ? requestAnimationFrame(step) : done());
  step();
}));
async function open(t, [width, height]) {
  const p = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await p.close(); assert.deepEqual(errors, []); });
  await p.addInitScript(() => localStorage.setItem('interval.tour.v1', 'done'));
  await p.goto(base + '#/jam', { waitUntil: 'domcontentloaded' });
  await p.locator(key('jam-response')).waitFor();
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function pick(p, id, name) {
  await p.locator(key('ivs-song')).click();
  await p.locator(key('ivj-tl-q')).fill(name);
  await p.locator(key('ivj-pre-v2-' + id)).first().click();
  await p.waitForFunction(id => IntervalBand.songs[IntervalBand.songId]?.trackV2Id === 'v2:' + id && !document.querySelector('dialog[open]'), id);
  await settle(p);
}
async function section(p, i) {
  await p.locator(`[data-k="ivs-sec-${i}"]`).first().evaluate(e => e.click());
  await settle(p);
}
async function replies(p) {
  await p.locator(key('jam-response')).click();
  await p.locator(key('response-preset-reply')).click();
  await p.locator(key('response-full-band')).click();
  await p.keyboard.press('Escape');
  await p.locator('.ir-livebar').waitFor();
  await settle(p);
}
// What a player would see wrong with the chart, in words.
const faults = p => p.evaluate(() => {
  const out = [], q = s => [...document.querySelectorAll(s)].find(e => e.getClientRects().length);
  const box = e => e.getBoundingClientRect(), dock = box(q('.iv-dock')), main = box(q('.iv-main')), rail = box(q('.iv-jam-rail'));
  const seen = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && box(e).width > 0;
  for (const li of q('.iv-jam-rail').children) {
    const b = box(li), n = li.querySelector('button').dataset.k, sym = li.querySelector('.iv-jam-sym');
    if (b.left < rail.left - 1 || b.right > rail.right + 1 || b.bottom > rail.bottom + 1 || b.top < main.top || b.bottom > dock.top) out.push(n + ' is off screen');
    if (sym.scrollWidth > sym.clientWidth + 1) out.push(n + ' cuts ' + sym.textContent);
    if (parseFloat(getComputedStyle(sym).fontSize) < 11.5) out.push(n + ' is tiny');
    const rule = box(li.querySelector('button')).bottom - (box(li).height < 40 ? 3 : 7);
    const parts = ['.iv-jam-sym', '.iv-jam-num', '.ivj-fn', '.iv-jam-bar-n', '.ivj-next', '.ivb', '.ivj-grip svg'].map(s => li.querySelector(s)).filter(seen)
      .map(e => { const r = document.createRange(); r.selectNodeContents(e); return [e.className.baseVal ?? e.className, e.matches('svg,.ivb') ? box(e) : r.getBoundingClientRect()]; });
    parts.forEach(([name, a], i) => {
      if (a.bottom > rule + 3 && li.dataset.fn) out.push(`${n} ${name} lies on the rule`);
      if (a.right > b.right + 1 || a.left < b.left - 1) out.push(`${n} ${name} leaves its card`);
      parts.slice(i + 1).forEach(([other, c]) => {
        if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1.5 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 4.5) out.push(`${n} ${name} overprints ${other}`);
      });
    });
  }
  const neck = q('.iv-jam-neck .fw-neckmap') || q('.iv-jam-neck .udf-board');
  if (neck && box(neck).bottom > dock.top + 1) out.push('the neck is under the transport');
  const title = q('.ivj-trackbar-n');
  if (title.scrollWidth > title.clientWidth + 1 || title.scrollHeight > title.clientHeight + 2) out.push('the title is cut');
  const nav = q('.ivj-secnav');
  if (nav && nav.scrollWidth > nav.clientWidth + 2 && !nav.classList.contains('is-over')) out.push('a section tab is cut with no fade');
  return out;
});
const grip = p => p.evaluate(() => Math.max(...[...document.querySelectorAll('.iv-jam-rail .ivj-grip svg')].map(e => e.getBoundingClientRect().height)));

for (const size of SIZES) {
  test(`every bar is on screen at ${size.join(' × ')}`, { timeout: 180000 }, async t => {
    const p = await open(t, size), shapes = {};
    for (const live of [false, true]) for (const [id, name, sections] of TRACKS) {
      await pick(p, id, name);
      if (live) await replies(p);
      for (const i of sections) {
        await section(p, i);
        const where = `${id} section ${i}${live ? ' with replies' : ''}`;
        assert.deepEqual(await faults(p), [], where);
        shapes[where] = await grip(p);
        if (live) continue;
        for (const mode of ['write', 'studio', 'play']) {
          await p.locator(key('jam-mode:' + mode)).click();
          await settle(p);
          assert.deepEqual(await faults(p), [], where + ' in ' + mode);
        }
      }
    }
    t.diagnostic(JSON.stringify(shapes));
    // Four chords have the room, so their shapes are the largest of all, about twice the 48 px they had.
    assert.ok(shapes['four-chords-g section 0'] >= 110, JSON.stringify(shapes));
    assert.ok(shapes['four-chords-g section 0'] >= shapes['four-chords-g section 1'] * 1.4, JSON.stringify(shapes));
  });

  test(`starting and stopping moves nothing at ${size.join(' × ')}`, { timeout: 90000 }, async t => {
    const p = await open(t, size);
    await pick(p, 'four-chords-g', 'Four Chords in G');
    const where = () => p.evaluate(() => ['.iv-jam-rail', '.iv-jam-neck .udf-board', '.ivj-secs button:last-child', '.ivj-trackbar', '.ivj-mode']
      .map(s => { const { x, y, width, height } = document.querySelector(s).getBoundingClientRect(); return [x, y, width, height].map(Math.round).join(); }));
    const rest = await where();
    await p.locator(key('jam-play')).click();
    await p.waitForFunction(() => IntervalBand.playing && IntervalBand.position() && !IntervalBand.position().counting, null, { timeout: 40000 });
    const until = Date.now() + 6000;
    let next = false;
    while (Date.now() < until) {
      assert.deepEqual(await where(), rest);
      assert.deepEqual(await faults(p), []);
      next ||= await p.locator('.ivj-next').count() > 0;
      await p.waitForTimeout(150);
    }
    assert.ok(next, 'the coming chord is marked');
    await p.locator(key('jam-play')).click();
    await p.waitForFunction(() => !IntervalBand.playing);
    await settle(p);
    assert.deepEqual(await where(), rest);
    // A new section keeps them too. The tabs may walk along their row.
    await section(p, 1);
    const [rail, neck] = await where();
    assert.deepEqual([rail, neck], rest.slice(0, 2));
  });

  test(`a section too long for shapes opens the row in hand at ${size.join(' × ')}`, async t => {
    const p = await open(t, size);
    await pick(p, 'math-rock-58', 'Math Rock');
    await section(p, 8);
    const rows = () => p.evaluate(() => {
      const cells = [...document.querySelectorAll('.iv-jam-rail > li')], by = new Map();
      for (const li of cells) { const r = li.getBoundingClientRect(), y = Math.round(r.top); by.set(y, { h: Math.round(r.height), open: li.hasAttribute('data-open'), shapes: !!li.querySelector('.ivj-grip svg')?.getClientRects().length }); }
      return { rows: [...by.values()], total: Math.round(document.querySelector('.iv-jam-rail').getBoundingClientRect().height) };
    });
    const first = await rows();
    assert.equal(first.rows.length, 4);
    first.rows.forEach((r, i) => assert.deepEqual([r.open, r.shapes], [!i, !i]));
    assert.ok(first.rows[0].h > first.rows[1].h * 2, JSON.stringify(first));
    await p.locator(key('jam-bar-20')).click();
    await settle(p);
    const third = await rows();
    assert.deepEqual(third.rows.map(r => r.open), [false, false, true, false]);
    assert.equal(third.total, first.total);
  });
}
