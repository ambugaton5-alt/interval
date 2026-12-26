// The Intervals tab (a distance from one note, or between two) and the Compare tab (two scales on one neck). Pure: music and state in; notes, ink, words and sounds out. See SCENE.md, "Views".
import { T, SCALES, MODES, FAMILIES, keyWords, mod, ascii, show, pcOf, spell, degreeOf, octaveOf, makeKey, low, playable, midiAt, once, keyOf } from './kit.js'; import { layout } from './board.js';

// ---- The 23 intervals ----  Letters is how many letter names apart, which is what tells an augmented 4th from a diminished 5th on the same fret.
export const INTERVALS = [['P1', 0, 0, 'unison', 'The same pitch'], ['m2', 1, 1, 'minor 2nd', 'A half step, the smallest there is'], ['M2', 2, 1, 'major 2nd', 'A whole step; the 9 of a chord'], ['m3', 3, 2, 'minor 3rd', 'The ♭3 of a minor chord'], ['M3', 4, 2, 'major 3rd', 'The 3 of a major chord'], ['P4', 5, 3, 'perfect 4th', 'The gap between most guitar strings'], ['A4', 6, 3, 'augmented 4th', 'Six half steps, spelled as a 4th; the ♯4 of Lydian'], ['d5', 6, 4, 'diminished 5th', 'Six half steps, spelled as a 5th; the ♭5 of Locrian'], ['P5', 7, 4, 'perfect 5th', 'The 5 of major and minor chords'], ['m6', 8, 5, 'minor 6th', 'The ♭6 of natural minor'], ['M6', 9, 5, 'major 6th', 'The 6 that makes Dorian brighter than natural minor'], ['m7', 10, 6, 'minor 7th', 'The ♭7 of a dominant or minor 7th chord'], ['M7', 11, 6, 'major 7th', 'The 7 of a major 7th chord'], ['P8', 12, 7, 'octave', 'The same letter, one octave up'],
  ['m9', 13, 8, 'minor 9th', '♭9: a tension on dominant chords'], ['M9', 14, 8, 'major 9th', 'The 9: a 2nd an octave up'], ['m10', 15, 9, 'minor 10th', 'A minor 3rd an octave up'], ['M10', 16, 9, 'major 10th', 'A major 3rd an octave up'], ['P11', 17, 10, 'perfect 11th', 'The 11: a 4th an octave up'], ['A11', 18, 10, 'augmented 11th', '♯11: the Lydian colour on a chord'], ['P12', 19, 11, 'perfect 12th', 'A 5th an octave up'], ['m13', 20, 12, 'minor 13th', '♭13: a 6th an octave up'], ['M13', 21, 12, 'major 13th', 'The 13: a 6th an octave up']].map(([id, semis, letters, name, note]) => ({ id, semis, letters, name, note }));
const IV = Object.fromEntries(INTERVALS.map(i => [i.id, i])), MAJOR = [0, 2, 4, 5, 7, 9, 11];
// The same two notes the other way up. A 10th comes back as a 6th: an octave more or less does not change what it turns into.
export const inversion = iv => { const semis = iv.semis > 12 ? 24 - iv.semis : 12 - iv.semis, letters = iv.semis > 12 ? 14 - iv.letters : 7 - iv.letters; return INTERVALS.find(i => i.semis === semis && i.letters === letters); };
export const spelled = (sp, iv, dir) => T.transposeSp(sp, dir * iv.letters, dir * iv.semis);

// ---- Words ----
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], num = n => NUM[n] ?? String(n), many = (n, w) => num(n) + ' ' + w + (n === 1 ? '' : 's');
const up = t => t[0].toUpperCase() + t.slice(1), an = t => (/^(aug|oct|eleven)/.test(t) ? 'an ' : 'a ') + t, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), frets = d => d ? `${many(Math.abs(d), 'fret')} ${d > 0 ? 'higher' : 'lower'}` : 'at the same fret', stringNo = (tun, s) => 'string ' + (tun.n - s), pairNo = (tun, g) => `strings ${tun.n - g} and ${tun.n - g - 1}`;
const NAME = Object.fromEntries([...SCALES, ...MODES].map(s => [s.id, s.name]));
const LABELS = [['notes', 'Notes', 'Letter names'], ['degrees', 'Degrees', 'Numbers from the home note'], ['both', 'Both', 'Name with its degree'], ['none', 'No labels', 'Keep the markers without names or numbers']];
const labelled = st => LABELS.some(l => l[0] === st.labels) ? st.labels : 'notes';           // the neck's Fingers has no meaning here, and is left alone for when the player goes back
const write = (how, name, short) => how === 'none' ? [null, null] : how === 'degrees' ? [short ?? null, null] : [name, how === 'both' ? short ?? null : null];
const mark = (p, role, solid, name, degree, [label, sub], more) => ({ s: p.s, f: p.f, midi: p.midi, name, role, solid, label, sub, degree, finger: null, hue: null, dim: false, homeCue: false, ring: null, ...more }), inOrder = a => [...a].sort((x, y) => x.s - y.s || x.f - y.f), same = (a, b) => a.s === b.s && a.f === b.f;
const control = (id, name, kind, items, text) => ({ id, name, place: 'bar', kind, text: text ?? items.find(i => i.on)?.name ?? 'None', items }), item = (id, name, on, set, more) => ({ id, name, sub: null, group: null, on: !!on, off: null, set, ...more });

// ---- One note and a distance ----
const near = r => (a, b) => Math.abs(a.f - r.f) - Math.abs(b.f - r.f) || Math.abs(a.s - r.s) - Math.abs(b.s - r.s) || a.s - b.s;
const landing = (ctx, r, iv, dir) => ctx.places.filter(p => p.midi === r.midi + dir * iv.semis && !same(p, r)).sort(near(r)), way = st => st.dir === 'down' ? -1 : 1, at = (ctx, p) => ({ s: p.s, f: p.f, midi: midiAt(ctx.tun, p.s, p.f), pc: mod(midiAt(ctx.tun, p.s, p.f), 12) }), here = (ctx, p) => p && Number.isInteger(p.s) && Number.isInteger(p.f) && playable(ctx.tun, p.s, p.f);
// Where to start when nobody has said: home, low enough to leave room above, near the fourth fret so the shape can be held and moved. If the interval does not fit there, the next best home that has it.
function first(ctx, iv = IV[ctx.state.iv] ?? IV.M3, dir = way(ctx.state)) {
  if (here(ctx, ctx.state.ref)) return at(ctx, ctx.state.ref); const { tun, key } = ctx, deep = Math.min(...tun.sounding), cost = p => .35 * (p.midi - deep) + .6 * Math.abs(p.f - 4) + (p.f === low(tun, p.s) ? tun.family === 'ukulele' ? 1 : 3.5 : 0) + (tun.sounding[p.s] > (tun.sounding[p.s + 1] ?? 999) ? 1.5 : 0);
  const homes = ctx.places.filter(p => p.pc === key.tpc).sort((a, b) => cost(a) - cost(b) || a.s - b.s); return homes.find(h => landing(ctx, h, iv, dir).length) ?? homes[0];
}
// The spelling the interval asks for. From a note such as C𝄪 it can need three sharps, and there the first note takes its plain name instead: a diminished 5th below D is G♯.
const target = (ctx, r, iv, dir) => { const own = spell(ctx.key, r.pc), clear = sp => Math.abs(spelled(sp, iv, dir).acc) < 3, from = clear(own) ? own : [0, -1, 1].flatMap(acc => [0, 1, 2, 3, 4, 5, 6].map(letter => ({ letter, acc }))).find(sp => pcOf(sp) === r.pc && clear(sp)) ?? own; return { from, sp: spelled(from, iv, dir) }; };
const missing = (ctx, r, iv, dir) => landing(ctx, r, iv, dir).length ? null : iv.semis ? `Off the neck ${dir > 0 ? 'above' : 'below'} this ${show(spell(ctx.key, r.pc))}` : `Only one place for this ${show(spell(ctx.key, r.pc))}`;

