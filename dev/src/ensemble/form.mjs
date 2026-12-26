// The shape of a performance: who is on stage, how much is going on, and whose turn it is.
import { T } from './theory.mjs';
export const ROLE = {
  intro: { e: .4, you: 0, label: 'Entrance' }, state: { e: .52, you: .4, label: 'Hook' }, open: { e: .42, you: 1, label: 'Your space' }, open2: { e: .6, you: 1, label: 'Your space, building' },
  lift: { e: .72, you: .6, label: 'Lift' }, break: { e: .26, you: .8, label: 'Breakdown' }, stop: { e: .55, you: 1, label: 'Stops' }, return: { e: .84, you: .5, label: 'Hook returns' }, peak: { e: .92, you: 1, label: 'Your space, full band' }, end: { e: .7, you: 0, label: 'Ending' },
};
const ARC = {
  blues: { 2: ['state', 'open'], 3: ['state', 'open', 'return'], 4: ['state', 'open', 'stop', 'return'], 5: ['state', 'open', 'open2', 'stop', 'return'], 6: ['state', 'open', 'open2', 'stop', 'peak', 'return'] },
  vamp: { 2: ['state', 'open'], 3: ['state', 'open', 'return'], 4: ['state', 'open', 'break', 'return'], 5: ['state', 'open', 'open2', 'break', 'return'], 6: ['state', 'open', 'open2', 'break', 'peak', 'return'], 7: ['state', 'open', 'open2', 'break', 'open2', 'peak', 'return'] },
  head: { 2: ['state', 'open'], 3: ['state', 'open', 'return'], 4: ['state', 'open', 'open2', 'return'], 5: ['state', 'open', 'open2', 'break', 'return'], 6: ['state', 'open', 'open2', 'break', 'peak', 'return'] },
};
ARC.song = { ...ARC.vamp, 5: ['state', 'open', 'lift', 'break', 'return'], 6: ['state', 'open', 'lift', 'break', 'peak', 'return'] };
ARC.loop = ARC.vamp;

/** The kinds of section a player can ask for by name. */
export const KINDS = Object.keys(ROLE).filter(r => r !== 'intro' && r !== 'end');

export function plan(chart, style, { seconds = 110, loop = false, blocks = null, pace = null, form = null, energy = .5, insert = null } = {}) {
  const L = chart.bars.length, reps = L >= 8 ? 1 : Math.ceil(8 / L), barSec = chart.len / T / (pace || chart.bpm) * 60 / L, sec = L * reps * barSec;
  const n = Math.max(2, blocks ?? Math.round(seconds / sec)), table = ARC[style.form || 'song'], out = []; let arc = form || (n <= 7 ? table[n] || table[6] : null);
  // A long night is several arcs: each builds, breathes and comes home, and only the last one ends.
  if (!arc) { arc = []; for (let left = n; left > 0;) { const k = left <= 7 ? Math.max(2, Math.min(6, left)) : left - 6 === 1 ? 5 : 6; arc.push(...(table[k] || table[6])); left -= k; } }
  const bars = k => Array.from({ length: L * reps }, (_, i) => i % L).slice(0, k ?? undefined);
  const whole = new Map(); for (const b of chart.bars) (whole.get(b.sec) || whole.set(b.sec, []).get(b.sec)).push(b.i); const ground = o => o.of != null && whole.get(String(o.of)) || null; // the part of your chart a section plays: a verse and a chorus have chords of their own
  if (!loop && !(Array.isArray(form) && form.some(x => x?.of != null))) { const k = Math.min(L * reps, barSec < 1.4 ? 8 : 4); out.push({ role: 'intro', bars: L >= 8 ? Array.from({ length: k }, (_, i) => L - k + i) : bars(k) }); }
  // An arrangement you wrote says more than its order: how long, how strong, who sits out, and what you call it.
  for (const x of arc) { const o = typeof x === 'string' ? { role: x } : x; if (!ROLE[o.role]) throw Error(`There is no kind of section called “${o.role}”. There is ${KINDS.join(', ')}.`); const g = ground(o), k = o.bars ? Math.max(1, Math.min(64, Math.round(o.bars))) : g ? g.length : L * reps; out.push({ role: o.role, bars: Array.from({ length: k }, (_, i) => g ? g[i % g.length] : i % L), ...(g ? { of: String(o.of), round: g.length } : {}), ...(o.play && Object.keys(o.play).length ? { play: { ...o.play } } : {}), ...(o === x ? { mine: true } : {}), ...(o.e != null ? { want: Math.max(.1, Math.min(1, o.e)) } : {}), ...(o.out?.length ? { out: [...o.out] } : {}), ...(o.name ? { label: String(o.name).slice(0, 40) } : {}) }); }
  if (insert) for (const x of insert) { const k = out.findIndex((_, i) => i === x.after); if (k >= 0) out.splice(k + 1, 0, ...Array.from({ length: x.times || 1 }, () => ({ role: x.role || out[k].role, bars: out[k].bars.slice(), added: true }))); }
  return out.map((s, i) => ({ ...ROLE[s.role], ...s, i, e: s.want ?? Math.max(.15, Math.min(1, ROLE[s.role].e + (energy - .5) * .5)) }));
}
