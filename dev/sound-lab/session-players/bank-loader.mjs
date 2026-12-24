/**
 * Interval · Shared Decoded HD Bank Loader & Per-Zone Contact Calibrator (48 kHz)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DECODED_DIR } from './decode-banks.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
export const SR = 48000;

function readF32(filePath) {
  const buf = fs.readFileSync(filePath);
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength >> 2);
}

/**
 * Load stereo or mono drum kit aligned to 48 kHz with transient detection.
 * Mono kits (e.g. `lofi`, channels === 1) read `${kitName}-0.f32` and alias R = L cleanly.
 */
export function loadStereoKit(kitName = 'punch') {
  const meta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'kits', `${kitName}.json`), 'utf8'));
  const isMono = (meta.channels || 2) === 1;
  const L = isMono
    ? readF32(path.join(DECODED_DIR, `${kitName}-0.f32`))
    : readF32(path.join(DECODED_DIR, `${kitName}-0-L.f32`));
  const R = isMono ? L : readF32(path.join(DECODED_DIR, `${kitName}-0-R.f32`));
  const ratio = SR / (meta.sr || 44100);

  const zones = [];
  for (const z of meta.zones || []) {
    let start = Math.round(z.start * ratio);
    let len = Math.max(64, Math.min(Math.min(L.length, R.length) - start, Math.round(z.len * ratio)));
    // Locate transient onset within first ~140 ms (pedal hats have slightly longer foot approach)
    const scanLen = Math.min(len, Math.round(0.14 * SR));
    let pk = 0;
    for (let i = 0; i < scanLen; i++) {
      const a = Math.max(Math.abs(L[start + i]), Math.abs(R[start + i]));
      if (a > pk) pk = a;
    }
    if (pk > 1e-4) {
      const thr = pk * (z.lane === 'P' ? 0.16 : 0.06);
      let on = 0;
      for (let i = 0; i < scanLen; i++) {
        if (Math.max(Math.abs(L[start + i]), Math.abs(R[start + i])) >= thr) {
          on = i;
          break;
        }
      }
      const preRoll = z.lane === 'P' ? 48 : 14;
      const trim = Math.max(0, on - preRoll);
      start += trim;
      len -= trim;
    }
    // Measure early body RMS (100 ms) + peak for calibrated per-lane level matching
    const rmsLen = Math.min(len, Math.round(0.10 * SR));
    let sumSq = 0;
    let bodyPk = 0;
    for (let i = 0; i < rmsLen; i++) {
      const l = L[start + i], r = R[start + i];
      sumSq += l * l + r * r;
      const a = Math.max(Math.abs(l), Math.abs(r));
      if (a > bodyPk) bodyPk = a;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, 2 * rmsLen));
    zones.push({ ...z, start, len, rms: Math.max(1e-5, rms), pk: Math.max(1e-4, bodyPk) });
  }

  // Calibrated lane weights (shell-forward studio balance: punchy kick/snare/toms, silky controlled cymbals)
  const laneRmsTarget = {
    K: 0.145,
    S: 0.136,
    X: 0.076,
    T: 0.106,
    M: 0.108,
    F: 0.114,
    H: 0.036,
    P: 0.022,
    O: 0.036,
    R: 0.042,
    B: 0.038,
    C: 0.036,
  };
  return { name: kitName, L, R, zones, laneRmsTarget };
}

/**
 * Universal velocity + round-robin zone selector.
 * 1) Prefers `[vlo, vhi)` ranges when present (fixes `ep-hd`, `moonlight`, `meta` where `z.v` is constant!).
 * 2) Falls back to nearest `z.v` grouping when `vlo`/`vhi` are absent (e.g. `strokes`, drum kits).
 * 3) Rotates cleanly across round-robin candidates via `rrMap`.
 */
export function selectZone(zones, vel, rrMap, rrKey, rng) {
  if (!zones || !zones.length) return null;
  let pool = [];
  const hasRanges = zones.some((z) => z.vlo != null && z.vhi != null);
  if (hasRanges) {
    pool = zones.filter((z) => z.vlo != null && z.vhi != null && vel >= z.vlo && vel < z.vhi);
    if (!pool.length) {
      let bestD = 1e9;
      for (const z of zones) {
        if (z.vlo == null || z.vhi == null) continue;
        const mid = 0.5 * (z.vlo + z.vhi);
        const d = Math.abs(mid - vel);
        if (d < bestD - 0.04) { bestD = d; pool = [z]; }
        else if (d <= bestD + 0.04) pool.push(z);
      }
    }
  }
  if (!pool.length) {
    let bestD = 1e9;
    for (const z of zones) {
      const d = Math.abs((z.v ?? 0.7) - vel);
      if (d < bestD - 0.08) { bestD = d; pool = [z]; }
      else if (d <= bestD + 0.08) pool.push(z);
    }
  }
  if (!pool.length) pool = zones;
  const idx = (rrMap.get(rrKey) ?? Math.floor((rng ? rng() : Math.random()) * pool.length)) % pool.length;
  rrMap.set(rrKey, idx + 1);
  return pool[idx];
}

