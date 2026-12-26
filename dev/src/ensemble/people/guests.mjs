// A band put together from several records: one scene's drummer, somebody else's bassist, and a third record's chords. Every phrase is still a person's.
// Who plays with whom is the band's own idea, by what it learned about which parts belong together (match.mjs). It turns a handful of arrangements into thousands.
import { rng } from '../theory.mjs'; import { gridOf, swings } from './grid.mjs'; import { about, alike, fitsWith, pace, sixteenths } from './pick.mjs';
const GUITAR = ['heavy', 'clean', 'acoustic'], isBass = p => p.role === 'bass' && !GUITAR.includes(p.fam), isTeam = p => ['comp', 'pad', 'arp'].includes(p.role) || p.role === 'riff' && p.fam !== 'heavy';
/** What each record could send: a bassist, or everybody who plays chords there. */
const JOBS = { bass: s => { const L = s.parts.filter(isBass).sort((a, b) => (b.fam === 'bass') - (a.fam === 'bass') || b.n.length - a.n.length); return L.length && L[0].n.length >= s.n ? [L[0]] : null; }, team: s => { const L = s.parts.filter(isTeam); return L.some(p => p.role === 'comp') ? L.slice(0, 4) : null; } };
/** Could these two scenes be one piece of music? The same meter and feel, nearly the same speed, and chords that move at the same places. Lower is better, and null is no. */
function near(a, b, o) { if (a.m !== b.m || a.n !== b.n || gridOf(a) !== gridOf(b) || Math.abs(sixteenths(a) - sixteenths(b)) > .06 || Math.abs(swings(a) - swings(b)) > .07) return null; const far = Math.abs(Math.log2(a.bpm / o.bpm)); return far > .3 ? null : far * 3 + (1 - alike(pace(a.anchor, a.n, a.m), o.chart)) * 1.2; }
function choose(L, r, heat = .5) { L.sort((a, b) => b.v - a.v); const top = L.slice(0, 10), P = top.map(x => Math.exp((x.v - top[0].v) / heat)); let u = r() * P.reduce((a, b) => a + b, 0); for (let i = 0; i < top.length; i++) if ((u -= P[i]) <= 0) return top[i]; return top[0]; }
/**
 * The same casting with other people in it. by: { state: scene, … } as pick.mjs chose them, all of them drummer first.
 * @param o { scenes, teach, bpm, chart, match, main: the section the song is known by, seed, thin: how a scene gets quieter }
 */
export function invited(by, o) {
  const base = by[o.main], pool = o.scenes.filter(s => (o.teach.from[s.genre] || 0) >= .6 && s.from !== base.from && near(s, base, o) != null), sent = {}, r = rng(o.seed, 'guests', o.salt || '');
  for (const job of ['bass', 'team']) { // first the ones the song is known by
    const drums = base.parts.filter(p => p.role === 'drums'), with0 = job === 'bass' ? drums : [...drums, ...(sent.bass ? sent.bass.parts : base.parts.filter(isBass))], memo = new Map(), L = []; for (const s of pool) { if (sent.bass && s.from === sent.bass.s.from) continue; const parts = JOBS[job](s); if (!parts) continue; const h = about(s), bad = near(s, base, o) + (job === 'bass' ? h.wander : h.stray) * 1.3 + Math.abs(s.full - base.full) * 1.5; if (bad > 1.6) continue; let v = 0; for (const p of parts) v += fitsWith(p, with0, s.m, s.n, o.match, memo); if (v / parts.length < -1.5) continue; /* better the band that made the record than strangers who don't listen */ L.push({ s, parts, v: v / Math.sqrt(parts.length) * .8 - bad + Math.max(...parts.map(p => p.alive || 0)) * .8 }); }
    if (L.length) sent[job] = choose(L, r); }
  if (!sent.bass && !sent.team) return null; const out = {}, kept = new Map();
  for (const [role, s] of Object.entries(by)) { const key = s.id; if (kept.has(key)) { out[role] = kept.get(key); continue; } const parts = s.parts.filter(p => !(sent.bass && isBass(p)) && !(sent.team && isTeam(p))), who = [];
    for (const job of ['bass', 'team']) { const x = sent[job]; if (!x) continue; const mine = JOBS[job](s); if (!mine && job === 'team' && role !== o.main) continue; // nobody plays chords in this section, and that was somebody's idea
      const from = role === o.main ? x : o.scenes.filter(q => q.from === x.s.from && near(q, s, o) != null).map(q => ({ s: q, parts: JOBS[job](q) })).filter(q => q.parts).map(q => ({ ...q, v: q.parts.reduce((a, p) => a + fitsWith(p, parts.filter(z => z.role === 'drums' || isBass(z)), q.s.m, q.s.n, o.match), 0) * .5 - Math.abs(q.s.full - s.full) * 3 - (job === 'bass' ? about(q.s).wander : about(q.s).stray) })).sort((a, b) => b.v - a.v)[0] || x; if (from.s.m !== s.m || from.s.n !== s.n || gridOf(from.s) !== gridOf(s)) { parts.push(...(mine || [])); continue; } const many = job === 'team' ? Math.max(1, Math.min(from.parts.length, (mine || []).length)) : 1; parts.push(...from.parts.slice(0, many).map(p => ({ ...p, of: p.of || from.s }))); who.push(from.s.id); }
    const x = { ...s, id: [s.id, ...who].join('+'), parts }; kept.set(key, x); out[role] = x; }
  return out;
}
const PLUCKED = ['clean', 'acoustic', 'keys', 'mallet'];
/** Somebody a section can't do without, from a record where they play with drums and a bass like these. `arp`: a broken chord, so that a quiet section moves. `comp`: chords, so that a riff has its ninths. */
export function figureFor(scene, { scenes, from, bpm, chart, match, seed = 1, salt = '', turned = s => s, kind = 'arp' }) {
  const with0 = scene.parts.filter(p => p.role === 'drums' || isBass(p) || kind === 'comp' && p.role === 'riff'), memo = new Map(), L = [], many = kind === 'arp' ? [.9, 4.2, 2.4] : [.4, 2.2, 1]; for (const q of scenes) {
    const w = from[q.genre]; if (w == null || w < .3 || !q.parts.some(p => p.role === kind && PLUCKED.includes(p.fam)) || kind === 'comp' && about(q).stray > .35) continue; const s = turned(q); if (!s) continue; const far = near(s, scene, { bpm, chart }); if (far == null || far > 1.5) continue;
    for (const p of s.parts) { if (p.role !== kind || !PLUCKED.includes(p.fam)) continue; const per = new Set(p.n.map(n => Math.round(n[0] / 8))).size / s.n; if (per < s.m * many[0] || per > s.m * many[1]) continue; L.push({ p: { ...p, of: p.of || s }, id: q.id, v: fitsWith(p, with0, s.m, s.n, match, memo) * .8 - far + (kind === 'arp' && ['clean', 'acoustic'].includes(p.fam) ? .5 : 0) - Math.abs(per / s.m - many[2]) * .25 - (1 - w) }); } }
  if (!L.length) return scene; const x = choose(L, rng(seed, 'figure', kind, salt)); return { ...scene, id: scene.id + '+' + x.id, parts: [...scene.parts, x.p] };
}
