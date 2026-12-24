// Physical Guitar Left-Hand Fretboard Planner, Pick-Recovery & Playability Auditor
// Pure isomorphic ES module (runs identically in Node and browser band-v2.js bundle).
import { clamp, mod12 } from './ir.mjs';

export const STANDARD_6 = [40, 45, 50, 55, 59, 64];          // E2 A2 D3 G3 B3 E4
export const DROP_D_6   = [38, 45, 50, 55, 59, 64];          // D2 A2 D3 G3 B3 E4
export const STANDARD_7 = [35, 40, 45, 50, 55, 59, 64];      // B1 E2 A2 D3 G3 B3 E4
export const STANDARD_8 = [30, 35, 40, 45, 50, 55, 59, 64];  // F#1 B1 E2 A2 D3 G3 B3 E4

export class GuitarHandPlanner {
  constructor(opts = {}) {
    this.tuning = Array.isArray(opts.tuning) ? opts.tuning.slice() : STANDARD_6.slice();
    this.handAnchorFret = clamp(opts.initialFret ?? 5, 0, 17);
    this.lastString = opts.initialString ?? Math.min(3, this.tuning.length - 1);
    this.lastFret = this.handAnchorFret;
    this.lastTimeSec = -1;
    this.lastPickDir = 'up';
    this.maxFret = opts.maxFret ?? 22;
  }

  reset(anchorFret = 5) {
    this.handAnchorFret = clamp(anchorFret, 0, 17);
    this.lastFret = this.handAnchorFret;
    this.lastTimeSec = -1;
    this.lastPickDir = 'up';
  }

  /**
   * Place a single lead/arpeggio note on the most ergonomically playable (string, fret),
   * enforcing left-hand 4-fret reach on fast passages, pick recovery, and bend settle time.
   */
  placeNote(midi, opts = {}) {
    const {
      timeSec = 0,
      durSec = 0.25,
      bendSemis = 0,
      minStr = 0,
      maxStr = this.tuning.length - 1,
      style = 'lead',
      preferLowFrets = false,
    } = opts;

    const ioi = this.lastTimeSec >= 0 ? Math.max(0.001, timeSec - this.lastTimeSec) : 1.0;
    const isFast = ioi < 0.22;
    const sLo = clamp(minStr, 0, this.tuning.length - 1);
    const sHi = clamp(maxStr, sLo, this.tuning.length - 1);

    let best = null;
    let bestCost = Infinity;

    for (let s = sLo; s <= sHi; s++) {
      const fret = midi - this.tuning[s];
      if (fret < 0 || fret > this.maxFret) continue;

      let cost = 0;
      if (fret === 0) {
        // Open strings are free in first position, costly if hand is high up the neck on fast lines
        cost += this.handAnchorFret <= 5 ? 0.3 : (this.handAnchorFret * (isFast ? 0.9 : 0.35));
      } else {
        const boxLo = this.handAnchorFret;
        const boxHi = this.handAnchorFret + 4;
        if (fret < boxLo || fret > boxHi) {
          const dist = fret < boxLo ? (boxLo - fret) : (fret - boxHi);
          cost += dist * (isFast ? 3.4 : 1.05) + (dist > 3 && isFast ? dist * 1.4 : 0);
        } else {
          cost += Math.abs(fret - (boxLo + 1.5)) * 0.15;
        }
      }

      // String-crossing penalty (much tighter on rapid passages)
      const strJump = Math.abs(s - this.lastString);
      cost += strJump * (ioi < 0.18 ? 1.85 : 0.45);
      if (strJump >= 2 && ioi < 0.15) cost += 2.2;

      // Neck register sweet spot
      if (preferLowFrets) {
        cost += fret * 0.22;
      } else if (style === 'lead') {
        if (fret < 3) cost += 0.9;
        if (fret > 15) cost += (fret - 15) * 0.45;
      }

      // Bend feasibility bonus (strings 2..5 frets 5..17 bend cleanly)
      if (Math.abs(bendSemis) >= 0.25) {
        if (fret < 4 || s === 0) cost += 6.0;
      }

      if (cost < bestCost) {
        bestCost = cost;
        best = { s, fret, midi };
      }
    }

    if (!best) {
      // Nearest playable octave fold if out of guitar range
      let adj = midi;
      while (adj < this.tuning[sLo]) adj += 12;
      while (adj > this.tuning[sHi] + this.maxFret) adj -= 12;
      const s = sHi;
      best = { s, fret: clamp(adj - this.tuning[s], 0, this.maxFret), midi: adj };
    }

    // Pick direction recovery (downpick low-string chugs >= 135 ms IOI, alternate when faster)
    let dir;
    if (style === 'rhythm' && best.s <= 1) {
      dir = ioi >= 0.135 ? 'down' : (this.lastPickDir === 'down' ? 'up' : 'down');
    } else {
      dir = ioi >= 0.28 ? 'down' : (this.lastPickDir === 'down' ? 'up' : 'down');
    }

    // Verify bend settle feasibility (need >= 160 ms sustain and fret >= 4 to bend cleanly)
    const safeBend = (Math.abs(bendSemis) >= 0.25 && durSec >= 0.16 && best.fret >= 4 && best.fret <= 19)
      ? clamp(bendSemis, -2, 2)
      : 0;

    if (best.fret > 0) {
      if (best.fret < this.handAnchorFret) this.handAnchorFret = clamp(best.fret, 1, 17);
      else if (best.fret > this.handAnchorFret + 4) this.handAnchorFret = clamp(best.fret - 3, 1, 17);
    }
    this.lastString = best.s;
    this.lastFret = best.fret;
    this.lastTimeSec = timeSec;
    this.lastPickDir = dir;

    return {
      s: best.s,
      fret: best.fret,
      midi: best.midi,
      dir,
      bendSemis: safeBend,
    };
  }

