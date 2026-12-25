'use strict';
// PORT=41774 CHROME=/usr/bin/chromium node dev/render/face/tools/saves/roundtrip.cjs
// Run serve.mjs first. This checks the import path only. saves.cjs tests playback.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const fixtures = require('./fixtures.cjs');
const { good, broken } = require('./damage.cjs');
const { disk } = require('./page.cjs');
const host = 'http://127.0.0.1:' + (process.env.PORT || 41774);
const total = 500, size = 50, bytes = JSON.stringify;

// The eight faults from damage.cjs. Require a field-specific explanation
// for every individual refusal, including the one mixed in with good rows.
function damaged({ bring, isSong }) {
  const cases = [
    [f => delete f.title, /title/i], [f => delete f.key, /key/i],
    [f => delete f.key.tonic, /key|tonic/i], [f => f.sections = [], /section/i],
    [f => f.sections[0] = null, /section 1/i], [f => delete f.sections[0].chords, /section 1.*chord/i],
    [f => f.sections[0].chords[1][0].root = 'G', /section 1, bar 2.*root/i],
    [f => delete f.sections[0].chords[1][0].q, /section 1, bar 2.*quality/i]
  ];
  const mine = [], drafts = {}, reasons = [];
  for (const [n, [fault, field]] of cases.entries()) for (let i = 0; i < 64; i++) {
    const x = broken('bad-' + n + '-' + i, fault), id = 'my:' + x.id;
    const item = i % 2 ? { mine: [x] } : { drafts: { [id]: { form: x.form, at: x.at } } };
    const before = bytes(item);
    assert.equal(isSong(x.form), false, x.id);
    const r = bring({}, item);
    assert.deepEqual([r.bad, r.added, r.skipped, r.part, r.reasons.length], [1, 0, 0, {}, 1]);
    assert.match(r.reasons[0], field);
    assert.equal(bytes(item), before);
    reasons.push(r.reasons[0]);
    if (item.mine) mine.push(x);
    else Object.assign(drafts, item.drafts);
  }
  assert.equal(reasons.length, 512);
  return { mine, drafts, reasons };
}

// As in copies.cjs, the journal has an external beat and differs from its
// base. Check the journal payload, not just another copy of the base.
function recovery(n, storage) {
  const song = structuredClone(good);
  song.title = 'Recovery ' + n;
  song.tempo = 211 + n % 30;
  song.seed = n + 1;
  song.beatId = 'outside';
  song.key.tonic = 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')[n % 12];
  song.sections[0].chords[0].unshift({ root: 2, q: 'min', bass: 5 });
  const key = 'iv.songDraft.v1.recovery-' + n;
  storage[key] = bytes({ id: 'base', version: 1, at: n + 1, revision: 'v' + n, song, base: bytes(good) });
  return { id: 'recovery:' + n, form: JSON.parse(storage[key]).song, at: n + 1 };
}

// Use the original app's persisted values as the inputs to a Stage copy.
// Only the harness supplies new wrappers for old rows and disambiguates IDs.
function prepare(first, second, start, checked, K) {
  const { storage } = first;
  const local = JSON.parse(storage['interval-stage']), next = JSON.parse(second.storage['interval-stage']);
  const { mine, over, drafts } = local;
  const library = JSON.parse(storage['interval.band.v1']);
  library.songs.base = good;
  library.beats.outside = { name: 'External', bars: 1, steps: 16, lanes: { K: { s: 'X.......x.......' }, S: { s: '....x.......x...' } }, ext: {} };
  storage['interval.band.v1'] = bytes(library);
  // Restore into an empty Stage shelf, alongside the original old library.
  delete storage['interval-stage'];
  for (const t of first.tests) if (t.k < 2) mine.push({ id: t.id, form: library.songs[t.id.slice(3)] });
  const extra = second.tests.filter(t => t.k === 2);
  for (const t of extra) {
    const row = next.mine.find(x => 'me:' + x.id === t.id);
    assert(row.form.next);
    mine.push({ ...row, id: 'second:' + row.id });
  }
  const recoveries = Array.from({ length: size }, (_, i) => recovery(start + i, storage));
  mine.push(...recoveries);
  const rows = [...mine, ...over, ...Object.values(drafts)];
  assert.equal(rows.length, size * 8);
  const seen = new Set(rows.map(x => bytes(x.form)));
  const cases = [...first.tests, ...extra.map(t => ({ ...t, k: 6 })), ...recoveries.map(x => ({ ...x, k: 7 }))];
  for (const t of cases) {
    const original = bytes(t.form);
    assert(seen.delete(original), 'missing or duplicated source ' + t.id);
    assert(!checked.unique.has(original), 'fixture repeated across batches');
    checked.unique.add(original);
    checked.counts[t.k]++;
    assert((t.k === 5 ? K.isTrack : K.isSong)(t.form), t.id);
  }
  assert.equal(seen.size, 0);
  return { storage, data: { mine, over, drafts } };
}

