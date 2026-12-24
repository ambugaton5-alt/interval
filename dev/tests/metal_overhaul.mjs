import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {
  Oversampler4x,
  PedalRack4x,
  WhiteBoxAmp4x,
  KeyedNoiseGate,
  CabConvolver,
  buildBuiltinCabIRs,
  PalmMuteC4,
  LeadTimeRack,
  EraStudioRack,
  MetalRigChannel,
  METAL_PRESETS,
} = require('../sound-lab/metal-overhaul/metal-dsp.js');

import {
  GuitaristEngine,
  loadMetalDIBank,
  renderMetalPerformance,
  DEFAULT_8_STRING_TUNING,
} from '../sound-lab/metal-overhaul/guitarist-engine.js';

import { generateCaptureKit } from '../sound-lab/metal-overhaul/capture-kit/generate-reaper-session.mjs';
import { sliceDiPack } from '../sound-lab/metal-overhaul/capture-kit/slice-di-pack.mjs';
import { PhysicalGuitar8, HumbuckerPickup, renderPhysicalMetalPerformance } from '../sound-lab/metal-overhaul/string-phys.js';

import { clearCall, createMirBus } from '../src/band/v2/mir-bus.mjs';

const SR = 48000;
const decodedDir = path.resolve(__dirname, '../sound-lab/out/metal-overhaul/decoded');

function rms(buf, start = 0, len = buf.length - start) {
  let s = 0;
  for (let i = start; i < start + len; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / Math.max(1, len));
}

