/* Interval · Partner — an improvising musician for Call and answer. Loaded by play.js (Practice → Call and answer).
 *
 *  Brain    harmony for any progression and metre, a phrase planner (rhythm cells → structural targets → figuration),
 *           motif memory and development, conversation roles, and a performance layer (swing, feel, dynamics, ornaments).
 *  Voices   the partner's instruments on the band's own audio clock: recorded guitars (DI electric into an amp, nylon,
 *           steel) with bends and slides, the recorded piano / electric piano / strings, and the band engine's synths: a tonewheel
 *           organ with its rotary speaker, saw, square, sine and 8-bit leads, brass and mallets (synth engine v1, 29 Nov 2026).
 *  Screen   the tune, the partner, the exchange strip and the neck.
 *
 *  Where the ideas come from: Impro-Visor's note categories (chord, colour, approach) and grammar-driven abstract melodies;
 *  GenJam and the Continuator (answering what you just played); the Weimar Jazz Database's mid-level units (line, lick,
 *  melody, rhythm, expressive) and soloists' swing (offbeats with the drummer, downbeats slightly late, ratios mostly < 1.5);
 *  Friberg & Sundström's tempo-dependent swing; the KTH performance rules (phrase arch, high-loud, duration contrast,
 *  final lengthening); von Hippel & Huron on skips and the melodic arch; Hennig on long-range-correlated timing; blues AAB
 *  and vocal-and-fill call and response; the telescoping sawāl-jawāb and its tihai; bebop enclosures and guide tones;
 *  partimento-style diminution (fill a skeleton of targets); Irish cuts and rolls as micro-variation.
 *  Partner v4 adds a style grammar per persona (P[id].g): idea length and breath from the Weimar Jazz Database's
 *  mid-level units, Margulis on repetition, bebop's off-beat starts and short off-beat endings, samba's early third and
 *  fourth sixteenths, bossa colour on held notes, country chord tones on the downbeats, and swing ratios below the band's
 *  for soloists (Friberg & Sundström); timing jitter is mostly systematic (Nelias et al. 2022). */
(function (root) {
  'use strict';

  // ================================================================== BRAIN
  const Brain = (() => {
    const mod = (a, n) => ((a % n) + n) % n;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const TPB = 12; // ticks per beat: 8ths (6), triplets (4), 16ths (3), sextuplets (2)

    // ---------------------------------------------------------------- randomness
    function RNG(seed = 1) {
      let s = seed >>> 0 || 1;
      const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const r = {
        next,
        range: (a, b) => a + (b - a) * next(),
        int: (a, b) => a + Math.floor(next() * (b - a + 1)),
        chance: (p) => next() < p,
        pick: (arr) => arr[Math.floor(next() * arr.length)],
        /** entries: [[item, weight], …] or { item: weight } */
        weighted(entries) {
          const list = Array.isArray(entries) ? entries : Object.entries(entries);
          let tot = 0;
          for (const [, w] of list) tot += Math.max(0, w || 0);
          if (tot <= 0) return list.length ? list[0][0] : null;
          let x = next() * tot;
          for (const [k, w] of list) { x -= Math.max(0, w || 0); if (x <= 0) return k; }
          return list[list.length - 1][0];
        },
        normal() { let u = 0, v = 0; while (u === 0) u = next(); while (v === 0) v = next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
        /** choose by score with a softmax temperature */
        soft(items, score, T = 0.5) {
          if (!items.length) return null;
          const sc = items.map(score), mx = Math.max(...sc);
          const w = sc.map((v) => (Number.isFinite(v) ? Math.exp((v - mx) / Math.max(0.05, T)) : 0));
          let tot = w.reduce((a, b) => a + b, 0);
          if (tot <= 0) return items[sc.indexOf(mx)];
          let x = next() * tot;
          for (let i = 0; i < items.length; i++) { x -= w[i]; if (x <= 0) return items[i]; }
          return items[items.length - 1];
        },
      };
      return r;
    }
    /** Pink (1/f) noise, Voss–McCartney: human timing deviations are long-range correlated, not white (Hennig et al. 2011). */
    function Pink(rng, rows = 8) {
      const v = new Array(rows).fill(0).map(() => rng.range(-1, 1));
      let n = 0;
      return () => {
        n++;
        for (let i = 0; i < rows; i++) if ((n & ((1 << i) - 1)) === 0) v[i] = rng.range(-1, 1);
        return v.reduce((a, b) => a + b, 0) / Math.sqrt(rows) / 1.15;
      };
    }

    // ---------------------------------------------------------------- chords and scales
    const Q = {
      maj: { iv: [0, 4, 7], k: 'maj' }, min: { iv: [0, 3, 7], k: 'min' }, dim: { iv: [0, 3, 6], k: 'dim' }, aug: { iv: [0, 4, 8], k: 'aug' },
      sus2: { iv: [0, 2, 7], k: 'sus' }, sus4: { iv: [0, 5, 7], k: 'sus' }, '5': { iv: [0, 7], k: 'pow' },
      '7': { iv: [0, 4, 7, 10], k: 'dom' }, maj7: { iv: [0, 4, 7, 11], k: 'maj' }, m7: { iv: [0, 3, 7, 10], k: 'min' },
      m7b5: { iv: [0, 3, 6, 10], k: 'hdim' }, '6': { iv: [0, 4, 7, 9], k: 'maj' }, add9: { iv: [0, 4, 7], x: [2], k: 'maj' },
      madd9: { iv: [0, 3, 7], x: [2], k: 'min' }, '9': { iv: [0, 4, 7, 10], x: [2], k: 'dom' }, m9: { iv: [0, 3, 7, 10], x: [2], k: 'min' },
      maj9: { iv: [0, 4, 7, 11], x: [2], k: 'maj' }, '7sus4': { iv: [0, 5, 7, 10], k: 'sus7' }, m6: { iv: [0, 3, 7, 9], k: 'min' },
      dim7: { iv: [0, 3, 6, 9], k: 'dim7' }, mmaj7: { iv: [0, 3, 7, 11], k: 'mmaj' }, aug7: { iv: [0, 4, 8, 10], k: 'augdom' },
      '7b9': { iv: [0, 4, 7, 10], x: [1], k: 'dom' }, '7#9': { iv: [0, 4, 7, 10], x: [3], k: 'dom' }, '13': { iv: [0, 4, 7, 10], x: [9, 2], k: 'dom' },
      maj7s11: { iv: [0, 4, 7, 11], x: [6], k: 'maj' }, '69': { iv: [0, 4, 7, 9], x: [2], k: 'maj' }, m11: { iv: [0, 3, 7, 10], x: [5, 2], k: 'min' },
    };
    const SC = {
      ionian: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], lyddom: [0, 2, 4, 6, 7, 9, 10],
      mixob6: [0, 2, 4, 5, 7, 8, 10], phrdom: [0, 1, 4, 5, 7, 8, 10], altered: [0, 1, 3, 4, 6, 8, 10], hw: [0, 1, 3, 4, 6, 7, 9, 10],
      dorian: [0, 2, 3, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], locrian: [0, 1, 3, 5, 6, 8, 10],
      loc2: [0, 2, 3, 5, 6, 8, 10], wh: [0, 2, 3, 5, 6, 8, 9, 11], whole: [0, 2, 4, 6, 8, 10], melmin: [0, 2, 3, 5, 7, 9, 11], harmmin: [0, 2, 3, 5, 7, 8, 11],
    };
    const CAND = {
      maj: ['ionian', 'lydian', 'mixo'], dom: ['mixo', 'mixob6', 'phrdom', 'lyddom', 'altered'], min: ['dorian', 'aeolian', 'phrygian'],
      hdim: ['locrian', 'loc2'], dim: ['wh', 'harmmin'], dim7: ['wh'], aug: ['whole'], augdom: ['whole', 'altered'], sus: ['mixo', 'ionian', 'dorian'],
      sus7: ['mixo', 'dorian'], pow: ['aeolian', 'dorian', 'phrygian', 'mixo', 'ionian'], mmaj: ['melmin', 'harmmin'],
    };
    const Q_CAND = { '7b9': ['phrdom', 'hw', 'altered'], '7#9': ['altered', 'hw', 'mixo'], '13': ['mixo', 'lyddom'], maj7s11: ['lydian'], aug7: ['whole', 'altered'] };
    const MODE_STEPS = {
      major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
      lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], locrian: [0, 1, 3, 5, 6, 8, 10], harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
      melodicMinor: [0, 2, 3, 5, 7, 9, 11], phrygianDominant: [0, 1, 4, 5, 7, 8, 10], majorPentatonic: [0, 2, 4, 5, 7, 9, 11], minorPentatonic: [0, 2, 3, 5, 7, 8, 10],
    };
    const DEG = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
    const ROMAN = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♯IV', 'V', '♭VI', 'VI', '♭VII', 'VII'];

    /** One Roman token (the band's notation: "ii7", "bVII", "V7/7", "#iv°7", "IV9") → { root, q, bass } relative to the tonic. */
    function parseRoman(tok) {
      const t = String(tok).trim().replace(/♭/g, 'b').replace(/♯/g, '#');
      const m = /^([b#]?)([IViv]+)([^/]*)(?:\/([b#]?)(\d))?$/.exec(t);
      if (!m) return null;
      const [, acc, num, sfx, bacc, bdeg] = m;
      const minor = num === num.toLowerCase();
      const r = DEG[num.toUpperCase()];
      if (r == null) return null;
      const rootPc = mod(r + (acc === 'b' ? -1 : acc === '#' ? 1 : 0), 12);
      const QM = minor
        ? { '': 'min', 7: 'm7', 9: 'm9', 6: 'm6', 11: 'm11', add9: 'madd9', '°': 'dim', '°7': 'dim7', ø: 'm7b5', ø7: 'm7b5', 5: '5', sus2: 'sus2', sus4: 'sus4', maj7: 'mmaj7', maj9: 'mmaj7' }
        : { '': 'maj', 7: '7', maj7: 'maj7', 9: '9', maj9: 'maj9', 6: '6', 69: '69', 13: '13', 11: '7sus4', sus2: 'sus2', sus4: 'sus4', '7sus4': '7sus4', '9sus4': '7sus4', add9: 'add9', 5: '5', '+': 'aug', '+7': 'aug7', '7b9': '7b9', '7#9': '7#9', 'maj7#11': 'maj7s11', '°': 'dim', '°7': 'dim7', ø7: 'm7b5' };
      const q = QM[sfx] || (minor ? 'min' : 'maj');
      const c = { root: rootPc, q };
      if (bdeg) c.bass = mod([0, 2, 4, 5, 7, 9, 11][Number(bdeg) - 1] + (bacc === 'b' ? -1 : bacc === '#' ? 1 : 0), 12);
      return c;
    }

    /** A chord with everything an improviser needs, relative to the tonic: tones, roles, its scale, colours and avoid notes. */
    function chordInfo(c, keySet, tok = '') {
      const qd = Q[c.q] || Q.maj;
      let kind = qd.k;
      let iv = qd.iv.slice();
      // a chord with no third takes the third its root has in the key (I5 in E minor is E minor-ish)
      if (kind === 'pow' || kind === 'sus') {
        const has3 = keySet.has(mod(c.root + 3, 12)), hasM3 = keySet.has(mod(c.root + 4, 12));
        c.implied = hasM3 && !has3 ? 4 : has3 && !hasM3 ? 3 : null;
      }
      const ext = (qd.x || []).slice();
      const tones = iv.map((i) => mod(c.root + i, 12));
      const need = new Set([...iv, ...ext].map((i) => mod(i, 12)));
      let names = Q_CAND[c.q] || CAND[kind] || ['ionian'];
      let best = null;
      names.forEach((nm, idx) => {
        const s = SC[nm];
        if (![...need].every((i) => s.includes(i))) return;
        const fit = s.reduce((a, i) => a + (keySet.has(mod(c.root + i, 12)) ? 1 : 0), 0);
        const score = fit - idx * 0.3 + (c.implied && s.includes(c.implied) ? 0.5 : 0);
        if (!best || score > best.score) best = { nm, s, score };
      });
      if (!best) best = { nm: 'ionian', s: SC.ionian };
      const scale = best.s.map((i) => mod(c.root + i, 12));
      const rel = (pc) => mod(pc - c.root, 12);
      const role = new Array(12).fill(null);
      const ROLE = { 0: 'R', 3: 'b3', 4: '3', 6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7' };
      for (const i of iv) role[mod(c.root + i, 12)] = ROLE[mod(i, 12)] || String(i);
      if (kind === 'pow' && c.implied) role[mod(c.root + c.implied, 12)] = c.implied === 4 ? '3*' : 'b3*';
      const colors = new Set(), avoid = new Set();
      for (const pc of scale) {
        if (role[pc]) continue;
        const r = rel(pc);
        // a scale tone a half step above a chord tone clashes when held (4 over major, ♭6 over minor, ♭9 over minor)
        const clash = tones.some((t) => mod(pc - t, 12) === 1) && !(kind === 'dom' && (r === 1 || r === 8) && best.nm !== 'mixo');
        if (clash && !ext.includes(r)) avoid.add(pc); else colors.add(pc);
      }
      for (const x of ext) { colors.add(mod(c.root + x, 12)); avoid.delete(mod(c.root + x, 12)); }
      const third = iv.includes(4) ? mod(c.root + 4, 12) : iv.includes(3) ? mod(c.root + 3, 12) : c.implied ? mod(c.root + c.implied, 12) : null;
      const seventh = iv.includes(10) ? mod(c.root + 10, 12) : iv.includes(11) ? mod(c.root + 11, 12) : iv.includes(9) && kind === 'dim7' ? mod(c.root + 9, 12) : null;
      return { tok, root: c.root, q: c.q, kind, tones, toneSet: new Set(tones), role, scale, scaleSet: new Set(scale), scaleName: best.nm, colors, avoid, third, seventh, bass: c.bass ?? c.root, minor: third != null && mod(third - c.root, 12) === 3 };
    }

    /** A chart: bars of chord segments, the key's notes, the metre. tokens: one string per bar ("ii7,V7" splits a bar). */
    function buildChart({ tokens, mode = 'major', tonicPc = 0, bpb = 4, compound = false, scaleHint = null }) {
      const steps = MODE_STEPS[mode] || MODE_STEPS.major;
      const keySet = new Set(steps);
      const toks = tokens.map((t) => String(t || '-'));
      const parsed = toks.map((t) => (t === '-' ? null : t.split(',').map((x) => parseRoman(x))));
      // blues: dominant sevenths on I and IV (or a blues/minor-pentatonic hint over a major key) borrow the blue notes
      let domsOnIIV = 0;
      for (const bar of parsed) for (const c of bar || []) if (c && (c.q === '7' || c.q === '9' || c.q === '13' || c.q === '7#9') && (c.root === 0 || c.root === 5)) domsOnIIV++;
      const majorish = steps.includes(4);
      const blues = (majorish && domsOnIIV >= 2) || (majorish && /blues|minPent/.test(scaleHint || '')) || /blues/.test(scaleHint || '');
      if (blues && majorish) { keySet.add(3); keySet.add(10); }
      const bars = [];
      let last = { root: 0, q: majorish ? 'maj' : 'min' };
      parsed.forEach((bar, i) => {
        const cs = bar && bar.filter(Boolean).length ? bar.map((c) => c || last) : [last];
        const n = cs.length, segs = [];
        cs.forEach((c, j) => { last = c; segs.push({ at: (j * bpb) / n, len: bpb / n, chord: chordInfo(c, keySet, (toks[i].split(',')[j] || toks[i])) }); });
        bars.push({ segs });
      });
      const third = steps.includes(4) ? 4 : 3;
      return {
        bars, bpb, compound, mode, tonicPc, keySet, blues, minorKey: third === 3,
        keyScale: steps.slice(),
        pentKey: third === 4 ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10],
        minPent: [0, 3, 5, 7, 10],
        /** chord sounding at an absolute beat (the chart loops) */
        at(beat) {
          const nb = bars.length * bpb, x = mod(beat, nb), bi = Math.floor(x / bpb), inBar = x - bi * bpb;
          const segs = bars[bi].segs;
          let s = segs[0];
          for (const g of segs) if (inBar + 1e-6 >= g.at) s = g;
          return s.chord;
        },
        /** beat (absolute, ≥ beat) where the chord next changes */
        nextChange(beat) {
          const cur = this.at(beat);
          for (let b = Math.floor(beat * 2) / 2 + 0.5; b < beat + bars.length * bpb + 1; b += 0.5) if (this.at(b) !== cur) return b;
          return Infinity;
        },
        length: bars.length * bpb,
      };
    }

    // ---------------------------------------------------------------- personas
    // Each style is data: which notes count as strong (targets) and weak (fills) at each complexity, its rhythm vocabulary,
    // phrase types (after the Weimar mid-level units), contour habits, how it ends a question and an answer, and its ornaments.
    const BLUE = { lick: 1, line: 1, melody: 1, riff: 1, expressive: 1 };
    const P = {
      blues: {
        name: 'Blues', blurb: 'Short licks with room around them; bends, the blue third, and lines that repeat before they turn.',
        inst: 'crunch', dens: [0.55, 2.3], space: 0.58, startLate: 0.45, repeat: 0.55, aab: true, rhyRep: 0.45,
        types: { lick: 5, expressive: 3, melody: 1, riff: 1, line: 0.5 },
        cells: { t21: 4, q: 3, er: 2, re: 2, t3: 2.2, r: 1.6, h: 1.4, push: 1.2, dq: 1, t12r: 1.2, e2: 1.6, t6: [4, 0.5], s4: [4, 0.6] },
        pool: (c) => ({ s: { chord: 1, minPent: 0.85, blue: c >= 2 ? 0.5 : 0.25, pentChord: c >= 2 ? 0.45 : 0, color: c >= 4 ? 0.35 : 0 }, w: { minPent: 1, chord: 0.9, blue: c >= 2 ? 0.75 : 0.35, blue5: c >= 2 ? 0.5 : 0, pentChord: c >= 2 ? 0.7 : 0.25, cs: c >= 3 ? 0.45 : 0, color: c >= 4 ? 0.45 : 0 } }),
        chroma: [0, 0.05, 0.15, 0.25, 0.35], contour: { desc: 3, arch: 2, inv: 1, asc: 0.8, wave: 1 }, range: [8, 17],
        endAsk: ['5', 'b7', '4', '2', '3'], endAns: ['1', '1', '5', '3'], legato: 0.86, stacc: 0.1,
        orn: { bend: 0.55, vib: 0.85, slide: 0.25, grace: 0.35, hammer: 0.35, ghost: 0.04, fall: 0.12 }, vib: [5.4, 38], swingDelay: 0.7, feel: 'back', jitter: 6,
      },
      jazz: {
        name: 'Jazz', blurb: 'Eighth-note lines that start off the beat, guide tones on the changes, enclosures into targets.',
        inst: 'clean', dens: [0.7, 3], space: 0.7, startLate: 0.6, repeat: 0.25, rhyRep: 0.35,
        types: { line: 5, lick: 3, melody: 1.5, riff: 0.5, expressive: 0.5 },
        cells: { e2: 6, re: 3, er: 1.4, q: 2, t3: [2, 0.8], push: 1.6, r: 1, dq: 1, h: 0.5, s4: [4, 0.8], t6: [5, 0.4], es: [3, 0.5], se: [3, 0.5] },
        pool: (c) => ({ s: { chord: 1, color: c >= 3 ? 0.7 : c >= 2 ? 0.35 : 0, pentChord: c <= 1 ? 0.6 : 0 }, w: { cs: c >= 2 ? 1 : 0.4, pentChord: c <= 1 ? 1 : 0.35, chord: 1, color: c >= 2 ? 0.85 : 0.3 } }),
        chroma: [0, 0.12, 0.35, 0.55, 0.7], contour: { arch: 3, desc: 2.5, wave: 2, asc: 1.5, inv: 1 }, range: [10, 20], guide: 0.9,
        endAsk: ['9', '5', '3', '6', '7'], endAns: ['1', '3', '5', '9'], legato: 0.95, stacc: 0.05,
        orn: { bend: 0, vib: 0.3, slide: 0.15, grace: 0.15, hammer: 0.2, ghost: 0.32, fall: 0.12 }, vib: [5, 10], swingDelay: 1, feel: 'back', jitter: 5, upbeatAccent: true,
      },
      rock: {
        name: 'Rock', blurb: 'Pentatonic licks in the box, bends to the target, repeated figures that build.',
        inst: 'lead', dens: [0.6, 3], space: 0.65, startLate: 0.3, repeat: 0.5, rhyRep: 0.55,
        types: { lick: 5, riff: 2.5, expressive: 2, line: 1.2, melody: 1 },
        cells: { e2: 4, q: 3, s4: [3, 2], t3: 1.5, h: 1.5, push: 1.2, r: 1.4, er: 1.4, se: [3, 1], es: [3, 1], t6: [4, 0.8] },
        pool: (c) => ({ s: { chord: c >= 2 ? 1 : 0.7, pentKey: 1, minPent: c >= 3 ? 0.6 : 0.3, blue: c >= 3 ? 0.35 : 0 }, w: { pentKey: 1, minPent: c >= 3 ? 0.7 : 0.3, key: c >= 2 ? 0.7 : 0, blue: c >= 3 ? 0.55 : 0, blue5: c >= 3 ? 0.4 : 0, cs: c >= 4 ? 0.5 : 0, chord: 0.8 } }),
        chroma: [0, 0, 0.1, 0.2, 0.3], contour: { arch: 2, desc: 2, asc: 1.5, wave: 1, inv: 1 }, range: [9, 19], groups: [0, 0, 0.25, 0.4, 0.5],
        endAsk: ['5', 'b7', '2', '4'], endAns: ['1', '1', '5'], legato: 0.9, stacc: 0.08,
        orn: { bend: 0.6, vib: 0.9, slide: 0.3, grace: 0.15, hammer: 0.5, ghost: 0, fall: 0.06 }, vib: [6, 32], swingDelay: 0, feel: 'on', jitter: 5, delay: 0.2,
      },
      metal: {
        name: 'Metal', blurb: 'Sixteenth runs, pedal-point figures, harmonic-minor bite and wide vibrato on the long notes.',
        inst: 'lead', tone: 'high', dens: [1, 4], space: 0.72, startLate: 0.2, repeat: 0.45, rhyRep: 0.7,
        types: { riff: 3.5, line: 3, lick: 2.5, expressive: 1.5, melody: 0.5 },
        cells: { s4: 5, e2: 2, t6: [4, 1.5], q: 1, h: 1, se: 2, es: 2, r: 0.8, t3: 1.2 },
        pool: (c) => ({ s: { chord: 1, pentKey: c <= 1 ? 0.9 : 0.5, cs: c >= 2 ? 0.4 : 0 }, w: { key: c >= 2 ? 1 : 0.4, pentKey: c <= 1 ? 1 : 0.5, cs: c >= 3 ? 0.9 : 0, chord: 1 } }),
        chroma: [0, 0, 0.1, 0.2, 0.35], contour: { desc: 2, asc: 2, wave: 2, arch: 1.5, inv: 0.8 }, range: [10, 22], groups: [0, 0.2, 0.4, 0.55, 0.6], pedal: [0, 0.25, 0.35, 0.4, 0.4],
        endAsk: ['5', '2', 'b6', '7'], endAns: ['1', '1', '5'], legato: 0.92, stacc: 0.05,
        orn: { bend: 0.35, vib: 0.95, slide: 0.15, grace: 0.05, hammer: 0.55, ghost: 0, fall: 0.03 }, vib: [6.2, 45], swingDelay: 0, feel: 'push', jitter: 3,
      },
      funk: {
        name: 'Funk', blurb: 'Sixteenth-note pockets, short notes, rests that groove, the ♭7 and the Dorian sixth.',
        inst: 'clean', tone: 'bright', dens: [0.8, 3], space: 0.6, startLate: 0.35, repeat: 0.6, rhyRep: 0.7,
        types: { riff: 5, lick: 3, line: 1, expressive: 0.6, melody: 0.4 },
        cells: { s4: 1.5, syn: 3, rs3: 2.5, se: 2, es: 2, er: 2.2, re: 1.6, r: 2.4, pushs: 1.6, q: 0.5, ds: 1.2 },
        pool: (c) => ({ s: { chord: 1, minPent: c <= 2 ? 0.9 : 0.6, color: c >= 3 ? 0.5 : 0, blue: c >= 3 ? 0.3 : 0 }, w: { minPent: 1, chord: 0.9, cs: c >= 2 ? 0.7 : 0, blue: c >= 3 ? 0.5 : 0, color: c >= 3 ? 0.6 : 0 } }),
        chroma: [0, 0.05, 0.2, 0.3, 0.4], contour: { wave: 3, arch: 1.5, desc: 1.5, asc: 1, inv: 1 }, range: [7, 15], repCost: 0.35,
        endAsk: ['b7', '5', '4', '9'], endAns: ['1', '5', 'b7'], legato: 0.55, stacc: 0.6,
        orn: { bend: 0.2, vib: 0.2, slide: 0.25, grace: 0.2, hammer: 0.3, ghost: 0.25, fall: 0.05 }, vib: [5.5, 15], swingDelay: 0, feel: 'on', jitter: 3,
      },
      soul: {
        name: 'Soul', blurb: 'Singing lines from the major pentatonic, the ♭3 slipped in as a grace note, runs that fall home.',
        inst: 'organ', dens: [0.5, 2.6], space: 0.62, startLate: 0.4, repeat: 0.45, rhyRep: 0.45,
        types: { melody: 4, lick: 3, expressive: 2, line: 1, riff: 1 },
        cells: { e2: 3, q: 3, push: 2, ds: 1.5, h: 2, r: 2, t3: 1, s4: [3, 1], sds: 0.7, re: 1.2, t6: [4, 0.6] },
        pool: (c) => ({ s: { chord: 1, pentKey: 0.85, color: c >= 3 ? 0.4 : 0 }, w: { pentKey: 1, chord: 0.9, key: c >= 2 ? 0.75 : 0.2, blue: c >= 3 ? 0.4 : 0, color: c >= 3 ? 0.5 : 0, cs: c >= 4 ? 0.5 : 0 } }),
        chroma: [0, 0.05, 0.15, 0.25, 0.3], contour: { arch: 3, desc: 3, wave: 1, asc: 1, inv: 1 }, range: [8, 15], runs: [0, 0, 0.2, 0.35, 0.45],
        endAsk: ['5', '6', '2', '3'], endAns: ['1', '3', '1', '5'], legato: 0.92, stacc: 0.08,
        orn: { bend: 0.3, vib: 0.7, slide: 0.45, grace: 0.5, hammer: 0.3, ghost: 0.05, fall: 0.1 }, vib: [5.2, 22], swingDelay: 0.3, feel: 'back', jitter: 6,
      },
      latin: {
        name: 'Latin', blurb: 'Lyrical lines that push across the bar line, ninths and thirteenths, neighbour notes around the chord.',
        inst: 'nylon', dens: [0.6, 2.4], space: 0.7, startLate: 0.35, repeat: 0.4, rhyRep: 0.5,
        types: { melody: 4, line: 2.5, lick: 2, riff: 1, expressive: 0.5 },
        cells: { e2: 3, q: 3, push: 3, dq: 2, h: 2, r: 1.4, es: 1, re: 1.2, t3: [3, 1], s4: [4, 0.7], syn: [2, 1.6], ds: [2, 1.2], sds: [2, 1], pushs: [2, 1] },
        pool: (c) => ({ s: { chord: 1, color: c >= 2 ? 0.55 : 0.2 }, w: { key: c <= 2 ? 1 : 0.6, cs: c >= 3 ? 1 : 0.3, chord: 1, color: c >= 2 ? 0.85 : 0.4 } }),
        chroma: [0, 0.06, 0.2, 0.3, 0.4], contour: { arch: 3, desc: 2, wave: 2, asc: 1, inv: 1 }, range: [9, 16], guide: 0.6,
        endAsk: ['9', '5', '3', '6'], endAns: ['1', '3', '5', '9'], legato: 0.93, stacc: 0.06,
        orn: { bend: 0, vib: 0.35, slide: 0.3, grace: 0.25, hammer: 0.3, ghost: 0.05, fall: 0.03, mordent: 0.15 }, vib: [5.4, 14], swingDelay: 0, feel: 'on', jitter: 5,
      },
      folk: {
        name: 'Folk', blurb: 'Scale tunes and arpeggios, cuts and rolls on the long notes, phrases that come back varied.',
        inst: 'acoustic', dens: [0.7, 2.6], space: 0.75, startLate: 0.15, repeat: 0.6, rhyRep: 0.6,
        types: { melody: 4, line: 2.5, lick: 1.5, riff: 1, expressive: 0.3 },
        cells: { e2: 4, q: 3, t3: [2, 1.3], h: 1.5, dq: 1, r: 1, es: 0.8, ds: 0.8 },
        cellsC: { c3: 5, cqe: 3, ceq: 1.2, cdq: 1.5, c3r: 1, cr: 0.6, cs6: [4, 0.6] },
        pool: (c) => ({ s: { chord: 1, pentKey: c <= 1 ? 0.8 : 0.4 }, w: { pentKey: c <= 1 ? 1 : 0.6, key: c >= 2 ? 1 : 0.3, chord: 1 } }),
        chroma: [0, 0, 0, 0.05, 0.1], contour: { arch: 3, wave: 2, desc: 2, asc: 1, inv: 1 }, range: [8, 15], arp: 0.35,
        endAsk: ['5', '2', '3'], endAns: ['1', '1', '3'], legato: 0.88, stacc: 0.1,
        orn: { bend: 0, vib: 0.15, slide: 0.15, grace: 0.15, hammer: 0.3, ghost: 0, fall: 0, cut: 0.3 }, vib: [5, 8], swingDelay: 0, feel: 'on', jitter: 5,
      },
      country: {
        name: 'Country', blurb: 'Major-pentatonic twang, the ♭3 on the way to the 3rd, steel-style bends and snappy runs.',
        inst: 'twang', dens: [0.7, 3], space: 0.65, startLate: 0.3, repeat: 0.45, rhyRep: 0.55,
        types: { lick: 5, line: 2, melody: 1.5, riff: 1, expressive: 1 },
        cells: { e2: 4, s4: [3, 2], q: 2, push: 1.5, r: 1.4, er: 1.2, se: [3, 1], t3: 1 },
        pool: (c) => ({ s: { chord: 1, pentKey: 0.85, pentChord: 0.6 }, w: { pentKey: 1, pentChord: 0.9, chord: 0.9, blue: c >= 3 ? 0.5 : 0, key: c >= 2 ? 0.6 : 0, cs: c >= 4 ? 0.5 : 0 } }),
        chroma: [0, 0.05, 0.2, 0.3, 0.35], contour: { desc: 3, arch: 2, wave: 1, asc: 1, inv: 1 }, range: [9, 17],
        endAsk: ['5', '6', '2'], endAns: ['1', '3', '1'], legato: 0.75, stacc: 0.3,
        orn: { bend: 0.5, vib: 0.25, slide: 0.2, grace: 0.3, hammer: 0.4, ghost: 0, fall: 0 }, vib: [5.5, 12], swingDelay: 0, feel: 'on', jitter: 4,
      },
      pop: {
        name: 'Pop', blurb: 'Singable hooks: small range, repeated notes, syncopated pushes and a clear landing.',
        inst: 'ep', dens: [0.5, 2.2], space: 0.62, startLate: 0.35, repeat: 0.7, rhyRep: 0.6,
        types: { melody: 5, riff: 2, lick: 2, expressive: 1, line: 0.5 },
        cells: { q: 3, e2: 3, push: 2.5, h: 2, r: 2, ds: 1, er: 1.5, re: 1.5, sds: [2, 0.6] },
        pool: (c) => ({ s: { chord: 1, pentKey: 0.6, color: c >= 3 ? 0.35 : 0 }, w: { key: 1, pentKey: 1, chord: 1, color: c >= 3 ? 0.6 : 0 } }),
        chroma: [0, 0, 0.05, 0.12, 0.2], contour: { arch: 3, desc: 2, wave: 1.5, asc: 1.5, inv: 1 }, range: [7, 13], repCost: 0.6,
        endAsk: ['5', '2', '3', '6'], endAns: ['1', '3', '1'], legato: 0.88, stacc: 0.1,
        orn: { bend: 0.15, vib: 0.4, slide: 0.3, grace: 0.15, hammer: 0.2, ghost: 0, fall: 0.04 }, vib: [5.3, 16], swingDelay: 0, feel: 'on', jitter: 4,
      },
      classical: {
        name: 'Classical', blurb: 'Diminution of a clear skeleton: passing notes, sequences, appoggiaturas, a trill before the cadence.',
        inst: 'piano', dens: [0.8, 3], space: 0.82, startLate: 0.1, repeat: 0.45, rhyRep: 0.65,
        types: { line: 4, melody: 3, lick: 1, riff: 0.5, expressive: 0.3 },
        cells: { e2: 4, q: 3, s4: [2, 2], h: 1.6, t3: 1, dq: 1.5, r: 0.6 },
        cellsC: { c3: 5, cqe: 2.5, cdq: 1.5, cs6: [3, 1], ceq: 1 },
        pool: (c) => ({ s: { chord: 1, key: c >= 3 ? 0.15 : 0 }, w: { key: 1, chord: 1, cs: c >= 3 ? 0.6 : 0 } }),
        chroma: [0, 0, 0.1, 0.2, 0.3], contour: { arch: 3, desc: 2, asc: 1.5, wave: 1.5, inv: 1 }, range: [10, 19], groups: [0, 0.15, 0.3, 0.4, 0.45], appog: [0, 0.1, 0.25, 0.35, 0.4],
        endAsk: ['5', '2', '7'], endAns: ['1', '3', '1'], legato: 0.92, stacc: 0.08,
        orn: { bend: 0, vib: 0.2, slide: 0, grace: 0.1, hammer: 0, ghost: 0, fall: 0, trill: 0.35 }, vib: [5.5, 10], swingDelay: 0, feel: 'on', jitter: 4,
      },
      ambient: {
        name: 'Ambient', blurb: 'Few notes, long tones, wide intervals and colour notes — ninths, elevenths, the raised fourth.',
        inst: 'ep', dens: [0.25, 1.2], space: 0.55, startLate: 0.5, repeat: 0.5, rhyRep: 0.5,
        types: { melody: 4, expressive: 3, lick: 1, line: 0.4, riff: 0.3 },
        cells: { h: 4, q: 2, dq: 2, r: 3, e2: 0.8, push: 1.5, w: 2 },
        cellsC: { cdq: 4, cqe: 1.5, cr: 3, c3: 0.6, cw: 2 },
        pool: (c) => ({ s: { chord: 0.9, color: c >= 2 ? 0.9 : 0.5 }, w: { cs: c >= 3 ? 1 : 0.6, key: 1, color: 1, chord: 1 } }),
        chroma: [0, 0, 0, 0.05, 0.1], contour: { arch: 2, wave: 2, desc: 1.5, asc: 1.5, inv: 1 }, range: [10, 17], leapy: true,
        endAsk: ['9', '5', '#4', '6', '7'], endAns: ['1', '5', '3', '9'], legato: 0.98, stacc: 0,
        orn: { bend: 0.05, vib: 0.6, slide: 0.2, grace: 0.05, hammer: 0, ghost: 0, fall: 0 }, vib: [4.6, 14], swingDelay: 0, feel: 'back', jitter: 7, delay: 0.3,
      },
    };
    const LEX_P = { blues: [0.7, 0.75, 0.75, 0.72, 0.65], rock: [0.65, 0.7, 0.7, 0.65, 0.6], metal: [0.45, 0.55, 0.6, 0.6, 0.6], jazz: [0.5, 0.6, 0.65, 0.65, 0.6], funk: [0.55, 0.6, 0.6, 0.55, 0.5], country: [0.65, 0.7, 0.7, 0.65, 0.6], soul: [0.55, 0.6, 0.6, 0.55, 0.5], latin: [0.35, 0.4, 0.4, 0.35, 0.3], pop: [0.4, 0.4, 0.35, 0.3, 0.25], folk: [0.35, 0.35, 0.35, 0.3, 0.25], classical: [0.3, 0.35, 0.35, 0.3, 0.3], ambient: [0.25, 0.25, 0.25, 0.2, 0.2] };
    for (const k of Object.keys(P)) { P[k].id = k; P[k].types = { ...BLUE, ...Object.fromEntries(Object.keys(BLUE).map((t) => [t, 0])), ...P[k].types }; }

    // ---------------------------------------------------------------- style grammar (partner v4)
    // What makes a line sound right in each style, as numbers the planner and the performer read. The evidence:
    //  · a playing idea lasts about 2–3 s, the span a listener holds as "now" (midlevel units in the Weimar Jazz Database
    //    average 2.25 s; Frieler, Pfleiderer, Zaddach & Abeßer 2016), and players breathe between ideas;
    //  · repetition is what makes sound feel intended (Margulis 2014), but players develop an idea once or twice and then
    //    answer it with something new: devMax;
    //  · melodic expectation: nearness, step inertia, reversal after a skip (Huron 2006; von Hippel & Huron 2000): near,
    //    contour, leap; pentatonic styles hear a minor third as a step: pentStep;
    //  · random timing deviations do not add swing and can spoil it, while a systematically late downbeat adds it
    //    (Nelias, Sturm, Albrecht, Hagmayer & Geisel 2022): jitter stays small, the downbeat delay stays;
    //  · soloists swing less than their drummers at medium tempi (Friberg & Sundström 2002): soloSwing;
    //  · bebop lines start off the beat and often stop on a short offbeat note: offStart, endOff;
    //  · samba and bossa sit on straight sixteenths with the third and fourth sixteenth of each beat played early: samba;
    //    their melodies put 9ths and 13ths on structural notes: tension;
    //  · country phrasing puts chord tones on the downbeats (from bluegrass): ctBeat;
    //  · funk figures are short, on a sixteenth grid, with rests, and lean on beat one: unitSec, oneAccent;
    //  · ornaments are seasoning: a couple of bends a phrase (bendMax), vibrato on held notes (vibMinBeats), and the
    //    blues pianist's crushed grace note only where that piano tradition lives (keysGrace).
    const G0 = { skeleton: 'beat', unitSec: 2.6, breath: 0.5, near: 4.5, contour: 3.6, leap: 1, pentStep: false, ctBeat: 0.3, tension: 0, offStart: 0, endOff: 0, devMax: 2, jitter: 1.5, soloSwing: 1, samba: 0, keysGrace: false, bendMax: 2, slideMax: 1, vibMinBeats: 0.9, oneAccent: 0 };
    const GRAMMAR = {
      blues: { unitSec: 2.3, breath: 1, near: 4.2, pentStep: true, ctBeat: 0.3, keysGrace: true, bendMax: 2, vibMinBeats: 0.75 },
      jazz: { unitSec: 3, breath: 0.5, near: 5.5, contour: 4.5, ctBeat: 0.45, offStart: 0.55, endOff: 0.35, soloSwing: 0.62, keysGrace: true, bendMax: 0, vibMinBeats: 1.25 },
      rock: { unitSec: 2.6, breath: 0.75, near: 4.5, pentStep: true, ctBeat: 0.3, bendMax: 2, vibMinBeats: 0.75 },
      metal: { unitSec: 3.2, breath: 0.5, near: 5.5, contour: 4, ctBeat: 0.4, jitter: 0.8, bendMax: 1, vibMinBeats: 1 },
      funk: { unitSec: 1.7, breath: 0.75, near: 4, pentStep: true, ctBeat: 0.3, offStart: 0.35, endOff: 0.3, keysGrace: true, bendMax: 1, vibMinBeats: 1.5, oneAccent: 0.08 },
      soul: { skeleton: 'heavy', unitSec: 2.4, breath: 0.75, near: 3.2, contour: 4.5, pentStep: true, leap: 1.25, ctBeat: 0.45, keysGrace: true, bendMax: 1 },
      latin: { skeleton: 'heavy', unitSec: 2.6, breath: 0.5, near: 3.8, contour: 4.5, leap: 1.2, ctBeat: 0.15, tension: 0.45, offStart: 0.35, endOff: 0.2, samba: 1, bendMax: 0 },
      folk: { skeleton: 'heavy', unitSec: 3.6, breath: 0.5, near: 3, contour: 5, leap: 1.35, ctBeat: 0.6, bendMax: 0 },
      country: { unitSec: 2.6, breath: 0.75, near: 4, pentStep: true, leap: 1.15, ctBeat: 0.9, keysGrace: true, bendMax: 2 },
      pop: { skeleton: 'heavy', unitSec: 2.4, breath: 0.75, near: 2.8, contour: 5, leap: 1.4, ctBeat: 0.55, bendMax: 1 },
      classical: { skeleton: 'heavy', unitSec: 3.6, breath: 0.5, near: 3.8, contour: 4.5, leap: 1.3, ctBeat: 0.8, jitter: 1, bendMax: 0 },
      ambient: { unitSec: 4.5, breath: 1, near: 6, contour: 4, ctBeat: 0, tension: 0.4, jitter: 2.5, bendMax: 0, vibMinBeats: 1.5 },
    };
    for (const k of Object.keys(P)) P[k].g = { ...G0, ...(GRAMMAR[k] || {}) };

    // ---------------------------------------------------------------- vocabulary (partner v2)
    // Players improvise from a vocabulary: licks are a core part of how solos are built (Berliner 1994; Owens on Parker;
    // the Weimar Jazz Database's pattern studies), and they sit at fixed places in the bar (a 2023 study of the same
    // database: interval patterns depend on metrical position). Each lick here is written once and fitted anywhere: its degrees are moved to
    // the key or the chord in hand, and it is only played where every note passes the same harmony test the generated
    // lines use (chord tones on the strong beats, the style's pool on the weak ones, chromatic notes only when they
    // resolve by a half step). Between licks, and around them, the generated lines and the motif development carry on.
    //
    // [id, styles, context, rhythm, degrees, extra]
    //  context  K   degrees from the key's tonic (pentatonic and blues vocabulary, played over the changes)
    //           D m M A   degrees from the chord's root, over a dominant, minor, major, or any chord
    //           VI  degrees from the chord it resolves to; the last note lands on a change up a fourth (V→I, ii→V…)
    //  rhythm   s e q h w (16th, 8th, quarter, half, whole), "." dots, t = 8th triplet, x = 16th triplet; "-" a rest
    //  degrees  1 b2 2 #2 b3 3 4 #4 b5 5 #5 b6 6 b7 7, "+" an octave up, "-" an octave down; after it:
    //           ^ bent up a whole step into it, ^1 a half step, ^r bent and released, ~ hammer/pull/slide from the last
    //           note, / slid into, v vibrato, ' ghosted, \ a fall at the end
    //  extra    { role: 'ask'|'answer', w: weight, c: lowest complexity, fixed: true = every degree is a fixed interval (chromatic
    //           figures such as an enclosure), never refitted to the scale;
    //           alt: true = the ♭9, ♯9 and ♭13 of a dominant chord may fall on a beat; trial: true = not yet passed by ear;
    //           src: 'wj' = a figure counted in the Weimar Jazz Database }
    const LEX_SRC = [
      // ---- blues (A blues: 1 = A); the minor pentatonic with the ♭5, the curl from ♭3 to 3, bends to 4, 5 and the root
      ['bl-box', 'blues rock', 'K', '-e e e e q h', '5 b7 +1^ b7 5v'],
      ['bl-blue5', 'blues rock funk', 'K', 'e e e e e e h', '1 b3 4 b5~ 4 b3 1v', { role: 'answer' }],
      ['bl-trip', 'blues rock', 'K', 't t t t t t q h', '+1 b7 5 b7 5 4 b3 1v', { role: 'answer' }],
      ['bl-albert', 'blues', 'K', 'q. e e e h', '4^ b3 1 -b7 1v', { role: 'answer' }],
      ['bl-hammer', 'blues rock', 'K', 'e e e e e e e e', "b3 4~ b3 1 b3 4~ b3 1"],
      ['bl-release', 'blues rock', 'K', 'e e e e h q', '4 5 b7 +1^r b7 5v', { role: 'ask' }],
      ['bl-ask5', 'blues', 'K', '-q e e q. e', '1 b3 4 5^', { role: 'ask' }],
      ['bl-curl', 'blues soul', 'K', '-e e t t t q h', 'b7 1 b3 3^1 1 5v'],
      ['bl-high', 'blues rock', 'K', 'e e q e e q h', '+b3 +1 b7 +1 b7 5 4v', { role: 'ask', c: 2 }],
      ['bl-repeat', 'blues', 'K', 'e q e q h', '4^ 4^ 4^ b3 1v', { c: 2 }],
      ['bl-tbone', 'blues jazz', 'D', '-e e e e e e h', '+1 6 5 b3 3~ 1v'],
      ['bl-ninth', 'blues jazz soul', 'D', '-e e e e q h', '3 5 b7 +2 +1v', { role: 'ask' }],
      ['bl-turn', 'blues', 'K', 't t t t t t h', '+1 b7 +1 6 +1 b6 5v', { c: 2 }],
      ['bl-down', 'blues rock', 'K', 's s e s s e q h', '+1 b7 5 b7 5 4 b3 1v', { role: 'answer', c: 2 }],
      ['bl-home', 'blues rock soul', 'K', '-e e e e e e e q', 'b3 4 b3 1 -b7 -5 1', { role: 'answer' }],
      ['bl-rake', 'blues', 'K', "x x x q. e h", "-5' -b7' 1 b3^1 1 5v", { c: 3 }],
      // ---- rock (E minor pentatonic box): repeating triplets, bends with release, sixteenth fours
      ['rk-page', 'rock metal', 'K', 't t t t t t t t t t t t', '+1 b7 5 +1 b7 5 +1 b7 5 +1 b7 5', { c: 2 }],
      ['rk-box', 'rock', 'K', 's s e s s e q h', '5 b7 +1 b7 5 4 5^ b3v'],
      ['rk-scream', 'rock', 'K', 'q. e q q', '+1^ b7 5 b7^r', { role: 'ask' }],
      ['rk-run', 'rock', 'K', 'e e e e e e e e', '1 b3 4 5 b7 +1 b7 5'],
      ['rk-bendask', 'rock blues', 'K', '-e e e e q. e', '4 5 b7 5^ b3', { role: 'ask' }],
      ['rk-dotted', 'rock', 'K', 'e. s e. s q h', '5 b7 5 b7 +1^ b7v'],
      ['rk-fours', 'rock metal', 'K', 's s s s s s s s q', '+1 b7 5 4 b7 5 4 b3 1v', { role: 'answer', c: 2 }],
      ['rk-unison', 'rock', 'K', 'q q h', '5^ 5 4^r', { role: 'ask' }],
      ['rk-climb', 'rock', 'K', 'e e e e e e q h', '1 b3 4 b3 4 5 b7 +1^v', { role: 'ask' }],
      // ---- metal (natural and harmonic minor): sequences of three, harmonic-minor turns, pedal tones, sextuplets
      ['mt-threes', 'metal', 'K', 's s s s s s s s s s s s q', '1 2 b3 2 b3 4 b3 4 5 4 5 b6 5v', { c: 2 }],
      ['mt-harm', 'metal classical', 'K', 's s s s s s s s q.', '5 b6 7 +1 7 b6 5 4 5v', { c: 2 }],
      ['mt-sext', 'metal', 'K', 'x x x x x x x x x x x x q', '+1 b7 b6 +1 b7 b6 b7 b6 5 b7 b6 5 4v', { c: 3 }],
      ['mt-pedal', 'metal', 'K', 's s s s s s s s s s s s s s s s', '5 +1 5 +b3 5 +1 5 b7 5 b6 5 b7 5 +1 5 +b3', { c: 2 }],
      ['mt-gallop', 'metal', 'K', 'e s s e s s q h', '1 1 1 b3 b3 b3 4 5v'],
      ['mt-wide', 'metal', 'K', 'q. e q q', '+b3^ +2 +1 7v', { role: 'ask' }],
      // ---- jazz: bebop lines into the change (VI), arpeggios and digital patterns over the chord
      ['jz-bebop', 'jazz', 'VI', 'e e e e e e e e q', '+4 +3 +2 +1 7 6 5 4 3', { role: 'answer' }],
      ['jz-encl', 'jazz', 'VI', 'e e e e e e e e q', '-7 2 4 b6 5 4 2 #2 3', { role: 'answer' }],
      ['jz-b9', 'jazz latin', 'VI', 'e e e e e e e e q', '7 2 4 b6 5 4 2 -7 1', { role: 'answer' }],
      ['jz-iiVI', 'jazz', 'VI', 'e e e e e e e e e e e e e e e e q', '4 6 +1 +3 +2 +1 7 6 5 4 2 1 -7 2 4 b6 5', { role: 'answer', c: 2 }],
      ['jz-short', 'jazz latin soul', 'VI', '-e e e e e e e q', '2 b2 -7 2 4 #2 3', { role: 'answer' }],
      ['jz-thelick', 'jazz', 'm', 'e e e e q e e', '1 2 b3 4 2 -b7 1'],
      ['jz-dom', 'jazz', 'D', '-e e e e e e e e', '3 5 b7 +b2 +1 b7 5'],
      ['jz-maj', 'jazz latin', 'M', 'e e e e e e q h', '3 5 7 +2 +1 7 5 6', { role: 'ask' }],
      ['jz-dorian', 'jazz funk', 'm', 'e e e e e e e e', '1 2 b3 5 b7 6 5 4'],
      ['jz-minask', 'jazz latin', 'm', '-e e e e q q', '4 5 b7 +2 +1v', { role: 'ask' }],
      ['jz-1235', 'jazz', 'D', 'e e e e e e e e', '1 2 3 5 b7 5 3 2', { c: 2 }],
      ['jz-enc3', 'jazz', 'D', '-q. s s h', '4 #2 3v', { fixed: true }],
      ['jz-encm', 'jazz', 'm', '-q e e h', '4 2 b3v'],
      ['jz-down', 'jazz', 'M', 's s s s e e q', '+3 +2 +1 7 6 5 3', { role: 'answer', c: 3 }],
      // ---- funk (sixteenths, Dorian, ghost notes)
      ['fk-pocket', 'funk', 'm', 's s -s s -e s s -e e', '1 b3 4 5 b3 1'],
      ['fk-push', 'funk', 'm', '-s s s s -e s s s s -s e', 'b7 1 b3 1 4 b3 1 5'],
      ['fk-dom', 'funk soul', 'D', 's s s s e e s s e -e', '3 5 b7 5 6 b7 +1 b7 5'],
      ['fk-ghost', 'funk', 'm', 's s s s s s s s', "1 1' b3 1' 4 1' b3 1"],
      ['fk-hit', 'funk', 'D', '-e s s e e q', 'b7 +1 b7 5 6'],
      ['fk-6', 'funk', 'm', '-e s s s s e e q', '5 6 5 b3 1 b3 1'],
      // ---- country (major pentatonic, ♭3 hammered to 3, pedal-steel bends, chicken pickin')
      ['cw-hammer', 'country', 'K', 's s s s e e q', 'b3 3~ 5 6 5 3 1v', { role: 'answer' }],
      ['cw-steel', 'country', 'M', 'q. e e e h', '3^ 2 1 -6 1v', { role: 'answer' }],
      ['cw-run', 'country', 'K', 's s s s s s s s q', '6 5 3 2 b3 3~ 2 1 -6', { c: 2 }],
      ['cw-chicken', 'country', 'A', 'e s s e s s q', "5 5' 5 3 3' 3 1"],
      ['cw-dom', 'country blues', 'D', 'e e e e e e q', '+1 6 5 3 b3 3~ 1'],
      ['cw-ask', 'country', 'K', '-e e e e q h', '1 2 3 5 6^v', { role: 'ask' }],
      // ---- soul and gospel (major pentatonic, the ♭3 slipped in, runs that fall home)
      ['sl-sing', 'soul pop', 'K', '-e e e e q. e q', '5 6 +1 6 5 3v'],
      ['sl-run', 'soul', 'K', 'x x x x x x q h', '+3 +2 +1 6 5 3 2 1v', { role: 'answer', c: 2 }],
      ['sl-curl', 'soul', 'K', 'e e q e e q', 'b3 3~ 1 -6 1 3v'],
      ['sl-ask', 'soul pop', 'A', '-q e e q. e', '1 2 3 5v', { role: 'ask' }],
      ['sl-amen', 'soul', 'K', '-e e e e q h', '6 5 3 2 1v', { role: 'answer' }],
      // ---- latin (bossa and bolero lines: ninths, sixths, long anticipations)
      ['lt-bossa', 'latin', 'M', '-e e e q e e q', '5 6 +2 +1 7 5'],
      ['lt-minor', 'latin jazz', 'm', 'e q e q e q', '5 +2 +1 b7 5 4'],
      ['lt-long', 'latin pop', 'A', 'q. q. q', '3 2 1', { role: 'answer' }],
      ['lt-dom', 'latin', 'D', 'e e e e e e q', '3 5 6 b7 6 5 3'],
      ['lt-ninth', 'latin ambient', 'M', '-e e q. e q', '3 5 +2 7v', { role: 'ask' }],
      // ---- pop hooks (small range, repeated notes, a clear landing)
      ['pp-hook', 'pop', 'K', 'e e e e q q', '5 5 6 5 3 2', { role: 'ask' }],
      ['pp-step', 'pop', 'A', '-e e e e e q.', '1 2 3 2 1', { role: 'answer' }],
      ['pp-call', 'pop', 'K', 'q e e q q', '5 3 5 6 5'],
      ['pp-push', 'pop soul', 'A', '-e e e q e e q', '3 3 5 3 2 1', { role: 'answer' }],
      ['pp-lift', 'pop', 'K', '-e e e e q h', '1 2 3 5 6', { role: 'ask' }],
      // ---- folk (scale tunes, rolls)
      ['fo-tune', 'folk', 'K', 'e e e e e e q', '1 2 3 5 3 2 1', { role: 'answer' }],
      ['fo-roll', 'folk', 'K', 't t t q t t t q', '5 6 5 3 2 1 2 3', { role: 'ask' }],
      ['fo-climb', 'folk classical', 'K', 'e e e e q q', '3 4 5 6 5 3'],
      ['fo-arp', 'folk', 'M', 'e e e e q q', '1 3 5 +1 5 3'],
      ['fo-arpm', 'folk', 'm', 'e e e e q q', '1 b3 5 +1 5 b3'],
      // ---- classical (turns, arpeggios, scale cadences)
      ['cl-turn', 'classical', 'K', 's s s s s s s s q', '3 2 1 -7 1 2 3 4 5', { role: 'ask' }],
      ['cl-arp', 'classical', 'M', 's s s s s s s s q', '1 3 5 +1 5 3 1 3 5'],
      ['cl-arpm', 'classical', 'm', 's s s s s s s s q', '1 b3 5 +1 5 b3 1 b3 5'],
      ['cl-cad', 'classical', 'K', 'e e e e h', '5 4 3 2 1', { role: 'answer' }],
      ['cl-sigh', 'classical', 'K', 'q. e q q', '6 5 4 3', { role: 'answer' }],
      // ---- ambient (few notes, wide)
      ['am-wide', 'ambient', 'A', 'h q h', '5 +2 +5v'],
      ['am-float', 'ambient', 'M', 'q. q. q h', '+2 5 7 +2v', { role: 'ask' }],
      ['am-fall', 'ambient', 'A', 'h q. e h', '+2 +1 5 +2v', { role: 'answer' }],
      ['am-fifths', 'ambient', 'A', '-q q. e h', '1 5 +2v', { role: 'ask' }],
      ['am-low', 'ambient', 'A', 'q. q. q', '+5 +2 5v', { role: 'answer' }],      // ---- partner v3: more vocabulary, and each lick has an entry in the lick book (licks.json)
      ['bl-bb', 'blues soul', 'K', '-e e q. e q h', '1 3^ 1 6 1v', { role: 'answer' }],
      ['bl-maj6', 'blues soul country', 'K', 'e e e e e e q', '1 2 b3 3~ 5 6 5'],
      ['bl-slide', 'blues rock', 'K', 'q t t t h', '+1/ b7 +1 b7 5v'],
      ['bl-hang', 'blues rock', 'K', '-e e e e q h', 'b3 4 5 4 b7v', { role: 'ask' }],
      ['rk-berry', 'rock blues', 'K', 'e e e e e e q', '5^ +1 5^ +1 5^ +1 b7v'],
      ['rk-threes', 'rock metal', 'K', 's s s s s s s s s s s s h', '+1 b7 5 b7 5 4 5 4 b3 4 b3 1 -b7v', { c: 2 }],
      ['rk-pedal', 'rock metal', 'K', 's s s s s s s s q', '1 5 1 b7 1 +1 1 b7 5v', { c: 2 }],
      ['rk-stuck', 'rock', 'K', 'q e e q h', '+1^ +1 +1 b7 5v', { role: 'ask', w: 0.7 }],
      ['mt-phryg', 'metal', 'K', 'e s s e s s e e h', '1 1 b2 1 1 b3 b2 1 -5v'],
      ['mt-dim', 'metal classical', 'D', 's s s s s s s s q', '3 5 b7 +b2 +3 +b2 b7 5 3', { role: 'ask', c: 2 }],
      ['mt-sweep', 'metal classical', 'm', 's s s s s s s s q', '1 b3 5 +1 +b3 +1 5 b3 1', { c: 2 }],
      // (jazz data v1: all seven are on trial, as their changelog entry says: written by hand, not yet heard by Owner)
      // heavy library v2 (2 Dec 2026): the tritone and the ♭2 as a line, Phrygian dominant over the V, a tremolo-picked melody, a classic-metal tune, a chromatic fall, a wide add-9 arpeggio, fives across the beat
      ['mt-locrian', 'metal', 'K', 's s s s s s s s h', '1 b2 b3 4 b5 4 b3 b2 1v', { c: 2, fixed: true, trial: true }],
      ['mt-phrygdom', 'metal classical', 'D', 's s s s s s s s h', '1 b2 3 4 5 4 3 b2 1v', { c: 2, fixed: true, trial: true }],
      ['mt-trem', 'metal', 'K', 's s s s s s s s s s s s s s s s', '5 5 5 5 b6 b6 b6 b6 5 5 5 5 b3 b3 b3 b3', { c: 2, trial: true }],
      ['mt-anthem', 'metal rock', 'K', 'e e e e e e q', '+1 b7 +1 +2 +b3 +2 +1v', { role: 'ask', trial: true }],
      ['mt-chrom', 'metal', 'K', 's s s s s s s s h', '+1 7 b7 6 b6 5 b5 4 b3v', { role: 'answer', c: 2, fixed: true, trial: true }],
      ['mt-add9', 'metal', 'm', 'e e e e e e q', '1 5 +2 +b3 +2 5 1v', { c: 2, trial: true }],
      ['mt-fives', 'metal', 'K', 's s s s s s s s s s s s s s s s', '1 b3 4 5 b7 1 b3 4 5 b7 1 b3 4 5 b7 +1', { c: 3, trial: true }],
      ['jz-guide', 'jazz soul', 'VI', 'q q h', '2 4 3v', { role: 'answer' }],
      ['jz-bebop8', 'jazz', 'VI', 'e e e e e e e e q', '5 #4 4 3 2 1 -7 -6 -5', { role: 'answer', c: 2 }],
      ['jz-m9', 'jazz latin soul', 'm', '-e e e e e q', '+2 b7 5 b3 1'],
      ['jz-appr', 'jazz', 'D', '-e e e e e e q', '#4 5 #2 3 5 b7'],
      // ---- jazz data v1 (2 Dec 2026): figures many of the Weimar Jazz Database's 78 soloists play note for note
      // (dev/tools/wjazzd.py.txt counts them; the number of players is in each one's lickbook.md entry). Every degree is
      // fixed: the chromatic notes are the point. `src: 'wj'` stays for good (the lick book says where the counts come
      // from); `trial`: read and written up (gates 1 and 2), not yet passed by ear (3).
      ['jz-alt', 'jazz', 'VI', 'e e e e q', 'b7 b6 5 4 3', { role: 'answer', fixed: true, alt: true, trial: true, src: 'wj' }],
      ['jz-hmaj', 'jazz latin', 'VI', 'e e e e q', '7 b6 5 4 3', { role: 'answer', fixed: true, trial: true, src: 'wj' }],
      ['jz-hmin', 'jazz latin', 'VI', 'e e e e q', '7 b6 5 4 b3', { role: 'answer', fixed: true, trial: true, src: 'wj' }],
      ['jz-altdown', 'jazz', 'D', '-e e e e e e e h', 'b6 5 4 3 b2 1 -b7', { fixed: true, c: 2, trial: true, src: 'wj' }],
      ['jz-pass', 'jazz', 'D', 'e e e e q', '2 b2 1 -7 -b7', { fixed: true, trial: true, src: 'wj' }],
      ['jz-round', 'jazz', 'm', 'e e e e e e q', '2 -7 1 2 b3 4 5', { fixed: true, trial: true, src: 'wj' }],
      ['jz-third7', 'jazz latin', 'm', 'e e e e h', 'b3 5 b7 +2 +4', { role: 'ask', fixed: true, trial: true, src: 'wj' }],
      ['jz-over', 'jazz latin', 'M', '-e e e e e e h', '5 6 7 +2 7 +1', { role: 'answer', fixed: true, trial: true, src: 'wj' }],
      ['jz-circle', 'jazz', 'M', '-e e e e e e h', '-7 2 -7 1 2 3', { fixed: true, trial: true, src: 'wj' }],
      ['fk-chank', 'funk', 'm', 's s s s s s s s q', "1 1' 1' b7 1' 5 b7 1' 1"],
      ['fk-oct', 'funk soul', 'm', 'e s s e s s q', '1 +1 1 b7 5 b3 1'],
      ['fk-ninth', 'funk soul', 'D', '-s s s s e e -e e', '5 b7 +1 +2 +1 b7'],
      ['fk-curl', 'funk blues', 'D', '-s s s s e e q', 'b3 3~ 5 b7 5 1'],
      ['fk-stab', 'funk', 'D', '-e e -e e -s s s s q', 'b7 +1 b7 5 6 5'],
      ['sl-fall', 'soul pop', 'K', '-e e e e e e h', '6 5 3 b3 2 1v', { role: 'answer' }],
      ['sl-crush', 'soul blues', 'K', '-e s s q e e h', '5 b3 3 1 -6 1v', { role: 'answer' }],
      ['sl-nine', 'soul latin pop', 'A', '-e e e e q h', '1 3 5 6 +2v', { role: 'ask' }],
      ['lt-nbr', 'latin jazz', 'A', 'e e q e e q', '5 #4 5 6 5 3'],
      ['lt-13', 'latin jazz', 'D', 'q. e q q', '6 b6 5 3'],
      ['lt-montuno', 'latin', 'A', 'e e e e e e e e', '5 +1 3 +1 5 +1 3 5'],
      ['lt-bolero', 'latin pop', 'M', 't t t h q', '+3 +2 +1 7 5', { role: 'answer' }],
      ['fo-drone', 'folk', 'K', 'e e e e e e q', '1 3 1 4 1 5 1'],
      ['fo-walk', 'folk country', 'K', 'q q q q', '5 6 7 +1', { role: 'answer' }],
      ['cw-grun', 'country folk', 'K', 'e e e e e e e q', '2 b3 3~ 5 6 5 3 1', { role: 'answer' }],
      ['cw-roll', 'country folk', 'A', 's s s s s s s s q', '5 3 1 5 3 1 5 3 +1'],
      ['cw-snap', 'country', 'K', 'e s s e s s q', "5 5' 6 5 3' 2 1", { role: 'answer' }],
      ['cw-twang', 'country folk', 'K', 'e e e e e e q', '5 6~ 5 3 2~ 3 1'],
      ['pp-leap', 'pop soul', 'A', 'q e e h', '1 +1 7 5'],
      ['pp-stutter', 'pop', 'K', 'e e -e e e e q', '5 5 5 3 2 1', { role: 'answer' }],
      ['pp-sus', 'pop soul classical', 'A', 'e q. q h', '4 3 2 1', { role: 'answer' }],
      ['pp-yearn', 'pop', 'K', '-e e e e q h', '3 5 6 +1 +2v', { role: 'ask' }],
      ['cl-alberti', 'classical', 'A', 's s s s s s s s q', '1 5 3 5 1 5 3 5 1'],
      ['cl-trill', 'classical', 'VI', 's s s s s s s s q', '3 2 3 2 3 2 1 -7 1', { role: 'answer', c: 2 }],
      ['cl-tirata', 'classical metal', 'K', 's s s s s s s s q', '1 2 3 4 5 6 7 +1 +3'],
      ['am-lyd', 'ambient', 'M', 'h q h', '+2 #4 5v'],
      ['am-eleven', 'ambient', 'm', 'q. q. q h', '1 4 b7 +b3v'],
      ['am-tenth', 'ambient', 'A', 'q. q. q h', '1 +3 +2 5v'],
    ];
    const DEG_SEMI = { 1: 0, b2: 1, 2: 2, '#2': 3, b3: 3, 3: 4, 4: 5, '#4': 6, b5: 6, 5: 7, '#5': 8, b6: 8, 6: 9, b7: 10, 7: 11 };
    const DUR = { s: 0.25, e: 0.5, q: 1, h: 2, w: 4, t: 1 / 3, x: 1 / 6 };
    const SEMI_TOK = [['1'], ['b2'], ['2'], ['b3', '#2'], ['3'], ['4'], ['#4', 'b5'], ['5'], ['b6', '#5'], ['6'], ['b7'], ['7']];
    function parseLick([id, styles, ctx, rs, ds, ex = {}]) {
      const rt = rs.trim().split(/\s+/), dt = ds.trim().split(/\s+/);
      const notes = [];
      let b = 0, k = 0;
      for (const tok of rt) {
        const rest = tok[0] === '-', t = rest ? tok.slice(1) : tok, dot = t.endsWith('.'), base = dot ? t.slice(0, -1) : t;
        if (DUR[base] == null) throw new Error(`lick ${id}: rhythm "${tok}"`);
        const d = DUR[base] * (dot ? 1.5 : 1);
        if (!rest) {
          const m = /^([+-]*)([b#]?[1-7])(.*)$/.exec(dt[k++] || '');
          if (!m || DEG_SEMI[m[2]] == null) throw new Error(`lick ${id}: degree "${dt[k - 1]}"`);
          const oct = (m[1].match(/\+/g) || []).length - (m[1].match(/-/g) || []).length, f = m[3];
          const art = {};
          if (/\^r/.test(f)) { art.bend = 2; art.release = true; } else if (/\^1/.test(f)) art.bend = 1; else if (/\^/.test(f)) art.bend = 2;
          if (f.includes('~')) art.legato = true;
          if (f.includes('/')) art.slide = true;
          if (f.includes('v')) art.vib = true;
          if (f.includes("'")) art.ghost = true;
          if (f.includes('\\')) art.fall = true;
          notes.push({ b, d, trip: base === 't' || base === 'x', semi: DEG_SEMI[m[2]] + 12 * oct, nat: /^[1-7]$/.test(m[2]), tok: m[2], art });
        }
        b += d;
      }
      if (k !== dt.length) throw new Error(`lick ${id}: ${k} notes in the rhythm, ${dt.length} degrees`);
      // partner v3: a lick that names both the flat and the natural of a degree (♭3 and 3, ♭6 and 6) means both, so the
      // natural one is not refitted to the scale (in a minor key the blues curl would become one note played twice)
      for (const n of notes) if (n.nat && (ex.fixed || notes.some((o) => o.tok === 'b' + n.tok || o.tok === '#' + (+n.tok - 1)))) n.nat = false;
      return { id, styles: styles.split(' '), ctx, notes, len: b, role: ex.role || null, w: ex.w || 1, c: ex.c || 1, trial: !!ex.trial, alt: !!ex.alt, src: ex.src || null };
    }
    const LEX_ERRORS = [];
    const LEX = LEX_SRC.map((x) => { try { return parseLick(x); } catch (e) { LEX_ERRORS.push(e.message); return null; } }).filter(Boolean);
    if (LEX_ERRORS.length && root.console) console.warn('[partner] vocabulary entries skipped:', LEX_ERRORS);
    const KIND_OF = { D: ['dom', 'sus7', 'augdom'], m: ['min', 'mmaj'], M: ['maj'], A: null };
    // jazz data v1: the styles that have licks on trial (the lick book's “play the new ones more often” means something there only)
    const LEX_TRIAL = new Set(LEX.filter((L) => L.trial).flatMap((L) => L.styles));
    /** A natural degree (3, 6, 7…) is a shape in the scale, not a fixed interval: where the scale has no such note it
     *  becomes the scale's flat version (3 → ♭3 in minor) or, failing that, its sharp one (4 → ♯4 in Lydian); never a
     *  neighbouring degree (partner v3: the 4 of a Lydian key used to collapse onto its 3rd). */
    const NAT_SEMIS = [0, 2, 4, 5, 7, 9, 11];
    function fitDegree(n, scale) {
      if (!n.nat) return n.semi;
      const r = mod(n.semi, 12);
      if (scale.has(r)) return n.semi;
      if (scale.has(mod(r - 1, 12)) && !NAT_SEMIS.includes(mod(r - 1, 12))) return n.semi - 1;
      if (scale.has(mod(r + 1, 12)) && !NAT_SEMIS.includes(mod(r + 1, 12))) return n.semi + 1;
      return n.semi;
    }

    /**
     * Try to say this turn with vocabulary: a lick fitted to the harmony, then (sometimes) a generated continuation.
     * Returns notes like planTurn's, or null when nothing in the style's vocabulary fits here.
     */
    function lexPhrase(o) {
      const { chart, startBeat, beats, from, endAt, role, per, c, inst, center, poolAt, rng, memory } = o;
      const mine = LEX.filter((L) => L.styles.includes(per.id) && L.c <= c + 1);
      if (!mine.length) return null;
      const recent = memory.lexRecent || (memory.lexRecent = []);
      const cands = [];
      const first = Math.max(0, Math.ceil(from - 0.01)), firstVI = Math.max(0, Math.floor(from));
      for (const L of mine) {
        const starts = [];
        if (L.ctx === 'VI') {
          // the last note lands on a change a fourth up (or on the turn's end when the harmony arrives there)
          const last = L.notes[L.notes.length - 1];
          for (let t = 1; t <= beats + 0.01; t++) {
            const a = chart.at(startBeat + t - 0.5), b = chart.at(startBeat + t);
            if (a === b || mod(b.root - a.root, 12) !== 5) continue;
            // jazz data v1: an altered lick is written over a dominant chord, so it leaves from one (not from a ii going to its V)
            if (L.alt && !KIND_OF.D.includes(a.kind)) continue;
            const s = t - last.b;
            if (s >= firstVI - 0.01 && Math.abs(s * 2 - Math.round(s * 2)) < 1e-6 && s + last.b <= beats + 0.01) starts.push(s);
          }
        } else {
          for (let s = first; s + L.len <= endAt + 0.6; s++) starts.push(s);
        }
        for (const s of starts) {
          const ch0 = chart.at(startBeat + s + (L.ctx === 'VI' ? L.notes[L.notes.length - 1].b : L.notes[0].b));
          if (L.ctx !== 'K' && L.ctx !== 'VI' && KIND_OF[L.ctx] && !KIND_OF[L.ctx].includes(ch0.kind)) continue;
          const ref = L.ctx === 'K' ? 0 : ch0.root; // relative to the tonic
          const scale = L.ctx === 'K' ? chart.keySet : new Set([...ch0.scaleSet].map((pc) => mod(pc - ch0.root, 12)));
          const semis = L.notes.map((n) => fitDegree(n, scale));
          // the octave whose middle sits nearest the register asked for, inside the instrument
          const mean = semis.reduce((a, x) => a + x, 0) / semis.length;
          const lo = Math.min(...semis), hi = Math.max(...semis);
          let best = null;
          for (let k = 0; k <= 9; k++) { // partner v3: every octave the instrument has (k ≤ 4 left a low key's box out of reach)
            const base = chart.tonicPc + ref + 12 * k;
            if (base + lo < inst.lo || base + hi > inst.hi) continue;
            const d = Math.abs(base + mean - center);
            if (!best || d < best.d) best = { base, d };
          }
          if (!best || best.d > 9) continue;
          const fit = lexFit(L, s, best.base, semis, o);
          if (fit == null) continue;
          let score = fit + Math.log(L.w) - best.d / 6;
          if (L.role && L.role === role) score += 0.8;
          else if (L.role && role !== 'say' && L.role !== role) score -= 0.8;
          const lastPc = mod(best.base + semis[semis.length - 1] - chart.tonicPc, 12);
          if (role === 'answer' && lastPc === 0) score += 0.6;
          if (role === 'ask' && lastPc === 0) score -= 1.2;
          const used = recent.indexOf(L.id);
          if (used >= 0) score -= 2.2 - used * 0.35; // vocabulary, not a loop: last turns' licks wait their turn
          // jazz data v1: the lick book's “play the new ones more often”: a lick on trial is the first choice wherever it fits
          if (o.fresh && L.trial) score += 3;
          if (s > first + 2) score -= 0.25 * (s - first - 2);
          cands.push({ L, s, base: best.base, semis, score });
        }
      }
      if (!cands.length) return null;
      const pick = rng.soft(cands, (x) => x.score, 0.55);
      recent.unshift(pick.L.id); if (recent.length > 5) recent.length = 5;
      const { L, s, base, semis } = pick;
      const notes = L.notes.map((n, i) => ({ b: s + n.b, d: n.d, trip: n.trip, midi: base + semis[i], lex: L.id, lexOrn: n.art, target: true, strong: i === 0 || Number.isInteger(Math.round((s + n.b) * 1e6) / 1e6) || n.d >= 0.75 }));
      const last = notes[notes.length - 1];
      last.final = true;
      if (L.ctx !== 'VI') last.d = clamp(Math.max(last.d, Math.min(endAt, beats - 0.25) - last.b), last.d, 2.5);
      if (last.b >= beats - 0.01) last.elided = true;
      // partner v3: what the lick book needs to name the notes: the reference (key tonic or chord root, from the tonic),
      // where in the turn it sits, and each written degree as played (a natural degree may have been lowered to fit,
      // and a bend starts below its note)
      const ref = mod(base - chart.tonicPc, 12), spell = {};
      L.notes.forEach((n, i) => {
        spell[n.tok] = mod(semis[i], 12);
        if (n.art.bend) for (const t of SEMI_TOK[mod(semis[i] - n.art.bend, 12)]) if (spell[t] == null) spell[t] = mod(semis[i] - n.art.bend, 12);
      });
      const at = s + (L.ctx === 'VI' ? L.notes[L.notes.length - 1].b : L.notes[0].b);
      return { notes, id: L.id, type: L.ctx === 'VI' || L.notes.length >= 8 ? 'line' : 'lick', end: s + L.len, lex: { id: L.id, ctx: L.ctx, ref, spell, s, at, n: L.notes.length } };
    }
    /** How well a placed lick sits on the harmony (higher is better), or null if any note would clash. */
    function lexFit(L, s, base, semis, { chart, startBeat, poolAt, per }) {
      let score = 0;
      const bluesy = per.id === 'blues' || per.id === 'rock' || per.id === 'metal';
      for (let i = 0; i < L.notes.length; i++) {
        const n = L.notes[i], at = s + n.b, m = base + semis[i], pc = mod(m - chart.tonicPc, 12);
        const { ch, S, W, res } = poolAt(at);
        const next = i + 1 < semis.length ? base + semis[i + 1] : null;
        const resolves = next != null && Math.abs(next - m) === 1;
        const strong = Math.abs(at - Math.round(at)) < 1e-6 || n.d >= 0.75 || i === L.notes.length - 1;
        if (strong) {
          if (ch.toneSet.has(pc)) score += 1;
          else if (S[pc] > 0) score += 0.2 + 0.4 * S[pc];
          else if (resolves && n.d <= 0.5) score -= 0.4;
          // jazz data v1: an altered lick may put the dominant's ♭9, ♯9 or ♭13 on a beat, as the players it is counted from do
          else if (L.alt && n.d <= 0.5 && (ch.kind === 'dom' || ch.kind === 'augdom') && [1, 3, 8].includes(mod(pc - ch.root, 12))) score += 0.3;
          else return null;
          // a held avoid note clashes, except the bent fourth of the blues and rock (a tension the bend is there for)
          if (n.d >= 1 && ch.avoid.has(pc) && !ch.toneSet.has(pc) && !(bluesy && n.art.bend)) return null;
        } else {
          if (W[pc] > 0 || (res && res.has(pc))) score += 0.1;
          else if (resolves || n.art.ghost) score -= 0.3;
          else return null;
        }
      }
      return score / L.notes.length * 3;
    }

    // ---------------------------------------------------------------- rhythm cells (ticks of a beat; 12 per beat)
    // [onset, length]; a length past the beat ties into the next beat. n: onsets, span: beats the cell occupies.
    const CELLS = {
      q: [[0, 12]], h: [[0, 24]], w: [[0, 48]], dq: [[0, 18]], r: [], e2: [[0, 6], [6, 6]], er: [[0, 6]], re: [[6, 6]],
      s4: [[0, 3], [3, 3], [6, 3], [9, 3]], se: [[0, 3], [3, 3], [6, 6]], es: [[0, 6], [6, 3], [9, 3]], ds: [[0, 9], [9, 3]], sds: [[0, 3], [3, 9]],
      syn: [[0, 3], [3, 6], [9, 3]], rs3: [[3, 3], [6, 3], [9, 3]], t3: [[0, 4], [4, 4], [8, 4]], t21: [[0, 8], [8, 4]], t12r: [[8, 4]],
      t6: [[0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2]], push: [[6, 18]], pushs: [[9, 15]],
      // compound metre (a beat is a dotted quarter: three eighths of 4 ticks)
      cdq: [[0, 12]], cqe: [[0, 8], [8, 4]], ceq: [[0, 4], [4, 8]], c3: [[0, 4], [4, 4], [8, 4]], c3r: [[0, 4], [4, 4]], cr: [],
      cs6: [[0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2]], cw: [[0, 24]], cpush: [[8, 16]],
    };
    const TRIPLET = new Set(['t3', 't21', 't12r', 't6', 'c3', 'cqe', 'ceq', 'c3r', 'cs6', 'cpush']);
    const cellSpan = (id) => Math.max(1, Math.ceil(Math.max(12, ...CELLS[id].map(([a, l]) => a + l)) / TPB));
    const cellDens = (id) => CELLS[id].length / cellSpan(id);
    const COMPOUND_DEFAULT = { c3: 4, cqe: 3, ceq: 1.5, cdq: 2, c3r: 1.2, cr: 1, cs6: [4, 0.6], cpush: 0.8 };

    /** One beat-cell from a persona's vocabulary, near a target density. */
    function pickCell(per, { dens, c, compound, shuffle, rng, typeBias = null, room = 99 }) {
      const table = compound ? per.cellsC || COMPOUND_DEFAULT : per.cells;
      const list = [];
      for (const [id, spec] of Object.entries(table)) {
        if (!CELLS[id]) continue;
        let w = spec, minC = 1;
        if (Array.isArray(spec)) { minC = spec[0]; w = spec[1]; }
        if (c < minC) continue;
        if (cellSpan(id) > room) continue;
        const d = cellDens(id);
        w *= Math.exp(-((d - dens) ** 2) / (2 * 0.75 ** 2));
        if (!compound && shuffle && TRIPLET.has(id)) w *= 1.8;
        if (!compound && shuffle && (id === 's4' || id === 'syn' || id === 'se' || id === 'es')) w *= 0.35;
        if (typeBias) w *= typeBias(id) || 1;
        list.push([id, w]);
      }
      return rng.weighted(list) || (compound ? 'cdq' : 'q');
    }

    /** Breathe (partner v4): no unbroken run of notes longer than the style's playing idea (g.unitSec, about the 2–3 s a
     *  listener holds as "now"). The run ends on the last note that fits, which rings a little, and the line picks up
     *  again on its own grid after at least a breath. The landing note is never dropped. */
    function breathe(r, per, spb, unitScale = 1) {
      const g = per.g;
      if (!r || r.length < 4) return r;
      const maxB = (g.unitSec * unitScale) / spb, out = [];
      let runStart = r[0].b, skipUntil = -1;
      for (const n of r) {
        if (!n.final && n.b < skipUntil - 1e-6) continue;
        const prev = out[out.length - 1];
        if (prev && n.b - (prev.b + prev.d) >= g.breath - 1e-6) runStart = n.b;
        if (prev && !n.final && out.length >= 3 && n.b + n.d - runStart > maxB) {
          skipUntil = Math.ceil((n.b + g.breath) * 2 - 1e-6) / 2;
          prev.d = Math.max(prev.d, Math.min(0.75, skipUntil - prev.b - g.breath / 2));
          prev.strong = true; prev.sub = true;
          runStart = skipUntil;
          continue;
        }
        out.push(n);
      }
      for (let i = 0; i < out.length - 1; i++) out[i].d = Math.min(out[i].d, out[i + 1].b - out[i].b);
      return out.length ? out : r;
    }

    /** The rhythm of one phrase: onsets in beats from the phrase window start. */
    function makeRhythm({ per, type, from, to, dens, c, compound, shuffle, rng, role, land = true }) {
      const out = [];
      const bias = type === 'line' ? (id) => (['e2', 's4', 't3', 't6', 'c3', 'cs6'].includes(id) ? 3 : id === 'r' || id === 'h' || id === 'w' ? 0.2 : 1)
        : type === 'melody' ? (id) => (['q', 'h', 'dq', 'push', 'cdq', 'cqe'].includes(id) ? 2 : ['s4', 't6', 'cs6'].includes(id) ? 0.3 : 1)
        : type === 'riff' ? (id) => (['s4', 'syn', 'rs3', 'se', 'es', 'er', 'e2', 'c3'].includes(id) ? 1.8 : id === 'h' ? 0.2 : 1)
        : type === 'expressive' ? (id) => (['h', 'w', 'dq', 'push', 'cdq', 'cw', 'cpush'].includes(id) ? 3 : ['t12r', 're', 'q'].includes(id) ? 1.2 : 0.25)
        : null;
      const motifLen = rng.chance(0.55) ? 1 : 2;
      const motif = [];
      let b = Math.floor(from);
      const firstFrac = from - b;
      const rep = clamp(per.rhyRep + (type === 'riff' ? 0.2 : type === 'line' ? 0.25 : 0), 0, 0.92);
      while (b < to) {
        const idx = motif.length;
        let id;
        if (idx >= motifLen && rng.chance(rep)) id = motif[(idx - motifLen) % motifLen];
        else id = pickCell(per, { dens, c, compound, shuffle, rng, typeBias: bias, room: Math.ceil(to - b) });
        // partner v2: a one-note cell three times running is a metronome, not a rhythm (1.5, 2.5, 3.5, 4.5…)
        if (CELLS[id].length <= 1 && idx >= 2 && motif[idx - 1] === id && motif[idx - 2] === id) {
          for (let k = 0; k < 4 && id === motif[idx - 1]; k++) id = pickCell(per, { dens, c, compound, shuffle, rng, typeBias: (x) => (x === id ? 0.01 : bias ? bias(x) : 1), room: Math.ceil(to - b) });
        }
        if (idx < motifLen) motif.push(id); else motif.push(id);
        const trip = TRIPLET.has(id);
        for (const [a, l] of CELLS[id]) {
          const on = b + a / TPB;
          if (on < from - 1e-6 || on >= to - 0.24) continue;
          out.push({ b: on, d: l / TPB, trip, cell: id });
        }
        b += cellSpan(id);
      }
      if (firstFrac > 0 && out.length && out[0].b < from) out.shift();
      // durations never overlap the next onset
      out.sort((x, y) => x.b - y.b);
      for (let i = 0; i < out.length - 1; i++) out[i].d = Math.min(out[i].d, out[i + 1].b - out[i].b);
      // the landing: the last note settles and lasts
      if (out.length && land) {
        // partner v4: in bebop (and funk, and some Latin lines) a phrase often stops on a short offbeat note
        const endOff = !compound && type !== 'expressive' && per.g && per.g.endOff && rng.chance(per.g.endOff);
        const preferOff = endOff || (role === 'ask' && rng.chance(0.3));
        let li = out.length - 1;
        const tooLate = (x) => to - x.b < 0.5;
        while (li > 0 && tooLate(out[li])) li--;
        if (endOff) { const off = (x) => Math.abs(x.b - Math.floor(x.b) - 0.5) < 1e-6; let j = li; while (j > 0 && !off(out[j]) && li - j < 3) j--; if (off(out[j]) && j >= 2) li = j; }
        if (!preferOff) { const on = (x) => Math.abs(x.b - Math.round(x.b)) < 1e-6 || Math.abs(x.b * 2 - Math.round(x.b * 2)) < 1e-6; let j = li; while (j > 0 && !on(out[j]) && li - j < 2) j--; if (on(out[j])) li = j; }
        out.length = li + 1;
        const last = out[li];
        last.d = clamp(to - last.b, 0.5, type === 'expressive' || type === 'melody' ? 4 : 2.5);
        if (endOff && Math.abs(last.b - Math.floor(last.b) - 0.5) < 1e-6) { last.d = 0.5; last.short = true; }
        last.final = true;
      }
      return out.filter((x) => x.d > 0.05);
    }

    // ---------------------------------------------------------------- note pools
    const FLAGS = ['chord', 'color', 'cs', 'key', 'pentKey', 'minPent', 'pentChord', 'blue', 'blue5'];
    /** For one chord: how welcome each pitch class is on a strong beat (a target) and on a weak one (a fill). */
    function poolFor(chart, ch, per, c) {
      const spec = per.pool(c);
      const fl = (pc) => {
        const f = {};
        f.chord = ch.toneSet.has(pc);
        f.color = ch.colors.has(pc);
        f.cs = ch.scaleSet.has(pc);
        f.key = chart.keySet.has(pc);
        f.pentKey = chart.pentKey.includes(pc);
        f.minPent = chart.minPent.includes(pc);
        const pc0 = ch.minor || ch.kind === 'hdim' || ch.kind === 'dim' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
        f.pentChord = pc0.map((i) => mod(ch.root + i, 12)).includes(pc);
        f.blue = !chart.minorKey ? [3, 10].includes(pc) : false;
        f.blue5 = pc === 6;
        return f;
      };
      const S = new Array(12).fill(0), Wk = new Array(12).fill(0), res = new Set();
      for (let pc = 0; pc < 12; pc++) {
        const f = fl(pc);
        // the flat five is a passing colour: never a target, and it moves on by a half step
        if (f.blue5 && !f.chord && !f.cs && !f.key && (spec.w.blue5 || 0) > 0) { Wk[pc] = spec.w.blue5; res.add(pc); continue; }
        let s = 0, w = 0;
        for (const k of FLAGS) if (f[k]) { s = Math.max(s, spec.s[k] || 0); w = Math.max(w, spec.w[k] || 0); }
        if (ch.avoid.has(pc) && !f.chord) s *= 0.08;
        // a blue note that is not in the chord is a strong-beat note only for the blues family, and then mostly bent
        if (f.blue && !f.chord && !f.cs && !(per.id === 'blues' || per.id === 'rock' || per.id === 'funk')) s *= 0.3;
        S[pc] = s; Wk[pc] = w;
      }
      // never an empty palette
      if (!S.some((x) => x > 0)) for (const t of ch.tones) S[t] = 1;
      if (!Wk.some((x) => x > 0)) for (const t of ch.scale) Wk[t] = 1;
      return { S, W: Wk, res };
    }

    // degree names relative to the key, for endings ("5" = the key's fifth)
    const DEG_PC = { 1: 0, b2: 1, 2: 2, 9: 2, b3: 3, 3: 4, 4: 5, '#4': 6, b5: 6, 5: 7, b6: 8, 6: 9, b7: 10, 7: 11 };
    const degPc = (d, chart) => {
      if (d === '3') return chart.minorKey ? 3 : 4;
      if (d === '7') return chart.keySet.has(11) ? 11 : 10;
      if (d === '6') return chart.keySet.has(9) ? 9 : 8;
      if (d === '2' || d === '9') return chart.keySet.has(2) ? 2 : 1;
      return DEG_PC[d];
    };

    const CONTOURS = {
      arch: (x) => Math.sin(Math.PI * x), desc: (x) => 0.85 - 0.75 * x, asc: (x) => 0.15 + 0.75 * x,
      inv: (x) => 1 - Math.sin(Math.PI * x) * 0.85, wave: (x) => 0.5 + 0.46 * Math.sin(2 * Math.PI * x + 0.4),
    };

    // ---------------------------------------------------------------- the phrase planner
    /**
     * Plan one turn.
     *  spec: { chart, startBeat (absolute), beats, role: 'ask'|'answer'|'say', per, set: { complexity, busy, register },
     *          inst: { lo, hi, center }, memory, user (the phrase you just played, or null), intensity, rng, tempo, shuffle }
     * Returns { notes: [{ b (beats from turn start), d, midi, cat, strong, final, … }], meta }.
     */
    function planTurn(spec) {
      const { chart, startBeat, beats, role, per, set, inst, memory, user, rng } = spec;
      const c = clamp(Math.round(set.complexity + (spec.intensity > 0.8 ? 1 : 0) * (set.complexity < 5 ? 1 : 0)), 1, 5);
      const ci = c - 1;
      const busy = clamp(set.busy, 1, 5);
      const intensity = spec.intensity ?? 0.5;
      const tempo = spec.tempo || 100;
      const tf = clamp(Math.pow(100 / tempo, 0.55), 0.55, 1.45);
      let dens = lerp(per.dens[0], per.dens[1], (busy - 1) / 4) * tf * lerp(0.85, 1.2, intensity);

      // ---- what kind of reply this is
      const rel = chooseRelation(spec, c);
      let type = rel.type || rng.weighted(Object.entries(per.types).map(([k, w]) => [k, w * (k === 'line' || k === 'riff' ? lerp(0.5, 1.6, (busy - 1) / 4) : k === 'melody' || k === 'expressive' ? lerp(1.6, 0.6, (busy - 1) / 4) : 1)]));
      if (type === 'line') dens *= 1.35;
      if (type === 'melody') dens *= 0.7;
      if (type === 'expressive') dens *= 0.4;
      if (rel.contrast === 'sparse') { type = rng.chance(0.5) ? 'expressive' : 'melody'; dens = Math.min(dens, 0.6); }
      if (rel.contrast === 'busy') { type = per.types.line > 1 ? 'line' : 'lick'; dens = Math.max(dens * 1.3, 1.5); }
      if (beats <= 4) dens = Math.max(dens * 1.4, 1.4); // short exchanges are punchy
      // band director v1: a break is a showcase (the band stops; the soloist fills it), stop-time asks the soloist to
      // fill the gaps, a breakdown asks for space
      const band = spec.band || null;
      if (band) {
        if (band.tacet.length) { dens *= 1.3; if (!rel.type && !rel.contrast && per.types.line && rng.chance(0.55)) type = 'line'; }
        if (band.stops.length) dens *= 1.15;
        if (band.thin > 0.5) dens *= 0.8;
        // band moments v1: play to what the band is doing. Over a breakdown or half-time a soloist plays half as
        // much and means it (long notes, bends, a rhythmic figure with the kick); over a blast, a gallop or
        // double time the line runs; when one guitar is alone the soloist leaves it room; a riser is climbed.
        const mo = band.moment;
        if (mo === 'mosh' || mo === 'halftime') { dens *= mo === 'mosh' ? 0.55 : 0.7; if (!rel.type && !rel.contrast) type = per.types.expressive && rng.chance(0.45) ? 'expressive' : per.types.melody && rng.chance(0.4) ? 'melody' : type === 'line' ? 'lick' : type; }
        else if (mo === 'blast' || mo === 'gallop' || mo === 'double') { dens = Math.max(dens * 1.35, 1.8); if (!rel.type && !rel.contrast && per.types.line) type = 'line'; }
        else if (mo === 'alone') dens *= 0.6;
        else if (mo === 'riser') dens = Math.max(dens * 1.2, 1.4);
      }
      // Music Brain v2: harmonic tension & cadence cue (guarded, deterministic)
      const _bCue = (typeof window !== 'undefined' && window.IntervalBrain && typeof window.IntervalBrain.partnerHarmonicCue === 'function')
        ? window.IntervalBrain.partnerHarmonicCue(chart, startBeat, beats) : null;
      if (_bCue) dens *= _bCue.densMul;
      dens = clamp(dens, 0.2, 4.2);

      // ---- where in the turn: start late or on the one, leave a breath at the end
      const span = clamp(per.space + 0.07 * (busy - 3) + 0.1 * (intensity - 0.5), 0.35, 0.95);
      const breath = role === 'ask' ? rng.range(0.5, 1.25) : rng.range(0.5, 1);
      let to = Math.max(1, beats - breath);
      // band director v1: the drummer fills the end of this turn, so the phrase is over before the fill starts (the
      // band gets its space; an answer may still land on the downbeat the fill leads to)
      if (band && band.fillEnd && !band.tacet.length) to = Math.max(Math.min(1, beats - 0.5), Math.min(to, band.fillEnd.start - 0.25));
      let from = 0;
      if (rng.chance(per.startLate)) from = rng.weighted(chart.compound ? [[1 / 3, 1], [2 / 3, 0.6], [1, 1]] : [[0.5, 3], [1, 2], [1.5, 1], [2, 0.6]]);
      // partner v4: bebop lines (and funk and Latin figures) often start on an "and"
      if (!chart.compound && per.g.offStart && Math.abs(from - Math.round(from)) < 1e-6 && rng.chance(per.g.offStart)) from += 0.5;
      if (beats <= 4) from = Math.min(from, 0.5);
      if (band) {
        // after a fill the band lands on the one with a crash, and so does the soloist more often than not
        if ((band.fillBefore || band.crashAtStart) && rng.chance(0.7)) { from = 0; spec.enterOnOne = true; }
        // stop-time: the band owns the hit on the one; the phrase starts just after it
        if (band.stops.some((h) => Math.abs(h) < 0.05) && from < 0.25) from = chart.compound ? 1 / 3 : 0.5;
      }
      const want = Math.max(1.5, beats * span);
      const endAt = clamp(from + want, Math.min(to, from + 1.5), to);

      // ---- window and register
      const rangeW = lerp(per.range[0], per.range[1], ci / 4) * (type === 'line' ? 1.1 : type === 'riff' ? 0.75 : 1);
      const regShift = set.register === 'low' ? -5 : set.register === 'high' ? 6 : 0;
      let center = inst.center + regShift + (intensity - 0.5) * 4;
      if (band && (band.moment === 'mosh' || band.moment === 'halftime')) center -= 4; // band moments v1: down where the weight is
      if (band && (band.moment === 'blast' || band.moment === 'riser')) center += 3;
      if (_bCue && _bCue.centerLift) center += _bCue.centerLift;
      if (memory.lastEnd && rng.chance(0.7)) center = lerp(center, memory.lastEnd, 0.35);
      if (rel.startPitch) center = lerp(center, rel.startPitch, 0.5);
      let lo = Math.round(center - rangeW / 2), hi = Math.round(center + rangeW / 2);
      if (lo < inst.lo) { hi += inst.lo - lo; lo = inst.lo; }
      if (hi > inst.hi) { lo -= hi - inst.hi; hi = inst.hi; }

      // ---- the harmony under the turn
      const pools = new Map();
      const poolAt = (b) => { const ch = chart.at(startBeat + b); if (!pools.has(ch)) pools.set(ch, poolFor(chart, ch, per, c)); return { ch, ...pools.get(ch) }; };
      // ---- partner v2: say a new idea with vocabulary (a lick fitted here), sometimes carried on by a generated line
      let lexed = null;
      // (band moments v1: over a blast or a gallop a written lick is rarer; the line is made for the moment)
      const fastFig = !!band && (band.moment === 'blast' || band.moment === 'gallop' || band.moment === 'double');
      if (!rel.rhythm && !rel.fragment && !rel.pitches && !rel.contrast && rng.chance((set.fresh && LEX_TRIAL.has(per.id) ? 0.9 : (LEX_P[per.id] || [0.3])[ci] * (beats <= 4 ? 0.8 : 1)) * (fastFig ? 0.4 : 1))) {
        lexed = lexPhrase({ chart, startBeat, beats, from, endAt, role, per, c, inst, center: lerp((lo + hi) / 2, inst.center + regShift + (intensity - 0.5) * 4, 0.45), poolAt, rng, memory, fresh: set.fresh });
      }
      let notes, contourName = 'lick';
      if (lexed) {
        notes = lexed.notes;
        type = lexed.type;
        const room = endAt - lexed.end;
        // a long turn keeps talking: a breath, then a line that picks up from the lick's last note
        if (room >= 2.5 && rng.chance(0.6) && !notes[notes.length - 1].elided) {
          const L = notes[notes.length - 1];
          const tail = breathe(makeRhythm({ per, type: rng.pick(['lick', 'melody', type]), from: lexed.end + rng.pick([0.5, 1]), to: endAt, dens, c, compound: chart.compound, shuffle: spec.shuffle, rng, role }), per, 60 / tempo);
          if (tail.length >= 2) {
            L.final = false; L.d = Math.min(L.d, Math.max(0.5, tail[0].b - L.b - 0.25));
            for (const n of tail) n.strong = Math.abs(n.b - Math.round(n.b)) < 1e-6 || n.final || n.d >= 0.74;
            tail[0].strong = true;
            const env0 = CONTOURS[role === 'answer' ? 'desc' : 'arch'];
            lineOver(tail, { chart, startBeat, per, c, ci, lo, hi, poolAt, rng, type: 'lick', role, rel, env: env0, T: 0.35 + 0.09 * c, prevT: L.midi, final: true, t0: tail[0].b, t1: tail[tail.length - 1].b || 1 });
            notes = [...notes, ...tail];
          }
        }
      }
      // ---- rhythm
      let rhythm;
      if (!lexed) {
      if (rel.rhythm) {
        rhythm = rel.rhythm.filter((x) => x.b < to - 0.2).map((x) => ({ ...x }));
        if (rhythm.length) { const L = rhythm[rhythm.length - 1]; L.final = true; L.d = clamp(Math.min(L.d, to - L.b), 0.25, 3); }
      }
      if (rel.fragment && rel.fragment.rhythm.length) {
        const fr = rel.fragment.rhythm.filter((x) => x.b < endAt - 1).map((x, i) => ({ ...x, fixed: rel.fragment.pitches[i] }));
        const fEnd = fr.length ? fr[fr.length - 1].b + Math.max(0.25, fr[fr.length - 1].d) : from;
        const rest = makeRhythm({ per, type, from: Math.max(fEnd, from + 0.5), to: endAt, dens, c, compound: chart.compound, shuffle: spec.shuffle, rng, role });
        rhythm = fr.length && rest.length ? [...fr, ...rest] : null;
        if (rhythm) for (let i = 0; i < rhythm.length - 1; i++) rhythm[i].d = Math.min(rhythm[i].d, rhythm[i + 1].b - rhythm[i].b);
      }
      if (!rhythm || rhythm.length < 1) rhythm = makeRhythm({ per, type, from, to: endAt, dens, c, compound: chart.compound, shuffle: spec.shuffle, rng, role });
      // long turns can hold two ideas: an idea and its development, with a breath between (statement–restatement)
      if (!rel.rhythm && !rel.fragment && beats >= 8 && rhythm.length >= 4 && (type === 'lick' || type === 'riff' || (type === 'melody' && rng.chance(0.5))) && rng.chance(0.6)) {
        rhythm = twoIdeas(rhythm, { from, to: endAt, rng });
      }
      // partner v4: an idea lasts as long as a breath allows, then the line breathes
      if (!rel.rhythm) rhythm = breathe(rhythm, per, 60 / tempo);
      // anticipations: in pushing styles, a target just before a change arrives early and ties over
      if (['jazz', 'latin', 'pop', 'soul', 'funk'].includes(per.id)) {
        for (const n of rhythm) {
          const abs = startBeat + n.b, ch = chart.nextChange(abs);
          if (ch - abs > 0.4 && ch - abs <= 0.55 && abs + n.d > ch + 0.2 && rng.chance(0.6)) n.ant = Math.round(ch * 2) / 2 - startBeat;
        }
      }
      if (!rhythm.length) rhythm = [{ b: Math.min(from, to - 1), d: Math.max(1, Math.min(2, to - from)), final: true, strong: true }];

      // an answer whose turn ends just before the harmony comes home lands on that downbeat (an elided cadence; the
      // overlap of call-and-response traditions), instead of stopping on an unresolved chord
      const endCh = chart.at(startBeat + beats - 0.25), nextCh = chart.at(startBeat + beats);
      // band director v1: when a break ends with the turn, the line lands on the one where the band comes back in
      const breakLand = !!(band && band.breakEnds) && rhythm.length >= 2;
      if (breakLand || ((role === 'answer' || (role === 'say' && rng.chance(0.5))) && !endCh.toneSet.has(0) && nextCh.toneSet.has(0) && rhythm.length >= 2 && !spec.noElide)) {
        const keep = rhythm.filter((x) => x.b < beats - 0.75);
        if (keep.length) {
          for (const x of keep) x.final = false;
          const lastKeep = keep[keep.length - 1];
          lastKeep.d = Math.min(lastKeep.d, beats - lastKeep.b - 0.25);
          const land = !breakLand && ['jazz', 'latin', 'soul', 'pop', 'funk'].includes(per.id) && rng.chance(0.4) ? beats - 0.5 : beats;
          if (land - lastKeep.b < 0.5) lastKeep.d = Math.max(0.25, land - lastKeep.b);
          keep.push({ b: land, d: land < beats ? 1.5 : 1, final: true, strong: true, ant: land < beats ? beats : undefined, elided: true });
          rhythm = keep;
        }
      }
      // ---- strong positions
      const isStrong = (n) => {
        const onBeat = Math.abs(n.b - Math.round(n.b)) < 1e-6;
        const bi = mod(Math.round(startBeat + n.b), chart.bpb);
        const heavy = chart.compound ? bi === 0 : bi === 0 || (chart.bpb === 4 && bi === 2);
        // partner v4: singing styles build on a sparser skeleton (the heavy beats and held notes) and reach it by step;
        // in a bebop line every downbeat eighth is a chord tone
        const g = per.g;
        if (g.skeleton === 'heavy' && type !== 'line') return n.final || n.ant != null || n.d >= 1.4 || (onBeat && heavy && n.d >= 0.49);
        return n.final || n.ant != null || n.d >= 0.74 || (onBeat && (heavy || n.d >= 0.49)) || (onBeat && type === 'melody');
      };
      for (const n of rhythm) n.strong = isStrong(n);
      rhythm[0].strong = true;

      // ---- skeleton then diminution
      contourName = rel.contour || rng.weighted(Object.entries(per.contour).map(([k, w]) => [k, w * (role === 'ask' && (k === 'asc' || k === 'inv') ? 1.6 : role === 'answer' && (k === 'desc' || k === 'arch') ? 1.4 : 1)]));
      const env = CONTOURS[contourName] || CONTOURS.arch;
      notes = rhythm.map((n) => ({ ...n }));
      const T = 0.35 + 0.09 * c;
      let prevT = rel.startPitch || memory.lastEnd || Math.round(lerp(lo, hi, env(0)));
      const ctx = { chart, startBeat, per, c, ci, lo, hi, poolAt, rng, type, role, rel, env, T };

      /** Ending rule on an already-pitched phrase: home for an answer, away for a question (searched near the note). */
      const settleEnding = () => {
        const L = notes[notes.length - 1];
        L.final = true;
        const { ch, S } = poolAt(L.ant != null ? L.ant : L.b);
        let cands = [];
        for (let m = L.midi - 5; m <= L.midi + 5; m++) if (S[mod(m - chart.tonicPc, 12)] > 0) cands.push(m);
        const prevM = notes.length > 1 ? notes[notes.length - 2].midi : L.midi;
        cands = finalCands(cands, { role, chart, ch, per, prevT: prevM, lo, hi, rng });
        if (cands.length) L.midi = rng.soft(cands, (m) => finalBonus(m, { role, chart, ch, per, prevT: prevM }) - Math.abs(m - L.midi) / 2.5 - (m === prevM && type !== 'riff' ? 0.8 : 0), 0.35);
      };

      // riffs (and some licks and tunes) are built from a short motif that repeats with a difference
      const motifP = !rel.pitches && !rel.rhythm && !rel.fragment ? (type === 'riff' ? 0.85 : type === 'lick' ? 0.4 : type === 'melody' ? 0.3 : 0) : 0;
      if (motifP && rng.chance(motifP) && endAt - from >= 3) {
        const m = chart.compound ? rng.pick([1, 2]) : type === 'riff' ? rng.pick([1, 2, 2]) : 2;
        const mot = makeRhythm({ per, type, from, to: from + m + 0.25, dens, c, compound: chart.compound, shuffle: spec.shuffle, rng, role, land: false }).filter((x) => x.b < from + m);
        if (mot.length >= 2) {
          const copies = [];
          for (let r = 0; from + r * m < endAt - 0.4; r++) for (const x of mot) { const b = x.b + r * m; if (b < endAt - 0.25) copies.push({ ...x, b, rep: r, strong: false, final: false }); }
          // breathe before the last statement now and then (statement, statement, answer)
          for (let i = 0; i < copies.length - 1; i++) copies[i].d = Math.min(copies[i].d, copies[i + 1].b - copies[i].b);
          const L = copies[copies.length - 1];
          L.d = clamp(endAt - L.b, 0.5, 2); L.final = true;
          copies.forEach((n) => { n.strong = isStrong(n); });
          copies[0].strong = true;
          notes = breathe(copies, per, 60 / tempo, type === 'riff' ? 1.3 : 1);
          const first = notes.filter((n) => n.rep === 0);
          // a motif lives in a small part of the range: its copies (and their sequences) take the rest
          const mc = clamp(prevT, lo + 3, hi - 3), mw = Math.max(4, (hi - lo) / 3);
          prevT = lineOver(first, { ...ctx, lo: Math.round(mc - mw), hi: Math.round(mc + mw), prevT, final: false, t0: first[0].b, t1: first[first.length - 1].b + 0.01 });
          const motifPitches = first.map((n) => n.midi);
          const reps = Math.max(...notes.map((n) => n.rep));
          const ops = [];
          // riff players repeat; composers and singers sequence (the motif again, a step lower or higher)
          const seqW = { classical: 3, folk: 2, jazz: 2, latin: 1.6, ambient: 1.4, soul: 1, pop: 0.8 }[per.id] || 0.6;
          for (let r = 1; r <= reps; r++) ops.push(r === reps ? rng.weighted([['same', 1.5], ['seq', seqW], ['turn', 1.8]]) : rng.weighted([['same', type === 'riff' ? 3 : 1.5], ['seq', seqW]]));
          const step = per.id === 'classical' ? rng.pick([-1, -1, 1, -2]) : rng.pick([1, -1, 2, -2]);
          const pitches = notes.map((n) => {
            const j = mot.findIndex((x) => Math.abs(x.b + n.rep * m - n.b) < 1e-6);
            const src = motifPitches[Math.max(0, j)];
            const op = n.rep ? ops[n.rep - 1] : 'same';
            return op === 'seq' ? dshift(src, step * n.rep, chart) : src;
          });
          refit(notes, pitches, { chart, startBeat, poolAt, lo, hi });
          // the last statement turns: its tail is re-planned toward the ending
          if (ops[reps - 1] === 'turn') {
            const tail = notes.filter((n) => n.rep === reps);
            if (tail.length >= 2) lineOver(tail.slice(1), { ...ctx, prevT: tail[0].midi, final: true, t0: tail[1].b, t1: tail[tail.length - 1].b + 0.01 });
          }
          settleEnding();
          notes.motif = { len: m, reps, ops };
        }
      }

      if (notes.motif) {
        // built above
      } else if (rel.pitches) {
        // a development of earlier material: keep its shape, refit it to the harmony underneath
        refit(notes, rel.pitches, { chart, startBeat, poolAt, lo, hi });
        if (rel.slip) { const h = Math.floor(notes.length / 2); for (let i = 0; i < h; i++) { notes[i].midi += 1; notes[i].outside = true; } }
        settleEnding();
      } else {
        lineOver(notes, { ...ctx, prevT, final: true, t0: notes[0].b, t1: notes[notes.length - 1].b || 1 });
        // metal: pedal-point figures (alternate a held pitch with a moving line)
        if (per.pedal && rng.chance(per.pedal[ci]) && notes.length >= 6) pedalize(notes, { chart, startBeat, poolAt, rng });
      }
      // ---- idioms that need the whole phrase
      if (per.id === 'classical' && per.appog && rng.chance(per.appog[ci])) appoggiatura(notes, { chart, startBeat, poolAt });
      if (per.runs && rng.chance(per.runs[ci])) gospelRun(notes, { chart, startBeat, poolAt, lo, hi });
      } // !lexed
      for (const n of notes) {
        const { ch } = poolAt(n.b);
        const pc = mod(n.midi - chart.tonicPc, 12);
        n.cat = n.outside ? 'O' : ch.toneSet.has(pc) ? 'C' : ch.colors.has(pc) ? 'L' : ch.scaleSet.has(pc) || chart.keySet.has(pc) ? 'S' : 'A';
        n.role = ch.role[pc] || null;
        n.pc = pc;
      }
      notes.sort((a, b) => a.b - b.b);
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        if (!Number.isFinite(n.midi)) n.midi = i ? notes[i - 1].midi : Math.round((lo + hi) / 2);
        while (n.midi < inst.lo) n.midi += 12;
        while (n.midi > inst.hi) n.midi -= 12;
        if (notes[i + 1]) n.d = Math.min(n.d, notes[i + 1].b - n.b);
        n.d = Math.min(n.d, (n.elided ? beats + 1.5 : beats) - n.b);
      }
      const last = notes[notes.length - 1];
      memory.lastEnd = last.midi;
      const meta = { type, rel: rel.kind, role, contour: contourName, relText: rel.text || null, endPc: last.pc, endChord: poolAt(last.b).ch, c, dens, lo, hi };
      if (lexed) meta.lex = { ...lexed.lex, tail: notes.length > lexed.notes.length };
      const _B2 = typeof window !== 'undefined' && window.IntervalBrain;
      if (_B2 && _B2.applyInstrumentErgonomics) _B2.applyInstrumentErgonomics(notes, inst);
      if (_B2 && _B2.coachFeedback) meta.coach = _B2.coachFeedback(user, { notes, meta }, chart, role);
      if (_B2 && _B2.HabitTracker && user && Array.isArray(user.notes) && user.notes.length) {
        if (!memory.habits) {
          memory.habits = new _B2.HabitTracker({ storageKey: 'iv.habits.v1' });
          try {
            const srs = typeof window !== 'undefined' && window.IntervalStore && window.IntervalStore.getJSON ? window.IntervalStore.getJSON('interval.srs.v1', null) : null;
            if (srs && srs.habits && Array.isArray(srs.habits.turns) && srs.habits.turns.length > memory.habits.turns.length) {
              memory.habits.load(srs.habits);
            }
          } catch (_) {}
        }
        const _curCh = chart && chart.at ? chart.at(startBeat) : null;
        const _gtPcs = _curCh && Array.isArray(_curCh.pcs) && _curCh.pcs.length >= 2 ? [_curCh.pcs[1], _curCh.pcs[_curCh.pcs.length - 1]] : [];
        memory.habits.recordTurn({
          notes: user.notes,
          phraseBeats: beats || 4,
          tempo: (chart && chart.tempo) || 110,
          barIdx: Math.floor((startBeat || 0) / (per || 4)),
          totalBars: chart && chart.bars ? chart.bars.length : 4,
          targetGuidePcs: _gtPcs,
        });
        try {
          const st = typeof window !== 'undefined' && window.IntervalStore;
          if (st && st.getJSON && st.setJSON) {
            const srs = st.getJSON('interval.srs.v1', null) || { v: 1, items: {} };
            srs.habits = memory.habits.toJSON();
            st.setJSON('interval.srs.v1', srs);
          }
        } catch (_) {}
        meta.habitReport = memory.habits.diagnose();
        if (meta.habitReport.primaryHabit && _B2.generateRemediationDrill) {
          meta.remediationDrill = _B2.generateRemediationDrill(meta.habitReport, { tempo: (chart && chart.tempo) || 110 });
        }
        if (typeof window !== 'undefined') {
          window.__ivLastHabits = memory.habits;
          if (window.IntervalBand && typeof window.IntervalBand.pushIntensity === 'function') {
            const _mids = user.notes.map((n) => n.midi).filter(Number.isFinite);
            const _avgMidi = _mids.length ? _mids.reduce((a, b) => a + b, 0) / _mids.length : 64;
            window.IntervalBand.pushIntensity({
              notesPerBeat: user.notes.length / Math.max(1, beats || 4),
              registerNorm: Math.max(0, Math.min(1, (_avgMidi - 48) / 30)),
            });
          }
        }
      }
      return { notes, meta };
    }

    /** Pitch a line: targets on the strong notes (contour, voice-leading, guide tones), then figuration between them. Returns the last target. */
    function lineOver(notes, o) {
      const { chart, startBeat, per, c, ci, lo, hi, poolAt, rng, type, role, rel, env, T, final } = o;
      let prevT = o.prevT;
      const t0 = o.t0, t1 = o.t1;
      const xOf = (b) => (t1 > t0 ? clamp((b - t0) / (t1 - t0), 0, 1) : 0);
      const tIdx = [];
      notes.forEach((n, i) => { if (i === 0 || n.strong || (final && n.final) || (tIdx.length && i - tIdx[tIdx.length - 1] > 5) || i === notes.length - 1) tIdx.push(i); });
      notes.forEach((n, i) => { if (n.fixed != null && !tIdx.includes(i)) tIdx.push(i); });
      tIdx.sort((a, b) => a - b);
      tIdx.forEach((i, k) => {
        const n = notes[i];
        const at = n.ant != null ? n.ant : n.b;
        if (n.fixed != null) { refit([n], [n.fixed], { chart, startBeat, poolAt, lo, hi }); n.target = true; prevT = n.midi; return; }
        const { ch, S } = poolAt(at);
        const prevCh = k > 0 ? chart.at(startBeat + notes[tIdx[k - 1]].b) : null;
        const isChange = prevCh && prevCh !== ch;
        const e = lo + (hi - lo) * env(xOf(n.b));
        const isEnd = final && n.final;
        let cands = [];
        for (let m = lo - 1; m <= hi + 1; m++) if (S[mod(m - chart.tonicPc, 12)] > 0) cands.push(m);
        if (isEnd) cands = finalCands(cands, { role, chart, ch, per, prevT, lo, hi, rng });
        if (i === 0 && k === 0 && rel && rel.startPitch) { const near = cands.filter((m) => Math.abs(m - rel.startPitch) <= 4); cands = near.length ? near : [rel.startPitch]; }
        const pick = rng.soft(cands.length ? cands : [prevT], (m) => {
          const pc = mod(m - chart.tonicPc, 12);
          const g = per.g, dist = Math.abs(m - prevT) === 3 && g.pentStep ? 2 : Math.abs(m - prevT);
          let s = Math.log(S[pc] + 1e-3) * 1.1 - Math.abs(m - e) / g.contour - dist / ((type === 'line' ? 6.5 : type === 'melody' || type === 'expressive' ? 3.8 : 5) * g.near / 4.5);
          // partner v4: chord tones on the downbeats; colour (9ths, 13ths) on held notes where the style wants it
          if (Math.abs(n.b - Math.round(n.b)) < 1e-6 && ch.toneSet.has(pc)) s += g.ctBeat;
          if (g.tension && n.d >= 1 && ch.colors.has(pc) && !isEnd) s += g.tension;
          if (isChange && (pc === ch.third || pc === ch.seventh)) s += per.guide || 0.35;
          if (m === prevT && k > 0 && type !== 'riff') s -= type === 'expressive' ? 1.6 : type === 'melody' ? 1.3 : 0.9;
          if (k > 0 && Math.abs(m - prevT) > (per.leapy ? 10 : 9)) s -= 1.2;
          if (k > 0 && per.leapy && [5, 7].includes(Math.abs(m - prevT))) s += 0.5;
          if (isEnd) s += finalBonus(m, { role, chart, ch, per, prevT });
          if (!ch.toneSet.has(pc)) s -= n.d >= 1 ? 0.6 : 0.2;
          return s;
        }, T);
        n.midi = pick; n.target = true;
        prevT = pick;
      });
      for (let k = 0; k < tIdx.length - 1; k++) fillBetween(notes, tIdx[k], tIdx[k + 1], o);
      return prevT;
    }
    /** Move a pitch by `k` steps of the key's scale (a diatonic sequence). */
    function dshift(m, k, chart) {
      const sc = chart.keyScale;
      const rel = m - chart.tonicPc, oct = Math.floor(rel / 12), pc = mod(rel, 12);
      let i = sc.indexOf(pc);
      if (i < 0) { i = sc.findIndex((x) => x > pc); if (i < 0) i = sc.length; }
      const j = i + k, o2 = oct + Math.floor(j / sc.length);
      return chart.tonicPc + o2 * 12 + sc[mod(j, sc.length)] + (sc.indexOf(pc) < 0 ? -1 : 0);
    }

    function twoIdeas(rhythm, { from, to, rng }) {
      const mid = from + (to - from) * rng.range(0.42, 0.55);
      const a = rhythm.filter((x) => x.b < mid - 0.5);
      if (a.length < 2) return rhythm;
      const aEnd = a[a.length - 1];
      aEnd.d = Math.min(aEnd.d, Math.max(0.5, mid - aEnd.b - 0.25));
      aEnd.strong = true; aEnd.sub = true;
      const shift = Math.round((mid - from) * 2) / 2;
      const b = a.map((x) => ({ ...x, b: x.b + shift, final: false, sub: false })).filter((x) => x.b < to - 0.25);
      if (!b.length) return rhythm;
      const L = b[b.length - 1]; L.final = true; L.d = clamp(to - L.b, 0.5, 2.5);
      for (let i = 0; i < b.length - 1; i++) b[i].d = Math.min(b[i].d, b[i + 1].b - b[i].b);
      return [...a, ...b];
    }

    function finalCands(cands, { role, chart, ch, per, prevT, lo, hi }) {
      const tonic = 0;
      if (role === 'answer') {
        const wantPcs = per.endAns.map((d) => degPc(d, chart));
        let ok = cands.filter((m) => { const pc = mod(m - chart.tonicPc, 12); return wantPcs.includes(pc) && (ch.toneSet.has(pc) || ch.colors.has(pc)); });
        if (!ok.length) ok = cands.filter((m) => { const pc = mod(m - chart.tonicPc, 12); return pc === ch.root || pc === ch.third; });
        return ok.length ? ok : cands;
      }
      if (role === 'ask') {
        const wantPcs = per.endAsk.map((d) => degPc(d, chart));
        let ok = cands.filter((m) => { const pc = mod(m - chart.tonicPc, 12); return pc !== tonic && wantPcs.includes(pc) && !ch.avoid.has(pc); });
        if (!ok.length) ok = cands.filter((m) => mod(m - chart.tonicPc, 12) !== tonic);
        return ok.length ? ok : cands;
      }
      return cands;
    }
    function finalBonus(m, { role, chart, ch, per, prevT }) {
      const pc = mod(m - chart.tonicPc, 12);
      let s = 0;
      if (role === 'answer') {
        if (pc === 0) s += 1.6; else if (pc === ch.root || pc === ch.third) s += 0.7;
        if (m < prevT) s += 0.5; // answers fall home
        if (Math.abs(m - prevT) <= 2) s += 0.4;
      } else if (role === 'ask') {
        const i = per.endAsk.map((d) => degPc(d, chart)).indexOf(pc);
        if (i >= 0) s += 0.8 - i * 0.12;
        if (m > prevT) s += 0.45; // questions rise, like speech
        if (pc === 0) s -= 2;
      }
      if (ch.toneSet.has(pc)) s += 0.3;
      return s;
    }

    /** Diminution: connect target a to target b through the fills between, by a small beam search over musical costs. */
    function fillBetween(notes, ia, ib, ctx) {
      const { chart, per, c, ci, lo, hi, poolAt, rng, type } = ctx;
      const k = ib - ia - 1;
      if (k <= 0) return;
      const A = notes[ia].midi, Bm = notes[ib].midi;
      const atB = notes[ib].ant != null ? notes[ib].ant : notes[ib].b;
      const chB = poolAt(atB).ch;
      // templates into the target: an enclosure (above, below, target) or a chromatic approach (a half step below)
      let suffix = [];
      const chroma = per.chroma[ci];
      const tonePc = (m) => mod(m - chart.tonicPc, 12);
      if (k >= 2 && rng.chance(chroma * (per.id === 'jazz' ? 1.2 : 0.8))) {
        const upPc = chB.scale.find((p) => mod(p - tonePc(Bm), 12) === 1 || mod(p - tonePc(Bm), 12) === 2);
        const upStep = upPc != null ? mod(upPc - tonePc(Bm), 12) : 2;
        suffix = rng.chance(0.6) ? [Bm + upStep, Bm - 1] : [Bm - 1, Bm + upStep];
      } else if (k >= 1 && rng.chance(chroma)) suffix = [rng.chance(0.7) ? Bm - 1 : Bm + 1];
      if (suffix.length && Math.abs(suffix[0] - A) > (k - suffix.length + 1) * 4 + 1) suffix = [];
      // sequences of small groups (1-2-3-5, then up a step) in shred and classical lines
      if (per.groups && k >= 4 && (type === 'line' || type === 'riff') && rng.chance(per.groups[ci])) {
        const seq = groupsLine(A, Bm, k - suffix.length, { chart, poolAt, notes, ia, rng });
        if (seq) { for (let j = 0; j < seq.length; j++) notes[ia + 1 + j].midi = seq[j]; for (let j = 0; j < suffix.length; j++) notes[ia + 1 + seq.length + j].midi = suffix[j]; markFill(notes, ia, ib); return; }
      }
      // arpeggio fills in folk and ambient (chord tones, skips allowed)
      const arpPref = per.arp ? per.arp : per.leapy ? 0.5 : type === 'line' && rng.chance(0.25) ? 0.4 : 0;
      const free = k - suffix.length;
      const goal = suffix.length ? suffix[0] : Bm;
      const W = (j) => poolAt(notes[ia + 1 + j].b).W;
      const CH = (j) => poolAt(notes[ia + 1 + j].b).ch;
      const repCost = per.repCost ?? 1.4;
      const leapPenalty = per.leapy ? 0.55 : 1;
      const stepCost = (x, y, pInt, j, chord) => {
        const d = y - x, ad = Math.abs(d);
        let base = [repCost, 0.18, 0.1, 0.5, 0.65, 0.95 * leapPenalty, 1.4, 1.2 * leapPenalty, 1.7, 1.9, 2.1, 2.3, 2.4][Math.min(ad, 12)] + (ad > 12 ? 3 : 0);
        if (ad === 3 && per.g.pentStep) base = 0.22; else if (ad >= 3) base *= per.g.leap;
        let s = base;
        if (Math.abs(pInt) >= 5 && Math.sign(d) === Math.sign(pInt) && ad > 0) s += 0.8; // after a skip, turn around
        if (Math.abs(pInt) >= 5 && ad <= 2 && Math.sign(d) !== Math.sign(pInt)) s -= 0.25; // and fill the gap
        if (arpPref && chord.toneSet.has(tonePc(y)) && ad >= 3 && ad <= 5) s -= arpPref;
        return s;
      };
      let beam = [{ seq: [], last: A, pInt: notes[ia - 1] ? A - notes[ia - 1].midi : 0, cost: 0, chrom: false }];
      for (let j = 0; j < free; j++) {
        const next = [];
        const w = W(j), ch = CH(j), remain = free - j;
        for (const st of beam) {
          for (let y = st.last - 7; y <= st.last + 7; y++) {
            if (st.chrom && Math.abs(y - st.last) !== 1) continue;
            const pc = tonePc(y);
            let catCost;
            let chrom = false;
            const resPc = poolAt(notes[ia + 1 + j].b).res;
            if (w[pc] > 0) { catCost = -0.9 * Math.log(w[pc]); if (resPc && resPc.has(pc)) chrom = true; }
            else if (c >= 3 && chroma > 0) { catCost = 1.3 - chroma; chrom = true; }
            else continue;
            if (ch.avoid.has(pc) && notes[ia + 1 + j].d >= 0.5) catCost += 1.2;
            // a fill note that lands on the beat is heard as structure: keep it a chord or strong-pool tone where the line allows
            const nb = notes[ia + 1 + j].b;
            if (Math.abs(nb - Math.round(nb)) < 1e-6 && !ch.toneSet.has(pc) && !(poolAt(nb).S[pc] > 0)) catCost += 0.45 + per.g.ctBeat;
            let cost = st.cost + stepCost(st.last, y, st.pInt, j, ch) + catCost;
            const dist = Math.abs(goal - y);
            if (dist > 2.6 * remain + 2) cost += (dist - 2.6 * remain - 2) * 0.45;
            if (y < lo - 2 || y > hi + 2) cost += 1.4;
            if (st.seq.length >= 2 && y === st.seq[st.seq.length - 2] && y !== st.last) cost += 0.3;
            next.push({ seq: [...st.seq, y], last: y, pInt: y - st.last, cost: cost + rng.range(0, 0.25), chrom, chromAt: chrom ? [...(st.chromAt || []), j] : st.chromAt });
          }
        }
        next.sort((a, b) => a.cost - b.cost);
        beam = next.slice(0, 8);
        if (!beam.length) break;
      }
      // close into the goal
      const closed = beam.map((st) => {
        const d = Math.abs(goal - st.last);
        if (st.chrom && d !== 1) return null;
        if (d > 7) return null;
        return { ...st, cost: st.cost + stepCost(st.last, goal, st.pInt, free, chB) * 0.8 };
      }).filter(Boolean).sort((a, b) => a.cost - b.cost);
      const choice = closed.length ? rng.soft(closed.slice(0, 3), (s) => -s.cost, 0.4) : beam[0];
      const seq = choice ? choice.seq : [];
      for (let j = 0; j < free; j++) notes[ia + 1 + j].midi = seq[j] ?? A;
      if (choice && choice.chromAt) for (const j of choice.chromAt) if (notes[ia + 1 + j]) notes[ia + 1 + j].chrom = true;
      for (let j = 0; j < suffix.length; j++) { const n = notes[ia + 1 + free + j]; n.midi = suffix[j]; n.approach = true; const pc = mod(suffix[j] - chart.tonicPc, 12); if (!poolAt(n.b).W[pc]) n.chrom = true; }
      markFill(notes, ia, ib);
    }
    const markFill = (notes, ia, ib) => { for (let j = ia + 1; j < ib; j++) notes[j].fill = true; };

    /** Groups of four up the scale (1-2-3-5, 2-3-4-6, …) or three down, heading toward the next target. */
    function groupsLine(A, B, k, { chart, poolAt, notes, ia, rng }) {
      if (k < 4) return null;
      const ch = poolAt(notes[ia + 1].b).ch;
      const sc = [...new Set([...ch.scale])].sort((x, y) => x - y);
      const toIdx = (m) => { const oct = Math.floor((m - chart.tonicPc) / 12), pc = mod(m - chart.tonicPc, 12); let i = sc.findIndex((p) => p >= pc); if (i < 0) i = sc.length; return oct * sc.length + i; };
      const fromIdx = (i) => { const oct = Math.floor(i / sc.length), j = mod(i, sc.length); return chart.tonicPc + oct * 12 + sc[j]; };
      const dir = B >= A ? 1 : -1;
      const shape = dir > 0 ? (rng.chance(0.5) ? [0, 1, 2, 4] : [0, 1, 2]) : (rng.chance(0.5) ? [0, -1, -2, -4] : [0, -1, -2]);
      const out = [];
      let base = toIdx(A) + dir;
      while (out.length < k) { for (const s of shape) { if (out.length >= k) break; out.push(fromIdx(base + s)); } base += dir; }
      if (Math.abs(out[out.length - 1] - B) > 7) return null;
      return out;
    }

    /** Pedal point: every other note returns to one pitch (the phrase's lowest target), the others keep moving. */
    function pedalize(notes, { chart, rng }) {
      const fills = notes.filter((n) => n.fill && n.d <= 0.5);
      if (fills.length < 4) return;
      const pedal = Math.min(...notes.filter((n) => n.target).map((n) => n.midi));
      let k = 0;
      for (const n of notes) if (n.fill && n.d <= 0.5) { if (k % 2 === 0) n.midi = pedal; k++; }
    }

    /** Classical appoggiatura: a strong-beat non-chord tone a step above the chord tone it resolves to. */
    function appoggiatura(notes, { chart, startBeat, poolAt }) {
      for (let i = 1; i < notes.length; i++) {
        const n = notes[i], p = notes[i - 1];
        if (!n.target || n.final || n.d < 0.75) continue;
        const { ch } = poolAt(n.b);
        const up = [1, 2].map((s) => n.midi + s).find((m) => ch.scaleSet.has(mod(m - chart.tonicPc, 12)) && !ch.toneSet.has(mod(m - chart.tonicPc, 12)));
        if (up == null || Math.abs(up - p.midi) > 4) continue;
        const half = n.d / 2;
        notes.splice(i + 1, 0, { ...n, b: n.b + half, d: half, appogRes: true, target: true, strong: false });
        n.d = half; n.midi = up; n.appog = true;
        return;
      }
    }

    /** Gospel/soul run: the beat before the landing becomes a fast pentatonic fall into it. */
    function gospelRun(notes, { chart, poolAt, lo }) {
      const L = notes[notes.length - 1], P = notes[notes.length - 2];
      if (!P || L.b - P.b < 0.75) return;
      const pent = chart.pentKey;
      const count = 5, step = Math.min(0.75, L.b - P.b - 0.1) / count;
      const above = [];
      for (let m = L.midi + 1; m <= L.midi + 12; m++) if (pent.includes(mod(m - chart.tonicPc, 12))) above.push(m);
      if (above.length < count) return;
      const run = above.slice(0, count).reverse();
      const start = L.b - step * count;
      if (start - P.b < 0.12) return;
      P.d = Math.min(P.d, start - P.b);
      for (let i = 0; i < count; i++) notes.splice(notes.length - 1, 0, { b: start + i * step, d: step, midi: run[i], fill: true, run: true });
    }

    /** Refit earlier material to the harmony now: strong notes snap to the nearest chord tone, weak ones to the pool. */
    function refit(notes, pitches, { chart, startBeat, poolAt, lo, hi }) {
      notes.forEach((n, i) => {
        const src = pitches[Math.min(i, pitches.length - 1)];
        const { S, W } = poolAt(n.ant != null ? n.ant : n.b);
        const w = n.strong ? S : W, nb = n.ant != null ? n.ant : n.b, onB = Math.abs(nb - Math.round(nb)) < 1e-6;
        // partner v2: when the shape moved, the fitted note moves too (snapping two different notes onto one pitch
        // turns a line into stammering repeats); ties go the way the original went
        const prevSrc = i ? pitches[Math.min(i - 1, pitches.length - 1)] : null, prevM = i ? notes[i - 1].midi : null;
        const dir = prevSrc == null ? 0 : Math.sign(src - prevSrc);
        let best = src, bd = 99;
        for (let m = src - 3; m <= src + 3; m++) {
          const pc = mod(m - chart.tonicPc, 12);
          if (!(w[pc] > 0)) continue;
          let d = Math.abs(m - src) + (dir && m === prevM ? 2.5 : 0) + (dir && prevM != null && Math.sign(m - prevM) === -dir ? 0.6 : 0);
          if (!n.strong && onB && !(S[pc] > 0)) d += 1.3; // partner v4: a note on the beat still reads as harmony
          if (d < bd) { bd = d; best = m; }
        }
        while (best < lo - 4) best += 12;
        while (best > hi + 4) best -= 12;
        n.midi = best;
        if (n.strong) n.target = true;
      });
    }

    // ---------------------------------------------------------------- conversation: how this turn relates to what came before
    function phraseOf(notes, startBeat) {
      return { rhythm: notes.map((n) => ({ b: n.b, d: n.d, trip: n.trip, strong: n.strong, lexOrn: n.lexOrn })), pitches: notes.map((n) => n.midi), startBeat, n: notes.length };
    }
    function featuresOf(ph, beats) {
      if (!ph || !ph.pitches.length) return null;
      const p = ph.pitches, n = p.length;
      const span = (ph.rhythm[n - 1].b + ph.rhythm[n - 1].d) - ph.rhythm[0].b;
      const peak = p.indexOf(Math.max(...p));
      return { n, dens: n / Math.max(1, beats), first: p[0], last: p[n - 1], hi: Math.max(...p), lo: Math.min(...p), dir: Math.sign(p[n - 1] - p[0]), peakAt: peak / Math.max(1, n - 1), span };
    }
    const INVERT = (pitches) => { const a = pitches[0]; return pitches.map((m) => a - (m - a)); };

    function chooseRelation(spec, c) {
      const { role, per, memory, user, rng, startBeat, chart, beats } = spec;
      const out = { kind: 'new' };
      const uf = user && user.pitches.length >= 2 ? featuresOf(user, beats) : user && user.pitches.length === 1 ? featuresOf(user, beats) : null;
      const own = memory.lastOwn;
      const turnIdx = memory.turns || 0;
      // blues AAB: the second line repeats the first over the IV, the third answers it
      const formBar = Math.floor(mod(startBeat, chart.length) / chart.bpb);
      if (per.aab && chart.bars.length === 12 && own && (formBar === 4 || formBar === 5) && memory.lineA && memory.lineA.pitches.length >= 2 && rng.chance(0.85)) {
        memory.devChain = (memory.devChain || 0) + 1;
        return { kind: 'aab', rhythm: memory.lineA.rhythm, pitches: memory.lineA.pitches, text: 'the same line again over the IV, as a blues singer would' };
      }
      const opts = [];
      if (uf) {
        opts.push(['echo', role === 'answer' ? 3 : 1.6]);
        opts.push(['continue', 2]);
        opts.push(['sequenceUser', 1.2 + c * 0.15]);
        if (uf.n >= 3) opts.push(['mirror', 0.6 + c * 0.15]);
        if (uf.dens > 1.6 || uf.dens < 0.45) opts.push(['contrast', 1.6]);
        opts.push(['new', 0.8]);
      } else {
        if (own) {
          // partner v2: develop an idea once or twice, then move on. A chain of developments of developments is
          // how a generated solo goes stale (the same four notes, moved about, turn after turn)
          // partner v4: a hard limit (per.g.devMax): the idea is developed at most twice, then answered with a new one
          const chain = memory.devChain || 0, k = chain >= per.g.devMax ? 0 : chain === 1 ? 0.45 : 1;
          opts.push(['repeatOwn', per.repeat * (role === 'ask' ? 1.4 : 0.9) * k]);
          opts.push(['sequenceOwn', (0.5 + per.repeat) * k]);
          opts.push(['fragmentOwn', 0.7 * k]);
          opts.push(['displaceOwn', (c >= 3 ? 0.4 : 0.15) * k]);
          if (c >= 5 && ['jazz', 'funk', 'metal', 'rock'].includes(per.id)) opts.push(['sideslip', 0.35 * k]);
        }
        if (memory.home && turnIdx >= 5 && (memory.devChain || 0) < per.g.devMax) opts.push(['recall', 0.5]);
        opts.push(['new', 1.6]);
      }
      // Partner v6 (Music Brain v2.3): Incremental MotifOracle for diatonic sequencing, tonal inversion & session recall
      const _B = typeof window !== 'undefined' && window.IntervalBrain;
      if (_B && _B.MotifOracle) {
        if (!memory.oracle) memory.oracle = new _B.MotifOracle(24);
        if (user && user.pitches && user.pitches.length >= 2) memory.oracle.ingest(user, chart, 'user', turnIdx);
        else if (own && own.pitches && own.pitches.length >= 2) memory.oracle.ingest(own, chart, 'partner', turnIdx);
        if (uf && rng.chance(0.55)) {
          const reply = memory.oracle.queryBestReply(user, chart, role, turnIdx, () => rng.next());
          if (reply && reply.pitches && reply.pitches.length) {
            memory.devChain = 0;
            return reply;
          }
        }
      }
      const kind = rng.weighted(opts) || 'new';
      out.kind = kind;
      memory.devChain = /Own$|^sideslip$|^recall$/.test(kind) ? (memory.devChain || 0) + 1 : 0;
      const rebase = (ph) => ph.rhythm.map((x) => ({ ...x, b: x.b - ph.rhythm[0].b + (ph.rhythm[0].b % 1), final: false, ant: undefined }));
      switch (kind) {
        case 'echo':
          out.rhythm = rebase(user); out.contour = uf.dir > 0 ? (role === 'answer' ? 'arch' : 'asc') : 'desc';
          out.text = role === 'answer' ? 'your rhythm, brought home' : 'your rhythm, asked a new way';
          break;
        case 'continue':
          out.startPitch = uf.last; out.contour = role === 'answer' ? 'desc' : 'asc';
          out.text = 'it took your last note and kept going';
          break;
        case 'sequenceUser': {
          const step = rng.pick([-2, 2, 3, -3, 5]);
          out.rhythm = rebase(user); out.pitches = user.pitches.map((m) => m + step);
          out.text = step > 0 ? 'your idea again, higher' : 'your idea again, lower';
          break;
        }
        case 'mirror':
          out.rhythm = rebase(user); out.pitches = INVERT(user.pitches);
          out.text = 'your shape, upside down';
          break;
        case 'contrast':
          out.contrast = uf.dens > 1.6 ? 'sparse' : 'busy';
          out.startPitch = uf.last;
          out.text = uf.dens > 1.6 ? 'you were busy, so it said less' : 'you left room, so it filled it';
          break;
        case 'repeatOwn':
          out.rhythm = rebase(own); out.pitches = own.pitches.slice();
          out.text = 'the same idea again, fitted to the chord';
          break;
        case 'sequenceOwn': {
          // partner v4: a sequence moves the idea along the scale (one or two steps), so it keeps its shape in the key
          const step = rng.pick([1, -1, 2, -2, 1, -1]);
          out.rhythm = rebase(own); out.pitches = own.pitches.map((m) => dshift(m, step, chart));
          out.text = 'its last idea, moved ' + (step > 0 ? 'up' : 'down');
          break;
        }
        case 'fragmentOwn': {
          const h = Math.max(2, Math.ceil(own.rhythm.length / 2));
          out.fragment = { rhythm: rebase({ rhythm: own.rhythm.slice(0, h) }), pitches: own.pitches.slice(0, h) };
          out.startPitch = own.pitches[0];
          out.text = 'the start of its last idea, with a new ending';
          break;
        }
        case 'displaceOwn': {
          const sh = rng.pick([0.5, 1, -0.5]);
          out.rhythm = rebase(own).map((x) => ({ ...x, b: x.b + sh })).filter((x) => x.b >= 0);
          out.pitches = own.pitches.slice(own.pitches.length - out.rhythm.length);
          out.text = 'its last idea, shifted ' + (Math.abs(sh) === 1 ? 'a beat' : 'half a beat');
          break;
        }
        case 'sideslip':
          out.rhythm = rebase(own); out.pitches = own.pitches.map((m) => m + 1); out.slip = true;
          out.text = 'its last idea a half step "outside", then back';
          break;
        case 'recall':
          out.rhythm = rebase(memory.home); out.pitches = memory.home.pitches.slice();
          out.text = 'back to its first idea';
          break;
        default:
          out.text = null;
      }
      if (out.rhythm && !out.rhythm.length) { delete out.rhythm; delete out.pitches; }
      if (out.pitches && (!out.pitches.length || out.pitches.some((m) => !Number.isFinite(m)))) { delete out.pitches; }
      if (out.fragment) { out.rhythm = null; }
      return out;
    }

    // ---------------------------------------------------------------- performance: dynamics, timing, ornaments
    const INSTRUMENTS = {
      clean: { name: 'Clean electric', fam: 'guitar', lo: 50, hi: 86, center: 66, bend: true, slide: true, vib: 0.6, hammer: true, sustain: 'decay' },
      twang: { name: 'Twang electric', fam: 'guitar', lo: 50, hi: 86, center: 67, bend: true, slide: true, vib: 0.5, hammer: true, sustain: 'decay' },
      crunch: { name: 'Blues electric', fam: 'guitar', lo: 50, hi: 86, center: 66, bend: true, slide: true, vib: 1, hammer: true, sustain: 'decay' },
      lead: { name: 'Overdrive lead', fam: 'guitar', lo: 50, hi: 88, center: 69, bend: true, slide: true, vib: 1, hammer: true, sustain: 'hold' },
      nylon: { name: 'Nylon guitar', fam: 'guitar', lo: 50, hi: 83, center: 64, bend: false, slide: true, vib: 0.5, hammer: true, sustain: 'decay' },
      acoustic: { name: 'Steel acoustic', fam: 'guitar', lo: 50, hi: 84, center: 64, bend: true, slide: true, vib: 0.4, hammer: true, sustain: 'decay', rec: 'acoustic' },
      // real phrases v1: the steel acoustic played with real players' phrases (GuitarSet); the sampled one covers any gap
      real: { name: 'Acoustic, real phrases', fam: 'guitar', lo: 50, hi: 84, center: 64, bend: true, slide: true, vib: 0.4, hammer: true, sustain: 'decay', rec: 'acoustic', gs: true },
      piano: { name: 'Piano', fam: 'keys', lo: 52, hi: 91, center: 72, bend: false, slide: false, vib: 0, hammer: false, sustain: 'decay', rec: 'piano' },
      ep: { name: 'Electric piano', fam: 'keys', lo: 52, hi: 88, center: 70, bend: false, slide: false, vib: 0, hammer: false, sustain: 'decay', rec: 'ep' },
      organ: { name: 'Organ', fam: 'keys', lo: 52, hi: 88, center: 70, bend: false, slide: false, vib: 0, hammer: false, sustain: 'hold', sy: 'o_jazz' },
      vibes: { name: 'Electric piano', fam: 'keys', lo: 52, hi: 88, center: 70, bend: false, slide: false, vib: 0, hammer: false, sustain: 'decay', rec: 'ep' }, // audio-rule v1: old saves
      synth: { name: 'Saw lead', fam: 'lead', lo: 50, hi: 91, center: 70, bend: true, slide: true, vib: 0.8, hammer: true, sustain: 'hold', glide: true, sy: 'l_saw' },
      // synth engine v1: the band engine's synths, on the band's context (a Web Audio stand-in where its worklet can't run)
      square: { name: 'Square lead', fam: 'lead', lo: 55, hi: 91, center: 72, bend: true, slide: true, vib: 0.6, hammer: true, sustain: 'hold', glide: true, sy: 'l_square' },
      sine: { name: 'Sine lead', fam: 'lead', lo: 57, hi: 93, center: 76, bend: true, slide: true, vib: 1, hammer: true, sustain: 'hold', glide: true, sy: 'l_sine' },
      fat: { name: 'Fat mono lead', fam: 'lead', lo: 48, hi: 88, center: 67, bend: true, slide: true, vib: 0.7, hammer: true, sustain: 'hold', glide: true, sy: 'l_fat' },
      chip: { name: '8-bit lead', fam: 'lead', lo: 57, hi: 96, center: 76, bend: false, slide: true, vib: 0.5, hammer: true, sustain: 'hold', sy: 'l_chip' },
      brass: { name: 'Synth brass', fam: 'lead', lo: 50, hi: 84, center: 67, bend: false, slide: true, vib: 0.4, hammer: false, sustain: 'hold', sy: 'k_hits' },
      mallet: { name: 'FM mallets', fam: 'keys', lo: 55, hi: 96, center: 76, bend: false, slide: false, vib: 0, hammer: false, sustain: 'decay', sy: 'k_mallet' },
      strings: { name: 'Strings', fam: 'bowed', lo: 55, hi: 91, center: 72, bend: false, slide: true, vib: 0.8, hammer: true, sustain: 'hold', rec: 'strings' },
      // sax v1: a recorded alto saxophone (inst/sax, Weresax by Karoryfer Samples, CC0; dev/tools/make_sax.py.txt): every
      // semitone of its range, two dynamics, two takes. It cannot bend a whole step: a lick's bend becomes a scoop from below
      sax: { name: 'Alto sax', fam: 'wind', lo: 49, hi: 80, center: 67, bend: false, slide: true, vib: 0.9, hammer: true, sustain: 'hold', rec: 'sax' },
    };

    /**
     * Turn the planned notes into a performance.
     *  opts: { per, inst, set: { dynamics, feel, swing }, tempo, swingInfo: { off8, off16, unit }, rng, pink, intensity, startBeat, chart }
     * Adds: vel, dt (seconds offset), len (beats of sound), orn {...}, warpB (beat position after swing).
     */
    function perform(notes, opts) {
      const { per, inst, set, tempo, swingInfo, rng, pink, intensity = 0.5, chart, startBeat } = opts;
      const spb = 60 / tempo;
      if (!notes.length) return notes;
      const dynAmt = set.dynamics === 'even' ? 0.35 : set.dynamics === 'expressive' ? 1.35 : 0.85;
      const base = 0.6 + (intensity - 0.5) * 0.18;
      const lo = Math.min(...notes.map((n) => n.midi)), hi = Math.max(...notes.map((n) => n.midi));
      const mid = (lo + hi) / 2;
      const b0 = notes[0].b, b1 = notes[notes.length - 1].b + notes[notes.length - 1].d;
      const swingOn = swingInfo && (swingInfo.off8 > 0.505 || swingInfo.off16 > 0.505);
      const feelMs = set.feel === 'push' ? -11 : set.feel === 'back' ? (per.id === 'soul' || set.lazy ? 20 : 15) : 0;
      const dbDelay = swingOn && per.swingDelay ? clamp(45 - tempo * 0.15, 8, 32) * per.swingDelay : 0;
      // partner v4: random timing stays near the threshold of hearing (random deviations do not swing; Nelias et al.
      // 2022); the systematic parts (feel, late downbeats, samba sixteenths) carry the groove
      const g = per.g, jitter = g.jitter * (set.dynamics === 'even' ? 0.7 : 1);
      let bends = 0, slides = 0;
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i], prev = notes[i - 1], next = notes[i + 1];
        // ---- where: swing warp of the onset inside its beat
        const beatI = Math.floor(n.b + 1e-6), frac = n.b - beatI;
        let wf = frac;
        if (swingInfo && !n.trip) wf = warp(frac, swingInfo);
        n.warpB = beatI + wf;
        // ---- when, exactly (ms): feel, soloist's late downbeats against offbeats synced with the band, correlated jitter
        let ms = feelMs + pink() * jitter;
        const isDown8 = Math.abs(frac) < 1e-6 || Math.abs(frac - 1) < 1e-6;
        if (dbDelay && isDown8) ms += dbDelay;
        // samba and bossa: the third and fourth sixteenths of a beat come early
        if (g.samba && !swingOn && !n.trip) { if (Math.abs(frac - 0.5) < 1e-6) ms -= 0.012 * spb * 1000; else if (Math.abs(frac - 0.75) < 1e-6) ms -= 0.03 * spb * 1000; }
        n.dt = ms / 1000;
        // ---- how loud (KTH: phrase arch, high-loud, duration contrast; bebop: accent the offbeats and tops, ghost the rest)
        const x = (n.b - b0) / Math.max(0.5, b1 - b0);
        let v = base + dynAmt * 0.16 * (Math.sin(Math.PI * Math.min(1, x * 1.15)) - 0.5);
        v += dynAmt * 0.06 * ((n.midi - mid) / 6);
        v += dynAmt * (n.d >= 1 ? 0.05 : n.d <= 0.26 ? -0.05 : 0);
        if (n.strong) v += 0.04 * dynAmt;
        if (n.ant != null) v += 0.06 * dynAmt;
        if (per.upbeatAccent && !n.trip && Math.abs(frac - 0.5) < 1e-6) v += 0.07 * dynAmt;
        if (n.final && opts.role === 'answer') v -= 0.03 * dynAmt;
        if (g.oneAccent && Math.abs(mod(startBeat + n.b, chart.bpb)) < 1e-6) v += g.oneAccent;
        if (n.short) v += 0.05 * dynAmt; // the bebop ending's last note is short and accented
        v += pink() * 0.02 * dynAmt;
        n.vel = clamp(v, 0.12, 1);
        // ---- how long (beats of sound)
        const gap = next ? next.b - n.b : n.d;
        const art = n.final ? 1 : per.stacc && rng.chance(per.stacc) ? 0.45 : per.legato;
        n.len = Math.max(0.08, Math.min(n.d, gap) * art);
        if (n.final) n.len = n.d * (inst.sustain === 'hold' ? 0.96 : 1.08);
        if (n.short) n.len = Math.min(n.len, 0.32);
        // ---- ornaments the instrument can make
        const o = {};
        const secs = n.len * spb;
        const ap = (m) => mod(m - chart.tonicPc, 12);
        const ch = chart.at(startBeat + (n.ant != null ? n.ant : n.b));
        if (inst.bend && per.orn.bend && bends < g.bendMax && n.d >= 0.7 && (n.target || n.final) && rng.chance(per.orn.bend * (n.final ? 1.4 : 1))) {
          // bend up into the note from a pool note a whole or half step below (blue third curls up a half step)
          const pc = ap(n.midi);
          const fromHalf = per.id === 'blues' && ch.third === pc && !chart.minorKey;
          const fromWhole = chart.keySet.has(ap(n.midi - 2)) || ch.scaleSet.has(ap(n.midi - 2));
          const amt = fromHalf ? 1 : fromWhole ? 2 : chart.keySet.has(ap(n.midi - 1)) ? 1 : 0;
          if (amt) { bends++; o.bendFrom = -amt; o.bendTime = clamp(spb * 0.22, 0.07, 0.2); if (rng.chance(per.id === 'rock' || per.id === 'country' ? 0.25 : 0.12) && n.final === false) o.release = true; }
        }
        if (!o.bendFrom && inst.slide && per.orn.slide && slides < g.slideMax && (i === 0 || (prev && n.b - (prev.b + prev.d) > 0.4)) && rng.chance(per.orn.slide)) { slides++; o.slideFrom = rng.chance(0.75) ? -rng.int(1, 2) : 1; o.slideTime = clamp(spb * 0.12, 0.04, 0.09); }
        if (inst.hammer && per.orn.hammer && prev && !o.bendFrom && !o.slideFrom && n.d <= 0.5 && prev.d <= 0.5 && Math.abs(n.midi - prev.midi) <= 3 && n.midi !== prev.midi && n.b - prev.b <= 0.51 && rng.chance(per.orn.hammer)) o.legato = true;
        if (inst.vib && per.orn.vib && secs > 0.42 && (n.final || n.d >= g.vibMinBeats) && rng.chance(per.orn.vib)) o.vib = { rate: per.vib[0] * rng.range(0.94, 1.06), depth: per.vib[1] * inst.vib * (set.dynamics === 'even' ? 0.7 : 1), delay: clamp(secs * 0.3, 0.12, 0.35) };
        if (!inst.bend && g.keysGrace && per.orn.bend && per.orn.grace && n.d >= 0.5 && (n.target || n.final) && rng.chance(per.orn.grace)) {
          // keys can't bend: crush a grace note from a half step below instead (the blues "crushed" third)
          const g = ch.third === ap(n.midi) && (per.id === 'blues' || per.id === 'soul' || per.id === 'country') ? n.midi - 1 : chart.keySet.has(ap(n.midi - 2)) ? n.midi - 2 : n.midi - 1;
          o.grace = { midi: g, ahead: clamp(spb * 0.08, 0.025, 0.06) };
        }
        if (per.orn.cut && n.d >= 0.66 && rng.chance(per.orn.cut)) {
          const up = [1, 2, 3].map((s) => n.midi + s).find((m) => chart.keySet.has(ap(m)));
          if (up) o.grace = { midi: up, ahead: 0.03, cut: true };
        }
        if (per.orn.mordent && n.d >= 0.75 && n.target && !o.grace && rng.chance(per.orn.mordent)) o.mordent = chart.keySet.has(ap(n.midi + 2)) ? n.midi + 2 : n.midi + 1;
        if (per.orn.ghost && !n.strong && !n.final && n.d <= 0.5 && !(Math.abs(frac - 0.5) < 1e-6) && rng.chance(per.orn.ghost)) { o.ghost = true; n.vel *= 0.55; n.len = Math.min(n.len, 0.3); }
        if (per.orn.fall && n.final && opts.role !== 'ask' && (inst.bend || inst.glide || inst.fam === 'guitar') && rng.chance(per.orn.fall)) o.fall = rng.int(3, 5);
        if (per.orn.trill && i === notes.length - 2 && n.d >= 0.9 && rng.chance(per.orn.trill)) o.trill = chart.keySet.has(ap(n.midi + 2)) ? n.midi + 2 : n.midi + 1;
        // partner v2: a lick brings its own articulation (the bend, the hammer, the ghost note are part of the lick),
        // played the way this instrument can: keys crush a grace note where a guitar bends
        if (n.lexOrn) {
          const a = n.lexOrn, keep = o.vib && !a.ghost ? { vib: o.vib } : {};
          const x = keep;
          if (a.bend) {
            bends++;
            if (inst.bend) { x.bendFrom = -a.bend; x.bendTime = clamp(spb * (n.d >= 1 ? 0.3 : 0.2), 0.06, 0.22); if (a.release && n.d >= 0.75) x.release = true; }
            else if (inst.fam !== 'bowed' && inst.fam !== 'wind') x.grace = { midi: n.midi - a.bend, ahead: clamp(spb * 0.08, 0.025, 0.06) };
            else { x.slideFrom = -a.bend; x.slideTime = clamp(spb * 0.15, 0.05, 0.12); }
          }
          if (a.legato && inst.hammer && prev && n.b - prev.b <= 0.55) x.legato = true;
          if (a.slide && inst.slide) { x.slideFrom = -rng.int(1, 2); x.slideTime = clamp(spb * 0.12, 0.04, 0.09); }
          if (a.vib && inst.vib && secs > 0.25) x.vib = { rate: per.vib[0] * rng.range(0.94, 1.06), depth: Math.max(18, per.vib[1]) * inst.vib * (set.dynamics === 'even' ? 0.7 : 1), delay: clamp(secs * 0.25, 0.08, 0.3) };
          if (a.ghost) { x.ghost = true; n.vel *= 0.55; n.len = Math.min(n.len, 0.3); }
          if (a.fall && (inst.bend || inst.glide || inst.fam === 'guitar')) x.fall = 3;
          Object.keys(o).forEach((k) => delete o[k]); Object.assign(o, x);
        }
        n.orn = o;
      }
      return notes;
    }
    /** Swing warp: where an onset inside the beat lands. off8 = where the offbeat eighth falls (0.5 straight, 0.667 triplet). */
    function warp(frac, sw) {
      const w = (y, m) => (y <= 0.5 ? (y / 0.5) * m : m + ((y - 0.5) / 0.5) * (1 - m));
      let f = sw.off8 > 0.5 ? w(frac, sw.off8) : frac;
      if (sw.off16 > 0.5) { const half = frac < 0.5 ? 0 : 0.5; f = half + w((frac - half) * 2, sw.off16) / 2; if (sw.off8 > 0.5) f = w(f, sw.off8); }
      return f;
    }
    /** The partner's swing: either the band's own (soloists sync offbeats with the drummer) or a set ratio, eased with tempo. */
    function swingFor(setting, bandStyle, tempo, soloSwing = 1) {
      const st = bandStyle || {};
      const bandOff8 = st.sub === 3 ? 2 / 3 : st.swing && (st.swingUnit || 8) === 8 ? 0.5 + st.swing / 6 : 0.5;
      const bandOff16 = st.swing && st.swingUnit === 16 ? 0.5 + st.swing / 6 : 0.5;
      // Friberg & Sundström: the ratio falls as tempo rises (≈3:1 slow, toward 1:1 fast)
      const ease = (r) => { const k = clamp((tempo - 90) / 160, 0, 1); return 1 + (r - 1) * (1 - 0.75 * k); };
      const R = { straight: 1, light: 1.35, medium: 1.7, hard: 2.2 };
      if (!setting || setting === 'match') {
        // rhythm slice 3: a jazz band swings its triplets on the measured curve (the ride's
        // ratio falls as the tempo rises), and a jazz soloist follows the lead's share of it (groove.js swingRatio)
        const G = typeof window !== 'undefined' && window.IntervalGroove;
        if (G && G.swingRatio && soloSwing < 1 && st.sub === 3 && tempo) { const r = G.swingRatio(tempo, 'lead'); return { off8: r / (1 + r), off16: bandOff16, match: true }; }
        // partner v4: a jazz soloist swings less than the drummer at medium tempi (drummers above 2:1, soloists below;
        // Friberg & Sundström 2002), and syncs the offbeats; a shuffle's triplet feel stays the band's
        if (soloSwing < 1 && st.sub !== 3 && bandOff8 > 0.505) { const rb = bandOff8 / (1 - bandOff8), r = ease(1 + (rb - 1) * soloSwing); return { off8: r / (1 + r), off16: bandOff16, match: true }; }
        return { off8: bandOff8, off16: bandOff16, match: true };
      }
      if (setting === 'straight') return { off8: 0.5, off16: 0.5 };
      const r = ease(R[setting] || 1);
      const off = r / (1 + r);
      return bandOff16 > 0.5 ? { off8: 0.5, off16: off } : { off8: off, off16: 0.5 };
    }

    // ---------------------------------------------------------------- the conversation engine
    /**
     * A partner keeps memory across turns and plans each one when it is due.
     * cfg: { chart, per, inst, set: { complexity, busy, register, dynamics, feel, swing }, roles: 'ask'|'answer'|'trade', turnBars, build, tempo, bandStyle, seed }
     */
    /** band director v1: the last word on a planned phrase, given the band. In stop-time the band owns its hits: a note on
     *  one moves just past it, or now and then joins it (the soloist hitting with the band). In a break that ends with the
     *  turn, the phrase lands on the one where the band comes back. */
    function bandFit(notes, band, turn, spec) {
      const { chart, rng } = spec;
      // band moments v1: half-time is felt, not counted. Over a breakdown or half-time the phrase loses its quick
      // in-between notes (the sixteenths; in a breakdown, half of the off-beat eighths too) and the notes that stay
      // ring into the space: whatever the planner wrote, a lick from the book included, it comes out wide.
      if ((band.moment === 'mosh' || band.moment === 'halftime') && notes.length > 2 && !chart.compound) {
        const keep = (n, i) => i === 0 || i === notes.length - 1 || n.final || n.elided || n.withBand || n.strong;
        for (let i = notes.length - 2; i > 0; i--) {
          const n = notes[i], f2 = Math.abs(n.b * 2 - Math.round(n.b * 2)) > 0.02, f1 = Math.abs(n.b - Math.round(n.b)) > 0.02;
          if (keep(n, i)) continue;
          if (f2 || (band.moment === 'mosh' && f1 && n.d < 0.75 && rng.chance(0.5))) notes.splice(i, 1);
        }
        for (let i = 0; i < notes.length - 1; i++) { const n = notes[i], gap = notes[i + 1].b - n.b; if (gap > n.d + 0.1) n.d = Math.min(gap - 0.05, Math.max(n.d, n.d * 2)); }
      }
      // ... and over a blast, a gallop or double time a held note is tremolo-picked: struck again on every eighth
      // while it lasts (up to four strokes), the way a guitarist keeps a long note alive over that much drumming
      if ((band.moment === 'blast' || band.moment === 'gallop' || band.moment === 'double') && notes.length && !chart.compound) {
        for (let i = notes.length - 1; i >= 0; i--) {
          const n = notes[i], end = Math.min(n.b + n.d, i + 1 < notes.length ? notes[i + 1].b : turn.beats);
          const k = Math.min(3, Math.floor((end - n.b - 0.05) / 0.5));
          if (k < 1 || n.elided || n.withBand || n.ant != null) continue;
          const extra = []; for (let j = 1; j <= k; j++) extra.push({ ...n, b: n.b + j * 0.5, d: 0.45, final: false, strong: false, orn: undefined, ant: undefined, trem: true });
          if (n.final) { extra[extra.length - 1].final = true; n.final = false; }
          n.d = 0.45; notes.splice(i + 1, 0, ...extra);
        }
      }
      if (band.stops.length && notes.length) {
        const hits = band.stops;
        const nudge = chart.compound ? 1 / 3 : 0.5;
        for (let i = 0; i < notes.length; i++) {
          const nn = notes[i];
          if (!hits.some((h) => Math.abs(nn.b - h) < 0.1)) continue;
          if (rng.chance(0.2)) { nn.withBand = true; continue; }
          const nb = nn.b + nudge, nx = notes[i + 1];
          if (!nx || nx.b > nb + 0.2) { nn.b = nb; nn.d = Math.max(0.25, Math.min(nn.d, (nx ? nx.b : turn.beats) - nb - 0.05)); if (nn.ant != null) delete nn.ant; }
          else { notes.splice(i, 1); i--; }
        }
        if (!notes.length) return;
        notes[notes.length - 1].final = true;
      }
      if (band.breakEnds && notes.length) {
        const L = notes[notes.length - 1];
        if (L.b < turn.beats - 0.3 && !L.elided) {
          // the band's way back in: the chord on the next downbeat, the note nearest the line's last one
          const ch = chart.at(turn.start + turn.beats);
          const tones = ch && ch.tones ? ch.tones : [0, 4, 7];
          let best = L.midi, dBest = 99;
          for (let m = L.midi - 6; m <= L.midi + 6; m++) { const pc = mod(m - chart.tonicPc, 12); if (tones.includes(pc) || (ch && ch.toneSet && ch.toneSet.has(pc))) { const dd = Math.abs(m - L.midi) + (pc === 0 ? -0.5 : 0); if (dd < dBest) { dBest = dd; best = m; } } }
          L.final = false; L.d = Math.min(L.d, turn.beats - L.b - 0.1);
          notes.push({ ...L, b: turn.beats, d: 1, midi: best, pc: mod(best - chart.tonicPc, 12), final: true, strong: true, elided: true, withBand: true, orn: undefined, ant: undefined });
        }
      }
    }
    /** quality v1 (deep): the critic. Scores one planned turn as a listener would, so the partner can weigh many
     *  answers and play the one that fits best. Higher is better. What it listens for, in order of weight:
     *  the conversation (does it answer what you played: your rhythm half kept, your contour kept or turned over, it
     *  picks up near where you stopped, about as many notes), the harmony (chord tones on the beat, and above all a
     *  note that belongs to the new chord and not the old one right where the chord changes), the ending (an answer
     *  closes on the chord, a question stays open), the line (few wide leaps, a skip that turns back) and the breath
     *  (room around the phrase). It only chooses between turns the planner would have played anyway. */
    function judge(notes, meta, { chart, start, beats, role, user, own }) {
      const ns = notes.filter((n) => n.b <= beats + 0.01);
      if (ns.length < 2) return ns.length ? 0.5 : 0;
      const pcOf = (n) => mod(n.midi - chart.tonicPc, 12);
      const onBeat = (b) => Math.abs(b - Math.round(b)) < 1e-6;
      // harmony: chord tones on the beat; a long note that is neither chord nor scale hurts
      let strong = 0, strongCT = 0, sour = 0;
      for (const n of ns) {
        const ch = chart.at(start + n.b), pc = pcOf(n);
        if (onBeat(n.b)) { strong++; if (ch.toneSet.has(pc)) strongCT++; }
        if (n.d >= 1 && !ch.toneSet.has(pc) && !ch.scaleSet.has(pc)) sour++;
      }
      // (no reward past 85%: a line with every beat inside the chord has no pull in it)
      const H = Math.min(0.85, strong ? strongCT / strong : 0.6) / 0.85 - 0.5 * Math.min(1, sour / 2);
      // the changes: at each new chord inside the turn, the first note within a beat of it
      let seen = 0, made = 0;
      for (let b = 1; b <= beats; b++) {
        const was = chart.at(start + b - 1), now = chart.at(start + b);
        if (was === now || (was.root === now.root && was.q === now.q)) continue;
        seen++;
        const n = ns.find((x) => x.b >= b - 1e-6 && x.b < b + 1);
        if (!n) continue;
        const pc = pcOf(n);
        made += now.toneSet.has(pc) ? (was.toneSet.has(pc) ? 0.45 : 1) : 0;
      }
      const C = seen ? made / seen : 0.5;
      // the line
      let ints = 0, leaps = 0, skips = 0, psr = 0, reps = 0;
      const iv = []; for (let i = 1; i < ns.length; i++) iv.push(ns[i].midi - ns[i - 1].midi);
      iv.forEach((d, i) => {
        if (!d) { reps++; return; }
        ints++; if (Math.abs(d) > 7) leaps++;
        if (Math.abs(d) >= 5 && i + 1 < iv.length && iv[i + 1]) { skips++; if (Math.sign(iv[i + 1]) !== Math.sign(d)) psr++; }
      });
      const M = clamp(1 - 2.5 * (ints ? leaps / ints : 0) - 0.6 * Math.max(0, reps / ns.length - 0.25) + 0.3 * ((skips ? psr / skips : 0.6) - 0.6), 0, 1);
      // the breath: sounding share of the turn, and no run that never stops
      let sound = 0, run = 0, runMax = 0, runStart = ns[0].b;
      ns.forEach((n, i) => {
        sound += Math.min(n.len || n.d, n.d);
        if (i && n.b - (ns[i - 1].b + (ns[i - 1].len || ns[i - 1].d)) >= 0.5) { runMax = Math.max(runMax, run); runStart = n.b; }
        run = n.b + n.d - runStart;
      });
      runMax = Math.max(runMax, run);
      const share = sound / Math.max(1, beats);
      const Bth = clamp(share < 0.3 ? share / 0.3 : share > 0.78 ? 1 - (share - 0.78) / 0.3 : 1, 0, 1) - (runMax > 6 ? 0.25 : 0);
      // the ending
      const last = ns[ns.length - 1], lch = chart.at(start + last.b), lpc = pcOf(last);
      let E = lch.toneSet.has(lpc) ? 0.6 : lch.scaleSet.has(lpc) ? 0.25 : 0;
      if (role === 'answer') E += (lpc === mod(lch.root, 12) || lpc === 0 ? 0.3 : 0) + (last.d >= 1 ? 0.1 : 0);
      else if (role === 'ask') E += lpc !== 0 ? 0.3 : 0;
      else E += 0.15;
      // the conversation: against what you just played, or (if you sat out) what it played last
      const ref = user && user.n >= 2 ? user : own && own.n >= 2 ? own : null;
      let V = 0.5;
      if (ref) {
        const grid = (b) => Math.round(b * 12);
        const U = new Set(ref.rhythm.map((r) => grid(r.b))), P = new Set(ns.map((n) => grid(n.b)));
        let both = 0; for (const t of P) if (U.has(t)) both++;
        const J = both / Math.max(1, U.size + P.size - both);
        const target = ref === user ? 0.6 : 0.45; // an answer keeps about half of the rhythm it heard
        const rhy = clamp(1 - Math.abs(J - target) / 0.6, 0, 1);
        const rp = ref.pitches, k = Math.min(rp.length, ns.length) - 1;
        let same = 0, counted = 0, exact = 0;
        for (let i = 0; i < k; i++) {
          const a = rp[i + 1] - rp[i], b = iv[i];
          if (a === b) exact++;
          if (!a && !b) continue;
          counted++; if (Math.sign(a) === Math.sign(b)) same++;
        }
        const agree = counted ? same / counted : 0.5, con = Math.max(agree, 1 - agree); // kept, or turned over
        const gap = Math.abs(ns[0].midi - rp[rp.length - 1]);
        const pick = ref === user ? (gap <= 5 ? 1 : gap <= 9 ? 0.5 : 0) : 0.5;
        const ratio = ns.length / ref.n, den = ratio >= 0.6 && ratio <= 1.7 ? 1 : clamp(1 - Math.abs(Math.log2(ratio)) / 2, 0, 1);
        const parrot = k >= 3 && exact === k && J > 0.9 ? 0.6 : 0; // the same thing back is not an answer
        V = 0.35 * rhy + 0.25 * con + 0.2 * pick + 0.2 * den - parrot;
      }
      const wV = ref && ref === user ? (role === 'answer' ? 2.4 : 1.8) : 0.5;
      return wV * V + 1 * H + 1.2 * C + 0.8 * E + 0.8 * M + 0.6 * Bth;
    }
    // An opt-in, beat-clock session. The host owns the clock and only
    // supplies input at the current instant. A proposed answer is private
    // until its individual attacks are due. Note-offs have unique owners.
    function openFloor(cfg, room, shared, options) {
      const { chart, tempo, per, inst, set } = cfg;
      const { from=0, until, returning=false, book=shared.themeMemory() } = options;
      const unit = chart.compound ? 1/3 : .25;
      const breath = options.breath ?? Math.max(unit, .112*tempo/60);
      if (!Number.isFinite(from) || !Number.isFinite(until) || from<0 || until<=from ||
          !Number.isFinite(breath) || breath<0) throw RangeError('Exchange window');
      const spb = 60/tempo, held = new Map();
      let now = -Infinity, ready = Infinity, serial=0, turns=0, current=null;
      let phrase=[], queue=[], lastEnd=null, previousRelease=-Infinity;
      function propose(start) {
        const beats=until-start;
        ready=Infinity;
        if (beats<.55) return;
        // Quantise only the remembered contour. A projected note-off
        // never participates in the decision to give the floor back.
        const input=[];
        for (const n of phrase.sort((a,b)=>a.b-b.b || b.vel-a.vel)) {
          if (!input.length || n.b-input[input.length-1].b>.07) input.push(n);
        }
        const line=input.slice(-5);
        if (!line.length) return;
        const part=inst.fam;
        const heard=line.length>=2 ? book.remember(line,start,'call') : null;
        // An ordinary answer quotes the current player, even if an older
        // theme ranks higher. Credit the source we actually use.
        let theme=returning || heard===null ? book.choose(start,{returning,part}) : heard;
        let shape=line;
        if (theme && (returning || line.length<2)) {
          shape=book.voice(theme,{root:line[0].midi});
          // On a reprise, keep the recognisable opening, but take the
          // last pitch and articulation from the person playing now.
          const tail=line[line.length-1], i=shape.length-1;
          shape[i]={...shape[i],midi:tail.midi,vel:tail.vel,d:tail.d};
        }
        const call=shape[shape.length-1];
        const isolated=[call,{...call,b:call.b+unit*2,midi:call.midi-2,vel:call.vel*.8}];
        const turn={start,beats}, role='answer';
        const cue={wait:0,touch:line.reduce((s,n)=>s+n.vel,0)/line.length};
        const rng=RNG(((cfg.seed||1)+turns*16807)>>>0);
        const fit=cell=>{
          const user={n:cell.length,pitches:cell.map(n=>n.midi),vels:cell.map(n=>n.vel),
            touch:cell.map(n=>n.d),rhythm:cell.map(n=>({b:quant(n.b-cell[0].b),d:n.d}))};
          return shared.answerCell({chart,inst,user,role,turn,cue,room,settings:set,
            memory:{turns,lastEnd}});
        };
        let answer=fit(shape);
        if (!answer) { answer=fit(isolated); theme=null; }
        if (!answer) return;
        const {notes}=answer;
        perform(notes,{ per,inst,set,tempo,rng,pink:Pink(rng),chart,startBeat:start,role,
          swingInfo:swingFor(set.swing,cfg.bandStyle,tempo,per.g.soloSwing),intensity:.46+.33*cue.touch });
        shared.phraseReply(notes,{chart,room,cue,inst,turn,settings:set,tempo});
        for (const n of notes) {
          const b=start+n.warpB+n.dt/spb, id=++serial;
          if (b<start || b>=until || n.len<=0) continue;
          queue.push({b,k:'on',id,midi:n.midi,vel:n.vel,theme,orn:n.orn},
            {b:Math.min(until,b+n.len),k:'off',id,midi:n.midi});
        }
        turns++;
      }
      // At the same beat: finish an owned note, receive the new player,
      // then make any remaining attack. No stale off can kill a reattack.
      function advance(beat, input=[]) {
        if (!Number.isFinite(beat) || beat<0 || beat<now || beat>until) throw RangeError('Exchange clock');
        for (const e of input) if (!e || e.id==null || !['on','off'].includes(e.k) ||
            (e.k==='on' && (!Number.isInteger(e.midi) || e.midi<0 || e.midi>127)))
          throw TypeError('Expected identified note edges');
        const out=[];
        function flush(inclusive) {
          if (ready<beat || (inclusive && ready===beat)) propose(ready);
          while (queue.length) {
            const e=queue[0];
            if (e.b>beat || (!inclusive && e.b===beat && e.k==='on')) break;
            queue.shift();
            if (e.k==='on') {
              if (e.theme!=null) book.played(e.theme,e.b);
              current=e; lastEnd=e.midi;
            } else {
              if (current?.id!==e.id) continue;
              current=null;
            }
            out.push({...e});
          }
        }
        flush(false);
        for (const e of input) {
          if (e.k==='on') {
            if (held.has(e.id)) continue;
            if (current) {
              out.push({b:beat,k:'off',id:current.id,midi:current.midi,interrupted:true});
              current=null;
            }
            if (queue.length || beat-previousRelease>chart.bpb) phrase=[];
            queue=[]; ready=Infinity;
            held.set(e.id,{b:beat,midi:e.midi,vel:Number.isFinite(e.vel)?clamp(e.vel,.05,1):.65});
          } else if (held.has(e.id)) {
            const n=held.get(e.id);
            held.delete(e.id);
            if (beat>n.b) {
              phrase.push({...n,d:beat-n.b});
              if (phrase.length>16) phrase.shift();
              previousRelease=beat;
            }
            if (!held.size && phrase.length)
              ready=Math.max(from,Math.ceil((beat+breath)/unit)*unit);
          }
        }
        flush(true);
        now=beat;
        if (beat===until) { held.clear(); queue=[]; phrase=[]; ready=Infinity; }
        return out;
      }
      return {advance,book};
    }

    function Partner(cfg) {
      const rng = RNG(cfg.seed || (Date.now() & 0xffffff));
      const pink = Pink(rng);
      const mem = { turns: 0, lastOwn: null, lastEnd: null, home: null, lineA: null };
      const state = { intensity: 0.38, built: 0 };
      const shared = cfg.conversation === true && root.IntervalBrain;
      const room = shared?.conversationChart?.(cfg.chart, cfg.style || cfg.per.id);
      const self = {
        cfg, mem, rng,
        ...(room && shared.themeMemory ? {openFloor:options=>openFloor(cfg,room,shared,options)} : {}),
        /** The turn order: who plays when, in beats from the first downbeat after the count-in. */
        turnAt(beat) {
          const { chart } = cfg;
          const bpb = chart.bpb;
          const L = Math.max(1, cfg.turnBars) * bpb;
          if (cfg.build && cfg.roles === 'trade') {
            // sawāl-jawāb: exchanges that telescope (L, L, L/2, L/2, L/4, L/4), then a tihai together, then again
            const lens = [L, L, L / 2, L / 2, Math.max(bpb / 2, L / 4), Math.max(bpb / 2, L / 4)].map((x) => Math.max(chart.compound ? bpb : 2, x));
            const cycle = lens.reduce((a, b) => a + b, 0) * 2 + bpb * 2;
            const k = Math.floor(beat / cycle), r = beat - k * cycle;
            let t = 0;
            for (let i = 0; i < lens.length; i++) {
              for (const who of ['partner', 'you']) { if (r < t + lens[i]) return { owner: who, start: k * cycle + t, beats: lens[i], idx: k * 20 + i * 2 + (who === 'you' ? 1 : 0), stage: i }; t += lens[i]; }
            }
            return { owner: 'partner', start: k * cycle + t, beats: bpb * 2, idx: k * 20 + 19, tihai: true };
          }
          const pair = Math.floor(beat / (2 * L)), r = beat - pair * 2 * L;
          const first = cfg.roles === 'answer' ? 'you' : 'partner';
          const second = first === 'you' ? 'partner' : 'you';
          return r < L ? { owner: first, start: pair * 2 * L, beats: L, idx: pair * 2 } : { owner: second, start: pair * 2 * L + L, beats: L, idx: pair * 2 + 1 };
        },
        /** Plan the partner's turn that starts at `start` (absolute beat). user: what you tapped in your last turn. */
        plan(turn, user) {
          const { chart, per, inst, set, tempo } = cfg;
          const role = cfg.roles === 'ask' ? 'ask' : cfg.roles === 'answer' ? 'answer' : atCadence(chart, turn.start + turn.beats) ? 'answer' : rng.chance(0.5) ? 'ask' : 'say';
          if (turn.tihai) return self.tihai(turn);
          // Durations are measured beats, not guesses from the next tap.
          // A hold may cover this entire response. Remember only phrases
          // actually played, including when a subsequent turn is empty.
          const wait = room && Number.isFinite(user?.release) ? Math.max(0, user.release - turn.start) : 0;
          const strength = room && user?.vels?.filter(Number.isFinite);
          const cue = { wait, touch: strength?.length ? clamp(strength.reduce((a,b)=>a+b,0)/strength.length,0,1) : .65 };
          if (room && wait >= turn.beats - .4) {
            mem.turns++;
            return { notes: [], role, meta: { role, rel: 'listen', wait, caption: '' } };
          }
          // band director v1: what the band does under this turn, and how hard it is playing
          const band = cfg.director ? cfg.director.forTurn(turn) : null;
          const intensity = band ? lerp(state.intensity, band.intensity, 0.6) : state.intensity;
          const spec = { chart, startBeat: turn.start, beats: turn.beats, role, per, set, inst, memory: mem, user, intensity, rng, tempo, shuffle: cfg.bandStyle && cfg.bandStyle.sub === 3, band };
          const ownLex = mem.ownLex || null;
          // partner v4: a "new" idea that opens with the same four moves as one of the last two turns is not new; plan it
          // again (twice at most), with the memory it started from
          const keep = { devChain: mem.devChain, lastEnd: mem.lastEnd, lexRecent: (mem.lexRecent || []).slice() };
          const openOf = (ns) => ns.slice(1, 5).map((n, i) => n.midi - ns[i].midi).join(',');
          const once = () => {
            let r = planTurn(spec);
            for (let tries = 0; tries < 2 && (r.meta.rel === 'new' || r.meta.rel === 'continue') && r.notes.length >= 5 && (mem.opens || []).includes(openOf(r.notes)); tries++) {
              Object.assign(mem, { devChain: keep.devChain, lastEnd: keep.lastEnd, lexRecent: keep.lexRecent.slice() });
              r = planTurn(spec);
            }
            return r;
          };
          const cell = room && (wait || mem.turns % 2 === 0) && !band?.stops?.length && !band?.fillEnd
            && shared.answerCell({ chart, inst, user, role, turn, cue, room, settings:set, memory:mem });
          let { notes, meta } = cell || once();
          if (cell) { mem.lastEnd = notes[notes.length-1].midi; mem.devChain = 0; }
          // quality v1 (deep): weigh many answers and play the one a listener would pick (judge, above). Each is planned
          // from the same memory; the memory the chosen one leaves is the memory kept. Quick (one answer) is unchanged.
          const K = cfg.candidates != null ? cfg.candidates : root.IntervalQuality && root.IntervalQuality.partnerCandidates ? root.IntervalQuality.partnerCandidates() : 1;
          // The planner's own decisions stand: what kind of turn this is (a new idea, a development, a recall) and whether it
          // quotes a lick from the book. A quoted lick is played as written; otherwise only turns of the same kind compete.
          if (!cell && K > 1 && notes.length && !meta.lex) {
            const after = () => ({ devChain: mem.devChain, lastEnd: mem.lastEnd, lexRecent: (mem.lexRecent || []).slice() });
            const jc = { chart, start: turn.start, beats: turn.beats, role, user, own: mem.lastOwn };
            let best = { notes, meta, mem: after(), enter: spec.enterOnOne, score: judge(notes, meta, jc) };
            const first = best.score, meta0 = meta;
            for (let k = 1; k < K; k++) {
              Object.assign(mem, { devChain: keep.devChain, lastEnd: keep.lastEnd, lexRecent: keep.lexRecent.slice() });
              spec.enterOnOne = undefined;
              const r = once();
              if (!r.notes.length || r.meta.lex || r.meta.rel !== meta0.rel) continue;
              const sc = judge(r.notes, r.meta, jc);
              if (sc > best.score) best = { notes: r.notes, meta: r.meta, mem: after(), enter: spec.enterOnOne, score: sc };
            }
            ({ notes, meta } = best);
            Object.assign(mem, best.mem); spec.enterOnOne = best.enter;
            meta.weighed = K; meta.judged = +best.score.toFixed(2); meta.judgedFirst = +first.toFixed(2);
          }
          if (!room && notes.length >= 5) { mem.opens = [...(mem.opens || []), openOf(notes)].slice(-2); }
          if (band) bandFit(notes, band, turn, spec);
          if (room) {
            notes = notes.filter(n => n.b >= wait - 1e-6 && n.b < turn.beats - .05);
            meta.wait = wait;
            if (wait && notes.length && notes[0].lexOrn?.legato)
              notes[0].lexOrn = { ...notes[0].lexOrn, legato:false };
          }
          // partner v3: a development of one of its licks keeps the lick's name (for the lick book on the screen)
          meta.devLex = /Own$|^sideslip$/.test(meta.rel) ? ownLex : meta.rel === 'recall' ? mem.homeLex || null : meta.rel === 'aab' ? mem.lineALex || null : null;
          const lexNow = meta.lex ? meta.lex.id : meta.devLex;
          perform(notes, { per, inst, set, tempo, swingInfo: swingFor(set.swing, cfg.bandStyle, tempo, per.g.soloSwing), rng, pink, intensity, chart, startBeat: turn.start, role });
          if (band) {
            // entering with the band's crash, or hitting with the band in stop-time: those notes lean in
            for (const nn of notes) if ((spec.enterOnOne && nn.b < 0.01) || nn.withBand) nn.vel = clamp(nn.vel + 0.1, 0, 1);
            meta.band = band.tacet.length ? 'break' : band.stops.length ? 'stop' : band.moment ? band.moment : band.drumsOnly ? 'drums' : band.thin > 0.5 ? 'thin' : band.fillEnd ? 'fill' : spec.enterOnOne ? 'in' : null;
          }
          if (room) {
            shared.phraseReply(notes, { chart, room, cue, inst, turn, settings:set, tempo });
            if (notes.length >= 5) mem.opens = [...(mem.opens || []), openOf(notes)].slice(-2);
            if (notes.length) {
              const last = notes[notes.length-1];
              meta.endPc = mod(last.midi-chart.tonicPc,12);
              meta.endChord = chart.at(turn.start+last.b);
              mem.lastEnd = last.midi;
            } else {
              Object.assign(mem, keep);
              meta.rel = 'listen';
            }
          }
          const ph = phraseOf(notes, turn.start);
          if (notes.length) {
            if (!mem.home && notes.length >= 3) { mem.home = ph; mem.homeLex = lexNow; }
            const formBar = Math.floor(mod(turn.start, chart.length) / chart.bpb);
            if (formBar <= 1 && notes.length >= 2) { mem.lineA = ph; mem.lineALex = lexNow; }
            mem.lastOwn = ph; mem.ownLex = lexNow;
          }
          mem.turns++;
          // the arc: intensity climbs over a few exchanges, peaks, then settles (and the band's form resets it)
          state.intensity += rng.range(0.06, 0.14);
          if (state.intensity > 0.95) state.intensity = rng.range(0.3, 0.42);
          meta.caption = caption(meta, notes, chart, role);
          return { notes, meta, role };
        },
        /** A tihai: one short figure three times, the last stroke landing on the downbeat that follows. */
        tihai(turn) {
          const { chart, per, inst, set, tempo } = cfg;
          const ch = chart.at(turn.start);
          const lo = inst.center - 4;
          const pcs = chart.minorKey ? [7, 3, 0] : [7, 4, 0];
          const fig = pcs.map((pc) => { let m = chart.tonicPc + pc; while (m < lo) m += 12; return m; });
          const p = 1, g = (turn.beats - 3 * p) / 2;
          const notes = [];
          for (let r = 0; r < 3; r++) fig.forEach((m, j) => notes.push({ b: r * (p + g) + j * (p / 2), d: p / 2, midi: m, strong: j === 0, target: true }));
          const last = notes[notes.length - 1]; last.b = turn.beats; last.d = 1; last.final = true;
          perform(notes, { per, inst, set, tempo, swingInfo: swingFor(set.swing, cfg.bandStyle, tempo, per.g.soloSwing), rng, pink, intensity: 0.9, chart, startBeat: turn.start, role: 'answer' });
          for (const n of notes) n.vel = clamp(n.vel + 0.12, 0, 1);
          return { notes, meta: { type: 'tihai', caption: 'A tihai: three times, landing on the one', role: 'answer' }, role: 'answer' };
        },
        /** Your phrase, from taps on the neck: [{ beat (from your turn's start), midi }] → a phrase the partner can answer. */
        hear(taps, turn) {
          if (!taps || !taps.length) return null;
          const q = taps.map(t => {
            let b = quant(t.beat);
            if (room && t.beat < turn.beats && b >= turn.beats) b = t.beat;
            return { b, midi:t.midi, vel:t.vel, bendSemis:t.bendSemis, tap:t };
          }).filter(t => t.b >= -.25 && t.b < turn.beats && (!room || t.tap.beat < turn.beats));
          if (!q.length) return null;
          q.sort((a, b) => a.b - b.b);
          const ded = q.filter((t, i) => i === 0 || t.b - q[i - 1].b > 0.05);
          const rhythm = ded.map((t, i) => ({ b: Math.max(0, t.b), d: Math.min(1.5, (ded[i + 1] ? ded[i + 1].b : turn.beats) - t.b), strong: Math.abs(t.b - Math.round(t.b)) < 0.01 }));
          const vels = ded.map((t) => (t.vel != null ? t.vel : 0.72));
          const bends = ded.map((t) => (t.bendSemis != null ? t.bendSemis : 0));
          const phrase = { rhythm, pitches: ded.map((t) => t.midi), vels, bends, startBeat: turn.start, n: ded.length };
          if (room) {
            const duration = t => Number.isFinite(t.d) && t.d > 0 ? t.d : null;
            if (ded.some(t=>duration(t.tap))) phrase.touch = ded.map(t=>duration(t.tap));
            // Duplicate onsets may contain a longer sustained voice. Use
            // its unrounded release, including a late attack near the seam.
            for (const t of taps) if (Number.isFinite(t.beat) && t.beat >= -.25 && t.beat < turn.beats && duration(t))
              phrase.release = Math.max(phrase.release ?? -Infinity, turn.start+t.beat+t.d);
          }
          return phrase;
        },
        resetArc() { state.intensity = 0.38; },
        get intensity() { return state.intensity; },
      };
      return self;
    }
    const quant = (b) => { const s = Math.round(b * 4) / 4, t = Math.round(b * 3) / 3; return Math.abs(t - b) < Math.abs(s - b) - 0.02 ? t : s; };
    function atCadence(chart, endBeat) {
      const ch = chart.at(endBeat - 0.01), nx = chart.at(endBeat + 0.01);
      return (ch.root !== 0 && (ch.root === 7 || ch.kind === 'dom') && nx.root === 0) || mod(endBeat, chart.length) < 0.01;
    }

    const _IVP = (typeof window !== 'undefined' && window.IntervalPitch) || null;
    const PC_NAMES_S = _IVP ? _IVP.SHARPS : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    const PC_NAMES_F = _IVP ? _IVP.FLATS : ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    const ROLE_WORD = { R: 'root', b3: '♭3rd', 3: '3rd', '3*': '3rd', 'b3*': '♭3rd', 5: '5th', b5: '♭5th', '#5': '♯5th', 6: '6th', b7: '♭7th', 7: '7th' };
    /** One line on what the partner just did, in plain words. */
    function caption(meta, notes, chart, role) {
      if (!notes.length) return '';
      const last = notes[notes.length - 1];
      const ch = meta.endChord;
      const keyDeg = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'][last.pc];
      const r = ch && ch.role[last.pc];
      const where = last.pc === 0 ? 'home' : r ? `the ${ROLE_WORD[r] || r} of the chord` : `the ${keyDeg} of the key`;
      const head = meta.relText ? meta.relText.charAt(0).toUpperCase() + meta.relText.slice(1) : role === 'ask' ? ({ line: 'A running line', lick: 'A short lick', melody: 'A sung phrase', riff: 'A rhythmic figure', expressive: 'A few long notes' }[meta.type] || 'A phrase') : ({ line: 'A line', lick: 'A lick', melody: 'A melody', riff: 'A figure', expressive: 'Long notes' }[meta.type] || 'A phrase');
      const tail = role === 'ask' ? `, stopping on ${where} — a question` : role === 'answer' ? (last.pc === 0 ? ', landing home' : `, landing on ${where}`) : `, ending on ${where}`;
      meta.ending = tail.slice(2);
      return head + tail + '.';
    }

    // ---------------------------------------------------------------- band director v1
    // The band behind the call and answer is directed chorus by chorus, the way a rhythm section plays behind
    // soloists: it marks the form with fills (the bigger the boundary, the bigger the fill: a pickup at two bars, a
    // beat at four, half a bar or more at the end of a chorus), crashes into new phrases, and tells a story across
    // choruses (solos tend to rise in intensity: Frieler et al. 2016, "Telling a Story"; Gary Burton on building over
    // choruses), resetting with something special: stop-time (hits on the one, the soloist fills the gaps), a solo
    // break (the band stops for a bar or two and the soloist plays alone, landing on the one where it comes back), or a
    // breakdown (the band thins out, then builds back). It supports more than it leads (Hodson): fills inside a
    // soloist's turn are rarer than at the handover, and what you play feeds the next chorus's energy.
    // The plan is a pure function of the chorus number, the seed and what it has heard, made once and then fixed, so
    // the band (arranging each pass of the loop) and the partner (planning each turn) read the same plan.
    const BAND_FAMILY = {
      pop: 'rock', rock: 'rock', indie: 'rock', punk: 'rock', ska: 'rock', citypop: 'rock', motown: 'soul', prog: 'rock',
      shuffle: 'shuffle', slowblues: 'shuffle', gospel: 'soul', sixeight: 'soul', jazz: 'jazz', jazzwaltz: 'jazz',
      funk: 'funk', neosoul: 'soul', afrobeat: 'funk', gfunk: 'funk', disco: 'funk', bossa: 'latin', samba: 'latin', salsa: 'latin',
      cumbia: 'latin', rumba: 'latin', reggae: 'reggae', country: 'country', twostep: 'country', metal: 'metal',
      thrash: 'metal', powermetal: 'metal', doom: 'metal', death: 'metal', blackmetal: 'metal', djent: 'metal', nwobhm: 'rock', stoner: 'rock', hardcore: 'rock', prog70s: 'rock',
      house: 'electronic', trance: 'electronic', acid: 'electronic', synthwave: 'electronic', synthpop: 'electronic', electropop: 'electronic',
      italo: 'electronic', chiptune: 'electronic', trap: 'electronic', dembow: 'electronic', hiphop: 'hiphop', lofi: 'hiphop',
      ballad: 'soft', folk: 'soft', celtic: 'soft',
    };
    // what each kind of band does when it does something special, and where its stop-time hits fall (beats from the
    // bar's start): blues and rock hit the one; jazz the Charleston (one and the "and" of two); funk the one and its
    // last sixteenth; a salsa cierre three strokes across the bar; metal a stab and its echo
    const SPECIALS = {
      rock: { stop: 1, break: 1, breakdown: 1, hits: [0] },
      shuffle: { stop: 1.4, break: 1.2, breakdown: 0.7, hits: [0], breakBars: 1 },
      soul: { stop: 1, break: 0.8, breakdown: 1, hits: [0, 2.5] },
      jazz: { stop: 0.9, break: 1.4, breakdown: 0.6, hits: [0, 1.5] },
      funk: { stop: 1, drums: 1.4, breakdown: 0.6, hits: [0, 0.75] },
      latin: { stop: 1.2, break: 1, breakdown: 0.6, hits: [0, 1.5, 3] },
      reggae: { dub: 1.5, stop: 0.4, hits: [0] },
      country: { stop: 1.2, break: 1, breakdown: 0.6, hits: [0] },
      metal: { stop: 1.4, break: 0.6, breakdown: 0.8, hits: [0, 0.5] },
      electronic: { breakdown: 1.6, drums: 0.6 },
      hiphop: { breakdown: 0.8, drums: 1 },
      soft: { breakdown: 1 },
    };
    // band moments v1 (3 Dec 2026): figures of the style's own, written in the band's moments.js and played by its
    // arranger (a bar's `moment`): a metal band's breakdown ("mosh": half-time, the guitars chugging on the kick),
    // half-time, a blast, a gallop, one guitar alone before the band crashes back in; a riser in dance music. A band
    // keeps its family's specials and adds its own; the thin "breakdown" is not what a metal band means by the word, so
    // metal bands (doom apart, which is half-time already) play the real one. A figure is only chosen when the band
    // has it at this tempo and in this metre (figureOK). Keep the kinds in step with moments.js.
    Object.assign(SPECIALS.metal, { breakdown: 0, mosh: 1.4, halftime: 0.8, alone: 0.9 });
    Object.assign(SPECIALS.rock, { halftime: 0.8, alone: 0.7 });
    Object.assign(SPECIALS.electronic, { riser: 1.2 });
    const SPECIALS_STYLE = {
      thrash: { blast: 0.6, gallop: 0.6, halftime: 1.1 }, death: { blast: 0.8, halftime: 1.1 }, blackmetal: { blast: 0.8, mosh: 0.5, halftime: 1.1 },
      doom: { mosh: 0, halftime: 0, breakdown: 0.8 }, djent: { mosh: 1.8, halftime: 0.6 }, powermetal: { gallop: 1 },
      nwobhm: { gallop: 1.2 }, hardcore: { mosh: 1.4, breakdown: 0 }, punk: { halftime: 1.2 }, stoner: { alone: 1.1 }, motown: { halftime: 0 },
    };
    const FIGURES = new Set(['mosh', 'halftime', 'blast', 'gallop', 'double', 'riser']);
    const NO_CRASH = new Set(['reggae', 'hiphop']);
    const ARCS = {
      steady: ['groove'],
      lively: ['settle', 'groove', 'lift', 'peak', 'special'],
      wild: ['groove', 'lift', 'peak', 'special'],
    };
    const ROLE_DE = { settle: 0, groove: 0, lift: 1, peak: 1, special: 0 };
    function Director(cfg) {
      const { chart } = cfg;
      const n = chart.bars.length, bpb = chart.bpb;
      const C = n >= 8 ? n : n * Math.ceil(8 / n); // a chorus: the form, or enough loops of a short one to make eight bars
      const fam = cfg.family || BAND_FAMILY[cfg.style] || 'rock';
      const seed = (cfg.seed >>> 0) || 1;
      const plans = new Map();
      const heard = { heat: 0.6, turns: 0, seen: new Set() };
      // band moments v1: does the band have this figure, at this tempo, in this metre? (No table, no figure: the
      // partner must never play to a breakdown the band is not playing.)
      const figureOK = (k) => {
        if (!FIGURES.has(k)) return true;
        const IB = root.IntervalBand, T = IB && IB.moments ? IB.moments() : null;
        if (!T || !T.pat || !T.pat[k] || bpb !== 4 || chart.compound) return false;
        if (cfg.bandStyle && cfg.bandStyle.sub && cfg.bandStyle.sub !== 4) return false;
        const lim = T.lim && T.lim[k], tp = cfg.tempo || 0;
        if (lim && tp && (tp < lim[0] || tp > lim[1])) return false;
        return !!(IB.momentBar && IB.momentBar({ kind: k }, cfg.style));
      };
      const self = {
        cfg, C, fam, mode: cfg.mode || 'lively',
        /** What you played in a turn of yours (taps per beat feed the band's energy). */
        observe(idx, taps, beats) {
          if (heard.seen.has(idx)) return; heard.seen.add(idx);
          const rate = (taps || 0) / Math.max(1, beats || 1);
          heard.heat = heard.heat * 0.6 + rate * 0.4; heard.turns++;
        },
        /** The plan for one chorus: its role and a plan per bar ({ de, fill, crash, stop, tacet, mute, walk }). */
        chorus(c) {
          if (plans.has(c)) return plans.get(c);
          const rng = RNG(seed * 7919 + c * 104729 + 17);
          const mode = self.mode in ARCS ? self.mode : 'lively';
          const arc = ARCS[mode];
          let role = arc[c % arc.length];
          // what you are doing moves it: a busy turn or two lifts a settled chorus; silence never forces a peak
          if (mode !== 'steady' && heard.turns && heard.heat > 1.6 && (role === 'settle' || role === 'groove')) role = 'lift';
          if (mode !== 'steady' && heard.turns >= 2 && heard.heat < 0.12 && role === 'peak') role = 'lift';
          let special = null;
          if (role === 'special') {
            const opts = Object.entries({ ...(SPECIALS[fam] || SPECIALS.rock), ...(SPECIALS_STYLE[cfg.style] || {}) }).filter(([k, w]) => typeof w === 'number' && w > 0 && k !== 'breakBars' && !(k === 'stop' && chart.compound) && figureOK(k) && !(k === 'alone' && C < 4));
            const prev = c > 0 && plans.get(c - arc.length) ? plans.get(c - arc.length).special : null;
            special = opts.length ? rng.weighted(opts.map(([k, w]) => [k, k === prev ? w * 0.25 : w])) : null;
            if (!special) role = 'groove';
          }
          const peakDe = mode === 'wild' ? 2 : 1;
          const de0 = role === 'peak' ? peakDe : ROLE_DE[role] || 0;
          const bars = Array.from({ length: C }, () => ({ de: de0 }));
          const S = SPECIALS[fam] || SPECIALS.rock;
          // ---- the special
          let tacetFrom = Infinity, stopTo = 0;
          if (special === 'stop') {
            stopTo = C >= 12 ? 4 : 2;
            const hits = (S.hits || [0]).filter((h) => h < bpb);
            for (let b = 0; b < stopTo; b++) bars[b].stop = { hits, crash: b === 0 };
          } else if (special === 'break') {
            const nb = S.breakBars || (C >= 8 ? 2 : 1);
            tacetFrom = C - nb;
            for (let b = tacetFrom; b < C; b++) bars[b].tacet = { hit: b === tacetFrom };
          } else if (special === 'drums') {
            // the drums alone for two bars (the funk "break" that hip-hop was built on)
            tacetFrom = C - 2;
            for (let b = tacetFrom; b < C; b++) bars[b].mute = { bass: true, keys: true, gtr: true, synth: true };
          } else if (special === 'breakdown' || special === 'dub') {
            for (let b = 0; b < C; b++) {
              bars[b].de = special === 'dub' ? -1 : -2;
              bars[b].mute = fam === 'electronic' ? (b < C / 2 ? { drums: true } : {}) : special === 'dub' ? { keys: true, gtr: true, synth: true } : { keys: true, synth: true, gtr: true };
            }
            if (fam === 'electronic') for (let b = C / 2; b < C; b++) bars[b].de = -1;
          }
          // band moments v1: the figures. A breakdown or half-time takes the chorus (its last eight bars when it is
          // longer); a blast or a riser its last two bars, a gallop its last four; "alone" its first two.
          let alone = false;
          if (FIGURES.has(special)) {
            const span = special === 'blast' || special === 'riser' ? 2 : special === 'gallop' || special === 'double' ? Math.min(C, 4) : Math.min(C, 8), from = C - span, v = rng.int(0, 7);
            for (let b = from; b < C; b++) {
              bars[b].moment = { kind: special, v, i: b - from };
              if (special === 'blast' || special === 'double') bars[b].de = Math.max(bars[b].de, 1);
              if (special === 'riser') { bars[b].moment.r = [0.45 + (0.55 * (b - from)) / span, 0.45 + (0.55 * (b - from + 1)) / span]; bars[b].mute = { bass: true }; }
            }
            if (from > 0) { bars[from].crash = !NO_CRASH.has(fam); bars[from - 1].fill = { beats: 1, kind: 'normal', pick: v }; }
          } else if (special === 'alone') {
            alone = true;
            bars[0].mute = { drums: true, bass: true, keys: true, synth: true };
            bars[1].mute = { bass: true, keys: true, synth: true }; bars[1].moment = { kind: 'alone' }; bars[1].fill = { beats: Math.min(bpb, 2), kind: 'build', pick: rng.int(0, 7) };
            if (C > 2) bars[2].crash = true;
          }
          // ---- fills: how big a boundary each bar ends on, whether a turn changes hands there
          const P = mode === 'wild' ? 1.4 : 1;
          const nextPlan = () => plans.get(c + 1); // only known if already made (never forced here)
          for (let b = 0; b < C; b++) {
            const B = bars[b];
            if (B.stop || B.tacet || b + 1 === tacetFrom || B.fill || (alone && b < 2) || (B.moment && B.moment.r)) continue; // no fill into a break: the break is the event
            const end = b + 1;
            const lvl = end === C ? 4 : end % n === 0 && n >= 4 ? 3 : end % 8 === 0 ? 3 : end % 4 === 0 ? 2 : end % 2 === 0 ? 1 : 0;
            if (!lvl) continue;
            const absEnd = (c * C + end) * bpb;
            const handover = cfg.turnAt ? cfg.turnAt(absEnd - 0.01).idx !== cfg.turnAt(absEnd + 0.01).idx : false;
            const inYours = cfg.turnAt && !handover && cfg.turnAt(absEnd - 0.01).owner === 'you';
            let p = mode === 'steady' ? [0, 0, 0.1, 0.25, 0.85][lvl] : [0, 0.12, 0.42, 0.62, 0.96][lvl];
            if (handover && mode !== 'steady') p += lvl >= 2 ? 0.2 : 0.15;
            if (inYours) p *= 0.5; // behind a soloist the drummer stays out of the way
            if (mode !== 'steady') p = Math.min(1, p * P);
            if (!rng.chance(p)) continue;
            let beats = lvl === 4 ? (role === 'peak' || role === 'lift' || special === 'breakdown' ? 2 : 1) : lvl === 3 ? 1 : lvl === 2 ? (rng.chance(0.6) ? 1 : 0.5) : 0.5;
            if (mode === 'wild' && lvl >= 3) beats = Math.min(bpb, beats * 2);
            if (mode === 'steady') beats = lvl === 4 ? 1 : 0.5;
            // into a bigger chorus: a build (the whole bar when the band is about to peak); out of one: a soft fill
            let kind = 'normal';
            const nextDe = end === C ? (nextPlan() ? nextPlan().bars[0].de : role === 'lift' ? peakDe : role === 'peak' ? 0 : de0) : bars[end].de;
            if (end === C && (nextDe > B.de || special === 'breakdown' || special === 'dub')) { kind = 'build'; if (mode !== 'steady') beats = Math.max(beats, special ? bpb : 2); }
            else if (nextDe < B.de - 1) kind = 'soft';
            if (fam === 'hiphop') kind = 'drop';
            B.fill = { beats: Math.min(bpb, beats), kind, pick: rng.int(0, 7) };
            if (lvl >= 3 && fam !== 'electronic') B.walk = true;
            // the crash on the next one (the end of the chorus crashes the next chorus's first bar)
            if (end < C && !NO_CRASH.has(fam) && lvl >= 2 && beats >= 1) bars[end].crash = true;
          }
          // the top of every chorus but a quiet one, and the band's return after stop-time or a break
          if (!NO_CRASH.has(fam) && special !== 'breakdown' && special !== 'dub' && !alone && (c > 0 || cfg.intro)) bars[0].crash = !bars[0].stop || bars[0].stop.crash;
          if (stopTo && stopTo < C && !NO_CRASH.has(fam)) bars[stopTo].crash = true;
          const plan = { c, role, special, bars };
          plans.set(c, plan);
          return plan;
        },
        /** The plan for an absolute bar (from the first downbeat after the count-in). */
        bar(abs) { const c = Math.floor(abs / C); return self.chorus(c).bars[abs - c * C]; },
        /** What the band does on pass k of the loop (the transport asks once per pass). */
        cycle(k) {
          const bars = [];
          for (let i = 0; i < n; i++) bars.push(self.bar(k * n + i));
          // band director v1: a chorus that starts with the next pass ends on this pass's last bar
          return { bars, intro: k === 0 && cfg.intro ? { pick: seed % 4 } : null };
        },
        /** The chorus at a beat: its role and special (for the screen). */
        at(beat) { const abs = Math.floor(beat / bpb); const c = Math.floor(abs / C); const p = self.chorus(c); return { c, role: p.role, special: p.special, bar: abs - c * C, plan: p.bars[abs - c * C] }; },
        /** Everything the band does around a turn, in beats from the turn's start, for the partner to play with it. */
        forTurn(turn) {
          const b0 = Math.floor(turn.start / bpb), b1 = Math.ceil((turn.start + turn.beats) / bpb);
          const out = { fills: [], stops: [], tacet: [], thin: 0, de: 0, crashAtStart: false, fillBefore: null, fillEnd: null, breakEnds: false, drumsOnly: false, moment: null };
          let deSum = 0, nb = 0; const mk = {};
          for (let a = b0; a < b1; a++) {
            const B = self.bar(a), rel = a * bpb - turn.start;
            deSum += B.de || 0; nb++;
            if (B.fill) out.fills.push({ start: rel + bpb - B.fill.beats, beats: B.fill.beats });
            if (B.stop) out.stops.push(...B.stop.hits.map((h) => rel + h));
            if (B.tacet) out.tacet.push({ start: rel, end: rel + bpb });
            if (B.mute && (B.mute.keys || B.mute.drums)) out.thin++;
            if (B.mute && B.mute.bass && !B.mute.drums && !B.moment) out.drumsOnly = true;
            if (B.moment) mk[B.moment.kind] = (mk[B.moment.kind] || 0) + 1; else if (B.mute && B.mute.drums && B.mute.bass && !B.mute.gtr) mk.alone = (mk.alone || 0) + 1;
          }
          // band moments v1: the figure most of this turn is played over (half of its bars or more)
          for (const k in mk) if (mk[k] * 2 >= nb && (!out.moment || mk[k] > mk[out.moment])) out.moment = k;
          out.de = nb ? deSum / nb : 0;
          out.thin = nb ? out.thin / nb : 0;
          const prevBar = b0 - 1 >= 0 ? self.bar(b0 - 1) : null;
          if (prevBar && prevBar.fill && Math.abs(b0 * bpb - turn.start) < 1e-6) out.fillBefore = { beats: prevBar.fill.beats };
          const first = self.bar(b0);
          out.crashAtStart = !!(first.crash && Math.abs(b0 * bpb - turn.start) < 1e-6);
          const lastFill = out.fills.find((f) => Math.abs(f.start + f.beats - turn.beats) < 1e-6);
          if (lastFill) out.fillEnd = lastFill;
          out.breakEnds = out.tacet.some((t) => Math.abs(t.end - turn.beats) < 1e-6);
          // how hard the partner should play over this: the band's level, a break is a showcase, a breakdown is quiet
          // (band moments v1) a blast or a gallop is the band flat out; a breakdown is heavy, not busy; alone is space
          out.intensity = clamp(0.5 + 0.2 * out.de + (out.tacet.length ? 0.25 : 0) + (out.stops.length ? 0.1 : 0) - 0.25 * out.thin + ({ blast: 0.3, gallop: 0.2, double: 0.2, riser: 0.15, mosh: 0.1, alone: -0.15 }[out.moment] || 0), 0.15, 0.95);
          return out;
        },
      };
      return self;
    }


    // ---------------------------------------------------------------- real phrases v1
    // GuitarSet (Xi, Bittner, Pauwels, Ye, Bello; ISMIR 2018; CC BY 4.0): six guitarists soloing on a steel-string
    // acoustic over three progressions in five styles, every note annotated (inst/gs-<style>.json, built by
    // dev/tools/make_gs.py.txt). The partner's own planner stays the mind: it hears your call and sketches its answer
    // (where to play, how busy, which register and contour, where to land). realize() plays that sketch with real
    // playing: it cuts the solos into cells at their own note onsets and strings cells together, phrase by phrase, so
    // that they follow the sketch's rhythm and shape, fit the chords where they land, and join where a player would
    // have moved on. A cell is played at the song's tempo and in its key by time-stretching and pitch-shifting
    // (Signalsmith Stretch, in Voices); the cost of every choice keeps those moves small, and a run that simply goes on
    // in the same recording costs least of all (no join at all). What it plays is reported back as notes, so the
    // screen lights the notes you actually hear.
    const GS_STYLE = { blues: 'rock', rock: 'rock', metal: 'rock', jazz: 'jazz', funk: 'funk', soul: 'funk', latin: 'bossa', folk: 'songwriter', country: 'songwriter', pop: 'songwriter', classical: 'songwriter', ambient: 'songwriter' };
    // real phrases v2, the electric partner: the driven electric tones play the rock solos' pickup recordings (inst/gsd-rock)
    // into the captured amp, where the persona is one a rock player's phrases suit
    const GSD_STYLE = { blues: 'rock', rock: 'rock', metal: 'rock' };
    const GS_PHASES = 24; // phase buckets per beat (a cell starts where its first note falls in the beat)
    /** Index a style's phrase library once: events (notes that start together), their beats, and where each can start. */
    function gsIndex(meta) {
      const ex = meta.ex.map((e, xi) => {
        const ev = [];
        for (const [t, d, m, s, v] of e.notes) {
          const last = ev[ev.length - 1];
          if (last && t - last.t < 0.03) { last.n.push([t, d, m, s, v]); if (m > last.m) { last.m = m; last.d = d; } last.v = Math.max(last.v, v); last.end = Math.max(last.end, t + d); continue; }
          ev.push({ t, m, d, v, end: t + d, n: [[t, d, m, s, v]] });
        }
        let reach = -1;
        for (let k = 0; k < ev.length; k++) {
          const E = ev[k];
          E.b = (E.t - e.beat0) / e.spb;
          E.ph = mod(E.b, 1);
          // a rest before this event: nothing was sounding for a fifth of a beat or more
          E.restBefore = k === 0 || E.t - reach > 0.2 * e.spb;
          reach = Math.max(reach, E.end);
        }
        for (let k = 0; k < ev.length; k++) ev[k].restAfter = k === ev.length - 1 || ev[k + 1].restBefore;
        // the chord under a source beat (absolute root pitch class and kind)
        const ch = e.chords;
        const chordAt = (b) => { let c = ch[0]; for (const x of ch) if (b + 1e-6 >= x[0]) c = x; return c; };
        for (const E of ev) { const c = chordAt(E.b); E.root = c[1]; E.kind = c[2]; }
        // real phrases v2: how far the take sits from concert pitch (the median of its held notes' cents, in semitones).
        // GuitarSet's guitars measure 6 cents sharp at the median and up to 20 (the annotations and the audio agree to a
        // few cents); played against a band in tune that is a sour edge on every held note, so the take is tuned as it plays
        const fr = e.notes.filter((n) => n[1] >= 0.15).map((n) => n[2] - Math.round(n[2])).filter((x) => Math.abs(x) < 0.4).sort((a, b) => a - b);
        const tu = fr.length >= 8 ? fr[fr.length >> 1] : 0;
        return { xi, id: e.id, player: e.player, tempo: e.tempo, spb: e.spb, beat0: e.beat0, tonic: e.key[0], minor: e.key[1] === 'minor', part: e.part, g: e.g || 0, tu, ev };
      });
      // where cells can start, by the phase of their first note in the beat
      const bucket = Array.from({ length: GS_PHASES }, () => []);
      ex.forEach((e) => e.ev.forEach((E, k) => { if (E.n.length <= 3) bucket[Math.round(E.ph * GS_PHASES) % GS_PHASES].push([e.xi, k]); }));
      return { meta, ex, bucket };
    }
    const wrap6 = (x) => { x = mod(x, 12); return x > 5 ? x - 12 : x; };
    const GS_SHIFT_COST = [0, 0.25, 0.5, 0.9, 1.4, 2, 3];
    /**
     * Realize a planned turn with real phrases.
     *  idx: gsIndex(...); sketch: the planned notes (b, d, midi, vel, warpB: beats from the turn's start);
     *  o: { chart, start (absolute beat of the turn), beats, tempo, rng, avail(part) → bool, used: Map(key → turn), turnNo,
     *       lo, hi (the instrument's range), width (beam), tries (cells tried per step) }
     * Returns { notes, segs, covered, phrases }: notes as the scheduler wants them (the first note of each cell carries `seg`);
     * a phrase no cell sequence could cover is returned as the sketch's own notes (they play on the sampled guitar).
     *
     * real phrases v2 (Owner, 1 Dec: "a little sporadic and had a sour note here and there"). v1 matched the sketch
     * onset by onset with cells of up to nine notes: 2.3 fragments a turn of about three notes each, from different
     * players (0.8 changes a turn), 0.8 splices a turn inside phrases, and a held note that clashed with its chord every
     * fourth turn (only the top note of each chord was checked, at its start, and nothing forbade one). v2 takes one
     * passage of one recording for a whole phrase: it starts where the sketch starts (the beat, and near its first
     * note), is about as busy, covers the phrase and stops where the player stopped. Every note of it is checked against
     * the chord under it, and the next chord if it rings on: a note outside the scale, a note a half step over a chord
     * tone held half a beat, or a note held between two pitches ends the passage before it. A second passage follows
     * only where the first stops a beat or more short. One player plays a whole turn.
     */
    function realize(idx, sketch, o) {
      const { chart, start, beats, tempo, rng } = o;
      const lo = o.lo || 40, hi = o.hi || 88, W = o.width || 4;
      const avail = o.avail || (() => true), used = o.used || new Map(), turnNo = o.turnNo || 0;
      const bends = o.bends != null ? o.bends : 1; // how much an off-pitch held note costs (a blues or rock player bends on purpose)
      // the sketch, in phrases. real phrases v2: a rest shorter than a beat no longer ends one: a recorded player breathes
      // inside a phrase, and cutting there made three-note fragments
      const sk = sketch.filter((n) => n.b < beats + 0.01).map((n) => ({ ...n, at: n.warpB != null ? n.warpB : n.b })).sort((a, b) => a.at - b.at);
      const phrases = [];
      for (const n of sk) {
        const P = phrases[phrases.length - 1];
        if (P && n.at - P.end < (o.rest || 1)) { P.notes.push(n); P.last = n.at; P.end = Math.max(P.end, n.at + Math.max(n.d, 0.25)); }
        else phrases.push({ notes: [n], start: n.at, last: n.at, end: n.at + Math.max(n.d, 0.25) });
      }
      /** One note against the chord under it: 0 and up, or Infinity for a note that would sound wrong (real phrases v2).
       *  d: its length in beats; onBeat; approach: a short step into a chord tone; last: the phrase ends on it. */
      const noteCost = (m, tb, d, onBeat, approach, last) => {
        // (a note a hair ahead of the beat belongs to the chord that beat brings)
        const ch = chart.at(start + Math.max(0, tb + 0.1)), pc = mod(Math.round(m) - chart.tonicPc, 12);
        let c = 0;
        if (!ch.tones.includes(pc)) {
          const inScale = ch.scale.includes(pc) || chart.keySet.has(pc);
          const avoid = ch.avoid.has(pc); // a scale tone a half step over a chord tone: the note that sours a chord when held
          if (!inScale) { if (!approach && (d >= 0.3 || onBeat)) return Infinity; c += approach ? 0.3 : 1.2; }
          else if (avoid) { if (last || d >= 0.4 || (onBeat && d >= 0.25)) return Infinity; c += d >= 0.25 ? 0.8 : 0.15; }
          else c += (last ? 0.9 : 0.12) + (onBeat ? 0.12 : 0) + Math.min(1, d) * 0.1;
        }
        // held between two pitches (a slow bend, or a string out of tune)
        const off = Math.abs(m - Math.round(m));
        if (off > 0.35 && d >= 0.5) { if (bends >= 1) return Infinity; c += bends; }
        // a long note still sounding when the chord changes must sit well on the next chord too
        if (d >= 1.25) {
          const tn = start + Math.max(0, tb) + d - 0.5, c2 = chart.at(tn);
          if (c2 !== ch && !c2.tones.includes(pc) && (c2.avoid.has(pc) || !(c2.scale.includes(pc) || chart.keySet.has(pc)))) return Infinity;
        }
        return c;
      };
      const out = [], segs = [], misses = [];
      let covered = 0, turnPlayer = o.player != null ? o.player : null;
      const tgtRel = (e) => wrap6(chart.tonicPc - e.tonic);
      for (const P of phrases) {
        const span = Math.max(1, P.last - P.start + 0.5), dens = P.notes.length / span;
        const m0 = P.notes[0].midi, fin = P.notes[P.notes.length - 1];
        const meanM = P.notes.reduce((a, n) => a + n.midi, 0) / P.notes.length;
        const limit = Math.min(P.last + 0.6, beats - 0.1); // the last onset a passage may reach
        // a passage of one recording from event k0, its first note at beat p; returns every acceptable ending
        const walk = (e, k0, s, p, M) => {
          const ev = e.ev, E0 = ev[k0], res = [];
          let c = 0, sum = 0, cnt = 0, snd = 0, sndEnd = -9;
          // what still rings from the note before the cut (heard under the first attack)
          if (k0 > 0 && !E0.restBefore) { const g = noteCost(ev[k0 - 1].m + s - e.tu, p, 0.3, false, false, false); if (!isFinite(g)) return res; c += 0.35 + g; }
          else c -= 0.3;
          for (let k = k0; k < Math.min(ev.length, k0 + 48); k++) {
            const E = ev[k], tb = p + (E.b - E0.b) * M;
            if (tb > limit) break;
            if (k > k0 && E.restBefore && (E.b - ev[k - 1].b) * M > 2.5) break; // the recording stops for longer than a phrase can
            const onBeat = Math.abs(tb - Math.round(tb)) < 0.08, nx = ev[k + 1];
            let ok = true;
            for (const [t, d, m] of E.n) {
              const mm = m + s - e.tu; if (mm < lo || mm > hi) { ok = false; break; }
              const db = (d / e.spb) * M;
              const approach = db < 0.35 && !onBeat && nx && Math.abs(Math.round(nx.m) - Math.round(m)) <= 2 && Math.abs(Math.round(nx.m) - Math.round(m)) >= 1 && chart.at(start + p + (nx.b - E0.b) * M).tones.includes(mod(Math.round(nx.m + s) - chart.tonicPc, 12));
              const g = noteCost(mm, tb, db, onBeat, approach, false);
              if (!isFinite(g)) { ok = false; break; }
              c += g;
            }
            if (!ok) break;
            sum += E.m + s; cnt++;
            { const a0 = Math.max(tb, sndEnd), b1 = Math.min(tb + Math.max(0.1, ((E.end - E.t) / e.spb) * M), nx ? Math.max(tb + 0.1, p + (nx.b - E0.b) * M + ((nx.end - nx.t) / e.spb) * M) : 99, P.end + 0.5); if (b1 > a0) { snd += b1 - a0; sndEnd = b1; } }
            // can the passage end on this event? on a rest in the recording, or where the next note is a while off
            const gapNext = nx ? (nx.b - E.b) * M : 9, stop = E.restAfter || gapNext >= 0.75;
            if (!stop && tb < P.last - 0.3) continue;
            const mL = E.m + s - e.tu, dL = (E.d / e.spb) * M;
            let land = noteCost(mL, tb, Math.max(dL, 0.5), onBeat, false, true);
            if (!isFinite(land)) continue;
            land += stop ? -0.4 : 0.7; // a real stop, or a note cut short by the next one
            if (mod(Math.round(mL) - fin.midi, 12) === 0) land -= (o.landW != null ? o.landW : 0.7);
            const n = k - k0 + 1, pSpan = Math.max(1, tb - p + 0.5);
            const short = Math.max(0, P.last - tb - 0.3), dr = Math.log2((n / pSpan) / dens);
            const fit = Math.max(0, Math.abs(dr) - 0.7) * 0.9 + Math.max(0, Math.abs(sum / cnt - meanM) - (o.reg ? 5 : 7)) * (o.reg || 0.06); // (the electric lead stays in the sketch's register: low passages boomed in the amp)
            snd += 0; // (sounding time is summed as the notes go by)
            res.push({ k1: k + 1, lastOn: tb, cost: c / Math.sqrt(n) * 1.5 + land + fit - Math.min(1, snd / Math.max(1, P.end - P.start)) * (o.fill != null ? o.fill : 0.8), short, lastM: mL, n });
          }
          return res;
        };
        // the passages a phrase can open with, and (if the best of them stops short) what can follow
        const open = (pos, prev) => {
          const q = Math.round(mod(pos, 1) * GS_PHASES) % GS_PHASES, found = [];
          const ch = chart.at(start + Math.max(0, pos)), tgtRoot = mod(chart.tonicPc + ch.root, 12);
          // a take at half or twice the tune's tempo plays in double or half time (M: the tune's beats to one beat of the
          // take): a 90 bpm solo over a 184 bpm tune keeps its own speed and its eighths become the tune's sixteenths
          const ph = mod(pos, 1);
          for (const M of [1, 2, 0.5]) for (const f of M === 2 ? [ph / 2, ph / 2 + 0.5] : [M === 1 ? ph : mod(ph * 2, 1)]) {
            const qf = Math.round(f * GS_PHASES) % GS_PHASES;
            for (const dq of [0, 1, GS_PHASES - 1]) for (const [xi, k0] of idx.bucket[(qf + dq) % GS_PHASES]) {
              const e = idx.ex[xi];
              if (!avail(e.part)) continue;
              const rate = tempo / (e.tempo * M);
              if (rate < 0.66 || rate > 1.5) continue;
              const E0 = e.ev[k0];
              const p = pos + (((E0.ph * M - ph + 1.5) % 1) - 0.5);
              if (Math.abs(p - pos) > 0.06) continue;
              const ago = used.has(xi + ':' + k0) ? turnNo - used.get(xi + ':' + k0) : 99;
              // transpositions: the keys aligned, the relative major or minor, the chords aligned
              const ss = new Set([tgtRel(e), wrap6(tgtRoot - E0.root)]);
              if (chart.minorKey && !e.minor) ss.add(wrap6(chart.tonicPc + 3 - e.tonic));
              if (!chart.minorKey && e.minor) ss.add(wrap6(chart.tonicPc - 3 - e.tonic));
              for (const s of ss) {
                const m = E0.m + s;
                let base = (Math.abs(s) < GS_SHIFT_COST.length ? GS_SHIFT_COST[Math.abs(s)] : 4) + (ago < 6 ? 3 / ago : 0) + Math.max(0, Math.abs(Math.log2(rate)) - 0.12) * 4 + (M === 1 ? 0 : 0.2);
                if (turnPlayer != null && e.player !== turnPlayer) base += 0.5; // one player through a turn
                if (prev) { const jump = Math.abs(m - prev.lastM); if (jump > 9) continue; base += 1.2 + Math.max(0, jump - 4) * 0.2; } // a splice inside a phrase
                else base += Math.max(0, Math.abs(m - m0) - 3) * (o.near != null ? o.near : 0.2); // it starts near where the sketch starts (near your last note)
                for (const r of walk(e, k0, s, p, M)) found.push({ ...r, xi, k0, s, rate, p, M, cost: base + r.cost + rng.next() * 0.05 });
              }
            }
          }
          return found;
        };
        const total = (x) => x.cost + x.short * 0.9;
        const firsts = open(P.start, null).sort((a, b) => total(a) - total(b));
        let best = firsts[0] ? { cells: [firsts[0]], cost: total(firsts[0]) } : null;
        // a second passage where the first stops well short of the phrase (tried for the few best first passages)
        for (const A of firsts.filter((x) => x.short >= 1).slice(0, W)) {
          const nextPos = Math.ceil((A.lastOn + 0.4) * 2) / 2; // the next half beat after it
          if (nextPos > P.last) continue;
          const save = turnPlayer; turnPlayer = idx.ex[A.xi].player;
          const B = open(nextPos, A).sort((a, b) => total(a) - total(b))[0];
          turnPlayer = save;
          if (B && (!best || A.cost + total(B) < best.cost)) best = { cells: [A, B], cost: A.cost + total(B) };
        }
        if (!best || best.cost > (o.maxCost || 3.2)) { for (const n of P.notes) out.push(n); misses.push({ notes: P.notes.length, why: best ? 'cost' : 'none', cost: best ? +best.cost.toFixed(2) : null }); continue; }
        covered += P.notes.length;
        best.cells.forEach((C, ci) => {
          const e = idx.ex[C.xi], ev = e.ev, E0 = ev[C.k0];
          used.set(C.xi + ':' + C.k0, turnNo);
          if (turnPlayer == null) turnPlayer = e.player;
          // the audio: from the first note to just before the next one in the recording (or the last note's ring)
          const tail = ci === best.cells.length - 1;
          const nextOn = C.k1 < ev.length ? ev[C.k1].t - 0.006 : Infinity;
          const t1 = tail ? Math.min(ev[C.k1 - 1].end + 0.25, nextOn) : Math.min(nextOn, ev[C.k1 - 1].end + 0.3);
          const seg = { xi: C.xi, part: e.part, tA: E0.t, t1, s: C.s, tu: e.tu, rate: C.rate, g: e.g, joinNext: false, tail, notes: C.k1 - C.k0, player: e.player };
          segs.push(seg);
          let first = null;
          for (let k = C.k0; k < C.k1; k++) for (const [t, d, m, str, v] of ev[k].n) {
            const tb = C.p + ((t - e.beat0) / e.spb - E0.b) * C.M, mm = Math.round(m + C.s - e.tu);
            const n = { b: tb, warpB: tb, dt: 0, d: (d / e.spb) * C.M, len: (d / e.spb) * C.M, midi: mm, src: m + C.s - e.tu, at: [C.xi, t, C.s - e.tu], pc: mod(mm - chart.tonicPc, 12), vel: v, orn: {}, gs: true, str, strong: Math.abs(tb - Math.round(tb)) < 0.05 }; // src: as played (cents kept); at: [solo, its time there, shift]
            if (!first) first = n;
            out.push(n);
          }
          if (first) first.seg = seg;
        });
      }
      out.sort((a, b) => a.b - b.b);
      return { notes: out, segs, covered: covered / Math.max(1, sk.length), phrases: phrases.length, misses, player: turnPlayer };
    }

    return { GS_STYLE, GSD_STYLE, gsIndex, realize, RNG, Pink, Q, SC, parseRoman, chordInfo, buildChart, PERSONAS: P, CELLS, INSTRUMENTS, LEX, LEX_ERRORS, DEG_SEMI, fitDegree, lexPhrase, planTurn, perform, warp, swingFor, Partner, judge, poolFor, TPB, degPc, PC_NAMES_S, PC_NAMES_F, featuresOf, phraseOf, Director, BAND_FAMILY, SPECIALS, BAND_ARCS: ARCS };
  })();

  // ================================================================== VOICES
  // The partner plays on the band's own AudioContext, so its notes share the band's clock to the sample.
  const Voices = (() => {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

    // ---- the plucked string: a waveguide with a moving read point, so bends, slides and vibrato are continuous
    const KS_SRC = `
const TAU = Math.PI * 2;
class Str {
  constructor() { this.N = 8192; this.buf = new Float32Array(this.N); this.w = 0; this.prev = 0; this.g = 0.9999; this.s = 0.15; this.exc = null; this.ei = 0; this.note = null; this.live = false; this.quiet = 0; this.excLp = 0; }
  // linear interpolation: its gain never exceeds 1, so the loop stays stable however long the note rings
  interp(pos) {
    const N = this.N, b = this.buf;
    const i = Math.floor(pos), f = pos - i;
    const i1 = ((i % N) + N) % N, i2 = (i1 + 1) % N;
    return b[i1] + (b[i2] - b[i1]) * f;
  }
}
class IVString extends AudioWorkletProcessor {
  constructor() {
    super();
    this.st = [new Str(), new Str(), new Str()]; this.cur = 0;
    this.ev = [];
    this.tone = { t60: 6, tilt: 0.5, s: 0.16, pick: 0.13, pickup: 0.12, bright: 0.75, noise: 0.25 };
    this.dcX = 0; this.dcY = 0; this.seed = 22222;
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'tone') Object.assign(this.tone, m.tone);
      else if (m.type === 'note') { this.ev.push(m); this.ev.sort((a, b) => a.t - b.t); }
      else if (m.type === 'stop') { this.ev = []; for (const s of this.st) this.damp(s, m.sec > 0 ? m.sec : 0.04); }
    };
  }
  rnd() { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff * 2 - 1; }
  // the loop loses g once per period, so the loss is set per period: -60 dB after t60 seconds at frequency f
  setDecay(s, f, t60) { s.f0 = f || s.f0 || 220; s.g = Math.pow(0.001, 1 / (Math.max(20, s.f0) * Math.max(0.02, t60))); }
  damp(s, sec) { if (!s.live) return; this.setDecay(s, 0, sec); s.s = Math.max(s.s, 0.42); s.damping = true; }
  semis(n, t) {
    let off = 0;
    const p = n.curve;
    if (p && p.length) {
      if (t <= p[0][0]) off = p[0][1];
      else if (t >= p[p.length - 1][0]) off = p[p.length - 1][1];
      else for (let i = 1; i < p.length; i++) if (t < p[i][0]) { const a = p[i - 1], b = p[i]; off = a[1] + (b[1] - a[1]) * (t - a[0]) / Math.max(1e-6, b[0] - a[0]); break; }
    }
    const v = n.vib;
    if (v && t > n.t + v.delay) { const x = t - n.t - v.delay; off += (v.depth / 100) * Math.sin(TAU * v.rate * x) * Math.min(1, x / 0.25); }
    return n.midi + off;
  }
  start(m) {
    const tone = this.tone;
    const f0 = 440 * Math.pow(2, (m.midi - 69) / 12);
    let s = this.st[this.cur];
    if (m.legato && s.live && s.note) {
      // hammer-on, pull-off or slide: same string, new pitch, a small tap instead of a new pluck
      const from = s.note.midi + (s.note.curve && s.note.curve.length ? s.note.curve[s.note.curve.length - 1][1] : 0);
      const glide = m.slideTime || 0.012;
      m.curve = [[m.t, from - m.midi], [m.t + glide, 0], ...(m.curve || []).filter((x) => x[0] > m.t + glide)];
      s.note = m; s.damping = false; s.s = tone.s;
      this.setDecay(s, f0, tone.t60 * Math.pow(82.4 / f0, tone.tilt));
      this.excite(s, f0, m.vel * 0.32, m.slideTime ? 0.2 : 0.55);
      return;
    }
    // a new pluck: the other "string", while the old one is damped as the fingers move
    this.damp(s, 0.07);
    this.cur = (this.cur + 1) % this.st.length; s = this.st[this.cur];
    s.buf.fill(0); s.prev = 0; s.note = m; s.live = true; s.damping = false; s.quiet = 0; s.s = Math.max(0.02, tone.s * (1.1 - 0.35 * m.vel) - 0.04);
    this.setDecay(s, f0, tone.t60 * Math.pow(82.4 / f0, tone.tilt) * (m.mute ? 0.08 : 1));
    this.excite(s, f0, m.vel, 1);
  }
  excite(s, f0, vel, amt) {
    const tone = this.tone;
    const P = Math.max(8, Math.round(sampleRate / f0));
    const e = new Float32Array(P);
    const bright = Math.min(0.98, tone.bright * (0.5 + 0.5 * vel));
    let lp = 0, mean = 0;
    const beta = Math.max(2, Math.round(tone.pick * P));
    for (let i = 0; i < P; i++) {
      const tri = i < beta ? i / beta : (P - i) / (P - beta);
      const x = tri * (1 - tone.noise) + this.rnd() * tone.noise;
      lp += bright * (x - lp);
      e[i] = lp; mean += lp;
    }
    mean /= P;
    let en = 0;
    for (let i = 0; i < P; i++) { e[i] -= mean; en += e[i] * e[i]; }
    const k = (0.32 * Math.pow(vel, 1.2) * amt) / Math.sqrt(en / P + 1e-9);
    for (let i = 0; i < P; i++) e[i] *= k;
    s.exc = e; s.ei = 0;
  }
  process(inputs, outputs) {
    const out = outputs[0], L = out[0];
    const n = L.length, sr = sampleRate, t0 = currentTime;
    L.fill(0);
    let i = 0;
    for (;;) {
      while (this.ev.length && Math.round((this.ev[0].t - t0) * sr) <= i) this.start(this.ev.shift());
      if (i >= n) break;
      let next = n;
      if (this.ev.length) next = Math.min(n, Math.max(i + 1, Math.round((this.ev[0].t - t0) * sr)));
      for (const s of this.st) if (s.live) this.render(s, L, i, next, t0, sr);
      i = next;
    }
    // note ends: damp what has run its course
    for (const s of this.st) if (s.live && s.note && !s.damping && t0 >= s.note.t + s.note.len) this.damp(s, s.note.rel || 0.12);
    for (let j = 0; j < n; j++) { const x = L[j]; const y = x - this.dcX + 0.995 * this.dcY; this.dcX = x; this.dcY = y; L[j] = y; }
    for (let c = 1; c < out.length; c++) out[c].set(L);
    return true;
  }
  render(s, L, a, b, t0, sr) {
    const tone = this.tone, N = s.N, buf = s.buf, nt = s.note;
    let peak = 0;
    const tA = t0 + a / sr, tB = t0 + b / sr;
    const fA = 440 * Math.pow(2, (this.semis(nt, tA) - 69) / 12), fB = 440 * Math.pow(2, (this.semis(nt, tB) - 69) / 12);
    const DA = sr / fA - s.s, DB = sr / fB - s.s;
    const g = s.g, sm = s.s, pk = tone.pickup;
    for (let j = a; j < b; j++) {
      const D = DA + (DB - DA) * ((j - a) / Math.max(1, b - a));
      const y = s.interp(s.w - D);
      const filt = (1 - sm) * y + sm * s.prev;
      s.prev = y;
      let x = filt * g;
      if (s.exc && s.ei < s.exc.length) x += s.exc[s.ei++];
      buf[s.w] = x;
      const o = pk ? y - 0.85 * s.interp(s.w - D * (1 + pk)) : y;
      L[j] += o;
      const ay = o < 0 ? -o : o; if (ay > peak) peak = ay;
      s.w = (s.w + 1) % N;
    }
    if (peak < 1e-5) { s.quiet += b - a; if (s.quiet > sr * 0.05 && (!s.exc || s.ei >= s.exc.length)) s.live = false; } else s.quiet = 0;
  }
}
registerProcessor('iv-partner-string', IVString);
`;

    // ---- guitar tones: the string's character, then an amp and a cabinet
    const GTR = {
      clean: { t60: 4.5, tilt: 0.5, s: 0.22, pick: 0.17, pickup: 0.2, bright: 0.55, noise: 0.18, drive: 1.1, pre: 'jazz', lp: 2900, cab: false, comp: true, level: 1.15 },
      twang: { t60: 5, tilt: 0.45, s: 0.1, pick: 0.09, pickup: 0.07, bright: 0.88, noise: 0.3, drive: 1.6, pre: 'twang', lp: 7400, cab: false, comp: true, level: 1.0 },
      crunch: { t60: 6, tilt: 0.45, s: 0.14, pick: 0.12, pickup: 0.12, bright: 0.72, noise: 0.25, drive: 7, pre: 'crunch', lp: 5200, cab: true, level: 0.62 },
      lead: { t60: 9, tilt: 0.4, s: 0.12, pick: 0.12, pickup: 0.11, bright: 0.75, noise: 0.25, drive: 20, pre: 'lead', lp: 4800, cab: true, level: 0.42 },
      high: { t60: 9, tilt: 0.4, s: 0.11, pick: 0.1, pickup: 0.1, bright: 0.8, noise: 0.25, drive: 42, pre: 'high', lp: 4400, cab: true, level: 0.34 },
      bright: { t60: 4, tilt: 0.5, s: 0.1, pick: 0.1, pickup: 0.08, bright: 0.85, noise: 0.25, drive: 1.4, pre: 'twang', lp: 6800, cab: false, comp: true, level: 1.05 },
      nylon: { t60: 3.6, tilt: 0.6, s: 0.3, pick: 0.2, pickup: 0, bright: 0.5, noise: 0.12, drive: 1, pre: 'nylon', lp: 4200, cab: false, body: true, level: 1.5 },
    };
    /** Soft clipping with a little asymmetry (even harmonics, like a tube stage); the gain before it does the driving. */
    function shaperCurve(k = 2) {
      const n = 4096, c = new Float32Array(n), b = 0.18;
      let mx = 0;
      for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x + b) - Math.tanh(b); mx = Math.max(mx, Math.abs(c[i])); }
      for (let i = 0; i < n; i++) c[i] /= mx;
      return c;
    }

    // loudness trims (measured: gated loudness of a phrase brought to about -18 dBFS before the partner's level)
    // solo level v1: the steel-string acoustic sat 1.9 dB over the band in its own turns; 2 dB off (was 1.45)
    const TRIM = { crunch: 0.33, clean: 0.4, lead: 0.35, high: 0.35, bright: 0.8, nylon: 0.47, twang: 0.72, acoustic: 1.15, organ: 2.1, ep: 0.86, piano: 3.6, vibes: 1.65, synth: 1, strings: 8.5 };

    // audio-rule v1: the recorded DI and nylon into each amp, levelled against the string they replace
    const DI_TRIM = { clean: 1, twang: 1, crunch: 1, lead: 1, high: 1, bright: 1, nylon: 1 }, OUT_TRIM = { clean: 0.87, twang: 0.44, crunch: 0.9, lead: 0.95, high: 1, bright: 0.44, nylon: 0.9 }; // guitar v3: re-levelled after the new voicing

    // ---- organ drawbars (16' 5⅓' 8' 4' 2⅔' 2' 1⅗' 1⅓' 1'), as harmonics of the 16' fundamental
    const DRAWBARS = { jazz: [8, 8, 8, 0, 0, 0, 0, 0, 0], gospel: [8, 8, 8, 8, 0, 0, 0, 0, 8], soft: [0, 0, 8, 6, 0, 0, 0, 0, 0] };
    const DB_H = [1, 3, 2, 4, 6, 8, 10, 12, 16];

    let A = null; // the attached audio graph
    const insts = {}; // recorded instruments: id → Promise<{ meta, bufs, shift }>

    function attach(ctx) {
      if (A && A.ctx === ctx) return A;
      if (A) try { A.master.disconnect(); } catch {}
      const g = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
      const master = g(0.8);
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.16; comp.knee.value = 8;
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : g(1);
      if (pan.pan) pan.pan.value = 0.14;
      const input = g(1);
      input.connect(comp).connect(pan).connect(master);
      // mix v2: the partner's channel peaks are caught by a limiter, not a clipper. The old tanh curve (unity only for
      // quiet signals) bent every phrase's louder notes: about 2% third harmonic at -12 dBFS and 5% at -8, a buzz
      // laid over every instrument. A limiter turns the peaks down instead and leaves the waveform alone.
      const pre = ctx.createDynamicsCompressor();
      pre.threshold.value = -5; pre.knee.value = 2; pre.ratio.value = 20; pre.attack.value = 0.002; pre.release.value = 0.12;
      // a DynamicsCompressorNode adds its own make-up gain ((1 / full-range gain)^0.6: +2.85 dB at these settings); take
      // it back out so a phrase under the threshold comes through at unity, as before
      const post = g(Math.pow(10, -2.85 / 20));
      // one soft limiter for the whole activity: the partner, and the band while it plays along (see routeBand)
      const bus = g(1), lim = ctx.createWaveShaper();
      { const n = 8192, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = ((i / (n - 1)) * 2 - 1) * 2, a = Math.abs(x); c[i] = Math.sign(x) * (a <= 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); } lim.curve = c; lim.oversample = '2x'; }
      // one room v1: the same ceiling as the band's own limiter (-1.3 dBTP). The curve tops out at 0.98, which measured
      // -0.3 dBFS on the live mix; turned down 1 dB it holds -1.2 dBFS and bends nothing more than before.
      const limIn = g(0.5), limOut = g(0.89); // curve values are already in output units (input ±2 → ±0.98)
      bus.connect(limIn).connect(lim).connect(limOut).connect(ctx.destination);
      master.connect(pre).connect(post).connect(bus);
      // one room v1: the lead sounds in the band's room. The impulse is the band engine's own reverb run once (bandRoom),
      // returned at the engine's wet level, so a send here means what a send means in the band. The lead's send waits
      // LEAD_PRE longer than the band's, which keeps the dry note in front of the room it shares.
      const verb = ctx.createConvolver(); verb.normalize = false;
      const room0 = bandRoom(ctx, 'room', 0.35);
      verb.buffer = room0;
      const verbPre = ctx.createDelay(0.25); verbPre.delayTime.value = LEAD_PRE;
      const verbIn = g(0.18), verbOut = g(roomWet(0.35, 'room'));
      input.connect(verbIn).connect(verbPre).connect(verb).connect(verbOut).connect(master);
      // tempo delay (dotted eighth), filtered repeats
      const dly = ctx.createDelay(2.5), fb = g(0.28), dlp = ctx.createBiquadFilter(), dIn = g(0), dOut = g(0.5);
      dlp.type = 'lowpass'; dlp.frequency.value = 2600;
      input.connect(dIn).connect(dly); dly.connect(dlp).connect(fb).connect(dly); dlp.connect(dOut).connect(master);
      dly.delayTime.value = 0.375;
      if (A && A.verbT) clearInterval(A.verbT);
      A = { ctx, master, input, verbIn, verbPre, verb, verbOut, dIn, dly, bus, pre, limOut, voices: {}, level: 0.8, verbUntil: 0, rooms: { 'room:7': room0 }, roomKey: 'room:7', verbTail: room0.duration + LEAD_PRE + 0.2 };
      A.verbT = setInterval(verbCheck, 500);
      return A;
    }
    // audio-lean v1: the room (a convolution, the partner's costliest node) is in the graph only while the partner
    // sounds and for the length of its impulse after: past that its output is exactly zero, so unhooking it then
    // changes nothing you hear; the next note hooks it back up before it plays
    function verbWake(until) {
      if (!A) return;
      A.verbUntil = Math.max(A.verbUntil, until);
      if (A.verbOff) { try { A.verbPre.connect(A.verb); A.verb.connect(A.verbOut); } catch (e) {} A.verbOff = false; }
      if (!A.verbT) A.verbT = setInterval(verbCheck, 500);
    }
    function verbCheck() {
      if (!A || A.verbOff || A.ctx.currentTime <= A.verbUntil + A.verbTail) return;
      try { A.verbPre.disconnect(A.verb); A.verb.disconnect(A.verbOut); A.verbOff = true; } catch (e) {}
      clearInterval(A.verbT); A.verbT = 0;
    }
    // one room v2 (C4): single shared room DSP source (dev/src/audio/room-dsp.js -> window.IntervalRoomDSP).
    // Adapter 2: static convolution IR rendered by the exact engine Fdn + DrumRoom (modulation at rest), with +22 ms LEAD_PRE.
    const LEAD_PRE = 0.022;
    const ROOM_TRIM = { room: 0.97, plate: 0.917, hall: 0.97 };
    const roomDsp = (sr) => (root.IntervalRoomDSP && root.IntervalRoomDSP.forRate ? root.IntervalRoomDSP.forRate(sr) : null);
    const roomWet = (amount, type) => {
      const d = roomDsp(48000);
      return d && d.roomWet ? d.roomWet(amount, type) : (0.45 + clamp(amount, 0, 1) * 0.8) * (ROOM_TRIM[type] || 0.97);
    };
    const hasRoomType = (type) => {
      const d = roomDsp(48000);
      return d && d.REVERBS ? !!d.REVERBS[type] : (type === 'room' || type === 'plate' || type === 'hall');
    };
    function bandRoom(ctx, type, amount) {
      const dense = !!(root.IntervalQuality && root.IntervalQuality.is && root.IntervalQuality.is('audio', 'studio'));
      const d = roomDsp(ctx.sampleRate);
      if (d && d.renderRoomIR) return d.renderRoomIR(ctx, type, amount, dense);
      const buf = ctx.createBuffer(2, Math.max(1, Math.round(0.05 * ctx.sampleRate)), ctx.sampleRate);
      buf.getChannelData(0)[0] = 1; buf.getChannelData(1)[0] = 1;
      return buf;
    }
    /** one room v1: put the lead in the room the band is playing in (its type and amount, from the song). */
    function setRoom(type = 'room', amount = 0.35) {
      if (!A) return;
      const a = clamp(amount == null ? 0.35 : amount, 0, 1), ty = hasRoomType(type) ? type : 'room';
      // quality v5: in studio sound the band's room and hall are recorded places (studio-room.js); the lead goes in the
      // same one, at the same loudness, once it has loaded (until then, and for the plate, the engine's room as before)
      let rec = null;
      try { const R = root.IntervalRoom, st = root.IntervalQuality && root.IntervalQuality.is && root.IntervalQuality.is('audio', 'studio'); if (st && R && R.status().live) rec = R.partnerIR(A.ctx, ty, a); } catch (e) { rec = null; }
      const key = (rec ? 'rec:' : '') + ty + ':' + Math.round(a * 20);
      if (A.roomKey === key) return;
      const ir = A.rooms[key] || (A.rooms[key] = rec || bandRoom(A.ctx, ty, a));
      A.roomKey = key; A.verbTail = ir.duration + LEAD_PRE + 0.2;
      try { A.verb.buffer = ir; A.verbOut.gain.value = roomWet(a, ty); } catch (e) {}
    }

    // ---------------------------------------------------------------- recorded instruments
    function loadRec(ctx, id) {
      if (insts[id]) return insts[id];
      insts[id] = (async () => {
        const meta = await fetch(`inst/${id}.json`).then((r) => { if (!r.ok) throw new Error('map ' + r.status); return r.json(); });
        const bufs = [], shift = [];
        const part = async (i) => {
          const pt = meta.parts[i];
          const bytes = await fetch('inst/' + pt.file).then((r) => { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); });
          const b = await new Promise((res, rej) => { const q = ctx.decodeAudioData(bytes, res, rej); if (q && q.then) q.then(res, rej); });
          // codecs add a few hundred samples of delay: find the alignment mark (the loudest sample near it)
          const ch0 = b.getChannelData(0), r = b.sampleRate / meta.sr, mk = Math.round((meta.mark || 0) * r);
          let best = 0, at = mk;
          for (let j = Math.max(0, mk - 3000 * r); j < Math.min(ch0.length, mk + 3000 * r); j++) { const v = Math.abs(ch0[j | 0]); if (v > best) { best = v; at = j | 0; } }
          bufs[i] = b; shift[i] = (at - mk) / b.sampleRate;
        };
        const rec = { meta, bufs, shift, byKey: new Array(128), pmKey: null, banded: Array.isArray(meta.bands) };
        if (rec.banded) {
          // lead guitar v4: the parts are fret bands (every string, four frets). A hand position needs one or two, so
          // they are fetched and decoded when asked for, and at most three stay decoded (about 18 MB each)
          const pend = {}, used = [];
          rec.need = (i) => {
            if (!(i >= 0 && i < meta.parts.length)) return Promise.resolve();
            const k = used.indexOf(i); if (k >= 0) used.splice(k, 1); used.push(i);
            if (bufs[i]) return Promise.resolve();
            if (!pend[i]) pend[i] = part(i).then(() => {
              delete pend[i];
              const held = used.filter((j) => bufs[j]);
              while (held.length > 3) { const old = held.shift(); bufs[old] = null; used.splice(used.indexOf(old), 1); }
            }, (e) => { delete pend[i]; throw e; });
            return pend[i];
          };
          rec.aim = (lo, hi) => Promise.all(meta.bands.map((bd, i) => (bd[1] >= lo && bd[0] <= hi ? rec.need(i) : null)).filter(Boolean));
        } else for (let i = 0; i < meta.parts.length; i++) await part(i);
        // strings v2: a set recorded several ways plays its sustained notes for a line (the short bowings are the band's)
        const plain = meta.zones.filter((z) => !z.pm && (!z.art || z.art === 'sus')), pm = meta.zones.filter((z) => z.pm);
        for (let k = 0; k < 128; k++) rec.byKey[k] = plain.filter((z) => k >= z.lo && k <= z.hi).sort((x, y) => x.v - y.v);
        if (pm.length) { rec.pmKey = new Array(128); for (let k = 0; k < 128; k++) rec.pmKey[k] = pm.filter((z) => k >= z.lo && k <= z.hi); }
        return rec;
      })();
      insts[id].catch(() => { delete insts[id]; });
      insts[id].then((rec) => upgradeRec(ctx, id, rec), () => {});
      return insts[id];
    }
    // quality v3 (studio sound): the partner's steel-string and nylon guitars take the studio sets the band plays,
    // in which every fret has its own recording (the standard set stretches one over about four). The band holds a
    // whole set as 16-bit samples; a Web Audio buffer is 32-bit float, so the partner keeps one recording of each
    // pitch and dynamic (where a melody is played: the highest string that has the note, at its lowest fret), each
    // in a buffer of its own, and lets every decoded part go as soon as its notes are copied out. The standard set
    // has loaded and plays meanwhile; the studio one takes its place in the same object when all of it is in, so a
    // voice that already holds the instrument hears it from its next note. A failure leaves the standard set.
    const HD_REC = { acoustic: 'acoustic-hd', nylon: 'nylon-hd' };
    const OPEN_STR = [40, 45, 50, 55, 59, 64];
    const hdState = {};
    async function upgradeRec(ctx, id, rec) {
      const Q = root.IntervalQuality;
      if (!HD_REC[id] || hdState[id] || !(Q && Q.is && Q.is('audio', 'studio'))) return;
      hdState[id] = 'loading';
      try {
        const meta = await fetch(`inst/${HD_REC[id]}.json`).then((r) => { if (!r.ok) throw new Error('map ' + r.status); return r.json(); });
        const lo = Math.min(...meta.zones.map((z) => z.lo)), hi = Math.max(...meta.zones.map((z) => z.hi));
        const str = {}; // pitch -> the string that plays it
        for (const z of meta.zones) if (z.str != null && z.root >= OPEN_STR[z.str] && (str[z.root] == null || z.str > str[z.root])) str[z.root] = z.str;
        const keep = meta.zones.filter((z) => str[z.root] === z.str);
        const roots = keep.map((z) => z.root), r0 = Math.min(...roots), r1 = Math.max(...roots);
        const bufs = [], shift = [], zones = [];
        for (let i = 0; i < meta.parts.length; i++) {
          const mine = keep.filter((z) => z.part === i);
          if (!mine.length) continue;
          const bytes = await fetch('inst/' + meta.parts[i].file).then((r) => { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); });
          const b = await new Promise((res, rej) => { const q = ctx.decodeAudioData(bytes, res, rej); if (q && q.then) q.then(res, rej); });
          const ch0 = b.getChannelData(0), k = b.sampleRate / meta.sr, mk = Math.round((meta.mark || 0) * k);
          let best = 0, at = mk;
          for (let j = Math.max(0, mk - 3000 * k); j < Math.min(ch0.length, mk + 3000 * k); j++) { const v = Math.abs(ch0[j | 0]); if (v > best) { best = v; at = j | 0; } }
          for (const z of mine) {
            const a = Math.max(0, Math.round(z.start * k) + (at - mk)), n = Math.max(1, Math.min(ch0.length - a, Math.round(z.len * k)));
            const one = ctx.createBuffer(1, n, b.sampleRate);
            one.copyToChannel(ch0.subarray(a, a + n), 0);
            zones.push({ ...z, lo: z.root === r0 ? lo : z.root, hi: z.root === r1 ? hi : z.root, part: bufs.length, start: 0 });
            bufs.push(one); shift.push(0);
          }
          await new Promise((res) => setTimeout(res, 0)); // one part at a time, and the page breathes between them
        }
        const byKey = new Array(128);
        for (let k = 0; k < 128; k++) byKey[k] = zones.filter((z) => k >= z.lo && k <= z.hi).sort((x, y) => x.v - y.v);
        if (!byKey.some((l) => l.length)) throw new Error('no notes');
        Object.assign(rec, { meta: { ...meta, zones }, bufs, shift, byKey, hd: true });
        hdState[id] = 'ready';
      } catch (e) {
        hdState[id] = 'missing';
        try { console.warn('[interval] partner: studio ' + id + ' not loaded; the standard set plays:', e && e.message); } catch (e2) {}
      }
    }
    /** lead guitar v4: which recording plays a note. The string and fret the neck shows (n.fret) when the screen knows
     *  it, otherwise the place nearest the hand; a ghost note takes the palm mute recorded at that position. If that
     *  position's fret band has not arrived it is asked for, and the nearest note that has is retuned meanwhile. */
    function pickZone(V, rec, n, key) {
      const table = (n.ghost || n.pm) && rec.pmKey ? rec.pmKey : rec.byKey;
      let cands = table[key];
      if (!cands || !cands.length) cands = rec.byKey[key];
      if (!cands || !cands.length) return null;
      const pos = V.pos == null ? 7 : V.pos;
      let best = null, bs = 1e9;
      for (const z of cands) {
        const c = (n.fret != null ? (z.fret === n.fret ? 0 : 40 + Math.abs(z.fret - n.fret)) : Math.abs(z.fret - pos)) + Math.abs(key - z.root) * 6;
        if (c < bs) { bs = c; best = z; }
      }
      V.pos = pos + (best.fret - pos) * 0.5;
      // tally for tests/lead_guitar_live: own = the fret the screen lit, off = a fret was given and not found, near = no fret
      // given (played where the hand is), alt = a stand-in while a band loads, none = nothing to play
      const tl = rec.tally || (rec.tally = { own: 0, off: 0, near: 0, alt: 0, none: 0 });
      if (rec.bufs[best.part]) { tl[n.fret == null ? 'near' : best.fret === n.fret ? 'own' : 'off']++; return best; }
      rec.need(best.part).catch(() => {});
      let alt = null, as = 1e9;
      for (let d = 0; d <= 12 && !alt; d++) for (const k of d ? [key - d, key + d] : [key]) {
        if (k < 0 || k > 127) continue;
        const pool = (table[k] && table[k].length ? table[k] : rec.byKey[k]) || [];
        for (const z of pool) if (rec.bufs[z.part]) { const c = Math.abs(z.fret - best.fret) + Math.abs(z.str - best.str) * 2; if (c < as) { as = c; alt = z; } }
      }
      tl[alt ? 'alt' : 'none']++;
      return alt;
    }
    function recNote(V, rec, n, T) {
      const { ctx } = A;
      const key = clamp(Math.round(n.midi), 0, 127);
      const list = rec.byKey[key];
      if (!list || !list.length) return;
      // partner v2: of the takes at this dynamic, the one recorded nearest this pitch (least resampling), and among
      // equals the next round-robin take, so repeated notes never machine-gun the same sample
      let layer = list.filter((c) => c.vlo != null && n.vel >= c.vlo && n.vel < c.vhi);
      if (!layer.length) { let d = 9, v = null; for (const c of list) { const x = Math.abs(c.v - n.vel); if (x < d) { d = x; v = c.v; } } layer = list.filter((c) => c.v === v); }
      const near = Math.min(...layer.map((c) => Math.abs(n.midi - c.root)));
      const best = layer.filter((c) => Math.abs(n.midi - c.root) === near);
      V.rr = ((V.rr || 0) + 1) % 997;
      let z = rec.banded ? pickZone(V, rec, n, key) : best[V.rr % best.length];
      if (!z) return;
      // lead guitar v4: one take per position, so no two picks are made identical: a hair of tuning, level and attack
      const vary = rec.banded ? ((V.rr * 7919) % 101) / 100 - 0.5 : 0;
      // lead guitar v5: the player's own take of this note where the takes hold one (takeFor); else the plain note, as before
      const tk = rec.banded && rec.takes && V.gtr ? takeFor(V, rec, n, z, T) : null;
      const RC = tk ? rec.takes : rec;
      if (tk) { z = tk.z; const tl = rec.tally; if (tl) tl[tk.kind] = (tl[tk.kind] || 0) + 1; }
      const src = ctx.createBufferSource();
      src.buffer = RC.bufs[z.part];
      const sr = RC.meta.sr;
      const tap = n.tap ? V.tapSkip || 0.028 : 0; // audio-rule v1: a hammer-on or slide starts past the pick's attack (sax v1: a slur past the tongue's)
      const off = z.start / sr + RC.shift[z.part] + tap + (rec.banded && !tap && !tk ? (vary + 0.5) * 0.0012 : 0);
      const skip = z.sk && !tap ? z.sk / sr : 0; // strings v2: a bowed note starts where the bow has spoken
      const rate = Math.pow(2, (n.midi + (tk ? tk.shift || 0 : 0) - z.root + (rec.banded ? ((z.tune || 0) + vary * (tk ? 2 : 4)) / 100 : rec.hd || RC.meta.arts ? (z.tune || 0) / 100 : 0)) / 12);
      src.playbackRate.value = rate;
      const loop = z.ls != null && z.ls >= 0;
      if (loop) { src.loop = true; src.loopStart = off + z.ls / sr; src.loopEnd = off + z.le / sr; }
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      const layers = rec.meta.layers || 1, span = rec.meta.velTone != null ? rec.meta.velTone : layers > 1 ? 0.25 : 1;
      lp.frequency.value = Math.min(18000, 900 * Math.pow(2, (n.vel * span + (1 - span)) * 4.6) + n.midi * 35);
      const env = ctx.createGain();
      const gain = Math.min(6, Math.pow(Math.max(0.05, n.vel) / (z.v || 0.8), 1.35)) * V.level * (rec.banded ? Math.pow(10, ((RC.meta.gainDb || 0) + vary * (tk ? 0.5 : 1.2)) / 20) : RC.meta.arts ? Math.pow(10, (RC.meta.gainDb || 0) / 20) : 1);
      const atk = n.tap ? 0.006 : V.attack ? clamp(V.attack * (n.len > 0.6 ? 1 : 0.35), 0.004, 0.2) : 0.003;
      env.gain.setValueAtTime(0, T);
      env.gain.linearRampToValueAtTime(gain, T + atk);
      const rel = rec.meta.rel ? rec.meta.rel[0] + (rec.meta.rel[1] - rec.meta.rel[0]) * clamp((n.midi - 36) / 60, 0, 1) : 0.3;
      const end = T + n.len + (V.ring || 0);
      // guitar v3: a fretting finger lifts off over a few tens of milliseconds (a ghost or a fall is quicker); the old
      // quarter-of-rel gate (20–30 ms) clipped every note like a key
      const relTau = V.gtr ? (n.ghost ? 0.018 : n.fall ? 0.03 : n.len < 0.16 ? 0.028 : 0.05) : rel / 4;
      env.gain.setValueAtTime(gain, Math.max(T + atk, end));
      env.gain.setTargetAtTime(0, Math.max(T + atk, end), relTau);
      // pitch: bends glide (a string is pushed), slides and falls step fret by fret on a fretted string
      const dt = src.detune;
      // a real bend carries its own pitch: only what brings its top to the note (and a let-down it lacks) is ours
      const curve = tk && tk.curve ? tk.curve : n.curve || [];
      const vib = tk && tk.realVib ? null : tk && tk.vibDelay && n.vib ? { ...n.vib, delay: Math.max(n.vib.delay || 0, tk.vibDelay) } : n.vib;
      if (dt && curve.length) easeCurve(dt, curve, T);
      if (dt && (n.slide || n.fall)) {
        if (!curve.length) dt.setValueAtTime(0, T);
        if (n.slide) fretSteps(dt, n.slide.from, 0, T, n.slide.dur, 0, !V.gtr);
        if (n.fall) fretSteps(dt, 0, -n.fall.semis, n.fall.at, n.fall.dur, 0, !V.gtr);
      }
      let lfo = null;
      if (dt && vib && n.len > 0.3 && V.gtr && end + 0.15 - (T + vib.delay) > 0.12) {
        // guitar v3: vibrato as a hand does it, sharp of the note only, its rate and width wandering a little from
        // cycle to cycle and settling in over the first few tenths of a second (a fixed sine is a machine's)
        const on = T + vib.delay, dur = Math.max(0.05, end + 0.15 - on);
        const cs = ctx.createConstantSource();
        cs.offset.setValueAtTime(0, T);
        cs.offset.setValueCurveAtTime(vibCurve(vib, dur, true, (n.midi * 7919 + Math.round(T * 1000)) | 0), on, dur);
        cs.connect(dt); cs.start(T); cs.stop(on + dur + 0.02);
        lfo = cs;
      } else if (dt && n.vib && n.len > 0.3 && !V.gtr) {
        // a fretted string can only be pushed sharp: guitar vibrato swings between the note and above it (a bend
        // wobble), its width growing as it settles; bowed and keyed voices swing both ways
        const up = !!V.gtr, d = n.vib.depth, on = T + n.vib.delay, full = on + 0.3;
        lfo = ctx.createOscillator(); lfo.frequency.setValueAtTime(n.vib.rate * 0.9, T); lfo.frequency.linearRampToValueAtTime(n.vib.rate, full);
        const lg = ctx.createGain(); lg.gain.setValueAtTime(0, T); lg.gain.setValueAtTime(0, on); lg.gain.linearRampToValueAtTime(up ? d / 2 : d, full);
        lfo.connect(lg).connect(dt); lfo.start(T); lfo.stop(end + rel + 0.2);
        if (up && ctx.createConstantSource) {
          const dc = ctx.createConstantSource(); dc.offset.setValueAtTime(0, T); dc.offset.setValueAtTime(0, on); dc.offset.linearRampToValueAtTime(d / 2, full);
          dc.connect(dt); dc.start(T); dc.stop(end + rel + 0.2);
        }
      }
      src.connect(lp).connect(env).connect(V.out);
      src.start(T, off + skip, loop ? undefined : Math.max(0.05, z.len / sr - 0.01 - tap - skip));
      src.stop(end + Math.max(rel * 1.6, relTau * 6) + 0.05);
      return { env, src, end, gain, lfo, base: n.midi, relTau, lp, take: tk ? tk.kind : null, ends: T + (z.len / sr - tap) / rate };
    }
    /** lead guitar v5: the player's own take for a note, where inst/lead-takes holds one and it has arrived. A note in a
     *  line: the same string and fret, cut from a scale played in time, met from below or from above as this note is, and
     *  never the take just used. A held note with vibrato: the player's own vibrato at that fret (no pitch curve of ours).
     *  A bend on a long note (the player's bends take a third of a second and more to arrive, so a note of about a second
     *  or longer): a real bend of that size, moved to the pitch (at most three semitones). Null: the plain
     *  note plays, with the engine's own vibrato or bend, as before. */
    const TAKES_TRIM_DB = -0.6;
    let takesOn = true; // useTakes(false): the plain notes alone (tests compare the two)
    function useTakes(on) { takesOn = !!on; }
    function takeFor(V, rec, n, z, T) {
      const TK = rec.takes;
      if (!takesOn || !TK || !TK.ready || n.tap || n.ghost || n.pm || n.slide || n.fall || z.pm || z.fret == null) return null;
      const has = (q) => !!TK.bufs[q.part], tsr = TK.meta.sr, curve = n.curve || [];
      if (curve.length) {
        const b = -curve[0][1], wantRel = curve[curve.length - 1][1] < -0.5;
        if (!(b > 0.7 && b < 3.3) || curve[0][0] > T + 0.01) return null;
        let best = null, bs = 1e9;
        for (const q of TK.bend) {
          const tr = n.midi - b - q.root, k = Math.pow(2, -tr / 12), rise = q.rise * k;
          if (Math.abs(q.step - b) > 0.3 || Math.abs(tr) > 3 || !has(q)) continue;
          if (rise > 0.6 || rise > 0.45 * n.len) continue; // a bend that takes most of the note to arrive is a different idea
          if (q.rel != null && !wantRel && n.len > q.rel * k - 0.1) continue; // it would come down while the note is held
          const c = Math.abs(tr) * 0.6 + rise * 2 + (q === V.lastBend ? 3 : 0) + Math.max(0, n.len - (q.len / tsr) * k) * 3;
          if (c < bs) { bs = c; best = q; }
        }
        if (!best) return null;
        V.lastBend = best;
        const k = Math.pow(2, -(n.midi - b - best.root) / 12), rise = best.rise * k, d = b - best.size;
        const cv = [[T, 0], [T + rise, d]];
        if (wantRel && (best.rel == null || best.rel * k > n.len - 0.05)) cv.push([T + Math.max(rise + 0.05, n.len - 0.16), d], [T + n.len - 0.02, d - b]);
        return { z: best, kind: 'bend', shift: -b, curve: cv, vibDelay: rise + 0.15, realVib: best.wob >= 14 };
      }
      if (n.vib && n.len > 0.5) {
        let best = null, bs = 1e9;
        for (let d = -1; d <= 1; d++) for (const q of TK.vibKey[Math.round(n.midi) + d] || []) {
          if (!has(q)) continue;
          const c = Math.abs(d) * 4 + (q.str === z.str ? 0 : 1) + Math.abs(q.fret - z.fret) * 0.2;
          if (c < bs) { bs = c; best = q; }
        }
        return best ? { z: best, kind: 'vib', realVib: true } : null;
      }
      if (n.vib || n.carry || n.len + (V.ring || 0) > (TK.meta.runMax || 0.47) - 0.05) return null;
      const L = TK.runAt[z.str * 32 + z.fret];
      if (!L) return null;
      const prev = V.last, dir = prev && prev.until > T - 0.7 ? Math.sign(n.midi - prev.midiEnd) : 0;
      V.runSeq = (V.runSeq || 0) + 1;
      let best = null, bs = 1e9;
      for (const q of L) {
        if (!has(q)) continue;
        const c = (dir && q.dir !== dir ? 1 : 0) + (q.at ? Math.max(0, 4 - (V.runSeq - q.at)) : 0) + ((q.start * 31 + V.runSeq * 17) % 13) / 40;
        if (c < bs) { bs = c; best = q; }
      }
      if (best) best.at = V.runSeq;
      return best ? { z: best, kind: 'run' } : null;
    }
    /** lead guitar v5: fetch the player's takes behind the plain notes (never waited for by a note: the plain note plays
     *  until its band of takes has arrived). The bends are one small part, always held. */
    function leadTakes(ctx, rec) {
      if (rec.takesP) return rec.takesP;
      const aim0 = rec.aim;
      rec.aim = (lo, hi) => { rec.aimed = [lo, hi]; const TK = rec.takes; if (TK) { TK.aim(lo, hi).catch(() => {}); if (TK.pin >= 0) TK.need(TK.pin).catch(() => {}); } return aim0(lo, hi); };
      rec.takesP = loadRec(ctx, 'lead-takes').then(async (TK) => {
        TK.runAt = {}; TK.vibKey = {}; TK.bend = [];
        for (const q of TK.meta.zones) {
          if (q.kind === 'run') (TK.runAt[q.str * 32 + q.fret] = TK.runAt[q.str * 32 + q.fret] || []).push(q);
          else if (q.kind === 'vib') (TK.vibKey[q.root] = TK.vibKey[q.root] || []).push(q);
          else if (q.kind === 'bend') TK.bend.push(q);
        }
        TK.pin = TK.meta.parts.findIndex((p) => p.bends);
        TK.ready = true; rec.takes = TK;
        const a = rec.aimed || [4, 7];
        await Promise.all([TK.aim(a[0], a[1]), TK.pin >= 0 ? TK.need(TK.pin) : null]).catch(() => {});
        return TK;
      });
      rec.takesP.catch((e) => { try { console.warn('[interval] partner: the lead\'s own takes did not load; the plain notes play:', e && e.message); } catch (x) {} });
      return rec.takesP;
    }
    /** guitar v3: a slide on a fretted string is a run of semitones (each fret it crosses), not a glide: the pitch steps,
     *  with a few milliseconds between frets, fast at first and slowing into the target. `smooth` keeps the old glide
     *  (a fretless or bowed voice). Values are semitones relative to `base`. */
    function fretSteps(param, from, to, T, dur, base = 0, smooth = false) {
      if (smooth) { param.setValueAtTime((from - base) * 100, T); for (let k = 1; k <= 6; k++) { const x = k / 6, e = x * x * (3 - 2 * x); param.linearRampToValueAtTime((from + (to - from) * e - base) * 100, T + dur * x); } return; }
      const n = Math.round(Math.abs(to - from));
      const dir = Math.sign(to - from) || 1;
      param.setValueAtTime((from - base) * 100, T);
      let prev = from;
      for (let k = 1; k <= n; k++) {
        const x = k / n, tk = T + dur * (1 - Math.pow(1 - x, 0.7));
        const v = k === n ? to : from + dir * k;
        param.setValueAtTime((prev - base) * 100, Math.max(T, tk - 0.004));
        param.linearRampToValueAtTime((v - base) * 100, tk);
        prev = v;
      }
      if (!n) param.setValueAtTime((to - base) * 100, T + dur);
    }
    /** guitar v3: a vibrato curve in cents, 100 points a second: depth settles in, rate and width drift a little. up: the
     *  pitch swings between the note and above it (a fretted string is only ever pushed sharp). */
    function vibCurve(vib, dur, up, seed) {
      const sr = 100, N = Math.max(2, Math.ceil(dur * sr)), out = new Float32Array(N);
      let s = (seed >>> 0) || 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      const d = vib.depth * (up ? 1.3 : 1), ramp = 0.32 + rnd() * 0.18;
      let ph = 0, cyc = 1, wob = rnd() * 6.28;
      for (let i = 0; i < N; i++) {
        const t = i / sr;
        const rate = vib.rate * (1 + 0.06 * Math.sin(6.283 * 0.41 * t + wob) + 0.03 * (rnd() - 0.5));
        const before = ph; ph += (6.283 * rate) / sr;
        if (Math.floor(ph / 6.283) !== Math.floor(before / 6.283)) cyc = 0.86 + rnd() * 0.28;
        const env = Math.min(1, t / ramp) * (0.92 + 0.08 * Math.sin(6.283 * 0.23 * t));
        out[i] = up ? d * cyc * env * (0.5 - 0.5 * Math.cos(ph)) : d * cyc * env * Math.sin(ph);
      }
      return out;
    }
    /** A pitch curve ([[t, semitones]…]) on a detune param, each move eased (a hand speeds up, then slows into the pitch). */
    function easeCurve(param, curve, T) {
      param.setValueAtTime(curve[0][1] * 100, T);
      let pt = Math.max(T, curve[0][0]), pv = curve[0][1];
      for (let i = 1; i < curve.length; i++) {
        const [t1, v1] = curve[i], tt = Math.max(pt + 0.001, t1);
        if (v1 === pv) { param.setValueAtTime(v1 * 100, tt); pt = tt; continue; }
        param.setValueAtTime(pv * 100, pt);
        for (let k = 1; k <= 6; k++) { const x = k / 6, e = x * x * (3 - 2 * x); param.linearRampToValueAtTime((pv + (v1 - pv) * e) * 100, pt + (tt - pt) * x); }
        pt = tt; pv = v1;
      }
    }
    // audio-rule v1: a recorded guitar line, one string at a time: each note stops the last; a legato note (hammer-on,
    // pull-off, slide) glides from where the last one ended and starts past the pick, as the string it replaces did
    function gtrNote(V, n, T) {
      const prev = V.last;
      // guitar v3: a hammer-on, pull-off or slide is the same string still ringing at a new fret: the note that is
      // sounding carries on (no new pick, no restarted sample), its pitch moves, a fret tap marks a hammer-on
      // (lead guitar v5: a take from a line is under half a second long; a note it cannot outlast is picked softly instead)
      if (n.legato && prev && prev.src && prev.until > T - 0.05 && prev.end + 0.02 > T && Math.abs(n.midi - prev.midiEnd) <= 7 && !(prev.ends && prev.ends < T + n.len + 0.05) && carryOn(V, prev, n, T)) return;
      const dist = prev ? Math.abs(n.midi - prev.midiEnd) : 99;
      if (prev && prev.end > T) {
        // a new pick on the same string stops the old note at once; on another string it rings into the new one a moment
        try { prev.env.gain.cancelScheduledValues(T); prev.env.gain.setTargetAtTime(0, T, n.legato ? 0.008 : dist >= 5 ? 0.05 : 0.016); prev.src.stop(T + 0.4); } catch (e) {}
      }
      let m = n;
      if (n.legato && prev && prev.until > T - 0.3) {
        // too far to carry (or the old note has died away): a softer attack, the pitch arriving fret by fret
        const glide = n.slideTime || 0.012;
        m = { ...n, tap: true, vel: n.vel * 0.75, slide: glide > 0.02 ? { from: prev.midiEnd - n.midi, dur: glide } : null };
      }
      if (n.ghost) m = V.rec && V.rec.pmKey ? { ...m, len: Math.min(m.len, 0.09), vel: m.vel * 0.62 } : { ...m, len: Math.min(m.len, 0.05), vel: m.vel * 0.5 };
      const r = recNote(V, V.rec, m, T);
      if (r) V.last = { ...r, until: T + m.len, midiEnd: n.midi + (n.curve && n.curve.length ? n.curve[n.curve.length - 1][1] : 0) + (n.fall ? -n.fall.semis : 0) };
      const ng = V.amp && V.amp.state === 'on' && V.amp.ng;
      if (ng && r) {
        const p = ng.gain, open = Math.max(A.ctx.currentTime, T - 0.012);
        p.cancelScheduledValues(open); p.setTargetAtTime(1, open, 0.002);
        p.setTargetAtTime(0.003, r.end + 0.45, 0.09);
      }
    }

    /** guitar v3: carry the sounding note on to a new fret (hammer-on, pull-off, legato slide). Returns false if it can't. */
    function carryOn(V, prev, n, T) {
      const { ctx } = A;
      const dt = prev.src.detune, g = prev.env.gain;
      if (!dt) return false;
      try {
        const from = prev.midiEnd, to = n.midi, base = prev.base;
        dt.cancelScheduledValues(T);
        // the old note's vibrato stops where the finger moves
        if (prev.lfo && prev.lfo.offset) { try { prev.lfo.stop(T + 0.005); } catch (e) {} }
        if (n.slideTime && n.slideTime > 0.02) fretSteps(dt, from, to, T, n.slideTime, base);
        else { dt.setValueAtTime((from - base) * 100, T); dt.linearRampToValueAtTime((to - base) * 100, T + 0.004); }
        // the new fret's own moves (a bend after the hammer, a fall at the end) ride on top
        if (n.curve && n.curve.length) { const shifted = n.curve.map(([t, sm]) => [t, sm + to - base]); easeCurve(dt, shifted, Math.max(T + 0.006, shifted[0][0])); }
        if (n.fall) fretSteps(dt, to, to - n.fall.semis, n.fall.at, n.fall.dur, base);
        // the string keeps its energy: a hammer-on sounds a touch softer than the note it came from, a pull-off plucks
        // the string again with the fingertip (a small lift that settles)
        const lvl = prev.gain;
        g.cancelScheduledValues(T);
        if (to < from) { g.setValueAtTime(lvl * 0.95, T); g.linearRampToValueAtTime(lvl * 1.12, T + 0.006); g.setTargetAtTime(lvl * 0.9, T + 0.006, 0.06); }
        else g.setTargetAtTime(lvl * 0.88, T, 0.02);
        const end = T + n.len;
        g.setTargetAtTime(0, end, n.fall ? 0.03 : 0.05);
        prev.src.stop(end + 0.4);
        // the fret's tap on a hammer-on: the start of the new note's recording, quiet and dark, for a few milliseconds
        if (to > from && V.rec) {
          const tapN = { midi: to, vel: Math.max(0.05, n.vel * 0.5), len: 0.025 };
          const t2 = recNote(V, V.rec, tapN, T);
          if (t2) { try { t2.env.gain.cancelScheduledValues(T); t2.env.gain.setValueAtTime(0, T); t2.env.gain.linearRampToValueAtTime(t2.gain * 0.22, T + 0.002); t2.env.gain.setTargetAtTime(0, T + 0.004, 0.012); t2.lp.frequency.setValueAtTime(1500, T); t2.src.stop(T + 0.12); } catch (e) {} }
        }
        let lfo = null;
        if (n.vib && n.len > 0.3) {
          const on = T + n.vib.delay, dur = Math.max(0.05, end + 0.15 - on);
          const cs = ctx.createConstantSource();
          cs.offset.setValueAtTime(0, T);
          cs.offset.setValueCurveAtTime(vibCurve(n.vib, dur, true, (n.midi * 104729 + Math.round(T * 1000)) | 0), on, dur);
          cs.connect(dt); cs.start(T); cs.stop(on + dur + 0.02); lfo = cs;
        }
        V.last = { ...prev, end, until: end, lfo, midiEnd: to + (n.curve && n.curve.length ? n.curve[n.curve.length - 1][1] : 0) + (n.fall ? -n.fall.semis : 0) };
        const ng = V.amp && V.amp.state === 'on' && V.amp.ng;
        if (ng) { const p = ng.gain, open = Math.max(ctx.currentTime, T - 0.012); p.cancelScheduledValues(open); p.setTargetAtTime(1, open, 0.002); p.setTargetAtTime(0.003, end + 0.45, 0.09); }
        return true;
      } catch (e) { return false; }
    }

    // ---------------------------------------------------------------- synthesized instruments
    function vibesNote(V, n, T) {
      const { ctx } = A;
      const f = mtof(n.midi), dur = Math.max(n.len + 0.6, 1.2);
      const t60 = clamp(4.2 * Math.pow(261 / f, 0.55), 1.2, 6);
      const parts = [[1, 1, t60], [3.984, 0.28 * (0.5 + n.vel), 0.5], [10.03, 0.09 * n.vel, 0.12]];
      const bus = ctx.createGain(); bus.gain.value = 0.32 * Math.pow(n.vel, 1.2) * V.level;
      for (const [r, a, d] of parts) {
        if (f * r > 18000) continue;
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * r;
        const e = ctx.createGain();
        e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(a, T + 0.002); e.gain.setTargetAtTime(0, T + 0.002, d / 6.9);
        // dampened by the pedal when the note is done
        e.gain.setTargetAtTime(0, T + dur, 0.08);
        o.connect(e).connect(bus); o.start(T); o.stop(T + dur + 0.6);
      }
      // the mallet
      const nb = noise(ctx), ns = ctx.createBufferSource(); ns.buffer = nb;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f * 6); bp.Q.value = 1.2;
      const ne = ctx.createGain(); ne.gain.setValueAtTime(0.25 * n.vel, T); ne.gain.exponentialRampToValueAtTime(0.0005, T + 0.018);
      ns.connect(bp).connect(ne).connect(bus); ns.start(T); ns.stop(T + 0.03);
      bus.connect(V.out);
    }
    let NOISE = null;
    function noise(ctx) {
      if (NOISE && NOISE.sampleRate === ctx.sampleRate) return NOISE;
      NOISE = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return NOISE;
    }
    function organSetup(V) {
      const { ctx } = A;
      const g = (v = 1) => { const x = ctx.createGain(); x.gain.value = v; return x; };
      const bars = DRAWBARS[V.drawbars || 'jazz'];
      const real = new Float32Array(17), imag = new Float32Array(17);
      bars.forEach((lv, i) => { imag[DB_H[i]] += lv / 8 * Math.pow(0.82, i * 0.4); });
      V.wave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
      // rotary speaker: horn (highs) and drum (lows) turn at their own speeds, with doppler and amplitude movement
      const inp = g(1), horn = ctx.createBiquadFilter(), drum = ctx.createBiquadFilter();
      horn.type = 'highpass'; horn.frequency.value = 800; drum.type = 'lowpass'; drum.frequency.value = 800;
      const mk = (src, rate, depthMs, am) => {
        const d = ctx.createDelay(0.05); d.delayTime.value = 0.006;
        const l = ctx.createOscillator(); l.frequency.value = rate;
        const ld = g(depthMs / 1000), amG = g(1 - am), la = g(am);
        l.connect(ld).connect(d.delayTime); l.connect(la).connect(amG.gain);
        const p = ctx.createStereoPanner ? ctx.createStereoPanner() : g(1);
        if (p.pan) { const lp = g(0.6); l.connect(lp).connect(p.pan); }
        src.connect(d).connect(amG).connect(p);
        l.start();
        return { l, out: p };
      };
      inp.connect(horn); inp.connect(drum);
      const h = mk(horn, 0.8, 0.5, 0.25), dm = mk(drum, 0.68, 0.25, 0.12);
      const sh = A.ctx.createWaveShaper(); sh.curve = shaperCurve(1.6); sh.oversample = '2x';
      const post = g(0.55);
      h.out.connect(sh); dm.out.connect(sh); sh.connect(post).connect(V.out);
      V.in = inp; V.rotors = [h.l, dm.l];
    }
    function organSpeed(V, fast, T) { if (V && V.sy) { V.sy.port.postMessage({ type: 'rotary', fast: !!fast }); return; } if (!V.rotors) return; const [h, d] = V.rotors; h.frequency.setTargetAtTime(fast ? 6.8 : 0.8, T, fast ? 0.6 : 1.4); d.frequency.setTargetAtTime(fast ? 5.9 : 0.68, T, fast ? 1.2 : 2.2); }
    function organNote(V, n, T) {
      const { ctx } = A;
      const f = mtof(n.midi);
      const o = ctx.createOscillator(); o.setPeriodicWave(V.wave); o.frequency.value = f / 2;
      const e = ctx.createGain(), amp = 0.16 * V.level * (0.7 + 0.3 * n.vel);
      e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(amp, T + 0.006);
      e.gain.setValueAtTime(amp, T + n.len); e.gain.linearRampToValueAtTime(0, T + n.len + 0.03);
      o.connect(e).connect(V.in); o.start(T); o.stop(T + n.len + 0.06);
      // single-trigger percussion (third harmonic) and key click
      if (!n.legato) {
        const p = ctx.createOscillator(); p.type = 'sine'; p.frequency.value = f * 3;
        const pe = ctx.createGain(); pe.gain.setValueAtTime(0.09 * V.level * n.vel, T); pe.gain.setTargetAtTime(0, T, 0.07);
        p.connect(pe).connect(V.in); p.start(T); p.stop(T + 0.5);
        const ns = ctx.createBufferSource(); ns.buffer = noise(ctx);
        const ce = ctx.createGain(); ce.gain.setValueAtTime(0.03 * V.level, T); ce.gain.exponentialRampToValueAtTime(0.0003, T + 0.004);
        ns.connect(ce).connect(V.in); ns.start(T); ns.stop(T + 0.01);
      }
      if (n.curve && n.curve.length) { o.detune.setValueAtTime(n.curve[0][1] * 100, T); for (const [t, sm] of n.curve) o.detune.linearRampToValueAtTime(sm * 100, Math.max(T, t)); }
    }
    function synthSetup(V) {
      const { ctx } = A;
      const g = (v = 1) => { const x = ctx.createGain(); x.gain.value = v; return x; };
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
      o1.type = 'sawtooth'; o2.type = 'sawtooth'; o3.type = 'square';
      o1.detune.value = -7; o2.detune.value = 7;
      const m1 = g(0.5), m2 = g(0.5), m3 = g(0.22);
      const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.Q.value = 3.2; flt.frequency.value = 900;
      const vca = g(0);
      const sh = ctx.createWaveShaper(); sh.curve = shaperCurve(1.8); sh.oversample = '2x';
      o1.connect(m1).connect(flt); o2.connect(m2).connect(flt); o3.connect(m3).connect(flt);
      flt.connect(vca).connect(sh).connect(V.out);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 5.4; const lg = g(0);
      lfo.connect(lg); lg.connect(o1.detune); lg.connect(o2.detune); lg.connect(o3.detune);
      const bend = ctx.createConstantSource ? ctx.createConstantSource() : null;
      if (bend) { bend.offset.value = 0; bend.connect(o1.detune); bend.connect(o2.detune); bend.connect(o3.detune); bend.start(); }
      for (const o of [o1, o2, o3, lfo]) o.start();
      Object.assign(V, { o1, o2, o3, flt, vca, lfo, lg, bend });
    }
    function synthNote(V, n, T) {
      const f = mtof(n.midi);
      const glide = n.legato || n.glide ? 0.05 : 0.004;
      for (const [o, mul] of [[V.o1, 1], [V.o2, 1], [V.o3, 0.5]]) { o.frequency.cancelScheduledValues(T); o.frequency.setTargetAtTime(f * mul, T, glide / 3); }
      const amp = 0.2 * V.level * (0.55 + 0.45 * n.vel);
      const cut = clamp(700 + 4200 * n.vel + f * 1.5, 500, 12000);
      V.flt.frequency.cancelScheduledValues(T);
      V.vca.gain.cancelScheduledValues(T);
      if (!n.legato) {
        V.flt.frequency.setValueAtTime(cut * 1.6, T); V.flt.frequency.setTargetAtTime(cut, T, 0.08);
        V.vca.gain.setTargetAtTime(amp, T, 0.004);
      } else { V.flt.frequency.setTargetAtTime(cut, T, 0.05); V.vca.gain.setTargetAtTime(amp, T, 0.01); }
      V.vca.gain.setTargetAtTime(0, T + n.len, n.rel || 0.06);
      if (V.bend) { const b = V.bend.offset; b.cancelScheduledValues(T); const c = n.curve || []; b.setValueAtTime(c.length ? c[0][1] * 100 : 0, T); for (const [t, sm] of c) b.linearRampToValueAtTime(sm * 100, Math.max(T, t)); if (!c.length) b.setValueAtTime(0, T); }
      V.lg.gain.cancelScheduledValues(T);
      V.lg.gain.setValueAtTime(0, T);
      if (n.vib && n.len > 0.3) { V.lfo.frequency.setValueAtTime(n.vib.rate, T); V.lg.gain.setValueAtTime(0, T + n.vib.delay); V.lg.gain.linearRampToValueAtTime(n.vib.depth, T + n.vib.delay + 0.3); }
    }

    // ---------------------------------------------------------------- the band engine's synths (synth engine v1)
    // The organ and the synth instruments play on 'iv-synth', the band engine's synth, which the band's worklet module
    // registers on the band's context: the same voices the band plays, sample-locked to its clock. Where the band runs
    // its main-thread fallback there is no worklet module, and the Web Audio organ and lead above stand in.
    // SY_LEVEL: every preset is levelled in the engine (its LEVELS table), so one gain brings them to the partner's
    // phrase loudness (about -18 dBFS gated, as TRIM does for the others); SY_TRIM evens out the phrase it plays here.
    // (measured offline with partner_level.py's phrase: dev/tests/partner_synth_level.py)
    const SY_LEVEL = 1, SY_TRIM = { o_jazz: 1.03, o_gospel: 1.03, o_soft: 1.03, l_saw: 1.07, l_square: 1.03, l_sine: 0.89, l_fat: 1.04, l_chip: 0.87, k_hits: 1.68, k_mallet: 1.25 };
    /** The band loads its synth engine (synth.js) into the audio thread on demand: ask for it before playing it. */
    async function synthReady(ctx) {
      const B = root.IntervalBand;
      try { if (B && B.ensureSynth && B.transport && B.transport.ctx === ctx) await B.ensureSynth(); } catch (e) {}
      return true;
    }
    function synthWorklet(V, preset) {
      const { ctx } = A;
      if (!root.AudioWorkletNode || !ctx.audioWorklet) return false;
      let node;
      try { node = new AudioWorkletNode(ctx, 'iv-synth', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] }); } catch (e) { return false; }
      const lv = ctx.createGain(); lv.gain.value = SY_LEVEL * (SY_TRIM[preset] || 1);
      node.connect(lv).connect(V.out);
      node.port.postMessage({ type: 'patch', patch: preset, tempo: A.tempo || 100 });
      V.sy = node; V.syLv = lv; V.preset = preset;
      return true;
    }

    // ---------------------------------------------------------------- the guitar chain
    // lead guitar v4: per tone, the level (dB) that keeps the old gated loudness with the new recordings, and the
    // presence (dB at 2.4 kHz) given back to the driven tones
    // solo level v1 (1 Dec 2026, Owner: "slightly too loud vs the band"): measured live, during the partner's own turns, the
// driven tones sat 1.6 to 3.1 dB over the band (blues, rock, metal, country) while clean guitar, organ, nylon and keys
// sat at or under it; the driven tones and the steel-string acoustic (TRIM) take 2 dB off. Before that each tone was
// matched to the old electric's level.
const LEAD_OUT = { clean: 1.6, twang: 0.5, bright: 2.7, crunch: -2.9, lead: -3.2, high: -3.0 };
    const LEAD_PRES = { crunch: 2.5, lead: 2.5, high: 2.5 };
    async function guitarSetup(V, toneId) {
      const { ctx } = A;
      const g = (v = 1) => { const x = ctx.createGain(); x.gain.value = v; return x; };
      // audio-rule v1: a recorded guitar plays into the amp (DI electric, or the recorded nylon), not a synthesized string
      const t = GTR[toneId] || GTR.clean;
      if (toneId === 'nylon') V.rec = await loadRec(ctx, 'nylon');
      else {
        // lead guitar v4: every string and fret recorded (inst/lead.json, Guitar-TECHS player 1); the 13-pitch map of
        // v1-v3 stands in if the new files cannot be fetched
        try { V.rec = await loadRec(ctx, 'lead'); await V.rec.aim(4, 7); } catch (e) { V.rec = await loadRec(ctx, 'electric'); }

      }
      if (V.rec.banded) {
        // This guitar (a humbucker at the bridge) is fuller and darker than the old map: over the test phrase its clean
        // tone sits within 2 dB of the same notes through the player's own miked amp, where the old map ran 18 dB
        // bright above 3 kHz. Each tone keeps its old loudness (LEAD_OUT), and the driven tones get back part of the
        // 2 kHz that v3 cut to tame the old map's nasal band, so the drive does not sit under its own fundamentals.
        const tr = g(Math.pow(10, (LEAD_OUT[toneId] || 0) / 20));
        if (LEAD_PRES[toneId]) { const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2400; pk.Q.value = 0.8; pk.gain.value = LEAD_PRES[toneId]; tr.connect(pk); pk.connect(V.out); }
        else tr.connect(V.out);
        V.out = tr;
        // lead guitar v5: the player's own takes, behind the plain notes. A line played with them rings fuller (a note in a
        // line sustains more than one played alone): 0.5 to 0.75 dB more over a phrase, clean and driven alike (an amp
        // evens out a trim made before it), so it is taken off here, after the amp (tests/lead_takes.py)
        leadTakes(ctx, V.rec).then(() => { tr.gain.value *= Math.pow(10, TAKES_TRIM_DB / 20); }, () => {});
      }
      const node = ctx.createGain(); node.gain.value = 1;
      const pre = ctx.createBiquadFilter(), mid = ctx.createBiquadFilter(), drive = g(t.drive), sh = ctx.createWaveShaper(), lp = ctx.createBiquadFilter();
      // guitar v3: the stand-in amp was voiced the same way, narrower still (a 260 Hz high-pass on the lead, a 1.3–1.6 kHz
      // peak 7–11 dB over the notes' fundamentals): a kazoo. Same remedy: low end in, a broad low-mid push for the
      // drive, the cabinet's presence peak taken down.
      pre.type = 'highpass'; pre.frequency.value = { lead: 120, high: 150, crunch: 90 }[t.pre] || 70; pre.Q.value = 0.6;
      mid.type = 'peaking'; mid.frequency.value = { crunch: 700, lead: 720, high: 800, twang: 2600, jazz: 500, nylon: 220 }[t.pre] || 800;
      mid.gain.value = { crunch: 2.5, lead: 3, high: 3, twang: 3, jazz: 1, nylon: 3 }[t.pre] || 0; mid.Q.value = 0.7;
      sh.curve = shaperCurve(t.drive > 3 ? 1.6 : 1.2); sh.oversample = '4x';
      lp.type = 'lowpass'; lp.frequency.value = t.lp; lp.Q.value = 0.7;
      let chain = node;
      chain.connect(pre); pre.connect(mid); mid.connect(drive); drive.connect(sh); sh.connect(lp);
      let last = lp;
      if (t.cab) {
        // a 4x12-ish cabinet: low thump, a scooped box, presence, and the speaker's roll-off
        const c1 = ctx.createBiquadFilter(), c2 = ctx.createBiquadFilter(), c3 = ctx.createBiquadFilter(), c4 = ctx.createBiquadFilter();
        c1.type = 'lowshelf'; c1.frequency.value = 240; c1.gain.value = 4; c1.Q.value = 0.7;
        c2.type = 'peaking'; c2.frequency.value = 400; c2.gain.value = -1.5; c2.Q.value = 1.1;
        c3.type = 'peaking'; c3.frequency.value = 1700; c3.gain.value = -3; c3.Q.value = 0.9;
        c4.type = 'lowpass'; c4.frequency.value = 5000; c4.Q.value = 0.7;
        last.connect(c1).connect(c2).connect(c3).connect(c4); last = c4;
      }
      if (t.body) { const b = ctx.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = 105; b.gain.value = 4; b.Q.value = 2; last.connect(b); last = b; }
      if (t.comp) { const k = ctx.createDynamicsCompressor(); k.threshold.value = -24; k.ratio.value = 4; k.attack.value = 0.003; k.release.value = 0.12; last.connect(k); last = k; }
      const lvl = g(t.level * 1.25 * (TRIM[toneId] || 1));
      const out = V.out;
      last.connect(lvl);
      // partner v2: the modelled amp above is the fallback; where the device can run it, the DI plays into a real
      // amp-and-cabinet capture instead (the band's own captures), with a pedal in front for the driven tones
      const modelled = g(1); lvl.connect(modelled).connect(out);
      V.out = node; V.gtr = true; V.tone = t; V.level = (DI_TRIM[toneId] || 1); lvl.gain.value *= (OUT_TRIM[toneId] || 1);
      V.amp = { node, out, modelled, head: pre, toneId, state: 'modelled' };
      if (AMP[toneId] && ampAllowed()) {
        // wait a few seconds for the capture; if it is slower, start on the modelled amp and switch when it is ready
        const p = ampOn(V).catch((e) => { V.amp.state = 'modelled'; V.amp.why = e && e.message ? e.message : String(e); });
        await Promise.race([p, new Promise((r) => setTimeout(r, 5000))]);
      }
    }

    // ---------------------------------------------------------------- captured amps (Neural Amp Modeler, as the band uses)
    // namIn: the DI level each capture is driven at (the partner's DI runs 8.3 dB under the band's); pre: a pedal or a
    // pick-attack EQ before the amp; out: level after it, matched to the modelled tone's gated loudness.
    // guitar v3: the tones were voiced thin and nasal: measured over a lead phrase (notes E4–E5), the 1.3–3 kHz band sat
    // 6–15 dB over the notes' own fundamentals (300–700 Hz), the buzzing-membrane balance of a kazoo, which a phone
    // speaker (mostly midrange) only exaggerates. Now: more low end into the amp, a broader and lower mid push for the
    // drive (a Tube Screamer's hump sits near 720 Hz), the 2 kHz plateau taken down after the amp, and no second
    // cabinet roll-off on a capture that already has its cabinet. Fundamentals now sit 0–5 dB under the peak.
    const AMP = {
      clean: { model: 'riffsmith-clean.json', namIn: 1.1, pre: [['highpass', 65, 0.6], ['lowshelf', 250, 0.7, 3], ['peaking', 520, 0.9, 2]], post: [['peaking', 1800, 0.7, -4.5], ['lowpass', 7600, 0.6]], out: 1 },
      twang: { model: 'riffsmith-clean.json', namIn: 1.5, pre: [['highpass', 100, 0.6], ['peaking', 2600, 0.9, 3], ['highshelf', 5200, 0.7, 2]], post: [['peaking', 1700, 0.9, -1.5], ['lowpass', 9000, 0.6]], out: 1 },
      bright: { model: 'riffsmith-clean.json', namIn: 1.3, pre: [['highpass', 110, 0.6], ['peaking', 2400, 1, 2.5], ['highshelf', 4800, 0.7, 2]], post: [['peaking', 1700, 0.9, -1.5], ['lowpass', 9000, 0.6]], out: 1 },
      crunch: { model: 'riffsmith-distorted.json', namIn: 0.16, pre: [['highpass', 90, 0.6], ['peaking', 700, 0.7, 2], ['lowpass', 7000, 0.6]], post: [['lowshelf', 260, 0.7, 2.5], ['peaking', 2200, 0.8, -3.5], ['highshelf', 6500, 0.7, -2.5]], out: 1 },
      // a Tube Screamer's job: trim the lowest lows going into the amp and push the mids, so the drive sings instead
      // of farting; the nasal band above it is taken back out after the amp
      lead: { model: 'riffsmith-distorted.json', namIn: 1.25, pre: [['highpass', 130, 0.5], ['peaking', 720, 0.65, 3.5], ['lowpass', 6500, 0.6]], post: [['lowshelf', 280, 0.7, 3], ['peaking', 2200, 0.8, -4], ['highshelf', 6500, 0.7, -3]], out: 1 },
      high: { model: 'riffsmith-distorted.json', namIn: 2.4, pre: [['highpass', 160, 0.5], ['peaking', 760, 0.65, 4], ['lowpass', 6200, 0.6]], post: [['lowshelf', 260, 0.7, 3], ['peaking', 2300, 0.8, -4], ['highshelf', 6500, 0.7, -3]], out: 1 },
    };
    const AMP_SLIM = 0; // each capture's lighter submodel, as the band runs it
    // quality v1: studio sound runs the whole capture (Settings › Quality); read when the amp is built
    const ampSlim = () => { try { return root.IntervalQuality && root.IntervalQuality.ampSlim ? root.IntervalQuality.ampSlim() : AMP_SLIM; } catch (e) { return AMP_SLIM; } };
    const ampText = new Map();
    let ampMod = null;
    function ampAllowed() {
      try { if (IntervalStore.get('interval.amp') === 'modelled') return false; } catch (e) {}
      try { const st = root.IntervalAmp && root.IntervalAmp.status(); if (st && st.state === 'modelled' && st.why) return false; } catch (e) {}
      return typeof WebAssembly !== 'undefined' && !!(A.ctx.audioWorklet && root.AudioWorkletNode);
    }
    const rigUrl = (f) => new URL('rig/' + f, (root.document && document.baseURI) || root.location.href).href;
    async function ampEngine(ctx) {
      // the same module URL as the band's, so both share one engine (and one wasm) per audio context
      if (!ampMod) { ampMod = import(rigUrl('index.js')); ampMod.catch(() => { ampMod = null; }); }
      const m = await ampMod;
      return m.NamEngine.attach(ctx, { assetBaseUrl: rigUrl('') });
    }
    function ampModel(file) {
      if (!ampText.has(file)) { const p = fetch(rigUrl(file)).then((r) => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.text(); }); ampText.set(file, p); p.catch(() => ampText.delete(file)); }
      return ampText.get(file);
    }
    const within = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(what + ' took too long')), ms))]);
    /** Build the captured-amp path for a guitar voice and switch to it once the model is loaded. Throws if it can't. */
    async function ampOn(V) {
      const a = V.amp, spec = AMP[a.toneId], { ctx } = A;
      if (a.state === 'on') return;
      a.state = 'loading';
      const E = await within(ampEngine(ctx), 8000, 'the amp engine');
      const [nam, text] = await Promise.all([within(E.createNode(), 8000, 'the amp'), within(ampModel(spec.model), 8000, 'the amp capture')]);
      await within(nam.loadModel(text, { slimSize: ampSlim() }), 8000, 'the amp capture');
      const g = (v = 1) => { const x = ctx.createGain(); x.gain.value = v; return x; };
      const bq = ([type, f, q, gain]) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (gain != null) b.gain.value = gain; return b; };
      const pre = spec.pre.map(bq), post = spec.post.map(bq);
      const drive = g(spec.namIn), gate = g(0), lvl = g(spec.out * (AMP_OUT[a.toneId] || 1));
      // a noise gate that knows the score: a driven amp hisses between phrases, so it closes after the last note rings out
      const ng = g(spec.namIn > 0.12 && a.toneId !== 'clean' && a.toneId !== 'twang' && a.toneId !== 'bright' ? 0.003 : 1);
      let x = a.node; for (const f of pre) { x.connect(f); x = f; }
      x.connect(drive).connect(nam);
      x = nam; for (const f of post) { x.connect(f); x = f; }
      x.connect(ng).connect(lvl).connect(gate).connect(a.out);
      a.ng = ng.gain.value < 1 ? ng : null;
      nam.onprocessorerror = () => ampOff(V, 'the captured amp stopped on this device');
      Object.assign(a, { nam, gate, drive, lvl, pre, post, state: 'on', why: '' });
      const t = ctx.currentTime;
      a.modelled.gain.setTargetAtTime(0, t, 0.01); gate.gain.setTargetAtTime(1, t, 0.01);
      // audio-lean v1: once the crossfade is done the modelled amp is taken out of the graph, not left running muted
      // (its 4x-oversampled shaper, filters and compressor cost work for a contribution of exactly zero)
      a.detachT = setTimeout(() => { if (a.state !== 'on') return; try { a.node.disconnect(a.head); a.modelled.disconnect(a.out); a.detached = true; } catch (e) {} }, 120);
    }
    /** Back to the modelled amp (a failure, or to free the work when the partner is idle). */
    function ampOff(V, why) {
      const a = V && V.amp; if (!a || !a.nam) return;
      clearTimeout(a.detachT);
      if (a.detached) { try { a.node.connect(a.head); a.modelled.connect(a.out); } catch (e) {} a.detached = false; }
      const t = A.ctx.currentTime;
      a.modelled.gain.setTargetAtTime(1, t, 0.01); a.gate.gain.setTargetAtTime(0, t, 0.01);
      const nam = a.nam; a.nam = null; a.state = why ? 'modelled' : 'idle'; a.why = why || '';
      if (why) a.dead = true;
      setTimeout(() => { try { a.node.disconnect(a.pre[0] || a.drive); } catch (e) {} try { nam.dispose(); } catch (e) {} }, 80);
    }
    // the captured amps' output, matched to the modelled tones' gated loudness (measured, partner_level.py)
    // guitar v3: re-measured after the new voicing, each tone back to its old gated loudness (partner_render.py)
    const AMP_OUT = { clean: 0.91, twang: 0.665, bright: 0.73, crunch: 1.265, lead: 1.43, high: 1.29 };

    /** Make (or reuse) the voice for an instrument; resolves when it can play. */
    async function voice(id, opts = {}) {
      if (!A) throw new Error('not attached');
      const key = id + ':' + (opts.tone || '');
      if (A.voices[key]) {
        const V0 = A.voices[key];
        // still loading for an earlier caller: wait for it (a failed load throws here too) rather than hand back a silent voice
        if (!V0.ready && V0.pending) await V0.pending;
        clearTimeout(V0.idleT);
        if (V0.gtr) { if (opts.dstyle && GS_DRIVEN[V0.amp ? V0.amp.toneId : '']) gsUse(V0, opts.dstyle, 'gsd'); else { V0.gsStyle = undefined; V0.gsL = null; V0.gsReady = null; } } // the electric's real phrases, for the personas they suit
        else if (V0.gsStyle !== undefined && opts.style) gsUse(V0, opts.style); // real phrases v1: another style's library
        if (V0.amp && V0.amp.state === 'idle' && !V0.amp.dead && ampAllowed()) await ampOn(V0).catch(() => { V0.amp.state = 'modelled'; });
        return V0;
      }
      const { ctx } = A;
      const out = ctx.createGain(); out.gain.value = 1; out.connect(A.input);
      const V = { id, out, level: 1, ready: false };
      let settle, fail;
      V.pending = new Promise((a, b) => { settle = a; fail = b; });
      V.pending.catch(() => {});
      A.voices[key] = V;
      const I = Brain.INSTRUMENTS[id];
      try {
        if (I.fam === 'guitar' && !I.rec) { await guitarSetup(V, opts.tone || id); if (opts.dstyle && GS_DRIVEN[opts.tone || id]) { if (opts.seed != null) V.gsSeed = opts.seed; gsUse(V, opts.dstyle, 'gsd'); } }
        else if (I.rec) { if (I.gs && opts.style) { if (opts.seed != null) V.gsSeed = opts.seed; gsUse(V, opts.style); } V.rec = await loadRec(ctx, I.rec); V.level = ({ piano: 0.55, ep: 0.75, acoustic: 0.8, strings: 0.5, sax: 0.7 }[I.rec] || 0.7) * (TRIM[I.rec] || 1); V.attack = I.rec === 'strings' ? 0.03 : I.rec === 'sax' ? 0.012 : 0; if (I.rec === 'sax') V.tapSkip = 0.055; /* sax v1: a slurred note starts past the tongue */ V.ring = I.rec === 'piano' ? 0.15 : I.rec === 'ep' ? 0.12 : 0; if (I.fam === 'guitar') V.gtr = true; }
        else if (I.sy && (await synthReady(ctx)) && synthWorklet(V, id === 'organ' ? ({ gospel: 'o_gospel', soft: 'o_soft' }[opts.drawbars] || 'o_jazz') : I.sy)) { /* the band engine's synth */ }
        else if (id === 'organ') { V.drawbars = opts.drawbars || 'jazz'; V.level = TRIM.organ; organSetup(V); }
        else if (I.sy) { V.level = TRIM.synth; synthSetup(V); } // the Web Audio lead stands in for every synth
        V.ready = true;
        settle(V);
      } catch (e) { V.error = e; V.ready = false; delete A.voices[key]; fail(e); throw e; }
      return V;
    }

    /** Schedule one performed note at context time T (seconds). n: { midi, vel, len (s), curve, vib, legato, grace, mordent, trill, fall, ghost, rel } */
    function play(V, n, T) {
      if (!V || !V.ready) return;
      if (n.gs) { if (n.seg && V.gsL) gsStart(V, n.seg, T); return; } // real phrases v1
      const I = Brain.INSTRUMENTS[V.id];
      if (n.grace && !n.grace.cut && I.fam !== 'guitar' && I.fam !== 'lead') {
        // a crushed grace note just ahead (keys and mallets)
        playOne(V, { midi: n.grace.midi, vel: n.vel * 0.7, len: Math.min(0.06, n.grace.ahead * 0.9), grace: null }, T - n.grace.ahead);
      } else if (n.grace) {
        playOne(V, { midi: n.grace.midi, vel: n.vel * 0.6, len: 0.03 }, T - n.grace.ahead);
        n = { ...n, legato: true, slideTime: 0.008 };
      }
      if (n.mordent != null && n.len > 0.25) {
        playOne(V, { ...n, len: 0.05, curve: null, vib: null }, T);
        playOne(V, { ...n, midi: n.mordent, len: 0.05, legato: true, curve: null, vib: null, vel: n.vel * 0.8 }, T + 0.055);
        playOne(V, { ...n, legato: true, len: n.len - 0.11 }, T + 0.11);
        return;
      }
      if (n.trill != null && n.len > 0.3) {
        const step = 0.075, k = Math.floor((n.len - 0.12) / step);
        for (let i = 0; i < k; i++) playOne(V, { ...n, midi: i % 2 ? n.trill : n.midi, len: step * 0.95, legato: i > 0, vib: null, vel: n.vel * (i ? 0.75 : 1) }, T + i * step);
        playOne(V, { ...n, legato: true, len: Math.max(0.1, n.len - k * step), vib: null }, T + k * step);
        return;
      }
      playOne(V, n, T);
    }
    /** A slide or fall as a plain pitch curve, for voices that glide (synths, organ): they have no frets. */
    const curveOf = (n, T) => {
      let c = n.curve ? n.curve.slice() : [];
      if (n.slide) c = [[T, n.slide.from], [T + n.slide.dur, 0]];
      if (n.fall) c.push([n.fall.at, 0], [n.fall.at + n.fall.dur - 0.03, -n.fall.semis]);
      return c.length ? c : null;
    };
    function playOne(V, n, T) {
      const { ctx } = A;
      T = Math.max(ctx.currentTime + 0.005, T);
      verbWake(T + n.len + 1.2 + (V.ring || 0));
      duckBand(T, T + n.len);
      if (!V.gtr && !V.rec && (n.slide || n.fall)) n = { ...n, curve: curveOf(n, T), slide: null, fall: null };
      if (V.gtr) gtrNote(V, n, T);
      else if (V.sy) V.sy.port.postMessage({ type: 'note', t: T, midi: n.midi, vel: clamp(n.vel, 0.05, 1), len: n.len, curve: n.curve || null, vib: n.vib || null, legato: !!n.legato, slideTime: n.slideTime });
      else if (V.ks) {
        V.ks.port.postMessage({ type: 'note', t: T, midi: n.midi, vel: clamp(n.vel, 0.05, 1), len: n.len, curve: n.curve, vib: n.vib, legato: !!n.legato, slideTime: n.slideTime, mute: !!n.ghost, rel: n.rel || (n.len < 0.18 ? 0.04 : 0.11) });
      } else if (V.rec) recNote(V, V.rec, n, T);
      else if (V.id === 'organ') organNote(V, n, T);
      else if (V.o1) synthNote(V, n, T);
    }
    // audio-lean v1: 3 s after a stop (room and echoes rung out) the partner's graph is unhooked from the output, so
    // its reverb, compressor, shapers and amp do no work while you are elsewhere; resume() hooks it back up
    function park() {
      if (!A || A.parked || routed) return;
      try { A.master.disconnect(A.pre); A.limOut.disconnect(); A.parked = true; } catch (e) {}
      // a synth worklet is let go (it is rebuilt, in a moment, the next time it plays)
      for (const [k, V] of Object.entries(A.voices)) if (V.sy) { try { V.sy.port.postMessage({ type: 'end' }); V.sy.disconnect(); V.syLv.disconnect(); V.out.disconnect(); } catch (e) {} delete A.voices[k]; }
    }
    function unpark() { clearTimeout(A && A.parkT); if (!A || !A.parked) return; try { A.master.connect(A.pre); A.limOut.connect(A.ctx.destination); } catch (e) {} A.parked = false; }
    function stop(T) {
      if (!A) return;
      const t = A.ctx.currentTime;
      // leave release v1: while the app is letting the music go (leaving a place), the partner fades with the band
      let rel = 0; try { rel = window.IntervalBand && window.IntervalBand.releaseLeft ? window.IntervalBand.releaseLeft() / 1000 : 0; } catch (e) {}
      clearTimeout(A.parkT); A.parkT = setTimeout(park, 3000 + rel * 1000);
      A.input.gain.cancelScheduledValues(t); A.input.gain.setTargetAtTime(0, t, rel > 0 ? rel / 4 : 0.025);
      for (const V of Object.values(A.voices)) {
        if (V.amp && V.amp.nam) { clearTimeout(V.idleT); V.idleT = setTimeout(() => ampOff(V), 20000); }
        if (V.ks) V.ks.port.postMessage(rel > 0 ? { type: 'stop', sec: rel / 2 } : { type: 'stop' });
        if (V.sy) V.sy.port.postMessage({ type: 'stop' });
        if (V.gsN) V.gsN.then((ns) => { const t1 = A.ctx.currentTime; for (const N of ns) { try { N.n.schedule({ output: t1 + 0.4, active: false }); N.g.gain.cancelScheduledValues(t1); N.g.gain.setTargetAtTime(0, t1, 0.05); N.free = 0; } catch (e) {} } }, () => {});
        if (V.vca) { V.vca.gain.cancelScheduledValues(A.ctx.currentTime); V.vca.gain.setTargetAtTime(0, A.ctx.currentTime, rel > 0 ? rel / 4 : 0.03); }
      }
    }
    /** While the activity runs, the band goes through the same limiter as the partner (a little lower), so together they stay clean. */
    let routed = null;
    function routeBand(node, duck = 0.9) {
      if (!A || !node || routed) return;
      try {
        const d = A.ctx.createGain(); d.gain.value = duck;
        // mix v2: the band makes room for the soloist: its upper mids (where a lead voice speaks) dip a couple of dB
        // while the partner's notes sound, and come back between phrases (scheduled from the notes, not detected)
        const eq = A.ctx.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 1900; eq.Q.value = 0.8; eq.gain.value = 0;
        node.disconnect(A.ctx.destination);
        node.connect(d).connect(eq).connect(A.bus);
        routed = { node, d, eq, until: 0 };
      } catch { try { node.connect(A.ctx.destination); } catch {} routed = null; }
    }
    /** mix v2: dip the band's upper mids from T to end (seconds), merging with a dip already scheduled. */
    function duckBand(T, end) {
      if (!routed || !routed.eq || !A) return;
      const p = routed.eq.gain, from = Math.max(A.ctx.currentTime, T - 0.03);
      try {
        if (from < routed.until) { p.cancelScheduledValues(from); p.setTargetAtTime(-2.5, from, 0.02); }
        else p.setTargetAtTime(-2.5, from, 0.025);
        routed.until = Math.max(routed.until, end + 0.05);
        p.setTargetAtTime(0, routed.until, 0.14);
      } catch (e) {}
    }
    /** band watch v1: the band's level (dB over the last 46 ms) at the engine's output and where it joins the partner's
     *  bus, while it plays along. NaN if either carries a not-a-number. Two small analysers, made on first use. */
    function bandLevels() {
      if (!routed || !A) return null;
      try {
        if (!routed.m) { const mk = (n) => { const a = A.ctx.createAnalyser(); a.fftSize = 2048; n.connect(a); return a; }; routed.m = [mk(routed.node), mk(routed.eq)]; routed.buf = new Float32Array(2048); }
        return routed.m.map((a) => { a.getFloatTimeDomainData(routed.buf); let e = 0; for (let i = 0; i < 2048; i++) { const v = routed.buf[i]; if (v !== v) return NaN; e += v * v; } return 10 * Math.log10(e / 2048 + 1e-12); });
      } catch (e) { return null; }
    }
    function unrouteBand() {
      if (!routed) return;
      const { node, d, eq, m } = routed; routed = null;
      if (m) try { node.disconnect(m[0]); } catch {}
      try { node.disconnect(d); } catch {}
      try { d.disconnect(); } catch {}
      try { eq && eq.disconnect(); } catch {}
      try { node.connect(A.ctx.destination); } catch {}
    }
    /** Open the partner's channel again after a stop. */
    function resume() { if (!A) return; unpark(); const t = A.ctx.currentTime; A.input.gain.cancelScheduledValues(t); A.input.gain.setValueAtTime(A.input.gain.value, t); A.input.gain.linearRampToValueAtTime(1, t + 0.02); }
    // solo level v2 (final polish): the quiet instruments come up on a fader after the channel's compressor, reverb and
    // delay (the master), not on their trims. Raised before it, the organ came up 0.1 to 0.6 dB for 3.5 dB more in, since
    // a held organ sits over the compressor's threshold (-16 dBFS, 3:1) and drove its own rotary's saturator harder too.
    // Measured solo over band, dB, two runs each: organ (soul) -3.7/-3.2, nylon (latin) -3.6/-2.8, electric piano
    // (ambient, pop) -2.1/-1.8 and -1.8/-2.1, bright clean (funk) -2.0/-2.1, clean (jazz) -2.1/-0.8. Each comes up by
    // a little less than its gap, so the partner sits level with the band or just under it, never over it.
    const FADER = { organ: 3, nylon: 2.5, ep: 1.5, bright: 1.5, clean: 1 };
    function setLevel(v) { if (!A) return; A.userLevel = v; A.master.gain.setTargetAtTime(v * Math.pow(10, (A.faderDb || 0) / 20), A.ctx.currentTime, 0.05); }
    function fader(id) { if (!A) return; A.faderDb = FADER[id] || 0; setLevel(A.userLevel != null ? A.userLevel : A.master.gain.value); }
    function setFx({ reverb = 0.2, delay = 0, tempo = 100, pan = 0.14 } = {}) {
      if (!A) return;
      const t = A.ctx.currentTime;
      A.verbIn.gain.setTargetAtTime(reverb, t, 0.1);
      A.dIn.gain.setTargetAtTime(delay, t, 0.1);
      A.dly.delayTime.setTargetAtTime(clamp((60 / tempo) * 0.75, 0.1, 2), t, 0.05);
      A.tempo = tempo; // the synths' own echoes follow the tempo too
      for (const V of Object.values(A.voices)) if (V.sy) V.sy.port.postMessage({ type: 'tempo', tempo });
    }

    // ---------------------------------------------------------------- real phrases v1: the sound
    // The phrase library of a style (inst/gs-<style>.json and its parts) is fetched when the voice is made; its parts
    // are decoded to 16-bit at the library's rate (32 kHz), at most three at once in Standard sound (about 15 MB each,
    // a new one brought in, round the parts, each turn so the vocabulary keeps changing) and all of them in Studio.
    // Each cell the realizer picks is cut from its part, resampled to the context's rate, and handed to one of three
    // Signalsmith Stretch nodes (stretch.js, MIT), which play it at the song's tempo and in its key; a gain envelope on
    // each node fades a cell in a few milliseconds before its first note and out just before the next cell's (the
    // three take turns, so a cell's last ring overlaps the next one's attack, as one hand moving on).
    // The phrases' own channel: a gentle compressor, as a mic'd acoustic take gets in a mix (the recordings carried about
    // 3.6 dB more peak over their loudness than the sampled guitar: 14.6–17.6 dB against 12.3–13.3; through this, 11.8–14.2),
    // then the trim that sets them level with it (5.2–6.8 LU under it on three tunes, mean 6.0). Both measured on the
    // voice alone, before the partner's shared chain. Mutable for the tests' tuning runs.
    const GS_MIX = { comp: { threshold: -30, knee: 12, ratio: 3, attack: 0.006, release: 0.15 }, trimDb: 6.0, diDb: 4.0 }; // diDb: the pickup phrases, voiced for the amp, at the DI notes' level at its input (passages differ by 3 LU either way; the amp evens its output to 0.5 LU)
    const gsLibs = {};
    // Parts held decoded (a 240 s part is about 15 MB as 16-bit PCM) and how many turns pass before the next part comes
    // in (about 2.4 MB to fetch): Standard keeps two and turns them over slowly, Studio keeps four
    const gsStudio = () => !!(root.IntervalQuality && root.IntervalQuality.is && root.IntervalQuality.is('audio', 'studio'));
    const gsKeep = () => (gsStudio() ? 4 : 2), gsEvery = () => (gsStudio() ? 3 : 6);
    const GS_DRIVEN = { crunch: 1, lead: 1, high: 1 };
    function gsLib(style, kind = 'gs') {
      const key = kind + '-' + style;
      if (!gsLibs[key]) {
        gsLibs[key] = fetch(`inst/${key}.json`).then((r) => { if (!r.ok) throw new Error('phrases ' + r.status); return r.json(); })
          .then((meta) => ({ meta, idx: Brain.gsIndex(meta), style, kind, pcm: [], shift: [], lru: [], pending: {}, inUse: {}, used: new Map(), turnNo: 0, rot: 0, rotN: 0 }));
        gsLibs[key].catch(() => { delete gsLibs[key]; });
      }
      return gsLibs[key];
    }
    function gsPart(L, i) {
      if (L.pcm[i]) { L.lru = L.lru.filter((x) => x !== i).concat(i); return Promise.resolve(); }
      if (L.pending[i]) return L.pending[i];
      L.pending[i] = (async () => {
        // the encoded bytes are not kept: a part dropped and wanted again comes back from the HTTP cache
        const bytes = await fetch('inst/' + L.meta.parts[i].file).then((r) => { if (!r.ok) throw new Error('phrases ' + r.status); return r.arrayBuffer(); });
        const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext, o = new OAC(1, 128, L.meta.sr);
        const b = await new Promise((res, rej) => { const q = o.decodeAudioData(bytes, res, rej); if (q && q.then) q.then(res, rej); });
        const ch = b.getChannelData(0), mk = L.meta.mark;
        let best = 0, at = mk;
        for (let j = Math.max(0, mk - 3000); j < Math.min(ch.length, mk + 3000); j++) { const v = Math.abs(ch[j]); if (v > best) { best = v; at = j; } }
        const pcm = new Int16Array(ch.length);
        for (let j = 0; j < ch.length; j++) { const v = ch[j] * 32767; pcm[j] = v > 32767 ? 32767 : v < -32768 ? -32768 : v; }
        L.pcm[i] = pcm; L.shift[i] = at - mk;
        L.lru = L.lru.filter((x) => x !== i).concat(i);
        const held = () => L.lru.filter((x) => L.pcm[x]);
        while (held().length > gsKeep()) { const old = held().find((x) => x !== i && !L.inUse[x]); if (old == null) break; L.pcm[old] = null; L.lru = L.lru.filter((x) => x !== old); }
      })();
      L.pending[i].then(() => { delete L.pending[i]; }, () => { delete L.pending[i]; });
      return L.pending[i];
    }
    /** Bring the next part in (round the parts), so a long session hears all of a style's players and progressions. */
    function gsRotate(L, now) {
      const n = L.meta.parts.length;
      if (n <= gsKeep()) { for (let i = 0; i < n; i++) gsPart(L, i).catch(() => {}); return; }
      if (!now && ++L.rotN % gsEvery()) return;
      for (let k = 0; k < n; k++) { const i = (L.rot + k) % n; if (!L.pcm[i] && !L.pending[i]) { L.rot = i + 1; gsPart(L, i).catch(() => {}); return; } }
    }
    let stretchMod = null;
    async function gsNodes(V) {
      if (!V.gsN) {
        V.gsN = (async () => {
          if (!stretchMod) { stretchMod = import(new URL('stretch.js', (root.document && document.baseURI) || root.location.href).href); stretchMod.catch(() => { stretchMod = null; }); }
          const make = (await stretchMod).default;
          // the same file is the worklet module (it registers the processor when loaded there): no blob URL needed
          make.moduleUrl = new URL('stretch.js', (root.document && document.baseURI) || root.location.href).href;
          const ns = [];
          if (!V.gsBus && V.gtr) {
            // the electric: the pickup's signal goes into the amp as the DI notes do, at their level (GS_MIX.diDb)
            // The pickup against the app's own DI guitar (a bridge humbucker), each over its whole set: 2 to 3 dB less at
            // 0.7-2 kHz and 8 to 16 dB more above 2.8 kHz (string and pick noise, which a driven amp turns to fizz). So: a
            // little presence back, the top shelved down and rolled off, before the amp.
            const bq = (type, f, q, gain) => { const b = A.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (gain != null) b.gain.value = gain; return b; };
            // (and what a pickup hears under the notes, other strings and the hand below 150 Hz, which a driven amp turns
            // to mud: played alone the DI notes carry nothing there, 30 dB under their fundamentals)
            const hp = bq('highpass', 165, 0.7), pk = bq('peaking', 1400, 0.7, 2.5), sh = bq('highshelf', 3200, 0.7, -9), lp = bq('lowpass', 6500, 0.6);
            hp.connect(pk);
            const t = A.ctx.createGain(); t.gain.value = Math.pow(10, GS_MIX.diDb / 20);
            pk.connect(sh).connect(lp).connect(t).connect(V.out); V.gsBus = hp;
          } else if (!V.gsBus) {
            const c = A.ctx.createDynamicsCompressor(), C = GS_MIX.comp;
            for (const k of ['threshold', 'knee', 'ratio', 'attack', 'release']) c[k].value = C[k];
            const t = A.ctx.createGain(); t.gain.value = Math.pow(10, GS_MIX.trimDb / 20);
            c.connect(t); t.connect(V.out); V.gsBus = c;
          }
          for (let k = 0; k < 3; k++) {
            const n = await make(A.ctx, { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1] });
            const g = A.ctx.createGain(); g.gain.value = 0;
            n.connect(g); g.connect(V.gsBus);
            const N = { n, g, free: 0, ends: 0 };
            n.port.addEventListener('message', (e) => { if (e.data && e.data[0] === 'error') { N.err = e.data[1]; V.gsErr = 'stretch: ' + String(e.data[1]).slice(0, 300); try { console.warn('[interval] partner: ' + V.gsErr); } catch (x) {} } });
            ns.push(N);
          }
          return ns;
        })();
        V.gsN.catch(() => { V.gsN = null; });
      }
      return V.gsN;
    }
    /** Make (or switch) a voice's phrase library: `style` is a GuitarSet style (Brain.GS_STYLE). Resolves when it can play. */
    function gsUse(V, style0, kind = 'gs') {
      const style = style0 ? kind + ':' + style0 : null;
      if (!style || V.gsStyle === style) return V.gsReady || Promise.resolve(false);
      V.gsStyle = style; V.gsL = null;
      V.gsRng = V.gsRng || Brain.RNG(V.gsSeed != null ? V.gsSeed : Date.now() % 100000);
      V.gsReady = (async () => {
        const L = await gsLib(style0, kind);
        await Promise.all([gsNodes(V), gsPart(L, 0)]);
        if (V.gsStyle !== style) return false;
        V.gsL = L;
        const have = () => L.pcm.filter(Boolean).length + Object.keys(L.pending).length;
        for (let k = 0; k < L.meta.parts.length && have() < Math.min(gsKeep(), L.meta.parts.length); k++) gsRotate(L, true);
        return true;
      })();
      V.gsReady.catch((e) => { V.gsErr = e && e.message ? e.message : String(e); try { console.warn('[interval] partner: real phrases unavailable; the sampled guitar plays:', V.gsErr); } catch (x) {} });
      return V.gsReady.catch(() => false);
    }
    async function gsResample(f32, from, to) {
      if (from === to) return f32;
      const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const n = Math.ceil((f32.length * to) / from), o = new OAC(1, n, to), b = o.createBuffer(1, f32.length, from);
      b.copyToChannel(f32, 0);
      const s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start(0);
      return (await o.startRendering()).getChannelData(0);
    }
    const GS_PRE = 0.15; // audio before a cell's first note: the stretcher's analysis needs it
    /** Cut a cell's audio from its part and hand it to the node that is free when it starts. */
    async function gsPrep(V, seg) {
      const L = V.gsL, ex = L.meta.ex[seg.xi], sr = L.meta.sr, ctx = A.ctx;
      await gsPart(L, ex.part);
      const pcm = L.pcm[ex.part], base = ex.start + L.shift[ex.part];
      // the cell's audio ends at its end mark (6 ms before the recording's next note) with a 4 ms fade and 120 ms of
      // silence: the stretcher's window reaches ahead, and the next note's attack in it smeared back into the cell's last
      // moments, a pick that never plays heard just before the next cell (it measured 14 to 20 dB of HF there)
      const a0 = Math.max(0, Math.round((seg.tA - GS_PRE) * sr)), a1 = Math.min(ex.len, Math.round((seg.t1 + 0.002) * sr));
      const n = Math.max(1, a1 - a0), f = new Float32Array(n + Math.round(0.12 * sr)), fd = Math.min(n, Math.round(0.004 * sr));
      for (let j = 0; j < n; j++) f[j] = pcm[base + a0 + j] / 32768;
      for (let k = 0; k < fd; k++) f[n - 1 - k] *= k / fd;
      const out = await gsResample(f, sr, ctx.sampleRate);
      const ns = await gsNodes(V);
      // the node that has been free longest (each node's changes must be scheduled in order)
      const N = ns.slice().sort((x, y) => x.free - y.free)[0];
      N.free = seg.T + (seg.t1 - seg.tA) / seg.rate + 0.1;
      const end = await N.n.addBuffers([out]);
      seg.prep = { N, off: end - out.length / ctx.sampleRate, pre: seg.tA - a0 / sr, node: ns.indexOf(N) };
      L.inUse[ex.part] = Math.max(0, (L.inUse[ex.part] || 1) - 1);
      return seg.prep;
    }
    /** Start a prepared cell so its first note sounds at T. */
    function gsStart(V, seg, T) {
      const go = () => {
        if (!seg.prep || !A) return;
        const { N, off, pre } = seg.prep, t = A.ctx.currentTime, FI = 0.008;
        seg.sent = t;
        const t0 = Math.max(t + 0.005, T - FI), rate = seg.rate;
        const on = N.n.schedule({ output: t0, input: off + pre - (T - t0) * rate, rate, semitones: seg.s - (seg.tu || 0), active: true });
        const G = V.level * Math.pow(10, ((seg.g || 0) + (seg.gainDb || 0)) / 20); // (the trim is after the phrases' compressor)
        const end = T + (seg.t1 - seg.tA) / rate, fo = seg.tail ? 0.07 : 0.012, g = N.g.gain;
        g.cancelScheduledValues(t0); g.setValueAtTime(0, t0); g.linearRampToValueAtTime(G, Math.max(t0 + 0.002, T));
        g.setValueAtTime(G, Math.max(T + 0.003, end - fo)); g.linearRampToValueAtTime(0, Math.max(T + 0.004, end));
        seg.ack = Promise.all([on, N.n.schedule({ output: end + 0.03, active: false })]); // the worklet has both changes
        // real phrases v2: a passage is the partner playing, as a note is: the room stays in for it (v1's phrases never woke
        // the room, so once it had rung out they played dry), the band makes way for it, and a driven amp's gate opens
        verbWake(end + 1.2); duckBand(T, end);
        const ng = V.amp && V.amp.state === 'on' && V.amp.ng;
        if (ng) { const p = ng.gain, open = Math.max(t, T - 0.012); p.cancelScheduledValues(open); p.setTargetAtTime(1, open, 0.002); p.setTargetAtTime(0.003, end + 0.45, 0.09); }
        // old input behind the node's playhead can go
        if (N.ends++ % 8 === 7) N.n.dropBuffers(Math.max(0, off - 2)).catch(() => {});
      };
      const run = () => { try { go(); } catch (e) { V.gsErr = seg.err = (e && e.message) || String(e); } };
      if (seg.prep) run(); else if (seg.prepP) seg.prepP.then(run, () => {});
    }
    /**
     * Play a planned turn with real phrases, where the voice has them (instrument `gs`). Replaces plan.notes with the
     * notes it will play (the first of each cell carrying the cell) and starts preparing the cells' audio. o: { chart,
     * turn, tempo, timeOf(absolute beat) → context time }. Returns false (the plan untouched) where it cannot.
     */
    function realizeTurn(V, plan, o) {
      const L = V && V.gsL;
      if (!L || !plan || !plan.notes || !plan.notes.length) return false;
      const I = Brain.INSTRUMENTS[V.id] || {};
      let r;
      try {
        r = Brain.realize(L.idx, plan.notes, { chart: o.chart, start: o.turn.start, beats: o.turn.beats, tempo: o.tempo, rng: V.gsRng, avail: (p) => !!L.pcm[p], used: L.used, turnNo: L.turnNo++, lo: (I.lo || 50) - (L.kind === 'gsd' ? 2 : 10), hi: (I.hi || 84) + 4, reg: L.kind === 'gsd' ? 0.15 : undefined,
          // real phrases v2: one player holds the stage for six turns; a rock or funk player's bends are meant
          player: L.turnNo % 6 === 1 ? null : L.player, bends: L.style === 'rock' || L.style === 'funk' ? 0.3 : 1, maxCost: L.kind === 'gsd' ? 4.2 : undefined });
        if (r.player != null) L.player = r.player;
      } catch (e) { return false; }
      gsRotate(L);
      if (!r.segs.length) { plan.meta = { ...plan.meta, real: { cells: 0, covered: 0, misses: r.misses } }; return false; }
      let chain = Promise.resolve();
      for (const n of r.notes) if (n.seg) n.seg.T = o.timeOf(o.turn.start + n.b);
      // a cell that hands straight to the next ends exactly where the next begins: the search lets a cell start up to
      // 0.06 beat off its predecessor's end (to keep the beat), which left up to 40 ms of digital silence in the middle of
      // a phrase; the cell is stretched a little (8% at most) to close it, or squeezed to end where the next begins
      for (let k = 0; k + 1 < r.segs.length; k++) {
        const A = r.segs[k], B = r.segs[k + 1];
        if (A.T == null || B.T == null || A.tail) continue;
        const span = B.T - A.T, gap = B.T - (A.T + (A.t1 - A.tA) / A.rate);
        if (span <= 0.05 || gap < -0.08 || gap > 0.08) continue;
        A.rate = Math.max(A.rate * 0.92, Math.min(A.rate * 1.08, (A.t1 - A.tA) / span));
      }
      for (const seg of r.segs) {
        const ex = L.meta.ex[seg.xi]; L.inUse[ex.part] = (L.inUse[ex.part] || 0) + 1;
        seg.prepP = chain = chain.then(() => gsPrep(V, seg)).catch((e) => { V.gsErr = seg.err = (e && e.message) || String(e); return null; });
      }
      plan.notes = r.notes;
      plan.meta = { ...plan.meta, real: { cells: r.segs.length, covered: +r.covered.toFixed(2), players: [...new Set(r.segs.map((s) => L.idx.ex[s.xi].player))].length } };
      return true;
    }

    /** A planned, performed note → what a voice plays. T: context time of the onset (swing and feel already in), spb: seconds per beat. */
    function fromPlan(n, T, spb) {
      const o = n.orn || {};
      const len = Math.max(0.05, n.len * spb);
      const v = { midi: n.midi, vel: n.vel, len, legato: !!o.legato, slideTime: o.legato ? 0.012 : undefined, ghost: !!o.ghost };
      const curve = [];
      if (o.bendFrom) {
        // guitar v3: a bend of a semitone or more lands a hair sharp and settles (the ear finds the pitch)
        const bt = o.bendTime || 0.1;
        if (Math.abs(o.bendFrom) >= 0.9 && !o.release) curve.push([T, o.bendFrom], [T + bt, 0.06], [T + bt + 0.09, 0]);
        else curve.push([T, o.bendFrom], [T + bt, 0]);
        if (o.release) curve.push([T + Math.max(bt + 0.05, len - 0.16), 0], [T + len - 0.02, o.bendFrom]);
      }
      else if (o.slideFrom) { v.slide = { from: o.slideFrom, dur: o.slideTime || 0.06 }; v.legato = v.legato || false; }
      if (o.fall) { v.fall = { semis: o.fall, at: T + len - 0.03, dur: 0.29 }; v.len = len + 0.22; v.rel = 0.08; }
      if (curve.length) v.curve = curve;
      if (o.vib) v.vib = o.vib;
      if (o.grace) v.grace = o.grace;
      if (o.mordent != null) v.mordent = o.mordent;
      if (o.trill != null) v.trill = o.trill;
      if (o.legato && o.slideFrom == null) v.slideTime = 0.012;
      if (n.gs) { v.gs = true; v.seg = n.seg || null; } // real phrases v1: a note of a recorded cell (its audio is the cell's)
      return v;
    }
    /** guitar v3: fetch what a captured amp needs (the engine's module, its wasm and worklet, the capture) while the page
     *  waits for Start, so the partner rarely has to begin on the stand-in amp. Network only: no audio work. */
    let warmed = '';
    function warm(toneId) {
      const spec = AMP[toneId];
      if (!spec || warmed.includes('|' + spec.model)) return;
      warmed += '|' + spec.model;
      try {
        ampModel(spec.model).catch(() => {});
        if (!ampMod) { ampMod = import(rigUrl('index.js')); ampMod.catch(() => { ampMod = null; }); }
        if (!warmed.includes('|wasm')) { warmed += '|wasm'; for (const f of ['nam-engine.wasm', 'nam-worklet.js']) fetch(rigUrl(f), { cache: 'force-cache' }).catch(() => {}); }
      } catch (e) {}
    }
    /** lead guitar v4: fetch the fret bands a hand position (frets lo to hi) plays in. Resolves when they are decoded. */
    function aim(V, lo, hi) { return V && V.rec && V.rec.aim ? V.rec.aim(lo, hi).catch(() => {}) : Promise.resolve(); }
    /** lead guitar v5: resolves when the player's own takes for the aimed frets are in (tests and offline renders wait on it). */
    function takesReady(V) { return V && V.rec && V.rec.takesP ? V.rec.takesP.then((TK) => { const a = V.rec.aimed || [4, 7]; return Promise.all([TK.aim(a[0], a[1]), TK.pin >= 0 ? TK.need(TK.pin) : null]); }).then(() => true, () => false) : Promise.resolve(false); }
    /** Which amp a guitar voice is playing through: 'on' (captured), 'loading', 'modelled' or 'idle'. */
    function ampState(V) { return V && V.amp ? { state: V.amp.state, why: V.amp.why || '' } : null; }
    return { attach, voice, play, stop, resume, setLevel, fader, FADER, setFx, organSpeed, loadRec, fromPlan, routeBand, unrouteBand, bandLevels, __cut() { if (routed) try { routed.d.disconnect(); } catch (e) {} }, ampState, ampOff, warm, aim, takesReady, useTakes, TAKES_TRIM_DB, realizeTurn, gsUse, gsLib, GS_MIX, pickZone, setRoom, bandRoom, roomWet, GTR, AMP, AMP_OUT, get graph() { return A; } };
  })();

  // ================================================================== SCREEN
  // Call and answer, as a Practice activity. play.js hands over its helpers (one look, one dock, one stop button).
  const Screen = (() => {
    const mod = (a, n) => ((a % n) + n) % n;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const STORE_KEY = 'partner';

    // ---- the tunes: curated starting points from the band's progression library
    const TUNES = [
      { group: 'Blues', ids: ['blues12', 'quickchange', 'minorblues', 'blues8', 'jazzblues'] },
      { group: 'Rock and metal', ids: ['mixorock', 'threechord', 'epic', 'heavy', 'phrygianmetal', 'neoclassical'] },
      { group: 'Pop', ids: ['axis', 'sensitive', 'doowop', 'royal', 'komuro'] },
      { group: 'Soul and funk', ids: ['dorianvamp', 'onechord', 'neosoul', 'motown', 'gospel736', 'lofiminor', 'reggae'] },
      { group: 'Jazz and Latin', ids: ['iiVI', 'autumn', 'bossa', 'minorbossa', 'minoriiv', 'rhythm', 'sowhat'] },
      { group: 'Folk and country', ids: ['cadence', 'celtic', 'minorswing', 'twostep', 'countrygospel'] },
      { group: 'Spanish', ids: ['andalusian', 'rumba', 'porMedio'] },
      { group: 'Film and modal', ids: ['lydian', 'lydianvamp', 'synthwave', 'mediantshift'] },
      { group: 'Classical', ids: ['pachelbel', 'circle', 'folia'] },
    ];
    const NAMES = {
      blues12: 'Twelve-bar blues', quickchange: 'Quick-change blues', minorblues: 'Minor blues', blues8: 'Eight-bar blues', jazzblues: 'Jazz blues',
      mixorock: 'Classic rock ♭VII', threechord: 'Three chords', epic: 'Epic minor', heavy: 'Heavy power chords', phrygianmetal: 'Phrygian metal', neoclassical: 'Neoclassical minor',
      axis: 'The pop four', sensitive: 'Pop four from the minor', doowop: 'Doo-wop', royal: 'Royal road', komuro: 'J-pop drive',
      dorianvamp: 'Dorian vamp', onechord: 'One-chord funk', neosoul: 'Neo-soul loop', motown: 'Soul turnaround', gospel736: 'Gospel 3–6–2–5–1', lofiminor: 'Lo-fi minor', reggae: 'Reggae',
      iiVI: 'ii–V–I', autumn: 'Falling fifths', bossa: 'Bossa turnaround', minorbossa: 'Minor bossa', minoriiv: 'Minor ii–V–i', rhythm: 'Rhythm changes', sowhat: 'Modal jazz',
      cadence: 'Hymn cadence', celtic: 'Celtic Mixolydian', minorswing: 'Dorian folk', twostep: 'Country two-step', countrygospel: 'Country gospel',
      andalusian: 'Andalusian cadence', rumba: 'Flamenco rumba', porMedio: 'Flamenco por medio',
      lydian: 'Lydian lift', lydianvamp: 'Lydian float', synthwave: 'Synthwave', mediantshift: 'Film mediants', pachelbel: 'Pachelbel', circle: 'Circle of fifths', folia: 'La Folia',
    };
    const nameOf = (p) => NAMES[p.id] || p.name;
    // Jam's own loops (by id), so "what Jam is playing" can come along
    const SCALE_FROM_MODE = { major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', locrian: 'locrian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDominant' };   // the shell's scales (fe) have no Phrygian dominant; the band's do (see start)

    const ROLES = [{ value: 'ask', label: 'It asks' }, { value: 'answer', label: 'You ask' }, { value: 'trade', label: 'Trade' }];
    const TURNS = [{ value: 0, label: 'Auto' }, { value: 1, label: '1 bar' }, { value: 2, label: '2 bars' }, { value: 4, label: '4 bars' }];
    const COMPLEX = [{ value: 1, label: 'Simple' }, { value: 2, label: 'Plain' }, { value: 3, label: 'Fluent' }, { value: 4, label: 'Rich' }, { value: 5, label: 'Out' }];
    const BUSY = [{ value: 1, label: 'Sparse' }, { value: 2, label: 'Light' }, { value: 3, label: 'Medium' }, { value: 4, label: 'Busy' }, { value: 5, label: 'Packed' }];
    const SWING = [{ value: 'match', label: 'Band' }, { value: 'straight', label: 'Straight' }, { value: 'light', label: 'Light' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }];
    const FEEL = [{ value: 'push', label: 'Ahead' }, { value: 'on', label: 'On the beat' }, { value: 'back', label: 'Laid back' }];
    const DYN = [{ value: 'even', label: 'Even' }, { value: 'natural', label: 'Natural' }, { value: 'expressive', label: 'Expressive' }];
    const REG = [{ value: 'low', label: 'Low' }, { value: 'mid', label: 'Middle' }, { value: 'high', label: 'High' }];
    // band director v1: how much the band does around you (fills, builds, stop-time, breaks, breakdowns)
    const BANDS = [{ value: 'steady', label: 'Steady' }, { value: 'lively', label: 'Lively' }, { value: 'wild', label: 'Wild' }];
    const LENS = [{ value: 'tones', label: 'Chord tones' }, { value: 'pent', label: 'Pentatonic' }, { value: 'scale', label: 'Scale' }];
    // real phrases v1: the acoustic that plays real players' phrases leads the list
    const INST_GROUPS = [['Real playing', ['real']], ['Guitar', ['clean', 'twang', 'crunch', 'lead', 'nylon', 'acoustic']], ['Keys', ['piano', 'ep', 'organ', 'strings']], ['Horns', ['sax']], ['Synth', ['synth', 'square', 'sine', 'fat', 'chip']]]; // band v2: Synth brass and FM mallets off the menu until real ones pass

    const PROMPTS = {
      ask: [
        ['Answer with the same rhythm.', 'Keep its rhythm exactly. Change the notes.', 'rhythm'],
        ['End on home.', 'It stops away from the red note. Bring it back there.', 'home'],
        ['Start where it stopped.', 'Pick up its last note and carry on from it.', 'start'],
        ['Use two notes.', 'Choose any two and make them talk to each other.', 'two'],
        ['Say less.', 'Fewer notes than it played. Let the rests do some of the work.', 'less'],
        ['Copy the start, change the end.', 'Echo its first half, then go somewhere new.', 'half'],
        ['One long note.', 'Choose a note and hold it. Hear it change as the chord changes under it.', 'long'],
        ['Go up.', 'Answer from higher on the neck than it played.', 'up'],
      ],
      answer: [
        ['Ask a question.', 'Three or four notes that end away from the red note. It answers and brings it home.', 'away'],
        ['Give it a rhythm to copy.', 'Something short and catchy. Listen for whether it keeps your rhythm.', 'rhythm'],
        ['Leave it room.', 'Play a little, then stop. A short question gets a clearer answer.', 'less'],
        ['Rise at the end.', 'Questions in speech go up at the end. Try it with notes.', 'up'],
        ['Start off the beat.', 'Begin on the "and" of one, or on beat two.', 'late'],
        ['Ask twice.', 'Play your idea, then the same idea a step higher.', 'twice'],
      ],
      trade: [
        ['Pick up its idea.', 'Borrow its rhythm or start on its last note, then make it yours.', 'start'],
        ['Go where it didn’t.', 'If it went up, go down. If it was busy, say less.', 'contrast'],
        ['Two notes each.', 'Trade tiny ideas: two notes, well placed.', 'two'],
        ['Build it up.', 'Each turn a little higher or a little busier, then let it fall.', 'up'],
        ['Same rhythm, new notes.', 'Keep its rhythm, choose your own notes.', 'rhythm'],
      ],
    };

    // ---------------------------------------------------------------- the tune and its defaults
    function libById(B, id) { try { return B.progById(id); } catch { return null; } }
    /** trust 2 A2 (ADR-068): a metre as its readers need it. The band counts a bar in its own beats (7/8: seven eighths;
     *  6/8 and 12/8: dotted quarters). `bpb` is a bar in the partner's beats (quarter notes, or dotted quarters when
     *  compound), `k` turns a band beat into one, `pulses` is the band's beats a beat bar shows, `groups` their grouping. */
    function meterOf(B, m) {
      const x = B.METERS[m] || B.METERS['4/4'], compound = x.unit === 'dotted quarter', k = compound ? 1 : x.scale || 1;
      return { meter: B.METERS[m] ? m : '4/4', beats: x.beats, unit: x.unit, groups: x.groups || null, compound, k, bpb: x.beats * k, pulses: x.beats };
    }
    /** trust 2 A2 (ADR-068): the one resolved chart of a band setup, built by the band's own builders (buildSong,
     *  loopSong: the code that plays it), so this reader cannot disagree with what is heard. */
    function chartOf(B, c) {
      if (!c || !c.song) return null;
      const s = c.song, sp = c.spec || {}, song = c.mode === 'song';
      // Preserve split bars and the same substitutions as Jam. Short loops
      // may be repeated by the transport to fill its four-bar minimum.
      const heard = B.soundingSections?.(s);
      const sections = song ? s.sections.map((x, i) => ({ name: x.name, tokens: heard?.[i] || B.sectionTokens(x) }))
        : [{ name: 'Loop', tokens: heard?.[0]?.slice(0, sp.bars?.length) || (sp.bars || []).map(String) }];
      return { title: song ? s.title : sp.title || s.title, song, tonic: sp.tonic || null, mode: s.key.mode, style: s.style, tempo: s.tempo, ...meterOf(B, s.meter), sections, tokens: sections.flatMap((x) => x.tokens) };
    }
    /** What Jam would play now (Jam registers its setup with the band); else what Jam last played. */
    function jamChart(B) {
      try {
        const sp = B.jamSpec && B.jamSpec();
        if (sp) return chartOf(B, sp.song ? { mode: 'song', song: B.buildSong(sp.song, sp), spec: sp } : { song: B.loopSong(sp), spec: sp });
        const c = B.current && B.current();
        return c && c.spec && c.spec.source === 'jam' ? chartOf(B, c) : null;
      } catch (e) { return null; }
    }
    // trust 2 A2 (F-046, ADR-068): what Jam would play, from Jam through the band's builders (jamChart): its song or
    // loop, chords bar for bar, exact mode, metre, tempo and key. It read Jam's saved form from storage, which can be the
    // previous loop (a song from Jam's preset menu is not a form), folded every mode to major or minor and had no metre.
    function jamTune(B) {
      const j = B && jamChart(B);
      if (!j || !j.tokens || !j.tokens.length) return null;
      return { key: 'jam', name: j.title || 'Your Jam loop', from: 'Jam', tonic: j.tonic, lib: { id: 'jam', roman: j.tokens.join(' '), mode: j.mode, meter: j.meter, genres: ['Pop'], style: j.style || null, tempo: j.tempo || null, rarity: 'common' } };
    }
    function tuneOf(B, key) {
      if (key === 'jam') return jamTune(B);
      const p = libById(B, key || 'blues12') || libById(B, 'blues12');
      return p ? { key: p.id, name: nameOf(p), lib: p } : null;
    }
    function personaFor(p) {
      const g = p.genres || [], st = p.style || '', sc = p.scale || '';
      if (st === 'metal' || g[0] === 'Metal') return 'metal';
      if (p.id === 'jazzblues' || p.id === 'rhythm' || p.id === 'sowhat') return 'jazz';
      if (g[0] === 'Blues' || (/blues|minPent/.test(sc) && st === 'shuffle')) return 'blues';
      if (g[0] === 'Jazz') return 'jazz';
      if (g[0] === 'Flamenco' || g[0] === 'Latin') return 'latin';
      if (g[0] === 'Funk' || st === 'funk') return 'funk';
      if (['Soul & R&B', 'Gospel', 'Lo-fi & Hip-hop', 'Reggae'].includes(g[0])) return 'soul';
      if (g[0] === 'Folk & Country') return st === 'country' ? 'country' : 'folk';
      if (g[0] === 'Classical') return 'classical';
      if (g[0] === 'Film & Game') return 'ambient';
      if (['Rock', 'Punk & Indie'].includes(g[0])) return 'rock';
      return 'pop';
    }
    // synth engine v1: a tune in a synth style is answered on the synth that style would use
    const SY_INST = { synthwave: 'square', synthpop: 'square', italo: 'square', dembow: 'square', citypop: 'mallet', trap: 'mallet', gfunk: 'sine', chiptune: 'chip', trance: 'synth', house: 'synth', acid: 'synth', electropop: 'synth', disco: 'brass' };
    function instFor(per, p) {
      const st = p.style || '', g = p.genres || [];
      if (SY_INST[st]) return SY_INST[st];
      if (per === 'soul') return st === 'neosoul' || st === 'lofi' ? 'ep' : 'organ';
      if (per === 'pop' && g.includes('Electronic') && !g.includes('Rock')) return 'synth';
      if (per === 'latin' && (g[0] === 'Flamenco' || /phrygian|harmonic/i.test(p.mode))) return 'nylon';
      if (per === 'latin') return st === 'bossa' && g[0] === 'Jazz' ? 'ep' : 'nylon';
      if (per === 'jazz' && st === 'bossa' && p.id !== 'rhythm') return 'ep';
      // real phrases v1: in Studio, a steel-string partner plays recorded phrases (GuitarSet is all acoustic guitar)
      if (Brain.PERSONAS[per].inst === 'acoustic' && root.IntervalQuality && root.IntervalQuality.is && root.IntervalQuality.is('audio', 'studio')) return 'real';
      return Brain.PERSONAS[per].inst;
    }
    /** What a good partner would choose for this tune. */
    function defaultsFor(p, tempo, bpb) {
      const per = personaFor(p);
      const P = Brain.PERSONAS[per];
      const barSec = (bpb * 60) / (tempo || p.tempo || 100);
      const turn = clamp([1, 2, 4].reduce((a, b) => (Math.abs(b * barSec - 5.5) < Math.abs(a * barSec - 5.5) ? b : a), 2), 1, 4);
      const complexity = clamp(({ common: 2, interesting: 3, exotic: 4 }[p.rarity] || 2) + (per === 'jazz' ? 1 : 0), 1, 5);
      return {
        persona: per, inst: instFor(per, p), tone: per === 'metal' ? 'high' : per === 'funk' ? 'bright' : null,
        complexity, busy: per === 'ambient' ? 2 : per === 'metal' ? 4 : 3, swing: 'match', feel: P.feel === 'push' ? 'push' : P.feel === 'back' ? 'back' : 'on',
        dyn: 'natural', register: 'mid', turnBars: turn, band: per === 'ambient' || per === 'classical' || per === 'folk' ? 'steady' : 'lively', lens: per === 'jazz' || per === 'classical' || per === 'latin' ? 'tones' : per === 'folk' || per === 'ambient' ? 'scale' : 'pent',
      };
    }

    // ---------------------------------------------------------------- page
    let H = null; // helpers from play.js
    const S = { tuneOpen: false, tuneQ: '', fine: false, run: null, ui: null, heard: new Map(), seen: {}, instNoted: new Set(), sinceQuip: 9, bookOpen: false, bookBody: null, bookChart: null, lastLine: '' };
    function mem() { H.mem[STORE_KEY] = H.mem[STORE_KEY] || { tune: 'blues12', roles: 'ask', vol: 0.95 }; return H.mem[STORE_KEY]; }
    const save = () => H.save();

    /** Everything the run needs, with the user's choices over the tune's defaults. */
    function settings() {
      const m = mem();
      const B = window.IntervalBand;
      const ctx = H.api.context.get();
      const tune = (B && tuneOf(B, m.tune)) || null;
      const p = tune ? tune.lib : { id: 'blues12', roman: 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', mode: 'major', scale: 'blues', style: 'shuffle', tempo: 96, genres: ['Blues'], rarity: 'common' };
      const style = (B && B.STYLES && m.groove && B.STYLES[m.groove] ? m.groove : null) || p.style || (B && B.prefs.style) || 'pop';
      const st = B && B.STYLES ? B.STYLES[style] || B.STYLES.pop : { meters: ['4/4'], sub: 4, swing: 0 };
      // trust 2 A2 (F-046): your metre choice if the groove has it, else the tune's own (Jam's 7/8, karsilama's 9/8), else
      // the groove's. A bar in the partner's beats comes from the band's METERS (`meterOf`): 7/8 is 3.5 quarter notes, shown as
      // seven eighths in 2 + 2 + 3. It counted four beats in everything but 6/8 and 3/4, so its bar was not the band's.
      const meter = st.meters && m.meter && st.meters.includes(m.meter) ? m.meter : p.meter || (st.meters ? st.meters[0] : '4/4');
      const MI = B && B.METERS ? meterOf(B, meter) : { bpb: meter === '6/8' ? 2 : meter === '3/4' ? 3 : 4, k: 1, pulses: meter === '6/8' ? 2 : meter === '3/4' ? 3 : 4, compound: meter === '6/8', groups: null, unit: 'quarter' };
      const bpb = MI.bpb;
      const tempo = clamp(m.tempo || p.tempo || ctx.tempo || 96, 40, 240);
      const d = defaultsFor(p, tempo, bpb);
      const pick = (k) => (m[k] != null ? m[k] : d[k]);
      const tonic = (m.tonic && m.tonicCtxKey === `${ctx.tonic.letter}:${ctx.tonic.acc}`) ? m.tonic : (tune && tune.key === 'jam' && tune.tonic) || ctx.tonic;
      return {
        tune, p, style, st, meter, bpb, compound: MI.compound, k: MI.k, pulses: MI.pulses, groups: MI.groups, tempo, tonic, d, grooveName: st.name || style,
        persona: pick('persona'), inst: pick('inst'), tone: m.inst != null && m.inst !== d.inst ? null : d.tone,
        complexity: pick('complexity'), busy: pick('busy'), swing: pick('swing'), feel: pick('feel'), dyn: pick('dyn'), register: pick('register'), band: pick('band'),
        turnBars: m.turnBars || d.turnBars, roles: m.roles || 'ask', build: !!m.build, lens: pick('lens'), vol: m.vol ?? 0.95,
        overridden: ['persona', 'inst', 'complexity', 'busy', 'swing', 'feel', 'dyn', 'register', 'turnBars', 'lens', 'band'].filter((k) => m[k] != null && m[k] !== d[k]),
      };
    }
    /** trust 2 A2: the band's beat a point in the bar falls on (7/8: the eighth, 0 to 6). */
    const pulseOf = (s, inBar) => Math.max(0, Math.min(s.pulses - 1, Math.floor(inBar / s.k + 1e-9)));
    function tokensOf(p) {
      const toks = String(p.roman).trim().split(/\s+/);
      return toks.length >= 4 ? toks : Array.from({ length: toks.length * Math.ceil(4 / toks.length) }, (_, i) => toks[i % toks.length]);
    }
    const tonicPcOf = (t) => mod([0, 2, 4, 5, 7, 9, 11][t.letter] + (t.acc || 0), 12);

    function render(helpers) {
      H = helpers;
      const { l, be, W, Ne, Be } = H;
      const s = settings();
      const B = window.IntervalBand;
      const playing = !!(S.run && H.st.run === S.run);
      const per = Brain.PERSONAS[s.persona];
      const chart = Brain.buildChart({ tokens: tokensOf(s.p), mode: s.p.mode, tonicPc: tonicPcOf(s.tonic), bpb: s.bpb, compound: s.compound, scaleHint: s.p.scale });
      const names = chordNames(B, s);
      // guitar v3: the captured amp's files on their way before Start
      { const I0 = Brain.INSTRUMENTS[s.inst]; if (I0 && I0.fam === 'guitar' && !I0.rec && !playing) setTimeout(() => Voices.warm(s.tone || s.inst), 400); }
      const keyName = H.fe(s.tonic, SCALE_FROM_MODE[s.p.mode] || 'major').name();

      // ---- the tune
      // call and answer v5: the tune is one compact card beside Start (name, then key, tempo and groove)
      const tuneBtn = l('button', { type: 'button', class: 'pa-tunebtn', 'data-k': 'pa-tune', 'aria-expanded': String(S.tuneOpen), title: 'Change the tune, key or tempo', onclick: () => { S.tuneOpen = !S.tuneOpen; rerender(); } },
        l('span', { class: 'iv-kicker' }, s.tune && s.tune.from ? 'From Jam' : 'The tune'),
        l('strong', null, s.tune ? s.tune.name : 'Twelve-bar blues'),
        l('small', null, l('span', null, `${keyName} · ${s.tempo} bpm`), l('span', { class: 'pa-tune-more' }, ` · ${s.grooveName.toLowerCase()}${s.meter !== '4/4' ? ' · ' + s.meter : ''}`)), Be(S.tuneOpen ? 'close' : 'next'));
      const keyRow = l('div', { class: 'pa-keyrow' },
        l('div', { class: 'px-opt' }, l('span', { class: 'iv-label' }, 'Key'),
          l('div', { class: 'iv-stepper px-stepper', role: 'group', 'aria-label': 'Key' },
            W({ k: 'pa-key-down', title: 'Down a half step', icon: 'prev', kind: 'is-quiet', onClick: () => shiftKey(-1) }),
            l('span', { class: 'px-step-v' }, l('b', null, H.F(s.tonic))),
            W({ k: 'pa-key-up', title: 'Up a half step', icon: 'next', kind: 'is-quiet', onClick: () => shiftKey(1) }))),
        l('div', { class: 'px-opt' }, l('span', { class: 'iv-label' }, 'Tempo'), H.stepper('pa-tempo', s.tempo, 'bpm', (v) => { mem().tempo = v; save(); if (S.run && H.st.run === S.run) { try { B.updateLoop({ tempo: v }); } catch {} S.run.tempo = v; if (S.run.partner) S.run.partner.cfg.tempo = v; } rerender(); }, { min: 40, max: 240, step: 4 })));
      const chartEl = l('ol', { class: 'pa-chart', 'aria-label': 'The progression' }, tokensOf(s.p).map((t, i) => l('li', { 'data-bar': i }, l('span', { class: 'pa-chart-n' }, String(i + 1)), l('b', null, names[i] || t))));
      // partner v4: key and tempo live in the open tune panel; the page leads with the chart and the neck
      const picker = S.tuneOpen ? l('div', { class: 'pa-tunepanel' }, keyRow, tunePicker(s)) : null;

      // ---- the stage: exchange strip, neck, transport
      const strip = l('div', { class: 'pa-strip', 'aria-hidden': 'true' });
      const host = l('div', { class: 'iv-pr-neck px-neck pa-neck' });
      const phaseEl = l('div', { class: 'px-phase pa-phase' }, l('span', { 'data-p': 'call' }, 'It plays'), l('span', { 'data-p': 'answer' }, 'Your turn'));
      if (s.roles === 'answer') phaseEl.prepend(phaseEl.lastChild);
      const pp = H.pips(s.pulses, 'px-beatpips px-barpips', s.groups);   // trust 2 A2: the band's beats, grouped (7/8: 2 + 2 + 3)
      const status = l('p', { class: 'px-status', 'aria-live': 'polite' }, playing ? '' : introLine(s));
      const said = l('p', { class: 'pa-said' });
      const lickK = l('span', { class: 'iv-kicker pa-lick-k', hidden: true });
      const lickN = l('p', { class: 'pa-lick-n', hidden: true });
      const saidBox = l('div', { class: 'pa-saidbox', 'aria-live': 'polite' }, lickK, said, lickN);
      loadBook();
      const goalKind = H && H.st && H.st.q && H.st.q.goalMode ? H.st.q.goalMode : null;
      if (goalKind && goalKind !== S.lastGoalKind) {
        S.lastGoalKind = goalKind;
        if (goalKind === 'free') { mem().pin = false; save(); }
        else {
          if ((mem().roles || 'ask') !== 'ask') { mem().roles = 'ask'; s.roles = 'ask'; }
          const gIdx = PROMPTS.ask.findIndex((pr) => pr[2] === goalKind);
          if (gIdx >= 0) { mem().prompt = gIdx; mem().pin = true; save(); }
        }
      }
      const prompts = PROMPTS[s.roles];
      const pIdx = mod(mem().prompt || 0, prompts.length);
      const [pt, pd] = prompts[pIdx];
      const pinBtn = l('button', {
        type: 'button',
        class: 'iv-btn is-quiet is-small pa-pin',
        'data-k': 'pa-pin',
        'aria-pressed': mem().pin ? 'true' : 'false',
        onclick: () => {
          mem().pin = !mem().pin; save();
          pinBtn.setAttribute('aria-pressed', mem().pin ? 'true' : 'false');
          pinBtn.textContent = mem().pin ? 'Kept' : 'Keep';
        },
      }, mem().pin ? 'Kept' : 'Keep');
      const finishBtn = S.exchangesDone >= 1 ? W({
        k: 'pa-finish-round',
        label: S.roundCredited ? 'Round recorded ✓' : `Finish round (${S.exchangesDone} turn${S.exchangesDone === 1 ? '' : 's'})`,
        icon: 'check',
        kind: S.roundCredited ? 'is-quiet is-small' : 'is-primary is-small',
        onClick: () => {
          S.roundCredited = true;
          if (S.run && H.st.run === S.run) H.stopAll();
          try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: { engine: 'px', id: 'play.answer', got: Math.min(4, Math.max(1, S.exchangesDone)), of: 4 } })); } catch (e) {}
          rerender();
        },
      }) : null;
      const promptEl = l('div', { class: 'px-prompt pa-prompt' },
        l('div', { class: 'pa-idea-top' },
          l('span', { class: 'iv-kicker' }, `Idea ${pIdx + 1} of ${prompts.length}`),
          pinBtn,
          W({ k: 'pa-pnext', label: 'Another', title: 'Another idea', icon: 'next', kind: 'is-quiet is-small', onClick: () => { mem().prompt = (mem().prompt || 0) + 1; save(); paintPrompt(); } }),
          finishBtn),
        l('p', { class: 'px-prompt-t' }, pt), l('p', { class: 'px-prompt-d' }, pd));
      function paintPrompt() {
        const ps = PROMPTS[settings().roles], i = mod(mem().prompt || 0, ps.length);
        promptEl.querySelector('.px-prompt-t').textContent = ps[i][0]; promptEl.querySelector('.px-prompt-d').textContent = ps[i][1];
        promptEl.querySelector('.iv-kicker').textContent = `Idea ${i + 1} of ${ps.length}`;
        promptEl.classList.remove('is-new'); void promptEl.offsetWidth; promptEl.classList.add('is-new');
        if (S.ui) S.ui.scaffold = ps[i][2];
        drawStrip();
      }

      // ---- the partner
      const personaRow = l('div', { class: 'pa-personas', role: 'radiogroup', 'aria-label': 'Style' }, Object.values(Brain.PERSONAS).map((P) =>
        l('button', { type: 'button', role: 'radio', class: `px-chip is-small${P.id === s.persona ? ' is-on' : ''}`, 'aria-checked': String(P.id === s.persona), 'data-k': `pa-per:${P.id}`, onclick: () => setPersona(P.id) },
          P.name, P.id === s.d.persona ? l('i', { class: 'pa-fit', title: 'Suggested for this tune', 'aria-label': '(suggested for this tune)' }) : null)));
      const hostMenu = typeof window !== 'undefined' && window.IVHost && window.IVHost.menu;
      const instOpts = [];
      INST_GROUPS.forEach(([g, ids]) => {
        instOpts.push({ sep: g });
        ids.forEach((id) => instOpts.push({ value: id, label: Brain.INSTRUMENTS[id].name + (id === s.d.inst ? ' (suggested)' : '') }));
      });
      const instSel = l('div', { class: 'px-opt pa-opt pa-inst' }, l('span', { class: 'iv-label' }, 'Instrument'),
        hostMenu ? hostMenu({ k: 'pa-inst', title: 'Partner instrument', value: s.inst, show: Brain.INSTRUMENTS[s.inst] ? Brain.INSTRUMENTS[s.inst].name : s.inst, options: instOpts, onChange: (val) => { const m = mem(); m.inst = val; save(); restartIfPlaying(); rerender(); } }) : l('span', null, Brain.INSTRUMENTS[s.inst].name));
      const seg = (k, label, opts, val, on, size = 'is-small') => l('div', { class: 'px-opt pa-opt' }, l('span', { class: 'iv-label' }, label), Ne({ k, label, value: val, options: opts, onChange: on, size }));
      const set = (key, restart = false) => (v) => { const m = mem(); m[key] = v; save(); if (restart) restartIfPlaying(); else if (S.run) applyLive(); rerender(); };
      const fine = l('details', { class: 'pa-fine', open: S.fine || null, ontoggle: (e) => { S.fine = e.target.open; } },
        l('summary', null, l('span', null, 'Fine-tune'), l('small', null, fineSummary(s))),
        l('div', { class: 'pa-fine-grid' },
          seg('pa-band', 'Band', BANDS, s.band, set('band')),
          seg('pa-cx', 'Complexity', COMPLEX, s.complexity, set('complexity')),
          seg('pa-busy', 'How busy', BUSY, s.busy, set('busy')),
          seg('pa-swing', 'Swing', SWING, s.swing, set('swing')),
          seg('pa-feel', 'Feel', FEEL, s.feel, set('feel')),
          seg('pa-dyn', 'Dynamics', DYN, s.dyn, set('dyn')),
          seg('pa-reg', 'Register', REG, s.register, set('register')),
          s.roles === 'trade' ? l('div', { class: 'px-opt pa-opt' },
            l('span', { class: 'iv-label' }, 'Build up'),
            l('button', {
              type: 'button',
              class: 'iv-btn is-quiet is-small pa-buildbtn',
              'data-k': 'pa-build',
              'aria-pressed': s.build ? 'true' : 'false',
              onclick: () => { mem().build = !s.build; save(); restartIfPlaying(); rerender(); },
            }, s.build ? 'On · Shorter turns into a tihai' : 'Off · Shorter turns into a tihai')) : null,
          l('div', { class: 'px-opt pa-opt' }, l('span', { class: 'iv-label' }, 'Partner level'),
            l('input', { type: 'range', class: 'iv-range pa-vol', min: 0, max: 1.2, step: 0.05, value: s.vol, 'aria-label': 'Partner level', 'data-k': 'pa-vol', oninput: (e) => { mem().vol = +e.target.value; save(); Voices.setLevel(levelOf()); } })),
          s.overridden.length ? W({ k: 'pa-reset', label: 'Back to the tune’s settings', icon: 'back', kind: 'is-quiet is-small', onClick: () => { const m = mem(); for (const k of ['persona', 'inst', 'complexity', 'busy', 'swing', 'feel', 'dyn', 'register', 'turnBars', 'lens', 'band']) delete m[k]; save(); restartIfPlaying(); rerender(); } }) : null));

      // ---- the lick book: every lick this style knows, in words (partner v3)
      const bookBody = l('div', { class: 'pa-book-body' });
      S.bookBody = bookBody; S.bookChart = chart;
      const nLicks = Brain.LEX.filter((L) => L.styles.includes(per.id)).length;
      const book = l('details', { class: 'pa-fine pa-book', open: S.bookOpen || null, ontoggle: (e) => { S.bookOpen = e.target.open; if (e.target.open) fillBook(bookBody, settings()); } },
        l('summary', null, l('span', null, 'Lick book'), l('small', null, `${nLicks} ${per.name.toLowerCase()} licks, in words`)), bookBody);
      if (S.bookOpen) fillBook(bookBody, s);

      be(H.st.view,
        H.head('With your guitar · Improvise', 'Call and answer', null),
        l('section', { class: `px-card pa-stage${S.tuneOpen ? ' is-open' : ''}${playing ? ' is-playing' : ''}` },
          l('div', { class: 'pa-tunetop' }, tuneBtn,
            l('div', { class: 'px-ans-live' }, l('div', { class: 'px-ans-meter' }, phaseEl, pp), H.goKey('pa-go', playing, () => { if (S.run && H.st.run === S.run) { H.stopAll(); rerender(); } else start(); }, 'Start'))),
          picker, chartEl,
          strip, promptEl, host,
          status, saidBox),
        l('section', { class: 'px-card pa-partner' },
          l('header', { class: 'pa-partner-h' }, l('h3', { class: 'iv-h' }, 'Your partner'), l('p', { class: 'px-note' }, per.blurb)),
          personaRow,
          l('div', { class: 'pa-row2' }, instSel, seg('pa-lens', 'Notes on the neck', LENS, s.lens, set('lens'))),
          seg('pa-roles', 'Who leads', ROLES, s.roles, (v) => { const m = mem(); m.roles = v; m.prompt = 0; save(); restartIfPlaying(); rerender(); }, ''),
          seg('pa-input', 'Input', [{ value: 'tap', label: 'Tap' }, { value: 'mic', label: 'Play · Mic' }, { value: 'midi', label: 'Play · MIDI' }], mem().liveInput || 'tap', async (v) => {
            const m = mem(); m.liveInput = v; save();
            if (v === 'tap') { try { window.IntervalListen && window.IntervalListen.stop(); } catch {} }
            else { try { await connectLiveInput(v); } catch {} }
            rerender();
          }),
          seg('pa-scaffold', 'Scaffolding', [{ value: 'whisper', label: 'Guide-Tone Whisper' }, { value: 'mirror', label: 'Motif Mirror' }, { value: 'spar', label: 'Sparring Partner' }], mem().scaffold || 'mirror', (v) => { const m = mem(); m.scaffold = v; save(); rerender(); }),
          seg('pa-turn', 'Turn length', TURNS.map((t) => ({ ...t, label: t.value === 0 ? `Auto · ${s.d.turnBars}` : t.label })), mem().turnBars || 0, (v) => { const m = mem(); m.turnBars = v || null; save(); restartIfPlaying(); rerender(); }),
          fine, book),
        l('p', { class: 'px-hint' }, 'Tap answers on the neck, or switch Input to Play · Mic or Play · MIDI so your partner listens to your real instrument and responds to your motifs.'));

      // ---- the neck
      const inst = H.Ut(H.api.context.get());
      const box = boxFor(inst, chart, s);
      const prefs = H.api.context.prefs ? H.api.context.prefs() : {};
      const prev = playing ? S.ui : null;
      const ui = { host, strip, status, said, lickK, lickN, phaseEl, pp, chartEl, promptEl, paintPrompt, chart, s, inst, box, prefs, lit: new Map(), taps: new Map(), board: null, win: prev ? prev.win : null, lastBarAbs: prev ? prev.lastBarAbs : null, userNotes: prev ? prev.userNotes || [] : [], scaffold: prompts[pIdx][2], currentChord: prev ? prev.currentChord : chart.at(0) };
      if (prev) { status.textContent = prev.status.textContent; said.textContent = prev.said.textContent; for (const k of ['lickK', 'lickN']) if (prev[k]) { ({ lickK, lickN })[k].textContent = prev[k].textContent; ({ lickK, lickN })[k].hidden = prev[k].hidden; } if (prev.phaseEl.dataset.on) phaseEl.dataset.on = prev.phaseEl.dataset.on; }
      ui.model = () => neckModel(ui);
      ui.board = H.tt(host, { onCell: (st, f) => tap(st, f) });
      ui.board.update(ui.model());
      requestAnimationFrame(() => fitNeck(ui));
      S.ui = ui;
      drawStrip();
      if (playing) S.run.ui = ui;
    }
    let rerender = () => render(H);
    // ---- partner v4: the layout on a short landscape screen (a phone on its side): the tune, the go key and the
    // chart in a narrow rail, the neck beside them at the full height left by the app bar and the dock
    const SHORT_LAND = '(orientation: landscape) and (max-height: 520px)';
    const isShortLand = () => !!(window.matchMedia && matchMedia(SHORT_LAND).matches);
    function neckSpacing(ui) {
      if (!isShortLand()) return null;
      const main = ui.host.closest('.iv-main');
      if (!main) return null;
      const dock = document.querySelector('.iv-dock');
      const dockShown = dock && dock.getBoundingClientRect().height > 0;
      const dockH = dockShown ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--iv-dock')) || 46;
      const room = main.clientHeight - dockH - 18; // the page's and the card's top padding
      return clamp(Math.floor((room - 30) / ui.inst.strings), 22, 44);
    }
    function fitNeck(ui) {
      if (!ui || !ui.board) return;
      const ss = neckSpacing(ui);
      if (ss !== ui.ss) { ui.ss = ss; try { ui.board.update(ui.model()); } catch {} }
      try { ui.board.fitRange({ from: Math.max(0, ui.box.from), to: ui.box.to }); } catch {}
    }
    /** On Start, and again when the dock arrives: the stage to the top, so the exchange, the idea and the neck are all
     *  in view; on a short screen the neck's foot wins over the tune card, never over the exchange. */
    function revealStage(ui) {
      const stage = ui && ui.host.closest('.pa-stage'), main = ui && ui.host.closest('.iv-main');
      if (!stage || !main || !ui.host.isConnected) return;
      const mr = main.getBoundingClientRect();
      if (isShortLand()) { const d = stage.getBoundingClientRect().top - mr.top - 12; if (Math.abs(d) > 4) main.scrollBy({ top: d, behavior: 'smooth' }); return; }
      const dock = document.querySelector('.iv-dock:not([hidden])'), dr = dock ? dock.getBoundingClientRect() : null;
      const floor = dr && dr.height > 0 && dr.top < mr.bottom ? dr.top : mr.bottom;
      const top = stage.getBoundingClientRect().top, nb = ui.host.getBoundingClientRect().bottom, sTop = ui.strip.getBoundingClientRect().top;
      let d = top - mr.top - 8;
      if (nb - d > floor - 8) d = Math.min(sTop - mr.top - 6, nb - floor + 8);
      if (Math.abs(d) > 4) main.scrollBy({ top: d, behavior: 'smooth' });
    }
    /** Keep the bar that is playing in view inside the chart (it scrolls on its own, down in a rail, across in a row). */
    function chartFollow(chartEl, bar) {
      const li = chartEl.children[bar];
      if (!li) return;
      if (chartEl.scrollHeight > chartEl.clientHeight + 2) {
        // a rail: the bar that is playing at the top, the bars to come under it
        const top = Math.max(0, li.offsetTop - 2);
        if (Math.abs(top - chartEl.scrollTop) > 2) chartEl.scrollTo({ top, behavior: 'smooth' });
      } else if (chartEl.scrollWidth > chartEl.clientWidth + 2) {
        // a row: scroll only when the bar would leave the view, then keep the bar before it in sight
        const prev = li.previousElementSibling;
        if (li.offsetLeft < chartEl.scrollLeft || li.offsetLeft + li.offsetWidth > chartEl.scrollLeft + chartEl.clientWidth) chartEl.scrollTo({ left: prev ? prev.offsetLeft : 0, behavior: 'smooth' });
      }
    }
    let fitT = 0;
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { if (S.ui && S.ui.host.isConnected) { fitNeck(S.ui); drawStrip(); } }, 160); });
    function introLine(s) {
      if (s.roles === 'answer') return 'You play first; it answers in the space after you. Press Start.';
      if (s.roles === 'trade') return 'You trade turns: it plays, then you, then it again — each turn picks up the last. Press Start.';
      return 'It plays a short phrase; you answer in the space after it. Press Start.';
    }
    function fineSummary(s) {
      const sw = { match: 'swing with the band', straight: 'straight', light: 'light swing', medium: 'medium swing', hard: 'hard swing' }[s.swing];
      return `${s.band || 'lively'} band, ${COMPLEX.find((x) => x.value === s.complexity).label.toLowerCase()}, ${['', 'sparse', 'light', 'medium', 'busy', 'packed'][s.busy]}, ${sw}`;
    }
    function chordNames(B, s) {
      try {
        const toks = tokensOf(s.p);
        const names = B.changeNames(toks.flatMap((t) => t.split(',')), s.tonic, s.p.mode);
        // a bar holding two chords shows both
        let k = 0;
        return toks.map((t) => t.split(',').map(() => names[k++] || '').join(' ').replace(/#/g, '♯').replace(/(?<=[A-G])b/g, '♭'));
      } catch { return []; }
    }
    // ---------------------------------------------------------------- the lick book (partner v3)
    // licks.json, built from dev/src/partner/lickbook.md by dev/tools/lickbook.mjs: what each lick is, where it comes
    // from, what to play back, and now and then a dry line. It loads when Call and answer first opens; until it arrives
    // (or if it never does) the screen keeps the plain caption, and the partner plays the same either way.
    const Book = { data: null, p: null };
    function loadBook() {
      if (Book.data || Book.p) return Book.p;
      Book.p = fetch('licks.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (j && j.licks) Book.data = j; else Book.p = null; return Book.data; })
        .catch(() => { Book.p = null; return null; });
      return Book.p;
    }
    const LETTERS = 'CDEFGAB', NAT_PC = [0, 2, 4, 5, 7, 9, 11];
    const ACC_GLYPH = { '-2': '𝄫', '-1': '♭', 0: '', 1: '♯', 2: '𝄪' };
    const SEMI_LABEL = ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7'];
    const degLabel = (t) => t.replace(/^b/, '♭').replace(/^#/, '♯');
    const CTX_WORD = { K: 'from the key', D: 'over a dominant chord', m: 'over a minor chord', M: 'over a major chord', A: 'over any chord', VI: 'into the next chord' };
    function rootOfName(name) {
      const m = /^([A-G])([♯#♭b]?)/.exec(name || '');
      return m ? { letter: LETTERS.indexOf(m[1]), acc: !m[2] ? 0 : /[♯#]/.test(m[2]) ? 1 : -1 } : null;
    }
    const pcOfRoot = (r) => mod(NAT_PC[r.letter] + (r.acc || 0), 12);
    /** The note `num` letters above `root` (1 is the root's own letter) that sounds as pitch class `pc`. */
    function spellAt(root, num, pc) {
      const letter = (root.letter + num - 1) % 7;
      const a = mod(pc - NAT_PC[letter] + 6, 12) - 6;
      // a double sharp or flat reads as its plain neighbour (D𝄪 is E), the way a guitarist would name it
      if (Math.abs(a) >= 2) return ((window.IntervalPitch && window.IntervalPitch.MIXED) || Brain.PC_NAMES_S)[pc];
      return LETTERS[letter] + (ACC_GLYPH[a] ?? '');
    }
    /** The chord name, as the chart shows it, sounding at an absolute beat. */
    function chordNameAt(names, chart, beat) {
      const x = mod(beat, chart.length), bi = Math.floor(x / chart.bpb), inBar = x - bi * chart.bpb;
      let k = 0;
      chart.bars[bi].segs.forEach((g, j) => { if (inBar + 1e-6 >= g.at) k = j; });
      return ((names[bi] || '').split(' ')[k] || '').trim();
    }
    /** A line of the lick book with its tokens filled in: the notes it played, in the key or chord it played them over. */
    function fillLine(text, lex, plan, ui, s) {
      const chart = ui.chart, names = chordNames(window.IntervalBand, s);
      const t0 = plan.turn ? plan.turn.start : 0;
      // a bare major triad's name ("B♭") reads as a note in a sentence full of notes: call it "the B♭ chord"
      const asChord = (x) => (/^[A-G][♯♭]?$/.test(x) ? `${x} chord` : x);
      const chord = asChord(chordNameAt(names, chart, t0 + lex.at));
      const from = lex.ctx === 'VI' ? asChord(chordNameAt(names, chart, t0 + lex.at - 0.5)) : '';
      const refPc = mod(chart.tonicPc + lex.ref, 12);
      let root = lex.ctx === 'K' ? s.tonic : rootOfName(chord);  // (a chord name starts with its root)
      if (!root || pcOfRoot(root) !== refPc) root = rootOfName((s.tonic.acc < 0 || s.tonic.letter === 3 ? Brain.PC_NAMES_F : Brain.PC_NAMES_S)[refPc]);
      return text.replace(/\{([^}]+)\}/g, (all, tok) => {
        if (tok === 'key') return H.F(s.tonic);
        if (tok === 'chord') return chord || 'chord';
        if (tok === 'from') return from || 'chord before';
        const m = /^[+-]*([b#]?)([1-7])$/.exec(tok);
        if (!m) return all;
        const lb = m[1] + m[2];
        return spellAt(root, +m[2], mod(refPc + (lex.spell[lb] ?? Brain.DEG_SEMI[lb] ?? 0), 12));
      });
    }
    const pickFrom = (arr, not) => {
      if (!arr || !arr.length) return '';
      const pool = arr.length > 1 ? arr.filter((x) => x !== not) : arr;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    /** The second line under a description: what it is the first time, then what to play back, and now and then the dry one. */
    function noteFor(key, e) {
      const seen = (S.seen[key] = (S.seen[key] || 0) + 1);
      S.sinceQuip++;
      if (seen === 1 && e.about) return e.about;
      if (e.quip && S.sinceQuip >= 3 && Math.random() < 0.45) { S.sinceQuip = 0; return pickFrom(e.quip); }
      return seen % 2 === 0 ? e.try || e.about : e.about;
    }
    /** What to show about the turn the partner just played: { kicker, line, note }. */
    function describe(plan, ui, s) {
      const meta = plan && plan.meta;
      if (!meta) return {};
      const B = Book.data, plain = { line: meta.caption || '' };
      if (!B) return plain;
      if (meta.lex && B.licks[meta.lex.id]) {
        const e = B.licks[meta.lex.id], L = Brain.LEX.find((x) => x.id === meta.lex.id), inst = Brain.INSTRUMENTS[s.inst] || {};
        if (!L) return plain;
        S.heard.set(L.id, (S.heard.get(L.id) || 0) + 1);
        const raw = pickFrom(e.line, S.lastLine);
        S.lastLine = raw;
        let line = fillLine(raw, meta.lex, plan, ui, s);
        if (meta.lex.tail && meta.ending) line += ` Then it kept going, ${meta.ending}.`;
        // the first bent lick on an instrument that can't bend says what happened to the bend
        const fam = inst.bend ? null : inst.fam === 'bowed' ? 'bowed-bend' : inst.fam === 'wind' ? 'wind-bend' : inst.fam === 'keys' ? 'keys-bend' : 'nylon-bend';
        if (fam && B.notes[fam] && L.notes.some((n) => n.art.bend) && !S.instNoted.has(s.inst)) { S.instNoted.add(s.inst); return { kicker: e.name, line, note: B.notes[fam].about }; }
        return { kicker: e.name, line, note: noteFor(L.id, e) };
      }
      if (meta.type === 'tihai' && B.licks.tihai) return { kicker: B.licks.tihai.name, line: meta.caption, note: noteFor('tihai', B.licks.tihai) };
      const dev = meta.rel && B.dev[meta.rel];
      if (dev) {
        const key = 'dev:' + meta.rel;
        // a development is explained the first time it happens, then only now and then, so the screen does not lecture
        const note = !S.seen[key] || Math.random() < 0.35 ? noteFor(key, dev) : '';
        return { kicker: meta.devLex && B.licks[meta.devLex] ? B.licks[meta.devLex].name : dev.name, line: meta.caption, note };
      }
      return plain;
    }
    /** band director v1: a line for the status when the band does something you should know about in this turn. */
    function bandLine(D, turn) {
      if (!D) return null;
      const f = D.forTurn(turn), at = D.at(turn.start + 0.01);
      if (f.tacet.length) return { you: f.breakEnds ? 'Break: the band stops. It’s all yours — land on the one when it comes back.' : 'Break: the band stops. It’s all yours.', it: 'Listen: the band stops and it plays alone.' };
      if (f.stops.length) return { you: 'Stop-time: the band hits and goes quiet. Fill the gaps.', it: 'Listen: stop-time. It plays in the gaps.' };
      // band moments v1: the band's own figures
      const MO = {
        mosh: { you: 'Breakdown: half the speed, twice the weight. Play less and lean on the kick.', it: 'Listen: a breakdown. It plays less and digs in.' },
        halftime: { you: 'Half-time: the snare moves to three. Stretch out, long notes.', it: 'Listen: half-time. It stretches out.' },
        blast: { you: 'Blast beat: the band is flat out. Run with it.', it: 'Listen: a blast beat. It runs.' },
        gallop: { you: 'The band gallops. Ride it.', it: 'Listen: a gallop under it.' },
        double: { you: 'Double time: the band’s feet move twice as fast. Go with them.', it: 'Listen: double time.' },
        alone: { you: 'One guitar alone. Leave it room; the band crashes back in two bars.', it: 'Listen: one guitar alone, then the band crashes back in.' },
        riser: { you: 'The kick drops out and the snare builds. Climb with it.', it: 'Listen: a build. It climbs.' },
      };
      if (f.moment && MO[f.moment]) return MO[f.moment];
      if (f.drumsOnly) return { you: 'Just the drums: lock in with the groove.', it: 'Listen: just the drums under it.' };
      if (f.thin > 0.5) return { you: 'The band drops down. Play soft and leave space.', it: 'Listen: the band drops down.' };
      if (at.role === 'peak' && f.de >= 1) return { you: 'The band’s up. Push it.', it: 'Listen: the band’s up.' };
      return null;
    }
    // band director v1: what the band just did, said once per kind (the screen should not lecture)
    const BAND_NOTES = {
      break: 'A solo break: the band stops and the soloist carries the time alone, landing on the one where the band comes back in.',
      stop: 'Stop-time: the band hits together and goes quiet; the soloist plays in the gaps between the hits.',
      drums: 'The band dropped to just drums: the funk break. A soloist leans on the groove here.',
      thin: 'The band pulled back, so it played less: space is part of the conversation.',
      fill: 'It finished before the drummer’s fill and left the fill room to speak.',
      in: 'It came in on the one with the band’s crash, right after the fill.',
      mosh: 'A breakdown: the drums drop to half-time and the guitars chug with the kick. A soloist plays fewer, heavier notes over it.',
      halftime: 'Half-time: same tempo, but the backbeat lands half as often, so everything feels twice as wide. Long notes sit well here.',
      blast: 'A blast beat: kick and snare trade sixteenths. Over it a line can run flat out, or hold one long note against the storm.',
      gallop: 'A gallop: one long and two short, over and over. Lines that ride that rhythm sound like they belong to it.',
      alone: 'The band dropped out and left one guitar with the riff: a classic way to set up the next entrance.',
      riser: 'A build: the kick drops out and the snare doubles up until the band lands. The line climbed with it.',
    };
    function paintSaid(ui, plan, s) {
      let d;
      try { d = describe(plan, ui, s); } catch (e) { d = { line: plan && plan.meta ? plan.meta.caption || '' : '' }; }
      const bk = plan && plan.meta && plan.meta.band;
      if (bk && BAND_NOTES[bk] && !d.note && !S.seen['band:' + bk]) { S.seen['band:' + bk] = true; d = { ...d, note: BAND_NOTES[bk] }; }
      ui.said.textContent = d.line || '';
      ui.lickK.textContent = d.kicker || ''; ui.lickK.hidden = !d.kicker;
      ui.lickN.textContent = d.note || ''; ui.lickN.hidden = !d.note;
      if (S.bookOpen && S.bookBody && S.bookBody.isConnected && plan && plan.meta && plan.meta.lex) fillBook(S.bookBody, s);
    }
    /** A lick as degrees, the way tab marks it: ♭7↗1 a bend from ♭7 up to 1 (↘ let back down), h a hammer-on, p a pull-off,
     *  / a slide in, (1) a ghost note, ~ vibrato. */
    function formula(L) {
      let prev = null;
      return L.notes.map((n) => {
        let t = degLabel(n.tok);
        if (n.art.bend) t = degLabel(SEMI_LABEL[mod(n.semi - n.art.bend, 12)]) + '↗' + t + (n.art.release ? '↘' : '');
        if (n.art.legato && prev) t = (n.semi > prev.semi ? 'h' : 'p') + t;
        if (n.art.slide) t = '/' + t;
        if (n.art.ghost) t = `(${t})`;
        if (n.art.vib) t += '~';
        prev = n;
        return t;
      }).join(' ');
    }
    /** A lick from the key, in note names in this key (natural degrees lowered to fit the key, as the partner does). */
    function namesInKey(L, s, chart) {
      return L.notes.map((n) => {
        return spellAt(s.tonic, +n.tok.slice(-1), mod(chart.tonicPc + Brain.fitDegree(n, chart.keySet), 12));
      }).join(' ');
    }
    function fillBook(body, s) {
      const { l, be } = H;
      const B = Book.data;
      if (!B) {
        be(body, l('p', { class: 'px-note' }, 'Opening the lick book…'));
        loadBook().then((d) => { if (!body.isConnected) return; if (d) fillBook(body, s); else be(body, l('p', { class: 'px-note' }, 'The lick book didn’t load. The partner plays the same licks either way; try again later.')); });
        return;
      }
      const per = Brain.PERSONAS[s.persona], chart = S.bookChart;
      const all = Brain.LEX.filter((L) => L.styles.includes(per.id) && B.licks[L.id]);
      // jazz data v1: licks on trial (written up, waiting to be passed by ear) come first and say so
      const fresh = all.filter((L) => L.trial), mine = fresh.concat(all.filter((L) => !L.trial));
      const times = (n) => (n === 1 ? 'played once' : n === 2 ? 'played twice' : `played ${n} times`);
      be(body,
        l('p', { class: 'px-note pa-book-intro' }, `The ${mine.length} licks a ${per.name.toLowerCase()} partner knows. Each is written once as degrees and fitted to whatever key and chord it is over, and it plays only where every note fits the harmony.`),
        fresh.length ? (() => {
          const fb = l('button', {
            type: 'button',
            class: 'iv-btn is-quiet is-small pa-book-new pa-buildbtn',
            'data-k': 'pa-fresh',
            'aria-pressed': mem().fresh ? 'true' : 'false',
            onclick: () => {
              mem().fresh = !mem().fresh; save();
              fb.setAttribute('aria-pressed', mem().fresh ? 'true' : 'false');
              if (S.run) applyLive();
            },
          }, fresh.length === 1 ? 'Play the new one more often' : `Play the ${fresh.length} new ones more often`);
          return fb;
        })() : null,
        mine.some((L) => L.src === 'wj') ? l('p', { class: 'px-note pa-book-src' }, 'Where a lick says how many players play it, they were counted in the Weimar Jazz Database (Jazzomat Research Project, Hochschule für Musik Franz Liszt Weimar): 456 transcribed solos by 78 players, made available under the Open Database License.') : null,
        l('ol', { class: 'pa-book-list' }, mine.map((L) => {
          const e = B.licks[L.id], n = S.heard.get(L.id) || 0;
          return l('li', { class: `pa-lk${n ? ' is-heard' : ''}`, 'data-lick': L.id },
            l('h4', null, l('span', null, e.name), L.trial ? l('small', { class: 'pa-lk-new' }, 'new') : null, n ? l('small', null, times(n)) : null),
            l('p', { class: 'pa-lk-f' }, `${CTX_WORD[L.ctx]} · ${formula(L)}${L.ctx === 'K' && chart ? ` · in ${H.F(s.tonic)}: ${namesInKey(L, s, chart)}` : ''}`),
            l('p', null, e.about),
            e.try ? l('p', { class: 'pa-lk-try' }, e.try) : null,
            e.quip ? l('p', { class: 'pa-lk-q' }, e.quip[0]) : null);
        })));
    }
    function shiftKey(d) {
      const m = mem();
      const ctx = H.api.context.get();
      const cur = m.tonic || ctx.tonic;
      const pc = mod(tonicPcOf(cur) + d, 12);
      const SPELL = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
      m.tonic = { letter: SPELL[pc][0], acc: SPELL[pc][1] };
      m.tonicCtxKey = `${ctx.tonic.letter}:${ctx.tonic.acc}`;
      save(); restartIfPlaying(); rerender();
    }
    function setPersona(id) {
      const m = mem(), s = settings();
      m.persona = id === s.d.persona ? null : id;
      // a new style brings its own instrument unless you chose one yourself
      if (m.inst == null || m.inst === s.inst) m.inst = id === s.d.persona ? null : Brain.PERSONAS[id].inst;
      save(); restartIfPlaying(); rerender();
    }
    function tunePicker(s) {
      const { l, W } = H;
      const B = window.IntervalBand;
      const jam = B && jamTune(B);
      const chip = (key, label, sub) => l('button', { type: 'button', class: `px-chip is-small${(mem().tune || 'blues12') === key ? ' is-on' : ''}`, 'data-k': `pa-t:${key}`, onclick: () => chooseTune(key) }, label, sub ? l('small', null, sub) : null);
      const q = S.tuneQ.trim().toLowerCase();
      if (B && B.ensureCatalogue && !(B.catalogueReady && B.catalogueReady())) B.ensureCatalogue().then(() => { try { rerender(); } catch {} });
      const results = q && B ? B.search({ q }).slice(0, 24) : [];
      const styles = B && B.STYLES ? Object.entries(B.STYLES) : [];
      const hostMenu = typeof window !== 'undefined' && window.IVHost && window.IVHost.menu;
      const grooveOpts = [{ value: '', label: `The tune's own (${(B && B.STYLES && B.STYLES[s.p.style] || {}).name || 'band'})` }].concat(styles.map(([id, st]) => ({ value: id, label: st.name })));
      const curGrooveLabel = mem().groove && B && B.STYLES && B.STYLES[mem().groove] ? B.STYLES[mem().groove].name : `The tune's own (${(B && B.STYLES && B.STYLES[s.p.style] || {}).name || 'band'})`;
      const groove = l('div', { class: 'px-pickgroup pa-groove' }, l('h3', { class: 'iv-kicker' }, 'The band'),
        l('div', { class: 'pa-row2' },
          l('div', { class: 'px-opt pa-opt pa-inst' }, l('span', { class: 'iv-label' }, 'Groove'),
            hostMenu ? hostMenu({ k: 'pa-groove', title: 'Band groove', value: mem().groove || '', show: curGrooveLabel, options: grooveOpts, onChange: (val) => { const m = mem(); m.groove = val === '' ? null : val; if (m.meter && !(B.STYLES[val || s.p.style] || {}).meters?.includes(m.meter)) m.meter = null; save(); restartIfPlaying(); rerender(); } }) : l('span', null, curGrooveLabel)),
          (s.st.meters || []).length > 1 ? l('div', { class: 'px-opt pa-opt' }, l('span', { class: 'iv-label' }, 'Metre'), H.Ne({ k: 'pa-meter', label: 'Metre', value: s.meter, options: s.st.meters.map((x) => ({ value: x, label: x })), onChange: (v) => { mem().meter = v; save(); restartIfPlaying(); rerender(); }, size: 'is-small' })) : null));
      return l('div', { class: 'px-picker pa-picker' },
        groove,
        jam ? l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-kicker' }, 'What Jam is playing'), l('div', { class: 'px-chips' }, chip('jam', jam.name, 'Jam'))) : null,
        TUNES.map((g) => l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-kicker' }, g.group), l('div', { class: 'px-chips' }, g.ids.map((id) => { const p = B && libById(B, id); return p ? chip(id, nameOf(p), null) : null; })))),
        l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-kicker' }, `All ${B ? B.library.length : ''} progressions`),
          l('input', { type: 'search', class: 'pa-search', placeholder: 'Search: blues, dorian, film, ii–V…', value: S.tuneQ, 'data-k': 'pa-search', oninput: (e) => { S.tuneQ = e.target.value; const el = e.target; const pos = el.selectionStart; rerender(); const n = H.st.view.querySelector('[data-k="pa-search"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } } }),
          results.length ? l('div', { class: 'px-chips pa-results' }, results.map((p) => chip(p.id, NAMES[p.id] || (p.name.length > 30 ? p.name.slice(0, 29) + '…' : p.name), p.mood))) : q ? l('p', { class: 'px-note' }, 'Nothing by that name.') : null));
    }
    function chooseTune(key) {
      const m = mem();
      m.tune = key; m.tempo = null; m.groove = null; m.meter = null;
      for (const k of ['persona', 'inst', 'complexity', 'busy', 'swing', 'feel', 'dyn', 'register', 'turnBars', 'lens', 'band']) delete m[k];
      S.tuneOpen = false; save(); restartIfPlaying(); rerender();
    }

    // ---------------------------------------------------------------- the neck: a box of notes, chord tones solid, the partner's notes lit as they sound
    function paletteSet(ui, ch) {
      const { chart, s } = ui;
      if (s.lens === 'tones') return new Set(ch.tones);
      if (s.lens === 'pent') return new Set(Brain.PERSONAS[s.persona].id === 'blues' || chart.blues ? [...chart.minPent, ...(chart.minorKey ? [] : [4])] : chart.pentKey);
      return new Set(chart.keySet);
    }
    function boxFor(inst, chart, s) {
      const lo = inst.minFret || 0, hi = Math.min(inst.frets, lo + 15);
      const pal = new Set(s.lens === 'tones' ? chart.at(0).tones : s.lens === 'pent' ? chart.pentKey : chart.keySet);
      const tpc = chart.tonicPc;
      let best = null;
      for (let a = Math.max(lo, 1); a <= hi - 4; a++) {
        let n = 0, root = 0;
        for (let st = 0; st < inst.strings; st++) for (let f = a; f <= a + 4; f++) { const pc = mod(inst.midiAt(st, f) - tpc, 12); if (pal.has(pc)) n++; if (pc === 0 && st <= 1) root++; }
        const score = n + root * 3 - 0.35 * Math.abs(a - (inst.strings === 4 ? lo + 2 : 5));
        if (!best || score > best.score) best = { a, score };
      }
      const a = best ? best.a : 5;
      return { a, from: Math.max(0, a - 1), to: a + 5, lo: a, hi: a + 4 };
    }
    function cellFor(ui, midi) {
      // where a guitarist in this position would play it: in the box if it's there, else the nearest place on the neck
      const { inst, box } = ui;
      let best = null;
      for (let oct = 0; oct <= 2 && !best; oct++) {
        for (const shift of oct === 0 ? [0] : [-12 * oct, 12 * oct]) {
          const m = midi + shift;
          for (let st = 0; st < inst.strings; st++) for (let f = inst.minFret || 0; f <= Math.min(inst.frets, 22); f++) {
            if (inst.midiAt(st, f) !== m) continue;
            const d = f < box.lo ? box.lo - f : f > box.hi ? f - box.hi : 0;
            const sc = d * 3 + Math.abs(f - (box.lo + 2)) * 0.2 + (oct ? 5 : 0);
            if (!best || sc < best.sc) best = { s: st, f, sc };
          }
        }
      }
      return best;
    }
    function neckModel(ui) {
      const { inst, box, chart, prefs, s } = ui;
      const ctx = H.api.context.get();
      const ch = ui.currentChord || chart.at(0);
      const pal = paletteSet(ui, ch);
      const key = H.fe(s.tonic, SCALE_FROM_MODE[s.p.mode] || 'major');
      const notes = [];
      const seen = new Set();
      const add = (st, f, extra = {}) => {
        const id = `${st}:${f}`;
        if (seen.has(id)) return;
        seen.add(id);
        const midi = inst.midiAt(st, f), pc = mod(midi - chart.tonicPc, 12);
        const lit = ui.lit.has(id) || ui.taps.has(id);
        const isChord = ch.toneSet.has(pc);
        notes.push({ id, s: st, f, midi, kind: pc === 0 ? 'tonic' : extra.kind || 'note', shape: pc === 0 ? 'square' : undefined, dim: !isChord && !lit && !extra.kind ? true : undefined, label: prefs.labels === 'blank' ? '' : H.F(key.spell(midi).sp), sounding: lit || undefined, title: isChord ? `${H.F(key.spell(midi).sp)}, a chord tone now` : undefined });
      };
      for (let st = 0; st < inst.strings; st++) for (let f = box.lo; f <= box.hi; f++) { const pc = mod(inst.midiAt(st, f) - chart.tonicPc, 12); if (pal.has(pc) || ch.toneSet.has(pc)) add(st, f); }
      for (const id of [...ui.lit.keys(), ...ui.taps.keys()]) { const [st, f] = id.split(':').map(Number); add(st, f, { kind: 'note' }); }
      return { label: 'Notes to answer with', inst: { strings: inst.strings, tuning: inst.tuning, frets: Math.max(box.to + 1, 12), capo: inst.capo }, neck: { from: 0, to: Math.max(box.to + 1, 12) }, orientation: 'h', stringSpacing: ui.ss || undefined, leftHanded: ctx.hand === 'left', fretNumbers: 'physical', fretSpacing: prefs.spacing, stringNames: inst.openSpellings.map((p) => H.F(p)), notes, regions: [], links: [], steps: [], ribbons: [], badges: [], marks: [], annotations: [], rail: null, isolate: null, activeString: null, describe: (st, f) => `String ${inst.strings - st}, ${f ? `fret ${f}` : 'open'}` };
    }
    function tap(st, f) {
      const ui = S.ui; if (!ui) return;
      const midi = ui.inst.midiAt(st, f);
      try { H.api.audio.audition(midi, { src: 'press' }); } catch {}
      const id = `${st}:${f}`;
      ui.taps.set(id, (ui.taps.get(id) || 0) + 1);
      ui.board.update(ui.model());
      setTimeout(() => { const n = (ui.taps.get(id) || 1) - 1; if (n <= 0) ui.taps.delete(id); else ui.taps.set(id, n); if (ui.host.isConnected) ui.board.update(ui.model()); }, 360);
      // while the band plays, a tap in your turn is part of your phrase
      const R = S.run;
      if (R && R.map) {
        const beat = R.beatAt(H.Clock.heard());
        const turn = R.partner.turnAt(beat + 0.2);
        if (turn.owner === 'you') {
          const list = R.heard.get(turn.idx) || [];
          list.push({ beat: beat - turn.start, midi });
          R.heard.set(turn.idx, list);
          const n = { b: beat - turn.start, midi, turn: turn.idx };
          ui.userNotes.push(n);
          if (ui.stripTap) ui.stripTap(n); else drawStrip();
        }
      }
    }

    // ---------------------------------------------------------------- the exchange strip (call and answer v5)
    // One row of turns in time: its turn and yours side by side, each a card with its name on it, the bars inside
    // carrying their chords. Its notes are drawn as it plays them (a little piano roll: high notes high, long notes
    // long); your taps land in your card, and the idea's help is drawn where you would play it. A thin map of the whole
    // tune runs underneath: whose bars are whose, and where this exchange sits. The strip is rebuilt only when the
    // exchange moves on, a note arrives or the range must grow; lights, the bar and the playhead only change classes.
    const SG = { H: 144, chordY: 14, top: 22, bot: 112, mapY: 134, mapH: 5 };
    function stripWin(ui, s) {
      if (ui.win) return ui.win;
      const first = s.roles === 'answer' ? 'you' : 'partner', other = first === 'you' ? 'partner' : 'you', tb = s.turnBars * s.bpb;
      return { start: 0, beats: tb * 2, turns: [{ owner: first, start: 0, beats: tb, idx: 0 }, { owner: other, start: tb, beats: tb, idx: 1 }] };
    }
    function stripRange(ui, R, win) {
      const ms = [];
      if (R) {
        for (const n of R.drawn || []) if (n.b >= win.start - 0.01 && n.b < win.start + win.beats + 1.5) ms.push(n.midi);
        for (const t of win.turns) { const pl = R.plans && R.plans.get(t.idx); if (pl) for (const n of pl.notes) ms.push(n.midi); }
      }
      for (const n of ui.userNotes || []) if (win.turns.some((t) => t.idx === n.turn)) ms.push(n.midi);
      if (!ms.length) return [55, 79];
      const lo = Math.min(...ms), hi = Math.max(...ms), pad = Math.max(2, (12 - (hi - lo)) / 2);
      return [Math.floor(lo - pad), Math.ceil(hi + pad)];
    }
    function drawStrip() {
      const ui = S.ui; if (!ui || !ui.strip) return;
      const { strip, s } = ui;
      const R = S.run && H.st.run === S.run ? S.run : null;
      const W = Math.max(280, strip.clientWidth || 600), Hh = SG.H;
      const NS = 'http://www.w3.org/2000/svg';
      const E = (t, a = {}, txt) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) if (v != null) e.setAttribute(k, v); if (txt != null) e.textContent = txt; return e; };
      const svg = E('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'pa-strip-svg', width: '100%', height: Hh });
      const win = stripWin(ui, s);
      // each turn is a card; time runs inside a card with a little room at either end, so a note on the one never
      // sits on the card's edge (the playhead steps across the gap between cards)
      const gx = (b) => 1 + ((b - win.start) / win.beats) * (W - 2), GAP = 3, PAD = 8;
      const box = win.turns.map((t) => ({ t, x0: gx(t.start) + (t.start > win.start + 1e-6 ? GAP : 0), x1: gx(t.start + t.beats) - (t.start + t.beats < win.start + win.beats - 1e-6 ? GAP : 0) }));
      const boxOf = (b) => box.find((c) => b < c.t.start + c.t.beats - 1e-6) || box[box.length - 1];
      const x = (b) => { const c = b < win.start ? box[0] : boxOf(b); return c.x0 + PAD + ((b - c.t.start) / c.t.beats) * (c.x1 - c.x0 - 2 * PAD); };
      const bpb = s.bpb, nBars = ui.chart.bars.length;
      const names = ui.names || (ui.names = chordNames(window.IntervalBand, s));
      const range = stripRange(ui, R, win);
      const yOf = (m) => { const a = SG.top + 30, b = SG.bot - 12; return clamp(b - ((m - range[0]) / Math.max(8, range[1] - range[0])) * (b - a), a, b); };
      const nowIdx = R ? R.nowTurn : null;
      // the turns: whose space is whose, each with its name
      const turnEls = [];
      for (const { t, x0, x1 } of box) {
        const now = R && nowIdx === t.idx;
        const g = E('g', { class: `pa-turnc k-${t.owner}${now ? ' is-now' : ''}`, 'data-turn': t.idx });
        g.append(E('rect', { x: x0, y: SG.top, width: Math.max(0, x1 - x0), height: SG.bot - SG.top, rx: 10, class: 'pa-turn' }));
        g.append(E('text', { x: x0 + 10, y: SG.top + 17, class: 'pa-turn-t' }, t.owner === 'you' ? (s.roles === 'answer' && t === win.turns[0] ? 'You ask' : 'Your turn') : (s.roles === 'answer' ? 'It answers' : 'It plays')));
        svg.append(g); turnEls.push(g);
      }
      // bars (with their chords above) and beats (small ticks at the foot of each card)
      const chordEls = new Map();
      for (let b = Math.ceil(win.start); b <= win.start + win.beats + 1e-6; b++) {
        const isBar = mod(b, bpb) === 0, edge = b <= win.start + 1e-6 || b >= win.start + win.beats - 1e-6 || win.turns.some((t) => Math.abs(t.start - b) < 1e-6);
        if (isBar && !edge) svg.append(E('line', { x1: x(b), x2: x(b), y1: SG.top + 24, y2: SG.bot - 4, class: 'pa-bar' }));
        else if (!isBar) svg.append(E('line', { x1: x(b), x2: x(b), y1: SG.bot - 7, y2: SG.bot - 2, class: 'pa-beat' }));
        if (isBar && b < win.start + win.beats - 0.5) {
          const bar = mod(Math.floor(b / bpb), nBars);
          // a name wider than its bar ran into the next one on a phone (F♯m7♭5 into B7♭9): the half-diminished sign
          // first, then smaller type, down to 9.5 px
          let nm = names[bar] || ''; const room = x(b + bpb) - x(b) - 3, wide = (t) => t.length * 7.7;
          if (wide(nm) > room) nm = nm.replace('m7♭5', 'ø7').replace('m7b5', 'ø7');
          const tx = E('text', { x: x(b) - 2, y: SG.chordY, class: 'pa-chord', 'data-bar': bar, style: wide(nm) > room ? `font-size:${Math.max(9.5, (14.5 * room) / wide(nm)).toFixed(1)}px` : null }, nm);
          svg.append(tx); chordEls.set(Math.floor(b / bpb), tx);
        }
      }
      // band director v1: what the band does, in ink, in a lane under the cards (the band under the soloists): a fill
      // as a perforation along the card's foot, stop-time hits as notches in its top edge, a break as a shaded space
      // inside it (dashes belong to the idea's ghost notes), and a word in the lane for anything out of the ordinary
      if (R && R.director) {
        const D = R.director, laneY = SG.bot + 16;
        for (const { t, x0, x1 } of box) {
          let said = null;
          const word = (w, at) => { if (said) return; said = w; svg.append(E('text', { x: Math.max(x0 + 4, at), y: laneY, class: 'pa-band-t', 'data-room': Math.round(x1 - Math.max(x0 + 4, at) - 2) }, w)); };
          for (let a = Math.floor(t.start / bpb); a * bpb < t.start + t.beats - 1e-6; a++) {
            const B = D.bar(a), b0 = a * bpb;
            if (B.tacet) {
              const xa = x(b0) - (b0 <= t.start + 1e-6 ? PAD - 3 : 0), xb = Math.min(x(b0 + bpb), x1 - 4);
              svg.append(E('rect', { x: xa, y: SG.top + 25, width: Math.max(4, xb - xa), height: SG.bot - SG.top - 31, rx: 7, class: 'pa-break' }));
              word('break', xa);
            }
            if (B.stop) {
              for (const h of B.stop.hits) { const hx = x(b0 + h); svg.append(E('path', { d: `M${hx - 4} ${SG.top + 1} L${hx + 4} ${SG.top + 1} L${hx} ${SG.top + 7} Z`, class: 'pa-hit' })); }
              word('stop-time', x(b0));
            }
            if (B.fill && B.fill.beats >= 1) {
              const fx0 = x(b0 + bpb - B.fill.beats), fx1 = Math.min(x(b0 + bpb), x1 - 6);
              svg.append(E('line', { x1: fx0, x2: fx1, y1: SG.bot + 4, y2: SG.bot + 4, class: 'pa-fillmark' }));
            }
            if (B.mute && B.mute.bass && !B.mute.drums) word('just drums', x(b0));
            else if (B.mute && (B.mute.keys || B.mute.drums)) word('band drops down', x(b0));
          }
        }
      }
      // what it played: drawn as it plays (lit while it sounds)
      const notesG = E('g', { class: 'pa-notes' });
      svg.append(notesG);
      const key = H.fe(s.tonic, SCALE_FROM_MODE[s.p.mode] || 'major');
      const els = new Map();
      ui.stripNote = (n) => {
        if (n.b < win.start - 0.01 || n.b > win.start + win.beats + 1.2) return true;
        if (n.midi < range[0] || n.midi > range[1]) return false;
        const c = boxOf(n.b), x0 = x(n.b), end = Math.min(x(Math.min(n.b + n.len, c.t.start + c.t.beats)), c.x1 - 4), w = Math.max(6, end - x0 - 1.5), y = yOf(n.midi), h = n.tiny ? 7 : 11;
        const g = E('g', { class: `pa-n${mod(n.midi - ui.chart.tonicPc, 12) === 0 ? ' is-root' : ''}${n.lit ? ' is-on' : ''}${n.tiny ? ' is-tiny' : ''}` });
        g.append(E('rect', { x: x0, y: y - h / 2, width: n.tiny ? 4 : w, height: h, rx: 3 }));
        const nm = H.F(key.spell(n.midi).sp);
        if (!n.tiny && w >= 24) g.append(E('text', { x: x0 + w / 2, y: y + 3.8, 'text-anchor': 'middle' }, nm));
        else if (n.last && !n.tiny) g.append(E('text', { x: x0 + w + 4, y: y + 4, class: 'pa-n-out' }, nm));
        notesG.append(g); els.set(n, g);
        return true;
      };
      let fits = true;
      if (R) for (const n of R.drawn) fits = ui.stripNote(n) && fits;
      // your card: the idea's help (while it is your turn), then your taps
      const you = win.turns.find((t) => t.owner === 'you');
      const nowYou = R && win.turns.some((t) => t.owner === 'you' && t.idx === nowIdx);
      if (you && ui.scaffold && R && R.lastPlan && s.roles !== 'answer' && nowYou) scaffold(svg, E, ui, you, x, yOf, R.lastPlan);
      const tapsG = E('g', { class: 'pa-taps' });
      svg.append(tapsG);
      ui.stripTap = (n) => {
        const t = win.turns.find((q) => q.owner === 'you' && q.idx === n.turn); if (!t) return;
        if (n.midi < range[0] || n.midi > range[1]) { if (!n.redrawn) { n.redrawn = true; drawStrip(); } return; } // the range grows to take it
        tapsG.append(E('rect', { x: x(t.start + Math.min(n.b, t.beats - 0.01)), y: yOf(n.midi) - 5.5, width: 7, height: 11, rx: 3, class: `pa-tap${mod(n.midi - ui.chart.tonicPc, 12) === 0 ? ' is-root' : ''}` }));
      };
      for (const n of ui.userNotes || []) ui.stripTap(n);
      // the whole tune, thin: whose bars are whose, this exchange's bars darker, the bar playing marked
      const mapG = E('g', { class: 'pa-map', 'aria-hidden': 'true' });
      const cyc = nBars * bpb, c0 = Math.floor(win.start / cyc) * cyc, segW = (W - 2) / nBars;
      const ownerAt = (beat) => (R && R.partner ? R.partner.turnAt(beat + 0.01).owner : (Math.floor(beat / (s.turnBars * bpb)) % 2 === 0) === (s.roles !== 'answer') ? 'partner' : 'you');
      const mapEls = [];
      for (let i = 0; i < nBars; i++) {
        const bBeat = c0 + i * bpb, inWin = bBeat >= win.start - 1e-6 && bBeat < win.start + win.beats - 1e-6;
        const r = E('rect', { x: 1 + i * segW + 1, y: SG.mapY, width: Math.max(2, segW - 2), height: SG.mapH, rx: 2.5, class: `pa-map-b k-${ownerAt(bBeat)}${inWin ? ' is-win' : ''}` });
        mapG.append(r); mapEls.push(r);
      }
      svg.append(mapG);
      // playhead
      const ph = E('line', { x1: -10, x2: -10, y1: SG.top - 3, y2: SG.bot + 3, class: 'pa-head', visibility: R ? null : 'hidden' });
      svg.append(ph);
      Object.assign(ui, { head: ph, x, stripEls: els, stripChords: chordEls, stripMap: mapEls, stripTurns: turnEls, stripBar: null, stripSeen: new WeakSet(R ? R.drawn : []) });
      strip.replaceChildren(svg);
      // a word that would crowd the card's name is left out (measured once the strip is on the page)
      for (const tx of svg.querySelectorAll('text[data-room]')) { try { if (tx.getComputedTextLength() > +tx.dataset.room) tx.remove(); } catch {} }
      if (ui.lastBarAbs != null) markStripBar(ui, ui.lastBarAbs);
    }
    /** The bar playing: its chord name in ink, its cell on the map marked. Classes only. */
    function markStripBar(ui, barAbs) {
      if (!ui || !ui.stripChords) return;
      ui.lastBarAbs = barAbs;
      if (ui.stripBar === barAbs) return;
      ui.stripBar = barAbs;
      for (const [b, el] of ui.stripChords) el.classList.toggle('is-now', b === barAbs);
      const n = ui.stripMap ? ui.stripMap.length : 0;
      if (n) ui.stripMap.forEach((r, i) => r.classList.toggle('is-now', i === mod(barAbs, n)));
    }
    /** Its notes as the run adds them: new ones are drawn into the strip; a note out of range redraws it. */
    function stripCatchUp(ui, R) {
      if (!ui || !ui.stripEls || !ui.stripNote) return;
      // the notes the run added since the last look: the newest are last, so walk back to the first one seen
      let i = R.drawn.length;
      while (i > 0 && !ui.stripSeen.has(R.drawn[i - 1])) i--;
      for (; i < R.drawn.length; i++) {
        const n = R.drawn[i];
        ui.stripSeen.add(n);
        if (!ui.stripNote(n)) { drawStrip(); return; }
      }
    }
    /** Lights: a class on the note that sounds, nothing rebuilt. */
    function stripLights(ui, R) {
      if (!ui || !ui.stripEls) return;
      for (const [d, g] of ui.stripEls) g.classList.toggle('is-on', !!d.lit);
    }
    /** Help for the idea in your card: its rhythm to copy, home to end on, where it stopped. Drawn at note size. */
    function scaffold(svg, E, ui, you, x, yOf, plan) {
      const kind = ui.scaffold;
      const notes = plan.notes;
      if (!notes.length) return;
      const key = H.fe(ui.s.tonic, SCALE_FROM_MODE[ui.s.p.mode] || 'major');
      const mid = (SG.top + SG.bot) / 2 + 8, x1 = x(you.start + you.beats - 0.001) + 5;
      const note = (cx, w, cy, cls = 'pa-ghost') => svg.append(E('rect', { x: cx, y: cy - 5.5, width: w, height: 11, rx: 3, class: cls }));
      const word = (tx, ty, t, cls = 'pa-ghost-t') => svg.append(E('text', { x: tx, y: ty, class: cls }, t));
      // the idea's word, at the right of the card's name row, when the card has room for it
      const say = (t) => { word(x1 - 8, SG.top + 17, t); svg.lastChild.setAttribute('text-anchor', 'end'); svg.lastChild.dataset.room = Math.round(x1 - (x(you.start) - 8) - 92); };
      if (kind === 'rhythm' || kind === 'half') {
        const src = kind === 'half' ? notes.slice(0, Math.ceil(notes.length / 2)) : notes;
        for (const n of src) if (n.b < you.beats) note(x(you.start + n.b), Math.max(6, x(you.start + Math.min(n.b + Math.min(n.len, 1.5), you.beats - 0.01)) - x(you.start + n.b) - 1.5), mid);
        say(kind === 'half' ? 'half its rhythm' : 'its rhythm');
      } else if (kind === 'home') {
        const nm = H.F(key.spell(ui.chart.tonicPc + 60).sp), cx = x1 - 30;
        svg.append(E('rect', { x: cx, y: mid - 11, width: 22, height: 22, rx: 5, class: 'pa-ghost is-root' }));
        word(cx + 11, mid + 5, nm, 'pa-ghost-t is-root');
        svg.lastChild.setAttribute('text-anchor', 'middle');
        say('end on home');
      } else if (kind === 'start') {
        const L = notes[notes.length - 1];
        note(x(you.start) + 8, 26, yOf(L.midi));
        word(x(you.start) + 21, yOf(L.midi) + 4, H.F(key.spell(L.midi).sp), 'pa-ghost-t is-in');
        svg.lastChild.setAttribute('text-anchor', 'middle');
        say('start here');
      } else if (kind === 'long') {
        note(x(you.start) + 8, x(you.start + you.beats * 0.75) - x(you.start) - 8, mid);
        say('hold a note');
      } else if (kind === 'less' || kind === 'two') {
        say(kind === 'two' ? 'two notes' : `fewer than ${notes.length}`);
      } else if (kind === 'up') {
        say('higher ↑');
      }
    }

    // ---------------------------------------------------------------- the run
    function levelOf() { const prefs = H.api.context.prefs ? H.api.context.prefs() : {}; return (mem().vol ?? 0.95) * ((prefs.volume ?? 0.8) / 0.8) * (prefs.sound === false ? 0 : 1); }
    function restartIfPlaying() { if (S.run && H.st.run === S.run) { const keep = S.run; H.stopAll(); if (keep) setTimeout(() => start(), 60); } }
    function applyLive() {
      const R = S.run; if (!R) return;
      const s = settings();
      Object.assign(R.partner.cfg.set, { complexity: s.complexity, busy: s.busy, register: s.register, dynamics: s.dyn, feel: s.feel, swing: s.swing, fresh: !!mem().fresh, lazy: s.p.style === 'neosoul' || s.p.style === 'lofi' });
      // the band's next chorus takes the new setting (the one playing is already planned)
      if (R.director) R.director.mode = s.band;
    }
    async function start() {
      H.stopAll();
      H.Clock.unlock();
      const B = window.IntervalBand;
      const ui = S.ui;
      if (!B) { ui.status.textContent = 'The band engine isn’t available in this browser.'; return; }
      const s = settings();
      const prefsNow = H.api.context.prefs ? H.api.context.prefs() : {};
      const bandVol = prefsNow.volume ?? 0.8;
      const run = { kind: 'answer', s, heard: new Map(), drawn: [], plans: new Map(), stop() { clearInterval(this.poll); this.dead = true; try { Voices.stop(); } catch {} try { const B2 = window.IntervalBand; if (B2) B2.stop(); } catch {} setTimeout(() => { if (!S.run || S.run.dead) try { Voices.unrouteBand(); } catch {} }, 120); } };
      S.run = run; H.st.run = run;
      const current = () => !run.dead && S.run === run;
      render(H);
      const u = S.ui; run.ui = u;
      setTimeout(() => { if (S.ui === u) { fitNeck(u); revealStage(u); } }, 90);
      u.userNotes = [];
      u.status.textContent = `Getting the ${Brain.INSTRUMENTS[s.inst].name.toLowerCase()} ready…`;
      // the band: the tune's own style, the guitar left to you, the keys out of the partner's way
      const style = s.style;
      const pl = B.lineup ? B.lineup(style, B.prefs.players) : B.prefs.players;
      const I = Brain.INSTRUMENTS[s.inst];
      const players = { drums: { ...pl.drums, on: true }, bass: { ...pl.bass, on: true }, gtr: { ...pl.gtr, on: true, part: 'none' }, keys: { ...pl.keys, on: true, vol: Math.min(pl.keys.vol ?? 0.65, 0.55) } };
      // the band's synth keeps its arpeggio, stabs or pad under the partner, but leaves the lines to the call and answer
      if (pl.synth) {
        const sp = pl.synth.part || (B.defaultBand ? B.defaultBand(style).synth.part : 'pad');
        players.synth = { ...pl.synth, on: !!pl.synth.on && !['lead', 'answer', 'riff'].includes(sp), vol: Math.min(pl.synth.vol ?? 0.6, 0.5) };
      }
      if (I.fam === 'keys' && ['piano', 'ep', 'organ'].includes(players.keys.voice)) players.keys.voice = s.inst === 'piano' ? 'ep' : 'pad';
      if (s.inst === 'strings' && players.keys.voice === 'strings') players.keys.voice = 'pad';
      try {
        B.unlock && B.unlock();
        await B.transport.ensure();
        if (!current()) return;
        const ctx = B.transport.ctx;
        Voices.attach(ctx);
        Voices.resume();
        Voices.setLevel(levelOf());
        const P = Brain.PERSONAS[s.persona];
        Voices.setFx({ reverb: { ambient: 0.36, classical: 0.25, latin: 0.22, soul: 0.22 }[s.persona] ?? 0.18, delay: P.delay || 0, tempo: s.tempo });
        run.voice = await Voices.voice(s.inst, { tone: s.tone, style: Brain.GS_STYLE[s.persona], dstyle: Brain.GSD_STYLE[s.persona] });
        if (!current()) return;
        // real phrases v1: the phrase library, before the count-in ends (never held up for long)
        if (run.voice.gsReady) await Promise.race([run.voice.gsReady.catch(() => false), new Promise((r) => setTimeout(r, 4500))]);
        if (!current()) return;
        Voices.fader(s.tone || s.inst);
        // lead guitar v4: the recordings for this hand position, before the count-in ends (never held up for long)
        try { const U0 = S.ui; if (U0 && U0.box) await Promise.race([Voices.aim(run.voice, U0.box.lo, U0.box.hi), new Promise((r) => setTimeout(r, 3500))]); } catch (e) {}
        // stopped while the voice loaded: Stop has already unrouted the band, so never route it afterwards (12 Dec audit)
        if (!current()) return;
        Voices.routeBand(B.transport.outputGate || B.transport.node, 0.9);
        if (s.inst === 'organ') Voices.organSpeed(run.voice, false, ctx.currentTime);
      } catch (e) {
        console.warn('Interval: the partner could not start', e);
        if (current()) { H.stopAll(); render(H); S.ui.status.textContent = 'The partner couldn’t start. Check your connection, then press Start again.'; }
        return;
      }
      // unroute only when no newer run owns the band (the same guard Stop uses)
      if (run.dead) { if (!S.run || S.run.dead) try { Voices.unrouteBand(); } catch {} return; }
      // the partner and the band's director, made before the band starts: the band reads the director's plan pass by
      // pass, the partner reads it turn by turn
      const per = Brain.PERSONAS[s.persona];
      const set = { complexity: s.complexity, busy: s.busy, register: s.register, dynamics: s.dyn, feel: s.feel, swing: s.swing, fresh: !!mem().fresh, lazy: s.style === 'neosoul' || s.style === 'lofi' };
      const partner = Brain.Partner({ chart: u.chart, per, inst: I, set, roles: s.roles, turnBars: s.turnBars, build: s.build && s.roles === 'trade', tempo: s.tempo, bandStyle: s.st, seed: (Date.now() & 0xfffff) + 7 });
      const director = Brain.Director({ chart: u.chart, style, turnAt: partner.turnAt, mode: s.band, seed: (Date.now() & 0xffff) + 11, intro: true, tempo: s.tempo, bandStyle: s.st });
      partner.cfg.director = director;
      run.partner = partner; run.director = director; run.tempo = s.tempo;
      try {
        // The partner has already planned its response to these exact chords.
        await B.playLoop({ tonic: s.tonic, scale: s.p.mode === 'phrygianDominant' ? s.p.mode : SCALE_FROM_MODE[s.p.mode] || 'major', /* trust 2 A2: the band plays the mode itself */ tempo: s.tempo, meter: { n: +s.meter.split('/')[0], d: +s.meter.split('/')[1] }, bars: tokensOf(s.p), spice: 0, countIn: true, title: 'Call and answer', style, players, beatId: null, director: (k) => director.cycle(k) });
      } catch (e) { console.warn('Interval: the band could not start', e); if (current()) { H.stopAll(); render(H); S.ui.status.textContent = 'The band couldn’t start. Check your connection, then press Start again.'; } return; }
      // Stop already cancelled this run's play token and scheduled unroute.
      // The shared transport may now belong to a new run or to Jam.
      if (!current()) return;
      // one room v1: the lead plays in the room this band is in
      try { const sg = B.transport.song; if (sg) Voices.setRoom(sg.reverb, sg.room); } catch (e) {}
      H.Clock.mode = 'band';
      H.adopt('Call and answer', { tempo: s.tempo, beats: s.pulses, groups: s.groups || undefined });
      S.exchangesDone = 0; S.roundCredited = false;
      if (mem().liveInput === 'mic' || mem().liveInput === 'midi') {
        connectLiveInput(mem().liveInput).catch(() => {});
      }
      requestAnimationFrame(() => { if (S.run === run && run.ui) revealStage(run.ui); }); // the dock now covers the foot of the page
      const tr = B.transport;
      const chart = u.chart;
      // the band's clock, in beats from the first downbeat after the count-in
      // trust 2 A2: the band counts in its own beats (7/8: eighths); the partner in quarter notes (or dotted quarters)
      run.map = () => {
        const arr = tr.arr; if (!arr) return null;
        const nLoop = (arr.bars || chart.bars.length) * arr.beatsPerBar;
        return { spb: arr.secPerBeat / s.k, t0: tr.startFrame / tr.sr + (arr.countIn || 0), b0: tr.cycle * nLoop * s.k };
      };
      run.timeOf = (beat) => { const m = run.map(); return m ? m.t0 + (beat - m.b0) * m.spb : 0; };
      run.beatAt = (t) => { const m = run.map(); return m ? (t - m.t0) / m.spb + m.b0 : 0; };
      const look = 0.3;
      const schedule = () => {
        if (run.dead || !tr.playing || !tr.arr) return;
        const m = run.map(); if (!m) return;
        const now = tr.ctx.currentTime, nowB = (now - m.t0) / m.spb + m.b0;
        if (nowB < -1.2) return;
        // plan the partner's next turn just before it starts (so it can hear your whole turn)
        const ahead = Math.max(0, nowB + (look + 0.08) / m.spb);
        {
          const t = partner.turnAt(ahead);
          if (t.owner === 'partner' && !run.plans.has(t.idx)) {
            const pt = partner.turnAt(t.start - 0.01);
            // what you played feeds the band's next chorus
            if (pt.owner === 'you' && t.start > 0) director.observe(pt.idx, (run.heard.get(pt.idx) || []).length, pt.beats);
            const user = pt.owner === 'you' && t.start > 0 ? partner.hear(run.heard.get(pt.idx) || [], pt) : null;
            const plan = partner.plan(t, user);
            plan.turn = t; plan.next = 0;
            // real phrases v1: the plan played with real players' phrases, where the voice has them
            if (run.voice && run.voice.gsL) Voices.realizeTurn(run.voice, plan, { chart: u.chart, turn: t, tempo: s.tempo, timeOf: (ab) => m.t0 + (ab - m.b0) * m.spb });
            run.plans.set(t.idx, plan);
            run.lastPlan = plan;
            if (s.inst === 'organ') Voices.organSpeed(run.voice, partner.intensity > 0.78, now + 0.2);
          }
        }
        // send notes that fall inside the lookahead
        for (const plan of run.plans.values()) {
          while (plan.next < plan.notes.length) {
            const n = plan.notes[plan.next];
            const T = m.t0 + (plan.turn.start + n.warpB - m.b0) * m.spb + n.dt;
            if (T > now + look) break;
            plan.next++;
            if (T < now - 0.02) continue;
            const v = Voices.fromPlan(n, T, m.spb);
            // lead guitar v5: a note the next one hammers on from, pulls off or slides out of must outlast its own length
            { const nx = plan.notes[plan.next]; if (nx && nx.orn && nx.orn.legato) v.carry = true; }
            // lead guitar v4: the note sounds on the string and fret the neck lights for it
            try { const U1 = S.ui, mk = Math.round(n.midi), c1 = U1 && U1.box ? cellFor(U1, mk) : null; if (c1 && U1.inst.midiAt(c1.s, c1.f) === mk) v.fret = c1.f; } catch (e) {}
            Voices.play(run.voice, v, T);
            try { if (window.IntervalBand && window.IntervalBand.setSoloist) window.IntervalBand.setSoloist(0.65); } catch (e) {}
            run.drawn.push({ b: plan.turn.start + n.b, len: n.len, midi: n.midi, T, end: T + v.len, plan, lit: false, last: plan.next === plan.notes.length });
            // grace and ornament notes light too
            if (v.grace) run.drawn.push({ b: plan.turn.start + n.b - 0.1, len: 0.1, midi: v.grace.midi, T: T - v.grace.ahead, end: T, plan, lit: false, tiny: true });
          }
        }
        if (run.drawn.length > 300) run.drawn.splice(0, run.drawn.length - 300);
        for (const [k, p] of run.plans) if (p.turn.start + p.turn.beats + 4 < nowB) run.plans.delete(k);
      };
      // band watch v1. Owner, 1 Dec: "there was no backing track" (Minor ii–V–i, jazz swing) while the run went on; it
      // would not reproduce here (a dozen ways of starting, restarting, leaving and tapping, the band metered each time).
      // So the run now listens for its band: if nothing reaches the mix for two bars and a second while the band is
      // meant to be playing, it says where the sound stopped (the engine, or the way from it to the mix), tries the
      // repair for that, and keeps a note (localStorage interval.diag, the last eight) so the next report has a cause.
      const watch = { quiet: 0, n: 0, heals: 0, said: false };
      const bandWatch = () => {
        const m = run.map(); if (!m || !tr.playing || run.dead) return;
        const nowB = (tr.ctx.currentTime - m.t0) / m.spb + m.b0;
        if (nowB < s.bpb * 2 || (prefsNow.volume ?? 0.8) === 0) return;
        const lv = Voices.bandLevels(); if (!lv) return;
        let d = null; try { d = director.at(nowB).plan; } catch (e) {}
        if (lv[1] > -70 || (d && (d.tacet || d.stop))) { watch.quiet = 0; return; }
        const clock = performance.now() / 1000;
        if (!watch.quiet) { watch.quiet = clock; return; }
        if (clock - watch.quiet < Math.max(4, 2 * s.bpb * m.spb + 1)) return;
        watch.quiet = 0;
        const why = lv[0] !== lv[0] || lv[1] !== lv[1] ? 'nan' : lv[0] > -70 ? 'route' : 'engine';
        const note = { at: new Date().toISOString(), why, lv: lv.map((v) => (v === v ? Math.round(v) : 'NaN')), tune: s.p.id, style, key: tonicPcOf(s.tonic), tempo: s.tempo, inst: s.inst, ctx: tr.ctx.state, sr: tr.ctx.sampleRate, engine: tr.fallback ? 'main' : 'worklet', status: tr.status, cycle: tr.cycle, heals: watch.heals };
        try { const k = 'interval.diag', L = JSON.parse(IntervalStore.get(k) || '[]'); L.push(note); IntervalStore.set(k, JSON.stringify(L.slice(-8))); } catch (e) {}
        try { console.warn('[interval] the band went quiet: ' + JSON.stringify(note)); } catch (e) {}
        run.bandQuiet = note;
        if (watch.heals++ < 2) {
          // the way to the mix: straight to the output instead; the engine: its song sent again
          if (why !== 'engine') Voices.unrouteBand();
          if (why !== 'route') try { B.updateLoop({}); } catch (e) {}
        } else if (!watch.said && run.ui && run.ui.status) {
          watch.said = true;
          run.quietSaid = `The band has gone quiet (${why === 'engine' ? 'its engine stopped sounding' : why === 'nan' ? 'a bad sample' : 'its way to the mix'}). Stop and start to bring it back.`;
          run.ui.status.textContent = run.quietSaid;
        }
      };
      run.poll = setInterval(() => { schedule(); if (++watch.n % 10 === 0) bandWatch(); }, 25);
      schedule();
      // ---- the screen follows what you hear
      let lastTurn = -1, lastBar = -1, litKey = '';
      H.frame(() => {
        if (run.dead) return;
        if (!tr.playing) { H.stopAll(); render(H); return; }
        const ui = run.ui;
        const t = H.Clock.heard();
        const m = run.map(); if (!m) return;
        const beat = (t - m.t0) / m.spb + m.b0;
        if (beat < 0) {
          const k = beat + s.bpb >= 0 ? pulseOf(s, beat + s.bpb) : -1;
          ui.status.textContent = k >= 0 ? `${s.pulses - k}…` : 'Count-in…';
          H.lightPips(ui.pp, k);
          return;
        }
        const turn = partner.turnAt(beat);
        const bInBar = pulseOf(s, mod(beat, s.bpb));
        H.lightPips(ui.pp, bInBar);
        H.dockBeat(bInBar, turn.owner === 'you' ? 'Your turn' : 'It plays');
        // the bar on the chart
        const bar = mod(Math.floor(beat / s.bpb), chart.bars.length);
        if (bar !== lastBar) {
          lastBar = bar;
          // the chart rail shows only on a phone on its side; elsewhere the strip carries the chords
          if (ui.chartEl.offsetParent) {
            ui.chartEl.querySelectorAll('li').forEach((li, i) => { li.classList.toggle('is-now', i === bar); li.classList.toggle('is-you', partner.turnAt(beat - mod(beat, s.bpb) + (i - bar) * s.bpb).owner === 'you'); });
            chartFollow(ui.chartEl, bar);
          }
          ui.currentChord = chart.at(beat);
          markStripBar(ui, Math.floor(beat / s.bpb));
          litKey = '';
        }
        if (turn.idx !== lastTurn) {
          lastTurn = turn.idx;
          run.nowTurn = turn.idx;
          ui.phaseEl.dataset.on = turn.owner === 'you' ? 'answer' : 'call';
          // a new exchange: the strip shows this turn and the next (or the last two in "You ask")
          const first = s.roles === 'answer' ? (turn.owner === 'you' ? turn : partner.turnAt(turn.start - 0.01)) : (turn.owner === 'partner' ? turn : partner.turnAt(turn.start - 0.01));
          const second = partner.turnAt(first.start + first.beats + 0.01);
          ui.win = { start: first.start, beats: first.beats + second.beats, turns: [first, second] };
          const bandNow = bandLine(run.director, turn);
          if (turn.owner === 'you') {
            const plan = run.plans.get(turn.idx - 1) || run.lastPlan;
            paintSaid(ui, plan, s);
            ui.status.textContent = run.quietSaid || (bandNow ? bandNow.you : s.roles === 'answer' ? 'Your turn: ask it something.' : s.roles === 'trade' ? 'Your turn.' : 'Your turn: answer it.');
          } else {
            if (turn.idx >= 2) {
              S.exchangesDone = Math.max(S.exchangesDone || 0, Math.floor(turn.idx / 2));
              if (S.exchangesDone >= 4 && !S.roundCredited) {
                S.roundCredited = true;
                try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: { engine: 'px', id: 'play.answer', got: 4, of: 4 } })); } catch (e) {}
              }
              const fb = ui.promptEl && ui.promptEl.querySelector('[data-k="pa-finish-round"]');
              if (!fb && S.exchangesDone === 1 && ui.promptEl) {
                const top = ui.promptEl.querySelector('.pa-idea-top');
                if (top) top.appendChild(H.W({ k: 'pa-finish-round', label: 'Finish round', icon: 'check', kind: 'is-primary is-small', onClick: () => { S.roundCredited = true; if (S.run && H.st.run === S.run) H.stopAll(); try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: { engine: 'px', id: 'play.answer', got: Math.min(4, Math.max(1, S.exchangesDone)), of: 4 } })); } catch (e) {} rerender(); } }));
              } else if (fb) {
                const sp = fb.querySelector('.iv-btn-t') || fb;
                sp.textContent = S.roundCredited ? 'Round recorded ✓' : `Finish round (${S.exchangesDone} turns)`;
              }
            }
            ui.status.textContent = run.quietSaid || (bandNow ? bandNow.it : s.roles === 'answer' ? 'It answers…' : 'Listen…');
            if (!mem().pin && turn.idx > 2 && turn.idx % 4 === 0) { mem().prompt = (mem().prompt || 0) + 1; save(); ui.paintPrompt(); }
          }
          drawStrip();
        }
        // lights: the partner's notes as they reach your ears
        let changed = false;
        const on = [];
        for (const d of run.drawn) {
          const isOn = t >= d.T && t < Math.max(d.T + 0.09, d.end - 0.02);
          if (isOn !== d.lit) { d.lit = isOn; changed = true; }
          if (isOn) on.push(d.midi);
        }
        const key = on.join(',');
        if (key !== litKey) {
          litKey = key;
          ui.lit.clear();
          for (const m2 of on) { const c = cellFor(ui, m2); if (c) ui.lit.set(`${c.s}:${c.f}`, 1); }
          ui.board.update(ui.model());
        }
        // call and answer v5: the strip is not rebuilt for a light; new notes are added, lights are classes
        stripCatchUp(ui, run);
        if (changed) stripLights(ui, run);
        if (ui.head && ui.win && ui.x) { const px = ui.x(beat).toFixed(1); if (px !== ui.headX) { ui.headX = px; ui.head.setAttribute('x1', px); ui.head.setAttribute('x2', px); } }
      });
    }
    function stop() {
      try { if (window.IntervalListen) window.IntervalListen.stop(); } catch {}
      try { if (window.IntervalBand && window.IntervalBand.setSoloist) window.IntervalBand.setSoloist(0); } catch {}
      if (S.run) { try { S.run.stop(); } catch {} }
    }
    /** Partner v6 + FB4: lazy-load listen-worklet.js and pipe live guitar/bass/horn mic or Web MIDI into Call & Answer, Fretboard, or Practice. */
    async function connectLiveInput(mode = 'mic', extHandler = null) {
      if (mode === 'off' || mode === false) {
        try { if (window.IntervalListen) window.IntervalListen.stop(); } catch (_) {}
        return false;
      }
      if (!window.IntervalListen) {
        await new Promise((res) => {
          const sc = document.createElement('script');
          sc.src = new URL('listen-worklet.js', document.baseURI).href;
          sc.onload = sc.onerror = res;
          document.head.appendChild(sc);
        });
      }
      if (!window.IntervalListen) return false;
      const onEv = (ev) => {
        if (typeof extHandler === 'function') {
          try { extHandler(ev); } catch (_) {}
        }
        const R = S.run;
        if (!R || R.dead || !R.beatAt) return;
        if (ev.type === 'frame' && ev.rms != null) {
          try { if (window.IntervalBand && window.IntervalBand.setSoloist) window.IntervalBand.setSoloist(Math.min(1, ev.rms * 6.5)); } catch (e) {}
          return;
        }
        if (ev.type === 'noteOn' || ev.type === 'noteOff') {
          try {
            if (window.IntervalBand && window.IntervalBand.setSoloist) {
              if (ev.type === 'noteOn') window.IntervalBand.setSoloist(Math.min(1, Math.max(0.35, (ev.vel || 0.7) * 0.9)));
              else window.IntervalBand.setSoloist(0);
            }
          } catch (e) {}
          const beat = R.beatAt(H.Clock.heard());
          const turn = R.partner ? R.partner.turnAt(beat) : null;
          if (!turn || turn.owner !== 'you') return;
          const list = R.heard.get(turn.idx) || [];
          if (ev.type === 'noteOn') {
            list.push({ beat: beat - turn.start, midi: ev.midi, vel: ev.vel, bendSemis: 0 });
            R.heard.set(turn.idx, list);
          } else if (ev.type === 'noteOff' && list.length && ev.bendSemis) {
            list[list.length - 1].bendSemis = ev.bendSemis;
          }
        }
      };
      const ctx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx;
      if (window.IntervalListen.connect) return window.IntervalListen.connect(mode, ctx, onEv);
      if (mode === 'midi') return window.IntervalListen.startMidi(onEv);
      return ctx ? window.IntervalListen.startMic(ctx, onEv, new URL('listen-worklet.js', document.baseURI).href) : false;
    }

    const CSS = `/* Interval · Call and answer (partner) */
.pa-stage { padding-top: clamp(12px, 3vw, 18px); }
/* call and answer v5: the tune and Start on one row; the exchange, the idea, the neck; what it said under the neck */
.pa-tunetop { display: flex; flex-wrap: nowrap; gap: 8px; align-items: stretch; }
.pa-tunetop > .px-ans-live { display: flex; margin: 0; flex: none; align-items: stretch; }
.pa-tunetop .px-ans-meter { display: none; }
.pa-tunetop .px-go { min-width: 0; min-height: 0; height: auto; padding: 0 18px; font-size: 16px; border-radius: 12px; }
.iv.has-dock .pa-stage.is-playing .pa-tunetop > .px-ans-live { display: none; }
.pa-tunebtn .iv-kicker { display: none; }
.pa-tunebtn { display: grid; grid-template-columns: 1fr auto; column-gap: 8px; align-items: center; text-align: left; flex: 1 1 auto; min-width: 0; min-height: 52px; padding: 6px 10px 6px 12px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--fw-key, var(--iv-surface)); color: var(--iv-ink); cursor: pointer; box-shadow: 0 1px 0 var(--iv-rule); font: inherit; }
.pa-tunebtn .iv-kicker, .pa-tunebtn strong, .pa-tunebtn small { grid-column: 1; min-width: 0; }
.pa-tunebtn strong { font-family: var(--iv-serif); font-size: clamp(16.5px, 4.6vw, 20px); font-weight: 500; line-height: 1.2; letter-spacing: -.01em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pa-tunebtn small { font-family: var(--fw-mono); font-size: 11.5px; color: var(--iv-ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pa-tunebtn > svg, .pa-tunebtn > .iv-ico { grid-column: 2; grid-row: 1 / span 3; color: var(--iv-ink-3); }
.pa-tunebtn:focus-visible { outline: 2px solid var(--iv-focus); outline-offset: 2px; }
.pa-keyrow { display: flex; gap: 4px 14px; align-items: center; flex: 0 1 auto; flex-wrap: nowrap; }
.pa-keyrow .px-opt { display: flex; flex-direction: column; align-items: flex-start; gap: 0; flex-wrap: nowrap; }
.pa-keyrow .px-stepper { margin-left: -8px; }
.pa-keyrow .iv-label { font-size: 11px; }
.pa-keyrow .px-step-v { min-width: 44px; font-size: 13px; }
.pa-keyrow .px-step-v b { font-size: 17px; }
.pa-keyrow .px-stepper .iv-btn { min-width: 40px; min-height: 40px; padding: 0; }
.pa-chart { list-style: none; margin: 10px 0 8px; padding: 0 0 2px; display: none; gap: 4px; overflow-x: auto; scrollbar-width: none; }
.pa-chart::-webkit-scrollbar { display: none; }
.pa-chart li { flex: 1 0 44px; min-width: 44px; display: flex; flex-direction: column; gap: 0; padding: 3px 6px 4px; border-radius: 8px; background: var(--iv-sunken); box-shadow: inset 0 1px 1px var(--fw-off, rgba(0, 0, 0, .06)); transition: background 140ms ease, box-shadow 140ms ease; }
.pa-chart-n { font-family: var(--fw-mono); font-size: 9.5px; color: var(--iv-ink-3); line-height: 1.2; }
.pa-chart b { font-family: var(--iv-serif); font-size: 14.5px; font-weight: 500; color: var(--iv-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pa-chart li.is-you { background: color-mix(in srgb, var(--fw-live, var(--iv-a)) 14%, var(--iv-sunken)); }
.pa-chart li.is-now { background: var(--iv-surface); box-shadow: 0 0 0 1.5px var(--iv-ink), var(--iv-shadow); }
.pa-picker { margin-top: 10px; }
.pa-search { width: 100%; min-height: 44px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--iv-line); background: var(--iv-surface); color: var(--iv-ink); font: inherit; margin: 0 0 10px; box-sizing: border-box; }
.pa-strip { margin: 12px 0 0; min-height: 144px; }
.pa-strip-svg { display: block; overflow: visible; }
.pa-turn { fill: var(--iv-sunken); stroke: var(--iv-rule); stroke-width: 1; }
.pa-turnc.k-you .pa-turn { fill: color-mix(in srgb, var(--fw-live, var(--iv-a)) 9%, var(--iv-surface)); }
.pa-turnc.is-now .pa-turn { stroke: var(--iv-ink); stroke-width: 1.6; }
.pa-turnc.is-now.k-you .pa-turn { stroke: color-mix(in srgb, var(--fw-live, var(--iv-a)) 80%, var(--iv-ink)); stroke-width: 2; }
.pa-turn-t { font-family: var(--iv-sans); font-size: 12.5px; font-weight: 650; fill: var(--iv-ink-3); }
.pa-turnc.is-now .pa-turn-t { fill: var(--iv-ink); }
.pa-bar { stroke: var(--iv-line); stroke-width: 1; }
.pa-beat { stroke: var(--iv-ink-3); stroke-width: 1; opacity: .5; }
.pa-chord { font-family: var(--iv-serif); font-size: 14.5px; font-weight: 500; fill: var(--iv-ink-3); }
.pa-chord.is-now { fill: var(--iv-ink); font-weight: 650; }
.pa-n rect { fill: var(--iv-ink); transition: fill 70ms linear; }
.pa-n.is-tiny rect { fill: var(--iv-ink-3); }
.pa-n text { font-family: var(--iv-sans); font-size: 10px; font-weight: 700; fill: var(--iv-paper); pointer-events: none; }
.pa-n.is-root rect { fill: var(--iv-accent); }
.pa-n.is-on rect { fill: var(--fw-live, var(--iv-a)); }
.pa-n.is-on text { fill: #1B1916; }
.pa-n text.pa-n-out { fill: var(--iv-ink-2); font-weight: 650; font-size: 11px; }
.pa-tap { fill: var(--iv-ink-2); }
.pa-tap.is-root { fill: var(--iv-accent); }
.pa-ghost { fill: color-mix(in srgb, var(--iv-ink) 20%, transparent); stroke: none; }
.pa-ghost.is-root { fill: none; stroke: var(--iv-accent); stroke-width: 1.6; stroke-dasharray: 4 3; }
.pa-ghost-t { font-family: var(--iv-sans); font-size: 12px; font-style: italic; fill: var(--iv-ink-3); }
.pa-ghost-t.is-in, .pa-ghost-t.is-root { font-style: normal; font-weight: 700; font-size: 11px; fill: var(--iv-ink-2); }
.pa-ghost-t.is-root { fill: var(--iv-accent); }
.pa-map-b { fill: var(--iv-line); }
.pa-map-b.k-you { fill: color-mix(in srgb, var(--fw-live, var(--iv-a)) 45%, var(--iv-line)); }
.pa-map-b.is-win { fill: var(--iv-ink-3); }
.pa-map-b.is-win.k-you { fill: color-mix(in srgb, var(--fw-live, var(--iv-a)) 60%, var(--iv-ink-3)); }
.pa-map-b.is-now { fill: var(--iv-ink); }
.pa-head { stroke: var(--fw-live, var(--iv-a)); stroke-width: 2.4; stroke-linecap: round; }
/* band director v1: the band's moves, printed in ink (no light: nothing sounds there that the marks would stand for) */
.pa-band-t { font-family: var(--iv-sans); font-size: 10.5px; font-weight: 650; letter-spacing: .03em; fill: var(--iv-ink-2); }
.pa-break { fill: color-mix(in srgb, var(--iv-ink) 7%, transparent); stroke: none; }
.pa-hit { fill: var(--iv-ink-2); }
.pa-fillmark { stroke: var(--iv-ink-3); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1 4.5; }
/* the idea, compact: its number and keys on one line, then the idea and what it asks */
.iv .pa-stage .pa-prompt { margin: 10px 0 12px; padding: 8px 12px 10px; }
.pa-idea-top { display: flex; align-items: center; gap: 4px 10px; min-height: 32px; }
.pa-idea-top .iv-kicker { margin: 0; margin-right: auto; }
.pa-idea-top .px-check { margin: 0; min-height: 32px; }
.pa-idea-top .iv-btn { min-height: 36px; }
.iv .pa-stage .pa-prompt .px-prompt-t { margin: 0 0 1px; font-size: clamp(18px, 5vw, 21px); }
.iv .pa-stage .pa-prompt .px-prompt-d { margin: 0; font-size: 14px; line-height: 1.4; }
.pa-stage > .px-status { margin: 10px 0 0; }
.pa-said { margin: 4px 0 0; min-height: 1.4em; font-family: var(--iv-serif); font-size: 18px; font-style: italic; line-height: 1.35; color: var(--iv-ink); }
.pa-saidbox { margin: 4px 0 0; min-width: 0; }
.pa-saidbox .pa-said { margin: 0; }
.pa-lick-k { display: block; margin: 8px 0 2px; }
.pa-lick-k[hidden], .pa-lick-n[hidden] { display: none; }
.pa-lick-n { margin: 5px 0 0; max-width: 62ch; font-size: 14.5px; line-height: 1.45; color: var(--iv-ink-2); }
.pa-book-body { padding: 2px 0 8px; min-width: 0; }
.pa-book-intro { margin: 2px 0 12px; }
.pa-book-new { margin: 0 0 6px; }
.pa-book-src { margin: 0 0 14px; font-size: 12.5px; }
.pa-lk h4 small.pa-lk-new { color: var(--iv-accent); text-transform: uppercase; letter-spacing: .06em; }
.pa-book-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; min-width: 0; }
.pa-lk { padding-top: 12px; border-top: 1px solid var(--iv-rule); min-width: 0; }
.pa-lk:first-child { border-top: 0; padding-top: 0; }
.pa-lk h4 { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; font-family: var(--iv-serif); font-size: 17px; font-weight: 500; line-height: 1.25; color: var(--iv-ink); }
.pa-lk h4 small { font-family: var(--fw-mono); font-size: 11px; font-weight: 400; color: var(--iv-ink-3); }
.pa-lk p { margin: 4px 0 0; max-width: 62ch; font-size: 14.5px; line-height: 1.45; }
.pa-lk .pa-lk-f { font-family: var(--fw-mono); font-size: 12px; line-height: 1.5; color: var(--iv-ink-3); overflow-wrap: anywhere; }
.pa-lk .pa-lk-try { color: var(--iv-ink-2); }
.pa-lk .pa-lk-q { font-family: var(--iv-serif); font-style: italic; color: var(--iv-ink-2); }
.pa-partner-h { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
.pa-partner-h .iv-h { margin: 0; }
.pa-partner-h .px-note { margin: 0; }
.pa-personas { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 8px; margin: 0 -2px 4px; scrollbar-width: thin; }
.pa-personas .px-chip { flex: none; }
.pa-row2 { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: end; justify-content: space-between; margin: 6px 0 4px; }
.pa-row2 > * { min-width: 0; }
.pa-inst { display: inline-flex; flex-direction: column; gap: 4px; max-width: none; border: 0; padding: 0; background: none; box-shadow: none; min-height: 0; }
.pa-fit { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--fw-live, var(--iv-a)); margin-left: 2px; }
.px-chip.is-on .pa-fit { background: var(--iv-paper); }
.pa-opt { margin: 8px 0 0; display: flex; flex-direction: column; align-items: stretch; gap: 4px; min-width: 0; }
.pa-opt .iv-seg { display: flex; width: 100%; max-width: 100%; overflow-x: auto; scrollbar-width: none; box-sizing: border-box; }
.pa-opt .iv-seg button { flex: 1 0 auto; justify-content: center; padding: 0 10px; }
.pa-opt .iv-seg::-webkit-scrollbar { display: none; }
.pa-fine { margin: 14px 0 0; border-top: 1px solid var(--iv-rule); padding-top: 6px; }
.pa-fine summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; min-height: 44px; padding-top: 10px; cursor: pointer; font-weight: 600; list-style: none; }
.pa-fine summary::-webkit-details-marker { display: none; }
.pa-fine summary::before { content: '+'; font-family: var(--fw-mono); color: var(--iv-ink-3); width: 1ch; }
.pa-fine[open] summary::before { content: '\\2212'; }
.pa-fine summary small { font-weight: 400; font-family: var(--fw-mono); font-size: 12px; color: var(--iv-ink-3); }
.pa-fine-grid { display: grid; gap: 4px; min-width: 0; }
.pa-fine-grid > * { min-width: 0; }
.pa-vol { max-width: 320px; }
.pa-partner .px-check { margin-top: 8px; }
@media (min-width: 900px) { .pa-fine-grid { grid-template-columns: 1fr 1fr; column-gap: 26px; } .pa-row2 .pa-opt { flex: 1 1 320px; } }
/* PC desktop & ultrawide studio workstation (1080px+):
   Left: Tune/Start -> sleek Exchange Strip -> FULL 6-string Fretboard immediately visible above the fold -> Status & compact Idea bar.
   Right: Zero-scrollbar wrapped Partner style pills + compact 2-column control deck (Instrument, Notes, Who leads, Input, Scaffolding, Turn length, Fine-tune, Lick book). */
@media (min-width: 1100px) {
  .iv .px-on:has(> .pa-stage) {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(380px, 460px);
    gap: 12px 20px;
    align-items: start;
  }
  .iv .px-on:has(> .pa-stage) > * { max-width: none; width: 100%; box-sizing: border-box; }
  .iv .px-on:has(> .pa-stage) > .px-head,
  .iv .px-on:has(> .pa-stage) > .px-hint { grid-column: 1 / -1; margin: 0; }
  .iv .px-on:has(> .pa-stage) > .pa-stage {
    grid-column: 1; margin: 0; padding: 12px 16px 14px;
    display: flex; flex-direction: column; gap: 0;
  }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-tunetop { order: 1; }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-tunepanel,
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-picker { order: 2; }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-chart { order: 3; }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-strip { order: 4; margin: 8px 0 6px; min-height: 112px; }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-neck { order: 5; margin: 2px 0 0; }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .px-status { order: 6; margin: 6px 0 0; font-size: var(--iv-t-s); }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-saidbox { order: 7; margin: 2px 0 0; }
  .iv .px-on:has(> .pa-stage) > .pa-stage > .pa-prompt {
    order: 8; margin: 8px 0 0; padding: 8px 12px;
    display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto auto; gap: 1px 12px; align-items: center;
  }
  .iv .px-on:has(> .pa-stage) .pa-prompt .pa-idea-top { grid-column: 2; grid-row: 1 / span 2; gap: 6px; min-height: 0; }
  .iv .px-on:has(> .pa-stage) .pa-prompt .pa-idea-top .iv-kicker { display: none; }
  .iv .px-on:has(> .pa-stage) .pa-prompt .px-prompt-t { grid-column: 1; grid-row: 1; margin: 0; font-size: var(--iv-t-m, 16px); }
  .iv .px-on:has(> .pa-stage) .pa-prompt .px-prompt-d { grid-column: 1; grid-row: 2; margin: 0; font-size: var(--iv-t-s, 13.5px); line-height: 1.3; }
  .iv .px-on:has(> .pa-stage) .pa-tunebtn { min-height: 44px; padding: 4px 10px 4px 12px; }
  .iv .px-on:has(> .pa-stage) .pa-tunetop .px-go { padding: 0 18px; min-height: 44px; font-size: var(--iv-t-m); }
  .iv .px-on:has(> .pa-stage) > .pa-partner {
    grid-column: 2; margin: 0; padding: 12px 16px 14px;
    position: sticky; top: 68px;
    max-height: calc(100dvh - 84px); overflow-y: auto; scrollbar-width: thin;
  }
  .iv .px-on:has(> .pa-stage) .pa-partner-h { margin-bottom: 8px; }
  .iv .px-on:has(> .pa-stage) .pa-partner-h .iv-h { font-size: var(--iv-t-h3); }
  .iv .px-on:has(> .pa-stage) .pa-partner-h .px-note { font-size: var(--iv-t-s); line-height: 1.32; }
  /* wrapped style chips on PC: zero horizontal scrollbar, every style immediately scannable */
  .iv .px-on:has(> .pa-stage) .pa-personas {
    flex-wrap: wrap; overflow-x: visible; gap: 5px; padding: 0; margin: 0 0 8px;
  }
  .iv .px-on:has(> .pa-stage) .pa-personas .px-chip { min-height: 30px; padding: 0 10px; font-size: var(--iv-t-xs); }
  .iv .px-on:has(> .pa-stage) .pa-row2 { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; margin: 4px 0 2px; }
  .iv .px-on:has(> .pa-stage) .pa-row2 .pa-inst { display: flex; flex-direction: row; align-items: center; justify-content: space-between; gap: 10px; width: 100%; }
  .iv .px-on:has(> .pa-stage) .pa-row2 .pa-inst .iv-mpop { flex: 0 1 auto; }
  .iv .px-on:has(> .pa-stage) .pa-row2 .pa-opt { margin: 0; flex: none; width: 100%; }
  .iv .px-on:has(> .pa-stage) .pa-opt { margin: 7px 0 0; gap: 3px; }
  .iv .px-on:has(> .pa-stage) .pa-opt .iv-seg button { min-height: 34px; padding: 0 8px; font-size: var(--iv-t-xs); }
  .iv .px-on:has(> .pa-stage) .pa-inst .iv-mbtn { min-height: 36px; padding: 3px 10px; }
  .iv .px-on:has(> .pa-stage) .pa-fine { margin: 10px 0 0; padding-top: 2px; }
  .iv .px-on:has(> .pa-stage) .pa-fine summary { min-height: 36px; padding-top: 6px; font-size: var(--iv-t-s); }
  .iv .px-on:has(> .pa-stage) .pa-fine-grid { grid-template-columns: 1fr; }
}
.pa-pin[aria-pressed="true"], .pa-buildbtn[aria-pressed="true"] {
  background: var(--c-ink, var(--iv-ink)); color: var(--c-paper, var(--iv-paper)); border-color: var(--c-ink, var(--iv-ink));
}
.pa-buildbtn { justify-content: flex-start; text-align: left; }
.pa-chart { position: relative; }
.pa-tunepanel { margin-top: 10px; }
.pa-tunepanel .pa-keyrow { margin: 0 0 2px; flex-wrap: wrap; gap: 4px 22px; }
.pa-tunepanel .pa-keyrow .px-opt { flex-direction: row; align-items: center; gap: 6px; margin: 0; }
.pa-tunepanel .pa-keyrow .px-stepper { margin-left: 0; }
.pa-tunepanel .pa-picker { margin-top: 8px; }
/* partner v4: a phone on its side. The tune, Start and the chart in a narrow rail; the neck beside them, as tall as the
   screen allows; what it said, the exchange strip and the idea below (scroll for them) */
@media (orientation: landscape) and (max-height: 520px) {
  .iv-pr-head:has(+ .pa-stage) { display: none; }
  .pa-stage { display: grid; grid-template-columns: clamp(140px, 24vw, 200px) minmax(0, 1fr); grid-template-rows: auto auto auto minmax(0, 1fr);
    grid-template-areas: "panel panel" "tune neck" "go neck" "chart neck" "status status" "said said" "strip strip" "prompt prompt"; column-gap: 10px; padding: 6px 8px 12px 6px; }
  .pa-stage > .pa-tunepanel { grid-area: panel; margin: 6px 0 10px; }
  .pa-stage.is-open { grid-template-areas: "tune ." "panel panel" "go neck" "chart neck" "status status" "said said" "strip strip" "prompt prompt"; grid-template-rows: auto auto auto minmax(0, 1fr); }
  .pa-stage.is-open .pa-tunebtn { grid-template-columns: minmax(0, 1fr) auto; }
  .pa-stage.is-open .pa-tunebtn > svg, .pa-stage.is-open .pa-tunebtn > .iv-ico { display: block; }
  .pa-stage > .pa-tunetop { display: contents; }
  .pa-stage > .pa-chart { display: flex; }
  .pa-stage .pa-tunebtn { grid-area: tune; min-height: 0; }
  .pa-stage .pa-prompt { margin: 10px 0 4px; }
  .pa-stage .pa-tunebtn { flex: 1 1 auto; grid-template-columns: minmax(0, 1fr); padding: 6px 10px; }
  .pa-stage .pa-tunebtn > svg, .pa-stage .pa-tunebtn > .iv-ico, .pa-stage .pa-tune-more { display: none; }
  .pa-stage .pa-tunebtn .iv-kicker { display: none; }
  .iv .pa-stage .pa-tunebtn strong { font-size: 15px; white-space: nowrap; text-wrap: nowrap; }
  .pa-stage .pa-tunebtn small { font-size: 11.5px; }
  .pa-stage .pa-tunetop > .px-ans-live { display: contents; }
  .pa-stage .px-ans-meter { display: none; }
  .pa-stage [data-k="pa-go"] { grid-area: go; width: 100%; min-width: 0; min-height: 48px; margin: 6px 0 2px; justify-content: center; }
  .iv.has-dock .pa-stage [data-k="pa-go"] { display: none; } /* the dock carries Stop while it plays */
  .iv.has-dock .pa-stage > .pa-chart { margin-top: 6px; }
  .pa-stage > .pa-chart { grid-area: chart; flex-direction: column; overflow-x: hidden; overflow-y: auto; margin: 0; padding: 2px 2px 2px 0; gap: 3px; contain: size; min-height: 0; }
  .pa-stage > .pa-chart li { flex: 0 0 auto; min-width: 0; flex-direction: row; align-items: baseline; gap: 6px; padding: 3px 8px; }
  .pa-stage > .pa-chart b { font-size: 15px; }
  .pa-stage > .pa-neck { grid-area: neck; align-self: start; min-width: 0; margin: 0; }
  .pa-stage > .pa-neck .fw-neckmap { display: none; }
  .pa-stage > .px-status { grid-area: status; margin: 10px 0 0; }
  .pa-stage > .pa-saidbox { grid-area: said; }
  .pa-stage .pa-said { font-size: 16px; }
  .pa-stage > .pa-strip { grid-area: strip; margin: 10px 0 4px; }
  .pa-stage > .pa-prompt { grid-area: prompt; }
}
@media (prefers-reduced-motion: reduce) { .pa-n rect { transition: none; } }
`;
    function ensureCss() { if (!document.getElementById('pa-style')) { const st = document.createElement('style'); st.id = 'pa-style'; st.textContent = '@layer theme.chrome{' + CSS + '}'; document.head.appendChild(st); } }
    // trust 2 A2: what the tests read (dev/tests/chart1)
    if (typeof window !== 'undefined') window.IVPAT = {
      jam: () => { const t = jamTune(window.IntervalBand); return t && { name: t.name, tokens: t.lib.roman.split(/\s+/), meter: t.lib.meter, mode: t.lib.mode, tempo: t.lib.tempo }; },
      choose: (k) => chooseTune(k),
      settings: () => { const x = settings(); return { tune: x.tune && x.tune.key, meter: x.meter, bpb: x.bpb, pulses: x.pulses, k: x.k }; },
      live: () => { const r = S.run, m = r && r.map && r.map(); return m ? { barSec: m.spb * r.s.bpb } : null; },
      connectLiveInput: (mode, fn) => connectLiveInput(mode, fn),
      habitReport: () => (typeof window !== 'undefined' && window.__ivLastHabits ? window.__ivLastHabits.diagnose() : null),
      remediationDrill: (ctx) => {
        const B = typeof window !== 'undefined' && window.IntervalBrain;
        const rep = typeof window !== 'undefined' && window.__ivLastHabits ? window.__ivLastHabits.diagnose() : null;
        return B && B.generateRemediationDrill ? B.generateRemediationDrill(rep || 'polish', ctx || {}) : null;
      },
    };
    return { render: (h) => { ensureCss(); render(h); }, stop, settings: () => settings(), defaultsFor, personaFor, TUNES, PROMPTS,
      /** What the screen would say about a planned turn ({ kicker, line, note }); the lick book must have loaded. */
      describeTurn: (plan) => describe(plan, S.ui, settings()), chart: () => (S.ui ? S.ui.chart : null), loadBook };
  })();

  root.IVPartner = Object.assign(root.IVPartner || {}, { Brain, Voices, Screen });
})(typeof window !== 'undefined' ? window : globalThis);
