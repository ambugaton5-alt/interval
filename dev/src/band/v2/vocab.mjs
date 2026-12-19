// Curated Performance-Derived Phrase Vocabularies + Optional Corpus MIDI Ingestion
import { parseMidi } from './midi-io.mjs';

const fs = globalThis.process?.getBuiltinModule?.('node:fs') || null;
const path = globalThis.process?.getBuiltinModule?.('node:path') || null;

/**
 * Optionally ingest any external .mid phrases placed under dev/sound-lab/vocab-engine/corpus/
 * (e.g. Groove MIDI, Jazz Trio DB, Weimar, GuitarSet). Each 4/4 bar of MIDI becomes a
 * normalized comping cell indexed by density.
 */
export function loadExternalCorpus(corpusDir = 'dev/sound-lab/vocab-engine/corpus') {
  const extra = { jazzComp: [] };
  if (!fs || !path || !fs.existsSync(corpusDir)) return extra;
  const files = fs.readdirSync(corpusDir).filter((f) => /\.midi?$/i.test(f)).sort();
  for (const f of files) {
    try {
      const parsed = parseMidi(fs.readFileSync(path.join(corpusDir, f)));
      // Bucket notes by 4-beat bar into density-tagged comping templates
      const byBar = new Map();
      for (const n of parsed.notes) {
        if (n.ch === 9) continue;
        const bar = Math.floor(n.beat / 4);
        if (!byBar.has(bar)) byBar.set(bar, []);
        byBar.get(bar).push({ beat: n.beat - bar * 4, dur: n.dur, vel: n.vel, midi: n.midi });
      }
      for (const [, ns] of byBar) {
        // Group near-simultaneous chord attacks within 60 ms
        const hits = [];
        for (const n of ns) {
          const prev = hits[hits.length - 1];
          if (prev && Math.abs(n.beat - prev.beat) < 0.08) {
            prev.dur = Math.max(prev.dur, n.dur);
            prev.vel = Math.max(prev.vel, n.vel);
          } else {
            hits.push({ beat: +n.beat.toFixed(3), dur: +Math.min(2.2, n.dur).toFixed(3), vel: +n.vel.toFixed(2), anticipate: n.beat >= 3.45 });
          }
        }
        if (hits.length >= 1 && hits.length <= 6) {
          const density = hits.length <= 2 ? 'sparse' : hits.length <= 3 ? 'conversational' : 'active';
          extra.jazzComp.push({ id: `corpus:${f}:${hits.length}`, density, bars: [hits] });
        }
      }
    } catch {}
  }
  return extra;
}

// ============================================================================
// JAZZ COMPING PHRASE VOCABULARY (2-bar conversational cells in 4/4; adapted for any meter)
// beat: 0..4 inside bar; anticipate: true means hit voices the UPCOMING chord span!
// roll: bottom-to-top micro-spread; short: sharp percussive stab vs sustained pad
// ============================================================================
export const JAZZ_COMP_CELLS = [
  // Sparse (used when human soloist is dense/active or during spacious intros)
  { id: 'jz-sp-charleston', density: 'sparse', bars: [
    [{ beat: 0.0, dur: 1.35, vel: 0.68 }, { beat: 1.667, dur: 0.9, vel: 0.54 }],
    [{ beat: 2.667, dur: 1.0, vel: 0.58 }],
  ]},
  { id: 'jz-sp-float-and2', density: 'sparse', bars: [
    [{ beat: 1.667, dur: 1.6, vel: 0.60 }],
    [{ beat: 3.667, dur: 0.95, vel: 0.64, anticipate: true }],
  ]},
  { id: 'jz-sp-breath', density: 'sparse', bars: [
    [{ beat: 0.667, dur: 1.1, vel: 0.56 }],
    [],
  ]},
  { id: 'jz-sp-and4-hold', density: 'sparse', bars: [
    [{ beat: 3.667, dur: 1.75, vel: 0.66, anticipate: true }],
    [{ beat: 2.0, dur: 0.75, vel: 0.52 }],
  ]},
  { id: 'jz-sp-two-four', density: 'sparse', bars: [
    [{ beat: 1.0, dur: 0.55, vel: 0.55 }, { beat: 3.667, dur: 1.1, vel: 0.62, anticipate: true }],
    [{ beat: 1.667, dur: 1.1, vel: 0.54 }],
  ]},

  // Conversational (balanced swinging comping — Red Garland / Wynton Kelly idioms)
  { id: 'jz-cv-red-garland', density: 'conversational', bars: [
    [{ beat: 0.667, dur: 0.4, vel: 0.64 }, { beat: 1.667, dur: 1.2, vel: 0.70 }, { beat: 3.667, dur: 0.95, vel: 0.72, anticipate: true }],
    [{ beat: 1.667, dur: 1.15, vel: 0.62 }, { beat: 3.0, dur: 0.45, vel: 0.56 }],
  ]},
  { id: 'jz-cv-charleston-push', density: 'conversational', bars: [
    [{ beat: 0.0, dur: 1.2, vel: 0.74 }, { beat: 1.667, dur: 0.45, vel: 0.60 }, { beat: 2.667, dur: 1.1, vel: 0.68 }],
    [{ beat: 1.0, dur: 0.35, vel: 0.56 }, { beat: 2.667, dur: 0.85, vel: 0.66 }],
  ]},
  { id: 'jz-cv-upbeat-answer', density: 'conversational', bars: [
    [{ beat: 0.667, dur: 0.45, vel: 0.62 }, { beat: 2.667, dur: 1.0, vel: 0.68 }],
    [{ beat: 0.667, dur: 0.38, vel: 0.60 }, { beat: 1.667, dur: 0.95, vel: 0.66 }, { beat: 3.667, dur: 0.85, vel: 0.69, anticipate: true }],
  ]},
  { id: 'jz-cv-four-on-top', density: 'conversational', bars: [
    [{ beat: 1.0, dur: 0.55, vel: 0.62 }, { beat: 2.667, dur: 0.45, vel: 0.64 }, { beat: 3.667, dur: 1.1, vel: 0.71, anticipate: true }],
    [{ beat: 2.0, dur: 0.5, vel: 0.58 }, { beat: 3.0, dur: 0.85, vel: 0.64 }],
  ]},
  { id: 'jz-cv-wynton-snap', density: 'conversational', bars: [
    [{ beat: 0.0, dur: 0.42, vel: 0.72 }, { beat: 1.667, dur: 1.35, vel: 0.69 }],
    [{ beat: 0.667, dur: 0.35, vel: 0.58 }, { beat: 2.0, dur: 0.42, vel: 0.65 }, { beat: 3.667, dur: 1.05, vel: 0.70, anticipate: true }],
  ]},
  { id: 'jz-cv-delayed-pad', density: 'conversational', bars: [
    [{ beat: 0.667, dur: 1.9, vel: 0.65 }, { beat: 3.667, dur: 0.5, vel: 0.58, anticipate: true }],
    [{ beat: 1.667, dur: 1.5, vel: 0.64 }],
  ]},
  { id: 'jz-cv-bill-evans-float', density: 'conversational', bars: [
    [{ beat: 0.0, dur: 1.55, vel: 0.66 }, { beat: 2.667, dur: 1.05, vel: 0.62 }],
    [{ beat: 1.667, dur: 1.35, vel: 0.64 }, { beat: 3.667, dur: 0.90, vel: 0.67, anticipate: true }],
  ]},
  { id: 'jz-cv-mccoy-quartal', density: 'conversational', bars: [
    [{ beat: 0.667, dur: 0.55, vel: 0.68 }, { beat: 1.667, dur: 0.95, vel: 0.72 }, { beat: 3.0, dur: 0.45, vel: 0.60 }],
    [{ beat: 0.667, dur: 1.15, vel: 0.66 }, { beat: 2.667, dur: 0.95, vel: 0.70 }],
  ]},

  // Active (used inside player gaps / conversational replies / choruses building momentum)
  { id: 'jz-ac-call-burst', density: 'active', bars: [
    [{ beat: 0.0, dur: 0.35, vel: 0.75 }, { beat: 0.667, dur: 0.38, vel: 0.66 }, { beat: 1.667, dur: 0.9, vel: 0.74 }, { beat: 3.667, dur: 0.9, vel: 0.76, anticipate: true }],
    [{ beat: 0.667, dur: 0.4, vel: 0.64 }, { beat: 2.0, dur: 0.4, vel: 0.70 }, { beat: 2.667, dur: 0.95, vel: 0.74 }],
  ]},
  { id: 'jz-ac-syncopated-riff', density: 'active', bars: [
    [{ beat: 0.667, dur: 0.4, vel: 0.68 }, { beat: 1.667, dur: 0.42, vel: 0.72 }, { beat: 2.667, dur: 0.95, vel: 0.74 }],
    [{ beat: 0.0, dur: 0.45, vel: 0.76 }, { beat: 1.667, dur: 0.35, vel: 0.66 }, { beat: 2.667, dur: 0.45, vel: 0.70 }, { beat: 3.667, dur: 1.0, vel: 0.75, anticipate: true }],
  ]},
  { id: 'jz-ac-monk-punch', density: 'active', bars: [
    [{ beat: 0.0, dur: 0.32, vel: 0.78 }, { beat: 1.0, dur: 0.32, vel: 0.68 }, { beat: 2.667, dur: 1.15, vel: 0.74 }],
    [{ beat: 0.667, dur: 0.42, vel: 0.69 }, { beat: 2.0, dur: 0.38, vel: 0.72 }, { beat: 3.667, dur: 0.95, vel: 0.75, anticipate: true }],
  ]},

  // Turnaround (phrase ends / bars 4 & 8 — highlights dominant & resolution cleanly)
  { id: 'jz-ta-push', density: 'turnaround', bars: [
    [{ beat: 0.667, dur: 0.9, vel: 0.68 }, { beat: 2.0, dur: 0.45, vel: 0.66 }, { beat: 3.667, dur: 1.05, vel: 0.75, anticipate: true }],
    [{ beat: 1.667, dur: 1.25, vel: 0.68 }],
  ]},
  { id: 'jz-ta-clear-ring', density: 'turnaround', bars: [
    [{ beat: 0.0, dur: 1.6, vel: 0.76 }, { beat: 2.667, dur: 0.95, vel: 0.70 }],
    [{ beat: 0.667, dur: 1.4, vel: 0.67 }, { beat: 3.667, dur: 0.95, vel: 0.72, anticipate: true }],
  ]},
];

