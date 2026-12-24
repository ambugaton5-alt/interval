/* Interval · Articulation-Aware Metal Guitarist Engine ($0 Core / Zero-Outreach)
 * Converts musical riff/chord/lead plans into dry, polyphonic 48 kHz DI audio per guitarist
 * (Rhythm L, Rhythm R, Center Lead) with independent string state, picking rules,
 * re-pluck contact damping, hard-attack pitch bloom, and energy-scaled hand stops.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_8_STRING_TUNING = [30, 35, 40, 45, 50, 55, 59, 64]; // F#1 B1 E2 A2 D3 G3 B3 E4
export const DEFAULT_6_STRING_TUNING = [40, 45, 50, 55, 59, 64];         // E2 A2 D3 G3 B3 E4

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Decode 16-bit / 24-bit / 32-bit float mono/stereo WAV into { sr, samples: Float32Array }
export function readWavMono(filePath) {
  const b = fs.readFileSync(filePath);
  const tag = (i) => b.toString('latin1', i, i + 4);
  if (b.length < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') {
    throw new Error(`Invalid WAV header: ${filePath}`);
  }
  let fmt = null, data = null;
  for (let i = 12; i + 8 <= b.length;) {
    const id = tag(i);
    const sz = b.readUInt32LE(i + 4);
    const next = i + 8 + sz + (sz & 1);
    if (id === 'fmt ') fmt = b.subarray(i + 8, i + 8 + sz);
    else if (id === 'data') data = b.subarray(i + 8, Math.min(b.length, i + 8 + sz));
    i = next;
  }
  if (!fmt || !data) throw new Error(`Missing fmt/data chunks: ${filePath}`);
  const format = fmt.readUInt16LE(0);
  const ch = fmt.readUInt16LE(2);
  const sr = fmt.readUInt32LE(4);
  const bits = fmt.readUInt16LE(14);
  const step = bits >> 3;
  const stride = step * ch;
  const frames = Math.floor(data.length / stride);
  const out = new Float32Array(frames);
  const scale = Math.pow(2, bits - 1);
  for (let i = 0, off = 0; i < frames; i++) {
    let sum = 0;
    for (let c = 0; c < ch; c++) {
      const v = format === 3 ? data.readFloatLE(off) : data.readIntLE(off, step) / scale;
      sum += v;
      off += step;
    }
    out[i] = sum / ch;
  }
  return { sr, samples: out };
}

// 4-point Cubic Hermite interpolation for clean pitch shift & dynamic pitch bloom
function readCubic(buf, idx) {
  const i = idx | 0;
  if (i < 0 || i >= buf.length) return 0;
  const t = idx - i;
  const y0 = i > 0 ? buf[i - 1] : buf[0];
  const y1 = buf[i];
  const y2 = i + 1 < buf.length ? buf[i + 1] : 0;
  const y3 = i + 2 < buf.length ? buf[i + 2] : 0;
  const c0 = y1;
  const c1 = 0.5 * (y2 - y0);
  const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
  const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
  return ((c3 * t + c2) * t + c1) * t + c0;
}

// Resample mono Float32 buffer to target sample rate using Cubic Hermite
export function resampleLinearOrCubic(samples, srcSr, dstSr) {
  if (srcSr === dstSr) return samples;
  const ratio = srcSr / dstSr;
  const outLen = Math.max(1, Math.round(samples.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) out[i] = readCubic(samples, i * ratio);
  return out;
}

/**
 * Load unified Metal DI Bank:
 * 1) Prefers bespoke DIY capture pack at dev/sound-lab/metal-overhaul/di/metal-di.json
 * 2) Falls back cleanly to Interval's cached/decoded verified DI banks (strokes, chug, electric-hd, lead)
 */
