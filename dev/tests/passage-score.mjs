// Run at the checkout root with node --test dev/tests/passage-score.mjs.
// Read the actual band sources and catalogue. Isolated memory, no speakers.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const fromDev = path => import(pathToFileURL(resolve('dev', path)));
const { session } = await fromDev('tools/sound_audit.mjs');
const { load } = await fromDev('render/face/tools/engines.cjs');
const { default: v2 } = await fromDev('src/band/band-v2-entry.js');
const { write: W } = await load('write');
const { ideas } = JSON.parse(readFileSync('dev/render/face/heard/heard.json'));
const bar = Symbol.for('interval.score.bar');
const voice = e => e.inst + ':' + (e.s ?? e.n);
const stamp = t => Math.round(t * 1e6);
const attack = e => ['hit', 'on', 'pluck', 'chunk'].includes(e.k);
const key = (e, t) => JSON.stringify({ ...e, t: stamp(t) });

// Check the playing against the complete arrangement. Pickups go with
// their written bar, even if the actual attack leads the line slightly.
function compare(whole, part, si, bi, count, label, local = 0) {
  const bars = whole.marks.filter(m => m.seg === 0);
  const first = bars.findIndex(m => m.si === si && m.bi === bi);
  assert.ok(first >= 0, label);
  const start = bars[first].t, end = bars[first + count]?.t ?? whole.length;
  const inside = i => first <= i && i < first + count;
  const intro = part.countIn;
  assert.equal(stamp(part.length - intro), stamp(end - start), label + ' duration');
  const mark = (m, t, section, index) => [stamp(t), section, index, m.seg, m.name, m.chord];
  assert.deepEqual(part.marks.map(m => mark(m, m.t - intro, m.si, m.bi)),
    whole.marks.filter(m => inside(m.bar)).map(m =>
      mark(m, m.t - start, local + m.si - si, m.bi - (m.si === si ? bi : 0))), label + ' chords');

  const expected = new Map(), held = new Set(), starts = new Set(), releases = new Set();
  const crossing = new Set(whole.events.filter(e => e.t0 < start && e.t > start).map(e => voice(e) + '/' + stamp(e.t0)));
  const needed = new Set();
  for (const e of whole.events) {
    if (e.t0 < start && e.t > start) held.add(voice(e));
    if (!attack(e)) continue;
    if (!(e[bar] == null ? start <= e.t && e.t < end : inside(e[bar]))) {
      if (crossing.has(voice(e) + '/' + stamp(e.t))) needed.add(key(e, 0));
      continue;
    }
    const k = key(e, Math.max(0, e.t - start));
    expected.set(k, (expected.get(k) || 0) + 1);
  }
  let hits = 0, ties = 0, pairs = 0;
  for (const e of part.events) {
    assert.ok(e.t >= 0 && e.t <= part.length && Number.isFinite(e.t), label + ' event outside cut');
    if (e.t0 != null) {
      releases.add(voice(e) + '/' + stamp(e.t0));
      pairs++;
    }
    if (!attack(e)) continue;
    starts.add(voice(e) + '/' + stamp(e.t));
    const k = key(e, e.t - intro);
    needed.delete(k);
    if (expected.has(k)) {
      if (expected.get(k) === 1) expected.delete(k);
      else expected.set(k, expected.get(k) - 1);
      hits++;
    } else {
      // A note already ringing needs to be struck on a cold start.
      assert.ok(e.t === intro && held.delete(voice(e)), label + ' unexpected ' + k);
      ties++;
    }
  }
  assert.equal(needed.size, 0, label + ' lost a sounding note ' + needed.values().next().value);
  assert.equal(expected.size, 0, label + ' missing ' + expected.keys().next().value);
  for (const r of releases) assert.ok(starts.has(r), label + ' orphan release ' + r);
  for (const e of part.events) if (e.k === 'on')
    assert.ok(releases.has(voice(e) + '/' + stamp(e.t)), label + ' no release ' + voice(e));
  return { hits, ties, pairs };
}

