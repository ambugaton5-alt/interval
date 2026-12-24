/**
 * Interval · Direction A Session Players Render Pipeline (Vetted 4-Piece Band)
 * Renders Flagship Blues Shuffle in A (+ 4 isolated stems: Drums, Bass, Guitar NAM, Rhodes Keys),
 * Custom-Chord Proof in E, and Loudness-Matched Before vs After A/B comparison WAVs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeWav } from '../../tools/loudness.mjs';
import { ensureDecodedBanks } from './decode-banks.mjs';
import { CHARTS, compileChart } from './session-chart.mjs';
import { composeDrumTrack, renderDrumTrack } from './players/drummer.mjs';
import { composeBassTrack, renderBassTrack } from './players/bassist.mjs';
import { composeGuitarTrack, renderGuitarTrack } from './players/guitarist.mjs';
import { renderVirtualGuitar } from './virtual-guitar.mjs';
import { composePianoTrack, renderPianoTrack } from './players/pianist.mjs';
import { createBandCues, createGrooveClock } from './band-director.mjs';
import { loadStudioRoomIR, mixSessionStems, normalizeAndLimit } from './mixer.mjs';
import { SR } from './bank-loader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const OUT_DIR = path.resolve(__dirname, '../out/session-players');
const AUDIO_DIR = path.join(OUT_DIR, 'audio');

export function writeWav16Stereo(filePath, L, R, sr = SR) {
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

function measurePocketOffset(drumEvents, bassNotes) {
  const kicks = drumEvents.filter((e) => e.lane === 'K');
  const diffsMs = [];
  for (const n of bassNotes) {
    if (n.art === 'ghost') continue;
    let bestD = Infinity, bestSigned = 0;
    for (const k of kicks) {
      const sd = (n.t - k.t) * 1000;
      if (Math.abs(sd) < bestD) { bestD = Math.abs(sd); bestSigned = sd; }
    }
    if (bestD <= 18) diffsMs.push(bestSigned);
  }
  if (!diffsMs.length) return { paired: 0, meanMs: 0 };
  const mean = diffsMs.reduce((a, b) => a + b, 0) / diffsMs.length;
  return { paired: diffsMs.length, meanMs: +mean.toFixed(2) };
}

export async function renderChartSession(
  chartSpec,
  roomIR,
  {
    exportStems = false,
    outPrefix = chartSpec.id,
    kitName = 'punch',
    bassVoice = 'finger',
    guitarBank = 'electric-hd',
    keysBank = 'moonlight',
    gains = { drums: 1.0, bass: 1.0, guitar: 1.0, piano: 1.0 },
  } = {},
) {
  const chart = compileChart(chartSpec);
  const drumPlan = composeDrumTrack(chart);
  const grooveCues = createGrooveClock(chart, drumPlan);
  const guitarPlan = composeGuitarTrack(chart, drumPlan, { cues: grooveCues });
  const cues = createBandCues(chart, drumPlan, guitarPlan);
  const bassPlan = composeBassTrack(chart, drumPlan, { cues });
  const pianoPlan = composePianoTrack(chart, { cues });
  const guitarKeysCollisions = cues.countGuitarKeysCollisions(pianoPlan);

  const drums = renderDrumTrack(drumPlan, chart, { kitName });
  const bass = renderBassTrack(bassPlan, chart, { voice: bassVoice });
  const guitar = await renderGuitarTrack(guitarPlan, chart, { bankName: guitarBank });
  const piano = renderPianoTrack(pianoPlan, chart, { bankName: keysBank });

  const mixed = mixSessionStems({ drums, bass, guitar, piano, roomIR, gains });

  writeWav16Stereo(path.join(AUDIO_DIR, `${outPrefix}.wav`), mixed.master.L, mixed.master.R, SR);
  if (exportStems) {
    writeWav16Stereo(path.join(AUDIO_DIR, '01-stem-drums.wav'), mixed.stems.drums.L, mixed.stems.drums.R, SR);
    writeWav16Stereo(path.join(AUDIO_DIR, '01-stem-bass.wav'), mixed.stems.bass.L, mixed.stems.bass.R, SR);
    writeWav16Stereo(path.join(AUDIO_DIR, '01-stem-guitar.wav'), mixed.stems.guitar.L, mixed.stems.guitar.R, SR);
    writeWav16Stereo(path.join(AUDIO_DIR, '01-stem-keys.wav'), mixed.stems.piano.L, mixed.stems.piano.R, SR);
  }

  return {
    id: chart.id,
    title: chart.title,
    tempo: chart.tempo,
    bars: chart.totalBars,
    kitName,
    lineup: { drums: kitName, bass: bassVoice === 'finger' ? 'bass-hd' : bassVoice, guitar: guitarBank, keys: keysBank },
    durationSec: +(mixed.master.L.length / SR).toFixed(2),
    lufs: +mixed.master.metrics.integratedLUFS.toFixed(2),
    truePeakDBTP: +mixed.master.metrics.truePeakDBTP.toFixed(2),
    monoChangeLU: mixed.master.monoChangeLU,
    events: {
      drumHits: drumPlan.events.length,
      bassNotes: bassPlan.notes.length,
      guitarPlucks: guitarPlan.events.length,
      keysNotes: pianoPlan.events.length,
    },
    pocket: measurePocketOffset(drumPlan.events, bassPlan.notes),
    guitarKeysCollisions,
    virtualGuitarStats: guitar.stats || null,
    roomInfo: mixed.roomMeta || null,
    mixMetrics: mixed.mixMetrics || null,
    stemMetrics: mixed.stemMetrics || null,
    chartBars: chart.bars.map((b) => ({
      bar: b.barIdx + 1,
      section: b.sectionName,
      tStart: +b.tStart.toFixed(3),
      tEnd: +b.tEnd.toFixed(3),
      chords: b.chords.map((c) => c.symbol).join(' · '),
    })),
    drumCorpusStats: drumPlan.corpusStats,
  };
}

export async function runAllRenders({
  kitName = 'punch',
  bassVoice = 'finger',
  guitarBank = 'electric-hd',
  keysBank = 'moonlight',
  gains = { drums: 1.0, bass: 1.0, guitar: 1.0, piano: 1.0 },
} = {}) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  await ensureDecodedBanks();
  const roomIR = loadStudioRoomIR();

  console.log(`[session-players] Rendering 4-Piece Vetted Band (${kitName} + ${bassVoice} + ${guitarBank}/NAM + ${keysBank}) 01-chicago-shuffle-A + 4 stems...`);
  const r1 = await renderChartSession(CHARTS['chicago-shuffle-A'], roomIR, {
    exportStems: true,
    outPrefix: '01-chicago-shuffle-A',
    kitName, bassVoice, guitarBank, keysBank, gains,
  });

  console.log('[session-players] Rendering 4-Piece Vetted Band 02-texas-shuffle-E-custom...');
  const r2 = await renderChartSession(CHARTS['texas-shuffle-E-custom'], roomIR, {
    exportStems: false,
    outPrefix: '02-texas-shuffle-E-custom',
    kitName, bassVoice, guitarBank, keysBank, gains,
  });

  console.log('[session-players] Rendering 4-Piece Vetted Band 03-after-session-players-12bar + 03-before-vocab-v2...');
  const shortA = {
    id: '03-after-session-players-12bar',
    title: 'After: Vetted 4-Piece Session Players (6-Bar A Blues Shuffle Preview)',
    key: { tonic: 'A', tonicPc: 9, mode: 'blues' },
    tempo: 104,
    beatsPerBar: 4,
    seed: 1968,
    sections: [
      {
        name: 'Chorus (Hats Shuffle)',
        role: 'chorus1',
        energy: 3,
        feel: 'hats',
        bars: ['A7', 'D7', 'A7', 'E7', 'D7', 'A7'],
      },
      { name: 'Ending', role: 'ending', energy: 4, feel: 'ending', bars: ['A13'] },
    ],
  };
  const r3After = await renderChartSession(shortA, roomIR, {
    exportStems: false,
    outPrefix: '03-after-session-players-12bar',
    kitName, bassVoice, guitarBank, keysBank, gains,
  });

  const beforeSrc = path.join(REPO_ROOT, 'dev/sound-lab/out/stage8-ab/listen/audio/02-blues-shuffle-B.wav');
  let r3Before = null;
  if (fs.existsSync(beforeSrc)) {
    const dec = decodeWav(fs.readFileSync(beforeSrc));
    const lim = normalizeAndLimit(dec.channels[0], dec.channels[1], -16.0);
    writeWav16Stereo(path.join(AUDIO_DIR, '03-before-vocab-v2.wav'), lim.L, lim.R, dec.rate);
    r3Before = {
      lufs: +lim.metrics.integratedLUFS.toFixed(2),
      truePeakDBTP: +lim.metrics.truePeakDBTP.toFixed(2),
      durationSec: +(lim.L.length / dec.rate).toFixed(2),
    };
  }

  console.log('[session-players] Rendering 3-Way Virtual Guitar Engine A/B/C Comparison (6-bar A Blues Shuffle, -16.0 LUFS)...');
  const compChart = compileChart(shortA);
  const compDrums = composeDrumTrack(compChart);
  const compClock = createGrooveClock(compChart, compDrums);
  const compGuitarPlan = composeGuitarTrack(compChart, compDrums, { cues: compClock });
  const compSpecs = [
    {
      id: 'A',
      file: '04-gtr-A-hybrid-stringphys8.wav',
      label: 'A · Hybrid StringPhys8 + Fender Deluxe Clean NAM',
      subtitle: 'Dual-polarization waveguide strings + real EG-IPT pick contacts (active_emg +950 Hz single-coil DI shaping)',
      opts: { engineMode: 'hybrid', ampEngine: 'nam_clean', pickupModel: 'active_emg', pickupResShiftHz: 950, pickPos: 0.118, hybridPickWeight: 0.85, polyScale: 0.42, drive: 0.76, warm: false },
    },
    {
      id: 'B',
      file: '04-gtr-B-pure-phys-hiwatt.wav',
      label: 'B · Pure StringPhys8 + Hiwatt DR103 (White-Box)',
      subtitle: '100% physical waveguide strings through 4x-oversampled MetalRigChannel + Marshall GB/V30 IR + 15 IPS tape',
      opts: { engineMode: 'phys', ampEngine: 'whitebox_blues', pickupModel: 'active_emg', pickupResShiftHz: 950, pickPos: 0.118, polyScale: 0.42, whiteboxOpts: { gain: 0.32, inGain: 0.90, reverbOn: true, reverbMix: 0.08, reverbDecay: 0.38 } },
    },
    {
      id: 'C',
      file: '04-gtr-C-disjoint-rr-sampled.wav',
      label: 'C · Disjoint-RR Sampled GuitaristEngine + NAM Clean (Flagship)',
      subtitle: 'New metal-overhaul articulation-aware multi-string engine (electric-hd) through Fender Deluxe Clean NAM',
      opts: { engineMode: 'sampled', ampEngine: 'nam_clean', polyScale: 0.22, drive: 0.76, warm: false },
    },
  ];
  const guitarComparison = [];
  for (const spec of compSpecs) {
    const gRes = await renderVirtualGuitar({
      events: compGuitarPlan.events,
      seconds: compChart.durationSec,
      seed: compChart.seed,
      ...spec.opts,
    });
    const lim = normalizeAndLimit(gRes.L, gRes.R, -16.0);
    writeWav16Stereo(path.join(AUDIO_DIR, spec.file), lim.L, lim.R, SR);
    guitarComparison.push({
      id: spec.id,
      file: spec.file,
      url: `audio/${spec.file}`,
      label: spec.label,
      subtitle: spec.subtitle,
      winner: spec.id === 'C',
      engine: gRes.stats.engine,
      ampEngine: gRes.stats.ampEngine,
      diPeakDbfs: gRes.stats.diPeakDbfs,
      lufs: +lim.metrics.integratedLUFS.toFixed(2),
      truePeakDBTP: +lim.metrics.truePeakDBTP.toFixed(2),
      durationSec: +(lim.L.length / SR).toFixed(2),
    });
  }

  console.log('[session-players] Rendering 3-Way Keyboard Engine A/B/C Comparison (6-bar A Blues Shuffle, -16.0 LUFS)...');
  const compPianoPlan = composePianoTrack(compChart, { cues: createBandCues(compChart, compDrums, compGuitarPlan) });
  const keyCompSpecs = [
    {
      id: 'A',
      bankName: 'moonlight',
      file: '05-keys-A-moonlight-grand.wav',
      label: 'A · Moonlight Salamander Grand 6.3 (Flagship)',
      subtitle: 'Open 3-note blues voicings, hammers() felt-contact shading, warm woody studio EQ, damper-pedal catches',
    },
    {
      id: 'B',
      bankName: 'meta',
      file: '05-keys-B-meta-piano.wav',
      label: 'B · Meta Studio Piano',
      subtitle: 'Intimate drier studio room character through identical open blues voicings & woody EQ',
    },
    {
      id: 'C',
      bankName: 'ep-hd',
      file: '05-keys-C-rhodes-suitcase.wav',
      label: 'C · Barky Tube Suitcase Rhodes (ep-hd)',
      subtitle: 'Layers 3–4 tine bark + subtle asymmetric tube warmth, pure centered stereo (zero autopan wobble)',
    },
  ];
  const keysComparison = [];
  for (const kSpec of keyCompSpecs) {
    const kRes = renderPianoTrack(compPianoPlan, compChart, { bankName: kSpec.bankName, seed: compChart.seed });
    const lim = normalizeAndLimit(kRes.L, kRes.R, -16.0);
    writeWav16Stereo(path.join(AUDIO_DIR, kSpec.file), lim.L, lim.R, SR);
    keysComparison.push({
      id: kSpec.id,
      bankName: kSpec.bankName,
      file: kSpec.file,
      url: `audio/${kSpec.file}`,
      label: kSpec.label,
      subtitle: kSpec.subtitle,
      winner: kSpec.id === 'A',
      lufs: +lim.metrics.integratedLUFS.toFixed(2),
      truePeakDBTP: +lim.metrics.truePeakDBTP.toFixed(2),
      durationSec: +(lim.L.length / SR).toFixed(2),
    });
  }

  const metrics = {
    generatedAt: new Date().toISOString(),
    mode: 'vetted-4piece-band',
    kitName,
    guitarEngine: 'metal-overhaul/guitarist-engine.js (Disjoint-RR sampled electric-hd) + StringPhys8/MetalRigChannel A/B/C',
    keysEngine: 'moonlight (Moonlight Salamander Grand 6.3, open blues voicings + hammers()) + meta/ep-hd A/B/C',
    lineup: { drums: kitName, bass: bassVoice === 'finger' ? 'bass-hd' : bassVoice, guitar: 'guitarist-engine (Disjoint-RR)', keys: keysBank },
    attribution: 'Magenta Groove MIDI Dataset v1.0.0 (Google LLC, CC-BY 4.0) + Interval HD Banks (Punch Kit / DRSKit CC-BY 4.0, Black & Blue Basses CC0, FreePats FSBS Guitar CC0, EG-IPT CC-BY 4.0, Moonlight Salamander Grand 6.3 CC-BY 3.0, Meta Piano CC0, jRhodes3d 1977 Rhodes CC-BY 4.0, StringPhys8 & GuitaristEngine & MetalRigChannel, NAM RiffSmith Clean, Dixon Studio Theatre IR CC-BY 4.0).',
    guitarComparison,
    keysComparison,
    tracks: {
      chicagoShuffleA: r1,
      texasShuffleECustom: r2,
      afterSample: r3After,
      beforeVocabV2: r3Before,
    },
  };
  fs.writeFileSync(path.join(OUT_DIR, 'metrics.json'), JSON.stringify(metrics, null, 2));
  console.log('[session-players] Render complete.');
  console.log('  01-chicago-shuffle-A      :', r1.lufs, 'LUFS |', r1.truePeakDBTP, 'dBTP | mono', r1.monoChangeLU, 'LU | pocket', r1.pocket.meanMs, 'ms');
  console.log('  02-texas-shuffle-E-custom :', r2.lufs, 'LUFS |', r2.truePeakDBTP, 'dBTP | mono', r2.monoChangeLU, 'LU | pocket', r2.pocket.meanMs, 'ms');
  console.log('  03-after-session-players  :', r3After.lufs, 'LUFS |', r3After.truePeakDBTP, 'dBTP');
  return metrics;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runAllRenders();
}
