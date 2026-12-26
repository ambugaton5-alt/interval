// A whole song of the band's own: whose band it learns this one from, what each section is for, and what comes back.
import { mod, MODES } from '../theory.mjs'; import { TEACHERS, teachersOf, pickPiece, pickTune, pace, sixteenths, halved, doubled, others, spares, stretchOf } from './pick.mjs'; import { takes, stretch, seats, under3 } from './band.mjs'; import { under, together } from './fit.mjs'; import { remeter } from './meter.mjs'; import { rowsFor, dressed } from './invent.mjs'; import { gridOf, swings } from './grid.mjs'; import { waysOut, leaving, landing } from './fills.mjs'; import { invited, figureFor } from './guests.mjs'; import { rng } from '../theory.mjs';
/** What a section is for. e: how full. main: what the song is known by. like: whose music comes back here. loose: may be thin on drums. tune: whether the band's tune is in it, 2 with a second voice. */
export const PART = { state: { e: .66, main: 1, tune: 1 }, return: { e: .9, like: 'state', tune: 2 }, open: { e: .45 }, open2: { e: .62, like: 'open' }, lift: { e: .78 }, break: { e: .2, loose: 1 }, stop: { e: .5, like: 'state' }, peak: { e: .95 }, intro: { e: .35, like: 'state', loose: 1 } };
const halves = new WeakMap(), LOUD = new Set(['gallop', 'metal', 'powermetal', 'thrash', 'doom', 'stoner', 'lowriff', 'prog', 'melodicprog', 'jazzmetal', 'funkmetal', 'rock', 'grunge', 'punk']);
/** Let it ring: one strike where the chord changes and at the start of every other bar, held. */
const ring = (p, s) => { const at = new Set(), U = 96, bar = s.m * U, out = []; for (const c of s.anchor) at.add(Math.round(c[0] * U)); for (let b = 0; b < s.n; b += 2) at.add(b * bar); const L = [...at].sort((a, b) => a - b), end = s.n * bar; L.forEach((t, i) => { const near = p.n.filter(n => n[0] >= t - 6 && n[0] < t + U * 1.6), t0 = Math.min(...near.map(n => n[0])); for (const n of near) if (n[0] - t0 < 6) out.push([t, (L[i + 1] ?? end) - t - 4, n[2], n[3]]); }); return out.length > 1 ? { ...p, n: out } : p; };
/** Fewer people for a quiet moment: tunes and figures leave first, then held chords. Drums, bass and one more always stay. In a breakdown that nobody wrote, the riff stops and rings. */
export function thin(scene, e, clean = false) {
  let over = scene.full - (.5 + .45 * e); if (over < .12) return scene; let P = scene.parts.slice(); for (const role of clean ? ['voice', 'solo', 'line', 'pad', 'comp', 'arp', 'riff'] : ['voice', 'solo', 'line', 'arp', 'pad', 'comp', 'riff']) for (let i = P.length - 1; i >= 0 && over > .05; i--) if (P[i].role === role && P.filter(p => !['drums', 'bass', 'voice', 'solo'].includes(p.role)).length > 1) { P.splice(i, 1); over -= .06; } if (e < .3 && over > .05) P = P.map(p => ['riff', 'bass', 'comp'].includes(p.role) ? ring(p, scene) : p); return { ...scene, parts: P };
}
/**
 * Who plays what in every section. The same song always gets the same answer.
 * @param o { book, style: its name, key: { pc, mode }, bpm, meter: beats in a bar, groups: where they are counted from, sections: [{ role, bars, changes: [[beat], …] }], seed, tune: does the band carry one, plain: one arrangement all the way through, easy: for somebody still learning, push: how much thinner or fuller than usual, leads: the band has a tune although nobody asked for one, 1 when the riff comes back, 2 from the start, vary: 'few', 'some' or 'many' changes, known: learn from songs by known bands too, not: pieces to leave out, piece: this one }
 */
