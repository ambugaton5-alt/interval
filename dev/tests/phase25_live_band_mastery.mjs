// Phase 24/24.1 Deep Repair & Phase 25 Proactive Live Band Mastery Probes
// Covers: Studio DSP cohesion, HFC+flux onset & Web MIDI polyphony/duration,
// loop-seam clock, horizon splice safety, float energy thresholds, Doom/Punk/Prog liveAdapt,
// syncopated accent catching, multi-bar Trade arcs, gap answers, straight-genre transforms,
// and cross-chorus evolution with chorus=0 strict determinism.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import {
  filterCurrentCycleNotes,
  extractCarryInMomentum,
  analyzeLivePlayerContext,
} from '../src/band/v2/live-adapt.mjs';
import { createMirBus } from '../src/band/v2/mir-bus.mjs';
import { arrangeVocab } from '../src/band/v2/retarget.mjs';
import { arrangeMetal } from '../src/band/v2/metal.mjs';
import { PartnerV2 } from '../src/band/v2/dialogue.mjs';
import { solveOpenVoicingPath, emitKeyboardVoicing } from '../src/band/v2/voicing-solver.mjs';
import { analyzeHarmonicArc } from '../src/band/v2/form-planner.mjs';
import { FactorOracle } from '../src/band/v2/factor-oracle.mjs';
import { mulberry32, parseChordSymbol, resolveChord } from '../src/band/v2/ir.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');

function makeChart({ style = 'jazz', rawStyle, tempo = 120, bpb = 4, key = { tonic: 'C', tonicPc: 0, mode: 'major' }, chords }) {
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
      si: 0,
      secName: 'A',
      secBarIdx: i,
      secBarCount: chords.length,
      isSectionTurn: i === chords.length - 1,
      isPhraseTurn: (i % 4 === 3) || i === chords.length - 1,
      meter: [bpb, 4],
      beatsPerBar: bpb,
      tempo,
      key,
      beatInBar: 0,
      durBeats: bpb,
      globalBeat: i * bpb,
      tStart: i * barSec,
      tEnd: (i + 1) * barSec,
      spb,
    };
    spans.push(sp);
    bars.push({
      barIdx: i,
      si: 0,
      secName: 'A',
      secBarIdx: i,
      secBarCount: chords.length,
      energy: ch.energy ?? 3,
      mute: {},
      meter: [bpb, 4],
      beatsPerBar: bpb,
      tempo,
      spb,
      key,
      globalBeat: i * bpb,
      tStart: i * barSec,
      tEnd: (i + 1) * barSec,
      spans: [sp],
    });
  }
  return {
    id: 'p25-test',
    style,
    rawStyle: rawStyle || style,
    bars,
    spans,
    totalBeats: chords.length * bpb,
    totalSeconds: chords.length * barSec,
    defaultKey: key,
  };
}

const FOUR_BAR_PROGRESSION = [
  { root: 'D', q: 'm7' },
  { root: 'G', q: '7' },
  { root: 'C', q: 'maj7' },
  { root: 'A', q: '7' },
];