// The same distance from every string. On a guitar it is one shape everywhere but across the gap between strings 3 and 2, which is tuned a fret closer than the rest.
// Each other fret distance the interval needs, and what those pairs of strings have in common: they cross one gap, or they alone do not. how: 'over' or 'not' a gap g, 'from' one string s, or null when it cannot be said simply.
export function shape(tun, s, ds, semis) {
  const rows = []; for (let a = 0; a < tun.n; a++) if (a + ds >= 0 && a + ds < tun.n) rows.push({ s: a, df: semis - (tun.open[a + ds] - tun.open[a]) }); const base = rows.find(r => r.s === s).df, others = rows.filter(r => r.df !== base), dfs = [...new Set(others.map(r => r.df))];
  const span = (r, g) => Math.min(r.s, r.s + ds) <= g && g < Math.max(r.s, r.s + ds), gaps = tun.open.slice(1).map((_, i) => i), seams = dfs.map(df => { const mine = r => r.df === df, over = gaps.find(g => rows.every(r => span(r, g) === mine(r))), not = over === undefined ? gaps.find(g => rows.every(r => span(r, g) !== mine(r))) : undefined, few = others.filter(mine); if (few.length === 1 && Math.abs(ds) > 1) return { df, how: 'from', s: few[0].s }; return over !== undefined ? { df, how: 'over', g: over } : not !== undefined ? { df, how: 'not', g: not } : few.length === 1 ? { df, how: 'from', s: few[0].s } : { df, how: null }; });
  return { base, rows, seams, even: !others.length && rows.length > 1 };
}
function shapeWords(tun, r, t, semis) {
  const ds = t.s - r.s; if (!ds) return null; const { seams, even } = shape(tun, r.s, ds, semis); if (even) return 'It is the same move from every string that has room for it.';
  const say = seams.filter(x => Math.abs(x.df) < 8); if (!say.length || say.length > 2 || say.some(x => !x.how)) return null;      // eight frets away is no longer a shape
  // Neighbouring strings can be named as a pair. A wider reach only passes over the odd pair on its way.
  const one = Math.abs(ds) === 1, at = x => x.how === 'from' ? `starting from ${stringNo(tun, x.s)}` : x.how === 'over' ? one ? `between ${pairNo(tun, x.g)}` : `where the reach passes over ${pairNo(tun, x.g)}` : one ? `between any two strings but ${tun.n - x.g} and ${tun.n - x.g - 1}` : `where the reach does not pass over ${pairNo(tun, x.g)}`;
  return `${up(at(say[0]))} the shape changes: there it is ${frets(say[0].df)}${say[1] ? `, and ${at(say[1])} ${frets(say[1].df)}` : ''}.`;
}

// An arc carries the interval's name in full, as the title has it, because M3 is a code a beginner has yet to learn. It goes on the first arc with room for it: clear of every mark, and with some of the line still showing on both sides. Where none has room the title and the key say it alone.
function nameArc(ctx, ink, notes, text) {
  const { state, tun } = ctx, w = text.length * .95 + .6; for (const arc of ink.filter(i => i.kind === 'interval' && [i.a[1], i.b[1]].every(f => f >= (state.from ?? 0) && f <= (state.to ?? tun.frets)))) {
    const b = layout({ frets: { from: 0, to: tun.frets, count: tun.frets, spacing: state.spacing }, strings: tun.open, notes, ink: [{ ...arc, text }] }, state), { mid: [x, y], dash } = b.arcs[0], clear = b.all.every(m => Math.hypot(Math.max(0, Math.abs(x - m.p[0]) - w), Math.max(0, Math.abs(y - m.p[1]) - 1.75)) > (m.role === 'passing' ? 2.8 : 4.6)), out = dash.filter(([p, q]) => Math.abs(p - x) > w || Math.abs(q - y) > 1.75), sides = [out.filter(d => d[0] < x).length, out.filter(d => d[0] > x).length];
    if (clear && Math.min(...sides) > 5) { arc.text = text; return; }
  }
}

