import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

function loadIvTools() {
  const mod01 = read('dev/src/page/module/01-core-dom-theory.js');
  const mod07 = read('dev/src/page/module/07-library-stand-practice.js');
  const start = mod07.indexOf('const ivTools = (() => {');
  const end = mod07.indexOf('window.IVTools = ivTools;');
  assert.ok(start >= 0 && end > start, 'ivTools block found');
  const ivToolsSrc = mod07.slice(start, end);

  const w = {
    URLSearchParams,
    location: { hash: '#/stand', href: 'http://localhost/#/stand' },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    navigator: {},
    IntervalIcons: { app: () => () => '' },
    IntervalMarks: { path: () => '' },
    IntervalInstruments: {
      forModule: {
        tunings: () => [{ id: 'standard', name: 'Standard', notes: ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'], frets: 22 }],
        instruments: () => [{ id: 'guitar', name: 'Guitar', defaultTuning: 'standard', tunings: ['standard'], strings: 6 }],
      },
    },
    IntervalStore: { get: () => null, set: () => {}, remove: () => {} },
    document: { createElement: () => ({ style: {}, setAttribute() {}, append() {} }), head: { append() {} } },
    addEventListener: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
  };
  w.window = w;
  vm.runInNewContext(mod01 + '\n' + read('dev/src/page/module/04b-studies.js') + '\n' + ivToolsSrc + '\nwindow.IVTools = ivTools;', w);
  return w.IVTools;
}

function loadPulse() {
  const el = (tag, attrs = {}, ...kids) => ({ tag, attrs, kids });
  const w = {
    IVHost: { el, button: () => ({}), segmented: () => ({}), setChildren: () => {} },
    IntervalGroove: {
      meterOf: () => ({ beats: 4, sub: 2, groups: [2, 2] }),
      groupsOf: (m) => m.groups,
      counts: () => ['1', '2', '3', '4'],
      thinBar: () => ({ keep: [1, 3] }),
      trainer: () => ({ bar: () => 120, bpm: 120, state: () => ({ to: 160 }) }),
    },
    IntervalRhythm: {
      pulse: { bpm: 120, meter: '4/4', sub: 1, thin: { kind: 'none' }, voice: 'W', vol: 0.7 },
      tempo: () => ({ bpm: 120 }),
      setPulse: () => {},
      subscribe: () => () => {},
    },
    matchMedia: () => ({ matches: false }),
    document: { documentElement: { dataset: {} }, createElement: () => ({}), head: { append() {} }, querySelector: () => null },
  };
  w.window = w;
  vm.runInNewContext(read('pulse.js'), w);
  return w.IntervalPulse;
}

test('Compare Chords v2 preserves legacy triad URLs, key ordering, and adds arbitrary-root 7th voice leading', () => {
  const T = loadIvTools();
  const keys = Object.keys(T.qualities);
  assert.equal(keys[0], 'maj', 'maj must stay first for navigation wrap contract');
  assert.equal(keys.at(-1), 'aug', 'aug must stay last for navigation ArrowUp wrap test');

  const legacy = T.compare({ root: 'F', from: 'sus4', to: 'min' });
  assert.equal(legacy.href, '#/practice/compare?root=F&from=sus4&to=min', 'same-root URL omits toRoot');
  assert.equal(legacy.label, 'Fsus4 → Fm');

  // Cross-root ii-V7 voice leading: Dm7 (D F A C) -> G7 (G B D F)
  const iiV = T.compare({ root: 'D', from: 'm7', toRoot: 'G', to: '7' });
  assert.equal(iiV.label, 'Dm7 → G7');
  assert.equal(iiV.state.to, 'dom7');
  assert.equal(iiV.pairs.length, 4);
  assert.ok(iiV.href.includes('toRoot=G'));

  // C and F common tones/guide-tone motion: F->F stays 0, C->B moves -1 semitone!
  const cToB = iiV.pairs.find((p) => p.a.name === 'C');
  const fStay = iiV.pairs.find((p) => p.a.name === 'F');
  assert.equal(fStay.b.name, 'F');
  assert.equal(fStay.d, 0);
  assert.equal(cToB.b.name, 'B');
  assert.equal(cToB.d, -1);

  // Equal quality allowed across different roots (C major -> G major)
  const cToG = T.compare({ root: 'C', from: 'maj', toRoot: 'G', to: 'maj' });
  assert.equal(cToG.state.toRoot, 'G');
  assert.equal(cToG.state.to, 'maj');
  const gStay = cToG.pairs.find((p) => p.a.name === 'G');
  assert.equal(gStay.d, 0);
});

test('Pulse Pocket Meter computes signed early/laid-back millisecond offsets and rolling consistency', () => {
  const P = loadPulse();
  // 120 bpm -> 0.500s beat grid
  assert.equal(P.measurePocketOffset(0.0, 0.5), 0);
  assert.equal(P.measurePocketOffset(0.5, 0.5), 0);
  assert.equal(P.measurePocketOffset(0.514, 0.5), 14);   // 14 ms laid back
  assert.equal(P.measurePocketOffset(0.488, 0.5), -12);  // 12 ms early before next beat
  assert.equal(P.measurePocketOffset(1.482, 0.5), -18);  // 18 ms early across beat 3

  const summary = P.summarizePocket([10, 14, -6, 12]);
  assert.equal(summary.count, 4);
  assert.equal(summary.lastMs, 12);
  assert.equal(summary.meanMs, 8);
  assert.ok(summary.spreadMs > 0 && summary.spreadMs < 15);
});
