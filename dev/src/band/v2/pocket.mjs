// Instrument-Relational Beat-Bin Pocket Clock (Danielsen 2010, Butterfield 2006, Nelias 2022, Witek 2014)
import { clamp, mulberry32, mixSeed } from './ir.mjs';

const fs = globalThis.process?.getBuiltinModule?.('node:fs') || null;
let cachedFeel = null;
function loadFeelJson() {
  if (cachedFeel !== null) return cachedFeel;
  if (!fs) { cachedFeel = false; return cachedFeel; }
  try {
    cachedFeel = JSON.parse(fs.readFileSync('feel.json', 'utf8'));
  } catch {
    cachedFeel = false;
  }
  return cachedFeel;
}

/**
 * Create a phrase-coherent microrhythm clock per (style, seed).
 * Every role has an explicit musical timing relationship to the beat bin and its ensemble partners.
 */
export function createPocketClock(style = 'jazz', seed = 1) {
  const rng = mulberry32(mixSeed(seed, 'pocket:' + style));
  const feel = loadFeelJson();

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
    const ratio = clamp(0.66 - Math.max(0, tempo - 100) * 0.00075, 0.56, 0.66);
    // Map straight 8th offbeat (~0.5) to swung offbeat; leave exact triplet subdivisions (~0.333, ~0.667) smooth
    if (Math.abs(frac - 0.5) < 0.04) return bInt + ratio + (frac - 0.5) * 0.3;
    if (Math.abs(frac - 2 / 3) < 0.03) return bInt + ratio;
    if (Math.abs(frac - 1 / 3) < 0.03) return bInt + Math.min(0.36, ratio * 0.52);
    return beatInBar;
  }

  // Funk / Neo-soul 16th swing lilt
  function sixteenSwingBeat(beatInBar, ratio = 0.53) {
    const sub = Math.floor(beatInBar * 2 + 1e-6) * 0.5;
    const frac16 = (beatInBar - sub) * 2; // 0..1 inside the eighth note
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
        // Walking bass sits slightly on top of the beat (-2 to -4 ms) for forward momentum
        offsetSec = (isDownbeat ? -0.003 : -0.0015) + driftMs('bass', 2.2);
      } else if (role === 'keys') {
        // Nelias et al. 2022: jazz piano subtly delays downbeats (+8..13 ms) while locking swung offbeats with ride
        offsetSec = (isDownbeat ? 0.010 : isOffbeat ? 0.002 : 0.005) + driftMs('keys', 3.0);
      } else if (role === 'drums') {
        const piece = opts.piece || 'R';
        if (piece === 'R' || piece === 'H' || piece === 'P') offsetSec = driftMs('drums', 1.8);
        else if (piece === 'S') offsetSec = (opts.ghost ? 0.004 : 0.007) + driftMs('drums', 2.5);
        else if (piece === 'K') offsetSec = (opts.ghost ? 0.003 : -0.001) + driftMs('drums', 2.0);
      }
    } else if (style === 'funk') {
      b = sixteenSwingBeat(beatInBar, 0.525);
      const isKickLock = !!opts.lock;
      const sub16 = Math.round(beatInBar * 4) % 4;
      const isSync = sub16 === 1 || sub16 === 3;
      if (role === 'bass') {
        // Tight unison with kick on beat 1/locks; crisp push (-3 ms) on syncopated pickups
        offsetSec = (isKickLock ? 0.0 : isSync ? -0.0035 : -0.001) + driftMs('bass', 1.4);
      } else if (role === 'keys') {
        offsetSec = (isSync ? 0.003 : 0.005) + driftMs('keys', 2.0);
      } else if (role === 'gtr') {
        // Scratch guitar leans tightly forward on 16th upstrokes
        offsetSec = (sub16 === 2 ? 0.002 : -0.0015) + driftMs('gtr', 1.6);
      } else if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (piece === 'S' && !opts.ghost ? 0.006 : piece === 'K' ? 0 : driftMs('drums', 1.2));
      }
    } else if (style === 'neosoul') {
      // Asymmetrical Dilla / Questlove beat bin:
      // Kick Beat 1 is solid; later syncopated kicks drag (+12..18 ms); snare sits deep in the pocket (+18..24 ms)
      b = sixteenSwingBeat(beatInBar, 0.555);
      const beatInt = Math.floor(beatInBar + 1e-6);
      const frac = beatInBar - beatInt;
      const isBeat1 = beatInt === 0 && frac < 0.05;
      const isBackbeat = (beatInt === 1 || beatInt === 3) && frac < 0.05;
      if (role === 'drums') {
        const piece = opts.piece || 'H';
        if (piece === 'K') offsetSec = (isBeat1 ? 0.001 : 0.014) + driftMs('drums', 2.5);
        else if (piece === 'S' || piece === 'X') offsetSec = (isBackbeat ? 0.020 : 0.012) + driftMs('drums', 2.5);
        else offsetSec = (frac > 0.4 ? 0.009 : 0.003) + driftMs('drums', 2.0);
      } else if (role === 'bass') {
        // Neo-soul bass leans slightly behind kick on beat 1 (+6 ms) and melts into late kicks (+14 ms)
        offsetSec = (isBeat1 ? 0.006 : 0.013) + driftMs('bass', 2.5);
      } else if (role === 'keys') {
        offsetSec = (isBeat1 ? 0.010 : 0.016) + driftMs('keys', 3.0);
      } else if (role === 'gtr') {
        offsetSec = 0.012 + driftMs('gtr', 2.5);
      }
    } else if (style === 'blues') {
      // Deep triplet shuffle pocket (warm backbeat snare layback + swung shuffle offbeats)
      b = jazzSwingBeat(beatInBar, Math.min(110, tempo));
      const frac = beatInBar - Math.floor(beatInBar + 1e-6);
      const isOff = frac > 0.42;
      if (role === 'bass') {
        offsetSec = (isOff ? 0.004 : 0.002) + driftMs('bass', 2.0);
      } else if (role === 'keys') {
        offsetSec = (isOff ? 0.006 : 0.008) + driftMs('keys', 2.5);
      } else if (role === 'gtr') {
        offsetSec = (isOff ? 0.005 : 0.007) + driftMs('gtr', 2.2);
      } else if (role === 'drums') {
        const piece = opts.piece || 'R';
        if (piece === 'S') offsetSec = (opts.ghost ? 0.006 : 0.012) + driftMs('drums', 2.2);
        else if (piece === 'K') offsetSec = 0.0015 + driftMs('drums', 1.6);
        else offsetSec = driftMs('drums', 1.8);
      }
    } else if (style === 'bossa') {
      // Straight 16ths with gentle Brazilian balanco on alternating 16th upbeats
      const sub16 = Math.round(beatInBar * 4) % 4;
      const balanco = sub16 === 1 ? 0.005 : sub16 === 3 ? -0.002 : 0;
      if (role === 'bass') {
        offsetSec = (sub16 === 0 ? 0 : 0.002) + driftMs('bass', 1.6);
      } else if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (piece === 'X' ? 0.002 : 0) + balanco + driftMs('drums', 1.4);
      } else {
        offsetSec = 0.006 + balanco + driftMs(role, 2.2);
      }
    } else if (style === 'rock') {
      // Straight 8ths/16ths with grounded kick/bass lock and solid backbeat snare
      if (role === 'bass') {
        offsetSec = 0.0005 + driftMs('bass', 1.2);
      } else if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (piece === 'S' && !opts.ghost ? 0.005 : 0) + driftMs('drums', 1.2);
      } else if (role === 'gtr' || role === 'keys') {
        offsetSec = 0.002 + driftMs(role, 1.5);
      }
    } else if (style === 'reggae') {
      // Heavy One-Drop beat 3 lock + relaxed 16th skank bounce
      b = sixteenSwingBeat(beatInBar, 0.54);
      const beatInt = Math.floor(beatInBar + 1e-6);
      const frac = beatInBar - beatInt;
      const isDrop = beatInt === 2 && frac < 0.06;
      const isSkank = Math.abs(frac - 0.5) < 0.06;
      if (role === 'drums') {
        const piece = opts.piece || 'H';
        offsetSec = (isDrop && (piece === 'K' || piece === 'X' || piece === 'S') ? 0.014 : 0.003) + driftMs('drums', 2.0);
      } else if (role === 'bass') {
        offsetSec = (isDrop ? 0.012 : 0.009) + driftMs('bass', 2.2);
      } else {
        offsetSec = (isSkank ? 0.005 : 0.008) + driftMs(role, 2.0);
      }
    } else if (style === 'metal') {
      // Razor-tight downbeat & double-kick pocket; L/R guitar subtle micro-spread
      if (role === 'gtr') offsetSec = -0.0055 + driftMs('gtr', 1.2);
      else if (role === 'gtr2') offsetSec = 0.0055 + driftMs('gtr2', 1.2);
      else if (role === 'bass') offsetSec = 0.0005 + driftMs('bass', 1.0);
      else offsetSec = driftMs('drums', 0.9);
    }

    const t = bar.tStart + b * spb + offsetSec;
    return Math.max(0, t);
  }

  return { style, mapTime, feelAvailable: !!feel };
}
