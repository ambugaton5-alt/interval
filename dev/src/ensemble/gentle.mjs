// The same music for somebody who is still finding their feet in it. A beginner's metal is not worse metal. It is slower metal that says where it is.
//
//     const doc = easier(loop);                 // home and one other chord, slower, and a band that plays plainly
//     const doc = easier(loop, { chords: 1 });  // one chord to stand on. 4 keeps the changes it had
//     const doc = easier(loop, { even: true }); // and four beats in the bar, whatever the style counts in
//
// `easier` changes the song: the speed, how many chords there are, and how long each one lasts. `ease: 1` on a song tells the players to keep to their plainest parts,
// to state every chord where it arrives, and to leave you room. What makes a style itself is left alone: its sound, its time, its scale.
import { parse } from './chart.mjs'; import { signs, signOf } from './tell.mjs'; import { strip } from './players.mjs'; import { styleOf } from './styles.mjs';

/** Dance music that is slowed to a walk isn't dance music. These have a floor. */
const FLOOR = { house: 110, acid: 110, trance: 114, disco: 104, italo: 106, chiptune: 112, synthpop: 100, electropop: 100, trap: 116, ska: 112, synthwave: 90, dembow: 84, salsa: 84, punk: 112 };
/** A speed at which somebody learning can hear a chord arrive, think, and answer it. Slow music stays where it is. */
export const comfortable = (bpm, style = null, comp = false) => { const id = style && styleOf(style).id, [lo, hi] = comp ? [56, 72] : [72, 96]; return Math.min(bpm, FLOOR[id] || Math.max(lo, Math.min(hi, Math.round(bpm * .7)))); };
/** Home, and the chord that says most about the scale: the one with the note the mode is known by. */
function roads(C, key, n) {
  const home = C[0], own = signs(key), rest = C.slice(1).filter((c, i, a) => c.sym !== home.sym && a.findIndex(q => q.sym === c.sym) === i); if (n <= 1 || !rest.length) return [home];
  if (n > 2) return C.filter((c, i, a) => !i || c.sym !== a[i - 1].sym).slice(0, n); return [home, rest.find(c => signOf(c.c, own) != null) || rest[0]];
}
/** An easier version of a loop. chords: how many there may be. even: four beats in a bar. bpm: a speed of your own. */
export function easier(doc, { chords = 2, bpm = null, even = false } = {}) {
  const ch = parse(doc.text, { key: doc.key, meter: doc.meter, group: doc.group, bpm: doc.bpm }), odd = even && !['4/4', '12/8'].includes(ch.m.sig), to = bpm || comfortable(doc.bpm ?? styleOf(doc.style).bpm, doc.style, ch.m.comp && !odd), L = roads(ch.bars.flatMap(b => b.chords).filter(c => !c.c.nc), ch.key, chords);
  const beats = odd ? 4 : ch.m.len / 1680, each = beats * 60 / to >= 1.9 ? 2 : 4, text = '| ' + (L.length === 1 ? [L[0], L[0]] : L).flatMap(c => Array(each).fill(c.sym)).join(' | ') + ' |';
  return { ...doc, text, bpm: to, ...(odd ? { meter: '4/4', group: null } : {}), pace: null, edits: [], ease: 1, controls: { ...doc.controls, space: .85, variation: .2, energy: Math.min(.45, doc.controls?.energy ?? .45) } };
}

