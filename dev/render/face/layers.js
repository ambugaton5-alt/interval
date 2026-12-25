// Several pictures of the same neck as one. The first, or the one numbered front, is the one being looked at: its notes stay clay and its lines stay strong. What the others add is printed: their notes as rings, their lines paler and finer, passing under what lies before them (compose, in signs.js). Changing front brings another forward; nothing else moves.
import { inkOf } from './signs.js';
const weight = n => n.role === 'rest' ? 0 : n.role === 'passing' ? 1 : n.role === 'scale' || n.role === 'tone' ? 2 : 3;
export function together(scenes, front = 0) {
  const base = scenes[front], notes = new Map(base.notes.map(n => [n.s + ':' + n.f, n]));
  scenes.forEach((sc, k) => { if (k !== front) for (const n of sc.notes) { const id = n.s + ':' + n.f, o = notes.get(id); if (!o || !o.solid && weight(n) > weight(o)) notes.set(id, { ...n, solid: false, back: true, ring: o?.ring ?? n.ring, far: o?.ring ? o.far : !!n.ring, homeCue: o?.homeCue || n.homeCue }); else if (!o.ring && n.ring) notes.set(id, { ...o, ring: n.ring, far: true }); } });
  return { ...base, front, notes: [...notes.values()], ink: scenes.flatMap((sc, k) => { const at = q => sc.notes.find(n => n.s === q[0] && n.f === q[1]); return sc.ink.filter(i => i.t !== 'cross' || (n => !n || n.role === 'rest')(notes.get(i.s + ':' + i.f))).map(i => ({ ...i, layer: k, ...(i.t === 'arc' && { tones: [inkOf(at(i.a)), inkOf(at(i.b))] }) })); }), drawn: scenes.flatMap((sc, k) => (sc.drawn || []).map(i => ({ ...i, layer: k }))), loose: scenes.flatMap(sc => sc.loose || []) };
}
