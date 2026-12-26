// The figures in the lessons, for the one neck. A lesson keeps three kinds: an example (written notes, in versions), a lab (states you step through) and a lens (a way of looking at the neck).
// Each becomes either { views } with something raised in every one of them, or { state } for a lens, which is a choice this page already has in Show. Pure: no page, no sound.
// Nothing is worked out again here. The lesson's own places, names and words are used, and a figure that cannot be shown truthfully says why instead.
import * as model from './model.js'; import * as menu from './menu.js'; import { read } from './view-chords.js'; import { boxes } from './view-neck.js'; import { F, IL, T, keyWords, INSTRUMENTS, makeKey, nameOf, degreeOf, parse, ascii, show, mod, tuningFor, once, keyOf } from './kit.js';
const say = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').trim(), cap = t => t && t[0].toUpperCase() + t.slice(1), pcOf = t => { const s = t && parse(t); return s ? mod([0, 2, 4, 5, 7, 9, 11][s.letter] + s.acc, 12) : null; }, uni = t => t && String(t).replace(/([A-G])bb/g, '$1𝄫').replace(/([A-G])b/g, '$1♭').replace(/([A-G])#/g, '$1♯').replace(/^b(\d)/, '♭$1').replace(/^#(\d)/, '♯$1').replace('♭♭', '𝄫').replace('♯♯', '𝄪');
const SCALE = { minorPentatonic: 'minorPentatonic', majorPentatonic: 'majorPentatonic' }, scaleOf = id => model.clean({ scale: SCALE[id] ?? id }).scale === (SCALE[id] ?? id) ? SCALE[id] ?? id : null;
// The instrument and tuning a figure was written for, by its open strings.
const RIGS = once(() => { const m = new Map(); for (const inst of INSTRUMENTS) for (const i of model.controls(model.clean({ inst })).find(c => c.id === 'tuning').items) { const t = tuningFor(inst, i.id ?? i.set.tuning, 0), k = t.open.map((m, s) => m + (t.starts?.[s] || 0)).join(); if (!m.has(k)) m.set(k, { inst, tuning: i.set.tuning }); } return m; });
const named = { standard: 'guitar', bassStandard: 'bass', ukuleleHighG: 'ukulele', banjoOpenG: 'banjo' };
export const rigOf = (open, id) => open ? RIGS().get(open.join()) ?? null : id && named[id] ? { inst: named[id], tuning: id } : id ? null : { inst: 'guitar', tuning: 'standard' };

// As in the held accompaniment in hands.js, the other player uses String(s).
// It addresses the same sample but a different damping slot in sound.play.
// Only the player's own part moves the physical string on the neck.
function strike(strings, x) {
  const s = strings.length - x.string;
  return { t: x.t, s: x.accompaniment ? String(s) : s, f: x.fret || strings[s].start || 0, d: x.d, v: x.v ?? .72 };
}

