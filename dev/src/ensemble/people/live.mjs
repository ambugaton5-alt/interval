// Where the band that learned from people meets the rest of the app: your chart, the form of the song, the stage and the clock.
import { T, mod, low as lowOf } from '../theory.mjs'; import { cast, chairs, playing, nextTime, baseOf, leavesBy, drummed, PART } from './song.mjs'; import { TEACHERS } from './pick.mjs'; import { ahead } from './fit.mjs'; import { toTracks, onNeck } from './hands.mjs'; import { loads, set } from './faders.mjs'; import { everybody } from '../surprise.mjs'; import { minded, pull, instead } from './listening.mjs'; import { ROLE } from '../form.mjs'; import { haveBook } from '../choices.mjs';
let book = null; const casts = new Map(), kept = new Map(), hold = (M, k, v, most) => { M.delete(k); M.set(k, v); while (M.size > most) M.delete(M.keys().next().value); return v; };
/** What this computer's band has learned (book.mjs). Without a book it plays the way it did before. */
export const learnFrom = b => { book = b; haveBook(b); casts.clear(); kept.clear(); };
export const learned = () => !!book;
/** A piece much further from what was asked for than this has nothing to teach about it. */
const FAR = 2.9;

const changesOf = (tl, sec) => tl.changes.filter(c => c.t < sec.end - 1 && c.end > sec.at + 1).map(c => [Math.max(0, (c.t - sec.at) / T), c]);
/** What the three settings on the page ask of these people. The middle of each is how they play by themselves. energy: thinner or fuller, everywhere but in the choice of the riff. space: with little room for you the band has a tune of its own, with some of it only when the riff comes back. variation: how often there is something new. */
export const wishes = ({ energy = .5, space = .5, variation = .5 }, tune) => ({ push: Math.abs(energy - .5) < .07 ? 0 : Math.max(-.22, Math.min(.22, (energy - .5) * .8)), leads: tune || variation <= .05 || space >= .62 ? 0 : space >= .4 ? 1 : 2, vary: variation < .3 ? 'few' : variation > .6 ? 'many' : 'some' });
/** Who this song is learned from, or null when the band should play it the way it did: a kind of music nobody has taught it, or a player who was told exactly what to do. */
export function casting({ chart, style, secs, tl, seed = 1, controls = {}, tune = true, locks = {}, fixed = [], handed = [], melody = null, ease = 0, given = null, bpm = chart.bpm, own = 1, mix = false, known = false, whole = false }) {
  if (!book || !TEACHERS[style.id] || style.exact || chart.m.comp || melody || given || fixed.length || handed.length || Object.keys(locks).length) return null;
  const S = secs.map(s => ({ role: s.role, bars: s.n, changes: changesOf(tl, s) })), plain = (controls.variation ?? .5) <= .05, wish = wishes(controls, tune), id = JSON.stringify([style.id, wish.push, wish.leads, wish.vary, chart.key.pc, chart.key.mode, bpm, chart.m.len, chart.m.groups, seed, tune, plain, own > 1, mix, known, !!ease, whole, S.map(s => [s.role, s.bars, s.changes.map(c => c[0])])]); if (casts.has(id)) return hold(casts, id, casts.get(id), 24);
  const C = cast({ book, style: style.id, key: { pc: chart.key.pc, mode: chart.key.mode }, bpm, meter: chart.m.len / T, groups: chart.m.groups?.map(g => g / T), sections: S, seed, tune, plain, own, mix, known, whole, easy: !!ease, ...wish }); return hold(casts, id, C && C.cost <= FAR + (ease ? 1.8 : TEACHERS[style.id].grows ? 1 : 0) ? { ...C, id, seed, r: C.late / (1 - C.late), chairs: chairs(C), loads: loads(C, { bpm }) } : null, 24);
}

