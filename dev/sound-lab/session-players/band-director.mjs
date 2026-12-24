/**
 * Interval · Whole-Band Musical Conversation Director (`GrooveClock` + `BandCueSheet`)
 * Coordinates Drums, Bass, Virtual Guitar, and Rhodes/Piano on a single shared human swing clock
 * derived from the drummer's actual Magenta GMD timestamps, while keeping pockets clear for
 * turnaround fills and phrase answers (inspired by `after-hours/section.mjs` & `personality/band.mjs`).
 */

/**
 * Extract a shared human swing clock from the drummer's actual rendered timestamps.
 * Every player queries `beatTime(barIdx, beatInBar)` so the whole band swings and breathes as one unit.
 */
export function createGrooveClock(chart, drumPlan) {
  const barAnchors = new Map();

  const median = (arr, fallback = 0.66) => {
    if (!arr.length) return fallback;
    const s = arr.slice().sort((a, b) => a - b);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : 0.5 * (s[m - 1] + s[m]);
  };

  for (const bar of chart.bars) {
    const spb = chart.spb;
    const barEvs = drumPlan.events.filter((e) => e.barIdx === bar.barIdx);
    const grid = (b) => bar.tStart + b * spb;

    // 1. Anchor integer beats 0, 1, 2, 3 to real Kick (0, 2) / Snare (1, 3) hits, falling back to H/O/R then grid
    const beats = [0, 1, 2, 3].map((bi) => {
      const target = grid(bi);
      const prefLane = bi % 2 === 0 ? 'K' : 'S';
      const pickClosest = (list, maxDelta = 0.11 * spb) => {
        let best = null;
        let bestD = maxDelta;
        for (const e of list) {
          const d = Math.abs(e.t - target);
          if (d < bestD) { bestD = d; best = e; }
        }
        return best;
      };
      const primary = pickClosest(barEvs.filter((e) => e.lane === prefLane && e.vel >= 0.45));
      if (primary) return primary.t;
      const cymbal = pickClosest(barEvs.filter((e) => 'HOR'.includes(e.lane)));
      if (cymbal) return cymbal.t;
      return target;
    });

    // 2. Measure actual drummer swing ratios on offbeats (0.50..0.85 past each integer beat)
    const rawOffs = [0, 1, 2, 3].map((bi) => {
      const cands = barEvs.filter(
        (e) => 'HOR'.includes(e.lane) && e.beatInBar >= bi + 0.50 && e.beatInBar <= bi + 0.85,
      );
      if (!cands.length) return null;
      cands.sort((a, b) => Math.abs(a.beatInBar - (bi + 0.66)) - Math.abs(b.beatInBar - (bi + 0.66)));
      return cands[0].t;
    });

    const ratios = [];
    for (let bi = 0; bi < 4; bi++) {
      if (rawOffs[bi] != null) {
        const nextBeat = bi < 3 ? beats[bi + 1] : bar.tStart + 4 * spb;
        const span = Math.max(0.2 * spb, nextBeat - beats[bi]);
        const r = (rawOffs[bi] - beats[bi]) / span;
        if (r >= 0.52 && r <= 0.80) ratios.push(r);
      }
    }
    const barSwing = median(ratios, 0.66);

    const offs = [0, 1, 2, 3].map((bi) => {
      if (rawOffs[bi] != null) return rawOffs[bi];
      const nextBeat = bi < 3 ? beats[bi + 1] : bar.tStart + 4 * spb;
      return beats[bi] + barSwing * (nextBeat - beats[bi]);
    });

    barAnchors.set(bar.barIdx, { beats, offs, swingRatio: barSwing, tStart: bar.tStart, spb });
  }

  /**
   * Return the exact human-locked timestamp (seconds) for any `beatInBar` inside `barIdx`.
   * Snaps integer beats (0, 1, 2, 3) and swung triplets (0.66/0.665, 1.66/1.665, ...) directly to drummer hits;
   * smoothly interpolates any intermediate beat (e.g. 2.34).
   */
  const beatTime = (barIdx, beatInBar) => {
    const a = barAnchors.get(barIdx);
    if (!a) {
      const bar = chart.bars[barIdx];
      return bar ? bar.tStart + beatInBar * chart.spb : beatInBar * chart.spb;
    }
    if (beatInBar < 0) return a.beats[0] + beatInBar * a.spb;
    if (beatInBar >= 4) {
      const tailAnchor = a.beats[3] + (a.tStart + 4 * a.spb - a.beats[3]);
      return tailAnchor + (beatInBar - 4) * a.spb;
    }
    const bi = Math.floor(beatInBar);
    const frac = beatInBar - bi;
    const t0 = a.beats[bi];
    const tOff = a.offs[bi];
    const t1 = bi < 3 ? a.beats[bi + 1] : a.tStart + 4 * a.spb;

    if (frac <= 0.04) return t0 + frac * (t1 - t0);
    if (Math.abs(frac - 0.66) <= 0.04 || Math.abs(frac - 0.665) <= 0.04) return tOff;
    if (frac >= 0.96) return t1 - (1 - frac) * (t1 - t0);

    // Piecewise-linear interpolation through the bar's actual swing anchor
    if (frac < a.swingRatio) {
      return t0 + (frac / Math.max(0.1, a.swingRatio)) * (tOff - t0);
    }
    return tOff + ((frac - a.swingRatio) / Math.max(0.1, 1 - a.swingRatio)) * (t1 - tOff);
  };

  const barSwingRatio = (barIdx) => barAnchors.get(barIdx)?.swingRatio ?? 0.66;

  return { beatTime, barSwingRatio, barAnchors };
}

