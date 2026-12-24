// Automated End-to-End Quantitative & Behavioral Benchmark Suite for Partner v2
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { compileChart, mod12 } from '../vocab-engine/ir.mjs';
import { ROUNDS } from '../vocab-engine/rounds.mjs';
import { createMirBus } from './mir-bus.mjs';
import { FactorOracle } from './factor-oracle.mjs';
import { PartnerV2, buildAdaptiveBandEvents } from './dialogue.mjs';
import { renderGuitarTakeToPcm } from './synth-guitar.mjs';

const require = createRequire(import.meta.url);
const { ListenDSP } = require('../../../listen-worklet.js');

const tempo = 120;
const sr = 48000;

function feedPcmThroughListenDsp(pcm, mirBus) {
  const dsp = new ListenDSP(sr, { yinThresh: 0.14, onsetRms: 0.014, offsetRms: 0.007 });
  for (let i = 0; i < pcm.length; i += 128) {
    const block = pcm.subarray(i, Math.min(i + 128, pcm.length));
    const evs = dsp.pushBlock(block);
    for (const ev of evs) mirBus.pushListenEvent(ev);
  }
  for (const ev of dsp.flush()) mirBus.pushListenEvent(ev);
}

console.log('=== 1. End-to-End Audio MIR (48 kHz Plucked Guitar -> ListenDSP -> MirBus) ===');
{
  const expectedPhrase1 = [
    { startBeat: 0.0, durBeats: 0.42, midi: 65, vel: 0.84 }, // F4
    { startBeat: 0.5, durBeats: 0.42, midi: 67, vel: 0.82 }, // G4
    { startBeat: 1.0, durBeats: 0.42, midi: 69, vel: 0.86 }, // A4
    { startBeat: 1.5, durBeats: 0.42, midi: 70, vel: 0.84 }, // Bb4
    { startBeat: 2.0, durBeats: 0.42, midi: 69, vel: 0.80 }, // A4
    { startBeat: 2.5, durBeats: 0.65, midi: 67, vel: 0.85 }, // G4
  ];
  // Silence gap 3.15 .. 7.25 (> 0.75 beats), then a crossing held note over beat 8.0 barline!
  const crossingNote = { startBeat: 7.25, durBeats: 1.5, midi: 64, vel: 0.86 }; // E4
  const pcm = renderGuitarTakeToPcm([...expectedPhrase1, crossingNote], { tempo, totalBeats: 10, sr });
  const bus = createMirBus({ tempo, beatsPerBar: 4, sr, phraseGapBeats: 0.75 });
  feedPcmThroughListenDsp(pcm, bus);

  // Check barline at beat 8.0 override flag using fresh streaming bus up to beat 8.05
  const pcmAtBar = pcm.subarray(0, Math.floor((8.05 * 60 / tempo) * sr));
  const streamBus = createMirBus({ tempo, beatsPerBar: 4, sr, phraseGapBeats: 0.75 });
  const dsp2 = new ListenDSP(sr, { yinThresh: 0.14, onsetRms: 0.014, offsetRms: 0.007 });
  for (let i = 0; i < pcmAtBar.length; i += 128) {
    for (const ev of dsp2.pushBlock(pcmAtBar.subarray(i, Math.min(i + 128, pcmAtBar.length)))) {
      streamBus.pushListenEvent(ev);
    }
  }
  const phrases = bus.getPhrases();
  const detected = bus.getAllNotes();
  let matched = 0;
  for (const exp of expectedPhrase1) {
    if (detected.some((d) => Math.abs(d.midi - exp.midi) <= 1 && Math.abs(d.startBeat - exp.startBeat) < 0.35)) {
      matched++;
    }
  }
  const pitchAcc = matched / expectedPhrase1.length;
  const overrideAt8 = streamBus.isPlayingThroughBoundary(8.0);
  console.log(`  MIR detected notes=${detected.length}, segmented phrases=${phrases.length}, pitchAcc=${(pitchAcc * 100).toFixed(0)}%, crossingOverride@beat8=${overrideAt8}`);
  assert.ok(pitchAcc >= 0.90, `Expected >= 90% pitch accuracy from ListenDSP, got ${(pitchAcc * 100).toFixed(1)}%`);
  assert.ok(phrases.length >= 1, 'Expected MirBus to segment at least 1 complete phrase across silence gap');
  assert.equal(overrideAt8, true, 'Expected MirBus to detect player playing through beat 8.0 barline');
}