export function loadMetalDIBank({
  diManifestPath = path.join(__dirname, 'di', 'metal-di.json'),
  decodedCacheDir = path.join(__dirname, '..', 'out', 'metal-overhaul', 'decoded'),
  targetSr = 48000,
  inMemoryBank = null,
} = {}) {
  if (inMemoryBank) return inMemoryBank;

  const zones = [];
  const pickContacts = [];
  const buffers = [];
  let sourceKind = 'interval-fallback';

  // Priority 1: Owner's DIY recorded metal-di.json pack
  if (diManifestPath && fs.existsSync(diManifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(diManifestPath, 'utf8'));
    const baseDir = path.dirname(diManifestPath);
    const partOffsets = [];
    const sr = manifest.sr || targetSr;
    const chunks = [];
    let total = 0;
    for (const part of manifest.parts || []) {
      const pFile = path.join(baseDir, part.file);
      const wav = readWavMono(pFile);
      const pcm = resampleLinearOrCubic(wav.samples, wav.sr, targetSr);
      partOffsets.push({ offset: total, ratio: targetSr / wav.sr });
      chunks.push(pcm);
      total += pcm.length;
    }
    const merged = new Float32Array(total);
    for (let i = 0; i < chunks.length; i++) merged.set(chunks[i], partOffsets[i].offset);
    buffers.push(merged);
    const gain = Math.pow(10, (manifest.gainDb || 0) / 20);
    for (const z of manifest.zones || []) {
      const po = partOffsets[z.part || 0] || { offset: 0, ratio: targetSr / sr };
      zones.push({
        id: z.id || `diy_${zones.length}`,
        root: z.root,
        lo: z.lo ?? z.root - 1,
        hi: z.hi ?? z.root + 1,
        art: z.art || (z.pm ? 'tight_mute' : 'open'),
        dir: z.dir || 'any',
        velTier: z.velTier || 'hard',
        bufIdx: 0,
        start: po.offset + Math.round(z.start * po.ratio),
        len: Math.round(z.len * po.ratio),
        tune: z.tune || 0,
        gain: gain * (z.gain ?? 1.0),
        pm: z.pm ?? (z.art === 'tight_mute' ? 0.85 : z.art === 'half_mute' ? 0.45 : z.art === 'choke' ? 1.0 : 0),
        str: z.str ?? -1,
      });
    }
    sourceKind = 'diy-metal-di';
    return { sr: targetSr, sourceKind, buffers, zones, pickContacts };
  }

  // Priority 2: Decoded Interval verified DI banks (strokes + chug + electric-hd + lead)
  const repoRoot = path.resolve(__dirname, '../../..');
  const bankNames = ['strokes', 'chug', 'electric-hd', 'lead'];
  for (const name of bankNames) {
    const jsonPath = path.join(repoRoot, 'inst', `${name}.json`);
    if (!fs.existsSync(jsonPath)) continue;
    const meta = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const parts = [];
    let partFound = true;
    for (let pi = 0; pi < (meta.parts || []).length; pi++) {
      const decFile = path.join(decodedCacheDir, `${name}-${pi}.f32`);
      const wavFile = path.join(decodedCacheDir, `${name}-${pi}.wav`);
      if (fs.existsSync(decFile)) {
        const raw = fs.readFileSync(decFile);
        parts.push({ sr: targetSr, samples: new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength >> 2) });
      } else if (fs.existsSync(wavFile)) {
        const wav = readWavMono(wavFile);
        parts.push({ sr: targetSr, samples: resampleLinearOrCubic(wav.samples, wav.sr, targetSr) });
      } else {
        partFound = false;
        break;
      }
    }
    if (!partFound) continue;

    const bufIdx = buffers.length;
    const partOffsets = [];
    let total = 0;
    for (const p of parts) {
      partOffsets.push(total);
      total += p.samples.length;
    }
    const merged = new Float32Array(total);
    for (let i = 0; i < parts.length; i++) merged.set(parts[i].samples, partOffsets[i]);
    buffers.push(merged);

    const ratio = targetSr / (meta.sr || 32000);
    // Realistic passive humbucker DI scaling (~0.22-0.32 peak per string, zero polyphonic clipping)
    const gain = Math.pow(10, (meta.gainDb || 0) / 20) * 0.26;
    let markShift = 0;
    if (meta.mark && meta.zones && meta.zones.length) {
      const expMark = Math.round(meta.mark * ratio);
      const firstZoneStart = Math.round(meta.zones[0].start * ratio);
      const lo = Math.max(0, expMark - 512);
      const hi = Math.min(firstZoneStart - 16, expMark + 512);
      let pkVal = 0, pkIdx = expMark;
      for (let i = lo; i < hi; i++) {
        const av = Math.abs(parts[0].samples[i]);
        if (av > pkVal) { pkVal = av; pkIdx = i; }
      }
      if (pkVal > 0.35 && Math.abs(pkIdx - expMark) <= 512) markShift = pkIdx - expMark;
    }

    for (let zi = 0; zi < (meta.zones || []).length; zi++) {
      const z = meta.zones[zi];
      const off = (partOffsets[z.part || 0] || 0) + (z.part ? 0 : markShift);
      const startFrame = off + Math.round(z.start * ratio);
      const lenFrames = Math.round(z.len * ratio);
      if (name === 'strokes' && z.art === 'pick') {
        pickContacts.push({
          id: z.id || `pick_${zi}`,
          side: (z.id || '').startsWith('neck') ? 'neck' : 'bridge',
          bufIdx,
          start: startFrame,
          len: lenFrames,
          gain: gain * 0.65,
        });
        continue;
      }
      let art = 'open';
      if (name === 'strokes') {
        if (z.art === 'palm' || z.art === 'guided') art = 'tight_mute';
        else if (z.art === 'short' || z.art === 'staccato') art = 'half_mute';
        else if (z.art === 'soft') art = 'open_med';
        else art = 'open';
      } else if (name === 'chug') {
        art = z.pm ? 'tight_mute' : 'open';
      } else if (name === 'electric-hd') {
        if (z.pm) art = 'tight_mute';
        else if (z.vhi && z.vhi < 0.7) art = 'open_med';
      } else if (name === 'lead' && z.pm) {
        art = 'tight_mute';
      }
      // Auto-trim leading MP3 silence (< 5% of peak inside first 45 ms) with 0.5 ms safety pre-roll
      let trimStart = startFrame;
      let trimLen = lenFrames;
      const scanMax = Math.min(lenFrames, Math.round(0.045 * targetSr), merged.length - startFrame);
      if (scanMax > 48 && startFrame >= 0) {
        let zPk = 0;
        for (let i = 0; i < scanMax; i++) {
          const av = Math.abs(merged[startFrame + i]);
          if (av > zPk) zPk = av;
        }
        const thresh = zPk * 0.05;
        if (thresh > 1e-4) {
          let onset = 0;
          for (let i = 0; i < scanMax; i++) {
            if (Math.abs(merged[startFrame + i]) >= thresh) { onset = i; break; }
          }
          const shift = Math.max(0, onset - Math.round(0.0005 * targetSr));
          if (shift > 0 && trimLen - shift >= 64) {
            trimStart += shift;
            trimLen -= shift;
          }
        }
      }
      zones.push({
        id: z.id || `${name}_${zi}`,
        bank: name,
        root: z.root,
        lo: z.lo ?? z.root,
        hi: z.hi ?? z.root,
        art,
        dir: zi % 2 === 0 ? 'down' : 'up',
        velTier: z.vhi && z.vhi < 0.7 ? 'med' : 'hard',
        bufIdx,
        start: trimStart,
        len: trimLen,
        tune: z.tune || 0,
        gain,
        pm: z.pm ? (art === 'half_mute' ? 0.45 : 0.85) : 0,
        str: z.str ?? -1,
      });
    }
  }

  return { sr: targetSr, sourceKind, buffers, zones, pickContacts };
}

