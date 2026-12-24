/* One Shape · what is on the neck, as plain data. Whatever draws it only has to read this.
   The form is the one dev/render/face/SCENE.md describes, so the photorealistic neck can take it as it is.
   Three optional extras, for a drawer that can use them: a note's `id` and `from` (so a piece can be followed from
   its old place), and a string's `shift` (how many frets its paper has slid, for Straighten). globalThis.OneShape.scene */
(function (G) {
  'use strict';
  const { mod, isRun, nameOf, note, spell } = G.OneShape.theory, SHARP = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

  /* a note keeps its name while it stays on its string, so the same piece can be followed from picture to picture */
  const per = st => st.hold === 'scale' ? 3 : 2, ident = (st, x, ds = 0) => isRun(st.hold) && st.cells ? `c${x.slot}` : isRun(st.hold) ? `${x.s - ds}:${mod(x.slot, per(st))}` : `s${x.s - ds}`;
  function follow(T, a, b, ds = 0) {                                        // each note now, beside the note it was
    if (!a || a.hold !== b.hold) return []; const was = new Map(T.notes(a).map(x => [ident(a, x), x]));
    return T.notes(b).map(x => { const f = was.get(ident(b, x, ds)); return f && { a: f, b: x, id: ident(b, x) }; }).filter(Boolean);
  }

  /* what a move leaves on the paper: the notes that changed, the notes that stayed, and where the changed ones came from */
  function marks(T, a, b, how = {}) {
    const ds = how.ds || 0, pairs = follow(T, a, b, ds), out = { pairs, changed: new Set(), stay: new Set(), from: [] }; if (!pairs.length || how.back) return out;
    const seen = pairs.filter(p => p.a.ok && p.b.ok), at = (p, u, s) => out.from.push({ id: p.id, s, u, f: u + T.slip[s], to: p.b }), run = isRun(b.hold);
    if (b.keep === 'shape' && ds && !how.straight) for (const p of seen) { const d = T.slip[p.a.s] - T.slip[p.b.s]; if (d) at(p, p.b.u + d, p.b.s); }
    if (b.keep === 'key') {
      const l = seen.filter(p => !p.b.drone), r = l.find(p => p.b.j === 0) || l[0], d = r ? r.b.u - r.a.u : 0, bent = l.filter(p => p.b.j === p.a.j && p.b.u - p.a.u !== d && Math.abs(p.b.u - p.a.u - d) < 3);
      if (bent.length <= seen.length / 2) for (const p of bent) { at(p, p.a.u + d, p.b.s); out.changed.add(p.id); }
    }
    if (b.keep === 'hand' && b.hold !== 'scale') {
      const went = seen.filter(p => p.a.p !== p.b.p), one = new Set(went.map(p => mod(p.b.p, 12))).size === 1;
      for (const p of went) { at(p, p.a.u, p.a.s); if (one) out.changed.add(p.id); } if (!run) for (const p of seen) if (p.a.p === p.b.p) out.stay.add(p.id);
    }
    if (b.keep === 'notes') { const was = T.notes(a).filter(x => x.ok); for (const x of T.notes(b)) if (x.ok && was.some(q => q.s === x.s && q.p === x.p)) out.stay.add(ident(b, x)); }
    if (b.keep === 'rest') for (const p of seen) if (p.a.p !== p.b.p) { at(p, p.a.u, p.a.s); out.changed.add(p.id); }
    const here = new Set(T.lay(b).filter(x => x.ok).map(x => x.s + ':' + x.f)); for (const m of out.from) m.taken = here.has(m.s + ':' + m.f);
    return out;
  }

  /* one note as it should look */
  function dress(T, st, x, m, o = {}) {
    const id = ident(st, x), within = !!st.light || st.hold === 'scale' && st.chord != null, quiet = within && !x.drone && (x.role === 'rest' || x.role === 'home');
    const role = x.role === 'root' ? 'root' : m && m.changed.has(id) ? 'colour' : x.role === 'home' ? 'home' : quiet ? 'scale' : 'tone';
    return { id, s: x.s, f: x.f, midi: x.p, name: x.name, degree: x.num, role, solid: !quiet, label: o.letters ? x.name : x.num, hidden: !!(o.cover && (x.role !== 'root' || o.cover === 'nothing') && !(o.seen && o.seen.has(id))), ring: m && m.stay.has(id) ? 'held' : null };
  }
  const WORDS = { root: 'chord root', home: 'home of the key', tone: 'chord tone', colour: 'the note that changed', scale: 'rest of the scale' };

  function scene(T, st, m, o = {}) {
    const notes = T.notes(st).filter(x => x.ok).map(x => dress(T, st, x, m, o)).filter(n => !n.hidden).map(({ hidden, ...n }) => Object.assign({ sub: null, finger: null, hue: null, dim: false, homeCue: false }, n)), ink = [], old = [];
    for (const g of m ? m.from : []) {
      const n = notes.find(q => q.id === g.id); if (n) n.from = [g.s, g.f]; else continue; ink.push({ t: 'line', pts: [[g.s, g.f], [g.to.s, g.to.f]], tone: 'ink', dash: null, ticks: 0 });
      if (!g.taken && g.f >= 0) old.push({ id: 'was ' + g.id, s: g.s, f: g.f, midi: T.open[g.s] + g.f, name: nameOf(note(SHARP[mod(T.open[g.s] + g.f, 12)])), degree: null, role: 'passing', solid: false, label: '', sub: null, finger: null, hue: null, dim: true, homeCue: false, ring: null });
    }
    const t = T.title(st), step = isRun(st.hold) && st.chord == null ? .16 : .018, l = notes.filter(n => n.solid).sort((a, b) => a.midi - b.midi || a.s - b.s);
    return {
      title: t.word ? `${t.root} ${t.word}` : t.root + (t.sfx === '?' ? '' : t.sfx) + (t.over ? ' in ' + t.over : ''), caption: o.caption || '',
      strings: T.open.map((midi, s) => ({ midi, name: SHARP[mod(midi, 12)], start: 0, width: .8 + (T.N - 1 - s) * .32, shift: o.straight ? T.slip[s] : 0 })),
      frets: { from: 0, to: T.top, count: T.top, capo: 0, spacing: 'even', single: [3, 5, 7, 9, 15, 17].filter(f => f <= T.top), double: [12].filter(f => f <= T.top) },
      notes: notes.concat(old), ink, key: [...new Set(notes.map(n => n.role))].map(role => ({ role, solid: role !== 'scale', words: WORDS[role] || role, hue: null })),
      plays: [{ id: 'strum', name: 'Play', bpm: null, steps: l.map((n, i) => ({ t: +(i * step).toFixed(3), s: n.s, f: n.f, d: 2.4, v: .8 })) }], ahead: [],
    };
  }
  G.OneShape = Object.assign(G.OneShape || {}, { scene, marks, dress, ident, follow });
})(globalThis);