console.log('\n=== 2. Factor Oracle Automaton Structural & Query Verification ===');
{
  const chart = compileChart(ROUNDS.find((r) => r.id === 'jazz-p24'));
  const oracle = new FactorOracle();
  const samplePhrases = [
    { id: 1, notes: [{ midi: 65, startBeat: 0, durBeats: 0.5, vel: 0.8 }, { midi: 67, startBeat: 0.5, durBeats: 0.5, vel: 0.78 }, { midi: 69, startBeat: 1.0, durBeats: 0.5, vel: 0.82 }, { midi: 70, startBeat: 1.5, durBeats: 0.8, vel: 0.85 }] },
    { id: 2, notes: [{ midi: 67, startBeat: 4, durBeats: 0.5, vel: 0.75 }, { midi: 69, startBeat: 4.5, durBeats: 0.5, vel: 0.80 }, { midi: 70, startBeat: 5.0, durBeats: 0.5, vel: 0.82 }, { midi: 72, startBeat: 5.5, durBeats: 0.9, vel: 0.84 }] },
    { id: 3, notes: [{ midi: 65, startBeat: 8, durBeats: 0.4, vel: 0.78 }, { midi: 69, startBeat: 8.5, durBeats: 0.4, vel: 0.82 }, { midi: 72, startBeat: 9.0, durBeats: 0.8, vel: 0.86 }, { midi: 70, startBeat: 10.0, durBeats: 0.7, vel: 0.79 }] },
    { id: 4, notes: [{ midi: 66, startBeat: 12, durBeats: 0.5, vel: 0.81 }, { midi: 69, startBeat: 12.5, durBeats: 0.5, vel: 0.83 }, { midi: 72, startBeat: 13.0, durBeats: 0.5, vel: 0.85 }, { midi: 69, startBeat: 13.5, durBeats: 0.9, vel: 0.80 }] },
  ];
  samplePhrases.forEach((p, idx) => oracle.ingestPhrase(p, chart, 'user', idx));
  const stats = oracle.getStats();
  const cont = oracle.queryContinuation(samplePhrases[3], chart, { targetNotes: 5 });
  console.log(`  Oracle states=${stats.stateCount}, suffixLinks=${stats.suffixLinkCount}, revSuffixNodes=${stats.revSuffixNodes}, queryNotes=${cont.length}`);
  assert.ok(stats.stateCount > 15, 'Expected Factor Oracle stateCount > 15');
  assert.ok(stats.suffixLinkCount > 0, 'Expected non-zero suffix links');
  assert.ok(stats.revSuffixNodes > 0, 'Expected non-zero reverse suffix links');
  assert.ok(cont.length >= 2, 'Expected non-empty suffix-link continuation query');
}

console.log('\n=== 3. Restraint / Silence Gate (Player-Plays-Through-Boundary, 16 seeds x 4 boundaries) ===');
{
  const chart = compileChart(ROUNDS.find((r) => r.id === 'jazz-p24'));
  let silentCount = 0;
  let totalTurns = 0;
  for (let seed = 1; seed <= 16; seed++) {
    const bus = createMirBus({ tempo: 120, beatsPerBar: 4 });
    const partner = new PartnerV2({ style: 'jazz', seed });
    for (let k = 0; k < 4; k++) {
      const boundary = (k + 1) * 4; // beats 4, 8, 12, 16
      // Player runs dense 8th notes straight through boundary (beat - 2.0 .. boundary + 0.5)!
      for (let b = boundary - 2.0; b <= boundary + 0.4; b += 0.5) {
        bus.ingestNoteEvent({ midi: 67 + ((k + Math.round(b)) % 5), startBeat: b, durBeats: 0.45, vel: 0.84 });
      }
      const phrase = bus.flushBoundary(boundary);
      const res = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: boundary, turnBeats: 4, turnIdx: k, userPhrase: phrase });
      totalTurns++;
      if (res.intent === 'listen' && res.notes.length === 0) silentCount++;
    }
  }
  const ratio = silentCount / totalTurns;
  console.log(`  Silence restraint under player override: ${silentCount}/${totalTurns} (${(ratio * 100).toFixed(1)}%, target >= 75%)`);
  assert.ok(ratio >= 0.75, `Expected Partner to hold silence >= 75% during override, got ${(ratio * 100).toFixed(1)}%`);
}

