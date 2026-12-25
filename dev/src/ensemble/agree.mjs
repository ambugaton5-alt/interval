// How the band reaches agreement. Each player offers several ways to play the same
// bars. The costs below say what one choice does to another player's.
import { T, guides } from './theory.mjs';
import { untold } from './tell.mjs';

const SL = T / 12, slot = t => Math.round(t / SL), LOW = new Set(['gtr', 'keys', 'gtr2', 'keys2']);
export function features(c) {
  if (c.on) return c;
  c.on = new Map(); c.ticks = 0; c.hi = -1; c.lo = 200; let sum = 0, cnt = 0;
  for (const n of c.notes) { if (n.art === 'dead') { c.ticks++; continue; } if (n.m != null) { sum += n.m; cnt++; } const k = slot(n.t); c.on.set(k, Math.max(c.on.get(k) || 0, n.v)); if (n.m != null) { if (n.m > c.hi) c.hi = n.m; if (n.m < c.lo) c.lo = n.m; } }
  c.mean = cnt ? sum / cnt : null;
  if (c.who === 'drums') { c.kick = new Set(c.notes.filter(n => n.lane === 'K').map(n => slot(n.t))); c.snare = new Set(c.notes.filter(n => 'SX'.includes(n.lane) && n.v > .5).map(n => slot(n.t))); }
  c.strong = new Set([...c.on].filter(([, v]) => v > .7).map(([k]) => k));
  return c;
}

/** The cost of two choices sounding at once, and the reason a player would give. */
export function together(a, b, ctx) {
  features(a); features(b); if (a.who > b.who) [a, b] = [b, a];
  const k = a.who + b.who; let v = 0, why = null;
  const say = (x, w) => { v += x; if (x > .25 && (!why || x > why.x)) why = { x, w }; };
  if (a.lands != null && a.lands === b.lands) v -= .38; // landing together is worth more than either alone
  for (const x of a.busy || []) for (const y of b.busy || []) if (x.a < y.b && y.a < x.b) say(1.5, 'we would both be filling');
  if (k === 'bassdrums') {
    const lock = ctx.lock ?? .5; let miss = 0, bare = 0;
    for (const s of a.strong) if (!b.kick.has(s) && !b.kick.has(s - 1)) miss++;
    if (a.strong.size) say(miss / a.strong.size * 1.5 * lock, 'the kick isn’t under those bass notes');
    for (const s of b.kick) if (!a.on.has(s)) bare++;
    if (b.kick.size) say(bare / b.kick.size * .8 * lock, 'the kick is alone there');
    return { v, why };
  }
  if (a.who === 'drums' || b.who === 'drums') {
    const d = a.who === 'drums' ? a : b, o = d === a ? b : a;
    if (o.who === 'gtr' || o.who === 'keys') { let on = 0; for (const s of o.strong) if (d.snare.has(s) || d.kick.has(s)) on++; if (o.strong.size) v += Math.abs(on / o.strong.size - .45) * .35; }
    return { v, why };
  }
  if (LOW.has(a.who) && LOW.has(b.who)) {
    let soft = 0; for (const [s, w] of a.on) if (b.on.has(s) && w < .8 && b.on.get(s) < .8) soft++;
    const apart = a.mean == null || b.mean == null ? 1 : Math.max(.2, 1 - Math.max(0, Math.abs(a.mean - b.mean) - 4) / 12), m = Math.min(a.on.size, b.on.size) || 1, pad = a.on.size <= 3 || b.on.size <= 3;
    say(soft / m * (pad ? .25 : 1.1) * apart, 'we are doubling each other’s small notes');
    if (a.hi > 0 && b.hi > 0) {
      if (Math.abs(a.hi - b.hi) <= 1) say(.35, 'our top notes sit on each other');
      const over = Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo), span = Math.min(a.hi - a.lo, b.hi - b.lo) || 1; if (over / span > .8) say(.2, 'we share the same register');
    }
    const load = (a.on.size + b.on.size + (a.ticks + b.ticks) * .12) / ctx.beats; if (load > 4.4) say((load - 4.4) * .5, 'together we are too busy');
  }
  if (k === 'bassgtr' || k === 'basskeys') {
    const bs = a, o = b; if (o.lo < 48 && o.lo - bs.hi < 5 && !ctx.heavy) say(.3, 'the low end is crowded');
    if (bs.busy?.length) { let clash = 0; for (const n of o.notes) for (const w of bs.busy) if (n.t < w.a && n.t + n.d > w.a + SL) clash++; if (clash) say(.45, 'a held chord covers the pickup'); }
  }
  return { v, why };
}