class StringVoice {
  constructor(sr) {
    this.sr = sr;
    this.active = false;
    this.pcm = null;
    this.start = 0;
    this.end = 0;
    this.pos = 0;
    this.rate = 1;
    this.gain = 1;
    this.env = 0;
    this.attInc = 1;
    this.relMul = 1;
    this.releasing = false;
    this.stopRamping = false;
    this.stopStep = 0;
    this.lp = 0;
    this.lpPole = 1.0;
    this.lpTargetPole = 1.0;
    this.lpLiftRate = 0;
    this.tiltPrev = 0;
    this.upTilt = 0;
    this.bloomCents = 0;
    this.bloomMul = 0;
    this.slideCents = 0;
    this.slideStep = 0;
    this.bendTargetCents = 0;
    this.bendDelayFrames = 0;
    this.bendDurFrames = 1;
    this.vibDepthCents = 0;
    this.vibPhase = 0;
    this.vibPhaseInc = 0;
    this.vibDelayFrames = 0;
    this.pickPcm = null;
    this.pickPos = 0;
    this.pickEnd = 0;
    this.pickGain = 0;
    this.clickLeft = 0;
    this.clickAmp = 0;
    this.clickLp = 0;
    this.snapLp = 0;
    this.snapEnv = 0;
    this.snapMul = 0.999;
    this.posTilt = 0;
    this.shiftLeft = 0;
    this.shiftLen = 1;
    this.shiftAmp = 0;
    this.shiftLp1 = 0;
    this.shiftLp2 = 0;
    this.scrapeLeft = 0;
    this.scrapeLen = 1;
    this.scrapeAmp = 0;
    this.scrapePhase = 0;
    this.scrapeF0 = 2800;
    this.scrapeF1 = 4800;
    this.scrapeLp1 = 0;
    this.scrapeLp2 = 0;
    this.airLp = 0;
    this.airEnv = 0;
    this.airMul = 0.999;
    this.pinchOn = false;
    this.pinchFreq = 0;
    this.pinchPhase = 0;
    this.pinchEnv = 0;
    this.pinchDecay = 0.9999;
    this.pinchHp = 0;
    this.pinchHpPrev = 0;
    this.swellFrames = 0;
    this.preBendCents = 0;
    this.feedbackOn = false;
    this.feedbackFreq = 0;
    this.feedbackPhase = 0;
    this.feedbackEnv = 0;
    this.decayMul = 1.0;
    this.age = 0;
    this.noteId = 0;
  }

  trigger({
    pcm, start, len, rate, gain, upStroke = false,
    palmLevel = 0, synthMute = false,
    legato = false, palmLift = false,
    slideFrom = 0, slideMs = 75,
    bendCents = 0, bendDelayMs = 45, bendMs = 140,
    preBendCents = 0, swellMs = 0, deadStrum = false, feedback = false, feedbackFreq = 0,
    vibrato = null,
    bloomCents = 0, bloomMs = 55,
    pickContact = null, pickPcm = null, pickGain = 0,
    clickAmp = 0, snapAmt = 0, posTilt = 0, fretJump = 0,
    woundScrape = 0, pinch = false, pinchFreq = 0, noteId = 0, rng = Math.random,
  }) {
    this.active = true;
    this.pcm = pcm;
    this.start = start;
    this.end = Math.min(pcm.length - 3, start + len);
    const isSwell = swellMs > 0;
    this.swellFrames = isSwell ? Math.max(8, Math.round(swellMs * 0.001 * this.sr)) : 0;
    this.pos = (legato || isSwell) ? Math.min(this.end - 4, start + Math.round((isSwell ? 0.022 : 0.014) * this.sr)) : start;
    this.rate = rate;
    this.gain = deadStrum ? gain * 0.68 : gain;
    this.env = 0;
    this.attackDone = false;
    this.attInc = 1 / Math.max(1, Math.round((legato ? 0.006 : 0.0012) * this.sr));
    this.releasing = false;
    this.stopRamping = false;
    this.stopStep = 0;
    this.relMul = Math.exp(-6.9 / Math.max(16, 0.025 * this.sr));
    this.age = 0;
    this.lp = 0;
    // Synthesized mute darkening when bank lacks dedicated half_mute/tight_mute cut
    this.lpPole = deadStrum
      ? 0.42
      : legato
        ? 0.72
        : synthMute
          ? clamp(1.0 - palmLevel * 0.68, 0.22, 1.0)
          : (upStroke ? 0.88 : 1.0);
    this.lpTargetPole = (palmLift && !deadStrum) ? 0.98 : this.lpPole;
    this.lpLiftRate = (palmLift && !deadStrum) ? (this.lpTargetPole - this.lpPole) / Math.max(1, Math.round(0.095 * this.sr)) : 0;
    this.decayMul = deadStrum
      ? Math.exp(-1 / (0.032 * this.sr))
      : (synthMute && !palmLift)
        ? Math.exp(-1 / (Math.max(0.035, 0.26 - palmLevel * 0.19) * this.sr))
        : 1.0;
    this.upTilt = (!legato && !isSwell && upStroke) ? 0.16 : 0.0;
    this.tiltPrev = 0;
    this.bloomCents = (legato || isSwell || deadStrum) ? 0 : bloomCents;
    this.bloomMul = this.bloomCents > 0 ? Math.exp(-1 / (Math.max(15, bloomMs) * 0.001 * this.sr)) : 0;
    this.slideCents = slideFrom ? slideFrom * 100 : 0;
    this.slideStep = this.slideCents !== 0 ? Math.exp(-4.6 / Math.max(8, Math.round(slideMs * 0.001 * this.sr))) : 0;
    this.bendTargetCents = bendCents || 0;
    this.preBendCents = preBendCents || 0;
    this.bendDelayFrames = Math.round((bendDelayMs || 45) * 0.001 * this.sr);
    this.bendDurFrames = Math.max(1, Math.round((bendMs || 140) * 0.001 * this.sr));
    if (vibrato && vibrato.depthCents > 0) {
      this.vibDepthCents = vibrato.depthCents;
      this.vibPhase = 0;
      this.vibPhaseInc = (2 * Math.PI * (vibrato.rateHz || 5.4)) / this.sr;
      this.vibDelayFrames = Math.round((vibrato.delayMs || 160) * 0.001 * this.sr);
    } else {
      this.vibDepthCents = 0;
    }
    if (!legato && !isSwell && pickContact && pickPcm) {
      this.pickPcm = pickPcm;
      this.pickPos = pickContact.start;
      this.pickEnd = Math.min(pickPcm.length - 1, pickContact.start + pickContact.len);
      this.pickGain = deadStrum ? pickGain * 1.35 : pickGain;
      this.clickLeft = 0;
    } else {
      this.pickPcm = null;
      this.pickGain = 0;
      this.clickLeft = (!legato && !isSwell && clickAmp > 0) ? Math.round(0.0028 * this.sr) : 0;
    }
    this.clickAmp = deadStrum ? Math.max(clickAmp, 0.024) : clickAmp;
    this.clickLp = 0;
    this.snapLp = 0;
    this.snapEnv = (legato || isSwell) ? 0 : snapAmt;
    this.snapMul = Math.exp(-1 / (0.022 * this.sr));
    this.posTilt = posTilt;
    if (!legato && !isSwell && fretJump >= 2) {
      this.shiftLen = Math.round((0.024 + rng() * 0.016) * this.sr);
      this.shiftLeft = this.shiftLen;
      this.shiftAmp = Math.min(0.032, 0.014 + fretJump * 0.0025);
      this.shiftLp1 = this.shiftLp2 = 0;
    } else {
      this.shiftLeft = 0;
    }
    // 48 kHz wound-wire pick-scrape chirp + upper-air exciter (breaks past 32 kHz MP3 ceiling!)
    if (!legato && !isSwell && woundScrape > 0) {
      this.scrapeLen = Math.round((0.003 + rng() * 0.0028) * this.sr);
      this.scrapeLeft = this.scrapeLen;
      this.scrapeAmp = deadStrum ? woundScrape * 1.3 : woundScrape;
      this.scrapePhase = 0;
      const shift = upStroke ? 1.15 : 0.94;
      this.scrapeF0 = (2500 + rng() * 600) * shift;
      this.scrapeF1 = (4600 + rng() * 900) * shift;
      this.scrapeLp1 = this.scrapeLp2 = 0;
    } else {
      this.scrapeLeft = 0;
    }
    this.airLp = 0;
    this.airEnv = (!legato && !isSwell && !synthMute && !deadStrum) ? Math.min(0.45, snapAmt * 0.45) : 0;
    this.airMul = Math.exp(-1 / (0.045 * this.sr));

    // Delayed amp-to-string harmonic feedback bloom
    this.feedbackOn = !!(feedback && feedbackFreq > 70);
    this.feedbackFreq = feedbackFreq || 0;
    this.feedbackPhase = 0;
    this.feedbackEnv = 0;

    // Artificial pinch harmonic squeal (thumb node suppresses fundamental & excites 3x/4x partial)
    this.pinchOn = !!(pinch && pinchFreq > 120);
    this.pinchFreq = pinchFreq || 0;
    this.pinchPhase = 0;
    this.pinchEnv = this.pinchOn ? 1.0 : 0;
    this.pinchDecay = Math.exp(-1 / (0.95 * this.sr));
    this.pinchHp = this.pinchHpPrev = 0;
    this.noteId = noteId || 0;
    this.rng = rng;
  }

