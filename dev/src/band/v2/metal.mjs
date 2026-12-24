// Specialist Heavy & Era Metal/Prog/Punk Arranger
// Dispatches custom polymetric riff grids AND subgenre-idiomatic grooves (Djent, Thrash, Doom, Punk, 70s Prog)
import { clamp, mod12, mulberry32, mixSeed, MODE_STEPS } from './ir.mjs';
import { clearCall, phraseTail, phraseReference } from './mir-bus.mjs';
import { createPocketClock } from './pocket.mjs';
import { analyzeHarmonicArc, buildBeatRegisterBudget } from './form-planner.mjs';
import { GuitarHandPlanner } from './guitar-hand.mjs';

const STANDARD_LOW = 40; // E2 on string 0

// A short answer on the held C5. The second opportunity belongs to a
// phrase we actually finished playing earlier in this pass.
export function planStopReply(chart, call, { origin, earliest, inst, recall, history }) {
  if (inst !== 'gtr2' || !clearCall(call)) return null;
  const bar = recall || chart.bars.find(b => b.cut && b.globalBeat + origin >= call.endBeat);
  if (!bar || bar.mute.gtr || bar.parts.gtr === 'none') return null;
  const answerBeat = origin + bar.globalBeat;
  if (call.endBeat >= answerBeat) return null;
  const entry = [1, 1.25, 1.5].find(b => answerBeat + b >= earliest);
  if (entry == null) return null;
  let reference;
  if (recall) {
    const prior = history.at(-1);
    if (prior?.intent !== 'echo' || prior.interrupted || !(prior.answerBeat >= origin) ||
        prior.notes.length !== prior.reference.notes.length || call.startBeat < prior.answerBeat + 4 ||
        call.id === prior.reference.id) return null;
    reference = prior.reference;
  } else {
    if (call.startBeat < answerBeat - 8) return null;
    const fragment = phraseTail(call, 3, 2.58 - entry);
    if (fragment.length < 2) return null;
    reference = phraseReference(call, fragment);
  }
  // Keep the player's spacing. Turn the contour around a common tone
  // (G on C5 → Gmaj7), or the current root on the later A5.
  const chord = bar.spans[0], next = chart.bars[bar.barIdx + 1]?.spans[0];
  const target = recall ? chord.rootPc : chord.chordPcs.includes(next?.rootPc)
    ? next.rootPc : chord.fifthPc ?? chord.rootPc;
  const landing = 50 + mod12(target - 50);
  const scale = MODE_STEPS[bar.key.mode] || MODE_STEPS.phrygian;
  const source = reference.notes;
  const tail = source.at(-1);
  if (entry + tail.beat - source[0].beat > 2.58) return null;
  const notes = source.map((n,i) => {
    const last = n === tail;
    const beat = entry + n.beat - source[0].beat;
    const room = last ? 2.78 - beat : source[i+1].beat - n.beat - .055;
    const durBeats = Math.min(room, last ? clamp(n.dur * 1.25, .38, .64) : clamp(n.dur, .14, .49));
    const delta = Math.round(n.midi - tail.midi);
    const direction = Math.sign(delta) * (recall ? -1 : 1);
    const step = Math.abs(delta) >= 5 ? 4 : 2;
    const interval = [step,step-1,step+1].find(d => scale.includes(mod12(landing + direction*d - bar.key.tonicPc)));
    return { midi: landing + direction * (interval || 0), globalBeat: bar.globalBeat + beat,
      t: bar.tStart + beat * bar.spb, durBeats, durSec: durBeats * bar.spb,
      // Recover the softer DI attack under the sustained chord, especially
      // where the fretting hand carries the slide without a fresh pick.
      vel: clamp(.56 + .39*n.v + (last ? .055 : 0) - (recall ? .045 : 0), .5, .96), bendSemis: 0 };
  });
  const approach = notes.at(-2).midi - landing;
  notes.at(-1).slide = clamp(approach || -1, -2, 2);
  return { notes, reference, intent: recall ? 'recall' : 'echo', answerBeat,
    reason: recall ? 'Your earlier rhythm over the pedal' : 'Your rhythm over the break',
    heard: { hasPhrase: true }, recalledDeferred: !!recall };
}

