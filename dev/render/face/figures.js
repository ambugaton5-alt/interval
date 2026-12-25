// The figures in the lessons, for the one neck. A lesson keeps three kinds: an example (written notes, in versions), a lab (states you step through) and a lens (a way of looking at the neck).
// Each becomes either { views } with something raised in every one of them, or { state } for a lens, which is a choice this page already has in Show. Pure: no page, no sound.
// Nothing is worked out again here. The lesson's own places, names and words are used, and a figure that cannot be shown truthfully says why instead.
import * as model from './model.js'; import * as menu from './menu.js'; import { INSTRUMENTS, makeKey, nameOf, degreeOf, parse, ascii, show, mod, tuningFor, once, keyOf } from './kit.js';
const say = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').trim(), cap = t => t && t[0].toUpperCase() + t.slice(1), pcOf = t => { const s = t && parse(t); return s ? mod([0, 2, 4, 5, 7, 9, 11][s.letter] + s.acc, 12) : null; }, uni = t => t && String(t).replace(/([A-G])bb/g, '$1𝄫').replace(/([A-G])b/g, '$1♭').replace(/([A-G])#/g, '$1♯').replace(/^b(\d)/, '♭$1').replace(/^#(\d)/, '♯$1').replace('♭♭', '𝄫').replace('♯♯', '𝄪');
const SCALE = { minorPentatonic: 'minorPentatonic', majorPentatonic: 'majorPentatonic' }, scaleOf = id => model.clean({ scale: SCALE[id] ?? id }).scale === (SCALE[id] ?? id) ? SCALE[id] ?? id : null;
// The instrument and tuning a figure was written for, by its open strings.
const RIGS = once(() => { const m = new Map(); for (const inst of INSTRUMENTS) for (const i of model.controls(model.clean({ inst })).find(c => c.id === 'tuning').items) { const t = tuningFor(inst, i.id ?? i.set.tuning, 0), k = t.open.map((m, s) => m + (t.starts?.[s] || 0)).join(); if (!m.has(k)) m.set(k, { inst, tuning: i.set.tuning }); } return m; });
const named = { standard: 'guitar', bassStandard: 'bass', ukuleleHighG: 'ukulele', banjoOpenG: 'banjo' };
export const rigOf = (open, id) => open ? RIGS().get(open.join()) ?? null : id && named[id] ? { inst: named[id], tuning: id } : id ? null : { inst: 'guitar', tuning: 'standard' };

