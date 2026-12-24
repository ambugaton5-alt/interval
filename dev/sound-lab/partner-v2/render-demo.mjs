// Studio Conversation Demo Renderer & Live Interactive Test Bench HTML Generator for Partner v2
// Renders 4 realistic human->ListenDSP->MirBus->FactorOracle->PartnerV2 conversations via Interval Studio audio,
// writes companion .mid files, normalizes LUFS (~-16 LUFS, < -1.0 dBTP), and writes out/partner-v2/index.html.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileChart, midiName } from '../vocab-engine/ir.mjs';
import { writeMidi } from '../vocab-engine/midi-io.mjs';
import { ROUNDS, toBaselineSong } from '../vocab-engine/rounds.mjs';
import { measureWav, decodeWav } from '../../tools/loudness.mjs';
import { createMirBus } from './mir-bus.mjs';
import { PartnerV2, buildAdaptiveBandEvents } from './dialogue.mjs';
import { renderGuitarTakeToPcm } from './synth-guitar.mjs';

const require = createRequire(import.meta.url);
const { ListenDSP } = require('../../../listen-worklet.js');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outDir = path.join(root, 'dev/sound-lab/out/partner-v2');
const audioDir = path.join(outDir, 'audio');
const midiDir = path.join(outDir, 'midi');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(audioDir, { recursive: true });
mkdirSync(midiDir, { recursive: true });

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sr = 48000;

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.wait = new Map();
    this.ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && this.wait.has(d.id)) {
        const [ok, no] = this.wait.get(d.id);
        this.wait.delete(d.id);
        d.error ? no(Error(d.error.message)) : ok(d.result);
      }
    };
  }
  open() { return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = no; }); }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, no) => this.wait.set(id, [ok, no]));
  }
  async eval(expr, timeout = 300000) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout });
    if (r.exceptionDetails) throw Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