// ─── The band ───────────────────────────────────────────────────────────────
const attacks = c => { const s = strip(c); return s.replace(/[^A-Za-z0-9]/g, '').length / Math.max(1, s.length); };
const hits = c => typeof c === 'string' ? attacks(c) : c?.unit ? attacks(c.cell) : c && !c.group ? Object.entries(c).reduce((a, [l, x]) => a + (x === 'riff' ? .2 : attacks(x) * ('HRPOCY'.includes(l) ? .3 : 1)), 0) : 0;
/** How plain a part is: few notes, and few of them somewhere else than the root. */
const plainness = (c, w) => hits(c) + (w === 'bass' && typeof c === 'string' ? strip(c).replace(/[^2-7a]/g, '').length / Math.max(1, strip(c).length) : 0);
const lands = (c, w) => typeof c !== 'string' || (w === 'bass' ? /^\^?R/ : /^\^?[XxSsR0-9]/).test(strip(c)) || ['walk', 'two', 'riff', 'group', 'gaps'].includes(c);
/** Where the part with the fewest notes is the wrong one, because the style lives in another. */
const RATHER = { shuffle: { gtr: ['boogie'] }, disco: { gtr: ['eighths'] }, folk: { gtr: ['thumb and fingers'] }, swing: { keys: ['Charleston', 'two bars'] } };
/** A player's plainest parts that still say the chord where it arrives. Somebody who only has one part keeps it. */
function plainest(L, w, keep, rather) { const known = rather && L.filter(c => rather.includes(c.id)); if (known?.length) return known.map(c => ({ ...c, e: [0, 1] })); const plays = L.filter(c => hits(c.cell) > 0 || typeof c.cell !== 'string'), ok = plays.filter(c => lands(c.cell, w)); return (ok.length ? ok : plays.length ? plays : L).slice().sort((a, b) => plainness(a.cell, w) - plainness(b.cell, w)).slice(0, keep).map(c => ({ ...c, e: [0, 1] })); }
/** A style, played plainly. A blend's cells belong to kinds of sections, and each kind keeps one. */
export function plainly(style) {
  // A plain beat has fewer hits, so by ear it sinks under everybody else: by 3 dB in the loud styles, by one in the rest (measured). It is the thing you hold on to, so it gets that back.
  const out = { ...style, ease: true, nudge: { ...style.nudge, drums: (style.nudge?.drums || 0) + (style.heavy || ['prog', 'gallop', 'lowriff'].includes(style.id) ? 3 : 1) } }, own = RATHER[style.id] || {}; for (const w of ['gtr', 'gtr2', 'bass', 'keys', 'keys2']) { const L = style[w]?.cells; if (!L) continue; const kinds = new Set(L.map(c => JSON.stringify(c.roles || null)));
    out[w] = { ...style[w], cells: style.id === 'swing' && w === 'bass' ? L.map(c => c.cell === 'two' ? { ...c, roles: ['state', 'open', 'return'] } : { ...c, roles: ['lift'] }) : kinds.size > 1 ? [...kinds].flatMap(k => plainest(L.filter(c => JSON.stringify(c.roles || null) === k), w, 1).map(c => ({ ...c, roles: JSON.parse(k) || undefined }))) : plainest(L, w, w === 'bass' ? 1 : 2, own[w]) }; }
  const D = style.drums, steady = D.cells.filter(c => c.cell.group || Object.entries(c.cell).some(([l, x]) => 'HROCBYF'.includes(l) && x !== 'riff' && attacks(x) >= .2)); out.drums = { ...D, cells: D.cells.some(c => c.roles) ? D.cells : plainest(steady.length ? steady : D.cells, 'drums', 1) }; return out;
}
/** A recording of a drummer who plays simply: the foot on one, the snare on two and four in every bar, and little else. */
export const simple = x => x.bars.every(b => b.some(e => e[1] === 'K' && e[0] <= 1) && [12, 36].every(s => b.some(e => 'SXPL'.includes(e[1]) && Math.abs(e[0] - s) <= 1 && e[2] > .4))) && x.bars.reduce((a, b) => a + b.filter(e => !'HRYPO'.includes(e[1]) && e[2] >= (e[1] === 'K' ? .12 : .3)).length, 0) / x.bars.length <= 6.1;
/** The order of a gentle loop: play it, leave room, open up, come home. Nothing falls down and nobody shows off. */
export const FORM = ['state', 'open', 'lift', 'return'];
/** A riff to stand on. It is counted in eighths, the chord is said at the start of both bars before the end of the second makes one small move, and no lengths run against the beat. */
export const book = B => { const { cycle, sparse, ...kinds } = B.kinds; return { ...B, kinds: Object.keys(kinds).length ? kinds : { groove: 1 }, busy: B.busy >= .7 ? .7 : Math.min(.6, B.busy + .1), foot: 0, feet: false, few: true, top: null, feel: ['skank', 'blast'].includes(B.feel) ? 'back' : B.feel, slow: 'back' }; };
