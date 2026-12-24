// Instrument-Relational Beat-Bin Pocket Clock (Danielsen 2010, Butterfield 2006, Nelias 2022, Witek 2014)
// Browser-native IntervalGroove support + Drum-Locked Ensemble Clock so Bass/Keys/Guitar breathe with the drummer.
import { clamp, mulberry32, mixSeed } from './ir.mjs';

const fs = globalThis.process?.getBuiltinModule?.('node:fs') || null;
let cachedNodeFeel = null;

function loadFeelJson() {
  // 1. Browser-native feel data loaded by IntervalGroove (fixes silent Node-only failure in browsers)
  const browserFeel = globalThis.IntervalGroove?.bandFeel || globalThis.IntervalGroove?.feel || null;
  if (browserFeel && typeof browserFeel === 'object') return browserFeel;
  // 2. Node fallback for offline tests & renders
  if (cachedNodeFeel !== null) return cachedNodeFeel;
  if (!fs) return false;
  try {
    cachedNodeFeel = JSON.parse(fs.readFileSync('feel.json', 'utf8'));
  } catch {
    cachedNodeFeel = false;
  }
  return cachedNodeFeel;
}

/**
 * Extract style-specific microtiming bias (in seconds) from feel.json / IntervalGroove when present.
 */
function lookupFeelSwing(feel, rawStyle) {
  if (!feel || typeof feel !== 'object') return null;
  const entry = feel[rawStyle] || feel.styles?.[rawStyle] || null;
  if (!entry || typeof entry !== 'object') return null;
  const swing = Number.isFinite(entry.swing) ? entry.swing : null;
  const laybackMs = Number.isFinite(entry.laybackMs) ? entry.laybackMs : (Number.isFinite(entry.snareMs) ? entry.snareMs : null);
  return { swing, laybackMs };
}

/**
 * Create a phrase-coherent microrhythm clock per (style, seed).
 * Every role has an explicit musical timing relationship to the beat bin and its ensemble partners.
 */
