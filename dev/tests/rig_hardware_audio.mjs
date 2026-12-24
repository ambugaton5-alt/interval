// Silent checks on the real worklet and amp source. No device or user storage.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';

const require = createRequire(import.meta.url);
const {RigDSP} = require('../../rig/fx-worklet.js');
const bank = require('../../rig/rigs.json');
const source = readFileSync(new URL('../src/page/blocks/14-fw-amp.js', import.meta.url), 'utf8');

async function ampWithSelection(rig, saved = new Map()) {
  const g = {
    URL, document: {baseURI: 'https://example.invalid/'}, addEventListener() {},
    IntervalBand: {prefs: {rig}},
    IntervalStore: {
      getJSON: (k, fallback) => saved.has(k) ? JSON.parse(saved.get(k)) : fallback,
      setJSON(k, v) { saved.set(k, JSON.stringify(v)); return true; },
    },
    fetch: async url => {
      assert.equal(url, 'https://example.invalid/rig/rigs.json');
      return {ok: true, json: async () => structuredClone(bank)};
    },
  };
  g.window = g;
  runInNewContext(source, g);
  await g.IntervalAmp.ensureRigs();
  return g.IntervalAmp;
}

const impulse = filter => Array.from({length: 64}, (_, i) => filter.tick(i ? 0 : 1));
const flat = [1, ...Array(63).fill(0)];

test('zero Presence is flat, omitted Presence retains the original +1 dB shelf', () => {
  for (const rate of [44100, 48000]) {
    const shelf = presenceDb => {
      const dsp = new RigDSP(rate, 'post');
      dsp.loadRig({post: {cab: {presenceDb}}});
      return impulse(dsp.postTone.pres);
    };
    assert.deepEqual(shelf(0), flat);
    assert.deepEqual(shelf(), shelf(1));
    assert.ok(shelf(-3)[0] < 1 && shelf(1)[0] > 1 && shelf(5)[0] > shelf(1)[0]);
  }
});

for (const [label, key, section, fallback] of [
  ['Drive mid boost', 'midDb', d => d.drive.mid, 3.5],
  ['Cab thump', 'thumpDb', d => d.postTone.thump, 1.5],
]) test(label + ' is flat at zero and keeps its default when omitted', () => {
  function response(db) {
    const dsp = new RigDSP();
    dsp.loadRig({pre: {drive: {on: true, midDb: db}}, post: {cab: {thumpDb: db}}});
    return impulse(section(dsp));
  }
  assert.deepEqual(response(0), flat);
  assert.deepEqual(response(), response(fallback));
  assert.ok(response(fallback)[0] > 1);
});

test('Delay feedback at zero gives exactly one echo', () => {
  const {rack} = new RigDSP(48000);
  assert.equal(rack.dlFb, 0.28);
  rack.configure({}, {on: true, subdiv: '8', feedback: 0, mix: 0.5, duck: 0}, {});
  const taps = [];
  for (let n = 0; n <= 48000; n++) {
    const x = n === 0 ? 1 : 0;
    rack.tickInPlace(x, x);
    if (rack.outL || rack.outR) taps.push([n, rack.outL, rack.outR]);
    if (taps.length > 2) break;
  }
  assert.deepEqual(taps, [[0, 1, 1], [12000, 0.5, 0]]);
});

test('every Delay subdivision sounds at its written time across the tempo range', () => {
  const beats = {'16': 0.25, '8': 0.5, '8d': 0.75, '4': 1, '2': 2};
  const times = bank.schema.flatMap(g => g.controls).find(c => c.path === 'post.delay.subdiv').options;
  for (const rate of [44100, 48000]) for (const bpm of [40, 120, 260]) for (const subdiv of times) {
    const {rack} = new RigDSP(rate);
    rack.configure({}, {on: true, subdiv, mix: 0.5, duck: 0}, {});
    rack.setBpm(bpm);
    const expected = Math.round(rate * 60 / bpm * beats[subdiv]);
    rack.tickInPlace(1, 1);
    let n = 0;
    do {
      rack.tickInPlace(0, 0);
      n++;
    } while (!rack.outL && n <= expected);
    assert.equal(n, expected, subdiv + ' at ' + bpm + ' bpm, ' + rate + ' Hz');
  }
});

test('the first edit before playback keeps the displayed Clean preset', async () => {
  const amp = await ampWithSelection();
  const original = bank.rigs.clean_studio_funk;
  assert.equal(amp.getRigState().name, original.name);
  const edited = amp.tweakRig('post.eq9.1', 3.2);
  assert.equal(edited._baseId, 'clean_studio_funk');
  assert.equal(edited.namIn, original.namIn);
  assert.equal(amp.getRigState().post.eq9[1], 3.2);
  assert.equal(amp.resetRig()?.name, original.name);
  assert.equal(amp.getRigState().post.eq9[1], original.post.eq9[1]);
});

test('a stored preset and edited user copy survive cold reads and same-rig preparation', async () => {
  const saved = new Map();
  const id = 'modern_high_gain';
  const amp = await ampWithSelection(id, saved);
  assert.equal(amp.getRigState().name, bank.rigs[id].name);
  assert.equal(amp.status().state, 'idle');
  assert.equal(saved.size, 0);
  assert.equal(amp.tweakRig('post.cab.presenceDb', 0)._baseId, id);
  const user = amp.saveUserRig('Dark edge');
  const next = await ampWithSelection(user.id, saved);
  assert.equal(next.getRigState().name, 'Dark edge');
  assert.equal(next.getRigState().post.cab.presenceDb, 0);
  next.tweakRig('namIn', 1.26);
  await next.prepare('heavy', user.id);
  assert.equal(next.getRigState().namIn, 1.26);
  next.resetRig();
  assert.equal(next.getRigState().namIn, bank.rigs[id].namIn);
  next.setRig('british_crunch');
  assert.equal(next.getRigState().name, bank.rigs.british_crunch.name);
});

test('selecting a bass preset while an electric voice is set reads the chosen controls', async () => {
  const amp = await ampWithSelection();
  amp.voice('crunch');
  assert.equal(amp.getRigState().name, bank.rigs.british_crunch.name);
  amp.setRig('vintage_tube_bass');
  assert.equal(amp.getRigState().name, bank.rigs.vintage_tube_bass.name);
  assert.equal(amp.tweakRig('makeupDb', 1)._baseId, 'vintage_tube_bass');
  assert.equal(amp.resetRig()?.name, bank.rigs.vintage_tube_bass.name);
  assert.equal(amp.getRigState().makeupDb, bank.rigs.vintage_tube_bass.makeupDb);
});
