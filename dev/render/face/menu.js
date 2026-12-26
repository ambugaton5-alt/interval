// What the player can ask the neck for, in one list. The five tabs, their three controls called Show and their loose switches become one question, sorted by how many things are being looked at.
// Pure. model.js still answers everything: a choice here is only a change to its state, and any control of its own that has no place in these lists is handed back by rest(), so nothing it can do is out of reach (tools/menu.cjs).
import * as model from './model.js';
import { core, makeKey } from './kit.js';

// near is where the hand was, so that a box is found again. Every choice on the neck starts from the same bare neck, and adds one thing.
const BARE = { octaves: false, triads: false, match: false, shift: false, route: null, custom: null, seams: 'none' }, neck = set => ({ tab: 'neck', ...BARE, ...set }), chords = set => ({ tab: 'chords', prog: null, bar: 0, ...set }), two = set => ({ tab: 'intervals', measure: null, ...set });
const on = (tab, more = {}) => s => s.tab === tab && Object.entries(more).every(([k, v]) => typeof v === 'function' ? v(s[k]) : s[k] === v), plain = more => on('neck', { route: null, custom: null, match: false, triads: false, shift: false, ...more });
// as: what the closed control says, where there is no heading to lean on. chordal: it is about one chord, so the key around it can be quietened. follows: it changes with the chord under the neck.
export const GROUPS = [
  { id: 'scale', name: 'One scale', items: [
    { id: 'scale', as: 'The whole scale', name: 'Every note', words: 'The whole scale, with home raised', set: neck({ show: 'scale' }), is: plain({ show: 'scale' }) },
    { id: 'degs', as: 'Steps in color', name: 'A color for each step', words: 'Each step keeps its color all the way up the neck', set: neck({ show: 'degs' }), is: plain({ show: 'degs' }) },
    { id: 'spenta', as: 'Pentatonic in its scale', name: 'Pentatonic inside it', words: 'The five-note scale raised, and the notes the full scale adds', set: neck({ show: 'spenta' }), is: plain({ show: 'spenta' }) },
    { id: 'penta', as: 'Pentatonic', name: 'Pentatonic alone', words: 'Five notes and nothing else', set: neck({ show: 'penta' }), is: plain({ show: 'penta' }) },
    { id: 'root', as: 'Home notes', name: 'Home notes', words: 'Every place the home note lives', set: neck({ show: 'root' }), is: s => plain({ show: 'root' })(s) && !s.octaves },
    { id: 'string', as: 'One string', name: 'Up one string', words: 'The scale as steps along a single string, so you see its gaps', set: neck({ show: 'scale', route: 'string', box: null }), is: on('neck', { route: 'string' }) },
    { id: 'rects', as: 'Pentatonic blocks', name: 'Blocks of the pentatonic', words: 'A rectangle on two strings and a stack on three, over and over', set: neck({ show: 'spenta', route: 'rects' }), is: on('neck', { route: 'rects' }) },
    { id: 'chunks', as: 'Three-note chunks', name: 'Three-note chunks', words: 'The only three ways to put three notes of a scale on a string', set: neck({ show: 'scale', route: 'chunks', sys: 'nps' }), is: on('neck', { route: 'chunks' }), box: true },
    { id: 'campanella', as: 'Ringing scale', name: 'Ringing across strings', words: 'Each step on a new string, so the notes ring into each other', set: neck({ show: 'scale', route: 'campanella', box: null }), is: on('neck', { route: 'campanella' }) },
    { id: 'custom', as: 'My formula', name: 'Your own formula', words: 'Any of the twelve steps, in the scale or out of it', set: neck({ show: 'scale', custom: [0, 2, 4, 5, 7, 9, 11], box: null }), is: s => s.tab === 'neck' && !!s.custom } ] },
  { id: 'chord', name: 'One chord', items: [
    { id: 'schord', as: 'Chord in its scale', name: 'Inside its scale', words: 'The chord raised, with its scale printed around it', chordal: true, follows: true, set: neck({ show: 'schord' }), is: plain({ show: 'schord' }) },
    { id: 'chord', as: 'Chord notes', name: 'On its own', words: 'Only the notes of the chord', follows: true, set: neck({ show: 'chord' }), is: plain({ show: 'chord' }) },
    { id: 'shapes', as: 'Chord shapes', name: 'Shapes up the neck', words: 'The same chord in each of its CAGED shapes, one hand at a time', chordal: true, follows: true, set: chords({ view: 'shapes', shape: null, next: null }), is: on('chords', { view: 'shapes' }) },
    { id: 'book', as: 'Chord book', name: 'Every way to play it', words: 'The chord book: open, barre, triads, shells and spread voicings', chordal: true, follows: true, set: chords({ view: 'book', shape: null, grip: 0, next: null }), is: on('chords', { view: 'book' }) },
    { id: 'triads', as: 'Triads', name: 'Three-string triads', words: 'Every place three neighboring strings hold the chord', follows: true, set: neck({ show: 'chord', triads: true }), is: on('neck', { triads: true }) },
    { id: 'roles', as: 'What each note does', name: 'What each note does', words: 'Chord tones, pentatonic and color notes, each with its own mark', follows: true, set: neck({ show: 'roles' }), is: plain({ show: 'roles' }) },
    { id: 'tones', as: 'Chord by number', name: 'Counted from its root', words: 'The chord along the neck, numbered from its own root', chordal: true, follows: true, set: chords({ view: 'tones', next: null }), is: on('chords', { view: 'tones' }) },
    { id: 'name', as: 'Name my chord', name: 'Name my chord', words: 'Press the notes you’re holding and find out what they make', set: chords({ view: 'name', held: [], next: null }), is: on('chords', { view: 'name' }) } ] },
  { id: 'change', name: 'From chord to chord', items: [
    { id: 'voices', as: 'How notes move', name: 'How each note moves', words: 'Where every note of this chord goes in the next', chordal: true, follows: true, set: chords({ view: 'voices', change: 'all', set: 0 }), is: s => s.tab === 'chords' && s.view === 'voices' && s.change === 'all' },
    { id: 'guide', as: 'The 3 and the 7', name: 'Just the 3 and 7', words: 'The two notes that carry the change', chordal: true, follows: true, set: chords({ view: 'voices', change: 'guide', set: 0 }), is: s => s.tab === 'chords' && s.view === 'voices' && s.change === 'guide' },
    { id: 'same', as: 'Shared notes', name: 'What they share', words: 'The notes both chords have, held in place', chordal: true, follows: true, set: chords({ view: 'voices', change: 'same', set: 0 }), is: s => s.tab === 'chords' && s.view === 'voices' && s.change === 'same' },
    { id: 'common', as: 'Fingers that stay', name: 'Fingers that can stay', words: 'One grip, and the strings that hold still while the rest move', chordal: true, set: chords({ view: 'common', symbol: null, next: null, grip: 0 }), is: on('chords', { view: 'common' }) } ] },
  { id: 'notes', name: 'Between two notes', items: [
    { id: 'interval', as: 'An interval', name: 'An interval from here', words: 'Press a note, then see where that distance lands on each string', set: two({ every: false }), is: s => s.tab === 'intervals' && !s.every && !s.measure },
    { id: 'every', as: 'Interval everywhere', name: 'That interval everywhere', words: 'Every pair on the neck with the same distance between them', set: two({ every: true }), is: s => s.tab === 'intervals' && s.every && !s.measure },
    { id: 'measure', as: 'Measure two notes', name: 'Measure any two', words: 'Press two notes to read how far apart they are', set: two({ measure: [], every: false }), is: s => s.tab === 'intervals' && !!s.measure },
    { id: 'octaves', as: 'Octaves', name: 'Octaves', words: 'Each home note joined to the same note an octave up', set: neck({ show: 'root', octaves: true }), is: s => plain({ show: 'root' })(s) && s.octaves },
    { id: 'match', as: 'The same note', name: 'The same note elsewhere', words: 'Press a note to ring its twins on the other strings', set: neck({ show: 'scale', match: true, box: null }), is: on('neck', { match: true }) },
    { id: 'shift', as: 'String 2 shift', name: 'Where string 2 shifts', words: 'The one place on the neck where every pattern moves up a fret', set: neck({ show: 'scale', shift: true, box: null }), is: on('neck', { shift: true }) } ] },
  { id: 'compare', name: 'Between two scales', items: [
    { id: 'parallel', as: 'Major and minor', name: 'Same home, other mood', words: 'Major against minor on one home note: which notes move, and which stay', set: { tab: 'compare', against: 'parallel' }, is: on('compare', { against: 'parallel' }) },
    { id: 'relative', as: 'Relative key', name: 'Same notes, other home', words: 'The relative key: nothing moves but where you rest', set: { tab: 'compare', against: 'relative' }, is: on('compare', { against: 'relative' }) },
    { id: 'mode', as: 'Against a mode', name: 'Against any mode', words: 'Set the scale beside Dorian, Lydian or any other', set: { tab: 'compare', against: { scale: 'mixolydian' } }, is: s => s.tab === 'compare' && typeof s.against === 'object' } ] }
];
export const ITEMS = GROUPS.flatMap(g => g.items.map(i => ({ ...i, group: g.id })));
export const chosen = state => ITEMS.find(i => i.is(state)) ?? ITEMS.find(i => i.id === (state.tab === 'boxes' ? 'scale' : 'schord'));