/** Somebody has to hold the notes that say which chord this is. Nobody in particular. */
const mask = pcs => { let m = 0; for (const p of pcs) m |= 1 << p; return m; }, bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
export function duty(ctx) {
  if (ctx.spans) return ctx.spans; const a = ctx.bars[0].at, z = ctx.bars.at(-1).at + ctx.bars.at(-1).len;
  return ctx.spans = ctx.changes.filter(g => g.end > a && g.t < z && !g.c.nc && Math.min(z, g.end) - Math.max(a, g.t) >= T).map(g => {
    const pc = d => g.c.tones.find(t => t.deg === d)?.pc, G = guides(g.c).map(pc).filter(x => x != null), s = { a: Math.max(a, g.t), z: Math.min(z, g.end), G: mask(G), R: mask(g.c.req.map(pc)) };
    s.line = heldPcs(ctx.line || [], s); for (const h of ctx.handed || []) if (h.a < s.z && h.z > s.a) s.line |= 1 << h.pc; return s;
  });
}
function heldPcs(ns, s) { let m = 0; for (const n of ns) if (n.m != null && n.art !== 'dead' && n.art !== 'ghost' && n.t < s.z && n.t + n.d > s.a + 60) m |= 1 << (n.m % 12); return m; }
function covers(c, ctx) { if (c.who === 'drums') return null; if (c.cov && c.for === ctx) return c.cov; c.for = ctx; return c.cov = duty(ctx).map(s => heldPcs(c.notes, s)); }
export function unheld(list, ctx) {
  const D = duty(ctx); if (!D.length) return 0; const cov = list.map(c => covers(c, ctx)).filter(Boolean); let v = 0;
  D.forEach((s, i) => { let m = s.line; for (const c of cov) m |= c[i]; v += bits(s.G & ~m) * .62 + bits(s.R & ~s.G & ~m) * .16; }); return v * (1.15 - .4 * ctx.space);
}

/** Room for the tune, or for the person playing. */
export function room(c, ctx) {
  features(c); if (c.who === 'drums' || c.who === 'bass') return 0;
  const L = ctx.line; let v = 0;
  if (!L?.length) return ctx.you ? Math.max(0, c.on.size / ctx.beats - (2.4 - ctx.space * 1.4)) * .5 + Math.max(0, c.hi - 74) * .06 : 0;
  let hit = 0; for (const n of L) { const s = slot(n.t); if (c.on.has(s) && c.on.get(s) < .8) hit++; }
  const mean = L.reduce((s, n) => s + n.m, 0) / L.length, near = c.mean == null ? 1 : Math.max(.1, 1 - Math.max(0, mean - c.mean - 5) / 10);
  v += hit / L.length * .7 * near; const top = Math.min(...L.map(n => n.m)); if (c.hi >= top) v += .25 + (c.hi - top) * .04;
  for (const w of c.busy || []) if (L.some(n => n.t < w.b && n.t + n.d > w.a)) v += 1.2;
  if (c.id === 'leave it to the tune') v += .5 * (1 - near);
  return v;
}
export function total(pick, ctx) {
  const w = Object.keys(pick); let v = 0;
  w.forEach((a, i) => { v += pick[a].own + room(pick[a], ctx); for (const b of w.slice(i + 1)) v += together(pick[a], pick[b], ctx).v; }); v += unheld(Object.values(pick), ctx) + untold(Object.values(pick), ctx);
  return +v.toFixed(3);
}

