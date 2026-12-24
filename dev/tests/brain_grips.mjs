import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
const path = 'dev/src/page/band/';
const window = { Blob, URL, performance, addEventListener() {}, clearTimeout() {}, setTimeout() {} };
window.window = window;
vm.runInNewContext(read('music-brain.js'), window);
vm.runInNewContext(read(path + 'ORDER.txt').trim().split(/\r?\n/).map(f => read(path + f)).join('\n'), window);
const { mods: { theory: T, arranger: { arrange } }, buildTrackV2Song } = window.IntervalBand;
const { solveGuitarGrips } = window.IntervalBrain;
const tuning = T.STANDARD_TUNING;
const tracks = JSON.parse(read('tracks-v2.json')).tracks;
const key = { tonic: 'C', mode: 'major' };
const plan = (rows, loop = true, strings = tuning) =>
  structuredClone(solveGuitarGrips(rows, { tuning: strings, loop }));
const row = (root, q = 'maj', part = 'strum', bassPc = root, strings = tuning) => {
  const pcs = T.chordPcs({ root, q }, key);
  return { pcs, part, bassPc, grip: T.guitarGrip(pcs, bassPc, part === 'funk' ? 7 : 0, strings) };
};
const sounding = r => r.part === 'funk' ? [-1, -1, ...r.grip.slice(2)] : Array.from(r.grip);
function movement(grips) {
  let steps = 0, retained = 0;
  for (const [i, a] of grips.entries()) {
    const b = grips[(i + 1) % grips.length];
    if (!a || !b) continue;
    for (let s = 0; s < 6; s++) {
      if (a[s] < 0 || b[s] < 0) continue;
      steps += Math.abs(a[s] - b[s]);
      if (a[s] === b[s]) retained++;
    }
  }
  return { steps, retained };
}
function check(r, output, strings) {
  const base = sounding(r);
  const tones = g => new Set(g.flatMap((f, s) => f < 0 ? [] : [(strings[s] + f) % 12]));
  assert.deepEqual(output.map(f => f >= 0), base.map(f => f >= 0));
  assert.equal(output.includes(0), base.includes(0));
  assert.ok(output.every((f, i) => Number.isInteger(f) && f >= -1 && f <= 12 && Math.abs(f - base[i]) <= 5));
  if (r.part === 'strum') assert.equal(output.find(f => f >= 0), base.find(f => f >= 0));
  for (const pc of tones(output)) assert.ok(r.pcs.includes(pc));
  for (const pc of tones(base)) assert.ok(tones(output).has(pc));
  const stopped = output.filter(f => f > 0);
  if (!stopped.length) return;
  const low = Math.min(...stopped);
  assert.ok(Math.max(...stopped) - low <= 3);
  if (stopped.length > 4) {
    assert.ok(output.slice(output.indexOf(low)).every(f => f >= low));
    assert.ok(stopped.filter(f => f > low).length <= 3);
  }
}

test('D–A–Bm–G keeps D on the same string across a loop. A stop disconnects the next grip', () => {
  const rows = [row(2), row(9), row(11, 'min'), row(7)];
  const loop = plan(rows), finite = plan(rows, false);
  assert.ok(movement(loop).steps < movement(finite).steps);
  assert.ok(movement(loop).retained > movement(finite).retained);
  assert.equal(loop[0][4], loop.at(-1)[4]);
  assert.equal((tuning[4] + loop[0][4]) % 12, 2);
  assert.deepEqual(plan([...rows, null]), [...finite, null]);
  assert.deepEqual(plan([rows[3], null, ...rows.slice(0, 3)]), [finite[3], null, ...finite.slice(0, 3)]);
  assert.deepEqual(plan(rows), loop);
});

test('Rests, non-strummed parts, missing shapes and extended-range tunings bypass planning', () => {
  const skip = [null, row(7, 'maj', 'travis'), row(7, 'maj', 'arp'), row(7, 'maj', 'power'),
    row(7, 'maj', 'chug'), row(7, 'maj', 'funk', 11), { ...row(7), grip: null }];
  assert.deepEqual(plan(skip), skip.map(() => null));
  assert.deepEqual(plan([row(7)], true, [35, ...tuning]), [null]);
  assert.deepEqual(plan([]), []);
});