  // Smooth 5.5 ms contact damping when the same string is re-picked
  dampRepluck(ms = 5.5) {
    if (!this.active || this.stopRamping) return;
    this.stopRamping = true;
    this.stopStep = Math.max(1e-4, 1 / Math.max(8, Math.round(ms * 0.001 * this.sr)));
    this.releasing = true;
  }

  // Musical note release / hand stop (8–18 ms)
  release(ms = 12) {
    if (!this.active || this.releasing) return;
    this.releasing = true;
    this.relMul = Math.exp(-6.9 / Math.max(12, Math.round(ms * 0.001 * this.sr)));
  }

  tick() {
    if (!this.active) return 0;
    if (this.pos >= this.end) { this.active = false; return 0; }

    if (this.stopRamping) {
      this.env -= this.stopStep;
      if (this.env <= 0) { this.active = false; return 0; }
    } else if (this.releasing) {
      this.env *= this.relMul;
      if (this.env < 1e-4) { this.active = false; return 0; }
    } else if (!this.attackDone) {
      this.env = Math.min(1.0, this.env + this.attInc);
      if (this.env >= 1.0) this.attackDone = true;
    }

    if (this.decayMul < 1.0 && this.age > this.sr * 0.018) {
      this.env *= this.decayMul;
      if (this.env < 1e-4) { this.active = false; return 0; }
    }

    let centsMod = 0;
    if (this.bloomCents > 0.05) {
      centsMod += this.bloomCents;
      this.bloomCents *= this.bloomMul;
    }
    if (Math.abs(this.slideCents) > 0.25) {
      centsMod += this.slideCents;
      this.slideCents *= this.slideStep;
    }
    if (this.preBendCents !== 0) {
      if (this.age <= this.bendDelayFrames) {
        centsMod += this.preBendCents;
      } else {
        const p = Math.min(1, (this.age - this.bendDelayFrames) / this.bendDurFrames);
        centsMod += this.preBendCents * (1 - (0.5 - 0.5 * Math.cos(Math.PI * p)));
      }
    }
    if (this.bendTargetCents !== 0 && this.age > this.bendDelayFrames) {
      const p = Math.min(1, (this.age - this.bendDelayFrames) / this.bendDurFrames);
      centsMod += this.bendTargetCents * (0.5 - 0.5 * Math.cos(Math.PI * p));
    }
    if (this.vibDepthCents > 0 && this.age > this.vibDelayFrames) {
      const ramp = Math.min(1, (this.age - this.vibDelayFrames) / (0.14 * this.sr));
      centsMod += Math.sin(this.vibPhase) * this.vibDepthCents * ramp;
      this.vibPhase += this.vibPhaseInc;
    }
    const stepRate = centsMod !== 0 ? this.rate * Math.pow(2, centsMod / 1200) : this.rate;

    let s = readCubic(this.pcm, this.pos);
    this.pos += stepRate;
    this.age++;

    if (this.lpLiftRate > 0 && this.lpPole < this.lpTargetPole) {
      this.lpPole = Math.min(this.lpTargetPole, this.lpPole + this.lpLiftRate);
    }
    if (this.lpPole < 0.999) {
      this.lp += this.lpPole * (s - this.lp);
      s = this.lp;
    }
    if (this.upTilt > 0 || this.posTilt !== 0) {
      const diff = s - this.tiltPrev;
      this.tiltPrev = s;
      s += diff * (this.upTilt + this.posTilt);
    }
    // Velocity-coupled 22 ms dynamic pick-attack brightness shelf (> 1.8 kHz)
    if (this.snapEnv > 0.002) {
      this.snapLp += 0.21 * (s - this.snapLp);
      s += (s - this.snapLp) * this.snapEnv;
      this.snapEnv *= this.snapMul;
    }
    // 48 kHz clean upper-air harmonic sparkle (restores crisp > 4 kHz steel pick shimmer)
    if (this.airEnv > 0.002) {
      this.airLp += 0.42 * (s - this.airLp);
      const hi = s - this.airLp;
      s += Math.tanh(hi * 3.2) * this.airEnv * 0.42;
      this.airEnv *= this.airMul;
    }
    // 48 kHz wound-wire micro-scrape chirp
    if (this.scrapeLeft > 0) {
      const p = 1 - this.scrapeLeft / this.scrapeLen;
      const env = Math.sin(Math.PI * p);
      const fCur = this.scrapeF0 + (this.scrapeF1 - this.scrapeF0) * p;
      this.scrapePhase += (2 * Math.PI * fCur) / this.sr;
      const raw = Math.sin(this.scrapePhase) * 0.65 + (this.rng() - 0.5) * 0.85;
      this.scrapeLp1 += 0.55 * (raw - this.scrapeLp1);
      this.scrapeLp2 += 0.22 * (this.scrapeLp1 - this.scrapeLp2);
      s += (this.scrapeLp1 - this.scrapeLp2) * env * this.scrapeAmp;
      this.scrapeLeft--;
    }
    // Artificial pinch harmonic squeal (tracks slide/bend/vibrato centsMod cleanly!)
    if (this.pinchOn && this.pinchEnv > 0.002) {
      // Highpass away fundamental body so thumb-muted pinch screams clearly
      this.pinchHp = 0.86 * (this.pinchHp + s - this.pinchHpPrev);
      this.pinchHpPrev = s;
      const fPinch = this.pinchFreq * Math.pow(2, centsMod / 1200);
      this.pinchPhase += (2 * Math.PI * fPinch) / this.sr;
      const att = Math.min(1, this.age / (0.018 * this.sr));
      const squeal = (Math.sin(this.pinchPhase) * 0.72 + Math.sin(this.pinchPhase * 2) * 0.22) * att * this.pinchEnv;
      s = this.pinchHp * 0.45 + squeal * 0.52;
      this.pinchEnv *= this.pinchDecay;
    }
    if (this.pickPcm && this.pickPos < this.pickEnd) {
      const pIdx = this.pickPos++;
      const fade = Math.min(1, (this.pickEnd - pIdx) / 96);
      s += this.pickPcm[pIdx] * this.pickGain * fade;
    } else if (this.clickLeft > 0) {
      this.clickLeft--;
      const n = (this.rng() - 0.5) * this.clickAmp;
      this.clickLp += 0.35 * (n - this.clickLp);
      s += this.clickLp;
    }
    // Subtle wound-string fret-shift wire scrape noise
    if (this.shiftLeft > 0) {
      const p = 1 - this.shiftLeft / this.shiftLen;
      const env = Math.sin(Math.PI * p);
      const raw = (this.rng() - 0.5) * 2;
      this.shiftLp1 += 0.38 * (raw - this.shiftLp1);
      this.shiftLp2 += 0.14 * (this.shiftLp1 - this.shiftLp2);
      s += (this.shiftLp1 - this.shiftLp2) * env * this.shiftAmp;
      this.shiftLeft--;
    }
    // Delayed amp-to-string harmonic feedback overtone bloom
    if (this.feedbackOn && this.age > 0.34 * this.sr) {
      this.feedbackEnv = Math.min(1, this.feedbackEnv + 1 / (0.85 * this.sr));
      const fCur = this.feedbackFreq * Math.pow(2, centsMod / 1200);
      this.feedbackPhase += (2 * Math.PI * fCur) / this.sr;
      const harmonic = Math.sin(this.feedbackPhase * 2) * 0.62 + Math.sin(this.feedbackPhase * 3) * 0.34;
      const trem = 0.72 + 0.28 * Math.sin(2 * Math.PI * 4.2 * (this.age / this.sr));
      s += harmonic * this.feedbackEnv * trem * 0.045;
    }
    const swellMul = this.swellFrames > 0
      ? (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, this.age / this.swellFrames)))
      : 1.0;
    return s * this.gain * this.env * swellMul;
  }
}