export function cast(o) {
  const { book, style, key, bpm, meter, sections, seed = 1, tune = false, plain = false, not = new Set(), piece = null, own = 1, easy = false, push = 0, leads = 0, vary = 'some', known = false } = o, teach = teachersOf(style, known), memo = style + (known ? '+' : ''); if (!teach || !sections.length) return null; const S = sections.filter(s => s.role !== 'end'), first = S.find(s => PART[s.role]?.main) || S[0], chart = pace(first.changes, first.bars, meter), minor = MODES[key.mode].includes(3) || key.mode === 'blues';
  const roles = [first.role, ...new Set(S.map(s => s.role).filter(r => r !== first.role))], want = roles.map(r => { const p = PART[r] || PART.open, k = p.like ? roles.indexOf(p.like) : -1; return { role: r, e: r === first.role || p.like === first.role ? p.e : Math.max(.12, Math.min(1, p.e + push)), loose: p.loose, main: r === first.role, clean: !!teach.clean?.includes(r), ...(k >= 0 ? { like: k } : {}) }; }).sort((a, b) => !!b.main - !!a.main || (a.like != null) - (b.like != null)); for (const w of want) if (w.like != null) w.like = want.findIndex(x => x.role === roles[w.like]);
  const all = teach.half ? (halves.get(book) || halves.set(book, {}).get(book))[memo] ||= [...book.scenes, ...book.scenes.filter(s => teach.from[s.genre] && s.m === 4 && s.n === 8).map(halved)] : teach.doubles ? (halves.get(book) || halves.set(book, {}).get(book))[memo] ||= [...book.scenes, ...book.scenes.filter(s => teach.doubles.includes(s.genre)).map(doubled).filter(Boolean)] : book.scenes, P = pickPiece(piece ? all.filter(s => s.from === piece) : all, want, { teach, bpm, meter, chart, minor, rewritten: own > 1 && LOUD.has(style), easy, salt: [style, key.pc, key.mode].join() }, seed, not)[0]; if (!P) return null;
  const by = {}, more = {}, seatsOf = x => seats(x, { leads: 0 }).map(q => q.chair).sort().join(), suited = { teach, bpm, meter, chart, minor, rewritten: own > 1 && LOUD.has(style), easy };
  // A scene in this song's meter, as full as the moment asks for, with whoever that moment can't do without.
  const ready = (s, w) => {
    const x = s.m === meter ? s : remeter(s, meter, o.groups); if (!x || plain) return x; let q = thin(x, w.main || w.like != null && want[w.like].main ? w.e + push : w.e, w.clean); const has = f => q.parts.some(f), invite = kind => figureFor(q, { scenes: all, from: w.clean && teach.soft || teach.from, bpm, chart, match: book.match, seed, salt: [style, w.role].join(), turned: z => z.m === meter ? z : remeter(z, meter, o.groups), kind });
    if (w.clean && !has(p => p.role === 'arp' || p.role === 'comp' && p.fam !== 'heavy')) q = invite('arp'); if (teach.chords && !w.clean && !has(p => ['comp', 'pad'].includes(p.role) && p.fam !== 'heavy')) q = invite('comp'); return q;
  };
  // When a section comes round again, it is played the way they played it another time, as long as nobody comes or goes.
  const takes = (s, w, x) => own > 1 ? [] : others(all, s).map(q => q.m === meter ? q : remeter(q, meter, o.groups)).filter(Boolean).map(q => thin(q, w.e, w.clean)).filter(q => seatsOf(q) === seatsOf(x));
  for (const [i, w] of want.entries()) { const s = plain ? P.plan[0] : P.plan[i]; if (!(by[w.role] = ready(s, w))) return null; if (!plain && !o.mix && own <= 1) more[w.role] = takes(s, w, by[w.role]); }
  if (!plain && !o.mix) rounds.set(by, { want, ready, takes, all, suited, main: P.plan[want.findIndex(w => w.main)], used: new Set(P.plan.map(stretchOf)), seed, found: {}, fits: {}, outs: {} });
  if (o.mix && !LOUD.has(style) && !plain) Object.assign(by, invited(by, { scenes: all, teach, bpm, chart, match: book.match, main: first.role, seed, salt: [style, key.pc, key.mode].join() }) || {});
  const loud = LOUD.has(style) && by[first.role].parts.some(p => p.fam === 'heavy'), hook = by[first.role], T = tune || leads ? pickTune(book.scenes, hook, { match: book.match, bpm, seed, from: teach.from }) : null;
  return { piece: P.id, cost: P.cost, by, more, main: first.role, tune: T, minor, loud, style, plain, push, tuneIn: tune || leads > 1 ? ['state', 'return'] : ['return'], vary, late: sixteenths(hook) };
}
const rounds = new WeakMap(), hard = f => f === 'heavy';
/**
 * The same song the next time round. What it is known by stays, played by the same people. The other kinds of section are other music, so that a loop you practice over for a quarter of an hour isn't the same three minutes five times. Jazz has no riff to come back to, so there everybody plays on.
 * Works in small steps, and only on the kind of section that comes up. Nobody joins: a part without a chair is left out, and music that needs it isn't chosen.
 * @param turn  how many times this kind of section, or the whole loop, has been heard before
 */
