/* Interval · $0 DIY MiniFuse + REAPER Metal DI Capture Session Generator
 * Generates 3 ready-to-record REAPER (.RPP) sessions, 48 kHz cue-click WAVs, and JSON cue manifests:
 *   1) capture-pilot-15min.rpp : Low E2 & B1 pilot (open, half-mute, tight-mute, chokes, stops)
 *   2) capture-session-e2.rpp  : Full 6-string Standard E2–E4 (every 2 semitones, $0)
 *   3) capture-session-b1.rpp  : Extended Drop B1/A1 strings ($12 heavy string pack)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUT = path.resolve(__dirname, '../../out/metal-overhaul/capture-kit');

const MIDI_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function midiName(m) {
  return `${MIDI_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
}

function writeWav16Mono(filePath, samples, sr = 48000) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function addBeep(buf, sr, timeSec, freq, durSec, amp = 0.25) {
  const start = Math.round(timeSec * sr);
  const len = Math.round(durSec * sr);
  for (let i = 0; i < len && start + i < buf.length; i++) {
    const env = Math.sin(Math.PI * i / len);
    buf[start + i] += Math.sin(2 * Math.PI * freq * (i / sr)) * env * amp;
  }
}

function buildCuePlan(sessionId, notes, { bpm = 96, includeExtendedArticulations = true } = {}) {
  const beatSec = 60 / bpm;
  const cues = [];
  let cursorSec = 2 * beatSec; // 2-beat intro silence

  for (const note of notes) {
    const arts = note.arts || (includeExtendedArticulations
      ? [
          { art: 'open', dir: 'down', rr: 4, holdBeats: 5, gapBeats: 1 },
          { art: 'open', dir: 'up', rr: 4, holdBeats: 5, gapBeats: 1 },
          { art: 'half_mute', dir: 'down', rr: 4, holdBeats: 2, gapBeats: 1 },
          { art: 'half_mute', dir: 'up', rr: 4, holdBeats: 2, gapBeats: 1 },
          { art: 'tight_mute', dir: 'down', rr: 4, holdBeats: 1.5, gapBeats: 0.5 },
          { art: 'tight_mute', dir: 'up', rr: 4, holdBeats: 1.5, gapBeats: 0.5 },
        ]
      : [
          { art: 'open', dir: 'down', rr: 2, holdBeats: 5, gapBeats: 1 },
          { art: 'open', dir: 'up', rr: 2, holdBeats: 5, gapBeats: 1 },
          { art: 'tight_mute', dir: 'down', rr: 2, holdBeats: 1.5, gapBeats: 0.5 },
          { art: 'tight_mute', dir: 'up', rr: 2, holdBeats: 1.5, gapBeats: 0.5 },
        ]);

    for (const spec of arts) {
      // 4-beat count-in before each group so the player can fret & prep pick direction
      const prepSec = cursorSec;
      cursorSec += 4 * beatSec;
      for (let r = 1; r <= spec.rr; r++) {
        const expectedTimeSec = cursorSec;
        const stepBeats = spec.holdBeats + spec.gapBeats;
        cues.push({
          id: `${midiName(note.midi)}_${spec.art}_${spec.dir}_rr${r}`,
          midi: note.midi,
          str: note.str,
          fret: note.fret,
          art: spec.art,
          dir: spec.dir,
          rr: r,
          prepTimeSec: +prepSec.toFixed(4),
          expectedTimeSec: +expectedTimeSec.toFixed(4),
          windowDurSec: +(spec.holdBeats * beatSec).toFixed(4),
          maxLenSec: +(spec.art === 'open' ? 3.2 : spec.art === 'half_mute' ? 0.85 : 0.45),
        });
        cursorSec += stepBeats * beatSec;
      }
    }
  }

  // Final group: dead chokes & hand stops (non-pitched percussive cuts)
  const chokePrepSec = cursorSec;
  cursorSec += 4 * beatSec;
  for (let r = 1; r <= 6; r++) {
    cues.push({
      id: `choke_rake_rr${r}`,
      midi: notes[0].midi,
      str: notes[0].str,
      fret: 0,
      art: 'choke',
      dir: r % 2 === 1 ? 'down' : 'up',
      rr: r,
      prepTimeSec: +chokePrepSec.toFixed(4),
      expectedTimeSec: +cursorSec.toFixed(4),
      windowDurSec: +(1.2 * beatSec).toFixed(4),
      maxLenSec: 0.18,
    });
    cursorSec += 1.5 * beatSec;
  }

  return {
    sessionId,
    sr: 48000,
    bpm,
    totalSec: +(cursorSec + 2 * beatSec).toFixed(3),
    cues,
  };
}

function buildCueWav(plan) {
  const sr = plan.sr;
  const totalFrames = Math.ceil(plan.totalSec * sr);
  const buf = new Float32Array(totalFrames);
  const beatSec = 60 / plan.bpm;

  // Track which prep bars have already emitted count-in clicks
  const seenPrep = new Set();
  for (const c of plan.cues) {
    if (!seenPrep.has(c.prepTimeSec)) {
      seenPrep.add(c.prepTimeSec);
      for (let b = 0; b < 4; b++) {
        addBeep(buf, sr, c.prepTimeSec + b * beatSec, b === 0 ? 1320 : 880, 0.045, b === 0 ? 0.30 : 0.18);
      }
    }
    // Distinct pitch cue pip 80 ms *before* the expected guitar strike? No, exact on-beat metronome click!
    addBeep(buf, sr, c.expectedTimeSec, c.rr === 1 ? 1560 : 1040, 0.032, 0.22);
  }
  return buf;
}

function buildRpp(plan, cueWavName) {
  const lines = [
    '<REAPER_PROJECT 0.1 "7.0" 1734480000',
    '  RIPPLE 0',
    '  GROUPOVERRIDE 0 0 0',
    '  AUTOXFADE 1',
    '  ENVATTACH 1',
    '  SAMPLERATE 48000 1 0',
    '  TEMPO ' + plan.bpm + ' 4 4',
    '  RECORD_PATH "Audio" ""',
    '  RECORD_FORMAT 0 24',
  ];

  let mId = 1;
  const seenPrep = new Set();
  for (const c of plan.cues) {
    if (!seenPrep.has(c.prepTimeSec)) {
      seenPrep.add(c.prepTimeSec);
      lines.push(`  MARKER ${mId++} ${c.prepTimeSec.toFixed(4)} "${midiName(c.midi)} ${c.art} ${c.dir} (count-in)" 0 0 1 R`);
    }
  }

  // Track 1: Armed Guitar DI (Mono Input 1 on MiniFuse, 48 kHz 24-bit WAV)
  lines.push(
    '  <TRACK',
    '    NAME "Guitar DI (MiniFuse Inst 1)"',
    '    PEAKCOL 16576',
    '    VOLPAN 1 0 -1 -1 1',
    '    MUTESOLO 0 0 0',
    '    IPHASE 0',
    '    REC 1 0 1 0 0 0 0',
    '    RECMON 0',
    '  >',
  );

  // Track 2: Locked Cue-Click Guide
  lines.push(
    '  <TRACK',
    '    NAME "Cue Click Guide"',
    '    PEAKCOL 16576',
    '    VOLPAN 0.7 0 -1 -1 1',
    '    MUTESOLO 0 0 0',
    '    REC 0 0 0 0 0 0 0',
    '    <ITEM',
    '      POSITION 0',
    `      LENGTH ${plan.totalSec.toFixed(4)}`,
    '      LOOP 0',
    `      NAME "${cueWavName}"`,
    '      VOLPAN 1 0 1 -1',
    '      <SOURCE WAVE',
    `        FILE "${cueWavName}"`,
    '      >',
    '    >',
    '  >',
  );

  lines.push('>');
  return lines.join('\n') + '\n';
}

export function generateCaptureKit(outDir = DEFAULT_OUT) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.join(outDir, 'Audio'), { recursive: true });

  const pilotNotes = [
    { midi: 35, str: 6, fret: 0 }, // B1 (or Drop B low string)
    { midi: 38, str: 6, fret: 3 }, // D2
    { midi: 40, str: 5, fret: 0 }, // E2
    { midi: 43, str: 5, fret: 3 }, // G2
  ];

  // Standard E2-E4 every 2 semitones across 6 strings
  const e2Notes = [
    { midi: 40, str: 5, fret: 0 }, { midi: 42, str: 5, fret: 2 }, { midi: 44, str: 5, fret: 4 },
    { midi: 45, str: 4, fret: 0 }, { midi: 47, str: 4, fret: 2 }, { midi: 49, str: 4, fret: 4 },
    { midi: 50, str: 3, fret: 0 }, { midi: 52, str: 3, fret: 2 }, { midi: 54, str: 3, fret: 4 },
    { midi: 55, str: 2, fret: 0 }, { midi: 57, str: 2, fret: 2 },
    { midi: 59, str: 1, fret: 0 }, { midi: 61, str: 1, fret: 2 },
    { midi: 64, str: 0, fret: 0 }, { midi: 66, str: 0, fret: 2 }, { midi: 68, str: 0, fret: 4 },
  ];

  // Extended Drop B1/A1 strings (baritone/7/8 low range)
  const b1Notes = [
    { midi: 33, str: 6, fret: 0 }, { midi: 35, str: 6, fret: 2 }, { midi: 37, str: 6, fret: 4 },
    { midi: 39, str: 6, fret: 6 }, { midi: 41, str: 6, fret: 8 },
  ];

  const sessions = [
    { id: 'capture-pilot-15min', notes: pilotNotes, bpm: 96, extended: true },
    { id: 'capture-session-e2', notes: e2Notes, bpm: 96, extended: true },
    { id: 'capture-session-b1', notes: b1Notes, bpm: 92, extended: true },
  ];

  const generated = [];
  for (const s of sessions) {
    const plan = buildCuePlan(s.id, s.notes, { bpm: s.bpm, includeExtendedArticulations: s.extended });
    const wavName = `${s.id}-cue.wav`;
    const rppName = `${s.id}.rpp`;
    const manName = `${s.id}-manifest.json`;

    writeWav16Mono(path.join(outDir, wavName), buildCueWav(plan), plan.sr);
    fs.writeFileSync(path.join(outDir, rppName), buildRpp(plan, wavName), 'utf8');
    fs.writeFileSync(path.join(outDir, manName), JSON.stringify(plan, null, 2), 'utf8');
    generated.push({ id: s.id, cues: plan.cues.length, durationMin: +(plan.totalSec / 60).toFixed(2), rpp: rppName, manifest: manName, cueWav: wavName });
  }

  return { outDir, sessions: generated };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outArg = process.argv[2] || DEFAULT_OUT;
  const res = generateCaptureKit(outArg);
  console.log(JSON.stringify(res, null, 2));
}
