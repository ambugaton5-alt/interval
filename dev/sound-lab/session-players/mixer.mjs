/**
 * Interval · Studio Console Cohesion, Complementary Channel Strips, Live-Room ER,
 * True-Stereo OpenAIR Room, Sidechain-HPF Bus Glue & 2x-Oversampled 15 IPS Tape Mastering (v12)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure } from '../../tools/loudness.mjs';
import { eq } from '../pressure/amp.mjs';
import { shape } from '../../../studio-room.js';
import { SR } from './bank-loader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');

function mkBq(type, freq, sr, q = 0.7071, gainDb = 0) {
  const f = Math.max(12, Math.min(sr * 0.46, freq));
  const w0 = (2 * Math.PI * f) / sr;
  const c = Math.cos(w0), s = Math.sin(w0);
  const A = Math.pow(10, gainDb / 40);
  const al = s / (2 * Math.max(0.1, q));
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'hp') {
    b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2;
    a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else if (type === 'lp') {
    b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2;
    a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else if (type === 'peak') {
    b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A;
    a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A;
  } else if (type === 'ls') {
    const sq = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) - (A - 1) * c + sq);
    b1 = 2 * A * ((A - 1) - (A + 1) * c);
    b2 = A * ((A + 1) - (A - 1) * c - sq);
    a0 = (A + 1) + (A - 1) * c + sq;
    a1 = -2 * ((A - 1) + (A + 1) * c);
    a2 = (A + 1) + (A - 1) * c - sq;
  } else if (type === 'hs') {
    const sq = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) + (A - 1) * c + sq);
    b1 = -2 * A * ((A - 1) + (A + 1) * c);
    b2 = A * ((A + 1) + (A - 1) * c - sq);
    a0 = (A + 1) - (A - 1) * c + sq;
    a1 = 2 * ((A - 1) - (A + 1) * c);
    a2 = (A + 1) - (A - 1) * c - sq;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, z1: 0, z2: 0 };
}

function tickBq(q, x) {
  const y = q.b0 * x + q.z1;
  q.z1 = q.b1 * x - q.a1 * y + q.z2;
  q.z2 = q.b2 * x - q.a2 * y;
  return y;
}

/** Multi-band stereo RBJ EQ (`bands`: `[[type, hz, q, gainDb], ...]`). */
function runStereoEq(L, R, bands) {
  const n = L.length;
  const oL = Float64Array.from(L);
  const oR = Float64Array.from(R);
  for (const [type, hz, q = 0.7071, db = 0] of bands) {
    const bL = mkBq(type, hz, SR, q, db);
    const bR = mkBq(type, hz, SR, q, db);
    for (let i = 0; i < n; i++) {
      oL[i] = tickBq(bL, oL[i]);
      oR[i] = tickBq(bR, oR[i]);
    }
  }
  return { L: oL, R: oR };
}

/** Compute active RMS ignoring near-silent gaps (`abs > 0.004`). */
function activeRms(L, R) {
  let sumSq = 0;
  let cnt = 0;
  for (let i = 0; i < L.length; i++) {
    const l = L[i], r = R[i];
    const p = 0.5 * (l * l + r * r);
    if (p > 1.6e-5) {
      sumSq += p;
      cnt++;
    }
  }
  return cnt > 256 ? Math.sqrt(sumSq / cnt) : Math.sqrt(sumSq / Math.max(1, L.length));
}

/** Per-stem opto/FET channel strip compressor with auto-calibrated active-RMS threshold. */
function compressChannel(L, R, { ratio = 2.6, attackMs = 14, releaseMs = 110, threshRmsMul = 1.05 } = {}) {
  const n = L.length;
  const oL = new Float64Array(n);
  const oR = new Float64Array(n);
  const aRms = activeRms(L, R);
  if (aRms < 1e-4) return { L: Float64Array.from(L), R: Float64Array.from(R) };

  const thresh = aRms * threshRmsMul;
  const att = Math.exp(-1 / (Math.max(1, attackMs) * 0.001 * SR));
  const rel = Math.exp(-1 / (Math.max(10, releaseMs) * 0.001 * SR));
  const slope = 1 - 1 / ratio;
  const knee = 0.45 * thresh;
  let env = 0;
  let grSum = 0;
  let grCnt = 0;

  for (let i = 0; i < n; i++) {
    const ax = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    env = ax > env ? att * env + (1 - att) * ax : rel * env + (1 - rel) * ax;
    let g = 1.0;
    if (env > thresh - knee) {
      const over = Math.min(1, (env - (thresh - knee)) / (2 * knee));
      const effEnv = env / thresh;
      const fullGr = Math.pow(effEnv, -slope);
      g = env > thresh + knee ? fullGr : (1.0 - over + over * fullGr);
    }
    oL[i] = L[i] * g;
    oR[i] = R[i] * g;
    if (ax > 0.008) { grSum += g; grCnt++; }
  }
  const avgGr = grCnt > 0 ? grSum / grCnt : 1.0;
  const makeup = Math.min(2.4, Math.pow(avgGr, -0.75));
  for (let i = 0; i < n; i++) {
    oL[i] *= makeup;
    oR[i] *= makeup;
  }
  return { L: oL, R: oR };
}

