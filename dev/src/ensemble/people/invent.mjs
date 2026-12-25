// New rhythms for the players who aren't drummers. The drums are a person's, all eight bars of them. From the same scene comes what an arranger decides: who plays, how busy
// each of them is, and which bars repeat. Every strike inside that is the band's own, worked out against the kick and the snare that are really there.
import { mod, rng } from '../theory.mjs'; import { gridded, formOf } from './grid.mjs'; import { placed, answer, MOVES, feelOf, level } from './time.mjs'; import { under, together } from './fit.mjs';
const U = 96, GUITAR = ['heavy', 'clean', 'acoustic'], r12 = t => Math.round(t * 12), strikes = R => { const L = []; for (let i = 0; i < R.length; i++) if (R[i] !== '.') L.push(i); return L; };

/** One player's row, bar by bar: a bar that repeats in the form repeats here, and a bar that was nearly the same changes in its second half. */
export function* rowingFor(v, model, x, form, r, heat) {
  const { per, n } = x, row = [], first = {}, moves = MOVES[v]; for (let b = 0; b < n; b++) {
    const [k, dash] = form[b % form.length], src = first[k], from = src == null ? 0 : dash ? Math.floor(per / 2) : per, seen = Object.values(first).map(j => row.slice(j * per, j * per + per).join('')), fresh = () => { const z = row.slice(b * per, b * per + per); return x.grows ? !seen.some(q => { let k = 0; for (let i = 0; i < per; i++) if ((q[i] === '.') !== (z[i] === '.')) k++; return k < 2; }) : !seen.includes(z.join('')); }; for (let i = 0; i < from; i++) row[b * per + i] = row[src * per + i];
    for (let go = 0; go < (x.grows ? 12 : 5); go++) { row.length = b * per + from; for (let i = b * per + from; i < (b + 1) * per; i++) {
        const S = Array(moves.length).fill(0); for (const [feel, w] of x.feels) { const F = placed({ ...x, row, v, i, feel }); for (let j = 0; j < moves.length; j++) S[j] += w * model.score(answer(F, moves[j])); }
        if (v !== 'comp' && x.turns.has(i)) for (let j = 0; j < moves.length; j++) if (moves[j] === '.' || x.stand && !'roR'.includes(moves[j])) S[j] = -99; // a new chord is struck when it arrives, by the riff and by the bass, and it is said by its root unless the riff is one that never stands there. That is what makes it audible
        const mx = Math.max(...S), P = S.map(s => Math.exp((s - mx) / heat)), z = P.reduce((a, b) => a + b, 0); let u = r() * z, j = 0; for (; j < P.length - 1; j++) { if (P[j] / z < .012) continue; if ((u -= P[j]) <= 0) break; } if (P[j] / z < .012) j = S.indexOf(mx); row[i] = moves[j]; }
      if (from === per || fresh()) break; } if (first[k] == null) first[k] = b; yield; }
  return row.join('');
}
/** How much happens in a plan of eight bars: an answer to the first bar, a third idea, and an ending that wasn't there halfway. */
const goesOn = f => { const k = f.map(q => q.join()); return (new Set(k.slice(0, 4)).size > 1 ? 1 : .35) * (new Set(k).size > 2 ? 1.6 : 1) * (k[7] !== k[3] ? 2.6 : .5); };
/** How long strikes last for this player, by what kind of strike it is and how far away the next one is. */
function lengths(row, hold) { const T = new Map(), on = strikes(row), kind = c => 'RME'.includes(c) ? 'X' : 'x'; on.forEach((i, k) => { const gap = Math.min(8, (on[k + 1] ?? row.length) - i); for (const id of [kind(row[i]) + gap, 'any' + gap, 'any']) (T.get(id) || T.set(id, []).get(id)).push(hold[i]); }); return (c, gap, u) => { const g = Math.min(8, gap), L = T.get(kind(c) + g) || T.get('any' + g) || T.get('any'); return L ? L[Math.floor(u * L.length)] : .8; }; }
/** Different lengths, strikes where you don't expect them, and notes that go somewhere: what there is to listen to in a row. */
export function lively(row, g) { const on = strikes(row); if (on.length < 4) return 0; const gaps = new Map(); on.slice(1).forEach((i, k) => { const d = i - on[k]; gaps.set(d, (gaps.get(d) || 0) + 1); }); const kinds = [...gaps.values()].filter(k => k / on.length > .07).length, odd = on.filter(i => i % g && (g !== 4 || i % 2)).length / on.length, moves = on.filter(i => 'mMeE'.includes(row[i])).length / on.length; return .4 * Math.min(1, moves / .3) + .35 * Math.min(1, (kinds - 1) / 2) + .25 * Math.min(1, odd / .2); }
/** The chord shape a guitar mostly strikes in this part: a fifth, a fifth and an octave, two notes. */
function grip(p) { const C = new Map(); for (const q of together(p.n.map(([t, d, m, v]) => [t / U, d / U, m, v]))) if (q.length > 1) { const k = q.map(n => n[2] - q[0][2]).join(); C.set(k, (C.get(k) || 0) + 1); } const top = [...C].sort((a, b) => b[1] - a[1])[0]; const L = top ? top[0].split(',').map(Number) : [0, 7]; return L.some(x => ![0, 5, 7].includes(x % 12)) ? [0, 7] : L; } // thirds this low, on a loud amp, are mud