export function createBandCues(chart, drumPlan, guitarPlan) {
  const clock = createGrooveClock(chart, drumPlan);
  const fillBars = new Set();
  const snareBackbeatsByBar = new Map();
  const guitarBeatsByBar = new Map();

  for (const bar of chart.bars) {
    if (bar.isSectionEnd && bar.sectionRole !== 'intro') {
      fillBars.add(bar.barIdx);
    }
    snareBackbeatsByBar.set(bar.barIdx, []);
    guitarBeatsByBar.set(bar.barIdx, []);
  }

  for (const ev of drumPlan.events) {
    if (ev.lane === 'S' && ev.vel >= 0.72) {
      const list = snareBackbeatsByBar.get(ev.barIdx);
      if (list) list.push({ beat: ev.beatInBar, t: ev.t, vel: ev.vel });
    }
  }

  // Collapse per-string chord strums into unique chord onset anchors per bar
  for (const ev of (guitarPlan?.events || [])) {
    const bar = chart.bars[ev.barIdx];
    if (!bar) continue;
    const tAnchor = ev.at != null ? ev.at : ev.t;
    const beat = (tAnchor - bar.tStart) / chart.spb;
    const durBeats = ev.durBeats != null ? ev.durBeats : ((ev.off != null ? (ev.off - tAnchor) : (ev.dur || 0.4)) / chart.spb);
    const list = guitarBeatsByBar.get(ev.barIdx);
    if (list && !list.some((g) => Math.abs(g.beat - beat) < 0.22)) {
      list.push({ beat: +beat.toFixed(3), durBeats: +durBeats.toFixed(3) });
    }
  }

  const isGuitarBusy = (barIdx, beat, marginBeats = 0.35) => {
    const list = guitarBeatsByBar.get(barIdx) || [];
    return list.some((g) => Math.abs(g.beat - beat) <= marginBeats);
  };

  const hasHeavySnareAt = (barIdx, beat, minVel = 0.88) => {
    const list = snareBackbeatsByBar.get(barIdx) || [];
    return list.some((s) => Math.abs(s.beat - beat) <= 0.20 && s.vel >= minVel);
  };

  const findOpenPocket = (barIdx, preferredBeats, { marginBeats = 0.35, avoidFillEnd = true } = {}) => {
    const isFill = fillBars.has(barIdx);
    for (const bt of preferredBeats) {
      if (avoidFillEnd && isFill && bt >= 1.75) continue;
      if (!isGuitarBusy(barIdx, bt, marginBeats)) return bt;
    }
    return null;
  };

  const guitarTouches = (bar) => {
    if (bar.sectionRole === 'intro') return { finger: true, warm: true };
    if (bar.sectionRole === 'chorus1') return { finger: true, warm: true };
    return { finger: false, warm: true }; // Chorus 2 picked Grant Green / Texas lift
  };

  const countGuitarKeysCollisions = (pianoPlan, marginBeats = 0.28) => {
    let collisions = 0;
    const pianoOnsets = new Map();
    for (const ev of (pianoPlan?.events || [])) {
      const bar = chart.bars[ev.barIdx];
      if (!bar || bar.sectionRole === 'intro' || bar.sectionRole === 'ending') continue;
      const bt = (ev.t - bar.tStart) / chart.spb;
      if (!pianoOnsets.has(ev.barIdx)) pianoOnsets.set(ev.barIdx, []);
      const list = pianoOnsets.get(ev.barIdx);
      if (!list.some((b) => Math.abs(b - bt) < 0.18)) list.push(bt);
    }
    for (const [barIdx, pBeats] of pianoOnsets.entries()) {
      for (const anchorBeat of [0.0, 2.0]) {
        const pHit = pBeats.some((b) => Math.abs(b - anchorBeat) <= marginBeats);
        const gHit = isGuitarBusy(barIdx, anchorBeat, marginBeats);
        if (pHit && gHit) collisions++;
      }
    }
    return collisions;
  };

  return {
    ...clock,
    fillBars,
    guitarBeatsByBar,
    snareBackbeatsByBar,
    isGuitarBusy,
    hasHeavySnareAt,
    findOpenPocket,
    guitarTouches,
    countGuitarKeysCollisions,
  };
}
