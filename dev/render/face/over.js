// Something to play over, made from the scale on the neck. Pure: it knows songs, chords and styles, and nothing about the page or the sound.
// A track is a song whose chords came from a scale. Its document is the new band's own (dev/src/ensemble/song.mjs), so whatever the band can do with a song it can do with this.
import { progressions, ABOUT, numeral as romanOf, nextMode, usedBy } from '../../src/ensemble/modes.mjs'; import { Song } from '../../src/ensemble/song.mjs'; import { FAMILY } from '../../src/ensemble/styles.mjs'; import { chord as readChord, parseKey, homeName } from '../../src/ensemble/theory.mjs'; import { parse as chartOf, countedBeats } from '../../src/ensemble/chart.mjs'; import { ALIAS } from '../../src/ensemble/more.mjs'; import * as songs from './songs.js';

/** This page's scales, and the seven notes the band plays from under each. Five and six notes sit on the scale they come out of. */
export const MODE = { major: 'major', minor: 'minor', dorian: 'dorian', phrygian: 'phrygian', lydian: 'lydian', mixolydian: 'mixolydian', locrian: 'locrian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDominant', lydianDominant: 'lydianDominant', mixolydianFlat6: 'mixolydianb6', majorPentatonic: 'major', minorPentatonic: 'minor', blues: 'mixolydian' };
const PAGE = Object.fromEntries(Object.entries(MODE).filter(([k]) => !/entatonic|blues/.test(k)).map(([k, v]) => [v, k]));
/** The notes that make a mode itself, counted up from home: the sixth in Dorian, the flat second in Phrygian. Major, minor and the short scales have none to point at. */
export const own = scale => /^(major|minor|blues)$|entatonic/.test(scale) ? [] : ABOUT[MODE[scale]]?.own ?? [];
export const can = scale => !!MODE[scale], pageScale = mode => PAGE[mode] ?? 'major';
/** Every style has one place in the list and keeps it. */
export const SHELF = [['Metal', ['lowriff', 'metal', 'gallop', 'thrash', 'powermetal', 'doom', 'stoner', 'djent', 'thall', 'death', 'blackmetal', 'hardcore']], ['Rock', ['rock', 'grunge', 'indie', 'punk', 'prog70s', 'prog', 'math58']], ['Pop', ['pop', 'ballad', 'citypop', 'synthpop', 'electropop']], ['Blues and soul', ['shuffle', 'slowblues', 'funk', 'afrobeat', 'motown', 'soul68', 'neosoul', 'gospel']], ['Jazz', ['swing', 'jazzwaltz', 'bossa', 'samba']], ['Folk and country', ['folk', 'country', 'twostep', 'bluegrass', 'celtic']], ['Latin and Caribbean', ['reggae', 'ska', 'salsa', 'cumbia', 'rumba', 'dembow']], ['Beats', ['hiphop', 'lofi', 'gfunk', 'trap', 'disco', 'italo', 'house', 'acid', 'trance', 'synthwave', 'dreamwave', 'chiptune']]];
/** The short name, for a list under its own heading. */
export const styleBrief = id => ({ lowriff: 'Prog metal', twostep: 'Two-step', grunge: 'Alternative' })[id] ?? styleName(id);
export const styleName = id => FAMILY[id].name;
export const styleWords = id => styleName(id).replace(/^(\w)(?=[a-z])/, (m, c) => /^(Latin|Texas|Afrobeat|Motown|Celtic|Americana|Italo)/.test(styleName(id)) ? c : c.toLowerCase());
/** What to hear a scale through the first time, before you have a favorite. */
export const FIRST = { major: 'pop', minor: 'rock', dorian: 'funk', phrygian: 'lowriff', lydian: 'prog70s', mixolydian: 'rock', locrian: 'metal', harmonicMinor: 'gallop', melodicMinor: 'swing', phrygianDominant: 'metal', lydianDominant: 'swing', mixolydianFlat6: 'prog70s', majorPentatonic: 'country', minorPentatonic: 'rock', blues: 'shuffle' };
export const RICH = [[null, 'As the style has it'], [0, 'Plain'], [1, 'Sevenths'], [2, 'Ninths and beyond']];
export const MOVES = [['one', 'Stay on one'], ['two', 'Two chords'], ['more', 'Three or four'], ['song', 'Eight bars']];

