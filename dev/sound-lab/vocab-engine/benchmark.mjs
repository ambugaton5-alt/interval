// Automated Quantitative Benchmark Suite for VocabEngine v2 vs Legacy Interval Baseline
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { compileChart, mod12 } from './ir.mjs';
import { arrangeVocab } from './retarget.mjs';
import { arrangeMetal } from './metal.mjs';
import { ROUNDS, buildPlayerTake, toBaselineSong } from './rounds.mjs';

function loadBaselineBand() {
  const sb = {
    window: {}, self: null, globalThis: null, navigator: {},
    document: { createElement: () => ({ style: {} }) },
    performance: { now: () => 0 },
    Blob: function () {}, URL: { createObjectURL: () => '' },
    addEventListener: () => {}, setTimeout, clearTimeout, setInterval, clearInterval,
    console, Math, JSON, Object, Array, Map, Set, Number, String, Boolean, Error, Promise, Float32Array, Int16Array, Uint8Array,
  };
  sb.window = sb; sb.self = sb; sb.globalThis = sb;
  vm.runInNewContext(fs.readFileSync('music-brain.js', 'utf8'), sb);
  vm.runInNewContext(fs.readFileSync('dev/src/page/blocks/09-iv-band.js', 'utf8'), sb);
  return sb.IntervalBand;
}

export function arrangeRoundVocab(round, seed = 7, playerEvents = []) {
  const chart = compileChart(round);
  if (round.style === 'metal') return arrangeMetal(chart, { seed, cycleLen: round.sections[0]?.polymeter?.cycleLen || 7 });
  return arrangeVocab(chart, {
    seed,
    style: round.style,
    playerEvents,
    includeGuitar: !!round.band.gtr?.on && round.band.gtr?.part !== 'none',
  });
}

function signature(events, inst, mode = 'full') {
  return events
    .filter((e) => e.inst === inst && (e.k === 'on' || e.k === 'hit' || e.k === 'pluck'))
    .map((e) => mode === 'pitch' ? (e.n ?? e.p) : `${Math.round(e.t * 100)}:${e.n ?? e.p}`)
    .join('|');
}

function checkEventInvariants(plan, label) {
  const keysOpen = new Map();
  let bassOpen = 0;
  for (const e of plan.events) {
    assert.ok(Number.isFinite(e.t) && e.t >= 0 && e.t <= plan.length + 0.05, `${label}: invalid timestamp ${e.t} / ${plan.length}`);
    if (e.inst === 'keys') {
      if (e.k === 'on') keysOpen.set(e.n, (keysOpen.get(e.n) || 0) + 1);
      else if (e.k === 'off') keysOpen.set(e.n, (keysOpen.get(e.n) || 0) - 1);
    } else if (e.inst === 'bass') {
      if (e.k === 'on') bassOpen++;
      else if (e.k === 'off') bassOpen--;
    }
  }
  for (const [note, count] of keysOpen) assert.equal(count, 0, `${label}: unbalanced keys note ${note} (${count})`);
  assert.equal(bassOpen, 0, `${label}: unbalanced bass notes (${bassOpen})`);
}

const B = loadBaselineBand();
console.log('=== 1. 32-Seed Musical Variety Comparison (Baseline vs VocabEngine v2) ===');
for (const id of ['jazz-p24', 'funk-dorian', 'neosoul-mediant']) {
  const round = ROUNDS.find((r) => r.id === id);
  const baseSong = toBaselineSong(round, 1);

  const bK = new Set(), bB = new Set(), bD = new Set();
  const nK = new Set(), nB = new Set(), nD = new Set();

  for (let seed = 1; seed <= 32; seed++) {
    baseSong.seed = seed;
    const baseArr = B.mods.arranger.arrange(baseSong, { loop: true, ...(baseSong.jamResponse ? { ensemble: { jam: baseSong.jamResponse, pass: 0 } } : {}) });
    bK.add(signature(baseArr.events, 'keys'));
    bB.add(signature(baseArr.events, 'bass'));
    bD.add(signature(baseArr.events, 'drums'));

    const newArr = arrangeRoundVocab(round, seed);
    checkEventInvariants(newArr, `${id}:seed${seed}`);
    nK.add(signature(newArr.events, 'keys'));
    nB.add(signature(newArr.events, 'bass'));
    nD.add(signature(newArr.events, 'drums'));
  }

  console.log(`${id.padEnd(16)} Baseline (K/B/D): ${String(bK.size).padStart(2)}/${String(bB.size).padStart(2)}/${String(bD.size).padStart(2)}  |  VocabEngine v2 (K/B/D): ${nK.size}/${nB.size}/${nD.size}`);
  assert.ok(nK.size >= 28, `${id}: Keys variety must be >=28/32, got ${nK.size}`);
  assert.ok(nB.size >= 28 || id !== 'jazz-p24', `${id}: Jazz walking bass variety must be >=28/32, got ${nB.size}`);
  assert.ok(nD.size >= 16, `${id}: Drums variety must be >=16/32, got ${nD.size}`);
}