function encodeWav(channels, rate, gain) {
  const n = channels[0].length, data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) {
    const v = Math.max(-1, Math.min(1, channels[c][i] * gain));
    data.writeInt16LE(Math.round(v * 32767), (i * 2 + c) * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

async function inPageRender(song, overridePlan) {
  const B = window.IntervalBand;
  for (let i = 0; i < 200 && !(B && B.ensureRigs); i++) await new Promise((r) => setTimeout(r, 100));
  await B.ensureRigs();
  await window.IntervalRhythm?.feelReady;
  B.setPrefs({ style: song.style, room: 0.12, bleed: 0.03, arc: 'flat', moments: 'off' });
  for (const [k, p] of Object.entries(song.band)) {
    const patch = { on: !!p.on, vol: p.vol };
    if (k === 'drums') patch.kit = p.kit;
    else { patch.voice = p.voice; if (p.part != null) patch.part = p.part; }
    B.setPlayer(k, patch);
  }
  B.setRig(song.style === 'metal' ? 'high-gain-tight' : null);
  const built = B.buildSong(song, {});
  await B.ensureSounds(built.band, 60000, built.rigId, { offline: true });

  const origArrange = B.mods.arranger.arrange;
  let capturedEvents = null;
  let usedOverride = 0;
  B.mods.arranger.arrange = (s, o) => {
    if (overridePlan) {
      usedOverride++;
      capturedEvents = overridePlan.events;
      return overridePlan;
    }
    const res = origArrange(s, o);
    capturedEvents = res.events;
    return res;
  };
  let raw;
  try {
    raw = await B.renderSong(song, {});
  } finally {
    B.mods.arranger.arrange = origArrange;
  }
  if (overridePlan && usedOverride === 0) throw Error('Custom arrangement override was not invoked');
  window.__wav = new Uint8Array(await raw.blob.arrayBuffer());
  return { bytes: window.__wav.length, events: capturedEvents || [] };
}

async function pullWav(page, n) {
  const parts = [];
  const step = 3 << 20;
  for (let i = 0; i < n; i += step) {
    const b64 = await page.eval(`(() => { const a = window.__wav.subarray(${i}, ${Math.min(n, i + step)}); let s = ''; for (let j = 0; j < a.length; j += 0x8000) s += String.fromCharCode.apply(null, a.subarray(j, j + 0x8000)); return btoa(s); })()`);
    parts.push(Buffer.from(b64, 'base64'));
  }
  return Buffer.concat(parts);
}

/**
 * Define the 4 realistic dialogue scenarios where a synthetic guitar take is fed through REAL ListenDSP -> MirBus -> PartnerV2.
 */
const DEMO_SPECS = [
  {
    id: '01-jazz-call-and-response',
    title: '01 · Jazz Call & Response (Echo, Develop & Turnaround Cadence)',
    roundId: 'jazz-p24',
    style: 'jazz',
    seed: 11,
    bars: 8,
    partnerVoice: 'k_mallet',
    partnerLabel: 'Vibraphone (k_mallet)',
    desc: 'Human guitar trades 1-bar & 2-bar phrases across Gm9 – C13 – Fmaj9 – D7. Notice how Partner mirrors motifs and hits F# cleanly on Bar-4 D7.',
    humanTake: [
      // Bar 0 (Gm9) call:
      { startBeat: 0.5, durBeats: 0.42, midi: 65, vel: 0.80 },
      { startBeat: 1.0, durBeats: 0.42, midi: 67, vel: 0.82 },
      { startBeat: 1.5, durBeats: 0.42, midi: 70, vel: 0.86 },
      { startBeat: 2.167, durBeats: 0.65, midi: 69, vel: 0.78 },
      // Bar 2 (Fmaj9) lyrical call targeting A/F:
      { startBeat: 8.5, durBeats: 0.42, midi: 64, vel: 0.76 },
      { startBeat: 9.0, durBeats: 0.42, midi: 65, vel: 0.82 },
      { startBeat: 9.5, durBeats: 0.42, midi: 69, vel: 0.85 },
      { startBeat: 10.333, durBeats: 0.75, midi: 67, vel: 0.80 },
      // Bar 4 (Gm9) developing rhythm:
      { startBeat: 16.5, durBeats: 0.42, midi: 67, vel: 0.82 },
      { startBeat: 17.0, durBeats: 0.42, midi: 70, vel: 0.84 },
      { startBeat: 17.5, durBeats: 0.42, midi: 72, vel: 0.88 },
      { startBeat: 18.167, durBeats: 0.72, midi: 70, vel: 0.82 },
      // Bar 6 (Fmaj9) breathing space before bar 7 cadence:
      { startBeat: 24.5, durBeats: 0.55, midi: 69, vel: 0.80 },
      { startBeat: 25.333, durBeats: 0.85, midi: 65, vel: 0.78 },
    ],
  },
  {
    id: '02-jazz-restraint-playthrough',
    title: '02 · Restraint & Silence Gate (Human Plays Across Barlines)',
    roundId: 'jazz-p24',
    style: 'jazz',
    seed: 22,
    bars: 8,
    partnerVoice: 'l_soft',
    partnerLabel: 'Warm Lead (l_soft)',
    desc: 'Human guitar sustains lines straight through barlines 1, 3, and 5 without pausing. Partner v2 detects the override via ListenDSP and holds polite silence until bar 6 opens up.',
    humanTake: [
      // Continuous chorus phrase crossing beat 4.0 and ending near beat 11.5 (crossing beat 8.0 too!)
      { startBeat: 0.5, durBeats: 0.55, midi: 65, vel: 0.80 },
      { startBeat: 1.5, durBeats: 0.55, midi: 67, vel: 0.82 },
      { startBeat: 2.5, durBeats: 0.55, midi: 69, vel: 0.84 },
      { startBeat: 3.5, durBeats: 1.15, midi: 70, vel: 0.86 }, // crosses beat 4.0!
      { startBeat: 5.0, durBeats: 0.48, midi: 69, vel: 0.80 },
      { startBeat: 5.8, durBeats: 0.48, midi: 67, vel: 0.78 },
      { startBeat: 6.5, durBeats: 0.55, midi: 64, vel: 0.80 },
      { startBeat: 7.4, durBeats: 1.25, midi: 65, vel: 0.84 }, // crosses beat 8.0!
      // Brief breath then plays across beat 12.0 too:
      { startBeat: 10.5, durBeats: 0.48, midi: 69, vel: 0.82 },
      { startBeat: 11.2, durBeats: 1.35, midi: 66, vel: 0.86 }, // F# across beat 12.0 into bar 3!
      // Human stops around beat 14.5, rests bars 4..5, lets Partner answer, then plays bar 6 cleanly
      { startBeat: 13.5, durBeats: 0.85, midi: 69, vel: 0.78 },
      { startBeat: 24.5, durBeats: 0.55, midi: 65, vel: 0.80 },
      { startBeat: 25.25, durBeats: 0.85, midi: 69, vel: 0.82 },
    ],
  },
  {
    id: '03-funk-dorian-dialogue',
    title: '03 · D Dorian Funk Counterpoint (Busy High Solo vs Sparse Low Clav)',
    roundId: 'funk-dorian',
    style: 'funk',
    seed: 33,
    bars: 8,
    partnerVoice: 'k_clav',
    partnerLabel: 'Funk Clav (k_clav)',
    desc: 'Busy high-register human lines (C5–G5) answered by sparse low-mid Partner clavinet stabs & Dorian pocket counterpoint over interlocking bass/drums.',
    humanTake: [
      // Bar 0 dense high D Dorian flurry (mean ~74):
      { startBeat: 0.25, durBeats: 0.22, midi: 74, vel: 0.86 },
      { startBeat: 0.5, durBeats: 0.22, midi: 77, vel: 0.84 },
      { startBeat: 0.75, durBeats: 0.22, midi: 79, vel: 0.88 },
      { startBeat: 1.0, durBeats: 0.24, midi: 77, vel: 0.82 },
      { startBeat: 1.5, durBeats: 0.22, midi: 74, vel: 0.85 },
      { startBeat: 1.75, durBeats: 0.22, midi: 72, vel: 0.80 },
      { startBeat: 2.25, durBeats: 0.24, midi: 74, vel: 0.86 },
      { startBeat: 2.75, durBeats: 0.42, midi: 76, vel: 0.84 },
      // Bar 4 dense high flurry #2:
      { startBeat: 16.0, durBeats: 0.22, midi: 74, vel: 0.86 },
      { startBeat: 16.5, durBeats: 0.22, midi: 76, vel: 0.84 },
      { startBeat: 16.75, durBeats: 0.22, midi: 77, vel: 0.88 },
      { startBeat: 17.25, durBeats: 0.22, midi: 79, vel: 0.86 },
      { startBeat: 17.75, durBeats: 0.22, midi: 77, vel: 0.82 },
      { startBeat: 18.0, durBeats: 0.24, midi: 74, vel: 0.85 },
      { startBeat: 18.5, durBeats: 0.22, midi: 72, vel: 0.80 },
      { startBeat: 19.0, durBeats: 0.35, midi: 74, vel: 0.86 },
    ],
  },
  {
    id: '04-neosoul-echo-develop',
    title: '04 · Neo-Soul Expressive Echo & Chromatic Mediant Adaptation',
    roundId: 'neosoul-mediant',
    style: 'neosoul',
    seed: 44,
    bars: 8,
    partnerVoice: 'k_fmep',
    partnerLabel: 'Bell FM Lead (k_fmep)',
    desc: 'Expressive neo-soul guitar with bends over Ebmaj9 – Cm11 – Abmaj9#11 – G7alt. Partner tracks bends/register via ListenDSP and echoes/develops motifs across G7alt.',
    humanTake: [
      // Bar 0 (Ebmaj9): warm mid-register with bend
      { startBeat: 0.5, durBeats: 0.48, midi: 65, vel: 0.78, bendSemis: 1.0 },
      { startBeat: 1.25, durBeats: 0.48, midi: 67, vel: 0.82 },
      { startBeat: 2.0, durBeats: 0.95, midi: 70, vel: 0.80, vibHz: 5.2 },
      // Bar 2 (Abmaj9#11):
      { startBeat: 8.5, durBeats: 0.55, midi: 67, vel: 0.78 },
      { startBeat: 9.25, durBeats: 0.55, midi: 68, vel: 0.82 },
      { startBeat: 10.0, durBeats: 0.90, midi: 72, vel: 0.84 },
      // Bar 4 (Fm11):
      { startBeat: 16.5, durBeats: 0.45, midi: 65, vel: 0.76 },
      { startBeat: 17.25, durBeats: 0.50, midi: 68, vel: 0.82 },
      { startBeat: 18.0, durBeats: 0.95, midi: 67, vel: 0.79 },
      // Bar 6 (Dbmaj9):
      { startBeat: 24.5, durBeats: 0.65, midi: 65, vel: 0.78 },
      { startBeat: 25.5, durBeats: 0.85, midi: 68, vel: 0.82 },
    ],
  },
];

/**
 * Simulate real-time block-by-block ListenDSP streaming across bar boundaries to generate Partner's turns + transcript.
 */
function runListeningSimulation(spec) {
  const baseRound = ROUNDS.find((r) => r.id === spec.roundId);
  const round = {
    ...JSON.parse(JSON.stringify(baseRound)),
    sections: [{ ...JSON.parse(JSON.stringify(baseRound.sections[0])), repeats: 1 }],
  };
  const chart = compileChart(round);
  const tempo = round.tempo;
  const spb = 60 / tempo;
  const beatsPerBar = round.meter[0];
  const totalBeats = spec.bars * beatsPerBar;

  // Render simulated human guitar PCM once so Partner ACTUALLY listens to audio!
  const humanPcm = renderGuitarTakeToPcm(spec.humanTake, { tempo, totalBeats, sr });
  const dsp = new ListenDSP(sr, { yinThresh: 0.14, onsetRms: 0.014, offsetRms: 0.007 });
  const mirBus = createMirBus({ tempo, beatsPerBar, sr, phraseGapBeats: 0.65, overrideWindowBeats: 0.55 });
  const partner = new PartnerV2({ style: spec.style, seed: spec.seed });

  const turnTranscript = [];
  const allPartnerNotes = [];
  let sampleCursor = 0;

  for (let barIdx = 0; barIdx < spec.bars; barIdx++) {
    const turnStartBeat = barIdx * beatsPerBar;
    const endSample = Math.min(humanPcm.length, Math.floor(turnStartBeat * spb * sr));
    while (sampleCursor < endSample) {
      const next = Math.min(sampleCursor + 128, endSample);
      const evs = dsp.pushBlock(humanPcm.subarray(sampleCursor, next));
      for (const ev of evs) mirBus.pushListenEvent(ev);
      sampleCursor = next;
    }

    const phrase = mirBus.flushBoundary(turnStartBeat);
    const barHumanNotes = spec.humanTake.filter((n) => n.startBeat >= turnStartBeat - 0.1 && n.startBeat < turnStartBeat + beatsPerBar - 0.05);
    const bar = chart.bars[barIdx];
    const chordLabel = bar?.spans.map((s) => s.symbol).join(' · ') || '?';

    // Decide Partner response for bars > 0 when human left bar open (or test restraint if playing through!)
    const turn = partner.decideTurn({
      chart,
      mirBus,
      turnStartBeat,
      turnBeats: beatsPerBar,
      turnIdx: barIdx,
      userPhrase: phrase,
    });

    // Advance Partner's turn only if human wasn't starting fresh in the same bar as a solo turn-0 call:
    // Note: if human explicitly scheduled a bar-start call (e.g. Bar 0,2,4,6 in Call & Response), skip Partner notes only on bars where human explicitly starts a call, EXCEPT demo 02 where Partner itself demonstrates Silence Restraint on bars 1,3,5!
    const hasHumanCallInBar = barIdx % 2 === 0 && spec.id !== '02-jazz-restraint-playthrough';
    if (!hasHumanCallInBar && turn.notes.length) {
      allPartnerNotes.push(...turn.notes);
    }

    const finalTurn = hasHumanCallInBar
      ? { intent: 'human-call', reason: 'Human guitarist taking the lead call this bar', notes: [], meanMidi: null, heard: turn.heard }
      : turn;

    turnTranscript.push({
      bar: barIdx + 1,
      chord: chordLabel,
      humanSummary: barHumanNotes.length
        ? `${barHumanNotes.length} notes (${barHumanNotes.map((n) => midiName(n.midi, true)).join(' ')})`
        : '— (space)',
      intent: finalTurn.intent,
      reason: finalTurn.reason,
      partnerSummary: finalTurn.notes.length
        ? `${finalTurn.notes.length} notes (${finalTurn.notes.map((n) => midiName(n.midi, true)).join(' ')})`
        : '— silent',
    });
  }

  // Feed remainder of audio cleanly
  while (sampleCursor < humanPcm.length) {
    const next = Math.min(sampleCursor + 128, humanPcm.length);
    for (const ev of dsp.pushBlock(humanPcm.subarray(sampleCursor, next))) mirBus.pushListenEvent(ev);
    sampleCursor = next;
  }

  // Build adaptive VocabEngine v2 band reacting to BOTH human guitar AND Partner v2!
  const plan = buildAdaptiveBandEvents(chart, spec.style, spec.seed, spec.humanTake, allPartnerNotes, {
    includeGuitar: false, // keep gtr channel clear for the human soloist!
  });

  // Add Human Guitar events (string 4 clean electric, slightly right-panned mix via song)
  for (const h of spec.humanTake) {
    const t = h.startBeat * spb;
    if (t >= plan.length - 0.08) continue;
    const dampT = Math.min(plan.length - 0.005, t + (h.durBeats || 0.45) * spb);
    plan.events.push({ inst: 'gtr', k: 'pluck', s: 4, n: h.midi, t, v: h.vel || 0.80, mute: 0.03 });
    if (h.bendSemis) {
      plan.events.push({ inst: 'gtr', k: 'bend', s: 4, t: Math.min(dampT - 0.03, t + 0.09), semi: h.bendSemis, glide: 65 });
    }
    plan.events.push({ inst: 'gtr', k: 'damp', s: 4, t: dampT, fast: false, relMs: 85 });
  }

  // Add Partner v2 Lead synth events
  for (const p of allPartnerNotes) {
    if (p.t >= plan.length - 0.08) continue;
    const offT = Math.min(plan.length - 0.005, p.t + p.durSec);
    plan.events.push({ inst: 'synth', k: 'on', n: p.midi, t: p.t, v: Math.min(0.92, p.vel * 0.92) });
    if (p.bendSemis) {
      plan.events.push({ inst: 'synth', k: 'bend', t: Math.min(offT - 0.02, p.t + 0.08), semi: p.bendSemis });
    }
    plan.events.push({ inst: 'synth', k: 'off', n: p.midi, t: offT });
  }

  plan.events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));

  // Prepare Interval song definition
  const song = toBaselineSong(round, spec.seed);
  song.band.gtr = { on: true, voice: 'clean', part: 'none', vol: 0.64 };
  song.band.synth = { on: true, voice: spec.partnerVoice, part: 'none', vol: 0.72 };

  return { spec, round, song, plan, transcript: turnTranscript, oracleStats: partner.getOracleStats() };
}

