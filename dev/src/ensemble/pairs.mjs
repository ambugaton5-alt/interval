// Idea pairs: the same groove twice, with one musical fact changed. Minor, then Dorian. V7, then its tritone substitute. A hand that hardly moves, then one that jumps.
//
// The second half is not played again. It is the first half's own performance, hit for hit: the same moments, lengths and strengths, on the same recordings.
// Only what the fact is about is moved. So whatever you hear change is the fact, and nothing else. `audit` checks that, and the tests run it on every pair in every key.
//
// A pair is an ordinary song document. Its chart has both halves written out, and `pair` says what is changed. It is played, looped, muted, sped up, moved to another key and exported like any other song:
//
//     const doc = pair('dorian', { tonic: 'E', style: 'ballad' });   // load it like any song
//     player.play({ only: [0, 3] });                                 // just the first half, round and round
//     song.score().pair                                              // what changed, in which bars, and who plays it
import { T, mod, chord, parseKey, spell, guides, scaleFor, low, nameIn, homeName, tone } from './theory.mjs';
import { parse, show, meter } from './chart.mjs'; import { styleOf } from './styles.mjs'; import { compose, timeline } from './ensemble.mjs'; import { built, homeChord, dress } from './modes.mjs'; import { GTR } from './hands.mjs'; import { Performer } from './feel.mjs'; import { tasteOf } from './choices.mjs';

const CALM = { space: .5, variation: 0, energy: .5 }, CHORDS = ['keys', 'keys2', 'gtr', 'gtr2', 'gtrR'], TEAM = ['bass', 'gtr', 'gtr2', 'keys', 'keys2'];
const near = (a, b) => mod(a - b + 6) - 6, real = n => n.m != null && n.art !== 'dead';

/**
 * What can be compared. `kind` says what is moved:
 *   mode   the same steps of another scale on the same home note
 *   chord  other chords under the same rhythm. `a` and `b` are written by step of the scale, so they go into any key: 5:7 is V7, b2:9 is ♭II9, 6m7 is vi7, 5/7 has the seventh step in the bass
 *   hand   the same chords and the same notes, held another way
 *   time   the same notes at other moments
 * `ask` is a question for the listener that doesn't give the answer away. `tell` is what to say afterwards.
 */