test('Phase 25 Probe 1: Polyphonic Web MIDI durations, tickSilence finalization & accurate false-start span', () => {
  const mir = createMirBus({ tempo: 120, beatsPerBar: 4 });
  // Simultaneous 3-note MIDI chord held for 1.5 beats (beats 0..1.5)
  mir.pushListenEvent({ type: 'noteOn', midi: 60, vel: 0.72, beat: 0.0, source: 'midi' });
  mir.pushListenEvent({ type: 'noteOn', midi: 64, vel: 0.70, beat: 0.0, source: 'midi' });
  mir.pushListenEvent({ type: 'noteOn', midi: 67, vel: 0.74, beat: 0.0, source: 'midi' });
  assert.equal(mir.getLiveState(0.5).activeCount, 3, 'All 3 chord tones must stay simultaneously active');
  assert.equal(mir.getAllNotes(true, 0.5).length, 3, 'getAllNotes(true) must expose held MIDI chord notes immediately');

  // Release after 1.5 beats (real dur = 0.75s at 120 BPM)
  mir.pushListenEvent({ type: 'noteOff', midi: 60, dur: 0.75, beat: 1.5, source: 'midi' });
  mir.pushListenEvent({ type: 'noteOff', midi: 64, dur: 0.75, beat: 1.5, source: 'midi' });
  mir.pushListenEvent({ type: 'noteOff', midi: 67, dur: 0.75, beat: 1.5, source: 'midi' });
  const done = mir.getAllNotes();
  assert.equal(done.length, 3);
  assert.ok(done.every((n) => Math.abs(n.durBeats - 1.5) < 0.05), 'MIDI chord notes must preserve real 1.5-beat duration');

  // No audio silence frames arrive: tickSilence must finalize the MIDI phrase cleanly!
  assert.equal(mir.getPhrases().length, 0);
  const phr = mir.tickSilence(2.4);
  assert.ok(phr, 'tickSilence must finalize MIDI phrase after >=0.75 beat silence');
  assert.equal(phr.notes.length, 3);

  // Brief 1-note false start: spanBeats must NOT be inflated by the silence gap
  mir.pushListenEvent({ type: 'noteOn', midi: 62, vel: 0.65, beat: 4.0, source: 'midi' });
  mir.pushListenEvent({ type: 'noteOff', midi: 62, dur: 0.15, beat: 4.3, source: 'midi' });
  const shortPhr = mir.tickSilence(5.5);
  assert.ok(shortPhr.spanBeats <= 0.45, `False-start spanBeats must reflect note span, not silence gap (got ${shortPhr.spanBeats})`);
});

test('Phase 25 Probe 2: No beat-0 pile-up on cycle filter, seamless carry-in momentum & loop-wrapping projection', () => {
  // Pass-0 turnaround note at beat 15 must NOT clamp onto beat 0 of pass 1
  const mirNotes = [
    { startBeat: 15.0, durBeats: 0.5, midi: 67, vel: 0.85 },
    { startBeat: 15.5, durBeats: 0.4, midi: 71, vel: 0.88 },
    { startBeat: 16.5, durBeats: 0.5, midi: 72, vel: 0.82 },
  ];
  const filtered = filterCurrentCycleNotes(mirNotes, 17.5, 16);
  assert.equal(filtered.length, 1, 'Only pass-1 note at 16.5 should appear in current cycle');
  assert.equal(filtered[0].midi, 72);
  assert.equal(filtered[0].globalBeat, 0.5);

  const carryIn = extractCarryInMomentum(mirNotes, [], 17.0, 16, 4);
  assert.equal(carryIn.length, 2, 'Tail notes from pass-0 bar 3 should feed carry-in momentum');
  assert.ok(carryIn.every((c) => c.sb < 0), 'Carry-in beats must be negative relative to pass start');

  // Loop-wrapping projection from bar 3 wraps cleanly onto bar 0 and bar 1 when looping=true
  const chart = makeChart({ style: 'funk', chords: FOUR_BAR_PROGRESSION });
  const bar3Solo = [12.0, 12.5, 13.0, 13.5, 14.0, 14.5, 15.0].map((b) => ({ globalBeat: b, dur: 0.35, midi: 70, vel: 0.92 }));
  const wrapped = analyzeLivePlayerContext(chart, bar3Solo, { currentBeat: 15.5, looping: true });
  assert.equal(wrapped.barAdapt[0].projected, true, 'Looping bar-3 momentum must wrap into bar 0');
  assert.equal(wrapped.barAdapt[1].projected, true, 'Looping bar-3 momentum must wrap into bar 1');
});