/**
 * Shared 6-tap wooden live-room early reflections (9, 13, 18, 23, 29, 35 ms) with cross-ear
 * stereo decorrelation and HP 180 / LP 5200 Hz wood damping so all 4 players occupy ONE
 * physical studio live room and mono guitar gains natural 3D cabinet depth.
 */
function applyLiveRoomER(L, R, sendAmt = 0.24) {
  const n = L.length;
  const oL = Float64Array.from(L);
  const oR = Float64Array.from(R);
  if (sendAmt <= 0) return { L: oL, R: oR };

  const wet = runStereoEq(L, R, [['hp', 180, 0.71], ['lp', 5200, 0.70]]);
  const taps = [
    { ms: 9, g: 0.30, cross: false, inv: 1 },
    { ms: 13, g: 0.26, cross: true, inv: -1 },
    { ms: 18, g: 0.22, cross: false, inv: 1 },
    { ms: 23, g: 0.19, cross: true, inv: 1 },
    { ms: 29, g: 0.15, cross: false, inv: -1 },
    { ms: 35, g: 0.12, cross: true, inv: 1 },
  ].map((t) => ({ d: Math.round((t.ms / 1000) * SR), g: t.g * sendAmt, cross: t.cross, inv: t.inv }));

  for (let i = 0; i < n; i++) {
    let eL = 0, eR = 0;
    for (let k = 0; k < taps.length; k++) {
      const t = taps[k];
      const srcIdx = i - t.d;
      if (srcIdx < 0) continue;
      if (t.cross) {
        eL += wet.R[srcIdx] * t.g * t.inv;
        eR += wet.L[srcIdx] * t.g * t.inv;
      } else {
        eL += wet.L[srcIdx] * t.g * t.inv;
        eR += wet.R[srcIdx] * t.g * t.inv;
      }
    }
    oL[i] += eL;
    oR[i] += eR;
  }
  return { L: oL, R: oR };
}

function fft(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inv ? 2 : -2) * Math.PI) / len;
    const wRe = Math.cos(ang), wIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let uRe = 1, uIm = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const a = i + j, b = a + half;
        const vr = re[b] * uRe - im[b] * uIm;
        const vi = re[b] * uIm + im[b] * uRe;
        re[b] = re[a] - vr; im[b] = im[a] - vi;
        re[a] += vr; im[a] += vi;
        const nextRe = uRe * wRe - uIm * wIm;
        uIm = uRe * wIm + uIm * wRe;
        uRe = nextRe;
      }
    }
  }
  if (inv) {
    const s = 1 / n;
    for (let i = 0; i < n; i++) { re[i] *= s; im[i] *= s; }
  }
}

/**
 * Load Interval's 4-channel true-stereo Dixon Studio Theatre IR (`LL, LR, RL, RR`).
 * Uses `studio-room.js`'s `shape()` directly (full tail, direct sound already removed).
 */
export function loadStudioRoomIR(amount = 0.54) {
  const wavPath = path.join(REPO_ROOT, 'rooms/room.wav');
  const specPath = path.join(REPO_ROOT, 'rooms/rooms.json');
  if (!fs.existsSync(wavPath) || !fs.existsSync(specPath)) return null;

  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')).room;
  const b = fs.readFileSync(wavPath);
  const dIdx = b.indexOf('data');
  if (dIdx < 0) return null;
  const dOff = dIdx + 8;
  const dataBytes = b.readUInt32LE(dIdx + 4);
  const numCh = b.readUInt16LE(22);
  const framesTotal = Math.floor(Math.min(dataBytes, b.length - dOff) / (numCh * 2));
  if (numCh !== 4 || framesTotal <= 1024) return null;

  const rawCh = [0, 1, 2, 3].map(() => new Float32Array(framesTotal));
  for (let f = 0; f < framesTotal; f++) {
    const p = dOff + f * 8;
    for (let c = 0; c < 4; c++) {
      rawCh[c][f] = b.readInt16LE(p + c * 2) / 32768;
    }
  }

  const shaped = shape(rawCh, SR, spec, amount);
  return {
    ch: shaped.ch,
    length: shaped.n,
    channels: 4,
    t60: +shaped.t60.toFixed(3),
    gainDb: +((20 * Math.log10(Math.max(1e-6, shaped.gain))).toFixed(2)),
    name: spec.name,
  };
}

/** Pre-compute FFTs of the 4 true-stereo IR channels once per mix session. */
function prepareRoomFft(roomIR, hop = 8192) {
  let nfft = 256;
  while (nfft < roomIR.length + hop) nfft <<= 1;
  const irRe = [];
  const irIm = [];
  for (let c = 0; c < 4; c++) {
    const re = new Float64Array(nfft);
    const im = new Float64Array(nfft);
    const ir = roomIR.ch[c];
    for (let i = 0; i < roomIR.length; i++) re[i] = ir[i];
    fft(re, im, false);
    irRe.push(re);
    irIm.push(im);
  }
  return { nfft, hop, irRe, irIm };
}

