/**
 * Interval · Automated Asset Vetting Engine (9 Drum Kits + 13 Melodic Instruments + Aux Inventory)
 * Technically vets every core bank for lane completeness, pitch accuracy (autocorrelation f0),
 * velocity layering, dead/clipping zones, and renders standardized -16.0 LUFS audition WAVs.
 *
 * Outputs:
 *   - dev/sound-lab/session-players/asset-registry.json
 *   - dev/sound-lab/out/session-players/vetting-report.json
 *   - dev/sound-lab/out/session-players/audio/vet-kit-<id>.wav
 *   - dev/sound-lab/out/session-players/audio/vet-inst-<id>.wav
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure } from '../../tools/loudness.mjs';
import { compileChart } from './session-chart.mjs';
import { composeDrumTrack, renderDrumTrack } from './players/drummer.mjs';
import { composeBassTrack, renderBassTrack } from './players/bassist.mjs';
import { composeGuitarTrack, renderGuitarTrack } from './players/guitarist.mjs';
import { composePianoTrack, renderPianoTrack } from './players/pianist.mjs';
import { loadMonoBank, loadStereoInstrument, loadStereoKit, readCubic, SR } from './bank-loader.mjs';
import { loadStudioRoomIR, mixSessionStems, normalizeAndLimit } from './mixer.mjs';
import { writeWav16Stereo } from './render-session.mjs';
import { processAcousticGuitar, processCleanGuitarNam, processCrunchGuitarNam } from './nam-amp.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const OUT_DIR = path.resolve(__dirname, '../out/session-players');
const AUDIO_DIR = path.join(OUT_DIR, 'audio');
const REGISTRY_PATH = path.join(__dirname, 'asset-registry.json');
const REPORT_PATH = path.join(OUT_DIR, 'vetting-report.json');

const CORE_KITS = ['punch', 'rock', 'tight', 'drs', 'virtuosity', 'vintage', 'jazz', 'metal', 'lofi'];
const REQUIRED_LANES = ['B', 'C', 'F', 'H', 'K', 'M', 'O', 'P', 'R', 'S', 'T', 'X'];

const INST_SPECS = [
  { id: 'bass-hd', category: 'bass', voice: 'finger', testNotes: [33, 36, 38, 40, 43], genres: ['blues', 'soul', 'rock', 'funk', 'jazz'] },
  { id: 'pick-hd', category: 'bass', voice: 'pick', testNotes: [33, 36, 38, 40, 43], genres: ['rock', 'punk', 'metal', 'blues'] },
  { id: 'upright-hd', category: 'bass', voice: 'upright', testNotes: [33, 36, 38, 40, 43], genres: ['jazz', 'blues', 'acoustic'] },
  { id: 'ep-hd', category: 'keys', testNotes: [48, 55, 60, 64, 72], genres: ['blues', 'neo-soul', 'funk', 'jazz'] },
  { id: 'piano-hd', category: 'keys', testNotes: [48, 55, 60, 64, 72], genres: ['jazz', 'blues', 'ballad', 'rock'] },
  { id: 'moonlight', category: 'keys', testNotes: [48, 55, 60, 64, 72], genres: ['ballad', 'jazz', 'classical'] },
  { id: 'meta', category: 'keys', testNotes: [48, 55, 60, 64, 72], genres: ['pop', 'rock', 'jazz'] },
  { id: 'electric-hd', category: 'guitar', testNotes: [45, 50, 55, 59, 64], genres: ['blues', 'funk', 'rock', 'jazz'] },
  { id: 'lead', category: 'guitar', testNotes: [45, 50, 55, 59, 64], genres: ['blues', 'rock', 'metal', 'jazz'] },
  { id: 'acoustic-hd', category: 'guitar', testNotes: [45, 50, 55, 59, 64], genres: ['folk', 'blues', 'rock', 'pop'] },
  { id: 'nylon-hd', category: 'guitar', testNotes: [45, 50, 55, 59, 64], genres: ['bossa', 'jazz', 'ballad', 'folk'] },
  { id: 'chug', category: 'guitar', testNotes: [40, 45, 48, 52, 57], genres: ['metal', 'rock', 'punk'] },
  { id: 'strokes', category: 'guitar', testNotes: [28, 33, 36, 40, 45], genres: ['metal', 'rock', 'blues-chucks'] },
];

const AUX_BANKS = [
  { id: 'click', kind: 'kit', note: 'Metronome clicks (lanes V, W).' },
  { id: 'perc', kind: 'kit', note: 'Auxiliary percussion & brushes (lanes Q, Y, Z).' },
  { id: 'lowgtr', kind: 'inst', note: 'Extended low guitar (MIDI 30..39) for drop tunings.' },
  { id: 'lowpick', kind: 'inst', note: 'Picked low bass extension (MIDI 23..34).' },
  { id: 'lead-takes', kind: 'inst', note: 'Guitar-TECHS runs/vibrato/bends (577 phrase zones, decoded & active inside virtual-guitar.mjs).' },
  { id: 'uke', kind: 'inst', note: 'Ukulele sample bank (MIDI 55..84, Meta Open Sound nylon).' },
  { id: 'sax', kind: 'inst', note: 'Alto saxophone (Weresax CC0).' },
  { id: 'strings', kind: 'inst', note: 'VSCO-2-CE chamber strings (violin/viola/cello, CC0).' },
  { id: 'gs-bossa', kind: 'loop-bank', note: 'GuitarSet bossa reference stem excerpts (zones=0).' },
  { id: 'gs-funk', kind: 'loop-bank', note: 'GuitarSet funk reference stem excerpts (zones=0).' },
  { id: 'gs-jazz', kind: 'loop-bank', note: 'GuitarSet jazz reference stem excerpts (zones=0).' },
  { id: 'gs-rock', kind: 'loop-bank', note: 'GuitarSet rock reference stem excerpts (zones=0).' },
  { id: 'gs-songwriter', kind: 'loop-bank', note: 'GuitarSet songwriter reference stem excerpts (zones=0).' },
  { id: 'gsd-rock', kind: 'loop-bank', note: 'GuitarSet rock distorted reference stem excerpts (zones=0).' },
];

function detectF0(buf, sr, targetMidi, t0, dur) {
  const s0 = Math.max(0, Math.floor(t0 * sr));
  const len = Math.min(buf.length - s0, Math.floor(dur * sr));
  if (len < 256) return { midi: null, centsErr: null, corr: 0 };
  const seg = buf.subarray(s0, s0 + len);
  const fTarget = 440 * Math.pow(2, (targetMidi - 69) / 12);
  const minLag = Math.max(8, Math.floor(sr / (fTarget * 1.45)));
  const maxLag = Math.min(len - 8, Math.ceil(sr / Math.max(20, fTarget * 0.65)));
  let e0 = 0;
  for (let i = 0; i < seg.length; i++) e0 += seg[i] * seg[i];
  if (e0 < 1e-6) return { midi: null, centsErr: null, corr: 0 };

  let bestLag = minLag;
  let bestVal = -1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    const lim = seg.length - lag;
    for (let i = 0; i < lim; i++) sum += seg[i] * seg[i + lag];
    const norm = sum / e0;
    if (norm > bestVal) { bestVal = norm; bestLag = lag; }
  }
  // Parabolic interpolation around bestLag for sub-sample precision
  const atLag = (lag) => {
    if (lag < 2 || lag >= seg.length - 2) return -1;
    let sum = 0;
    const lim = seg.length - lag;
    for (let i = 0; i < lim; i++) sum += seg[i] * seg[i + lag];
    return sum / e0;
  };
  const yL = atLag(bestLag - 1);
  const yC = bestVal;
  const yR = atLag(bestLag + 1);
  const denom = yL - 2 * yC + yR;
  const delta = Math.abs(denom) > 1e-9 ? Math.max(-0.5, Math.min(0.5, (0.5 * (yL - yR)) / denom)) : 0;
  const f0 = sr / (bestLag + delta);
  const midi = 69 + 12 * Math.log2(f0 / 440);
  const centsErr = (midi - targetMidi) * 100;
  return { midi: +midi.toFixed(2), centsErr: +centsErr.toFixed(1), corr: +bestVal.toFixed(3) };
}

function windowRms(L, R, sr, t0, dur) {
  const s0 = Math.max(0, Math.floor(t0 * sr));
  const s1 = Math.min(L.length, Math.floor((t0 + dur) * sr));
  if (s1 <= s0) return 0;
  let sum = 0;
  for (let i = s0; i < s1; i++) sum += 0.5 * (L[i] * L[i] + R[i] * R[i]);
  return Math.sqrt(sum / (s1 - s0));
}

function measureCrest(L, R, sr, t0, t1) {
  const s0 = Math.max(0, Math.floor(t0 * sr));
  const s1 = Math.min(L.length, Math.floor(t1 * sr));
  let sum = 0, pk = 0;
  for (let i = s0; i < s1; i++) {
    sum += 0.5 * (L[i] * L[i] + R[i] * R[i]);
    pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  }
  const rms = Math.sqrt(sum / Math.max(1, s1 - s0));
  return +(20 * Math.log10((pk + 1e-12) / (rms + 1e-12))).toFixed(1);
}

const AUDITION_CHART_4BAR = compileChart({
  id: 'vet-audition-4bar',
  title: 'Asset Vetting Audition (4-Bar A Blues)',
  key: { tonic: 'A', tonicPc: 9, mode: 'blues' },
  tempo: 104,
  beatsPerBar: 4,
  seed: 2026,
  sections: [
    { name: 'Hats', role: 'chorus1', energy: 3, feel: 'hats', bars: ['A7', 'D7'] },
    { name: 'Ride', role: 'chorus2', energy: 4, feel: 'ride', bars: ['A7', 'E7'] },
    { name: 'End', role: 'ending', energy: 4, feel: 'ending', bars: ['A13'] },
  ],
});

// Helper to test pitch accuracy of a single melodic instrument at step = 1.0
function testInstrumentPitch(id, isStereo, testNotes) {
  const results = [];
  if (isStereo) {
    const bank = loadStereoInstrument(id);
    const dead = bank.zones.filter((z) => z.rms < 1e-4).length;
    const clip = bank.zones.filter((z) => z.pk >= 0.999).length;
    for (const midi of testNotes) {
      const cands = bank.zones.filter((z) => midi >= z.lo && midi <= z.hi);
      if (!cands.length) {
        results.push({ targetMidi: midi, root: null, centsErr: null, corr: 0, note: 'out-of-range' });
        continue;
      }
      cands.sort((a, b) => Math.abs(a.root - midi) - Math.abs(b.root - midi));
      const z = cands[0];
      const pL = bank.partsL[z.part || 0];
      const pR = bank.partsR[z.part || 0];
      const step = Math.pow(2, (midi - z.root + (z.tune || 0) / 100) / 12);
      const len = Math.min(Math.round(0.60 * SR), Math.floor((z.len - z.contact - 6) / step));
      if (len < 1024) {
        results.push({ targetMidi: midi, root: z.root, centsErr: null, corr: 0, note: 'too-short' });
        continue;
      }
      const mono = new Float32Array(len);
      let cur = z.start + z.contact;
      for (let i = 0; i < len; i++) {
        mono[i] = 0.5 * (readCubic(pL, cur) + readCubic(pR, cur));
        cur += step;
      }
      const p = detectF0(mono, SR, midi, 0.08, 0.30);
      results.push({ targetMidi: midi, root: z.root, measuredMidi: p.midi, centsErr: p.centsErr, corr: p.corr });
    }
    const valid = results.filter((r) => r.centsErr != null && r.corr >= 0.30);
    const meanAbs = valid.length ? +(valid.reduce((s, r) => s + Math.abs(r.centsErr), 0) / valid.length).toFixed(1) : null;
    const maxAbs = valid.length ? +(Math.max(...valid.map((r) => Math.abs(r.centsErr)))).toFixed(1) : null;
    return {
      zoneCount: bank.zones.length,
      deadZones: dead,
      clipZones: clip,
      vLayers: new Set(bank.zones.map((z) => z.vlo != null ? `${z.vlo}-${z.vhi}` : z.v)).size,
      srcSr: bank.meta.sr,
      channels: bank.meta.channels || 1,
      license: bank.meta.license || 'unknown',
      attribution: bank.meta.attribution || '',
      minMidi: Math.min(...bank.zones.map((z) => z.lo ?? z.root)),
      maxMidi: Math.max(...bank.zones.map((z) => z.hi ?? z.root)),
      meanAbsCents: meanAbs,
      maxAbsCents: maxAbs,
      pitchProbes: results,
    };
  }

  const bank = loadMonoBank(id);
  const dead = bank.zones.filter((z) => z.rms < 1e-4).length;
  const clip = bank.zones.filter((z) => z.pk >= 0.999).length;
  for (const midi of testNotes) {
    let cands = bank.zones.filter((z) => midi >= z.lo && midi <= z.hi);
    if (!cands.length) {
      results.push({ targetMidi: midi, root: null, centsErr: null, corr: 0, note: 'out-of-range' });
      continue;
    }
    // Prefer sustain/ring zones over ultra-short staccato when vetting tuning
    const sus = cands.filter((z) => !z.art || z.art === 'ring' || z.art === 'sus');
    if (sus.length) cands = sus;
    cands.sort((a, b) => Math.abs(a.root - midi) - Math.abs(b.root - midi));
    const z = cands[0];
    const step = Math.pow(2, (midi - z.root + (z.tune || 0) / 100) / 12);
    const len = Math.min(Math.round(0.60 * SR), Math.floor((z.len - 6) / step));
    if (len < 1024) {
      results.push({ targetMidi: midi, root: z.root, centsErr: null, corr: 0, note: 'too-short' });
      continue;
    }
    const mono = new Float32Array(len);
    let cur = z.start;
    for (let i = 0; i < len; i++) {
      mono[i] = readCubic(bank.pcm, cur);
      cur += step;
    }
    const p = detectF0(mono, SR, midi, 0.08, Math.min(0.28, len / SR - 0.10));
    results.push({ targetMidi: midi, root: z.root, measuredMidi: p.midi, centsErr: p.centsErr, corr: p.corr });
  }
  const valid = results.filter((r) => r.centsErr != null && r.corr >= 0.30);
  const meanAbs = valid.length ? +(valid.reduce((s, r) => s + Math.abs(r.centsErr), 0) / valid.length).toFixed(1) : null;
  const maxAbs = valid.length ? +(Math.max(...valid.map((r) => Math.abs(r.centsErr)))).toFixed(1) : null;
  return {
    zoneCount: bank.zones.length,
    deadZones: dead,
    clipZones: clip,
    vLayers: new Set(bank.zones.map((z) => z.vlo != null ? `${z.vlo}-${z.vhi}` : z.v)).size,
    srcSr: bank.meta.sr,
    channels: bank.meta.channels || 1,
    license: bank.meta.license || 'unknown',
    attribution: bank.meta.attribution || '',
    minMidi: Math.min(...bank.zones.map((z) => z.lo ?? z.root)),
    maxMidi: Math.max(...bank.zones.map((z) => z.hi ?? z.root)),
    meanAbsCents: meanAbs,
    maxAbsCents: maxAbs,
    pitchProbes: results,
  };
}

const CURATED_NOTES = {
  punch: 'Flagship blues/rock kit: tightest chest kick, woody cracking snare, focused tom fills, silky tucked-back ride (48 kHz native).',
  rock: 'Natural roomy DRSKit; slightly looser and warmer snare tail than punch. Great for classic rock.',
  tight: 'Close-mic dry DRSKit; crisp controlled kick/snare, zero bloat. Ideal for funk, pop, and tight studio grooves.',
  drs: 'Balanced studio DRSKit mix, slightly thinner/papery on blues shuffle vs punch.',
  virtuosity: 'Rich 197-zone CC0 kit (16–32 velocity layers); warm jazz/vintage character, brighter ride than punch.',
  vintage: 'Earthy dry retro 70s shells (Gogodze Phu Vol II); cool motown/indie/retro-soul character.',
  jazz: 'Authentic soft brush snare & warm kick; specialized intimate jazz trio kit (softer hats/toms).',
  metal: 'Huge, aggressive, ultra-tight attack with snappy kick and biting snare. Flagship heavy/metal kit.',
  lofi: 'Mono (1ch) lo-fi character kit; great for textured hip-hop/lo-fi beats, not flagship stereo.',
  'bass-hd': 'Flagship finger bass (CC0, 504 zones, 4 vLayers, 2.2c avg). Warm woody B-15 tone, zero fizz.',
  'pick-hd': 'Snarling, tight picked Jazz Bass (CC0, 154 zones, 4 vLayers, 2.7c avg). Ideal for rock/punk/metal.',
  'upright-hd': 'Warm, organic 1958 Otto Rubner pizzicato double bass. 12.6c readout is natural pluck pitch bloom; sounds authentic.',
  'ep-hd': 'Flagship blues/neo-soul keys: 1977 Rhodes Mark I Stage 73. Gorgeous bell tines + suitcase tremolo (0.7c avg, -0.03 LU mono!).',
  'piano-hd': 'Salamander Grand V3: lush stereo, 6 vLayers, but wider phase cancels -1.46 LU on mono fold.',
  moonlight: 'Best acoustic grand: rich, sparkling, tight mono fold (-0.17 LU vs piano-hd -1.46 LU), 2.5c avg.',
  meta: 'Intimate, woody studio piano (-0.21 LU mono, 3.0c avg). Great for pop/indie chords.',
  'electric-hd': 'Virtual Guitar Engine (connected/hand.mjs + contact.mjs + lead-takes + NAM Clean @ -17 dBFS DI). Uses exact string-matched FreePats takes where available and exact (str, fret) Ibanez PF300 / lead-takes on middle-string grips.',
  lead: 'Virtual Guitar Engine preferring Ibanez PF300 exact (str, fret) takes, palm mutes, and lead-takes runs/vibrato through NAM RiffSmith Clean.',
  'acoustic-hd': 'Crisp woody steel-string (CC0, 375 zones, 3 vLayers, 3.4c avg). Natural studio acoustic sparkle.',
  'nylon-hd': 'Lush silky nylon-string (CC0, 348 zones, 3 vLayers, 3.2c avg). Ideal for bossa, jazz, ballads.',
  chug: 'Guitar-TECHS palm-muted metal chug DI (2.6c avg) through NAM RiffSmith Distorted (1 vLayer).',
  strokes: 'EG-IPT articulation/chuck bank (1.0c avg). Best reserved for low-string chugs/metal (pitch-shifting up causes synthetic chirps).',
};

const RECOMMENDED_LINEUP = {
  bluesShuffle: { drums: 'punch', bass: 'finger', guitar: 'electric-hd', keys: 'ep-hd' },
  jazzTrio: { drums: 'jazz', bass: 'upright', guitar: 'nylon-hd', keys: 'moonlight' },
  modernRock: { drums: 'rock', bass: 'pick', guitar: 'lead', keys: 'meta' },
  heavyMetal: { drums: 'metal', bass: 'pick', guitar: 'chug', keys: null },
};

/** Preliminary tier assignment from objective metrics (later refined by direct ear audit). */
function assignKitTier(k) {
  if (k.missingLanes.length > 0 || k.deadZones > 2) return 'C';
  if (k.channels === 2 && k.zoneCount >= 135 && k.crestDb <= 17.5 && Math.abs(k.monoChangeLU) <= 1.2) return 'A';
  if (k.missingLanes.length === 0 && k.zoneCount >= 120) return 'B';
  return 'C';
}

