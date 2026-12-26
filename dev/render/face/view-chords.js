// The Chords tab: where a chord lives on this neck, how one hand holds it, what moves when it changes, and what to call the notes already held. Pure: music and state in; notes, ink, words and sounds out. See SCENE.md, "Views".
// What the state means here: view picks the page. deg, or symbol, or a bar of prog, picks the chord. shape is a place such as A3 in Shapes, and a family such as drop2 in the Chord book (null is the grip a teacher shows first). grip counts within whatever is being stepped through. In What stays, symbol is the parallel minor or major when that is the chord to change to.
import { mod, clamp, keyOf, ascii, show, spell, nameOf, degreeOf, chordOf, parent, keyWords, low, playable, midiAt } from './kit.js';
const BOOK = globalThis.IntervalChords;
// Everything below depends only on the tuning, the capo and the chord, so it is worked out once for each.
const kept = new Map(), memo = (k, f) => { if (!kept.has(k)) { const v = f(); if (kept.size > 1500) kept.clear(); kept.set(k, v); } return kept.get(k); }, tk = tun => tun.id + '@' + (tun.capo || 0);

// ---- Words ----
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], num = n => NUM[n] ?? String(n), many = (n, w) => num(n) + ' ' + w + (n === 1 ? '' : 's'), up = t => t[0].toUpperCase() + t.slice(1), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), an = t => (/^[AEF][♯♭]?\d* shape|^8/.test(t) ? 'an ' : 'a ') + t;
const say = r => r === 'R' ? 'root' : r, glyph = l => l[0] + l.slice(1).replace('#', '♯').replace('b', '♭'), stringNo = (tun, s) => 'string ' + (tun.n - s), place = (tun, p) => p.f > low(tun, p.s) ? `${stringNo(tun, p.s)} at fret ${p.f}` : tun.capo && p.f === tun.capo ? `${stringNo(tun, p.s)} at the capo` : `open ${stringNo(tun, p.s)}`;
const control = (id, name, kind, items, text) => ({ id, name, place: 'bar', kind, text: text ?? items.find(i => i.on)?.name ?? 'None', items }), item = (id, name, on, set, more) => ({ id: String(id), name, sub: null, group: null, on: !!on, off: null, set, ...more });

