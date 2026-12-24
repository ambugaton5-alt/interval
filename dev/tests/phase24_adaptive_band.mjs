// Phase 24 — Live Adaptive Musicianship Controlled Probes
// Tests swapped takes, #9 cross-relation, guide-tone relinquishment, player-takes-bass,
// non-Jazz & Metal adaptation, cycle recency filtering, glitch-free horizon splice, and Listen diagnostics.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { filterCurrentCycleNotes, filterCurrentCycleOnsets, analyzeLivePlayerContext } from '../src/band/v2/live-adapt.mjs';
import { createMirBus } from '../src/band/v2/mir-bus.mjs';
import { arrangeVocab } from '../src/band/v2/retarget.mjs';
import { arrangeMetal } from '../src/band/v2/metal.mjs';
import { mod12, parseChordSymbol, resolveChord } from '../src/band/v2/ir.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');

function makeChart({ style = 'jazz', rawStyle, tempo = 120, bpb = 4, key = { tonic: 'F', tonicPc: 5, mode: 'major' }, chords }) {
  const spb = 60 / tempo;
  const barSec = bpb * spb;
  const bars = [];
  const spans = [];
  for (let i = 0; i < chords.length; i++) {
    const ch = chords[i];
    const parsed = parseChordSymbol(ch.root + ch.q, key);
    const resolved = resolveChord({ ...parsed, bassPc: ch.bass != null ? parseChordSymbol(ch.bass, key).rootPc : parsed.bassPc }, key);
    const sp = {
      ...resolved,
      barIdx: i,
      si: ch.si ?? 0,
      beatInBar: 0,
      globalBeat: i * bpb,
      durBeats: bpb,
      spb,
      tStart: i * barSec,
      tEnd: (i + 1) * barSec,
      isPhraseTurn: (i % 4) === 3,
      isSectionTurn: i === chords.length - 1,
    };
    spans.push(sp);
    bars.push({
      barIdx: i,
      si: ch.si ?? 0,
      secBarIdx: i,
      secBarCount: chords.length,
      secName: ch.secName || 'A',
      beatsPerBar: bpb,
      tempo,
      spb,
      globalBeat: i * bpb,
      tStart: i * barSec,
      tEnd: (i + 1) * barSec,
      energy: ch.energy ?? 3,
      key,
      isPhraseTurn: (i % 4) === 3,
      spans: [sp],
    });
  }
  return {
    style,
    rawStyle: rawStyle || style,
    defaultKey: key,
    bars,
    spans,
    totalBeats: chords.length * bpb,
    totalSeconds: chords.length * barSec,
  };
}

const FIRST_EIGHT_BARS = [
  { root: 'G', q: 'm9' },
  { root: 'C', q: '13' },
  { root: 'F', q: 'maj9' },
  { root: 'D', q: '7' },
  { root: 'G', q: 'm9' },
  { root: 'C', q: '13' },
  { root: 'F', q: 'maj9' },
  { root: 'F', q: '6' },
];