// A blank same-origin document exercises real localStorage without the
// app's storage shim. Each call imports fresh modules after a page reload.
async function restore({ copy, repeat }) {
  const { bring, shelf } = await import('/dev/render/face/keep.js');
  const w = shelf(localStorage, 'interval-stage');
  if (!w.safe()) throw Error('Unreadable shelf on open');
  const { data } = JSON.parse(copy), original = JSON.stringify(data);
  const { added, skipped, bad, reasons, part } = bring(w.store, data);
  if (JSON.stringify(data) !== original) throw Error('Restore mutated its input');
  if (!repeat && !w.keep(part)) throw Error('Failed to write the restored library');
  if (repeat && Object.keys(part).length) throw Error('A repeated import would rewrite the library');
  const { mine, over, drafts } = w.store;
  return { added, skipped, bad, reasons, restored: JSON.stringify({ mine, over, drafts }) };
}

async function batch(browser, start, tracks, checked, K, faults) {
  const ctx = await browser.newContext({ serviceWorkers: 'block' }), errors = [];
  ctx.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  try {
    const page = await ctx.newPage();
    await page.goto(host + '/index.html');
    await page.waitForFunction(() => window.IntervalBand);
    const args = { start, count: size, tracks: tracks.slice(start, start + size) };
    const first = await page.evaluate(fixtures, args);
    const second = await page.evaluate(fixtures, { ...args, next: true });
    const { storage, data } = prepare(first, second, start, checked, K);
    const expected = bytes(data);
    // One good batch shares a file with all 512 damaged neighbours.
    if (faults) {
      data.mine.push(...faults.mine);
      Object.assign(data.drafts, faults.drafts);
    }
    const copy = bytes({ what: 'Interval, the new page', data });
    await page.goto(host + '/release.json');
    await page.evaluate(s => { localStorage.clear(); Object.assign(localStorage, s); }, storage);
    const before = await page.evaluate(disk);
    assert.deepEqual(before.old, storage);
    assert.equal(before.stage, undefined);
    const r = await page.evaluate(restore, { copy, repeat: false });
    assert.deepEqual([r.added, r.skipped, r.bad], [size * 8, 0, faults ? 512 : 0]);
    assert.deepEqual(r.reasons.sort(), (faults?.reasons || []).slice().sort());
    assert(r.restored === expected, 'restored chart bytes differ');
    const saved = await page.evaluate(disk);
    assert.deepEqual(saved.old, before.old);
    await page.reload();
    const again = await page.evaluate(restore, { copy: bytes({ data: JSON.parse(expected) }), repeat: true });
    assert.deepEqual([again.added, again.skipped, again.bad], [0, size * 8, 0]);
    assert(again.restored === expected, 'reopened chart bytes differ');
    assert.deepEqual(await page.evaluate(disk), saved);
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
}

(async () => {
  const K = await import('../../keep.js'), faults = damaged(K);
  const checked = { counts: Array(8).fill(0), unique: new Set() };
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.goto(host + '/stage.html?flat&light');
    await page.waitForFunction(() => window.stage?.band.ready());
    const tracks = await page.evaluate(async n => {
      const { make } = await import('/dev/render/face/over.js');
      return Array.from({ length: n }, (_, i) => make({
        tonic: 'C Db D Eb E F F# G Ab A Bb B'.split(' ')[i % 12], scale: 'major', style: 'pop', tempo: 214 + i % 27
      }));
    }, total);
    await page.close();
    for (let start = 0; start < total; start += size) await batch(browser, start, tracks, checked, K, start === 0 ? faults : null);
    assert.deepEqual(checked.counts, Array(8).fill(500));
    assert.equal(checked.unique.size, 4000);
    console.log('500 each: legacy v1, legacy v2, Stage copy, take, draft, scale track, second band, recovery');
    console.log('4000 distinct forms restored and reloaded byte-for-byte, 4000 skipped on repeat, old bytes unchanged');
    console.log('512 damaged rows refused individually and in a mixed copy with field-specific reasons');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
