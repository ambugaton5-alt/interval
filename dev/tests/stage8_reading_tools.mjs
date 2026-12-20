import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { parseReadingMarkdown } from '../corpus/markdown.mjs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

test('Stage 8.1 (Opus #1): parseReadingMarkdown keeps instrument null unless explicitly specified', () => {
  const genericMd = `---
id: E99
title: Generic Reference
kind: reference
topic: Theory
---

Some text about intervals.
`;
  const r1 = parseReadingMarkdown(genericMd);
  assert.equal(r1.reading.instrument, null, 'Unbound reference article must not inherit instrument: guitar');

  const guitarMd = `---
id: N99
title: Guitar Specific
kind: lesson
topic: Technique
instrument: guitar
---

Text about picking.
`;
  const r2 = parseReadingMarkdown(guitarMd);
  assert.equal(r2.reading.instrument, 'guitar');
});

test('Stage 8.2 (Opus #5): parallel mode caption pluralizes differing notes & E02 links to the Mode ruler', () => {
  const sb = { window: {}, globalThis: {}, IL: {} };
  sb.window = sb; sb.globalThis = sb;
  vm.runInNewContext(
    read('dev/src/page/blocks/05-iv-instruments.js')
    + '\n' + read('dev/src/lenses/engine/theory.js')
    + '\n' + read('dev/src/lenses/engine/fingering.js')
    + '\n' + read('dev/src/lenses/engine/lenses.js'),
    sb,
  );
  const { T, F, Lenses } = sb.IL;
  const raw = sb.window.IntervalInstruments.current({ instrument: 'guitar', tuning: 'standard' });
  const tun = T.tuningFromApp({ ...raw, id: raw.tuning.id, name: raw.tuning.name, tuning: raw.midi, openSpellings: raw.tuning.notes.map((n) => T.parseNote(n).sp) });
  const key = T.makeKey(T.parseNote('C').sp, 'major');
  const at = F.atlas({ key, tun, frets: tun.frets });

  // 1 note differs: C major vs C Mixolydian (B vs Bb)
  const mixo = Lenses.apply({ key, tun, fg: at.compact[0], lens: { id: 'home', opts: { kind: 'parallel', target: 'mixolydian' } } });
  assert.match(mixo.caption, /That one note is the whole difference/);
  assert.equal(mixo.legend[0].text, 'The note that differs');

  // 3 notes differ: C major vs C minor (E, A, B vs Eb, Ab, Bb)
  const min = Lenses.apply({ key, tun, fg: at.compact[0], lens: { id: 'home', opts: { kind: 'parallel', target: 'minor' } } });
  assert.match(min.caption, /Those 3 notes are the whole difference/);
  assert.equal(min.legend[0].text, 'The notes that differ');

  // lib2.js E02 strip label
  const libSrc = read('dev/src/library/lib2.js');
  assert.ok(libSrc.includes('E02: [["Mode ruler", "#/fretboard/modes"]]'), 'E02 handoff should read Mode ruler');
});

test('Stage 8.3 (Opus #6 & #7): embedded Circle drawer & mobile Neck lab smart fret framing', () => {
  const circleSrc = read('dev/src/fretboard/circle.js');
  assert.ok(circleSrc.includes('isEmbed && !hasJamChart ? `<details class="iv-cf-embed-drawer">'));
  const labSrc = read('lab.js');
  assert.ok(labSrc.includes('function neckFitRange(m)'), 'lab.js should define neckFitRange');
  assert.ok(labSrc.includes('board.fitRange(neckFitRange(m))'));
});

test('Stage 8.4 (Opus #12 & #15): readtools gap= & grips= across variants, plus Vocab v2 gap silencing', () => {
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
  w.window = w; w.globalThis = w;
  vm.runInNewContext(read('music-brain.js'), w);
  vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'), w);
  vm.runInNewContext(read('band-v2.js'), w);

  const B = w.IntervalBand;
  const song = {
    id: 'gap-test', title: 'Gap Test', key: { tonic: 'C', mode: 'major' }, style: 'rock', meter: '4/4', tempo: 120, seed: 5,
    band: B.defaultBand('rock'),
    sections: [{ id: 'a', name: 'A', bars: 4, energy: 3, chords: [[{ root: 0, q: 'maj' }], [{ root: 5, q: 'maj' }], [{ root: 7, q: '7' }], [{ root: 0, q: 'maj' }]] }],
  };
  const arr = B.mods.arranger.arrange(song, { countIn: 0, engine: 'v2', gap: { play: 2, rest: 2 } });
  const barSec = 2.0; // 4/4 at 120 BPM
  const restAttacks = arr.events.filter((e) => e.inst !== 'click' && e.k !== 'off' && e.k !== 'damp' && e.t >= 2 * barSec + 0.02);
  assert.equal(restAttacks.length, 0, 'Vocab v2 with gap:{play:2,rest:2} must silence attacks in bars 3-4');

  const rtSrc = read('readtools.js');
  assert.ok(rtSrc.includes('resolveGrips()'), 'readtools.js must resolve grips across variants');
  assert.ok(rtSrc.includes('parseGap(b.gap)'), 'readtools.js must parse gap attribute into playLoop');
  const apiSrc = read('dev/src/page/band/06-public-api.js');
  assert.ok(apiSrc.includes('...(spec.gap ? { gap: spec.gap } : {})'));
});