export function* nextTime(C, turn, role) {
  const X = turn && !C.plain ? rounds.get(C.by) : null, w = X?.want.find(x => x.role === role); if (!w) return C; const kin = w.like != null ? X.want[w.like] : w; if (kin.main && !X.suited.teach.talks || !kin.main && C.vary === 'few') return C;
  const fit = (s, w) => { const id = w.role + '|' + s.id; if (id in X.fits) return X.fits[id]; let q = X.ready(s, w); if (q) { for (let k = 0; k < 6; k++) { const out = new Set(seats(q, { loud: C.loud, leads: 0 }).filter(c => { const h = C.chairs[c.chair]; return !h || c.chair.startsWith('gtr') && hard(h.fam) !== hard(c.fam); }).map(c => c.i)); if (!out.size) break; q = { ...q, parts: q.parts.filter((p, i) => !out.has(i)) }; } /* whoever is left may move over, so it is asked again */ const has = f => q.parts.some(f); if (!has(p => p.role === 'drums') || !has(p => p.role === 'bass') || !has(p => !['drums', 'bass', 'voice', 'solo', 'line'].includes(p.role))) q = null; } return X.fits[id] = q; };
  let L = X.found[kin.role]; if (!L) { L = [null]; let best = null; for (const { s, v } of yield* spares(X.all, { w: kin, opts: X.suited, main: X.main, used: X.used, seed: X.seed })) { best ??= v; if (L.length > (kin.main || C.vary === 'many' ? 5 : 3) || v > best + 1.2) break; yield; if (!fit(s, kin)) continue; X.used.add(stretchOf(s)); L.push(s); } X.found[kin.role] = L; }
  const s = L[turn % L.length], q = s && fit(s, w); return q ? { ...C, by: { ...C.by, [kin.role]: fit(s, kin), [role]: q }, more: { ...C.more, [role]: X.takes(s, w, q) }, root: C.by, fresh: true } : C;
}
/** Whose music a section is played from: the way it was written, or another time they played it. */
export const baseOf = (C, role, again) => { const L = again ? C.more?.[role] || [] : []; return (again ? [C.by[role], ...L][again % (L.length + 1)] : null) || C.by[role] || C.by[C.main]; };
/** How the drummer leaves a section he has played `heard` times before: as written the first time, then another way, and now and then straight on. `said`: how often he did each of them already, so that he doesn't lean on one. */
export function leavesBy(C, base, heard, said = {}) {
  const X = heard && !C.plain ? rounds.get(C.root || C.by) : null; if (!X || (C.vary === 'few' ? heard % 4 !== 2 : heard % 3 === 0)) return null; const L = X.outs[base.id] ||= waysOut(base, { scenes: X.all, from: X.suited.teach.from, bpm: X.suited.bpm, seed: X.seed, calm: X.suited.easy, feel: s => [gridOf(s), swings(s), sixteenths(s)] }); if (!L.length) return null; const from = (heard - 1 - Math.floor(heard / 3)) % L.length, x = [...L.slice(from), ...L.slice(0, from)].reduce((a, b) => (said[b.id] || 0) < (said[a.id] || 0) ? b : a); said[x.id] = (said[x.id] || 0) + 1; return x;
}
/** A drummer who holds back keeps his hats closed and his cymbals for the start. One who doesn't opens them on the beat when the band is at its fullest. */
function handled(s, push, role) {
  if (!push) return s; const big = push > 0 && ['return', 'peak', 'lift'].includes(role); if (push > 0 && !big) return s; return { ...s, parts: s.parts.map(p => p.role !== 'drums' ? p : { ...p, n: [...p.n].map(([t, d, m, v]) => [t, d, big ? m === 42 && t % 96 < 7 ? 46 : m : m === 46 || [49, 57].includes(m) && t > 10 ? 42 : m, v]) }) };
}
/** The same bars with the drummer coming in or leaving another way. Nobody else plays anything different, so nothing else has to be worked out again. */
export function drummed(notes, base, n, { out = null, land = false, push = 0, role = '' }) { let x = handled(stretch(base, n), push, role); if (out) x = leaving(x, out); if (land) x = landing(x); const d = x.parts.filter(p => p.role === 'drums').sort((a, b) => b.n.length - a.n.length)[0]; return [...notes.filter(q => q[0] !== 'drums'), ...d.n.map(([t, l, m, v]) => ['drums', t / 96, l / 96, m, v / 100])]; }
/** The chairs that are filled anywhere in the song, and what most of their parts were written for. */
export function chairs(C) {
  const out = {}; for (const [role, s] of Object.entries(C.by)) for (const x of seats(s, { loud: C.loud, leads: 0 })) { const c = out[x.chair] ||= { fams: {}, progs: {} }; c.fams[x.fam] = (c.fams[x.fam] || 0) + 1; c.progs[x.prog] = (c.progs[x.prog] || 0) + 1; } if (C.tune) { (out.gtr2 ||= { fams: {}, progs: {} }).fams.heavy = 99; if (C.loud) (out.gtr3 ||= { fams: {}, progs: {} }).fams.heavy = 99; }
  const most = x => Object.entries(x).sort((a, b) => b[1] - a[1])[0]?.[0]; return Object.fromEntries(Object.entries(out).map(([k, c]) => [k, { fam: most(c.fams), prog: +(most(c.progs) ?? 0) }]));
}
/**
 * The notes of one section, a small step at a time.
 * @param s { role, bars, to: the ground, again: how many times this kind of section has been, was: what was played here before a chord was changed }   @param had  what earlier sections played, by role
 */
