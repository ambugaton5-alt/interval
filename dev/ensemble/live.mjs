// A player made of events, for testing. Each fact arrives when a real ear could
// know it: attack first, pitch later, release later still. Simulated time only.
import path from 'node:path';
import { T, parseNote } from '../src/ensemble/theory.mjs'; import { Session } from '../src/ensemble/session.mjs'; import { sheetFor } from '../src/ensemble/mix.mjs';
import { build, wav, match } from './host.mjs'; import { SR } from '../src/ensemble/dsp/bank.mjs'; import { report } from './ears.mjs';
const BLOCK = 128, LEAD = .12;
export const midi = s => typeof s === 'number' ? s : (() => { const m = /^([A-G][#b]*)(-?\d)$/.exec(s), p = parseNote(m[1]); return (p.pc ?? p) + 12 * (+m[2] + 1); })();

/** notes: [beat, name, beats, velocity, options]. Beats count from the start of the performance. */
export function player(notes, { bpm, attackMs = 6, pitchMs = null, releaseMs = 12, id = 1 } = {}) {
  const ms = x => x / 60000 * bpm * T, ev = [], heard = [];
  for (const [b, name, len, v = .7, o = {}] of notes) {
    const t = Math.round(b * T), i = id++, m = name == null ? null : midi(name);
    ev.push({ k: 'attack', id: i, t, v, seen: t + ms(attackMs) });
    if (o.muted) { ev.push({ k: 'muted', id: i, t: t + ms(35), seen: t + ms(40) }); continue; }
    const need = pitchMs ?? 18 + 2.2 * 1000 / (440 * 2 ** (((m ?? 60) - 69) / 12)); // a little over two periods, plus the window
    if (m != null && !o.unsure) ev.push({ k: 'pitch', id: i, t: t + ms(need), m, c: o.c ?? .92, seen: t + ms(need) });
    const end = t + Math.round(len * T); ev.push({ k: 'release', id: i, t: end, seen: end + ms(releaseMs) }); heard.push({ t, d: end - t, m, v, id: i });
  }
  return { ev, heard };
}
/** Run a session. `chunk` is how often the caller asks, in milliseconds. It must not matter. */
export function run(o, take, { bars = 12, chunk = 5, at = null } = {}) {
  const s = new Session(o), end = s.score.tl.bars[Math.min(bars, s.score.tl.bars.length) - 1], stop = at ?? end.at + end.len, step = s.ear.ms(chunk), q = take.ev.slice().sort((a, b) => a.seen - b.seen || a.t - b.t); let i = 0;
  for (let t = 0; t < stop;) { t = Math.min(stop, t + step); while (i < q.length && q[i].seen <= t) s.feed({ ...q[i++] }); s.advance(t); }
  return s;
}
export const digest = s => s.out.flatMap(m => m.k === 'notes' ? m.notes.map(n => [Math.round(m.at), m.who, n.ch, n.m ?? n.lane, n.f, +n.v.toFixed(3), n.d].join(' ')) : [[Math.round(m.at), m.k, m.tag].join(' ')]);
const frame = (s, t) => Math.round((s.secs(t) + LEAD) * SR);

/** Sound of a session: the band, the partner and the test player, through the same stage. */
export async function sound(s, take, file, { you = true, band = true, partner = true, tail = 1.5, target = -16, stems = false } = {}) {
  const sh = sheetFor(s.score.styleObj), S = { ...sh, ch: { ...sh.ch, you: { ...sh.ch.lead, pan: -.12, gain: (sh.ch.lead.gain || 0) - .5 } } }, st = await build(S), acts = [];
  for (const m of s.out) { const f = frame(s, m.at); if (m.k === 'notes') { if (m.who === 'band' ? band : partner) acts.push({ f, post: m.notes }); } else if (m.k === 'withdraw') acts.push({ f, cancel: { tag: m.tag, rel: 45 } }); }
  if (you) acts.push({ f: 0, post: take.heard.filter(n => n.m != null).map((n, i) => ({ f: frame(s, s.clock ? n.t : n.t), ch: 'you', k: 'on', id: 9e6 + i, tag: 'you', m: n.m, v: n.v, d: Math.round(s.secs(n.d) * SR), ...spot(n.m) })) });
  acts.sort((a, b) => a.f - b.f); const n = Math.ceil((s.secs(s.now) + LEAD + tail) * SR / BLOCK) * BLOCK, L = new Float32Array(n), R = new Float32Array(n), a = new Float32Array(BLOCK), b = new Float32Array(BLOCK), out = {}; let i = 0, at = 0, tap = null, freed = [];
  if (stems) { tap = {}; for (const c of Object.keys(S.ch)) { out[c] = [new Float32Array(n), new Float32Array(n)]; tap[c] = (l, r) => { out[c][0].set(l, at); out[c][1].set(r, at); }; } }
  for (at = 0; at < n; at += BLOCK) { while (i < acts.length && acts[i].f <= at) { const x = acts[i++]; if (x.post) st.post(x.post.map(e => ({ ...e }))); else freed.push({ f: at, ...st.cancel(x.cancel) }); } st.process(a, b, tap); L.set(a, at); R.set(b, at); }
  await st.free(); const m = match(L, R, target); if (file) wav(path.resolve(file), m.L, m.R); return { file, ears: report(m.L, m.R), late: st.late, stems: out, L: m.L, R: m.R, cancels: freed };
}
const spot = m => { const O = [40, 45, 50, 55, 59, 64]; let s = 5; while (s > 0 && m - O[s] < 0) s--; if (m - O[s] < 5 && s > 0) s--; return { s }; };
export const tell = (s, kinds = null) => s.log.filter(l => !kinds || kinds.includes(l.k)).map(l => {
  const b = 'bar ' + (l.bar + 1); if (l.k === 'reply') return `${b} heard ${l.heard.map(h => h.n + '@' + h.beat).join(' ')} → ${l.chose}${l.how ? ' (' + l.how + ')' : ''}: ${l.said || '—'}${l.cut ? ' [cut]' : ''}\n      ${l.options.slice(0, 6).map(o => o.kind + ' ' + o.v).join(' · ')}`;
  return `${b} ${l.k} ${l.why || ''} ${l.result ? '→ ' + l.result : ''}${l.e != null ? ' e ' + l.e + ' space ' + l.space + ' touch ' + l.touch : ''}`; }).join('\n');