for (const engine of [null, v2]) test(engine ? 'App band v2' : 'App band classic', async t => {
  const { band: B, tracks } = await session({ engine });
  function score(form, only, countIn = 0) {
    B.applyStyle(form.style);
    B.usePlayers(form.band);
    B.useBeat(null);
    const s = B.buildSong(form, { source: 'stage', tempo: form.tempo, loop: only != null });
    return B.mods.arranger.arrange(s, { engine: 'v2', realtime: true, ending: false, only, countIn });
  }
  const library = new Map(), seen = new Set();
  const total = { hits: 0, ties: 0, pairs: 0, bars: 0 };
  for (const e of ideas.flatMap(i => i.examples)) {
    const { id, sectionIndex: si, bar: a, endBar: b } = e;
    if (e.kind !== 'song' || si !== e.endSectionIndex) continue;
    const raw = tracks.find(t => t.id === id), section = raw.sections[si];
    const label = [id, si, a, b].join('/');
    if (seen.has(label) || !(raw.patterns?.[section.beat]?.bars > 1) ||
        !raw.parts?.drums?.on || raw.parts.drums.vol === 0 || section.mute?.drums) continue;
    seen.add(label);
    if (!library.has(id)) {
      const form = B.buildTrackV2Song(raw, { keepKey: true });
      library.set(id, [form, score(form)]);
    }
    const [form, whole] = library.get(id);
    const cut = W.passage(form, [si, a - 1], [si, b - 1]);
    const n = b - a + 1;
    const checked = compare(whole, score(cut), si, a - 1, n, label);
    for (const k of Object.keys(checked)) total[k] += checked[k];
    total.bars += n;
  }
  assert.deepEqual([library.size, seen.size, total.bars], [20, 123, 325]);
  assert.ok(total.ties > 0 && total.pairs > 0);
  t.diagnostic(JSON.stringify(total));

  const [f, whole] = library.get('v2:funk-pocket');
  const before = JSON.stringify(f);
  compare(whole, score(f, 1, 1), 1, 0, f.sections[1].bars, 'whole section with count', 1);
  const nested = W.some(W.passage(f, [0, 0], [1, 1]), 0, 0, 3);
  const short = score(nested);
  compare(whole, short, 0, 0, 4, 'nested');
  const bass = short.events.find(e => e.inst === 'bass' && e.k === 'on');
  const wrong = change => ({ ...short, events: short.events.map(e => e === bass ? change(e) : e) });
  assert.throws(() => compare(whole, wrong(e => ({ ...e, n: e.n + 12 })), 0, 0, 4, 'fault'), /unexpected/);
  assert.throws(() => compare(whole, wrong(e => ({ ...e, t: e.t + .05 })), 0, 0, 4, 'fault'), /unexpected/);
  const stuck = { ...short, events: short.events.filter(e => e.inst !== 'bass' || e.k !== 'off') };
  assert.throws(() => compare(whole, stuck, 0, 0, 4, 'fault'), /no release/);

  const copy = JSON.parse(JSON.stringify(nested));
  assert.equal(copy.sections.length, 1);
  assert.equal(score(W.some(copy, 0, 1, 2)).bars, 2);
  assert.equal(score(W.addBar(nested, 0, 2)).bars, 5);
  const changed = W.setChord(nested, 0, 0, 0, { root: 2, q: '7', bass: 4 });
  assert.equal(score(changed).marks[0].chord.bass, 4);
  assert.notEqual(score({ ...nested, key: { ...nested.key, tonic: 'D' } }).marks[0].name, short.marks[0].name);
  nested.sections[0].chords[0] = [{ root: 3, q: '7' }];
  assert.equal(score(nested).marks[0].chord.root, 3);
  assert.equal(JSON.stringify(f), before);
});
