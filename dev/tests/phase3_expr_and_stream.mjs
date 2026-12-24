import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { arrangeMetal } from '../src/band/v2/metal.mjs';
import { compileChart } from '../src/band/v2/ir.mjs';
import { auditGuitarPart } from '../src/band/v2/guitar-hand.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ENGINE_SRC = fs.readFileSync(path.join(ROOT, 'dev/src/page/blocks/08-iv-band-engine.js'), 'utf8');
const COCOMP_SRC = fs.readFileSync(path.join(ROOT, 'dev/src/band/co-composer.js'), 'utf8');

function createEngine(sr = 48000, voices = { gtr: 'clean' }) {
  const env = { window: {}, Int16Array, Float32Array, Float64Array, Map, Set, Math };
  vm.runInNewContext(ENGINE_SRC, env);
  const engine = new (env.window.__makeBandProcessor(sr))();
  const send = (data) => engine.port.onmessage({ data });
  send({ type: 'config', voices, mix: { gtr: { vol: 1, pan: 0, rev: 0 }, gtr2: { vol: 1, pan: 0, rev: 0 } } });
  return { engine, send, sr };
}

function renderEvents(events, { sr = 48000, durSec = 0.45, voices = { gtr: 'clean' }, inst = null } = {}) {
  const { engine, send } = createEngine(sr, voices);
  if (inst) send({ type: 'inst', ...inst });
  const mapped = events.map((e) => ({ ...e, f: Math.round((e.t || 0) * sr) }));
  send({ type: 'events', gen: 0, list: mapped });
  const nBlocks = Math.ceil((durSec * sr) / 128);
  const outL = new Float32Array(nBlocks * 128);
  const outR = new Float32Array(nBlocks * 128);
  for (let b = 0; b < nBlocks; b++) {
    const L = new Float32Array(128);
    const R = new Float32Array(128);
    engine.process([], [[L, R]]);
    outL.set(L, b * 128);
    outR.set(R, b * 128);
  }
  const mono = new Float32Array(outL.length);
  for (let i = 0; i < mono.length; i++) mono[i] = 0.5 * (outL[i] + outR[i]);
  return { outL, outR, mono, sr };
}

function rmsWindow(buf, sr, t0, t1) {
  const a = Math.max(0, Math.floor(t0 * sr));
  const b = Math.min(buf.length, Math.floor(t1 * sr));
  let s = 0;
  for (let i = a; i < b; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / Math.max(1, b - a));
}

function estFreqZcr(buf, sr, t0, t1) {
  const a = Math.max(0, Math.floor(t0 * sr));
  const b = Math.min(buf.length, Math.floor(t1 * sr));
  let zc = 0;
  for (let i = a + 1; i < b; i++) {
    if ((buf[i - 1] <= 0 && buf[i] > 0) || (buf[i - 1] >= 0 && buf[i] < 0)) zc++;
  }
  const dur = Math.max(1e-6, (b - a) / sr);
  return zc / (2 * dur);
}

function bandEnergyGoertzel(buf, sr, t0, t1, freqs) {
  const a = Math.max(0, Math.floor(t0 * sr));
  const b = Math.min(buf.length, Math.floor(t1 * sr));
  const N = Math.max(1, b - a);
  let total = 0;
  for (const f of freqs) {
    const w = (2 * Math.PI * f) / sr;
    const coeff = 2 * Math.cos(w);
    let s1 = 0;
    let s2 = 0;
    for (let i = a; i < b; i++) {
      const s0 = buf[i] + coeff * s1 - s2;
      s2 = s1;
      s1 = s0;
    }
    const p = s1 * s1 + s2 * s2 - coeff * s1 * s2;
    total += Math.max(0, p) / (N * N);
  }
  return total;
}

function makeSineInst(id = 'electric', sr = 48000, hz = 220, durSec = 0.6) {
  const len = Math.floor(sr * durSec);
  const pcm = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    pcm[i] = Math.round(Math.sin((2 * Math.PI * hz * i) / sr) * 18000);
  }
  return {
    id,
    sr,
    ch: 1,
    layers: 1,
    gain: 1,
    rel: [0.2, 0.3],
    zones: [{ root: 57, v: 0.8, start: 0, len, ls: 4800, le: len - 240, lo: 36, hi: 88, s: 2 }],
    pcm,
  };
}