// ============================================================================
// JAZZ RIDE & COMPING DRUMS BANK
// ============================================================================
export const JAZZ_DRUM_CELLS = [
  {
    id: 'jz-dr-classic',
    ride: [
      { beat: 0, p: 'R', v: 0.78 }, { beat: 1, p: 'R', v: 0.84 }, { beat: 1.667, p: 'R', v: 0.62 },
      { beat: 2, p: 'R', v: 0.76 }, { beat: 3, p: 'R', v: 0.84 }, { beat: 3.667, p: 'R', v: 0.64 },
    ],
    snareChatter: [
      [{ beat: 0.667, p: 'S', v: 0.24, ghost: true }, { beat: 2.667, p: 'S', v: 0.34, ghost: true }],
      [{ beat: 1.667, p: 'S', v: 0.32, ghost: true }, { beat: 3.0, p: 'S', v: 0.42 }, { beat: 3.667, p: 'S', v: 0.28, ghost: true }],
      [{ beat: 0.667, p: 'S', v: 0.26, ghost: true }, { beat: 2.0, p: 'X', v: 0.40 }, { beat: 3.667, p: 'K', v: 0.42, ghost: true }],
    ],
  },
  {
    id: 'jz-dr-skip-swing',
    ride: [
      { beat: 0, p: 'R', v: 0.78 }, { beat: 0.667, p: 'R', v: 0.56 }, { beat: 1, p: 'R', v: 0.84 }, { beat: 1.667, p: 'R', v: 0.64 },
      { beat: 2, p: 'R', v: 0.76 }, { beat: 3, p: 'R', v: 0.84 }, { beat: 3.667, p: 'R', v: 0.64 },
    ],
    snareChatter: [
      [{ beat: 1.333, p: 'S', v: 0.22, ghost: true }, { beat: 2.667, p: 'S', v: 0.38, ghost: true }],
      [{ beat: 1.667, p: 'S', v: 0.40 }, { beat: 3.333, p: 'S', v: 0.25, ghost: true }, { beat: 3.667, p: 'K', v: 0.45 }],
      [{ beat: 2.667, p: 'K', v: 0.40 }, { beat: 3.667, p: 'S', v: 0.46 }],
    ],
  },
  {
    id: 'jz-dr-broken',
    ride: [
      { beat: 0, p: 'R', v: 0.80 }, { beat: 1.667, p: 'R', v: 0.68 },
      { beat: 2, p: 'R', v: 0.76 }, { beat: 2.667, p: 'R', v: 0.58 }, { beat: 3, p: 'R', v: 0.85 }, { beat: 3.667, p: 'R', v: 0.66 },
    ],
    snareChatter: [
      [{ beat: 0.667, p: 'K', v: 0.38, ghost: true }, { beat: 2.0, p: 'S', v: 0.30, ghost: true }],
      [{ beat: 1.0, p: 'S', v: 0.38 }, { beat: 2.667, p: 'S', v: 0.44 }, { beat: 3.667, p: 'S', v: 0.30, ghost: true }],
    ],
  },
];

