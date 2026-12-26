// What a change does, in words. Every sentence here is worked out from the two chords and from the notes on the strings, and why.test.mjs works the same facts out again another way. Pure.
import { moves, own } from './lead.js';
const mod = (a, b) => (a % b + b) % b, and = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`, NUM = ['no', 'one', 'two', 'three'];
export const STEP = { 1: 'a half step', 2: 'a whole step', 3: 'three frets', 4: 'four frets', 5: 'five frets', 6: 'six frets' }, far = d => STEP[Math.abs(d)] ?? `${Math.abs(d)} frets`, way = d => d > 0 ? 'climbs' : 'drops';

/** Who stays and who goes: "G stays. B climbs a half step to C, and F drops a half step to E." */
export function says(a, b) {
  const l = moves(a, b), go = l.filter(m => m.by), stay = [...new Set(l.filter(m => !m.by).map(m => m.from.name))], by = new Set(go.map(m => m.by)); if (!go.length) return 'Nothing moves on these three strings. The bass is what changed.';
  if (go.length === 3 && by.size === 1) { const d = go[0].by; return `Nothing stays. All three ${d > 0 ? 'climb' : 'drop'} ${far(d)} together, and the shape goes with them.`; }
  const one = m => `${m.from.name} ${way(m.by)} ${far(m.by)} to ${m.to.name}`, renamed = l.filter(m => !m.by && m.from.name !== m.to.name), said = [...go].sort((x, y) => Math.abs(x.by) - Math.abs(y.by)).map(one); return `${stay.length ? `${and(stay)} ${stay.length > 1 ? 'stay' : 'stays'}. ` : 'Nothing stays. '}${said.length === 3 ? `${said[0]}, ${said[1]}, and ${said[2]}` : said.length === 2 ? `${said[0]}, and ${said[1]}` : said[0]}.${renamed.length ? ` The ${renamed[0].from.name} that stayed is written ${renamed[0].to.name} now.` : ''}`;
}

// Is there a major key that holds both chords?
const KEYS = Array.from({ length: 12 }, (_, k) => new Set([0, 2, 4, 5, 7, 9, 11].map(n => mod(n + k, 12))));
export const roof = (A, B) => KEYS.some(K => [...own(A), ...own(B)].every(t => K.has(t.pc)));
const has = (c, r) => c.tones.find(t => t.role === r && !t.guest), plain = c => own(c).length === 3 && has(c, '5') && (has(c, '3') || has(c, '♭3')) ? has(c, '3') ? 'major' : 'minor' : null;

/** Why the change feels the way it does: { id, text } or null where there is nothing true and useful to add. home is the pitch of the key's home note. */
export function because(A, B, a, b, home = null) {
  const l = moves(a, b), at = pc => l.find(m => m.from.pc === pc), goes = l.filter(m => m.by), up = mod(B.pc - A.pc, 12), T3 = has(A, '3'), T7 = has(A, '♭7'), same = own(A).filter(t => own(B).some(x => x.pc === t.pc)), isHome = home === B.pc;
  // The third and the flat seventh of a dominant, letting go in opposite directions.
  if (T3 && T7) { const x = at(T3.pc), y = at(T7.pc); if (x && y && x.by === 1 && y.by === -1) return { id: 'pull', text: `${T3.name} and ${T7.name} are the restless pair in ${A.name}. They let go in opposite directions, a half step each, and both land inside ${B.name}. ${isHome ? 'That is the pull home.' : `That is why ${B.name} feels like arriving.`}` }; if (x && y && x.by === -1 && y.by === -1) return { id: 'slide', text: `${T3.name} and ${T7.name}, the two notes that name ${A.name}, slide down a half step side by side. The tension moves on without letting go.` }; if (x && y && x.by === -1 && y.by === 1 && up === 11 && has(B, '5')) return { id: 'stand-in', text: `${T3.name} and ${T7.name} are the restless pair in ${A.name}, and ${has(B, '5').name}7 has the same two sounds. They let go in opposite directions, just as they would from there.` }; }
  // A fourth or a second standing where the third belongs.
  if (A.pc === B.pc && !T3 && !has(A, '♭3')) { const h = has(A, '4') ?? has(A, '2'), t = has(B, '3') ?? has(B, '♭3'), m = h && at(h.pc); if (h && t && m && m.to.pc === t.pc) return { id: 'sus', text: `The ${h.role} was standing where the 3 belongs. It ${way(m.by)} into place, and the chord comes to rest.` }; }
  if (A.pc === B.pc) { const x = has(A, '3'), y = has(B, '♭3'), p = has(A, '♭3'), q = has(B, '3'); if (plain(A) && plain(B) && x && y && goes.length === 1) return { id: 'darken', text: 'Same root, same 5. Only the 3 drops, and major turns minor.' }; if (plain(A) && plain(B) && p && q && goes.length === 1) return { id: 'brighten', text: 'Same root, same 5. Only the 3 climbs, and minor turns major.' }; return { id: 'colour', text: 'The root never moves. Only the colour over it changes.' }; }
  // A half step leaning into the next root.
  if (up === 11 && l.every(m => m.by === -1)) return home != null && isHome ? { id: 'flat2', text: `${A.name} sits a half step above home, and every note leans down on it at once. Phrygian lives on this step.` } : { id: 'down', text: 'Every note leans down a half step at once.' };
  const up1 = l.find(m => m.by === 1 && m.to.pc === B.pc); if (up1 && up === 5) return { id: 'lean', text: `${up1.from.name} sits a half step under ${up1.to.name}, so it leans up into it. That lean is why ${A.name} wants to go to ${B.name}.` };
  // Two plain chords of the same kind a third apart.
  const kind = plain(A); if (kind && kind === plain(B) && [3, 4, 8, 9].includes(up) && same.length === 1 && !roof(A, B)) { const half = goes.length === 2 && goes.every(m => Math.abs(m.by) === 1); return { id: 'mediant', text: `${same[0].name} is all they share. ${half ? 'The other two slip a half step each' : 'The other two step to their neighbours'}, and no major key holds both chords, so the floor seems to move.` }; }
  if (kind && plain(B) && same.length === 2) return { id: 'cousin', text: `They share two of their three notes, so it is less a move than a change of light. ${B.name} can often stand in for ${A.name}.` };
  if (up1) return { id: 'under', text: `${up1.from.name} sits a half step under ${up1.to.name}, so it leans up into it. The ear follows a lean like that.` };
  const t = has(B, '3') ?? has(B, '♭3'), onto = t && l.find(m => Math.abs(m.by) === 1 && m.to.pc === t.pc); if (onto) return { id: 'third', text: `${onto.from.name} ${way(onto.by)} a half step onto ${t.name}, the 3 of ${B.name}. That one note says ${t.role === '3' ? 'major' : 'minor'}, so it is the one to hear.` };
  if (kind && plain(B) && !same.length) return { id: 'step', text: 'They share nothing, so there is no thread to hold on to. It sounds like a step, not a turn.' };
  return null;
}
/** The notes of a chord that three strings had no room for. */
export const left = (c, g) => own(c).filter(t => !g.t.some(x => x.pc === t.pc)).map(t => t.name);
export { and, NUM };
