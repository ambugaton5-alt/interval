// What waits for its ink, and when it gets it. The print is the map. What comes next is there as well, pressed into the card with next to no ink on it, and it fills with ink when it is heard: from the page, from a press or from a guitar that is listened to. pen.js prints it on the traced neck and flat.js on the plain one, so the two cannot disagree. Nothing here counts, times or judges.
export const WAIT = [.50, .46];      // how strong it is before that, by day and by night
// Two pictures of one exercise, such as the two halves of the gap: what was inked in the first is still inked in the second. Back at the first it is a new time round, and everything waits again.
const halves = (from, to) => to?.scene?.keeps && from?.scene?.keeps === to.scene.keeps ? to.scene.half - from.scene.half : NaN;
export const goesOn = (from, to) => halves(from, to) >= 0, comesRound = (from, to) => halves(from, to) < 0;
export const placeOf = e => Number.isInteger(e?.[0]) ? e[0] * 32 + Math.round(e[1]) : -1;
const spot = m => { const n = m.note ?? m.item; return Number.isInteger(n?.s) ? n.s * 32 + Math.round(n.f) : -1; }, voice = m => m.item?.kind === 'voice', ended = m => m.kind === 'line' || m.kind === 'arc';
// Marks that can wait: a coming note with its ring and its arrow, a route, and anything a picture asks for.
export const open = m => !!(m.waits || m.played);
// How much of a mark is laid when this share of its line has been heard: a line comes before its arrowhead and its name.
export const upTo = (m, v) => v >= 1 ? 2 : v <= 0 ? -1 : Math.max(.03, v) * (m.arrow || m.label ? .92 : 1);
const ON = .12, within = (P, [x, y]) => { let odd = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) odd = !odd; return odd; };
const beside = (P, [x, y]) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const [a, z] = [P[i - 1], P[i]], e = [z[0] - a[0], z[1] - a[1]], t = Math.max(0, Math.min(1, ((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1))); d = Math.min(d, Math.hypot(x - a[0] - e[0] * t, y - a[1] - e[1] * t)); } return d; };
// The notes a line is about: the ones it runs between, or, for the outline round a block, all that lie inside it. So an outline is inked by the last note of its block.
const places = (b, m) => m.about ??= m.item?.pts ? m.item.pts.every(q => placeOf(q) >= 0 && Number.isInteger(q[1])) ? m.item.pts.map(placeOf) : b.all.filter(n => (n.solid || n.waits) && (within(m.path, n.p) || beside(m.path, n.p) < 4)).map(n => n.s * 32 + n.f) /* its corners lie on its outer notes */ : m.ends ? m.ends.map(placeOf) : [];
// The places that have just been struck: how loud each is now against how loud it was a moment ago.
export function ear() { const was = new Float32Array(512), at = new Float32Array(512).fill(-9); return (live, now) => { const out = []; for (let k = 0; k < 512; k++) { const v = live[k]; if (v > ON && v > was[k] * 1.2 + .04 && now - at[k] > .12) { out.push(k); at[k] = now; } was[k] = v; } return out; }; }
const done = p => p.goal === 1, ink = (p, t, D, now) => Object.assign(p, { r0: now, goal: 1, t0: t, D, lift: null, run: t, runs: D, back: false, kept: 0 });
export const rub = (p, t, held) => { if (p.goal) Object.assign(p, { lift: t, held, r0: 0, goal: null, t0: t, D: .1, stop: null }); };
// Place k is heard. pens: the state of each mark, by its key. so: how far a mark is inked at this moment. Says whether anything changed.
export function struck(b, k, t, so) {
  const said = b.said ??= new Set(), again = said.has(k); said.add(k); let any = false; const pen = m => b.pens?.get(m.key), all = b.list.filter(m => m.waits && !m.played), [one, two] = (b.scene?.round || []).map(placeOf);
  // The first two notes of an exercise, one after the other: it is played again, so what this half of it asks for waits again.
  if (k === two && b.prev === one) for (const m of all) { const p = pen(m); if (p && done(p) && t - p.t0 > .5 && (!b.scene.half || voice(m) || m.note?.role === 'other')) { rub(p, t, so(p)); if (spot(m) >= 0) said.delete(spot(m)); any = true; } }
  b.prev = k;
  for (const m of all) { const p = pen(m); if (!p) continue;
    if (voice(m)) { const [a, z] = m.ends.map(placeOf); if (z === k && said.has(a) && !done(p)) { ink(p, t, .24, so(p)); any = true; } else if (a === k && again && done(p) && t - p.t0 > .5) { for (const o of [m, ...all.filter(o => spot(o) === z)]) { const q = pen(o); if (q && done(q)) rub(q, t, so(q)); } said.delete(z); any = true; } }      // from the top: the voice is about to move again
    else if (ended(m)) { const l = places(b, m); if (l.includes(k) && !done(p) && l.every(x => said.has(x))) { ink(p, t, .26, so(p)); any = true; } }
    else if (spot(m) === k && !done(p)) { ink(p, t, .2, so(p)); any = true; } }
  return any;
}
// A route is inked as far as the last of its notes that was heard. A note far along it counts only if the one before it was the last to be heard, so it can be joined halfway but not by accident. When its first note comes round again, what was inked pales while the new line begins.
export function follow(b, k, before, t, so) {
  let any = false; for (const m of b.list) { if (!m.played) continue; const p = b.pens?.get(m.key), L = m.stops.at(-1) || 1, l = m.at_ ??= m.played.map(placeOf); if (!p) continue; let i = -1; for (let j = (p.stop ?? -1) + 1; j < l.length && i < 0; j++) if (l[j] === k) i = j; if (i > (p.stop ?? -1) + 2 && l[i - 1] !== before) i = -1; if (i < 0 && l[0] === k) i = 0; if (i < 0) continue; any = true; const now = so(p);
    if (i === 0) Object.assign(p, { lift: t, held: now, r0: 0, goal: 0, t0: t, D: .1, stop: 0 }); else Object.assign(p, { r0: now, goal: m.stops[i] / L, t0: t, D: Math.min(.3, .1 + .004 * (m.stops[i] - m.stops[i - 1])), stop: i }); } return any;
}