// ============================================================================
// FUNK INTERLOCKING ENSEMBLE POCKET BANKS (Shared 16th-note Negative Space)
// Subdivisions in beats (step 0.25 = 16th note). Roles never crowd the same grid!
// ============================================================================
export const FUNK_POCKETS = [
  {
    id: 'fk-meters-1',
    bars: [
      {
        drums: { K: [0, 1.75, 2.5], S: [1, 3], S_ghost: [0.75, 1.75, 2.25, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.75] },
        bass:  [{ b: 0, d: 0.42, t: 'root', v: 0.92 }, { b: 0.75, d: 0.20, t: 'ghost', v: 0.48 }, { b: 1.5, d: 0.22, t: 'fifth', v: 0.74 }, { b: 1.75, d: 0.48, t: 'octave', v: 0.88 }, { b: 2.5, d: 0.42, t: 'root', v: 0.86 }, { b: 3.25, d: 0.35, t: 'seventh', v: 0.76 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0.5, d: 0.28, v: 0.72 }, { b: 2.0, d: 0.45, v: 0.78 }, { b: 3.0, d: 0.24, v: 0.66 }],
        gtr:   [{ b: 0.25, d: 0.14, v: 0.44, mute: 0.85 }, { b: 1.25, d: 0.18, v: 0.76, mute: 0.15 }, { b: 1.5, d: 0.14, v: 0.42, mute: 0.85 }, { b: 2.75, d: 0.18, v: 0.74, mute: 0.15 }, { b: 3.5, d: 0.18, v: 0.78, mute: 0.20 }],
      },
      {
        drums: { K: [0, 0.75, 2.5], S: [1, 3], S_ghost: [1.75, 2.75, 3.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3], O: [3.5] },
        bass:  [{ b: 0, d: 0.45, t: 'root', v: 0.92 }, { b: 0.75, d: 0.22, t: 'root', v: 0.85 }, { b: 1.5, d: 0.38, t: 'third', v: 0.82 }, { b: 2.5, d: 0.42, t: 'fifth', v: 0.86 }, { b: 3.5, d: 0.42, t: 'seventh', v: 0.84 }],
        keys:  [{ b: 1.0, d: 0.28, v: 0.74 }, { b: 1.75, d: 0.32, v: 0.68 }, { b: 2.75, d: 0.65, v: 0.76 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.72, mute: 0.2 }, { b: 1.25, d: 0.14, v: 0.42, mute: 0.85 }, { b: 2.25, d: 0.18, v: 0.78, mute: 0.12 }, { b: 3.25, d: 0.14, v: 0.44, mute: 0.85 }, { b: 3.75, d: 0.18, v: 0.70, mute: 0.25 }],
      },
    ],
  },
  {
    id: 'fk-jb-one',
    bars: [
      {
        drums: { K: [0, 2.25, 3.5], S: [1, 3], S_ghost: [0.5, 1.75, 2.75], H: [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 3.5], O: [1.75] },
        bass:  [{ b: 0, d: 0.55, t: 'root', v: 0.94 }, { b: 1.25, d: 0.20, t: 'ghost', v: 0.50 }, { b: 1.75, d: 0.32, t: 'fifth', v: 0.82 }, { b: 2.25, d: 0.42, t: 'octave', v: 0.88 }, { b: 3.0, d: 0.24, t: 'seventh', v: 0.76 }, { b: 3.5, d: 0.38, t: 'approach', v: 0.84 }],
        keys:  [{ b: 0.75, d: 0.25, v: 0.74 }, { b: 1.5, d: 0.22, v: 0.68 }, { b: 2.75, d: 0.28, v: 0.78 }],
        gtr:   [{ b: 0.5, d: 0.16, v: 0.70, mute: 0.22 }, { b: 1.0, d: 0.14, v: 0.44, mute: 0.85 }, { b: 2.0, d: 0.16, v: 0.76, mute: 0.15 }, { b: 2.5, d: 0.14, v: 0.45, mute: 0.85 }, { b: 3.25, d: 0.18, v: 0.74, mute: 0.18 }],
      },
      {
        drums: { K: [0, 1.5, 2.5], S: [1, 3], S_ghost: [0.75, 2.25, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [2.75] },
        bass:  [{ b: 0, d: 0.48, t: 'root', v: 0.94 }, { b: 1.0, d: 0.20, t: 'ghost', v: 0.46 }, { b: 1.5, d: 0.40, t: 'third', v: 0.84 }, { b: 2.0, d: 0.30, t: 'fifth', v: 0.78 }, { b: 2.5, d: 0.45, t: 'octave', v: 0.88 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.82 }],
        keys:  [{ b: 0.5, d: 0.26, v: 0.72 }, { b: 2.25, d: 0.38, v: 0.76 }, { b: 3.25, d: 0.32, v: 0.70 }],
        gtr:   [{ b: 0.75, d: 0.16, v: 0.74, mute: 0.15 }, { b: 1.25, d: 0.14, v: 0.42, mute: 0.85 }, { b: 1.75, d: 0.16, v: 0.70, mute: 0.20 }, { b: 3.0, d: 0.14, v: 0.46, mute: 0.85 }, { b: 3.5, d: 0.20, v: 0.78, mute: 0.15 }],
      },
    ],
  },
  {
    id: 'fk-vulf-tight',
    bars: [
      {
        drums: { K: [0, 0.75, 2.0, 2.75], S: [1, 3], S_ghost: [1.75, 3.5], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.35, t: 'root', v: 0.90 }, { b: 0.75, d: 0.32, t: 'fifth', v: 0.84 }, { b: 1.25, d: 0.20, t: 'ghost', v: 0.48 }, { b: 1.5, d: 0.24, t: 'seventh', v: 0.78 }, { b: 2.0, d: 0.36, t: 'root', v: 0.90 }, { b: 2.75, d: 0.28, t: 'octave', v: 0.86 }, { b: 3.5, d: 0.35, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0.5, d: 0.22, v: 0.74 }, { b: 1.75, d: 0.24, v: 0.70 }, { b: 3.0, d: 0.26, v: 0.76 }, { b: 3.75, d: 0.22, v: 0.68, anticipate: true }],
        gtr:   [{ b: 1.0, d: 0.15, v: 0.72, mute: 0.18 }, { b: 2.25, d: 0.15, v: 0.70, mute: 0.18 }, { b: 2.5, d: 0.14, v: 0.42, mute: 0.85 }, { b: 3.25, d: 0.18, v: 0.76, mute: 0.15 }],
      },
      {
        drums: { K: [0, 0.75, 2.5], S: [1, 3], S_ghost: [1.5, 3.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.75] },
        bass:  [{ b: 0, d: 0.36, t: 'root', v: 0.92 }, { b: 0.75, d: 0.28, t: 'octave', v: 0.84 }, { b: 1.75, d: 0.24, t: 'third', v: 0.78 }, { b: 2.5, d: 0.44, t: 'root', v: 0.88 }, { b: 3.25, d: 0.22, t: 'fifth', v: 0.78 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.84 }],
        keys:  [{ b: 0.5, d: 0.24, v: 0.74 }, { b: 2.0, d: 0.36, v: 0.76 }, { b: 3.5, d: 0.26, v: 0.72 }],
        gtr:   [{ b: 1.0, d: 0.15, v: 0.72, mute: 0.15 }, { b: 1.25, d: 0.14, v: 0.42, mute: 0.85 }, { b: 2.25, d: 0.16, v: 0.74, mute: 0.18 }, { b: 2.75, d: 0.15, v: 0.68, mute: 0.25 }, { b: 3.0, d: 0.14, v: 0.44, mute: 0.85 }],
      },
    ],
  },
  {
    id: 'fk-herbie-clav',
    bars: [
      {
        drums: { K: [0, 1.5, 2.75], S: [1, 3], S_ghost: [0.75, 2.25, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.50, t: 'root', v: 0.94 }, { b: 0.75, d: 0.22, t: 'seventh', v: 0.78 }, { b: 1.5, d: 0.40, t: 'fifth', v: 0.86 }, { b: 2.25, d: 0.22, t: 'ghost', v: 0.48 }, { b: 2.75, d: 0.45, t: 'octave', v: 0.88 }, { b: 3.5, d: 0.35, t: 'approach', v: 0.82 }],
        keys:  [{ b: 0.25, d: 0.20, v: 0.70 }, { b: 1.25, d: 0.24, v: 0.76 }, { b: 2.5, d: 0.32, v: 0.78 }, { b: 3.75, d: 0.24, v: 0.72, anticipate: true }],
        gtr:   [{ b: 0.5, d: 0.15, v: 0.74, mute: 0.16 }, { b: 1.75, d: 0.14, v: 0.44, mute: 0.85 }, { b: 2.0, d: 0.16, v: 0.72, mute: 0.18 }, { b: 3.25, d: 0.18, v: 0.76, mute: 0.16 }],
      },
      {
        drums: { K: [0, 0.75, 2.5], S: [1, 3], S_ghost: [1.75, 3.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [1.75] },
        bass:  [{ b: 0, d: 0.42, t: 'root', v: 0.94 }, { b: 0.75, d: 0.30, t: 'root', v: 0.86 }, { b: 1.5, d: 0.36, t: 'third', v: 0.82 }, { b: 2.5, d: 0.45, t: 'fifth', v: 0.88 }, { b: 3.25, d: 0.22, t: 'seventh', v: 0.78 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.84 }],
        keys:  [{ b: 0.5, d: 0.28, v: 0.74 }, { b: 2.0, d: 0.30, v: 0.72 }, { b: 3.0, d: 0.42, v: 0.76 }],
        gtr:   [{ b: 0.25, d: 0.14, v: 0.42, mute: 0.85 }, { b: 1.25, d: 0.16, v: 0.76, mute: 0.15 }, { b: 2.25, d: 0.14, v: 0.44, mute: 0.85 }, { b: 2.75, d: 0.16, v: 0.74, mute: 0.16 }, { b: 3.5, d: 0.18, v: 0.76, mute: 0.18 }],
      },
    ],
  },
];

// ============================================================================
// NEO-SOUL DILLA / QUESTLOVE POCKETS (Wide Beat Bins + Gospel Rhodes Grace Slides)
// ============================================================================
export const NEOSOUL_POCKETS = [
  {
    id: 'ns-voodoo-layback',
    bars: [
      {
        drums: { K: [0, 1.625, 2.5], S: [1, 3], S_ghost: [0.75, 3.625], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.85, t: 'root', v: 0.90 }, { b: 1.625, d: 0.45, t: 'fifth', v: 0.82 }, { b: 2.5, d: 0.95, t: 'root', v: 0.88 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.72 }],
        keys:  [{ b: 0.0, d: 1.65, v: 0.68, roll: 0.016, grace: true }, { b: 2.5, d: 1.1, v: 0.64, roll: 0.012 }],
      },
      {
        drums: { K: [0, 2.5, 3.25], S: [1, 3], S_ghost: [1.75, 2.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3], O: [3.5] },
        bass:  [{ b: 0, d: 0.75, t: 'root', v: 0.90 }, { b: 1.75, d: 0.45, t: 'seventh', v: 0.80 }, { b: 2.5, d: 0.55, t: 'fifth', v: 0.84 }, { b: 3.25, d: 0.45, t: 'third', v: 0.80 }],
        keys:  [{ b: 0.5, d: 1.15, v: 0.66, roll: 0.015 }, { b: 2.25, d: 0.65, v: 0.58 }, { b: 3.5, d: 0.55, v: 0.68, anticipate: true, grace: true }],
      },
    ],
  },
  {
    id: 'ns-erykah-bloom',
    bars: [
      {
        drums: { K: [0, 0.75, 2.5], S: [1, 3], S_ghost: [1.75, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.62, t: 'root', v: 0.90 }, { b: 0.75, d: 0.58, t: 'fifth', v: 0.82 }, { b: 2.5, d: 1.05, t: 'root', v: 0.88 }],
        keys:  [{ b: 0.0, d: 1.8, v: 0.70, roll: 0.020, grace: true }, { b: 3.0, d: 0.72, v: 0.60, roll: 0.010 }],
      },
      {
        drums: { K: [0, 1.75, 2.5], S: [1, 3], S_ghost: [0.5, 2.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.75] },
        bass:  [{ b: 0, d: 0.88, t: 'root', v: 0.90 }, { b: 1.75, d: 0.45, t: 'octave', v: 0.82 }, { b: 2.5, d: 0.85, t: 'fifth', v: 0.86 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.76 }],
        keys:  [{ b: 0.75, d: 1.4, v: 0.67, roll: 0.016 }, { b: 2.75, d: 0.95, v: 0.65, roll: 0.014, grace: true }],
      },
    ],
  },
  {
    id: 'ns-gospel-passing',
    substyles: ['gospel', 'rnb', 'neosoul'],
    bars: [
      {
        drums: { K: [0, 1.75, 2.5], S: [1, 3], S_ghost: [0.75, 2.25, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.90, t: 'root', v: 0.92 }, { b: 1.75, d: 0.42, t: 'third', v: 0.82 }, { b: 2.5, d: 0.85, t: 'fifth', v: 0.86 }, { b: 3.5, d: 0.45, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0.0, d: 1.55, v: 0.72, roll: 0.018, grace: true }, { b: 1.75, d: 0.70, v: 0.66, roll: 0.012 }, { b: 3.25, d: 0.65, v: 0.70, anticipate: true, grace: true }],
        gtr:   [{ b: 1.0, d: 0.55, v: 0.62, mute: 0.12 }, { b: 2.75, d: 0.65, v: 0.64, mute: 0.10 }],
      },
      {
        drums: { K: [0, 0.75, 2.25, 2.75], S: [1, 3], S_ghost: [1.5, 3.5], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.70, t: 'root', v: 0.92 }, { b: 0.75, d: 0.45, t: 'fifth', v: 0.84 }, { b: 2.25, d: 0.45, t: 'seventh', v: 0.82 }, { b: 2.75, d: 0.65, t: 'fifth', v: 0.84 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.78 }],
        keys:  [{ b: 0.5, d: 1.35, v: 0.70, roll: 0.016 }, { b: 2.5, d: 1.15, v: 0.68, roll: 0.014, grace: true }],
        gtr:   [{ b: 0.0, d: 0.65, v: 0.64, mute: 0.12 }, { b: 2.0, d: 0.65, v: 0.62, mute: 0.12 }],
      },
    ],
  },
];

