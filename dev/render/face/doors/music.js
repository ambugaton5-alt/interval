// All locations are physical. A unison on the next string is not an intersection.
import { boxes } from '../view-neck.js';
import { instrument } from '../model.js';
import { makeKey, keyOf, mod, show, chordsOf } from '../kit.js';
export const same = (a, b) => !!a && !!b && a.s === b.s && a.f === b.f;
export const has = (l, p) => l.some((q) => same(p, q));
const distance = (a, b) => Math.abs(a.f - b.f) + Math.abs(a.s - b.s) * 2 + Math.abs(a.midi - b.midi) * 0.3;
const best = (l, cost) => l.reduce((a, b) => (!a || cost(b) < cost(a) ? b : a), null);
export const nearest = (l, p) => best(l, (q) => distance(p, q));

// A familiar pentatonic where it fits. In harmonic minor and Phrygian dominant,
// take two neighbours from the actual scale. No flat seventh in harmonic minor.
function layers(key, tones) {
  const three = tones.map((t) => t.pc),
    five = [...three];
  for (const step of three.includes((key.tpc + 4) % 12) ? [2, 9, 5, 10, 1, 8, 11, 6] : [5, 10, 2, 8, 1, 9, 11, 6]) {
    const pc = (key.tpc + step) % 12;
    if (key.has(pc) && !five.includes(pc) && five.length < 5) five.push(pc);
  }
  for (const d of key.degrees) if (!five.includes(d.pc) && five.length < 5) five.push(d.pc);
  return [...five, ...key.degrees.map((d) => d.pc).filter((pc) => !five.includes(pc))];
}
function hand(pool, three, held, capo) {
  // Prefer a subset of the actual grip, then three adjoining strings and a small span.
  const candidates = [],
    notes = three.map((pc) => pool.filter((p) => p.pc === pc));
  for (const a of notes[0])
    for (const b of notes[1])
      for (const c of notes[2]) {
        const l = [a, b, c].sort((p, q) => p.s - q.s);
        if (new Set(l.map((p) => p.s)).size < 3) continue;
        const f = l.filter((p) => p.f > capo).map((p) => p.f),
          span = f.length ? Math.max(...f) - Math.min(...f) : 0;
        if (span <= 4)
          candidates.push({ l, cost: 100 * l.filter((p) => !has(held, p)).length + 8 * (l[2].s - l[0].s) + span * 2 - l[0].s });
      }
  return best(candidates, (x) => x.cost)?.l;
}
export function mapOf(st, { index, dir = 1, grip = [], from, tones } = {}) {
  const key = makeKey(st.tonic, st.scale),
    inst = instrument(st),
    list = boxes(st).length ? boxes(st) : boxes(st, 'caged'),
    chord = chordsOf(key, false)[0];
  const order = layers(key, tones ?? chord.tones),
    three = order.slice(0, 3);
  const note = ({ s, f }) => {
    const midi = inst.midi[s] + f,
      pc = mod(midi, 12),
      d = key.byPc.get(pc);
    return { s, f, midi, pc, name: show(d.sp), degree: d.label };
  };
  const held = grip
    .filter(
      (p) => inst.midi[p.s] != null && p.f >= inst.capo && p.f <= inst.frets && three.includes((inst.midi[p.s] + p.f) % 12)
    )
    .map(note);
  const match = (b) => held.filter((p) => b.has.has(keyOf(p.s, p.f))).length;
  const near = from ?? (held.length ? Math.min(...held.map((p) => p.f)) : 5);
  const fit = best(list, (b) => Math.abs(b.from - near) - match(b) * 30);
  index = index ?? list.indexOf(fit);
  const a = list[index],
    b = list[index + dir];
  const home = a?.notes.map(note) ?? [],
    away = b?.notes.map(note) ?? [];
  const anchors = held;
  const local = hand(home, three, anchors, inst.capo);
  const own =
    hand(
      anchors.filter((p) => has(home, p)),
      three,
      anchors,
      inst.capo
    ) ?? hand(anchors, three, anchors, inst.capo);
  const fixed = own ?? local ?? hand(home.concat(anchors), three, anchors, inst.capo);
  const shared = home.filter((p) => has(away, p));
  const m = { key, inst, order, chord, index, list, dir, home, away, shared, grip: fixed ?? [], routes: [] };
  if (!fixed) m.reason = 'These strings don’t hold three notes of the chord here.';
  else if (!b) m.reason = dir < 0 ? 'There’s no lower box here.' : 'There’s no higher box here.';
  else if (!shared.length) m.reason = 'These boxes share no fret on the same string.';
  else {
    m.routes = crossings(m);
    if (!m.routes.length) m.reason = 'There’s no short crossing here. Try the other side.';
  }
  return m;
}