test('Phase 24 Probe 1: First 8 bars swapped-take adaptation (gap vs busy D7)', () => {
  const chart = makeChart({ style: 'jazz', tempo: 120, chords: FIRST_EIGHT_BARS });
  // Take A: D, F, G over bars 1-2, lands on A on bar 3 Fmaj9, then leaves a gap on bar 4 D7
  const takeA = [
    { globalBeat: 1.0, dur: 0.75, midi: 62 }, // D4
    { globalBeat: 3.0, dur: 0.75, midi: 65 }, // F4
    { globalBeat: 6.0, dur: 0.75, midi: 67 }, // G4
    { globalBeat: 8.0, dur: 1.2, midi: 69 },  // A4
  ];
  // Take B: same opening, then sustains A into bar 4 and plays a busy phrase over D7 (beats 12..15.5)
  const takeB = [
    ...takeA,
    { globalBeat: 11.5, dur: 1.2, midi: 69 }, // sustained A4 into bar 4
    { globalBeat: 12.75, dur: 0.35, midi: 71 },
    { globalBeat: 13.25, dur: 0.35, midi: 72 },
    { globalBeat: 13.75, dur: 0.35, midi: 69 },
    { globalBeat: 14.25, dur: 0.35, midi: 67 },
    { globalBeat: 14.75, dur: 0.35, midi: 65 },
  ];

  const adaptA = analyzeLivePlayerContext(chart, takeA);
  const adaptB = analyzeLivePlayerContext(chart, takeB);
  const arrA = arrangeVocab(chart, { seed: 42, style: 'jazz', playerEvents: takeA, liveAdapt: adaptA });
  const arrB = arrangeVocab(chart, { seed: 42, style: 'jazz', playerEvents: takeB, liveAdapt: adaptB });

  const bar4Start = 3 * 2.0; // 120 bpm => 2s/bar
  const bar4End = 4 * 2.0;
  const keysInBar4 = (arr) => arr.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= bar4Start - 0.05 && e.t < bar4End - 0.05);
  const bassInBar4 = (arr) => arr.events.filter((e) => e.inst === 'bass' && e.k === 'on' && e.t >= bar4Start - 0.05 && e.t < bar4End - 0.05);

  const kA = keysInBar4(arrA);
  const kB = keysInBar4(arrB);
  assert.ok(kB.length <= kA.length, `Busy D7 should thin or match gap keys attacks (B=${kB.length} vs A=${kA.length})`);
  // Check mean velocity or note count measurably backs off on busy bar 4
  const energyA = kA.reduce((s, e) => s + e.v, 0);
  const energyB = kB.reduce((s, e) => s + e.v, 0);
  assert.ok(energyB < energyA, `Busy bar 4 should carry less keys energy than gap bar 4 (B=${energyB.toFixed(2)} vs A=${energyA.toFixed(2)})`);
  // Walking bass stays solid and steady on bar 4 in both takes
  assert.ok(bassInBar4(arrA).length >= 3 && bassInBar4(arrB).length >= 3, 'Walking bass must stay intact across swapped takes');
  assert.equal(adaptB.barAdapt[3].quietDrumCue, true, 'Busy bar 4 should request quiet drum cue');
});

test('Phase 24 Probe 2: #9 cross-relation on D7 & Bb->A guide-tone relinquishment', () => {
  const chart = makeChart({ style: 'jazz', tempo: 120, chords: FIRST_EIGHT_BARS });
  // Player sustains F4 (MIDI 65, #9 of D7) over bar 4 D7 (beat 12..15)
  const sharp9Take = [{ globalBeat: 12.0, dur: 3.0, midi: 65 }];
  const arrSharp9 = arrangeVocab(chart, {
    seed: 19,
    style: 'jazz',
    playerEvents: sharp9Take,
    liveAdapt: analyzeLivePlayerContext(chart, sharp9Take),
  });
  const d7Keys = arrSharp9.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 5.95 && e.t < 7.95);
  assert.ok(d7Keys.length > 0, 'Expected keys voicing on D7');
  // Every F# (pc 6) in keys must sit well below F4 (<= MIDI 58) so zero minor-2nd rub occurs!
  const fSharpMidis = d7Keys.map((e) => e.n).filter((m) => mod12(m) === 6);
  for (const m of fSharpMidis) {
    assert.ok(m <= 58, `F# (${m}) must stay >= 7 semitones below sustained F4 (65)`);
  }

  // Player carries Bb4 (MIDI 70, 7th of C13) -> A4 (MIDI 69, 3rd of Fmaj9)
  const guideTake = [
    { globalBeat: 4.0, dur: 3.8, midi: 70 },
    { globalBeat: 8.0, dur: 3.5, midi: 69 },
  ];
  const arrGuide = arrangeVocab(chart, {
    seed: 19,
    style: 'jazz',
    playerEvents: guideTake,
    liveAdapt: analyzeLivePlayerContext(chart, guideTake),
  });
  const c13Keys = arrGuide.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 1.95 && e.t < 3.95);
  assert.ok(c13Keys.length > 0, 'Expected keys voicing on C13');
  const maxC13 = Math.max(...c13Keys.map((e) => e.n));
  // Top voice must relinquish Bb4 so player carries the line clearly
  assert.ok(mod12(maxC13) !== 10 || maxC13 < 65, `Keys top voice (${maxC13}) should relinquish carried Bb4`);
});

