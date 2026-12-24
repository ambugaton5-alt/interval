// node --test dev/tests/neon_dsp.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import vm from 'node:vm';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const SR = 48000;

function bandShareDb(x, loHz, hiHz, sr = SR) {
  const N = 2048;
  const win = new Float64Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr0 = Math.cos(ang), wi0 = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let wr = 1, wi = 0;
        for (let j = 0; j < len / 2; j++) {
          const uR = re[i + j], uI = im[i + j];
          const vR = re[i + j + len / 2] * wr - im[i + j + len / 2] * wi;
          const vI = re[i + j + len / 2] * wi + im[i + j + len / 2] * wr;
          re[i + j] = uR + vR; im[i + j] = uI + vI;
          re[i + j + len / 2] = uR - vR; im[i + j + len / 2] = uI - vI;
          const nwr = wr * wr0 - wi * wi0; wi = wr * wi0 + wi * wr0; wr = nwr;
        }
      }
    }
  }
  const re = new Float64Array(N), im = new Float64Array(N);
  let band = 0, tot = 1e-12;
  for (let off = 0; off + N <= x.length; off += N / 2) {
    for (let i = 0; i < N; i++) { re[i] = x[off + i] * win[i]; im[i] = 0; }
    fft(re, im);
    for (let k = 1; k < N / 2; k++) {
      const f = k * sr / N;
      const p = re[k] * re[k] + im[k] * im[k];
      tot += p;
      if (f >= loHz && f < hiHz) band += p;
    }
  }
  return 10 * Math.log10(Math.max(1e-12, band / tot));
}

function makeRichSignal(sec = 1.0, freqs = [82.41, 123.47, 164.81]) {
  const n = Math.floor(sec * SR / 128) * 128;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.7);
    let s = 0;
    for (const f0 of freqs) {
      for (let h = 1; h <= 24; h++) {
        if (f0 * h > 14000) break;
        s += Math.sin(2 * Math.PI * f0 * h * t + h * 0.618) / Math.pow(h, 0.85);
      }
    }
    out[i] = Math.tanh(s * 0.35) * env * 0.35;
  }
  return out;
}

test('electric DI maps are calibrated with finite per-root layer v values and preserve electric-hd fourTakes >= 29', () => {
  for (const fn of ['inst/electric.json', 'inst/electric-hd.json']) {
    const m = JSON.parse(readFileSync(`${ROOT}/${fn}`, 'utf8'));
    assert.ok(m.calibrated && m.calibrated.includes('layers v2'), `${fn} missing layers v2 calibration stamp`);
    const softVs = m.zones.filter((z) => z.vhi < 0.9).map((z) => z.v);
    const loudVs = m.zones.filter((z) => z.vlo > 0.1).map((z) => z.v);
    assert.ok(softVs.length > 0 && loudVs.length > 0, `${fn} should have both soft and loud zones`);
    for (const z of m.zones) {
      assert.ok(Number.isFinite(z.v) && z.v >= 0.25 && z.v <= 2.5, `${fn} zone v out of bounds: ${z.v}`);
    }
    const avgSoftV = softVs.reduce((a, b) => a + b, 0) / softVs.length;
    assert.ok(avgSoftV > 0.95, `${fn} soft layer avg v (${avgSoftV.toFixed(3)}) should compensate hotter soft takes`);
    if (fn === 'inst/electric-hd.json') {
      const per = {};
      for (const z of m.zones) { const k = `${z.root}:${z.v}`; per[k] = (per[k] || 0) + 1; }
      const fourTakes = Object.values(per).filter((n) => n >= 4).length;
      assert.ok(fourTakes >= 29, `electric-hd fourTakes must stay >= 29 for quality.py (got ${fourTakes})`);
    }
  }
});

