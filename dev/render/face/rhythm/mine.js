// What you played, against what is written. Each stroke is put beside the place it was meant for, and the rounds are read together, so that one slip says nothing and a habit says so. Nothing is counted up or kept.
export const FIRM = 18;      // how far six good players wander around their own time, stroke to stroke, in milliseconds (GuitarSet, dev/project/research/strum-anatomy.md)
const mid = l => { if (!l.length) return 0; const s = l.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2] + s[n / 2 - 1]) / 2; };
/** One stroke, at b beats into the bar: which written place it belongs to, and how far off, in beats. Beyond reach it belongs to none. */
export function meant(b, places, beats, reach = .3) { let best = null; places.forEach((p, i) => { let d = b - p; d -= beats * Math.round(d / beats); if (Math.abs(d) <= reach && (!best || Math.abs(d) < Math.abs(best.d))) best = { i, d }; }); return best; }
/** marks: [{ round, b }]. places: where the strokes are written, in beats. spb: seconds in a beat. */
export function reading(marks, places, beats, spb) {
  const gaps = places.map((p, i) => (i + 1 < places.length ? places[i + 1] : places[0] + beats) - p), reach = Math.min(.45, .5 * Math.min(...gaps, 1)), rounds = [...new Set(marks.map(m => m.round))], got = places.map(() => []); let extra = 0;
  // Sound takes time to come in and go out, and nobody can tell that delay from a player who is always late. So it is taken away first, and the strokes are measured against one another.
  const first = marks.map(m => meant(m.b, places, beats, .5)?.d).filter(d => d != null), lag = mid(first), near = new Map();
  // A stroke a hair before the bar line belongs to the round that is about to start.
  for (const m of marks) { const b = m.b - lag, q = meant(b, places, beats, reach); if (!q) { extra++; continue; } const k = `${m.round + Math.round((b - q.d - places[q.i]) / beats)}:${q.i}`, was = near.get(k); if (was != null) extra++; if (was == null || Math.abs(q.d) < Math.abs(was)) near.set(k, q.d); } for (const [k, d] of near) got[+k.split(':')[1]].push(d * spb * 1000);
  const all = got.flat(), centre = mid(all), spread = 1.4826 * mid(got.flatMap(l => l.length > 1 ? l.map(v => Math.abs(v - mid(l))) : [])); return { lag: lag * spb * 1000, n: all.length, rounds: rounds.length, spread, extra: extra / Math.max(1, rounds.length), each: got.map((l, i) => ({ i, n: l.length, lean: l.length ? mid(l) - centre : 0, there: l.length / Math.max(1, rounds.length) })) };
}
/** The one thing worth saying about it, and then the next. name(i) says a place out loud: “the “a” of 2”. */
export function tell(r, name) {
  if (r.rounds < 2 || r.n < 6) return { words: ['A few more times round and I can tell you something.'], place: null }; const out = []; let place = null; if (Math.abs(r.lag) > 140) out.push(`Everything lands about ${Math.round(Math.abs(r.lag) / 10) * 10} thousandths of a second ${r.lag > 0 ? 'behind' : 'ahead of'} the click. That is too much to blame on the wires.`); const gone = r.each.filter(e => e.there < .55).sort((a, b) => a.there - b.there)[0], lean = r.each.filter(e => e.n > 2).sort((a, b) => Math.abs(b.lean) - Math.abs(a.lean))[0];
  if (gone) { place = gone.i; out.push(`${cap(name(gone.i))} keeps going missing.`); } if (lean && Math.abs(lean.lean) >= Math.max(16, r.spread * 1.2)) { const ms = Math.round(Math.abs(lean.lean) / 5) * 5; place ??= lean.i; out.push(`${cap(name(lean.i))} comes ${ms} thousandths of a second ${lean.lean < 0 ? 'early' : 'late'} next to the others.`); }
  if (!gone && r.extra >= 1) out.push('There are more strokes in there than are written.'); if (out.length < 2) out.push(r.spread < 11 ? 'Your time is very steady.' : r.spread < FIRM + 3 ? 'Your time is steady. Good players on record wander about this much.' : r.spread < 34 ? 'Your time wobbles a little from round to round. A slower round will settle it.' : 'Your time moves about a good deal. Slow it down until the marks stand in a line.'); return { words: out.slice(0, 2), place };
}
const cap = t => t[0].toUpperCase() + t.slice(1);
