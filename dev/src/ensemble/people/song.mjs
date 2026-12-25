// A whole song of the band's own: whose band it sounds like, one tune, and what each section does with it.
import { mod, rng, MODES, parseKey } from '../theory.mjs'; import { TEACHERS, pickPiece, pickTune, pace, inMeter } from './pick.mjs'; import { section, under3, stretch } from './band.mjs'; import { under } from './fit.mjs';
const beat = p => p.n.map(([t, d, m, v]) => [t / 96, d / 96, m, v / 100]), HEAVY = new Set(['gallop', 'metal', 'powermetal', 'thrash', 'doom', 'stoner', 'lowriff', 'prog', 'melodicprog', 'jazzmetal', 'rock', 'grunge', 'punk']);
/** What a section is for. e: how full. tune: whether the tune is in it. */
export const PART = { state: { e: .72, tune: 1 }, open: { e: .45 }, open2: { e: .6 }, lift: { e: .8 }, break: { e: .2, loose: 1 }, stop: { e: .5 }, return: { e: .92, tune: 2 }, peak: { e: .95 }, intro: { e: .35 }, end: { e: .8 } };
/**
 * @param o { scenes, tastes, judges, match, style, key, bpm, meter: beats in a bar, sections: [{ role, bars, ground, changes }], seed, own, tune }
 */
export function plan(o) {
  const { match, style, bpm, meter, sections, seed = 1, not = new Set(), piece = null } = o, scenes = inMeter(o.scenes, meter), K = parseKey(o.key), teach = TEACHERS[style]; if (!teach) return null; const longest = sections.reduce((a, s) => s.bars > a.bars ? s : a, sections[0]), chart = pace(longest.changes, longest.bars, meter), minor = MODES[K.mode].includes(3) || K.mode === 'blues';
  const want = sections.map(s => ({ role: s.role, e: PART[s.role]?.e ?? .6, room: !PART[s.role]?.tune, loose: !!PART[s.role]?.loose })), P = pickPiece(piece ? scenes.filter(s => s.from === piece) : scenes, want, { teach, bpm, m: meter, chart, minor }, seed, not); if (!P.length) return null; const p = P[0], hook = p.plan[Math.max(0, sections.findIndex(s => PART[s.role]?.tune))], tune = o.tune === false ? null : pickTune(scenes, hook, { match, bpm, seed, from: teach.from });
  return { piece: p.id, scenes: p.plan, tune, cost: p.cost, minor, heavy: HEAVY.has(style) };
}
/** The notes of one section: [player, start, length, pitch, strength], in beats from its start. */
export function play(o, P, i) {
  const s = o.sections[i], K = parseKey(o.key), key = { pc: K.pc, mode: K.mode }, base = P.scenes[i], what = PART[s.role] || {}, tune = what.tune && P.tune ? { L: beat(stretch({ ...P.tune.s, parts: [P.tune.p] }, s.bars).parts[0]), from: under(stretch({ ...P.tune.s, parts: [P.tune.p] }, s.bars), true) } : null;
  const twin = P.scenes.findIndex((q, j) => j < i && q === base && !!tune === !!(PART[o.sections[j].role]?.tune && P.tune)), r = section(base, { to: s.ground, n: s.bars, key, tastes: o.tastes, judges: o.judges, seed: (o.seed || 1) * 131 + (twin >= 0 ? twin : i) * 0 + 7, own: o.own ?? 1, strict: o.strict ?? true, tune, leads: !tune && !!what.tune, low: o.low ?? 40, want: o.want ?? 1 });
  if (tune && r.tune && what.tune === 2 && P.heavy) for (const n of under3(r.tune, s.ground)) r.notes.push(['gtr3', ...n]); return { ...r, scene: base, tuneFrom: tune ? P.tune.s.id : null };
}