test('rig/rigs.json v2.9.1 passes schema clamps, cab voicings, StudioComp timing, ModPedal, DC block, preDelayMs, and stereo isolation', () => {
  const data = JSON.parse(readFileSync(`${ROOT}/rig/rigs.json`, 'utf8'));
  assert.equal(data.version, '2.9.1');
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[Array.isArray(a) ? Number(k) : k]), o);
  for (const [id, rig] of Object.entries(data.rigs)) {
    for (const grp of data.schema) {
      for (const ctl of grp.controls) {
        const v = getPath(rig, ctl.path);
        if (v === undefined) continue;
        if (ctl.type === 'range') {
          assert.ok(v >= ctl.min && v <= ctl.max, `${id}.${ctl.path}=${v} outside [${ctl.min},${ctl.max}]`);
        } else if (ctl.type === 'select') {
          assert.ok(ctl.options.includes(v), `${id}.${ctl.path}=${v} not in ${ctl.options}`);
        }
      }
    }
  }

  const { RigDSP, StudioComp, TubeBoost, ModPedal, StereoTimeRack } = require(`${ROOT}/rig/fx-worklet.js`);
  const sig = makeRichSignal(1.0);
  const runCab = (voicing) => {
    const dsp = new RigDSP(SR, 'post');
    dsp.loadRig({ makeupDb: 0, post: { cab: { voicing, lpfHz: 5600, thumpDb: 1.5, presenceDb: 1.5, sag: 0.15 }, eq9: [0, 0, 0, 0, 0, 0, 0, 0, 0] } });
    const oL = new Float32Array(sig.length), oR = new Float32Array(sig.length);
    for (let off = 0; off < sig.length; off += 128) {
      const bL = new Float32Array(128), bR = new Float32Array(128);
      dsp.processBlock(sig.subarray(off, off + 128), sig.subarray(off, off + 128), bL, bR);
      oL.set(bL, off); oR.set(bR, off);
    }
    return oL;
  };
  const v30 = runCab('v30');
  const jensen = runCab('jensen');
  const v30Mid = bandShareDb(v30, 2000, 4800);
  const jenMid = bandShareDb(jensen, 2000, 4800);
  const v30Fizz = bandShareDb(v30, 10000, 20000);
  assert.ok(v30Mid > jenMid + 0.8, `V30 should have stronger 2-4.8k bite than Jensen (${v30Mid.toFixed(1)} vs ${jenMid.toFixed(1)})`);
  assert.ok(v30Fizz < -45, `4th-order cab LPF should keep 10-20k fizz below -45 dB (got ${v30Fizz.toFixed(1)})`);

  // StudioComp attack timing accuracy: 5 ms attack must reduce gain substantially within 10 ms (old bug took ~80 ms)
  const comp = new StudioComp(SR);
  comp.configure({ on: true, threshDb: -24, ratio: 8, attackMs: 5, releaseMs: 80, mix: 1, makeupDb: 0 });
  let after10ms = 1;
  for (let i = 0; i < Math.round(0.012 * SR); i++) {
    const y = comp.tick(0.5);
    if (i === Math.round(0.010 * SR)) after10ms = y / 0.5;
  }
  assert.ok(after10ms < 0.35, `StudioComp 5ms attack should clamp 0.5 step below 0.35 by 10ms (got ${after10ms.toFixed(3)})`);

  // TubeBoost asymmetric drive must leave near-zero DC offset (< 1e-4) into NAM
  const boost = new TubeBoost(SR);
  boost.configure({ on: true, hpfHz: 240, midHz: 720, midDb: 4, gain: 3.0, toneHz: 4500, asym: 0.35, mix: 1 });
  let dc = 0;
  const nDc = SR;
  for (let i = 0; i < nDc; i++) {
    const y = boost.tick(0.4 * Math.sin(2 * Math.PI * 220 * i / SR));
    if (i >= nDc / 2) dc += y;
  }
  assert.ok(Math.abs(dc / (nDc / 2)) < 2e-4, `TubeBoost DC offset too high: ${dc / (nDc / 2)}`);

  // ModPedal phaser & autowah actively modulate signal
  for (const kind of ['phaser', 'autowah']) {
    const mod = new ModPedal(SR);
    mod.configure({ on: true, kind, depth: 0.7, rateHz: 0.6, res: 2.0 });
    let diff = 0;
    for (let i = 0; i < 4096; i++) {
      const y = mod.tick(sig[i]);
      assert.ok(Number.isFinite(y), `${kind} non-finite sample`);
      diff += (y - sig[i]) * (y - sig[i]);
    }
    assert.ok(Math.sqrt(diff / 4096) > 0.01, `ModPedal ${kind} had no audible effect`);
  }

  // StereoTimeRack reverb preDelayMs delays reverb onset by configured ms
  const rack = new StereoTimeRack(SR);
  rack.configure({ on: false }, { on: false }, { on: true, preDelayMs: 30, decay: 0.6, dampHz: 5000, mix: 0.5 });
  let earlyWet = 0, lateWet = 0;
  const preSamps = Math.round(0.030 * SR);
  for (let i = 0; i < SR * 0.25; i++) {
    const x = i === 0 ? 1 : 0;
    const [oL] = rack.tick(x, x);
    if (i > 10 && i < preSamps - 10) earlyWet += oL * oL;
    if (i > preSamps + 1200) lateWet += oL * oL;
  }
  assert.ok(earlyWet < 1e-10, `Reverb leaked before 30ms preDelayMs (${earlyWet})`);
  assert.ok(lateWet > 1e-4, `Reverb tail missing after preDelayMs (${lateWet})`);

  // Stereo PostToneStage isolation: feeding only R must leave L silent when stereo FX are off
  const stDsp = new RigDSP(SR, 'post');
  stDsp.loadRig({ makeupDb: 0, post: { cab: { voicing: 'jensen', lpfHz: 6500, thumpDb: 1, presenceDb: 1, sag: 0.1 }, eq9: [0,0,0,0,0,0,0,0,0], chorus: { on: false }, delay: { on: false }, reverb: { on: false } } });
  const zIn = new Float32Array(128), rIn = sig.subarray(0, 128), oL = new Float32Array(128), oR = new Float32Array(128);
  stDsp.processBlock(zIn, rIn, oL, oR);
  let eL = 0, eR = 0;
  for (let i = 0; i < 128; i++) { eL += oL[i] * oL[i]; eR += oR[i] * oR[i]; }
  assert.ok(eL < 1e-12 && eR > 1e-4, `PostToneStage stereo L/R isolation failed (eL=${eL}, eR=${eR})`);
});

