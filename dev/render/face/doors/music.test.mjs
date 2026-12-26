// node doors/music.test.mjs. Check the result against physical places and independent scale formulas.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {
  model,
  kit,
  changes,
  'view-neck': V
} = await createRequire(import.meta.url)('../tools/engines.cjs').load('model', 'changes', 'view-neck');
const { mapOf, paths, phrase, bandPlan, grow } = await import('./music.js');
const formulas = {
  major: '024579b',
  minor: '023578a',
  dorian: '023579a',
  phrygian: '013578a',
  lydian: '024679b',
  mixolydian: '024579a',
  locrian: '013568a',
  harmonicMinor: '023578b',
  phrygianDominant: '014578a',
  minorPentatonic: '0357a'
};
const id = (p) => p.s + '-' + p.f,
  ids = (l) => l.map(id).sort(),
  has = (l, p) => ids(l).includes(id(p));
const pcs = (l) => [...new Set(l.map((p) => p.midi % 12))].sort();
let faults = 0,
  maps = 0,
  edges = 0,
  routes = 0,
  phrases = 0;
function catches(test) {
  assert.throws(test, assert.AssertionError);
  faults++;
}
function route(r, m) {
  const [a, b, c] = r.notes;
  assert(has(m.home, a) && !has(m.away, a));
  assert(has(m.home, b) && has(m.away, b));
  assert(!has(m.home, c) && has(m.away, c));
  assert.equal(r.kind === 'slide', a.s === b.s && b.s === c.s);
  if (r.kind === 'slide') assert((c.f - b.f) * (b.f - a.f) > 0 && Math.min(a.f, b.f, c.f) > m.inst.capo);
  else assert.equal(Math.abs(a.s - c.s), 1);
}
function trip(l, m) {
  assert(has(m.grip, l.at(-1)));
  const both = l.filter((p) => has(m.shared, p));
  assert(new Set(ids(both)).size >= 2);
  assert(l.some((p) => has(m.away, p) && !has(m.home, p)));
  assert(l.every((p) => has(m.home, p) || has(m.away, p)));
  assert(l.every((p, i) => !i || l[i - 1].beat + l[i - 1].length <= p.beat));
  assert(new Set(l.map((p) => p.length)).size >= 2 && l.at(-1).beat + l.at(-1).length <= 8);
  assert(l.some((p, i) => i && l[i - 1].beat + l[i - 1].length + 0.35 < p.beat));
}
for (const opts of [
  {},
  { tuning: 'dropD', hand: 'left' },
  { inst: 'guitar7', tuning: 'sevenString', top: 'thick' },
  { capo: 3, sys: 'nps' }
])
  for (const tonic of ['A', 'E', 'Bb', 'Fs'])
    for (const [scale, formula] of Object.entries(formulas)) {
      const st = model.clean({ ...opts, tonic, scale }),
        inst = model.instrument(st),
        boxes = V.boxes(st);
      const root = { A: 9, E: 4, Bb: 10, Fs: 6 }[tonic],
        want = [...formula].map((c) => (root + parseInt(c, 16)) % 12);
      assert.equal(inst.midi[0], opts.tuning === 'dropD' ? 38 : opts.inst ? 35 : 40);
      const check = (p) => {
        assert.equal(p.midi, inst.midi[p.s] + p.f);
        assert(want.includes(p.midi % 12));
        assert(p.f >= inst.capo && p.f <= inst.frets);
      };
      assert(boxes.length > 1);
      for (const [index, b] of boxes.entries())
        for (const dir of [1, -1]) {
          const m = mapOf(st, { index, dir });
          maps++;
          assert.deepEqual(ids(m.home), ids(b.notes));
          assert.deepEqual(ids(m.away), ids(boxes[index + dir]?.notes ?? []));
          assert.deepEqual(ids(m.shared), ids(b.notes.filter((p) => has(m.away, p))));
          [...m.home, ...m.away, ...m.grip].forEach(check);
          assert.deepEqual(
            pcs(m.grip),
            [want[0], want[scale === 'minorPentatonic' ? 1 : 2], want[scale === 'minorPentatonic' ? 3 : 4]].sort()
          );
          assert.equal(new Set(m.grip.map((p) => p.s)).size, 3);
          for (const count of [3, 5, want.length]) {
            const l = grow(m, count);
            assert(m.grip.every((p) => has(l, p)));
            assert.equal(pcs(l).length, count);
            l.forEach(check);
            if (count === 5 && ['minor', 'minorPentatonic', 'dorian', 'phrygian'].includes(scale))
              assert.deepEqual(pcs(l), [0, 3, 5, 7, 10].map((n) => (root + n) % 12).sort());
          }
          catches(() => check({ ...m.grip[0], f: m.grip[0].f + 1 }));
          if (!boxes[index + dir]) {
            assert.equal(m.routes.length, 0);
            assert(m.reason);
            edges++;
          }
          for (const r of m.routes) {
            routes++;
            route(r, m);
            catches(() => route({ ...r, notes: [r.notes[0], r.notes[2], r.notes[1]] }, m));
          }
          const pair = paths(m);
          if (!pair.back) {
            assert(pair.reason);
            continue;
          }
          assert.notEqual(id(pair.out.notes[1]), id(pair.back.notes[1]));
          const l = phrase(m, pair);
          trip(l, m);
          phrases++;
          const base = { length: 6, events: [{ t: 0, inst: 'bass' }] },
            plan = bandPlan(base, l, 0, inst.n);
          const reads = (p) =>
            assert.deepEqual(
              p.events.filter((e) => e.k === 'pluck').map((e) => [e.n, e.t]),
              l.map((q) => [q.midi, q.beat * 0.75])
            );
          reads(plan);
          catches(() => reads(base));
          assert.deepEqual(bandPlan(base, l, 1, inst.n).events, base.events);
        }
    }
