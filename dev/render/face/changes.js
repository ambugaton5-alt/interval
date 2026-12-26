// Playing over a progression: which notes fit each chord, what changes from one chord to the next, and where the next chord's strongest note waits. Pure: no page, no sound.
// The rule for what fits is the one players use without naming it: keep the key, and change only the notes the chord changes. Where two scales would do, the one nearer the key wins, and a well known one beats a rare one.
import { FAMILIES, MODES, SCALES, makeKey, ascii, show, mod, nameOf, parent, once, scaleWords } from './kit.js';
import { read } from './view-chords.js';

// What a rarer scale has to save in changed notes before it is chosen over a familiar one. The seven modes of the major scale cost nothing.
const RARE = { locrian: .3, melodicMinor: .6, lydianDominant: .5, mixolydianFlat6: .6, locrianNatural2: .7, altered: 1.1, lydianAugmented: 1.2, dorianFlat2: 1.6, harmonicMinor: .6, phrygianDominant: .4, alteredFlatFlat7: .5, locrianNatural6: .9, ionianSharp5: 1.1, dorianSharp4: 1.6, lydianSharp2: 1.6 }, ODD = 1.8;
const ALL = FAMILIES.flatMap(f => f.modes.map((id, i) => ({ id, family: f.id, turn: f.steps[i], steps: f.steps.map((_, k) => mod(f.steps[(i + k) % 7] - f.steps[i], 12)), cost: f.id === 'major' ? RARE[id] ?? 0 : RARE[id] ?? ODD })));
const NAMES = Object.fromEntries([...SCALES, ...MODES].map(s => [s.id, s.name])), HOME = { major: 'major', melodicMinor: 'melodic minor', harmonicMinor: 'harmonic minor', harmonicMajor: 'harmonic major' };
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`, near = (a, b) => mod(b - a + 6, 12) - 6;

// The key a song really sits in, as far as playing over it goes. A blues in A is written as A major, but its home chord is A7, so G belongs there and G♯ does not.
export function home(tonic, scale, symbols = []) {
  const key = makeKey(tonic, scale); if (scale !== 'major') return key; let seven = 0, plain = 0; for (const s of symbols) { const c = read(s); if (c?.pc !== key.tpc) continue; const on = r => c.tones.some(t => t.role === r); if (on('3') && on('♭7')) seven++; else if (on('7')) plain += 3; else if (on('3')) plain++; } return seven > plain ? makeKey(tonic, 'mixolydian') : key;
}

// fits(key, 'A7') = { id, name: 'A Mixolydian ♭6', same: 'D melodic minor' or null, notes: [{ pc, name, role }], pcs, moved: [{ from, to }], added: [names], inside: true when the key needs no change }
// next is the root the harmony goes to, where that is known: a dominant whose root is outside the key slides down by a half step or stands in for another, and takes Lydian dominant, unless it falls a fifth like any other.
export const fits = (key, symbol, next = null) => kept(ascii(key.tonic), key.scale.id, symbol, next);
// Which step of a scale a chord tone may be. The sharp five may be read as a flat six, and an altered chord's third as a flat four.
const STEP = { R: [0], '♭9': [1], 2: [1], 9: [1], '♯9': [1, 2], '♭3': [2], 3: [2, 3], 4: [3], 11: [3], '♯11': [3, 4], '♭5': [4, 3], 5: [4], '♯5': [4, 5], '♭6': [5], 6: [5], 13: [5], '♭13': [5], '♭7': [6], 7: [6], '𝄫7': [6] };
const kept = once((tonic, scale, symbol, next) => {
  const asked_ = makeKey(tonic, scale), c = read(symbol); if (!c) return null; if (asked_.degrees.length < 7) return few(asked_, c); const key = parent(asked_), at = r => c.tones.find(t => t.role === r), both = at('3') && (at('♯9') || at('♭3')), asked = c.tones.filter(t => t !== both), here = key.degrees.map(d => d.pc);
  // A chord inside the key takes the key as it is, begun on the chord's own root.
  const own = new Set(here), inside = asked.every(t => own.has(t.pc)), slides = at('3') && at('♭7') && !own.has(c.pc) && (next == null || mod(next - c.pc, 12) !== 5); let best = null; const seat = (s, t, strict) => { const x = mod(t.pc - c.pc, 12), i = s.steps.indexOf(x), can = t.role === '♭5' && at('♭3') ? [4] : STEP[t.role] ?? [i]; return i >= 0 && (!strict || can.includes(i)); };
  for (const strict of [true, false]) { if (best) break; for (const s of ALL) { if (!asked.every(t => seat(s, t, strict))) continue; const pcs = new Set(s.steps.map(x => mod(c.pc + x, 12))), changed = here.filter(p => !pcs.has(p)).length, cost = changed ? changed + s.cost - (slides && s.id === 'lydianDominant' ? 3 : 0) : 0; if (!best || cost < best.cost - 1e-9) best = { ...s, pcs, changed, cost }; } }
  if (!best) return null; const root = c.tones[0], pcs = new Set(best.pcs); if (both) pcs.add(both.pc); const say = new Map(c.tones.filter(t => t !== both).map(t => [t.pc, t.name])), rp = c.root, letters = [0, 1, 2, 3, 4, 5, 6];
  // Every note takes the letter its step from the chord's root asks for, except where the key already has a name for it.
  const nat = [0, 2, 4, 5, 7, 9, 11], named = (pc, i) => { if (say.has(pc)) return say.get(pc); if (own.has(pc)) return nameOf(key, pc); const letter = mod(rp.letter + letters[i], 7), acc = mod(pc - nat[letter] + 6, 12) - 6; return Math.abs(acc) > 1 ? nameOf(key, pc) : show({ letter, acc }); };
  const notes = best.steps.map((x, i) => { const pc = mod(c.pc + x, 12); return { pc, name: named(pc, i), role: c.tones.find(t => t.pc === pc)?.role ?? null }; }); if (both) notes.push({ pc: both.pc, name: own.has(both.pc) ? nameOf(key, both.pc) : both.name, role: both.role });
  // What moved: each note of the key that is gone, with the nearest note that came in its place.
  const by = cue({ tones: key.degrees.map(d => ({ pc: d.pc, name: nameOf(key, d.pc) })) }, { tones: notes }), moved = by.moves;
  const top = mod(c.pc - best.turn, 12), family = best.family, plain = family === 'major' || best.turn === 0, sameName = (notes.find(n => n.pc === top)?.name ?? '') + ' ' + HOME[family]; return { id: best.id, root: c.pc, chord: c.name, name: `${root.name} ${NAMES[best.id]}`, words: `${root.name} ${scaleWords(best.id)}`, same: plain ? null : sameName, notes, pcs, moved, added: by.add.map(n => n.name), inside: inside && !moved.length && !by.add.length };
});

// Five or six notes were chosen on purpose, so they stay whatever the chord is. The chord only adds the notes of its own that they lack, and says where its third rubs against theirs.
function few(key, c) {
  const own = key.degrees.map(d => ({ pc: d.pc, name: nameOf(key, d.pc), role: c.tones.find(t => t.pc === d.pc)?.role ?? null })), has = new Set(own.map(n => n.pc)), come = c.tones.filter(t => !has.has(t.pc)).map(t => ({ pc: t.pc, name: /𝄪|𝄫/u.test(t.name) ? nameOf(key, t.pc) : t.name, role: t.role })), third = come.find(t => t.role === '3'), under = third && own.find(n => n.pc === mod(third.pc - 1, 12) && !n.role), K = `${show(key.tonic)} ${NAMES[key.scale.id]}`;
  const notes = [...own, ...come].sort((x, y) => mod(x.pc - c.pc, 12) - mod(y.pc - c.pc, 12)); return { id: key.scale.id, root: c.pc, chord: c.name, name: K, words: `${show(key.tonic)} ${scaleWords(key.scale.id)}`, same: null, few: true, rub: under ? [under.name, third.name] : null, notes, pcs: new Set(notes.map(n => n.pc)), moved: [], added: come.map(n => n.name), inside: !come.length };
}

// The name to say. A scale few players have heard of goes by the one it is made from: 'D harmonic minor', not 'C♯ altered ♭♭7'.
const KNOWN = /^(major|minor|dorian|phrygian|lydian|mixolydian|locrian|melodicMinor|harmonicMinor|lydianDominant|phrygianDominant|mixolydianFlat6)$/;
export const called = f => KNOWN.test(f.id) || !f.same ? f.words : f.same;

// The words. "Everything in G major fits." or "C climbs to C♯. The rest of G major stays."
const verb = (m, n) => m.by < 0 ? n > 1 ? 'drop' : 'drops' : n > 1 ? 'climb' : 'climbs';
export function fitWords(key, f, short = false) {
  if (!f) return ''; const K = `${show(key.tonic)} ${scaleWords(key.scale.id)}`; if (f.few && f.added.length) { const s = `${list(f.added)} ${f.added.length > 1 ? 'join' : 'joins'} in`; return short ? s + '.' : f.rub ? `${s}. Your ${f.rub[0]} rubs against the ${f.rub[1]}${key.scale.id === 'blues' ? ', and that’s the blues.' : '.'}` : `${s}. All of ${K} stays.`; } if (f.inside) return short ? '' : `All of ${K} fits.`; if (f.moved.length > 3) return short ? called(f) : `This one leaves the key: ${called(f)} fits.`; const m = f.moved, down = m.filter(x => x.by < 0), up = m.filter(x => x.by > 0), part = l => l.length ? `${list(l.map(x => x.from.name))} ${verb(l[0], l.length)} to ${list(l.map(x => x.to.name))}` : '';
  const said = [part(down), part(up)].filter(Boolean).join(', '), more = f.added.length ? (said ? ', and ' : '') + `${list(f.added)} ${f.added.length > 1 ? 'join' : 'joins'} in` : ''; return said || more ? `${said}${more}.${short ? '' : ` The rest of ${K} stays.`}` : `All of ${K} fits.`;
}

// A chord as it is read under this key: a sharp nine is called by the key's own name for it, because nobody hunts for F double sharp.
export const chord = (key, symbol) => { const c = read(symbol); return c && { pc: c.pc, name: c.name, tones: c.tones.map(t => /𝄪|𝄫/u.test(t.name) ? { ...t, name: nameOf(key, t.pc) } : t) }; };

// ---- From one chord to the next ----  The app's own rule (dev/src/page/module/07a-change-cue.js): shared notes stay, and each note that leaves goes to the nearest one that arrives, with the least travel over all.
export function cue(from, to) {
  const A = from.tones, B = to.tones, a = new Set(A.map(t => t.pc)), b = new Set(B.map(t => t.pc)), keep = A.filter(t => b.has(t.pc)), leave = A.filter(t => !b.has(t.pc)), come = B.filter(t => !a.has(t.pc)), swap = leave.length > come.length, small = swap ? come : leave, large = swap ? leave : come; let best = null; const used = [], pick = [];
  (function walk(i) { if (i === small.length) { let sum = 0, max = 0; small.forEach((x, k) => { const d = Math.abs(near(x.pc, large[pick[k]].pc)); sum += d; max = Math.max(max, d); }); if (!best || sum < best.sum || sum === best.sum && max < best.max) best = { sum, max, pick: [...pick] }; return; } large.forEach((_, j) => { if (used[j]) return; used[j] = true; pick[i] = j; walk(i + 1); used[j] = false; }); })(0);
  const taken = new Set(best?.pick), moves = small.map((x, k) => { const y = large[best.pick[k]], [f, t] = swap ? [y, x] : [x, y]; return { from: f, to: t, by: near(f.pc, t.pc) }; }).sort((x, y) => A.indexOf(x.from) - A.indexOf(y.from)), spare = large.filter((_, j) => !taken.has(j)); return { keep, moves, add: swap ? [] : spare, drop: swap ? spare : [] };
}
// "C♯ drops to C, G to F♯. A stays." Small moves first: they are the ones a hand can follow.
export function cueWords(from, to) {
  const c = cue(from, to); if (!c.moves.length && !c.add.length) return c.drop.length ? 'The same notes, fewer of them.' : 'The same notes.'; const small = c.moves.filter(m => Math.abs(m.by) < 3).sort((a, b) => Math.abs(a.by) - Math.abs(b.by)), far = c.moves.length - small.length; if (!c.moves.length) return `Add ${list(c.add.map(t => t.name))}. ${list(c.keep.map(t => t.name))} stay${c.keep.length > 1 ? '' : 's'}.`; if (!small.length) return `Land on ${goal(from, to).name}.`;
  let last = null; const said = small.map(m => { const v = m.by < 0 ? 'drops' : 'climbs', t = `${m.from.name} ${v === last ? '' : v + ' '}to ${m.to.name}`; last = v; return t; }), stay = c.keep.map(t => t.name); return `${list(said)}.${stay.length && !far ? ` ${list(stay)} ${stay.length > 1 ? 'stay' : 'stays'}.` : ''}`;
}

// The notes to aim at: what arrives with the next chord, the strongest first. The third says major or minor, the seventh pulls; a root only when neither is new.
const RANK = ['3', '♭3', '4', '2', '♭7', '7', '𝄫7', '6', 'R', '♭5', '♯5', '5'];
export function goals(from, to) { const here = new Set(from?.tones.map(t => t.pc)), order = t => { const i = RANK.indexOf(t.role); return i < 0 ? 20 : i; }; return to.tones.filter(t => !here.has(t.pc)).sort((a, b) => order(a) - order(b)); }
export const goal = (from, to) => goals(from, to)[0] ?? to.tones.find(t => /3$/.test(t.role)) ?? to.tones[0];

// Where those notes are, for the hand that is on the neck now. hand is { from, to } in frets, or null for the whole neck: then only the strongest note is marked, so that one thing is asked for at a time. all is every place: { s, f, midi }.
export function aims(from, to, all, hand = null) {
  const g = goals(from, to).slice(0, hand ? 2 : 1), pcs = new Map(g.map(t => [t.pc, t])); return all.filter(p => pcs.has(mod(p.midi, 12)) && (!hand || p.f >= hand.from && p.f <= hand.to)).map(p => ({ s: p.s, f: p.f, text: pcs.get(mod(p.midi, 12)).name }));
}
// How long before the change they show. About a second is how far ahead players look when they read; it is rounded to whole beats, never more than half the chord, and never under one beat's half.
export const lead = (spb, len, how = 'auto') => { if (how === 'off') return 0; const beats = how === 'auto' ? Math.max(1, Math.round(1 / spb)) : +how; return Math.min(beats * spb, len / 2); };
// Help that never leaves is leaned on. With fading, the marks come later each time round, and by the fifth they are gone; stopping brings them back.
export const fade = (lead, lap, on = true) => !on ? lead : lap > 3 ? 0 : lead * (1 - lap * .25);

// The neck as it should be printed under a chord of a song: the notes around the chord are the ones that fit it, not the ones the key would have had. A note the chord changed is marked as the new one.
export function dress(scene, key, f, all, inside = () => true) {
  if (!f || f.inside && scene.notes.every(n => n.solid || f.pcs.has(mod(n.midi, 12)))) return scene; const here = new Set(scene.notes.map(n => mod(n.midi, 12))), fresh = new Set([...f.moved.map(m => m.to.pc), ...f.notes.filter(n => f.added.includes(n.name)).map(n => n.pc)]), has = new Set(scene.notes.map(n => n.s * 32 + n.f)), kind = scene.notes.find(n => !n.solid && ['scale', 'rest', 'passing'].includes(n.role)), at = pc => f.notes.find(n => n.pc === pc);
  const notes = scene.notes.filter(n => n.solid || f.pcs.has(mod(n.midi, 12))).map(n => n.solid && fresh.has(mod(n.midi, 12)) && n.role === 'tone' ? { ...n, role: 'colour' } : n);
  if (kind) for (const p of all) { const pc = mod(p.midi, 12), n = at(pc); if (!n || !fresh.has(pc) && here.has(pc) || n.role || has.has(p.s * 32 + p.f) || !inside(p)) continue; notes.push({ ...kind, s: p.s, f: p.f, midi: p.midi, name: n.name, label: kind.label && n.name, sub: null, degree: null, ring: null, homeCue: false, dim: false, finger: null, hue: null, solid: false }); }
  return { ...scene, notes: notes.sort((a, b) => a.s - b.s || a.f - b.f) };
}

// One grip turned into the next chord with the least movement: every string goes to the nearest note of the new chord it can reach, as long as the chord is all there and a hand can hold it. grip is [{ s, f }], open the strings' own pitches, low the lowest place on each.
export function nearest(grip, to, open, low = () => 0, top = 22) {
  const pcs = to.tones.map(t => t.pc), need = new Set(to.tones.filter(t => t.role !== '5' || to.tones.length < 4).map(t => t.pc)), want = Math.min(need.size, grip.length), ways = grip.map(p => { const l = []; for (let d = -4; d <= 4; d++) { const f = p.f + d; if (f >= low(p.s) && f <= top && pcs.includes(mod(open[p.s] + f, 12))) l.push({ s: p.s, f, d: Math.abs(d) }); } return l.sort((a, b) => a.d - b.d).slice(0, 4); }); if (ways.some(w => !w.length)) return null; let best = null;
  (function walk(i, on, cost) { if (best && cost >= best.cost) return; if (i === ways.length) { const have = new Set(on.map(p => mod(open[p.s] + p.f, 12))), miss = want - [...need].filter(x => have.has(x)).length, held = on.filter(p => p.f > low(p.s)).map(p => p.f), span = held.length ? Math.max(...held) - Math.min(...held) : 0, c = cost + Math.max(0, miss) * 30 + Math.max(0, span - 3) * 5; if (!best || c < best.cost) best = { cost: c, on: on.map(({ s, f }) => ({ s, f })) }; return; } for (const w of ways[i]) walk(i + 1, [...on, w], cost + w.d + (w.d ? .2 : 0)); })(0, [], 0); return best?.on ?? null;
}

// One note while the chords change: what it is in each of them. { job: '♭7', say: 'the ♭7', in: a chord note, fits: at least welcome }.
const JOBS = ['1', '♭9', '9', '♯9', '3', '11', '♯11', '5', '♭13', '13', '♭7', '7'], PLAIN = { R: '1', '𝄫7': '6' };
export function job(c, fit, pc) { const t = c.tones.find(x => x.pc === pc), n = mod(pc - c.pc, 12), minor = c.tones.some(x => x.role === '♭3'), j = t ? PLAIN[t.role] ?? t.role : n === 3 && minor ? '♭3' : JOBS[n]; return { job: j, say: j === '1' ? 'the root' : `the ${j}`, in: !!t, fits: !!t || !!fit?.pcs.has(pc) }; }
// The note worth holding through some chords: the one that belongs to most of them, and of those the one that changes its job most.
export function holdable(chords, key) { const all = key.degrees.map(d => { const jobs = chords.map(c => job(c, null, d.pc)); return { pc: d.pc, on: jobs.filter(j => j.in).length, kinds: new Set(jobs.map(j => j.job)).size }; }); return all.sort((a, b) => b.on - a.on || b.kinds - a.kinds)[0].pc; }
