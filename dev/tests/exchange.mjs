// Only the notes built into the writer and an in-memory player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compose } from '../src/ensemble/ensemble.mjs';
import { Song } from '../src/ensemble/song.mjs';
import { Session } from '../src/ensemble/session.mjs';
import { GTR } from '../src/ensemble/hands.mjs';
import { tasteOf } from '../src/ensemble/choices.mjs';
import { T } from '../src/ensemble/theory.mjs';

const chart = { style: 'prog70s', meter: '7/8', bpm: 122, key: 'E dorian', text: '| Em7 | A7 | Bm7 | A7 |',
  seed: 17, soloist: 'trade', taste: { line: 'exchange' }, tune: false, loop: true, stay: true,
  ending: false, seconds: 38, controls: { space: .7, energy: .5, variation: .4 } };
const make = o => new Song({ ...chart, ...o });
const inside = b => n => b.at <= n.t && n.t < b.at + b.len;
const take = (s, b) => s.tracks.lead.filter(inside(b));

test('exchange is separate from the earlier line choice and never reads the groove collection', () => {
  for (const mode of [null, 'old', 'new', { line: true }]) assert.notEqual(tasteOf(mode).line, 'exchange');
  const song = new Song(chart, { drummers: new Proxy({}, { get() { assert.fail('read a groove'); } }) });
  assert.equal(song.players(), null);
  assert.equal(song.options().drummers, null);
  const x = song.score();
  assert.ok(x.solo.notes.length && !x.casting && !x.wants);
  assert.deepEqual(x.tracks, make().score().tracks);
  assert.ok(song.sheet().ch.lead);
});

test('split the 7/8 run without losing the pulse, the kick or a complete chord change', () => {
  const a = make({ taste: null, soloist: null }).score(), x = make({ soloist: null }).score();
  assert.deepEqual(a.tracks.drums, x.tracks.drums);
  let fewer = 0;
  for (const b of x.tl.bars.slice(0, 8)) {
    const attacks = (s, ch) => s.tracks[ch].filter(inside(b)).map(n => n.t);
    const all = s => [...attacks(s, 'bass'), ...attacks(s, 'gtr')];
    assert.deepEqual(new Set(all(x)), new Set(all(a)));
    for (const n of x.tracks.drums.filter(inside(b))) if (n.lane === 'K' && attacks(a, 'bass').includes(n.t))
      assert.ok(attacks(x, 'bass').includes(n.t));
    for (const ch of ['bass', 'gtr']) for (const t of b.m.groups) assert.ok(attacks(x, ch).includes(b.at + t));
    fewer += all(a).length - all(x).length;
  }
  assert.ok(fewer > 0);
  assert.equal(x.tracks.lead.length, 0);
  assert.ok(x.ledger.some(e => e.kind === 'exchange'));
  const heavy = { style: 'djent', meter: '4/4', soloist: null };
  const old = make({ ...heavy, taste: null }).score(), now = make(heavy).score();
  assert.ok(old.tracks.gtrR.length);
  for (const ch of ['gtr', 'gtrR']) assert.deepEqual(now.tracks[ch], old.tracks[ch]);
});

test('each phrase fits the fingers, lands on its chord and leaves the other four bars open', () => {
  for (const o of [{}, { meter: '6/8', style: 'rock' },
    { style: 'funk', meter: '4/4', text: '| Em7 A7 | Bm7 | N.C. | Dmaj7 A7 |' }]) {
    const x = make(o).score(), scale = new Set(x.chart.key.scale.map(q => q.pc));
    assert.ok(x.tracks.lead.length);
    for (const b of x.tl.bars) {
      const ns = take(x, b);
      if (b.i % 8 >= 4 || b.chords.every(q => q.c.nc)) assert.equal(ns.length, 0);
      for (const [j, n] of ns.entries()) {
        assert.equal(n.m, GTR[n.s] + (x.styleObj.tune || 0) + n.f);
        assert.ok(n.f >= 0 && n.f <= 22 && scale.has(n.m % 12));
        const c = x.tl.at(n.t);
        assert.ok(n.d > 0 && n.t + n.d <= Math.min(c.end, b.at + b.len, ns[j + 1]?.t ?? Infinity));
        if (!j || j === ns.length - 1 || b.m.groups.includes(n.t - b.at))
          assert.ok(c.c.tones.some(q => q.pc === n.m % 12));
      }
      const answers = Object.values(x.tracks).flatMap(L => L.filter(inside(b))).filter(n => n.by === 'answer');
      for (const n of answers) {
        assert.ok(n.d > 0 && n.t + n.d <= x.tl.at(n.t).end);
        assert.ok(ns.every(q => q.t + q.d <= n.t));
      }
    }
  }
});