export class GuitaristEngine {
  constructor(bank, {
    sr = 48000,
    seed = 2026,
    tuning = DEFAULT_8_STRING_TUNING,
    style = 'djent',
    role = 'any',
    humanizeMs = 3.2,
  } = {}) {
    this.bank = bank;
    this.sr = sr;
    this.rng = makeRng(seed);
    this.tuning = tuning.slice();
    this.style = style;
    this.role = role;
    this.humanizeMs = humanizeMs;
    this.numStrings = this.tuning.length;
    this.stringVoices = Array.from({ length: this.numStrings }, () => new StringVoice(sr));
    this.auxVoices = Array.from({ length: 8 }, () => new StringVoice(sr)); // fading old voices on re-pluck
    this.auxCursor = 0;
    this.lastZoneByStr = new Map();
    this.lastPickContactId = null;
    this.stringState = this.tuning.map((openMidi, s) => ({
      openMidi,
      curMidi: openMidi,
      energy: 0,
      lastPickDir: 'down',
      lastPickTime: -1,
    }));
    this.stopBurstLeft = 0;
    this.stopBurstAmp = 0;
    this.stopBurstLp = 0;
  }

  // Pick optimal string index for a MIDI pitch (prefers lowest comfortable fret <= 12)
  assignString(midi, preferredStr = -1) {
    if (preferredStr >= 0 && preferredStr < this.numStrings && midi >= this.tuning[preferredStr]) {
      return preferredStr;
    }
    let bestStr = 0;
    let bestScore = 1e9;
    for (let s = 0; s < this.numStrings; s++) {
      const fret = midi - this.tuning[s];
      if (fret < 0 || fret > 24) continue;
      // Prefer frets 0..7 on wound strings; penalize high frets slightly
      const penalty = fret <= 7 ? fret : 7 + (fret - 7) * 2.2;
      if (penalty < bestScore) { bestScore = penalty; bestStr = s; }
    }
    return bestStr;
  }