// Choosing keeps the key, the chord and, where it can, the place on the neck. A chord laid over the neck becomes the chord book's own symbol, and back again, because each keeps it under another name.
export function choose(state, item, hand = null) {
  const set = { ...item.set }, sym = state.tab === 'chords' ? state.symbol : state.over; if (typeof set.against === 'object') set.against = { tonic: state.tonic, ...set.against, ...(state.scale === set.against.scale ? { scale: 'dorian' } : {}) };
  if (set.tab === 'neck') Object.assign(set, { over: item.follows ? sym : null, box: 'box' in set ? set.box : state.tab === 'neck' ? state.box : null }); if (set.tab === 'chords') Object.assign(set, { over: null, symbol: item.id === 'common' ? null : sym }); if (item.box && set.box == null && !hand) set.box = 0;
  if (set.tab === 'neck' && hand && (state.box != null || item.box)) Object.assign(set, { box: 0, near: { from: hand.from } }); return model.clean({ ...state, ...set, layer: null });
}

// Add notes to the home chord without changing hand. Offer five only when those
// five are in the scale and the chord is the same major or minor triad.
const sizes = { 3: 'chord', 5: 'penta', 7: 'scale' };
const canLayer = plain({ sys: 'caged', show: id => ['schord', 'chord', 'spenta', 'penta', 'scale'].includes(id) });
export function layers(state) {
  if (state.yours || !canLayer(state)) return [];
  const key = makeKey(state.tonic, state.scale), d = key.degrees;
  if (d.length !== 7 || ![3, 4].includes(d[2].step) || d[4].step !== 7) return [];
  return core(key).two ? [3, 5, 7] : [3, 7];
}
export function layer(state, n) {
  if (!layers(state).includes(n)) return null;
  const view = choose(state, ITEMS.find(i => i.id === sizes[n]));
  return model.clean({ ...view, deg: 0, sevenths: false, over: null, symbol: null, layer: n });
}