function intervals(ctx) {
  const { state, key, tun, places } = ctx, iv = IV[state.iv] ?? IV.M3, dir = way(state), r = first(ctx), semis = dir * iv.semis, aim = target(ctx, r, iv, dir), rn = show(aim.from), tn = show(aim.sp), how = labelled(state), hits = landing(ctx, r, iv, dir), on = new Map(), ink = [], home = pc => pc === key.tpc, id = p => p.s * 32 + p.f, word = dir > 0 ? 'above' : 'below';
  const asRef = (p, solid) => mark(p, home(p.pc) ? 'home' : 'root', solid, rn, degreeOf(key, p.pc), how === 'none' ? [null, null] : [rn, null]), asHit = p => mark(p, 'colour', true, tn, degreeOf(key, p.pc), write(how, tn, iv.id), { homeCue: home(p.pc) }), arc = (a, b, first) => ink[first ? 'unshift' : 'push']({ t: 'arc', a: [a.s, a.f], b: [b.s, b.f], kind: 'interval', tone: 'colour', text: null, arrow: false });
  let pairs = [];
  if (state.every) {
    // A pair is one a hand can hold: five frets at most, and two strings, or four once the interval is wider than an octave.
    pairs = places.filter(p => p.pc === r.pc).map(a => ({ a, b: places.filter(q => q.midi === a.midi + semis && !same(q, a) && Math.abs(q.f - a.f) <= 5 && Math.abs(q.s - a.s) <= (iv.semis > 12 ? 4 : 2)).sort(near(a))[0] })); const lead = pairs.find(p => p.b && same(p.a, r)) ?? pairs.find(p => p.b), seen = new Set();
    for (const { a, b } of pairs) on.set(id(a), asRef(a, !!b || same(a, r))); for (const { b } of pairs) if (b) on.set(id(b), b.pc === r.pc ? asRef(b, true) : asHit(b));
    for (const p of pairs) { const k = p.b && [id(p.a), id(p.b)].sort().join(); if (p.b && !seen.has(k)) { seen.add(k); arc(p.a, p.b, p === lead); } }
  } else { on.set(id(r), asRef(r, true)); for (const h of hits) on.set(id(h), asHit(h)); hits.forEach((h, i) => { if (!i || i < 3 && Math.abs(h.f - r.f) <= 5) arc(r, h); }); }
  for (const p of places) if (key.has(p.pc) && !on.has(id(p))) on.set(id(p), mark(p, 'passing', false, show(spell(key, p.pc)), degreeOf(key, p.pc), how === 'notes' || how === 'both' ? [show(spell(key, p.pc)), null] : [null, null]));
  nameArc(ctx, ink, [...on.values()], iv.name); const n = state.every ? pairs.find(p => same(p.a, r)).b ?? hits[0] : hits[0], lines = [];
  const twin = n ? null : places.filter(p => p.s === r.s && landing(ctx, p, iv, dir).length).sort(near(r))[0];
  if (!n) lines.push(iv.semis ? `This neck runs out before the ${tn} ${an(iv.name)} ${word}. Tap a ${dir > 0 ? 'lower' : 'higher'} first note, ${landing(ctx, r, iv, -dir).length ? `or go ${dir > 0 ? 'down' : 'up'} instead` : 'where there is room for it'}.` : `This ${rn} has only one place on this neck.${twin ? ` Tap a note ${twin.f > r.f ? 'higher' : 'lower'} on the same string and more places appear.` : ''}`);
  else {
    const place = n.s === r.s ? `on the same string, ${frets(n.f - r.f)}` : `on ${stringNo(tun, n.s)}, ${frets(n.f - r.f)}`;
    lines.push((state.every && !ink.length ? `No pair of these fits under one hand on this neck. The nearest to this ${rn} is ` : state.every ? `${iv.semis ? r.pc === n.pc ? `Each ${rn} is joined to the nearest one ${an(iv.name)} ${word}` : `Each ${rn} is joined to its nearest ${tn}` : `Each ${rn} is joined to the nearest place that sounds the same`}. From this one it is ` : iv.semis ? `The nearest ${tn} is ` : `The same ${rn} is also `) + place + '.');
    const other = iv.id === 'A4' || iv.id === 'd5' ? IV[iv.id === 'A4' ? 'd5' : 'A4'] : null, sp2 = other && spelled(aim.from, other, dir), across = n.s === r.s && hits.find(h => Math.abs(h.s - r.s) === 1 && Math.abs(h.f - r.f) < 8);
    if (state.every) { /* two sentences are enough */ } else if (other && Math.abs(sp2.acc) <= 2) lines.push(`Write it ${show(sp2)} and the same fret is ${an(other.name)}.`); else if (across) lines.push(`It is also on ${stringNo(tun, across.s)}, ${frets(across.f - r.f)}.`); else { const w = shapeWords(tun, r, n, semis); if (w) lines.push(w); }
  }
  const title = state.every ? iv.semis ? `Every ${iv.name} ${word} ${rn}` : `Every ${rn} and its twin` : iv.semis ? `${tn}, ${an(iv.name)} ${word} ${rn}` : `The same ${rn} in other places`, B = 60 / 90, plays = [];
  if (n) {
    const step = (t, p, d, v = .8) => ({ t: +t.toFixed(3), s: p.s, f: p.f, d: +d.toFixed(3), v }), apart = hits.find(h => h.s !== r.s), turn = r.midi + dir * (iv.semis > 12 ? 24 : 12), flip = iv.semis !== 12 && places.filter(p => p.midi === turn).sort(near(n))[0];
    plays.push({ id: 'turn', name: iv.semis ? `Hear the ${iv.name}` : `Hear both ${rn}s`, bpm: 90, steps: [step(0, r, .9 * B), step(B, n, 1.8 * B)] }); if (apart) plays.push({ id: 'together', name: 'Hear them together', bpm: 90, steps: [step(0, r, 1.8 * B), step(0, apart, 1.8 * B)] }); if (flip) plays.push({ id: 'inversion', name: 'Hear the inversion', bpm: 90, steps: [step(0, n, .9 * B), step(B, flip, 1.8 * B)] });
    const heard = new Set(), tour = pairs.filter(p => p.b).sort((x, y) => x.a.midi - y.a.midi || Math.abs(x.a.f - x.b.f) - Math.abs(y.a.f - y.b.f)).filter(p => !heard.has(p.a.midi) && heard.add(p.a.midi)); if (tour.length > 1) plays.push({ id: 'each', name: 'Hear every pair', bpm: 90, steps: tour.flatMap(({ a, b }, i) => [step(i * 2.5 * B, a, .9 * B), step((i * 2.5 + 1) * B, b, 1.2 * B)]) });
  }
  const refRole = home(r.pc) ? 'home' : 'root', all = [...on.values()], words = [{ role: refRole, solid: true, words: state.every ? `every ${rn}` : refRole === 'home' ? 'first note, home' : 'first note', hue: null }]; if (all.some(x => x.role === 'colour')) words.push({ role: 'colour', solid: true, words: iv.semis ? `${iv.name} ${word}` : 'the same pitch', hue: null }); if (all.some(x => x.role === refRole && !x.solid)) words.push({ role: refRole, solid: false, words: 'no pair within reach', hue: null }); if (all.some(x => x.role === 'passing')) words.push({ role: 'passing', solid: false, words: `rest of ${keyWords(key)}`, hue: null });
  return { title, caption: lines.join(' '), notes: inOrder(all), ink, plays, frets: null, key: words };
}