console.log('\n=== 2. D7 vs Dm7 Bar-4 Guide-Tone Fidelity Test ===');
const p24 = ROUNDS.find((r) => r.id === 'jazz-p24');
const p24Dm = JSON.parse(JSON.stringify(p24));
p24Dm.sections[0].bars[3] = ['Dm7'];
let d7HasFs = 0, d7HasF = 0, dmHasFs = 0, dmHasF = 0;
let d7BassHasFs = 0, dmBassHasF = 0;
for (let seed = 1; seed <= 16; seed++) {
  const aD7 = arrangeRoundVocab(p24, seed);
  const aDm = arrangeRoundVocab(p24Dm, seed);
  // Core Bar 4 window excludes the final swung & of 4 anticipation (beat 3.667), which legitimately anticipates Bar 5's Gm9!
  const bar4Start = 3 * aD7.barSec, bar4End = 3 * aD7.barSec + 3.45 * (aD7.barSec / 4);
  const pcs = (arr, inst) => new Set(arr.events.filter((e) => e.inst === inst && e.k === 'on' && e.t >= bar4Start && e.t < bar4End).map((e) => mod12(e.n)));

  const k7 = pcs(aD7, 'keys'), km = pcs(aDm, 'keys');
  const b7 = pcs(aD7, 'bass'), bm = pcs(aDm, 'bass');
  if (k7.has(6)) d7HasFs++;
  if (k7.has(5)) d7HasF++;
  if (km.has(6)) dmHasFs++;
  if (km.has(5)) dmHasF++;
  if (b7.has(6)) d7BassHasFs++;
  if (bm.has(5)) dmBassHasF++;
}
console.log(`Bar 4 D7 keys F#=${d7HasFs}/16 (F=${d7HasF}), bass F#=${d7BassHasFs}/16 | Dm7 keys F=${dmHasF}/16 (F#=${dmHasFs}), bass F=${dmBassHasF}/16`);
assert.equal(d7HasFs, 16); assert.equal(d7HasF, 0);
assert.equal(dmHasF, 16); assert.equal(dmHasFs, 0);
assert.ok(d7BassHasFs >= 12 && dmBassHasF >= 12, 'Walking bass should regularly target defining 3rd');

console.log('\n=== 3. Swapped-Take Player Adaptation Test (Sparse/Low vs Busy/High) ===');
const adaptRound = ROUNDS.find((r) => r.id === 'jazz-adapt');
const sparseArr = arrangeRoundVocab(adaptRound, 7, buildPlayerTake('sparse'));
const busyArr = arrangeRoundVocab(adaptRound, 7, buildPlayerTake('busy'));

const activeRegionStats = (arr) => {
  // Look at bars 0..2, 4..6, 8..10 (where busy plays high, sparse plays low/sparse)
  const keys = arr.events.filter((e) => e.inst === 'keys' && e.k === 'on' && (Math.floor(e.t / arr.barSec) % 4) !== 3);
  const meanMidi = keys.reduce((s, e) => s + e.n, 0) / Math.max(1, keys.length);
  return { count: keys.length, meanMidi };
};
const stSparse = activeRegionStats(sparseArr);
const stBusy = activeRegionStats(busyArr);
const reduction = (stSparse.count - stBusy.count) / stSparse.count;
const shift = stSparse.meanMidi - stBusy.meanMidi;
console.log(`Sparse/Low Keys: count=${stSparse.count}, meanMidi=${stSparse.meanMidi.toFixed(1)} | Busy/High Keys: count=${stBusy.count}, meanMidi=${stBusy.meanMidi.toFixed(1)}`);
console.log(`Density reduction under Busy soloist: ${(reduction * 100).toFixed(1)}% | Register shift down: ${shift.toFixed(2)} semitones`);
assert.ok(reduction >= 0.25, `Expected >=25% keys reduction under Busy soloist, got ${(reduction * 100).toFixed(1)}%`);
assert.ok(shift >= 3.0, `Expected >=3.0 semitone downward register separation, got ${shift.toFixed(2)}`);

console.log('\n=== 4. Round 2 (4-Chord Turnaround Bar) & Round 5 (Polymetric Metal) Invariants ===');
for (const id of ['jazz-4chord', 'metal-polymetric']) {
  const r = ROUNDS.find((x) => x.id === id);
  const arr = arrangeRoundVocab(r, 7);
  checkEventInvariants(arr, id);
  const counts = {};
  for (const e of arr.events) if (e.k === 'on' || e.k === 'hit' || e.k === 'pluck') counts[e.inst] = (counts[e.inst] || 0) + 1;
  console.log(`${id}:`, counts);
  assert.ok((counts.drums || 0) > 20 && (counts.bass || 0) > 20);
}
console.log('\nALL QUANTITATIVE BENCHMARK GATES PASSED');
