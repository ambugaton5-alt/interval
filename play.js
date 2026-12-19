/* Interval · Play — practice that needs the guitar in your hands. Loaded by the Practice place.
 *  Changes   prepare two grips, change to a pulse, or count a clean minute
 *  Strumming patterns with the band, then carried alone (practice fixes v1; Echo, which graded screen taps, retired)
 *  Time      the gap click on the guitar; Hear the rhythm, one bar strummed, picked from three written rhythms
 *  Answer    the band vamps, a short phrase asks, you answer with a few notes
 * Sound goes through the band engine (window.IntervalBand) so it matches the rest of the app;
 * a small Web Audio synth stands in only when the engine cannot run at all (audio-rule v1). */
window.IVPX = function (h) {
  'use strict';
  // IVHost v1: plain names first (dev/HOST.md), the bundle's minified names as a fallback
  const { el: l = h.l, setChildren: be = h.be, button: W = h.W, segmented: Ne = h.Ne, icon: Be = h.Be, neck: tt = h.tt, scale: fe = h.fe, tuningOf: Ut = h.Ut, describeContext: et = h.et, spell: F = h.F } = h;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const STORE = 'interval.play.v1';
  let mem = (() => { try { return JSON.parse(IntervalStore.get(STORE) || '{}') || {}; } catch { return {}; } })();
  const save = () => { try { IntervalStore.set(STORE, JSON.stringify(mem)); } catch {} };
  const NS = 'http://www.w3.org/2000/svg';
  const S = (tag, attrs = {}, ...kids) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) e.setAttribute(k, v);
    for (const k of kids.flat(Infinity)) if (k != null && k !== false) e.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    return e;
  };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
  const feel = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic(k, v); } catch {} };
  // practice v3: the exercise page hosting a drill takes its results (practice.js listens)
  const result = (id, got, of, best, kind = id === 'play.changes' || id === 'play.strum' ? 'self' : 'verified', extra = {}) => {
    try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: { engine: 'px', id, got, of, best, kind, ...extra } })); } catch {}
  };
  // answering by playing: practice.js's Listen is live (it hears onsets and notes); else taps
  const micLive = () => { try { return !!(window.IVListen && window.IVListen.state === 'live'); } catch { return false; } };

  // ============================================================ chords
  const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10] };
  const parseName = (n) => { const m = /^([A-G])([#b]?)(.*)$/.exec(n); return { root: mod(LET[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), 12), q: m[3] }; };
  const pretty = (n) => n.replace(/#/g, '♯').replace(/(?<=^[A-G])b/, '♭').replace(/(\d)b(?=\d)/g, '$1♭');
  // frets low → high string (-1 muted), fingers (0 = open or none). One common fingering each, chosen so shared fingers stay put.
  const GRIPS = {
    guitar: {
      C: [[-1, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]],
      A: [[-1, 0, 2, 2, 2, 0], [0, 0, 2, 1, 3, 0]],
      G: [[3, 2, 0, 0, 0, 3], [2, 1, 0, 0, 0, 3]],
      E: [[0, 2, 2, 1, 0, 0], [0, 2, 3, 1, 0, 0]],
      D: [[-1, -1, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2]],
      Am: [[-1, 0, 2, 2, 1, 0], [0, 0, 2, 3, 1, 0]],
      Em: [[0, 2, 2, 0, 0, 0], [0, 2, 3, 0, 0, 0]],
      Dm: [[-1, -1, 0, 2, 3, 1], [0, 0, 0, 2, 3, 1]],
      F: [[-1, -1, 3, 2, 1, 1], [0, 0, 3, 2, 1, 1]],
      Fmaj7: [[-1, -1, 3, 2, 1, 0], [0, 0, 3, 2, 1, 0]],
      E7: [[0, 2, 0, 1, 0, 0], [0, 2, 0, 1, 0, 0]],
      A7: [[-1, 0, 2, 0, 2, 0], [0, 0, 2, 0, 3, 0]],
      D7: [[-1, -1, 0, 2, 1, 2], [0, 0, 0, 2, 1, 3]],
      G7: [[3, 2, 0, 0, 0, 1], [3, 2, 0, 0, 0, 1]],
      C7: [[-1, 3, 2, 3, 1, 0], [0, 3, 2, 4, 1, 0]],
      B7: [[-1, 2, 1, 2, 0, 2], [0, 2, 1, 3, 0, 4]],
      Am7: [[-1, 0, 2, 0, 1, 0], [0, 0, 2, 0, 1, 0]],
      Em7: [[0, 2, 0, 0, 0, 0], [0, 2, 0, 0, 0, 0]],
      Bm: [[-1, 2, 4, 4, 3, 2], [0, 1, 3, 4, 2, 1]],
      'F#m': [[2, 4, 4, 2, 2, 2], [1, 3, 4, 1, 1, 1]],
      Bb: [[-1, 1, 3, 3, 3, 1], [0, 1, 3, 3, 3, 1]],
      Fb: null,
    },
    ukulele: {
      C: [[0, 0, 0, 3], [0, 0, 0, 3]],
      G: [[0, 2, 3, 2], [0, 1, 3, 2]],
      Am: [[2, 0, 0, 0], [2, 0, 0, 0]],
      F: [[2, 0, 1, 0], [2, 0, 1, 0]],
      Em: [[0, 4, 3, 2], [0, 3, 2, 1]],
      Dm: [[2, 2, 1, 0], [2, 3, 1, 0]],
      D: [[2, 2, 2, 0], [1, 2, 3, 0]],
      A: [[2, 1, 0, 0], [2, 1, 0, 0]],
      E7: [[1, 2, 0, 2], [1, 2, 0, 3]],
      G7: [[0, 2, 1, 2], [0, 2, 1, 3]],
      C7: [[0, 0, 0, 1], [0, 0, 0, 1]],
      A7: [[0, 1, 0, 0], [0, 1, 0, 0]],
      Am7: [[0, 0, 0, 0], [0, 0, 0, 0]],
      Bb: [[3, 2, 1, 1], [3, 2, 1, 1]],
      Bm: [[4, 2, 2, 2], [3, 1, 1, 1]],
    },
  };
  delete GRIPS.guitar.Fb;
  // iv-chords-shared v1: grips come from the chord book (window.IntervalChords) for the instrument and tuning in hand;
  // the tables above stay as the drill's menu of first chords and as the fallback if the book is missing.
  // practice-chords v1: any chord the book can spell, and the grip you chose for it from the book (Prepare › Grips),
  // kept per tuning in mem.grip[tuning][name] as the book's grip key ('x.3.2.0.1.0')
  const BOOK = () => { try { const B = window.IntervalChords; return B && B.inst && B.inst() ? B : null; } catch (e) { return null; } };
  const tuningKey = () => { const B = BOOK(); try { return B ? B.inst().key : 'std'; } catch (e) { return 'std'; } };
  /** The grips a changes drill can use for a chord: the book's open grips, then its barre and CAGED shapes. */
  function bookGrips(name) {
    const B = BOOK();
    if (!B) return [];
    try {
      const I = B.inst(), v = B.voicings(name, I);
      if (!v || v.chord.bass) return [];
      const out = [], seen = new Set();
      for (const f of v.fams) {
        if (!/^(open|full)$/.test(f.id)) continue;
        for (const r of f.rows) for (const g of r.grips) {
          if (seen.has(g.k) || g.slash || g.frets.filter((x) => x !== null).length < 3) continue; // an inversion is another chord to learn
          seen.add(g.k);
          out.push({ g, label: f.id === 'open' ? (g.label || 'Open') : `${g.label || 'Barre'} · ${B.posText(g)}` });
        }
      }
      const p = v.primary, i = p ? out.findIndex((x) => x.g.k === p.k) : -1;
      if (i > 0) out.unshift(out.splice(i, 1)[0]);
      return out.slice(0, 8);
    } catch (e) { return []; }
  }
  const drillOf = (g) => { const I = BOOK().inst(); return { frets: g.frets.map((f) => (f === null ? -1 : f)), fingers: g.fingers.map((x) => (typeof x === 'number' ? x : 0)), open: I.open.slice(), strings: I.n, book: true, k: g.k }; };
  const chosenGrip = (name) => { const m = mem.grip && mem.grip[tuningKey()]; return m ? m[name] || null : null; };
  const gripOf = (name, f) => {
    try {
      const want = chosenGrip(name);
      if (want) { const hit = bookGrips(name).find((x) => x.g.k === want); if (hit) return drillOf(hit.g); }
      const B = window.IntervalChords, g = B && B.drillGrip && B.drillGrip(name);
      if (g) return g;
    } catch (e) {}
    const t = GRIPS[f] && GRIPS[f][name];
    return t ? { frets: t[0], fingers: t[1], open: OPEN[f], strings: OPEN[f].length } : null;
  };
  /** The chord book's page for a chord, if the book can spell it. */
  const bookHref = (name) => { try { const B = BOOK(), c = B && B.parse(name); return c ? c.href : null; } catch (e) { return null; } };
  const OPEN = { guitar: [40, 45, 50, 55, 59, 64], ukulele: [67, 60, 64, 69] };
  const PAIRS = {
    guitar: [['D', 'A'], ['A', 'E'], ['D', 'E'], ['Am', 'E'], ['C', 'G'], ['G', 'D'], ['Em', 'C'], ['C', 'F'], ['Am', 'Dm'], ['E', 'B7']],
    ukulele: [['C', 'Am'], ['C', 'F'], ['F', 'G'], ['C', 'G7'], ['Am', 'Dm'], ['G', 'Em'], ['A', 'D'], ['D', 'A7']],
  };
  const LOOPS = {
    guitar: [['G', 'C', 'D'], ['C', 'Am', 'F', 'G'], ['G', 'D', 'Em', 'C'], ['Am', 'F', 'C', 'G'], ['A', 'D', 'E'], ['D', 'A', 'Bm', 'G'], ['Em', 'C', 'G', 'D']],
    ukulele: [['C', 'G', 'Am', 'F'], ['C', 'Am', 'F', 'G'], ['F', 'C', 'G'], ['G', 'Em', 'C', 'D'], ['A', 'D', 'E7']],
  };
  const fam = (ctx) => { try { const I = window.IntervalInstruments && window.IntervalInstruments.current(); if (I) return I.family === 'ukulele' ? 'ukulele' : 'guitar'; } catch (e) {} return Ut(ctx).strings === 4 ? 'ukulele' : 'guitar'; };
  /** A grip with everything worked out: notes, fingers, roots, degrees. */
  function chord(name, family) {
    const g = gripOf(name, family);
    if (!g) return null;
    const { frets, fingers } = g, open = g.open, { root, q } = parseName(name);
    const iv = QUAL[q] || QUAL[''];
    const notes = frets.map((f, s) => (f < 0 ? null : { s, f, finger: fingers[s], midi: open[s] + f, deg: mod(open[s] + f - root, 12) })).filter(Boolean);
    const DEG = { 0: 'R', 1: '♭9', 2: '9', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♯5', 9: '6', 10: '♭7', 11: '7' };
    for (const n of notes) { n.label = DEG[n.deg] || '?'; n.root = n.deg === 0; }
    const fretted = notes.filter((n) => n.f > 0).map((n) => n.f);
    const lo = fretted.length ? Math.min(...fretted) : 1, hi = fretted.length ? Math.max(...fretted) : 1;
    const base = hi <= 4 ? 1 : lo;
    return { name, family, frets, fingers, notes, root, iv, base, span: Math.max(4, hi - base + 1), strings: open.length, open, midis: notes.map((n) => n.midi) };
  }
  /** Which hand moves between two grips, finger by finger. */
  function changes(a, b) {
    const at = (c, fg) => c.notes.filter((n) => n.finger === fg && n.f > 0).map((n) => ({ s: n.s, f: n.f }));
    const out = [];
    for (const fg of [1, 2, 3, 4]) {
      const A = at(a, fg), B = at(b, fg);
      if (!A.length && !B.length) continue;
      const k = (L) => L.map((p) => `${p.s}:${p.f}`).sort().join(' ');
      let kind;
      if (!B.length) kind = 'lift';
      else if (!A.length) kind = 'land';
      else if (k(A) === k(B)) kind = 'stay';
      else if (A[0].f === B[0].f && A.every((p) => p.f === A[0].f) && B.every((p) => p.f === A[0].f) && (A.every((p) => B.some((q) => q.s === p.s)) || B.every((p) => A.some((q) => q.s === p.s)))) kind = 'stay';
      else if (A.map((p) => p.s).sort().join() === B.map((p) => p.s).sort().join()) kind = 'slide';
      else kind = 'move';
      out.push({ finger: fg, kind, A, B });
    }
    return out;
  }
  const STR_NAME = { guitar: ['low E', 'A', 'D', 'G', 'B', 'high E'], ukulele: ['G', 'C', 'E', 'A'] };
  function dynStrName(famName, s) {
    try {
      const ctx = st.api && st.api.context.get();
      const I = ctx ? Ut(ctx) : null;
      if (I && Array.isArray(I.openSpellings) && I.openSpellings[s]) {
        const names = I.openSpellings.map((sp) => F(sp));
        const nm = names[s], dup = names.filter((x) => x === nm).length > 1;
        if (dup && s === 0) return `low ${nm}`;
        if (dup && s === names.length - 1) return `high ${nm}`;
        return nm;
      }
    } catch (e) {}
    return (STR_NAME[famName] && STR_NAME[famName][s]) || `string ${s + 1}`;
  }
  const strList = (fam, ss) => { const n = [...new Set(ss)].sort((x, y) => x - y).map((s) => dynStrName(fam, s)); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0]; };
  const and = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0]);
  /** The change, said plainly, one step per kind of movement, in the order you'd think about them. */
  function sayChange(a, b) {
    const ch = changes(a, b), fam = a.family, lines = [];
    const by = (k) => ch.filter((c) => c.kind === k);
    const stay = by('stay'), slide = by('slide'), move = by('move'), lift = by('lift'), land = by('land');
    const sname = (s) => dynStrName(fam, s);
    const fl = (xs) => `${xs.length > 1 ? 'Fingers' : 'Finger'} ${and(xs.map((c) => c.finger))}`;
    // a block change: every moving finger shifts by the same strings and frets
    const shifts = move.map((c) => (c.A.length === 1 && c.B.length === 1 ? `${c.B[0].s - c.A[0].s}:${c.B[0].f - c.A[0].f}` : null));
    const block = move.length >= 2 && shifts.every((x) => x && x === shifts[0]);
    if (stay.length) lines.push({ kind: 'stay', fingers: stay.map((c) => c.finger), text: `${fl(stay)} ${stay.length > 1 ? 'stay' : 'stays'} down. ${stay.length > 1 ? 'They’re' : 'It’s'} your anchor: pivot around ${stay.length > 1 ? 'them' : 'it'}.` });
    for (const c of stay) {
      const add = c.B.filter((p) => !c.A.some((q) => q.s === p.s)).map((p) => p.s), drop = c.A.filter((p) => !c.B.some((q) => q.s === p.s)).map((p) => p.s);
      const extra = add.length ? `flattens to cover the ${strList(fam, add)} string${add.length > 1 ? 's' : ''} as well` : drop.length ? `rolls up onto its tip and lets the ${strList(fam, drop)} string${drop.length > 1 ? 's' : ''} go` : '';
      if (!extra) continue;
      if (stay.length === 1) lines[lines.length - 1].text = `Finger ${c.finger} stays down and ${extra}. It’s your anchor: pivot around it.`;
      else lines.push({ kind: 'stay', fingers: [c.finger], text: `Finger ${c.finger} ${extra}.` });
    }
    for (const c of slide) lines.push({ kind: 'slide', fingers: [c.finger], text: `Finger ${c.finger} slides along the ${strList(fam, c.A.map((p) => p.s))} string${c.A.length > 1 ? 's' : ''}, fret ${c.A[0].f} to ${c.B[0].f}. Keep it touching the string.` });
    if (move.length) {
      if (block) { const d = +shifts[0].split(':')[0]; lines.push({ kind: 'move', fingers: move.map((c) => c.finger), text: `${fl(move)} keep their shape and move ${Math.abs(d) === 1 ? 'one string' : `${Math.abs(d)} strings`} ${d > 0 ? 'toward the floor' : 'toward the ceiling'}. Move them as one block.` }); }
      else if (move.length === 1) { const c = move[0]; lines.push({ kind: 'move', fingers: [c.finger], text: `Finger ${c.finger} moves from the ${sname(c.A[0].s)} string to the ${sname(c.B[0].s)}${c.A[0].f !== c.B[0].f ? `, fret ${c.B[0].f}` : ''}. Aim it on the way, so it lands on the beat.` }); }
      else lines.push({ kind: 'move', fingers: move.map((c) => c.finger), text: `${fl(move)} move to new strings: ${move.map((c) => `${c.finger} to the ${sname(c.B[0].s)}`).join(', ')}. Lift them together, make the shape in the air, land them together.` });
    }
    if (lift.length) lines.push({ kind: 'lift', fingers: lift.map((c) => c.finger), text: `${fl(lift)} ${lift.length > 1 ? 'come' : 'comes'} off.` });
    if (land.length) lines.push({ kind: 'land', fingers: land.map((c) => c.finger), text: `${fl(land)} ${land.length > 1 ? 'join' : 'joins'} in.` });
    const lowA = Math.min(...a.notes.map((n) => n.s)), lowB = Math.min(...b.notes.map((n) => n.s));
    if (lowA !== lowB) lines.push({ kind: 'strum', fingers: [], text: `Strum from the ${sname(lowB)} string now, not the ${sname(lowA)}.` });
    return { list: ch, lines, block };
  }
  function keyChords(ctx) {
    let sc = ctx.scale;
    let key = fe(ctx.tonic, sc);
    if (key.size !== 7) {
      sc = /minor|blues/i.test(String(sc || '')) ? 'minor' : 'major';
      key = fe(ctx.tonic, sc);
    }
    if (key.size !== 7) return [];
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], out = [];
    for (let i = 0; i < 7; i++) {
      const r = key.notes[i], t = key.notes[(i + 2) % 7], f = key.notes[(i + 4) % 7];
      const a = mod(t.pc - r.pc, 12), b = mod(f.pc - r.pc, 12);
      const q = a === 4 && b === 7 ? '' : a === 3 && b === 7 ? 'm' : null;
      if (q === null) continue;
      const nm = F(r.sp, { ascii: true }) + q;
      out.push({ i, name: nm.replace('♯', '#').replace('♭', 'b'), roman: q ? ROMAN[i].toLowerCase() : ROMAN[i] });
    }
    return out;
  }

  // ============================================================ chord box
  /** A chord box in the app's own style.
   *  ghost: another chord's dots shown faintly · from: the chord you are coming from (pins the fingers that stay,
   *  marks the ones that move) · rows: force a fret count so two boxes line up. Strings carry data-s for lighting. */
  let pxLampN = 0;
  function chordBox(c, { w = 150, ghost = null, from = null, rows: forceRows = 0, title = true, degrees = true, cls = '' } = {}) {
    const n = c.strings, rows = Math.max(forceRows, c.span, ghost ? ghost.span : 0, 4), base = Math.min(c.base, ghost ? ghost.base : 99);
    const padX = 18, top = title ? 46 : 26, gw = w - padX * 2, cell = gw / (n - 1), fh = Math.min(34, cell * 1.18), gh = fh * rows;
    const H = top + gh + (degrees ? 30 : 12);
    const isLeft = (() => { try { return st.api && st.api.context.get().hand === 'left'; } catch { return false; } })();
    const x = (s) => padX + (isLeft ? n - 1 - s : s) * cell, y = (f) => top + (f - base + 0.5) * fh, r = Math.min(cell, fh) * 0.38;
    const g = S('svg', { viewBox: `0 0 ${w} ${H}`, class: `px-box ${cls}`, role: 'img', 'aria-label': `${pretty(c.name)} chord: ${c.frets.map((f) => (f < 0 ? 'x' : f)).join(' ')}` });
    if (title) g.append(S('text', { x: w / 2, y: 22, class: 'px-box-name', 'text-anchor': 'middle' }, pretty(c.name)));
    for (let s = 0; s < n; s++) g.append(S('line', { x1: x(s), x2: x(s), y1: top, y2: top + gh, class: `px-box-str${c.frets[s] < 0 ? ' is-mute' : ''}`, 'data-s': s }));
    for (let i = 0; i <= rows; i++) g.append(S('line', { x1: padX, x2: padX + gw, y1: top + i * fh, y2: top + i * fh, class: i === 0 && base === 1 ? 'px-box-nut' : 'px-box-fret' }));
    if (base > 1) g.append(S('text', { x: padX + gw + 8, y: top + fh * 0.62, class: 'px-box-fr' }, `${base}fr`));
    // light lives under the ink: one lamp pool per sounding string, at its dot or its open-string mark
    const lampId = 'px-lamp-' + (++pxLampN), defs = S('defs');
    defs.innerHTML = `<radialGradient id="${lampId}"><stop offset="0" class="px-pool-s" stop-opacity="1.0"/><stop offset="0.125" class="px-pool-s" stop-opacity="0.879"/><stop offset="0.25" class="px-pool-s" stop-opacity="0.625"/><stop offset="0.375" class="px-pool-s" stop-opacity="0.393"/><stop offset="0.5" class="px-pool-s" stop-opacity="0.233"/><stop offset="0.625" class="px-pool-s" stop-opacity="0.131"/><stop offset="0.75" class="px-pool-s" stop-opacity="0.067"/><stop offset="0.875" class="px-pool-s" stop-opacity="0.027"/><stop offset="1" class="px-pool-s" stop-opacity="0"/></radialGradient>`;
    const halos = S('g', { class: 'px-halos', 'aria-hidden': 'true' });
    g.append(defs, halos);
    c.frets.forEach((f, s) => {
      if (f < 0) return;
      const cy = f === 0 ? top - 12 : y(f);
      halos.append(S('circle', { cx: x(s), cy, r: (f === 0 ? r * 0.62 : r) * 4.2, class: 'px-halo', fill: `url(#${lampId})`, 'data-s': s }));
    });
    c.frets.forEach((f, s) => { if (f <= 0) g.append(S('text', { x: x(s), y: top - 8, class: `px-box-xo${f < 0 ? ' is-x' : ''}`, 'text-anchor': 'middle', 'data-s': s }, f < 0 ? '×' : '○')); });
    if (ghost) for (const p of ghost.notes) if (p.f > 0 && !c.notes.some((q) => q.s === p.s && q.f === p.f)) g.append(S('circle', { cx: x(p.s), cy: y(p.f), r: Math.min(cell, fh) * 0.36, class: 'px-ghost' }));
    const byFinger = {};
    for (const p of c.notes) if (p.f > 0 && p.finger) (byFinger[p.finger] = byFinger[p.finger] || []).push(p);
    for (const ps of Object.values(byFinger)) if (ps.length > 1 && ps.every((p) => p.f === ps[0].f)) {
      const xs = ps.map((p) => x(p.s)), x0 = Math.min(...xs), x1 = Math.max(...xs), rr = Math.min(cell, fh) * 0.34;
      g.append(S('rect', { x: x0 - rr, y: y(ps[0].f) - rr, width: x1 - x0 + 2 * rr, height: 2 * rr, rx: rr, class: 'px-barre' }));
    }
    const kinds = from ? Object.fromEntries(changes(from, c).map((k) => [k.finger, k.kind])) : {};
    for (const p of c.notes) if (p.f > 0) {
      const kind = from && p.finger ? kinds[p.finger] : null;
      const d = dot(p, x(p.s), y(p.f), r, kind === 'stay' ? 'stay' : kind ? 'move' : null);
      g.append(d);
    }
    if (degrees) c.notes.forEach((p) => g.append(S('text', { x: x(p.s), y: top + gh + 20, class: `px-box-deg${p.root ? ' is-root' : ''}`, 'text-anchor': 'middle' }, p.label)));
    return g;
  }
  function dot(p, cx, cy, r, role = null) {
    const gg = S('g', { class: `px-dot${p.root ? ' is-root' : ''}${role ? ` is-${role}` : ''}`, transform: `translate(${cx.toFixed(1)},${cy.toFixed(1)})`, 'data-s': p.s });
    if (role === 'stay') gg.append(S('circle', { r: r + 4.2, class: 'px-dot-pin' }));
    if (role === 'move') gg.append(S('circle', { r: r + 4.2, class: 'px-dot-ready' }));
    gg.append(p.root ? S('rect', { x: -r * 0.92, y: -r * 0.92, width: r * 1.84, height: r * 1.84, rx: r * 0.22, transform: 'rotate(45)', class: 'px-dot-bg' }) : S('circle', { r, class: 'px-dot-bg' }));
    if (p.finger) gg.append(S('text', { y: r * 0.36, 'text-anchor': 'middle', class: 'px-dot-t' }, p.finger));
    return gg;
  }
  /** The app's own chord chart (window.FWChart), built from our grip so fingerings match Prepare. The lighting
   *  layer discovers figure.fw-chart and lights it with the neck's light. Guitar only; null when unavailable. */
  const TONE = { 0: 'R', 1: '♭9', 2: '2', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♯5', 9: '6', 10: '♭7', 11: '7' };
  function appChart(c, { rows: forceRows = 0, from = null, caption = true } = {}) {
    const FW = window.FWChart;
    if (!FW || !FW.svg || c.family !== 'guitar') return null;
    const frets = c.frets.map((f) => (f < 0 ? null : f)), fingers = c.fingers.slice();
    const ones = frets.map((f, s) => (fingers[s] === 1 && f > 0 ? s : -1)).filter((s) => s >= 0);
    const barre = ones.length >= 2 && ones.every((s) => frets[s] === frets[ones[0]]) ? { fret: frets[ones[0]], from: Math.min(...ones), to: Math.max(...ones) } : null;
    const played = frets.filter((x) => x !== null && x > 0), hi = played.length ? Math.max(...played) : 0, lo = played.length ? Math.min(...played) : 0;
    const base = hi <= 4 ? 1 : lo, rows = Math.max(4, forceRows, hi - base + 1);
    const midis = frets.map((x, s) => (x === null ? null : c.open[s] + x));
    const tones = midis.map((m) => (m === null ? null : TONE[mod(m - c.root, 12)]));
    const v = { frets, fingers, barre, base, rows, midis, tones };
    let markup;
    try { markup = FW.svg(v, {}); } catch { return null; }
    const fig = document.createElement('figure');
    fig.className = 'fw-chart px-fc';
    fig.dataset.sym = c.name;
    fig.dataset.midis = midis.map((m) => (m === null ? '' : m)).join(',');
    fig.dataset.pcs = midis.filter((m) => m !== null).map((m) => mod(m, 12)).join(',');
    fig.setAttribute('role', 'img');
    fig.setAttribute('aria-label', `${pretty(c.name)} chord chart, low to high strings: ${frets.map((f) => (f === null ? 'x' : f)).join(' ')}`);
    const nm = pretty(c.name).replace(/([♭♯])/g, '<span class="fw-c-acc">$1</span>');
    fig.innerHTML = (caption ? `<figcaption><b>${nm}</b></figcaption>` : '') + markup;
    if (from) {
      // anchors ringed; moving fingers get a ring that shows on the last beat before the change
      const svg = fig.querySelector('svg'), kinds = Object.fromEntries(changes(from, c).map((k) => [k.finger, k.kind]));
      const seen = new Set();
      c.notes.forEach((p) => {
        if (p.f <= 0 || !p.finger || !kinds[p.finger]) return;
        const k = kinds[p.finger] === 'stay' ? 'pin' : 'ready', key = `${p.finger}:${p.f}`;
        if (barre && p.finger === 1 && p.f === barre.fret) { if (seen.has(key)) return; seen.add(key); }
        const stop = svg.querySelector(`.fw-c-dot[data-s="${p.s}"]`);
        if (!stop) return;
        const ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('transform', stop.parentNode.getAttribute('transform'));
        ring.setAttribute('r', +stop.dataset.radius + 2.5);
        ring.setAttribute('class', `px-fc-ring is-${k}${p.root ? ' is-root' : ''}`);
        svg.appendChild(ring);
      });
    }
    return fig;
  }
  /** Light a chord box the way a played chord lights the neck: a lamp under each sounding note lays its pool on the
   *  paper (and on the strings it reaches), then decays; the string itself only shivers. The marks never change
   *  colour; light is added, not painted on (light rule v1). */
  function strike(svg, { soft = false, gap = 0.018 } = {}) {
    if (!svg || reduced()) return;
    const els = [...svg.querySelectorAll('.px-halo, .px-box-str:not(.is-mute)')];
    for (const e of els) { e.classList.remove('is-lit', 'is-soft'); e.style.animationDelay = `${Math.round(+e.getAttribute('data-s') * gap * 1000)}ms`; }
    void svg.getBoundingClientRect();
    for (const e of els) { e.classList.add('is-lit'); if (soft) e.classList.add('is-soft'); }
  }
  /** The change chart: one chord chart in the app's own drawing language (and lit by its light), holding
   *  where you are and where you're going. Anchors are ringed; dashed rings mark where moving fingers land;
   *  a thin line says how they get there. play() lifts the moving fingers together, carries them, and lands
   *  them together, then the chord sounds and lights. */
  function changeChart(a, b, { onLand } = {}) {
    const X0 = 15, SX = 14, Y0 = 24, FH = 17, R = 6.1, n = a.strings;
    const hiOf = (c) => Math.max(0, ...c.frets.filter((f) => f > 0)), loOf = (c) => Math.min(99, ...c.frets.filter((f) => f > 0));
    const hi = Math.max(hiOf(a), hiOf(b)), lo = Math.min(loOf(a), loOf(b));
    const base = hi <= 4 ? 1 : lo, rows = Math.max(4, hi - base + 1);
    const W = X0 * 2 + SX * (n - 1), H = Y0 + rows * FH + 22;
    const isLeft = (() => { try { return st.api && st.api.context.get().hand === 'left'; } catch { return false; } })();
    const sx = (s) => X0 + (isLeft ? n - 1 - s : s) * SX, fy = (f) => Y0 + (f - base + 0.5) * FH;
    const xL = X0, xR = X0 + (n - 1) * SX;
    const el = (tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) if (v != null) e.setAttribute(k, v); return e; };
    const dia = (cx, cy, side, cls, extra = {}) => {
      const h = side / 2, r = side * 0.17, c = Math.SQRT1_2, P = (x, y) => `${(cx + (x - y) * c).toFixed(2)},${(cy + (x + y) * c).toFixed(2)}`, q = r.toFixed(2);
      return el('path', { class: cls, d: `M${P(-h + r, -h)}L${P(h - r, -h)}A${q},${q} 0 0 1 ${P(h, -h + r)}L${P(h, h - r)}A${q},${q} 0 0 1 ${P(h - r, h)}L${P(-h + r, h)}A${q},${q} 0 0 1 ${P(-h, h - r)}L${P(-h, -h + r)}A${q},${q} 0 0 1 ${P(-h + r, -h)}Z`, ...extra });
    };
    const fig = document.createElement('figure');
    fig.className = 'fw-chart px-cc';
    const cap = document.createElement('figcaption');
    cap.innerHTML = '<b class="px-cc-from"></b><span class="px-cc-arrow" aria-hidden="true">→</span><b class="px-cc-to"></b>';
    const svg = el('svg', { class: 'fw-chart-svg', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    for (let i = 0; i <= rows; i++) svg.append(el('line', { class: 'fw-c-fret', x1: xL, x2: xR, y1: Y0 + i * FH, y2: Y0 + i * FH }));
    for (let s = 0; s < n; s++) svg.append(el('line', { class: 'fw-c-str', style: `stroke-width:${(1.5 - s * 0.14).toFixed(2)}`, x1: sx(s), x2: sx(s), y1: Y0, y2: Y0 + rows * FH }));
    if (base === 1) svg.append(el('rect', { class: 'fw-c-nut', x: xL - 0.8, y: Y0 - 3.6, width: SX * (n - 1) + 1.6, height: 3.6, rx: 1 }));
    else { const t = el('text', { class: 'fw-c-pos', x: xL - 7, y: fy(base) + 3.2, 'text-anchor': 'end' }); t.textContent = base; svg.append(t); }
    const L = {}; for (const k of ['top', 'ghosts', 'paths', 'fingers', 'tones']) { L[k] = el('g', { class: `px-cc-${k}` }); svg.append(L[k]); }
    const defs = el('defs'); defs.innerHTML = '<marker id="px-cc-head" viewBox="0 0 6 6" refX="4.6" refY="3" markerWidth="5.2" markerHeight="5.2" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.6 0.8 L4.8 3 L0.6 5.2" class="px-cc-headp"/></marker>';
    svg.prepend(defs);
    fig.append(cap, svg);
    // one group per finger, so a finger is one object that travels
    const G = {};
    for (const fg of [1, 2, 3, 4]) if (a.notes.some((p) => p.finger === fg && p.f > 0) || b.notes.some((p) => p.finger === fg && p.f > 0)) { G[fg] = el('g', { class: 'px-cc-f' }); L.fingers.append(G[fg]); }
    const at = (c, fg) => c.notes.filter((p) => p.finger === fg && p.f > 0);
    const kinds = (from, to) => Object.fromEntries(changes(from, to).map((k) => [k.finger, k.kind]));
    let side = 'A', busy = false;
    const draw = (which) => {
      const from = which === 'A' ? a : b, to = which === 'A' ? b : a, K = kinds(from, to);
      fig.dataset.midis = from.frets.map((f, s) => (f < 0 ? '' : from.open[s] + f)).join(',');
      fig.dataset.sym = from.name;
      cap.querySelector('.px-cc-from').textContent = pretty(from.name);
      cap.querySelector('.px-cc-to').textContent = pretty(to.name);
      fig.setAttribute('aria-label', `${pretty(from.name)} to ${pretty(to.name)}. ${sayChange(from, to).lines.map((q) => q.text).join(' ')}`);
      // open and muted strings, for the chord you are holding
      L.top.replaceChildren();
      from.frets.forEach((f, s) => {
        const y = Y0 - 10.5, root = f === 0 && from.notes.some((p) => p.s === s && p.root);
        if (f < 0) L.top.append(el('path', { class: 'fw-c-mute', d: `M${sx(s) - 3} ${y - 3}l6 6m0 -6l-6 6` }));
        else if (f === 0) L.top.append(root ? dia(sx(s), y, 7.4, 'fw-c-open is-root', { 'data-s': s }) : el('circle', { class: 'fw-c-open', 'data-s': s, cx: sx(s), cy: y, r: 3.7 }));
      });
      // fingers: drawn around their own origin, placed by transform
      for (const [fg, g] of Object.entries(G)) {
        const ps = at(from, +fg);
        g.replaceChildren();
        g.setAttribute('class', `px-cc-f k-${K[fg] || 'none'}${ps.length ? '' : ' is-gone'}`);
        if (!ps.length) continue;
        const o = ps.reduce((m, p) => (p.s < m.s ? p : m), ps[0]);
        g.setAttribute('transform', `translate(${sx(o.s)} ${fy(o.f)})`);
        g.dataset.x = sx(o.s); g.dataset.y = fy(o.f);
        const span = ps.filter((p) => p.f === o.f);
        if (span.length > 1) {
          const xs = span.map((p) => sx(p.s) - sx(o.s)), xMin = Math.min(...xs), xMax = Math.max(...xs), bh = R * 1.62;
          g.append(el('rect', { class: 'fw-c-barre', x: xMin - R, y: -bh / 2, width: xMax - xMin + R * 2, height: bh, rx: bh / 2 }));
          span.forEach((p) => { if (p !== o && !p.root) g.append(el('circle', { class: 'fw-c-dot is-under', 'data-s': p.s, cx: sx(p.s) - sx(o.s), cy: 0, r: R })); });
        }
        if (K[fg] === 'stay') g.append(el('circle', { class: 'px-cc-pin', r: R + 2.3 }));
        for (const p of ps) {
          if (span.length > 1 && p !== o && !p.root && p.f === o.f) continue;
          const dx = sx(p.s) - sx(o.s), dy = fy(p.f) - fy(o.f);
          g.append(p.root ? dia(dx, dy, R * 2 * 0.886 * 1.13, 'fw-c-dot is-root', { 'data-s': p.s }) : el('circle', { class: 'fw-c-dot', 'data-s': p.s, cx: dx, cy: dy, r: R }));
          const t = el('text', { class: `fw-c-fg${p.root ? ' is-root' : ''}`, x: dx, y: dy + 3.1, 'text-anchor': 'middle' }); t.textContent = fg; g.append(t);
        }
      }
      // where the moving fingers land, and how they get there
      L.ghosts.replaceChildren(); L.paths.replaceChildren();
      for (const [fg, k] of Object.entries(K)) {
        if (k === 'stay') {
          const A = at(from, +fg), B = at(to, +fg);
          if (B.length > 1 && B.some((p) => !A.some((q) => q.s === p.s))) { const xs = B.map((p) => sx(p.s)), xMin = Math.min(...xs), xMax = Math.max(...xs), bh = R * 1.62; L.ghosts.append(el('rect', { class: 'px-cc-ghost', x: xMin - R, y: fy(B[0].f) - bh / 2, width: xMax - xMin + 2 * R, height: bh, rx: bh / 2 })); }
          continue;
        }
        if (k !== 'move' && k !== 'slide' && k !== 'land') continue;
        const dest = at(to, +fg); if (!dest.length) continue;
        const od = dest.reduce((m, p) => (p.s < m.s ? p : m), dest[0]);
        const isBarre = dest.length > 1 && dest.every((p) => p.f === od.f);
        if (isBarre) { const xs = dest.map((p) => sx(p.s)), xMin = Math.min(...xs), xMax = Math.max(...xs), bh = R * 1.62; L.ghosts.append(el('rect', { class: 'px-cc-ghost', x: xMin - R, y: fy(od.f) - bh / 2, width: xMax - xMin + 2 * R, height: bh, rx: bh / 2 })); }
        else for (const p of dest) L.ghosts.append(el('circle', { class: 'px-cc-ghost', cx: sx(p.s), cy: fy(p.f), r: R + 0.3 }));
        const t = el('text', { class: 'px-cc-gnum', x: sx(od.s), y: fy(od.f) + 3.1, 'text-anchor': 'middle' }); t.textContent = fg; L.ghosts.append(t);
      }
      // degrees under the strings
      L.tones.replaceChildren();
      from.frets.forEach((f, s) => {
        if (f < 0) return;
        const m = from.open[s] + f, t = TONE[mod(m - from.root, 12)];
        const e = el('text', { class: `fw-c-tone${t === 'R' ? ' is-root' : ''}`, x: sx(s), y: Y0 + rows * FH + 14, 'text-anchor': 'middle' }); e.textContent = t; L.tones.append(e);
      });
    };
    draw('A');
    return {
      el: fig,
      get side() { return side; },
      get from() { return side === 'A' ? a : b; },
      get to() { return side === 'A' ? b : a; },
      /** Lift, carry, land: moving fingers leave together and arrive together; anchors never lift. */
      play() {
        if (busy) return Promise.resolve(side);
        busy = true;
        const old = {}; for (const [fg, g] of Object.entries(G)) old[fg] = g.classList.contains('is-gone') ? null : { x: +g.dataset.x, y: +g.dataset.y };
        const K = kinds(side === 'A' ? a : b, side === 'A' ? b : a);
        side = side === 'A' ? 'B' : 'A';
        draw(side);
        const still = reduced(), T = still ? 0 : 520;
        fig.classList.add('is-moving');
        if (!still) for (const [fg, g] of Object.entries(G)) {
          const o = old[fg], k = K[fg];
          if (k === 'stay' || !o || g.classList.contains('is-gone')) { if (k === 'land') g.animate([{ opacity: 0, transform: `${g.getAttribute('transform').replace(/translate\(([^ ]+) ([^)]+)\)/, 'translate($1px, $2px)')} scale(1.25)` }, { opacity: 1 }], { duration: 260, delay: 300, easing: 'ease-out', fill: 'backwards' }); continue; }
          const nx = +g.dataset.x, ny = +g.dataset.y;
          // CSS transform on an SVG element replaces its attribute for the animation, so give the whole path in px
          g.animate([
            { transform: `translate(${o.x}px, ${o.y}px) scale(1)`, offset: 0 },
            { transform: `translate(${o.x}px, ${o.y - 1.5}px) scale(1.16)`, offset: 0.2 },
            { transform: `translate(${nx}px, ${ny - 1.5}px) scale(1.16)`, offset: 0.78 },
            { transform: `translate(${nx}px, ${ny}px) scale(1)`, offset: 1 },
          ], { duration: T, easing: 'cubic-bezier(.45,0,.25,1)' });
          g.classList.add('is-lifted'); setTimeout(() => g.classList.remove('is-lifted'), T * 0.85);
        }
        L.ghosts.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: still ? 0 : T * 0.9, fill: 'backwards' });
        L.paths.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: still ? 0 : T * 0.9, fill: 'backwards' });
        return new Promise((res) => setTimeout(() => {
          fig.classList.remove('is-moving');
          svg.classList.toggle('is-landed');
          // the light re-measures from the class change, then the landed chord sounds and lights together
          requestAnimationFrame(() => requestAnimationFrame(() => { busy = false; onLand && onLand(side === 'A' ? a : b, fig); res(side); }));
        }, T));
      },
    };
  }
  // ============================================================ sound and the clock
  const Clock = { // audio-lean v1
    own: null, mode: null,
    band() {
      try {
        const B = window.IntervalBand, c = B && B.transport && B.transport.ctx;
        return B && c && c.state === 'running' ? B : null;
      } catch { return null; }
    },
    ctx() { return this.mode === 'band' && this.band() ? this.band().transport.ctx : this.own; },
    /** Call inside the gesture that starts something. */
    unlock() {
      try { window.IntervalBand && window.IntervalBand.unlock(); } catch {}
      try { h.api.audio.unlock(); } catch {}
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.own && AC) {
        // audio-lean v1: the band's context when there is one (one audio stream, one clock)
        let bc = null; try { const B = window.IntervalBand; bc = B && B.transport && B.transport.ctx; } catch {}
        if (bc) this.own = bc; else try { this.own = window.IntervalQuality ? window.IntervalQuality.newContext(AC) : new AC({ latencyHint: 'interactive' }); } catch { this.own = new AC(); }
        const comp = this.own.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 3;
        this.out = this.own.createGain(); this.out.gain.value = 0.7; this.out.connect(comp).connect(this.own.destination);
      }
      if (this.own && this.own.state !== 'running') try { this.own.resume(); } catch {}
    },
    async ready(active = () => true) {
      for (let i = 0; i < 45; i++) {
        if (!active()) return null;
        const B = this.band();
        if (B) { let ok = false; try { ok = B.drum('click', 0.05, 0.0001); } catch {} if (ok) { this.mode = 'band'; calibMove(); return 'band'; } }
        await sleep(60);
      }
      if (!active()) return null;
      this.mode = this.own ? 'own' : null;
      return this.mode;
    },
    now() { const c = this.ctx(); return c ? c.currentTime : 0; },
    /** The audio-clock time that was reaching your ears at performance time `perf` (ms). */
    heard(perf = performance.now()) {
      const c = this.ctx();
      if (!c) return 0;
      try {
        const ts = c.getOutputTimestamp && c.getOutputTimestamp();
        if (ts && ts.performanceTime > 0 && Math.abs(ts.contextTime - c.currentTime) < 1) return ts.contextTime + (perf - ts.performanceTime) / 1000;
      } catch {}
      return c.currentTime - (c.outputLatency || c.baseLatency || 0) - (performance.now() - perf) / 1000;
    },
    delay(T) { return Math.max(0, T - this.now() - 0.03); },
    // rhythm engine v1 (one clock): on the band's context a sound goes on the frame of its time T exactly (drumAt,
    // noteAt). Before, each went in `delay(T)` from now through the live margin: 24 ms ahead of the time the drill
    // graded against (the margin is 6 ms, delay() kept 30), give or take a render block.
    exact() { const B = this.band(); return B && B.drumAt ? B : null; },
    tick(T, accent = false, vel = 0.8) {
      if (this.mode === 'band') { try { const B = this.exact(); if (B ? B.drum(accent ? 'accent' : 'click', 0, vel, T) : this.band().drum(accent ? 'accent' : 'click', this.delay(T), vel)) return; } catch {} }
      this.synth(T, accent ? 1760 : 1180, 0.05, vel * 0.5, 'sine');
    },
    hit(name, T, vel = 0.8) {
      if (this.mode === 'band') { try { const B = this.exact(); if (B ? B.drum(name, 0, vel, T) : this.band().drum(name, this.delay(T), vel)) return; } catch {} }
      this.noise(T, name, vel);
    },
    pluck(midi, T, vel = 0.7, dur = 1.2, str = null, active) {
      if (this.mode === 'band') {
        const put = () => { const B = this.exact(); return B ? B.note(midi, 0, { vel, dur, str, at: T }) : this.band().note(midi, Math.max(0, this.delay(T)), { vel, dur, str }); };
        try { if (put()) return; } catch {}
        // audio-rule v1: the recorded guitar is getting ready: try again shortly rather than play a synthesized note
        let tries = 0; const again = () => { if (active && !active()) return; let ok = false; try { ok = put(); } catch {} if (!ok && ++tries < 20) setTimeout(again, 50); };
        setTimeout(again, 50); return;
      }
      this.synth(T, 440 * Math.pow(2, (midi - 69) / 12), dur, vel * 0.35, 'triangle'); // only when the band engine cannot run at all
    },
    strum(midis, T, { vel = 0.6, gap = 0.018, down = true, strings = null, active } = {}) {
      // the hand v1: the band's guitarist's hand strums it when the recorded guitar is ready
      if (this.mode === 'band' && midis.length > 1) { try { const B = this.band(), X = this.exact(); if (B && B.strum && (X ? B.strum(midis, 0, { vel, down, roll: gap, strings, at: T }) : B.strum(midis, Math.max(0, this.delay(T)), { vel, down, roll: gap, strings }))) return; } catch {} }
      const m = strings ? [...midis] : [...midis].sort((x, y) => (down ? x - y : y - x));
      if (strings && !down) m.reverse();
      m.forEach((n, i) => this.pluck(n, T + i * gap, vel * (1 - i * 0.04), 1.2, strings ? (down ? strings[i] : strings[strings.length - 1 - i]) : null, active));
    },
    /** Conv 10 U2: percussive palm-muted ukulele dead-note "chunk" backbeat. */
    chunk(midis, T, { vel = 0.74 } = {}) {
      if (this.mode === 'band') { try { const B = this.band(), X = this.exact(); if (B && B.chunk && (X ? B.chunk(midis, 0, { vel, at: T }) : B.chunk(midis, Math.max(0, this.delay(T)), { vel }))) return; } catch {} }
      this.noise(T, 'rim', vel * 0.65);
    },
    ownT(T) { const c = this.own; return this.mode === 'band' && this.band() ? c.currentTime + Math.max(0, T - this.now()) : T; },
    synth(T, freq, dur, vel, type) {
      const c = this.own; if (!c) return;
      T = this.ownT(T);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vel, T + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, T + dur);
      o.connect(g).connect(this.out); o.start(T); o.stop(T + dur + 0.05);
    },
    noise(T, name, vel) {
      const c = this.own; if (!c) return;
      T = this.ownT(T);
      if (!this.nbuf) { this.nbuf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate); const d = this.nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.nbuf; f.type = name === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = name === 'rim' ? 2400 : name === 'hat' ? 7000 : name === 'snare' ? 1800 : 140; f.Q.value = name === 'rim' ? 5 : 0.8;
      const d = name === 'kick' ? 0.25 : name === 'hat' ? 0.04 : name === 'rim' ? 0.05 : 0.15;
      g.gain.setValueAtTime(vel * 0.8, T); g.gain.exponentialRampToValueAtTime(0.0008, T + d);
      s.connect(f).connect(g).connect(this.out); s.start(T); s.stop(T + d + 0.02);
    },
    /** A pad press: sound immediately, no scheduling. */
    tap(vel = 0.75) {
      if (this.mode === 'band') { try { if (this.band().hit('X', vel)) return; } catch {} }
      this.noise(this.now() + 0.005, 'rim', vel);
    },
  };

  /** rhythm engine v1: a delay measured before the one clock heard every click 24 ms (the old margin, 30 ms less the
   *  live margin) ahead of its time, so it came out that much smaller than the device's. Moved once, marked `clk`. */
  function calibMove() {
    if (!Clock.exact()) return;
    let m = 0.024; try { const F = window.IntervalFeel; if (F && F.liveMargin) m = Math.max(0, 0.03 - F.liveMargin()); } catch {}
    let moved = false;
    for (const k of ['calib', 'calibMic']) { const c = mem[k]; if (c && !c.clk) { c.offset = +(c.offset + m).toFixed(4); c.clk = 1; moved = true; } }
    if (moved) save();
  }
  /** A lookahead scheduler on the audio clock. step(i) returns the time of beat i+1 and schedules beat i's sounds.
   *  practice-chords v1: if the audio clock stops (the phone paused the page's sound), onStall() says so once. */
  function Beats({ start, onBeat, onStall }) {
    let next = start, i = 0, alive = true, lastNow = -1, lastMove = performance.now(), told = false;
    const run = () => {
      if (!alive) return;
      const n = Clock.now(), p = performance.now();
      if (n !== lastNow) { lastNow = n; lastMove = p; if (told) { told = false; onStall && onStall(false); } }
      else if (!told && p - lastMove > 700) { told = true; onStall && onStall(true); }
      const until = n + 0.14; while (next < until) { const T = next; next = onBeat(i, T); i++; }
    };
    const timer = setInterval(run, 20);
    run();
    return { stop() { alive = false; clearInterval(timer); if (told) onStall && onStall(false); } };
  }
  /** practice-chords v1: when the phone has paused the sound, a key to wake it (a tap is what a browser needs). */
  function stalled(on) {
    const host = st.view && st.view.querySelector('.px-pulse, .px-omc, .px-time');
    let b = st.view && st.view.querySelector('.px-wake');
    if (!on) { if (b) b.remove(); return; }
    if (!host || b) return;
    b = l('button', { type: 'button', class: 'iv-btn px-wake', 'data-k': 'px-wake', onclick: () => { Clock.unlock(); try { const c = Clock.ctx(); c && c.resume && c.resume(); } catch {} } },
      Be('play'), l('span', { class: 'iv-btn-t' }, 'The phone paused the sound. Tap to wake it.'));
    host.prepend(b);
  }
  /** practice-chords v1: keep the screen awake through a drill, where the browser allows it. */
  let wakeLock = null;
  async function keepAwake() {
    try { if (navigator.wakeLock && !wakeLock && document.visibilityState === 'visible') { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch { wakeLock = null; }
  }
  function letSleep() { try { if (wakeLock) wakeLock.release(); } catch {} wakeLock = null; }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st.run) keepAwake(); });

  // ============================================================ shared page bits
  const st = { view: null, api: h.api, id: null, run: null, raf: 0, cleanup: [] };
  function stopAll(fromDock) {
    letSleep(); // practice-chords v1
    if (st.run) { const r = st.run; st.run = null; try { r.stop(); } catch {} }
    cancelAnimationFrame(st.raf); st.raf = 0;
    if (!fromDock && st.adopted) { st.quiet = true; try { if (st.api.audio.isExternal()) st.api.audio.stopAll(); } catch {} st.quiet = false; }
    st.adopted = false;
  }
  function adopt(label, extra = {}) {
    try {
      st.api.audio.adopt({ owner: 'Practice', label, beats: 4, beat: -1, place: 'practice', href: location.hash, ...extra }, () => { if (st.quiet) return; stopAll(true); if (st.view && st.view.isConnected) rerender(); });
      st.adopted = true;
    } catch {}
  }
  const dockBeat = (beat, label) => { try { st.api.audio.update({ beat, ...(label != null ? { label } : {}) }); } catch {} };
  let rerender = () => {};
  function frame(fn) { const loop = () => { if (!st.run) return; fn(); st.raf = requestAnimationFrame(loop); }; cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(loop); }
  function head(kicker, title, lede) {
    return l('header', { class: 'iv-pr-head px-head' },
      W({ k: 'pr-back', label: 'Practice', icon: 'back', kind: 'is-quiet is-small', href: '#/practice' }),
      l('div', { class: 'iv-pr-title' }, l('span', { class: 'iv-kicker' }, kicker), l('h2', { class: 'iv-h' }, title)),
      lede ? l('p', { class: 'px-lede' }, lede) : null);
  }
  function stepper(k, value, unit, onStep, { min = 30, max = 220, step = 4 } = {}) {
    return l('div', { class: 'iv-stepper px-stepper', role: 'group', 'aria-label': unit },
      W({ k: `${k}-slower`, title: 'Slower', icon: 'prev', kind: 'is-quiet', disabled: value <= min, onClick: () => onStep(clamp(value - step, min, max)) }),
      l('span', { class: 'px-step-v' }, l('b', null, value), ` ${unit}`),
      W({ k: `${k}-faster`, title: 'Faster', icon: 'next', kind: 'is-quiet', disabled: value >= max, onClick: () => onStep(clamp(value + step, min, max)) }));
  }
  function goKey(k, playing, onClick, label = 'Start') {
    return l('button', { type: 'button', class: `iv-btn is-primary px-go${playing ? ' is-on' : ''}`, 'data-k': k, onclick: onClick },
      Be(playing ? 'close' : 'jam'), l('span', { class: 'iv-btn-t' }, playing ? 'Stop' : label));
  }
  // the app's beat meter (the same one the dock uses), with plain dots only if it isn't there
  // trust 2 A2: a metre's own grouping when the caller has it (7/8 as 2 + 2 + 3, as Jam's dock shows it)
  const pips = (n, cls = '', g = null) => {
    if (window.IVBeat) { const b = window.IVBeat.bar(g && g.length ? g : window.IVBeat.groups(n, 4), `px-beatbar ${cls}`); b.el.__set = b.set; return b.el; }
    return l('div', { class: `px-pips ${cls}`, 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => l('span', { class: 'px-pip', 'data-i': i })));
  };
  const lightPips = (el, i) => { if (!el) return; if (el.__set) return el.__set(i); [...el.children].forEach((p, j) => p.classList.toggle('is-on', j === i)); };

  // ============================================================ CHANGES
  const CH = { mode: 'prep', bpc: 2, order: 'order', guide: false, picking: false, custom: [] }; // practice-chords v1
  // lesson v1 (1 Dec 2026): a lesson shows this drill's own stages on its own chords (pxLesson; readtools.js's
  // [[tool changes]]): What stays, or Strum along with a count-in, without the chooser, the options or the grips.
  // CH.lesson holds the lesson's chords and settings while it does; the drill's own (CH.was) come back the moment
  // Practice routes here again, and nothing a lesson does changes the set, tempo, strum or grips you practise with.
  function curSet(ctx) {
    const f = fam(ctx);
    if (CH.lesson && CH.lesson.set.every((n) => gripOf(n, f))) return CH.lesson.set;
    return ownSet(ctx);
  }
  function ownSet(ctx) {
    const f = fam(ctx);
    mem.sets = mem.sets || {};
    if (CH.loopSet && CH.loopSet.every((n) => gripOf(n, f))) return CH.loopSet;
    let s = mem.sets[f];
    if (!s || !s.every((n) => gripOf(n, f))) s = PAIRS[f][0];
    return s;
  }
  const setKey = (f, s) => `${f}:${s.join('-')}`;
  function chRec(ctx) { const f = fam(ctx), k = setKey(f, curSet(ctx)); mem.ch = mem.ch || {}; return (mem.ch[k] = mem.ch[k] || { omc: [], tempo: null, best: null }); }

  function renderChanges() {
    const ctx = st.api.context.get(), f = fam(ctx), set = curSet(ctx), chords = set.map((n) => chord(n, f));
    if (mem.optFinger !== false && chords.length >= 2 && chords.every(Boolean) && window.IntervalChords && window.IntervalChords.optimizeFingering) {
      try {
        const opt = window.IntervalChords.optimizeFingering(chords, { loop: true });
        chords.forEach((c, i) => {
          if (!opt[i] || !opt[i].fingers) return;
          c.fingers = opt[i].fingers.slice();
          for (const n of c.notes) n.finger = c.fingers[n.s];
          c.opt = opt[i].opt;
        });
      } catch (e) {}
    }
    const rec = chRec(ctx);
    const view = st.view;
    const tabs = Ne({ k: 'px-ch-mode', label: 'Way to practice', value: CH.mode, size: 'px-tabs', options: [{ value: 'prep', label: 'Prepare' }, { value: 'pulse', label: 'Strum along' }, { value: 'omc', label: 'One minute' }], onChange: (v) => { stopAll(); CH.mode = v; renderChanges(); } });
    const picker = CH.picking ? setPicker(ctx, f) : null;
    let body;
    if (CH.mode === 'grip') body = gripView(ctx, chords);
    else if (CH.mode === 'prep') body = prepView(chords);
    else if (CH.mode === 'pulse') body = pulseView(ctx, chords, rec);
    else body = omcView(ctx, chords, rec);
    // practice-chords v1: each chord in the set opens its page in the chord book (every grip, the notes, what to read)
    const sep = () => l('span', { class: 'px-setsep', 'aria-hidden': 'true' }, set.length === 2 ? '⇄' : '→');
    const names = set.map((n, i) => {
      const href = bookHref(n), nm = pretty(n).replace(/([♭♯])/g, '<span class="px-acc">$1</span>');
      return [i ? sep() : null, href ? l('a', { class: 'px-setchord', href, 'data-k': `px-book-${i}`, title: `${pretty(n)} in the chord book`, html: nm }) : l('span', { class: 'px-setchord', html: nm })];
    });
    const best = rec.omc && rec.omc.length ? Math.max(...rec.omc.map((x) => x.n)) : null;
    view.classList.toggle('px-hide-next', !!CH.hide && CH.mode === 'pulse');
    if (CH.lesson) {
      be(view, body, ctx.capo ? l('p', { class: 'iv-note' }, `Capo ${ctx.capo}: the shapes keep their names; the sound moves up ${ctx.capo} fret${ctx.capo > 1 ? 's' : ''}.`) : null);
      return;
    }
    be(view,
      head('With your guitar · Changes', 'Chord changes', null),
      l('div', { class: 'px-setbar' },
        l('div', { class: 'px-setname' },
          l('span', { class: 'iv-kicker' }, set.length === 2 ? 'Pair' : 'Loop', best != null ? l('span', { class: 'px-setbest' }, ` · best minute ${best}`) : rec.best ? l('span', { class: 'px-setbest' }, ` · clean at ${rec.best} bpm`) : null),
          l('strong', { class: 'px-setnames' }, names)),
        W({ k: 'px-pick', label: CH.picking ? 'Done' : 'Choose chords', icon: CH.picking ? 'check' : 'key', kind: 'is-quiet is-small', onClick: () => { CH.picking = !CH.picking; renderChanges(); } })),
      picker,
      tabs,
      body,
      ctx.capo ? l('p', { class: 'iv-note' }, `Capo ${ctx.capo}: the shapes keep their names; the sound moves up ${ctx.capo} fret${ctx.capo > 1 ? 's' : ''}.`) : null,
      !window.IntervalChords && ctx.tuning && !/standard|ukuleleHighG|ukuleleLowG/.test(ctx.tuning) ? l('p', { class: 'iv-note' }, 'These shapes are for standard tuning.') : null);
  }
  // lesson v1: a lesson's card takes the drill (its view, its chords, its settings), keeping the drill's own to give back
  function claimLesson(view, L) {
    if (!CH.lesson) CH.was = { mode: CH.mode, bpc: CH.bpc, tempo: CH.tempo, hide: CH.hide, loopSet: CH.loopSet, picking: CH.picking, pi: CH.pi };
    if (st.view !== view) stopAll();
    CH.lesson = L; Object.assign(CH, L.ch);
    st.view = view; st.id = 'play.changes'; rerender = renderChanges;
    view.classList.add('px-on');
  }
  function leaveLesson() {
    if (!CH.lesson) return;
    stopAll();
    Object.assign(CH, CH.was || {});
    CH.lesson = null; CH.was = null;
  }
  function useSet(ctx, f, s) { stopAll(); mem.sets = mem.sets || {}; mem.sets[f] = s; save(); CH.picking = false; CH.custom = []; CH.pi = 0; CH.pulsePlayed = false; CH.prepDone = false; renderChanges(); }
  /** What you've done with a set, in a few characters: last minute, else the cleanest tempo. */
  // a seventh's numeral says its seventh: Imaj7, ii7, V7, viiø7 (half-diminished), vii°7
  const roman7 = (rn, c) => { const q = (c.q && c.q.id) || ''; const base = rn.replace('°', ''); return q === 'm7b5' ? `${base}ø7` : q === 'dim7' ? `${base}°7` : q === 'maj7' || q === 'mmaj7' ? `${base}${q === 'mmaj7' ? '(maj7)' : 'maj7'}` : `${rn}7`; };
  const setNote = (f, s) => { const r = (mem.ch || {})[setKey(f, s)]; if (!r) return null; const o = r.omc && r.omc.length ? r.omc[r.omc.length - 1].n : null; return o != null ? `${o}/min` : r.best ? `${r.best} bpm` : null; };
  // practice-chords v1: the chooser draws on the chord book. Type any chord, or tap one from your key or the book's
  // common chords, to build a set of two to four; the ready-made pairs and loops stay underneath.
  function setPicker(ctx, f) {
    const B = BOOK(), cur = curSet(ctx);
    const kc = keyChords(ctx).filter((c) => gripOf(c.name, f));
    const byI = Object.fromEntries(kc.map((c) => [c.i, c]));
    const KP = [[0, 3, 'I–IV'], [0, 4, 'I–V'], [5, 3, 'vi–IV'], [0, 5, 'I–vi'], [1, 4, 'ii–V'], [3, 4, 'IV–V'], [5, 1, 'vi–ii'], [2, 5, 'iii–vi']];
    const keyPairs = KP.filter(([a, b]) => byI[a] && byI[b]).map(([a, b]) => ({ s: [byI[a].name, byI[b].name], tag: `${byI[a].roman}–${byI[b].roman}` }));
    const label = (s) => s.map(pretty).join(s.length === 2 ? ' ⇄ ' : ' → ');
    const chip = (s, tag, grp) => {
      const on = s.join() === cur.join(), done = setNote(f, s);
      return l('button', { type: 'button', class: `px-chip${on ? ' is-on' : ''}`, 'aria-pressed': String(on), 'data-k': `px-set-${grp}-${s.join('-')}`, onclick: () => useSet(ctx, f, s) },
        l('span', null, label(s)), tag || done ? l('small', null, [tag, done].filter(Boolean).join(' · ')) : null);
    };
    const add = (name) => {
      if (!gripOf(name, f)) return false;
      const i = CH.custom.indexOf(name);
      if (i >= 0) CH.custom.splice(i, 1); else { if (CH.custom.length >= 4) CH.custom.shift(); CH.custom.push(name); }
      renderChanges();
      return true;
    };
    const pick = (name, small) => {
      const i = CH.custom.indexOf(name);
      return l('button', { type: 'button', class: `px-chip is-small${i >= 0 ? ' is-on' : ''}`, 'aria-pressed': String(i >= 0), 'data-k': `px-own-${name}`, onclick: () => add(name) },
        l('span', { html: pretty(name).replace(/([♭♯])/g, '<span class="px-acc">$1</span>') }), i >= 0 ? l('small', null, i + 1) : small ? l('small', null, small) : null);
    };
    // type a chord
    const field = l('input', { type: 'search', class: 'px-q', placeholder: 'Type a chord: Am7, F♯m, B♭, Cadd9…', 'aria-label': 'Add a chord by name', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', 'data-k': 'px-q' });
    const hint = l('div', { class: 'px-qhint', role: 'status', 'aria-live': 'polite' });
    const said = () => {
      const t = field.value.trim();
      if (!t) { hint.replaceChildren(); return null; }
      const c = B && B.parse(t);
      if (!c) { hint.replaceChildren(l('span', null, 'Not a chord name yet: a letter, then a type (m, 7, maj7, sus4…).')); return null; }
      if (c.bass) { hint.replaceChildren(l('span', null, `Slash chords aren’t in the drill yet: try ${B.make(c.root, c.q).sym}.`)); return null; }
      if (!gripOf(c.ascii, f)) { hint.replaceChildren(l('span', null, `No grip for ${c.sym} on this instrument.`)); return null; }
      hint.replaceChildren(l('button', { type: 'button', class: 'px-qadd', 'data-k': 'px-qadd', onclick: () => add(c.ascii), html: `Add <b>${c.sym.replace(/([♭♯])/g, '<span class="px-acc">$1</span>')}</b> · ${c.name}` }));
      return c;
    };
    field.addEventListener('input', said);
    field.addEventListener('keydown', (k) => { if (k.key === 'Enter') { const c = said(); if (c) { k.preventDefault(); add(c.ascii); } } });
    // the set you're building
    const mine = CH.custom.length
      ? l('div', { class: 'px-mine' },
          l('div', { class: 'px-chips' }, CH.custom.map((n) => pick(n))),
          l('div', { class: 'iv-row px-mine-acts' },
            W({ k: 'px-own-use', label: CH.custom.length >= 2 ? `Practice ${label(CH.custom)}` : 'Add one more', kind: 'is-primary is-small', disabled: CH.custom.length < 2, onClick: () => useSet(ctx, f, CH.custom.slice()) }),
            W({ k: 'px-own-clear', label: 'Clear', kind: 'is-quiet is-small', onClick: () => { CH.custom = []; renderChanges(); } })))
      : l('p', { class: 'px-note px-mine-empty' }, 'Type a chord or tap chords below, two to four, in the order you’ll play them.');
    // chords to tap: the key in hand, then the ones you'll meet most
    const keyName = fe(ctx.tonic, ctx.scale).name();
    let inKey = [];
    try { const sc = fe(ctx.tonic, ctx.scale); inKey = (B ? B.keyChords(sc) : []).flatMap((k) => [k.triad, k.seventh].filter(Boolean).map((c, j) => ({ name: c.ascii, roman: j ? roman7(k.roman, c) : k.roman }))).filter((c) => gripOf(c.name, f)); } catch (e) { inKey = []; }
    const common = ((B && B.COMMON && B.COMMON[f]) || Object.keys(GRIPS[f] || {})).filter((n) => gripOf(n, f));
    return l('section', { class: 'px-picker' },
      l('div', { class: 'px-pickgroup px-build' },
        l('h3', { class: 'iv-label' }, 'Your own · any chord in the chord book'),
        l('div', { class: 'px-qwrap', role: 'search' }, field, hint),
        mine),
      inKey.length ? l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-label' }, `Chords in ${keyName}`), l('div', { class: 'px-chips is-grid is-stack' }, inKey.map((c) => pick(c.name, c.roman)))) : null,
      l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-label' }, 'Chords you’ll use most'), l('div', { class: 'px-chips is-grid' }, common.map((n) => pick(n)))),
      keyPairs.length ? l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-label' }, `Pairs in ${keyName}`), l('div', { class: 'px-chips' }, keyPairs.map((p) => chip(p.s, p.tag, 'key')))) : null,
      l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-label' }, 'First pairs'), l('div', { class: 'px-chips' }, PAIRS[f].map((s) => chip(s, null, 'pair')))),
      l('div', { class: 'px-pickgroup' }, l('h3', { class: 'iv-label' }, 'Loops of three or four'), l('div', { class: 'px-chips' }, LOOPS[f].map((s) => chip(s, null, 'loop')))),
      l('p', { class: 'px-note' }, 'Every chord here is held the way the chord book holds it first. To use a barre or another shape, pick its grip in Prepare.'));
  }
  // ---- prepare
  function fingerChip(fg, kind) { return l('span', { class: `px-fchip k-${kind}`, 'aria-hidden': 'true' }, fg); }
  // practice v3, Chord changes level 1: pick the chord one string at a time. With the microphone on, each string is
  // heard and checked against its note; without it, you mark each string clean or not, and Hear it plays the target.
  function gripView(ctx, chords) {
    const G = CH.grip || (CH.grip = { ci: 0, marks: {} });
    if (G.ci >= chords.length) G.ci = 0;
    const c = chords[G.ci], strs = c.frets.map((f, s) => (f < 0 ? null : { s, f, midi: c.open[s] + f })).filter(Boolean);
    const key = `${c.name}`, marks = (G.marks[key] = G.marks[key] || {});
    const nameOf = (m) => { const K = fe(ctx.tonic, ctx.scale); return `${F(K.spell(m).sp)}${Math.floor(m / 12) - 1}`; };
    const nextS = strs.find((x) => marks[x.s] == null);
    const done = !nextS, clean = strs.filter((x) => marks[x.s] === true).length;
    if (done && !G.told) { G.told = true; result('play.changes', clean, strs.length, null, marks.self ? 'self' : 'mic'); feel(clean === strs.length ? 'snap' : 'boundary'); }
    if (!done) G.told = false;
    const sname = (s) => { try { return nameOf(c.open[s]).replace(/-?\d+$/, ''); } catch { return ''; } };
    const mic = micLive();
    const I = (window.IntervalInstruments && window.IntervalInstruments.current()) || {}, uke = I.family === 'ukulele' && /^ukulele(High|Low)G$/.test((I.tuning && I.tuning.id) || '');
    const order = I.reentrant ? `string ${c.strings} to string 1` : 'low to high';
    const rows = l('ol', { class: 'px-gc-rows' }, strs.map((x) => {
      const m = marks[x.s], now = nextS && nextS.s === x.s;
      return l('li', { class: `px-gc-row${m === true ? ' is-ok' : m === false ? ' is-miss' : ''}${now ? ' is-now' : ''}` },
        l('span', { class: 'px-gc-s' }, `${c.strings - x.s} · ${sname(x.s)}`),
        l('span', { class: 'px-gc-f' }, x.f ? `fret ${x.f}` : 'open'),
        l('strong', { class: 'px-gc-n' }, nameOf(x.midi)),
        mic ? l('span', { class: 'px-gc-v' }, m === true ? 'rang' : m === false ? (G.heard && G.heard[x.s] != null ? `heard ${nameOf(G.heard[x.s])}` : 'missed') : now ? 'pick it' : '')
          : l('span', { class: 'px-gc-k' },
            W({ k: `px-gc-ok-${x.s}`, label: 'Rang', kind: 'is-small', pressed: m === true, onClick: () => { marks.self = true; marks[x.s] = true; renderChanges(); } }),
            W({ k: `px-gc-no-${x.s}`, label: 'Buzzed', kind: 'is-small is-quiet', pressed: m === false, onClick: () => { marks.self = true; marks[x.s] = false; renderChanges(); } })));
    }));
    G.off && G.off(); G.off = null;
    if (mic) {
      G.off = window.IVListen.on((ev) => {
        if (ev.type !== 'note' || CH.mode !== 'grip' || st.id !== 'play.changes') return;
        const t = strs.find((x) => marks[x.s] == null);
        if (!t) return;
        G.heard = G.heard || {};
        if (ev.midi === t.midi) { marks[t.s] = true; feel('tick', 0.4); }
        else if (Math.abs(ev.midi - t.midi) <= 2) { marks[t.s] = false; G.heard[t.s] = ev.midi; }
        // a uke's G string an octave out: the other tuning (pc-uke-1)
        else if (uke && Math.abs(ev.midi - t.midi) === 12) { marks[t.s] = false; G.heard[t.s] = ev.midi; G.oct = true; }
        else return;
        renderChanges();
      });
    }
    return l('section', { class: 'px-card px-gc' },
      l('div', { class: 'px-gc-top' }, appChart(c, { caption: true }) || chordBox(c, { w: 150 }), rows),
      l('p', { class: 'px-verdictline', 'aria-live': 'polite' }, done && G.oct && uke ? `String 4 rang an octave from this tuning's G. If your ukulele is ${I.tuning && /LowG/.test(I.tuning.id) ? 'high-G' : 'low-G'}, change the tuning in the key chip at the top, then start over.` : done ? (clean === strs.length ? `Every string of ${pretty(c.name)} rang. Now change to it and back without losing that.` : `${clean} of ${strs.length} rang. Press just behind the fret, on your fingertips, and let the next string breathe.`) : mic ? `Pick each string, ${order}, and let it ring.` : `Pick each string, ${order}. Did it ring clean?`),
      l('div', { class: 'iv-row' },
        W({ k: 'px-gc-hear', label: 'Hear it', icon: 'play', kind: 'is-small', onClick: () => { try { st.api.audio.playScore(strs.map((x, i) => ({ midi: x.midi, at: i * 0.5, len: 0.9 })), { tempo: 90, owner: 'Practice', label: pretty(c.name) }); } catch {} } }),
        W({ k: 'px-gc-again', label: done ? 'Again' : 'Start over', icon: 'loop', kind: 'is-small is-quiet', onClick: () => { G.marks[key] = {}; G.told = false; G.heard = {}; G.oct = false; renderChanges(); } }),
        chords.length > 1 ? W({ k: 'px-gc-next', label: `Next: ${pretty(chords[(G.ci + 1) % chords.length].name)}`, icon: 'next', kind: 'is-small is-quiet', onClick: () => { G.ci = (G.ci + 1) % chords.length; G.told = false; renderChanges(); } }) : null));
  }
  function prepView(chords) {
    const pairs = chords.map((c, i) => [c, chords[(i + 1) % chords.length]]).slice(0, chords.length === 2 ? 1 : chords.length);
    CH.pi = Math.min(CH.pi || 0, pairs.length - 1);
    const [a, b] = pairs[CH.pi];
    const capo = st.api.context.get().capo || 0;
    const sound = (c, fig) => {
      Clock.unlock();
      if (!Clock.mode) Clock.mode = Clock.band() ? 'band' : 'own';
      Clock.strum(c.midis.map((m) => m + capo), Clock.now() + 0.02, { vel: 0.55 });
      const lat = (window.IntervalFeel && window.IntervalFeel.lastLatency) || 0;
      setTimeout(() => { try { window.IntervalLight && window.IntervalLight.strumChart(fig, false); } catch {} }, 20 + lat * 1000);
    };
    const steps = l('ol', { class: 'px-steps', 'aria-live': 'polite' });
    const legStay = l('span', { class: 'k-stay' }, l('i'), 'stays down'), legNum = l('i'), legTxt = l('span');
    const legGhost = l('span', { class: 'k-ghost' }, legNum, legTxt);
    const paintSteps = () => {
      const said = sayChange(chart.from, chart.to);
      const stays = said.list.filter((c) => c.kind === 'stay'), moving = said.list.filter((c) => c.kind === 'move' || c.kind === 'slide' || c.kind === 'land');
      legStay.hidden = !stays.length; legGhost.hidden = !moving.length;
      if (moving.length) { legNum.textContent = moving[0].finger; legTxt.textContent = `finger ${moving[0].finger} lands here`; }
      steps.replaceChildren(...said.lines.map((q) => l('li', { class: `k-${q.kind}` },
        l('span', { class: 'px-steps-k' }, q.fingers.length ? q.fingers.map((f) => fingerChip(f, q.kind)) : l('span', { class: `px-fchip k-${q.kind} is-mark` }, q.kind === 'strum' ? '≋' : '·')),
        l('span', { class: 'px-steps-t' }, q.text))));
    };
    const chart = changeChart(a, b, { onLand: (c, fig) => { sound(c, fig); paintSteps(); } });
    paintSteps();
    let looping = null;
    const doneNote = l('p', { class: 'px-verdictline', 'aria-live': 'polite' }, CH.prepDone ? 'Change logged. Move to Strum along when your fingers land together.' : '');
    const go = () => { feel('snap'); chart.play(); };
    const loopBtn = l('button', { type: 'button', class: 'iv-btn px-air', 'data-k': 'px-air', 'aria-pressed': 'false', onclick: (ev) => {
      const btn = ev.currentTarget;
      if (looping) { clearInterval(looping); looping = null; btn.setAttribute('aria-pressed', 'false'); btn.querySelector('.iv-btn-t').textContent = 'Air changes'; return; }
      btn.setAttribute('aria-pressed', 'true'); btn.querySelector('.iv-btn-t').textContent = 'Stop the air changes';
      go(); looping = setInterval(() => { if (!chart.el.isConnected) { clearInterval(looping); return; } go(); }, 2600);
    } }, Be('loop'), l('span', { class: 'iv-btn-t' }, 'Air changes'));
    return l('section', { class: 'px-prep' },
      pairs.length > 1 ? l('div', { class: 'px-chips px-pairnav' }, pairs.map(([x, y], i) => l('button', { type: 'button', class: `px-chip is-small${i === CH.pi ? ' is-on' : ''}`, 'aria-pressed': String(i === CH.pi), 'data-k': `px-pp-${i}`, onclick: () => { CH.pi = i; renderChanges(); } }, `${pretty(x.name)} → ${pretty(y.name)}`))) : null,
      l('div', { class: 'px-prep-grid' },
        l('div', { class: 'px-prep-fig' }, chart.el,
          l('p', { class: 'px-legend' },
            legStay, legGhost)),
        l('div', { class: 'px-prep-side' },
          l('div', { class: 'px-prep-btns' },
            W({ k: 'px-flip', label: 'Make the change', icon: 'carry', kind: 'is-primary', onClick: go }),
            loopBtn,
            CH.lesson ? null : W({ k: 'px-prep-done', label: CH.prepDone ? 'Practiced' : 'I’ve practiced this change', icon: 'check', kind: CH.prepDone ? 'is-quiet' : '', onClick: () => { if (looping) { clearInterval(looping); looping = null; } CH.prepDone = true; result('play.changes', 1, 1); feel('snap'); doneNote.textContent = 'Change logged. Move to Strum along when your fingers land together.'; renderChanges(); } })),
          doneNote,
          steps,
          l('p', { class: 'px-hint' }, 'Air changes: the moving fingers make the next shape just above the strings and land together. Tap the chart to hear the chord you’re holding.'))),
      CH.lesson ? null : gripsView(chords));
  }
  // practice-chords v1: the grip each chord is held with, chosen from the chord book's open grips and barre shapes.
  // The choice carries into Strum along and One minute, and into the next visit.
  function gripsView(chords) {
    const B = BOOK();
    if (!B) return null;
    const seen = new Set();
    const items = chords.filter((c) => (seen.has(c.name) ? false : seen.add(c.name))).map((c, i) => {
      const opts = bookGrips(c.name);
      if (opts.length < 2) return null;
      const now = c.frets.join(), at = Math.max(0, opts.findIndex((x) => x.g.frets.map((f) => (f === null ? -1 : f)).join() === now));
      const set = (j) => {
        const o = opts[(j + opts.length) % opts.length], key = tuningKey();
        mem.grip = mem.grip || {}; mem.grip[key] = mem.grip[key] || {};
        if (o === opts[0]) delete mem.grip[key][c.name]; else mem.grip[key][c.name] = o.g.k;
        save(); renderChanges();
        const b = st.view && st.view.querySelector(`[data-k="px-grip-${i}-${j < at ? 'prev' : 'next'}"]`); b && b.focus({ preventScroll: true });
      };
      const fig = appChart(c, { caption: false }) || chordBox(c, { w: 96, title: false, degrees: false });
      const href = bookHref(c.name);
      return l('div', { class: 'px-grip' },
        l('div', { class: 'px-grip-head' },
          href ? l('a', { class: 'px-grip-name', href, 'data-k': `px-grip-book-${i}`, html: pretty(c.name).replace(/([♭♯])/g, '<span class="px-acc">$1</span>') }) : l('b', { class: 'px-grip-name' }, pretty(c.name)),
          l('span', { class: 'px-grip-n' }, `${at + 1} of ${opts.length}`)),
        l('div', { class: 'px-grip-fig' }, fig),
        l('div', { class: 'px-grip-ctl' },
          W({ k: `px-grip-${i}-prev`, title: `Previous grip for ${pretty(c.name)}`, icon: 'prev', kind: 'is-quiet is-small', onClick: () => set(at - 1) }),
          l('span', { class: 'px-grip-l' }, opts[at].label),
          W({ k: `px-grip-${i}-next`, title: `Next grip for ${pretty(c.name)}`, icon: 'next', kind: 'is-quiet is-small', onClick: () => set(at + 1) })));
    }).filter(Boolean);
    if (!items.length) return null;
    return l('section', { class: 'px-grips', 'aria-labelledby': 'px-grips-h' },
      l('header', { class: 'px-grips-h' },
        l('h3', { class: 'iv-label', id: 'px-grips-h' }, 'Grips'),
        l('span', { class: 'px-note' }, 'From the chord book. Pick the one you’re learning: open, barre, or a shape up the neck.'),
        W({ k: 'px-opt-finger', label: mem.optFinger === false ? 'Flow fingerings: Off' : 'Flow fingerings: On', kind: 'is-quiet is-small', pressed: mem.optFinger !== false, onClick: () => { mem.optFinger = mem.optFinger === false ? true : false; save(); renderChanges(); } })),
      l('div', { class: 'px-grips-row' }, items));
  }
  // ---- strum along (practice-chords v1: preset and custom strum patterns)
  // A pattern is one bar of 4/4 on an eighth (8) or sixteenth (16) grid: '.' a miss (the hand still swings), d/u a
  // strum down or up, D/U accented. The hand is a pendulum, down on the even slots and up on the odd ones, so a
  // pattern never asks the hand to change direction, only whether to touch the strings on the way past.
  const STRUM_PRESETS = [
    { id: 'off', name: 'Click only', blurb: 'No strums from Interval: the click keeps time and you play.' },
    { id: 'change', name: 'On the change', blurb: 'One strum as each chord lands, so you hear whether you got there in time.' },
    { id: 'quarters', name: 'Quarters', grid: 8, cells: 'd.d.d.d.', blurb: 'Down on every beat. Start here: the hand still swings up between strums, it just misses the strings.' },
    { id: 'eighths', name: 'Eighths', grid: 8, cells: 'dudududu', blurb: 'Down on the beat, up on the and. Keep the up-strokes lighter and higher on the strings.' },
    { id: 'backbeat', name: 'Backbeat', grid: 8, cells: 'duDuduDu', blurb: 'Eighths that lean on 2 and 4, where a drummer’s snare would land.' },
    { id: 'faithful', name: 'Old faithful', grid: 8, cells: 'd.du.udu', blurb: 'Down, down-up, up-down-up. Miss the strings on beat 3 but keep the hand moving. Half of pop and folk sits on this.' },
    { id: 'offbeat', name: 'Off-beats', grid: 8, cells: '.u.u.u.u', blurb: 'Only the ands, short and on the way up: the reggae and ska chop.' },
    { id: 'sixteenths', name: 'Sixteenths', grid: 16, cells: 'd.du.ud.d.du.ud.', blurb: 'Four swings a beat, a funk and pop-rock groove. Small, loose movements from the wrist.' },
    { id: 'custom', name: 'Your own', blurb: 'Tap a slot under the beats: strum, then accent, then rest. Down on the beat, up between, always.' },
  ];
  const STRUM_BY = Object.fromEntries(STRUM_PRESETS.map((p) => [p.id, p]));
  const COUNT = { 8: ['1', '&', '2', '&', '3', '&', '4', '&'], 12: ['1', 'trip', 'let', '2', 'trip', 'let', '3', 'trip', 'let', '4', 'trip', 'let'], 16: ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'] };
  const SAY = { '&': 'and', e: 'e', a: 'a', trip: 'trip', let: 'let' };
  // rhythm engine v1 (phase 4) + Conv 10 U2 ukulele stroke vocabulary (chunk, Formby split, triplet/fan, T-I-M-A)
  const GRIDS = () => [8, 12, 16];
  {
    const at = STRUM_PRESETS.findIndex((p) => p.id === 'custom');
    const added = [
      { id: 'shuffle', name: 'Shuffle', grid: 12, cells: 'd.ud.ud.ud.u', blurb: 'Down on the beat, up on the “let”: eighths swung into triplets, the blues and rock-and-roll shuffle. The hand still swings through the “trip”.' },
      { id: 'triplets', name: 'Triplets', grid: 12, cells: 'dudududududu', blurb: 'Three even strokes a beat, down-up-down then up-down-up: the hand never stops. A 12/8 ballad lives here.' },
      { id: 'chunk', name: 'Island chunk', uke: true, grid: 8, cells: 'd.Xu.uXu', blurb: 'The island strum with percussive palm-muted chunks (×) on beats 2 and 4. Mute the strings with the edge of your strumming hand as the fingers brush across.' },
      { id: 'split', name: 'Formby split', uke: true, grid: 8, cells: 'duXuTuXu', blurb: 'George Formby’s syncopated split stroke: down-up, percussive chunk, up, then thumb catch (T), up, chunk, up. Keep the wrist loose and bouncy.' },
      { id: 'fan', name: 'Triplet / fan', uke: true, grid: 12, cells: 'dTuD.udTuD.u', blurb: 'Index-down, thumb-down, index-up rolling triplet fan into a strong downbeat. Count “1-trip-let 2” while the wrist rotates like turning a doorknob.' },
      { id: 'tima', name: 'T-I-M-A pick', uke: true, grid: 8, cells: '43214321', blurb: 'One finger per ukulele string: Thumb on string 4, Index on 3, Middle on 2, Ring on 1. Let every string ring into the next.' },
    ];
    STRUM_PRESETS.splice(at, 0, ...added);
    for (const p of added) STRUM_BY[p.id] = p;
    STRUM_BY.island_chunk = STRUM_BY.chunk;
    STRUM_BY.split_stroke = STRUM_BY.split;
    STRUM_BY.triplet_fan = STRUM_BY.fan;
    STRUM_BY.tima_pick = STRUM_BY.tima;
  }

  const PICK_LABEL = { '4': 'T', '3': 'I', '2': 'M', '1': 'A' };
  const cellGlyph = (c, up) => (c === '.' ? (up ? '↑' : '↓') : /x/i.test(c) ? '×' : /t/i.test(c) ? 'T' : /f/i.test(c) ? '≈' : PICK_LABEL[c] ? PICK_LABEL[c] : /u/i.test(c) ? '↑' : '↓');
  const arrows = (cells) => [...cells].map((c) => (c === '.' ? '·' : /x/i.test(c) ? '×' : /t/i.test(c) ? 'T' : /f/i.test(c) ? '≈' : PICK_LABEL[c] ? PICK_LABEL[c] : /d/i.test(c) ? '↓' : '↑')).join('');
  /** The pattern in use: { id, grid, cells } (grid 0 for Click only and On the change). Earlier choices carry over. */
  function strumNow() {
    let id = CH.lesson ? CH.lesson.strum : mem.strum === 'beat' ? 'quarters' : mem.strum || 'change';
    if (!STRUM_BY[id]) id = 'change';
    id = STRUM_BY[id].id;
    if (id === 'custom') { const c = mem.strumCustom; return c && GRIDS().includes(c.grid) && c.cells.length === c.grid ? { id, grid: c.grid, cells: c.cells } : { id, grid: 8, cells: 'd.du.udu' }; }
    return { id, grid: STRUM_BY[id].grid || 0, cells: STRUM_BY[id].cells || '' };
  }
  /** An up-stroke catches the top strings: the top four of a six-string chord, every string of a smaller one.
   *  Conv 10 U2: keep physical string order on 4-string ukulele so re-entrant high G isn't scrambled by pitch sort. */
  const upNotes = (midis, isUke = false) => { if (isUke || midis.length <= 4) return [...midis]; const s = [...midis].sort((x, y) => x - y); return s.length >= 5 ? s.slice(-4) : s; };
  /** Schedule one strum-lane cell (down, up, accent, chunk, thumb, fan triplet, or T-I-M-A string pick). */
  function playStrokeCell(c, midis, Tk, spb, sub, isUke) {
    if (c === '.') return { hit: false, up: false, acc: false, vel: 0 };
    const strings = isUke && midis.length <= 4 ? midis.map((_, k) => k) : null;
    if (/x/i.test(c)) {
      const acc = c === 'X', vel = acc ? 0.78 : 0.62;
      Clock.chunk(midis, Tk, { vel });
      return { hit: true, up: false, acc, kind: 'chunk', vel };
    }
    if (/t/i.test(c)) {
      const acc = c === 'T', vel = acc ? 0.72 : 0.56;
      Clock.pluck(midis[0], Tk, vel, 0.9, 0);
      return { hit: true, up: false, acc, kind: 'thumb', vel };
    }
    if (/f/i.test(c)) {
      const acc = c === 'F', vel = acc ? 0.66 : 0.52, dt = Math.min(0.055, (spb / sub) * 0.34);
      Clock.strum(midis, Tk, { vel, gap: 0.008, down: true, strings });
      Clock.pluck(midis[0], Tk + dt, vel * 0.86, 0.7, 0);
      Clock.strum(upNotes(midis, isUke), Tk + dt * 2, { vel: vel * 0.78, gap: 0.008, down: false, strings });
      return { hit: true, up: false, acc, kind: 'fan', vel };
    }
    if (PICK_LABEL[c]) {
      const idx = Math.max(0, Math.min(midis.length - 1, midis.length - Number(c)));
      const vel = idx === 0 ? 0.72 : 0.58;
      Clock.pluck(midis[idx], Tk, vel, 1.35, idx);
      return { hit: true, up: false, acc: idx === 0, kind: 'pick', vel };
    }
    const up = /u/i.test(c), acc = c !== c.toLowerCase();
    const vel = up ? (acc ? 0.48 : 0.32) : (acc ? 0.64 : 0.46);
    Clock.strum(up ? upNotes(midis, isUke) : midis, Tk, { vel, gap: Math.min(0.016, (spb / sub) * 0.12), down: !up, strings });
    return { hit: true, up, acc, kind: up ? 'up' : 'down', vel };
  }
  /** One bar of the pattern under the beat rail: an arrow or ukulele stroke symbol per slot, the count under it. */
  function strumLane(P, { edit = false, onEdit = null } = {}) {
    const sub = P.grid / 4;
    const cell = (i) => {
      const c = P.cells[i] || '.', hit = c !== '.', isChunk = /x/i.test(c), isThumb = /t/i.test(c), isFan = /f/i.test(c), isPick = !!PICK_LABEL[c];
      const up = isChunk || isThumb || isFan || isPick ? false : hit ? /u/i.test(c) : i % 2 === 1;
      const acc = hit && !isPick && c !== c.toLowerCase(), cnt = COUNT[P.grid][i];
      const cls = `px-lane-cell${hit ? ' is-hit' : ' is-miss'}${acc ? ' is-acc' : ''}${isChunk ? ' is-chunk' : isThumb ? ' is-thumb' : isFan ? ' is-fan' : isPick ? ' is-pick' : up ? ' is-up' : ' is-down'}${i % sub === 0 ? ' is-beat' : ''}`;
      const kids = [l('span', { class: 'px-lane-a', 'aria-hidden': 'true' }, cellGlyph(c, up)), l('span', { class: 'px-lane-c', 'aria-hidden': 'true' }, cnt)];
      if (!edit) return l('span', { class: cls, 'data-i': i }, kids);
      const where = /\d/.test(cnt) ? `beat ${cnt}` : `the ${SAY[cnt]} of beat ${Math.floor(i / sub) + 1}`;
      const what = isChunk ? 'chunk' : isThumb ? 'thumb' : isFan ? 'fan' : isPick ? `finger ${PICK_LABEL[c]}` : hit ? (acc ? 'accent' : 'strum') : 'rest';
      return l('button', { type: 'button', class: cls, 'data-i': i, 'data-k': `px-sc-${i}`, 'data-haptic': '', 'aria-label': `${up ? 'Up' : 'Down'} on ${where}: ${what}`, onclick: () => onEdit(i) }, kids);
    };
    return l('div', { class: `px-lane g-${P.grid}${edit ? ' is-edit' : ''}`, role: edit ? 'group' : null, 'aria-label': edit ? 'Your strum pattern. Tap a slot: strum, accent, chunk, rest.' : null, 'aria-hidden': edit ? null : 'true' },
      Array.from({ length: 4 }, (_, b) => l('div', { class: 'px-lane-beat' }, Array.from({ length: sub }, (_, k) => cell(b * sub + k)))),
      l('div', { class: 'px-lane-end' }));
  }
  /** Eighths to sixteenths and back, keeping every strum where it falls in the bar. With triplets (rhythm engine v1): an
   *  off-beat eighth becomes the “let” (a straight pattern read as a shuffle), a triplet's “trip” and “let” fold onto the
   *  nearest slot; every stroke takes the direction its slot's hand motion gives it. */
  function regrid(cells, to) {
    const from = cells.length;
    if (from === 12 || to === 12) {
      const out = new Array(to).fill('.');
      [...cells].forEach((c, i) => { if (c === '.') return; const j = Math.min(to - 1, Math.round((i * to) / from)); if (out[j] !== '.') return; const acc = c !== c.toLowerCase(), up = j % 2 === 1; out[j] = up ? (acc ? 'U' : 'u') : (acc ? 'D' : 'd'); });
      return out.join('');
    }
    if (to === 16) return [...cells].map((c) => (c === '.' ? '..' : (c === c.toLowerCase() ? 'd' : 'D') + '.')).join('');
    return Array.from({ length: 8 }, (_, i) => { const c = cells[i * 2]; return c === '.' ? '.' : (i % 2 ? (c === c.toLowerCase() ? 'u' : 'U') : (c === c.toLowerCase() ? 'd' : 'D')); }).join('');
  }
  /** Where each chord falls in a bar, from a known beat: [{ j, ci }] for the beats that start a chord. */
  function barTags(m, bpc) {
    const out = [];
    if (m.pre) { out.push({ j: 4, ci: 0 }); return out; }
    for (let j = 0; j <= 4; j++) {
      const k = m.inC + (j - m.beat);
      if (mod(k, bpc) === 0) out.push({ j, ci: m.ci + Math.floor(k / bpc) });
    }
    return out;
  }
  function pulseView(ctx, chords, rec) {
    const tempo = CH.tempo || rec.tempo || 60;
    CH.tempo = tempo;
    const playing = st.run && st.run.kind === 'pulse';
    const lesson = CH.lesson, host = st.view;
    const rows = Math.max(4, ...chords.map((c) => c.span));
    // two slots that trade places: the next chord's chart is built a whole change ahead, so by the time it is
    // the chord being played its light is ready and the strum lights it on the beat
    const inEl = l('span', { class: 'px-in' }, '');
    const chart = (i, from) => appChart(chords[i], { rows, from: from == null ? null : chords[from] }) || chordBox(chords[i], { w: 170, rows, from: from == null ? null : chords[from] });
    const mk = () => { const e = l('div', { class: 'px-slot' }); e.head = l('div', { class: 'px-slot-head' }); return e; };
    const slots = [mk(), mk()];
    let cur = 0;
    const fill = (slot, i, from) => { slot.chord = i; slot.from = from; slot.replaceChildren(slot.head, chart(i, from)); };
    const roles = (first) => {
      slots.forEach((e, k) => {
        const now = k === cur;
        e.classList.toggle('px-now', now); e.classList.toggle('px-next', !now); e.style.order = now ? 0 : 1;
        e.head.replaceChildren(...[l('span', { class: 'iv-kicker' }, now ? (first ? 'First' : 'Now') : 'Next'), now ? null : inEl].filter(Boolean));
        const f = e.querySelector('figure.fw-chart');
        if (f) { f.classList.toggle('is-now', now && !!playing); f.classList.toggle('is-next', !now); }
      });
    };
    const show = (i, j, { first = false, animate = false } = {}) => {
      const a = slots[cur], b = slots[1 - cur];
      if (a.chord === i && b.chord === j && b.from === i) { roles(first); return; }
      if (b.chord === i && a.isConnected && !first) {
        // the next chord becomes the chord; the old slot goes round to the back with the one after
        const before = slots.map((e) => e.getBoundingClientRect().left);
        cur = 1 - cur;
        fill(slots[1 - cur], j, i);
        roles(false);
        if (animate && !reduced()) {
          const inc = slots[cur], out = slots[1 - cur], dx = before[cur] - inc.getBoundingClientRect().left;
          inc.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
          out.animate([{ transform: 'translateX(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        }
        return;
      }
      fill(a, i, null); fill(b, j, i); roles(first);
    };
    show(0, 1 % chords.length, { first: !playing });
    const nowEl = slots[0], nextEl = slots[1];
    // the beat rail: four beats and the next downbeat, chords tagged where they land, a ball that lands on every click
    const tags = l('div', { class: 'px-rail-tags' }, Array.from({ length: 5 }, () => l('span', { class: 'px-tag' })));
    const cells = l('div', { class: 'px-rail-cells' }, Array.from({ length: 5 }, (_, j) => l('span', { class: `px-cell${j === 4 ? ' is-ghost' : ''}${j === 0 ? ' is-one' : ''}` }, l('b', null, j === 4 ? '1' : j + 1))));
    const setBeat = (beat) => [...cells.children].forEach((c, j) => { if (j === 4) return; c.classList.toggle('is-now', j === beat); c.classList.toggle('is-past', beat >= 0 && j < beat); });
    // the strum lane sits under the beats it belongs to; Your own is written right there
    const laneHost = l('div', { class: 'px-lanehost' });
    const rail = l('div', { class: 'px-rail' }, l('div', { 'aria-hidden': 'true' }, tags, cells), laneHost);
    const paintTags = (list, nowJ = 0) => {
      const firstFuture = list.find((t) => t.j > nowJ);
      [...tags.children].forEach((el, j) => {
        const t = list.find((q) => q.j === j);
        el.textContent = t ? pretty(chords[t.c].name) : '';
        el.className = `px-tag${t ? ' has' : ''}${t && j < nowJ ? ' is-past' : ''}${t && j === nowJ ? ' is-now' : ''}${t && t === firstFuture ? ' is-next' : ''}`;
      });
    };
    const stat = l('p', { class: 'px-statline' }, rec.best ? `Cleanest so far: ${rec.best} bpm, changing every ${rec.bestBpc || 2} beat${(rec.bestBpc || 2) > 1 ? 's' : ''}.` : 'Start slow enough that every change rings.');
    // the strum chooser: presets as keys, a line about the one chosen, and for Your own the grid and a clear
    const strumBox = l('div', { class: 'px-strum' });
    const paintStrum = () => {
      const P = strumNow(), pre = STRUM_BY[P.id], isUke = fam(ctx) === 'ukulele';
      const visiblePresets = STRUM_PRESETS.filter((q) => !q.uke || isUke || q.id === P.id);
      const chips = l('div', { class: 'px-strum-keys', role: 'radiogroup', 'aria-label': 'Strum pattern' }, visiblePresets.map((q) => {
        const on = q.id === P.id, cellsOf = q.id === 'custom' ? (mem.strumCustom && mem.strumCustom.cells) || '' : q.cells || '';
        return l('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: `px-chip is-small px-strum-key${on ? ' is-on' : ''}`, 'data-k': `px-strum-${q.id}`,
          onclick: () => { if (q.id === P.id) return; if (q.id === 'custom' && !mem.strumCustom && P.grid) mem.strumCustom = { grid: P.grid, cells: P.cells }; mem.strum = q.id; save(); paintStrum(); } },
          l('span', null, q.name), cellsOf ? l('small', { class: `px-strum-arrows${cellsOf.length > 8 ? ' is-16' : ''}` }, arrows(cellsOf)) : null);
      }));
      const edit = P.id === 'custom';
      const onEdit = (i) => {
        const c = P.cells.split(''), x = c[i], up = i % 2 === 1;
        c[i] = x === '.' ? (up ? 'u' : 'd') : (x === 'd' || x === 'u') ? x.toUpperCase() : (isUke && !up && (x === 'D' || x === 'U')) ? 'X' : '.';
        mem.strumCustom = { grid: P.grid, cells: c.join('') }; save(); paintStrum();
        const b = st.view && st.view.querySelector(`[data-k="px-sc-${i}"]`); b && b.focus({ preventScroll: true });
      };
      laneHost.replaceChildren(...(P.grid ? [strumLane(P, { edit, onEdit })] : []));
      const tools = edit ? l('div', { class: 'px-strum-tools' },
        Ne({ k: 'px-sgrid', label: 'Grid', value: P.grid, size: 'is-small', options: GRIDS().map((g) => ({ value: g, label: g === 8 ? 'Eighths' : g === 12 ? 'Triplets' : 'Sixteenths' })), onChange: (v) => { mem.strumCustom = { grid: v, cells: regrid(P.cells, v) }; save(); paintStrum(); } }),
        W({ k: 'px-sclear', label: 'Clear', kind: 'is-quiet is-small', onClick: () => { mem.strumCustom = { grid: P.grid, cells: '.'.repeat(P.grid) }; save(); paintStrum(); } }),
        W({ k: 'px-sfill', label: P.grid === 12 ? 'Shuffle' : 'All eighths', kind: 'is-quiet is-small', onClick: () => { mem.strumCustom = { grid: P.grid, cells: P.grid === 8 ? 'dudududu' : P.grid === 12 ? 'd.ud.ud.ud.u' : 'd.d.d.d.d.d.d.d.' }; save(); paintStrum(); } })) : null;
      strumBox.replaceChildren(...[chips, l('p', { class: 'px-strum-blurb' }, pre.blurb), tools].filter(Boolean));
      if (CH.ui) CH.ui.grid = P.grid;
    };
    CH.ui = { show, slots, get now() { return slots[cur]; }, get next() { return slots[1 - cur]; }, inEl, tags, cells, setBeat, paintTags, stat, chords, laneHost, grid: 0 };
    paintStrum();
    // resting state: the first bar, as it will play
    if (!playing) {
      const seqA = (k) => (k % chords.length);
      paintTags([0, 1, 2, 3, 4].filter((j) => j % CH.bpc === 0).map((j) => ({ j, c: seqA(j / CH.bpc) })), -1);
    }
    const setTempo = (v) => { CH.tempo = v; if (lesson) lesson.ch.tempo = v; else { rec.tempo = v; save(); } const b = host.querySelector('.px-tempo b'); if (b) { b.textContent = v; b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); } try { st.api.audio.update({ tempo: v }); } catch {} };
    const tempoCtl = l('div', { class: 'iv-stepper px-tempo', role: 'group', 'aria-label': 'Tempo' },
      W({ k: 'px-tempo-slower', title: 'Slower', icon: 'prev', kind: 'is-quiet', onClick: () => setTempo(clamp(CH.tempo - 4, 30, 200)) }),
      l('span', { class: 'px-tempo-v' }, l('b', null, tempo), l('small', null, 'bpm')),
      W({ k: 'px-tempo-faster', title: 'Faster', icon: 'next', kind: 'is-quiet', onClick: () => setTempo(clamp(CH.tempo + 4, 30, 200)) }));
    const go = l('button', { type: 'button', class: `iv-btn px-key${playing ? ' is-on' : ' is-primary'}`, 'data-k': 'px-pulse-go', onclick: () => { if (playing) { stopAll(); renderChanges(); } else { if (lesson) claimLesson(host, lesson); startPulse(ctx, chords); } } },
      Be(playing ? 'stop' : 'metronome'), l('span', { class: 'iv-btn-t' }, playing ? 'Stop' : 'Start'));
    const showVerdict = playing || CH.pulsePlayed;
    const verdict = showVerdict ? l('div', { class: 'px-verdict' },
      l('p', { class: 'px-verdict-q' }, 'Were the last few changes clean?'),
      l('div', { class: 'iv-row' },
        W({ k: 'px-clean', label: 'Clean · faster', icon: 'check', kind: 'is-primary is-small', onClick: () => { rec.best = Math.max(rec.best || 0, CH.tempo); rec.bestBpc = CH.bpc; save(); result('play.changes', 1, 1, CH.tempo); setTempo(clamp(CH.tempo + 4, 30, 200)); feel('snap'); stat.textContent = `Cleanest so far: ${rec.best} bpm, changing every ${rec.bestBpc || 2} beat${(rec.bestBpc || 2) > 1 ? 's' : ''}.`; } }),
        W({ k: 'px-finish', label: 'Clean · finish round', icon: 'check', kind: 'is-small', onClick: () => { rec.best = Math.max(rec.best || 0, CH.tempo); rec.bestBpc = CH.bpc; save(); CH.pulsePlayed = false; stopAll(); result('play.changes', 1, 1, CH.tempo); feel('snap'); renderChanges(); } }),
        W({ k: 'px-notyet', label: 'Not yet · slower', icon: 'minus', kind: 'is-small', onClick: () => setTempo(clamp(CH.tempo - 4, 30, 200)) }))) : null;
    const opts = l('div', { class: 'px-opts' },
      l('div', { class: 'px-opt px-opt-strum' }, l('span', { class: 'iv-label' }, 'Strum'), strumBox),
      l('div', { class: 'px-opt' }, l('span', { class: 'iv-label' }, 'Change every'), Ne({ k: 'px-bpc', label: 'Change every', value: CH.bpc, options: [{ value: 4, label: '4 beats' }, { value: 2, label: '2' }, { value: 1, label: '1' }], onChange: (v) => { CH.bpc = v; if (!playing) renderChanges(); else segSet('px-bpc', v); } })),
      chords.length > 2 ? l('div', { class: 'px-opt' }, l('span', { class: 'iv-label' }, 'Order'), Ne({ k: 'px-order', label: 'Order', value: CH.order, options: [{ value: 'order', label: 'In order' }, { value: 'shuffle', label: 'Shuffle' }], onChange: (v) => { CH.order = v; if (!playing) renderChanges(); else segSet('px-order', v); } })) : null);
    return l('section', { class: `px-pulse${playing ? ' is-running' : ''}` },
      l('div', { class: 'px-stage' }, nowEl, nextEl),
      rail,
      l('div', { class: 'px-transport' }, tempoCtl, go),
      stat,
      lesson ? null : verdict, lesson ? null : opts,
      lesson ? null : l('p', { class: 'px-hint' }, 'Land the new chord on the beat its name sits over. The next chord shows its anchors ringed; on the last beat before the change, the fingers that move get a dashed ring. Strum with the arrows: your hand swings down on the beat and up between, touching the strings only where an arrow is dark. Clean three times running? Go 4 bpm faster.'));
  }
  async function startPulse(ctx, chords) {
    stopAll();
    Clock.unlock();
    const run = { kind: 'pulse', stop() { this.beats && this.beats.stop(); } };
    CH.pulsePlayed = true;
    st.run = run;
    renderChanges();
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); renderChanges(); st.api.receipt && st.api.receipt({ text: 'No sound available', detail: 'This browser has no Web Audio.' }); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    keepAwake();
    const capo = ctx.capo || 0;
    const seq = [0];
    const pick = (k) => {
      if (k < 0) return 0;
      while (seq.length <= k) {
        const last = seq[seq.length - 1];
        if (CH.order === 'shuffle' && chords.length > 2) { let n; do n = Math.floor(Math.random() * chords.length); while (n === last); seq.push(n); } else seq.push((last + 1) % chords.length);
      }
      return seq[k];
    };
    // marks: one per beat (the rail, the charts); hits: one per strum slot (the lane and the light)
    const marks = [], hits = [], S0 = { ci: -1, inC: 0 };
    adopt(`Changes · ${chords.map((c) => pretty(c.name)).join(' ')}`, { tempo: CH.tempo, ...(CH.lesson ? CH.lesson.dock : {}) });
    run.beats = Beats({ start: Clock.now() + 0.15, onStall: stalled, onBeat: (i, T) => {
      const beat = i % 4, spb = 60 / CH.tempo;
      if (i < 4) {
        Clock.tick(T, i === 0, 0.85);
        marks.push({ T, pre: true, beat, ci: 0, inC: 0, idx: pick(0), next: pick(1), until: 4 - i });
      } else {
        if (S0.inC >= CH.bpc) S0.inC = 0;
        const change = S0.inC === 0;
        if (change) S0.ci++;
        const P = strumNow(), idx = pick(S0.ci), midis = chords[idx].midis.map((m) => m + capo);
        // the click steps back when Interval strums, so the strum is what you lock to
        Clock.tick(T, change, P.id === 'off' ? (change ? 0.9 : 0.5) : (change ? 0.7 : 0.36));
        if (P.id === 'change') {
          if (change) { Clock.strum(midis, T, { vel: 0.5 }); hits.push({ T, si: -1, hit: true, idx, vel: 0.75 }); }
        } else if (P.grid) {
          const sub = P.grid / 4, isUke = fam(ctx) === 'ukulele';
          for (let k = 0; k < sub; k++) {
            const si = beat * sub + k, c = P.cells[si] || '.', Tk = T + (k * spb) / sub;
            if (c === '.') { hits.push({ T: Tk, si, grid: P.grid, hit: false }); continue; }
            const res = playStrokeCell(c, midis, Tk, spb, sub, isUke);
            hits.push({ T: Tk, si, grid: P.grid, hit: res.hit, up: res.up, acc: res.acc, idx, vel: res.vel });
          }
        }
        marks.push({ T, beat, ci: S0.ci, inC: S0.inC, idx, next: pick(S0.ci + 1), until: CH.bpc - S0.inC, change });
        S0.inC++;
      }
      if (marks.length > 48) marks.splice(0, marks.length - 48);
      if (hits.length > 96) hits.splice(0, hits.length - 96);
      return T + spb;
    } });
    let shown = null, shownKey = '', boxKey = '', shownHit = null;
    frame(() => {
      const u = CH.ui, t = Clock.heard();
      if (!u.cells.isConnected) { if (CH.lesson && st.view && !st.view.isConnected) stopAll(); return; }
      let m = null;
      for (const x of marks) if (x.T <= t) m = x;
      if (m && m !== shown) {
        shown = m;
        // a new beat has sounded: the chord moves on first, then the light
        const key = `${m.idx}-${m.next}-${!!m.pre}`;
        if (key !== boxKey) { u.show(m.idx, m.next, { first: !!m.pre, animate: boxKey !== '' && !m.pre }); boxKey = key; }
        // the rail and the dock take the beat on the same frame
        u.setBeat(m.beat);
        const tk = `${m.pre ? 'p' : m.ci}-${m.beat}-${CH.bpc}`;
        if (tk !== shownKey) { shownKey = tk; u.paintTags(barTags(m, CH.bpc).map((q) => ({ j: q.j, c: pick(Math.max(0, q.ci)) })), m.pre ? -1 : m.beat); }
        u.next.classList.toggle('is-ready', !m.pre && m.until === 1);
        u.now.classList.remove('is-ready');
        u.inEl.textContent = m.pre ? `on beat 1` : m.until === 1 ? 'next beat' : `in ${m.until} beats`;
        if (!m.pre) u.stat.textContent = `${m.ci} change${m.ci === 1 ? '' : 's'} · ${CH.tempo} bpm`;
        else u.stat.textContent = `Count-in · ${4 - m.beat}`;
        dockBeat(m.beat, pretty(chords[m.idx].name));
      }
      // the strum: the lane shows where the hand is; a strum that sounds lights its chord
      let hx = null;
      for (const x of hits) if (x.T <= t) hx = x;
      if (hx && hx !== shownHit) {
        shownHit = hx;
        const lane = u.laneHost.firstElementChild;
        if (lane) {
          for (const e of lane.querySelectorAll('.is-now')) e.classList.remove('is-now', 'is-sounding');
          const e = hx.grid === u.grid && hx.si >= 0 ? lane.querySelector(`[data-i="${hx.si}"]`) : null;
          if (e) { e.classList.add('is-now'); if (hx.hit) e.classList.add('is-sounding'); }
        }
        if (hx.hit) {
          const fig = u.now.querySelector('figure.fw-chart');
          if (fig) window.dispatchEvent(new CustomEvent('ivl-notes', { detail: { midis: chords[hx.idx].midis, vel: hx.vel, dur: hx.up ? 0.5 : 1.1 } }));
          else strike(u.now.querySelector('.px-box'), { soft: hx.vel < 0.4 });
        }
      }
    });
  }
  // ---- one minute
  function omcView(ctx, chords, rec) {
    const st0 = CH.omc || (CH.omc = { phase: 'idle', n: 0 });
    const timerSvg = S('svg', { viewBox: '0 0 200 200', class: 'px-timer', role: 'timer', 'aria-label': 'One minute' },
      S('circle', { cx: 100, cy: 100, r: 86, class: 'px-timer-track' }),
      S('circle', { cx: 100, cy: 100, r: 86, class: 'px-timer-arc', pathLength: 1000, 'stroke-dasharray': '1000 1000', transform: 'rotate(-90 100 100)' }),
      S('text', { x: 100, y: 112, 'text-anchor': 'middle', class: 'px-timer-n' }, st0.phase === 'count' || st0.phase === 'enter' ? '0' : '60'),
      S('text', { x: 100, y: 140, 'text-anchor': 'middle', class: 'px-timer-u' }, 'seconds'));
    const boxes = l('div', { class: 'px-omc-boxes' }, chords.map((c, i) => [i ? l('span', { class: 'px-swap', 'aria-hidden': 'true' }, chords.length === 2 ? '⇄' : '→') : null, (appChart(c, { caption: true }) || chordBox(c, { w: chords.length > 2 ? 104 : 132, degrees: false }))]));
    const hist = (rec.omc || []).slice(-14);
    let panel;
    if (st0.phase === 'enter') {
      const setN = (v) => { st0.n = clamp(v, 0, 300); const e = st.view.querySelector('.px-n'); e && (e.textContent = st0.n); };
      panel = l('div', { class: 'px-enter' },
        l('p', { class: 'px-verdict-q' }, 'How many clean changes?'),
        l('p', { class: 'px-note' }, 'Count every switch: D to A is one, A to D is the next. Leave out the ones that buzzed.'),
        l('div', { class: 'px-enter-row' },
          W({ k: 'px-m5', label: '−5', kind: 'is-small', onClick: () => setN(st0.n - 5) }),
          W({ k: 'px-m1', title: 'One fewer', icon: 'minus', onClick: () => setN(st0.n - 1) }),
          l('span', { class: 'px-n', 'aria-live': 'polite' }, st0.n),
          W({ k: 'px-p1', title: 'One more', icon: 'plus', onClick: () => setN(st0.n + 1) }),
          W({ k: 'px-p5', label: '+5', kind: 'is-small', onClick: () => setN(st0.n + 5) })),
        l('div', { class: 'iv-row' },
          W({ k: 'px-omc-save', label: 'Save', icon: 'check', kind: 'is-primary', onClick: () => { rec.omc = [...(rec.omc || []), { n: st0.n, at: Date.now() }].slice(-60); save(); st0.phase = 'idle'; feel('snap'); result('play.changes', st0.n, 0, st0.n, 'exposure'); renderChanges(); } }),
          W({ k: 'px-omc-skip', label: 'Don’t save', kind: 'is-quiet', onClick: () => { st0.phase = 'idle'; renderChanges(); } })));
    } else {
      panel = l('div', { class: 'px-gorow' }, goKey('px-omc-go', st0.phase === 'count' || st0.phase === 'run', () => {
        if (st0.phase === 'count' || st0.phase === 'run') { stopAll(); st0.phase = 'idle'; renderChanges(); } else startOmc(st0, timerSvg);
      }, 'Start the minute'));
    }
    return l('section', { class: 'px-card px-omc' },
      boxes,
      l('div', { class: 'px-omc-main' }, timerSvg, panel),
      hist.length ? spark(hist) : null,
      l('p', { class: 'px-hint' }, 'One minute, two chords, as many clean switches as you can. Thirty is a good first goal; around sixty, the change is done and you can retire the pair.'));
  }
  function spark(hist) {
    const w = 300, H = 92, max = Math.max(64, ...hist.map((x) => x.n)), x = (i) => 14 + (i * (w - 28)) / Math.max(1, hist.length - 1), y = (v) => H - 14 - (v / max) * (H - 30);
    const best = Math.max(...hist.map((q) => q.n)), last = hist[hist.length - 1].n;
    return l('figure', { class: 'px-spark' },
      S('svg', { viewBox: `0 0 ${w} ${H}`, role: 'img', 'aria-label': `Last ${hist.length} minutes: ${hist.map((q) => q.n).join(', ')}` },
        [30, 60].map((g) => [S('line', { x1: 10, x2: w - 10, y1: y(g), y2: y(g), class: 'px-spark-g' }), S('text', { x: w - 10, y: y(g) - 4, 'text-anchor': 'end', class: 'px-spark-gt' }, g)]),
        hist.length > 1 ? S('polyline', { points: hist.map((q, i) => `${x(i).toFixed(1)},${y(q.n).toFixed(1)}`).join(' '), class: 'px-spark-l' }) : null,
        hist.map((q, i) => S('circle', { cx: x(i), cy: y(q.n), r: i === hist.length - 1 ? 4.5 : 3, class: `px-spark-d${q.n === best ? ' is-best' : ''}` }))),
      l('figcaption', null, `Last time ${last} · best ${best}`));
  }
  async function startOmc(o, svg) {
    stopAll();
    Clock.unlock();
    const run = { kind: 'omc', stop() { this.beats && this.beats.stop(); } };
    st.run = run;
    o.phase = 'count';
    const btn = st.view.querySelector('[data-k="px-omc-go"]');
    if (btn) { btn.classList.add('is-on'); btn.querySelector('.iv-btn-t').textContent = 'Stop'; }
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    adopt('One-minute changes');
    keepAwake();
    const t0 = Clock.now() + 0.15, beat = 0.75, start = t0 + 3 * beat, end = start + 60;
    run.beats = Beats({ start: t0, onStall: stalled, onBeat: (i, T) => {
      if (i < 3) { Clock.tick(T, false, 0.85); return T + beat; }
      if (i === 3) { Clock.tick(T, true, 0.95); return end; }
      Clock.tick(T, true, 0.95); Clock.tick(T + 0.2, true, 0.95);
      return Infinity;
    } });
    // practice-chords v1: the minute runs on the wall clock. It used to read the audio clock, which stops whenever the
    // phone pauses the page's sound (the screen sleeping, another app taking the audio): the count then froze, and
    // never finished. The clicks still come from the audio clock; the count no longer waits for them.
    const P0 = performance.now() + Math.max(0, start - Clock.heard()) * 1000, P1 = P0 + 60000;
    const arc = svg.querySelector('.px-timer-arc'), num = svg.querySelector('.px-timer-n'), unit = svg.querySelector('.px-timer-u');
    let lastS = -1;
    frame(() => {
      const t = performance.now();
      if (t < P0) { o.phase = 'count'; num.textContent = String(clamp(Math.ceil((P0 - t) / (beat * 1000)), 1, 3)); unit.textContent = 'get ready'; arc.setAttribute('stroke-dasharray', '1000 1000'); return; }
      o.phase = 'run';
      const left = Math.max(0, (P1 - t) / 1000), s = Math.ceil(left);
      arc.setAttribute('stroke-dasharray', `${(left / 60) * 1000} 1000`);
      if (s !== lastS) { lastS = s; num.textContent = String(s); unit.textContent = 'seconds'; svg.classList.toggle('is-last', left < 10); dockBeat(-1, `One minute · ${s} s`); }
      if (left <= 0) { stopAll(); o.phase = 'enter'; o.n = (chRec(st.api.context.get()).omc || []).slice(-1)[0]?.n || 20; feel('boundary'); renderChanges(); }
    });
  }

  // ============================================================ ECHO
  const LEVELS = [
    { id: 'q', name: 'Quarters', grid: 4, cells: [[1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]] },
    { id: 'e', name: 'Eighths', grid: 4, cells: [[1, 0, 0, 0], [1, 0, 1, 0], [1, 0, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]] },
    { id: 's', name: 'Sixteenths', grid: 4, cells: [[1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1], [1, 0, 1, 1], [1, 1, 1, 0], [0, 0, 1, 0]] },
    { id: 'y', name: 'Off-beat', grid: 4, free: true, cells: [[1, 0, 0, 1], [0, 0, 1, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 0, 0], [0, 0, 0, 0]] },
    { id: 't', name: 'Triplets', grid: 3, cells: [[1, 0, 0], [1, 1, 1], [1, 0, 1], [1, 1, 0], [0, 1, 1], [0, 0, 0]] },
  ];
  const EC = { level: null, ear: false, adapt: true };
  function makePattern(lv, prev) {
    for (let tries = 0; tries < 60; tries++) {
      const cells = Array.from({ length: 4 }, () => lv.cells[Math.floor(Math.random() * lv.cells.length)]);
      if (!lv.free) cells[0] = cells[0][0] ? cells[0] : [1, ...cells[0].slice(1)];
      const on = cells.flat();
      const n = on.filter(Boolean).length;
      if (n < 2 || n > 10) continue;
      if (prev && on.join('') === prev.slots.join('')) continue;
      if (lv.id !== 'q' && on.every((v, i) => !v || i % lv.grid === 0)) continue; // make every level use its new idea
      return { grid: lv.grid, slots: on };
    }
    return { grid: lv.grid, slots: lv.grid === 3 ? [1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0] : [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0] };
  }
  const slotName = (i, grid) => {
    const b = Math.floor(i / grid) + 1, s = i % grid;
    if (grid === 3) return s === 0 ? `beat ${b}` : `the ${s === 1 ? 'middle' : 'last'} triplet of ${b}`;
    return s === 0 ? `beat ${b}` : s === 2 ? `the “and” of ${b}` : s === 1 ? `the “e” of ${b}` : `the “a” of ${b}`;
  };
  function judge(pat, bar0, spb, taps) {
    const slot = spb / pat.grid, targets = [];
    pat.slots.forEach((v, i) => { if (v) targets.push({ i, T: bar0 + i * slot }); });
    // a tap belongs to the nearest note within half the gap to its neighbours; 35 ms reads as on, 60 ms as together
    let gap = 4 * spb;
    for (let k = 1; k < targets.length; k++) gap = Math.min(gap, targets[k].T - targets[k - 1].T);
    const win = Math.min(0.5 * gap, 0.15), on = 0.035, close = Math.min(win, 0.06);
    const used = new Set(), res = targets.map((t) => {
      let best = -1, bd = 1e9;
      taps.forEach((x, k) => { if (used.has(k)) return; const d = Math.abs(x - t.T); if (d < bd && d <= win) { bd = d; best = k; } });
      if (best < 0) return { ...t, miss: true };
      used.add(best);
      const err = taps[best] - t.T;
      return { ...t, err, grade: Math.abs(err) <= on ? 'on' : Math.abs(err) <= close ? 'close' : err < 0 ? 'early' : 'late' };
    });
    const extra = taps.filter((_, k) => !used.has(k));
    const miss = res.filter((r) => r.miss), off = res.filter((r) => r.grade === 'early' || r.grade === 'late');
    const ok = !miss.length && !off.length && !extra.length;
    let text;
    if (ok) text = res.every((r) => r.grade === 'on') ? 'Locked in.' : 'Together.';
    else if (!taps.length) text = 'No taps that time. Have another go at it.';
    else if (miss.length && miss.length === res.length) text = 'None of those landed on a note. Tap where you heard the sounds, not the clicks.';
    else if (miss.length) text = `Missed ${slotName(miss[0].i, pat.grid)}${miss.length > 1 ? ` and ${miss.length - 1} more` : ''}.`;
    else if (off.length) { const w = off.reduce((a, b) => (Math.abs(b.err) > Math.abs(a.err) ? b : a)); text = `${w.err < 0 ? 'Rushed' : 'Late on'} ${slotName(w.i, pat.grid)} by ${Math.round(Math.abs(w.err) * 1000)} ms.`; }
    else text = extra.length === 1 ? 'One tap too many.' : `${extra.length} taps too many.`;
    return { ok, res, extra, text, errs: res.filter((r) => !r.miss).map((r) => r.err) };
  }
  /** Two rows on one bar of time: the call above, your echo below, each with its own pattern. */
  function ribbon() {
    const w = 340, H = 140, L = 14, R = w - 10, bw = R - L, x = (frac) => L + frac * bw, Y = [32, 104];
    const svg = S('svg', { viewBox: `0 0 ${w} ${H}`, class: 'px-ribbon', role: 'img', 'aria-label': 'The call, and your echo under it' });
    ['Call', 'You'].forEach((name, r) => {
      const y = Y[r];
      svg.append(S('text', { x: R, y: y - 18, class: 'px-rb-name', 'text-anchor': 'end' }, name));
      svg.append(S('line', { x1: L, x2: R, y1: y, y2: y, class: 'px-rb-base' }));
      for (let b = 0; b <= 4; b++) svg.append(S('line', { x1: x(b / 4), x2: x(b / 4), y1: y - 13, y2: y + 13, class: b % 4 === 0 ? 'px-rb-bar' : 'px-rb-beat' }));
      for (let b = 0; b < 4; b++) svg.append(S('text', { x: x(b / 4) + 4, y: y + 25, class: 'px-rb-num' }, b + 1));
    });
    const call = S('g', { class: 'px-rb-call' }), tgt = S('g', { class: 'px-rb-tgt' }), taps = S('g', { class: 'px-rb-taps' });
    const head = S('line', { x1: L, x2: L, y1: 0, y2: 0, class: 'px-rb-head', style: 'visibility:hidden' });
    svg.append(call, tgt, taps, head);
    const notes = (g, pat, y, hidden, kind) => {
      g.replaceChildren();
      if (!pat) return;
      const N = pat.slots.length, sw = Math.max(8, (bw / N) * (pat.grid === 3 ? 0.55 : 0.62));
      pat.slots.forEach((v, i) => {
        if (!v) return;
        const cx = x(i / N);
        g.append(kind === 'note' ? S('rect', { x: cx - 1, y: y - 9, width: sw, height: 18, rx: 4, class: `px-rb-note${hidden ? ' is-hidden' : ''}` })
          : S('line', { x1: cx, x2: cx, y1: y - 11, y2: y + 11, class: `px-rb-t${hidden ? ' is-hidden' : ''}` }));
      });
    };
    let youBar = null;
    return {
      el: svg,
      call(pat, hidden) { notes(call, pat, Y[0], hidden, 'note'); },
      you(pat, hidden, bar) { youBar = bar; svg.classList.remove('is-old'); taps.replaceChildren(); notes(tgt, pat, Y[1], hidden, 'tick'); },
      old() { svg.classList.add('is-old'); },
      get youBar() { return youBar; },
      head(row, frac) { head.style.visibility = row < 0 ? 'hidden' : 'visible'; if (row < 0) return; const y = Y[row]; head.setAttribute('x1', x(frac)); head.setAttribute('x2', x(frac)); head.setAttribute('y1', y - 17); head.setAttribute('y2', y + 17); },
      tap(frac) { taps.append(S('circle', { cx: x(clamp(frac, -0.03, 1.03)), cy: Y[1], r: 6.5, class: 'px-rb-tap g-raw' })); },
      grade(j, bar) {
        tgt.querySelectorAll('.is-hidden').forEach((e) => e.classList.remove('is-hidden'));
        taps.replaceChildren();
        const N = bar.pat.slots.length, len = 4 * bar.spb;
        for (const r of j.res) {
          if (r.miss) taps.append(S('circle', { cx: x(r.i / N), cy: Y[1], r: 7, class: 'px-rb-tap g-miss' }));
          else taps.append(S('circle', { cx: x(clamp(r.i / N + r.err / len, -0.03, 1.03)), cy: Y[1], r: 6.5, class: `px-rb-tap g-${r.grade}` }));
        }
        for (const t of j.extra) taps.append(S('circle', { cx: x(clamp((t - bar.t) / len, -0.03, 1.03)), cy: Y[1], r: 5.5, class: 'px-rb-tap g-extra' }));
      },
    };
  }
  const segSet = (k, v) => { st.view && st.view.querySelectorAll(`[data-k^="${k}:"]`).forEach((b) => { const on = b.dataset.k === `${k}:${v}`; b.setAttribute('aria-checked', String(on)); b.classList.toggle('is-on', on); }); };
  // practice v3: the pad, the delay line and the microphone are shared by the rhythm drills (echo, time)
  function padEl(on, tuning) {
    return l('button', { type: 'button', class: 'px-pad', 'data-k': 'px-pad', 'aria-label': 'Tap', disabled: !on || null },
      l('span', { class: 'px-pad-t' }, tuning ? 'Tap with the clicks' : 'Tap'), l('span', { class: 'px-pad-k' }, 'or press Space'));
  }
  function hitPad() { const pad = st.ui && st.ui.pad; if (!pad) return; pad.classList.remove('is-hit'); void pad.offsetWidth; pad.classList.add('is-hit'); }
  function bindPad(pad) {
    st.onTap = (ev) => {
      if (!st.run || !st.run.onTap) return;
      if (ev.type === 'keydown') {
        if (ev.repeat || !['Space', 'KeyJ', 'KeyF', 'Enter'].includes(ev.code)) return;
        if (ev.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(ev.target.tagName)) return;
        ev.preventDefault(); ev.stopPropagation();
      }
      st.run.onTap(ev.timeStamp || performance.now());
      Clock.tap(0.7);
      hitPad();
      feel('strike', 0.6);
    };
    pad.addEventListener('pointerdown', (ev) => { ev.preventDefault(); st.onTap(ev); });
    if (!st.keyBound) { st.keyBound = true; addEventListener('keydown', (ev) => { if ((st.id === 'play.echo' || st.id === 'play.time') && st.run && st.onTap && st.view && st.view.isConnected && !st.view.closest('[hidden]')) st.onTap(ev); }, true); }
  }
  /** Does this device's delay still need measuring (for the pad, or for the microphone when it is on)? */
  const needTune = () => (micLive() ? !mem.calibMic : !mem.calib);
  /** The microphone's delay: measured, or a fair guess from the audio context until it is. */
  function micOffset() {
    if (mem.calibMic) return mem.calibMic.offset;
    let c = null; try { c = Clock.ctx(); } catch {}
    return ((c && (c.outputLatency || c.baseLatency)) || 0.02) + 0.04;
  }
  function tuneLine() {
    const mic = micLive(), c = mic ? mem.calibMic : mem.calib;
    return l('p', { class: 'px-tune' }, c ? `${mic ? 'Microphone' : 'Tap'} delay on this device: ${Math.round(c.offset * 1000)} ms. ` : `${mic ? 'Microphone' : 'Tap'} delay not measured yet. `,
      W({ k: 'px-tune', label: c ? 'Measure again' : 'Measure it', kind: 'is-link', onClick: () => startTune(null) }));
  }
  /** practice.js's Listen heard an attack at time t (its audio clock) and level db. The count-in teaches it how loud
   *  the click itself sounds through this microphone; anything not clearly louder than that is the click. */
  function micOnset(t, db) {
    const run = st.run;
    if (!run || !run.onTapAt || !st.view || !st.view.isConnected) return;
    let lt = 0; try { lt = window.IVListen && window.IVListen.now ? window.IVListen.now() : 0; } catch {}
    const tc = lt ? t + (Clock.now() - lt) : t;
    if (run.learn && run.learnUntil && tc < run.learnUntil) { if (db != null) run.learn.push(db); return; }
    if (run.learn && run.learn.length >= 2 && db != null && db < Math.max(...run.learn) + 3) return;
    run.onTapAt(tc, db);
  }
  function echoTempo(ctx) { return clamp(mem.echoTempo || Math.round(clamp(ctx.tempo || 80, 60, 100)), 50, 140); }
  function renderEcho() {
    const ctx = st.api.context.get();
    mem.echo = mem.echo || { level: 0, streak: 0 };
    if (EC.level === null) EC.level = mem.echo.level || 0;
    const tempo = echoTempo(ctx);
    const playing = st.run && st.run.kind === 'echo', tuning = st.run && st.run.kind === 'tune';
    const rb = ribbon();
    const status = l('p', { class: 'px-status', 'aria-live': 'polite' }, !needTune() ? 'One bar to listen, one bar to tap it back. Then the next call starts straight away.' : 'First, one quick job: tap along with eight clicks so the app can learn this device’s delay.');
    const verdict = l('p', { class: 'px-verdictline', 'aria-live': 'polite' }, '');
    const pp = pips(4, 'px-beatpips');
    const pad = padEl(playing || tuning, tuning);
    const tally = l('p', { class: 'px-tally' }, mem.echo.last || '');
    const levels = Ne({ k: 'px-lv', label: 'Rhythms', value: EC.level, size: 'px-levels', options: LEVELS.map((x, i) => ({ value: i, label: x.name })), onChange: (v) => {
      EC.level = v; mem.echo.level = v; mem.echo.streak = 0; save();
      if (st.run && st.run.kind === 'echo') { st.run.level = v; segSet('px-lv', v); } else renderEcho();
    } });
    const controls = l('div', { class: 'px-opts' },
      l('div', { class: 'px-opt' }, l('span', { class: 'iv-label' }, 'Tempo'), stepper('px-etempo', tempo, 'bpm', (v) => { mem.echoTempo = v; save(); if (st.run && st.run.kind === 'echo') { st.run.nextTempo = v; const b = st.view.querySelector('.px-stepper b'); b && (b.textContent = v); } else renderEcho(); }, { min: 50, max: 140, step: 5 })),
      l('div', { class: 'px-keys' },
        W({ k: 'px-ear', label: 'Ear only', title: 'Hide the call’s notes: answer by ear', pressed: !!EC.ear, kind: 'is-small', onClick: (e) => { EC.ear = !EC.ear; e.currentTarget.setAttribute('aria-pressed', String(EC.ear)); } }),
        W({ k: 'px-adapt', label: 'Harder when it’s solid', title: 'Move to harder rhythms once these are solid', pressed: !!EC.adapt, kind: 'is-small', onClick: (e) => { EC.adapt = !EC.adapt; e.currentTarget.setAttribute('aria-pressed', String(EC.adapt)); } })));
    be(st.view,
      head('With your guitar · Rhythm', 'Rhythm echo', null),
      levels,
      l('section', { class: 'px-card px-echo' },
        l('div', { class: 'px-echo-top' }, pp, status),
        rb.el,
        verdict,
        pad,
        tally,
        l('div', { class: 'px-gorow' }, tuning ? W({ k: 'px-tune-stop', label: 'Cancel', icon: 'close', onClick: () => { stopAll(); renderEcho(); } })
          : goKey('px-echo-go', playing, () => { if (playing) { stopAll(); renderEcho(); } else if (needTune()) startTune(startEcho); else startEcho(); })),
        tuneLine()),
      controls,
      l('p', { class: 'px-hint' }, micLive() ? 'Mute-strum it or play it on one note: the microphone hears every attack. Most people rush a little. Aim to land on the sound, not ahead of it.' : 'Clap it, mute-strum it, or tap the pad; only pad taps are measured. Most people rush a little. Aim to land each tap on the sound, not ahead of it.'));
    st.ui = { rb, status, verdict, pp, pad, tally };
    bindPad(pad);
  }
  async function startTune(then) {
    stopAll();
    Clock.unlock();
    const run = { kind: 'tune', taps: [], mic: [], stop() { this.beats && this.beats.stop(); } }, id0 = st.id, draw = rerender;
    st.run = run;
    draw();
    st.ui.status.textContent = 'Getting the sound ready…';
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); draw(); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    adopt('Measuring tap delay');
    const spb = 60 / 90, t0 = Clock.now() + 0.2, clicks = [];
    run.beats = Beats({ start: t0, onBeat: (i, T) => { if (i >= 12) return Infinity; Clock.tick(T, i % 4 === 0, 0.9); clicks.push(T); return T + spb; } });
    run.onTap = (perf) => run.taps.push(Clock.heard(perf));
    // the microphone hears the clicks themselves (through the speaker) or your strums with them: either way, its delay
    run.onTapAt = (t) => { run.mic.push(t); hitPad(); };
    frame(() => {
      const ui = st.ui, t = Clock.heard(), k = Math.floor((t - t0) / spb);
      lightPips(ui.pp, k >= 0 ? k % 4 : -1);
      if (k < 4) ui.status.textContent = k >= 0 ? `Listen… ${4 - k}` : 'Listen…';
      else if (k < 12) ui.status.textContent = `Tap with each click · ${k - 3} of 8`;
      if (t > t0 + 12 * spb + 0.25) {
        const near = (xs, Ts) => {
          const errs = [];
          for (const T of Ts) { let best = null; for (const x of xs) if (Math.abs(x - T) < spb * 0.45 && (best === null || Math.abs(x - T) < Math.abs(best - T))) best = x; if (best !== null) errs.push(best - T); }
          return errs.sort((a, b) => a - b);
        };
        const errs = near(run.taps, clicks.slice(6, 12)), merr = near(run.mic, clicks);
        stopAll();
        let micMs = null;
        if (merr.length >= 6) {
          const mm = merr[Math.floor(merr.length / 2)], sp = merr[merr.length - 2] - merr[1];
          if (mm > -0.05 && mm < 0.6 && sp < 0.09) { mem.calibMic = { offset: mm, spread: sp, at: Date.now(), clk: 1 }; micMs = Math.round(mm * 1000); }
        }
        const med = errs.length >= 4 ? errs[Math.floor(errs.length / 2)] : null;
        const spread = errs.length >= 4 ? errs[errs.length - 2] - errs[1] : 1;
        const tapOk = med !== null && med >= -0.2 && med <= 0.45 && spread <= 0.12;
        if (tapOk) mem.calib = { offset: med, spread, at: Date.now(), clk: 1 };
        save();
        draw();
        if (!tapOk && micMs === null) { st.ui.status.textContent = med === null ? 'Not enough taps landed near the clicks. Try once more.' : 'Those taps were too uneven to measure. Once more, nice and steady.'; return; }
        feel('snap');
        st.ui.status.textContent = micMs !== null ? `Microphone delay: ${micMs} ms. Every round is graded with that taken off.` : `Measured ${Math.round(med * 1000)} ms. Every round is graded with that taken off.`;
        if (then) setTimeout(() => { if (!st.run && st.id === id0) then(); }, 1100);
      }
    });
  }
  async function startEcho() {
    stopAll();
    Clock.unlock();
    const ctx = st.api.context.get();
    const run = { kind: 'echo', level: EC.level, tempo: echoTempo(ctx), taps: [], stop() { this.beats && this.beats.stop(); if (this.r8 && this.r8.n >= 4) result('play.echo', this.r8.ok, this.r8.n); this.r8 = null; } };
    st.run = run;
    renderEcho();
    st.ui.status.textContent = 'Getting the sound ready…';
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); renderEcho(); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    const off = (mem.calib && mem.calib.offset) || 0;
    adopt('Rhythm echo', { tempo: run.tempo });
    try { document.activeElement && document.activeElement.blur(); } catch {}
    const bars = [], stats = { n: 0, ok: 0, errs: [] };
    let pat = null, tries = 0;
    const tapsIn = (b) => run.taps.filter((x) => x >= b.t - 0.15 && x < b.t + 4 * b.spb + 0.12);
    const decide = (prev) => {
      const lv = LEVELS[run.level];
      if (!pat || pat.level !== run.level) { pat = { ...makePattern(lv, null), level: run.level }; tries = 0; return; }
      if (prev && prev.ok) {
        mem.echo.streak = (mem.echo.streak || 0) + 1;
        if (EC.adapt && mem.echo.streak >= 4 && run.level < LEVELS.length - 1) {
          run.level++; EC.level = run.level; mem.echo.level = run.level; mem.echo.streak = 0;
          run.note = `Solid. On to ${LEVELS[run.level].name.toLowerCase()} rhythms.`; segSet('px-lv', run.level);
        }
        pat = { ...makePattern(LEVELS[run.level], pat), level: run.level }; tries = 0;
      } else if (prev) {
        mem.echo.streak = 0;
        if (++tries >= 3) { pat = { ...makePattern(lv, pat), level: run.level }; tries = 0; }
      }
      save();
    };
    let barIdx = 0;
    const start = Clock.now() + 0.2, offMic = micOffset();
    run.learn = micLive() ? [] : null; run.learnUntil = start + 4 * (60 / run.tempo) - 0.06 + offMic;
    run.beats = Beats({ start, onBeat: (i, T) => {
      const inBar = i % 4;
      if (inBar === 0) {
        if (run.nextTempo) { run.tempo = run.nextTempo; run.nextTempo = null; try { st.api.audio.update({ tempo: run.tempo }); } catch {} }
        const kind = barIdx === 0 ? 'count' : barIdx % 2 === 1 ? 'call' : 'echo';
        if (kind === 'call') { const pe = bars.length ? bars[bars.length - 1] : null; decide(pe && pe.kind === 'echo' ? judge(pe.pat, pe.t, pe.spb, tapsIn(pe)) : null); }
        bars.push({ kind, t: T, spb: 60 / run.tempo, pat: kind === 'count' ? null : pat, n: barIdx, ear: EC.ear });
        if (bars.length > 8) bars.shift();
        barIdx++;
      }
      const bar = bars[bars.length - 1];
      Clock.tick(T, inBar === 0, bar.kind === 'count' ? 0.85 : 0.42);
      if (bar.kind === 'call') { const g = bar.pat.grid, slot = bar.spb / g; for (let s = 0; s < g; s++) if (bar.pat.slots[inBar * g + s]) Clock.hit('rim', T + s * slot, 0.95); }
      return T + bar.spb;
    } });
    const add = (t) => {
      run.taps.push(t);
      if (run.taps.length > 240) run.taps.splice(0, 120);
      const b = st.ui.rb.youBar;
      if (b && !b.graded && t >= b.t - 0.15 && t < b.t + 4 * b.spb + 0.12) st.ui.rb.tap((t - b.t) / (4 * b.spb));
    };
    run.onTap = (perf) => add(Clock.heard(perf) - off);
    run.onTapAt = (t) => { add(t - offMic); hitPad(); };
    let shown = null;
    const grade = (b) => {
      b.graded = true;
      const j = judge(b.pat, b.t, b.spb, tapsIn(b));
      stats.n++; if (j.ok) stats.ok++; stats.errs.push(...j.errs);
      const ui = st.ui;
      if (ui.rb.youBar === b) ui.rb.grade(j, b);
      const m = stats.errs.length >= 6 ? stats.errs.reduce((a, c) => a + c, 0) / stats.errs.length : null;
      const lean = m === null ? '' : Math.abs(m) < 0.012 ? ' You’re sitting right on the beat.' : m < 0 ? ` On average you land ${Math.round(-m * 1000)} ms early.` : ` On average you land ${Math.round(m * 1000)} ms late.`;
      ui.verdict.textContent = j.text;
      ui.verdict.className = `px-verdictline ${j.ok ? 'is-ok' : 'is-miss'}`;
      ui.tally.textContent = `${stats.ok} of ${stats.n} together.${lean}`;
      mem.echo.last = `Last session: ${stats.ok} of ${stats.n} together at ${run.tempo} bpm.`;
      run.stats = stats;
      run.r8 = run.r8 || { n: 0, ok: 0 }; run.r8.n++; if (j.ok) run.r8.ok++;
      if (run.r8.n >= 8) { result('play.echo', run.r8.ok, run.r8.n); run.r8 = { n: 0, ok: 0 }; }
      save();
      if (j.ok) feel('snap');
    };
    frame(() => {
      const ui = st.ui, t = Clock.heard();
      let b = null;
      for (const x of bars) if (x.t <= t) b = x;
      for (const x of bars) if (x.kind === 'echo' && !x.graded && t > x.t + 4 * x.spb + 0.12) grade(x);
      if (!b) return;
      const frac = (t - b.t) / (4 * b.spb), beat = clamp(Math.floor(frac * 4), 0, 3);
      lightPips(ui.pp, beat);
      dockBeat(beat);
      if (b !== shown) {
        shown = b;
        if (b.kind === 'call') {
          ui.rb.call(b.pat, b.ear);
          ui.status.textContent = 'Listen…';
          ui.pad.classList.remove('is-yours');
          if (run.note) { ui.tally.textContent = run.note; run.note = null; }
        } else if (b.kind === 'echo') {
          ui.rb.you(b.pat, b.ear, b);
          ui.status.textContent = 'Your turn.';
          ui.verdict.textContent = '';
          ui.pad.classList.add('is-yours');
        }
      }
      if (b.kind === 'count') ui.status.textContent = `${4 - beat}…`;
      ui.rb.head(b.kind === 'call' ? 0 : b.kind === 'echo' ? 1 : -1, clamp(frac, 0, 1));
    });
  }

  // ============================================================ KEEP THE TIME (practice v3)
  // The click plays and you play every beat. Then the click plays less (2 and 4 only), or drops out for bars at a
  // time and comes back: where you are when it returns is the lesson. Every beat is graded, by pad, key or mic.
  const TM_LEVELS = [
    { name: 'Every beat', on: 8, off: 0, cyc: 1 },
    { name: '2 and 4', on: 8, off: 0, cyc: 1, backbeat: true },
    { name: '3 on, 1 off', on: 3, off: 1, cyc: 4 },
    { name: '2 on, 2 off', on: 2, off: 2, cyc: 4 },
    { name: '4 on, 4 off', on: 4, off: 4, cyc: 2 },
    { name: '4 on, 8 off', on: 4, off: 8, cyc: 2 },
  ];
  const TM = { level: null };
  const timeTempo = (ctx) => clamp(mem.timeTempo || Math.round(clamp(ctx.tempo || 80, 60, 110)), 40, 160);
  /** The bars of a round after the count-in: 'on' (click) or 'off' (silence). A gap level ends on one more bar of
   *  click, so the last silence is measured too. */
  function timePlan(lv) {
    const bars = [];
    for (let c = 0; c < lv.cyc; c++) { for (let i = 0; i < lv.on; i++) bars.push('on'); for (let i = 0; i < lv.off; i++) bars.push('off'); }
    if (lv.off) bars.push('on');
    return bars;
  }
  /** Every beat after the count-in takes the nearest unused tap within half a beat. Taps are already corrected for
   *  this device's delay. */
  function timeGrade(plan, t0, spb, taps) {
    const beats = [];
    plan.forEach((kind, b) => { for (let i = 0; i < 4; i++) beats.push({ T: t0 + (b * 4 + i) * spb, kind, b, i, err: null }); });
    const used = new Set();
    for (const x of beats) {
      let best = -1, bd = spb * 0.5;
      taps.forEach((t, j) => { if (used.has(j)) return; const d = Math.abs(t - x.T); if (d < bd) { bd = d; best = j; } });
      if (best >= 0) { used.add(best); x.err = taps[best] - x.T; }
    }
    const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
    const hit = beats.filter((x) => x.err != null);
    return {
      beats, of: beats.length,
      held: hit.filter((x) => Math.abs(x.err) <= 0.05).length,
      lean: hit.length >= 4 ? mean(hit.map((x) => x.err)) : null,
      // rhythm engine v1 (phase 6): steadiness, the spread of the offsets (Repp & Su 2013: timing is two numbers)
      steady: hit.length >= 4 ? (() => { const m = mean(hit.map((x) => x.err)); return Math.sqrt(hit.reduce((s, x) => s + (x.err - m) ** 2, 0) / (hit.length - 1)); })() : null,
      silent: mean(hit.filter((x) => x.kind === 'off').map((x) => x.err)),
      back: mean(beats.filter((x) => x.err != null && x.kind === 'on' && x.i === 0 && x.b > 0 && plan[x.b - 1] === 'off').map((x) => x.err)),
      extra: taps.filter((t) => t > t0 - spb * 0.5 && t < t0 + plan.length * 4 * spb).length - used.size,
    };
  }
  const msw = (e) => (Math.abs(e) < 0.012 ? 'right on the beat' : `${Math.round(Math.abs(e) * 1000)} ms ${e < 0 ? 'early' : 'late'}`);
  function timeWords(g, lv) {
    const out = [`${g.held} of ${g.of} beats within 50 ms.`];
    if (lv.off && g.silent != null) out.push(`In the silence you averaged ${msw(g.silent)};`, g.back != null ? `when the click came back you were ${msw(g.back)}.` : 'you weren’t playing when it came back.');
    else if (g.lean != null) out.push(`On average you were ${msw(g.lean)}.`);
    if (g.steady != null) out.push(`Steadiness ±${Math.round(g.steady * 1000)} ms${g.steady < 0.012 ? ': very steady' : g.steady < 0.025 ? ': steady' : g.steady < 0.045 ? ': a little loose' : ': loose'}.`);
    if (g.extra > 2) out.push(`${g.extra} taps fell between beats.`);
    return out.join(' ');
  }
  /** The trail: one column per beat, early above the line and late below, silent bars shaded. */
  function trail(plan) {
    const nB = plan.length * 4, w = 320, H = 104, cw = (w - 16) / nB, x = (k) => 8 + (k + 0.5) * cw;
    const y = (e) => H / 2 + (clamp(e, -0.15, 0.15) / 0.15) * (H / 2 - 9);
    const dots = S('g', { class: 'px-trail-dots' }), head = S('line', { x1: 8, x2: 8, y1: 3, y2: H - 3, class: 'px-trail-now' });
    const el = S('svg', { viewBox: `0 0 ${w} ${H}`, class: 'px-trail', role: 'img', 'aria-label': 'Each beat you played: early above the line, late below. Shaded bars have no click.' },
      plan.map((k, b) => (k === 'off' ? S('rect', { x: 8 + b * 4 * cw, y: 3, width: 4 * cw, height: H - 6, class: 'px-trail-off' }) : null)),
      S('rect', { x: 8, y: y(-0.05), width: w - 16, height: y(0.05) - y(-0.05), class: 'px-trail-band' }),
      S('line', { x1: 8, x2: w - 8, y1: H / 2, y2: H / 2, class: 'px-trail-0' }),
      S('text', { x: 10, y: 13, class: 'px-trail-t' }, 'early'), S('text', { x: 10, y: H - 6, class: 'px-trail-t' }, 'late'),
      head, dots);
    return {
      el,
      dot(k, e) { if (k < 0 || k >= nB) return; dots.append(S('circle', { cx: x(k).toFixed(1), cy: y(e).toFixed(1), r: 3.4, class: `px-trail-d${Math.abs(e) <= 0.05 ? ' is-ok' : ''}` })); },
      now(f) { const X = (8 + clamp(f, 0, nB) * cw).toFixed(1); head.setAttribute('x1', X); head.setAttribute('x2', X); },
    };
  }
  function renderTime() {
    // practice fixes v1: without a microphone there is nothing to measure but taps, so the player judges (renderTimeSelf)
    if (!micLive()) return renderTimeSelf();
    const ctx = st.api.context.get();
    mem.time = mem.time || { level: 0, best: {} };
    if (TM.level === null) TM.level = mem.time.level || 0;
    const lv = TM_LEVELS[TM.level], plan = timePlan(lv), tempo = timeTempo(ctx);
    const playing = st.run && st.run.kind === 'time', tuning = st.run && st.run.kind === 'tune';
    const status = l('p', { class: 'px-status', 'aria-live': 'polite' }, needTune() ? 'First, one quick job: tap along with eight clicks so the app can learn this device’s delay.'
      : lv.off ? `${lv.on} bar${lv.on > 1 ? 's' : ''} with the click, ${lv.off} without. Keep playing through the silence.` : lv.backbeat ? 'The click plays only 2 and 4. You play all four beats.' : 'Play on every beat with the click.');
    const verdict = l('p', { class: 'px-verdictline', 'aria-live': 'polite' }, mem.time.last && mem.time.lastLv === TM.level ? mem.time.last : '');
    const pp = pips(4, 'px-beatpips'), tr = trail(plan);
    const pad = padEl(playing || tuning, tuning);
    const best = (mem.time.best || {})[TM.level];
    be(st.view,
      head('With your guitar · Time', 'Keep the time', null),
      Ne({ k: 'px-tm-lv', label: 'Click', value: TM.level, size: 'px-levels', options: TM_LEVELS.map((x, i) => ({ value: i, label: x.name })), onChange: (v) => { stopAll(); TM.level = v; mem.time.level = v; save(); renderTime(); } }),
      l('section', { class: 'px-card px-time' },
        l('div', { class: 'px-echo-top' }, pp, status),
        tr.el,
        verdict,
        pad,
        best != null ? l('p', { class: 'px-tally' }, `Best at this level: ${best}% of beats within 50 ms.`) : null,
        l('div', { class: 'px-gorow' }, tuning ? W({ k: 'px-tune-stop', label: 'Cancel', icon: 'close', onClick: () => { stopAll(); renderTime(); } })
          : goKey('px-time-go', playing, () => { if (playing) { stopAll(); renderTime(); } else if (needTune()) startTune(startTime); else startTime(); })),
        tuneLine()),
      l('div', { class: 'px-opts' },
        l('div', { class: 'px-opt' }, l('span', { class: 'iv-label' }, 'Tempo'), stepper('px-ttempo', tempo, 'bpm', (v) => { mem.timeTempo = v; save(); if (!st.run) renderTime(); else { const b = st.view.querySelector('.px-stepper b'); b && (b.textContent = v); } }, { min: 40, max: 160, step: 5 }))),
      l('p', { class: 'px-hint' }, micLive() ? 'Mute-strum or pick one note on every beat; the microphone hears each attack. Headphones keep it from hearing the click.' : 'Tap the pad or press Space on every beat while you strum. Count out loud through the silent bars if it helps.'));
    st.ui = { status, verdict, pp, pad, tr, rb: null };
    bindPad(pad);
  }
  async function startTime() {
    stopAll();
    Clock.unlock();
    const ctx = st.api.context.get(), level = TM.level, lv = TM_LEVELS[level], plan = timePlan(lv);
    const run = { kind: 'time', level, plan, tempo: timeTempo(ctx), taps: [], stop() { this.beats && this.beats.stop(); } };
    st.run = run;
    renderTime();
    st.ui.status.textContent = 'Getting the sound ready…';
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); renderTime(); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    keepAwake();
    adopt('Keep the time', { tempo: run.tempo });
    try { document.activeElement && document.activeElement.blur(); } catch {}
    const spb = 60 / run.tempo, tc = Clock.now() + 0.25, t0 = tc + 4 * spb, end = t0 + plan.length * 4 * spb;
    const off = (mem.calib && mem.calib.offset) || 0, offMic = micOffset();
    Object.assign(run, { spb, t0, learn: micLive() ? [] : null, learnUntil: t0 - 0.06 + offMic });
    run.beats = Beats({ start: tc, onStall: stalled, onBeat: (i, T) => {
      const b = Math.floor(i / 4) - 1, k = i % 4;
      if (b < 0) { Clock.tick(T, k === 0, 0.85); return T + spb; }
      if (b >= plan.length) return Infinity;
      if (plan[b] === 'on' && (!lv.backbeat || k % 2 === 1)) Clock.tick(T, k === 0 && !lv.backbeat, 0.7);
      return T + spb;
    } });
    const add = (t) => {
      if (t < t0 - spb * 0.5 || t > end + spb * 0.5) return;
      run.taps.push(t);
      const k = Math.round((t - t0) / spb);
      st.ui.tr.dot(k, t - (t0 + k * spb));
    };
    run.onTap = (perf) => add(Clock.heard(perf) - off);
    run.onTapAt = (t) => { add(t - offMic); hitPad(); };
    let said = '';
    const say = (s) => { if (s !== said) { said = s; st.ui.status.textContent = s; } };
    frame(() => {
      const t = Clock.heard(), ui = st.ui, k = Math.floor((t - tc) / spb);
      lightPips(ui.pp, k >= 0 ? k % 4 : -1);
      dockBeat(k >= 0 ? k % 4 : -1);
      const b = Math.floor((t - t0) / (4 * spb));
      if (t < t0) say(k >= 0 ? `${4 - k}…` : 'Listen…');
      else if (b < plan.length) {
        ui.tr.now((t - t0) / spb);
        say(plan[b] === 'off' ? 'Keep going. No click.' : b > 0 && plan[b - 1] === 'off' ? 'Back in. Where were you?' : lv.backbeat ? 'The click is 2 and 4. Play all four.' : 'With the click.');
      }
      if (t > end + spb * 0.6) finishTime(run);
    });
  }
  function finishTime(run) {
    const g = timeGrade(run.plan, run.t0, run.spb, run.taps);
    stopAll();
    const pct = g.of ? Math.round((100 * g.held) / g.of) : 0;
    mem.time.best = mem.time.best || {};
    if (mem.time.best[run.level] == null || pct > mem.time.best[run.level]) mem.time.best[run.level] = pct;
    mem.time.last = timeWords(g, TM_LEVELS[run.level]); mem.time.lastLv = run.level;
    save();
    try {
      if (window.IVSRS && window.IVSRS.recordHabitTurn && g.lean != null) {
        const turn = { tempo: run.tempo, timingMs: Math.round(g.lean * 1000) };
        if (g.back != null) turn.turnaroundTimingMs = Math.round(g.back * 1000);
        window.IVSRS.recordHabitTurn(turn);
      }
    } catch {}
    result('play.time', g.held, g.of, pct);
    renderTime();
    g.beats.forEach((x, k) => { if (x.err != null) st.ui.tr.dot(k, x.err); });
    feel(pct >= 80 ? 'snap' : 'boundary');
  }

  // ============================================================ RHYTHM WITH THE GUITAR (practice fixes v1, 1 Dec 2026)
  // Chris: "The rhythm tap exercises are garbage and desperately need to be replaced by some genuine rhythm practice."
  // Tapping a phone measures the phone: touch and audio delays run 50-150 ms and wander, so a tap's grade was mostly
  // noise, and tapping is not what the strumming hand does. Time practice now happens on the guitar:
  //   Strumming       the band plays four bars with you (its guitar strums the pattern), four without its guitar (you
  //                   carry it over the drums), and round again. You say how it went; a clean pass is 4 bpm faster.
  //   Keep the time   (below, renderTime) the gap click, played on the guitar; when the click comes back you say
  //                   whether you were with it. With a microphone (outside Claude's frame) it is measured instead.
  //   Hear the rhythm one bar is strummed; pick it from three written rhythms. Graded, because it is answered by choice.
  const SM_LEVELS = [
    { name: 'Down and up', pats: [
      { id: 'q', name: 'Quarters', grid: 8, cells: 'd.d.d.d.', tempo: 76, say: 'Down on every beat. The hand still swings up between strums; it just misses the strings.' },
      { id: 'e', name: 'Eighths', grid: 8, cells: 'dudududu', tempo: 72, say: 'Down on the number, up on the “and”. Keep the up-strokes lighter, on the top strings.' },
      { id: 'bb', name: 'Backbeat', grid: 8, cells: 'duDuduDu', tempo: 76, say: 'Eighths that lean on 2 and 4, where the snare lands.' }] },
    { name: 'The missed strum', pats: [
      { id: 'of', name: 'Old faithful', grid: 8, cells: 'd.du.udu', tempo: 72, say: 'Down, down-up, up-down-up. On beat 3 the hand goes down and misses on purpose, so the next up-stroke arrives on time.' },
      { id: 'ddu', name: 'Down, down-up', grid: 8, cells: 'd.dud.du', tempo: 72, say: 'One, two-and, three, four-and. Every gap is a down-stroke that doesn’t touch.' },
      { id: 'dd', name: 'Two, then eighths', grid: 8, cells: 'd.d.dudu', tempo: 76, say: 'Two plain downs, then eighths through beats 3 and 4.' },
      { id: '332', name: '3-3-2', grid: 8, cells: 'd..u..d.', tempo: 76, say: 'Three, three, two: one, two-and, four. The hand swings all eight and touches three times; the middle hit is an up-stroke.' }] },
    { name: 'Pushes', pats: [
      { id: 'p1', name: 'Push the one', grid: 8, cells: '..du.udU', push: true, tempo: 72, say: 'The accent on the “and” of 4 is the next chord arriving early. Don’t strike beat 1: let the push ring through it.' },
      { id: 'p2', name: 'Two pushes', grid: 8, cells: '...U..dU', push: true, tempo: 72, say: 'Accents on the “and” of 2 and the “and” of 4. Everything else is the hand swinging past.' }] },
    { name: 'Sixteenths', pats: [
      { id: 's1', name: 'Pop sixteenths', grid: 16, cells: 'd.du.ud.d.du.ud.', tempo: 64, say: 'Four swings a beat, from the wrist. Count “1 e & a” out loud the first few times.' },
      { id: 's2', name: 'Double 3-3-2', grid: 16, cells: 'd..u..d.d..u..d.', tempo: 64, say: '3-3-2 in sixteenths, twice a bar. The hand keeps moving in sixteenths even though it only touches three times.' },
      { id: 's3', name: 'Funk', grid: 16, cells: 'D..u..du.uD..u..', tempo: 60, say: 'Short and dry: ease the fretting hand off between hits so the gaps are silent.' }] },
    { name: 'Shuffle', pats: [
      { id: 'sh1', name: 'Shuffle eighths', grid: 8, cells: 'dudududu', swing: true, tempo: 84, say: 'Long-short, long-short: the up-stroke waits for the last third of the beat.' },
      { id: 'sh2', name: 'Shuffled faithful', grid: 8, cells: 'd.du.udu', swing: true, tempo: 80, say: 'Old faithful with a swing. The up-strokes come late and light.' }] },
    { name: 'Gears', pats: [
      { id: 'g', name: 'One to four', gears: [{ grid: 8, cells: 'd.d.d.d.' }, { grid: 8, cells: 'dudududu' }, { grid: 12, cells: 'dudududududu' }, { grid: 16, cells: 'dudududududududu' }], tempo: 60,
        say: 'A bar each of one, two, three and four strums a beat, then round again. The beat stays where it is; only the hand speeds up. Triplets alternate, so beat 2 starts on an up-stroke.' }] },
    { name: 'Ukulele strokes', pats: [
      { id: 'uk_chunk', name: 'Island chunk', grid: 8, cells: 'd.Xu.uXu', tempo: 80, say: 'Island strum with a crisp palm-muted chunk (×) on beats 2 and 4. Mute the strings with the outer edge of your hand right as the fingers brush past.' },
      { id: 'uk_split', name: 'Formby split', grid: 8, cells: 'duXuTuXu', tempo: 88, say: 'George Formby’s syncopated split stroke: down-up-chunk-up, then thumb catch (T)-up-chunk-up. Light wrist, springy bounce.' },
      { id: 'uk_fan', name: 'Triplet / fan', grid: 12, cells: 'dTuD.udTuD.u', tempo: 84, say: 'Index-down, thumb-down, index-up rolling triplet fan into each downbeat. Rotate the forearm rather than pumping the elbow.' },
      { id: 'uk_tima', name: 'T-I-M-A pick', grid: 8, cells: '43214321', tempo: 76, say: 'Four-finger ukulele roll: Thumb on string 4, Index on 3, Middle on 2, Ring on 1. Keep every string ringing.' }] },
  ];
  const SM = { level: 0, pat: null };
  const SM_COUNT = { 8: COUNT[8], 12: ['1', '&', 'a', '2', '&', 'a', '3', '&', 'a', '4', '&', 'a'], 16: COUNT[16] };
  const smPat = () => { const L = SM_LEVELS[SM.level] || SM_LEVELS[0]; return L.pats.find((p) => p.id === SM.pat) || L.pats[0]; };
  const smBar = (P, k) => (P.gears ? P.gears[k % P.gears.length] : P);
  function smRec(P) { mem.strum2 = mem.strum2 || {}; return (mem.strum2[P.id] = mem.strum2[P.id] || { tempo: P.tempo, best: null }); }
  /** One bar of a pattern: an arrow or ukulele stroke symbol where the hand touches, a dot where it swings past, the count under each. */
  function smLane(B) {
    const sub = B.grid / 4, count = SM_COUNT[B.grid];
    return l('div', { class: `px-lane g-${B.grid} px-sm-lane`, 'aria-hidden': 'true' },
      Array.from({ length: 4 }, (_, b) => l('div', { class: 'px-lane-beat' }, Array.from({ length: sub }, (_, k) => {
        const i = b * sub + k, c = B.cells[i] || '.', hit = c !== '.', isChunk = /x/i.test(c), isThumb = /t/i.test(c), isFan = /f/i.test(c), isPick = !!PICK_LABEL[c];
        const up = isChunk || isThumb || isFan || isPick ? false : hit ? /u/i.test(c) : i % 2 === 1;
        const acc = hit && !isPick && c !== c.toLowerCase();
        return l('span', { class: `px-lane-cell${hit ? ' is-hit' : ' is-miss'}${acc ? ' is-acc' : ''}${isChunk ? ' is-chunk' : isThumb ? ' is-thumb' : isFan ? ' is-fan' : isPick ? ' is-pick' : up ? ' is-up' : ' is-down'}${k === 0 ? ' is-beat' : ''}`, 'data-i': i },
          l('span', { class: 'px-lane-a' }, cellGlyph(c, up)), l('span', { class: 'px-lane-c' }, count[i]));
      }))),
      l('div', { class: 'px-lane-end' }));
  }
  /** The chords a run strums: I V vi IV in a major key, i VI III VII in a minor one, else what the key offers. */
  function smChords(ctx) {
    const f = fam(ctx), kc = keyChords(ctx).filter((c) => gripOf(c.name, f)), by = Object.fromEntries(kc.map((c) => [c.i, c.name]));
    const want = [[0, 4, 5, 3], [0, 5, 2, 6], [0, 3, 4, 0], [0, 3, 0, 4]].find((w) => w.every((i) => by[i]));
    const names = want ? want.map((i) => by[i]) : kc.length ? kc.slice(0, 4).map((c) => c.name) : f === 'ukulele' ? ['C', 'G', 'Am', 'F'] : ['G', 'D', 'Em', 'C'];
    return names.map((n) => chord(n, f)).filter(Boolean);
  }
  function renderStrum() {
    const ctx = st.api.context.get(), P = smPat(), rec = smRec(P), L = SM_LEVELS[SM.level];
    const playing = st.run && st.run.kind === 'strum';
    const tempo = playing ? st.run.tempo : rec.tempo || P.tempo;
    const chords = smChords(ctx);
    const status = l('p', { class: 'px-status', 'aria-live': 'polite' }, playing ? 'Getting the band ready…' : `Four bars with Interval strumming, four with only the drums: you carry the pattern. Then round again.`);
    const laneHost = l('div', { class: 'px-lanehost px-sm-lanehost' }, smLane(smBar(P, 0)));
    const gearLine = P.gears ? l('p', { class: 'px-sm-gear' }, 'One strum a beat') : null;
    const chordLine = l('p', { class: 'px-sm-chord' }, chords.map((c) => pretty(c.name)).join('  ·  '));
    const pp = pips(4, 'px-beatpips');
    const setTempo = (v) => { rec.tempo = v; save(); if (st.run && st.run.kind === 'strum') st.run.tempo = v; const b = st.view.querySelector('.px-sm .px-step-v b'); if (b) b.textContent = v; try { st.api.audio.update({ tempo: v }); } catch {} };
    const tempoCtl = stepper('px-sm-tempo', tempo, 'bpm', (v) => { setTempo(v); if (!st.run) renderStrum(); }, { min: 40, max: 200 });
    const verdictQ = l('p', { class: 'px-verdict-q', 'aria-live': 'polite' }, 'After your four bars: how did they go?');
    const curTempo = () => (st.run && st.run.kind === 'strum' ? st.run.tempo : rec.tempo || P.tempo);
    const verdict = (playing || SM.played) ? l('div', { class: 'px-verdict' }, verdictQ, l('div', { class: 'iv-row' },
      W({ k: 'px-sm-clean', label: 'Locked in · faster', icon: 'check', kind: 'is-primary is-small', onClick: () => { const tp = curTempo(); rec.best = Math.max(rec.best || 0, tp); save(); result('play.strum', 1, 1, rec.best); setTempo(clamp(tp + 4, 40, 200)); feel('snap'); stat.textContent = smStat(rec); if (!playing) renderStrum(); } }),
      W({ k: 'px-sm-finish', label: 'Locked in · finish round', icon: 'check', kind: 'is-small', onClick: () => { const tp = curTempo(); rec.best = Math.max(rec.best || 0, tp); save(); SM.played = false; stopAll(); result('play.strum', 1, 1, rec.best); feel('snap'); renderStrum(); } }),
      playing ? W({ k: 'px-sm-again', label: 'Again', kind: 'is-small', onClick: () => feel('tick') }) : null,
      W({ k: 'px-sm-slower', label: 'Slower', icon: 'minus', kind: 'is-small', onClick: () => { setTempo(clamp(curTempo() - 4, 40, 200)); if (!playing) renderStrum(); } }))) : null;
    const stat = l('p', { class: 'px-statline' }, smStat(rec));
    const pats = L.pats.length > 1 ? Ne({ k: 'px-sm-pat', label: 'Pattern', size: 'is-small px-sm-pats', value: P.id, options: L.pats.map((p) => ({ value: p.id, label: p.name })), onChange: (v) => { stopAll(); SM.pat = v; SM.played = false; mem.strumPat = mem.strumPat || {}; mem.strumPat[SM.level] = v; save(); renderStrum(); } }) : null;
    be(st.view,
      head(`With your ${fam(ctx) === 'ukulele' ? 'ukulele' : 'guitar'} · Time`, 'Strumming', null),
      Ne({ k: 'px-sm-lv', label: 'Level', value: SM.level, size: 'px-levels', options: SM_LEVELS.map((x, i) => ({ value: i, label: x.name })), onChange: (v) => { stopAll(); SM.level = v; SM.pat = null; SM.played = false; renderStrum(); } }),
      pats,
      l('section', { class: `px-card px-sm${playing ? ' is-running' : ''}` },
        l('div', { class: 'px-echo-top' }, pp, status),
        gearLine, laneHost, chordLine,
        l('div', { class: 'px-transport' }, tempoCtl, goKey('px-sm-go', playing, () => { if (playing) { stopAll(); renderStrum(); } else startStrum(); })),
        verdict, stat),
      l('p', { class: 'px-hint' }, P.say));
    st.ui = { status, laneHost, gearLine, chordLine, verdictQ, pp, stat };
    if (pats) requestAnimationFrame(() => { const on = pats.querySelector('.is-on'); if (on && pats.isConnected) pats.scrollLeft += on.getBoundingClientRect().left - pats.getBoundingClientRect().left - 12; });
  }
  const smStat = (rec) => (rec.best ? `Cleanest so far: ${rec.best} bpm.` : 'Start slow enough that every strum lands. Speed comes from clean passes.');
  async function startStrum() {
    stopAll();
    Clock.unlock();
    const ctx = st.api.context.get(), P = smPat(), rec = smRec(P), chords = smChords(ctx), capo = ctx.capo || 0;
    const run = { kind: 'strum', tempo: rec.tempo || P.tempo, stop() { this.beats && this.beats.stop(); } };
    SM.played = true;
    st.run = run;
    renderStrum();
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); renderStrum(); st.api.receipt && st.api.receipt({ text: 'No sound available', detail: 'This browser has no Web Audio.' }); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    keepAwake();
    adopt(`Strumming · ${P.name}`, { tempo: run.tempo });
    try { document.activeElement && document.activeElement.blur(); } catch {}
    // marks: one per slot after the count-in, for the lane, the pips and the words
    const marks = [];
    run.beats = Beats({ start: Clock.now() + 0.2, onStall: stalled, onBeat: (i, T) => {
      const spb = 60 / run.tempo, beat = i % 4;
      if (i < 4) { Clock.tick(T, beat === 0, 0.85); marks.push({ T, pre: true, beat }); return T + spb; }
      const bar = Math.floor(i / 4) - 1, block = Math.floor(bar / 4), withYou = block % 2 === 0, inBlock = bar % 4;
      const B = smBar(P, bar), sub = B.grid / 4, idx = bar % chords.length, ch = chords[idx], nx = chords[(bar + 1) % chords.length];
      // the drums: kick on 1 and 3, snare on 2 and 4, hats on the eighths (late on a shuffle), a little lighter on your bars
      const dv = withYou ? 1 : 0.92;
      if (beat === 0 || beat === 2) Clock.hit('kick', T, 0.78 * dv);
      if (beat === 1 || beat === 3) Clock.hit('snare', T, 0.62 * dv);
      Clock.hit('hat', T, 0.36 * dv);
      if (B.grid !== 12) Clock.hit('hat', T + spb * (P.swing ? 2 / 3 : 0.5), 0.24 * dv);
      for (let k = 0; k < sub; k++) {
        const si = beat * sub + k, c = B.cells[si] || '.', frac = B.grid === 8 && P.swing ? (k ? 2 / 3 : 0) : k / sub, Tk = T + frac * spb;
        marks.push({ T: Tk, bar, beat, si, grid: B.grid, hit: c !== '.', withYou, inBlock, block });
        if (!withYou || c === '.') continue;
        const push = P.push && si === B.grid - 1;
        const m = (push ? nx : ch).midis.map((x) => x + capo);
        playStrokeCell(c, m, Tk, spb, sub, fam(ctx) === 'ukulele');
      }
      if (marks.length > 160) marks.splice(0, marks.length - 160);
      return T + spb;
    } });
    let shown = null, laneBar = -1, asked = -1;
    frame(() => {
      const u = st.ui, t = Clock.heard();
      if (!u || !u.laneHost.isConnected) return;
      let m = null;
      for (const x of marks) if (x.T <= t) m = x;
      if (!m || m === shown) return;
      shown = m;
      lightPips(u.pp, m.beat);
      dockBeat(m.beat);
      if (m.pre) { u.status.textContent = `Count-in · ${4 - m.beat}`; return; }
      const B = smBar(P, m.bar);
      if (m.bar !== laneBar) {
        laneBar = m.bar;
        u.laneHost.replaceChildren(smLane(B));
        if (u.gearLine) u.gearLine.textContent = ['One strum a beat', 'Two a beat', 'Three a beat (triplets)', 'Four a beat'][m.bar % 4];
        const names = chords.map((c) => pretty(c.name)), now = m.bar % chords.length;
        u.chordLine.replaceChildren(...names.flatMap((n, j) => [j ? '  ·  ' : '', j === now ? l('b', null, n) : n]));
        u.status.textContent = m.withYou ? `Play along · bar ${m.inBlock + 1} of 4` : `Your turn · bar ${m.inBlock + 1} of 4: carry the pattern`;
        u.laneHost.classList.toggle('is-yours', !m.withYou);
        if (m.withYou && m.block > 0 && asked !== m.block) { asked = m.block; u.verdictQ.textContent = 'How did your four bars go?'; u.verdictQ.classList.remove('is-ask'); void u.verdictQ.offsetWidth; u.verdictQ.classList.add('is-ask'); }
      }
      const lane = u.laneHost.firstElementChild;
      if (lane) {
        for (const e of lane.querySelectorAll('.is-now')) e.classList.remove('is-now', 'is-sounding');
        const e = lane.querySelector(`[data-i="${m.si}"]`);
        if (e) { e.classList.add('is-now'); if (m.hit && m.withYou) e.classList.add('is-sounding'); }
      }
    });
  }

  // ---- hear the rhythm: one bar strummed, three written rhythms, pick the one you heard
  // A rhythm is four beats, each a cell: its subdivision and where in it a strum starts. Only onsets are written,
  // because only onsets can be heard on a strummed chord (a quarter and an eighth-and-rest sound the same).
  const HR_CELLS = {
    q: [1], r: [0], ee: [1, 1], oe: [0, 1],
    s4: [1, 1, 1, 1], s8s: [1, 0, 1, 1], ss8: [1, 1, 1, 0], d8s: [1, 0, 0, 1], o16: [0, 0, 1, 1], es: [0, 1, 1, 1],
    t3: [1, 1, 1], sw: [1, 0, 1], t2: [1, 1, 0],
  };
  const HR_LEVELS = [
    { name: 'Quarters and eighths', cells: ['q', 'ee'], tempo: 84 },
    { name: 'Rests', cells: ['q', 'ee', 'r', 'oe'], tempo: 84 },
    { name: 'Sixteenths', cells: ['q', 'ee', 's4', 's8s', 'ss8'], tempo: 72 },
    { name: 'Off the beat', cells: ['q', 'ee', 'oe', 'r', 'd8s', 'o16', 's8s'], tempo: 72 },
    { name: 'Triplets', cells: ['q', 'ee', 't3', 'sw', 't2'], tempo: 76 },
    { name: 'Two bars', cells: ['q', 'ee', 'r', 'oe', 's4', 's8s', 'ss8', 'd8s'], tempo: 72, bars: 2 },
  ];
  const HR = { level: 0, R: null };
  const hrKey = (bar) => bar.join(' ');
  function hrMake(L, rnd) {
    const nb = (L.bars || 1) * 4, pick = () => L.cells[Math.floor(rnd() * L.cells.length)];
    for (let tries = 0; tries < 80; tries++) {
      const a = Array.from({ length: nb }, pick);
      const on = a.reduce((s, c) => s + HR_CELLS[c].filter(Boolean).length, 0);
      if (on < 3 || new Set(a).size < Math.min(2, L.cells.length) || !HR_CELLS[a[0]].some(Boolean)) continue;
      // two others, each one beat different from the answer, on different beats
      const beats = Array.from({ length: nb }, (_, i) => i).sort(() => rnd() - 0.5), outs = [];
      for (const b of beats) {
        if (outs.length === 2) break;
        const alts = L.cells.filter((c) => HR_CELLS[c].join('') !== HR_CELLS[a[b]].join('') && !(b === 0 && !HR_CELLS[c].some(Boolean)));
        if (!alts.length) continue;
        const o = a.slice(); o[b] = alts[Math.floor(rnd() * alts.length)];
        if (o.reduce((s, c) => s + HR_CELLS[c].filter(Boolean).length, 0) < 2 || outs.some((x) => hrKey(x) === hrKey(o))) continue;
        outs.push(o);
      }
      if (outs.length < 2) continue;
      const choices = [a, ...outs].sort(() => rnd() - 0.5);
      return { want: hrKey(a), bar: a, choices };
    }
    return null;
  }
  /** A rhythm drawn the way the strum lane is: a box per beat, cut into its subdivision, a stroke where a strum starts. */
  function hrLane(bar) {
    const bars = [];
    for (let b0 = 0; b0 < bar.length; b0 += 4) bars.push(bar.slice(b0, b0 + 4));
    return l('span', { class: 'px-hr-lanes' }, bars.map((bb) => l('span', { class: 'px-hr-lane' }, bb.map((c, b) => {
      const v = HR_CELLS[c], n = v.length, lab = n === 1 ? [String(b + 1)] : n === 2 ? [String(b + 1), '&'] : n === 3 ? [String(b + 1), '&', 'a'] : [String(b + 1), 'e', '&', 'a'];
      return l('span', { class: `px-hr-beat n-${n}` }, v.map((on, k) => l('span', { class: `px-hr-cell${on ? ' is-on' : ''}` }, l('i'), l('small', null, lab[k]))));
    }))));
  }
  const hrSay = (bar) => bar.map((c, b) => {
    const v = HR_CELLS[c], n = v.length, lab = n === 1 ? [`${(b % 4) + 1}`] : n === 2 ? [`${(b % 4) + 1}`, 'and'] : n === 3 ? [`${(b % 4) + 1}`, 'and', 'a'] : [`${(b % 4) + 1}`, 'e', 'and', 'a'];
    const on = v.map((x, k) => (x ? lab[k] : null)).filter(Boolean);
    return on.length ? on.join(' ') : 'rest';
  }).join(', ');
  async function hrPlay(bar, L, opt = {}) {
    if (!st.run || st.run.kind !== 'hear' || document.hidden) return;
    const run = st.run;
    run.stop();
    const prompt = run.prompt = {};
    const active = () => st.run === run && run.prompt === prompt && !document.hidden;
    Clock.unlock();
    const mode = await Clock.ready(active);
    if (!mode || !active()) return;
    const ctx = st.api.context.get(), chs = smChords(ctx), c = chs[0], capo = ctx.capo || 0;
    const m = c ? upNotes(c.midis.map((x) => x + capo)) : [52, 59, 64];
    const spb = 60 / (window.IntervalRhythm?.tempo()?.bpm || ctx.tempo || L.tempo), t0 = Clock.now() + 0.15, start = t0 + 4 * spb;
    // Keep upcoming attacks owned by this prompt. Stopping never cuts the
    // release of an earlier note or calls stop on unrelated band playback.
    const queue = [];
    for (let i = 0; i < 4; i++) queue.push([t0+i*spb, T=>Clock.tick(T, i===0, 0.8)]);
    bar.forEach((cell, b) => {
      const v = HR_CELLS[cell], T = start + b * spb;
      queue.push([T, at=>Clock.tick(at, b % 4 === 0, 0.32)]);
      v.forEach((on, k) => { if (on) queue.push([T + (k / v.length) * spb, at=>Clock.strum(m, at, { vel: k ? 0.42 : 0.5, gap: 0.006, down: true, active })]); });
    });
    run.until = start + bar.length * spb;
    const schedule = () => {
      if (!active()) return;
      const now = Clock.now();
      while (queue.length && queue[0][0] <= now + 0.035) {
        const [at,play] = queue.shift();
        if (at >= now - 0.03) play(at);
      }
      if (queue.length) run.timer = setTimeout(schedule, Math.min(100,Math.max(8,(queue[0][0]-now)*1000-24)));
    };
    schedule();
    return start;
  }
  function hrStart(prior) {
    stopAll();
    HR.R = hrRound(prior);
    st.run = { kind:'hear', stop() { this.prompt = null; clearTimeout(this.timer); } };
    hrCheckpoint(HR.R);
    renderHear();
    hrAsk();
  }
  function hrCheckpoint(R) {
    if (typeof st.q?.checkpoint === 'function') st.q.checkpoint({
      level: R.level, seed: R.seed, answers:R.ans.slice(), count:R.qs.length,
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && st.run?.kind === 'hear') st.run.stop();
  });
  function renderHear() {
    const L = HR_LEVELS[HR.level];
    const R = HR.R && HR.R.level === HR.level ? HR.R : null;
    const lv = st.q?.hosted ? null : Ne({ k: 'px-hr-lv', label: 'Level', value: HR.level, size: 'px-levels', options: HR_LEVELS.map((x, i) => ({ value: i, label: x.name })), onChange: (v) => { stopAll(); HR.level = v; HR.R = null; renderHear(); } });
    if (!R) {
      be(st.view, head('By ear · Time', 'Hear the rhythm', null), lv,
        l('section', { class: 'px-card px-hr' },
          l('p', { class: 'px-status' }, `Eight rhythms, ${L.bars === 2 ? 'two bars' : 'one bar'} each, strummed after a bar of clicks. For each, pick the one you heard from three written rhythms.`),
          hrLane(['q', 'ee', 'q', 'ee']),
          l('p', { class: 'px-hint' }, 'A stroke is where a strum starts. Count along out loud: “1 & 2 &”.'),
          l('div', { class: 'px-gorow' }, goKey('px-hr-go', false, () => hrStart(st.q?.resume), st.q?.resume?.answers?.length ? 'Resume' : 'Start'))));
      return;
    }
    if (R.i >= R.qs.length) {
      const got = R.ans.filter(Boolean).length;
      be(st.view, head('By ear · Time', 'Hear the rhythm', null), lv,
        l('section', { class: 'px-card px-hr' },
          l('p', { class: 'px-verdictline' }, `${got} of ${R.qs.length}.`),
          l('p', { class: 'px-status' }, got >= 7 ? 'That level is yours. Try the next one, or this one faster at a slower count.' : got >= 5 ? 'Close. The misses are usually one beat: listen to where the strums sit against the clicks.' : 'Count out loud while it plays, then go through the choices beat by beat.'),
          l('div', { class: 'px-gorow' }, goKey('px-hr-again', false, () => hrStart(), 'Again'))));
      return;
    }
    const q = R.qs[R.i], a = R.fb;
    const pp = l('div', { class: 'iv-pr-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': R.qs.length, 'aria-valuenow': R.i, 'aria-label': 'Progress' },
      R.qs.map((_, k) => l('span', { class: `iv-pr-pip${k < R.ans.length ? (R.ans[k] ? ' is-ok' : ' is-miss') : ''}${k === R.i ? ' is-now' : ''}` })));
    const choices = l('div', { class: `px-hr-choices${a ? ' is-answered' : ''}`, role: 'group', 'aria-label': 'Rhythms' }, q.choices.map((c, ci) => {
      const key = hrKey(c), right = a && key === q.want, wrong = a && key === a.pick && !a.ok;
      return l('button', { type: 'button', class: `iv-btn px-hr-choice${right ? ' is-right is-ink' : ''}${wrong ? ' is-wrong' : ''}`, 'data-k': `px-hr-${ci}`, 'aria-label': `Rhythm ${ci + 1}: ${hrSay(c)}`,
        onclick: () => {
          if (a) { hrPlay(c, L); return; }
          if (R !== HR.R || R.fb || !st.run) return;
          st.run.stop();
          R.fb = { ok: key === q.want, pick: key };
          R.ans.push(R.fb.ok);
          if (R.fb.ok) feel('snap', 0.6); else feel('miss', 0.3);
          if (R.i === R.qs.length - 1) hrFinish(R); else hrCheckpoint(R);
          renderHear();
        } },
        l('span', { class: 'px-hr-n' }, String(ci + 1)), hrLane(c));
    }));
    be(st.view, head('By ear · Time', 'Hear the rhythm', null), lv,
      l('section', { class: 'px-card px-hr' },
        pp,
        l('p', { class: 'iv-pr-prompt', 'aria-live': 'polite' }, a ? (a.ok ? 'Yes.' : 'Not that one.') : 'Which rhythm did you hear?'),
        l('div', { class: 'iv-row' }, W({ k: 'px-hr-hear', label: 'Hear it again', icon: 'ear', onClick: () => hrPlay(q.bar, L) }),
          W({ k:'px-hr-stop', label:'Stop', icon:'stop', onClick:() => st.run?.stop() })),
        choices,
        a ? l('p', { class: 'px-status' }, a.ok ? `It was ${hrSay(q.bar)}.` : `It was the inked one: ${hrSay(q.bar)}. Press any rhythm to hear it.`) : null,
        a ? l('div', { class: 'px-gorow' }, W({ k: 'px-hr-next', label: R.i === R.qs.length - 1 ? 'See how it went' : 'Next', icon: 'next', kind: 'is-primary', onClick: () => { R.i++; R.fb = null; renderHear(); if (R.i < R.qs.length) hrAsk(); } })) : null));
    a && st.view.querySelector('[data-k="px-hr-next"]')?.focus({ preventScroll: true });
  }
  function hrRound(prior) {
    const resume = prior?.level === HR.level && Number.isInteger(prior.seed) && Array.isArray(prior.answers) &&
      prior.answers.every(v=>typeof v === 'boolean') && prior.answers.length < 8;
    const L = HR_LEVELS[HR.level], seed = resume ? prior.seed : (Date.now() >>> 0) || 7;
    let e = seed; const rnd = () => (e = (e * 1664525 + 1013904223) >>> 0) / 4294967296;
    const qs = [], seen = new Set();
    for (let t = 0; qs.length < 8 && t < 200; t++) { const q = hrMake(L, rnd); if (q && !seen.has(q.want)) { seen.add(q.want); qs.push(q); } }
    const ans = resume && prior.answers.length < qs.length ? prior.answers.slice() : [];
    return { level: HR.level, seed, qs, i:ans.length, ans, fb: null };
  }
  function hrAsk() { const R = HR.R; if (R && R.qs[R.i]) hrPlay(R.qs[R.i].bar, HR_LEVELS[R.level]); }
  function hrFinish(R) {
    const got = R.ans.filter(Boolean).length;
    mem.hear = mem.hear || {}; mem.hear[R.level] = { got, of: R.qs.length, at: Date.now() }; save();
    result('play.hear', got, R.qs.length, null, 'tap', {attemptId:'hear-rhythm/'+R.level+'/'+R.seed, attempt:{seed:R.seed}});
    if (typeof st.q?.checkpoint === 'function') st.q.checkpoint(null);
  }

  // ---- keep the time, on the guitar: the gap click, judged by the player when the click comes back
  function renderTimeSelf() {
    const ctx = st.api.context.get();
    mem.time = mem.time || { level: 0, best: {} };
    if (TM.level === null) TM.level = mem.time.level || 0;
    const lv = TM_LEVELS[TM.level], tempo = timeTempo(ctx), run = st.run && st.run.kind === 'time2' ? st.run : null, gap = !!lv.off;
    const status = l('p', { class: 'px-status', 'aria-live': 'polite' }, run ? 'Getting the click ready…'
      : gap ? `${lv.on} bar${lv.on > 1 ? 's' : ''} of click, ${lv.off} of silence, round and round. Keep strumming through the silence. When the click comes back, say where you were. Four returns make a round.`
        : lv.backbeat ? 'Eight bars. The click plays only 2 and 4: strum all four beats and make the click sit on your 2 and 4.' : 'Eight bars. Strum on every beat with the click.');
    const pp = pips(4, 'px-beatpips');
    const q = l('p', { class: 'px-verdict-q' }, '');
    const opts = gap ? [['with', 'With it', true], ['early', 'Ahead of it'], ['late', 'Behind it']] : [['vanish', 'It vanished', true], ['mostly', 'Mostly'], ['apart', 'I could hear it apart']];
    const ask = l('div', { class: 'px-verdict px-tm-ask', hidden: true }, q, l('div', { class: 'iv-row' }, opts.map(([k, label, ok], j) =>
      W({ k: `px-tm-${k}`, label, icon: j === 0 ? 'check' : null, kind: j === 0 ? 'is-primary is-small' : 'is-small', onClick: () => timeSelfAnswer(!!ok, k) }))));
    const self = (mem.time.self || {})[TM.level];
    const tally = l('p', { class: 'px-tally', 'aria-live': 'polite' }, run && gap ? (run.n ? `${run.got} of ${run.n} returns with it` : 'Strum through the silence.') : self ? `Last time: ${self.got} of ${self.of}${gap ? ' returns with it' : ''}.` : '');
    be(st.view,
      head('With your guitar · Time', 'Keep the time', null),
      Ne({ k: 'px-tm-lv', label: 'Click', value: TM.level, size: 'px-levels', options: TM_LEVELS.map((x, i) => ({ value: i, label: x.name })), onChange: (v) => { stopAll(); TM.level = v; mem.time.level = v; save(); renderTime(); } }),
      l('section', { class: `px-card px-time px-tm-self${run ? ' is-running' : ''}` },
        l('div', { class: 'px-echo-top' }, pp, status),
        ask, tally,
        l('div', { class: 'px-transport' }, stepper('px-ttempo', tempo, 'bpm', (v) => { mem.timeTempo = v; save(); if (!st.run) renderTime(); else { const b = st.view.querySelector('.px-tm-self .px-step-v b'); b && (b.textContent = v); } }, { min: 40, max: 160 }),
          goKey('px-time-go', !!run, () => { if (run) { stopAll(); renderTime(); } else startTimeSelf(); }))),
      l('p', { class: 'px-hint' }, gap ? 'Strum steady eighths on one chord, and count out loud through the silence. The screen goes still in the gaps on purpose: the time has to be in you.' : 'When you are right on it, the click disappears under your strum. If you can hear it next to you, you are early or late.'));
    st.ui = { status, pp, ask, q, tally };
  }
  async function startTimeSelf() {
    stopAll();
    Clock.unlock();
    const ctx = st.api.context.get(), level = TM.level, lv = TM_LEVELS[level], gap = !!lv.off;
    const run = { kind: 'time2', level, tempo: timeTempo(ctx), n: 0, got: 0, asking: false, stop() { this.beats && this.beats.stop(); } };
    st.run = run;
    renderTime();
    const mode = await Clock.ready();
    if (st.run !== run) return;
    if (!mode) { stopAll(); renderTime(); return; }
    try { window.IntervalBand && window.IntervalBand.stop(); } catch {}
    keepAwake();
    adopt('Keep the time', { tempo: run.tempo });
    const spb = 60 / run.tempo, cyc = (lv.on || 8) + (lv.off || 0), marks = [];
    const kindOf = (b) => (gap ? (b % cyc < lv.on ? 'on' : 'off') : 'on');
    run.beats = Beats({ start: Clock.now() + 0.2, onStall: stalled, onBeat: (i, T) => {
      const b = Math.floor(i / 4) - 1, k = i % 4;
      if (b < 0) { Clock.tick(T, k === 0, 0.85); marks.push({ T, b, k, kind: 'pre' }); return T + spb; }
      if (!gap && b >= 8) { marks.push({ T, b, k, kind: 'end' }); return Infinity; }
      const kind = kindOf(b), back = gap && kind === 'on' && b > 0 && kindOf(b - 1) === 'off' && k === 0;
      if (kind === 'on' && (!lv.backbeat || k % 2 === 1)) Clock.tick(T, k === 0 && !lv.backbeat, back ? 0.9 : 0.72);
      marks.push({ T, b, k, kind, back });
      if (marks.length > 64) marks.splice(0, marks.length - 64);
      return T + spb;
    } });
    let shown = null;
    frame(() => {
      const u = st.ui, t = Clock.heard();
      if (!u || !u.status.isConnected) return;
      let m = null;
      for (const x of marks) if (x.T <= t) m = x;
      if (!m || m === shown) return;
      shown = m;
      if (m.kind === 'end') { stopAll(); renderTime(); timeSelfAsk('Eight bars done. Did the click vanish under your strums?'); return; }
      // in the silence the screen goes still: no beat to watch
      lightPips(u.pp, m.kind === 'off' ? -1 : m.k);
      dockBeat(m.kind === 'off' ? -1 : m.k);
      u.status.textContent = m.kind === 'pre' ? `Count-in · ${4 - m.k}` : m.kind === 'off' ? 'Silence. Keep strumming, keep counting.' : m.back ? 'The click is back.' : lv.backbeat ? 'Click on 2 and 4. You play all four.' : 'With the click.';
      if (m.back) timeSelfAsk('The click is back. Where were you?');
    });
  }
  function timeSelfAsk(text) {
    const u = st.ui; if (!u || !u.ask) return;
    u.q.textContent = text; u.ask.hidden = false;
    u.ask.classList.remove('is-ask'); void u.ask.offsetWidth; u.ask.classList.add('is-ask');
    if (st.run) st.run.asking = true; else TM.asking = true;
    feel('tick', 0.5);
  }
  function timeSelfAnswer(ok, k) {
    const lv = TM_LEVELS[TM.level], gap = !!lv.off, u = st.ui;
    if (gap) {
      const run = st.run; if (!run || run.kind !== 'time2' || !run.asking) return;
      run.asking = false; run.n++; if (ok) run.got++;
      u.ask.hidden = true;
      u.tally.textContent = `${run.got} of ${run.n} returns with it`;
      u.status.textContent = ok ? 'Good. Keep going.' : k === 'early' ? 'Ahead: you rushed in the silence. Most people do. Count the “ands” out loud next time.' : 'Behind: you slowed in the silence. Keep the strumming hand moving even when it isn’t touching.';
      try {
        if (window.IVSRS && window.IVSRS.recordHabitTurn) {
          const ms = ok ? 0 : k === 'early' ? -28 : 28;
          window.IVSRS.recordHabitTurn({ tempo: timeTempo(st.api.context.get()), timingMs: ok ? 0 : Math.round(ms * 0.5), turnaroundTimingMs: ms });
        }
      } catch {}
      feel(ok ? 'snap' : 'tick', 0.5);
      if (run.n >= 4) { const got = run.got, of = run.n; stopAll(); timeSelfDone(got, of); }
      return;
    }
    if (!TM.asking) return;
    TM.asking = false;
    timeSelfDone(ok ? 1 : 0, 1, k);
  }
  function timeSelfDone(got, of, k) {
    mem.time.self = mem.time.self || {}; mem.time.self[TM.level] = { got, of, at: Date.now() }; save();
    // judged by the player's own ear (no microphone): self, never verified (12 Dec audit)
    result('play.time', got, of, undefined, 'self');
    renderTime();
    const u = st.ui;
    if (u) u.status.textContent = of === 1 ? (got ? 'Locked to it. Try it a little faster, or move to the next level.' : k === 'mostly' ? 'Nearly. Slow down 8 bpm and try to make it vanish for all eight bars.' : 'Slow down until the click hides under your strum, then build back up.')
      : `${got} of ${of} returns with it. ${got >= 3 ? 'Ready for a longer gap.' : 'Try again; count the beats of the silent bars out loud.'}`;
  }

  // ============================================================ CALL AND ANSWER
  // An improvising partner (partner.js): it plays a phrase, you answer; or you ask and it answers; or you trade.
  function renderAnswer() {
    const helpers = { ...h, st, mem, save, head, stepper, goKey, pips, lightPips, adopt, stopAll, dockBeat, frame, Clock };
    if (window.IVPartner && window.IVPartner.Screen) { window.IVPartner.Screen.render(helpers); return; }
    be(st.view, head('With your guitar · Improvise', 'Call and answer', null), l('section', { class: 'px-card' }, l('p', { class: 'px-status' }, 'Getting your partner ready…')));
    if (!document.querySelector('script[data-iv-partner]')) {
      const sc = document.createElement('script');
      sc.src = 'partner.js'; sc.dataset.ivPartner = '1';
      sc.onload = () => { if (st.id === 'play.answer' && st.view && st.view.isConnected) renderAnswer(); };
      sc.onerror = () => { const p = st.view && st.view.querySelector('.px-status'); if (p) p.textContent = 'The partner couldn’t load. Check your connection and open this page again.'; sc.remove(); };
      document.head.appendChild(sc);
    }
  }

  // ============================================================ cards on the Practice home, routing
  const CSS = `/* Interval · Play. Paper for reading, keys for playing; red is the root, amber is sounding now. */
.px-head { margin-bottom: 14px; }
.px-lede { margin: 6px 0 0; color: var(--iv-ink-2); }
.px-hint { margin: 16px 2px 0; color: var(--iv-ink-3); font-size: 14px; line-height: 1.5; max-width: 62ch; }
.px-note { margin: 0 0 10px; color: var(--iv-ink-3); font-size: 14px; line-height: 1.45; }
.px-card {
  background: var(--iv-surface); border: 1px solid var(--iv-rule); border-radius: var(--iv-radius);
  padding: clamp(14px, calc(3.5*var(--iv-vw,1vw)), 22px); box-shadow: var(--iv-shadow); margin: 12px 0 0;
}
.px-tabs { margin: 14px 0 0; width: 100%; }
.px-tabs button { flex: 1 1 0; }
.px-levels { margin: 0 0 4px; width: 100%; overflow-x: auto; scrollbar-width: none; }
.px-levels::-webkit-scrollbar { display: none; }
.px-levels button { flex: 1 0 auto; white-space: nowrap; }

/* ---- set bar and picker */
.px-setbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--iv-surface); }
.px-setname { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.px-setname strong { font-family: var(--iv-serif); font-size: clamp(19px, calc(5.6*var(--iv-vw,1vw)), 24px); font-weight: 450; letter-spacing: -.01em; line-height: 1.15; text-wrap: balance; }
.px-picker { margin: 10px 0 0; padding: 14px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--iv-paper); display: grid; gap: 14px; }
.px-pickgroup h3 { margin: 0 0 8px; }
.px-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.px-chips.is-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); margin-bottom: 10px; }
.px-chip {
  min-height: 44px; padding: 0 14px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid var(--iv-line); border-radius: 999px; background: var(--fw-key, var(--iv-surface)); color: var(--iv-ink);
  font: inherit; font-size: 15px; cursor: pointer; box-shadow: 0 1px 0 var(--iv-rule);
}
.px-chip small { font-family: var(--fw-mono); font-size: 11px; color: var(--iv-ink-3); }
.px-chip.is-small { min-height: 40px; padding: 0 12px; font-size: 14px; }
.px-chip:hover { border-color: var(--iv-ink-3); }
.px-chip.is-on, .px-chip[aria-pressed="true"] { background: var(--iv-ink); border-color: var(--iv-ink); color: var(--iv-paper); box-shadow: none; }
.px-chip.is-on small { color: inherit; opacity: .75; }
.px-chip:focus-visible { outline: 2px solid var(--iv-focus); outline-offset: 2px; }
.px-pairnav { margin-bottom: 10px; }

/* ---- chord boxes */
.px-box, .px-map { display: block; width: 100%; height: auto; overflow: visible; }
.px-box-name, .px-map-name { font-family: var(--iv-serif); font-size: 21px; fill: var(--iv-ink); }
.px-map-name { font-size: 17px; fill: var(--iv-ink-2); font-style: italic; }
.px-box-str { stroke: var(--iv-ink-3); stroke-width: 1.2; }
.px-box-fret { stroke: var(--iv-line); stroke-width: 1.4; }
.px-box-nut { stroke: var(--iv-ink); stroke-width: 5; stroke-linecap: round; }
.px-box-fr { font-family: var(--fw-mono); font-size: 11px; fill: var(--iv-ink-3); }
.px-box-xo { font-size: 14px; fill: var(--iv-ink-2); font-family: var(--iv-sans); }
.px-box-xo.is-x { fill: var(--iv-ink-3); }
.px-box-deg { font-family: var(--fw-mono); font-size: 11.5px; fill: var(--iv-ink-3); }
.px-box-deg.is-root { fill: var(--iv-accent); font-weight: 700; }
.px-dot-bg, .px-f-bg, .px-f-dia { fill: var(--iv-ink); }
.px-dot.is-root .px-dot-bg { fill: var(--iv-accent); }
.px-dot-t { fill: var(--iv-paper); font-family: var(--iv-sans); font-weight: 700; font-size: 13px; pointer-events: none; }
.px-barre { fill: var(--iv-ink); opacity: .9; }
.px-ghost { fill: none; stroke: var(--iv-b); stroke-width: 1.6; stroke-dasharray: 3 3; }
.px-ghost.is-root { stroke: var(--iv-accent); }

/* ---- prepare: the change chart */
.px-prep, .px-pulse { margin: 12px 0 0; }
.px-prep-grid { display: grid; gap: 18px; align-items: start; }
@media (min-width: 900px) { .px-prep-grid { grid-template-columns: minmax(260px, 340px) 1fr; gap: 32px; } }
.px-prep-fig { width: 100%; max-width: 340px; margin: 0 auto; }
.px-prep .fw-chart.px-cc { width: 100%; box-sizing: border-box; margin: 0; padding: 12px 14px 10px; border-radius: var(--iv-radius); }
.px-cc figcaption { justify-content: center; align-items: baseline; gap: 10px; min-height: 28px; }
.px-cc figcaption b { font-size: 30px; }
.px-legend [hidden] { display: none; }
.px-cc .px-cc-to { color: var(--iv-b); }
.px-cc .px-cc-arrow { font-family: var(--iv-serif); font-size: 20px; color: var(--iv-ink-3); }
.px-cc .fw-chart-svg { max-width: 290px; margin: 6px auto 0; }
.px-cc-pin { fill: none; stroke: var(--iv-ink); stroke-width: 1.2; }
.px-cc-ghost { fill: none; stroke: var(--iv-b); stroke-width: 1.1; stroke-dasharray: 2.3 1.9; }
.px-cc-path { fill: none; stroke: var(--iv-b); stroke-width: 1.15; stroke-linecap: round; }
.px-cc-headp { fill: none; stroke: var(--iv-b); stroke-width: 1.15; stroke-linecap: round; stroke-linejoin: round; }
.px-cc-f { transition: opacity 200ms ease; }
.px-cc-f.is-gone { opacity: 0; }
.px-cc-f.is-lifted { filter: drop-shadow(0 1.6px 1.2px rgba(0, 0, 0, .28)); }
.px-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; margin: 10px 0 0; font-size: 13px; color: var(--iv-ink-3); }
.px-legend span { display: inline-flex; align-items: center; gap: 7px; }
.px-legend i { display: inline-block; flex: none; }
.px-legend .k-stay i { width: 11px; height: 11px; border-radius: 50%; background: var(--iv-ink); box-shadow: 0 0 0 2px var(--iv-paper), 0 0 0 3.2px var(--iv-ink); }
.px-legend .k-move i { width: 18px; height: 1.6px; background: var(--iv-b); position: relative; }
.px-legend .k-move i::after { content: ''; position: absolute; right: -1px; top: -3px; width: 6px; height: 6px; border-top: 1.6px solid var(--iv-b); border-right: 1.6px solid var(--iv-b); transform: rotate(45deg); }
.px-legend .k-ghost i { width: 17px; height: 17px; border-radius: 50%; border: 1.4px dashed var(--iv-b); box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; font-style: normal; font-family: var(--fw-glyph, var(--iv-sans)); font-size: 10px; font-weight: 700; color: var(--iv-b); }
.px-cc-gnum { font-family: var(--fw-glyph, var(--iv-sans)); font-size: 8.4px; font-weight: 700; fill: var(--iv-b); }
.px-prep-btns { display: flex; flex-wrap: wrap; gap: 10px; }
.px-prep-btns .iv-btn { min-height: 48px; }
.px-steps { list-style: none; margin: 18px 0 0; padding: 0; display: grid; gap: 14px; counter-reset: none; }
.px-steps li { display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: start; line-height: 1.45; }
.px-steps-k { display: inline-flex; gap: 4px; min-width: 24px; padding-top: 1px; }
.px-steps-t { color: var(--iv-ink); }
.px-fchip { width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex: none;
  background: var(--iv-ink); color: var(--iv-paper); font-family: var(--fw-glyph, var(--iv-sans)); font-size: 12px; font-weight: 700; }
.px-fchip.k-stay { box-shadow: 0 0 0 2px var(--iv-paper), 0 0 0 3.2px var(--iv-ink); margin: 0 3px; }
.px-fchip.k-move, .px-fchip.k-slide, .px-fchip.k-land { box-shadow: 0 0 0 2px var(--iv-paper), 0 0 0 3.2px var(--iv-b); margin: 0 3px; }
.px-fchip.k-lift { opacity: .5; }
.px-fchip.is-mark { background: transparent; color: var(--iv-ink-3); font-size: 15px; box-shadow: none; }
.px-prep .px-hint { margin-top: 18px; }

/* ---- pulse: two equal slots, the beat rail, one transport row */
.px-stage { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: stretch; }
.px-slot { position: relative; min-width: 0; display: flex; flex-direction: column; gap: 6px; will-change: transform; }
.px-slot-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; padding: 0 4px; min-height: 16px; }
.px-now .iv-kicker { color: var(--iv-ink); }
.px-in { font-family: var(--fw-mono); font-size: 11px; color: var(--iv-ink-3); white-space: nowrap; font-variant-numeric: tabular-nums; }
.px-next.is-ready .px-in { color: var(--iv-ink); font-weight: 700; }
/* the app's own chart, sized up for the stage; the frame and states are the Jam strip's */
.px-slot .fw-chart { width: 100%; margin: 0; box-sizing: border-box; padding: 10px 10px 6px; border-radius: var(--iv-radius); flex: 1; }
.px-slot .fw-chart figcaption b { font-size: 22px; }
.px-slot .fw-chart-svg { max-width: 196px; margin: 2px auto 0; }
/* one light v1: the chord being played carries an ink strip along its top (Jam's rule); the next one, when it is
   about to land, an ink ring. Light stays the strum's own, on the chart's cards. */
.iv .px-now .fw-chart.is-now { box-shadow: inset 0 3px 0 var(--c-ink, var(--iv-ink)), 0 0 0 1px var(--iv-rule); }
.iv .px-next.is-ready .fw-chart { box-shadow: 0 0 0 1.5px var(--c-ink-2, var(--iv-ink-2)); }
.px-fc-ring { fill: none; stroke-width: 1.25; pointer-events: none; }
.px-fc-ring.is-pin { stroke: var(--iv-ink); }
.px-fc-ring.is-pin.is-root { stroke: var(--iv-accent); }
.px-fc-ring.is-ready { stroke: var(--iv-ink); stroke-dasharray: 2.2 1.8; opacity: 0; transition: opacity 120ms ease; }
.px-next.is-ready .px-fc-ring.is-ready { opacity: 1; }
.px-now .px-fc-ring { display: none; }
/* the next chord: anchors ringed in ink; moving fingers get Jam's dashed ring on the last beat before the change */
.px-dot-pin { fill: none; stroke: var(--iv-ink); stroke-width: 2; }
.px-dot.is-root .px-dot-pin { stroke: var(--iv-accent); }
.px-dot-ready { fill: none; stroke: var(--iv-ink); stroke-width: 2; stroke-dasharray: 3.5 3; opacity: 0; transition: opacity 120ms ease; }
.px-next.is-ready .px-dot-ready { opacity: 1; }
/* light: added under the ink, never painted on it. A lamp's pool (cos/r^2, screen) that holds still and decays
   with the string; it does not grow, and nothing is painted amber (light rule v1) */
.px-halo { opacity: 0; mix-blend-mode: screen; pointer-events: none; }
.px-pool-s { stop-color: var(--lamp, var(--fw-live, #EB9F37)); }
.px-halo.is-lit { animation: px-halo 760ms cubic-bezier(.12, .62, .3, 1) both; }
.px-halo.is-lit.is-soft { animation-name: px-halo-soft; animation-duration: 420ms; }
@keyframes px-halo { 0% { opacity: 1; } 100% { opacity: 0; } }
@keyframes px-halo-soft { 0% { opacity: .55; } 100% { opacity: 0; } }
.px-box-str.is-mute { stroke-dasharray: 2 3; opacity: .55; }
.px-box-str.is-lit { animation: px-string 640ms ease-out both; }
.px-box-str.is-lit.is-soft { animation-duration: 360ms; }
@keyframes px-string { 0% { stroke-width: 2.4; } 100% { stroke-width: 1.2; } }
/* the beat rail: the dock's beat meter at full size, numbered, with the chords tagged where they land */
.px-rail { margin: 16px 3px 0; }
.px-rail-tags, .px-rail-cells { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr .72fr; gap: 3px; }
.px-rail-tags { margin-bottom: 6px; }
.px-rail-tags .px-tag:nth-child(5) { padding-left: 6px; }
.px-rail-cells { align-items: end; }
.px-tag { height: 26px; display: flex; align-items: center; justify-content: center; font-family: var(--iv-serif); font-size: 17px; line-height: 1; color: var(--iv-ink-3); }
.px-tag.has { color: var(--iv-ink-2); }
.px-tag.is-now { color: var(--iv-ink); font-weight: 600; }
.px-tag.is-past { opacity: .4; }
.px-tag.is-next { color: var(--iv-ink-2); font-weight: 600; }
.px-cell { position: relative; z-index: var(--z-base); grid-row: 1; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 9px;
  background: transparent; transition: background-color 220ms ease-out, box-shadow 220ms ease-out; }
.px-cell:nth-child(1) { grid-column: 1; } .px-cell:nth-child(2) { grid-column: 2; } .px-cell:nth-child(3) { grid-column: 3; } .px-cell:nth-child(4) { grid-column: 4; } .px-cell:nth-child(5) { grid-column: 5; }
/* the bar is a sunken tray of keys, the app's segmented control; the next downbeat waits outside it */
.px-rail-cells::before { content: ''; align-self: stretch; grid-row: 1; grid-column: 1 / 5; margin: -3px; border-radius: 12px; background: var(--iv-sunken); box-shadow: var(--fw-tray, inset 0 1px 2px rgba(0, 0, 0, .12)); }
.px-cell b { font-family: var(--fw-mono); font-size: 13px; font-weight: 500; color: var(--iv-ink-3); font-variant-numeric: tabular-nums; transition: color 220ms ease-out; }
.px-cell.is-one b { color: var(--iv-ink); font-weight: 700; }
.px-cell.is-one::after { content: ''; position: absolute; left: 50%; bottom: 5px; width: 12px; height: 2px; margin-left: -6px; border-radius: 1px; background: currentColor; color: var(--iv-ink-3); }
/* one light v1: the rail counts, so it is ink and depth, never light. The beat you are on is a key laid in the tray
   (cut paper: a segment chosen inside a well); the beats behind it print a shade darker. */
.px-cell.is-past b { color: var(--iv-ink-2); }
.px-cell.is-now { background: var(--c-raised, var(--iv-surface)); box-shadow: var(--cp-edge, none), var(--cp-laid, var(--iv-shadow)); border: 0 solid transparent; border-image: var(--cp-bi-key) 52 / 26px / 14px stretch; transition: none; }
.px-cell.is-now::after { color: var(--iv-ink-2); opacity: 1; }
.px-cell.is-now b { color: var(--iv-ink); font-weight: 700; transition: none; }
.px-cell.is-ghost { margin-left: 6px; background: transparent; box-shadow: inset 0 0 0 1px var(--iv-rule); }
.px-cell.is-ghost b { color: var(--iv-ink-3); opacity: .7; }
.px-beatbar .ivb-s { width: 13px; height: 9px; }
.px-beatbar .ivb-s.is-one { height: 15px; }
/* transport */
.px-transport { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 16px 0 0; }
.px-tempo { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 14px; background: var(--iv-sunken); box-shadow: var(--fw-tray, inset 0 1px 2px rgba(0, 0, 0, .15)); }
.px-tempo .iv-btn { min-width: 44px; min-height: 44px; box-shadow: none; background: transparent; }
.px-tempo { box-shadow: var(--fw-tray, inset 0 1px 2px rgba(0, 0, 0, .12)); border-radius: 12px; }
.px-tempo-v { display: flex; align-items: baseline; justify-content: center; gap: 4px; min-width: 82px; }
.px-tempo-v b { font-family: var(--fw-num, var(--fw-mono)); font-size: 22px; font-weight: 600; color: var(--iv-ink); font-variant-numeric: tabular-nums; }
.px-tempo-v b.is-bump { animation: px-bump 260ms var(--fw-settle, ease-out); }
@keyframes px-bump { 0% { transform: translateY(-5px); opacity: .3; } 100% { transform: none; opacity: 1; } }
.px-tempo-v small { font-family: var(--fw-mono); font-size: 11px; color: var(--iv-ink-3); }
.iv .px-key { min-height: 50px; padding: 0 22px; font-size: 16px; border-radius: 12px; }
.iv .px-key.is-on, .iv .px-key.is-on:hover { background: var(--iv-surface); color: var(--iv-ink); box-shadow: inset 0 0 0 1.5px var(--iv-ink); }
.px-statline { margin: 10px 2px 0; font-family: var(--fw-mono); font-size: 12px; color: var(--iv-ink-3); font-variant-numeric: tabular-nums; }
.px-pips { display: flex; gap: 7px; }
.px-pip { width: 12px; height: 12px; border-radius: 50%; background: var(--iv-sunken); box-shadow: inset 0 0 0 1px var(--iv-line); transition: background 60ms linear, transform 90ms ease; }
.px-pip:first-child { width: 14px; height: 14px; }
.px-pip.is-on { background: var(--iv-ink); box-shadow: inset 0 0 0 1px var(--iv-ink); }
.px-gorow { display: flex; justify-content: center; margin: 18px 0 4px; }
.px-go { min-width: min(100%, 260px); min-height: 56px; font-size: 17px; border-radius: 14px; }
.iv .px-go.is-on, .iv .px-go.is-on:hover { background: var(--iv-surface); color: var(--iv-ink); box-shadow: inset 0 0 0 1.5px var(--iv-ink); border-color: transparent; }
.px-verdict { margin: 14px 0 0; padding: 12px 0 0; border-top: 1px solid var(--iv-rule); }
.px-verdict-q { margin: 0 0 10px; font-family: var(--iv-serif); font-size: 19px; line-height: 1.3; }
.px-verdict .iv-row { flex-wrap: wrap; gap: 10px; }
.px-opts { display: grid; gap: 14px; margin: 16px 0 0; padding: 14px 0 0; border-top: 1px solid var(--iv-rule); }
.px-opt { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; }
.px-stepper { display: inline-flex; align-items: center; gap: 4px; }
.px-step-v { min-width: 84px; text-align: center; font-family: var(--fw-mono); font-size: 14px; color: var(--iv-ink-2); font-variant-numeric: tabular-nums; }
.px-step-v b { font-size: 18px; color: var(--iv-ink); font-weight: 600; }
.px-keys { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
@media (prefers-reduced-motion: reduce) { .px-slot.is-new .px-box, .px-cell.is-hit::after { animation: none; } }

/* ---- one minute */
.px-omc-boxes { display: flex; justify-content: center; align-items: center; gap: 8px; }
.px-omc-boxes .px-box { width: auto; max-width: 132px; }
.px-swap { font-size: 22px; color: var(--iv-ink-3); }
.px-omc-main { display: grid; justify-items: center; gap: 8px; margin-top: 8px; }
.px-timer { width: min(188px, calc(52*var(--iv-vw,1vw))); height: auto; }
.px-timer-track { fill: none; stroke: var(--iv-sunken); stroke-width: 12; }
.px-timer-arc { fill: none; stroke: var(--iv-ink); stroke-width: 12; stroke-linecap: round; transition: stroke-dasharray 120ms linear; }
.px-timer.is-last .px-timer-arc { stroke: var(--iv-ink); stroke-dasharray: none; }
.px-timer.is-last .px-timer-n { font-weight: 750; }
.px-timer-n { font-family: var(--fw-mono); font-size: 52px; font-weight: 600; fill: var(--iv-ink); font-variant-numeric: tabular-nums; }
.px-timer-u { font-family: var(--fw-mono); font-size: 12px; fill: var(--iv-ink-3); letter-spacing: .06em; text-transform: uppercase; }
.px-enter { width: 100%; max-width: 420px; text-align: center; }
.px-enter .iv-row { justify-content: center; flex-wrap: wrap; gap: 10px; }
.px-enter-row { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 8px 0 14px; }
.px-n { min-width: 2.2ch; font-family: var(--fw-mono); font-size: 46px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.px-spark { margin: 14px 0 0; }
.px-spark svg { width: 100%; max-width: 420px; display: block; margin: 0 auto; }
.px-spark figcaption { text-align: center; font-family: var(--fw-mono); font-size: 12px; color: var(--iv-ink-3); }
.px-spark-g { stroke: var(--iv-line); stroke-dasharray: 3 4; }
.px-spark-gt { font-family: var(--fw-mono); font-size: 10px; fill: var(--iv-ink-3); }
.px-spark-l { fill: none; stroke: var(--iv-ink-2); stroke-width: 1.8; stroke-linejoin: round; }
.px-spark-d { fill: var(--iv-surface); stroke: var(--iv-ink); stroke-width: 1.8; }
.px-spark-d.is-best { fill: var(--iv-ink); }

/* ---- echo */
.px-echo-top { display: flex; align-items: center; gap: 14px; min-height: 30px; }
.px-status { margin: 0; color: var(--iv-ink-2); line-height: 1.35; }
.px-verdictline { margin: 6px 0 0; min-height: 1.4em; font-family: var(--iv-serif); font-size: 20px; line-height: 1.3; }
.px-verdictline.is-ok { color: var(--iv-ink); }
.px-ribbon { display: block; width: 100%; max-width: 620px; height: auto; margin: 10px auto 0; overflow: visible; }
.px-rb-name { font-family: var(--fw-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; fill: var(--iv-ink-3); }
.px-rb-tgt, .px-rb-taps { transition: opacity 200ms ease; }
.px-rb-base { stroke: var(--iv-rule); stroke-width: 1; }
.px-rb-bar { stroke: var(--iv-ink-2); stroke-width: 1.6; }
.px-rb-beat { stroke: var(--iv-line); stroke-width: 1.2; }
.px-rb-num { font-family: var(--fw-mono); font-size: 10px; fill: var(--iv-ink-3); }
.px-rb-note { fill: var(--iv-ink); transition: opacity 200ms ease; }
.px-rb-t { stroke: var(--iv-ink-3); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 2 3; }
.px-rb-note.is-hidden, .px-rb-t.is-hidden { opacity: 0; }
.px-rb-head { stroke: var(--iv-ink); stroke-width: 2; stroke-linecap: round; }
.px-rb-tap { stroke-width: 2; }
.px-rb-tap.g-raw { fill: var(--iv-ink-2); stroke: none; opacity: .7; }
.px-rb-tap.g-on { fill: var(--iv-ink); stroke: none; }
.px-rb-tap.g-close { fill: var(--iv-surface); stroke: var(--iv-ink); }
.px-rb-tap.g-early, .px-rb-tap.g-late { fill: var(--iv-surface); stroke: var(--iv-ink-3); stroke-width: 1.6; }
.px-rb-tap.g-miss { fill: none; stroke: var(--iv-ink-3); stroke-dasharray: 3 2.5; }
.px-rb-tap.g-extra { fill: none; stroke: var(--iv-ink-3); }
.px-pad {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 100%;
  min-height: clamp(132px, calc(24*var(--iv-vh,1vh)), 200px); margin: 16px 0 0; border-radius: 18px; cursor: pointer;
  /* one light v1: a cut-paper key, its shadow baked (CUT_PAPER: keys) */
  border: 0 solid transparent; border-image: var(--cp-bi-key) 52 / 26px / 14px stretch; border-radius: 12px;
  background: var(--c-raised, var(--iv-surface)); color: var(--iv-ink); box-shadow: var(--cp-edge, none);
  touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent;
  transition: transform 50ms ease, box-shadow 50ms ease, background 160ms ease;
}
.px-pad:active, .px-pad.is-hit { transform: translate(.35px, .45px); border-image-source: none; box-shadow: var(--cp-edge, none), var(--cp-press, inset 0 2px 3px rgba(0, 0, 0, .2)); transition: none; }
/* your turn is state, so ink: a strip along the top of the key, like the chord being played */
.px-pad.is-yours { box-shadow: inset 0 3px 0 var(--iv-ink), var(--cp-edge, none); }
.px-pad.is-yours:active, .px-pad.is-yours.is-hit { box-shadow: inset 0 3px 0 var(--iv-ink), var(--cp-edge, none), var(--cp-press, inset 0 2px 3px rgba(0, 0, 0, .2)); }
.px-pad:disabled { opacity: .55; cursor: default; }
.px-pad-t { font-family: var(--iv-serif); font-size: 26px; font-style: italic; }
.px-pad-k { font-family: var(--fw-mono); font-size: 11px; color: var(--iv-ink-3); letter-spacing: .04em; }
@media (hover: none) { .px-pad-k { display: none; } }
.px-tally { margin: 10px 0 0; min-height: 1.3em; color: var(--iv-ink-3); font-size: 14px; text-align: center; }
.px-tune { margin: 10px 0 0; text-align: center; font-size: 13px; color: var(--iv-ink-3); }

/* ---- keep the time (practice v3): each beat a dot, early above the line, late below; silent bars shaded */
.px-trail { display: block; width: 100%; max-width: 620px; height: auto; margin: 12px auto 0; overflow: visible; }
.px-trail-off { fill: var(--iv-ink); opacity: .06; }
.px-trail-band { fill: var(--iv-ink); opacity: .05; }
.px-trail-0 { stroke: var(--iv-line); stroke-width: 1.2; }
.px-trail-t { font-family: var(--fw-mono); font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; fill: var(--iv-ink-3); }
.px-trail-now { stroke: var(--iv-ink-2); stroke-width: 1.4; stroke-linecap: round; opacity: .55; }
.px-trail-d { fill: var(--iv-surface); stroke: var(--iv-ink-2); stroke-width: 1.5; }
.px-trail-d.is-ok { fill: var(--iv-ink); stroke: none; }

/* ---- chord changes, level one: the grip, string by string */
.px-gc-top { display: grid; grid-template-columns: minmax(110px, 150px) 1fr; gap: 14px 18px; align-items: start; }
.px-gc-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.px-gc-row { display: grid; grid-template-columns: auto auto 1fr auto; align-items: center; gap: 4px 12px; min-height: 44px; padding: 4px 10px; border: 1px solid var(--iv-rule); border-radius: 10px; background: var(--iv-paper); }
.px-gc-row.is-now { border-color: var(--iv-ink-2); box-shadow: inset 3px 0 0 var(--iv-ink); }
.px-gc-row.is-ok .px-gc-n::after { content: ' ✓'; }
.px-gc-row.is-miss .px-gc-n { text-decoration: line-through; text-decoration-thickness: 1.5px; }
.px-gc-s { font-family: var(--fw-mono); font-size: 12px; color: var(--iv-ink-3); white-space: nowrap; }
.px-gc-f { font-size: 13px; color: var(--iv-ink-2); white-space: nowrap; }
.px-gc-n { font-family: var(--iv-serif); font-size: 18px; font-weight: 450; }
.px-gc-k { display: flex; gap: 6px; justify-self: end; }
.px-gc-v { justify-self: end; font-size: 13px; color: var(--iv-ink-3); }
.px-gc .iv-row { margin: 12px 0 0; flex-wrap: wrap; }
@media (max-width: 640px) {
  .px-gc-top { grid-template-columns: 1fr; }
  .px-gc-top > :first-child { justify-self: center; max-width: 150px; }
  .px-gc-row { grid-template-columns: auto 1fr auto; }
  .px-gc-f { display: none; }
}
/* the loop with the next chord hidden: the slot keeps its place and says nothing */
.px-hide-next .px-slot.px-next > * { visibility: hidden; }
.px-hide-next .px-slot.px-next { position: relative; }
.px-hide-next .px-slot.px-next::after { content: '?'; position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--iv-serif); font-size: 40px; color: var(--iv-ink-3); }
.px-hide-next .px-rail-tags .px-tag:not(:first-child) { visibility: hidden; }

/* ---- call and answer */
.px-ans-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; }
.px-setlabel { font-family: var(--fw-mono); font-size: 12px; color: var(--iv-ink-3); }
.px-neck { margin: 12px -4px 0; }
.px-ans-live { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin: 12px 0 0; }
.px-ans-meter { display: flex; align-items: center; gap: 14px; }
.px-ans-live .px-go { min-width: 0; min-height: 48px; padding: 0 20px; font-size: 16px; }
.px-answer > .px-status { margin-top: 10px; }
.px-phase { display: inline-flex; border: 1px solid var(--iv-line); border-radius: 999px; overflow: hidden; font-size: 13px; }
.px-phase span { padding: 6px 12px; color: var(--iv-ink-3); transition: background 160ms ease, color 160ms ease; }
.px-phase[data-on="call"] [data-p="call"] { background: var(--iv-ink); color: var(--iv-paper); }
.px-phase[data-on="answer"] [data-p="answer"] { background: var(--iv-ink); color: var(--iv-paper); }
.px-callrow { position: relative; height: 40px; margin: 14px 0 0; border-bottom: 1px solid var(--iv-rule); }
.px-callrow:empty { display: none; }
.px-cb { position: absolute; top: 4px; bottom: 0; width: 1px; background: var(--iv-line); }
.px-cb.is-bar { background: var(--iv-ink-3); width: 1.5px; }
.px-cn {
  position: absolute; top: 8px; height: 26px; min-width: 24px; display: flex; align-items: center; padding: 0 6px; border-radius: 6px;
  background: var(--iv-sunken); color: var(--iv-ink); font-size: 13px; font-weight: 700; box-sizing: border-box; white-space: nowrap; overflow: hidden;
  transition: background 80ms linear, color 80ms linear;
}
.px-cn.is-root { box-shadow: inset 0 0 0 1.5px var(--iv-accent); }
/* a note of the call while it sounds: a lit paper face (the lamp model's face for white stock), ink kept */
.px-cn.is-on { background: radial-gradient(80% 90% at 50% 40%, var(--lamp-face0, #FFF9EC), var(--lamp-face1, #FFDCA6)); color: #1B1916; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lamp, #FEB749) 60%, transparent); transition: none; }
.px-prompt { margin: 16px 0 0; padding: 14px 16px; border-left: 3px solid var(--fw-margin, var(--iv-b)); background: var(--iv-paper); border-radius: 0 var(--iv-radius-s) var(--iv-radius-s) 0; }
.px-prompt.is-new { animation: px-in 360ms var(--fw-settle, ease-out) both; }
@keyframes px-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.px-prompt-t { margin: 4px 0 2px; font-family: var(--iv-serif); font-size: 24px; font-style: italic; line-height: 1.2; }
.px-prompt-d { margin: 0 0 6px; color: var(--iv-ink-2); line-height: 1.45; }
.px-prompt .iv-row { flex-wrap: wrap; gap: 4px 12px; align-items: center; }
@media (prefers-reduced-motion: reduce) { .px-map.is-anim .px-f, .px-now.is-new .px-box, .px-prompt.is-new { transition: none; animation: none; } }

.px-on > * { max-width: 1040px; }
.px-on > .px-card, .px-on > .px-setbar, .px-on > .px-picker, .px-on > .px-tabs, .px-on > .px-levels { margin-left: 0; }

.px-on > .px-pulse { max-width: 620px; }
.px-slot .px-box { max-width: 230px; margin: 0 auto; }

.px-omc-boxes .fw-chart { width: 124px; padding: 8px 8px 4px; }
.px-omc-boxes .fw-chart-svg { max-width: 108px; margin: 0 auto; }

/* ---- practice-chords v1: the set names open the chord book; the chooser types any chord; grips; strum patterns */
.px-setnames { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .28em; }
.px-setchord { color: inherit; text-decoration: none; border-radius: 6px; padding: 0 2px; margin: 0 -2px; }
a.px-setchord { text-decoration: underline; text-decoration-color: var(--iv-rule); text-decoration-thickness: 1px; text-underline-offset: 4px; }
a.px-setchord:hover { text-decoration-color: var(--iv-ink-3); }
a.px-setchord:focus-visible { outline: 2px solid var(--iv-focus); outline-offset: 2px; }
.px-setsep { color: var(--iv-ink-3); font-size: .8em; }
.px-setbest { text-transform: none; letter-spacing: 0; font-weight: 400; color: var(--iv-ink-3); }
.px-acc { font-size: .78em; position: relative; top: -.32em; margin-left: .02em; }
.px-build { display: grid; gap: 10px; }
.px-qwrap { display: grid; gap: 6px; max-width: 520px; }
.px-q { width: 100%; min-height: 48px; padding: 0 14px; border: 1px solid var(--iv-line); border-radius: 12px; background: var(--fw-key, var(--iv-surface)); color: var(--iv-ink); font: inherit; font-size: 16px; -webkit-appearance: none; appearance: none; }
.px-q:focus-visible { outline: 2px solid var(--iv-focus); outline-offset: 1px; }
.px-qhint { min-height: 22px; font-size: 14px; color: var(--iv-ink-3); }
.px-qadd { display: inline-flex; align-items: baseline; gap: 6px; min-height: 40px; padding: 0 12px; border: 1px solid var(--iv-line); border-radius: 10px; background: var(--fw-key, var(--iv-surface)); color: var(--iv-ink-2); font: inherit; font-size: 14px; cursor: pointer; }
.px-qadd b { font-family: var(--iv-serif); font-weight: 500; font-size: 18px; color: var(--iv-ink); }
.px-mine { display: grid; gap: 10px; }
.px-mine-acts { flex-wrap: wrap; gap: 8px; }
.px-mine-empty { margin: 0; }
.px-chips.is-grid .px-chip { padding: 0 8px; }
.px-chips.is-grid .px-chip small { font-family: var(--iv-serif); font-size: 12px; }
/* a chord over its numeral, so Fmaj7 over IVmaj7 fits a quarter of a phone */
.px-chips.is-grid.is-stack .px-chip { flex-direction: column; gap: 1px; min-height: 52px; padding: 4px 6px; line-height: 1.1; }
.px-chips.is-grid.is-stack .px-chip small { font-size: 11.5px; white-space: nowrap; }
/* grips: the chord book's shapes, one card per chord */
.px-grips { margin: 18px 0 0; padding: 14px 0 0; border-top: 1px solid var(--iv-rule); }
.px-grips-h { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; margin: 0 0 10px; }
.px-grips-h h3 { margin: 0; }
.px-grips-h .px-note { margin: 0; }
.px-grips-row { display: flex; gap: 10px; overflow-x: auto; padding: 2px 2px 8px; scrollbar-width: none; scroll-snap-type: x proximity; }
.px-grips-row::-webkit-scrollbar { display: none; }
.px-grip { flex: 0 0 auto; width: 168px; display: grid; gap: 4px; padding: 10px 8px 6px; border: 1px solid var(--iv-rule); border-radius: var(--iv-radius); background: var(--iv-surface); scroll-snap-align: start; }
.px-grip-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; padding: 0 4px; }
.px-grip-name { font-family: var(--iv-serif); font-size: 21px; font-weight: 450; color: var(--iv-ink); text-decoration: none; }
a.px-grip-name { text-decoration: underline; text-decoration-color: var(--iv-rule); text-underline-offset: 4px; text-decoration-thickness: 1px; }
.px-grip-n { font-family: var(--fw-mono); font-size: 11px; color: var(--iv-ink-3); font-variant-numeric: tabular-nums; }
.px-grip-fig { display: grid; place-items: center; min-height: 120px; }
.px-grip-fig .fw-chart { width: 116px; margin: 0; }
.px-grip-fig .fw-chart figcaption { display: none; }
.px-grip-ctl { display: grid; grid-template-columns: 44px 1fr 44px; align-items: center; }
.px-grip-ctl .iv-btn { min-width: 44px; min-height: 44px; padding: 0; justify-content: center; }
.px-grip-l { text-align: center; font-size: 12.5px; line-height: 1.25; color: var(--iv-ink-2); }
/* strum along: the pattern chooser */
.px-opt-strum { display: grid; gap: 8px; justify-content: stretch; }
.px-strum { display: grid; gap: 8px; min-width: 0; }
.px-strum-keys { display: flex; flex-wrap: wrap; gap: 8px; }
.px-strum-key { flex: none; flex-direction: column; gap: 0; min-height: 52px; padding: 4px 14px; line-height: 1.2; }
.px-strum-arrows { font-family: var(--fw-mono); font-size: 12px; letter-spacing: .06em; color: var(--iv-ink-3); white-space: nowrap; }
.px-strum-arrows.is-16 { font-size: 10px; letter-spacing: 0; }
.px-strum-key.is-on .px-strum-arrows { color: inherit; opacity: .8; }
.px-strum-blurb { margin: 0; max-width: 62ch; font-size: 14px; line-height: 1.45; color: var(--iv-ink-2); }
.px-strum-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
/* the lane: one bar of the pattern under the beats it belongs to */
.px-lanehost:empty { display: none; }
.px-lanehost { margin: 8px 0 0; }
.px-lane { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr .72fr; gap: 3px; }
.px-lane-beat { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px; }
.px-lane.g-16 .px-lane-beat { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; }
.px-lane.g-12 .px-lane-beat { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; }
.px-lane-end { margin-left: 6px; }
.px-lane-cell { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 0; height: 46px; border-radius: 8px; color: var(--iv-ink); background: transparent; border: 0; padding: 0; font: inherit; }
/* one light v1: the lane is a one-line drum staff (the drum machine's grammar). Strokes are printed arrows on a
   printed line; a rest is a dot of ink. The slot being played is marked in ink (a faint column, its count in full
   ink); a strum that sounds lays the lamp's pool under its printed arrow, screen-blended, decaying with the strum.
   The arrow keeps its ink. Nothing is painted amber. */
.px-lane-beat { position: relative; }
.px-lane-beat::before { content: ''; position: absolute; left: 0; right: 0; top: 17px; height: 1px; background: color-mix(in srgb, var(--iv-ink) 18%, transparent); pointer-events: none; }
.px-lane-a, .px-lane-c { position: relative; z-index: var(--z-base); }
.px-lane-a { font-size: 19px; line-height: 1; font-weight: 500; }
.px-lane-c { font-family: var(--fw-mono); font-size: 10.5px; line-height: 1; color: var(--iv-ink-3); }
.px-lane.g-16 .px-lane-a { font-size: 15px; }
.px-lane.g-16 .px-lane-c { font-size: 9px; }
.px-lane.g-12 .px-lane-a { font-size: 17px; }
.px-lane.g-12 .px-lane-c { font-size: 9px; }
.px-lane-cell.is-beat .px-lane-c { color: var(--iv-ink-2); font-weight: 600; }
.px-lane-cell.is-miss .px-lane-a { color: transparent; }
.px-lane-cell.is-miss::before { content: ''; position: absolute; left: 50%; top: 17px; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: color-mix(in srgb, var(--iv-ink) 34%, transparent); z-index: var(--z-base); }
.px-lane-cell.is-miss.is-beat::before { width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px; background: color-mix(in srgb, var(--iv-ink) 52%, transparent); }
.px-lane-cell.is-acc .px-lane-a { font-weight: 800; }
.px-lane-cell.is-acc::before { content: ''; position: absolute; top: 2px; left: 50%; z-index: var(--z-base); width: 10px; height: 2px; margin-left: -5px; border-radius: 1px; background: var(--iv-ink); }
.px-lane-cell.is-chunk .px-lane-a { color: var(--iv-accent, #a83c2a); font-weight: 800; }
.px-lane-cell.is-thumb .px-lane-a, .px-lane-cell.is-pick .px-lane-a { font-family: var(--fw-mono); font-size: 13.5px; font-weight: 700; }
.px-lane-cell.is-fan .px-lane-a { font-weight: 700; letter-spacing: -.04em; }
.px-lane-cell.is-now { background: color-mix(in srgb, var(--iv-ink) 7%, transparent); }
.px-lane-cell.is-now .px-lane-c { color: var(--iv-ink); font-weight: 700; }
.px-lane-cell::after { content: ''; position: absolute; z-index: 0; left: 50%; top: 17px; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; pointer-events: none; opacity: 0;
  mix-blend-mode: screen; background: var(--iv-pool, radial-gradient(closest-side, #FEB749, transparent)); }
.px-lane-cell.is-now.is-sounding::after { animation: iv-lamp 640ms cubic-bezier(.12, .62, .3, 1) both; }
.px-lane.g-16 .px-lane-cell::after { width: 48px; height: 48px; margin: -24px 0 0 -24px; }
/* your own pattern: the same staff, written by tapping. A slot under the finger takes ink's shade, as a drum step does */
.px-lane.is-edit .px-lane-cell { cursor: pointer; -webkit-tap-highlight-color: transparent; }
.px-lane.is-edit .px-lane-cell.is-miss .px-lane-a { color: color-mix(in srgb, var(--iv-ink) 22%, transparent); }
.px-lane.is-edit .px-lane-cell.is-miss::before { display: none; }
.px-lane.is-edit .px-lane-cell:active { background: color-mix(in srgb, var(--iv-ink) 10%, transparent); }
.px-lane.is-edit .px-lane-cell:focus-visible { outline: 2px solid var(--iv-ink); outline-offset: -2px; }
.px-lane.is-edit.g-16 { grid-template-columns: 1fr 1fr; row-gap: 6px; column-gap: 8px; }
.px-lane.is-edit.g-16 .px-lane-end { display: none; }
.px-lane.is-edit.g-16 .px-lane-beat { gap: 3px; }
/* the phone paused the sound: one key to wake it */
.iv .px-wake { width: 100%; justify-content: center; margin: 0 0 12px; min-height: 48px; white-space: normal; text-align: center; }
/* a pressed toggle keeps its words readable */
.iv .px-air[aria-pressed="true"] .iv-btn-t, .iv .px-air[aria-pressed="true"] .iv-ico { color: var(--c-ink, var(--iv-ink)); }
@media (prefers-reduced-motion: reduce) { .px-lane-cell { transition: none; } .px-lane-cell.is-now.is-sounding::after { animation-duration: 1ms; } }
/* practice fixes v1 (1 Dec 2026): Strumming, Hear the rhythm, Keep the time on the guitar */
.px-lane.g-12 .px-lane-beat { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; }
.px-lane.g-12 .px-lane-a { font-size: 16px; }
.px-lane.g-12 .px-lane-c { font-size: 9px; letter-spacing: -.02em; }
.px-lane.g-12 .px-lane-cell::after { width: 52px; height: 52px; margin: -26px 0 0 -26px; }
.px-sm-pats { display: flex; flex-wrap: nowrap; width: max-content; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.px-sm-pats::-webkit-scrollbar { display: none; }
.px-sm-pats > button { flex-shrink: 0; }
.px-sm-lanehost { margin: 10px 0 4px; }
/* your turn: Interval's guitar is out, so its arrows step back to a print you follow, not a part you hear */
.px-sm-lanehost.is-yours .px-lane-cell.is-hit .px-lane-a { color: var(--iv-ink-2); }
.px-sm-gear { margin: 10px 0 0; font-size: var(--iv-t-s); font-weight: 600; color: var(--iv-ink-2); }
.px-sm-chord { margin: 6px 0 12px; font-size: var(--iv-t-k); color: var(--iv-ink-2); white-space: pre-wrap; }
.px-sm-chord b { color: var(--iv-ink); font-weight: 650; }
.px-sm .px-transport, .px-tm-self .px-transport { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 6px 0 0; }
.px-verdict-q.is-ask, .px-tm-ask.is-ask { animation: px-ask 420ms cubic-bezier(.2, .7, .2, 1); }
@keyframes px-ask { from { transform: translateY(-4px); opacity: .4; } to { transform: none; opacity: 1; } }
.px-tm-ask[hidden] { display: none; }
.px-tm-ask { margin: 12px 0 4px; }
.px-hr .iv-pr-progress { margin: 0 0 10px; }
.px-hr-choices { display: grid; gap: 12px; margin: 12px 0; }
.iv .px-hr-choice.iv-btn { display: grid; grid-template-columns: 22px minmax(0, 1fr); align-items: center; gap: 10px; width: 100%; min-height: 64px; padding: 10px 12px; text-align: left; white-space: normal; }
.px-hr-n { font-size: var(--iv-t-s); font-weight: 650; color: inherit; opacity: .7; }
.px-hr-choices.is-answered > .px-hr-choice:not(.is-right):not(.is-wrong) { opacity: .5; }
.px-hr-choices > .px-hr-choice.is-wrong { text-decoration: line-through; text-decoration-color: var(--c-root, #C9452B); }
.px-hr-lanes { display: grid; gap: 6px; min-width: 0; }
.px-hr-lane { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; min-width: 0; }
.px-hr-beat { display: grid; gap: 1px; padding: 0 2px; border-left: 1.5px solid color-mix(in srgb, currentColor 55%, transparent); min-width: 0; }
.px-hr-beat.n-1 { grid-template-columns: 1fr; } .px-hr-beat.n-2 { grid-template-columns: repeat(2, 1fr); } .px-hr-beat.n-3 { grid-template-columns: repeat(3, 1fr); } .px-hr-beat.n-4 { grid-template-columns: repeat(4, 1fr); }
.px-hr-cell { display: grid; justify-items: start; gap: 3px; min-width: 0; }
.px-hr-cell i { display: block; width: 3px; height: 20px; border-radius: 1.5px; background: transparent; box-shadow: inset 0 -1.5px 0 color-mix(in srgb, currentColor 30%, transparent); }
.px-hr-cell.is-on i { background: currentColor; box-shadow: none; }
.px-hr-cell small { font-family: var(--fw-mono); font-size: 11px; line-height: 1; color: inherit; opacity: .62; white-space: nowrap; }
.px-hr-cell.is-on small { opacity: 1; font-weight: 650; }
.px-hr > .px-hr-lanes { margin: 12px 0; }
`;
  function ensureCss() { if (!document.getElementById('px-style')) { const s = document.createElement('style'); s.id = 'px-style'; s.textContent = '@layer views{' + CSS + '}'; document.head.appendChild(s); } }
  ensureCss();
  // practice-home v2: the menu (titles, what each is, icons) is the shell's (PX_MENU in 16-module.js); this file
  // answers with each session's status line (pxLine) and draws the sessions themselves.
  const IDS = ['play.changes', 'play.echo', 'play.answer', 'play.time', 'play.strum', 'play.hear'];
  function lastLine(id, ctx) {
    if (id === 'play.changes') { const f = fam(ctx), s = ownSet(ctx), r = (mem.ch || {})[setKey(f, s)], o = r && r.omc && r.omc.slice(-1)[0]; return `${s.map(pretty).join(s.length === 2 ? ' ⇄ ' : ' → ')}${o ? ` · last minute ${o.n}` : r && r.best ? ` · clean at ${r.best} bpm` : ''}`; }
    if (id === 'play.echo') return mem.echo && mem.echo.last ? mem.echo.last.replace('Last session: ', 'Last time ') : LEVELS[(mem.echo && mem.echo.level) || 0].name;
    if (id === 'play.time') return TM_LEVELS[(mem.time && mem.time.level) || 0].name;
    if (id === 'play.strum') return SM_LEVELS[SM.level].name;
    if (id === 'play.hear') return HR_LEVELS[HR.level].name;
    const pm = mem.partner;
    if (pm && window.IVPartner && window.IVPartner.Screen) { try { const ps = window.IVPartner.Screen.settings(); return `${ps.tune ? ps.tune.name : 'Twelve-bar blues'} · ${window.IVPartner.Brain.PERSONAS[ps.persona].name.toLowerCase()} partner`; } catch {} }
    return 'Twelve-bar blues · a blues partner · nothing graded';
  }
  function computeLoopSet() {
    if (!st.api) return null;
    const ctx = st.api.context.get(), f = fam(ctx), kc = keyChords(ctx).filter((c) => gripOf(c.name, f)), by = Object.fromEntries(kc.map((c) => [c.i, c.name]));
    const isMin = /minor|dorian|phrygian|aeolian|blues/i.test(ctx.scale || '');
    const order = isMin && [0, 5, 2, 6].every((i) => by[i]) ? [0, 5, 2, 6] : [0, 4, 5, 3].every((i) => by[i]) ? [0, 4, 5, 3] : null;
    const four = order ? order.map((i) => by[i]) : kc.slice(0, 4).map((c) => c.name);
    return four.length >= 3 ? four : null;
  }
  return {
    pxLine: (id, ctx) => lastLine(id, ctx || st.api.context.get()),
    pxRoute(view, id, q) {
      // practice v3: the exercise page hosts a drill with its level's settings (q); without q, the address's own
      q = q || Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || ''));
      leaveLesson();
      const was = JSON.stringify([CH.mode, CH.hide, CH.loopSet, EC.level, TM.level, SM.level, HR.level]);
      if (id === 'play.changes' && st.api) {
        if (q.mode && ['grip', 'prep', 'pulse', 'omc'].includes(q.mode)) CH.mode = q.mode;
        CH.hide = !!+q.hide;
        CH.loopOn = !!+q.loop;
        CH.loopSet = CH.loopOn ? computeLoopSet() : null;
        if (CH.mode === 'grip') CH.grip = CH.grip || { ci: 0, marks: {} };
      }
      if (id === 'play.echo' && q.level != null && LEVELS[+q.level]) { EC.level = +q.level; EC.adapt = false; }
      if (id === 'play.time' && q.level != null && TM_LEVELS[+q.level]) TM.level = +q.level;
      if (id === 'play.strum' && q.level != null && SM_LEVELS[+q.level]) { if (SM.level !== +q.level) SM.pat = (mem.strumPat || {})[+q.level] || null; SM.level = +q.level; }
      if (id === 'play.hear' && q.level != null && HR_LEVELS[+q.level]) { if (HR.level !== +q.level) HR.R = null; HR.level = +q.level; }
      // iv-chords v1: #/practice/changes?set=C,G opens the drill on that pair (the chord pages send you here)
      let picked = JSON.stringify([CH.mode, CH.hide, CH.loopSet, EC.level, TM.level, SM.level, HR.level]) !== was;
      try {
        const want = id === 'play.changes' && !CH.loopSet ? q.set : null;
        if (want && st.api) {
          const f = fam(st.api.context.get()), s = want.split(',').map((x) => x.trim()).filter(Boolean);
          if (s.length >= 2 && s.length <= 4 && s.every((n) => gripOf(n, f)) && (!mem.sets || !mem.sets[f] || mem.sets[f].join() !== s.join())) {
            stopAll(); mem.sets = mem.sets || {}; mem.sets[f] = s; save(); if (!q.mode) CH.mode = 'prep'; CH.picking = false; CH.grip = null; picked = true;
          }
        }
      } catch (e) {}
      const qChanged = JSON.stringify(st.q || {}) !== JSON.stringify(q || {});
      const changed = st.id !== id || st.view !== view || picked || qChanged;
      if (changed) stopAll();
      if (changed && id === 'play.hear') HR.R = null;
      st.view = view; st.id = id; st.q = q;
      view.classList.add('px-on');
      if (changed) { const m = document.getElementById('iv-main'); m && (m.scrollTop = 0); }
      rerender = id === 'play.changes' ? renderChanges : id === 'play.echo' ? renderEcho : id === 'play.time' ? renderTime : id === 'play.strum' ? renderStrum : id === 'play.hear' ? renderHear : renderAnswer;
      if (changed || !st.run) rerender();
      return true;
    },
    pxKnown: (id) => IDS.includes(id),
    /** lesson v1: Chord changes' own stage in a lesson (readtools.js). q: set "Em,Am" (two to four chords the book
     *  grips on the instrument in hand), mode "prep" (What stays) or "pulse" (Strum along), every 1|2|4 beats, tempo,
     *  strum (a preset id; "change" by default), title and href for the dock. False when the chords have no grip
     *  here; 'busy' while another drill is sounding (one at a time). A card drawn again while its own drill runs is
     *  left alone. */
    pxLesson(view, q = {}) {
      const f = fam(st.api.context.get());
      const set = String(q.set || '').split(',').map((x) => x.trim()).filter(Boolean);
      if (set.length < 2 || set.length > 4 || !set.every((n) => gripOf(n, f))) return false;
      if (st.run) return st.view === view ? true : 'busy';
      const mode = q.mode === 'prep' ? 'prep' : 'pulse', every = [1, 2, 4].includes(+q.every) ? +q.every : 4;
      const key = JSON.stringify([set, mode, every, q.tempo, q.strum]);
      const L = view.__pxLesson && view.__pxLesson.key === key ? view.__pxLesson : {
        key, set,
        strum: STRUM_BY[q.strum] && q.strum !== 'custom' ? q.strum : 'change',
        ch: { mode, bpc: every, tempo: clamp(+q.tempo || 60, 30, 200), hide: false, loopSet: null, picking: false, pi: 0 },
        dock: { owner: q.title ? `Lesson · ${q.title}` : 'Lesson', place: 'library', href: q.href || location.hash },
      };
      view.__pxLesson = L;
      claimLesson(view, L);
      renderChanges();
      return true;
    },
    pxStop() { if (CH.lesson) return; stopAll(); try { CH.grip && CH.grip.off && CH.grip.off(); } catch {} st.id = null; st.view && st.view.classList.remove('px-on', 'px-hide-next'); },
    pxOnset: (t, db) => micOnset(t, db),
    pxContext() { if (CH.loopOn) CH.loopSet = computeLoopSet(); if (st.id) { if (st.run) stopAll(); rerender(); } },
    pxTest: { SM_LEVELS, HR_LEVELS, HR_CELLS, hrMake, hrKey, hrRound, smChords, SM, HR, timeSelfAnswer,
      timePlan, timeGrade, timeWords, TM_LEVELS, chord, changes, sayChange, GRIPS, OPEN, QUAL, judge, makePattern, LEVELS, keyChords, Clock, STRUM_PRESETS, strumNow, regrid, upNotes, bookGrips, gripOf, mem: () => mem },
  };
};