// ---- Chords ----
// One the book lacks: the third chord of harmonic and melodic minor. Handing the book its formula is enough, and it works the grips out itself.
const RAISED = { id: '+maj7', sfx: '+maj7', ascii: '+maj7', name: 'major seventh, raised fifth', deg: ['1', '3', '♯5', '7'], req: ['1', '3', '♯5', '7'], semis: [0, 4, 8, 11], reqS: [0, 4, 8, 11], grp: 'Sevenths', alias: [], core: null, c3: null, c4: [0, 4, 8, 11], shell: null, minor: false };
const KIT = { '': '', m: 'm', '°': 'dim', '+': 'aug', maj7: 'maj7', 7: '7', m7: 'm7', 'm(maj7)': 'mmaj7', 'm7♭5': 'm7b5', '°7': 'dim7', '+maj7': '+maj7', '+7': '7#5' }, WRITTEN = { dim: '°', dim7: '°7', aug: '+' }, OUTSIDE = ['R', '♭9', '9', '♭3', '3', '4', '♭5', '5', '♯5', '6', '♭7', '7'];
// { id, pc, root, q, name, tones: [{ pc, name, role }], by, bass, c } with c the book's own object. Three sharps on one note would be unreadable, so there the root takes its everyday name.
function chord(sp, q, { bass = null, name = null, roman = null, deg = null } = {}) {
  q = typeof q === 'string' ? q === '+maj7' ? RAISED : BOOK.QBY.get(q) : q; const low8 = b => b && BOOK.note(b.letter, b.acc); let r = low8(sp), c = BOOK.make(r, q, low8(bass));
  if (Math.abs(r.acc) > 2 || c.tones.some(t => Math.abs(t.n.acc) > 2)) { r = BOOK.rootFor(r.pc, q); c = BOOK.make(r, q, low8(bass)); name = null; }
  const tones = c.tones.map(t => ({ pc: t.pc, name: show(t.n), role: t.deg === '1' ? 'R' : t.deg })); if (c.bass && !tones.some(t => t.pc === c.bass.pc)) tones.push({ pc: c.bass.pc, name: show(c.bass), role: OUTSIDE[mod(c.bass.pc - r.pc, 12)], guest: true });
  return { id: c.ascii, pc: r.pc, root: r, q, name: name ?? show(r) + (WRITTEN[q.id] ?? q.sfx) + (c.bass ? '/' + show(c.bass) : ''), roman, deg, tones, by: new Map(tones.map(t => [t.pc, t])), bass: c.bass, c };
}
const inKey = (key, deg, sevenths) => { const k = chordOf(key, deg, sevenths); return chord(k.root, KIT[k.symbol] ?? '', { name: k.name, roman: k.roman, deg }); }, same = (a, b) => a.pc === b.pc && a.q.id === b.q.id && (a.bass?.pc ?? -1) === (b.bass?.pc ?? -1);
// A chord symbol as people type it, and as an address keeps it: Cs is C♯, but Csus4 is C with a 4.
const NOTE = '([A-G])(bb|𝄫|b|♭|##|x|𝄪|#|♯|ss(?!us)|s(?!us))?', SIGN = { b: -1, '♭': -1, bb: -2, '𝄫': -2, '#': 1, '♯': 1, s: 1, '##': 2, x: 2, '𝄪': 2, ss: 2 }, noteOf = (l, a) => BOOK.note('CDEFGAB'.indexOf(l), a ? SIGN[a] : 0);
export const read = text => memo('read:' + text, () => {
  const m = new RegExp(`^${NOTE}(.*)$`, 'u').exec(String(text ?? '').replace(/\s+/g, '')); if (!m) return null; let rest = m[3], bass = null; const b = rest !== '6/9' && new RegExp(`^(.*)/${NOTE}$`, 'u').exec(rest); if (b) { rest = b[1]; bass = noteOf(b[2], b[3]); }
  const q = /^[b#♭♯]/.test(rest) ? null : rest === '+maj7' ? RAISED : BOOK.parse('C' + rest.replace(/(^|[^u])s(?=\d)/g, '$1#'))?.q; return q ? chord(noteOf(m[1], m[2]), q, { bass }) : null;
});
export const symbolOf = ch => ascii(ch.root) + ch.q.id.replace(/#/g, 's') + (ch.bass ? '/' + ascii(ch.bass) : '');
// A root the player picks: the key's own spelling, or the name most people read when the key has none.
const rootSp = (key, pc, q) => key.has(pc) || parent(key).has(pc) ? spell(parent(key).has(pc) ? parent(key) : key, pc) : BOOK.rootFor(pc, q);

// ---- Progressions ----  The app's starters, each kept to the keys it is written for: steps above home, the chord's real type, its numeral.
const MAJORS = ['major', 'majorPentatonic'], B7 = (n, r) => [n, '7', r];
export const PROGS = [
  { id: 'ii-V-I', name: 'ii–V–I', scales: MAJORS, need: 'Needs a major key', bars: [[2, 'm7', 'ii7'], [7, '7', 'V7'], [0, 'maj7', 'Imaj7'], [0, 'maj7', 'Imaj7']] }, { id: 'I-V-vi-IV', name: 'I–V–vi–IV', scales: MAJORS, need: 'Needs a major key', bars: [[0, '', 'I'], [7, '', 'V'], [9, 'm', 'vi'], [5, '', 'IV']] },
  { id: 'blues12', name: '12-bar Blues', scales: ['blues', 'mixolydian', 'major', 'majorPentatonic', 'minorPentatonic'], need: 'Needs a major or blues key', bars: [0, 5, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7].map(n => B7(n, { 0: 'I7', 5: 'IV7', 7: 'V7' }[n])) },
  { id: 'andalusian', name: 'i–♭VII–♭VI–V', scales: ['minor', 'harmonicMinor', 'phrygian', 'minorPentatonic'], need: 'Needs a minor key', bars: [[0, 'm', 'i'], [10, '', '♭VII'], [8, '', '♭VI'], [7, '7', 'V7']] }, { id: 'dorian', name: 'Dorian vamp', scales: ['dorian', 'minorPentatonic', 'blues'], need: 'Needs Dorian', bars: [[0, 'm7', 'i7'], [5, '7', 'IV7'], [0, 'm7', 'i7'], [5, '7', 'IV7']] },
  { id: 'rhythm', name: 'Rhythm Changes', scales: MAJORS, need: 'Needs a major key', bars: [[0, 'maj7', 'Imaj7'], [9, 'm7', 'vi7'], [2, 'm7', 'ii7'], [7, '7', 'V7']] }, { id: 'creep', name: 'Creep (I–III–IV–iv)', scales: MAJORS, need: 'Needs a major key', bars: [[0, '', 'I'], [4, '', 'III'], [5, '', 'IV'], [5, 'm', 'iv']] }];
const PLAIN = { 7: '', maj7: '', m7: 'm' }, barOf = (key, p, i, three) => { const [n, q, roman] = p.bars[mod(i, p.bars.length)]; return chord(spell(key, key.tpc + n), three ? PLAIN[q] ?? q : q, { roman: three ? roman.replace(/(maj)?7$/, '') : roman }); };
const ONE = ['tones', 'shapes', 'book'], prog = ctx => ctx.state.prog && (ONE.includes(ctx.state.view) || ctx.state.view === 'voices') ? PROGS.find(p => p.id === ctx.state.prog && p.scales.includes(ctx.key.scale.id)) ?? null : null;
// The chord on the neck now, and the one after it.
const now = ctx => { const { state: st, key } = ctx, p = prog(ctx); return p ? barOf(key, p, st.bar || 0) : ONE.includes(st.view) && st.symbol && read(st.symbol) || inKey(key, st.deg, st.sevenths); };
const coming = ctx => { const { state: st, key } = ctx, p = prog(ctx); return p ? barOf(key, p, (st.bar || 0) + 1) : st.next == null ? null : inKey(key, st.next, st.sevenths); };

// The same root with the other third: C minor for a home chord of C. A home chord that is neither major nor minor has none.
const twin = key => { const a = inKey(key, 0, false), q = { '': 'm', m: '' }[a.q.id]; return q == null ? null : chord(a.root, q, { roman: q ? 'i' : 'I' }); };

// ---- One hand ----  Four fingers, each on one fret. A finger may lie across several strings if nothing under it has to sound lower. Neighbouring fingers open one fret wider than they sit, and first finger to little finger reach 130 mm: five frets low on a guitar, four on a bass.
const REACH = 130, spread = (tun, a, b) => tun.raw.instrument.scaleMM * (2 ** (-a / 12) - 2 ** (-b / 12)), pressed = (tun, frets) => frets.flatMap((f, s) => f !== null && f > low(tun, s) ? [{ s, f }] : []);
const past = (tun, frets, z) => frets.some((x, s) => s > z && x !== null && x === low(tun, s)), flat = (tun, frets, ss) => { const f = frets[ss[0]], a = ss[0], z = ss.at(-1); for (let s = a; s <= z; s++) if (frets[s] !== null && (frets[s] < f || frets[s] === low(tun, s))) return false; return z - a < 2 || !past(tun, frets, z); };      // past two strings, the rest of the finger damps the thin side as well
// A finger comes in from the thin side, so one lying flat hangs over every thinner string. Is one of those open, and meant to ring?
const damps = (tun, frets, fingers) => [1, 2, 3, 4].some(k => fingers.lastIndexOf(k) > fingers.indexOf(k) && past(tun, frets, fingers.lastIndexOf(k)));
export function holds(tun, frets, fingers) {
  const by = new Map(); for (const { s, f } of pressed(tun, frets)) { const k = fingers[s]; if (!(k >= 1 && k <= 4)) return false; if (!by.has(k)) by.set(k, []); by.get(k).push(s); if (frets[by.get(k)[0]] !== f) return false; }
  const ks = [...by.keys()].sort(), at = k => frets[by.get(k)[0]]; if (!ks.length) return true; if (spread(tun, at(ks[0]), at(ks.at(-1))) > REACH) return false;
  return ks.every(k => by.get(k).length < 2 || flat(tun, frets, by.get(k))) && ks.every((k, i) => ks.slice(i + 1).every(j => at(j) >= at(k) && at(j) - at(k) <= j - k + 1));
}
const runs = ss => ss.length < 2 ? [[ss]] : runs(ss.slice(1)).flatMap(r => [[[ss[0]], ...r], [[ss[0], ...r[0]], ...r.slice(1)]]), PICKS = [1, 2, 3, 4].map(n => { const out = [], go = (a, k) => { if (a.length === n) return void out.push(a); for (let j = k; j < 5; j++) go([...a, j], j + 1); }; go([], 1); return out; });
// The easiest fingers for a set of places, or null when no hand can do it. A finger to a fret where it fits, and as little lying flat as possible. A finger that would lie over an open string is never the easiest if there is any other way: then the app's own fingers, if it has some that ring, or else a finger a string.
export function fingersFor(tun, frets, own = null) {
  const at = pressed(tun, frets); if (!at.length) return frets.map(f => f === null ? null : 0); const rows = [...new Set(at.map(p => p.f))].sort((a, b) => a - b), lo = rows[0]; if (rows.length > 4 || spread(tun, lo, rows.at(-1)) > REACH) return null;
  let ways = [[]]; for (const f of rows) { const cuts = runs(at.filter(p => p.f === f).map(p => p.s)).filter(r => r.every(ss => ss.length < 2 || flat(tun, frets, ss))); ways = ways.flatMap(w => cuts.map(c => [...w, ...c.map(ss => ({ f, ss }))])).filter(w => w.length < 5); }
  let best = null, clear = null; for (const w of ways) { const over = w.some(g => g.ss.length > 1 && past(tun, frets, g.ss.at(-1))); for (const ks of PICKS[w.length - 1]) {
    let cost = w.length * .25, ok = true; w.forEach((g, i) => { const k = ks[i], wide = g.ss.at(-1) - g.ss[0]; cost += .5 * Math.abs(k - 1 - (g.f - lo)) + (wide ? (k === 1 ? .7 : 1.4) + .1 * wide + (wide >= g.ss.length ? .4 : 0) : 0); for (let j = 0; j < i; j++) { const d = g.f - w[j].f, r = k - ks[j]; if (d > r + 1) ok = false; else if (j === i - 1) cost += .6 * Math.max(0, d - r); } });
    if (ok && (!best || cost < best.cost - 1e-9)) best = { cost, w, ks, over }; if (ok && !over && (!clear || cost < clear.cost - 1e-9)) clear = { cost, w, ks };
  } }
  if (!best) return null; if (best.over) { if (own && holds(tun, frets, own) && !damps(tun, frets, own)) return own; best = clear ?? best; } const out = frets.map(f => f === null ? null : 0); best.w.forEach((g, i) => g.ss.forEach(s => { out[s] = best.ks[i]; })); return out;
}

// ---- Grips ----  { key, frets, fingers, notes: [{ s, f, midi, pc, finger }], lo, hi, mid, fam, letter, inv, bass }
// The book works from zero at the capo. Check reach on the real neck, and
// mark the neighbours as written so only the selected chart may change.
function forBook(tun, chart) {
  if (!chart?.notes?.length || chart.n != null && chart.n !== tun.n) return null;
  const absolute = Array(tun.n).fill(null), fingers = Array(tun.n).fill(0);
  for (const { s, f, finger } of chart.notes) {
    if (!Number.isInteger(s) || !Number.isInteger(f) || !playable(tun, s, f) || absolute[s] !== null) return null;
    absolute[s] = f;
    if (f > low(tun, s)) {
      if (!Number.isInteger(finger)) return null;
      fingers[s] = finger;
    }
  }
  if (!holds(tun, absolute, fingers)) return null;
  const frets = absolute.map((f, s) => f === null ? null : f === low(tun, s) ? 0 : f - (tun.capo || 0));
  return { frets, fingers, absolute, barre: BOOK.barreForFingers(frets, fingers), authored: true };
}

// A slide can make a change easier too, but this offer is for a finger that
// stays on its string and fret. Count one finger once, even across a barre.
export function forChange(tun, grip, { prev = null, next = null } = {}) {
  if (!prev && !next) return null;
  const g = forBook(tun, grip), a = forBook(tun, prev), b = forBook(tun, next);
  if (!g || prev && !a || next && !b) return null;
  const { fingers, opt } = BOOK.optimizeForContext(g, { prev: a, next: b });
  if (!opt.changed || !holds(tun, g.absolute, fingers) || damps(tun, g.absolute, fingers)) return null;
  const stays = (other, use) => other ? [1, 2, 3, 4].filter(k => use.some((x, s) => x === k && other.fingers[s] === k && g.absolute[s] === other.absolute[s])) : [];
  const was = stays(a, g.fingers), had = stays(b, g.fingers), before = stays(a, fingers), after = stays(b, fingers);
  if (before.length + after.length <= was.length + had.length || was.some(k => !before.includes(k)) || had.some(k => !after.includes(k))) return null;
  const notes = grip.notes.map(n => ({ ...n, finger: fingers[n.s] || n.finger }));
  return { notes, before, after };
}

const INV = { R: 'root', 3: '1st', '♭3': '1st', 5: '2nd', '♭5': '2nd', '♯5': '2nd', 7: '3rd', '♭7': '3rd', '𝄫7': '3rd' }, INVERSION = { root: 'Root position', '1st': '1st inversion', '2nd': '2nd inversion', '3rd': '3rd inversion' };
function grip(tun, ch, frets, fingers, more) {
  const notes = frets.flatMap((f, s) => f === null ? [] : [{ s, f, midi: midiAt(tun, s, f), pc: mod(midiAt(tun, s, f), 12), finger: fingers[s] }]), fs = pressed(tun, frets).map(p => p.f), lo = fs.length ? Math.min(...fs) : tun.capo || 0, hi = fs.length ? Math.max(...fs) : lo, deep = notes.reduce((a, b) => b.midi < a.midi ? b : a), role = ch.by.get(deep.pc)?.role;
  return { key: frets.map(f => f ?? 'x').join('.'), frets, fingers, notes, lo, hi, mid: (Math.min(...notes.map(p => p.f)) + Math.max(...notes.map(p => p.f))) / 2, bass: ch.by.get(deep.pc), inv: INV[role] ?? (/^(2|4)$/.test(role) && !ch.tones.some(t => /3$/.test(t.role)) ? '1st' : role === '6' && ch.tones.length === 4 ? '3rd' : null), fam: null, letter: null, ...more };
}
// The book knows nothing of a capo, and it keeps what it has worked out by tuning name. So a capo is given to it as a tuning of its own: a shorter neck whose open strings sound higher. That is what a capo is, and the open grips come back in the right places.
const shorter = tun => memo('short:' + tk(tun), () => { const c = tun.capo || 0, r = tun.raw; if (!c) return r; const starts = r.starts.map(s => s ? Math.max(1, s - c) : 0), open = tun.open.map((m, s) => m + low(tun, s)); return { ...r, capo: 0, frets: r.frets - c, starts, open, midi: open.map((m, s) => m - starts[s]), tuning: { ...r.tuning, id: r.tuning.id + '@' + c } }; });
// Its grips as places on this neck. The 0 it writes for the banjo's short string is the peg at fret 5. Fingers it was taught are kept where one hand can use them, and the rest are worked out here: its own rule starts a lone note on the second finger.
const fromBook = (tun, ch) => memo(`raw:${tk(tun)}:${ch.id}`, () => {
  const I = shorter(tun), v = BOOK.voicings(ch.c, I), turn = g => { const frets = g.frets.map((f, s) => f === null ? null : f ? I.midi[s] + f - tun.open[s] : low(tun, s)); if (frets.some(f => f > tun.frets)) return null; const own = g.fingers.map((k, s) => frets[s] === null ? null : k || 0), fingers = (g.common || g.shape) && holds(tun, frets, own) && !damps(tun, frets, own) ? own : fingersFor(tun, frets, own); return fingers && { frets, fingers, k: frets.map(f => f ?? 'x').join('.'), taught: !!(g.common && g.fam === 'open'), shape: g.shape?.replace(' shape', '') ?? null }; };
  const fams = (v?.fams ?? []).map(f => ({ id: f.id, title: f.title, grips: f.rows.flatMap(r => r.grips.map(turn).filter(Boolean)) })).filter(f => f.grips.length), k = v?.primary && turn(v.primary)?.k; return { fams, first: k ?? null };
});
// Three or fewer notes on strings side by side, every order, each chord tone once, inside five frets. An open string stretches nobody, so beside one the hand may sit a fret further up.
function close(tun, ch, strings, semis, { rising = true, rootLow = false, twice = false } = {}) {
  const spots = strings.map(s => { const out = []; for (let f = low(tun, s); f <= tun.frets; f++) { const i = semis.indexOf(mod(midiAt(tun, s, f) - ch.pc, 12)); if (i >= 0) out.push({ s, f, i, midi: midiAt(tun, s, f) }); } return out; }), out = [];
  const go = (k, ps) => { if (k === strings.length) { const lowest = ps.reduce((a, b) => b.midi < a.midi ? b : a); if (rootLow && lowest.i) return; const frets = Array(tun.n).fill(null); for (const p of ps) frets[p.s] = p.f; const fingers = fingersFor(tun, frets); if (fingers) out.push(grip(tun, ch, frets, fingers)); return; }
    for (const p of spots[k]) if (!ps.some(q => q.i === p.i && !(twice && Math.abs(q.midi - p.midi) > 11) || Math.abs(q.f - p.f) > (p.f === low(tun, p.s) || q.f === low(tun, q.s) ? 5 : 4)) && (!rising || !k || p.midi > ps[k - 1].midi)) go(k + 1, [...ps, p]); }; go(0, []);
  return out.sort((a, b) => a.mid - b.mid || a.lo - b.lo);
}
// Three strings side by side, thin end first, named from the tuning itself: the lowest set of drop D is D A D. A short string is never one of them. Where the tuning turns back on itself the pitches need not rise.
export const setsOf = tun => memo('sets:' + tk(tun), () => { const out = []; for (let s = tun.n - 3; s >= 0; s--) { const ss = [s, s + 1, s + 2]; if (ss.some(x => tun.starts[x])) continue; out.push({ strings: ss, rising: ss.every((x, k) => !k || tun.open[x] > tun.open[x - 1]), name: ss.map(x => show(tun.openSp[x])).join(''), sub: 'Strings ' + ss.map(x => tun.n - x).join(' ') }); } return out; });
const setName = (tun, ss) => ss.map(s => show(tun.openSp[s])).join('');

// ---- Lettered shapes ----  Fret offsets from the root's fret. SPEC 2.12, the neck's own table: its minor shapes are the ones four fingers can hold.
const _ = null, SHAPES = {
  guitar: { maj: { C: [1, [_, 0, -1, -3, -2, -3]], A: [1, [_, 0, 2, 2, 2, 0]], G: [0, [0, -1, -3, -3, -3, 0]], E: [0, [0, 2, 2, 1, 0, 0]], D: [2, [_, _, 0, 2, 3, 2]] }, min: { C: [1, [_, 0, -2, -3, -2, _]], A: [1, [_, 0, 2, 2, 1, 0]], G: [0, [0, -2, -3, -3, 0, 0]], E: [0, [0, 2, 2, 0, 0, 0]], D: [2, [_, _, 0, 2, 3, 1]] } },
  ukulele: { maj: { C: [1, [0, 0, 0, 3]], A: [0, [0, -1, -2, -2]], G: [0, [0, 2, 3, 2]], F: [2, [1, -1, 0, -1]], D: [1, [0, 0, 0, -2]] }, min: { C: [1, [0, 0, -1, 3]], A: [0, [0, -2, -2, -2]], G: [0, [0, 2, 3, 1]], F: [2, [0, -1, 0, 2]], D: [1, [0, 0, -1, -2]] } },
  baritone: { maj: { C: [2, [1, -1, 0, -1]], A: [1, [0, 0, 0, -2]], G: [1, [0, 0, 0, 3]], E: [0, [0, -1, -2, -2]], D: [0, [0, 2, 3, 2]] }, min: { C: [2, [0, -1, 0, 2]], A: [1, [0, 0, -1, -2]], G: [1, [0, 0, -1, 3]], E: [0, [0, -2, -2, -2]], D: [0, [0, 2, 3, 1]] } } };
const tableOf = tun => { const g = tun.open.slice(1).map((m, i) => m - tun.open[i]).join(); return tun.n === 6 && g === '5,5,5,4,5' ? 'guitar' : tun.n === 4 && (g === '-7,4,5' || g === '5,4,5') && tun.family === 'ukulele' ? tun.open[0] <= 52 ? 'baritone' : 'ukulele' : null; }, ORDER = 'CAGFED';
// The app's rule for the fingers of a moved shape: a bar behind it, then a finger a note, or the third finger flat across three.
function spread3(tun, frets) {
  const at = pressed(tun, frets), all = frets.filter(f => f !== null).length === at.length, lo = Math.min(...at.map(p => p.f)), out = frets.map(f => f === null ? null : 0), base = at.filter(p => p.f === lo), bar = all && base.length > 1; if (bar) for (const p of base) out[p.s] = 1; let k = bar ? 2 : 1;
  for (const p of at.filter(p => !bar || p.f !== lo).sort((a, b) => a.f - b.f || a.s - b.s)) if (all && at.filter(q => q.f === p.f).length > 2) { out[p.s] = 3; k = 4; } else out[p.s] = Math.min(4, k++); return holds(tun, frets, out) ? out : null;
}
const lettered = (tun, ch) => memo(`letters:${tk(tun)}:${ch.id}`, () => {
  const t = tableOf(tun), kind = ch.bass ? null : { '': 'maj', m: 'min' }[ch.q.id]; if (!t || !kind) return []; const open = fromBook(tun, ch).fams.flatMap(f => f.grips).filter(g => g.taught), out = [];
  for (const [letter, [root, off]] of Object.entries(SHAPES[t][kind])) for (let r = mod(ch.pc - tun.open[root], 12); r <= tun.frets + 3; r += 12) { const frets = off.map(o => o === null ? null : r + o); if (frets.some((f, s) => f !== null && !playable(tun, s, f))) continue; const k = frets.map(f => f ?? 'x').join('.'), fingers = open.find(g => g.k === k)?.fingers ?? spread3(tun, frets) ?? fingersFor(tun, frets); if (fingers) out.push({ id: letter + r, letter, grip: grip(tun, ch, frets, fingers, { letter, fam: 'full' }) }); }
  const first = x => Math.min(...x.grip.notes.map(p => p.f)); return out.sort((a, b) => first(a) - first(b) || ORDER.indexOf(a.letter) - ORDER.indexOf(b.letter));
});

// ---- The Chord book, on the neck ----
const TITLES = { triad: 'Close triads', shell: 'Shell 1-3-7', drop2: 'Drop-2', drop3: 'Drop-3', power: 'Power', arp: 'Arpeggio shapes', double: 'Double stops', open: 'Open' }, FAMILY = ['open', 'full', 'arp', 'double', 'triad', 'shell', 'drop2', 'drop3', 'power'], THIRDS = { '4,7': '', '3,7': 'm', '3,6': 'dim', '4,8': 'aug', '2,7': 'sus2', '5,7': 'sus4' };
const part = (ch, re) => { const t = ch.tones.find(x => !x.guest && re.test(x.role)); return t ? mod(t.pc - ch.pc, 12) : null; }, triadOf = ch => { const a = part(ch, /^♭?3$/) ?? part(ch, /^[24]$/), b = part(ch, /^[♭♯]?5$/); return THIRDS[a + ',' + b] ?? null; };
// { fams: [{ id, name, grips }], first: { fam, i } }. Every chord also offers its triad, its shell and its power chord, taken from its own notes: the shell of G7 has F, never F♯.
export const bookOf = (tun, ch) => memo(`book:${tk(tun)}:${ch.id}`, () => {
  const mine = fromBook(tun, ch), named = new Map(lettered(tun, ch).map(x => [x.grip.key, x])), seen = new Set(), found = new Map(), turn = (id, gs) => { const out = []; for (const g of gs) { const k = g.k ?? g.key; if (seen.has(k)) continue; seen.add(k); const x = named.get(k); out.push(grip(tun, ch, g.frets, x?.grip.fingers ?? g.fingers, { fam: id, letter: x?.letter ?? g.shape ?? null, taught: !!g.taught })); } if (out.length) found.set(id, [...(found.get(id) ?? []), ...out]); };
  for (const f of mine.fams) turn(f.id, f.grips); const plain = ch.bass ? null : triadOf(ch), sub = q => { const c = chord(ch.root, q); return [c, fromBook(tun, c)]; };
  if (plain != null && !found.has('triad')) { const [c, r] = sub(plain), t = r.fams.find(f => f.id === 'triad'); turn('triad', t ? t.grips : setsOf(tun).filter(x => x.rising).flatMap(x => close(tun, ch, x.strings, c.tones.map(y => mod(y.pc - ch.pc, 12))))); }
  if (ch.q.shell && !ch.bass && !found.has('shell')) turn('shell', setsOf(tun).flatMap(x => close(tun, ch, x.strings, [0, ...ch.q.shell], { rising: x.rising, rootLow: true })));
  if (!ch.bass && part(ch, /^5$/) != null && !found.has('power')) turn('power', sub('5')[1].fams.find(f => f.id === 'power')?.grips ?? []);
  const title = mine.fams.find(f => f.id === 'full')?.title, fams = FAMILY.filter(id => found.has(id)).map(id => ({ id, name: id === 'full' ? title : TITLES[id], grips: /open|full/.test(id) ? found.get(id).sort((a, b) => a.lo - b.lo || a.mid - b.mid || a.notes[0].s - b.notes[0].s) : found.get(id) }));
  let first = { fam: fams[0]?.id ?? null, i: 0 }; for (const f of fams) { const i = f.grips.findIndex(g => g.key === mine.first); if (i >= 0) { first = { fam: f.id, i }; break; } } return { fams, first };
});
const TURNS = ['triad', 'drop2', 'drop3'];      // the families where which note is lowest is worth choosing
function chosen(ctx, ch = now(ctx)) {
  const { state: st, tun } = ctx, book = bookOf(tun, ch), f = book.fams.find(x => x.id === st.shape), fam = f ?? book.fams.find(x => x.id === book.first.fam); if (!fam) return null;
  const keep = TURNS.includes(fam.id) && st.inversion && st.inversion !== 'all' ? fam.grips.filter(g => g.inv === st.inversion) : [], all = keep.length ? keep : fam.grips, i = f ? clamp(st.grip | 0, 0, all.length - 1) : Math.max(0, all.indexOf(fam.grips[book.first.i])); return { book, fam, all, i, grip: all[i], turned: keep.length ? st.inversion : 'all' };
}
// Low enough on the neck, and with an open string sounding, for the grip to be called open.
const ringing = (tun, g) => g.lo - (tun.capo || 0) < 5 && g.notes.some(p => p.f === low(tun, p.s) && !tun.starts[p.s]);
// One grip after another up the neck. Lettered where the letters fit. Elsewhere the best of the book's at each place, a letter first, then the root lowest, the whole chord and the most strings, and carried an octave up while there is neck left.
export const shapesOf = (tun, ch) => memo(`shapes:${tk(tun)}:${ch.id}`, () => {
  const own = lettered(tun, ch); if (own.length) return own; const { fams } = bookOf(tun, ch), pick = fams.filter(f => /open|full/.test(f.id)), gs = (pick.length ? pick : fams.slice(0, 1)).flatMap(f => f.grips), keys = new Set(gs.map(g => g.key)), out = [...gs];
  for (const g of gs) if (pressed(tun, g.frets).length === g.notes.length && g.hi + 12 <= tun.frets) { const frets = g.frets.map(f => f === null ? null : f + 12), k = frets.map(f => f ?? 'x').join('.'); if (!keys.has(k)) { keys.add(k); out.push(grip(tun, ch, frets, g.fingers, { fam: g.fam, letter: g.letter })); } }
  const c = tun.capo || 0, caged = g => tun.family === 'guitar' && g.letter?.length === 1, idOf = g => caged(g) ? g.letter + g.notes[0].f : ringing(tun, g) ? 'f' + c : 'f' + g.lo, worth = g => (g.taught ? 16 : 0) + (g.bass.role === 'R' ? 8 : 0) - 4 * ch.tones.filter(t => !g.notes.some(p => p.pc === t.pc)).length + g.notes.length - .5 * (g.hi - g.lo) - .1 * new Set(g.fingers.filter(Boolean)).size;
  const best = new Map(), spots = new Set(); for (const g of [...out.filter(caged), ...out.filter(g => !caged(g))]) { const id = idOf(g), had = best.get(id); if (!caged(g) && !ringing(tun, g) && spots.has(g.lo)) continue; if (caged(g)) spots.add(g.lo); if (!had || worth(g) > worth(had)) best.set(id, g); }
  return [...best].sort(([, a], [, b]) => a.notes.reduce((m, p) => Math.min(m, p.f), 99) - b.notes.reduce((m, p) => Math.min(m, p.f), 99) || a.lo - b.lo || a.mid - b.mid).map(([id, g]) => ({ id, letter: caged(g) ? g.letter : null, grip: g }));
});
// Where an id such as A3 or f7 has its hand, so that a new chord can be found under the same hand.
const near = (all, mid) => all.reduce((a, b) => Math.abs((b.grip ?? b).mid - mid) < Math.abs((a.grip ?? a).mid - mid) - 1e-9 ? b : a), midOf = (tun, id) => { const m = /^([A-G]|f)(\d+)/.exec(id ?? ''); if (!m) return 5; const t = SHAPES[tableOf(tun) ?? 'guitar'].maj[m[1]], off = t?.[1].filter(x => x !== null); return +m[2] + (off ? (Math.min(...off) + Math.max(...off)) / 2 : 1); };
const shaped = (ctx, ch = now(ctx)) => { const all = shapesOf(ctx.tun, ch), id = ctx.state.shape, i = id ? Math.max(0, all.findIndex(x => x.id === id)) : 0; return { all, i, it: all[i] }; };

// Where the hand goes for a chord: the nearest grip of those this view steps through, the easy ones first. set is the change that shows it.
const EASY = { open: 0, E: 0, A: 0, D: .5, C: 1, G: 2 }, hard = g => g.fam === 'open' ? 0 : EASY[g.letter] ?? 1.5, nearest = (all, last) => all.reduce((a, b) => Math.abs(b.mid - last.mid) + hard(b) < Math.abs(a.mid - last.mid) + hard(a) - 1e-9 ? b : a);
function offers(ctx, ch) {
  const { state: st, tun } = ctx; if (st.view !== 'book') { const w = shapesOf(tun, ch); return { all: w.map(x => x.grip), set: i => ({ shape: w[i].id }) }; }
  const c = chosen({ ...ctx, state: { ...st, grip: 0 } }, ch), asked = c?.fam.id === st.shape; return { all: c ? asked ? c.all : [c.grip] : [], asked, set: i => asked ? { grip: i } : { shape: null, grip: 0 } };
}
// The grip that is coming, { ch, grip }: in a progression the one the next bar will show, otherwise the one that pressing the next chord brings.
function landing(ctx, g) {
  const ch = coming(ctx), p = prog(ctx); if (!ch) return null; if (p) { const way = road(ctx, p); if (way.length === p.bars.length) return { ch, grip: way[mod((ctx.state.bar || 0) + 1, way.length)].grip }; }
  const { all } = offers(ctx, ch); return { ch, grip: all.length ? nearest(all, g) : null };
}

// ---- From one chord to the next ----
// Three strings hold three notes. A bigger chord keeps the two that name it, its third and its seventh or whatever was added, with each of the others in turn.
const threes = ch => { const T = ch.tones.filter(t => !t.guest), up_ = t => mod(t.pc - ch.pc, 12); if (T.length < 4) return [T.map(up_)]; const third = T.find(t => /3$/.test(t.role) && t.role !== '♯9') ?? T.find(t => /^[24]$/.test(t.role)), more = T.find(t => /7$/.test(t.role)) ?? T.find(t => !['R', '5'].includes(t.role) && t !== third), key_ = [third, more].filter(Boolean); return T.filter(t => !key_.includes(t)).map(t => T.filter(x => key_.includes(x) || x === t).map(up_)); };
const voicings = (tun, ch, set) => memo(`three:${tk(tun)}:${ch.id}:${set.strings}`, () => threes(ch).flatMap(l => close(tun, ch, set.strings, l, { rising: set.rising, twice: l.length < 3 })).sort((a, b) => a.mid - b.mid));
const guides = (tun, ch, set) => memo(`guide:${tk(tun)}:${ch.id}:${set.strings}`, () => { const a = part(ch, /^♭?3$/), b = part(ch, /^(♭|𝄫)?7$/); return a == null || b == null ? [] : close(tun, ch, set.strings.slice(0, 2), [a, b], { rising: set.rising }); });
// Each string goes to the nearest place that lets the whole chord land: least total movement, then the nearest hand.
function smoothest(from, all) { let best = null; for (const to of all) { const cost = from.notes.reduce((c, p, i) => c + Math.abs(to.notes[i].midi - p.midi), 0), far = Math.abs(to.mid - from.mid); if (!best || cost < best.cost || cost === best.cost && far < best.far) best = { to, cost, far }; } return best && { to: best.to, i: all.indexOf(best.to), cost: best.cost, moves: from.notes.map((a, i) => ({ a, b: best.to.notes[i], by: best.to.notes[i].midi - a.midi })) }; }
// Lying flat behind a thinner string stopped at a lower fret can be done, but a finger a string is kinder.
const leans = (frets, fingers) => [1, 2, 3, 4].some(k => { const z = fingers.lastIndexOf(k); return fingers.indexOf(k) < z && frets.some((f, s) => s > z && f !== null && f < frets[z]); });
// The fingers of the second chord as this hand arrives at it: a note that stays keeps its finger, and the others move as little as they can. Where no hand can do that, the second chord takes its own fingers, and the change is written on the note that stays.
function arrive(tun, moves) {
  const frets = Array(tun.n).fill(null), on = Array(tun.n).fill(null), free = []; for (const m of moves) { frets[m.b.s] = m.b.f; if (!m.by) on[m.b.s] = m.a.finger; else if (m.b.f === low(tun, m.b.s)) on[m.b.s] = 0; else free.push(m); } const lo = Math.min(...pressed(tun, frets).map(p => p.f)); let best = null;
  const go = (k, cost) => { if (best && cost >= best.cost) return; if (k === free.length) { const c = cost + (damps(tun, frets, on) ? 20 : leans(frets, on) ? 1.5 : 0); if (holds(tun, frets, on) && (!best || c < best.cost)) best = { cost: c, on: [...on] }; return; } const { a, b } = free[k]; for (const f of [1, 2, 3, 4]) { on[b.s] = f; go(k + 1, cost + (a.finger ? Math.abs(f - a.finger) : .5) + .4 * Math.abs(f - 1 - (b.f - lo))); } on[b.s] = null; }; go(0, 0);
  if (best && leans(frets, best.on)) { const own = Array(tun.n).fill(null); for (const m of moves) own[m.b.s] = m.b.finger; if (damps(tun, frets, best.on) ? !damps(tun, frets, own) : !leans(frets, own)) best = null; } return best ? moves.map(m => ({ ...m, b: { ...m.b, finger: best.on[m.b.s] } })) : moves;
}
const goes = (deg, next) => next != null && next !== deg ? next : deg === 3 ? 4 : mod(deg + 3, 7), start5 = all => all.reduce((b, g, i) => Math.abs(g.mid - 5) < Math.abs(all[b].mid - 5) ? i : b, 0);
function pairOf(ctx, change = ctx.state.change) {      // the two chords this view compares
  const { state: st, key } = ctx, p = prog(ctx), seven = change === 'guide', own = !p && st.then && st.symbol && [read(st.symbol), read(st.then)]; if (own && own[0] && own[1]) return own; if (p) return [barOf(key, p, st.bar || 0, !seven), barOf(key, p, (st.bar || 0) + 1, !seven)]; return [inKey(key, st.deg, seven), inKey(key, goes(st.deg, st.next), seven)];
}
const lead = (ctx, change = ctx.state.change) => {
  const { state: st, tun } = ctx, sets = setsOf(tun), set = sets[clamp(st.set | 0, 0, sets.length - 1)]; if (!set) return null; const [a, b] = pairOf(ctx, change), find = change === 'guide' ? guides : voicings, all = find(tun, a, set), dest = find(tun, b, set); if (!all.length || !dest.length) return null;
  const i = clamp(st.grip | 0, 0, all.length - 1), s = smoothest(all[i], dest); return { a, b, set, sets, all, from: all[i], ...s, moves: arrive(tun, s.moves), i, land: s.i };
};
// What stays: hold one grip of the home chord, and let each string that has to move take the shortest way into the next. Everything the new chord needs must be there, and one hand must be able to hold it.
// Every shared note holds its place. Only where no grip can do that, as on a bass from G to C, may one of two that sound the same name move, and the other still holds.
const stay = (tun, ch, to) => memo(`stay:${tk(tun)}:${ch.id}:${to.id}`, () => {
  const { fams, first } = bookOf(tun, ch), pick = fams.filter(f => /open|full|arp/.test(f.id)), gs = (pick.length ? pick : fams).flatMap(f => f.grips), need = to.q.reqS.map(x => mod(to.pc + x, 12)), out = [];
  for (const free of [false, true]) if (!out.length) for (const g of gs) {
    const doubled = p => free && g.notes.some(q => q !== p && q.pc === p.pc), shared = [...new Set(g.notes.map(p => p.pc))].filter(pc => to.by.has(pc)), ways = g.notes.map(p => { const o = to.by.has(p.pc) ? [{ ...p, by: 0 }] : []; if (o.length && !doubled(p)) return o; for (const by of [-1, 1, -2, 2, -3, 3]) if (playable(tun, p.s, p.f + by) && to.by.has(mod(p.pc + by, 12))) o.push({ s: p.s, f: p.f + by, midi: p.midi + by, pc: mod(p.pc + by, 12), by }); return o; }); if (ways.some(w => !w.length)) continue;
    let best = null; const go = (k, ps, cost) => { if (best && cost >= best.cost) return; if (k === ways.length) { const pcs = new Set(ps.map(p => p.pc)); if (need.some(x => !pcs.has(x)) || shared.some(pc => !ps.some(p => !p.by && p.pc === pc))) return; const frets = Array(tun.n).fill(null); for (const p of ps) frets[p.s] = p.f; const fingers = fingersFor(tun, frets); if (fingers) best = { cost, to: grip(tun, to, frets, fingers) }; return; } for (const w of ways[k]) go(k + 1, [...ps, w], cost + Math.abs(w.by)); }; go(0, [], 0);
    if (best) out.push({ from: g, to: best.to, cost: best.cost, moves: arrive(tun, g.notes.map((a, i) => ({ a, b: best.to.notes[i], by: best.to.notes[i].midi - a.midi }))) });
  }
  // It starts from the grip the Chord book opens at, or the one nearest to it, and goes on up the neck and round again.
  const top = fams.find(f => f.id === first.fam)?.grips[first.i], all = out.sort((x, y) => x.from.lo - y.from.lo || x.from.mid - y.from.mid), far = x => x.from === top ? -1 : Math.abs(x.from.mid - top.mid) + hard(x.from), k = all.length ? all.indexOf(all.reduce((x, y) => far(y) < far(x) ? y : x)) : 0; return [...all.slice(k), ...all.slice(0, k)];
});
const staying = ctx => { const { state: st, tun, key } = ctx, other = st.symbol && twin(key), n = other ? null : st.next || 5, a = inKey(key, 0, false), b = other || inKey(key, n, false), all = stay(tun, a, b); if (!all.length) return { a, b, n, all, i: 0 }; const i = clamp(st.grip | 0, 0, all.length - 1); return { a, b, n, all, i, ...all[i] }; };

// ---- What is held ----
const tidy = (tun, held) => { const by = new Map(); for (const p of Array.isArray(held) ? held : []) if (p && Number.isInteger(p.s) && Number.isInteger(p.f) && playable(tun, p.s, p.f)) by.set(p.s, { s: p.s, f: p.f }); return [...by.values()].sort((a, b) => a.s - b.s); };
const GAP = [0, 2, 4, 5, 7, 9, 11], NTH = ['unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'], TENS = ['ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth'];
function distance(key, a, b) {      // the name follows the letters, so F to G♯ in A harmonic minor is an augmented second
  const n = b.midi - a.midi; if (!n) return 'the same pitch twice'; const l = mod(spell(key, b.pc).letter - spell(key, a.pc).letter, 7), oct = Math.floor(n / 12), s = n - 12 * oct; if (!s) return oct > 1 ? many(oct, 'octave') : 'an octave'; const d = s - GAP[l], perfect = [0, 3, 4].includes(l), q = perfect ? { 0: 'a perfect', 1: 'an augmented', '-1': 'a diminished' }[d] : { 0: 'a major', '-1': 'a minor', 1: 'an augmented', '-2': 'a diminished' }[d]; return !q || !l ? many(n, 'half step') : oct === 1 && l < 6 ? `${q} ${TENS[l - 1]}` : `${q} ${NTH[l]}${oct ? ' and ' + (oct > 1 ? many(oct, 'octave') : 'an octave') : ''}`;
}
function named(ctx) {
  const { tun, key } = ctx, held = tidy(tun, ctx.state.held).map(p => { const midi = midiAt(tun, p.s, p.f); return { ...p, midi, pc: mod(midi, 12) }; }), hits = BOOK.identifyChords(held.map(p => p.midi), { limit: 5 }).map(h => { const c = BOOK.parse(h.ascii), r = rootSp(key, c.root.pc, c.q), plain = chord(r, c.q), b = c.bass && (plain.by.get(c.bass.pc) ? plain.c.tones.find(t => t.pc === c.bass.pc).n : spell(key, c.bass.pc)); return chord(plain.root, c.q, { bass: b }); });
  const pcs = new Set(held.map(p => p.pc)); if (!hits.length && pcs.size === 4) for (const r of pcs) if (RAISED.semis.every(x => pcs.has(mod(r + x, 12)))) { const plain = chord(rootSp(key, r, RAISED), RAISED), deep = held.reduce((a, b) => b.midi < a.midi ? b : a).pc; hits.push(deep === r ? plain : chord(plain.root, RAISED, { bass: plain.c.tones.find(t => t.pc === deep).n })); } return { held, hits };
}

// ---- Marks ----
const roleOf = (key, ch, pc) => pc === ch.pc ? 'root' : pc === key.tpc ? 'home' : 'tone', mark = (p, role, solid, name, degree, [label, sub], more) => ({ s: p.s, f: p.f, midi: p.midi, name, role, solid, label, sub, degree, finger: null, hue: null, dim: false, homeCue: false, ring: null, ...more }), inOrder = a => [...a].sort((x, y) => x.s - y.s || x.f - y.f);
const write = (how, name, role, finger) => how === 'none' ? [null, null] : how === 'degrees' ? [role ?? null, null] : how === 'both' ? [name, role ?? null] : how === 'fingers' && finger != null ? [String(finger), null] : [name, null], KNOWN = ['notes', 'degrees', 'both', 'none'], loud = st => KNOWN.includes(st.labels) ? st.labels : 'notes', near1 = st => KNOWN.includes(st.boxLabels) ? st.boxLabels : 'fingers';
// A place both chords use, written for both of them: 1 where nothing changes, 1 over →2 where another finger takes over, R over →5 where the note means something else.
const twice = (how, t, u, a, b) => { const two = (x, y) => [String(x), x === y ? null : '→' + y]; return how === 'fingers' ? two(a.finger, b.finger) : how === 'degrees' ? two(t.role, u.role) : how === 'both' ? [t.name, two(t.role, u.role).join('')] : write(how, t.name, t.role); };
// The strings a grip leaves out, each crossed where it would ring open. A bass is played a string at a time, so there it would only be noise.
const crosses = (tun, g) => tun.family === 'bass' ? [] : g.frets.flatMap((f, s) => f === null ? [{ t: 'cross', s, f: low(tun, s) }] : []);
// The neck behind the hand. ch's tones that are not in the hand are printed, the rest of the key is small, and nothing is printed on a crossed place. next rings the notes only the coming chord has, all along the neck. to rings one grip of it instead, with the places both grips use ringed as they stand, and then only the root is still outlined elsewhere: a ring round a finger and a ring round a note look too much alike, so the other chord tones go small too.
function field(ctx, ch, { on = null, how, quiet = false, next = null, to = null, crossed = [] } = {}) {
  const { key, places } = ctx, plain = how === 'fingers' ? 'notes' : how, out = [], at = g => new Map(g?.notes.map(p => [keyOf(p.s, p.f), p])), held = on && at(on), land = at(to?.grip), shut = new Set(crossed.map(x => keyOf(x.s, x.f))), new_ = next ? next.tones.filter(t => !ch.by.has(t.pc)) : [];
  for (const p of places) {
    const k = keyOf(p.s, p.f), t = ch.by.get(p.pc), h = held?.get(k), z = land.get(k), u = z && to.ch.by.get(p.pc), deg = degreeOf(key, p.pc), cue = new_.find(x => x.pc === p.pc), home = p.pc === ch.pc && p.pc === key.tpc, far = t && !quiet ? roleOf(key, ch, p.pc) : null, called = far ? t.name : nameOf(key, p.pc);
    if (shut.has(k)) { if (z) out.push(mark(p, 'passing', false, u.name, deg, [null, null], { finger: z.finger, ring: 'next' })); }      // silent now and open in the next grip: the ring goes round the cross
    else if (t && (h || !held)) out.push(mark(p, roleOf(key, ch, p.pc), true, t.name, deg, h && z ? twice(how, t, u, h, z) : write(held ? how : plain, t.name, t.role, h?.finger), { finger: h?.finger ?? null, homeCue: home, ring: h && z ? 'held' : null }));
    else if (z) out.push(mark(p, 'passing', false, u.name, deg, write(how, u.name, u.role, z.finger), { finger: z.finger, ring: 'next' }));
    else if (cue) out.push(mark(p, 'passing', false, cue.name, deg, write(plain, cue.name, cue.role), { ring: 'next' }));
    else if (far && !(to && far === 'tone')) out.push(mark(p, far, false, t.name, deg, write(plain, t.name, t.role), { homeCue: home }));
    else if (far || key.has(p.pc)) out.push(quiet ? mark(p, 'rest', false, nameOf(key, p.pc), deg, [null, null]) : !held && p.pc === key.tpc ? mark(p, 'home', false, nameOf(key, p.pc), deg, write(plain, nameOf(key, p.pc))) : mark(p, 'passing', false, called, deg, plain === 'notes' || plain === 'both' ? [called, null] : [null, null]));
  } return out;
}
// What each mark means, for the marks that are there. A ring has a line of its own, or shares the line of the mark that always wears it. What stays is a piece standing up with its ring, what comes is a ring on the paper.
const legend = (notes, words) => { const seen = new Set(), out = []; for (const [role, solid, w, ring] of words) { const on = notes.filter(n => role === n.ring || n.role === role && n.solid === solid); if (w && on.length && !seen.has(role + solid)) { seen.add(role + solid); out.push({ role, solid, words: w, hue: null, ...(ring ? { ring } : {}), ...(role === 'root' && on.some(n => n.homeCue) ? { homeCue: true } : {}) }); } } return out; };
// While a progression runs only what helps in following it is listed: the hand, home, the rings, the cross and the fingers. lean tells model.js that the rest was left out on purpose.
const lean = ctx => !!prog(ctx), legendOf = (ctx, notes, ch, next, held) => { const up_ = notes.some(n => n.role === 'home' && n.solid), more = notes.some(n => n.role === 'passing' && !n.ring && !ctx.key.has(n.midi)), all = [['root', true, ch.pc === ctx.key.tpc ? 'chord root, and home' : 'chord root'], ['tone', true, 'chord tone'], ['home', true, 'home, in the chord'], ['root', false, 'chord root elsewhere'], ['tone', false, 'chord tone elsewhere'], ['home', false, up_ ? 'home elsewhere' : ch.by.has(ctx.key.tpc) ? 'home, in the chord' : 'home'], ['next', false, next], ['held', true, held], ['passing', false, `rest of ${keyWords(ctx.key)}${more ? ` and ${ch.name}` : ''}`]]; return legend(notes, lean(ctx) ? all.filter(([role, solid]) => solid || role === 'next' || role === 'home' && !up_) : all); };
// Two lines that are not about a shape: the crossed strings, if the picture reaches them, and which finger each number is.
const andHand = (ctx, key, { ink = [], notes, how, frets }) => { const a = ctx.state.from ?? frets?.from ?? 0, z = ctx.state.to ?? frets?.to ?? ctx.tun.frets; return [...key, ...(ink.some(i => i.t === 'cross' && i.f >= a && i.f <= z) ? [{ cross: true, words: 'leave this string out' }] : []), ...(how === 'fingers' && notes.some(n => n.finger) ? [{ text: '1', words: '1 index, 2 middle, 3 ring, 4 little' }] : [])]; };

// ---- Sounds ----  A strum is the app's: 90 beats a minute, .07 of a beat from string to string, 2.6 beats long.
const beat = 60 / 90, step = (t, p, d, v) => ({ t: +t.toFixed(3), s: p.s, f: p.f, d: +d.toFixed(3), v: +v.toFixed(2) }), strum = (g, { t = 0, d = 2.6 * beat, v = .85, gap = .07 * beat } = {}) => [...g.notes].sort((a, b) => a.s - b.s).map((p, i) => step(t + i * gap, p, d - i * gap, v * (1 - .03 * i))), pace = st => Math.max(60, (st.tempo || 92) - 6);
const roll = (st, g) => { const q = 30 / pace(st), ps = [...g.notes].sort((a, b) => a.midi - b.midi || a.s - b.s), end = ps.length * q + 1.5 * q; return ps.map((p, i) => step(i * q, p, end - i * q, .8)); }, heard = (st, g, name) => [{ id: 'strum', name: `Hear ${name}`, bpm: 90, steps: strum(g) }, { id: 'arpeggio', name: `Hear ${name}, note by note`, bpm: pace(st), steps: roll(st, g) }];
const both = (a, b, A, B) => [{ id: 'change', name: `Hear ${A.name}, then ${B.name}`, bpm: 90, steps: [...strum(a, { d: 1.9 * beat }), ...strum(b, { t: 2 * beat })] }];
// The chord tones from the lowest root to the top of the neck, each pitch once, with the least travel for the hand.
function climb(ctx, ch) {
  const { tun, places, state: st } = ctx, by = new Map(); for (const p of places) if (ch.by.has(p.pc) && !(tun.starts[p.s] && p.f > tun.starts[p.s])) { if (!by.has(p.midi)) by.set(p.midi, []); by.get(p.midi).push(p); } const midis = [...by.keys()].sort((a, b) => a - b), from = midis.findIndex(m => mod(m, 12) === ch.pc); if (from < 0) return [];
  let rows = by.get(midis[from]).map(p => ({ p, cost: p.f * .05, way: [p] })); for (const m of midis.slice(from + 1)) rows = by.get(m).map(p => rows.map(r => ({ cost: r.cost + Math.abs(p.f - r.p.f) + (p.s < r.p.s ? 3 : .3 * (p.s - r.p.s)), p, way: [...r.way, p] })).reduce((x, y) => y.cost < x.cost ? y : x)); const way = rows.reduce((x, y) => y.cost < x.cost ? y : x).way, q = 30 / pace(st); return way.map((p, i) => step(i * q, p, i === way.length - 1 ? 3 * q : q * .95, i && i < way.length - 1 ? .75 : .85));
}
// The whole progression, a grip a bar, each one near the last. It never depends on which bar is showing, so the page can follow along while it plays: follow says what to show, and when.
// Every bar plays the grip it shows. So in the Chord book it is the family that was asked for, and where there is none, or a chord has none of it, the grip the book opens at. A chord that lasts two bars keeps its grip. at is every fret the bar has a mark on, rings for the next chord too.
const road = (ctx, p) => { const { state: st, tun, key } = ctx; return memo(['road', tk(tun), st.tonic, st.scale, p.id, st.view, ...(st.view === 'voices' ? [st.set, st.change] : st.view === 'book' ? [st.shape, st.inversion] : [])].join(':'), () => {
  const out = []; let last = null;
  if (st.view === 'voices') {
    const sets = setsOf(tun), set = sets[clamp(st.set | 0, 0, sets.length - 1)], guide = st.change === 'guide', at = i => (guide ? guides : voicings)(tun, barOf(key, p, i, !guide), set);
    p.bars.forEach((_b, i) => { const all = at(i), k = last ? smoothest(last, all)?.i ?? 0 : all.length ? start5(all) : 0; last = all[k]; if (last) out.push({ grip: last, set: { bar: i, grip: k }, at: last.notes.map(n => n.f) }); }); const home = last && smoothest(last, at(0)); if (home) out.at(-1).at = [...out.at(-1).at, ...home.to.notes.map(n => n.f)]; return out;
  }
  let was = null; p.bars.forEach((_b, i) => {
    const ch = barOf(key, p, i), { all, asked, set } = offers(ctx, ch); if (!all.length) return; const g = was && same(was, ch) ? last : last ? nearest(all, last) : asked ? all[start5(all)] : all.find(x => x.key === fromBook(tun, ch).first) ?? all[0]; last = g; was = ch;
    out.push({ grip: g, set: { bar: i, ...(asked || st.view === 'shapes' ? set(all.indexOf(g)) : {}) } });
  }); return out.map((x, i) => ({ ...x, at: [x, out[mod(i + 1, out.length)]].flatMap(y => y.grip.notes.map(n => n.f)) }));      // every ring is a place of the next bar's grip
}); };
// How much of the neck to show. A hand is easier to read on thirteen frets than on twenty-two, so there are two places to stand, the ones Boxes uses, and no others: stepping to the grip next door leaves the neck where it is. A progression stands where every bar of it fits, so nothing slides away under the hands while it plays. What fits neither place gets the whole neck.
const SPAN = 13;
function part_(ctx, notes) {
  const { tun } = ctx, top = tun.frets - SPAN, fit = fs => !fs.length || top < 4 ? null : Math.max(...fs) <= SPAN ? { from: 0, to: SPAN } : Math.min(...fs) >= top ? { from: top, to: tun.frets } : null, own = notes.filter(n => n.solid || n.ring || n.role === 'colour').map(n => n.f), p = prog(ctx); if (!p) return fit(own);
  const all = fit(road(ctx, p).flatMap(x => x.at)); return all && own.every(f => f >= all.from && f <= all.to) || !all ? all : fit(own);
}
function whole(ctx) { const p = prog(ctx); if (!p) return []; const b = 60 / (ctx.state.tempo || 92), way = road(ctx, p); return way.length === p.bars.length ? [{ id: 'prog', name: 'Hear the progression', bpm: ctx.state.tempo || 92, loop: +(way.length * 4 * b).toFixed(3), steps: way.flatMap((x, i) => [...strum(x.grip, { t: i * 4 * b, d: 2 * b, gap: .02 }), ...strum(x.grip, { t: (i * 4 + 2) * b, d: 1.95 * b, v: .62, gap: .02 })]), follow: way.map((x, i) => ({ t: +(i * 4 * b).toFixed(3), set: x.set })) }] : []; }

// ---- The pages ----
// The grip the Chord book opens at.
const opens = (tun, ch) => { const b = bookOf(tun, ch); return b.fams.find(f => f.id === b.first.fam)?.grips[b.first.i]; };
const barWords = ctx => { const p = prog(ctx); return p ? `, bar ${(ctx.state.bar || 0) + 1} of ${p.bars.length}` : ''; }, titled = (ctx, ch) => ch.tones.every(t => ctx.key.has(t.pc)) ? `${ch.name} in ${keyWords(ctx.key)}` : `${ch.name} against ${keyWords(ctx.key)}`;
// What the rings are: every new note along the neck, or the whole of the next grip and which fingers need not lift for it.
const cueWords = (ch, nx) => { if (!nx) return null; if (same(ch, nx)) return `The next bar stays on ${nx.name}.`; const new_ = nx.tones.filter(t => !ch.by.has(t.pc)).map(t => t.name); return !new_.length ? `${nx.name} comes next, and all its notes are here already.` : new_.length === 1 ? `Every ring is ${new_[0]}, the one new note when ${nx.name} comes next.` : `The rings are ${list(new_)}, the new notes when ${nx.name} comes next.`; };
const FINGER = ['', 'index', 'middle', 'ring', 'little'], landWords = (ch, to, g, how) => {
  if (!to) return null; const { ch: nx, grip: z } = to; if (same(ch, nx)) return `The next bar stays on ${nx.name}.`; if (!z) return `${nx.name} comes next, and no one hand can hold it here.`; if (z.key === g.key) return `${nx.name} comes next, and it is this same grip under another name.`;
  const on = (x, k) => x.notes.filter(p => p.finger === k).map(p => keyOf(p.s, p.f)).join(), stay = [1, 2, 3, 4].filter(k => on(g, k) && on(g, k) === on(z, k)).map(k => FINGER[k]); return `The rings are ${how === 'fingers' ? 'the fingers for ' : ''}${nx.name}, which comes next${stay.length ? `, and your ${list(stay)} finger${stay.length > 1 ? 's' : ''} can stay down` : ''}.`;
};
function tones(ctx) {
  const { state: st, tun, key } = ctx, ch = now(ctx), nx = coming(ctx), notes = field(ctx, ch, { how: loud(st), next: nx }), on = notes.filter(n => n.solid), low1 = on.filter(n => n.role === 'root').sort((a, b) => a.midi - b.midi || a.f - b.f)[0], out = ch.tones.filter(t => !key.has(t.pc)).map(t => t.name), full = parent(key), g = opens(tun, ch), z = nx && !prog(ctx) && opens(tun, nx), up_ = climb(ctx, ch);
  const lines = [`${ch.name} is only ${num(ch.tones.length)} names, ${list(ch.tones.map(t => t.name))}, and this neck has ${on.length} places to find them.`];
  lines.push(cueWords(ch, nx) ?? (out.length ? ch.tones.every(t => full.has(t.pc)) ? `${list(out)} ${out.length > 1 ? 'are' : 'is'} not in ${keyWords(key)}: the chord borrows from the full ${keyWords(full)} scale.` : `${list(out)} ${out.length > 1 ? 'are' : 'is'} outside ${keyWords(key)}, which is what gives it an edge here.` : `Every diamond is ${low1.name}, the root, and the lowest is ${place(tun, low1)}.`));
  return { title: titled(ctx, ch) + barWords(ctx), caption: lines.join(' '), lean: lean(ctx), notes, ink: [], plays: [...whole(ctx), ...(g && z ? both(g, z, ch, nx) : []), ...(g ? heard(st, g, ch.name).slice(0, 1) : []), ...(up_.length ? [{ id: 'arpeggio', name: `Hear ${ch.name} up the neck`, bpm: pace(st), steps: up_ }] : [])], frets: null, key: legendOf(ctx, notes, ch, nx && `${nx.name} comes next`) };
}
// How a grip is held, which note is lowest, what it leaves out, and where a strum begins and ends.
function handWords(tun, g) {
  const by = new Map(); for (const p of g.notes) if (p.finger) by.set(p.finger, [...(by.get(p.finger) ?? []), p]); const free = g.notes.filter(p => !p.finger).length, [k, bar] = [...by].filter(([, ps]) => ps.length > 1).sort((a, b) => b[1].length - a[1].length)[0] ?? []; if (!by.size) return `No fingers at all: ${free === tun.n ? 'every string' : up(many(free, 'string')).toLowerCase()} ${free > 1 && free < tun.n ? 'ring' : 'rings'} ${tun.capo ? 'from the capo' : 'open'}.`;
  return bar ? `The ${FINGER[k]} finger lies flat across fret ${bar[0].f} and holds ${many(bar.length, 'string')} at once.` : `${up(many(by.size, 'finger'))}${free ? `, and ${many(free, 'open string')} ringing with ${by.size > 1 ? 'them' : 'it'}` : ', a string each'}.`;
}
const strumWords = (tun, g) => { const a = g.notes[0].s, z = g.notes.at(-1).s; return !a || a === z || tun.family === 'bass' ? null : `strum from ${stringNo(tun, a)}${z < tun.n - 1 ? ' to ' + stringNo(tun, z) : ''}`; }, begin = (tun, g, to) => {      // and where the next grip starts and stops, wherever that differs, on more strings or on fewer
  const w = strumWords(tun, g), plain = w ? [up(w) + '.'] : []; if (!to || tun.family === 'bass') return plain; const ends = x => [x.notes[0].s, x.notes.at(-1).s], [a, z] = ends(g), [a2, z2] = ends(to.grip), n = tun.n - 1; if (a === z || a2 === z2 || a === a2 && z === z2) return plain;
  const all = a === a2 && !a && z === n; return [all ? `Strum every string now, then stop at ${stringNo(tun, z2)}.` : `Strum from ${stringNo(tun, a)}${z < n ? ' to ' + stringNo(tun, z) : ''} now, then ${[a2 !== a && 'from ' + stringNo(tun, a2), z2 !== z && 'to ' + stringNo(tun, z2)].filter(Boolean).join(' ')}.`];
};
// "The lowest note is C, the root, so strum from string 5."
const lowWords = (tun, ch, g) => { const gone = ch.tones.filter(t => !g.notes.some(p => p.pc === t.pc)), b = g.bass, w = strumWords(tun, g), so = w && !gone.length && b.role === 'R' && g.notes.every(p => p.midi >= g.notes[0].midi); return [`The lowest note is ${b.name}, the ${say(b.role)}${gone.length ? `, and the ${list(gone.map(t => say(t.role)))} ${gone.length > 1 ? 'are' : 'is'} left out` : so ? ', so ' + w : ''}.`, ...(so ? [] : begin(tun, g))]; };
// With a chord on its way the caption is about the change. How this grip is held is told only when there is no strum to tell as well, so that it stays two sentences.
const about = (first, cue, rest) => cue ? cue.length > 1 ? cue : [first, ...cue] : [first, ...rest];
// One grip in front: its picture, the next grip ringed round it, and the strings it leaves out.
function hand(ctx, ch, g, wash = []) {
  const { state: st, tun } = ctx, how = near1(st), land = landing(ctx, g), to = land && !same(ch, land.ch) && land.grip ? land : null, ink = [...wash, ...crosses(tun, g)], notes = field(ctx, ch, { on: g, how, to, crossed: ink.filter(i => i.t === 'cross') }), frets = part_(ctx, notes), cue = landWords(ch, land, g, how);
  return { cue: cue && [cue, ...begin(tun, g, to)], lean: lean(ctx), notes, ink, frets, plays: [...whole(ctx), ...(to && !prog(ctx) ? both(g, to.grip, ch, to.ch) : []), ...heard(st, g, ch.name)], key: andHand(ctx, legendOf(ctx, notes, ch, to && `${to.ch.name} comes next`, 'in both: it stays'), { ink, notes, how, frets }) };
}
function shapes(ctx) {
  const { tun } = ctx, ch = now(ctx), { all, i, it } = shaped(ctx, ch); if (!it) return tones(ctx); const g = it.grip, root = g.notes.filter(p => p.pc === ch.pc).sort((a, b) => a.midi - b.midi)[0], after = all[i + 1], hinge = after && it.letter && after.letter ? g.notes.find(p => after.grip.frets[p.s] === p.f) : null, cells = [];
  for (let s = g.notes[0].s; s <= g.notes.at(-1).s; s++) cells.push({ s, from: Math.min(...g.notes.map(p => p.f)), to: g.hi }); const { cue, ...pic } = hand(ctx, ch, g, it.letter ? [{ t: 'wash', cells, tone: 'box:' + it.letter }] : []);
  const strum_ = strumWords(tun, g), there = strum_ && root.s === g.notes[0].s && g.notes.at(-1).s === tun.n - 1, lines = it.letter ? about(`${up(an(it.letter + ' shape'))} with its root on ${place(tun, root)}${there ? ', so strum from that string' : ''}.`, cue, [hinge ? `${hinge.pc === ch.pc && hinge.midi === root.midi ? 'That same note' : up(place(tun, hinge))} belongs to the ${after.letter} shape too, and that is the next one up.` : after ? after.letter ? `The next one up is the ${after.letter} shape, at fret ${after.grip.lo}.` : `The next one up is at fret ${after.grip.lo}, and it has no letter.` : 'That is as far as this neck goes, so the next one is back at the start.', ...(there ? [] : begin(tun, g))]) : about(handWords(tun, g), cue, lowWords(tun, ch, g));
  return { title: (it.letter ? `${ch.name}, ${it.letter} shape` : `${ch.name} ${ringing(tun, g) ? tun.capo ? 'at the capo' : 'with open strings' : 'at fret ' + g.lo}`) + barWords(ctx), caption: lines.join(' '), ...pic };
}
const FAMWORDS = { triad: g => `${up(many(g.notes.length, 'note'))} on ${many(g.notes.length, 'string')} side by side, nothing doubled.`, shell: (g, ch) => `A shell: ${list(ch.tones.filter(t => g.notes.some(p => p.pc === t.pc)).map(t => say(t.role)))}, just the notes that say what the chord is.`, drop2: () => 'Four notes on four strings side by side, with the second highest dropped an octave.', drop3: () => 'Four notes with a string skipped, so the lowest stands well clear of the rest.', power: () => 'Root and 5 with no 3, so it is neither major nor minor.', double: () => 'Two notes, which is often all a bass needs to name a chord.' };
function book(ctx) {
  const { tun } = ctx, ch = now(ctx), c = chosen(ctx, ch); if (!c) return tones(ctx); const g = c.grip, family = FAMWORDS[c.fam.id]?.(g, ch), { cue, ...pic } = hand(ctx, ch, g);
  return { title: titled(ctx, ch) + barWords(ctx), caption: about(family ?? handWords(tun, g), cue, c.fam.id === 'power' ? [handWords(tun, g), ...begin(tun, g)] : lowWords(tun, ch, g)).join(' '), ...pic };
}

// Two chords laid on one another. A note only in the first is a hexagon standing up, only in the second a hexagon on the paper, and one that stays keeps its own shape, ringed.
function change(ctx, { a, b, moves }, focus, crossed = []) {
  const { state: st, key } = ctx, how = st.labels === 'fingers' ? 'fingers' : loud(st), out = new Map(field(ctx, a, { on: { notes: [] }, how, quiet: true, crossed }).map(n => [keyOf(n.s, n.f), n])), ink = [], put = n => out.set(keyOf(n.s, n.f), n), only = focus === 'same';
  const labelled = (p, t) => write(how, t.name, t.role, p.finger), first = p => a.by.get(p.pc), second = p => b.by.get(p.pc);
  for (const m of moves) if (m.by) { const t = second(m.b); put(mark(m.b, 'other', false, t.name, degreeOf(key, m.b.pc), labelled(m.b, t), { finger: m.b.finger, ring: 'next', homeCue: m.b.pc === key.tpc && m.b.pc === b.pc })); if (!only) ink.push({ t: 'arc', a: [m.a.s, m.a.f], b: [m.b.s, m.b.f], kind: 'voice', tone: 'colour', text: (m.by > 0 ? '+' : '−') + Math.abs(m.by), arrow: true }); }
  for (const m of moves) { const t = first(m.a); if (m.by) put(mark(m.a, 'colour', !only, t.name, degreeOf(key, m.a.pc), labelled(m.a, t), { finger: m.a.finger, homeCue: m.a.pc === key.tpc && m.a.pc === a.pc })); else put(mark(m.a, roleOf(key, a, m.a.pc), true, t.name, degreeOf(key, m.a.pc), twice(how, t, second(m.b), m.a, m.b), { finger: m.a.finger, ring: 'held', homeCue: m.a.pc === key.tpc && m.a.pc === a.pc })); }
  const notes = inOrder(out.values()), only_ = (x, y, end) => `${moves.some(m => m.by && y.by.has(m[end].pc)) ? 'in' : 'only in'} ${x.name}`; return { notes, ink: [...ink, ...crossed], how, key: legend(notes, [['colour', !only, `${only_(a, b, 'a')}: it moves`], ['other', false, `${only_(b, a, 'b')}: it lands`, 'next'], ['root', true, `root of ${a.name}`], ['home', true, 'home'], ['tone', true, 'chord tone'], ['held', true, 'in both: it stays'], ['rest', false, lean(ctx) ? null : `rest of ${keyWords(key)}`]]) };
}
// "C stays put while E climbs one fret to F and G climbs two frets to A."
function moveWords(a, b, moves, tun, among = moves) {
  const kept_ = [...new Set(moves.filter(m => !m.by).map(m => a.by.get(m.a.pc).name))], go = [...new Map(moves.filter(m => m.by).map(m => [m.a.pc + ':' + m.by, m])).values()].map(m => `${a.by.get(m.a.pc).name}${tun && among.some(o => o.by !== m.by && o.a.pc === m.a.pc) ? ' on ' + stringNo(tun, m.a.s) : ''} ${m.by > 0 ? 'climbs' : 'sinks'} ${many(Math.abs(m.by), 'fret')} to ${b.by.get(m.b.pc).name}`), hold = `${list(kept_)} ${kept_.length > 1 ? 'stay' : 'stays'} put`;
  return !go.length ? 'Nothing has to move.' : kept_.length ? `${hold} while ${list(go)}.` : `${up(list(go))}.`;
}
// A whole grip can have more on the move than a sentence can carry, so then only the longest step is told.
const farWords = (a, b, go, tun, among) => { if (new Set(go.map(m => m.a.pc + ':' + m.by)).size < 4) return moveWords(a, b, go, tun, among); const m = go.reduce((x, y) => Math.abs(y.by) > Math.abs(x.by) ? y : x); return `The longest step is ${many(Math.abs(m.by), 'fret')}, ${a.by.get(m.a.pc).name} ${m.by > 0 ? 'up' : 'down'} to ${b.by.get(m.b.pc).name}.`; };
const turnWords = (a, b, moves) => { const p = moves.filter(m => !m.by).map(m => m.a).sort((x, y) => (a.by.get(x.pc).role === 'R') - (a.by.get(y.pc).role === 'R') || x.midi - y.midi).at(-1); if (!p) return null; const x = a.by.get(p.pc), y = b.by.get(p.pc); return x.role === y.role ? null : `${x.name} was the ${say(x.role)} of ${a.name} and is now the ${say(y.role)} of ${b.name}.`; };
const apart = moves => { const go = [...moves.filter(m => m.by)].sort((x, y) => x.a.midi - y.a.midi); return go.length ? [{ id: 'moves', name: 'Hear what moves', bpm: 90, steps: go.flatMap((m, i) => [step(i * 2.5 * beat, m.a, .95 * beat, .8), step((i * 2.5 + 1) * beat, m.b, 1.3 * beat, .85)]) }] : []; };
const apartWords = (a, b, where = '') => { const both = a.tones.filter(t => b.by.has(t.pc)).map(t => t.name); return both.length ? `No finger can stay where it is${where}, though ${a.name} and ${b.name} share ${list(both)}.` : `${a.name} and ${b.name} have no note in common, so every finger lifts.`; };
// The notes both chords share, and what the hand does about them.
function stayWords(a, stays) {
  const names = [...new Set(stays.map(m => a.by.get(m.a.pc).name))], many_ = names.length > 1, both = `${list(names)} ${many_ ? 'are' : 'is'} in both chords`, ks = new Set(stays.map(m => m.a.finger).filter(Boolean)); if (!ks.size) return `${both}, and ${stays.length > 1 ? 'the open strings hold them' : 'the open string holds it'}.`;
  return stays.some(m => m.a.finger !== m.b.finger) ? `${both}, though another finger has to take over.` : `${both}: leave ${ks.size > 1 ? 'those fingers' : 'that finger'} where ${ks.size > 1 ? 'they are' : 'it is'}.`;
}
function voices(ctx) {
  const v = lead(ctx) ?? lead(ctx, 'all'); if (!v) return tones(ctx); const { a, b, moves, cost } = v, focus = ctx.state.change, c = change(ctx, v, focus), stays = moves.filter(m => !m.by), most = Math.max(...moves.map(m => Math.abs(m.by))), lines = [];
  if (same(a, b)) lines.push(`${b.name} again, so nothing has to move.`);
  else if (focus === 'same') lines.push(stays.length ? stayWords(a, stays) : apartWords(a, b, ' on these strings'), turnWords(a, b, moves) ?? (stays.length ? '' : most < 4 ? 'It is a small lift all the same.' : ''));
  else if (focus === 'guide') lines.push(moveWords(a, b, moves), 'The 3 and the 7 carry the change by themselves.'); else lines.push(most > 5 && moves.every(m => Math.abs(m.by) > 1) ? `The nearest ${b.name} on these strings is up to ${many(most, 'fret')} away, so the whole hand travels.` : moveWords(a, b, moves), turnWords(a, b, moves) ?? (stays.length ? '' : `That is ${many(cost, 'fret')} in all, shared between ${many(moves.length, 'string')}.`));
  const frets = part_(ctx, c.notes); return { title: `${a.name} to ${b.name}${barWords(ctx)}`, caption: lines.filter(Boolean).join(' '), lean: lean(ctx), notes: c.notes, ink: c.ink, plays: [...whole(ctx), ...both(v.from, v.to, a, b), ...apart(moves)], frets, key: andHand(ctx, c.key, { ...c, frets }) };
}
function common(ctx) {
  const v = staying(ctx); if (!v.all.length) { const t = tones({ ...ctx, state: { ...ctx.state, view: 'tones', symbol: null, prog: null, deg: 0, sevenths: false, next: null } }), g = opens(ctx.tun, v.a), z = opens(ctx.tun, v.b), both_ = v.a.tones.filter(t => v.b.by.has(t.pc)).map(t => t.name); return { ...t, plays: [...(g && z ? both(g, z, v.a, v.b) : []), ...t.plays], caption: `I know no grip of ${v.a.name} here that ${both_.length ? `can hold ${list(both_)} still and reach ${v.b.name}` : `turns into ${v.b.name} under one hand`}. The chord tones are here to look at.` }; }
  const { a, b, moves } = v, stays = moves.filter(m => !m.by), go = moves.filter(m => m.by), c = change(ctx, v, 'common', crosses(ctx.tun, v.from)), frets = part_(ctx, c.notes), held = up(many(stays.length, 'string')); return { title: `What stays from ${a.name} to ${b.name}`, caption: [stays.length ? !go.length ? 'Every string holds still.' : `${held} ${stays.length > 1 ? 'hold' : 'holds'} still, and ${go.length === 1 ? `only ${stringNo(ctx.tun, go[0].a.s)} moves` : `the other ${num(go.length)} move`}.` : apartWords(a, b), farWords(a, b, go, ctx.tun, moves), ...begin(ctx.tun, v.from)].join(' '), notes: c.notes, ink: c.ink, plays: [...both(v.from, v.to, a, b), ...apart(moves)], frets, key: andHand(ctx, c.key, { ...c, frets }) };
}
function name(ctx) {
  const { tun, key, state: st } = ctx, { held, hits } = named(ctx), best = hits[0], notes = new Map(ctx.places.filter(p => key.has(p.pc)).map(p => [keyOf(p.s, p.f), mark(p, 'passing', false, nameOf(key, p.pc), degreeOf(key, p.pc), [nameOf(key, p.pc), null])])), call = p => best?.by.get(p.pc)?.name ?? nameOf(key, p.pc);
  for (const p of held) { const t = best?.by.get(p.pc); notes.set(keyOf(p.s, p.f), mark(p, best ? roleOf(key, best, p.pc) : p.pc === key.tpc ? 'home' : 'tone', true, call(p), degreeOf(key, p.pc), best ? [t.role, t.name] : [call(p), null], { homeCue: !!best && p.pc === best.pc && p.pc === key.tpc })); }
  const up_ = [...held].sort((a, b) => a.midi - b.midi), names = [...new Set(up_.map(call))], frets = Array(tun.n).fill(null); for (const p of held) frets[p.s] = p.f; const fingers = held.length ? fingersFor(tun, frets) : null; let title = 'Name a chord', lines;
  if (!held.length) lines = ['Tap one place on each string you want. I’ll tell you what the notes add up to.'];
  else if (held.length === 1) { title = names[0]; lines = [`One note so far, ${names[0]} on ${place(tun, held[0])}.`, 'Two more and it can be a chord.']; }
  else if (best) {
    const parts = best.tones.filter(t => held.some(p => p.pc === t.pc)), gone = best.tones.filter(t => !held.some(p => p.pc === t.pc)), more = hits.slice(1).filter(h => h.tones.every(t => held.some(p => p.pc === t.pc))).slice(0, 2).map(h => h.name); title = best.name; lines = [`${list(parts.map((t, i) => i ? `${t.name} the ${say(t.role)}` : `${t.name} is the ${say(t.role)}`))}.`];
    lines.push(more.length ? `The same notes also read as ${more.join(' or ')}, depending on which one you hear as home.` : !fingers ? 'No single hand reaches all of it, so play it a note at a time.' : gone.length ? `The ${list(gone.map(t => say(t.role)))} ${gone.length > 1 ? 'are' : 'is'} missing, and the name stands without ${gone.length > 1 ? 'them' : 'it'}.` : best.bass ? `${call(up_[0])} is the lowest note, which is what the slash is for.` : `The lowest note is ${call(up_[0])}, the root.`);
  }
  else if (names.length === 1) { title = `${names[0]}, ${many(held.length, 'time')}`.replace('two times', 'twice'); lines = ['The same name in every place, so there is no chord yet.', 'Add a different note.']; }
  else if (names.length === 2) { const x = up_[0], y = up_.find(p => p.pc !== x.pc); title = list(names); lines = [`${call(x)} up to ${call(y)} is ${distance(key, x, y)}.`, 'A third name would make it a chord.']; }
  else { title = 'No common name'; lines = [`${list(names)} do not add up to a chord the Chord book knows.`, 'Move one note a fret and the name may appear.']; }
  const all = inOrder(notes.values()), g = held.length ? { notes: held } : null, call_ = best?.name ?? (names.length < 3 ? list(names) : 'these notes'); return { title, caption: lines.join(' '), notes: all, ink: [], plays: g ? heard(st, g, call_).slice(0, held.length) : [], frets: null, key: legend(all, [['root', true, best?.pc === key.tpc ? 'chord root, and home' : 'chord root'], ['home', true, best ? 'home, in the chord' : 'home'], ['tone', true, best ? 'chord tone' : 'what you hold'], ['passing', false, held.length ? `rest of ${keyWords(key)}` : keyWords(key)]]) };
}
const PAGES = { tones, shapes, book, voices, common, name };
export const view = ctx => (PAGES[ctx.state.view] ?? book)(ctx);

// ---- What the player can change ----
const LISTED = [['book', 'Chord book', 'Any chord, every way to play it', 'One chord'], ['shapes', 'Shapes', 'The grips one hand can hold, one after another up the neck', 'One chord'], ['tones', 'Chord tones', 'Where the chord lives along the neck', 'One chord'], ['voices', 'Voice leading', 'How each note moves to the next chord', 'Two chords'], ['common', 'What stays', 'One grip, and the strings that can hold still', 'Two chords'], ['name', 'Name a chord', 'Tap any notes and find out what they make', 'Your own notes']];
const LABELS = [['fingers', 'Fingers', 'Which finger plays it'], ['notes', 'Notes', 'Letter names'], ['degrees', 'Degrees', 'Numbers from the root of the chord'], ['both', 'Both', 'Name with its number'], ['none', 'No labels', 'Keep the markers without names or numbers']];
const voicingNear = (ctx, set) => { const c = { ...ctx, state: { ...ctx.state, ...set } }, was = ctx.state.view === 'voices' ? lead(ctx)?.from.mid ?? 5 : 5, v = lead({ ...c, state: { ...c.state, view: 'voices' } }); return v ? v.all.indexOf(near(v.all, was)) : 0; };
// The same grip of the home chord, with another chord to change to.
const stayOn = (ctx, to) => { const w = staying(ctx); return w.all.length ? Math.max(0, stay(ctx.tun, w.a, to).findIndex(x => x.from.key === w.from.key)) : 0; };
const guidable = ctx => { const [a, b] = pairOf(ctx, 'guide'); return [a, b].every(c => part(c, /^♭?3$/) != null && part(c, /^(♭|𝄫)?7$/) != null) && !!lead(ctx, 'guide'); };
const loadOf = (tun, ch) => opens(tun, ch)?.notes.map(p => ({ s: p.s, f: p.f })) ?? [];

// The seven chords of the key, always first. Choosing one also plays it, and in Shapes and the Chord book the hand goes to its nearest grip, the one that would be ringed for it. A chord from outside the key is none of the seven, so the row still says its name.
// In a progression the row is built as triads or as sevenths, whichever more of its bars are, so that the bar's own chord is among them and shows as chosen.
function chordRow(ctx) {
  const { state: st, key, tun } = ctx, v = st.view, p = prog(ctx), three = v === 'common' || v === 'voices' && st.change !== 'guide', here = z => p.bars.filter((_b, i) => [0, 1, 2, 3, 4, 5, 6].some(d => same(inKey(key, d, z), barOf(key, p, i)))).length, more7 = p && v !== 'voices' ? here(true) - here(false) : 0, seven = v === 'voices' && !three || !three && (more7 ? more7 > 0 : st.sevenths), all = Array.from({ length: 7 }, (_x, d) => inKey(key, d, seven)), row = (name_, hear, f, { more = [], on: was } = {}) => { const its = [...all.map((c, d) => { const [on, set, x] = f(c, d); return item(d, c.name, on, set, { sub: c.roman, hear, ...x }); }), ...more]; return control('deg', name_, 'choice', its, its.some(i => i.on) ? undefined : was?.name); };
  if (v === 'common') { const s = staying(ctx), t = twin(key); return row('Change to', 'change', (c, d) => [d === s.n, { next: d, symbol: null, grip: d ? stayOn(ctx, c) : 0 }, d ? null : { off: 'This is the chord it starts from' }], { more: t ? [item('twin', t.name, s.n == null, { next: null, symbol: symbolOf(t), grip: stayOn(ctx, t) }, { sub: t.roman, hear: 'change' })] : [] }); }
  if (v === 'voices') { const a = pairOf(ctx)[0]; return row('From', 'change', (c, d) => { const set = { deg: d, symbol: null, prog: null, bar: 0, next: st.next === d || p ? null : st.next }; return [same(c, a), { ...set, grip: voicingNear(ctx, set) }]; }, { on: a }); }
  if (v === 'name') { const { held, hits: [best] } = named(ctx), here = JSON.stringify(held.map(p => ({ s: p.s, f: p.f }))), loads = all.map(c => loadOf(tun, c)), its = loads.findIndex(x => JSON.stringify(x) === here), at = its >= 0 ? its : all.findIndex(c => best && best.pc === c.pc && best.q.id === c.q.id); return row('Start from', 'strum', (_c, d) => [d === at, { deg: d, held: loads[d] }]); }
  const ch = now(ctx), g = v === 'shapes' ? shaped(ctx, ch).it?.grip : v === 'book' ? chosen(ctx, ch)?.grip : null, hand_ = c => { if (!g || same(c, ch)) return null; const o = offers(ctx, c); return o.all.length ? o.set(o.all.indexOf(nearest(o.all, g))) : null; };
  return row('Chord', 'strum', (c, d) => [same(c, ch), { deg: d, ...(p ? { sevenths: seven } : {}), symbol: null, prog: null, bar: 0, next: st.next === d ? null : st.next, ...hand_(c) }], { on: ch });
}
// Any chord at all, from its root, its type and the ways to play it, in one list that stays open while all three are chosen.
const PLAINER = { Triads: 'Plain', Sevenths: 'With a seventh' };
function anyChord(ctx, ch, sym, fam, ways) {
  const { key } = ctx, types = BOOK.PICK.map(id => BOOK.QBY.get(id)), roots = Array.from({ length: 12 }, (_x, k) => { const pc = mod(key.tpc + k, 12), sp = rootSp(key, pc, ch.q); return item('root-' + pc, show(sp), pc === ch.pc, sym(sp, ch.q), { group: 'Root', sub: key.has(pc) ? 'In ' + keyWords(key) : 'Outside ' + keyWords(key) }); });
  return { ...control('any', 'Any chord', 'menu', [...roots, ...BOOK.GROUPS.flatMap(gr => types.filter(t => t.grp === gr)).map(t => item('type-' + (t.id || 'major'), chord(ch.root, t).name, t.id === ch.q.id, sym(ch.root, t), { sub: up(t.name), group: PLAINER[t.grp] ?? t.grp })), ...ways], !fam ? ch.name : `${ch.name}, ${fam.name[0].toLowerCase()}${fam.name.slice(1)}`), multi: true };
}
const BEATS = [40, 50, 60, 66, 72, 80, 88, 92, 100, 108, 116, 126, 138, 152, 168, 184, 208], beats = v => (BEATS.includes(v) ? BEATS : [...BEATS, v].sort((a, b) => a - b)).map(b => item(b, String(b), b === v, { tempo: b }));
// What the stepper for the grip steps through, by name.
const dial = ctx => {
  const { state: st, tun } = ctx; if (st.view === 'shapes') return gripNames(tun, shaped(ctx).all.map(x => x.grip), 'full'); if (st.view === 'book') { const c = chosen(ctx); return c ? gripNames(tun, c.all, c.fam.id) : []; }
  return st.view === 'common' ? gripNames(tun, staying(ctx).all.map(x => x.from)) : (lead(ctx) ?? lead(ctx, 'all'))?.all.map(g => st.change === 'guide' ? `${g.bass.role} lowest` : INVERSION[g.inv]) ?? [];
};
// That stepper carries a field of its own, widest: the longest name it has in any bar of the progression, or in What stays with any chord to go to. The page keeps room for it, so nothing beside it moves while the bars go by. It is the same text in every bar, and stays so when a grip is stepped, which in the Chord book can hand one bar's kind of grip to all the others.
// How wide a name is in the page’s letters, near enough to tell which of two is the wider.
const breadth = t => [...t].reduce((n, c) => n + (c === ' ' ? .2 : /[ijl,.]/.test(c) ? .26 : /[frt1♯♭°]/.test(c) ? .37 : /[A-Zmw]/.test(c) ? .74 : .58), 0), widest = (ctx, p) => memo(['widest', tk(ctx.tun), ctx.state.tonic, ctx.state.scale, p?.id, ctx.state.view, ...(ctx.state.view === 'voices' ? [ctx.state.set, ctx.state.change] : ctx.state.view === 'book' ? [ctx.state.shape, ctx.state.inversion] : [])].join(':'), () => {
  const at = set => ({ ...ctx, state: { ...ctx.state, ...set } }), each = p ? p.bars.map((_b, bar) => ({ bar })) : [1, 2, 3, 4, 5, 6, null].map(next => next ? { next, symbol: null } : { symbol: 'twin' }), kinds = ctx.state.view === 'book' ? [...new Set([ctx.state.shape, ...each.map(b => chosen(at({ ...b, shape: null }))?.fam.id)])] : [ctx.state.shape];
  return each.flatMap(b => kinds.flatMap(shape => dial(at({ ...b, shape })))).reduce((a, b) => breadth(b) > breadth(a) + .001 ? b : a, '');
});
export function bars(ctx) {
  const { state: st, key, tun } = ctx, v = st.view, p = prog(ctx), one = ONE.includes(v), ch = one ? now(ctx) : null, out = [chordRow(ctx)], noSets = !setsOf(tun).length && 'Needs three strings side by side';
  // Going from one page to another keeps the chord, and between Shapes and the Chord book the grip in the hand too.
  const g = p ? null : v === 'shapes' ? shaped(ctx, ch).it?.grip : v === 'book' ? chosen(ctx, ch)?.grip : null, sameGrip = id => { if (id === 'shapes') return { shape: g && shapesOf(tun, ch).find(x => x.grip.key === g.key)?.id || null }; const b = bookOf(tun, ch), f = g && b.fams.find(f => f.grips.some(x => x.key === g.key)), i = f ? f.grips.findIndex(x => x.key === g.key) : 0; return f && !(f.id === b.first.fam && i === b.first.i) ? { shape: f.id, grip: i, inversion: 'all' } : { shape: null, grip: 0 }; };
  const plainly = v === 'common' ? { symbol: null } : {}, to = id => id === v ? { view: id } : { ...plainly, ...(id === 'voices' ? { view: id, set: 0, change: 'all', next: one ? st.next : null, ...(one ? {} : { deg: st.deg }), grip: voicingNear(ctx, { set: 0, change: 'all', next: one ? st.next : null, view: 'voices' }) } : id === 'common' ? { view: id, next: null, symbol: null, grip: 0 } : id === 'name' ? { view: id } : { view: id, ...(one ? {} : { next: null }), ...(id === 'tones' ? {} : one ? sameGrip(id) : { shape: null, grip: 0 }) }) };
  out.push(control('view', 'Show', 'choice', LISTED.map(([id, n, sub, group]) => item(id, n, v === id, to(id), { sub, group, off: id === 'voices' && noSets || null }))));
  // The row leaves out what cannot be used. A progression sets every chord, its size and the one after it, and a type chosen from the list has its own size.
  if (one && !p && !st.symbol || v === 'name') out.push(control('size', 'Chord size', 'choice', [[false, 'Triads'], [true, 'Sevenths']].map(([x, n]) => item(x ? 'sevenths' : 'triads', n, !!st.sevenths === x, { sevenths: x }))));
  const steady = c => p || v === 'common' ? { ...c, widest: widest(ctx, p) } : c;
  if (v === 'shapes') { const { all, i } = shaped(ctx, ch), letters = all[0]?.letter && all.some(x => x.letter !== all[0].letter), names = dial(ctx); out.push(steady(control('shape', letters ? 'Shape' : 'Grip', 'stepper', all.map((x, k) => item(x.id, names[k], k === i, { shape: x.id }, { sub: gripSub(x.grip) }))))); }
  if (v === 'book') {
    const c = chosen(ctx, ch), q = ch.q, sym = (sp, qual) => { const next = chord(sp, qual), d = [0, 1, 2, 3, 4, 5, 6].find(k => [false, true].some(z => same(inKey(key, k, z), next))); if (d != null) { const z = [st.sevenths, !st.sevenths].find(x => same(inKey(key, d, x), next)); return { symbol: null, deg: d, sevenths: !!z }; } return { symbol: symbolOf(next) }; };      // a chord of the key goes back to being one
    if (c) {
      out.push(steady(control('grip', 'Grip', 'stepper', dial(ctx).map((n, k) => item(k, n, k === c.i, { shape: c.fam.id, grip: k }, { sub: gripSub(c.all[k]) })))));
      const has = id => c.book.fams.find(f => f.id === id), own = !st.symbol && !st.sevenths, why = id => has(id) ? null : ch.bass ? 'Its bass note is fixed' : id === 'triad' ? `${ch.name} has no 3 to build one on` : id === 'power' ? part(ch, /^5$/) == null ? `${ch.name} has no plain 5` : tun.family === 'bass' ? 'The double stops hold its root and 5' : 'No room for it on this tuning' : own ? null : id === 'shell' ? ch.tones.length > 4 ? `It would leave out the ${ch.tones.at(-1).role} that names this chord` : ch.tones.some(t => /^[♭♯]5$/.test(t.role)) ? 'It would leave out the fifth that names this chord' : part(ch, /7$/) == null ? 'Needs a seventh' : 'No room for it on this tuning' : ch.tones.length < 4 ? 'Needs a seventh' : 'No room for it on this tuning';
      const ids = FAMILY.filter(id => has(id) || ['triad', 'shell', 'drop2', 'power'].includes(id)), grow = id => { if (has(id) || !own) return null; const big = inKey(key, st.deg, true); return bookOf(tun, big).fams.some(f => f.id === id) ? { sevenths: true, shape: id, grip: 0, inversion: 'all' } : null; };      // a triad has no seventh, so asking for a shell brings in the chord's own
      if (TURNS.includes(c.fam.id)) out.push(control('inversion', 'Inversion', 'menu', [['all', 'All'], ['root', 'Root'], ['1st', '1st'], ['2nd', '2nd'], ...(c.fam.id === 'triad' ? [] : [['3rd', '3rd']])].map(([id, n]) => { const gs = id === 'all' ? c.fam.grips : c.fam.grips.filter(g => g.inv === id); return item(id, n, id === c.turned, { shape: c.fam.id, inversion: id, grip: gs.length ? gs.indexOf(near(gs, c.grip.mid)) : 0 }, { off: gs.length ? null : 'None within reach here' }); })));
      if (!p) out.push(anyChord(ctx, ch, sym, c.fam, ids.map(id => { const f = has(id), g = grow(id); return item('fam-' + id, f?.name ?? TITLES[id], id === c.fam.id, f ? { shape: id, grip: f.grips.indexOf(near(f.grips, c.grip.mid)), inversion: 'all' } : g ?? { shape: null, grip: 0 }, { group: 'Ways to play it', off: f || g ? null : why(id) ?? 'No seventh fits it here', sub: f ? `${up(many(f.grips.length, 'grip'))} of ${ch.name} on this neck` : g ? `With its 7, as ${inKey(key, st.deg, true).name}` : null }); })));
    } else if (!p) out.push(anyChord(ctx, ch, sym, null, []));
  }
  if (v === 'voices') {
    const s = lead(ctx) ?? lead(ctx, 'all'), d2 = goes(st.deg, st.next), seven = st.change === 'guide'; if (!p) out.push(control('next', 'To', 'menu', Array.from({ length: 7 }, (_x, d) => { const c = inKey(key, d, seven); return item(d, c.name, d === d2, { next: d }, { sub: c.roman, off: s && same(c, s.a) ? 'It starts here' : null }); })));
    if (s) { const names = dial(ctx); out.push(steady(control('grip', 'Voicing', 'stepper', s.all.map((g, k) => item(k, names[k], k === s.i, { grip: k }, { sub: 'Frets ' + g.notes.map(n => n.f).join(' ') }))))); out.push(control('set', 'Strings', s.sets.length > 4 ? 'menu' : 'choice', s.sets.map((x, k) => item(k, x.name, x === s.set, { set: k, grip: voicingNear(ctx, { set: k }) }, { sub: x.sub, off: voicings(tun, s.a, x).length ? null : 'No room for it there' })))); }
    out.push(control('change', 'Focus', 'menu', [['all', 'Every voice', 'Each note of the chord and where it goes'], ['same', 'Shared notes', 'The notes both chords have, held in place'], ['guide', 'Guide tones', 'The 3 and the 7, on two strings']].map(([id, n, sub]) => item(id, n, st.change === id, { change: id, ...((id === 'guide') !== seven ? { grip: voicingNear(ctx, { change: id }) } : {}) }, { sub, off: id === 'guide' && !guidable(ctx) ? 'These chords have no sevenths' : null }))));
  }
  if (v === 'common') { const s = staying(ctx); if (s.all.length) { const names = dial(ctx); out.push(steady(control('grip', 'Grip', 'stepper', s.all.map((x, k) => { const n = x.moves.filter(m => !m.by).length; return item(k, names[k], k === s.i, { grip: k }, { sub: `${n ? up(many(n, 'string')) : 'Nothing'} stay${n > 1 ? '' : 's'}` }); })))); } }
  if (v === 'name') { const { held } = named(ctx); out.push(control('clear', 'Held notes', 'choice', [item('clear', 'Clear', false, { held: [] }, { off: held.length ? null : 'Nothing is held' })], held.length ? many(held.length, 'note') : 'None')); }
  if (one || v === 'voices') {
    out.push(control('prog', 'Progression', 'menu', [item('none', 'None', !p, { prog: null, bar: 0 }), ...PROGS.map(x => { const fits = x.scales.includes(key.scale.id), three = v === 'voices' && !(st.change === 'guide' && fits && guidable({ ...ctx, state: { ...st, prog: x.id, bar: 0 } })); return item(x.id, x.name, p === x, first(ctx, x), { sub: fits ? [...new Set(x.bars.map((_b, i) => barOf(key, x, i, three).name))].join(' ') : null, off: fits ? null : x.need }); })]));
    if (p) { const way = road(ctx, p); out.push(control('bar', 'Bar', 'stepper', p.bars.map((_b, i) => { const c = barOf(key, p, i, v === 'voices' && st.change !== 'guide'); return item(i, `Bar ${i + 1}`, i === (st.bar || 0), way.length === p.bars.length ? way[i].set : { bar: i }, { sub: `${c.name}, ${c.roman}` }); }))); out.push(control('tempo', 'Tempo', 'stepper', beats(st.tempo || 92))); }
  }
  if (one && !p) { const all = Array.from({ length: 7 }, (_x, d) => inKey(key, d, st.sevenths)); out.push(control('next', 'Next chord', 'menu', [item('off', 'Off', st.next == null, { next: null }), ...all.map((c, d) => item(d, c.name, st.next === d, { next: d }, { sub: c.roman, off: same(c, ch) ? 'It is on the neck now' : null }))])); }
  if (v !== 'name') { const k = v === 'shapes' || v === 'book' ? 'boxLabels' : 'labels', how = k === 'boxLabels' ? near1(st) : st.labels === 'fingers' && v !== 'tones' ? 'fingers' : loud(st); out.push(control('labels', 'Labels', 'menu', LABELS.map(([id, n, sub]) => item(id, n, how === id, { [k]: id }, { sub, off: id === 'fingers' && v === 'tones' ? 'Open Shapes or the Chord book' : null })))); }
  return out;
}
// A grip is called by its shape and where it sits, or by its strings when it has only some of them.
const gripName = (tun, fam, g) => { const at = ringing(tun, g) ? tun.capo ? 'at the capo' : 'open' : 'fret ' + g.lo; return /open|full/.test(fam) ? g.letter ? `${glyph(g.letter)} shape, ${at}` : up(at) : `${setName(tun, g.notes.map(p => p.s))}, ${at}`; }, gripSub = g => g.inv ? INVERSION[g.inv] : `Lowest note ${g.bass.name}`;
// Grips that would share a name are told apart by their lowest note, or by how many strings they use, or else by their frets.
const gripNames = (tun, gs, fam) => { const plain = gs.map(g => gripName(tun, fam ?? g.fam, g)), ways = [g => 'lowest note ' + g.bass.name, g => many(g.notes.length, 'string'), g => g.frets.map(f => f ?? 'x').join(' ')]; return plain.map((n, k) => { const kin = gs.filter((_g, j) => plain[j] === n); return kin.length < 2 ? n : `${n}, ${ways.find(w => new Set(kin.map(w)).size === kin.length)(gs[k])}`; }); };
function first(ctx, p) { const c = { ...ctx, state: { ...ctx.state, prog: p.id, bar: 0 } }, w = p.scales.includes(ctx.key.scale.id) ? road(c, p)[0]?.set : null; return { prog: p.id, symbol: null, next: null, bar: 0, ...w }; }

// ---- What the page asks for ----
export function settle(ctx) {
  const was = ctx.state, st = { ...was }, c = { ...ctx, state: st }, { tun, key } = ctx, whole_ = (x, n) => Number.isInteger(x) && x >= 0 && x < n; if (!PAGES[st.view]) st.view = 'book';
  if (st.prog != null && !PROGS.some(p => p.id === st.prog && p.scales.includes(key.scale.id))) st.prog = null; const p = PROGS.find(x => x.id === st.prog); st.bar = p ? mod(Number.isInteger(st.bar) ? st.bar : 0, p.bars.length) : 0;
  if (st.then != null) { const t = st.view === 'voices' && st.symbol && !p && read(st.then); st.then = t ? symbolOf(t) : null; } if (st.symbol != null) { const ch = read(st.symbol); const t = ch && st.view === 'common' && ['', 'm'].includes(ch.q.id) && twin(key); st.symbol = ch && st.view !== 'common' ? symbolOf(ch) : t ? symbolOf(t) : null; if (t) st.next = null; } if (st.next != null && !whole_(st.next, 7) || st.view === 'common' && st.next === 0 || st.view === 'voices' && st.next === st.deg && !p) st.next = null; if (st.next != null && ONE.includes(st.view) && !p && same(now(c), inKey(key, st.next, st.sevenths))) st.next = null;
  const held = tidy(tun, st.held); if (JSON.stringify(held) !== JSON.stringify(st.held)) st.held = held; if (!whole_(st.set, Math.max(1, setsOf(tun).length))) st.set = 0; if (!Number.isInteger(st.grip) || st.grip < 0) st.grip = 0; if (!['all', 'same', 'guide'].includes(st.change)) st.change = 'all';
  if (st.view === 'shapes' && st.shape != null) { const all = shapesOf(tun, now(c)); if (!all.some(x => x.id === st.shape)) st.shape = all.length ? near(all, midOf(tun, String(st.shape))).id : null; }
  if (st.view === 'book') { const b = bookOf(tun, now(c)); const has = b => b.fams.some(f => f.id === st.shape); if (has(b) || p && p.bars.some((_b, i) => has(bookOf(tun, barOf(key, p, i))))) st.grip = chosen(c)?.i ?? 0; else { st.shape = null; st.grip = 0; } }      // a family that only some bars of a progression have is still the one asked for when those bars come round
  if (st.view === 'voices') { if (st.change === 'guide' && !guidable(c)) st.change = 'all'; const v = lead(c); st.grip = v ? v.i : 0; } if (st.view === 'common') st.grip = staying(c).i;
  const fix = {}; for (const k of ['view', 'prog', 'bar', 'symbol', 'then', 'next', 'held', 'set', 'grip', 'change', 'shape']) if (JSON.stringify(st[k]) !== JSON.stringify(was[k])) fix[k] = st[k]; return fix;
}
// Name a chord: a place joins or leaves, one to a string. Elsewhere, touching a note outside the hand brings the nearest grip that holds it.
export function touch(ctx, s, f) {
  const { state: st, tun } = ctx, v = st.view; if (!playable(tun, s, f)) return null; if (v === 'name') { const held = tidy(tun, st.held); return { held: held.some(p => p.s === s && p.f === f) ? held.filter(p => p.s !== s) : [...held.filter(p => p.s !== s), { s, f }].sort((a, b) => a.s - b.s) }; }
  const has = g => g.frets[s] === f, toward = (all, mid) => { const with_ = all.filter(x => has(x.grip ?? x.from ?? x)); return with_.length ? with_.reduce((a, b) => Math.abs((b.grip ?? b.from ?? b).mid - mid) < Math.abs((a.grip ?? a.from ?? a).mid - mid) ? b : a) : null; };
  if (v === 'shapes') { const { all, it } = shaped(ctx); if (!it || has(it.grip)) return null; const x = toward(all, it.grip.mid); return x && { shape: x.id }; }
  if (v === 'book') { const c = chosen(ctx); if (!c || has(c.grip)) return null; const x = toward(c.all, c.grip.mid); if (x) return { shape: c.fam.id, grip: c.all.indexOf(x) }; for (const fam of c.book.fams) { const y = toward(fam.grips, c.grip.mid); if (y) return { shape: fam.id, inversion: 'all', grip: fam.grips.indexOf(y) }; } return null; }
  if (v === 'voices') { const w = lead(ctx); if (!w || has(w.from) || has(w.to)) return null; const x = toward(w.all, w.from.mid); return x && { grip: w.all.indexOf(x) }; }
  if (v === 'common') { const w = staying(ctx); if (!w.all.length || has(w.from) || has(w.to)) return null; const x = toward(w.all, w.from.mid); return x && { grip: w.all.indexOf(x) }; } return null;
}
export function ahead(ctx) {
  const { state: st } = ctx, v = st.view, all = bars(ctx), by = (id, n) => { const c = all.find(b => b.id === id), live = c?.items.filter(i => !i.off) ?? [], i = live.findIndex(x => x.on); return live.length > 1 && (i >= 0 || n > 0) ? live[mod(i + n, live.length)].set : null; }, deg = d => all[0].items[mod(d, 7)], go = d => deg(d).off ? null : deg(d).set, four = goes(st.deg, null);
  const out = prog(ctx) ? [by('bar', 1), by(v === 'shapes' ? 'shape' : 'grip', 1), by('bar', 2), by('bar', -1)] : st.next != null && ONE.includes(v) ? [go(st.next), by(v === 'shapes' ? 'shape' : 'grip', 1), by('view', 1)] : v === 'tones' ? [go(four), go(0), go(4), by('size', 1), go(5), by('view', -2)] : v === 'shapes' ? [by('shape', 1), by('shape', -1), go(four), go(0), go(4), by('shape', 2)] : v === 'book' ? [by('grip', 1), by('grip', -1), by('grip', 2), go(four), go(0)] : v === 'voices' ? [onward(ctx), by('grip', 1), by('grip', -1), by('change', 1), by('set', 1)] : v === 'common' ? [by('deg', 1), by('deg', -1), by('grip', 1), by('grip', -1)] : [];
  const seen = new Set(), here = JSON.stringify(st); return out.filter(x => { if (!x || JSON.stringify({ ...st, ...x }) === here) return false; const k = JSON.stringify(x); return !seen.has(k) && seen.add(k); }).slice(0, 6);
}
const onward = ctx => { const v = lead(ctx); if (!v || prog(ctx)) return null; const d = goes(ctx.state.deg, ctx.state.next); return { deg: d, next: null, grip: v.land }; };      // the second chord becomes the first, and the hand stays where it landed
