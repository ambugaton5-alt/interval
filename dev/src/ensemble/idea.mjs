// Ideas: a rhythm, a contour and a place to land. Pitches come from the harmony
// each time, so the same idea can come back over other chords and still be itself.
import { T, mod, scaleFor, guides, chord } from './theory.mjs';

/** What each pitch class costs here. Lower is more at home. */
export function palette(c, key, kind = 'mode') {
  const out = new Map(); for (let p = 0; p < 12; p++) out.set(p, { w: 6, why: 'outside' });
  const put = (p, w, why) => { p = mod(p); if (out.get(p).w > w) out.set(p, { w, why }); };
  if (c.nc) { for (const n of key.scale) put(n.pc, .3, 'key'); return out; }
  const sc = scaleFor(c, key), minor3 = key.mode === 'blues' || !key.scale.some(n => mod(n.pc - key.pc) === 4);
  if (kind === 'blues') {
    for (const s of [0, 3, 5, 7, 10]) put(key.pc + s, .55, 'blues'); put(key.pc + 6, 1.5, 'blue fifth');
    if (c.third === '3') for (const s of [0, 2, 4, 7, 9]) put(c.root + s, .45, 'chord color');
  } else if (kind === 'minpent' || kind === 'majpent') { for (const n of sc) put(n.pc, 1.5, 'scale'); for (const s of kind === 'minpent' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]) put(key.pc + s, .3, 'key'); }
  else if (kind === 'pent') { for (const s of minor3 ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]) put(key.pc + s, .35, 'key'); for (const n of sc) put(n.pc, 1.1, 'scale'); }
  else for (const n of sc) put(n.pc, .7, 'scale');
  for (const t of c.tones) put(t.pc, guides(c).includes(t.deg) ? 0 : t.deg === '1' ? .18 : .1, t.deg);
  // A held note a half step above a chord tone fights it, except where the chord names that clash.
  if (kind !== 'blues' && kind !== 'minpent') for (const t of c.tones) { const p = mod(t.pc + 1), e = out.get(p); if (!c.pcs.has(p) && e.w < 3 && !/b9/.test(t.deg) && c.kind !== 'power') out.set(p, { ...e, rub: 1.6 }); }
  return out;
}

export function contour(ms) { return ms.map((m, i) => i ? Math.sign(m - ms[i - 1]) : 0); }

/** Fit an idea to the harmony. Rhythm is kept exactly; intervals are kept as closely as the chords allow. */
export function realise(idea, at, key, { lo = 57, hi = 81, start = null, kind = 'mode', land = null, landW = 1, keep = .62, from = null, forbid = null } = {}) {
  const N = idea.notes, L = N.length; if (!L) return [];
  let states = null;
  for (let i = 0; i < L; i++) {
    const n = N[i], c = at(n.t), pal = palette(c, key, kind), end = i === L - 1, strong = n.t % T === 0, long = n.d >= T * .9, w = (long ? 1.7 : strong ? 1.15 : .55) * (n.a > .8 ? 1.15 : 1);
    // A note held into the next chord has to belong there too.
    const over = n.d > T * .6 ? at(n.t + n.d - 1) : c, pal2 = over !== c ? palette(over, key, kind) : null; const next = [];
    for (let m = lo; m <= hi; m++) {
      const e = pal.get(mod(m)); let v = e.w * w + (e.rub || 0) * (long || end ? 1.4 : strong ? .7 : .1) + (pal2 ? pal2.get(mod(m)).w * w * .8 + (pal2.get(mod(m)).rub || 0) : 0);
      if (forbid && forbid(m, n)) v += 5;
      if (end || n.land) { const t = c.nc ? null : c.tones.find(x => x.pc === mod(m)); const want = n.land || land; if (want) v += (t && want.includes(t.deg) ? 0 : t ? 1.6 : 3.2) * landW; else if (!t) v += 2.2; }
      v += Math.max(0, m - hi + 3) * .12 + Math.max(0, lo + 3 - m) * .12;
      if (!i) { v += start != null ? Math.abs(m - start) * .22 : 0; if (from != null) v += Math.max(0, Math.abs(m - from) - 4) * .12; next.push({ m, v, prev: null }); continue; }
      let b = null; for (const p of states) { const g = m - p.m, want = n.iv ?? 0; let x = p.v + Math.abs(g - want) * keep; if (want === 0) x += g ? 2.4 : 0; else if (Math.sign(g) !== Math.sign(want)) x += g === 0 ? 1.7 : 2.6; if (Math.abs(g) > 9) x += (Math.abs(g) - 9) * .5; if (!b || x < b.x) b = { x, p }; } next.push({ m, v: v + b.x, prev: b.p });
    }
    states = next.sort((a, b) => a.v - b.v).slice(0, 30);
  }
  let e = states[0]; const cost = e.v, ms = []; while (e) { ms.unshift(e.m); e = e.prev; }
  const out = N.map((n, i) => ({ ...n, m: ms[i], deg: (at(n.t).tones.find(x => x.pc === mod(ms[i])) || {}).deg || null })); out.cost = cost / L; return out;
}