function assignInstTier(info) {
  if (info.deadZones > 3 || (info.maxAbsCents != null && info.maxAbsCents > 35)) return 'C';
  if (info.zoneCount >= 65 && (info.meanAbsCents == null || info.meanAbsCents <= 12) && (info.maxAbsCents == null || info.maxAbsCents <= 22) && info.deadZones === 0) {
    return 'A';
  }
  return 'B';
}

/** Render a clean 4-bar solo `strokes` audition clip (chucks + palms + open rings through NAM clean). */
async function renderStrokesAudition() {
  const bank = loadMonoBank('strokes');
  const totalFrames = Math.ceil(AUDITION_CHART_4BAR.durationSec * SR);
  const dry = new Float64Array(totalFrames);
  const rings = bank.zones.filter((z) => z.art === 'ring');
  const palms = bank.zones.filter((z) => z.art === 'palm');
  const picks = bank.zones.filter((z) => z.art === 'pick');
  const hits = [
    [0.0, 33, rings], [0.66, 33, palms], [1.0, 33, picks], [2.0, 33, palms], [2.66, 33, palms], [3.0, 33, rings],
    [4.0, 38, rings], [4.66, 38, palms], [5.0, 38, picks], [6.0, 38, palms], [6.66, 38, palms], [7.0, 38, rings],
    [8.0, 33, rings], [8.66, 33, palms], [9.0, 33, picks], [10.0, 33, palms], [10.66, 33, palms], [11.0, 33, rings],
    [12.0, 40, rings], [13.0, 40, palms], [14.0, 40, palms], [15.0, 40, rings],
  ];
  let idx = 0;
  for (const [bt, midi, poolRaw] of hits) {
    const pool = poolRaw.length ? poolRaw : bank.zones;
    const z = pool.slice().sort((a, b) => Math.abs(a.root - midi) - Math.abs(b.root - midi))[idx % Math.min(3, pool.length)];
    idx++;
    const step = Math.pow(2, (midi - z.root + (z.tune || 0) / 100) / 12);
    const f0 = Math.round(bt * AUDITION_CHART_4BAR.spb * SR);
    const len = Math.min(Math.round(0.35 * SR), totalFrames - f0, Math.floor((z.len - 6) / step));
    const gain = 0.085 / z.rms;
    let cur = z.start;
    for (let i = 0; i < len; i++) {
      const env = Math.min(1, i / 20) * (i > len - 400 ? (len - i) / 400 : 1);
      dry[f0 + i] += readCubic(bank.pcm, cur) * gain * env;
      cur += step;
    }
  }
  const wet = await processCleanGuitarNam(dry, { drive: 0.78 });
  return { L: wet, R: wet };
}