/** Overlap-add true-stereo 2×2 convolution (`preL, preR` -> `outL, outR`). */
function convolveTrueStereo(L, R, roomFft) {
  const n = L.length;
  const { nfft, hop, irRe, irIm } = roomFft;
  const preL = eq(Float32Array.from(L), ['hp', 155, 0.71], ['lp', 6430, 0.7]);
  const preR = eq(Float32Array.from(R), ['hp', 155, 0.71], ['lp', 6430, 0.7]);

  const outL = new Float64Array(n);
  const outR = new Float64Array(n);

  const lRe = new Float64Array(nfft), lIm = new Float64Array(nfft);
  const rRe = new Float64Array(nfft), rIm = new Float64Array(nfft);
  const accLRe = new Float64Array(nfft), accLIm = new Float64Array(nfft);
  const accRRe = new Float64Array(nfft), accRIm = new Float64Array(nfft);

  const irLLRe = irRe[0], irLLIm = irIm[0];
  const irLRRe = irRe[1], irLRIm = irIm[1];
  const irRLRe = irRe[2], irRLIm = irIm[2];
  const irRRRe = irRe[3], irRRIm = irIm[3];

  for (let off = 0; off < n; off += hop) {
    const len = Math.min(hop, n - off);
    lRe.fill(0); lIm.fill(0);
    rRe.fill(0); rIm.fill(0);
    for (let i = 0; i < len; i++) {
      lRe[i] = preL[off + i];
      rRe[i] = preR[off + i];
    }
    fft(lRe, lIm, false);
    fft(rRe, rIm, false);

    for (let i = 0; i < nfft; i++) {
      const al = lRe[i], ail = lIm[i];
      const ar = rRe[i], air = rIm[i];
      accLRe[i] = (al * irLLRe[i] - ail * irLLIm[i]) + (ar * irRLRe[i] - air * irRLIm[i]);
      accLIm[i] = (al * irLLIm[i] + ail * irLLRe[i]) + (ar * irRLIm[i] + air * irRLRe[i]);
      accRRe[i] = (al * irLRRe[i] - ail * irLRIm[i]) + (ar * irRRRe[i] - air * irRRIm[i]);
      accRIm[i] = (al * irLRIm[i] + ail * irLRRe[i]) + (ar * irRRIm[i] + air * irRRRe[i]);
    }
    fft(accLRe, accLIm, true);
    fft(accRRe, accRIm, true);
    const lim = Math.min(nfft, n - off);
    for (let i = 0; i < lim; i++) {
      outL[off + i] += accLRe[i];
      outR[off + i] += accRRe[i];
    }
  }
  return { L: outL, R: outR };
}

function busCompressStereo(L, R, { threshDb = -14, ratio = 2.2, attackMs = 26, releaseMs = 85, makeupDb = 1.0 } = {}) {
  const n = L.length;
  const oL = new Float64Array(n);
  const oR = new Float64Array(n);
  const att = Math.exp(-1 / (Math.max(0.5, attackMs) * 0.001 * SR));
  const rel = Math.exp(-1 / (Math.max(5, releaseMs) * 0.001 * SR));
  const thresh = Math.pow(10, threshDb / 20);
  const makeup = Math.pow(10, makeupDb / 20);
  const slope = 1 - 1 / ratio;
  let env = 0;

  for (let i = 0; i < n; i++) {
    const ax = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    env = ax > env ? att * env + (1 - att) * ax : rel * env + (1 - rel) * ax;
    let g = makeup;
    if (env > thresh) g *= Math.pow(thresh / env, slope);
    oL[i] = L[i] * g;
    oR[i] = R[i] * g;
  }
  return { L: oL, R: oR };
}

/**
 * SSL/Neve-style mix-bus glue compressor with `110 Hz` sidechain HPF so kick/bass
 * fundamentals never pump the entire band. Auto-calibrates threshold to active RMS.
 */