export function createPocketClock(style = 'jazz', seed = 1, rawStyle = null) {
  const rng = mulberry32(mixSeed(seed, 'pocket:' + style));
  const feel = loadFeelJson();
  const feelHint = lookupFeelSwing(feel, rawStyle || style);

  // Correlated slow human drift per role (simple AR(1) bounded random walk in seconds)
  const driftState = { drums: 0, bass: 0, keys: 0, gtr: 0, gtr2: 0 };
  function driftMs(role, ampMs = 2.5) {
    const prev = driftState[role] || 0;
    const next = clamp(prev * 0.72 + (rng() * 2 - 1) * ampMs * 0.55, -ampMs, ampMs);
    driftState[role] = next;
    return next / 1000;
  }

  // Jazz swing curve scales inversely with tempo (Friberg & Sundstrom / Nelias 2022)
  function jazzSwingBeat(beatInBar, tempo) {
    const bInt = Math.floor(beatInBar + 1e-6);
    const frac = beatInBar - bInt;
    const baseRatio = clamp(0.66 - Math.max(0, tempo - 100) * 0.00075, 0.56, 0.66);
    const ratio = feelHint?.swing != null ? clamp(0.5 + feelHint.swing * 0.16, 0.54, 0.67) : baseRatio;
    if (Math.abs(frac - 0.5) < 0.04) return bInt + ratio + (frac - 0.5) * 0.3;
    if (Math.abs(frac - 2 / 3) < 0.03) return bInt + ratio;
    if (Math.abs(frac - 1 / 3) < 0.03) return bInt + Math.min(0.36, ratio * 0.52);
    return beatInBar;
  }

  // Funk / Neo-soul 16th swing lilt
  function sixteenSwingBeat(beatInBar, ratio = 0.53) {
    const sub = Math.floor(beatInBar * 2 + 1e-6) * 0.5;
    const frac16 = (beatInBar - sub) * 2;
    if (Math.abs(frac16 - 0.5) < 0.06) return sub + ratio * 0.5;
    return beatInBar;
  }

  function mapTime(bar, beatInBar, role, opts = {}) {
    const spb = bar.spb;
    const tempo = bar.tempo;
    let b = beatInBar;
    let offsetSec = 0;

    if (style === 'jazz') {
      b = jazzSwingBeat(beatInBar, tempo);
      const frac = beatInBar - Math.floor(beatInBar + 1e-6);
      const isDownbeat = frac < 0.06;
      const isOffbeat = frac > 0.42;

      if (role === 'bass') {
        // Walking bass sits slightly on top of the beat (-2 to -3.5 ms) for forward momentum
        offsetSec = (isDownbeat ? -0.003 : -0.0015) + driftMs('bass', 2.0);
      } else if (role === 'keys') {
        // Nelias et al. 2022: jazz piano subtly delays downbeats (+8..11 ms) while locking swung offbeats with ride
        offsetSec = (isDownbeat ? 0.0095 : isOffbeat ? 0.002 : 0.0045) + driftMs('keys', 2.6);
      } else if (role === 'gtr') {
        offsetSec = (isDownbeat ? 0.006 : 0.002) + driftMs('gtr', 2.2);
      } else if (role === 'drums') {
        const piece = opts.piece || 'R';
        if (piece === 'R' || piece === 'H' || piece === 'P') offsetSec = driftMs('drums', 1.6);
        else if (piece === 'S') offsetSec = (opts.ghost ? 0.004 : 0.007) + driftMs('drums', 2.2);
        else if (piece === 'K') offsetSec = (opts.ghost ? 0.0025 : -0.001) + driftMs('drums', 1.8);
      }
    } else if (style === 'funk') {
      b = sixteenSwingBeat(beatInBar, 0.525);
      const isKickLock = !!opts.lock;
      const sub16 = Math.round(beatInBar * 4) % 4;
      const isSync = sub16 === 1 || sub16 === 3;
      if (role === 'bass') {
        offsetSec = (isKickLock ? 0.0 : isSync ? -0.003 : -0.001) + driftMs('bass', 1.2);
      } else if (role === 'keys') {
        offsetSec = (isSync ? 0.0025 : 0.0045) + driftMs('keys', 1.8);
      } else if (role === 'gtr') {
        offsetSec = (sub16 === 2 ? 0.0018 : -0.0015) + driftMs('gtr', 1.5);
      } else if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (piece === 'S' && !opts.ghost ? 0.0055 : piece === 'K' ? 0 : driftMs('drums', 1.1));
      }
    } else if (style === 'neosoul') {
      b = sixteenSwingBeat(beatInBar, 0.555);
      const beatInt = Math.floor(beatInBar + 1e-6);
      const frac = beatInBar - beatInt;
      const isBeat1 = beatInt === 0 && frac < 0.05;
      const isBackbeat = (beatInt === 1 || beatInt === 3) && frac < 0.05;
      if (role === 'drums') {
        const piece = opts.piece || 'H';
        if (piece === 'K') offsetSec = (isBeat1 ? 0.001 : 0.013) + driftMs('drums', 2.2);
        else if (piece === 'S' || piece === 'X') offsetSec = (isBackbeat ? 0.019 : 0.011) + driftMs('drums', 2.2);
        else offsetSec = (frac > 0.4 ? 0.0085 : 0.003) + driftMs('drums', 1.8);
      } else if (role === 'bass') {
        offsetSec = (isBeat1 ? 0.005 : 0.012) + driftMs('bass', 2.2);
      } else if (role === 'keys') {
        offsetSec = (isBeat1 ? 0.009 : 0.014) + driftMs('keys', 2.6);
      } else if (role === 'gtr') {
        offsetSec = 0.011 + driftMs('gtr', 2.2);
      }
    } else if (style === 'blues') {
      b = jazzSwingBeat(beatInBar, Math.min(110, tempo));
      const frac = beatInBar - Math.floor(beatInBar + 1e-6);
      const isOff = frac > 0.42;
      if (role === 'bass') {
        offsetSec = (isOff ? 0.0035 : 0.0015) + driftMs('bass', 1.8);
      } else if (role === 'keys') {
        offsetSec = (isOff ? 0.0055 : 0.0075) + driftMs('keys', 2.2);
      } else if (role === 'gtr') {
        offsetSec = (isOff ? 0.0045 : 0.0065) + driftMs('gtr', 2.0);
      } else if (role === 'drums') {
        const piece = opts.piece || 'R';
        if (piece === 'S') offsetSec = (opts.ghost ? 0.005 : 0.011) + driftMs('drums', 2.0);
        else if (piece === 'K') offsetSec = 0.0012 + driftMs('drums', 1.4);
        else offsetSec = driftMs('drums', 1.6);
      }
    } else if (style === 'bossa') {
      const sub16 = Math.round(beatInBar * 4) % 4;
      const balanco = sub16 === 1 ? 0.0045 : sub16 === 3 ? -0.002 : 0;
      if (role === 'bass') {
        offsetSec = (sub16 === 0 ? 0 : 0.0018) + driftMs('bass', 1.4);
      } else if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (piece === 'X' ? 0.002 : 0) + balanco + driftMs('drums', 1.3);
      } else {
        offsetSec = 0.005 + balanco + driftMs(role, 2.0);
      }
    } else if (style === 'rock') {
      if (role === 'bass') {
        offsetSec = 0.0005 + driftMs('bass', 1.1);
      } else if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (piece === 'S' && !opts.ghost ? 0.0045 : 0) + driftMs('drums', 1.1);
      } else if (role === 'gtr' || role === 'keys') {
        offsetSec = 0.002 + driftMs(role, 1.4);
      }
    } else if (style === 'reggae') {
      b = sixteenSwingBeat(beatInBar, 0.54);
      const beatInt = Math.floor(beatInBar + 1e-6);
      const frac = beatInBar - beatInt;
      const isDrop = beatInt === 2 && frac < 0.06;
      const isSkank = Math.abs(frac - 0.5) < 0.06;
      if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (isDrop && (piece === 'K' || piece === 'X' || piece === 'S') ? 0.013 : 0.0025) + driftMs('drums', 1.8);
      } else if (role === 'bass') {
        offsetSec = (isDrop ? 0.011 : 0.008) + driftMs('bass', 2.0);
      } else {
        offsetSec = (isSkank ? 0.0045 : 0.0075) + driftMs(role, 1.8);
      }
    } else if (style === 'metal') {
      if (role === 'gtr') offsetSec = -0.005 + driftMs('gtr', 1.0);
      else if (role === 'gtr2') offsetSec = 0.005 + driftMs('gtr2', 1.0);
      else if (role === 'bass') offsetSec = 0.0004 + driftMs('bass', 0.9);
      else offsetSec = driftMs('drums', 0.8);
    }

    const t = bar.tStart + b * spb + offsetSec;
    return Math.max(0, t);
  }

  return { style, mapTime, feelAvailable: !!feel };
}

