import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { parseReadingMarkdown } from '../corpus/markdown.mjs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

function bootBand() {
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
  vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'), w);
  return w.IntervalBand;
}

test('Opus #14: guitar open Em fingering uses fingers 1 and 2 ([0, 1, 2, 0, 0, 0])', () => {
  const w = {
    window: {},
    document: { head: { appendChild() {} }, createElement: () => ({ style: {}, setAttribute() {} }) },
  };
  w.window = w; w.globalThis = w;
  vm.runInNewContext(read('dev/src/page/blocks/05-iv-instruments.js') + '\n' + read('dev/src/fretboard/chords.js'), w);
  const voice = w.IntervalChords.fwVoice('Em');
  assert.ok(voice, 'Expected Em voice');
  assert.deepEqual(Array.from(voice.frets), [0, 2, 2, 0, 0, 0]);
  assert.deepEqual(Array.from(voice.fingers), [0, 1, 2, 0, 0, 0]);
});

test('Opus #16: markdown keeps wrapped 1. lines inside quotes and paragraphs', () => {
  const md = `---
id: TEST16
title: Wrapped Numbers
kind: lesson
topic: Rhythm
---

> Start with strings 3, 2 and
1. Choose a comfortable tempo before strumming.

A wrapped sentence ending on strings 3, 2 and
1. Choose a comfortable tempo stays one paragraph.

Actual numbered list:

1. First item
2. Second item
`;
  const { reading } = parseReadingMarkdown(md);
  const quotes = reading.blocks.filter((b) => b.t === 'quote');
  const ols = reading.blocks.filter((b) => b.t === 'ol');
  const paras = reading.blocks.filter((b) => b.t === 'p');
  assert.equal(quotes.length, 1);
  assert.match(quotes[0].html, /strings 3, 2 and 1\. Choose/);
  assert.equal(ols.length, 1, 'Only blank-line-separated list must become <ol>');
  assert.equal(ols[0].items.length, 2);
  assert.ok(paras.some((p) => /strings 3, 2 and 1\. Choose/.test(p.html)));
});

test('Opus #13: band supports Old Faithful, 3-3-2 tresillo, and fingerpicked part while keeping 57 styles', () => {
  const B = bootBand();
  assert.equal(Object.keys(B.STYLES).length, 57, 'STYLES count must stay at 57');
  assert.ok(B.STRUM_PRESETS?.oldfaithful && B.STRUM_PRESETS?.tresillo);
  assert.equal(B.GTR_PARTS.finger, 'Fingerpicked (pattern)');

  const makeSong = (strum, part = 'strum', voice = 'acoustic') => ({
    id: 'test13', title: 'Test 13', key: { tonic: 'C', mode: 'major' }, style: 'pop', meter: '4/4', tempo: 120, seed: 7,
    band: {
      ...B.defaultBand('pop'),
      gtr: { on: true, voice, part, ...(strum ? { strum } : {}), vol: 0.8 },
      drums: { on: false, kit: 'drs', vol: 0.8 },
      bass: { on: false, voice: 'finger', vol: 0.8 },
      keys: { on: false, voice: 'piano', part: 'none', vol: 0.6 },
    },
    sections: [{ id: 'a', name: 'A', bars: 1, energy: 3, chords: [[{ root: 0, q: 'maj' }]] }],
  });

  // Old Faithful (D...D.U...U.D.U. -> step 16ths: 0, 4, 6, 10, 12, 14 => beats 0, 0.5, 0.75, 1.25, 1.5, 1.75s at 120bpm)
  const ofArr = B.mods.arranger.arrange(makeSong('oldfaithful'), { countIn: 0 });
  const ofPlucks = ofArr.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck' && e.t >= 0 && e.t < 2.0);
  const ofSteps = [...new Set(ofPlucks.map((e) => Math.round(e.t * 8)))].sort((a, b) => a - b);
  assert.deepEqual(ofSteps, [0, 4, 6, 10, 12, 14], 'Old Faithful must accent steps 0, 4, 6, 10, 12, 14');

  // Tresillo 3-3-2 (D.....D.....D... -> step 16ths: 0, 6, 12)
  const trArr = B.mods.arranger.arrange(makeSong('3-3-2'), { countIn: 0 });
  const trPlucks = trArr.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck' && e.t >= 0 && e.t < 2.0);
  const trSteps = [...new Set(trPlucks.map((e) => Math.round(e.t * 8)))].sort((a, b) => a - b);
  assert.deepEqual(trSteps, [0, 6, 12], '3-3-2 tresillo must strike steps 0, 6, 12');

  // Fingerpicked guitar & ukulele
  const fgGtr = B.mods.arranger.arrange(makeSong(null, 'finger', 'acoustic'), { countIn: 0 });
  assert.ok(fgGtr.events.some((e) => e.inst === 'gtr' && e.k === 'pluck'), 'Guitar finger part emits plucks');
  const fgUke = B.mods.arranger.arrange(makeSong(null, 'finger', 'uke'), { countIn: 0 });
  assert.ok(fgUke.events.some((e) => e.inst === 'gtr' && e.k === 'pluck'), 'Ukulele finger part emits plucks');

  // readtools GROOVE aliases
  const rtSrc = read('readtools.js');
  for (const id of ['IL-RH-ISLAND-01', 'IL-RH-OLD-FAITHFUL-01', 'IL-RH-TRESILLO-01', 'IL-RH-FINGERPICK-01']) {
    assert.ok(rtSrc.includes(id), 'Missing GROOVE alias ' + id);
  }
});

test('Opus #8, #9, #11: variant matching, control-label collision guard, and changes card fidelity', () => {
  const libMod = read('dev/src/page/module/07-library-stand-practice.js');
  const fbPlace = read('dev/src/page/module/06-fretboard-place.js');
  assert.ok(libMod.includes('for (let i of rs(s, this.api))'), '#9: linkVariants must filter ukulele variants with rs(s, this.api)');
  assert.ok(libMod.includes('readingControls') && libMod.includes('sectionControls'), '#11: must guard against play/lab control labels');
  assert.ok(fbPlace.includes('.replace(/-(high|low|d|baritone)$/, "")'), '#9: ivFigureVariantIndex fallback for tuning suffixes');

  const rtSrc = read('readtools.js');
  assert.ok(rtSrc.includes('function changes(b, reading)') && rtSrc.includes('What stays:'), '#8: changes() must compute anchor/slide summary');
  assert.ok(rtSrc.includes('b.title') && rtSrc.includes('b.lead'), '#8: changes() must preserve title and lead');
  assert.ok(!rtSrc.includes('play.js'), 'ADR-095: readtools must not reference retired play.js');
  assert.ok(!rtSrc.includes('!important') && !rtSrc.includes(':not(#'), 'Cascade hygiene in readtools.js');
});
