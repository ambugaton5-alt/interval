import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

function loadStack() {
  const store = new Map();
  const w = {
    console, Math, Date, Set, Map, Array, Object, Number, String, Boolean, JSON, Promise,
    Uint8Array, Int16Array, Float32Array, URL, Blob, TextEncoder,
    crypto: globalThis.crypto, structuredClone,
    performance: { now: () => 0 },
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout: () => 0, clearTimeout: () => {},
    IntervalStore: {
      get: (k) => (store.has(k) ? store.get(k) : null),
      set: (k, v) => { store.set(k, String(v)); return true; },
      getJSON: (k) => (store.has(k) ? JSON.parse(store.get(k)) : null),
      setJSON: (k, v) => { store.set(k, JSON.stringify(v)); return true; },
      remove: (k) => store.delete(k),
      recoveryKeys: () => [],
    },
  };
  w.window = w;
  w.globalThis = w;
  vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'), w);
  vm.runInNewContext(read('band-v2.js'), w);
  vm.runInNewContext(read('co-composer.js'), w);
  return { B: w.IntervalBand, V2: w.IntervalBandV2, CC: w.IVCoComposer };
}

function makeTwoSectionSong(B, style = 'funk', tempo = 120) {
  return {
    id: 'stage5-test',
    title: 'Stage 5 Test',
    key: { tonic: 'D', mode: 'minor' },
    style,
    meter: '4/4',
    tempo,
    seed: 23,
    room: 0.35,
    band: B.defaultBand(style),
    sections: [
      {
        id: 'sec-a',
        name: 'Verse',
        bars: 4,
        energy: 3,
        chords: [
          [{ root: 0, q: 'm7' }],
          [{ root: 5, q: 'm7' }],
          [{ root: 7, q: '7' }],
          [{ root: 0, q: 'm7' }],
        ],
      },
      {
        id: 'sec-b',
        name: 'Chorus',
        bars: 4,
        energy: 4,
        chords: [
          [{ root: 8, q: 'maj7' }],
          [{ root: 10, q: '7' }],
          [{ root: 0, q: 'm7' }],
          [{ root: 7, q: '7' }],
        ],
      },
    ],
  };
}

test('Stage 5: normalizeSong preserves transitions, riffs, neural parts, and endingStyle cleanly', () => {
  const { B } = loadStack();
  const norm = B.mods.songs.normalizeSong;

  const base = makeTwoSectionSong(B, 'jazz', 120);
  const cleanBase = norm(structuredClone(base));
  assert.equal(cleanBase.endingStyle, undefined, 'Legacy song should not gain endingStyle');
  assert.equal(cleanBase.sections[0].transition, undefined);
  assert.equal(cleanBase.sections[0].riff, undefined);
  assert.equal(cleanBase.sections[0].neural, undefined);

  const enriched = structuredClone(base);
  enriched.endingStyle = 'tag';
  enriched.sections[0].transition = 'break';
  enriched.sections[0].riff = {
    name: 'Prog 9/16',
    len: 9,
    steps: [
      { f: 0, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: -1, m: 0, power: false },
      { f: 1, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 6, m: 0, power: true },
      { f: 0, m: 1, power: false }, { f: 3, m: 0, power: true }, { f: -1, m: 0, power: false },
    ],
  };
  enriched.sections[1].neural = {
    mode: 'accompany',
    seed: 42,
    guard: 0.9,
    parts: ['keys', 'bass'],
    notes: [
      { track: 'keys', is_drum: false, midi: 62, start_beat: 0, dur_beats: 1.5, vel: 0.8 },
      { track: 'bass', is_drum: false, midi: 38, start_beat: 0, dur_beats: 1.0, vel: 0.85 },
    ],
  };

  const out = norm(enriched);
  assert.equal(out.endingStyle, 'tag');
  assert.equal(out.sections[0].transition, 'break');
  assert.equal(out.sections[0].riff.len, 9);
  assert.equal(out.sections[0].riff.steps.length, 9);
  assert.equal(out.sections[1].neural.seed, 42);
  assert.deepEqual(out.sections[1].neural.parts, ['keys', 'bass']);
  assert.equal(out.sections[1].neural.notes.length, 2);

  // Invalid values get stripped cleanly
  const bad = structuredClone(base);
  bad.endingStyle = 'bogus';
  bad.sections[0].transition = 'explode';
  const fixed = norm(bad);
  assert.equal(fixed.endingStyle, undefined);
  assert.equal(fixed.sections[0].transition, undefined);
});

