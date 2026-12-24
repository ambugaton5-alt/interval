/* Interval · Metal Guitar Overhaul 6-Suite Benchmark Renderer & Interactive Workbench Builder
 * Renders level-matched (-16.0 LUFS, <= -1.0 dBTP) 48 kHz 16-bit WAVs for:
 *   00-control-2012-vs-overhaul (Control 20.12 NAM vs Overhaul Hybrid NAM vs Overhaul Full)
 *   01-thrash-80s
 *   02-djent-modern
 *   03-melodeath
 *   04-doom-sludge
 *   05-prog-lead (independent Rhythm L/R + dedicated 3rd Center Lead chain)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureDecodedBanks } from './decode-banks.mjs';
import { loadMetalDIBank, renderMetalPerformance, readWavMono, resampleLinearOrCubic, DEFAULT_8_STRING_TUNING } from './guitarist-engine.js';
import { renderPhysicalMetalPerformance } from './string-phys.js';
import { measure } from '../../tools/loudness.mjs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const OUT_DIR = path.resolve(__dirname, '../out/metal-overhaul');
const AUDIO_DIR = path.join(OUT_DIR, 'audio');
const DECODED_DIR = path.join(OUT_DIR, 'decoded');

const { MetalRigChannel, METAL_PRESETS, buildBuiltinCabIRs, CabConvolver, EraStudioRack, GEQ_FREQS } = require('./metal-dsp.js');
const { RigDSP } = require(path.join(REPO_ROOT, 'rig/fx-worklet.js'));

const SR = 48000;

// Extract Dixon Studio Theatre B-format early-reflection stereo room IR (2..28.7 ms, zero direct-spike doubling)
function loadRoomAirIR() {
  const wavPath = path.join(REPO_ROOT, 'rooms/room.wav');
  if (!fs.existsSync(wavPath)) return null;
  const b = fs.readFileSync(wavPath);
  const dIdx = b.indexOf('data');
  if (dIdx < 0) return null;
  const dOff = dIdx + 8;
  const framesTotal = ((b.length - dOff) / 8) | 0;
  let maxF = 0, maxV = 0;
  for (let f = 0; f < Math.min(4000, framesTotal); f++) {
    const v = Math.abs(b.readInt16LE(dOff + f * 8) / 32768);
    if (v > maxV) { maxV = v; maxF = f; }
  }
  const startF = maxF + 32; // ~0.67 ms offset from direct arrival
  const len = Math.min(768, framesTotal - startF); // 16 ms stereo early reflections
  if (len <= 64) return null;
  const irL = new Float64Array(len);
  const irR = new Float64Array(len);
  const pat = 0.37, omPat = 1 - pat;
  const c60 = Math.cos(Math.PI / 3), s60 = Math.sin(Math.PI / 3);
  let hpL = 0, prevL = 0, hpR = 0, prevR = 0;
  const hpPole = Math.exp(-2 * Math.PI * 165 / SR);
  let sumSq = 0;
  for (let i = 0; i < len; i++) {
    const p = dOff + (startF + i) * 8;
    const W = b.readInt16LE(p) / 32768;
    const X = b.readInt16LE(p + 2) / 32768;
    const Y = b.readInt16LE(p + 4) / 32768;
    const rawL = omPat * W + pat * (X * c60 + Y * s60);
    const rawR = omPat * W + pat * (X * c60 - Y * s60);
    hpL = hpPole * (hpL + rawL - prevL); prevL = rawL;
    hpR = hpPole * (hpR + rawR - prevR); prevR = rawR;
    let w = 1;
    if (i < 24) w = 0.5 - 0.5 * Math.cos(Math.PI * i / 24);
    else if (i > len - 192) w = 0.5 + 0.5 * Math.cos(Math.PI * (i - (len - 192)) / 192);
    irL[i] = hpL * w;
    irR[i] = hpR * w;
    sumSq += 0.5 * (irL[i] * irL[i] + irR[i] * irR[i]);
  }
  const scale = 0.16 / Math.sqrt(sumSq + 1e-12);
  for (let i = 0; i < len; i++) { irL[i] *= scale; irR[i] *= scale; }
  return { L: irL, R: irR };
}

function applyRoomAir(L, R, roomIR, wet = 0.085) {
  if (!roomIR || wet <= 0) return { L, R };
  const cL = new CabConvolver(16), cR = new CabConvolver(16);
  cL.loadIR(roomIR.L);
  cR.loadIR(roomIR.R);
  const n = L.length;
  const outL = new Float64Array(n), outR = new Float64Array(n);
  const inBlk = new Float64Array(128), wetBlk = new Float64Array(128);
  for (let off = 0; off < n; off += 128) {
    const len = Math.min(128, n - off);
    inBlk.set(L.subarray(off, off + len));
    cL.processBlock(inBlk, wetBlk, len);
    for (let i = 0; i < len; i++) outL[off + i] = L[off + i] + wetBlk[i] * wet;
    inBlk.set(R.subarray(off, off + len));
    cR.processBlock(inBlk, wetBlk, len);
    for (let i = 0; i < len; i++) outR[off + i] = R[off + i] + wetBlk[i] * wet;
  }
  return { L: outL, R: outR };
}

// Steve Albini 1176 "All-Buttons-In" Concrete Room Mic Smash (26.7 ms pre-delay + 20:1 FET squash)
function apply1176Room(L, R, roomIR, wet = 0.22) {
  if (!roomIR || wet <= 0) return { L, R };
  const preDelay = Math.round(0.0267 * SR);
  const n = L.length;
  const delL = new Float64Array(n), delR = new Float64Array(n);
  for (let i = preDelay; i < n; i++) {
    delL[i] = L[i - preDelay];
    delR[i] = R[i - preDelay];
  }
  const cL = new CabConvolver(16), cR = new CabConvolver(16);
  cL.loadIR(roomIR.L);
  cR.loadIR(roomIR.R);
  const rL = new Float64Array(n), rR = new Float64Array(n);
  const inBlk = new Float64Array(128), wetBlk = new Float64Array(128);
  for (let off = 0; off < n; off += 128) {
    const len = Math.min(128, n - off);
    inBlk.set(delL.subarray(off, off + len));
    cL.processBlock(inBlk, wetBlk, len);
    rL.set(wetBlk.subarray(0, len), off);
    inBlk.set(delR.subarray(off, off + len));
    cR.processBlock(inBlk, wetBlk, len);
    rR.set(wetBlk.subarray(0, len), off);
  }
  let env = 0;
  const att = Math.exp(-1 / (0.0002 * SR));
  const rel = Math.exp(-1 / (0.055 * SR));
  const outL = new Float64Array(n), outR = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const ax = Math.max(Math.abs(rL[i]), Math.abs(rR[i]));
    env = ax > env ? att * env + (1 - att) * ax : rel * env + (1 - rel) * ax;
    const gr = env > 0.032 ? Math.pow(0.032 / env, 0.92) : 1.0; // ~20:1 FET squeeze
    const wl = Math.tanh(rL[i] * gr * 3.8);
    const wr = Math.tanh(rR[i] * gr * 3.8);
    outL[i] = L[i] + wl * wet;
    outR[i] = R[i] + wr * wet;
  }
  return { L: outL, R: outR };
}

function writeWav16Stereo(filePath, L, R, sr = SR) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const lv = Math.max(-1, Math.min(1, L[i]));
    const rv = Math.max(-1, Math.min(1, R[i]));
    buf.writeInt16LE(Math.round(lv * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(rv * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

// Measure 100-250 Hz RMS in dBFS via 2-pole Butterworth bandpass
function band100to250Db(buf, startFrame, lenFrames, sr = SR) {
  const s = Math.max(0, startFrame);
  const e = Math.min(buf.length, s + lenFrames);
  if (e <= s) return -90;
  const bqHp = (freq) => {
    const w0 = 2 * Math.PI * freq / sr, c = Math.cos(w0), sn = Math.sin(w0), al = sn / (2 * 0.7071);
    const a0 = 1 + al;
    return { b0: (1 + c) / 2 / a0, b1: -(1 + c) / a0, b2: (1 + c) / 2 / a0, a1: -2 * c / a0, a2: (1 - al) / a0, z1: 0, z2: 0 };
  };
  const bqLp = (freq) => {
    const w0 = 2 * Math.PI * freq / sr, c = Math.cos(w0), sn = Math.sin(w0), al = sn / (2 * 0.7071);
    const a0 = 1 + al;
    return { b0: (1 - c) / 2 / a0, b1: (1 - c) / a0, b2: (1 - c) / 2 / a0, a1: -2 * c / a0, a2: (1 - al) / a0, z1: 0, z2: 0 };
  };
  const tick = (q, x) => { const y = q.b0 * x + q.z1; q.z1 = q.b1 * x - q.a1 * y + q.z2; q.z2 = q.b2 * x - q.a2 * y; return y; };
  const hp = bqHp(100), lp = bqLp(250);
  let sum = 0;
  for (let i = s; i < e; i++) {
    const y = tick(lp, tick(hp, buf[i]));
    sum += y * y;
  }
  return 10 * Math.log10(sum / (e - s) + 1e-12);
}

function rmsDb(buf, startFrame, lenFrames) {
  const s = Math.max(0, startFrame);
  const e = Math.min(buf.length, s + lenFrames);
  if (e <= s) return -90;
  let sum = 0;
  for (let i = s; i < e; i++) sum += buf[i] * buf[i];
  return 10 * Math.log10(sum / (e - s) + 1e-12);
}

function mkBq(type, freq, sr, q = 0.7071, gainDb = 0) {
  const f = Math.max(12, Math.min(sr * 0.46, freq));
  const w0 = 2 * Math.PI * f / sr, c = Math.cos(w0), s = Math.sin(w0);
  const A = Math.pow(10, gainDb / 40);
  const al = s / (2 * Math.max(0.1, q));
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'hp') {
    b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else if (type === 'lp') {
    b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else if (type === 'peak') {
    b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A;
  } else if (type === 'hs') {
    const sq = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) + (A - 1) * c + sq); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - sq);
    a0 = (A + 1) - (A - 1) * c + sq; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - sq;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, z1: 0, z2: 0 };
}
function tickBq(q, x) {
  const y = q.b0 * x + q.z1;
  q.z1 = q.b1 * x - q.a1 * y + q.z2;
  q.z2 = q.b2 * x - q.a2 * y;
  return y;
}

function normalizeStemLUFS(L, R, targetLufs) {
  const oL = new Float64Array(L.length);
  const oR = new Float64Array(R.length);
  oL.set(L); oR.set(R);
  const m = measure([oL, oR], SR);
  if (m.integratedLUFS != null && m.integratedLUFS > -65) {
    const gain = Math.pow(10, (targetLufs - m.integratedLUFS) / 20);
    for (let i = 0; i < oL.length; i++) { oL[i] *= gain; oR[i] *= gain; }
  }
  return { L: oL, R: oR };
}

function shapeGuitarBus(L, R, { hpfHz = 88, presDb = 1.4, mudDb = -1.6 } = {}) {
  const n = L.length;
  const oL = new Float64Array(n), oR = new Float64Array(n);
  const hpL = mkBq('hp', hpfHz, SR, 0.7071), hpR = mkBq('hp', hpfHz, SR, 0.7071);
  const mdL = mkBq('peak', 220, SR, 1.1, mudDb), mdR = mkBq('peak', 220, SR, 1.1, mudDb);
  const prL = mkBq('peak', 2800, SR, 0.9, presDb), prR = mkBq('peak', 2800, SR, 0.9, presDb);
  for (let i = 0; i < n; i++) {
    oL[i] = tickBq(prL, tickBq(mdL, tickBq(hpL, L[i])));
    oR[i] = tickBq(prR, tickBq(mdR, tickBq(hpR, R[i])));
  }
  return { L: oL, R: oR };
}

// Level match to -16.0 LUFS with 2-pass 4 ms lookahead true-peak limiter (zero hard clipping, guarantees <= -1.0 dBTP)
function levelMatchStereo(L, R, targetLufs = -16.0) {
  const n = L.length;
  const la = Math.round(0.004 * SR);
  const gNeed = new Float64Array(n);
  let ceil = 0.80; // -1.94 dBFS starting ceiling
  let m = null;

  for (let pass = 0; pass < 3; pass++) {
    const m0 = measure([L, R], SR);
    if (m0.integratedLUFS != null) {
      const gain = Math.pow(10, (targetLufs - m0.integratedLUFS) / 20);
      for (let i = 0; i < n; i++) { L[i] *= gain; R[i] *= gain; }
    }
    for (let i = 0; i < n; i++) {
      const end = Math.min(n, i + la);
      let pk = 0;
      for (let j = i; j < end; j++) {
        const a = Math.max(Math.abs(L[j]), Math.abs(R[j]));
        if (a > pk) pk = a;
      }
      gNeed[i] = pk > ceil ? ceil / pk : 1.0;
    }
    for (let i = n - 2; i >= 0; i--) {
      const back = gNeed[i + 1] + 0.006;
      if (back < gNeed[i]) gNeed[i] = back;
    }
    const relCoeff = Math.exp(-1 / (0.065 * SR));
    let gEnv = 1.0;
    for (let i = 0; i < n; i++) {
      if (gNeed[i] < gEnv) gEnv = gNeed[i];
      else gEnv = gNeed[i] + relCoeff * (gEnv - gNeed[i]);
      if (gEnv > gNeed[i]) gEnv = gNeed[i];
      L[i] *= gEnv;
      R[i] *= gEnv;
    }
    m = measure([L, R], SR);
    if (m.truePeakDBTP <= -1.06 && Math.abs((m.integratedLUFS ?? targetLufs) - targetLufs) <= 0.15) break;
    if (m.truePeakDBTP > -1.06) {
      const over = Math.pow(10, (m.truePeakDBTP - (-1.20)) / 20);
      ceil = Math.max(0.55, Math.min(0.81, ceil / over));
    }
  }
  return m;
}

// Load real Interval NAM worklet processor for Control 20.12 & Hybrid NAM benchmarks
let _namUnitClass = null;
async function createNamRunner(modelFile) {
  if (!_namUnitClass) {
    globalThis.sampleRate = SR;
    globalThis.AudioWorkletProcessor = class { constructor() { this.port = { postMessage: (v) => { this.reply = v; } }; } };
    globalThis.registerProcessor = (id, p) => { _namUnitClass = p; };
    await import(pathToFileURL(path.join(REPO_ROOT, 'rig/nam-worklet.js')).href);
  }
  const wasmBytes = fs.readFileSync(path.join(REPO_ROOT, 'rig/nam-engine.wasm'));
  const modelJson = fs.readFileSync(path.join(REPO_ROOT, 'rig', modelFile), 'utf8');
  const u = new _namUnitClass();
  const send = async (m) => { u.reply = null; await u.handleRequest(m); return u.reply; };
  await send({ type: 'init', wasmBytes });
  await send({ type: 'load-model', json: modelJson, slimSize: -1 });
  const inCh = new Float32Array(128);
  const outCh = new Float32Array(128);
  const ins = [[inCh]];
  const outs = [[outCh]];
  return {
    runBlock(inBuf, outBuf, len = 128) {
      inCh.fill(0);
      inCh.set(inBuf.subarray(0, len));
      u.process(ins, outs);
      outBuf.set(outCh.subarray(0, len), 0);
    },
    close: () => send({ type: 'destroy' }),
  };
}

// Render monophonic velocity-matched bass + multi-kit normalized drums synced to guitar stops
function buildRhythmSectionRenderers() {
  const pickMeta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'inst/pick-hd.json'), 'utf8'));
  const p0 = fs.readFileSync(path.join(DECODED_DIR, 'pick-hd-0.f32'));
  const p1 = fs.readFileSync(path.join(DECODED_DIR, 'pick-hd-1.f32'));
  const b0 = new Float32Array(p0.buffer, p0.byteOffset, p0.byteLength >> 2);
  const b1 = new Float32Array(p1.buffer, p1.byteOffset, p1.byteLength >> 2);
  const pickBuf = new Float32Array(b0.length + b1.length);
  pickBuf.set(b0, 0); pickBuf.set(b1, b0.length);
  const pickRatio = SR / (pickMeta.sr || 32000);
  const pickGain = Math.pow(10, (pickMeta.gainDb || 3) / 20);
  const pickZones = pickMeta.zones.map((z) => {
    let start = (z.part ? b0.length : 0) + Math.round(z.start * pickRatio);
    let len = Math.round(z.len * pickRatio);
    const scanMax = Math.min(len, Math.round(0.045 * SR), pickBuf.length - start);
    if (scanMax > 48 && start >= 0) {
      let pk = 0;
      for (let i = 0; i < scanMax; i++) pk = Math.max(pk, Math.abs(pickBuf[start + i]));
      const thr = pk * 0.05;
      if (thr > 1e-4) {
        let on = 0;
        for (let i = 0; i < scanMax; i++) { if (Math.abs(pickBuf[start + i]) >= thr) { on = i; break; } }
        const shift = Math.max(0, on - 24);
        if (shift > 0 && len - shift >= 64) { start += shift; len -= shift; }
      }
    }
    return { ...z, start, len };
  });

  // Load & auto-normalize every Interval drum kit ('metal', 'rock', 'vintage', 'punch')
  const LANE_TARGET = {
    K: 0.72, S: 0.86, X: 0.72,
    H: 0.30, O: 0.38, P: 0.28, R: 0.36, B: 0.40, C: 0.46,
    T: 0.65, M: 0.65, F: 0.68,
  };
  const kits = {};
  for (const kitName of ['metal', 'rock', 'vintage', 'punch']) {
    const jPath = path.join(REPO_ROOT, 'kits', `${kitName}.json`);
    const fPath = path.join(DECODED_DIR, `${kitName}-0.f32`);
    if (!fs.existsSync(jPath) || !fs.existsSync(fPath)) continue;
    const meta = JSON.parse(fs.readFileSync(jPath, 'utf8'));
    const raw = fs.readFileSync(fPath);
    const buf = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength >> 2);
    const kRatio = SR / (meta.sr || 48000);
    const zones = (meta.zones || []).map((z) => {
      let start = Math.round(z.start * kRatio);
      let len = Math.max(64, Math.min(buf.length - start, Math.round(z.len * kRatio)));
      let pk = 0;
      const scanMax = Math.min(len, 12000);
      for (let i = 0; i < scanMax; i++) pk = Math.max(pk, Math.abs(buf[start + i]));
      // Auto-trim leading silence before transient (>= 6% peak) with 12-sample safety pre-roll
      if (pk > 1e-4) {
        let on = 0;
        for (let i = 0; i < Math.min(len, 2400); i++) {
          if (Math.abs(buf[start + i]) >= pk * 0.06) { on = i; break; }
        }
        const sh = Math.max(0, on - 12);
        if (sh > 0 && len - sh >= 64) { start += sh; len -= sh; }
      }
      return { ...z, start, len, pk };
    });
    // Per-lane gain calibration so cymbals & snares sit evenly with Kick across every kit
    const laneNorm = {};
    for (const lane of Object.keys(LANE_TARGET)) {
      const cands = zones.filter((z) => z.lane === lane).sort((a, b) => (b.v ?? 0) - (a.v ?? 0));
      if (!cands.length) continue;
      const top = cands.slice(0, Math.min(4, cands.length));
      const avgPk = top.reduce((s, z) => s + z.pk, 0) / top.length;
      laneNorm[lane] = LANE_TARGET[lane] / Math.max(0.015, avgPk);
    }
    kits[kitName] = { buf, zones, laneNorm };
  }
  const rigs = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'rig/rigs.json'), 'utf8')).rigs;

  return function renderBacking(bassEvents, drumEvents, totalFrames, kitName = 'metal') {
    // 1. Monophonic Pick Bass with velocity matching + 6 ms voice-steal crossfade -> Parallax + Pocket EQ
    const bassDry = new Float64Array(totalFrames);
    let bassRng = 4421;
    const rand = () => { bassRng = (bassRng * 1664525 + 1013904223) >>> 0; return bassRng / 4294967296; };
    const sortedBass = bassEvents.slice().sort((a, b) => a.t - b.t);
    const stealFade = Math.round(0.006 * SR);

    for (let bi = 0; bi < sortedBass.length; bi++) {
      const ev = sortedBass[bi];
      const midi = ev.midi;
      const vel = ev.vel ?? 0.85;
      let best = pickZones[0], minScore = 1e9;
      const pool = [];
      for (const z of pickZones) {
        const sc = Math.abs(z.root - midi) * 2.5 + Math.abs((z.v ?? 0.85) - vel);
        if (sc < minScore - 0.12) { minScore = sc; pool.length = 0; pool.push(z); }
        else if (sc <= minScore + 0.12) pool.push(z);
      }
      best = pool[Math.floor(rand() * pool.length)];
      const rate = Math.pow(2, (midi - best.root + (best.tune || 0) / 100) / 12);
      const startF = Math.round(ev.t * SR);
      const nextStartF = bi + 1 < sortedBass.length ? Math.round(sortedBass[bi + 1].t * SR) : totalFrames;
      const rawDurF = Math.round((ev.dur ?? 0.25) * SR);
      const durF = Math.min(rawDurF, Math.max(48, nextStartF - startF));
      const relF = Math.min(stealFade, Math.round(0.012 * SR));
      const g = pickGain * (0.62 + 0.38 * vel);
      for (let i = 0; i < durF + relF && startF + i < totalFrames; i++) {
        const pos = best.start + i * rate;
        const idx = pos | 0;
        if (idx + 1 >= pickBuf.length || i * rate >= best.len) break;
        const frac = pos - idx;
        const s = pickBuf[idx] * (1 - frac) + pickBuf[idx + 1] * frac;
        let env = 1;
        if (i < 48) env = i / 48;
        else if (i >= durF) env = 0.5 + 0.5 * Math.cos(Math.PI * (i - durF) / relF);
        bassDry[startF + i] += s * g * env;
      }
    }

    const bassDsp = new RigDSP(SR, 'full');
    bassDsp.loadRig(rigs.parallax_modern_bass);
    const bassOut = new Float64Array(totalFrames);
    const tmpIn = new Float32Array(128), tmpOut = new Float32Array(128);
    const bHpf = mkBq('hp', 36, SR, 0.7071);
    const bMud = mkBq('peak', 230, SR, 1.0, -2.5);
    let subLp = 0, clankLp = 0;
    const subC = 1 - Math.exp(-2 * Math.PI * 145 / SR);
    const clankC = 1 - Math.exp(-2 * Math.PI * 740 / SR);
    for (let off = 0; off < totalFrames; off += 128) {
      const len = Math.min(128, totalFrames - off);
      tmpIn.fill(0);
      for (let i = 0; i < len; i++) tmpIn[i] = bassDry[off + i] * 0.72;
      bassDsp.processBlock(tmpIn, null, tmpOut, null);
      for (let i = 0; i < len; i++) {
        const s = tickBq(bMud, tickBq(bHpf, tmpOut[i]));
        subLp += subC * (s - subLp);
        clankLp += clankC * (s - clankLp);
        const midClank = Math.tanh((s - clankLp) * 2.6) * 0.44;
        const lowMid = clankLp - subLp;
        bassOut[off + i] = (subLp * 0.96 + lowMid * 0.76 + midClank) * 0.68;
      }
    }

    // 2. Normalized Multi-Kit Drums + Stereo Placement + Drum Bus Sculpting
    const kit = kits[kitName] || kits.metal || kits.punch || Object.values(kits)[0];
    const drumsL = new Float64Array(totalFrames);
    const drumsR = new Float64Array(totalFrames);
    const kickTrig = new Float64Array(totalFrames);
    const laneLast = new Map();
    let crashFlip = 0;
    for (const ev of drumEvents) {
      const cand = kit.zones.filter((z) => z.lane === ev.lane);
      if (!cand.length) continue;
      const v = ev.vel ?? 0.9;
      cand.sort((a, b) => Math.abs(a.v - v) - Math.abs(b.v - v));
      const top = cand.slice(0, Math.min(4, cand.length));
      const last = laneLast.get(ev.lane);
      const avail = top.length > 1 ? top.filter((z) => z.start !== last) : top;
      const z = avail[Math.floor(rand() * avail.length)];
      laneLast.set(ev.lane, z.start);

      const startF = Math.round(ev.t * SR);
      if (ev.lane === 'K' && startF >= 0 && startF < totalFrames) {
        kickTrig[startF] = Math.max(kickTrig[startF], v);
      }
      const baseNorm = kit.laneNorm[ev.lane] ?? 1.0;
      const gain = baseNorm * (0.55 + 0.45 * v);
      let pan = 0;
      if (ev.lane === 'H' || ev.lane === 'O' || ev.lane === 'P') pan = -0.28;
      else if (ev.lane === 'R' || ev.lane === 'B') pan = 0.30;
      else if (ev.lane === 'C') { pan = crashFlip++ % 2 === 0 ? -0.42 : 0.42; }
      else if (ev.lane === 'T') pan = -0.24;
      else if (ev.lane === 'M') pan = 0.10;
      else if (ev.lane === 'F') pan = 0.35;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25) * gain;
      const gR = Math.sin((pan + 1) * Math.PI * 0.25) * gain;
      for (let i = 0; i < z.len && startF + i < totalFrames; i++) {
        const s = kit.buf[z.start + i];
        let env = 1;
        if (i < 16) env = i / 16;
        else if (i > z.len - 240) env = (z.len - i) / 240;
        drumsL[startF + i] += s * gL * env;
        drumsR[startF + i] += s * gR * env;
      }
    }

    // Drum bus EQ sculpting (kick weight, boxy dip, snare crack, overhead air)
    const dHpL = mkBq('hp', 34, SR, 0.7071), dHpR = mkBq('hp', 34, SR, 0.7071);
    const dKkL = mkBq('peak', 64, SR, 1.1, 1.5), dKkR = mkBq('peak', 64, SR, 1.1, 1.5);
    const dBxL = mkBq('peak', 360, SR, 1.0, -2.4), dBxR = mkBq('peak', 360, SR, 1.0, -2.4);
    const dCrL = mkBq('peak', 3200, SR, 0.9, 2.4), dCrR = mkBq('peak', 3200, SR, 0.9, 2.4);
    const dAiL = mkBq('hs', 8500, SR, 0.7071, 2.2), dAiR = mkBq('hs', 8500, SR, 0.7071, 2.2);
    for (let i = 0; i < totalFrames; i++) {
      const l = tickBq(dAiL, tickBq(dCrL, tickBq(dBxL, tickBq(dKkL, tickBq(dHpL, drumsL[i])))));
      const r = tickBq(dAiR, tickBq(dCrR, tickBq(dBxR, tickBq(dKkR, tickBq(dHpR, drumsR[i])))));
      drumsL[i] = 1.2 * Math.tanh(l / 1.2);
      drumsR[i] = 1.2 * Math.tanh(r / 1.2);
    }

    return { bassOut, drumsL, drumsR, kickTrig };
  };
}

// Build 5 distinct metal subgenre scores with expressive playing articulations
function buildScores() {
  // 1. Djent / Modern Metal Strict Integer 16th-Note Groove in Drop B1 (120 BPM, B5/C5/D5/G5/F#5 + Beat-3 Halftime Snare)
  const djentBpm = 120;
  const djent16 = 60 / djentBpm / 4;
  const djentGtr = [];
  const djentBass = [];
  const djentDrums = [];
  const barsDjent = 4;
  const djentBars = [
    [
      { s: 0, n: [35, 42], art: 'open', dur: 1.05, v: 1.00, dir: 'down' },
      { s: 1, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 2, n: [35], art: 'tight_mute', dur: 0.52, v: 0.94, dir: 'down', stop: true }, // clean Bar-0 rest on steps 3..4
      { s: 5, n: [35], art: 'tight_mute', dur: 1.05, v: 0.86, dir: 'down' },
      { s: 6, n: [36, 43], art: 'half_mute', dur: 2.05, v: 0.98, dir: 'down', palmLift: true },
      { s: 8, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 10, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 11, n: [35], art: 'tight_mute', dur: 1.05, v: 0.92, dir: 'up' },
      { s: 12, n: [38, 45], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 14, n: [36, 43], art: 'half_mute', dur: 2.05, v: 0.95, dir: 'down', slideFrom: 38, slideMs: 60 },
    ],
    [
      { s: 0, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 2, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 3, n: [35], art: 'tight_mute', dur: 1.05, v: 0.90, dir: 'up' },
      { s: 4, n: [35], art: 'tight_mute', dur: 1.05, v: 0.82, dir: 'down' },
      { s: 5, n: [35], art: 'tight_mute', dur: 1.05, v: 0.92, dir: 'up' },
      { s: 6, n: [36, 43], art: 'half_mute', dur: 2.05, v: 0.98, dir: 'down', palmLift: true },
      { s: 8, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 10, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 11, n: [35], art: 'tight_mute', dur: 1.05, v: 0.92, dir: 'up' },
      { s: 12, n: [43, 50], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 14, n: [42, 49], art: 'open', dur: 2.05, v: 0.98, dir: 'down', slideFrom: 43, slideMs: 55 },
    ],
    [
      // Syncopated 3+3+2 groove locked on integer 16ths
      { s: 0, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 2, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 3, n: [35, 42], art: 'open', dur: 2.05, v: 0.98, dir: 'down' },
      { s: 5, n: [35], art: 'tight_mute', dur: 1.05, v: 0.84, dir: 'up' },
      { s: 6, n: [36, 43], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 8, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 10, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 11, n: [35], art: 'tight_mute', dur: 1.05, v: 0.92, dir: 'up' },
      { s: 12, n: [38, 45], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 14, n: [36, 43], art: 'open', dur: 2.05, v: 0.96, dir: 'down' },
    ],
    [
      { s: 0, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 2, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 3, n: [35], art: 'tight_mute', dur: 1.05, v: 0.90, dir: 'up' },
      { s: 4, n: [43, 50], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 6, n: [42, 49], art: 'open', dur: 2.05, v: 0.98, dir: 'down' },
      { s: 8, n: [35, 42], art: 'open', dur: 2.05, v: 1.00, dir: 'down' },
      { s: 10, n: [35], art: 'tight_mute', dur: 1.05, v: 0.78, dir: 'down' },
      { s: 11, n: [35], art: 'tight_mute', dur: 1.05, v: 0.92, dir: 'up' },
      { s: 12, n: [35, 42, 47], art: 'open', dur: 4.5, v: 1.00, dir: 'down', stop: true },
    ],
  ];
  for (let bar = 0; bar < barsDjent; bar++) {
    const t0 = bar * 16 * djent16;
    const isDrop = bar >= 2;
    const isTurn = bar === barsDjent - 1;
    const pattern = djentBars[bar];
    for (const p of pattern) {
      const t = t0 + p.s * djent16;
      const durSec = p.dur * djent16;
      djentGtr.push({
        t, notes: p.n, dur: durSec, art: p.art, vel: p.v, dir: p.dir,
        stop: !!p.stop, palmLift: !!p.palmLift,
        slideFrom: p.slideFrom || 0, slideMs: p.slideMs || 60,
      });
      djentBass.push({ t, midi: p.n[0] - 12, dur: p.stop ? durSec : durSec * 1.04, vel: p.v });
      djentDrums.push({ t, lane: 'K', vel: p.v });
    }
    // Head-nodding halftime metal kit: quarter China on 0/4/8/12 + hat bounce on 2/6/10/14 + Beat-3 snare bomb
    for (let q = 0; q < 4; q++) {
      djentDrums.push({ t: t0 + q * 4 * djent16, lane: 'C', vel: q === 0 ? 0.92 : 0.78 });
      djentDrums.push({ t: t0 + (q * 4 + 2) * djent16, lane: isDrop ? 'O' : 'H', vel: 0.74 });
    }
    djentDrums.push({ t: t0 + 8 * djent16, lane: 'S', vel: 1.00 });
    if (bar === 1 || bar === 3) djentDrums.push({ t: t0 + 14 * djent16, lane: 'S', vel: 0.80 });
    if (isTurn) {
      djentDrums.push({ t: t0 + 13 * djent16, lane: 'T', vel: 0.85 });
      djentDrums.push({ t: t0 + 14 * djent16, lane: 'M', vel: 0.90 });
      djentDrums.push({ t: t0 + 15 * djent16, lane: 'F', vel: 0.94 });
    }
  }

  // 2. '80s Thrash Gallop in E2 (seamless connected pocket + driving open hats/crashes)
  const thrashBpm = 176;
  const thrash16 = 60 / thrashBpm / 4;
  const thrashGtr = [], thrashBass = [], thrashDrums = [];
  const thrashChords = [[40, 47], [43, 50], [42, 49], [41, 48]];
  for (let bar = 0; bar < 4; bar++) {
    const t0 = bar * 16 * thrash16;
    const ch = thrashChords[bar % 4];
    const prevRoot = bar === 0 ? 0 : thrashChords[(bar - 1) % 4][0];
    for (let b = 0; b < 4; b++) {
      const bt = t0 + b * 4 * thrash16;
      if (b < 3) {
        thrashGtr.push({ t: bt, notes: [40], dur: thrash16 * 2.18, art: 'half_mute', vel: 1.00, dir: 'down' });
        thrashGtr.push({ t: bt + 2 * thrash16, notes: [40], dur: thrash16 * 1.18, art: 'tight_mute', vel: 0.62, dir: 'down' });
        thrashGtr.push({ t: bt + 3 * thrash16, notes: [40], dur: thrash16 * 1.18, art: 'tight_mute', vel: 0.78, dir: 'up' });
        thrashBass.push({ t: bt, midi: 28, dur: thrash16 * 2.08, vel: 0.92 });
        thrashBass.push({ t: bt + 2 * thrash16, midi: 28, dur: thrash16 * 2.05, vel: 0.84 });
      } else {
        thrashGtr.push({
          t: bt, notes: ch, dur: thrash16 * 4.18, art: 'open', vel: 1.00, dir: 'down',
          palmLift: true, slideFrom: prevRoot && prevRoot !== ch[0] ? prevRoot : 0, slideMs: 55,
        });
        thrashBass.push({ t: bt, midi: ch[0] - 12, dur: thrash16 * 4.12, vel: 0.94 });
      }
      thrashDrums.push({ t: bt, lane: 'K', vel: 0.92 });
      thrashDrums.push({ t: bt + 2 * thrash16, lane: 'K', vel: 0.78 });
      thrashDrums.push({ t: bt, lane: b === 0 ? 'C' : 'O', vel: 0.82 });
      thrashDrums.push({ t: bt + 2 * thrash16, lane: 'O', vel: 0.72 });
      if (b === 1 || b === 3) thrashDrums.push({ t: bt, lane: 'S', vel: 0.98 });
      else thrashDrums.push({ t: bt + 2 * thrash16, lane: 'S', vel: 0.90 });
    }
  }

  // 3. Melodeath / Metalcore 5150 (D2 pedal + Swedish harmonized 3rds/5ths + connected pulls)
  const meloBpm = 148;
  const melo8 = 60 / meloBpm / 2;
  const meloGtr = [], meloBass = [], meloDrums = [];
  const meloRiff = [38, 38, 45, 38, 46, 38, 45, 43, 38, 38, 48, 38, 50, 48, 46, 45];
  for (let bar = 0; bar < 4; bar++) {
    const t0 = bar * 8 * melo8;
    for (let s = 0; s < 8; s++) {
      const idx = (bar * 8 + s) % meloRiff.length;
      const m = meloRiff[idx];
      const isPedal = m === 38;
      const isPullOff = !isPedal && (s === 6 || s === 7);
      const t = t0 + s * melo8;
      meloGtr.push({
        t,
        notes: isPedal ? [38] : [m, m + (s % 4 === 2 ? 4 : 7)],
        dur: melo8 * 1.16,
        art: isPedal ? 'tight_mute' : 'open',
        vel: isPedal ? (s % 2 === 0 ? 0.90 : 0.76) : 0.96,
        dir: s % 2 === 0 ? 'down' : 'up',
        legato: isPullOff,
        palmLift: !isPedal && s === 2,
      });
      meloBass.push({ t, midi: m - 12, dur: melo8 * 1.05, vel: 0.88 });
      meloDrums.push({ t, lane: 'K', vel: 0.90 });
      meloDrums.push({ t, lane: (s === 0 && bar % 2 === 0) ? 'C' : s % 2 === 0 ? 'O' : 'H', vel: 0.78 });
      if (s === 2 || s === 6) meloDrums.push({ t, lane: 'S', vel: 0.96 });
    }
  }

  // 4. Doom / Sludge Wall (slow crushing open rings, fret slides, heavy bends & palm-lifts)
  const doomBpm = 72;
  const doom4 = 60 / doomBpm;
  const doomGtr = [], doomBass = [], doomDrums = [];
  const doomProg = [
    { t: 0, n: [35, 42, 47], dur: 1.55, art: 'open', v: 0.98, slideFrom: 33, slideMs: 115 },
    { t: 2, n: [35, 42], dur: 0.45, art: 'half_mute', v: 0.86 },
    { t: 2.5, n: [38, 45, 50], dur: 1.30, art: 'open', v: 0.96, palmLift: true, vibrato: { depthCents: 22, rateHz: 4.5, delayMs: 220 } },
    { t: 4, n: [37, 44, 49], dur: 1.55, art: 'open', v: 0.97, bendCents: 85, bendDelayMs: 240, bendMs: 260 },
    { t: 6, n: [36, 43, 48], dur: 0.70, art: 'open', v: 0.95, slideFrom: 37, slideMs: 90 },
    { t: 7, n: [35, 42], dur: 0.75, art: 'half_mute', v: 0.90, stop: true },
  ];
  for (const p of doomProg) {
    doomGtr.push({
      t: p.t * doom4, notes: p.n, dur: p.dur * doom4, art: p.art, vel: p.v, dir: 'down',
      stop: !!p.stop, palmLift: !!p.palmLift,
      slideFrom: p.slideFrom || 0, slideMs: p.slideMs || 95,
      bendCents: p.bendCents || 0, bendDelayMs: p.bendDelayMs || 160, bendMs: p.bendMs || 220,
      vibrato: p.vibrato || null,
    });
    doomBass.push({ t: p.t * doom4, midi: p.n[0] - 12, dur: p.dur * doom4, vel: p.v });
    doomDrums.push({ t: p.t * doom4, lane: 'K', vel: 0.95 });
    doomDrums.push({ t: p.t * doom4, lane: 'C', vel: 0.85 });
  }
  for (let b = 0; b < 8; b++) {
    if (b === 2 || b === 6) doomDrums.push({ t: b * doom4, lane: 'S', vel: 0.98 });
    doomDrums.push({ t: b * doom4, lane: b % 4 === 0 ? 'C' : 'R', vel: 0.78 });
    doomDrums.push({ t: (b + 0.5) * doom4, lane: 'O', vel: 0.62 });
  }
  doomDrums.push({ t: 7.5 * doom4, lane: 'M', vel: 0.84 });
  doomDrums.push({ t: 7.75 * doom4, lane: 'F', vel: 0.88 });

  // 5. E-Minor Prog Metal Rhythm (120 BPM, Em -> C -> D -> Bm) locked harmonically under the E-minor Solo Lead
  const pmBpm = 120;
  const pm8 = 60 / pmBpm / 2;
  const pmGtr = [], pmBass = [], pmDrums = [];
  const pmChords = [[40, 47], [36, 43], [38, 45], [35, 42]]; // E5, C5, D5, B5
  for (let bar = 0; bar < 4; bar++) {
    const t0 = bar * 8 * pm8;
    const ch = pmChords[bar % 4];
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * pm8;
      const isChord = s === 0 || s === 4 || s === 6;
      pmGtr.push({
        t,
        notes: isChord ? ch : [40],
        dur: pm8 * (isChord ? 1.85 : 1.15),
        art: isChord ? 'open' : 'tight_mute',
        vel: isChord ? 0.94 : (s % 2 === 0 ? 0.84 : 0.70),
        dir: s % 2 === 0 ? 'down' : 'up',
      });
      pmBass.push({ t, midi: (isChord ? ch[0] : 40) - 12, dur: pm8 * 1.10, vel: isChord ? 0.92 : 0.80 });
      if (s === 0 || s === 3 || s === 4) pmDrums.push({ t, lane: 'K', vel: 0.90 });
      if (s === 2 || s === 6) pmDrums.push({ t, lane: 'S', vel: 0.96 });
      pmDrums.push({ t, lane: s === 0 ? 'C' : (s % 2 === 0 ? 'R' : 'H'), vel: 0.72 });
    }
  }
  const leadNotes = [
    { t: 0.25, notes: [64], dur: 0.56, art: 'open', vel: 0.92, slideFrom: 62, slideMs: 85, vibrato: { depthCents: 28, rateHz: 5.2, delayMs: 130 } },
    { t: 0.85, notes: [66], dur: 0.34, art: 'open', vel: 0.86, legato: true },
    { t: 1.25, notes: [67], dur: 0.68, art: 'open', vel: 0.95, bendCents: 200, bendDelayMs: 65, bendMs: 185, vibrato: { depthCents: 34, rateHz: 5.5, delayMs: 260 } },
    { t: 2.00, notes: [71], dur: 0.90, art: 'open', vel: 0.97, vibrato: { depthCents: 40, rateHz: 5.4, delayMs: 110 } },
    { t: 3.00, notes: [69], dur: 0.40, art: 'open', vel: 0.88 },
    { t: 3.42, notes: [67], dur: 0.40, art: 'open', vel: 0.84, legato: true },
    { t: 3.84, notes: [66], dur: 0.44, art: 'open', vel: 0.82, legato: true },
    { t: 4.30, notes: [64], dur: 0.42, art: 'open', vel: 0.86, legato: true },
    { t: 4.78, notes: [62], dur: 0.92, art: 'open', vel: 0.94, slideFrom: 64, slideMs: 70, vibrato: { depthCents: 32, rateHz: 5.2, delayMs: 150 } },
    { t: 5.82, notes: [64], dur: 1.42, art: 'open', vel: 0.98, bendCents: 100, bendDelayMs: 55, bendMs: 120, vibrato: { depthCents: 42, rateHz: 5.6, delayMs: 210 }, stop: true },
  ];

  // 6. 1970s Prog Rock in 7/8 (112 BPM, 2+2+3): tight clean L chordal strata + R in-tune Strat arp + Gilmour fuzz Echorec lead
  const progBpm = 112;
  const prog8 = 60 / progBpm / 2;
  const progGtrL = [], progGtrR = [], progLead = [], progBass = [], progDrums = [];
  const progBars = [
    { pad: [52, 59], arp: [55, 59, 62, 66, 62, 59, 55], bass: [40, 47, 40] }, // Em9 (in E3..F#4 sweet spot)
    { pad: [48, 55], arp: [52, 55, 59, 64, 59, 55, 52], bass: [36, 43, 36] }, // Cmaj7
    { pad: [50, 57], arp: [54, 57, 62, 66, 62, 57, 54], bass: [38, 45, 38] }, // D6
    { pad: [47, 54], arp: [51, 54, 59, 63, 59, 54, 51], bass: [35, 42, 35] }, // B5/maj7 color
  ];
  for (let bar = 0; bar < progBars.length; bar++) {
    const t0 = bar * 7 * prog8;
    const ch = progBars[bar];
    // Left rhythm: sustained clean chordal anchor on beat 1 (len 4 eighths) & beat 5 (len 3 eighths)
    progGtrL.push({ t: t0, notes: ch.pad, dur: prog8 * 3.85, art: 'open', vel: 0.86, dir: 'down' });
    progGtrL.push({ t: t0 + 4 * prog8, notes: ch.pad, dur: prog8 * 2.85, art: 'open', vel: 0.82, dir: 'down' });
    // Right rhythm: distinct crystal-clear Strat 7/8 arpeggio with no off-tempo delay blur
    for (let s = 0; s < 7; s++) {
      const t = t0 + s * prog8;
      progGtrR.push({
        t,
        notes: [ch.arp[s]],
        dur: prog8 * (s === 6 ? 1.25 : 2.2),
        art: 'open',
        vel: s === 0 ? 0.88 : (s === 2 || s === 4 ? 0.80 : 0.72),
        dir: s % 2 === 0 ? 'down' : 'up',
      });
      progDrums.push({ t, lane: s === 0 ? 'C' : (s === 2 || s === 4 ? 'R' : 'H'), vel: s === 0 ? 0.82 : 0.68 });
    }
    progBass.push({ t: t0, midi: ch.bass[0] - 12, dur: prog8 * 2.0, vel: 0.86 });
    progBass.push({ t: t0 + 2 * prog8, midi: ch.bass[1] - 12, dur: prog8 * 2.0, vel: 0.80 });
    progBass.push({ t: t0 + 4 * prog8, midi: ch.bass[2] - 12, dur: prog8 * 3.0, vel: 0.84 });
    progDrums.push({ t: t0, lane: 'K', vel: 0.88 });
    progDrums.push({ t: t0 + 2 * prog8, lane: 'S', vel: 0.86 });
    progDrums.push({ t: t0 + 4 * prog8, lane: 'K', vel: 0.82 });
    progDrums.push({ t: t0 + 5 * prog8, lane: 'S', vel: 0.84 });
    if (bar === 3) progDrums.push({ t: t0 + 6 * prog8, lane: 'T', vel: 0.82 });
  }
  const bLen7 = 7 * prog8;
  progLead.push(
    { t: 0.12, notes: [71], dur: bLen7 * 0.62, art: 'open', vel: 0.86, swellMs: 240, vibrato: { depthCents: 26, rateHz: 4.8, delayMs: 260 } },
    { t: bLen7 * 0.70, notes: [74], dur: bLen7 * 0.34, art: 'open', vel: 0.88, slideFrom: 71, slideMs: 110 },
    { t: bLen7 * 1.02, notes: [76], dur: bLen7 * 0.56, art: 'open', vel: 0.94, preBendCents: 200, bendDelayMs: 95, bendMs: 250, vibrato: { depthCents: 30, rateHz: 5.0, delayMs: 320 } },
    { t: bLen7 * 1.56, notes: [74], dur: bLen7 * 0.26, art: 'open', vel: 0.80, legato: true },
    { t: bLen7 * 1.80, notes: [71], dur: bLen7 * 0.26, art: 'open', vel: 0.78, legato: true },
    { t: bLen7 * 2.04, notes: [78], dur: bLen7 * 0.62, art: 'open', vel: 0.95, bendCents: 200, bendDelayMs: 75, bendMs: 220, vibrato: { depthCents: 34, rateHz: 5.2, delayMs: 260 } },
    { t: bLen7 * 2.66, notes: [79], dur: bLen7 * 0.40, art: 'open', vel: 0.90 },
    { t: bLen7 * 3.04, notes: [76], dur: bLen7 * 1.05, art: 'open', vel: 0.96, feedback: true, vibrato: { depthCents: 36, rateHz: 5.0, delayMs: 240 }, stop: true }
  );

  // 7. 1980s Punk / Hardcore (194 BPM all-downstroke urgency + dead-strum slashes + octave lead R + 1176 room)
  const punkBpm = 194;
  const punk8 = 60 / punkBpm / 2;
  const punkGtrL = [], punkGtrR = [], punkBass = [], punkDrums = [];
  const punkChords = [[45, 52], [41, 48], [48, 55], [43, 50]]; // A5 -> F5 -> C5 -> G5
  const punkOct = [[57, 69], [53, 65], [60, 72], [55, 67]];
  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 8 * punk8;
    const ch = punkChords[Math.floor(bar / 2) % 4];
    const oct = punkOct[Math.floor(bar / 2) % 4];
    const isOctSection = bar >= 4;
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * punk8;
      const isSlash = (bar % 2 === 1) && (s === 6 || s === 7);
      const isFinalHold = (bar === 7 && s === 4);
      if (bar === 7 && s > 4) continue;
      punkGtrL.push({
        t,
        notes: ch,
        dur: isFinalHold ? punk8 * 4.2 : (isSlash ? punk8 * 0.85 : punk8 * 1.18),
        art: isSlash ? 'choke' : 'open',
        vel: isSlash ? 0.78 : (s % 2 === 0 ? 0.98 : 0.88),
        dir: 'down',
        deadStrum: isSlash,
        stop: isFinalHold,
      });
      if (isOctSection && !isFinalHold) {
        punkGtrR.push({
          t,
          notes: oct,
          dur: punk8 * 1.18,
          art: 'open',
          vel: s % 2 === 0 ? 0.96 : 0.88,
          dir: 'down',
          slideFrom: (s === 0 && bar % 2 === 0 && bar > 4) ? punkOct[Math.floor((bar - 2) / 2)][0] : 0,
          slideMs: 48,
        });
      } else {
        punkGtrR.push({
          t,
          notes: ch,
          dur: isFinalHold ? punk8 * 4.2 : punk8 * 1.18,
          art: 'open',
          vel: s % 2 === 0 ? 0.96 : 0.86,
          dir: 'down',
          feedback: isFinalHold,
          stop: isFinalHold,
        });
      }
      punkBass.push({ t, midi: ch[0] - 12, dur: isFinalHold ? punk8 * 3.8 : punk8 * 1.08, vel: 0.92 });
      if (s === 0 || s === 3 || s === 4 || (bar % 2 === 1 && s === 7 && !isFinalHold)) punkDrums.push({ t, lane: 'K', vel: 0.95 });
      if (s === 2 || s === 6 || (isSlash && s === 7)) punkDrums.push({ t, lane: 'S', vel: 0.98 });
      punkDrums.push({ t, lane: (s === 0 || isFinalHold) ? 'C' : 'O', vel: 0.85 });
    }
  }

  return {
    djent: { gtr: djentGtr, bass: djentBass, drums: djentDrums, durSec: barsDjent * 16 * djent16 + 0.8, bpm: djentBpm, stopWindow: [djent16 * 3.55, djent16 * 4.55] },
    thrash: { gtr: thrashGtr, bass: thrashBass, drums: thrashDrums, durSec: 4 * 16 * thrash16 + 0.8, bpm: thrashBpm },
    melodeath: { gtr: meloGtr, bass: meloBass, drums: meloDrums, durSec: 4 * 8 * melo8 + 0.8, bpm: meloBpm },
    doom: { gtr: doomGtr, bass: doomBass, drums: doomDrums, durSec: 8 * doom4 + 0.9, bpm: doomBpm },
    progLead: { gtr: pmGtr, bass: pmBass, drums: pmDrums, lead: leadNotes, durSec: 4 * 8 * pm8 + 1.4, bpm: pmBpm },
    prog70s: { gtr: progGtrL, gtrR: progGtrR, bass: progBass, drums: progDrums, lead: progLead, durSec: 4 * 7 * prog8 + 1.5, bpm: progBpm },
    punk80s: { gtr: punkGtrL, gtrR: punkGtrR, bass: punkBass, drums: punkDrums, durSec: 8 * 8 * punk8 + 1.1, bpm: punkBpm },
  };
}

function stereoPanPair(rawL, rawR, width = 0.65) {
  // Equal-power double-track panning (width=0.65 => ~7.6 dB L/R separation, monoDelta ~ -0.7 LU)
  const theta = (1 - width) * 0.25 * Math.PI;
  const gMain = Math.cos(theta);
  const gBleed = Math.sin(theta);
  const n = rawL.length;
  const L = new Float64Array(n);
  const R = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    L[i] = rawL[i] * gMain + rawR[i] * gBleed;
    R[i] = rawR[i] * gMain + rawL[i] * gBleed;
  }
  return { L, R };
}

function renderWithRig(dryL, dryR, presetId, { presetR = null, namL = null, namR = null, customIRs = {}, width = 0.65, roomIR = null, roomWet = 0.075 } = {}) {
  const n = dryL.length;
  const chL = new MetalRigChannel(SR, presetId);
  const chR = new MetalRigChannel(SR, presetR || presetId);
  for (const [k, s] of Object.entries(customIRs)) {
    chL.registerIR(k, s);
    chR.registerIR(k, s);
  }
  const outL = new Float64Array(n);
  const outR = new Float64Array(n);
  chL.processBlock(dryL, outL, null, namL ? (a, b, len) => namL.runBlock(a, b, len) : null);
  chR.processBlock(dryR, outR, null, namR ? (a, b, len) => namR.runBlock(a, b, len) : null);
  // Preserve stereo Binson Echorec / EMT Plate spread if rig time effects produced wide stereo
  const hasStereoTime = chL.time.eOn || chL.time.dlOn || chL.time.rvOn;
  let L, R;
  if (hasStereoTime && width < 0.72) {
    const oLL = new Float64Array(n), oLR = new Float64Array(n), oRL = new Float64Array(n), oRR = new Float64Array(n);
    chL.reset(); chR.reset();
    chL.processBlock(dryL, oLL, oLR, namL ? (a, b, len) => namL.runBlock(a, b, len) : null);
    chR.processBlock(dryR, oRL, oRR, namR ? (a, b, len) => namR.runBlock(a, b, len) : null);
    L = new Float64Array(n); R = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      L[i] = oLL[i] * 0.72 + oRL[i] * 0.28;
      R[i] = oRR[i] * 0.72 + oLR[i] * 0.28;
    }
  } else {
    const panned = stereoPanPair(outL, outR, width);
    L = panned.L; R = panned.R;
  }
  return roomIR ? applyRoomAir(L, R, roomIR, roomWet) : { L, R };
}

// Quad-Track Modern Metal Wall (Tight 1.5ms pocket SLO/Herbert inner + Outer 121/DV77 + Center Crunch on open power chords)
async function renderQuadMetal(bank, rhythmEvents, totalFrames, { customIRs = {}, roomIR = null, style = 'djent' } = {}) {
  const perfIn = renderMetalPerformance({ bank, rhythmEvents, totalFrames, sr: SR, style, seedL: 1111, seedR: 2222, humanizeMs: 1.5 });
  const perfOut = renderMetalPerformance({ bank, rhythmEvents, totalFrames, sr: SR, style, seedL: 3333, seedR: 4444, humanizeMs: 1.9 });
  // Center crunch only fires on heavy open power chords / pinches so palm mutes never phase-smear
  const centerEvents = rhythmEvents.filter((e) => e.art === 'open' && (e.vel ?? 0.85) >= 0.96 && Array.isArray(e.notes) && e.notes.length >= 2);
  const gC = renderMetalPerformance({ bank, rhythmEvents: centerEvents, totalFrames, sr: SR, style, roleL: 'rhythmR', seedL: 5555, seedR: 6666, humanizeMs: 1.4 });

  const namInL = await createNamRunner('volum-slo.json');
  const namInR = await createNamRunner('volum-herbert.json');
  const inner = renderWithRig(perfIn.dryL, perfIn.dryR, 'nam_hybrid_djent', { namL: namInL, namR: namInR, customIRs, width: 0.62, roomIR: null });
  await namInL.close(); await namInR.close();

  const namOutL = await createNamRunner('volum-slo.json');
  const namOutR = await createNamRunner('volum-slo.json');
  const outer = renderWithRig(perfOut.dryL, perfOut.dryR, 'nam_quad_outer_djent', { namL: namOutL, namR: namOutR, customIRs, width: 0.86, roomIR: null });
  await namOutL.close(); await namOutR.close();

  const namC = await createNamRunner('volum-2203.json');
  const chC = new MetalRigChannel(SR, 'nam_thrash_2203');
  for (const [k, s] of Object.entries(customIRs)) chC.registerIR(k, s);
  const center = new Float64Array(totalFrames);
  chC.processBlock(gC.dryL, center, null, (a, b, len) => namC.runBlock(a, b, len));
  await namC.close();

  const L = new Float64Array(totalFrames), R = new Float64Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    L[i] = inner.L[i] * 0.78 + outer.L[i] * 0.34 + center[i] * 0.16;
    R[i] = inner.R[i] * 0.78 + outer.R[i] * 0.34 + center[i] * 0.16;
  }
  return roomIR ? applyRoomAir(L, R, roomIR, 0.068) : { L, R };
}

function renderControl2012(dryL, dryR, namL, namR, rigs, width = 0.65) {
  const n = dryL.length;
  const fxL = new RigDSP(SR, 'full');
  const fxR = new RigDSP(SR, 'full');
  const preset = rigs['8_string_djent'] || rigs.modern_high_gain;
  fxL.loadRig(preset);
  fxR.loadRig(preset);
  const preL = new Float32Array(128), preR = new Float32Array(128);
  const ampL = new Float32Array(128), ampR = new Float32Array(128);
  const outL = new Float64Array(n), outR = new Float64Array(n);
  const namIn = preset.namIn || 0.48;
  for (let off = 0; off < n; off += 128) {
    const len = Math.min(128, n - off);
    for (let i = 0; i < len; i++) {
      preL[i] = fxL.processPre(dryL[off + i] * namIn);
      preR[i] = fxR.processPre(dryR[off + i] * namIn);
    }
    namL.runBlock(preL, ampL, len);
    namR.runBlock(preR, ampR, len);
    for (let i = 0; i < len; i++) {
      const [pL] = fxL.processPost(ampL[i], ampL[i]);
      const [, pR] = fxR.processPost(ampR[i], ampR[i]);
      outL[off + i] = pL;
      outR[off + i] = pR;
    }
  }
  return stereoPanPair(outL, outR, width);
}

function mixBand(gtrL, gtrR, backing, leadL = null, leadR = null, { roomIR = null, mixMode = 'modern_metal' } = {}) {
  const n = gtrL.length;
  const L = new Float64Array(n);
  const R = new Float64Array(n);

  const isProg = mixMode === 'prog_70s';
  const isPunk = mixMode === 'punk_80s';

  // 1. Guitar highpass + presence clarity so rhythm guitars never fight bass sub and cut cleanly
  const shapedGtr = shapeGuitarBus(gtrL, gtrR, {
    hpfHz: isProg ? 82 : 90,
    presDb: isProg ? 0.8 : 1.5,
    mudDb: isProg ? -0.8 : -1.8,
  });

  // 2. Subtle Dixon studio room ambience on drums
  const dRoom = roomIR ? applyRoomAir(backing.drumsL, backing.drumsR, roomIR, isProg ? 0.16 : 0.12) : { L: backing.drumsL, R: backing.drumsR };

  // 3. Exact LUFS stem calibration so Drums + Guitars lead the band and Bass glues underneath (-4.5..-5 LU below guitars/drums)
  const calDrums = normalizeStemLUFS(dRoom.L, dRoom.R, isProg ? -16.2 : isPunk ? -15.0 : -15.5);
  const calGtr = normalizeStemLUFS(shapedGtr.L, shapedGtr.R, isProg ? -16.2 : isPunk ? -15.5 : -16.0);
  const calBass = normalizeStemLUFS(backing.bassOut, backing.bassOut, isProg ? -19.8 : isPunk ? -20.2 : -20.5);
  let calLead = null;
  if (leadL && leadR) {
    calLead = normalizeStemLUFS(leadL, leadR, isProg ? -15.0 : -15.6);
  }
  const gtrDuckMul = calLead ? 0.81 : 1.0; // -1.8 dB rhythm pocket when center lead sings

  // Kick-ducked bass sub (<115 Hz) + Parallel drum smash + Transparent 1.8:1 Mastering Bus Glue
  let kickEnv = 0;
  const kickRel = Math.exp(-1 / (0.075 * SR));
  let bassLp = 0;
  const bassLpC = 1 - Math.exp(-2 * Math.PI * 115 / SR);

  let dCrushEnv = 0;
  const dCrushAtt = Math.exp(-1 / (0.004 * SR));
  const dCrushRel = Math.exp(-1 / (0.070 * SR));

  let scHp = 0, scPrev = 0;
  const scPole = Math.exp(-2 * Math.PI * 100 / SR);
  let busEnv = 0;
  const busAtt = Math.exp(-1 / (0.032 * SR));
  const busRel = Math.exp(-1 / (0.115 * SR));

  // Mastering Polish EQ (clean mud trim, upper presence & 10.5 kHz air shelf)
  const mMudL = mkBq('peak', 165, SR, 1.1, -1.2), mMudR = mkBq('peak', 165, SR, 1.1, -1.2);
  const mPrL = mkBq('peak', 4500, SR, 0.9, 1.1), mPrR = mkBq('peak', 4500, SR, 0.9, 1.1);
  const mAiL = mkBq('hs', 10500, SR, 0.7071, 1.4), mAiR = mkBq('hs', 10500, SR, 0.7071, 1.4);

  const tapeL = isProg ? new EraStudioRack(SR) : null;
  const tapeR = isProg ? new EraStudioRack(SR) : null;
  if (isProg) {
    const tCfg = { mode: 'prog_70s', tape: { on: true, drive: 0.20, bumpDb: 1.0, flutterAmt: 0.006 } };
    tapeL.configure(tCfg); tapeR.configure(tCfg);
  }

  for (let i = 0; i < n; i++) {
    const kt = backing.kickTrig ? backing.kickTrig[i] : 0;
    kickEnv = kt > kickEnv ? kt : kickEnv * kickRel;
    const bRaw = calBass.L[i];
    bassLp += bassLpC * (bRaw - bassLp);
    const bHigh = bRaw - bassLp;
    const bass = bHigh + bassLp * (1 - (isProg ? 0.16 : 0.24) * kickEnv);

    const dL = calDrums.L[i], dR = calDrums.R[i];
    const dAbs = Math.max(Math.abs(dL), Math.abs(dR));
    dCrushEnv = dAbs > dCrushEnv
      ? dCrushAtt * dCrushEnv + (1 - dCrushAtt) * dAbs
      : dCrushRel * dCrushEnv + (1 - dCrushRel) * dAbs;
    const dGr = dCrushEnv > 0.16 ? Math.pow(0.16 / dCrushEnv, 0.65) : 1.0;
    const smashWet = isProg ? 0.05 : 0.14;
    const drumL = dL * (1 - smashWet * 0.3) + (dL * dGr * 1.28) * smashWet;
    const drumR = dR * (1 - smashWet * 0.3) + (dR * dGr * 1.28) * smashWet;

    let l = calGtr.L[i] * gtrDuckMul + bass + drumL;
    let r = calGtr.R[i] * gtrDuckMul + bass + drumR;
    if (calLead) {
      l += calLead.L[i];
      r += calLead.R[i];
    }

    // Gentle 1.8:1 mix bus glue capped at <= 2.2 dB GR so stops/transients never pump
    const mono = 0.5 * (l + r);
    scHp = scPole * (scHp + mono - scPrev);
    scPrev = mono;
    const scAbs = Math.abs(scHp);
    busEnv = scAbs > busEnv
      ? busAtt * busEnv + (1 - busAtt) * scAbs
      : busRel * busEnv + (1 - busRel) * scAbs;
    const busThresh = 0.32;
    const busGr = busEnv > busThresh ? Math.max(0.77, Math.pow(busThresh / busEnv, 0.44)) : 1.0;
    const gl = tickBq(mAiL, tickBq(mPrL, tickBq(mMudL, l * busGr)));
    const gr = tickBq(mAiR, tickBq(mPrR, tickBq(mMudR, r * busGr)));
    L[i] = tapeL ? tapeL.tick(gl) : gl;
    R[i] = tapeR ? tapeR.tick(gr) : gr;
  }
  return (isPunk && roomIR) ? apply1176Room(L, R, roomIR, 0.16) : { L, R };
}

function buildWorkbenchHtml(metrics) {
  const cards = metrics.items.map((it) => `
    <div class="card">
      <div class="card-head">
        <h3>${it.title}</h3>
        <span class="badge">${it.preset}</span>
      </div>
      <p class="desc">${it.desc}</p>
      <div class="players">
        ${it.tracks.map((tr) => `
          <div class="track-row">
            <span class="track-lbl">${tr.label}</span>
            <audio controls preload="metadata" src="audio/${tr.file}"></audio>
            <span class="track-stat">${tr.lufs.toFixed(1)} LUFS · ${tr.dbtp.toFixed(1)} dBTP · ΔMono ${tr.monoDelta.toFixed(2)} LU</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Interval · Metal Guitar Overhaul Workbench</title>
<style>
  :root {
    --bg: #f6f3eb; --paper: #fffdf8; --ink: #1a1917; --muted: #5d5952;
    --line: #d9d1c3; --accent: #b8332a; --jade: #1e6b52;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Georgia, "Times New Roman", serif; background: var(--bg); color: var(--ink); line-height: 1.45; }
  header { padding: 24px 28px 14px; border-bottom: 1px solid var(--line); background: var(--paper); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 12px; }
  h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; }
  .sub { font-family: system-ui, sans-serif; font-size: 13px; color: var(--muted); }
  .tabs { display: flex; gap: 8px; padding: 14px 28px 0; border-bottom: 1px solid var(--line); background: var(--paper); }
  .tab { font-family: system-ui, sans-serif; font-size: 14px; font-weight: 600; padding: 10px 16px; border: 1px solid var(--line); border-bottom: none; border-radius: 6px 6px 0 0; background: #eee8db; color: var(--muted); cursor: pointer; }
  .tab.active { background: var(--bg); color: var(--ink); border-bottom: 2px solid var(--bg); margin-bottom: -1px; }
  main { max-width: 1120px; margin: 0 auto; padding: 24px 24px 48px; }
  .panel { display: none; }
  .panel.active { display: block; }
  .card { background: var(--paper); border: 1px solid var(--line); border-radius: 8px; padding: 18px 20px; margin-bottom: 18px; }
  .card-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 6px; }
  h3 { margin: 0; font-size: 18px; }
  .badge { font-family: ui-monospace, monospace; font-size: 12px; padding: 3px 8px; border-radius: 4px; background: #ece5d8; color: var(--ink); }
  .desc { margin: 0 0 12px; color: var(--muted); font-family: system-ui, sans-serif; font-size: 13px; }
  .track-row { display: grid; grid-template-columns: 200px 1fr 240px; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid #efe9dc; font-family: system-ui, sans-serif; font-size: 13px; }
  .track-lbl { font-weight: 600; }
  .track-stat { text-align: right; color: var(--muted); font-family: ui-monospace, monospace; font-size: 12px; }
  audio { width: 100%; height: 34px; }
  .lab-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-top: 16px; }
  .ctrl { background: var(--paper); border: 1px solid var(--line); border-radius: 6px; padding: 12px 14px; font-family: system-ui, sans-serif; font-size: 13px; }
  .ctrl label { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 6px; }
  .ctrl input[type="range"], .ctrl select { width: 100%; }
  .btn-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  button.primary { background: var(--accent); color: #fff; border: none; padding: 10px 18px; border-radius: 6px; font-family: system-ui, sans-serif; font-weight: 600; cursor: pointer; }
  button.secondary { background: #e8e1d3; color: var(--ink); border: 1px solid var(--line); padding: 10px 14px; border-radius: 6px; font-family: system-ui, sans-serif; font-weight: 600; cursor: pointer; }
  .status-pill { font-family: ui-monospace, monospace; font-size: 12px; padding: 4px 10px; border-radius: 999px; background: #e4eee9; color: var(--jade); }
  table { width: 100%; border-collapse: collapse; font-family: system-ui, sans-serif; font-size: 13px; margin-top: 14px; background: var(--paper); border: 1px solid var(--line); }
  th, td { padding: 8px 10px; border-bottom: 1px solid #efe9dc; text-align: left; }
  th { background: #f0eadc; font-weight: 600; }
  @media (max-width: 720px) { .track-row { grid-template-columns: 1fr; } .track-stat { text-align: left; } }
</style>
</head>
<body>
<header>
  <div>
    <h1>Interval · Virtual Metal Guitar Overhaul</h1>
    <div class="sub">Frontier DI: <strong>StringPhys8 (48 kHz Dual-Pol Waveguide + Humbucker)</strong> &amp; <strong>${metrics.bankSource}</strong> (${metrics.zoneCount} zones) · Asymmetric Dual-NAM &amp; 4× WhiteBox · DI-Keyed Gate · LR4 Palm C4</div>
  </div>
  <div class="sub">All benchmarks matched to −16.0 LUFS / ≤ −1.0 dBTP</div>
</header>
<div class="tabs">
  <button class="tab active" data-tab="bench">1 · Matched A/B Benchmarks</button>
  <button class="tab" data-tab="live">2 · Live Real-Time Metal Rig Lab (AudioWorklet)</button>
</div>
<main>
  <section id="tab-bench" class="panel active">
    ${cards}
    <div class="card">
      <h3>Measured Stop Gate Floor &amp; Low-Mid Palm Stability</h3>
      <table>
        <thead><tr><th>Comparison</th><th>Stop Noise Floor (dBFS)</th><th>Open vs Palm 100–250 Hz Δ</th></tr></thead>
        <tbody>
          <tr><td>Control 20.12 (Sampled DI + VoLum NAM + RigDSP)</td><td>${metrics.controlStopDb.toFixed(1)} dBFS</td><td>${metrics.controlLowMidDeltaDb.toFixed(2)} dB</td></tr>
          <tr><td>Upgraded Sampled DI (Disjoint-RR + Pick Snap + Overhaul NAM)</td><td>${metrics.hybridStopDb.toFixed(1)} dBFS</td><td>${metrics.hybridLowMidDeltaDb.toFixed(2)} dB</td></tr>
          <tr><td>Quad-Track + Odeholm Center Modern Metal (4× NAM + Fizz Notch)</td><td>${metrics.quadStopDb.toFixed(1)} dBFS</td><td>${metrics.quadLowMidDeltaDb.toFixed(2)} dB</td></tr>
          <tr><td>Pure Physical StringPhys8 (48 kHz Waveguide + Humbucker + VoLum NAM)</td><td>${metrics.physStopDb.toFixed(1)} dBFS</td><td>${metrics.physLowMidDeltaDb.toFixed(2)} dB</td></tr>
          <tr><td>100% Synthetic Stack (StringPhys8 + WhiteBox 4× + Cab IR)</td><td>${metrics.fullStopDb.toFixed(1)} dBFS</td><td>${metrics.fullLowMidDeltaDb.toFixed(2)} dB</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section id="tab-live" class="panel">
    <div class="card">
      <div class="btn-row">
        <button id="btn-play" class="primary">Play Live Dry DI Loop</button>
        <button id="btn-stop" class="secondary">Stop</button>
        <button id="btn-bypass" class="secondary" aria-pressed="false">Dry DI: Off</button>
        <span id="worklet-status" class="status-pill">AudioWorklet idle</span>
        <span id="peak-readout" class="badge">Peak: —</span>
      </div>
      <div class="lab-grid">
        <div class="ctrl">
          <label>Master Output <span id="v-vol">0.75</span></label>
          <input id="s-vol" type="range" min="0.10" max="1.00" step="0.05" value="0.75" />
        </div>
        <div class="ctrl">
          <label>DI Guitar Source</label>
          <select id="p-di">
            <option value="sampled" selected>Disjoint-RR Enhanced (Real Body + 48 kHz Pick)</option>
            <option value="hybrid">Hybrid Commuted Waveguide (StringPhys8 + Pick)</option>
            <option value="phys">Pure Physical StringPhys8 (Zero Samples)</option>
          </select>
        </div>
        <div class="ctrl">
          <label>Genre Preset</label>
          <select id="p-preset">
            <option value="nam_hybrid_djent" selected>Dual Hardware NAM · Djent (SLO L + Herbert R)</option>
            <option value="nam_quad_outer_djent">Quad Outer · Dark Thall (SLO + 121/DV77)</option>
            <option value="nam_thrash_2203">Dual Hardware NAM · 80s Thrash (2203 L + SLO R)</option>
            <option value="nam_melodeath_slo">Dual Hardware NAM · Melodeath (SLO L + Herbert R)</option>
            <option value="nam_doom_fuzz">Hardware NAM · Sludge / Doom (Herbert + Fuzz)</option>
            <option value="nam_prog_lead">Hardware NAM · Prog Lead (SLO-100)</option>
            <option value="prog_70s_clean">1970s Prog Clean · Hiwatt DR103 + Phase 90 + Echorec</option>
            <option value="prog_70s_lead">1970s Prog Lead · Rams-Head Muff + Hiwatt + Echorec</option>
            <option value="nam_punk_80s">1980s Punk · RAT + JCM800 2203 NAM + Hot Console</option>
            <option value="punk_80s_jcm">1980s Punk · RAT + WhiteBox 2203 + Neve Console</option>
            <option value="djent_modern">WhiteBox · Modern Extended-Range Djent</option>
            <option value="thrash_80s">WhiteBox · 80s Bay Area Thrash</option>
            <option value="melodeath_5150">WhiteBox · Melodeath / Metalcore 5150</option>
            <option value="doom_sludge">WhiteBox · Sludge / Doom Wall</option>
            <option value="prog_lead">WhiteBox · Liquid Prog Solo Lead</option>
          </select>
        </div>
        <div class="ctrl">
          <label>Era Studio Hardware</label>
          <select id="p-era">
            <option value="modern_metal" selected>Modern Metal (Fizz Notches + SSL Polish)</option>
            <option value="prog_70s">1970s Prog (Phase 90 + 15 IPS Tape + Echorec)</option>
            <option value="punk_80s">1980s Punk (Hot Neve Console + Raw Grit)</option>
          </select>
        </div>
        <div class="ctrl">
          <label>Amp Engine</label>
          <select id="p-engine">
            <option value="nam_dual_slo_herb" selected>Dual Hardware NAM · SLO-100 L + Herbert R</option>
            <option value="nam_dual_2203_slo">Dual Hardware NAM · JCM800 2203 L + SLO-100 R</option>
            <option value="nam_herbert">Hardware VoLum NAM · Diezel Herbert</option>
            <option value="nam_slo">Hardware VoLum NAM · Soldano SLO-100</option>
            <option value="nam_2203">Hardware VoLum NAM · JCM800 2203</option>
            <option value="whitebox">WhiteBox 4× + Cab IR</option>
          </select>
        </div>
        <div class="ctrl">
          <label>Pre-Pedal</label>
          <select id="p-pedal">
            <option value="grind33">Fortin 33 / Grind Tight</option>
            <option value="ts808">TS808 Mid-Boost</option>
            <option value="hm2">HM-2 Swedish Chainsaw</option>
            <option value="rat">ProCo RAT (LM308 Bite)</option>
            <option value="muff">1973 Rams-Head Big Muff</option>
            <option value="fuzz">Doom Fuzz</option>
          </select>
        </div>
        <div class="ctrl">
          <label>WhiteBox Amp Head</label>
          <select id="p-amp">
            <option value="diezel_modern">Diezel Modern</option>
            <option value="peavey_5150">Peavey 5150</option>
            <option value="jcm800_2203">Marshall JCM800 2203</option>
            <option value="mesa_recto">Mesa Dual Rectifier</option>
            <option value="hiwatt_clean">Hiwatt DR103 Clean</option>
            <option value="sunn_doom">Sunn / Doom Stack</option>
          </select>
        </div>
        <div class="ctrl">
          <label>Cab IR A / Mic</label>
          <select id="p-ira">
            <option value="mesa_os_v30_57">Mesa OS V30 (SM57)</option>
            <option value="mesa_os_v30_121">Mesa OS V30 (R121)</option>
            <option value="marshall_1960_t75">Marshall 1960 G12T-75</option>
            <option value="marshall_gb_421">Marshall Greenback (MD421)</option>
            <option value="zilla_dv77_57">Zilla DV-77 (SM57)</option>
            <option value="orange_ppc_dark">Orange PPC412 Dark</option>
            <option value="lead_v30_warm">Lead V30 Warm</option>
          </select>
        </div>
        <div class="ctrl">
          <label>Amp Gain <span id="v-gain">0.68</span></label>
          <input id="s-gain" type="range" min="0.2" max="1.0" step="0.02" value="0.68" />
        </div>
        <div class="ctrl">
          <label>Amp Tight <span id="v-tight">0.75</span></label>
          <input id="s-tight" type="range" min="0.0" max="1.0" step="0.02" value="0.75" />
        </div>
        <div class="ctrl">
          <label>Mid <span id="v-mid">0.46</span></label>
          <input id="s-mid" type="range" min="0.0" max="1.0" step="0.02" value="0.46" />
        </div>
        <div class="ctrl">
          <label>DI-Keyed Gate (dB) <span id="v-gate">-54</span></label>
          <input id="s-gate" type="range" min="-64" max="-32" step="1" value="-54" />
        </div>
        <div class="ctrl">
          <label>C4 Palm Max Cut (dB) <span id="v-c4">6.2</span></label>
          <input id="s-c4" type="range" min="0" max="10" step="0.2" value="6.2" />
        </div>
        <div class="ctrl">
          <label>GEQ 80 Hz (dB) <span id="v-geq0">1.5</span></label>
          <input id="s-geq0" type="range" min="-8" max="8" step="0.5" value="1.5" />
        </div>
        <div class="ctrl">
          <label>GEQ 240 Hz (dB) <span id="v-geq1">-2.5</span></label>
          <input id="s-geq1" type="range" min="-8" max="8" step="0.5" value="-2.5" />
        </div>
        <div class="ctrl">
          <label>GEQ 750 Hz (dB) <span id="v-geq2">0.8</span></label>
          <input id="s-geq2" type="range" min="-8" max="8" step="0.5" value="0.8" />
        </div>
        <div class="ctrl">
          <label>GEQ 2.2 kHz (dB) <span id="v-geq3">2.2</span></label>
          <input id="s-geq3" type="range" min="-8" max="8" step="0.5" value="2.2" />
        </div>
        <div class="ctrl">
          <label>GEQ 6.6 kHz (dB) <span id="v-geq4">1.5</span></label>
          <input id="s-geq4" type="range" min="-8" max="8" step="0.5" value="1.5" />
        </div>
      </div>
    </div>
  </section>
</main>
<script>
const PRESETS = ${JSON.stringify(METAL_PRESETS)};
const DI_URLS = {
  hybrid: '/audio/dry-riff-loop.wav',
  phys: '/audio/dry-riff-phys.wav',
  sampled: '/audio/dry-riff-sampled.wav',
};
const ENGINE_PAIR = {
  nam_dual_slo_herb: ['/rig/volum-slo.json', '/rig/volum-herbert.json'],
  nam_dual_2203_slo: ['/rig/volum-2203.json', '/rig/volum-slo.json'],
  nam_2203: ['/rig/volum-2203.json', '/rig/volum-2203.json'],
  nam_slo: ['/rig/volum-slo.json', '/rig/volum-slo.json'],
  nam_herbert: ['/rig/volum-herbert.json', '/rig/volum-herbert.json'],
};
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

let ctx = null, srcNode = null, splitNode = null, preL = null, preR = null, splitPreL = null, splitPreR = null;
let namNodeL = null, namNodeR = null, mergerL = null, mergerR = null, nodeL = null, nodeR = null;
let masterGain = null, analyser = null, meterTimer = 0, bypassOn = false;
let namModuleLoaded = false, namWasmBytes = null, reqSeq = 1;
const namJsonCache = {};
const dryBufCache = {};
const statusEl = document.getElementById('worklet-status');
const peakEl = document.getElementById('peak-readout');

function presetToEngine(p, presetKey) {
  if (!p || p.ampMode !== 'nam') return 'whitebox';
  if (presetKey === 'nam_hybrid_djent' || presetKey === 'nam_melodeath_slo') return 'nam_dual_slo_herb';
  if (presetKey === 'nam_thrash_2203') return 'nam_dual_2203_slo';
  if (p.namModel === 'volum-2203.json') return 'nam_2203';
  if (p.namModel === 'volum-slo.json') return 'nam_slo';
  return 'nam_herbert';
}

function currentPreset() {
  const base = JSON.parse(JSON.stringify(PRESETS[document.getElementById('p-preset').value]));
  const eng = document.getElementById('p-engine').value;
  base.ampMode = eng === 'whitebox' ? 'whitebox' : 'nam';
  if (base.ampMode === 'nam') base.cab.bypass = true;
  else base.cab.bypass = false;
  base.pedal.model = document.getElementById('p-pedal').value;
  base.amp.model = document.getElementById('p-amp').value;
  base.cab.irA = document.getElementById('p-ira').value;
  base.amp.gain = Number(document.getElementById('s-gain').value);
  // In Hardware NAM mode, Amp Gain smoothly scales calibrated NAM input headroom around sweet spot
  if (base.ampMode === 'nam') {
    const baseNamIn = base.inGain <= 0.5 ? base.inGain : 0.24;
    base.inGain = baseNamIn * (0.35 + base.amp.gain * 1.25);
  }
  base.amp.tight = Number(document.getElementById('s-tight').value);
  base.amp.mid = Number(document.getElementById('s-mid').value);
  base.amp.geq = [0, 1, 2, 3, 4].map((i) => Number(document.getElementById('s-geq' + i).value));
  base.gate.openDb = Number(document.getElementById('s-gate').value);
  base.gate.closeDb = base.gate.openDb - 8;
  base.c4.maxCutDb = Number(document.getElementById('s-c4').value);
  const eraSel = document.getElementById('p-era').value;
  if (eraSel === 'prog_70s') {
    base.era = { mode: 'prog_70s', phaser: { on: true, rateHz: 0.36, mix: 0.40, feedback: 0.20 }, tape: { on: true, drive: 0.36, bumpDb: 1.8, flutterAmt: 0.016 }, hiPolishHz: 9800 };
    base.time = base.time && base.time.echorecOn ? base.time : { delayOn: false, echorecOn: true, echorecFb: 0.42, echorecMix: 0.26, reverbOn: true, reverbDecay: 0.62, reverbDampHz: 3500, reverbMix: 0.22 };
  } else if (eraSel === 'punk_80s') {
    base.era = { mode: 'punk_80s', fizzNotch: false, lowMidClean: false, hiPolishHz: 9400, consoleDrive: 0.38 };
  } else {
    base.era = { mode: 'modern_metal', fizzNotch: true, lowMidClean: true, hiPolishHz: 8600 };
  }
  return base;
}

function syncPresetControls(p, presetKey) {
  document.getElementById('p-engine').value = presetToEngine(p, presetKey);
  document.getElementById('p-era').value = (p.era && p.era.mode) ? p.era.mode : 'modern_metal';
  document.getElementById('p-pedal').value = p.pedal.model;
  document.getElementById('p-amp').value = p.amp.model;
  document.getElementById('p-ira').value = p.cab.irA;
  document.getElementById('s-gain').value = p.amp.gain;
  document.getElementById('s-tight').value = p.amp.tight ?? 0.7;
  document.getElementById('s-mid').value = p.amp.mid ?? 0.5;
  document.getElementById('s-gate').value = p.gate.openDb;
  document.getElementById('s-c4').value = p.c4.maxCutDb;
  const geq = p.amp.geq || [0, 0, 0, 0, 0];
  for (let i = 0; i < 5; i++) document.getElementById('s-geq' + i).value = geq[i] ?? 0;
}

function pushConfig() {
  document.getElementById('v-vol').textContent = document.getElementById('s-vol').value;
  document.getElementById('v-gain').textContent = document.getElementById('s-gain').value;
  document.getElementById('v-tight').textContent = document.getElementById('s-tight').value;
  document.getElementById('v-mid').textContent = document.getElementById('s-mid').value;
  document.getElementById('v-gate').textContent = document.getElementById('s-gate').value;
  document.getElementById('v-c4').textContent = document.getElementById('s-c4').value;
  for (let i = 0; i < 5; i++) document.getElementById('v-geq' + i).textContent = document.getElementById('s-geq' + i).value;
  if (masterGain && ctx) masterGain.gain.setTargetAtTime(Number(document.getElementById('s-vol').value), ctx.currentTime, 0.015);
  const p = currentPreset();
  for (const n of [preL, preR, nodeL, nodeR]) {
    if (n) n.port.postMessage({ type: 'preset', preset: p });
  }
}

document.getElementById('p-preset').addEventListener('change', async (e) => {
  const prevEngine = document.getElementById('p-engine').value;
  const p = PRESETS[e.target.value];
  syncPresetControls(p, e.target.value);
  pushConfig();
  if (srcNode && document.getElementById('p-engine').value !== prevEngine) {
    await startLivePlayback();
  }
});

document.getElementById('p-engine').addEventListener('change', async () => {
  pushConfig();
  if (srcNode) await startLivePlayback();
});

document.getElementById('p-di').addEventListener('change', async () => {
  if (srcNode) await startLivePlayback();
});

['s-vol','p-era','p-pedal','p-amp','p-ira','s-gain','s-tight','s-mid','s-gate','s-c4','s-geq0','s-geq1','s-geq2','s-geq3','s-geq4'].forEach((id) => {
  document.getElementById(id).addEventListener('input', pushConfig);
});

document.getElementById('btn-bypass').addEventListener('click', (e) => {
  bypassOn = !bypassOn;
  e.target.textContent = bypassOn ? 'Dry DI: On' : 'Dry DI: Off';
  e.target.setAttribute('aria-pressed', String(bypassOn));
  for (const n of [preL, preR, nodeL, nodeR]) {
    if (n) n.port.postMessage({ type: 'bypass', on: bypassOn });
  }
});

function teardownLive() {
  if (meterTimer) { clearInterval(meterTimer); meterTimer = 0; }
  for (const n of [namNodeL, namNodeR]) {
    if (n) { try { n.port.postMessage({ requestId: reqSeq++, type: 'destroy' }); } catch {} }
  }
  for (const n of [srcNode, splitNode, preL, preR, splitPreL, splitPreR, namNodeL, namNodeR, mergerL, mergerR, nodeL, nodeR, masterGain, analyser]) {
    if (n) { try { if (n.stop) n.stop(); } catch {} try { n.disconnect(); } catch {} }
  }
  srcNode = splitNode = preL = preR = splitPreL = splitPreR = namNodeL = namNodeR = mergerL = mergerR = nodeL = nodeR = masterGain = analyser = null;
}

function namRpc(node, payload) {
  const id = reqSeq++;
  return new Promise((resolve, reject) => {
    const onMsg = (ev) => {
      if (!ev.data || ev.data.requestId !== id) return;
      node.port.removeEventListener('message', onMsg);
      if (ev.data.ok) resolve(ev.data);
      else reject(new Error(ev.data.error || 'NAM worklet error'));
    };
    node.port.addEventListener('message', onMsg);
    node.port.start();
    node.port.postMessage({ ...payload, requestId: id });
  });
}

async function ensureWorklet(needNam = false, engineKey = 'whitebox', diKey = 'hybrid') {
  if (!ctx) {
    ctx = new AudioContext({ sampleRate: 48000, latencyHint: 'playback' });
    if (!ctx.audioWorklet) {
      throw new Error('AudioWorklet requires localhost or HTTPS. Use Tab 1 audio players on LAN HTTP.');
    }
    await ctx.audioWorklet.addModule('/metal-dsp.js');
  }
  if (!dryBufCache[diKey]) {
    const resp = await fetch(DI_URLS[diKey] || DI_URLS.hybrid);
    dryBufCache[diKey] = await ctx.decodeAudioData(await resp.arrayBuffer());
  }
  if (needNam) {
    if (!namModuleLoaded) {
      await ctx.audioWorklet.addModule('/rig/nam-worklet.js');
      namModuleLoaded = true;
    }
    if (!namWasmBytes) {
      namWasmBytes = await (await fetch('/rig/nam-engine.wasm')).arrayBuffer();
    }
    const urls = ENGINE_PAIR[engineKey] || [];
    for (const url of urls) {
      if (url && !namJsonCache[url]) {
        namJsonCache[url] = await (await fetch(url)).text();
      }
    }
  }
  if (ctx.state === 'suspended') await ctx.resume();
}

async function startLivePlayback() {
  const eng = document.getElementById('p-engine').value;
  const diKey = document.getElementById('p-di').value;
  const isNam = eng !== 'whitebox';
  statusEl.textContent = isNam ? 'Loading Hardware VoLum NAM + Dual Worklet...' : 'Starting AudioWorklet...';
  try {
    await ensureWorklet(isNam, eng, diKey);
  } catch (err) {
    statusEl.textContent = err.message || String(err);
    return;
  }
  teardownLive();

  splitNode = ctx.createChannelSplitter(2);
  masterGain = ctx.createGain();
  masterGain.gain.value = Number(document.getElementById('s-vol').value);
  analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  const preset = currentPreset();
  const activeDryBuf = dryBufCache[diKey];

  if (isNam) {
    const [urlL, urlR] = ENGINE_PAIR[eng];
    const jsonL = namJsonCache[urlL];
    const jsonR = namJsonCache[urlR];
    preL = new AudioWorkletNode(ctx, 'interval-metal-dsp', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { preset, mode: 'pre' } });
    preR = new AudioWorkletNode(ctx, 'interval-metal-dsp', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { preset, mode: 'pre' } });
    splitPreL = ctx.createChannelSplitter(2);
    splitPreR = ctx.createChannelSplitter(2);
    namNodeL = new AudioWorkletNode(ctx, 'nam-processor', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    namNodeR = new AudioWorkletNode(ctx, 'nam-processor', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    await Promise.all([
      namRpc(namNodeL, { type: 'init', wasmBytes: namWasmBytes.slice(0) }),
      namRpc(namNodeR, { type: 'init', wasmBytes: namWasmBytes.slice(0) }),
    ]);
    await Promise.all([
      namRpc(namNodeL, { type: 'load-model', json: jsonL, slimSize: -1 }),
      namRpc(namNodeR, { type: 'load-model', json: jsonR, slimSize: -1 }),
    ]);
    mergerL = ctx.createChannelMerger(2);
    mergerR = ctx.createChannelMerger(2);
    nodeL = new AudioWorkletNode(ctx, 'interval-metal-dsp', { numberOfInputs: 1, channelCount: 2, channelCountMode: 'explicit', numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { preset, mode: 'post', pan: -0.65 } });
    nodeR = new AudioWorkletNode(ctx, 'interval-metal-dsp', { numberOfInputs: 1, channelCount: 2, channelCountMode: 'explicit', numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { preset, mode: 'post', pan: 0.65 } });

    srcNode = ctx.createBufferSource();
    srcNode.buffer = activeDryBuf;
    srcNode.loop = true;
    srcNode.connect(splitNode);
    splitNode.connect(preL, 0);
    splitNode.connect(preR, 1);
    preL.connect(splitPreL);
    preR.connect(splitPreR);
    splitPreL.connect(namNodeL, 0, 0);
    namNodeL.connect(mergerL, 0, 0);
    splitPreL.connect(mergerL, 1, 1);
    mergerL.connect(nodeL);
    splitPreR.connect(namNodeR, 0, 0);
    namNodeR.connect(mergerR, 0, 0);
    splitPreR.connect(mergerR, 1, 1);
    mergerR.connect(nodeR);
    nodeL.connect(masterGain);
    nodeR.connect(masterGain);
  } else {
    nodeL = new AudioWorkletNode(ctx, 'interval-metal-dsp', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { preset, mode: 'full', pan: -0.65 } });
    nodeR = new AudioWorkletNode(ctx, 'interval-metal-dsp', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: { preset, mode: 'full', pan: 0.65 } });
    srcNode = ctx.createBufferSource();
    srcNode.buffer = activeDryBuf;
    srcNode.loop = true;
    srcNode.connect(splitNode);
    splitNode.connect(nodeL, 0);
    splitNode.connect(nodeR, 1);
    nodeL.connect(masterGain);
    nodeR.connect(masterGain);
  }

  if (bypassOn) {
    for (const n of [preL, preR, nodeL, nodeR]) {
      if (n) n.port.postMessage({ type: 'bypass', on: true });
    }
  }
  masterGain.connect(analyser);
  masterGain.connect(ctx.destination);
  srcNode.start();

  const meterBuf = new Float32Array(analyser.fftSize);
  meterTimer = setInterval(() => {
    if (!analyser) return;
    analyser.getFloatTimeDomainData(meterBuf);
    let pk = 0;
    for (let i = 0; i < meterBuf.length; i++) { const a = Math.abs(meterBuf[i]); if (a > pk) pk = a; }
    const db = pk > 1e-6 ? (20 * Math.log10(pk)).toFixed(1) : '-inf';
    peakEl.textContent = pk >= 0.99 ? 'Peak: CLIP (' + db + ' dBFS)' : 'Peak: ' + db + ' dBFS';
  }, 120);

  statusEl.textContent = isNam
    ? 'Playing live (' + diKey.toUpperCase() + ' -> ' + eng.toUpperCase() + ' + Post GEQ/Gate/C4 @ 48 kHz)'
    : 'Playing live (' + diKey.toUpperCase() + ' -> Dual WhiteBox 4× + Cab IR @ 48 kHz)';
}

document.getElementById('btn-play').addEventListener('click', startLivePlayback);

document.getElementById('btn-stop').addEventListener('click', () => {
  teardownLive();
  peakEl.textContent = 'Peak: —';
  statusEl.textContent = 'Stopped';
});

window.__metalWorkletReady = ensureWorklet;
</script>
</body>
</html>`;
}

export async function runBenchmark() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  await ensureDecodedBanks(DECODED_DIR);

  const bank = loadMetalDIBank({ decodedCacheDir: DECODED_DIR, targetSr: SR });
  const rigs = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'rig/rigs.json'), 'utf8')).rigs;
  const renderBacking = buildRhythmSectionRenderers();
  const scores = buildScores();
  const roomIR = loadRoomAirIR();

  // Load any custom user WAV IRs dropped into dev/sound-lab/metal-overhaul/irs/
  const customIRs = {};
  const irDir = path.join(__dirname, 'irs');
  if (fs.existsSync(irDir)) {
    for (const f of fs.readdirSync(irDir)) {
      if (f.toLowerCase().endsWith('.wav')) {
        const w = readWavMono(path.join(irDir, f));
        customIRs[f.replace(/\.wav$/i, '')] = resampleLinearOrCubic(w.samples, w.sr, SR).subarray(0, 2048);
      }
    }
  }

  const metricsItems = [];

  // Suite 00: Frontier 5-Way A/B on identical syncopated B1/F#1 djent riff + identical backing/mix bus
  const s0 = scores.djent;
  const n0 = Math.ceil(s0.durSec * SR / 128) * 128;
  const perf0Samp = renderMetalPerformance({ bank, rhythmEvents: s0.gtr, totalFrames: n0, sr: SR, style: 'djent', seedL: 1111, seedR: 2222 });
  const perf0Phys = renderPhysicalMetalPerformance({
    rhythmEvents: s0.gtr, totalFrames: n0, sr: SR, style: 'djent',
    pickupL: 'active_emg', pickupR: 'passive_metal', seedL: 1111, seedR: 2222, hybridPickWeight: 0,
  });
  const perf0Comm = renderPhysicalMetalPerformance({
    rhythmEvents: s0.gtr, totalFrames: n0, sr: SR, style: 'djent',
    pickupL: 'active_emg', pickupR: 'passive_metal', seedL: 1111, seedR: 2222, bank, hybridPickWeight: 0.24,
  });
  const back0 = renderBacking(s0.bass, s0.drums, n0, 'metal');
  writeWav16Stereo(path.join(AUDIO_DIR, 'dry-riff-loop.wav'), perf0Comm.dryL, perf0Comm.dryR);
  writeWav16Stereo(path.join(AUDIO_DIR, 'dry-riff-phys.wav'), perf0Phys.dryL, perf0Phys.dryR);
  writeWav16Stereo(path.join(AUDIO_DIR, 'dry-riff-sampled.wav'), perf0Samp.dryL, perf0Samp.dryR);

  const namSloA = await createNamRunner('volum-slo.json');
  const namHerbB = await createNamRunner('volum-herbert.json');
  const ctrlExp = renderControl2012(perf0Samp.dryL, perf0Samp.dryR, namSloA, namHerbB, rigs);
  const ctrlBand = mixBand(ctrlExp.L, ctrlExp.R, back0, null, null, { roomIR });
  await namSloA.close(); await namHerbB.close();

  const namSloHyb = await createNamRunner('volum-slo.json');
  const namHerbHyb = await createNamRunner('volum-herbert.json');
  const hybExp = renderWithRig(perf0Samp.dryL, perf0Samp.dryR, 'nam_hybrid_djent', { namL: namSloHyb, namR: namHerbHyb, customIRs, roomIR, roomWet: 0.075 });
  const hybBand = mixBand(hybExp.L, hybExp.R, back0, null, null, { roomIR });
  await namSloHyb.close(); await namHerbHyb.close();

  const namSloPhys = await createNamRunner('volum-slo.json');
  const namHerbPhys = await createNamRunner('volum-herbert.json');
  const physExp = renderWithRig(perf0Phys.dryL, perf0Phys.dryR, 'nam_hybrid_djent', { namL: namSloPhys, namR: namHerbPhys, customIRs, roomIR, roomWet: 0.075 });
  const physBand = mixBand(physExp.L, physExp.R, back0, null, null, { roomIR });
  await namSloPhys.close(); await namHerbPhys.close();

  const quadExp = await renderQuadMetal(bank, s0.gtr, n0, { customIRs, roomIR, style: 'djent' });
  const quadBand = mixBand(quadExp.L, quadExp.R, back0, null, null, { roomIR });

  const fullExp = renderWithRig(perf0Phys.dryL, perf0Phys.dryR, 'djent_modern', { customIRs, roomIR, roomWet: 0.075 });
  const fullBand = mixBand(fullExp.L, fullExp.R, back0, null, null, { roomIR });

  // Measure stop floor and 100-250 Hz open-vs-palm delta on level-matched (-16 LUFS) exposed guitar tracks
  const mCtrlExp = levelMatchStereo(ctrlExp.L, ctrlExp.R);
  const mHybExp = levelMatchStereo(hybExp.L, hybExp.R);
  const mQuadExp = levelMatchStereo(quadExp.L, quadExp.R);
  const mPhysExp = levelMatchStereo(physExp.L, physExp.R);
  const mFullExp = levelMatchStereo(fullExp.L, fullExp.R);
  const mCtrlBand = levelMatchStereo(ctrlBand.L, ctrlBand.R);
  const mHybBand = levelMatchStereo(hybBand.L, hybBand.R);
  const mQuadBand = levelMatchStereo(quadBand.L, quadBand.R);
  const mPhysBand = levelMatchStereo(physBand.L, physBand.R);
  const mFullBand = levelMatchStereo(fullBand.L, fullBand.R);

  const stopStart = Math.round(s0.stopWindow[0] * SR);
  const stopLen = Math.round((s0.stopWindow[1] - s0.stopWindow[0]) * SR);
  const controlStopDb = rmsDb(ctrlExp.L, stopStart, stopLen);
  const hybridStopDb = rmsDb(hybExp.L, stopStart, stopLen);
  const quadStopDb = rmsDb(quadExp.L, stopStart, stopLen);
  const physStopDb = rmsDb(physExp.L, stopStart, stopLen);
  const fullStopDb = rmsDb(fullExp.L, stopStart, stopLen);

  // Open chord window (step 8..10 on open B5) vs tight palm mute (step 1..2 on tight B1)
  const beat16 = 60 / s0.bpm / 4;
  const openStart = Math.round(8 * beat16 * SR), openLen = Math.round(0.18 * SR);
  const palmStart = Math.round(1 * beat16 * SR), palmLen = Math.round(0.11 * SR);
  const controlLowMidDeltaDb = Math.abs(band100to250Db(ctrlExp.L, openStart, openLen) - band100to250Db(ctrlExp.L, palmStart, palmLen));
  const hybridLowMidDeltaDb = Math.abs(band100to250Db(hybExp.L, openStart, openLen) - band100to250Db(hybExp.L, palmStart, palmLen));
  const quadLowMidDeltaDb = Math.abs(band100to250Db(quadExp.L, openStart, openLen) - band100to250Db(quadExp.L, palmStart, palmLen));
  const physLowMidDeltaDb = Math.abs(band100to250Db(physExp.L, openStart, openLen) - band100to250Db(physExp.L, palmStart, palmLen));
  const fullLowMidDeltaDb = Math.abs(band100to250Db(fullExp.L, openStart, openLen) - band100to250Db(fullExp.L, palmStart, palmLen));

  const s0Files = [
    { label: 'Control 20.12 · Exposed', file: '00-control-exposed.wav', L: ctrlExp.L, R: ctrlExp.R, m: mCtrlExp },
    { label: 'Sampled Disjoint-RR · Exposed', file: '00-hybrid-exposed.wav', L: hybExp.L, R: hybExp.R, m: mHybExp },
    { label: 'Quad-Track + Odeholm Center · Exposed', file: '00-quad-exposed.wav', L: quadExp.L, R: quadExp.R, m: mQuadExp },
    { label: 'Pure Physical StringPhys8 · Exposed', file: '00-phys-exposed.wav', L: physExp.L, R: physExp.R, m: mPhysExp },
    { label: '100% Synthetic (Phys + WB4×) · Exposed', file: '00-overhaul-exposed.wav', L: fullExp.L, R: fullExp.R, m: mFullExp },
    { label: 'Control 20.12 · Full Band', file: '00-control-band.wav', L: ctrlBand.L, R: ctrlBand.R, m: mCtrlBand },
    { label: 'Sampled Disjoint-RR · Full Band', file: '00-hybrid-band.wav', L: hybBand.L, R: hybBand.R, m: mHybBand },
    { label: 'Quad-Track + Odeholm Center · Full Band', file: '00-quad-band.wav', L: quadBand.L, R: quadBand.R, m: mQuadBand },
    { label: 'Pure Physical StringPhys8 · Full Band', file: '00-phys-band.wav', L: physBand.L, R: physBand.R, m: mPhysBand },
    { label: '100% Synthetic (Phys + WB4×) · Full Band', file: '00-overhaul-band.wav', L: fullBand.L, R: fullBand.R, m: mFullBand },
  ];
  for (const x of s0Files) writeWav16Stereo(path.join(AUDIO_DIR, x.file), x.L, x.R);
  metricsItems.push({
    id: '00-control-vs-overhaul',
    title: '00 · Frontier 5-Way A/B (Control vs Disjoint-RR vs Quad-Track Modern Metal vs StringPhys8 vs 100% Synthetic)',
    preset: 'Quad NAM + Fizz Notch / StringPhys8 / djent_modern',
    desc: 'Same syncopated B1/F#1 djent riff comparing Control 20.12, 2-Track Disjoint-RR, Quad-Track + Buster Odeholm Center Crunch (with 3.85/5.3 kHz surgical fizz notches), Pure 48 kHz Waveguide StringPhys8, and 100% Synthetic WhiteBox 4×.',
    tracks: s0Files.map((x) => ({ label: x.label, file: x.file, lufs: x.m.integratedLUFS, dbtp: x.m.truePeakDBTP, monoDelta: x.m.monoDeltaLU })),
  });

  // Suites 01-07 covering Modern Metal Quad, 80s Thrash, Melodeath, Doom, Prog Lead, 1970s Prog & 1980s Punk
  const genreSuites = [
    {
      id: '01-thrash-80s', title: '01 · 80s Bay Area Thrash Gallop', scoreKey: 'thrash', style: 'thrash', kit: 'metal',
      preset: 'nam_thrash_2203', namLFile: 'volum-2203.json', namRFile: 'volum-slo.json',
      desc: 'Disjoint-RR Enhanced E2 connected palm gallops + slides -> TS808 -> Sweet-Spot VoLum 2203 L / SLO R -> 5-Band GEQ + Keyed Gate + Dixon Room Air.',
    },
    {
      id: '02-djent-modern', title: '02 · Modern Djent / Thall Quad-Track Halftime', scoreKey: 'djent', style: 'djent', kit: 'metal',
      preset: 'nam_hybrid_djent', quad: true,
      desc: '4-Track Disjoint-RR Wall (Inner SLO/Herbert + Darker Outer 121/DV77 + Center 2203 Crunch) with surgical 3.85/5.3 kHz fizz notches -> SSL Mix Bus.',
    },
    {
      id: '03-melodeath', title: '03 · Melodeath / Metalcore 5150', scoreKey: 'melodeath', style: 'melodeath', kit: 'metal',
      preset: 'nam_melodeath_slo', namLFile: 'volum-slo.json', namRFile: 'volum-herbert.json',
      desc: 'Disjoint-RR Enhanced D2 pedal, harmonized 3rds/5ths & legato pull-offs -> TS808 -> Sweet-Spot VoLum SLO L / Herbert R -> GEQ + Fizz Notch + Room Air.',
    },
    {
      id: '04-doom-sludge', title: '04 · Sludge / Doom Wall', scoreKey: 'doom', style: 'doom', kit: 'rock',
      preset: 'nam_doom_fuzz', namLFile: 'volum-herbert.json', namRFile: 'volum-herbert.json', width: 0.56,
      desc: 'Disjoint-RR Enhanced low B1 open sustains, slides, slow bends & half-mutes -> 4-stage Fuzz -> Sweet-Spot VoLum Herbert -> Post GEQ + Room Air.',
    },
    {
      id: '05-prog-lead', title: '05 · Prog Rhythm L/R + 3rd Center Lead', scoreKey: 'progLead', style: 'melodeath', kit: 'metal',
      preset: 'nam_prog_lead', rhythmPreset: 'nam_hybrid_djent',
      namLFile: 'volum-slo.json', namRFile: 'volum-herbert.json', leadNamFile: 'volum-slo.json',
      desc: 'E-Minor Prog Metal Rhythm L/R supporting a 3rd Center Lead (slides, whole-step bend, 5.4 Hz delayed vibrato, legato runs) -> Sweet-Spot VoLum SLO + ducked delay/plate.',
    },
    {
      id: '06-prog-70s', title: '06 · 1970s Progressive Rock (7/8 Odd Meter · Analog Tape & Echorec)', scoreKey: 'prog70s', style: 'prog_70s', kit: 'vintage',
      preset: 'prog_70s_lead', rhythmPreset: 'prog_70s_clean', roleL: 'progCleanL', roleR: 'progCleanR', leadRole: 'lead', humanizeMs: 1.8,
      mixMode: 'prog_70s', width: 0.60,
      desc: 'Clean Strat chordal voicings (L) + crystal-clear 7/8 arpeggio (R) through Hiwatt DR103 + subtle Phase 90/Plate, plus Rams-Head Big Muff center lead (violin swells, pre-bends, tempo-locked Binson Echorec, feedback) & 15 IPS Studer tape glue.',
    },
    {
      id: '07-punk-80s', title: '07 · 1980s Punk / Hardcore (194 BPM Downstrokes · 1176 Concrete Room)', scoreKey: 'punk80s', style: 'punk_80s', kit: 'rock',
      preset: 'nam_punk_80s', namLFile: 'volum-2203.json', namRFile: 'volum-2203.json',
      mixMode: 'punk_80s', width: 0.62,
      desc: 'Relentless -3.2 ms ahead-of-beat downstroke power chords & chicka dead-strums (L) + soaring melodic-hardcore octave lead & feedback hold (R) -> ProCo RAT -> VoLum 2203 -> Hot Neve Console & Albini 20:1 1176 room.',
    },
  ];

  for (const gs of genreSuites) {
    const sc = scores[gs.scoreKey];
    const nf = Math.ceil(sc.durSec * SR / 128) * 128;
    const perf = renderMetalPerformance({
      bank, rhythmEvents: sc.gtr, rhythmEventsR: sc.gtrR || null, leadEvents: sc.lead || [], totalFrames: nf, sr: SR,
      style: gs.style, roleL: gs.roleL || 'rhythmL', roleR: gs.roleR || 'rhythmR', leadRole: gs.leadRole || 'lead',
      tuning: DEFAULT_8_STRING_TUNING, seedL: 3100, seedR: 4200, seedLead: 5300, humanizeMs: gs.humanizeMs ?? 2.4,
    });
    const back = renderBacking(sc.bass, sc.drums, nf, gs.kit || 'metal');
    const rPreset = gs.rhythmPreset || gs.preset;
    let gtr;
    if (gs.quad) {
      gtr = await renderQuadMetal(bank, sc.gtr, nf, { customIRs, roomIR, style: gs.style });
    } else {
      const namL = gs.namLFile ? await createNamRunner(gs.namLFile) : null;
      const namR = gs.namRFile ? await createNamRunner(gs.namRFile) : null;
      gtr = renderWithRig(perf.dryL, perf.dryR, rPreset, { namL, namR, customIRs, width: gs.width ?? 0.65, roomIR, roomWet: gs.mixMode === 'prog_70s' ? 0.045 : 0.075 });
      if (namL) await namL.close();
      if (namR) await namR.close();
    }

    let leadOut = null;
    if (perf.dryLead) {
      const leadNam = gs.leadNamFile ? await createNamRunner(gs.leadNamFile) : null;
      const chLead = new MetalRigChannel(SR, gs.preset);
      for (const [k, s] of Object.entries(customIRs)) chLead.registerIR(k, s);
      const lL = new Float64Array(nf), lR = new Float64Array(nf);
      chLead.processBlock(perf.dryLead, lL, lR, leadNam ? (a, b, len) => leadNam.runBlock(a, b, len) : null);
      if (leadNam) await leadNam.close();
      leadOut = { L: lL, R: lR };
    }
    const expL = new Float64Array(gtr.L), expR = new Float64Array(gtr.R);
    if (leadOut) { for (let i = 0; i < nf; i++) { expL[i] = expL[i] * 0.72 + leadOut.L[i] * 0.72; expR[i] = expR[i] * 0.72 + leadOut.R[i] * 0.72; } }
    const mix = mixBand(gtr.L, gtr.R, back, leadOut?.L, leadOut?.R, { roomIR, mixMode: gs.mixMode || 'modern_metal' });

    const mExp = levelMatchStereo(expL, expR);
    const mMix = levelMatchStereo(mix.L, mix.R);
    const fExp = `${gs.id}-exposed.wav`;
    const fMix = `${gs.id}-band.wav`;
    writeWav16Stereo(path.join(AUDIO_DIR, fExp), expL, expR);
    writeWav16Stereo(path.join(AUDIO_DIR, fMix), mix.L, mix.R);

    metricsItems.push({
      id: gs.id,
      title: gs.title,
      preset: gs.preset,
      desc: gs.desc,
      tracks: [
        { label: 'Exposed Guitar(s)', file: fExp, lufs: mExp.integratedLUFS, dbtp: mExp.truePeakDBTP, monoDelta: mExp.monoDeltaLU },
        { label: 'Full Band Mix', file: fMix, lufs: mMix.integratedLUFS, dbtp: mMix.truePeakDBTP, monoDelta: mMix.monoDeltaLU },
      ],
    });
  }

  const metrics = {
    generatedAt: new Date().toISOString(),
    bankSource: bank.sourceKind,
    zoneCount: bank.zones.length,
    controlStopDb,
    hybridStopDb,
    quadStopDb,
    physStopDb,
    fullStopDb,
    controlLowMidDeltaDb,
    hybridLowMidDeltaDb,
    quadLowMidDeltaDb,
    physLowMidDeltaDb,
    fullLowMidDeltaDb,
    items: metricsItems,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'metrics.json'), JSON.stringify(metrics, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), buildWorkbenchHtml(metrics), 'utf8');

  // Validate benchmark thresholds (peaks <= -1.0 dBTP, |monoDelta| <= 1.5 LU, keyed-gate stop floor < -60 dBFS)
  if (metrics.hybridStopDb >= -60 || metrics.quadStopDb >= -60 || metrics.physStopDb >= -60 || metrics.fullStopDb >= -60) {
    throw new Error(`Keyed-gate stop floor failed: hybrid=${metrics.hybridStopDb}, quad=${metrics.quadStopDb}, phys=${metrics.physStopDb}, full=${metrics.fullStopDb}`);
  }
  for (const item of metrics.items) {
    for (const tr of item.tracks) {
      if (tr.dbtp > -1.0) throw new Error(`Peak above -1.0 dBTP on ${tr.file}: ${tr.dbtp}`);
      if (Math.abs(tr.monoDelta) > 1.5) throw new Error(`Mono delta > 1.5 LU on ${tr.file}: ${tr.monoDelta}`);
    }
  }
  return metrics;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const m = await runBenchmark();
  console.log(JSON.stringify({
    bankSource: m.bankSource,
    zoneCount: m.zoneCount,
    controlStopDb: +m.controlStopDb.toFixed(2),
    hybridStopDb: +m.hybridStopDb.toFixed(2),
    physStopDb: +m.physStopDb.toFixed(2),
    quadStopDb: +m.quadStopDb.toFixed(2),
    fullStopDb: +m.fullStopDb.toFixed(2),
    tracks: m.items.flatMap((i) => i.tracks.map((t) => ({ file: t.file, lufs: +t.lufs.toFixed(2), dbtp: +t.dbtp.toFixed(2), monoDelta: +t.monoDelta.toFixed(2) }))),
  }, null, 2));
}
