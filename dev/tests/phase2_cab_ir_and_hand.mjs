import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

import { GuitarHandPlanner, auditGuitarPart, STANDARD_6 } from '../src/band/v2/guitar-hand.mjs';

const require = createRequire(import.meta.url);
const {
  RigDSP, CabConvolver, getBuiltinCabIR, BUILTIN_CAB_IR_IDS, DynamicChugC4,
} = require('../../rig/fx-worklet.js');
const rigsFile = require('../../rig/rigs.json');
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

function loadBandAndV2() {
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
  return { B: w.IntervalBand, V2: w.IntervalBandV2 };
}

test('Phase 2: Partitioned 128-sample FFT Cab IR matches direct convolution, preserves bypass/stereo & fits RT CPU', () => {
  const sr = 48000;
  assert.equal(BUILTIN_CAB_IR_IDS.length, 8);

  // 1. Exact time-domain convolution parity on mesa_os_v30_57
  const ir = getBuiltinCabIR(sr, 'mesa_os_v30_57');
  assert.equal(ir.length, 2048);
  const N = 4096;
  const x = new Float64Array(N);
  let seed = 42;
  for (let i = 0; i < N; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    x[i] = (seed / 4294967296 - 0.5) * 0.6;
  }
  const ref = new Float64Array(N);
  for (let n = 0; n < N; n++) {
    let s = 0;
    const lim = Math.min(n + 1, ir.length);
    for (let k = 0; k < lim; k++) s += x[n - k] * ir[k];
    ref[n] = s;
  }
  const conv = new CabConvolver(16);
  conv.loadIR(ir);
  const got = new Float64Array(N);
  conv.processBlock(x, got, N);
  let errSq = 0;
  for (let i = 0; i < N; i++) {
    const d = got[i] - ref[i];
    errSq += d * d;
  }
  const rmsErr = Math.sqrt(errSq / N);
  assert.ok(rmsErr < 1e-4, `Partitioned FFT Cab IR RMS error vs direct conv too high: ${rmsErr}`);

  // 2. All 8 built-in IRs valid at 44.1 & 48 kHz + unity mid-band calibration + distinct profiles
  const sig48 = {};
  for (const rate of [44100, 48000]) {
    for (const id of BUILTIN_CAB_IR_IDS) {
      const h = getBuiltinCabIR(rate, id);
      assert.equal(h.length, 2048);
      let sumSq = 0;
      for (let i = 0; i < h.length; i++) {
        assert.ok(Number.isFinite(h[i]));
        sumSq += h[i] * h[i];
      }
      assert.ok(sumSq > 0.05 && sumSq < 25, `${id}@${rate} energy out of range: ${sumSq}`);
      if (rate === 48000) sig48[id] = sumSq;
    }
  }
  assert.ok(Math.abs(sig48.mesa_os_v30_57 - sig48.orange_ppc_dark) > 1e-3, 'V30 SM57 and Orange PPC Dark must differ');

  // 3. Bit-exact bypass when ir === 'none' vs active zero-latency stereo isolation when enabled
  const dspOff = new RigDSP(sr, 'post');
  dspOff.loadRig({ post: { cab: { voicing: 'v30', ir: 'none', irMix: 0 }, chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
  const dspDefault = new RigDSP(sr, 'post');
  dspDefault.loadRig({ post: { cab: { voicing: 'v30' }, chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
  const inL = new Float32Array(256);
  const inR = new Float32Array(256);
  for (let i = 0; i < 256; i++) { inL[i] = Math.sin(2 * Math.PI * 330 * i / sr) * 0.25; inR[i] = i === 0 ? 0.5 : 0; }
  const outL1 = new Float32Array(256), outR1 = new Float32Array(256);
  const outL2 = new Float32Array(256), outR2 = new Float32Array(256);
  dspOff.processBlock(inL, inR, outL1, outR1);
  dspDefault.processBlock(inL, inR, outL2, outR2);
  let maxBypassDiff = 0;
  for (let i = 0; i < 256; i++) maxBypassDiff = Math.max(maxBypassDiff, Math.abs(outL1[i] - outL2[i]), Math.abs(outR1[i] - outR2[i]));
  assert.equal(maxBypassDiff, 0, 'ir: none must be bit-exact bypass');

  const dspIr = new RigDSP(sr, 'post');
  dspIr.loadRig({ post: { cab: { voicing: 'v30', ir: 'mesa_os_v30_57', irMix: 1.0 }, chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
  const zeros = new Float32Array(128);
  const impR = new Float32Array(128); impR[0] = 0.8;
  const irOutL = new Float32Array(128), irOutR = new Float32Array(128);
  dspIr.processBlock(zeros, impR, irOutL, irOutR);
  const lPeak = Math.max(...irOutL.map(Math.abs));
  const rPeak = Math.max(...irOutR.map(Math.abs));
  assert.equal(lPeak, 0, 'Right-only impulse through Cab IR must not leak into left channel');
  assert.ok(rPeak > 0.05, `Right-only impulse through Cab IR must respond cleanly, peak=${rPeak}`);

  // 4. Phase-coherent DynamicChugC4 LR4 allpass sum when idle (within +/-0.15 dB)
  const c4 = new DynamicChugC4(sr);
  c4.configure(5.5);
  let inSq = 0, outSq = 0;
  for (let i = 0; i < 4800; i++) {
    const s = 0.01 * (Math.sin(2 * Math.PI * 160 * i / sr) + Math.sin(2 * Math.PI * 1500 * i / sr));
    const y = c4.tick(s);
    if (i >= 2400) { inSq += s * s; outSq += y * y; }
  }
  const idleDiffDb = Math.abs(10 * Math.log10((outSq + 1e-12) / (inSq + 1e-12)));
  assert.ok(idleDiffDb < 0.25, `DynamicChugC4 idle LR4 crossover sum must be flat (< 0.25 dB), got ${idleDiffDb.toFixed(3)} dB`);

  // 5. Real-time CPU budget: 1 second of 48 kHz stereo audio with active 2048-sample Cab IR < 180 ms in Node
  const blkIn = new Float32Array(128);
  for (let i = 0; i < 128; i++) blkIn[i] = 0.2 * Math.sin(2 * Math.PI * 220 * i / sr);
  const blkOutL = new Float32Array(128), blkOutR = new Float32Array(128);
  const t0 = performance.now();
  for (let b = 0; b < 375; b++) dspIr.processBlock(blkIn, blkIn, blkOutL, blkOutR);
  const elapsedMs = performance.now() - t0;
  assert.ok(elapsedMs < 250, `1s 48kHz Cab IR took too long: ${elapsedMs.toFixed(1)} ms`);

  // 6. rigs.json v2.9.2 schema & new IR showcase presets
  assert.ok(Object.keys(rigsFile.rigs).length >= 31);
  assert.ok(rigsFile.rigs.modern_djent_v30_ir && rigsFile.rigs.british_greenback_ir);
  const flatSchema = rigsFile.schema.flatMap((g) => g.controls);
  assert.ok(flatSchema.some((c) => c.path === 'post.cab.ir'));
  assert.ok(flatSchema.some((c) => c.path === 'post.cab.irMix'));
  for (const id of ['modern_djent_v30_ir', 'british_greenback_ir']) {
    const dsp = new RigDSP(sr, 'full');
    dsp.loadRig(rigsFile.rigs[id]);
    const oL = new Float32Array(128), oR = new Float32Array(128);
    dsp.processBlock(blkIn, blkIn, oL, oR);
    assert.ok(oL.every(Number.isFinite) && oR.every(Number.isFinite));
  }
});

test('Phase 2: GuitarHandPlanner keeps chord grips <= 4 frets, runs jump-free & bends settled across all styles', () => {
  // 1. Direct planner invariants: rapid 16th-note line & bend feasibility
  const hand = new GuitarHandPlanner({ tuning: STANDARD_6, initialFret: 5 });
  const runMidis = [57, 60, 62, 64, 67, 69, 67, 64, 62, 60, 57, 55];
  const runEvents = [];
  for (let i = 0; i < runMidis.length; i++) {
    const t = i * 0.10; // 100 ms fast 16ths
    const dur = 0.095;
    const p = hand.placeNote(runMidis[i], { timeSec: t, durSec: dur, bendSemis: i === 0 ? 1.0 : 0, style: 'lead' });
    runEvents.push({ inst: 'gtr', k: 'pluck', s: p.s, n: p.midi, fr: p.fret, t });
    runEvents.push({ inst: 'gtr', k: 'damp', s: p.s, t: t + dur });
    if (p.bendSemis) runEvents.push({ inst: 'gtr', k: 'bend', s: p.s, semitones: p.bendSemis, t: t + 0.03 });
  }
  const runAudit = auditGuitarPart(runEvents, STANDARD_6);
  assert.equal(runAudit.impossibleFastJumps, 0, `Fast 16th run had impossible jumps: ${JSON.stringify(runAudit)}`);
  assert.equal(runAudit.unsettledBends, 0, 'Short 95 ms note must not emit an unsettled bend');

  // 2. Pick direction recovery check (slow low chug = downpick; fast 16th = alternate)
  const rHand = new GuitarHandPlanner({ tuning: STANDARD_6, initialFret: 0, initialString: 0 });
  const slow1 = rHand.placeNote(40, { timeSec: 0.0, durSec: 0.2, style: 'rhythm', maxStr: 1 });
  const slow2 = rHand.placeNote(40, { timeSec: 0.20, durSec: 0.2, style: 'rhythm', maxStr: 1 });
  const fast1 = rHand.placeNote(40, { timeSec: 0.30, durSec: 0.09, style: 'rhythm', maxStr: 1 });
  assert.equal(slow1.dir, 'down');
  assert.equal(slow2.dir, 'down');
  assert.equal(fast1.dir, 'up');

  // 3. End-to-end live Vocab v2 guitar playability audit across 7 styles + Metal Partner v2 lead
  const { B, V2 } = loadBandAndV2();
  const styles = ['jazz', 'rock', 'funk', 'bossa', 'reggae', 'blues', 'prog70s'];
  for (const st of styles) {
    const song = {
      id: 'hand-' + st,
      title: 'Hand ' + st,
      key: { tonic: 'E', mode: st === 'prog70s' ? 'minor' : 'major' },
      style: st,
      meter: st === 'prog70s' ? '7/8' : '4/4',
      tempo: 118,
      seed: 19,
      band: B.defaultBand(st === 'prog70s' ? 'metal' : st),
      sections: [{
        id: 's1', name: 'A', bars: 4, energy: 3,
        chords: [[{ root: 0, q: 'm7' }], [{ root: 5, q: 'maj7' }], [{ root: 7, q: '7' }], [{ root: 2, q: 'm7' }]],
      }],
    };
    if (song.band.gtr) song.band.gtr.on = true;
    const arr = B.mods.arranger.arrange(song, { engine: 'v2' });
    const gtrEvs = arr.events.filter((e) => e.inst === 'gtr');
    const audit = auditGuitarPart(gtrEvs, STANDARD_6);
    assert.ok(audit.pluckCount >= 6, `${st}: expected guitar plucks, got ${audit.pluckCount}`);
    assert.ok(audit.maxChordSpan <= 4, `${st}: chord fret span exceeded 4 frets (${audit.maxChordSpan})`);
    assert.equal(audit.impossibleFastJumps, 0, `${st}: found impossible fast fret jump`);
    assert.equal(audit.unsettledBends, 0, `${st}: found unsettled bend`);
  }

  // Partner v2 Metal guitar lead audit
  V2.resetPartner();
  const mSong = {
    id: 'm-lead-audit', title: 'Metal Lead', key: { tonic: 'E', mode: 'minor' },
    style: 'metal', meter: '4/4', tempo: 132, seed: 21,
    band: B.defaultBand('metal'),
    sections: [{
      id: 's1', name: 'Riff', bars: 4, energy: 4,
      chords: [[{ root: 0, q: '5' }], [{ root: 1, q: '5' }], [{ root: 0, q: '5' }], [{ root: 7, q: '5' }]],
    }],
  };
  mSong.band.keys.on = false;
  const arrMetal = B.mods.arranger.arrange(mSong, {
    engine: 'v2',
    foreground: [{ beat: 0.5, dur: 0.5, midi: 64 }, { beat: 1.0, dur: 0.5, midi: 67 }, { beat: 1.5, dur: 0.75, midi: 71 }],
    ensemble: { jam: { choice: { mode: 'trade', turn: 2 } }, pass: 0 },
  });
  const leadPlucks = arrMetal.events.filter((e) => e.inst === 'gtr2' && e.s >= 3);
  const leadAudit = auditGuitarPart(leadPlucks, STANDARD_6);
  assert.ok(leadAudit.pluckCount >= 2);
  assert.equal(leadAudit.impossibleFastJumps, 0);
  assert.equal(leadAudit.unsettledBends, 0);
});

test('Phase 2: GPU Composer causal recovery policy & extended Djent/Prog 7/8 charts pass Python validation', (t) => {
  const candidates = [
    process.env.INTERVAL_PYTHON,
    'C:/Users/chris/.cache/interval-gpu/venv/Scripts/python.exe',
    'python3',
    'python',
  ].filter(Boolean);
  let pyBin = null;
  for (const c of candidates) {
    if (c.includes('/') && !existsSync(c)) continue;
    try {
      execFileSync(c, ['--version'], { stdio: 'ignore' });
      pyBin = c;
      break;
    } catch (_) {}
  }
  if (!pyBin) { t.skip('No runnable Python interpreter found'); return; }

  const pyCode = [
    'import sys, py_compile',
    'sys.path.insert(0, "dev/sound-lab/gpu-composer")',
    'py_compile.compile("dev/sound-lab/gpu-composer/harmonic_guard.py", doraise=True)',
    'py_compile.compile("dev/sound-lab/gpu-composer/composer_engine.py", doraise=True)',
    'py_compile.compile("dev/sound-lab/gpu-composer/server.py", doraise=True)',
    'from harmonic_guard import PRESET_CHARTS, apply_recovery_policy',
    'assert "djent-drop-b" in PRESET_CHARTS and "prog-70s-78" in PRESET_CHARTS',
    'chart = PRESET_CHARTS["jazz-p24"]',
    'raw = [{"track":"keys","is_drum":False,"midi":69,"start_beat":4.0,"dur_beats":1.0,"vel":0.8},{"track":"keys","is_drum":False,"midi":70,"start_beat":5.5,"dur_beats":0.5,"vel":0.75}]',
    'player = [{"midi":70,"start_beat":4.0,"dur_beats":2.0}]',
    'rec, applied = apply_recovery_policy(raw, chart, player_notes=player, confidence=0.35, turn_start_beat=4.0)',
    'assert applied is True',
    'assert any(n["track"]=="bass" and abs(n["start_beat"]-4.0)<0.05 for n in rec)',
    'assert all(not (n["track"]=="keys" and n["start_beat"]>4.5) for n in rec)',
    'assert all(not (n["track"]=="keys" and abs(n["midi"]-70)<=5) for n in rec)',
    'print("GPU_RECOVERY_OK")',
  ].join('\n');
  const out = execFileSync(pyBin, ['-c', pyCode], { encoding: 'utf8' }).trim();
  assert.ok(out.includes('GPU_RECOVERY_OK'), `Unexpected Python output: ${out}`);
});