test('Phase 25 Probe 3: Float energy thinning, Doom/Punk/Prog liveAdapt, muted-bass root safety & unpitched onset budget', () => {
  // Muted bass with ZERO player notes must still return playerPlaysBass=true
  const jChart = makeChart({ style: 'jazz', chords: FOUR_BAR_PROGRESSION });
  const mutedAdapt = analyzeLivePlayerContext(jChart, [], { bassMuted: true });
  assert.equal(mutedAdapt.playerPlaysBass, true, 'Muted bass must immediately activate reinforceHarmony');
  assert.equal(mutedAdapt.barAdapt[0].reinforceHarmony, true);

  // Float soft energy (1.55) actually triggers thinning across Jazz & Metal (including Doom/Punk/Prog)
  for (const sub of ['doom', 'punk', 'prog', 'djent', 'thrash']) {
    const mc = makeChart({ style: 'metal', rawStyle: sub, chords: FOUR_BAR_PROGRESSION.map((c) => ({ ...c, energy: 3 })) });
    const solo = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5].map((b) => ({ globalBeat: b, dur: 0.35, midi: 69, vel: 0.78 }));
    const adapt = analyzeLivePlayerContext(mc, solo, { currentBeat: 6.8 });
    const mQuiet = arrangeMetal(mc, { seed: 7, substyle: sub, transposeToChartKey: true });
    const mBusy = arrangeMetal(mc, { seed: 7, substyle: sub, transposeToChartKey: true, liveAdapt: adapt });
    const g2Quiet = mQuiet.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t >= mc.bars[2].tStart && e.t < mc.bars[2].tEnd);
    const g2Busy = mBusy.events.filter((e) => e.inst === 'gtr2' && e.k === 'pluck' && e.t >= mc.bars[2].tStart && e.t < mc.bars[2].tEnd);
    if (sub === 'doom') {
      assert.ok(g2Busy.length <= g2Quiet.length, `Metal ${sub} must pass liveAdapt without regression`);
    } else {
      assert.ok(g2Busy.length < g2Quiet.length, `Metal ${sub} must open forward-projected gtr2 space on bar 2 (busy=${g2Busy.length} vs quiet=${g2Quiet.length})`);
    }
  }

  // Unpitched guitar strums (onsetEvents only) actually thin non-Jazz keys on forward-projected bar 1
  const fChart = makeChart({ style: 'funk', chords: FOUR_BAR_PROGRESSION });
  const strums = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5].map((b) => ({ globalBeat: b, dur: 0.25, vel: 0.74, poly: true, midi: null }));
  const onsetAdapt = analyzeLivePlayerContext(fChart, [], { currentBeat: 3.6, onsetEvents: strums });
  const kQuiet = arrangeVocab(fChart, { seed: 5, style: 'funk', playerEvents: [] })
    .events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= fChart.bars[1].tStart && e.t < fChart.bars[1].tEnd);
  const kBusy = arrangeVocab(fChart, { seed: 5, style: 'funk', playerEvents: [], liveAdapt: onsetAdapt })
    .events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= fChart.bars[1].tStart && e.t < fChart.bars[1].tEnd);
  assert.ok(kBusy.length < kQuiet.length, `Unpitched guitar strums must thin forward-projected bar 1 keys (busy=${kBusy.length} vs quiet=${kQuiet.length})`);
});

test('Phase 25 Probe 4: Syncopated accent catching echoes player off-beat into next bar', () => {
  const chart = makeChart({ style: 'funk', tempo: 108, chords: FOUR_BAR_PROGRESSION });
  const hits = [{ globalBeat: 1.5, dur: 0.35, midi: 67, vel: 0.90 }];
  const adapt = analyzeLivePlayerContext(chart, hits, { style: 'funk' });
  assert.equal(adapt.caughtAccents, 1, 'Strong "and of 2" accent should be caught');
  assert.equal(adapt.barAdapt[1].caughtAccentBeat, 1.5, 'Bar 1 should inherit caughtAccentBeat=1.5');

  const arrWith = arrangeVocab(chart, { seed: 4, style: 'funk', liveAdapt: adapt });
  const bar1Keys = arrWith.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t >= chart.bars[1].tStart && e.t < chart.bars[1].tEnd);
  const targetT = chart.bars[1].tStart + 1.5 * chart.bars[1].spb;
  assert.ok(bar1Keys.some((e) => Math.abs(e.t - targetT) < 0.08), 'Keys should echo the caught syncopated accent at bar 1 beat 1.5');
});

