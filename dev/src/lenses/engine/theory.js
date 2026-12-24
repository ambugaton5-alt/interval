/* Interval · Lenses — theory core
   Registered pitch, spelling, scales, tunings, intervals and chords.
   Identifiers match the UDF/Interval engine (scale ids, tuning ids, tonic {letter, acc}). */
(function (IL) {
  'use strict';
  // C1 (QC:T02/T03): share canonical pitch-name tables with window.IntervalPitch when present
  const PITCH = (typeof window !== 'undefined' && window.IntervalPitch)
    || (typeof globalThis !== 'undefined' && globalThis.IntervalPitch)
    || null;
  const LETTERS = (PITCH && Array.isArray(PITCH.LETTERS) && PITCH.LETTERS.length === 7)
    ? PITCH.LETTERS.slice()
    : ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
  const pcName = (pc, prefer) => {
    const i = mod(pc, 12);
    if (PITCH && typeof PITCH.pcName === 'function') return PITCH.pcName(i, prefer);
    const SH = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    const FL = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    const MX = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    return (prefer === 'sharp' ? SH : prefer === 'flat' ? FL : MX)[i];
  };
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const mod = (a, n) => ((a % n) + n) % n;
  const ACC = { '-2': '\u{1D12B}', '-1': '♭', '0': '', '1': '♯', '2': '\u{1D12A}' };

  const SCALES = [
    { id: 'major', name: 'Major', alt: 'Ionian', steps: [0, 2, 4, 5, 7, 9, 11], family: 'diatonic', quality: 'maj' },
    { id: 'minor', name: 'Natural minor', alt: 'Aeolian', steps: [0, 2, 3, 5, 7, 8, 10], family: 'diatonic', quality: 'min' },
    { id: 'majorPentatonic', name: 'Major pentatonic', steps: [0, 2, 4, 7, 9], letters: [0, 1, 2, 4, 5], family: 'pentatonic', quality: 'maj' },
    { id: 'minorPentatonic', name: 'Minor pentatonic', steps: [0, 3, 5, 7, 10], letters: [0, 2, 3, 4, 6], family: 'pentatonic', quality: 'min' },
    { id: 'dorian', name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10], family: 'diatonic', quality: 'min' },
    { id: 'mixolydian', name: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10], family: 'diatonic', quality: 'maj' },
    { id: 'lydian', name: 'Lydian', steps: [0, 2, 4, 6, 7, 9, 11], family: 'diatonic', quality: 'maj' },
    { id: 'phrygian', name: 'Phrygian', steps: [0, 1, 3, 5, 7, 8, 10], family: 'diatonic', quality: 'min' },
    { id: 'harmonicMinor', name: 'Harmonic minor', steps: [0, 2, 3, 5, 7, 8, 11], family: 'minor', quality: 'min' },
    { id: 'locrian', name: 'Locrian', steps: [0, 1, 3, 5, 6, 8, 10], family: 'diatonic', quality: 'min' },
    { id: 'melodicMinor', name: 'Melodic minor', steps: [0, 2, 3, 5, 7, 9, 11], family: 'minor', quality: 'min' },
    { id: 'phrygianDominant', name: 'Phrygian dominant', steps: [0, 1, 4, 5, 7, 8, 10], family: 'minor', quality: 'maj' },
  ];
  const SCALE = Object.fromEntries(SCALES.map((s) => [s.id, s]));

  const TUNINGS = [
    { id: 'standard', name: 'Standard', notes: ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'], family: 'guitar' },
    { id: 'dropD', name: 'Drop D', notes: ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'], family: 'guitar' },
    { id: 'dadgad', name: 'DADGAD', notes: ['D2', 'A2', 'D3', 'G3', 'A3', 'D4'], family: 'guitar' },
    { id: 'openG', name: 'Open G', notes: ['D2', 'G2', 'D3', 'G3', 'B3', 'D4'], family: 'guitar' },
    { id: 'allFourths', name: 'All fourths', notes: ['E2', 'A2', 'D3', 'G3', 'C4', 'F4'], family: 'guitar' },
    { id: 'ukuleleHighG', name: 'Ukulele · high G', notes: ['G4', 'C4', 'E4', 'A4'], family: 'ukulele', reentrant: true },
    { id: 'ukuleleLowG', name: 'Ukulele · low G', notes: ['G3', 'C4', 'E4', 'A4'], family: 'ukulele' },
    { id: 'ukuleleBaritone', name: 'Ukulele · baritone', notes: ['D3', 'G3', 'B3', 'E4'], family: 'ukulele' },
    { id: 'ukuleleD', name: 'Ukulele · D tuning', notes: ['A4', 'D4', 'F♯4', 'B4'], family: 'ukulele', reentrant: true },
  ];
  const TUNING = Object.fromEntries(TUNINGS.map((t) => [t.id, t]));

  // ---------------------------------------------------------------- spelled notes
  function parseNote(str) {
    const m = /^([A-Ga-g])(♯|♭|#|b|x|bb|\u{1D12A}|\u{1D12B})?(-?\d+)?$/u.exec(String(str).trim());
    if (!m) throw new Error('Bad note ' + str);
    const letter = LETTERS.indexOf(m[1].toUpperCase());
    const a = m[2] || '';
    const acc = { '': 0, '#': 1, '♯': 1, b: -1, '♭': -1, x: 2, '\u{1D12A}': 2, bb: -2, '\u{1D12B}': -2 }[a];
    const sp = { letter, acc };
    if (m[3] === undefined) return { sp };
    const octave = +m[3];
    return { sp, octave, midi: (octave + 1) * 12 + LETTER_PC[letter] + acc };
  }
  const spName = (sp) => LETTERS[sp.letter] + ACC[sp.acc];
  const pcOf = (sp) => mod(LETTER_PC[sp.letter] + sp.acc, 12);
  const octaveOf = (midi, sp) => Math.floor((midi - LETTER_PC[sp.letter] - sp.acc) / 12) - 1;
  const midiName = (midi, sp) => spName(sp) + octaveOf(midi, sp);
  const sameSp = (a, b) => a.letter === b.letter && a.acc === b.acc;

  // ---------------------------------------------------------------- keys
  // A key binds a tonic spelling to a scale; every member keeps its degree family (♭3 stays a third).
  function makeKey(tonic, scaleId) {
    const scale = SCALE[scaleId] || SCALE.major;
    const tpc = pcOf(tonic);
    const letters = scale.letters || [0, 1, 2, 3, 4, 5, 6];
    const degrees = scale.steps.map((st, i) => {
      const letter = mod(tonic.letter + letters[i], 7);
      const pc = mod(tpc + st, 12);
      const acc = mod(pc - LETTER_PC[letter] + 6, 12) - 6;
      const family = letters[i]; // 0..6 = 1..7
      const diff = st - MAJOR[family];
      const label = (diff === 0 ? '' : diff < 0 ? '♭'.repeat(-diff) : '♯'.repeat(diff)) + (family + 1);
      return { i, sp: { letter, acc }, pc, step: st, family, label };
    });
    const byPc = new Map(degrees.map((d) => [d.pc, d]));
    const flatKey = degrees.some((d) => d.sp.acc < 0);
    return { tonic, scale, tpc, degrees, byPc, flatKey, has: (pc) => byPc.has(mod(pc, 12)) };
  }
  function keyName(key) {
    const q = key.scale.id === 'major' ? 'major' : key.scale.id === 'minor' ? 'minor' : key.scale.name.toLowerCase();
    return spName(key.tonic) + ' ' + q;
  }
  // spelling for any pitch class in a key: degree spelling when it belongs, a key-consistent chromatic otherwise
  function spellPc(key, pc) {
    pc = mod(pc, 12);
    const d = key && key.byPc.get(pc);
    if (d) return d.sp;
    const nm = pcName(pc, key && key.flatKey ? 'flat' : 'sharp');
    return parseNote(nm).sp;
  }
  function degreeLabel(key, pc) {
    const d = key.byPc.get(mod(pc, 12));
    if (d) return d.label;
    const st = mod(pc - key.tpc, 12);
    return ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'][st];
  }

  // ---------------------------------------------------------------- instruments and positions
  function makeTuning(id, frets = 22, capo = 0) {
    const t = TUNING[id] || TUNING.standard;
    const open = t.notes.map((n) => parseNote(n));
    return {
      id: t.id, name: t.name, family: t.family, reentrant: !!t.reentrant,
      open: open.map((o) => o.midi), openSp: open.map((o) => o.sp), notes: t.notes.slice(),
      n: open.length, frets, capo, starts: open.map(() => 0), sounding: open.map((o) => o.midi),
    };
  }
  const midiAt = (tun, s, f) => tun.open[s] + f;
  const posId = (p) => `s${p.s}f${p.f}`;
  const parsePos = (id) => { const m = /^s(\d+)f(\d+)$/.exec(id); return m ? { s: +m[1], f: +m[2] } : null; };
  const validFret = (tun, f) => f >= Math.max(0, tun.capo || 0) && f <= tun.frets;
  // trust v1: the one rule for "can a hand play this place". A capo removes the frets behind it and a short string
  // (the banjo's fifth) has no frets below its start. Sound, drawing, hints and grading all ask this, so none of them
  // can name a place the instrument does not have.
  const lowFret = (tun, s) => Math.max(0, tun.capo || 0, (tun.starts && tun.starts[s]) || 0);
  const playable = (tun, s, f) => s >= 0 && s < tun.n && f >= lowFret(tun, s) && f <= tun.frets;

  function stringName(tun, s, style = 'short') {
    const sp = tun.openSp[s];
    const base = spName(sp);
    const dup = tun.openSp.filter((x) => sameSp(x, sp)).length > 1;
    if (!dup) return base;
    if (tun.family === 'ukulele') return base;
    // trust v1: "low" is the string that sounds lower, not the one drawn first. A banjo's short fifth string is drawn
    // beside the lowest string and sounds the highest G on the instrument.
    const snd = tun.sounding || tun.open;
    const same = tun.openSp.map((x, i) => (sameSp(x, sp) ? i : -1)).filter((i) => i >= 0);
    const lowest = same.reduce((a, i) => (snd[i] < snd[a] ? i : a), same[0]);
    const isLow = s === lowest;
    if (style === 'glyph') return isLow ? base : base.toLowerCase();
    return (isLow ? 'low ' : 'high ') + base;
  }
  function stringLabel(tun, s) { // for prose: "G string", "high E string"
    return stringName(tun, s) + ' string';
  }
  function placeText(tun, p) {
    return p.f === ((tun.starts && tun.starts[p.s]) || 0) ? `open ${stringLabel(tun, p.s)}` : `${stringLabel(tun, p.s)}, fret ${p.f}`;
  }

  // all positions with a given registered pitch (exact unisons)
  function positionsOfMidi(tun, midi, range) {
    const out = [];
    const lo = range ? range[0] : 0, hi = range ? range[1] : tun.frets;
    for (let s = 0; s < tun.n; s++) {
      const f = midi - tun.open[s];
      if (f >= lo && f <= hi && playable(tun, s, f)) out.push({ s, f });
    }
    return out;
  }
  function positionsOfPc(tun, pc, range) {
    const out = [];
    const lo = range ? range[0] : 0, hi = range ? range[1] : tun.frets;
    for (let s = 0; s < tun.n; s++)
      for (let f = Math.max(lo, lowFret(tun, s)); f <= hi; f++) if (playable(tun, s, f) && mod(tun.open[s] + f, 12) === mod(pc, 12)) out.push({ s, f });
    return out;
  }
  function relations(tun, p, range) { // exact unisons, octave copies and pitch-class matches stay distinct
    const midi = midiAt(tun, p.s, p.f);
    const unisons = [], octaves = [];
    for (const q of positionsOfPc(tun, mod(midi, 12), range)) {
      if (q.s === p.s && q.f === p.f) continue;
      const m = midiAt(tun, q.s, q.f);
      (m === midi ? unisons : octaves).push({ ...q, midi: m, octaves: (m - midi) / 12 });
    }
    return { midi, unisons, octaves };
  }

  // ---------------------------------------------------------------- intervals
  const NUMBER = ['unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave'];
  const PERFECT = new Set([0, 3, 4]);
  function intervalName(fromSp, fromMidi, toSp, toMidi) {
    const dir = toMidi >= fromMidi ? 1 : -1;
    const semis = Math.abs(toMidi - fromMidi);
    let letterSteps = dir > 0 ? mod(toSp.letter - fromSp.letter, 7) : mod(fromSp.letter - toSp.letter, 7);
    const octs = Math.floor(semis / 12);
    let simple = semis - octs * 12;
    if (letterSteps === 0 && simple > 6 && semis >= 12) { /* octave-ish */ }
    const ref = MAJOR[letterSteps];
    let diff = simple - ref;
    if (diff > 6) diff -= 12;
    if (diff < -6) diff += 12;
    let quality;
    if (PERFECT.has(letterSteps)) quality = diff === 0 ? 'perfect' : diff > 0 ? 'augmented' : 'diminished';
    else quality = diff === 0 ? 'major' : diff === -1 ? 'minor' : diff > 0 ? 'augmented' : 'diminished';
    let number = NUMBER[letterSteps];
    let compoundOct = octs;
    if (letterSteps === 0 && semis >= 12 && diff === 0) { number = 'octave'; compoundOct = octs - 1; }
    const label = (quality === 'perfect' && number === 'unison' ? 'unison' : quality + ' ' + number) + (compoundOct > 0 ? ` + ${compoundOct} octave${compoundOct > 1 ? 's' : ''}` : '');
    return { quality, number, semis, dir, label, short: shortInterval(quality, letterSteps, number) };
  }
  function shortInterval(quality, steps, number) {
    if (number === 'octave') return 'P8';
    const q = { perfect: 'P', major: 'M', minor: 'm', augmented: 'A', diminished: 'd' }[quality];
    return q + (steps + 1);
  }
  const INTERVALS = [
    { id: 'm2', semis: 1, steps: 1, name: 'minor second' }, { id: 'M2', semis: 2, steps: 1, name: 'major second' },
    { id: 'm3', semis: 3, steps: 2, name: 'minor third' }, { id: 'M3', semis: 4, steps: 2, name: 'major third' },
    { id: 'P4', semis: 5, steps: 3, name: 'perfect fourth' }, { id: 'A4', semis: 6, steps: 3, name: 'augmented fourth' },
    { id: 'P5', semis: 7, steps: 4, name: 'perfect fifth' }, { id: 'm6', semis: 8, steps: 5, name: 'minor sixth' },
    { id: 'M6', semis: 9, steps: 5, name: 'major sixth' }, { id: 'm7', semis: 10, steps: 6, name: 'minor seventh' },
    { id: 'M7', semis: 11, steps: 6, name: 'major seventh' }, { id: 'P8', semis: 12, steps: 7, name: 'octave' },
  ];
  function transposeSp(sp, steps, semis) {
    const letter = mod(sp.letter + steps, 7);
    const pc = mod(pcOf(sp) + semis, 12);
    return { letter, acc: mod(pc - LETTER_PC[letter] + 6, 12) - 6 };
  }

  // ---------------------------------------------------------------- chords
  const CHORD_Q = {
    '0,4,7': { sym: '', name: 'major' }, '0,3,7': { sym: 'm', name: 'minor' }, '0,3,6': { sym: '°', name: 'diminished' }, '0,4,8': { sym: '+', name: 'augmented' },
    '0,4,7,11': { sym: 'maj7', name: 'major seventh' }, '0,3,7,10': { sym: 'm7', name: 'minor seventh' }, '0,4,7,10': { sym: '7', name: 'dominant seventh' },
    '0,3,6,10': { sym: 'ø7', name: 'half-diminished seventh' }, '0,3,6,9': { sym: '°7', name: 'diminished seventh' }, '0,3,7,11': { sym: 'm(maj7)', name: 'minor-major seventh' },
  };
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function diatonicChord(key, degIndex, sevenths = false) {
    const n = key.degrees.length;
    if (n !== 7) return null;
    const idx = [0, 2, 4].concat(sevenths ? [6] : []).map((k) => (degIndex + k) % 7);
    const tones = idx.map((i) => key.degrees[i]);
    const rootPc = tones[0].pc;
    const ints = tones.map((t) => mod(t.pc - rootPc, 12));
    const q = CHORD_Q[ints.join(',')] || { sym: '?', name: 'chord' };
    const minorish = ints[1] === 3;
    let rn = ROMAN[degIndex];
    if (minorish) rn = rn.toLowerCase();
    if (q.sym === '°' || q.sym === 'ø7' || q.sym === '°7') rn = rn.toLowerCase();
    const suffix = q.sym === '°' ? '°' : q.sym === '+' ? '+' : sevenths ? (q.sym === 'maj7' ? 'maj7' : q.sym === 'ø7' ? 'ø7' : '7') : '';
    return {
      key, degIndex, root: tones[0], tones, ints, quality: q,
      symbol: spName(tones[0].sp) + q.sym, roman: rn + (q.sym === '°' ? '°' : '') + (sevenths && q.sym !== '°' ? suffix : ''),
      roles: tones.map((t, i) => ({ pc: t.pc, sp: t.sp, role: ['R', ints[1] === 3 ? '♭3' : '3', ints[2] === 6 ? '♭5' : ints[2] === 8 ? '♯5' : '5', ints[3] === 10 ? '♭7' : '7'][i] })),
    };
  }
  function chordFromSymbol(sym, key) { // tiny parser for progressions: "G", "Em", "C", "D7", "Am/C"
    const m = /^([A-G])(♯|♭|#|b)?(m7|maj7|m|7|°|dim)?(?:\/([A-G](?:♯|♭|#|b)?))?$/u.exec(sym);
    if (!m) return null;
    const root = parseNote(m[1] + (m[2] || '')).sp;
    const q = m[3] || '';
    const intsBy = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], '°': [0, 3, 6], dim: [0, 3, 6] };
    const stepsBy = { '': [0, 2, 4], m: [0, 2, 4], '7': [0, 2, 4, 6], m7: [0, 2, 4, 6], maj7: [0, 2, 4, 6], '°': [0, 2, 4], dim: [0, 2, 4] };
    const ints = intsBy[q], steps = stepsBy[q];
    const rpc = pcOf(root);
    const roles = ints.map((iv, i) => ({ pc: mod(rpc + iv, 12), sp: transposeSp(root, steps[i], iv), role: ['R', iv === 3 && i === 1 ? '♭3' : '3', iv === 6 ? '♭5' : '5', iv === 10 ? '♭7' : '7'][i] }));
    const bass = m[4] ? parseNote(m[4]).sp : null;
    return { symbol: sym, root: { sp: root, pc: rpc }, roles, ints, bass, minor: ints[1] === 3 };
  }

  // ---------------------------------------------------------------- Interval's theory owner
  // Inside the app the key and the instrument come from Interval itself (fe() and gn()), so the
  // lenses spell, count and tune exactly as every other place does. These adapters only reshape them.
  function keyFromApp(k) {
    const scale = SCALE[k.scale.id] || { id: k.scale.id, name: k.scale.name, alt: k.scale.alt, steps: k.scale.steps, letters: k.scale.letters, family: k.scale.family, quality: (k.scale.steps[2] === 3 || k.scale.steps[1] === 3) ? 'min' : 'maj' };
    const degrees = k.notes.map((n) => ({ i: n.index, sp: { letter: n.sp.letter, acc: n.sp.acc }, pc: n.pc, step: n.semis, family: n.letterOffset, label: n.degree }));
    const byPc = new Map(degrees.map((d) => [d.pc, d]));
    return { tonic: { letter: k.tonic.letter, acc: k.tonic.acc }, scale, tpc: k.tonicPc, degrees, byPc, flatKey: degrees.some((d) => d.sp.acc < 0), has: (pc) => byPc.has(mod(pc, 12)), app: k };
  }
  function tuningFromApp(inst) {
    const notes = inst.tuning.map((m, s) => spName(inst.openSpellings[s]).replace('♯', '#').replace('♭', 'b') + octaveOf(m, inst.openSpellings[s]));
    return { id: inst.id, name: inst.name, family: inst.family, reentrant: !!inst.reentrant, open: inst.tuning.slice(), openSp: inst.openSpellings.map((sp) => ({ letter: sp.letter, acc: sp.acc })), notes, n: inst.strings, frets: inst.frets, capo: inst.capo || 0, starts: (inst.starts || inst.tuning.map(() => 0)).slice(), sounding: (inst.open || inst.tuning).slice() };
  }

  IL.T = {
    keyFromApp, tuningFromApp, PITCH, pcName,
    LETTERS, LETTER_PC, MAJOR, SCALES, SCALE, TUNINGS, TUNING, INTERVALS, ROMAN, mod,
    parseNote, spName, pcOf, octaveOf, midiName, sameSp, makeKey, keyName, spellPc, degreeLabel,
    makeTuning, midiAt, posId, parsePos, validFret, lowFret, playable, stringName, stringLabel, placeText,
    positionsOfMidi, positionsOfPc, relations, intervalName, transposeSp, diatonicChord, chordFromSymbol,
  };
})(IL);

