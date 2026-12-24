// The heavy styles supply rhythm, muting and accents. Every pitch comes from
// the chart, in every key, including the slash note and a change inside a bar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { session } from '../tools/sound_audit.mjs';

await import('../src/band/band-v2-entry.js');
const { band: B, tracks } = await session({ engine: globalThis.IntervalBandV2 });
const { arrange } = B.mods.arranger;
const { song, section } = B.mods.songs;
const { tonicPc, chordPcs } = B.mods.theory;
const mod12 = (n) => ((n % 12) + 12) % 12;
const library = JSON.parse(readFileSync(new URL('../src/band/progressions.json', import.meta.url)));
const HEAVY = ['metal', 'thrash', 'nwobhm', 'powermetal', 'doom', 'stoner', 'death', 'blackmetal', 'djent', 'thall', 'punk', 'hardcore', 'prog', 'prog70s'];
const rows = (library.progressions || library).filter((r) => HEAVY.includes(r.style));

const loop = (roman, mode, style, key, meter = '4/4', energy = 3) => {
  const s = song('Loop', key, mode, style, meter, [section('A', roman, roman.trim().split(/\s+/).length, energy, { fill: false })]);
  s.seed = 7;
  return s;
};
const spans = (s, a) => a.marks.map((m, i) => {
  const root = mod12(tonicPc(s.key) + m.chord.root);
  const under = m.chord.bass == null ? root : mod12(tonicPc(s.key) + m.chord.bass);
  const last = a.marks[i - 1]?.chord;
  return { name: m.name, root, under, change: !last || last.root !== m.chord.root || last.bass !== m.chord.bass, pcs: new Set([...chordPcs(m.chord, s.key).map(mod12), root, under]),
    from: m.t - 0.012, to: (a.marks[i + 1]?.t ?? a.length) - 0.012 };
});
const during = (a, span, inst, k) => a.events.filter((e) => e.inst === inst && e.k === k && e.t >= span.from && e.t < span.to);

const KEYS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const OPEN = [40, 45, 50, 55, 59, 64];
// These recordings exist; anything else falls back to a stretched or modelled string.
const PICKED = [23, 34], LOW_GUITAR = [30, 39];

// Each guitar stroke sits where its fret says, and only its own release may end it.
function hands(a, label) {
  for (const who of ['gtr', 'gtr2']) {
    const live = new Map();
    for (const e of a.events) if (e.inst === who && (e.k === 'pluck' || e.k === 'damp')) {
      assert.ok(e.scoreAttack, `${label}: ${who} stroke at ${e.t.toFixed(3)} has no id`);
      if (e.k === 'pluck') {
        live.set(`${e.scoreAttack}/${e.s}`, e);
        const at = `${label}: ${who} string ${e.s} fret ${e.fr}, note ${e.n}`;
        if (e.fr) assert.equal(OPEN[e.s] + e.fr, e.n, at);
        else if (e.low != null) assert.ok(e.low === e.n && e.n >= LOW_GUITAR[0] && e.n <= LOW_GUITAR[1], `${at} has no recording`);
        else assert.ok(e.n <= OPEN[e.s] && (e.s > 0 || e.n >= OPEN[0] - 5), `${at} is tuned too far down`);
      } else assert.ok(live.delete(`${e.scoreAttack}/${e.s}`), `${label}: ${who} release on string ${e.s} matches no stroke`);
    }
    assert.equal(live.size, 0, `${label}: ${who} has strokes without a release`);
  }
}