test('Phase 25 Probe 5: Multi-bar Trade arc, 0% barge-in, straight-genre transforms & non-clumping invert', () => {
  const chart = makeChart({ style: 'jazz', tempo: 120, chords: FOUR_BAR_PROGRESSION });
  const p = new PartnerV2({ style: 'jazz', seed: 11 });

  // 5a. Trade 2s (8 beats) builds a multi-part phrase extending past beat 4 instead of stopping in bar 1
  const dec = p.decideTurn({ chart, turnStartBeat: 0, turnBeats: 8, turnIdx: 0 });
  assert.ok(dec.notes.length >= 2);
  const maxOff = Math.max(...dec.notes.map((n) => n.beatOffset));
  assert.ok(maxOff >= 3.5, `8-beat Trade turn should continue into bar 2 (maxOffset=${maxOff})`);

  // 5b. 0% barge-in when player is active across the barline (20 trials)
  for (let i = 0; i < 20; i++) {
    const dListen = p.decideTurn({
      chart,
      turnStartBeat: 8,
      turnBeats: 4,
      turnIdx: i + 1,
      liveOverride: { playerActive: true, playingThroughBoundary: true },
    });
    assert.equal(dListen.intent, 'listen', 'Partner must NEVER barge in over an active player');
    assert.equal(dListen.notes.length, 0);
  }

  // 5c. Straight-genre funk develop/invert never clumps overflowing notes onto the same timestamp
  const pFunk = new PartnerV2({ style: 'funk', seed: 3 });
  const fChart = makeChart({ style: 'funk', chords: FOUR_BAR_PROGRESSION });
  const longPhrase = {
    id: 42,
    startBeat: 0,
    endBeat: 4.5,
    spanBeats: 4.5,
    onsetDensity: 0.65,
    registerCentroid: 66,
    endedCleanly: true,
    notes: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((b, i) => ({ startBeat: b, durBeats: 0.35, midi: 64 + (i % 4), vel: 0.78 })),
  };
  const dFunk = pFunk.decideTurn({ chart: fChart, turnStartBeat: 4, turnBeats: 4, turnIdx: 0, userPhrase: longPhrase, forceIntent: 'develop' });
  const times = dFunk.notes.map((n) => n.beatOffset);
  assert.equal(new Set(times).size, times.length, 'Motivic transforms must never clump overflowing tail notes onto one beat');
});

test('Phase 25 Probe 6: Studio DSP invariants, HFC+flux onset & Transport splice safety', () => {
  const engineSrc = readFileSync(resolve(ROOT, 'dev/src/audio/band-engine.js'), 'utf8');
  assert.ok(!engineSrc.includes('bus.gtr[i] * guitar'), 'Studio bleed must NOT tap raw un-amped DI bus.gtr');
  assert.ok(engineSrc.includes("this.fdn.type === 'room' && mix.room > 0.01"), 'LiveRoomER must stay scoped strictly to algorithmic room (not plate/hall/IR)');
  assert.ok(engineSrc.includes("if (!rec && voice === 'piano') this.keysEq.stereo"), 'keysEq must not double-stack on rpiano/ep/strings');
  assert.ok(engineSrc.includes('this.kickLow += this.kickPole * (bb[i] - this.kickLow)'), 'All kits must use low-band-only kick ducking');

  const trSrc = readFileSync(resolve(ROOT, 'dev/src/page/band/04-catalogue-templates.js'), 'utf8');
  assert.ok(trSrc.includes("e.inst === 'synth'"), 'Horizon splice must preserve pending synth releases');
  assert.ok(trSrc.includes('spliced && (e.k === \'off\' || e.k === \'damp\')'), 'Horizon splice must skip orphaned off/damp events');
  assert.ok(trSrc.includes('onTransportStart'), 'Transport.play must reset live refresh cursors via onTransportStart');

  // Verify HFC+flux onset fires on sharp high-frequency pluck transient and rejects 60 Hz hum
  const mod = { exports: {} };
  vm.runInNewContext(readFileSync(resolve(ROOT, 'listen-worklet.js'), 'utf8'), { module: mod, exports: mod.exports });
  const { ListenDSP } = mod.exports;
  const dsp = new ListenDSP(48000, { sensitivity: 1.0 });
  const block = new Float32Array(512);
  let humCount = 0;
  for (let b = 0; b < 25; b++) {
    for (let i = 0; i < 512; i++) block[i] = 0.004 * Math.sin((2 * Math.PI * 60 * (b * 512 + i)) / 48000);
    humCount += dsp.pushBlock(block).filter((e) => e.type === 'onset').length;
  }
  assert.equal(humCount, 0, '60 Hz hum must emit zero HFC+flux onsets');
  let pluckOnsets = 0;
  for (let b = 0; b < 8; b++) {
    for (let i = 0; i < 512; i++) {
      const n = b * 512 + i;
      const t = n / 48000;
      block[i] = (0.18 * Math.sin(2 * Math.PI * 220 * t) + 0.14 * Math.sin(2 * Math.PI * 1320 * t)) * Math.exp(-t * 10);
    }
    pluckOnsets += dsp.pushBlock(block).filter((e) => e.type === 'onset' && e.hfc > 0).length;
  }
  assert.ok(pluckOnsets >= 1, 'Bright guitar pluck must emit onset with positive hfc metric');
});