export function* playing(o, C, s, had = {}) {
  const what = PART[s.role] || {}, n = s.bars, own = o.own ?? 1, kin = what.like || s.role, seed = (o.seed || 1) * 131 + 7 + (s.again && !what.main && !what.like && !C.plain ? s.again * 1009 : 0); let base = baseOf(C, s.role, s.again); const tuned = !!(what.tune && C.tune && (C.tuneIn || ['state', 'return']).includes(s.role)), T = tuned ? { ...C.tune.s, parts: [C.tune.p] } : null, laid = T && stretch(T, n), tune = laid ? { L: laid.parts[0].n.map(([t, d, m, v]) => [t / 96, d / 96, m, v / 100]), from: under(laid, true) } : null, old = had[what.like] || (s.again ? had[s.role] : null);
  // Rhythms of the band's own. A section whose music comes back has the rhythm it had.
  if (own > 1 && o.book.times) { const src = stretch(C.by[kin] || C.by[C.main], n), g = gridOf(src), made = yield* rowsFor(src, { times: o.book.times, forms: o.book.forms, turns: new Set(s.to.list.map(c => Math.round(c.t * g))), bpm: o.bpm, seed: seed + [...kin].reduce((a, c) => a + c.charCodeAt(0), 0), loud: C.loud, feels: C.feels || (C.loud ? [['M', 1]] : null), grows: !!TEACHERS[C.style]?.grows }); base = dressed(stretch(base, n), made, s.to, rng(seed, 'dress')); }
  const r = yield* takes(base, { to: s.to, n, key: o.key, tastes: o.book.tastes, judges: o.book.judges, seed, own: Math.min(1, own), strict: o.strict ?? true, tune, leads: 0, loud: C.loud, low: o.low ?? 40, point: o.point, want: o.want ?? 1, like: s.was || (old && old.n === n ? old.theme : null), tries: o.tries ?? 1 }, s.was ? 1 : o.takes ?? 3);
  if (tuned && r.tune && what.tune === 2 && C.loud) for (const x of under3(r.tune, s.to)) r.notes.push(['gtr3', ...x]); had[s.role] ||= { theme: r.theme, n }; return { ...r, scene: base.id };
}
export { together, mod };