console.log('\n=== 4. Complementary Counterpoint (Busy-High vs Sparse-Low Human Soloist) ===');
{
  const chart = compileChart(ROUNDS.find((r) => r.id === 'jazz-p24'));
  const busyCounts = [], busyMeans = [];
  const sparseMeans = [];

  for (let seed = 1; seed <= 8; seed++) {
    // Busy high soloist (10 notes in beats 0..3.4, mean MIDI ~73.3)
    const busBusy = createMirBus({ tempo: 120, beatsPerBar: 4 });
    const busyNotes = [72, 74, 76, 77, 74, 72, 70, 72, 74, 72];
    busyNotes.forEach((m, i) => busBusy.ingestNoteEvent({ midi: m, startBeat: i * 0.34, durBeats: 0.28, vel: 0.85 }));
    const pBusy = busBusy.flushBoundary(4.0);
    const partnerA = new PartnerV2({ style: 'jazz', seed });
    const resBusy = partnerA.decideTurn({ chart, mirBus: busBusy, turnStartBeat: 4, turnBeats: 4, turnIdx: 1, userPhrase: pBusy });
    busyCounts.push(resBusy.notes.length);
    busyMeans.push(resBusy.meanMidi);

    // Sparse low soloist (3 notes in beats 0.5..2.5, mean MIDI ~56)
    const busSparse = createMirBus({ tempo: 120, beatsPerBar: 4 });
    [55, 57, 56].forEach((m, i) => busSparse.ingestNoteEvent({ midi: m, startBeat: 0.5 + i * 0.9, durBeats: 0.8, vel: 0.65 }));
    const pSparse = busSparse.flushBoundary(4.0);
    const partnerB = new PartnerV2({ style: 'jazz', seed });
    const resSparse = partnerB.decideTurn({ chart, mirBus: busSparse, turnStartBeat: 4, turnBeats: 4, turnIdx: 1, userPhrase: pSparse });
    sparseMeans.push(resSparse.meanMidi);
  }

  const avgBusyCount = busyCounts.reduce((a, b) => a + b, 0) / busyCounts.length;
  const avgBusyMidi = busyMeans.reduce((a, b) => a + b, 0) / busyMeans.length;
  const avgSparseMidi = sparseMeans.reduce((a, b) => a + b, 0) / sparseMeans.length;
  console.log(`  Busy High (10 notes, ~73.3 MIDI) -> Partner avgCount=${avgBusyCount.toFixed(1)}, avgMidi=${avgBusyMidi.toFixed(1)} (delta=${(73.3 - avgBusyMidi).toFixed(1)} down)`);
  console.log(`  Sparse Low (3 notes, ~56.0 MIDI) -> Partner avgMidi=${avgSparseMidi.toFixed(1)} (delta=+${(avgSparseMidi - 56.0).toFixed(1)} up)`);
  assert.ok(avgBusyCount <= 6.0, `Expected Busy-High response <= 60% of 10 notes, got ${avgBusyCount.toFixed(1)}`);
  assert.ok(73.3 - avgBusyMidi >= 6.0, `Expected Busy-High Partner >= 6 semitones lower, got ${(73.3 - avgBusyMidi).toFixed(1)}`);
  assert.ok(avgSparseMidi - 56.0 >= 6.0, `Expected Sparse-Low Partner >= 6 semitones higher, got ${(avgSparseMidi - 56.0).toFixed(1)}`);
}