test('Phase 24 Probe 3: Player takes bass (< MIDI 50) reinforces root + guide-tone harmony', () => {
  const chart = makeChart({ style: 'jazz', tempo: 120, chords: FIRST_EIGHT_BARS.slice(0, 4) });
  const bassTake = [
    { globalBeat: 0.0, dur: 0.9, midi: 43 }, // G2
    { globalBeat: 1.0, dur: 0.9, midi: 46 }, // Bb2
    { globalBeat: 2.0, dur: 0.9, midi: 48 }, // C3
    { globalBeat: 3.0, dur: 0.9, midi: 47 }, // B2
    { globalBeat: 4.0, dur: 0.9, midi: 48 }, // C3
    { globalBeat: 6.0, dur: 0.9, midi: 40 }, // E2
  ];
  const adapt = analyzeLivePlayerContext(chart, bassTake);
  assert.equal(adapt.active, true);
  assert.equal(adapt.playerPlaysBass, true);
  assert.equal(adapt.barAdapt[0].reinforceHarmony, true);

  const arr = arrangeVocab(chart, { seed: 7, style: 'jazz', playerEvents: bassTake, liveAdapt: adapt });
  const bar1Keys = arr.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t < 1.95);
  assert.ok(bar1Keys.length >= 2, 'Keys should stay harmonically present when player takes bass');
  assert.ok(bar1Keys.every((e) => Number.isFinite(e.n)), 'All keys pitches must be finite');
  const pcs = new Set(bar1Keys.map((e) => mod12(e.n)));
  // Gm9: root G (7), third Bb (10) or seventh F (5)
  assert.ok(pcs.has(7) && (pcs.has(10) || pcs.has(5)), `Keys should reinforce root + 3rd/7th on Gm9, got pcs ${[...pcs]}`);
});

test('Phase 24 Probe 4: Non-Jazz (Funk/Neo-Soul) thinning & Metal gtr2 lead-space opening', () => {
  const funkChart = makeChart({
    style: 'funk',
    tempo: 102,
    key: { tonic: 'E', tonicPc: 4, mode: 'dorian' },
    chords: [{ root: 'E', q: 'm7' }, { root: 'A', q: '7' }, { root: 'E', q: 'm7' }, { root: 'A', q: '7' }],
  });
  const busyFunk = Array.from({ length: 8 }, (_, i) => ({ globalBeat: i * 0.5, dur: 0.35, midi: 64 + (i % 5) }));
  const funkQuiet = arrangeVocab(funkChart, { seed: 11, style: 'funk', playerEvents: [] });
  const funkBusy = arrangeVocab(funkChart, {
    seed: 11,
    style: 'funk',
    playerEvents: busyFunk,
    liveAdapt: analyzeLivePlayerContext(funkChart, busyFunk),
  });
  const kQuiet = funkQuiet.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t < funkChart.bars[0].tEnd);
  const kBusy = funkBusy.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t < funkChart.bars[0].tEnd);
  const eQuiet = kQuiet.reduce((s, e) => s + e.v, 0);
  const eBusy = kBusy.reduce((s, e) => s + e.v, 0);
  assert.ok(eBusy < eQuiet, `Funk busy player should thin/soften keys (busy=${eBusy.toFixed(2)} vs quiet=${eQuiet.toFixed(2)})`);

  // Metal: extended upper-register lead opens gtr2 off-beat chugs while preserving beat-0 unison hit
  const metalChart = makeChart({
    style: 'metal',
    rawStyle: 'djent',
    tempo: 134,
    key: { tonic: 'D', tonicPc: 2, mode: 'phrygian' },
    chords: [{ root: 'D', q: '5' }, { root: 'Eb', q: '5' }, { root: 'D', q: '5' }, { root: 'C', q: '5' }],
  });
  const metalLead = Array.from({ length: 8 }, (_, i) => ({ globalBeat: i * 0.5, dur: 0.45, midi: 67 + (i % 4) }));
  const mQuiet = arrangeMetal(metalChart, { seed: 5, substyle: 'djent', playerEvents: [] });
  const mBusy = arrangeMetal(metalChart, {
    seed: 5,
    substyle: 'djent',
    playerEvents: metalLead,
    liveAdapt: analyzeLivePlayerContext(metalChart, metalLead),
  });
  const g2Quiet = mQuiet.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t < metalChart.bars[0].tEnd);
  const g2Busy = mBusy.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t < metalChart.bars[0].tEnd);
  assert.ok(g2Busy.length < g2Quiet.length, `Metal lead should open gtr2 off-beat space (busy=${g2Busy.length} vs quiet=${g2Quiet.length})`);
  assert.ok(g2Busy.some((e) => e.t < 0.08), 'Metal beat-0 unison arrival must stay unmistakable on gtr2');
  // Every bass off and gtr damp carries t0 for glitch-free horizon splicing
  assert.ok(mQuiet.events.filter((e) => e.inst === 'bass' && e.k === 'off').every((e) => Number.isFinite(e.t0)));
  assert.ok(mQuiet.events.filter((e) => e.inst === 'gtr' && e.k === 'damp').every((e) => Number.isFinite(e.t0)));
});

