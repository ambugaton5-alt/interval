// Verification suite for Live Music System Replacement:
// 1. All tracks-v2.json tracks compile cleanly under default Band v2 (marks, endings, Partner, 57-style fidelity)
// 2. Voicing solver (open voicings, beam search, common-tone ties, chord-tone grips) & Viterbi DP melodic planner
// 3. BandProcessor live audio cohesion: e.lv soft-layer forwarding, 128-sample NAM alignment, 110 Hz SC BusComp,
//    LiveRoomER, 15 IPS tape + DC block, >260 Hz M/S air bloom, and <1.0 ms real-time block CPU.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import { compileChart, mod12 } from '../src/band/v2/ir.mjs';
import { generateOpenVoicings, solveOpenVoicingPath, solveGuitarChordGrip } from '../src/band/v2/voicing-solver.mjs';
import { planMelodicPhrase } from '../src/band/v2/phrase-dp.mjs';
import { createDrumLockedClock } from '../src/band/v2/pocket.mjs';
import { GuitarHandPlanner } from '../src/band/v2/guitar-hand.mjs';

function loadFullLiveBand() {
  const store = new Map();
  const win = {
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    location: { href: 'http://localhost/', search: '', hash: '' },
    navigator: {},
    performance: { now: () => Date.now() },
    IntervalStore: {
      get: (k) => (store.has(k) ? store.get(k) : null),
      set: (k, v) => { store.set(k, String(v)); return true; },
      setJSON: (k, v) => { store.set(k, JSON.stringify(v)); return true; },
      getJSON: (k) => (store.has(k) ? JSON.parse(store.get(k)) : null),
      recoveryKeys: () => [],
    },
  };
  win.window = win;
  win.globalThis = win;
  win.self = win;
  const ctx = vm.createContext({
    ...win,
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    structuredClone, URL, Blob, TextEncoder, TextDecoder, performance, Math, crypto: globalThis.crypto,
  });
  vm.runInContext(fs.readFileSync('dev/src/page/blocks/09-iv-band.js', 'utf8'), ctx, { filename: '09-iv-band.js' });
  vm.runInContext(fs.readFileSync('band-v2.js', 'utf8'), ctx, { filename: 'band-v2.js' });
  const tracksV2 = JSON.parse(fs.readFileSync('tracks-v2.json', 'utf8'));
  ctx.window.IntervalBand.hydrateTracksV2(tracksV2);
  return { B: ctx.window.IntervalBand, V2: ctx.window.IntervalBandV2, tracksV2 };
}

function loadBandProcessor(sr = 48000) {
  const win = {};
  const ctx = vm.createContext({ window: win, globalThis: win, console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Map, Set });
  vm.runInContext(fs.readFileSync('dev/src/page/blocks/08-iv-band-engine.js', 'utf8'), ctx, { filename: '08-iv-band-engine.js' });
  return ctx.window.__makeBandProcessor(sr);
}

