/* The music, checked against things written down here by hand. Run: node --test dev/design/one-shape/theory.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import './theory.js';
const { Tuned, Q, note, nameOf, pcOf, mod, readings } = globalThis.OneShape.theory;
const T = new Tuned(), q = s => { const { tones, degs } = Q.find(x => x.sfx === s); return { tones, degs }; };
const grip = st => { const r = Array(6).fill('x'); T.lay(st).filter(x => x.ok).forEach(x => { r[x.s] = x.f.toString(36); }); return r.join(''); };
const name = st => { const t = T.title(st); return t.root + t.sfx + (t.word ? ' ' + t.word : ''); };
const make = (g, root, sfx, hold = 'chord', form = 'E', keep = 'shape') => { const k = q(sfx), st = T.build({ hold, form, keep, tones: k.tones, degs: k.degs, note: note(root) }); return T.places(st, pcOf(note(root))).find(x => grip(x) === g) || assert.fail(`no ${root}${sfx} at ${g}`); };
const up = st => T.move(st, [0, 1]), right = st => T.move(st, [1, 0]);

test('the seven open chords are two shapes', () => {
  const walk = (st, n) => { const out = [name(st) + ' ' + grip(st)]; while (n--) { st = up(st); out.push(name(st) + ' ' + grip(st)); } return out; };
  assert.deepEqual(walk(make('022100', 'E', ''), 2), ['E 022100', 'A x02220', 'D xx0232']);
  assert.deepEqual(walk(make('022000', 'E', 'm'), 2), ['Em 022000', 'Am x02210', 'Dm xx0231']);
  assert.deepEqual(walk(make('320003', 'G', '', 'chord', 'G'), 3), ['G 320003', 'C x32010', 'F xx3211', 'B♭ xxx331']);
  assert.deepEqual(walk(make('020100', 'E', '7', 'seventh'), 2), ['E7 020100', 'A7 x02020', 'D7 xx0212']);
  assert.deepEqual(walk(make('021100', 'E', 'maj7', 'seventh'), 2), ['Emaj7 021100', 'Amaj7 x02120', 'Dmaj7 xx0222']);
});

test('keep the hand at the nut and the key of C is the open chords', () => {
  let st = T.rekeep(make('x32010', 'C', '', 'chord', 'G'), 'hand');
  assert.equal(nameOf(st.key.note), 'C');
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(d => { const c = T.toChord(st, d); return name(c) + ' ' + grip(c); }),
    ['C x32010', 'Dm xx0231', 'Em 022000', 'F xx3211', 'G 320003', 'Am x02210', 'B° x2343x']);
});

test('barre chords: IV and V sit beside I', () => {
  const st = T.rekeep(make('8aa988', 'C', ''), 'hand');
  assert.equal(grip(T.toChord(st, 3)), 'x8aaa8'); assert.equal(grip(T.toChord(st, 4)), 'xaccca');
});

test('keep the key: along the string is the scale, across the strings is the circle of fourths', () => {
  const c = T.rekeep(T.places(T.build({ hold: 'triad', keep: 'key', ...q(''), note: note('C') }), 0).find(x => x.base === 0 && x.form === 0 && grip(x) === '875xxx'), 'key');
  assert.equal(nameOf(c.key.note), 'C');
  let a = c, along = [name(a)]; for (let i = 0; i < 4; i++) { a = right(a); along.push(name(a)); }
  assert.deepEqual(along, ['C', 'Dm', 'Em', 'F', 'G']);
  let b = c, across = [name(b)]; for (let i = 0; i < 3; i++) { b = up(b); across.push(name(b)); }
  assert.deepEqual(across, ['C', 'F', 'B°', 'Em']);
});

test('keep the notes: a triad climbs through its three inversions, a chord through C A G E D', () => {
  let t = T.places(T.build({ hold: 'triad', keep: 'notes', ...q(''), note: note('C') }), 0).filter(x => x.base === 3).sort((a, b) => T.mean(a).f - T.mean(b).f);
  assert.deepEqual(t.slice(0, 4).map(grip), ['xxx010', 'xxx553', 'xxx988', 'xxxcdc']);
  let st = Object.assign(make('x32010', 'C', '', 'chord', 'G'), { keep: 'notes' }), seen = [grip(st)]; for (let i = 0; i < 4; i++) { st = right(st); seen.push(grip(st)); }
  assert.deepEqual(seen, ['x32010', 'x35553', '875558', '8aa988', 'xxacdc']);
});

test('one note moves', () => {
  const C = T.places(T.build({ hold: 'triad', keep: 'rest', ...q(''), note: note('C') }), 0).find(x => grip(x) === 'xxx553');
  const by = (st, tone, d) => { const x = T.notes(st).find(n => n.num === tone && n.ok); const c = T.pull(st, x.slot, d); return c && name(c); };
  assert.equal(by(C, '3', -1), 'Cm'); assert.equal(by(C, '3', 1), 'Csus4'); assert.equal(by(C, '5', 1), 'C+'); assert.equal(by(C, '1', -1), 'Em');
  const x5 = T.notes(C).find(n => n.num === '5'), two = T.pull(T.pull(C, x5.slot, 1), x5.slot, 1); assert.equal(name(two), 'Am');
  const E = make('022100', 'E', ''), d = T.lay(E).find(x => x.s === 2);
  assert.equal(name(T.pull(E, d.slot, -1)), 'Emaj7'); let e = T.pull(E, d.slot, -1); e = T.pull(e, T.lay(e).find(x => x.s === 2).slot, -1); assert.equal(name(e), 'E7'); assert.equal(grip(e), '020100');
  e = T.pull(e, T.lay(e).find(x => x.s === 2).slot, -1); assert.equal(e, null, 'an open string has nothing below it');
});

test('Pat Martino’s hubs: lower any note of a diminished seventh, or any note of an augmented triad', () => {
  const names = (pcs, by) => pcs.map((_, i) => { const p = pcs.map((x, k) => mod(x + (k === i ? by : 0), 12)), r = readings(p, -1)[0]; return nameOf(note(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][r.root])) + r.q.sfx; });
  assert.deepEqual(names([0, 3, 6, 9], -1).sort(), ['A♭7', 'B7', 'D7', 'F7'].sort());
  assert.deepEqual(names([0, 4, 8], -1).sort(), ['A♭', 'C', 'E'].sort());
  assert.deepEqual(names([0, 4, 8], 1).sort(), ['Am', 'C♯m', 'Fm'].sort());
});

test('three notes a string: one loop of seven, and two reasons to shift a fret', () => {
  const st = T.places(T.build({ hold: 'scale', keep: 'key', tones: [0, 2, 4, 5, 7, 9, 11], degs: [1, 2, 3, 4, 5, 6, 7], note: note('C') }), 0).find(x => x.start === 0 && T.lay(x).find(n => n.s === 0).f === 8);
  const rows = []; for (let s = 0; s < 6; s++) { const r = T.lay(st).filter(x => x.s === s).map(x => x.f); rows.push([r[0], r[1] - r[0], r[2] - r[1]].join(' ')); }
  assert.deepEqual(rows, ['8 2 2', '8 2 2', '9 1 2', '9 1 2', '10 2 1', '10 2 1']);     // +1 at the tritone, +1 at the B string
});

test('all seven modes of a key are the same dots with a different home', () => {
  const st = T.rekeep(T.places(T.build({ hold: 'scale', keep: 'key', tones: [0, 2, 4, 5, 7, 9, 11], degs: [1, 2, 3, 4, 5, 6, 7], note: note('G') }), 7).find(x => x.start === 0), 'key');
  const l = T.options(st), pcs = c => [...new Set(T.lay(c).map(x => mod(x.p, 12)))].sort().join();
  assert.deepEqual([...new Set(l.sort((a, b) => a.deg - b.deg).map(name))], ['G major', 'A Dorian', 'B Phrygian', 'C Lydian', 'D Mixolydian', 'E natural minor', 'F♯ Locrian']);
  assert.equal(new Set(l.map(pcs)).size, 1);
});

test('pentatonics stay in the hand: I to IV and I to V move one note', () => {
  const st = T.rekeep(T.places(T.build({ hold: 'penta', keep: 'hand', tones: [0, 2, 4, 7, 9], degs: [1, 2, 3, 5, 6], note: note('C') }), 0).find(x => x.start === 0 && T.lay(x).find(n => n.s === 0).f === 8), 'hand');
  const pcs = c => new Set(T.lay(c).filter(x => x.ok).map(x => mod(x.p, 12))), diff = (a, b) => [...b].filter(x => !a.has(x));
  assert.deepEqual(diff(pcs(st), pcs(T.toChord(st, 3))), [5]); assert.deepEqual(diff(pcs(st), pcs(T.toChord(st, 4))), [11]); assert.deepEqual(diff(pcs(st), pcs(T.toChord(st, 5))), []);
  for (const d of [1, 2, 3, 4, 5]) { const c = T.toChord(st, d), a = T.lay(st).filter(x => x.ok), b = T.lay(c).filter(x => x.ok); a.forEach((x, i) => assert.ok(Math.abs(x.f - b[i].f) <= (d === 2 ? 2 : 1), `step ${d + 1} moved a finger ${b[i].f - x.f}`)); }
});

test('pulling one note of a scale walks through the parallel modes', () => {
  let st = Object.assign(T.places(T.build({ hold: 'scale', keep: 'rest', tones: [0, 2, 4, 5, 7, 9, 11], degs: [1, 2, 3, 4, 5, 6, 7], note: note('E') }), 4)[0]);
  const lower = (s, n) => T.pull(s, T.notes(s).find(x => x.num === n && x.ok).slot, -1), seen = [];
  for (const n of ['7', '3', '6', '2', '5']) { st = lower(st, n); seen.push(T.title(st).word); }
  assert.deepEqual(seen, ['Mixolydian', 'Dorian', 'natural minor', 'Phrygian', 'Locrian']);
});

test('the ladder: drop the notes one at a time and the same name comes back a fret lower', () => {
  const walk = (st, n) => { const out = [name(st)]; while (n--) { st = T.fall(st); out.push(name(st)); } return out; };
  const tri = T.places(T.build({ hold: 'triad', keep: 'rest', ...q(''), note: note('C') }), 0).find(x => grip(x) === 'xxx988');
  assert.deepEqual(walk(tri, 6), ['C', 'Cm', 'C°', 'B', 'Bm', 'B°', 'B♭']);
  const sev = T.places(T.build({ hold: 'seventh', keep: 'rest', ...q('maj7'), note: note('C') }), 0).find(x => grip(x) === '8a998x' || T.mean(x).f > 7);
  assert.deepEqual(walk(sev, 6), ['Cmaj7', 'C7', 'Cm7', 'Cm7♭5', 'C°7', 'B7', 'Bm7']);
  const lyd = T.places(T.build({ hold: 'scale', keep: 'rest', tones: [0, 2, 4, 6, 7, 9, 11], degs: [1, 2, 3, 4, 5, 6, 7], note: note('C') }), 0).find(x => x.start === 0 && T.mean(x).f < 13 && T.mean(x).f > 8);
  assert.deepEqual(walk(lyd, 7), ['C Lydian', 'C major', 'C Mixolydian', 'C Dorian', 'C natural minor', 'C Phrygian', 'C Locrian', 'B Lydian']);
});

test('in every key, every chord of every kind keeps its spelling, its pitch and its place on the neck', () => {
  let n = 0;
  for (const k of ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'F', 'B♭', 'E♭', 'A♭', 'D♭']) for (const minor of [false, true]) for (const hold of ['chord', 'triad', 'seventh', 'penta', 'scale']) for (const keep of ['key', 'hand']) {
    const key = { note: note(k), minor }; let base = T.build({ hold, keep, key, tones: [0, 4, 7], degs: [1, 3, 5] }); const c0 = T.chordAt(base, 0);
    const st = T.places(Object.assign(base, { tones: c0.tones, degs: c0.degs, note: c0.note }), c0.pc)[0]; assert.ok(st, k + hold); const cur = T.rekeep(st, keep);
    for (let d = 0; d < 7; d++) {
      const c = T.toChord(cur, d); if (!c) { assert.ok(hold === 'penta'); continue; } n++;
      const scale = T.scaleOf(key).tones.map(t => mod(t + pcOf(key.note), 12));
      for (const x of T.notes(c)) { if (x.ok) assert.equal(x.p, T.open[x.s] + x.f); assert.ok(scale.includes(x.pc), `${k} ${hold} ${d}: ${x.name}`); if (!T.title(c).over) assert.equal(pcOf(note(x.name)), x.pc); }
      const f = T.lay(c).filter(x => x.ok).map(x => x.f); assert.ok(f.length >= (hold === 'chord' ? 3 : 3)); if (hold === 'triad' && keep === 'hand') assert.ok(Math.max(...f) - Math.min(...f) <= 5);
    }
  }
  assert.ok(n > 1500, String(n));
});

test('other tunings need no special case', () => {
  const four = new Tuned([40, 45, 50, 55, 60, 65]); assert.deepEqual(four.slip, [0, 0, 0, 0, 0, 0]);
  const uke = new Tuned([55, 60, 64, 69], 12); assert.deepEqual(uke.slip, [0, 0, 1, 1]);          // low G: the seam is C to E
});