// Odd-length 16th-note riff cells: each entry = { f: fret on low E string, m: 0 (ring power chord) | 1 (tight PM chug), v: velocity }
export const RIFF_CYCLES = {
  7: [
    { f: 0, m: 0, v: 0.94, power: true },
    { f: 0, m: 1, v: 0.72 },
    { f: 0, m: 1, v: 0.78 },
    { f: 1, m: 0, v: 0.92, power: true },
    { f: 0, m: 1, v: 0.70 },
    { f: 3, m: 0, v: 0.88, power: true },
    { f: 0, m: 1, v: 0.76 },
  ],
  5: [
    { f: 0, m: 0, v: 0.95, power: true },
    { f: 0, m: 1, v: 0.74 },
    { f: 0, m: 1, v: 0.78 },
    { f: 1, m: 0, v: 0.90, power: true },
    { f: -1, m: 0, v: 0 },
  ],
  8: [
    { f: 0, m: 0, v: 0.94, power: true },
    { f: -1, m: 0, v: 0 },
    { f: 0, m: 1, v: 0.76 },
    { f: 0, m: 1, v: 0.80 },
    { f: 3, m: 0, v: 0.90, power: true },
    { f: -1, m: 0, v: 0 },
    { f: 1, m: 1, v: 0.78 },
    { f: 0, m: 1, v: 0.76 },
  ],
  9: [
    { f: 0, m: 0, v: 0.95, power: true },
    { f: 0, m: 1, v: 0.74 },
    { f: 0, m: 1, v: 0.78 },
    { f: -1, m: 0, v: 0 },
    { f: 1, m: 0, v: 0.92, power: true },
    { f: 0, m: 1, v: 0.74 },
    { f: 6, m: 0, v: 0.90, power: true },
    { f: 0, m: 1, v: 0.76 },
    { f: -1, m: 0, v: 0 },
  ],
  16: [
    { f: 0, m: 0, v: 0.96, power: true },
    { f: -1, m: 0, v: 0 },
    { f: 0, m: 1, v: 0.78 },
    { f: 0, m: 1, v: 0.80 },
    { f: -1, m: 0, v: 0 },
    { f: -1, m: 0, v: 0 },
    { f: 1, m: 0, v: 0.94, power: true },
    { f: -1, m: 0, v: 0 },
    { f: 0, m: 0, v: 0.96, power: true },
    { f: 0, m: 1, v: 0.76 },
    { f: -1, m: 0, v: 0 },
    { f: 0, m: 1, v: 0.80 },
    { f: 3, m: 0, v: 0.92, power: true },
    { f: -1, m: 0, v: 0 },
    { f: 1, m: 0, v: 0.94, power: true },
    { f: -1, m: 0, v: 0 },
  ],
};

// Strict integer-16th 4-bar Djent groove (relative semitone offsets from anchor root)
const DJENT_BARS = [
  [
    { s: 0, deg: 0, power: 1, m: 0, dur: 1.05, v: 1.00 },
    { s: 1, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 2, deg: 0, power: 0, m: 0.88, dur: 0.52, v: 0.94 }, // clean Bar-0 stop window on steps 3..4
    { s: 5, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.86 },
    { s: 6, deg: 1, power: 1, m: 0.45, dur: 2.05, v: 0.98 },
    { s: 8, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 10, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 11, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.92 },
    { s: 12, deg: 3, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 14, deg: 1, power: 1, m: 0.45, dur: 2.05, v: 0.95 },
  ],
  [
    { s: 0, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 2, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 3, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.90 },
    { s: 4, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.82 },
    { s: 5, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.92 },
    { s: 6, deg: 1, power: 1, m: 0.45, dur: 2.05, v: 0.98 },
    { s: 8, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 10, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 11, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.92 },
    { s: 12, deg: 8, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 14, deg: 7, power: 1, m: 0, dur: 2.05, v: 0.98 },
  ],
  [
    // 3+3+2 syncopated pocket locked strictly on integer 16ths
    { s: 0, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 2, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 3, deg: 0, power: 1, m: 0, dur: 2.05, v: 0.98 },
    { s: 5, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.84 },
    { s: 6, deg: 1, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 8, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 10, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 11, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.92 },
    { s: 12, deg: 3, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 14, deg: 1, power: 1, m: 0, dur: 2.05, v: 0.96 },
  ],
  [
    { s: 0, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 2, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 3, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.90 },
    { s: 4, deg: 8, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 6, deg: 7, power: 1, m: 0, dur: 2.05, v: 0.98 },
    { s: 8, deg: 0, power: 1, m: 0, dur: 2.05, v: 1.00 },
    { s: 10, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.78 },
    { s: 11, deg: 0, power: 0, m: 0.88, dur: 1.05, v: 0.92 },
    { s: 12, deg: 0, power: 1, m: 0, dur: 3.9, v: 1.00 },
  ],
];

function spanAtBarBeat(bar, beatInBar) {
  const spans = bar.spans || [];
  for (let i = spans.length - 1; i >= 0; i--) {
    if (beatInBar >= spans[i].beatInBar - 1e-4) return spans[i];
  }
  return spans[0] || { rootPc: bar.key?.tonicPc ?? 4, thirdPc: 7, fifthPc: 11 };
}

function chordRootMidi(span, anchorMidi = 40, minMidi = 33, maxMidi = 52) {
  const pc = span?.rootPc ?? 4;
  let m = anchorMidi + mod12(pc - mod12(anchorMidi));
  if (m - 12 >= minMidi && Math.abs((m - 12) - anchorMidi) < Math.abs(m - anchorMidi)) m -= 12;
  while (m < minMidi) m += 12;
  while (m > maxMidi) m -= 12;
  return m;
}