assert(phrases > maps * 0.5);
const st = model.clean({ tonic: 'A', scale: 'dorian' }),
  grip = [5, 5, 5].map((f, i) => ({ s: i + 3, f })),
  m = mapOf(st, { grip });
assert.deepEqual(ids(m.grip), ids(grip));
assert(m.routes.some((r) => r.kind === 'slide'));
assert(m.routes.some((r) => r.kind === 'step'));
assert.deepEqual(pcs(grow(m, 7)), [9, 11, 0, 2, 4, 6, 7].sort());
assert.deepEqual(pcs(grow(mapOf(model.clean({ tonic: 'E', scale: 'phrygianDominant' })), 5)), [4, 8, 11, 9, 2].sort());
console.log({ maps, edges, routes, phrases, faults });
const { source, modes } = await import('./song.js');
const song = [{ symbol: 'Em' }, { symbol: 'C' }, { symbol: 'G' }];
assert.equal(source(model.clean({ tonic: 'G', deg: 3, sevenths: false }), song).symbol, 'C');
assert.equal(source(model.clean({ tonic: 'G', over: 'E7' }), song).symbol, 'E7');
assert.equal(source(model.clean({ tonic: 'G', deg: 5, sevenths: false }), song).scale, 'minor');
assert.equal(source(model.clean({ tonic: 'C', deg: 1, sevenths: false }), [{ symbol: 'Dm' }]).scale, 'dorian');
assert.equal(source(st, [], { symbol: 'E', scale: 'phrygianDominant' }).scale, 'phrygianDominant');
assert.equal(source(st, [], { symbol: 'E7' }).scale, 'mixolydian');
assert(source(st, [], { symbol: 'Caug' }).problem);
assert(modes.includes('minorPentatonic'));
assert.match(source(st, [], { symbol: 'Caug' }).problem, /G♯.*A♭/);
assert.match(source(st, [], { symbol: 'C7#9' }).problem, /None/);
const c7 = source(st, [], { symbol: 'C7', grip: [3, 2, 3, 1, 0].map((f, i) => ({ s: i + 1, f })) });
assert.deepEqual(
  c7.tones.map((t) => t.pc),
  [0, 4, 10]
);
assert.equal(source({ ...st, scale: 'minor' }, [], { symbol: 'E7' }).scale, 'phrygianDominant');
assert.equal(source(st, [], { symbol: 'G', chartName: 'G/B' }).playSymbol, 'G/B');
const book = model.clean({ tonic: 'G', deg: 3, sevenths: false, tab: 'chords', view: 'book', box: 2 });
assert.equal(source(book).symbol, 'C');
assert.deepEqual(ids(source(book).grip), ids(model.scene(book).notes.filter((p) => p.solid && !p.dim)));
assert(mapOf({ ...st, sys: 'nps', scale: 'minorPentatonic' }).grip.length);
for (const symbol of ['Bm', 'Dsus4', 'C7', 'G/B', 'Bm9']) {
  const start = source(st, [], { symbol, grip: undefined });
  const selected = source(st, [{ symbol }], { symbol });
  const s = { ...st, tonic: start.tonic, scale: start.scale };
  const m = mapOf(s, selected);
  const moved = mapOf(s, { ...selected, index: m.index, dir: -1, grip: m.grip });
  assert.deepEqual(ids(moved.grip), ids(m.grip));
}
const seven = mapOf(model.clean({ inst: 'guitar7', tuning: 'sevenString', tonic: 'E', scale: 'minor' }), { index: 0 });
assert.equal(seven.shared.length, 1);
const only = paths(seven);
assert(!only.back && only.reason && only.out);
const goHome = phrase(seven, only);
assert(has(seven.grip, goHome.at(-1)));
assert.equal(goHome.filter((p) => has(seven.shared, p)).length, 2);
