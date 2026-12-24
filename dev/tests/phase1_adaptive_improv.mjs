import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

import { mod12, resolveChord, parsePitchClass } from '../src/band/v2/ir.mjs';
import { arrangeVocab } from '../src/band/v2/retarget.mjs';
import { arrangeMetal } from '../src/band/v2/metal.mjs';
import { PartnerV2 } from '../src/band/v2/dialogue.mjs';
import { retargetNotesToChart } from '../src/band/v2/factor-oracle.mjs';
import { createMirBus } from '../src/band/v2/mir-bus.mjs';
import { analyzeHarmonicArc } from '../src/band/v2/form-planner.mjs';

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8');

function loadStack() {
  const store = new Map();
  const w = {
    console, Math, Date, Set, Map, Array, Object, Number, String, Boolean, JSON, Promise,
    Uint8Array, Int16Array, Float32Array, URL, Blob, TextEncoder,
    crypto: globalThis.crypto, structuredClone,
    performance: { now: () => 0 },
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout: () => 0, clearTimeout: () => {},
    IntervalStore: {
      get: (k) => (store.has(k) ? store.get(k) : null),
      set: (k, v) => { store.set(k, String(v)); return true; },
      getJSON: (k) => (store.has(k) ? JSON.parse(store.get(k)) : null),
      setJSON: (k, v) => { store.set(k, JSON.stringify(v)); return true; },
      remove: (k) => store.delete(k),
      recoveryKeys: () => [],
    },
  };
  w.window = w;
  w.globalThis = w;
  vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'), w);
  vm.runInNewContext(read('band-v2.js'), w);
  return { B: w.IntervalBand, V2: w.IntervalBandV2 };
}

function makeDirectChart({ tonic = 'F', mode = 'major', style = 'jazz', tempo = 120, meter = [4, 4], bars = [], secSize = 8 }) {
  const tonicPc = parsePitchClass(tonic);
  const key = { tonicPc, mode };
  const [num, den] = meter;
  const isCompound = den === 8 && (num === 6 || num === 9 || num === 12);
  const beatsPerBar = isCompound ? Math.round(num / 3) : num;
  const scale = isCompound ? 1.5 : (den === 8 ? 0.5 : 1);
  const spb = (60 / tempo) * scale;

  const timelineBars = [];
  const spans = [];
  let globalBeat = 0;
  let tCursor = 0;

  for (let i = 0; i < bars.length; i++) {
    const def = bars[i];
    const barTempo = def.tempo || tempo;
    const barSpb = (60 / barTempo) * scale;
    const chords = Array.isArray(def.chords) ? def.chords : [def];
    const barStartT = tCursor;
    const barEndT = barStartT + beatsPerBar * barSpb;
    const si = def.si ?? Math.floor(i / secSize);
    const secBarIdx = def.secBarIdx ?? (i % secSize);
    const secBarCount = def.secBarCount ?? Math.min(secSize, bars.length - si * secSize);

    const barSpans = chords.map((ch, ci) => {
      const beatInBar = ch.beatInBar ?? (ci * (beatsPerBar / chords.length));
      const durBeats = ch.durBeats ?? (beatsPerBar / chords.length);
      const resolved = resolveChord({
        symbol: ch.symbol || '',
        rootPc: mod12(parsePitchClass(ch.root)),
        bassPc: ch.bass != null ? mod12(parsePitchClass(ch.bass)) : mod12(parsePitchClass(ch.root)),
        quality: ch.q || 'maj',
      }, key);
      const sp = {
        ...resolved,
        barIdx: i,
        si,
        secName: def.secName || String.fromCharCode(65 + si),
        secBarIdx,
        secBarCount,
        isSectionTurn: secBarIdx === secBarCount - 1,
        isPhraseTurn: (secBarIdx % 4 === 3) || (secBarIdx === secBarCount - 1),
        meter: [num, den],
        beatsPerBar,
        tempo: barTempo,
        key,
        beatInBar,
        durBeats,
        globalBeat: globalBeat + beatInBar,
        tStart: barStartT + beatInBar * barSpb,
        tEnd: barStartT + (beatInBar + durBeats) * barSpb,
        spb: barSpb,
      };
      spans.push(sp);
      return sp;
    });

    timelineBars.push({
      barIdx: i,
      si,
      secName: def.secName || String.fromCharCode(65 + si),
      secBarIdx,
      secBarCount,
      energy: def.energy ?? 3,
      mute: {},
      meter: [num, den],
      isCompound,
      beatsPerBar,
      tempo: barTempo,
      spb: barSpb,
      key,
      globalBeat,
      tStart: barStartT,
      tEnd: barEndT,
      spans: barSpans,
    });
    globalBeat += beatsPerBar;
    tCursor = barEndT;
  }

  return {
    id: 'direct-' + style,
    title: 'Direct Chart',
    style,
    rawStyle: style,
    bars: timelineBars,
    spans,
    totalBeats: globalBeat,
    totalSeconds: tCursor,
    defaultKey: key,
  };
}