export const FACTS = {
  dorian: { title: 'Natural minor, then Dorian', label: ['Natural minor', 'Dorian'], kind: 'mode', from: 'minor', to: 'dorian', style: 'funk', ask: 'Which one has more light in it?', tell: 'One note moved up a half step, the sixth. That is the whole difference between natural minor and Dorian.' },
  harmonic: { title: 'Natural minor, then harmonic minor', label: ['Natural minor', 'Harmonic minor'], kind: 'mode', from: 'minor', to: 'harmonicMinor', style: 'rumba', ask: 'Which one wants to go home more?', tell: 'The seventh came up a half step. Now it leans on home, so the chord that holds it pulls.' },
  phrygian: { title: 'Natural minor, then Phrygian', label: ['Natural minor', 'Phrygian'], kind: 'mode', from: 'minor', to: 'phrygian', style: 'ballad', ask: 'Which one is darker?', tell: 'The second dropped to a half step above home, and it hangs right over your head there.' },
  mixolydian: { title: 'Major, then Mixolydian', label: ['Major', 'Mixolydian'], kind: 'mode', from: 'major', to: 'mixolydian', style: 'rock', ask: 'Which one leans harder on home?', tell: 'The seventh dropped a half step, so it no longer leans up into home.' },
  lydian: { title: 'Major, then Lydian', label: ['Major', 'Lydian'], kind: 'mode', from: 'major', to: 'lydian', style: 'prog70s', ask: 'Which one floats?', tell: 'The fourth came up a half step. It used to lean down on the third, and now it doesn’t.' },
  melodic: { title: 'Dorian, then melodic minor', label: ['Dorian', 'Melodic minor'], kind: 'mode', from: 'dorian', to: 'melodicMinor', style: 'bossa', ask: 'Which one has more pull in it?', tell: 'The seventh came up a half step while the third stayed flat: minor below, major above.' },
  spanish: { title: 'Phrygian, then Phrygian dominant', label: ['Phrygian', 'Phrygian dominant'], kind: 'mode', from: 'phrygian', to: 'phrygianDominant', style: 'rumba', ask: 'Which one do you know from flamenco?', tell: 'The third turned major and the flat second stayed. The wide gap between them is the sound.' },
  lydianDominant: { title: 'Mixolydian, then Lydian dominant', label: ['Mixolydian', 'Lydian dominant'], kind: 'mode', from: 'mixolydian', to: 'lydianDominant', style: 'funk', ask: 'In which one does something stick out?', tell: 'The fourth came up a half step, and the flat seventh stayed.' },

  third: { title: 'A minor home chord, then a major one', label: ['Minor', 'Major'], kind: 'chord', mode: 'minor', a: '1m b7 1m b7', b: '1 b7 1 b7', style: 'rock', ask: 'Which one is darker?', tell: 'One note of the home chord came up a half step: its third. The root and the fifth stayed.' },
  seventh: { title: 'V, then V7', label: ['V', 'V7'], kind: 'chord', mode: 'major', a: '1 5 1 5', b: '1 5:7 1 5:7', style: 'country', ask: 'In which one does the second chord want to move more?', tell: 'V got its seventh. That note sits a half step above the third of home, and falls into it.' },
  held: { title: 'V, then V with its third held back', label: ['V', 'Vsus4'], kind: 'chord', mode: 'major', a: '1 4 5 1', b: '1 4 5sus4 1', style: 'pop', ask: 'In which one is the third bar still waiting?', tell: 'The third of the chord stepped up to the fourth. A chord without its third is neither major nor minor yet.' },
  tritone: { title: 'V7, then its tritone substitute', label: ['V7', '♭II7'], kind: 'chord', mode: 'major', a: '2m9 5:13 1maj9 1maj9', b: '2m9 b2:9 1maj9 1maj9', style: 'swing', ask: 'In which one is the second chord the odd one out?', tell: 'The third and the seventh of both chords are the same two notes, traded. Only the floor under them moved, by three whole steps, so it still goes home.' },
  minorFour: { title: 'IV, then IV turning minor', label: ['IV', 'IV to iv'], kind: 'chord', mode: 'major', a: '1maj7 1maj7 4maj7 4maj7', b: '1maj7 1maj7 4maj7 4m7', style: 'soul68', ask: 'In which one does the light go?', tell: 'The third of the last chord fell a half step. It is borrowed from the minor key on the same home note.' },
  secondary: { title: 'vi, then VI7', label: ['vi', 'VI7'], kind: 'chord', mode: 'major', a: '1maj7 6m7 2m7 5:7', b: '1maj7 6:7 2m7 5:7', style: 'swing', ask: 'In which one does the second bar need the third?', tell: 'One note went up a half step and became the leading note of the next chord.' },
  inversion: { title: 'Roots in the bass, then a bass that steps down', label: ['Root in the bass', 'Third in the bass'], kind: 'chord', mode: 'major', a: '1 5 6m 4', b: '1 5/7 6m 4', style: 'pop', ask: 'In which one is the bass a tune?', tell: 'The second chord has its third in the bass, so the bass walks down by step where it used to jump.' },

  leading: { title: 'A hand that hardly moves, then one that jumps', label: ['Nearest notes', 'Same shape'], kind: 'hand', mode: 'major', a: '1maj7 6m7 2m7 5:7', style: 'ballad', only: ['drums', 'bass', 'keys'], ask: 'In which one is the piano one line, and in which is it four blocks?', tell: 'The chords and their notes are the same. In one, each finger goes to the nearest note of the next chord. In the other the whole hand moves with the root.' },
  shapes: { title: 'The nearest shape on the neck, then one shape slid around', label: ['Nearest shape', 'One shape'], kind: 'hand', mode: 'major', a: '1 6m 4 5', style: 'motown', only: ['drums', 'bass', 'gtr'], ask: 'In which one does the guitar sound like one player who planned it?', tell: 'The chords and their notes are the same. In one, the fingers go to the nearest notes of the next chord. In the other they keep their shape and slide.' },

  swing: { title: 'Straight, then swung', label: ['Straight', 'Swung'], kind: 'time', how: 'swing', mode: 'mixolydian', a: '1:7 4:7 1:7 4:7', style: 'rock', ask: 'Which one leans?', tell: 'Every second eighth note came later. Nothing else moved.' },
  half: { title: 'Backbeat on two and four, then on three', label: ['Two and four', 'Three'], kind: 'time', how: 'half', mode: 'minor', a: '1m b7 b6 b7', style: 'grunge', ask: 'Which one feels slower?', tell: 'The speed is the same. The snare falls half as often, so your body counts half as fast.' },
  push: { title: 'Chords on the bar line, then an eighth early', label: ['On the line', 'An eighth early'], kind: 'time', how: 'push', mode: 'mixolydian', a: '1 b7 4 1', style: 'rock', ask: 'Which one is in more of a hurry?', tell: 'The band changes chord an eighth note before the bar line. The cymbals stayed where they were.' },
  behind: { title: 'A snare on the beat, then a little behind it', label: ['On the beat', 'Behind it'], kind: 'time', how: 'behind', mode: 'dorian', a: '1m7 4:7 1m7 4:7', style: 'funk', ask: 'Which one sits back in its chair?', tell: 'Only the snare moved: it lands about a thirtieth of a second late.' },
  ghosts: { title: 'With ghost notes, then without', label: ['Ghost notes', 'No ghost notes'], kind: 'time', how: 'ghosts', mode: 'dorian', a: '1m7 4:7 1m7 4:7', style: 'funk', ask: 'Which one bubbles?', tell: 'The drummer’s quiet notes between the backbeats went away. Every loud one stayed.' },
  short: { title: 'Four beats, then three and a half', label: ['4/4', '7/8'], kind: 'time', how: 'short', mode: 'minor', a: '1m b6 1m b7', style: 'lowriff', ask: 'In which one does the riff trip over its own end?', tell: 'The same riff with its last eighth note cut off. Count to seven and it stops tripping.' },
};