// One picture of the neck from chosen places. want: { rig, capo, tonic, scale, root, on: [[string, fret, name?]], faint, line, was (keys that stood here before), labels, title, caption, steps }
export function picture(st, w) {
  const base = model.scene(model.clean({ inst: w.rig.inst, tuning: w.rig.tuning, capo: w.capo || 0, hand: st.hand, top: st.top, spacing: st.spacing, tab: 'neck', show: 'root', tonic: 'C', scale: 'major', box: null, octaves: false })), n = base.strings.length, tonic = ascii(parse(w.tonic || w.root || 'C')), key = makeKey(tonic, scaleOf(w.scale) || (w.minor ? 'minor' : 'major')), home = w.tonic ? pcOf(w.tonic) : null, root = w.root ? pcOf(w.root) : null, names = w.names || new Map(), nums = w.nums || new Map(), out = new Map();
  const put = ([string, fret, tag], more) => { const s = n - string, at = fret || base.strings[s].start || 0, midi = base.strings[s].midi + at, pc = mod(midi, 12), name = uni(names.get(pc)) || nameOf(key, pc), degree = uni(nums.get(pc)) || degreeOf(key, pc), isRoot = root != null ? pc === root : false, role = isRoot ? 'root' : pc === home ? 'home' : w.was && !w.was.has(keyOf(s, fret)) ? 'colour' : 'tone', k = keyOf(s, at); if (out.has(k) && out.get(k).solid) return; const how = w.labels === 'degrees' || w.labels === 'plain' ? degree : w.labels === 'blank' || w.labels === 'none' ? '' : name;
    out.set(k, { s, f: at, midi, name, degree, role, solid: true, label: how, sub: w.labels === 'both' ? degree : null, finger: null, hue: null, dim: false, homeCue: isRoot && pc === home, ring: null, ...more }); };
  for (const p of w.on || []) put(p); for (const p of w.faint || []) put(p, { solid: false, role: 'passing' }); for (const p of w.held || []) { put(p); out.get(keyOf(n - p[0], p[1] || base.strings[n - p[0]].start || 0)).ring = 'held'; }
  const notes = [...out.values()].filter(x => x.f <= base.frets.count).sort((a, b) => a.s - b.s || a.f - b.f), ink = (w.line || []).map(([s1, f1, s2, f2]) => ({ t: 'line', pts: [[n - s1, f1], [n - s2, f2]], tone: 'ink', w: .42, a: .6 }));
  for (const cells of w.outlines || []) ink.push({ t: 'grip', cells });
  return { ...base, title: w.title, caption: w.caption || '', notes, ink, key: [], ahead: [], plays: w.steps?.length ? [{ id: 'ex', name: w.title, steps: w.steps.map(x => strike(base.strings, x)) }] : [] };
}
// An accompaniment event has a pitch but no printed contact. Keep it off
// the melody strings so it can ring under the next note.
function backing(open, midi, avoid, t, d, v) {
  const options = open.map((m, s) => ({ string: open.length - s, fret: midi - m }))
    .filter(p => p.fret >= 0 && p.fret <= 22).sort((a, b) => a.fret - b.fret);
  const pos = options.find(p => !avoid.has(p.string)) || options[0];
  if (!pos) throw new RangeError('Accompaniment pitch outside this neck: ' + midi);
  return { ...pos, t, d, v };
}

// A note from outside the key is spelt the way the lesson spells it: as its own sentence has it, or as the chords in its title need it. E7 has a G♯ even in C major.
const CHORD = /(?<![A-Za-z♯♭])([A-G])([♯♭]?)(maj7|m7|m6|m|7|6)?(?![a-z0-9♯♭])/g;
function spelt(views) {
  for (const v of views) { const { names, tonic, root, scale } = v.w, by = new Map(names || []), key = makeKey(ascii(parse(tonic || root || 'C')), scaleOf(scale) || 'major'), give = (pc, sp) => { if (!key.byPc.has(pc) && !by.has(pc)) by.set(pc, show(sp)); };
    for (const [, l, a] of `${v.label} ${v.words}`.matchAll(/(?<![A-Za-z♯♭])([A-G])([♯♭])(?![♯♭])/g)) { const sp = parse(l + (a === '♯' ? '#' : 'b')); give(pcOf(l + (a === '♯' ? '#' : 'b')), sp); }
    if (/,/.test(v.label)) for (const [, l, a, q = ''] of v.label.matchAll(CHORD)) { const k = makeKey(l + (a === '♯' ? 's' : a === '♭' ? 'b' : ''), /^m(?!aj)/.test(q) ? 'minor' : q === '7' ? 'mixolydian' : 'major'); for (const i of q.endsWith('7') ? [0, 2, 4, 6] : [0, 2, 4]) give(mod(k.degrees[i].pc, 12), k.degrees[i].sp); }
    v.w.names = by; }
  return views;
}

// How hard a written note is struck. `trim` is a level and never a length: chords were written at 1.5 over the square root of their notes, single notes at .65, an accent at .9. It had been taken for a length here, which cut every written hold to two thirds and lost the accents.
const loud = t => t == null ? undefined : Math.min(.85, Math.max(.1, t * 1.15));      // .85 is as hard as three strings can be struck at once and stay under full scale