const plain = t => String(t).replace(/♯/g, '#').replace(/♭/g, 'b').replace(/^([A-G])s$/, '$1#'), pretty = s => String(s ?? '').replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b(?=\d)/g, '♭');
const keyName = (tonic, scale) => `${homeName(parseKey(plain(tonic)).pc, MODE[scale])} ${MODE[scale]}`, START = { v: 1, soloist: null, quiet: {}, fader: {}, sound: {}, locks: {}, cast: {}, direct: {}, level: {}, loop: true, ending: false, tune: false, stay: true, seconds: 180, controls: { space: .7, variation: .4, energy: .5 } };
/** The blues is a form of its own: every chord a seventh, and the same few ways round. Written in steps above home, a word a bar. */
const RUB = 'Every chord is a seventh, so the blues scale rubs against all of them. That rub is the sound.', DARK = 'The chords are minor here, so the scale sits inside them, and only the flat fifth rubs.', BLUES = [
  ['one', 'I', RUB], ['one', 'i', DARK], ['two', 'I I IV IV', RUB, 'two bars each'], ['two', 'I IV I IV', RUB, 'a bar each'], ['two', 'i i iv iv', DARK, 'two bars each'], ['more', 'I IV V IV', RUB], ['more', 'I I IV V', RUB], ['more', 'i iv v i', DARK],
  ['song', 'I V IV IV I V I V', 'Eight bars, and the V comes straight away. ' + RUB], ['song', 'I I IV IV I V I I', 'Eight bars with room to talk. ' + RUB],
  ['blues', 'I IV I I IV IV I I V IV I V', 'The quick change: the IV comes in bar two. ' + RUB, 'quick change'], ['blues', 'I I I I IV IV I I V IV I I', 'Four bars on home before anything moves. ' + RUB, 'slow change'], ['blues', 'i i i i iv iv i i bVI V i V', 'Minor blues. The ♭VI leans down on the V, and that is the whole drama.', 'minor'], ['blues', 'I IV I I IV IV I VI ii V I V', 'The jazz way home, round through VI, ii and V. ' + RUB, 'jazz changes']];