// ---- Two places, measured ----
const PLAIN = [0, 3, 4], NTH = ['unison', '2nd', '3rd', '4th', '5th', '6th', '7th'];
// { semis, letters, name, short, ear, inverse }. The name follows the spelling; ear is what the same sound is usually called, when that differs.
export function nameFor(a, b) {      // two { midi, sp }
  const [x, y] = b.midi >= a.midi ? [a, b] : [b, a], semis = y.midi - x.midi, letters = octaveOf(y.midi, y.sp) * 7 + y.sp.letter - octaveOf(x.midi, x.sp) * 7 - x.sp.letter, oct = semis > 21 ? Math.floor(semis / 12) : 0, rest = semis - 12 * oct, steps = letters - 7 * oct, known = INTERVALS.find(i => i.semis === rest && i.letters === steps);
  const quality = () => { const l = mod(steps, 7), d = rest - MAJOR[l] - 12 * Math.floor(steps / 7), p = PLAIN.includes(l), q = p ? d : d < 0 ? d + 1 : d, word = p && !d ? 'perfect' : !p && !d ? 'major' : !p && d === -1 ? 'minor' : (Math.abs(q) > 1 ? 'doubly ' : '') + (d > 0 ? 'augmented' : 'diminished'), number = steps < 7 ? NTH[l] : steps === 7 ? 'octave' : steps + 1 + 'th'; return { name: word + ' ' + number, short: ({ perfect: 'P', major: 'M', minor: 'm' }[word] ?? (d > 0 ? 'A' : 'd').repeat(Math.min(3, Math.abs(q)))) + (steps + 1) }; };
  const base = known ? { name: known.name, short: known.id } : steps < 0 || steps > 13 ? { name: INTERVALS.find(i => i.semis === rest).name, short: INTERVALS.find(i => i.semis === rest).id } : quality(), plus = oct > 1 ? num(oct) + ' octaves' : 'an octave';
  const name = !oct ? base.name : rest || steps ? `${base.name} plus ${plus}` : num(oct) + ' octaves', alike = INTERVALS.find(i => i.semis === rest), turned = known && inversion(known);
  return { semis, letters, name, short: !oct ? base.short : (rest || steps ? base.short + ' + ' : '') + oct + ' oct', ear: known ? null : alike.name, inverse: rest ? turned : null };
}
function measured(ctx) {
  const { state, key, tun, places } = ctx, [a, b] = state.measure.filter(p => here(ctx, p)).map(p => at(ctx, p)), how = labelled(state), sp = p => spell(key, p.pc), nm = p => show(sp(p)), on = new Map(), ink = [], id = p => p.s * 32 + p.f, put = (p, role, short) => on.set(id(p), mark(p, role, true, nm(p), degreeOf(key, p.pc), how === 'none' ? [null, null] : how === 'degrees' && short ? [short, null] : [nm(p), how === 'both' ? short ?? null : null], { homeCue: role === 'colour' && p.pc === key.tpc })), B = 60 / 90;
  let title, caption, plays = [], name_ = null;
  // The ruler comes empty: nothing is measured until two notes have been chosen.
  if (!a) { title = 'Measure two notes'; caption = 'Tap two notes anywhere on the neck to read how far apart they are.'; } else put(a, a.pc === key.tpc ? 'home' : 'root');
  if (a && !b) { title = `From ${nm(a)}`; caption = `This ${nm(a)} is on ${stringNo(tun, a.s)}. Tap a second note to read how far it is from this one.`; }
  else if (b) {
    const m = globalThis.IVFbCalliper.measureInterval(a, b, tun.open), d = nameFor({ midi: a.midi, sp: sp(a) }, { midi: b.midi, sp: sp(b) }), ds = b.s - a.s, gaps = tun.open.slice(1).map((m, i) => m - tun.open[i]), lo = Math.min(a.s, b.s), hi = Math.max(a.s, b.s), closer = gaps.filter(g => g === 5).length > gaps.length / 2 && gaps.filter(g => g < 5).length === 1 ? gaps.findIndex((g, i) => g === 4 && i >= lo && i < hi) : -1, turns = m.reentrantCross && ds; put(b, 'colour', d.short); ink.push({ t: 'arc', a: [a.s, a.f], b: [b.s, b.f], kind: 'interval', tone: 'colour', text: null, arrow: false }); name_ = d.name;
    title = d.semis ? `${nm(a)} ${b.midi > a.midi ? 'up' : 'down'} to ${nm(b)}: ${/octaves$/.test(d.name) && !d.name.includes('plus') ? d.name : an(d.name)}` : `The same ${nm(a)}, twice`; const parts = `${ds ? `from ${stringNo(tun, a.s)} to ${stringNo(tun, b.s)}, ` : 'on the same string, '}${frets(b.f - a.f)}`, extra = [];
    if (d.ear) extra.push(`the ear takes it for ${an(d.ear)}`); if (closer >= 0) extra.push(`${pairNo(tun, closer)} are tuned a fret closer than the others`); else if (turns) extra.push('one string here is tuned high, so the pitch does not simply climb from string to string'); if (d.inverse && !d.ear) extra.push(`the other way up it is ${an(d.inverse.name)}`);
    caption = `${d.semis ? up(many(d.semis, 'half step')) + ': ' + parts : up(parts)}. ${extra.length ? up(extra.slice(0, 2).join(', and ')) + '.' : ''}`.trim();
    plays = [{ id: 'turn', name: 'Hear the two notes', bpm: 90, steps: [{ t: 0, s: a.s, f: a.f, d: .6, v: .8 }, { t: +B.toFixed(3), s: b.s, f: b.f, d: 1.2, v: .8 }] }]; if (ds) plays.push({ id: 'together', name: 'Hear them together', bpm: 90, steps: [{ t: 0, s: a.s, f: a.f, d: 1.2, v: .8 }, { t: 0, s: b.s, f: b.f, d: 1.2, v: .8 }] });
  }
  for (const p of places) if (key.has(p.pc) && !on.has(id(p))) on.set(id(p), mark(p, 'passing', false, nm(p), degreeOf(key, p.pc), how === 'notes' || how === 'both' ? [nm(p), null] : [null, null]));
  if (name_) nameArc(ctx, ink, [...on.values()], name_); const home = a?.pc === key.tpc, words = [...(a ? [{ role: home ? 'home' : 'root', solid: true, words: home ? 'first note, home' : 'first note', hue: null }] : []), ...(b ? [{ role: 'colour', solid: true, words: 'second note', hue: null }] : []), { role: 'passing', solid: false, words: a ? `rest of ${keyWords(key)}` : keyWords(key), hue: null }];
  return { title, caption, notes: inOrder(on.values()), ink, plays, frets: null, key: words };
}

// ---- Two scales ----
const PARALLEL = { major: 'minor', minor: 'major', dorian: 'major', mixolydian: 'minor', lydian: 'minor', phrygian: 'major', locrian: 'major', majorPentatonic: 'minorPentatonic', minorPentatonic: 'majorPentatonic', harmonicMinor: 'major', melodicMinor: 'major', phrygianDominant: 'minor', blues: 'majorPentatonic' };
// Relative: which note of this scale is the other's home, and what grows on it. Phrygian dominant is harmonic minor from its fifth note, so that is its nearest kin.
const RELATIVE = { major: [5, 'minor'], minor: [2, 'major'], dorian: [6, 'major'], phrygian: [5, 'major'], lydian: [4, 'major'], mixolydian: [3, 'major'], locrian: [1, 'major'], harmonicMinor: [2, 'major'], melodicMinor: [2, 'major'], phrygianDominant: [3, 'harmonicMinor'], majorPentatonic: [4, 'minorPentatonic'], minorPentatonic: [1, 'majorPentatonic'], blues: [1, 'majorPentatonic'] };
// The note that gives each mode its colour, and the familiar mode it differs from by that one note alone: SPEC 2.5, "mark". The first seven run from bright to dark.
const MARKS = Object.fromEntries([['lydian', 3, 'major'], ['major', 6, 'mixolydian'], ['mixolydian', 6, 'major'], ['dorian', 5, 'minor'], ['minor', 5, 'dorian'], ['phrygian', 1, 'minor'], ['locrian', 4, 'phrygian'], ['melodicMinor', 6, 'dorian'], ['dorianFlat2', 1, 'dorian'], ['lydianAugmented', 4, 'lydian'], ['lydianDominant', 6, 'lydian'], ['mixolydianFlat6', 5, 'mixolydian'], ['locrianNatural2', 1, 'locrian'], ['altered', 3, 'locrian'],
  ['harmonicMinor', 6, 'minor'], ['locrianNatural6', 5, 'locrian'], ['ionianSharp5', 4, 'major'], ['dorianSharp4', 3, 'dorian'], ['phrygianDominant', 2, 'phrygian'], ['lydianSharp2', 1, 'lydian'], ['alteredFlatFlat7', 6, 'altered'], ['harmonicMajor', 5, 'major'], ['dorianFlat5', 4, 'dorian'], ['phrygianFlat4', 3, 'phrygian'], ['lydianFlat3', 2, 'lydian'], ['mixolydianFlat2', 1, 'mixolydian'], ['lydianAugmentedSharp2', 1, 'lydianAugmented'], ['locrianFlatFlat7', 6, 'locrian']].map(([scale, colour, vs]) => [scale, { scale, colour, vs }]));