test('Phase 24 Probe 5: Cycle recency filter, zero-input neutrality, horizon splice & Listen diagnostics', async () => {
  // 5a. Cycle recency: pass-0 notes (beat 2, 6) do NOT ghost onto pass-1 (current beat 20, loop 16 beats)
  const mirNotes = [
    { startBeat: 2.0, durBeats: 0.5, midi: 64, vel: 0.8 },
    { startBeat: 6.0, durBeats: 0.5, midi: 67, vel: 0.8 },
    { startBeat: 18.0, durBeats: 0.5, midi: 71, vel: 0.85 },
  ];
  const filtered = filterCurrentCycleNotes(mirNotes, 20.0, 16);
  assert.equal(filtered.length, 1, 'Only current-cycle note (beat 18) should survive');
  assert.equal(filtered[0].midi, 71);
  assert.equal(filtered[0].globalBeat, 2.0);

  // 5b. Zero input -> strictly neutral
  const chart = makeChart({ style: 'jazz', chords: FIRST_EIGHT_BARS.slice(0, 4) });
  const emptyAdapt = analyzeLivePlayerContext(chart, []);
  assert.equal(emptyAdapt.active, false);
  assert.equal(emptyAdapt.playerPlaysBass, false);
  const a1 = arrangeVocab(chart, { seed: 3, style: 'jazz', playerEvents: [] });
  const a2 = arrangeVocab(chart, { seed: 3, style: 'jazz', playerEvents: [], liveAdapt: emptyAdapt });
  assert.deepEqual(a1.events, a2.events, 'Neutral liveAdapt must preserve bit-exact offline output');

  // 5c. Glitch-free forward horizon splice in 04-catalogue-templates.js (no `drop`, releases preserved across all parts)
  const tSrc = readFileSync(resolve(ROOT, 'dev/src/page/band/04-catalogue-templates.js'), 'utf8');
  const spliceBlock = tSrc.slice(tSrc.indexOf('const v2 = typeof window'), tSrc.indexOf('const list = [];'));
  assert.ok(!spliceBlock.includes("type: 'drop'"), 'Live horizon splice must NOT send drop');
  assert.ok(!spliceBlock.includes('this.sentUntil = Math.max'), 'Live horizon splice must NOT rewind sentUntil');
  assert.ok(spliceBlock.includes("'bass'") && spliceBlock.includes("'gtr2'"), 'Horizon splice must preserve releases across keys, bass, gtr, and gtr2');

  // 5d. IntervalListen.getDiagnostics(), listAudioInputs() and stop() reset
  const window = {};
  const navigator = {
    mediaDevices: {
      enumerateDevices: async () => [
        { kind: 'audioinput', deviceId: 'mf1', label: 'MiniFuse 1' },
        { kind: 'audiooutput', deviceId: 'spk1', label: 'Speakers' },
      ],
    },
  };
  vm.runInNewContext(readFileSync(resolve(ROOT, 'listen-worklet.js'), 'utf8'), {
    window,
    document: {},
    navigator,
    performance,
    CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
  });
  const inputs = await window.IntervalListen.listAudioInputs();
  assert.deepEqual(JSON.parse(JSON.stringify(inputs)), [{ deviceId: 'mf1', label: 'MiniFuse 1' }]);
  window.IntervalListen.injectEvent({ type: 'noteOn', midi: 69, vel: 0.8, source: 'midi' });
  const diag = window.IntervalListen.getDiagnostics();
  assert.equal(diag.active, true);
  assert.equal(diag.notesHeard, 1);
  assert.equal(diag.lastNoteName, 'A4');
  window.IntervalListen.stop();
  const after = window.IntervalListen.getDiagnostics();
  assert.equal(after.active, false);
  assert.equal(after.notesHeard, 0);
  assert.equal(after.lastNoteName, '');
});