/**
 * Create a Drum-Locked Ensemble Clock anchored to the actual rendered drum pulse events
 * (whether generated by v2 or preserved from an authored tracks-v2.json bespoke pattern).
 * Pulls bass, guitar, and keys tightly into the drummer's live bar pocket (<= 5 ms jitter)
 * while keeping style-idiomatic role offsets intact.
 */
export function createDrumLockedClock(chart, drumEvents = [], style = 'jazz', seed = 1, rawStyle = null) {
  const base = createPocketClock(style, seed, rawStyle);
  const bars = chart?.bars || [];
  // Build per-bar lookup of primary pulse anchors (K, S, X, R, H) keyed by quarter-beat quantized bin
  const barAnchors = bars.map(() => new Map());
  const PRIORITY = { K: 5, S: 4, X: 4, R: 3, H: 2, P: 2 };

  for (const ev of drumEvents) {
    if (!ev || ev.inst !== 'drums' || !Number.isFinite(ev.t)) continue;
    const pri = PRIORITY[ev.p] || 1;
    if (pri < 2) continue;
    // Locate owning bar
    let bi = -1;
    for (let i = bars.length - 1; i >= 0; i--) {
      if (ev.t >= bars[i].tStart - 0.03) { bi = i; break; }
    }
    if (bi < 0) continue;
    const bar = bars[bi];
    const relBeat = (ev.t - bar.tStart) / Math.max(0.05, bar.spb);
    if (relBeat < -0.08 || relBeat >= bar.beatsPerBar + 0.08) continue;
    const bin = Math.round(relBeat * 12); // 1/12 beat resolution handles both 16ths and triplets cleanly
    const cur = barAnchors[bi].get(bin);
    if (!cur || pri > cur.pri) {
      barAnchors[bi].set(bin, { t: ev.t, pri, piece: ev.p });
    }
  }

  // Idiomatic relative micro-offsets (seconds) relative to the drummer's sounding hit
  const ROLE_REL = {
    jazz:    { bass: -0.0022, keys: 0.0065, gtr: 0.0045 },
    blues:   { bass:  0.0008, keys: 0.0050, gtr: 0.0038 },
    funk:    { bass:  0.0000, keys: 0.0030, gtr: -0.0012 },
    neosoul: { bass:  0.0045, keys: 0.0085, gtr: 0.0065 },
    bossa:   { bass:  0.0005, keys: 0.0042, gtr: 0.0035 },
    rock:    { bass:  0.0000, keys: 0.0020, gtr: 0.0012 },
    reggae:  { bass:  0.0015, keys: 0.0045, gtr: 0.0035 },
    metal:   { bass:  0.0000, keys: 0.0015, gtr: -0.0035, gtr2: 0.0035 },
  };
  const roleOff = ROLE_REL[style] || ROLE_REL.rock;

  function mapTime(bar, beatInBar, role, opts = {}) {
    const rawT = base.mapTime(bar, beatInBar, role, opts);
    if (role === 'drums' || !bar || bar.barIdx == null) return rawT;
    const anchors = barAnchors[bar.barIdx];
    if (!anchors || !anchors.size) return rawT;

    const idealBin = Math.round(((rawT - bar.tStart) / Math.max(0.05, bar.spb)) * 12);
    // Search exact or ±1 bin (within ~35 ms)
    let hit = anchors.get(idealBin) || anchors.get(idealBin - 1) || anchors.get(idealBin + 1) || null;
    if (!hit || Math.abs(hit.t - rawT) > 0.036) return rawT;

    const target = hit.t + (opts.lock ? 0 : (roleOff[role] || 0));
    const pull = role === 'bass' ? (opts.lock ? 0.88 : 0.72) : (role === 'gtr' ? 0.62 : 0.56);
    return Math.max(0, rawT + (target - rawT) * pull);
  }

  return {
    style,
    mapTime,
    feelAvailable: base.feelAvailable,
    drumLocked: true,
    hasKickAt(barIdx, beatInBar, tolBeats = 0.09) {
      const bar = bars[barIdx];
      const anchors = barAnchors[barIdx];
      if (!bar || !anchors) return false;
      for (const a of anchors.values()) {
        if (a.piece !== 'K') continue;
        const b = (a.t - bar.tStart) / Math.max(0.05, bar.spb);
        if (Math.abs(b - beatInBar) <= tolBeats) return true;
      }
      return false;
    },
  };
}