// ============================================================================
// BLUES SHUFFLE POCKETS (Chicago Shuffle & Slow-Burn Blues)
// ============================================================================
export const BLUES_POCKETS = [
  {
    id: 'bl-chicago-shuffle',
    bars: [
      {
        drums: { K: [0, 1.667, 2], S: [1, 3], S_ghost: [1.667, 3.667], R: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], H: [0, 1, 2, 3], O: [3.667] },
        bass:  [{ b: 0, d: 0.55, t: 'root', v: 0.90 }, { b: 0.667, d: 0.28, t: 'third', v: 0.80 }, { b: 1, d: 0.55, t: 'fifth', v: 0.84 }, { b: 1.667, d: 0.28, t: 'seventh', v: 0.80 }, { b: 2, d: 0.55, t: 'octave', v: 0.86 }, { b: 2.667, d: 0.28, t: 'seventh', v: 0.78 }, { b: 3, d: 0.55, t: 'fifth', v: 0.84 }, { b: 3.667, d: 0.28, t: 'approach', v: 0.76 }],
        keys:  [{ b: 0, d: 0.52, v: 0.74 }, { b: 0.667, d: 0.28, v: 0.66 }, { b: 2, d: 0.52, v: 0.72 }, { b: 3.667, d: 0.45, v: 0.70, anticipate: true }],
        gtr:   [{ b: 0, d: 0.52, v: 0.74, mute: 0.14 }, { b: 0.667, d: 0.28, v: 0.64, mute: 0.25 }, { b: 1.667, d: 0.28, v: 0.66, mute: 0.22 }, { b: 2, d: 0.52, v: 0.72, mute: 0.14 }, { b: 2.667, d: 0.28, v: 0.62, mute: 0.25 }],
      },
      {
        drums: { K: [0, 2, 3.667], S: [1, 3], S_ghost: [0.667, 2.667], R: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], H: [0, 1, 2, 3] },
        bass:  [{ b: 0, d: 0.55, t: 'root', v: 0.90 }, { b: 1, d: 0.55, t: 'third', v: 0.84 }, { b: 2, d: 0.55, t: 'fifth', v: 0.86 }, { b: 2.667, d: 0.28, t: 'fifth', v: 0.76 }, { b: 3, d: 0.55, t: 'seventh', v: 0.82 }, { b: 3.667, d: 0.28, t: 'approach', v: 0.78 }],
        keys:  [{ b: 1, d: 0.45, v: 0.70 }, { b: 2.667, d: 0.85, v: 0.74 }],
        gtr:   [{ b: 1, d: 0.40, v: 0.70, mute: 0.18 }, { b: 2.667, d: 0.75, v: 0.72, mute: 0.16 }],
      },
    ],
  },
  {
    id: 'bl-texas-bounce',
    bars: [
      {
        drums: { K: [0, 1.667, 2, 3.667], S: [1, 3], S_ghost: [2.667], H: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], O: [1.667] },
        bass:  [{ b: 0, d: 0.85, t: 'root', v: 0.92 }, { b: 1.667, d: 0.28, t: 'fifth', v: 0.82 }, { b: 2, d: 0.85, t: 'octave', v: 0.86 }, { b: 3.667, d: 0.28, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0.667, d: 0.90, v: 0.72, roll: 0.012 }, { b: 2.667, d: 0.95, v: 0.74 }],
        gtr:   [{ b: 0.0, d: 0.58, v: 0.76, mute: 0.12 }, { b: 1.667, d: 0.30, v: 0.68, mute: 0.22 }, { b: 2.667, d: 0.80, v: 0.72, mute: 0.16 }],
      },
      {
        drums: { K: [0, 2], S: [1, 3], S_ghost: [1.667, 3.667], H: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], O: [3.667] },
        bass:  [{ b: 0, d: 0.85, t: 'root', v: 0.92 }, { b: 1.667, d: 0.28, t: 'third', v: 0.82 }, { b: 2, d: 0.85, t: 'fifth', v: 0.86 }, { b: 3.667, d: 0.28, t: 'approach', v: 0.82 }],
        keys:  [{ b: 0.0, d: 1.15, v: 0.72 }, { b: 2.0, d: 0.75, v: 0.68 }, { b: 3.667, d: 0.45, v: 0.74, anticipate: true }],
        gtr:   [{ b: 0.667, d: 0.80, v: 0.70, mute: 0.18 }, { b: 2.0, d: 0.55, v: 0.72, mute: 0.15 }],
      },
    ],
  },
  {
    id: 'bl-otis-spann-pocket',
    bars: [
      {
        drums: { K: [0, 1.667, 2], S: [1, 3], S_ghost: [2.667, 3.667], R: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], H: [0, 1, 2, 3], O: [3.667] },
        bass:  [{ b: 0, d: 0.58, t: 'root', v: 0.92 }, { b: 1, d: 0.58, t: 'third', v: 0.85 }, { b: 2, d: 0.58, t: 'fifth', v: 0.88 }, { b: 2.667, d: 0.28, t: 'fifth', v: 0.76 }, { b: 3, d: 0.55, t: 'seventh', v: 0.84 }, { b: 3.667, d: 0.28, t: 'approach', v: 0.78 }],
        keys:  [{ b: 0.667, d: 0.65, v: 0.70, grace: true, roll: 0.008 }, { b: 1.667, d: 0.85, v: 0.72 }, { b: 3.667, d: 0.50, v: 0.72, anticipate: true }],
        gtr:   [{ b: 0.0, d: 0.55, v: 0.76, mute: 0.12 }, { b: 2.0, d: 0.55, v: 0.74, mute: 0.12 }, { b: 2.667, d: 0.45, v: 0.66, mute: 0.20 }],
      },
      {
        drums: { K: [0, 2, 3.667], S: [1, 3], S_ghost: [0.667, 1.667], R: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], H: [0, 1, 2, 3] },
        bass:  [{ b: 0, d: 0.58, t: 'root', v: 0.92 }, { b: 0.667, d: 0.28, t: 'third', v: 0.78 }, { b: 1, d: 0.58, t: 'fifth', v: 0.86 }, { b: 2, d: 0.58, t: 'octave', v: 0.86 }, { b: 3, d: 0.55, t: 'fifth', v: 0.84 }, { b: 3.667, d: 0.28, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0.0, d: 0.75, v: 0.70, roll: 0.008 }, { b: 2.667, d: 0.95, v: 0.74, grace: true }],
        gtr:   [{ b: 1.0, d: 0.42, v: 0.72, mute: 0.16 }, { b: 1.667, d: 0.45, v: 0.68, mute: 0.18 }, { b: 3.0, d: 0.45, v: 0.70, mute: 0.16 }],
      },
    ],
  },
];

