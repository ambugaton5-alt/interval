// Isolated plain-sound offline listening probe for Phase 24 & Phase 1 verification.
// Zero dependencies on external audio assets or FFmpeg; renders level-matched WAV pairs for Owner's ears.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { mod12, resolveChord, parsePitchClass } from '../../src/band/v2/ir.mjs';
import { arrangeVocab } from '../../src/band/v2/retarget.mjs';
import { PartnerV2 } from '../../src/band/v2/dialogue.mjs';

const SR = 44100;
const OUT_DIR = join(process.cwd(), 'dev', 'sound-lab', 'phase1-probe', 'out');
mkdirSync(OUT_DIR, { recursive: true });

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function makeJazzChart(barsSpec) {
  const tonicPc = parsePitchClass('F');
  const key = { tonicPc, mode: 'major' };
  const spb = 60 / 120;
  const bars = [];
  const spans = [];
  let gb = 0;
  let t = 0;
  for (let i = 0; i < barsSpec.length; i++) {
    const def = barsSpec[i];
    const resolved = resolveChord({
      symbol: '',
      rootPc: mod12(parsePitchClass(def.root)),
      bassPc: mod12(parsePitchClass(def.root)),
      quality: def.q,
    }, key);
    const sp = {
      ...resolved,
      barIdx: i,
      si: 0,
      secName: 'A',
      secBarIdx: i,
      secBarCount: barsSpec.length,
      isSectionTurn: i === barsSpec.length - 1,
      isPhraseTurn: i % 4 === 3,
      meter: [4, 4],
      beatsPerBar: 4,
      tempo: 120,
      key,
      beatInBar: 0,
      durBeats: 4,
      globalBeat: gb,
      tStart: t,
      tEnd: t + 4 * spb,
      spb,
    };
    spans.push(sp);
    bars.push({
      barIdx: i,
      si: 0,
      secName: 'A',
      secBarIdx: i,
      secBarCount: barsSpec.length,
      energy: 3,
      mute: {},
      meter: [4, 4],
      isCompound: false,
      beatsPerBar: 4,
      tempo: 120,
      spb,
      key,
      globalBeat: gb,
      tStart: t,
      tEnd: t + 4 * spb,
      spans: [sp],
    });
    gb += 4;
    t += 4 * spb;
  }
  return { id: 'probe', title: 'Phase 24 Probe', style: 'jazz', rawStyle: 'jazz', bars, spans, totalBeats: gb, totalSeconds: t, defaultKey: key };
}

function addPlainTone(L, R, t, dur, midi, vel, pan = 0, timbre = 'keys') {
  const start = Math.max(0, Math.round(t * SR));
  const len = Math.min(L.length - start, Math.max(64, Math.round((dur + 0.08) * SR)));
  const hz = midiToHz(midi);
  const w = (2 * Math.PI * hz) / SR;
  const ampBase = vel * (timbre === 'bass' ? 0.30 : timbre === 'player' ? 0.24 : 0.14);
  const gL = Math.cos(((pan + 1) * 0.25) * Math.PI);
  const gR = Math.sin(((pan + 1) * 0.25) * Math.PI);
  const att = Math.max(8, Math.round((timbre === 'player' ? 0.010 : 0.006) * SR));
  const decSamples = Math.max(64, Math.round(dur * SR));

  for (let i = 0; i < len; i++) {
    const envAtt = i < att ? i / att : 1;
    const envRel = i > decSamples ? Math.max(0, 1 - (i - decSamples) / (0.08 * SR)) : Math.exp((-i / SR) * (timbre === 'bass' ? 2.4 : timbre === 'player' ? 1.2 : 2.0));
    const p = w * i;
    let s;
    if (timbre === 'bass') {
      s = Math.sin(p) + 0.38 * Math.sin(p * 2) + 0.12 * Math.sin(p * 3);
    } else if (timbre === 'player') {
      s = Math.sin(p) + 0.45 * Math.sin(p * 2) + 0.22 * Math.sin(p * 3) + 0.08 * Math.sin(p * 4);
    } else {
      // Warm EP/keys harmonic blend
      s = Math.sin(p) + 0.25 * Math.sin(p * 2) + 0.08 * Math.sin(p * 3);
    }
    const v = s * ampBase * envAtt * envRel;
    L[start + i] += v * gL;
    R[start + i] += v * gR;
  }
}