test('Phase 24.1 Probe 6: Forward-projected momentum carries into next bars and decays when silent', () => {
  const chart = makeChart({ style: 'jazz', chords: FIRST_EIGHT_BARS });
  // Dense solo played in bar 1 (beats 4..7.5), nothing yet in bars 2..7
  const bar1Solo = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.3].map((b, i) => ({
    globalBeat: b, dur: 0.35, midi: 68 + (i % 5), vel: 0.74,
  }));
  // Playhead at end of bar 1 (beat 7.6): bars 2 and 3 should receive forward-projected momentum
  const activeProj = analyzeLivePlayerContext(chart, bar1Solo, { currentBeat: 7.6 });
  assert.ok(activeProj.projectedBars >= 2, `Expected >=2 projected bars, got ${activeProj.projectedBars}`);
  assert.equal(activeProj.barAdapt[2].projected, true, 'Bar 2 must inherit forward momentum');
  assert.equal(activeProj.barAdapt[2].busy, true, 'Bar 2 must stay responsive on first pass');
  assert.equal(activeProj.barAdapt[2].quietDrumCue, true);
  assert.equal(activeProj.barAdapt[3].projected, true, 'Bar 3 must inherit decayed momentum');
  assert.equal(activeProj.barAdapt[5].projected, false, 'Far-future bar 5 must remain neutral');

  // Playhead after >1.5 bars of silence (beat 14.0): momentum decays cleanly back to neutral
  const decayed = analyzeLivePlayerContext(chart, bar1Solo, { currentBeat: 14.0 });
  assert.equal(decayed.projectedBars, 0, 'Momentum must decay back to 0 after >1.25 bars of silence');
  assert.equal(decayed.barAdapt[4].busy, false);
});

test('Phase 24.1 Probe 7: Real-time dynamic following (soft pocket vs push vs neutral deadband)', () => {
  const mkChart = () => makeChart({ style: 'funk', tempo: 105, chords: FIRST_EIGHT_BARS.slice(0, 4) });
  const softNotes = [0, 1, 2, 3].map((b) => ({ globalBeat: b, dur: 0.4, midi: 64, vel: 0.22 }));
  const steadyNotes = [0, 1, 2, 3].map((b) => ({ globalBeat: b, dur: 0.4, midi: 64, vel: 0.62 }));
  const pushNotes = [0, 1, 2, 3].map((b) => ({ globalBeat: b, dur: 0.4, midi: 74, vel: 0.96 }));

  const cSoft = mkChart();
  const cSteady = mkChart();
  const cPush = mkChart();
  const aSoft = analyzeLivePlayerContext(cSoft, softNotes, { currentBeat: 3.6 });
  const aSteady = analyzeLivePlayerContext(cSteady, steadyNotes, { currentBeat: 3.6 });
  const aPush = analyzeLivePlayerContext(cPush, pushNotes, { currentBeat: 3.6 });

  assert.equal(aSoft.dynamicLevel, 'soft');
  assert.ok(aSoft.barAdapt[1].energyDelta < -0.5, `Soft playing should project negative energyDelta into bar 1 (got ${aSoft.barAdapt[1].energyDelta})`);
  assert.equal(aSteady.dynamicLevel, 'steady');
  assert.equal(aSteady.barAdapt[1].energyDelta, 0, 'Moderate velocity must stay in calm neutral deadband');
  assert.equal(aPush.dynamicLevel, 'push');
  assert.ok(aPush.barAdapt[1].energyDelta > 0.5, `Pushing hard should project positive energyDelta into bar 1 (got ${aPush.barAdapt[1].energyDelta})`);

  // Apply bar energy deltas and verify audible drum velocity separation on upcoming bar 1
  for (let i = 0; i < cSoft.bars.length; i++) {
    cSoft.bars[i].energy = Math.max(1, Math.min(5, cSoft.bars[i].energy + aSoft.barAdapt[i].energyDelta));
    cPush.bars[i].energy = Math.max(1, Math.min(5, cPush.bars[i].energy + aPush.barAdapt[i].energyDelta));
  }
  const arrSoft = arrangeVocab(cSoft, { seed: 9, style: 'funk', playerEvents: softNotes, liveAdapt: aSoft });
  const arrPush = arrangeVocab(cPush, { seed: 9, style: 'funk', playerEvents: pushNotes, liveAdapt: aPush });
  const meanBar1DrumVel = (arr, bar) => {
    const hits = arr.events.filter((e) => e.inst === 'drums' && e.t >= bar.tStart && e.t < bar.tEnd);
    return hits.reduce((s, h) => s + (h.v || 0), 0) / Math.max(1, hits.length);
  };
  const vSoft = meanBar1DrumVel(arrSoft, cSoft.bars[1]);
  const vPush = meanBar1DrumVel(arrPush, cPush.bars[1]);
  assert.ok(vPush > vSoft + 0.14, `Pushing hard should lift bar-1 drum velocity clearly above soft playing (push=${vPush.toFixed(3)} vs soft=${vSoft.toFixed(3)})`);
});