// ─── Making one ─────────────────────────────────────────────────────────────
/** A road written by step of the scale, or as plain chords between bar lines, in the key it is wanted in. */
function written(road, K) {
  if (Array.isArray(road)) return road; if (road.includes('|')) return parse(road, { key: K }).bars.map(b => show({ bars: [b], m: b.m }).replace(/^\| | \|$/g, '').trim());
  const at = (acc, d) => spell(K.l + d - 1, K.pc + [0, 2, 4, 5, 7, 9, 11][d - 1] + (acc === 'b' ? -1 : acc === '#' ? 1 : 0));
  return road.split(' ').map(x => { const m = /^([b#]?)([1-7]):?([^/]*)(?:\/([b#]?)([1-7]))?$/.exec(x); if (!m) throw Error('I can’t read “' + x + '” as a step of the scale.'); return at(m[1], +m[2]) + m[3] + (m[5] ? '/' + at(m[4], +m[5]) : ''); });
}
/** Where two scales on one home note differ, and a chord that has that note as its third, because the ear hears a third first. */
function turnsOn(A, B, rich) {
  const D = A.scale.map((s, k) => k).filter(k => A.scale[k].pc !== B.scale[k].pc); if (!D.length) throw Error(`${A.name} and ${B.name} are the same notes.`); if (D.length > 1) throw Error(`${A.name} and ${B.name} differ in ${D.length} notes, so that would be more than one fact.`);
  const i = D[0], plain = x => x && !['dim', 'hdim', 'aug'].includes(x.c.kind) && !/#5/.test(x.sym); for (const up of [2, 0, 4]) { const d = mod(i - up, 7) + 1, a = built(A, d, rich), b = built(B, d, rich); if (d !== 1 && plain(a) && plain(b)) return { i, d, a: a.sym, b: b.sym }; }
  return { i, d: 1, a: homeChord(A, rich), b: homeChord(B, rich) };
}
/**
 * A pair, ready to load and play. `what` is the name of a fact, or a fact of your own in the same shape. Everything else is optional: { tonic, style, bpm, seed, meter, controls }.
 * A fact of your own can have plain chords: pair({ kind: 'chord', key: 'G major', a: '| G | Em |', b: '| G | E7 |', label: ['Em', 'E7'] }).
 */
export function pair(what, { tonic = null, style = null, bpm = null, seed = 1, meter: sig = null, controls = {}, ...more } = {}) {
  const F = typeof what === 'string' ? FACTS[what] : what; if (!F) throw Error(`There is no pair called “${what}”. There is ${Object.keys(FACTS).join(', ')}.`); const st = styleOf(style || F.style || 'pop'), rich = Math.min(1, dress(st.id)); let a, b, key, second, point = null;
  const own = F.key ? parseKey(F.key) : null, mode = F.from || F.mode || own?.mode || 'major', dark = ['minor', 'dorian', 'phrygian', 'harmonicMinor', 'melodicMinor'].includes(mode), A = own && !tonic ? own : parseKey(`${homeName(parseKey(tonic || (dark ? 'D' : 'C')).pc, mode)} ${mode}`); key = second = A.name;
  if (F.kind === 'mode') { const B = parseKey(spell(A.l, A.pc) + ' ' + F.to), x = turnsOn(A, B, rich), h = homeChord(A, rich), same = chord(h).tones.every(t => B.scale.some(s => s.pc === t.pc)), j = same ? h : homeChord(B, rich); second = B.name; point = [A.scale[x.i].pc, B.scale[x.i].pc]; a = x.d === 1 ? [h, h, h, h] : [h, x.a, h, x.a]; b = x.d === 1 ? [x.b, x.b, x.b, x.b] : [j, x.b, j, x.b]; }
  else { a = written(F.a, A); b = F.b ? written(F.b, A) : a.slice(); if (a.length !== b.length) throw Error('Both halves of a pair need the same number of bars.'); }
  const M = sig || st.meter || '4/4', short = F.how === 'short' ? (({ n, d }) => d === 4 ? `(${n * 2 - 1}/8) ` : `(${n - 1}/${d}) `)(meter(M)) : '', half = (L, first = '') => L.map((s, i) => '| ' + (i ? '' : first) + s + ' ').join('') + '|', [one, two] = F.label || ['First', 'Then'];
  return { v: 1, title: F.title || `${one}, then ${two}`, style: st.id, key, meter: M, bpm: bpm || Math.min(st.bpm, 126), seed, text: `[${one}] ${half(a)} [${two}] ${half(b, short)}`, loop: true, ending: false, tune: false, stay: F.kind === 'mode', soloist: null, controls: { ...CALM, ...controls }, ...(F.only ? { cast: Object.fromEntries(TEAM.map(w => [w, F.only.includes(w)])) } : {}), ...more, pair: { id: typeof what === 'string' ? what : F.id || null, kind: F.kind || 'chord', how: F.how || null, key: second, point, label: [one, two], ask: F.ask || null, tell: F.tell || null } };
}

// ─── Playing one ────────────────────────────────────────────────────────────
/** What the band is asked to play: the first half, by itself. The people it learned from play scales and time. Other chords under the same riff, and the same chords in another hand, are still the old band's. */
export function firstHalf(doc, chart, options) {
  const P = doc.pair, bars = chart.bars, n = bars.length / 2, text = show({ ...chart, bars: bars.slice(0, n) }).replace(/^\[[^\]]*\] /, ''); return { ...options, chart: parse(text, { key: chart.key, meter: bars[0].m.sig, group: doc.group, bpm: chart.bpm }), form: ['state'], blocks: null, loop: true, ending: false, melody: null, tune: false, point: P.point || null, insert: null, first: null, ...(['mode', 'time'].includes(P.kind) ? {} : { taste: { ...tasteOf(options.taste, typeof options.style === 'string' ? options.style : options.style?.id), people: false } }) };
}
/** The whole performance: the first half as the band plays it, then the same performance with the fact changed. */
export function pairScore(doc, chart, options) {
  const P = doc.pair, bars = chart.bars, n = bars.length / 2; if (!Number.isInteger(n) || !n) throw Error('An idea pair needs two halves with the same number of bars.'); const len = bars[n].at; if (P.how !== 'short' && bars.slice(0, n).some((b, i) => b.len !== bars[n + i].len)) throw Error('The two halves of an idea pair have to be counted the same way.');
  const KA = chart.key, KB = P.key ? parseKey(P.key) : KA, whole = compose(firstHalf(doc, chart, options)), style = whole.styleObj;
  const secs = [0, 1].map(i => ({ role: 'state', label: P.label?.[i] || (i ? 'Then' : 'First'), e: whole.sections[0].e, you: 0, i, bars: Array.from({ length: n }, (_, k) => k + i * n), half: i })), tl = timeline({ ...chart }, secs, { loop: true, ending: false }), at = t => tl.at(Math.max(0, Math.min(tl.len - 1, t)));
  const there = t => { const b = bars.findLast((b, i) => i < n && b.at <= t), c = bars[b.i + n]; return t - b.at < c.len ? c.at + t - b.at : null; };
  // Each hit is given a take, so that both halves strike the same recordings. The guitar's double has takes of its own.
  const count = new Map(), take = (w, x) => { const k = w.replace(/R$/, '') + ':' + (x.m ?? x.lane), c = count.get(w + k) || 0; count.set(w + k, c + 1); return w === 'gtrR' ? 2 * c + 1 : w === 'gtr' ? 2 * c : c; }, first = Object.fromEntries(Object.entries(whole.tracks).map(([w, L]) => [w, L.filter(x => x.t < len).sort((p, q) => p.t - q.t || (p.m || 0) - (q.m || 0)).map(x => ({ ...x, sec: 0, d: w === 'drums' ? x.d : Math.min(x.d, len - x.t), take: take(w, x) }))]));
  const x = { KA, KB, at, len, total: tl.len, n, bars, style, how: P.how, bpm: whole.bpm }, move = { mode: steps, hand: held, time: moments, chord: others }[P.kind] || others, tracks = {}, moved = [];
  for (const [w, L] of Object.entries(first)) {
    const twin = L.map(q => { const t = there(q.t); return t == null ? null : { ...q, t, sec: 1, of: q, ...(q.hit != null ? { hit: there(q.hit) ?? t } : {}) }; }).filter(Boolean), out = w === 'drums' && P.kind !== 'time' ? twin : move(w, twin, x); tracks[w] = [...L, ...out];
    for (const q of out) if (q.m != null && q.m !== q.of.m && !(w === 'gtrR' && first.gtr?.some(z => z.t === q.of.t && z.m === q.of.m))) moved.push({ who: w, bar: bars.findLast(b => b.at <= q.of.t).i, t: q.of.t, was: nameIn(at(q.of.t).c, KA, q.of.m), now: nameIn(at(q.t).c, KB, q.m), from: q.of.m, to: q.m });
  }
  return { ...whole, chart, sections: secs, tl, tracks, len: tl.len, loop: true, ledger: whole.ledger.filter(l => (l.bar ?? 0) < n && (l.sec ?? 0) === 0), said: [], pair: { ...P, n, halves: secs.map((s, i) => ({ label: s.label, from: i * n, n, at: i ? len : 0, len: i ? tl.len - len : len, key: (i ? KB : KA).name, chords: s.bars.map(k => bars[k].chords.map(c => c.sym).join(' ')) })), moved, ...summary(moved, P, bars, n), ...(P.kind === 'hand' ? { travel: [0, 1].map(i => travel(tracks, x, i)) } : {}) } };
}
/** What changed, said once each: the note it was, the note it is, who plays it and in which bars. */
function summary(moved, P, bars, n) {
  const by = new Map(); for (const m of moved) { const k = m.was + '>' + m.now, x = by.get(k) || by.set(k, { was: m.was, now: m.now, who: new Set(), bars: new Set(), hits: 0 }).get(k); x.who.add(m.who); x.bars.add(m.bar + 1); x.hits++; }
  const syms = b => b.chords.map(c => c.sym).join(' '), pretty = s => s.replace(/([A-G])#/g, '$1♯').replace(/([A-G])b/g, '$1♭').replace(/b(?=\d)/g, '♭').replace(/#(?=\d)/g, '♯'), changed = [...by.values()].map(x => ({ ...x, who: [...x.who], bars: [...x.bars].sort((a, b) => a - b) })).sort((a, b) => b.hits - a.hits);
  const chords = [...new Set(bars.slice(0, n).map((b, i) => syms(b) === syms(bars[i + n]) ? null : `${syms(b)} becomes ${syms(bars[i + n])}`).filter(Boolean))].map(pretty);
  return { changed, chords, words: P.kind === 'mode' && changed.length === 1 ? `${changed[0].was} becomes ${changed[0].now}, so ${chords.join(' and ')}.` : chords.length ? chords.join('. ') + '.' : '' };
}

// ─── What moves ─────────────────────────────────────────────────────────────
/** On the neck, a note a fret or two away stays on its string. When the string runs out it goes to the nearest place that has it. */
function refret(n, m, tune = 0) {
  if (n.s == null || m === n.m) return { ...n, m }; const f = n.f + (m - n.m); if (f >= 0 && f <= 19) return { ...n, m, f }; let b = null;
  for (let s = 0; s < 6; s++) { const g = m - GTR[s] - tune, v = Math.abs(g - n.f) + Math.abs(s - n.s); if (g >= 0 && g <= 19 && (!b || v < b.v)) b = { v, s, f: g }; } return b ? { ...n, m, s: b.s, f: b.f } : { ...n, m };
}
const bare = n => { const { deg, ...x } = n; void deg; return x; }, number = d => +/\d+$/.exec(d)[0] % 7;
/** Another scale on the same home note: each note goes to the same step of the other one. One step differs, so one note moves. */
function steps(w, ns, { KA, KB, style }) { const by = new Map(KA.scale.map((s, i) => [s.pc, near(KB.scale[i].pc, s.pc)])); return ns.map(n => n.m != null && by.get(mod(n.m)) ? refret(bare(n), n.m + by.get(mod(n.m)), style.tune) : n); }
/** The stretches of one part that sit under one chord, with the chord that was there in the first half. */
function* spans(ns, { at }) { let i = 0; while (i < ns.length) { const g = at(ns[i].t), was = at(ns[i].of.t), from = i; while (i < ns.length && at(ns[i].t) === g && at(ns[i].of.t) === was) i++; yield { L: ns.slice(from, i), g, was, c: g.c, a: was.c }; } }
/** Another chord under the same hits. The bass keeps its job, note by note: root for root, fifth for fifth, and what led into a chord leads into the new one. The chords keep every note the two have in common and move the rest as little as they can. */
function others(w, ns, x) {
  const out = [], tune = x.style.tune || 0; for (const { L, c, a } of spans(ns, x)) {
    if (c.sym === a.sym || c.nc || a.nc) { out.push(...L); continue; } if (w === 'bass') { out.push(...floor(L, a, c, x, ns.find(q => q.t > L.at(-1).t && real(q)) || ns.find(real))); continue; }
    const map = nearest([...new Set(L.filter(real).map(n => n.m))].sort((p, q) => p - q), a, c, x.KB); out.push(...L.map(n => n.m != null && map.has(n.m) ? refret(bare(n), map.get(n.m), tune) : n));
  }
  if (w === 'bass') for (let i = 0; i < out.length; i++) { const n = out[i], q = out.slice(i + 1).find(real); if (!q || !real(n) || n.m !== n.of.m || q.m === q.of.m || Math.abs(n.m - q.of.m) > 2 || q.t - n.t > 2 * T || x.at(n.t).c.pcs.has(mod(n.m))) continue; out[i] = { ...bare(n), m: q.m + n.m - q.of.m }; }
  return out;
}
function floor(L, a, c, x, next) {
  const [lo, hi] = x.style.bass.range, N = L.filter(real), fits = d => N.every(n => n.m + d >= lo && n.m + d <= hi); let d = near(low(c), low(a)); if (!fits(d) && fits(d > 0 ? d - 12 : d + 12)) d += d > 0 ? -12 : 12;
  const to = (pc, m) => { let b = null; for (let q = lo; q <= hi; q++) if (mod(q) === mod(pc) && (b == null || Math.abs(q - m) < Math.abs(b - m))) b = q; return b ?? m; }, S = scaleFor(c, x.KB).map(s => s.pc), end = x.at(L[0].t).end, was = x.at(L[0].of.t).end, then = x.at(end >= x.total ? 0 : end).c, same = !then.nc && then.sym === x.at(was >= x.len ? 0 : was).c.sym;
  return L.map(n => {
    if (n.m == null) return n; const pc = mod(n.m); if (pc === low(a)) return { ...bare(n), m: to(low(c), n.m + d) };
    if (same && n === N.at(-1) && end - n.t <= 2 * T + 20 && Math.abs(near(n.m, low(then))) <= 2) { // it led into the next chord, and the next chord is the same one
      if (!a.pcs.has(pc)) return n; const p = c.tones.map(q => q.pc).filter(q => q !== low(then) && Math.abs(near(q, low(then))) <= 2).sort((p, q) => Math.abs(near(p, low(then))) - Math.abs(near(q, low(then))))[0], q = next && Math.abs(next.m - n.m) <= 2 ? next.m : n.m; if (p != null) return { ...bare(n), m: to(p, q) };
    }
    const t = a.tones.find(q => q.pc === pc), u = t && c.tones.find(q => number(q.deg) === number(t.deg)); if (u) return { ...bare(n), m: to(u.pc, a.root === c.root ? n.m : n.m + d) }; return a.root === c.root ? n : { ...bare(n), m: to(S.slice().sort((p, q) => Math.abs(near(p, pc + d)) - Math.abs(near(q, pc + d)))[0], n.m + d) };
  });
}
/** For each note of one chord shape, the note of the next chord it goes to. The order is kept, nothing is doubled that needn't be, and the third and seventh have to be there. */
function nearest(U, a, c, K) {
  const color = scaleFor(c, K).filter(s => [2, 9].includes(mod(s.pc - c.root)) && !c.pcs.has(mod(s.pc - 1))).map(s => s.pc), had = U.some(m => { const d = a.tones.find(t => t.pc === mod(m))?.deg; return !d || /9|13|11/.test(d); }), ok = new Set([...c.pcs, ...(had ? color : [])]), need = c.tones.length < 4 ? c.tones.map(t => t.pc) : guides(c).map(d => tone(c, d)?.pc).filter(p => p != null), opts = U.map(m => [0, 1, -1, 2, -2, 3, -3, 4, -4].map(d => m + d).filter(q => ok.has(mod(q)))); let best = null;
  const go = (i, V, v) => { if (best && v >= best.v) return; if (i === U.length) { const miss = need.filter(p => !V.some(q => mod(q) === p)).length, seen = new Set(V.map(q => mod(q))).size, w = v + miss * 5 + (Math.min(U.length, ok.size) - seen) * .8; if (!best || w < best.v) best = { v: w, V }; return; } for (const q of opts[i].length ? opts[i] : [U[i]]) if (!V.length || q > V.at(-1)) go(i + 1, [...V, q], v + Math.abs(q - U[i]) * (Math.abs(q - U[i]) > 2 ? 1.4 : 1) + (mod(q) === c.root && c.tones.length > 3 ? .3 : 0)); }; go(0, [], 0);
  return new Map(U.map((m, i) => [m, best ? best.V[i] : m]));
}
/** The notes a chord player holds in the hand that this is about: a pianist's right hand, all of a guitarist's shape. */
const inHand = n => real(n) && n.hand !== 'L', shape = L => [...new Set(L.filter(inHand).map(n => n.m))].sort((p, q) => p - q);
/** The same notes of each chord, in the shape the first chord was held in, so the whole hand goes with the root. */
function held(w, ns, x) {
  if (!CHORDS.includes(w)) return ns; const S = [...spans(ns, x)].map(s => ({ ...s, U: shape(s.L) })), one = S.find(s => s.U.length); if (!one) return ns; const tune = x.style.tune || 0, steps = (U, c) => U.map(m => { const pcs = [...new Set(U.map(m => mod(m - c.root)))].sort((p, q) => p - q); return pcs.indexOf(mod(m - c.root)); }), order = steps(one.U, one.c);
  const strings = w.startsWith('gtr') ? one.U.map(m => one.L.find(n => n.m === m)?.s) : null, fits = V => strings ? V.every((m, i) => strings[i] == null || m - GTR[strings[i]] - tune >= 0 && m - GTR[strings[i]] - tune <= 17) : Math.abs(V[0] - one.U[0]) <= 9; let was = one.U[0];
  return S.flatMap(s => {
    if (!s.U.length || s === one) return s.L; const pcs = [...new Set(s.U.map(m => mod(m - s.c.root)))].sort((p, q) => p - q), k = pcs.length, plan = s.U.map((_, i) => (order[i] ?? i) % k), way = new Set(plan).size === k ? plan : s.U.map((_, i) => (order[0] + i) % k), stack = from => { const V = []; for (let i = 0; i < s.U.length; i++) { const pc = mod(pcs[way[i]] + s.c.root); let m = i ? V[i - 1] + 1 : from; while (mod(m) !== pc) m++; V.push(m); } return V; };
    const base = stack(was), V = [base.map(m => m - 12), base, base.map(m => m + 12)].filter(fits).sort((p, q) => Math.abs(p[0] - was) - Math.abs(q[0] - was))[0] || base, map = new Map(s.U.map((m, i) => [m, i])); was = V[0];
    return s.L.map(n => { if (!inHand(n) && n.art !== 'dead' || !map.has(n.m)) return n; const i = map.get(n.m), m = V[i], str = strings?.[i]; return str != null && m - GTR[str] - tune >= 0 && m - GTR[str] - tune <= 19 ? { ...n, m, s: str, f: m - GTR[str] - tune } : refret(n, m, tune); });
  });
}
/** How far the fingers go in one half, from chord to chord, in half steps. */
function travel(tracks, x, i) { let sum = 0; for (const w of CHORDS) { if (w === 'gtrR') continue; const S = [...spans((tracks[w] || []).filter(n => (n.t >= x.len) === !!i).map(n => ({ ...n, of: n.of || n })), x)].map(s => shape(s.L)).filter(U => U.length); S.forEach((U, k) => { const V = S[k + 1]; if (V) for (let j = 0; j < Math.min(U.length, V.length); j++) sum += Math.abs(V[j] - U[j]); }); } return sum; }
/** The same notes at other moments. `late` and `longer` are in ticks; the beat a note was written on stays the same. */
function moments(w, ns, { how, at, bars, n, bpm }) {
  const bar = t => bars.findLast(b => b.at <= t), snare = x => w === 'drums' && 'SX'.includes(x.lane), swung = b => b <= .5 ? b * 4 / 3 : 2 / 3 + (b - .5) * 2 / 3;
  if (how === 'swing') return ns.map(x => { const b = mod(x.t, T) / T, late = (swung(b) - b) * T, e = mod(x.t + x.d, T) / T; return { ...x, late, longer: (swung(e) - e) * T - late }; });
  if (how === 'half') return w !== 'drums' ? ns : ns.flatMap(x => { const k = (x.t - bar(x.t).at) / T; if (snare(x) && x.v >= .5) return k === 1 ? [{ ...x, t: x.t + T }] : k === 3 ? [] : [x]; return x.lane === 'K' && k === 2 ? [] : [x]; });
  if (how === 'behind') return ns.map(x => snare(x) && x.v >= .5 ? { ...x, late: .03 * bpm / 60 * T } : x);
  if (how === 'ghosts') return ns.filter(x => !(snare(x) && x.v < .42));
  if (how === 'push') {
    const early = x => { const B = bar(x.t); return x.t - B.at < 30 && B.i !== n && at(B.at).c.sym !== at(B.at - 1).c.sym && (w !== 'drums' || x.lane === 'K'); }, L = ns.map(x => early(x) ? { ...x, late: -T / 2, longer: T / 2, early: 1 } : x); if (w === 'drums') return L;
    return L.map(x => { const q = !x.early && L.find(y => y.early && y.t > x.t && y.t - T / 2 < x.t + x.d); return q ? { ...x, longer: q.t - T / 2 - x.t - x.d } : x; }).filter(x => x.d + (x.longer || 0) > 40);
  }
  if (how === 'short') return ns.map(x => { const B = bar(x.t), over = x.t + x.d - B.at - B.len; return w !== 'drums' && over > 0 && x.of.t + x.of.d <= bars[B.i - n].at + bars[B.i - n].len + 1 ? { ...x, longer: -over } : x; });
  return ns;
}

// ─── Is it really one fact? ─────────────────────────────────────────────────
/** Every hit of the second half against the hit it came from, as they will be sounded. `other` has to be empty. */
export function audit(score) {
  const P = new Performer(score), r = { hits: 0, same: 0, pitch: 0, time: 0, gone: 0, other: [] }, kind = score.pair.kind, half = Math.round(score.pair.halves[1].at / T * 60 / score.bpm * 48000); P.hear(score.tracks.drums);
  for (const [w, L] of Object.entries(score.tracks)) {
    const A = L.filter(n => !n.of), B = L.filter(n => n.of); r.hits += A.length; r.gone += A.length - B.length;
    for (const n of B) {
      const a = P.note(w, n.of), b = P.note(w, n), was = { ch: w, t: n.t }; if (a.v !== b.v || a.art !== b.art || a.take !== b.take || a.leg !== b.leg) { r.other.push({ ...was, what: 'another strength or touch' }); continue; }
      const moved = Math.abs(b.f - a.f - half) > 2 || Math.abs(b.d - a.d) > 2; if (moved && kind !== 'time') { r.other.push({ ...was, what: 'another moment or length' }); continue; } if (a.m !== b.m && (kind === 'time' || w === 'drums')) { r.other.push({ ...was, what: 'another note' }); continue; } if (moved) r.time++; else if (a.m !== b.m) r.pitch++; else r.same++;
    }
  }
  if (r.gone && kind !== 'time') r.other.push({ what: 'hits that went missing', n: r.gone }); return r;
}
/** Can this style show this fact at all? A style without a piano has no pianist's hand to look at, and a drummer who plays no ghost notes has none to leave out. */
export function suits(what, style, drummers = null) {
  const doc = pair(what, { style }), chart = parse(doc.text, { key: doc.key, meter: doc.meter, bpm: doc.bpm }), a = audit(pairScore(doc, chart, { chart, style: doc.style, controls: doc.controls, cast: doc.cast || null, seed: 1, drummers })); return a.pitch + a.time + a.gone > 0;
}