function emitDrum(events, pocket, bar, bt, piece, vel, totalLen) {
  if (bt >= bar.beatsPerBar - 0.01) return;
  const t = pocket.mapTime(bar, bt, 'drums', { piece });
  if (t >= totalLen - 0.02) return;
  events.push({ inst: 'drums', k: 'hit', p: piece, t, v: clamp(vel, 0.25, 0.99) });
}

function shouldOpenGtr2Space(budget, formPlan, bar, bt, liveAdapt = null) {
  // Unmistakable band unison arrival on phrase downbeats and form returns
  const barPlan = formPlan?.bars?.[bar.barIdx] || formPlan?.bars?.find?.((b) => b.barIdx === bar.barIdx);
  const isUnisonArrival = bt < 0.05 && (bar.secBarIdx % 4 === 0 || barPlan?.phraseRole === 'return');
  if (isUnisonArrival) return false;
  if (liveAdapt?.barAdapt?.[bar.barIdx]?.openMetalGtr2) return true;
  if (!budget?.hasPlayer) return false;
  const slot = budget.slotAt(bar.globalBeat + bt);
  return !!(slot?.playerBusy && (slot.playerCentroid == null || slot.playerCentroid >= 57));
}

function emitDualPower(events, pocket, rng, bar, bt, rootMidi, power, durSec, muteAmt, vel, fret, totalLen, allowLowHint = false, openGtr2 = false, expr = null) {
  const tracks = openGtr2 ? ['gtr'] : ['gtr', 'gtr2'];
  for (const who of tracks) {
    const t = pocket.mapTime(bar, bt, who);
    if (t >= totalLen - 0.04) continue;
    const v = clamp(vel + (rng() - 0.5) * 0.05, 0.35, 0.98);
    const lowHint = allowLowHint && rootMidi <= 39 ? rootMidi : undefined;
    const ev0 = { inst: who, k: 'pluck', s: 0, n: rootMidi, t, v, mute: muteAmt, fr: fret };
    if (lowHint != null) ev0.low = lowHint;
    if (expr?.deadStrum) ev0.deadStrum = true;
    events.push(ev0);
    if (power) {
      events.push({ inst: who, k: 'pluck', s: 1, n: rootMidi + 7, t: t + 0.002, v: v * 0.88, mute: muteAmt, fr: fret + 2 });
    }
    const dampT = Math.min(totalLen - 0.005, t + durSec);
    const relMs = muteAmt >= 0.7 ? 24 : 88;
    events.push({ inst: who, k: 'damp', s: 0, t: dampT, t0: t, fast: muteAmt >= 0.7, relMs });
    if (power) events.push({ inst: who, k: 'damp', s: 1, t: dampT, t0: t + 0.002, fast: muteAmt >= 0.7, relMs });
  }
}

function emitBassNote(events, pocket, bar, bt, midi, durSec, vel, totalLen) {
  const t = pocket.mapTime(bar, bt, 'bass');
  if (t >= totalLen - 0.04) return;
  events.push({ inst: 'bass', k: 'on', n: midi, t, v: clamp(vel, 0.35, 0.98), low: midi <= 40 });
  events.push({ inst: 'bass', k: 'off', n: midi, t: Math.min(totalLen - 0.005, t + durSec), t0: t });
}

function arrangeDjentBar(events, bar, chart, opts) {
  const { pocket, rng, totalLen, eVel, djentAnchor, sub, budget, formPlan } = opts;
  const barMod4 = bar.secBarIdx % 4;
  const energy = bar.energy || 3;
  const spb = bar.spb;
  const isDrop = barMod4 >= 2;
  const isTurn = barMod4 === 3 || bar.secBarIdx === bar.secBarCount - 1;
  const stepsInBar = Math.round(bar.beatsPerBar * 4);
  const pattern = DJENT_BARS[barMod4];

  for (let q = 0; q < Math.floor(bar.beatsPerBar); q++) {
    emitDrum(events, pocket, bar, q, 'C', (q === 0 ? 0.90 : 0.74) * eVel, totalLen);
    emitDrum(events, pocket, bar, q + 0.5, isDrop ? 'O' : 'H', 0.72 * eVel, totalLen);
  }
  if (bar.beatsPerBar >= 3) emitDrum(events, pocket, bar, 2, 'S', 0.96 * eVel, totalLen);
  if (barMod4 === 1 || isTurn) emitDrum(events, pocket, bar, Math.max(0, bar.beatsPerBar - 0.5), 'S', 0.78 * eVel, totalLen);
  const quietFill = !!opts.liveAdapt?.barAdapt?.[bar.barIdx]?.quietDrumCue;
  if (!quietFill && (!formPlan?.practiceSteady || bar.secBarIdx === bar.secBarCount - 1) && isTurn && bar.beatsPerBar >= 4) {
    emitDrum(events, pocket, bar, 3.25, 'T', 0.84 * eVel, totalLen);
    emitDrum(events, pocket, bar, 3.50, 'M', 0.88 * eVel, totalLen);
    emitDrum(events, pocket, bar, 3.75, 'F', 0.92 * eVel, totalLen);
  }

  for (const p of pattern) {
    if (p.s >= stepsInBar) continue;
    if (energy <= 1.65 && p.m >= 0.7) continue;
    const bt = p.s * 0.25;
    const rootMidi = clamp(djentAnchor + p.deg + (sub === 'thall' ? -5 : 0), 30, 52);
    const fret = clamp(rootMidi - djentAnchor, 0, 12);
    const durSec = p.dur * 0.25 * spb;
    const v = clamp(p.v * eVel, 0.36, 0.98);
    const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, bt, opts.liveAdapt);
    const expr = p.m >= 0.85 && (p.dur <= 0.6 || v <= 0.42) ? { deadStrum: true } : null;
    emitDualPower(events, pocket, rng, bar, bt, rootMidi, !!p.power, durSec, p.m, v, fret, totalLen, true, openGtr2, expr);
    emitDrum(events, pocket, bar, bt, 'K', v * 0.94, totalLen);
    emitBassNote(events, pocket, bar, bt, clamp(rootMidi - 12, 23, 55), durSec * 1.02, v * 0.92, totalLen);
  }
}

