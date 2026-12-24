/* Interval · Chords (Library › Chords) · chords v1, 29 Nov 2026
   Every grip for every chord, worked out for the instrument and tuning in the player's hands, so nothing crosses
   between instruments. Families:
     open    curated first-position grips per instrument, carried to any tuning that keeps their intervals
     full    CAGED and barre shapes wherever the strings run like a standard guitar's; elsewhere, found by search
     triad   three notes on three neighbouring strings: every inversion, every string set
     drop2   four notes on four neighbouring strings (close voicing, second voice from the top dropped an octave)
     drop3   four notes, a string skipped under the top three (third voice from the top dropped an octave)
     shell   root, third and seventh: the notes that name the chord
     power   root and fifth
     arp     bass: the chord laid out a string at a time (root, fifth, seventh, tenth)
     double  bass: two-note grips (root and tenth, root and seventh)
   Charts are the app's own (window.FWChart.svg in a figure.fw-chart), so the lit paper prints, lights and plays
   them, and the root uses the neck's diamond. Loaded on demand by iv-chords-hook (index.html). */
(function (root) {
  'use strict';
  const mod = (a, n) => ((a % n) + n) % n;
  const LETTERS = 'CDEFGAB', NAT = [0, 2, 4, 5, 7, 9, 11];
  const ACC = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };
  const ASC = { '-2': 'bb', '-1': 'b', '0': '', '1': '#', '2': '##' };

  // ================================================================ qualities
  const SEMI = { '1': 0, '♭9': 1, '2': 2, '9': 2, '♯9': 3, '♭3': 3, '3': 4, '4': 5, '11': 5, '♭5': 6, '5': 7, '♯5': 8, '6': 9, '13': 9, '𝄫7': 9, '♭7': 10, '7': 11 };
  const STEPS = { 1: 0, 2: 1, 9: 1, 3: 2, 4: 3, 11: 3, 5: 4, 6: 5, 13: 5, 7: 6 };
  const stepOf = (d) => STEPS[d.replace(/[♭♯𝄫]/g, '')];
  const Q = (id, sfx, name, deg, req, grp, alias, core) => ({ id, sfx, name, deg, req, grp, alias: alias || [], core: core || null });
  const QUALS = [
    Q('', '', 'major', ['1', '3', '5'], ['1', '3'], 'Triads', ['M', 'maj', 'major']),
    Q('m', 'm', 'minor', ['1', '♭3', '5'], ['1', '♭3'], 'Triads', ['min', 'mi', '-', 'minor']),
    Q('5', '5', 'power chord', ['1', '5'], ['1', '5'], 'Triads', ['(no3)', 'power']),
    Q('dim', 'dim', 'diminished', ['1', '♭3', '♭5'], ['1', '♭3', '♭5'], 'Triads', ['°', 'o', 'mb5', 'm♭5']),
    Q('aug', 'aug', 'augmented', ['1', '3', '♯5'], ['1', '3', '♯5'], 'Triads', ['+', '#5', '♯5', '(#5)']),
    Q('sus2', 'sus2', 'suspended second', ['1', '2', '5'], ['1', '2'], 'Suspended', ['2']),
    Q('sus4', 'sus4', 'suspended fourth', ['1', '4', '5'], ['1', '4'], 'Suspended', ['sus', '4']),
    Q('7sus4', '7sus4', 'seventh, suspended fourth', ['1', '4', '5', '♭7'], ['1', '4', '♭7'], 'Suspended', ['7sus']),
    Q('7', '7', 'dominant seventh', ['1', '3', '5', '♭7'], ['1', '3', '♭7'], 'Sevenths', ['dom7', 'dom']),
    Q('maj7', 'maj7', 'major seventh', ['1', '3', '5', '7'], ['1', '3', '7'], 'Sevenths', ['M7', 'Δ', 'Δ7', 'ma7', 'j7', 'maj']),
    Q('m7', 'm7', 'minor seventh', ['1', '♭3', '5', '♭7'], ['1', '♭3', '♭7'], 'Sevenths', ['min7', '-7', 'mi7']),
    Q('m7b5', 'm7♭5', 'half-diminished seventh', ['1', '♭3', '♭5', '♭7'], ['1', '♭3', '♭5', '♭7'], 'Sevenths', ['ø', 'ø7', '-7b5', 'min7b5', 'm7(b5)']),
    Q('dim7', 'dim7', 'diminished seventh', ['1', '♭3', '♭5', '𝄫7'], ['1', '♭3', '♭5', '𝄫7'], 'Sevenths', ['°7', 'o7']),
    Q('mmaj7', 'm(maj7)', 'minor major seventh', ['1', '♭3', '5', '7'], ['1', '♭3', '7'], 'Sevenths', ['mMaj7', 'mM7', 'mmaj7', '-maj7', 'minmaj7', 'm(M7)']),
    Q('7#5', '7♯5', 'augmented seventh', ['1', '3', '♯5', '♭7'], ['1', '3', '♯5', '♭7'], 'Sevenths', ['aug7', '+7', '7(#5)', '7+']),
    Q('6', '6', 'major sixth', ['1', '3', '5', '6'], ['1', '3', '6'], 'Sixths', ['maj6', 'M6']),
    Q('m6', 'm6', 'minor sixth', ['1', '♭3', '5', '6'], ['1', '♭3', '6'], 'Sixths', ['min6', '-6']),
    Q('add9', 'add9', 'added ninth', ['1', '3', '5', '9'], ['1', '3', '9'], 'Added notes', ['add2']),
    Q('madd9', 'm(add9)', 'minor, added ninth', ['1', '♭3', '5', '9'], ['1', '♭3', '9'], 'Added notes', ['m(add9)', 'madd2', '-add9', 'minadd9']),
    Q('6/9', '6/9', 'six-nine', ['1', '3', '5', '6', '9'], ['1', '3', '6', '9'], 'Added notes', ['69', '6add9'], ['1', '3', '6', '9']),
    Q('9', '9', 'dominant ninth', ['1', '3', '5', '♭7', '9'], ['1', '3', '♭7', '9'], 'Extended', null, ['1', '3', '♭7', '9']),
    Q('maj9', 'maj9', 'major ninth', ['1', '3', '5', '7', '9'], ['1', '3', '7', '9'], 'Extended', ['M9', 'Δ9', 'ma9'], ['1', '3', '7', '9']),
    Q('m9', 'm9', 'minor ninth', ['1', '♭3', '5', '♭7', '9'], ['1', '♭3', '♭7', '9'], 'Extended', ['min9', '-9', 'mi9'], ['1', '♭3', '♭7', '9']),
    Q('11', '11', 'eleventh', ['1', '5', '♭7', '9', '11'], ['1', '♭7', '11'], 'Extended', ['9sus4', '9sus'], ['1', '♭7', '9', '11']),
    Q('m11', 'm11', 'minor eleventh', ['1', '♭3', '5', '♭7', '9', '11'], ['1', '♭3', '♭7', '11'], 'Extended', ['min11', '-11'], ['1', '♭3', '♭7', '11']),
    Q('13', '13', 'dominant thirteenth', ['1', '3', '5', '♭7', '9', '13'], ['1', '3', '♭7', '13'], 'Extended', null, ['1', '3', '♭7', '13']),
    Q('7b9', '7♭9', 'seventh, flat nine', ['1', '3', '5', '♭7', '♭9'], ['1', '3', '♭7', '♭9'], 'Altered', ['7(b9)', '7-9'], ['1', '3', '♭7', '♭9']),
    Q('7#9', '7♯9', 'seventh, sharp nine', ['1', '3', '5', '♭7', '♯9'], ['1', '3', '♭7', '♯9'], 'Altered', ['7(#9)', '7+9'], ['1', '3', '♭7', '♯9']),
  ];
  const asciiSfx = (s) => s.replace(/♭/g, 'b').replace(/♯/g, '#');
  for (const q of QUALS) {
    q.semis = q.deg.map((d) => SEMI[d]);
    q.reqS = q.req.map((d) => SEMI[d]);
    q.ascii = asciiSfx(q.sfx);
    q.minor = q.deg.includes('♭3');
    const c4 = q.core || (q.deg.length === 4 ? q.deg : null);
    q.c4 = c4 ? c4.map((d) => SEMI[d]) : null;
    q.c3 = q.deg.length === 3 ? q.semis : null;
    // a shell names the chord with root, third and seventh (or sixth); the sus fourth stands in for the third
    const third = q.deg.find((d) => d === '3' || d === '♭3') || (q.id === '7sus4' ? '4' : null);
    const sev = q.deg.find((d) => d === '7' || d === '♭7' || d === '6' || d === '13') || null;
    q.shell = third && sev && !/b5|dim|#5|aug/.test(q.id) && q.deg.length <= 4 ? [SEMI[third], SEMI[sev]] : null;
  }
  const QBY = new Map(QUALS.map((q) => [q.id, q]));
  const LOOK = new Map();
  for (const q of QUALS) for (const k of [q.id, q.sfx, q.ascii, ...q.alias]) if (!LOOK.has(k)) LOOK.set(k, q);
  const LOWER = new Map();
  for (const q of QUALS) for (const k of [q.ascii, ...q.alias]) if (k.length >= 3 && !LOWER.has(k.toLowerCase())) LOWER.set(k.toLowerCase(), q);

  // ================================================================ names and spelling
  const accOf = (a) => (!a ? 0 : a === '#' ? 1 : a === 'b' ? -1 : a === '##' ? 2 : -2);
  const note = (letter, acc) => ({ letter, acc, pc: mod(NAT[letter] + acc, 12) });
  const nm = (n, ascii) => LETTERS[n.letter] + (ascii ? ASC : ACC)[n.acc];
  const _IVP = (root && root.IntervalPitch) || null;
  const ROOT_MAJ = _IVP ? _IVP.ROOT_MAJ : ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const ROOT_MIN = _IVP ? _IVP.ROOT_MIN : ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  const parseNote = (s) => { const m = /^([A-Ga-g])(##|bb|#|b)?$/.exec(s); return m ? note(LETTERS.indexOf(m[1].toUpperCase()), accOf(m[2])) : null; };
  const rootFor = (pc, q) => parseNote((q && q.minor ? ROOT_MIN : ROOT_MAJ)[mod(pc, 12)]);

  function parse(text) {
    const s = String(text || '').trim().replace(/\s+/g, '').replace(/♯/g, '#').replace(/♭/g, 'b');
    const m = /^([A-Ga-g])(##|bb|#|b)?(.*)$/.exec(s);
    if (!m) return null;
    let rest = m[3], bass = null;
    const sl = /^(.*)\/([A-Ga-g])(##|bb|#|b)?$/.exec(rest);
    if (sl && rest !== '6/9') { rest = sl[1]; bass = note(LETTERS.indexOf(sl[2].toUpperCase()), accOf(sl[3])); }
    const q = LOOK.has(rest) ? LOOK.get(rest) : LOWER.get(rest.toLowerCase());
    if (!q) return null;
    const r = note(LETTERS.indexOf(m[1].toUpperCase()), accOf(m[2]));
    return make(r, q, bass);
  }
  function make(r, q, bass) {
    if (typeof q === 'string') q = QBY.get(q);
    if (bass && bass.pc === r.pc) bass = null;
    const tones = q.deg.map((d) => { const L = (r.letter + stepOf(d)) % 7, pc = mod(r.pc + SEMI[d], 12); let a = pc - NAT[L]; if (a > 6) a -= 12; if (a < -6) a += 12; return { deg: d, semi: SEMI[d], pc, n: note(L, a) }; });
    const c = { root: r, q, bass, tones, pcs: new Set(q.semis.map((x) => mod(r.pc + x, 12))) };
    c.sym = nm(r) + q.sfx + (bass ? '/' + nm(bass) : '');
    c.ascii = nm(r, true) + q.ascii + (bass ? '/' + nm(bass, true) : '');
    c.name = `${nm(r)} ${q.name}` + (bass ? ` over ${nm(bass)}` : '');
    c.href = '#/library/chords/' + encodeURIComponent(c.ascii);
    return c;
  }
  const degOf = (c, semi) => { const t = c.tones.find((x) => x.semi === semi); if (t) return t.deg; return { 0: '1', 1: '♭9', 2: '9', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♯5', 9: '6', 10: '♭7', 11: '7' }[semi]; };
  const toneLab = (c, semi) => { const d = degOf(c, semi); return d === '1' ? 'R' : d; };

  // ================================================================ the instrument in hand
  function inst(I) {
    if (I && I.rising) return I;
    if (!I) { const R = root.IntervalInstruments; I = R ? R.current() : null; }
    if (!I) return null;
    const midi = I.midi.slice(), starts = I.starts.slice(), n = I.strings;
    const open = I.open ? I.open.slice() : midi.map((m, s) => m + starts[s]);
    const rising = (ss) => ss.every((s, k) => starts[s] === 0 && (k === 0 || midi[s] > midi[ss[k - 1]]));
    return { family: I.family, id: I.id, n, midi, starts, open, frets: I.frets, reentrant: !!I.reentrant, std6: !!I.std6, tuning: I.tuning, key: (I.tuning && I.tuning.id) || I.id, rising, name: I.instrument ? I.instrument.name : I.id };
  }
  const pitchAt = (I, s, f) => (f === 0 ? I.open[s] : I.midi[s] + f);
  const okFret = (I, s, f) => f === 0 || (f >= Math.max(1, I.starts[s]) && f <= I.frets);
  const num = (I, s) => I.n - s;      // string numbers count from the highest string, as players do

  // ================================================================ a grip, checked
  const LO_MAX = 12;   // shapes repeat every twelve frets; past the twelfth the same grip sits an octave up
  // fingers: one per fret above the barre, or from the index on the lowest fret; notes sharing a fret take the next finger, high string last
  function fingersFor(frets, lo, barre) {
    const f = frets.map(() => 0), rest = [];
    frets.forEach((x, s) => { if (x === null || x === 0) return; if (barre && x === barre.fret && s >= barre.from && s <= barre.to) f[s] = 1; else rest.push(s); });
    const ref = barre ? barre.fret : lo;
    rest.sort((a, b) => frets[a] - frets[b] || a - b);
    let next = barre ? 2 : 1;
    rest.forEach((s, i) => { const left = rest.length - i - 1; next = Math.min(Math.max(next, 1 + (frets[s] - ref)), 4 - left); f[s] = Math.max(1, Math.min(4, next)); next++; });
    return f;
  }
  function grip(I, c, frets, o = {}) {
    const n = I.n;
    if (frets.length !== n || frets.every((x) => x === null)) return null;
    for (let s = 0; s < n; s++) if (frets[s] !== null && !okFret(I, s, frets[s])) return null;
    const midis = frets.map((f, s) => (f === null ? null : pitchAt(I, s, f)));
    const sounding = midis.filter((m) => m !== null);
    if (sounding.length < (o.min || 2)) return null;
    const pcs = new Set(sounding.map((m) => mod(m, 12)));
    const bassM = Math.min(...sounding), bassPc = mod(bassM, 12);
    // every note belongs to the chord (a slash chord's bass may be a guest); every required tone sounds
    for (const p of pcs) if (!c.pcs.has(p) && !(c.bass && p === c.bass.pc && p === bassPc)) return null;
    const need = o.need || c.q.reqS;
    for (const x of need) if (!pcs.has(mod(c.root.pc + x, 12))) return null;
    if (c.bass && bassPc !== c.bass.pc) return null;
    const fr = frets.map((f, s) => (f !== null && f > 0 && !(I.starts[s] > 0 && f === 0) ? f : null)).filter((f) => f !== null);
    const lo = fr.length ? Math.min(...fr) : 0, hi = fr.length ? Math.max(...fr) : 0;
    if (lo > LO_MAX) return null;
    const span = hi - lo;
    if (span > 4) return null;
    let fingers = o.fingers ? o.fingers.slice() : null, barre = null;
    if (fingers) {
      fingers = fingers.map((g, s) => (frets[s] === null || frets[s] === 0 ? 0 : g));
      // a shape moved to the nut loses its barre: the fingers that are left close up toward the index.
      // An open grip keeps the fingers its table names (ukulele C is finger 3, guitar A7 is 2 and 3).
      const used = fingers.filter((g) => typeof g === 'number' && g > 0);
      if (o.fam !== 'open' && used.length && !used.includes(1)) { const d = Math.min(...used) - 1; fingers = fingers.map((g) => (typeof g === 'number' && g > 0 ? g - d : g)); }
      const ones = frets.map((x, s) => (fingers[s] === 1 && x > 0 ? s : -1)).filter((s) => s >= 0);
      if (ones.length >= 2 && ones.every((s) => frets[s] === frets[ones[0]])) barre = { fret: frets[ones[0]], from: ones[0], to: ones[ones.length - 1] };
    } else {
      const fretted = frets.map((x, s) => (x !== null && x > 0 ? s : -1)).filter((s) => s >= 0);
      if (fretted.length > 4) {
        const at = fretted.filter((s) => frets[s] === lo);
        if (at.length < 2) return null;
        const b = { fret: lo, from: at[0], to: at[at.length - 1] };
        for (let s = b.from; s <= b.to; s++) if (frets[s] === 0) return null;   // an open string cannot ring under a barre
        if (fretted.length - at.length + 1 > 4) return null;
        barre = b;
      }
      fingers = fingersFor(frets, lo, barre);
    }
    const base = hi <= 4 ? 1 : lo, rows = Math.max(4, hi - base + 1);
    const tones = midis.map((m) => (m === null ? null : toneLab(c, mod(m - c.root.pc, 12))));
    const bassSemi = mod(bassPc - c.root.pc, 12);
    const g = { fam: o.fam, frets, fingers, barre, base, rows, midis, tones, lo, hi, span, bass: degOf(c, bassSemi), bassSemi, label: o.label || '', group: o.group || '', shape: o.shape || null, k: frets.map((f) => (f === null ? 'x' : f)).join('.'), common: !!o.common };
    g.authored = !!o.fingers;
    g.stretch = span >= 4;
    g.open = frets.some((f, s) => f === 0);
    return g;
  }
  // how the bass note names the voicing
  function invName(c, g) {
    const d = g.bass;
    if (d === '1') return 'Root position';
    if (d === '3' || d === '♭3' || (c.q.id.startsWith('sus') && (d === '2' || d === '4')) || (c.q.id === '7sus4' && d === '4')) return '1st inversion';
    if (d === '5' || d === '♭5' || d === '♯5') return '2nd inversion';
    if (d === '♭7' || d === '7' || d === '𝄫7' || ((c.q.id === '6' || c.q.id === 'm6') && d === '6')) return '3rd inversion';
    return `${d} in the bass`;
  }
  const posText = (g) => (g.base > 1 ? `fret ${g.base}` : g.open ? 'with open strings' : g.lo <= 1 ? 'first position' : `fret ${g.lo}`);

  // ================================================================ curated open grips
  // [frets low → high, fingers]; null = not played. Kept to what teachers actually teach. A third entry is the other
  // fingering they teach, for a change that lifts or adds one finger (Em to Em7); a chart picks between the two.
  const GTR_REF = [40, 45, 50, 55, 59, 64];
  const GTR_OPEN = {
    C: [[null, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]], D: [[null, null, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2]],
    E: [[0, 2, 2, 1, 0, 0], [0, 2, 3, 1, 0, 0]], F: [[null, null, 3, 2, 1, 1], [0, 0, 3, 2, 1, 1]],
    G: [[3, 2, 0, 0, 0, 3], [2, 1, 0, 0, 0, 3]], A: [[null, 0, 2, 2, 2, 0], [0, 0, 1, 2, 3, 0]],
    Am: [[null, 0, 2, 2, 1, 0], [0, 0, 2, 3, 1, 0]], Dm: [[null, null, 0, 2, 3, 1], [0, 0, 0, 2, 3, 1]],
    Em: [[0, 2, 2, 0, 0, 0], [0, 1, 2, 0, 0, 0], [0, 2, 3, 0, 0, 0]],
    C7: [[null, 3, 2, 3, 1, 0], [0, 3, 2, 4, 1, 0]], D7: [[null, null, 0, 2, 1, 2], [0, 0, 0, 2, 1, 3]],
    E7: [[0, 2, 0, 1, 0, 0], [0, 2, 0, 1, 0, 0]], G7: [[3, 2, 0, 0, 0, 1], [3, 2, 0, 0, 0, 1]],
    A7: [[null, 0, 2, 0, 2, 0], [0, 0, 2, 0, 3, 0], [0, 0, 1, 0, 3, 0]], B7: [[null, 2, 1, 2, 0, 2], [0, 2, 1, 3, 0, 4]],
    Cmaj7: [[null, 3, 2, 0, 0, 0], [0, 3, 2, 0, 0, 0]], Dmaj7: [[null, null, 0, 2, 2, 2], [0, 0, 0, 1, 1, 1]],
    Emaj7: [[0, 2, 1, 1, 0, 0], [0, 3, 1, 2, 0, 0]], Fmaj7: [[null, null, 3, 2, 1, 0], [0, 0, 3, 2, 1, 0]],
    Gmaj7: [[3, 2, 0, 0, 0, 2], [3, 2, 0, 0, 0, 1]], Amaj7: [[null, 0, 2, 1, 2, 0], [0, 0, 2, 1, 3, 0]],
    Am7: [[null, 0, 2, 0, 1, 0], [0, 0, 2, 0, 1, 0]], Bm7: [[null, 2, 0, 2, 0, 2], [0, 2, 0, 3, 0, 4]],
    Dm7: [[null, null, 0, 2, 1, 1], [0, 0, 0, 2, 1, 1]], Em7: [[0, 2, 0, 0, 0, 0], [0, 2, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]],
    Asus2: [[null, 0, 2, 2, 0, 0], [0, 0, 1, 2, 0, 0], [0, 0, 2, 3, 0, 0]], Asus4: [[null, 0, 2, 2, 3, 0], [0, 0, 1, 2, 3, 0]],
    Dsus2: [[null, null, 0, 2, 3, 0], [0, 0, 0, 1, 3, 0], [0, 0, 0, 2, 3, 0]], Dsus4: [[null, null, 0, 2, 3, 3], [0, 0, 0, 1, 3, 4]],
    Esus4: [[0, 2, 2, 2, 0, 0], [0, 2, 3, 4, 0, 0]],
    A7sus4: [[null, 0, 2, 0, 3, 0], [0, 0, 2, 0, 3, 0], [0, 0, 1, 0, 3, 0]], E7sus4: [[0, 2, 0, 2, 0, 0], [0, 2, 0, 3, 0, 0]],
    D7sus4: [[null, null, 0, 2, 1, 3], [0, 0, 0, 2, 1, 3]],
    Cadd9: [[null, 3, 2, 0, 3, 0], [0, 2, 1, 0, 3, 0], [0, 3, 2, 0, 4, 0]], Gadd9: [[3, 0, 0, 2, 0, 3], [2, 0, 0, 1, 0, 3]],
    Dadd9: [[null, 5, 4, 2, 3, 0], [0, 4, 3, 1, 2, 0]], Eadd9: [[0, 2, 2, 1, 0, 2], [0, 2, 3, 1, 0, 4]],
    Aadd9: [[null, 0, 2, 4, 2, 0], [0, 0, 1, 4, 2, 0]],
    Emadd9: [[0, 2, 4, 0, 0, 0], [0, 1, 4, 0, 0, 0]], Amadd9: [[null, 0, 2, 4, 1, 0], [0, 0, 2, 4, 1, 0]],
    C6: [[null, 3, 2, 2, 1, 0], [0, 4, 2, 3, 1, 0]], D6: [[null, null, 0, 2, 0, 2], [0, 0, 0, 2, 0, 3], [0, 0, 0, 1, 0, 2]],
    E6: [[0, 2, 2, 1, 2, 0], [0, 2, 3, 1, 4, 0]], G6: [[3, 2, 0, 0, 0, 0], [3, 2, 0, 0, 0, 0], [2, 1, 0, 0, 0, 0]],
    A6: [[null, 0, 2, 2, 2, 2], [0, 0, 1, 1, 1, 1]],
    Am6: [[null, 0, 2, 2, 1, 2], [0, 0, 2, 3, 1, 4]], Dm6: [[null, null, 0, 2, 0, 1], [0, 0, 0, 2, 0, 1]],
    Em6: [[0, 2, 2, 0, 2, 0], [0, 2, 3, 0, 4, 0], [0, 1, 2, 0, 3, 0]],
    E9: [[0, 2, 0, 1, 0, 2], [0, 2, 0, 1, 0, 3]],
    Adim7: [[null, 0, 1, 2, 1, 2], [0, 0, 1, 3, 2, 4]], Ddim7: [[null, null, 0, 1, 0, 1], [0, 0, 0, 1, 0, 2]],
    Edim7: [[0, 1, 2, 0, 2, 0], [0, 1, 2, 0, 3, 0]],
    Am7b5: [[null, 0, 1, 0, 1, 3], [0, 0, 1, 0, 2, 4]], Em7b5: [[0, 1, 2, 0, 3, 0], [0, 1, 2, 0, 4, 0]],
    Caug: [[null, 3, 2, 1, 1, 0], [0, 4, 3, 1, 2, 0]], Eaug: [[0, 3, 2, 1, 1, 0], [0, 4, 3, 1, 2, 0]],
    Ammaj7: [[null, 0, 2, 1, 1, 0], [0, 0, 3, 1, 2, 0]], Emmaj7: [[0, 2, 1, 0, 0, 0], [0, 2, 1, 0, 0, 0]],
    Dmmaj7: [[null, null, 0, 2, 2, 1], [0, 0, 0, 2, 3, 1]],
    E5: [[0, 2, 2, null, null, null], [0, 1, 2, 0, 0, 0]], A5: [[null, 0, 2, 2, null, null], [0, 0, 1, 2, 0, 0]],
    D5: [[null, null, 0, 2, 3, null], [0, 0, 0, 1, 3, 0]],
    'D/F#': [[2, null, 0, 2, 3, 2], ['T', 0, 0, 1, 3, 2]], 'G/B': [[null, 2, 0, 0, 0, 3], [0, 1, 0, 0, 0, 3]],
    'C/G': [[3, 3, 2, 0, 1, 0], [3, 4, 2, 0, 1, 0]], 'C/E': [[0, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]],
    'Am/G': [[3, 0, 2, 2, 1, 0], [4, 0, 2, 3, 1, 0]], 'F/C': [[null, 3, 3, 2, 1, 1], [0, 3, 4, 2, 1, 1]],
    'D/A': [[null, 0, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2]], 'A/C#': [[null, 4, 2, 2, 2, 0], [0, 4, 1, 1, 1, 0]],
  };
  const UKE_REF = [67, 60, 64, 69];
  const UKE_OPEN = {
    C: [[0, 0, 0, 3], [0, 0, 0, 3]], C7: [[0, 0, 0, 1], [0, 0, 0, 1]], Cmaj7: [[0, 0, 0, 2], [0, 0, 0, 2]],
    Cm: [[0, 3, 3, 3], [0, 1, 2, 3]], Cm7: [[3, 3, 3, 3], [1, 1, 1, 1]], C6: [[0, 0, 0, 0], [0, 0, 0, 0]],
    Csus4: [[0, 0, 1, 3], [0, 0, 1, 3]], Csus2: [[0, 2, 3, 3], [0, 1, 2, 3]], Cadd9: [[0, 2, 0, 3], [0, 1, 0, 3]],
    Caug: [[1, 0, 0, 3], [1, 0, 0, 4]], Cdim7: [[2, 3, 2, 3], [1, 3, 2, 4]],
    D: [[2, 2, 2, 0], [1, 2, 3, 0]], D7: [[2, 2, 2, 3], [1, 1, 1, 2]], Dm: [[2, 2, 1, 0], [2, 3, 1, 0]],
    Dm7: [[2, 2, 1, 3], [2, 3, 1, 4]], Dsus4: [[0, 2, 3, 0], [0, 1, 2, 0]],
    E: [[4, 4, 4, 2], [2, 3, 4, 1]], E7: [[1, 2, 0, 2], [1, 2, 0, 3]], Em: [[0, 4, 3, 2], [0, 3, 2, 1]],
    Em7: [[0, 2, 0, 2], [0, 1, 0, 2], [0, 2, 0, 3]],
    F: [[2, 0, 1, 0], [2, 0, 1, 0]], Fmaj7: [[2, 4, 1, 3], [2, 4, 1, 3]], F7: [[2, 3, 1, 0], [2, 3, 1, 0]],
    Fm: [[1, 0, 1, 3], [1, 0, 2, 4]], 'F#m': [[2, 1, 2, 0], [2, 1, 3, 0]],
    G: [[0, 2, 3, 2], [0, 1, 3, 2]], G7: [[0, 2, 1, 2], [0, 2, 1, 3]], Gmaj7: [[0, 2, 2, 2], [0, 1, 2, 3]],
    Gm: [[0, 2, 3, 1], [0, 2, 3, 1]], Gm7: [[0, 2, 1, 1], [0, 2, 1, 1]], Gsus4: [[0, 2, 3, 3], [0, 1, 2, 3]],
    A: [[2, 1, 0, 0], [2, 1, 0, 0]], A7: [[0, 1, 0, 0], [0, 1, 0, 0]], Am: [[2, 0, 0, 0], [2, 0, 0, 0]],
    Am7: [[0, 0, 0, 0], [0, 0, 0, 0]], Amaj7: [[1, 1, 0, 0], [1, 2, 0, 0]], Asus4: [[2, 2, 0, 0], [1, 2, 0, 0], [2, 3, 0, 0]],
    Bb: [[3, 2, 1, 1], [3, 2, 1, 1]], Bb7: [[1, 2, 1, 1], [1, 2, 1, 1]], Bm: [[4, 2, 2, 2], [3, 1, 1, 1]],
    Bm7: [[2, 2, 2, 2], [1, 1, 1, 1]], B7: [[2, 3, 2, 2], [1, 2, 1, 1]],
  };
  const BANJO_REF = [62, 50, 55, 59, 62];    // open G as full-length strings; the 5th string starts at the 5th fret
  const BANJO_OPEN = {
    G: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], C: [[0, 2, 0, 1, 2], [0, 2, 0, 1, 3]], D: [[null, 0, 2, 3, 4], [0, 0, 1, 2, 3]],
    D7: [[null, 4, 2, 1, 0], [0, 3, 2, 1, 0]], Em: [[0, 2, 0, 0, 2], [0, 1, 0, 0, 2], [0, 2, 0, 0, 3]], Em7: [[0, 2, 0, 0, 0], [0, 1, 0, 0, 0]],
    Am: [[null, 2, 2, 1, 2], [0, 2, 3, 1, 4]], F: [[null, 3, 2, 1, 3], [0, 3, 2, 1, 4]], C7: [[null, 2, 3, 1, 2], [0, 2, 4, 1, 3]],
    G7: [[0, 0, 0, 0, 3], [0, 0, 0, 0, 3]], A: [[null, 2, 2, 2, 2], [0, 1, 1, 1, 1]], E: [[null, 2, 1, 0, 2], [0, 2, 1, 0, 3]],
    E7: [[null, 0, 1, 0, 2], [0, 0, 1, 0, 2], [0, 0, 1, 0, 3]], Dm: [[null, 0, 2, 3, 3], [0, 0, 1, 2, 3]], Bm: [[null, 4, 4, 3, 4], [0, 2, 3, 1, 4]],
    Gm: [[0, 0, 3, 3, 0], [0, 0, 2, 3, 0]],
  };
  const CURATED = { guitar: [GTR_REF, GTR_OPEN, [0, 0, 0, 0, 0, 0]], ukulele: [UKE_REF, UKE_OPEN, [0, 0, 0, 0]], banjo: [BANJO_REF, BANJO_OPEN, [5, 0, 0, 0, 0]] };
  const PMEMO = new Map();
  const parsed = (sym) => { if (!PMEMO.has(sym)) PMEMO.set(sym, parse(sym)); return PMEMO.get(sym); };
  // a curated grip sounds on this neck wherever the strings it uses keep their intervals; it may sound transposed
  // (half step down: the C grip sounds B), and then it carries its shape's name
  function curated(I, c) {
    const cur = CURATED[I.family];
    if (!cur) return [];
    const [REF, LIST, RST] = cur, m = REF.length, out = [];
    for (let w = I.n - m; w >= 0; w--) {
      for (const [sym, [fr, fg, other]] of Object.entries(LIST)) {
        const p = parsed(sym);
        const used = fr.map((f, i) => (f === null ? -1 : i)).filter((i) => i >= 0);
        if (used.some((i) => (I.starts[w + i] > 0) !== (RST[i] > 0))) continue;
        const d = used.map((i) => I.midi[w + i] - REF[i]);
        if (!d.every((x) => mod(x - d[0], 12) === 0)) continue;
        const k = mod(d[0], 12);
        if (mod(p.root.pc + k, 12) !== c.root.pc || p.q.id !== c.q.id) continue;
        if (c.bass ? !p.bass || mod(p.bass.pc + k, 12) !== c.bass.pc : false) continue;
        const frets = Array(I.n).fill(null), fingers = Array(I.n).fill(0);
        fr.forEach((f, i) => { frets[w + i] = f; fingers[w + i] = fg[i]; });
        const g = grip(I, c, frets, { fam: 'open', fingers, common: true, label: k ? `${p.sym} shape` : p.bass ? p.sym : 'Open' });
        if (g) { g.slash = !!p.bass; if (other) g.other = fingers.map((_, s) => other[s - w] || 0); out.push(g); }
      }
      if (out.length) break;     // the top window wins on extended-range necks
    }
    return out;
  }

  // an open grip slid up the neck: the open strings go under the index finger (the nut moves with the hand), the
  // fretted fingers each move up one; the banjo's short fifth string stays a drone if it belongs to the chord
  function moved(I, c) {
    const cur = CURATED[I.family];
    if (!cur || I.family === 'guitar' || c.bass) return [];
    const [REF, LIST, RST] = cur, m = REF.length, w = I.n - m, out = [];
    if (w < 0) return out;
    for (const [sym, [fr, fg]] of Object.entries(LIST)) {
      const p = parsed(sym);
      if (p.bass || p.q.id !== c.q.id) continue;
      const used = fr.map((f, i) => (f === null || RST[i] > 0 ? -1 : i)).filter((i) => i >= 0);
      if (!used.length || used.some((i) => I.starts[w + i] > 0)) continue;
      const d = used.map((i) => I.midi[w + i] - REF[i]);
      if (!d.every((x) => mod(x - d[0], 12) === 0)) continue;
      const k = mod(d[0], 12), opens = used.filter((i) => fr[i] === 0).length;
      for (let t = mod(c.root.pc - p.root.pc - k, 12) || 12; t <= LO_MAX; t += 12) {
        const frets = Array(I.n).fill(null), fingers = Array(I.n).fill(0);
        let ok = true;
        fr.forEach((f, i) => {
          const s = w + i;
          if (f === null) return;
          if (RST[i] > 0) { if (c.pcs.has(mod(I.open[s], 12))) frets[s] = 0; return; }
          frets[s] = f + t;
          const g = typeof fg[i] === 'number' ? fg[i] : 9;
          fingers[s] = !opens ? g : f === 0 ? 1 : g + 1;
          if (fingers[s] > 4) ok = false;
        });
        if (!ok) continue;
        const g = grip(I, c, frets, { fam: 'full', fingers, label: `${p.sym} shape`, shape: `${p.sym} shape`, group: 'shape', common: c.q.id === '' || c.q.id === 'm' });
        if (g) out.push(g);
      }
    }
    return out;
  }

  // ================================================================ CAGED and barre shapes (guitar intervals)
  // offsets from the root fret on the root string (rs), low E → high E of a standard six; fingers for the moving shape
  const SH = (name, rs, blurb, q) => ({ name, rs, blurb, q });
  const SHAPES = [
    SH('E shape', 0, 'The open E chord moved up the neck: root on the lowest string.', {
      '': [[0, 2, 2, 1, 0, 0], [1, 3, 4, 2, 1, 1]], m: [[0, 2, 2, 0, 0, 0], [1, 3, 4, 1, 1, 1]], 7: [[0, 2, 0, 1, 0, 0], [1, 3, 1, 2, 1, 1]],
      m7: [[0, 2, 0, 0, 0, 0], [1, 3, 1, 1, 1, 1]], maj7: [[0, null, 1, 1, 0, null], [1, 0, 3, 4, 2, 0]], 6: [[0, null, 2, 1, 2, null], [1, 0, 3, 2, 4, 0]],
      m6: [[0, null, 2, 0, 2, null], [1, 0, 3, 1, 4, 0]], sus4: [[0, 2, 2, 2, 0, 0], [1, 2, 3, 4, 1, 1]], '7sus4': [[0, 2, 0, 2, 0, 0], [1, 3, 1, 4, 1, 1]],
      dim7: [[0, null, -1, 0, -1, null], [2, 0, 1, 3, 1, 0]], m7b5: [[0, null, 0, 0, -1, null], [2, 0, 3, 4, 1, 0]], aug: [[0, null, 2, 1, 1, null], [1, 0, 4, 2, 3, 0]],
      mmaj7: [[0, 2, 1, 0, 0, 0], [1, 3, 2, 1, 1, 1]], 9: [[0, 2, 0, 1, 0, 2], [1, 3, 1, 2, 1, 4]], m9: [[0, null, 0, 0, 0, 2], [1, 0, 1, 1, 1, 4]],
      m11: [[0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1]], 13: [[0, null, 0, 1, 2, null], [1, 0, 1, 2, 4, 0]], '7b9': [[0, null, 0, 1, 0, 1], [1, 0, 1, 2, 1, 3]],
      '6/9': [[0, null, -1, -1, 0, 0], [2, 0, 1, 1, 3, 4]], '7#5': [[0, null, 0, 1, 1, null], [1, 0, 1, 2, 3, 0]],
    }),
    SH('A shape', 1, 'The open A chord moved up the neck: root on the fifth string.', {
      '': [[null, 0, 2, 2, 2, 0], [0, 1, 2, 3, 4, 1]], m: [[null, 0, 2, 2, 1, 0], [0, 1, 3, 4, 2, 1]], 7: [[null, 0, 2, 0, 2, 0], [0, 1, 3, 1, 4, 1]],
      m7: [[null, 0, 2, 0, 1, 0], [0, 1, 3, 1, 2, 1]], maj7: [[null, 0, 2, 1, 2, 0], [0, 1, 3, 2, 4, 1]], 6: [[null, 0, 2, 2, 2, 2], [0, 1, 3, 3, 3, 3]],
      m6: [[null, 0, 2, -1, 1, null], [0, 2, 4, 1, 3, 0]], sus2: [[null, 0, 2, 2, 0, 0], [0, 1, 3, 4, 1, 1]], sus4: [[null, 0, 2, 2, 3, 0], [0, 1, 2, 3, 4, 1]],
      '7sus4': [[null, 0, 2, 0, 3, 0], [0, 1, 3, 1, 4, 1]], add9: [[null, 0, 2, 4, 2, 0], [0, 1, 2, 4, 3, 1]], madd9: [[null, 0, 2, 4, 1, 0], [0, 1, 3, 4, 2, 1]],
      9: [[null, 0, -1, 0, 0, 0], [0, 2, 1, 3, 3, 3]], maj9: [[null, 0, -1, 1, 0, null], [0, 2, 1, 4, 3, 0]], m9: [[null, 0, -2, 0, 0, null], [0, 2, 1, 3, 4, 0]],
      11: [[null, 0, 0, 0, 0, null], [0, 1, 1, 1, 1, 0]], m11: [[null, 0, 0, 0, 1, null], [0, 1, 1, 1, 2, 0]], 13: [[null, 0, -1, 0, 2, 2], [0, 2, 1, 3, 4, 4]],
      '7b9': [[null, 0, -1, 0, -1, null], [0, 2, 1, 3, 1, 0]], '7#9': [[null, 0, -1, 0, 1, null], [0, 2, 1, 3, 4, 0]], '6/9': [[null, 0, -1, -1, 0, 0], [0, 2, 1, 1, 3, 4]],
      mmaj7: [[null, 0, 2, 1, 1, 0], [0, 1, 4, 2, 3, 1]], dim: [[null, 0, 1, 2, 1, null], [0, 1, 2, 4, 3, 0]], dim7: [[null, 0, 1, -1, 1, null], [0, 2, 3, 1, 4, 0]],
      m7b5: [[null, 0, 1, 0, 1, null], [0, 1, 3, 2, 4, 0]], aug: [[null, 0, 3, 2, 2, null], [0, 1, 4, 2, 3, 0]], '7#5': [[null, 0, null, 0, 2, 1], [0, 1, 0, 1, 4, 3]],
    }),
    SH('C shape', 1, 'The open C chord moved up: root under the ring finger on the fifth string.', {
      '': [[null, 0, -1, -3, -2, -3], [0, 4, 3, 1, 2, 1]], m: [[null, 0, -2, -3, -2, null], [0, 4, 2, 1, 3, 0]], 7: [[null, 0, -1, 0, -2, null], [0, 3, 2, 4, 1, 0]],
      maj7: [[null, 0, -1, -3, -3, -3], [0, 3, 2, 1, 1, 1]], m7: [[null, 0, -2, 0, -2, null], [0, 3, 1, 4, 1, 0]],
    }),
    SH('G shape', 0, 'The open G chord moved up: root on the lowest string and the highest.', {
      '': [[0, -1, -3, -3, -3, 0], [3, 2, 1, 1, 1, 4]], 7: [[0, -1, -3, -3, -3, -2], [4, 3, 1, 1, 1, 2]], maj7: [[0, -1, -3, -3, -3, -1], [4, 3, 1, 1, 1, 2]],
      6: [[0, -1, -3, -3, -3, -3], [3, 2, 1, 1, 1, 1]],
    }),
    SH('D shape', 2, 'The open D chord moved up: root on the fourth string.', {
      '': [[null, null, 0, 2, 3, 2], [0, 0, 1, 2, 4, 3]], m: [[null, null, 0, 2, 3, 1], [0, 0, 1, 3, 4, 2]], 7: [[null, null, 0, 2, 1, 2], [0, 0, 1, 3, 2, 4]],
      maj7: [[null, null, 0, 2, 2, 2], [0, 0, 1, 3, 3, 3]], m7: [[null, null, 0, 2, 1, 1], [0, 0, 1, 3, 2, 2]], sus2: [[null, null, 0, 2, 3, 0], [0, 0, 1, 3, 4, 1]],
      sus4: [[null, null, 0, 2, 3, 3], [0, 0, 1, 2, 3, 4]], 6: [[null, null, 0, 2, 0, 2], [0, 0, 1, 3, 1, 4]],
    }),
  ];
  function shapes(I, c) {
    if (I.family !== 'guitar' || c.bass) return [];
    const out = [];
    for (let w = 0; w + 6 <= I.n; w++) for (const sh of SHAPES) {
      const t = sh.q[c.q.id];
      if (!t) continue;
      const [off, fg] = t;
      const used = off.map((o, i) => (o === null ? -1 : i)).filter((i) => i >= 0);
      if (used.some((i) => I.starts[w + i] > 0)) continue;
      const d = used.map((i) => I.midi[w + i] - GTR_REF[i]);
      if (!d.every((x) => mod(x - d[0], 12) === 0)) continue;
      const lowOff = Math.min(...used.map((i) => off[i]));
      for (let r = mod(c.root.pc - I.midi[w + sh.rs], 12); r <= LO_MAX + 2; r += 12) {
        if (r + lowOff < 0) continue;
        const frets = Array(I.n).fill(null), fingers = Array(I.n).fill(0);
        used.forEach((i) => { frets[w + i] = r + off[i]; fingers[w + i] = fg[i]; });
        const g = grip(I, c, frets, { fam: 'full', fingers, label: sh.name, shape: sh.name, group: sh.name, common: sh.name === 'E shape' || sh.name === 'A shape' });
        if (g) out.push(g);
      }
    }
    return out;
  }

  // ================================================================ voicings placed on string sets
  // offsets: semitones above the bass voice, one per string in `ss` (low → high). The bass fret fixes the rest.
  function place(I, c, offs, ss, o) {
    if (!I.rising(ss)) return [];
    const out = [], s0 = ss[0], want = mod(c.root.pc + o.bass, 12);
    for (let f0 = 0; f0 <= Math.min(I.frets, LO_MAX + 4); f0++) {
      if (mod(I.midi[s0] + f0, 12) !== want) continue;
      const p0 = I.midi[s0] + f0, frets = Array(I.n).fill(null);
      let ok = true;
      for (let k = 0; k < ss.length; k++) { const f = p0 + offs[k] - I.midi[ss[k]]; if (f < 0 || f > I.frets) { ok = false; break; } frets[ss[k]] = f; }
      if (!ok) continue;
      const g = grip(I, c, frets, { fam: o.fam, need: o.need, group: o.group, min: ss.length });
      if (g) { g.label = o.label ? o.label(g) : invName(c, g); out.push(g); }
    }
    return out;
  }
  const setsOf = (I, pat) => { const out = []; for (let s = 0; s + pat[pat.length - 1] < I.n; s++) { const ss = pat.map((d) => s + d); if (I.rising(ss)) out.push(ss); } return out; };
  const setName = (I, ss) => {
    const a = num(I, ss[0]), z = num(I, ss[ss.length - 1]);
    const adj = ss.every((s, k) => k === 0 || s === ss[k - 1] + 1);
    return adj ? `Strings ${a}–${z}` : `Strings ${ss.map((s) => num(I, s)).join(', ')}`;
  };
  // close-position stacks of a chord's tones, one per inversion: offsets above the bass, and the bass's semitone
  function stacks(semis) {
    const t = [...new Set(semis.map((x) => mod(x, 12)))].sort((a, b) => a - b), out = [];
    for (let i = 0; i < t.length; i++) {
      const v = [];
      for (let k = 0; k < t.length; k++) { let x = t[(i + k) % t.length]; while (v.length && x <= v[v.length - 1]) x += 12; v.push(x); }
      out.push(v);
    }
    return out;
  }
  const rel = (v) => { const s = [...v].sort((a, b) => a - b); return { offs: s.map((x) => x - s[0]), bass: mod(s[0], 12) }; };
  // Keep the written accidental, but name the interval in its played octave.
  // Nine semitones, for instance, can be a sixth or a diminished seventh.
  function bassGroup(c, offsets) {
    const ord = (n) => (n % 100 >= 11 && n % 100 <= 13 ? n + 'th' : n + (['th', 'st', 'nd', 'rd'][n % 10] || 'th'));
    const labels = offsets.map(x => {
      if (x === 0) return 'Root';
      if (x === 12) return 'octave';
      const degree = degOf(c, x % 12);
      const number = 1 + stepOf(degree) + 7 * Math.floor(x / 12);
      return degree.replace(/\d+$/, ord(number));
    });
    if (labels.length === 2) return labels.join(' and ');
    const missing = c.tones.filter(t => !offsets.some(x => x % 12 === t.semi));
    return labels.join(', ') + (missing.length ? ' · omits ' + missing.map(t => t.deg).join(', ') : '');
  }
  function family(I, c, fam) {
    const q = c.q, out = [];
    const add = (vs, pat, gname) => { for (const ss of setsOf(I, pat)) for (const v of vs) { const r = rel(v); out.push(...place(I, c, r.offs, ss, { fam, bass: r.bass, group: gname ? gname(ss) : setName(I, ss) })); } };
    if (fam === 'triad' && q.c3) add(stacks(q.c3), [0, 1, 2]);
    if (fam === 'drop2' && q.c4) add(stacks(q.c4).map((v) => { const w = v.slice(); w[2] -= 12; return w; }), [0, 1, 2, 3]);
    if (fam === 'drop3' && q.c4) add(stacks(q.c4).map((v) => { const w = v.slice(); w[1] -= 12; return w; }), [0, 2, 3, 4]);
    if (fam === 'shell' && q.shell) {
      const [t3, t7] = q.shell;
      for (const [v, pat] of [[[0, t3, t7], [0, 1, 2]], [[0, t7, t3 + 12], [0, 2, 3]], [[0, t7, t3 + 12], [0, 1, 2]]]) add([v], pat);
    }
    if (fam === 'power' && q.id === '5') { add([[0, 7]], [0, 1]); add([[0, 7, 12]], [0, 1, 2]); }
    if (fam === 'arp') {
      // A suspended voice or an eleventh can take the third's place.
      // On C11 the required F takes precedence over the optional D.
      const t3 = q.reqS.find((x) => [3, 4, 2, 5].includes(x)), t5 = q.semis.find((x) => [6, 7, 8].includes(x)) ?? 7;
      const t7 = q.semis.find((x) => [9, 10, 11].includes(x) && !(x === 9 && q.semis.includes(10)));
      if (c.bass) {
        // F-071: slash-chord bass arpeggios start on the written bass note and stack chord tones above it
        const bOff = mod(c.bass.pc - c.root.pc, 12);
        const need = [0];
        const tones = [...new Set([0, t3, t5, t7].filter((x) => x !== undefined && x !== bOff))];
        const above = (x) => mod(x - bOff, 12) || 12;
        const tri = tones.slice(0, 2).map(above).sort((a, b) => a - b);
        if (tri.length === 2) {
          const v3 = [0, tri[0], tri[1]];
          const v3wide = [0, tri[0], tri[1] + (tri[1] - tri[0] < 3 ? 12 : 0)];
          for (const ss of setsOf(I, [0, 1, 2])) {
            out.push(...place(I, c, v3, ss, { fam, bass: bOff, need, group: 'Slash arpeggio', label: () => setName(I, ss) }));
            if (v3wide[2] !== v3[2]) out.push(...place(I, c, v3wide, ss, { fam, bass: bOff, need, group: 'Slash arpeggio', label: () => setName(I, ss) }));
          }
          const top4 = tones[2] !== undefined ? above(tones[2]) : 12;
          const v4 = [0, tri[0], tri[1], top4 <= tri[1] ? top4 + 12 : top4];
          for (const ss of setsOf(I, [0, 1, 2, 3])) out.push(...place(I, c, v4, ss, { fam, bass: bOff, need, group: 'Slash arpeggio (4 strings)', label: () => setName(I, ss) }));
        }
      } else {
        const ext = [2, 9].find((x) => q.reqS.includes(x));
        const need = [0].concat(t3 !== undefined ? [t3] : [], t7 !== undefined && q.semis.length >= 4 ? [t7] : []);
        const spread = [0, t5, t7 !== undefined ? t7 : 12, (t3 !== undefined ? t3 : t5) + 12].sort((a, b) => a - b);
        const candidates = [];
        if (ext === 2) candidates.push([0, t5, t7 !== undefined ? t7 : 12, 14].sort((a, b) => a - b));
        else if (ext === 9) candidates.push([0, t5, 9, 16].sort((a, b) => a - b));
        candidates.push(spread, [0, t5, 12]);
        const seenOffs = new Set();
        for (const offsets of candidates) {
          const sig = offsets.join(',');
          if (seenOffs.has(sig)) continue;
          seenOffs.add(sig);
          const group = bassGroup(c, offsets);
          for (const ss of setsOf(I, offsets.map((_, i) => i))) {
            out.push(...place(I, c, offsets, ss, { fam, bass: 0, need: offsets === spread ? need : [0], group, label: () => setName(I, ss) }));
          }
        }
      }
    }
    if (fam === 'double') {
      const t3 = q.semis.find((x) => [3, 4].includes(x)), t7 = q.semis.find((x) => [10, 11].includes(x));
      if (c.bass) {
        const bOff = mod(c.bass.pc - c.root.pc, 12);
        const toRoot = mod(-bOff, 12) || 12;
        const pairs = [[[0, toRoot], 'Bass and root', [0]], [[0, toRoot + 12], 'Bass and high root', [0]]];
        for (const [v, lab, need] of pairs) for (let gap = 1; gap <= 3; gap++) for (const ss of setsOf(I, [0, gap])) out.push(...place(I, c, v, ss, { fam, bass: bOff, need, group: lab, label: () => setName(I, ss) }));
      } else {
        const fifth = q.semis.find((x) => [6, 7, 8].includes(x)) ?? 7;
        const extTop = q.reqS.includes(2) ? 14 : (q.reqS.includes(9) && t7 !== undefined ? 9 : undefined);
        const tops = [t3 === undefined ? undefined : t3 + 12, t7, fifth, extTop].filter((v, i, a) => v !== undefined && a.indexOf(v) === i);
        for (const top of tops) {
          const pair = [0, top], group = bassGroup(c, pair);
          for (let gap = 1; gap <= 3; gap++) for (const ss of setsOf(I, [0, gap])) {
            out.push(...place(I, c, pair, ss, { fam, bass: 0, need: [0, top % 12], group, label: () => setName(I, ss) }));
          }
        }
      }
    }
    return out;
  }

  // ================================================================ search: full grips on any neck
  // Every playable grip in a four-fret window, scored the way a player chooses (low on the neck, few fingers,
  // strings ringing, the root at the bottom); the best one per window.
  function search(I, c, { open = false } = {}) {
    const n = I.n, st = I.starts, banjo = I.family === 'banjo', must = new Set(c.q.reqS.map((x) => mod(c.root.pc + x, 12)));
    const has = c.pcs, wantBass = c.bass ? c.bass.pc : c.root.pc, best = new Map();
    for (let p = 1; p <= (open ? 1 : LO_MAX); p++) {
      const opts = [];
      for (let s = 0; s < n; s++) {
        const o = [null];
        if (st[s] > 0) { if (has.has(mod(I.open[s], 12))) o.push(0); }
        else {
          if (has.has(mod(I.midi[s], 12)) && (open || p <= 3)) o.push(0);
          for (let f = p; f <= p + 3 && f <= I.frets; f++) if (has.has(mod(I.midi[s] + f, 12)) || (c.bass && s < 2 && mod(I.midi[s] + f, 12) === c.bass.pc)) o.push(f);
        }
        opts.push(o);
      }
      // the best grip in the window, and a runner-up when it is nearly as good (often the one the open grip hides)
      let top = [];
      const cur = new Array(n);
      const walk = (s) => {
        if (s === n) {
          const sc = score(cur, p);
          if (sc < 1e8 && (top.length < 2 || sc < top[1][0])) { top.push([sc, cur.slice()]); top.sort((a, b) => a[0] - b[0]); top.length = Math.min(top.length, 2); }
          return;
        }
        for (const f of opts[s]) { cur[s] = f; walk(s + 1); }
      };
      walk(0);
      top.forEach(([sc, fr], i) => { if ((i === 0 || sc < top[0][0] + 6) && (!open || fr.some((f) => f === 0))) best.set(fr.join('.'), fr); });
    }
    function score(fr, p) {
      const snd = [];
      for (let s = 0; s < n; s++) if (fr[s] !== null) snd.push({ s, f: fr[s], m: pitchAt(I, s, fr[s]), short: st[s] > 0 });
      if (snd.length < Math.min(3, n)) return 1e9;
      const got = new Set(snd.map((x) => mod(x.m, 12)));
      for (const t of must) if (!got.has(t)) return 1e9;
      const fd = snd.filter((x) => x.f > 0 && !x.short), fs = fd.map((x) => x.f);
      const lo = fs.length ? Math.min(...fs) : 0, hi = fs.length ? Math.max(...fs) : 0;
      if (hi - lo > 3) return 1e9;
      if (fs.length && lo !== p && !open) return 1e9;            // one grip per window: the window's own fret
      const atLo = fd.filter((x) => x.f === lo), barre = fd.length > 4 && atLo.length >= 2;
      const fingers = barre ? fd.length - atLo.length + 1 : fd.length;
      if (fingers > 4) return 1e9;
      if (barre) { const a = atLo[0].s, z = atLo[atLo.length - 1].s; for (let s = a; s <= z; s++) if (fr[s] === 0) return 1e9; }
      const lowest = snd.reduce((a, b) => (b.m < a.m ? b : a));
      let sc = lo * 0.4 + (hi - lo) * 1.6 + fingers * 1.1 + (barre ? 1.5 : 0);
      const first = fr.findIndex((x) => x !== null), last = n - 1 - [...fr].reverse().findIndex((x) => x !== null);
      for (let s = 0; s < n; s++) if (fr[s] === null) {
        const inner = s > first && s < last;
        if (banjo && st[s] > 0) sc += 0.6; else if (I.family === 'ukulele' || banjo) sc += 20; else sc += inner ? 14 : s > last ? 4 : 2.4;
      }
      if (mod(lowest.m, 12) !== wantBass) sc += I.reentrant ? 2.5 : c.bass ? 30 : n <= 4 ? 4 : 9;
      sc -= snd.filter((x) => x.f === 0 || x.short).length * 0.6;
      return sc;
    }
    const out = [];
    for (const fr of best.values()) {
      const frets = fr.map((f) => f);
      const g = grip(I, c, frets, { fam: open ? 'open' : 'full', min: Math.min(3, n) });
      if (g) {
        let s0 = -1, m0 = 1e9;
        frets.forEach((f, s) => { if (f !== null && g.midis[s] < m0) { m0 = g.midis[s]; s0 = s; } });
        g.label = open ? 'Open' : g.bass === '1' ? `Root on string ${num(I, s0)}` : `${g.bass} in the bass`;
        // on a re-entrant neck the lowest-sounding string is not the bottom string: name the place, not the bass
        if (I.reentrant) { g.label = g.lo === 0 ? 'Open strings' : `Fret ${g.lo}`; g.nopos = true; }
        out.push(g);
      }
    }
    // ukulele and banjo players keep every string ringing; a grip with a silent string only if little else exists
    if (I.family === 'ukulele' || I.family === 'banjo') { const all = out.filter((g) => g.frets.every((f, s) => f !== null || I.starts[s] > 0)); if (all.length >= 3) return all; }
    return out;
  }

  // ================================================================ the database for one chord
  const FAMS = {
    open: { title: 'Open', blurb: 'Open strings ring for free. These are the grips most players learn first.' },
    full: { title: 'Barre & CAGED', blurb: 'Whole-chord shapes you can move up the neck. Each one is named after the open chord it grew from.' },
    moved: { title: 'Moveable shapes', blurb: 'Open shapes slid up the neck: your index finger becomes the nut. Each is named after the open chord it came from.' },
    neck: { title: 'Up the neck', blurb: 'The whole chord in every position, worked out for this tuning: the easiest grip each time your hand moves up.' },
    triad: { title: 'Triads', blurb: 'Three notes on three neighbouring strings: the chord at its leanest, everywhere on the neck.' },
    drop2: { title: 'Drop 2', blurb: 'Four notes on four neighbouring strings. Close and smooth: the voicing jazz and pop players reach for.' },
    drop3: { title: 'Drop 3', blurb: 'Four notes with a string skipped under the top three. Wide and full, the bass well below the rest.' },
    shell: { title: 'Shells', blurb: 'Root, third and seventh: just the notes that say what the chord is. Leaves room for everyone else.' },
    power: { title: 'Power chords', blurb: 'Root and fifth. No third, so it is neither major nor minor, and it loves distortion.' },
    arp: { title: 'Arpeggio shapes', blurb: 'The chord laid out one string at a time, the way a bass line outlines it.' },
    double: { title: 'Double stops', blurb: 'Two notes at once: enough to name the chord without crowding the guitars.' },
  };
  const memo = new Map();
  function voicings(chord, I) {
    I = inst(I);
    const c = typeof chord === 'string' ? parse(chord) : chord;
    if (!I || !c) return null;
    const key = I.key + '|' + I.n + '|' + c.ascii;
    if (memo.has(key)) return memo.get(key);
    const bass = I.family === 'bass';
    const seen = new Set(), fams = [];
    const push = (id, gs, by = 'group') => {
      const keep = [];
      for (const g of gs) { if (seen.has(g.k)) continue; seen.add(g.k); keep.push(g); }
      if (!keep.length) return;
      const order = (a, b) => (id === 'open' ? (a.slash - b.slash) || (a.label === 'Open' ? -1 : b.label === 'Open' ? 1 : 0) : 0) || (id === 'full' ? (!!b.shape - !!a.shape) : 0) || (a.lo - b.lo) || (a.frets.findIndex((f) => f !== null) - b.frets.findIndex((f) => f !== null));
      const rows = [];
      // rows keep the order the family lists them in; along each row the hand moves up the neck
      if (by === 'one') rows.push({ title: '', grips: keep.sort(order) });
      else { for (const g of keep) { let r = rows.find((x) => x.title === g[by]); if (!r) rows.push((r = { title: g[by], grips: [] })); r.grips.push(g); } rows.forEach((r) => r.grips.sort(order)); }
      // highest string sets first: where most people play triads and drop 2
      if (/triad|drop|shell/.test(id)) rows.sort((a, b) => (+b.title.match(/\d+/)?.[0] || 0) < (+a.title.match(/\d+/)?.[0] || 0) ? 1 : -1);
      const meta = id !== 'full' ? FAMS[id] : !keep.some((g) => g.shape) ? FAMS.neck : I.family === 'guitar' ? FAMS.full : FAMS.moved;
      fams.push({ id, ...meta, rows, count: keep.length });
    };
    if (!bass) {
      let op = curated(I, c);
      if (!op.length && !CURATED_OK(I)) op = search(I, c, { open: true });
      push('open', op, 'one');
      let full = I.family === 'guitar' ? shapes(I, c) : moved(I, c);
      if (full.length < 3 || I.family !== 'guitar') full = full.concat(search(I, c));
      push('full', full, 'one');
      if (c.q.id === '5') push('power', family(I, c, 'power'));
      push('triad', family(I, c, 'triad'));
      push('drop2', family(I, c, 'drop2'));
      push('drop3', family(I, c, 'drop3'));
      if (I.family === 'guitar') push('shell', family(I, c, 'shell'));
    } else {
      push('arp', family(I, c, 'arp'));
      push('double', family(I, c, 'double'));
      if (c.q.id === '5') push('power', family(I, c, 'power'));
    }
    // a slash chord shows only the grips with its bass note at the bottom
    const res = { chord: c, inst: I, fams, count: fams.reduce((a, f) => a + f.count, 0) };
    res.primary = pick(res);
    memo.set(key, res);
    if (memo.size > 300) memo.delete(memo.keys().next().value);
    return res;
  }
  // the one grip a teacher would show first: the open grip, else the E or A shape lowest on the neck, else a shape
  function pick(v) {
    const all = [];
    for (const f of v.fams) for (const r of f.rows) for (const g of r.grips) all.push([f.id, g]);
    const by = (fn) => all.find(([f, g]) => fn(f, g));
    const x = by((f, g) => f === 'open' && (v.chord.bass || !g.slash)) || by((f, g) => f === 'full' && g.common) || by((f, g) => f === 'full' && g.shape) || by((f) => f === 'full') || by((f) => f === 'open') || all[0];
    return x ? x[1] : null;
  }
  function CURATED_OK(I) {
    const cur = CURATED[I.family];
    if (!cur) return false;
    const [REF] = cur, m = REF.length, w = I.n - m;
    if (w < 0) return false;
    const d = REF.map((r, i) => I.midi[w + i] - r);
    return d.every((x) => mod(x - d[0], 12) === 0);
  }
  // the one grip to show for a chord in a grid (the open grip if there is one, else the first shape)
  function primary(sym, I) { const v = voicings(sym, I); return v ? v.primary : null; }

  // ================================================================ what to show first
  const COMMON = {
    guitar: ['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm', 'F', 'B7', 'E7', 'A7', 'D7', 'G7', 'C7', 'Am7', 'Em7', 'Dm7', 'Cmaj7', 'Fmaj7', 'Bm', 'Asus4', 'Dsus4', 'Cadd9'],
    ukulele: ['C', 'G', 'Am', 'F', 'D', 'Em', 'A', 'Dm', 'G7', 'C7', 'E7', 'A7', 'D7', 'Bb', 'Bm', 'Fmaj7', 'Am7', 'Cmaj7', 'E', 'Gm'],
    banjo: ['G', 'C', 'D7', 'D', 'Em', 'Am', 'F', 'G7', 'E', 'A', 'Bm', 'C7', 'E7', 'Dm', 'Gm', 'Em7'],
    bass: ['C', 'G', 'D', 'A', 'E', 'F', 'Am', 'Em', 'Dm', 'G7', 'C7', 'D7', 'A7', 'E7', 'Cmaj7', 'Am7'],
  };
  const PICK = ['', 'm', '7', 'maj7', 'm7', '5', 'sus2', 'sus4', '7sus4', 'add9', 'madd9', '6', 'm6', '6/9', '9', 'maj9', 'm9', '11', 'm11', '13', 'dim', 'dim7', 'm7b5', 'aug', '7#5', 'mmaj7', '7b9', '7#9'];
  const GROUPS = ['Triads', 'Sevenths', 'Sixths', 'Suspended', 'Added notes', 'Extended', 'Altered'];

  // ================================================================ the chord's relation to the key in hand
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function keyChords(scaleObj) {
    if (!scaleObj || !scaleObj.notes || scaleObj.notes.length !== 7) return [];
    const ns = scaleObj.notes, out = [];
    for (let i = 0; i < 7; i++) {
      const a = ns[i], b = ns[(i + 2) % 7], d = ns[(i + 4) % 7], e = ns[(i + 6) % 7];
      const t3 = mod(b.pc - a.pc, 12), t5 = mod(d.pc - a.pc, 12), t7 = mod(e.pc - a.pc, 12);
      const tri = t3 === 4 && t5 === 7 ? '' : t3 === 3 && t5 === 7 ? 'm' : t3 === 3 && t5 === 6 ? 'dim' : t3 === 4 && t5 === 8 ? 'aug' : null;
      if (tri === null) continue;
      const sev = tri === '' ? (t7 === 11 ? 'maj7' : '7') : tri === 'm' ? (t7 === 10 ? 'm7' : 'mmaj7') : tri === 'dim' ? (t7 === 10 ? 'm7b5' : 'dim7') : null;
      const sp = a.sp || a.spelled || null;
      const r = sp && typeof sp.letter === 'number' ? note(sp.letter, sp.acc || 0) : rootFor(a.pc, QBY.get(tri));
      const rn = ROMAN[i];
      out.push({ i, roman: tri === '' || tri === 'aug' ? rn + (tri === 'aug' ? '+' : '') : rn.toLowerCase() + (tri === 'dim' ? '°' : ''), triad: make(r, tri), seventh: sev ? make(r, sev) : null });
    }
    return out;
  }

  // FWChart (every chord chart in the app: Jam, Keys, the Fretboard readout, lessons) draws the book's first grip
  // jam v2 (30 Nov 2026): with near = [lo, hi] (a hand position on the neck), the grip that sits in that window: the
  // open and full (CAGED, barre) grips are scored by the frets they leave the window by, then by how far their middle
  // sits from the window's; a slash chord keeps its bass. Without near, the book's first grip, as before.
  function fwVoice(sym, near) {
    const c = parse(sym), I = inst();
    if (!c || !I) return null;
    const v = voicings(c, I);
    let g = v && v.primary;
    if (!g) return null;
    if (near && near.length === 2 && isFinite(near[0]) && isFinite(near[1]) && I.family !== 'bass') {
      const [a, b] = near, mid = (a + b) / 2, cands = [];
      for (const f of v.fams) if (f.id === 'open' || f.id === 'full') for (const r of f.rows) for (const x of r.grips) if (c.bass || !x.slash) cands.push([f.id, x]);
      // what a hand finds easy: the open chord, then the E and A barres, the D shape, the C shape; the G shape last
      const EASE = { 'E shape': 0.5, 'A shape': 0.5, 'D shape': 1.5, 'C shape': 3, 'G shape': 6 };
      let best = null, bc = Infinity;
      for (const [fid, x] of cands) {
        const fr = x.frets.filter((f) => f !== null && f > 0);
        const lo = fr.length ? Math.min(...fr) : 0, hi = fr.length ? Math.max(...fr) : 0;
        const out = Math.max(0, a - 1 - lo) + Math.max(0, hi - (b + 1));
        const ease = fid === 'open' ? (x.label === 'Open' ? 0 : 2.5) : EASE[x.shape] ?? 4;
        const cost = out * 4 + Math.abs((lo + hi) / 2 - mid) * 0.4 + ease + (x === g ? -1 : 0);
        if (cost < bc) { bc = cost; best = x; }
      }
      if (best) g = best;
    }
    let fc = null; try { fc = root.FWChart && root.FWChart.parse(sym); } catch (e) {}
    return { chord: fc || { q: c.q.id, letter: LETTERS[c.root.letter], acc: c.root.acc, pc: c.root.pc }, frets: g.frets.slice(), fingers: g.fingers.map((x) => x || 0), barre: g.barre, base: g.base, rows: g.rows, midis: g.midis.slice(), tones: g.tones.slice(), simplified: false, own: true, arp: I.family === 'bass', book: true, authored: g.authored, other: g.other };
  }
  // Chord changes: the grip for any chord on the instrument in hand (frets -1 for a silent string)
  function drillGrip(name) {
    const c = parse(name), I = inst();
    if (!c || !I || c.bass) return null;
    const v = voicings(c, I), g = v && v.primary;
    if (!g) return null;
    return { frets: g.frets.map((f) => (f === null ? -1 : f)), fingers: g.fingers.map((x) => (typeof x === 'number' ? x : 0)), open: I.open.slice(), strings: I.n, book: true };
  }
  // Lenses: a three-string grip of a triad inside a hand position (highest string set first, nearest the middle)
  function triadNear(rootPc, qid, range) {
    const I = inst(), q = QBY.get(qid);
    if (!I || !q || !q.c3) return null;
    const v = voicings(make(rootFor(rootPc, q), q), I), fam = v && v.fams.find((f) => f.id === 'triad');
    if (!fam) return null;
    const [a, b] = range, mid = (a + b) / 2;
    let best = null;
    for (const r of fam.rows) for (const g of r.grips) {
      const ps = g.frets.map((f, s) => (f === null ? null : { s, f })).filter(Boolean);
      if (ps.some((p) => p.f < a - 1 || p.f > b + 1)) continue;
      const top = I.n - 1 - Math.max(...ps.map((p) => p.s)), cen = ps.reduce((x, p) => x + p.f, 0) / ps.length;
      const sc = top * 10 + Math.abs(cen - mid) * 0.5 + g.span;
      if (!best || sc < best.sc) best = { sc, ps };
    }
    return best ? best.ps : null;
  }

  // a chord from a root and its tones (lesson examples name their notes, not their symbol)
  function fromTones(rootName, pcs) {
    const r = parseNote(String(rootName || '').replace(/♭/g, 'b').replace(/♯/g, '#'));
    if (!r || !pcs || !pcs.length) return null;
    const want = [...new Set(pcs.map((x) => mod(x - r.pc, 12)))].sort((a, b) => a - b).join(',');
    const q = QUALS.find((x) => [...new Set(x.semis.map((y) => mod(y, 12)))].sort((a, b) => a - b).join(',') === want);
    return q ? make(r, q) : null;
  }

  // Reverse chord decoder ("What Chord Is This?"): evaluates sounding MIDI pitches,
  // computes the true lowest sounding bass pitch (never assuming physical string 0),
  // and returns ranked interpretations so shared-pitch synonyms (C6 / Am7, Dsus4 / Gsus2)
  // are surfaced honestly instead of pretending one name is the only reading.
  function identifyChords(midis, opts = {}) {
    const valid = (Array.isArray(midis) ? midis : []).filter((m) => typeof m === 'number' && Number.isFinite(m));
    if (valid.length < 2) return [];
    const bassMidi = Math.min(...valid);
    const bassPc = mod(Math.round(bassMidi), 12);
    const pcs = [...new Set(valid.map((m) => mod(Math.round(m), 12)))];
    if (pcs.length < 2) return [];
    const maxResults = Math.max(1, Math.min(12, opts.limit || 5));
    const hits = [];
    const seen = new Set();
    const invLabel = (rootPc, bPc, q) => {
      if (rootPc === bPc) return 'root position';
      const semi = mod(bPc - rootPc, 12);
      const t = q.semis.map((s, i) => [mod(s, 12), q.deg[i]]).find(([s]) => s === semi);
      return t ? `${t[1]} in the bass` : `${nm(rootFor(bPc, q))} in the bass`;
    };
    const rootOrder = [bassPc, ...pcs.filter((p) => p !== bassPc)];
    for (const rPc of rootOrder) {
      const relSet = new Set(pcs.map((p) => mod(p - rPc, 12)));
      for (const q of QUALS) {
        const qSet = new Set(q.semis.map((s) => mod(s, 12)));
        const reqSet = new Set(q.reqS.map((s) => mod(s, 12)));
        // Every sounding note must belong to the chord formula
        let extra = false;
        for (const s of relSet) if (!qSet.has(s)) { extra = true; break; }
        if (extra) continue;
        // Every required tone must be present
        let missingReq = false;
        for (const req of reqSet) if (!relSet.has(req)) { missingReq = true; break; }
        if (missingReq) continue;
        const missingCount = qSet.size - relSet.size;
        const exact = missingCount === 0;
        const omitted5 = !exact && qSet.has(7) && !relSet.has(7) && missingCount === 1;
        if (!exact && !omitted5 && missingCount > 1) continue;
        // Suppress weird 2-note matches other than power chord
        if (pcs.length === 2 && q.id !== '5') continue;
        const rNote = rootFor(rPc, q);
        const bNote = rPc === bassPc ? null : rootFor(bassPc, q);
        const c = make(rNote, q, bNote);
        if (seen.has(c.sym)) continue;
        seen.add(c.sym);
        let score = 100;
        if (rPc === bassPc) score += 28;
        if (exact) score += 22;
        else if (omitted5) score += 8;
        else score -= missingCount * 10;
        if (['', 'm', '7', 'maj7', 'm7', '6', 'm6', 'sus2', 'sus4', 'dim', 'aug', '5'].includes(q.id)) score += 6;
        score -= Math.max(0, q.deg.length - pcs.length) * 4;
        hits.push({
          symbol: c.sym,
          ascii: c.ascii,
          name: c.name,
          href: c.href,
          rootPc: rPc,
          bassPc,
          bassMidi,
          bassName: nm(rootFor(bassPc, q)),
          inversion: invLabel(rPc, bassPc, q),
          intervals: q.deg.slice(),
          exact,
          omitted5,
          score,
        });
      }
    }
    hits.sort((a, b) => b.score - a.score || (a.symbol.length - b.symbol.length) || a.symbol.localeCompare(b.symbol));
    return hits.slice(0, maxResults);
  }

  // ================================================================ procedural context-optimized fingering
  // Enumerates biomechanically valid fingerings for a grip and solves minimum-effort transitions across a sequence.
  function fingeringComfort(fg, units, defFg) {
    if (fg.every((v, i) => v === defFg[i])) return 0;
    let cost = 0.95; // only depart from textbook default for a genuine anchor, slide, or block shift
    const used = [];
    for (let s = 0; s < fg.length; s++) if (typeof fg[s] === 'number' && fg[s] > 0) used.push(fg[s]);
    if (used.length) {
      const minF = Math.min(...used), maxF = Math.max(...used);
      if (minF > 1) cost += 0.45 * (minF - 1);
      if (units.length < 4 && used.includes(4)) cost += 0.35;
      const spanF = maxF - minF + 1;
      if (spanF > used.length) cost += 0.85 * (spanF - used.length);
    }
    for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
      const a = units[i], b = units[j], fa = fg[a.s[0]], fb = fg[b.s[0]];
      if (a.f === b.f) {
        const sLo = fa < fb ? a.s[0] : b.s[0], sHi = fa < fb ? b.s[0] : a.s[0];
        if (sLo > sHi) cost += 0.4;
        if (Math.abs(fb - fa) > 1 && units.length <= 3) cost += 1.1;
      } else {
        const df = Math.abs(b.f - a.f), dg = Math.abs(fb - fa);
        if (df > dg) cost += 0.55;
      }
    }
    return cost;
  }
  function validFingerings(g) {
    if (!g || !Array.isArray(g.frets)) return [];
    const fr = g.frets.map((f) => (f == null || f < 0 ? null : f));
    const def = (g.fingers || fr.map(() => 0)).map((x, s) => (fr[s] === null || fr[s] === 0 ? 0 : x));
    const n = fr.length;
    const baseOut = [{ fingers: def.slice(), comfort: 0, isDefault: true }];
    const units = [], usedS = new Set();
    if (g.barre && g.barre.fret > 0) {
      const bs = [];
      for (let s = g.barre.from; s <= g.barre.to; s++) if (fr[s] === g.barre.fret && def[s] !== 'T') { bs.push(s); usedS.add(s); }
      if (bs.length > 1) units.push({ s: bs, f: g.barre.fret, multi: true, pin1: fr.filter((x) => x !== null && x > 0).length > 4 });
    }
    const byDef = new Map();
    for (let s = 0; s < n; s++) {
      if (usedS.has(s) || fr[s] === null || fr[s] === 0 || def[s] === 'T') continue;
      const d = typeof def[s] === 'number' && def[s] > 0 ? `${def[s]}:${fr[s]}` : `u:${s}`;
      if (!byDef.has(d)) byDef.set(d, []);
      byDef.get(d).push(s);
    }
    for (const ss of byDef.values()) units.push({ s: ss, f: fr[ss[0]], multi: ss.length > 1, pin1: false });
    if (!units.length || units.length > 4) return baseOut;
    units.sort((a, b) => a.f - b.f || a.s[0] - b.s[0]);

    const cands = baseOut.slice();
    const seen = new Set([def.join(',')]);
    const pick = new Array(units.length);
    function okPair(i, fi, j, fj) {
      const a = units[i], b = units[j];
      if (a.f !== b.f) {
        const lo = a.f < b.f ? a : b, hi = a.f < b.f ? b : a;
        const flo = a.f < b.f ? fi : fj, fhi = a.f < b.f ? fj : fi;
        if (flo >= fhi) return false;
        const df = hi.f - lo.f, dg = fhi - flo;
        if (df > dg + 1) return false;
        if (flo === 2 && fhi === 3 && df > 1) return false;
        return true;
      }
      const u1 = fi < fj ? a : b, u2 = fi < fj ? b : a;
      const f1 = Math.min(fi, fj), f2 = Math.max(fi, fj);
      if (u1.s[0] < u2.s[0]) return true;
      return !u1.multi && !u2.multi && f1 === 1 && f2 === 2 && u1.s[0] === u2.s[0] + 1;
    }
    function dfs(idx, mask) {
      if (idx === units.length) {
        const fg = fr.map((_, s) => (def[s] === 'T' ? 'T' : 0));
        for (let i = 0; i < units.length; i++) for (const s of units[i].s) fg[s] = pick[i];
        const sig = fg.join(',');
        if (!seen.has(sig)) {
          seen.add(sig);
          cands.push({ fingers: fg, comfort: fingeringComfort(fg, units, def), isDefault: false });
        }
        return;
      }
      const u = units[idx];
      const opts = u.pin1 ? [1] : u.multi ? [1, 2, 3] : [1, 2, 3, 4];
      for (const f of opts) {
        if (mask & (1 << f)) continue;
        let ok = true;
        for (let prev = 0; prev < idx; prev++) if (!okPair(prev, pick[prev], idx, f)) { ok = false; break; }
        if (!ok) continue;
        pick[idx] = f;
        dfs(idx + 1, mask | (1 << f));
      }
    }
    dfs(0, 0);
    cands.sort((a, b) => a.comfort - b.comfort);
    return cands.slice(0, 12);
  }
  function transitionCost(fretsA, fgA, fretsB, fgB) {
    const frA = fretsA.map((f) => (f == null || f < 0 ? null : f));
    const frB = fretsB.map((f) => (f == null || f < 0 ? null : f));
    const pos = (fr, fg, f) => {
      const out = [];
      for (let s = 0; s < fr.length; s++) if (fr[s] > 0 && fg[s] === f) out.push({ s, f: fr[s] });
      return out;
    };
    let cost = 0;
    const anchors = [], slides = [], shifts = [];
    for (let f = 1; f <= 4; f++) {
      const A = pos(frA, fgA, f), B = pos(frB, fgB, f);
      if (!A.length && !B.length) continue;
      if (!A.length) { cost += 0.65; continue; }
      if (!B.length) { cost += 0.55; continue; }
      const samePos = A.length === B.length && A.every((p, i) => p.s === B[i].s && p.f === B[i].f);
      const sameFretSub = A[0].f === B[0].f && A.every((p) => p.f === A[0].f) && B.every((p) => p.f === A[0].f)
        && (A.every((p) => B.some((q) => q.s === p.s)) || B.every((p) => A.some((q) => q.s === p.s)));
      if (samePos || sameFretSub) {
        cost -= 4.5;
        anchors.push({ finger: f, strings: B.map((p) => p.s) });
        continue;
      }
      const sameStrings = A.length === B.length && A.every((p, i) => p.s === B[i].s);
      if (sameStrings) {
        const df = Math.abs(B[0].f - A[0].f);
        cost += -1.4 + 0.55 * df;
        slides.push({ finger: f, strings: B.map((p) => p.s), from: A[0].f, to: B[0].f });
        continue;
      }
      const cA = { s: A.reduce((x, p) => x + p.s, 0) / A.length, f: A.reduce((x, p) => x + p.f, 0) / A.length };
      const cB = { s: B.reduce((x, p) => x + p.s, 0) / B.length, f: B.reduce((x, p) => x + p.f, 0) / B.length };
      const ds = Math.abs(cB.s - cA.s), df = Math.abs(cB.f - cA.f);
      cost += Math.min(1.6, 0.35 * ds + 0.45 * df);
      if (A.length === 1 && B.length === 1) shifts.push({ f, ds: B[0].s - A[0].s, df: B[0].f - A[0].f });
    }
    let block = false;
    if (shifts.length >= 2) {
      const counts = new Map();
      for (const sh of shifts) {
        if (Math.abs(sh.ds) <= 2 && Math.abs(sh.df) <= 2) {
          const k = `${sh.ds}:${sh.df}`;
          counts.set(k, (counts.get(k) || 0) + 1);
        }
      }
      for (const n of counts.values()) if (n >= 2) { cost -= 1.5; block = true; break; }
    }
    return { cost, anchors, slides, block };
  }
  function barreForFingers(frets, fingers) {
    const ones = frets.map((x, s) => (fingers[s] === 1 && x !== null && x > 0 ? s : -1)).filter((s) => s >= 0);
    return ones.length >= 2 && ones.every((s) => frets[s] === frets[ones[0]])
      ? { fret: frets[ones[0]], from: ones[0], to: ones[ones.length - 1] }
      : null;
  }
  // A grip keeps one fingering for the whole chart, the set with the lowest total cost over every change. Fingers a
  // lesson wrote stand; a grip the book wrote keeps its own or takes the other taught one; the rest are free.
  // `refinger` is the one grip a player has asked to re-finger.
  const TRIES = 50000;   // up to 20 ms; forty different chords in an open tuning have more sets than there is time for
  function optimizeFingering(seq, { loop = false, refinger = null } = {}) {
    if (!Array.isArray(seq)) return [];
    const idx = [];
    for (let i = 0; i < seq.length; i++) if (seq[i] && Array.isArray(seq[i].frets)) idx.push(i);
    if (idx.length < 2) {
      return seq.map((g) => (g ? Object.assign({}, g, { fingers: g.fingers ? g.fingers.slice() : [], opt: { changed: false, anchorsPrev: [], anchorsNext: [], slidesPrev: [], slidesNext: [], summary: '' } }) : g));
    }
    const M = idx.length, grips = [], keys = new Map(), turns = new Map();
    const stands = (g) => g.authored && g !== refinger;
    // the other taught fingering costs a little more, so a small gain never moves a familiar shape
    const taught = (g) => validFingerings(g).filter((c) => c.isDefault || c.fingers.join() === g.other?.join()).map((c) => (c.isDefault ? c : { ...c, comfort: c.comfort + 2 }));
    const at = idx.map((i) => {
      const g = seq[i], frets = g.frets.join(), held = stands(g) ? g : idx.map((j) => seq[j]).find((h) => stands(h) && h.frets.join() === frets);
      const key = frets + '/' + (held ? held.fingers.join() : '');
      if (!keys.has(key)) keys.set(key, grips.push({ frets: g.frets, cands: held ? taught(held) : validFingerings(g), bars: 0, turns: [] }) - 1);
      grips[keys.get(key)].bars++;
      return keys.get(key);
    });
    for (let i = loop ? 0 : 1; i < M; i++) {
      const from = at[(i || M) - 1], to = at[i], key = from + '>' + to;
      if (from !== to) turns.set(key, { from, to, n: (turns.get(key)?.n || 0) + 1 });
    }
    // Price each change for every pair of fingerings, under the later of its two grips.
    for (const { from, to, n } of turns.values()) {
      const A = grips[from], B = grips[to], cost = A.cands.map((a) => B.cands.map((b) => n * transitionCost(A.frets, a.fingers, B.frets, b.fingers).cost));
      grips[Math.max(from, to)].turns.push({ with: Math.min(from, to), least: Math.min(...cost.flat()), cost: from > to ? cost : B.cands.map((_, b) => cost.map((row) => row[b])) });
    }
    // Try every combination, cheapest first, and drop a branch once the least its other grips could add no longer beats
    // the best. The best set so far stands when the tries run out.
    const rest = [0];
    for (const g of grips.slice().reverse()) rest.unshift(rest[0] + g.turns.reduce((sum, t) => sum + t.least, 0));
    const pick = [];
    let best = Infinity, picks = grips.map(() => 0), tries = 0;
    const place = (n, cost) => {
      if (n === grips.length) { best = cost; picks = pick.slice(); return; }
      const g = grips[n], sums = g.cands.map((c, k) => ({ k, sum: g.turns.reduce((v, t) => v + t.cost[k][pick[t.with]], cost + g.bars * c.comfort) }));
      for (const { k, sum } of sums.sort((a, b) => a.sum - b.sum)) {
        if (sum + rest[n + 1] >= best - 1e-9 || ++tries > TRIES) return;
        pick[n] = k;
        place(n + 1, sum);
      }
    };
    place(0, 0);
    const chosen = at.map((n) => grips[n].cands[picks[n]]);
    const out = seq.map((g) => g);
    for (let i = 0; i < M; i++) {
      const orig = seq[idx[i]], fg = chosen[i].fingers.slice();
      const trPrev = i > 0 ? transitionCost(seq[idx[i - 1]].frets, chosen[i - 1].fingers, orig.frets, fg) : (loop ? transitionCost(seq[idx[M - 1]].frets, chosen[M - 1].fingers, orig.frets, fg) : null);
      const trNext = i + 1 < M ? transitionCost(orig.frets, fg, seq[idx[i + 1]].frets, chosen[i + 1].fingers) : (loop ? transitionCost(orig.frets, fg, seq[idx[0]].frets, chosen[0].fingers) : null);
      const anchorsPrev = trPrev ? trPrev.anchors.flatMap((a) => a.strings) : [];
      const anchorsNext = trNext ? trNext.anchors.flatMap((a) => a.strings) : [];
      const slidesPrev = trPrev ? trPrev.slides.flatMap((s) => s.strings) : [];
      const slidesNext = trNext ? trNext.slides.flatMap((s) => s.strings) : [];
      const parts = [];
      const allAnch = [...(trPrev ? trPrev.anchors : []), ...(trNext ? trNext.anchors : [])];
      const uniqAF = [...new Set(allAnch.map((a) => a.finger))];
      if (uniqAF.length) parts.push(`Finger${uniqAF.length > 1 ? 's' : ''} ${uniqAF.join(' & ')} stay${uniqAF.length > 1 ? '' : 's'}`);
      const allSl = [...(trPrev ? trPrev.slides : []), ...(trNext ? trNext.slides : [])];
      const uniqSF = [...new Set(allSl.map((s) => s.finger))];
      if (uniqSF.length) parts.push(`Finger${uniqSF.length > 1 ? 's' : ''} ${uniqSF.join(' & ')} slide${uniqSF.length > 1 ? '' : 's'}`);
      if (!parts.length && ((trPrev && trPrev.block) || (trNext && trNext.block))) parts.push('Block shift');
      const changed = !chosen[i].isDefault;
      const barre = barreForFingers(orig.frets.map((x) => (x == null || x < 0 ? null : x)), fg);
      out[idx[i]] = Object.assign({}, orig, {
        fingers: fg,
        barre,
        opt: { changed, anchorsPrev, anchorsNext, slidesPrev, slidesNext, summary: parts.join(' · ') },
      });
    }
    return out;
  }
  function optimizeForContext(g, { prev = null, next = null } = {}) {
    if (!g) return g;
    const seq = [], pos = prev ? 1 : 0;
    if (prev) seq.push(prev);
    seq.push(g);
    if (next) seq.push(next);
    if (seq.length < 2) return Object.assign({}, g, { opt: { changed: false, anchorsPrev: [], anchorsNext: [], slidesPrev: [], slidesNext: [], summary: '' } });
    return optimizeFingering(seq, { refinger: g })[pos];
  }
  function spellPc(pc, chordObj) {
    const p = mod(pc, 12);
    const hit = chordObj && chordObj.tones && chordObj.tones.find((t) => t.pc === p);
    return nm(hit ? hit.n : parseNote(ROOT_MAJ[p]));
  }

  const capoShiftAt = (I, s, cp) => Math.max(0, (cp || 0) - ((I && I.starts && I.starts[s]) || 0));
  const API = { fwVoice, drillGrip, triadNear, pick, fromTones, identifyChords, capoShiftAt, validFingerings, fingeringComfort, transitionCost, barreForFingers, optimizeFingering, optimizeForContext, spellPc, QUALS, QBY, GROUPS, PICK, COMMON, FAMS, parse, make, note, nm, rootFor, voicings, primary, inst, keyChords, invName, posText, setName, num, mod, ROOT_MAJ, ROOT_MIN, parseNote };
  root.IntervalChords = API;
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }

  // ================================================================================================ the place
  root.IVCH = function (h) {
    const l = h.el || h.l, be = h.setChildren || h.be, W = h.button || h.W, Be = h.icon || h.Be;
    const MEM = 'interval.chords.v1', API_ = h.api;
    let mem = {};
    try { mem = JSON.parse((typeof IntervalStore!=="undefined"?IntervalStore.get(MEM):localStorage.getItem(MEM)) || '{}') || {}; } catch (e) { mem = {}; }
    const save = () => { try { (typeof IntervalStore!=="undefined"?IntervalStore.set(MEM, JSON.stringify(mem)):localStorage.setItem(MEM, JSON.stringify(mem))); } catch (e) {} };
    const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const sup = (t) => esc(t).replace(/([♭♯𝄫𝄪])/g, '<span class="fw-c-acc">$1</span>');
    const ctxInst = () => inst();
    const instLine = (I) => { const t = I.tuning || {}; return `${I.name}${t.name && !/^standard$/i.test(t.id) ? ' · ' + t.name : ' · standard tuning'}`; };
    let io = null;
    // charts mount when they come near the screen, so a page of grips costs only what is seen
    function lazy(card, mount) {
      if (!('IntersectionObserver' in window)) { mount(); return; }
      if (!io) io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); const m = e.target.__mount; e.target.__mount = null; m && m(); } }, { rootMargin: '240px 320px' });
      card.__mount = mount; io.observe(card);
    }
    const capoNow = () => { try { return Math.max(0, +API_.context.get().capo || 0); } catch (e) { return 0; } };
    // F-072: a capo shifts string s by max(0, capo - starts[s]) so a banjo's short 5th string (starts=5) stays G4 under capo 2, matching the neck model's lowFret rule
    const capoShift = (I, s, cp) => Math.max(0, (cp || 0) - ((I && I.starts && I.starts[s]) || 0));
    const capoMidis = (g, I, cp) => g.midis.map((m, s) => (m === null ? null : m + capoShift(I, s, cp)));
    function chart(g, { caption = '', sub = '', sym = '', I = null, rowBase, anchors = null, slides = null, chordObj = null } = {}) {
      const FW = root.FWChart;
      const fig = document.createElement('figure');
      fig.className = 'fw-chart ivc-chart';
      if (!FW || !FW.svg) { fig.textContent = g.frets.map((f) => (f === null ? 'x' : f)).join(' '); return fig; }
      const v = { frets: g.frets, fingers: g.fingers, barre: g.barre, base: g.base, rows: g.rows, midis: g.midis, tones: g.tones };
      fig.dataset.sym = sym;
      // trust v1 + F-072: a chart sounds what the hand would sound, respecting each string's start fret (banjo short 5th string).
      const cp = capoNow(), instRef = I || ctxInst(), ms = capoMidis(g, instRef, cp);
      fig.dataset.midis = ms.map((m) => (m === null ? '' : m)).join(',');
      fig.dataset.pcs = ms.filter((m) => m !== null).map((m) => mod(m, 12)).join(',');
      fig.setAttribute('role', 'button');
      fig.tabIndex = 0;
      const fingers = g.fingers.map((f,s) => f > 0 ? `string ${g.frets.length-s}, finger ${f}` : '').filter(Boolean);
      const roots = g.tones.flatMap((t,s) => t === 'R' ? [g.frets.length-s] : []);
      fig.setAttribute('aria-label', `Hear ${sym}${caption && caption !== sym ? ' · ' + caption : ''}${sub ? ', ' + sub : ''} · strings ${g.frets.map((f) => (f === null ? 'x' : f)).join(' ')}.` +
        (roots.length ? ' Root on ' + (roots.length === 1 ? 'string ' : 'strings ') + roots.join(', ') + '. ' : ' ') + fingers.join('. '));
      const speaker = root.IntervalIcons.render('sound', null, 'ivc-listen');
      const underLabels = mem.labels === 'notes' ? ms.map((m) => (m === null ? '' : spellPc(m, cp ? null : chordObj))) : undefined;
      fig.innerHTML = (caption || sub ? `<figcaption title="Hear the chord"><b>${sup(caption)}</b>${sub ? `<i>${esc(sub)}</i>` : ''}${speaker}</figcaption>` : '') + FW.svg(v, { pitches: ms, rowBase, underLabels, anchors, slides });
      fig.addEventListener('click', e => { if (!root.IntervalLight || e.detail === 0) hear(fig); });
      fig.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault(); e.stopPropagation();
        if (!e.repeat) hear(fig);
      });
      return fig;
    }
    function describeGrip(c,g,family) {
      const caption = g.label || invName(c,g);
      if (family === 'open') {
        if (caption === 'Open') return { caption:c.sym, sub:'Open position' };
        // Preserve shape names on transposed instruments. Only a literal
        // slash chord labels the bass by its written pitch.
        const slash = g.slash && caption.includes('/') && parse(caption);
        const bass = slash?.bass ? nm(slash.bass) : g.bass === '1' ? 'Root' : g.bass;
        return { caption, sub:g.slash ? bass + ' in the bass' : '' };
      }
      const sub = [g.nopos ? '' : posText(g), g.stretch ? 'stretch' : ''].filter(Boolean).join(' · ');
      return { caption, sub };
    }
    function chartKey() {
      const enlarge = l('input', { type:'checkbox', 'data-k':'ch-large' });
      enlarge.checked = !!mem.largeCharts;
      enlarge.addEventListener('change', () => { mem.largeCharts = enlarge.checked; save(); });
      return l('div', { class:'ivc-chart-key' },
        l('span', { html: (root.IntervalMarks?.symbol('root') || '') + 'R · Root' }),
        l('span', { class:'ivc-key-open' }, 'Open'), l('span', { class:'ivc-key-mute' }, 'Mute'),
        l('label', null, enlarge, 'Large charts'),
        l('span', { class:'ivc-key-note' }, 'Finger numbers inside · intervals below'));
    }
    function hear(fig, opts) {
      if (!fig) return;
      if (root.IntervalLight && root.IntervalLight.strumChart) {
        if (opts && opts.roll) root.IntervalLight.strumChart(fig, true, opts);
        else root.IntervalLight.strumChart(fig, true);
        return;
      }
      const ms = (fig.dataset.midis || '').split(',').filter((x) => x !== '').map(Number);
      const roll = opts && opts.roll ? opts.roll : 0;
      if (roll >= 0.07) {
        ms.forEach((m, i) => setTimeout(() => { try { API_ && API_.audio.audition([m], { src: 'chord' }); } catch (e) {} }, i * roll * 1000));
        return;
      }
      try { API_ && API_.audio.audition(ms, { src: 'chord' }); } catch (e) {}
    }
    const card = (g, c, opts) => {
      const d = l('div', { class: `ivc-card${g.stretch ? ' is-stretch' : ''}` });
      lazy(d, () => { d.replaceChildren(chart(g, Object.assign({ chordObj: c }, opts))); });
      return d;
    };
    const chordLink = (c, extra, next = false) => l('a', { class: 'ivc-name', href: c.href, 'data-k': `ch-go-${c.ascii}`, html: `<span>${sup(c.sym)}</span>` + (extra ? `<small>${esc(extra)}</small>` : '') + (next ? root.IntervalIcons.render('next',14) : '') });
    return {
      // shelf v3: the Library's Chords tab draws chHome itself, so the styles can be asked for on their own
      chCss() { if (!document.getElementById('ivc-css')) { const s = document.createElement('style'); s.id = 'ivc-css'; s.textContent = '@layer components{' + CSS + '}'; document.head.appendChild(s); } },
      chRoute(t, e) {
        this.chCss();
        if (!this.chSub) { this.chSub = true; this.api.context.subscribe(() => { if (this.current === 'chords' && !this.host?.hidden) this.chRender(); }); }
        const was = this.chWant;
        this.chWant = { sym: t[1] ? decodeURIComponent(t[1]) : null, v: e.v || null, q: e.q || null };
        const changed = !was || was.sym !== this.chWant.sym;
        this.current = 'chords';
        this.chRender();
        const m = document.getElementById('iv-main');
        if (changed && m) requestAnimationFrame(() => { m.scrollTop = 0; });
        return true;
      },
      chRender() {
        const w = this.chWant || {}, I = ctxInst();
        const c = w.sym ? parse(w.sym) : null;
        this.api.setTitle('library', c ? c.sym : 'Chord book');
        be(this.view, c ? this.chPage(c, I, w) : this.chHome(I, w));
      },
      // -------------------------------------------------------------- the shelf of chords
      chHome(I, w) {
        const fam = I.family, list = COMMON[fam] || COMMON.guitar;
        const field = l('input', { type: 'search', class: 'ivc-q', placeholder: 'Type a chord: Am7, F♯m, B♭/D…', 'aria-label': 'Find a chord', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'go', 'data-k': 'ch-q' });
        const hint = l('p', { class: 'ivc-qhint', role: 'status', 'aria-live': 'polite' });
        const try_ = () => { const c = parse(field.value); be(hint, field.value.trim() ? (c ? l('a', { href: c.href, class: 'ivc-qgo', 'data-k': 'ch-qgo', html: `Open <b>${sup(c.sym)}</b> · ${esc(c.name)}` }) : 'Not a chord name yet. Try a letter, then a type: Bm7, Csus4, E♭maj7.') : null); };
        field.addEventListener('input', try_);
        field.addEventListener('keydown', (k) => { if (k.key === 'Enter') { const c = parse(field.value); if (c) location.hash = c.href; } });
        // common chords: the chart plays, the name opens the chord
        const common = l('div', { class: 'ivc-grid', role: 'list' }, list.map((s) => {
          const c = parse(s), g = c && primary(c, I);
          if (!g) return null;
          return l('div', { class: 'ivc-tile', role: 'listitem' }, card(g, c, { sym: c.sym }), chordLink(c, null, true));
        }));
        // the key in hand
        let keyRow = null;
        try {
          const cx = this.api.context.get(), sc = h.scale && h.scale(cx.tonic, cx.scale), kc = keyChords(sc);
          if (kc.length) keyRow = l('section', { class: 'ivc-sec', 'aria-labelledby': 'ivc-key-h' },
            l('header', { class: 'ivc-sec-h' }, l('h2', { class: 'iv-h', id: 'ivc-key-h' }, `In ${sc.name ? sc.name() : 'your key'}`), l('span', { class: 'ivc-note' }, 'Change the key at the top of the screen')),
            l('div', { class: 'ivc-keys' }, kc.map((k) => l('div', { class: 'ivc-keychord' }, l('span', { class: 'ivc-roman' }, k.roman), chordLink(k.triad), k.seventh ? chordLink(k.seventh) : null))));
        } catch (e) { keyRow = null; }
        // any chord: a root, then a type
        const pickRoot = mem.root != null ? mem.root : 0;
        const roots = l('div', { class: 'ivc-roots', role: 'group', 'aria-label': 'Root' }, ROOT_MAJ.map((r, pc) => {
          const n = parseNote(r), alt = ROOT_MIN[pc] !== r ? parseNote(ROOT_MIN[pc]) : null;
          return l('button', { type: 'button', class: 'iv-lx-chip ivc-root', 'aria-pressed': String(pc === pickRoot), 'data-k': `ch-root-${pc}`, onclick: () => { mem.root = pc; save(); this.chRender(); const b = this.view.querySelector(`[data-k="ch-root-${pc}"]`); b && b.focus({ preventScroll: true }); }, html: `<span>${sup(nm(n))}${alt ? `<small>${sup(nm(alt))}</small>` : ''}</span>` });
        }));
        const types = l('div', { class: 'ivc-types' }, GROUPS.map((gname) => {
          const qs = QUALS.filter((q) => q.grp === gname);
          return l('div', { class: 'ivc-tgroup' }, l('h3', { class: 'iv-label' }, gname), l('div', { class: 'ivc-tlist' }, qs.map((q) => { const c = make(rootFor(pickRoot, q), q); return l('a', { class: 'ivc-type', href: c.href, 'data-k': `ch-t-${q.ascii || 'maj'}`, html: `<b>${sup(c.sym)}</b><small>${esc(q.name)}</small>` }); })));
        }));
        return l('div', { class: 'ivc' },
          l('nav', { class: 'ivc-crumb' }, W({ k: 'ch-crumb', label: 'Library', icon: 'back', kind: 'is-quiet is-small', href: '#/library' })),
          l('header', { class: 'ivc-top' },
            l('h1', { class: 'iv-h ivc-h1' }, 'Chord book'),
            l('p', { class: 'ivc-lede' }, `Every chord and every way to hold it, worked out for the instrument in your hands: `, l('strong', null, instLine(I)), '. Press a chart to hear it; tap a name to see all its grips.'),
            l('div', { class: 'ivc-search', role: 'search' }, field, hint)),
          l('section', { class: 'ivc-sec', 'aria-labelledby': 'ivc-common-h' },
            l('header', { class: 'ivc-sec-h' }, l('h2', { class: 'iv-h', id: 'ivc-common-h' }, fam === 'bass' ? 'Chords you’ll meet most' : 'The chords you’ll use most'), l('span', { class: 'ivc-note' }, fam === 'bass' ? 'Shown as the chord laid out on the strings' : 'Open grips first')),
            chartKey(), common),
          keyRow,
          l('section', { class: 'ivc-sec', 'aria-labelledby': 'ivc-any-h' },
            l('header', { class: 'ivc-sec-h' }, l('h2', { class: 'iv-h', id: 'ivc-any-h' }, 'Any chord'), l('span', { class: 'ivc-note' }, `${QUALS.length} types on all twelve roots`)),
            roots, types),
          this.chMore(null, I));
      },
      // -------------------------------------------------------------- one chord, every grip
      chPage(c, I, w) {
        const V = voicings(c, I);
        const fams = V ? V.fams : [];
        let cur = fams.find((f) => f.id === (w.v || mem.fam)) || fams[0] || null;
        const tones = c.tones.map((t) => l('span', { class: 'ivc-tone' + (t.deg === '1' ? ' is-root' : ''), html: `<b>${sup(nm(t.n))}</b><small>${esc(t.deg)}</small>` }));
        const aliases = c.q.alias.filter((a) => a.length > 0 && !/^\(|^[a-z]{5,}$/i.test(a)).slice(0, 3).map((a) => nm(c.root) + a);
        const inspectEl = l('span', { class: 'ivc-inspect', role: 'status', 'aria-live': 'polite' });
        const hearBtn = W({ k: 'ch-hear', label: 'Hear it', icon: 'play', kind: 'is-primary is-small', onClick: () => { const f = this.view.querySelector('.ivc-fam .ivc-chart'); if (f) hear(f); else if (V && V.primary) try { API_.audio.audition(capoMidis(V.primary, I, capoNow()).filter((m) => m !== null), { src: 'chord' }); } catch (e) {} } });
        const rollBtn = W({ k: 'ch-roll', label: 'Roll', icon: 'play', kind: 'is-small', onClick: () => { const f = this.view.querySelector('.ivc-fam .ivc-chart'); if (f) hear(f, { roll: 0.145 }); } });
        const labMode = mem.labels === 'notes' ? 'notes' : 'tones';
        const labTog = l('div', { class: 'ivc-labseg', role: 'group', 'aria-label': 'String labels' },
          [['tones', 'Intervals'], ['notes', 'Notes']].map(([val, lab]) => l('button', {
            type: 'button', class: 'iv-lx-chip ivc-labbtn', 'aria-pressed': String(labMode === val), 'data-k': `ch-lab-${val}`,
            onclick: () => { if (labMode === val) return; mem.labels = val; save(); this.chRender(); const b = this.view.querySelector(`[data-k="ch-lab-${val}"]`); b && b.focus({ preventScroll: true }); },
          }, lab)));
        if (!this.chFlow || this.chFlow.sym !== c.ascii) this.chFlow = { sym: c.ascii, from: null, to: null };
        const flowCands = [];
        if (I.family !== 'bass' && !c.bass) {
          const NB = { C: 'G', G: 'D', D: 'A', A: 'E', E: 'B7', Am: 'E', Em: 'C', Dm: 'Am', F: 'C', Fmaj7: 'C', E7: 'A', A7: 'D', D7: 'G', G7: 'C', C7: 'F', B7: 'E', Am7: 'D7', Em7: 'A7', Bm: 'G', 'F#m': 'D', Bb: 'F' };
          const addFlow = (x) => { if (x && !x.bass && x.ascii !== c.ascii && !flowCands.some((y) => y.ascii === x.ascii) && primary(x, I)) flowCands.push(x); };
          const at = (semi, q) => make(rootFor(c.root.pc + semi, QBY.get(q)), q);
          addFlow(NB[c.ascii] ? parse(NB[c.ascii]) : null);
          if (c.q.minor) { addFlow(at(3, '')); addFlow(at(7, '')); addFlow(at(5, 'm')); addFlow(at(10, '')); }
          else { addFlow(at(5, '')); addFlow(at(7, '')); addFlow(at(9, 'm')); addFlow(at(2, 'm')); }
        }
        const prevCh = this.chFlow.from ? parse(this.chFlow.from) : null;
        const nextCh = this.chFlow.to ? parse(this.chFlow.to) : null;
        const prevGrip = prevCh ? primary(prevCh, I) : null;
        const nextGrip = nextCh ? primary(nextCh, I) : null;
        const canFlow = cur && (cur.id === 'open' || cur.id === 'full') && flowCands.length > 0;
        const flowBar = canFlow ? l('div', { class: 'ivc-flow', 'aria-label': 'Optimize fingering for chord flow' },
          [['from', 'From'], ['to', 'To']].map(([dir, lab]) => l('div', { class: 'ivc-flow-row' },
            l('span', { class: 'iv-label ivc-flow-l' }, lab),
            l('div', { class: 'ivc-chips ivc-flow-chips', role: 'group', 'aria-label': `${lab} chord` },
              [null, ...flowCands.slice(0, 5)].map((x) => {
                const val = x ? x.ascii : null, on = this.chFlow[dir] === val;
                return l('button', {
                  type: 'button', class: 'iv-lx-chip ivc-chip ivc-flow-btn', 'aria-pressed': String(on),
                  'data-k': `ch-flow-${dir}-${val || 'none'}`,
                  onclick: () => { this.chFlow[dir] = val; this.chRender(); const b = this.view.querySelector(`[data-k="ch-flow-${dir}-${val || 'none'}"]`); b && b.focus({ preventScroll: true }); },
                  html: x ? `<span>${sup(x.sym)}</span>` : 'None',
                });
              }))))) : null;
        let flowSummary = '';
        // the same root, other types · the same type, other roots
        const sameRoot = l('div', { class: 'ivc-chips', role: 'list', 'aria-label': `Other chords on ${nm(c.root)}` }, PICK.map((id) => {
          const q = QBY.get(id), x = make(c.root, q);
          return l('a', { class: 'iv-lx-chip ivc-chip', role: 'listitem', href: x.href, 'aria-current': q === c.q && !c.bass ? 'true' : null, 'aria-pressed': String(q === c.q && !c.bass), 'data-k': `ch-sr-${q.ascii || 'maj'}`, html: `<span>${sup(x.sym)}</span>` });
        }));
        const sameType = l('div', { class: 'ivc-chips', role: 'list', 'aria-label': `Other ${c.q.name} chords` }, ROOT_MAJ.map((r, pc) => {
          const x = make(rootFor(pc, c.q), c.q);
          return l('a', { class: 'iv-lx-chip ivc-chip', role: 'listitem', href: x.href, 'aria-pressed': String(pc === c.root.pc && !c.bass), 'data-k': `ch-st-${pc}`, html: `<span>${sup(x.sym)}</span>` });
        }));
        const tabs = fams.length > 1 ? l('div', { class: 'ivc-tabs', role: 'tablist', 'aria-label': 'Kinds of grip' }, fams.map((f) => l('button', {
          type: 'button', role: 'tab', class: 'iv-lx-chip ivc-tab', 'aria-selected': String(f === cur), 'aria-pressed': String(f === cur), 'data-k': `ch-fam-${f.id}`,
          onclick: () => { mem.fam = f.id; save(); this.chWant = Object.assign({}, this.chWant, { v: f.id }); history.replaceState(history.state, '', `${c.href}?v=${f.id}`); this.chRender(); const b = this.view.querySelector(`[data-k="ch-fam-${f.id}"]`); b && b.focus({ preventScroll: true }); },
        }, f.title, l('small', null, String(f.count))))) : null;
        const body = cur ? l('section', { class: 'ivc-fam', role: 'tabpanel', 'aria-label': cur.title },
          cur.rows.map((r) => {
            const rowBase = Math.max(...r.grips.map(g => g.base));
            return l('div', { class: 'ivc-rowwrap' },
              r.title ? l('h3', { class: 'iv-label ivc-row-h' }, r.title) : null,
              l('div', { class: 'ivc-row', role: 'list' }, r.grips.map((orig) => {
                const g = canFlow && (prevGrip || nextGrip) ? optimizeForContext(orig, { prev: prevGrip, next: nextGrip }) : orig;
                const opt = g.opt;
                if (opt && opt.summary && !flowSummary) flowSummary = opt.summary;
                const anchors = opt ? [...new Set([...opt.anchorsPrev, ...opt.anchorsNext])] : null;
                const slides = opt ? [...new Set([...opt.slidesPrev, ...opt.slidesNext])] : null;
                const desc = describeGrip(c, g, cur.id);
                const flowTag = opt && (opt.changed || (anchors && anchors.length) || (slides && slides.length)) ? (opt.changed ? 'flow' : 'anchor') : '';
                const subText = [desc.sub, flowTag].filter(Boolean).join(' · ');
                return l('div', { class: 'ivc-slot', role: 'listitem' },
                  card(g, c, { caption: desc.caption, sub: subText, sym: c.sym, rowBase, anchors, slides }));
              })));
          })) : l('p', { class: 'ivc-none' }, `No playable grip for ${c.sym} turned up on this tuning. Try another tuning, or the chord without its extension.`);
        if (cur) body.querySelector('.ivc-rowwrap')?.after(l('p', { class:'ivc-blurb' }, cur.blurb));
        // The grips come first, next to their tabs. The From and To chips re-finger them for a change, so they follow the
        // first row and its note; above it they pushed every grip below the fold on a phone (375 × 667, 19 Dec 2026).
        if (flowBar) { const at = body.querySelector('.ivc-blurb') || body.querySelector('.ivc-rowwrap'); if (at) at.after(flowBar); else body.prepend(flowBar); }
        if (flowBar && (prevGrip || nextGrip)) {
          const seqLab = [prevCh ? prevCh.sym : null, c.sym, nextCh ? nextCh.sym : null].filter(Boolean).join(' → ');
          flowBar.append(l('p', { class: 'ivc-note ivc-flow-note' }, `${seqLab}${flowSummary ? ': ' + flowSummary : ': standard fingering holds cleanly'}`));
        }
        const capo = (() => { try { return +this.api.context.get().capo || 0; } catch (e) { return 0; } })();
        const from = this.api.libraryOrigin?.();
        const back = from && from.label !== 'Library' && from.label !== 'Chord' &&
          W({ k:'ch-origin', label:from.label, icon:'back', kind:'is-quiet is-small', href:from.href });
        if (back) back.setAttribute('aria-label', from.label + ' · Back to ' + from.title);
        const page = l('div', { class: 'ivc ivc-page' },
          l('nav', { class: 'ivc-crumb', 'aria-label':'Return or browse chords' }, back || null,
            W({ k: 'ch-back', label: 'Chord book', icon: back ? 'library' : 'back', kind: 'is-quiet is-small', href: '#/library/chords' })),
          l('header', { class: 'ivc-head' },
            l('div', { class: 'ivc-title' },
              l('h1', { class: 'iv-h ivc-h1', html: sup(c.sym) }),
              l('p', { class: 'ivc-sub' }, c.name + (aliases.length ? ` · also written ${aliases.join(', ')}` : ''))),
            l('div', { class: 'ivc-tones', 'aria-label': 'The notes in the chord' }, tones),
            l('div', { class: 'ivc-acts' }, hearBtn, rollBtn, labTog, l('span', { class: 'ivc-count' }, V ? `${V.count} grips on ${instLine(I)}` : ''), inspectEl)),
          c.bass ? l('p', { class: 'ivc-note ivc-slash' }, `${nm(c.bass)} in the bass under ${nm(c.root)}${c.q.sfx}. `, l('a', { href: make(c.root, c.q).href }, `All ${make(c.root, c.q).sym} grips`), ' · ', l('a', { href: '#/library/E03.first-inversion.1' }, 'Why is G/B still a G chord?')) : null,
          capo ? l('p', { class: 'ivc-note' }, `Capo ${capo}: the shapes keep their names; full strings sound ${capo} fret${capo > 1 ? 's' : ''} higher.` + (I.starts.some((st) => st > 0 && capo <= st) ? ' The short 5th string stays open unless spiked or capoed.' : '')) : null,
          l('section', { class: 'ivc-famwrap' }, tabs, chartKey(), body),
          l('section', { class: 'ivc-sec ivc-nav' },
            l('h2', { class: 'iv-label' }, `More on ${nm(c.root)}`), sameRoot,
            l('h2', { class: 'iv-label' }, `More ${c.q.name} chords`), sameType),
          this.chMore(c, I, cur));
        page.addEventListener('fw-chart-inspect', (ev) => {
          const d = ev.detail || {};
          if (d.midi == null) { inspectEl.textContent = ''; return; }
          const cp = capoNow();
          const semi = mod(d.midi - cp - c.root.pc, 12);
          const deg = semi === 0 ? 'R' : degOf(c, semi);
          inspectEl.textContent = `${spellPc(d.midi, cp ? null : c)} · ${deg}`;
        });
        return page;
      },
      // -------------------------------------------------------------- related chords, tools and reading
      chMore(c, I, cur) {
        const fam = I.family, gtr = fam === 'guitar', uke = fam === 'ukulele';
        const read = [], tools = [];
        const R = (id, why) => { if (this.byId && this.byId.has(id) && !read.some((x) => x[0] === id)) read.push([id, why]); };
        R('E03', 'What a chord is made of, and how to read its name');
        if (c && (c.bass || (cur && /triad|drop/.test(cur.id)))) R('E03.first-inversion.1', 'Why a chord keeps its name when the bass changes');
        if (gtr && (!c || (cur && cur.id === 'full'))) R('LX-CAGED', 'The five shapes are one chord in five places');
        if (gtr && cur && cur.id === 'triad') R('N06', 'Three notes on three strings');
        if (c && /7|9|11|13|6/.test(c.q.id)) R('E09', 'Move between chords by the smallest steps');
        if (gtr && c && c.q.id === '5') R('B12', 'Play a power chord');
        if (gtr && cur && cur.id === 'full') R('B13', 'Play your first barre chord');
        if (gtr && cur && cur.id === 'arp') R('N15', 'The notes of the chord, one at a time');
        if (fam === 'bass') R('bs02', 'Root and fifth, the two notes to start with');
        if (gtr && !c) R('B03', 'Play your first two chords');
        if (uke && !c) R('u03', 'Play C and Am chords');
        if (gtr) R('E15', 'Turn a chord chart into a part');
        R('E08', 'Where chords want to go next');
        const dk = fam !== 'bass';
        const NB = { C: 'G', G: 'D', D: 'A', A: 'E', E: 'B7', Am: 'E', Em: 'C', Dm: 'Am', F: 'C', Fmaj7: 'C', E7: 'A', A7: 'D', D7: 'G', G7: 'C', C7: 'F', B7: 'E', Am7: 'D7', Em7: 'A7', Bm: 'G', 'F#m': 'D', Bb: 'F' };
        let chg = null;
        if (c && dk && !c.bass) {
          const me = c.ascii, id = c.q.id;
          const toQ = /^(7|9|13|7b9|7#9|7sus4|7#5|11)$/.test(id) ? '' : id === 'm7b5' ? '7' : /^dim/.test(id) || c.q.minor ? 'm' : '';
          const cands = [];
          const meet = (x) => { if (x && !x.bass && x.ascii !== me && !cands.some((y) => y.ascii === x.ascii) && primary(x, I)) cands.push(x); };
          const at = (semi, q) => make(rootFor(c.root.pc + semi, QBY.get(q)), q);
          meet(NB[me] ? parse(NB[me]) : at(5, toQ));
          // the chord a fifth below and a fifth above, and the relative minor or major
          if (c.q.minor) { meet(at(3, '')); meet(at(7, '')); meet(at(5, 'm')); } else { meet(at(7, '')); meet(at(5, '')); meet(at(9, 'm')); }
          chg = l('section', { class: 'iv-lx-box ivc-box ivc-chg', 'aria-labelledby': 'ivc-chg-h' },
            l('h2', { class: 'iv-h', id: 'ivc-chg-h' }, 'Related chords'),
            l('div', { class: 'ivc-chips ivc-chg-pairs' }, cands.slice(0, 3).map((x) => l('a', { class: 'iv-lx-chip ivc-chip', href: x.href, 'data-k': `ch-chg-${x.ascii}`, html: `<span>${sup(x.sym)}</span>` }))));
        }
        // Only compare a chord that can be named and played as written.
        const root = c && nm(c.root, true);
        const from = c && ({ '': 'maj', m: 'min', sus2: 'sus2', sus4: 'sus4', aug: 'aug', dim: 'dim' })[c.q.id];
        const pair = from && !c.bass && window.IVTools?.roots.includes(root)
          ? window.IVTools.compare({ root, from, to: from === 'maj' || from === 'dim' ? 'min' : 'maj' }) : null;
        if (pair || !c) tools.push(W({ k: 'ch-compare', label: pair ? pair.label : 'Compare chords', icon: 'changes', kind: 'is-small', href: pair ? pair.href : '#/practice/compare' }));
        tools.push(W({ k: 'ch-common', label: 'Common tones on the neck', icon: 'fretboard', kind: 'is-small is-quiet', href: '#/fretboard/common' }));
        if (c) tools.push(W({ k: 'ch-jam', label: 'Jam over chords', icon: 'jam', kind: 'is-small is-quiet', href: '#/jam' }));
        return l('div', { class: 'ivc-more' },
          chg,
          l('section', { class: 'iv-lx-box ivc-box', 'aria-labelledby': 'ivc-tools-h' }, l('h2', { class: 'iv-h', id: 'ivc-tools-h' }, 'Tools'), l('div', { class: 'ivc-acts' }, tools)),
          read.length ? l('section', { class: 'iv-lx-box ivc-box', 'aria-labelledby': 'ivc-read-h' }, l('h2', { class: 'iv-h', id: 'ivc-read-h' }, 'Read'),
            l('ul', { class: 'ivc-read' }, read.slice(0, 5).map(([id, why]) => l('li', null, l('a', { href: `#/library/${id}`, 'data-k': `ch-read-${id}` }, l('strong', null, this.byId.get(id).title), l('span', null, why)))))) : null);
      },
    };
  };

  const CSS = `
.iv .ivc{max-width:1180px;margin:0 auto;padding:clamp(12px,calc(3*var(--iv-vw,1vw)),28px) clamp(14px,calc(3*var(--iv-vw,1vw)),32px) 80px;color:var(--c-ink,var(--iv-ink))}
.iv .ivc-crumb{margin:0 0 6px;font-size:14px}
.iv .ivc-crumb a{color:var(--c-ink-2,var(--iv-ink-2));text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
.iv .ivc-crumb a:hover{color:var(--c-ink,var(--iv-ink))}
.iv .ivc-top{display:grid;gap:12px;margin:0 0 22px}
.iv .ivc-h1{font-family:var(--iv-serif);font-size:clamp(30px,calc(4.6*var(--iv-vw,1vw)),44px);line-height:1.02;margin:0;letter-spacing:-.01em;font-weight:400}
.iv .ivc-h1 .fw-c-acc{font-size:.72em;position:relative;top:-.34em;margin-left:.03em}
.iv .ivc-lede{margin:0;max-width:62ch;color:var(--c-ink-2,var(--iv-ink-2));font-size:16px;line-height:1.45}
.iv .ivc-lede strong{color:var(--c-ink,var(--iv-ink));font-weight:600}
.iv .ivc-search{display:grid;gap:6px;max-width:560px}
.iv .ivc-q{width:100%;min-height:50px;padding:0 16px;border:1px solid var(--iv-line);border-radius:12px;background:var(--c-raised,var(--iv-surface));color:var(--c-ink,var(--iv-ink));font:inherit;font-size:17px;-webkit-appearance:none;appearance:none}
.iv .ivc-q:focus-visible{outline:2px solid var(--c-ink,var(--iv-ink));outline-offset:1px}
.iv .ivc-qhint{margin:0;min-height:22px;font-size:14px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-qgo{color:var(--c-ink,var(--iv-ink));display:inline-flex;align-items:baseline;gap:6px;min-height:32px}
.iv .ivc-qgo b{font-family:var(--iv-serif);font-weight:400;font-size:19px}
.iv .ivc-sec{margin:0 0 30px}
.iv .ivc-sec-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0 0 12px}
.iv .ivc-sec-h h2{font-size:clamp(20px,calc(2.6*var(--iv-vw,1vw)),24px);margin:0}
.iv .ivc-note{font-size:13px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:14px 12px}
.iv .ivc-tile{display:grid;justify-items:center;gap:6px;min-width:0}
.iv .ivc-card{min-height:132px;min-width:104px;display:grid;place-items:start center}
.iv .ivc-card:has(> figure){min-height:0}
.iv .ivc-card .fw-chart{width:112px}
.iv .ivc-name{display:inline-flex;align-items:baseline;gap:5px;min-height:36px;padding:4px 10px;color:var(--c-ink,var(--iv-ink));text-decoration:none;font-family:var(--iv-serif);font-size:18px;border-radius:9px;border:1px solid transparent;transition:background-color .14s,border-color .14s}
.iv .ivc-name small{font-family:var(--iv-sans);font-size:12px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-name:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
.iv .ivc-tile .ivc-name svg{align-self:center;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-tile .ivc-name:hover,.iv .ivc-tile .ivc-name:focus-visible{text-decoration:none;background:var(--c-raised,var(--iv-surface));border-color:var(--iv-rule);box-shadow:var(--cp-edge,inset 0 0 0 1px var(--iv-rule))}
.iv .ivc-name .fw-c-acc,.iv .ivc-type .fw-c-acc,.iv .ivc-chip .fw-c-acc,.iv .ivc-tone .fw-c-acc,.iv .ivc-root .fw-c-acc{font-size:.8em;position:relative;top:-.3em}
.iv .ivc-tile .fw-chart figcaption{display:none}
.iv .ivc-keys{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none}
.iv .ivc-keys::-webkit-scrollbar{display:none}
.iv .ivc-keychord{flex:none;display:grid;justify-items:center;gap:0;min-width:74px;padding:8px 6px 6px;border-radius:12px;background:var(--c-raised,var(--iv-surface));box-shadow:var(--cp-edge,inset 0 0 0 1px var(--iv-line)),var(--cp-laid,0 1px 0 var(--iv-rule))}
.iv .ivc-roman{font-family:var(--iv-serif);font-size:13px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-keychord .ivc-name{font-size:17px;min-height:32px}
.iv .ivc-keychord .ivc-name + .ivc-name{font-size:14px;min-height:28px;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .ivc-roots{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.iv .ivc-root{min-width:52px;justify-content:center;font-family:var(--iv-serif);font-size:17px}
.iv .ivc-root small{font-family:var(--iv-sans);font-size:11px;margin-left:2px}
.iv .ivc-types{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px 22px}
.iv .ivc-tgroup h3{margin:0 0 6px}
.iv .ivc-tlist{display:grid;gap:2px}
.iv .ivc-type{display:flex;align-items:baseline;gap:10px;min-height:40px;padding:4px 8px;margin:0 -8px;border-radius:8px;color:var(--c-ink,var(--iv-ink));text-decoration:none}
.iv .ivc-type b{font-family:var(--iv-serif);font-weight:400;font-size:18px;min-width:76px}
.iv .ivc-type small{font-size:13px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-type:hover{background:var(--c-sunken,var(--iv-sunken))}
.iv .ivc-head{display:grid;gap:12px;margin:0 0 18px}
.iv .ivc-sub{margin:4px 0 0;color:var(--c-ink-2,var(--iv-ink-2));font-size:15px}
.iv .ivc-tones{display:flex;flex-wrap:wrap;gap:8px}
.iv .ivc-tone{display:grid;justify-items:center;min-width:46px;padding:6px 8px 5px;border-radius:10px;background:var(--c-raised,var(--iv-surface));box-shadow:var(--cp-edge,inset 0 0 0 1px var(--iv-line)),var(--cp-laid,0 1px 0 var(--iv-rule))}
.iv .ivc-tone b{font-family:var(--iv-serif);font-weight:400;font-size:20px;line-height:1.1}
.iv .ivc-tone small{font-size:12px;color:var(--c-ink-3,var(--iv-ink-3));font-variant-numeric:tabular-nums}
.iv .ivc-tone.is-root small{color:var(--mark-degree,var(--udf-tonic));font-weight:700}
.iv .ivc-chart-key{display:flex;flex-wrap:wrap;align-items:center;gap:0 16px;margin:4px 0 14px;padding-block:2px;border-block:1px solid var(--iv-rule);font-size:14px;line-height:1.4;color:var(--iv-ink)}
.iv .ivc-chart-key span{display:inline-flex;align-items:center;gap:5px;font-weight:550}
.iv .ivc-key-open::before{content:'';box-sizing:border-box;width:12px;height:12px;border:2px solid;border-radius:50%}
.iv .ivc-key-mute::before{content:'×';font:700 19px/1 var(--iv-sans)}
.iv .ivc-chart-key label{order:1;display:inline-flex;align-items:center;gap:7px;min-height:44px;margin-left:auto;cursor:pointer;font-weight:600}
.iv .ivc-chart-key input{width:17px;height:17px;margin:0;accent-color:var(--iv-ink)}
.iv .ivc-chart-key .ivc-key-note{font-weight:400;color:var(--iv-ink-2)}
@media(max-width:750px){
  .iv .ivc-chart-key{column-gap:10px;font-size:13px}
  .iv .ivc-chart-key .ivc-key-note{order:2;width:100%;padding-bottom:8px}
}
.iv .ivc-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.iv .ivc-labseg{display:inline-flex;gap:4px}
.iv .ivc-labbtn{min-height:34px;font-size:13px;padding:0 10px}
.iv .ivc-inspect{font-family:var(--iv-sans);font-size:13px;font-weight:600;color:var(--c-ink-2,var(--iv-ink-2));min-height:20px;font-variant-numeric:tabular-nums}
.iv .ivc-flow{display:grid;gap:6px;margin:0 0 14px;padding:10px 14px;border-radius:12px;background:var(--c-sunken,var(--iv-sunken))}
.iv .ivc-flow-row{display:flex;align-items:center;gap:8px;min-width:0}
.iv .ivc-flow-l{min-width:40px;margin:0}
.iv .ivc-flow-chips{flex-wrap:wrap;overflow:visible;padding:4px 4px}
.iv .ivc-flow-btn{min-height:34px;padding:0 10px;font-size:14px}
.iv .ivc-flow-note{margin:2px 0 0;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .ivc-count{font-size:13px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-slash{margin:-6px 0 14px}
.iv .ivc-tabs{display:flex;gap:8px;overflow-x:auto;padding:8px 2px 8px;margin:0 -2px 6px;scrollbar-width:none;position:sticky;top:0;z-index: calc(var(--z-base) + 1);background:var(--c-paper,var(--iv-paper))}
.iv .ivc-famwrap{margin:0 0 26px}
.iv .ivc-tabs::-webkit-scrollbar{display:none}
.iv .ivc-tab small{font-size:12px;font-variant-numeric:tabular-nums;opacity:.75}
.iv .ivc-blurb{margin:4px 0 14px;max-width:62ch;color:var(--c-ink-2,var(--iv-ink-2));font-size:15px;line-height:1.45}
.iv .ivc-rowwrap{margin:0 0 18px}
.iv .ivc-row-h{margin:0 0 6px}
.iv .ivc-row{display:flex;gap:12px;overflow-x:auto;overscroll-behavior-x:contain;padding:2px 2px 10px;scroll-snap-type:x proximity;scrollbar-width:thin}
.iv .ivc-slot{flex:none;display:grid;scroll-snap-align:start}
.iv .ivc-slot .ivc-card{min-height:176px;align-items:stretch}
.iv .ivc-slot .fw-chart{grid-template-rows:auto 1fr;align-items:center}
.iv .ivc-slot .fw-chart figcaption{position:relative;width:100%;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-height:40px;padding:0 24px 0 4px;box-sizing:border-box;text-align:left}
.iv .ivc-slot .fw-chart figcaption b{font-family:var(--iv-sans);font-size:15px;font-weight:650;letter-spacing:0}
.iv .ivc-listen{position:absolute;right:3px;top:50%;transform:translateY(-50%);width:19px;height:19px;color:var(--iv-ink-2)}
.iv .ivc-chart:is(:hover,:focus-visible) .ivc-listen{color:var(--press-chord)}
.iv .ivc-slot .fw-chart figcaption i{font-family:var(--iv-sans);font-style:normal;font-size:12px}
.iv .ivc-card.is-stretch .fw-chart figcaption i{color:var(--c-ink-2,var(--iv-ink-2))}
.iv .ivc-none{color:var(--c-ink-2,var(--iv-ink-2))}
.iv .ivc-nav{display:grid;gap:8px;margin-top:8px}
.iv .ivc-nav h2{margin:8px 0 0}
.iv .ivc-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none}
.iv .ivc-chips::-webkit-scrollbar{display:none}
.iv .ivc-chip{flex:none;text-decoration:none;font-family:var(--iv-serif);font-size:16px}
.iv .ivc-chg-pairs{flex-wrap:wrap;overflow:visible;margin:0}
.iv .ivc-chg .ivc-note{display:block;margin:-4px 0 10px}
.iv .ivc-more{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:10px}
.iv .ivc-box h2{font-size:20px;margin:0 0 10px}
.iv .ivc-read{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.iv .ivc-read a{display:grid;gap:1px;padding:8px 0;min-height:44px;color:var(--c-ink,var(--iv-ink));text-decoration:none;border-bottom:1px solid var(--iv-rule)}
.iv .ivc-read li:last-child a{border-bottom:0}
.iv .ivc-read strong{font-weight:600}
.iv .ivc-read span{font-size:13px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivc-read a:hover strong{text-decoration:underline;text-underline-offset:3px}
@media (min-width: 1100px) {.iv .ivc-fam .ivc-card .fw-chart{width:168px}.iv .ivc-fam .ivc-card .fw-chart-svg{max-width:156px}.iv .ivc-fam .ivc-card{min-width:156px}.iv .ivc-fam .ivc-slot .ivc-card{min-height:250px}}
@media (max-width: 640px) {
  .iv .ivc-grid{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:12px 8px}
  .iv .ivc-card .fw-chart{width:100px}
  .iv .ivc-card{min-width:96px;min-height:140px}
  .iv .ivc-types{grid-template-columns:1fr}
  .iv .ivc-row{margin:0 calc(-1 * clamp(14px,calc(3*var(--iv-vw,1vw)),32px));padding-left:clamp(14px,calc(3*var(--iv-vw,1vw)),32px);padding-right:clamp(14px,calc(3*var(--iv-vw,1vw)),32px);scroll-padding-left:clamp(14px,calc(3*var(--iv-vw,1vw)),32px)}
  .iv .ivc-flow{padding-inline:10px}
  .iv .ivc-flow-chips{flex:1 1 auto;min-width:0;flex-wrap:nowrap;overflow-x:auto}
}
`;
})(typeof window !== 'undefined' ? window : globalThis);
