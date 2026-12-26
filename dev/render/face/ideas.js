import { playIt } from './play-it/page.js';
import { circleWords, lineWords } from './atlas/entries.js';
// Ideas drawn large. One picture over the neck, both cut into the same sheet of paper, and a few words beside them. Every mark in the picture answers to a place on the neck under it.
// An idea is what the page calls an ex: the neck is given over to it, and given back. It says what the neck shows (scene), which pieces lie in the picture (loose), how the rest of the picture is drawn (draw), and what is said beside it (words).
// The pieces are the neck's own clay, traced in the same light, so a note that sounds glows in both places at once.
import { modes as wordModes, study } from './atlas/modes.js';
import { sizes } from './signs.js';
import * as model from './model.js'; import * as sound from './sound.js'; import * as book from './view-chords.js';
import { makeKey, show, parse, ascii, mod, clamp, keyOf, SCALES, MODES, FAMILIES, chordsOf } from './kit.js'; import { ruler as modesOf } from './bench.js';
import { more, PICTURES, RHYTHMS, thumb } from './idea-pictures.js'; import { changes } from './voices/page.js'; import { CHANGES, strands } from './voices/words.js'; import { bars } from './bars/page.js'; import { doors } from './doors/page.js'; import { homes as fork } from './homes/page.js'; import { circle } from './circle/page.js'; import { boxes } from './boxes/page.js'; import { pictures } from './pictures/index.js';
import { theoryMap, entry as mapEntry, thumbnail as mapThumb } from './map/page.js'; import { places, entry as placesEntry, thumbnail as placesThumb } from './places/page.js'; import { pages as farPages, entries as farEntries, thumbnails as farThumb } from './pictures/far-page.js';
import { build, entry as buildEntry, thumbnail as buildThumb } from './build/page.js';
import { line as melody, entry as lineEntry, thumbnail as lineThumb } from './line/page.js';
import { chord, entry as chordEntry, thumbnail as chordThumb } from './chord/page.js';
import { distance, entry as distanceEntry, thumbnail as distanceThumb } from './distance/page.js';
import { pitch, entry as pitchEntry, thumbnail as pitchThumb } from './pitch/page.js';
import { harmony, entry as harmonyEntry, thumbnail as harmonyThumb } from './harmony/page.js';
export const LOOSE = 15, DAYS = [1, 3, 7, 16, 35], DAY = 864e5;      // pieces off the strings are numbered as if they lay on a sixteenth string
export const LIST = [
  mapEntry, placesEntry, buildEntry, chordEntry, distanceEntry, pitchEntry, harmonyEntry, { ...lineEntry, studies: ['playing-over-changes'], terms: [...lineEntry.terms, 'playing-over-changes'] }, ...farEntries,
  { id: 'boxes', subject: 'The neck', terms: ['pentatonic', 'scale-shape', 'minor-pentatonic', 'major-pentatonic', 'caged', 'seams', 'blues-scale'], name: 'Five boxes', ask: 'Where does one box meet the next?', words: 'Five pentatonic boxes and the five sides between them. Push them together, slide the two notes in the gaps. Scale shapes, positions, patterns, seams, CAGED, modes from the pentatonic. One box is missing. How do you know it already?' },
  { id: 'doors', subject: 'The neck', terms: ['pentatonic', 'caged', 'position', 'hand-position'], name: 'Out of the box', ask: 'How do you leave a box and come back another way?', words: 'Grow a chord into a scale. Slide to the next position and return through another door', steps: [[0, 'm'], [0, 'm7'], [0, 'm']] },
  { id: 'ruler', studies: Object.keys(wordModes), subject: 'Scales and keys', terms: ['mode', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', ...Object.keys(wordModes)], name: 'Mode ruler', ask: 'Which one note turns one mode into the next?', words: 'Seven modes from bright to dark, every note over its own fret' },
  { id: 'moves', subject: 'Harmony', terms: ['voice-leading', 'common-tone'], name: 'One chord to the next', ask: 'What changes when C becomes Am?', words: 'How one chord turns into another, note by note. Two stay and one moves. Lines, bend a chord' },
  { id: 'circle', studies: ['diatonic', 'transposition'], subject: 'Scales and keys', terms: ['circle-of-fifths', 'key-signature', 'key', 'relative-key', 'parallel-key', 'diatonic', 'transposition'], name: 'Circle of Fifths', ask: 'What changes when you go one step round?', words: 'Seven neighbours are a key. Move the key, only home, or only the notes. Key signature, sharps and flats, modes, chords of a key, tuning' },
  { id: 'homes', subject: 'Harmony', terms: ['tonic', 'relative-key', 'resolution', 'cadence'], name: 'One note, two homes', ask: 'It stops before the end. Where do you want it to go?', words: 'Hold one note while the chords change under it, and hear it end in two places. Relative major and minor, tonic, cadence, bass, ear' },
  { id: 'seam', subject: 'The neck', terms: ['b-string-shift'], name: 'Why the shape bends', ask: 'Why does a shape change between strings 3 and 2?', words: 'The strings set side by side by how they sound' }];
// Every picture there is, and the subjects they are kept under. A word of the library finds its picture by the words the picture is about.
export const ALL = [...LIST, ...PICTURES.map(x => ({ ...x, ask: pictures[x.id]('C').question, words: x.terms.join(' ').replace(/-/g, ' ') })), { id: 'r:ear', subject: 'Rhythm', name: 'Catch it by ear', ask: 'I play a bar, you play it back, and then we look.', words: 'hear rhythm dictation echo listen copy', terms: [] }, { id: 'r:mine', subject: 'Rhythm', name: 'Your own rhythm', ask: 'Put the strokes where you want them and hear it back.', words: 'write strum pattern make rhythm', terms: [] }, ...RHYTHMS.map(x => ({ ...x, words: x.full }))], SUBJECTS = ['Theory', 'The neck', 'Harmony', 'Scales and keys', 'Melody and form', 'Rhythm'], about = term => [...ALL, ...CHANGES].filter(x => x.terms.includes(term)); export { CHANGES };
// The app's own drawings (dev/src/page/blocks/15-fw-icons.js).
const ICON = { boxes: '<path d="M3 5.5h6v13H3zM15 5.5h6v13h-6z"/><path d="M9 5.5h6M9 18.5h6" stroke-dasharray="1.6 2"/><circle cx="9" cy="12" r="2.4" class="dab"/><circle cx="15" cy="12" r="2.4" class="dab"/>', map: '<path d="M4 6.5c5 0 4 5.5 8 5.5M4 17.5c5 0 4-5.5 8-5.5M12 12h8"/><circle cx="12" cy="12" r="2.8" class="dab"/>', places: '<path d="M3 8h13M3 16h13M3 5.5v5M7.3 6.5v3M11.6 6.5v3M8 13.5v5M12 14.5v3"/><circle cx="18" cy="8" r="2.6" class="dab"/><circle cx="18" cy="16" r="2.6" class="dab"/>', picture: '<path d="M6 15.5L12 7l6 5.5"/><circle cx="6" cy="16" r="2.6" class="dab"/><circle cx="12" cy="6.5" r="2.6" class="dab"/><circle cx="18" cy="13" r="2.6" class="dab"/>', rhythm: '<path d="M2.5 14h19M5 6v2.5M12 6v2.5M19 6v2.5"/><circle cx="5" cy="14" r="2.7" class="dab"/><circle cx="15.5" cy="14" r="2.7" class="dab"/>', ruler: '<rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M7.5 6v4M12 6v6m4.5-6v4"/><rect x="9.5" y="14.5" width="5" height="4" rx=".75" class="dab"/>', bars: '<path d="M3 9h18M3 15h18M8 5.5v13M16 5.5v13"/><circle cx="8" cy="9" r="2.6" class="dab"/><circle cx="16" cy="15" r="2.6" class="dab"/>', moves: '<path d="M4 6.5h16M4 12h16"/><path d="M4 17.5c7 0 7-1 16-3.5" class="dab_"/>', circle: '<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v2.4M19.4 7.7l-2.1 1.2M19.4 16.3l-2.1-1.2M12 20.6v-2.4M4.6 16.3l2.1-1.2"/><circle cx="4.6" cy="7.7" r="2.6" class="dab"/>', homes: '<path d="M3 12h6c4.5 0 4.5-5.5 9-5.5M9 12c4.5 0 4.5 5.5 9 5.5"/><circle cx="6" cy="12" r="2.6" class="dab"/><rect x="16.4" y="4.3" width="4.4" height="4.4" rx=".7"/><rect x="16.4" y="15.3" width="4.4" height="4.4" rx=".7"/>', seam: '<path d="M4 18h5v-3.5h5V11h3V7.5h4"/><circle cx="15.5" cy="11" r="2.2" class="dab"/>' };
const and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1), esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

// P is what the page lends: el, type, state, change, instrument, board, geo (where the windows are), redraw, hear, guide (go to a lesson), take (keep what is shown and close), close, open_, muted, store, keep, calm
export function ideas(P) {
  const { el } = P; let run = null, open_ = null;
  // ---- Sound, with the picture keeping time ----
  const midi = (s, f) => P.instrument().midi[s] + f, low = s => Math.max(P.instrument().capo || 0, P.instrument().starts?.[s] || 0);
  function hush() { open_?.stop?.(); if (!run) return; clearInterval(run.timer); for (const v of run.voices) sound.stop(v); const end = run.end; run = null; end?.(); P.playing(); }
  async function perform(notes, cues = [], end) {
    hush(); P.open_(); const r = run = { voices: [], end }; P.playing(); await sound.ready(notes.map(n => ({ s: n.s, f: n.f, midi: midi(n.s, n.f) }))).catch(() => {}); if (run !== r) return; const t0 = sound.context().currentTime + .07, last = Math.max(...notes.map(n => n.t + (n.d || 1.4))), todo = [...cues].sort((a, b) => a.t - b.t);
    for (const n of notes) sound.play(keyOf(n.s, n.f), n.s, n.f, midi(n.s, n.f), t0 + n.t, n.v ?? .75, n.d || 1.4).then(v => run === r ? r.voices.push(v) : sound.stop(v)).catch(() => {});
    r.timer = setInterval(() => { const t = sound.heard() - t0; while (todo.length && todo[0].t <= t) todo.shift().do(); P.board().wake(); if (t > last) { run.voices = []; hush(); } }, 25); P.board().wake();
  }
  const sing = (s, f, v = .8) => { P.open_(); sound.ready([{ s, f, midi: midi(s, f) }]).then(() => sound.play(keyOf(s, f), s, f, midi(s, f), 0, v, 2.2)).then(() => P.board().wake()).catch(() => {}); };
  // ---- Guess first, then see ----  A question is asked once the picture is up. Right or wrong it is answered at once, and it may come back another day, sooner if it was not there. Nothing is counted for anyone to see.
  const kept = id => (P.store.ideas ||= {})[id] ||= {}, settleOn = (id, right) => { const o = kept(id), n = right ? Math.min(DAYS.length - 1, (o.n ?? -1) + 1) : 0; P.keep({ ideas: { ...P.store.ideas, [id]: { ...o, n, due: Date.now() + (right ? DAYS[n] : 1) * DAY } } }); };
  // ---- Pieces of the words column ----
  const key = (name, act, more = {}, cls = '') => el('button.pkey' + cls, { on: act, 'data-k': 'i' + name.replace(/\W/g, ''), ...more }, el('span', {}, name)), icon = id => { const t = document.createElement('template'); t.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`; return t.content.firstChild; };
  const playKey = (name, act) => el('button.pkey.dark', { 'data-k': 'iplay', title: 'Space', on: () => run ? hush() : act() }, el('i', { html: run ? '<svg viewBox="0 0 10 10"><path d="M1.5 1.5H8.5V8.5H1.5Z"/></svg>' : '<svg viewBox="0 0 10 10"><path d="M1.8 .8L9 5L1.8 9.2Z"/></svg>' }), el('span', {}, run ? 'Stop' : name));
  const swap = (label, items, on, act) => el('div.pick2', { role: 'group', 'aria-label': label }, el('span.q', {}, label), items.map(([id, name]) => el('button', { 'data-k': 'i' + label + id, 'aria-pressed': String(on === id), on: () => act(id) }, name)));
  const head = (id, name) => el('p.what', {}, icon(id), el('span', {}, name), el('button.done', { 'data-k': 'idone', title: 'Esc', on: P.close }, 'Close'));
  const homes = me => me.homes ? el('div.homes', { role: 'group', 'aria-label': 'Home note' }, ['C', 'G', 'D', 'A', 'E', 'B', 'Fs', 'Db', 'Ab', 'Eb', 'Bb', 'F'].map(t => el('button', { 'data-k': 'ih' + t, 'aria-pressed': String(P.state().tonic === t), on: () => { me.homes = false; hush(); me.fresh?.(); P.change({ tonic: t }); } }, show(parse(t))))) : null;
  const homeKey = (me, t = P.state().tonic) => el('button.home_', { 'data-k': 'ihome', title: 'Another home note', 'aria-expanded': String(!!me.homes), on: () => { me.homes = !me.homes; P.redraw(); } }, show(parse(t)));
  // The pages supply the actions. Keep their actual buttons, so a change of
  // wording cannot lose the callback, pressed state or keyboard focus.
  function moves(body) {
    const button = (...ids) => ids.map(id => body.querySelector('[data-k="' + id + '"]')).find(Boolean);
    const hear = button('iplay', 'iHearthechord') || body.querySelector('.atlas.bare .sound-word');
    const guess = button('iguess', 'ciask', 'iAskagain', 'iAskmeagain');
    const show = button('iShowme', 'dshow');
    const home = button('ihome', 'dchord'), ring = body.querySelector('.homes');
    const song = button('cisong', 'iover', 'impsong', 'ionsong');
    const neck = button('itake', 'citake', 'word-neck');
    const keys = el('div.keys'), links = el('div.more_');
    const emptied = new Set();
    function move(node, parent, id, label) {
      if (!node) return;
      const original = node.textContent.trim();
      const from = node.parentElement;
      if (node.classList.contains('home_')) node.replaceWith(original);
      if (from !== body && !from.classList.contains('atlas')) emptied.add(from);
      node.dataset.move = id;
      node.className = parent === links ? 'link' : id === 'hear' ? 'pkey dark' : 'pkey';
      if (original !== label) node.title = original;
      if (id === 'hear') {
        node.setAttribute('aria-keyshortcuts', 'Space');
        node.title = original + ' · Space';
      }
      if (id === 'key') {
        node.setAttribute('aria-keyshortcuts', 'K');
        node.title = original + ' · K';
      }
      const glyph = node.querySelector('i svg')?.parentElement;
      node.replaceChildren(el('span', {}, label));
      if (glyph) node.prepend(glyph);
      parent.append(node);
    }
    move(hear, keys, 'hear', hear?.textContent.trim() === 'Stop' ? 'Stop' : 'Hear it');
    move(guess, keys, 'guess', 'Guess first');
    move(show, keys, 'show', 'Show me');
    move(home, links, 'key', home?.dataset.k === 'dchord' && home.textContent === 'Song chords' ? 'Key and song' : 'Key');
    // A rhythm can return to the single chord with the same move.
    if (song?.dataset.k === 'ionsong') {
      const one = button('ionone'), on = song.getAttribute('aria-pressed') === 'true';
      song.parentElement.remove();
      move(on ? one : song, links, 'song', on ? 'Back to C' : 'Try it on my song');
    } else move(song, links, 'song', 'Try it on my song');
    move(neck, links, 'neck', 'On the neck');
    if (!keys.childElementCount && !links.childElementCount) return;
    for (const group of emptied) if (!group.textContent.trim() && !group.querySelector('button,input')) group.remove();
    const strip = el('div.moves', { role: 'group', 'aria-label': 'Actions' },
      keys.childElementCount ? keys : null, links.childElementCount ? links : null, ring);
    const heading = body.querySelector(':scope > .inkey') || body.querySelector(':scope > h1') ||
      body.querySelector('.resume') || body.querySelector('.what');
    const question = body.querySelector(':scope > p.read');
    if (heading && question && !question.querySelector('button,input')) heading.after(question, strip);
    else if (heading) heading.after(strip);
    else body.prepend(strip);
  }

  // The picture's letters and lines, in window pixels. Text is set in the page's own faces.
  const txt = (x, y, t, cls = '', more = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls}" ${more}>${esc(t)}</text>`, line = (x0, y0, x1, y1, cls = '') => `<path class="${cls}" d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}"/>`;
  const tip = (x, y, a, r, cls) => `<path class="${cls}" d="M${(x - r * Math.cos(a - .5)).toFixed(1)} ${(y - r * Math.sin(a - .5)).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}L${(x - r * Math.cos(a + .5)).toFixed(1)} ${(y - r * Math.sin(a + .5)).toFixed(1)}"/>`;
  const piece = (j, p, role, label, more = {}) => ({ s: LOOSE, f: j, p, role, solid: true, label, name: label, sub: null, hue: null, dim: false, homeCue: false, ring: null, finger: null, midi: 0, degree: '', ...more });

  // ---- The Mode ruler ----  One string of the neck, laid out over it seven times. Every number stands over its own fret, so the change from one mode to the next is a thing you can see move.
  const DOWN = {
    lydian: () => 'Major, with the 4 a fret higher. Nothing sits a half step above the 3 any more, so the home chord can ring for as long as it likes.',
    major: c => `The plain major scale. ${c.old} was already out of the way in Lydian. Here ${c.now} drops back and leans down on the 3, and the 7 leans up on home.`,
    mixolydian: c => `Major, with the 7 a fret lower. ${c.old} leaned hard on home. ${c.now} sits a whole step under it, so nothing hurries.`,
    dorian: () => 'The 3 drops, and that alone makes it minor. The 6 stays high, which is why it sounds brighter than natural minor.',
    minor: () => 'Natural minor. The 6 drops until it sits one fret above the 5, and leans down on it.',
    phrygian: c => `Minor, with the 2 a fret lower. ${c.now} sits right above home and presses down on it. That one half step is the whole colour.`,
    locrian: () => 'Now the 5 drops as well. The home chord is diminished, with nothing solid under it, so home never quite feels like home.' };
  const UP = {
    lydian: c => `The 4 climbs a fret, from ${c.old} to ${c.now}. It stops leaning on the 3, and the home chord can ring for as long as it likes.`,
    major: c => `The 7 climbs to ${c.now}, one fret under home, and leans on it. That is the pull of plain major.`,
    mixolydian: () => 'The 3 climbs, and minor turns major. The 7 is still low, so nothing leans on home yet.',
    dorian: () => 'The 6 climbs a fret and stops leaning on the 5. Still minor, with some light let in.',
    minor: () => 'The 2 climbs to a whole step above home, and the weight comes off it. This is natural minor.',
    phrygian: () => 'The 5 climbs back to a true fifth, so home has something to stand on again. The ♭2 still presses down on it.' };
  DOWN.major = () => 'The plain major scale. The 4 drops back and leans down on the 3, and the 7 leans up on home. Two small leans, and the ear knows where it lives.';
  const TELL = { lydian: [3, [0, 1, 6]], major: [6, [0, 4, 3]], mixolydian: [6, [0, 6, 3]], dorian: [5, [0, 3, 6]], minor: [5, [0, 5, 6]], phrygian: [1, [0, 1, 6]], locrian: [4, [0, 1, 4]] };
  function ruler(o) {
    let lesson, seen = !!o.seen, found = [];
    const reset = () => { seen = false; found = []; told = ''; hot = null; guess = null; };
    const reveal = () => { seen = true; told = ''; found = []; P.redraw(); };
    function choose(pc) {
      const k = makeKey(P.state().tonic, P.state().scale).degrees.findIndex(d => d.pc === pc);
      if (!lesson.keys.includes(k)) {
        told = k < 0 ? 'Try a note on the raised row.' : lesson.same ? 'Count again from home.' :
          lesson.names[k] + ' stays where it was. Try another note.';
        return P.redraw();
      }
      if (!found.includes(k)) found.push(k);
      if (found.length === lesson.keys.length) return reveal();
      told = lesson.names[k] + ' moves. Which other note moves with it?';
      P.redraw();
    }
    // The moving hexagon is a temporary mark on the paper, like the name on
    // the neck during playback. Use the same journey for a press and a cue.
    let frame = null;
    function clearSlide() {
      if (frame == null) return;
      cancelAnimationFrame(frame); frame = null; P.mark([]);
    }
    function slide({from,to}) {
      clearSlide();
      if (P.calm()) return;
      const g = P.geo(), {s,f} = string(), a = g.mm(f+from), b = g.mm(f+to), y = g.up(me.rowsAt(g)[at()].y);
      let start;
      const draw = now => {
        start ??= now;
        const t = (now-start)/430;
        if (t>=1 || P.calm()) return clearSlide();
        const k = Math.min(1,t/.82), x = a+(b-a)*k*k*(3-2*k);
        P.mark([{ t:'dot', s, f:f+to, kind:'slide'+now, p:[x,y], shape:3, r:4, tone:'colour', a:Math.min(1,(1-t)/.18) }]);
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    }
    let family = 'major', rows = [], way = 1, guess = null, told = '', hot = null, trail = false, moved = null, ghost = null;
    const name = id => id === 'major' ? 'Major' : id === 'minor' ? 'Minor' : [...SCALES, ...MODES].find(s => s[0] === id || s.id === id)?.[1] ?? rows.find(r => r.id === id)?.name ?? id, greek = r => ({ major: 'Ionian', minor: 'Aeolian' }[r.id] ?? r.name);
    const sync = () => { const st = P.state(), fam = FAMILIES.find(f => (f.modes ?? f[2]).includes(st.scale)); family = fam?.id ?? fam?.[0] ?? 'major'; rows = modesOf(family); return Math.max(0, rows.findIndex(r => r.id === st.scale)); }, at = () => rows.findIndex(r => r.id === P.state().scale);
    // Which step is green here, and where it came from: from the row above going down, from the row below going up.
    const change = (i = at()) => { const r = rows[i]; if (!r) return []; if (lesson?.moves && r.id === P.state().scale) return lesson.moves; if (lesson?.same) return []; if (family !== 'major') return r.moved.map((m, k) => m ? { k, to: r.steps[k], from: r.steps[k] - m, d: m } : null).filter(Boolean); const other = rows[i - 1] && way > 0 ? rows[i - 1] : rows[i + 1] ?? rows[i - 1], k = r.steps.findIndex((x, k) => x !== other.steps[k]); return [{ k, to: r.steps[k], from: other.steps[k], d: r.steps[k] - other.steps[k], row: rows.indexOf(other) }]; };
    // The string with the lowest home note that still has room for the octave, and of those the one nearest the ruler.
    const string = (pc = makeKey(P.state().tonic, 'major').tpc) => { const inst = P.instrument(); let best = null; for (let s = 0; s < inst.n; s++) { let f = low(s); while (mod(midi(s, f), 12) !== pc) f++; if (f + 12 <= inst.frets && (!best || f <= best.f)) best = { s, f }; } return best ?? { s: inst.n - 1, f: low(inst.n - 1) }; };
    const label = (i, k) => makeKey(P.state().tonic, rows[i].id).degrees[k].label, spelt = (i, k) => show(makeKey(P.state().tonic, rows[i].id).degrees[k].sp), old = (i, c) => c.old ?? (family === 'major' ? spelt(c.row, c.k) : show(makeKey(P.state().tonic, rows[i].near.id).degrees[c.k].sp));
    const go = (i, play = true) => { if (i < 0 || i >= rows.length || i === at()) return; const was = at(); hush(); reset(); told = ''; way = i > was ? 1 : -1; if (Math.abs(i - was) > 1) way = 1; if (i === 0) way = -1; guess = null; if (family === 'major' && Math.abs(i - was) === 1) { const k = rows[i].steps.findIndex((x, k) => x !== rows[was].steps[k]); ghost = { from: rows[was].steps[k], to: rows[i].steps[k] }; } P.change({ scale: rows[i].id }); if (play && !lesson) note(change(i)[0]); };
    const note = c => { if (!c) return; const g = string(); sing(g.s, g.f + c.to); }, step = d => { const i = at() + d; if (i < 0 || i >= rows.length) return; if (lesson || !kept('ruler').ask || family !== 'major') return go(i); hush(); hot = null; const k = rows[i].steps.findIndex((x, k) => x !== rows[at()].steps[k]); guess = { d, i, k, tries: 0 }; told = ''; P.redraw(); };
    function answer(pc) {
      const key_ = makeKey(P.state().tonic, P.state().scale), k = key_.degrees.findIndex(d => d.pc === pc); if (k < 0) { told = pc === mod(key_.tpc + rows[guess.i].steps[guess.k], 12) ? 'That is where it lands. Which note did it come from?' : 'That one is not in either mode. Try a note with a piece on it.'; return P.redraw(); }
      if (k === guess.k) { const { i, tries } = guess; settleOn('ruler', !tries); guess = null; return go(i); }
      guess.tries++; told = `${show(key_.degrees[k].sp)} stays where it is: both modes have the ${key_.degrees[k].label}. ${guess.tries > 1 ? `Look at the ${rows[guess.i].steps[guess.k] < 3 ? '2' : rows[guess.i].steps[guess.k] < 5 && guess.k === 2 ? '3' : String(guess.k + 1)}.` : 'Try another.'}`; P.redraw();
    }
    const who = k => { const lab = label(at(), k), has = rows.filter((_, i) => label(i, k) === lab), n = rows.length; return `${spelt(at(), k)} is the ${k ? lab : '1, home'}. ${has.length === n ? 'Every mode here has it.' : has.length === 1 ? `Only ${greek(has[0])} has it.` : family !== 'major' ? `${and(has.map(greek))} have it.` : has[0] === rows[0] ? `${greek(has.at(-1))} and everything brighter have it.` : `${greek(has[0])} and everything darker have it.`}`; };
    const me = {
      kind: 'idea', id: 'ruler', stop: clearSlide, end: clearSlide, name: 'Mode ruler', labels: null, total: 1, least: () => string().f + 12, side: u => Math.max(7.4 * u, ...(rows.length ? rows : modesOf('major')).map(r => P.wide(greek(r), `600 ${1.6 * u}px FaceNews, FaceAcc, serif`))) + .3 * u, tall: (k, u) => 7 * Math.max(9.4 * k, 1.95 * u) + 1.5 * u,
      step, begin: () => ({ scale: wordModes[o.term] ?? (FAMILIES.some(f => (f.modes ?? f[2]).includes(o.scale)) ? o.scale : 'mixolydian'), ...(o.tonic ? { tonic: o.tonic } : {}), tab: 'neck', labels: 'notes' }), fresh: reset,
      scene(st) {
        const i = Math.max(0, sync());
        lesson = family !== 'major' || wordModes[o.term] === rows[i].id ? study(o.term, st.tonic, rows[i]) : null;
        const sc = model.scene(model.clean({ ...st, tab: 'neck', show: 'scale', box: null, octaves: false, over: null, symbol: null, labels: 'notes', sys: undefined })), c = change(i), key_ = makeKey(st.tonic, rows[i].id), green = new Set(guess || lesson && !seen ? [] : c.map(x => mod(key_.tpc + x.to, 12))); moved = c; const on = string();
        return { ...sc, title: `${show(parse(st.tonic))} ${greek(rows[i])}`, caption: '', ink: [], ahead: [], plays: [], notes: sc.notes.map(n => lesson?.same && seen && mod(n.midi, 12) === key_.degrees[lesson.keys[0]].pc && n.s === on.s && n.f >= on.f && n.f <= on.f+12
          ? { ...n, role: lesson.parent ? 'home' : 'tone', solid: true, ring: 'held', dim: false }
          : green.has(mod(n.midi, 12)) ? { ...n, role: 'colour', solid: true, dim: false } : n.s === on.s && n.f >= on.f && n.f <= on.f + 12 && n.role !== 'home' ? { ...n, role: 'tone', solid: true, dim: false } : n) };      // the ruler's own string is all clay, so the eye finds the same row in both windows
      },
      rowsAt(g) { const pad = .75 * g.u, h = (g.pic.h - pad * 2) / rows.length; return rows.map((r, i) => ({ r, i, h, y: g.pic.y + pad + h * (i + .5) })); },
      loose(g) { const i = at(), row = me.rowsAt(g)[i], { s, f } = string(), green = new Set(guess || lesson && !seen ? [] : change(i).map(c => c.k)); if (!row) return []; return [...rows[i].steps, 12].map((x, j) => { const k = j % 7, home = k === 0; me.under[j] = keyOf(s, f + x); const focus = lesson?.same && seen && lesson.keys.includes(k);
        return piece(j, [g.mm(f + x), g.up(row.y)], home || focus && lesson.parent ? 'home' : green.has(k) ? 'colour' : 'tone',
          lesson?.same && !seen ? lesson.names[k] : j === 7 ? '8' : label(i, k),
          { homeCue: home, midi: midi(s, f+x), ring: focus || found.includes(k) ? 'held' : null }); }); },
      under: [], echo(into) { me.under.forEach((k, j) => { const v = into[k]; if (v > into[keyOf(LOOSE, j)]) into[keyOf(LOOSE, j)] = v; }); },
      drawn(g) {
        const { f } = string(), list = me.rowsAt(g), i = at(), on = list[i], x = n => g.x(f + n);
        const { u, k, pic } = g, top = pic.y, end = top + pic.h, scale = k * sizes(k).k, cs = change(i);
        const mm = (a,b) => [g.back(a),g.up(b)], out = [];
        out.push({ t:'lines', id:'wires', at:Array.from({length:g.to}, (_,j) => [mm(g.wire(j+1),top),mm(g.wire(j+1),end)]), w:'hair', a:.22 });
        out.push({ t:'line', id:'nut', at:[mm(g.wire(0),top),mm(g.wire(0),end)], w:'firm', a:.72 });
        if (hot != null) out.push({ t:'line', id:'lane', at:[mm(x(hot),top),mm(x(hot),end)], wide:10.8, tone:'ink', a:.07 });
        for (const { r, i:j, y } of list) {
          const here = j === i, named = here || guess?.i === j, weight = named ? 600 : 400;
          const size = (here ? 1.6 : 1.32)*u, text = greek(r), width = P.wide(text, weight+' '+size+'px FaceNews, FaceAcc, serif');
          out.push({ t:'text', id:'mode'+j, p:mm(g.x(0)-g.dir*(6.1*k+.35*u+width/2),y), text, face:'serif', size:size/scale, weight, a:named ? 1 : .72 });
          if (here || guess && (j-i)*guess.d > 0) continue;
          for (const [q,n] of [...r.steps,12].entries()) {
            const bright = !guess && !lesson && family==='major' && cs.some(c => c.row===j && c.k===q), home = q%7===0;
            out.push({ t:'text', id:'degree'+(j*8+q), p:mm(x(n),y), text:q===7?'8':label(j,q),
              tone:bright?'colour':home?'home':'ink', weight:hot===n || bright ? 700 : home ? 680 : 560, size:(hot===n?1.5:1.28)*u/scale });
          }
        }
        if (on) {
          out.push({ t:'line', id:'string', at:[mm(x(0),on.y),mm(x(12),on.y)], w:'line', a:.8 });
          if (!guess && !lesson && family==='major') for (const c of cs) {
            const y = list[c.row].y, sign = Math.sign(on.y-y), dy = on.y-y;
            const length = Math.hypot(x(c.to)-x(c.from),dy), r = 4.9*k/length;
            const a = x(c.from), b = x(c.to);
            out.push({ t:'line', id:'shift', at:[mm(a,y+sign*.68*u),mm(b+(a-b)*r,on.y-dy*r)], w:'firm', tone:'colour', arrow:true });
          }
        }
        return out;
      },
      draw(g, svg) {
        const { s,f } = string(), x = n => g.x(f+n), i = at();
        svg.innerHTML = me.rowsAt(g).map(({r,y,h,i:j}) =>
          `<g class="row${j===i?' on':''}${guess?.i===j?' next':''}" data-i="${j}" role="button" tabindex="0" aria-pressed="${j===i}" aria-label="${esc(show(parse(P.state().tonic))+' '+greek(r))}"><rect class="hit" x="${g.pic.x}" y="${y-h/2}" width="${g.pic.w}" height="${h}"/></g>`).join('');
        if (ghost) { slide(ghost); ghost = null; }
        // Press a row to go there. Drag up and down to run through them, hearing the note that moves each time.
        const rowOf = e => +(e.target.closest?.('[data-i]')?.dataset.i ?? -1), near = e => { const row = me.rowsAt(g)[at()]; if (!row || Math.abs(e.clientY - row.y) > row.h / 2) return -1; let b = -1, d = 6 * g.k; [...rows[at()].steps, 12].forEach((n, j) => { const q = Math.abs(e.clientX - x(n)); if (q < d) { d = q; b = j; } }); return b; };
        svg.onpointerdown = e => { const j = near(e); if (j >= 0) { const k = j % 7; if (lesson && !seen) return choose(makeKey(P.state().tonic, P.state().scale).degrees[k].pc); if (guess) return answer(makeKey(P.state().tonic, P.state().scale).degrees[k].pc); sing(s, f + [...rows[at()].steps, 12][j]); hot = [...rows[at()].steps, 12][j]; told = who(k); P.redraw(); return; } const i2 = rowOf(e); if (i2 < 0) return; trail = true; go(i2); svg.setPointerCapture?.(e.pointerId); };
        svg.onpointermove = e => { P.board().hover(near(e) >= 0 ? keyOf(LOOSE, near(e)) : -1); if (!trail || !e.buttons) return; const j = me.rowsAt(g).findIndex(q => Math.abs(e.clientY - q.y) <= q.h / 2); if (j >= 0 && j !== at()) go(j); }; svg.onpointerup = svg.onpointercancel = () => { trail = false; };
        svg.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); go(at() + d); P.pic().querySelector('.row.on')?.focus(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(rowOf(e)); } };
      },
      spot() { if (guess || (lesson && !seen)) return { ask: true }; const { s, f } = string(), c = change(); return c.length ? { look: c.flatMap(x => [{ s, f: f + x.to }, { loose: x.k }]), both: true } : null; },      // the note that makes this mode, in the picture and on the neck under it
      touch(s, f, asking) { if (asking) return true; const pc = mod(midi(s, f), 12); if (lesson && !seen) { choose(pc); return true; } if (guess) { answer(pc); return true; } const k = makeKey(P.state().tonic, P.state().scale).degrees.findIndex(d => d.pc === pc); if (k < 0) { const r = rows.find(r => makeKey(P.state().tonic, r.id).degrees.some(d => d.pc === pc)); told = r ? `Not in this one. ${greek(r)} has it.` : 'Not in any of these.'; hot = null; } else { told = who(k); hot = rows[at()].steps[k]; } P.redraw(); return true; },
      // Home held low, the note where it was, the note where it is, and then the whole mode, so the ear gets the change first and the place it lives in second.
      play() { const { s, f } = string(), i = at(), c = change(i)[0], inst = P.instrument(), tonic = makeKey(P.state().tonic, 'major').tpc; let d = null; for (let q = 0; q < s && !d; q++) for (let g = low(q); g < low(q) + 8; g++) if (mod(midi(q, g), 12) === tonic) { d = { s: q, f: g }; break; } if (guess) { guess = null; } const up = [...rows[i].steps, 12];
        if (lesson) {
          // Keep the question open while listening. First the comparison,
          // then the row, in exactly the same register as the neck.
          const line = lesson.same ? up : [...lesson.moves.flatMap(m => [m.from, m.to]), ...up];
          if (lesson.parent) {
            // The parent tonic lies two frets below the Dorian tonic.
            // If that is off this string, use another one with room.
            const parent = string(mod(tonic - 2, 12));
            return perform([[0,2,4,5,7,9,11,12], up].flatMap((steps, pass) => steps.map((n, j) =>
              ({ s: pass ? s : parent.s, f: (pass ? f : parent.f)+n, t: pass*3.1+j*.31, d: j === 7 ? .8 : .3 }))));
          }
          return perform(line.map((n, j) => ({ s, f: f+n, t: j*.44, d: j===line.length-1?1:.42 })));
        }
        perform([...(d ? [{ ...d, t: 0, d: 4.4, v: .5 }, { ...d, t: 4.5, d: 4.6, v: .5 }] : []), { s, f: f + c.from, t: .8, d: 1.5, v: .8 }, { s, f: f + c.to, t: 2.4, d: 1.9, v: .9 }, ...up.map((n, j) => ({ s, f: f + n, t: 4.5 + j * .3, d: j === 7 ? 1.9 : .5, v: j === c.k ? .9 : .62 }))],
          [{ t: .55, do: () => { me.lit = c; P.light(); P.mark([{ t: 'name', s, f: f + c.from, text: old(i, c), tone: 'colour' }]); } }, { t: 2.38, do: () => { P.mark([]); slide(c); } }, { t: 4.3, do: () => { me.lit = null; P.light(); } }], () => { me.lit = null; P.mark([]); P.light(); }); },
      words() {
        const i = at(), r = rows[i], cs = change(i), c = cs[0], st = P.state(), key_ = makeKey(st.tonic, r.id), asked = kept('ruler').ask, info = c && { now: spelt(i, c.k), old: old(i, c) }, { s, f } = string(), n = P.instrument().n, chords = chordsOf(key_, false);
        // The three chords players reach for to bring a mode out, and the note that does it. The other families are worked out: whatever holds the green note.
        const T = family === 'major' && TELL[r.id], tell = T ? T[0] : c?.k, holds_ = ch => tell != null && ch.tones.some(t => t.pc === key_.degrees[tell].pc), plain_ = ch => !/°|dim|\+/.test(ch.symbol), three = T ? T[1].map(d => chords[d]) : [chords[0], ...[...chords.slice(1).filter(ch => holds_(ch) && plain_(ch)), ...chords.slice(1).filter(ch => !holds_(ch) && plain_(ch)), ...chords.slice(1)].slice(0, 2)];
        me.selection = { seen: !!lesson && seen };
        return [head('ruler', lesson && wordModes[o.term] === r.id ? P.termName(o.term) : 'Mode ruler'), el('h1', {}, homeKey(me), ' ' + greek(r)), homes(me),
          lesson ? [
            el('p.read.ask', {}, seen ? lesson.answer : lesson.question),
            !seen ? el('div.keys', {}, key('Show me', reveal)) :
              lesson.changed ? el('p.shift', {}, el('b', {}, lesson.changed),
                el('span.q', {}, lesson.moves.map(m => 'Fret ' + (f + m.from) + ' → ' + (f + m.to)).join(' · '))) :
                el('p.inkey', {}, el('b', {}, lesson.names[lesson.keys[0]]), ' · Fret ' + (f + r.steps[lesson.keys[0]]))
          ] : guess ? [el('p.read.ask', {}, `One note ${guess.d > 0 ? 'drops' : 'climbs'} a fret to make ${greek(rows[guess.i])}. Which one? Press it.`), el('div.keys', {}, key('Show me', () => { settleOn('ruler', false); go(guess.i); }), key('Never mind', () => { guess = null; told = ''; P.redraw(); }, {}, '.plain'))]
            : [el('p.read', {}, family === 'major' ? (way < 0 && UP[r.id] ? UP : DOWN)[r.id](info) : cs.length ? `Set beside ${greek(r.near)}, ${cs.length === 1 ? 'one note is' : (cs.length === 2 ? 'two' : cs.length) + ' notes are'} different: ${and(cs.map(x => `${label(i, x.k)} where ${greek(r.near)} has ${makeKey(st.tonic, r.near.id).degrees[x.k].label}`))}.` : 'The scale this family is named for.'),
              c && family === 'major' ? el('p.shift', {}, el('b', {}, label(c.row, c.k), el('i', {}, '→'), label(i, c.k)), el('span.q', {}, `${info.old}, fret ${f + c.from}`, el('br'), `${info.now}, fret ${f + c.to}`)) : null],
          el('p.told', { role: 'status' }, told), guess ? null : [el('div.keys', {}, key('Brighter', () => step(-1), { 'aria-disabled': String(i === 0), title: 'Up' }, '.up'), key('Darker', () => step(1), { 'aria-disabled': String(i === rows.length - 1), title: 'Down' }, '.down')), el('div.keys', {}, playKey('Hear the note move', me.play)),
            lesson && (!seen || lesson.same || r.id === 'altered') ? null : el('div.chordrow', {}, el('h3', {}, 'Three chords that show it'), el('div.cards', {}, three.map((ch, j) => el('button.card_' + (j === 0 ? '.sand' : holds_(ch) ? '.mist' : '.sage'), { 'data-k': 'ic' + j, title: 'Hear it', on: () => P.hear(P.symbolOf(ch)) }, el('b', {}, show(ch.root) + ch.symbol), el('span', {}, (/^[♭♯]/.exec(label(i, ch.deg))?.[0] ?? '') + ch.roman), el('span.q', {}, j === 0 ? 'home' : holds_(ch) ? `has the ${label(i, tell)}` : 'away'), P.grip(P.symbolOf(ch))))))],
          el('div.more_', {}, lesson ? seen ? key('Ask again', () => { reset(); P.redraw(); }) : null : el('button.sw_', { 'data-k': 'iguess', role: 'switch', 'aria-checked': String(!!asked), on: () => { P.keep({ ideas: { ...P.store.ideas, ruler: { ...kept('ruler'), ask: !asked } } }); guess = null; told = ''; P.redraw(); } }, el('i'), 'Guess before you see'), el('button.link', { 'data-k': 'itake', on: () => P.take({ tonic: st.tonic, scale: st.scale }) }, 'Put it on the neck'), el('button.link', { 'data-k': 'iread', on: () => P.guide('FS03') }, 'Read about it')),
          el('p.note', {}, `The ruler is string ${n - s}, laid out over the neck. Every number stands over its own fret.`), FAMILIES.length > 1 ? swap('Modes of', FAMILIES.map(x => [x.id ?? x[0], { major: 'Major', melodicMinor: 'Melodic minor', harmonicMinor: 'Harmonic minor', harmonicMajor: 'Harmonic major' }[x.id ?? x[0]] ?? (x.id ?? x[0])]), family, id => { hush(); reset(); way = 1; P.change({ scale: modesOf(id)[0].id === 'lydian' ? 'mixolydian' : modesOf(id)[0].id }); }) : null];
      } };
    return me;
  }

  // ---- Why the shape bends ----  The strings set side by side by how they sound, not by where they lie. Equal jumps make a straight line there, and the one string that starts early is easy to see.
  function seam(o) {
    // Words asks what the shift is. The picture asks where the next note lands.
    let shape = o.shape || 'fourths', seen = o.seen ?? (o.term === 'b-string-shift'), told = '', tries = 0;
    const four = () => P.state().tuning === 'allFourths', open_ = () => { const i = P.instrument(); return Array.from({ length: i.n }, (_, s) => i.midi[s]); }, chain = () => { const M = open_(), by = shape === 'octaves' ? 12 : 5, over = shape === 'octaves' ? 2 : 1, out = [{ s: 0, f: 3, m: M[0] + 3 }]; for (let s = over; s < M.length; s += over) out.push({ s, m: out[0].m + by * out.length, f: out[0].m + by * out.length - M[s] }); return out; };
    const bend = () => { const M = open_(); return M.findIndex((m, s) => s && m - M[s - 1] !== 5); }, first = () => chain().findIndex((q, i, c) => q.f !== c[0].f + (shape === 'octaves' ? 2 * i : 0)), shown = () => { const c = chain(), b = first(); return seen || b < 0 ? c : c.slice(0, b); }, nameAt = m => show(makeKey('G', 'major').degrees.find(d => d.pc === mod(m, 12))?.sp ?? parse(['C', 'Cs', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B'][mod(m, 12)]));
    const answer = (s, f) => { const q = chain()[first()]; if (s !== q.s) { told = `Press a fret on string ${P.instrument().n - q.s}.`; return P.redraw(); } if (f === q.f) { settleOn('seam', !tries); seen = true; told = ''; P.change({}); return me.play(); } tries++; told = f === q.f - 1 ? `Fret ${f} is where the pattern says. Listen: it lands a half step short.` : `Fret ${f} is ${Math.abs(f - q.f)} frets out. Think how the last few jumps went.`; P.redraw(); };
    const me = {
      kind: 'idea', id: 'seam', name: 'Why the shape bends', labels: null, total: 1, least: () => 12, side: () => 0, tall: (k, u) => 6 * Math.max(9.2 * k, 2.6 * u) + 2.4 * u, fresh() { seen = false; told = ''; tries = 0; },
      begin: () => ({ inst: 'guitar', tuning: 'standard', capo: 0, tab: 'neck', labels: 'notes' }),
      scene(st) { const base = model.scene(model.clean({ ...st, tab: 'neck', show: 'root', box: null, octaves: false })), c = shown(), b = first(); return { ...base, title: 'Why the shape bends', caption: '', plays: [], ahead: [], notes: c.map((q, i) => ({ s: q.s, f: q.f, midi: q.m, name: nameAt(q.m), degree: '', role: i === 0 ? 'root' : b >= 0 && i >= b ? 'colour' : 'tone', solid: true, label: nameAt(q.m), sub: null, finger: null, hue: null, dim: false, homeCue: false, ring: null })), ink: c.slice(1).map((q, i) => ({ t: 'line', pts: [[c[i].s, c[i].f], [q.s, q.f]], tone: b >= 0 && i + 1 === b ? 'colour' : 'ink', w: .5, a: .8 })) }; },
      room(g) { const M = open_(), n = M.length, hi = chain().at(-1).m + 2, lo = M[0] - 1.4, x0 = g.pic.x + 1.2 * g.u, w = g.pic.w - 2.4 * g.u, x = m => g.flip(x0 + (m - lo) / (hi - lo) * w), pad = 1.3 * g.u, h = (g.pic.h - pad * 2) / n, y = s => g.pic.y + pad + h * (g.rowOf(s) + .5); return { M, n, x, y, h, hi }; },
      loose(g) { const { x, y } = me.room(g), b = first(); me.at = shown().map(q => ({ ...q, key: keyOf(q.s, q.f), x: x(q.m), y: y(q.s) })); return me.at.map((q, j) => piece(j, [g.back(q.x), g.up(q.y)], j === 0 ? 'root' : b >= 0 && j >= b ? 'colour' : 'tone', nameAt(q.m))); },
      echo(into) { me.at?.forEach((q, j) => { const v = into[q.key]; if (v > into[keyOf(LOOSE, j)]) into[keyOf(LOOSE, j)] = v; }); },
      drawn(g) {
        me.loose(g);
        const { M,n,x,y,hi } = me.room(g), { u,k } = g, c = me.at, odd = bend(), type = sizes(k), scale = k*type.k;
        const large = g.W >= 3440 && g.H >= 1440, namePx = large ? k*type.seen(u/k) : u, fretPx = large ? namePx : .96*u;
        const mm = (a,b) => [g.back(a),g.up(b)], out = [];
        for (let s=0; s<n; s++) {
          const end = Math.min(M[s]+13,hi), a = x(M[s]), row = y(s), ticks = [];
          out.push({ t:'line', id:'string'+s, at:[mm(a,row),mm(x(end),row)], w:'line', a:.8 });
          out.push({ t:'line', id:'nut'+s, at:[mm(a,row-.85*u),mm(a,row+.85*u)], w:'firm' });
          for (let f=1; M[s]+f<=end; f++) {
            if (c.some(q=>q.s===s && q.f===f)) continue;
            const px = x(M[s]+f), close = f===4 && s===odd-1;
            ticks.push([mm(px,row-.3*u),mm(px,row+.3*u)]);
            if (close || [3,5,7].includes(f)) out.push({ t:'text', id:'fret'+s+'-'+f, p:mm(px,row+u), text:String(f), size:fretPx/scale,
              weight:close?700:560, tone:close?'colour':'ink', a:close?1:.73 });
          }
          out.push({ t:'lines', id:'ticks'+s, at:ticks, w:'fine', a:.56 });
          if (s) {
            const dir = Math.sign(y(s-1)-row), change = s===odd;
            out.push({ t:'line', id:'drop'+s, at:[mm(a,row+dir*.85*u),mm(a,y(s-1)-dir*.2*u)], w:change?'firm':'fine',
              dash:[.55,1.12], tone:change?'colour':'ink', a:change?1:.55 });
          }
          const title = (n-s)+'  '+nameAt(M[s]), w = P.wide(title,'600 '+namePx+'px FaceSans,FaceAcc');
          out.push({ t:'text', id:'open'+s, p:mm(a-g.dir*(.55*u+w/2),row), text:title, size:namePx/scale, weight:600, tone:s===odd && seen?'colour':'ink' });
        }
        for (let i=1; i<c.length; i++) {
          const a = c[i-1], b = c[i];
          out.push({ t:'line', id:'jump'+i, at:[mm(a.x,a.y),mm(b.x,b.y)], w:'firm', a:.76, ends:[[LOOSE,i-1],[LOOSE,i]] });
        }
        if (!seen && first()>0) {
          // Mark the string to try, without giving away the fret.
          const {s} = chain()[first()];
          out.push({ t:'text', id:'ask', p:mm(x(M[s])-g.dir*3.35*namePx,y(s)), text:'?', size:1.64*u/scale, face:'serif' });
        }
        return out;
      },
      draw(g,svg) {
        me.loose(g);
        const c = me.at, d = 5.5*g.k;
        svg.innerHTML = c.map(({x,y,m,s,f},j) => `<rect class="hit" role="button" tabindex="0" data-i="${j}" aria-label="${nameAt(m)}, string ${P.instrument().n-s}, fret ${f}" x="${x-d}" y="${y-d}" width="${d*2}" height="${d*2}"/>`).join('');
        const near = e => { let b = -1, d = 7 * g.k; c.forEach((q, j) => { const w = Math.hypot(e.clientX - q.x, e.clientY - q.y); if (w < d) { d = w; b = j; } }); return b; };
        svg.onpointerdown = e => { const j = near(e); if (j >= 0) sing(c[j].s, c[j].f); };
        svg.onpointermove = e => { const j = near(e); P.board().hover(j >= 0 ? keyOf(LOOSE, j) : -1); svg.style.cursor = j>=0 ? 'pointer' : ''; };
        svg.onpointerup = svg.onpointercancel = null;
        svg.onkeydown = e => {
          const q = c[e.target.dataset.i];
          if (!q || e.key!=='Enter' && e.key!==' ') return;
          e.preventDefault(); e.stopPropagation(); sing(q.s,q.f);
        };
      },
      spot() { const c = chain(), b = first(); return b < 1 ? null : !seen ? { ask: true } : { compare: [[c[b - 1]], [c[b]]] }; }, spill: true,      // the one jump that bends
      touch(s, f, asking) { if (asking) return true; if (!seen && first() > 0) answer(s, f); return true; },
      play() { const c = shown(); perform(c.map((q, i) => ({ s: q.s, f: q.f, t: i * .55, d: i === c.length - 1 ? 2.2 : .75, v: .8 }))); },
      words() {
        me.selection = { shape, seen };
        const c = chain(), b = first(), q = c[b], n = P.instrument().n, jump = shape === 'octaves' ? 'an octave' : 'a perfect fourth', no = b < 0, S = q && n - q.s;
        return [head('seam', 'Why the shape bends'), el('h1', {}, no ? 'No bend at all' : seen ? 'The strings bend it' : 'One jump, over and over'),
          no ? el('p.read', {}, 'Strings 1 and 2 are tuned up a fret here, so every string starts on fret 5 of the one below. The shape never bends. What it costs is the easy open chords and full barres.')
            : seen ? el('p.read', {}, `${S === 2 ? 'Fret ' + q.f : `Fret ${q.f} on string ${S}`}. String 2 starts early: on fret 4 of string 3, where every other string starts on fret 5 of the one below. So a shape that crosses onto string 2 moves up one fret to make it good.`)
              : el('p.read.ask', {}, shape === 'octaves' ? `Each jump is ${jump}: two strings over, two frets up. Where does the next one land on string ${S}? Press it on the neck.` : `Each jump is ${jump}, and it lands on the same fret four strings running. Where does the next one land on string ${S}? Press it on the neck.`),
          el('p.told', { role: 'status' }, told), el('div.keys', {}, !seen && !no ? key('Show me', () => { seen = true; told = ''; P.change({}); me.play(); }) : null, playKey('Hear the jumps', me.play)),
          swap('Shape', [['fourths', 'Fourths'], ['octaves', 'Octaves']], shape, id => { hush(); shape = id; if (!no) me.fresh(); P.change({}); }), swap('Tuning', [['standard', 'Standard'], ['allFourths', 'All fourths']], four() ? 'allFourths' : 'standard', id => { hush(); told = ''; seen = true; P.change({ tuning: id }); }),
          el('p.note', {}, 'Above, the strings lie side by side by pitch: notes that sound the same stand under each other. The jumps make a straight line there. Only the neck bends.'), el('div.more_', {}, el('button.link', { 'data-k': 'iread', on: () => P.guide('LX-BSTRING') }, 'Read about it'))];
      } };
    return me;
  }
  const playKeyOf = (on, name, act) => el('button.pkey.dark', { 'data-k': 'iplay', title: 'Space', on: act }, el('i', { html: on ? '<svg viewBox="0 0 10 10"><path d="M1.5 1.5H8.5V8.5H1.5Z"/></svg>' : '<svg viewBox="0 0 10 10"><path d="M1.8 .8L9 5L1.8 9.2Z"/></svg>' }), el('span', {}, on ? 'Stop' : name));
  const K = { txt, line, piece, key, playKey, playKeyOf, swap, head, homes, homeKey, sing, perform, strike: l => { P.open_(); sound.ready(l.map(n => ({ s: n.s, f: n.f, midi: midi(n.s, n.f) }))).then(() => { const t0 = sound.context().currentTime + .02; for (const n of l) sound.play(keyOf(n.s, n.f), n.s, n.f, midi(n.s, n.f), t0 + n.t, n.v, n.d).catch(() => {}); P.board().wake(); }).catch(() => {}); }, hush, settleOn, and, songs: P.songs, words: P.words, playing: () => !!run, tip }, { picture, rhythm } = more(P, K), MAKE = { improvise: o => playIt(P, K, o), harmony: harmony(P, K), pitch: pitch(P, K), distance: distance(P, K), chord: chord(P, K), map: theoryMap(P, K, about), places: places(P, K), build: build(P, K), line: lineWords(P, K, melody), ...farPages(P, K), ruler, moves: changes(P, K), seam, bars: bars(P, K), doors: doors(P, K), homes: fork(P, K), circle: circleWords(P, K, circle), boxes: boxes(P, K) };
  // A word without a plate uses the ordinary neck. There is no vacant
  // picture above it. Its sound is the example already written on the card.
  function wordPage(id, o) {
    const name = P.termName(o.term);
    const me = {
      id, name, kind: 'idea', bare: true, total: 1,
      begin: () => ({ tonic: o.tonic, scale: o.scale, tab: 'neck', show: 'scale', box: null, symbol: null, over: null }),
      scene: st => model.scene(st), least: () => 12, side: () => 0, tall: () => 0,
      loose: () => [], spot: () => null, draw: () => {},
      play: () => P.hearWord(o.term),
      words: () => [head('map', 'Library'), el('h1', {}, name), el('p.note', {}, homeKey(me), ' ' + makeKey(P.state().tonic, P.state().scale).scale.name), homes(me)]
    };
    return me;
  }
  const make = (id, o = {}) => { const g = fresh_(id, o); if (g) { g.o = ALL.find(p => p.id === id)?.studies?.includes(o.term) ? { ...o, to: o.term } : o; open_ = g; } return g; }, fresh_ = (id, o) => id.startsWith('word:') ? wordPage(id, o) : MAKE[id]?.(o) ?? (pictures[id] ? picture({ ...o, id }) : o.block || o.doc || o.song || id === 'r:ear' ? rhythm({ ...o, id }) : id.startsWith('r:') ? rhythm({ ...o, term: id.slice(2) }) : null);
  return { moves, icon, thumb: x => x.id === 'harmony' ? harmonyThumb : x.id === 'pitch' ? pitchThumb : x.id === 'distance' ? distanceThumb : x.id === 'chord' ? chordThumb : x.id === 'map' ? mapThumb : x.id === 'places' ? placesThumb : x.id === 'build' ? buildThumb : x.id === 'line' ? lineThumb : farThumb[x.id] ?? (x.steps ? strands(x.steps) : thumb(x.id)), make, adopt: piece => { open_ = piece; }, hush, get playing() { return !!run || !!open_?.busy; }, again: () => { P.playing(); }, due: (now = Date.now()) => ALL.filter(x => P.store.ideas?.[x.id]?.due <= now), later: id => { P.keep({ ideas: { ...P.store.ideas, [id]: { ...kept(id), due: Date.now() + 3 * DAY } } }); } };
}
