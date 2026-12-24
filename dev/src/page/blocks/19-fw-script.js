
/* Interval · Fieldwork chord charts
   One chart language for the whole app, drawn from the same tokens as the neck:
   nut at the top (or a fret number when the shape moves up), low E on the left,
   × muted, ○ open, ink dots with the finger inside, a rounded bar for a barre,
   and the chord root as the red diamond it is everywhere else. Under each string,
   the chord tone it sounds (R, 3, 5, ♭7…), because this is a theory app. */
(function (root) {
  const TUNING = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const QUAL = {
    '': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11],
    'dim': [0, 3, 6], 'm7b5': [0, 3, 6, 10], 'dim7': [0, 3, 6, 9], 'sus2': [0, 2, 7], 'sus4': [0, 5, 7],
    '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], 'aug': [0, 4, 8], '7sus4': [0, 5, 7, 10], 'add9': [0, 2, 4, 7],
    '9': [0, 2, 4, 7, 10], 'maj9': [0, 2, 4, 7, 11], 'm9': [0, 2, 3, 7, 10], '11': [0, 2, 5, 7, 10], 'm11': [0, 3, 5, 7, 10],
    '13': [0, 4, 9, 10], '7b9': [0, 1, 4, 7, 10], '7#9': [0, 3, 4, 7, 10], '6/9': [0, 2, 4, 7, 9], 'mmaj7': [0, 3, 7, 11],
  };
  const ALIAS = { 'M': '', 'maj': '', 'min': 'm', '-': 'm', 'M7': 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7', 'ma7': 'maj7',
    '°': 'dim', 'o': 'dim', 'ø': 'm7b5', 'ø7': 'm7b5', 'm7♭5': 'm7b5', '-7b5': 'm7b5', '°7': 'dim7', 'o7': 'dim7',
    '+': 'aug', 'sus': 'sus4', 'min7': 'm7', '-7': 'm7', 'mi7': 'm7',
    'M9': 'maj9', 'Δ9': 'maj9', 'ma9': 'maj9', 'min9': 'm9', '-9': 'm9', 'mi9': 'm9', '9sus4': '11', 'min11': 'm11', '-11': 'm11',
    '69': '6/9', '6add9': '6/9', 'add2': 'add9', '2': 'sus2', '7(b9)': '7b9', '7(#9)': '7#9', 'mMaj7': 'mmaj7', 'm(maj7)': 'mmaj7', 'mM7': 'mmaj7', '-maj7': 'mmaj7' };
  const TONE = { 0: 'R', 1: '♭9', 2: '2', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♯5', 9: '6', 10: '♭7', 11: '7' };

  // open-position voicings: [low E … high E], null = muted; fingers parallel (0 = open)
  const OPEN = {
    'C': [[null, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]],
    'A': [[null, 0, 2, 2, 2, 0], [0, 0, 1, 2, 3, 0]],
    'G': [[3, 2, 0, 0, 0, 3], [2, 1, 0, 0, 0, 3]],
    'E': [[0, 2, 2, 1, 0, 0], [0, 2, 3, 1, 0, 0]],
    'D': [[null, null, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2]],
    'Am': [[null, 0, 2, 2, 1, 0], [0, 0, 2, 3, 1, 0]],
    'Em': [[0, 2, 2, 0, 0, 0], [0, 2, 3, 0, 0, 0]],
    'Dm': [[null, null, 0, 2, 3, 1], [0, 0, 0, 2, 3, 1]],
    'C7': [[null, 3, 2, 3, 1, 0], [0, 3, 2, 4, 1, 0]],
    'A7': [[null, 0, 2, 0, 2, 0], [0, 0, 2, 0, 3, 0]],
    'G7': [[3, 2, 0, 0, 0, 1], [3, 2, 0, 0, 0, 1]],
    'E7': [[0, 2, 0, 1, 0, 0], [0, 2, 0, 1, 0, 0]],
    'D7': [[null, null, 0, 2, 1, 2], [0, 0, 0, 2, 1, 3]],
    'B7': [[null, 2, 1, 2, 0, 2], [0, 2, 1, 3, 0, 4]],
    'Am7': [[null, 0, 2, 0, 1, 0], [0, 0, 2, 0, 1, 0]],
    'Em7': [[0, 2, 0, 0, 0, 0], [0, 2, 0, 0, 0, 0]],
    'Dm7': [[null, null, 0, 2, 1, 1], [0, 0, 0, 2, 1, 1]],
    'Cmaj7': [[null, 3, 2, 0, 0, 0], [0, 3, 2, 0, 0, 0]],
    'Fmaj7': [[null, null, 3, 2, 1, 0], [0, 0, 3, 2, 1, 0]],
    'Gmaj7': [[3, 2, 0, 0, 0, 2], [3, 2, 0, 0, 0, 1]],
    'Amaj7': [[null, 0, 2, 1, 2, 0], [0, 0, 2, 1, 3, 0]],
    'Dmaj7': [[null, null, 0, 2, 2, 2], [0, 0, 0, 1, 1, 1]],
    'Emaj7': [[0, 2, 1, 1, 0, 0], [0, 3, 1, 2, 0, 0]],
    'Asus2': [[null, 0, 2, 2, 0, 0], [0, 0, 1, 2, 0, 0]],
    'Asus4': [[null, 0, 2, 2, 3, 0], [0, 0, 1, 2, 3, 0]],
    'Dsus2': [[null, null, 0, 2, 3, 0], [0, 0, 0, 1, 3, 0]],
    'Dsus4': [[null, null, 0, 2, 3, 3], [0, 0, 0, 1, 3, 4]],
    'Esus4': [[0, 2, 2, 2, 0, 0], [0, 2, 3, 4, 0, 0]],
    'Bm7b5': [[null, 2, 3, 2, 3, null], [0, 1, 3, 2, 4, 0]],
    'Bdim': [[null, 2, 3, 4, 3, null], [0, 1, 2, 4, 3, 0]],
    'Cadd9': [[null, 3, 2, 0, 3, 0], [0, 2, 1, 0, 3, 0]],
    'Gadd9': [[3, 0, 0, 2, 0, 3], [2, 0, 0, 1, 0, 3]],
    'Dadd9': [[null, 5, 4, 2, 3, 0], [0, 4, 3, 1, 2, 0]],
    'E9': [[0, 2, 0, 1, 0, 2], [0, 2, 0, 1, 0, 3]],
    'E7#9': [[0, 7, 6, 7, 8, null], [0, 2, 1, 3, 4, 0]],
    'Eadd9': [[0, 2, 2, 1, 0, 2], [0, 2, 3, 1, 0, 4]],
    'Aadd9': [[null, 0, 2, 4, 2, 0], [0, 0, 1, 4, 2, 0]],
  };
  // movable shapes as offsets from the root fret: E-shape (root on 6th), A-shape (root on 5th)
  const SHAPE_E = { '': [0, 2, 2, 1, 0, 0], 'm': [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], 'm7': [0, 2, 0, 0, 0, 0],
    'maj7': [0, null, 1, 1, 0, null], 'sus4': [0, 2, 2, 2, 0, 0], '7sus4': [0, 2, 0, 2, 0, 0], '6': [0, null, 2, 1, 2, null],
    'm7b5': [0, null, 0, 0, -1, null], 'dim7': [0, null, -1, 0, -1, null], 'aug': [0, null, 2, 1, 1, null],
    '9': [0, 2, 0, 1, 0, 2], 'm9': [0, null, 0, 0, 0, 2], 'm11': [0, 0, 0, 0, 0, 0],
    '13': [0, null, 0, 1, 2, null], '7b9': [0, null, 0, 1, 0, 1], '6/9': [0, null, -1, -1, 0, 0] };
  const FING_E = { '9': [1, 3, 1, 2, 1, 4], 'm9': [1, 0, 1, 1, 1, 4], '13': [2, 0, 1, 3, 4, 0], '7b9': [1, 0, 1, 2, 1, 3], '6/9': [2, 0, 1, 1, 3, 4] };
  const SHAPE_A = { '': [null, 0, 2, 2, 2, 0], 'm': [null, 0, 2, 2, 1, 0], '7': [null, 0, 2, 0, 2, 0], 'm7': [null, 0, 2, 0, 1, 0],
    'maj7': [null, 0, 2, 1, 2, 0], 'm7b5': [null, 0, 1, 0, 1, null], 'dim': [null, 0, 1, 2, 1, null], 'sus2': [null, 0, 2, 2, 0, 0],
    'sus4': [null, 0, 2, 2, 3, 0], '6': [null, 0, 2, 2, 2, 2], 'm6': [null, 0, 2, -1, 1, null], 'dim7': [null, 0, 1, -1, 1, null],
    'add9': [null, 0, 2, 4, 2, 0], '7sus4': [null, 0, 2, 0, 3, 0], 'aug': [null, 0, 3, 2, 2, null],
    '9': [null, 0, -1, 0, 0, 0], 'maj9': [null, 0, -1, 1, 0, null], 'm9': [null, 0, -2, 0, 0, null], '11': [null, 0, 0, 0, 0, null],
    'm11': [null, 0, 0, 0, 1, null], '13': [null, 0, -1, 0, 2, 2], '7b9': [null, 0, -1, 0, -1, null], '7#9': [null, 0, -1, 0, 1, null],
    '6/9': [null, 0, -1, -1, 0, 0], 'mmaj7': [null, 0, 2, 1, 1, 0] };
  const FING_A = { '9': [0, 2, 1, 3, 3, 3], 'maj9': [0, 2, 1, 4, 3, 0], 'm9': [0, 2, 1, 3, 4, 0], '13': [0, 2, 1, 3, 4, 4],
    '7b9': [0, 3, 2, 4, 1, 0], '7#9': [0, 2, 1, 3, 4, 0], '6/9': [0, 2, 1, 1, 3, 3], 'mmaj7': [0, 1, 4, 2, 3, 1] };

  const mod = (a, n) => ((a % n) + n) % n;

  function parse(sym) {
    if (!sym) return null;
    const full = String(sym).trim().replace(/\s+/g, '');
    const slash = /^(.+?)\/([A-Ga-g])(##|bb|#|b|♯|♭)?$/u.exec(full);
    const s = slash && !/^[^/]*6\/9$/.test(full) ? slash[1] : full;
    const m = /^([A-Ga-g])(##|bb|#|b|♯|♭|𝄪|𝄫)?(.*)$/u.exec(s);
    if (!m) return null;
    const acc = m[2] ? (/^(#|♯)$/.test(m[2]) ? 1 : /^(b|♭)$/.test(m[2]) ? -1 : /^(##|𝄪)$/.test(m[2]) ? 2 : -2) : 0;
    let q = m[3].replace(/♭/g, 'b').replace(/♯/g, '#').replace(/[()]/g, '');
    q = ALIAS[q] !== undefined ? ALIAS[q] : q;
    const asked = q;
    let simplified = false;
    if (QUAL[q] === undefined) {
      simplified = true;
      // reduce to what we can draw: keep the triad quality and a seventh if there is one
      const minor = /^m(?!aj)/.test(q), dim = /dim|°/.test(q), seven = /7/.test(q), maj7 = /maj7|M7|Δ/.test(q);
      q = dim ? (seven ? 'dim7' : 'dim') : minor ? (seven ? 'm7' : 'm') : maj7 ? 'maj7' : seven ? '7' : '';
    }
    const letter = m[1].toUpperCase();
    const pc = mod(PC[letter] + acc, 12);
    let bass = null;
    if (slash && s !== full) { const ba = slash[3] ? (/^(#|♯)$/.test(slash[3]) ? 1 : /^(b|♭)$/.test(slash[3]) ? -1 : /^##$/.test(slash[3]) ? 2 : -2) : 0; bass = mod(PC[slash[2].toUpperCase()] + ba, 12); if (bass === pc) bass = null; }
    return { sym: full, letter, acc, pc, q, asked, simplified, bass, intervals: QUAL[q] };
  }

  const NAMES = (root.IntervalPitch && root.IntervalPitch.MIXED) || ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  function openKey(c) { return NAMES[c.pc].replace('♯', '#').replace('♭', 'b') + c.q; }

  // slash chords: put the named bass lowest, either by trimming strings below a string that already
  // sounds it, or by fretting it on a lower string within reach; keep whichever leaves more strings ringing
  function withBass(frets, c) {
    const want = c.bass, tones = new Set((c.intervals || []).map((i) => mod(c.pc + i, 12)));
    const L = frets.findIndex((x) => x !== null);
    if (L < 0) return null;
    const fr0 = frets.filter((x) => x !== null && x > 0);
    const lo = fr0.length ? Math.min(...fr0) : 0, hi = fr0.length ? Math.max(...fr0) : 0;
    const opts = [];
    const k = frets.findIndex((x, s) => x !== null && mod(TUNING[s] + x, 12) === want);
    if (k >= 0) opts.push(frets.map((x, s) => (s < k ? null : x)));
    for (let i = 0; i <= L; i++) {
      for (let f = 0; f <= Math.max(hi + 1, 4); f++) {
        if (mod(TUNING[i] + f, 12) !== want) continue;
        if (f > 0 && fr0.length && (f < lo - 1 || f > hi + 1)) continue;
        const fr = frets.slice();
        for (let s = 0; s < i; s++) fr[s] = null;
        fr[i] = f;
        for (let s = i + 1; s < L; s++) if (fr[s] === null) fr[s] = tones.has(mod(TUNING[s], 12)) ? 0 : null;
        const used = fr.filter((x) => x !== null && x > 0);
        if (used.length && Math.max(...used) - Math.min(...used) > 3) continue;
        if (used.length > 4 && !fr.some((x, s) => x === Math.min(...used) && fr.filter((y) => y === x).length > 1)) continue;
        opts.push(fr);
      }
    }
    if (!opts.length) return null;
    const score = (fr) => fr.filter((x) => x !== null).length * 10 - Math.max(0, ...fr.filter((x) => x !== null));
    opts.sort((a, b) => score(b) - score(a));
    return opts[0];
  }

  // one finger per fret above the barre; notes sharing a fret take the next finger, high string last
  function fingersFor(frets, base, barre) {
    const f = frets.map(() => 0);
    const rest = [];
    frets.forEach((x, s) => {
      if (x === null || x === 0) return;
      if (barre && x === barre.fret && s >= barre.from && s <= barre.to) f[s] = 1;
      else rest.push(s);
    });
    const ref = barre ? barre.fret : Math.min(...rest.map((s) => frets[s])) - 1;
    rest.sort((a, b) => (frets[a] - frets[b]) || (a - b));
    let next = barre ? 2 : 1;
    for (const s of rest) {
      const ideal = 1 + (frets[s] - ref);
      const left = rest.length - rest.indexOf(s) - 1;
      next = Math.min(Math.max(next, ideal), 4 - left);
      f[s] = Math.max(1, Math.min(4, next));
      next++;
    }
    return f;
  }

  // ---------------------------------------------------------------- charts for the instrument in hand
  // Guitar tables are used wherever the top six strings are E A D G B E (six-, seven- and eight-string in
  // their standard and drop tunings). Everything else is voiced by search: every playable grip within a
  // four-fret reach, scored the way a player chooses one (low on the neck, few fingers, strings ringing,
  // the root at the bottom). On bass the chart is an arpeggio map: the root lowest, one chord tone a string.
  const IR = () => (root.IntervalInstruments ? root.IntervalInstruments.current() : null);
  const voiceMemo = new Map();
  function voice(sym, near) {
    // iv-chords-shared v1: the chord book (chords.js) is the one source of grips; this voicer is its fallback
    // jam v2: near = [lo, hi] asks for the grip inside that hand position
    try { const B = root.IntervalChords, v = B && B.fwVoice && B.fwVoice(sym, near); if (v) return v; } catch (e) {}
    const I = IR();
    if (!I || (I.tuning.id === 'standard' && I.strings === 6)) return voice6(sym);
    const key = I.tuning.id + '|' + sym;
    if (voiceMemo.has(key)) return voiceMemo.get(key);
    let v = null;
    if (I.std6 && I.strings > 6) {
      const v6 = voice6(sym);
      if (v6) {
        const pad = I.strings - 6, nul = Array(pad).fill(null);
        v = { ...v6, frets: nul.concat(v6.frets), fingers: Array(pad).fill(0).concat(v6.fingers), tones: nul.concat(v6.tones), midis: nul.concat(v6.midis),
          barre: v6.barre ? { ...v6.barre, from: v6.barre.from + pad, to: v6.barre.to + pad } : null, own: true, gauge: gaugeOf(I) };
      }
    } else v = searchVoice(sym, I);
    voiceMemo.set(key, v);
    if (voiceMemo.size > 400) voiceMemo.delete(voiceMemo.keys().next().value);
    return v;
  }
  // string weights for a chart: the neck's curve (thickness toward 1/frequency, part of the way), scaled down
  function gaugeOf(I) {
    const op = I.open, hi = Math.max(...op), b = I.family === 'bass' ? 1.15 : I.family === 'ukulele' ? 1.0 : 0.8;
    const k = I.family === 'ukulele' ? 0.35 : 0.6;
    return op.map((m) => Math.max(b * 0.85, Math.min(2.1, b * Math.pow(2, (k * (hi - m)) / 12))));
  }
  function searchVoice(sym, I) {
    const c = parse(sym);
    if (!c) return null;
    const n = I.strings, T0 = I.midi, st = I.starts, bass = I.family === 'bass', banjo = I.family === 'banjo';
    const ivs = c.intervals || [0, 4, 7];
    const pcs = ivs.map((i) => mod(c.pc + i, 12));
    const has = new Set(pcs);
    // which tones must sound: root, the third (or the sus tone), sevenths/sixths and altered fifths; a plain fifth may go
    const must = new Set([c.pc]);
    ivs.forEach((i) => { if (i !== 7 && i !== 0 && !(i === 2 && ivs.length > 4)) must.add(mod(c.pc + i, 12)); });
    // on bass the chart is an arpeggio map: root, third, fifth and seventh, one tone a string
    if (bass) { must.clear(); must.add(c.pc); ivs.forEach((i) => { if (i <= 11 && i !== 1 && !(i === 2 && ivs.length > 4) && !(i === 9 && ivs.length > 4)) must.add(mod(c.pc + i, 12)); }); }
    // a slash chord asks for its bass note; on a re-entrant neck there is no true bottom string, so it just has to sound
    if (c.bass !== null) { has.add(c.bass); if (I.reentrant) must.add(c.bass); }
    const wantBass = c.bass !== null ? c.bass : c.pc;
    let best = null, bestScore = 1e9;
    const strict = new Set(must);
    const opts = new Array(n);
    for (let pass = 0; pass < 2 && !best; pass++) {
    if (pass === 1) { must.clear(); must.add(c.pc); ivs.forEach((i) => { if (i === 3 || i === 4 || i === 10 || i === 11 || i === 6) must.add(mod(c.pc + i, 12)); }); if (c.bass !== null && I.reentrant) must.add(c.bass); }
    for (let p = 1; p <= 10; p++) {
      for (let s = 0; s < n; s++) {
        const o = [null];
        if (st[s] > 0) { if (has.has(mod(T0[s] + st[s], 12))) o.push(st[s]); }   // a short string: open or not at all
        else {
          if (has.has(mod(T0[s], 12))) o.push(0);
          for (let f = p; f <= p + 3 && f <= I.frets; f++) if (has.has(mod(T0[s] + f, 12))) o.push(f);
        }
        opts[s] = o;
      }
      const cur = new Array(n);
      const walk = (s) => {
        if (s === n) { const sc = score(cur, p); if (sc < bestScore) { bestScore = sc; best = cur.slice(); } return; }
        for (const f of opts[s]) { cur[s] = f; walk(s + 1); }
      };
      walk(0);
    }
    }
    function score(fr, p) {
      const sounding = [];
      for (let s = 0; s < n; s++) if (fr[s] !== null) sounding.push({ s, f: fr[s], m: T0[s] + fr[s], short: st[s] > 0 });
      if (sounding.length < (bass ? 2 : Math.min(3, n))) return 1e9;
      const got = new Set(sounding.map((x) => mod(x.m, 12)));
      for (const t of must) if (!got.has(t)) return 1e9;
      const fretted = sounding.filter((x) => x.f > 0 && !x.short);
      const fs = fretted.map((x) => x.f);
      const lo = fs.length ? Math.min(...fs) : 0, hi = fs.length ? Math.max(...fs) : 0;
      if (hi - lo > 3) return 1e9;
      // fingers: notes on the lowest fret can share a barre if no string between them is fretted lower
      const atLo = fretted.filter((x) => x.f === lo);
      const barre = atLo.length >= 2;
      const fingers = barre ? fretted.length - atLo.length + 1 : fretted.length;
      if (fingers > 4) return 1e9;
      const lowest = sounding.reduce((a, b) => (b.m < a.m ? b : a));
      let sc = lo * 1.2 + (hi - lo) * 1.6 + fingers * 1.1 + (barre ? 1.5 : 0);
      // strings that do not ring: on uke and banjo every string usually rings; on guitar, low strings may sit out
      const firstOn = fr.findIndex((x) => x !== null), lastOn = n - 1 - [...fr].reverse().findIndex((x) => x !== null);
      for (let s = 0; s < n; s++) if (fr[s] === null) {
        const inner = s > firstOn && s < lastOn;
        if (bass) sc += inner ? 6 : 0.2;
        else if (banjo && st[s] > 0) sc += 0.6;
        else if (I.family === 'ukulele' || banjo) sc += inner ? 12 : 5;
        else sc += inner ? 14 : s > lastOn ? 4 : 2.4;
      }
      if (mod(lowest.m, 12) !== wantBass) sc += I.reentrant ? 2.5 : c.bass !== null ? 30 : bass ? 40 : n <= 4 ? 4 : 9;
      sc -= sounding.filter((x) => x.f === 0 || x.short).length * 0.6;   // open strings ring and cost nothing
      if (bass) sc -= got.size * 1.5;                                      // an arpeggio map: as many chord tones as reach allows
      return sc;
    }
    if (!best) return null;
    const frets = best.map((f, s) => (f === null ? null : st[s] > 0 ? 0 : f));      // a short string's open note draws as open
    const played = frets.filter((x) => x !== null && x > 0);
    const hi = played.length ? Math.max(...played) : 0, lo = played.length ? Math.min(...played) : 0;
    let barre = null;
    const atLo = frets.map((x, s) => (x === lo && lo > 0 ? s : -1)).filter((s) => s >= 0);
    if (atLo.length >= 2 && played.length - atLo.length + 1 <= 4 && played.length > 4 - 0) barre = { fret: lo, from: atLo[0], to: atLo[atLo.length - 1] };
    if (barre) for (let s = barre.from; s <= barre.to; s++) if (frets[s] !== null && frets[s] < lo) { barre = null; break; }
    const fingers = fingersFor(frets, lo, barre);
    const base = hi <= 4 ? 1 : lo;
    const rows = Math.max(4, hi - base + 1);
    const midis = best.map((f, s) => (f === null ? null : T0[s] + f));
    const tones = tonesOf(c, midis);
    return { chord: c, frets, fingers, barre, base, rows, midis, tones, simplified: c.simplified, own: true, arp: bass, gauge: gaugeOf(I) };
  }
  // room v1: the name of the chord tone under each sounded string (a ninth, eleventh or thirteenth by its own name),
  // once for both ways a shape is found
  function tonesOf(c, midis) {
    const ext = /9|11|13/.test(c.q) && c.q !== 'sus2';
    const lab = (iv) => (ext && iv === 2 ? '9' : ext && iv === 5 && /11/.test(c.q) ? '11' : iv === 9 && /13/.test(c.q) ? '13' : iv === 3 && c.q === '7#9' ? '♯9' : iv === 9 && c.q === 'dim7' ? '𝄫7' : TONE[iv]);
    return midis.map((m) => (m === null ? null : lab(mod(m - c.pc, 12))));
  }
  function voice6(sym) {
    const c = parse(sym);
    if (!c) return null;
    const key = openKey(c);
    const enh = { 'C#': 'Db', 'Db': 'C#', 'D#': 'Eb', 'Eb': 'D#', 'F#': 'Gb', 'Gb': 'F#', 'G#': 'Ab', 'Ab': 'G#', 'A#': 'Bb', 'Bb': 'A#' };
    const ok = OPEN[key] || OPEN[(enh[key.replace(c.q, '')] || '') + c.q];
    let frets, fingers, barre = null;
    if (ok && (!c.acc || OPEN[key])) { frets = ok[0].slice(); fingers = ok[1].slice(); }
    else {
      const cand = [];
      const tryShape = (shape, rootString) => {
        const off = shape[c.q]; if (!off) return;
        let r = mod(c.pc - TUNING[rootString], 12);
        if (off.some((x) => x !== null && r + x < 1)) r += 12;
        if (r === 0) r = 12;
        const fr = off.map((x) => (x === null ? null : r + x));
        cand.push({ fr, r, rootString });
      };
      tryShape(SHAPE_E, 0); tryShape(SHAPE_A, 1);
      if (!cand.length) return null;
      cand.sort((a, b) => a.r - b.r || b.rootString - a.rootString);
      const pick = cand[0];
      frets = pick.fr;
      const played = frets.map((x, s) => [x, s]).filter(([x]) => x !== null);
      const minF = Math.min(...played.map(([x]) => x));
      const at = played.filter(([x]) => x === minF).map(([, s]) => s);
      if (at.length >= 2) barre = { fret: minF, from: Math.min(...at), to: Math.max(...frets.map((x, s) => (x !== null ? s : -1))) };
      if (barre) { for (let s = barre.from; s <= barre.to; s++) if (frets[s] !== null && frets[s] < barre.fret) { barre = null; break; } }
      if (barre && at.length < 2) barre = null;
      const FG = (pick.rootString === 0 ? FING_E : FING_A)[c.q];
      if (FG) { fingers = FG.map((g, s) => (frets[s] === null ? 0 : g)); barre = null; const ones = frets.map((x, s) => (FG[s] === 1 && x !== null ? s : -1)).filter((s) => s >= 0); if (ones.length >= 2 && ones.every((s) => frets[s] === frets[ones[0]])) barre = { fret: frets[ones[0]], from: ones[0], to: ones[ones.length - 1] }; }
      else fingers = fingersFor(frets, minF, barre);
    }
    if (!barre && fingers) {
      const ones = frets.map((x, s) => (fingers[s] === 1 ? s : -1)).filter((s) => s >= 0);
      if (ones.length >= 2) barre = { fret: frets[ones[0]], from: Math.min(...ones), to: Math.max(...ones) };
    }
    if (c.bass !== null) {
      const frets0 = frets.slice(), nb = withBass(frets, c);
      if (nb) {
        const changed = nb.some((x, s) => x !== frets[s] && x !== null);
        frets = nb;
        if (changed) {
          const old = fingers.slice(), was = frets0, minOrig = Math.min(...was.filter((x) => x !== null && x > 0));
          fingers = frets.map((x, s) => (x === null || x === 0 ? 0 : x === was[s] ? old[s] : null));
          frets.forEach((x, s) => { if (fingers[s] !== null) return; const used = new Set(fingers.filter((g) => g)); const free = [1, 2, 3, 4].filter((g) => !used.has(g));
            fingers[s] = s === 0 && x <= minOrig && free.length < 4 ? 'T' : free.length ? free[free.length - 1] : 'T'; });
          if (barre && !frets.slice(barre.from, barre.to + 1).every((x) => x === null || x >= barre.fret)) barre = null;
        }
        else { fingers = fingers.map((g, s) => (frets[s] === null ? 0 : g)); if (barre) { const first = frets.findIndex((x) => x !== null); barre = first > barre.from ? (first <= barre.to ? { ...barre, from: first } : null) : barre; } }
      }
    }
    const played = frets.filter((x) => x !== null && x > 0);
    const hi = played.length ? Math.max(...played) : 0;
    const lo = played.length ? Math.min(...played) : 0;
    const base = hi <= 4 ? 1 : lo;
    const rows = Math.max(4, hi - base + 1);
    const midis = frets.map((x, s) => (x === null ? null : TUNING[s] + x));
    const tones = tonesOf(c, midis);
    return { chord: c, frets, fingers, barre, base, rows, midis, tones, simplified: c.simplified };
  }

  // ---------------------------------------------------------------- drawing
  const SX = 15.5, X0 = 15, Y0 = 26, FH = 17.5, R = 5.65;
  const GEOM = { SX, X0, Y0, FH, R };
  const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  // one light v1: the chord root is the marker table's diamond (the key's square turned 45 degrees, same corners).
  // This used to scale without turning, so every chord chart drew its root as the key's home square.
  function diamond(cx, cy, side, cls, extra) {
    const h = side / 2, r = side * 0.17, c = Math.SQRT1_2;
    const P = (x, y) => (cx + (x - y) * c * 0.9).toFixed(2) + ',' + (cy + (x + y) * c * 0.9).toFixed(2);
    const a = r.toFixed(2);
    return '<path class="' + cls + '"' + (extra || '') + ' d="M' + P(-h + r, -h) + 'L' + P(h - r, -h) + 'A' + a + ',' + a + ' 0 0 1 ' + P(h, -h + r) +
      'L' + P(h, h - r) + 'A' + a + ',' + a + ' 0 0 1 ' + P(h - r, h) + 'L' + P(-h + r, h) + 'A' + a + ',' + a + ' 0 0 1 ' + P(-h, h - r) +
      'L' + P(-h, -h + r) + 'A' + a + ',' + a + ' 0 0 1 ' + P(-h + r, -h) + 'Z"/>';
  }
  function svg(v, opt) {
    opt = opt || {};
    const NS = v.frets.length, rows = v.rows, W = X0 * 2 + SX * (NS - 1);
    // pc-uke-1 (6 Dec 2026): doubled notes are tied under the tone row. Two strings that sound exactly the same pitch
    // are tied "same" (a high-G uke's Am: string 4's A is the open A string's note again); on a ukulele an octave is
    // tied "8ve" too (low G's Am: the same grip, an octave apart), so the two tunings read differently on one grip.
    // Guitar octaves are everywhere and stay untied.
    const links = [];
    if (opt.tones !== false && v.midis) {
      const fam = (IR() && IR().family) || '';
      for (let a = 0; a < NS; a++) for (let b = a + 1; b < NS; b++) {
        const x = v.midis[a], y = v.midis[b];
        if (x == null || y == null) continue;
        if (x === y) links.push({ a, b, k: 'same' });
        else if (fam === 'ukulele' && Math.abs(x - y) === 12) links.push({ a, b, k: '8ve' });
      }
    }
    const H = Y0 + rows * FH + (opt.tones === false ? 8 : 22) + links.length * 12;
    const lh = (() => { try { return !!(root.interval && root.interval.api && root.interval.api.context.get().hand === 'left'); } catch (e) { return false; } })();
    const sx = (s) => X0 + (lh ? NS - 1 - s : s) * SX, fy = (f) => Y0 + (f - v.base + 0.5) * FH;
    const xLeft = Math.min(sx(0), sx(NS - 1)), xRight = Math.max(sx(0), sx(NS - 1));
    const anchors = opt.anchors ? new Set(opt.anchors) : null;
    const slides = opt.slides ? new Set(opt.slides) : null;
    let o = '<svg class="fw-chart-svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">';
    // frets and strings
    for (let i = 0; i <= rows; i++) o += '<line class="fw-c-fret" x1="' + xLeft + '" x2="' + xRight + '" y1="' + (Y0 + i * FH) + '" y2="' + (Y0 + i * FH) + '"/>';
    for (let s = 0; s < NS; s++) o += '<line class="fw-c-str' + (v.frets[s] === null ? ' is-mute' : '') + '" data-s="' + s + '" style="stroke-width:' + (v.gauge ? v.gauge[s] : (IR() && IR().strings === NS ? gaugeOf(IR())[s] : 1.5 - s * (0.7 / Math.max(1, NS - 1)))).toFixed(2) + '" x1="' + sx(s) + '" x2="' + sx(s) + '" y1="' + Y0 + '" y2="' + (Y0 + rows * FH) + '"/>';
    if (v.base === 1) o += '<rect class="fw-c-nut" x="' + (xLeft - 0.8) + '" y="' + (Y0 - 3.8) + '" width="' + (SX * (NS - 1) + 1.6) + '" height="3.8" rx="1"/>';
    else o += '<text class="fw-c-pos" x="' + (xLeft - 7) + '" y="' + (fy(v.base) + 3.2) + '" text-anchor="end">' + v.base + '</text>';
    // above the nut: open and muted
    v.frets.forEach((f, s) => {
      const y = Y0 - 12.2;
      if (f === null) o += '<path class="fw-c-mute" data-s="' + s + '" d="M' + (sx(s) - 2.9) + ' ' + (y - 2.9) + 'l5.8 5.8m0 -5.8l-5.8 5.8"/>';
      else if (f === 0) o += v.tones[s] === 'R' ? diamond(sx(s), y, 7.4, 'fw-c-open is-root', ' data-s="' + s + '"') : '<circle class="fw-c-open" data-s="' + s + '" cx="' + sx(s) + '" cy="' + y + '" r="3.6"/>';
    });
    // barre
    if (v.barre) {
      const b = v.barre;
      const bh = R * 1.62;
      const bx0 = Math.min(sx(b.from), sx(b.to)), bx1 = Math.max(sx(b.from), sx(b.to));
      o += '<rect class="fw-c-barre" x="' + (bx0 - R) + '" y="' + (fy(b.fret) - bh / 2) + '" width="' + (bx1 - bx0 + R * 2) + '" height="' + bh + '" rx="' + (bh / 2) + '"/>';
    }
    // fretted notes
    v.frets.forEach((f, s) => {
      if (f === null || f === 0) return;
      const onBarre = v.barre && f === v.barre.fret && s >= v.barre.from && s <= v.barre.to;
      const root = v.tones[s] === 'R';
      const cx = sx(s), cy = fy(f), fg = v.fingers[s] > 0 ? v.fingers[s] : '';
      if (anchors && anchors.has(s)) o += '<circle class="fw-c-anchor' + (root ? ' is-root' : '') + '" data-s="' + s + '" cx="' + cx + '" cy="' + cy + '" r="' + (R + 2.3).toFixed(2) + '"/>';
      else if (slides && slides.has(s)) o += '<circle class="fw-c-slide' + (root ? ' is-root' : '') + '" data-s="' + s + '" cx="' + cx + '" cy="' + cy + '" r="' + (R + 2.3).toFixed(2) + '"/>';
      // strings held by the barre keep an invisible card, so each can carry its own light
      if (onBarre && !root && s !== v.barre.from) { o += '<circle class="fw-c-dot is-under" data-s="' + s + '" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>'; return; }
      if (root) o += diamond(cx, cy, R * 2 * 0.886 * 1.08, 'fw-c-dot is-root', ' data-s="' + s + '"');
      else o += '<circle class="fw-c-dot" data-s="' + s + '" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>';
      if (opt.labels !== 'none' && fg !== '') o += '<text class="fw-c-fg' + (root ? ' is-root' : '') + '" data-s="' + s + '" x="' + cx + '" y="' + cy + '" text-anchor="middle" dominant-baseline="central">' + fg + '</text>';
    });
    // tones (or note names) under the strings
    const labs = Array.isArray(opt.bottomLabels) ? opt.bottomLabels : v.tones;
    if (opt.tones !== false) labs.forEach((t, s) => {
      if (!t) return;
      o += '<text class="fw-c-tone' + (v.tones[s] === 'R' ? ' is-root' : '') + '" data-s="' + s + '" x="' + sx(s) + '" y="' + (Y0 + rows * FH + 14.5) + '" text-anchor="middle">' + esc(t) + '</text>';
    });
    links.forEach((k, i) => {
      const y = Y0 + rows * FH + 21.5 + i * 12, xa = sx(k.a), xb = sx(k.b), x1 = Math.min(xa, xb), x2 = Math.max(xa, xb), m = (x1 + x2) / 2, gap = k.k === 'same' ? 11 : 9;
      // a tie: two ticks up to the strings, a line between them broken by its word
      const tie = (yy) => 'M' + x1 + ' ' + (yy - 3.5) + 'V' + yy + 'H' + (m - gap) + 'M' + (m + gap) + ' ' + yy + 'H' + x2 + 'V' + (yy - 3.5);
      o += '<g class="fw-c-link is-' + (k.k === 'same' ? 'same' : 'oct') + '" data-a="' + k.a + '" data-b="' + k.b + '"><title>' + (k.k === 'same' ? 'The same note' : 'The same note, an octave apart') + '</title>' +
        // same pitch is the marker table's double line (a double ring on the neck); an octave a single one
        '<path d="' + tie(y) + (k.k === 'same' ? 'M' + x1 + ' ' + (y + 1.8) + 'H' + (m - gap) + 'M' + (m + gap) + ' ' + (y + 1.8) + 'H' + x2 : '') + '"/>' +
        '<text x="' + m + '" y="' + (y + 2.4) + '" font-size="6.6" text-anchor="middle">' + (k.k === 'same' ? 'same' : '8ve') + '</text></g>';
    });
    return o + '</svg>';
  }
  function element(sym, opt) {
    opt = opt || {};
    const v = opt.voice || voice(sym, opt.near);
    if (!v) return null;
    const fig = document.createElement('figure');
    fig.className = 'fw-chart' + (opt.size ? ' is-' + opt.size : '');
    fig.dataset.sym = sym;
    let notStd = false, capo = 0, starts = [];
    try {
      const cx = root.interval && root.interval.api && root.interval.api.context.get();
      notStd = !!(cx && cx.tuning && cx.tuning !== 'standard') && !v.own;
      capo = Math.max(0, +(cx && cx.capo) || 0);
      const curInst = root.IntervalInstruments && root.IntervalInstruments.current && root.IntervalInstruments.current();
      if (curInst && Array.isArray(curInst.starts)) starts = curInst.starts;
    } catch (e) {}
    // F-044 + F-072: apply capo to chart playback pitches, respecting short strings (banjo 5th string)
    const ms = v.midis.map((m, s) => (m === null ? null : m + Math.max(0, capo - (starts[s] || 0))));
    fig.dataset.midis = ms.map((m) => (m === null ? '' : m)).join(',');
    fig.dataset.pcs = ms.filter((m) => m !== null).map((m) => mod(m, 12)).join(',');
    const names = v.frets.map((f) => (f === null ? 'x' : f)).join(' ');
    if (opt.interactive !== false) { fig.setAttribute('role', 'button'); fig.tabIndex = 0; } else fig.setAttribute('role', 'img');
    const simp = v.simplified ? (v.chord.q ? v.chord.letter + (v.chord.acc > 0 ? '♯' : v.chord.acc < 0 ? '♭' : '') + v.chord.q : v.chord.letter + (v.chord.acc > 0 ? '♯' : v.chord.acc < 0 ? '♭' : '')) : '';
    fig.setAttribute('aria-label', sym + ' chord chart, low to high strings: ' + names + (v.base > 1 ? ', from fret ' + v.base : '') + (capo ? ', capo ' + capo : '') + (simp ? ', simplified to ' + simp : '') + (notStd ? ', shown in standard tuning' : '') + (opt.interactive !== false ? '. Press to hear it.' : ''));
    fig.innerHTML = (opt.caption === false ? '' : '<figcaption><b>' + esc(sym).replace(/([♭♯])/g, '<span class="fw-c-acc">$1</span>') + '</b>' + (opt.num ? '<i>' + esc(opt.num) + '</i>' : '') + (capo ? '<small class="fw-c-note" title="Capo ' + capo + ': shape sounds ' + capo + ' fret' + (capo > 1 ? 's' : '') + ' higher">capo ' + capo + '</small>' : '') + (simp ? '<small class="fw-c-note" title="This chart leaves out the extension; the band still plays the full chord">as ' + esc(simp) + '</small>' : '') + (notStd ? '<small class="fw-c-note" title="Chord shapes are drawn for standard tuning">std tuning</small>' : '') + '</figcaption>') + svg(v, opt);
    return fig;
  }
  const api = { parse, voice, svg, element, TUNING, GEOM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FWChart = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Interval · Fieldwork chrome: pen-line place icons, the wordmark, and theme names.
   Purely presentational; re-applies itself if the app re-renders the rail. */
(() => {
  const S = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICONS = {
    '#/fretboard': S('<path d="M3 7h18M3 11h18M3 15h18M3 19h18M8 5v16M15 5v16"/><rect x="9.8" y="11.3" width="3.4" height="3.4" fill="currentColor" stroke="none"/>'),
    '#/library': S('<path d="M5 4v15M9 4v15M13.5 5l4 14M3 20h18"/>'),
    '#/practice': S('<path d="M9.5 3h5l4.5 18H5L9.5 3zM12 16l5-9M8 16h8"/>'),
    '#/jam': S('<path d="M2.5 12h2.5l2-5 3 10 3-14 3 12 2-3h3.5"/>'),
    settings: S('<circle cx="12" cy="13.5" r="6.5"/><path d="M12 13.5l3.2-3.2M4.6 6.1l1.4 1.4M19.4 6.1L18 7.5M12 3v2"/>'),
  };
  if (window.IntervalIcons) Object.assign(ICONS, window.IntervalIcons.rail);
  const MARK = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 36\" aria-hidden=\"true\"><rect x=\"3.7\" y=\"24.9\" width=\"42\" height=\"4.4\" rx=\"2.2\" fill=\"#1F1C18\" fill-opacity=\".2\"/><rect x=\"3\" y=\"24\" width=\"42\" height=\"4.4\" rx=\"2.2\" fill=\"currentColor\"/><rect x=\"9\" y=\"19.5\" width=\"13\" height=\"13\" rx=\"2.6\" transform=\"rotate(45 15.5 26)\" fill=\"#1F1C18\" fill-opacity=\".2\"/><rect x=\"8.3\" y=\"18.6\" width=\"13\" height=\"13\" rx=\"2.6\" transform=\"rotate(45 14.8 25.1)\" style=\"fill:var(--c-root,#CF4326)\"/><circle cx=\"33.2\" cy=\"13.7\" r=\"8.4\" fill=\"#1F1C18\" fill-opacity=\".2\"/><circle cx=\"32.4\" cy=\"12.7\" r=\"8.4\" style=\"fill:var(--c-char,#2C5DB0)\"/></svg>";
  const FAVICON = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2032%22%3E%3Cstyle%3E.k%7Bfill%3A%231F1E1C%7D.r%7Bfill%3A%23C9452B%7D.b%7Bfill%3A%232F5DA8%7D%40media%20%28prefers-color-scheme%3Adark%29%7B.k%7Bfill%3A%23F1EDE4%7D.r%7Bfill%3A%23F0694A%7D.b%7Bfill%3A%2386A9EC%7D%7D%3C%2Fstyle%3E%3Crect%20class%3D%22k%22%20x%3D%221.5%22%20y%3D%2219.5%22%20width%3D%2229%22%20height%3D%223.6%22%20rx%3D%221.8%22%2F%3E%3Crect%20class%3D%22r%22%20x%3D%224.6%22%20y%3D%2215.2%22%20width%3D%229.6%22%20height%3D%229.6%22%20rx%3D%222%22%20transform%3D%22rotate%2845%209.4%2020%29%22%2F%3E%3Ccircle%20class%3D%22b%22%20cx%3D%2222%22%20cy%3D%2210.2%22%20r%3D%226.4%22%2F%3E%3C%2Fsvg%3E";

  // wordmark: "interval" in Newsreader italic; the i's dot is replaced by a small root square,
  // placed by measuring the real dot of whichever font actually rendered
  function wordmark(el) {
    if (el.dataset.fw === '1') return;
    el.dataset.fw = '1';
    el.setAttribute('aria-label', 'Interval');
    el.innerHTML = '<span class="fw-wm" aria-hidden="true"><span class="fw-wm-i">\u0131<span class="fw-wm-b"></span><span class="fw-wm-t"></span></span>nterval</span>';
    placeTittle(el);
  }
  function placeTittle(el) {
    const i = el.querySelector('.fw-wm-i'); const t = el.querySelector('.fw-wm-t'); const b = el.querySelector('.fw-wm-b');
    if (!i || !t || !b) return;
    try {
      const cs = getComputedStyle(i);
      const px = 240, fam = cs.fontFamily;
      const c = document.createElement('canvas'); c.width = 400; c.height = 400;
      const g = c.getContext('2d', { willReadFrequently: true });
      const font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + px + 'px ' + fam;
      const ink = (ch) => { g.clearRect(0, 0, 400, 400); g.font = font; g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; g.fillText(ch, 100, 300); return g.getImageData(0, 0, 400, 400).data; };
      const a = ink('i'), d = ink('\u0131');
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) {
        const k = (y * 400 + x) * 4 + 3;
        if (a[k] > 96 && d[k] < 32) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      const fs = parseFloat(cs.fontSize);
      const cx = ((x0 + x1) / 2 - 100) / px, cy = (300 - (y0 + y1) / 2) / px, dot = Math.max(x1 - x0, y1 - y0) / px;
      if (x1 < 0 || x1 - x0 < 3 || dot > 0.3 || cy < 0.4 || cy > 1.0 || Math.abs(cx) > 0.6) { i.firstChild.nodeValue = 'i'; t.style.display = 'none'; return; }
      i.firstChild.nodeValue = '\u0131'; t.style.display = '';
      const side = Math.max(dot * 1.15, 0.14);
      const base = b.offsetTop;
      t.style.width = t.style.height = side + 'em';
      t.style.left = (cx - side / 2) + 'em';
      t.style.top = (base / fs - cy - side / 2) + 'em';
      t.style.borderRadius = (side * 0.17) + 'em';
    } catch (e) {}
  }
  if (document.fonts) {
    const re = () => { for (const el of document.querySelectorAll('.iv-brand-t[data-fw="1"]')) placeTittle(el); };
    document.fonts.ready.then(re); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', re);
  }
  // stand home v1 (5 Dec 2026): the gradients once defined here (fw-g-ink, fw-g-root, fw-g-a, fw-g-b, "shared material
  // for note tokens") were put in every page and painted nothing: no rule or script referred to them. Removed.
  function setIco(host, html) {
    if (!host || host.dataset.fw === '1') return;
    host.innerHTML = html;
    host.dataset.fw = '1';
  }
  function apply() {
    labels();
    diagrams();
    charts();
    for (const a of document.querySelectorAll('a.iv-navitem[href]')) {
      const href = a.getAttribute('href');
      const key = Object.keys(ICONS).find((k) => k.startsWith('#') && (href === k || href.startsWith(k + '/')));
      if (key) setIco(a.querySelector('.iv-ico'), ICONS[key]);
    }
    for (const b of document.querySelectorAll('.iv-navitem.iv-rail-set, .iv-navitem[data-k^="settings"]')) setIco(b.querySelector('.iv-ico'), ICONS.settings);
    for (const m of document.querySelectorAll('.iv-brand-mark')) setIco(m, MARK);
    for (const t of document.querySelectorAll('.iv-brand-t')) wordmark(t);
    if (!document.querySelector('link[data-fw-icon]')) {
      for (const l of document.querySelectorAll('link[rel~="icon"]')) l.remove();
      const l = document.createElement('link'); l.rel = 'icon'; l.type = 'image/svg+xml'; l.href = FAVICON; l.dataset.fwIcon = '1'; document.head.appendChild(l);
    }
    // app audit v1: Settings names the dark theme "Black paper" itself; the rename that patched its button is gone
  }
  // marker table v1 (29 Nov 2026): the neck now draws the chord root's diamond itself (IntervalMarks.path), so the
  // document-wide observer that rewrote every diamond after each draw is gone
  // labels: accidentals small and raised beside their letter or number; note the length for sizing
  const ACC = /([\u266D\u266E\u266F]|\uD834[\uDD2A\uDD2B])/u;
  function label(t) {
    const s = t.textContent || '';
    if (t.__fwS === s) return;
    const chars = [...s];
    const n = chars.length;
    if (t.getAttribute('data-fw-n') !== String(n)) t.setAttribute('data-fw-n', String(n));
    if (!ACC.test(s)) { t.__fwS = s; return; }
    const fs = parseFloat(t.getAttribute('font-size')) || parseFloat(getComputedStyle(t).fontSize) || 14;
    const lift = (fs * 0.16).toFixed(2);
    const NS = 'http://www.w3.org/2000/svg';
    while (t.firstChild) t.removeChild(t.firstChild);
    let raised = false;
    const accFirst = ACC.test(chars[0] || '');
    const accLast = ACC.test(chars[chars.length - 1] || '');
    const optDx = accFirst && !accLast ? (-fs * 0.045).toFixed(2) : (!accFirst && accLast ? (fs * 0.055).toFixed(2) : '');
    if (optDx) t.setAttribute('dx', optDx); else t.removeAttribute('dx');
    for (const ch of chars) {
      const sp = document.createElementNS(NS, 'tspan');
      sp.textContent = ch;
      if (ACC.test(ch)) { sp.setAttribute('class', 'fw-acc'); sp.setAttribute('font-size', '0.72em'); if (!raised) { sp.setAttribute('dy', '-' + lift); raised = true; } }
      else if (raised) { sp.setAttribute('dy', lift); raised = false; }
      t.appendChild(sp);
    }
    t.__fwS = t.textContent;
  }
  const labels = () => { for (const t of document.querySelectorAll('.udf-n-label, .udf-n-sub')) label(t); };
  // article diagrams arrive as images; inline them so the theme's colours and type reach inside
  let diaN = 0;
  function diagrams() {
    for (const img of document.querySelectorAll('.iv-diagram img[src^="data:image/svg+xml"]')) {
      if (img.dataset.fw) continue;
      img.dataset.fw = '1';
      try {
        const src = img.getAttribute('src'), body = src.slice(src.indexOf(',') + 1);
        const txt = /;base64,/.test(src) ? new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0))) : decodeURIComponent(body);
        const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
        const svg = doc.documentElement;
        if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) continue;
        svg.querySelectorAll('script, foreignObject').forEach((n) => n.remove());
        for (const el of [svg, ...svg.querySelectorAll('*')]) for (const a of [...el.attributes]) if (/^on/i.test(a.name)) el.removeAttribute(a.name);
        const p = 'fwd' + (++diaN) + '-';
        for (const el of svg.querySelectorAll('[id]')) el.id = p + el.id;
        for (const el of [svg, ...svg.querySelectorAll('[aria-labelledby], [aria-describedby]')]) {
          for (const a of ['aria-labelledby', 'aria-describedby']) { const v = el.getAttribute(a); if (v) el.setAttribute(a, v.split(/\s+/).map((x) => p + x).join(' ')); }
        }
        const node = document.importNode(svg, true);
        node.classList.add('fw-dia');
        node.setAttribute('role', 'img');
        if (!node.getAttribute('aria-labelledby') && img.alt) node.setAttribute('aria-label', img.alt);
        const w = parseFloat(node.getAttribute('width')) || (node.viewBox && node.viewBox.baseVal && node.viewBox.baseVal.width) || 0;
        node.removeAttribute('height');
        node.style.width = '100%';
        if (w) node.style.maxWidth = w + 'px';
        img.replaceWith(node);
      } catch (e) { /* keep the image if anything goes wrong */ }
    }
  }
  // ---------------------------------------------------------------- chord charts in Jam, Chords and Keys
  const C = window.FWChart;
  const txt = (el) => (el ? el.textContent.trim() : '');
  function strip(host, items, place) {
    const cpNow = (() => { try { return Math.max(0, +(window.interval && window.interval.api && window.interval.api.context.get().capo) || 0); } catch (e) { return 0; } })();
    const sig = cpNow + '::' + items.map((i) => i.sym + '|' + (i.num || '')).join(';');
    let s = host.__fwStrip;
    if (!s || !s.isConnected) { s = document.createElement('div'); s.className = 'fw-chartstrip'; s.setAttribute('role', 'list'); s.setAttribute('aria-label', 'Chord charts'); place(s); host.__fwStrip = s; s.__sig = ''; }
    if (s.__sig !== sig) {
      s.__sig = sig;
      s.replaceChildren(...items.map((i, k) => { const e = C && C.element(i.sym, { num: i.num, caption: i.caption }); if (e) { e.setAttribute('role', 'listitem'); e.dataset.i = String(k); } return e; }).filter(Boolean));
    }
    return s;
  }
  const light = (fig) => { if (fig && window.IntervalLight) window.IntervalLight.strumChart(fig, false); };
  function charts() {
    if (!C) return;
    // Fretboard · Chords: the chosen chord, beside its readout
    for (const ro of document.querySelectorAll('.udf-panel-inner[data-lens="chords"] .udf-readout')) {
      const on = document.querySelector('.udf-chordchips .udf-chip.is-on .udf-chip-sub');
      const sym = txt(on); if (!sym) continue;
      const num = txt(document.querySelector('.udf-chordchips .udf-chip.is-on .udf-chip-main'));
      ro.classList.toggle('fw-has-chart', true);
      strip(ro, [{ sym, num }], (el) => ro.prepend(el)).classList.toggle('is-single', true);
      // iv-chords-shared v1: the readout's chord, every grip, in the Chord book
      { let a = ro.querySelector(':scope > a.ivc-rolink'); const want = '#/library/chords/' + encodeURIComponent(sym.replace(/♯/g, '#').replace(/♭/g, 'b'));
        if (!a) { a = document.createElement('a'); a.className = 'ivc-rolink'; a.dataset.k = 'ch-readout'; ro.appendChild(a); }
        if (a.getAttribute('href') !== want) { a.setAttribute('href', want); a.textContent = 'Every grip in the Chord book ›'; } }
    }
  }
  // when the app sounds a chord we show, its chart lights the same way the neck does
  document.addEventListener('click', (ev) => {
    const hear = ev.target.closest && ev.target.closest('[data-k="ch-hear"]');
    if (hear) { const ro = hear.closest('.udf-readout'); if (ro && ro.__fwStrip) light(ro.__fwStrip.querySelector('figure.fw-chart')); }
  }, true);

  let queued = false;
  const q = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; try { apply(); } catch (e) {} }); } };
  new MutationObserver((muts) => {
    for (let i = 0; i < muts.length; i++) {
      const m = muts[i];
      if (m.type === 'childList' || m.type === 'characterData') { q(); return; }
      if (m.type === 'attributes') {
        if (m.attributeName === 'aria-pressed') { q(); return; }
        const el = m.target;
        if (el && el.classList && el.classList.contains('udf-chip')) { q(); return; }
      }
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'aria-pressed'] });
  q();
})();

/* Interval · lit paper layer v1 (lit-perf v1, lit-rebuild v1, lit-governor v1)
   Adds physically based light to every fretboard (UDF) without touching its logic:
   - under the SVG neck: textured paper, card contact shadows, lamps under sounding notes
     (inverse-square area lights, SDF cone shadows from neighbouring cards, paper edge glow)
   - over the SVG: screen-blended warm light on ink, strings and cards near a lamp
   Lights fire from the app's own playback (.udf-n.is-sounding). Fails safe: no WebGL, no layer.
   Off switch: ?lit=off (remembered) · back on: ?lit=on */
(() => {
  let off = false;
  try {
    const q = new URLSearchParams(location.search).get('lit');
    if (q === 'off') IntervalStore.set('interval.lit', 'off');
    if (q === 'on') IntervalStore.remove('interval.lit');
    off = IntervalStore.get('interval.lit') === 'off';
  } catch (e) {}
  const status = (state, reason) => {
    window.IntervalLit = { state, reason: reason || '', label: state === 'on' ? 'On' : state === 'lite' ? 'On (simplified for this device)' : 'Off \u2014 ' + (reason || 'unavailable'),
      // diagnostics and tests: measure every surface again and rebuild its shadow field from nothing (no incremental reuse)
      rebuild: () => { for (const s of surfaces.values()) if (s && s.ready) { s.sdPrev = null; s.geoSig = ''; s.schedule(true); } } };
    try { document.documentElement.dataset.lit = state === 'lite' ? 'on' : state; } catch (e) {}
  };
  if (off) { status('off', 'switched off on this device'); return; }
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) { status('off', 'this browser has no WebGL'); return; }
  status('starting');

  const MAX_ACTIVE = 6;
  const RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const NL = 6; // lamps per board
  const SHEET_NIGHT = 0.8649; // one surface v1: the bare sheet's exposure by night (dev/render/folio_sheet.py.txt solves it; paper/folio/sheet.json)
  const TH_CARD = 3.15; // a card's thickness in board units (the shaders' TH)
  const CARRY_LIFT = 7; // press v1: how far above the paper a card carried by a slide rides (a sounding tap peaks near 9)
  const LAMP = [0.846, 0.352, 0.078]; // #EDA04F, linear (stencil light v1: a touch less warm than #E8953A)
  const INK_SEL = '.udf-l-bg rect.udf-regband, .udf-l-bg rect.udf-open-cradle, .udf-l-regions rect.udf-region, .udf-l-frets line.udf-fret, .udf-l-frets line.udf-warp-seam, .udf-l-frets line.udf-nut, .udf-l-frets rect.udf-nutp, .udf-l-strings line.udf-string, .udf-l-pills rect.udf-tab, .udf-l-inlays circle.udf-inlay, .udf-l-numbers text.udf-fretnum, .udf-l-capo rect.udf-capozone, .udf-l-capo rect.udf-capo'; // ink on lit paper v3: entire fretboard plate including engraved inlays is printed in archival ink directly into the lit cotton rag sheet
  const TINT = { tonic: '#E2725B', a: '#E8C25A', b: '#8FB0CF', note: '#ECE4D6' };
  // folio-lit v1: Folio's own lighting (the live pass, the sheet, the honed stencil light) is in folio-lit.js, fetched
  // with the look, so the page every player loads does not carry it. The shaders keep a //@Fn marker where each part
  // goes; with the switch off (or the file missing) the markers stay comments and LIVE is never defined.
  let FL = null;
  const fl = (src) => (FL ? src.replace(/\/\/@F(\d+)/g, (m, i) => FL.glsl[i]) : src);
  // ------------------------------------------------------------------ shaders
  const VS = 'attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }';
  const COMMON = `
precision highp float;
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i); float b = hash(i + vec2(1.0, 0.0)); float c = hash(i + vec2(0.0, 1.0)); float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
mat2 rot(float a){ float c = cos(a); float s = sin(a); return mat2(c, -s, s, c); }
`;
  const PRE = COMMON + `
uniform float u_dpr;
float grain(vec2 p){
  return vnoise(rot(0.61) * p * 0.95) * 0.42 + vnoise(rot(2.13) * p * 1.97 + 13.1) * 0.28 + vnoise(rot(4.02) * p * 3.85 + 5.7) * 0.18 + vnoise(rot(5.28) * p * 6.2 + 2.4) * 0.12;
}
vec3 paper(vec2 p){
  float t = grain(p);
  float fib = 0.0;
  for (int k = 0; k < 4; k++) {
    float a = float(k) * 1.5708 + 0.45 + 0.3 * float(k * k);
    vec2 q = rot(a) * p;
    fib += smoothstep(0.80, 0.97, vnoise(q * vec2(0.17, 1.5) + float(k) * 17.3));
  }
  float form = vnoise(rot(0.4) * p * 0.045) * 0.55 + vnoise(rot(1.3) * p * 0.12 + 9.0) * 0.30 + vnoise(rot(2.2) * p * 0.31 + 3.0) * 0.15;
  return vec3(t + fib * 0.10, form, fib);
}
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  float e = 0.75;
  vec3 s0 = paper(p);
  vec2 g = vec2(paper(p + vec2(e, 0.0)).x - s0.x, paper(p + vec2(0.0, e)).x - s0.x) / e;
  gl_FragColor = vec4(clamp(g, -2.0, 2.0) / 4.0 + 0.5, clamp(s0.y, 0.0, 1.0), clamp(s0.z / 4.0, 0.0, 1.0));
}
`;
  const LIGHTING = `
uniform vec2 u_res;
uniform float u_dpr;
uniform vec2 u_size;
uniform float u_unit;
uniform sampler2D u_mask;
uniform sampler2D u_sdf;
uniform vec4 u_L[NL];
uniform vec4 u_T[NL];
uniform vec3 u_C[NL];
uniform vec4 u_G[NL];   // marker glass v1: colour light takes crossing this card (max 1); w: how much its dye passes (0 = do not repaint)
uniform vec4 u_F[NL];   // the card's own fill (linear); w: its swell now over its swell when measured
uniform float u_n;
uniform float u_glow;
uniform float u_amb;
uniform float u_occl;
uniform float u_nlift;   // lit-perf v1: lamps lifted off the page (none: no card can hide a lamp)
const float TH = 3.15;
const float RE = 9.0;
const float KPHI = 6000.0;
const float FOCUS = 0.55;
const float GLASS_WALL = 0.65; // share of the edge leak that has crossed the card and taken its colour
const float GLASS_EM = 0.30;   // the lit body as a small source of its own colour, beside it
// u_G.w packs how much the dye passes (0..1) and, +2, that its light label must turn to a silhouette when lit
float gPass(float w){ return w > 1.5 ? w - 2.0 : w; }
// lamp gain for a marker of scale sc whose outline reaches pad units past the card: equal light at D0 units
// beyond the outline, compared with a standard 13-unit card with no rings
float sizeGain(float sc, float pad, float hl, float ty){
  if (ty > 2.5) return 1.0;
  float a = 13.0 * sc + pad + 3.0; float b = 13.0 + 3.0; float h2 = hl * hl + RE * RE * 0.35;
  return (a * a + h2) / (b * b + h2);
}
const float PI = 3.14159265;
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
  q /= s;
  float d;
  if (t < 0.5) d = sdBox(q, vec2(11.7), 2.21);
  else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.57), 2.08); }
  else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -5.949, 5.949), 10.304); d = length(h) * sign(h.y) - 2.08; }
  else d = length(q) - 13.0;
  return d * s;
}
float sdfAt(vec2 qu){ return SDFTEX(qu / u_unit / u_size).r * 32.0 - 8.0; }
vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
float sdOwn(vec2 pu, vec2 q, float t, float s){ if (t > 5.5) return sdfAt(pu); if (t > 3.5) return 1000.0; if (t > 2.5) return sdfAt(pu); return sdShape(q, t, s); } // paper cutouts v1: 6 = a lamp under a cutout
float ggx(vec3 n, vec3 l, float rough, float f0){
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float nh = clamp(dot(n, h), 0.0, 1.0);
  float nl = clamp(dot(n, l), 0.0001, 1.0);
  float nv = clamp(n.z, 0.0001, 1.0);
  float a = rough * rough; float a2 = a * a;
  float dd = nh * nh * (a2 - 1.0) + 1.0;
  float D = a2 / (PI * dd * dd);
  float Vis = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
  float F = f0 + (1.0 - f0) * pow(1.0 - clamp(h.z, 0.0, 1.0), 5.0);
  return PI * D * Vis * F;
}
`;
  // Under the neck: the paper itself, lit
  // one surface v1 (Folio), in UNDER under LIVE: a neck whose window is cut in the desk itself is a strip of the desk's own
  // stock. It takes the page's window light where it lies on the page (u_vp: its left and top on the page and the page's
  // size, CSS px; a width of 0: not such a strip) instead of a light of its own: pageLight() is folio.css --cp-window, stop
  // for stop (CSS mixes sRGB values and multiplies them onto the sheet; 141deg by day, the lamp's ellipse by night). By
  // night the low lamp's exposure (u_expo) darkens the sheet and not the print: pale ink on black stock reads as it did.
  const UNDER = COMMON + LIGHTING + `
uniform sampler2D u_paper;
uniform sampler2D u_ink;
uniform vec3 u_base;
uniform float u_tooth;
uniform float u_night;
uniform vec4 u_R[8];
uniform vec4 u_RC[8];
uniform float u_rn;
uniform vec4 u_IN[16]; // Folio v2: 3D physically inset fret inlays (x, y, r in board units)
uniform float u_inN;
uniform vec4 u_D;    // press v1: the card a finger is pressing (x, y, shape, size)
#ifdef LIVE
//@F0
#endif
uniform float u_Dd;  // and how far it is pressed into the paper (0 to 1)
float matSD(vec2 q){
  float d = 100000.0;
  for (int i = 0; i < 8; i++) { if (float(i) < u_rn) { vec4 R = u_R[i]; d = min(d, sdBox(q - R.xy, R.zw, min(u_RC[i].a, min(R.z, R.w)))); } }
  return d;
}
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  vec2 pu = p * u_unit;
  vec2 uv = gl_FragCoord.xy / u_res;
  vec4 pp = texture2D(u_paper, uv);
  vec2 pg = (pp.rg - 0.5) * 4.0 * (0.30 * u_tooth);
  float form = pp.b; float fib = pp.a * 4.0;
  float m = texture2D(u_mask, uv).r;
  vec3 n = normalize(vec3(-pg, 1.0));

  vec3 alb = toLin(u_base);
  alb *= 1.0 - 0.044 * mix(1.0, 2.2, u_night) * (form - 0.5) * u_tooth;
  alb *= 1.0 + 0.020 * fib * u_tooth;
  float speck = step(0.99988, hash(floor(p * 0.9) + 7.3));
  alb *= 1.0 + mix(-0.045, 0.16, u_night) * speck * min(u_tooth, 1.0);
  vec3 Lk = normalize(vec3(-0.48, 0.56, 0.67));
  vec2 ko = Lk.xy / Lk.z;
  // printed matter (strings, frets, nut, capo, inlays, side dots, numbers, tabs) is expensive archival ink pressed into the cotton tooth
  vec4 ik = texture2D(u_ink, uv);
  float icov = ik.a * clamp(1.0 - 0.28 * (form - 0.5) * u_tooth - 0.042 * fib * u_tooth, 0.0, 1.0);
#ifdef LIVE
//@F7
#endif
  vec3 inkAlb = toLin(ik.rgb);
  // subtle letterpress ink-meniscus density boost at stroke edges on day paper
  float edgePool = ik.a * (1.0 - ik.a) * 4.0 * (1.0 - u_night);
  inkAlb *= 1.0 - edgePool * 0.08;
  alb = mix(alb, inkAlb, icov);
  // expensive archival ink absorbed into the cotton tooth: follows the paper grain with a whisper-subtle letterpress deboss (never embossed like a 3D rod!)
  vec2 ipx = vec2(u_dpr) / u_res;
  vec2 ig = vec2(texture2D(u_ink, uv + vec2(ipx.x, 0.0)).a - texture2D(u_ink, uv - vec2(ipx.x, 0.0)).a,
                 texture2D(u_ink, uv + vec2(0.0, ipx.y)).a - texture2D(u_ink, uv - vec2(0.0, ipx.y)).a) * 0.5;
  float ifilm = clamp(icov * 1.45, 0.0, 1.0);
  float iw = max(ifilm, clamp(length(ig) * 1.8, 0.0, 1.0));
  if (iw > 0.0) n = normalize(mix(n, normalize(vec3(-pg * 0.58 + ig * 0.08, 1.0)), iw));
  float rgh = mix(mix(0.82, 0.66, u_night), 0.46, ifilm);
  float f0 = mix(mix(0.024, 0.030, u_night), 0.044, ifilm);

  // Studio window light (balanced warm key + cool sky fill summing to 1.000 on bare paper for exact one-surface desk continuity)
  float Ik = mix(0.51, 0.45, u_night) / Lk.z;
  float ndk = clamp(dot(n, Lk), 0.0, 1.0);
  float wK = 0.42 + TH * 0.46;
#ifdef LIVE
//@F1
#else
  float Vk = 1.0 - (1.0 - m) * (1.0 - smoothstep(-wK, wK, sdfAt(pu + ko * TH)));
  float ao = 1.0 - (1.0 - m) * (1.0 - smoothstep(-1.0, 8.0, sdfAt(pu))) * 0.32;
#endif
  for (int j = 0; j < NL; j++) {
if (float(j) < u_n) {
    vec4 L = u_L[j];
    vec2 q = pu - L.xy;
    float sdo = sdShape(q, u_T[j].x, u_T[j].y);
    float on = step(0.03, L.w) * step(0.0, sdo) * (1.0 - step(4.5, u_T[j].x));
    float hgt = L.w + TH;
    float w = 0.5 + hgt * 0.5;
    Vk *= 1.0 - on * (1.0 - smoothstep(-w, w, sdShape(q + ko * hgt, u_T[j].x, u_T[j].y))) * 0.80 * clamp(L.w / 2.5, 0.0, 1.0);
    ao *= 1.0 - on * (1.0 - smoothstep(-2.0, 4.5 + L.w * 1.2, sdo)) * 0.22;
}
  }
  // press v1: a pressed card sits lower, so its cast shadow shortens and its contact ring tightens. Only the paper
  // around it changes (the card itself covers the rest); the light is untouched, as it waits for the sound
  if (u_Dd > 0.001) {
    vec2 qd = pu - u_D.xy;
    float sdd = sdShape(qd, u_D.z, u_D.w);
    float outd = (1.0 - m) * step(0.0, sdd);
    float h1 = TH * (1.0 - 0.72 * u_Dd);
    float w1 = 0.5 + h1 * 0.55;
    float full = smoothstep(-wK, wK, sdShape(qd + ko * TH, u_D.z, u_D.w));
    float dip = smoothstep(-w1, w1, sdShape(qd + ko * h1, u_D.z, u_D.w));
#ifdef LIVE
//@F2
#else
    Vk = min(1.0, Vk + outd * max(0.0, dip - full));
#endif
    float aoF = (1.0 - smoothstep(-1.0, 8.0, sdd)) * 0.30;
    float aoD = (1.0 - smoothstep(-1.0, 8.0 - 4.5 * u_Dd, sdd)) * 0.30;
    ao = min(1.0, ao + outd * max(0.0, aoF - aoD));
  }
  vec2 sh = p / max(u_size, vec2(1.0));
  float win = 1.045 - 0.09 * clamp(dot(sh - vec2(0.0, 1.0), vec2(0.62, -0.38)), 0.0, 1.2);
  vec3 Ls = Lk; float Ks = Ik, ns = ndk;
#ifdef LIVE
//@F3
#endif
  vec3 kCol = mix(vec3(1.018, 1.004, 0.978), vec3(1.0), u_night);
  vec3 aCol = mix(vec3(0.981, 0.996, 1.023), vec3(1.0), u_night);
  vec3 rad = alb * (kCol * Ik * ndk * Vk * win + aCol * mix(0.49, 0.55, u_night) * ao * mix(1.0, win, 0.5)) + kCol * ggx(n, Ls, rgh, f0) * Ks * Vk * ns * mix(mix(0.34, 0.54, u_night), 0.44, ifilm);

  // the mat: a window cut in a lifted sheet over the page
  if (u_rn > 0.5) {
    float dW = matSD(pu);
    float pen = mix(1.6, 2.6, u_night);
    float inW = 1.0 - smoothstep(-pen, pen, dW);
    rad *= mix(mix(0.78, 0.50, u_night), 1.0, inW);
  }
  // day: the room is exposed a little below paper-white, as a camera would with a lamp in shot,
  // so a lamp has headroom to brighten the sheet instead of only tinting it
#ifdef LIVE
//@F4
#else
  rad *= mix(0.84, 1.0, u_night);
#endif
  float Kphi = KPHI / u_amb * u_glow;
  vec3 glowD = vec3(0.0); vec3 glowS = vec3(0.0);
  for (int j = 0; j < NL; j++) {
if (float(j) < u_n) {
    vec4 L = u_L[j];
    float ty = u_T[j].x; float sc = u_T[j].y;
    float phi = L.z * Kphi * sizeGain(sc, u_T[j].z, 0.8 + 0.8 * L.w, ty);
    vec2 q = pu - L.xy;
    float sd = sdOwn(pu, q, ty, sc);
#ifdef LIVE
    float on = step(0.002, L.z) * clamp(0.5 + sd * u_dpr / u_unit, 0.0, 1.0); // edge aa v1: over one device px
#else
    float on = step(0.002, L.z) * step(0.0, sd);
#endif
    float hl = 0.8 + 0.8 * L.w;
    float hlOcc = TH * 0.55 + 0.14 * L.w; // lamp sits right under the lifted card so neighboring cards cast real radial cone shadows!
    vec3 v = vec3(-q, hl);
    float r2 = dot(v, v) + RE * RE * 0.35;
    vec3 l = v / sqrt(r2);
    // Crisp raking cotton-rag relief under a sounding lamp (reveals real paper tooth & ink sheen, zero flat airbrush wash!)
    vec3 nl = mix(normalize(vec3(-pg * mix(1.75, 2.05, u_night), 1.0)), n, iw);
    float ndl = clamp(dot(nl, l), 0.0, 1.0);
    float vis = 1.0;
    if (on <= 0.0) continue; // lit-perf v1: every term this lamp adds is multiplied by on
#ifndef LITE
    float alive = on * (1.0 - step(0.5, m));
    // lit-perf v1: the same march, skipping only the samples whose term is exactly zero
    if (alive > 0.0 && u_occl > 0.0) {
    for (int s = 0; s < 22; s++) {
      float t = (float(s) + 0.5) / 22.0;
      float hw = smoothstep(TH + 0.5, TH - 0.5, hlOcc * t);
      if (hw <= 0.0) break;
      vec2 Q = pu - q * t;
      float dq = sdfAt(Q);
      float cone = 0.35 + RE * 0.65 * t;
      if (dq >= cone) continue;          // nothing close enough to shade; inside this lamp's card dq < 0
      float sdj = (ty > 5.5) ? sdShape(Q - L.xy, 1.0, sc) : (ty > 2.5) ? 1000.0 : sdShape(Q - L.xy, ty, sc); // a cutout never shades its own lamp
      alive *= step(0.0, sdj);
      if (alive <= 0.0) break;           // inside the lamp's own card: nothing further shades
      float use = step(dq + 1.0, sdj) * u_occl;
      if (use > 0.0 && u_nlift > 0.5) {
      for (int k = 0; k < NL; k++) {
if (float(k) < u_n) {
        vec4 L2 = u_L[k];
        float other = (k == j) ? 0.0 : 1.0;
        float lifted = step(1.5, L2.w);
        float under = 1.0 - step(dq + 1.0, sdShape(Q - L2.xy, u_T[k].x, u_T[k].y));
        use *= 1.0 - other * lifted * under;
}
      }
      }
      vis = min(vis, 1.0 - alive * use * hw * (1.0 - smoothstep(-cone, cone, dq)));
    }
    }
#endif
    float direct = on * phi * ndl / r2 * vis * mix(0.82, 1.0, u_night);
#ifdef LIVE
//@F8
#endif
    // Crisp, shadowed edge transmission (tightened so paper tooth & radial cone shadows stay razor-clear!)
    float sss = on * phi * vis * 0.0075 * exp(-sd / 1.7) / (hl * hl + RE * RE) * (1.0 - m) * mix(0.58, 0.92, u_night);
    sss *= (ty > 2.5) ? clamp(RE * RE * 6.0 / r2, 0.0, 1.0) : 1.0;
    float isMk = (1.0 - step(2.5, ty)) * step(0.001, u_G[j].w);
    vec3 gC = u_G[j].rgb * max(u_C[j].r, max(u_C[j].g, u_C[j].b));
    float em = on * vis * L.z * Kphi * 0.009 / (RE * RE) * GLASS_EM * gPass(u_G[j].w) * (0.38 * exp(-sd / 1.35)) * (0.55 + 0.45 * ndl) * (1.0 - m) * isMk;
    glowD += u_C[j] * direct + mix(u_C[j], gC, GLASS_WALL * isMk) * sss + gC * em;
    glowS += u_C[j] * (ggx(nl, l, rgh, f0) * direct * mix(1.0, 1.65, ifilm));
}
  }
#ifdef LIVE
//@F9
#endif
  rad += alb * glowD + glowS;
  // Photographic per-channel filmic shoulder on the paper sheet (preserves crisp shadow grain and natural amber->gold->white pools!)
  vec3 kn = vec3(0.86);
  vec3 col = mix(rad, kn + (1.0 - kn) * (1.0 - exp(-(rad - kn) / (1.0 - kn))), step(kn, rad));
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
#ifdef LIVE
//@F5
#endif
  col += (hash(gl_FragCoord.xy + 0.5) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
  // Over the neck: warm light landing on ink, strings and cards (screen-blended)
  const OVER = COMMON + LIGHTING + `
uniform float u_mode;
uniform float u_onight;
uniform float u_route;
uniform sampler2D u_paper;
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  vec2 pu = p * u_unit;
  vec2 uv = gl_FragCoord.xy / u_res;
  vec4 mk = texture2D(u_mask, uv);
  float obj = mk.g; float m = mk.r;
  vec2 px = vec2(u_dpr) / u_res;
  vec2 mg = vec2(texture2D(u_mask, uv + vec2(px.x, 0.0)).r - texture2D(u_mask, uv - vec2(px.x, 0.0)).r,
                 texture2D(u_mask, uv + vec2(0.0, px.y)).r - texture2D(u_mask, uv - vec2(0.0, px.y)).r) * 0.5;
  vec3 n = normalize(vec3(-mg * 5.0, 1.0));
  float rim = clamp(length(mg) * 2.2, 0.0, 1.0);
  float Kphi = KPHI / u_amb * u_glow;
  vec3 acc = vec3(0.0);
  float foc = 0.0;
  vec3 focC = vec3(0.0);
  float focH = 0.0;
  for (int j = 0; j < NL; j++) {
if (float(j) < u_n) {
    vec4 L = u_L[j];
    float hl = 0.8 + 0.8 * L.w;
    float phi = L.z * Kphi * step(0.002, L.z) * sizeGain(u_T[j].y, u_T[j].z, hl, u_T[j].x);
    vec2 q = pu - L.xy;
    float sd = sdOwn(pu, q, u_T[j].x, u_T[j].y);
#ifdef LIVE
    float inside = clamp(0.5 - (sd + 0.8 * step(5.5, u_T[j].x)) * u_dpr / u_unit, 0.0, 1.0); // edge aa v1
#else
    float inside = 1.0 - step(0.0, sd + 0.8 * step(5.5, u_T[j].x)); // a cutout's cut edge catches the light from under it
#endif
    // backlit: the sounding marker's own face gains value in the colour of its light, as tinted glass
    // over a lamp does; the cap below keeps its label legible
    float flatT = (1.0 - step(0.001, u_G[j].w) * (1.0 - step(2.5, u_T[j].x))) * (1.0 - step(5.5, u_T[j].x)); // a cutout's face is opaque paper
    foc = max(foc, flatT * inside * m * L.z);
    focC = max(focC, flatT * inside * m * L.z * u_C[j]);
    focH = max(focH, flatT * inside * m * L.z * u_T[j].w);
    acc += (1.0 - flatT) * u_G[j].rgb * max(u_C[j].r, max(u_C[j].g, u_C[j].b)) * L.z * Kphi * 0.015 / (RE * RE) * GLASS_EM * gPass(u_G[j].w) * exp(-max(sd, 0.0) / 4.0) * step(0.0, sd) * (1.0 - m) * 0.5;
    phi *= 1.0 - inside;
    vec3 v = vec3(-q, hl - TH * m);
    float r2 = dot(v, v) + RE * RE * 0.35;
    vec3 l = v / sqrt(r2);
    float E = phi * clamp(dot(n, l), 0.0, 1.0) / r2;
#ifdef LIVE
    float face = mix(0.5, 0.3, m);           // bulb v2 (Folio): the frosted bulb, hung under a lifted card, lights its neighbours' faces
#else
    float face = mix(0.5, 0.09, m);          // strings and ink take the light; printed cards stay matte
#endif
    float edge = m * rim * 1.4;               // the card's cut edge catches it
    acc += u_C[j] * (E * (face + edge) + ggx(n, l, mix(0.34, 0.40, m), mix(0.045, 0.040, m)) * E * (1.0 - 0.7 * m));
}
  }
  if (u_mode > 0.5) {
    // translucent paper plates: light from the lamps below passes through the sheet,
    // brightest straight above a lamp, falling off with the cube of the slant distance
    float tr = mk.b;
    vec3 T = vec3(0.0);
    for (int j = 0; j < NL; j++) {
if (float(j) < u_n) {
      vec4 L = u_L[j];
      float phi = L.z * Kphi * step(0.002, L.z);
      vec2 q = pu - L.xy;
      float hz = 14.0 + 1.6 * L.w;
      float r2 = dot(q, q) + hz * hz;
      T += u_C[j] * phi * hz / (r2 * sqrt(r2));
}
    }
    T *= 0.03 * tr;
    vec3 warm = vec3(1.0, 0.82, 0.61);
    // tone-map the brightness, keep the hue: warm paper light, never enough to lose a label
    float e = dot(T, vec3(0.2126, 0.7152, 0.0722));
    float g = 1.0 - exp(-e);
    vec3 day = 1.0 - min(g, 0.6) * (1.0 - warm);
    vec3 night = warm * min(g, 0.5);
    gl_FragColor = vec4(mix(day, night, u_onight), 1.0);
    return;
  }
  vec3 E = acc * obj * 0.9 * mix(0.7, 1.0, u_onight);
  vec3 col = 1.0 - pow(1.0 + E, vec3(-1.0 / 2.2));
  // a card's face may warm slightly, never enough to grey its label; its cut edge may catch the light fully
  // a neighbour's printed face may warm only faintly: light never repaints another marker
#ifdef LIVE
  float cap = mix(0.8, 0.24, m * (1.0 - rim)); // bulb v2: a neighbour warms as the path-traced bulb warms it; dodge keeps its label's contrast
#else
  float cap = mix(0.8, 0.06, m * (1.0 - rim));
#endif
  col = min(col, vec3(cap));
  float fv = 1.0 - exp(-FOCUS * foc);
  float hiC = max(1e-3, max(focC.r, max(focC.g, focC.b)));
  vec3 tint = focC / hiC;
  float dye = clamp(focH / max(foc, 1e-3), 0.0, 1.0);
  gl_FragColor = vec4(max(col, min(fv, mix(0.10, 0.30, dye)) * mix(vec3(1.0), tint, 0.85 * dye)), 1.0);
}
`;


  // marker glass v2: one sounding card at a time, opaque over the whole card, its label printed from the mask
  // lit objects v2 (Folio, under LIVE, in the stencil branch): a black card stays black and is lit through its cuts, as the
  // canon has it, honed so it reads by day. The light now blooms from each cut into the stock: gold right at a stroke or at
  // the rim, cooling to ember within about two pixels (n2: the label's cover on a ring 1.5 px out; the rim's by distance),
  // and a faint ember comes through the face itself over the lamp, in the sheet's flocs. The rim's own light is amber
  // (the lamp's pale gold read yellow on a thin ring); the letter's heart stays white. Owner, 5 Dec, after a first cut
  // turned whole faces orange and then gold: "I much prefer the lit rim and letter for the black tokens, maybe with very
  // subtle transmission through the material", and "Turning them to yellow looks particularly gross".
  const GLASS = COMMON + `
uniform vec2 u_res;
uniform float u_dpr;
uniform float u_unit;
uniform sampler2D u_mask;
uniform sampler2D u_paper;
uniform vec4 u_P;   // centre x, y (units, y up), lamp intensity, the card's swell now over its swell when measured
uniform vec4 u_S;   // shape type, size against the median card, dilation (css px), 1 = light label
uniform vec4 u_Gc;  // the lamp's colour after crossing this dye (max 1); w: how much the dye passes
uniform vec4 u_Fc;  // the card's own fill (linear)
uniform vec4 u_Ic;  // the label's ink (linear); w: the face's luminance limit (light label) or floor (dark label)
uniform vec4 u_K;   // stencil light v1: x half the outline stroke (css px), y 1 = a light outline, z 1 = dark card lit through its cuts, w 1 = outline painted under the fill
uniform float u_night;
#ifdef LIVE
uniform vec4 u_Rk;  // printed rim v1 (Folio): the outline's ink (linear), w half its stroke (css px)
vec3 pbrNeutral(vec3 c){
  float ks = 0.78, pk = max(c.r, max(c.g, c.b));
  if (pk < ks) return max(c, 0.0);
  float d = 1.0 - ks, npk = 1.0 - d * d / (pk + d - ks);
  c *= npk / pk;
  return mix(c, vec3(npk), 1.0 - 1.0 / (0.15 * (pk - npk) + 1.0));
}
#endif
// light transmission v1: the sheet's formation contrast, how much denser a die-cut edge is, the dye depth of a
// neutral dark stock, and the hot spot's exposure by day and by night
const float TR_FLOC = 0.32;
const float TR_CRUSH = 0.3;
const float TR_DYE_N = 0.7;
const float TR_GAIN_D = 2.4;
const float TR_GAIN_N = 2.2;
const float TR_FLOOR = 0.3;   // stencil light v1: light spread sideways in the sheet: the rim never goes dark
const float TR_CUT = 2.4;     // the lamp seen through a cut in a dark card
const float TR_EMBER = 0.5;   // the ember in the thinned fibres at a cut
// light transmission v1.1: less grain, hotter centres, a capped face keeps its strongest channel
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
  q /= s;
  float d;
  if (t < 0.5) d = sdBox(q, vec2(11.7), 2.21);
  else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.57), 2.08); }
  else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -5.949, 5.949), 10.304); d = length(h) * sign(h.y) - 2.08; }
  else d = length(q) - 13.0;
  return d * s;
}
float covAt(vec2 pS){ return texture2D(u_mask, pS * u_dpr / u_res).r; }
void main(){
  vec2 p = gl_FragCoord.xy / u_dpr;
  vec2 c = u_P.xy / u_unit;
  float sw = max(u_P.w, 0.05);
  vec2 pS = c + (p - c) / sw;                  // where this pixel sat on the card when it was measured
  vec2 q = (pS - c) * u_unit;
  float s = u_S.y;
  float sdA = sdShape(q, u_S.x, s);
  if (sdA > 3.5 * s) { gl_FragColor = vec4(0.0); return; }
  vec4 mk = texture2D(u_mask, pS * u_dpr / u_res);
  // cover the card's own anti-aliased edge and outline too, so no second edge shows round the lit face
  float d = u_S.z / sw, e = d * 0.7071;
  float a = max(mk.r, max(max(covAt(pS + vec2(d, 0.0)), covAt(pS - vec2(d, 0.0))), max(covAt(pS + vec2(0.0, d)), covAt(pS - vec2(0.0, d)))));
  a = max(a, max(max(covAt(pS + vec2(e, e)), covAt(pS - vec2(e, e))), max(covAt(pS + vec2(e, -e)), covAt(pS + vec2(-e, e)))));
#ifdef LIVE
  a = clamp(1.0 - (sdA / u_unit * sw - u_S.z + 0.6) * u_dpr, 0.0, 1.0); // edge aa v1: analytic, device px
  float aaIn = clamp(0.5 - sdA / u_unit * sw * u_dpr, 0.0, 1.0);
#endif
  if (a < 0.003) { gl_FragColor = vec4(0.0); return; }
  // light transmission v1: the card is a sheet of dyed paper with a lamp under it, and its face is what comes through.
  // 1. the lamp lights the underside unevenly: a cos^3 lobe from a lamp close under the card (a hot spot, dim rim)
  float Rm = 13.0 * s, hz = 0.60 * Rm;
  float lobe = pow(hz * hz / (dot(q, q) + hz * hz), 1.5);
  lobe = TR_FLOOR + (1.0 - TR_FLOOR) * lobe;
  // 2. the sheet is not uniform: flocs of fibre (denser, darker) with thinner paper between them, and a few long
  //    fibres. Fixed to the card, not the screen; each card has its own sheet. A die-cut edge is crushed, so a
  //    hair inside the cut the sheet is denser still.
  vec2 seed = fract(u_P.xy * vec2(0.01371, 0.01913)) * 157.0;
  vec2 fp = q + seed;
  float flo = vnoise(rot(0.7) * fp * 0.42) * 0.58 + vnoise(rot(2.1) * fp * 0.95 + 3.1) * 0.32 + vnoise(rot(4.4) * fp * 2.1 + 7.7) * 0.10;
  float fib = 0.0;
  for (int k = 0; k < 3; k++) {
    float an = float(k) * 2.09 + 0.4;
    fib += smoothstep(0.80, 0.97, vnoise(rot(an) * fp * vec2(0.16, 1.7) + float(k) * 11.3));
  }
  float thick = 1.0 + TR_FLOC * (flo - 0.5) - 0.03 * fib;
  float inCut = max(-sdA, 0.0) / max(s, 0.3);
  thick += TR_CRUSH * exp(-inCut / 0.75);
  // 3. Beer-Lambert per channel. The fill's reflectance stands in for its dye; a dark neutral stock (carbon and
  //    mixed dyes) loses blue first and red last, so black paper over a lamp glows ember, never grey or tan.
  vec3 fl = clamp(u_Fc.rgb, 0.003, 1.0);
  vec3 tau = -log(fl);
  float mxF = max(fl.r, max(fl.g, fl.b)), mnF = min(fl.r, min(fl.g, fl.b));
  float neutral = 1.0 - smoothstep(0.22, 0.40, (mxF - mnF) / (mxF + 0.02));   // a warm black or a cream is still plain stock
  tau *= mix(vec3(1.0), vec3(0.50, 0.92, 1.20), neutral * smoothstep(0.4, 2.5, (tau.r + tau.g + tau.b) / 3.0));
  // chromatic dyes are selective (a sheet's whole thickness of dye, more than reflection crosses); a neutral dark
  // stock is mostly carbon and scatters as much as it absorbs, so it passes more of the red
  // (the same curve as the glass colour: a pale dye is squared, a strong one passes a little warmth)
  float kS = clamp((1.0 - mnF / mxF - 0.6) / 0.35, 0.0, 1.0);
  float dk = mix(2.2 - 1.3 * kS * kS * (3.0 - 2.0 * kS), TR_DYE_N, neutral);
  vec3 Tr = exp(-dk * tau * thick);
  // paper scatters as well as absorbs: a floc passes less light than the thin sheet between flocs
  Tr *= exp(-0.9 * (thick - 1.0));
  float E = u_P.z;
  // the lamp under a card is warm white; by night, under plain stock it is the neck's own lamp, the colour of the
  // pool round the card (dim gold would read khaki), and under a coloured card it stays white enough to show the dye
  vec3 lampC = mix(vec3(1.0, 0.77, 0.48), mix(vec3(1.0, 0.80, 0.60), vec3(1.0, 0.416, 0.092), neutral), u_night);
#ifdef LIVE
//@F10
#endif
  // the hue is physical; the brightness is set per card, so every card's lamp shows (as the glass colour did)
  vec3 Tc = lampC * exp(-dk * tau);
  float pk = max(Tc.r, max(Tc.g, Tc.b));
  // blue light carries the least luminance per unit of energy, so a blue dye's centre gets a little more lamp
  float blueish = clamp((Tc.b - Tc.r) / max(pk, 1e-4) / 0.6, 0.0, 1.0);
  vec3 trans = lampC * Tr / max(pk, 1e-4) * E * lobe * mix(TR_GAIN_D, TR_GAIN_N, u_night) * (1.0 + 0.35 * blueish);
  // 4. the front still reflects the room. A camera exposed for a lamp in shot gives the room less, so plain stock's
  //    reflected colour steps back while its lamp burns (that is what lets white stock go amber by night); a coloured
  //    card keeps most of its own colour, so a lit card never reads darker than its unlit neighbours
  //    The front is also lit by the pool round the card, so what it reflects is warmed by the lamp: as a note dies the
  //    card cools through amber back to its own colour instead of passing through grey
  float dom = 1.0 - exp(-6.0 * E);   // exposure is set for the whole card, not per pixel: the rim stays dimmer
  vec3 refl = u_Fc.rgb * mix(vec3(1.0), lampC, dom * mix(0.35, 0.22, u_night)); // iv-black-paper v1: the front faces the room, not the pool
  vec3 x = refl * mix(1.0, mix(mix(0.85, 0.55, neutral), mix(0.8, 0.97, neutral), u_night), dom) + trans; // iv-black-paper v1: a lit white card is a lantern, not a brown disc
  // the label is the point: keep it at 3:1 or better against the lit face (below, after the film)
  float lum = dot(x, vec3(0.2126, 0.7152, 0.0722));
  // 5. tone-mapping: Khronos PBR Neutral in Folio LIVE (hue-preserving vermilion/cobalt); per-channel shoulder otherwise
  vec3 kn = vec3(0.86);
#ifdef LIVE
  x = pbrNeutral(x);
#else
  x = mix(x, kn + (1.0 - kn) * (1.0 - exp(-(x - kn) / (1.0 - kn))), step(kn, x));
#endif
  lum = dot(x, vec3(0.2126, 0.7152, 0.0722));
  // a light label caps the face's luminance (soft knee). It keeps the strongest channel and gives up the weaker ones
  // first, as a thicker layer of the same dye would: lit cobalt stays a vivid blue, red stays red-hot, ember stays
  // ember (scaling every channel down turned blue steel-grey). Only if that is not enough does it scale
  if (u_S.w > 0.5) {
    float lim = u_Ic.w, k0 = 0.7 * lim;
    if (lum > k0) {
      float l2 = k0 + (lim - k0) * (1.0 - exp(-(lum - k0) / (lim - k0)));
      // toward the dye's own colour (not the burned pixel's: the burn has already lifted the weaker channels), at the
      // pixel's own peak; plain black stock deepens gently, so ember stays ember rather than turning blood-red
      float mx = max(x.r, max(x.g, x.b));
      vec3 d = pow(Tc / max(pk, 1e-4), vec3(mix(3.0, 1.5, neutral))) * mx;
      float ld = dot(d, vec3(0.2126, 0.7152, 0.0722));
      float t = clamp((lum - l2) / max(lum - ld, 1e-4), 0.0, 1.0);
      x = mix(x, d, t);
      float l3 = dot(x, vec3(0.2126, 0.7152, 0.0722));
      if (l3 > l2) x *= l2 / max(l3, 1e-4);
      lum = dot(x, vec3(0.2126, 0.7152, 0.0722));
    }
  }
  // a dark label floors the face's luminance: brighten within the face's own hue (lit paper is never grey), and only
  // what one channel cannot carry spills to the others
  if (u_S.w < 0.5 && lum < u_Ic.w) {
    vec3 y = x * (u_Ic.w / max(lum, 1e-3));
    vec3 over = max(y - 1.0, 0.0); y = min(y, 1.0);
    float rest = dot(over, vec3(0.2126, 0.7152, 0.0722));
    x = mix(y, vec3(1.0), clamp(rest / max(1.0 - dot(y, vec3(0.2126, 0.7152, 0.0722)), 1e-3), 0.0, 1.0));
  }
  // printed ink sits on the front: a light ink is lit by the room and takes a little of the glow that diffuses
  // through it; a dark ink blocks the lamp and reads as a silhouette
#ifdef LIVE
  float lab = mk.b * clamp(0.5 - (sdA - 0.5) / u_unit * sw * u_dpr, 0.0, 1.0);
#else
  float lab = mk.b * step(sdA, 0.5);
#endif
  // Preserve 3D physical bevel & subtle studio catchlight on sounding tokens so glowing stones/lacquer never flatten into 2D stickers
  float gE = 0.35 * u_unit;
  vec2 gDir = vec2(sdShape(q + vec2(gE, 0.0), u_S.x, s) - sdShape(q - vec2(gE, 0.0), u_S.x, s), sdShape(q + vec2(0.0, gE), u_S.x, s) - sdShape(q - vec2(0.0, gE), u_S.x, s));
  gDir /= max(length(gDir), 1e-4);
  float gBev = 1.0 - smoothstep(0.0, 1.9 * s, max(-sdA, 0.0));
  float gLit = dot(gDir, normalize(vec2(-0.48, 0.56)));
  x *= 1.0 - gBev * (0.14 - 0.16 * gLit);
  x += vec3(1.0, 0.96, 0.90) * pow(max(gLit, 0.0), 3.0) * gBev * mix(0.16, 0.09, u_night) * (1.0 - u_K.z);
  vec3 ink = (u_S.w > 0.5) ? u_Ic.rgb + trans * 0.10 : u_Ic.rgb * 0.8 + trans * 0.015;
  vec3 lit = mix(x, ink, lab);
  // as the light dies the face returns to the card's own colours, then hands back to the drawing
  vec3 rest = mix(u_Fc.rgb, u_Ic.rgb, lab);
#ifdef LIVE
//@F11
#endif
  // stencil light v1: a dark plain card is opaque. Its light label and light outline are cuts through it, so the lamp
  // shows in them: the heart of each stroke burns to warm white, its edges stay gold where the cut walls shade them,
  // and the thinned fibres right at each cut pass a hair of ember into the black. The rest of the card stays black.
  if (u_K.z > 0.5) {
    float hw = u_K.x * u_unit, aa = 0.55 * u_unit;
    // the outline as drawn: only its outer half when it is painted under the fill (w = 1), else centred on the edge;
    // past the card's edge it is all outline
    float ring = u_K.y * (u_K.w > 0.5 ? smoothstep(-0.5 * aa, 0.5 * aa, sdA) : 1.0 - smoothstep(hw - aa, hw + aa, max(-sdA, 0.0)));
    float cut = max(lab, ring);
    // with a light outline the card ends where its outline ends: no black band past it
    a *= 1.0 - u_K.y * smoothstep(hw - 0.5 * aa, hw + 0.5 * aa, sdA);
    // how deep a pixel sits inside a cut (a stroke's heart or its edge), and how near the black is to one (the fringe)
    float in1 = 0.0, n1 = 0.0;
    for (int i = 0; i < 8; i++) {
      vec2 o = vec2(cos(float(i) * 0.785398), sin(float(i) * 0.785398));
      in1 += texture2D(u_mask, (pS + o * 0.7) * u_dpr / u_res).b;
      n1 += texture2D(u_mask, (pS + o * 0.6) * u_dpr / u_res).b;
    }
    in1 /= 8.0; n1 /= 8.0;
    float heart = max(lab * in1, ring * 0.7);
    float rd = max(abs(sdA) - hw, 0.0) / u_unit;
    float near = max(n1, u_K.y * exp(-rd / 0.3));   // a hair: about half a pixel
#ifdef LIVE
    float fr = clamp(near - cut, 0.0, 1.0) * aaIn;
#else
    float fr = clamp(near - cut, 0.0, 1.0) * step(sdA, 0.0);
#endif
    // what the cut shows: the page under the card, lit by the lamp right there (and by the room)
    vec3 seen = u_Ic.rgb * mix(1.0, 0.3, dom) + lampC * E * mix(0.7, 1.0, lobe) * 1.7 * mix(0.75, 1.0, heart); // stencil light v1.1
    seen = mix(seen, kn + (1.0 - kn) * (1.0 - exp(-(seen - kn) / (1.0 - kn))), step(kn, seen));
    vec3 body = u_Fc.rgb + vec3(1.0, 0.36, 0.08) * lampC.r * E * mix(0.7, 1.0, lobe) * 1.4 * fr;
#ifdef LIVE
//@F6
#endif
    lit = mix(body, seen, cut);
    rest = mix(u_Fc.rgb, u_Ic.rgb, cut);
  }
  // marker states v1: the face fades with its light, so the drawn card (its rim, its current state) shows through as it dies
  float hand = smoothstep(0.0, 0.12, E);
  vec3 col = mix(rest, lit, hand);
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), a * hand);
}
`;
  // ------------------------------------------------------------------ helpers
  const lin = (c) => c.map((x) => Math.pow(x / 255, 2.2));
  function parseColor(str) {
    if (!str) return null;
    str = str.trim();
    let m = /^#([0-9a-f]{3})$/i.exec(str);
    if (m) return m[1].split('').map((h) => parseInt(h + h, 16));
    m = /^#([0-9a-f]{6})/i.exec(str);
    if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(str);
    if (m) return [+m[1], +m[2], +m[3]];
    m = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(str);
    if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255];
    // lit fade colours v1: a colour mid-fade is reported in the space it interpolates in (oklab), and a browser may
    // report others; oklab and oklch are read here, anything else through a 1 px canvas
    const N = '(-?[\\d.]+(?:e[-+]?\\d+)?)(%?)';
    m = new RegExp('^okl(ab|ch)\\(\\s*' + N + '\\s+' + N + '\\s+' + N, 'i').exec(str);
    if (m) {
      const L = +m[2] / (m[3] ? 100 : 1);
      let A = +m[4] * (m[5] ? 0.004 : 1), B = +m[6] * (m[7] ? (m[1].toLowerCase() === 'ab' ? 0.004 : 3.6) : 1);
      if (m[1].toLowerCase() === 'ch') { const C = A, h = B * Math.PI / 180; A = C * Math.cos(h); B = C * Math.sin(h); }
      const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), mm = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
      const lin = [4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s];
      return lin.map((v) => { v = Math.min(1, Math.max(0, v)); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); });
    }
    if (/^(none|transparent|currentcolor|inherit|initial|url\()/i.test(str)) return null;
    try {
      if (colourCache.has(str)) return colourCache.get(str);
      if (!colourCtx) { const c = document.createElement('canvas'); c.width = c.height = 1; colourCtx = c.getContext('2d', { willReadFrequently: true }); }
      colourCtx.clearRect(0, 0, 1, 1); colourCtx.fillStyle = '#000'; colourCtx.fillStyle = str; colourCtx.fillRect(0, 0, 1, 1);
      const d = colourCtx.getImageData(0, 0, 1, 1).data, out = d[3] > 0 ? [d[0], d[1], d[2]] : null;
      if (colourCache.size > 256) colourCache.clear();
      colourCache.set(str, out);
      return out;
    } catch (e) {}
    return null;
  }
  let colourCtx = null;
  const colourCache = new Map();
  // lit fade colours v1: a marker restyled with a CSS fade is measured at the value it is fading to, not the one it
  // is leaving (a tapped card turning from pale to black is lit as the black card from the first frame)
  // main-lean v1: Element.getAnimations() walks every animation in the document, so asking it per marker colour cost
  // markers x animations while a board faded in; a measure asks the document once (same animations, same order)
  function animIndex() {
    try {
      if (!document.getAnimations) return false;
      const m = new Map();
      for (const a of document.getAnimations()) {
        const fx = a.effect, t = fx && fx.target;
        if (!t || fx.pseudoElement) continue;
        const l = m.get(t); if (l) l.push(a); else m.set(t, [a]);
      }
      return m;
    } catch (e) { return false; }
  }
  const NO_ANIMS = [];
  function fadeTo(el, prop, idx) {
    try {
      const list = idx && el.getRootNode() === document ? idx.get(el) || NO_ANIMS : el.getAnimations ? el.getAnimations() : NO_ANIMS;
      for (const a of list) {
        if (a.transitionProperty !== prop || a.playState === 'finished' || !a.effect) continue;
        const kf = a.effect.getKeyframes(), last = kf[kf.length - 1];
        const key = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        if (last && last[key] != null && last[key] !== '') return String(last[key]);
      }
    } catch (e) {}
    return getComputedStyle(el).getPropertyValue(prop);
  }
  function resolveColor(el, prop) {
    const raw = parseColor(getComputedStyle(el).getPropertyValue(prop));
    if (raw) return raw;
    while (el instanceof SVGElement && el.parentElement) el = el.parentElement;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;color:var(' + prop + ')';
    el.appendChild(probe);
    const c = parseColor(getComputedStyle(probe).color);
    probe.remove();
    return c;
  }
  // the lamp's colour once it has crossed a marker's dye (see the note at Set 2 in the patch kit)
  const lampCache = new Map();
  function lampThrough(rgb, night) {
    const key = (rgb || []).join(',') + (night ? 'n' : 'd');
    if (lampCache.has(key)) return lampCache.get(key);
    const s = (rgb || [236, 228, 214]).map((v) => v / 255);
    const chroma = Math.max(...s) - Math.min(...s);
    const k = Math.min(1, Math.max(0, (chroma - 0.06) / 0.4));
    const hue = k * k * (3 - 2 * k) * (FL ? FL.dye[+night] : 1); // bulb v1 (Folio): by night the frosted bulb lights the paper itself, the dye only tints it
    const t = s.map((v) => Math.sqrt(Math.pow(v, 2.2)));                       // single-pass transmittance
    const tl = Math.max(1e-3, 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2]);
    // a coloured plate passes its hue and only the light its dye lets through (a red gel passes about a
    // third of white): that is what keeps a red pool red instead of burning it white like the bare lamp
    const pure = [0, 1, 2].map((q) => t[q] / Math.max(...t));
    const c3 = [0, 1, 2].map((q) => (FL ? FL.lamp : LAMP)[q] * (1 - hue + hue * pure[q] * pure[q]));
    const lum = Math.max(1e-3, 0.2126 * c3[0] + 0.7152 * c3[1] + 0.0722 * c3[2]);
    const w = (night ? 0.86 : 0.8) + hue * (night ? 0.12 : 0.18);
    const pass = 1 - hue + hue * Math.pow(tl / Math.max(...t), 0.55);
    const out = c3.map((c) => (c * w + lum * (1 - w)) / lum * 0.35 * pass);
    out.hue = hue;
    lampCache.set(key, out);
    return out;
  }
  // marker glass v1: the colour a warm-white lamp takes crossing a card of this fill (max 1). Squaring the
  // normalised dye deepens low-chroma dyes, so navy glows cobalt rather than grey; paper passes the warmth.
  const glassCache = new Map();
  function glassOf(rgb, night) {
    const key = rgb.join(',') + (night ? 'n' : 'd');
    if (glassCache.has(key)) return glassCache.get(key);
    const s = rgb.map((v) => Math.pow(v / 255, 2.2)), mx = Math.max(s[0], s[1], s[2], 1e-4);
    const W = FL ? FL.W[+night] : night ? [1.0, 0.58, 0.21] : [1.0, 0.77, 0.48]; // stencil light v1: a touch less warm
    // a strongly coloured dye keeps a little warmth (hot red glass reads vermilion, not blood red)
    const mn = Math.min(s[0], s[1], s[2]) / mx, k = Math.min(1, Math.max(0, (1 - mn - 0.6) / 0.35)), ex = 2.2 - 1.3 * k * k * (3 - 2 * k);
    const c = s.map((v, q) => Math.pow(v / mx, ex) * W[q]), m2 = Math.max(c[0], c[1], c[2], 1e-4);
    const lum = 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
    const out = { c: c.map((v) => v / m2), lin: s, pass: 0.8 + 0.2 * Math.sqrt(lum) };
    glassCache.set(key, out); return out;
  }
  function sdMark(dx, dy, type, s) {
    dx /= s; dy /= s;
    let d;
    if (type === 0) {
      const qx = Math.abs(dx) - 11.7 + 2.21, qy = Math.abs(dy) - 11.7 + 2.21;
      d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 2.21;
    } else if (type === 2) {
      const rx = (dx - dy) * 0.70710678, ry = (dx + dy) * 0.70710678;
      const qx = Math.abs(rx) - 11.57 + 2.08, qy = Math.abs(ry) - 11.57 + 2.08;
      d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 2.08;
    } else if (type > 1.1) {
      let hx = Math.abs(dx), hy = Math.abs(dy);
      const dot = Math.min(-0.8660254 * hx + 0.5 * hy, 0);
      hx -= 2 * dot * -0.8660254; hy -= 2 * dot * 0.5;
      hx -= Math.max(-5.949, Math.min(5.949, hx)); hy -= 10.304;
      d = Math.hypot(hx, hy) * (hy < 0 ? -1 : 1) - 2.08;
    } else d = Math.hypot(dx, dy) - 13;
    return d * s;
  }
  // exact Euclidean distance transform (Felzenszwalb & Huttenlocher), squared distances in px
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function edt(inside, W, H) {
    const INF = 1e20, g = new Float64Array(W * H);
    for (let i = 0; i < W * H; i++) g[i] = inside[i] ? 0 : INF;
    const n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; edt1(f, H, d, v, z); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; }
    for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; edt1(f, W, d, v, z); for (let x = 0; x < W; x++) g[y * W + x] = d[x]; }
    return g;
  }
  function toneOf(cls) {
    if (cls.contains('k-tonic') || cls.contains('s-sq')) return 'tonic';
    if (cls.contains('t-a')) return 'a';
    if (cls.contains('t-b') || cls.contains('t-ab')) return 'b';
    return 'note';
  }
  const ctxJSON = (k) => { try { return JSON.parse(IntervalStore.get(k) || '{}'); } catch (e) { return {}; } };
  // room v1: the tuning comes from the instruments registry (05-iv-instruments.js, on the page before this script); the
  // nine-tuning table kept here for a page without it is gone
  const tuning = () => window.IntervalInstruments.current().midi;
  const capo = () => +ctxJSON('interval.context.v1').capo || 0;
  // room v1: a canvas set to print as an SVG <text> is styled (face, anchor, tracking), once for the two passes that redraw labels
  function typeOf(x, cs) {
    x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    x.textAlign = cs.textAnchor === 'middle' ? 'center' : cs.textAnchor === 'end' ? 'end' : 'start'; x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing && cs.letterSpacing !== 'normal' ? cs.letterSpacing : '0px';
  }

  // ------------------------------------------------------------------ touch sound: the band's recorded guitar (audio-rule v1); the plucked string below only if the band engine is missing
  const Pluck = (() => {
    let ac = null, out = null; const cache = new Map();
    function ctx() {
      if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = window.IntervalQuality ? window.IntervalQuality.newContext(A) : new A({ latencyHint: 'interactive' }); out = ac.createGain(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; out.connect(comp).connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function buf(m) {
      if (cache.has(m)) return cache.get(m);
      const sr = ac.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), N = Math.floor(sr / f), len = Math.floor(sr * Math.min(2.4, 1.1 + 90 / f));
      const d = new Float32Array(len); let seed = m * 9301 + 49297;
      const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
      let lp = 0; const bright = Math.min(0.85, 0.35 + f / 1600);
      for (let i = 0; i < N && i < len; i++) { lp += bright * (rnd() - lp); d[i] = lp; }
      const decay = Math.pow(0.001, 1 / (Math.min(2.4, 1.1 + 90 / f) * f));
      for (let i = N; i < len; i++) d[i] = decay * 0.5 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
      let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(d[i]));
      const g = pk ? 0.9 / pk : 1; for (let i = 0; i < len; i++) d[i] *= g * (i < 40 ? i / 40 : 1);
      const b = ac.createBuffer(1, len, sr); b.copyToChannel(d, 0); cache.set(m, b); return b;
    }
    return {
      // seconds until a sound started now leaves the speaker: light waits this long
      lat() {
        const B = window.IntervalBand, bc = B && B.transport && B.transport.ctx;
        if (bc && window.IntervalFeel) return window.IntervalFeel.audioLatency(bc);
        return ac && window.IntervalFeel ? window.IntervalFeel.audioLatency(ac) : 0;
      },
      play(midis, { strum = 0, vel = 0.7 } = {}) {
        const p = ctxJSON('interval.prefs.v1');
        if (p.sound === false) return;
        // audio-rule v1: the recorded guitar, through the band engine; while it gets ready, wait for it (up to 1.5 s)
        const B = window.IntervalBand, list = [].concat(midis);
        if (B && B.note) {
          // the hand v1: a strummed chord goes to the hand; single notes and unstrummed sets as before
          const go = () => { if (strum > 0 && list.length > 1 && B.strum) return B.strum(list, 0, { vel, roll: strum }); if (!B.note(list[0], 0, { vel })) return false; for (let i = 1; i < list.length; i++) B.note(list[i], i * strum, { vel: vel * (1 - i * 0.04) }); return true; };
          try { B.unlock && B.unlock(); } catch (e) {}
          if (go()) return;
          let tries = 0; const t = setInterval(() => { let ok = false; try { ok = go(); } catch (e) {} if (ok || ++tries > 30) clearInterval(t); }, 50);
          return;
        }
        const c = ctx(); if (!c) return;
        out.gain.value = 0.55 * (p.volume !== undefined ? +p.volume : 0.8);
        [].concat(midis).forEach((m, i) => {
          const s = c.createBufferSource(); s.buffer = buf(m);
          const g = c.createGain(); g.gain.value = vel * (1 - i * 0.04);
          const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400 + (m - 40) * 60;
          s.connect(lp).connect(g).connect(out); s.start(c.currentTime + 0.005 + i * strum);
        });
      },
    };
  })();

  let lastAppSound = -1e9, lastAud = null;
  window.addEventListener('ivl-notes', () => { lastAppSound = performance.now(); }, true);

  // ------------------------------------------------------------------ the one renderer every diagram shares
  const Engine = (() => {
    let canvas = null, gl = null, P = null, failed = false, lite = false, lod = false, lost = false, relite = null;
    // after a lost context, try again when the page is shown again
    const retry = () => {
      if (!lost || document.visibilityState === 'hidden') return;
      lost = false; failed = false; gl = null; P = null; canvas = null; lite = false;
      for (const s of surfaces.values()) if (s && s.visible) s.activate();
    };
    document.addEventListener('visibilitychange', retry);
    addEventListener('pageshow', retry);
    addEventListener('focus', retry);
    function init() {
      if (gl || failed) return !!gl;
      try {
        canvas = document.createElement('canvas');
        canvas.width = 2; canvas.height = 2;
        gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
        if (!gl) throw new Error('WebGL unavailable');
        canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); failed = true; gl = null; lost = true; status('off', 'the graphics context was lost; it comes back when you return'); for (const s of surfaces.values()) if (s) s.drop(); });
        const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'compile'); return x; };
        lod = !!gl.getExtension('EXT_shader_texture_lod');
        const head = (l) => (lod ? '#extension GL_EXT_shader_texture_lod : enable\n#define HAS_LOD 1\n#define SDFTEX(uv) texture2DLodEXT(u_sdf, uv, 0.0)\n' : '#define SDFTEX(uv) texture2D(u_sdf, uv)\n') + '#define NL ' + NL + '\n' + (l ? '#define LITE 1\n' : '') + (FL ? '#define LIVE 1\n' : '');
        const prog1 = (fs, names) => {
          const p = gl.createProgram();
          gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
          gl.bindAttribLocation(p, 0, 'a_pos'); gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
          const u = {}; names.forEach((n) => { u[n] = gl.getUniformLocation(p, n); }); return { p, u };
        };
        const prog = (fs, names) => { try { return prog1(head(lite) + fs, names); } catch (e) { if (lite) throw e; console.warn('[interval lit] full shader failed, using lite:', e && e.message); lite = true; return prog1(head(true) + fs, names); } };
        const shared = ['u_res', 'u_dpr', 'u_size', 'u_unit', 'u_mask', 'u_sdf', 'u_L', 'u_T', 'u_C', 'u_G', 'u_F', 'u_glow', 'u_amb', 'u_n', 'u_occl', 'u_nlift'];
        P = { glass: (() => { try { return prog1(head(false) + fl(GLASS), ['u_res', 'u_dpr', 'u_unit', 'u_mask', 'u_paper', 'u_P', 'u_S', 'u_Gc', 'u_Fc', 'u_Ic', 'u_K', 'u_night']); } catch (e) { console.warn('[interval lit] glass off:', e && e.message); return null; } })(), pre: prog1(PRE, ['u_dpr']), under: prog(fl(UNDER), shared.concat(['u_paper', 'u_base', 'u_tooth', 'u_night', 'u_R', 'u_RC', 'u_rn', 'u_IN', 'u_inN', 'u_ink', 'u_D', 'u_Dd', 'u_sun', 'u_live', 'u_vp', 'u_expo', 'u_vnight'])), over: prog(OVER, shared.concat(['u_mode', 'u_onight', 'u_route', 'u_paper'])) };
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        P.fb = gl.createFramebuffer(); P.quad = b;
        // folio live light v1: the cards' own pass (minimum blending: the darkest shadow, the nearest edge)
        if (FL) try {
          const mm = gl.getExtension('EXT_blend_minmax'); if (!mm) throw new Error('no min blend');
          const p = gl.createProgram();
          gl.attachShader(p, sh(gl.VERTEX_SHADER, FL.VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FL.FS));
          gl.bindAttribLocation(p, 0, 'a_pos'); gl.bindAttribLocation(p, 1, 'a_c'); gl.bindAttribLocation(p, 2, 'a_h'); gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
          const u = {}; ['u_wh', 'u_mode', 'u_ko'].forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
          P.live = { p, u, min: mm.MIN_EXT, buf: gl.createBuffer(), white: tex() };
          gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, P.live.white);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); setp();
        } catch (e) { console.warn('[interval lit] live shadows off:', e && e.message); P.live = null; }
        if (P.live) P.cards = FL.cardsInit(gl, sh); // lit cards v1 (Folio)
        // lit-governor v1: last resort for a device that cannot keep up; same programs, simplified shadows
        relite = () => {
          if (lite) return false;
          lite = true;
          P.under = prog(fl(UNDER), shared.concat(['u_paper', 'u_base', 'u_tooth', 'u_night', 'u_R', 'u_RC', 'u_rn', 'u_IN', 'u_inN', 'u_ink', 'u_D', 'u_Dd', 'u_sun', 'u_live', 'u_vp', 'u_expo', 'u_vnight']));
          P.over = prog(OVER, shared.concat(['u_mode', 'u_onight', 'u_route', 'u_paper']));
          return true;
        };
        console.info('[interval lit] on' + (lite ? ' (lite)' : '') + (lod ? '' : ' (no lod)'));
        status(lite ? 'lite' : 'on');
        return true;
      } catch (e) { failed = true; gl = null; console.warn('[interval lit] off:', e && e.message ? e.message : e); status('off', 'the graphics chip refused the lighting (' + String(e && e.message ? e.message : e).slice(0, 80) + ')'); return false; }
    }
    function fit(w, h) { if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); } }
    const tex = () => gl.createTexture();
    function setp() {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    function bakePaper(s) {
      const cw = s.cw, ch = s.ch;
      if (!s.tPaper) s.tPaper = tex();
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, s.tPaper);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cw, ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, P.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.tPaper, 0);
      gl.viewport(0, 0, cw, ch); gl.useProgram(P.pre.p); gl.uniform1f(P.pre.u.u_dpr, s.dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    function upload(s, maskCanvas, sdf, inkCanvas) {
      if (!s.tMask) { s.tMask = tex(); s.tSdf = tex(); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tMask);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas); setp();
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.tSdf);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, s.W, s.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, sdf); setp();
      if (inkCanvas !== false) inkTex(s, inkCanvas); // lit-rebuild v1: false keeps the ink already uploaded
    }
    // the ink layer: a canvas the size of the surface, or nothing printed
    function inkTex(s, inkCanvas) {
      if (!s.tInk) s.tInk = tex();
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, s.tInk);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (inkCanvas) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, inkCanvas);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      setp(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    }
    function release(s) { if (!gl) return; for (const k of ['tPaper', 'tMask', 'tSdf', 'tInk', 'tSun', 'tField']) if (s[k]) { gl.deleteTexture(s[k]); s[k] = null; } s.liveSig = ''; }
    // folio live light v1: the cards' own pass (folio-lit.js, fetched with the look)
    function live(s, cards, n) { FL.live(gl, P, tex, setp, s, cards, n); }
    function uniforms(p, s, act) {
      const u = p.u, unit = s.unit;
      gl.uniform2f(u.u_res, s.cw, s.ch); gl.uniform1f(u.u_dpr, s.dpr); gl.uniform2f(u.u_size, s.W, s.H); gl.uniform1f(u.u_unit, unit);
      gl.uniform1i(u.u_mask, 0); gl.uniform1i(u.u_sdf, 1);
      gl.uniform1f(u.u_glow, (s.night ? 0.94 : 0.86) * (s.night ? s.gainNight : s.gainDay) * (s.sheetWant && !s.night ? 0.62 : 1)); // crisp shadowed daylight pools revealing cotton rag tooth!
      gl.uniform1f(u.u_amb, s.night ? 0.16 : 0.38);
      gl.uniform1f(u.u_occl, s.occl); gl.uniform1f(u.u_n, act.length);
      gl.uniform1f(u.u_nlift, act.reduce((n, a) => n + (Math.fround(a.lift) >= 1.5 && a.k.type < 4.5 ? 1 : 0), 0)); // paper cutouts v1: only cards lift
      const L = new Float32Array(NL * 4), T = new Float32Array(NL * 4), C = new Float32Array(NL * 3), G = new Float32Array(NL * 4), F = new Float32Array(NL * 4);
      act.forEach((a, j) => {
        L[j * 4] = a.k.x * unit; L[j * 4 + 1] = (s.H - a.k.y) * unit; L[j * 4 + 2] = a.I; L[j * 4 + 3] = a.lift;
        T[j * 4] = a.k.type; T[j * 4 + 1] = a.k.M / s.mMed; T[j * 4 + 2] = (a.k.pad || 0) * unit;
        const C3 = lampThrough(a.k.fill || parseColor(TINT[a.k.tone] || TINT.note), s.night);
        for (let q = 0; q < 3; q++) C[j * 3 + q] = C3[q];
        T[j * 4 + 3] = C3.hue;
        // a solid, single-colour card on a board is repainted lit; anything else keeps the flat tint
        const gl3 = a.k.glass && a.k.type < 3 ? glassOf(a.k.fill, s.night) : null;
        if (gl3) {
          G[j * 4] = gl3.c[0]; G[j * 4 + 1] = gl3.c[1]; G[j * 4 + 2] = gl3.c[2]; F[j * 4] = gl3.lin[0]; F[j * 4 + 1] = gl3.lin[1]; F[j * 4 + 2] = gl3.lin[2];
          // a light label that the lit card would outshine turns to a silhouette (quiet cards by night);
          // white letters on navy or the red root stay white
          const K = s.night ? 1.0 : 0.95, keep = s.night ? 0.42 : 0.9;
          const lit = [0, 1, 2].map((q) => Math.min(1, gl3.lin[q] * keep + gl3.c[q] * gl3.pass * K)), litL = 0.2126 * lit[0] + 0.7152 * lit[1] + 0.0722 * lit[2];
          const inkL = a.k.ink ? a.k.ink.map((v) => Math.pow(v / 255, 2.2)).reduce((t, v, q) => t + v * [0.2126, 0.7152, 0.0722][q], 0) : 0;
          G[j * 4 + 3] = gl3.pass + (inkL > 0.3 && litL > 0.45 * inkL ? 2 : 0);
        }
        F[j * 4 + 3] = a.swell || 1;
      });
      for (let j = act.length; j < NL; j++) F[j * 4 + 3] = 1;
      for (let j = act.length; j < NL; j++) T[j * 4 + 1] = 1;
      gl.uniform4fv(u.u_L, L); gl.uniform4fv(u.u_T, T); gl.uniform3fv(u.u_C, C); gl.uniform4fv(u.u_G, G); gl.uniform4fv(u.u_F, F);
    }
    // marker glass v2 + Folio v2 speaking-length acoustic string vibration
    function drawVibration(s, act) {
      if (!s.gctx || !s.vibMeta || RMQ.matches) return;
      const ctx = s.gctx, d = s.dpr, now = performance.now() / 1000;
      const { strings, frets, vert, lh } = s.vibMeta;
      if (!strings || !strings.length) return;
      ctx.save();
      ctx.scale(d, d);
      ctx.lineCap = 'round';
      for (const a of act) {
        if (a.I < 0.03) continue;
        const m = /^(\d+):(\d+)$/.exec(a.k.id || '');
        const sIdx = m ? +m[1] : (a.k.el && a.k.el.dataset && a.k.el.dataset.s != null ? +a.k.el.dataset.s : -1);
        const fIdx = m ? +m[2] : (a.k.el && a.k.el.dataset && a.k.el.dataset.f != null ? +a.k.el.dataset.f : -1);
        if (sIdx < 0 || fIdx < 0 || !strings[sIdx]) continue;
        const str = strings[sIdx];
        const fWire = frets.get(fIdx);
        if (vert) continue;
        // Speaking length: strictly from fretted wire (anchor = 0 amp) toward bridge (never nut-ward of fretted fret!)
        const x0 = fWire != null ? fWire : (lh ? a.k.x - a.k.M * 0.5 : a.k.x + a.k.M * 0.5);
        const x1 = lh ? Math.min(str.x1, str.x2) : Math.max(str.x1, str.x2);
        const span = Math.abs(x1 - x0);
        if (span < 18) continue;
        const y0 = str.y;
        const gauge = Math.max(0.8, Math.min(2.4, str.sw || 1.2));
        const maxAmp = Math.min(3.6, (1.1 + gauge * 0.95) * Math.pow(a.I, 0.85));
        const freq = 34 + (sIdx * 7) + (fIdx * 1.4);
        const ph = Math.sin(now * freq);
        const env = maxAmp * (0.45 + 0.55 * Math.abs(ph));
        const midX = (x0 + x1) * 0.5;
        // Clip speaking-length vibration cleanly behind every cut-paper marker along this string
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, s.W, s.H);
        for (const mk of s.marks || []) {
          if (mk.type <= 2 && Math.abs(mk.y - y0) < mk.M + 6) {
            const rr = mk.M * (mk.type === 2 ? 1.08 : 1.02) + 0.8;
            ctx.moveTo(mk.x + rr, mk.y);
            ctx.arc(mk.x, mk.y, rr, 0, Math.PI * 2, true);
          }
        }
        ctx.clip('evenodd');
        // Two crisp standing-wave envelope arcs (+env, -env) anchored at x0 & x1, softly tapering in luminance toward the bridge
        const al = Math.min(0.56, a.I * (s.night ? 0.52 : 0.32));
        const gEnv = ctx.createLinearGradient(x0, y0, x1, y0);
        if (s.night) {
          gEnv.addColorStop(0, `rgba(255, 224, 174, ${(al * 0.95).toFixed(3)})`);
          gEnv.addColorStop(0.45, `rgba(255, 214, 158, ${(al * 0.65).toFixed(3)})`);
          gEnv.addColorStop(1, `rgba(220, 198, 166, ${(al * 0.25).toFixed(3)})`);
        } else {
          gEnv.addColorStop(0, `rgba(116, 86, 56, ${(al * 0.92).toFixed(3)})`);
          gEnv.addColorStop(0.5, `rgba(82, 68, 54, ${(al * 0.58).toFixed(3)})`);
          gEnv.addColorStop(1, `rgba(60, 52, 44, ${(al * 0.22).toFixed(3)})`);
        }
        ctx.strokeStyle = gEnv;
        ctx.lineWidth = Math.max(0.85, gauge * 0.62);
        for (const sgn of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(midX, y0 + sgn * env * 1.4, x1, y0);
          ctx.stroke();
        }
        // Bright instantaneous travelling core wave
        const gCore = ctx.createLinearGradient(x0, y0, x1, y0);
        if (s.night) {
          gCore.addColorStop(0, `rgba(255, 246, 224, ${(al * 1.1).toFixed(3)})`);
          gCore.addColorStop(0.55, `rgba(248, 232, 198, ${(al * 0.72).toFixed(3)})`);
          gCore.addColorStop(1, `rgba(216, 206, 188, ${(al * 0.3).toFixed(3)})`);
        } else {
          gCore.addColorStop(0, `rgba(52, 42, 32, ${(al * 0.88).toFixed(3)})`);
          gCore.addColorStop(0.6, `rgba(48, 42, 36, ${(al * 0.52).toFixed(3)})`);
          gCore.addColorStop(1, `rgba(48, 44, 38, ${(al * 0.24).toFixed(3)})`);
        }
        ctx.strokeStyle = gCore;
        ctx.lineWidth = Math.max(0.7, gauge * 0.48);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(midX, y0 + ph * env * 1.3, x1, y0);
        ctx.stroke();
        ctx.restore();
        const bx = Math.max(0, Math.floor((Math.min(x0, x1) - 4) * d));
        const by = Math.max(0, Math.floor((y0 - maxAmp * 2 - 4) * d));
        const bw = Math.min(s.cw, Math.ceil((Math.max(x0, x1) + 4) * d)) - bx;
        const bh = Math.min(s.ch, Math.ceil((y0 + maxAmp * 2 + 4) * d)) - by;
        if (bw > 0 && bh > 0) s.glassBoxes.push([bx, by, bw, bh]);
      }
      ctx.restore();
    }
    function glassPass(s, faces, sy, act) {
      if (!s.gctx) return;
      if (P.cards && s.liveOn) FL.cards(gl, P, s, canvas, sy, SHEET_NIGHT, act); // lit cards v2 (Folio + 1-bounce rim)
      if (s.glassBoxes) for (const b of s.glassBoxes) s.gctx.clearRect(b[0], b[1], b[2], b[3]);
      s.glassBoxes = [];
      if (!faces.length || !P.glass) return;
      const G = P.glass, u = G.u, d = s.dpr;
      gl.useProgram(G.p);
      gl.uniform2f(u.u_res, s.cw, s.ch); gl.uniform1f(u.u_dpr, d); gl.uniform1f(u.u_unit, s.unit);
      gl.uniform1i(u.u_mask, 0); gl.uniform1i(u.u_paper, 2); gl.uniform1f(u.u_night, s.night ? 1 : 0);
      gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0);
      const W3 = [0.2126, 0.7152, 0.0722];
      for (const a of faces) {
        // lit objects v2 (Folio): night plain stock (#C4BEB3 / #8E887E) maps to undimmed cotton #EEEAE1 under its own lamp
        const k = a.k, sw = a.swell || 1, fKey = k.fill.map(Math.round).join();
        const isDim = !!(k.el && (k.el.classList.contains('is-dim') || k.el.classList.contains('k-ghost')));
        const plainNight = s.night && (fKey === '196,190,179' || fKey === '142,136,126');
        const gc = glassOf(plainNight ? [238, 234, 225] : k.fill, s.night);
        const r = k.M * 1.3 * sw + (k.sw || 0) + 3;
        const bx = Math.max(0, Math.floor((k.x - r) * d)), by = Math.max(0, Math.floor((k.y - r) * d));
        const bw = Math.min(s.cw, Math.ceil((k.x + r) * d)) - bx, bh = Math.min(s.ch, Math.ceil((k.y + r) * d)) - by;
        if (bw <= 0 || bh <= 0) continue;
        const ink = (k.ink || (s.night ? [236, 229, 214] : [29, 36, 51])).map((v) => Math.pow(v / 255, 2.2));
        let inkL = ink[0] * W3[0] + ink[1] * W3[1] + ink[2] * W3[2], light = inkL > 0.35;
        // Constant-polarity guard: dyed chromatic cards (vermilion root, cobalt colour) ALWAYS keep white ink;
        // only light neutral plain-stock cards flip light labels to a silhouette over their lamp
        const fillL = gc.lin[0] * W3[0] + gc.lin[1] * W3[1] + gc.lin[2] * W3[2];
        const fMx = Math.max(gc.lin[0], gc.lin[1], gc.lin[2]), fMn = Math.min(gc.lin[0], gc.lin[1], gc.lin[2]);
        const isChromatic = (fMx - fMn) / (fMx + 0.02) > 0.28;
        if (!isDim && light && fillL > 0.2 && !isChromatic) { ink[0] = 0.026; ink[1] = 0.019; ink[2] = 0.012; inkL = 0.02; light = false; }
        // 3:1 for bold labels: a light label caps the face's luminance, a dark one floors it
        let lim = light ? Math.max(0.12, (inkL + 0.05) / 3.0 - 0.05) : Math.min(0.6, (inkL + 0.05) * 3.4 - 0.05);
        gl.uniform4f(u.u_P, k.x * s.unit, (s.H - k.y) * s.unit, isDim ? a.I * 0.45 : a.I, sw);
        gl.uniform4f(u.u_S, k.type, k.M / s.mMed, (k.sw || 0) / 2 + 0.6, light || isDim ? 1 : 0);
        gl.uniform4f(u.u_Gc, gc.c[0], gc.c[1], gc.c[2], gc.pass);
        gl.uniform4f(u.u_Fc, gc.lin[0], gc.lin[1], gc.lin[2], 0);
        gl.uniform4f(u.u_Ic, ink[0], ink[1], ink[2], light ? lim : Math.min(0.6, (inkL + 0.05) * 3.4 - 0.05));
        // stencil light v1: a dark plain card (or dimmed hollow outline card) stays hollow/dark and lights only through its cuts/rim
        const stencil = isDim || (light && fMx < 0.08 && (fMx - fMn) / (fMx + 0.02) < 0.3);
        const skL = k.skc ? k.skc.map((v) => Math.pow(v / 255, 2.2)).reduce((t, v, q) => t + v * W3[q], 0) : 0;
        gl.uniform4f(u.u_K, (k.sw || 0) / 2, (isDim ? 1 : skL > 0.35 && (k.sw || 0) > 0.3 ? 1 : 0), stencil ? 1 : 0, k.po ? 1 : 0);
        if (FL) FL.rim(gl, G.p, k, s);
        gl.scissor(bx, s.ch - by - bh, bw, bh); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        s.gctx.drawImage(canvas, bx, sy + by, bw, bh, bx, by, bw, bh);
        s.glassBoxes.push([bx, by, bw, bh]);
      }
      gl.disable(gl.SCISSOR_TEST);
    }
    // draw one surface into the shared canvas, then copy into that surface's own canvases
    // lit-perf v1: R = [x, y, w, h] in the surface's device px (top-left origin); only that part is drawn and copied
    function render(s, act, R) {
      fit(s.cw, s.ch);
      const sy = canvas.height - s.ch;
      const rx = R ? R[0] : 0, ry = R ? R[1] : 0, rw = R ? R[2] : s.cw, rh = R ? R[3] : s.ch;
      const clip = () => { gl.enable(gl.SCISSOR_TEST); gl.scissor(rx, s.ch - ry - rh, rw, rh); };
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, s.cw, s.ch);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tMask);
      const lv = !!(P.live && s.liveOn && s.tSun && s.tField); // folio live light v1
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lv ? s.tField : s.tSdf);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, s.tPaper);
      if (act.length && s.overPass !== false) {
        gl.useProgram(P.over.p); uniforms(P.over, s, act);
        gl.uniform1f(P.over.u.u_mode, s.overMode || 0); gl.uniform1f(P.over.u.u_onight, s.night ? 1 : 0);
        gl.uniform1i(P.over.u.u_paper, 2); gl.uniform1f(P.over.u.u_route, 0);
        clip(); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.SCISSOR_TEST);
        s.octx.clearRect(rx, ry, rw, rh); s.octx.drawImage(canvas, rx, sy + ry, rw, rh, rx, ry, rw, rh); s.overShown = true;
        glassPass(s, s.faces || [], sy, act);
      } else {
        if (s.overShown) { s.octx.clearRect(0, 0, s.cw, s.ch); s.overShown = false; }
        glassPass(s, [], sy, []);
      }
      gl.useProgram(P.under.p); uniforms(P.under, s, act);
      gl.uniform1i(P.under.u.u_paper, 2);
      if (!s.tInk) inkTex(s, null);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, s.tInk); gl.uniform1i(P.under.u.u_ink, 3);
      gl.uniform3f(P.under.u.u_base, s.base[0], s.base[1], s.base[2]);
      gl.uniform1f(P.under.u.u_tooth, s.tooth * (s.night ? 0.46 : 0.58)); // matches sheet-day/night.webp grain amplitude seamlessly inside the window frame
      gl.uniform1f(P.under.u.u_night, s.night ? 1 : 0);
      if (P.under.u.u_inN) gl.uniform1f(P.under.u.u_inN, 0);
      if (FL) {
        // folio live light v1: the cards' light of this frame; and Folio's night is lit by the low lamp it was drawn
        // for (the line above lost u_night to its comment on 29 Nov; the default look keeps that, see CHANGELOG)
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, lv ? s.tSun : (P.live ? P.live.white : null));
        gl.uniform1i(P.under.u.u_sun, 4); gl.uniform1f(P.under.u.u_live, lv ? 1 : 0);
        // one surface v1: a strip of the desk's own stock, under the page's light
        const vp = s.sheet && s.vp; gl.uniform4f(P.under.u.u_vp, vp ? vp[0] : 0, vp ? vp[1] : 0, vp ? vp[2] : 0, vp ? vp[3] : 0);
        gl.uniform1f(P.under.u.u_expo, vp && s.night ? SHEET_NIGHT : 0.84); gl.uniform1f(P.under.u.u_vnight, s.night ? 1 : 0);
      }
      { const D = s.dipU; gl.uniform4f(P.under.u.u_D, D ? D[0] : 0, D ? D[1] : 0, D ? D[2] : 1, D ? D[3] : 1); gl.uniform1f(P.under.u.u_Dd, D ? D[4] : 0); } // press v1
      {
        const R = new Float32Array(32), RC = new Float32Array(32), rg = (s.regions || []).slice(0, 8), un = s.unit;
        rg.forEach((r, i) => {
          R[i * 4] = (r.x0 + r.x1) / 2 * un; R[i * 4 + 1] = (s.H - (r.y0 + r.y1) / 2) * un; R[i * 4 + 2] = (r.x1 - r.x0) / 2 * un; R[i * 4 + 3] = (r.y1 - r.y0) / 2 * un;
          // the window is lit by a warm white lamp, tinted a little by the window's own colour (a pair
          // of compared windows stays gold and blue)
          const f = (r.fill || [236, 228, 214]).map((v) => Math.pow(v / 255, 2.2)), fm = Math.max(f[0], f[1], f[2], 1e-3);
          const sr = (r.fill || [0, 0, 0]).map((v) => v / 255), chroma = Math.max(...sr) - Math.min(...sr);
          const W = [1.0, 0.80, 0.58], k = Math.min(1, chroma / 0.5) * 0.4;
          const c = W.map((w, q) => w * (1 - k) + (f[q] / fm) * k), mx = Math.max(c[0], c[1], c[2]);
          RC[i * 4] = c[0] / mx; RC[i * 4 + 1] = c[1] / mx; RC[i * 4 + 2] = c[2] / mx; RC[i * 4 + 3] = r.r * un;
        });
        gl.uniform4fv(P.under.u.u_R, R); gl.uniform4fv(P.under.u.u_RC, RC); gl.uniform1f(P.under.u.u_rn, rg.length);
      }
      clip(); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.SCISSOR_TEST);
      s.uctx.clearRect(rx, ry, rw, rh); s.uctx.drawImage(canvas, rx, sy + ry, rw, rh, rx, ry, rw, rh);
    }
    return { init, render, bakePaper, upload, release, live, get canLive() { return !!(gl && P && P.live); }, ink: (s, c) => { if (gl) inkTex(s, c); }, goLite: () => { try { return !!(gl && relite && relite()); } catch (e) { return false; } }, get ok() { return !!gl; } };
  })();

  // ------------------------------------------------------------------ lit-meter v1: what a lit frame costs on this device
  const LitMeter = (() => {
    const ms = [], px = [];
    const govOff = () => { try { return IntervalStore.get('interval.lit.governor') === 'off' || /[?&]lit=full\b/.test(location.search); } catch (e) { return false; } };
    const api = {
      add(t, p, n) {
        ms.push(t); px.push(p); if (ms.length > 300) { ms.shift(); px.shift(); }
        // lit-governor v1: only a device that is failing badly gives up the cone shadows, and only for this session
        if (!api.gave && ms.length >= 12 && !govOff()) {
          const last = ms.slice(-60).sort((a, b) => a - b), med = last[last.length >> 1], spent = last.reduce((a, b) => a + b, 0);
          if (med > 50 && spent > 1500 && Engine.goLite()) {
            api.gave = { median: med, at: Date.now() };
            status('lite', 'this device took ' + Math.round(med) + ' ms per lit frame, so the shadows were simplified for this visit');
            window.IntervalLit.label = 'On, shadows simplified for this visit (' + Math.round(med) + ' ms per frame)';
            for (const s of surfaces.values()) if (s && s.ready) { s.inval = true; s.schedule(false); }
          }
        }
      },
      stats() {
        if (!ms.length) return null;
        const s = [...ms].sort((a, b) => a - b), q = (f) => s[Math.min(s.length - 1, Math.floor(f * s.length))];
        return { frames: ms.length, median: q(0.5), p95: q(0.95), worst: s[s.length - 1], mpx: px.reduce((a, b) => a + b, 0) / px.length / 1e6 };
      },
      clear() { ms.length = 0; px.length = 0; },
    };
    window.IntervalLitMeter = api;
    return api;
  })();

  // ------------------------------------------------------------------ a surface: any diagram that sits on lit paper
  const surfaces = new Map();
  document.addEventListener('close', (e) => { if (e.target && e.target.tagName === 'DIALOG') for (const sf of surfaces.values()) if (sf && sf.covered && sf.schedule) sf.schedule(); }, true);
  class Surface {
    constructor(host, svg, area) {
      this.host = host; this.svg = svg; this.area = area || svg;
      this.box = this.area.parentElement;
      this.t0 = new Map(); this.tOff = new Map(); this.amp = new Map(); this.tau = new Map(); this.bare = new Map();
      this.prevSounding = new Map(); this.gainDay = 1; this.gainNight = 1; this.occl = 1; this.tooth = 1;
      this.mo = new MutationObserver((recs) => {
        if (this._mutSkip) return;
        let real = false;
        for (const r of recs) {
          if (r.type !== 'attributes' || r.attributeName !== 'class') { real = true; break; }
          const el = r.target;
          if (!el || !el.classList || (!el.classList.contains('udf-n') && !el.classList.contains('fw-visit'))) { real = true; break; }
          const prev = (r.oldValue || '').replace(/\bfo-lit\b/g, '').trim().replace(/\s+/g, ' ');
          const cur = (el.getAttribute('class') || '').replace(/\bfo-lit\b/g, '').trim().replace(/\s+/g, ' ');
          if (prev !== cur) { real = true; break; }
        }
        if (real) this.schedule(true);
      });
      this.mo.observe(this.svg, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'transform', 'd', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'x', 'y', 'rx'], characterData: true });
      this.onFontDone = () => { this.inkKey = null; if (this.schedule) this.schedule(true); };
      if (document.fonts) {
        if (document.fonts.ready) document.fonts.ready.then(this.onFontDone);
        if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', this.onFontDone);
      }
      this.ro = new ResizeObserver(() => this.schedule(true, true)); this.ro.observe(this.area);
      this.io = new IntersectionObserver((es) => { for (const e of es) this.visible = e.isIntersecting; if (this.visible) this.activate(); else this.idleOff(); }, { rootMargin: '200px' });
      this.io.observe(this.area);
      this.onDown = (ev) => this.down(ev);
      this.area.addEventListener('pointerdown', this.onDown, { passive: true });
      this.onMoved = () => this.schedule(true); this.svg.addEventListener('fw-moved', this.onMoved); // a bent note: light and shadow follow it
      // morph v1: cards that travel are in the air (no shadow); when they lift and when they land the paper's last
      // frame stays on top a moment and dissolves into the new one, so shadows leave and arrive instead of blinking
      this.onAir = (ev) => { const ms = ev.detail && ev.detail.ms; if (ms > 0 && !this.liveOn) this.veilMs = ms; this.schedule(true); }; this.svg.addEventListener('fw-air', this.onAir);
      // lit fade colours v1: when a marker's colour or opacity fade ends, measure again (nothing stays at a mid-fade value)
      this.onFaded = (ev) => { const p = ev.propertyName; if (p === 'fill' || p === 'opacity' || p === 'fill-opacity') this.schedule(true); };
      this.svg.addEventListener('transitionend', this.onFaded);
    }
    activate() {
      clearTimeout(this.offT);
      if (this.ready) {
        if (!this.valid || this.geoDirty || this.sizeDirty) this.schedule(false);
        return;
      }
      if (!Engine.init()) return;
      if (getComputedStyle(this.box).position === 'static') this.box.classList.toggle('ivl-box', true);
      this.under = document.createElement('canvas'); this.over = document.createElement('canvas');
      this.under.className = 'ivl-under'; this.over.className = 'ivl-over' + (this.overMode ? ' is-trans' : '');
      this.under.setAttribute('aria-hidden', 'true'); this.over.setAttribute('aria-hidden', 'true');
      this.area.before(this.under); this.area.after(this.over);
      if (this.glassPass) { this.glass = document.createElement('canvas'); this.glass.className = 'ivl-over ivl-glass'; this.glass.setAttribute('aria-hidden', 'true'); this.over.after(this.glass); this.gctx = this.glass.getContext('2d'); }
      this.area.classList.toggle('ivl-area', true);
      this.uctx = this.under.getContext('2d'); this.octx = this.over.getContext('2d');
      this.ready = true; this.sizeSig = '';
      this.liveOn = !!(this.liveWant && Engine.canLive); this.liveSig = '';
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(this.onFontDone);
      this.schedule(true, true);
    }
    idleOff() { clearTimeout(this.offT); this.offT = setTimeout(() => this.drop(), 4000); }
    drop() {
      if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
      Engine.release(this); this.inkKey = null; this.sdPrev = null; // lit-rebuild v1
      if (this.veilEl) { this.veilEl.remove(); this.veilEl = null; }
      if (this.under) this.under.remove(); if (this.over) this.over.remove(); if (this.glass) this.glass.remove();
      if (FL) FL.cardsOff(this); // lit cards v1
      this.under = this.over = this.glass = this.gctx = this.glassBox = this.glassBoxes = null; this.ready = false;
      this.host.classList.remove('ivl-lit'); this.area.classList.remove('ivl-area');
    }
    destroy() { this.drop(); this.mo.disconnect(); this.ro.disconnect(); this.io.disconnect(); if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', this.onFontDone); this.area.removeEventListener('pointerdown', this.onDown); this.svg.removeEventListener('fw-moved', this.onMoved); this.svg.removeEventListener('fw-air', this.onAir); this.svg.removeEventListener('transitionend', this.onFaded); }
    schedule(geo, size) {
      if (geo) this.geoDirty = true; if (size) this.sizeDirty = true;
      if (!this.ready || this.raf) return;
      this.raf = requestAnimationFrame(() => this.frame());
    }
    frame() {
      this.raf = 0;
      if (!this.ready || !Engine.ok) return;
      try {
        if (this.sizeDirty) { this.sizeDirty = false; this.resize(); }
        if (this.geoDirty) { this.geoDirty = false; this.measureAll(); }
        if (!this.marks) return;
        // under a modal sheet that actually covers the surface nobody sees it; side drawers on desktop leave the neck visible
        if (!this.host.closest('dialog')) {
          const dlgs = document.querySelectorAll('dialog[open]');
          if (dlgs.length) {
            const ar = this.area.getBoundingClientRect();
            let hiddenByDlg = false;
            for (const d of dlgs) {
              const dr = d.getBoundingClientRect();
              if (dr.width > 0 && dr.height > 0 && dr.left <= ar.left + 8 && dr.right >= ar.right - 8 && dr.top <= ar.top + 8 && dr.bottom >= ar.bottom - 8) {
                hiddenByDlg = true; break;
              }
            }
            if (hiddenByDlg) { this.covered = true; return; }
          }
        }
        this.covered = false;
        const now = performance.now();
        this.tick(now);
        const act = this.lights(now);
        const moving = this.liveOn ? this.liveStep() : false; // folio live light v1
        if (this.sheetWant) this.sheetStep(); // one surface v1
        // lit-perf v1: the same lamps (as the GPU sees them) over the same paper need no new pixels; new lamps need only the visible stretch
        const sig = (this.night ? 'n' : 'd') + act.map((a) => a.k.id + ':' + Math.fround(a.I) + ':' + Math.fround(a.lift) + ':' + (a.swell || 1)).join('|'); // the GPU sees 32-bit floats
        const sigD = this.dipU ? '|d' + this.dipU.map(Math.fround).join(',') : ''; // press v1
        if (this.inval) { this.inval = false; this.valid = null; }
        if (sig + sigD !== this.litSig) { this.litSig = sig + sigD; this.valid = null; }
        const vr = this.visX(), veil = this.veilMs; this.veilMs = 0;
        if (vr && !(this.valid && this.valid[0] <= vr[0] && this.valid[1] >= vr[1])) {
          const t1 = performance.now();
          if (veil) this.veil(veil); // morph v1
          Engine.render(this, act, [vr[0], 0, vr[1] - vr[0], this.ch]);
          LitMeter.add(performance.now() - t1, (vr[1] - vr[0]) * this.ch, act.length); // lit-meter v1
          this.valid = this.valid && vr[0] <= this.valid[1] && vr[1] >= this.valid[0] ? [Math.min(this.valid[0], vr[0]), Math.max(this.valid[1], vr[1])] : vr;
        }
        if (!this.host.classList.contains('ivl-lit')) this.host.classList.add('ivl-lit');
        // steady light needs one frame; only changing light keeps the loop running
        // one-frame-loop v1: lights() may already have asked for the next frame (schedule); never start a second loop
        if ((this.t0.size || this.tOff.size || this.bare.size || this.handLive || moving) && !this.raf) this.raf = requestAnimationFrame(() => this.frame());
      } catch (e) { console.warn('[interval lit] surface off:', e && e.message ? e.message : e); this.drop(); this.failed = true; }
    }
    // folio live light v1: where every card is painted this frame. A card with an animation on it or on its parts
    // (a morph's travel, an arrival's pop, a leaving card's shrink, a dissolve) is read from the page; the rest are
    // where they were measured. A sounding card is left to its lamp, which lifts it as before. Returns whether
    // anything is still moving (another frame is wanted).
    liveStep() { return FL.liveStep.call(this, Engine, TH_CARD); }
    // morph v1: a still copy of the paper as it was, on top of the paper, fading out while the new frame shows through
    veil(ms) {
      if (!this.under || !this.cw) return;
      try {
        if (this.veilEl) this.veilEl.remove();
        const v = document.createElement('canvas'); v.width = this.cw; v.height = this.ch;
        v.className = 'ivl-under ivl-veil'; v.setAttribute('aria-hidden', 'true'); v.style.cssText = this.under.style.cssText;
        v.getContext('2d').drawImage(this.under, 0, 0);
        this.under.after(v); this.veilEl = v;
        const gone = () => { v.remove(); if (this.veilEl === v) this.veilEl = null; };
        const A = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }); A.onfinish = gone;
        setTimeout(function chk() { if (A.playState === 'running') setTimeout(chk, 250); else gone(); }, ms + 400);
      } catch (e) {}
    }
    // lit-perf v1: the horizontal stretch worth drawing, in device px: what the scroller and the screen show,
    // plus a margin so a quick scroll never uncovers unlit paper; null when the surface is off screen
    visX() {
      if (!this.cw) return null;
      if (this.ownT || !this.box) return [0, this.cw];
      const a = this.area.getBoundingClientRect(), b = this.box.getBoundingClientRect();
      const M = 160, vh = window.innerHeight || 0, vw = window.innerWidth || 0;
      if (a.bottom < -M || a.top > vh + M) return null;
      const L = Math.max(a.left, b.left, 0) - M - a.left, R = Math.min(a.right, b.right, vw) + M - a.left;
      const x0 = Math.max(0, Math.floor(L * this.dpr)), x1 = Math.min(this.cw, Math.ceil(R * this.dpr));
      return x1 > x0 ? [x0, x1] : null;
    }
    resize() {
      const r = this.area.getBoundingClientRect(), br = this.box.getBoundingClientRect();
      const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
      // quality v1: High lighting draws the paper at 1.5x the screen's own pixels (2x at least, 3x at most; Settings › Quality)
      const IQ = window.IntervalQuality, cap = IQ ? IQ.litCap() : 6e6;
      let dpr = IQ ? IQ.litDpr(window.devicePixelRatio || 1) : Math.min(2, window.devicePixelRatio || 1);
      if (FL) dpr = Math.max(dpr, Math.min(3, window.devicePixelRatio || 1)); // film light v1: Folio is drawn at the screen's own pixels
      if (W * H * dpr * dpr > cap) dpr = Math.max(1, Math.sqrt(cap / (W * H)));
      let tx = 0, ty = 0;
      if (this.ownT) { try { const t = new DOMMatrixReadOnly(getComputedStyle(this.area).transform); tx = t.m41; ty = t.m42; } catch (e) {} }
      const left = r.left - tx - br.left + this.box.scrollLeft - this.box.clientLeft, top = r.top - ty - br.top + this.box.scrollTop - this.box.clientTop;
      for (const c of [this.under, this.over, this.glass, this.cv]) if (c) { c.style.left = left + 'px'; c.style.top = top + 'px'; c.style.width = W + 'px'; c.style.height = H + 'px'; }
      this.W = W; this.H = H;
      const sig = W + 'x' + H + '@' + dpr;
      if (sig === this.sizeSig) return;
      this.sizeSig = sig; this.dpr = dpr;
      this.cw = Math.round(W * dpr); this.ch = Math.round(H * dpr);
      for (const c of [this.under, this.over, this.glass, this.cv]) if (c) { c.width = this.cw; c.height = this.ch; }
      this.cvSig = '';
      this.glassBox = null; this.glassBoxes = null;
      Engine.bakePaper(this);
      this.geoSig = ''; this.geoDirty = true;
    }
    // map an element's user space into this surface's CSS px
    xf(el) {
      const m = el.getScreenCTM(); if (!m) return null;
      const r = this.area.getBoundingClientRect();
      return new DOMMatrix([m.a, m.b, m.c, m.d, m.e - r.left, m.f - r.top]);
    }
    measureAll() {
      if (!this.W) return;
      const g = this.measure(); // { marks, lines, cards }
      const now = performance.now(), seen = new Map();
      for (const k of g.marks) {
        const was = this.prevSounding.get(k.id);
        if (k.sounding && !was) { this.t0.set(k.id, now); this.tOff.delete(k.id); this.amp.delete(k.id); this.tau.delete(k.id); }
        if (!k.sounding && was && this.t0.has(k.id)) this.tOff.set(k.id, now);
        seen.set(k.id, k.sounding);
      }
      this.prevSounding = seen;
      this.marks = g.marks;
      this.regions = g.regions || [];
      this.inlays = g.inlays || [];
      const Ms = g.marks.filter((k) => k.type < 3).map((k) => k.M).sort((a, b) => a - b);
      this.mMed = Ms.length ? Ms[Ms.length >> 1] : (this.defaultM || 14);
      this.unit = 13 / Math.max(4, this.mMed);
      // lit-rebuild v1: rings (pad) only feed a uniform, so they are not geometry; a board's printed ink is
      // signed apart from its mask, so a change in ink alone reprints the ink and nothing else
      const split = g.sigMask !== undefined;
      const sig = g.marks.map((k) => Math.round(k.x) + ',' + Math.round(k.y) + ',' + k.type + ',' + Math.round(k.M) + (split ? '' : ',' + Math.round(k.pad || 0))).join(';') + '|' + g.cards.map((c) => (c.trans ? 1 : 0)).join('') + '|' + g.lines.length + '|' + g.cards.length + '|' + this.W + 'x' + this.H + '|' + (split ? g.sigMask : (g.sig || ''));
      const ink = split ? (g.sig || '') : undefined;
      if (sig !== this.geoSig) { this.geoSig = sig; this.build(g, ink); }
      else if (split && ink + '|' + this.cw + 'x' + this.ch !== this.inkKey) this.reink(ink);
      this.readTheme();
      this.inval = true; // lit-perf v1: marks, regions or theme may have changed: redraw what is visible
    }
    // one surface v1 (Folio): a neck with nothing painted between it and the desk is a strip of the desk's own stock.
    // Where it lies on the page (in steps of 48 px: the page's light changes by a level or less over that) decides its light.
    sheetStep() { FL.sheetStep.call(this); }
    readTheme() {
      const c = resolveColor(this.host, this.baseVar) || [236, 229, 214];
      this.base = c.map((x) => x / 255);
      const lum = 0.2126 * this.base[0] + 0.7152 * this.base[1] + 0.0722 * this.base[2];
      this.night = lum < 0.35;
    }
    build(g, ink) {
      const W = this.W, H = this.H, dpr = this.dpr, unit = this.unit;
      const mc = document.createElement('canvas'); mc.width = this.cw; mc.height = this.ch;
      const x = mc.getContext('2d');
      x.scale(dpr, dpr); x.lineCap = 'butt';
      for (const l of g.lines) { x.strokeStyle = 'rgba(0,255,0,' + l.a + ')'; x.lineWidth = Math.max(1, l.w); x.beginPath(); x.moveTo(l.x1, l.y1); x.lineTo(l.x2, l.y2); x.stroke(); }
      x.fillStyle = 'rgb(255,255,0)';
      const solid = g.marks.filter((k) => k.path);
      for (const k of solid) { x.save(); x.setTransform(k.m.a * dpr, k.m.b * dpr, k.m.c * dpr, k.m.d * dpr, k.m.e * dpr, k.m.f * dpr); x.fill(k.path); x.restore(); }
      // marker glass v1 / A04: paint labels with the marker's stable board-local matrix (k.m) rather than lb.getScreenCTM(),
      // so CSS entrance animations (.udf-enter > * udf-pop) never bake half-size glyphs into the cached glass mask.
      if (this.glassPass) for (const k of solid) for (const lb of [k.lab, k.sub]) {
        if (!lb || !lb.textContent) continue;
        try {
          let lm = k.m;
          if (!lm) continue;
          if (lb.transform && lb.transform.baseVal && lb.transform.baseVal.numberOfItems) {
            const c = lb.transform.baseVal.consolidate();
            if (c && c.matrix) lm = lm.multiply(new DOMMatrix([c.matrix.a, c.matrix.b, c.matrix.c, c.matrix.d, c.matrix.e, c.matrix.f]));
          }
          const cs = getComputedStyle(lb);
          x.save();
          try {
            x.setTransform(lm.a * dpr, lm.b * dpr, lm.c * dpr, lm.d * dpr, lm.e * dpr, lm.f * dpr);
            typeOf(x, cs);
            x.fillStyle = 'rgb(255,255,255)';
            // glass accidentals v1: cut each tspan glyph where the page placed it, falling back cleanly to whole text if layout isn't committed
            let drewPieces = false;
            if (lb.firstElementChild && lb.getStartPositionOfChar) {
              try {
                x.textAlign = 'left'; let i = 0;
                const pieces = [];
                for (const part of lb.childNodes) {
                  const pcs = part.nodeType === 1 ? getComputedStyle(part) : cs;
                  const font = pcs.fontStyle + ' ' + pcs.fontWeight + ' ' + pcs.fontSize + ' ' + pcs.fontFamily;
                  for (const ch of part.textContent || '') {
                    const p = lb.getStartPositionOfChar(i);
                    pieces.push([ch, p.x, p.y, font]);
                    i += ch.length;
                  }
                }
                if (pieces.length) {
                  for (const [ch, px, py, font] of pieces) { x.font = font; x.fillText(ch, px, py); }
                  drewPieces = true;
                }
              } catch (e) {}
            }
            if (!drewPieces) {
              typeOf(x, cs);
              x.fillText(lb.textContent, parseFloat(lb.getAttribute('x')) || 0, parseFloat(lb.getAttribute('y')) || 0);
            }
          } finally { x.restore(); }
        } catch (e) {}
      }
      for (const c of g.cards) { x.save(); x.fillStyle = x.strokeStyle = c.trans ? 'rgb(255,255,255)' : 'rgb(255,255,0)'; x.globalAlpha = c.alpha ?? 1; x.setTransform(c.m.a * dpr, c.m.b * dpr, c.m.c * dpr, c.m.d * dpr, c.m.e * dpr, c.m.f * dpr); if (c.paint) c.paint(x); else x.fill(c.path); x.restore(); }
      // signed distance to the nearest card, in board units
      const reach = Math.ceil(40 / unit);
      // lit-rebuild v1: the field is the minimum over each marker's box; when only some markers changed, only the
      // pixels inside their old and new boxes can change, so only those are recomputed (bit-identical result)
      const box = (k) => [Math.max(0, Math.floor(k.x - k.M * 1.3 - reach)), Math.min(W - 1, Math.ceil(k.x + k.M * 1.3 + reach)),
        Math.max(0, Math.floor(k.y - k.M * 1.3 - reach)), Math.min(H - 1, Math.ceil(k.y + k.M * 1.3 + reach))];
      const cardMarks = this.liveOn ? [] : g.marks.filter((k) => k.type <= 2); // folio live light v1: the GPU draws the field
      const now = new Map(); for (const k of cardMarks) now.set(k.id, { x: k.x, y: k.y, M: k.M, type: k.type });
      const sdKey = W + 'x' + H + '|' + unit + '|' + this.mMed;
      const prev = this.sdPrev;
      let dist, R = null;
      if (prev && prev.key === sdKey && !prev.cards && !g.cards.length && now.size === cardMarks.length && prev.unique) {
        R = [W, -1, H, -1];
        const grow = (k) => { const b = box(k); R[0] = Math.min(R[0], b[0]); R[1] = Math.max(R[1], b[1]); R[2] = Math.min(R[2], b[2]); R[3] = Math.max(R[3], b[3]); };
        for (const [id, a] of prev.marks) { const b = now.get(id); if (!b || a.x !== b.x || a.y !== b.y || a.M !== b.M || a.type !== b.type) { grow(a); if (b) grow(b); } }
        for (const [id, b] of now) if (!prev.marks.has(id)) grow(b);
        dist = prev.dist;
      }
      if (!R) {
        dist = new Float32Array(W * H).fill(24);
        R = [0, W - 1, 0, H - 1];
      } else if (R[1] >= R[0]) {
        for (let y = R[2]; y <= R[3]; y++) dist.fill(24, y * W + R[0], y * W + R[1] + 1);
      }
      if (R[1] >= R[0] && R[3] >= R[2]) for (const k of cardMarks) {
        const s = k.M / this.mMed;
        const b = box(k);
        const xa = Math.max(b[0], R[0]), xb = Math.min(b[1], R[1]), ya = Math.max(b[2], R[2]), yb = Math.min(b[3], R[3]);
        for (let y = ya; y <= yb; y++) for (let xx = xa; xx <= xb; xx++) {
          const v = sdMark((xx + 0.5 - k.x) * unit, (y + 0.5 - k.y) * unit, k.type, s);
          const i = y * W + xx; if (v < dist[i]) dist[i] = v;
        }
      }
      this.sdPrev = g.cards.length ? null : { key: sdKey, cards: false, dist, marks: now, unique: now.size === cardMarks.length };
      if (g.cards.length) {
        const cc = document.createElement('canvas'); cc.width = W; cc.height = H;
        const c2 = cc.getContext('2d', { willReadFrequently: true });
        c2.fillStyle = '#fff';
        for (const c of g.cards) { c2.save(); c2.strokeStyle = c2.fillStyle; c2.globalAlpha = c.alpha ?? 1; c2.setTransform(c.m.a, c.m.b, c.m.c, c.m.d, c.m.e, c.m.f); if (c.paint) c.paint(c2); else c2.fill(c.path); c2.restore(); }
        const px = c2.getImageData(0, 0, W, H).data;
        const ins = new Uint8Array(W * H), out = new Uint8Array(W * H);
        for (let i = 0; i < W * H; i++) { const a = px[i * 4 + 3] > 127; ins[i] = a ? 1 : 0; out[i] = a ? 0 : 1; }
        const dOut = edt(ins, W, H), dIn = edt(out, W, H);
        for (let i = 0; i < W * H; i++) { const v = (ins[i] ? -(Math.sqrt(dIn[i]) - 0.5) : Math.sqrt(dOut[i]) - 0.5) * unit; if (v < dist[i]) dist[i] = v; }
      }
      const sdf = new Uint8Array(W * H * 4);
      for (let y = 0; y < H; y++) { const src = (H - 1 - y) * W, dst = y * W * 4; for (let xx = 0; xx < W; xx++) { const v = Math.round(Math.min(1, Math.max(0, (dist[src + xx] + 8) / 32)) * 255); const q = dst + xx * 4; sdf[q] = v; sdf[q + 1] = v; sdf[q + 2] = v; sdf[q + 3] = 255; } }
      // lit-rebuild v1: printed ink that has not changed since it was printed at this size is not printed again
      if (ink !== undefined && this.tInk && this.inkKey === ink + '|' + this.cw + 'x' + this.ch) { Engine.upload(this, mc, sdf, false); return; }
      const ic = document.createElement('canvas'); ic.width = this.cw; ic.height = this.ch;
      const printed = this.printInk(ic.getContext('2d'), dpr);
      Engine.upload(this, mc, sdf, ic);
      if (ink !== undefined) this.inkKey = ink + '|' + this.cw + 'x' + this.ch;
      const bdp = this.printHost || this.svg.closest('.udf-board'); if (bdp) bdp.classList.toggle('fw-printed', printed > 0);
    }
    reink(ink) {
      const ic = document.createElement('canvas'); ic.width = this.cw; ic.height = this.ch;
      const printed = this.printInk(ic.getContext('2d'), this.dpr);
      Engine.ink(this, ic);
      this.inkKey = ink + '|' + this.cw + 'x' + this.ch;
      const bdp = this.printHost || this.svg.closest('.udf-board'); if (bdp) bdp.classList.toggle('fw-printed', printed > 0);
    }
    // print the board's printed matter into the ink canvas, in this surface's CSS px (x already scaled by dpr)
    printInk(x, dpr) {
      const bdp = this.printHost || this.svg.closest('.udf-board');
      const wasPrinted = !!(bdp && bdp.classList.contains('fw-printed'));
      if (wasPrinted) bdp.classList.remove('fw-printed');
      let n = 0;
      try {
        for (const el of this.svg.querySelectorAll(this.inkSel || INK_SEL)) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const m = this.xf(el); if (!m) continue;
          const op = parseFloat(cs.opacity || '1');
          const fo = parseFloat(cs.fillOpacity || '1') * op, so = parseFloat(cs.strokeOpacity || '1') * op, sw = parseFloat(cs.strokeWidth) || 0;
          const okc = (c) => c && c !== 'none' && !/^url/.test(c);
          const hasF = okc(cs.fill) && fo > 0.004, hasS = okc(cs.stroke) && so > 0.004 && sw > 0;
          if (!hasF && !hasS) continue;
          x.save(); x.setTransform(m.a * dpr, m.b * dpr, m.c * dpr, m.d * dpr, m.e * dpr, m.f * dpr);
          if (el.tagName === 'text') {
            if (hasF) {
              typeOf(x, cs);
              x.globalAlpha = Math.min(1, fo); x.fillStyle = cs.fill;
              x.fillText(el.textContent, parseFloat(el.getAttribute('x')) || 0, parseFloat(el.getAttribute('y')) || 0);
            }
          } else {
            const p = new Path2D();
            let linePts = null;
            if (el.tagName === 'circle') p.arc(+el.getAttribute('cx') || 0, +el.getAttribute('cy') || 0, parseFloat(cs.r) || +el.getAttribute('r'), 0, Math.PI * 2); // fret markers v3: a stylesheet may size it
            else if (el.tagName === 'line') {
              const x1 = +el.getAttribute('x1') || 0, y1 = +el.getAttribute('y1') || 0, x2 = +el.getAttribute('x2') || 0, y2 = +el.getAttribute('y2') || 0;
              p.moveTo(x1, y1); p.lineTo(x2, y2); linePts = [x1, y1, x2, y2];
            } else {
              const X = +el.getAttribute('x') || 0, Y = +el.getAttribute('y') || 0, w = +el.getAttribute('width') || 0, h = +el.getAttribute('height') || 0;
              const isNut = el.classList.contains('udf-nutp');
              const r = isNut ? Math.min(w, h) * 0.44 : Math.max(0, Math.min(+el.getAttribute('rx') || 0, w / 2, h / 2));
              if (p.roundRect) p.roundRect(X, Y, w, h, r); else p.rect(X, Y, w, h);
            }
            if (hasF && el.tagName !== 'line') { x.globalAlpha = Math.min(1, fo); x.fillStyle = cs.fill; x.fill(p); }
            if (hasS) {
              x.globalAlpha = Math.min(1, so); x.strokeStyle = cs.stroke; x.lineWidth = sw;
              // printed lines end with a natural liquid-ink meniscus rather than a razor-flat digital chop
              x.lineCap = el.tagName === 'line' ? 'round' : (cs.strokeLinecap || 'butt');
              if (linePts && el.classList.contains('udf-string')) {
                const len = Math.hypot(linePts[2] - linePts[0], linePts[3] - linePts[1]);
                const rgb = len > 28 ? parseColor(cs.stroke) : null;
                if (rgb) {
                  const t = Math.min(0.055, 6.5 / len);
                  const g = x.createLinearGradient(linePts[0], linePts[1], linePts[2], linePts[3]);
                  const c0 = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.10)`, c1 = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},1)`;
                  g.addColorStop(0, c0); g.addColorStop(t, c1); g.addColorStop(1 - t, c1); g.addColorStop(1, c0);
                  x.strokeStyle = g;
                }
              }
              const da = cs.strokeDasharray; x.setLineDash(da && da !== 'none' ? da.split(/[ ,]+/).map(parseFloat).filter((v) => v >= 0) : []);
              x.stroke(p);
            }
          }
          x.restore(); n++;
        }
      } catch (e) { console.warn('[interval lit] ink:', e && e.message); return -1; }
      finally { if (wasPrinted) bdp.classList.add('fw-printed'); }
      return n;
    }
    // lamps: steady ones the diagram asks for, plus sounding/struck/touched ones
    lights(now) {
      const out = [];
      const byId = new Map((this.marks || []).map((k) => [k.id, k]));
      for (const [id, t0] of this.t0) {
        const dt = (now - t0) / 1000, k = byId.get(id), off = this.tOff.get(id);
        const dOff = off === undefined ? 0 : (now - off) / 1000;
        if ((!k && dt > 1.2) || dOff > 3 || (dt > 30 && !this.amp.has(id)) || (this.amp.has(id) && dt > 6 * (this.tau.get(id) || 0.6) + 0.5)) { this.t0.delete(id); this.tOff.delete(id); this.amp.delete(id); this.tau.delete(id); continue; } if (!k) { this.schedule(false); continue; } /* tap-light grace v1 */
        const a = this.amp.has(id) ? this.amp.get(id) : 0, strum = this.amp.has(id), tau = this.tau.get(id) || 0.6;
        // a plucked string: a bright attack that settles within ~0.1 s, then the note's own decay
        const held = strum ? (t) => (t <= 0 ? 0 : Math.min(1, t / 0.012) * a * (Math.exp(-t / tau) + 0.6 * Math.exp(-t / 0.08))) : (t) => (t <= 0 ? 0 : Math.min(1, t / 0.012) * (0.78 + 0.22 * Math.exp(-t / 0.35) + 0.6 * Math.exp(-t / 0.08)));
        const liftAt = strum ? (t) => (t <= 0 ? 0 : 8 * a * (1 - Math.exp(-t / 0.04)) * Math.exp(-t / (tau * 1.2))) : (t) => (t <= 0 ? 0 : 16 * (1 - Math.exp(-t / 0.06)) * (0.55 + 0.45 * Math.exp(-t / 1.0)));
        let I, lift;
        if (off === undefined) { I = held(dt); lift = liftAt(dt); } else { const t1 = Math.max((off - t0) / 1000, 0.025); /* even light v1: a released light finishes its attack first */ I = held(t1) * Math.exp(-dOff / (k.rel || 0.7)); lift = liftAt(t1) * Math.exp(-dOff / (k.rel ? k.rel * 0.6 : 0.45)); }
        if (I < 0.004 && lift < 0.05) continue;
        const isDim = !!(k.el && (k.el.classList.contains('is-dim') || k.el.classList.contains('k-ghost')));
        out.push({ k, I: isDim ? I * 0.36 : I, lift: k.type > 2 || RMQ.matches ? 0 : (isDim ? lift * 0.25 : lift) });
      }
      // a fingertip on bare paper: no card to lift, just a pool of light where it touched
      for (const [id, b] of this.bare) {
        const dt = (now - b.t0) / 1000;
        if (dt > 2.2) { this.bare.delete(id); continue; }
        const I = Math.min(1, dt / 0.02) * b.a * Math.exp(-dt / 0.55);
        if (I > 0.004) out.push({ k: b.k, I, lift: 0 });
      }
      for (const s of (this.steady ? this.steady(now) : [])) out.push(s);
      out.sort((x, y) => y.I - x.I);
      const top = out.slice(0, NL);
      this.faces = out.filter((a) => a.k.glass && a.k.type < 3 && a.I > 0.002).slice(0, 16);
      for (const a of this.faces) if (a.k.shapeEl) { let sc = 1; try { sc = parseFloat(getComputedStyle(a.k.shapeEl).scale) || 1; } catch (e) {} a.swell = sc / (a.k.sc0 || 1); }
      return top;
    }
    tick() {}
    strike(ids, { amp = 0.85, tau = 0.7, gap = 14, tap = false } = {}) {
      const now = performance.now();
      if (!this.tapIds) this.tapIds = new Set(); // even light v1
      ids.forEach((id, i) => { this.t0.set(id, now + i * gap); this.tOff.delete(id); this.amp.set(id, amp); this.tau.set(id, tau); if (tap) this.tapIds.add(id); else this.tapIds.delete(id); });
      this.schedule(false);
    }
    touchAt(x, y, a) {
      this.bare.set('t' + Math.round(x) + ',' + Math.round(y), { t0: performance.now(), a: a || 0.9, k: { id: 'touch', x, y, M: this.mMed || 13, type: 4, tone: 'note' } });
      this.schedule(false);
    }
    down() {}
  }

  // ---------------------------------------------------------------- fretboards (every UDF board in the app)
  class Board extends Surface {
    constructor(board) {
      const scroller = board.querySelector('.udf-scroller');
      const svg = scroller && scroller.querySelector('svg.udf-neck');
      if (!svg) throw new Error('no neck');
      super(board, svg, svg);
      this.baseVar = '--udf-board';
      this.glassPass = true;
      this.printsLines = true;
      this.jam = board.closest('.iv-jam');
      if (this.jam) { this.jo = new MutationObserver(() => this.schedule(true)); this.jo.observe(this.jam, { attributes: true, attributeFilter: ['class'] }); }
      this.onPress = (ev) => this.pressed(ev); svg.addEventListener('fw-press', this.onPress); // press v1
      this.liveWant = !!FL; this.sheetWant = !!FL; // folio live light v1; one surface v1: on once the engine says it can (activate)
    }
    destroy() { super.destroy(); if (this.jo) this.jo.disconnect(); this.svg.removeEventListener('fw-press', this.onPress); }
    // press v1: gesture.js says which card a finger presses (down), carries along a string (carry) and lets go of (up).
    // A pressed card dips into the paper until its note is heard; a carried card rides a little above a sounding one.
    pressed(ev) {
      const st = ev.detail && ev.detail.state, el = (ev.detail && ev.detail.mark) || ev.target, now = performance.now();
      if (!st || !el) return;
      if (st === 'hover') { this.hov = el; this.schedule(false); return; }
      if (st === 'unhover') { if (this.hov === el) { this.hov = null; this.schedule(false); } return; }
      const h = this.hand;
      if (st === 'up') { if (h && h.el === el && h.rel == null) { h.d0 = this.handDepth(now); h.rel = now; } }
      else this.hand = { el, kind: st === 'carry' ? 'carry' : st === 'armed' ? 'armed' : 'down', t: now, rel: null, d0: 0 };
      this.schedule(false);
    }
    handDepth(now) {
      const h = this.hand; if (!h) return 0;
      if (h.rel != null) return h.d0 * Math.exp(-(now - h.rel) / (h.kind === 'carry' ? 110 : 70));
      return h.kind === 'carry' || h.kind === 'armed' ? 1 - Math.exp(-(now - h.t) / 45) : 1;
    }
    lights(now) {
      const top = super.lights(now);
      this.dipU = null; this.handLive = false;
      if (this.hov && this.hov.isConnected && !RMQ.matches) {
        const hk = (this.marks || []).find((m) => m.el === this.hov);
        if (hk && hk.type <= 2 && !top.some((x) => x.k === hk)) {
          const e = { k: hk, I: 0, lift: 1.1 };
          if (top.length < NL) top.push(e);
        }
      }
      const h = this.hand; if (!h) return top;
      if (!h.el.isConnected) { this.hand = null; return top; }
      const k = (this.marks || []).find((m) => m.el === h.el);
      if (!k) { this.handLive = h.rel == null; return top; } // not measured yet: the next frame finds it
      // the dip ends when the note is heard: from there the lamp lifts the card
      if (h.kind === 'down' && h.rel == null && top.some((a) => a.k === k && a.I > 0.02)) { h.d0 = this.handDepth(now); h.rel = now; }
      const d = this.handDepth(now);
      if (h.rel != null && d < 0.01) { this.hand = null; return top; }
      this.handLive = true;
      try { if (window.IntervalLit) window.IntervalLit.press = { kind: h.kind, depth: d, at: now }; } catch (e) {} // for Feel diagnostics and tests
      if (k.type > 2) return top;
      if (h.kind === 'down') this.dipU = [k.x * this.unit, (this.H - k.y) * this.unit, k.type, k.M / (this.mMed || k.M || 1), d];
      else if (!RMQ.matches) {
        const lift = (h.kind === 'armed' ? 2.4 : CARRY_LIFT) * d, a = top.find((x) => x.k === k);
        if (a) a.lift = Math.max(a.lift, lift);
        else { const e = { k, I: 0, lift }; if (top.length < NL) top.push(e); else top[NL - 1] = e; }
      }
      return top;
    }
    measure() {
      const svg = this.svg, marks = [], lines = [];
      let anims = null; const fade = (el, p) => fadeTo(el, p, anims === null ? (anims = animIndex()) : anims); // main-lean v1
      for (const g of svg.querySelectorAll('g.udf-n')) {
        // folio live light v1: a travelling card keeps its shadow. A card in a morph (travelling, arriving, leaving) is
        // measured where it will rest; any other card is measured as painted, as Fieldwork does, so a card a finger has
        // bent or is pressing, or one swollen with sound, has its lit face where and as large as it is (v1 measured
        // every card at rest: a bent note's light stayed behind, and a swollen one's face came out a size small)
        const live = this.liveOn, cl = g.classList;
        // (a morph is a script animation on the card; its class can come off a beat before the animation ends, and a
        // card measured then would lose its lift. A bend's spring back is a CSS transition and is not counted.)
        const rest = (live || this.glassPass) && (cl.contains('is-air') || cl.contains('m-in') || cl.contains('udf-enter') || cl.contains('m-was')
          || (g.getAnimations ? g.getAnimations().some((a) => !(window.CSSTransition && a instanceof CSSTransition) && !(window.CSSAnimation && a instanceof CSSAnimation)) : false));
        if (!live && g.classList.contains('is-air')) continue; // morph v1: a travelling card casts no shadow until it lands
        const sh = g.querySelector('.udf-n-shape'); if (!sh) continue;
        let bb; try { bb = sh.getBBox(); } catch (e) { continue; }
        let m = this.xf(sh); if (!bb || !(bb.width > 0) || !m) continue;
        const cs = getComputedStyle(g);
        if (cs.display === 'none' || cs.visibility === 'hidden' || (!rest && parseFloat(cs.opacity || '1') < 0.05)) continue;
        if (rest) {
          const pm = this.xf(g.parentNode), xy = g.__xy || (() => { const t = /translate\(\s*([-\d.e]+)[\s,]+([-\d.e]+)/.exec(g.getAttribute('transform') || ''); return t ? { x: +t[1], y: +t[2] } : null; })();
          if (pm && xy) m = pm.translate(xy.x, xy.y);
        }
        const lx = bb.x + bb.width / 2, ly = bb.y + bb.height / 2;
        const x = m.a * lx + m.c * ly + m.e, y = m.b * lx + m.d * ly + m.f;
        const r = Math.max(bb.width, bb.height) / 2 * Math.hypot(m.a, m.b);
        const cls = g.classList;
        if (cls.contains('k-ghost') && !g.dataset.label && !cls.contains('is-sounding')) continue;
        const type = cls.contains('s-dia') ? 2 : (cls.contains('s-sq') || cls.contains('k-tonic')) ? 0 : cls.contains('s-hex') ? 1.25 : 1; // edge aa v1
        const M = type === 0 ? r / 0.9 : type === 2 ? r / 1.1485 : cls.contains('s-hex') ? r / 1.1 : r;
        const chord = !cls.contains('k-ghost') && !cls.contains('k-target') && !cls.contains('is-dim') && !cls.contains('k-chromatic');
        let path = null; try { path = new Path2D(sh.getAttribute('d') || ''); } catch (e) {}
        // rings drawn round the marker are part of its outline
        let pad = 0;
        for (const c of g.querySelectorAll('.udf-n-ring > *')) {
          const cr = +c.getAttribute('r') || +c.getAttribute('data-r') || 0; if (!(cr > 0)) continue;
          const ccs = getComputedStyle(c); if (ccs.display === 'none' || ccs.visibility === 'hidden' || ccs.stroke === 'none' || parseFloat(ccs.strokeOpacity || '1') < 0.05) continue;
          const cm = this.xf(c); if (!cm) continue;
          const k2 = Math.hypot(cm.a, cm.b), sw = (parseFloat(ccs.strokeWidth) || 1.5) * k2;
          pad = Math.max(pad, cr * k2 + sw / 2 - r);
        }
        const fillTo = fade(sh, 'fill'); // lit fade colours v1
        const fill = fillTo && fillTo !== 'none' ? parseColor(fillTo) : null;
        // marker glass v1: a solid single-colour card can be repainted lit; its label is cut out of the light
        const scs = getComputedStyle(sh), sp = g.querySelector('.udf-n-split');
        const solidFill = fill && !/rgba\([^)]*,\s*0(\.0*)?\s*\)/.test(fillTo) && parseFloat(fade(sh, 'fill-opacity') || '1') > 0.9;
        const split = !!(sp && (sp.getAttribute('d') || '').trim() && getComputedStyle(sp).display !== 'none');
        const lab = g.querySelector('.udf-n-label');
        const ink = (() => { if (!lab || !lab.textContent) return null; const f = fade(lab, 'fill'); return f && f !== 'none' ? parseColor(f) : null; })();
        const swPx = scs.stroke && scs.stroke !== 'none' && parseFloat(scs.strokeOpacity || '1') > 0.05 ? (parseFloat(scs.strokeWidth) || 0) * Math.hypot(m.a, m.b) : 0;
        marks.push({ id: g.dataset.id || (Math.round(x) + ',' + Math.round(y)), el: g, x, y, M, type, tone: toneOf(cls), fill, sounding: cls.contains('is-sounding'), chord, path, m, pad,
          a0: parseFloat(cs.opacity || '1') * parseFloat(scs.opacity || '1'), w0: bb.width * Math.hypot(m.a, m.b),
          glass: solidFill && !split, lab, sub: g.querySelector('.udf-n-sub'), ink, shapeEl: sh, sc0: rest ? 1 : parseFloat(scs.scale) || 1, sw: swPx, skc: (() => { const f = fade(sh, 'stroke'); return f && f !== 'none' ? parseColor(f) : null; })(), po: /^stroke/.test(scs.paintOrder || '') });
      }
      for (const g of svg.querySelectorAll('g.fw-visit')) {
        const c = g.querySelector('.fw-visit-disc'); if (!c) continue;
        const m = this.xf(c); const r0 = +c.getAttribute('r') || 0; if (!m || !(r0 > 0)) continue;
        const x = m.e, y = m.f, path = new Path2D(); path.arc(0, 0, r0, 0, Math.PI * 2);
        const vLab = g.querySelector('.fw-visit-t');
        const vFill = parseColor(getComputedStyle(c).fill);
        const vInk = vLab ? parseColor(getComputedStyle(vLab).fill) : null;
        const vSk = parseColor(getComputedStyle(c).stroke);
        marks.push({ id: 'visit:' + Math.round(x) + ',' + Math.round(y), el: g, x, y, M: r0 * Math.hypot(m.a, m.b), type: 1, tone: 'note', fill: vFill, sounding: g.dataset.lit !== '0' && !g.classList.contains('is-leaving'), chord: false, path, m, pad: 0, rel: 0.16, glass: !!vFill, lab: vLab, ink: vInk, shapeEl: c, sw: (parseFloat(getComputedStyle(c).strokeWidth) || 1.2) * Math.hypot(m.a, m.b), skc: vSk, po: false });
      }
      // Folio v2: cache string & fret wire coordinates for speaking-length acoustic string vibration
      const vibStrings = [];
      for (const el of svg.querySelectorAll('.udf-l-strings line.udf-string')) {
        const m = this.xf(el); if (!m) continue;
        const p1 = m.transformPoint(new DOMPoint(el.x1.baseVal.value, el.y1.baseVal.value));
        const p2 = m.transformPoint(new DOMPoint(el.x2.baseVal.value, el.y2.baseVal.value));
        vibStrings.push({ x1: p1.x, x2: p2.x, y: (p1.y + p2.y) * 0.5, sw: parseFloat(el.getAttribute('stroke-width') || getComputedStyle(el).strokeWidth) || 1.2 });
      }
      const vibFrets = new Map();
      const fLines = [...svg.querySelectorAll('.udf-l-frets > line.udf-nut, .udf-l-frets > line.udf-fret:not(.is-octave-sub)')];
      const fStart = svg.querySelector('.udf-l-frets > line.udf-nut') ? 0 : (parseInt(svg.querySelector('.udf-l-numbers text')?.textContent || '1', 10) - 1);
      fLines.forEach((el, idx) => {
        const m = this.xf(el); if (!m) return;
        const p1 = m.transformPoint(new DOMPoint(el.x1.baseVal.value, el.y1.baseVal.value));
        vibFrets.set(Math.max(0, fStart + idx), p1.x);
      });
      this.vibMeta = { strings: vibStrings, frets: vibFrets, vert: this.host.dataset.orient === 'v', lh: this.host.dataset.lh === '1' };
      for (const el of (this.printsLines ? [] : svg.querySelectorAll('line.udf-string, line.udf-fret, line.udf-nut'))) {
        const m = this.xf(el); if (!m) continue;
        const p1 = m.transformPoint(new DOMPoint(el.x1.baseVal.value, el.y1.baseVal.value)), p2 = m.transformPoint(new DOMPoint(el.x2.baseVal.value, el.y2.baseVal.value));
        lines.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, w: parseFloat(getComputedStyle(el).strokeWidth) || 1, a: el.classList.contains('udf-string') ? 0.85 : 0.7 });
      }
      const regions = [];
      for (const el of svg.querySelectorAll('rect.udf-region')) {
        const m = this.xf(el); if (!m) continue;
        const x = +el.getAttribute('x'), y = +el.getAttribute('y'), w = +el.getAttribute('width'), h = +el.getAttribute('height');
        if (!(w > 0 && h > 0)) continue;
        const a = m.transformPoint(new DOMPoint(x, y)), b = m.transformPoint(new DOMPoint(x + w, y + h));
        regions.push({ x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y), r: (+el.getAttribute('rx') || 0) * Math.hypot(m.a, m.b), fill: parseColor(getComputedStyle(el).fill) });
      }
      let inkSig = (document.fonts ? document.fonts.status : '');
      // lit-rebuild v1 / A04: labels, fonts, and stable marker draw scale shape the glass mask
      let maskSig = inkSig + '@' + (marks[0] && marks[0].m ? Math.round(Math.hypot(marks[0].m.a, marks[0].m.b) * 100) : 0) + '|';
      for (const k of marks) if (k.lab) maskSig += k.lab.textContent + (k.lab.getAttribute('font-size') || '') + (k.lab.childElementCount ? '~' + k.lab.childElementCount : '') + (k.sub ? '/' + k.sub.textContent : '') + ','; // glass accidentals v1: set in pieces cuts anew
      { const f0 = svg.querySelector('.udf-l-numbers text'), r0 = svg.querySelector('rect.udf-region');
        if (f0) inkSig += getComputedStyle(f0).fill; if (r0) inkSig += getComputedStyle(r0).stroke; }
      for (const el of svg.querySelectorAll(INK_SEL)) inkSig += ';' + (el.getAttribute('class') || '') + (el.getAttribute('x') || el.getAttribute('cx') || el.getAttribute('x1') || '') + ',' + (el.getAttribute('y') || el.getAttribute('cy') || el.getAttribute('y1') || '') + ',' + (el.getAttribute('width') || el.getAttribute('r') || el.getAttribute('x2') || '') + ',' + (el.getAttribute('height') || el.getAttribute('y2') || '') + (el.getAttribute('stroke-width') || '') + el.textContent;
      const inlays = [];
      for (const el of svg.querySelectorAll('.udf-l-inlays circle.udf-inlay:not(.is-side):not(.udf-peg)')) {
        const m = this.xf(el); if (!m) continue;
        const p0 = m.transformPoint(new DOMPoint(+el.getAttribute('cx') || 0, +el.getAttribute('cy') || 0));
        const r0 = (parseFloat(getComputedStyle(el).r) || +el.getAttribute('r') || 5.8) * Math.hypot(m.a, m.b);
        if (r0 > 0.5) inlays.push({ x: p0.x, y: p0.y, r: r0 });
      }
      return { marks, lines, cards: [], regions, inlays, sig: inkSig, sigMask: maskSig };
    }
    tick(now) {
      if (this.jam && !this.jam.classList.contains('is-playing')) for (const id of this.t0.keys()) if (!this.tOff.has(id) && this.amp.has(id) && !(this.tapIds && this.tapIds.has(id))) this.tOff.set(id, now); // even light v1: a tap's light is not the band's
    }
    pitchOf(id) { const m = /^(\d+):(\d+)$/.exec(id || ''); const T = tuning(); return m && T[+m[1]] !== undefined ? T[+m[1]] + (+m[2]) : null; }
    pluck(midis, vel, dur, n = 0) {
      if (!this.marks) return;
      const P = (id) => (this.pitchOf(id) ?? NaN) % 12, tones = this.marks.filter((k) => k.chord), pcs = midis.map((m) => m % 12), on = new Set(tones.map((k) => P(k.id)));
      // jam light v2: at a change the neck can show the new chord a frame after its first stroke sounds: wait for it
      if (n < 4 && pcs.some((c) => !on.has(c))) return requestAnimationFrame(() => this.pluck(midis, vel, dur, n + 1));
      let hit = tones.filter((k) => midis.includes(this.pitchOf(k.id)));
      if (!hit.length) hit = tones.filter((k) => pcs.includes(P(k.id)));
      hit.sort((a, b) => (this.pitchOf(a.id) || 0) - (this.pitchOf(b.id) || 0));
      const r = this.rung || (this.rung = new Set()); // the last chord's light stops with it
      for (const id of r) if (!on.has(P(id))) { this.amp.set(id, 0); r.delete(id); }
      for (const k of hit) r.add(k.id);
      this.strike(hit.map((k) => k.id), { amp: Math.max(0.35, Math.min(1, vel / 0.7)), tau: Math.max(0.35, Math.min(1.1, dur * 0.6)), tap: !!(this.jam && !this.jam.classList.contains('is-playing')) }); // even light v1
    }
    // a finger on the neck: if the app sounds it, its own lamp comes on; if not, we light it and pluck it
    down(ev) {
      if (ev.button > 0) return;
      const t = performance.now();
      const hits = document.elementsFromPoint(ev.clientX, ev.clientY);
      const cell = hits.find((e) => e.classList && e.classList.contains('udf-cell'));
      const note = hits.find((e) => e.closest && e.closest('g.udf-n'));
      const g = note && note.closest('g.udf-n');
      let s, f;
      if (cell) { s = +cell.dataset.s; f = +cell.dataset.f; }
      else if (g && /^(\d+):(\d+)$/.test(g.dataset.id || '')) { [s, f] = g.dataset.id.split(':').map(Number); }
      if (s === undefined || isNaN(s)) return;
      const id = s + ':' + f;
      const r = this.area.getBoundingClientRect();
      let x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (cell) { const m = this.xf(cell), bb = cell.getBBox(); if (m) { const c = m.transformPoint(new DOMPoint(bb.x + bb.width / 2, bb.y + bb.height / 2)); x = c.x; y = c.y; } }
      // light only ever means sound: remember where the finger was, and light it when the note sounds
      this.pending = { id, x, y, t, midi: this.pitchOf(id), lit: false };
      if (lastAud && lastAud.src === 'audition' && t - lastAud.t < 150) { const lat = window.IntervalFeel ? window.IntervalFeel.lastLatency || 0 : 0, mids = lastAud.midis, at = lastAud.t; setTimeout(() => this.lightPending(t, mids), Math.max(0, lat * 1000 - (performance.now() - at))); }
      // whether this touch is a note or the start of a swipe is the touch layer's call (fw-touch);
      // it sounds the note, and the light follows the sound as always
      if (window.IntervalTouch) return;
      const onClick = () => {
        setTimeout(() => {
          const p = this.pending;
          if (!p || p.t !== t || p.lit || lastAppSound >= t - 5) return;
          if (p.midi === null || this.host.closest('.iv-practice, [data-place="practice"]')) return;
          Pluck.play(p.midi);
          setTimeout(() => this.lightPending(t), Pluck.lat() * 1000);
        }, 160);
      };
      this.area.addEventListener('click', onClick, { once: true, capture: true });
      setTimeout(() => this.area.removeEventListener('click', onClick, { capture: true }), 2500);
    }
    lightPending(t, midis) {
      const p = this.pending;
      if (!p || p.lit || (t !== undefined && p.t !== t) || performance.now() - p.t > 1500) return false;
      if (midis && p.midi !== null && !midis.some((m) => ((m - p.midi) % 12 + 12) % 12 === 0)) return false;
      p.lit = true;
      // a visiting marker carries its own light, which ends when it does
      if (this.svg.querySelector('g.fw-visit')) return true;
      const tok = this.svg.querySelector('g.udf-n[data-id="' + p.id + '"]');
      if (tok && this.marks && this.marks.find((k) => k.id === p.id)) this.strike([p.id], { amp: 1, tau: 0.9, tap: true });
      else this.touchAt(p.x, p.y, 1);
      return true;
    }
  }

  // ---------------------------------------------------------------- the drum staff (ink on lit paper v1)
  // A sheet of the neck's own paper. The drum machine prints its names, lines, counts and notes into the sheet's ink
  // (staff._ivPrint), and a hit that sounds lights a lamp above its printed head: the neck's lamp and pool, held at a
  // fixed height so the pool reaches about as far as a sounding marker's, with the plucked envelope scaled to the hit.
  const STAFF_LIFT = 18;
  class Staff extends Surface {
    constructor(staff) {
      super(staff, staff, staff);
      this.baseVar = '--udf-board'; this.defaultM = 14; this.occl = 1; this.printHost = staff; // paper cutouts v1: the symbols are cards
      // by night pale ink right under a lamp would burn out to a blob: the lamp is set lower so the head stays a head
      this.gainDay = 0.3; this.gainNight = 0.55; // a lamp under small cutouts: most of its pool shows, so it runs lower than the neck's
    }
    measure() {
      const P = this.host._ivPrint, A = this.area.getBoundingClientRect();
      const d = P ? P.describe(A) : { heads: [], sig: '' };
      const marks = d.heads.map((h) => ({ id: h.id, x: h.x, y: h.y, M: h.r || this.defaultM, type: h.r ? 6 : 5, tone: 'note', sounding: false, chord: false, path: null, m: null, pad: 0 }));
      const cards = (d.cuts || []).map((c) => ({ m: new DOMMatrix([c.s, 0, 0, c.s, c.x, c.y]), paint: c.paint, alpha: c.alpha }));
      return { marks, lines: [], cards, sig: (document.fonts ? document.fonts.status : '') + '|' + this.W + 'x' + this.H + '|' + d.sig, sigMask: d.cutSig || '' };
    }
    printInk(x, dpr) {
      const P = this.host._ivPrint; if (!P) return -1;
      try { return P.print(x, dpr, this.area.getBoundingClientRect()); } catch (e) { console.warn('[interval lit] staff ink:', e && e.message); return -1; }
    }
    lights(now) { const top = super.lights(now); for (const a of top) if (a.k.type >= 5) a.lift = STAFF_LIFT; /* a height, not a motion */ return top; }
  }

  // ---------------------------------------------------------------- chord charts
  function chartMidis(fig) {
    return (fig.dataset.midis || '').split(',').map((x) => (x === '' ? null : +x));
  }
  function clearChartTimers(fig) {
    if (!fig.__chT) return;
    for (const id of fig.__chT) clearTimeout(id);
    fig.__chT.length = 0;
  }
  function setChartHover(fig, s) {
    const prev = fig.__hovS == null ? null : fig.__hovS;
    if (prev === s) return;
    fig.__hovS = s;
    for (const el of fig.querySelectorAll('[data-hov]')) el.removeAttribute('data-hov');
    if (s != null) {
      for (const el of fig.querySelectorAll('[data-s="' + s + '"]')) el.setAttribute('data-hov', '1');
    }
    const ms = chartMidis(fig);
    fig.dispatchEvent(new CustomEvent('fw-chart-inspect', { bubbles: true, detail: { fig, string: s, midi: s != null ? ms[s] : null, plucked: false } }));
  }
  function pulseChart(fig, sIds, gapMs, durMs) {
    clearChartTimers(fig);
    fig.__chT = fig.__chT || [];
    for (const el of fig.querySelectorAll('[data-live]')) el.removeAttribute('data-live');
    if (!sIds || !sIds.length) { fig.classList.remove('is-sounding'); return; }
    fig.classList.add('is-sounding');
    const hold = Math.max(420, durMs || 900);
    sIds.forEach((s, i) => {
      const onT = setTimeout(() => {
        for (const el of fig.querySelectorAll('[data-s="' + s + '"]')) el.setAttribute('data-live', '1');
      }, i * gapMs);
      const offT = setTimeout(() => {
        for (const el of fig.querySelectorAll('[data-s="' + s + '"][data-live]')) el.removeAttribute('data-live');
      }, i * gapMs + hold);
      fig.__chT.push(onT, offT);
    });
    fig.__chT.push(setTimeout(() => { fig.classList.remove('is-sounding'); }, Math.max(0, sIds.length - 1) * gapMs + hold));
  }
  class Chart extends Surface {
    constructor(fig) {
      const svg = fig.querySelector('svg.fw-chart-svg'); if (!svg) throw new Error('no chart');
      super(fig, svg, fig);
      this.baseVar = '--iv-surface'; this.defaultM = 6; this.gainDay = 2.2; this.gainNight = 1.8; this.ownT = true;
      this.inkSel = '.fw-c-fret, .fw-c-str, .fw-c-nut'; this.printHost = fig; this.printsLines = true; // ink on lit paper v1
      this.midis = chartMidis(fig);
      this.hovId = null; this.pressMark = null; this.keyStr = -1;
      const nested = !!(fig.closest && fig.closest('button, a[href], .ivj-grip'));
      if (nested) {
        fig.setAttribute('role', 'img');
        fig.removeAttribute('tabindex');
      } else {
        if (fig.getAttribute('role') !== 'button') fig.setAttribute('role', 'button');
        if (!fig.hasAttribute('tabindex')) fig.tabIndex = 0;
        this.onMove = (ev) => this.hoverMove(ev);
        this.onLeave = () => this.clearHover();
        this.onKey = (ev) => this.keyDown(ev);
        this.onBlur = () => { this.clearHover(); this.host.classList.remove('is-pressed'); this.pressMark = null; this.keyStr = -1; };
        this.area.addEventListener('pointermove', this.onMove, { passive: true });
        this.area.addEventListener('pointerleave', this.onLeave, { passive: true });
        this.host.addEventListener('keydown', this.onKey);
        this.host.addEventListener('blur', this.onBlur);
      }
    }
    destroy() {
      super.destroy();
      if (this.tap) this.tap.end();
      clearChartTimers(this.host);
      if (this.onMove) this.area.removeEventListener('pointermove', this.onMove);
      if (this.onLeave) this.area.removeEventListener('pointerleave', this.onLeave);
      if (this.onKey) this.host.removeEventListener('keydown', this.onKey);
      if (this.onBlur) this.host.removeEventListener('blur', this.onBlur);
    }
    measure() {
      const marks = [], lines = [], cards = [];
      for (const el of this.svg.querySelectorAll('.fw-c-dot, .fw-c-open')) {
        const m = this.xf(el); if (!m) continue;
        let bb; try { bb = el.getBBox(); } catch (e) { continue; }
        const c = m.transformPoint(new DOMPoint(bb.x + bb.width / 2, bb.y + bb.height / 2));
        const k = Math.hypot(m.a, m.b), r = Math.max(bb.width, bb.height) / 2 * k;
        const dia = el.tagName === 'path', open = el.classList.contains('fw-c-open');
        // barre lamps v1 (29 Nov 2026): a string held by the barre is a lamp under the barre's card (type 3: its own card
        // is whatever card covers it), not a card of its own; a round card wider than the barre showed its rim and
        // shadow above and below the bar
        const under = el.classList.contains('is-under');
        const type = open ? 4 : under ? 3 : dia ? 2 : 1;
        const M = dia ? r / 1.1485 : r;
        let path = null;
        if (!open && !under) path = dia ? new Path2D(el.getAttribute('d')) : (() => { const p = new Path2D(); p.arc(+el.getAttribute('cx'), +el.getAttribute('cy'), +el.getAttribute('r'), 0, Math.PI * 2); return p; })();
        marks.push({ id: 's' + el.dataset.s, s: +el.dataset.s, el, x: c.x, y: c.y, M, type, tone: el.classList.contains('is-root') ? 'tonic' : 'note', sounding: false, chord: true, path, m });
      }
      for (const el of this.svg.querySelectorAll('.fw-c-barre')) {
        const m = this.xf(el); if (!m) continue;
        const p = new Path2D(); const x = +el.getAttribute('x'), y = +el.getAttribute('y'), w = +el.getAttribute('width'), h = +el.getAttribute('height'), rr = +el.getAttribute('rx');
        if (p.roundRect) p.roundRect(x, y, w, h, rr); else p.rect(x, y, w, h);
        cards.push({ path: p, m });
      }
      let sig = '';
      for (const el of this.svg.querySelectorAll(this.inkSel)) { const cs = getComputedStyle(el); sig += (el.getAttribute('class') || '') + (el.getAttribute('x1') || el.getAttribute('x') || '') + ',' + (el.getAttribute('y1') || el.getAttribute('y') || '') + cs.stroke + cs.fill + cs.opacity + ';'; }
      for (const el of (this.printsLines ? [] : this.svg.querySelectorAll('.fw-c-str, .fw-c-fret, .fw-c-nut'))) {
        const m = this.xf(el); if (!m) continue;
        if (el.tagName === 'rect') { const x = +el.getAttribute('x'), y = +el.getAttribute('y') + +el.getAttribute('height') / 2, w = +el.getAttribute('width'); const a = m.transformPoint(new DOMPoint(x, y)), b = m.transformPoint(new DOMPoint(x + w, y)); lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, w: 3, a: 0.7 }); continue; }
        const a = m.transformPoint(new DOMPoint(+el.getAttribute('x1'), +el.getAttribute('y1'))), b = m.transformPoint(new DOMPoint(+el.getAttribute('x2'), +el.getAttribute('y2')));
        lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, w: el.classList.contains('fw-c-str') ? 1.4 : 1, a: el.classList.contains('fw-c-str') ? 0.85 : 0.6 });
      }
      return { marks, lines, cards, sig };
    }
    lights(now) {
      const top = super.lights(now);
      this.dipU = null;
      if (this.pressMark && this.pressMark.type <= 2) {
        const k = (this.marks || []).find((m) => m.id === this.pressMark.id);
        if (k) this.dipU = [k.x * this.unit, (this.H - k.y) * this.unit, k.type, k.M / (this.mMed || k.M || 1), 1];
      } else if (this.hovId && !RMQ.matches) {
        const hk = (this.marks || []).find((m) => m.id === this.hovId);
        if (hk && hk.type <= 2 && !top.some((x) => x.k === hk)) {
          const e = { k: hk, I: 0, lift: 1.1 };
          if (top.length < NL) top.push(e);
        }
      }
      return top;
    }
    // the SVG copies rest while printed; the print reads their own styles, so it reads them unhidden
    printInk(x, dpr) {
      const h = this.host, was = h.classList.contains('fw-printed');
      if (was) h.classList.remove('fw-printed');
      const liveEls = [];
      for (const el of this.svg.querySelectorAll('.fw-c-str[data-hov], .fw-c-str[data-live]')) {
        liveEls.push([el, el.getAttribute('data-hov'), el.getAttribute('data-live')]);
        el.removeAttribute('data-hov'); el.removeAttribute('data-live');
      }
      try { return super.printInk(x, dpr); }
      finally {
        for (const [el, hv, lv] of liveEls) { if (hv != null) el.setAttribute('data-hov', hv); if (lv != null) el.setAttribute('data-live', lv); }
        if (was) h.classList.add('fw-printed');
      }
    }
    hitMark(clientX, clientY) {
      const ar = this.area.getBoundingClientRect();
      const lx = clientX - ar.left, ly = clientY - ar.top;
      let best = null, bd = 1e9;
      for (const k of this.marks || []) {
        const d = Math.hypot(k.x - lx, k.y - ly);
        if (d <= Math.max(k.M + 3, 9) && d < bd) { bd = d; best = k; }
      }
      return best;
    }
    stringAt(clientX) {
      const ar = this.area.getBoundingClientRect();
      const lx = clientX - ar.left;
      let best = null, bd = 1e9;
      for (const k of this.marks || []) {
        const d = Math.abs(k.x - lx);
        if (d < bd) { bd = d; best = k; }
      }
      return best && bd <= Math.max((best.M || 6) * 1.4, 11) ? best.s : null;
    }
    hoverMove(ev) {
      if (ev.pointerType === 'touch') return;
      const k = this.hitMark(ev.clientX, ev.clientY);
      const nextId = k ? k.id : null;
      if (nextId !== this.hovId) {
        this.hovId = nextId;
        setChartHover(this.host, k ? k.s : null);
        this.schedule(false);
      }
    }
    clearHover() {
      if (this.hovId !== null || this.host.__hovS != null) {
        this.hovId = null;
        setChartHover(this.host, null);
        this.schedule(false);
      }
    }
    pluckString(s) {
      if (this.host.dataset.midis) this.midis = chartMidis(this.host);
      if (s == null || this.midis[s] === null || this.midis[s] === undefined) return;
      Pluck.play(this.midis[s]);
      const id = 's' + s;
      const go = () => {
        this.strike([id], { amp: 1, tau: 0.9 });
        pulseChart(this.host, [s], 0, 680);
      };
      setTimeout(go, Pluck.lat() * 1000);
      this.host.dispatchEvent(new CustomEvent('fw-chart-inspect', { bubbles: true, detail: { fig: this.host, string: s, midi: this.midis[s], plucked: true } }));
    }
    strum(vel, dur, sound, opts = {}) {
      if (this.host.dataset.midis) this.midis = chartMidis(this.host);
      const roll = opts.roll || 0.018;
      let active = this.midis.map((m, s) => (m === null ? -1 : s)).filter((s) => s >= 0);
      if (opts.up) active = active.reverse();
      if (!active.length) return;
      const gapMs = Math.round(roll * 1000);
      const amp = Math.max(0.4, Math.min(1, (vel || 0.7) / 0.7));
      const tau = Math.max(0.4, Math.min(1.1, (dur || 1.2) * 0.6));
      const holdMs = Math.round((dur || 1.2) * 760);
      const lamp = () => {
        this.strike(active.map((s) => 's' + s), { amp, tau, gap: gapMs });
        pulseChart(this.host, active, gapMs, holdMs);
      };
      if (!sound) { lamp(); return; }
      if (roll >= 0.07) {
        active.forEach((s, i) => {
          setTimeout(() => {
            if (!this.host.isConnected) return;
            Pluck.play(this.midis[s], { vel: vel || 0.75 });
            setTimeout(() => {
              this.strike(['s' + s], { amp, tau: Math.max(0.55, tau) });
              pulseChart(this.host, [s], 0, holdMs);
              this.host.dispatchEvent(new CustomEvent('fw-chart-inspect', { bubbles: true, detail: { fig: this.host, string: s, midi: this.midis[s], plucked: true } }));
            }, Pluck.lat() * 1000);
          }, i * gapMs);
        });
      } else {
        Pluck.play(active.map((s) => this.midis[s]), { strum: roll });
        setTimeout(lamp, Pluck.lat() * 1000);
      }
    }
    keyDown(ev) {
      if (ev.target !== this.host) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.host.classList.add('is-pressed');
        setTimeout(() => this.host.classList.remove('is-pressed'), 110);
        this.strum(0.8, 1.3, true);
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        if (this.host.dataset.midis) this.midis = chartMidis(this.host);
        let active = this.midis.map((m, s) => (m === null ? -1 : s)).filter((s) => s >= 0);
        if (!active.length) return;
        const lh = (() => { try { return !!(window.interval && window.interval.api && window.interval.api.context.get().hand === 'left'); } catch (e) { return false; } })();
        if (lh) active = active.reverse();
        const dir = ev.key === 'ArrowRight' ? 1 : -1;
        let idx = active.indexOf(this.keyStr);
        idx = idx < 0 ? (dir > 0 ? 0 : active.length - 1) : (idx + dir + active.length) % active.length;
        this.keyStr = active[idx];
        setChartHover(this.host, this.keyStr);
        this.pluckString(this.keyStr);
      }
    }
    down(ev) {
      if (ev.button > 0) return;
      if (this.host.closest && this.host.closest('.ivj-grip')) return; // jam v2: the card it sits in takes the tap
      const jam = this.host.closest && this.host.closest('.fw-chartstrip.is-jam');
      if (jam) {
        const i = [...jam.querySelectorAll(':scope > figure.fw-chart')].indexOf(this.host);
        const b = this.host.closest('.iv-jam') && this.host.closest('.iv-jam').querySelectorAll('.iv-jam-rail .iv-jam-bar button')[i];
        if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerType: ev.pointerType || 'mouse' }));
        return;
      }
      if (this.tap) this.tap.end();
      const x0 = ev.clientX, y0 = ev.clientY, t0 = performance.now(), id = ev.pointerId;
      const isTouch = ev.pointerType === 'touch';
      const SLOP = isTouch ? 10 : 6;
      const hm = this.hitMark(x0, y0);
      this.host.classList.add('is-pressed');
      if (hm && hm.type <= 2) { this.pressMark = hm; this.schedule(false); }
      let armed = !isTouch, scrubbing = false, lastS = null, moved = false;
      const holdT = isTouch ? setTimeout(() => { armed = true; }, 180) : 0;
      const far = (e) => Math.hypot(e.clientX - x0, e.clientY - y0) > SLOP;
      const scrubAt = (e) => {
        const s = this.stringAt(e.clientX);
        if (s != null && s !== lastS) {
          lastS = s;
          setChartHover(this.host, s);
          this.pluckString(s);
        }
      };
      const mv = (e) => {
        if (e.pointerId !== id) return;
        if (!scrubbing) {
          if (!far(e)) return;
          moved = true;
          if (!armed) { end(); return; }
          if (Math.abs(e.clientX - x0) >= Math.abs(e.clientY - y0)) {
            scrubbing = true;
            this.pressMark = null;
            this.schedule(false);
            scrubAt(e);
          } else {
            end();
            return;
          }
        } else {
          if (e.cancelable) e.preventDefault();
          scrubAt(e);
        }
      };
      const up = (e) => {
        if (e.pointerId !== id) return;
        const wasScrub = scrubbing, wasMoved = moved;
        end();
        if (wasScrub || wasMoved) return;
        if (isTouch && performance.now() - t0 >= 650) return;
        if (hm) this.pluckString(hm.s);
        else this.strum(0.8, 1.3, true);
      };
      const end = () => {
        if (holdT) clearTimeout(holdT);
        this.host.classList.remove('is-pressed');
        if (this.pressMark) { this.pressMark = null; this.schedule(false); }
        removeEventListener('pointermove', mv, { capture: true });
        removeEventListener('pointerup', up, { capture: true });
        removeEventListener('pointercancel', end, { capture: true });
        removeEventListener('scroll', end, { capture: true });
        if (this.tap && this.tap.end === end) this.tap = null;
      };
      this.tap = { end };
      addEventListener('pointermove', mv, { capture: true, passive: !isTouch });
      addEventListener('pointerup', up, { capture: true, passive: true });
      addEventListener('pointercancel', end, { capture: true, passive: true });
      addEventListener('scroll', end, { capture: true, passive: true });
    }
  }

  // ---------------------------------------------------------------- circle of fifths: the key's family lit from beneath
  const ROLE = { 'I': 0.62, 'i': 0.62, 'V': 0.42, 'v': 0.42, 'IV': 0.42, 'iv': 0.42, 'vi': 0.34, 'VI': 0.3, 'III': 0.34, 'ii': 0.26, 'iii': 0.22, 'VII': 0.22, 'ii°': 0.0, 'vii°': 0.0 };
  const TRIADS = [[0, 4, 7, 'M'], [0, 3, 7, 'm']];
  function chordOf(midis) {
    const pcs = [...new Set(midis.map((m) => ((m % 12) + 12) % 12))];
    if (pcs.length < 3) return null;
    const bass = ((Math.min(...midis) % 12) + 12) % 12;
    let best = null;
    for (const r of pcs) for (const [a, b, c, q] of TRIADS) {
      const want = [a, b, c].map((x) => (r + x) % 12);
      const hit = want.filter((x) => pcs.includes(x)).length;
      if (hit < 3) continue;
      const score = hit * 10 + (r === bass ? 3 : 0) - (pcs.length - hit);
      if (!best || score > best.score) best = { root: r, q, score };
    }
    return best;
  }
  let circleEcho = null; // a touched plate keeps its light when the app redraws the circle
  class Circle extends Surface {
    constructor(svg) { super(svg, svg, svg); this.baseVar = '--iv-paper'; this.overMode = 1; this.occl = 0; this.gainDay = 11; this.gainNight = 5; this.defaultM = 12; this.tooth = 0.8; }
    measure() {
      const marks = [], cards = [];
      for (const c of this.svg.querySelectorAll('.iv-coc-cell')) {
        const p = c.querySelector('path'), t = c.querySelector('text'); if (!p || !t) continue;
        const m = this.xf(p); if (!m) continue;
        cards.push({ path: new Path2D(p.getAttribute('d')), m, trans: true });
        const tx = +t.getAttribute('x'), ty = +t.getAttribute('y') - 6;
        const at = m.transformPoint(new DOMPoint(160 + (tx - 160) * 1.02, 160 + (ty - 160) * 1.02));
        const role = (/, ([ivIV°]+) of /.exec(c.getAttribute('aria-label') || '') || [])[1] || '';
        marks.push({ id: c.dataset.k, x: at.x, y: at.y, M: 30, type: 3, tone: c.classList.contains('is-on') ? 'tonic' : 'note', sounding: false, chord: true,
          near: c.classList.contains('is-near'), on: c.classList.contains('is-on'), role });
      }
      const hub = this.svg.querySelector('.iv-coc-hub');
      if (hub) { const m = this.xf(hub); if (m) { const p = new Path2D(); p.arc(+hub.getAttribute('cx'), +hub.getAttribute('cy'), +hub.getAttribute('r'), 0, Math.PI * 2); cards.push({ path: p, m }); } }
      return { marks, lines: [], cards, sig: marks.filter((k) => k.near).map((k) => k.id + k.role).join(',') };
    }
    tick(now) {
      const e = circleEcho;
      if (e && now - e.t < 1500 && this.marks && !this.t0.has(e.k) && this.echoT !== e.t && this.marks.find((k) => k.id === e.k)) {
        this.echoT = e.t; this.t0.set(e.k, e.t); this.amp.set(e.k, 2.6); this.tau.set(e.k, 1.1);
      }
    }
    // a chord that sounds lights its own plate, so a progression is seen travelling round the circle
    hear(midis, vel, dur) {
      const lat = window.IntervalFeel ? window.IntervalFeel.lastLatency || 0 : 0;
      if (lat > 0.005) { setTimeout(() => this.hear0(midis, vel, dur), lat * 1000); return; }
      this.hear0(midis, vel, dur);
    }
    hear0(midis, vel, dur) {
      const c = chordOf(midis); if (!c || !this.marks) return;
      const i = c.q === 'M' ? (c.root * 7) % 12 : (((c.root + 3) % 12) * 7) % 12;
      const id = 'coc-' + i + (c.q === 'm' ? 'm' : '');
      if (!this.marks.find((k) => k.id === id)) return;
      this.strike([id], { amp: Math.max(1.6, Math.min(3, 2.6 * vel / 0.8)), tau: Math.max(0.5, Math.min(1.4, dur * 0.7)), gap: 0 });
      circleEcho = { k: id, t: performance.now() };
    }
    down(ev) {
      const cell = ev.target.closest && ev.target.closest('.iv-coc-cell');
      if (!cell) return;
      const t = performance.now(), k = cell.dataset.k || '';
      const m = /^coc-(\d+)(m?)$/.exec(k); if (!m) return;
      // the major ring runs in fifths from C; a minor plate is its relative major's sixth
      const majorPc = (+m[1] * 7) % 12, root = m[2] ? (majorPc + 9) % 12 : majorPc;
      const triad = [0, m[2] ? 3 : 4, 7].map((x) => 48 + ((root + x) % 12) + (root + x >= 12 ? 0 : 0));
      const voiced = triad.map((x, j) => (j && x < triad[0] ? x + 12 : x));
      setTimeout(() => {
        if (lastAppSound >= t - 5) return; // the app sounded it; hear() has lit the plate
        Pluck.play(voiced, { strum: 0.03 });
        setTimeout(() => { this.strike([k], { amp: 2.6, tau: 1.1, gap: 0 }); circleEcho = { k, t: performance.now() }; }, Pluck.lat() * 1000);
      }, 110);
    }
  }

  // ------------------------------------------------------------------ discovery
  // neck-pan v1: a touch that turned into a pan puts out the light it struck (its sound is choked with it)
  window.addEventListener('ivl-choke', (ev) => {
    const b = ev.detail && ev.detail.board, now = performance.now();
    if (lastAud && now - lastAud.t < 400 && lastAud.src === 'audition') lastAud = null;
    for (const s of surfaces.values()) {
      if (!s || (b && s.host !== b)) continue;
      const p = s.pending; if (!p || now - p.t > 600) continue;
      const was = p.lit; p.lit = true;
      if (!was) continue;
      if (s.amp && s.amp.has(p.id)) s.amp.set(p.id, 0);
      if (s.bare) for (const [k, v] of s.bare) if (v.t0 >= p.t - 5) s.bare.delete(k);
      if (s.ready && s.schedule) s.schedule(false);
    }
  });
  window.addEventListener('ivl-notes', (ev) => {
    const d = ev.detail || {}; if (!d.midis || !d.midis.length) return;
    lastAud = { t: performance.now(), midis: d.midis, src: d.src };
    for (const s of surfaces.values()) {
      if (!s || !s.ready) continue;
      if (s instanceof Board && s.jam && d.src !== 'audition') s.pluck(d.midis, d.vel || 0.6, d.dur || 1);
      if (s instanceof Board && d.src === 'audition' && s.pending && !s.pending.lit) { const lat = window.IntervalFeel ? window.IntervalFeel.lastLatency || 0 : 0; setTimeout(() => s.lightPending(undefined, d.midis), lat * 1000); }
      if (s instanceof Chart && (!d.src || d.src == 'band') && s.host.classList.contains('is-now')) s.strum(d.vel || 0.6, d.dur || 1, false); // jam light v2: the band's strokes
    }
  });
  document.addEventListener('pointerdown', (ev) => {
    const cell = ev.target && ev.target.closest && ev.target.closest('svg.iv-coc .iv-coc-cell');
    if (!cell || ev.button > 0) return;
    const m = /^coc-(\d+)(m?)$/.exec(cell.dataset.k || ''); if (!m) return;
    const t = performance.now();
    const majorPc = (+m[1] * 7) % 12, root = m[2] ? (majorPc + 9) % 12 : majorPc;
    const triad = [0, m[2] ? 3 : 4, 7].map((x) => 48 + root + x);
    setTimeout(() => { if (lastAppSound < t - 5) Pluck.play(triad, { strum: 0.03 }); }, 260);
  }, { capture: true, passive: true });
  window.IntervalLight = {
    /** The drum machine's hits: [{ id: 'lane:step', amp, tau }]. False when the staff is not on lit paper. */
    drums(el, hits) { const s = surfaces.get(el); if (!s || !s.ready || !(s instanceof Staff)) return false; for (const h of hits) s.strike([h.id], { amp: h.amp, tau: h.tau, gap: 0 }); return true; },
    strumChart(fig, sound, opts = {}) {
      const s = surfaces.get(fig);
      if (s && s.ready) { s.strum(0.8, 1.3, sound, opts); return; }
      const ms = chartMidis(fig);
      const roll = opts.roll || 0.018;
      let active = ms.map((m, i) => (m === null ? -1 : i)).filter((i) => i >= 0);
      if (opts.up) active = active.reverse();
      if (!active.length) return;
      const gapMs = Math.round(roll * 1000);
      pulseChart(fig, active, gapMs, 950);
      if (!sound) return;
      if (roll >= 0.07) {
        active.forEach((si, idx) => {
          setTimeout(() => { if (fig.isConnected) Pluck.play(ms[si], { vel: 0.75 }); }, idx * gapMs);
        });
      } else {
        Pluck.play(active.map((si) => ms[si]), { strum: roll });
      }
    },
  };
  let scanQueued = false;
  function scan() {
    scanQueued = false;
    const want = [];
    for (const b of document.querySelectorAll('.udf-board')) want.push([b, () => new Board(b)]);
    for (const f of document.querySelectorAll('figure.fw-chart')) want.push([f, () => new Chart(f)]);
    for (const s of document.querySelectorAll('.ivdr-staff')) want.push([s, () => new Staff(s)]);
    for (const [el, make] of want) if (!surfaces.has(el)) { try { surfaces.set(el, make()); } catch (e) { surfaces.set(el, null); } }
    // app audit v2: a board that leaves the page and comes back keeps its surface. The Fretboard swaps its tools in and
    // out of one host, so the Neck's board is detached while Intervals or Keys is open; destroying its surface and
    // making a new one for the same element left the Neck as blank paper cards (no faces, no labels) on return. Now a
    // detached surface drops its canvases at once and lights again when it is seen, the way a hidden one does; only a
    // board gone for a minute is destroyed.
    const now = performance.now();
    for (const [el, s] of surfaces) {
      if (el.isConnected) { if (s && s.gone) { s.gone = 0; if (s.visible) s.activate(); } continue; }
      if (!s) { surfaces.delete(el); continue; }
      if (!s.gone) { s.gone = now; s.drop(); }
      else if (now - s.gone > 60000) { s.destroy(); surfaces.delete(el); }
    }
  }
  function queueScan() { if (!scanQueued) { scanQueued = true; setTimeout(scan, 100); } }
  new MutationObserver((recs) => {
    let theme = false, tree = false;
    for (const r of recs) { if (r.type === 'attributes') theme = true; else tree = true; }
    if (tree) queueScan();
    if (theme) for (const s of surfaces.values()) if (s && s.ready) { s.readTheme(); s.inkKey = null; s.cvSig = ''; s.valid = null; s.schedule(true); }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', () => { for (const s of surfaces.values()) if (s) s.schedule(true, true); });
  // lit-perf v1: scrolling can uncover paper drawn under older light; the frame draws it only if it is stale
  addEventListener('scroll', () => { for (const s of surfaces.values()) if (s && s.ready && s.visible) s.schedule(false); }, { capture: true, passive: true });
  // folio-lit v1: with the look on, start once its lighting has arrived (or failed to)
  if (window.IntervalFolio && window.IntervalFolio.lit) window.IntervalFolio.lit.then(() => { FL = window.IntervalFolioLit || null; scan(); });
  else scan();
})();