/**
 * Load stereo or mono keyboard/melodic instrument (`piano-hd`, `moonlight`, `meta`, `ep-hd`) at 48 kHz.
 * Mono banks (e.g. `ep-hd`) alias R = L cleanly.
 */
export function loadStereoInstrument(bankName = 'piano-hd') {
  const meta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'inst', `${bankName}.json`), 'utf8'));
  const isMono = (meta.channels || 1) === 1;
  const ratio = SR / (meta.sr || 44100);
  const partsL = [];
  const partsR = [];
  for (let i = 0; i < (meta.parts || []).length; i++) {
    if (isMono) {
      const m = readF32(path.join(DECODED_DIR, `${bankName}-${i}.f32`));
      partsL.push(m);
      partsR.push(m);
    } else {
      partsL.push(readF32(path.join(DECODED_DIR, `${bankName}-${i}-L.f32`)));
      partsR.push(readF32(path.join(DECODED_DIR, `${bankName}-${i}-R.f32`)));
    }
  }

  const zones = [];
  for (const z of meta.zones || []) {
    const pL = partsL[z.part || 0];
    const pR = partsR[z.part || 0];
    const start = Math.round(z.start * ratio);
    const len = Math.max(64, Math.min(Math.min(pL.length, pR.length) - start, Math.round(z.len * ratio)));
    const scanLen = Math.min(len, Math.round(0.08 * SR));
    let pk = 0;
    for (let i = 0; i < scanLen; i++) {
      const a = Math.max(Math.abs(pL[start + i]), Math.abs(pR[start + i]));
      if (a > pk) pk = a;
    }
    let contact = 0;
    if (pk > 1e-5) {
      for (let i = 0; i < scanLen; i++) {
        if (Math.max(Math.abs(pL[start + i]), Math.abs(pR[start + i])) >= pk * 0.14) {
          contact = Math.max(0, i - 36);
          break;
        }
      }
    }
    const measLen = Math.min(len - contact, Math.round(0.14 * SR));
    let sumSq = 0;
    for (let i = 0; i < measLen; i++) {
      const l = pL[start + contact + i], r = pR[start + contact + i];
      sumSq += l * l + r * r;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, 2 * measLen));
    zones.push({ ...z, start, len, contact, rms: Math.max(1e-5, rms), pk });
  }
  return { name: bankName, meta, partsL, partsR, zones, isMono };
}

/**
 * Load stereo 6-velocity-layer `piano-hd` (Salamander Grand V3) at 48 kHz.
 */
export function loadStereoPiano() {
  return loadStereoInstrument('piano-hd');
}

/**
 * Load mono concatenated bank (`bass-hd`, `electric-hd`, `strokes`, `lead`) at 48 kHz.
 */
export function loadMonoBank(bankName) {
  const meta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'inst', `${bankName}.json`), 'utf8'));
  const ratio = SR / (meta.sr || 48000);
  const parts = [];
  const offsets = [];
  let total = 0;
  for (let i = 0; i < (meta.parts || []).length; i++) {
    const p = readF32(path.join(DECODED_DIR, `${bankName}-${i}.f32`));
    parts.push(p);
    offsets.push(total);
    total += p.length;
  }
  const pcm = new Float32Array(total);
  for (let i = 0; i < parts.length; i++) pcm.set(parts[i], offsets[i]);

  const zones = [];
  for (const z of meta.zones || []) {
    const base = offsets[z.part || 0] || 0;
    let start = base + Math.round(z.start * ratio);
    let len = Math.max(64, Math.min(pcm.length - start, Math.round(z.len * ratio)));
    // Locate sample transient cleanly with safety pre-roll
    const scanLen = Math.min(len, Math.round(0.06 * SR));
    let pk = 0;
    for (let i = 0; i < scanLen; i++) {
      const a = Math.abs(pcm[start + i]);
      if (a > pk) pk = a;
    }
    if (pk > 1e-4) {
      let on = 0;
      for (let i = 0; i < scanLen; i++) {
        if (Math.abs(pcm[start + i]) >= pk * 0.06) { on = i; break; }
      }
      const trim = Math.max(0, on - 24);
      start += trim;
      len -= trim;
    }
    const rmsLen = Math.min(len, Math.round(0.11 * SR));
    let sumSq = 0;
    for (let i = 0; i < rmsLen; i++) sumSq += pcm[start + i] * pcm[start + i];
    const rms = Math.sqrt(sumSq / Math.max(1, rmsLen));
    zones.push({ ...z, start, len, rms: Math.max(1e-5, rms), pk });
  }
  return { name: bankName, meta, pcm, zones };
}

/**
 * Simple 4-point Cubic Hermite sample read for clickless pitch/slide resampling.
 */
export function readCubic(buf, idx) {
  const i = idx | 0;
  if (i < 1 || i + 2 >= buf.length) return (i >= 0 && i < buf.length) ? buf[i] : 0;
  const t = idx - i;
  const y0 = buf[i - 1], y1 = buf[i], y2 = buf[i + 1], y3 = buf[i + 2];
  const c0 = y1;
  const c1 = 0.5 * (y2 - y0);
  const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
  const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
  return ((c3 * t + c2) * t + c1) * t + c0;
}