/** Take the idea out of notes somebody played. */
export function abstract(notes, { len = null, id = 'idea' } = {}) {
  const o = notes[0]?.t ?? 0; return { id, len: len ?? Math.ceil((notes.at(-1).t + notes.at(-1).d - Math.floor(o / T) * T) / T) * T, notes: notes.map((n, i) => ({ t: n.t - Math.floor(o / T) * T, d: n.d, a: n.a ?? n.v ?? .7, iv: i ? n.m - notes[i - 1].m : 0, ...(n.bend ? { bend: n.bend } : {}) })), first: notes[0]?.m ?? null };
}

// Ways an idea can come back. Each keeps something a listener can hold on to.
export const move = {
  displace: (x, by) => ({ ...x, how: 'displaced', notes: x.notes.map(n => ({ ...n, t: n.t + by })) }),
  augment: (x, k = 2) => ({ ...x, how: k > 1 ? 'stretched' : 'tightened', len: x.len * k, notes: x.notes.map(n => ({ ...n, t: Math.round(n.t * k), d: Math.round(n.d * k) })) }),
  invert: x => ({ ...x, how: 'turned over', notes: x.notes.map(n => ({ ...n, iv: -(n.iv || 0) })) }),
  head: (x, k) => ({ ...x, how: 'first half', notes: x.notes.slice(0, k ?? Math.max(2, Math.ceil(x.notes.length / 2))) }),
  tail: (x, k) => { const c = x.notes.slice(-(k ?? Math.max(2, Math.ceil(x.notes.length / 2)))); return { ...x, how: 'last half', notes: c.map((n, i) => ({ ...n, iv: i ? n.iv : 0 })) }; },
  ending: (x, land, r) => { const c = x.notes.map(n => ({ ...n })), l = c.at(-1); l.land = land; l.iv = l.iv > 0 ? -2 : l.iv < 0 ? 2 : -3; return { ...x, how: 'new ending', notes: c }; },
  thin: x => ({ ...x, how: 'thinned', notes: x.notes.filter((n, i) => i === 0 || i === x.notes.length - 1 || n.a > .72 || n.d >= T * .6).map((n, i, a) => ({ ...n })) }),
  longer: (x, d) => ({ ...x, how: 'held', notes: x.notes.map((n, i, a) => i === a.length - 1 ? { ...n, d: n.d + d } : n) }),
};

/** Is this the same idea again? Lines are laid over each other in time and in pitch, so a missed note, an extra one or another starting note does not hide it. 0 to 1. */
export function kin(a, b) {
  if (a.length < 2 || b.length < 2) return 0; const near = T * .2, n = a.length + b.length; let best = 0;
  for (let i = 0; i < Math.min(3, a.length); i++) for (let j = 0; j < Math.min(3, b.length); j++) {
    const s = b[j].t - a[i].t, k = b[j].m - a[i].m; let beat = 0, tune = 0, q = 0;
    for (const x of a) { while (q < b.length && b[q].t < x.t + s - near) q++; let hit = null; for (let z = q; z < b.length && b[z].t <= x.t + s + near; z++) { const d = Math.abs(b[z].m - x.m - k), v = d < .6 ? 1 : d <= 2.1 ? .55 : 0; if (!hit || v > hit) hit = v; } if (hit !== null) { beat++; tune += hit; } }
    best = Math.max(best, .4 * Math.min(1, 2 * beat / n) + .6 * Math.min(1, 2 * tune / n));
  } return +best.toFixed(3);
}

/** How alike two lines are to an ear: onset pattern first, then shape, then size of moves. */
export function likeness(a, b) {
  if (!a.length || !b.length) return 0; const g = T / 4, on = x => new Set(x.map(n => Math.round((n.t - x[0].t) / g))), A = on(a), B = on(b); let hit = 0; for (const k of A) if (B.has(k) || B.has(k * 2) && A.size === B.size) hit++;
  const rhythm = 2 * hit / (A.size + B.size), n = Math.min(a.length, b.length); let c = 0, s = 0; for (let i = 1; i < n; i++) { const x = a[i].m - a[i - 1].m, y = b[i].m - b[i - 1].m; if (Math.sign(x) === Math.sign(y)) c++; s += Math.max(0, 1 - Math.abs(x - y) / 6); }
  const k = Math.max(1, n - 1); return +(c / k * .45 + s / k * .25 + rhythm * .3).toFixed(3); // contour first: Dowling & Fujitani 1971
}