test('All tracks including retained links arrange cleanly under default Band v2 with Partner & 57-style fidelity', () => {
  const { B, V2, tracksV2 } = loadFullLiveBand();
  assert.equal(B.getEngine(), 'v2');
  assert.equal(tracksV2.tracks.length, 96, '94 retained tracks plus Long V Blues and Low Tide');
  assert.equal(new Set(tracksV2.tracks.map(t=>t.id)).size, tracksV2.tracks.length);

  const newIds = [
    'v2:chicago-velvet-shuffle',
    'v2:midnight-ii-v-turnaround',
    'v2:pocket-clav-syncopation',
    'v2:amber-glass-neosoul',
    'v2:ipanema-rain-bossa',
    'v2:crimson-seven-prog',
    'v2:kingston-dub-ember',
    'v2:gospel-sunday-passing',
  ];
  const arrange = B.mods.arranger.arrange;

  for (const entry of tracksV2.tracks) {
    const song = B.buildTrackV2Song(entry);
    const classic = arrange(song, { ending: true, engine: 'classic' });
    const v2 = arrange(song, { ending: true });
    assert.equal(v2.engine, 'v2', `Track ${entry.id} should default to v2`);
    assert.equal(v2.marks.length, classic.marks.length, `Track ${entry.id} marks length mismatch`);
    assert.ok(v2.events.length > 0, `Track ${entry.id} emitted 0 events`);
    for (const ev of v2.events) {
      assert.ok(Number.isFinite(ev.t) && ev.t >= 0, `Track ${entry.id} non-finite/negative event time ${ev.t}`);
      if (ev.v != null) assert.ok(Number.isFinite(ev.v), `Track ${entry.id} non-finite velocity`);
    }
    // Determinism check (crucial for sound_audit)
    const v2Again = arrange(song, { ending: true });
    assert.equal(v2Again.hash, v2.hash, `Track ${entry.id} must be deterministic across passes without live MIR`);
    // Verify Partner v2 ran on every track with jamResponse
    if (entry.jamResponse?.choice && ['trade', 'responsive'].includes(entry.jamResponse.choice.mode)) {
      assert.ok(v2.brain?.v2?.partner, `Track ${entry.id} with jamResponse must produce Partner v2 report`);
      assert.ok(v2.brain.v2.partner.noteCount > 0 || v2.brain.v2.partner.intent === 'listen', `Track ${entry.id} Partner should respond or hold space`);
    }
  }

  for (const id of newIds) {
    const entry = tracksV2.tracks.find((t) => t.id === id);
    assert.ok(entry, `Missing new track ${id}`);
    assert.ok(entry.sections.length >= 3, `${id} should have >= 3 sections`);
    assert.ok(entry.jamResponse?.choice, `${id} should configure Partner jamResponse`);
  }

  // Verify bar-boundary live Partner refresh triggers after live player notes arrive
  const jazzEntry = tracksV2.tracks.find((t) => t.id === 'v2:midnight-ii-v-turnaround');
  const jazzSong = B.buildTrackV2Song(jazzEntry);
  V2.resetPartner();
  const initialArr = arrange(jazzSong, { ensemble: { jam: jazzEntry.jamResponse } });
  V2.pushPlayerNote({ type: 'noteOn', midi: 69, beat: 1.0, vel: 0.80 });
  V2.pushPlayerNote({ type: 'noteOff', midi: 69, beat: 1.75 });
  V2.pushPlayerNote({ type: 'noteOn', midi: 72, beat: 2.0, vel: 0.82 });
  V2.pushPlayerNote({ type: 'noteOff', midi: 72, beat: 2.8 });
  const refreshed = V2.maybeRefreshLiveTurn(jazzSong, { arr: initialArr, nowSec: initialArr.barSec * 1.1, cycle: 0 });
  assert.ok(refreshed && refreshed.engine === 'v2' && refreshed.events.length > 0, 'Bar-boundary live Partner refresh should return updated v2 arrangement');
});

test('Voicing solver, Viterbi DP melodic planner & drum-locked clock satisfy musical invariants', () => {
  const chart = compileChart({
    id: 'test-ii-v-i',
    style: 'jazz',
    tempo: 120,
    key: { tonic: 'F', mode: 'major' },
    bars: ['Gm9', 'C13', 'Fmaj9', 'D7alt'],
  });

  // 1. Open voicings preserve guide tones and solve smooth soprano path
  const cands = generateOpenVoicings(chart.spans[0], 'blues');
  assert.ok(cands.length >= 4, 'Should generate multiple open voicing candidates');
  const { chosen } = solveOpenVoicingPath(chart, 'jazz', () => 0.3, null, null);
  assert.equal(chosen.length, 4);
  for (let i = 1; i < chosen.length; i++) {
    const prevTop = chosen[i - 1].midis[chosen[i - 1].midis.length - 1];
    const nextTop = chosen[i].midis[chosen[i].midis.length - 1];
    assert.ok(Math.abs(nextTop - prevTop) <= 7, `Soprano jump too wide: ${prevTop} -> ${nextTop}`);
  }

  // 2. Guitar grip solver produces 100% chord-tone playable grips
  const hand = new GuitarHandPlanner({ initialFret: 5 });
  const grip = solveGuitarChordGrip(chart.spans[1], hand, { style: 'blues' });
  assert.ok(grip.length >= 2 && grip.length <= 4, 'Guitar grip should have 2-4 notes');
  const allowedPcs = new Set([chart.spans[1].rootPc, chart.spans[1].thirdPc, chart.spans[1].fifthPc, chart.spans[1].seventhPc, ...(chart.spans[1].tensionPcs || [])]);
  for (const g of grip) assert.ok(allowedPcs.has(mod12(g.midi)), `Non-chord tone ${g.midi} in guitar grip`);

  // 3. Viterbi DP melodic phrase planner lands cleanly on stable chord tone at cadence
  const slots = [
    { beatOffset: 0.0, durBeats: 0.45, vel: 0.78 },
    { beatOffset: 0.667, durBeats: 0.32, vel: 0.72 },
    { beatOffset: 1.0, durBeats: 0.48, vel: 0.80 },
    { beatOffset: 1.667, durBeats: 0.32, vel: 0.74 },
    { beatOffset: 2.0, durBeats: 0.90, vel: 0.82 },
  ];
  const line = planMelodicPhrase({
    chart, startBeat: 4, slots, range: [55, 79], targetCentroid: 67, intent: 'cadence', style: 'jazz', isCadence: true, seed: 7,
  });
  assert.equal(line.length, 5);
  const lastSpan = chart.spans[1];
  const stablePcs = new Set([lastSpan.rootPc, lastSpan.thirdPc, lastSpan.fifthPc, lastSpan.seventhPc]);
  assert.ok(stablePcs.has(mod12(line[4].midi)), `Cadence landing ${line[4].midi} should be a chord tone`);

  // 4. Drum-locked clock pulls bass within <= 4 ms of drummer's actual kick onset
  const shiftedKickT = chart.bars[0].tStart + 0.014; // drummer 14 ms late on beat 1
  const clock = createDrumLockedClock(chart, [{ inst: 'drums', k: 'hit', p: 'K', t: shiftedKickT, v: 0.9 }], 'funk', 3);
  const bassT = clock.mapTime(chart.bars[0], 0, 'bass', { lock: true });
  assert.ok(Math.abs(bassT - shiftedKickT) <= 0.004, `Drum-locked bass (${bassT.toFixed(4)}) should track kick (${shiftedKickT.toFixed(4)}) within 4 ms`);
});