  // Select best matching DI zone with guitar identity coherence & zero consecutive RR repeats
  selectZone(midi, art, dir) {
    const allZones = this.bank.zones;
    if (!allZones || !allZones.length) return null;

    // Enforce consistent guitar identity per role (never mix single-coil Fender into heavy rhythm or chug into high lead)
    let zones = allZones;
    if (this.role === 'rhythmL' || this.role === 'rhythmR') {
      const rZones = allZones.filter((z) => !z.bank || z.bank === 'strokes' || z.bank === 'chug' || z.bank === 'diy-metal-di');
      if (rZones.length) zones = rZones;
    } else if (this.role === 'lead') {
      const lZones = allZones.filter((z) => !z.bank || z.bank === 'lead' || z.bank === 'diy-metal-di');
      if (lZones.length) zones = lZones;
    } else if (this.role && this.role.startsWith('progClean')) {
      const pZones = allZones.filter((z) => z.bank === 'electric-hd' || z.bank === 'diy-metal-di');
      if (pZones.length) zones = pZones;
    }

    const wantArt = art || 'open';
    const scored = [];
    let bestScore = 1e9;

    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      const dist = Math.abs(z.root - midi);
      if (dist > 7) continue;

      let artPenalty = 0;
      if (z.art !== wantArt) {
        if (wantArt === 'half_mute' && z.art === 'tight_mute') artPenalty = 2.8;
        else if (wantArt === 'half_mute' && z.art === 'open') artPenalty = 4.8;
        else if (wantArt === 'tight_mute' && z.art === 'half_mute') artPenalty = 2.8;
        else if (wantArt === 'choke' && z.art === 'tight_mute') artPenalty = 1.8;
        else if ((wantArt === 'tight_mute' || wantArt === 'choke') && z.art === 'open') artPenalty = 12;
        else if (wantArt === 'open' && z.art !== 'open' && z.art !== 'open_med') artPenalty = 14;
        else artPenalty = 6;
      }
      const dirPenalty = (dir && z.dir && z.dir !== 'any' && z.dir !== dir) ? 0.5 : 0;
      let sideBias = 0;
      const zid = z.id || '';
      if (this.role === 'rhythmL' && zid.startsWith('neck')) sideBias = 0.45;
      else if (this.role === 'rhythmR' && zid.startsWith('bridge')) sideBias = 0.45;
      const pitchPenalty = dist * 2.4;
      const score = pitchPenalty + artPenalty + dirPenalty + sideBias;

      if (score < bestScore) bestScore = score;
      scored.push({ z, dist, artPenalty, score });
    }

    let candidates = scored.filter((x) => x.score <= bestScore + 0.65).map((x) => x.z);

    // Neighbor-borrowing virtual RR expansion kept within +/-1 semitone to prevent detuned flub/tin
    if (candidates.length < 4 && scored.length > candidates.length) {
      const expanded = scored
        .filter((x) => x.dist <= 1 && x.artPenalty <= 3.0 && x.score <= bestScore + 3.2)
        .sort((a, b) => a.score - b.score)
        .slice(0, 6)
        .map((x) => x.z);
      if (expanded.length > candidates.length) candidates = expanded;
    }

    if (!candidates.length) {
      let nearest = zones[0], minD = 1e9;
      for (const z of zones) {
        const d = Math.abs(z.root - midi);
        if (d < minD) { minD = d; nearest = z; }
      }
      return nearest;
    }

    // Disjoint L/R partition so double-tracked rhythm L & R never trigger identical underlying audio snippets
    let rolePool = candidates;
    if ((this.role === 'rhythmL' || this.role === 'rhythmR' || this.role === 'progCleanL' || this.role === 'progCleanR') && candidates.length >= 2) {
      const wantParity = (this.role === 'rhythmL' || this.role === 'progCleanL') ? 0 : 1;
      const split = candidates.filter((_, idx) => (idx & 1) === wantParity);
      if (split.length) rolePool = split;
    }

