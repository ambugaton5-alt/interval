// Large charts, to play from: the chord now, the next one, the beats left, the section and the neck, with nothing to scroll.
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
// a 4-bar loop, a 12-bar blues, two chords in a bar, and many sections, one of them 32 bars long
const TRACKS = [[null, null, [0]], ['blues-shuffle', 'Texas Shuffle', [0]], ['jazz-bebop-blues', 'Bebop', [0]], ['math-rock-58', 'Math Rock', [0, 8]]];
const key = k => `[data-k="${k}"]:visible`;
const settle = p => p.evaluate(() => new Promise(done => {
  let n = 4;
  const step = () => (n-- ? requestAnimationFrame(step) : done());
  step();
}));
async function open(t, [width, height], theme = 'light', reducedMotion = 'no-preference', before = null) {
  const p = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block', reducedMotion });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.errors = errors;
  t.after(async () => { await p.close(); assert.deepEqual(errors, []); });
  await p.addInitScript(theme => {
    localStorage.setItem('interval.tour.v1', 'done');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme }));
  }, theme);
  if (before) await p.addInitScript(before);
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
async function play(p) {
  await p.locator(key('jam-play')).click();
  await p.waitForFunction(() => IntervalBand.playing && IntervalBand.position() && !IntervalBand.position().counting, null, { timeout: 40000 });
}
const large = async p => { await p.locator(key('jam-large')).click(); await p.mouse.move(2, 2); await settle(p); };
// What a player in a chair would miss, in words.
const faults = p => p.evaluate(async () => {
  // a chord on its way to the next frame is measured where it arrives
  await Promise.allSettled(document.querySelector('.ivj-pair').getAnimations({ subtree: true }).filter(a => a.effect.target.matches('.ivj-chord')).map(a => a.finished));
  const out = [], q = s => [...document.querySelectorAll(s)].find(e => e.getClientRects().length), box = e => e.getBoundingClientRect();
  const main = q('.iv-main'), top = box(main).top, dock = box(q('.iv-dock')).top, z = IntervalScale.z();
  if (main.scrollHeight > main.clientHeight) out.push(`the page scrolls by ${main.scrollHeight - main.clientHeight}`);
  const area = ['.ivj-pair', '.iv-jam-rail', '.iv-jam-neck .udf-board', '.ir-livebar', '.ivj-secnav'].filter(q).map(s => [s, box(q(s))]);
  for (const s of ['.ivj-pair', '.iv-jam-rail', '.iv-jam-neck .udf-board']) if (!q(s)) out.push(s + ' is missing');
  area.forEach(([s, a], i) => {
    if (a.top < top || a.bottom > dock) out.push(s + ' is off screen');
    area.slice(i + 1).forEach(([o, b]) => {
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${s} lies on ${o}`);
    });
  });
  for (const f of q('.ivj-pair').children) {
    const name = f.querySelector('.ivj-chord strong'), svg = f.querySelector('.ivj-chord svg');
    if (!name || !svg) { out.push('a chord is missing'); continue; }
    const range = document.createRange();
    range.selectNodeContents(name);
    const a = range.getBoundingClientRect(), g = box(svg.querySelector('.fw-c-str')), b = box(f), cap = parseFloat(getComputedStyle(name).fontSize) * 0.7 * z;
    if (a.right > b.right - 8) out.push(name.textContent + ' leaves its frame');
    if (a.right > g.left && a.bottom > g.top) out.push(name.textContent + ' lies on its shape');
    // a label has its own paper, which covers no mark of the chord at rest
    const label = f.querySelector('.ivj-caption'), l = box(label);
    if (/, 0\)|transparent/.test(getComputedStyle(label).backgroundColor)) out.push(label.textContent + ' has no paper');
    if ([...svg.querySelectorAll('*')].filter(e => !e.children.length && e.getClientRects().length).map(box).concat({ left: a.left, right: a.right, top: a.top + (a.height - cap / z) / 2, bottom: a.bottom }).some(m => Math.min(l.right, m.right) - Math.max(l.left, m.left) > 1 && Math.min(l.bottom, m.bottom) - Math.max(l.top, m.top) > 1)) out.push(label.textContent + ' covers ' + name.textContent);
    if (box(svg).height * z < 120) out.push(`the shape of ${name.textContent} is ${Math.round(box(svg).height * z)} px`);
    if (cap < (innerWidth * z > 3000 ? 50 : 26)) out.push(`${name.textContent} is ${Math.round(cap)} px high`);
  }
  // The section to come is named where no mark, no name and no count can reach it.
  const to = q('.ivj-where');
  if (to?.textContent) {
    const text = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, a = text(to), f = to.closest('button');
    if (to.scrollWidth > to.clientWidth + 1 || a.top < box(f).top || a.bottom > box(f).bottom) out.push(to.textContent + ' is cut');
    const ink = [...f.querySelectorAll('.ivj-chord svg *')].filter(e => !e.children.length && e.getClientRects().length).map(box).concat(text(f.querySelector('.ivj-chord strong')), box(f.querySelector('.ivj-caption')));
    if (ink.some(b => Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top))) out.push(to.textContent + ' lies on the next chord');
  }
  for (const li of q('.iv-jam-rail').children) {
    const s = li.querySelector('.iv-jam-sym');
    // Practice's mark: a soft fill with a rule under it, and never a cell darker than the chord to play
    if (li.matches('.is-now,.is-sel')) {
      const m = getComputedStyle(li.firstChild);
      if (!/inset/.test(m.boxShadow) || !/ 0?\.09\)/.test(m.backgroundColor)) out.push(`the bar in hand is marked ${m.backgroundColor}, ${m.boxShadow}`);
    }
    if (!q('.ir-livebar') && innerWidth > 1300 && box(li).height > parseFloat(getComputedStyle(s).fontSize) * 3.1) out.push('the section is taller than its names need');
    if (s.scrollWidth > s.clientWidth + 1) out.push('the section cuts ' + s.textContent);
    if (parseFloat(getComputedStyle(s).fontSize) * z < 12) out.push(s.textContent + ' is tiny');
  }
  const nav = q('.ivj-secnav');
  if (nav) {
    const on = box(nav.querySelector('.is-on')), n = box(nav);
    if (on.left < n.left - 1 || on.right > n.right + 1) out.push('the section in hand is out of its row');
  }
  return out;
});

for (const size of SIZES) for (const theme of ['light', 'dark']) {
  test(`all of it fits at ${size.join(' × ')}, ${theme}`, { timeout: 150000 }, async t => {
    const p = await open(t, size, theme);
    await large(p);
    for (const live of [false, true]) {
      for (const [id, name, sections] of TRACKS) {
        if (id) await pick(p, id, name);
        if (live) await replies(p);
        for (const i of sections) {
          if (id) await section(p, i);
          const where = `${id || 'loop'} section ${i}${live ? ' with replies' : ''}`;
          assert.deepEqual(await faults(p), [], where);
          await p.locator('.iv-jam-bar button').last().click();
          await settle(p);
          assert.equal(await p.locator('.ivj-where').textContent() !== '', await p.locator('.ivj-secnav').count() > 0, where);
          assert.deepEqual(await faults(p), [], where + ', last bar');
        }
      }
      // the last track is the longest, and nothing moves when the band starts
      const where = () => p.evaluate(() => ['.ivj-pair', '.iv-jam-rail', '.iv-jam-neck .udf-board'].map(s => {
        const { x, y, width, height } = document.querySelector(s).getBoundingClientRect();
        return [x, y, width, height].map(Math.round).join();
      }));
      const rest = await where();
      await play(p);
      assert.deepEqual(await where(), rest);
      assert.deepEqual(await faults(p), []);
      await p.locator(key('jam-play')).click();
      await p.waitForFunction(() => !IntervalBand.playing);
    }
  });
}

test('pressing it again gives back the view it replaced', async t => {
  const p = await open(t, [3440, 1360]);
  await pick(p, 'four-chords-g', 'Four Chords in G');
  await section(p, 1);
  await p.mouse.move(2, 2);
  await p.waitForTimeout(400);
  const view = async () => (await p.waitForTimeout(400), p.evaluate(() => [...document.querySelectorAll('.iv-jam *')].filter(e => e.getClientRects().length && !e.closest('svg svg, canvas')).map(e => {
    const r = e.getBoundingClientRect();
    return `${e.tagName} ${e.getAttribute('class') || ''} ${[r.x, r.y, r.width, r.height].map(Math.round)}`;
  })));
  const before = await view();
  await large(p);
  assert.notDeepEqual(await view(), before);
  await large(p);
  assert.deepEqual(await view(), before);
});

// Watch the page while the band plays, and set what it shows beside what the band and the written song say.
const watch = p => p.evaluate(() => {
  const j = document.querySelector('.iv-jam').__jam, sections = j.song().sections, plan = sections.map((s, i) => j.cells(i).map(c => c.bar));
  window.__seen = [];
  const seen = window.__seen, frame = () => {
    const at = IntervalBand.position();
    if (at && !at.counting) {
      const pair = document.querySelector('.ivj-pair'), now = pair.children[0], next = pair.children[1], cell = document.querySelector('.iv-jam-rail .is-now .iv-jam-sym');
      const names = [...document.querySelectorAll('.iv-jam-rail .iv-jam-sym')].map(e => e.textContent), chords = [...now.querySelectorAll('.ivj-chord')];
      const w = [...document.querySelectorAll('.iv-jam-rail > li')].findIndex(e => e.classList.contains('is-now')), shape = e => e?.querySelector('figure')?.getAttribute('aria-label');
      const hand = chords.find(e => !e.getAnimations().some(a => a.effect.getKeyframes()[1].transform === 'translateX(-100%)'));
      const row = { section: at.section, w, cells: plan[at.section].length, name: cell?.textContent, names,
        now: hand?.querySelector('strong').textContent, shapes: [shape(hand), shape(next.querySelector('.ivj-chord'))],
        next: next.querySelector('.ivj-chord strong')?.textContent, label: next.querySelector('small').textContent, where: next.querySelector('.ivj-where').textContent,
        count: next.querySelector('.ivj-count').textContent, lit: [...now.querySelectorAll('.ivb-s')].findIndex(e => e.classList.contains('is-now')), of: now.querySelectorAll('.ivb-s').length,
        moving: pair.getAnimations({ subtree: true }).filter(a => a.effect.target.matches('.ivj-chord')).length, height: Math.round(pair.getBoundingClientRect().height),
        neck: Math.round(document.querySelector('.iv-jam-neck .udf-board').getBoundingClientRect().top), playing: cell?.textContent === chords[0]?.querySelector('strong').textContent };
      const s = JSON.stringify(row);
      if (s !== seen.last) { seen.last = s; seen.push(row); }
    }
    window.__watch = requestAnimationFrame(frame);
  };
  frame();
});
const seen = p => p.evaluate(() => window.__seen);
const tempo = (p, bpm) => p.evaluate(bpm => document.querySelector('.iv-jam').__jam.api.context.set({ tempo: bpm }), bpm);
// The chords of each section and their shapes, read from the chart in Play.
async function written(p, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    await section(p, i);
    out.push(await p.locator('.iv-jam-bar').evaluateAll(bars => bars.map(li => [li.querySelector('.iv-jam-sym').textContent, li.querySelector('figure').getAttribute('aria-label')])));
  }
  return out;
}

test('Now, Next, their shapes and the count are right across bar lines, a split bar, a section end and the restart', { timeout: 150000 }, async t => {
  const p = await open(t, [1366, 768]);
  await pick(p, 'four-chords-g', 'Four Chords in G');
  const count = await p.evaluate(() => document.querySelector('.iv-jam').__jam.song().sections.length), chart = await written(p, count), sections = chart.map(s => s.map(([name]) => name));
  await large(p);
  // The verse has a bar of Dsus4 and D before the pre-chorus.
  await section(p, 1);
  await tempo(p, 180);
  await watch(p);
  await play(p);
  await p.waitForFunction(() => __seen.some(r => r.section === 2 && r.w === 1), null, { timeout: 40000 });
  // The last section runs on into the first one.
  await section(p, count - 1);
  await p.waitForFunction(n => __seen.some((r, i) => r.section === 0 && r.w === 0 && __seen.slice(0, i).some(x => x.section === n)), count - 1, { timeout: 60000 });
  await p.waitForTimeout(700);
  const rows = (await seen(p)).filter(r => r.name && r.w >= 0 && r.names.join() === sections[r.section].join());
  const after = (s, w, name) => {
    for (let k = 0; k <= count; k++) {
      const at = (s + k) % count, i = sections[at].findIndex((c, i) => (k || i > w) && c !== name);
      if (i >= 0) return [sections[at][i], at, chart[at][i][1]];
    }
  };
  for (const r of rows) {
    assert.equal(r.now, r.name, JSON.stringify(r));
    const [name, at, shape] = after(r.section, r.w, r.name);
    assert.equal(r.next, name, JSON.stringify(r));
    assert.deepEqual(r.shapes, [chart[r.section][r.w][1], shape], JSON.stringify(r));
    assert.equal(r.where !== '', at !== r.section, JSON.stringify(r));
    if (r.count) assert.equal(+r.count, r.of - r.lit, JSON.stringify(r));
  }
  const at = (s, w) => rows.filter(r => r.section === s && r.w === w && r.count).map(r => +r.count);
  const runs = s => [...new Set(s)];
  assert.deepEqual(runs(at(1, 0)), [4, 3, 2, 1], 'one bar');
  assert.deepEqual(runs(at(1, 7)), [2, 1], 'the first half of a split bar');
  assert.deepEqual(runs(at(1, 8)), [2, 1], 'the second half, up to the next section');
  assert.ok(rows.some(r => r.section === count - 1) && rows.some(r => !r.section), 'the song came round');
  assert.deepEqual([...new Set(rows.map(r => `${r.height} ${r.neck}`))].length, 1, 'the pair and the neck never move');
});

test('the keyboard stays on Now and Next after a press and after a new section', { timeout: 60000 }, async t => {
  const p = await open(t, [1366, 768]), at = () => p.evaluate(() => document.activeElement.dataset.k);
  await pick(p, 'blues-shuffle', 'Texas Shuffle');
  await large(p);
  const press = async k => { await p.locator(key(k)).focus(); await p.keyboard.press('Enter'); await settle(p); assert.equal(await at(), k); };
  await press('jam-now');
  await press('jam-next');
  assert.equal(await p.locator('.iv-jam-rail > .is-sel .iv-jam-sym').textContent(), 'D7');
  // From the last bar, Next opens the other chorus.
  await p.locator(key('jam-bar-11')).click();
  await press('jam-next');
  assert.equal(await p.locator('.ivj-secnav .is-on').textContent(), 'Chorus 2 (Solo Lift)');
  await play(p);
  await press('jam-next');
  await section(p, 0);
  assert.equal(await at(), 'jam-next');
});

test('a chord held over several bars is counted to its end, over a jump and round a loop', { timeout: 120000 }, async t => {
  const p = await open(t, [1366, 768]);
  await pick(p, 'blues-shuffle', 'Texas Shuffle');
  await large(p);
  await p.evaluate(() => document.querySelector('.iv-jam').__jam.setRepeat('section'));
  await settle(p);
  await tempo(p, 200);
  await watch(p);
  await play(p);
  // bar 5 is the first of two bars of D7
  await p.locator(key('jam-bar-4')).click();
  await p.waitForFunction(() => __seen.some(r => r.w === 6), null, { timeout: 30000 });
  let rows = await seen(p);
  const jump = rows.findIndex(r => r.w === 4), held = rows.slice(jump).filter(r => [4, 5].includes(r.w) && r.count);
  assert.deepEqual([...new Set(held.map(r => +r.count))], [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.ok(held.every(r => r.now === 'D7' && r.next === 'A7' && r.of === 8), JSON.stringify(held[0]));
  // round the loop: E7 in bar 12 goes to A7 in bar 1
  await p.locator(key('jam-bar-11')).click();
  await p.waitForFunction(() => __seen.some((r, i) => r.w === 0 && __seen.slice(0, i).some(x => x.w === 11)), null, { timeout: 30000 });
  rows = await seen(p);
  const last = rows.filter(r => r.w === 11);
  assert.ok(last.every(r => r.now === 'E7' && r.next === 'A7' && !r.where), JSON.stringify(last[0]));
  // and a jump to the other chorus
  await section(p, 1);
  await p.waitForFunction(() => __seen.at(-1)?.section === 1 && __seen.at(-1).count, null, { timeout: 30000 });
  const there = (await seen(p)).at(-1);
  assert.equal(there.now, there.name);
  assert.equal(there.next, there.names.find((n, i) => i > there.w && n !== there.name));
});

test('a change is one move to the left, and none at all with reduced motion', { timeout: 90000 }, async t => {
  for (const motion of ['no-preference', 'reduce']) {
    const p = await open(t, [1366, 768], 'light', motion);
    await large(p);
    await watch(p);
    await play(p);
    await p.waitForFunction(() => __seen.some(r => r.w === 2), null, { timeout: 30000 });
    const moving = [...new Set((await seen(p)).map(r => r.moving))].sort();
    assert.deepEqual(moving, motion === 'reduce' ? [0] : [0, 3], motion);
    await p.locator(key('jam-play')).click();
    await p.waitForFunction(() => !IntervalBand.playing);
    assert.equal(await p.locator('.ivj-count').textContent(), '');
  }
});

test('the chart follows on when a bar line falls between two looks at the clock, and after an error in the light', { timeout: 90000 }, async t => {
  const p = await open(t, [1366, 768]);
  await large(p);
  await p.evaluate(() => {
    const jam = document.querySelector('.iv-jam').__jam, band = IntervalBand.transport, light = jam.lightGrip, clock = band.position;
    jam.lightGrip = function (...args) {
      band.position = function () {
        const at = clock.call(this), marks = at?.arr.marks;
        return at && { ...at, mark: marks[(marks.indexOf(at.mark) + 1) % marks.length] };
      };
      try { return light.apply(this, args); } finally { delete band.position; }
    };
  });
  const follows = async () => {
    await p.evaluate(() => { __seen.length = 0; });
    await p.waitForFunction(() => new Set(__seen.map(r => r.w)).size === 4, null, { timeout: 30000 });
    assert.ok((await seen(p)).every(r => r.now === r.name));
  };
  await tempo(p, 180);
  await watch(p);
  await play(p);
  await follows();
  assert.deepEqual(p.errors, []);
  await p.evaluate(() => {
    const strum = IntervalLight.strumChart;
    IntervalLight.strumChart = () => { IntervalLight.strumChart = strum; throw Error('no light'); };
  });
  await p.waitForFunction(() => IntervalLight.strumChart.toString().indexOf('no light') < 0);
  await follows();
  assert.deepEqual(p.errors.splice(0), ['no light']);
});

test('the replies panel names the chord in hand once, in the half the playhead is in', { timeout: 90000 }, async t => {
  const p = await open(t, [1720, 1360]);
  await pick(p, 'low-tide', 'Low Tide');
  await replies(p);
  await large(p);
  await tempo(p, 160);
  await play(p);
  const read = await p.evaluate(async () => {
    const pen = CanvasRenderingContext2D.prototype, { clearRect, fillText } = pen, out = [], mine = c => c.canvas.parentElement?.matches('.ir-strip');
    let drawn = null;
    pen.clearRect = function (...a) { if (mine(this)) drawn = []; clearRect.apply(this, a); };
    pen.fillText = function (s, x, ...a) { if (drawn && mine(this) && /^[A-G](?!.?[1-6]$)/.test(s)) drawn.push([s, x]); fillText.call(this, s, x, ...a); };
    for (const end = performance.now() + 9000; performance.now() < end;) {
      await new Promise(requestAnimationFrame);
      // the panel and the chart are painted a moment apart, so a bar line is left out
      const { arr, sec } = IntervalBand.transport.position(), beat = ((sec - arr.marks[0].t) / arr.secPerBeat) % arr.beatsPerBar, now = document.querySelector('.iv-jam-rail .is-now .iv-jam-sym')?.textContent;
      if (!drawn || beat < 0.5 || beat > arr.beatsPerBar - 0.2) continue;
      const strip = document.querySelector('.ir-strip'), head = parseFloat(strip.style.getPropertyValue('--head')) / 100;
      const line = JSON.stringify([drawn.map(([s]) => s), now, drawn.map(([, x]) => +(x > strip.clientWidth / 2)), +(head >= 0.5)]);
      if (!out.includes(line)) out.push(line);
    }
    return out.map(line => JSON.parse(line));
  });
  for (const [names, now, half, head] of read) assert.deepEqual([names, half], [[now], [head]]);
  assert.ok(new Set(read.map(([names]) => names[0])).size > 2 && new Set(read.map(r => r[3])).size === 2, JSON.stringify(read));
});

test('the arriving shape keeps its ink on the way', { timeout: 90000 }, async t => {
  // The two frames stand a fraction of a pixel apart at this size. A shape that is printed again there blinks.
  const p = await open(t, SIZES[0], 'light', 'no-preference', () => {
    Object.defineProperty(window, 'IntervalFolioLit', { configurable: true, set(lit) {
      Object.defineProperty(window, 'IntervalFolioLit', { value: lit, writable: true, configurable: true });
      const step = lit.sheetStep;
      lit.sheetStep = function (...args) {
        if (this.grip) this.host.inkSurface = this;
        return step.apply(this, args);
      };
    } });
  });
  await pick(p, 'four-chords-g', 'Four Chords in G');
  await large(p);
  await p.waitForFunction(() => document.documentElement.dataset.lit);
  if (await p.evaluate(() => document.documentElement.dataset.lit !== 'on')) return t.skip('no WebGL here');
  await p.waitForFunction(() => document.querySelectorAll('.ivj-pair .fw-chart.ivl-lit').length === 2, null, { timeout: 30000 });
  await p.evaluate(() => {
    window.__ink = {};
    const look = () => {
      const at = IntervalBand.position()?.change, sheet = document.querySelector('.ivj-pair > :first-child figure')?.inkSurface;
      if (at > 0 && sheet) (__ink[at] ||= []).push(!!sheet.inkMotion);
      requestAnimationFrame(look);
    };
    look();
  });
  await play(p);
  await p.waitForFunction(() => __ink[3]?.length > 5, null, { timeout: 30000 });
  assert.deepEqual(await p.evaluate(() => Object.values(__ink).map(frames => frames.filter(Boolean).length)), [0, 0, 0]);
});