// An example: written notes in versions. `score` is in seconds, except where it says otherwise.
// The two duets place the parts in opposite orders. Match the tune against
// its solo version, including the length to distinguish doubled unisons.
const eventKey = x => [x.at, x.length, x.midi, x.contact?.string, x.contact?.fret].join('/');
function example(e) {
  const seen = new Set(), views = []; for (const v of e.variants) {
    const setup = v.setup || e.setup || {}; let rig = rigOf(setup.tuning && [...setup.tuning].reverse()); if (!rig) return { why: `the tuning ${setup.tuning?.join(' ')} is not one the neck has` }; const places = (v.contacts || v.score?.map(x => x.contact) || []).filter(Boolean).map(c => [c.string, c.fret]); if (!places.length) return { why: 'it has no notes on a neck' };
    const beat = v.timeUnit === 'beats' ? 60 / (v.bpm || e.bpm || 90) : 1, coll = v.collection || {}, tones = v.tones || [], id = v.id; if (seen.has(id)) continue; seen.add(id);
    // A D2–A2 bed under a melody on strings 3 and 2 needs the low D.
    // The other five strings, including every written contact, stay put.
    const score = v.score || [], avoid = new Set(places.map(p => p[0]));
    const tune = id === 'both' && e.variants.find(v => v.id === 'tune');
    const picked = tune && new Set(tune.score.map(eventKey));
    const duet = picked ? 'Two players share this part. One picks the tune while the other strums. At times they need the same string for different notes.' : '';
    const lowD = rig.tuning === 'standard' && !avoid.has(6) && score.some(x => !x.contact && x.midi === 38);
    if (lowD) rig = { ...rig, tuning: 'dropD' };
    const open = tuningFor(rig.inst, rig.tuning).open;
    const bed = [], steps = score.map(x => {
      const t = x.at * beat;
      if (x.contact) return { t, ...(picked && !picked.has(eventKey(x)) ? { accompaniment: true } : {}), string: x.contact.string, fret: x.contact.fret, d: Math.max(.12, x.length * beat), v: loud(x.trim) };
      const end = t + x.length * beat;
      const busy = score.filter(y => y.contact && y.at * beat < end && (y.at + y.length) * beat > t).map(y => y.contact.string);
      for (const p of bed) if (p.t < end && p.t + p.d > t) busy.push(p.string);
      const note = backing(open, x.midi, new Set(busy), t, x.length * beat, loud(x.trim));
      bed.push(note);
      return note;
    });
    views.push({ id, label: say(v.label), words: [duet, say(v.description), lowD ? 'String 6 is tuned down to D for the low note.' : '', v.changed && !say(v.description).includes(say(v.changed)) ? say(v.changed) : ''].filter(Boolean).join(' '), w: { rig, capo: setup.capo || 0, tonic: coll.root || null, scale: coll.scale, root: v.root || null, names: new Map(tones.map(t => [mod(t.pc, 12), t.name])), nums: new Map(tones.map(t => [mod(t.pc, 12), t.degree])), on: places }, steps, taps: (v.clicks || []).map(c => ({ t: c.at * beat, drum: 'click', v: c.accent ? .9 : .4 })) });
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
    const keys = new Set(on.map(([a, f]) => keyOf(n - a, f))), was = b.compare === 'first' ? first.keys : b.compare === 'prev' ? prev : null, seq = (s.seq || []).flatMap(x => x.contacts ? x.contacts.map(([string, fret], i) => ({ string, fret, at: (x.at || 0) + i * .03, len: x.len, v: x.v })) : [x]).map(x => Array.isArray(x) ? { string: x[0], fret: x[1], at: x[2], len: x[3], v: x[4] } : { string: x.s ?? x.string, fret: x.f ?? x.fret, at: x.at ?? x.b ?? x.t ?? 0, len: x.len ?? x.d ?? x.dur ?? 1, v: x.v }).filter(x => x.string && x.fret != null);
    const taps = (s.seq || []).filter(x => x.drum).map(x => ({ t: (x.at || 0) * beat, drum: x.drum, v: x.drumVel ?? .5 })); const up = [...on].sort((a, c) => open[n - a[0]] + a[1] - open[n - c[0]] - c[1]), steps = seq.length ? seq.map(x => ({ t: x.at * beat, string: x.string, fret: x.fret, d: Math.max(.15, (x.len || 1) * beat), v: x.v && x.v <= 1 ? x.v : undefined })) : (s.play || b.play) === 'chord' || s.chord ? up.map(([a, f], i) => ({ t: i * .02, string: a, fret: f, d: 2.6 })) : [...up, ...((s.play || b.play) === 'updown' ? [...up].reverse().slice(1) : [])].map(([a, f], i) => ({ t: i * beat / 2, string: a, fret: f, d: beat * .55 }));
    const bed = s.bed || b.bed;
    let drone = bed?.kind === 'drone' ? bed.notes || [] : [];
    const part = [];
    if (s.bass) {
      steps.unshift({ ...backing(open, T.parseNote(s.bass).midi, new Set(on.map(p => p[0])), 0, 2.6, .5), accompaniment: true });
      part.push('Play the three thin strings. A second player takes the bass.');
    }
    // A standing drone would keep the first root and fifth through the
    // whole walk. Give each pair the same start and end as its own bar.
    if (b.id === 'n16-thirds') {
      part.push('Play the note on the neck. The backing supplies the root and fifth.');
      const busy = new Set();
      for (const note of drone) {
        const p = backing(open, T.parseNote(note).midi, busy, 0, b.barBeats * beat, .32);
        busy.add(p.string);
        steps.push({ ...p, accompaniment: true });
      }
      drone = [];
    }
    if (b.id === 'bstring-m3' && s.tuning) part.push('The walk uses standard tuning. Play this pair separately to hear it in fourths.');
    const names = new Map(), nums = new Map();
    if (s.held && (s.play || b.play) === 'held' && !seq.length) {
      const [string, fret] = s.held;
      nums.set(mod(open[n - string] + fret, 12), s.role);
      for (const i of [0, 2]) steps.push({ string, fret, t: i * beat, d: 2 * beat });
    }
    if (s.spell?.includes('♯5')) {
      const fifth = T.transposeSp(parse(s.root), 4, 8);
      names.set(T.pcOf(fifth), show(fifth)); nums.set(T.pcOf(fifth), '♯5');
    }
    views.push({ id: s.id || String(views.length), set: set.id ? say(set.label) : null, label: say(s.label), words: [...part, s.listen ? cap(say(b.listenWord || 'Listen for')) + ' ' + say(s.listen) : '', s.changed ? say(s.changed) : ''].filter(Boolean).join(' '), w: { rig, tonic, scale, names, nums, root: s.root || null, on, held: s.held ? [s.held] : [], faint: (s.ghosts || []).map(g => g.slice(0, 2)), line: s.arrows, was, labels: b.labels }, steps, taps, held: drone[0]?.replace(/\d+$/, '') || null, bed: drone });
    if (!first.keys) first.keys = keys; prev = keys;
  } }
  // A retuned comparison has its own play button. The walk is the five
  // adjacent pairs in standard tuning, even when begun from that comparison.
  const walkCount = b.id === 'bstring-m3' ? views.findIndex(v => v.w.rig.tuning !== views[0].w.rig.tuning) : -1;
  return { title: say(b.title), words: '', ...(walkCount > 0 ? { walkCount } : {}), views: spelt(views), bpm: b.bpm || null, through: b.through ? say(b.throughLabel) || 'Play them all' : null, bars: b.barBeats ? b.barBeats * beat : null, ask: b.predict ? { q: say(b.predict.q), a: say(b.predict.a) } : null };
}