test('Standard GuitarBus, Master ADAA1 clipper, BusComp sidechain HPF, and dual-stage Limiter behave cleanly', () => {
  const ctx = { window: {}, globalThis: {}, Float32Array, Float64Array, Int32Array, Int16Array, Math, Object, Array, Map, Set, Number, String, Boolean, isFinite, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.runInNewContext(readFileSync(`${ROOT}/dev/src/page/blocks/08-iv-band-engine.js`, 'utf8'), ctx);
  const BandProcessor = ctx.__makeBandProcessor(SR);

  for (const voice of ['clean', 'crunch', 'heavy']) {
    const proc = new BandProcessor();
    proc.onMessage({ type: 'config', voices: { gtr: voice } });
    const notes = voice === 'heavy' ? [40, 47, 52] : [45, 52, 57, 61, 64];
    proc.onMessage({ type: 'events', gen: 0, list: notes.map((n, i) => ({ f: 128 + i * 384, inst: 'gtr', k: 'pluck', s: i, n, v: 0.85, mute: 0 })) });
    const N = Math.floor(SR * 1.2 / 128) * 128;
    const oL = new Float32Array(N);
    const bL = new Float32Array(128), bR = new Float32Array(128);
    let pk = 0, dcSum = 0;
    for (let off = 0; off < N; off += 128) {
      proc.process([], [[bL, bR]]);
      for (let i = 0; i < 128; i++) {
        assert.ok(Number.isFinite(bL[i]) && Number.isFinite(bR[i]), `${voice} produced non-finite sample`);
        pk = Math.max(pk, Math.abs(bL[i]), Math.abs(bR[i]));
        dcSum += bL[i];
      }
      oL.set(bL, off);
    }
    assert.ok(pk > 0.02 && pk <= 1.0, `${voice} peak out of range: ${pk}`);
    assert.ok(Math.abs(dcSum / N) < 0.005, `${voice} DC offset too high: ${dcSum / N}`);
    if (voice === 'heavy') {
      const bite = bandShareDb(oL, 2500, 5000);
      const fizz = bandShareDb(oL, 10000, 20000);
      assert.ok(bite > -10, `heavy 2.5-5k bite too weak: ${bite.toFixed(1)} dB`);
      assert.ok(fizz < -55, `heavy 10-20k aliasing/fizz too high: ${fizz.toFixed(1)} dB`);
    }
  }

  // BusComp 95 Hz sidechain HPF: 45 Hz sub sine pumps gain far less than a 1 kHz sine of equal level
  const runBusComp = (hz) => {
    const proc = new BandProcessor();
    const L = new Float32Array(128), R = new Float32Array(128);
    for (let blk = 0; blk < 200; blk++) {
      for (let i = 0; i < 128; i++) {
        const s = 0.5 * Math.sin(2 * Math.PI * hz * (blk * 128 + i) / SR);
        L[i] = R[i] = s;
      }
      proc.busComp.process(L, R, 128, 1);
    }
    return proc.busComp.g;
  };
  const gSub = runBusComp(45);
  const gMid = runBusComp(1000);
  assert.ok(gSub > gMid + 0.12, `BusComp 95Hz sidechain HPF should protect sub from pumping mix (g45=${gSub.toFixed(3)}, g1k=${gMid.toFixed(3)})`);

  // MasterClip transparency below -3.5 dBFS, smooth ADAA1 limiting above 0 dBFS, and bounded step/Nyquist safety
  const procM = new BandProcessor();
  const quiet = procM.clipL.run(0.5);
  assert.ok(Math.abs(quiet - 0.5) < 1e-6, `MasterClip should be bit-transparent below 0.68 (got ${quiet})`);
  let hot = 0;
  for (let i = 0; i < 256; i++) hot = procM.clipL.run(1.5 * Math.sin(2 * Math.PI * 1000 * i / SR));
  assert.ok(Number.isFinite(hot) && Math.abs(hot) < 1.0, `MasterClip failed on hot sine: ${hot}`);
  const procStep = new BandProcessor();
  procStep.clipL.run(0);
  const stepPeak = procStep.clipL.run(10.0);
  assert.ok(Number.isFinite(stepPeak) && stepPeak < 1.17, `MasterClip step overshoot too high: ${stepPeak}`);
  let nyqPeak = 0;
  for (let i = 0; i < 16; i++) nyqPeak = Math.max(nyqPeak, Math.abs(procStep.clipR.run(i % 2 ? 10.0 : -10.0)));
  assert.ok(Number.isFinite(nyqPeak) && nyqPeak < 1.17, `MasterClip Nyquist overshoot too high: ${nyqPeak}`);
});

test('IVSynth upgraded patches, ADAA1 organ/drive, Cubic Hermite modulation, and 80s gated clap render cleanly', () => {
  const c = { globalThis: {}, Float32Array, Float64Array, Int32Array, Int16Array, Math, Object, Array, Map, Set, Number, String, Boolean, console };
  c.globalThis = c;
  vm.runInNewContext(readFileSync(`${ROOT}/dev/src/synth/ivsynth.js`, 'utf8'), c);
  const IVS = c.__makeIVSynth(SR);

  assert.equal(IVS.PRESETS.o_combo.eng, 'organ', 'o_combo should use the organ divider/tonewheel engine');
  for (const pid of ['o_rock', 'o_combo', 'p_warm', 'p_strings', 'p_air', 'p_dark', 'p_glass', 'l_saw', 'l_square', 'l_sine', 'l_fat', 'a_pulse', 'a_glass', 'k_brass', 'k_hits', 'k_mallet', 'k_clav']) {
    const part = new IVS.Part(16, 1);
    assert.ok(part.setPatch(pid), `failed to set patch ${pid}`);
    const P = IVS.PRESETS[pid];
    const chord = P.mono ? [60] : [57, 60, 64, 67];
    const N = Math.floor(SR * 1.0 / 128) * 128;
    const oL = new Float32Array(N);
    const bL = new Float32Array(128), bR = new Float32Array(128);
    let pk = 0;
    for (let off = 0; off < N; off += 128) {
      if (off === 0) for (const n of chord) part.noteOn(n, 0.8);
      if (off === Math.floor(SR * 0.5 / 128) * 128) for (const n of chord) part.noteOff(n);
      bL.fill(0); bR.fill(0);
      part.render(bL, bR, 0, 128);
      part.fx(bL, bR, 128);
      for (let i = 0; i < 128; i++) {
        assert.ok(Number.isFinite(bL[i]) && Number.isFinite(bR[i]), `${pid} non-finite sample`);
        pk = Math.max(pk, Math.abs(bL[i]), Math.abs(bR[i]));
      }
      oL.set(bL, off);
    }
    assert.ok(pk > 0.005 && pk < 2.0, `${pid} peak out of range: ${pk}`);
    const hi = bandShareDb(oL, 10000, 20000);
    assert.ok(hi < -45, `${pid} 10-20k buzz too high: ${hi.toFixed(1)} dB`);
  }

  for (const kit of ['e808', 'e909', 'e80s']) {
    for (const lane of ['S', 'H', 'O', 'C', 'L']) {
      const dm = new IVS.Drums(24, 7);
      dm.setKit(kit);
      dm.hit(lane, 0.85);
      const N = Math.floor(SR * 0.5 / 128) * 128;
      const oL = new Float32Array(N);
      const bL = new Float32Array(128), bR = new Float32Array(128);
      let pk = 0;
      for (let off = 0; off < N; off += 128) {
        bL.fill(0); bR.fill(0);
        dm.render(bL, bR, 0, 128);
        for (let i = 0; i < 128; i++) {
          assert.ok(Number.isFinite(bL[i]) && Number.isFinite(bR[i]), `${kit}:${lane} non-finite`);
          pk = Math.max(pk, Math.abs(bL[i]), Math.abs(bR[i]));
        }
        oL.set(bL, off);
      }
      assert.ok(pk > 0.01 && pk < 2.5, `${kit}:${lane} peak out of range: ${pk}`);
      if (lane === 'H' || lane === 'O') {
        const hi = bandShareDb(oL, 10000, 20000);
        assert.ok(hi < -7.5, `${kit}:${lane} 10-20k aliasing too high: ${hi.toFixed(1)} dB`);
      }
      if (kit === 'e80s' && lane === 'L') {
        let gateBody = 0;
        for (let i = Math.round(0.08 * SR); i < Math.round(0.20 * SR); i++) gateBody += oL[i] * oL[i];
        assert.ok(Math.sqrt(gateBody / (0.12 * SR)) > 0.015, 'e80s gated clap should sustain Hadamard room tail before gate close');
      }
    }
  }
});