const STEP = { i: 0, ii: 2, iv: 5, v: 7, vi: 9, bvi: 8 }, LETTER = { i: 0, ii: 1, iv: 3, v: 4, vi: 5, bvi: 5 }, NAT = [0, 2, 4, 5, 7, 9, 11];
/** The root of a numeral, spelled from its home: the V of F# is C#, never Db, and the flat six of C is Ab. */
const rootOf = (name, w) => { const h = parseKey(name).pc, base = 'CDEFGAB'.indexOf(name[0]), k = w.toLowerCase(), l = (base + LETTER[k]) % 7, a = ((h + STEP[k] - NAT[l]) % 12 + 18) % 12 - 6; return 'CDEFGAB'[l] + (a > 0 ? '#'.repeat(a) : 'b'.repeat(-a)); };
function blue(home, style, rich) { const st = FAMILY[style], pc = parseKey(home).pc; return BLUES.map(([moving, road, why, pace], i) => { const W = road.split(' '), minor = W[0] === 'i', say = w => rootOf(homeName(pc, minor ? 'minor' : 'mixolydian'), w) + (w === 'bVI' ? '7' : w === w.toLowerCase() ? rich === 0 ? 'm' : 'm7' : rich === 2 ? '9' : '7'), all = moving === 'one' ? [W[0], W[0], W[0], W[0]] : W; return { style, key: `${homeName(pc, minor ? 'minor' : 'mixolydian')} ${minor ? 'minor' : 'mixolydian'}`, bpm: st.bpm, meter: st.meter || '4/4', seed: i + 1, text: '| ' + all.map(say).join(' | ') + ' |', road: W, moving, why: rich === 0 && !minor && W.includes('ii') ? why.replace('Every chord is a seventh', 'Every chord but the ii is a seventh') : why, pace, ...(i === 10 ? { first: true } : {}) }; }); }
/** The ideas on offer: a column for each amount of movement, best first. turn asks for others. */
const kept = new Map(); export function roads(tonic, scale, style, { rich = null, turn = 1 } = {}) {
  const id = [tonic, scale, style, rich, turn].join(); if (kept.has(id)) return kept.get(id); const key = keyName(tonic, scale), home = key.split(' ')[0], seed = (turn - 1) * 11 + 1, of = (moving, count) => progressions(key, { style, moving, bars: moving === 'song' ? 8 : 4, rich, seed, count }), kinds = p => new Set(p.road).size, more = of('more', 6); if (more[0]) more[0].first = true;
  if (scale === 'blues') { const L = blue(home, style, rich), B = [['blues', 'Twelve bars'], ...MOVES].map(([moving, name]) => ({ moving, name, items: L.filter(p => p.moving === moving) })); kept.set(id, B); return B; }
  const items = { one: of('one', 2), two: [...of('two', 2).map(p => ({ ...p, pace: 'two bars each' })), ...more.filter(p => kinds(p) === 2 && p.road[0] !== p.road[1]).slice(0, 2).map(p => ({ ...p, pace: 'a bar each' }))], more: more.filter(p => kinds(p) > 2).slice(0, 4), song: of('song', 3) }, out = MOVES.map(([moving, name]) => ({ moving, name, items: items[moving] })); 
  for (const c of out) for (const x of c.items) x.moving = c.moving; const seen = new Set(); for (const c of out) c.items = c.items.filter(p => { const k = p.text.replace(/\[\w\] /g, ''); return !seen.has(k) && seen.add(k); }); if (kept.size > 80) kept.clear(); kept.set(id, out); return out;
}
export const best = (tonic, scale, style, o) => { const L = roads(tonic, scale, style, o).flatMap(c => c.items); return L.find(p => p.first) ?? L[0]; };
/** One row of chords said once, for a list: "Dm7, G7". */
export const brief = p => { const B = chartOf(p.text, { key: p.key, meter: p.meter }).bars.map(b => b.chords.map(c => pretty(c.sym)).join(' ')), once = B.filter((x, i) => x !== B[i - 1]); while (once.length > 1 && once.at(-1) === once[0]) once.pop(); const half = once.length / 2; return (half >= 1 && once.slice(0, half).join() === once.slice(half).join() ? once.slice(0, half) : once).join(', '); };
/** Why this road, and whether anyone really uses it. */
export const say = p => [p.why, usedBy(p.used) ? usedBy(p.used) + '.' : ''].filter(Boolean).join(' ');