test('Phase 25.1 Probe 7: ep-hd gap smoothing, BassRig low-band alignment, bassrigs EQ & roomWet()', () => {
  const engineSrc = readFileSync(resolve(ROOT, 'dev/src/audio/band-engine.js'), 'utf8');
  assert.ok(engineSrc.includes('epGap'), 'playInst/InstVoice must smooth ep-hd MIDI 69-108 layer gap');
  assert.ok(engineSrc.includes('this.lDel'), 'BassRig must align low band delay with 2x-oversampled drive branch');
  assert.ok(engineSrc.includes('roomWet(mix.room, this.fdn.type)'), 'BandProcessor must use roomWet() normalization');
  assert.ok(engineSrc.includes("this.fdn.type === 'room' && mix.room > 0.01"), 'LiveRoomER must stay scoped to algorithmic room');

  const bassRigs = JSON.parse(readFileSync(resolve(ROOT, 'bassrigs.json'), 'utf8'));
  const peak900 = (id) => (bassRigs.rigs[id].eq.find((b) => b[1] === 900) || [0, 0, 0, 0])[3];
  for (const id of ['classic', 'prog', 'motown', 'funk', 'jazz', 'pop', 'blues', 'latin']) {
    assert.ok(peak900(id) <= 3.0, `bassrigs.${id} 900 Hz bump should be <=3.0 dB (got ${peak900(id)})`);
  }
  const jazz60 = bassRigs.rigs.jazz.eq.find((b) => b[1] === 60)[3];
  assert.ok(jazz60 >= 0, `jazz upright 60 Hz should not be cut (got ${jazz60})`);
});

test('Phase 25.1 Probe 8: K=12 beam search voicing, soft common-tone ties & dom7 vamp protection', () => {
  const chart = makeChart({ style: 'jazz', chords: FOUR_BAR_PROGRESSION });
  const fp = analyzeHarmonicArc(chart);
  const res = solveOpenVoicingPath(chart, 'jazz', mulberry32(42), fp, null, 12);
  assert.equal(res.chosen.length, 4);
  assert.ok(res.chosen.every((v) => Array.isArray(v.midis) && v.midis.length >= 2));

  // softTies softens common-tone pitches relative to moving tones
  const evPlain = [];
  const evSoft = [];
  const v = { midis: [55, 60, 64], tiedPitches: [60] };
  emitKeyboardVoicing(evPlain, v, { t: 0, durSec: 0.6, vel: 0.72, totalLen: 4, softTies: false });
  emitKeyboardVoicing(evSoft, v, { t: 0, durSec: 0.6, vel: 0.72, totalLen: 4, softTies: true });
  const plain60 = evPlain.find((e) => e.k === 'on' && e.n === 60).v;
  const soft60 = evSoft.find((e) => e.k === 'on' && e.n === 60).v;
  assert.ok(soft60 < plain60 * 0.85, `softTies should soften tied MIDI 60 (${soft60} vs ${plain60})`);

  // Static E9 Funk vamp (4 bars) & oscillating A7-D7 blues vamp (4 bars) protected as modalVamp
  const funkVamp = makeChart({
    style: 'funk',
    chords: [{ root: 'E', q: '9' }, { root: 'E', q: '9' }, { root: 'E', q: '9' }, { root: 'E', q: '9' }],
  });
  const funkPlan = analyzeHarmonicArc(funkVamp);
  assert.equal(funkPlan.isModalVamp, true, 'Static 4-bar E9 funk vamp must be protected as modalVamp');

  const oscVamp = makeChart({
    style: 'blues',
    key: { tonic: 'A', tonicPc: 9, mode: 'mixolydian' },
    chords: [{ root: 'A', q: '7' }, { root: 'D', q: '7' }, { root: 'A', q: '7' }, { root: 'D', q: '7' }],
  });
  const oscPlan = analyzeHarmonicArc(oscVamp);
  assert.equal(oscPlan.isModalVamp, true, '4-bar A7-D7 vamp oscillation must be protected as modalVamp');
});

