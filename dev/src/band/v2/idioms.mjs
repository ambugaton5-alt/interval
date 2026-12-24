// Curated Harmonic-Relative Genre Idiom Corpus for Partner v2
// Pure isomorphic ES module (runs identically in Node and Browser AudioWorklet/WebAudio hosts).
import { clamp, mod12 } from './ir.mjs';

/**
 * Find the active chord span in a compiled VocabEngine IR chart at `globalBeat`.
 */
export function spanAtBeat(chart, globalBeat) {
  const spans = chart?.spans || [];
  if (!spans.length) return null;
  const wrapped = chart.totalBeats > 0 && globalBeat >= chart.totalBeats
    ? (globalBeat % chart.totalBeats)
    : Math.max(0, globalBeat);
  for (let i = spans.length - 1; i >= 0; i--) {
    if (wrapped >= spans[i].globalBeat - 1e-4) return spans[i];
  }
  return spans[0];
}

/**
 * Resolve a relative pitch role onto a concrete pitch class for a chord span.
 * Roles: 'root' | 'third' | 'fifth' | 'seventh' | 'ninth' | 'eleventh' | 'thirteenth' | number (scale degree 0..6)
 */
export function resolveRolePitchClass(spec, span) {
  if (!span) return 0;
  const r = span.rootPc;
  const scale = span.scalePcs || [r, mod12(r + 2), mod12(r + 4), mod12(r + 5), mod12(r + 7), mod12(r + 9), mod12(r + 11)];
  let basePc;
  switch (spec.role) {
    case 'root': basePc = r; break;
    case 'third': basePc = span.thirdPc ?? scale[2] ?? mod12(r + 4); break;
    case 'fifth': basePc = span.fifthPc ?? scale[4] ?? mod12(r + 7); break;
    case 'seventh': basePc = span.seventhPc ?? span.tensionPcs?.[0] ?? scale[6] ?? mod12(r + 10); break;
    case 'ninth': basePc = span.tensionPcs?.[0] ?? scale[1] ?? mod12(r + 2); break;
    case 'eleventh': basePc = scale[3] ?? mod12(r + 5); break;
    case 'thirteenth': basePc = span.tensionPcs?.[1] ?? scale[5] ?? mod12(r + 9); break;
    default: {
      const deg = spec.deg ?? 0;
      if (deg === 2 && span.thirdPc != null) basePc = span.thirdPc;
      else if (deg === 6 && span.seventhPc != null) basePc = span.seventhPc;
      else basePc = scale[((deg % scale.length) + scale.length) % scale.length];
    }
  }
  return mod12(basePc + (spec.chromOffset || 0));
}

