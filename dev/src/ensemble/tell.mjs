// The note that makes a mode itself, put where an ear goes first: on top of a chord, held, and in the same place each time round.
// D Dorian and D minor differ by one note. If B only ever sounds inside a clipped chord, the band is playing Dorian and nobody can hear it.
// Two things see to it. A chord that holds the note is voiced with it on top, and the players settle on parts that let it ring. Nothing is added that the chart didn't ask for.
import { T, mod, MODES } from './theory.mjs';
import { ABOUT } from './modes.mjs';

/** The mode's own notes, the one that matters most first, each with the note it is mistaken for: B and B flat in D Dorian. */
export function signs(key) {
  const A = ABOUT[key.mode]; if (!A) return []; const near = MODES[A.near] || [], mine = MODES[key.mode], order = [...(A.must || []), ...A.own].filter((x, i, a) => a.indexOf(x) === i);
  return order.map(o => { const i = mine.indexOf(o), was = near[i]; return { pc: mod(key.pc + o), was: was == null || was === o ? null : mod(key.pc + was) }; });
}
/** The own note this chord really holds, if it holds one. */
export const signOf = (c, S) => c.nc ? null : S.find(s => c.pcs.has(s.pc))?.pc ?? null;
/** What a hand shape costs for hiding the note. A shape without it at all is worse than one with it in the middle. A chord that stands on the note says it in the bass already, so there it matters less. */
export const crown = (c, S) => { const pc = signOf(c, S), w = pc === c.root ? .6 : 1; return pc == null ? () => 0 : g => w * (mod(g.top) === pc ? 0 : g.notes.some(n => mod(n.m) === pc) ? 2.8 : 4.6); };

const FULL = T; // held for a beat, it has been heard
/** How plainly one part lets the note be heard while a chord lasts: 1 is on top for a beat or more. Inside a chord it counts for a third, in the bass for a quarter, or for most of it when the whole chord stands on it. */
function shown(ns, pc, a, z, bass, root = false) {
  let best = 0; for (const n of ns) {
    if (n.m == null || mod(n.m) !== pc || n.art === 'dead' || n.art === 'ghost' || n.t >= z || n.t + n.d <= a) continue; const from = Math.max(a, n.t), to = Math.min(z, n.t + n.d), under = !bass && ns.some(q => q.m > n.m && q.art !== 'dead' && q.t <= n.t + 20 && q.t + q.d > n.t + 20);
    best = Math.max(best, Math.min(1, (to - from) / FULL) * (bass ? root ? .7 : .25 : under ? .34 : 1) * (n.art === 'palm' ? .5 : 1));
  } return best;
}
/** The stretches in these bars where the chord holds the note, for whoever has to agree on who plays it. */
export function stretches(ctx) {
  if (ctx.told) return ctx.told; const a = ctx.bars[0].at, z = ctx.bars.at(-1).at + ctx.bars.at(-1).len;
  return ctx.told = !ctx.signs?.length ? [] : ctx.changes.filter(g => g.end > a && g.t < z && signOf(g.c, ctx.signs) != null && Math.min(z, g.end) - Math.max(a, g.t) >= T).map(g => ({ a: Math.max(a, g.t), z: Math.min(z, g.end), pc: signOf(g.c, ctx.signs), root: g.c.root === signOf(g.c, ctx.signs) }));
}
/** What it costs when nobody lets it ring. The tune counts, because the tune is what people listen to. */
export function untold(list, ctx) {
  const S = stretches(ctx); if (!S.length) return 0; let v = 0;
  S.forEach((s, i) => { let best = ctx.line?.length ? shown(ctx.line, s.pc, s.a, s.z) : 0; for (const c of list) { if (c.who === 'drums') continue; if (c.tellFor !== ctx) { c.tellFor = ctx; c.tells = S.map(q => shown(c.notes, q.pc, q.a, q.z, c.who === 'bass', q.root)); } best = Math.max(best, c.tells[i]); } v += 1 - best; });
  return v / Math.sqrt(S.length) * .95;
}
/** The same part with one chord left to ring where it carries the note. The strokes it runs over are left out, and it never runs over a strong one. Null when there is nothing to gain. */
export function letRing(ns, ctx) {
  const S = stretches(ctx).filter(s => shown(ns, s.pc, s.a, s.z) < .9); if (!S.length) return null; let out = ns, won = false;
  for (const s of S) {
    const at = new Map(); for (const n of out) if (n.m != null && n.art !== 'dead' && n.art !== 'ghost' && n.t >= s.a && n.t < s.z && n.role !== 'hook') (at.get(n.t) || at.set(n.t, []).get(n.t)).push(n); let best = null; const T0 = [...at.keys()].sort((p, q) => p - q);
    for (const t of T0) { const G = at.get(t), top = G.reduce((p, q) => q.m > p.m ? q : p); if (mod(top.m) !== s.pc) continue; let z = Math.min(s.z, t + T * 1.75), lost = 0; for (const u of T0) if (u > t && u < z) { if (at.get(u)[0].v > .8 || u - t >= T * 1.1) { z = u; break; } lost++; } const len = (z - t) / T, v = Math.min(1.25, len) * 1.6 - lost * .32 + (t % T === 0 ? .1 : 0); if (len > .8 && (!best || v > best.v)) best = { v, t, z }; }
    if (!best) continue; won = true; out = out.filter(n => !(n.t > best.t + 20 && n.t < best.z) || n.role === 'hook').map(n => n.t === best.t && n.m != null && n.art !== 'dead' ? { ...n, d: (best.z - best.t) * .97, art: n.art === 'palm' ? null : n.art, tok: n.tok === 'S' || n.tok === 's' ? 'x' : n.tok } : n);
  }
  return won ? out : null;
}