export const BRIGHT = ['lydian', 'major', 'mixolydian', 'dorian', 'minor', 'phrygian', 'locrian'].map(id => MARKS[id]), markOf = id => MARKS[id] ?? null;
// The other modes of the ruler: beside them stands that familiar mode, and their nearest kin is the parent scale they are cut from.
for (const { id, modes } of FAMILIES) modes.forEach((m, i) => { PARALLEL[m] ??= MARKS[m].vs; RELATIVE[m] ??= i ? [7 - i, id] : [3, modes[3]]; });
const worst = k => Math.max(...k.degrees.map(d => Math.abs(d.sp.acc))), sound = k => k.tpc + ':' + k.degrees.map(d => d.pc).sort((a, b) => a - b).join();
const best = once((pc, scale) => { let b; for (let letter = 0; letter < 7; letter++) for (const acc of [0, -1, 1]) { if (pcOf({ letter, acc }) !== pc) continue; const k = makeKey(ascii({ letter, acc }), scale), cost = k.degrees.reduce((c, d) => c + ([0, 1, 12][Math.abs(d.sp.acc)] ?? 100), 0) + (acc > 0 ? .1 : 0); if (!b || cost < b.cost - 1e-9) b = { cost, k }; } return b.k; });
// The same home note keeps its letter, so that E falls to E♭ and never to D♯. Only where that would need three flats is home spelled another way.
const grow = (sp, scale) => { if (Math.abs(sp.acc) < 2) { const k = makeKey(ascii(sp), scale); if (worst(k) < 3) return k; } return best(pcOf(sp), scale); };
const tidy = (sp, scale) => { const k = grow(sp, scale); return worst(k) > 1 ? best(pcOf(sp), scale) : k; };                                    // for a key the player moves to, rather than one held beside it
export function other(key, against) {
  if (against && typeof against === 'object' && NAME[against.scale]) { try { const k = grow(T.parseNote(String(against.tonic).replace(/s$/, '#')).sp, against.scale); if (sound(k) !== sound(key)) return k; } catch { /* an unreadable note: use the parallel */ } }
  if (against === 'relative') { const [i, scale] = RELATIVE[key.scale.id]; return grow(key.degrees[i].sp, scale); } return grow(key.tonic, PARALLEL[key.scale.id]);
}
// What happens to each note on the way from a to b: moved (the same letter, some frets away), dropped, or new.
export function changes(a, b) {
  const out = a.degrees.filter(d => !b.has(d.pc)), come = b.degrees.filter(d => !a.has(d.pc)), pairs = []; for (const x of out) for (const y of come) if (x.sp.letter === y.sp.letter) pairs.push({ from: x, to: y, move: mod(y.pc - x.pc + 6, 12) - 6 });
  const used = new Set(), moved = pairs.sort((p, q) => Math.abs(p.move) - Math.abs(q.move) || p.from.i - q.from.i).filter(p => !used.has(p.from) && !used.has(p.to) && used.add(p.from) && used.add(p.to)).sort((p, q) => p.from.i - q.from.i);
  return { moved, gone: out.filter(d => !used.has(d)), come: come.filter(d => !used.has(d)), both: a.degrees.filter(d => b.has(d.pc)) };
}
const names = ds => ds.map(d => show(d.sp));
function changeWords(a, b, c) {
  const move = new Map(), times = k => k === 1 ? '' : ' ' + many(k, 'fret'); for (const m of c.moved) { const k = m.move; if (!move.has(k)) move.set(k, []); move.get(k).push(`${show(m.from.sp)} to ${show(m.to.sp)}`); }
  const bits = [...move].map(([k, w]) => { return w[0].replace(' to ', ` ${k < 0 ? 'falls' : 'rises'}${times(Math.abs(k))} to `) + (w.length > 1 ? ', ' + list(w.slice(1)) : ''); }); if (c.gone.length) bits.push(`${list(names(c.gone))} ${c.gone.length > 1 ? 'drop' : 'drops'} out`); if (c.come.length) bits.push(`${list(names(c.come))} ${c.come.length > 1 ? 'come' : 'comes'} in`); return bits;
}
// ---- The Circle of Fifths ----  Twelve keys, each a 5th above the last, and each step changes one note. A key's place is its count of sharps, or of flats below nought.
const CIRCLE = ['lydian', 'major', 'mixolydian', 'dorian', 'minor', 'phrygian', 'locrian'], onCircle = k => CIRCLE.includes(k.scale.id), LINE = [3, 0, 4, 1, 5, 2, 6], fifthsOf = sp => LINE.indexOf(sp.letter) - 1 + 7 * sp.acc, signs = k => fifthsOf(k.tonic) - CIRCLE.indexOf(k.scale.id) + 1;
const withSigns = (n, scale) => { const at = n + CIRCLE.indexOf(scale) - 1; return makeKey(ascii({ letter: LINE[mod(at + 1, 7)], acc: Math.floor((at + 1) / 7) }), scale); }, signWords = n => n ? `${num(Math.abs(n))} ${n > 0 ? 'sharp' : 'flat'}${Math.abs(n) > 1 ? 's' : ''}` : 'no sharps or flats', nearTo = (n, by) => [-24, -12, 0, 12, 24].map(k => n + k).filter(k => Math.abs(k) < 8).sort((a, b) => Math.abs(a - by) - Math.abs(b - by) || Math.abs(a) - Math.abs(b))[0];
// All twelve, sharps first. Opposite C stand two names for one key, and the player gets the one on their own side; the key they are in keeps the name they gave it. The key they came from is written on the new key's side, so that a step is always one note moving and never a change of names.
export function circle(key) { const now = signs(key), id = key.scale.id; return Array.from({ length: 12 }, (_, i) => { const n = mod(now - i, 12) ? i < 6 ? i : i > 6 ? i - 12 : now < 0 ? -6 : 6 : now; return { key: n === now ? key : withSigns(n, id), signs: n, from: withSigns(nearTo(now, n), id) }; }); }
// Open chords a guitar knows by heart. A capo carries them to any key the open strings do not suit.
const OPEN = { major: [['C', 0], ['A', 9], ['G', 7], ['E', 4], ['D', 2]], minor: [['Am', 9], ['Em', 4], ['Dm', 2]] };
function neighbour(ctx) { const { state: st, key } = ctx, shapes = OPEN[key.scale.id]; if (!shapes) return null; const best = st.inst === 'guitar' && st.tuning === 'standard' && !st.capo && !shapes.some(([, pc]) => pc === key.tpc) ? shapes.map(([name, pc]) => ({ name, at: mod(key.tpc - pc, 12) })).sort((a, b) => a.at - b.at)[0] : null; if (best && best.at < 5) return `With a capo at fret ${best.at}, open ${best.name} shapes sound in ${keyWords(key)}.`; const rel = other(key, 'relative'); return `Its relative ${key.scale.id === 'major' ? 'minor' : 'major'}, ${keyWords(rel)}, has the same seven notes.`; }
function compared(ctx) {
  const { state, key: a, places } = ctx, b = other(a, state.against), along = typeof state.against === 'object' && a.scale.id === b.scale.id && a.tpc !== b.tpc && onCircle(a), c = along ? changes(b, a) : changes(a, b), how = labelled(state), A = keyWords(a), Bw = keyWords(b), moves = c.moved.length + c.gone.length + c.come.length, away = a.tpc !== b.tpc, notes = [], letter = (d, pc) => write(how, show(d.sp), d.label);
  for (const p of places) {
    const x = a.byPc.get(p.pc), y = b.byPc.get(p.pc); if (!x && !y) continue; const d = x ?? y;
    if (p.pc === a.tpc) notes.push(mark(p, 'home', true, show(d.sp), d.label, letter(d))); else if (away && p.pc === b.tpc) notes.push(mark(p, 'home', false, show(d.sp), d.label, letter(d))); else notes.push(mark(p, !y ? 'colour' : x ? 'passing' : 'other', !y, show(d.sp), d.label, letter(d)));
  }
  const g = gapOf(ctx, a, b, c); if (g && state.yours) return g;
  // What both scales have is printed small, as the rest of a key is in every other view, so the eye goes to what differs.
  const bits = along ? changeWords(b, a, c) : changeWords(a, b, c), lines = [], said = bits.join('; ');
  if (along) lines.push(`From ${Bw} to ${A} ${moves === 1 ? 'only one note changes' : `${num(c.moved.length + Math.max(c.gone.length, c.come.length))} notes change`}: ${said}.`, moves < 4 ? neighbour(ctx) : null); else  if (!moves) lines.push(`The same ${num(a.degrees.length)} notes, and not one of them moves.`, `Only home does: from ${show(a.tonic)} to ${show(b.tonic)}, the outlined square.`);
  else { lines.push(said + '.'); if (away) lines.push(`Home moves from ${show(a.tonic)} to ${show(b.tonic)}, the outlined square.`); else if (moves === 1 && c.moved.length) lines.push('That one note is the whole difference.'); else lines.push(`${c.both.length < 3 ? 'Only ' : ''}${list(names(c.both))} ${c.both.length > 1 ? 'stay' : 'stays'} put.`); }
  const words = [{ role: 'home', solid: true, words: away ? `home of ${A}` : 'home', hue: null }]; if (notes.some(n => n.role === 'home' && !n.solid)) words.push({ role: 'home', solid: false, words: `home of ${Bw}`, hue: null }); for (const [role, solid, w] of [['colour', true, `only in ${A}`], ['other', false, `only in ${Bw}`], ['passing', false, 'in both']]) if (notes.some(n => n.role === role)) words.push({ role, solid, words: w, hue: null });
  return { title: `${A} beside ${Bw}`, caption: lines.filter(Boolean).join(' '), notes: inOrder(notes), ink: moving(ctx, a, c, along), plays: auditions(ctx, a, b, c), frets: null, key: words, gap: !!g };
}
// ---- The gap ----  Two scales with the same home, and the same five notes in each: home, a neighbor, the note that differs, the neighbor, home. The one that differs is left out for the player, first as the one scale has it, then as the other does. After the original's Parallel modes, Play along.
// The notes that move, the one that says most first: the third makes the mood, then the note that gives the mode its name.
const movers = (a, c) => { const say = d => d.i === 2 ? 0 : d.i === MARKS[a.scale.id]?.colour ? 1 : 2; return [...c.moved].sort((x, y) => say(x.from) - say(y.from) || x.from.i - y.from.i); };
// The neighbor both scales share. A seventh is heard against the home note above it, which is where it wants to go.
function beside(a, b, d) { const n = a.degrees.length, own = i => i > 0 && i < n && b.has(a.degrees[i].pc) ? { step: a.degrees[i].step, d: a.degrees[i] } : null, top = { step: 12, d: a.degrees[0] }; if (d.i === n - 1) return top; for (let k = 1; k < n; k++) { const x = own(d.i - k) ?? own(d.i + k); if (x) return x; } return top; }
// How near a note lies to the line between two others, in strings. A fret is about two of them wide.
const near_ = (p, a, b) => { const x = q => q.f * 1.9, e = [x(b) - x(a), b.s - a.s], t = Math.max(0, Math.min(1, ((x(p) - x(a)) * e[0] + (p.s - a.s) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1))); return Math.hypot(x(p) - x(a) - e[0] * t, p.s - a.s - e[1] * t); };
// One hand for all of it. Both versions of the note lie on one string, and home on a lower string than the rest where there is one, so that it rings on.
function oneHand({ places, tun }, tpc, near, to, by) {
  const at = new Map(places.map(p => [keyOf(p.s, p.f), p])), of = new Map(); for (const p of places) of.set(p.midi, [...of.get(p.midi) || [], p]); let best = null; const deep = Math.min(...places.filter(p => p.pc === tpc).map(p => p.midi));
  for (const r of places) if (r.pc === tpc) for (const t of of.get(r.midi + to) || []) { const u = at.get(keyOf(t.s, t.f + by)); if (!u || u.s !== t.s) continue; for (const n of of.get(r.midi + near) || []) { if (n === r || n === t || n === u) continue; const f = [n, t, u, ...(r.f > tun.starts[r.s] ? [r] : [])] /* home on an open string needs no finger */.map(p => p.f), a = Math.min(...f), span = Math.max(...f) - a; if (span > 4) continue; const cost = Math.abs(a - 5) * .35 + span * .3 + (n.s === r.s ? 1.2 : 0) + (t.s === r.s ? .8 : 0) + Math.abs(n.s - t.s) * .25 + Math.abs(n.s - r.s) * .1 + (tun.open[r.s] > tun.open[n.s] ? 1 : 0) + (r.midi - deep) / 30 + (near_(t, r, n) < .62 || near_(r, n, t) < .62 ? 2.4 : 0) /* the line from note to note keeps clear of the others */; if (!best || cost < best.cost - 1e-9) best = { cost, r, n, t, u }; } }
  return best;
}
const gapOf = (ctx, a, b, c = changes(a, b)) => a.tpc === b.tpc ? gap(ctx, a, b, c) : null;
function gap(ctx, a, b, c) {
  const { state } = ctx, all = movers(a, c), m = all[Math.min(state.which || 0, all.length - 1)]; if (!m) return null; const nb = beside(a, b, m.from), hand = nb && oneHand(ctx, a.tpc, nb.step, m.from.step, m.move); if (!hand) return null;
  const how = labelled(state), blank = state.yours === 'memory' ? { blank: true } : {}, side = state.side === 1 ? 1 : 0, { r, n, t, u } = hand, put = (p, role, solid, d, more) => mark(p, role, solid, show(d.sp), d.label, write(how, show(d.sp), d.label), more), yours_ = { waits: true, ...blank }, A = keyWords(a), Bw = keyWords(b), names = [show(a.tonic), nb.d === a.degrees[0] ? `the ${show(a.tonic)} above it` : show(nb.d.sp)], ask = [show(m.from.sp), show(m.to.sp)];
  // In the first scale a line runs to the gap, and there is nothing else to look at. In the second an arrow shows where that note has gone.
  const notes = [put(r, 'home', true, a.degrees[0]), put(n, nb.d === a.degrees[0] ? 'home' : 'tone', true, nb.d), put(t, 'colour', false, m.from, yours_), ...(side ? [put(u, 'other', false, m.to, yours_)] : [])];
  const ink = [side ? { t: 'arc', a: [t.s, t.f], b: [u.s, u.f], kind: 'voice', tone: 'colour', text: (m.move > 0 ? '+' : '−') + Math.abs(m.move), arrow: true, ...yours_ } : { t: 'route', pts: [r, n, t].map(p => [p.s, p.f]), tone: 'ink', once: true, waits: true, ...(blank.blank ? { plan: 0 } : {}) }];
  // Two bars for each scale. The gap is as long as two of its neighbors, and the last note leaves a breath before the other scale begins.
  const bpm = Math.max(60, (state.tempo || 92) - 6), q = 60 / bpm, step = (t_, p, d, v) => ({ t: +(t_ * q).toFixed(3), s: p.s, f: p.f, d: +(d * q).toFixed(3), v }), phrase = (at, x) => [step(at, r, [n, t, u].some(p => p.s === r.s) ? .95 : 4.9 /* home rings on under the gap, so that the note is heard against it */, .85), step(at + 1, n, .95, .72), ...(x ? [step(at + 2, x, 1.9, .82)] : []), step(at + 4, n, .95, .7), step(at + 5, r, 2.2, .8)];
  const play = (id, name, heard) => ({ id, name, bpm, loop: +(16 * q).toFixed(3), steps: [...phrase(0, heard && t), ...phrase(8, heard && u)], follow: [{ t: 0, set: { side: 0 } }, { t: +(8 * q).toFixed(3), set: { side: 1 } }] });
  const lines = blank.blank ? [`${names.join(', ')}, and then a note that ${side ? 'has moved' : `only ${A} has`}. Find it.`] : [side ? `The same again, and now it is ${ask[1]}.` : `${names.join(', ')}, and then the gap is yours: ${ask[0]}.`];
  return { title: `${side ? Bw : A}, with a gap`, caption: lines.join(' '), notes: inOrder(notes), ink, plays: [play('gap', 'Play with the gap', false), play('whole', 'Hear it whole', true)], frets: null, gap: true, half: side, round: [[r.s, r.f], [n.s, n.f]], keeps: ['gap', a.tpc, a.scale.id, b.scale.id, m.from.i, state.yours].join(), key: [{ role: 'home', solid: true, words: 'home', hue: null }, ...(nb.d === a.degrees[0] ? [] : [{ role: 'tone', solid: true, words: 'played for you', hue: null }]), { role: 'colour', solid: false, words: side ? `in ${A}` : 'yours to play', hue: null }, ...(side ? [{ role: 'other', solid: false, words: 'yours to play', hue: null }] : [])], lean: true };
}
// Where a note of one scale goes in the other: an arrow along its string, wherever it stands. It runs the way the sentence reads.
function moving({ places }, a, c, along) { const at = new Map(places.map(p => [keyOf(p.s, p.f), p])), out = []; for (const m of c.moved) { const from = along ? m.to : m.from, by = along ? -m.move : m.move; for (const p of places) if (p.pc === from.pc) { const q = at.get(keyOf(p.s, p.f + by)); if (q && q.s === p.s) out.push(along ? { t: 'arc', a: [q.s, q.f], b: [p.s, p.f], kind: 'voice', tone: 'colour', text: null, arrow: true } : { t: 'arc', a: [p.s, p.f], b: [q.s, q.f], kind: 'voice', tone: 'colour', text: null, arrow: true }); } } return out; }
// Both scales for one octave, and the notes that change, under one hand. A window of frets is tried at every home note; the least stretch wins, then the middle of the neck. Two scales with different homes each get their own hand, as near each other as they can be.
const held = once((n, frets, lows, open, want, by) => {
  let top = null; const nut = Math.min(...lows); for (let w = 4; w <= 9 && !top; w++) for (let i = nut; i + w - 1 <= frets; i++) for (const m of want) {
    const map = {}; let all = true; for (const p of m.all) { const spots = []; for (let s = 0; s < n; s++) { const f = p - open[s]; if (f >= lows[s] && f >= i && f <= i + w - 1) spots.push([s, f]); } if (!spots.length) { all = false; break; } map[p] = spots; }
    if (!all) continue; const cost = Math.abs(i - by) * .3 + (i === nut ? 1 : 0) + (m.at - want[0].at) * .05; if (!top || cost < top.cost) top = { cost, map, from: i, at: m.at };
  } return top;
});
function auditions(ctx, a, b, c) {
  const { state, tun, places } = ctx, up8 = (k, m) => [...k.degrees.map(d => m + d.step), m + 12], homes = pc => [...new Set(places.filter(p => p.pc === pc).map(p => p.midi))].sort((x, y) => x - y), one = a.tpc === b.tpc, lows = tun.open.map((_, s) => low(tun, s)), put = (m, d, by = 0) => m + mod(d.pc - a.tpc, 12) + (d.pc === a.tpc && by < 0 ? 12 : 0);
  const events = m => [...c.moved.map(x => [put(m, x.from, x.move), put(m, x.from, x.move) + x.move]), ...c.gone.map(d => [put(m, d)]), ...c.come.map(d => [put(m, d)])].sort((x, y) => x[0] - y[0]), hold = (want, by) => held(tun.n, tun.frets, lows, tun.open, want, by);
  const h = hold(homes(a.tpc).map(m => ({ at: m, all: [...up8(a, m), ...(one ? up8(b, m) : []), ...events(m).flat()] })), 5), g = one || !h ? h : hold(homes(b.tpc).map(m => ({ at: m, all: up8(b, m) })), h.from); if (!h || !g) return [];
  // From each note to the next with the fewest string changes, starting where the hand is.
  const path = (h, midis) => { let rows = h.map[midis[0]].map(p => ({ p, cost: 0, way: [p] })); for (const m of midis.slice(1)) rows = h.map[m].map(p => rows.map(r => ({ cost: r.cost + Math.abs(p[0] - r.p[0]) + .05 * Math.abs(p[1] - r.p[1]), p, way: [...r.way, p] })).reduce((x, y) => y.cost < x.cost ? y : x)); return rows.reduce((x, y) => y.cost < x.cost ? y : x).way; };
  const bpm = Math.max(60, (state.tempo || 92) - 6), q = 30 / bpm, step = (t, [s, f], d, v) => ({ t: +t.toFixed(3), s, f, d: +d.toFixed(3), v }), scale = (k, h) => { const w = path(h, up8(k, h.at)); return w.map((p, i) => step(i * q, p, i === w.length - 1 ? q * 3 : q * .95, i && i < w.length - 1 ? .75 : .85)); }, out = [{ id: 'this', name: `Hear ${keyWords(a)}`, bpm, steps: scale(a, h) }, { id: 'other', name: `Hear ${keyWords(b)}`, bpm, steps: scale(b, g) }];
  const ev = events(h.at); if (ev.length) { let t = 0; const steps = [], w = path(h, ev.flat()); let k = 0; for (const e of ev) { e.forEach((_, i) => { steps.push(step(t, w[k++], q * 1.9, i ? .85 : .75)); t += q * 2; }); t += q * .5; } out.push({ id: 'changes', name: 'Hear what changes', bpm, steps }); }
  return out;
}