/** A heavy riff is on both sides all through the song: where a section has one guitar for it, that guitar is played twice. A note the right side has to itself stays there. */
function twice(C, by) { const L = by.gtr, R = by.gtrR || []; if (!C.loud || !C.chairs.gtrR || !L?.length || R.length > L.length * .3) return by; const has = new Set(R.map(n => n.t)); by.gtrR = [...L.filter(n => !has.has(n.t)).map(n => ({ ...n, take: 2 })), ...R].sort((a, b) => a.t - b.t); return by; }
/** Every chord under a section, as one word: the same word means the same notes can be played again. */
const wordOf = (to) => to.list.map(x => [x.t, x.end, x.low, x.g ? x.g.root + ':' + x.g.iv + ':' + x.g.rel : 0].join()).join('|');
/** A section, a small step at a time, or the one that was worked out before. @param o  { C, key, to: its ground, role, n, again, was, had, own, stay, tune, bpm } */
function* worked({ C, key, to, role, n, again, was = null, had, own, stay, tune, bpm, point = null }) {
  const what = PART[role] || {}, id = JSON.stringify([C.id, baseOf(C, role, again).id, key.pc, key.mode, role, n, wordOf(to), what.main || what.like ? !!again : again, own, stay, tune, point]) + (was ? JSON.stringify([...(was.riff || was.bass || [])].map(x => x[1].m)) : ''); let r = kept.get(id); if (r) hold(kept, id, r, 90);
  else { const g = playing({ book, key: { pc: key.pc, mode: key.mode }, bpm, seed: C.seed, own, strict: stay, low: 40 + tune, point }, C, { role, bars: n, to, again, was }, had); let x = g.next(); while (!x.done) { yield; x = g.next(); } r = hold(kept, id, x.value, 90); } had[role] ||= { theme: r.theme, n }; return r;
}
/**
 * Plays the whole song, two bars at a time. It yields before every step, like the band it stands in for, and works out a section in small pieces when the section comes up.
 * @param o { score, C: the casting, secs, tl, key, seed, stay, cast: who was sent home, keep: the performance before an edit, settle: rests, one bass note at a time, one hand per guitar, point: the notes the listener has to hear, when it isn't the scale's own, pass: how many times the loop has come round, yours: { find(sec): where a phrase of yours goes in this section, join(player, notes, it) }, when somebody is listening }
 */