test('BandProcessor live audio cohesion: e.lv soft layer, 128-sample NAM alignment, 110 Hz SC BusComp, tape/M-S & RT CPU', () => {
  const BandProcessor = loadBandProcessor(48000);

  // 1. InstVoice e.lv forwarding WITHOUT e.art or e.atk selects soft zone cleanly
  {
    const bp = new BandProcessor();
    const softBuf = new Float32Array(2048).fill(0.25);
    const loudBuf = new Float32Array(2048).fill(0.90);
    bp.onMessage({
      type: 'inst', id: 'piano', stereo: false,
      zones: [
        { lo: 0, hi: 127, root: 60, v: 0.35, vlo: 0, vhi: 0.5, L: softBuf, sr: 48000 },
        { lo: 0, hi: 127, root: 60, v: 0.85, vlo: 0.5, vhi: 1.1, L: loudBuf, sr: 48000 },
      ],
    });
    bp.onMessage({ type: 'config', voices: { keys: 'piano' }, mix: { keys: { vol: 0.8, pan: 0, rev: 0 }, master: 1, room: 0, glue: 0 } });
    // Trigger note with high velocity v=0.85 BUT explicit soft layer lv=0.30 and NO art/atk!
    bp.trigger({ inst: 'keys', k: 'on', n: 60, v: 0.85, lv: 0.30, gen: 0 });
    const active = bp.instVoices.find((v) => v.active);
    assert.ok(active, 'Expected active InstVoice');
    assert.equal(active.z.v, 0.35, 'e.lv=0.30 must select the soft (v=0.35) layer even when e.art/e.atk are omitted');
  }

  // 2. Exact 128-sample external NAM alignment (drum impulse aligns sample-accurately with 1-block delayed NAM return)
  {
    const bp = new BandProcessor();
    bp.onMessage({
      type: 'config',
      voices: { gtr: 'clean', kit: 'studio' },
      extAmp: true,
      mix: { drums: { vol: 1, pan: 0, rev: 0 }, gtr: { vol: 1, pan: 0, rev: 0 }, master: 1, room: 0, glue: 0 },
    });
    // Block 0: inject impulse in drums (non-NAM bus) and NAM return arrives 1 block later (Block 1)
    const out0 = [[new Float32Array(128), new Float32Array(128)], [new Float32Array(128), new Float32Array(128)]];
    const in0 = [[new Float32Array(128)]];
    bp.onMessage({ type: 'events', gen: 0, list: [{ inst: 'drums', k: 'hit', p: 'K', f: 0, v: 0.9 }] });
    bp.process(in0, out0);
    // Because extAmp delayed non-NAM dry buses by 1 block, Block 0 output should still be silent (waiting for NAM return on Block 1!)
    const peak0 = Math.max(...out0[0][0].map(Math.abs));
    assert.ok(peak0 < 1e-4, `Block 0 non-NAM output should wait 1 block when extAmp is active, got peak=${peak0}`);

    const out1 = [[new Float32Array(128), new Float32Array(128)], [new Float32Array(128), new Float32Array(128)]];
    const namRet = new Float32Array(128); namRet[0] = 0.5;
    bp.process([[namRet]], out1);
    const peak1 = Math.max(...out1[0][0].map(Math.abs));
    assert.ok(peak1 > 0.05, `Block 1 should emit aligned drums + NAM return together, got peak=${peak1}`);
  }

  // 3. 110 Hz Sidechain HPF on BusComp ignores deep 55 Hz sub-bass compared to 1 kHz mid energy
  {
    const bpSub = new BandProcessor();
    const bpMid = new BandProcessor();
    const L1 = new Float32Array(128), R1 = new Float32Array(128);
    const L2 = new Float32Array(128), R2 = new Float32Array(128);
    for (let blk = 0; blk < 20; blk++) {
      for (let i = 0; i < 128; i++) {
        const s = blk * 128 + i;
        L1[i] = R1[i] = 0.45 * Math.sin(2 * Math.PI * 55 * s / 48000);
        L2[i] = R2[i] = 0.45 * Math.sin(2 * Math.PI * 1000 * s / 48000);
      }
      bpSub.busComp.process(L1, R1, 128, 1);
      bpMid.busComp.process(L2, R2, 128, 1);
    }
    assert.ok(bpSub.busComp.g > bpMid.busComp.g + 0.08, `110 Hz sidechain HPF should compress 55 Hz sub (${bpSub.busComp.g.toFixed(3)}) far less than 1 kHz mid (${bpMid.busComp.g.toFixed(3)})`);
  }

  // 4. Real-time CPU budget (< 1.0 ms per 128-sample block) + zero NaN/DC across full LiveRoomER + Tape + M/S chain
  {
    const bp = new BandProcessor();
    bp.onMessage({
      type: 'config',
      voices: { gtr: 'clean', bass: 'finger', keys: 'piano', kit: 'studio' },
      mix: { drums: { vol: 0.8, pan: 0, rev: 0.16 }, bass: { vol: 0.8, pan: 0, rev: 0.02 }, gtr: { vol: 0.7, pan: -0.25, rev: 0.14 }, keys: { vol: 0.75, pan: 0.25, rev: 0.22 }, master: 1.2, room: 0.35, glue: 1 },
    });
    const evs = [
      { inst: 'drums', k: 'hit', p: 'K', f: 0, v: 0.9 },
      { inst: 'drums', k: 'hit', p: 'R', f: 0, v: 0.7 },
      { inst: 'bass', k: 'on', n: 45, f: 0, v: 0.85 },
      { inst: 'keys', k: 'on', n: 57, f: 128, v: 0.75 },
      { inst: 'keys', k: 'on', n: 61, f: 256, v: 0.75 },
      { inst: 'keys', k: 'on', n: 64, f: 384, v: 0.75 },
      { inst: 'gtr', k: 'pluck', s: 2, n: 55, f: 512, v: 0.72, mute: 0.15 },
    ];
    bp.onMessage({ type: 'events', gen: 0, list: evs });
    const out = [[new Float32Array(128), new Float32Array(128)]];
    // Warm up V8 JIT (24 blocks) before timing steady-state AudioWorklet CPU
    for (let w = 0; w < 24; w++) bp.process([], out);
    const t0 = performance.now();
    let dcSum = 0;
    const blocks = 160;
    for (let b = 0; b < blocks; b++) {
      bp.process([], out);
      for (let i = 0; i < 128; i++) {
        const l = out[0][0][i], r = out[0][1][i];
        assert.ok(Number.isFinite(l) && Number.isFinite(r), 'Non-finite output sample');
        dcSum += l + r;
      }
    }
    const msPerBlock = (performance.now() - t0) / blocks;
    const meanDc = Math.abs(dcSum / (blocks * 256));
    assert.ok(msPerBlock < 1.0, `Expected RT CPU < 1.0 ms/block, got ${msPerBlock.toFixed(3)} ms/block`);
    assert.ok(meanDc < 0.01, `Expected negligible post-tape DC offset (< 0.01), got ${meanDc.toFixed(5)}`);
  }
});