// ---- What the page asks for ----
// A seven-note scale of the ruler: its six siblings and itself, brightest first, which is by how high their steps stand. The others keep the order they come in, from major round.
const siblings = key => { const f = FAMILIES.find(f => f.modes.includes(key.scale.id)); if (!f) return null; const at = f.modes.indexOf(key.scale.id), sum = k => k.degrees.reduce((n, d) => n + d.step, 0); return key.degrees.map((d, i) => i ? tidy(d.sp, f.modes[(at + i) % 7]) : key).sort((a, b) => sum(b) - sum(a)); };
const modesOf = key => siblings(key) ?? order(key.degrees.flatMap(d => SCALES.map(s => { const k = tidy(d.sp, s.id); return k.degrees.length === key.degrees.length && k.degrees.every(x => key.has(x.pc)) && k.scale.id === s.id ? k : null; }).filter(Boolean))), vsOf = k => { const m = MARKS[k.scale.id]; return m ? { tonic: ascii(k.tonic), scale: m.vs } : 'parallel'; }, move = k => ({ tonic: ascii(k.tonic), scale: k.scale.id, against: vsOf(k) });
const colourOf = k => { const m = MARKS[k.scale.id]; return m ? k.degrees[m.colour].label : null; }, order = ks => { const i = ks.findIndex(k => k.scale.id === 'major'); return i < 1 ? ks : [...ks.slice(i), ...ks.slice(0, i)]; };
const labels = (st, near) => { const how = labelled(st); return control('labels', 'Labels', 'menu', LABELS.map(([id, name, sub]) => near && id === 'degrees' ? item(id, 'Intervals', how === id, { labels: id }, { sub: 'How far each one is from the first note' }) : item(id, name, how === id, { labels: id }, { sub: near && id === 'both' ? 'Name with its interval' : sub }))); };