test('band-engine: bend accepts both semi and semitones on StringVoice and InstVoice (44.1 & 48 kHz)', () => {
  for (const sr of [44100, 48000]) {
    const base = renderEvents(
      [{ inst: 'gtr', k: 'pluck', s: 3, n: 64, t: 0, v: 0.85, mute: 0 }],
      { sr, durSec: 0.45 },
    );
    const withSemi = renderEvents(
      [
        { inst: 'gtr', k: 'pluck', s: 3, n: 64, t: 0, v: 0.85, mute: 0 },
        { inst: 'gtr', k: 'bend', s: 3, semi: 2, glide: 50, t: 0.03 },
      ],
      { sr, durSec: 0.45 },
    );
    const withSemitones = renderEvents(
      [
        { inst: 'gtr', k: 'pluck', s: 3, n: 64, t: 0, v: 0.85, mute: 0 },
        { inst: 'gtr', k: 'bend', s: 3, semitones: 2, glide: 50, t: 0.03 },
      ],
      { sr, durSec: 0.45 },
    );
    // Exact parity between `semi` and `semitones`
    let maxDiff = 0;
    for (let i = 0; i < withSemi.mono.length; i++) {
      assert.ok(Number.isFinite(withSemi.mono[i]));
      const d = Math.abs(withSemi.mono[i] - withSemitones.mono[i]);
      if (d > maxDiff) maxDiff = d;
    }
    assert.ok(maxDiff < 1e-6, `semi and semitones should match identically at ${sr} Hz (diff=${maxDiff})`);
    const fBase = estFreqZcr(base.mono, sr, 0.2, 0.4);
    const fBent = estFreqZcr(withSemi.mono, sr, 0.2, 0.4);
    assert.ok(fBent > fBase * 1.07, `StringVoice bend should lift pitch at ${sr} Hz: base=${fBase.toFixed(1)} bent=${fBent.toFixed(1)}`);

    // InstVoice check
    const inst = makeSineInst('electric', sr, 220, 0.7);
    const instBase = renderEvents(
      [{ inst: 'gtr', k: 'pluck', s: 2, n: 57, t: 0, v: 0.85 }],
      { sr, durSec: 0.4, voices: { gtr: 'clean' }, inst },
    );
    const instBent = renderEvents(
      [
        { inst: 'gtr', k: 'pluck', s: 2, n: 57, t: 0, v: 0.85 },
        { inst: 'gtr', k: 'bend', s: 2, semitones: 2, glide: 40, t: 0.02 },
      ],
      { sr, durSec: 0.4, voices: { gtr: 'clean' }, inst },
    );
    const ifBase = estFreqZcr(instBase.mono, sr, 0.18, 0.36);
    const ifBent = estFreqZcr(instBent.mono, sr, 0.18, 0.36);
    assert.ok(ifBent > ifBase * 1.09, `InstVoice bend should lift pitch at ${sr} Hz: base=${ifBase.toFixed(1)} bent=${ifBent.toFixed(1)}`);
  }
});