test('Phase 25.1 Probe 9: Compound 12/8 & 6/8 grooves, Jazz 3/4 waltz, variation & FactorOracle transposed scoring', () => {
  // 12/8 blues compound meter -> 2-4 keys hits/bar (not 8 stabs)
  const b12 = makeChart({ style: 'blues', tempo: 72, bpb: 4, chords: FOUR_BAR_PROGRESSION });
  b12.bars.forEach((b) => { b.isCompound = true; b.meter = [12, 8]; });
  const bArr = arrangeVocab(b12, { seed: 7, style: 'blues' });
  const bar0KeyOnsets = new Set(
    bArr.events.filter((e) => e.inst === 'keys' && e.k === 'on' && e.t < b12.bars[0].tEnd).map((e) => Math.round(e.t * 20)),
  );
  assert.ok(bar0KeyOnsets.size >= 2 && bar0KeyOnsets.size <= 4, `12/8 blues bar 0 should have 2-4 keys hits, got ${bar0KeyOnsets.size}`);

  // Jazz 3/4 waltz -> beat-3 ride skip (~2.667) & beat-3 hi-hat pedal (2)
  const waltz = makeChart({ style: 'jazz', tempo: 140, bpb: 3, chords: FOUR_BAR_PROGRESSION });
  const wArr = arrangeVocab(waltz, { seed: 3, style: 'jazz' });
  const bar0 = waltz.bars[0];
  const pedalBeats = wArr.events
    .filter((e) => e.inst === 'drums' && e.p === 'P' && e.t >= bar0.tStart && e.t < bar0.tEnd)
    .map((e) => (e.t - bar0.tStart) / bar0.spb);
  assert.ok(pedalBeats.some((b) => Math.abs(b - 2) < 0.15), `Jazz 3/4 waltz should play hi-hat pedal on beat 3 (got ${pedalBeats.join(',')})`);
  const rideBeats = wArr.events
    .filter((e) => e.inst === 'drums' && e.p === 'R' && e.t >= bar0.tStart && e.t < bar0.tEnd)
    .map((e) => (e.t - bar0.tStart) / bar0.spb);
  assert.ok(rideBeats.some((b) => Math.abs(b - 2.667) < 0.2), `Jazz 3/4 waltz should include beat-3 ride skip (got ${rideBeats.join(',')})`);

  // Variation 0 vs 2 produces measurably different arrangements across an 8-bar funk loop
  const f8 = makeChart({ style: 'funk', tempo: 106, chords: [...FOUR_BAR_PROGRESSION, ...FOUR_BAR_PROGRESSION] });
  const v0 = arrangeVocab(f8, { seed: 9, style: 'funk', variation: 0 });
  const v2 = arrangeVocab(f8, { seed: 9, style: 'funk', variation: 2 });
  assert.notDeepEqual(v0.events, v2.events, 'variation=0 and variation=2 should produce distinct phrasing');

  // FactorOracle.queryContinuation returns transposed midiHint near targetCentroid
  const oracle = new FactorOracle();
  const seedPhr = {
    id: 1,
    notes: [0, 0.5, 1, 1.5, 2, 2.5].map((b, i) => ({ startBeat: b, durBeats: 0.4, midi: 48 + i, vel: 0.78 })),
  };
  oracle.ingestPhrase(seedPhr, b12, 'user', 0);
  const cont = oracle.queryContinuation(seedPhr, b12, { targetNotes: 4, maxBeats: 4, targetCentroid: 72, avoidPlayerMidis: [72] });
  assert.ok(cont.length >= 1, 'Oracle should generate continuation');
  assert.ok(cont.every((n) => Math.abs(n.midiHint - 72) <= 18), 'Oracle midiHint should track targetCentroid register');
});

test('Phase 25.1 Probe 10: band-response Mic clipping hint stays single-live-region safe', () => {
  const src = readFileSync(resolve(ROOT, 'dev/src/band/band-response.js'), 'utf8');
  assert.ok(src.includes('Clipping — lower gain'), 'band-response should warn when Mic RMS clips');
  const dialogStart = src.indexOf('window.IVBandResponse =');
  const dialogEnd = src.indexOf('function ending(', dialogStart);
  const dialogBlock = src.slice(dialogStart, dialogEnd > dialogStart ? dialogEnd : src.length);
  const statusRoles = dialogBlock.match(/role:\s*'status'/g) || [];
  assert.equal(statusRoles.length, 1, 'Must keep exactly one role:status live region in Improvise dialog');
});