export function settle(ctx) {
  const { state: st, tun, key } = ctx, fix = {}, ok = p => p && Number.isInteger(p.s) && Number.isInteger(p.f) && playable(tun, p.s, p.f);
  if (st.tab === 'compare') { const g = st.against; if (g !== 'parallel' && g !== 'relative') { let k = null; try { k = g && NAME[g.scale] && grow(T.parseNote(String(g.tonic).replace(/s$/, '#')).sp, g.scale); } catch { /* not a note */ } if (!k || sound(k) === sound(key)) fix.against = 'parallel'; else if (ascii(k.tonic) !== g.tonic || Object.keys(g).length !== 2) fix.against = { tonic: ascii(k.tonic), scale: k.scale.id }; } return fix; }
  if (!IV[st.iv]) fix.iv = 'M3'; if (st.dir !== 'up' && st.dir !== 'down') fix.dir = 'up'; if (typeof st.every !== 'boolean') fix.every = !!st.every; if (st.ref != null && !ok(st.ref)) fix.ref = null;
  if (st.measure != null) { const m = Array.isArray(st.measure) ? st.measure.filter(ok).slice(0, 2) : [], n = m.length === 2 && same(...m) ? m.slice(0, 1) : m; fix.measure = Array.isArray(st.measure) ? n : null; if (fix.measure && n.length === st.measure.length) delete fix.measure; } return fix;
}
export const view = ctx => ctx.state.tab === 'compare' ? compared(ctx) : Array.isArray(ctx.state.measure) ? measured(ctx) : intervals(ctx);