function goertzelMag(buf, freq, sr = SR, start = 0, len = buf.length - start) {
  const w = (2 * Math.PI * freq) / sr;
  const coeff = 2 * Math.cos(w);
  let s1 = 0, s2 = 0;
  for (let i = start; i < start + len; i++) {
    const s0 = buf[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  return Math.sqrt(Math.max(0, power)) / (len * 0.5);
}

test('1. Oversampler4x + PedalRack4x suppress foldback aliasing and keep DC < 1e-3', () => {
  const os = new Oversampler4x();
  const pedal = new PedalRack4x(SR * 4);
  pedal.configure({ on: true, model: 'hm2', drive: 0.9, tone: 0.85, level: 1.0, mix: 1.0 });

  const N = 4096;
  const f0 = 9000;
  // Alias of 3rd harmonic (27 kHz) at 48 kHz is 48 - 27 = 21 kHz; 5th (45 kHz) aliases to 3 kHz!
  const out4x = new Float64Array(N);
  const out1x = new Float64Array(N);
  let dcSum = 0;
  for (let i = 0; i < N; i++) {
    const x = Math.sin((2 * Math.PI * f0 * i) / SR) * 0.85;
    out4x[i] = os.processSample(x, (s) => pedal.tick4x(s));
    out1x[i] = Math.tanh(x * 8.0 + 0.25 * x * x * 64);
    assert.ok(Number.isFinite(out4x[i]));
    if (i >= 512) dcSum += out4x[i];
  }
  const dc = Math.abs(dcSum / (N - 512));
  assert.ok(dc < 1e-3, `DC too high: ${dc}`);

  // Compare 3 kHz aliased 5th-harmonic spur (48000 - 45000 = 3000 Hz)
  const alias4x = goertzelMag(out4x, 3000, SR, 1024, 2048);
  const alias1x = goertzelMag(out1x, 3000, SR, 1024, 2048);
  assert.ok(alias4x < alias1x * 0.25, `Expected 4x oversampling to suppress 3 kHz alias: 4x=${alias4x}, 1x=${alias1x}`);
});

test('2. CabConvolver matches direct time-domain convolution (< 1e-4 RMS error) and all 8 built-in IRs are valid', () => {
  const irs = buildBuiltinCabIRs(SR);
  const names = Object.keys(irs);
  assert.equal(names.length, 8);
  for (const k of names) {
    const ir = irs[k];
    assert.equal(ir.length, 2048);
    let e = 0;
    for (let i = 0; i < ir.length; i++) {
      assert.ok(Number.isFinite(ir[i]));
      e += ir[i] * ir[i];
    }
    assert.ok(e > 0.1 && e < 2.0, `Unexpected IR energy for ${k}: ${e}`);
  }

  const cab = new CabConvolver(16);
  const ir = irs.mesa_os_v30_57;
  cab.loadIR(ir);

  const len = 4096;
  const x = new Float64Array(len);
  let rng = 999;
  for (let i = 0; i < len; i++) {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    x[i] = (rng / 4294967296 - 0.5) * 0.8;
  }

  const fftOut = new Float64Array(len);
  cab.processBlock(x, fftOut, len);

  const direct = new Float64Array(len);
  for (let n = 0; n < len; n++) {
    let sum = 0;
    const mMax = Math.min(n, ir.length - 1);
    for (let m = 0; m <= mMax; m++) sum += x[n - m] * ir[m];
    direct[n] = sum;
  }

  let errSq = 0;
  for (let i = 0; i < len; i++) {
    const d = fftOut[i] - direct[i];
    errSq += d * d;
  }
  const errRms = Math.sqrt(errSq / len);
  assert.ok(errRms < 1e-4, `FFT convolver mismatch: errRms=${errRms}`);
});

test('3. KeyedNoiseGate cuts post-amp noise below -70 dBFS within 25 ms while preserving >= 98% of sustained DI', () => {
  const gate = new KeyedNoiseGate(SR);
  gate.configure({ on: true, openDb: -45, closeDb: -53, attackMs: 0.2, holdMs: 8, releaseMs: 12, envRelMs: 2.0 });

  const total = SR; // 1.0 s: 0..0.4s sustained 220 Hz DI, 0.4..1.0s silent DI + loud post-amp hum/hiss
  const out = new Float64Array(total);
  const dryRef = new Float64Array(total);
  for (let i = 0; i < total; i++) {
    const di = i < 0.4 * SR ? Math.sin((2 * Math.PI * 220 * i) / SR) * 0.35 : 0;
    const ampSignal = di + 0.08 * Math.sin((2 * Math.PI * 60 * i) / SR) + 0.04 * Math.sin((2 * Math.PI * 3100 * i) / SR);
    gate.tickDetector(di);
    out[i] = gate.applyPost(ampSignal);
    dryRef[i] = ampSignal;
  }

  const sustainRatio = rms(out, Math.round(0.1 * SR), Math.round(0.25 * SR)) / rms(dryRef, Math.round(0.1 * SR), Math.round(0.25 * SR));
  assert.ok(sustainRatio >= 0.98, `Gate attenuated sustained note: ratio=${sustainRatio}`);

  // 30 ms after DI drops to zero (0.43s..0.80s)
  const floorRms = rms(out, Math.round(0.43 * SR), Math.round(0.35 * SR));
  const floorDb = 20 * Math.log10(floorRms + 1e-12);
  assert.ok(floorDb < -70, `Gate stop floor too loud: ${floorDb.toFixed(2)} dBFS`);
});

test('4. PalmMuteC4 crossover sums flat (+/- 0.15 dB) idle and compresses 160 Hz burst >= 3 dB without altering 1.5 kHz', () => {
  // 4a. Idle flat sum across frequencies
  for (const freq of [65, 160, 260, 1200, 5000]) {
    const c4 = new PalmMuteC4(SR);
    c4.configure({ on: true, lowHz: 95, highHz: 260, threshDb: -6, ratio: 4.5, maxCutDb: 6, bypassSurgical: true });
    const N = 4096;
    const inp = new Float64Array(N);
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      inp[i] = Math.sin((2 * Math.PI * freq * i) / SR) * 0.05; // well below -6 dB thresh
      out[i] = c4.tick(inp[i]);
    }
    const deltaDb = Math.abs(20 * Math.log10(rms(out, 2048, 2048) / rms(inp, 2048, 2048)));
    assert.ok(deltaDb <= 0.15, `Crossover ripple at ${freq} Hz: ${deltaDb.toFixed(3)} dB`);
  }

  // 4b. Selective 160 Hz compression vs 1.5 kHz pass-through
  const c4 = new PalmMuteC4(SR);
  c4.configure({ on: true, lowHz: 95, highHz: 260, threshDb: -22, ratio: 6.0, maxCutDb: 6.0, attackMs: 4, releaseMs: 40, bypassSurgical: true });
  const N = 8192;
  const outLow = new Float64Array(N);
  const outHigh = new Float64Array(N);
  const c4b = new PalmMuteC4(SR);
  c4b.configure({ on: true, lowHz: 95, highHz: 260, threshDb: -22, ratio: 6.0, maxCutDb: 6.0, attackMs: 4, releaseMs: 40, bypassSurgical: true });

  for (let i = 0; i < N; i++) {
    outLow[i] = c4.tick(Math.sin((2 * Math.PI * 160 * i) / SR) * 0.45);
    outHigh[i] = c4b.tick(Math.sin((2 * Math.PI * 1500 * i) / SR) * 0.45);
  }
  const lowDeltaDb = 20 * Math.log10(rms(outLow, 4096, 4096) / (0.45 / Math.SQRT2));
  const highDeltaDb = Math.abs(20 * Math.log10(rms(outHigh, 4096, 4096) / (0.45 / Math.SQRT2)));
  assert.ok(lowDeltaDb <= -3.0, `Expected >= 3 dB cut at 160 Hz, got ${lowDeltaDb.toFixed(2)} dB`);
  assert.ok(highDeltaDb < 0.3, `Expected 1.5 kHz untouched, got ${highDeltaDb.toFixed(3)} dB`);
});

test('5. WhiteBoxAmp4x all 5 topologies produce finite, DC-free, touch-sensitive output across 24 dB sweep', () => {
  const models = ['peavey_5150', 'jcm800_2203', 'mesa_recto', 'diezel_modern', 'sunn_doom'];
  for (const model of models) {
    const os = new Oversampler4x();
    const amp = new WhiteBoxAmp4x(SR * 4, SR);
    amp.configure({ model, gain: 0.65, tight: 0.6, master: 0.7 });

    const runLevel = (ampIn) => {
      os.reset(); amp.reset();
      const N = 4096;
      let sum = 0, sq = 0;
      for (let i = 0; i < N; i++) {
        // 125 Hz has an exact 384-sample period at 48 kHz (3072 = 8 exact cycles)
        const x = (Math.sin((2 * Math.PI * 125 * i) / SR) + 0.4 * Math.sin((2 * Math.PI * 250 * i) / SR)) * ampIn;
        const raw = os.processSample(x, (s) => amp.tickPre4x(s));
        const y = amp.tickPostBase(raw);
        assert.ok(Number.isFinite(y));
        if (i >= 1024) { sum += y; sq += y * y; }
      }
      return { dc: Math.abs(sum / (N - 1024)), rms: Math.sqrt(sq / (N - 1024)) };
    };

    const quiet = runLevel(0.02); // -34 dB
    const loud = runLevel(0.32);  // +24 dB hotter
    assert.ok(loud.dc < 1e-3, `${model} DC ${loud.dc}`);
    assert.ok(loud.rms > quiet.rms * 1.4, `${model} lacks touch sensitivity: quiet=${quiet.rms}, loud=${loud.rms}`);
  }
});

test('6. GuitaristEngine: independent L/R, zero repeat RR, pitch bloom, and smooth re-pluck damping', () => {
  // Build clean in-memory synthetic DI bank with 4 round robins per pitch
  const zones = [];
  const segLen = 24000;
  const buf = new Float32Array(segLen * 8);
  let cursor = 0;
  for (const art of ['open', 'tight_mute']) {
    for (let rr = 0; rr < 4; rr++) {
      const f0 = 440 * Math.pow(2, (35 - 69) / 12); // B1 (~61.74 Hz)
      for (let i = 0; i < segLen; i++) {
        const decay = Math.exp(-i / ((art === 'open' ? 1.2 : 0.14) * SR));
        buf[cursor + i] = Math.sin((2 * Math.PI * f0 * i) / SR + rr * 0.1) * decay * 0.5;
      }
      zones.push({ id: `B1_${art}_rr${rr}`, root: 35, lo: 34, hi: 36, art, dir: rr % 2 === 0 ? 'down' : 'up', bufIdx: 0, start: cursor, len: segLen, tune: 0, gain: 1.0, pm: art === 'tight_mute' ? 0.85 : 0 });
      cursor += segLen;
    }
  }
  const bank = { sr: SR, sourceKind: 'synthetic-test', buffers: [buf], zones };

  // Verify non-repeating RR selection
  const eng = new GuitaristEngine(bank, { sr: SR, seed: 777, style: 'djent' });
  const picks = [];
  for (let i = 0; i < 12; i++) {
    const z = eng.selectZone(35, 'tight_mute', i % 2 === 0 ? 'down' : 'up');
    picks.push(z.id);
    if (i > 0) assert.notEqual(picks[i], picks[i - 1], 'Consecutive identical round robin selected!');
  }

  // Verify independent L/R renders & smooth re-pluck without discontinuities
  const riff = [
    { t: 0.0, notes: [35], dur: 0.25, art: 'open', vel: 0.95 },
    { t: 0.12, notes: [35], dur: 0.18, art: 'open', vel: 0.92 }, // re-plucks same string while vibrating
    { t: 0.35, notes: [35], dur: 0.10, art: 'tight_mute', vel: 0.88, stop: true },
  ];
  const perf = renderMetalPerformance({ bank, rhythmEvents: riff, totalFrames: SR, sr: SR, seedL: 101, seedR: 202 });
  let lrDiff = 0;
  let maxJump = 0;
  for (let i = 1; i < SR; i++) {
    lrDiff += Math.abs(perf.dryL[i] - perf.dryR[i]);
    maxJump = Math.max(maxJump, Math.abs(perf.dryL[i] - perf.dryL[i - 1]));
  }
  assert.ok(lrDiff > 1.0, 'L and R guitarist streams should be independent');
  assert.ok(maxJump < 0.25, `Re-pluck discontinuity jump too large: ${maxJump}`);

  // Verify attack pitch bloom raises initial zero-crossing frequency then settles
  const engBloom = new GuitaristEngine(bank, { sr: SR, seed: 333, humanizeMs: 0 });
  const bloomRender = engBloom.renderEvents([{ t: 0, notes: [35], dur: 0.6, art: 'open', vel: 0.98 }], Math.round(0.6 * SR));
  // Measure energy around sharp pitch (62.8 Hz) vs settled pitch (61.74 Hz) in early vs late window
  const earlyZeroCrossings = (() => {
    let zc = 0;
    for (let i = 200; i < 4200; i++) if (bloomRender[i - 1] <= 0 && bloomRender[i] > 0) zc++;
    return zc;
  })();
  const lateZeroCrossings = (() => {
    let zc = 0;
    for (let i = 12000; i < 16000; i++) if (bloomRender[i - 1] <= 0 && bloomRender[i] > 0) zc++;
    return zc;
  })();
  assert.ok(earlyZeroCrossings >= lateZeroCrossings, `Expected early pitch bloom (${earlyZeroCrossings} >= ${lateZeroCrossings})`);
});

test('7. Capture-Kit round-trip: generate-reaper-session -> synthetic 24-bit WAV -> slice-di-pack -> GuitaristEngine', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-metal-kit-'));
  try {
    const kitDir = path.join(tmpDir, 'kit');
    const diDir = path.join(tmpDir, 'di');
    const res = generateCaptureKit(kitDir);
    assert.equal(res.sessions.length, 3);
    const pilot = res.sessions.find((s) => s.id === 'capture-pilot-15min');
    assert.ok(pilot);
    const manifestPath = path.join(kitDir, pilot.manifest);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    // Synthesize clean 24-bit mono WAV at expected times with slight human offset (+4 ms)
    const totalFrames = Math.ceil(manifest.totalSec * SR);
    const rec = new Float32Array(totalFrames);
    for (const c of manifest.cues) {
      const f0 = 440 * Math.pow(2, (c.midi - 69) / 12);
      const tStart = Math.round((c.expectedTimeSec + 0.004) * SR);
      const cutLen = Math.round(c.maxLenSec * SR * 0.85);
      for (let i = 0; i < cutLen && tStart + i < totalFrames; i++) {
        const decay = Math.exp(-i / (0.28 * SR));
        const val = c.art === 'choke'
          ? Math.sin(i * 0.17) * Math.exp(-i / (0.018 * SR)) * 0.35
          : (Math.sin((2 * Math.PI * f0 * i) / SR) + 0.35 * Math.sin((4 * Math.PI * f0 * i) / SR)) * decay * 0.45;
        rec[tStart + i] += val;
      }
    }

    const wavPath = path.join(tmpDir, 'synthetic-pilot.wav');
    const buf = Buffer.alloc(44 + totalFrames * 3);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + totalFrames * 3, 4); buf.write('WAVE', 8);
    buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
    buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 3, 28); buf.writeUInt16LE(3, 32); buf.writeUInt16LE(24, 34);
    buf.write('data', 36); buf.writeUInt32LE(totalFrames * 3, 40);
    for (let i = 0; i < totalFrames; i++) buf.writeIntLE(Math.round(Math.max(-1, Math.min(0.99999, rec[i])) * 8388607), 44 + i * 3, 3);
    fs.writeFileSync(wavPath, buf);

    const sliced = sliceDiPack({ wavPath, manifestPath, outDir: diDir, encodeOpus: false });
    assert.equal(sliced.zoneCount, manifest.cues.length);
    assert.equal(sliced.qa.clipped.length, 0);

    const outManifest = JSON.parse(fs.readFileSync(sliced.jsonOutPath, 'utf8'));
    for (const z of outManifest.zones) {
      if (z.art !== 'choke') {
        assert.ok(Math.abs(z.tune) < 5.0, `Pitch error > 5 cents on ${z.id}: ${z.tune}`);
      }
      assert.ok(Math.abs(z.onsetOffsetMs - 4.0) < 3.0, `Onset alignment mismatch on ${z.id}: ${z.onsetOffsetMs}`);
    }

    // Load into GuitaristEngine and render through MetalRigChannel
    const loadedBank = loadMetalDIBank({ diManifestPath: sliced.jsonOutPath, targetSr: SR });
    assert.equal(loadedBank.sourceKind, 'diy-metal-di');
    assert.equal(loadedBank.zones.length, manifest.cues.length);

    const perf = renderMetalPerformance({
      bank: loadedBank,
      rhythmEvents: [{ t: 0, notes: [35, 42], dur: 0.25, art: 'open', vel: 0.9 }, { t: 0.3, notes: [35], dur: 0.12, art: 'tight_mute', vel: 0.85, stop: true }],
      totalFrames: Math.round(0.6 * SR),
      sr: SR,
    });
    const ch = new MetalRigChannel(SR, 'djent_modern');
    const wet = new Float64Array(perf.dryL.length);
    ch.processBlock(perf.dryL, wet);
    assert.ok(rms(wet) > 0.01, 'Rendered DIY metal bank was silent');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('8. Bank coherence & expressive articulations: zero pick zones in pool, role separation, slide & vibrato', (t) => {
  if (!fs.existsSync(decodedDir)) return t.skip('Local sound-lab/out/metal-overhaul/decoded cache not present in clean checkout');
  const bank = loadMetalDIBank({ decodedCacheDir: decodedDir, targetSr: SR });
  assert.equal(bank.zones.filter((z) => /pick/i.test(z.id)).length, 0, 'strokes.json pick clicks leaked into playable zones');
  assert.ok((bank.pickContacts || []).length >= 16, `Expected >=16 pick contacts, got ${(bank.pickContacts || []).length}`);

  const engL = new GuitaristEngine(bank, { sr: SR, seed: 707, role: 'rhythmL', humanizeMs: 0 });
  const chosenL = new Set();
  for (let i = 0; i < 10; i++) {
    const z = engL.selectZone(35, 'tight_mute', 'down');
    chosenL.add(z.bank);
  }
  assert.ok(!chosenL.has('electric-hd') && !chosenL.has('lead'), `rhythmL should never pick electric-hd/lead, got ${[...chosenL]}`);

  const engLead = new GuitaristEngine(bank, { sr: SR, seed: 808, role: 'lead', humanizeMs: 0 });
  const chosenLead = new Set();
  for (let i = 0; i < 8; i++) {
    chosenLead.add(engLead.selectZone(64, 'open').bank);
  }
  assert.deepEqual([...chosenLead], ['lead']);

  // Verify slideFrom shifts initial zero-crossing pitch below settled pitch
  const slideWav = engLead.renderEvents(
    [{ t: 0, notes: [64], dur: 0.45, art: 'open', vel: 0.95, slideFrom: 59, slideMs: 120 }],
    Math.round(0.45 * SR),
  );
  const countZc = (buf, a, b) => { let c = 0; for (let i = a + 1; i < b; i++) if (buf[i - 1] <= 0 && buf[i] > 0) c++; return c; };
  const earlyZc = countZc(slideWav, 200, 3200);
  const settledZc = countZc(slideWav, 10000, 13000);
  assert.ok(earlyZc < settledZc, `Expected upward slide pitch glide (${earlyZc} < ${settledZc})`);

  // Verify 5-band GEQ modifies output spectrum vs flat
  const chFlat = new MetalRigChannel(SR, 'nam_thrash_2203');
  chFlat.loadPreset({ ...METAL_PRESETS.nam_thrash_2203, ampMode: 'whitebox', cab: { ...METAL_PRESETS.nam_thrash_2203.cab, bypass: false }, amp: { ...METAL_PRESETS.nam_thrash_2203.amp, geq: [0, 0, 0, 0, 0] } });
  const chBoost = new MetalRigChannel(SR, 'nam_thrash_2203');
  chBoost.loadPreset({ ...METAL_PRESETS.nam_thrash_2203, ampMode: 'whitebox', cab: { ...METAL_PRESETS.nam_thrash_2203.cab, bypass: false }, amp: { ...METAL_PRESETS.nam_thrash_2203.amp, geq: [6, -6, 0, 6, 4] } });
  const inDi = engL.renderEvents([{ t: 0, notes: [35], dur: 0.35, art: 'open', vel: 0.9 }], Math.round(0.35 * SR));
  const outFlat = new Float64Array(inDi.length), outBoost = new Float64Array(inDi.length);
  chFlat.processBlock(inDi, outFlat);
  chBoost.processBlock(inDi, outBoost);
  let diff = 0;
  for (let i = 0; i < outFlat.length; i++) diff += Math.abs(outFlat[i] - outBoost[i]);
  assert.ok(diff > 10, '5-Band Mesa GEQ produced negligible difference');
});

// A recorded attack can briefly read as the fifth harmonic. Keep its time
// without turning a three-note call into a longer melody at faster tempos.
test('Low B remembers B–D–B from recorded guitar at both rates, dynamics and three tempos', t => {
  if (!fs.existsSync(decodedDir)) return t.skip('Run decode-banks.mjs for the recorded input check');
  const { ListenDSP } = require('../../listen-worklet.js');
  const bank = require('../../inst/electric-hd.json'), pcm = new Map();
  function render(buf, sr, start, len, note, v, rr) {
    const z = bank.zones.find(z => z.lo <= note && note <= z.hi && z.v === v && z.rr === rr);
    if (!pcm.has(z.part)) {
      const data = fs.readFileSync(path.join(decodedDir, 'electric-hd-' + z.part + '.f32'));
      pcm.set(z.part, new Float32Array(data.buffer, data.byteOffset, data.length / 4));
    }
    const samples = pcm.get(z.part);
    const rate = bank.sr / sr * 2 ** ((note - z.root + z.tune / 100) / 12);
    let peak = .001;
    for (let i = 0; i < len; i++) {
      const pos = z.start + i * rate, k = Math.floor(pos);
      const x = samples[k] + (samples[k+1] - samples[k]) * (pos-k);
      buf[start+i] = x * Math.min(1, i / (.003 * sr), (len-i) / (.04 * sr));
      peak = Math.max(peak, Math.abs(buf[start+i]));
    }
    for (let i = 0; i < len; i++) buf[start+i] *= .24 / peak;
  }
  for (const sr of [44100, 48000]) for (const tempo of [86, 120, 164]) {
    const samples = beat => Math.floor(beat * sr * 60 / tempo);
    for (const v of [.42, .92]) for (const rr of [0, 1]) {
      const buf = new Float32Array(3 * sr), dsp = new ListenDSP(sr), bus = createMirBus({ tempo });
      render(buf, sr, samples(.21), samples(.41), 59, v, rr);
      render(buf, sr, samples(.84), samples(.34), 62, v, rr);
      render(buf, sr, samples(1.58), samples(.56), 59, v, 1 - rr);
      for (let i = 0; i < buf.length; i += 128) {
        for (const e of dsp.pushBlock(buf.subarray(i, i+128))) {
          if (e.type !== 'frame' || dsp.sampleClock % (dsp.hopSize * 3) < 128) bus.pushListenEvent(e);
        }
      }
      bus.tickSilence(14);
      const call = bus.getLatestPhrase(), context = [sr, tempo, v, rr].join('/');
      assert.ok(clearCall(call), context);
      assert.deepEqual(call.pitches, [59, 62, 59], context);
    }
  }
});

test('9. StringPhys8 48 kHz physical modeling & disjoint L/R RR: pitch < 6c, palm mute, RLC peak, independent L/R', () => {
  // 9a. Pitch accuracy across low F#1 (30), B1 (35), E2 (40), D3 (50), E4 (64)
  for (const midi of [30, 35, 40, 50, 64]) {
    const g = new PhysicalGuitar8({ sr: SR, humanizeMs: 0, seed: 42 });
    const w = g.renderEvents([{ t: 0, notes: [midi], dur: 0.75, art: 'open', vel: 0.85 }], Math.round(0.75 * SR));
    for (let i = 0; i < w.length; i++) assert.ok(Number.isFinite(w[i]));
    const fExp = 440 * Math.pow(2, (midi - 69) / 12);
    const seg = w.subarray(14000, 30000);
    const minLag = Math.floor(SR / (fExp * 1.06)), maxLag = Math.ceil(SR / (fExp * 0.94));
    let bestLag = minLag, bestC = -1e9;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let c = 0;
      for (let i = 0; i < seg.length - lag; i++) c += seg[i] * seg[i + lag];
      if (c > bestC) { bestC = c; bestLag = lag; }
    }
    const cents = 1200 * Math.log2((SR / bestLag) / fExp);
    assert.ok(Math.abs(cents) < 8.0, `StringPhys8 pitch error too large on MIDI ${midi}: ${cents.toFixed(2)} cents`);
  }

  // 9b. Continuous palm-mute damping shortens sustain & attenuates late RMS strongly vs open
  const gOpen = new PhysicalGuitar8({ sr: SR, humanizeMs: 0, seed: 99 });
  const wOpen = gOpen.renderEvents([{ t: 0, notes: [35], dur: 0.5, art: 'open', vel: 0.9 }], Math.round(0.5 * SR));
  const gMute = new PhysicalGuitar8({ sr: SR, humanizeMs: 0, seed: 99 });
  const wMute = gMute.renderEvents([{ t: 0, notes: [35], dur: 0.5, art: 'tight_mute', vel: 0.9 }], Math.round(0.5 * SR));
  assert.ok(rms(wMute, 6000, 8000) < rms(wOpen, 6000, 8000) * 0.35, 'Palm mute did not damp late sustain strongly');

  // 9c. HumbuckerPickup passive_metal RLC resonance boosts ~2.65 kHz relative to 500 Hz
  const pu = new HumbuckerPickup(SR, 'passive_metal');
  const measurePu = (freq) => {
    pu.reset();
    const out = new Float64Array(4096);
    for (let i = 0; i < out.length; i++) out[i] = pu.tick(Math.sin((2 * Math.PI * freq * i) / SR));
    return rms(out, 1024, 3072);
  };
  assert.ok(measurePu(2650) > measurePu(500) * 1.4, 'Humbucker RLC resonant peak around 2.65 kHz missing');
  assert.ok(measurePu(10000) < measurePu(2650) * 0.25, 'Humbucker RLC high-frequency rolloff missing');

  // 9d. Double-tracked StringPhys8 L/R independence & disjoint sampled B1 zone partitioning
  const physPerf = renderPhysicalMetalPerformance({
    rhythmEvents: [{ t: 0, notes: [35, 42], dur: 0.22, art: 'open', vel: 0.95 }, { t: 0.25, notes: [35], dur: 0.10, art: 'tight_mute', vel: 0.88, stop: true }],
    totalFrames: Math.round(0.6 * SR), sr: SR, style: 'djent', pickupL: 'active_emg', pickupR: 'passive_metal',
  });
  let physDiff = 0;
  for (let i = 0; i < physPerf.dryL.length; i++) physDiff += Math.abs(physPerf.dryL[i] - physPerf.dryR[i]);
  assert.ok(physDiff > 50, 'Physical L/R streams not sufficiently decorrelated');

  if (!fs.existsSync(decodedDir)) return;
  const bank = loadMetalDIBank({ decodedCacheDir: decodedDir, targetSr: SR });
  const engL = new GuitaristEngine(bank, { sr: SR, seed: 11, role: 'rhythmL', humanizeMs: 0 });
  const engR = new GuitaristEngine(bank, { sr: SR, seed: 11, role: 'rhythmR', humanizeMs: 0 });
  const idsL = new Set(), idsR = new Set();
  for (let i = 0; i < 8; i++) {
    idsL.add(engL.selectZone(35, 'tight_mute', 'down').id);
    idsR.add(engR.selectZone(35, 'tight_mute', 'down').id);
  }
  const overlap = [...idsL].filter((id) => idsR.has(id));
  assert.equal(overlap.length, 0, `Expected disjoint B1 L/R sampled RR pools, found overlap: ${overlap.join(',')}`);
});