  /**
   * Place a playable 3- or 4-string chord grip with guaranteed fret span <= maxSpan (default 4)
   * and smooth left-hand position continuity from the previous grip.
   */
  placeChordGrip(pcs, opts = {}) {
    const {
      timeSec = 0,
      minStr = 2,
      maxStr = Math.min(5, this.tuning.length - 1),
      minFret = 1,
      maxFret = 12,
      maxSpan = 4,
      targetFret = null,
    } = opts;

    const cleanPcs = (pcs || []).filter((x) => x != null).map(mod12);
    const sLo = clamp(minStr, 0, this.tuning.length - 1);
    const sHi = clamp(maxStr, sLo, this.tuning.length - 1);
    const strList = [];
    for (let s = sLo; s <= sHi; s++) strList.push(s);
    const needed = Math.min(strList.length, Math.max(2, cleanPcs.length));
    const useStrs = strList.slice(0, needed);
    const anchor = targetFret != null ? targetFret : this.handAnchorFret;

    let bestGrip = null;
    let bestCost = Infinity;

    // Slide a compact [boxLo .. boxLo + maxSpan] hand window across the neck
    for (let boxLo = Math.max(1, minFret); boxLo <= Math.min(maxFret, 14); boxLo++) {
      const boxHi = boxLo + maxSpan;
      const grip = [];
      const usedPcs = new Set();

      for (let idx = 0; idx < useStrs.length; idx++) {
        const s = useStrs[idx];
        const openMidi = this.tuning[s];
        let bestCand = null;
        let bestCandScore = Infinity;

        for (let f = boxLo; f <= boxHi; f++) {
          const midi = openMidi + f;
          const pc = mod12(midi);
          const pcIdx = cleanPcs.indexOf(pc);
          if (pcIdx < 0) continue;
          let sc = Math.abs(f - (boxLo + 1.5)) * 0.25;
          if (usedPcs.has(pc)) sc += 3.5; // prefer distinct chord tones across strings
          if (pcIdx === idx) sc -= 0.4;
          if (sc < bestCandScore) {
            bestCandScore = sc;
            bestCand = { s, fret: f, midi, pc };
          }
        }
        if (bestCand) {
          grip.push(bestCand);
          usedPcs.add(bestCand.pc);
        }
      }

      if (grip.length < Math.min(2, needed)) continue;
      const frets = grip.map((g) => g.fret);
      const span = Math.max(...frets) - Math.min(...frets);
      if (span > maxSpan) continue;

      const meanFret = frets.reduce((a, b) => a + b, 0) / frets.length;
      const missingNotes = needed - grip.length;
      const distinctBonus = usedPcs.size * 2.2;
      const cost = Math.abs(meanFret - anchor) * 0.85 + span * 0.4 + missingNotes * 5.0 - distinctBonus;
      if (cost < bestCost) {
        bestCost = cost;
        bestGrip = grip;
      }
    }

    if (!bestGrip) {
      // Fallback compact grip inside anchor window
      bestGrip = useStrs.map((s, idx) => {
        const pc = cleanPcs[idx % Math.max(1, cleanPcs.length)] ?? 0;
        let fret = mod12(pc - mod12(this.tuning[s]));
        while (fret < minFret) fret += 12;
        if (fret > maxFret && fret - 12 >= 0) fret -= 12;
        return { s, fret, midi: this.tuning[s] + fret, pc };
      });
    }

    const nonZero = bestGrip.map((g) => g.fret).filter((f) => f > 0);
    if (nonZero.length) {
      this.handAnchorFret = clamp(Math.min(...nonZero), 1, 15);
      this.lastFret = this.handAnchorFret;
    }
    this.lastString = bestGrip[0].s;
    this.lastTimeSec = timeSec;
    return bestGrip;
  }
}