test('band-engine: swellMs, preBendSemi, deadStrum, and pickupRes behave cleanly', () => {
  const sr = 48000;
  // Swell softens early onset relative to steady-state
  const crisp = renderEvents([{ inst: 'gtr', k: 'pluck', s: 2, n: 57, t: 0, v: 0.85 }], { sr, durSec: 0.32 });
  const swell = renderEvents([{ inst: 'gtr', k: 'pluck', s: 2, n: 57, t: 0, v: 0.85, swellMs: 120 }], { sr, durSec: 0.32 });
  const crispRatio = rmsWindow(crisp.mono, sr, 0.0, 0.02) / Math.max(1e-6, rmsWindow(crisp.mono, sr, 0.1, 0.2));
  const swellRatio = rmsWindow(swell.mono, sr, 0.0, 0.02) / Math.max(1e-6, rmsWindow(swell.mono, sr, 0.1, 0.2));
  assert.ok(swellRatio < crispRatio * 0.35, `swellMs should soften onset: swell=${swellRatio.toFixed(3)} crisp=${crispRatio.toFixed(3)}`);

  // Pre-bend release starts sharp and settles downward toward target pitch
  const inst = makeSineInst('electric', sr, 220, 0.7);
  const preInst = renderEvents(
    [{ inst: 'gtr', k: 'pluck', s: 2, n: 57, t: 0, v: 0.85, preBendSemi: 2, bendMs: 120 }],
    { sr, durSec: 0.4, inst },
  );
  const fEarly = estFreqZcr(preInst.mono, sr, 0.005, 0.045);
  const fLate = estFreqZcr(preInst.mono, sr, 0.24, 0.36);
  assert.ok(fEarly > fLate * 1.06, `InstVoice preBend should release downward: early=${fEarly.toFixed(1)} late=${fLate.toFixed(1)}`);

  const preStr = renderEvents(
    [{ inst: 'gtr', k: 'pluck', s: 2, n: 57, t: 0, v: 0.85, preBendSemi: 2, bendMs: 120 }],
    { sr, durSec: 0.4 },
  );
  const sEarly = estFreqZcr(preStr.mono, sr, 0.005, 0.045);
  const sLate = estFreqZcr(preStr.mono, sr, 0.24, 0.36);
  assert.ok(sEarly > sLate * 1.06, `StringVoice preBend should release downward: early=${sEarly.toFixed(1)} late=${sLate.toFixed(1)}`);

  // Dead strum decays much faster than open pluck
  const open = renderEvents([{ inst: 'gtr', k: 'pluck', s: 0, n: 40, t: 0, v: 0.85 }], { sr, durSec: 0.35 });
  const dead = renderEvents([{ inst: 'gtr', k: 'pluck', s: 0, n: 40, t: 0, v: 0.85, deadStrum: true }], { sr, durSec: 0.35 });
  const openTail = rmsWindow(open.mono, sr, 0.14, 0.3);
  const deadTail = rmsWindow(dead.mono, sr, 0.14, 0.3);
  assert.ok(deadTail < openTail * 0.2, `deadStrum should damp fast: deadTail=${deadTail.toFixed(5)} openTail=${openTail.toFixed(5)}`);

  // Pickup RLC resonance lifts presence band (2.2-3.6 kHz)
  const dry = renderEvents([{ inst: 'gtr', k: 'pluck', s: 3, n: 55, t: 0, v: 0.88 }], { sr, durSec: 0.25 });
  const res = renderEvents([{ inst: 'gtr', k: 'pluck', s: 3, n: 55, t: 0, v: 0.88, pickupRes: true }], { sr, durSec: 0.25 });
  const freqs = [2400, 2850, 3200];
  const eDry = bandEnergyGoertzel(dry.mono, sr, 0.01, 0.12, freqs);
  const eRes = bandEnergyGoertzel(res.mono, sr, 0.01, 0.12, freqs);
  assert.ok(eRes > eDry * 1.25, `pickupRes should lift 2.4-3.2 kHz presence: dry=${eDry.toExponential(2)} res=${eRes.toExponential(2)}`);
});