function makePhase24Chart(bar4Chord = { root: 'D', q: '7' }) {
  return makeDirectChart({
    tonic: 'F', mode: 'major', style: 'jazz', tempo: 120,
    bars: [
      { root: 'G', q: 'm9' },
      { root: 'C', q: '13' },
      { root: 'F', q: 'maj9' },
      bar4Chord,
      { root: 'G', q: 'm9' },
      { root: 'C', q: '13' },
      { root: 'F', q: 'maj9' },
      { root: 'F', q: '6' },
    ],
  });
}

test('Phase 1: Phase 24 8-bar crossed-take benchmark shows strict causality & Bar 3-4 adaptation', () => {
  const chart = makePhase24Chart();

  // Take A: D, F, G over bars 1-2; land on A at bar 3 beat 1 then leave open space
  const takeA = [
    { globalBeat: 0.5, dur: 0.9, midi: 62 }, // D4
    { globalBeat: 2.0, dur: 1.0, midi: 65 }, // F4
    { globalBeat: 4.5, dur: 1.5, midi: 67 }, // G4
    { globalBeat: 8.0, dur: 1.0, midi: 69 }, // A4 on Fmaj9, then gap
  ];

  // Take B: identical opening, sustain A into bar 4, then busy 8th-note phrase on D7
  const takeB = [
    { globalBeat: 0.5, dur: 0.9, midi: 62 },
    { globalBeat: 2.0, dur: 1.0, midi: 65 },
    { globalBeat: 4.5, dur: 1.5, midi: 67 },
    { globalBeat: 8.0, dur: 4.0, midi: 69 }, // sustained A4 across bar 3 into bar 4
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

  // 1. Causal invariant: Bars 1-2 (t < 3.98s) must be 100% bit-identical before Take A and Take B diverge!
  const b12A = accA.events.filter((e) => e.t < 3.98);
  const b12B = accB.events.filter((e) => e.t < 3.98);
  assert.deepEqual(b12A, b12B, 'Bars 1-2 must not leak future player divergence from bars 3-4');

  // 2. Bar 3 beats 2-4 gap answer in Acc A (t in [4.55, 6.0)): conversational lower-register answer
  const gapKeysA = accA.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 4.55 && e.t < 6.0);
  const gapKeysB = accB.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 4.55 && e.t < 6.0);
  assert.ok(gapKeysA.length >= 3, `Expected lower-register conversational keys answer in Bar 3 gap, got ${gapKeysA.length} notes`);
  const meanGapA = gapKeysA.reduce((s, e) => s + e.n, 0) / gapKeysA.length;
  assert.ok(meanGapA < 64, `Gap answer should sit in lower register (< 64), got mean MIDI ${meanGapA.toFixed(1)}`);
  assert.ok(gapKeysB.length < gapKeysA.length, 'Acc B should stay more restrained during sustained Bar 3 line');

  // 3. Crossed evaluation on Bar 4 (t in [6.0, 8.0)): Take B crowds less & thins piano cleanly vs crossed Acc A!
  const countBar4Clashes = (accEvents) => {
    const keysBar4 = accEvents.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 6.0 && e.t < 8.0);
    let clashes = 0;
    for (const ke of keysBar4) {
      const gb = ke.t * 2; // 120 bpm => 2 beats/sec
      const activeTakeB = takeB.filter((p) => p.globalBeat <= gb + 0.1 && (p.globalBeat + p.dur) > gb - 0.1);
      for (const p of activeTakeB) {
        if (Math.abs(ke.n - p.midi) <= 5) clashes++;
      }
    }
    return { keyOnCount: keysBar4.length, clashes };
  };

  const matchedB = countBar4Clashes(accB.events);
  const crossedA = countBar4Clashes(accA.events);
  assert.ok(
    matchedB.keyOnCount < crossedA.keyOnCount && matchedB.clashes <= crossedA.clashes,
    `Expected matched Take B x Acc B to thin Bar 4 accompaniment cleanly vs crossed Acc A: matched=${JSON.stringify(matchedB)}, crossed=${JSON.stringify(crossedA)}`,
  );
});