// A lens that needs two views or a particular line uses the original lens
// engine's places and events. An interval fan is not a chain of fourths.
function fromLens(b, rig, key, tun, project) {
  const n = tun.n, pair = p => [n - p.s, p.f], title = say(b.title);
  const view = (opts, label, words) => {
    const { scene, hear, other } = project(opts), home = opts.flip ? other : key;
    const labelKey = b.lens === 'home';
    const notes = scene.notes.filter(p => !p.dim && p.kind !== 'ghost'), faint = scene.notes.filter(p => p.kind === 'ghost');
    const line = scene.links.filter(l => l.a.s !== l.b.s || l.a.f !== l.b.f).map(l => [...pair(l.a), ...pair(l.b)]);
    const on = notes.map(pair), names = new Map(notes.filter(p => p.kind === 'chromatic').map(p => [mod(tun.open[p.s] + p.f, 12), p.label]));
    const w = { rig, tonic: ascii(home.tonic), scale: home.scale.id, on, names, labels: b.labels, faint: faint.map(pair), line };
    const steps = hear[0].events.map(e => ({ string: n - e.pos.s, fret: e.pos.f, t: e.beat * .55, d: e.dur * .55 }));
    return { id: label, label: labelKey ? keyWords(home) : label, words, w, steps, held: labelKey ? ascii(home.tonic) : null };
  };
  if (b.lens === 'home') {
    const rel = b.opts.kind === 'relative', words = rel ? 'The frets stay put. Listen for home to move.' : 'Keep the same home. Listen for the sixth to move.';
    return { title, words, views: [false, true].map(flip => view({ ...b.opts, flip }, String(flip), words)) };
  }
  if (b.lens === 'voice') return { title, words: say(b.lead), views: [view({}, 'Guide tones', 'Dm7, G7, Cmaj7. F stays, then falls to E. C falls to B and stays.')] };
  if (b.lens === 'seam') {
    const choices = { P4: ['Fourths', 'One string at a time. Move up a fret from G to B.'], P8: ['Octaves', 'Skip a string. Count the frets between each pair.'] };
    const first = b.opts?.shape || 'P4';
    return { title: title || 'Across the strings', words: choices[first][1], views: [first, first === 'P4' ? 'P8' : 'P4'].map(shape => view({ shape }, ...choices[shape])) };
  }
  if (b.lens === 'caged') {
    const forms = F.cagedForms({ key, tun }, key.tpc, key.scale.quality).slice(0, 5);
    const shape = (list, label) => {
      const on = list.flatMap(g => g.positions.map(pair)), outlines = list.map(g => g.positions.map(p => [p.s, p.f]));
      const steps = list.flatMap((g, i) => g.positions.map((p, j) => ({ string: n - p.s, fret: p.f, t: i * 1.5 + j * .035, d: 1.4 })));
      return { id: label, label, words: '', w: { rig, root: ascii(key.tonic), on, outlines }, steps };
    };
    return { title, words: 'The diamonds mark the roots. Choose a shape to hear it on its own.', views: [shape(forms, 'All five'), ...forms.map(g => shape([g], g.form + ' shape'))] };
  }
}