/** Best response, round the room, until nobody wants to change. */
export function negotiate(pool, ctx) {
  const who = Object.keys(pool), pick = {}, log = [];
  for (const w of who) pick[w] = pool[w].reduce((a, b) => b.own < a.own ? b : a);
  const bill = (c, w) => { let v = c.own + room(c, ctx), why = null; for (const o of who) if (o !== w) { const x = together(c, pick[o], ctx); v += x.v; if (x.why && (!why || x.why.x > why.x)) why = { ...x.why, who: o }; } if (w !== 'drums') { const h = unheld(who.map(o => o === w ? c : pick[o]), ctx); v += h; if (h > .3 && (!why || h > why.x)) why = { x: h, w: 'nobody was holding the chord', who: 'everyone' }; const u = ctx.signs?.length ? untold(who.map(o => o === w ? c : pick[o]), ctx) : 0; v += u; if (u > .3 && (!why || u > why.x)) why = { x: u, w: 'you couldn’t hear which mode this is', who: 'everyone' }; } return { v, why }; };
  const extra = () => who.filter(w => pick[w].busy?.length).length;
  let rounds = 0;
  for (; rounds < 6; rounds++) {
    let moved = false;
    for (const w of who) {
      const was = pick[w], now = bill(was, w), turn = c => c.busy?.length && extra() - (was.busy?.length ? 1 : 0) >= 1 ? .9 : 0;
      let best = { c: was, v: now.v + turn(was) };
      for (const c of pool[w]) { if (c === was) continue; const v = bill(c, w).v + turn(c); if (v < best.v - .02) best = { c, v }; }
      if (best.c !== was) { pick[w] = best.c; moved = true; log.push({ who: w, from: was.id, to: best.c.id, because: now.why ? `${now.why.who}: ${now.why.w}` : 'it fits better', saved: +(now.v + turn(was) - best.v).toFixed(2) }); }
    }
    if (!moved) break;
  }
  return { pick, log, rounds, cost: total(pick, ctx) };
}

/** The clean-sheet challenger: one planner hands out turns and empty slots before anyone plays. */
export function blueprint(pool, ctx, unit) {
  const order = ['drums', 'bass', 'gtr', 'keys', 'gtr2', 'keys2', 'lead'].filter(w => pool[w]), turn = ['none', 'bass', 'none', 'drums', 'keys', 'none', 'gtr', 'drums'][unit % 8], taken = new Map(), pick = {};
  for (const w of order) {
    let best = null;
    for (const c of pool[w]) {
      features(c); let v = c.own + room(c, ctx);
      if (c.busy?.length) v += w === turn || ctx.last && w === 'drums' ? -.6 : 2; else if (w === turn) v += .4;
      if (LOW.has(w)) for (const [s, x] of c.on) if (x < .8 && taken.has(s)) v += .09 * taken.get(s);
      if (LOW.has(w)) v += unheld([...Object.values(pick), c], ctx) * .8;
      if (!best || v < best.v) best = { v, c };
    }
    pick[w] = best.c; if (LOW.has(w)) for (const s of best.c.on.keys()) taken.set(s, (taken.get(s) || 0) + 1);
  }
  return { pick, log: [], rounds: 1, cost: total(pick, ctx) };
}

/** Nobody listens. The same musicians, with the conversation switched off. */
export function alone(pool, ctx, r, appetite = .5) {
  const pick = Object.fromEntries(Object.entries(pool).map(([w, l]) => { const q = r(w); return [w, l.length > 1 && q.chance(.35 + appetite * .3) ? q.pick(l) : l.reduce((a, b) => b.own < a.own ? b : a)]; }));
  return { pick, log: [], rounds: 0, cost: total(pick, ctx) };
}
