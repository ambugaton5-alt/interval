// Where the study light is used, and what it says there. One row for every place in the app, in the order a page is recognised. LIGHT.md prints the same table with the reasons in full, and tools/uses.cjs holds the page to it.
// One sentence runs through it: the light falls on what changes. The note that turns one mode into the next, the jump that bends, the voices that move, what this version of a figure has that the last one had not. Where nothing changes it falls on the one hand that is meant, among everything else the neck prints. Where neither is true there is no lamp.
// Two rules stand over all of them. While a question is open there is no lamp: it comes up with the answer. And a page that is for playing is left alone.
import { cast, sheet } from './point.js';
const solid = n => n.solid && !n.dim, raised = c => c.scene.notes.filter(solid), at = l => l.map(n => ({ s: n.s, f: n.f }));
// Notes that one hand can hold, on a sheet that shows more than them. Alone on a bare neck, clay needs no light to be found.
const hand = c => { const l = raised(c), f = l.filter(n => n.f).map(n => n.f), others = c.scene.notes.length - l.length; return l.length > 1 && l.length <= 18 && others >= 4 && Math.max(...f) - Math.min(...f) <= 6 ? { shape: at(l) } : null; };

// is: does this row speak for the page as it stands? says: what the light means there, or null for none.
// c is what the page lends: ex (what the neck is given over to), lent (what has borrowed it), ui, state, scene (what is on it), playing, heard (the moment now leaving the speaker)
export const PLACES = [
  { id: 'question', name: 'Any open question', says: () => ({ ask: true }), why: 'The lamp comes up with the answer, never before it.', is: c => c.ex?.kind === 'drill' && (c.ex.open || c.ex.s?.tell && !c.ex.told) },
  { id: 'yours', name: 'Your turn', says: () => ({ ask: true }), why: 'What waits for its ink waits for you. A light on it would be the answer.', is: c => !c.ex && c.state.tab !== 'compare' && !!c.state.yours },
  { id: 'idea', name: 'The pages that draw an idea large', is: c => c.ex?.kind === 'idea' && !!c.geo, says: c => c.ex.spot(c.geo) ?? null, why: 'Each says its own, in spot(). The rows under this one print them.' },
  { id: 'light', name: 'Follow the light', is: c => c.ex?.kind === 'light', says: c => course(c), why: 'It leads the hand to the next shape, and closes a little each lap until nothing is lit.' },
  { id: 'drill', name: 'The exercises in Practice', is: c => c.ex?.kind === 'drill', says: () => null, why: 'The neck shows one hand’s notes and nothing else. There is nothing to pick out.' },
  { id: 'figure', name: 'A lesson’s figure', is: c => c.ex?.kind === 'figure', says: c => { const l = raised(c), n = l.filter(q => q.role === 'colour'); return n.length && n.length * 2 < l.length ? { look: at(n) } : null; }, why: 'What changed since the last version. A figure that changes nothing has no light.' },
  { id: 'compare', name: 'Compare', is: c => c.state.tab === 'compare', says: () => ({ whole: true }), why: 'The difference is all over the neck.' },
  { id: 'lent', name: 'Show it on the neck, and a chord’s page', is: c => !!c.lent, says: c => hand(c), why: 'The one hand the lesson or the book means, in the middle of everything else the neck prints.' },
  { id: 'tuner', name: 'The tuner', is: c => c.ui?.panel?.id === 'tuner', says: () => null, why: 'You look at the needle and the peg. The string that was heard is ringed already.' },
  { id: 'song', name: 'Playing a song, or over a scale', is: c => !!c.song, says: () => null, why: 'The notes that sound are the light there. A second one would run against them.' },
  { id: 'neck', name: 'The neck by itself', is: () => true, says: () => null, why: 'Nobody has said what matters yet.' }
];
// Follow the light: the shape, then the way out of it to the note the next shape hangs on, then where that shape will be. Each lap leaves one of them out, as the exercise itself does.
// The first shape is on the neck before its notes have loaded, however long that takes. So a first lap is timed from the first string that is heard, and the ones after it from the moment the player turns the neck.
const began = new WeakMap(); function course({ ex, state, playing, heard, sounding }) {
  const leg = state.leg || 0, id = leg + (playing ? '>' : ''), was = began.get(ex), on = was?.id === (leg ? leg - 1 : ex.total - 1) + '>'; if (was?.id !== id) began.set(ex, { id, t: on ? heard : null }); const lap = began.get(ex); if (lap.t == null && sounding) lap.t = heard; const t0 = lap.t, { leg: now, line, next, help } = ex.at(leg), beat = ex.clicks, land = { s: line.end.s, f: line.end.f }, pl = l => l.map(p => ({ s: p.s, f: p.f })); if (!help) return null; if (help === 1) return { look: [land] };
  const shape = { shape: pl(now.notes) }, out = help === 3 ? { shape: [...pl(line.notes), land] } : { look: [land] }; if (!playing) return { shape: [...pl(now.notes), land] };
  if (t0 == null) return { ...shape, listen: true };
  return { ...shape, then: [{ ...out, due: t0 + 4 * beat }, { coming: pl(next.notes), due: t0 + 8 * beat }] };
}
export const placeOf = c => PLACES.find(p => p.is(c));

// What the board is asked for: where the pool lies now, what comes after it and when, and the line over which the room keeps its light. The page calls this whenever something on the neck has changed.
export function light(c) {
  const none = { pool: null, then: [], open: null, place: null }; if (c.off || !c.cur) return none; const p = placeOf(c), m = p?.says(c); if (!m) return { ...none, place: p?.id }; const sh = sheet(c.cur), pool = cast(m, sh), open = c.geo && c.ex?.spill && !m.both ? c.geo.up(c.geo.pic.y + c.geo.pic.h + 4) : null;
  return { pool, listen: !!m.listen, then: (m.then || []).map(q => ({ pool: cast(q, sh), due: q.due })), open, place: p.id };
}