function arrangeThrashBar(events, bar, opts) {
  const { pocket, rng, totalLen, eVel, anchorMidi, sub, budget, formPlan } = opts;
  const barMod4 = bar.secBarIdx % 4;
  const energy = bar.energy || 3;
  const spb = bar.spb;
  const isTurn = barMod4 === 3 || bar.secBarIdx === bar.secBarCount - 1;
  const barRoot = chordRootMidi(spanAtBarBeat(bar, 0), anchorMidi, 36, 50);
  const pedalMidi = anchorMidi;

  const beatCount = Math.floor(bar.beatsPerBar);
  for (let b = 0; b < beatCount; b++) {
    const chMidi = b === beatCount - 1 ? barRoot : (sub === 'death' && b % 2 === 1 ? clamp(barRoot + 1, 36, 52) : pedalMidi);
    const openEnd = b === beatCount - 1;
    if (openEnd) {
      const dur = 0.88 * spb;
      const fret = Math.max(0, chMidi - anchorMidi);
      const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, b, opts.liveAdapt);
      emitDualPower(events, pocket, rng, bar, b, chMidi, true, dur, 0, 0.96 * eVel, fret, totalLen, false, openGtr2);
      emitBassNote(events, pocket, bar, b, clamp(chMidi - 12, 24, 52), dur * 0.95, 0.92 * eVel, totalLen);
    } else {
      const hits = energy <= 1.65 ? [[0, 0.88, 0.48, 0]] : (sub === 'nwobhm' || sub === 'thrash'
        ? [[0, 0.95, 0.45, 0.55], [0.5, 0.72, 0.22, 0.88], [0.75, 0.80, 0.22, 0.88]]
        : [[0, 0.92, 0.23, 0.86], [0.25, 0.76, 0.22, 0.88], [0.5, 0.90, 0.23, 0.86], [0.75, 0.78, 0.22, 0.88]]);
      for (const [off, vScale, durB, mute] of hits) {
        const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, b + off, opts.liveAdapt);
        emitDualPower(events, pocket, rng, bar, b + off, pedalMidi, mute < 0.6, durB * spb, mute, vScale * eVel, 0, totalLen, false, openGtr2);
        emitBassNote(events, pocket, bar, b + off, clamp(pedalMidi - 12, 24, 50), durB * spb, vScale * 0.9 * eVel, totalLen);
      }
    }
    emitDrum(events, pocket, bar, b, b === 0 ? 'C' : (sub === 'death' ? 'R' : 'O'), 0.82 * eVel, totalLen);
    emitDrum(events, pocket, bar, b + 0.5, 'O', 0.74 * eVel, totalLen);
    emitDrum(events, pocket, bar, b, 'K', 0.92 * eVel, totalLen);
    if (sub !== 'thrash' || b % 2 === 0 || energy >= 3) emitDrum(events, pocket, bar, b + 0.5, 'K', 0.80 * eVel, totalLen);
    if (sub === 'thrash') {
      emitDrum(events, pocket, bar, b + 0.5, 'S', 0.94 * eVel, totalLen);
    } else if (b % 2 === 1) {
      emitDrum(events, pocket, bar, b, 'S', 0.96 * eVel, totalLen);
    }
  }
  if (!opts.liveAdapt?.barAdapt?.[bar.barIdx]?.quietDrumCue && (!formPlan?.practiceSteady || bar.secBarIdx === bar.secBarCount - 1) && isTurn && bar.beatsPerBar >= 4) {
    emitDrum(events, pocket, bar, 3.5, 'M', 0.84 * eVel, totalLen);
    emitDrum(events, pocket, bar, 3.75, 'F', 0.90 * eVel, totalLen);
  }
}