test('Phase 24.1 Probe 8: Guitar-proof onset/strum stream & adaptive noise-floor gate', () => {
  // Load ListenDSP from listen-worklet.js in a clean Node-style vm context
  const mod = { exports: {} };
  vm.runInNewContext(readFileSync(resolve(ROOT, 'listen-worklet.js'), 'utf8'), { module: mod, exports: mod.exports });
  const { ListenDSP } = mod.exports;
  const dsp = new ListenDSP(48000, { sensitivity: 1.0 });

  // 8a. Low-level idle pickup hum (~0.004 RMS) must emit ZERO false onsets or notes
  const humEvents = [];
  const block = new Float32Array(512);
  for (let b = 0; b < 30; b++) {
    for (let i = 0; i < block.length; i++) {
      const t = (b * 512 + i) / 48000;
      block[i] = 0.005 * Math.sin(2 * Math.PI * 60 * t) + 0.0015 * Math.sin(2 * Math.PI * 180 * t);
    }
    humEvents.push(...dsp.pushBlock(block));
  }
  assert.equal(humEvents.filter((e) => e.type === 'onset' || e.type === 'noteOn').length, 0, 'Idle 60Hz hum must not false-trigger onset or noteOn');

  // 8b. Polyphonic noisy guitar chord strum (4 inharmonic/chord frequencies + pick transient) must emit onset!
  const strumEvents = [];
  const freqs = [110, 164.81, 220, 277.18, 329.63]; // A major barre chord
  for (let b = 0; b < 12; b++) {
    for (let i = 0; i < block.length; i++) {
      const n = b * 512 + i;
      const t = n / 48000;
      const env = Math.exp(-t * 6);
      let s = 0;
      for (const f of freqs) s += Math.sin(2 * Math.PI * f * t);
      block[i] = (s / freqs.length) * 0.28 * env;
    }
    strumEvents.push(...dsp.pushBlock(block));
  }
  const onsets = strumEvents.filter((e) => e.type === 'onset');
  assert.ok(onsets.length >= 1, `Guitar chord strum must emit >=1 onset event (got ${onsets.length})`);
  assert.ok(onsets[0].vel > 0.3, `Strum onset must carry realistic velocity (got ${onsets[0].vel})`);

  // 8c. Unpitched onsets alone drive MIR bus + liveAdapt density & forward momentum even with 0 pitched notes
  const mir = createMirBus({ tempo: 120, beatsPerBar: 4 });
  for (const beat of [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]) {
    mir.pushListenEvent({ type: 'onset', beat, rms: 0.24, vel: 0.92, poly: true, midi: -1 });
  }
  const cycleOnsets = filterCurrentCycleOnsets(mir.getRecentOnsets(), 3.6, 16);
  assert.equal(cycleOnsets.length, 8);
  const chart = makeChart({ style: 'rock', chords: FIRST_EIGHT_BARS.slice(0, 4) });
  const adapt = analyzeLivePlayerContext(chart, [], {
    currentBeat: 3.6,
    onsetEvents: cycleOnsets,
    recentDynVel: mir.getLiveState(3.6).recentDynVel,
  });
  assert.equal(adapt.active, true, 'Unpitched guitar strums must activate liveAdapt');
  assert.equal(adapt.barAdapt[0].dense, true, '8th-note chord strums in bar 0 must register as dense');
  assert.equal(adapt.barAdapt[1].projected, true, 'Strum momentum must project forward into bar 1');
  assert.equal(adapt.dynamicLevel, 'push', 'Hard strumming must set dynamicLevel=push');
});