const SHAPE = {
  arch: u => 7 * Math.sin(Math.PI * Math.min(1, u * 1.1)), fall: u => 6 - 11 * u, rise: u => 9 * u ** 1.3, gap: u => u < .3 ? 7 * u / .3 : 7 - 9 * (u - .3), dip: u => -6 * Math.sin(Math.PI * u), hook: u => u < .55 ? 0 : 7 * (u - .55) / .2 * (u < .75 ? 1 : 1 - (u - .75) * 3.2), late: u => u < .7 ? -3 * u : 5,
};
/** Read a rhythm cell: x onset, X accent, - hold, . rest. */
export function cell(s, unit) { const k = s.replace(/[\s|]/g, ''), out = []; for (let i = 0; i < k.length; i++) { if (!'xXo'.includes(k[i])) continue; let j = i + 1; while (k[j] === '-') j++; out.push({ t: i * unit, d: (j - i) * unit, a: k[i] === 'X' ? .92 : k[i] === 'o' ? .5 : .74 }); } return { notes: out, len: k.length * unit }; }

/** Write many small ideas, keep the one with the clearest face. */
export function invent({ cells, unit, at, key, rng, kind = 'mode', lo = 60, hi = 76, start = 67, land = null, n = 60, shapes = Object.keys(SHAPE) }) {
  const all = []; for (let i = 0; i < n; i++) {
    const c = cell(rng.pick(cells), unit), sh = rng.pick(shapes), amp = rng.range(.65, 1.15), f = SHAPE[sh], L = c.len, base = start + Math.round(rng.range(-4, 4));
    let h = c.notes.map(x => f(x.t / L) * amp); const idea = { notes: c.notes.map((x, k) => ({ ...x, iv: k ? Math.round(h[k] - h[k - 1] + rng.range(-1.6, 1.6)) : 0 })), len: L };
    const r = realise(idea, at, key, { lo, hi, start: base, kind, land, keep: .5 }), v = face(r, at);
    all.push({ v: v + rng() * .4, r, sh });
  }
  all.sort((a, b) => b.v - a.v); const w = all[0], x = abstract(w.r, { len: w.r.length ? undefined : 0 }); return { ...x, len: cell(cells[0], unit).len, shape: w.sh, score: +w.v.toFixed(2), first: w.r[0].m, made: w.r, tried: all.length, runners: all.slice(1, 4).map(a => ({ v: +a.v.toFixed(2), ms: a.r.map(n => n.m) })) };
}
/** How clear a face a short tune has: a range you can hold, one good leap that turns back, no aimless running, an ending that lands. */
export function face(r, at) { const ms = r.map(x => x.m), iv = ms.slice(1).map((m, k) => m - ms[k]); let v = 0;
    const range = Math.max(...ms) - Math.min(...ms), pcs = new Set(ms.map(m => m % 12)).size; v += range < 4 ? -2.5 : range > 12 ? -1.5 : range >= 5 && range <= 10 ? 1.2 : .4; v += pcs >= 3 && pcs <= 5 ? 1 : -.8;
    const leaps = iv.filter(x => Math.abs(x) >= 4).length; v += leaps === 1 ? 1.1 : leaps === 2 ? .7 : leaps === 0 ? -.4 : -1.2; iv.forEach((x, k) => { if (Math.abs(x) >= 5 && k + 1 < iv.length) v += Math.sign(iv[k + 1]) !== Math.sign(x) && Math.abs(iv[k + 1]) <= 4 ? .8 : -.5; });
    let run = 1; for (let k = 1; k < iv.length; k++) { run = Math.sign(iv[k]) === Math.sign(iv[k - 1]) && iv[k] ? run + 1 : 1; if (run > 3) v -= .5; } v -= iv.filter(x => x === 0).length / Math.max(1, iv.length) > .6 ? 1 : 0;
    if (iv.at(-1) === 0) v -= 1.1; v -= Math.max(0, iv.filter((x, k) => x === 0).length - 1) * .45; const last = r.at(-1), lc = at(last.t); if (last.deg && guides(lc).includes(last.deg)) v += .9; else if (last.deg === '1') v += .3; if (r[0].deg !== '1') v += .3; v -= r.cost * .55; v -= Math.abs(ms.length - 6) * .08; return v; }
export { chord };