test('Stage 5: Song endings (hold / button / tag) and section transitions (break / push / fill) work in Classic & Vocab v2', () => {
  const { B } = loadStack();
  const arrange = B.mods.arranger.arrange;

  for (const engine of ['classic', 'v2']) {
    const sHold = makeTwoSectionSong(B, 'funk', 120);
    const sButton = structuredClone(sHold); sButton.endingStyle = 'button';
    const sTag = structuredClone(sHold); sTag.endingStyle = 'tag';

    const aHold = arrange(sHold, { ending: true, engine });
    const aButton = arrange(sButton, { ending: true, engine });
    const aTag = arrange(sTag, { ending: true, engine });

    assert.ok(aButton.length < aHold.length, `${engine}: button ending should be shorter than hold`);
    assert.ok(aTag.length > aHold.length, `${engine}: tag ending should be longer than hold`);
    const bodyEnd = 8 * 2.0; // 8 bars * 2.0s at 120bpm 4/4
    const tagKicks = aTag.events.filter((e) => e.inst === 'drums' && e.p === 'K' && e.t >= bodyEnd - 0.01);
    assert.ok(tagKicks.length >= 4, `${engine}: tag ending should emit rhythmic pickup hits + final hit, got ${tagKicks.length}`);

    // Section 0 transition = break silences beats 2-4 of bar 4 (t in [6.55..7.98]) and drops crash on bar 5 downbeat (t=8.0)
    const sBreak = structuredClone(sHold);
    sBreak.sections[0].transition = 'break';
    const aBreak = arrange(sBreak, { engine });
    const midBar4Notes = aBreak.events.filter((e) => e.inst !== 'click' && e.k !== 'off' && e.k !== 'damp' && e.t > 6.6 && e.t < 7.98);
    assert.equal(midBar4Notes.length, 0, `${engine}: break transition must keep beats 2-4 of final bar silent, found ${midBar4Notes.length}`);
    assert.ok(aBreak.events.some((e) => e.inst === 'drums' && e.p === 'C' && Math.abs(e.t - 8.0) < 0.05), `${engine}: break must land crash on next section downbeat`);

    // Section 0 transition = fill writes snare+tom cascade on final beat of bar 4
    const sFill = structuredClone(sHold);
    sFill.sections[0].transition = 'fill';
    const aFill = arrange(sFill, { engine });
    const fillPieces = new Set(aFill.events.filter((e) => e.inst === 'drums' && e.t >= 7.45 && e.t < 7.99).map((e) => e.p));
    assert.ok(fillPieces.has('T') && fillPieces.has('M') && fillPieces.has('F'), `${engine}: fill transition should include tom cascade, got ${[...fillPieces]}`);
  }
});

test('Stage 5: Custom polymetric riff grid overrides section in Vocab v2 with tonic transposition & dual-guitar lock', () => {
  const { B } = loadStack();
  const arrange = B.mods.arranger.arrange;

  // Non-metal (funk) song where Section 1 (Chorus) uses a custom 7/16 Djent riff in D minor (tonic D2 = 38)
  const song = makeTwoSectionSong(B, 'funk', 130);
  song.sections[1].riff = {
    name: 'Djent 7/16',
    len: 7,
    steps: [
      { f: 0, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 0, m: 1, power: false },
      { f: 1, m: 0, power: true }, { f: 0, m: 1, power: false }, { f: 6, m: 0, power: true },
      { f: 0, m: 1, power: false },
    ],
  };

  const arr = arrange(song, { engine: 'v2' });
  const sec2Start = arr.marks.find((m) => m.si === 1).t;
  const sec1Gtr2 = arr.events.filter((e) => e.inst === 'gtr2' && e.t < sec2Start - 0.05);
  const sec2Gtr2 = arr.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t >= sec2Start - 0.05);

  assert.equal(sec1Gtr2.length, 0, 'Section 1 without riff grid should remain regular funk (no gtr2)');
  assert.ok(sec2Gtr2.length >= 20, `Section 2 with 7/16 riff should emit dual-tracked gtr2 plucks, got ${sec2Gtr2.length}`);
  const pitches = new Set(sec2Gtr2.map((e) => e.n));
  assert.ok(pitches.has(38), `D minor riff should anchor on D2 (38), got ${[...pitches].slice(0, 12)}`);
  assert.ok(pitches.has(44), `Custom step f=6 (tritone Ab2 = 44) should appear in arranged output`);
});