const words = p => ({ why: p.why || '', used: p.used ? usedBy(p.used) : '', road: p.road || null, moving: p.moving || null, mode: parseKey(p.key).mode });
export const make = ({ tonic, scale, style, road, tempo, from = {} }) => { const p = road ?? best(tonic, scale, style); return { ...START, ...from, style: p.style, key: p.key, meter: p.meter, bpm: tempo || p.bpm, text: p.text, seed: p.seed, title: '', edits: [], fixed: [], handed: [], hook: null, melody: null, blocks: null, pace: null, page: { scale, ...words(p) } }; };
/** Other chords under the same players. */
export const take = (doc, p) => ({ ...doc, key: p.key, text: p.text, seed: p.seed, edits: [], hook: null, page: { ...doc.page, ...words(p) } });
/** Another style takes its own tempo, players and sounds. The chords stay, because they are what you are practicing: the same steps of the scale, dressed the way that style dresses them. */
export const restyle = (doc, style) => { const st = FAMILY[style], next = { ...doc, style, bpm: st.bpm, pace: null, meter: st.meter || '4/4', group: null, sound: {}, locks: {}, cast: {}, direct: {}, fixed: [], handed: [], quiet: keep(doc.quiet), level: {}, hook: null, edits: [] }, { road, moving, rich = null } = doc.page, h = home(doc); if (!road || doc.edits?.length) return next; const same = [1, 2].flatMap(turn => roads(h.tonic, h.scale, style, { rich, turn })).filter(c => c.moving === moving).flatMap(c => c.items).find(p => p.road?.join() === road.join()); return same ? { ...next, text: same.text } : next; };
/** The same music played another time. */
export const again = doc => ({ ...doc, seed: (doc.seed + 101) % 9973, hook: null, edits: [], fixed: [], handed: [] });
const keep = q => Object.fromEntries(Object.entries(q || {}).filter(([, v]) => v)), song = doc => { const { page, ...d } = doc; void page; return new Song(d); }, back = (s, doc, more) => ({ ...doc, ...JSON.parse(JSON.stringify(s.doc)), page: { ...doc.page, ...more } });
/** The same chords by number, around another home or in another scale. */
export function rekey(doc, tonic, scale) {
  let d = doc; const want = keyName(tonic, scale), to = parseKey(want); if (to.pc !== parseKey(d.key).pc) d = back(song(d).setKey(`${want.split(' ')[0]} ${parseKey(d.key).mode}`), d, {}); if (d !== doc) d = { ...d, page: { ...d.page, ...tellOf(d) } }; if (scale !== doc.page.scale && to.mode !== parseKey(d.key).mode) { const s = song(d).nextScale(to.mode); d = back(s, d, { ...tellOf(s.doc), mode: to.mode, road: null }); } return { ...d, page: { ...d.page, scale } };
}
/** After the band has moved by itself: the few things it changes, and which of this page's scales it is in now. */
export const moved = doc => Object.fromEntries(['key', 'text', 'bpm', 'pace', 'hook', 'edits', 'fixed', 'handed', 'melody', 'chosen'].map(k => [k, doc[k] ?? null]));
export const landed = (doc, was) => { const K = parseKey(doc.key), same = K.mode === (was.page.mode ?? MODE[was.page.scale]); return { ...was, ...moved(doc), page: { ...was.page, scale: same ? was.page.scale : PAGE[K.mode] ?? 'major', mode: K.mode, ...(same && K.pc === parseKey(was.key).pc ? {} : tellOf(doc)) } }; };
const tellOf = d => { const K = parseKey(d.key), A = ABOUT[K.mode]; return A ? { why: `Listen for ${A.listen}.`, used: '' } : {}; };
export const tempo = (doc, bpm) => doc.bpm === bpm ? doc : { ...doc, bpm, pace: doc.pace || doc.bpm };
export const home = doc => { const K = parseKey(doc.key); return { tonic: homeName(K.pc, K.mode).replace('#', 's'), scale: doc.page.scale }; };