/**
 * Audit an array of Interval guitar events for physical playability metrics.
 */
export function auditGuitarPart(events, tuning = STANDARD_6) {
  const plucks = (events || [])
    .filter((e) => (e.inst === 'gtr' || e.inst === 'gtr2') && e.k === 'pluck' && Number.isFinite(e.n))
    .slice()
    .sort((a, b) => a.t - b.t);
  const damps = (events || []).filter((e) => (e.inst === 'gtr' || e.inst === 'gtr2') && e.k === 'damp');
  const bends = (events || []).filter((e) => (e.inst === 'gtr' || e.inst === 'gtr2') && e.k === 'bend');

  const fretOf = (e) => {
    if (Number.isFinite(e.fr)) return e.fr;
    const s = clamp(e.s ?? 0, 0, tuning.length - 1);
    return Math.max(0, e.n - tuning[s]);
  };

  // Group simultaneous attacks (within 32 ms strum roll) into chords
  const groups = [];
  for (const p of plucks) {
    const last = groups[groups.length - 1];
    if (last && (p.t - last[0].t) <= 0.032 && p.inst === last[0].inst) {
      last.push(p);
    } else {
      groups.push([p]);
    }
  }

  let maxChordSpan = 0;
  let chordCount = 0;
  let impossibleFastJumps = 0;
  let fretSum = 0;
  let fretCount = 0;
  let prevSingle = null;

  for (const g of groups) {
    const nonZeroFrets = g.map(fretOf).filter((f) => f > 0);
    for (const f of nonZeroFrets) { fretSum += f; fretCount++; }
    if (g.length >= 2) {
      chordCount++;
      if (nonZeroFrets.length >= 2) {
        const span = Math.max(...nonZeroFrets) - Math.min(...nonZeroFrets);
        if (span > maxChordSpan) maxChordSpan = span;
      }
      prevSingle = null;
    } else {
      const p = g[0];
      const f = fretOf(p);
      if (prevSingle && (p.t - prevSingle.t) < 0.14 && f > 0 && prevSingle.f > 0 && Math.abs(f - prevSingle.f) > 6) {
        impossibleFastJumps++;
      }
      prevSingle = { t: p.t, f };
    }
  }

  let unsettledBends = 0;
  for (const b of bends) {
    const semi = b.semi != null ? b.semi : (b.semitones || 0);
    if (Math.abs(semi) < 0.05) continue;
    const parent = plucks.find((p) => p.inst === b.inst && p.s === b.s && p.t <= b.t + 0.005 && (b.t - p.t) < 0.12);
    const damp = parent ? damps.find((d) => d.inst === parent.inst && d.s === parent.s && d.t >= parent.t) : null;
    const dur = parent && damp ? (damp.t - parent.t) : 0.25;
    if (parent && (dur < 0.14 || fretOf(parent) < 3)) unsettledBends++;
  }

  return {
    pluckCount: plucks.length,
    chordCount,
    maxChordSpan,
    impossibleFastJumps,
    unsettledBends,
    meanFret: fretCount ? +(fretSum / fretCount).toFixed(2) : 0,
  };
}