// Keep the live Show controls for the views they can represent. A lesson
// supplies the whole musical setup, even if a different box was just in use.
function lens(b, about) {
  const o = b.opts || {}, s = b.setup || {}, rig = rigOf(null, ({ ukulele: 'ukuleleHighG', bass: 'bassStandard', banjo: 'banjoOpenG' })[about?.instrument] || 'standard');
  const tonic = ascii(parse(s.tonic || 'A')), scale = scaleOf(s.scale) || 'major', key = makeKey(tonic, scale), tun = tuningFor(rig.inst, rig.tuning);
  const ref = b.anchor ? { s: b.anchor[0], f: b.anchor[1] } : null, labels = o.labels || b.labels || 'notes';
  const project = opts => IL.Lenses.apply({ key, tun, fg: F.compact({ key, tun }, Math.max(1, s.fg?.from || 1)), anchor: ref, labels, scope: 'fingering', lens: { id: b.lens, opts } });
  const fig = fromLens(b, rig, key, tun, project);
  if (fig) return fig;
  const item = id => menu.ITEMS.find(i => i.id === id).set;
  const start = { ...rig, tonic, scale, capo: 0, deg: 0, sevenths: false, symbol: null, over: null, shape: null, grip: 0, ref, labels, boxLabels: labels, box: null, sys: o.sys || 'caged', dir: 'up', measure: null, from: null, to: null };
  let state = { ...start, ...item('scale') };
  switch (b.lens) {
    case 'interval': state = { ...start, ...item('interval'), iv: o.iv || 'M3' }; break;
    case 'string': state = { ...start, ...item('string'), ref: { s: o.string, f: 0 } }; break;
    case 'same': state = { ...start, ...item('match'), ref: ref || project(o).hear[0].events[0].pos }; break;
    case 'roots': state = { ...start, ...item('octaves') }; break;
    case 'atlas':
    case 'grow': {
      const boxes_ = boxes(model.clean(state)), grow = b.lens === 'grow';
      if (o.view === 'map') { state.seams = 'split'; break; }
      state.box = boxes_.findIndex(z => grow ? z.from === s.fg.from : z.letter === o.fam);
      if (state.box < 0) return { why: 'this position does not fit the neck' };
      state.show = grow ? 'chord' : o.chord != null ? 'roles' : o.layer;
      state.deg = o.chord ?? 0;
      if (o.view === 'seams') state.seams = 'overlap';
      break;
    }
    default: return { why: 'this lens has no view on the neck' };
  }
  return { title: say(b.title) || menu.chosen(model.clean(state)).as, words: say(b.lead), state };
}