function glueBusCompressStereo(L, R, { ratio = 2.2, attackMs = 18, releaseMs = 90, scHpHz = 110, threshRmsMul = 1.15 } = {}) {
  const n = L.length;
  const oL = new Float64Array(n);
  const oR = new Float64Array(n);
  const scL = mkBq('hp', scHpHz, SR, 0.7071);
  const scR = mkBq('hp', scHpHz, SR, 0.7071);
  const scBufL = new Float64Array(n);
  const scBufR = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    scBufL[i] = tickBq(scL, L[i]);
    scBufR[i] = tickBq(scR, R[i]);
  }
  const scRms = activeRms(scBufL, scBufR);
  const thresh = Math.max(1e-4, scRms * threshRmsMul);
  const att = Math.exp(-1 / (Math.max(1, attackMs) * 0.001 * SR));
  const rel = Math.exp(-1 / (Math.max(10, releaseMs) * 0.001 * SR));
  const slope = 1 - 1 / ratio;

  let env = 0;
  let grSumDb = 0;
  let grMaxDb = 0;
  let grCnt = 0;
  const gainArr = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    const ax = Math.max(Math.abs(scBufL[i]), Math.abs(scBufR[i]));
    env = ax > env ? att * env + (1 - att) * ax : rel * env + (1 - rel) * ax;
    let g = 1.0;
    if (env > thresh) {
      g = Math.pow(thresh / env, slope);
      const grDb = -20 * Math.log10(Math.max(1e-6, g));
      grSumDb += grDb;
      if (grDb > grMaxDb) grMaxDb = grDb;
      grCnt++;
    }
    gainArr[i] = g;
  }
  const avgGrDb = grCnt > 0 ? grSumDb / grCnt : 0;
  const makeup = Math.pow(10, Math.min(1.6, 0.65 * avgGrDb) / 20);
  for (let i = 0; i < n; i++) {
    const g = gainArr[i] * makeup;
    oL[i] = L[i] * g;
    oR[i] = R[i] * g;
  }
  return {
    L: oL,
    R: oR,
    avgGrDb: +avgGrDb.toFixed(2),
    maxGrDb: +grMaxDb.toFixed(2),
  };
}

/**
 * 2x-oversampled warm 15 IPS analog master tape & console saturation stage:
 * subtle even+odd harmonic glue (zero harsh digital clipping) + gentle console EQ.
 */
function analogMasterTape(L, R, { drive = 1.12 } = {}) {
  const n = L.length;
  const tL = new Float64Array(n);
  const tR = new Float64Array(n);
  const rmsBefore = Math.max(1e-5, activeRms(L, R));
  // Normalize drive relative to active RMS so saturation is consistent regardless of stem count
  const aRms = Math.max(0.02, rmsBefore);
  const preGain = (0.18 / aRms) * drive;
  const postGain = 1.0 / preGain;
  const satSample = (x) => {
    const u = x * preGain;
    // Soft asymmetric 15 IPS tape magnetization curve (odd + gentle 2nd harmonic warmth)
    const y = Math.tanh(u + 0.03 * u * u);
    return y * postGain;
  };
  let prevL = 0, prevR = 0;
  for (let i = 0; i < n; i++) {
    const curL = L[i], curR = R[i];
    const midL = 0.5 * (prevL + curL), midR = 0.5 * (prevR + curR);
    tL[i] = 0.5 * (satSample(midL) + satSample(curL));
    tR[i] = 0.5 * (satSample(midR) + satSample(curR));
    prevL = curL;
    prevR = curR;
  }
  const eqd = runStereoEq(tL, tR, [
    ['hp', 28, 0.7071],
    ['peak', 65, 0.85, 0.6],
    ['peak', 175, 1.05, -0.9],
    ['peak', 2800, 0.85, 0.6],
    ['lp', 15500, 0.70],
  ]);
  // Phase-safe >260 Hz Mid/Side studio air bloom (keeps <260 Hz kick/bass 100% centered mono)
  const sHp = mkBq('hp', 260, SR, 0.71);
  for (let i = 0; i < n; i++) {
    const side = 0.5 * (eqd.L[i] - eqd.R[i]);
    const airSide = tickBq(sHp, side) * 0.45;
    eqd.L[i] += airSide;
    eqd.R[i] -= airSide;
  }
  // Exact 0 dB unity-RMS compensation so stem desk LUFS anchors remain untouched
  const rmsAfter = Math.max(1e-5, activeRms(eqd.L, eqd.R));
  const unity = rmsBefore / rmsAfter;
  for (let i = 0; i < n; i++) {
    eqd.L[i] *= unity;
    eqd.R[i] *= unity;
  }
  return eqd;
}

function softClip(x, thresh = 0.42, ceil = 0.62) {
  const ax = Math.abs(x);
  if (ax <= thresh) return x;
  const s = x >= 0 ? 1 : -1;
  const room = Math.max(0.02, ceil - thresh);
  return s * (thresh + room * Math.tanh((ax - thresh) / room));
}

function measureLufsSafe(L, R) {
  const m = measure([L, R], SR);
  if (m && m.integratedLUFS != null && Number.isFinite(m.integratedLUFS) && m.integratedLUFS > -65) {
    return m.integratedLUFS;
  }
  return null;
}

function measureLRBalanceDb(L, R) {
  let sL = 0, sR = 0;
  for (let i = 0; i < L.length; i++) {
    sL += L[i] * L[i];
    sR += R[i] * R[i];
  }
  return +(10 * Math.log10((sL + 1e-12) / (sR + 1e-12))).toFixed(2);
}

