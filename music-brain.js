/* Interval · Music Brain v2 (Dec 2026).
 * Pure, zero-DOM, deterministic musical intelligence core shared by Band (09-iv-band.js),
 * Moments (moments.js), Partner (partner.js), and Didactic Telemetry (feel.js / Neck / Circle).
 *
 * Modules:
 *   1. Functional Harmonic Syntax & Tension (Rohrmeier 2011 + Lerdahl TPS + Huron ITPRA)
 *   2. 4-8 Bar Viterbi Multi-Bar Voice-Leading Solver (Tymoczko geometric voice leading + spectral unmasking)
 *   3. Hierarchical Two-Level Expressive Phrasing & Coupled 1/f Ensemble Pocket Clock (VirtuosoNet/KTH + Senn/Hennig)
 *   4. Universal Rational-Fraction Meter & Moments Adapter (3/4, 5/4, 6/8, 7/8, 12/8, 4/4)
 *   5. Glass-Box Semantic Telemetry Bridge (emits structured musical decisions onto IntervalFeel)
 */
(function (root) {
  'use strict';

  const mod12 = (n) => ((n % 12) + 12) % 12;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

  // Deterministic PRNG (Mulberry32)
  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Voss-McCartney 1/f pink-noise generator (Hennig long-range correlated human timing drift)
  function createPinkNoise(seed, rows = 8) {
    const rng = mulberry32(seed);
    const vals = new Float64Array(rows);
    let sum = 0, counter = 0;
    for (let i = 0; i < rows; i++) { vals[i] = rng() * 2 - 1; sum += vals[i]; }
    return () => {
      counter = (counter + 1) >>> 0;
      let diff = counter ^ (counter - 1);
      for (let i = 0; i < rows; i++) {
        if (diff & (1 << i)) {
          sum -= vals[i];
          vals[i] = rng() * 2 - 1;
          sum += vals[i];
        }
      }
      return clamp(sum / (rows * 0.55), -1, 1);
    };
  }

  // =========================================================================
  // 1. FUNCTIONAL HARMONIC SYNTAX & TENSION (Rohrmeier + Lerdahl + Huron)
  // =========================================================================
  const MODE_STEPS = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
    melodicMinor: [0, 2, 3, 5, 7, 9, 11],
    phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
    locrian: [0, 1, 3, 5, 6, 8, 10],
  };

  // Circle-of-fifths distance between two pitch classes (0..6)
  function fifthsDist(pcA, pcB) {
    const d = mod12((pcB - pcA) * 7);
    return Math.min(d, 12 - d);
  }

  const dominantQuality = q => ['7', '9', '13', '7b9', '7#9', '7alt', 'dom7'].includes(q);
  function classifyFunction(chord, nextChord, modeSteps, blues) {
    const r = mod12(chord.root || 0);
    const q = String(chord.quality || 'maj');
    const isDom7 = dominantQuality(q);
    const isMin = q.startsWith('min') || q === 'm' || q === 'm7' || q === 'm9' || q === 'dim' || q === 'm7b5';
    const isMaj = !isMin && q !== '5' && q !== 'sus2' && q !== 'sus4';
    const nextR = nextChord ? mod12(nextChord.root || 0) : null;
    const thirdChromatic = isMaj && !modeSteps.includes(mod12(r + 4));

    // B02: Plain tonic triad (I) stays tonic even before IV (C -> F); only explicit dominant-7th evidence (C7 -> F) tonicizes IV
    if (r === 0) {
      if (isDom7 && nextR === 5 && !blues) {
        return { func: 'SecD', tps: 0.72, label: 'secondary dominant (V7/IV)', alt: 'tonic' };
      }
      return { func: 'T', tps: 0.08, label: 'tonic' };
    }
    // Secondary dominant / V-of-X check: root a fifth above next chord with dominant-7th OR chromatic leading-tone 3rd evidence
    if (nextR != null && mod12(r - nextR) === 7 && r !== 7 && (isDom7 || thirdChromatic)) {
      return { func: 'SecD', tps: 0.72, label: 'secondary dominant' };
    }
    // Tritone substitution check (root a semitone above next chord, dominant quality)
    if (nextR != null && mod12(r - nextR) === 1 && isDom7) {
      return { func: 'SubV', tps: 0.85, label: 'tritone substitution' };
    }
    // Primary functional regions
    if (r === 7 && (isMaj || isDom7)) return { func: 'D', tps: 0.82, label: 'dominant' };
    if (r === 11 && (q.includes('dim') || q === 'm7b5')) return { func: 'D', tps: 0.86, label: 'leading-tone dominant' };
    if (r === 5 || r === 2) {
      const borrowed = (r === 5 && isMin && modeSteps.includes(4));
      return { func: borrowed ? 'Modal' : 'PD', tps: borrowed ? 0.68 : 0.48, label: borrowed ? 'borrowed iv' : 'predominant' };
    }
    if (r === 9 || r === 4) {
      // Major III (e.g. B in G major, Creep) is chromatic mediant / secondary dominant to vi
      if (r === 4 && isMaj && modeSteps.includes(4) && !modeSteps.includes(8)) {
        return { func: 'SecD', tps: 0.74, label: 'chromatic III / V-of-vi' };
      }
      return { func: 'T', tps: 0.28, label: 'tonic prolongation' };
    }
    if (r === 10 || r === 8 || r === 3) {
      const inScale = modeSteps.includes(r);
      return { func: inScale ? 'PD' : 'Modal', tps: inScale ? 0.52 : 0.66, label: inScale ? 'subtonic/submediant' : 'modal mixture' };
    }
    if (r === 7 && isMin && modeSteps.includes(7) && !modeSteps.includes(11)) {
      return { func: 'D', tps: 0.58, label: 'modal minor dominant (v)' };
    }
    if (r === 1 && modeSteps.includes(1)) {
      return { func: 'Modal', tps: 0.58, label: 'Phrygian ♭II' };
    }
    return { func: 'Modal', tps: clamp(0.35 + fifthsDist(0, r) * 0.1, 0.2, 0.95), label: 'chromatic colour' };
  }

  function detectCadence(curFunc, curRoot, nextRoot, arrivalEndsPhrase, seam) {
    const r0 = mod12(curRoot || 0);
    const none = { kind: 'none', strength: 0 };
    // At a stop the dominant itself carries the label. Never resolve into the next phrase.
    if (nextRoot == null) return curFunc === 'D' && r0 === 7 ? { kind: 'half', strength: 0.55 } : none;
    const r1 = mod12(nextRoot);
    if (seam) return curFunc === 'D' && r1 === 0 ? { kind: 'turnaround', strength: 0.4 } : none;
    if (curFunc === 'SecD' && mod12(r0 - r1) === 7) return { kind: 'tonicization', strength: 0.75 };
    if (!arrivalEndsPhrase) return none;
    if ((curFunc === 'D' || curFunc === 'SubV') && r1 === 0) return { kind: 'authentic', strength: 1.0 };
    if (curFunc === 'D' && (r1 === 9 || r1 === 8)) return { kind: 'deceptive', strength: 0.8 };
    if ((curFunc === 'PD' || curFunc === 'Modal') && r0 === 5 && r1 === 0) return { kind: 'plagal', strength: 0.68 };
    return none;
  }

  /**
   * Analyze a chord progression into functional syntax, Lerdahl TPS tension,
   * Huron ITPRA cadence expectation, and phrase-arch intensity.
   * chords: [{ root (0..11 relative to tonic), quality, pcs?, phraseEnd? (on arrival) }]
   * opts: { loop?: boolean (default true) }
   */
  function analyzeProgression(chords, key = { tonic: 0, mode: 'major' }, opts = {}) {
    const list = Array.isArray(chords) ? chords : [];
    const n = list.length;
    if (!n) return [];
    const loop = opts && opts.loop === false ? false : true;
    const modeSteps = MODE_STEPS[key.mode] || MODE_STEPS.major;
    // In a blues loop I7 is a recurring home sonority alongside IV7 and V7.
    // A lone I7 resolving to IV still tonicizes IV.
    const sevenths = list.filter(c => dominantQuality(c.quality)).map(c => mod12(c.root));
    const blues = loop && sevenths.filter(r => r === 0).length > 1 && sevenths.includes(5) && sevenths.includes(7);
    const ends = i => !!list[i].phraseEnd || (!loop && i === n - 1);
    const next = i => ends(i) ? null : list[(i + 1) % n];
    const raw = list.map((c, i) => classifyFunction(c, next(i), modeSteps, blues));

    const barCount = (list[n - 1].bar ?? n - 1) + 1;
    const phraseLen = Math.min(8, Math.max(2, barCount));
    return list.map((c, i) => {
      const cur = raw[i];
      const bar = c.bar ?? i;
      const isPhraseEnd = ends(i) || ((bar + 1) % phraseLen === 0 && list[i + 1]?.bar !== bar);
      // The periodic fill grid is not evidence of an ending.
      const cad = detectCadence(cur.func, c.root, next(i)?.root, i + 1 < n && ends(i + 1), loop && i === n - 1);
      // Phrase-arch position (0..1): builds toward bar 3/4 or 7/8, releases on bar 1
      const pos = (bar % phraseLen) / Math.max(1, phraseLen - 1);
      const arch = Math.sin(pos * Math.PI * 0.85);
      // Combined tension (0..1): TPS distance + cadence anticipation + phrase arch
      const tension = clamp(0.55 * cur.tps + 0.25 * cad.strength + 0.20 * arch, 0.05, 1.0);
      // Fill likelihood rises on cadential turnaround bars (especially phrase end)
      const fillWeight = clamp((isPhraseEnd ? 0.55 : 0.08) + cad.strength * 0.35 + (tension > 0.7 ? 0.1 : 0), 0, 1);
      return {
        index: i,
        bar, seg: c.seg ?? 0,
        root: mod12(c.root || 0),
        quality: c.quality || 'maj',
        func: cur.func,
        label: cur.label,
        tps: Number(cur.tps.toFixed(3)),
        cadence: cad.kind,
        cadenceStrength: cad.strength,
        phraseArch: Number(arch.toFixed(3)),
        tension: Number(tension.toFixed(3)),
        fillWeight: Number(fillWeight.toFixed(3)),
      };
    });
  }

  // =========================================================================
  // 2. Voice leading across a finite arrangement or a repeating loop
  // =========================================================================

  // Segment plan. Score each possible transition once. For a loop the
  // first state is a decision too. Keep paths from different starts
  // distinct until their actual closing edges have been priced.
  function arrangementPath(layers, local, change, loop) {
    if (!layers.length) return [];
    if (layers.some(row => !row.length)) throw new RangeError('No playable pitch in register');
    const n = layers.length, circle = loop && n > 1;
    const cost = layers.map((row, i) => Float64Array.from(row, v => local(v, i)));
    const edges = layers.map((row, i) => {
      if (!i && !circle) return null;
      const from = layers[(i + n - 1) % n];
      return row.map(v => Float64Array.from(from, u => change(u, v, i)));
    });
    const back = layers.map(row => new Int32Array(row.length));
    let best = Infinity, path;
    for (let start = 0; start < (circle ? layers[0].length : 1); start++) {
      let prev = cost[0];
      if (circle) {
        prev = new Float64Array(prev.length).fill(Infinity);
        prev[start] = cost[0][start];
      }
      for (let i = 1; i < n; i++) {
        const next = cost[i].slice();
        for (let j = 0; j < next.length; j++) {
          const edge = edges[i][j];
          let min = Infinity;
          for (let k = 0; k < prev.length; k++) {
            const score = prev[k] + edge[k];
            if (score < min) { min = score; back[i][j] = k; }
          }
          next[j] += min;
        }
        prev = next;
      }
      for (let j = 0; j < prev.length; j++) {
        const total = prev[j] + (circle ? edges[0][start][j] : 0);
        if (total >= best) continue;
        best = total;
        path = new Array(n);
        let k = j;
        for (let i = n - 1; i >= 0; i--) { path[i] = layers[i][k]; k = back[i][k]; }
      }
    }
    return path;
  }

  // The arranger passes pitch classes in the spelling order of QUALITIES.
  // In a three-note m9 shell over a bass root, keep 3, 7 and 9. A
  // diminished or augmented fifth is structural. A natural fifth can go.
  function keyboardLayer(pcs, part, lo, hi) {
    const all = [...new Set(Array.from(pcs, mod12))];
    if (!all.length) throw new RangeError('Missing chord tones');
    const count = Math.min(all.length, clamp(part.count || 4, 1, 4));
    const [root, third, fifth, seventh, colour, ninth] = all;
    const alter = fifth != null && mod12(fifth - root) !== 7;
    const top = part.top;
    if (top != null && (!Number.isInteger(top) || top < lo || top > hi || !all.includes(mod12(top)))) {
      throw new RangeError('Written top note must be a chord tone in the keyboard register');
    }
    const priorities = [top != null ? mod12(top) : null, !part.rootPlayed ? root : null,
      third, seventh, alter ? fifth : null, colour, ninth, root, fifth];
    const selected = [...new Set(priorities.filter(p => p != null))].slice(0, count);
    const notes = [];
    for (let p = lo; p <= (top ?? hi); p++) if (selected.includes(mod12(p))) notes.push(p);
    const candidates = [];
    function build(voicing, offset) {
      if (voicing.length === count) {
        if (top == null || voicing[count - 1] === top) candidates.push(voicing);
        return;
      }
      for (let j = offset; j <= notes.length - count + voicing.length; j++) {
        const p = notes[j];
        if (voicing.length && p - voicing[0] > 15) break;
        if (!voicing.some(x => mod12(x) === mod12(p))) build([...voicing, p], j + 1);
      }
    }
    build([], 0);
    return candidates;
  }

  // Assign ordered voices. When the requested size changes, a voice
  // can enter or leave between two continuing lines. Never charge the
  // highest note for moving two different voices at once.
  function partMotion(a, b) {
    const small = a.length <= b.length ? a : b, large = small === a ? b : a;
    let best = Infinity;
    function match(i, k, cost) {
      if (i === small.length) { best = Math.min(best, cost); return; }
      for (let j = k; j <= large.length - small.length + i; j++) {
        const d = Math.abs(small[i] - large[j]);
        match(i + 1, j + 1, cost + d + 1.25 * Math.max(0, d - 4) - (d === 0 ? 1.3 : d === 1 ? .6 : 0));
      }
    }
    match(0, 0, 0);
    return best + .45 * Math.abs(a[a.length - 1] - b[b.length - 1]);
  }

  function keyboardPath(chords, opts) {
    const lo = opts.lo ?? 52, hi = opts.hi ?? 79;
    const parts = chords.map((_, i) => opts.parts?.[i] || { count: opts.maxNotes });
    const layers = chords.map((pcs, i) => keyboardLayer(pcs, parts[i], lo, hi));
    const local = (v, i) => {
      const part = parts[i];
      const center = part.center ?? (lo + hi) * .5;
      let cost = .22 * Math.abs(v.reduce((s, n) => s + n, 0) / v.length - center);
      for (let j = 0; j < v.length; j++) {
        if (j && v[j] - v[j - 1] === 1) cost += v[j] < 61 ? 6 : 2;
        if (part.guitar && v[j] < 64) cost += 1.4;
        if (part.doubles?.includes(v[j])) cost += 1.8;
        if (v[j] >= opts.avoidLo && v[j] <= opts.avoidHi) cost += 2.6;
      }
      if (!i && opts.prev?.length) cost += partMotion(opts.prev, v);
      // Prefer the remembered soprano in the new key. A new bass or
      // explicit top can still force a different inversion.
      if (part.recallTop != null) {
        const d = Math.abs(v[v.length - 1] - part.recallTop);
        cost += Math.min(d, 12) * 1.15 - (d === 0 ? 3 : 0);
      }
      return cost + .8 * Math.max(0, v[v.length - 1] - v[0] - 12);
    };
    const move = (a, b, i) => {
      const last = parts[(i + chords.length - 1) % chords.length];
      if (last.rest || parts[i].rest) return 0;
      const bass = (parts[i].low ?? 0) - (last.low ?? 0);
      const top = b[b.length - 1] - a[a.length - 1];
      const sameDirection = bass && top && Math.sign(top) === Math.sign(bass);
      return partMotion(a, b) + (sameDirection ? .6 : 0);
    };
    // In a parallel change like IV to iv, make the moving third audible.
    // Require an available inversion on both sides of the change.
    if (opts.memory) for (let i = 1; i < chords.length; i++) {
      const a = chords[i - 1], b = chords[i];
      if (a[0] !== b[0] || parts[i].rest || parts[i-1].rest ||
          mod12(b[1] - a[1]) !== 11 || mod12(a[1] - a[0]) !== 4) continue;
      const candidates = layers[i - 1].map(v => v[v.length - 1]).filter(n =>
        mod12(n) === a[1] && layers[i].some(v => v[v.length - 1] === n - 1));
      const n = candidates.sort((x,y) => Math.abs(x - 73) - Math.abs(y - 73))[0];
      if (n != null) {
        layers[i - 1] = layers[i - 1].filter(v => v[v.length - 1] === n);
        layers[i] = layers[i].filter(v => v[v.length - 1] === n - 1);
        // Carry the descent the last semitone when the next chord has
        // that pitch. Allow a fourth finger to preserve the extension.
        const next = parts[i + 1], top = n - 2, tones = chords[i + 1];
        if (next && !next.rest && next.top == null && next.rootPlayed &&
            parts[i].section === next.section && top >= lo && tones.includes(mod12(top))) {
          const finish = keyboardLayer(tones, { ...next, top, count: 4 }, lo, hi);
          if (finish.length) layers[i + 1] = finish;
        }
      }
    }
    const initial = arrangementPath(layers, local, move, opts.loop !== false);
    if (!opts.memory) return initial;
    for (const [i,m] of opts.memory.entries()) {
      if (m.source == null || parts[i].top != null || parts[i].rest) continue;
      const source = initial[m.source];
      const target = (parts[m.source].recallTop ?? source[source.length - 1]) + m.transpose;
      const matching = layers[i].filter(v => v[v.length - 1] === target);
      if (matching.length) {
        layers[i] = matching;
        if (parts[m.source].recallTop == null)
          layers[m.source] = layers[m.source].filter(v => v[v.length - 1] === source[source.length - 1]);
      }
      parts[i] = { ...parts[i], recallTop: target };
    }
    return arrangementPath(layers, local, move, opts.loop !== false);
  }

  // A score-local memory. Look for harmonic ideas rather than labels like
  // "Verse 2". An idea can turn up in a new key, with a new cadence, or
  // halfway through a coda. Nothing carries over to another saved song.
  function rememberPhrases(rows, performance) {
    const expression=performance?.key ? planPianoExpression(rows,performance) : null;
    const bank = new Map(), result = [], history = new Map();
    let start = 0, active = null;
    const signature = r => r.pcs.map(n => mod12(n - r.pcs[0])).join('.') + '/' + r.width;
    const names = rows.map(signature);
    const boundary = i => i > 0 && (rows[i - 1].phraseEnd || rows[i - 1].section !== rows[i].section);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (boundary(i)) { start = i; active = null; }
      const offset = r.position - rows[start].position;
      if (r.rest) active = null;
      // Keyed by the opening two changes. Require a real change of
      // chord or quality. Don't infer a quotation from two held bars.
      if (!r.rest && i + 1 < rows.length && !rows[i + 1].rest && !boundary(i + 1)) {
        const interval = mod12(rows[i + 1].pcs[0] - r.pcs[0]);
        const id = names[i] + ':' + interval + ':' + names[i + 1];
        const seen = bank.get(id) || [];
        if (!active && (interval || names[i] !== names[i + 1])) {
          let match;
          for (const j of seen) {
            if (i - j < 2) continue;
            const shift = mod12(r.pcs[0] - rows[j].pcs[0] + 6) - 6;
            let n = 0;
            while (j + n < i && i + n < rows.length && n < 16 &&
              !(n && (boundary(j + n) || boundary(i + n))) && !rows[j + n].rest && !rows[i + n].rest &&
              names[j + n] === names[i + n] &&
              mod12(rows[j + n].pcs[0] + shift) === rows[i + n].pcs[0]) n++;
            if (n >= 2 && (!match || n > match.n)) match = { j, shift, n };
          }
          if (match) {
            const source = result[match.j].source ?? match.j;
            const times = (history.get(source) || 0) + 1;
            history.set(source, times);
            active = { ...match, first: i, times };
          }
        }
        // Retain the earliest statement and a few newer variants even
        // on a long one-chord vamp. Search cost stays bounded.
        if (seen.length >= 12) seen.splice(1, 1);
        seen.push(i);
        bank.set(id, seen);
      }
      const source = active ? active.j + i - active.first : null;
      const idea = source == null ? null : result[source];
      const phase = idea?.phase ?? (Math.floor(offset + 1e-6) % 4);
      // Harmonic context for the hands. End a line at a rest even
      // when the chart continues under another player.
      const next = rows[i+1] && !boundary(i+1) && !rows[i+1].rest ? rows[i+1] : null;
      const same = j => j>=0 && j<rows.length && !rows[j].rest &&
        names[i]===names[j] && r.pcs[0]===rows[j].pcs[0];
      result.push({ source, phase, return: active?.times || 0, transpose: active?.shift || 0,
        ...(expression ? {expression:expression[i]} : {}),
        line: { bar:Math.floor(offset+1e-6), origin:rows[start].pcs[0],
          continuation:i>start && !rows[i-1].rest && rows[i-1].top!=null && rows[i-1].top===r.top,
          held:i>start && same(i-1), stay:!!next && same(i+1),
          next:(next ?? r).pcs.slice(), top:next?.top },
        last: !!r.phraseEnd || !rows[i + 1] || boundary(i + 1),
        distance: idea ? r.position - rows[source].position : 0 });
      if (active && i - active.first + 1 === active.n) active = null;
    }
    return result;
  }

  // Read the sounding intervals, including the slash bass. The same
  // pitch set over a different bass can postpone a sense of arrival.
  function pianoHarmony(row, tonic) {
    const pcs = row.pcs, root = pcs[0], bass = row.bassPc ?? root;
    const pc = n => mod12(root+n);
    const has = n => pcs.includes(pc(n));
    const major = has(4), minor = !major && has(3);
    const seventh = has(10), dominant = seventh && major;
    const sus = !major && !minor && (has(5) || has(2));
    const dim = minor && has(6) && !has(7);
    const colour = [1, 3, 6, 8, 9, 2].filter(n => has(n) &&
      (n!==3 || major) && (n!==6 || !dim)).map(pc);
    const guides = [major ? pc(4) : minor ? pc(3) : sus ? pc(has(5) ? 5 : 2) : null,
      seventh ? pc(10) : has(11) ? pc(11) : null, dim ? pc(6) : null];
    return { pcs, root, bass, pc, has, major, minor, sus, dim, dominant,
      altered:dominant && (has(1) || has(3) || has(6) || has(8)),
      colours:colour, essential:[...guides.filter(p=>p!=null), ...colour],
      degree:mod12(root-tonic), inversion:bass!==root };
  }

  // Give an edge a musical reading, not an emotion label on a chord.
  // Trace a tendency tone only when its destination is actually written.
  function pianoConnection(a,b,blues,minorKey) {
    const step = mod12(b.root-a.root);
    const edge = { kind:'change', common:a.pcs.filter(n=>b.pcs.includes(n)),
      pedal:a.bass===b.bass, moves:[] };
    const move = (n,d) => {
      const p=a.pc(n), q=mod12(p+d);
      if (a.has(n) && b.pcs.includes(q)) edge.moves.push([p,q]);
    };
    const tonic = b.degree===0 && (minorKey ? b.minor : b.major);
    if (step===0) {
      if (a.major && b.minor) {
        edge.kind = a.degree===5 && !minorKey ? 'borrowed-iv' : 'lower-third';
        move(4,-1);
      } else if (a.minor && b.major) {
        edge.kind='raise-third'; move(3,1);
      } else if (a.sus && (b.major || b.minor)) {
        edge.kind='suspension'; move(a.has(5)?5:2,(b.major?4:3)-(a.has(5)?5:2));
      } else if ((a.has(11) && (b.has(10) || b.has(9))) || (a.has(10) && b.has(9) && !b.has(10))) {
        edge.kind='falling-seventh'; const old=a.has(11)?11:10; move(old,(b.has(10)?10:9)-old);
      } else if (edge.common.length===a.pcs.length && edge.common.length===b.pcs.length) {
        edge.kind=edge.pedal?'hold':'moving-bass';
      } else edge.kind='recolour';
    } else if (blues && a.degree===0 && b.degree===5 && a.dominant) {
      edge.kind='blues-four'; move(4,-1); move(10,-1);
    } else if (blues && a.degree===5 && b.degree===0) {
      edge.kind='blues-home'; move(4,1); move(10,1);
    } else if (blues && a.degree===7 && b.degree===5) {
      edge.kind='blues-turn'; move(4,-2); move(10,-2);
    } else if (a.degree===5 && a.minor && !minorKey && (tonic || b.degree===4 && b.minor)) {
      edge.kind=tonic ? 'minor-plagal' : 'iv-to-iii';
      move(3,-1); move(0,-1);
    } else if (a.degree===10 && a.dominant && tonic && !minorKey) {
      edge.kind='backdoor'; move(10,-1); move(7,-1);
    } else if (a.dominant && step===11) {
      edge.kind='tritone-sub'; move(4,-1); move(10,1); move(7,-1);
    } else if (step===5 && a.minor && b.dominant) {
      edge.kind=a.dim?'half-diminished-preparation':'preparation'; move(10,-1);
    } else if (step===5 && (a.dominant || a.degree===7 && a.major)) {
      edge.kind=tonic?'dominant-home':b.dominant?'dominant-chain':'applied-dominant';
      move(4,1); move(10,b.minor?-2:-1); move(1,-1);
    } else if (a.degree===7 && a.major && (minorKey ? b.degree===8 && b.major : b.degree===9 && b.minor)) {
      edge.kind='deceptive'; move(4,1); move(10,-1);
    } else if (a.degree===7 && a.dominant && b.degree===4 && b.minor && !minorKey) {
      edge.kind='dominant-to-iii'; move(10,-1);
    } else if (a.degree===7 && (a.dominant || a.sus) && b.degree===5) {
      edge.kind='sidestep'; move(4,1);
    } else if (a.dim && step===1) {
      edge.kind='leading-diminished'; move(0,1); move(6,-1);
    } else if (a.degree===5 && tonic) {
      edge.kind='plagal'; move(0,-1);
    } else if (a.degree===0 && b.degree===9 && b.minor && !minorKey) {
      edge.kind='relative-minor';
    } else if (step===5 && a.minor && b.minor) {
      edge.kind='minor-cycle'; move(7,1); move(10,-2);
    } else if (a.degree===5 && b.degree===7 && a.major && (b.major || b.sus)) {
      edge.kind='predominant'; move(0,-1); move(7,-1);
    } else if (a.degree===2 && a.minor && b.degree===5 && b.minor && !minorKey) {
      edge.kind='minor-four'; move(7,-1);
    } else if (a.inversion && Math.abs(mod12(a.bass-b.bass+6)-6)<=2) {
      edge.kind='bass-step';
    }
    if (!edge.moves.length) {
      for (const p of a.pcs) {
        if (edge.common.includes(p)) continue;
        for (const d of [-1,1]) {
          const q=mod12(p+d);
          if (b.pcs.includes(q) && !edge.common.includes(q)) {
            edge.moves.push([p,q]);
            break;
          }
        }
      }
    }
    return edge;
  }

  // Performance choices, in approximate dB of touch. In a ballad lean
  // into a borrowed colour. In a bossa expose the line more quietly.
  // Keep the shuffle backbeat independent of dominant-seventh tension.
  const pianoStyles = {
    ballad: { push:2.6, fall:2.8, change:2.7, voice:1.7, depth:1.16 },
    jazz: { push:2.1, fall:1.9, change:1.5, voice:1.4, depth:1 },
    bossa: { push:1.35, fall:1.7, change:-.55, voice:1.65, depth:.8 },
    shuffle: { push:1.15, fall:.75, change:.9, voice:1.1, depth:.9 },
    neosoul: { push:1.9, fall:2.2, change:1.95, voice:1.75, depth:1 },
    pop: { push:1.65, fall:1.8, change:1.5, voice:1.2, depth:.9 }
  };

  // A pair of edges can change the meaning of both. Catch, for example,
  // the descending sixth–flat sixth–fifth across IV–iv–I, even when
  // the soprano is stationary. Only claim a line present in the chart.
  function shapePianoPaths(plans,chords,edges,profile,loop) {
    const n=plans.length;
    if (n<3) return;
    const curve = (p,level,tilt=0) => {
      p.weight+=level*profile.depth;
      p.slope+=tilt;
    };
    for (let j=0;j<n;j++) {
      if (!loop && (j===0 || j===n-1)) continue;
      const i=(j+n-1)%n,k=(j+1)%n;
      const x=edges[i],y=edges[j];
      if (!x || !y) continue;
      const a=plans[i],b=plans[j],c=plans[k];
      const left=x.kind,right=y.kind;
      const jazz=b.family==='jazz', latin=b.family==='bossa';
      let path;
      if (left==='borrowed-iv' && (right==='minor-plagal'||right==='iv-to-iii')) {
        path=right==='iv-to-iii'?'descending-thirds':'minor-plagal-line';
        curve(a,-.48,.96); curve(b,-.52,-.56);
        curve(c,c.inversion ? .3:-.48,c.inversion ? .78:0);
      } else if (right==='backdoor' && chords[i].degree===5 && chords[i].minor) {
        path='backdoor-ii-V'; curve(a,-.64,.57); curve(b,-.46,1); curve(c,-.57);
      } else if (left==='preparation' || left==='half-diminished-preparation') {
        if (right==='deceptive') {
          path='diverted-ii-V';
          curve(a,-1.04,.59); curve(b,-.97,1.13); curve(c,-1.12,1.35);
        } else if (right==='applied-dominant' || right==='dominant-home') {
          if (c.inversion) {
            path='inverted-arrival';
            curve(a,-.32,.76); curve(b,-.46,.42); curve(c,.36,.38);
          } else {
            path=chords[k].minor?'minor-ii-V-i':'ii-V-I';
            // A jazz pickup leads the downbeat. Let the bossa
            // anticipation carry over a softer left hand instead.
            curve(a,jazz ? .38:-.48,latin ? .58:.9);
            curve(b,jazz?-.39:.24,latin ? .68:-.45);
            curve(c,latin?-.4:-.68,-.36);
          }
        } else if (right==='sidestep') {
          path='open-ii-V'; curve(b,-.35,1.02);
        }
      } else if (right==='tritone-sub' && chords[i].minor && mod12(chords[i].root-chords[j].root)===1) {
        path='chromatic-ii-V-I'; curve(a,-.58,.67); curve(b,latin?-.8:.24,.48); curve(c,-.35);
      } else if (left==='blues-four' && right==='blues-home') {
        path='quick-change'; curve(b,-.72,-.58); curve(c,.77);
      } else if (left==='blues-turn' && right==='blues-home') {
        path='blues-return'; curve(a,-.53,.59); curve(b,.54,.89); curve(c,1.02,-.7);
      } else if (left==='falling-seventh' && right==='falling-seventh') {
        path='line-cliche'; curve(a,-.76,.54); curve(b,.57); curve(c,-.73);
      } else if (left==='suspension' && right==='dominant-home') {
        path='suspended-dominant'; curve(a,.56); curve(b,-.87,.72);
      } else if (left==='dominant-chain' && (right==='dominant-home'||right==='applied-dominant')) {
        path='cycle-of-fifths'; curve(a,-.93,1.1); curve(b,.5); curve(c,-.66);
      }
      if (path) b.path=path;
      for (const [p,q] of x.moves) {
        const onward=y.moves.find(([r,s])=>r===q && mod12(q-p)===mod12(s-r));
        if (!onward) continue;
        for (const [plan,tone] of [[a,p],[b,q],[c,onward[1]]]) {
          if (!plan.focus.includes(tone)) plan.focus.push(tone);
        }
        b.thread=[p,q,onward[1]];
        break;
      }
    }
  }

  function planPianoExpression(rows,{ key, style, loop=false }) {
    const family = ({jazzwaltz:'jazz',slowblues:'shuffle',funk:'neosoul',motown:'neosoul',
      folk:'ballad',sixeight:'ballad'})[style] || style;
    const profile = pianoStyles[family] || pianoStyles.pop;
    const blues = family==='shuffle';
    const minor = key.mode==='minor' || key.mode==='aeolian';
    const chords = rows.map(r=>r.rest ? null : pianoHarmony(r,key.tonic));
    const count = rows.length;
    const edges = chords.map((c,i)=>{
      const next=chords[i+1] ?? (loop && i===count-1 ? chords[0] : null);
      return c && next && !rows[i].phraseEnd ? pianoConnection(c,next,blues,minor) : null;
    });
    const {push,fall,change,voice,depth}=profile;
    const plans = chords.map((chord,i)=>{
      if (!chord) return null;
      const incoming=edges[i ? i-1 : count-1], outgoing=edges[i];
      const enter=incoming?.kind, leave=outgoing?.kind;
      const intro=!incoming, last=!outgoing;
      const arriving=['dominant-home','minor-plagal','tritone-sub','plagal','backdoor','leading-diminished'].includes(enter);
      const shade=['borrowed-iv','lower-third'].includes(enter);
      const v=['dominant-home','dominant-chain','applied-dominant','tritone-sub','backdoor','leading-diminished'].includes(leave);
      const ready=['preparation','half-diminished-preparation','predominant'].includes(leave);
      // Separate pressure from weight. A diverted resolution continues
      // the line, a tonic over its fifth still asks for the root.
      let weight=0, slope=0;
      if (intro) weight-=1.18*depth;
      if (arriving) {
        weight-=fall*(chord.inversion ? .26 : chord.degree===0 ? 1 : .54);
        slope=chord.inversion ? .85 : -.95;
      } else if (enter==='deceptive') { weight-=.36; slope=1.28; }
      else if (enter==='iv-to-iii') { weight-=.78; slope=.86; }
      else if (enter==='blues-home') { weight+=.72; slope=-.95; }
      else if (enter==='blues-four') { weight+=.94; slope=.36; }
      else if (enter==='blues-turn') { weight-=.78; slope=.42; }
      else if (enter==='hold') { weight-=1.44*depth; slope=-.55; }
      else if (enter==='suspension') { weight-=1.4; slope=-.72; }
      else if (enter==='relative-minor') weight-=1.05;
      else if (enter==='minor-cycle') { weight+=.6; slope=.7; }
      else if (enter==='bass-step') { weight-=.52; slope=.73; }
      else if (enter==='dominant-to-iii') { weight-=1.72; slope=.58; }
      else if (enter==='sidestep') { weight-=1.17; slope=.83; }
      else if (enter==='recolour' && !chord.inversion) { weight-=.85; slope=-.76; }
      else if (enter==='falling-seventh') weight+=.58;
      else if (enter==='raise-third') weight+=1.07;
      else if (enter==='applied-dominant') weight-=.88;
      if (shade || leave==='minor-plagal') { weight+=change; slope=-.74; }
      if (ready) { weight+=chord.dim ? .9 : -.26; slope=1.45*depth; }
      if (v || leave==='deceptive') {
        weight+=push*(leave==='deceptive' ? .55 : leave==='dominant-chain' ? .68 : 1);
        slope=leave==='deceptive' ? .86 : -.45;
      }
      if (leave==='suspension') { weight+=1.18; slope=.64; }
      if (leave==='minor-four') { weight-=.78; slope=1.19; }
      if (leave==='sidestep' || leave==='dominant-to-iii') { weight+=.69*push; slope=.6; }
      if (leave==='dominant-home' && chords[(i+1)%count].inversion) {
        weight-=.42*push; slope=1.08;
      }
      if (leave==='blues-turn') { weight+=2.37; slope=-.5; }
      if (leave==='blues-home') slope=.94;
      if (leave==='borrowed-iv' || leave==='lower-third') { weight-=.83; slope=.69; }
      if (chord.altered && !blues) weight+=.84;
      if (incoming?.pedal && enter!=='hold') weight-=.41;
      if (last) { weight-=chord.dominant && !blues ? .12 : 1.18; slope=-1.35; }
      const focus = new Set();
      if (shade || enter==='raise-third' || enter==='suspension' || enter==='falling-seventh' || arriving)
        for (const [,n] of incoming.moves) focus.add(n);
      if (v || ready || ['suspension','minor-plagal','iv-to-iii','minor-four','dominant-to-iii','sidestep'].includes(leave))
        for (const [n] of outgoing.moves) focus.add(n);
      if (chord.altered || shade) for (const n of chord.colours) focus.add(n);
      return { family:profile===pianoStyles.pop?'pop':family, enter:enter??'start', leave:leave??'stop',
        bass:chord.bass, inversion:chord.inversion, moves:outgoing?.moves??[],
        common:incoming?.common??[], essential:chord.essential, colours:chord.colours,
        focus:[...focus], voice, weight, slope };
    });
    // Let an approaching peak influence the pickup, and the tail of a
    // preceding one soften the rebound. Never look through a silence.
    shapePianoPaths(plans,chords,edges,profile,loop);
    const levels=plans.map(p=>p?.weight??0);
    for (const [i,p] of plans.entries()) if (p) {
      const next=(i+1)%count, prev=(i+count-1)%count;
      const after=edges[i]?levels[next]:levels[i], before=edges[prev]?levels[prev]:levels[i];
      const turn=after-before;
      const crest=rows[i].top!=null && rows[i].top>rows[prev].top && rows[i].top>rows[next].top &&
        edges[i] && edges[prev];
      p.weight=+clamp(p.weight+.11*turn+(crest ? .65 : 0),-3.9,3.85).toFixed(3);
      p.slope=+clamp(p.slope+.24*(after-levels[i]),-2.4,2.5).toFixed(3);
    }
    return plans;
  }

  // Comping cells use fractions of a beat. The arranger owns swing and
  // the recorded pocket. Slashes, break bars and actual meter boundaries
  // are settled there too. Each row is a different bar of a four-bar idea.
  const pianoIdioms = {
    jazz:     { cells: [[0, 1.5, 3.5], [.5, 2], [0, 2.5], [1, 2.5]], gate: .62, lean: 10 },
    jazzwaltz:{ cells: [[0, 1.5], [.5, 2], [1, 2.5], [0]], gate: .75, lean: 8 },
    neosoul:  { cells: [[0, 2.75], [.75, 2.5], [0, 1.5, 3.25], [.5, 2]], gate: 1.32, lean: 15 },
    funk:     { cells: [[.75, 1.5, 3.5], [.5, 2.75], [.75, 2, 3.5], [1.5, 2.75]], gate: .31, lean: -3 },
    motown:   { cells: [[1, 3], [.5, 1, 3], [1, 2.5, 3], [1, 3]], gate: .53, lean: 3 },
    bossa:    { cells: [[0, 1.5, 3], [1, 2.5], [0, 1.5, 3], [.5, 2]], gate: .86, lean: 4 },
    salsa:    { cells: [[.5, 1.5, 2, 3.5], [.5, 1, 2.5, 3.5], [.5, 1.5, 2, 3.5], [1, 2.5, 3.5]], gate: .55, lean: -4 },
    twostep:  { cells: [[1, 3], [1, 2.5, 3], [1, 3], [1, 3]], gate: .49, lean: 0 },
    house:    { cells: [[.5, 1.5, 2.5, 3.5], [.5, 2.5, 3.5]], gate: .6, lean: -2 },
    ballad:   { cells: [[0, 2.5], [0], [0, 1.5], [0]], gate: 1.8, lean: 6 },
    pop:      { cells: [[0, 1.5, 3], [0, 2.5], [0, 1.5, 3.5], [0, 2]], gate: 1.06, lean: 2 }
  };

  // Give a written line a destination. Keep the lead-in light, let a
  // long summit lean back, then take the fingers off before the handoff.
  // Input and output times are seconds. No change to pitch or note order.
  function pianoLine(line, { beat, style, replyAt = Infinity, tight = false }) {
    if (!line.length) return [];
    const peak = line.reduce((best, x, i) => {
      const weight = n => n.n + Math.min(1.5, (n.off - n.t) / beat) * 4 - (n.pass ? 6 : 0);
      return weight(x) > weight(line[best]) ? i : best;
    }, 0);
    const space = style === 'prog' ? .64 : style === 'neosoul' ? 1.26 : 1;
    const timed = line.map((e,i) => {
      const last = i === line.length - 1, climb = i < peak;
      const size = Math.min(1, (e.off - e.t) / beat);
      const weight = i === peak ? 1.14 : e.pass ? .76 : last ? .82 : climb ? .87 + .12 * i / peak : .98;
      const shift = (i === peak ? .017 : last ? .023 : climb ? -.008 : -.004) + (e.pass ? -.009 : 0);
      const t = e.t + (tight ? 0 : clamp(shift * space, -.04 * beat, .065 * beat));
      return { ...e, t, v: clamp(e.v * weight * (.93 + size * .09), .16, .88) };
    });
    return timed.map((e,i) => {
      const next = timed[i + 1], gap = next ? next.t - e.t : Infinity;
      const tail = e.pass ? -.005 : i === peak ? .044 : -.023;
      const off = next && gap <= beat && gap - (e.off - e.t) < beat * .19
        ? next.t + (e.n === next.n ? -.035 : i === peak ? .021 : -.008)
        : Math.min(e.off + tail, next ? next.t - .035 : Infinity);
      return { ...e, off: Math.min(replyAt - .055, Math.max(e.t + .065, off)) };
    });
  }

  // The hands share a pulse but need not strike or lift together. Build
  // gestures on the arranger's own grid (including triplets and swing).
  // Keep the assigned soprano on the change. Under it, the other hand
  // can complete a chord, lean into a response or leave a space.
  function pianoDuo(row, line) {
    const { grid, sub, from, to, part, style, band, bass, energy, dynamics, pitches,
      tight, low, pcs, recall, written } = row;
    const start = grid[from], end = grid[to], beats = (to - from) / sub;
    const beat = (end - start) / beats, solo = !bass && !band.length;
    const top = Math.max(...pitches), root = pcs[0], closing = recall.last;
    const blues = style === 'shuffle', latin = style === 'bossa', slow = part === 'ballad';
    const phase = line.bar % 4, turn = recall.return;
    const lift = closing || phase === 3;
    const level = (.395 + .048 * energy) * dynamics *
      (recall.expression ? 1 : [.92, 1.02, 1.08, .89][phase]);
    const notes = [], steps = new Set();
    const stats = { part, shared:0, yielded:0, replies:0, quoted:false };
    const stepsAt = b => from + Math.floor(b) * sub + (b % 1 ? Math.ceil(sub / 2) : 0);
    const slot = b => Math.min(to, stepsAt(b));
    const time = b => grid[slot(b)];
    const guitar = e => e.inst === 'gtr' || e.inst === 'gtr2';
    const crowded = b => band.some(e => guitar(e) && Math.abs(time(b) - e.t) < .065);
    const colour = (n, interval) => mod12(n - root) === interval;
    const degrees = [];
    for (let n = 42; n <= 83; n++) if (pcs.includes(mod12(n))) degrees.push(n);
    const near = (wanted, from, to) => degrees.filter(n => n >= from && n <= to)
      .sort((a,b) => Math.abs(a-wanted) - Math.abs(b-wanted))[0];
    const lower = near(top-3, top-7, top-2) ?? pitches[0];
    const below = near(lower-3, lower-7, lower-2) ?? lower;
    const high = written ? lower : near(top+3,top+2,top+6) ?? top;
    // Find a small move into the next harmony. Preserve a common note
    // as the destination instead of reattacking it on every subdivision.
    const target = line.top ?? top;
    const distance = n => Math.min(...line.next.map(pc => Math.abs(mod12(n - pc + 6) - 6)));
    const walk = degrees.filter(n => n >= top-7 && n <= high && n !== top).sort((a,b) => {
      const cost = n => 2 * distance(n) + Math.abs(target - n) + .3 * Math.abs(top - n);
      return cost(a) - cost(b);
    })[0] ?? lower;
    // With a bassist the left hand can take a third and seventh instead
    // of doubling the root. Keep at least a tone below the moving voice.
    const guides = pcs.filter(n => [3,4,10,11].some(k => colour(n,k)));
    const shell = (guides.length > 1 ? guides : pcs.slice(1,3)).map(pc => {
      let n = 51 + mod12(pc-51);
      if (n > top-5 && n >= 60) n -= 12;
      return n;
    }).filter(n => n < top-2).sort((a,b) => a-b);
    const pair = shell.length ? shell : [pitches[0]];
    const press = (n,t,off,v) => {
      t = Math.max(start,t);
      off = Math.min(end-.009,off);
      if (off-t < .057) return;
      notes.push({ n, t, off, v:clamp(v,.14,.89) });
    };
    // One tempo curve bends both hands between barlines. It vanishes
    // at the boundaries. With a band use the player's actual contact.
    const at = (b,hand,weight) => {
      const t = time(b);
      if (tight) return t;
      const partner = band.find(e => Math.abs(t-e.t)<.042 &&
        (e.inst === 'bass' || e.inst === 'drums' && ['K','R','S','X','H'].includes(e.p)));
      const pulse = partner ? clamp(partner.t-t,-.024,.024)*.64 : 0;
      const p = b/beats;
      const curve = solo ? beat * (
        (closing ? .138 : [0,.069,.023,.084][phase]) * (1-p) +
        Math.sin(Math.PI*p) * ((closing ? -.075 : phase === 2 ? -.093 : .018) +
          .049*Math.sin(2*Math.PI*p))) : 0;
      const accent = hand === 'left' ? -.003 : solo ? [.023,.009,.015,.028][phase]
        : slow ? .013 : latin ? -.004 : blues ? .009 : .014;
      const lead = b % 1 ? -.012 : .003;
      const shape = (weight - .86) * -.033 + (lift ? p * .026 : 0);
      return t + curve + pulse + accent + (b ? lead + shape : 0);
    };
    const play = (b,ns,len,v,hand='right') => {
      if (b >= beats || slot(b) >= to || !ns.length) return;
      const values = [...new Set(ns)].sort((a,b)=>a-b);
      const together = crowded(b);
      if (together && b && (hand === 'left' || v < .89)) { stats.yielded++; return; }
      if (together) stats.shared++;
      steps.add(slot(b)-from);
      const t = at(b,hand,v);
      const stop = Math.min(end-.014,t+beat*len);
      const roll = tight ? 0 : slow ? (solo ? .018 : .011) : latin ? .0035 : .006;
      for (const [i,n] of values.entries()) {
        const last = i === values.length-1;
        const pressure = (last ? 1 : .78) * (together ? .85 : 1) *
          (hand==='left' && !slow ? .92 : 1);
        press(n,t+i*roll,stop-(last ? 0 : .028),level*v*pressure);
      }
    };
    const sing = (b,n,len,v) => play(b,[n],len,v);
    const left = (b,len,v) => play(b,pair,len,v,'left');
    const answer = (b,n,len,v) => {
      if (b >= beats) return;
      if (crowded(b)) { stats.yielded++; return; }
      stats.replies++;
      sing(b,n,len,v);
    };

    if (slow) {
      // A broken bass figure continues underneath the singing hand.
      // The upper note may be held across several left-hand strokes.
      if (!bass) {
        const base = low >= top-10 ? low-12 : low;
        const fifth = near(base+7,base+3,Math.min(base+10,lower-2));
        const third = pcs.find(n=>colour(n,3) || colour(n,4));
        const tenth = near(third!=null ? base+11+mod12(third-base+1) : base+15,
          base+11,Math.min(base+17,lower-2));
        play(0,[base],beats-.1,.72,'left');
        if (fifth != null) play(phase===1 || closing ? 1 : .5,[fifth],1.64,.55,'left');
        if (tenth != null && !closing) play(phase===1 ? 1.5 : 1,[tenth],1.58,.67,'left');
        if (!closing && beats>=4 && fifth != null && phase===0)
          play(2.5,[fifth],.86,.49,'left');
      } else {
        left(0,closing ? 2.56 : 1.45,.75);
        if (!lift && !line.stay) play(2,[pair.at(-1)],1.3,.58,'left');
      }
      const under = pitches.filter(n=>n<top-2 && n>=top-10 && (!bass || !pair.includes(n)));
      // Let a continuing soprano wait for the inner voice. On a new
      // phrase, unfold the harmony from its bass instead of punching
      // three notes with the same hammer velocity at every barline.
      const spread = solo && beats>=3 && (phase===0 || phase===2);
      const open = !spread && (phase%2 || turn || solo) ? under.slice(-1) : [];
      if (spread && under.length) {
        const guide = under.find(n=>colour(n,10)||colour(n,11)) ?? under[0];
        play(phase===0 ? 1.5 : .5,[guide],1.07,.68);
      }
      const late = solo && line.continuation && beats>=3;
      play(late ? .5 : 0,[...open,top],closing ? beats-.11 : phase===1 ? 1.53 : 2.03,
        closing ? .81 : late ? .83 : phase===2 ? .96 : .99);
      if (!closing && beats>=3) {
        // Connect a third with a step only if the intervening pitch
        // belongs to the next harmony. Resolve it within this bar.
        const step = [top-1,top-2].find(n=>n>lower && n-lower<=2 && line.next.includes(mod12(n)));
        if (phase===1) {
          answer(1.5,step ?? lower,.53,.76);
          answer(2,step ? lower : below,1.33,.89);
          if (target!==top && walk!==lower && walk!==below) answer(3.5,walk,.43,.65);
        } else if (phase===2) {
          answer(2,lower,.57,.84);
          answer(2.5,below,.52,.68);
          if (beats>=4) answer(3,turn%2 ? walk : top,.86,.91);
        } else if (step && !turn) {
          answer(2,step,.49,.77);
          answer(2.5,lower,1.06,.87);
        } else if (solo && energy>=3 && top-lower<=4) {
          answer(2,lower,.55,.77);
          answer(2.5,below,.54,.66);
          answer(3,walk,.97,.88);
        } else answer(2.5,turn%2 && !written ? high : walk,1.32,.82);
      } else if (closing && beats>=3 && under.length) {
        play(2,[under.at(-1)],beats-2-.16,.53,'left');
      }
    } else if (latin && row.group && !written) {
      // The guitarist carries the cross-stick pattern. Sing through
      // its gaps, leaving the fourth beat clear for the bass approach.
      const f=row.phrase, spare=f.role==='space', reply=f.role==='answer';
      const rise=(f.motif>0)!==!!f.cycle;
      const opening=reply && beats>2 ? .5 : 0;
      const length=spare ? 1.22 : f.bar%2 ? 1.57 : 1.12;
      if (!crowded(0)) left(0,length,.7);
      sing(opening,reply && rise ? lower : top,length,spare ? .76 : .94);
      if (!spare && beats>2) {
        answer(2,reply && rise ? high : lower,f.bar%2 ? 1.21 : .49,.83);
        if (!(f.bar%2) && !f.pickup) answer(2.5,reply ? walk : top,1.03,.78);
      }
    } else if (latin) {
      // Two-bar syncopation in the left hand, a longer line across it.
      if (phase%2===0) {
        left(0,.68,.82); left(1.5,.84,.71);
        if (!closing && !line.continuation) left(3,.47,.69);
        sing(line.continuation ? .5 : 0,top,line.continuation ? .85 : 1.45,.98);
        answer(1.5,lower,.43,.82);
        if (!line.continuation) answer(2,phase===2 ? below : top,1.04,.91);
        if (!lift && !line.stay) answer(line.continuation ? 2.5 : 3.5,walk,
          line.continuation ? 1.18 : .42,.76);
      } else {
        left(1,.49,.72); left(2.5,.87,.81);
        if (!line.held) left(0,.43,.64);
        sing(line.held ? .5 : 0,top,closing ? 2.8 : 1.62,.95);
        if (!closing) {
          answer(2,lower,.45,.73);
          answer(2.5,phase===3 && walk!==lower ? walk : below,1.15,.88);
        }
      }
    } else if (blues) {
      // The hats already play the long-short subdivision. Use a crushed
      // minor third into the major third only on dominant chords.
      const third = degrees.find(n=>n>=64 && colour(n,4));
      const dominant = third != null && pcs.some(n=>colour(n,10));
      const snap = b => {
        if (b>=beats || crowded(b)) return;
        if (!dominant || written || tight) { answer(b,lower,.54,.88); return; }
        const t = at(b,'right',1);
        if (end-t<.19) return;
        const fifth = degrees.find(n=>n>third && n<=third+5 && colour(n,7));
        steps.add(slot(b)-from);
        press(third-1,t,t+.075,.56*level);
        press(third,t+.037,t+.56*beat,level);
        if (fifth) press(fifth,t+.009,t+.5*beat,.84*level);
      };
      // Trade a short call for a lower answer. Save a longer descending
      // figure for the turnaround or the second chorus of a twelve-bar.
      const chorus = recall.distance>=12;
      const home = 65 + mod12(line.origin-65);
      const lick = !written && dominant && [0,5,7].includes(mod12(root-line.origin));
      left(0,line.held ? .41 : .82,.78);
      sing(0,top,lift ? 1.45 : .82,phase===1 ? .89 : .99);
      if (!closing && lick && (line.bar%12===10 || chorus && phase===2)) {
        const run = chorus ? [7,5,3,4,0] : [4,3,0,-2,-5];
        for (const [k,n] of run.entries()) answer(1+k/2,home+n,k%2 ? .31 : .55,[.97,.72,.88,.81,.94][k]);
        left(2.5,.43,.67);
      } else if (!closing && phase===0) {
        left(1,.34,.63);
        snap(1.5);
        if (chorus) answer(2,high,1.12,.89);
        else answer(2.5,walk,.75,.81);
        left(3,.35,.66);
      } else if (!closing && phase===1) {
        left(1,.38,.7);
        if (!line.held) answer(1.5,lower,.37,.71);
        answer(2,chorus ? high : top,1.18,.94);
        left(2.5,.4,.54);
      } else if (!closing && phase===2) {
        snap(1);
        answer(1.5,high,.37,.72);
        answer(2,top,.71,.98);
        left(3,.32,.68);
      } else if (!closing) {
        left(1.5,.51,.62);
        if (line.stay || chorus) snap(3);
      }
    } else if (row.swing && style==='jazz' && !written) {
      // Trade the Charleston's long-short shape with the ride. The
      // pianist's offbeats come from the arranger's tempo-dependent grid.
      // Count across passes, including one- and two-bar vamps.
      const {bar,space,variation,open} = row.swing;
      const frame=row.phrase;
      const takeBack=frame?.role==='return', contrast=frame?.role==='answer';
      const place=frame ? frame.bar%8 : (bar + Math.floor(line.bar)) % 8;
      const reply = open && variation && (place===1 || place===5);
      const shift = variation && (place>=4 || contrast);
      const short = space===2 || crowded(0);
      const hit = (b,n,len,v) => {
        left(b,Math.max(.32,len*.74),v*.86);
        sing(b,n,len,v);
      };
      if (frame?.role==='space') {
        // Give the walk a whole beat in the clear. Keep a quiet third
        // and seventh so a long solo never loses the harmony.
        if (beats<=2) left(from ? 0 : .5,.79,.63);
        else if (!place || closing) {
          left(0,1.14,.61);
          sing(0,top,1.49,.73);
        } else if (!line.held || place%2===0) {
          left(place%2 ? 1.5 : .5,.86,.68);
        }
      } else if (beats<=2) {
        // Give the second change its own downbeat and leave the pickup
        // to the bass. Never carry the old third into the next chord.
        const entry=short || from || takeBack ? 0 : .5;
        hit(entry,top,from ? .94 : .58,from ? .91 : .78);
        if (from && contrast && !short && !closing && frame.lift) answer(1,walk,.54,.7);
      } else if (contrast && !short && !closing) {
        // Echo the bass player's direction in a higher register. Answer
        // the ride on its skip note and hold off the next downbeat.
        const rise=(frame.motif>0) !== !!frame.cycle;
        left(place%2 ? 0 : .5,place%2 ? .77 : .56,.76);
        if (!frame.lift) {
          answer(.5,rise ? lower : top,.51,.77);
          answer(1,rise ? top : lower,.89,.94);
          if (place%2) answer(2.5,walk,.56,.72);
        } else {
          answer(1,rise ? top : high,.69,.81);
          answer(1.5,rise ? high : top,.4,.72);
          hit(2,walk,.94,.91);
        }
      } else if (takeBack && place%4===0) {
        // Same long-short opening in the original register. Soften the
        // second stroke and let it hang past the ride.
        hit(0,top,1.33,.92);
        if (!short) answer(1.5,lower,.84,.77);
      } else if (takeBack && reply && !short) {
        left(0,.69,.68);
        answer(.5,top,.53,.72);
        answer(1,lower,1.34,.91);
      } else if (lift || place%4===3) {
        // Resolve in the top voice first, then let the shell settle
        // under it. Vary the length of the breath before the pickup.
        sing(0,top,closing ? 2.23 : shift ? .96 : 1.52,closing ? .88 : .83);
        left(!short && shift ? .5 : 0,closing ? 1.47 : .66,.64);
        if (space===0 && !closing) left(2.5,.39,.59);
      } else if (reply && !short) {
        left(0,.51,.71);
        // Recall the first three-note figure with its interval inverted
        // on the next A. Spend beat four listening for the next change.
        answer(.5,shift ? lower : top,.54,.78);
        answer(1,shift ? top : lower,.81,.95);
        if (variation===2 && !crowded(2)) {
          answer(1.5,shift ? high : below,.36,.67);
          answer(2,walk,.62,.83);
        }
      } else {
        const start = shift && !short ? .5 : 0;
        if (!short && variation && place%4===2) {
          left(0,.86,.71);
          sing(.5,top,shift ? 1.12 : .72,.89);
        } else hit(start,top,short ? .68 : 1.14,place%2 ? .84 : .97);
        if (!short && (space===0 || place%2===0))
          hit(shift ? 2 : 1.5,place%4===2 ? walk : lower,.48,.7);
        else if (short && reply && !crowded(2.5)) answer(2.5,walk,.49,.76);
      }
    } else {
      // Leave the ride a beat to answer. On two changes in a bar one
      // isolated chord and a pickup are enough to mark the handover.
      const waltz = style==='jazzwaltz';
      const late = (line.held || line.continuation) && phase%2 && beats>=2;
      const response = waltz && line.bar%8>=4;
      left(!late && waltz && phase===1 ? .5 : 0,phase%2 ? .8 : .48,.76);
      sing(late ? .5 : 0,top,closing ? beats-.33 : phase===2 ? .94 : 1.41,late ? .84 : .99);
      if (!closing && beats>2) {
        if (response && phase===0) {
          answer(1,lower,.62,.74);
          left(1.5,.51,.67);
          answer(1.5,top,1.2,.94);
        } else if (response && phase===1) {
          left(1.5,.41,.73);
        } else if (phase===0) {
          left(1.5,.4,.62);
          answer(1.5,lower,.37,.76);
          answer(2,turn%2 ? walk : below,.83,.89);
          if (!waltz) left(3.5,.32,.62);
        } else if (phase===2) {
          answer(1,high,.55,.86);
          answer(1.5,below,.38,.69);
          left(2,.48,.71);
          if (response) answer(2.5,walk,.31,.73);
          else answer(2,lower,.74,.92);
        } else if (lift) {
          left(1.5,.43,.64);
        } else {
          left(2,.54,.74);
          answer(1.5,walk,1.09,.82);
          if (!waltz) answer(3,lower,.66,.74);
        }
      } else if (!lift && beats===2 && phase%2) answer(1.5,walk,.34,.74);
    }
    stats.steps = [...steps].sort((a,b)=>a-b);
    // Hands are written separately. Resolve a shared key in actual
    // time order, sustaining simultaneous contacts and lifting for repeats.
    const held = new Map(), strikes = [];
    for (const note of notes.sort((a,b)=>a.t-b.t)) {
      const prev = held.get(note.n);
      if (prev && note.t - prev.t < .095) {
        prev.v = Math.max(prev.v,note.v);
        prev.off = Math.max(prev.off,note.off);
        continue;
      }
      if (prev) prev.off = Math.min(prev.off,note.t-.022);
      held.set(note.n,note);
      strikes.push(note);
    }
    return { notes:strikes, stats };
  }

  // A good grip can still lose its sixth or ninth when the player
  // breaks it into a line. Place missing voices on existing gestures,
  // avoiding doubled roots, hand stretches and another accented onset.
  function completeColour(row,notes,plan) {
    if (!notes.length || !['comp','ballad','block'].includes(row.part)) return;
    const { grid, sub, from, to, pitches, band, tight }=row;
    const start=grid[from], end=grid[to], beat=grid[sub]-grid[0];
    const top=Math.max(...pitches);
    const heard=new Set(notes.map(n=>mod12(n.n)));
    const missing=plan.essential.filter(pc=>!heard.has(pc));
    const contacts=notes.slice().sort((a,b)=>a.t-b.t);
    for (const pc of missing.slice(0,2)) {
      let best;
      for (const hand of contacts) {
        if (hand.t>Math.min(end-.16,start+beat*2.2)) break;
        if (band.some(e=>(e.inst==='gtr'||e.inst==='gtr2') && Math.abs(e.t-hand.t)<.06)) continue;
        const group=notes.filter(e=>Math.abs(e.t-hand.t)<.046);
        if (group.length>=4) continue;
        for (let n=48+pc; n<top; n+=12) {
          if (n<50 || !group.some(e=>Math.abs(n-e.n)<=11)) continue;
          if (group.some(e=>Math.abs(e.n-n)<(n<55?3:2))) continue;
          const score=.27*Math.abs(n-61)+.48*group.length+.96*(hand.t-start)/beat
            -(pitches.includes(n)?1.3:0);
          if (!best || score<best.score) best={n,hand,score};
        }
      }
      if (!best) continue;
      const {n,hand}=best;
      const t=hand.t+(tight?0:.004);
      const length=Math.min(beat*1.4,Math.max(.45*beat,hand.off-hand.t));
      notes.push({n,t,off:Math.min(end-.016,t+length),v:Math.min(.56,hand.v*.83)});
    }
    notes.sort((a,b)=>a.t-b.t);
  }

  const isGrand = voice => voice==='piano' || voice==='moonlight' || voice==='meta';
  function expressPiano(row,result) {
    const plan=row.recall.expression;
    if (!plan || !isGrand(row.voice) || !result.notes.length) return result;
    const {grid,from,to,pitches,energy,ending}=row;
    const start=grid[from],end=grid[to],top=Math.max(...pitches);
    const notes=result.notes;
    if (!ending) completeColour(row,notes,plan);
    const leads=notes.filter(n=>n.n===top);
    const solo=!row.bass && !row.band.length;
    const short=plan.family==='shuffle' || plan.family==='bossa';
    const first=Math.min(...notes.map(n=>n.t));
    const opening=notes.filter(n=>n.t-first<.05).length;
    const line=plan.thread?.[1];
    const beat=row.grid[row.sub]-row.grid[0];
    for (const e of notes) {
      const p=mod12(e.n), melody=e.n===top, entry=e.t-first<.05;
      const position=(e.t-start)/(end-start);
      const held=plan.common.includes(p), moving=plan.focus.includes(p);
      // The pressure of a melodic arrival is independent of the level
      // of the accompaniment. Don't accent every repeat of the top.
      let db=ending ? (solo?-3.4:-1.65) : plan.weight + plan.slope*(position-.24);
      if (!ending) {
        if (melody) db+=e===leads[0] ? (short ? .58:1.02) : -.55;
        else if (e.n<49) db-=.78;
        else if (position>.08 && !moving) db-=short ? .56:.89;
        if (moving) db+=plan.voice*(melody ? .77:1);
        else if (held) db-=melody ? .46:1.32;
        else if (plan.colours.includes(p)) db+=.75;
        if (line!=null) db+=p===line ? .92 : entry ? -.77 : -.29;
        if (plan.family==='bossa' && position>.15 && moving) db+=.68;
        if (plan.family==='jazz' && !melody && entry) db-=.51;
        if (plan.family==='neosoul' && plan.weight>1 && !melody) db-=.57;
        if (entry) db-=Math.max(0,opening-2)*.52;
        if (energy>3 && melody && !held) db+=.48;
        if (plan.family==='shuffle' && !row.pcs.includes(p)) db-=.77;
        // Shape a lift or a tenuto without moving any attack. Leave
        // room to reset the hammer before the same key sounds again.
        if (!row.tight && e.off-e.t>.145) {
          const next=notes.find(x=>x.n===e.n && x.t>e.t);
          const room=Math.min(end-.009,next ? next.t-.024 : end);
          const length=p===line ? .16 : moving ? (short ? .043:.09) :
            held && !melody ? -.059 : plan.slope<-.8 && !melody ? -.047 : 0;
          e.off=clamp(e.off+length*beat,e.t+.075,room);
        }
      }
      // The sampler also changes timbre with strike velocity. Reserve
      // the strong layers for peaks and retain quiet answer notes.
      const v=e.v*10**(clamp(db,-6,5.7)/25);
      e.v=v>.73 ? .73+.115*Math.tanh((v-.73)/.115) : Math.max(.15,v);
    }
    return result;
  }

  function playPiano(row, opts = {}) {
    const { style, part, recall, voice, ending, bass } = row;
    const line = recall.line;
    const acoustic = isGrand(voice) && !ending && line;
    const duo = part==='ballad' || bass && part==='comp' && ['bossa','jazzwaltz','jazz','shuffle'].includes(style);
    if (acoustic && duo) return expressPiano(row,pianoDuo(row,line));
    const result = keyCells(row,opts);
    if (acoustic && style==='neosoul' && part==='comp') {
      const {grid,from,to,sub,tight} = row;
      const first=grid[from],end=grid[to],beat=grid[sub]-grid[0];
      const bar=line.bar%4;
      const shade=recall.expression ? 1 : [.93,1.035,1.07,.93][bar];
      for (const note of result.notes) {
        const p = (note.t-first)/beat;
        const emphasis = p<.08 ? 1 : p<1.3 ? .84 : p<2 ? 1.08 : .95;
        const drift = tight || p<.08 ? 0 : beat * (p<1.3 ? .012 : p<2 ? -.018 : .019);
        note.t = Math.max(first,note.t+drift);
        note.off = Math.min(end-.009,Math.max(note.t+.055,note.off+drift));
        note.v = clamp(note.v * shade * emphasis,.14,.89);
      }
    }
    return expressPiano(row,result);
  }

  function keyCells(row, opts) {
    const { grid, sub, from, to, part, voice, pitches, bass, pcs, energy, low, recall,
      band, style, groups, tight, left, ending, dynamics, busy, approach, written } = row;
    const beat = grid[sub] - grid[0], steps = grid.length - 1, span = to - from;
    const end = grid[to], first = grid[from];
    const idiom = pianoIdioms[style] || (part === 'ballad' ? pianoIdioms.ballad : pianoIdioms.pop);
    const phrase = recall.phase, returning = recall.return > 0;
    const air = recall.last, soft = part === 'pad' || part === 'ballad';
    const grand = isGrand(voice);
    const soul = grand && style === 'neosoul' && part === 'comp';
    const shape = Math.min(1, (end - first) / Math.max(beat, .25));
    const attacks = new Map(), out = [];
    const voices = [...pitches].sort((a,b) => a-b);
    const top = voices[voices.length - 1];
    // Open a tight upper cluster between the hands. The bass owns the
    // bottom octave, and the melody and guide tones keep their identity.
    if (soul && bass && voices.length >= 3 && voices[0] >= 64 && top - voices[0] <= 9)
      voices[0] -= 12;
    // Pick out a line below the melody in the right hand. Use the
    // chord's allowed notes, including tones omitted by the grip.
    const innerLine = [];
    if (soul) for (let n = top - 10; n <= top - 2; n++)
      if (n >= 52 && n > voices[0] && pcs.includes(mod12(n)) &&
          !innerLine.some(p => Math.abs(n - p) < 2)) innerLine.push(n);
    const near = (time, lane, radius) => band.filter(e => Math.abs(e.t - time) < radius && lane(e));
    const guitar = e => e.inst === 'gtr' || e.inst === 'gtr2';
    const rhythm = e => e.inst === 'bass' || (e.inst === 'drums' && ['S','K','X'].includes(e.p));
    const fill = band.filter(e => e.inst === 'drums' && /^(T|F|M|C)/.test(e.p) && e.t > end - beat).length;
    const lock = st => near(grid[st], rhythm, .042);
    const strums = st => near(grid[st], guitar, .059).length;
    const stats = { part, yielded: 0, shared: 0, replies: 0, steps: [] };
    const mark = (st, role) => {
      if (st >= from && st < to && end - grid[st] >= .085 && !attacks.has(st)) attacks.set(st, role);
    };
    // A stable accent pattern shapes the phrase. The last gesture changes
    // on a return, while the opening rhythm stays recognisable.
    if (ending || part === 'pad' || part === 'ballad' || part === 'block') {
      mark(from, 'land');
      if (!ending && part === 'block' && span >= sub * 3 && energy >= 3) {
        mark(from + Math.round(span * .5), air ? 'echo' : 'reply');
      } else if (!ending && part === 'ballad' && span >= sub * 3 && !air && !written) {
        // Revoice the held harmony after the bass leaves. Let the
        // player breathe on the last bar instead of filling every gap.
        let answer = from + Math.round(span * (phrase % 2 ? .625 : .5));
        if (phrase % 2 && lock(answer).some(e => e.inst === 'bass')) {
          answer = from + Math.round(span * .75);
          stats.replies++;
        }
        if (bass && !strums(answer) && !lock(answer).some(e => e.inst === 'bass')) {
          mark(answer, 'inside');
          if (phrase % 2 && end - grid[answer] > .48)
            mark(from + Math.round(span * .875), 'echo');
        } else if (!bass && returning && phrase % 2) mark(answer, 'echo');
      }
    } else if (soul) {
      // The third may be the only thing that moves over a pedal bass.
      // Land the whole change, then answer with a much smaller gesture.
      mark(from, 'land');
      const hop = Math.max(1, Math.round(sub / 2));
      const prior = opts.previous;
      stats.quoted = !!(prior?.part === part && prior.steps.length && !written);
      const full = span >= 3 * sub;
      const run = !written && innerLine.length >= 3 && sub >= 3 && phrase % 2 === 0;
      const response = full ? (run ? [sub, sub + hop, 2 * sub + hop] : [sub + hop, 2 * sub + hop])
        : [sub + hop];
      const ideas = stats.quoted ? prior.steps.slice(1) : response;
      for (const [i,offset] of ideas.entries()) {
        let st = from + offset;
        if (st >= to || air || end - grid[st] < .15 || !full && (from || phrase !== 2) ||
            i && (busy + energy < 2 || fill >= 2)) continue;
        if (strums(st)) {
          // Keep the downbeat. Rest or move the answer to the next beat,
          // without crowding another reply or dragging it into the change.
          const space = st + hop;
          if (space >= to || strums(space) || end - grid[space] < .18 ||
              ideas[i+1] != null && space >= from + ideas[i+1]) { stats.yielded++; continue; }
          st = space;
          stats.replies++;
        }
        mark(st, written ? 'reply' : !full ? 'pickup' : i === ideas.length - 1 ? 'reply' : 'inside');
      }
    } else if (row.group && !written && ['comp','pulse'].includes(part)) {
      const reggae=style==='reggae';
      const hits=row.group.keys.filter(st=>st>=from && st<to);
      if (!hits.length) hits.push(reggae && from+2<to ? from+2 : from);
      for (const [j,st] of hits.entries()) {
        if (j && (strums(st) || (busy<0 || air) && st>=12 || fill>=2 && st>=12)) continue;
        mark(st,!j ? 'land' : reggae ? st===13 ? 'echo' : 'inside' :
          j===hits.length-1 ? 'echo' : 'inside');
      }
    } else if (part === 'pulse' || part === 'arp') {
      const every = Math.max(1, sub === 3 ? 2 : Math.round(sub / 2));
      for (let st = from; st < to; st += every) {
        const on = (st - from) % (2 * sub) === 0;
        if (st !== from && (air && st + every >= to || !on && (strums(st) >= 2 || fill >= 2 && st >= to - sub))) {
          stats.yielded++;
          continue;
        }
        mark(st, part === 'arp' ? 'single' : on ? 'land' : (st - from) % sub ? 'echo' : 'inside');
      }
    } else {
      let cell = idiom.cells[phrase % idiom.cells.length];
      // Use the song's written grouping for asymmetric bars, rotating
      // between a group head and its answering subdivision.
      if (groups?.length > 1 && (steps / sub > 4 || style === 'math58')) {
        let at = 0;
        cell = groups.map((size, i) => { const st = at + ((i + phrase) % 2 ? Math.min(.5, size / 2) : 0); at += size; return st; });
      }
      const prior = opts.previous;
      // A return can remember a hole the guitar left in the opening.
      // Reconsider it against today's strokes before committing to it.
      const quote = prior?.part === part && prior.steps.length > 0 && !written;
      const idea = quote ? prior.steps.map(st => st + from).filter(st => st < to)
        : cell.map(x => Math.round(x * sub)).filter(st => st >= from && st < to);
      stats.quoted = !!quote;
      if (!idea.length || (idea[0] > from && ((!quote && idea[0] - from > sub) || written || !bass))) idea.unshift(from);
      if (returning && idea.length > 1 && !air && phrase % 2 && recall.return % 2) {
        idea[idea.length - 1] = Math.min(to - 1, idea[idea.length - 1] + Math.max(1, Math.floor(sub / 2)));
      }
      const short = energy + busy <= 2;
      for (const [j, st] of idea.entries()) {
        if (j && (air && st >= to - sub || short && j > 1 || fill >= 2 && st >= to - sub)) {
          stats.yielded++;
          continue;
        }
        const deliberate = st === from && (phrase === 0 || written || !bass || approach);
        const crowd = strums(st);
        let play = st;
        // Yield a repeated stab to a guitarist or a drum fill. A single
        // held downbeat can still be a deliberate ensemble accent.
        if (crowd && !deliberate && !['salsa','bossa','house','twostep'].includes(style)) {
          const hop = sub === 3 ? 2 : Math.max(1, Math.round(sub / 2));
          const space = [st + hop, st - hop].find(x => x >= from && x < to && !strums(x) &&
            (!attacks.size || x > Math.max(...attacks.keys())) &&
            end - grid[x] >= .13 && !idea.includes(x) && !attacks.has(x) &&
            [...attacks.keys()].every(k => Math.abs(grid[k] - grid[x]) > .16));
          if (space != null) { play = space; stats.replies++; }
          else if (attacks.size) { stats.yielded++; continue; }
        }
        mark(play, !j ? 'land' : returning && j === idea.length - 1 && !written ? 'echo' : 'reply');
      }
      if (!attacks.size) mark(from, 'land');
    }
    const entries = [...attacks].sort((a,b) => a[0] - b[0]);
    const add = (n, t, off, v) => {
      t = Math.max(first, t);
      off = Math.min(end - .006, off);
      if (off - t >= .055) out.push({ n, t, off, v: clamp(v, .14, .92) });
    };
    const level = (.44 + .048 * energy) * dynamics * (voice === 'ep' ? 1.04 : 1);
    const exposed = !bass && !band.length && soft;
    for (let j = 0; j < entries.length; j++) {
      const [st, role] = entries[j], time = grid[st], strong = role === 'land';
      const joint = lock(st), count = strums(st);
      if (count) stats.shared++;
      stats.steps.push(st - from);
      const down = near(time, e => e.inst === 'bass', .04)[0];
      const backbeat = joint.find(e => e.inst === 'drums' && e.p !== 'K');
      const partner = down || backbeat || joint[0];
      const push = partner ? clamp(partner.t - time, -.018, .018) : 0;
      const lift = air && j === entries.length - 1;
      const lean = (idiom.lean + (lift ? 5 : 0) + (role === 'echo' ? -5 : 0)) * .001;
      const rubato = exposed && !tight ? beat * (air ? .095 : phrase % 2 ? .042 : .012) : 0;
      // Follow the player's contact, not the sum of a late comping
      // offset, a rolled chord and a second independent tempo curve.
      const pocket = grand ? clamp(.72 * push + .23 * lean, -.011, .012)
        : rubato + .55 * push + .45 * (opts.comp?.(st) || 0) + lean;
      const base = time + (tight ? 0 : pocket);
      const next = entries[j + 1] ? grid[entries[j + 1][0]] : end;
      const pressed = role === 'echo' || role === 'inside' || role === 'pickup';
      const up = (phrase + j + recall.return) % 3 !== 1;
      let notes = voices;
      if (grand && ending && !bass && voices.length >= 4)
        notes = [voices[0], voices[1], top];
      if (!written && role === 'echo') notes = [up ? top : voices[Math.max(0, voices.length - 2)]];
      if (role === 'inside') notes = soft ? [voices[Math.min(1, voices.length - 1)]] : voices.slice(0, 2);
      if (soul && !strong) {
        const high = innerLine.at(-1) ?? voices.at(-2) ?? top;
        const middle = innerLine.at(-2) ?? high;
        if (role === 'pickup') notes = [middle];
        else if (role === 'inside') notes = [entries[j+1]?.[1] === 'inside' ? innerLine.at(-3) ?? high : middle];
        else if (written) notes = [top];
        else if (returning) notes = [...new Set([middle,top])];
        else notes = [middle === high ? top : high];
      }
      if (role === 'single') {
        const path = [0, 1, voices.length - 1, 1, 0, voices.length - 1, 1, 0];
        notes = [voices[Math.min(voices.length - 1, path[j % path.length])]];
      }
      const punch = !soft && !ending && (backbeat || (joint.length > 1 && !returning));
      const spread = grand ? (ending ? .016 : punch ? .004 : strong && soft ? .011 : .007) * shape :
        (ending ? .083 : punch ? .002 : strong && soft ? .038 : pressed ? .007 : .016) *
        (voice === 'ep' ? .78 : 1) * (.82 + .11 * ((j + 2 * phrase + recall.return) % 4)) * shape;
      const accent = (.86 + (strong ? .146 : 0) + (backbeat ? .067 : 0) + (approach ? .042 : 0)
        + (returning && !air ? .036 : 0) - (ending ? .115 : 0)
        - (count ? Math.min(.14, .035 * count) : 0) - (lift ? .055 : 0) - (pressed ? .068 : 0));
      const hold = soft || part === 'block' || ending;
      const duration = hold ? end - time : soul ? beat * (strong ? 1.84 : pressed ? .65 : .88) : Math.min(end - time,
        beat * ((!written && row.group?.gate) || (part === 'pulse' ? .62 : part === 'arp' ? .91 : idiom.gate)) * (strong ? 1.12 : .84));
      for (const [k,n] of notes.entries()) {
        const height = notes.length > 1 ? k / (notes.length - 1) : 1;
        const sing = n === top;
        const delay = grand && notes.length === 1 ? 0 : spread * (up ? height ** 1.45 : (1 - height) ** 1.4);
        const t = base + delay;
        const weight = grand ? (sing ? strong ? 1.02 : .91 : notes.length === 1 ? 1.06 : height === 0 ? .87 : .81)
          : sing ? (strong ? 1.106 : .975) : notes.length === 1 ? .91 :
          punch ? .946 : height === 0 ? .868 : returning && !strong ? 1.012 : .756;
        // Top voice carries through a quiet answer. The fingers below
        // change earlier. Release the hand together before a breath.
        const fraction = sing ? .996 : .77 + .12 * height;
        const room = (hold && strong && !sing || soul && strong && sing && entries[j+1]?.[1] === 'inside' && notes.length > 1)
          ? end - time : next - time;
        const amount = Math.min(duration * fraction, Math.max(.089, room * (sing ? .985 : .91)));
        const balance = soul && strong ? 1 / Math.sqrt(1 + .13 * (notes.length - 1)) : 1;
        add(n, t, Math.min(end - (lift ? Math.min(.095, beat * .14) : .009), t + amount), level * accent * weight * balance);
      }
    }
    // Give the bass player the bottom octave. A solo left hand spells
    // slash bass first, then a reachable *written* chord tone.
    if (!bass && !['arp','bubble'].includes(part)) {
      const root = low >= voices[0] - 2 ? low - 12 : low;
      add(root, first, end - (air ? .09 : .025), level * .82);
      if (!ending && part === 'ballad' && span >= 2 * sub) {
        const inside = [];
        for (let n = root + 3; n <= Math.min(root + 12, voices[0] - 1); n++) if (pcs.includes(mod12(n))) inside.push(n);
        const reach = inside.sort((a,b) => Math.abs(a - root - 7) - Math.abs(b - root - 7))[0];
        if (reach != null && reach !== root + 12)
          add(reach, grid[from + (grand ? sub : Math.round(span * (phrase % 2 ? .375 : .25)))] +
            (!grand && exposed && !tight ? beat * (air ? .11 : -.018) : 0), end - .06, level * .64);
        if (!air && root + 12 < voices[0] && pcs.includes(mod12(root)) && span >= 3 * sub)
          add(root + 12, grid[from + (grand ? 2 * sub : Math.round(span * (returning ? .5625 : .5)))], end - .05, level * .69);
      }
    } else if (bass && part === 'ballad' && !ending && span >= 3 * sub) {
      const st = from + Math.round(span * .5);
      const inner = [...pcs].map(p => left + mod12(p - left)).filter(n => n < voices[0] && n >= 47);
      if (inner.length && !lock(st).some(e => e.inst === 'bass')) add(inner[0], grid[st], end - .09, level * .61);
    }
    return { notes: out, stats };
  }

  function bassPath(roots, opts) {
    const lo = opts.lo ?? 28, hi = opts.hi ?? 47, prefer = opts.prefer ?? 36;
    const layers = roots.map(root => {
      const pc = mod12(typeof root === 'number' ? root : root.bass ?? root.root);
      const list = [];
      for (let n = lo; n <= hi; n++) if (mod12(n) === pc) list.push(n);
      return list;
    });
    const loop = opts.loop !== false;
    const notes = arrangementPath(layers, n => .16 * Math.abs(n - prefer), (a, b, i) => {
      if (opts.rests?.[i] || opts.rests?.[(i + roots.length - 1) % roots.length]) return 0;
      const d = Math.abs(b - a);
      return d + Math.max(0, d - 5) * .45 + Math.max(0, d - 7) * 2;
    }, loop);
    return notes.map((midi, i) => {
      const j = (i + 1) % notes.length, to = notes[j];
      if ((!j && !loop) || opts.rests?.[i] || opts.rests?.[j] || midi === to) return { midi, approach: null };
      // Never add an attack. Only an existing approach slot can use this.
      const direct = to - Math.sign(to - midi);
      const approach = direct === midi ? to + Math.sign(to - midi) : direct;
      return { midi, approach: approach >= lo && approach <= hi ? approach : null };
    });
  }

  // Strummed harmony only. Start from the chart's playable grip. Keep the
  // strings the player actually brushes, including the existing open-string
  // release rule. Funk strokes already leave both low strings to the bass.
  function solveGuitarGrips(rows, { tuning, loop = false } = {}) {
    const none = () => rows.map(() => null);
    if (!Array.isArray(tuning) || tuning.length !== 6 || !tuning.every(Number.isInteger)) return none();
    const cache = new Map();
    const candidates = row => {
      if (!row || !['strum', 'funk'].includes(row.part)) return null;
      const { grip, pcs, bassPc } = row;
      if (!grip || grip.length !== 6 || !pcs?.length) return null;
      const high = row.part === 'funk';
      if (high && bassPc !== pcs[0]) return null;
      const anchor = high ? [-1, -1, ...grip.slice(2)] : grip;
      const first = anchor.findIndex(f => f >= 0);
      if (first < 0 || first > 3 || anchor.slice(first).some(f => !Number.isInteger(f) || f < 0 || f > 12)) return null;
      if (!high && mod12(tuning[first] + anchor[first]) !== bassPc) return null;
      const key = row.part + '|' + anchor.join(',') + '|' + pcs.join(',');
      if (cache.has(key)) return cache.get(key);

      const tones = new Set(anchor.slice(first).map((f, i) => mod12(f + tuning[first + i])));
      if ([...tones].some(n => !pcs.includes(n))) return null;
      const hand = a => {
        const held = a.filter(f => f > 0);
        const low = held.length ? Math.min(...held) : 0, top = Math.max(0, ...held);
        const barre = held.length > 4;
        if (barre) {
          const covered = a.slice(a.indexOf(low));
          if (covered.includes(0) || held.filter(f => f !== low).length > 3) return null;
        }
        if (top - low > 3) return null;
        return { span: top - low, centre: (top + low) / 2, fingers: held.length, barre };
      };
      const base = hand(anchor);
      if (!base) return null;
      const shapes = [{ frets: anchor, centre: base.centre, cost: 0 }];
      const work = anchor.slice();
      const open = anchor.includes(0);
      const visit = (s, last) => {
        if (s === 6) {
          if (work.includes(0) !== open || work.every((f, j) => f === anchor[j])) return;
          const pos = hand(work);
          if (!pos || Math.abs(pos.centre - base.centre) > (high ? 4 : 3)) return;
          const have = new Set(work.slice(first).map((f, i) => mod12(f + tuning[first + i])));
          for (const n of tones) if (!have.has(n)) return;
          const cost = 1.2 + Math.abs(pos.centre - base.centre) * .6 +
            Math.max(0, pos.span - base.span) * .9 + (pos.barre && !base.barre ? 2 : 0) +
            Math.max(0, pos.fingers - base.fingers) * .45;
          shapes.push({ frets: work.slice(), centre: pos.centre, cost });
          return;
        }
        // Keep the exact written bass and keep each voice in its old register.
        const radius = !high && s === first ? 0 : 5;
        for (let f = Math.max(open ? 0 : 1, anchor[s] - radius); f <= Math.min(12, anchor[s] + radius); f++) {
          const note = tuning[s] + f;
          if (note <= last || !pcs.includes(mod12(note))) continue;
          work[s] = f;
          visit(s + 1, note);
        }
      };
      visit(first, -Infinity);
      const layer = shapes.sort((a, b) => a.cost - b.cost).slice(0, 10);
      cache.set(key, layer);
      return layer;
    };

    const layers = rows.map(candidates);
    const result = none();
    const travel = (a, b) => {
      let loss = .75 * Math.abs(a.centre - b.centre);
      for (let s = 0; s < 6; s++) {
        if (a.frets[s] < 0 || b.frets[s] < 0) continue;
        const delta = Math.abs(a.frets[s] - b.frets[s]);
        loss += delta * (s === 5 ? 1.35 : 1) + Math.max(0, delta - 4) - (delta === 0 ? 1.15 : 0);
      }
      return loss;
    };

    // Keep separate runs across rests, written parts and technique changes.
    // Rotate to a break if a partial run straddles the loop boundary.
    const n = layers.length;
    if (!n) return result;
    const gap = loop ? layers.findIndex((layer, i) => !layer || rows[i].part !== rows[(i + n - 1) % n]?.part) : 0;
    const start = gap === -1 ? 0 : gap;
    const at = i => (start + i) % n;
    for (let i = 0; i < n;) {
      if (!layers[at(i)]) { i++; continue; }
      const from = i++;
      while (i < n && layers[at(i)] && rows[at(i)].part === rows[at(from)].part) i++;
      const run = Array.from({length: i - from}, (_, j) => layers[at(from + j)]);
      arrangementPath(run, g => g.cost, travel, gap === -1).forEach((g, j) => {
        result[at(from + j)] = g.frets.slice();
      });
    }
    return result;
  }

  // Generate candidate keyboard voicings for a pitch-class set within [lo, hi]
  function candidateKeyVoicings(pcs, lo = 52, hi = 76, maxNotes = 4) {
    const raw = Array.isArray(pcs) ? pcs : (pcs && typeof pcs[Symbol.iterator] === 'function' ? Array.from(pcs) : [0, 4, 7]);
    const uniq = Array.from(new Set((raw.length ? raw : [0, 4, 7]).map(mod12)));
    const target = uniq.slice(0, Math.min(maxNotes, uniq.length));
    const cands = [];
    // Build all close and drop-2 voicings across inversions in [lo, hi]
    for (let inv = 0; inv < target.length; inv++) {
      const rot = target.slice(inv).concat(target.slice(0, inv));
      for (let baseOct = Math.floor(lo / 12) - 1; baseOct <= Math.ceil(hi / 12); baseOct++) {
        const v = [];
        let cur = baseOct * 12 + rot[0];
        if (cur < lo || cur > hi) continue;
        v.push(cur);
        for (let k = 1; k < rot.length; k++) {
          let p = rot[k] + Math.floor(cur / 12) * 12;
          while (p <= cur) p += 12;
          v.push(p);
          cur = p;
        }
        if (v[v.length - 1] <= hi) {
          cands.push(v);
          // Drop-2 voicing for 4-note chords (wider, richer studio spread)
          if (v.length === 4) {
            const drop2 = [v[2] - 12, v[0], v[1], v[3]].sort((a, b) => a - b);
            if (drop2[0] >= lo && drop2[drop2.length - 1] <= hi) cands.push(drop2);
          }
        }
      }
    }
    if (!cands.length) {
      // Fallback: place notes cleanly near center
      const mid = Math.round((lo + hi) / 2);
      const fb = target.map((pc, idx) => {
        let p = Math.floor(mid / 12) * 12 + pc;
        while (p < lo) p += 12;
        while (p > hi) p -= 12;
        return p + (idx > 0 && p <= lo + 2 ? 12 : 0);
      }).sort((a, b) => a - b);
      cands.push(fb);
    }
    return cands;
  }

  // Tymoczko-inspired voice-leading transition cost between voicing A and voicing B
  function voiceLeadingCost(vA, vB, opts = {}) {
    const a = vA.slice().sort((x, y) => x - y);
    const b = vB.slice().sort((x, y) => x - y);
    const n = Math.max(a.length, b.length);
    let semitoneSum = 0;
    let commonTones = 0;
    let guideBonus = 0;
    let crossings = 0;
    for (let i = 0; i < n; i++) {
      const pa = a[Math.min(i, a.length - 1)];
      const pb = b[Math.min(i, b.length - 1)];
      const d = Math.abs(pb - pa);
      semitoneSum += d;
      if (d === 0) commonTones++;
      // Semitone voice-leading resolution (7->1, 4->3, chromatic inner voice like Creep)
      if (d === 1) guideBonus += 1.8;
      else if (d === 2) guideBonus += 0.6;
      if (i > 0) {
        const paPrev = a[Math.min(i - 1, a.length - 1)];
        const pbPrev = b[Math.min(i - 1, b.length - 1)];
        if (pb < paPrev || pa > pbPrev) crossings++;
      }
    }
    // Spectral unmasking penalty: discourage keys piling into 200-450 Hz (MIDI 55-68) when guitar/bass active
    let maskPenalty = 0;
    if (opts.avoidLo && opts.avoidHi) {
      for (const p of b) {
        if (p >= opts.avoidLo && p <= opts.avoidHi) maskPenalty += 2.6;
      }
    }
    // Prefer center of target register
    const center = ((opts.lo || 52) + (opts.hi || 76)) * 0.5;
    const meanB = b.reduce((s, x) => s + x, 0) / b.length;
    const regCost = Math.abs(meanB - center) * 0.14;

    return semitoneSum * 1.0 - commonTones * 0.75 - guideBonus + crossings * 3.5 + maskPenalty + regCost;
  }

  /**
   * Solve optimal multi-bar keyboard voicings over an entire chord sequence using Viterbi DP.
   * chordPcsList: array of pitch-class arrays (e.g. [[7,11,2], [11,3,6], [0,4,7], [0,3,7]])
   */
  function solveKeysVoicings(chordPcsList, opts = {}) {
    if (opts.ensemble) return keyboardPath(chordPcsList, opts);
    const lo = opts.lo != null ? opts.lo : 52;
    const hi = opts.hi != null ? opts.hi : 76;
    const maxNotes = opts.maxNotes || 4;
    const n = chordPcsList.length;
    if (!n) return [];
    const layers = chordPcsList.map((pcs) => candidateKeyVoicings(pcs, lo, hi, maxNotes));
    const dp = layers.map((L) => new Float64Array(L.length).fill(Infinity));
    const back = layers.map((L) => new Int32Array(L.length).fill(-1));

    const center = (lo + hi) * 0.5;
    for (let j = 0; j < layers[0].length; j++) {
      const v = layers[0][j];
      const mean = v.reduce((s, x) => s + x, 0) / v.length;
      let m0 = 0; if (opts.avoidLo && opts.avoidHi) { for (const p of v) if (p >= opts.avoidLo && p <= opts.avoidHi) m0 += 2.6; }
      dp[0][j] = Math.abs(mean - center) * 0.25 + m0 + (opts.prev ? voiceLeadingCost(opts.prev, v, opts) : 0);
    }

    for (let t = 1; t < n; t++) {
      const prevL = layers[t - 1], curL = layers[t];
      for (let j = 0; j < curL.length; j++) {
        let best = Infinity, bestI = 0;
        for (let i = 0; i < prevL.length; i++) {
          const c = dp[t - 1][i] + voiceLeadingCost(prevL[i], curL[j], opts);
          if (c < best) { best = c; bestI = i; }
        }
        dp[t][j] = best;
        back[t][j] = bestI;
      }
    }

    // Include loop-seam wraparound cost so bar N resolves smoothly back to bar 0
    let bestEnd = 0, bestScore = Infinity;
    for (let j = 0; j < layers[n - 1].length; j++) {
      const wrap = opts.loop !== false && n > 1 ? voiceLeadingCost(layers[n - 1][j], layers[0][0], opts) * 0.35 : 0;
      if (dp[n - 1][j] + wrap < bestScore) { bestScore = dp[n - 1][j] + wrap; bestEnd = j; }
    }

    const out = new Array(n);
    let idx = bestEnd;
    for (let t = n - 1; t >= 0; t--) {
      out[t] = layers[t][idx];
      idx = back[t][idx];
    }
    return out;
  }

  /**
   * Solve smooth multi-bar bass root/approach sequence with contrary-motion preference.
   */
  function solveBassLine(rootsPc, opts = {}) {
    if (opts.ensemble) return bassPath(rootsPc, opts);
    const lo = opts.lo != null ? opts.lo : 28;
    const hi = opts.hi != null ? opts.hi : 47;
    const n = rootsPc.length;
    if (!n) return [];
    const layers = rootsPc.map((pc) => {
      const p = mod12(typeof pc === 'number' ? pc : (pc && typeof pc.root === 'number' ? pc.root : 0));
      const c = [];
      for (let m = lo; m <= hi; m++) if (mod12(m) === p) c.push(m);
      return c.length ? c : [lo + p];
    });
    const dp = layers.map((L) => new Float64Array(L.length).fill(Infinity));
    const back = layers.map((L) => new Int32Array(L.length).fill(-1));
    const pref = opts.prefer != null ? opts.prefer : 36;
    for (let j = 0; j < layers[0].length; j++) dp[0][j] = Math.abs(layers[0][j] - pref) * 0.3;

    for (let t = 1; t < n; t++) {
      for (let j = 0; j < layers[t].length; j++) {
        let best = Infinity, bestI = 0;
        for (let i = 0; i < layers[t - 1].length; i++) {
          const jump = Math.abs(layers[t][j] - layers[t - 1][i]);
          // Reward stepwise/fourth/fifth bass motion; penalize leaps > 7 semitones
          const stepCost = jump <= 5 ? jump * 0.8 : jump <= 7 ? jump * 0.95 : jump * 1.45;
          const c = dp[t - 1][i] + stepCost + Math.abs(layers[t][j] - pref) * 0.12;
          if (c < best) { best = c; bestI = i; }
        }
        dp[t][j] = best; back[t][j] = bestI;
      }
    }
    let bestEnd = 0, bestScore = Infinity;
    for (let j = 0; j < layers[n - 1].length; j++) {
      if (dp[n - 1][j] < bestScore) { bestScore = dp[n - 1][j]; bestEnd = j; }
    }
    const notes = new Array(n);
    let idx = bestEnd;
    for (let t = n - 1; t >= 0; t--) { notes[t] = layers[t][idx]; idx = back[t][idx]; }

    // Attach chromatic or diatonic leading approach note into strong cadences
    return notes.map((midi, i) => {
      const nextMidi = notes[(i + 1) % n];
      const diff = nextMidi - midi;
      const approach = Math.abs(diff) >= 2 ? (diff > 0 ? nextMidi - 1 : nextMidi + 1) : (nextMidi - 1 >= lo ? nextMidi - 1 : nextMidi + 1);
      return { midi, approach: clamp(approach, lo, hi) };
    });
  }

  // =========================================================================
  // 3. HIERARCHICAL PHRASING & COUPLED 1/f ENSEMBLE POCKET CLOCK
  // =========================================================================

  // Style pocket profiles (ms): bassPush (- early / + laid back), compPush, driftMaxMs, kStrength
  const POCKET_PROFILES = {
    funk:   { bassPushMs: -1.5, compPushMs: +2.0, driftMaxMs: 4.5, tightenKick: 0.85 },
    rock:   { bassPushMs:  0.0, compPushMs: +1.5, driftMaxMs: 5.5, tightenKick: 0.75 },
    metal:  { bassPushMs: -1.0, compPushMs: -0.5, driftMaxMs: 2.5, tightenKick: 0.95 },
    jazz:   { bassPushMs: -2.0, compPushMs: +4.5, driftMaxMs: 8.5, tightenKick: 0.55 },
    blues:  { bassPushMs: +1.5, compPushMs: +4.0, driftMaxMs: 7.5, tightenKick: 0.65 },
    bossa:  { bassPushMs: +0.5, compPushMs: +3.0, driftMaxMs: 6.5, tightenKick: 0.70 },
    soul:   { bassPushMs: +2.5, compPushMs: +5.0, driftMaxMs: 7.0, tightenKick: 0.65 },
    pop:    { bassPushMs:  0.0, compPushMs: +1.0, driftMaxMs: 4.0, tightenKick: 0.85 },
  };

  /**
   * Coupled ensemble pocket clock:
   * The drummer establishes the bar's 1/f micro-timing trajectory; bass and comping
   * ride the drummer's actual offset plus a style-authentic push/pull bias.
   */
  // ADR-063 / feel-ab-answers.md: styles Owner's ear locked Tight by default
  const TIGHT_STYLES = new Set(['metal', 'djent', 'thrash', 'death', 'blackmetal', 'hardcore', 'funk', 'hiphop', 'bossa', 'ska', 'salsa']);

  class CoupledPocketClock {
    constructor(seed = 1, family = 'rock', bpm = 120, forceFeel = false) {
      this.seed = seed >>> 0 || 1;
      this.rawStyle = String(family || 'rock').toLowerCase();
      this.tightLocked = !forceFeel && TIGHT_STYLES.has(this.rawStyle);
      this.family = POCKET_PROFILES[this.rawStyle] ? this.rawStyle : 'rock';
      this.profile = POCKET_PROFILES[this.family];
      this.bpm = clamp(Number(bpm) || 120, 40, 260);
      this.pinkDrum = createPinkNoise(this.seed ^ 0x13579BDF, 8);
      this.pinkBass = createPinkNoise(this.seed ^ 0x2468ACE1, 6);
      this.pinkComp = createPinkNoise(this.seed ^ 0x369CF258, 6);
      this.barDrifts = new Map();
      // Coupled-oscillator phase-correction state (PMC12633884): produces natural lag-1 negative autocorrelation
      this.phaseErrMs = 0;
      this.alpha = 0.42;   // phase correction gain
      this.rebound = 0.28; // rebound toward nominal tempo grid
    }
    _drumOffsetMs(barIdx, beatPos, isBackbeat = false) {
      if (this.tightLocked) return 0;
      const key = `${barIdx}:${Math.round(beatPos * 12)}`;
      if (this.barDrifts.has(key)) return this.barDrifts.get(key);
      const tempoScale = clamp(110 / this.bpm, 0.55, 1.35);
      const drive = this.pinkDrum() * this.profile.driftMaxMs * tempoScale;
      const correction = -this.alpha * this.phaseErrMs - this.rebound * this.phaseErrMs * 0.5;
      const anchor = (beatPos === 0 || isBackbeat) ? (1 - this.profile.tightenKick) : 1.0;
      const ms = clamp((drive + correction) * (0.45 + 0.55 * anchor), -12, 12);
      this.phaseErrMs = ms;
      this.barDrifts.set(key, ms);
      return ms;
    }
    /** Returns deterministic microtiming offset in seconds for role ('drums'|'bass'|'guitar'|'keys'|'partner'). */
    offsetSec(role, barIdx, beatPos, isBackbeat = false) {
      const drumMs = this._drumOffsetMs(barIdx, beatPos, isBackbeat);
      if (role === 'drums') return drumMs * 0.001;
      if (role === 'bass') {
        const micro = this.pinkBass() * 1.4;
        return (drumMs * 0.88 + this.profile.bassPushMs + micro) * 0.001;
      }
      if (role === 'guitar' || role === 'keys') {
        const micro = this.pinkComp() * 2.1;
        return (drumMs * 0.82 + this.profile.compPushMs + micro) * 0.001;
      }
      // Soloist / Partner rides slightly behind the band on downbeats (Friberg & Sundstrom)
      const micro = this.pinkComp() * 2.8;
      return (drumMs * 0.72 + this.profile.compPushMs * 1.25 + micro) * 0.001;
    }
  }

  // Section boundaries, written stops and wraps have different meanings.
  // Let the harmonic analysis supply the cadence independently.
  function shapeSegments(chords, analysis, loop = true) {
    const result = [];
    let first = 0, sentence = 0;
    for (let i = 0; i < chords.length; i++) {
      const c = chords[i], next = chords[i + 1];
      const end = !next && !loop;
      const section = next && next.section !== c.section;
      if (next && !section && !c.phraseEnd) continue;
      const a = chords[first].position;
      const duration = c.position + c.width - a;
      // Keep a short asymmetric phrase intact. A long span breathes
      // at repeated units without inventing harmonic punctuation.
      const cycle = duration <= 8 ? duration : duration / Math.ceil(duration / 8);
      for (let j = first; j <= i; j++) {
        const row = chords[j], h = analysis[j], elapsed = row.position - a;
        const phase = ((elapsed + .5 * row.width) % cycle) / cycle;
        const arc = Math.sin(Math.PI * phase);
        const boundary = j !== i ? null : c.phraseEnd ? 'written' : end ? 'end' : section ? 'section' : 'wrap';
        const energy = clamp(row.energy ?? 3, 1, 5);
        const arrival = j > first && ['authentic', 'plagal', 'deceptive'].includes(analysis[j - 1].cadence);
        const scale = clamp(.915 + .102 * arc + .072 * h.tension + .012 * (energy - 3)
          - (arrival ? .044 : 0) - (boundary === 'written' ? .02 : 0), .92, 1.08);
        result.push({ sentence, phase, boundary, energy, arrival, dynScale: +scale.toFixed(4) });
      }
      first = i + 1;
      sentence++;
    }
    return result;
  }

  /** Phrase dynamics and note-level articulation. */
  function planPhraseExpression(analysis, opts = {}) {
    const baseEnergy = clamp(Number(opts.energy) || 3, 1, 5);
    return (analysis || []).map((bar, i) => {
      const form = opts.form?.[i];
      const energy = form?.energy ?? baseEnergy;
      // VirtuosoNet / KTH phrase arch: subtle +0.18 dynamic lift at tension peak, breathing on tonic
      const dynScale = form?.dynScale ?? clamp(0.88 + bar.phraseArch * 0.14 + bar.tension * 0.10 + (energy - 3) * 0.04, 0.72, 1.22);
      // Final lengthening / agogic cadence breath (ms) at strong authentic cadences
      const cadenceBreathMs = bar.cadence === 'authentic' ? 14 : bar.cadence === 'deceptive' ? 10 : bar.cadence === 'half' ? 8 : 0;
      // Continuous left-hand damping release target (ms) for Guitarist Hand v2
      const releaseMs = Math.round(clamp(165 - energy * 18 - (bar.tension > 0.7 ? 15 : 0), 45, 190));
      return {
        index: bar.index,
        dynScale: Number(dynScale.toFixed(3)),
        velMul: Number(dynScale.toFixed(3)),
        cadenceBreathMs,
        releaseMs,
        fillProb: bar.fillWeight,
        tension: bar.tension,
        func: bar.func,
      };
    });
  }

  // =========================================================================
  // 4. UNIVERSAL RATIONAL-FRACTION METER & MOMENTS ADAPTER
  // =========================================================================
  const METER_GROUPS = {
    '4/4': [2, 2], '3/4': [3], '2/4': [2], '6/8': [3, 3], '12/8': [3, 3, 3, 3],
    '5/4': [3, 2], '5/8': [3, 2], '7/8': [2, 2, 3], '7/4': [4, 3], '9/8': [2, 2, 2, 3], '11/8': [3, 3, 3, 2],
  };

  function rescaleLane(laneStr, targetSteps) {
    if (typeof laneStr !== 'string' || !laneStr.length) return laneStr;
    if (laneStr.length === targetSteps) return laneStr;
    const out = new Array(targetSteps).fill('.');
    const srcLen = laneStr.length;
    for (let i = 0; i < srcLen; i++) {
      const ch = laneStr[i];
      if (ch === '.') continue;
      const dst = Math.min(targetSteps - 1, Math.round((i * targetSteps) / srcLen));
      if (out[dst] === '.' || ch === 'X' || ch === 'x') out[dst] = ch;
    }
    return out.join('');
  }

  /**
   * Generate or adapt a meter-aware band moment in exact rational beat fractions (compatible with groove.js),
   * lifting moments.js's 4/4 16-step-only ceiling.
   * Supports BOTH:
   *   - adaptMomentToMeter(kindString, meterSpec) -> { kind, meter, beats, groups, events }
   *   - adaptMomentToMeter(momentBarObj, stepsOrMeterSpec) -> { ...momentBarObj, d: rescaledDrumMap, steps, adapted: true }
   */
  function adaptMomentToMeter(kind, meterSpec = { beats: 4, unit: 4, label: '4/4' }) {
    if (kind && typeof kind === 'object' && kind.d) {
      const targetSteps = Math.max(2, Math.round(typeof meterSpec === 'number' ? meterSpec : (meterSpec && meterSpec.steps) || 16));
      const d = {};
      for (const lane of Object.keys(kind.d)) {
        d[lane] = rescaleLane(kind.d[lane], targetSteps);
      }
      const adapted = { ...kind, d, steps: targetSteps, adapted: true };
      if (typeof kind.g === 'string' && kind.g !== 'K') adapted.g = rescaleLane(kind.g, targetSteps);
      if (typeof kind.gs === 'string') adapted.gs = rescaleLane(kind.gs, targetSteps);
      if (typeof kind.b === 'string' && kind.b !== 'K') adapted.b = rescaleLane(kind.b, targetSteps);
      return adapted;
    }
    const beats = Math.max(2, Number(meterSpec && meterSpec.beats) || 4);
    const label = (meterSpec && meterSpec.label) || `${beats}/${(meterSpec && meterSpec.unit) || 4}`;
    const groups = (meterSpec && meterSpec.groups) || METER_GROUPS[label] || [beats];
    const events = [];

    if (kind === 'stop') {
      // Accent beat 1 (and midpoint on bars >= 5 beats), then silence for rest of bar
      events.push({ at: 0, dur: 0.25, role: 'hit', vel: 1.0 });
      if (beats >= 5) events.push({ at: groups[0], dur: 0.25, role: 'hit', vel: 0.85 });
    } else if (kind === 'halftime') {
      const snareAt = Math.floor(beats / 2);
      events.push({ at: 0, dur: 0.5, role: 'kick', vel: 1.0 });
      events.push({ at: snareAt, dur: 0.5, role: 'snare', vel: 1.0 });
      for (let b = 0; b < beats; b++) events.push({ at: b, dur: 0.5, role: 'hat', vel: b === 0 ? 0.85 : 0.62 });
    } else if (kind === 'riser') {
      // Accelerating snare build across all beats of any meter
      for (let b = 0; b < beats; b++) {
        const sub = b >= beats - 1 ? 4 : b >= beats - 2 ? 2 : 1;
        for (let s = 0; s < sub; s++) {
          const at = b + s / sub;
          events.push({ at, dur: 1 / sub, role: 'snare', vel: clamp(0.45 + (at / beats) * 0.55, 0.4, 1.0) });
        }
      }
    } else if (kind === 'double') {
      for (let b = 0; b < beats; b++) {
        events.push({ at: b, dur: 0.5, role: 'kick', vel: 0.92 });
        events.push({ at: b + 0.5, dur: 0.5, role: 'snare', vel: 0.95 });
      }
    } else {
      // Group-accented groove figure for arbitrary odd/compound meters (up, down, alone, break, drums)
      let pos = 0;
      for (let g = 0; g < groups.length; g++) {
        events.push({ at: pos, dur: 0.5, role: g === 0 ? 'kick' : 'accent', vel: g === 0 ? 1.0 : 0.82 });
        pos += groups[g];
      }
    }
    return { kind, meter: label, beats, groups, events };
  }

  // =========================================================================
  // 5. GLASS-BOX SEMANTIC TELEMETRY BRIDGE
  // =========================================================================
  const telemetryListeners = new Set();
  function onTelemetry(fn) {
    if (typeof fn === 'function') telemetryListeners.add(fn);
    return () => telemetryListeners.delete(fn);
  }
  let _lastTelemetry = null;
  function emitTelemetry(payload) {
    if (!payload) return;
    _lastTelemetry = payload;
    for (const fn of telemetryListeners) { try { fn(payload); } catch (e) {} }
    try {
      if (typeof window !== 'undefined' && window.IntervalFeel && typeof window.IntervalFeel.emit === 'function') {
        window.IntervalFeel.emit({ source: 'brain', ...payload });
      }
    } catch (e) {}
  }


  // =========================================================================
  // 6. NEURAL-DSP RIG ROUTER, DIDACTIC EXPLAINER & PARTNER HARMONIC CUES
  // =========================================================================
  const STYLE_RIG_MAP = {
    funk: 'clean_studio_funk',
    neosoul: 'neoclassical_clean_shimmer',
    disco: 'clean_studio_funk',
    motown: 'clean_studio_funk',
    citypop: 'clean_studio_funk',
    reggae: 'clean_studio_funk',
    ska: 'clean_studio_funk',
    blues: 'edge_breakup_blues',
    shuffle: 'edge_breakup_blues',
    soul: 'edge_breakup_blues',
    gospel: 'edge_breakup_blues',
    country: 'spanky_twang_country',
    twostep: 'spanky_twang_country',
    rock: 'british_crunch',
    classic: 'british_crunch',
    indie: 'british_crunch',
    punk: 'pop_punk_mid_bite',
    prog: 'prog_70s_wall',
    prog70s: 'prog_70s_wall',
    stoner: 'sludge_doom_monolith',
    doom: 'sludge_doom_monolith',
    metal: 'modern_high_gain',
    thrash: 'thrash_80s_scoop',
    death: 'swedish_chainsaw_hm2',
    blackmetal: 'modern_high_gain',
    djent: 'djent_8string',
    thall: 'djent_8string',
    math58: 'neoclassical_clean_shimmer',
    dreamwave: 'shoegaze_wash',
    hardcore: 'modern_high_gain',
    powermetal: 'modern_high_gain',
    nwobhm: 'modern_high_gain',
    jazz: 'jazz_hollowbody',
    bossa: 'jazz_hollowbody',
    latin: 'jazz_hollowbody',
    swing: 'jazz_hollowbody',
    ambient: 'ambient_post_rock',
    shoegaze: 'shoegaze_wash',
    postrock: 'ambient_post_rock',
    dream: 'ambient_post_rock',
    ballad: 'ambient_post_rock',
  };

  function rigForStyle(style, voice, role) {
    const s = String(style || '').toLowerCase();
    const v = String(voice || '').toLowerCase();
    if (role === 'bass') {
      if (/metal|djent|thrash|death|hardcore|punk|rock|funk|prog/.test(s) || /pick|slap|modern/.test(v)) {
        return 'parallax_modern_bass';
      }
      return 'vintage_tube_bass';
    }
    if (role === 'lead' || /lead|solo/.test(v)) return 'liquid_lead';
    if (STYLE_RIG_MAP[s]) return STYLE_RIG_MAP[s];
    if (v === 'heavy' || v === 'highgain') return 'modern_high_gain';
    if (v === 'crunch') return 'british_crunch';
    if (v === 'jazz' || v === 'hollow') return 'jazz_hollowbody';
    if (/metal|djent|thrash|death|hardcore/.test(s)) return 'modern_high_gain';
    if (/jazz|bossa|swing/.test(s)) return 'jazz_hollowbody';
    if (/blues|shuffle|soul|country/.test(s)) return 'edge_breakup_blues';
    if (/shoegaze/.test(s)) return 'shoegaze_wash';
    if (/ambient|post|ballad/.test(s)) return 'ambient_post_rock';
    if (/funk|disco|motown|reggae|ska/.test(s)) return 'clean_studio_funk';
    return 'british_crunch';
  }

  function explainBar(analysis, expr, barIdx) {
    if (!Array.isArray(analysis) || !analysis.length) return null;
    const idx = Math.max(0, Math.min(analysis.length - 1, barIdx | 0));
    const a = analysis[idx];
    const e = Array.isArray(expr) && expr[idx] ? expr[idx] : null;
    const tags = [];
    if (a.func) tags.push(a.func);
    if (a.secondaryDom) tags.push('secondary dominant');
    if (a.borrowed) tags.push('modal interchange');
    if (a.cadence && a.cadence !== 'none') tags.push(['turnaround', 'tonicization'].includes(a.cadence) ? a.cadence : `${a.cadence} cadence`);
    const tensionPct = Math.round((a.tension || 0) * 100);
    const dynText = e ? (e.velMul > 1.02 ? 'phrase push' : e.velMul < 0.98 ? 'phrase ease' : 'steady contour') : 'steady contour';
    const bar = a.bar ?? idx;
    const summary = `Bar ${bar + 1}: ${tags.join(' · ') || 'diatonic'} (tension ${tensionPct}%, ${dynText})`;
    return {
      bar, seg: a.seg ?? 0,
      func: a.func || 'T',
      tension: a.tension || 0,
      cadence: a.cadence || 'none',
      borrowed: !!a.borrowed,
      secondaryDom: !!a.secondaryDom,
      velMul: e ? e.velMul : 1,
      rubatoMs: e ? e.rubatoMs || 0 : 0,
      summary,
    };
  }

  // The chart supplies the notes and subdivisions. These are preferences
  // *among attacks already present*, in score beats. No extra backbeats,
  // quantisation, or new clave. Bass, upper voices and timekeeper can
  // disagree. The final number is the length of a detached response.
  const seats = {
    pop:       [[0,2],[1.5,3.5],[1,3],.81],
    ballad:    [[0],[2],[0,2],.94],
    funk:      [[0,1.5],[.75,2.5,3.75],[1,3],.52],
    shuffle:   [[0,2],[2/3,2+2/3],[1,3],.73],
    folk:      [[0,2],[1,3],[0,2],.83],
    rock:      [[0,1.5,2],[0,2.5],[1,3],.82],
    metal:     [[0,2],[0,2],[1,3],.65],
    indie:     [[0,2.5],[.5,1.5,3.5],[1,3],.86],
    sixeight:  [[0],[1,5/3],[0,1],.89],
    neosoul:   [[0,1.5],[1.5,3.75],[1,3],.82],
    country:   [[0,2],[1,3],[1,3],.65],
    motown:    [[0,1.5,3.5],[1,3],[1,3],.74],
    reggae:    [[2],[.5,1.5,2.5,3.5],[2],.48],
    bossa:     [[0,2],[.75,1.5,2.5,3.75],[0,2],.79],
    lofi:      [[0,2.5],[1.5,3],[1,3],.88],
    jazz:      [[1,3],[2/3,2+2/3],[1,3],.72],
    jazzwaltz: [[0,2],[1+2/3,2],[0,1],.78],
    gospel:    [[0,2],[2/3,1,3],[1,3],.75],
    slowblues: [[0,2],[1+2/3,3+2/3],[1,3],.88],
    twostep:   [[0,2],[1,3],[1,3],.57],
    punk:      [[0,2],[0,1,2,3],[1,3],.7],
    disco:     [[0,1,2,3],[.5,1.5,2.5,3.5],[.5,1.5,2.5,3.5],.56],
    house:     [[.5,1.5,2.5,3.5],[1,3],[0,1,2,3],.61],
    afrobeat:  [[0,1.5,2.5],[.75,1.75,3.25],[0,1.5,3],.64],
    samba:     [[1,3],[.75,1.5,2.75,3.5],[1,3],.62],
    salsa:     [[1.5,3],[.5,1,2.5,3.5],[0,2],.74],
    cumbia:    [[0,2],[.5,1.5,2.5,3.5],[1.5,3.5],.7],
    rumba:     [[0,1.5,3],[.5,1,2.5,3],[1,3],.66],
    synthwave: [[0,2],[.5,2.5],[1,3],.85],
    dreamwave: [[0,2.5],[2],[2],.96],
    bluegrass: [[0,2],[1,3],[1,3],.49],
    math58:    [[0,3],[1,3],[0,3],.76],
    hiphop:    [[0,1.75],[1,2.5],[1,3],.71],
    trap:      [[0,1.75],[2,3.5],[2],.68],
    ska:       [[0,2],[.5,1.5,2.5,3.5],[.5,1.5,2.5,3.5],.43],
    dembow:    [[0,2],[.75,1.5,2.75,3.5],[.75,1.5,2.75,3.5],.64],
    celtic:    [[0,1],[2/3,5/3],[0,1],.72],
    prog:      [[0,2,4],[0,4,6],[0,2,4],.78],
    thrash:    [[0,1,2,3],[0,2],[.5,1.5,2.5,3.5],.59],
    nwobhm:    [[0,1,2,3],[0,1,2,3],[1,3],.69],
    powermetal:[[0,2],[0,2.5],[1,3],.72],
    doom:      [[0,2],[0,2],[2],.96],
    stoner:    [[0,1.5,2],[0,1.5],[1,3],.9],
    death:     [[0,1,2,3],[0,2],[1,3],.63],
    blackmetal:[[0,2],[0,2],[0,1,2,3],.83],
    djent:     [[0],[0],[0,1,2,3],.54],
    thall:     [[0,1.5],[0,1.5],[0,2],.6],
    hardcore:  [[0,1.5,2],[0,1.5],[2],.61],
    prog70s:   [[0,2],[0,1.5,3.5],[1,3],.86],
    synthpop:  [[0,2],[.5,1.5,3.5],[1,3],.69],
    italo:     [[0,1,2,3],[.5,2.5],[.5,1.5,2.5,3.5],.7],
    citypop:   [[0,1.5,3.5],[.75,2.5],[1,3],.67],
    gfunk:     [[0,1.5,2.5],[1,3.5],[1,3],.8],
    trance:    [[.5,1.5,2.5,3.5],[.75,2.75],[0,1,2,3],.8],
    acid:      [[.75,1.25,2.5],[.5,1.5,3.5],[0,1,2,3],.68],
    chiptune:  [[0,2],[0,1,2,3],[1,3],.77],
    electropop:[[0,1.5],[.5,1.5,2.5,3.5],[1,3],.74]
  };
  const seatFor = style => Object.hasOwn(seats,style) ? seats[style] : seats.pop;
  const stresses = (lane,b) => lane.some(x=>Math.abs(x-b)<.11);

  // Accents belong to a stroke, not to each of the strings in its rake.
  // Group from the first contact only. All input events belong to this
  // arrangement. Never edit the caller's song, cues or a saved bank.
  function playEnsemble(events,{style,rows,key,loop,voices,beats,spb,t0,foreground,lock}) {
    const [low,high,time,gate]=seatFor(style);
    const shape=planPianoExpression(rows,{style,key,loop});
    const report={style:Object.hasOwn(seats,style)?style:'pop',attacks:{},unisons:0,under:0,answers:0,cuts:0};
    const groups=[], last={}, kicks=[], cues=[];
    for (const n of Array.isArray(foreground)?foreground:[]) {
      if (Number.isFinite(n?.b) && Number.isFinite(n.d) && n.d>0)
        cues.push([n.b,n.b+n.d,n.midi]);
    }
    cues.sort((a,b)=>a[0]-b[0]);
    // Exact note ownership from the writer, including repeated pitches.
    const ends=new Map();
    for (const e of events) {
      if (e.inst==='keys' && e.k==='off' && Number.isFinite(e.t0))
        ends.set(e.n+'@'+e.t0,e);
      const kit=e.inst==='drums', pick=e.k==='pluck';
      if (!(e.v>0) || !(kit?e.k==='hit':pick||e.k==='on'||e.k==='expr')) continue;
      const b=(e.t-t0)/spb;
      if (b<-.13) continue;
      if (kit && e.p==='K') kicks.push(b);
      const prev=last[e.inst];
      if (!kit && prev && prev.k===e.k && e.t-prev.t<Math.min(pick ? .068 : .044,spb*.19)) {
        prev.notes.push(e);
        continue;
      }
      const g={notes:[e],k:e.k,t:e.t,b,prev};
      groups.push(g);
      last[e.inst]=g;
    }
    let ci=0, ki=0, ri=0, live=[], release=-Infinity, answered=-Infinity;
    for (const {b,notes,k,prev} of groups) {
      const {inst,p}=notes[0], voice=voices[inst]||'';
      while (ri+1<rows.length && rows[ri+1].position*beats<=b+.064) ri++;
      const row=rows[ri], plan=shape[ri];
      if (!plan) continue;
      const phase=clamp((b/beats-row.position)/row.width,0,1);
      const beat=b-Math.floor((b+.085)/beats)*beats;
      const pressure=.028*(plan.weight+(phase-.5)*plan.slope);
      const landing=phase<.09 && plan.enter!=='hold';
      while (ki<kicks.length && kicks[ki]<b-.074) ki++;
      const together=ki<kicks.length && kicks[ki]<=b+.074;
      while (ci<cues.length && cues[ci][0]<=b+.13) live.push(cues[ci++]);
      live=live.filter(n=>{
        if (n[1]>b-.035) return true;
        release=Math.max(release,n[1]); return false;
      });
      const comp=inst==='keys'||inst==='synth'||k==='pluck' && !lock;
      const speaks=comp && k!=='expr' && !/^(p_|strings|o_)/.test(voice);
      const answer=speaks && !live.length && b-release<1.2 && release>answered &&
        (!cues[ci] || cues[ci][0]-b>.4);
      if (answer) { answered=release; report.answers++; }
      if (comp && live.length) report.under++;
      report.attacks[inst]=(report.attacks[inst]||0)+1;
      const top=Math.max(...notes.map(e=>e.n));
      const space=prev?b-prev.b:2;
      const pulse=stresses(time,beat), anchor=stresses(low,beat), lift=stresses(high,beat);
      const short=space<.39, back=beat%1>.36;
      for (const e of notes) {
        const pc=mod12(e.n), focus=plan.focus.includes(pc), common=plan.common.includes(pc);
        const mask=live.some(n=>Math.abs(n[2]-e.n)<6);
        const yieldToLine=live.length?(mask?-.26 : -.135):answer ? .144:0;
        let a=0;
        if (inst==='drums') {
          const ghost=e.v<.38;
          if (p==='K') a=(anchor ? .084 : -.021)+pressure*.22;
          else if (p==='S'||p==='X'||p==='L') a=ghost?-.105:pulse ? .053:pressure*.41;
          else if (['T','M','F'].includes(p)) a=live.length?-.081 : .062;
          else a=(pulse ? .084:back?-.088 : -.026)+pressure*.45-(live.length ? .04:0);
        } else if (inst==='bass') {
          if (together) report.unisons++;
          const walk=voice==='upright', synth=voice.startsWith('b_');
          const pickup=phase>.76 && plan.leave!=='hold' && plan.leave!=='stop';
          a=e.art==='ghost'?-.125:(anchor ? .078 : -.032)+(together&&!walk ? .059:0)+
            (pickup?(walk ? .054 : -.05):0)+(landing ? .037:0)+pressure*.6;
          if (short && !anchor) a-=voice==='pick' ? .082 : .047;
          if (synth) a*=.54;
        } else if (k==='pluck') {
          const muted=e.mute>.6;
          const hand=notes.length>1 && e!==notes[0]?-.048 : .039;
          if (lock) a=(together ? .077 : -.012)+(short?-.09 : .014)+(muted?-.046 : .035)+pressure*.49;
          else a=(lift ? .112 : -.047)+hand+(muted?-.096:focus ? .074:0)+
            (voice==='nylon'&&e.n===top ? .038:0)+pressure+yieldToLine*(inst==='gtr2'?1.13 : .82);
        } else if (k==='expr') {
          a=.64*pressure+yieldToLine*.55;
        } else {
          const pad=/^(p_|strings)/.test(voice), organ=voice.startsWith('o_');
          const voiceLead=focus ? .081:common?-.064:0;
          a=(pad?pressure*.73:pressure+(lift ? .085 : -.035))+voiceLead+yieldToLine;
          if (voice==='ep' && row.bass && !focus && [0,7].includes(mod12(pc-row.pcs[0]))) a-=.118;
          if (isGrand(voice)) a=yieldToLine+.24*(a-yieldToLine); // grand already voices the chord
          if (organ) a=0; // expression pedal and key release, no hammer
          if (/^a_/.test(voice) && short) a-=.075;
          const off=inst==='keys' && ends.get(e.n+'@'+e.t);
          // Only close, never stretch a gate. Protect sustained patches,
          // legato lines, ornaments, explicit cuts and the final tag.
          if (off && !pad && off.t-e.t>.115 && off.t-e.t<spb*1.36 &&
              phase<1 && !landing && (live.length || lift && (organ || gate<.7))) {
            const ratio=live.length ? Math.min(.76,gate) : .5+.5*gate;
            off.t=e.t+(off.t-e.t)*ratio;
            report.cuts++;
          }
        }
        e.v=clamp(e.v*(1+clamp(a,-.37,.29)),0,Math.max(1,e.v));
      }
    }
    return report;
  }

  // A motif belongs to the ensemble. Retain relative time, pitch and
  // articulation, without a copy of the input buffer or any player ID.
  function themeMemory(limit=16) {
    if (!Number.isInteger(limit) || limit<2 || limit>128) throw RangeError('Theme capacity');
    const motifs=new Map();
    let serial=0, clock=0;
    const remember=(notes,at,part='melody')=>{
      if (!Number.isFinite(at) || at<clock) throw RangeError('Observation order');
      if (!Array.isArray(notes) || notes.length<2 || notes.length>16) throw RangeError('Phrase length');
      const origin=notes[0].b, base=notes[0].midi;
      const shape=notes.map(({b,midi,d,vel},j)=>{
        if (!Number.isFinite(b) || !Number.isInteger(midi) || midi<0 || midi>127 ||
            !(d>0) || !Number.isFinite(d) || (j && b<=notes[j-1].b))
          throw RangeError('Expected a single played line');
        return {b:b-origin,delta:midi-base,d,vel:Number.isFinite(vel)?clamp(vel,.05,1):.65};
      });
      // Transposition and proportional changes of speed leave identity
      // intact. Do not merge phrases just because both go up and down.
      const span=shape[shape.length-1].b;
      const sig=shape.map(n=>n.delta+'/'+Math.round(24*n.b/span)).join(' ');
      clock=at;
      for (const [id,m] of motifs) if (m.sig===sig) {
        m.heard++; m.last=at; m.parts.add(part);
        return id;
      }
      if (motifs.size===limit) {
        let cut, value=Infinity;
        for (const [id,m] of motifs) {
          if (id===1) continue; // keep the opening across intervening sections
          const importance=m.last+8*Math.min(4,m.heard)+4*m.parts.size;
          if (importance<value) { value=importance; cut=id; }
        }
        motifs.delete(cut);
      }
      const id=++serial;
      motifs.set(id,{shape,sig,parts:new Set([part]),first:at,last:at,heard:1,played:-Infinity});
      return id;
    };
    function choose(at,{part,returning=false}={}) {
      if (!Number.isFinite(at) || at<clock) throw RangeError('Recall order');
      let id=null, best=-Infinity;
      for (const [key,m] of motifs) {
        // Leave a turn between quotations. At a return, favour material
        // recognised by several parts or established near the opening.
        const score=Math.log2(1+m.heard)+.58*m.parts.size+
          (part && !m.parts.has(part) ? .64:0) - 3.2*Math.exp(-(at-m.played)/6)+
          (returning ? (key===1?2:0)+Math.min(1,(at-m.first)/32) : 2*Math.exp(-(at-m.last)/8));
        if (score>best) { best=score; id=key; }
      }
      return id;
    }
    function voice(id,{root,stretch=1,direction=1,offset=0,accent=1}={}) {
      const m=motifs.get(id);
      if (!m) return [];
      if (!Number.isInteger(root) || !(stretch>0) || !Number.isFinite(stretch) ||
          ![1,-1].includes(direction) || !Number.isFinite(offset) || !Number.isFinite(accent))
        throw RangeError('Theme transformation');
      return m.shape.map(n=>({b:offset+n.b*stretch,d:n.d*stretch,
        midi:root+n.delta*direction,vel:clamp(n.vel*accent,.05,1)}));
    }
    function played(id,at) {
      if (!Number.isFinite(at) || at<clock) throw RangeError('Performance order');
      const m=motifs.get(id);
      if (m) { m.played=at; clock=at; }
    }
    return {remember,choose,voice,played,get size(){return motifs.size;}};
  }

  // Use the same moving voices as the accompaniment. Partner's chart
  // stores key-relative pitches. Convert once before comparing with MIDI.
  function conversationChart(chart,style) {
    const rows=[];
    const pc=x=>mod12(x+chart.tonicPc);
    chart.bars.forEach((bar,i)=>bar.segs.forEach(({chord,at,len})=>{
      rows.push({at:i*chart.bpb+at, width:len, bassPc:pc(chord.bass),
        pcs:[pc(chord.root),...chord.tones.filter(x=>x!==chord.root).map(pc)]});
    }));
    const shape=planPianoExpression(rows,{style,key:{tonic:chart.tonicPc,mode:chart.mode},loop:true});
    const at=beat=>{
      const t=beat%chart.length;
      let l=0,h=rows.length;
      while (l+1<h) { const i=(l+h)>>1; if (rows[i].at<=t+1e-6) l=i; else h=i; }
      return shape[l];
    };
    return {at,seat:seatFor(style),style};
  }

  // Take the last singable cell and answer it over the new changes.
  // Minimise a whole path: the opening contour should be recognisable
  // but the final interval may turn around to reach a guide tone.
  function answerCell({chart,inst,user,role,turn,cue,room,settings,memory}) {
    if (!user?.touch || user.n<2 || role!=='answer' || !user.pitches.every(Number.isFinite)) return null;
    const {start,beats}=turn, {touch,rhythm,pitches,vels}=user;
    const varied=memory.turns%4>=2;
    // In the additive charts one score beat is an eighth. Count a
    // 2+2+3 figure as a connected idea across the long subdivision.
    const eighth=(room.style==='prog' && chart.bpb===7) || (room.style==='math58' && chart.bpb===5);
    const unit=eighth?1:chart.compound?1/3:.5;
    const first=Math.ceil((cue.wait-1e-6)/unit)*unit;
    let i=user.n-1;
    while (i>0 && user.n-i<5 && rhythm[i].b-rhythm[i-1].b<(eighth?3.25:1.85) &&
           rhythm[user.n-1].b-rhythm[i-1].b<=beats-first-.76) i--;
    if (i===user.n-1) return null;
    const origin=rhythm[i].b;
    const pickup=eighth?origin%chart.bpb:origin%1;
    const offset=first+(rhythm[user.n-1].b-origin+first+pickup<=beats-.8?pickup:0);
    const cell=rhythm.slice(i).map(({b,trip},j)=>{
      const d=touch[i+j]??rhythm[i+j].d;
      const interval=j?pitches[i+j]-pitches[i+j-1]:0;
      const v=vels[i+j];
      return {b:b-origin+offset,d,trip,interval:clamp(interval,-7,7),accent:Number.isFinite(v)?clamp(v,0,1) : .65};
    });
    // When there is room let the current chord ask a question and
    // finish it on the next. A long pause belongs to the other players.
    const last=cell[cell.length-1], pos=start+last.b;
    const change=chart.nextChange(pos)-start;
    let end=change>last.b+.32 && change-last.b<=2.25 ? change : last.b+unit*(varied?1:2);
    if (end<beats-(eighth?1.1:.52)) {
      if (end-last.b>=unit*2.9 && room.seat[3]>.63)
        cell.push({b:end-unit,d:unit,interval:varied?2:-2,accent : .52});
      cell.push({b:end,d:Math.min(1.45,beats-end-.22),interval:varied?2:-2,accent : .69});
    }
    const center=inst.center+(settings.register==='high'?6:settings.register==='low'?-5:0);
    const pivot=memory.lastEnd??pitches[i];
    const base=center+clamp(pivot-center,-5,5)*.5;
    let path=[];
    for (const [j,n] of cell.entries()) {
      const t=start+n.b, chord=chart.at(t), h=room.at(t);
      const final=j===cell.length-1;
      const gap=final?beats-n.b-.16:cell[j+1].b-n.b;
      n.d=clamp(n.d,.09,gap);
      n.final=final;
      n.strong=final || n.accent>=.74 || stresses(room.seat[1],t%chart.bpb);
      const options=[];
      for (let midi=Math.max(inst.lo,center-10); midi<=Math.min(inst.hi,center+10); midi++) {
        const pc=mod12(midi-chart.tonicPc), absolute=mod12(midi);
        const target=chord.toneSet.has(pc);
        if (!target && (final || n.strong || n.d>=.74 || !chord.colors.has(pc))) continue;
        const home=final && pc===0 && chord.root===0;
        const merit=(home?1.4:0)+(h.focus.includes(absolute)?1.2:0)+
          (h.essential.includes(absolute) ? .54:0)+(target ? .4:0);
        const cost=.061*Math.abs(midi-center)-merit;
        const state={cost:Infinity,midi,pc,target};
        if (!j) state.cost=cost+.38*Math.abs(midi-base);
        for (const prev of path) {
          const delta=midi-prev.midi;
          const limit=n.b-cell[j-1].b<.38?4:7;
          if (Math.abs(delta)>limit) continue;
          const contrary=n.interval*delta<0;
          const tie=delta===0 && n.interval!==0;
          const shape=Math.abs(delta-n.interval)*(final ? .37 : .86)+(contrary&&!final?1.7:0)+(tie?1.55:0);
          const moving=prev.h.moves.some(([a,b])=>a===mod12(prev.midi) && b===absolute);
          const score=cost+prev.cost+shape-(prev.h!==h && moving?2.18:0);
          if (score<state.cost) { state.cost=score; state.prev=prev; }
        }
        state.h=h;
        if (Number.isFinite(state.cost)) options.push(state);
      }
      if (!options.length) return null;
      path=options;
    }
    let win=path.reduce((a,b)=>a.cost<=b.cost?a:b);
    for (let j=cell.length-1;j>=0;j--) {
      const {midi,pc,target}=win;
      Object.assign(cell[j],{midi,pc,target});
      win=win.prev;
    }
    const tail=cell[cell.length-1];
    return {notes:cell,meta:{role,type:'melody',rel:'answerCell',relText:'turning your rhythm towards the next chord',
      endPc:tail.pc,endChord:chart.at(start+tail.b),sourceCount:user.n-i}};
  }

  // The original performer owns swing and ornaments. Here a tongued
  // attack, a picked note, a bow change and a key release have different
  // meanings. No second jitter source or pitch edits.
  function phraseReply(notes,{chart,room,cue,inst,turn,settings,tempo}) {
    const {start,beats}=turn, spb=60/tempo;
    const gate=room.seat[3];
    const dyn=settings.dynamics==='even' ? .32:1;
    let breath=0;
    for (const [j,n] of notes.entries()) {
      const next=notes[j+1], prev=notes[j-1], at=start+n.b, h=room.at(at);
      const focus=h.focus.includes(mod12(n.midi));
      const accent=stresses(room.seat[1],at%chart.bpb);
      const connected=prev && n.b-prev.b<=.67 && Math.abs(n.midi-prev.midi)<=4;
      const gap=next?next.b-n.b:beats-n.b;
      const v=n.accent??cue.touch;
      let scale=(focus ? .087:0)+.026*h.weight+(accent ? .062 : -.021)+.43*(v-.65);
      let length=1;
      const slur=n.orn.legato || n.orn.slideFrom!=null;
      if (inst.fam==='wind' || inst.fam==='bowed') {
        if (!connected) breath=0;
        breath+=n.d*spb;
        const take=breath>(inst.fam==='wind'?2.7:1.85) && !n.strong;
        scale+=connected?-.048 : .061;
        length=take ? .72:connected?1.14:1;
        if (take) breath=0;
      } else if (inst.fam==='guitar') {
        scale+=slur?-.124:connected?-.039 : .057;
        length=n.orn.bendFrom!=null || slur?1.07:!n.strong ? .5+.5*gate:1;
        if (room.style==='thall') delete n.orn.vib;
      } else if (inst.fam==='lead') {
        length=inst.glide&&connected?1.15 : .52+.48*gate;
        if (inst.glide&&connected) scale-=.072;
      } else if (inst.sy==='o_jazz') {
        scale=0;
        length=accent?gate:connected?1.15 : .9;
      } else {
        length=(inst.sy==='k_mallet' ? .78:inst.rec==='ep' ? .9:1)*(n.strong?1 : .58+.42*gate);
        if (next && next.midi===n.midi) length*=.83;
      }
      if (n.final && !n.short) { length=1; scale-=.047; }
      n.vel=clamp(n.vel*(1+dyn*clamp(scale,-.32,.29)),.08,1);
      // Check the sounding clock including grace attacks, not just the grid.
      const floor=cue.wait+(n.orn.grace?.ahead||0)/spb;
      n.dt=Math.max(n.dt,(floor-n.warpB)*spb);
      const on=n.warpB+n.dt/spb;
      const available=Math.min(beats-on-.028,next?next.warpB+next.dt/spb-on-.008:Infinity);
      const touch=n.accent!=null && !n.short && !n.orn.ghost ? Math.min(.78*n.d,.16/spb) : .055;
      n.len=Math.min(available,Math.max(touch,Math.min(n.len*length,gap)));
    }
    for (let i=notes.length-1;i>=0;i--) if (!(notes[i].len>.025)) notes.splice(i,1);
  }

  function partnerHarmonicCue(chart, startBeat, beats) {
    if (!chart || typeof chart.at !== 'function') return { tension: 0.3, cadence: false, colorBias: 0, densMul: 1, centerLift: 0 };
    const b0 = Number(startBeat) || 0;
    const span = Math.max(1, Number(beats) || 4);
    const chStart = chart.at(b0);
    const chEnd = chart.at(b0 + Math.max(0, span - 0.5));
    const chNext = chart.at(b0 + span);
    const isDom = (ch) => !!(ch && (/7|9|13/.test(String(ch.q || '')) && ch.root === 7));
    const isBorrowed = (ch) => !!(ch && ch.borrowed);
    const cadence = !!(isDom(chEnd) && chNext && chNext.root === 0);
    const borrowed = isBorrowed(chStart) || isBorrowed(chEnd);
    const tension = clamp((cadence ? 0.78 : 0.32) + (borrowed ? 0.22 : 0), 0, 1);
    return {
      tension,
      cadence,
      borrowed,
      colorBias: borrowed ? 0.25 : cadence ? 0.18 : 0,
      densMul: cadence ? 1.08 : borrowed ? 0.94 : 1.0,
      centerLift: cadence ? 2 : borrowed ? 1 : 0,
    };
  }


  // =========================================================================
  // 7. PARTNER v6: INCREMENTAL MOTIF ORACLE, INSTRUMENT ERGONOMICS & COACH
  // =========================================================================
  function _scalePcsFromChart(chart) {
    if (chart && Array.isArray(chart.keyScale) && chart.keyScale.length) {
      const tonic = Number(chart.tonicPc) || 0;
      return chart.keyScale.map((s) => mod12(tonic + s));
    }
    return [0, 2, 4, 5, 7, 9, 11];
  }

  function _nearestScaleMidi(midi, scalePcs) {
    const pc = mod12(Math.round(midi));
    if (scalePcs.includes(pc)) return Math.round(midi);
    for (let d = 1; d <= 6; d++) {
      if (scalePcs.includes(mod12(pc + d))) return Math.round(midi) + d;
      if (scalePcs.includes(mod12(pc - d))) return Math.round(midi) - d;
    }
    return Math.round(midi);
  }

  function _diatonicStep(midi, deltaSteps, chart) {
    const scalePcs = _scalePcsFromChart(chart);
    const base = _nearestScaleMidi(midi, scalePcs);
    if (!deltaSteps) return base;
    const dir = deltaSteps > 0 ? 1 : -1;
    let rem = Math.abs(deltaSteps);
    let cur = base;
    while (rem > 0) {
      cur += dir;
      if (scalePcs.includes(mod12(cur))) rem--;
    }
    return cur;
  }

  function _diatonicDistance(m1, m2, chart) {
    const scalePcs = _scalePcsFromChart(chart);
    const a = _nearestScaleMidi(m1, scalePcs);
    const b = _nearestScaleMidi(m2, scalePcs);
    if (a === b) return 0;
    const dir = b > a ? 1 : -1;
    let steps = 0, cur = a;
    while (cur !== b && steps < 36) {
      cur += dir;
      if (scalePcs.includes(mod12(cur))) steps++;
    }
    return steps * dir;
  }

  /**
   * Somax2 / Continuator-inspired incremental session motif graph.
   * Indexes both player and partner motifs as scale-invariant diatonic contours + rational rhythms.
   */
  class MotifOracle {
    constructor(maxMotifs = 24) {
      this.maxMotifs = maxMotifs;
      this.motifs = [];
    }
    diatonicSequence(pitches, stepDelta, chart) {
      if (!Array.isArray(pitches) || !pitches.length) return [];
      return pitches.map((m) => clamp(_diatonicStep(m, stepDelta, chart), 36, 96));
    }
    tonalInvert(pitches, pivotMidi, chart) {
      if (!Array.isArray(pitches) || !pitches.length) return [];
      const pivot = pivotMidi != null ? pivotMidi : pitches[0];
      return pitches.map((m) => {
        const dist = _diatonicDistance(pivot, m, chart);
        return clamp(_diatonicStep(pivot, -dist, chart), 36, 96);
      });
    }
    augment(rhythm, factor = 1.5, maxBeats = 8) {
      if (!Array.isArray(rhythm) || !rhythm.length) return [];
      const b0 = rhythm[0].b || 0;
      return rhythm
        .map((x) => ({ ...x, b: (x.b - b0) * factor, d: Math.min(2.5, (x.d || 0.5) * factor) }))
        .filter((x) => x.b < maxBeats - 0.25);
    }
    diminish(rhythm, factor = 0.5) {
      if (!Array.isArray(rhythm) || !rhythm.length) return [];
      const b0 = rhythm[0].b || 0;
      return rhythm.map((x) => ({ ...x, b: (x.b - b0) * factor, d: Math.max(0.125, (x.d || 0.5) * factor) }));
    }
    fragmentTail(phrase) {
      if (!phrase || !Array.isArray(phrase.rhythm) || phrase.rhythm.length < 3) return null;
      const take = Math.max(2, Math.min(4, Math.ceil(phrase.rhythm.length * 0.5)));
      const rSlice = phrase.rhythm.slice(-take);
      const pSlice = phrase.pitches.slice(-take);
      const b0 = rSlice[0].b || 0;
      return {
        rhythm: rSlice.map((x) => ({ ...x, b: x.b - b0 })),
        pitches: pSlice.slice(),
      };
    }
    ingest(phrase, chart, owner = 'user', turnIdx = 0) {
      if (!phrase || !Array.isArray(phrase.pitches) || phrase.pitches.length < 2 || !Array.isArray(phrase.rhythm)) return null;
      const steps = [];
      for (let i = 1; i < phrase.pitches.length; i++) {
        steps.push(_diatonicDistance(phrase.pitches[i - 1], phrase.pitches[i], chart));
      }
      const b0 = phrase.rhythm[0].b || 0;
      const normRhythm = phrase.rhythm.map((x) => ({ b: Math.max(0, (x.b || 0) - b0), d: x.d || 0.5, strong: !!x.strong }));
      const meanVel = phrase.vels && phrase.vels.length ? phrase.vels.reduce((a, b) => a + b, 0) / phrase.vels.length : 0.72;
      const hasBend = !!(phrase.bends && phrase.bends.some((b) => Math.abs(b) > 0.35));
      const entry = {
        owner,
        turnIdx,
        pitches: phrase.pitches.slice(),
        rhythm: normRhythm,
        contour: steps,
        n: phrase.pitches.length,
        meanVel,
        hasBend,
      };
      this.motifs.push(entry);
      if (this.motifs.length > this.maxMotifs) this.motifs.shift();
      return entry;
    }
    queryBestReply(userPhrase, chart, role = 'answer', turnIdx = 0, rng = Math.random) {
      const pick = (arr) => arr[Math.floor((typeof rng === 'function' ? rng() : rng.next ? rng.next() : Math.random()) * arr.length)];
      if (userPhrase && Array.isArray(userPhrase.pitches) && userPhrase.pitches.length >= 2) {
        const modes = ['diatonicSequence', 'tonalInvert', 'echo', 'fragmentTail'];
        if (userPhrase.pitches.length >= 3) modes.push('diminish');
        if (userPhrase.pitches.length <= 5) modes.push('augment');
        const kind = pick(modes);
        if (kind === 'diatonicSequence') {
          const step = pick([1, -1, 2, -2, 3]);
          return {
            kind: 'sequenceUser',
            rhythm: userPhrase.rhythm.map((x) => ({ ...x, b: x.b - userPhrase.rhythm[0].b + (userPhrase.rhythm[0].b % 1), final: false })),
            pitches: this.diatonicSequence(userPhrase.pitches, step, chart),
            text: step > 0 ? 'your motif sequenced up in the key' : 'your motif sequenced down in the key',
          };
        }
        if (kind === 'tonalInvert') {
          return {
            kind: 'mirror',
            rhythm: userPhrase.rhythm.map((x) => ({ ...x, b: x.b - userPhrase.rhythm[0].b + (userPhrase.rhythm[0].b % 1), final: false })),
            pitches: this.tonalInvert(userPhrase.pitches, userPhrase.pitches[0], chart),
            text: 'your contour inverted in the key',
          };
        }
        if (kind === 'augment') {
          const r = this.augment(userPhrase.rhythm, 1.5, 8);
          if (r.length >= 2) {
            return {
              kind: 'augmentUser',
              rhythm: r,
              pitches: userPhrase.pitches.slice(0, r.length),
              text: 'your phrase stretched out with extra space',
            };
          }
        }
        if (kind === 'diminish') {
          const r = this.diminish(userPhrase.rhythm, 0.5);
          return {
            kind: 'diminishUser',
            rhythm: r,
            pitches: userPhrase.pitches.slice(0, r.length),
            text: 'your idea answered in double-time',
          };
        }
        if (kind === 'fragmentTail') {
          const frag = this.fragmentTail(userPhrase);
          if (frag) {
            return {
              kind: 'fragmentUser',
              rhythm: frag.rhythm,
              pitches: this.diatonicSequence(frag.pitches, role === 'answer' ? -1 : 1, chart),
              text: 'the tail of your phrase, developed into a reply',
            };
          }
        }
      }
      // Recall an earlier user motif from earlier in the session (Somax2 / Continuator continuity)
      const userHistory = this.motifs.filter((m) => m.owner === 'user' && turnIdx - m.turnIdx >= 2);
      if (userHistory.length) {
        const m = pick(userHistory);
        const step = pick([0, 1, -1]);
        return {
          kind: 'recallUser',
          rhythm: m.rhythm.map((x) => ({ ...x })),
          pitches: step ? this.diatonicSequence(m.pitches, step, chart) : m.pitches.slice(),
          text: 'bringing back your earlier motif in a new harmonic light',
        };
      }
      return null;
    }
  }

  /**
   * Physical Instrument Ergonomics filter:
   *  - Winds (sax/trumpet/flute): lung-capacity breath gaps (>6 continuous beats -> 0.5-beat breath)
   *  - Fretted strings (guitar/bass/banjo/ukulele): ergonomic fret-hand span (folds >14-semi leaps)
   *  - Keys/organ: marks sustained climax notes for rotary/expression swell
   */
  function applyInstrumentErgonomics(notes, instSpec) {
    if (!Array.isArray(notes) || !notes.length || !instSpec) return notes;
    const fam = String(instSpec.fam || 'guitar').toLowerCase();
    const lo = instSpec.lo != null ? instSpec.lo : 48;
    const hi = instSpec.hi != null ? instSpec.hi : 86;

    if (fam === 'wind' || fam === 'horn' || fam === 'sax' || fam === 'brass') {
      let breathUsed = 0;
      let prevEnd = notes[0].b || 0;
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        const gap = (n.b || 0) - prevEnd;
        if (gap >= 0.45) breathUsed = 0;
        breathUsed += (n.d || 0.5);
        if (breathUsed > 6.0 && i > 0) {
          // Shorten previous note slightly to insert realistic lung breath
          notes[i - 1].d = Math.max(0.2, (notes[i - 1].d || 0.5) - 0.35);
          notes[i - 1].breathAfter = true;
          breathUsed = n.d || 0.5;
        }
        prevEnd = (n.b || 0) + (n.d || 0.5);
      }
    } else if (fam === 'guitar' || fam === 'bass' || fam === 'banjo' || fam === 'ukulele') {
      for (let i = 1; i < notes.length; i++) {
        const prev = notes[i - 1];
        const cur = notes[i];
        const dt = (cur.b || 0) - (prev.b || 0);
        // Fast consecutive notes (>14 semis apart) are folded into ergonomic hand-box unless intentional climax
        if (dt < 0.75 && Math.abs(cur.midi - prev.midi) > 14 && !cur.final) {
          let m = cur.midi;
          while (m - prev.midi > 12 && m - 12 >= lo) m -= 12;
          while (prev.midi - m > 12 && m + 12 <= hi) m += 12;
          cur.midi = m;
        }
      }
    } else if (fam === 'keys' || fam === 'organ' || fam === 'piano') {
      for (const n of notes) {
        if ((n.d || 0) >= 1.5 && n.final) n.swell = true;
      }
    }
    return notes;
  }

  /**
   * Bidirectional Glass-Box Coaching summary: reflects what the player played AND how Partner answered.
   */
  function coachFeedback(userPhrase, partnerPlan, chart, role = 'answer') {
    const DEG_NAMES = ['root', '♭2', '2nd', '♭3', '3rd', '4th', '♯4', '5th', '♭6', '6th', '♭7', '7th'];
    const tonic = (chart && Number(chart.tonicPc)) || 0;
    const parts = [];
    if (userPhrase && Array.isArray(userPhrase.pitches) && userPhrase.pitches.length) {
      const lastU = userPhrase.pitches[userPhrase.pitches.length - 1];
      const deg = DEG_NAMES[mod12(Math.round(lastU) - tonic)];
      const bendNote = userPhrase.bends && userPhrase.bends.some((b) => b > 0.35) ? ' with a bend' : '';
      parts.push(`You ended on the ${deg}${bendNote}`);
    }
    if (partnerPlan && partnerPlan.meta && partnerPlan.meta.relText) {
      parts.push(`Partner answered by ${partnerPlan.meta.relText}`);
    } else if (partnerPlan && Array.isArray(partnerPlan.notes) && partnerPlan.notes.length) {
      const lastP = partnerPlan.notes[partnerPlan.notes.length - 1];
      const pDeg = DEG_NAMES[mod12(Math.round(lastP.midi) - tonic)];
      parts.push(`Partner ${role === 'ask' ? 'asked' : 'resolved'} on the ${pDeg}`);
    }
    return parts.length ? parts.join(' — ') + '.' : null;
  }


  // =========================================================================
  // 8. ON-THE-FLY REHARMONIZATION DIAL & LIVE VOICE-LEADING GUIDE-TONE THREADS
  // =========================================================================
  function _cloneChord(ch) {
    return ch ? { ...ch } : { root: 0, q: 'maj' };
  }

  /**
   * On-the-fly harmonic reharmonization dial:
   *   spice = 0 (Straight): untouched
   *   spice = 1 (Colorful): idiomatic 7th extensions, modal interchange (iv), secondary dominants
   *   spice = 2 (Spicy): tritone substitutions (V7 -> bII7), backdoor cadences (bVII7 -> I), altered dominants
   */
  function reharmonizeProgression(bars, keyCtx, spice = 0) {
    const level = clamp(Math.round(Number(spice) || 0), 0, 2);
    if (!Array.isArray(bars) || !bars.length || level === 0) return bars;
    const mode = (keyCtx && keyCtx.mode) || 'major';
    const isDorian = mode === 'dorian';
    const isMinorMode = mode === 'minor' || mode === 'aeolian' || mode === 'harmonicMinor' || mode === 'melodicMinor';
    return bars.map((bar, idx) => {
      const nextBar = bars[(idx + 1) % bars.length];
      const nextRoot = nextBar && nextBar.segs && nextBar.segs[0] ? mod12(nextBar.segs[0].root) : 0;
      const newSegs = (bar.segs || []).map((seg, si) => {
        const c = _cloneChord(seg);
        const r = mod12(c.root);
        const q = String(c.q || 'maj');
        const isLastSeg = si === bar.segs.length - 1;

        if (isDorian) {
          if (level >= 1) {
            if (r === 0 && q === 'min') {
              c.q = 'min7';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Added minor 7th for Dorian warmth';
            } else if (r === 5 && (q === 'maj' || q === '7')) {
              c.q = level >= 2 ? '9' : '7';
              c.reharmTag = 'dorian-colour';
              c.reharmNote = 'Signature Dorian IV7 colour (keeps the natural 6th intact)';
            } else if (r === 10 && q === 'maj') {
              c.q = 'maj7';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Added major 7th on ♭VII for Dorian colour';
            }
          }
          if (level >= 2 && r === 0 && c.q === 'min7') {
            c.q = 'min9';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added 9th extension over Dorian tonic';
          }
          return c;
        }

        if (isMinorMode) {
          if (level >= 1) {
            if ((r === 0 || r === 5) && q === 'min') {
              c.q = 'min7';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Added minor 7th for warmer minor colour';
            } else if ((r === 3 || r === 8) && q === 'maj') {
              c.q = 'maj7';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Added major 7th over minor-key ♭III / ♭VI';
            } else if (r === 10 && q === 'maj') {
              c.q = '7';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Added dominant 7th on subtonic ♭VII';
            } else if (r === 2 && q === 'dim') {
              c.q = 'm7b5';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Extended ii° to half-diminished m7♭5';
            }
          }
          if (level >= 2 && isLastSeg) {
            if (r === 7 && (q === 'min' || q === 'm7') && nextRoot === 0) {
              c.q = '7';
              c.borrowed = true;
              c.reharmTag = 'harmonic-minor-dom';
              c.reharmNote = 'Harmonic-minor V7 creates a leading-tone pull back to i';
            } else if (r === 0 && c.q === 'min7') {
              c.q = 'min9';
              c.reharmTag = 'color-extension';
              c.reharmNote = 'Added 9th colour over minor tonic';
            }
          }
          return c;
        }

        if (level >= 1) {
          // 1. Color extensions on plain triads
          if (q === 'maj' && (r === 0 || r === 5)) {
            c.q = 'maj7';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added major 7th for warmer harmonic color';
          } else if (q === 'min' && (r === 2 || r === 4 || r === 9)) {
            c.q = 'min7';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added minor 7th for smoother voice-leading';
          } else if (q === 'maj' && r === 7 && nextRoot === 0) {
            c.q = '7';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added dominant 7th to sharpen the tritone pull home';
          }
          // 2. Modal interchange: IV resolving to I borrows minor iv on the final beat/bar
          if (isLastSeg && r === 5 && (q === 'maj' || q === 'maj7') && nextRoot === 0 && idx > 0) {
            c.q = 'min6';
            c.borrowed = true;
            c.reharmTag = 'modal-interchange';
            c.reharmNote = 'Borrowed minor iv6 (modal interchange) for a bittersweet ♭6 -> 5 pull';
          }
        }

        if (level >= 2 && isLastSeg) {
          // 3. Tritone substitution: V7 -> I becomes bII7 -> I (exact shared 3rd & b7th guide tones!)
          if (r === 7 && (c.q === '7' || c.q === '9' || c.q === '13' || q === '7') && nextRoot === 0) {
            c.root = 1; // bII
            c.q = '7';
            c.borrowed = true;
            c.reharmTag = 'tritone-sub';
            c.reharmNote = 'Tritone sub (♭II7 shares the exact same 3rd & ♭7th guide tones as V7, with chromatic bass descent ♭2 -> 1)';
          } else if (r === 5 && nextRoot === 0 && idx === bars.length - 1) {
            // 4. Backdoor cadence on final turnaround: IV -> bVII7 -> I
            c.root = 10; // bVII
            c.q = '9';
            c.borrowed = true;
            c.reharmTag = 'backdoor-cadence';
            c.reharmNote = 'Backdoor dominant (♭VII9 -> I) borrowed from parallel minor';
          } else if (r === 9 && (q === 'min' || c.q === 'min7') && nextRoot === 2) {
            // 5. Secondary dominant: vi -> V7/ii -> ii
            c.q = '7';
            c.secondaryDom = true;
            c.reharmTag = 'secondary-dom';
            c.reharmNote = 'Secondary dominant (VI7 -> ii) creating a chromatic leading tone into ii';
          }
        }
        return c;
      });
      return { ...bar, segs: newSegs };
    });
  }

  /**
   * Computes live voice-leading guide-tone threads (3rds & 7ths) across barlines,
   * flagging half-step resolutions (±1 semi) and common tones (0 semi).
   */
  function guideToneThreads(bars, keyCtx, chordPcsFn, { loop = true } = {}) {
    if (!Array.isArray(bars) || !bars.length) return [];
    const tonic = (keyCtx && typeof keyCtx.tonic === 'number') ? keyCtx.tonic
      : (keyCtx && typeof keyCtx.tonic === 'string' && { C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11 }[keyCtx.tonic] || 0);

    const barGuides = bars.flatMap((bar, idx) => bar.segs.map((ch, seg) => {
      const pcs = chordPcsFn?.(ch, keyCtx);
      const rPc = pcs?.[0] ?? mod12(tonic + (ch.root || 0));
      const q = String(ch.q || 'maj');
      const thirdIv = /^m(?!aj)|min|dim/.test(q) ? 3 : /sus4/.test(q) ? 5 : /sus2/.test(q) ? 2 : 4;
      const seventhIv = /maj7/.test(q) ? 11 : /dim7/.test(q) ? 9 : /7|9|11|13/.test(q) ? 10 : /6/.test(q) ? 9 : 7;
      const g3 = pcs?.[1] ?? mod12(rPc + thirdIv);
      const g7 = pcs ? (pcs[3] ?? pcs[2] ?? pcs[0]) : mod12(rPc + seventhIv);
      // Place in middle register (C4=60..B4=71)
      const m3 = 60 + g3;
      const m7 = 60 + g7;
      return {
        bar: idx, seg,
        chordRoot: rPc,
        q,
        reharmTag: ch.reharmTag || null,
        reharmNote: ch.reharmNote || null,
        guidePcs: [g3, g7],
        guideMidis: [m3, m7],
        resolutions: [],
      };
    }));

    for (let i = 0; i < barGuides.length - (loop ? 0 : 1); i++) {
      const cur = barGuides[i];
      const nxt = barGuides[(i + 1) % barGuides.length];
      for (const fm of cur.guideMidis) {
        let bestTo = nxt.guideMidis[0], bestSemi = 99;
        for (const tm of nxt.guideMidis) {
          for (const oct of [-12, 0, 12]) {
            const d = (tm + oct) - fm;
            if (Math.abs(d) < Math.abs(bestSemi)) {
              bestSemi = d;
              bestTo = tm + oct;
            }
          }
        }
        const absD = Math.abs(bestSemi);
        const kind = absD === 0 ? 'common-tone' : absD === 1 ? 'half-step-resolution' : absD === 2 ? 'stepwise' : 'leap';
        cur.resolutions.push({
          fromMidi: fm,
          toMidi: bestTo,
          semi: bestSemi,
          kind,
          label: kind === 'common-tone' ? 'holds as common tone'
            : kind === 'half-step-resolution' ? (bestSemi < 0 ? 'resolves down a half-step' : 'resolves up a half-step')
            : kind === 'stepwise' ? (bestSemi < 0 ? 'steps down' : 'steps up')
            : 'leaps to next guide tone',
        });
      }
    }
    return barGuides;
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // 10. ADAPTIVE HABIT DIAGNOSTICS & AUTO-REMEDIATION DRILLS (v2.6 — Step 3)
  // ═══════════════════════════════════════════════════════════════════════════

  function _median(arr) {
    if (!arr || !arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function _mean(arr) {
    if (!arr || !arr.length) return 0;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i];
    return sum / arr.length;
  }

  function _rms(arr) {
    if (!arr || !arr.length) return 0;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i] * arr[i];
    return Math.sqrt(sum / arr.length);
  }

  /**
   * Rolling cross-session habit tracker that diagnoses recurring player tendencies:
   * timing drift (rushing/dragging), turnaround rush, missed 3rd/7th guide-tone
   * resolutions, narrow register ("box lock"), and overplaying (lack of breathing space).
   */
  class HabitTracker {
    constructor(opts = {}) {
      this.maxTurns = Math.max(8, opts.maxTurns || 32);
      this.storageKey = opts.storageKey || null;
      this.turns = [];
      if (this.storageKey) this._loadStorage();
    }

    _loadStorage() {
      try {
        const st = typeof globalThis !== 'undefined' && globalThis.IntervalStore;
        const parsed = st && st.getJSON ? st.getJSON(this.storageKey, null) : null;
        if (parsed && Array.isArray(parsed.turns)) this.turns = parsed.turns.slice(-this.maxTurns);
      } catch (e) {}
    }

    _saveStorage() {
      if (!this.storageKey) return;
      try {
        const payload = { v: 1, turns: this.turns };
        const st = typeof globalThis !== 'undefined' && globalThis.IntervalStore;
        if (st && st.setJSON) st.setJSON(this.storageKey, payload);
      } catch (e) {}
    }

    /**
     * Records one player turn. Accepts either precomputed metrics or raw phrase notes.
     */
    recordTurn(turn = {}) {
      const notes = Array.isArray(turn.notes) ? turn.notes : [];
      const phraseBeats = Math.max(1, Number(turn.phraseBeats) || 4);
      const tempo = Math.max(40, Math.min(260, Number(turn.tempo) || 110));

      // Pitch range (semitones)
      let spanSemis = Number.isFinite(turn.pitchRangeSemis) ? turn.pitchRangeSemis : null;
      if (spanSemis === null && notes.length >= 2) {
        let lo = 127, hi = 0;
        for (const n of notes) {
          const m = Number(n.midi);
          if (Number.isFinite(m)) { if (m < lo) lo = m; if (m > hi) hi = m; }
        }
        spanSemis = hi >= lo ? (hi - lo) : 0;
      }

      // Density (notes per beat)
      const noteCount = Number.isFinite(turn.noteCount) ? turn.noteCount : notes.length;
      const notesPerBeat = noteCount / phraseBeats;

      // Timing error (ms): negative = rushing, positive = dragging
      let beatErrMs = Number.isFinite(turn.beatErrMs) ? turn.beatErrMs : null;
      if (beatErrMs === null && notes.length) {
        const errs = notes.map((n) => n.errMs).filter(Number.isFinite);
        if (errs.length) beatErrMs = _mean(errs);
      }

      // Turnaround flag (explicit or last 25% of chorus)
      const isTurnaround = typeof turn.isTurnaround === 'boolean'
        ? turn.isTurnaround
        : (Number.isFinite(turn.barIdx) && Number.isFinite(turn.totalBars) && turn.totalBars >= 4
          ? turn.barIdx >= Math.floor(turn.totalBars * 0.75) : false);

      // Guide-tone hit rate (explicit or computed against targetGuidePcs)
      let gtHits = Number.isFinite(turn.guideToneHits) ? turn.guideToneHits : 0;
      let gtOpps = Number.isFinite(turn.guideToneOpportunities) ? turn.guideToneOpportunities : 0;
      if (gtOpps === 0 && Array.isArray(turn.targetGuidePcs) && turn.targetGuidePcs.length && notes.length) {
        gtOpps = 1;
        const hit = notes.some((n) => Number.isFinite(n.midi) && turn.targetGuidePcs.includes(mod12(n.midi)));
        gtHits = hit ? 1 : 0;
      }

      const entry = {
        ts: Date.now(),
        tempo,
        beatErrMs,
        isTurnaround,
        gtHits,
        gtOpps,
        spanSemis: spanSemis === null ? 0 : spanSemis,
        notesPerBeat,
        noteCount,
        key: turn.key || null,
        style: turn.style || null,
      };
      this.turns.push(entry);
      if (this.turns.length > this.maxTurns) this.turns.shift();
      this._saveStorage();
      return entry;
    }

    /**
     * Synthesizes a prioritized diagnostic report across the rolling turn window.
     */
    diagnose() {
      const n = this.turns.length;
      const errs = this.turns.map((t) => t.beatErrMs).filter(Number.isFinite);
      const turnErrs = this.turns.filter((t) => t.isTurnaround && Number.isFinite(t.beatErrMs)).map((t) => t.beatErrMs);
      const bodyErrs = this.turns.filter((t) => !t.isTurnaround && Number.isFinite(t.beatErrMs)).map((t) => t.beatErrMs);

      const meanErr = _mean(errs);
      const jitterMs = _rms(errs.map((e) => e - meanErr));
      const turnDelta = (turnErrs.length >= 2 && bodyErrs.length >= 2) ? (_mean(turnErrs) - _mean(bodyErrs)) : 0;

      let totalGtHits = 0, totalGtOpps = 0;
      for (const t of this.turns) { totalGtHits += t.gtHits; totalGtOpps += t.gtOpps; }
      const gtRate = totalGtOpps > 0 ? (totalGtHits / totalGtOpps) : null;

      const spans = this.turns.filter((t) => t.noteCount >= 2).map((t) => t.spanSemis);
      const medSpan = _median(spans);
      const meanDens = _mean(this.turns.map((t) => t.notesPerBeat));
      const avgTempo = Math.round(_mean(this.turns.map((t) => t.tempo)) || 110);

      const habits = [];

      // 1. Turnaround rush (rushing the cadence bars significantly more than mid-chorus)
      if (turnErrs.length >= 2 && bodyErrs.length >= 2 && turnDelta <= -10) {
        habits.push({
          id: 'turnaround-rush',
          severity: Math.min(1, Math.abs(turnDelta) / 28),
          metric: `${Math.round(turnDelta)} ms earlier on turnarounds`,
          summary: `You rush turnarounds by ${Math.round(Math.abs(turnDelta))} ms compared to the rest of the chorus.`,
          coachingTip: 'Lean back on beat 4 of the turnaround and lock your pickup directly to the snare backbeat.',
        });
      }

      // 2. Global timing drift (rushing or dragging)
      if (errs.length >= 3 && Math.abs(meanErr) >= 14) {
        const rushing = meanErr < 0;
        habits.push({
          id: rushing ? 'rushing' : 'dragging',
          severity: Math.min(1, Math.abs(meanErr) / 35),
          metric: `${meanErr > 0 ? '+' : ''}${Math.round(meanErr)} ms mean drift (±${Math.round(jitterMs)} ms jitter)`,
          summary: rushing
            ? `Your phrases sit ~${Math.round(Math.abs(meanErr))} ms ahead of the pocket.`
            : `Your phrases lag ~${Math.round(meanErr)} ms behind the pocket.`,
          coachingTip: rushing
            ? 'Exhale into beat 1 and wait for the kick drum to speak before placing your attack.'
            : 'Subdivide eighth-notes silently ahead of the barline so your attacks land on the front edge of the beat.',
        });
      }

      // 3. Missed guide-tone resolutions (3rds & 7ths)
      if (totalGtOpps >= 3 && gtRate !== null && gtRate < 0.45) {
        habits.push({
          id: 'missed-guide-tones',
          severity: Math.min(1, (0.65 - gtRate) / 0.65),
          metric: `${Math.round(gtRate * 100)}% guide-tone hit rate (${totalGtHits}/${totalGtOpps})`,
          summary: `Only ${Math.round(gtRate * 100)}% of your phrases target the 3rd or 7th across chord changes.`,
          coachingTip: 'Land on the 3rd of the new chord on beat 1 — listen for the half-step pull from the previous 7th.',
        });
      }

      // 4. Narrow register ("box lock")
      if (spans.length >= 3 && medSpan < 6) {
        habits.push({
          id: 'narrow-register',
          severity: Math.min(1, (7 - medSpan) / 7),
          metric: `${Math.round(medSpan)} semitone median span`,
          summary: `Your phrases stay inside a ${Math.round(medSpan)}-semitone window (one box position).`,
          coachingTip: 'Answer a low motif an octave higher or slide up a string to break out of the home box.',
        });
      }

      // 5. Overplaying (no breathing space)
      if (n >= 3 && meanDens > 2.6) {
        habits.push({
          id: 'overplaying',
          severity: Math.min(1, (meanDens - 2.2) / 2.0),
          metric: `${meanDens.toFixed(1)} notes/beat average density`,
          summary: `Dense continuous lines (${meanDens.toFixed(1)} notes/beat) leave little room for phrases to breathe.`,
          coachingTip: 'Leave at least 2 full beats of silence after every statement so the band can answer.',
        });
      }

      habits.sort((a, b) => b.severity - a.severity);

      const scores = {
        pocket: errs.length ? Math.max(0, Math.min(100, Math.round(100 - Math.abs(meanErr) * 1.8 - jitterMs * 0.9))) : 100,
        turnaround: turnErrs.length >= 2 ? Math.max(0, Math.min(100, Math.round(100 - Math.max(0, -turnDelta) * 2.5))) : 100,
        guideTones: gtRate !== null ? Math.max(0, Math.min(100, Math.round(gtRate * 100))) : 100,
        range: spans.length ? Math.max(0, Math.min(100, Math.round(Math.min(100, (medSpan / 10) * 100)))) : 100,
        space: n ? Math.max(0, Math.min(100, Math.round(100 - Math.max(0, meanDens - 1.8) * 28))) : 100,
      };

      return {
        turnsAnalyzed: n,
        avgTempo,
        scores,
        topHabits: habits,
        primaryHabit: habits[0] || null,
      };
    }

    toJSON() { return { v: 1, turns: this.turns.slice() }; }
    load(data) {
      if (data && Array.isArray(data.turns)) this.turns = data.turns.slice(-this.maxTurns);
      this._saveStorage();
    }
    reset() { this.turns = []; this._saveStorage(); }
  }

  /**
   * Generates a targeted, playable remediation micro-drill from a HabitTracker report
   * or explicit habit ID. Output is directly consumable by IntervalBand.practiceDrill().
   */
  function generateRemediationDrill(habitOrReport, ctx = {}) {
    const habit = typeof habitOrReport === 'string'
      ? { id: habitOrReport }
      : (habitOrReport && habitOrReport.primaryHabit)
        ? habitOrReport.primaryHabit
        : (habitOrReport && habitOrReport.id ? habitOrReport : { id: 'polish' });

    const baseTempo = Math.max(60, Math.min(200, Number(ctx.tempo || (habitOrReport && habitOrReport.avgTempo) || 110)));
    const tonic = ctx.tonic || 'C';
    const style = ctx.style || 'jazz';

    const drills = {
      'turnaround-rush': {
        id: 'drill:turnaround-rush',
        habitId: 'turnaround-rush',
        title: 'Turnaround Pocket Anchor',
        goal: 'Hold steady time through bars 3–4 without accelerating into beat 1.',
        tempo: Math.max(68, Math.round(baseTempo * 0.85)),
        tonic,
        style,
        spice: 0,
        bars: ['I', 'vi', 'ii', 'V'],
        partnerMode: 'pocket-lock',
        constraints: { targetDriftMs: [-10, 10], maxTurnaroundDeltaMs: 8 },
        steps: [
          'Play only quarter notes on beats 1 & 3 in bars 1–2.',
          'On bar 4 (V), rest on beat 3 and place a single relaxed pickup on the "and" of 4.',
          'Match the drummer\'s snare backbeat before increasing tempo +5 BPM.',
        ],
      },
      'rushing': {
        id: 'drill:rushing',
        habitId: 'rushing',
        title: 'Deep Pocket Lay-Back',
        goal: 'Center note attacks inside ±10 ms of the groove instead of anticipating beat 1.',
        tempo: Math.max(64, Math.round(baseTempo * 0.85)),
        tonic,
        style,
        spice: 0,
        bars: ['I', 'IV', 'I', 'V'],
        partnerMode: 'pocket-lock',
        constraints: { targetDriftMs: [-10, 10] },
        steps: [
          'Wait to hear the kick drum on beat 1 before playing your first note on beat 2.',
          'Use short 3-note motifs with intentional space on beats 3–4.',
        ],
      },
      'dragging': {
        id: 'drill:dragging',
        habitId: 'dragging',
        title: 'Front-Edge Subdivision Lock',
        goal: 'Tighten late attacks by locking onto crisp eighth-note subdivisions.',
        tempo: Math.min(180, Math.round(baseTempo * 0.95)),
        tonic,
        style,
        spice: 0,
        bars: ['I', 'IV', 'V', 'I'],
        partnerMode: 'pocket-lock',
        constraints: { targetDriftMs: [-10, 10] },
        steps: [
          'Count crisp eighth-notes ("1-&-2-&") and aim your pick/attack at the front of each beat.',
          'Accent beats 2 and 4 to lock into the snare pocket.',
        ],
      },
      'missed-guide-tones': {
        id: 'drill:missed-guide-tones',
        habitId: 'missed-guide-tones',
        title: '3rd & 7th Guide-Tone Threads',
        goal: 'Resolve 7ths down by a half-step into the 3rd of each new chord.',
        tempo: Math.max(66, Math.round(baseTempo * 0.90)),
        tonic,
        style,
        spice: 1,
        bars: ['ii', 'V', 'I', 'vi'],
        partnerMode: 'guide-echo',
        constraints: { minGuideToneRate: 0.65 },
        steps: [
          'Play ONLY the 3rd or 7th of each chord as a half note on beat 1.',
          'Trace the half-step drop from the ♭7 of V7 into the 3rd of Imaj7.',
          'Add 1–2 passing notes only after landing cleanly on the guide tone.',
        ],
      },
      'narrow-register': {
        id: 'drill:narrow-register',
        habitId: 'narrow-register',
        title: 'Octave & Position Breakout',
        goal: 'Expand melodic contour beyond a 1-box 6-semitone window.',
        tempo: baseTempo,
        tonic,
        style,
        spice: 1,
        bars: ['I', 'V', 'vi', 'IV'],
        partnerMode: 'octave-answer',
        constraints: { minSpanSemis: 9 },
        steps: [
          'State a 3-note motif in your comfort register in bar 1.',
          'Repeat the exact rhythm an octave higher (or up one neck position) in bar 3.',
        ],
      },
      'overplaying': {
        id: 'drill:overplaying',
        habitId: 'overplaying',
        title: '50% Space & Call-Response Discipline',
        goal: 'Cut note density below 1.8 notes/beat and let the band breathe.',
        tempo: baseTempo,
        tonic,
        style,
        spice: 0,
        bars: ['I', 'IV', 'ii', 'V'],
        partnerMode: 'space-call',
        constraints: { maxNotesPerBeat: 1.8 },
        steps: [
          'Play only during beats 1–2 of each bar; stay completely silent on beats 3–4.',
          'Listen to the band fill the gap before starting your next phrase.',
        ],
      },
      'polish': {
        id: 'drill:polish',
        habitId: 'polish',
        title: 'Creative Spice & Motif Development',
        goal: 'Your fundamentals are balanced — push harmonic color with Spicy reharmonizations.',
        tempo: baseTempo,
        tonic,
        style,
        spice: 2,
        bars: ['ii', 'V', 'I', 'IV'],
        partnerMode: 'motif-develop',
        constraints: { minGuideToneRate: 0.65, minSpanSemis: 8 },
        steps: [
          'Turn Spice to 2 and target the shared guide tones on the ♭II7 tritone sub.',
          'Invert Partner\'s opening motif on the repeat.',
        ],
      },
    };

    const chosen = drills[habit.id] || drills.polish;
    return {
      ...chosen,
      coachingCue: habit.coachingTip || chosen.goal,
      detectedMetric: habit.metric || null,
    };
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // 11. LIVE ARRANGEMENT ENERGY ARC & BAND CONDUCTOR (v2.7 — Step 4)
  // ═══════════════════════════════════════════════════════════════════════════

  const ENERGY_ARCS = {
    'flat':         [0, 0, 0, 0],
    'live':         [0, 0, 0, 0],
    'swell':        [-1, 0, 1, 2],
    'verse-chorus': [-1, -1, 1, 2],
    'breakdown':    [-2, -2, -1, 0],
    'peak-release': [1, 2, 0, -1],
  };

  /**
   * Player-driven Band Conductor & Arrangement Energy Arc generator.
   * Produces native Interval `dir` objects (`{ bars: [{ de, fill, crash, state }] }`)
   * that drive Interval's drums, bass, guitar doubling, organ Leslie rotary, and fills.
   */
  class EnergyConductor {
    constructor(opts = {}) {
      this.arc = ENERGY_ARCS[opts.arc] ? opts.arc : 'flat';
      this.intensity = 0.55; // 0..1 smoothed player energy
      this.state = 'groove';
      this.hasPlayerInput = false;
      this.chorusIndex = 0;
      this.pendingFill = null;
      this.pendingCrash = false;
    }

    isActive() {
      return this.arc !== 'flat' || this.hasPlayerInput;
    }

    setArc(arcName) {
      this.arc = ENERGY_ARCS[arcName] ? arcName : 'flat';
      return this.arc;
    }

    /**
     * Ingests live player intensity cues (mic RMS 0..1, notesPerBeat, registerNorm 0..1)
     * and updates band state with hysteresis + transition fill/crash cues.
     */
    observePlayer(sample = {}) {
      const rms = Number.isFinite(sample.rms) ? Math.max(0, Math.min(1, sample.rms)) : null;
      const dens = Number.isFinite(sample.notesPerBeat) ? Math.max(0, Math.min(1, sample.notesPerBeat / 3.5)) : null;
      const reg = Number.isFinite(sample.registerNorm) ? Math.max(0, Math.min(1, sample.registerNorm)) : null;

      let raw = this.intensity;
      let wSum = 0, acc = 0;
      if (rms !== null) { acc += rms * 0.45; wSum += 0.45; }
      if (dens !== null) { acc += dens * 0.35; wSum += 0.35; }
      if (reg !== null) { acc += reg * 0.20; wSum += 0.20; }
      if (wSum > 0) {
        raw = acc / wSum;
        this.hasPlayerInput = true;
      }

      // Asymmetric EMA: quicker attack to catch a climax, slower decay to ride through breaths
      const alpha = raw > this.intensity ? 0.38 : 0.16;
      this.intensity = this.intensity + alpha * (raw - this.intensity);

      const prevState = this.state;
      // Hysteresis thresholds prevent state chatter
      if (this.intensity < 0.24) this.state = 'breakdown';
      else if (this.intensity < 0.44 && prevState !== 'breakdown') this.state = 'simmer';
      else if (this.intensity >= 0.29 && this.intensity < 0.44 && prevState === 'breakdown') this.state = 'simmer';
      else if (this.intensity >= 0.84) this.state = 'climax';
      else if (this.intensity >= 0.68) this.state = 'lift';
      else if (this.intensity >= 0.44) this.state = 'groove';

      const rank = { breakdown: 0, simmer: 1, groove: 2, lift: 3, climax: 4 };
      const deltaRank = rank[this.state] - rank[prevState];
      if (deltaRank > 0) {
        this.pendingFill = 'build';
        this.pendingCrash = true;
      } else if (deltaRank < 0) {
        this.pendingFill = 'soft';
        this.pendingCrash = false;
      }

      return this.getState();
    }

    energyDeltaForState() {
      if (!this.hasPlayerInput) return 0;
      const map = { breakdown: -2, simmer: -1, groove: 0, lift: 1, climax: 2 };
      return map[this.state] || 0;
    }

    /**
     * Synthesizes a native Interval band-director object for the next chorus/pass.
     */
    directBars(numBars = 4, chorusIndex = null) {
      const n = Math.max(1, numBars | 0);
      if (Number.isFinite(chorusIndex)) this.chorusIndex = chorusIndex;
      const curve = ENERGY_ARCS[this.arc] || ENERGY_ARCS.flat;
      const playerDe = this.energyDeltaForState();
      const bars = [];

      for (let i = 0; i < n; i++) {
        const pos = Math.min(curve.length - 1, Math.floor((i / n) * curve.length));
        const nextPos = Math.min(curve.length - 1, Math.floor((((i + 1) % n) / n) * curve.length));
        const arcDe = curve[pos];
        const nextArcDe = curve[nextPos];
        const de = Math.max(-2, Math.min(2, arcDe + playerDe));

        const isLast = i === n - 1;
        let fill = null;
        if (isLast && this.pendingFill) {
          fill = { kind: this.pendingFill };
        } else if (nextArcDe > arcDe) {
          fill = { kind: 'build' };
        } else if (nextArcDe < arcDe - 1) {
          fill = { kind: 'soft' };
        }

        const crash = (i === 0 && this.pendingCrash) || (i > 0 && arcDe > curve[Math.max(0, pos - 1)] && pos !== Math.floor(((i - 1) / n) * curve.length));
        bars.push({
          de,
          fill,
          crash: !!crash,
          state: this.state,
          role: de <= -2 ? 'breakdown' : de >= 2 ? 'climax' : de >= 1 ? 'lift' : 'groove',
        });
      }

      // Consume one-shot transition cues after emitting the pass
      this.pendingFill = null;
      this.pendingCrash = false;
      return {
        bars,
        arc: this.arc,
        state: this.state,
        intensity: Number(this.intensity.toFixed(3)),
        energyDelta: playerDe,
        chorusIndex: this.chorusIndex,
      };
    }

    getState() {
      return {
        arc: this.arc,
        state: this.state,
        intensity: Number(this.intensity.toFixed(3)),
        energyDelta: this.energyDeltaForState(),
        hasPlayerInput: this.hasPlayerInput,
        pendingFill: this.pendingFill,
        pendingCrash: this.pendingCrash,
      };
    }

    reset() {
      this.arc = 'flat';
      this.intensity = 0.55;
      this.state = 'groove';
      this.hasPlayerInput = false;
      this.pendingFill = null;
      this.pendingCrash = false;
    }
  }

  // Optional clean electric chair. The chart supplies absolute pitch classes.
  // Input and output times are seconds on the arranger's own swung grid.
  function electricGuitar(tuning) {

    function choices(pcs, funk, size = 0) {
      // The written rhythm parts sit below the improvised lines. Open
      // up intervals while allowing one more fret for the fourth note.
      const floor = size ? (funk ? 52 : 47) : (funk ? 58 : 53);
      const spacing = size ? 3 : 1;
      const root = pcs[0], iv = pcs.map(n => mod12(n - root));
      const guide = [4, 3, 5, 2].find(n => iv.includes(n));
      const other = [11, 10, 9].find(n => iv.includes(n)) ?? 0;
      if (guide == null) return [];
      const out = [];
      // Funk keeps the strings adjacent so one flick can catch them all.
      // A finger grip can skip a string, but never stretches past four frets.
      function visit(notes, s, lo, hi) {
        if (notes.length >= (size || 2) && notes.some(n => n.iv === guide) && notes.some(n => n.iv === other)) {
          const top = notes.at(-1).n;
          const colour = iv.slice(4).find(n => n !== guide);
          const lean = funk && notes.length === 2;
          const cost = size ? Math.abs(notes[0].n - (funk ? 55 : 50)) + Math.abs(top - (funk ? 63 : 61))
            + .45 * (hi - lo) + (funk && notes.some(n => n.iv === 0) ? 5 : 0)
            : .46 * (hi - lo) + .34 * Math.abs((hi + lo) / 2 - (funk ? 8 : 6))
            + .27 * Math.abs(top - (funk ? 73 : 69)) + (lean ? .1 : notes.length === 2 ? 5 : 0)
            + (colour != null && !notes.some(n => n.iv === colour) ? (funk ? .9 : 3.2) : 0)
            + (notes.some(n => n.iv === 0) && other ? 1.1 : 0);
          out.push({notes, cost, top, centre: (hi + lo) / 2});
        }
        if (notes.length === (size || 3) || s === 6) return;
        for (let j = s; j < 6; j++) {
          if (funk && notes.length && j !== s) break;
          for (const pc of pcs) {
            const f = mod12(pc - tuning[j]) || 12, n = tuning[j] + f;
            if (n < floor || notes.some(a => a.pc === pc || n - a.n < spacing)) continue;
            const min = Math.min(f, lo), max = Math.max(f, hi);
            if (max - min > (size ? 4 : 3)) continue;
            visit([...notes, {s: j, f, n, pc, iv: mod12(pc - root)}], j + 1, min, max);
          }
        }
      }
      visit([], size === 4 ? 1 : 2, 99, 0);
      return out.sort((a,b) => a.cost - b.cost).slice(0, 16);
    }

    function relationship(a,b) {
      if (!b) return 'end';
      const delta = mod12(b[0] - a[0]);
      const has = (c,n) => c.includes(mod12(c[0] + n));
      if (delta === 5 && has(a,4) && has(a,10) && (has(b,3) || has(b,4))) return 'dominant';
      if (delta === 0 && has(a,4) && has(b,3) && !has(b,4)) return 'minor change';
      if (delta === 7 && has(a,3) && has(a,9) && has(b,4)) return 'minor plagal';
      return 'connect';
    }

    // Prefer a common string or a real resolution over a nearby shape
    // that keeps the guide tones in separate octaves.
    function travel(a,b,link) {
      let sum = .7 * Math.abs(a.centre - b.centre) + .5 * Math.abs(a.top - b.top);
      for (const x of a.notes) {
        const same = b.notes.find(y => y.s === x.s);
        if (same) {
          const d = same.n - x.n;
          sum += d === 0 ? -1.3 : .34 * Math.abs(d);
          if (link === 'dominant' && (x.iv === 4 && d === 1 || x.iv === 10 && (d === -1 || d === -2))) sum -= x.iv === 4 ? 15 : 6;
          if (link === 'minor change' && x.iv === 4 && d === -1) sum -= 8;
          if (link === 'minor plagal' && ((x.iv === 3 || x.iv === 0) && d === -1 || x.iv === 9 && d === 0)) sum -= x.iv === 3 ? 9 : 3;
        } else sum += 1.6;
      }
      return sum;
    }

    function plan(style, rows, loop = false) {
      const funk = style === 'funk';
      if (!funk && style !== 'neosoul') return {active:false, reason:'style'};
      const cache = new Map(), parts = [];
      let prior;
      // Keep alternatives until the end of each phrase. The falling third of
      // a borrowed minor chord can depend on a fingering two bars earlier.
      function finish() {
        if (!prior) return;
        let best = prior.reduce((a,b) => a.cost <= b.cost ? a : b);
        for (let i = parts.length - 1; best; i--, best = best.prev) parts[i].grip = best.grip;
        prior = null;
      }
      for (const [i,r] of rows.entries()) {
        if (!r.guitar) { finish(); parts.push(null); continue; }
        const {pcs} = r, id = pcs.join('/');
        if (!cache.has(id)) cache.set(id, choices(pcs, funk));
        const candidates = cache.get(id);
        if (!candidates.length) return {active:false, reason:'voicing'};
        const next = rows[i+1] ?? (loop ? rows[0] : null);
        const link = relationship(pcs, next?.guitar ? next.pcs : null);
        prior = candidates.map(grip => {
          let cost = prior ? Infinity : 0, prev;
          if (prior) for (const option of prior) {
            const score = option.cost + travel(option.grip, grip, parts[i-1].link);
            if (score < cost) { cost = score; prev = option; }
          }
          const first = prev?.first || grip;
          if (loop && i === rows.length-1 && rows[0].guitar && parts.every(Boolean)) cost += travel(grip,first,link);
          return {grip, first, cost:cost+grip.cost, prev};
        });
        parts.push({position:r.position, width:r.width, energy:r.energy, pcs, link});
      }
      finish();
      return {active:parts.some(Boolean), style, parts};
    }

    // Ask what is already on the score before adding a reply. A keyboard
    // fill claims a whole turn. A single stab only claims its own attack.
    function perform(plan, index, {grid, band, busy = 0, foreground = [], final = false}) {
      const part = plan.parts[index], notes = [], decisions = [];
      if (!part) return {notes, decisions};
      const {position, width, energy, grip, pcs, link} = part;
      const bar = Math.floor(position), funk = plan.style === 'funk';
      const slots = Math.round(width * 16), short = slots === 8;
      const start = grid[0], end = grid[slots], beat = (end - start) * 4 / slots;
      const keys = band.filter(e => e.inst === 'keys' && e.k === 'on' && e.t >= start - .04 && e.t < end - .04);
      const keyboard = [...new Set(keys.map(e => Math.round((e.t - start) / beat * 4)))];
      const bass = band.filter(e => e.inst === 'bass' && e.k === 'on');
      const crowded = t => keys.some(e => Math.abs(e.t - t) < .064);
      const space = (a,b) => Array.isArray(foreground) && foreground.some(n => n.b < 4*position+b && n.b+n.d > 4*position+a);
      const reply = keyboard.length >= 3 && keys.some(e => e.n >= 64);
      const late = reply && (short || keyboard.filter(t => t >= 6).length >= 3);
      // Let a backbeat slightly behind the grid move the whole hand.
      const snare = band.find(e => e.inst === 'drums' && (e.p === 'S' || e.p === 'X') &&
        e.t >= start + beat*.86 && e.t <= start + beat*1.14);
      const lean = snare ? Math.max(-.016, Math.min(.026, snare.t-start-beat)) : 0;
      const pulse = (funk ? .001 : .011) + lean * (funk ? .25 : .51);
      const weight = Math.max(.76,Math.min(1.14,.95 + .057*(energy-3)));
      const push = (t,d,v,job) => {
        const at = grid[t] + pulse + (t % 2 ? .002 : 0);
        // A brush after the downstroke needs the fretting hand back.
        const next = grid[Math.min(slots,t+Math.ceil(d))];
        const off = Math.min(end - .025, next + pulse - .009, at + d * beat / 4);
        const anchor = job === 'chord', scratch = job === 'brush', fill = job === 'answer';
        if (space(t/4,(t+d)/4) || !final && (late && (short || t >= 6) ||
            !anchor && (crowded(at) || scratch && bass.some(e => Math.abs(e.t-at) < .046)))) {
          decisions.push({t,job:'rest',reason:space(t/4,(t+d)/4)?'foreground':late?'piano line':'occupied'});
          return;
        }
        const up = funk ? t%2 === 1 : !anchor;
        const amount = v * weight * (anchor && crowded(at) ? .84 : 1);
        let use = grip.notes;
        if (fill || job === 'pickup') use = [use.at(job === 'pickup' ? -2 : -1)];
        else if (scratch) use = [use[0]];
        else if (!anchor || crowded(at) && !final) {
          use = use.filter(n => n.iv === 3 || n.iv === 4 || n.iv >= 9);
          if (use.length < 2) use = grip.notes.slice(-2);
        }
        const order = up ? use.slice().reverse() : use;
        const decision = {t,job,up,strings:order.map(n => n.s)};
        decisions.push(decision);
        for (const [j, n] of order.entries()) {
          const delay = j * (funk ? .004 : .011);
          const begin = at + delay;
          if (off <= begin + .008) continue;
          const v = amount * (n.n === grip.top ? 1 : .89) * (up && funk ? .95 : 1);
          const note = {at:begin,off,s:n.s,f:n.f,v,up,job,move:[]};
          // Roll in from a lower chord member where the hand can reach
          // both shapes. A single pick carries through the hammer-on.
          if (!funk && (fill || anchor && !final && !short && bar%2 === 0 && n.n === grip.top)) {
            const descending = fill && (link === 'minor change' || bar%4 === 2);
            const interval = (descending ? [2,1,3,-2,-1,-3] : [-2,-1,-3]).find(k =>
              n.f+k >= 1 && n.f+k <= 15 && pcs.includes(mod12(n.n+k)) &&
              use.every(other => Math.abs(other.f - (n.f+k)) <= 3));
            if (interval && off-begin > .19) {
              const kind = fill && bar%4 === 1 ? 'slide' : interval > 0 ? 'pull' : 'hammer';
              const land = begin + Math.min(beat*(fill ? .27 : .42),(off-begin)*.46);
              note.f += interval;
              const duration = kind === 'slide' ? Math.min(.081,(land-begin)*.8) : .011;
              note.move.push({at:land-duration,end:land,to:n.f,kind,v:v*1.06});
            }
          }
          notes.push(note);
        }
      };
      if (final) push(0,slots-.6,.65,'chord');
      else if (funk) {
        const open = !short && bar%4 === 2;
        const kick = band.some(e => e.inst === 'drums' && e.p === 'K' && Math.abs(e.t-grid[6]) < .052);
        const skip = bass.some(e => e.inst === 'bass' && Math.abs(e.t-grid[3]) < .045);
        if (!open) push(0,.84,.67,'chord');
        if (busy >= 0 && !short && (!open || energy >= 4)) push(1,.46,.37,'brush');
        push(skip ? 2 : 3,skip ? .73 : 1.06,open ? .74 : skip ? .58 : .64,'cut');
        if (busy > -1 || short) push(kick && bar%2 ? 7 : 6,kick ? .94 : 1.32,kick ? .71 : .77,'chord');
        if (!short) {
          if (busy >= 0 && bar%2 === 0) push(9,.45,.33,'brush');
          push(10,open ? 1.41 : .78,.65,'cut');
          if (bar%4 !== 3 && busy >= 0) {
            if (link === 'dominant') {
              push(13,.72,.58,'pickup');
              push(15,.61,.7,'answer');
            } else push(bar%2 === 0 ? 13 : 14,.91,.67,'chord');
          }
        }
      } else {
        const t = crowded(start) && link === 'connect' && !short ? 2 : 0;
        const wait = bar%4 === 2 || link === 'minor plagal';
        push(t,short ? 4.35 : wait ? 7.72 : link === 'dominant' ? 6.33 : 5.2,t ? .59 : .63,'chord');
        if (!short) {
          const turn = link === 'dominant' || bar%4 === 0;
          if (busy >= 0 && !wait && !turn) push(8,1.53,.53,'cut');
          if (bar%4 !== 3 && (energy >= 3 || link !== 'connect' || busy > 0)) {
            if (turn) push(bar%4 ? 9 : 8,1.79,.48,'pickup');
            if (link !== 'minor plagal') push(turn ? 11 : 12,turn ? 4.38 : 3.22,.57,'answer');
          }
        }
      }
      part.decisions = decisions;
      return {notes,decisions};
    }

    // Standard and Studio both understand string plucks and individual
    // damps. Keep the connected hand data in the plan for the studio player.
    function schedule(notes, push, style) {
      for (const n of notes) {
        const scratch = n.job === 'brush';
        function pluck(t,f,v) {
          const e = {t,inst:'gtr',k:'pluck',s:n.s,n:tuning[n.s]+f,v,lv:v,mute:scratch?1:0};
          if (n.up) e[Symbol.for('interval.ink.upstroke')] = true;
          push(e);
        }
        pluck(n.at,n.f,n.v);
        for (const m of n.move) pluck(m.end,m.to,m.v*.8);
        push({t:n.off,inst:'gtr',k:'damp',s:n.s,fast:true,relMs:style === 'funk' ? 24 : 54});
      }
    }

    // A written part needs exactly one note per string index in its
    // pattern. Keep guide tones and leave the low register to the bass.
    const shapes = new Map();
    function comp(pcs, funk) {
      const id = (funk ? 'f' : 'b') + pcs.join('/');
      if (!shapes.has(id)) {
        const grip = choices(pcs, funk, funk ? 3 : 4)[0];
        const frets = grip && Array(6).fill(-1);
        if (grip) for (const note of grip.notes) frets[note.s] = note.f;
        shapes.set(id, frets);
      }
      return shapes.get(id);
    }
    return {plan,perform,schedule,comp};
  }

  // Crosswalk rehearsal. Work on the actual segment grid before the electric
  // hand chooses its answers. All state lasts for one arrangement only.
  function rhythmSection({mode,style,rows,low,keys,foreground,band,loop,spb,human,jam}) {
    const funk = style === 'funk', respond = mode === 'responsive';
    const report = {mode,style,bars:[]};
    const cues = Array.isArray(foreground) ? foreground.filter(n =>
      Number.isFinite(n?.b) && Number.isFinite(n.d) && n.d > 0) : [];
    const covers = (a,b) => cues.some(n => n.b < b && n.b+n.d > a);
    const has = (r,iv) => r && r.pcs.includes(mod12(r.pcs[0]+iv));
    const turns = (a,b) => has(a,4) && has(b,3) && !has(b,4) && !has(a,10) && a.pcs[0] === b.pcs[0];
    const near = (pc,centre) => centre + mod12(pc-centre+6)-6;
    const after = i => i+1 < rows.length ? i+1 : loop ? 0 : -1;
    let tied = null;

    function play({offset,grid,ride,mute,entry,fill,push,writePiano}) {
      const first = rows[offset], bar = Math.floor(first.position), split = first.width < 1;
      const turn = bar%4 === 3, lift = bar%4 === 0;
      const phrase = [0,.018,.037,-.016][bar%4];
      const weight = clamp(.94 + .054*(first.energy-3) + phrase,.72,1.1);
      const lag = (funk ? .006 : .017)*human;
      const decisions = {bar,answers:[],follows:[]};
      report.bars.push(decisions);
      const hat = band.drums.busy || 0;
      const hit = (t,p,v,delay=0) => {
        if (mute.drums || !band.drums.on) return;
        const e = {t:ride[t]+delay,inst:'drums',k:'hit',p,v:v*weight};
        push(e);
        return e;
      };
      // Keep a recognisable backbeat. The last two toms replace the hat.
      if (!mute.drums) {
        for (let t=0;t<16;t++) {
          const back = t===4 || t===12;
          if (back) hit(t,!funk && (bar<4 || first.energy<3) ? 'X':'S',(funk?.77:.7)+(t===12?.027:0),lag);
          if (fill && t>=14) { hit(t,t===14?'M':'F',t===14?.48:.6,.004*human); continue; }
          if (!t && lift && bar>0 && first.energy>2) hit(0,'C',funk?.52:.43);
          else if (funk && hat>=0 && (t===5 || t===11 && !turn)) hit(t,'S',t===5?.19:.24,lag);
          else if (!(t%2)) {
            const open = t===14 && bar%4===1 && hat>=0;
            hit(t,open?'O':!funk && first.energy>=4?'R':'H',
              t%4 ? .425+phrase : back ? .49 : .59,(t%4?-.002:.002)*human);
          } else if (funk && hat>=0 && [1,7,9,15].includes(t) && !(turn && t>=8))
            hit(t,'H',t===7?.34:.245,.003*human);
        }
      }
      const replies = [];
      for (let j=0;j<=(split?1:0);j++) {
        const i = offset+j, r = rows[i], next = after(i), target = rows[next];
        const start = 8*j, end = split ? start+8 : 16;
        const borrow = turns(r,target), minor = turns(rows[i-1],r);
        const breathe = !split && (borrow || minor);
        const down = r.position*4;
        const blocked = covers(down,down+r.width*4);
        // The borrowed third needs air. Move the short study's answer
        // to the last free half-bar before the change.
        const early = jam && rows.length===4 && i===1 && turns(target,rows[3]);
        const answer = respond && !r.rest && !blocked && !breathe && (!split || j===1) &&
          (turn || early || bar%8===5 && first.energy>=3) && !(band.keys.busy<0);
        const quiet = blocked || answer;
        const root = low[i].midi, pc = r.pcs[0];
        const fifth = near(has(r,7) ? pc+7 : pc,root+4);
        const light = (band.bass.busy<0 || blocked);
        const delay = human*(funk?.003:.01);
        const bass = (t,n,len,v,lag=delay,ghost=false) => {
          if (!r.bass) return;
          const at = grid[t]+lag;
          const off = Math.min(grid[end]-.016,grid[Math.min(end,Math.ceil(t+len))]-.012,at+len*spb/4);
          if (off<=at) return;
          const on = {t:at,inst:'bass',k:'on',n,v:v*weight*.91,art:ghost?'ghost':'pluck'};
          push(on);
          push({t:off,inst:'bass',k:'off',n});
          return on;
        };
        const space = breathe || light;
        hit(start,'K',j?.78:.85);
        bass(start,root,funk ? space?3:1.64 : space?6.4:5.1,.79);
        if (space) {
          if (!split && !light) {
            hit(7,'K',.68);
            bass(7,fifth,funk?1.45:3.68,.64);
            bass(12,near(pc+(borrow?4:3),36),1.44,.59);
          } else if (!split) hit(8,'K',.61);
        } else if (!j) {
          if (funk) bass(2,root,.64,.43,delay,true);
          const step = funk?3:6;
          const cue = bass(step,fifth,split&&!funk?1.33:funk?1.38:1.83,.65,delay*1.3);
          if (!split && cue) {
            // A softer displaced fifth invites a lighter foot three slots
            // later. The next short bass note takes its timing from that kick.
            const follow = step+3;
            const foot = hit(follow,'K',.35+cue.v*.52,(cue.t-grid[step])*.55);
            if (foot) decisions.follows.push({from:cue.t,to:foot.t});
            const lag = delay+(foot ? (foot.t-ride[follow])*.5 : 0);
            if (funk) bass(6,root+12,1.37,.69,lag);
            if (funk) hit(9,'K',.69);
            bass(9,!funk && bar%4===1 ? root+12:root,funk?1.42:quiet?4.16:2.4,.67,lag);
            if (!quiet && foot) {
              const n=bass(funk?11:12,fifth,1.05,.27+foot.v*.47,lag);
              if (n) decisions.follows.push({from:foot.t,to:n.t});
            }
          }
        } else if (!quiet && funk) bass(11,fifth,1.26,.6);
        if (end===16 && !space && !quiet && target?.bass && !fill && Number.isInteger(low[i].approach)) {
          const pickup = bass(14,low[i].approach,1.59,.58);
          if (pickup && funk && lift) hit(15,'K',.31+pickup.v*.39);
        }

        if (r.rest) { tied=null; continue; }
        const piano = [], time = funk && !split && !breathe && bar%2 ? 4 : start;
        const third = near(pc+(has(r,4)?4:3),59);
        const common = near(pc+7,64);
        const colour = near(pc+(has(r,11)?11:has(r,10)?10:9),54);
        // Reconstruct the common fifth when seeking into the second chord.
        const pivot = breathe && has(r,7) && (has(r,3)||has(r,4));
        // Keep guide tones under the guitar. In a borrowed change the
        // descending third and the stationary fifth each have their own finger.
        const chord = pivot ? [...new Set([colour,third,common])].filter(n=>r.pcs.includes(mod12(n)))
          : keys[i].map(n=>n>68 ? n-12 : n).sort((a,b)=>a-b);
        if (new Set(chord).size!==chord.length) chord.splice(0,chord.length,...keys[i]);
        const hold = pivot && borrow && !funk && !target.rest && has(target,7) &&
          target.width===1 && next===i+1;
        const carry = entry!==j && tied?.i===i ? tied.n : null;
        tied = hold ? {i:i+1,n:common} : null;
        const len = funk ? breathe?2.47:1.63 : breathe?14.8 : split||quiet ? 6.26 : 10.5;
        for (const [k,n] of chord.entries()) {
          if (n===carry) continue;
          const t = grid[time]+lag+k*(funk?.002:.005);
          const off = hold && n===common ? grid[end]+spb*3.68 :
            Math.min(grid[end]-.025,t+len*spb/4);
          piano.push({n,t,off,v:(blocked?.38:.625)*(k===chord.length-1?1:.84)*weight});
        }
        writePiano({notes:piano});
        if (answer) {
          // Reserve a turn in the guitar plan. Commit the actual piano
          // attacks after the hand has lifted, including its last upstroke.
          const tones = r.pcs.map(x=>near(x,67)).sort((a,b)=>a-b);
          const rhythm = jam?.variation===0 ? [9,12] : jam?.variation===2 && jam.pass%2 ?
            [8,10,11,14] : funk ? [9,10,12,14]:[9,11,12,14];
          const right = [tones.at(-1),tones.at(-2)??tones[0],tones[0],tones[1]??tones[0]];
          const line = rhythm.map((t,k)=>({n:right[k],t:grid[t]+lag,
            off:Math.min(grid[rhythm[k+1]??16]-.024,grid[t]+(funk?.34:.55)*spb),
            v:[.71,.56,.64,.525][k]*weight}));
          replies.push({i,line});
        }
      }
      const preview = replies.flatMap(({line})=>line.map(({t,n})=>({inst:'keys',k:'on',t,n})));
      function finish(hand) {
        for (const {i,line} of replies) {
          let last = 0;
          for (const n of hand) if (n.at<line[0].t) last = Math.max(last,n.off);
          const safe = line.filter(n=>n.t>=last+.03 && n.off>n.t+.02 &&
            !hand.some(h=>h.at<n.off+.02 && h.off>n.t-.03));
          if (safe.length<2) continue;
          writePiano({notes:safe});
          decisions.answers.push({segment:i,after:last,at:safe[0].t,count:safe.length});
        }
      }
      function touch(notes) {
        for (const n of notes) {
          const gain = funk ? .87 : n.job==='answer' ? .72 : .76;
          n.v *= gain;
          for (const m of n.move) m.v *= gain;
        }
      }
      return {preview,finish,touch};
    }
    return {report,play};
  }

  // Jam piano trios, phase 19.5. Export and Play share this planner.
  // Timing and velocity subset from feel.json, Groove MIDI Dataset,
  // Google Magenta, CC BY 4.0. See dev/sound-lab/section/RESEARCH.md.
  const trioFeel = {"neosoul":{"kick":{"ms":[0,17.8,-4.2,13.3],"vel":[1.088,0.778,0.948,0.659]},"snare":{"ms":[1.8,16.7,-2.9,14.9],"vel":[1.285,0.594,0.846,0.546]},"cymbal":{"ms":[6,24.9,0,17.6],"vel":[1.132,0.66,0.995,0.695]}},"funk":{"kick":{"ms":[0,12.2,-4.2,20.4],"vel":[1.13,0.87,1.159,0.748]},"snare":{"ms":[3.6,17.6,-2.8,13.4],"vel":[1.218,0.82,0.975,0.843]},"cymbal":{"ms":[8.2,8.2,5.2,9.8],"vel":[1.208,0.482,1.087,0.483]}}};
  function sectionPlayers(original, timing) {
    const mod = n => ((n % 12) + 12) % 12;
    const clamp = (n,lo,hi) => Math.max(lo,Math.min(hi,n));
    const near = (pc,n) => n + mod(pc-n+6)-6;
    const has = (row,d) => row && row.pcs.includes(mod(row.pcs[0]+d));
    const borrowed = (a,b) => has(a,4) && !has(a,10) && has(b,3) &&
      !has(b,4) && a.pcs[0]===b.pcs[0];
    const resolves = (a,b) => b&&!b.rest&&has(a,4)&&has(a,10)&&mod(b.pcs[0]-a.pcs[0])===5;
    function guideTo(n,root,grip){
      const d=mod(n-root);
      return d===4 ? grip.includes(n+1) : d===10&&(grip.includes(n-1)||grip.includes(n-2));
    }
    const range = (pc,lo,hi) => {
      const ns=[];
      for(let n=lo+mod(pc-lo);n<=hi;n+=12)ns.push(n);
      return ns;
    };

    // Retain identity before colour. The bassist supplies the root only when
    // actually playing it. A slash bass may need the root in the right hand.
    function shapes(row,low,open) {
      if(row.rest)return [{notes:[],cost:0}];
      const pcs=row.pcs,root=pcs[0];
      const roles=[4,3,5,2].find(d=>has(row,d));
      const seventh=[11,10,9].find(d=>has(row,d));
      const guide=[roles,seventh,...[6,8].filter(d=>has(row,d))]
        .filter(d=>d!=null).map(d=>mod(root+d));
      if(!row.bass||row.bassPc!==root)guide.push(root);
      if(pcs.length<=3 && has(row,7))guide.push(mod(root+7));
      const required=[...new Set(guide)];
      const rest=pcs.filter(pc=>!required.includes(pc));
      // Keep the written 9 or 13 before doubling the bass or a perfect fifth.
      const cost=pc=>pc===root?2:mod(pc-root)===7?1:0;
      rest.sort((x,y)=>cost(x)-cost(y));
      const limit=open?3:4;
      const chosen=[...required,...rest].slice(0,limit);
      const candidates=[];
      function place(i,notes) {
        if(i<chosen.length){
          for(const n of range(chosen[i],Math.max(49,row.bass?low+5:49),open?67:74))
            place(i+1,notes.concat(n));
          return;
        }
        const a=notes.sort((x,y)=>x-y),top=a.at(-1),span=top-a[0];
        if(span>20||a.some((n,j)=>j && n-a[j-1]>12))return;
        if(a.length===4 && (a[1]-a[0]>10||a[3]-a[2]>10))return;
        const crowd=a.slice(1).reduce((s,n,j)=>s+(n-a[j]===1?(n<60?12:2):0),0);
        const cost=.24*Math.abs(top-(open?63:68))+.12*Math.abs(a[0]-54)+crowd+
          .3*Math.max(0,span-16)+.45*Math.max(0,8-span);
        candidates.push({notes:a,cost});
      }
      place(0,[]);
      return candidates.sort((a,b)=>a.cost-b.cost).slice(0,10);
    }

    // Plan the whole phrase. A melody that moves cheaply now can strand the
    // next chord an octave away. Compare full paths before committing a grip.
    function voices(rows,low,open,loop,phrasing) {
      const options=rows.map((r,i)=>shapes(r,low[i].midi,open));
      if(options.some(o=>!o.length))return null;
      const cadences=phrasing ? rows.map((r,i)=>resolves(r,rows[(i+1)%rows.length])?r:null) : [];
      function travel(a,b,pivot,dominant){
        if(!a.length||!b.length)return 0;
        const d=Math.abs(a.at(-1)-b.at(-1));
        let cost=.56*d+Math.max(0,d-4)*1.2;
        for(const n of b)cost+=.28*Math.min(...a.map(m=>Math.abs(m-n)))-(a.includes(n)?.48:0);
        // Make room for a guide-tone resolution in the singing register.
        // Keep the attack audible in the actual grip on the other side.
        if(dominant&&a.some(n=>n>=60&&guideTo(n,dominant.pcs[0],b)))cost-=3.8;
        if(pivot){
          const root=pivot.pcs[0];
          const third=a.find(n=>mod(n-root)===4);
          if(third && !b.includes(third-1))cost+=16;
          const shared=a.find(n=>mod(n-root)===7);
          if(shared&&!b.includes(shared))cost+=5;
        }
        return cost;
      }
      const first=options[0];
      let best;
      for(const start of (loop?first:[null])){
        let paths=(start?[start]:first).map(c=>({...c,prev:null}));
        for(let i=1;i<rows.length;i++){
          const pivot=borrowed(rows[i-1],rows[i])?rows[i-1]:null;
          paths=options[i].map(c=>{
            let cost=Infinity,prev;
            for(const p of paths){
              // A common top note can bind two chords. After a third
              // repetition favour a neighbouring voice if the hand fits.
              const top=c.notes.at(-1);
              const stuck=!pivot&&top!=null&&top===p.notes.at(-1)&&top===p.prev?.notes.at(-1);
              const v=p.cost+c.cost+travel(p.notes,c.notes,pivot,cadences[i-1])+(stuck?3.8:0);
              if(v<cost){cost=v;prev=p}
            }
            return {cost,notes:c.notes,prev};
          });
        }
        for(const p of paths){
          const cost=p.cost+(start?travel(p.notes,start.notes,null,cadences.at(-1)):0);
          if(!best||best.cost>cost)best={cost,path:p};
        }
      }
      const out=[];
      for(let p=best.path;p;p=p.prev)out.push(p.notes);
      return out.reverse();
    }

    return function playSection(input) {
      const {jam,rows,low,style,band,loop,spb,foreground,human}=input;
      if(!jam?.trio||!rows.length||rows.length>256||jam.trade||jam.guideLine(rows)||
         !['neosoul','funk'].includes(style))return original(input);
      const funk=style==='funk',respond=input.mode==='responsive';
      const open=jam.space===2;
      const phrasing=respond&&!open&&jam.variation;
      const grips=voices(rows,low,open,loop,phrasing);
      if(!grips)return original(input);
      const feel=timing[style];
      const report={mode:input.mode,style,grips,bars:[],player:'section'};
      const covers=(a,b)=>foreground?.some(n=>n.b<b&&n.b+n.d>a);
      const next=i=>i+1<rows.length?i+1:loop?0:-1;
      const swing=Math.min(1,spb/.54)*clamp(human,0,1.2);
      const phase=jam.variation?jam.pass%2:0;
      let carry=null;

      // Work back from the next grip. The same two-note turn can move to
      // the bass without playing or recording a previous pass. At V7 keep
      // the resolving guide tone, even if the surrounding phrase changes.
      function turnNotes(i,head,figure,tied,held){
        const r=rows[i],other=grips[next(i)],landing=other?.at(-1)??head;
        const tones=r.pcs.flatMap(pc=>range(pc,Math.max(59,head-6),Math.min(76,head+6)))
          .filter(n=>n!==tied&&n!==held);
        const quote=figure.quote;
        if(quote&&tones.includes(quote.turn)&&tones.includes(quote.goal))return quote;
        const {arc,answer}=figure;
        const inverse=arc ? (arc.role==='answer')!==!!arc.cycle : (jam.pass%4>=2)!==!!phase;
        if(figure.third){
          // The moving third is the song here. Sing down through the
          // written colours below it (A–G–E on Fmaj9) and leave the
          // shared finger alone as the third drops a semitone.
          const lead=grips[i].find(n=>mod(n-r.pcs[0])===figure.third);
          const [near,far]=tones.filter(n=>n<lead&&n>=lead-7&&
            !(has(r,11)&&mod(n)===r.pcs[0])).sort((a,b)=>b-a);
          if(far!=null)return inverse?{turn:far,goal:near}:{turn:near,goal:far};
        }
        const rank=n=>Math.abs(n-landing)+.4*Math.abs(n-head)-
          (figure.cadence&&guideTo(n,r.pcs[0],other)?8:0);
        const goal=tones.sort((a,b)=>rank(a)-rank(b))[0]??head;
        const from=tones.filter(n=>Math.abs(n-goal)>=2&&Math.abs(n-goal)<=5);
        const direction=(inverse?-1:1)*(jam.variation===2&&arc?arc.motif:1);
        const aim=goal+(answer?-3:3)*direction;
        const turn=from.sort((a,b)=>Math.abs(a-aim)-Math.abs(b-aim))[0];
        return {turn,goal};
      }

      // Preserve both pitch classes and the signed interval. Keep a short
      // route out of the written bass, otherwise leave it on its own part.
      function bassEcho(i,figure){
        const {turn,goal}=turnNotes(i,grips[i].at(-1),figure);
        if(turn==null)return;
        const root=low[i].midi;
        const choices=range(turn,28,47).filter(n=>Math.abs(n-root)<=7&&
          n+goal-turn>=28&&n+goal-turn<=47);
        const n=choices.sort((a,b)=>Math.abs(a-root)-Math.abs(b-root))[0];
        if(n!=null)return [root,n,n+goal-turn];
      }

      // Shape the rhythm players once per written phrase. The pianist can
      // sit out a reply on another pass without moving the player's pocket.
      // Count sounding bars, including a pair of changes on one downbeat.
      let startBar=0;
      const hooks=new Map();
      const figures=phrasing ? rows.map((r,i)=>{
        const prev=rows[i-1],dest=rows[next(i)],bar=Math.floor(r.position);
        if(prev?.section!==r.section||prev.phraseEnd)startBar=bar;
        if(r.width!==1||r.rest||!r.bass)return;
        const arc=jam.arc?.(bar);
        const third=borrowed(prev,r)?3:borrowed(r,dest)?4:0;
        if(third&&(funk||!arc))return;
        const slot=(bar-startBar)%8;
        // At V7–I, give the third or seventh a chance to lead home. Leave
        // the arrival for the player, even in a two-bar or uneven loop.
        const cadence=resolves(r,dest);
        const space=r.phraseEnd||!dest||dest.rest||dest.section!==r.section||
          !third&&!cadence&&(slot%4===2||resolves(prev,r));
        const answer=!third&&!space&&(cadence||slot%4===1);
        const cut=funk&&!cadence&&!space&&slot===3&&dest.position>r.position;
        const high=arc&&jam.variation===2;
        const room=high&&arc.role==='space';
        const stretch=high&&arc.role==='answer'&&!space&&!cut&&!cadence;
        const lift=jam.variation===2&&answer&&slot>=4&&!cadence&&!stretch&&!room;
        const figure={slot,space,answer,cut,lift,cadence,arc,room,stretch,third};
        // Reuse the audible line on a written reprise, even if the bridge
        // changed the voice-leading path. A reharmonised bar finds its own
        // notes. Build from the chart so a direct entrance is identical.
        if(arc&&!space&&!cadence){
          const key=[arc.bar%4,r.pcs,r.bassPc,dest.pcs,dest.bassPc].join('|');
          if(arc.role==='theme'&&!hooks.has(key))
            hooks.set(key,turnNotes(i,grips[i].at(-1),figure));
          if(arc.role==='return'||room)figure.quote=hooks.get(key);
        }
        if(room&&!space&&!answer&&arc.bar%4===0&&r.bassPc===r.pcs[0]&&
           !(band.bass.busy<0)&&!(band.keys.busy<0))figure.echo=bassEcho(i,figure);
        // Keep the downbeat. Lengthen the answer into beat four, then
        // let the original offbeat bring the player back to the head.
        if(stretch)figure.accents=funk?[0,6,12]:[0,8,12];
        else if(figure.echo)figure.accents=[0,6,10];
        else if(room)figure.accents=funk?[0,6]:[0];
        else figure.accents=funk ? space?[0,6]:lift?[0,6,10,14]:[0,6,10] :
          space?[0]:answer?[0,7,10]:slot===7?[0,7]:[0,10];
        return figure;
      }) : [];

      function play({grid,ride,push,writePiano,mute,offset,entry,fill}) {
        const first=rows[offset],bar=Math.floor(first.position),split=first.width<1;
        const turn=bar%4===3;
        const blocked=covers(bar*4,bar*4+4);
        const lift=clamp(.96+.045*(first.energy-3)+[0,-.026,.022,-.012][bar%4],.8,1.04);
        const detail={bar,answers:[],follows:[],holds:[]};
        report.bars.push(detail);
        const figure=!fill&&!blocked&&figures[offset];
        const arc=figure?.arc;

        // All three players use the same accent times. Only the drummer's
        // subdivisions between them have a separate hat or snare placement.
        const pulse=s=>grid[s]+swing*clamp(feel.kick.ms[s%4]||0,-6,13)*.00055;
        const touch=(v)=>clamp(v*lift,.06,.91);
        const drums=band.drums.on&&!mute.drums;
        function hit(s,p,v) {
          if(!drums)return;
          const role=p==='K'?'kick':p==='H'||p==='O'?'cymbal':'snare';
          const accent=1+.31*((feel[role].vel[s%4]||1)-1)*Math.min(1,swing);
          const lag=role==='snare'?(funk?.005:.012):0;
          const at=p==='K'?pulse(s):ride[s]+swing*(lag+clamp(feel[role].ms[s%4]||0,-6,16)*.00048);
          push({inst:'drums',k:'hit',p,t:at,v:touch(v*accent)});
        }
        if(drums){
          const rim=!funk&&(first.energy<4||open)||figure?.room;
          for(let h=0;h<8;h++){
            if(fill&&h===7||band.drums.busy<0&&h%2||figure?.cut&&h>=6)continue;
            if(figure?.room&&h%2&&!figure.echo)continue;
            const openHat=figure?.lift&&h===7;
            const rideBridge=figure?.stretch&&arc.bridge&&!(h%2);
            hit(h*2,rideBridge?'R':openHat?'O':'H',(funk?[.48,.36,.38,.414,.47,.39,.38,openHat?.26:.335]:
              [.409,.29,.33,.31,.405,.315,.33,.28])[h]);
          }
          hit(4,rim?'X':'S',rim?.53:funk?.615:.49);
          // Leave a quiet foot on four through the band's cutoff.
          if(figure?.cut)hit(12,'P',.33);
          else hit(12,rim?'X':'S',rim?.55:funk?.645:.514);
          if(funk&&!blocked&&!open&&!fill&&!figure?.room&&!(band.drums.busy<0)){
            hit(3,'H',.24);
            if(!turn&&!figure?.space&&!figure?.cut)hit(11,'H',.235);
            if(figure?.answer)hit(9,'S',.194);
            else if(bar%2)hit(7,'S',.185);
          }
          if(!funk&&figure?.answer&&!figure.room&&!(band.drums.busy<0))hit(3,'H',.18);
          if(fill&&!blocked){hit(14,'M',.36);hit(15,'F',.43)}
        }

        for(let j=0;j<(split?2:1);j++){
          const i=offset+j,r=rows[i],target=rows[next(i)],at=j*8,end=split?at+8:16;
          const pivot=borrowed(r,target),minor=borrowed(rows[i-1],r);
          const simple=split||blocked||fill||pivot||minor;
          const answer=figure?figure.answer:respond&&!simple&&!r.rest&&!(band.keys.busy<0)&&
            (bar%4===1||jam.variation>0&&turn&&phase||jam.variation===2&&bar%4===2);
          // One repeating figure. Bass length, kick and the pianist's
          // second attack all follow the same decisions about space.
          const accents=figure?figure.accents:[at];
          if(!figure&&!split&&!blocked&&!fill){
            if(funk&&!open)accents.push(6);
            accents.push(10);
          }
          const root=low[i].midi;
          const light=band.bass.busy<0||open;
          const dest=low[next(i)]?.midi;
          const approach=low[i].approach;
          const leadIn=figure ? figure.cadence||figure.slot%4===2&&!r.phraseEnd||
            arc?.pickup&&jam.variation===2&&!figure.lift&&!figure.cut&&!figure.room&&
            r.bassPc===r.pcs[0] : bar%4===2;
          const pickup=!simple&&!light&&target?.bass&&leadIn&&Number.isInteger(approach)&&
            Math.abs(approach-dest)<=2&&Math.abs(approach-root)<=5&&approach!==root;
          function bass(s,n,until,v,breath){
            if(!r.bass||mute.bass)return;
            const t=pulse(s)+swing*(funk?.003:.005);
            const stop=grid[until]-Math.min(breath,(grid[until]-t)*.25);
            if(t+.035>=stop)return;
            push({t,inst:'bass',k:'on',n,art:'pluck',v:touch(v)});
            push({t:stop,inst:'bass',k:'off',n});
            if(drums&&accents.includes(s))detail.follows.push({from:pulse(s),to:t});
          }
          for(const [k,s] of accents.entries()){
            hit(s,'K',!k?(j?.685:.763):s===7||s===14?.48:s===6?.587:.65);
            if(light&&k)continue;
            let until=light?end:accents[k+1]??(pickup?14:end);
            // Keep a slash bass intact and avoid jumping up an octave
            // before each change. Let the low voice approach the next root.
            const fifth=near(r.pcs[0]+7,root);
            const alternate=k>0&&has(r,7)&&r.bassPc===r.pcs[0]&&fifth>=28&&
              !pivot&&!minor&&(s===6||!funk&&bar%2===0)&&!(respond&&bar%4===1);
            let n=alternate?fifth:root;
            if(figure&&!light){
              // Short, shared funk releases leave a hole before the next
              // jab. Soul sustains the root, then slips a fifth into 2-a.
              if(funk){
                until=Math.min(until,s+[figure.space?5:3,2,figure.cut?2:3,2][k]);
                if(s===6&&figure.slot%4===0&&root+12<=47)n=root+12;
              }
              if((figure.answer&&s===(funk?6:7)||figure.stretch&&k===1)&&
                 has(r,7)&&r.bassPc===r.pcs[0]){
                n=fifth>=28?fifth:fifth+12;
              }
              if(figure.echo)n=figure.echo[k];
              if(figure.stretch){
                if(k===0)until=accents[1];
                if(k===2)n=root;
              }
            }
            bass(s,n,until,k?s===7||s===14?.49:s===6?.579:.646:.73,funk&&until!==end?.073:.039);
          }
          // A light second stroke on the drummer's 1-a. Leave the snare
          // uncovered, and skip the gesture if the swing makes it too short.
          if(funk&&figure&&!light&&!figure.space&&!figure.room&&!figure.stretch&&figure.slot%4===0&&
             !(band.drums.busy<0)&&grid[4]-pulse(3)>.09)
            bass(3,root,4,.412,.024);
          if(pickup)bass(14,approach,end,.516,.029);
          if(r.rest||mute.keys){carry=null;continue}

          // Give every written change a complete attack. A common finger
          // can keep ringing when the rest of the hand moves. On a fresh
          // entry that finger must sound again, even in a half-bar chord.
          const grip=grips[i],other=grips[i+1],notes=[];
          const chord=blocked&&grip.length>3?grip.slice(0,-1):grip;
          const previous=carry;
          carry=null;
          // Bring out the finger that moves, especially the third of IV–iv.
          // A repeated soprano can sit behind the line in the middle.
          const before=grips[i-1]||[],top=chord.at(-1),landing=grips[next(i)]?.at(-1)??top;
          const moving=chord.filter(n=>!before.includes(n)&&before.some(p=>Math.abs(n-p)<3));
          const third=chord.find(n=>mod(n-r.pcs[0])===(minor?3:4));
          const lead=((pivot||minor)&&third)||moving.at(-1)||top;
          const ep=band.keys.voice==='ep';
          const line=(bar+(respond&&phase?4:0))%8;
          const active=respond&&(!simple||figure?.third)&&!open&&!(band.keys.busy<0);
          // Let a common finger connect two grips, including half bars.
          // At the IV–iv turn keep the fifth still under the moving third.
          const across=!funk&&!blocked&&!fill&&!minor&&other&&!target.rest&&
            target.section===r.section&&!covers(target.position*4,(target.position+target.width)*4);
          const pending=figures[i+1]?.cadence;
          const common=across?chord.filter(n=>other.includes(n)&&previous?.n!==n&&
            n!==figure?.quote?.turn&&n!==figure?.quote?.goal&&
            !(pending&&guideTo(n,target.pcs[0],grips[next(i+1)]))):[];
          const flowing=respond&&!open&&jam.variation&&!(band.keys.busy<0);
          const connect=flowing&&(split||target?.width<1||turn);
          const tied=pivot?common.find(n=>mod(n-r.pcs[0])===7):
            !borrowed(target,rows[i+2])&&(connect||bar%2===0)?
            common.find(n=>n!==top&&n!==landing)??(connect?common.at(-1):null):null;
          const free=chord.filter(n=>n!==tied&&n!==previous?.n);
          // Funk answers with the rhythm section. Use the same accent
          // indices as the bassist, including when the grid is swung.
          const shape=active&&figure;
          const reprise=shape&&arc?.role==='return';
          const rest=shape&&(shape.space||reprise&&shape.third===3||
            (arc ? arc.role==='space' : phase&&jam.variation===1&&!answer));
          const separate=active&&jam.variation&&chord.length>=3;
          const catchAt=shape ? !rest&&!shape.third&&!funk&&!answer&&!turn&&free.length>1&&!borrowed(rows[i-2],rows[i-1])?2:0 :
            separate&&(funk?[1,3,6].includes(line)&&accents[1]:line===2?2:line===4?3:0);
          const upper=catchAt&&free.length>1?free.slice(free.length>=3?-2:-1):[];
          let beat=!shape&&active&&answer?accents.at(-1):0;
          if(!shape&&active&&!answer&&jam.variation&&!r.phraseEnd){
            if(funk)beat=line===2?accents[1]:[0,4].includes(line)?accents.at(-1):0;
            else beat=line===0?6:line===6?10:0;
          }
          const pair=beat&&free.length>1?(funk&&line===2?free.slice(0,2):free.slice(-2)):[];
          const support=free.find(n=>!pair.includes(n)&&n!==lead);
          const high=pair.at(-1);
          const change=high&&jam.variation&&r.pcs.flatMap(pc=>range(pc,high-4,high+4))
            .filter(n=>n>pair[0]&&!chord.includes(n)&&n-pair[0]<=10&&Math.abs(n-landing)<=2)
            .sort((a,b)=>Math.abs(a-landing)-Math.abs(b-landing))[0];
          const reply=pair.map(n=>n===high&&change?change:n);
          const tilt=[0,-.04,.022,-.056,.018,.045,-.02,-.067][line];
          const shade=!shape ? 1 : arc?.role==='space' ? .84 : reprise ? .93 : arc?.lift ? 1.045 : 1;
          const accent=(blocked ? .8 : 1)*(j ? .94 : 1)*(1+tilt)*shade;
          const lag=(funk ? (ep ? .005 : .003) : ep ? .012 : .008)-tilt*.034;
          const start=pulse(at)+swing*Math.max(.001,lag+(minor ? .002 : j ? -.002 : 0));
          const spread=ep&&!funk&&!simple&&!upper.length&&chord.length>2;
          const span=grid[end]-grid[at];
          const breath=Math.min(span*.15,spb*(funk ? .13 : .062)*(turn?1.8 : 1));
          const last=grid[end]-breath;
          for(const [k,n] of chord.entries()){
            if(entry!==j&&previous?.i===i&&n===previous.n)continue;
            const sing=n===lead,outer=n===top;
            const weight=sing ? (funk ? .663 : .645) : outer ? .54 : k ? .527 : .487;
            const held=before.includes(n)&&!sing;
            const delay=((sing?0:(.696-weight)*.046)+(held ? .004 : 0))*(funk ? .5 : 1);
            const late=upper.includes(n);
            const roll=spread&&k>=2&&n!==tied?(turn ? .043 : .022)+delay:
              (upper.length||spread||previous?delay*.48:delay);
            const t=late?pulse(catchAt)+swing*(lag+delay):start+swing*roll;
            const length=funk?(sing ? .93 : held ? .23 : .44):(sing||held ? .96 : .69);
            const stop=shape&&funk ? grid[rest?6:shape.stretch?5:reprise?2:3]-spb*(sing?.06:.14) :
              grid[at]+span*(length+tilt-(shape?.room&&!sing ? .17 : 0));
            const anchor=upper.length&&n===free[0]&&!pair.includes(n);
            let off=anchor||(pair.length&&n===support)||late&&!beat?last:
              Math.min(last,Math.max(t+spb*.35,stop));
            if(n===tied){
              // On the way into a new bar pick up a shared note quietly.
              // Its release belongs to the next grip, not this bar line.
              const until=grid[end]+spb*(target.width*4-.23);
              let from=t;
              off=until;
              if(connect&&!pivot&&end===16&&!answer&&target.width<1){
                from=pulse(14)+swing*lag;
                notes.push({n,t:from,off,v:touch(.494*accent)});
                off=from-spb*.18;
              }
              carry={i:i+1,n};
              detail.holds.push({n,t:from,off:until});
            }else if(pair.includes(n)){
              off=Math.min(off,pulse(beat)-spb*(funk ? .21 : .095));
            }
            const hand=late ? .94 : upper.length ? .92 : shape&&!sing ? .91 : 1;
            notes.push({n,t,off,v:touch((weight-(held ? .047 : 0))*accent*hand)});
          }
          if(shape&&!rest&&free.length){
            // A held finger belongs to neither attack, even on a fresh seek.
            const head=free.at(-1);
            const {turn:turnNote,goal}=turnNotes(i,head,shape,tied,previous?.n);
            const single=shape.third===3&&arc.role==='theme';
            const up=!single&&turnNote!=null&&(arc!=null||!phase||jam.variation===2);
            const early=funk||shape.stretch?accents[1]:answer?7:6;
            const late=shape.stretch?12:shape.lift?14:10;
            const response=[];
            function finger(n,step,until,v,delay=0){
              const t=pulse(step)+swing*(lag+delay);
              const off=Math.min(last,grid[until]-spb*(funk?.06:.035));
              if(off-t<.085)return;
              for(const prior of notes)if(prior.n===n&&prior.t<t)prior.off=Math.min(prior.off,t-spb*.1);
              const note={n,t,off,v:touch(v*accent)};
              notes.push(note);
              response.push(note);
            }
            if(up)finger(turnNote,early,funk?early+2:shape.stretch?12:10,answer?.50:.56);
            if(shape.lift&&up)finger(head,10,12,.513);
            // Bring the idea back in one hand. On the next cycle the
            // punctuating hand changes sides, leaving the contour intact.
            const second=answer!==!!arc?.cycle;
            const jab=second?(shape.lift?10:late):early;
            const pitch=second?(shape.lift?head:goal):turnNote;
            const lower=free.find(n=>pitch-n>=3&&pitch-n<=10);
            if(funk&&up&&!reprise&&lower!=null)finger(lower,jab,jab+2,.44,.003);
            const longer=reprise!==!!arc?.cycle;
            const until=funk?Math.min(16,late+(longer?3:2)):answer||longer||shape.stretch?16:14;
            finger(single?turnNote??goal:goal,late,until,single?.492:answer?.61:.532);
            if(answer&&response.length)detail.answers.push({segment:i,at:response[0].t,count:response.length,landing});
          }
          if(reply.length){
            const t=pulse(beat)+swing*(lag+(funk ? .001 : answer ? .006 : -.002));
            for(const [k,n] of reply.entries()){
              const off=Math.min(last,t+spb*(funk?(answer ? .57 : .36):1.18)+k*.021);
              const separation=k&&ep&&!funk&&change ? pulse(beat+1)-pulse(beat) : swing*(k?0:funk ? .004 : .008);
              notes.push({n,t:t+separation,off,v:touch((k ? .598 : .466)*accent)});
            }
            if(answer)detail.answers.push({segment:i,at:t,count:reply.length,landing});
          }
          writePiano({notes});
        }
        return {preview:[],touch(){},finish(){}};
      }
      // Carry the same touch through the last chord. In funk the hands
      // close together. On Rhodes let the third sing through a soft roll.
      function resolve(t){
        const chord=grips.at(-1),root=rows.at(-1).pcs[0];
        const lead=chord.find(n=>[3,4].includes(mod(n-root)))??chord.at(-1);
        return {notes:chord.map((n,k)=>({
          n,t:t+swing*k*(funk ? .002 : .009),
          off:t+spb*6-swing*(n===lead?0:.04*(k+1)),
          v:(n===lead ? .625 : k ? .495 : .46)+(funk ? .041 : 0)
        }))};
      }
      return {report,play,ending:{keys:grips.at(-1),resolve,kick:funk?.78:.66,hat:funk?.47:.33,bass:.71}};
    };
  }

  // Sixteenths in order of musical importance, not time. The sparse
  // version keeps an attack on each side of a possible half-bar change.
  // Each pair is a statement and its ending, followed by their melodic
  // contours in semitones. Swing uses eighths only.
  const tradeFigures = {
    funk:  [[4,10,7,13,6], [0,10,3,7,6],  [0,3,-2,0,5],  [5,2,0,3,-2]],
    soul:  [[6,10,8,13,5], [0,10,6,8,3],  [0,5,3,2,0],   [4,2,-1,-3,-5]],
    jazz:  [[6,12,10,8,14],[0,8,6,4,10],  [-2,2,5,3,6],  [2,5,2,-1,-3]],
    latin: [[6,10,13,4,9], [0,10,3,6,9],  [-1,4,2,6,4],  [5,1,3,-2,-4]],
    skank: [[6,14,10,7,11],[2,10,6,9,5],  [2,0,4,2,5],   [4,1,-2,2,0]],
    song:  [[4,10,6,12,8], [0,8,4,6,10],  [0,4,2,5,3],   [4,2,0,-3,-1]],
    slow:  [[4,12,10,6,8], [0,8,6,10,4],  [0,2,5,4,7],   [3,0,-2,-3,0]]
  };

  // Optimise the complete line before striking its first note. A third
  // turning minor, or the seventh of V falling to the third of I, can
  // determine the note *before* the change. Never join across a rest.
  function voiceTrade(line,minor,invitation) {
    let path = [];
    for (const [i,x] of line.entries()) {
      const prev = line[i-1], h = x.harmony;
      const edge = prev && prev.harmony!==h && pianoConnection(prev.harmony,h,false,minor);
      // On the contrasting answer, set up the player's change without
      // playing the resolution for them. Prefer a written tendency tone.
      const handover = x.last && invitation && pianoConnection(h,invitation,false,minor);
      const options = [];
      for (let n=64; n<=81; n++) {
        const pc = n%12;
        if (!h.pcs.includes(pc)) continue;
        const pull = handover && handover.moves.some(([a])=>a===pc);
        const bias = .39*Math.abs(x.aim-n) - (pull ? 3.2 : 0) - (h.essential.includes(pc) ? .43 : 0)
          - (x.last && (pc===h.root || pc===h.pc(h.minor ? 3 : 4)) ? .88 : 0);
        const state = {n,cost:i ? Infinity : bias};
        for (const p of path) {
          const delta = n-p.n, leap = Math.abs(delta);
          const guide = edge && leap<=2 && edge.moves.some(([a,b])=>a===p.n%12 && b===pc);
          const bounce = p.prev?.n===n && leap<=2;
          const cost = bias + p.cost + .29*Math.abs(delta-(x.aim-prev.aim))
            + .19*leap + Math.max(0,leap-5)*1.8 + (leap===0 ? 2.1 : bounce ? 1.75 : 0) - (guide ? 3.6 : 0);
          if (cost<state.cost) { state.cost=cost; state.prev=p; }
        }
        options.push(state);
      }
      path=options;
    }
    if (!path.length) return;
    let best=path.reduce((a,b)=>a.cost<=b.cost?a:b);
    for (let i=line.length-1;i>=0;i--) {
      line[i].n=best.n;
      best=best.prev;
    }
  }

  // A Jam request belongs to one pass, never to the saved score. All
  // offsets below are in *sounding* bars, including half-bar changes.
  // Start from the actual bass anchors, including inversions. Find a line
  // through beat three that can approach the next anchor in its real octave.
  // Keep the last beat consonant when the next change is silent or absent.
  function swingWalk(rows,anchors,slot,loop,variant,frame) {
    const r=rows[slot], start=anchors[slot]?.midi;
    if (!r?.bass || !Number.isFinite(start)) return;
    const i=slot+1<rows.length ? slot+1 : loop ? 0 : -1;
    const target=rows[i]?.bass && !r.phraseEnd ? anchors[i]?.midi : null;
    const pool=Array.from({length:20},(_,k)=>28+k);
    const chord=pool.filter(n=>r.pcs.includes(mod12(n)));
    const direction=variant%2===0 ? 1 : -1;
    const carry=frame?.role==='space';
    const third=chord.filter(n=>[3,4].includes(mod12(n-r.pcs[0])));
    const approach=target!=null ? pool.filter(n=>[1,2].includes(Math.abs(n-target))) : chord;
    // A split bar has only a root and one free quarter per harmony.
    const cost=(a,b)=>{
      const jump=Math.abs(a-b);
      return jump===0 ? 5 : .37*jump + 1.6*Math.max(0,jump-4)**2;
    };
    let best=Infinity, line;
    const consider=(notes,weight)=>{
      let score=weight;
      for(let j=1;j<notes.length;j++){
        score+=cost(notes[j-1],notes[j]);
        if(notes[j]===notes[j-2]) score+=1.4;
      }
      if(target!=null) {
        const last=notes.at(-1);
        score+=cost(last,target);
        if (Math.sign(target-last)!==direction) score+=.87;
        if (Math.abs(last-target)===2 && !chord.includes(last)) score+=.9;
      }
      if (score<best) { best=score; line=notes; }
    };
    if(r.width<1) {
      const reach=approach.filter(n=>Math.abs(n-start)<=5);
      for (const n of reach.length ? reach : chord) consider([start,n],third.includes(n) ? -.7 : 0);
    } else {
      const second=pool.filter(n=>Math.abs(n-start)<=5 &&
        (chord.includes(n) || [2,9].includes(mod12(n-r.pcs[0]))));
      for(const b of second) for(const c of chord) for(const d of approach) {
        if(Math.abs(b-c)>7 || Math.abs(c-d)>7) continue;
        const arpeggio=variant%3===0;
        // The keyboard leaves its second stroke to the upright. On
        // alternate choruses reverse the contour inside the same harmony.
        const up=carry && ((frame.motif>0)!==!!frame.cycle);
        const echo=carry ? (Math.sign(b-start)===(up ? -1 : 1) ? -1.2 : 0)
          + (Math.sign(c-b)===(up ? 1 : -1) ? -1.1 : 0) : 0;
        consider([start,b,c,d],echo+(third.includes(b)===arpeggio ? -.85 : 0)+
          (Math.sign(b-start)===direction ? -.7 : 0)+(c===start ? .65 : 0));
      }
    }
    return line;
  }

  // A chorus is a property of the score and the transport pass. No counter
  // to advance while the scheduler is looking ahead, seeking or exporting.
  function chorusPlan(song,bars,pass,span,variation,loop) {
    if (!bars.length) return;
    const forms = ['theme','space','answer','return'];
    const motif = mulberry32((song.seed >>> 0 || 1) ^ 0x4a414d)() < .5 ? -1 : 1;
    const phrase = (stage,role,bar,length,bridge=false) => ({
      role,bar,length,bridge,motif,chorus:pass,
      cycle:variation===2 ? Math.floor(stage/4)%2 : 0,
      lift:role==='answer' && bar>=Math.floor(length/2),
      pickup:false
    });
    const n=bars.length, stages=[];
    // Keep both halves of an exchange together on very short loops.
    const period=span ? Math.ceil(n/(2*span))*2*span : n;
    const sections=[];
    for (const [i,b] of bars.entries()) {
      if (!i || b.si!==bars[i-1].si) sections.push({start:i,length:0});
      sections.at(-1).length++;
    }
    if (sections.length===1 && n<=8) {
      const step=i=>{
        const t=pass*n+i, stage=Math.floor(t/period);
        return phrase(stage,forms[stage%4],t%period,period);
      };
      for(let i=0;i<n;i++) stages.push(step(i));
      if(loop) stages.push(step(n));
    } else {
      // Match the opening changes, including inversions and half bars.
      // A different ending is allowed. A section's title alone cannot
      // turn a repeat into a bridge or make unrelated chords a reprise.
      const identity=({start,length})=>bars.slice(start,start+Math.min(length,2))
        .map(b=>b.segs.map(c=>[c.root,c.q,c.bass??c.root].join('/')).join('+')).join('|');
      const opening=identity(sections[0]);
      const home=sections.map(s=>identity(s)===opening);
      const reprise=home.lastIndexOf(true);
      const stage=pass%4;
      // In a long chart use four-bar phrases, giving a significant
      // remainder to the preceding phrase instead of a one-bar section.
      for (const [s,part] of sections.entries()) {
        const {start,length}=part;
        const bridge=s>0 && s<reprise && !home[s];
        const returning=s>0 && home[s] && !home[s-1];
        const single=sections.length===1;
        const size=Math.max(4,2*span);
        const count=single ? Math.max(1,Math.floor(length/size)) : 1;
        for(let j=0;j<count;j++){
          const width=j===count-1 ? length-j*size : size;
          const at=single?j:s, total=single?count:sections.length;
          const openingRole=forms[stage];
          let role=at===0 ? openingRole :
            at===total-1 ? 'return' : at===total-2 ? 'answer' :
            at%2 ? 'space' : 'theme';
          if (bridge) role='answer';
          if (returning) role='return';
          if (stage===1 && !returning && !bridge && at<total-1) role='space';
          if (stage===2 && at===1 && !returning) role='answer';
          for(let k=0;k<width;k++)
            stages[start+j*size+k]=phrase(pass,role,k,width,bridge);
        }
      }
      if(loop) stages.push({role:forms[(stage+1)%4]});
    }
    for(let i=0;i<n;i++){
      const here=stages[i], next=stages[i+1];
      here.pickup=!!next && here.role!==next.role && !bars[i].segs.at(-1).phraseEnd;
    }
    return i=>i>=0 && i<n ? stages[i] : undefined;
  }

  // One written bar on the common sixteenth grid. The upper voices
  // trade strokes, the rhythm section keeps the figure underneath.
  // The second bass anchor honours both a half-bar change and a slash.
  function exchangeParts(style,f,split) {
    const quiet=f.role==='space', answer=f.role==='answer', home=f.role==='return';
    const odd=f.bar%2, lift=answer && f.lift, lead=f.pickup && !home && !quiet;
    const late=odd !== f.cycle;
    if (style==='bossa') {
      // Two-bar cross-stick. The second side answers the first on 2 and
      // the and of 3. Soft bass drum pickups stay below the nylon.
      const X=odd ? '....o.....x.....' : 'x.....o.....x...';
      const H=quiet ? 'o...o...o...o...' : 'o.o.x.o.o.o.x.o.';
      const K=quiet ? 'o.......o.......' : 'o.....g.o.....g.';
      return {drums:{K,X,H},
        bass:(lift && late ? 'R.....3.' : 'R.......')+(split?'R':'5')+(lead ? '.....A.' : '.......'),
        gtr:odd ? '....U.....D.....' : 'D.....U.....U...',
        keys:quiet ? [0] : answer ? (late ? [2,6,12] : [2,8,10]) : odd ? [0,8] : [0,8,10],
        gate:1.18};
    }
    if (style==='reggae') {
      // Leave one clear. Bass and cross-stick meet on three. Guitar
      // takes alternate upstrokes and the keys finish the sentence.
      const X='........x.......';
      const H=quiet ? '..x...x...x...x.' : lift ? 'o.xoo.x.o.xoo.x.' : 'o.x.o.x.o.x.o.x.';
      const swap=answer && late;
      return {drums:{K:X,X,H},
        bass:quiet ? '..R.....R...5...' : (late ? '..R.5...' : 'R.....5.')+
          (split || !answer ? 'R' : '3')+(lead ? '...5.A.' : odd ? '.5.....' : '...5...'),
        gtr:swap ? '......C.......C.' : '..C.......C.....',
        keys:quiet ? [6] : swap ? [2,10] : lift ? [6,13,14] : [6,14],
        gate:.32};
    }
    if (style==='disco' || style==='citypop') {
      // Keep the disco kick unbroken. The hat opens against an octave
      // lift. City pop delays the second kick for the bass pickup.
      const dance=style==='disco';
      const K=dance ? 'X...x...x...x...' : late ? 'x.....o.x..o....' : 'x..o....x.....o.';
      const S=lift ? '....X..g....X...' : '....x.......x...';
      const H=quiet ? 'o...o...o...o...' : dance ? 'o...o...x...o...' : 'x.o.o.x.x.o.o.o.';
      const drums=dance ? {K,S,H,O:quiet ? '..o.......o.....':'..x...o...x...o.'} : {K,S,H};
      return {drums,
        bass:dance ? (quiet ? 'R.......R...5...' : 'R.8.R.8.R.8.'+(lead?'5.A.':'R.8.')) :
          (late?'R.....5.':'R..5....')+(lead?'R..5..A.':late?'R..3....':'R.....5.'),
        gtr:quiet ? '....C.......C...' : dance ? '...mC....m..C..m' : '....C.....U.C...',
        keys:quiet ? [0] : dance ? (late?[2,9,14]:[0,6,10]) : (late?[0,6,11]:[0,7,14]),
        gate:dance?.47:.92};
    }
    // Snare on four quarters. The guitar answers on the backbeat,
    // catching a displaced piano accent over the bass pickup.
    const S=quiet ? 'g...x...g...x...' : 'o...x...o...x...';
    const H='x.o.x.o.x.o.x.o.', Q=lift ? 'o.o.x.o.o.o.x.o.' : '....o.......o...';
    const K=quiet ? 'x.......x.......' : 'x.....o.x.......';
    return {drums:{K,S,H,Q},
      bass:quiet ? 'R.......R...5...' : (late ? 'R...3.5.' : 'R..5..3.')+
        (lead || odd && !home ? 'R...5.A.' : lift ? 'R.5.3.5.' : 'R.3...5.'),
      gtr:'....C.......C...',
      keys:quiet ? [0] : answer ? (late ? [2,6,8,14] : [0,2,6,10]) : odd ? [2,8,10] : [0,6,10],
      gate:.71};
  }

  function jamResponse(choice, { song, bars, beats, sub, pass, voice, style, dir, loop, spb, autoFill }) {
    if (!['steady','responsive','trade'].includes(choice?.mode)) return null;
    const {mode} = choice, trade = mode === 'trade', open = mode === 'responsive';
    const level = n => [0,1,2].includes(n) ? n : 1;
    const space = level(choice.space), variation = level(choice.variation);
    const span = choice.turn === 4 ? 4 : 2;
    const {keys,bass} = song.band;
    const pad = voice === 'p_warm';
    const piano = keys.on && keys.vol !== 0 && (pad || isGrand(voice) || voice==='ep');
    const comp = b => b.sec.parts?.keys || keys.part || style.keys.part;
    const eligible = bars.some((b,i) => comp(b) !== 'none' && !(dir?.bars[i]?.mute?.keys ?? b.sec.mute?.keys));
    const swing = sub === 3 && song.style === 'jazz';
    const reason = beats !== 4 || (sub !== 4 && !swing) || (song.meter || '4/4') !== '4/4' ? 'meter'
      : dir?.bars.some(d=>d?.stop || d?.moment || d?.tacet) ? 'figure'
      : !piano || !eligible ? 'keys' : null;
    const status = {mode, pass, reason, revision:choice.revision || 0};
    if (reason) return {status};
    const trio = !pad && ['funk','neosoul'].includes(song.style) && bass.on && bass.voice === 'finger' &&
      bars.every(b => !b.sec.beat && comp(b) === 'comp') && (autoFill && !trade || !dir?.bars.some(d=>d?.fill));
    const arc=(trade || (open && space!==2)) && variation && !bars.some(b=>b.sec.beat)
      ? chorusPlan(song,bars,pass,trade ? span : 0,variation,loop) : null;
    if (arc && open && variation===2 && !pad && ['bossa','reggae','motown','disco','citypop'].includes(song.style)) {
      for (const [i,b] of bars.entries()) if (['comp','pulse'].includes(comp(b)))
        arc(i).group=exchangeParts(song.style,arc(i),b.segs.length>1);
    }
    // Make a one-bar opening inside an eight-bar phrase. Keep playing
    // through split changes and written breaks. The bass and drums must
    // both be there to carry it. The answer leaves space later each time.
    if (song.trackV2Id && arc && open && variation===2 && space===1 && !pad && bass.on && bass.vol!==0 &&
        song.band.drums.on && song.band.drums.vol!==0) {
      bars.forEach((b,i)=>{
        const f=arc(i), d=dir?.bars[i];
        if (f.length<8 || f.bar!==(f.role==='answer'?5:f.role==='return'?2:3) ||
            b.segs.length!==1 || d?.fill || d?.moment || b.segs[0].phraseEnd ||
            !['comp','pulse'].includes(comp(b)) ||
            ['bass','drums','keys'].some(k=>d?.mute?.[k] ?? b.sec.mute?.[k])) return;
        f.leaveKeys=true;
      });
    }
    const at = i => pass*bars.length+i;
    const player = i => trade && Math.floor(at(i)/span)%2 === 1;
    const foreground = [];
    for (let i=0; i<bars.length; i++) {
      // Let the supporting guitar and synth yield with the keys. The
      // dedicated trio already allocates the reply between its players.
      const spare=!trio && open && arc?.(i)?.role==='space';
      const pc0 = bars[i]?.segs?.[0]?.pcs?.[0];
      if (player(i) || spare || (!trade && space === 2 && i%4 !== 3)) foreground.push({b:i*beats,d:beats,midi:pc0!=null?60+mod12(pc0):64});
    }
    const study = mode==='steady' && typeof choice.guide==='boolean';
    const request = {
      guitar:!trio, memory:!trio && !trade && !study, conversation:!trio && open,
      response:open ? 'responsive':'steady', foreground, arc,
      swing:swing && !trade ? {bar:at(0),space,variation,open} : null
    };
    function mark(i,rows,offsets) {
      const frame=arc?.(i);
      const cueStatus=frame ? {...status,phrase:frame.role} : status;
      if (!trade) return cueStatus;
      // Follow the same written mute or practice gap as the pianist.
      // The player's space still belongs to them even if the backing rests.
      const cue = n => player(n) ? 'Player' :
        rows?.[offsets[n % bars.length]]?.rest ? 'Keys off' : 'Keys';
      const turn = cue(i), next = (loop || i+1<bars.length) ? cue(i+1) : null;
      return {...cueStatus,span,turn,barInTurn:at(i)%span,next:next===turn || next==='Keys off' ? null : next};
    }

    // Recognize the actual chord tones after transposition, including
    // Clear Morning's unchanged IV. Don't teach a line over a substitute.
    function guideLine(rows) {
      if (!study || rows.length !== 4 || bars.length !== 4) return null;
      const root = rows[0].pcs[0], rel = rows.map(r=>mod12(r.pcs[0]-root)).join();
      if (rel !== '0,9,5,5' && rel !== '0,7,9,5') return null;
      // Keep the resolution above the low shell even in F sharp.
      const a = 69 + mod12(root+3)-3;
      const line = [a-2,null,a,rows[3].pcs.includes(mod12(a-1)) ? a-1 : a];
      return line.every((n,i)=>n == null || rows[i].pcs.includes(mod12(n))) ? line : null;
    }

    // The call number follows transport passes, even on a one-bar loop.
    // Retain the opening on its return, answer differently, turn the
    // contour around, then reprise. A cold seek needs no session state.
    function tradeLine(rows) {
      const id = song.style;
      const feel = pad ? 'slow' : id==='jazz' ? 'jazz' :
        ['funk','disco','afrobeat','gfunk'].includes(id) ? 'funk' :
        ['neosoul','lofi','hiphop','motown','gospel'].includes(id) ? 'soul' :
        ['bossa','samba','salsa','cumbia','rumba','dembow'].includes(id) ? 'latin' :
        ['reggae','ska'].includes(id) ? 'skank' :
        ['ballad','dreamwave','doom'].includes(id) ? 'slow' : 'song';
      const [,accents,,gate] = seatFor(id);
      const jazz = feel==='jazz', funk = feel==='funk', soul = feel==='soul';
      const tonic = mod12(rows[0].pcs[0] - (bars[0].segs?.[0]?.root || 0));
      const minor = ['minor','aeolian'].includes(song.key?.mode);
      const seed = mulberry32(song.seed);
      const center = 69 + Math.floor(seed()*4);
      const late = seed()>.5;
      const result = new Map(), line = [];
      function finishLine(invitation) {
        if (!line.length) return;
        line[line.length-1].last=true;
        voiceTrade(line,minor,invitation);
        // A small turn on the second ending only. Borrow a weak attack
        // already in the rhythm, never add a run across the handover.
        const goal=line.at(-1), lead=line.at(-2), before=line.at(-3);
        if (goal.playful && before && lead.harmony===goal.harmony && goal.step-lead.step<=4) {
          if (funk && Math.abs(goal.n-before.n)<=5) {
            lead.n=goal.n;
            lead.gate=.39;
            lead.v*=.64;
          } else if ((jazz || soul) && goal.n>64 && !goal.harmony.altered &&
                     (!jazz || (goal.step%4===0 && lead.step%4===2)) &&
                     goal.n-1!==before.n && Math.abs(goal.n-1-before.n)<=4) {
            if (soul) { lead.step=goal.step-1; lead.length=1; }
            lead.n=goal.n-1;
            lead.v*=.84;
          }
        }
        line.length=0;
      }
      for (const [slot,r] of rows.entries()) {
        const i = Math.floor(r.position);
        if (r.rest || player(i)) { finishLine(); continue; }
        const part = at(i)%span, reply = part%2===1;
        const frame = arc?.(i);
        const restate = frame?.role==='return', spare = frame?.role==='space';
        const answer = frame?.role==='answer';
        // Anchor the reprise to the original contour. Refit its notes to
        // this harmony, even if the player has edited a half bar or bass.
        const second = part>=2 || frame?.bar>=2*span;
        const round = Math.floor(at(i)/(span*2));
        const stage = frame ? (answer ? 2 : spare || second ? 1 : 0)
          : variation ? (round + (part>=2 ? 1 : 0))%4 : 0;
        const vary = stage===1 || stage===2;
        const figure = tradeFigures[feel];
        const steps = figure[Number(reply)].slice();
        // Keep both anchors. Move a weak attack on the bridge or on the
        // second high-variation chorus, without doubling the pulse.
        const secondCycle = !!frame?.cycle;
        if (late !== (secondCycle || !!frame?.bridge)) [steps[2],steps[3]]=[steps[3],steps[2]];
        const thin = spare && variation===1 && (reply || second);
        const count = pad ? 2 : clamp((jazz?4:3)+variation-space-Number(thin),2,steps.length);
        steps.length=count;
        if (jazz && reply && count===5) steps[1]=12;
        const shape = reply ? (vary ? [3,0,2,-1,-3] : stage===3 ? [2,-1,-3,0,-4] : figure[3]) : figure[2];
        if (reply && (vary !== secondCycle)) {
          // Delay the answer by an eighth or a sixteenth, preserving
          // the landing and leaving the first beat to the bass.
          steps[0]+=funk ? 1 : 2;
        }
        steps.sort((a,b)=>a-b);
        const from = Math.round((r.position-i)*16), to=from+r.width*16;
        const harmony = pianoHarmony(r,tonic), strokes = [];
        result.set(r,strokes);
        const rise = answer && (frame.lift || frame.bridge || part>=2);
        const shift = answer ? frame.motif*(rise ? 4 : 2) : 0;
        const shade = spare ? -.073 : answer ? (rise ? .06 : .034) : restate && reply ? -.041 : 0;
        for (const [j,step] of steps.entries()) {
          if (step<from || step>=to) continue;
          const last = j===count-1, peak = !reply && j===count-2;
          const aim = center + shift + (stage===2 ? -shape[j] : shape[j]) + (part===2 ? 2 : 0);
          const accent = stresses(accents,jazz && step%4 ? Math.floor(step/4)+2/3 : step/4);
          const delay = (jazz ? (step%4 ? .002 : .014) : soul ? .017 : funk ? .003 : .007) +
            (peak ? 0 : .003);
          const v = .57 + shade + (peak ? .085 : j===0 ? .055 : 0) + (accent ? .06 : 0)
            + (aim-center-shift)*.009 - (reply && last ? .04 : 0);
          const lift = reply && last && (spare || restate || frame?.pickup);
          const length = Math.min((steps[j+1] ?? (reply ? 14 : 16))-step, lift ? 2 : funk ? 4 : 8);
          const touch = pad ? .88 : funk ? (accent ? .72 : .48) :
            reply && last ? .88 : soul || jazz && !last ? .99 : gate;
          const note = {step,length,aim,harmony,v,delay,gate:touch*(spare ? .74 : 1),
            playful:reply && last && stage===1 && variation===2 && !pad && space!==2};
          strokes.push(note);
          line.push(note);
        }
        if (r.phraseEnd || (part===span-1 && to===16)) {
          const next = rows[slot+1] ?? (loop ? rows[0] : null);
          const offer = answer && !r.phraseEnd && next && !next.rest && player(i+1);
          finishLine(offer ? pianoHarmony(next,tonic) : null);
        }
      }
      finishLine();
      return result;
    }

    // A short written call, then silence in the melody register. Keep the
    // third low when the guitarist sits out, so F and Fm still sound distinct.
    function score(rows, line, start, grid, write, support) {
      const melody=trade && rows.length ? tradeLine(rows) : null;
      for (const r of rows) {
        if (r.rest) continue;
        const i = Math.floor(r.position), from = Math.round((r.position-i)*16), end = from+r.width*16;
        // In Jazz Swing the eighth is the third triplet slot. Convert
        // the score before asking the shared clock for a performance time.
        const time = step => grid(start+i*beats*spb, swing ? Math.round(step*3/4) : step);
        const notes = [];
        function play(n,step,length,v,delay=.009,gate=1) {
          if (step<from || step>=end) return;
          // At tempo a fixed release gap plus a late touch could erase
          // an entire swung sixteenth. Budget both on the sounding clock.
          const on = time(step), until = time(Math.min(step+length,end)), gap=until-on;
          const t = on + (trade ? Math.min(delay,gap*.16) : delay);
          const off = until - (trade ? Math.min(.018,gap*.1) : .032);
          if (off > t+.025) notes.push({n,t,off:gate===1 ? off : t+Math.max(.025,(off-t)*gate),v});
        }
        const pc = r.pcs[0], near = (p,n) => n + mod12(p-n+6)-6;
        const third = r.pcs.find(p=>[3,4].includes(mod12(p-pc))) ?? r.pcs[1] ?? pc;
        const fifth = r.pcs.find(p=>mod12(p-pc)===7) ?? r.pcs[2] ?? pc;
        const quiet = player(i);
        if (trade && (support || !r.guitar || pad)) {
          // A quiet shell below the player's range. Let the low hand
          // lift with a clipped funk melody and lean under a long line.
          const guide = r.pcs.find(p=>[10,11].includes(mod12(p-pc))) ?? fifth;
          const gate = pad ? .9 : seatFor(song.style)[3];
          const v = [.42,.37,.29][space] * (quiet ? .9 : 1);
          play(near(third,56),from,quiet?8:10,v,.006,gate);
          if (space<2 && guide!==third) play(near(guide,56),from,6,v*.77,.012,gate);
        } else if (support || !r.guitar || pad) {
          play(near(third,56),from,quiet?8:11,[.49,.42,.32][space]);
          if (space<2 && fifth!==third) play(near(fifth,56),from,7,.26);
        }
        if (line) {
          if (choice.guide && line[i] != null) play(line[i],0,i===0 ? 7:12,.82,.042);
        } else if (pad && !trade) {
          // Warm pad needs longer strokes and an earlier release.
          const frame=arc?.(i);
          const shift = frame ? (frame.cycle ? 2 : 0) : variation && pass%2 ? 2 : 0;
          if (frame?.role==='space') {
            // Only the shell underneath the player's line.
            for (const note of notes) note.v*=.84;
          }
          else if (frame?.role==='answer' && space!==2) {
            // Leave the first beat to bass, then turn the two-note
            // figure around. Split changes use the new third on entry.
            play(near(third,70),from ? from : 4,5,.52);
            if (frame.lift && !frame.pickup) play(near(fifth,71),11,4,.47);
          } else if (open && (frame?.bar??i)%2 && space!==2) {
            play(near(fifth,70),6+shift,3,.51);
            play(near(third,69),11,4,frame?.role==='return' ? .5 : .59);
          } else if (space!==2) play(near(pc,69),from,frame?.role==='return' ? 12 : variation===2 ? 7:12,.42);
        } else if (melody && !quiet) {
          for (const n of melody.get(r)) play(n.n,n.step,n.length,n.v,n.delay,n.gate);
        }
        write({notes});
      }
    }

    function finish(events,t0) {
      // Work on attacks, never on releases. The player's mixer remains
      // untouched. Space clears the middle voices, not the pulse.
      for (const e of events) {
        if (e.inst==='keys' && e.k==='off' && e.t0!=null && !study && !trade) {
          const lift = variation && (open ? pass%2 : pass%4===3) ? .14*variation : 0;
          // Shorten ordinary comping, retaining held common tones.
          if (e.t-e.t0<4*spb && e.t-e.t0>.32*spb)
            e.t -= Math.min((e.t-e.t0)*.32,spb*(lift+(space===2?.14:0)));
        }
        if (e.v == null || (e.k !== 'on' && e.k !== 'pluck')) continue;
        const b = (e.t-t0)/spb, i = Math.floor((b+.04)/beats);
        if (i<0 || i>=bars.length) continue;
        if (e.inst==='keys' && !trade && !study) {
          e.v *= [1.06,1,.66][space];
          const frame=!trio && open && arc?.(i);
          if (frame && space!==2) {
            const strength=frame.role==='space' ? .82 : frame.role==='answer' ?
              (frame.lift ? 1.05 : .96) : frame.role==='return' ? (frame.bar ? .89 : .98) : 1;
            e.v*=strength;
          } else if (variation && pass%2 && (open || variation===2 || pass%4===3)) {
            e.v *= (b%beats<2 ? .87:1.035);
          }
          e.v = Math.min(1,e.v);
        }
        if ((!trade || player(i)) && ['gtr','gtr2','synth'].includes(e.inst)) {
          e.v *= (trade ? [1,.57,.28]:[1,.85,.52])[space];
        }
      }
    }
    const walk = swing && bass.voice==='upright' ? (rows,anchors,slot)=>{
      const frame=arc?.(Math.floor(rows[slot].position));
      const change=frame ? (frame.role==='return' ? 0 : frame.role==='answer' ? 1 : frame.role==='space' ? 2 : 0)+frame.cycle
        : variation ? pass*variation : 0;
      return swingWalk(rows,anchors,slot,loop,slot+change,frame);
    } : null;
    // Keep the drummer on the same 12-slot grid as the two hands. The
    // foot on two and four and the four ride quarters remain audible.
    const swingKit=swing && arc ? (i,pat,level)=>{
      const f=arc(i);
      if (!f || level==='low') return;
      const quiet=player(i) || f.role==='space' || space===2;
      if (quiet) {
        pat.R=f.bar%2 ? 'o..x..o..x.o' : 'o..x.oo..x..';
        pat.K='g.....g.....';
        pat.S='............';
      } else if (f.role==='answer') {
        pat.R=f.lift ? 'x..X.ox..x.o' : 'x..x..o..x.x';
        pat.K='o.....g.....';
        pat.S=f.pickup ? '...........o' : f.bar%2 ? '..g.....o...' : '.....g......';
      } else {
        pat.R=f.bar%2 ? 'x..x.oo..x.x' : 'x..x.xx..x.o';
        pat.K='o..g..o..g..';
        pat.S=f.role==='return' ? '........g...' : f.bar%2 ? '.....g......' : '...........g';
      }
    } : null;
    return {status,request,trio,mark,guideLine,score,finish,trade,pad,variation,space,pass,walk,arc,swingKit};
  }

  // Render the section as passes, not as copies of its chords in a long
  // song. Each last chord sees the same neighbour as the live loop and
  // the rhythm section can answer a previous pass. No count-in or tag.
  function planJamLoops(arranger, song, section, tempos, spice, limit) {
    const passes = tempos.length;
    if (![1,2,4,8].includes(passes)) throw new RangeError('Invalid pass count.');
    const jam = song[arranger.rehearsal]?.jam;
    const events = [], marks = [], clock = [], practice = song.practice;
    const gap = practice?.gaps ? practice.gapSpec : null;
    let bars = 0, frames = 0, elapsed = 0;
    const rate = 48000;
    for (let pass = 0; pass < passes; pass++) {
      // Transport.tick changes speed at the seam. MIDI needs the time
      // of that change both in audio seconds and on the original beat grid.
      const tempo = tempos[pass];
      if (!Number.isFinite(song.tempo) || !Number.isFinite(tempo) || tempo < 30) throw new RangeError('Check the loop tempo.');
      const score = arranger.arrange(tempo === song.tempo ? song : {...song,tempo}, {
        only:section, loop:true, spice, gap, barOffset:bars, chorus:pass,
        ensemble:jam ? {jam,pass} : undefined, direct:song.directOnce
      });
      const shift = frames/rate;
      if (!(score.length > 0 && Number.isFinite(score.length)) || shift + score.length > limit + passes/rate)
        throw new RangeError('Choose fewer passes or a shorter section.');
      const ratio = tempo/song.tempo;
      if (ratio !== clock.at(-1)?.ratio) clock.push({at:shift,elapsed,ratio});
      elapsed += score.length*ratio;
      for (const m of score.marks)
        marks.push({...m, t:m.t+shift, bar:m.bar+bars, pass});
      for (const e of score.events) {
        const event = {...e, t:e.t+shift};
        if (e.t0 != null) event.t0 += shift;
        events.push(event);
      }
      // The transport advances its origin by an integer number of frames
      // per pass, even when the beat length cannot be represented exactly.
      frames += Math.round(score.length*rate);
      bars += score.bars;
    }
    // Some releases ring beyond the bar line. Keep those events, including
    // the final pass's releases in the renderer's existing half-second tail.
    events.sort((a,b)=>a.t-b.t);
    return {events,marks,bars,countIn:0,length:frames/rate,loopExport:{section,passes,clock}};
  }

  // Keep the optional ensemble plan with its consumers, off the cold page.
  function segmentContext(brainSegChords, bars, dir, beats, opts, band, style, song, brainKey, chordPcs, guitarGrip, gripPos, gt, trioJam, expressive, request, barSegOffset) {
    return brainSegChords.map(sc => {
      const bar = bars[sc.bar], d = dir?.bars[sc.bar];
      const split = Math.round(beats / 2) / beats;
      const rest = d?.tacet || d?.stop || (opts.gap?.play > 0 && opts.gap.rest > 0 &&
        ((opts.barOffset || 0) + sc.bar) % (opts.gap.play + opts.gap.rest) >= opts.gap.play);
      const active = role => !!(band[role].on && !rest && !(d?.mute?.[role] ?? bar.sec.mute?.[role]));
      const part = bar.sec.parts?.gtr || band.gtr.part || style.gtr.part;
      const keys = bar.sec.parts?.keys || band.keys.part || style.keys.part;
      const pcs = chordPcs(sc._chord, song.key);
      const bassPc = mod12(brainKey.tonic + (sc.bass ?? sc.root));
      const guitar = active('gtr') && part !== 'none';
      const grip = gt && guitar && !d?.moment && (part === 'strum' || (part === 'funk' && sc.bass == null))
        ? guitarGrip(pcs, bassPc, part === 'funk' ? 7 : gripPos, gt) : null;
      const bass = active('bass');
      return { section: bar.si, position: sc.bar + (sc.seg ? split : 0),
        width: bar.segs.length === 1 ? 1 : sc.seg ? 1 - split : split, phraseEnd: sc.phraseEnd,
        energy: bar.energy, part, grip, bassPc, bass, pcs, guitar:guitar && !trioJam,
        rest: !active('keys') || keys === 'none' || !!request.arc?.(sc.bar)?.leaveKeys,
        rootPlayed: bassPc === pcs[0] && (bass || keys === 'block' || keys === 'ballad' ||
          (expressive && ['pad','comp','pulse'].includes(keys))),
        count: bar.energy >= 4 ? 4 : 3, top: request.topNotes?.[barSegOffset[sc.bar] + sc.seg] };
    });
  }

  // The grouping belongs to the chart, so it survives soloing a part.
  // Changes of metre, style or mode fall back to the normal editable lanes.
  function groups(beat, bar, style, mode) {
    const p = beat?.performance;
    if (p?.v !== 1 || beat.steps !== 16 || p.style !== style || p.mode !== mode ||
        !Array.isArray(p.accents)) return;
    const row = p.accents[bar.bi % p.accents.length];
    if (typeof row === 'string' && /^[>.]{16}$/.test(row)) return row;
  }

  // Play the written grouping underneath the longer phrase dynamics. Weight
  // the kit on the structural strokes, leave cymbals and ghosts alone. Let
  // the attack of the kick lead its partners by a few ms, retaining the
  // drummer's actual placement and the spread of a multi-string stroke.
  function performBar(events, first, beat, bar, key, style, start, unit, expr, offset, split) {
    const accents = groups(beat, bar, style, key.mode);
    if (!accents && !expr) return;
    const heavy = style === 'djent' || style === 'thrash';
    const kicks = [], shifts = new Map();
    for (let i = first; i < events.length; i++) {
      const e = events[i];
      if (!['hit','on','pluck'].includes(e.k) || e.v == null) continue;
      if (expr) e.v = Math.min(1, e.v * expr[offset + Number(e.t >= split)].dynScale);
      if (!accents) continue;
      const step = Math.round((e.t - start) / unit);
      if (step < 0 || step > 15 || e.v < .38 || e.art === 'ghost') continue;
      const strong = accents[step] === '>';
      const low = e.inst === 'bass', guitar = e.inst === 'gtr' || e.inst === 'gtr2';
      if (e.inst === 'drums') {
        if (e.p === 'K') kicks[step] = e.t;
        if (e.p !== 'K' && e.p !== 'S' || e.v < .55) continue;
        const target = e.p === 'S' ? (heavy ? .96 : .88) :
          strong ? (heavy ? .99 : .92) : (heavy ? .84 : .74);
        e.v += (target - e.v) * (strong || e.p === 'S' ? .64 : .43);
      } else if (low || guitar) {
        // Follow the whole strum by its first string. Don't quantise the
        // fingers, late backbeats, or explicit pushes in the beat editor.
        if (kicks[step] != null && !beat.ext) {
          const id = step + e.inst;
          if (!shifts.has(id)) {
            const lag = low ? .003 : e.inst === 'gtr2' ? .006 : .001;
            const diff = kicks[step] + lag - e.t;
            shifts.set(id, Math.abs(diff) < .03 ? diff * (heavy ? .72 : .42) : 0);
          }
          e.t = Math.max(0, e.t + shifts.get(id));
        }
        const scale = strong ? (low ? 1.13 : 1.1) : low ? 1.03 : 1;
        e.v = Math.min(1, e.v * scale);
      }
    }
  }

  // Plan a pair of hands per arrangement. A retuned neighbour supplies a
  // different contact, never a different sounding pitch or displayed fret.
  function heavyHands(song, band, unit, tonic) {
    const heavy = band.gtr.voice === 'heavy';
    const pocket = heavy && song.style === 'djent' && song.trackV2Id === 'v2:heavy-riff-pocket';
    const pickBass = song.style === 'djent' && band.bass.voice === 'pick';
    if (!heavy && !pickBass) return null;
    const last = new Map();
    const contacts = new Map();
    // The fallback bank has four neighboring pedal recordings per articulation.
    // Advance it too, so a missing pack doesn't reset the picking pattern.
    const pedal = heavy && Object.values(song.patterns || {}).some(b => b?.performance?.v === 1);
    const order = [0,1,2,0,3,1,0,2,3,1,2,0,1,3,2,1];
    const count = [];
    // Choose an actual recorded contact before the event crosses the worklet
    // boundary. The hand direction is scored. The sources label dynamics and
    // articulations, not individual upstrokes. The old take/low fields remain
    // available if the optional bank is missing or still loading.
    const turns = new Map(), previous = new Map(), stringState = [];
    function recorded(e, side, muted) {
      const n = e.n;
      if (n < 23 || n > 47 || (e.s && n >= 40)) return;
      const up = e[Symbol.for('interval.ink.upstroke')];
      // Carry direction and a repeatable stroke identity through structured clone.
      if (api.physicalStrings && !e.s && (pocket || song.trackV2Id === 'v2:thrash-80s') && n - e.fr >= 35 && n - e.fr <= 40)
        e.wire = 2 * (1 + Math.round(e.t * 10000)) + +!!up;
      const light = e.v < (up ? .82 : .66);
      const hand = 8 * side + e.s;
      const key = hand * 256 + n * 2 + +muted;
      const step = turns.get(key) || 0;
      turns.set(key, step + 1);
      const pick = order[(step + side * 5) % order.length];
      const last = previous.get(key);
      const choose = (ids, i) => ids[i] === last ? ids[(i + 1) % ids.length] : ids[i];
      let id;
      // Keep the F#-string recordings above the drop-E root, including
      // the fifth of a low power chord. Never double one take at two pitches.
      if (!muted && n >= 30 && n <= 32) {
        if (e.s) e.low = n + side + 2 * (step % 2);
        return;
      }
      if (n <= 29) {
        // Two longer and two short drop-E hits per side.
        const a = (muted ? 2 : 0) + side;
        id = choose(['eight-' + a, 'eight-' + (a + 4)], +(muted ? e.mute < .85 : light));
      } else if (!muted) {
        const string = n < 39 ? 'C2_s1' : n <= 40 ? 'E2_s1' : n < 44 ? 'F2_s1' : 'A2_s2';
        const prefix = string + (light ? '_soft_0' : '_0');
        id = choose([prefix + (1 + side), prefix + (3 + side)], pick % 2);
      } else {
        // Keep one instrument family and one pickup on each side of a riff.
        // Prefer the nearest measured position on accents. On a return use a
        // different finger position without changing pitch or switching hands.
        const lane = side ? 'neck-' : 'bridge-';
        let ids = [];
        if (n === 40) {
          const prefix = 'grip-E2_s1_';
          for (const softer of [light, !light]) {
            const layer = prefix + (softer ? 'soft_0' : '0');
            ids.push(layer + (1 + side), layer + (3 + side));
          }
        } else {
          const choices = n < 39 ? [30,32,34,36,38].map(m => m + side) : [40,41,42,43,45,47];
          ids = choices.filter(m => Math.abs(m - n) <= (n < 39 ? 5 : 3))
            .sort((a,b) => Math.abs(a - n) - Math.abs(b - n))
            .map(m => n < 39 ? 'low-' + m : lane + 'muted-' + (m - 40));
          if (n >= 39 && n <= 45 && e.mute <= .76 && unit <= .14 && e.v > .78)
            ids.unshift(lane + 'staccato-' + (n < 42 ? 0 : 3));
        }
        const accent = !up && (e.v > .87 || pocket && e.mute < .8);
        id = choose(ids, accent && pick !== 3 ? 0 : pick % ids.length);
      }
      // The pick crosses an already vibrating string differently from the
      // first strike after a rest. Plan per hand/string, in seconds. Keep
      // the score repeatable across seeks and sample rates.
      const prior = stringState[hand];
      const dt = prior ? e.t - prior.t : Infinity;
      const follow = dt > 0 ? Math.max(0, 1 - dt / .20) : 0;
      const index = prior ? prior.i + 1 : 0;
      stringState[hand] = { t:e.t, i:index };
      if (muted) {
        const pressure = Math.min(1, (e.mute - .7) / .25);
        // A low B takes 16 ms per cycle. The DI is already palm-muted.
        // Leave three to four cycles on a fresh accent, less on a rebound.
        const low = pocket && n < 40;
        const weight = low ? (1 - .56 * pressure) * (1 - .65 * follow) : 0;
        const force = e.v * (up ? .70 : 1) * (1 - .54 * follow);
        const contact = (index * 5 + Math.floor(index / 7) * 2 + side * 3) % 8;
        e.touch = {
          id:(side ? 'neck-pick-' : 'bridge-pick-') + contact,
          gain:.030 + .18 * force,
          body:(n === 40 ? .025 : .08) + .11 * pressure + .05 * follow + (side ? .035 : 0) - .28 * weight,
          edge:.14 + .25 * force,
          decay:.032 - .014 * pressure,
          hold:.013 + .023 * (1 - pressure) - .005 * follow + .041 * weight,
          tail:1 - .14 * pressure - .08 * follow + .54 * weight,
        };
      }
      previous.set(key, id);
      e.stroke = id;
    }
    function take(e) {
      if (!heavy || e.fr == null || e.s > 3 || e.fr < 0 || e.fr > 13) return;
      const side = +(e.inst === 'gtr2'), f = e.fr, muted = e.mute >= .7;
      recorded(e, side, muted);
      const key = side * 8 + e.s * 2 + +muted;
      if (pedal && !f && !e.s) {
        const index = count[key] || 0;
        count[key] = index + 1;
        const pick = order[index % order.length];
        e.take = side ? 3 - pick : pick;
        last.set(key,e.take);
        if (e.n >= 30 && e.n <= 39 && !(muted && e.mute > .80 && side === +(e.mute > .88)))
          e.low = Math.max(30, Math.min(36, e.n - 1)) + e.take;
        return;
      }
      // Nearest even/odd neighbours at the nut. Above it the second
      // guitar always takes the upper pair. Never repeat a contact.
      const a = f === 0 ? side : f + side;
      const b = f === 0 ? side + 2 : a + (side ? 1 : -1);
      const prev = last.get(key);
      e.take = prev === a ? b : prev === b ? a : e.v >= .68 ? a : b;
      last.set(key, e.take);
      // Keep the actual palm recording on one side of tight doubles.
      // The other side plays a damped low-string take. Swap hands on the
      // answer. Open notes use separate low-string contacts on both sides.
      if (e.s !== 0 || e.n < 30 || e.n > 39) return;
      if (muted && e.mute > .80 && side === +(e.mute > .88)) return;
      const base = Math.max(30, Math.min(36, e.n - 1));
      const near = base + (e.n - base < 2 ? 1 - side : 2 + side);
      const other = base + (e.n - base < 2 ? 2 + side : 1 - side);
      e.low = contacts.get(key) === near ? other : near;
      contacts.set(key, e.low);
    }

    // Factory rhythm pair in B standard (B1) to E, following transposition.
    // Keep the player's explicit lower or non-standard tuning intact.
    function tuning(strings, tonic) {
      if (!heavy || !pocket || strings.join() !== '40,45,50,55,59,64' || band.gtr.part !== 'chug') return;
      const base = Math.min(40, 35 + (tonic + 1) % 12);
      return strings.map(n => n + base - 40);
    }
    // Two replies over the tonic. Keep edited changes and beats intact.
    function reply(bar, pat, st) {
      if (!pocket || bar.sec.beat !== 'riff' || bar.bi % 4 || bar.segs.length !== 1 ||
          bar.segs[0].root !== 0 || pat !== 'X..x.xX..xx..X..') return 0;
      if (st === 6) return bar.bi ? 5 : 3;
      if (st === 13) return bar.bi ? 3 : song.key.mode === 'phrygian' ? 1 : 2;
      return 0;
    }
    // Let the bass hold under the second pick without dropping an
    // accent or carrying across a change of chord.
    function bassHits(roles, pat, bar) {
      if (bar?.sec?.beat === 'sevens') {
        // The foot can ghost the middle stroke while the bass holds.
        for (let i = 0; i < roles.length; i++) if (pat[i] === 'g') roles[i] = '.';
        return;
      }
      if (pickBass && pat.length === 16) for (let i = 1; i < roles.length; i++) {
        if (pat[i] === 'x' && pat[i - 1] === 'x' && i !== 8 && roles[i - 1] === 'R') roles[i] = '.';
      }
    }
    const register = n => pickBass ? 23 + (n + 1) % 12 : n;
    // A fallback P/R grid still works in older players. Use the pitched
    // figure only on its original changes and unedited hand lanes.
    function readFigure(bar) {
      if (song.meter && song.meter !== '4/4') return;
      const beat = song.patterns?.[bar.sec.beat];
      if (!beat?.score || !groups(beat, bar, song.style, song.key.mode)) return;
      const i = bar.bi % beat.bars, row = beat.score[i], root = bar.segs[0];
      if (!row || bar.segs.length !== 1 || row.root !== root.root || root.q !== '5' ||
          root.bass != null || typeof row.g !== 'string' || typeof row.b !== 'string' ||
          !/^[Xp1-7.-]{16}$/.test(row.g) || !/^[R.-]{16}$/.test(row.b) ||
          row.g.replace(/-/g,'.').replace(/[Xp1-7]/g,'P') !== beat.hands?.chug?.[i] ||
          (!pocket && row.b.replace(/-/g,'.') !== beat.hands?.bass?.[i])) return;
      const scale = MODE_STEPS[song.key.mode];
      const seven = pocket && bar.sec.beat === 'sevens';
      return Array.from(row.g, (note, st) => {
        const degree = scale?.[Number(note) - 1] ?? root.root;
        const length = line => 1 + line.slice(st + 1).match(/^-*/)[0].length;
        const kick = seven && beat.lanes?.K?.s?.[i*16+st];
        return {note, pc:mod12(tonic + degree), g:length(row.g), b:length(row.b),
          kick, lift:seven && root.root>=8 && note==='X'};
      });
    }
    let cachedBar, notes;
    function figure(bar, st, rhythm) {
      if (bar !== cachedBar) {
        notes = readFigure(bar);
        cachedBar = bar;
      }
      if (notes && pocket) {
        const beat = song.patterns[bar.sec.beat];
        if (rhythm.replace(/[^.]/g,'P') !== beat.hands.chug[bar.bi % beat.bars]) return;
      }
      return notes?.[st];
    }

    function playFigure(fig, who, st, t, strings, v, pluck, damp) {
      const high = fig.lift && who === 'gtr2';
      const chord = fig.note === 'X' && !high;
      // Pick each group down, up, down even as it crosses a barline.
      const up = fig.kick ? fig.kick === 'g' : !!(st % 2);
      // Prefer the lowest string for the pedal and the next string for
      // higher positions. Compute each fret from the player's tuning.
      const s = high ? 3 : mod12(fig.pc - strings[0]) > 7 ? 1 : 0;
      const fret = mod12(fig.pc - strings[s]);
      const fifth = strings[s] + fret + 7 - strings[s + 1];
      const pair = chord && fifth >= 0 && fifth <= 13;
      const force = v * (high ? .91 : chord ? 1.19 : fig.kick === 'g' ? .78 :
        fig.kick === 'X' ? 1.29 : fig.kick === 'x' ? 1.13 : up ? .91 : st % 4 ? 1.03 : 1.12);
      const pressure = fig.kick === 'X' ? .746 : fig.kick === 'g' ? .921 : fig.kick === 'x' ? .81 : up ? .9 : .81;
      const palm = chord || high || (fig.g > 1 && fig.note !== 'p') ? 0 : fig.note === '1' || fig.note === 'p' ?
        pressure + (who === 'gtr2' ? .014 : -.014) : .72;
      for (let j = 0; j < strings.length; j++) damp(t - .006, j, true);
      pluck(t, s, fret, force, palm, null, 0, up);
      if (pair) pluck(t + (who === 'gtr2' ? .004 : .0025), s + 1, fifth, force * .82);
      const end = t + fig.g * unit - Math.min(unit * .26, .018);
      const quick = !chord || fig.g < 5;
      damp(end, s, quick);
      if (pair) damp(end + .002, s + 1, quick);
    }
    // The bass holds its own recorded colour through a written sustain
    // and the final chord. Preserve room for the retuned release.
    function bassBank(on, seconds) {
      if (heavy && band.bass.voice === 'pick' && on.n >= 23 && on.n <= 34 && seconds < 3.15) on.low = true;
      return on;
    }
    function bass(on, off, kicks, st, bar) {
      if (on.art !== 'pluck') return;
      const fig = figure(bar, st, kicks);
      if (fig && fig.note !== '-' && fig.note !== '.') on.n = off.n = 24 + fig.pc;
      if (fig) off.t = on.t + fig.b * unit - Math.min(.022, unit * .25);
      if (pickBass) on.n = off.n = register(on.n + reply(bar, kicks, st));
      bassBank(on, off.t - on.t);
      if (!pickBass || fig) return;
      if (!pocket || !bar.sec.beat || ['ambient','chorus','end'].includes(bar.sec.beat)) return;
      const strong = kicks[st] === 'X', space = off.t - on.t;
      // Tie the light pair to one attack, then clear space for the downbeat.
      const tie = kicks[st + 1] === 'x' && kicks[st] === 'x';
      const gap = bar.sec.beat === 'breakdown' ? 2.35 : strong ? 3.7 : tie ? 2.65 : 1.85;
      off.t = on.t + Math.min(unit * gap, space * (tie ? .92 : strong ? .87 : .73));
      // Keep the picked body on the middle dynamic, save the hardest layers for isolated accents.
      on.v = Math.min(.89, .42 + .45 * on.v + (strong ? .074 : kicks[st - 1] === 'x' ? -.08 : 0));
    }

    // Play the actual kick lane, including the spaces. A brush is a
    // softer second string in the same stroke. Stop both before a rest.
    function stroke(who, bar, pat, st, t, frets, v, pluck, damp, full, strings) {
      if (!heavy || song.style === 'thall') return false;
      const fig = figure(bar, st, pat);
      if (fig && fig.note !== '.' && fig.note !== '-') {
        playFigure(fig, who, st, t, strings, v, pluck, damp);
        return true;
      }
      const written = pocket && bar.sec.beat;
      const strong = written ? pat[st] === 'X' : st % 4 === 0;
      const lift = reply(bar, pat, st);
      const quick = pat[st + 1] && pat[st + 1] !== '.';
      const back = st > 0 && pat[st - 1] !== '.';
      const root = frets.findIndex(f => f >= 0);
      if (root < 0) return false;
      const right = who === 'gtr2';
      const answer = written && strong && !quick && (st > 0 || ['hit','end'].includes(bar.sec.beat));
      const wide = answer && bar.sec.beat === 'end';
      const both = full && !lift && frets[root + 1] >= 0 && (strong || (!back && !quick && !right && st % 4 === 2));
      const phase = (bar.bi * 3 + st + +right * 2) % 5;
      const pressure = answer ? 0 : (quick ? .915 : back ? .847 : strong ? .73 : .795) + .009 * (phase - 2);
      const attack = Math.min(1, v * (strong ? 1.09 : back ? .84 : quick ? .96 : 1) * (.96 + phase * .018));
      for (let s = 0; s < 6; s++) if (s !== root && !(both && s === root + 1)) damp(t - .005, s, true);
      pluck(t, root, frets[root] + lift, attack, pressure);
      if (both) pluck(t + (right ? .004 : .0025), root + 1, frets[root + 1],
        attack * (answer ? .84 : strong ? .68 : .4), pressure);
      if (answer && !wide) {
        const tail = pat.slice(st + 1).search(/[^.]/);
        const slots = tail < 0 ? pat.length - st : tail + 1;
        const hold = bar.sec.beat === 'breakdown' ? 1.9 : st === 8 ? 2.5 : lift ? 3.75 : 3.2;
        const cut = t + unit * Math.min(hold, slots - .47);
        damp(cut, root, true);
        if (both) damp(cut + .002, root + 1, true);
      }
      return true;
    }
    return { take, tuning, pocket, register, bassHits, bass, bassBank, stroke };
  }

  // An optional string part follows its beat through section loops and
  // export. Numbers index the sounding strings of the current grip.
  function writtenPart(beat, name, bar, steps) {
    const rows = beat?.hands?.[name];
    if (!Array.isArray(rows) || !rows.length || (steps !== 16 && steps !== 12)) return;
    const row = rows[bar % rows.length];
    if (typeof row !== 'string' || row.length !== steps) return;
    const valid = name === 'bass' ? /^[R5g.]+$/ : name === 'arp' ? /^[ba1-6.]+$/ :
      name === 'chug' || name === 'power' ? /^[PA.]{16}$/ : name === 'keys' ? /^[CDU.]+$/ :
      name === 'strum' || name === 'funk' ? /^[DdUuCm.]{16}$/ : null;
    if (valid?.test(row)) return row;
  }

  const api = {
    // Sound lab only. Never persisted with a song or inferred from an amp or quality tier.
    physicalStrings: false,
    writtenPart, performBar, segmentContext,
    heavyHands,
    jamResponse, planJamLoops,
    version: '2.8.0',
    EnergyConductor,
    ENERGY_ARCS,
    HabitTracker,
    generateRemediationDrill,
    reharmonizeProgression,
    guideToneThreads,
    MotifOracle,
    applyInstrumentErgonomics,
    coachFeedback,
    analyzeProgression,
    solveKeysVoicings,
    solveBassLine,
    solveGuitarGrips,
    electricGuitar,
    rhythmSection:sectionPlayers(rhythmSection,trioFeel),
    shapeSegments,
    rememberPhrases,
    planPianoExpression,
    conversationChart, answerCell, phraseReply,
    themeMemory,
    playEnsemble,
    pianoLine,
    playPiano,
    voiceLeadingCost,
    planPhraseExpression,
    CoupledPocketClock,
    adaptMomentToMeter,
    createPinkNoise,
    rigForStyle,
    explainBar,
    partnerHarmonicCue,
    onTelemetry,
    emitTelemetry,
    get lastTelemetry() { return _lastTelemetry; },
    POCKET_PROFILES,
    STYLE_RIG_MAP,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.IntervalBrain = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