function check(s, label) {
  const a = arrange(s, { engine: 'v2', ending: false });
  // The gallop is written by the older arranger: it places its own releases, may reach a chord with a palm mute,
  // takes a slash note as its root, and rests the second guitar when quiet.
  const gallop = s.style === 'nwobhm' && s.meter === '4/4';
  if (!gallop) hands(a, label);
  for (const e of a.events) if (e.inst === 'bass' && e.k === 'on' && e.low) assert.ok(e.n >= PICKED[0] && e.n <= PICKED[1], `${label}: no picked recording of ${e.n}`);
  for (const span of spans(s, a)) {
    const at = `${label}: ${span.name}`;
    const bass = during(a, span, 'bass', 'on');
    assert.ok(bass.length, `${at} has no bass note`);
    assert.equal(mod12(bass[0].n), span.under, `${at} bass arrives on ${bass[0].n}`);
    for (const e of bass) assert.ok(span.pcs.has(mod12(e.n)) && e.n >= 23, `${at} bass plays ${e.n}`);
    for (const who of ['gtr', 'gtr2']) {
      const gtr = during(a, span, who, 'pluck');
      for (const e of gtr) assert.ok(span.pcs.has(mod12(e.n)), `${at} ${who} plays ${e.n}`);
      if (gallop) assert.ok(who === 'gtr2' || gtr.some((e) => [span.root, span.under].includes(mod12(e.n))), `${at} has no root`);
      else if (!/^prog/.test(s.style)) {
        const first = gtr.find((e) => mod12(e.n) === span.root);
        assert.ok(first && (!span.change || (first.mute || 0) < 0.7), `${at} ${who} arrives muted`);
      }
      else assert.ok(gtr.length, `${at} has no ${who}`);
    }
  }
}

test('Every heavy style plays the chart, in every key', () => {
  for (const style of HEAVY) for (const key of KEYS) {
    const meter = B.STYLES[style].meters[0];
    check(loop('i5 bVI5 bIII5 bVII5', 'minor', style, key, meter), `${style} in ${key}`);
    check(loop('i5,bVI5 bIII5,bVII5', 'minor', style, key, meter), `${style} in ${key}, two to a bar`);
    if (meter === '4/4') for (const energy of [1, 3, 5]) check(loop('i5,bVI5,bIII5,bVII5 i5,iv5,v5', 'minor', style, key, meter, energy), `${style} in ${key}, three and four to a bar, energy ${energy}`);
    check(loop('I/3 V/7 IV/5 I/b7', 'major', style, key, meter), `${style} in ${key}, slash notes`);
    check(loop('I/3,I IV,IV/5', 'major', style, key, meter), `${style} in ${key}, only the bass moves`);
    if (meter === '4/4') check(loop('I/3,I,IV,V', 'major', style, key, meter), `${style} in ${key}, the bass moves on beat 2`);
    check(loop('i vii° iiø V+', 'harmonicMinor', style, key, meter), `${style} in ${key}, fifths that are not perfect`);
  }
});

test('Every heavy style fills the bar in the metres Jam offers', () => {
  for (const style of HEAVY) for (const meter of ['3/4', '5/4', '7/4', '6/8', '7/8', '9/8', '11/8', '12/8']) {
    check(loop('i5 bVI5 bIII5 bVII5', 'minor', style, 'E', meter), `${style} in ${meter}`);
    check(loop('i5,bVI5 bIII5,bVII5', 'minor', style, 'E', meter), `${style} in ${meter}, two to a bar`);
  }
});

