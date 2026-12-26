// Your turn. Any picture on the neck, with only its home notes set down. The rest waits, pale or not printed at all, and each note fills with ink as it is played, on the page or on a guitar that is listened to. It has no clock. A note that is not in the picture is named, as always, and leaves no mark. Nothing is counted.
// The original app had this as two things: scale shapes from memory, and a wait mode without a clock. Here it is one, for every view.
export const WAYS = [['faint', 'Faint', 'Each note fills with ink as you play it'], ['memory', 'From memory', 'Only home is printed. The rest appears as you find it']];
const NOT = /^(voices|common|name)$/, near = n => n.role === 'home' || n.role === 'root';
// The notes that stay as clay: every home, or the root of a chord that leaves home out. Where all of them are home, only the lowest.
function marks(notes) { const on = notes.filter(n => n.solid && !n.dim); for (const role of ['home', 'root']) { const l = on.filter(n => n.role === role || role === 'home' && n.homeCue); if (l.length && l.length < on.length) return new Set(l); if (l.length) return new Set([l.reduce((a, b) => b.midi < a.midi ? b : a)]); } return new Set(on.slice(0, 1)); }
// Two scales side by side have a picture of their own for it, the gap in view-more.js, wherever one note of the one becomes another in the other.
export const fits = (state, scene) => state.tab === 'compare' ? !!scene.gap : (state.tab !== 'chords' || !NOT.test(state.view)) && !state.measure && scene.notes.filter(n => n.solid && !n.dim).length > 1;
export function yours(state, scene) {
  if (!state.yours || state.tab === 'compare' || !fits(state, scene)) return scene; const all = state.yours === 'all', blank = all || state.yours === 'memory', stay = all ? new Set() : marks(scene.notes),      // all: not even home is there. A chord's page asks for it when its chart hides the fingers (grips/)
     names = [...new Set([...stay].map(n => n.name))].join(' and ');
  const notes = scene.notes.map(n => stay.has(n) || !n.solid || n.dim ? n : { ...n, solid: false, waits: true, ...(blank ? { blank } : {}) }).filter(n => !blank || n.solid || n.waits || n.role === 'home' || n.ring);
  const ink = scene.ink.filter(i => !blank || !['wash', 'area', 'text'].includes(i.t)).map(i => ['line', 'arc', 'grip', 'route'].includes(i.t) ? { ...i, waits: true, ...(blank ? { blank, plan: 0 } : {}) } : i);
  return { ...scene, notes, ink, key: scene.key.filter(k => !k.role || notes.some(n => n.role === k.role)).map(k => k.role && !near(k) ? { ...k, solid: false } : k), caption: all ? 'Nothing is printed. Put the fingers back, here or on the chart.' : blank ? `Only ${names} is here. Find the rest: each note is printed as you play it.` : 'Your turn. Each note fills with ink as you play it.' };
}