export function* performing({ score, C, secs, tl, key, stay, cast: here, keep = null, settle, own = 0, point = null, pass = 0, yours = null, minds = false }) {
  let lately = 0; const { tracks, ledger } = score, st = score.styleObj, tune = st.tune || 0, had = {}, had0 = {}, times = {}, heard = {}, said = {}, grid = st.grid, swings = st.grid === 3; let led = pass > 0; score.people = { piece: C.piece, scenes: Object.fromEntries(Object.entries(C.by).map(([r, s]) => [r, s.id])) };
  for (const sec of secs) {
    const asked = sec.want == null ? null : { e: sec.want, plan: ROLE[sec.role].e }; // how strong you wrote this section
    const units = []; for (let i = 0; i < sec.n; i += 2) units.push(tl.bars.slice(sec.from + i, sec.from + Math.min(sec.n, i + 2))); const push = (L, w, a, z) => { if (here && here[w.replace('gtrR', 'gtr').replace('gtr3', 'gtr2')] === false) return; (tracks[w] ||= []).push(...L.filter(n => n.t >= a && n.t < z).map(n => ({ ...n, sec: sec.i, by: 'people', ...(C.push && n.v ? { v: Math.min(.99, n.v * (1 + C.push * .5)) } : {}) }))); };
    if (sec.role === 'end') { yield { score, sec, bars: units[0], u: 0 }; for (const [w, L] of Object.entries(ending(sec, tl, C, st))) push(L, w, sec.at, sec.end); settle(sec, sec.at, sec.end); continue; }
    if (minds && !sec.mine) { const it = instead(yield { score, sec, bars: units[0], u: 0 }, sec, Object.keys(C.by)); if (it) { ledger.push({ kind: 'instead', sec: sec.i, bar: sec.from, plan: sec.role, plays: it.role }); sec.plan = sec.role; sec.role = it.role; sec.e = it.e; } } // where you are in your solo decides, not the bar number. An arrangement you wrote yourself is kept
    const nth = times[sec.role] = (times[sec.role] ?? -1) + 1, to = ahead(tl, key, sec.at / T, (sec.end - sec.at) / T, T), how = { C, role: sec.role, n: sec.n, again: nth, own, stay, tune, bpm: score.bpm, point }; let by = null; how.push = C.push || 0;
    // Whose music this section is this time, and how the drummer leaves it. It is settled for every section, played again or not, so that an edit in one place doesn't change a fill in another.
    const run0 = function* (g) { let x = g.next(); while (!x.done) { yield { score, sec, bars: units[0], u: 0 }; x = g.next(); } return x.value; }, kin = PART[sec.role]?.like || sec.role, per = f => secs.filter(f).length, music = s => (PART[s.role]?.like || s.role) === kin, loops = pass * per(music);
    how.C = yield* run0(nextTime(C, kin === C.main ? loops + secs.slice(0, secs.indexOf(sec)).filter(music).length : C.vary === 'many' ? pass * per(s => s.role === sec.role) + nth : pass, sec.role)); if (pass && !how.C.fresh) how.again = nth + pass * per(s => s.role === sec.role);
    const base = baseOf(how.C, sec.role, how.again); heard[base.id] = (heard[base.id] ?? -1) + 1; how.out = leavesBy(how.C, base, heard[base.id] + (how.C.fresh ? pass : loops), said); const wink = score.winks.find(e => e.sec === sec.i); if (wink) { ledger.push({ kind: 'surprise', sec: sec.i, bar: wink.bar, n: wink.n, what: wink.kind, words: wink.words }); if (wink.kind !== 'duo') how.out = null; } how.land = led && LANDS(C.style); led = !!how.out || !!wink && wink.kind !== 'duo';
    for (const [u, bars] of units.entries()) {
      const told = yield { score, sec, bars, u }, mood = minds && told || asked, a = bars[0].at, z = bars.at(-1).at + bars.at(-1).len;
      // After an edit, bars that don't touch the changed chord are the performance you already know.
      if (keep && keep.score.tl.bars[bars.at(-1).i] && bars.every(b => !keep.near.has(b.ci) && keep.score.tl.bars[b.i].ci === b.ci && keep.score.tl.bars[b.i].at === b.at)) { for (const [w, L] of Object.entries(keep.score.tracks)) (tracks[w] ||= []).push(...L.filter(n => n.t >= a && n.t < z).map(n => ({ ...n }))); ledger.push(...keep.score.ledger.filter(l => l.kind === 'bars' && l.bar === bars[0].i)); continue; }
      if (!by) {
        const run = function* (g) { let x = g.next(); while (!x.done) { yield { score, sec, bars, u }; x = g.next(); } return x.value; }; let was = keep?.score.themes?.[sec.i]; if (pass && !how.C.fresh && !had[sec.role]) yield* run(worked({ ...how, again: 0, key, to, had })); // the riff they are known by, before they play it another way
        // In another key or another scale it is still the same riff: first the way it went where they were chosen, then that, moved.
        const F = was ? null : C.first, s0 = F?.secs[sec.i]; if (own && s0?.role === sec.role && s0.n === sec.n && s0.end - s0.at === sec.end - sec.at) { const to0 = ahead(F.tl, F.key, s0.at / T, (s0.end - s0.at) / T, T), there = { ...how, key: F.key, to: to0, had: had0 }; if (pass && !how.C.fresh && !had0[sec.role]) yield* run(worked({ ...there, again: 0 })); const r0 = yield* run(worked(there)); if (F.key.pc !== key.pc || F.key.mode !== key.mode || wordOf(to0) !== wordOf(to)) was = r0.theme; }
        const r = yield* run(worked({ ...how, key, to, was, had })); (score.themes ||= {})[sec.i] = r.theme; by = twice(C, toTracks(how.out || how.land || how.push ? drummed(r.notes, base, sec.n, how) : r.notes, { at: sec.at, end: sec.end, grid, swing: swings, late: C.late, low: -tune, leads: r.lead ? [r.lead] : [], bpm: score.bpm })); if (wink) by = everybody(by, wink, { style: st, key, tl, crew: Object.keys(C.chairs), neck: L => onNeck(L, { low: -tune, grid, beat: 60000 / score.bpm }) }); score.rub = Math.max(score.rub || 0, r.rub || 0); ledger.push({ kind: 'people', sec: sec.i, role: sec.role, bar: bars[0].i, piece: C.piece, scene: r.scene, take: r.take }); }
      // What you have been playing. A phrase of yours can become the line everybody plays at the end of four bars, and the way you play sets how hard and how full these two are.
      if (u === 0 && !wink) { const L = yours?.find(sec) || []; if (L.length) { by = { ...by }; for (const it of L) for (const w of Object.keys(by)) by[w] = yours.join(w, by[w], it).sort((p, q) => p.t - q.t); } }
      const from = mood === asked && asked ? { ...sec, e: asked.plan } : sec, turned = mood ? pull(mood, from) : 0, chordal = Object.keys(by).filter(w => w !== 'drums' && w !== 'bass' && by[w].some(n => n.t >= a && n.t < z)); for (const [w, L] of Object.entries(by)) push(mood ? minded(w, L.filter(n => n.t >= a && n.t < z), mood, { sec: from, a, z, loud: C.loud, space: score.controls.space, others: chordal.length > 1, first: turned >= .1 && lately < .1 }) : L, w, a, z); lately = turned; settle(sec, a, z); ledger.push({ kind: 'bars', sec: sec.i, bar: bars[0].i, extra: [], talk: [], cost: 0, rounds: 0 });
    }
  }
}
const LANDS = style => !['swing', 'jazzwaltz', 'bossa', 'samba'].includes(style);
/** The last chord, by everybody. */
function ending(sec, tl, C, st) {
  const b = tl.bars.at(-1), c = b.chords[0].c, d = b.len * 1.5, t = b.at, out = { drums: [{ t, lane: 'K', v: .95, d: T * 4 }, { t, lane: 'C', v: .85, d: T * 8 }] }; if (c.nc) return out; let m = st.bass?.range?.[0] ?? 28; while (mod(m) !== lowOf(c)) m++; out.bass = [{ t, d, m, v: .86, tok: 'R', first: true, hit: t }]; let g = 40 + (st.tune || 0); while (mod(g) !== c.root) g++;
  const fifth = c.tones.find(x => /5/.test(x.deg)), power = [g, g + (fifth ? mod(fifth.pc - c.root) : 12), g + 12]; for (const w of ['gtr', 'gtrR']) if (C.chairs[w]) out[w] = power.map((m, i) => ({ t, d, m, v: .78, s: i, f: Math.max(0, m - [40, 45, 50][i]), hit: t, tok: 'X', off: i * 11, art: null }));
  const chord = c.tones.map(x => { let q = 57 + mod(x.pc - 57); while (q > 72) q -= 12; return q; }).sort((a, b) => a - b); for (const w of ['keys', 'keys2']) if (C.chairs[w]) out[w] = chord.map(m => ({ t, d, m, v: .66, hit: t, tok: 'x', hand: m < 60 ? 'L' : 'R' })); return out;
}
/** The desk for this song: the chairs that are filled, each with its fader where the part belongs. */
export function balanced(C, ch, plain) { const kind = ['swing', 'jazzwaltz'].includes(C.style) ? 'jazz' : C.loud ? 'loud' : 'soft', out = {}; for (const [w, c] of Object.entries(ch)) { if (w === 'lead') { out[w] = c; continue; } const at = C.chairs[w] ? w : w === 'gtrR' && C.chairs.gtr ? 'gtr' : null; if (at || w === 'drums' || w === 'bass') out[w] = set(c, plain[w] || c, C.loads[at || w], kind); } return out; }
/** What each chair plays on, where the style has nobody sitting there. The names are the desk's own (mix.mjs). */
export function sounds(C, style) {
  const out = {}, has = w => !!style[w] || style.hook?.by === w, keysy = p => p < 4 ? 'piano' : p < 8 ? 'ep' : p < 16 ? 'ep' : p < 24 ? 'organ' : p < 56 ? 'strings' : p < 80 ? 'organ' : 'syn:pad'; for (const [w, x] of Object.entries(C.chairs)) {
    if (w === 'gtrR') { out.gtrR = 'the other side'; continue; } if (['drums', 'bass'].includes(w)) continue; if (w.startsWith('keys')) { const n = keysy(x.prog); if (!has(w) || w === 'keys2') out[w] = n; continue; } if (has(w)) continue;
    out[w] = x.fam === 'acoustic' ? x.prog === 24 ? 'nylon' : 'acoustic' : x.fam === 'heavy' ? w === 'gtr' ? 'CRUNCH' : C.loud ? 'SOLO' : 'EDGE' : ['strings', 'pad'].includes(x.fam) && !w.startsWith('gtr') ? 'strings' : C.loud && w === 'gtr2' ? 'SOLO' : 'GLASS'; } return out;
}
export { PART };