// ============================================================================
// BOSSA NOVA / BRAZILIAN CLAVE POCKETS (Cross-stick X + Surdo + Gilberto Comp)
// ============================================================================
export const BOSSA_POCKETS = [
  {
    id: 'bo-jobim-clave',
    bars: [
      {
        drums: { K: [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75], S: [], X: [0, 0.75, 1.5, 2.5, 3.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 1.35, t: 'root', v: 0.88 }, { b: 1.5, d: 0.42, t: 'fifth', v: 0.72 }, { b: 2, d: 1.35, t: 'fifth', v: 0.84 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.72 }],
        keys:  [{ b: 0, d: 0.65, v: 0.68, roll: 0.012 }, { b: 0.75, d: 0.65, v: 0.64 }, { b: 1.5, d: 0.85, v: 0.70 }, { b: 2.5, d: 0.65, v: 0.66 }, { b: 3.25, d: 0.65, v: 0.64 }],
        gtr:   [{ b: 0, d: 0.65, v: 0.68, mute: 0.08 }, { b: 0.75, d: 0.62, v: 0.62, mute: 0.08 }, { b: 1.5, d: 0.82, v: 0.70, mute: 0.08 }, { b: 2.5, d: 0.62, v: 0.64, mute: 0.08 }, { b: 3.25, d: 0.62, v: 0.62, mute: 0.08 }],
      },
      {
        drums: { K: [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75], S: [], X: [0.5, 1.25, 2, 2.75, 3.5], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 1.35, t: 'root', v: 0.88 }, { b: 1.5, d: 0.42, t: 'third', v: 0.72 }, { b: 2, d: 1.35, t: 'fifth', v: 0.84 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.74 }],
        keys:  [{ b: 0.5, d: 0.65, v: 0.66 }, { b: 1.25, d: 0.65, v: 0.64 }, { b: 2, d: 0.65, v: 0.68, roll: 0.012 }, { b: 2.75, d: 0.65, v: 0.64 }, { b: 3.5, d: 0.55, v: 0.68, anticipate: true }],
        gtr:   [{ b: 0.5, d: 0.62, v: 0.64, mute: 0.08 }, { b: 1.25, d: 0.62, v: 0.62, mute: 0.08 }, { b: 2, d: 0.62, v: 0.68, mute: 0.08 }, { b: 2.75, d: 0.62, v: 0.62, mute: 0.08 }, { b: 3.5, d: 0.52, v: 0.66, mute: 0.08 }],
      },
    ],
  },
  {
    id: 'bo-samba-leve',
    bars: [
      {
        drums: { K: [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75], S: [], X: [0, 0.75, 1.5, 2.25, 3.0], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.85, t: 'root', v: 0.88 }, { b: 1.5, d: 0.42, t: 'fifth', v: 0.74 }, { b: 2, d: 0.85, t: 'fifth', v: 0.84 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.74 }],
        keys:  [{ b: 0, d: 0.70, v: 0.68, roll: 0.012 }, { b: 1.5, d: 0.65, v: 0.68 }, { b: 2.25, d: 0.65, v: 0.64 }, { b: 3.0, d: 0.70, v: 0.68 }],
        gtr:   [{ b: 0, d: 0.65, v: 0.66, mute: 0.08 }, { b: 0.75, d: 0.60, v: 0.62, mute: 0.08 }, { b: 2.25, d: 0.65, v: 0.64, mute: 0.08 }, { b: 3.0, d: 0.70, v: 0.68, mute: 0.08 }],
      },
      {
        drums: { K: [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75], S: [], X: [0.5, 1.5, 2.25, 3.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 1.35, t: 'root', v: 0.88 }, { b: 1.5, d: 0.42, t: 'fifth', v: 0.72 }, { b: 2, d: 1.35, t: 'octave', v: 0.82 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.74 }],
        keys:  [{ b: 0.5, d: 0.75, v: 0.66 }, { b: 1.5, d: 0.65, v: 0.68 }, { b: 2.25, d: 0.75, v: 0.64 }, { b: 3.25, d: 0.65, v: 0.68 }],
        gtr:   [{ b: 0.5, d: 0.65, v: 0.64, mute: 0.08 }, { b: 1.5, d: 0.62, v: 0.66, mute: 0.08 }, { b: 3.25, d: 0.62, v: 0.64, mute: 0.08 }],
      },
    ],
  },
  {
    id: 'bo-rio-twilight',
    bars: [
      {
        drums: { K: [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75], S: [], X: [0, 0.75, 1.5, 2.5, 3.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 1.35, t: 'root', v: 0.86 }, { b: 1.5, d: 0.42, t: 'fifth', v: 0.72 }, { b: 2, d: 1.35, t: 'fifth', v: 0.84 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.74 }],
        keys:  [{ b: 0.0, d: 1.25, v: 0.66, roll: 0.014 }, { b: 2.5, d: 1.15, v: 0.64, roll: 0.012 }],
        gtr:   [{ b: 0.75, d: 0.62, v: 0.64, mute: 0.08 }, { b: 1.5, d: 0.80, v: 0.68, mute: 0.08 }, { b: 3.25, d: 0.62, v: 0.64, mute: 0.08 }],
      },
      {
        drums: { K: [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75], S: [], X: [0.5, 1.25, 2, 2.75, 3.5], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 1.35, t: 'root', v: 0.86 }, { b: 1.5, d: 0.42, t: 'third', v: 0.72 }, { b: 2, d: 1.35, t: 'fifth', v: 0.84 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.74 }],
        keys:  [{ b: 0.5, d: 1.15, v: 0.66, roll: 0.014 }, { b: 2.0, d: 0.90, v: 0.64 }, { b: 3.5, d: 0.55, v: 0.66, anticipate: true }],
        gtr:   [{ b: 0.0, d: 0.65, v: 0.66, mute: 0.08 }, { b: 1.25, d: 0.62, v: 0.62, mute: 0.08 }, { b: 2.75, d: 0.65, v: 0.64, mute: 0.08 }],
      },
    ],
  },
];