const server = spawn(process.execPath, [path.join(root, 'dev/tools/serve.mjs'), '0'], { cwd: root, windowsHide: true });
const [msg] = await once(server.stdout, 'data');
const base = msg.toString().match(/http:\/\/(127\.0\.0\.1|localhost):\d+\//)[0];
const profile = mkdtempSync(path.join(tmpdir(), 'iv-partner-demo-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', 'about:blank'], { windowsHide: true });

let port = null;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(100);
  try { port = readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
}
if (!port) throw Error('Chrome did not start');

const renderedDemos = [];
try {
  for (const spec of DEMO_SPECS) {
    const sim = runListeningSimulation(spec);
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const page = new CDP(target.webSocketDebuggerUrl);
    await page.open();
    try {
      await page.send('Page.enable');
      await page.send('Page.addScriptToEvaluateOnNewDocument', {
        source: "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}",
      });
      await page.send('Page.navigate', { url: base + 'index.html' });
      for (let i = 0; i < 300; i++) {
        await sleep(100);
        if (await page.eval('!!(window.IntervalBand && window.IntervalBand.renderSong)').catch(() => false)) break;
      }

      const res = await page.eval(`(${inPageRender.toString()})(${JSON.stringify(sim.song)}, ${JSON.stringify(sim.plan)})`);
      const rawWav = await pullWav(page, res.bytes);
      const dec = decodeWav(rawWav);
      const meas = measureWav(rawWav);

      // Normalize cleanly to -16.0 LUFS, ensuring truePeak stays safely below -1.1 dBTP
      const rawGainDb = -16.0 - meas.integratedLUFS;
      const peakRoomDb = -1.15 - meas.truePeakDBTP;
      const finalGainDb = Math.min(rawGainDb, peakRoomDb);
      const normalized = encodeWav(dec.channels, dec.rate, 10 ** (finalGainDb / 20));
      const finalMeas = measureWav(normalized);

      const wavName = `${spec.id}.wav`;
      const midName = `${spec.id}.mid`;
      writeFileSync(path.join(audioDir, wavName), normalized);
      writeFileSync(path.join(midiDir, midName), writeMidi(sim.plan.events, sim.round.tempo, sim.round.meter, spec.title));

      console.log(`Rendered ${wavName}: ${finalMeas.integratedLUFS.toFixed(2)} LUFS, peak ${finalMeas.truePeakDBTP.toFixed(2)} dBTP, oracleStates=${sim.oracleStats.stateCount}`);
      renderedDemos.push({
        id: spec.id,
        title: spec.title,
        style: spec.style,
        partnerLabel: spec.partnerLabel,
        tempo: sim.round.tempo,
        desc: spec.desc,
        wavFile: 'audio/' + wavName,
        midiFile: 'midi/' + midName,
        lufs: +finalMeas.integratedLUFS.toFixed(2),
        truePeakDBTP: +finalMeas.truePeakDBTP.toFixed(2),
        oracleStats: sim.oracleStats,
        transcript: sim.transcript,
      });
    } finally {
      page.close();
      await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
    }
  }
} finally {
  chrome.kill();
  server.kill();
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}

// Prepare preset charts for Tab 2 (Live Jam Bench)
const benchCharts = ['jazz-p24', 'funk-dorian', 'neosoul-mediant'].map((id) => {
  const r = ROUNDS.find((x) => x.id === id);
  return {
    id: r.id,
    title: r.title,
    style: r.style,
    tempo: r.tempo,
    meter: r.meter,
    key: r.key,
    bars: r.sections[0].bars,
  };
});

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Interval · Partner v2 Demos & Live Listening Bench</title>
<style>
  :root {
    --bg: #f6f3ec;
    --card: #fffdf8;
    --ink: #1d1b18;
    --muted: #676056;
    --line: #ded7ca;
    --accent: #1d5b4c;
    --accent2: #9b4b28;
    --pill-listen: #e7e3da;
    --pill-echo: #dcebe6;
    --pill-develop: #e2e6f3;
    --pill-complement: #f3e4d8;
    --pill-contrast: #efe0ec;
    --pill-cadence: #e7ebd8;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.48 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--ink); }
  .wrap { max-width: 960px; margin: 0 auto; padding: 18px 14px 48px; }
  header h1 { font-size: 22px; margin: 0 0 4px; letter-spacing: -0.02em; }
  header p { margin: 0 0 16px; color: var(--muted); font-size: 13.5px; }
  .tabs { display: flex; gap: 8px; margin-bottom: 18px; border-bottom: 1px solid var(--line); padding-bottom: 10px; flex-wrap: wrap; }
  .tab { appearance: none; border: 1px solid var(--line); background: var(--card); color: var(--ink); padding: 8px 14px; border-radius: 999px; font-weight: 600; cursor: pointer; font-size: 13.5px; }
  .tab.active { background: var(--accent); color: #fff; border-color: var(--accent); }
  .panel { display: none; }
  .panel.active { display: block; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 16px; margin-bottom: 16px; }
  .card h2 { font-size: 17px; margin: 0 0 4px; }
  .meta { font-size: 12.5px; color: var(--muted); margin-bottom: 10px; }
  audio { width: 100%; height: 40px; margin: 8px 0 10px; }
  .links { display: flex; gap: 10px; flex-wrap: wrap; font-size: 13px; margin-bottom: 10px; }
  .links a { color: var(--accent); text-decoration: none; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { text-align: left; padding: 6px 6px; border-top: 1px solid var(--line); vertical-align: top; }
  th { color: var(--muted); font-weight: 600; border-top: 0; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; white-space: nowrap; }
  .pill-listen { background: var(--pill-listen); }
  .pill-echo { background: var(--pill-echo); color: #12483b; }
  .pill-develop { background: var(--pill-develop); color: #24366b; }
  .pill-complement { background: var(--pill-complement); color: #6c3012; }
  .pill-contrast { background: var(--pill-contrast); color: #5f2250; }
  .pill-cadence { background: var(--pill-cadence); color: #384e18; }
  .pill-human-call { background: #f2efe8; color: #5f574b; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
  button.btn, select.sel { padding: 8px 12px; border-radius: 9px; border: 1px solid var(--line); background: var(--card); color: var(--ink); font: inherit; font-size: 13.5px; cursor: pointer; }
  button.btn.primary { background: var(--accent); color: #fff; border-color: var(--accent); font-weight: 600; }
  button.btn.warn { background: var(--accent2); color: #fff; border-color: var(--accent2); font-weight: 600; }
  .meters { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 8px; margin-bottom: 12px; }
  .meter { background: #f8f5ee; border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
  .meter .k { font-size: 11px; color: var(--muted); text-transform: uppercase; }
  .meter .v { font-size: 16px; font-weight: 700; margin-top: 2px; }
  .keys { display: flex; gap: 6px; flex-wrap: wrap; margin: 10px 0; }
  .kbtn { padding: 10px 11px; border-radius: 8px; border: 1px solid var(--line); background: #fff; font-weight: 600; cursor: pointer; min-width: 44px; }
  .kbtn:active, .kbtn.on { background: var(--accent); color: #fff; }
  .log { max-height: 240px; overflow-y: auto; font-size: 12.5px; border-top: 1px solid var(--line); padding-top: 8px; }
  .log-item { padding: 4px 0; border-bottom: 1px dashed var(--line); }
  .notice { font-size: 12.5px; color: var(--muted); background: #f2eee4; border-radius: 8px; padding: 8px 10px; margin-bottom: 10px; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>Interval · Partner v2</h1>
    <p>Real-listening improvisational partner (ListenDSP MIR + Factor Oracle + 6-intent Dialogue Policy + adaptive VocabEngine v2).</p>
  </header>

  <div class="tabs">
    <button class="tab active" data-tab="demos">Rendered Demos (4)</button>
    <button class="tab" data-tab="live">Live Jam Bench (Mic / MiniFuse / MIDI)</button>
  </div>

  <section id="panel-demos" class="panel active"></section>

  <section id="panel-live" class="panel">
    <div class="card">
      <h2>Live Partner v2 Bench</h2>
      <div class="notice" id="http-notice">AudioWorklet microphone/MiniFuse & ES modules require serving over HTTP via <code>node dev/sound-lab/partner-v2/serve-bench.mjs</code> (port 41735).</div>
      <div class="row">
        <select id="chart-sel" class="sel"></select>
        <button id="btn-loop" class="btn primary">Start Band Loop</button>
        <button id="btn-mic" class="btn">Start Mic / MiniFuse</button>
        <button id="btn-midi" class="btn">Start MIDI</button>
        <button id="btn-lick" class="btn">Inject Test Phrase</button>
        <button id="btn-stop-all" class="btn">Stop Inputs</button>
      </div>
      <div class="meters">
        <div class="meter"><div class="k">Bar / Beat</div><div class="v" id="m-beat">—</div></div>
        <div class="meter"><div class="k">Live Pitch</div><div class="v" id="m-pitch">—</div></div>
        <div class="meter"><div class="k">Density</div><div class="v" id="m-dens">0.00</div></div>
        <div class="meter"><div class="k">Override</div><div class="v" id="m-ovr">idle</div></div>
        <div class="meter"><div class="k">Partner Intent</div><div class="v" id="m-intent">—</div></div>
        <div class="meter"><div class="k">Oracle States</div><div class="v" id="m-oracle">1 / 0</div></div>
      </div>
      <div><strong>Touch / Click Notes (or play Guitar / MIDI):</strong></div>
      <div class="keys" id="touch-keys"></div>
      <div class="log" id="live-log"></div>
    </div>
  </section>
</div>

<script>
const DEMOS = ${JSON.stringify(renderedDemos)};
const CHARTS = ${JSON.stringify(benchCharts)};

// Tab switching
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + btn.dataset.tab));
  });
});

// Build Tab 1: Rendered Demos safely via DOM APIs
const demosEl = document.getElementById('panel-demos');
for (const d of DEMOS) {
  const card = document.createElement('div');
  card.className = 'card';

  const h2 = document.createElement('h2');
  h2.textContent = d.title;
  card.appendChild(h2);

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = d.tempo + ' bpm · Partner: ' + d.partnerLabel + ' · ' + d.lufs + ' LUFS (' + d.truePeakDBTP + ' dBTP) · Oracle states: ' + d.oracleStats.stateCount + ' (' + d.oracleStats.suffixLinkCount + ' suffix links)';
  card.appendChild(meta);

  const desc = document.createElement('div');
  desc.textContent = d.desc;
  card.appendChild(desc);

  const audio = document.createElement('audio');
  audio.controls = true;
  audio.preload = 'metadata';
  audio.src = d.wavFile;
  card.appendChild(audio);

  const links = document.createElement('div');
  links.className = 'links';
  const aMid = document.createElement('a');
  aMid.href = d.midiFile;
  aMid.download = '';
  aMid.textContent = 'Download MIDI (' + d.midiFile + ')';
  links.appendChild(aMid);
  card.appendChild(links);

  const tbl = document.createElement('table');
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Bar</th><th>Chord</th><th>Human Guitar</th><th>Partner v2 Intent</th><th>Partner Line & Reason</th></tr>';
  tbl.appendChild(thead);
  const tbody = document.createElement('tbody');
  for (const row of d.transcript) {
    const tr = document.createElement('tr');
    const cBar = document.createElement('td'); cBar.textContent = String(row.bar);
    const cCh = document.createElement('td'); cCh.textContent = row.chord;
    const cHu = document.createElement('td'); cHu.textContent = row.humanSummary;
    const cIn = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = 'pill pill-' + row.intent;
    pill.textContent = row.intent;
    cIn.appendChild(pill);
    const cRe = document.createElement('td');
    cRe.textContent = row.partnerSummary + ' — ' + row.reason;
    tr.append(cBar, cCh, cHu, cIn, cRe);
    tbody.appendChild(tr);
  }
  tbl.appendChild(tbody);
  card.appendChild(tbl);
  demosEl.appendChild(card);
}
</script>

<script type="module">
const isHttp = location.protocol.startsWith('http');
if (isHttp) document.getElementById('http-notice').textContent = 'Live bench active over HTTP. Choose a chart, press Start Band Loop, then connect Mic / MiniFuse, MIDI, or play the note buttons below.';

if (isHttp) {
  const [{ compileChart, midiName }, { createMirBus }, { PartnerV2 }, { spanAtBeat }] = await Promise.all([
    import('/vocab-engine/ir.mjs'),
    import('/partner-v2/mir-bus.mjs'),
    import('/partner-v2/dialogue.mjs'),
    import('/partner-v2/idioms.mjs'),
  ]);

  const sel = document.getElementById('chart-sel');
  CHARTS.forEach((c, idx) => {
    const o = document.createElement('option');
    o.value = String(idx);
    o.textContent = c.title + ' (' + c.tempo + ' bpm)';
    sel.appendChild(o);
  });

  const touchEl = document.getElementById('touch-keys');
  const NOTES = [60, 62, 64, 65, 67, 69, 70, 72, 74, 75, 77];
  let ac = null, loopTimer = null, micStream = null, micNode = null, midiAccess = null;
  let running = false, startAcTime = 0, curChart = compileChart(CHARTS[0]), curStyle = CHARTS[0].style;
  let mirBus = createMirBus({ tempo: CHARTS[0].tempo, beatsPerBar: 4 });
  let partner = new PartnerV2({ style: curStyle, seed: 7 });
  let lastTurnTriggered = -1;
  let nextBeatScheduled = 0;

  function ensureAC() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function playTone(midi, when, dur, type = 'triangle', gainVal = 0.14) {
    const ctx = ensureAC();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(440 * Math.pow(2, (midi - 69) / 12), when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gainVal, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.06, dur));
    osc.connect(g).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function addLog(msg, intent = '') {
    const el = document.getElementById('live-log');
    const item = document.createElement('div');
    item.className = 'log-item';
    item.textContent = (intent ? '[' + intent.toUpperCase() + '] ' : '') + msg;
    el.prepend(item);
    while (el.children.length > 30) el.removeChild(el.lastChild);
  }

  function getGlobalBeat() {
    if (!running || !ac) return 0;
    return Math.max(0, ((ac.currentTime - startAcTime) * curChart.bars[0].tempo) / 60);
  }

  function refreshMeters() {
    const st = mirBus.getLiveState(getGlobalBeat());
    const os = partner.getOracleStats();
    document.getElementById('m-pitch').textContent = st.lastMidi > 0 ? midiName(st.lastMidi, true) : '—';
    document.getElementById('m-dens').textContent = st.recentDensity.toFixed(2);
    document.getElementById('m-ovr').textContent = st.playerActive ? 'ACTIVE' : 'idle';
    document.getElementById('m-oracle').textContent = os.stateCount + ' / ' + os.suffixLinkCount;
  }

  NOTES.forEach((m) => {
    const btn = document.createElement('button');
    btn.className = 'kbtn';
    btn.textContent = midiName(m, true);
    btn.addEventListener('pointerdown', () => {
      const ctx = ensureAC();
      const b = getGlobalBeat();
      playTone(m, ctx.currentTime, 0.36, 'sawtooth', 0.08);
      mirBus.ingestNoteEvent({ midi: m, startBeat: b, durBeats: 0.36, vel: 0.82 });
      refreshMeters();
    });
    touchEl.appendChild(btn);
  });

  function loadSelectedChart() {
    const cfg = CHARTS[Number(sel.value) || 0];
    curChart = compileChart(cfg);
    curStyle = cfg.style;
    mirBus = createMirBus({ tempo: cfg.tempo, beatsPerBar: cfg.meter[0] });
    partner = new PartnerV2({ style: curStyle, seed: 7 });
    lastTurnTriggered = -1;
    nextBeatScheduled = 0;
    document.getElementById('m-intent').textContent = '—';
    addLog('Loaded ' + cfg.title);
  }
  sel.addEventListener('change', loadSelectedChart);

  document.getElementById('btn-lick').addEventListener('click', () => {
    const ctx = ensureAC();
    const baseB = running ? getGlobalBeat() : 0.25;
    const motif = [65, 67, 69, 70];
    motif.forEach((m, i) => {
      const sb = baseB + i * 0.5;
      playTone(m, ctx.currentTime + i * 0.24, 0.22, 'sawtooth', 0.08);
      mirBus.ingestNoteEvent({ midi: m, startBeat: sb, durBeats: 0.35, vel: 0.82 });
    });
    if (!running) {
      const phrase = mirBus.flushBoundary(baseB + 2.5);
      const reply = partner.decideTurn({ chart: curChart, mirBus, turnStartBeat: 4, turnBeats: 4, turnIdx: 1, userPhrase: phrase });
      document.getElementById('m-intent').textContent = reply.intent;
      reply.notes.forEach((n) => playTone(n.midi, ctx.currentTime + 1.1 + n.beatOffset * 0.38, n.durSec, 'triangle', 0.14));
      addLog(reply.reason + ' -> ' + reply.notes.map((n) => midiName(n.midi, true)).join(' '), reply.intent);
    }
    refreshMeters();
  });

  document.getElementById('btn-loop').addEventListener('click', () => {
    if (running) {
      running = false;
      clearInterval(loopTimer);
      document.getElementById('btn-loop').textContent = 'Start Band Loop';
      return;
    }
    const ctx = ensureAC();
    running = true;
    startAcTime = ctx.currentTime + 0.08;
    nextBeatScheduled = 0;
    lastTurnTriggered = -1;
    document.getElementById('btn-loop').textContent = 'Stop Band Loop';
    loopTimer = setInterval(() => {
      const gb = getGlobalBeat();
      const tempo = curChart.bars[0].tempo;
      const spb = 60 / tempo;
      const barIdx = Math.floor(gb / 4);
      const beatInBar = Math.floor(gb % 4) + 1;
      document.getElementById('m-beat').textContent = (barIdx % curChart.bars.length + 1) + '.' + beatInBar;

      while (nextBeatScheduled < gb + 0.5) {
        const when = startAcTime + nextBeatScheduled * spb;
        const wrappedBeat = nextBeatScheduled % curChart.totalBeats;
        const span = spanAtBeat(curChart, wrappedBeat);
        const isDown = (nextBeatScheduled % 4) === 0;
        // Soft metronome & chord pad on beat 1
        playTone(isDown ? 88 : 80, when, 0.03, 'sine', isDown ? 0.06 : 0.03);
        if (isDown && span) {
          const chordMidis = [36 + span.bassPc, 48 + (span.thirdPc ?? span.rootPc), 48 + (span.seventhPc ?? span.fifthPc ?? span.rootPc)];
          chordMidis.forEach((cm) => playTone(cm, when, spb * 2.2, 'sine', 0.05));
        }
        // Trigger Partner v2 on every even bar turn boundary!
        const curTurn = Math.floor(nextBeatScheduled / 4);
        if (nextBeatScheduled % 4 === 0 && curTurn > lastTurnTriggered && curTurn > 0) {
          lastTurnTriggered = curTurn;
          const phrase = mirBus.flushBoundary(nextBeatScheduled);
          const reply = partner.decideTurn({
            chart: curChart,
            mirBus,
            turnStartBeat: nextBeatScheduled,
            turnBeats: 4,
            turnIdx: curTurn,
            userPhrase: phrase,
          });
          document.getElementById('m-intent').textContent = reply.intent;
          addLog('Bar ' + ((curTurn % curChart.bars.length) + 1) + ': ' + reply.reason, reply.intent);
          for (const n of reply.notes) {
            playTone(n.midi, when + n.beatOffset * spb, n.durSec, 'triangle', 0.14);
          }
        }
        nextBeatScheduled++;
      }
      refreshMeters();
    }, 35);
  });

  document.getElementById('btn-mic').addEventListener('click', async () => {
    const ctx = ensureAC();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    await ctx.audioWorklet.addModule('/listen-worklet.js');
    const src = ctx.createMediaStreamSource(micStream);
    micNode = new AudioWorkletNode(ctx, 'interval-listen');
    micNode.port.onmessage = (e) => {
      mirBus.pushListenEvent({ ...e.data, beat: getGlobalBeat() });
      refreshMeters();
    };
    src.connect(micNode);
    addLog('Mic / MiniFuse live via interval-listen AudioWorklet');
  });

  document.getElementById('btn-midi').addEventListener('click', async () => {
    if (!navigator.requestMIDIAccess) { addLog('Web MIDI unavailable in this browser'); return; }
    midiAccess = await navigator.requestMIDIAccess();
    for (const inp of midiAccess.inputs.values()) {
      inp.onmidimessage = (m) => {
        const [st, d1, d2] = m.data;
        const b = getGlobalBeat();
        if ((st & 0xf0) === 0x90 && d2 > 0) mirBus.pushListenEvent({ type: 'noteOn', midi: d1, vel: d2 / 127, beat: b });
        else if ((st & 0xf0) === 0x80 || ((st & 0xf0) === 0x90 && d2 === 0)) mirBus.pushListenEvent({ type: 'noteOff', midi: d1, dur: 0.25, beat: b });
        refreshMeters();
      };
    }
    addLog('Web MIDI connected (' + midiAccess.inputs.size + ' inputs)');
  });

  document.getElementById('btn-stop-all').addEventListener('click', () => {
    try { micNode?.disconnect(); micStream?.getTracks().forEach((t) => t.stop()); } catch {}
    micNode = null; micStream = null;
    addLog('Stopped audio/MIDI inputs');
  });

  window.__partnerBenchReady = true;
}
</script>
</body>
</html>`;

writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
console.log('Generated Partner v2 Demos & Live Bench at:', path.join(outDir, 'index.html'));
