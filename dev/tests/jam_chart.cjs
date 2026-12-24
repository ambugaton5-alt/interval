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
const LIBRARY = require('../src/band/tracks-v2.json').tracks;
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
  // the key names every shape on the neck, and numerals are printed with their signs
  const legend = q('.iv-mk-legend');
  if (legend && q('.iv-jam-neck .udf-n.s-hex') && !/color note/.test(legend.textContent)) out.push('a hexagon without a name: ' + legend.textContent);
  // in Play the way to the reasons stands at the end of the key's line, in sight and on no other word
  const why = q('.iv-jg-detail summary');
  if (why) {
    const w = box(why);
    if (w.bottom > dock.top || q('.iv-main').scrollHeight > q('.iv-main').clientHeight + 1) out.push('Why these notes needs a scroll');
    if ([...legend.children].some(e => box(e).right > w.left && box(e).bottom > w.top)) out.push('Why these notes lies on the key');
  }
  for (const e of document.querySelectorAll('.iv-jam-num')) if (/[b#](?=[IViv\d])/.test(e.textContent)) out.push(e.textContent + ' is not printed with its sign');
  for (const li of q('.iv-jam-rail').children) {
    const b = box(li), n = li.querySelector('button').dataset.k || 'the sign', sym = li.querySelector('.iv-jam-sym');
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
// A section has one name size, one shape scale and one rule for its numerals, and a shape is as wide as its place at most.
// The folded names of a long section are a group of their own.
const uneven = p => p.evaluate(() => {
  const out = [], rail = [...document.querySelectorAll('.iv-jam-rail')].find(e => e.getClientRects().length), wide = e => e.getBoundingClientRect().width;
  const spread = (what, list, by) => { if (list.length && Math.max(...list) - Math.min(...list) > by) out.push(what + ' ' + [...new Set(list.map(v => v.toFixed(2)))].join(' ')); };
  const bars = [...rail.children].filter(li => li.dataset.card), svg = li => li.querySelector('.ivj-grip svg');
  for (const li of bars) {
    const s = svg(li), n = li.querySelector('button').dataset.k;
    if (s && wide(s) > Math.min(wide(s.closest('.ivj-grip')), wide(li) - 20) + 0.6) out.push(n + ' is wider than its place');
  }
  for (const [name, group] of [['cards', bars.filter(li => li.dataset.card !== 'line')], ['folded', bars.filter(li => li.dataset.card === 'line')]]) {
    spread(name + ' have name sizes', group.map(li => parseFloat(getComputedStyle(li.querySelector('.iv-jam-sym')).fontSize)), 0.2);
    spread(name + ' have shape scales', group.map(svg).filter(e => e && wide(e)).map(e => wide(e) / e.viewBox.baseVal.width), 0.02);
    spread(name + ' show numerals', group.map(li => { const e = li.querySelector('.iv-jam-num'); return +(wide(e) > 0 && getComputedStyle(e).visibility !== 'hidden'); }), 0);
  }
  return out;
});
const grip = p => p.evaluate(() => Math.max(...[...document.querySelectorAll('.iv-jam-bar .ivj-grip svg')].map(e => e.getBoundingClientRect().height)));

for (const [turn, size] of SIZES.entries()) {
  test(`every bar is on screen at ${size.join(' × ')}`, { timeout: 180000 }, async t => {
    const p = await open(t, size), shapes = {};
    for (const live of [false, true]) for (const [id, name, sections] of TRACKS) {
      await pick(p, id, name);
      if (live) await replies(p);
      for (const i of sections) {
        await section(p, i);
        const where = `${id} section ${i}${live ? ' with replies' : ''}`;
        assert.deepEqual(await faults(p), [], where);
        assert.deepEqual(await uneven(p), [], where);
        shapes[where] = await grip(p);
        if (live) continue;
        for (const mode of ['write', 'studio', 'play']) {
          await p.locator(key('jam-mode:' + mode)).click();
          await settle(p);
          assert.deepEqual(await faults(p), [], where + ' in ' + mode);
        }
      }
    }
    // A tall window gives its height to the chart and the strings: the map and its key end near the transport.
    const spare = await p.evaluate(() => document.querySelector('.iv-dock').getBoundingClientRect().top - document.querySelector('.iv-jg-detail').getBoundingClientRect().bottom);
    assert.ok(spare < 90, `${spare} px stand empty`);
    t.diagnostic(JSON.stringify(shapes));
    // Four chords have the room, so their shapes are the largest of all, about twice the 48 px they had.
    assert.ok(shapes['four-chords-g section 0'] >= 110, JSON.stringify(shapes));
    assert.ok(shapes['four-chords-g section 0'] >= shapes['four-chords-g section 1'] * 1.4, JSON.stringify(shapes));
  });

  test(`a third of the library is even and uncut at ${size.join(' × ')}`, { timeout: 300000 }, async t => {
    const p = await open(t, size), wrong = [];
    for (const track of LIBRARY.filter((_, i) => i % SIZES.length === turn)) {
      await pick(p, track.id.replace('v2:', ''), track.title);
      for (let i = 0; i < track.sections.length; i++) {
        await section(p, i);
        for (const fault of [...await faults(p), ...await uneven(p)]) wrong.push(`${track.id} section ${i}: ${fault}`);
      }
    }
    assert.deepEqual(wrong, []);
  });

  test(`starting and stopping moves nothing at ${size.join(' × ')}`, { timeout: 90000 }, async t => {
    const p = await open(t, size);
    await pick(p, 'four-chords-g', 'Four Chords in G');
    const where = () => p.evaluate(() => ['.iv-jam-rail', '.iv-jam-neck .udf-board', '.ivj-secs button:last-child', '.ivj-trackbar', '.ivj-mode']
      .map(s => { const { x, y, width, height } = document.querySelector(s).getBoundingClientRect(); return [x, y, width, height].map(Math.round).join(); }));
    const rest = await where();
    await p.locator(key('jam-play')).click();
    // The band counts in, and the beat marks of the first chord show it.
    await p.waitForFunction(() => IntervalBand.position()?.counting && IntervalBand.position().beat > 1, null, { timeout: 40000, polling: 30 });
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.iv-jam-rail > .iv-jam-bar')].map(li => [li.matches('.is-now'), li.matches('.is-next'), !!li.querySelector('.ivb.is-count .is-now')].map(Number).join('')).slice(0, 2)), ['011', '000']);
    assert.deepEqual(await where(), rest);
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

  test(`the chart ends with the chord that follows at ${size.join(' × ')}`, { timeout: 120000 }, async t => {
    const p = await open(t, size);
    const sign = () => p.evaluate(() => {
      const li = document.querySelector('.iv-jam-rail > .ivj-ahead'), seen = e => !!e && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0;
      return li && [li.querySelector('.iv-jam-sym').textContent, li.querySelector('small').textContent, seen(li.querySelector('.ivj-grip svg')), seen(li.querySelector('.ivj-next'))];
    });
    const at = i => p.waitForFunction(i => { const s = IntervalBand.position(); return s && !s.counting && [...document.querySelectorAll('.iv-jam-rail > .iv-jam-bar')][i].matches('.is-now'); }, i, { timeout: 60000, polling: 30 });
    const where = () => p.evaluate(() => ['.iv-jam-rail', '.iv-jam-rail > .ivj-ahead', '.iv-jam-neck .udf-board'].map(s => { const { x, y, width, height } = document.querySelector(s).getBoundingClientRect(); return [x, y, width, height].map(Math.round).join(); }));
    await pick(p, 'heavy-riff-pocket', 'Heavy Riff');
    assert.deepEqual(await sign(), ['B5', 'to Main riff', true, false]);
    assert.equal(await p.locator('.iv-jam-rail > .iv-jam-bar').count(), 2);
    const rest = await where();
    await p.locator(key('jam-play')).click();
    await at(0);
    assert.deepEqual(await sign(), ['B5', 'to Main riff', true, false]);
    await at(1);
    assert.deepEqual(await sign(), ['B5', 'to Main riff', true, true]);
    assert.deepEqual(await where(), rest);
    await p.locator(key('jam-play')).click();
    await p.waitForFunction(() => !IntervalBand.playing);
    // A long section: the last chord of the open row has the row after it at its end, with the first shape there.
    await pick(p, 'math-rock-58', 'Math Rock');
    await section(p, 8);
    const last = await p.evaluate(() => document.querySelectorAll('.iv-jam-rail > [data-open]').length - 1);
    // the snapped window has the height for every shape
    if (size[0] === 1720) return assert.deepEqual([last, (await sign())[1]], [-1, 'to Last hits']);
    const [, to, shape] = await sign();
    assert.match(to, /^to bar \d+$/);
    assert.ok(shape && last > 2);
    await p.locator(key('jam-play')).click();
    await at(last);
    assert.equal((await sign())[3], true);
    await at(last + 1);
    assert.equal(await p.evaluate(i => [...document.querySelectorAll('.iv-jam-rail > .iv-jam-bar')][i].hasAttribute('data-open'), last + 1), true);
    assert.equal((await sign())[3], false);
  });

  test(`the sign tells a held chord from a coming one at ${size.join(' × ')}`, async t => {
    const p = await open(t, size);
    await pick(p, 'math-rock-58', 'Math Rock');
    const word = i => p.evaluate(i => {
      const j = document.querySelector('.iv-jam').__jam;
      j.seek(j.chords().length - 1);
      const li = document.querySelector('.iv-jam-rail > .ivj-ahead'), last = [...document.querySelectorAll('.iv-jam-rail > .iv-jam-bar .iv-jam-sym')].at(-1);
      return [last, ...li.querySelectorAll('.iv-jam-sym, small, .ivj-next')].map(e => e.textContent);
    });
    await section(p, 2);
    assert.deepEqual(await word(), ['Dmaj7', 'Dmaj7', 'to Hits', 'stay']);
    await section(p, 0);
    assert.deepEqual(await word(), ['Esus2', 'Amaj7', 'to Layers', 'next']);
    // Large charts names the change itself, which comes in the second bar of Hits
    await section(p, 2);
    await word();
    await p.locator(key('jam-large')).click();
    await settle(p);
    assert.deepEqual(await p.locator(key('jam-next')).locator('strong, .ivj-where').allTextContents(), ['Esus2', 'in Hits']);
  });

  test(`a chord held over the end of a row stays at ${size.join(' × ')}`, async t => {
    const p = await open(t, size);
    await pick(p, 'hardcore-punk', 'Hardcore');
    await section(p, 1);
    const [last, next, word] = await p.evaluate(() => {
      const row = document.querySelectorAll('.iv-jam-rail > [data-open] .iv-jam-sym'), li = document.querySelector('.iv-jam-rail > .ivj-ahead');
      return [[...(row.length ? row : document.querySelectorAll('.iv-jam-rail > .iv-jam-bar .iv-jam-sym'))].at(-1).textContent, li.querySelector('.iv-jam-sym').textContent, li.querySelector('.ivj-next').textContent];
    });
    assert.equal(word, last === next ? 'stay' : 'next');
    assert.equal(last, next);
  });

  test(`a section too long for shapes opens the row in hand at ${size.join(' × ')}`, async t => {
    const p = await open(t, size);
    await pick(p, 'math-rock-58', 'Math Rock');
    await section(p, 8);
    const rows = () => p.evaluate(() => {
      const cells = [...document.querySelectorAll('.iv-jam-rail > .iv-jam-bar')], by = new Map();
      for (const li of cells) { const r = li.getBoundingClientRect(), y = Math.round(r.top); by.set(y, { h: Math.round(r.height), open: li.hasAttribute('data-open'), shapes: !!li.querySelector('.ivj-grip svg')?.getClientRects().length }); }
      return { rows: [...by.values()], total: Math.round(document.querySelector('.iv-jam-rail').getBoundingClientRect().height) };
    });
    const first = await rows();
    assert.equal(first.rows.length, 4);
    // the snapped window has the height for every shape
    if (size[0] === 1720) return first.rows.forEach(r => assert.deepEqual([r.open, r.shapes], [false, true]));
    first.rows.forEach((r, i) => assert.deepEqual([r.open, r.shapes], [!i, !i]));
    assert.ok(first.rows[0].h > first.rows[1].h * 2, JSON.stringify(first));
    await p.locator(key('jam-bar-20')).click();
    await settle(p);
    const third = await rows();
    assert.deepEqual(third.rows.map(r => r.open), [false, false, true, false]);
    assert.equal(third.total, first.total);
  });
}

test('a card that turns from a shape to a name lets go of its drawing', async t => {
  const p = await open(t, SIZES[0]);
  await p.evaluate(() => { IntervalScale.set('room'); document.querySelector('.iv-jam').__jam.api.context.setPrefs({ text: 'large' }); });
  await pick(p, 'country-twostep', 'Honky-Tonk');
  await replies(p);
  const cards = await p.evaluate(() => [...document.querySelectorAll('.iv-jam-rail > .iv-jam-bar')].map(li => {
    const svg = li.querySelector('.ivj-grip svg')?.getBoundingClientRect(), box = li.getBoundingClientRect();
    return [li.dataset.card, li.style.getPropertyValue('--gw'), !svg?.width || (svg.right <= box.right + 1 && svg.bottom <= box.bottom + 1)];
  }));
  const bare = cards.filter(([kind]) => /name|line|index/.test(kind));
  assert.ok(bare.length, 'some cards hold a name alone');
  assert.deepEqual(bare.filter(([, width]) => width), []);
  assert.ok(cards.every(([, , inside]) => inside), JSON.stringify(cards));
});

// one chord with an outside bass has no shape above a capo, and the sign stands at the end of the chart
test('a chart with bare cards draws, moves and plays above a capo', async t => {
  const p = await open(t, SIZES[2]);
  await p.evaluate(() => document.querySelector('.iv-jam').__jam.api.context.set({ capo: 2 }));
  await pick(p, 'math-rock-58', 'Math Rock');
  for (const i of [0, 6]) {
    await section(p, i);
    const seen = await p.evaluate(() => [document.querySelectorAll('.iv-jam-rail > .iv-jam-bar').length, document.querySelectorAll('.iv-jam-rail > .iv-jam-bar .fw-chart-svg').length, !!document.querySelector('.iv-jam-neck .udf-board')]);
    assert.ok(seen[2] && seen[1] > 0, JSON.stringify(seen));
    if (i === 6) assert.ok(seen[1] < seen[0], 'a chord over an outside bass has a name alone');
  }
  assert.ok(await p.locator('.iv-jam-rail > .ivj-ahead').count());
  await p.evaluate(() => { const j = document.querySelector('.iv-jam').__jam; j.st.system = 'win5'; j.renderBoard(true); j.paintGrips(); });
  await p.locator(key('jam-play')).click();
  await p.waitForFunction(() => IntervalBand.position()?.counting === false && document.querySelector('.iv-jam-rail > .is-now'), null, { timeout: 30000 });
});

test('Large charts beside the replies takes a bar of three chords', async t => {
  const p = await open(t, SIZES[0]);
  await pick(p, 'heavy-riff-pocket', 'Heavy Riff');
  // as “Add another chord in this bar” makes it
  await p.evaluate(() => document.querySelector('.iv-jam').__jam.editSong(song => {
    const { chords } = song.sections[0], chord = chords[0].find(Boolean);
    chords[0] = [chord, { ...chord, root: (chord.root + 8) % 12 }, { ...chord, root: (chord.root + 10) % 12 }];
  }));
  await settle(p);
  await replies(p);
  await p.locator(key('jam-large')).click();
  await settle(p);
  assert.ok(await p.locator(key('jam-now')).isVisible());
  assert.ok(await p.evaluate(() => !!document.querySelector('.iv-jam-neck .udf-board')));
});

// Play, stop inside the count-in, and Play again: the first chord waits for its beat both times, with nothing printed over it
for (const [name, size] of [['a desk', SIZES[2]], ['a phone', [412, 749]], ['a phone on its side', [808, 325]]]) test(`the count-in holds the first bar on ${name}`, async t => {
  const p = await open(t, size);
  await pick(p, 'heavy-riff-pocket', 'Heavy Riff');
  for (let round = 0; round < 2; round++) {
    await p.locator(key('jam-play')).click();
    await p.waitForFunction(() => IntervalBand.position()?.counting && document.querySelector('.iv-jam-rail .ivj-beat .ivb'), null, { timeout: 30000, polling: 20 });
    const first = await p.evaluate(() => {
      const li = document.querySelector('.iv-jam-rail > .iv-jam-bar'), seen = e => { const r = e.getBoundingClientRect(); return getComputedStyle(e).visibility !== 'hidden' && r.width && r; };
      // the name's own ink, not its box
      const ink = document.createRange(); ink.selectNodeContents(li.querySelector('.iv-jam-sym'));
      const printed = [ink.getBoundingClientRect(), seen(li.querySelector('.ivj-numrow'))].filter(Boolean), count = [...li.querySelectorAll('.ivj-next, .ivb-s')].map(seen).filter(Boolean);
      const over = printed.some(a => count.some(b => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
      return { now: li.matches('.is-now'), next: li.matches('.is-next'), over, beats: count.length > 1 };
    });
    assert.deepEqual(first, { now: false, next: true, over: false, beats: true }, `round ${round + 1}`);
    await p.locator(key('jam-play')).click();
    await p.waitForFunction(() => !IntervalBand.playing);
  }
});

test('a desk chart that goes to a narrow window leaves its sizes behind', async t => {
  const p = await open(t, SIZES[2]);
  await pick(p, 'college-jangle', 'College');
  const sizes = () => p.evaluate(() => { const rail = document.querySelector('.iv-jam-rail'); return [rail.matches('.is-fit'), rail.style.cssText, [...rail.children].map(li => li.style.cssText).join('')]; });
  assert.equal((await sizes())[0], true);
  await p.setViewportSize({ width: 1000, height: 768 });
  await p.waitForFunction(() => !document.querySelector('.iv-jam-rail').matches('.is-fit'));
  await settle(p);
  const after = await sizes();
  await p.reload();
  await p.locator('.iv-jam-rail > .iv-jam-bar').first().waitFor();
  await settle(p);
  assert.deepEqual(after, await sizes());
});

test('the sign keeps the keyboard and its mark', async t => {
  const p = await open(t, SIZES[2]);
  await pick(p, 'heavy-riff-pocket', 'Heavy Riff');
  await p.locator('.iv-jam-rail > .ivj-ahead button').focus();
  await p.evaluate(() => { const j = document.querySelector('.iv-jam').__jam; j._chart = null; j.openRow(); j.fitChart(); });
  assert.equal(await p.evaluate(() => !!document.activeElement.closest('.ivj-ahead')), true);
  await p.keyboard.press('Enter');
  await settle(p);
  assert.equal(await p.evaluate(() => document.activeElement.dataset.k), 'jam-bar-0');
  await p.locator(key('jam-play')).click();
  await p.waitForFunction(() => document.querySelector('.iv-jam-rail > .ivj-ahead.is-next'), null, { timeout: 30000, polling: 20 });
  assert.equal(await p.evaluate(() => { document.querySelector('.iv-jam').__jam.render(); return document.querySelector('.iv-jam-rail > .ivj-ahead').matches('.is-next'); }), true);
});
