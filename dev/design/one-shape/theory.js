/* One Shape · the music, with no drawing in it.
   A shape is a list of tones (1, 3, 5 …) and a rule for which string holds which tone.
   Everything else follows from the tuning: a tone's fret is its pitch minus the open string.
   Positions are also kept "straight": as if every string stood a fourth above the last. Standard tuning
   is that same sheet with strings 2 and 1 slid along by one fret (SLIP), which is the only reason a grip
   changes shape when it moves across the strings. Plain script, no dependencies: globalThis.OneShape.theory */
(function (G) {
  'use strict';
  const mod = (a, n) => ((a % n) + n) % n, LET = 'CDEFGAB', NAT = [0, 2, 4, 5, 7, 9, 11], MAJ = [0, 2, 4, 5, 7, 9, 11];
  const TUNING = [40, 45, 50, 55, 59, 64], TOP = 17;

  /* ── names ── */
  const note = s => ({ l: LET.indexOf(s[0]), a: [...s.slice(1)].reduce((t, c) => t + (c === '♯' ? 1 : c === '♭' ? -1 : 0), 0) });
  const pcOf = n => mod(NAT[n.l] + n.a, 12), nameOf = n => LET[n.l] + (n.a > 0 ? '♯'.repeat(n.a) : '♭'.repeat(-n.a));
  const ROOTS = { maj: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], min: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'] };
  const rootNote = (pc, tones) => note(ROOTS[tones.includes(3) && !tones.includes(4) ? 'min' : 'maj'][mod(pc, 12)]);
  function spell(root, deg, semis) {
    const l = mod(root.l + deg - 1, 7); let a = mod(pcOf(root) + semis - NAT[l] + 6, 12) - 6;
    if (Math.abs(a) < 2) return { l, a };
    const pc = mod(pcOf(root) + semis, 12); return note(ROOTS[a > 0 ? 'maj' : 'min'][pc]);          // B, not C♭♭
  }
  const label = (deg, semis) => { const d = mod(deg - 1, 7), a = semis - MAJ[d]; return (a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a)) + deg; };

  /* ── what a set of notes is called ── semitones above the root, their degree numbers, the suffix, the spoken name */
  const Q = [
    ['0 4 7', '1 3 5', '', 'major'], ['0 3 7', '1 3 5', 'm', 'minor'], ['0 3 6', '1 3 5', '°', 'diminished'], ['0 4 8', '1 3 5', '+', 'augmented'],
    ['0 5 7', '1 4 5', 'sus4', 'suspended fourth'], ['0 2 7', '1 2 5', 'sus2', 'suspended second'], ['0 4 6', '1 3 5', '♭5', 'major, flat fifth'],
    ['0 4 7 11', '1 3 5 7', 'maj7', 'major seventh'], ['0 4 7 10', '1 3 5 7', '7', 'dominant seventh'], ['0 3 7 10', '1 3 5 7', 'm7', 'minor seventh'],
    ['0 3 6 10', '1 3 5 7', 'm7♭5', 'half-diminished'], ['0 3 6 9', '1 3 5 7', '°7', 'diminished seventh'], ['0 3 7 11', '1 3 5 7', 'm(maj7)', 'minor, major seventh'],
    ['0 4 7 9', '1 3 5 6', '6', 'sixth'], ['0 3 7 9', '1 3 5 6', 'm6', 'minor sixth'], ['0 5 7 10', '1 4 5 7', '7sus4', 'seventh, suspended fourth'],
    ['0 4 8 10', '1 3 5 7', '7♯5', 'seventh, sharp fifth'], ['0 4 6 10', '1 3 5 7', '7♭5', 'seventh, flat fifth'], ['0 4 8 11', '1 3 5 7', 'maj7♯5', 'major seventh, sharp fifth'],
    ['0 4 6 11', '1 3 5 7', 'maj7♭5', 'major seventh, flat fifth'], ['0 2 7 10', '1 2 5 7', '7sus2', 'seventh, suspended second'], ['0 2 4 7', '1 2 3 5', 'add9', 'added ninth'],
    ['0 2 3 7', '1 2 3 5', 'm(add9)', 'minor, added ninth'], ['0 4 5 7', '1 3 4 5', 'add4', 'added fourth'], ['0 3 5 7', '1 3 4 5', 'm(add4)', 'minor, added fourth'],
    ['0 3 6 11', '1 3 5 7', '°(maj7)', 'diminished, major seventh'], ['0 5 7 11', '1 4 5 7', 'maj7sus4', 'major seventh, suspended fourth'],
    ['0 4 10', '1 3 7', '7', 'dominant seventh, no fifth'], ['0 3 10', '1 3 7', 'm7', 'minor seventh, no fifth'], ['0 4 11', '1 3 7', 'maj7', 'major seventh, no fifth'],
  ].map(([t, d, sfx, say], i) => ({ key: t, tones: t.split(' ').map(Number), degs: d.split(' ').map(Number), sfx, say, i }));
  function readings(pcs, root) {                                            // every tidy name for these pitches, the one on `root` first
    const set = [...new Set(pcs)], out = [];
    for (const r of set) { const q = Q.find(x => x.key === set.map(p => mod(p - r, 12)).sort((a, b) => a - b).join(' ')); if (q) out.push({ root: r, q }); }
    return out.sort((a, b) => (b.root === root && b.q.i < 19) - (a.root === root && a.q.i < 19) || a.q.i - b.q.i);
  }
  const SCALES = {
    '0 2 4 5 7 9 11': 'major', '0 2 3 5 7 9 10': 'Dorian', '0 1 3 5 7 8 10': 'Phrygian', '0 2 4 6 7 9 11': 'Lydian', '0 2 4 5 7 9 10': 'Mixolydian', '0 2 3 5 7 8 10': 'natural minor', '0 1 3 5 6 8 10': 'Locrian',
    '0 2 3 5 7 9 11': 'melodic minor', '0 1 3 5 7 9 10': 'Dorian ♭2', '0 2 4 6 8 9 11': 'Lydian augmented', '0 2 4 6 7 9 10': 'Lydian dominant', '0 2 4 5 7 8 10': 'Mixolydian ♭6', '0 2 3 5 6 8 10': 'Locrian ♮2', '0 1 3 4 6 8 10': 'altered',
    '0 2 3 5 7 8 11': 'harmonic minor', '0 1 3 5 6 9 10': 'Locrian ♮6', '0 2 4 5 8 9 11': 'major ♯5', '0 2 3 6 7 9 10': 'Dorian ♯4', '0 1 4 5 7 8 10': 'Phrygian dominant', '0 3 4 6 7 9 11': 'Lydian ♯2', '0 1 3 4 6 8 9': 'altered ♭♭7',
    '0 2 4 5 7 8 11': 'harmonic major', '0 1 4 5 7 8 11': 'double harmonic', '0 2 3 6 7 8 11': 'Hungarian minor', '0 1 3 5 7 8 11': 'Neapolitan minor', '0 1 3 5 7 9 11': 'Neapolitan major',
    '0 2 4 7 9': 'major pentatonic', '0 3 5 7 10': 'minor pentatonic', '0 2 5 7 10': 'suspended pentatonic', '0 2 5 7 9': 'Ritusen', '0 3 5 8 10': 'Man Gong', '0 2 3 7 8': 'Hirajoshi', '0 2 3 7 9': 'Kumoi', '0 1 5 7 10': 'Insen', '0 1 5 6 10': 'Iwato',
    '0 2 4 7 10': 'dominant pentatonic', '0 3 5 7 9': 'minor 6 pentatonic', '0 3 5 6 10': 'minor ♭5 pentatonic', '0 2 4 7 8': 'major ♭6 pentatonic', '0 4 5 7 10': 'dominant pentatonic with a 4', '0 4 5 7 11': 'Pelog-like pentatonic', '0 2 4 6 9': 'Lydian pentatonic',
  };

  /* ── the grips ── which tone each string holds, counting up from the root (0) without stopping at the octave */
  const FORMS = {
    chord: { E: [0, 2, 3, 4, 5, 6], G: [0, 1, 2, 3, 4, 6] },                // E A D · G C F: every open chord is one of these two
    seventh: { E: [0, 2, 3, 5, 6, 8], G: [0, 1, 2, 3] },
  };
  const BASES = { chord: { E: [0, 1, 2], G: [0, 1, 2, 3] }, seventh: { E: [0, 1, 2], G: [0, 1, 2] } };
  const PER = { scale: 3, penta: 2 }, isRun = h => h === 'scale' || h === 'penta';
  const TRIAD = q => Q.find(x => x.sfx === q), PENTA = { maj: { tones: [0, 2, 4, 7, 9], degs: [1, 2, 3, 5, 6] }, min: { tones: [0, 3, 5, 7, 10], degs: [1, 3, 4, 5, 7] }, dim: { tones: [0, 3, 5, 6, 10], degs: [1, 3, 4, 5, 7] } };

  const GOOD = new Set(Object.keys(SCALES).slice(0, 7).concat('0 2 4 7 9', '0 3 5 7 10', '0 2 5 7 10', '0 2 5 7 9', '0 3 5 8 10')), FALLS = ['', 'm', '°', 'maj7', '7', 'm7', 'm7♭5', '°7'];

  class Tuned {
    constructor(open = TUNING, top = TOP) {
      this.open = open; this.top = top; this.N = open.length;
      this.slip = open.map((p, s) => 5 * s - (p - open[0]));                // 0 0 0 0 1 1 on a guitar
      this.kink = this.slip.findIndex((v, s) => s && v !== this.slip[s - 1]);
    }
    /* ── one shape, laid out ── */
    lay(st) {                                                               // every place, also those that ran off the strings
      const n = st.tones.length, out = [], pitch = i => st.root + 12 * Math.floor(i / n) + st.tones[mod(i, n)];
      const put = (s, i, slot) => { const p = pitch(i), u = p - this.open[0] - 5 * s, on = s >= 0 && s < this.N, f = on ? u + this.slip[s] : null; out.push({ slot, s, i, j: mod(i, n), p, u, f, ok: on && f >= 0 && f <= this.top }); };
      if (st.cells) st.cells.forEach(([s, i], k) => put(s, i, k));            // a few chosen notes, on any strings
      else if (isRun(st.hold)) { const k = PER[st.hold]; for (let s = -2; s < this.N + 2; s++) for (let j = 0; j < k; j++) put(s, st.start + k * s + j, k * (s + 2) + j); }
      else st.idx.forEach((i, k) => put(st.base + k, i, k));
      if (st.drone) for (const s of st.drone) out.push({ slot: 90 + s, s, i: 0, j: -1, p: this.open[s], u: this.open[s] - this.open[0] - 5 * s, f: 0, ok: true, drone: true });      // an open string left ringing
      if (st.only) for (const x of out) if (x.s < st.only[0] || x.s > st.only[1]) x.ok = false;
      return out;
    }
    fits(st) {                                                              // can it be held: all its tones on the neck, nothing past the last fret
      const l = this.lay(st).filter(x => x.s >= 0 && x.s < this.N);
      if (st.cells) return l.every(x => x.f >= 0 && x.f <= this.top);
      if (isRun(st.hold)) return l[0].f >= 0 && l.every(x => x.f <= this.top) && l.every(x => x.f >= 0);
      if (l.some(x => x.f > this.top)) return false;
      const on = l.filter(x => x.f >= 0); return new Set(on.map(x => x.j)).size === st.tones.length && l[0].f >= 0;
    }
    mean(st) { const l = this.lay(st).filter(x => x.ok && !x.drone); return { f: l.reduce((t, x) => t + x.f, 0) / l.length, s: l.reduce((t, x) => t + x.s, 0) / l.length }; }

    /* ── from what a player would write down ── 'Am 5-5-5 @3': frets from the thicker string to the thinner, the first on string 3. x is left out, o rings open. A grip may leave out a note of its chord */
    held(text, o = {}) {
      const [, nm, fr, first] = text.match(/^(\S+) ([\dxo-]+) @(\d)$/), [, r, sfx] = nm.match(/^([A-G][♯♭]?)(.*)$/), n = note(r), s0 = this.N - first;
      const all = fr.split('-'), drone = all.map((f, i) => f === 'o' ? s0 + i : -1).filter(s => s >= 0), on = all.map((f, i) => f === 'x' || f === 'o' ? null : { s: s0 + i, p: this.open[s0 + i] + +f }).filter(Boolean), pcs = [...new Set(on.map(y => mod(y.p - pcOf(n), 12)))].sort((a, b) => a - b).join(' '), q = Q.find(x => x.sfx === sfx && x.key === pcs) || Q.filter(x => x.sfx === sfx && pcs.split(' ').every(p => x.tones.includes(+p))).sort((a, b) => a.tones.length - b.tones.length)[0];
      if (!q) throw new Error(`${text} isn't ${nm}`);
      const low = Math.min(...on.map(y => y.p)), root = low - mod(low - pcOf(n), 12), m = q.tones.length, at = y => q.tones.indexOf(mod(y.p - root, 12)) + m * Math.floor((y.p - root) / 12), row = on.every((y, i) => y.s === on[0].s + i);
      const st = this.build({ hold: q.tones.includes(10) || q.tones.includes(11) || m > 3 ? 'seventh' : on.length === 3 ? 'triad' : 'chord', tones: q.tones, degs: q.degs, note: n, root, idx: on.map(at), base: on[0].s, free: true, keep: 'hand' });
      if (!row) st.cells = on.map(y => [y.s, at(y)]); if (drone.length) st.drone = drone;
      if (st.hold === 'triad' && row) st.form = mod(st.idx[0], 3);
      return Object.assign(st, o);
    }
    run(o) {                                                                // { scale: 'minor pentatonic', root: 'A', fret: 5 }, by its lowest note; or cells
      const key = Object.keys(SCALES).find(k => SCALES[k] === o.scale), tones = key.split(' ').map(Number), five = tones.length === 5, degs = five ? Object.values(PENTA).find(p => p.tones.join(' ') === key).degs : [1, 2, 3, 4, 5, 6, 7];
      const st = this.build({ hold: five ? 'penta' : 'scale', keep: o.keep || 'rest', tones, degs, note: note(o.root) }), extra = {}; for (const k of ['only', 'light', 'cells', 'key', 'drone']) if (o[k]) extra[k] = k === 'light' ? { note: note(o.light.root) } : o[k];
      if (o.cells) return Object.assign(st, extra, { root: this.open[o.cells[0][0]] + o.fret });
      const hit = this.places(st, pcOf(st.note)).find(c => this.lay(c).find(x => x.s === 0).f === o.fret); if (!hit) throw new Error('no place for ' + JSON.stringify(o)); return Object.assign(hit, extra);
    }
    shift(st, k, key) {                                                     // the same thing in another key, spelled for that key
      if (!k) return st; const c = Object.assign({}, st, { root: st.root + k }), move = this.mover(k, key);
      c.note = move(st.note); if (st.light) c.light = Object.assign({}, st.light, { note: move(st.light.note) }); if (st.key) c.key = Object.assign({}, st.key, { note: move(st.key.note) }); return c;
    }
    mover(k, key) {                                                         // how a note's name moves when a key goes up k frets
      const from = key.note, to = rootNote(pcOf(from) + k, key.minor ? [0, 3, 7] : [0, 4, 7]), move = n => spell(to, mod(n.l - from.l, 7) + 1, mod(pcOf(n) - pcOf(from), 12)); return k ? move : n => n;
    }

    /* ── the key ── */
    scaleOf(key) { return { tones: key.minor ? [0, 2, 3, 5, 7, 8, 10] : MAJ, degs: [1, 2, 3, 4, 5, 6, 7] }; }
    inKey(key, d, degs) {                                                   // the tones `degs` counted up the key from its step d
      const k = this.scaleOf(key).tones, at = i => k[mod(i, 7)] + 12 * Math.floor(i / 7), root = at(d);
      return { pc: mod(pcOf(key.note) + root, 12), note: spell(key.note, d + 1, k[d]), tones: degs.map(g => at(d + g - 1) - root), degs };
    }
    chordAt(st, d) {
      const key = st.key;
      if (st.hold === 'penta') { const t = this.inKey(key, d, [1, 3, 5]), m = t.tones.includes(4) ? 'maj' : t.tones.includes(7) ? 'min' : 'dim'; return Object.assign(t, PENTA[m]); }
      return this.inKey(key, d, st.hold === 'scale' ? [1, 2, 3, 4, 5, 6, 7] : st.hold === 'seventh' ? [1, 3, 5, 7] : [1, 3, 5]);
    }
    degreeOf(st, key = st.key) { for (let d = 0; d < 7; d++) { const c = this.chordAt({ hold: st.hold, key }, d); if (c.pc === mod(st.root, 12) && c.tones.join() === st.tones.join()) return d; } return -1; }
    home(st) {                                                              // a key this shape belongs to: the present one if it can stay
      if (st.key && this.degreeOf(st) >= 0) return st.key;
      const pc = mod(st.root, 12), T = st.tones, third = T.includes(3) && !T.includes(4);
      const tryKey = (p, minor) => { const key = { note: note(ROOTS[minor ? 'min' : 'maj'][mod(p, 12)]), minor }; return this.degreeOf(st, key) >= 0 ? key : null; };
      for (const [off, minor] of [third ? [0, true] : [0, false], [-7, false], [-11, false], [-2, false], [-5, false], [-4, false], [-9, false]]) { const k = tryKey(pc + off, minor); if (k) return k; }
      return { note: note(ROOTS[third ? 'min' : 'maj'][pc]), minor: third };
    }

    /* ── making a shape ── */
    build(p) { return Object.assign({ base: 0, start: 0, form: 'E', key: null, chord: null, hand: null }, p); }
    grip(st, form, base, tones, degs) {                                     // the strings a grip uses, thinned where a hand would
      if (st.hold === 'triad') return [form, form + 1, form + 2];
      let l = FORMS[st.hold][form]; const dom = tones.includes(4) && tones.includes(10), dim = tones.includes(6) && !tones.includes(7);
      if (st.hold === 'seventh' && form === 'G' && dom) l = [0, 1, 3, 4];
      if (dim) l = l.slice(0, 4);
      return l.slice(0, Math.max(0, this.N - base));
    }
    places(st, pc = mod(st.root, 12), tones = st.tones, degs = st.degs, only) {   // every place this chord or scale can be held
      const out = [], add = x => { const c = Object.assign({}, st, { tones, degs }, x); if (this.fits(c)) out.push(c); }, o = this.open;
      if (isRun(st.hold)) {
        const n = tones.length;
        for (let i = 0; i < n; i++) for (let oct = 0; oct < 3; oct++) { const p = mod(pc + tones[i] - o[0], 12) + o[0] + 12 * oct, root = p - tones[i]; add({ root, start: i }); }
        return out;
      }
      const forms = st.hold === 'triad' ? [0, 1, 2] : ['E', 'G'];
      for (const form of forms) {
        const bases = st.hold === 'triad' ? [0, 1, 2, 3] : BASES[st.hold][form];
        for (const base of bases) for (let oct = 0; oct < 3; oct++) {
          if (only && !only(form, base)) continue;
          const idx = this.grip(st, form, base, tones, degs), n = tones.length, first = 12 * Math.floor(idx[0] / n) + tones[mod(idx[0], n)];
          const low = mod(pc + first - o[base], 12) + o[base] + 12 * oct; add({ form, base, idx, root: low - first });
        }
      }
      return out;
    }

    /* ── what stays the same ── each answer is a list of the places the shape may go */
    options(st) {
      const at = c => { const a = this.lay(c).find(x => isRun(c.hold) ? x.s === 0 : x.slot === 0); return a; };
      const out = [], N = this.N;
      if (st.keep === 'shape') {
        const across = isRun(st.hold) ? [0] : [0, 1, 2, 3].filter(b => st.hold === 'triad' ? b < N - 2 : (BASES[st.hold][st.form] || [0, 1, 2]).includes(b));
        if (isRun(st.hold)) { const k = PER[st.hold]; for (let q = -5; q <= 5; q++) for (let f = -14; f <= 14; f++) { const c = Object.assign({}, st, { start: st.start - k * q, root: st.root + 5 * q + f }); if (this.fits(c)) out.push(Object.assign(c, { du: f, ds: q })); } }
        else for (const b of across) for (let f = -15; f <= 15; f++) {
          const q = b - st.base, full = st.free ? st.idx : this.grip(st, st.form, b, st.tones, st.degs), c = Object.assign({}, st, { base: b, idx: full.slice(0, N - b), root: st.root + 5 * q + f });
          if (this.fits(c)) out.push(Object.assign(c, { du: f, ds: q }));
        }
        out.forEach(c => { c.note = rootNote(c.root, c.tones); });
      } else if (st.keep === 'notes') {
        const here = this.mean(st), caged = (f, b) => st.hold === 'triad' || (f === 'E' ? b < 3 : b < 2);
        for (const c of this.places(st, undefined, undefined, undefined, caged)) { const m = this.mean(c); out.push(Object.assign(c, { du: m.f - here.f, ds: st.hold === 'triad' ? m.s - here.s : 0 })); }
        out.sort((a, b) => a.du - b.du || a.ds - b.ds);
      } else if (st.keep === 'key') {
        const run = isRun(st.hold), a0 = at(st);
        for (let d = 0; d < 7; d++) {
          if (st.hold === 'penta' && this.chordAt(st, d).tones[3] === 6) continue;
          const c0 = this.chordAt(st, d);
          for (const c of this.places(st, c0.pc, c0.tones, c0.degs, (f, b) => f === st.form)) { if (run && c.start) continue; const a = at(c); out.push(Object.assign(c, { note: c0.note, du: a.u - a0.u, ds: a.s - a0.s, deg: d })); }
        }
        if (run) for (const c of out) c.ds = 0;
      } else if (st.keep === 'hand') {
        const now = this.handDeg(st), k = this.scaleOf(st.key).tones;
        for (let d = 0; d < 7; d++) { const c = this.toChord(st, d); if (!c) continue; let du = k[d] - k[now]; for (const o of [0, 12, -12]) out.push(Object.assign({}, c, { du: du + o, ds: 0, deg: d })); const q = mod(d - now, 7) === 3 ? 1 : mod(d - now, 7) === 4 ? -1 : 0; if (q) out.push(Object.assign({}, c, { du: 0, ds: q, deg: d })); }
      }
      return out;
    }
    handDeg(st) { return st.hold === 'scale' ? st.chord ?? 0 : Math.max(0, this.degreeOf(st)); }
    toChord(st, d) {                                                        // the chord on step d of the key, held as `keep` asks
      const c0 = this.chordAt(st, d), key = st.key;
      if (st.hold === 'scale' && st.keep === 'hand') return Object.assign({}, st, { chord: d });
      if (st.hold === 'penta' && c0.tones[3] === 6) return null;
      if (st.keep !== 'hand') {
        const l = this.options(Object.assign({}, st, { keep: 'key' })).filter(c => c.deg === d); if (!l.length) return null;
        return l.sort((a, b) => (a.ds !== 0) - (b.ds !== 0) || Math.abs(a.du) - Math.abs(b.du) || a.du - b.du)[0];
      }
      const hand = st.hand || this.grab(st), run = isRun(st.hold), l = this.places(st, c0.pc, c0.tones, c0.degs, st.hold === 'triad' ? (f, b) => b === st.base : null);
      const cost = c => {
        const on = this.lay(c).filter(x => x.ok);
        if (run || st.hold === 'triad') { let t = 0; on.forEach((x, i) => { t += Math.abs(x.f - (hand.frets[i] ?? x.f)); }); return t; }
        const m = this.mean(c), low = Math.min(...on.map(x => x.f)), wide = Math.max(...on.map(x => x.f)) - Math.min(...on.map(x => x.f || 99));
        const barre = low > 0 && c.base === 0 && hand.mean < 2.2;            // at the nut, the small F before the barred one
        return Math.abs(m.f - hand.mean) + (c.form === 'G' && low > 0 && c.base < 2 ? 2.6 : 0) + (wide > 3 ? 1 : 0) + (c.base === 3 ? 2 : c.base === 2 ? .5 : 0) + (barre ? .6 : 0);
      };
      const best = l.map(c => [cost(c), c]).sort((a, b) => a[0] - b[0])[0]; return best ? Object.assign(best[1], { note: c0.note, key, hand }) : null;
    }
    grab(st) { return { mean: this.mean(st).f, frets: this.lay(st).filter(x => x.ok).map(x => x.f) }; }

    /* ── one note moves, the rest stay ── */
    pull(st, slot, by) {                                                    // on this string only
      const l = this.lay(st), x = l.find(y => y.slot === slot); if (!x) return null;
      if (isRun(st.hold)) return this.bend(st, x.j, by);
      if (x.f + by < 0 || x.f + by > this.top) return null;
      const on = l.filter(y => y.ok).map(y => Object.assign({}, y, { p: y.p + (y === x ? by : 0) }));
      return st.hold === 'triad' && on.some(y => y.slot !== slot && y.p === x.p + by) ? null : this.regrip(st, on);
    }
    bend(st, j, by) {                                                       // on every string that has this tone
      const n = st.tones.length, t = st.tones.slice(), gap = i => i < 0 ? t[n - 1] - 12 : i >= n ? 12 : t[i];
      if (t[j] + by <= gap(j - 1) || t[j] + by >= gap(j + 1)) return null;
      if (isRun(st.hold)) {
        if (j) t[j] += by; else for (let i = 1; i < n; i++) t[i] -= by;     // when the root moves, the rest is measured from its new place
        const c = Object.assign({}, st, { tones: t, chord: null, root: st.root + (j ? 0 : by) }); if (!j) c.note = rootNote(c.root, t); return this.fits(c) ? c : null;
      }
      const on = this.lay(st).filter(x => x.ok).map(x => Object.assign({}, x, x.j === j ? { p: x.p + by, f: x.f + by } : {})).filter(x => x.f >= 0 && x.f <= this.top);
      return new Set(on.map(x => x.j)).size === n ? this.regrip(st, on) : null;
    }
    regrip(st, on) {                                                        // name the notes afresh, and find where each now sits in the chord
      const pcs = [...new Set(on.map(y => mod(y.p, 12)))], old = mod(st.root, 12), r = readings(pcs, old)[0]; let pc, tones, degs;
      if (r) { pc = r.root; tones = r.q.tones; degs = r.q.degs; }
      else { pc = pcs.includes(old) ? old : pcs[0]; tones = pcs.map(p => mod(p - pc, 12)).sort((a, b) => a - b); degs = tones.map(t => [1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7][t]); }
      const m = tones.length, lowest = Math.min(...on.map(y => y.p)), root = lowest - mod(lowest - pc, 12);
      const idx = on.map(y => tones.indexOf(mod(y.p - root, 12)) + m * Math.floor((y.p - root) / 12)), base = Math.min(...on.map(y => y.s));
      return Object.assign({}, st, { root, tones, degs, idx, base, free: true, chord: null, note: pc === old && st.note ? st.note : rootNote(pc, tones), slots: null });
    }
    fall(st) {                                                              // the next note to drop a fret so the shape keeps its name: 3, 5, 1 for a triad
      for (const d of [4, 7, 3, 6, 2, 5, 1]) {
        const j = st.degs.indexOf(d); if (j < 0) continue; const c = this.bend(st, j, -1); if (!c) continue;
        const good = isRun(st.hold) ? GOOD.has(c.tones.join(' ')) : FALLS.includes(this.title(c).sfx) && c.tones.length === st.tones.length && !/no fifth/.test(this.title(c).say) && (d === 1 || mod(c.root - st.root, 12) === 0);
        if (good) return Object.assign(c, { fell: d });
      }
      return null;
    }

    /* ── changing what is held, or what stays ── */
    reset(st, hold) {
      const here = this.mean(st), t = st.tones, third = t.includes(3) && !t.includes(4), dim = third && t.includes(6) && !t.includes(7);
      const pc = mod(st.root, 12), keyed = st.key && (st.keep === 'key' || st.keep === 'hand'); let q, c = Object.assign({}, st, { hold, free: false, chord: null, slots: null, hand: null });
      if (keyed) { const d = st.hold === 'scale' && st.chord != null ? st.chord : Math.max(0, this.degreeOf(st)); q = this.chordAt(Object.assign({}, st, { hold }), hold === 'scale' && st.keep === 'hand' ? 0 : d); if (hold === 'scale' && st.keep === 'hand') c.chord = d; c.note = q.note; }
      else if (hold === 'scale') q = third ? { tones: [0, 2, 3, 5, 7, 8, 10], degs: [1, 2, 3, 4, 5, 6, 7] } : { tones: MAJ, degs: [1, 2, 3, 4, 5, 6, 7] };
      else if (hold === 'penta') q = PENTA[third ? 'min' : 'maj'];
      else if (hold === 'seventh') q = TRIADS7(dim ? 'm7♭5' : third ? 'm7' : t.includes(11) ? 'maj7' : '7');
      else q = TRIAD(dim ? '°' : third ? 'm' : '');
      const l = this.places(c, q.pc ?? pc, q.tones, q.degs), like = x => Math.abs(this.mean(x).f - here.f) + (hold === 'triad' ? Math.abs(x.base - 2) * .8 + (x.form ? .3 : 0) : 0) + (x.form === 'G' && hold !== 'triad' ? (st.form === 'G' ? -.5 : 1.5) : 0) + (isRun(hold) ? (x.start === 0 ? 0 : 1.5) : 0);
      const best = l.sort((a, b) => like(a) - like(b))[0]; if (!best) return st;
      best.note = c.note || rootNote(best.root, best.tones); return this.rekeep(best, st.keep);
    }
    rekeep(st, keep) {
      const c = Object.assign({}, st, { keep });
      if (keep === 'key' || keep === 'hand') {
        c.key = this.home(c); let d = this.degreeOf(c);
        if (d < 0) { const q = this.chordAt(c, 0), l = this.places(c, q.pc, q.tones, q.degs), m = this.mean(st).f; const b = l.sort((a, z) => Math.abs(this.mean(a).f - m) - Math.abs(this.mean(z).f - m))[0]; if (b) Object.assign(c, b, { note: q.note }); d = 0; }
        else c.note = this.chordAt(c, d).note;
        if (keep === 'hand') { if (c.hold === 'scale' && c.chord == null) { c.chord = 0; if (d > 0) { const q = this.chordAt(c, 0), m = this.mean(st).f, b = this.places(c, q.pc, q.tones, q.degs).sort((a, z) => Math.abs(this.mean(a).f - m) - Math.abs(this.mean(z).f - m))[0]; Object.assign(c, b, { note: q.note, chord: d }); } } c.hand = this.grab(c); }
        if (keep === 'key') { c.chord = null; if (isRun(c.hold) && c.start) { const b = this.places(c).filter(x => !x.start).sort((a, z) => Math.abs(this.mean(a).f - this.mean(c).f) - Math.abs(this.mean(z).f - this.mean(c).f))[0]; if (b) Object.assign(c, b); } }
        if (c.free) { c.free = false; const b = this.places(c).sort((a, z) => Math.abs(this.mean(a).f - this.mean(st).f) - Math.abs(this.mean(z).f - this.mean(st).f))[0]; if (b) Object.assign(c, b); }
      } else { c.chord = null; c.hand = null; }
      if (!c.note) c.note = rootNote(c.root, c.tones);
      return c;
    }
    move(st, dir) {                                                         // the nearest place one step that way: [frets, strings]
      const [x, y] = dir, next = y && st.keep === 'key' ? mod(this.degreeOf(st) + 3 * y, 7) : null, l = this.options(st).filter(c => next === null || c.deg === next).filter(c => x ? c.du * x > .01 && Math.abs(c.ds) < .6 : c.ds * y > .4 && (st.keep !== 'shape' || c.du === 0));
      return l.sort((a, b) => x ? Math.abs(a.du) - Math.abs(b.du) || Math.abs(a.ds) - Math.abs(b.ds) : Math.abs(a.du) + 1.5 * Math.abs(a.ds) - Math.abs(b.du) - 1.5 * Math.abs(b.ds))[0] || null;
    }

    /* ── what to call it, and what to print ── */
    title(st) {
      const r = nameOf(st.note);
      if (st.hold === 'scale' && st.chord != null) { const c = this.inKey(st.key, st.chord, [1, 3, 5]), q = Q.find(x => x.key === c.tones.join(' ')); return { root: nameOf(c.note), sfx: q ? q.sfx : '', say: q ? q.say : '', over: `${r} ${SCALES[st.tones.join(' ')]}` }; }
      if (isRun(st.hold)) { const s = SCALES[st.tones.join(' ')]; return { root: r, sfx: '', word: s || 'scale', say: s || 'no common name', odd: !s }; }
      const q = Q.find(x => x.key === st.tones.join(' ')); return q ? { root: r, sfx: q.sfx, say: q.say } : { root: r, sfx: '?', say: 'no tidy name', odd: true };
    }
    bass(st) { const b = this.lay(st).find(x => x.ok); return isRun(st.hold) || !b || b.j === 0 ? null : nameOf(spell(st.note, st.degs[b.j], st.tones[b.j])); }
    also(st) {                                                              // other tidy names for the same notes
      if (isRun(st.hold)) return []; const pc = mod(st.root, 12); if (!Q.some(x => x.key === st.tones.join(' '))) return [];
      return readings(st.tones.map(t => mod(pc + t, 12)), pc).filter(r => r.root !== pc).map(r => nameOf(rootNote(r.root, r.q.tones)) + r.q.sfx);
    }
    notes(st) {
      const home = st.key ? pcOf(st.key.note) : -1, ch = st.hold === 'scale' && st.chord != null ? this.inKey(st.key, st.chord, [1, 3, 5]) : null, chPc = ch && ch.tones.map(t => mod(ch.pc + t, 12));
      return this.lay(st).map(x => {
        if (x.drone) { const nm = nameOf(note(ROOTS.maj[mod(x.p, 12)])); return Object.assign(x, { pc: mod(x.p, 12), name: nm, num: nm, role: 'home' }); }
        const pc = mod(x.p, 12), t = st.tones[x.j], d = st.degs[x.j], nm = spell(st.note, d, t); let role = x.j === 0 ? 'root' : 'tone', num = label(d, t);
        if (st.light) { const v = mod(pc - pcOf(st.light.note), 12), k = (st.light.tones || [0]).indexOf(v); role = v === 0 ? 'root' : k > 0 ? 'tone' : 'rest'; num = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][v]; }
        else if (ch) { const k = chPc.indexOf(pc); role = k === 0 ? 'root' : k > 0 ? 'tone' : pc === home ? 'home' : 'rest'; num = k >= 0 ? label(ch.degs[k], ch.tones[k]) : label(mod(x.j - st.chord, 7) + 1, mod(pc - ch.pc, 12)); }
        else if (isRun(st.hold) && x.j && pc === home && (st.keep === 'key' || st.keep === 'hand')) role = 'home';
        return Object.assign(x, { pc, name: nameOf(nm), num, role });
      });
    }
    roman(st, d) { const c = this.inKey(st.key, d, [1, 3, 5]), r = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][d], M = c.tones[1] === 4; return M ? r : r.toLowerCase() + (c.tones[2] === 6 ? '°' : ''); }
    chordName(st, d) { const c = this.chordAt(Object.assign({}, st, { hold: st.hold === 'scale' || st.hold === 'penta' ? 'triad' : st.hold }), d), q = Q.find(x => x.key === c.tones.join(' ')); return nameOf(c.note) + (q ? q.sfx : ''); }
  }
  const TRIADS7 = s => Q.find(x => x.sfx === s && x.tones.length === 4);

  G.OneShape = Object.assign(G.OneShape || {}, { theory: { Tuned, Q, SCALES, FORMS, PENTA, TUNING, mod, note, nameOf, pcOf, spell, label, readings, rootNote, isRun } });
})(globalThis);