async function runVet() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const roomIR = loadStudioRoomIR();

  const drumPlan = composeDrumTrack(AUDITION_CHART_4BAR);
  const silentBass = { mono: new Float64Array(Math.ceil(AUDITION_CHART_4BAR.durationSec * SR)) };

  console.log('[vet-assets] Vetting 9 drum kits...');
  const kitResults = [];
  for (const id of CORE_KITS) {
    const rawMeta = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'kits', `${id}.json`), 'utf8'));
    const kit = loadStereoKit(id);
    const laneCounts = {};
    let deadZones = 0;
    let clipZones = 0;
    for (const z of kit.zones) {
      laneCounts[z.lane] = (laneCounts[z.lane] || 0) + 1;
      if (z.rms < 1e-4) deadZones++;
      if (z.pk >= 0.999) clipZones++;
    }
    const missingLanes = REQUIRED_LANES.filter((l) => !laneCounts[l]);

    const drums = renderDrumTrack(drumPlan, AUDITION_CHART_4BAR, { kitName: id });
    const mixed = mixSessionStems({ drums, bass: silentBass, roomIR, gains: { drums: 1.0, bass: 0 } });
    const outFile = `vet-kit-${id}.wav`;
    writeWav16Stereo(path.join(AUDIO_DIR, outFile), mixed.master.L, mixed.master.R, SR);

    const dL = mixed.master.L;
    const dR = mixed.master.R;
    const crestDb = measureCrest(dL, dR, SR, 0, AUDITION_CHART_4BAR.durationSec - 1.5);
    const offHats = drumPlan.events.filter((e) => e.barIdx < 2 && 'HO'.includes(e.lane) && (e.beatInBar % 1) >= 0.5 && !drumPlan.events.some((o) => 'KSTMF'.includes(o.lane) && Math.abs(o.t - e.t) < 0.12));
    const snares1 = drumPlan.events.filter((e) => e.barIdx < 2 && e.lane === 'S' && e.vel >= 0.5);
    const hatRel = offHats.length && snares1.length
      ? +(20 * Math.log10((offHats.reduce((s, e) => s + windowRms(dL, dR, SR, e.t - 0.005, 0.09), 0) / offHats.length + 1e-9) / (snares1.reduce((s, e) => s + windowRms(dL, dR, SR, e.t - 0.005, 0.09), 0) / snares1.length + 1e-9))).toFixed(1)
      : null;

    const entry = {
      id,
      name: rawMeta.name || id,
      category: 'drums',
      srcSr: rawMeta.sr || 44100,
      channels: rawMeta.channels || 2,
      zoneCount: kit.zones.length,
      deadZones,
      clipZones,
      missingLanes,
      coreLayers: { K: laneCounts.K || 0, S: laneCounts.S || 0, H: laneCounts.H || 0, R: laneCounts.R || 0 },
      lufs: +mixed.master.metrics.integratedLUFS.toFixed(2),
      truePeakDBTP: +mixed.master.metrics.truePeakDBTP.toFixed(2),
      monoChangeLU: mixed.master.monoChangeLU,
      crestDb,
      hatVsSnareDb: hatRel,
      license: rawMeta.license || 'unknown',
      attribution: (rawMeta.attribution || '').slice(0, 180),
      auditionUrl: `audio/${outFile}`,
      notes: CURATED_NOTES[id] || '',
    };
    entry.tier = assignKitTier(entry);
    kitResults.push(entry);
    console.log(`  [KIT ${entry.tier}] ${id.padEnd(11)} | ${entry.channels}ch ${entry.srcSr}Hz | z=${String(entry.zoneCount).padEnd(3)} | crest=${String(entry.crestDb).padEnd(4)}dB | mono=${entry.monoChangeLU}LU | hat=${hatRel}dB | dead=${deadZones}`);
  }

  console.log('\n[vet-assets] Vetting 13 melodic instruments...');
  const bassPlan = composeBassTrack(AUDITION_CHART_4BAR, drumPlan);
  const guitarPlan = composeGuitarTrack(AUDITION_CHART_4BAR, drumPlan);
  const pianoPlan = composePianoTrack(AUDITION_CHART_4BAR);

  const instResults = [];
  for (const spec of INST_SPECS) {
    const isStereoLoader = spec.category === 'keys';
    const tech = testInstrumentPitch(spec.id, isStereoLoader, spec.testNotes);

    let L, R;
    if (spec.category === 'bass') {
      const b = renderBassTrack(bassPlan, AUDITION_CHART_4BAR, { voice: spec.voice });
      L = b.mono;
      R = b.mono;
    } else if (spec.category === 'keys') {
      const p = renderPianoTrack(pianoPlan, AUDITION_CHART_4BAR, { bankName: spec.id });
      L = p.L;
      R = p.R;
    } else if (spec.id === 'strokes') {
      const st = await renderStrokesAudition();
      L = st.L;
      R = st.R;
    } else {
      const g = await renderGuitarTrack(guitarPlan, AUDITION_CHART_4BAR, { bankName: spec.id });
      L = g.L;
      R = g.R;
    }

    const lim = normalizeAndLimit(L, R, -16.0);
    const outFile = `vet-inst-${spec.id}.wav`;
    writeWav16Stereo(path.join(AUDIO_DIR, outFile), lim.L, lim.R, SR);

    const monoBuf = new Float64Array(lim.L.length);
    for (let i = 0; i < lim.L.length; i++) monoBuf[i] = 0.5 * (lim.L[i] + lim.R[i]);
    const monoM = measure([monoBuf, monoBuf], SR);
    const monoChangeLU = +((monoM.integratedLUFS ?? lim.metrics.integratedLUFS) - lim.metrics.integratedLUFS).toFixed(2);

    const entry = {
      id: spec.id,
      category: spec.category,
      voice: spec.voice || null,
      genres: spec.genres,
      srcSr: tech.srcSr,
      channels: tech.channels,
      zoneCount: tech.zoneCount,
      vLayers: tech.vLayers,
      rangeMidi: [tech.minMidi, tech.maxMidi],
      deadZones: tech.deadZones,
      clipZones: tech.clipZones,
      meanAbsCents: tech.meanAbsCents,
      maxAbsCents: tech.maxAbsCents,
      pitchProbes: tech.pitchProbes,
      lufs: +lim.metrics.integratedLUFS.toFixed(2),
      truePeakDBTP: +lim.metrics.truePeakDBTP.toFixed(2),
      monoChangeLU,
      license: tech.license,
      attribution: tech.attribution.slice(0, 180),
      auditionUrl: `audio/${outFile}`,
      notes: CURATED_NOTES[spec.id] || '',
    };
    entry.tier = assignInstTier(entry);
    instResults.push(entry);
    console.log(`  [${spec.category.toUpperCase().slice(0, 3)} ${entry.tier}] ${spec.id.padEnd(12)} | ${entry.channels}ch ${entry.srcSr}Hz | z=${String(entry.zoneCount).padEnd(3)} | vl=${String(entry.vLayers).padEnd(2)} | cents=${String(entry.meanAbsCents ?? 'n/a').padEnd(4)}/${String(entry.maxAbsCents ?? 'n/a').padEnd(4)} | mono=${monoChangeLU}LU | dead=${entry.deadZones}`);
  }

  const registry = {
    generatedAt: new Date().toISOString(),
    sr: SR,
    kits: kitResults,
    instruments: instResults,
    auxiliary: AUX_BANKS,
    recommendedLineup: RECOMMENDED_LINEUP,
  };

  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2));
  fs.writeFileSync(REPORT_PATH, JSON.stringify(registry, null, 2));
  console.log('\n[vet-assets] Wrote:', REGISTRY_PATH);
  console.log('[vet-assets] Wrote:', REPORT_PATH);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runVet();
}