test('Stage 5: Beat-normalized sec.neural overlay replaces only selected parts & stretches cleanly across tempo changes', () => {
  const { B } = loadStack();
  const arrange = B.mods.arranger.arrange;

  const neuralNotes = [
    { track: 'keys', is_drum: false, midi: 74, start_beat: 0.0, dur_beats: 1.0, vel: 0.85 },
    { track: 'keys', is_drum: false, midi: 77, start_beat: 2.0, dur_beats: 1.5, vel: 0.80 },
    { track: 'bass', is_drum: false, midi: 38, start_beat: 0.0, dur_beats: 2.0, vel: 0.90 },
  ];

  for (const engine of ['classic', 'v2']) {
    const s100 = makeTwoSectionSong(B, 'jazz', 100);
    s100.sections[0].neural = { mode: 'accompany', seed: 7, guard: 0.9, parts: ['keys'], notes: neuralNotes };
    const s120 = structuredClone(s100);
    s120.tempo = 120;

    const a100 = arrange(s100, { engine });
    const a120 = arrange(s120, { engine });

    const sec2Start100 = a100.marks.find((m) => m.si === 1).t;
    const sec2Start120 = a120.marks.find((m) => m.si === 1).t;

    const k100 = a100.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t < sec2Start100 - 0.02);
    const k120 = a120.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t < sec2Start120 - 0.02);

    assert.deepEqual(Array.from(k100, (e) => e.n), [74, 77], `${engine}: sec 0 keys must match exact neural notes`);
    assert.ok(Math.abs(k100[1].t - 1.2) < 0.01, `${engine}: beat 2 at 100bpm must land at 1.20s, got ${k100[1].t}`);
    assert.ok(Math.abs(k120[1].t - 1.0) < 0.01, `${engine}: beat 2 at 120bpm must stretch to 1.00s, got ${k120[1].t}`);

    // Bass was NOT in parts:['keys'], so regular bass still plays in section 0!
    const b100 = a100.events.filter((e) => e.inst === 'bass' && e.k === 'on' && e.t < sec2Start100 - 0.02);
    assert.ok(b100.length >= 4, `${engine}: unselected bass part must keep regular engine backing`);
  }
});

test('Stage 5: IVCoComposer.buildSectionChart converts 4-chord/bar Jam sections with flats & slash chords into valid ASCII JSON', () => {
  const { B, CC } = loadStack();
  assert.ok(CC && typeof CC.buildSectionChart === 'function');

  const song = {
    id: 'bb-turn',
    title: 'Autumn Turn',
    key: { tonic: 'B♭', mode: 'major' },
    style: 'jazzstd',
    meter: '4/4',
    tempo: 136,
    band: B.defaultBand('jazz'),
    sections: [{
      id: 's1',
      name: 'Head',
      bars: 4,
      energy: 3,
      chords: [
        [{ root: 2, q: 'm7' }, { root: 7, q: '7' }, { root: 0, q: 'maj7' }, { root: 9, q: '7' }],
        [null], // held previous chord (G7)
        [{ root: 2, q: 'm7', bass: 5 }], // Cm7/Eb
        [{ root: 7, q: '7b9' }, { root: 0, q: 'maj9' }],
      ],
    }],
  };

  const chart = JSON.parse(JSON.stringify(CC.buildSectionChart(song, 0)));
  assert.equal(chart.key.tonic, 'Bb');
  assert.equal(chart.style, 'jazz');
  assert.equal(chart.tempo, 136);
  assert.deepEqual(chart.meter, [4, 4]);
  assert.equal(chart.bars.length, 4);
  assert.deepEqual(chart.bars[0], ['Cm7', 'F7', 'Bbmaj7', 'G7']);
  assert.deepEqual(chart.bars[1], ['G7']);
  assert.deepEqual(chart.bars[2], ['Cm7/Eb']);
  assert.deepEqual(chart.bars[3], ['F7b9', 'Bbmaj9']);

  const svg = CC.renderPianoRollSvg([
    { track: 'keys', is_drum: false, midi: 60, start_beat: 0, dur_beats: 1.5, vel: 0.8 },
    { track: 'drums', is_drum: true, midi: 36, start_beat: 0, dur_beats: 0.2, vel: 0.9 },
  ], 16, 4, ['keys']);
  assert.ok(svg.startsWith('<svg') && svg.includes('<rect'), 'Piano roll helper must return valid SVG');
});