test('All keys, two tunings, slash bass and extended chords preserve coverage, reach and articulation', () => {
  for (const strings of [tuning, [38, ...tuning.slice(1)]]) {
    for (const part of ['strum', 'funk']) for (let root = 0; root < 12; root++) {
      const rows = ['maj', 'min', 'maj7', 'm7', '7', 'm7b5', 'add9', '7b9', '13']
        .map(q => row(root, q, part, root, strings));
      if (part === 'strum') rows.push(row(root, 'maj', part, (root + 4) % 12, strings));
      const before = JSON.stringify(rows);
      for (const [j, g] of plan(rows, true, strings).entries()) {
        if (rows[j].grip) check(rows[j], g, strings);
        else assert.equal(g, null);
      }
      assert.equal(JSON.stringify(rows), before);
    }
  }
});

test('Current clean, acoustic and nylon chart shapes keep more common strings with less travel', t => {
  // Scope is written chord order before section, director and mute overrides.
  const stats = { marks: 0, changed: 0, oldSteps: 0, newSteps: 0, oldHeld: 0, newHeld: 0 };
  for (const track of tracks) {
    const song = buildTrackV2Song(track);
    const { part, on, voice } = song.band.gtr;
    if (!on || !['clean', 'acoustic', 'nylon'].includes(voice) || !['strum', 'funk'].includes(part)) continue;
    const pc = x => T.mod12(T.tonicPc(song.key) + x);
    const rows = song.sections.flatMap(s => s.chords.flat()).filter(Boolean)
      .map(c => row(pc(c.root), c.q, part, pc(c.bass ?? c.root)));
    const grips = plan(rows);
    const old = rows.map((r, i) => grips[i] ? sounding(r) : null);
    for (const [i, g] of grips.entries()) {
      if (!g) continue;
      stats.marks++;
      if (g.some((f, s) => f !== old[i][s])) stats.changed++;
      check(rows[i], g, tuning);
    }
    for (const [name, chosen] of [['old', old], ['new', grips]]) {
      const { steps, retained } = movement(chosen);
      stats[name + 'Steps'] += steps;
      stats[name + 'Held'] += retained;
    }
  }
  t.diagnostic(JSON.stringify(stats));
  assert.ok(stats.newSteps < stats.oldSteps && stats.newHeld > stats.oldHeld);
});

test('Actual strokes follow both halves of a split bar, the slash bass and a silent practice turn', () => {
  const song = buildTrackV2Song(tracks.find(t => t.id === 'v2:modern-pop'));
  song.seed = 17;
  song.key = { tonic: 'D', mode: 'major' };
  const I = { root: 0, q: 'maj' }, V = { root: 7, q: 'maj' };
  const vi = { root: 9, q: 'min' }, IV6 = { root: 5, q: 'maj', bass: 9 };
  song.sections = [{ name: 'Verse', bars: 4, chords: [[I, V], [vi], [IV6], [I]], energy: 3 }];
  const ensemble = { keys: false, bass: false, form: false, guitar: true };
  const arr = arrange(song, { ensemble });
  const grips = arr.brain.ensemble.guitar;
  assert.equal(grips.length, 5);
  assert.equal((tuning[1] + grips[3][1]) % 12, 11);
  const hits = arr.events.filter(e => e.inst === 'gtr' && e.k === 'pluck');
  for (const [i, m] of arr.marks.entries()) {
    // Attribute slightly early strokes to their intended chord, not
    // the preceding half-bar. This fixture has no sixteenths near it.
    const next = arr.marks[i + 1]?.t ?? Infinity;
    const here = hits.filter(e => e.t >= m.t - .08 && e.t < next - .08);
    assert.ok(here.length, m.name);
    for (const e of here) assert.equal(e.n, tuning[e.s] + grips[i][e.s], m.name);
  }
  const gap = arrange(song, { ensemble, gap: { play: 2, rest: 1 } });
  assert.equal(gap.brain.ensemble.guitar[3], null);
  assert.ok(gap.brain.ensemble.guitar[4]);
});

test('Only guitar pitches change for a strummed song. The original is still available', () => {
  const song = buildTrackV2Song(tracks.find(t => t.id === 'v2:bluegrass-break'));
  song.seed = 11;
  const revised = { ensemble: { keys: false, bass: false, form: false, guitar: true } };
  const before = arrange(song).events;
  const after = arrange(song, revised).events;
  assert.deepEqual(arrange(song, { ensemble: false }).events, before);
  assert.notDeepEqual(after, before);
  const withoutPitch = events => events.map(e => e.k === 'pluck' && ['gtr','gtr2'].includes(e.inst) ? { ...e, n: 0 } : e);
  assert.deepEqual(withoutPitch(after), withoutPitch(before));
  assert.deepEqual(arrange(song, revised).events, after);
  for (const part of ['power', 'chug', 'travis', 'arp']) {
    song.band.gtr.part = part;
    assert.deepEqual(arrange(song, revised).events, arrange(song).events);
  }
});