function addPlainDrum(L, R, t, piece, vel) {
  const start = Math.max(0, Math.round(t * SR));
  const dur = piece === 'K' ? 0.14 : piece === 'P' ? 0.045 : piece === 'R' ? 0.24 : 0.09;
  const len = Math.min(L.length - start, Math.round(dur * SR));
  let seed = (start + 13) | 0;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return ((seed >>> 0) / 4294967295) * 2 - 1; };
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    let s = 0;
    if (piece === 'K') {
      const f = 52 + 85 * Math.exp(-dt * 42);
      s = Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 18) * 0.26;
    } else if (piece === 'R' || piece === 'C' || piece === 'H' || piece === 'P') {
      const bright = piece === 'P' ? 18 : 9;
      s = (rand() * 0.65 + Math.sin(2 * Math.PI * (piece === 'R' ? 4200 : 5400) * dt) * 0.35) * Math.exp(-dt * bright) * 0.08;
    } else {
      s = (rand() * 0.75 + Math.sin(2 * Math.PI * 195 * dt) * 0.25) * Math.exp(-dt * 24) * 0.12;
    }
    const v = s * vel;
    const pan = piece === 'R' ? 0.28 : piece === 'P' ? -0.22 : 0;
    L[start + i] += v * (1 - pan * 0.3);
    R[start + i] += v * (1 + pan * 0.3);
  }
}

function renderMix(totalSec, accEvents, playerNotes = [], extraNotes = []) {
  const n = Math.ceil((totalSec + 0.5) * SR);
  const L = new Float64Array(n);
  const R = new Float64Array(n);

  // Pair note on/off durations for accEvents
  const active = new Map();
  for (const ev of accEvents) {
    if (ev.inst === 'drums') {
      addPlainDrum(L, R, ev.t, ev.p, ev.v || 0.7);
    } else if (ev.k === 'on') {
      active.set(`${ev.inst}:${ev.n}`, ev);
    } else if (ev.k === 'off') {
      const key = `${ev.inst}:${ev.n}`;
      const on = active.get(key);
      if (on) {
        active.delete(key);
        addPlainTone(L, R, on.t, Math.max(0.08, ev.t - on.t), on.n, on.v || 0.7, on.inst === 'keys' ? -0.22 : 0, on.inst);
      }
    }
  }
  for (const on of active.values()) {
    addPlainTone(L, R, on.t, 0.45, on.n, on.v || 0.7, -0.22, on.inst);
  }

  for (const p of playerNotes) {
    const t = p.t ?? (p.globalBeat * 0.5);
    const d = p.durSec ?? ((p.dur || p.durBeats || 0.4) * 0.5);
    addPlainTone(L, R, t, d, p.midi, p.vel ?? 0.82, 0.16, 'player');
  }
  for (const ex of extraNotes) {
    addPlainTone(L, R, ex.t, ex.durSec ?? 0.4, ex.midi, ex.vel ?? 0.78, -0.35, 'player');
  }

  // Level-match to -18 LUFS approx (RMS target 0.125) and peak-protect at 0.82 (-1.7 dBFS)
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    sumSq += (L[i] * L[i] + R[i] * R[i]) * 0.5;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const rms = Math.sqrt(sumSq / Math.max(1, n));
  const targetGain = Math.min(0.125 / Math.max(1e-6, rms), 0.82 / Math.max(1e-6, peak));
  let outPeak = 0;
  let outSum = 0;
  for (let i = 0; i < n; i++) {
    L[i] *= targetGain;
    R[i] *= targetGain;
    outPeak = Math.max(outPeak, Math.abs(L[i]), Math.abs(R[i]));
    outSum += (L[i] * L[i] + R[i] * R[i]) * 0.5;
  }
  const outRmsDb = +(20 * Math.log10(Math.sqrt(outSum / Math.max(1, n)) + 1e-12)).toFixed(2);
  const outPeakDb = +(20 * Math.log10(outPeak + 1e-12)).toFixed(2);

  return { L, R, stats: { rmsDb: outRmsDb, peakDb: outPeakDb, clipped: outPeak >= 0.99 } };
}

function writeWav(filePath, L, R) {
  const numFrames = L.length;
  const buf = Buffer.alloc(44 + numFrames * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + numFrames * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(numFrames * 4, 40);
  let off = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, L[i]));
    const r = Math.max(-1, Math.min(1, R[i]));
    buf.writeInt16LE(Math.round(l * 32767), off);
    buf.writeInt16LE(Math.round(r * 32767), off + 2);
    off += 4;
  }
  writeFileSync(filePath, buf);
}

function bar4ClashMetrics(accEvents, playerTake) {
  const keys = accEvents.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 6.0 && e.t < 8.0);
  let clashes = 0;
  for (const ke of keys) {
    const gb = ke.t * 2;
    const act = playerTake.filter((p) => p.globalBeat <= gb + 0.1 && (p.globalBeat + p.dur) > gb - 0.1);
    for (const p of act) if (Math.abs(ke.n - p.midi) <= 5) clashes++;
  }
  return { bar4KeysOnsets: keys.length, bar4Clashes: clashes };
}

const chart = makeJazzChart([
  { root: 'G', q: 'm9' }, { root: 'C', q: '13' }, { root: 'F', q: 'maj9' }, { root: 'D', q: '7' },
  { root: 'G', q: 'm9' }, { root: 'C', q: '13' }, { root: 'F', q: 'maj9' }, { root: 'F', q: '6' },
]);