test('metal.mjs & band-v2-entry.js emit valid Phase 3 expressive hooks and bend compatibility', () => {
  const progChart = compileChart({ tempo: 112, meter: [7, 8], key: { tonic: 'E', mode: 'minor' }, style: 'prog70s', bars: [{ chords: ['Em9'] }, { chords: ['Cmaj7'] }, { chords: ['Am9'] }, { chords: ['B7'] }] });
  const progArr = arrangeMetal(progChart, { substyle: 'prog70s', seed: 11 });
  const swells = progArr.events.filter((e) => e.inst === 'gtr' && e.swellMs > 0);
  assert.ok(swells.length > 0, 'prog70s should emit swellMs on bar-start chord bloom');
  assert.equal(auditGuitarPart(progArr.events).unsettledBends, 0);

  const djentChart = compileChart({ tempo: 128, meter: [4, 4], key: { tonic: 'B', mode: 'minor' }, style: 'djent', bars: [{ chords: ['Bm'] }, { chords: ['Bm'] }, { chords: ['Cmaj7'] }, { chords: ['F#7'] }] });
  const djentArr = arrangeMetal(djentChart, { substyle: 'djent', seed: 7 });
  const deads = djentArr.events.filter((e) => (e.inst === 'gtr' || e.inst === 'gtr2') && e.deadStrum);
  assert.ok(deads.length > 0, 'djent should emit deadStrum on crisp stop rake');

  const entrySrc = fs.readFileSync(path.join(ROOT, 'dev/src/band/band-v2-entry.js'), 'utf8');
  assert.match(entrySrc, /k:\s*'bend'[^}]*semi:\s*placed\.bendSemis[^}]*glide:\s*95/, 'Partner v2 bend must emit semi + glide');
});

test('IVCoComposer: streamTurn, mergeTurnNotes, offline error handling, and Turn mode', async () => {
  const calls = [];
  let nextResp = null;
  let shouldThrow = null;
  const mockFetch = async (url, init) => {
    calls.push({ url, init });
    if (shouldThrow) throw shouldThrow;
    return nextResp;
  };
  const ctx = {
    window: {},
    globalThis: {},
    fetch: mockFetch,
    AbortController,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(COCOMP_SRC, ctx);
  const CC = ctx.window.IVCoComposer;
  assert.ok(CC, 'IVCoComposer exported');
  assert.ok(CC.MODES.some((m) => m.id === 'stream' && m.label === 'Turn'), 'MODES includes Turn');

  // mergeTurnNotes strictly replaces [turnStartBeat, turnEndBeat)
  const existing = [
    { track: 'keys', midi: 60, start_beat: 0, dur_beats: 1 },
    { track: 'keys', midi: 64, start_beat: 4, dur_beats: 1 },
    { track: 'keys', midi: 67, start_beat: 8, dur_beats: 1 },
    { track: 'keys', midi: 72, start_beat: 12, dur_beats: 1 },
  ];
  const turn = [
    { track: 'keys', midi: 62, start_beat: 4, dur_beats: 1 },
    { track: 'keys', midi: 69, start_beat: 7.5, dur_beats: 0.5 },
    { track: 'keys', midi: 50, start_beat: 2.0, dur_beats: 1 }, // outside window -> ignored
    { track: 'keys', midi: 79, start_beat: 12.5, dur_beats: 1 }, // outside window -> ignored
  ];
  const merged = CC.mergeTurnNotes(existing, turn, 4, 12);
  assert.deepEqual(
    JSON.parse(JSON.stringify(merged.map((n) => [n.start_beat, n.midi]))),
    [[0, 60], [4, 62], [7.5, 69], [12, 72]],
  );

  // streamTurn POSTs to /stream-turn with expected payload
  nextResp = {
    ok: true,
    status: 200,
    json: async () => ({
      mode: 'stream-turn',
      turnStartBeat: 8,
      turnEndBeat: 16,
      genSec: 0.42,
      recoveryApplied: true,
      guidedNotes: [{ track: 'keys', midi: 65, start_beat: 8, dur_beats: 1 }],
      guidedMetrics: { totalNotes: 1, tracks: { keys: 1 } },
    }),
  };
  const payload = { chart: { bars: [['C'], ['F'], ['G'], ['C']] }, playerNotes: [{ midi: 60, start_beat: 2 }], turnStartBeat: 8, turnBars: 2 };
  const res = await CC.streamTurn('http://127.0.0.1:41737/', payload);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://127.0.0.1:41737/stream-turn');
  assert.equal(calls[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].init.body), payload);
  assert.equal(res.recoveryApplied, true);
  assert.equal(res.guidedNotes.length, 1);

  // Offline error handling returns clean message
  shouldThrow = new Error('ECONNREFUSED');
  await assert.rejects(
    () => CC.streamTurn('http://127.0.0.1:41737', payload),
    /GPU server offline at http:\/\/127\.0\.0\.1:41737/,
  );
});