// One picture of the neck from chosen places. want: { rig, capo, tonic, scale, root, on: [[string, fret, name?]], faint, line, was (keys that stood here before), labels, title, caption, steps }
export function picture(st, w) {
  const base = model.scene(model.clean({ inst: w.rig.inst, tuning: w.rig.tuning, capo: w.capo || 0, hand: st.hand, top: st.top, spacing: st.spacing, tab: 'neck', show: 'root', tonic: 'C', scale: 'major', box: null, octaves: false })), n = base.strings.length, tonic = ascii(parse(w.tonic || w.root || 'C')), key = makeKey(tonic, scaleOf(w.scale) || (w.minor ? 'minor' : 'major')), home = w.tonic ? pcOf(w.tonic) : null, root = w.root ? pcOf(w.root) : null, names = w.names || new Map(), nums = w.nums || new Map(), out = new Map();
  const put = ([string, fret, tag], more) => { const s = n - string, at = fret || base.strings[s].start || 0, midi = base.strings[s].midi + at, pc = mod(midi, 12), name = uni(names.get(pc)) || nameOf(key, pc), degree = uni(nums.get(pc)) || degreeOf(key, pc), isRoot = root != null ? pc === root : false, role = isRoot ? 'root' : pc === home ? 'home' : w.was && !w.was.has(keyOf(s, fret)) ? 'colour' : 'tone', k = keyOf(s, at); if (out.has(k) && out.get(k).solid) return; const how = w.labels === 'degrees' || w.labels === 'plain' ? degree : w.labels === 'blank' || w.labels === 'none' ? '' : name;
    out.set(k, { s, f: at, midi, name, degree, role, solid: true, label: how, sub: w.labels === 'both' ? degree : null, finger: null, hue: null, dim: false, homeCue: isRoot && pc === home, ring: null, ...more }); };
  for (const p of w.on || []) put(p); for (const p of w.faint || []) put(p, { solid: false, role: 'passing' }); for (const p of w.held || []) { put(p); out.get(keyOf(n - p[0], p[1] || base.strings[n - p[0]].start || 0)).ring = 'held'; }
  const notes = [...out.values()].filter(x => x.f <= base.frets.count).sort((a, b) => a.s - b.s || a.f - b.f), ink = (w.line || []).map(([s1, f1, s2, f2]) => ({ t: 'line', pts: [[n - s1, f1], [n - s2, f2]], tone: 'ink', w: .42, a: .6 }));
  return { ...base, title: w.title, caption: w.caption || '', notes, ink, key: [], ahead: [], plays: w.steps?.length ? [{ id: 'ex', name: w.title, steps: w.steps.map(x => ({ t: x.t, s: n - x.string, f: x.fret || base.strings[n - x.string].start || 0, d: x.d, v: x.v ?? .72 })) }] : [] };
}
const NOTE = /^([A-G][#b]?)(-?\d)$/;

// A note from outside the key is spelt the way the lesson spells it: as its own sentence has it, or as the chords in its title need it. E7 has a G♯ even in C major.
const CHORD = /(?<![A-Za-z♯♭])([A-G])([♯♭]?)(maj7|m7|m6|m|7|6)?(?![a-z0-9♯♭])/g;
function spelt(views) {
  for (const v of views) { const { names, tonic, root, scale } = v.w, by = new Map(names || []), key = makeKey(ascii(parse(tonic || root || 'C')), scaleOf(scale) || 'major'), give = (pc, sp) => { if (!key.byPc.has(pc) && !by.has(pc)) by.set(pc, show(sp)); };
    for (const [, l, a] of `${v.label} ${v.words}`.matchAll(/(?<![A-Za-z♯♭])([A-G])([♯♭])(?![♯♭])/g)) { const sp = parse(l + (a === '♯' ? '#' : 'b')); give(pcOf(l + (a === '♯' ? '#' : 'b')), sp); }
    if (/,/.test(v.label)) for (const [, l, a, q = ''] of v.label.matchAll(CHORD)) { const k = makeKey(l + (a === '♯' ? 's' : a === '♭' ? 'b' : ''), /^m(?!aj)/.test(q) ? 'minor' : q === '7' ? 'mixolydian' : 'major'); for (const i of q.endsWith('7') ? [0, 2, 4, 6] : [0, 2, 4]) give(mod(k.degrees[i].pc, 12), k.degrees[i].sp); }
    v.w.names = by; }
  return views;
}

// An example: written notes in versions. `score` is in seconds, except where it says otherwise.
function example(e) {
  const seen = new Set(), views = []; for (const v of e.variants) {
    const setup = v.setup || e.setup || {}, rig = rigOf(setup.tuning && [...setup.tuning].reverse()); if (!rig) return { why: `the tuning ${setup.tuning?.join(' ')} is not one the neck has` }; const places = (v.contacts || v.score?.map(x => x.contact) || []).filter(Boolean).map(c => [c.string, c.fret]); if (!places.length) return { why: 'it has no notes on a neck' };
    const beat = v.timeUnit === 'beats' ? 60 / (v.bpm || e.bpm || 90) : 1, coll = v.collection || {}, tones = v.tones || [], id = v.id; if (seen.has(id)) continue; seen.add(id);
    views.push({ id, label: say(v.label), words: [say(v.description), v.changed && !say(v.description).includes(say(v.changed)) ? say(v.changed) : ''].filter(Boolean).join(' '), w: { rig, capo: setup.capo || 0, tonic: coll.root || null, scale: coll.scale, root: v.root || null, names: new Map(tones.map(t => [mod(t.pc, 12), t.name])), nums: new Map(tones.map(t => [mod(t.pc, 12), t.degree])), on: places }, steps: (v.score || []).filter(x => x.contact).map(x => ({ t: x.at * beat, string: x.contact.string, fret: x.contact.fret, d: Math.max(.12, x.length * beat * (x.trim ?? 1)) })) });
  }
  return { title: say(e.title), words: say(e.description), views: spelt(views), bpm: e.bpm || null };
}

// A lab: states you step through. `seq` is [string, fret, beat, length], or the same as an object, in beats.
const scaleBox = (st, strings, from, to, base) => { const key = makeKey(ascii(parse(st.tonic)), scaleOf(st.scale) || 'major'), pcs = new Set(key.degrees.map(d => mod(d.pc, 12))), out = []; for (const string of strings) for (let f = from; f <= to; f++) if (pcs.has(mod(base[base.length - string] + f, 12))) out.push([string, f]); return out; };
function lab(b) {
  if (b.kind !== 'neck') return { why: `a ${b.kind} lab has no neck in it` }; const sets = b.versions?.length ? b.versions : [{ states: b.states }], views = [], beat = 60 / (b.bpm || 90);
  for (const set of sets) { let prev = null; const first = {}; for (const s of set.states || []) {
    const t = s.tuning || b.tuning, rig = Array.isArray(t) ? rigOf(t) : rigOf(null, t); if (!rig) return { why: `the tuning ${t} is not one the neck has` }; const open = tuningFor(rig.inst, rig.tuning, 0).open, n = open.length, nk = s.neck || b.neck || { from: 0, to: 5 }, strings = s.strings || b.strings || Array.from({ length: n }, (_, i) => i + 1), tonic = s.tonic || b.tonic || null, scale = s.scale || s.frameScale || b.scale;
    let on = (s.contacts || s.chord?.contacts || []).map(c => c.slice(0, 2)); if (!on.length && s.scale) on = scaleBox({ tonic: tonic || 'C', scale: s.scale }, strings, Math.max(0, nk.from), nk.to, open); if (!on.length && !s.held) return { why: `its state “${say(s.label)}” has no notes on a neck` };
    const keys = new Set(on.map(([a, f]) => keyOf(n - a, f))), was = b.compare === 'first' ? first.keys : b.compare === 'prev' ? prev : null, seq = (s.seq || []).map(x => Array.isArray(x) ? { string: x[0], fret: x[1], at: x[2], len: x[3], v: x[4] } : { string: x.s ?? x.string, fret: x.f ?? x.fret, at: x.at ?? x.b ?? x.t ?? 0, len: x.len ?? x.d ?? x.dur ?? 1, v: x.v }).filter(x => x.string && x.fret != null);
    const taps = (s.seq || []).filter(x => x.drum).map(x => ({ t: (x.at || 0) * beat, drum: x.drum, v: x.drumVel ?? .5 })); const up = [...on].sort((a, c) => open[n - a[0]] + a[1] - open[n - c[0]] - c[1]), steps = seq.length ? seq.map(x => ({ t: x.at * beat, string: x.string, fret: x.fret, d: Math.max(.15, (x.len || 1) * beat), v: x.v && x.v <= 1 ? x.v : undefined })) : (s.play || b.play) === 'chord' || s.chord ? up.map(([a, f], i) => ({ t: i * .02, string: a, fret: f, d: 2.6 })) : [...up, ...((s.play || b.play) === 'updown' ? [...up].reverse().slice(1) : [])].map(([a, f], i) => ({ t: i * beat / 2, string: a, fret: f, d: beat * .55 }));
    views.push({ id: s.id || String(views.length), set: set.id ? say(set.label) : null, label: say(s.label), words: [s.listen ? cap(say(b.listenWord || 'Listen for')) + ' ' + say(s.listen) : '', s.changed ? say(s.changed) : ''].filter(Boolean).join(' '), w: { rig, tonic, scale, root: s.root || null, on, held: s.held ? [s.held] : [], faint: (s.ghosts || []).map(g => g.slice(0, 2)), line: s.arrows, was, labels: b.labels }, steps, taps, held: (s.bed || b.bed)?.kind === 'drone' ? String((s.bed || b.bed).notes?.[0] || '').replace(/\d+$/, '') || null : null, bed: (s.bed || b.bed)?.kind === 'drone' ? (s.bed || b.bed).notes || [] : [] });
    if (!first.keys) first.keys = keys; prev = keys;
  } }
  return { title: say(b.title), words: '', views: spelt(views), bpm: b.bpm || null, through: b.through ? say(b.throughLabel) || 'Play them all' : null, bars: b.barBeats ? b.barBeats * beat : null, ask: b.predict ? { q: say(b.predict.q), a: say(b.predict.a) } : null };
}

// A lens: a way of looking that Show already has. What it opened is worked out from the same few words.
function lens(b) {
  const o = b.opts || {}, s = b.setup || {}, key = { tonic: ascii(parse(s.tonic || 'A')), scale: scaleOf(s.scale) || 'major' }, start = { ...key, deg: 0, sevenths: false, symbol: null, over: null, shape: null, grip: 0, inst: 'guitar', tuning: 'standard', capo: 0 }, item = id => menu.ITEMS.find(i => i.id === id).set, IV = ['P4', 'P5', 'P8'];
  const to = { interval: () => ({ ...item('interval'), iv: o.iv || 'M3' }), home: () => item(o.kind === 'relative' ? 'relative' : 'parallel'), string: () => item('string'), same: () => item('match'), seam: () => IV.includes(o.shape) ? { ...item('every'), iv: o.shape } : item('shift'), voice: () => item('voices'), caged: () => item('shapes'), grow: () => item('triads'), roots: () => item('octaves'), atlas: () => o.layer === 'chord' ? item('shapes') : o.layer === 'root' ? item('octaves') : { ...item(o.layer === 'penta' ? 'penta' : 'scale'), ...(o.view === 'map' ? {} : { tab: 'boxes', sys: 'caged', box: 0, seams: 'links' }) } }[b.lens];
  if (!to) return { why: `the ${b.lens} lens has no twin in Show` }; const set = { ...start, ...to(), ...(o.labels ? { labels: o.labels } : {}) }; const boxed = b.lens === 'atlas' && o.fam && o.layer !== 'root' && o.view !== 'map' && menu.where(model.clean(set))?.items.find(i => i.name.startsWith(o.fam)); return { title: say(b.title) || menu.chosen(model.clean(set)).as, words: say(b.lead), state: { ...set, ...(boxed ? boxed.set : {}) } };
}

export function figure(b, examples = {}) {
  const f = b.t === 'figure' ? examples[b.example] ? { ...example(examples[b.example]), ...(b.title ? { title: say(b.title) } : {}) } : { why: 'its example is missing' } : b.t === 'lab' ? lab(b) : b.t === 'lens' ? lens(b) : { why: 'it is not a figure' }; if (f.views && !f.views.length) return { why: 'it has nothing to show' }; return f;
}
// What the neck shows for one view of a figure. labels: what the player asked for, or null for the lesson's own.
export const scene = (st, fig, i, labels) => { const v = fig.views[mod(i, fig.views.length)], own = v.w.labels; const sc = picture(st, { ...v.w, labels: labels ?? own ?? 'notes', title: fig.views.length > 1 && v.label ? v.label : fig.title, caption: v.words || fig.words, steps: v.steps }), all = fig.through && tour(fig), ex = sc.plays.find(p => p.id === 'ex'); if (ex && v.taps?.length) ex.taps = v.taps; if (all) sc.plays.push({ id: 'all', name: fig.through, taps: all.taps, steps: all.steps.map(x => ({ t: x.t, s: sc.strings.length - x.string, f: x.fret || sc.strings[sc.strings.length - x.string].start || 0, d: x.d, v: x.v ?? .72 })), follow: all.follow }); return sc; };
// Every version one after another, for a figure that is one line of thought.
const tours = new WeakMap(), tour = fig => { if (!tours.has(fig)) tours.set(fig, walk(fig)); return tours.get(fig); }, walk = fig => { let t = 0; const steps = [], follow = [], taps = []; if (new Set(fig.views.map(v => v.w.rig.tuning)).size > 1) return null; fig.views.forEach((v, i) => { follow.push({ t, set: { leg: i } }); for (const x of v.steps) steps.push({ ...x, t: t + x.t }); for (const x of v.taps || []) taps.push({ ...x, t: t + x.t }); t += Math.max(fig.bars || 0, ...v.steps.map(x => x.t + Math.min(x.d, 1.1)), 1); }); return { steps, follow, taps }; };