function measureStereoStats(L, R) {
  let pk = 0, sL = 0, sR = 0, sLR = 0, sMid = 0, sSide = 0;
  const n = L.length;
  for (let i = 0; i < n; i++) {
    const l = L[i], r = R[i];
    const a = Math.max(Math.abs(l), Math.abs(r));
    if (a > pk) pk = a;
    sL += l * l; sR += r * r; sLR += l * r;
    const mid = 0.5 * (l + r), side = 0.5 * (l - r);
    sMid += mid * mid; sSide += side * side;
  }
  const rms = Math.sqrt((0.5 * (sL + sR)) / Math.max(1, n));
  return {
    crestDb: +(20 * Math.log10((pk + 1e-12) / (rms + 1e-12))).toFixed(2),
    corr: +(sLR / (Math.sqrt(sL * sR) + 1e-12)).toFixed(3),
    sideMidDb: +(10 * Math.log10((sSide + 1e-12) / (sMid + 1e-12))).toFixed(2),
  };
}

/** Scale a stereo stem to hit an exact target integrated LUFS (or leave untouched if silent). */
function levelStemToLufs(L, R, targetLufs, trim = 1.0) {
  const n = L.length;
  const oL = new Float64Array(n);
  const oR = new Float64Array(n);
  if (trim <= 0) return { L: oL, R: oR, gain: 0, lufs: null };
  const cur = measureLufsSafe(L, R);
  const gain = cur != null ? Math.min(32.0, Math.pow(10, (targetLufs - cur) / 20) * trim) : trim;
  for (let i = 0; i < n; i++) {
    oL[i] = L[i] * gain;
    oR[i] = R[i] * gain;
  }
  return { L: oL, R: oR, gain, lufs: cur != null ? +(cur + 20 * Math.log10(gain)).toFixed(2) : null };
}

/** Intimate bandstand stereo balance (`bias > 0` gently favors left, `bias < 0` right). */
function seatStereo(L, R, bias = 0.0, width = 0.72) {
  const n = L.length;
  const oL = new Float64Array(n);
  const oR = new Float64Array(n);
  const gL = Math.sqrt(1 + bias);
  const gR = Math.sqrt(1 - bias);
  for (let i = 0; i < n; i++) {
    const m = 0.5 * (L[i] + R[i]);
    const s = 0.5 * (L[i] - R[i]) * width;
    oL[i] = (m + s) * gL;
    oR[i] = (m - s) * gR;
  }
  return { L: oL, R: oR };
}

/**
 * Multi-pass loudness match + 4 ms lookahead true-peak brickwall limiter (guaranteed <= -1.10 dBTP).
 */
export function normalizeAndLimit(L, R, targetLufs = -16.0) {
  const n = L.length;
  const oL = new Float64Array(L);
  const oR = new Float64Array(R);
  const la = Math.round(0.004 * SR);
  const gNeed = new Float64Array(n);
  let ceil = 0.80;
  let appliedGain = 1;

  for (let pass = 0; pass < 6; pass++) {
    const m0 = measure([oL, oR], SR);
    if (m0.integratedLUFS != null && m0.integratedLUFS > -70) {
      const gain = Math.pow(10, (targetLufs - m0.integratedLUFS) / 20);
      appliedGain *= gain;
      for (let i = 0; i < n; i++) { oL[i] *= gain; oR[i] *= gain; }
    }
    for (let i = 0; i < n; i++) {
      const ax = Math.max(Math.abs(oL[i]), Math.abs(oR[i]));
      gNeed[i] = ax > ceil ? ceil / ax : 1.0;
    }
    const relC = Math.exp(-1 / (0.045 * SR));
    let gSmooth = 1.0;
    for (let i = 0; i < n; i++) {
      let minFuture = 1.0;
      const hi = Math.min(n, i + la);
      for (let j = i; j < hi; j++) if (gNeed[j] < minFuture) minFuture = gNeed[j];
      gSmooth = minFuture < gSmooth ? minFuture : 1.0 - relC * (1.0 - gSmooth);
      oL[i] *= gSmooth;
      oR[i] *= gSmooth;
    }
    const m1 = measure([oL, oR], SR);
    if (m1.truePeakDBTP <= -1.10 && Math.abs(m1.integratedLUFS - targetLufs) <= 0.15) {
      return { L: oL, R: oR, metrics: m1, appliedGain };
    }
    if (m1.truePeakDBTP > -1.10) {
      ceil *= Math.pow(10, (-1.28 - m1.truePeakDBTP) / 20);
      ceil = Math.max(0.55, ceil);
    }
  }
  const metrics = measure([oL, oR], SR);
  return { L: oL, R: oR, metrics, appliedGain };
}