export function grow(m, count) {
  if (count === 3) return m.grip;
  return [...m.grip, ...m.home.filter((p) => m.order.slice(0, count).includes(p.pc) && !has(m.grip, p))];
}
export function voices(m, count) {
  const pool = grow(m, count);
  return m.order
    .slice(0, count)
    .map(
      (pc) =>
        m.grip.find((p) => p.pc === pc) ??
        best(
          pool.filter((p) => p.pc === pc),
          (p) => distance(p, nearest(m.grip, p)) - 0.2 * p.s
        )
    )
    .filter(Boolean);
}

function crossings({ home, away, shared, inst, grip, dir }) {
  const first = home.filter((p) => !has(shared, p)),
    last = away.filter((p) => !has(shared, p)),
    routes = [];
  for (const b of shared)
    for (const kind of ['slide', 'step']) {
      const candidates = [];
      for (const a of first)
        for (const c of last) {
          const span = Math.abs(a.s - b.s) + Math.abs(c.s - b.s);
          if (kind === 'slide') {
            if (span || (b.f - a.f) * dir <= 0 || (c.f - b.f) * dir <= 0 || Math.min(a.f, b.f, c.f) <= inst.capo) continue;
          } else if (span !== 1 || (c.f - a.f) * dir <= 0) continue;
          // A hand can shift at the shared note. No long jumps or silent unisons.
          if ([a, c].some((p) => Math.abs(p.f - b.f) > 4 || Math.abs(p.midi - b.midi) > 6 || p.midi === b.midi)) continue;
          const cost = distance(a, b) + distance(b, c) + distance(a, nearest(grip, a)) * 0.7 - Number(has(grip, a)) * 3;
          candidates.push({ kind, notes: [a, b, c], cost });
        }
      const r = best(candidates, (r) => r.cost);
      if (r) routes.push(r);
    }
  return routes.sort((a, b) => a.cost - b.cost);
}
export function paths(m, out = m.routes[0], back) {
  if (!out) return { reason: m.reason };
  const others = m.routes.filter((r) => !same(r.notes[1], out.notes[1]));
  const other = others.includes(back)
    ? back
    : best(others, (r) => r.cost + distance(out.notes[2], r.notes[2]) + (r.kind === out.kind ? 5 : 0));
  return { out, back: other, reason: other ? '' : 'There’s no second door here. Return the way you came.' };
}
// A pickup, a pause and a reply. The last sound belongs to the held grip.
export function phrase(m, { out, back }) {
  if (!out) return [];
  back ??= out;
  const [a, b, c] = out.notes,
    [f, e, d] = back.notes,
    end = nearest(m.grip, f);
  const line = [a, b, c, d, e, f],
    times = [0.5, 1, 1.5, 4, 4.75, 5.5],
    lengths = [0.4, 0.4, 1.65, 0.65, 0.6, 1.85];
  if (!same(f, end)) {
    line.push(end);
    times.push(6);
    lengths[5] = 0.4;
    lengths.push(1.5);
  }
  return line.map((p, i) => ({ ...p, beat: times[i], length: lengths[i] }));
}
export function bandPlan(base, line, cycle, n) {
  const events = base.events.filter((e) => e.inst !== 'gtr'),
    unit = base.length / 8;
  if (!(cycle % 2))
    for (const p of line) {
      const t = p.beat * unit,
        duration = p.length * unit,
        s = Math.max(0, p.s + 6 - n);
      events.push(
        { inst: 'gtr', k: 'pluck', n: p.midi, s, t, duration, v: 0.96, mute: 0 },
        { inst: 'gtr', k: 'damp', s, t: t + duration, t0: t }
      );
    }
  events.sort((a, b) => a.t - b.t || Number(b.k === 'damp') - Number(a.k === 'damp'));
  return { ...base, hits: [], events, round: cycle };
}
