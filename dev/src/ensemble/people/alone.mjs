// Whether music stands up when its singer has gone home. Practice loops leave the tune out, and a verse that was written to sit under a voice is then a few chords with holes in them.
// Three things carry a loop by themselves: a beat you can count from, something moving in every half bar, and more than one idea going on at a time. They mean the same in every genre, so nothing here knows a style.
const U = 96, seen = new WeakMap(), cent = x => Math.round(x * 100) / 100;
const onsets = p => new Set([...p.n].map(n => Math.round(n[0] / 24))); // in sixteenths
/** How much of the smaller rhythm is also in the other: two parts that always strike together are one idea. */
const shared = (a, b) => { if (!a.size || !b.size) return 1; let k = 0; for (const x of a) if (b.has(x)) k++; return k / Math.min(a.size, b.size); };
/** @returns { v: 0 to 1 all told, beat, moves, ideas } */
export function alone(s) {
  if (s.how?.alone) return s.how.alone; let k = seen.get(s); if (k) return k; const per = Math.round(s.m * 4), all = per * s.n, d = s.parts.filter(p => p.role === 'drums').sort((a, b) => b.n.length - a.n.length)[0], P = s.parts.filter(p => p.role !== 'drums' && !['voice', 'solo'].includes(p.role)).map(p => ({ p, on: onsets(p) })).filter(x => x.on.size);
  // The beat: strong strokes on the snare that fall on beats, in the same places from bar to bar, and somebody keeping time between them.
  let beat = 0; if (d) { const B = Array.from({ length: s.n }, () => new Set()), time = new Set(); for (const [t, , m, v] of d.n) { const i = Math.round(t / 24), b = Math.floor(i / per); if (!B[b]) continue; if ((m === 38 || m === 40 || m === 37) && v >= 50) B[b].add(i - b * per); else if ([42, 44, 46, 51, 53, 59, 49, 57, 52, 55].includes(m)) time.add(i); }
    const L = B.flatMap(b => [...b]), on = L.length ? L.filter(i => i % 4 === 0).length / L.length : .5, same = k => { let q = 0, n = 0; for (let b = k; b < s.n; b++) { const A = B[b], C = B[b - k]; if (!A.size && !C.size) continue; n++; q += [...A].filter(x => C.has(x)).length / Math.max(A.size, C.size, 1); } return n ? q / n : .5; }, kept = Math.max(same(1), s.n > 2 ? same(2) * .92 : 0), ticks = Math.min(1, [...time].filter(i => i % 2 === 0).length / (all / 4)); beat = .4 * on + .35 * kept + .25 * ticks; }
  // Something moving: half bars in which nobody with a pitch strikes anything after the first stroke.
  const any = new Set(P.flatMap(x => [...x.on])), half = Math.max(4, Math.round(per / 2)); let full = 0, n = 0; for (let a = 0; a + half <= all; a += half) { n++; let c = 0; for (let i = a; i < a + half; i++) if (any.has(i)) c++; full += Math.min(1, c / (half / 4 + 1)); } const moves = n ? full / n : 0;
  // Ideas: the busiest part, and everybody whose rhythm isn't just the rhythm of somebody already counted.
  const ideas = []; for (const x of P.sort((a, b) => b.on.size - a.on.size)) { const rate = x.on.size / s.n; if (rate < .9) continue; const own = 1 - Math.max(0, ...ideas.map(y => shared(x.on, y.on))), tone = ideas.length && ideas.every(y => Math.abs(y.mid - mid(x.p)) > 7) ? .3 : 0; ideas.push({ on: x.on, mid: mid(x.p), w: ideas.length ? Math.min(1, own * 1.6 + tone) : 1 }); }
  const said = Math.min(1, ideas.reduce((a, x) => a + x.w, 0) / 2.3); seen.set(s, k = { v: cent(.3 * beat + .3 * moves + .4 * said), beat: cent(beat), moves: cent(moves), ideas: cent(said) }); return k;
}
const mid = p => { const L = [...p.n].map(n => n[2]).sort((a, b) => a - b); return L[L.length >> 1] ?? 60; };