test('Phase 1: Harmonic anticipation (D7 vs Dm7), #9 cross-relation safety, guide-tone relinquishment & modal vamp', () => {
  // 1. D7 -> Gm9 vs Dm7 -> Gm9 bass leading-tone distinction in Bar 4
  const chartD7 = makePhase24Chart({ root: 'D', q: '7' });
  const chartDm7 = makePhase24Chart({ root: 'D', q: 'm7' });
  const accD7 = arrangeVocab(chartD7, { style: 'jazz', seed: 11 });
  const accDm7 = arrangeVocab(chartDm7, { style: 'jazz', seed: 11 });

  const bar4BassD7 = accD7.events.filter((e) => e.inst === 'bass' && e.k === 'on' && e.t >= 6.0 && e.t < 8.0).map((e) => mod12(e.n));
  const bar4BassDm7 = accDm7.events.filter((e) => e.inst === 'bass' && e.k === 'on' && e.t >= 6.0 && e.t < 8.0).map((e) => mod12(e.n));
  assert.ok(bar4BassD7.includes(6), `D7 -> Gm9 bass approach should hit F# (6), got ${bar4BassD7}`);
  assert.ok(!bar4BassDm7.includes(6) && bar4BassDm7.includes(5), `Dm7 -> Gm9 bass must stay diatonic F (5) without F# (6), got ${bar4BassDm7}`);

  // 2. #9 cross-relation rule: player sustains F4 (65) over D7 -> piano voices F# >= 7 semitones below (midi <= 58)
  const fOverD7 = [{ globalBeat: 12.0, dur: 3.5, midi: 65 }]; // F4 on D7
  const accSharp9 = arrangeVocab(chartD7, { style: 'jazz', seed: 19, playerEvents: fOverD7 });
  const bar4FSharpNotes = accSharp9.events
    .filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 5.95 && e.t < 8.0 && mod12(e.n) === 6)
    .map((e) => e.n);
  assert.ok(bar4FSharpNotes.length > 0, 'Piano should still voice F# on D7 while avoiding #9 clash');
  for (const m of bar4FSharpNotes) {
    assert.ok(m <= 58, `Sharp-9 rule requires F# (6) voiced >= 7 semitones below player F4 (65), got MIDI ${m}`);
  }

  // 3. Cross-instrument guide-tone relinquishment: player carries Bb4 (70) -> A4 (69) across C13 -> Fmaj9
  const bbToA = [
    { globalBeat: 4.0, dur: 3.8, midi: 70 }, // Bb4 across C13 (7th of C13)
    { globalBeat: 8.0, dur: 3.8, midi: 69 }, // A4 across Fmaj9 (3rd of Fmaj9)
  ];
  const accRelinq = arrangeVocab(chartD7, { style: 'jazz', seed: 23, playerEvents: bbToA });
  const bar2Keys = accRelinq.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 1.95 && e.t < 3.95);
  const bar3Keys = accRelinq.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= 3.95 && e.t < 5.95);
  assert.ok(bar2Keys.some((e) => mod12(e.n) === 4), 'C13 piano must still sound complementary guide tone E (4)');
  assert.ok(bar3Keys.some((e) => mod12(e.n) === 4), 'Fmaj9 piano must still sound complementary 7th E (4)');
  assert.ok(!bar2Keys.some((e) => mod12(e.n) === 10), `Piano relinquished Bb (10) while player sustains Bb4, got ${bar2Keys.map((e) => e.n)}`);
  assert.ok(!bar3Keys.some((e) => mod12(e.n) === 9), `Piano relinquished A (9) while player sustains A4, got ${bar3Keys.map((e) => e.n)}`);

  // 4. Modal vamp protection: 8-bar static Dm7 should not force dominant V-I leading tones
  const modalChart = makeDirectChart({
    tonic: 'D', mode: 'dorian', style: 'jazz', tempo: 120,
    bars: Array.from({ length: 8 }, () => ({ root: 'D', q: 'm7' })),
  });
  const accModal = arrangeVocab(modalChart, { style: 'jazz', seed: 5 });
  assert.equal(accModal.formPlan.isModalVamp, true);
  assert.equal(accModal.formPlan.cadentialVCount, 0);
  const dorianPcs = new Set([2, 4, 5, 7, 9, 11, 0]);
  const modalBassOnsets = accModal.events.filter((e) => e.inst === 'bass' && e.k === 'on' && e.art !== 'ghost');
  for (const b of modalBassOnsets) {
    assert.ok(dorianPcs.has(mod12(b.n)), `Modal vamp bass note MIDI ${b.n} (pc ${mod12(b.n)}) stepped outside D Dorian!`);
  }
});

