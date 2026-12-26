// What people from the book take from the way you are playing. It is the same band and the same parts, two bars at a time: played harder or softer, fuller or thinner. The riff never changes under you.
// In 527 real solos (rock, metal, prog, blues) and 1,268 recordings of jazz trios, drummers and bassists hardly follow a soloist from one bar to the next. So nobody here jumps at every note:
// they go with you when you build over a couple of bars, and come down again when you do.
import { T } from '../theory.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CHORDS = new Set(['keys', 'keys2', 'gtr2', 'gtr3']), SECOND = new Set(['keys2', 'gtr2', 'gtr3']);
/** How strong each kind of section is, for a band that has to find the one that fits. */
const STRONG = { break: .26, open: .42, state: .52, lift: .72, return: .84, peak: .92 };
/**
 * Which section to play now. The form of a song is a plan, and somebody at the top of their solo doesn't want the quiet part because it is bar 25. When you have taken the band far from its plan, it plays the section that fits where you are.
 * @param have  the kinds of section these people have worked out   @returns a role, or null to keep to the plan
 */
export function instead(mood, sec, have) {
  if (mood?.stand == null || mood.sure < .5 || Math.abs(mood.stand) < .35 || !(sec.role in STRONG)) return null; const to = clamp(.55 + .42 * mood.stand, .15, .98), now = STRONG[sec.role]; if (Math.abs(to - now) < .27) return null;
  const best = Object.keys(STRONG).filter(r => have.includes(r)).sort((a, b) => Math.abs(STRONG[a] - to) - Math.abs(STRONG[b] - to))[0]; return best && best !== sec.role && Math.abs(STRONG[best] - to) < Math.abs(now - to) - .15 ? { role: best, e: STRONG[best] } : null;
}
/** How far from this section’s own strength you have taken the band, from -.22 to .34. A little is nothing: people don’t twitch. */
export const pull = (mood, sec) => { const d = mood?.e == null ? 0 : mood.e - sec.e; return Math.abs(d) < .06 ? 0 : clamp(d, -.22, .34); };
/**
 * One player’s notes for these bars, the way they play them now.
 * @param mood { e: how strong the band should be, space: how much room you need, playing }   @param o { sec, a, z: these bars, loud, space: the room there was anyway, others: is somebody else playing chords, first: is this where you took them up }
 */
export function minded(w, L, mood, { sec, a, z, loud = false, space = .5, others = true, first = false }) {
  if (!mood || !L.length) return L; const d = pull(mood, sec), v = 1 + d * .5 + (mood.sure >= .5 ? .13 * mood.stand : 0); // not every record gets louder where its form does, so your own top and bottom count too
  if (w === 'drums') {
    let out = L.map(n => ({ ...n, v: clamp(n.v * v, .05, 1) }));
    if (d >= .1) out = out.map(n => n.lane === 'H' && n.t % T < 40 ? { ...n, lane: 'O' } : n); // the hat opens on the beat
    if (d <= -.1) out = out.filter(n => !(n.lane === 'C' && n.t > a + 40)).map(n => n.lane === 'O' ? { ...n, lane: 'H' } : n); // and closes, and the crashes wait
    if (first && d >= .1 && !out.some(n => Math.abs(n.t - a) < 40 && n.lane === 'C')) out = [...out.filter(n => !(Math.abs(n.t - a) < 40 && 'HOR'.includes(n.lane))), { t: a, lane: 'C', v: .62 + d * .6, d: 3 * T, sec: L[0].sec, by: 'people' }];
    return out;
  }
  if (d <= -.14 && SECOND.has(w) && others) return []; // the second layer sits down
  let out = v !== 1 ? L.map(n => ({ ...n, v: clamp(n.v * v, .05, .99) })) : L;
  // You are playing a lot. Whoever plays chords says each one once and leaves the rest to you. In a loud band the guitars are the riff, and stay.
  if (mood.playing && mood.space > space + .12 && (CHORDS.has(w) || w === 'gtr' && !loud)) { let was = -1e9; const hits = [...new Set(out.map(n => n.hit ?? n.t))].sort((p, q) => p - q), keep = new Set(hits.filter(h => { const beat = Math.round((h - a) / T * 4) / 4, strong = Math.abs(beat % 2) < .3 || h - was >= 2 * T; if (strong && h - was >= T * 1.4) { was = h; return true; } return false; })); if (keep.size) out = out.filter(n => keep.has(n.hit ?? n.t)); }
  void z; return out;
}