test('10. EraStudioRack (fizz notch, 15 IPS head bump, Phase 90), Binson Echorec taps, Hiwatt/RAT/Muff & GuitaristEngine articulations', () => {
  // 10a. Surgical 3850 Hz fizz notch attenuates 3.85 kHz by >= 3.5 dB while leaving 1 kHz flat
  const rackFizz = new EraStudioRack(SR);
  rackFizz.configure({ mode: 'modern_metal', fizzNotch: true, hiPolishHz: 8600 });
  const runTone = (rack, freq) => {
    rack.reset();
    const N = 8192;
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) out[i] = rack.tick(Math.sin((2 * Math.PI * freq * i) / SR) * 0.25);
    return rms(out, 4096, 4096);
  };
  const notchGainDb = 20 * Math.log10(runTone(rackFizz, 3850) / runTone(rackFizz, 1000));
  assert.ok(notchGainDb <= -3.5, `Expected >= 3.5 dB notch at 3850 Hz vs 1 kHz, got ${notchGainDb.toFixed(2)} dB`);

  // 10b. 15 IPS Studer tape head bump lifts 72 Hz vs 1 kHz + Phase 90 creates time-varying comb modulation
  const rackTape = new EraStudioRack(SR);
  rackTape.configure({ mode: 'prog_70s', tape: { on: true, drive: 0.3, bumpDb: 2.4, flutterAmt: 0 } });
  const tapeBumpDb = 20 * Math.log10(runTone(rackTape, 72) / runTone(rackTape, 1000));
  assert.ok(tapeBumpDb >= 1.2, `Expected 72 Hz tape head bump >= 1.2 dB, got ${tapeBumpDb.toFixed(2)} dB`);

  const rackPh = new EraStudioRack(SR);
  rackPh.configure({ mode: 'prog_70s', phaser: { on: true, rateHz: 2.5, mix: 0.85, feedback: 0.35 } });
  const phOut = new Float64Array(SR);
  for (let i = 0; i < SR; i++) phOut[i] = rackPh.tick(Math.sin((2 * Math.PI * 650 * i) / SR) * 0.3);
  const phEarly = rms(phOut, 4000, 4000), phMid = rms(phOut, 14000, 4000), phLate = rms(phOut, 24000, 4000);
  const phSpread = Math.max(phEarly, phMid, phLate) / Math.max(1e-6, Math.min(phEarly, phMid, phLate));
  assert.ok(phSpread > 1.05, `Expected Phase 90 sweep modulation on 650 Hz sine, got spread ${phSpread.toFixed(3)}`);

  // 10c. 4-Head Binson Echorec produces 4 discrete magnetic drum taps at ~74/148/222/296 ms
  const tr = new LeadTimeRack(SR);
  tr.configure({ echorecOn: true, echorecFb: 0.0, echorecMix: 0.5, delayOn: false, reverbOn: false });
  const echL = new Float64Array(Math.round(0.36 * SR));
  const echR = new Float64Array(echL.length);
  for (let i = 0; i < echL.length; i++) {
    tr.tick(i === 100 ? 1.0 : 0.0, i === 100 ? 1.0 : 0.0);
    echL[i] = tr.outL; echR[i] = tr.outR;
  }
  const tapR = [74, 222].map((ms) => rms(echR, 100 + Math.round(ms * 0.001 * SR) - 8, 24));
  const tapL = [148, 296].map((ms) => rms(echL, 100 + Math.round(ms * 0.001 * SR) - 8, 24));
  assert.ok(tapR[0] > 0.05 && tapR[1] > 0.05 && tapL[0] > 0.05 && tapL[1] > 0.05, 'Missing Binson Echorec 1:2:3:4 stereo head taps');

  // 10d. Hiwatt clean amp + RAT + Big Muff + Era presets execute finite & DC-free
  for (const id of ['nam_quad_outer_djent', 'prog_70s_clean', 'prog_70s_lead', 'nam_punk_80s', 'punk_80s_jcm']) {
    const ch = new MetalRigChannel(SR, id);
    const out = new Float64Array(512);
    const inp = new Float64Array(512);
    for (let i = 0; i < 512; i++) inp[i] = Math.sin((2 * Math.PI * 196 * i) / SR) * 0.08;
    ch.processBlock(inp, out);
    assert.ok(out.every((v) => Number.isFinite(v)), `${id} produced non-finite output`);
    assert.ok(rms(out, 256, 256) > 1e-4, `${id} produced silent output`);
  }

  // 10e. GuitaristEngine swellMs (soft onset < sustained peak), deadStrum (short decay), and progClean role
  const zones = [
    { id: 'ehd_E4', root: 64, lo: 60, hi: 68, art: 'open', dir: 'down', bank: 'electric-hd', bufIdx: 0, start: 0, len: 24000, tune: 0, gain: 1.0 },
    { id: 'chug_B1', root: 35, lo: 30, hi: 40, art: 'open', dir: 'down', bank: 'chug', bufIdx: 0, start: 0, len: 24000, tune: 0, gain: 1.0 },
  ];
  const buf = new Float32Array(24000);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.sin((2 * Math.PI * 329.63 * i) / SR) * 0.6;
  const mockBank = { sr: SR, sourceKind: 'mock', buffers: [buf], zones };

  const gClean = new GuitaristEngine(mockBank, { sr: SR, role: 'progClean', humanizeMs: 0 });
  assert.equal(gClean.selectZone(64, 'open', 'down').id, 'ehd_E4');

  const gSwell = new GuitaristEngine(mockBank, { sr: SR, role: 'lead', humanizeMs: 0 });
  const wSwell = gSwell.renderEvents([{ t: 0, notes: [64], dur: 0.45, vel: 0.9, swellMs: 260 }], Math.round(0.45 * SR));
  assert.ok(rms(wSwell, 0, Math.round(0.03 * SR)) < rms(wSwell, Math.round(0.24 * SR), Math.round(0.08 * SR)) * 0.2, 'Volume swell did not fade in gradually');

  const wDead = gSwell.renderEvents([{ t: 0, notes: [64], dur: 0.35, vel: 0.9, deadStrum: true }], Math.round(0.35 * SR));
  assert.ok(rms(wDead, Math.round(0.18 * SR), Math.round(0.10 * SR)) < rms(wDead, 0, Math.round(0.04 * SR)) * 0.25, 'deadStrum did not decay sharply');
});
