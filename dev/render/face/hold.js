// The lamp in the player's own hand. Held over frets 5 to 8, that is the only place that matters: everything else on the neck steps back to a dot, and the band's hints about the next chord are given only there. Pure, and one small object that both necks look at.
export const held = { from: null, to: null, get on() { return this.from != null; } };
export const inside = (f, h = held) => !h.on || f >= h.from && f <= h.to || f === 0 && h.from <= 1;
// The same scene with only what lies under the lamp raised. A picture that has nothing there is left as it is: a lamp must not hide the one thing the page is about.
export function within(sc, h = held) {
  if (!h.on || !sc.notes.some(n => n.solid && inside(n.f, h))) return sc; const end = p => !p || inside(Math.round(p[1]), h);
  return { ...sc, raw: sc /* the boards frame the neck by the whole of it, so that nothing shifts */, notes: sc.notes.map(n => inside(n.f, h) ? n : { ...n, solid: false, role: 'rest', dim: true, ring: null, label: '', sub: null, homeCue: false }), ink: sc.ink.filter(i => i.t === 'arc' ? end(i.a) && end(i.b) : i.t === 'line' || i.t === 'route' ? !i.pts || i.pts.every(end) : i.t === 'wash' || i.t === 'text' && i.s >= 0 ? true : i.f == null || end([i.s, i.f])) };
}
export const hints = (list, h = held) => h.on ? list.filter(m => m.f == null || m.kind !== 'next' && m.t !== 'ring' || inside(m.f, h)) : list;
