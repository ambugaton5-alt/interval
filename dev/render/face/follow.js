// Follow the light, on this neck. The music is the app's own (IVCagedMusic, dev/src/library/caged.js); this only says what the neck shows, and how much of it.
// One hand at a time: the shape, the line out of it, and the root where the next shape begins. Each lap round the neck takes one thing away, because help that never leaves is leaned on.
import * as model from './model.js';
export const HELP = [['Bare neck', 'Nothing but the strings. You know the way.'], ['The next root', 'Only the note to land on.'], ['The shape', 'The line has gone. Find your own way to the ringed root.'], ['Shape and line', 'Strum the shape, then follow the line to the ringed root.']];
export function course({ text = 'C', kind = 'penta', guitar = true, bpm = 80, fade = true } = {}) {
  const M = globalThis.IVCagedMusic, chords = M.parse(text).good, path = M.lap({ chords, way: 'all' }), n = path.length, laps = fade ? 4 : 1, legs = path.map((leg, i) => ({ leg, next: path[(i + 1) % n], line: M.line(leg, path[(i + 1) % n], kind) }));
  const at = i => ({ ...legs[i % n], help: fade ? Math.max(0, 3 - Math.floor(i / n) % 4) : 3, i }), sc = name => name.replace(/#/g, '♯').replace(/(?<=^[A-G])b/, '♭');
  const place = p => `string ${6 - p.s}, ${p.f ? 'fret ' + p.f : 'open'}`;
  function scene(st, i) {
    const { leg, next, line, help } = at(i), base = model.scene(model.clean({ ...st, tab: 'neck', show: 'root', tonic: 'C', scale: 'major', box: null, octaves: false })), on = new Map(), put = (p, more) => { const k = p.s * 32 + p.f, was = on.get(k); on.set(k, { s: p.s, f: p.f, midi: p.midi, name: sc(p.name), role: p.root ? 'root' : 'tone', solid: true, label: sc(p.name), sub: null, degree: p.deg, finger: null, hue: null, dim: false, homeCue: false, ring: null, ...was, ...more }); }, ink = [];
    if (help >= 2) for (const p of leg.notes) put(p, {}); if (help === 3) for (const p of line.notes) if (!on.has(p.s * 32 + p.f)) put(p, { solid: false, role: 'passing' });
    if (help >= 1) put(line.end, { ring: 'next', ...(help === 1 ? { solid: true } : {}) }); if (help === 3) ink.push({ t: 'line', pts: [...line.notes, line.end].map(p => [p.s, p.f]), tone: 'ink', w: .42, a: .6 });
    const L = leg.shape, N = next.shape, C = sc(leg.c.text);
    return { ...base, title: `${C}, ${L} shape`, caption: help === 3 ? `Strum the ${L} shape, then follow the line to ${place(line.end)}. The ${N} shape starts on that same note.` : help === 2 ? `The line has gone. Strum the ${L} shape, then find your own way to ${place(line.end)}, where the ${N} shape starts.` : help === 1 ? `Only the landing note is left: ${place(line.end)}. Play the ${L} shape around it from memory.` : `${L} shape, then on to ${N}. You know the way.`, notes: [...on.values()].sort((a, b) => a.s - b.s || a.f - b.f), ink, key: [], ahead: [], plays: [play()] };
  }
  let made = null; function play() {
    if (made) return made; const b = 60 / bpm, steps = [], follow = [], total = n * laps; for (let i = 0; i < total; i++) { const { leg, line } = at(i), t = i * 8 * b; follow.push({ t, set: { leg: i } }); if (!guitar) continue; leg.notes.forEach((p, k) => steps.push({ t: t + k * .018, s: p.s, f: p.f, d: 3.8 * b, v: .62 - k * .02 })); line.notes.forEach((p, k) => steps.push({ t: t + (4 + (line.rest || 0) + k * .5) * b, s: p.s, f: p.f, d: .55 * b, v: .6 })); }
    if (!guitar) for (const { leg } of legs.slice(0, 1)) steps.push({ t: 0, s: leg.notes[0].s, f: leg.notes[0].f, d: .05, v: .001 }); return made = { id: 'ex', name: 'Follow the light', bpm, steps, follow, loop: total * 8 * b };
  }
  return { scene, at, n, total: n * laps, chords, path: legs.map(l => ({ shape: l.leg.shape, chord: sc(l.leg.c.text) })), clicks: 60 / bpm };
}