export const GENRE_IDIOMS = {
  jazz: [
    {
      id: 'jazz-enclosure-3rd',
      style: 'jazz',
      density: 'mid',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.38, role: 'third', chromOffset: 2, vel: 0.68 },
        { beat: 1.0, dur: 0.34, role: 'third', chromOffset: -1, vel: 0.72 },
        { beat: 1.5, dur: 0.95, role: 'third', vel: 0.86, accent: true },
        { beat: 2.667, dur: 0.38, role: 'fifth', vel: 0.70 },
        { beat: 3.167, dur: 0.65, role: 'seventh', vel: 0.80 },
      ],
    },
    {
      id: 'jazz-bebop-descent',
      style: 'jazz',
      density: 'busy',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.42, role: 'ninth', vel: 0.78 },
        { beat: 0.5, dur: 0.34, role: 'root', vel: 0.72 },
        { beat: 1.0, dur: 0.38, role: 'seventh', vel: 0.84, accent: true },
        { beat: 1.5, dur: 0.34, role: 'thirteenth', vel: 0.70 },
        { beat: 2.0, dur: 0.36, role: 'fifth', vel: 0.76 },
        { beat: 2.5, dur: 0.34, role: 'third', chromOffset: 1, vel: 0.68 },
        { beat: 3.0, dur: 0.72, role: 'third', vel: 0.85 },
      ],
    },
    {
      id: 'jazz-miles-space',
      style: 'jazz',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 1.0, dur: 1.15, role: 'third', vel: 0.74, accent: true },
        { beat: 2.667, dur: 0.95, role: 'seventh', vel: 0.70 },
      ],
    },
    {
      id: 'jazz-triplet-turn',
      style: 'jazz',
      density: 'mid',
      registerBias: 1,
      role: 'cadence',
      notes: [
        { beat: 0.0, dur: 0.32, role: 'fifth', vel: 0.74 },
        { beat: 0.333, dur: 0.32, role: 'thirteenth', vel: 0.78 },
        { beat: 0.667, dur: 0.32, role: 'fifth', vel: 0.70 },
        { beat: 1.0, dur: 0.55, role: 'third', vel: 0.85, accent: true },
        { beat: 1.667, dur: 0.85, role: 'seventh', vel: 0.78 },
      ],
    },
    {
      id: 'jazz-quartal-lift',
      style: 'jazz',
      density: 'sparse',
      registerBias: -1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.75, role: 'seventh', vel: 0.72 },
        { beat: 1.5, dur: 0.85, role: 'third', vel: 0.80 },
        { beat: 2.667, dur: 0.95, role: 'ninth', vel: 0.75 },
      ],
    },
    {
      id: 'jazz-guide-cadence',
      style: 'jazz',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.0, dur: 0.70, role: 'seventh', vel: 0.76 },
        { beat: 1.0, dur: 1.20, role: 'third', vel: 0.84, accent: true },
      ],
    },
    {
      id: 'jazz-two-note-guide',
      style: 'jazz',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.5, dur: 0.45, role: 'seventh', vel: 0.74 },
        { beat: 1.5, dur: 1.05, role: 'third', vel: 0.82, accent: true },
      ],
    },
  ],

  funk: [
    {
      id: 'funk-pocket-stabs',
      style: 'funk',
      density: 'mid',
      registerBias: -1,
      role: 'answer',
      notes: [
        { beat: 0.75, dur: 0.22, role: 'third', vel: 0.82, accent: true },
        { beat: 1.5, dur: 0.22, role: 'seventh', vel: 0.74 },
        { beat: 2.25, dur: 0.20, role: 'ninth', vel: 0.76 },
        { beat: 3.0, dur: 0.45, role: 'third', vel: 0.84 },
      ],
    },
    {
      id: 'funk-dorian-16th',
      style: 'funk',
      density: 'busy',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.25, dur: 0.22, role: 'root', vel: 0.76 },
        { beat: 0.5, dur: 0.22, role: 'third', vel: 0.82 },
        { beat: 0.75, dur: 0.22, role: 'eleventh', vel: 0.72 },
        { beat: 1.0, dur: 0.35, role: 'fifth', vel: 0.86, accent: true },
        { beat: 1.75, dur: 0.22, role: 'thirteenth', vel: 0.75 },
        { beat: 2.25, dur: 0.25, role: 'seventh', vel: 0.80 },
        { beat: 2.75, dur: 0.45, role: 'third', vel: 0.84 },
      ],
    },
    {
      id: 'funk-sparse-low-jab',
      style: 'funk',
      density: 'sparse',
      registerBias: -1,
      role: 'answer',
      notes: [
        { beat: 1.75, dur: 0.24, role: 'seventh', vel: 0.80 },
        { beat: 2.5, dur: 0.42, role: 'third', vel: 0.84, accent: true },
      ],
    },
    {
      id: 'funk-clav-syncopate',
      style: 'funk',
      density: 'mid',
      registerBias: 0,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.24, role: 'root', vel: 0.84, accent: true },
        { beat: 1.25, dur: 0.22, role: 'third', chromOffset: -1, vel: 0.68 },
        { beat: 1.5, dur: 0.30, role: 'third', vel: 0.82 },
        { beat: 2.75, dur: 0.24, role: 'seventh', vel: 0.78 },
        { beat: 3.5, dur: 0.28, role: 'fifth', vel: 0.76 },
      ],
    },
    {
      id: 'funk-turn-resolve',
      style: 'funk',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.5, dur: 0.28, role: 'seventh', vel: 0.76 },
        { beat: 1.0, dur: 0.28, role: 'thirteenth', vel: 0.78 },
        { beat: 1.5, dur: 0.75, role: 'third', vel: 0.86, accent: true },
      ],
    },
    {
      id: 'funk-blues-curl',
      style: 'funk',
      density: 'mid',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.38, role: 'fifth', chromOffset: 1, vel: 0.72 },
        { beat: 1.0, dur: 0.35, role: 'fifth', vel: 0.80 },
        { beat: 1.75, dur: 0.45, role: 'third', vel: 0.84, bend: 0.5 },
        { beat: 2.5, dur: 0.55, role: 'root', vel: 0.78 },
      ],
    },
  ],

  neosoul: [
    {
      id: 'neosoul-9th-cascade',
      style: 'neosoul',
      density: 'mid',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.45, role: 'seventh', vel: 0.70 },
        { beat: 1.0, dur: 0.45, role: 'ninth', vel: 0.76 },
        { beat: 1.5, dur: 0.50, role: 'third', vel: 0.82, accent: true },
        { beat: 2.25, dur: 0.60, role: 'thirteenth', vel: 0.74 },
        { beat: 3.0, dur: 0.70, role: 'fifth', vel: 0.68 },
      ],
    },
    {
      id: 'neosoul-laidback-echo',
      style: 'neosoul',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 1.25, dur: 0.85, role: 'ninth', vel: 0.72 },
        { beat: 2.5, dur: 1.05, role: 'third', vel: 0.78, accent: true },
      ],
    },
    {
      id: 'neosoul-gospel-slide',
      style: 'neosoul',
      density: 'mid',
      registerBias: 0,
      role: 'call',
      notes: [
        { beat: 0.25, dur: 0.20, role: 'third', chromOffset: -1, vel: 0.62 },
        { beat: 0.5, dur: 0.65, role: 'third', vel: 0.80 },
        { beat: 1.5, dur: 0.45, role: 'fifth', vel: 0.74 },
        { beat: 2.25, dur: 0.45, role: 'seventh', vel: 0.76 },
        { beat: 3.0, dur: 0.70, role: 'ninth', vel: 0.74 },
      ],
    },
    {
      id: 'neosoul-pentatonic-bloom',
      style: 'neosoul',
      density: 'busy',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.30, role: 'eleventh', vel: 0.70 },
        { beat: 0.333, dur: 0.30, role: 'fifth', vel: 0.74 },
        { beat: 0.667, dur: 0.30, role: 'seventh', vel: 0.78 },
        { beat: 1.0, dur: 0.45, role: 'ninth', vel: 0.82, accent: true },
        { beat: 1.75, dur: 0.35, role: 'third', vel: 0.76 },
        { beat: 2.5, dur: 0.75, role: 'root', vel: 0.72 },
      ],
    },
    {
      id: 'neosoul-low-warmth',
      style: 'neosoul',
      density: 'sparse',
      registerBias: -1,
      role: 'answer',
      notes: [
        { beat: 0.75, dur: 0.90, role: 'seventh', vel: 0.70 },
        { beat: 2.0, dur: 1.10, role: 'third', vel: 0.76 },
      ],
    },
    {
      id: 'neosoul-alt-cadence',
      style: 'neosoul',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.5, dur: 0.55, role: 'seventh', vel: 0.74 },
        { beat: 1.25, dur: 1.15, role: 'third', vel: 0.82, accent: true },
      ],
    },
  ],

  blues: [
    {
      id: 'blues-vocal-bend',
      style: 'blues',
      density: 'sparse',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.667, dur: 0.75, role: 'eleventh', vel: 0.78, bend: 1.0 },
        { beat: 1.667, dur: 0.45, role: 'third', vel: 0.84, accent: true },
        { beat: 2.5, dur: 0.95, role: 'root', vel: 0.76 },
      ],
    },
    {
      id: 'blues-triplet-pickup',
      style: 'blues',
      density: 'mid',
      registerBias: 0,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.32, role: 'fifth', vel: 0.76 },
        { beat: 0.333, dur: 0.32, role: 'seventh', vel: 0.80 },
        { beat: 0.667, dur: 0.32, role: 'root', vel: 0.84 },
        { beat: 1.0, dur: 0.85, role: 'third', vel: 0.86, accent: true },
        { beat: 2.333, dur: 0.75, role: 'seventh', vel: 0.74 },
      ],
    },
    {
      id: 'blues-double-stop-feel',
      style: 'blues',
      density: 'sparse',
      registerBias: -1,
      role: 'answer',
      notes: [
        { beat: 1.0, dur: 0.65, role: 'seventh', vel: 0.78 },
        { beat: 2.0, dur: 0.90, role: 'third', vel: 0.82 },
      ],
    },
    {
      id: 'blues-blue5-drop',
      style: 'blues',
      density: 'mid',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.35, role: 'fifth', chromOffset: 1, vel: 0.74 },
        { beat: 1.0, dur: 0.35, role: 'fifth', vel: 0.80 },
        { beat: 1.5, dur: 0.35, role: 'eleventh', vel: 0.76 },
        { beat: 2.0, dur: 0.45, role: 'third', vel: 0.84 },
        { beat: 2.667, dur: 0.80, role: 'root', vel: 0.78 },
      ],
    },
    {
      id: 'blues-turnaround-fall',
      style: 'blues',
      density: 'mid',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.0, dur: 0.40, role: 'fifth', vel: 0.78 },
        { beat: 0.667, dur: 0.40, role: 'seventh', vel: 0.80 },
        { beat: 1.333, dur: 0.95, role: 'third', vel: 0.85, accent: true },
      ],
    },
    {
      id: 'blues-late-response',
      style: 'blues',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 1.333, dur: 0.80, role: 'third', vel: 0.80 },
        { beat: 2.5, dur: 0.95, role: 'root', vel: 0.75 },
      ],
    },
    {
      id: 'blues-two-note-turn',
      style: 'blues',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.667, dur: 0.55, role: 'seventh', vel: 0.78 },
        { beat: 1.667, dur: 1.05, role: 'third', vel: 0.84, accent: true },
      ],
    },
  ],

  metal: [
    {
      id: 'metal-phrygian-pedal',
      style: 'metal',
      density: 'busy',
      registerBias: -1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.22, role: 'root', vel: 0.90, accent: true },
        { beat: 0.5, dur: 0.22, deg: 1, vel: 0.82 },
        { beat: 1.0, dur: 0.22, role: 'root', vel: 0.88 },
        { beat: 1.5, dur: 0.22, role: 'third', vel: 0.84 },
        { beat: 2.0, dur: 0.22, role: 'root', vel: 0.88 },
        { beat: 2.5, dur: 0.45, role: 'fifth', vel: 0.86 },
      ],
    },
    {
      id: 'metal-harmonic-minor-run',
      style: 'metal',
      density: 'mid',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.24, role: 'fifth', vel: 0.82 },
        { beat: 0.75, dur: 0.24, deg: 5, vel: 0.80 },
        { beat: 1.0, dur: 0.45, role: 'third', vel: 0.88, accent: true },
        { beat: 1.75, dur: 0.35, deg: 1, vel: 0.82 },
        { beat: 2.25, dur: 0.85, role: 'root', vel: 0.90 },
      ],
    },
    {
      id: 'metal-half-time-scream',
      style: 'metal',
      density: 'sparse',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 1.05, role: 'fifth', vel: 0.86, bend: 1.0 },
        { beat: 2.0, dur: 1.15, role: 'root', vel: 0.88 },
      ],
    },
    {
      id: 'metal-tritone-answer',
      style: 'metal',
      density: 'sparse',
      registerBias: -1,
      role: 'cadence',
      notes: [
        { beat: 0.0, dur: 0.45, deg: 1, vel: 0.84 },
        { beat: 0.75, dur: 0.45, role: 'fifth', chromOffset: -1, vel: 0.82 },
        { beat: 1.5, dur: 0.95, role: 'root', vel: 0.90, accent: true },
      ],
    },
    {
      id: 'metal-arpeggio-sweep',
      style: 'metal',
      density: 'mid',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.24, role: 'root', vel: 0.82 },
        { beat: 0.333, dur: 0.24, role: 'third', vel: 0.80 },
        { beat: 0.667, dur: 0.24, role: 'fifth', vel: 0.84 },
        { beat: 1.0, dur: 0.55, deg: 1, vel: 0.88, accent: true },
        { beat: 2.0, dur: 0.75, role: 'root', vel: 0.86 },
      ],
    },
    {
      id: 'metal-syncopated-stab',
      style: 'metal',
      density: 'mid',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 0.75, dur: 0.35, role: 'third', vel: 0.86 },
        { beat: 1.75, dur: 0.35, deg: 1, vel: 0.84 },
        { beat: 2.5, dur: 0.70, role: 'root', vel: 0.90 },
      ],
    },
    {
      id: 'metal-two-note-answer',
      style: 'metal',
      density: 'sparse',
      registerBias: 1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.75, role: 'fifth', vel: 0.84, bend: 0.5 },
        { beat: 1.75, dur: 1.00, role: 'root', vel: 0.88, accent: true },
      ],
    },
    {
      id: 'metal-lead-cadence',
      style: 'metal',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.5, dur: 0.55, deg: 1, vel: 0.84 },
        { beat: 1.5, dur: 1.10, role: 'root', vel: 0.90, accent: true },
      ],
    },
  ],

  bossa: [
    {
      id: 'bossa-jobim-9th',
      style: 'bossa',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.90, role: 'ninth', vel: 0.74 },
        { beat: 1.5, dur: 0.55, role: 'third', vel: 0.76 },
        { beat: 2.5, dur: 1.10, role: 'thirteenth', vel: 0.78, accent: true },
      ],
    },
    {
      id: 'bossa-syncopated-cascade',
      style: 'bossa',
      density: 'mid',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.42, role: 'fifth', vel: 0.76 },
        { beat: 0.75, dur: 0.42, role: 'third', vel: 0.72 },
        { beat: 1.5, dur: 0.65, role: 'ninth', vel: 0.80, accent: true },
        { beat: 2.5, dur: 0.45, role: 'seventh', vel: 0.72 },
        { beat: 3.25, dur: 0.60, role: 'third', vel: 0.76 },
      ],
    },
    {
      id: 'bossa-gentle-turn',
      style: 'bossa',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.75, dur: 0.65, role: 'seventh', vel: 0.74 },
        { beat: 1.75, dur: 1.20, role: 'third', vel: 0.80, accent: true },
      ],
    },
    {
      id: 'bossa-samba-float',
      style: 'bossa',
      density: 'mid',
      registerBias: -1,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.35, role: 'root', vel: 0.72 },
        { beat: 1.25, dur: 0.45, role: 'third', vel: 0.76 },
        { beat: 2.0, dur: 0.45, role: 'fifth', vel: 0.78 },
        { beat: 2.75, dur: 0.90, role: 'ninth', vel: 0.80 },
      ],
    },
  ],

  rock: [
    {
      id: 'rock-anthem-hook',
      style: 'rock',
      density: 'mid',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.45, role: 'fifth', vel: 0.86, accent: true },
        { beat: 0.5, dur: 0.45, role: 'ninth', vel: 0.80 },
        { beat: 1.0, dur: 0.85, role: 'third', vel: 0.88, accent: true },
        { beat: 2.5, dur: 0.90, role: 'root', vel: 0.84 },
      ],
    },
    {
      id: 'rock-open-answer',
      style: 'rock',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.75, role: 'third', vel: 0.82 },
        { beat: 2.0, dur: 1.25, role: 'fifth', vel: 0.86, accent: true },
      ],
    },
    {
      id: 'rock-driving-climb',
      style: 'rock',
      density: 'busy',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.0, dur: 0.35, role: 'root', vel: 0.84 },
        { beat: 0.5, dur: 0.35, role: 'ninth', vel: 0.82 },
        { beat: 1.0, dur: 0.35, role: 'third', vel: 0.86 },
        { beat: 1.5, dur: 0.45, role: 'fifth', vel: 0.88, accent: true },
        { beat: 2.5, dur: 0.85, role: 'root', vel: 0.84 },
      ],
    },
    {
      id: 'rock-cadence-ring',
      style: 'rock',
      density: 'sparse',
      registerBias: 0,
      role: 'cadence',
      notes: [
        { beat: 0.5, dur: 0.50, role: 'fifth', vel: 0.82 },
        { beat: 1.5, dur: 1.35, role: 'third', vel: 0.88, accent: true },
      ],
    },
    {
      id: 'rock-two-note-answer',
      style: 'rock',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.55, role: 'seventh', vel: 0.78 },
        { beat: 1.75, dur: 1.15, role: 'third', vel: 0.86, accent: true },
      ],
    },
  ],

  reggae: [
    {
      id: 'reggae-dub-space',
      style: 'reggae',
      density: 'sparse',
      registerBias: 0,
      role: 'answer',
      notes: [
        { beat: 0.5, dur: 0.25, role: 'third', vel: 0.78 },
        { beat: 1.5, dur: 0.35, role: 'fifth', vel: 0.80 },
        { beat: 2.5, dur: 0.90, role: 'root', vel: 0.82 },
      ],
    },
    {
      id: 'reggae-melodic-echo',
      style: 'reggae',
      density: 'mid',
      registerBias: 1,
      role: 'call',
      notes: [
        { beat: 0.5, dur: 0.38, role: 'fifth', vel: 0.76 },
        { beat: 1.0, dur: 0.35, role: 'seventh', vel: 0.78 },
        { beat: 1.75, dur: 0.65, role: 'third', vel: 0.84, accent: true },
        { beat: 2.75, dur: 0.55, role: 'root', vel: 0.76 },
      ],
    },
    {
      id: 'reggae-skank-turn',
      style: 'reggae',
      density: 'sparse',
      registerBias: -1,
      role: 'cadence',
      notes: [
        { beat: 1.5, dur: 0.30, role: 'seventh', vel: 0.76 },
        { beat: 2.5, dur: 0.95, role: 'third', vel: 0.82, accent: true },
      ],
    },
  ],
};

