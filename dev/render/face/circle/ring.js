// The Circle of Fifths, worked out. Twelve notes, each a fifth above the last. Any seven neighbours are a key, and which of the seven is home names the mode. So one picture holds three moves: carry home and its notes to another key, move only home, or move only the notes.
// Notes are counted along the line of fifths: F -1, C 0, G 1, D 2 ... F♯ 6, and the other way B♭ -2, E♭ -3. The line never closes, so every note keeps its own letter. The circle is that line wound round twelve places.
// Pure: no page, no sound.
export const mod = (n, m = 12) => ((n % m) + m) % m;
export const letters = p => { const q = p + 1, a = Math.floor(q / 7); return { letter: 'FCGDAEB'[mod(q, 7)], acc: a }; }, name = p => { const { letter, acc } = letters(p); return letter + (acc > 0 ? '♯' : '♭').repeat(Math.abs(acc)); };
export const pcOf = p => mod(p * 7), seat = p => mod(p), CD = { F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5 };
// 'Fs', 'F♯', 'Bb' or 'B♭' to its place on the line, and back to the way the app writes a key.
export const placeOf = t => { const m = /^([A-G])((?:s|#|♯)*)((?:b|♭)*)$/.exec(t); return m ? CD[m[1]] + 7 * (m[2].length - m[3].length) : null; }, tonicOf = p => { const { letter, acc } = letters(p); return letter + (acc > 0 ? 's' : 'b').repeat(Math.abs(acc)); };
// From the bright end to the dark end: how many of the seven lie anticlockwise of home.
export const MODES = ['lydian', 'major', 'mixolydian', 'dorian', 'minor', 'phrygian', 'locrian'], slotOf = scale => MODES.indexOf(scale);

// home: where home is on the line. slot: how many of the seven come before it.
export const seven = ({ home, slot }) => Array.from({ length: 7 }, (_, i) => home - slot + i), parent = ({ home, slot }) => home - slot + 1, signs = parent;
// Written with the fewest signs. Six sharps and not six flats, as the rest of the app has it.
export const tidy = k => { let home = k.home; const most = k.slot > 2 ? 5 : 6; while (home - k.slot + 1 > most) home -= 12; while (home - k.slot + 1 < most - 11) home += 12; return { home, slot: k.slot }; };
// how: 'key' carries everything, 'home' moves home among the same seven notes, 'notes' slides the seven under a home that stays. d: 1 is clockwise. Null where there is no such place.
export function move(k, how, d) {
  const to = how === 'key' ? { home: k.home + d, slot: k.slot } : how === 'home' ? { home: k.home + d, slot: k.slot + d } : { home: k.home, slot: k.slot - d }; if (to.slot < 0 || to.slot > 6) return null;
  const next = how === 'home' ? to : tidy(to), swaps = how === 'home' ? [] : Array.from({ length: Math.min(7, Math.abs(d)) }, (_, i) => d > 0 ? { from: k.home - k.slot + i, to: k.home - k.slot + i + 7 } : { from: k.home - k.slot + 6 - i, to: k.home - k.slot - 1 - i }).map(s => ({ ...s, by: d > 0 ? 1 : -1 })), shift = next.home - to.home;
  return { ...next, how, d, was: k, swaps: swaps.map(s => ({ ...s, now: s.to + shift })) };
}
// All twelve places as they are written round this key: the seven, the two that would come in next, and the other three by their usual names.
const usual = p => mod(p + 5) - 5; export function round(k) { const a = k.home - k.slot, out = []; for (let i = 0; i < 7; i++) out.push({ p: a + i, in: true }); out.push({ p: a + 7, in: false }, { p: a - 1, in: false }); for (const i of [8, 9, 10]) out.push({ p: usual(a + i), in: false }); return out.map(q => ({ ...q, at: seat(q.p), pc: pcOf(q.p), name: name(q.p), home: q.p === k.home })).sort((x, y) => x.at - y.at); }
// The names on the rings of chords: the key's own seven as the key writes them, and everything else as a player would say it.
export const rings = k => { const own = new Map(seven(k).map(p => [seat(p), p])), F = family(k), in_ = (ring, at) => F.some(c => c.ring === ring && c.at === at); return Array.from({ length: 12 }, (_, at) => ({ at, major: name(in_(0, at) ? own.get(at) : usual(at)), minor: name(in_(1, at) ? own.get(mod(at + 3)) : usual(at) + 3) })); };
// The seven in order from home up, with how many frets each stands above it and what it is called there.
const PLAIN = [0, 2, 4, 5, 7, 9, 11]; export function ladder(k) { return seven(k).map(p => ({ p, up: mod(pcOf(p) - pcOf(k.home)), name: name(p) })).sort((x, y) => x.up - y.up).map((q, i) => { const a = q.up - PLAIN[i]; return { ...q, label: (a > 0 ? '♯' : '♭').repeat(Math.abs(a)) + (i + 1) }; }); }
export const signature = k => { const n = parent(k); return { n: Math.abs(n), kind: n > 0 ? 'sharp' : 'flat', names: n > 0 ? Array.from({ length: n }, (_, i) => name(6 + i)) : Array.from({ length: -n }, (_, i) => name(-2 - i)) }; };

// ---- Chords ----  A major chord stands at its root on the outer ring, a minor one inside its relative major, the diminished one inside that. seat: ring 0, 1, 2 and the place on the wheel.
export const chordSeat = (rootP, kind) => ({ ring: kind === 'm' ? 1 : kind === '°' ? 2 : 0, at: seat(kind === 'm' ? rootP - 3 : kind === '°' ? rootP - 5 : rootP) });
const NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
// What a chord does: home rests, away leaves it, tension wants it back. The original's three papers. A diminished chord pulls, unless it stands on the second step, where it leads to the fifth. A ♭II is the pull in Phrygian and a way out anywhere else. The cards under the neck use the same rule.
export const job = (degree, up, kind = '', slot = 1) => kind === '°' && degree > 2 ? 'tension' : ({ 1: 'home', 2: up === 1 && slot > 4 ? 'tension' : 'away', 3: 'home', 4: 'away', 5: 'tension', 6: up === 8 ? 'away' : 'home', 7: 'tension' })[degree] ?? null;
export function family(k) { const L = ladder(k); return L.map((q, i) => { const t = mod(L[(i + 2) % 7].up - q.up), f = mod(L[(i + 4) % 7].up - q.up), kind = f === 6 ? '°' : t === 3 ? 'm' : '', low = L[i].label.replace(/\d/, ''); return { p: q.p, pc: pcOf(q.p), kind, name: q.name + kind, up: q.up, degree: i + 1, roman: (low === '♭' && ![2, 3].includes(i) && k.slot < 4 ? '♭' : '') + (kind ? NUM[i].toLowerCase() + (kind === '°' ? '°' : '') : NUM[i]), job: job(i + 1, q.up, kind, k.slot), ...chordSeat(q.p, kind) }; }); }
// The shortest way round from one place to another: minus is anticlockwise, the way a fifth falls.
export const steps = (a, b) => mod(b - a + 5) - 5;
// The strings of an instrument as steps round the circle, low to high: a fourth is one step anticlockwise.
export const strings = midi => midi.map((m, i) => ({ s: i, at: mod(m * 7), step: i ? steps(mod(midi[i - 1] * 7), mod(m * 7)) : null, by: i ? m - midi[i - 1] : null }));
// What a chord of a song does, from the numeral it is written with. A dominant seventh on II, III, VI or VII is borrowed from the key it points at, so it pulls, whatever its step would do at home. A ♭II is the pull itself in Phrygian, and a way out anywhere else.
export function doing(roman, scale) {
  const m = /^([♭♯]?)([ivIV]+)(.*)$/.exec(String(roman || '').trim()); if (!m) return null; const [, acc, num, rest] = m, n = NUM.indexOf(num.toUpperCase()) + 1, big = num === num.toUpperCase(), seven = big && /^(7|9|11|13)(?!\d)/.test(rest), half = /^[°ø]/.test(rest); if (!n) return null;
  if (acc === '♯') return half ? 'tension' : null; if (acc === '♭') return seven ? 'tension' : { 2: /phryg/i.test(scale) ? 'tension' : 'away', 3: 'home', 6: 'away', 7: 'tension' }[n] ?? null;
  if (half && n > 2 || n > 1 && n !== 4 && n !== 5 && seven || big && [3, 6, 7].includes(n) && !/maj/.test(rest)) return 'tension'; return { 1: 'home', 2: 'away', 3: 'home', 4: 'away', 5: 'tension', 6: 'home', 7: 'tension' }[n];
}