function arrangeDoomBar(events, bar, opts) {
  const { pocket, rng, totalLen, eVel, anchorMidi, budget, formPlan } = opts;
  const spb = bar.spb;
  const barRoot = chordRootMidi(spanAtBarBeat(bar, 0), anchorMidi - 2, 33, 48);
  const fret = Math.max(0, barRoot - (anchorMidi - 2));
  const splitBeats = bar.beatsPerBar >= 4 ? [0, 2.5] : [0];
  for (let i = 0; i < splitBeats.length; i++) {
    const bt = splitBeats[i];
    const span = spanAtBarBeat(bar, bt);
    const m = chordRootMidi(span, anchorMidi - 2, 33, 48);
    const dur = (i === 0 ? Math.min(2.3, bar.beatsPerBar * 0.58) : Math.max(0.8, bar.beatsPerBar - bt - 0.12)) * spb;
    const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, bt, opts.liveAdapt);
    emitDualPower(events, pocket, rng, bar, bt, m, true, dur, 0, (i === 0 ? 0.98 : 0.90) * eVel, fret, totalLen, true, openGtr2);
    emitBassNote(events, pocket, bar, bt, clamp(m - 12, 23, 45), dur * 0.96, 0.94 * eVel, totalLen);
    emitDrum(events, pocket, bar, bt, 'K', 0.94 * eVel, totalLen);
  }
  for (let b = 0; b < Math.floor(bar.beatsPerBar); b++) {
    emitDrum(events, pocket, bar, b, b === 0 ? 'C' : 'R', (b === 0 ? 0.86 : 0.74) * eVel, totalLen);
    emitDrum(events, pocket, bar, b + 0.5, 'O', 0.62 * eVel, totalLen);
    if (b === 2) emitDrum(events, pocket, bar, b, 'S', 0.96 * eVel, totalLen);
  }
  if (!opts.liveAdapt?.barAdapt?.[bar.barIdx]?.quietDrumCue && (!formPlan?.practiceSteady || bar.secBarIdx === bar.secBarCount - 1) && bar.secBarIdx % 4 === 3 && bar.beatsPerBar >= 4) {
    emitDrum(events, pocket, bar, 3.5, 'M', 0.82 * eVel, totalLen);
    emitDrum(events, pocket, bar, 3.75, 'F', 0.88 * eVel, totalLen);
  }
}

function arrangePunkBar(events, bar, opts) {
  const { pocket, rng, totalLen, eVel, anchorMidi, sub, budget, formPlan } = opts;
  const spb = bar.spb;
  const stepUnit = 0.5;
  const count = Math.floor(bar.beatsPerBar / stepUnit);
  for (let s = 0; s < count; s++) {
    const bt = s * stepUnit;
    const span = spanAtBarBeat(bar, bt);
    const rootMidi = chordRootMidi(span, anchorMidi, 38, 55);
    const fret = clamp(rootMidi - anchorMidi, 0, 14);
    const downbeat = s % 2 === 0;
    const v = (downbeat ? 0.96 : 0.84) * eVel;
    const durSec = stepUnit * 1.12 * spb;
    const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, bt, opts.liveAdapt);
    emitDualPower(events, pocket, rng, bar, bt, rootMidi, true, durSec, 0, v, fret, totalLen, false, openGtr2);
    emitBassNote(events, pocket, bar, bt, clamp(rootMidi - 12, 26, 52), stepUnit * 1.02 * spb, v * 0.94, totalLen);
    emitDrum(events, pocket, bar, bt, (s === 0 && bar.secBarIdx % 2 === 0) ? 'C' : 'O', (downbeat ? 0.86 : 0.74) * eVel, totalLen);
    if (sub === 'hardcore') {
      if (s === 0 || s === 3 || s === 4) emitDrum(events, pocket, bar, bt, 'K', 0.95 * eVel, totalLen);
      if (s === 2 || s === 6) emitDrum(events, pocket, bar, bt, 'S', 0.98 * eVel, totalLen);
    } else {
      if (s === 0 || s === 3 || s === 4 || (bar.secBarIdx % 2 === 1 && s === 7)) emitDrum(events, pocket, bar, bt, 'K', 0.94 * eVel, totalLen);
      if (s === 2 || s === 6) emitDrum(events, pocket, bar, bt, 'S', 0.98 * eVel, totalLen);
    }
  }
}