    const lastId = this.lastZoneByStr.get(`${midi}:${wantArt}`);
    const filtered = rolePool.length > 1 ? rolePool.filter((z) => z.id !== lastId) : rolePool;
    const pool = filtered.length ? filtered : rolePool;
    const chosen = pool[Math.floor(this.rng() * pool.length)];
    this.lastZoneByStr.set(`${midi}:${wantArt}`, chosen.id);
    return chosen;
  }

  selectPickContact() {
    const contacts = this.bank.pickContacts;
    if (!contacts || !contacts.length) return null;
    const preferSide = this.role === 'rhythmL' ? 'bridge' : this.role === 'rhythmR' ? 'neck' : null;
    let pool = preferSide ? contacts.filter((c) => c.side === preferSide) : contacts;
    if (!pool.length) pool = contacts;
    const avail = pool.length > 1 ? pool.filter((c) => c.id !== this.lastPickContactId) : pool;
    const chosen = avail[Math.floor(this.rng() * avail.length)];
    this.lastPickContactId = chosen.id;
    return chosen;
  }

  // Decide down/up pick direction based on style & inter-onset interval
  choosePickDirection(strIdx, timeSec, explicitDir, art) {
    if (explicitDir === 'down' || explicitDir === 'up') return explicitDir;
    const st = this.stringState[strIdx];
    const dt = timeSec - st.lastPickTime;
    if (this.style === 'thrash') {
      // All-downstrokes down to ~135 ms IOI (~220 bpm 8ths); alternate only on faster bursts
      return dt > 0 && dt < 0.130 && st.lastPickDir === 'down' ? 'up' : 'down';
    }
    if (this.style === 'punk_80s') {
      // Relentless Ramones/hardcore downstrokes down to ~120 ms IOI
      return dt > 0 && dt < 0.120 && st.lastPickDir === 'down' ? 'up' : 'down';
    }
    if (this.style === 'melodeath' || this.style === 'lead') {
      return dt > 0 && dt < 0.28 && st.lastPickDir === 'down' ? 'up' : 'down';
    }
    // Djent / groove: alternate on rapid consecutive hits (< 170 ms), downstroke after gaps/rests
    if (art === 'tight_mute' || art === 'half_mute') {
      return dt > 0 && dt < 0.170 && st.lastPickDir === 'down' ? 'up' : 'down';
    }
    return 'down';
  }

  triggerNote({
    midi, timeSec, vel = 0.85, art = 'open', dir = null, strHint = -1,
    legato = false, palmLift = false,
    slideFrom = 0, slideMs = 75,
    bendCents = 0, bendDelayMs = 45, bendMs = 140,
    preBendCents = 0, swellMs = 0, deadStrum = false, feedback = false,
    vibrato = null, pinch = false, pinchMult = 3, noteId = 0,
  }) {
    const strIdx = this.assignString(midi, strHint);
    const st = this.stringState[strIdx];
    const prevMidi = st.curMidi;
    const pickDir = this.choosePickDirection(strIdx, timeSec, dir, art);
    st.lastPickDir = pickDir;
    st.lastPickTime = timeSec;
    st.curMidi = midi;

    // Re-pluck contact damping if string is currently vibrating
    const mainVoice = this.stringVoices[strIdx];
    if (mainVoice.active) {
      mainVoice.dampRepluck(legato ? 6.5 : 5.5);
      const steal = this.auxVoices[this.auxCursor];
      this.auxCursor = (this.auxCursor + 1) % this.auxVoices.length;
      Object.assign(steal, mainVoice);
      mainVoice.active = false;
    }

    const z = this.selectZone(midi, art, pickDir, strIdx);
    if (!z) return;
    const pcm = this.bank.buffers[z.bufIdx];
    const semis = midi - z.root + (z.tune || 0) / 100;
    const rate = Math.pow(2, semis / 12);

    const palmLevel = art === 'choke' ? 1.0 : art === 'tight_mute' ? 0.85 : art === 'half_mute' ? 0.45 : 0.0;
    const synthMute = palmLevel > 0 && z.art === 'open';
    const upScale = pickDir === 'up' ? 0.86 : 1.0;
    const dynGain = z.gain * (0.44 + 0.62 * clamp(vel, 0.1, 1.0)) * upScale * (art === 'choke' ? 0.62 : 1.0) * (legato ? 0.82 : 1.0);

    // Hard-attack pitch bloom on wound strings (<= E3) when struck hard
    const bloomCents = (!legato && vel > 0.72 && midi <= 52 && art !== 'choke')
      ? (14 + (vel - 0.72) * 48)
      : 0;

    // Real recorded EG-IPT pick contact layer (at native 1.0x speed, zero pitch-shift smear)
    const pickContact = (!legato && art !== 'choke' && vel > 0.55) ? this.selectPickContact() : null;
    const pickPcm = pickContact ? this.bank.buffers[pickContact.bufIdx] : null;
    const pickGain = pickContact ? pickContact.gain * 0.28 * vel * (pickDir === 'up' ? 0.72 : 1.0) : 0;
    const clickAmp = (!pickContact && !legato && vel > 0.65) ? (0.014 * vel * (pickDir === 'up' ? 0.75 : 1.0)) : 0;

    // Velocity-coupled pick-attack snap (+0..+5 dB > 1.8 kHz on hard downstrokes) & micro pick-position tilt
    const snapAmt = (!legato && art !== 'choke') ? Math.max(0, (vel - 0.52) * 1.65) * (pickDir === 'down' ? 1.0 : 0.72) : 0;
    const posTilt = (this.rng() - 0.5) * 0.22 + (this.role === 'rhythmL' ? 0.05 : this.role === 'rhythmR' ? -0.05 : 0);
    const fretJump = (midi <= 54 && prevMidi !== st.openMidi) ? Math.abs(midi - prevMidi) : 0;
    const woundScrape = (!legato && midi <= 54 && vel > 0.62) ? (0.042 * vel * vel * (art === 'choke' ? 1.4 : 1.0)) : 0;
    const pinchFreq = pinch ? (440 * Math.pow(2, (midi - 69) / 12) * (pinchMult || 3)) : 0;
    const feedbackFreq = feedback ? (440 * Math.pow(2, (midi - 69) / 12)) : 0;
    const effVib = vibrato || (pinch ? { depthCents: 54, rateHz: 6.1, delayMs: 65 } : null);

    mainVoice.trigger({
      pcm,
      start: z.start,
      len: z.len,
      rate,
      gain: dynGain,
      upStroke: pickDir === 'up',
      palmLevel,
      synthMute,
      legato,
      palmLift,
      slideFrom,
      slideMs,
      bendCents,
      bendDelayMs,
      bendMs,
      preBendCents,
      swellMs,
      deadStrum,
      feedback,
      feedbackFreq,
      vibrato: effVib,
      bloomCents,
      bloomMs: 52,
      pickContact,
      pickPcm,
      pickGain,
      clickAmp,
      snapAmt,
      posTilt,
      fretJump,
      woundScrape,
      pinch: !!pinch,
      pinchFreq,
      noteId,
      rng: this.rng,
    });
    st.energy = Math.max(st.energy, vel);
  }

  triggerStop(ms = 11, strMask = null, explicitStop = false, noteId = 0) {
    let totalEnergy = 0;
    for (let s = 0; s < this.numStrings; s++) {
      if (strMask && !strMask.has(s)) continue;
      if (this.stringVoices[s].active) {
        // Ignore stale note-off from an earlier note once a newer note owns this string
        if (!explicitStop && noteId && this.stringVoices[s].noteId !== noteId) continue;
        totalEnergy += this.stringVoices[s].env;
        this.stringVoices[s].release(ms);
      }
      this.stringState[s].energy *= 0.15;
    }
    if (explicitStop) {
      for (let a = 0; a < this.auxVoices.length; a++) {
        if (this.auxVoices[a].active) this.auxVoices[a].release(ms);
      }
    }
    // Energy-scaled hand-stop percussive palm/fret brush (only on explicit stops)
    if (explicitStop && totalEnergy > 0.08) {
      this.stopBurstLeft = Math.round(0.014 * this.sr);
      this.stopBurstAmp = Math.min(0.022, 0.008 * totalEnergy);
      this.stopBurstLp = 0;
    }
  }

  // Render an entire event list [{ t, dur, notes, art, vel, dir, rakeMs, stop, slideFrom, bendCents, vibrato, legato, palmLift }]
  renderEvents(events, totalFrames) {
    const out = new Float64Array(totalFrames);

    // Genre pocket bias + tighter timing lock on strong downbeat accents
    const styleBiasSec = this.style === 'punk_80s'
      ? -0.0032
      : this.style === 'thrash'
        ? -0.0018
        : this.style === 'prog_70s'
          ? 0.0020
          : this.style === 'doom'
            ? 0.0025
            : 0;
    const effHumanizeMs = this.style === 'punk_80s' ? this.humanizeMs * 1.55 : this.humanizeMs;
    const actions = [];
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      const velBase = ev.vel ?? 0.85;
      const jitScale = velBase > 0.90 ? 0.5 : 1.0;
      const jitterSec = effHumanizeMs > 0 ? ((this.rng() - 0.5) * 2 * effHumanizeMs * jitScale * 0.001) : 0;
      const tBase = Math.max(0, ev.t + styleBiasSec + jitterSec);
      const notes = Array.isArray(ev.notes) ? ev.notes : (ev.midi != null ? [ev.midi] : []);
      const rakeStepSec = (ev.rakeMs || (notes.length > 1 && velBase > 0.85 && !ev.legato ? 0.007 : 0));
      const slideDelta = (ev.slideFrom && notes.length)
        ? (Math.abs(ev.slideFrom) > 24 ? (ev.slideFrom - notes[0]) : ev.slideFrom)
        : 0;

      const evId = i + 1;
      for (let ni = 0; ni < notes.length; ni++) {
        const noteTime = Math.max(0, tBase + ni * rakeStepSec);
        actions.push({
          frame: Math.round(noteTime * this.sr),
          kind: 'note',
          noteId: evId,
          midi: notes[ni],
          timeSec: noteTime,
          vel: clamp(velBase + (this.rng() - 0.5) * 0.05, 0.15, 1.0),
          art: ev.art || 'open',
          dir: ev.dir || null,
          strHint: Array.isArray(ev.strings) ? ev.strings[ni] : -1,
          legato: !!ev.legato,
          palmLift: !!ev.palmLift,
          slideFrom: slideDelta,
          slideMs: ev.slideMs || 75,
          bendCents: ev.bendCents || 0,
          bendDelayMs: ev.bendDelayMs || 45,
          bendMs: ev.bendMs || 140,
          preBendCents: ev.preBendCents || 0,
          swellMs: ev.swellMs || 0,
          deadStrum: !!ev.deadStrum,
          feedback: !!ev.feedback,
          vibrato: ev.vibrato || null,
          pinch: !!ev.pinch,
          pinchMult: ev.pinchMult || 3,
        });
      }

      if (ev.stop || ev.dur != null) {
        const dur = ev.dur ?? (ev.art === 'tight_mute' ? 0.14 : ev.art === 'choke' ? 0.07 : 0.45);
        const stopFrame = Math.round((tBase + dur) * this.sr);
        const stopStrs = ev.stop ? null : new Set(notes.map((m, ni) => this.assignString(m, Array.isArray(ev.strings) ? ev.strings[ni] : -1)));
        actions.push({
          frame: stopFrame,
          kind: 'stop',
          noteId: evId,
          ms: ev.stopMs || (ev.art === 'tight_mute' || ev.stop ? 9 : 16),
          strMask: stopStrs,
          explicitStop: !!ev.stop,
        });
      }
    }

    actions.sort((a, b) => (a.frame - b.frame) || (a.kind === b.kind ? 0 : a.kind === 'stop' ? -1 : 1));
    let actIdx = 0;

    for (let f = 0; f < totalFrames; f++) {
      while (actIdx < actions.length && actions[actIdx].frame <= f) {
        const act = actions[actIdx++];
        if (act.kind === 'note') {
          this.triggerNote(act);
        } else {
          this.triggerStop(act.ms, act.strMask || null, act.explicitStop, act.noteId || 0);
        }
      }

      let sum = 0;
      for (let s = 0; s < this.numStrings; s++) {
        if (this.stringVoices[s].active) sum += this.stringVoices[s].tick();
      }
      for (let a = 0; a < this.auxVoices.length; a++) {
        if (this.auxVoices[a].active) sum += this.auxVoices[a].tick();
      }
      if (this.stopBurstLeft > 0) {
        this.stopBurstLeft--;
        const raw = (this.rng() - 0.5) * this.stopBurstAmp * (this.stopBurstLeft / (0.016 * this.sr));
        this.stopBurstLp += 0.18 * (raw - this.stopBurstLp);
        sum += this.stopBurstLp;
      }
      out[f] = sum;
    }

    return out;
  }
}