test('a remembered rhythm waits for the soloist’s four bars, then moves onto the chord', () => {
  const s = new Session({ song: make().options(), mode: 'short', seed: 17, partner: false, initiate: false, reflex: false });
  const x = s.score, B = x.tl.bars;
  const beats = [0, .5, 1.5];
  // The fourth attack comes after a breath, closing the first phrase.
  for (const [id, m] of [64, 68, 65, 62].entries()) {
    const t = B[2].at + (beats[id] ?? 2.75) * T;
    s.feed({ k: 'attack', t, id, v: id === 1 ? .98 : .45 });
    s.feed({ k: 'pitch', t, id, m, c: .95 });
    s.feed({ k: 'release', t: t + (id === 1 ? .8 : .3) * T, id });
  }
  s.advance(B[3].at);
  assert.ok(s.themes().length);
  s.advance(B[9].at);
  assert.ok(x.solo.said.some(n => n.bar === 8 && n.src === 'you'));
  const ns = take(x, B[8]);
  assert.deepEqual(ns.map(n => (n.t - B[8].at) / T), beats);
  assert.ok(ns[1].m > ns[0].m && ns[1].m > ns[2].m);
  assert.ok(ns[1].v > ns[0].v && ns[1].v > ns[2].v);
  assert.ok(ns.every(n => x.chart.key.scale.some(q => q.pc === n.m % 12)));
});

test('a confirmed note or a live reply clears the written solo and its answer only', () => {
  const s = new Session({ song: make().options(), mode: 'short', seed: 17, partner: false });
  const solo = { t: T, d: T, role: 'solo' }, reply = { t: T, d: T, by: 'answer' };
  s.listen({ k: 'attack', id: 1, t: T, v: .8 });
  assert.ok(!s.occupied(solo));
  s.listen({ k: 'pitch', id: 1, t: T, m: 64, c: .96 });
  assert.ok(s.occupied(solo) && s.occupied(reply) && !s.occupied({ t: T, d: T }));
  s.listen({ k: 'release', id: 1, t: 2 * T });
  assert.ok(!s.occupied(solo));
  s.plan = { notes: [{ t: T * 1.5, d: T }] };
  assert.ok(s.occupied(reply) && !s.occupied({ ...solo, t: T * 3 }));
});

test('changes to exact play, soloist, and a chord invalidate the right performance', () => {
  const song = make(), first = song.score();
  assert.equal(song.set({ soloist: null }).score().tracks.lead.length, 0);
  assert.deepEqual(song.set({ soloist: 'trade' }).score().tracks, first.tracks);
  const exact = song.set({ exact: true }).score();
  assert.deepEqual(exact.tracks, make({ taste: null, exact: true }).score().tracks);
  assert.deepEqual(song.set({ exact: false }).score().tracks, first.tracks);
  const edited = song.setChord(0, 0, 'Dmaj7').score();
  assert.deepEqual(edited.tracks, new Song(song.doc).score().tracks);
  assert.ok(edited.tracks.lead.length && edited.tl.at(0).c.tones.some(q => q.pc === edited.tracks.lead[0].m % 12));
  assert.ok(song.undo());
  assert.deepEqual(song.score().tracks, first.tracks);
});

test('live rekeys and chord edits use the same backing and solo as a fresh export', () => {
  const song = make({ style: 'funk', meter: '4/4' });
  song.score();
  song.setKey('A dorian');
  const scheduled = compose(song.later(0));
  assert.deepEqual(scheduled.tracks, new Song(song.doc).score().tracks);
  assert.deepEqual(scheduled.tracks, song.score().tracks);
  song.setChord(0, 0, 'Cmaj7');
  assert.deepEqual(compose(song.later(0)).tracks, new Song(song.doc).score().tracks);
});

test('a continuous solo can play through the handoff, but a disabled lead never does', () => {
  const s = make({ soloist: 'whole' }).score();
  assert.ok(take(s, s.tl.bars[4]).length);
  const quiet = make({ soloist: 'whole', cast: { lead: false } }).score();
  assert.ok(!quiet.solo && !quiet.tracks.lead.length);
});