// Keep the selected view's title and sounds. Each visible note takes its mark
// from the same full picture, even before the notes beside it come in.
export function layerScene(state) {
  if (!state.layer || !layers(state).includes(state.layer)) return null;
  const view = model.scene(state), full = model.scene(model.clean({ ...state, show: 'roles' }));
  const shown = new Set(view.notes.map(n => n.midi % 12));
  const notes = full.notes.filter(n => shown.has(n.midi % 12)), roles = new Set(notes.map(n => n.role));
  const key = full.key.filter(k => !k.role || roles.has(k.role) || notes.some(n => n.ring === k.role));
  const frameNotes = full.notes.map(n => n.role === 'rest' ? n : { ...n, solid: true });
  return { ...view, notes, key, frameNotes, frets: full.frets, caption: state.layer === 7 ? full.caption : view.caption };
}
// Why a choice cannot be made in this key or tuning, or null. The model's own reason where it gives one.
export function closed(state, item) {
  if (item.is(choose(state, item))) return null; const c = model.controls(model.clean({ ...state, tab: 'neck', ...BARE, box: null })), off = c.flatMap(c => c.place === 'bar' ? c.items : []).find(i => i.off && i.id === item.id)?.off; return off ?? 'This scale is already that small';
}
// A chord under the neck was pressed: the neck shows it, if what it is showing has a chord in it.
export function chord(state, c) {
  const item = chosen(state); if (!item.follows) return null; const part = c.deg != null ? { deg: c.deg, sevenths: !!c.sevenths, symbol: null, over: null } : { symbol: c.symbol, over: c.symbol }; if (state.tab === 'chords') { part.over = null; Object.assign(part, { prog: null, bar: 0 }); if (state.next != null && state.next === c.deg) part.next = null; } else part.symbol = null;
  return model.clean({ ...state, ...part });
}

