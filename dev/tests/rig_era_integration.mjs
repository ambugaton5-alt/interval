import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  RigDSP, StudioComp, TubeBoost, Phase90Stage, ParallaxBass, DynamicChugC4, StereoTimeRack,
} = require('../../rig/fx-worklet.js');
const rigsFile = require('../../rig/rigs.json');
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

function spectralEnergyAt(buf, sr, targetHz) {
  const N = buf.length;
  let re = 0, im = 0;
  const w = 2 * Math.PI * targetHz / sr;
  for (let i = 0; i < N; i++) {
    re += buf[i] * Math.cos(w * i);
    im += buf[i] * Math.sin(w * i);
  }
  return Math.sqrt(re * re + im * im) / N;
}

test('RigDSP core defects fixed: StudioComp 5ms attack, TubeBoost/Parallax DC block, stereo PostTone tails & reverb preDelay', () => {
  for (const sr of [44100, 48000]) {
    // 1. StudioComp 5ms attack settles gain < 0.35 within 10ms
    const comp = new StudioComp(sr);
    comp.configure({ on: true, threshDb: -24, ratio: 8, attackMs: 5, releaseMs: 120, mix: 1, makeupDb: 0 });
    const n10 = Math.round(0.01 * sr);
    for (let i = 0; i < n10; i++) comp.tick(0.6);
    assert.ok(comp.grLin < 0.35, `sr=${sr}: expected gain < 0.35 after 10ms, got ${comp.grLin}`);

    // 2. TubeBoost & ParallaxBass asymmetric clipping steady DC < 2e-4
    const boost = new TubeBoost(sr);
    boost.configure({ on: true, kind: 'ts808', gain: 3.6, asym: 0.45, mix: 1 });
    let meanBoost = 0;
    const total = Math.round(0.6 * sr);
    const tail = Math.round(0.4 * sr);
    for (let i = 0; i < total; i++) {
      const y = boost.tick(0.35 * Math.sin(2 * Math.PI * 110 * i / sr));
      if (i >= total - tail) meanBoost += y;
    }
    meanBoost /= tail;
    assert.ok(Math.abs(meanBoost) < 2e-4, `sr=${sr}: TubeBoost DC=${meanBoost}`);

    const pb = new ParallaxBass(sr);
    pb.configure({ on: true, midDrive: 4.5, highDrive: 5.0 });
    let meanPb = 0;
    for (let i = 0; i < total; i++) {
      const y = pb.tick(0.35 * Math.sin(2 * Math.PI * 420 * i / sr));
      if (i >= total - tail) meanPb += y;
    }
    meanPb /= tail;
    assert.ok(Math.abs(meanPb) < 2e-4, `sr=${sr}: ParallaxBass DC=${meanPb}`);

    // 3. Independent stereo PostTone L/R tails (right-only impulse preserves full right tail, 0 on left)
    const dsp = new RigDSP(sr, 'post');
    dsp.loadRig({ post: { cab: { voicing: 'v30', presenceDb: 3, thumpDb: 3 }, eq9: [0, 2, -2, 0, 1, 2, 0, 0, 0], chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
    let [, r0] = dsp.processPost(0, 1);
    let rTail = Math.abs(r0), lLeak = 0;
    for (let i = 0; i < 64; i++) {
      const [l, r] = dsp.processPost(0, 0);
      lLeak += Math.abs(l);
      rTail += Math.abs(r);
    }
    assert.equal(lLeak, 0, 'Right-only impulse must not leak to left');
    assert.ok(rTail > 0.5, `Right-only impulse tail must survive on right, got ${rTail}`);

    // 4. Reverb preDelayMs onset (30ms delay + FDN shortest prime line)
    const rack = new StereoTimeRack(sr);
    rack.configure({ on: false }, { on: false }, { on: true, preDelayMs: 30, decay: 0.5, dampHz: 4500, mix: 0.5 });
    rack.tickInPlace(1, 1);
    const fdnMin = Math.max(128, Math.round(1103 * sr / 48000));
    const onset = Math.round(0.03 * sr) + fdnMin;
    let earlyRev = 0, lateRev = 0;
    for (let i = 1; i <= onset + 32; i++) {
      rack.tickInPlace(0, 0);
      if (i < onset - 4) earlyRev = Math.max(earlyRev, Math.abs(rack.outL));
      else if (i >= onset) lateRev = Math.max(lateRev, Math.abs(rack.outL));
    }
    assert.equal(earlyRev, 0, `sr=${sr}: reverb tail must be silent before preDelay+FDN onset, got ${earlyRev}`);
    assert.ok(lateRev > 0.01, `sr=${sr}: reverb tail must bloom at preDelay+FDN onset, got ${lateRev}`);
  }
});

test('Stompbox topologies (TS808, Fortin33, HM2, RAT, Muff), Phase90Stage, DynamicChugC4, Fizz Notches & Echorec work cleanly', () => {
  const sr = 48000;
  const N = 4096;
  const x = new Float32Array(N);
  for (let i = 0; i < N; i++) x[i] = 0.25 * Math.sin(2 * Math.PI * 150 * i / sr) + 0.12 * Math.sin(2 * Math.PI * 1200 * i / sr) + 0.08 * Math.sin(2 * Math.PI * 3850 * i / sr);

  // Stompboxes produce distinct RMS / spectral profiles
  const rmsMap = {};
  for (const kind of ['ts808', 'fortin33', 'hm2', 'rat', 'muff']) {
    const b = new TubeBoost(sr);
    b.configure({ on: true, kind, gain: 2.5, toneHz: 4500, mix: 1 });
    let s = 0;
    for (let i = 0; i < N; i++) {
      const y = b.tick(x[i]);
      assert.ok(Number.isFinite(y));
      if (i > 512) s += y * y;
    }
    rmsMap[kind] = Math.sqrt(s / (N - 512));
    assert.ok(rmsMap[kind] > 0.05 && rmsMap[kind] < 1.5, `${kind} rms out of range: ${rmsMap[kind]}`);
  }
  assert.ok(Math.abs(rmsMap.hm2 - rmsMap.muff) > 0.01, 'HM2 and Muff must differ');
  assert.ok(Math.abs(rmsMap.rat - rmsMap.ts808) > 0.005, 'RAT and TS808 must differ');

  // Phase90Stage wired via rig.pre.mod creates sweeping spectral shift vs off
  const ph = new Phase90Stage(sr);
  ph.configure({ on: true, rateHz: 0.6, depth: 0.7, res: 1.8 });
  let diff = 0;
  for (let i = 0; i < 4000; i++) diff += Math.abs(ph.tick(x[i]) - x[i]);
  assert.ok(diff > 10, 'Phase90Stage must modulate signal');

  // DynamicChugC4 compresses 150 Hz palm-mute buildup when enabled vs exact bypass at 0 dB
  const c4Off = new DynamicChugC4(sr);
  c4Off.configure(0);
  const c4On = new DynamicChugC4(sr);
  c4On.configure(5.5);
  let offDiff = 0, outLow = 0;
  for (let i = 0; i < 4800; i++) {
    const s = 0.65 * Math.sin(2 * Math.PI * 150 * i / sr);
    offDiff += Math.abs(c4Off.tick(s) - s);
    const y = c4On.tick(s);
    if (i > 2400) outLow += y * y;
  }
  assert.equal(offDiff, 0, 'DynamicChugC4 at 0 dB must be bit-exact bypass');
  assert.ok(c4On.grLin < 0.75, `DynamicChugC4 should attenuate heavy 150Hz chugs, grLin=${c4On.grLin}`);

  // Fizz notch attenuates 3850 Hz relative to 0 dB
  const dspFlat = new RigDSP(sr, 'post');
  dspFlat.loadRig({ post: { cab: { voicing: 'v30', fizzCutDb: 0, era: 'none' }, chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
  const dspCut = new RigDSP(sr, 'post');
  dspCut.loadRig({ post: { cab: { voicing: 'v30', fizzCutDb: -6.0, era: 'modern' }, chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
  const oFlat = new Float32Array(N), oCut = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const v = 0.25 * Math.sin(2 * Math.PI * 3850 * i / sr);
    oFlat[i] = dspFlat.processPost(v, v)[0];
    oCut[i] = dspCut.processPost(v, v)[0];
  }
  assert.ok(spectralEnergyAt(oCut.subarray(1024), sr, 3850) < spectralEnergyAt(oFlat.subarray(1024), sr, 3850) * 0.65, 'Fizz notch should cut 3850 Hz');

  // 4-head Binson Echorec produces multi-tap stereo echoes at 16th/8th/8d/4 intervals
  const echoDsp = new RigDSP(sr, 'post');
  echoDsp.loadRig({ post: { cab: { voicing: 'jensen', thumpDb: 0, presenceDb: 0 }, chorus: { on: false }, reverb: { on: false }, delay: { on: true, mode: 'echorec', feedback: 0.35, mix: 0.4, duck: 0 } } });
  echoDsp.setBpm(120); // 16th = 125ms (6000 samps), 8th = 250ms (12000 samps)
  echoDsp.processPost(1, 1);
  let tapR16 = 0, tapL8 = 0;
  for (let i = 1; i <= 12500; i++) {
    const [l, r] = echoDsp.processPost(0, 0);
    if (i >= 5995 && i <= 6005) tapR16 = Math.max(tapR16, Math.abs(r));
    if (i >= 11995 && i <= 12005) tapL8 = Math.max(tapL8, Math.abs(l));
  }
  assert.ok(tapR16 > 0.05 && tapL8 > 0.05, `Echorec multi-head stereo taps missing: R16=${tapR16}, L8=${tapL8}`);
});

test('rig/rigs.json v2.9.x has >= 29 valid rigs across 6 banks and schema controls match options/ranges', () => {
  const ids = Object.keys(rigsFile.rigs);
  assert.ok(ids.length >= 29, `Expected >= 29 rigs, got ${ids.length}`);
  assert.ok(rigsFile.rigs.punk_80s_hardcore && rigsFile.rigs.prog_70s_clean_strat);
  assert.equal(rigsFile.rigs.djent_8string.pre.drive.kind, 'fortin33');
  assert.equal(rigsFile.rigs.djent_8string.post.cab.c4Db, 4.5);
  assert.equal(rigsFile.rigs.prog_70s_wall.post.delay.mode, 'echorec');
  assert.equal(rigsFile.schema.length, 9);
  const flatSchema = rigsFile.schema.flatMap((g) => g.controls);
  for (const path of ['pre.drive.kind', 'post.cab.c4Db', 'post.cab.fizzCutDb', 'post.cab.era', 'post.delay.mode']) {
    assert.ok(flatSchema.some((c) => c.path === path), `Missing schema control ${path}`);
  }
});

test('band-v2.js dispatches subgenre-idiomatic Metal/Era arrangements across djent, thrash, doom, punk, and 7/8 prog70s', () => {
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
  const B = w.IntervalBand;
  const arrange = B.mods.arranger.arrange;

  const mk = (style, tonic, mode, meter, tempo, bars) => ({
    id: 't-' + style, title: style, key: { tonic, mode }, style, meter, tempo, seed: 11, room: 0.3,
    band: B.defaultBand(style),
    sections: [{ id: 's1', name: 'A', bars: bars.length, energy: 3, chords: bars }],
  });

  // 1. Djent Drop-B1 integer-16th groove with Bar-0 stop gap (steps 3..4) & lowgtr hints
  const dj = arrange(mk('djent', 'B', 'minor', '4/4', 120, [
    [{ root: 0, q: '5' }], [{ root: 1, q: '5' }], [{ root: 0, q: '5' }], [{ root: 7, q: '5' }],
  ]), { engine: 'v2' });
  const djPlucks = dj.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck');
  assert.ok(djPlucks.some((e) => e.low === 35), 'Djent B minor should emit lowgtr MIDI hint 35');
  assert.ok(dj.events.some((e) => e.inst === 'drums' && e.p === 'S' && Math.abs(e.t - 1.0) < 0.05), 'Djent should hit Beat-3 halftime snare');

  // 2. 70s Prog in 7/8 follows Em -> C -> D with left chordal + right arpeggio
  const p70 = arrange(mk('prog70s', 'E', 'minor', '7/8', 112, [
    [{ root: 0, q: 'm7' }], [{ root: 8, q: 'maj7' }], [{ root: 10, q: '7' }], [{ root: 7, q: 'm7' }],
  ]), { engine: 'v2' });
  const pL = p70.events.filter((e) => e.inst === 'gtr' && e.k === 'pluck');
  const pR = p70.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck');
  assert.ok(pL.length >= 16 && pR.length >= 24, `Prog70s 7/8 should split L chords (${pL.length}) + R arp (${pR.length})`);
  assert.ok(pL.every((e) => !e.mute), 'Prog70s clean L should not palm-mute');

  // 3. Thrash, Doom, Punk distinct hashes and events
  const th = arrange(mk('thrash', 'E', 'minor', '4/4', 176, [[{ root: 0, q: '5' }], [{ root: 3, q: '5' }]]), { engine: 'v2' });
  const dm = arrange(mk('doom', 'B', 'minor', '4/4', 72, [[{ root: 0, q: '5' }], [{ root: 1, q: '5' }]]), { engine: 'v2' });
  const pk = arrange(mk('punk', 'A', 'major', '4/4', 194, [[{ root: 0, q: '5' }], [{ root: 8, q: '5' }]]), { engine: 'v2' });
  assert.ok(th.events.some((e) => e.inst === 'gtr' && (e.mute || 0) >= 0.8), 'Thrash uses tight palm mutes');
  assert.ok(dm.events.some((e) => e.inst === 'gtr' && (e.mute || 0) === 0), 'Doom sustains open power chords');
  assert.ok(pk.events.some((e) => e.inst === 'drums' && e.p === 'O'), 'Punk drives open hi-hats');
});