function arrangeProgBar(events, bar, opts) {
  const { pocket, rng, totalLen, eVel, budget, formPlan, progHandL, progHandR } = opts;
  const spb = bar.spb;
  const isCompoundEighth = bar.meter?.[1] === 8;
  const subStep = isCompoundEighth ? 1 : 0.5;
  const steps = Math.max(1, Math.floor(bar.beatsPerBar / subStep));

  const chordPitches = (span, lo = 52, hi = 67) => {
    const pcs = [span.rootPc, span.thirdPc, span.fifthPc, span.seventhPc].filter((x) => x != null);
    const out = [];
    for (const pc of pcs) {
      let m = 48 + pc;
      while (m < lo) m += 12;
      while (m > hi) m -= 12;
      if (!out.includes(m)) out.push(m);
    }
    if (!out.length) out.push(52, 59);
    out.sort((a, b) => a - b);
    return out;
  };

  // Left guitar: playable 4-fret sustained chordal strata at strong beat landmarks
  const padBeats = bar.beatsPerBar >= 6 ? [0, 4] : bar.beatsPerBar >= 4 ? [0, 2] : [0];
  for (let pi = 0; pi < padBeats.length; pi++) {
    const bt = padBeats[pi];
    if (bt >= bar.beatsPerBar - 0.1) continue;
    const nextBt = pi + 1 < padBeats.length ? Math.min(bar.beatsPerBar, padBeats[pi + 1]) : bar.beatsPerBar;
    const durSec = Math.max(0.2, (nextBt - bt) * 0.92) * spb;
    const sp = spanAtBarBeat(bar, bt);
    const pcs = [sp.rootPc, sp.thirdPc, sp.fifthPc, sp.seventhPc].filter((x) => x != null);
    const t0 = pocket.mapTime(bar, bt, 'gtr');
    const grip = progHandL.placeChordGrip(pcs, { timeSec: t0, minStr: 1, maxStr: 4, minFret: 2, maxFret: 10, maxSpan: 4 });
    for (let k = 0; k < grip.length; k++) {
      const g = grip[k];
      const t = t0 + k * 0.008;
      if (t >= totalLen - 0.04) continue;
      const ev = { inst: 'gtr', k: 'pluck', s: g.s, n: g.midi, fr: g.fret, t, v: clamp(0.74 * eVel, 0.35, 0.94), mute: 0 };
      if (pi === 0) ev.swellMs = 55;
      events.push(ev);
      events.push({ inst: 'gtr', k: 'damp', s: g.s, t: Math.min(totalLen - 0.005, t + durSec), fast: false, relMs: 110 });
    }
  }

  // Right guitar: playable upper-register arpeggio weave (opens space automatically when human solo extends!)
  for (let s = 0; s < steps; s++) {
    const bt = s * subStep;
    const span = spanAtBarBeat(bar, bt);
    const arpPool = chordPitches(span, 55, 71);
    const arpIdx = s < arpPool.length ? s : Math.max(0, (arpPool.length - 1) - (s % arpPool.length));
    const arpNote = arpPool[arpIdx];
    const durSec = subStep * (s === steps - 1 ? 1.15 : 1.75) * spb;
    const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, bt, opts.liveAdapt);
    const tr = pocket.mapTime(bar, bt, 'gtr2');
    if (!openGtr2 && tr < totalLen - 0.04) {
      const placed = progHandR.placeNote(arpNote, { timeSec: tr, durSec, minStr: 2, maxStr: 5, style: 'lead' });
      events.push({ inst: 'gtr2', k: 'pluck', s: placed.s, n: placed.midi, fr: placed.fret, dir: placed.dir, t: tr, v: clamp((s === 0 ? 0.78 : 0.66) * eVel, 0.32, 0.90), mute: 0 });
      events.push({ inst: 'gtr2', k: 'damp', s: placed.s, t: Math.min(totalLen - 0.005, tr + durSec), fast: false, relMs: 95 });
    }

    // Melodic root-5th-octave bass
    if (s % 2 === 0 || (isCompoundEighth && s === 4)) {
      const baseM = chordRootMidi(span, 40, 31, 47) - 12;
      const bMidi = s === 0 ? baseM : (s % 4 === 2 ? baseM + 7 : baseM + (rng() < 0.35 ? 12 : 0));
      emitBassNote(events, pocket, bar, bt, clamp(bMidi, 26, 52), subStep * 1.8 * spb, 0.84 * eVel, totalLen);
    }

    emitDrum(events, pocket, bar, bt, s === 0 ? 'C' : (s % 2 === 0 ? 'R' : 'H'), (s === 0 ? 0.82 : 0.66) * eVel, totalLen);
  }

  // Prog kick & snare placement across 7/8, 5/4, and 4/4
  emitDrum(events, pocket, bar, 0, 'K', 0.88 * eVel, totalLen);
  if (isCompoundEighth && bar.beatsPerBar === 7) {
    emitDrum(events, pocket, bar, 2, 'S', 0.86 * eVel, totalLen);
    emitDrum(events, pocket, bar, 4, 'K', 0.82 * eVel, totalLen);
    emitDrum(events, pocket, bar, 5, 'S', 0.84 * eVel, totalLen);
    if (!opts.liveAdapt?.barAdapt?.[bar.barIdx]?.quietDrumCue && (!formPlan?.practiceSteady || bar.secBarIdx === bar.secBarCount - 1) && bar.secBarIdx % 4 === 3) {
      emitDrum(events, pocket, bar, 6, 'T', 0.82 * eVel, totalLen);
    }
  } else {
    if (bar.beatsPerBar >= 3) emitDrum(events, pocket, bar, 1, 'S', 0.86 * eVel, totalLen);
    if (bar.beatsPerBar >= 4) {
      emitDrum(events, pocket, bar, 2.5, 'K', 0.82 * eVel, totalLen);
      emitDrum(events, pocket, bar, 3, 'S', 0.86 * eVel, totalLen);
    }
  }
}

