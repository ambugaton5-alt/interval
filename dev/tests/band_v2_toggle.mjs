import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

function loadBandAndV2() {
  const store = new Map();
  const w = {
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    JSON,
    Promise,
    Uint8Array,
    Int16Array,
    Float32Array,
    URL,
    Blob,
    TextEncoder,
    crypto: globalThis.crypto,
    structuredClone,
    performance: { now: () => 0 },
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: (fn) => { return 0; },
    clearTimeout: () => {},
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
  return { B: w.IntervalBand, V2: w.IntervalBandV2 };
}

function makeTestSong(B, { tonic = 'F', mode = 'major', style = 'jazz', meter = '4/4', tempo = 120, bars }) {
  return {
    id: 'test-' + style,
    title: 'Test ' + style,
    key: { tonic, mode },
    style,
    meter,
    tempo,
    seed: 17,
    room: 0.35,
    band: B.defaultBand(style),
    sections: [{
      id: 'sec-1',
      name: 'A',
      bars: bars.length,
      energy: 3,
      chords: bars,
    }],
  };
}

test('Default Band v2 & Reversible Classic Fallback: Vocab v2 + Partner v2 is default and Classic fallback is bit-exact', () => {
  const { B, V2 } = loadBandAndV2();
  assert.equal(B.getEngine(), 'v2', 'Default band engine must be v2');
  assert.ok(V2 && typeof V2.arrange === 'function', 'band-v2.js bundle exposes IntervalBandV2.arrange');

  const arrange = B.mods.arranger.arrange;

  // 1. Classic vs Vocab v2 on a Jazz chart with Bar-4 D7 (F#) vs Dm7 (F)
  const songD7 = makeTestSong(B, {
    tonic: 'F', mode: 'major', style: 'jazz', tempo: 120,
    bars: [
      [{ root: 0, q: 'maj7' }],          // Fmaj7
      [{ root: 2, q: 'm7' }],            // Gm7
      [{ root: 7, q: '7' }],             // C7
      [{ root: 9, q: '7' }],             // D7 (3rd = F# = pc 6!)
    ],
  });
  const songDm7 = makeTestSong(B, {
    tonic: 'F', mode: 'major', style: 'jazz', tempo: 120,
    bars: [
      [{ root: 0, q: 'maj7' }],
      [{ root: 2, q: 'm7' }],
      [{ root: 7, q: '7' }],
      [{ root: 9, q: 'm7' }],            // Dm7 (3rd = F = pc 5!)
    ],
  });

  const defaultV2 = arrange(songD7, { countIn: 1 });
  assert.equal(defaultV2.engine, 'v2', 'Default arrangement must run VocabEngine v2');

  const classic1 = arrange(songD7, { countIn: 1, engine: 'classic' });
  assert.equal(classic1.engine, undefined, 'Explicit classic arrangement must not carry v2 tag');

  const v2D7 = arrange(songD7, { countIn: 1, engine: 'v2' });
  const v2Dm7 = arrange(songDm7, { countIn: 1, engine: 'v2' });

  assert.equal(v2D7.engine, 'v2');
  assert.deepEqual(v2D7.marks, classic1.marks, 'Vocab v2 must preserve legacy marks 1:1 for playhead & chord rail');
  assert.equal(v2D7.countIn, classic1.countIn, 'Count-in offset must match');
  assert.ok(v2D7.events.some((e) => e.inst === 'click'), 'Count-in click events must be preserved');

  // Verify Bar-4 guide-tone truth (D7 hits F#=6, no F=5; Dm7 hits F=5, no F#=6)
  const bar4Start = v2D7.marks[3].t;
  const bar4End = v2D7.length;
  const d7KeysPcs = new Set(v2D7.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= bar4Start - 0.08 && e.t < bar4End).map((e) => ((e.n % 12) + 12) % 12));
  const dm7KeysPcs = new Set(v2Dm7.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= bar4Start - 0.08 && e.t < bar4End).map((e) => ((e.n % 12) + 12) % 12));
  assert.ok(d7KeysPcs.has(6) && !d7KeysPcs.has(5), `Bar-4 D7 keys should voice F# (6) without F (5), got ${[...d7KeysPcs]}`);
  assert.ok(dm7KeysPcs.has(5) && !dm7KeysPcs.has(6), `Bar-4 Dm7 keys should voice F (5) without F# (6), got ${[...dm7KeysPcs]}`);

  // 2. 4 chords/bar turnaround works cleanly with exact 4 marks in bar 1
  const song4c = makeTestSong(B, {
    tonic: 'C', mode: 'major', style: 'jazz', tempo: 112,
    bars: [
      [{ root: 0, q: 'maj7' }, { root: 9, q: '7' }, { root: 2, q: 'm7' }, { root: 7, q: '7' }],
      [{ root: 0, q: 'maj7' }],
    ],
  });
  const v2Four = arrange(song4c, { engine: 'v2' });
  assert.equal(v2Four.marks.filter((m) => m.bar === 0).length, 4);
  assert.ok(v2Four.events.filter((e) => e.inst === 'keys' && e.k === 'on').length >= 6);

  // 3. Instrument mutes & section mutes are strictly respected
  const mutedSong = structuredClone(songD7);
  mutedSong.band.keys.on = false;
  mutedSong.sections[0].mute = { bass: true };
  const v2Muted = arrange(mutedSong, { engine: 'v2' });
  assert.equal(v2Muted.events.filter((e) => e.inst === 'keys').length, 0, 'Disabled keys must emit 0 events');
  assert.equal(v2Muted.events.filter((e) => e.inst === 'bass').length, 0, 'Section-muted bass must emit 0 events');
  assert.ok(v2Muted.events.filter((e) => e.inst === 'drums').length > 0, 'Unmuted drums must still play');

  // 4. Metal style routes to polymetric engine and transposes to song tonic (D minor -> low D2 = 38)
  const metalSong = makeTestSong(B, {
    tonic: 'D', mode: 'minor', style: 'metal', tempo: 140,
    bars: [[{ root: 0, q: '5' }], [{ root: 1, q: '5' }], [{ root: 0, q: '5' }], [{ root: 3, q: '5' }]],
  });
  const v2Metal = arrange(metalSong, { engine: 'v2' });
  const metalGtrNotes = v2Metal.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck').map((e) => e.n);
  assert.ok(metalGtrNotes.includes(38), `D minor metal riff should anchor on D2 (38), got min=${Math.min(...metalGtrNotes)}`);
  assert.ok(v2Metal.events.some((e) => e.inst === 'gtr2'), 'Metal should emit dual-tracked gtr2');

  // 5. Partner v2 Trade mode generates replies and updates Factor Oracle state
  V2.resetPartner();
  V2.pushPlayerNote({ type: 'noteOn', midi: 69, t: 0.25, beat: 0.5, vel: 0.78 });
  V2.pushPlayerNote({ type: 'noteOff', midi: 69, t: 0.75, beat: 1.5 });
  V2.pushPlayerNote({ type: 'noteOn', midi: 72, t: 0.80, beat: 1.6, vel: 0.80 });
  V2.pushPlayerNote({ type: 'noteOff', midi: 72, t: 1.30, beat: 2.6 });
  const v2Trade = arrange(songD7, {
    engine: 'v2',
    ensemble: { jam: { choice: { mode: 'trade', turn: 2 } }, pass: 0 },
  });
  assert.ok(v2Trade.brain?.v2?.partner, 'Trade mode should produce Partner v2 report');
  assert.ok(v2Trade.brain.v2.partner.oracle.stateCount > 0, 'Partner v2 Factor Oracle should record states');

  // 6. Toggle preference persistence & reversibility
  B.setEngine('v2');
  assert.equal(B.getEngine(), 'v2');
  const viaPref = arrange(songD7, {});
  assert.equal(viaPref.engine, 'v2', 'Prefs engine=v2 activates Vocab v2 automatically');

  B.setEngine('classic');
  assert.equal(B.getEngine(), 'classic');
  const backClassic = arrange(songD7, { countIn: 1 });
  assert.equal(backClassic.hash, classic1.hash, 'Toggling back to Classic restores bit-exact legacy arrangement');
});