export function renderMetalPerformance({
  bank,
  rhythmEvents,
  rhythmEventsR = null,
  leadEvents = [],
  totalFrames,
  sr = 48000,
  style = 'djent',
  roleL = 'rhythmL',
  roleR = 'rhythmR',
  leadRole = 'lead',
  tuning = DEFAULT_8_STRING_TUNING,
  seedL = 1011,
  seedR = 2022,
  seedLead = 3033,
  humanizeMs = 3.5,
}) {
  const gL = new GuitaristEngine(bank, { sr, seed: seedL, tuning, style, role: roleL, humanizeMs });
  const gR = new GuitaristEngine(bank, { sr, seed: seedR, tuning, style, role: roleR, humanizeMs });
  const dryL = gL.renderEvents(rhythmEvents, totalFrames);
  const dryR = gR.renderEvents(rhythmEventsR || rhythmEvents, totalFrames);

  let dryLead = null;
  if (leadEvents && leadEvents.length) {
    const gLead = new GuitaristEngine(bank, { sr, seed: seedLead, tuning, style: style === 'prog_70s' ? 'prog_70s' : 'lead', role: leadRole, humanizeMs: humanizeMs * 0.7 });
    dryLead = gLead.renderEvents(leadEvents, totalFrames);
  }
  return { dryL, dryR, dryLead };
}