// ============================================================================
// ROCK / POP / FOLK / COUNTRY POCKETS (Straight-8th & Anthem Drive)
// ============================================================================
export const ROCK_POCKETS = [
  {
    id: 'rk-straight-eighths',
    bars: [
      {
        drums: { K: [0, 2, 2.5], S: [1, 3], S_ghost: [1.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.46, t: 'root', v: 0.90 }, { b: 0.5, d: 0.46, t: 'root', v: 0.80 }, { b: 1, d: 0.46, t: 'root', v: 0.84 }, { b: 1.5, d: 0.46, t: 'fifth', v: 0.80 }, { b: 2, d: 0.46, t: 'root', v: 0.88 }, { b: 2.5, d: 0.46, t: 'octave', v: 0.84 }, { b: 3, d: 0.46, t: 'fifth', v: 0.82 }, { b: 3.5, d: 0.46, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0, d: 1.80, v: 0.72 }, { b: 2, d: 1.75, v: 0.70 }],
        gtr:   [{ b: 0, d: 0.70, v: 0.78, mute: 0.10 }, { b: 0.75, d: 0.65, v: 0.70, mute: 0.14 }, { b: 1.5, d: 0.45, v: 0.74, mute: 0.14 }, { b: 2, d: 0.70, v: 0.76, mute: 0.10 }, { b: 3, d: 0.75, v: 0.74, mute: 0.12 }],
      },
      {
        drums: { K: [0, 1.5, 2, 2.5], S: [1, 3], S_ghost: [3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.46, t: 'root', v: 0.90 }, { b: 0.5, d: 0.46, t: 'root', v: 0.80 }, { b: 1, d: 0.46, t: 'third', v: 0.84 }, { b: 1.5, d: 0.46, t: 'fifth', v: 0.82 }, { b: 2, d: 0.46, t: 'root', v: 0.88 }, { b: 2.5, d: 0.46, t: 'fifth', v: 0.82 }, { b: 3, d: 0.46, t: 'octave', v: 0.84 }, { b: 3.5, d: 0.46, t: 'approach', v: 0.82 }],
        keys:  [{ b: 0, d: 1.40, v: 0.72 }, { b: 1.5, d: 1.35, v: 0.70 }, { b: 3, d: 0.85, v: 0.72 }],
        gtr:   [{ b: 0, d: 0.70, v: 0.78, mute: 0.10 }, { b: 1, d: 0.45, v: 0.72, mute: 0.14 }, { b: 1.5, d: 0.70, v: 0.76, mute: 0.10 }, { b: 2.5, d: 0.45, v: 0.70, mute: 0.15 }, { b: 3, d: 0.70, v: 0.74, mute: 0.12 }],
      },
    ],
  },
  {
    id: 'rk-anthem-open',
    bars: [
      {
        drums: { K: [0, 1.5, 2.5], S: [1, 3], S_ghost: [0.75, 2.25], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.90, t: 'root', v: 0.90 }, { b: 1.5, d: 0.85, t: 'fifth', v: 0.84 }, { b: 2.5, d: 0.85, t: 'root', v: 0.86 }, { b: 3.5, d: 0.45, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0, d: 1.40, v: 0.74 }, { b: 1.5, d: 1.00, v: 0.70 }, { b: 2.5, d: 1.30, v: 0.72 }],
        gtr:   [{ b: 0, d: 0.80, v: 0.76, mute: 0.10 }, { b: 1.5, d: 0.80, v: 0.74, mute: 0.12 }, { b: 2.5, d: 0.80, v: 0.76, mute: 0.10 }, { b: 3.5, d: 0.42, v: 0.70, mute: 0.15 }],
      },
      {
        drums: { K: [0, 2, 3.5], S: [1, 3], S_ghost: [1.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.90, t: 'root', v: 0.90 }, { b: 1, d: 0.80, t: 'fifth', v: 0.82 }, { b: 2, d: 0.90, t: 'third', v: 0.86 }, { b: 3.5, d: 0.45, t: 'approach', v: 0.82 }],
        keys:  [{ b: 0, d: 1.85, v: 0.72 }, { b: 2, d: 1.75, v: 0.74 }],
        gtr:   [{ b: 0, d: 0.85, v: 0.76, mute: 0.10 }, { b: 1, d: 0.65, v: 0.72, mute: 0.14 }, { b: 2, d: 0.85, v: 0.76, mute: 0.10 }, { b: 3.5, d: 0.42, v: 0.72, mute: 0.14 }],
      },
    ],
  },
  {
    id: 'rk-motown-groove',
    substyles: ['motown', 'soul', 'pop', 'indie'],
    bars: [
      {
        drums: { K: [0, 1, 2, 3], S: [1, 3], S_ghost: [1.75, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0, d: 0.65, t: 'root', v: 0.92 }, { b: 0.75, d: 0.25, t: 'fifth', v: 0.80 }, { b: 1.5, d: 0.42, t: 'third', v: 0.84 }, { b: 2, d: 0.75, t: 'fifth', v: 0.86 }, { b: 3, d: 0.45, t: 'octave', v: 0.84 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.80 }],
        keys:  [{ b: 0, d: 1.40, v: 0.70, roll: 0.010 }, { b: 2, d: 1.35, v: 0.70 }, { b: 3.5, d: 0.45, v: 0.72, anticipate: true }],
        gtr:   [{ b: 1, d: 0.35, v: 0.74, mute: 0.22 }, { b: 2.5, d: 0.25, v: 0.66, mute: 0.28 }, { b: 3, d: 0.35, v: 0.74, mute: 0.22 }],
      },
      {
        drums: { K: [0, 1, 2, 2.5, 3], S: [1, 3], S_ghost: [0.75, 2.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.68, t: 'root', v: 0.92 }, { b: 1, d: 0.42, t: 'third', v: 0.82 }, { b: 1.5, d: 0.42, t: 'fifth', v: 0.84 }, { b: 2.5, d: 0.45, t: 'seventh', v: 0.82 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.82 }],
        keys:  [{ b: 0.5, d: 1.25, v: 0.68 }, { b: 2.5, d: 1.15, v: 0.70 }],
        gtr:   [{ b: 1, d: 0.35, v: 0.74, mute: 0.22 }, { b: 1.75, d: 0.22, v: 0.62, mute: 0.35 }, { b: 3, d: 0.35, v: 0.74, mute: 0.22 }],
      },
    ],
  },
];