/** The track as this page draws a song. read says whether the neck can show a chord; where it can't, the nearest it can. */
const SHORT = [[/\/.*$/, ''], [/^([A-G][#b]?)(maj)?[79]#5.*$/, '$1aug'], [/^([A-G][#b]?)m(9|11|13|6\/9).*$/, '$1m7'], [/^([A-G][#b]?)m\(maj7\).*$/, '$1m'], [/^([A-G][#b]?)m\(add9\).*$/, '$1m'], [/^([A-G][#b]?)maj(9|13|7#11).*$/, '$1maj7'], [/^([A-G][#b]?)(7sus4|9sus4|13sus4).*$/, '$17sus4'], [/^([A-G][#b]?)(9|11|13|7)[#b(].*$/, '$17'], [/^([A-G][#b]?)(11|13)$/, '$17'], [/^([A-G][#b]?)6\/9$/, '$16'], [/^([A-G][#b]?)(m(?!aj))?.*$/, '$1$2']];
const forNeck = (sym, read) => { let s = sym; if (read(s)) return s; for (const [a, b] of SHORT) { const x = s.replace(a, b); if (x !== s && read(x)) return x; if (a.source.startsWith('\\/')) s = x; } return s.replace(/^([A-G][#b]?)(m(?!aj))?.*$/, '$1$2'); };
const charts = new WeakMap(), chart = doc => { let c = charts.get(doc); if (!c) charts.set(doc, c = chartOf(doc.text, { key: doc.key, meter: doc.meter, group: doc.group, bpm: doc.bpm })); return c; };
const numeral = (sym, key) => { const r = romanOf(readChord(sym), key); return /maj7#5/.test(sym) && !/5/.test(r) ? r + '♯5' : r; };
export function toPage(doc, { id, read, title }) {
  const c = chart(doc), h = home(doc), beats = countedBeats(c.m), compound = c.m.comp; return { id, over: true, group: 'Made from a scale', title: title || name(doc), key: h, tempo: doc.bpm, metre: doc.meter, beats, pulse: c.m.beats / beats, compound, sections: [{ name: 'All of it', bars: c.bars.map(b => b.chords.map(x => ({ name: pretty(x.sym), roman: numeral(x.sym, c.key), symbol: forNeck(plain(x.sym), read) }))) }] };
}
const SCALE = { major: 'major', minor: 'minor', harmonicMinor: 'harmonic minor', melodicMinor: 'melodic minor', phrygianDominant: 'Phrygian dominant', lydianDominant: 'Lydian dominant', mixolydianFlat6: 'Mixolydian ♭6', majorPentatonic: 'major pentatonic', minorPentatonic: 'minor pentatonic', blues: 'blues' };
export const keyWords = (tonic, scale) => `${pretty(plain(tonic))} ${SCALE[scale] ?? scale[0].toUpperCase() + scale.slice(1)}`, name = doc => { const h = home(doc); return `${keyWords(h.tonic, h.scale)}, ${styleWords(doc.style)}`; };

/** One chord in this page's terms, { root, q }, root counted up from home; and a chord changed. */
const Q = [['maj7', 'maj7'], ['m7b5', 'm7b5'], ['m7', 'm7'], ['m9', 'm9'], ['m6', 'm6'], ['maj9', 'maj9'], ['dim7', 'dim7'], ['dim', 'dim'], ['aug', 'aug'], ['sus2', 'sus2'], ['7sus4', '7sus4'], ['sus4', 'sus4'], ['add9', 'add9'], ['m', 'min'], ['5', '5'], ['6', '6'], ['7', '7'], ['9', '9'], ['', 'maj']];
export const bars = doc => { const c = chart(doc); return [c.bars.map(b => b.chords.map(x => { const m = /^[A-G][#b♯♭]?(.*?)(?:\/.*)?$/.exec(plain(x.sym)), k = Q.find(q => q[0] === m[1]); return { root: ((readChord(x.sym).root - c.key.pc) % 12 + 12) % 12, q: k ? k[1] : m[1], ...(x.sym.includes('/') ? { bass: 1 } : {}) }; }))]; };
/** Some bars of a track on their own, to go round and round. */
export const some = (doc, a, b) => { const s = song(doc), n = chart(doc).bars.length; [a, b] = [Math.min(a, b), Math.max(a, b)]; for (let i = n - 1; i >= 0; i--) if (i < a || i > b) s.removeBar(i); return back(s, doc, { why: '', used: '', road: null }); };
/** What can be done to one bar of a track: another after it, two chords in it, one again, gone. */
export const bar = (doc, what, n) => { const s = song(doc); s[{ add: 'addBar', split: 'splitBar', join: 'joinBar', drop: 'removeBar' }[what]](n); return back(s, doc, { why: '', used: '', road: null }); };
export const swap = (doc, bar, slot, symbol) => { const s = song(doc).setChord(bar, slot, symbol); return back(s, doc, { why: '', used: '', road: null }); };

/** Who is in this style, before the band has said so itself. */
export const crew = doc => { const st = FAMILY[doc.style]; return ['drums', 'bass', 'gtr', 'gtr2', 'keys', 'keys2'].filter(k => k === 'drums' ? !st.noDrums : st[k]); };
export const parts = (doc, who) => (FAMILY[doc.style][who]?.cells || []).map(c => [c.id, c.id[0].toUpperCase() + c.id.slice(1)]);
export const SOUND = { drums: { punch: 'Punchy', rock: 'Rock', tight: 'Tight', drs: 'Dry', vintage: 'Vintage', jazz: 'Jazz', metal: 'Metal', lofi: 'Lo-fi', m808: '808', m909: '909', m80s: '80s machine' }, bass: { finger: 'Fingers', pickbass: 'Pick', upright: 'Upright', 'syn:round': 'Round synth', 'syn:saw': 'Saw synth', 'syn:sub': 'Sub' }, gtr: { CLEAN: 'Clean', GLASS: 'Bright clean', EDGE: 'Just breaking up', CRUNCH: 'Crunch', METAL: 'High gain', LOWB: 'Low and heavy', SOLO: 'Lead amp', acoustic: 'Acoustic', nylon: 'Nylon' }, keys: { piano: 'Piano', ep: 'Electric piano', organ: 'Organ', strings: 'Strings', 'syn:pad': 'Soft pad', 'syn:glass': 'Glass pad' } };
export const soundsOf = who => SOUND[{ gtr2: 'gtr', lead: 'gtr', keys2: 'keys' }[who] || who] || {};

// ---- What happens each time round ----
export const SPEED = [[0, 'Stays'], [2, '2 faster'], [4, '4 faster'], [6, '6 faster'], [10, '10 faster']], TURN = [['', 'Stays'], ['fourths', 'Up a fourth'], ['up', 'Up a half step'], ['tones', 'Up a whole step'], ['any', 'Any key'], ['darker', 'One scale darker'], ['brighter', 'One scale brighter']], EVERY = [1, 2, 4, 8, 16], GAPS = [['', 'None'], ['4,1', '1 in every 4'], ['8,2', '2 in every 8'], ['8,4', '4 in every 8']];
export const ladder = scale => !!nextMode(MODE[scale], 1);
/** For the band: how it changes, and which bars it leaves out. */
export const orders = (r, bpm) => { const g = (r.gaps || '').split(','); return { drill: r.faster || r.turn ? { every: r.every || 4, faster: r.faster || 0, top: r.faster ? Math.max(r.top || 0, bpm) : 300, key: r.turn || null } : null, gaps: g[1] ? { every: +g[0], out: +g[1] } : null }; };
export const round = r => { const a = [r.faster && `${r.faster} faster`, r.turn && TURN.find(t => t[0] === r.turn)[1].toLowerCase()].filter(Boolean); return a.length ? a.join(', ') : 'the same'; };
/** "d dorian funk", "blues in e", "b phrygian metal": what somebody types when they want to play. style is null when none was named. */
const SAID = [['phrygianDominant', 'phrygian dominant'], ['lydianDominant', 'lydian dominant'], ['harmonicMinor', 'harmonic minor'], ['melodicMinor', 'melodic minor'], ['minorPentatonic', 'minor pentatonic'], ['majorPentatonic', 'major pentatonic'], ['dorian', 'dorian'], ['phrygian', 'phrygian'], ['lydian', 'lydian'], ['mixolydian', 'mixolydian'], ['locrian', 'locrian'], ['blues', 'blues scale'], ['minorPentatonic', 'pentatonic'], ['minor', 'minor'], ['major', 'major']];
export function ask(q) {
  const t = ' ' + plain(q).toLowerCase().replace(/[,.]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', NOTE = '([a-g])(#|b| sharp| flat)?(m|min)?(?= )', k = new RegExp(' (?:in|over) ' + NOTE).exec(t) || new RegExp('^ ' + NOTE).exec(t) || new RegExp(' ' + NOTE).exec(t); if (!k) return null; const tonic = k[1].toUpperCase() + ({ '#': 's', ' sharp': 's', b: 'b', ' flat': 'b' }[k[2]] ?? '');
  const rest = t.replace(k[0], ' ').replace(/ (in|over|play|jam|a|an|the|scale|track|backing)(?= )/g, ' ').replace(/ blues scale /, ' blues scale '), s = SAID.find(x => rest.includes(' ' + x[1] + ' ')); let left = (s ? rest.replace(s[1], ' ') : rest).trim().split(/\s+/).filter(Boolean); if (!s && !k[3] && !left.length) return null;
  let style = null, blue = false; if (left.length) {
    const all = SHELF.flatMap(x => x[1]), of = id => (styleName(id) + ' ' + id).toLowerCase(), in_ = (text, w) => text.split(/[^a-z0-9]+/).some(x => x.startsWith(w)), find = L => all.filter(id => L.every(w => in_(of(id), w))), head = id => SHELF.find(x => x[1].includes(id))[0].toLowerCase().split(' ').filter(w => w !== 'and'), said = L => L.length && L.every(w => w.length > 2); let fits = find(left);
    // "A blues shuffle", "D blues rock": with a style beside it, blues is the scale. "doom metal", "jazz swing": the family's name beside one of the family says nothing more.
    if (!fits.length && !s && left.length > 1 && left.includes('blues')) { const L = left.filter(w => w !== 'blues'), F = said(L) ? find(L) : []; if (F.length) { fits = F; left = L; blue = true; } }
    if (!fits.length && left.length > 1) fits = all.filter(id => { const L = left.filter(w => !head(id).includes(w)); return said(L) && L.length < left.length && L.every(w => in_(of(id), w)); });
    const w = left.join(' '); style = w === 'blues' ? 'shuffle' : w === 'jazz' ? 'swing' : fits.sort((a, b) => (of(b).startsWith(w) || b === w) - (of(a).startsWith(w) || a === w) || styleName(a).length - styleName(b).length)[0] ?? null; if (!style) return null; }
  return { tonic, scale: s ? s[0] : blue ? 'blues' : k[3] ? 'minor' : /shuffle|slowblues/.test(style) ? 'blues' : HARD.includes(style) ? 'minor' : 'major', style };
}
const HARD = SHELF[0][1];

// ---- The app's own songs, for the same band ----
const SUF = { maj: '', min: 'm', dim: 'dim', dim7: 'dim7', aug: 'aug', aug7: '7#5', 69: '6/9', madd9: 'm(add9)', mmaj7: 'm(maj7)', maj7s11: 'maj7#11' }, WHO = { drums: 'drums', bass: 'bass', gtr: 'gtr', keys: 'keys', synth: 'keys2' }, apps = new WeakMap();
const nameApp = (c, tonic) => { const x = songs.chord(songs.numeral(c), tonic), low = x.bass ? '/' + x.bass : ''; return /^[A-G][#b]*/.exec(x.symbol)[0] + (SUF[c.q] ?? c.q) + low; };
/** Chords, key, tempo, style and who is playing come across. A beat or a riff somebody wrote out by hand does not. next holds what was asked of this band only. */
export function fromApp(form) {
  let d = apps.get(form); if (d) return d; let sig = form.meter || '4/4', text = ''; songs.bars(form).forEach((B, i) => { const x = form.sections[i], m = x.meter || form.meter || '4/4'; text += ` [${(x.name || 'Part').replace(/[\[\]|]/g, '')} ${i + 1}] `; B.forEach(b => { text += '| ' + (m !== sig ? `(${m}) ` : '') + b.map(c => nameApp(c, x.key?.tonic ?? form.key.tonic)).join(' ') + ' '; sig = m; }); });
  const cast = {}, fader = {}, n = form.sections.reduce((a, x) => a + x.bars, 0), next = form.next || {}; for (const [k, w] of Object.entries(WHO)) { const p = form.band?.[k]; if (!p) continue; if (!p.on && k !== 'synth') cast[w] = false; const db = Math.round(200 * Math.log10((p.vol || .8) / .8)) / 10; if (db) fader[w] = Math.max(-24, Math.min(9, db)); } if (cast.gtr === false) cast.gtr2 = false; const known = FAMILY[form.style] || ALIAS[form.style] ? form.style : 'rock';
  d = { v: 1, title: form.title, text: text.trim() + ' |', key: `${plain(form.key.tonic)} ${form.key.mode}`, meter: form.meter || '4/4', bpm: form.tempo, style: FAMILY[known] ? known : ALIAS[known], seed: form.seed || 1, loop: true, ending: false, tune: true, stay: false, soloist: null, seconds: 110, blocks: Math.max(3, Math.min(6, Math.ceil(48 / n))), controls: { space: .5, variation: .5, energy: .5 }, cast, quiet: {}, sound: {}, locks: {}, ...next, fader: { ...fader, ...next.fader } }; apps.set(form, d); return d;
}
// Practice uses the same chord changes as the live ensemble, including
// its grouping of an uneven number of changes in one bar.
export const practiceChart = form => chart(form.page ? form : fromApp(form));
/** Bars counted straight through, and bars counted inside each part. */
const maps = new WeakMap(); export function barsOf(form) { let m = maps.get(form); if (m) return m; const N = form.page ? [chart(form).bars.length] : form.sections.map(x => x.bars), from = N.map((_, i) => N.slice(0, i).reduce((a, b) => a + b, 0)); m = { at: (s, b) => (from[s] || 0) + b, of: i => { let s = N.length - 1; while (s && from[s] > i) s--; return { section: s, bar: i - from[s] }; }, part: s => [from[s], from[s] + N[s] - 1] }; maps.set(form, m); return m; }