/**
 * Compile a full dual-guitar, pick-bass, double-kick metal or era-rock arrangement
 * with form planning and lead-space adaptation on gtr2.
 */
export function arrangeMetal(chart, opts = {}) {
  const seed = opts.seed ?? 1;
  const sub = String(opts.substyle || chart.rawStyle || '').toLowerCase();
  const pocket = createPocketClock('metal', seed);
  const rng = mulberry32(mixSeed(seed, 'metal'));
  const formPlan = analyzeHarmonicArc(chart, { practiceSteady: !!opts.practiceSteady });
  const budget = buildBeatRegisterBudget(chart, opts.playerEvents || []);
  const liveAdapt = opts.liveAdapt || null;
  const progHandL = new GuitarHandPlanner({ initialFret: 5, initialString: 2 });
  const progHandR = new GuitarHandPlanner({ initialFret: 7, initialString: 3 });
  const events = [];
  const totalLen = chart.totalSeconds;

  const cycleLen = opts.cycleLen || 7;
  const defaultCycle = RIFF_CYCLES[cycleLen] || RIFF_CYCLES[7];
  const riffShiftBars = [0, 0, 0, 0, 0, 0, 0, 0];

  for (let bIdx = 0; bIdx < chart.bars.length; bIdx++) {
    const bar = chart.bars[bIdx];
    // Written hands, bass and kick already share one performance.
    if (bar.writtenPocket) continue;
    const barMod4 = bar.secBarIdx % 4;
    const isPhraseEnd = barMod4 === 3;
    const isSectionEnd = bar.secBarIdx === bar.secBarCount - 1;
    const spb = bar.spb;
    const energy = bar.energy || 3;
    const dynScaleM = liveAdapt?.barAdapt?.[bar.barIdx]?.dynVelScale ?? 1;
    const eVel = (0.66 + clamp(energy, 1, 5) * 0.088) * dynScaleM;

    const customRiff = (bar.riff && Array.isArray(bar.riff.steps) && bar.riff.steps.length)
      ? bar.riff
      : (opts.customRiff && Array.isArray(opts.customRiff.steps) && opts.customRiff.steps.length ? opts.customRiff : null);

    let keyShift = 0;
    if (opts.transposeToChartKey) {
      const tonicPc = bar.key?.tonicPc ?? chart.defaultKey?.tonicPc ?? 4;
      const semi = mod12(tonicPc - 4);
      keyShift = semi > 6 ? semi - 12 : semi;
    }

    // Dispatch subgenre-specific grooves when using built-in arrangement (no custom riff grid)
    if (!customRiff) {
      if (sub === 'djent' || sub === 'thall') {
        const tonicPc = bar.key?.tonicPc ?? chart.defaultKey?.tonicPc ?? 11;
        const semiB = mod12(tonicPc - 11);
        const djentAnchor = clamp(35 + (semiB > 6 ? semiB - 12 : semiB), 30, 43);
        arrangeDjentBar(events, bar, chart, { pocket, rng, totalLen, eVel, djentAnchor, sub, budget, formPlan, liveAdapt });
        continue;
      }
      if (sub === 'thrash' || sub === 'nwobhm' || sub === 'powermetal' || sub === 'death') {
        arrangeThrashBar(events, bar, { pocket, rng, totalLen, eVel, anchorMidi: clamp(STANDARD_LOW + keyShift, 34, 46), sub, budget, formPlan, liveAdapt });
        continue;
      }
      if (sub === 'doom' || sub === 'stoner') {
        arrangeDoomBar(events, bar, { pocket, rng, totalLen, eVel, anchorMidi: clamp(35 + keyShift, 31, 44), budget, formPlan, liveAdapt });
        continue;
      }
      if (sub === 'punk' || sub === 'hardcore') {
        arrangePunkBar(events, bar, { pocket, rng, totalLen, eVel, anchorMidi: clamp(STANDARD_LOW + keyShift, 36, 48), sub, budget, formPlan, liveAdapt });
        continue;
      }
      if (sub === 'prog' || sub === 'prog70s') {
        arrangeProgBar(events, bar, { pocket, rng, totalLen, eVel, budget, formPlan, progHandL, progHandR, liveAdapt });
        continue;
      }
    }

    const activeCycle = customRiff
      ? customRiff.steps.slice(0, Math.max(1, Math.min(customRiff.steps.length, customRiff.len || customRiff.steps.length)))
      : defaultCycle;

    // Steady 4/4 Cymbal & Half-Time Snare Anchor
    for (let bt = 0; bt < bar.beatsPerBar; bt++) {
      const cymbal = (bt === 0 && barMod4 === 0) ? 'C' : (energy <= 1.65 ? 'H' : 'R');
      events.push({
        inst: 'drums', k: 'hit', p: cymbal,
        t: pocket.mapTime(bar, bt, 'drums', { piece: cymbal }),
        v: clamp((bt === 0 ? 0.88 : 0.78) * eVel, 0.35, 0.98),
      });
      if (bt === 2) {
        events.push({
          inst: 'drums', k: 'hit', p: 'S',
          t: pocket.mapTime(bar, bt, 'drums', { piece: 'S' }),
          v: clamp(0.94 * eVel, 0.42, 0.98),
        });
      }
    }

    const allowFill = (!formPlan.practiceSteady || isSectionEnd) && !liveAdapt?.barAdapt?.[bar.barIdx]?.quietDrumCue;
    if (isPhraseEnd && energy >= 2 && allowFill) {
      const fillOffsets = isSectionEnd ? [3.0, 3.25, 3.5, 3.75] : [3.25, 3.5, 3.75];
      const fillPieces = isSectionEnd ? ['S', 'T', 'M', 'F'] : ['S', 'S', 'F'];
      fillOffsets.forEach((fb, fi) => {
        if (fb >= bar.beatsPerBar) return;
        const piece = fillPieces[fi % fillPieces.length];
        events.push({
          inst: 'drums', k: 'hit', p: piece,
          t: pocket.mapTime(bar, fb, 'drums', { piece }),
          v: clamp((0.82 + fi * 0.04) * eVel, 0.40, 0.98),
        });
      });
    }

    // Polymetric / Custom Riff Steps
    const stepsPerBar = Math.round(bar.beatsPerBar * 4);
    for (let step = 0; step < stepsPerBar; step++) {
      const beatInBar = step * 0.25;
      const globalStepInPhrase = barMod4 * stepsPerBar + step;
      const isTurnTail = !customRiff && isPhraseEnd && step >= stepsPerBar - 4;

      let cell;
      if (isTurnTail) {
        if (step === stepsPerBar - 4) cell = { f: 3, m: 0, v: 0.92, power: true };
        else if (step === stepsPerBar - 2) cell = { f: 1, m: 0, v: 0.95, power: true };
        else continue;
      } else {
        cell = activeCycle[globalStepInPhrase % activeCycle.length];
      }

      if (!cell || cell.f < 0) continue;
      if (energy <= 1.65 && cell.m) continue;

      const modalShift = (!customRiff && bar.secBarIdx % 8 === 6 && cell.f === 1) ? 5 : 0;
      const fret = cell.f + modalShift + (riffShiftBars[bar.secBarIdx % 8] || 0);
      const lowMidi = clamp(STANDARD_LOW + fret + keyShift, 36, 85);
      const bassMidi = clamp(lowMidi - 12, 24, 73);
      const muteAmt = cell.m ? 0.88 : 0.0;
      const durBeats = cell.m ? 0.22 : (energy <= 1.65 ? 0.95 : 0.44);
      const baseVel = clamp((Number.isFinite(cell.v) ? cell.v : (cell.m ? 0.76 : 0.93)) * eVel, 0.36, 0.98);
      const openGtr2 = shouldOpenGtr2Space(budget, formPlan, bar, beatInBar, liveAdapt);
      const tracks = openGtr2 ? ['gtr'] : ['gtr', 'gtr2'];

      for (const who of tracks) {
        const t = pocket.mapTime(bar, beatInBar, who);
        if (t >= totalLen - 0.04) continue;
        const v = clamp(baseVel + (rng() - 0.5) * 0.05, 0.35, 0.98);
        events.push({ inst: who, k: 'pluck', s: 0, n: lowMidi, t, v, mute: muteAmt, fr: fret });
        if (cell.power) {
          events.push({ inst: who, k: 'pluck', s: 1, n: lowMidi + 7, t: t + 0.002, v: v * 0.88, mute: muteAmt, fr: fret + 2 });
        }
        const dampT = Math.min(totalLen - 0.005, t + durBeats * spb);
        events.push({ inst: who, k: 'damp', s: 0, t: dampT, t0: t, fast: !!cell.m, relMs: cell.m ? 22 : 85 });
        if (cell.power) {
          events.push({ inst: who, k: 'damp', s: 1, t: dampT, t0: t + 0.002, fast: !!cell.m, relMs: cell.m ? 22 : 85 });
        }
      }

      const tk = pocket.mapTime(bar, beatInBar, 'drums', { piece: 'K' });
      const tb = pocket.mapTime(bar, beatInBar, 'bass');
      if (tk < totalLen - 0.03) {
        events.push({ inst: 'drums', k: 'hit', p: 'K', t: tk, v: clamp((cell.m ? 0.84 : 0.94) * eVel, 0.38, 0.98) });
      }
      if (tb < totalLen - 0.04) {
        events.push({ inst: 'bass', k: 'on', n: bassMidi, t: tb, v: clamp((cell.m ? 0.78 : 0.92) * eVel, 0.38, 0.98), low: bassMidi <= 40 });
        events.push({ inst: 'bass', k: 'off', n: bassMidi, t: Math.min(totalLen - 0.005, tb + durBeats * spb), t0: tb });
      }
    }
  }

  events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));
  return {
    events,
    style: 'metal',
    cycleLen,
    seed,
    formPlan: formPlan.summary,
  };
}