/**
 * New rows for a scene. It has to be as long as the section already (band.mjs, stretch).
 * @param o { times: what was learned about time, forms: how people lay out eight bars, turns: the places where your chords change, bpm, seed, loud: a riff leads and the bass goes with it, feels: [[kind of music, weight], …], heat, tries: how many to choose from, grows: the riff has an answer, the last bar isn't the fourth one again, and everybody shares the plan }
 */
export function* rowsFor(scene, { times, forms = null, turns, bpm, seed = 1, loud = false, feels = null, heat = .9, tries = 10, grows = false }) {
  const x = gridded(scene), { g, per, m, n } = x, F = feels || [[feelOf(scene.genre), 1]], rows = Object.fromEntries(['K', 'S', 'H'].filter(v => x.rows[v]).map(v => [v, x.rows[v]])), order = (loud ? ['riff', 'bass', 'comp'] : ['bass', 'riff', 'comp']).filter(v => x.rows[v] && times[v]);
  const overlap = (a, b) => { const A = strikes(a), B = new Set(strikes(b)); return A.length ? A.filter(i => B.has(i)).length / A.length : 0; }, goes = x.rows.riff && x.rows.bass && (overlap(x.rows.bass, x.rows.riff) > .6 || loud);
  const rooted = R => { const L = strikes(R); return L.length ? L.filter(i => 'rRo'.includes(R[i])).length / L.length : 0; };
  let shared = null; for (const v of order) {
    const roots = v === 'bass' && rows.riff ? strikes(rows.riff).filter(i => 'rR'.includes(rows.riff[i])).length / strikes(rows.riff).length : 0; if (v === 'bass' && rows.riff && goes && roots > .3 && strikes(rows.riff).length / (m * n) > .9) { rows.bass = rows.riff.toLowerCase(); continue; } // the bass goes with the riff, unless the riff only lands now and then or leaves the root to somebody else
    const full = strikes(x.rows[v]).length / (m * n), much = level(full), all = [], base = v === 'comp' ? 0 : rooted(x.rows[v]), stand = v === 'bass' || v === 'riff' && base > .3; let form = shared || formOf(x.rows[v], per), L = shared ? null : forms?.[v]; if (L && n === 8 && (grows || new Set(form.map(f => f.join())).size === 1)) { const W = L.map(f => f[1] * (grows ? goesOn(f[0]) : 1)); let u = rng(seed, 'form', v)() * W.reduce((a, w) => a + w, 0); for (const [i, f] of L.entries()) if ((u -= W[i]) <= 0) { form = f[0]; break; } } if (grows && v === 'riff') shared = form; // eight bars the same are a loop: this one goes somewhere, the way other people's do
    for (let k = 0; k < tries; k++) { const row = yield* rowingFor(v, times[v], { rows, g, per, n, turns, bpm, much, feels: F, stand, given: Object.keys(rows), grows }, form, rng(seed, 'time', v, k), heat); const d = strikes(row).length / (m * n); all.push({ row, s: lively(row, g) * (grows ? 1.7 : 1) - .9 * Math.max(0, Math.abs(Math.log2((d + .05) / (full + .05))) - .25) - (row[0] === '.' ? .25 : 0) - (stand ? Math.max(0, base - rooted(row) - .1) * 1.5 : 0) }); } // as busy as they were, mostly there when the bar starts, and standing on the root about as much
    all.sort((a, b) => b.s - a.s); rows[v] = all[Math.floor(rng(seed, 'keep', v)() ** 2 * Math.ceil(all.length / 2))].row; yield; // one of the livelier ones, not always the liveliest
  }
  return { rows: Object.fromEntries(order.map(v => [v, rows[v]])), g, per, n };
}
/** Every way people lay out eight bars that isn't the same bar eight times, and how often. */
export function layouts(scenes) { const out = {}; for (const s of scenes) { if (s.n !== 8) continue; const x = gridded(s); for (const v of ['riff', 'bass', 'comp']) { if (!x.rows[v]) continue; const f = formOf(x.rows[v], x.per), kinds = new Set(f.map(q => q.join())).size; if (kinds < 2 || kinds > 4) continue; const k = JSON.stringify(f), M = out[v] ||= new Map(); M.set(k, (M.get(k) || 0) + 1); } } return Object.fromEntries(Object.entries(out).map(([v, M]) => [v, [...M].filter(q => q[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => [JSON.parse(k), n])])); }

const middle = p => { const L = p.n.map(n => n[2]).sort((a, b) => a - b); return L[L.length >> 1]; };
/** The people of a scene, playing these rows over your chords. A pitch here only says what a strike is for: the note writer fills them in. Players who have no row in it keep to their own. */
export function dressed(scene, made, to, r) {
  const x = gridded(scene), rows = made.rows; if (x.g !== made.g || x.per !== made.per || x.n !== made.n || !Object.keys(rows).length) return { ...scene };
  const { g, per, m, n } = x, end = m * n, fine = under(scene), parts = [], old = scene.parts, steps = [2, 4, 3, 1, 5, 6], main = old.filter(p => p.role === 'riff' && GUITAR.includes(p.fam)).sort((a, b) => b.n.length - a.n.length)[0]; // everybody who riffs holds the shape of the one who riffs most
  const write = (p, kind) => { const R = rows[kind], L = strikes(R), long = lengths(x.rows[kind], x.hold[kind]), shape = grip(kind === 'riff' ? main : p), out = [], memo = new Map(), low = kind === 'bass' ? 28 : 40; let last = null, k = 0; L.forEach((i, j) => {
    const t = i / g, gap = (L[j + 1] ?? R.length) - i, G = to.at(t, gap / g)?.g; if (!G) return; const c = R[i].toLowerCase(), b = Math.floor(i / per); let same = null; for (let a = b - 1; a >= 0 && same == null; a--) if (R.slice(b * per, b * per + per) === R.slice(a * per, a * per + per)) same = memo.get(i - (b - a) * per) ?? null;
    let s = same ?? (c === 'r' ? 0 : c === 'o' ? G.n : c === 'e' && last ? last : steps[k++ % steps.length]); if (c === 'm' && s === last && same == null) s = steps[k++ % steps.length]; memo.set(i, s); last = s; const pitch = low + mod(G.root - low) + 12 * Math.floor(s / G.n) + G.rel[mod(s, G.n)], d = Math.max(.1, Math.min(end - t, gap / g * long(R[i], gap, r())));
    // Two notes a fourth apart are a fifth upside down: the root is the upper one, with its fifth below it on the next string, or above the open string where there is no room.
    const over = shape.includes(5) && !shape.includes(7) ? pitch - 5 >= low ? -5 : 7 : 0; for (const iv of 'RME'.includes(R[i]) ? shape : [0]) out.push([Math.round(t * U), Math.max(8, Math.round(d * U)), pitch + iv + ('RME'.includes(R[i]) ? over : 0), 78]); }); return out; };
  for (const p of old) {
    if (p.role === 'riff' && GUITAR.includes(p.fam) && rows.riff && p !== main && middle(p) >= middle(main) + 8) parts.push({ ...p, role: 'line', of: p.of || scene }); // a guitar well above the riff has a tune, and keeps it
    else if (p.role === 'riff' && GUITAR.includes(p.fam) && rows.riff) parts.push({ ...p, n: write(p, 'riff') });
    else if (p.role === 'bass' && p.fam === 'bass' && rows.bass) { if (!parts.some(q => q.role === 'bass')) parts.push({ ...p, n: write(p, 'bass') }); }
    else if (p.role === 'comp' && rows.comp) { if (parts.some(q => q.role === 'comp')) continue; const grips = together(p.n.map(([t, d, q, v]) => [t / U, d / U, q, v])), long = lengths(x.rows.comp, x.hold.comp), L = strikes(rows.comp), at = new Map(), N = []; // the voicings are theirs, taken from the nearest moment, and the hand moves them onto your chords
      L.forEach((i, j) => { const t = i / g; let best = grips[0]; for (const q of grips) if (Math.abs(q[0][0] - t) < Math.abs(best[0][0] - t)) best = q; const gap = (L[j + 1] ?? rows.comp.length) - i, d = Math.max(.12, Math.min(end - t, gap / g * long('c', gap, r()))); at.set(r12(t), fine.at(best[0][0], best[0][1])); for (const q of best) N.push([Math.round(t * U), Math.round(d * U), q[2], q[3]]); }); parts.push({ ...p, n: N, of: { n, m, parts: [], ground: { list: to.list, len: end, at: t => at.get(r12(t)) } } }); }
    else if (['drums', 'pad', 'arp'].includes(p.role) || p.role === 'bass' && !GUITAR.includes(p.fam) && !rows.bass || p.role === 'line' && (!rows.riff || p.n.reduce((a, q) => a + q[1], 0) / p.n.length > 1.6 * U)) parts.push(p.role === 'drums' ? p : { ...p, of: p.of || scene }); // whatever is held stays as it was, and so does whoever has no new riff to get in the way of
  }
  return { ...scene, id: scene.id + '*', ground: to, parts: parts.filter(p => p.n.length > 1) };
}
