/* Interval · DIY Metal DI Pack Auto-Slicer, Pitch/Polarity/QA & Pack Builder
 * Pure Node.js WAV reader/writer (16/24/32-bit PCM/float) + optional FFmpeg Opus export.
 * Reads recorded MiniFuse DI WAV + cue manifest -> outputs metal-di-0.wav + metal-di.json
 * directly loadable by guitarist-engine.js.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readWavMono, resampleLinearOrCubic } from '../guitarist-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DI_OUT = path.resolve(__dirname, '../di');

function rms(buf, start = 0, len = buf.length - start) {
  let s = 0;
  const end = Math.min(buf.length, start + len);
  if (end <= start) return 0;
  for (let i = start; i < end; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / (end - start));
}

function measurePitchCents(samples, sr, midi, startSec = 0.045, durSec = 0.14) {
  const targetFreq = 440 * Math.pow(2, (midi - 69) / 12);
  const period = sr / targetFreq;
  const i0 = Math.round(startSec * sr);
  const n = Math.round(durSec * sr);
  if (i0 + n >= samples.length) return { cents: 0, confidence: 0 };

  const seg = samples.subarray(i0, i0 + n);
  const lo = Math.max(8, Math.floor(period * 0.90));
  const hi = Math.min(Math.floor(n * 0.55), Math.ceil(period * 1.10));
  if (hi <= lo + 2) return { cents: 0, confidence: 0 };

  const cmpLen = n - hi;
  const aRms = rms(seg, 0, cmpLen);
  if (aRms < 1e-5) return { cents: 0, confidence: 0 };

  const scores = new Float64Array(hi - lo + 1);
  let bestK = 0;
  let bestVal = -1;
  for (let k = lo; k <= hi; k++) {
    let dot = 0;
    let bSq = 0;
    for (let j = 0; j < cmpLen; j++) {
      const a = seg[j], b = seg[j + k];
      dot += a * b;
      bSq += b * b;
    }
    const corr = dot / (aRms * Math.sqrt(bSq / cmpLen) * cmpLen + 1e-12);
    scores[k - lo] = corr;
    if (corr > bestVal) { bestVal = corr; bestK = k - lo; }
  }

  let delta = 0;
  if (bestK > 0 && bestK < scores.length - 1) {
    const l = scores[bestK - 1], c = scores[bestK], r = scores[bestK + 1];
    const denom = 2 * c - l - r;
    if (Math.abs(denom) > 1e-9) delta = 0.5 * (r - l) / denom;
  }
  const estPeriod = lo + bestK + delta;
  const cents = 1200 * Math.log2(estPeriod / period);
  return { cents: +cents.toFixed(2), confidence: +bestVal.toFixed(3) };
}

function findOnsetSample(seg, sr) {
  let peak = 0;
  let peakIdx = 0;
  const searchEnd = Math.min(seg.length, Math.round(0.42 * sr));
  for (let i = 0; i < searchEnd; i++) {
    const a = Math.abs(seg[i]);
    if (a > peak) { peak = a; peakIdx = i; }
  }
  if (peak < 1e-4) return { onset: 0, peak };
  const thresh = peak * 0.14;
  let firstHit = peakIdx;
  for (let i = 0; i <= peakIdx; i++) {
    if (Math.abs(seg[i]) >= thresh) { firstHit = i; break; }
  }
  // Retain 1.5 ms (72 frames @ 48 kHz) pre-roll ahead of transient
  const preRoll = Math.round(0.0015 * sr);
  return { onset: Math.max(0, firstHit - preRoll), peak };
}

function writeWav24Mono(filePath, samples, sr = 48000) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 3);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 3, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 3, 28);
  buf.writeUInt16LE(3, 32);
  buf.writeUInt16LE(24, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 3, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(0.999999, samples[i]));
    const iv = Math.round(v * 8388607);
    buf.writeIntLE(iv, 44 + i * 3, 3);
  }
  fs.writeFileSync(filePath, buf);
}

export function sliceDiPack({
  wavPath,
  manifestPath,
  outDir = DEFAULT_DI_OUT,
  encodeOpus = true,
}) {
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const raw = readWavMono(wavPath);
  const sr = 48000;
  const samples = raw.sr === sr ? raw.samples : resampleLinearOrCubic(raw.samples, raw.sr, sr);

  const chunks = [];
  const zones = [];
  const qa = { clipped: [], noisy: [], lowConfidence: [], polarityFlipped: 0 };
  const refWaves = new Map();
  let cursor = 0;

  // Lead-in silence + impulse mark for integrity checks
  const head = new Float32Array(1024);
  head[512] = 0.75;
  chunks.push(head);
  cursor += head.length;

  for (const cue of manifest.cues) {
    const winStart = Math.max(0, Math.round((cue.expectedTimeSec - 0.12) * sr));
    const winEnd = Math.min(samples.length, Math.round((cue.expectedTimeSec + cue.maxLenSec + 0.18) * sr));
    if (winEnd - winStart < Math.round(0.08 * sr)) continue;

    const searchWin = samples.subarray(winStart, Math.min(winEnd, winStart + Math.round(0.55 * sr)));
    const { onset, peak } = findOnsetSample(searchWin, sr);
    const sliceStart = winStart + onset;
    const maxFrames = Math.round(cue.maxLenSec * sr);
    const sliceEnd = Math.min(winEnd, sliceStart + maxFrames);
    const cut = Float32Array.from(samples.subarray(sliceStart, sliceEnd));
    if (cut.length < Math.round(0.06 * sr)) continue;

    // QA checks: clipping & pre-attack noise floor
    if (peak >= 0.966) qa.clipped.push(cue.id);
    const preFloor = rms(samples, Math.max(0, sliceStart - Math.round(0.03 * sr)), Math.round(0.025 * sr));
    if (preFloor > 0.004) qa.noisy.push({ id: cue.id, floorDb: +(20 * Math.log10(preFloor)).toFixed(1) });

    // Remove subtle DC offset per cut + 0.75 ms micro fade-in + 12 ms tail fade-out
    let mean = 0;
    for (let i = 0; i < cut.length; i++) mean += cut[i];
    mean /= cut.length;
    const fadeIn = Math.max(4, Math.round(0.00075 * sr));
    const fadeOut = Math.min(cut.length >> 2, Math.round(0.012 * sr));
    for (let i = 0; i < cut.length; i++) {
      let g = 1.0;
      if (i < fadeIn) g = i / fadeIn;
      else if (i >= cut.length - fadeOut) g = (cut.length - 1 - i) / fadeOut;
      cut[i] = (cut[i] - mean) * g;
    }

    // Polarity alignment across round robins of the same (midi, art)
    const polKey = `${cue.midi}:${cue.art}`;
    const cmpN = Math.min(cut.length, Math.round(0.025 * sr));
    if (!refWaves.has(polKey)) {
      refWaves.set(polKey, cut.subarray(0, cmpN));
    } else {
      const ref = refWaves.get(polKey);
      let dot = 0;
      for (let i = 0; i < Math.min(ref.length, cmpN); i++) dot += ref[i] * cut[i];
      if (dot < 0) {
        for (let i = 0; i < cut.length; i++) cut[i] = -cut[i];
        qa.polarityFlipped++;
      }
    }

    // Pitch calibration (skipped for unpitched dead chokes)
    let tune = 0;
    if (cue.art !== 'choke') {
      const pInfo = measurePitchCents(cut, sr, cue.midi, 0.035, Math.min(0.14, (cut.length / sr) - 0.045));
      tune = pInfo.cents;
      if (pInfo.confidence < 0.72) qa.lowConfidence.push({ id: cue.id, confidence: pInfo.confidence });
    }

    // Preserve natural dynamic ratio while calibrating overall pack level toward -16 dBFS peak RMS
    const earlyRms = rms(cut, 0, Math.min(cut.length, Math.round(0.12 * sr)));
    const targetRms = cue.art === 'open' ? 0.14 : cue.art === 'half_mute' ? 0.11 : cue.art === 'tight_mute' ? 0.095 : 0.065;
    const normGain = earlyRms > 1e-4 ? Math.min(3.5, Math.max(0.35, targetRms / earlyRms)) : 1.0;
    for (let i = 0; i < cut.length; i++) cut[i] = Math.max(-0.98, Math.min(0.98, cut[i] * normGain));

    const onsetOffsetMs = +(((sliceStart - Math.round(cue.expectedTimeSec * sr)) / sr) * 1000).toFixed(2);
    zones.push({
      id: cue.id,
      root: cue.midi,
      lo: cue.midi - 1,
      hi: cue.midi + 1,
      art: cue.art,
      dir: cue.dir,
      str: cue.str,
      fret: cue.fret,
      part: 0,
      start: cursor,
      len: cut.length,
      tune,
      pm: cue.art === 'tight_mute' ? 0.85 : cue.art === 'half_mute' ? 0.45 : cue.art === 'choke' ? 1.0 : 0,
      onsetOffsetMs,
    });

    chunks.push(cut);
    cursor += cut.length;
    const pad = new Float32Array(256);
    chunks.push(pad);
    cursor += pad.length;
  }

  const merged = new Float32Array(cursor);
  let pos = 0;
  for (const c of chunks) { merged.set(c, pos); pos += c.length; }

  const wavOutPath = path.join(outDir, 'metal-di-0.wav');
  writeWav24Mono(wavOutPath, merged, sr);

  const opusOutPath = path.join(outDir, 'metal-di-0.opus');
  let hasOpus = false;
  if (encodeOpus) {
    const ff = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-v', 'error', '-i', wavOutPath, '-c:a', 'libopus', '-b:a', '112k', '-ar', '48000', opusOutPath], { windowsHide: true });
    if (!ff.error && ff.status === 0 && fs.existsSync(opusOutPath)) hasOpus = true;
  }

  const packManifest = {
    format: 'interval-metal-di',
    version: 1,
    sr,
    channels: 1,
    gainDb: 0,
    license: 'Interval Original Recording (100% Owned)',
    parts: [{ file: 'metal-di-0.wav', ...(hasOpus ? { opusFile: 'metal-di-0.opus' } : {}), frames: merged.length }],
    zones,
  };
  const jsonOutPath = path.join(outDir, 'metal-di.json');
  fs.writeFileSync(jsonOutPath, JSON.stringify(packManifest, null, 2), 'utf8');

  return { jsonOutPath, wavOutPath, opusOutPath: hasOpus ? opusOutPath : null, zoneCount: zones.length, qa };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : null;
  };
  const wavPath = getArg('--wav');
  const manifestPath = getArg('--manifest');
  const outDir = getArg('--out') || DEFAULT_DI_OUT;
  if (!wavPath || !manifestPath) {
    console.error('Usage: node slice-di-pack.mjs --wav <recorded.wav> --manifest <manifest.json> [--out <dir>]');
    process.exit(1);
  }
  const res = sliceDiPack({ wavPath, manifestPath, outDir });
  console.log(JSON.stringify(res, null, 2));
}