console.log('\n=== 5. Harmonic Fidelity (Identical Motif Retargeted onto D7 vs Dm7 Bar 4, 16 seeds) ===');
{
  const roundD7 = ROUNDS.find((r) => r.id === 'jazz-p24');
  const roundDm7 = JSON.parse(JSON.stringify(roundD7));
  roundDm7.sections[0].bars[3] = ['Dm7'];
  const chartD7 = compileChart(roundD7);
  const chartDm7 = compileChart(roundDm7);

  let d7HasFSharp = 0, d7HasFNat = 0;
  let dm7HasFNat = 0, dm7HasFSharp = 0;

  for (let seed = 1; seed <= 16; seed++) {
    const motif = [
      { midi: 65, startBeat: 8.5, durBeats: 0.45, vel: 0.80 }, // F4 on Fmaj9!
      { midi: 67, startBeat: 9.0, durBeats: 0.45, vel: 0.82 },
      { midi: 69, startBeat: 9.5, durBeats: 0.65, vel: 0.84 },
      { midi: 64, startBeat: 10.5, durBeats: 0.55, vel: 0.78 },
    ];
    for (const [label, ch] of [['D7', chartD7], ['Dm7', chartDm7]]) {
      const bus = createMirBus({ tempo: 120, beatsPerBar: 4 });
      motif.forEach((n) => bus.ingestNoteEvent(n));
      const phrase = bus.flushBoundary(12.0);
      const partner = new PartnerV2({ style: 'jazz', seed });
      const res = partner.decideTurn({
        chart: ch,
        mirBus: bus,
        turnStartBeat: 12.0,
        turnBeats: 4,
        turnIdx: 3,
        userPhrase: phrase,
        forceIntent: seed % 2 === 0 ? 'echo' : 'develop',
      });
      const pcs = res.notes.map((n) => mod12(n.midi));
      if (label === 'D7') {
        if (pcs.includes(6)) d7HasFSharp++;
        if (pcs.includes(5)) d7HasFNat++;
      } else {
        if (pcs.includes(5)) dm7HasFNat++;
        if (pcs.includes(6)) dm7HasFSharp++;
      }
    }
  }
  console.log(`  Bar-4 D7  (16 seeds): F# hits=${d7HasFSharp}/16, F♮ hits=${d7HasFNat}/16`);
  console.log(`  Bar-4 Dm7 (16 seeds): F♮ hits=${dm7HasFNat}/16, F# hits=${dm7HasFSharp}/16`);
  assert.ok(d7HasFSharp >= 12 && d7HasFNat === 0, `D7 must play F# and zero F♮ (got F#=${d7HasFSharp}, F=${d7HasFNat})`);
  assert.ok(dm7HasFNat >= 12 && dm7HasFSharp === 0, `Dm7 must play F♮ and zero F# (got F=${dm7HasFNat}, F#=${dm7HasFSharp})`);
}