/**
 * Realize a harmonic-relative idiom cell onto concrete MIDI notes on a compiled chart.
 */
export function realizeIdiomOnChart(idiom, chart, startBeat, opts = {}) {
  const {
    targetRange = [54, 80],
    targetCentroid = 65,
    maxNotes = 12,
    yieldBeat = Infinity,
  } = opts;

  const picked = [];
  let prevMidi = null;
  const specNotes = idiom.notes.slice(0, maxNotes);

  for (const spec of specNotes) {
    const gb = startBeat + spec.beat;
    if (gb >= startBeat + yieldBeat) break;
    const span = spanAtBeat(chart, gb);
    let pc = resolveRolePitchClass(spec, span);

    // Protect strong/accented notes from avoidPc (e.g. natural 4 on major chords unless chromatic offset)
    if (span && span.avoidPc === pc && !spec.chromOffset && (spec.accent || spec.beat % 1 < 0.15)) {
      pc = span.thirdPc ?? span.fifthPc ?? span.rootPc;
    }

    const anchor = prevMidi != null ? prevMidi : targetCentroid;
    let best = targetRange[0] + mod12(pc - mod12(targetRange[0]));
    let bestDist = Infinity;
    for (let m = best; m <= targetRange[1]; m += 12) {
      const dist = Math.abs(m - anchor) + Math.abs(m - targetCentroid) * 0.35;
      if (dist < bestDist) {
        bestDist = dist;
        best = m;
      }
    }
    const midi = clamp(best, targetRange[0], targetRange[1]);
    prevMidi = midi;

    picked.push({
      beatOffset: spec.beat,
      durBeats: clamp(spec.dur, 0.16, Math.max(0.2, yieldBeat - spec.beat)),
      midi,
      vel: clamp(spec.vel ?? 0.76, 0.35, 0.96),
      bendSemis: spec.bend || 0,
      accent: !!spec.accent,
      isChordTone: !spec.chromOffset && span ? span.chordPcs.includes(mod12(midi)) : false,
    });
  }
  return picked;
}