test('A bar counted in eighths is no faster than one in four', () => {
  const gap = (style, meter) => {
    const a = arrange(loop('i5 bVI5', 'minor', style, 'E', meter), { engine: 'v2', ending: false });
    const t = [...new Set(a.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck' && e.s === 0).map((e) => e.t))].sort((x, y) => x - y);
    return Math.min(...t.slice(1).map((x, i) => x - t[i]).filter((d) => d > 0.02));
  };
  for (const style of HEAVY.filter((x) => !/^prog|doom|stoner/.test(x))) for (const meter of ['7/8', '9/8', '11/8']) {
    const four = gap(style, '4/4'), eight = gap(style, meter);
    assert.ok(eight > four * 0.85, `${style} in ${meter}: ${Math.round(eight * 1000)} ms between strokes, ${Math.round(four * 1000)} in 4/4`);
  }
});

test('The library’s heavy progressions sound as written, quietly and loudly', () => {
  assert.ok(rows.length >= 25, `only ${rows.length} heavy progressions found`);
  for (const row of rows) for (const energy of [1, 3, 5]) {
    check(loop(row.roman, row.mode, row.style, 'E', row.meter, energy), `${row.id}, energy ${energy}`);
  }
});

test('The bass agrees with the chart in finished heavy tracks', () => {
  for (const id of ['math-rock-78', 'prog-symphonic', 'prog-78', 'prog-canterbury', 'odd-eleven-eight', 'post-metal-drop', 'whalecore-stoner', 'swedish-death', 'thall-cataclysm', 'crimson-seven-prog']) {
    const s = B.buildTrackV2Song(tracks.find((t) => t.id === 'v2:' + id));
    const a = arrange(s, { engine: 'v2', ending: false });
    for (const span of spans(s, a)) for (const e of during(a, span, 'bass', 'on')) {
      assert.ok(span.pcs.has(mod12(e.n)), `${id}: bass plays ${e.n} under ${span.name}`);
    }
  }
});

test('Low B keeps the riff it was approved with', () => {
  const s = B.buildTrackV2Song(tracks.find((t) => t.id === 'v2:heavy-riff-pocket'));
  const a = arrange(s, { engine: 'v2', ending: false });
  const [first, second] = spans(s, a);
  assert.deepEqual(during(a, first, 'bass', 'on').map((e) => e.n), [23, 24, 23, 26, 24]);
  assert.deepEqual(during(a, second, 'bass', 'on').map((e) => e.n), [23, 24, 23, 31, 30]);
  s.seed = 4242;
  const all = arrange(s, { engine: 'v2', ending: false }).events
    .map((e) => [e.inst, e.k, e.p ?? '', e.n ?? '', e.s ?? '', +e.t.toFixed(4), e.v == null ? '' : +e.v.toFixed(3), e.mute ?? '', e.low ?? '', e.fr ?? '']);
  assert.equal(createHash('sha1').update(JSON.stringify(all)).digest('hex').slice(0, 12), '8276846cffe9');
});

test('A score rebuilt while it plays still ends the strokes already sounding', () => {
  const ids = (s) => arrange(s, { engine: 'v2', ending: false }).events.filter((e) => /^gtr/.test(e.inst) && /pluck|damp/.test(e.k));
  for (const style of HEAVY.filter((x) => x !== 'nwobhm')) {
    const first = ids(loop('i5 bVI5,bVII5', 'minor', style, 'E')), again = ids(loop('i5 bVI5,bVII5', 'minor', style, 'E'));
    assert.deepEqual(again.map((e) => e.scoreAttack), first.map((e) => e.scoreAttack), style);
    assert.ok(first.every((e) => e.k !== 'damp' || e.t0 != null), `${style} has a release that names no stroke`);
  }
});

test('An edited copy of Low B follows its own chart', () => {
  const s = B.buildTrackV2Song(tracks.find((t) => t.id === 'v2:heavy-riff-pocket'));
  s.seed = 4242;
  s.sections.splice(1, 0, { ...loop('iv5 bVI5 bVII5 v5', 'minor', 'djent', 'B').sections[0], id: 'added', name: 'Added', mute: {} });
  const a = arrange(s, { engine: 'v2', ending: false });
  const added = a.marks.map((m, i) => [m, i]).filter(([m]) => m.si === 1);
  assert.equal(added.length, 4);
  const all = spans(s, a);
  for (const [m, i] of added) for (const e of during(a, all[i], 'bass', 'on')) assert.ok(all[i].pcs.has(mod12(e.n)), `added ${m.name} bass plays ${e.n}`);
});

test('A card’s own strum is the rhythm of its riff', () => {
  for (let seed = 1; seed <= 40; seed++) for (const style of ['thrash', 'nwobhm', 'hardcore', 'death']) {
    const s = loop('i5 i5 bII5 bV5', 'minor', style, 'E');
    s.seed = seed; s.band.gtr.part = 'chug'; s.band.gtr.strum = 'A.P.P.P.A.P.P.P.';
    const a = arrange(s, { engine: 'v2', ending: false });
    for (const span of spans(s, a)) for (const e of during(a, span, 'gtr', 'pluck')) assert.ok(span.pcs.has(mod12(e.n)), `${style} seed ${seed}: ${span.name} guitar plays ${e.n}`);
  }
});

test('A drawn riff keeps its own notes in a low key', () => {
  const s = loop('i5', 'minor', 'metal', 'B');
  s.sections[0].riff = { len: 4, steps: [{ f: 0, m: 0, power: true }, { f: 0, m: 1 }, { f: 1, m: 0 }, { f: -1 }] };
  const a = arrange(s, { engine: 'v2', ending: false });
  const bass = a.events.filter((e) => e.inst === 'bass' && e.k === 'on').map((e) => e.n);
  assert.deepEqual([...new Set(bass)], [23, 24]);
});