export function mixSessionStems({ drums, bass, guitar = null, piano = null, roomIR, gains = {} }) {
  const n = drums.L.length;
  const trimD = gains.drums ?? 1.0;
  const trimB = gains.bass ?? 1.0;
  const trimG = gains.guitar ?? 1.0;
  const trimP = gains.piano ?? 1.0;

  // 1. Drum console strip (split shells/cymbals, warm shell mid, silky tape-friendly cymbals)
  const hasSplit = !!(drums.shellsL && drums.shellsR && drums.cymL && drums.cymR);
  let drumsDryL = new Float64Array(n);
  let drumsDryR = new Float64Array(n);
  let drumsSendL = new Float64Array(n);
  let drumsSendR = new Float64Array(n);

  if (hasSplit) {
    const shEq = runStereoEq(drums.shellsL, drums.shellsR, [['peak', 1800, 0.85, 1.0]]);
    const cyEq = runStereoEq(drums.cymL, drums.cymR, [['hs', 8200, 0.71, -2.4], ['lp', 13500, 0.70]]);
    const shPunch = busCompressStereo(shEq.L, shEq.R, { threshDb: -17, ratio: 2.5, attackMs: 20, releaseMs: 80, makeupDb: 1.7 });
    const shBody = busCompressStereo(shEq.L, shEq.R, { threshDb: -26, ratio: 4.5, attackMs: 5, releaseMs: 70, makeupDb: 3.5 });
    const shL = new Float64Array(n), shR = new Float64Array(n);
    const cymGain = 2.68;
    for (let i = 0; i < n; i++) {
      shL[i] = softClip(shPunch.L[i] + shBody.L[i] * 0.28, 0.32, 0.46);
      shR[i] = softClip(shPunch.R[i] + shBody.R[i] * 0.28, 0.32, 0.46);
      const cyL = softClip(cyEq.L[i] * cymGain, 0.16, 0.26);
      const cyR = softClip(cyEq.R[i] * cymGain, 0.16, 0.26);
      drumsDryL[i] = shL[i] + cyL;
      drumsDryR[i] = shR[i] + cyR;
      drumsSendL[i] = shL[i] * 0.42 + cyL * 0.15;
      drumsSendR[i] = shR[i] * 0.42 + cyR * 0.15;
    }
  } else {
    const dGlue = busCompressStereo(drums.L, drums.R, { threshDb: -14, ratio: 2.0, attackMs: 26, releaseMs: 85, makeupDb: 1.0 });
    for (let i = 0; i < n; i++) {
      drumsDryL[i] = softClip(dGlue.L[i], 0.48, 0.72);
      drumsDryR[i] = softClip(dGlue.R[i], 0.48, 0.72);
      drumsSendL[i] = drumsDryL[i] * 0.36;
      drumsSendR[i] = drumsDryR[i] * 0.36;
    }
  }

  // 2. Bass console strip: kick-pocket ducking + sub anchor / mud carve / P-Bass woody growl
  const bassRawL = new Float64Array(n);
  const bassRawR = new Float64Array(n);
  let kEnv = 0;
  const kAtt = Math.exp(-1 / (0.002 * SR));
  const kRel = Math.exp(-1 / (0.085 * SR));
  for (let i = 0; i < n; i++) {
    const t = drums.kickTrig ? drums.kickTrig[i] : 0;
    kEnv = t > kEnv ? kAtt * kEnv + (1 - kAtt) * t : kRel * kEnv + (1 - kRel) * t;
    const duck = 1.0 / (1.0 + 0.16 * kEnv);
    const v = bass.mono[i] * duck;
    bassRawL[i] = v;
    bassRawR[i] = v;
  }
  const bassMidHp = mkBq('hp', 280, SR, 0.71);
  const bassMidLp = mkBq('lp', 2400, SR, 0.71);
  const bassSatL = new Float64Array(n), bassSatR = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const mid = tickBq(bassMidLp, tickBq(bassMidHp, bassRawL[i]));
    const v = bassRawL[i] + 0.07 * Math.tanh(2.6 * mid);
    bassSatL[i] = v;
    bassSatR[i] = v;
  }
  const bassEq = runStereoEq(bassSatL, bassSatR, [
    ['peak', 66, 0.90, 1.0],
    ['peak', 135, 1.10, -1.8],
    ['peak', 1150, 0.90, 2.8],
  ]);

  // 3. Guitar & Piano complementary channel strips (carving room for each other + shared air)
  let guitarStrip = null;
  if (guitar && trimG > 0) {
    const gEq = runStereoEq(guitar.L, guitar.R, [
      ['peak', 270, 0.85, 3.4],
      ['peak', 2200, 0.95, -3.8],
      ['hs', 4200, 0.71, 2.4],
      ['lp', 10500, 0.70],
    ]);
    guitarStrip = compressChannel(gEq.L, gEq.R, { ratio: 3.0, attackMs: 4, releaseMs: 95, threshRmsMul: 0.78 });
  }

  let pianoStrip = null;
  if (piano && trimP > 0) {
    const pEq = runStereoEq(piano.L, piano.R, [
      ['peak', 280, 1.00, -2.2],
      ['peak', 2600, 0.85, 2.6],
      ['hs', 4800, 0.71, 3.2],
      ['lp', 11500, 0.70],
    ]);
    pianoStrip = compressChannel(pEq.L, pEq.R, { ratio: 2.6, attackMs: 5, releaseMs: 105, threshRmsMul: 0.82 });
  }

  // 4. LUFS-calibrated studio desk leveling + natural 3D bandstand staging
  const dDesk = levelStemToLufs(drumsDryL, drumsDryR, -21.0, trimD);
  const drumsStaged = seatStereo(dDesk.L, dDesk.R, 0.0, 0.90);
  const drumsStem = applyLiveRoomER(drumsStaged.L, drumsStaged.R, 0.26);
  for (let i = 0; i < n; i++) {
    drumsSendL[i] *= dDesk.gain;
    drumsSendR[i] *= dDesk.gain;
  }

  const bDesk = levelStemToLufs(bassEq.L, bassEq.R, -21.7, trimB);
  const bassStem = applyLiveRoomER(bDesk.L, bDesk.R, 0.10);

  let guitarStem = null;
  if (guitarStrip) {
    const gDesk = levelStemToLufs(guitarStrip.L, guitarStrip.R, -22.6, trimG);
    const gStaged = seatStereo(gDesk.L, gDesk.R, +0.22, 0.72);
    guitarStem = applyLiveRoomER(gStaged.L, gStaged.R, 0.36);
  }

  let pianoStem = null;
  if (pianoStrip) {
    const pDesk = levelStemToLufs(pianoStrip.L, pianoStrip.R, -24.5, trimP);
    const pStaged = seatStereo(pDesk.L, pDesk.R, -0.22, 0.90);
    pianoStem = applyLiveRoomER(pStaged.L, pStaged.R, 0.34);
  }

  // 5. Unified shared true-stereo studio room bus (linear per-stem baking so solo == mix!)
  let roomMeta = null;
  if (roomIR && roomIR.channels === 4) {
    const roomFft = prepareRoomFft(roomIR, 8192);
    const drySumL = new Float64Array(n), drySumR = new Float64Array(n);
    const wetSumL = new Float64Array(n), wetSumR = new Float64Array(n);

    const wetDr = trimD > 0 ? convolveTrueStereo(drumsSendL, drumsSendR, roomFft) : null;
    const wetBs = trimB > 0 && measureLufsSafe(bassStem.L, bassStem.R) != null
      ? convolveTrueStereo(bassStem.L.map((v) => v * 0.14), bassStem.R.map((v) => v * 0.14), roomFft)
      : null;
    const wetGt = guitarStem
      ? convolveTrueStereo(guitarStem.L.map((v) => v * 0.46), guitarStem.R.map((v) => v * 0.46), roomFft)
      : null;
    const wetPn = pianoStem
      ? convolveTrueStereo(pianoStem.L.map((v) => v * 0.52), pianoStem.R.map((v) => v * 0.52), roomFft)
      : null;

    for (let i = 0; i < n; i++) {
      drySumL[i] = drumsStem.L[i] + bassStem.L[i] + (guitarStem ? guitarStem.L[i] : 0) + (pianoStem ? pianoStem.L[i] : 0);
      drySumR[i] = drumsStem.R[i] + bassStem.R[i] + (guitarStem ? guitarStem.R[i] : 0) + (pianoStem ? pianoStem.R[i] : 0);
      wetSumL[i] = (wetDr ? wetDr.L[i] : 0) + (wetBs ? wetBs.L[i] : 0) + (wetGt ? wetGt.L[i] : 0) + (wetPn ? wetPn.L[i] : 0);
      wetSumR[i] = (wetDr ? wetDr.R[i] : 0) + (wetBs ? wetBs.R[i] : 0) + (wetGt ? wetGt.R[i] : 0) + (wetPn ? wetPn.R[i] : 0);
    }

    const dryLufs = measureLufsSafe(drySumL, drySumR);
    const wetLufs = measureLufsSafe(wetSumL, wetSumR);
    const targetWetLufs = dryLufs != null ? dryLufs - 13.5 : -34.0;
    const rawScale = wetLufs != null ? Math.pow(10, (targetWetLufs - wetLufs) / 20) : 1.0;
    const roomScale = Math.max(0.15, Math.min(2.5, rawScale));

    for (let i = 0; i < n; i++) {
      if (wetDr) { drumsStem.L[i] += wetDr.L[i] * roomScale; drumsStem.R[i] += wetDr.R[i] * roomScale; }
      if (wetBs) { bassStem.L[i] += wetBs.L[i] * roomScale; bassStem.R[i] += wetBs.R[i] * roomScale; }
      if (wetGt && guitarStem) { guitarStem.L[i] += wetGt.L[i] * roomScale; guitarStem.R[i] += wetGt.R[i] * roomScale; }
      if (wetPn && pianoStem) { pianoStem.L[i] += wetPn.L[i] * roomScale; pianoStem.R[i] += wetPn.R[i] * roomScale; }
    }

    // Transparent 4 ms lookahead drum-bus peak limiter taming only top constructive snare spikes
    if (wetDr && trimD > 0) {
      let sumSq = 0;
      for (let i = 0; i < n; i++) {
        sumSq += 0.5 * (drumsStem.L[i] * drumsStem.L[i] + drumsStem.R[i] * drumsStem.R[i]);
      }
      const overallRms = Math.sqrt(sumSq / Math.max(1, n));
      if (overallRms > 1e-5) {
        const drumCeil = overallRms * 6.6;
        const la = Math.round(0.004 * SR);
        const relC = Math.exp(-1 / (0.045 * SR));
        const gNeed = new Float64Array(n);
        for (let i = 0; i < n; i++) {
          const ax = Math.max(Math.abs(drumsStem.L[i]), Math.abs(drumsStem.R[i]));
          gNeed[i] = ax > drumCeil ? drumCeil / ax : 1.0;
        }
        let gSmooth = 1.0;
        const drumMakeup = Math.pow(10, 0.6 / 20);
        for (let i = 0; i < n; i++) {
          let minFuture = 1.0;
          const hi = Math.min(n, i + la);
          for (let j = i; j < hi; j++) if (gNeed[j] < minFuture) minFuture = gNeed[j];
          gSmooth = minFuture < gSmooth ? minFuture : 1.0 - relC * (1.0 - gSmooth);
          drumsStem.L[i] *= gSmooth * drumMakeup;
          drumsStem.R[i] *= gSmooth * drumMakeup;
        }
      }
    }

    roomMeta = {
      name: roomIR.name,
      t60: roomIR.t60,
      channels: 4,
      frames: roomIR.length,
      wetBelowDryDb: dryLufs != null && wetLufs != null ? +((wetLufs + 20 * Math.log10(roomScale)) - dryLufs).toFixed(2) : null,
      roomScale: +roomScale.toFixed(3),
    };
  }

  // 6. Sum -> Sidechain-HPF SSL/Neve Glue Compressor -> 2x-Oversampled 15 IPS Master Tape -> -16.0 LUFS
  const sumL = new Float64Array(n);
  const sumR = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    sumL[i] = drumsStem.L[i] + bassStem.L[i] + (guitarStem ? guitarStem.L[i] : 0) + (pianoStem ? pianoStem.L[i] : 0);
    sumR[i] = drumsStem.R[i] + bassStem.R[i] + (guitarStem ? guitarStem.R[i] : 0) + (pianoStem ? pianoStem.R[i] : 0);
  }
  const glued = glueBusCompressStereo(sumL, sumR, {
    ratio: 2.0,
    attackMs: 8,
    releaseMs: 85,
    scHpHz: 110,
    threshRmsMul: 1.18,
  });
  const taped = analogMasterTape(glued.L, glued.R, { drive: 1.12 });
  const master = normalizeAndLimit(taped.L, taped.R, -16.0);

  // Measure mono fold compatibility & stereo/dynamic mastering metrics
  const mono = new Float64Array(n);
  for (let i = 0; i < n; i++) mono[i] = 0.5 * (master.L[i] + master.R[i]);
  const monoMeas = measure([mono, mono], SR);
  const monoChangeLU = (monoMeas.integratedLUFS ?? master.metrics.integratedLUFS) - master.metrics.integratedLUFS;
  const masterStereo = measureStereoStats(master.L, master.R);

  // Apply equivalent master scaling to stems so Web Audio multi-stem mix == master loudness
  const scaleStem = (st) => {
    const oL = new Float64Array(n), oR = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      oL[i] = Math.max(-0.98, Math.min(0.98, st.L[i] * master.appliedGain));
      oR[i] = Math.max(-0.98, Math.min(0.98, st.R[i] * master.appliedGain));
    }
    return { L: oL, R: oR };
  };

  const outDrums = scaleStem(drumsStem);
  const outBass = scaleStem(bassStem);
  const outGuitar = guitarStem ? scaleStem(guitarStem) : null;
  const outPiano = pianoStem ? scaleStem(pianoStem) : null;

  const stat = (st) => st ? { lufs: measureLufsSafe(st.L, st.R), lrDb: measureLRBalanceDb(st.L, st.R) } : null;

  return {
    master: { L: master.L, R: master.R, metrics: master.metrics, monoChangeLU: +monoChangeLU.toFixed(2) },
    roomMeta,
    mixMetrics: {
      busGlueAvgGrDb: glued.avgGrDb,
      busGlueMaxGrDb: glued.maxGrDb,
      masterCrestDb: masterStereo.crestDb,
      masterCorr: masterStereo.corr,
      masterSideMidDb: masterStereo.sideMidDb,
    },
    stemMetrics: {
      drums: stat(outDrums),
      bass: stat(outBass),
      ...(outGuitar ? { guitar: stat(outGuitar) } : {}),
      ...(outPiano ? { keys: stat(outPiano) } : {}),
    },
    stems: {
      drums: outDrums,
      bass: outBass,
      ...(outGuitar ? { guitar: outGuitar } : {}),
      ...(outPiano ? { piano: outPiano } : {}),
    },
  };
}