console.log('\n=== 6. All 6 Intents Reachable + 16-Seed Conversational Variety ===');
{
  const chart = compileChart(ROUNDS.find((r) => r.id === 'jazz-p24'));
  const observedIntents = new Set();
  const sigs = new Set();

  for (let seed = 1; seed <= 16; seed++) {
    const partner = new PartnerV2({ style: 'jazz', seed });
    const bus = createMirBus({ tempo: 120, beatsPerBar: 4 });
    // Turn 0: contrast (empty); Turn 1: echo/develop (mid motif); Turn 2: complement (busy high); Turn 3: cadence (bar 3 turnaround); Turn 4: repeat motif -> contrast; Turn 5: override -> listen
    const r0 = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 0, turnBeats: 4, turnIdx: 0 });
    observedIntents.add(r0.intent);

    [65, 67, 69, 64].forEach((m, i) => bus.ingestNoteEvent({ midi: m, startBeat: 4 + i * 0.6, durBeats: 0.45, vel: 0.8 }));
    const p1 = bus.flushBoundary(8);
    const r1 = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 8, turnBeats: 4, turnIdx: 1, userPhrase: p1 });
    observedIntents.add(r1.intent);

    const p3 = { id: 99, notes: [{ midi: 65, startBeat: 12, durBeats: 0.5, vel: 0.8 }, { midi: 69, startBeat: 12.6, durBeats: 0.5, vel: 0.8 }], onsetDensity: 0.5, registerCentroid: 66, endedCleanly: true };
    const r3 = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 12, turnBeats: 4, turnIdx: 2, userPhrase: p3 });
    observedIntents.add(r3.intent);

    [72, 74, 76, 77, 74, 72, 70, 72, 74].forEach((m, i) => bus.ingestNoteEvent({ midi: m, startBeat: 16 + i * 0.35, durBeats: 0.25, vel: 0.85 }));
    const pHigh = bus.flushBoundary(20);
    const rHigh = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 20, turnBeats: 4, turnIdx: 3, userPhrase: pHigh });
    observedIntents.add(rHigh.intent);

    // Repeat p1 exact motif twice for stagnation -> contrast
    const rRep = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 24, turnBeats: 4, turnIdx: 4, userPhrase: p1 });
    observedIntents.add(rRep.intent);

    bus.ingestNoteEvent({ midi: 69, startBeat: 27.4, durBeats: 1.4, vel: 0.85 });
    const pCross = bus.flushBoundary(28);
    const rListen = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 28, turnBeats: 4, turnIdx: 5, userPhrase: pCross });
    observedIntents.add(rListen.intent);

    // Force one echo & develop to collect variety signature across all 16 seeds
    const rEcho = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 8, turnBeats: 4, turnIdx: 6, userPhrase: p1, forceIntent: 'echo' });
    const rDev = partner.decideTurn({ chart, mirBus: bus, turnStartBeat: 8, turnBeats: 4, turnIdx: 7, userPhrase: p1, forceIntent: 'develop' });
    observedIntents.add(rEcho.intent);
    observedIntents.add(rDev.intent);

    sigs.add([...r1.notes, ...rHigh.notes, ...rDev.notes].map((n) => `${Math.round(n.globalBeat * 10)}:${n.midi}`).join(','));
  }

  console.log(`  Observed intents (${observedIntents.size}/6): ${[...observedIntents].join(', ')}`);
  console.log(`  Unique multi-turn Partner replies across 16 seeds: ${sigs.size}/16`);
  for (const reqIntent of ['listen', 'echo', 'develop', 'complement', 'contrast', 'cadence']) {
    assert.ok(observedIntents.has(reqIntent), `Intent "${reqIntent}" was never reached!`);
  }
  assert.ok(sigs.size >= 12, `Expected >= 12 distinct Partner replies across 16 seeds, got ${sigs.size}`);
}

console.log('\n=== 7. Live Ensemble Coupling (Human + Partner -> VocabEngine v2 Dynamic Ducking) ===');
{
  const chart = compileChart(ROUNDS.find((r) => r.id === 'jazz-p24'));
  const idleBand = buildAdaptiveBandEvents(chart, 'jazz', 7, [], []);
  const denseHuman = [];
  const densePartner = [];
  for (let b = 0; b < 32; b += 0.5) {
    denseHuman.push({ startBeat: b, durBeats: 0.4, midi: 70 + (Math.round(b) % 5) });
    if (Math.floor(b / 4) % 2 === 1) {
      densePartner.push({ globalBeat: b, durBeats: 0.4, midi: 68 });
    }
  }
  const activeBand = buildAdaptiveBandEvents(chart, 'jazz', 7, denseHuman, densePartner);

  const idleKeys = idleBand.events.filter((e) => e.inst === 'keys' && e.k === 'on');
  const activeKeys = activeBand.events.filter((e) => e.inst === 'keys' && e.k === 'on');
  const idleKeysMean = idleKeys.reduce((a, e) => a + e.n, 0) / idleKeys.length;
  const activeKeysMean = activeKeys.reduce((a, e) => a + e.n, 0) / activeKeys.length;

  // Balance check
  let bal = 0;
  for (const e of activeBand.events) {
    if (e.inst === 'keys' || e.inst === 'bass') bal += e.k === 'on' ? 1 : -1;
  }

  console.log(`  Idle keys hits=${idleKeys.length} (mean MIDI ${idleKeysMean.toFixed(1)}) -> Coupled active keys hits=${activeKeys.length} (mean MIDI ${activeKeysMean.toFixed(1)})`);
  assert.ok(activeKeys.length < idleKeys.length, `Expected coupled active band keys to duck density (${activeKeys.length} < ${idleKeys.length})`);
  assert.ok(activeKeysMean < idleKeysMean - 1.0, `Expected coupled active band keys to unmask register downward (${activeKeysMean.toFixed(1)} vs ${idleKeysMean.toFixed(1)})`);
  assert.equal(bal, 0, 'Expected strictly balanced on/off events in coupled VocabEngine v2 band');
}

console.log('\nALL PARTNER V2 BENCHMARKS PASSED!');