// ============================================================================
// REGGAE / SKA / DUB POCKETS (One-Drop Beat-3 Kick+Rim + Offbeat Skank)
// ============================================================================
export const REGGAE_POCKETS = [
  {
    id: 'rg-one-drop',
    bars: [
      {
        drums: { K: [2], S: [], X: [2], S_ghost: [1.75, 3.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [2.5] },
        bass:  [{ b: 0.75, d: 0.55, t: 'root', v: 0.88 }, { b: 1.5, d: 0.42, t: 'fifth', v: 0.82 }, { b: 2, d: 0.95, t: 'root', v: 0.90 }, { b: 3.5, d: 0.40, t: 'approach', v: 0.76 }],
        keys:  [{ b: 0.5, d: 0.22, v: 0.70 }, { b: 0.75, d: 0.16, v: 0.52 }, { b: 1.5, d: 0.22, v: 0.72 }, { b: 2.5, d: 0.22, v: 0.72 }, { b: 2.75, d: 0.16, v: 0.52 }, { b: 3.5, d: 0.22, v: 0.70 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.78, mute: 0.35 }, { b: 1.5, d: 0.18, v: 0.80, mute: 0.35 }, { b: 2.5, d: 0.18, v: 0.80, mute: 0.35 }, { b: 3.5, d: 0.18, v: 0.78, mute: 0.35 }],
      },
      {
        drums: { K: [2, 3.5], S: [], X: [2], S_ghost: [0.75, 2.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.65, t: 'root', v: 0.86 }, { b: 1.5, d: 0.42, t: 'third', v: 0.80 }, { b: 2, d: 0.95, t: 'fifth', v: 0.86 }, { b: 3.5, d: 0.42, t: 'root', v: 0.84 }],
        keys:  [{ b: 0.5, d: 0.22, v: 0.70 }, { b: 1.5, d: 0.22, v: 0.72 }, { b: 1.75, d: 0.16, v: 0.54 }, { b: 2.5, d: 0.22, v: 0.72 }, { b: 3.5, d: 0.22, v: 0.72 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.78, mute: 0.35 }, { b: 1.5, d: 0.18, v: 0.80, mute: 0.35 }, { b: 2.5, d: 0.18, v: 0.80, mute: 0.35 }, { b: 3.5, d: 0.18, v: 0.78, mute: 0.35 }],
      },
    ],
  },
  {
    id: 'rg-steppers-roots',
    bars: [
      {
        drums: { K: [2], S: [], X: [2], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [3.5] },
        bass:  [{ b: 0.5, d: 0.85, t: 'root', v: 0.90 }, { b: 2, d: 0.85, t: 'fifth', v: 0.86 }, { b: 3.25, d: 0.55, t: 'octave', v: 0.82 }],
        keys:  [{ b: 0.5, d: 0.22, v: 0.72 }, { b: 1.5, d: 0.22, v: 0.74 }, { b: 2.5, d: 0.22, v: 0.72 }, { b: 3.5, d: 0.22, v: 0.74 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.78, mute: 0.35 }, { b: 1.5, d: 0.18, v: 0.80, mute: 0.35 }, { b: 2.5, d: 0.18, v: 0.78, mute: 0.35 }, { b: 3.5, d: 0.18, v: 0.80, mute: 0.35 }],
      },
      {
        drums: { K: [2, 3.75], S: [], X: [2], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0, d: 0.55, t: 'root', v: 0.86 }, { b: 1.5, d: 0.45, t: 'fifth', v: 0.80 }, { b: 2, d: 0.85, t: 'root', v: 0.88 }, { b: 3.75, d: 0.22, t: 'approach', v: 0.76 }],
        keys:  [{ b: 0.5, d: 0.22, v: 0.70 }, { b: 0.75, d: 0.16, v: 0.54 }, { b: 1.5, d: 0.22, v: 0.72 }, { b: 2.5, d: 0.22, v: 0.72 }, { b: 3.5, d: 0.22, v: 0.72 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.78, mute: 0.35 }, { b: 1.5, d: 0.18, v: 0.80, mute: 0.35 }, { b: 2.5, d: 0.18, v: 0.78, mute: 0.35 }, { b: 3.5, d: 0.18, v: 0.80, mute: 0.35 }],
      },
    ],
  },
  {
    id: 'rg-dub-bubble',
    substyles: ['dub', 'reggae'],
    bars: [
      {
        drums: { K: [2], S: [], X: [2], S_ghost: [1.75, 3.5], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], O: [2.5] },
        bass:  [{ b: 0.5, d: 0.75, t: 'root', v: 0.92 }, { b: 1.75, d: 0.22, t: 'fifth', v: 0.80 }, { b: 2.0, d: 1.15, t: 'root', v: 0.92 }, { b: 3.5, d: 0.42, t: 'approach', v: 0.76 }],
        keys:  [{ b: 0.25, d: 0.18, v: 0.58 }, { b: 0.5, d: 0.22, v: 0.72 }, { b: 0.75, d: 0.18, v: 0.56 }, { b: 1.5, d: 0.22, v: 0.74 }, { b: 2.25, d: 0.18, v: 0.58 }, { b: 2.5, d: 0.22, v: 0.72 }, { b: 3.5, d: 0.22, v: 0.72 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.78, mute: 0.38 }, { b: 1.5, d: 0.18, v: 0.80, mute: 0.38 }, { b: 2.5, d: 0.18, v: 0.78, mute: 0.38 }, { b: 3.5, d: 0.18, v: 0.80, mute: 0.38 }],
      },
      {
        drums: { K: [2, 3.5], S: [], X: [2], S_ghost: [0.75, 2.75], H: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] },
        bass:  [{ b: 0.75, d: 0.65, t: 'root', v: 0.90 }, { b: 2.0, d: 0.95, t: 'fifth', v: 0.88 }, { b: 3.25, d: 0.55, t: 'third', v: 0.82 }],
        keys:  [{ b: 0.5, d: 0.22, v: 0.72 }, { b: 1.25, d: 0.18, v: 0.56 }, { b: 1.5, d: 0.22, v: 0.74 }, { b: 2.5, d: 0.22, v: 0.72 }, { b: 3.25, d: 0.18, v: 0.56 }, { b: 3.5, d: 0.22, v: 0.74 }],
        gtr:   [{ b: 0.5, d: 0.18, v: 0.78, mute: 0.38 }, { b: 1.5, d: 0.18, v: 0.80, mute: 0.38 }, { b: 2.5, d: 0.18, v: 0.78, mute: 0.38 }, { b: 3.5, d: 0.18, v: 0.80, mute: 0.38 }],
      },
    ],
  },
];