test('Phase 1: PartnerV2 odd/compound/multi-tempo timing, false starts, interruption recall, displaced echo & guitar fallback', () => {
  // 1. Exact timing on 7/8 with mid-chart tempo jump (100 -> 140 BPM)
  const oddChart = makeDirectChart({
    tonic: 'E', mode: 'minor', style: 'jazz', tempo: 100, meter: [7, 8],
    bars: [
      { root: 'E', q: 'm7', tempo: 100 },
      { root: 'A', q: '7', tempo: 100 },
      { root: 'D', q: 'maj7', tempo: 140 },
      { root: 'B', q: '7', tempo: 140 },
    ],
  });
  const partnerOdd = new PartnerV2({ style: 'jazz', seed: 3 });
  const decOdd = partnerOdd.decideTurn({
    chart: oddChart,
    turnStartBeat: oddChart.bars[2].globalBeat, // Beat 14 (start of 140 BPM section!)
    turnBeats: 14,
    turnIdx: 0,
    forceIntent: 'contrast',
  });
  assert.ok(decOdd.notes.length >= 2, 'Partner should emit notes on 7/8 tempo-step chart');
  for (const n of decOdd.notes) {
    const bar = oddChart.bars.find((b) => n.globalBeat >= b.globalBeat - 1e-4 && n.globalBeat < b.globalBeat + b.beatsPerBar);
    const expected = bar.tStart + (n.globalBeat - bar.globalBeat) * bar.spb;
    // Allow up to 95 ms for authentic jazz swing + soloist layback while catching any tempo/meter barline drift
    assert.ok(Math.abs(n.t - expected) <= 0.095, `Expected Partner note time near ${expected.toFixed(3)}s, got ${n.t}s`);
  }

  // 2. False start + Interruption -> Deferred recall + Playful displaced echo + Input-off honesty
  const chart = makePhase24Chart();
  const partner = new PartnerV2({ style: 'jazz', seed: 9 });
  const mir = createMirBus({ tempo: 120, beatsPerBar: 4 });

  // Input-off honesty
  const openTurn = partner.decideTurn({ chart, mirBus: mir, turnStartBeat: 0, turnBeats: 4, turnIdx: 0 });
  assert.equal(openTurn.heard.hasPhrase, false);
  assert.ok(!openTurn.reason.toLowerCase().includes('your '));

  // False start (1 short pickup note)
  const fsPhrase = {
    id: 101,
    startBeat: 4.5,
    endBeat: 4.75,
    spanBeats: 0.5,
    registerCentroid: 69,
    onsetDensity: 0.125,
    endedCleanly: true,
    notes: [{ midi: 69, startBeat: 4.5, durBeats: 0.25, vel: 0.65 }],
  };
  const fsTurn = partner.decideTurn({ chart, turnStartBeat: 8, turnBeats: 4, turnIdx: 1, userPhrase: fsPhrase });
  assert.equal(fsTurn.isFalseStart, true);
  assert.equal(fsTurn.intent, 'complement');
  assert.ok(fsTurn.notes.length >= 1 && fsTurn.notes.length <= 2, `False start expects gentle 1-2 note reply, got ${fsTurn.notes.length}`);

  // Playful displaced echo
  const motif = {
    id: 102,
    startBeat: 12.0,
    endBeat: 13.8,
    spanBeats: 1.8,
    registerCentroid: 70,
    onsetDensity: 0.5,
    endedCleanly: true,
    notes: [
      { midi: 69, startBeat: 12.0, durBeats: 0.45, vel: 0.78 },
      { midi: 72, startBeat: 12.5, durBeats: 0.45, vel: 0.80 },
      { midi: 74, startBeat: 13.0, durBeats: 0.75, vel: 0.82 },
    ],
  };
  const dispTurn = partner.decideTurn({
    chart, turnStartBeat: 16, turnBeats: 4, turnIdx: 2, userPhrase: motif, forceIntent: 'displaced-echo',
  });
  assert.equal(dispTurn.displaced, true);
  assert.ok(dispTurn.notes.length >= 2);
  assert.ok(dispTurn.notes.every((n) => n.globalBeat < 16 + 3.65), 'Displaced echo must still yield before barline');

  // Interruption across barline -> listen + deferredSaved -> next turn recalls motif!
  const listenTurn = partner.decideTurn({
    chart,
    turnStartBeat: 20,
    turnBeats: 4,
    turnIdx: 3,
    userPhrase: motif,
    liveOverride: { playerActive: true, playingThroughBoundary: true, recentDensity: 0.8, recentRegisterCentroid: 70 },
  });
  assert.equal(listenTurn.intent, 'listen');
  assert.equal(listenTurn.notes.length, 0);
  assert.equal(listenTurn.deferredSaved, true);

  const recallTurn = partner.decideTurn({
    chart,
    turnStartBeat: 24,
    turnBeats: 4,
    turnIdx: 4,
    userPhrase: motif,
    liveOverride: { playerActive: false, playingThroughBoundary: false, recentDensity: 0.3, recentRegisterCentroid: 70 },
  });
  assert.equal(recallTurn.recalledDeferred, true);
  assert.equal(recallTurn.intent, 'develop');
  assert.ok(recallTurn.notes.length >= 2);

  // 3. Next-span guide-tone resolution (C13 Bb -> Fmaj9 A)
  const boundaryNotes = retargetNotesToChart(
    [
      { beatOffset: 3.5, durBeats: 0.5, midiHint: 70 },
      { beatOffset: 4.0, durBeats: 1.0, midiHint: 69 },
    ],
    chart,
    4.0,
    { targetRange: [54, 78], targetCentroid: 69 },
  );
  assert.equal(mod12(boundaryNotes[0].midi), 10, `Expected Bb anticipation at C13 boundary, got ${boundaryNotes[0].midi}`);
  assert.equal(mod12(boundaryNotes[1].midi), 9, `Expected half-step resolution onto A on Fmaj9 downbeat, got ${boundaryNotes[1].midi}`);

  // 4. Live IntervalBandV2.arrange foreground integration + metal guitar-lead fallback
  const { B, V2 } = loadStack();
  V2.resetPartner();
  const fgSong = {
    id: 'fg-trade',
    title: 'FG Trade',
    key: { tonic: 'F', mode: 'major' },
    style: 'jazz',
    meter: '4/4',
    tempo: 120,
    seed: 13,
    band: B.defaultBand('jazz'),
    sections: [{
      id: 's1', name: 'A', bars: 4, energy: 3,
      chords: [[{ root: 2, q: 'm9' }], [{ root: 7, q: '13' }], [{ root: 0, q: 'maj9' }], [{ root: 9, q: '7' }]],
    }],
  };
  const arrFg = B.mods.arranger.arrange(fgSong, {
    engine: 'v2',
    foreground: [
      { beat: 0.5, dur: 0.5, midi: 65 },
      { beat: 1.25, dur: 0.5, midi: 69 },
      { beat: 2.0, dur: 1.0, midi: 72 },
    ],
    ensemble: { jam: { choice: { mode: 'trade', turn: 2 } }, pass: 0 },
  });
  assert.ok(arrFg.brain?.v2?.partner?.noteCount > 0, 'Foreground events must drive Partner v2 replies when MIR is idle');

  const metalSong = {
    id: 'metal-partner',
    title: 'Metal Partner',
    key: { tonic: 'E', mode: 'minor' },
    style: 'metal',
    meter: '4/4',
    tempo: 132,
    seed: 15,
    band: B.defaultBand('metal'),
    sections: [{
      id: 's1', name: 'Riff', bars: 4, energy: 4,
      chords: [[{ root: 0, q: '5' }], [{ root: 1, q: '5' }], [{ root: 0, q: '5' }], [{ root: 7, q: '5' }]],
    }],
  };
  metalSong.band.keys.on = false;
  const arrMetalTrade = B.mods.arranger.arrange(metalSong, {
    engine: 'v2',
    foreground: [
      { beat: 0.5, dur: 0.5, midi: 64 },
      { beat: 1.0, dur: 0.5, midi: 67 },
      { beat: 1.75, dur: 0.75, midi: 71 },
    ],
    ensemble: { jam: { choice: { mode: 'trade', turn: 2 } }, pass: 0 },
  });
  assert.equal(arrMetalTrade.brain?.v2?.partner?.partnerInst, 'gtr2', 'Metal trade should route Partner v2 onto dedicated gtr2 lead channel when keys are off');
  assert.ok(arrMetalTrade.events.some((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.s >= 3), 'Expected gtr2 lead reply plucks on strings 3-5');
});

test('Phase 1: 32-bar A-A\'-B-A\'\' form plan, practiceSteady mode & Metal lead-space opening', () => {
  // 32-bar A (0-7) - A' (8-15) - B (16-23) - A'' (24-31)
  const bars32 = [];
  const pushA = (si, name) => {
    for (let i = 0; i < 4; i++) {
      bars32.push({ root: 'D', q: 'm7', si, secName: name });
      bars32.push({ root: 'G', q: '7', si, secName: name });
    }
  };
  const pushB = (si, name) => {
    for (let i = 0; i < 4; i++) {
      bars32.push({ root: 'Eb', q: 'maj7', si, secName: name });
      bars32.push({ root: 'Ab', q: '7', si, secName: name });
    }
  };
  pushA(0, 'A');
  pushA(1, 'A2');
  pushB(2, 'B');
  pushA(3, 'A3');

  const formChart = makeDirectChart({ tonic: 'C', mode: 'major', style: 'jazz', tempo: 120, bars: bars32, secSize: 8 });
  const formPlan = analyzeHarmonicArc(formChart);
  assert.equal(formPlan.summary.hasReturn, true, '32-bar A-A\'-B-A\'\' form must detect return');
  assert.equal(formPlan.bars[0].baseRole, 'establish');
  assert.equal(formPlan.bars[8].baseRole, 'develop');
  assert.equal(formPlan.bars[16].baseRole, 'contrast');
  assert.equal(formPlan.bars[24].baseRole, 'return');

  const steadyRes = arrangeVocab(formChart, { style: 'jazz', seed: 31, practiceSteady: true });
  assert.equal(steadyRes.formPlan.practiceSteady, true);
  // Steady mode skips ghost skip-pickups in non-turnaround bars 0..2
  const earlyGhostBass = steadyRes.events.filter((e) => e.inst === 'bass' && e.art === 'ghost' && e.t < 6.0);
  assert.equal(earlyGhostBass.length, 0, 'practiceSteady should keep non-turnaround walking bass clear of surprise skip pickups');

  // Metal lead-space test: human extends a high lead across bars 3-4 on prog70s
  const progChart = makeDirectChart({
    tonic: 'E', mode: 'minor', style: 'prog70s', tempo: 120, meter: [4, 4],
    bars: [
      { root: 'E', q: 'm7' },
      { root: 'C', q: 'maj7' },
      { root: 'D', q: '5' },
      { root: 'B', q: 'm7' },
    ],
  });
  const extendedLead = [
    { globalBeat: 8.0, dur: 1.5, midi: 74 },
    { globalBeat: 10.0, dur: 1.8, midi: 76 },
    { globalBeat: 12.25, dur: 1.5, midi: 79 },
    { globalBeat: 14.0, dur: 1.5, midi: 76 },
  ];
  const progDry = arrangeMetal(progChart, { substyle: 'prog70s', seed: 8 });
  const progLead = arrangeMetal(progChart, { substyle: 'prog70s', seed: 8, playerEvents: extendedLead });
  const dryGtr2B34 = progDry.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t >= 4.0).length;
  const leadGtr2B34 = progLead.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t >= 4.0).length;
  const unisonDownbeatBar4 = progLead.events.some((e) => (e.inst === 'gtr' || e.inst === 'gtr2') && e.k === 'pluck' && Math.abs(e.t - 6.0) < 0.04);
  assert.ok(leadGtr2B34 < dryGtr2B34, `gtr2 must open space behind extended metal lead (dry=${dryGtr2B34}, adapted=${leadGtr2B34})`);
  assert.equal(unisonDownbeatBar4, true, 'Metal unison downbeat arrival at bar 4 beat 0 must stay unmistakable');
});