const takeA = [
  { globalBeat: 0.5, dur: 0.9, midi: 62 },
  { globalBeat: 2.0, dur: 1.0, midi: 65 },
  { globalBeat: 4.5, dur: 1.5, midi: 67 },
  { globalBeat: 8.0, dur: 1.0, midi: 69 },
];
const takeB = [
  { globalBeat: 0.5, dur: 0.9, midi: 62 },
  { globalBeat: 2.0, dur: 1.0, midi: 65 },
  { globalBeat: 4.5, dur: 1.5, midi: 67 },
  { globalBeat: 8.0, dur: 4.0, midi: 69 },
  { globalBeat: 12.0, dur: 0.4, midi: 69 },
  { globalBeat: 12.5, dur: 0.4, midi: 71 },
  { globalBeat: 13.0, dur: 0.4, midi: 72 },
  { globalBeat: 13.5, dur: 0.4, midi: 74 },
  { globalBeat: 14.0, dur: 0.4, midi: 72 },
  { globalBeat: 14.5, dur: 0.4, midi: 69 },
  { globalBeat: 15.0, dur: 0.4, midi: 67 },
  { globalBeat: 15.5, dur: 0.4, midi: 66 },
];

const accA = arrangeVocab(chart, { style: 'jazz', seed: 42, playerEvents: takeA });
const accB = arrangeVocab(chart, { style: 'jazz', seed: 42, playerEvents: takeB });

const sharp9Take = [{ globalBeat: 12.0, dur: 3.5, midi: 65 }];
const accSharp9 = arrangeVocab(chart, { style: 'jazz', seed: 19, playerEvents: sharp9Take });

const relinqTake = [
  { globalBeat: 4.0, dur: 3.8, midi: 70 },
  { globalBeat: 8.0, dur: 3.8, midi: 69 },
];
const accRelinq = arrangeVocab(chart, { style: 'jazz', seed: 23, playerEvents: relinqTake });

const partner = new PartnerV2({ style: 'jazz', seed: 9 });
const motif = {
  id: 1, startBeat: 4.0, endBeat: 6.0, spanBeats: 2.0, registerCentroid: 67, onsetDensity: 0.5, endedCleanly: true,
  notes: [
    { midi: 65, startBeat: 4.0, durBeats: 0.5, vel: 0.8 },
    { midi: 69, startBeat: 4.5, durBeats: 0.5, vel: 0.82 },
    { midi: 70, startBeat: 5.0, durBeats: 0.8, vel: 0.84 },
  ],
};
const turn1 = partner.decideTurn({ chart, turnStartBeat: 8, turnBeats: 4, turnIdx: 0, userPhrase: motif });
const turnInt = partner.decideTurn({
  chart, turnStartBeat: 16, turnBeats: 4, turnIdx: 1, userPhrase: motif,
  liveOverride: { playerActive: true, playingThroughBoundary: true, recentDensity: 0.75, recentRegisterCentroid: 68 },
});
const turnRec = partner.decideTurn({
  chart, turnStartBeat: 24, turnBeats: 4, turnIdx: 2, userPhrase: motif,
  liveOverride: { playerActive: false, playingThroughBoundary: false, recentDensity: 0.35, recentRegisterCentroid: 68 },
});
const playerTrade = [
  ...motif.notes.map((n) => ({ globalBeat: n.startBeat, dur: n.durBeats, midi: n.midi, vel: n.vel })),
  { globalBeat: 15.5, dur: 2.2, midi: 69, vel: 0.85 },
];
const partnerAll = [...turn1.notes, ...turnInt.notes, ...turnRec.notes];

const renders = [
  ['01-takeA-x-accA-matched.wav', renderMix(chart.totalSeconds, accA.events, takeA)],
  ['02-takeA-x-accB-crossed.wav', renderMix(chart.totalSeconds, accB.events, takeA)],
  ['03-takeB-x-accB-matched.wav', renderMix(chart.totalSeconds, accB.events, takeB)],
  ['04-takeB-x-accA-crossed.wav', renderMix(chart.totalSeconds, accA.events, takeB)],
  ['05-sharp9-F-over-D7.wav', renderMix(chart.totalSeconds, accSharp9.events, sharp9Take)],
  ['06-guide-relinquish-Bb-to-A.wav', renderMix(chart.totalSeconds, accRelinq.events, relinqTake)],
  ['07-partner-trade-interrupt-recall.wav', renderMix(chart.totalSeconds, accA.events, playerTrade, partnerAll)],
];

const report = {
  matchedTakeB: bar4ClashMetrics(accB.events, takeB),
  crossedTakeB: bar4ClashMetrics(accA.events, takeB),
  partnerTurns: [turn1.intent, turnInt.intent, `${turnRec.intent}(recalled=${turnRec.recalledDeferred})`],
  files: {},
};

for (const [name, mix] of renders) {
  const path = join(OUT_DIR, name);
  writeWav(path, mix.L, mix.R);
  report.files[name] = { path, ...mix.stats };
}

writeFileSync(join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