const of = state => model.controls(state), named = (state, id) => of(state).find(c => c.id === id), STEPPER = ['box', 'shape', 'grip'];
// Where on the neck: one stepper, whatever is being stepped through. Null when the picture is of the whole neck and cannot be narrowed.
export function where(state) { const c = of(state).find(c => c.place === 'bar' && STEPPER.includes(c.id)); if (!c || c.items.length < 2) return null; return { ...c, items: c.items.map(i => ({ ...i, name: c.id === 'box' && i.id === 'all' || i.name === 'All' ? 'Whole neck' : i.name })) }; }
export const labels = state => named(state, 'labels');
// What is left of the model's own controls for this picture, once Show, Where, Labels and the chords under the neck have taken theirs.
const TAKEN = ['tab', 'show', 'view', 'labels', 'deg', 'every', 'measure', 'change', ...STEPPER];
export function rest(state) {
  const item = chosen(state), own = of(state).filter(c => c.place === 'bar' && !TAKEN.includes(c.id) || c.id === 'warp' && item.id !== 'shift' || c.id === 'yours'); return own.flatMap(c => {
    if (c.id !== 'guides') return [c.id === 'seams' ? { ...c, name: 'Box edges' } : c]; const add = c.items.filter(i => /octaves|shift/.test(i.id) && !i.off && !(item.id === 'octaves' && i.id === 'octaves') && !(item.id === 'shift' && i.id === 'shift')); return add.length ? [{ ...c, name: 'Add', items: add }] : [];
  }).filter(c => c.items.length > 1 || c.kind === 'switch' || c.id === 'clear').filter(c => c.id !== 'reset').filter((c, i, l) => c.id !== 'warp' || l.length < 6);      // taking back a change does what Reset did, for every control at once. Never more than five: the warp line can also be switched on the neck itself
}
// The settings that belong to the player and the room, not to the picture.
export const SETTINGS = [['Your guitar', ['inst', 'tuning', 'capo', 'hand']], ['The neck', ['top', 'spacing', 'marks', 'warp', 'frets', 'night']], ['Sound', ['volume', 'drone']]];
export const settings = state => { const all = of(state); return SETTINGS.map(([name, ids]) => ({ name, items: ids.map(id => all.find(c => c.id === id)).filter(Boolean) })); };

// Quiet: what surrounds a chord, as little as it can be. On the whole neck the rest of the key is faint dots. In one hand it is small print inside that hand and nothing outside it. Round a grip, only the same chord further along is dotted in.
// Home keeps its square, because that is how you find your way back.
export const AROUND = [['none', 'Nothing'], ['faint', 'What fits, faint'], ['full', 'What fits, in full']];
export function calm(state, scene, how) {
  if (how === 'full' || !chosen(state).chordal) return scene; const hand = state.tab === 'neck' && state.box != null, grip = state.tab === 'chords' && /shapes|book|common/.test(state.view), hot = scene.notes.filter(n => n.solid).map(n => n.f), a = Math.min(...hot), z = Math.max(...hot), key = n => ['scale', 'rest', 'passing'].includes(n.role);
  const soft = n => { if (n.solid || n.ring) return n; if (how === 'none') return null; if (hand) return n.role === 'rest' ? n.f >= a && n.f <= z ? n : null : n.role === 'home' ? n : { ...n, role: 'passing' }; if (grip) return key(n) ? null : { ...n, role: 'rest', label: null, sub: null }; return key(n) ? { ...n, role: 'rest', label: null, sub: null } : n; };
  const notes = scene.notes.map(soft).filter(Boolean), roles = new Set(notes.map(n => n.role)); return { ...scene, notes, key: scene.key.map(k => k.role === 'scale' && !k.solid && !roles.has('scale') && roles.has('rest') ? { ...k, role: 'rest' } : k).filter(k => !k.role || k.solid || k.ring || roles.has(k.role)) };
}