export function bars(ctx) {
  const { state: st, key } = ctx;
  if (st.tab === 'compare') {
    const b = other(key, st.against), now = sound(b), seen = new Set([sound(key)]), items = [], add = (id, k, name, sub, group, set) => { const id2 = sound(k); if (seen.has(id2)) return; seen.add(id2); items.push(item(id, name, id2 === now, { against: set }, { sub, group })); }, pack = k => ({ tonic: ascii(k.tonic), scale: k.scale.id }), kin = `${show(key.tonic)} is still home`, par = other(key, 'parallel'), rel = other(key, 'relative'), family = modesOf(key);
    add('parallel', par, `Parallel: ${keyWords(par)}`, 'The same home note in the other mood', 'Nearest kin', 'parallel'); add('relative', rel, `Relative: ${keyWords(rel)}`, changes(key, rel).moved.length + changes(key, rel).gone.length + changes(key, rel).come.length ? 'Nearly the same notes, another home' : 'Same notes, another home', 'Nearest kin', 'relative');
    for (const s of [...SCALES, { id: 'harmonicMajor' }]) { const k = grow(key.tonic, s.id); add('home:' + s.id, k, keyWords(k), null, kin, pack(k)); } for (const k of family) add('notes:' + ascii(k.tonic) + ':' + k.scale.id, k, keyWords(k), null, 'Same notes, another home', pack(k)); if (st.against && typeof st.against === 'object') add('chosen', b, keyWords(b), null, 'Chosen', pack(b));
    const out = [control('against', 'Compare with', 'menu', items, keyWords(b))], g = st.yours && gapOf(ctx, key, b), moves = g ? movers(key, changes(key, b)) : []; if (moves.length > 1) out.push(control('which', 'The gap', 'choice', moves.map((m, i) => item('g' + i, st.yours === 'memory' ? `The ${['1st', '2nd', '3rd'][m.from.i] ?? m.from.i + 1 + 'th'}` /* its name would give it away */ : `${show(m.from.sp)} to ${show(m.to.sp)}`, i === Math.min(st.which || 0, moves.length - 1), { which: i }))));
    if (g) out.push(control('side', 'The scale', 'choice', [key, b].map((k, i) => item('s' + i, keyWords(k), i === (st.side || 0), { side: i }))));
    if (!moves.length && onCircle(key)) out.push(control('fifths', 'Circle of Fifths', 'stepper', circle(key).map(({ key: k, signs: n, from }) => item(ascii(k.tonic), keyWords(k), k === key, k === key ? { tonic: st.tonic } : { tonic: ascii(k.tonic), scale: k.scale.id, against: { tonic: ascii(from.tonic), scale: k.scale.id } }, { sub: signWords(n) }))));
    if (!moves.length && family.length > 1) out.push(control('modes', 'Modes of the same notes', 'stepper', family.map(k => item(k.scale.id + ':' + ascii(k.tonic), keyWords(k), sound(k) === sound(key), move(k), { sub: colourOf(k) && `Listen for its ${colourOf(k)}` }))));
    if (BRIGHT.some(m => m.scale === key.scale.id)) out.push(control('bright', 'Brighter to darker', 'stepper', BRIGHT.map(m => { const k = tidy(key.tonic, m.scale); return item(m.scale, NAME[m.scale], m.scale === key.scale.id, move(k), { sub: `Listen for its ${colourOf(k)}` }); }))); return [...out, labels(st), ...(g ? [] /* home rings under the gap as it is */ : [control('drone', 'Hold the home note', 'switch', [item('on', 'Hold the home note', st.drone, { drone: !st.drone })], st.drone ? 'On' : 'Off')])];
  }
  const r = first(ctx), measure = item('measure', 'Measure', st.measure, { measure: st.measure ? null : [] }, { sub: 'Tap two notes to read how far apart they are' }), m = control('measure', 'Measure', 'switch', [measure], st.measure ? 'On' : 'Off'); if (st.measure) return [labels(st, true), m];
  const iv = IV[st.iv] ?? IV.M3, dir = way(st), free = !here(ctx, st.ref), off = (i, d) => i === iv && d === dir ? null : missing(ctx, free ? first(ctx, i, d) : r, i, d), pair = (() => { const inv = inversion(iv), a = { iv, d: dir }, b = { iv: inv, d: -dir }; return dir > 0 ? [a, b] : [b, a]; })();
  return [control('iv', 'Interval', 'menu', INTERVALS.map(i => item(i.id, up(i.name), i === iv, { iv: i.id }, { sub: i.note, group: i.semis > 12 ? 'Compound (add an octave)' : 'Within an octave', off: off(i, dir) }))), control('dir', 'Direction', 'choice', [['up', 'Up', 1], ['down', 'Down', -1]].map(([id, name, d]) => item(id, name, dir === d, { dir: id }, { off: off(iv, d) }))),
    control('every', 'Show', 'choice', [item('here', 'From this note', !st.every, { every: false }), item('every', 'Everywhere', st.every, { every: true })]), control('turn', 'Inversion', 'choice', pair.map(x => item(x.iv.id + (x.d > 0 ? '-up' : '-down'), up(x.iv.name) + (x.iv.semis ? x.d > 0 ? ' up' : ' down' : ''), x.iv === iv && x.d === dir, { iv: x.iv.id, dir: x.d > 0 ? 'up' : 'down' }, { sub: 'The same two notes, the other way up', off: off(x.iv, x.d) }))), labels(st, true), m, ...(st.ref || st.iv !== 'M3' || st.dir !== 'up' || st.every ? [control('reset', 'Reset', 'choice', [item('reset', 'Reset', false, { ref: null, iv: 'M3', dir: 'up', every: false }, { sub: 'Back to the interval this tab opens with' })], 'Reset')] : [])];
}

export function touch(ctx, s, f) {
  const { state: st, tun } = ctx; if (st.tab === 'compare' || !playable(tun, s, f)) return null; const p = { s, f };
  if (st.measure) return st.measure.length === 1 ? same(st.measure[0], p) ? null : { measure: [st.measure[0], p] } : { measure: [p] }; return here(ctx, st.ref) && same(st.ref, p) ? null : { ref: p };
}
export function ahead(ctx) {
  const { state: st } = ctx, all = bars(ctx), pick = (id, by) => { const c = all.find(b => b.id === id); if (!c) return null; const live = c.items.filter(i => !i.off), i = live.findIndex(x => x.on); return live.length > 1 || i < 0 ? live[mod(i + by, live.length)]?.set : null; }, out = st.tab === 'compare' ? [pick('modes', 1), pick('bright', 1), pick('bright', -1), pick('modes', -1), st.against === 'relative' ? { against: 'parallel' } : { against: 'relative' }, pick('fifths', 1)] : st.measure ? [{ measure: null }] : [pick('iv', 1), pick('iv', -1), pick('turn', 1), pick('every', 1), pick('dir', 1)];
  const seen = new Set(); return out.filter(x => x && !seen.has(JSON.stringify(x)) && seen.add(JSON.stringify(x))).slice(0, 6);
}