// A bare list of names belongs to the current chord book. For a list with
// fixed addresses, keep order and duplicates, including its unqualified grips.
export function grips(list, title) {
  if (!/[:@]/.test(list)) return null;
  const items = String(list).split(',').map(t => t.trim()).filter(Boolean);
  const split = t => t.includes('.') ? t.split('.') : [...t], sample = items.find(t => t.includes(':'));
  const n = sample ? split(sample.split(':')[1].split('/')[0]).length : 6;
  const tuning = { 4: 'ukuleleHighG', 5: 'banjoOpenG', 6: 'standard' }[n];
  if (!tuning) return null;
  const rig = rigOf(null, tuning), tun = tuningFor(rig.inst, tuning), views = [];
  for (const g of items) {
    const [sym, spec] = g.split(/[:@]/), ch = read(sym);
    if (!ch) return null;
    let fr;
    if (g.includes(':')) fr = split(spec.split('/')[0]).map(f => f === 'x' ? null : Number(f));
    else {
      const book = globalThis.IntervalChords.voicings(ch.c, tun.raw);
      const grip = spec == null ? book.primary : ['full', 'open'].flatMap(id => book.fams.find(f => f.id === id)?.rows.flatMap(r => r.grips) || [])
        .find(p => !p.slash && (p.barre?.fret ?? Math.min(...p.frets.filter(f => f > 0))) === +spec);
      fr = grip?.frets;
    }
    if (!fr || fr.length !== n || fr.some(f => f != null && (!Number.isInteger(f) || f < 0 || f > tun.frets))) return null;
    const on = fr.flatMap((f, s) => f === null ? [] : [[n - s, f]]);
    const names = new Map(ch.tones.map(t => [t.pc, t.name])), nums = new Map(ch.tones.map(t => [t.pc, t.role]));
    const label = ch.name + ' · ' + fr.map(f => f ?? 'x').join(fr.some(f => f > 9) ? ' ' : '');
    const steps = [...on].sort((a, b) => tun.open[n - a[0]] + a[1] - tun.open[n - b[0]] - b[1]).map(([string, fret], i) => ({ t: i * .02, string, fret, d: 2.6 }));
    views.push({ id: g, label, words: '', count: n, w: { rig, root: sym.match(/^[A-G][#b]?/)[0], names, nums, on, labels: 'notes' }, steps });
  }
  return views.length ? { title: title || 'As the lesson holds them', words: '', views, bpm: null } : null;
}

export function figure(b, examples = {}, about = null) {
  const f = b.t === 'figure' ? examples[b.example] ? { ...example(examples[b.example]), ...(b.title ? { title: say(b.title) } : {}) } : { why: 'its example is missing' } : b.t === 'lab' ? lab(b) : b.t === 'lens' ? lens(b, about) : { why: 'it is not a figure' }; if (f.views && !f.views.length) return { why: 'it has nothing to show' }; return f;
}
// What the neck shows for one view of a figure. labels: what the player asked for, or null for the lesson's own.
export const scene = (st, fig, i, labels) => { const v = fig.views[mod(i, fig.views.length)], own = v.w.labels; const sc = picture(st, { ...v.w, labels: labels ?? own ?? 'notes', title: fig.views.length > 1 && v.label ? v.label : fig.title, caption: v.words || fig.words, steps: v.steps }), all = fig.through && tour(fig), ex = sc.plays.find(p => p.id === 'ex'); if (ex && v.taps?.length) ex.taps = v.taps; if (all) sc.plays.push({ id: 'all', name: fig.through, taps: all.taps, steps: all.steps.map(x => strike(sc.strings, x)), follow: all.follow }); return sc; };
// Every version one after another, for a figure that is one line of thought.
const tours = new WeakMap(), tour = fig => { if (!tours.has(fig)) tours.set(fig, walk(fig)); return tours.get(fig); }, walk = fig => {
  const views = fig.views.slice(0, fig.walkCount), tuning = views[0].w.rig.tuning;
  if (views.some(v => v.w.rig.tuning !== tuning)) return null;
  let t = 0;
  const steps = [], follow = [], taps = [];
  views.forEach((v, i) => {
    follow.push({ t, set: { leg: i, ...(fig.walkCount && !i ? { tuning } : {}) } });
    for (const x of v.steps) steps.push({ ...x, t: t + x.t });
    for (const x of v.taps || []) taps.push({ ...x, t: t + x.t });
    t += Math.max(fig.bars || 0, ...v.steps.map(x => x.t + Math.min(x.d, 1.1)), 1);
  });
  return { steps, follow, taps };
};
