import { supports as canPlay, position as playPosition } from './play-it/hand.js';
import { bounds, validWindow, passagePanel } from './passage.js';
import { songPages } from './voices/passage.js';
import { notice } from './arrival.js';
import { rekey as rekeyTrack } from './over.js';
import { installNotes } from './say-it.js';
import { rememberView, restoreView } from './atlas/view.js';
import { player as wordPlayer, score as wordScore } from './map/score.js';
import { shelfQuestion, shelfLine } from './pictures/shelf-question.js';
import { buildAtlas } from './atlas/index.js';
import { column } from './atlas/column.js';
// Interval around one neck. The neck never leaves; choices about it open under it, things to read open beside it, and the two bars stay put.
// This page knows no music: model.js and the views answer for the neck, menu.js for what can be asked of it, songs.js and follow.js for what is played on it, and band.js for the players.
import * as model from './model.js'; import * as menu from './menu.js'; import * as songs from './forms.js'; import * as sound from './sound.js'; import * as band from './bands.js'; import * as art from './board.js'; import * as part from './bars/part.js'; import { doing, job as jobOf, slotOf } from './circle/ring.js'; import { icon } from './icons.js'; import * as book from './view-chords.js'; import { hands } from './hands.js'; import { mini as rhythmBar } from './rhythm/mini.js'; import { fromPulse } from './rhythm/pulse.js'; import { rhythmPlan } from './rhythm/play.js'; import { flat, ink, glaze } from './flat.js'; import { course, HELP } from './follow.js'; import { tracks } from './track.js'; import * as figures from './figures.js'; import * as loops from './loops.js'; import * as drills from './drills.js'; import { lesson } from './reader.js'; import { place } from './addresses.js'; import * as write from './write.js'; import * as turns from './changes.js'; import { bench } from './bench.js'; import * as finder from './find.js'; import { shelf, bring, isSong, spotKey } from './keep.js'; import { raw as firstBand } from './band.js'; import { ideas, ALL as IDEAS, SUBJECTS, about, CHANGES } from './ideas.js'; import { lamp } from './lamp.js';
import { makeKey, keyWords, scaleWords, SCALES, show, parse, ascii, clamp, chordsOf, keyOf, nameOf, mod, tuningFor } from './kit.js'; import { grips as gripsOn } from './grips/page.js';
const $ = id => document.getElementById(id), root = document.documentElement, asked = new URLSearchParams(location.search), muted = asked.has('mute'), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- Small tools for the page ----
const SIGN = { '♯': 'sharp', '♭': 'flat', '𝄪': 'dsharp', '𝄫': 'dflat' }, type = t => String(t ?? '').split(/(♯|♭|𝄪|𝄫)/u).filter(Boolean).map(x => { if (!SIGN[x]) return x; const n = document.createElement('span'); n.className = 'sign ' + SIGN[x]; n.textContent = x; return n; });
const el = (tag, props, ...kids) => { const [name, ...cls] = tag.split('.'), n = document.createElement(name); if (cls.length) n.className = cls.join(' '); for (const [k, v] of Object.entries(props || {})) if (k === 'on') n.addEventListener('click', v); else if (k === 'html') n.innerHTML = v; else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v); n.append(...kids.flat(9).filter(x => x != null && x !== false).flatMap(x => typeof x === 'string' || typeof x === 'number' ? type(x) : [x])); return n; };
const svg = (box, inner, cls = '') => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`; return t.content.firstChild; };
const arrow = way => svg('0 0 10 10', `<path d="${{ down: 'M1.5 3.5L5 7L8.5 3.5', back: 'M6.5 1.5L3 5L6.5 8.5', on: 'M3.5 1.5L7 5L3.5 8.5' }[way]}"/>`, 'arrow'), PLAY = () => svg('0 0 10 10', '<path d="M1.8 .8L9 5L1.8 9.2Z"/>'), STOP = () => svg('0 0 10 10', '<path d="M1.5 1.5H8.5V8.5H1.5Z"/>');
const fill = (n, ...kids) => { const k = document.activeElement?.dataset?.k, mine = k && n.contains(document.activeElement); n.replaceChildren(...kids.flat(9).filter(Boolean)); if (mine) n.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); };
// Two windows can be open at once, and a disk can be full. keep.js writes only what changed, and says when it could not.
const { store, keep, heard, safe, unreadable } = shelf({ getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) }, 'interval-stage', () => bars()); addEventListener('storage', e => { if (e.key === 'interval-stage' || e.key === null) { heard(); if (['songs', 'find'].includes(ui.panel?.id) && !document.activeElement?.closest?.('#panel input, #panel textarea')) panel(); } });

// ---- What is open ----
// The neck's own state, what it has been lent by (a lesson, a chord page, a tool) with the way back, the song, and the exercise. A loan never touches the song.
const REAL = !asked.has('strum') && !globalThis.STAGE_STRUM;      // ?strum plays every song on one plain guitar, as this page did before it had a band
const START = { tab: 'neck', show: 'schord', octaves: false, sevenths: false, deg: 0, tonic: 'G', scale: 'major', tempo: 92 };
const ui = { place: 'play', panel: null, sheet: null, strip: 'song', section: 0, edit: null, count: store.count ?? false, around: store.around ?? 'faint', ahead: store.ahead ?? 'fade', shelf: 'songs', books: 'pictures', way: store.way ?? 'neck' }, DESK = ['inst', 'tuning', 'capo', 'hand', 'top', 'spacing', 'volume', 'night', 'warp'];
// Day or night is the PC's own setting until it is chosen here. A muted page is a test's, and starts at night as the tests expect.
const light_ = matchMedia('(prefers-color-scheme: light)'), withPC = () => store.light !== 'own' && (!muted || asked.has('light')), pcNight = () => ({ night: !light_.matches });
let state = settle({ ...START, ...store.desk, ...withPC() ? pcNight() : {}, ...model.decode(asked).night === false ? { night: false } : {} }), scene = null, player = null, board = flat($('flat')), song = null, lent = null, visit = null, ex = null, library = null, words_ = null, catalogue = null, list = [], night = state.night, W = 0, H = 0, u = 18, edge = 28, M = null, ear = null;
function settle(p) { const s = model.clean(p); for (const k of ['pos', 'leg']) if (p[k] != null) s[k] = p[k]; return s; }
const chordNow = () => song && state.pos != null ? song.events[state.pos] : null;
// ex is whatever the neck has been given over to: Follow the light, one of the exercises, or a figure from a lesson. It says what to show, and the page does the rest.
function build(st) { if (loan && ex?.kind === 'idea') return loan.scene(st); if (ex) return ex.scene(st, st.leg || 0); const o = fitting(st), raw = asHeld(st, o) ?? model.scene(st), sc = menu.calm(st, o ? dressed(raw, st, o) : raw, song?.over && !store.around ? 'full' : ui.around); return song ? { ...sc, plays: [...sc.plays, song.play] } : sc; }
// ---- Playing over a song ----  changes.js says which notes fit the chord, what the next chord changes, and where its strongest note waits. Here it only finds out which two chords those are.
const everywhere = (() => { let k = '', v = []; return st => { const now = [st.inst, st.tuning, st.capo].join(); if (now !== k) { const i = model.instrument(st); k = now; v = Array.from({ length: i.n }, (_, s) => Array.from({ length: i.frets + 1 }, (_, f) => ({ s, f, midi: i.midi[s] + f })).slice(Math.max(i.capo || 0, i.starts?.[s] || 0))).flat(); } return v; }; })();
const songKey = s => s.home ??= turns.home(s.key.tonic, s.key.scale, s.events.map(e => e.symbol)), after = pos => { const e = song.events[pos], E = song.only ? song.events.filter(x => x.section === e.section) : song.events, i = E.indexOf(e); for (let d = 1; d < E.length; d++) if (E[(i + d) % E.length].symbol !== e.symbol) return E[(i + d) % E.length]; return null; };
const fitOf = pos => { const m = song.fits ??= new Map(), k = pos + (song.only ? 'o' : ''); if (!m.has(k)) { const key = songKey(song), e = song.events[pos], n = after(pos), c = turns.chord(key, e.symbol), next = n && turns.chord(key, n.symbol); m.set(k, c && { key, c, next, e, n, fit: turns.fits(key, e.symbol, next?.pc ?? null) }); } return m.get(k); };
// Only where the neck is showing the song's own chord, and one chord at a time.
const fitting = st => { if (!song || lent || ex || st.pos == null || !song.events[st.pos]) return null; const item = menu.chosen(st); if (!item.follows || item.group === 'change') return null; const o = fitOf(st.pos); if (!o?.fit) return null; const sym = st.tab === 'chords' ? st.symbol : st.over, on = book.read(sym ?? symbolIn(chordsOf(makeKey(st.tonic, st.scale), st.sevenths)[st.deg])); return on && on.pc === o.c.pc && on.tones.length === o.c.tones.length && on.tones.every((t, i) => t.pc === o.c.tones[i].pc) ? o : null; };
// A lesson's loop may say how each chord is held. That grip is the one on the neck until another is asked for.
const heldAs = symbol => { const l = song?.raw?.loop; if (!l?.grips) return null; const inst = model.instrument(state), open_ = Array.from({ length: inst.n }, (_, s) => inst.midi[s]), k = open_.join(); if (l.tuned !== k) { l.tuned = k; l.map = loops.grips(l.grips, open_); } return l.map.get(symbol) ?? null; };
const gripNotes = symbol => { const g = heldAs(symbol), c = g && book.read(symbol); if (!g) return null; const inst = model.instrument(state); return g.frets.flatMap((f, s) => { if (f == null) return []; const midi = inst.midi[s] + f, t = c.tones.find(x => x.pc === mod(midi, 12)); return [{ s, f, midi, name: t?.name ?? '', degree: t?.role === 'R' ? '1' : t?.role ?? '', role: t?.role === 'R' ? 'root' : 'tone', finger: g.fingers?.[s] || null, solid: true, sub: null, hue: null, dim: false, homeCue: t?.role === 'R' && t.pc === makeKey(state.tonic, state.scale).tpc, ring: null }]; }); };
function asHeld(st, o) {
  if (!o || st.tab !== 'chords' || st.view !== 'book' || st.shape || st.grip) return null; const notes = gripNotes(o.e.symbol); if (!notes) return null; const base = model.scene(st), kind = menu.labels(st)?.items.find(i => i.on)?.id ?? 'notes', lab = kind === 'fingers' && notes.some(n => n.finger) ? n => n.finger ? String(n.finger) : '' : kind === 'none' ? () => '' : /deg/.test(kind) ? n => n.degree : n => n.name;
  return { ...base, title: `${o.c.name}, as the lesson holds it`, caption: overWords(o), notes: notes.map(n => ({ ...n, label: lab(n) })), ink: [], ahead: [], plays: [{ id: 'strum', name: `Strum ${o.c.name}`, steps: notes.map((n, i) => ({ t: i * .018, s: n.s, f: n.f, d: 2.6, v: .7 - i * .02 })) }] };
}
function dressed(sc, st, o) {
  const fs = sc.notes.map(n => n.f), a = Math.min(...fs), z = Math.max(...fs), hand = st.tab === 'chords' || st.box != null, out = turns.dress(sc, o.key, o.fit, everywhere(st), p => !hand || p.f >= a && p.f <= z), fresh = out.notes.some(n => n.solid && n.role === 'colour'), item = menu.chosen(st).id, key = [...sc.key.map(k => k.role === 'scale' ? { ...k, words: 'also fits' } : k)]; if (fresh) key.splice(key.findIndex(k => k.role === 'tone') + 1, 0, { role: 'colour', solid: true, words: 'new for this chord', hue: null });
  // Over a scale, green is the note that makes the mode itself, as it is on the Mode ruler. A chord that leaves the scale turns it back into what is new.
  const own = song.over && o.fit.inside && !o.fit.few ? new Set(over.own(song.key.scale).map(x => mod(o.key.tpc + x, 12))) : null; if (own?.size && item !== 'roles') { out.notes = out.notes.map(n => own.has(mod(n.midi, 12)) && ['tone', 'scale', 'rest', 'passing'].includes(n.role) ? { ...n, role: 'colour' } : n); key.splice(key.findIndex(k => k.role === 'tone') + 1, 0, { role: 'colour', solid: true, words: `what makes it ${scaleWords(song.key.scale)}`, hue: null }); }
  return { ...out, key, ...(/^(schord|chord|roles|triads)$/.test(item) ? { title: o.fit.inside ? `${o.c.name} in ${keyWords(o.key)}` : o.fit.few ? `${o.c.name} over ${keyWords(o.key)}` : `${o.c.name}, with ${turns.called(o.fit)}`, caption: overWords(o) } : {}) };
}
// One note has a single owner, including Find and the older Practice links.
function holdOne(pc, from) {
  if (!song) return open({ id: 'songs' });
  if (lent) giveBack();
  return showIdea('line', { pc }, from);
}
function overWords(o) {
  const blue = o.key.scale.id !== song.key.scale && o.c.pc === o.key.tpc && o.fit.inside, seven = blue && nameOf(o.key, o.key.tpc + 10); return `${blue ? `${o.c.name} is home here, so ${seven} belongs and ${seven.replace(/[♭♮]/u, '')}${/♭/u.test(seven) ? '' : '♯'} doesn’t.` : turns.fitWords(o.key, o.fit)}${o.next ? ` Next, ${o.next.name}: ${turns.cueWords(o.c, o.next)}` : ''}`;
}
const STILL = new Set(['drag', 'settle', 'fit']);      // an idea's picture lies over its own frets, so the neck under it stays put
const face = new Proxy({}, { get: (_, k) => ex?.kind === 'idea' && STILL.has(k) ? () => {} : typeof board[k] === 'function' ? (...a) => board[k](...a) : board[k] });

// Every change to the neck comes through here. how: 'follow' when what is playing turns it.
const past = [], future = [], remember = st => { past.push({ st, id: song?.id, form: song?.originalBand ?? song?.form }); if (past.length > 60) past.shift(); future.length = 0; };
// A song's chord as a chord of its key, where it is one, so that the pages about two chords can follow the song: from this chord to the next different one.
const degOf = symbol => { const key = makeKey(state.tonic, state.scale), c = book.read(symbol); if (!c) return null; for (const sevenths of [false, true]) { const d = chordsOf(key, sevenths).findIndex(x => x.pc === c.pc && x.tones.length === c.tones.length && x.tones.every(t => c.tones.some(y => y.pc === t.pc))); if (d >= 0) return { deg: d, sevenths }; } return null; };
const pair = pos => { const E = song.events, e = E[pos], n = Array.from({ length: E.length - 1 }, (_, i) => E[(pos + i + 1) % E.length]).find(x => x.symbol !== e.symbol), a = n && degOf(e.symbol), b = n && degOf(n.symbol); return !n ? null : a && b && a.deg !== b.deg && !a.sevenths && !b.sevenths ? { deg: a.deg, next: b.deg, symbol: null, then: null } : { symbol: e.symbol, then: n.symbol, ...(state.change === 'guide' && a?.sevenths && b?.sevenths ? { symbol: null, then: null, deg: a.deg, next: b.deg } : {}) }; };
const toChord = (st, e, pos) => { const part = menu.chord(st, { symbol: e.symbol, ...degOf(e.symbol) }); return part && menu.chosen(st).group === 'change' && pos != null ? model.clean({ ...part, ...pair(pos) }) : part; };
function change(part, how) {
  // Following a chord fills in a whole view, including its current speed.
  // Only a deliberate tempo action can supersede a queued speed.
  const tempoOnly = part.tempo != null && Object.keys(part).length === 1;
  if (part.pos != null) { const e = song?.events[part.pos], lead = e && (lent ? null : toChord(state, e, part.pos)); part = { ...lead, ...part }; if (e && (ui.edit == null || how !== 'follow')) ui.section = e.section; }
  const was = state, before = scene; state = settle({ ...state, ...part }); if (how !== 'land' && how !== 'follow' && how !== 'back' && !same({ ...state, pos: 0, leg: 0 }, { ...was, pos: 0, leg: 0 })) { remember(was); }
  const tuned = ['inst', 'tuning', 'capo'].some(k => state[k] !== was[k]); if (tuned) { sound.use(model.instrument(state)); ear?.use?.(model.instrument(state)); if (song) song.play = perform(song, state.pos ?? 0); } if (state.volume !== was.volume) { sound.volume(state.volume); band.volume(state.volume); } if (how !== 'land' && (state.tempo !== was.tempo || tempoOnly && song?.waiting && part.tempo !== song.waiting.target.bpm)) { if (song && !ex) {
    over.tempo(state.tempo);
    band.tempo(state.tempo);
    waitForBand();
    song.play = perform(song, song.from);
  } if (ex?.kind === 'light') startCourse({}, true); else if (ex?.kind === 'drill') { band.tempo(state.tempo); if (how !== 'back') ex.keep(); } }
  scene = build(state); keep({ desk: Object.fromEntries(DESK.map(k => [k, state[k]])) }); draw(how); if (how === 'follow') key_(); paint(how === 'follow' ? .04 : 0); player.changed(tuned); if (scene.title !== before?.title) say(scene.title);
}
const back = d => { const [a, b] = d < 0 ? [past, future] : [future, past], x = a.pop(); if (!x) return; b.push({ st: state, id: song?.id, form: song?.originalBand ?? song?.form }); const mine = song && x.id === song.id; if (mine && x.form && x.form !== (song.originalBand ?? song.form)) adopt(x.form); change({ ...x.st, ...(song?.over && !mine ? { tonic: state.tonic, scale: state.scale, tempo: state.tempo, over: null, symbol: null } : {}), leg: state.leg, pos: mine && !band.playing() ? clamp(x.st.pos ?? 0, 0, song.events.length - 1) : state.pos }, 'back'); };
function lend(from, next, strip) {
  if (ui.panel?.firstVisit) go('play');
  if (ex) endPiece(); lent ??= { back: state, strip: ui.strip }; lent.from = from; if (strip) ui.strip = strip; change(typeof next === 'function' ? next(state) : next); }
function giveBack() {
  if (!lent) return false;
  const { back: s, rig, strip } = lent, pos = state.pos;
  ui.strip = strip ?? ui.strip;
  lent = null;
  // The chart carried on while the neck was borrowed. Follow that chord
  // with the player's own view, including the box they left it in.
  const live = s.pos !== pos && song?.events[pos] ? toChord(s, song.events[pos], pos) : null;
  change({ ...s, ...live, pos, ...desk(rig ? LOOK : DESK) }, 'back');
  backToPanel();
  return true;
}
// A loop from a lesson, or two bars taken out of a song, plays like any song and is changed like one. What was open waits, and comes back as it was left.
function visitSong(track, from, at, home) {
  if (ex) endPiece();
  // Trying another example replaces the previous example. Keep a passage
  // underneath them so that leaving the lesson returns to those same bars.
  const v = visit && !visit.passage ? visit : {
    song, state, lent, strip: ui.strip, parent: visit,
    resumeSong: track.id?.startsWith('bars:') ? null : currentSongPlace()
  };
  halt(); openSong(track, { visit: true });
  visit = { ...v, from, id: track.id, home };
  draw();
  if (at !== false) start(0);
}
function leave() {
  if (!visit) return false;
  const v = visit;
  halt(); visit = v.parent ?? null;
  song = v.song; over.hold(); lent = v.lent;
  ui.strip = v.strip; ui.edit = null; ui.section = song?.events[v.state.pos ?? 0]?.section ?? 0;
  if (song) song.play = perform(song, v.state.pos ?? 0);
  change({ ...v.state, ...desk() }, 'back');
  if (v.home) v.home.go();
  else resumeLookup(v.resumeSong);
  return true;
}
const desk = (own = DESK) => Object.fromEntries(own.map(k => [k, state[k]])), LOOK = DESK.filter(k => !['inst', 'tuning', 'capo'].includes(k));
const say = text => { const n = $('spoken'); n.textContent = ''; n.textContent = text; };

const KEYS = [['Space', 'Play and stop'], ['← →', 'Move the picture along the neck'], ['↑ ↓', 'Another section'], ['[ ]', 'The same, with the neck in hand'], ['1 to 7', 'A chord of the key'], ['S W L K', 'Show, Where, Labels, Key'], ['C', 'Change a chord'], ['B', 'Band'], ['Y O R', 'Style, Other chords, Each time round'], ['M', 'Click'], ['T', 'Tuner'], ['N', 'Write a note'], ['Shift N', 'Copy all notes'], ['/', 'Find'], ['Ctrl Z', 'Undo'], ['Esc', 'Close, or go back']];
const FAR = [['desk', 'Desk', 1], ['stand', 'Music stand', 1.14], ['room', 'Across the room', 1.28]];
// ---- Where everything stands ----  The top string is always on the same line, and the neck keeps its scale: a panel hides frets, it never moves or shrinks a string.
// The page's own paper lies over the lit sheet, with a window cut in it for the neck, and a second one over that for the picture of an idea.
const put = (id, r) => Object.assign($(id).style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }), HOLE = 12, hole = ({ x, y, w, h }) => `M${x + HOLE} ${y}H${x + w - HOLE}a${HOLE} ${HOLE} 0 0 1 ${HOLE} ${HOLE}V${y + h - HOLE}a${HOLE} ${HOLE} 0 0 1 ${-HOLE} ${HOLE}H${x + HOLE}a${HOLE} ${HOLE} 0 0 1 ${-HOLE} ${-HOLE}V${y + HOLE}a${HOLE} ${HOLE} 0 0 1 ${HOLE} ${-HOLE}Z`;
function cut(pic, neck) { if (pic) put('win1', pic); $('win2').hidden = !neck; if (neck) put('win2', neck); $('mat').style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z${pic ? hole(pic) : ''}${neck ? hole(neck) : ''}")`; }
// An idea has two windows cut in the page, one over the other, and the words beside them. The neck is as large as the height allows, shows as many frets as the width holds, and never slides.
function ideaRoom() {
  const bar = 3.1 * u, pad = .95 * u, narrow = W < 1000, gut = narrow ? 0 : 1.9 * u, x = edge; let side = narrow ? 0 : Math.round(clamp(W * .225, 22 * u, 30 * u)), w = W - edge * 2 - side - gut; const avail = (narrow ? H * .62 : H) - bar - pad * 3, left = state.hand === 'left', at = art.layout({ ...scene, loose: null }, state), box = to => art.layout({ ...scene, loose: null, frets: { ...scene.frets, from: 0, to } }, state).box, wide = to => { const b = box(to); return b[2] - b[0]; }, least = Math.min(scene.frets.count, ex.least()), b0 = box(least), tallN = b0[3] - b0[1], nameW = ex.side(u) ? ex.side(u) + 1.4 * u : 0, slackOf = k => Math.max(0, nameW - 8 * k);
  const alone = !!ex.alone?.(), top_ = alone ? H * .0082 : 17 * Math.max(1, H / 1440) / 1.02 / Math.min(1.5, devicePixelRatio || 1); let k = top_; while (k > 1 && ((alone ? ex.tall(k, u) > avail * .9 : (b0[2] - b0[0]) * k + slackOf(k) > w || tallN * k + ex.tall(k, u) > avail) || ex.fits && !ex.fits(k, w, u))) k *= .985; const slack = slackOf(k); let to = least; while (to < scene.frets.count && wide(to + 1) * k + slack <= w) to++; if (!narrow && !alone) { const over_ = w - wide(to) * k - slack; w -= over_; side += over_; }      // the window ends at a fret, not in the middle of a number
  const b = box(to), nh = Math.round(tallN * k), ph = Math.round(alone ? Math.min(avail + pad, Math.max(ex.tall(k, u) * 1.12, H * .66)) : Math.min(avail - nh, ex.tall(k, u) * 1.7)), top = bar + pad, yN = ex.bare ? top + Math.max(0, (avail - nh) / 2) : alone ? H + 60 : top + ph + pad, bw = (b[2] - b[0]) * k, l = left ? x + w - slack - bw : x + slack, nut = l - b[0] * k, y0 = yN - b[1] * k, h = Math.max(nh, H * .31), mid = yN + nh / 2;
  const g = { u, k, to, W, H, pic: { x, y: top, w, h: ph }, neck: { x, y: yN, w, h: nh }, words: narrow ? { x, y: (alone ? top + ph : yN + nh) + pad, w: W - edge * 2, h: H - (alone ? top + ph : yN + nh) - pad * 1.5 } : { x: x + w + gut, y: bar + pad * .7, w: side, h: H - bar - pad * 1.2 }, dir: left ? -1 : 1, x: f => nut + at.X(at.centre(f)) * k, wire: f => nut + at.X(at.wire(f)) * k, mm: f => at.X(at.centre(f)), back: px => (px - nut) / k, up: py => (py - y0) / k, row: s => at.row(s) * art.GAP, rowOf: s => at.row(s), flip: px => left ? 2 * x + w - px : px };
  M = { panel: 0, side: true, gap: k * art.GAP, y0, low: yN + nh, from: 0, to, inset: { l, r: W - l - bw, t: mid - h / 2, b: H - mid - h / 2 }, dial: 0, under: H, foot: H, idea: g };
cut(ex.bare ? null : g.pic, alone ? null : g.neck); put('idea', g.words); $('idea').style.setProperty('--u', u * clamp(g.words.h / (55 * u), .9, 1.2) + 'px'); const p = $('pic'); p.style.setProperty('--k', k + 'px'); p.setAttribute('viewBox', `0 0 ${W} ${H}`); p.style.clipPath = `inset(${g.pic.y}px ${W - g.pic.x - g.pic.w}px ${H - g.pic.y - g.pic.h}px ${g.pic.x}px round 12px)`; root.classList.toggle('lefty', left);
}
function measure() {
  W = innerWidth; H = innerHeight; u = clamp(H * .0146, W < 700 ? 15 : 16, 23) * (W < 1000 ? 1 : FAR.find(f => f[0] === store.far)?.[2] ?? 1); edge = Math.round(clamp(W * .011, 14, 34)); root.style.setProperty('--u', u + 'px'); root.style.setProperty('--edge', edge + 'px'); if (ex?.kind === 'idea') return ideaRoom(); const side = W >= 1000, p = ui.panel, wide = p && /^(library|songs|practice)$/.test(p.id), panel = !p || !side ? 0 : Math.round(wide ? clamp(W * .5, 30 * u, 96 * u) : clamp(W * .3, 25 * u, 46 * u));
  const box = (from, to) => art.layout({ ...scene, frets: { ...scene.frets, from, to } }, state).box, n = scene.strings.length, all = box(0, scene.frets.count), top = 3.1 * u + 5.6 * u + 1.2 * u, NUT = 20.8, gapFit = (W - edge * 1.4) / (Math.max(Math.abs(all[0]), Math.abs(all[2])) + NUT) * art.GAP, tall = (H - top - 3.7 * u - (side ? 13.5 : 11) * u) / (n - 1 + 2), gap = Math.min(Math.max(gapFit, clamp(H * .036, 34, 50)), tall, 17 * Math.max(1, H / 1440) * art.GAP / 1.02), k = gap / art.GAP, spare = H - 3.7 * u - (top + gap * (n - .4) + 2.15 * u + 4.85 * u + 13 * u), y0 = top + gap * .62 + clamp(spare * .3, 0, 5 * u),      // a tall window gives the neck a little air above it, the same whatever is open
     room = W - edge * 1.4 - panel, wideOf = (a, b) => { const x = box(a, b); return (x[2] - x[0]) * k; };
  let from = 0, to = scene.frets.count; if (wideOf(from, to) > room + 1) { const hot = scene.notes.filter(x => x.solid && !x.dim || x.ring === 'next').map(x => x.f), a = Math.min(...hot), z = Math.max(...hot), close = hot.length > 0 && z - a < 9; from = close && a > 1 && wideOf(0, z + 1) > room ? Math.max(1, a - 1) : 0; to = from + 2; while (to < scene.frets.count && wideOf(from, to + 1) <= room) to++; while (close && from > 1 && wideOf(from - 1, to) <= room) from--; if (from === 1) from = 0; }
  const b = box(from, to), w = (b[2] - b[0]) * k, h = Math.max((b[3] - b[1]) * k + 1, H * .31), mid = y0 + (b[1] + b[3]) / 2 * k, low = y0 + (n - 1) * gap + Math.max(gap * 1.12, 2.15 * u);
  const slack = from === 0 && state.hand !== 'left' ? (NUT + b[0]) * k : 0, l = edge * .7 + slack;
  M = { panel, side, gap, y0, low, from, to, inset: { l, r: W - l - w, t: mid - h / 2, b: H - mid - h / 2 }, dial: low + .75 * u, under: low + 4.35 * u, foot: H - 3.7 * u }; const x0 = Math.round(edge * .6), yT = Math.round(y0 - Math.max(gap * .74, 1.1 * u)); cut(null, { x: x0, y: yT, w: Math.round(W - panel - x0 * 2), h: Math.round(low - yT) });
  const place = (id, o) => { for (const [k, v] of Object.entries(o)) $(id).style[k] = typeof v === 'number' ? v + 'px' : v; }; place('say', { top: 3.1 * u + .55 * u, right: panel + edge }); place('dial', { top: M.dial, right: panel + edge }); place('under', { top: M.under, right: panel + edge, height: M.foot - M.under - .7 * u }); if (side) place('panel', { top: 3.1 * u, bottom: 3.7 * u, width: panel, left: 'auto' }); else place('panel', { top: M.low + .1 * u, bottom: 3.7 * u, width: '100%', left: 0 });
}
const framed = sc => ({ ...sc, frets: { ...sc.frets, from: M.from, to: M.to }, ...(ex?.kind === 'idea' && M.idea ? { notes: sc.notes.filter(n => n.f <= M.to), loose: ex.loose(M.idea), drawn: ex.drawn?.(M.idea) ?? sc.drawn ?? [] } : {}) });
let shown = ''; function paint(due = 0) { measure(); const key = JSON.stringify([M.from, M.to, M.inset, state.inst, state.tuning, state.hand, state.top, state.spacing]); board.inset(M.inset, true); board.set(state, framed(scene), { view: key !== shown, due }); shown = key; aim(); }
// The study light. lamp.js says where it goes: LIGHT.md.
const aim = () => { const l = lamp({ ex, lent, ui, state, scene, song, board, geo: ex?.kind === 'idea' ? M.idea : null, playing: player?.playing() != null, heard: sound.heard(), store, keep, again: aim }); board.spot(l.pool, l); };

// ---- The two bars ----
const PLACES = [['play', 'Play'], ['practice', 'Practice'], ['library', 'Library']], TOOLS = [['tuner', 'Tuner', 'Pluck a string and turn the peg'], ['metronome', 'Metronome', 'A click at the song’s tempo'], ['circle', 'Circle of Fifths', 'How the twelve keys are related'], ['modes', 'Mode ruler', 'From the brightest mode to the darkest']];
function bandButton(opened) {
  const {short,detail} = band.source();
  return el('button.sw', { 'data-k':'players', 'aria-expanded':String(opened), title:detail,
    on: () => open(opened ? null : {id:'players'}) }, icon('band'), 'Band',
    short ? el('span.q.s', {}, ' · ' + short) : null);
}
function bars() {
  const tab = (id, name, on, act, far) => el('button.tab' + (far ? '.far' : ''), { 'data-k': id, 'aria-pressed': String(on), on: act }, icon(id), name), p = ui.panel?.id;
  fill($('bar'), el('nav', {}, el('span.logo', { title: 'Interval' }, svg('0 0 38 24', '<path d="M2 17H36" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="26" cy="9" r="7" fill="var(--home)"/><path d="M11 10L18 17L11 24L4 17Z" fill="var(--root)"/>'), el('span', {}, 'interval')), PLACES.map(([id, name]) => tab(id, name, ui.place === id, () => go(id)))),
    el('span.song', {}, el('button', { 'data-k': 'song', title: 'Songs', 'aria-expanded': String(p === 'songs'), on: () => open(p === 'songs' ? null : { id: 'songs' }) }, el('span.t', {}, song ? over.name() ?? song.title : 'Choose a song', arrow('down'))), ex ? null : el('button.q.way', { 'data-k': 'key', 'aria-expanded': String(ui.sheet === 'key'), on: () => sheet('key') }, keyWords(makeKey(state.tonic, state.scale)), arrow('down'))),
    el('nav', {}, tab('tools', 'Tools', ['tools', ...TOOLS.map(t => t[0])].includes(p), () => open(p === 'tools' ? null : { id: 'tools' }), true), tab('find', 'Find', p === 'find', () => open(p === 'find' ? null : { id: 'find' })), tab('settings', 'Settings', p === 'settings', () => open(p === 'settings' ? null : { id: 'settings' }), true)));
  const on = going(), sounding = on === 'song' || on === 'ex' || band.busy(), name = ex ? ex.name : song ? song.title : 'Nothing open', fig = ex?.kind === 'figure';
  fill($('feet'), el('button.play', { 'data-k': 'play', title: 'Space', 'aria-disabled': String(!song && !ex), on: toggle }, el('i', {}, sounding ? STOP() : PLAY()), el('span', {}, el('b', {}, sounding ? 'Stop' : 'Play'), el('span.q.s', { id:'doing', ...(song?.waiting && !ex ? { 'data-k':'pending-change',role:'status',title:song.waiting.label } : {}) },
      song?.waiting && !ex ? song.waiting.label : band.busy() ? 'The band is coming in' : sounding || !song || ex || song.over ? name : song.sections[ui.section].name))),
    el('nav', {}, fig ? null : el('span.set', {}, el('button.pm', { 'aria-label': 'Slower', 'data-k': 'slow', on: () => tempo(-1) }, '−'), el('span', {}, el('b.num', {}, String(state.tempo)), el('span.q.s', {}, ' bpm'), song && !ex ? el('span.q.s.far', {}, `, ${song.metre}`) : null), el('button.pm', { 'aria-label': 'Faster', 'data-k': 'fast', on: () => tempo(1) }, '+')), song && !ex && song.sections.length > 1 ? el('button.sw.wide_', { 'data-k': 'loop', 'aria-pressed': String(!!song.only), on: () => { song.only = !song.only; restart(); } }, icon('loop'), 'Loop this section') : null, song && !ex && REAL ? el('button.sw.far', { 'data-k': 'count', 'aria-pressed': String(ui.count), title: 'One bar before the band starts', on: () => { ui.count = !ui.count; keep({ count: ui.count }); bars(); } }, icon('count'), 'Count in') : null, fig ? null : el('button.sw.far', { 'data-k': 'click', 'aria-pressed': String(!!click.on), on: () => click(!click.on) }, icon('metronome'), 'Click')),
    el('nav', {}, unreadable() ? el('button.sw.warn', { 'data-k': 'unsaved', title: 'Your saved songs and settings are damaged and have been left exactly as they are. Nothing you do now is written over them. This puts what is there in a file.', on: keepRaw }, 'Your saves can’t be read. Keep a file of them') : safe() ? null : el('button.sw.warn', { 'data-k': 'unsaved', title: 'The browser would not write your last change down. It is still here in this window. This puts all your work in a file.', on: backup }, 'Not saved. Keep a file'), song && !ex && REAL ? bandButton(p === 'players') : null, el('button.sw', { 'data-k': 'listen', 'aria-pressed': String(!!ear && ear.aim_ === 'play'), title: 'The neck lights what you play', on: () => hark('play') }, icon('listen'), ear?.aim_ === 'play' ? 'Listening' : 'Listen')));
}
const tempo = d => change({ tempo: clamp(Math.round(((song?.waiting?.target.bpm ?? state.tempo) + d * 4) / 4) * 4, 40, 240) });

// ---- What the neck shows, in words, and the three controls ----
function words() {
  if (ex?.kind === 'idea') return;
  const from = ex ? [ex.kind === 'figure' ? `From “${ex.r.title}”` : ex.kind === 'drill' ? ex.name : 'Practice', el('button', { 'data-k': 'end', title: 'Esc', on: endPiece }, ex.kind === 'figure' ? (song ? 'Back to the song' : 'Back') : 'End')] : visit && !lent ? [`From ${visit.from}`, el('button', { 'data-k': 'leave', title: 'Esc', on: leave }, visit.home ? visit.home.name : visit.song ? `Back to ${visit.song.title}` : 'Back')] : lent ? [`From ${lent.from}`, el('button', { 'data-k': 'back', title: 'Esc', on: giveBack }, song ? 'Back to the song' : 'Back')] : [];
  fill($('from'), from.filter(Boolean).flatMap(x => typeof x === 'string' ? type(x) : [x])); fill($('title'), type(scene.title)); fill($('caption'), type(scene.caption)); const ps = ex ? [] : scene.plays.filter(p => p.id !== 'song').slice(0, 2), on = player?.playing();
  fill($('hear'), ps.map(p => el('button', { 'data-k': 'p' + p.id, on: () => on === p.id ? player.stop() : player.play(p.id) }, on === p.id ? STOP() : PLAY(), on === p.id ? 'Stop' : p.name)));
}
function dial() {
  if (ex) return fill($('dial'), slots().map((x, i) => el('div.slot' + (i ? '' : '.show'), {}, el('span.n', {}, x.name), el('button.v', { 'data-k': 'x' + x.id, 'aria-expanded': String(ui.sheet === 'x' + x.id), on: () => sheet('x' + x.id) }, el('span', {}, x.items.find(i => i.on)?.name ?? x.value), arrow('down')))));
  const item = menu.chosen(state), at = menu.where(state), lab = menu.labels(state), now = at?.items.find(i => i.on) ?? at?.items[0], step = d => el('button.step', { 'aria-label': d < 0 ? 'Down the neck' : 'Up the neck', 'data-k': 'w' + d, on: () => along(d) }, arrow(d < 0 ? 'back' : 'on')), slot = (cls, name, value, id, off) => el('button.v', { 'data-k': id, 'aria-expanded': String(ui.sheet === id), 'aria-disabled': off ? 'true' : null, on: () => off || sheet(id) }, el('span', {}, value), off ? null : arrow('down'));
  fill($('dial'), el('div.slot.show', {}, el('span.n', {}, 'Show'), slot('', 'Show', item.as, 'show')), el('div.slot.where', {}, el('span.n', {}, 'Where'), el('div.row', {}, at ? [step(-1), step(1)] : null, slot('', 'Where', now ? now.name : 'Whole neck', 'where', !at))), lab ? el('div.slot.label', {}, el('span.n', {}, 'Labels'), slot('', 'Labels', lab.text, 'labels')) : null, legend());
}
// What each mark on the neck means, in the picture that is up now.
const key_ = () => { const was = $('dial').querySelector('.legend'), now = legend(); if (was && now && was.textContent !== now.textContent) was.replaceWith(now); else if (!was !== !now) now ? $('dial').append(now) : was.remove(); };
const MARK = { root: ['diamond', 1], home: ['square', 2], colour: ['hex', 3], other: ['hex', 3], tone: ['circle', 0] };
function legend() { if (ex || !['neck', 'chords'].includes(state.tab)) return null; const l = scene.key.filter(k => k.role && !k.hue && (MARK[k.role] && k.solid || ['scale', 'rest', 'passing'].includes(k.role))), seen = new Set(), one = l.filter(k => !seen.has(k.words) && seen.add(k.words)), soon = song && !lent && ui.ahead !== 'off' && ui.strip === 'song' && one.length < 6; if (soon) one.push({ role: 'soon', words: 'coming next' }); return one.length ? el('div.legend', {}, one.map(k => { const [s, c] = MARK[k.role] ?? ['circle', 'none']; return el('span', {}, MARK[k.role] && k.solid ? svg('-5 -5 10 10', `<path d="${globalThis.IntervalMarks.path(s, 4.2)}" fill="${glaze(c, night)[0]}"/>`) : k.role === 'soon' ? svg('-5 -5 10 10', '<circle r="4" fill="none" stroke="var(--quiet)" stroke-width=".9" stroke-dasharray="1.9 1.24" style="stroke-width:.9;stroke:var(--quiet)"/>') : svg('-5 -5 10 10', k.role === 'rest' || !scene.notes.some(n => n.role === k.role && n.label) ? '<circle r="1.7" fill="var(--quiet)"/>' : '<circle r="3" fill="var(--faint)" style="stroke:var(--quiet);stroke-width:.8"/>'), k.words); })) : null; }
function along(d) { if (ex?.kind === 'drill') return ex.step(d); if (ex?.kind === 'figure') return showFigure(ex.fig, mod((state.leg || 0) + d, ex.total), ex.r, ex.id); if (ex) { change({ leg: mod((state.leg || 0) + d, ex.total) }); return; } const at = menu.where(state); if (!at) return; const i = at.items.findIndex(x => x.on), n = at.items.length; let k = i; for (let j = 0; j < n; j++) { k = mod(k + d, n); if (!at.items[k].off) break; } change(at.items[k].set); }

// ---- Under the neck ----
const sheet = id => { ui.sheet = ui.sheet === id || !id ? null : id; dial(); under(); if (ui.sheet) $('under').querySelector('[aria-selected=true]')?.focus({ preventScroll: true }); };
// ---- Grips ----  One chart for a grip wherever the page shows one (grips/). It lies in a small window on the neck's own sheet, with a finger on every piece, and lights when its strings sound.
const G_ = gripsOn({ model, turns, book, kit: { makeKey, mod, keyOf }, state: () => state, night: () => night, u: () => u, tuning: st => tuningFor(st.inst, st.tuning, st.capo),
  touch: { sound: l => ringOut(l), hush: (l, t) => sound.hush(l, t), drop: l => sound.drop(l), open: () => open_(), now: () => { const c = sound.context(); return c?.state === 'running' ? c.currentTime : performance.now() / 1000 + 1e5; }, beat: () => 60 / state.tempo, busy: () => band.playing() } });
// ---- Chords on cards ----  As the original settled on them (6 December): plain card under the page's own light, the chord large, its numeral, and what it does in a word with a short rule of that colour. Four dyed cards in a row pulled the eye off the neck, so the colour stays a rule. The one that sounds is lifted and lit. The grip stands on the card where there is room to read the fingers. What each string is of the chord goes under it, unless that would be too small to read. On the card that comes next, a ring stays round every finger that is down already.
const freshOf = pos => { const f = pos == null ? null : fitOf(pos)?.fit; if (!f || f.inside) return null; const by = new Map(f.notes.map(n => [n.name, n.pc])); return new Set([...f.moved.map(m => m.to.pc ?? by.get(m.to.name)), ...f.added.map(n => by.get(n))].filter(x => x != null)); };
const kept_ = new Map(), gripAt = (symbol, pos = null) => { const fresh = freshOf(pos), own_ = gripNotes(symbol); return G_.of(own_ ?? gripOf(symbol), symbol, { fresh }); };
function gripCard(symbol, pos = null, id = '') {
  const g = gripAt(symbol, pos); if (!g.notes.length) return null; const from = pos != null && ui.strip === 'song' && soonAt(pos) ? gripAt(chordNow().symbol, state.pos) : null, stay = from ? G_.kept(from, g) : null, k = [id, symbol, g.notes.map(o => [o.s, o.f, o.finger, o.role].join('.')).join(), cards.g.toFixed(1), cards.below, cards.digits, cards.rows, night, state.hand, state.capo, stay ? [...stay].join('|') : ''].join(':'); let c = kept_.get(k);
  if (!c) { if (kept_.size > 160) kept_.clear(); c = G_.put(g, { g: cards.g, below: cards.below && cards.digits, digits: cards.digits, rows: cards.rows, stay }, () => c.n.closest('.on')); kept_.set(k, c); } return c.n;
}
// The chord after the one that is up now, wherever it first comes again.
const soonAt = pos => { const now = chordNow(), n = now && song && state.pos !== pos && after(state.pos); return !!n && n === song.events[pos]; };
const holdOn = (symbol, pos) => soonAt(pos) ? G_.short(gripAt(chordNow().symbol, state.pos), gripAt(symbol, pos)) : null;
const roles_ = symbol => { const c = turns.chord(makeKey(state.tonic, state.scale), symbol); return c ? new Map(c.tones.map(t => [t.pc, t.role === 'R' ? '1' : t.role])) : null; }, gripOf = (() => { const kept = new Map(); return symbol => { const own_ = gripNotes(symbol), k = [symbol, state.inst, state.tuning, state.capo].join(); if (own_) return own_; if (!kept.has(k)) kept.set(k, model.scene(model.clean({ inst: state.inst, tuning: state.tuning, capo: state.capo, tab: 'chords', view: 'book', symbol, labels: 'notes' })).notes.filter(n => n.solid && !n.dim)); return kept.get(k); }; })();
const bar_ = (c, i) => { const again = i > 0 && same(c.map(x => x.name), song.sections[ui.section].bars[i - 1].map(x => x.name)), at = song.events.findIndex(e => e.section === ui.section && e.bar === i), now = chordNow(), here = now && now.section === ui.section && now.bar === i; return el('div.barr' + (here ? '.now' : ''), { 'data-bar': i }, here ? el('span.beats', {}, Array.from({ length: song.beats }, () => el('i'))) : null, c.map((x, j) => el('button' + (again && ui.edit == null ? '.again' : '') + (here && now.i === j ? '.on' : '') + (ui.edit === at + j ? '.edit' : ''), { 'data-k': `b${i}.${j}`, title: ui.edit == null && s_bars() > 1 ? 'Press to hear it. Hold the chart, or run across its strings, to play it. Drag from name to name to loop bars.' : 'Hear it, and see it on the neck', on: () => pressChord(at + j) }, el('b', {}, x.name), cards.on ? el('i', { class: 'do_', 'data-do': doing(x.roman, song.key.scale) ?? '' }, again || !sayable(x, at + j, c.length) ? '' : doing(x.roman, song.key.scale) ?? '') : null, el('small', {}, x.roman, again || ui.edit != null ? null : turn_(at + j, c.length > 1)), again || ui.edit != null ? null : cards.grips && cards.wide && holdOn(x.symbol, at + j) ? el('span.hold_', {}, holdOn(x.symbol, at + j)) : null, again || ui.edit != null ? null : cards.grips && cards.w >= cardW(c.length) * u ? gripCard(x.symbol, at + j, `${i}.${j}`) : null))); }, cards = { on: false, grips: false, wide: 0, w: 0, g: 30, below: true, rows: 4 };
// Dragging from one bar to another loops just those. They play as a song of their own, and the way back stands at the top.
const mark_ = { from: null, to: null }; function marking(bars_) {
  const at = e => { const n = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.barr[data-bar]'); return n ? +n.dataset.bar : null; }, paint_ = () => { const [a, b] = [Math.min(mark_.from, mark_.to ?? mark_.from), Math.max(mark_.from, mark_.to ?? mark_.from)]; $('under').querySelectorAll('.barr[data-bar]').forEach(n => n.classList.toggle('marked', mark_.to != null && mark_.to !== mark_.from && +n.dataset.bar >= a && +n.dataset.bar <= b)); };
  bars_.addEventListener('pointerdown', e => { if (e.button || ui.edit != null || visit || e.pointerType === 'touch') return; mark_.from = at(e); mark_.to = null; if (mark_.from == null) return; const move = e => { const n = at(e); if (n != null && n !== mark_.to && (n !== mark_.from || mark_.to != null)) { mark_.to = n; paint_(); } }, up = e => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); const [a, b] = [mark_.from, mark_.to]; mark_.from = mark_.to = null; $('under').querySelectorAll('.marked').forEach(n => n.classList.remove('marked')); if (b != null && b !== a) { const stop_ = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', stop_, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop_, true), 60); loopBars(a, b); } }; addEventListener('pointermove', move); addEventListener('pointerup', up); });
  return bars_;
}
function chooseBeats() {
  const section = ui.section, made = song;
  return withBand(() => {
    if (made !== song) return;
    const beats = bounds(whole(), state.tempo, section);
    if (!beats.length) return;
    const e = chordNow(), start = beats.findIndex(r => section === e?.section && r.bar === e.bar && r.seg === e.i);
    const a = Math.max(0, start), last = beats.findLastIndex(r => r.bar <= beats[a].bar + 1);
    open({ id: 'passage', section, beats, a, z: last + 1 });
  });
}
const loopBars = (a, b, win) => withBand(() => openBars(a, b, true, win));
function openBars(a, b, play, win) {
  const section = ui.section, id = song.id, tempo = state.tempo;
  [a, b] = [Math.min(a, b), Math.max(a, b)];
  if (!song.sections[section]?.bars[a] || !song.sections[section]?.bars[b]) return;
  if (win && !validWindow(win, bounds(whole(), tempo, section).filter(r => r.bar >= a && r.bar <= b).length)) return;
  if (song.over) {
    const name = a === b ? `bar ${a + 1}` : `bars ${Math.min(a, b) + 1} to ${Math.max(a, b) + 1}`;
    visitSong({ ...song.raw, id: `bars:${id}:${a}:${b}`, title: `${song.title}, ${name}`, form: over.some(whole(), a, b), tempo }, `${name} of the track`, false);
  } else {
    const form = write.some(whole(), section, a, b), name = form.sections[0].name.toLowerCase();
    visitSong({ id: `bars:${id}:${section}:${a}:${b}`, title: `${song.title}, ${name}`, form: { ...form, title: song.title, tempo }, key: form.key, tempo, genreGroup: song.group }, `${name} of the song`, false);
  }
  visit.passage = { section, a, b, win: win || undefined };
  let startAt = 0;
  if (win) {
    const local = bounds(whole(), tempo, 0), first = local[win.a], last = local[win.z - 1];
    startAt = Math.max(0, song.at(0, first.bar, first.seg));
    visit.from = `bar ${a + first.bar + 1}, beat ${first.beat + 1} to bar ${a + last.bar + 1}, beat ${last.beat + 1}`;
    change({ pos: startAt }, 'back');
  } else draw();
  if (play) start(startAt);
}
// Under a chord that leaves the key: the note to change, or the name of its scale when that is shorter to say.
const turn_ = (pos, tight) => { const f = fitOf(pos)?.fit; if (!f || f.inside) return null; const fresh = [...f.moved.map(m => m.to.name), ...f.added]; return el('span.turn' + (tight ? '.under' : ''), { title: turns.fitWords(songKey(song), f) }, f.moved.length === 1 && !f.added.length && !tight ? f.moved[0].from.name + ' to ' : '', el('b_', {}, fresh.join(' '))); };
// How much room a bar needs, so that two long chord names in one bar are never printed over each other.
const inked = (() => { const g = new OffscreenCanvas(1, 1).getContext('2d'), kept = new Map(); return (text, px, weight) => { const k = [text, px | 0, weight].join(); if (!kept.has(k)) { g.font = `${weight} ${px}px FaceSans, FaceAcc, sans-serif`; kept.set(k, g.measureText(text).width); } return kept.get(k); }; })();
// How the cards stand in the room there is: `w` one bar's width, `lens` how many chords each bar has. Grips come by themselves when they fit; pressed for, they come anyway and the rows scroll. A lesson's own grips always come.
const forced = () => store.grips === true || !!(ui.strip === 'song' && song?.raw?.loop?.grips), cardW = n => n > 1 ? n * 7.6 : 8.6, setCards = (rows, w, lens, plain, says, symbols = []) => {
  const room = M.foot - M.under, tall = n => u * (3.1 + rows * n), most = Math.max(...lens), widest = f => Math.max(...says.map(f)) / u; cards.w = w; const beside = w / u - 2.35 - widest(x => Math.max(x.name * 2.05, x.roman * 1.2, x.turn * .98)), n = scene.strings.length; cards.rows = Math.max(4, ...symbols.map(x => gripAt(x).rows)); cards.wide = +(w / most > 17 * u && beside > 8);
  // Under the name, or beside it. The numeral goes on the name's own line when that leaves more height for the fingers.
  cards.line = !cards.wide && widest(x => x.name * 1.8 + x.roman * 1.04 + x.turn * .8 + u * (x.turn ? 1.5 : .8)) < w / most / u - 1.95;
  const high = Math.max(forced() ? 6.4 : 1, (room / u - 3.1) / rows - (cards.wide ? 1.45 : cards.line ? 4.05 : 5.2)), f = G_.fit(n, cards.rows, (cards.wide ? beside : w / most / u - 1.5) * u, Math.min(high, 10.4) * u, u * .69); cards.g = Math.min(f.g, u * 1.75); cards.below = f.below; cards.wide_g = Math.round(G_.shapeOf(n, cards.rows, f.below).w * cards.g);
  // A finger number has to be read from the chair. Where there is no room for that, the grip is only its shape, and where even that would be small, the cards go without until they are asked for.
  cards.digits = cards.g * G_.CAP > u * .56; cards.auto = cards.g > u * .88 && lens.filter(n => w >= cardW(n) * u).length * 1.5 >= lens.length; cards.on = !plain && (room > tall(most > 1 ? 6 : 5.3) || forced()); cards.grips = cards.on && (forced() || cards.auto && store.grips !== false); };
// How wide a card's words are at one pixel, so that any size of them can be worked out: the name, the numeral, and the note that changes.
const saysOf = (x, at = null) => { const f = at == null ? null : fitOf(at)?.fit, one = f && !f.inside && f.moved.length === 1 && !f.added.length, fresh = f && !f.inside ? [...f.moved.map(m => m.to.name), ...f.added].join(' ') : ''; return { name: inked(x.name, 100, 650) / 100 * u, roman: inked(x.roman, 100, 500) / 100 * u, turn: fresh ? inked((one ? f.moved[0].from.name + ' to ' : '') + fresh, 100, 620) / 100 * u : 0 }; };
const smallOf = (x, at, sm, one) => { const f = fitOf(at)?.fit, fresh = f && !f.inside ? [...f.moved.map(m => m.to.name), ...f.added].join(' ') : '', own_ = inked(x.roman, sm, 450); return one ? own_ + (fresh ? inked('C♯ to ' + fresh, sm, 650) + sm : 0) : Math.max(own_, inked(fresh, sm, 650)); }, atOf = i => song.events.findIndex(e => e.section === ui.section && e.bar === i);
const widthOf = (b, i, card) => { const at = atOf(i), px = u * (card ? 1.86 : big() ? 2.15 : 1.55), sm = u * (card ? 1.06 : big() ? .86 : .76), one = b.length < 2; return b.reduce((w, x, j) => w + Math.max(inked(x.name, px, 650), smallOf(x, at + j, sm, one)) + u * (card ? one ? 1.75 : 1.75 : .9), u * (card ? .75 : .6)); };
// Is there room beside the numeral for the word that says what the chord does?
const sayable = (x, at, n) => cards.wide || (cards.grips && cards.line ? (o => cards.w / n - u * 3.9 - o.name * 1.8 - o.roman * 1.04 - o.turn * .8 > inked('tension', u * .8, 600))(saysOf(x, at)) : cards.w / n - u * (n > 1 ? 1.9 : 2.5) > (n > 1 ? inked(x.roman, u * 1.06, 450) : smallOf(x, at, u * 1.06, true)) + inked('tension', u * .8, 600) + u * .6);
const s_bars = () => song.sections[ui.section].bars.length, big = () => big.ok !== false && M.foot - M.under > 13 * u, grips_ = () => el('button.pick', { 'data-k': 'grips', 'aria-pressed': String(cards.grips), title: 'A way to hold each chord, on its card', on: () => { keep({ grips: cards.grips ? false : cards.auto ? null : true }); under(); } }, icon('grips'), 'Grips');
function strip() {
  const useSong = song && ui.strip === 'song', top = [], pick = (name, on, act, k) => el('button.pick', { 'data-k': k, 'aria-pressed': String(on), on: act }, name);
  if (ex) return pieceStrip(pick);
  if (song) top.push(pick('Song', useSong, () => { ui.strip = 'song'; under(); }, 'ssong'), pick('Key', !useSong, () => { ui.strip = 'key'; ui.edit = null; under(); }, 'skey'), el('span.rule'));
  if (useSong) { const s = song.sections[ui.section], fit_ = card => { const per = Math.max(1, Math.min(16, Math.floor((W - M.panel - edge * 2) / Math.max(u * 7.2, ...s.bars.map((b, i) => Math.max(widthOf(b, i, card), card && forced() ? cardW(b.length) * u : 0)))))); return s.bars.length <= per ? Math.max(s.bars.length, Math.min(per, 8)) : [16, 12, 8, 6, 4, 3, 2, 1].find(n => n <= per); }; big.ok = true; let cols = ui.edit == null ? fit_(true) : fit_(); const total = W - M.panel - edge * 2, rows = () => Math.ceil(s.bars.length / cols), lens = s.bars.map(b => b.length); setCards(rows(), total / cols, lens, ui.edit != null, s.bars.flatMap((b, i) => b.map((x, j) => saysOf(x, atOf(i) + j))), [...new Set(s.bars.flat().map(x => x.symbol))]); if (!cards.on) { cols = fit_(); if (u * (2.7 + rows() * 6.3) > M.foot - M.under) { big.ok = false; cols = fit_(); } } top.push(song.over ? over.head() : el('span.secs', {}, song.sections.map((x, i) => pick(x.name, i === ui.section, () => { ui.section = i; if (ui.edit != null) ui.edit = song.events.findIndex(e => e.section === i); under(); }, 'sec' + i)).map((n, i) => { const now = chordNow(); if (now?.section === i) { n.classList.add('here'); n.style.setProperty('--at', ((now.bar + (now.i + 1) / song.sections[i].bars[now.bar].length) / song.sections[i].bars.length).toFixed(3)); } return n; }))); const editing = ui.edit != null, fit = Math.min(s.bars.length, Math.max(4, Math.floor((W - M.panel - edge * 2) / (u * 4.7)))), from_ = editing ? Math.floor(song.events[ui.edit].bar / fit) * fit : 0; top.push(song.drafted && (editing || !song.raw.form) ? el('button.pick', { 'data-k': 'aswritten', title: 'Your changes are kept on this page only', on: asWritten }, 'Undo all changes') : null, editing ? null : grips_(),
      editing || !REAL || ui.panel || visit ? null : el('button.pick', { 'data-k': 'select-beats', title: 'Choose the first and last beat of a loop', on: chooseBeats }, 'Loop beats'),
      editing || !REAL || ui.panel || !visit?.passage ? null : el('button.pick', { 'data-k': 'snote', on: () => holdOne() }, 'One note'),
      editing || !REAL || W < 1000 || ui.panel ? null : el('button.pick', { 'data-k': 'srhythm', title: 'What the drummer and the strummer play here, drawn out', on: () => songRhythm() }, icon('rhythm'), 'Rhythm'), editing || !REAL || W < 1000 || ui.panel ? null : el('button.pick', { 'data-k': 'slines', title: 'How each chord here turns into the next, one string at a time', on: () => songLines() }, icon('lines'), 'Lines'), editing || !REAL || W < 1000 || ui.panel || song.over ? null : el('button.pick', { 'data-k': 'shard', title: 'The bars with the most work in them, as the guitar plays them, slower and smaller until they go', on: () => songBars() }, icon('hard'), 'Hard bars'), REAL && band.reason() === '' ? pick([icon('edit'), editing ? 'Done' : 'Edit'], editing, () => edit(), 'change') : null); return el('div.strip' + (cards.on ? '.cards_' + (cards.wide ? '.wide_' : '') + (cards.grips ? cards.line ? '.grips_.line_' : '.grips_' : '') : big() && !editing ? '.big_' : '') + (editing ? '.editing' : ''), {}, el('div.top', {}, top), marking(el('div.bars', { style: `--gw:${cards.wide_g ?? 0}px;grid-template-columns:repeat(${editing ? Math.max(fit, 8) : cols},minmax(0,1fr))` }, s.bars.map(bar_).filter((_, i) => !editing || i >= from_ && i < from_ + fit))), editing ? changer() : song.over ? over.why() : null); }
  const key = makeKey(state.tonic, state.scale), item = menu.chosen(state); top.push(el('span.q', {}, `The chords of ${keyWords(key)}`), ...[[false, 'Triads'], [true, 'Sevenths']].map(([v, n]) => pick(n, state.sevenths === v, () => { const c = menu.chord(state, { deg: state.deg, sevenths: v }); change(c ?? { sevenths: v }); }, 'sz' + v)));
  setCards(1, (W - M.panel - edge * 2) / 7, [1], W < 1000, chordsOf(key, state.sevenths).map(c => saysOf(c)), chordsOf(key, state.sevenths).map(symbolIn));
  top.push(el('span', { style: 'flex:1' }), over.button(), grips_()); return el('div.strip' + (cards.on ? '.cards_' + (cards.wide ? '.wide_' : '') + (cards.grips ? cards.line ? '.grips_.line_' : '.grips_' : '') : big() ? '.big_' : ''), {}, el('div.top', {}, top), el('div.bars', { style: `--gw:${cards.wide_g ?? 0}px;grid-template-columns:repeat(7,minmax(0,1fr))` }, chordsOf(key, state.sevenths).map((c, i) => { const on = item.follows && !state.over && !state.symbol && state.deg === i, up = mod(c.pc - key.tpc, 12), job_ = jobOf(i + 1, up, /[°ø]/.test(c.roman) ? '°' : '', slotOf(state.scale)); return el('div.barr' + (on ? '.now' : ''), {}, el('button' + (on ? '.on' : ''), { 'data-k': 'd' + i, on: () => pressDegree(i) }, el('b', {}, c.name), cards.on ? el('i', { class: 'do_', 'data-do': job_ }, job_) : null, el('small', {}, c.roman), cards.grips ? gripCard(symbolIn(c), null, 'k' + i) : null)); })));
}
// A pressed chord sounds and lights at once. The neck turns to it if what the neck shows has a chord in it.
const strumOf = (() => { const kept = new Map(); return symbol => { const own_ = gripNotes(symbol); if (own_) return own_.map((n, i) => ({ t: i * .018, s: n.s, f: n.f, d: 2.6, v: .7 - i * .02 })); const k = [symbol, state.inst, state.tuning, state.capo].join(); if (!kept.has(k)) { const s = model.scene(model.clean({ inst: state.inst, tuning: state.tuning, capo: state.capo, tab: 'chords', view: 'book', symbol, labels: 'notes' })); kept.set(k, (s.plays.find(p => p.id === 'strum') ?? s.plays[0])?.steps ?? []); } return kept.get(k); }; })();
const range_ = (props, f) => { const n = el('input', { type: 'range', ...props }); n.addEventListener('input', () => f(+n.value)); return n; };
// Notes on the neck, plucked at once or a little apart: t is seconds from now. From a chart that is played, and for a chord that is heard.
function ringOut(l, d = 3.2) { if (!l.length) return; const first = !sound.context(), midi = model.instrument(state).midi; Promise.resolve(sound.open(muted)).catch(() => {}); if (first) sound.volume(state.volume); sound.ready(l.map(x => ({ s: x.s, f: x.f, midi: midi[x.s] + x.f }))).then(() => { const t0 = sound.context().currentTime + .006; for (const x of l) sound.play(keyOf(x.s, x.f), x.s, x.f, midi[x.s] + x.f, x.at != null && Math.abs(x.at - t0) < 1 ? x.at + .006 : t0 + (x.t || 0), x.v ?? .7, x.d || d).catch(() => {}); face.wake(); }).catch(() => {}); }
// A chord, as it is held on the chart that was pressed, or else the everyday way. One stroke of a hand, not a slow rake.
function hear(symbol, g = null) { const st = g?.notes ?? strumOf(symbol); if (!st.length) return; G_.leads(null); if (!player.playing()) player.damp(); const once = new Set(st.map(x => x.s)).size === st.length && st.every(x => (x.t || 0) < .5); if (once) { const inst = model.instrument(state); sound.hush(Array.from({ length: inst.n }, (_, s) => s).filter(s => !st.some(x => x.s === s))); } ringOut(once ? G_.stroke(st) : st, 2.8); }
function pressChord(pos) {
  const on = going() === 'song', e = song.events[pos]; if (ui.edit != null) { ui.edit = pos; if (!on) { change({ pos }); hear(e.symbol); } else under(); return; } if (lent) lent = null, state = settle({ ...state, tonic: song.key.tonic, scale: song.key.scale });
  change({ pos }); if (on) return start(pos); song.play = perform(song, pos); scene = build(state); hear(e.symbol);
}
const symbolIn = c => ascii(c.root).replace('s', '#') + c.symbol.replace('♭', 'b').replace('°', 'dim').replace(/^\+$/, 'aug');
function pressDegree(i) { const c = menu.chord(state, { deg: i, sevenths: state.sevenths }), symbol = symbolIn(chordsOf(makeKey(state.tonic, state.scale), state.sevenths)[i]); if (c) change(c); else change({ deg: i }); hear(symbol); }

const LINES = [['penta', 'Pentatonic'], ['tones', 'Chord notes'], ['scale', 'Whole scale']];
// One list for every choice: groups in columns, one line of help at the foot, never a second level deeper than it needs.
function choices(name, groups, { wide, foot = [], hint = '' } = {}) {
  const help = el('span.hint', {}, hint), room = M.foot - M.under - 5 * u, rows = Math.max(4, Math.floor(room / (u * 1.72)) - 1); const s = el('div.sheet', { role: 'group', 'aria-label': name }, el('div.cols', {}, groups.map(g => el('div.col' + (wide ? '.wide' : ''), {}, el('h3', {}, g.name || name), el('ul', { role: 'listbox', 'aria-label': g.name || name, style: `--rows:${Math.min(rows, g.rows || Math.ceil(g.items.length / Math.ceil(g.items.length / rows)))};--cols:${g.cols || 6}` }, g.items.map(i => el('li', {}, el('button', { role: 'option', 'data-k': 'o' + (i.id ?? i.name), 'aria-selected': String(!!i.on), 'aria-disabled': i.off ? 'true' : null, 'data-hint': i.off || i.words || i.sub || '', on: () => i.off ? (help.textContent = i.off) : i.act() }, i.name, i.small ? el('span.s.q', {}, i.small) : null))))))), el('div.foot', {}, help, foot, el('button.pick', { 'data-k': 'done', on: () => sheet(null) }, 'Done')));
  const tell = e => { const b = e.target.closest?.('[data-hint]'); if (b) fill(help, type(b.dataset.hint || hint)); }; s.addEventListener('pointerover', tell); s.addEventListener('focusin', tell); return s;
}
const options = () => menu.rest(state).map(c => c.kind === 'switch' ? el('button.opt', { 'data-k': 'r' + c.id, 'aria-pressed': String(c.items[0].on), on: () => { change(c.items[0].set); } }, el('span.n', {}, c.name), c.text) : c.items.length === 1 ? el('button.opt', { 'data-k': 'r' + c.id, on: () => change(c.items[0].set) }, c.items[0].name) : el('button.opt', { 'data-k': 'r' + c.id, 'aria-expanded': String(ui.sheet === 'c:' + c.id), on: () => { ui.sheet = 'c:' + c.id; under(); } }, el('span.n', {}, c.name), c.text === 'None' && c.id === 'guides' ? '…' : c.text));
const pickSet = (i, close = true) => () => { if (close) ui.sheet = null; change(i.set); };
const byGroup = items => [...new Set(items.map(i => i.group))].map(g => ({ name: g, items: items.filter(i => i.group === g) }));
// Choosing what to show. The hand stays where it is, and in a song the chord, or this chord and the next, comes along.
function view(i) { const hot = scene.notes.filter(x => x.solid && !x.dim).map(x => x.f), hand = hot.length && Math.max(...hot) - Math.min(...hot) < 9 ? { from: Math.min(...hot) } : null; let to = menu.choose(state, i, hand); if (song && !lent && state.pos != null) to = toChord(to, song.events[state.pos], state.pos) ?? to; change(to); }
function under() { if (ex?.kind === 'idea') return;
  const id = ui.sheet, n = $('under'); if (!id) { fill(n, strip()); const l = n.querySelector('.secs'), c = l?.querySelector('[aria-pressed=true]'); if (c && l.scrollWidth > l.clientWidth) l.scrollLeft = c.offsetLeft - l.offsetLeft - l.clientWidth * .3; return; }
  if (id === 'show') return fill(n, choices('Show', menu.GROUPS.map(g => ({ name: g.name, items: g.items.map(i => ({ id: i.id, name: i.name, words: i.words, off: menu.closed(state, i), on: menu.chosen(state).id === i.id, act: () => view(i) })) })), { hint: menu.chosen(state).words, foot: [...options(), menu.chosen(state).chordal ? el('button.opt', { 'data-k': 'around', on: () => { const o = menu.AROUND.map(a => a[0]); ui.around = o[(o.indexOf(ui.around) + 1) % 3]; keep({ around: ui.around }); change({}); } }, el('span.n', {}, 'Around it'), menu.AROUND.find(a => a[0] === ui.around)[1]) : null, song ? el('button.opt', { 'data-k': 'ahead', title: 'The strongest note of the next chord, marked just before it comes', on: () => { const o = AHEAD.map(a => a[0]); ui.ahead = o[(o.indexOf(ui.ahead) + 1) % o.length]; keep({ ahead: ui.ahead }); laps.clear(); change({}); } }, el('span.n', {}, 'Coming notes'), AHEAD.find(a => a[0] === ui.ahead)[1]) : null] }));
  if (id === 'where') { const at = menu.where(state); return at ? fill(n, el('div.sheet', {}, el('div.pics', { role: 'listbox', 'aria-label': 'Where' }, at.items.filter(i => !i.off).slice(0, 40).map(i => el('button.pic', { role: 'option', 'data-k': 'o' + i.id, 'aria-selected': String(!!i.on), on: pickSet(i) }, at.id === 'box' && i.name === 'Whole neck' ? mini(null) : at.id === 'box' ? mini(i) : chart(i), el('span', {}, i.name), el('span.s.q', {}, i.sub || '')))), el('div.foot', {}, el('span.hint', {}, 'Left and right arrows do the same without opening this'), options().filter(o => /rsys|rset/.test(o.dataset.k)), el('button.pick', { 'data-k': 'done', on: () => sheet(null) }, 'Done')))) : sheet(null); }
  if (id === 'labels') { const c = menu.labels(state); return fill(n, choices('Labels', [{ name: 'Written on each note', items: c.items.map(i => ({ ...i, words: i.off || i.sub, act: pickSet(i) })) }])); }
  if (id === 'key') { const all = model.controls(state), T = all.find(c => c.id === 'tonic'), S = all.find(c => c.id === 'scale'), mine = song && !lent, act = i => () => { if (over.is()) { lent = null; const target = over.home(song.form), s = i.set.scale ?? target.scale; if (!over.can(s)) return fill($('caption'), type('The band has no chords for that scale yet. Pick another, or stop the track to look at it on the neck.')); return over.rekey(i.set.tonic ?? target.tonic, s); } if (song) lent ??= { back: state, strip: ui.strip, from: 'your own key' }; change({ ...i.set, over: null, symbol: null }); if (song) ui.strip = 'key'; under(); };
    const differs = song && (song.key.tonic !== state.tonic || song.key.scale !== state.scale); return fill(n, choices('Key', [{ name: 'Home note', items: T.items.filter(i => !i.group).map(i => ({ ...i, act: act(i) })), rows: 6 }, ...byGroup(S.items).map(g => ({ name: g.name, items: g.items.map(i => ({ ...i, act: act(i) })) }))], { hint: over.is() ? 'The neck follows when the band changes key.' : song ? 'This turns the neck. The song stays where it is.' : '', foot: [over.button(), differs && !over.is() && song.key.scale === state.scale ? el('button.opt', { 'data-k': 'move', on: () => { const t = state.tonic; lent = null; openSong(song.raw, { tonic: t, at: state.pos, visit: !!visit }); } }, `Move the song to ${show(parse(state.tonic))}`) : null] })); }
  if (id.startsWith('c:')) { const c = menu.rest(state).find(c => 'c:' + c.id === id); if (!c) { ui.sheet = 'show'; return under(); } const many = c.items.filter(i => i.on).length > 1 || ['guides', 'formula'].includes(c.id); return fill(n, choices(c.name, byGroup(c.items).map(g => ({ name: g.name || c.name, items: g.items.map(i => ({ ...i, words: i.off || i.sub, act: () => { if (!many) ui.sheet = 'show'; change(i.set); } })) })), { foot: [el('button.pick', { 'data-k': 'up', on: () => { ui.sheet = 'show'; under(); } }, 'Back to Show')] })); }
  const x = id[0] === 'x' && ex && slots().find(z => 'x' + z.id === id); if (x) return fill(n, choices(x.name, [{ name: x.name, items: x.items.map(i => ({ ...i, id: String(i.id), act: () => { ui.sheet = null; i.act(); if (ui.sheet === null) draw(); } })) }])); const t = over.sheet(id); if (t) return fill(n, t); sheet(null);
}
const songChords = () => [...new Set(song.events.map(e => e.symbol))].map(s => /^([A-G][#b]?)(m(?!aj))?/.exec(s)).filter(Boolean).map(m => m[1] + (m[2] ? 'm' : '')).filter((c, i, a) => a.indexOf(c) === i).slice(0, 6).join(', ');

// ---- Small pictures ----  Along the neck they lie as the neck does; a chord to hold stands upright, as chord charts always have.
const solid = i => { const s = model.scene(model.clean({ ...state, ...i.set, labels: 'notes' })); return s.notes.filter(n => n.solid && !n.dim); }, tint = n => n.role === 'root' ? 'var(--root)' : n.role === 'home' ? 'var(--home)' : 'currentColor';
function mini(i) { return strip_(i ? solid(i) : [], big() ? 6 : 4.6, i, scene.strings.length); }
// A picture of any few notes as they lie along the neck, with the nut where there is one.
function strip_(all, em, i = true, n = Math.max(4, ...all.map(x => x.s + 1), /^(bass|ukulele)$/.test(state.inst) && all.length && Math.max(...all.map(x => x.s)) < 4 ? 4 : 6)) {
  const notes = all, fs = notes.map(x => x.f), lo = i && fs.length ? Math.min(...fs) : 0, a = lo < 2 ? 0 : lo, k = i === 'wide' ? Math.max(9, (fs.length ? Math.max(...fs) : 4) - a + 1) : i ? Math.max(4, (fs.length ? Math.max(...fs) : 4) - a + 1) : 12, cell = i === 'wide' ? 126 / k : i ? k > 9 ? 9 : 15 : 9, w = k * cell + 6, h = (n - 1) * 11 + 12, row = s => state.top === 'thick' ? s : n - 1 - s;
  return sized(svg(`0 0 ${w} ${h}`, Array.from({ length: n }, (_, s) => `<path d="M3 ${6 + s * 11}H${w - 3}" stroke="currentColor" stroke-width=".8" opacity=".45"/>`).join('') + (i === 'wide' ? Array.from({ length: k }, (_, f) => `<path d="M${(3 + (f + 1) * cell).toFixed(1)} 6V${h - 6}" stroke="currentColor" stroke-width="${f || a ? .5 : 1.8}" opacity="${f || a ? .28 : .7}"/>`).join('') : i && a ? '' : i ? `<path d="M${3 + cell} 6V${h - 6}" stroke="currentColor" stroke-width="2" opacity=".7"/>` : Array.from({ length: k + 1 }, (_, f) => `<path d="M${3 + f * cell} 6V${h - 6}" stroke="currentColor" stroke-width="${f ? .6 : 2}" opacity="${f ? .35 : .8}"/>`).join('')) + notes.map(x => `<circle cx="${3 + (x.f - a + .5) * cell}" cy="${6 + row(x.s) * 11}" r="${i === 'wide' ? x.solid === false ? 3.1 : 4.2 : k > 9 ? 3.4 : 4.1}" fill="${tint(x)}" opacity="${x.solid === false ? .4 : 1}"/>`).join('')), w / h, em);
}
const sized = (s, ratio, em) => { s.style.height = `calc(var(--u)*${em})`; s.style.width = `calc(var(--u)*${(em * ratio).toFixed(2)})`; return s; };
const chart = (i, notes = solid(i), symbol = null, em) => G_.mini(G_.of(notes, symbol), em).n;

// ---- Songs ----
function perform(s, from = 0) {      // a plain strum stands in for the app's band
  const E = s.only ? s.events.filter(e => e.section === s.events[from]?.section) : s.events, k = Math.max(0, E.indexOf(s.events[from])), order = [...E.slice(k), ...E.slice(0, k)], b = 60 / state.tempo * s.pulse, steps = [], follow = []; let t = 0; s.from = from; for (const e of order) { const len = e.beats * b, st = strumOf(e.symbol), hit = (at, v, high, d) => { for (const x of st) if (!high || x.s > 1) steps.push({ t: t + at + x.t * .8, s: x.s, f: x.f, d, v: (x.v ?? .7) * v }); }; follow.push({ t, set: { pos: s.events.indexOf(e) } }); hit(0, .82, false, len * (e.beats > 2 ? .5 : .95)); if (e.beats > 2) hit(len / 2, .5, true, len * .45); t += len; } return { id: 'song', name: s.title, bpm: state.tempo, steps, follow, loop: t };
}
// A song as this page needs it. form is the same song as the band takes it: from the app's saves, from this page's own draft, or made from the catalogue once the band is in.
function shape(s, raw, form) { s.raw = raw; s.form = form ?? null; s.events = s.sections.flatMap((x, section) => x.bars.flatMap((b, bar) => b.map((c, i) => ({ ...c, section, bar, i, beats: s.beats / b.length })))); s.at = (section, bar, i) => s.events.findIndex(e => e.section === section && e.bar === bar && e.i === i); return s; }
const inKey = (form, tonic) => tonic ? { ...form, key: { ...form.key, tonic: show(parse(tonic)) } } : form, drafts = () => store.drafts || {}, draftOf = id => isSong(drafts()[id]?.form) ? drafts()[id].form : null;
function openSong(track, { tonic, at = 0, quiet, visit: guest } = {}) {
  if (ex) endPiece(); if (lent?.rig) giveBack();
  const on = going() === 'song' || band.busy(), was = song, draft = guest ? null : draftOf(track.id), given = draft ?? track.form, form = over.wear(given && inKey(given, tonic)), s = shape(form ? songs.fromBand(form, { id: track.id, title: track.title, group: track.genreGroup }) : songs.read(tonic ? { ...track, key: { ...track.key, tonic: show(parse(tonic)).replace('♭', 'b').replace('♯', '#') } } : track), track, form); s.moved = tonic || null; s.drafted = !!draft;
  const same_ = was?.id === s.id; s.only = same_ && was.only; at = clamp(at, 0, s.events.length - 1); if (!band.playing() || !same_) { player?.stop(); if (!on || !REAL) band.stop(); } song = s; s.next = same_ ? was.form?.next : null; band.use(form ?? over.initial(track)); lent = null; if (!guest) visit = null; if (form?.neck) s.key.scale = model.clean({ scale: form.neck }).scale === form.neck ? form.neck : s.key.scale; ui.strip = 'song'; ui.edit = null; ui.section = s.events[at]?.section || 0; if (!guest) keep({ song: s.id, key: tonic || null, recent: [s.id, ...(store.recent || []).filter(x => x !== s.id)].slice(0, 8) }); if (!same_) state = settle({ ...state, tempo: s.tempo }); state = settle({ ...state, tonic: s.key.tonic, scale: s.key.scale, pos: at }); s.play = perform(s, at); over.order(); if (quiet) return; if (!guest) rememberSong(); change({ pos: at }); if (on) { if (same_ && band.playing()) { band.edit(whole()); if (waitForBand()) change({pos:at}, 'land'); } else start(at); }
}
const whole = () => song.form ??= over.wear(band.build(song.raw, song.moved), song.next);
const edit = () => { if (ui.edit != null) { ui.edit = null; return draw(); } if (lent) giveBack(); band.open().then(ok => { if (!ok || !song) return; ui.sheet = null; ui.strip = 'song'; ui.edit = state.pos ?? 0; ui.section = song.events[ui.edit].section; draw(); }); };
// The same song with something changed in it. What is playing goes on, and the change is kept as this page's own draft: the app's saves are not touched. Changed back to what it was, it is no longer a draft.
function adopt(form, quiet) {
  // An edit to the music ends a temporary band preview. Save only the authored arrangement.
  if (song.originalBand && form.next) {
    const { next, ...edit } = form;
    form = { ...edit, ...(song.originalBand.spare ? { spare: song.originalBand.spare } : {}) };
  }
  const was = song;
  if (was.waiting && !!(form.next || form.page) !== band.isNew()) {
    state = settle({...state, tempo:was.waiting.target.bpm});
  }
  song = shape(songs.fromBand(form, { id: was.id, title: was.title, group: was.group }), was.raw, form); if (ui.edit != null) ui.edit = Math.min(ui.edit, song.events.length - 1); ui.section = Math.min(ui.section, song.sections.length - 1); if (state.pos != null && state.pos >= song.events.length) state = settle({ ...state, pos: song.events.length - 1 }); const written = f => JSON.stringify([f.style, f.sections, f.patterns, f.beatId, f.strum, f.band?.gtr?.strum], (k, v) => k === 'id' ? undefined : v), own_ = !!form.page || written(form) === written(was.raw.form || band.build(was.raw, was.moved)); if (form.page) over.save(was.id, form); Object.assign(song, { only: was.only, moved: was.moved, from: was.from, drafted: !own_ }); const all = { ...drafts() }; delete all[song.id]; if (/^me:/.test(song.id)) { const id = song.id.slice(3); song.drafted = false; keep({ mine: (store.mine || []).map(x => x.id === id ? { ...x, form: { ...form, title: song.title }, at: Date.now() } : x) }); song.raw = { ...song.raw, form }; } else if (!visit) keep({ drafts: own_ ? all : { ...all, [song.id]: { form, at: Date.now() } } }); song.play = perform(song, state.pos || 0); if (!quiet) { band.edit(form); waitForBand(); } }
// A track changed as a whole: its key, its style, its chords, its players. The neck follows it, and one Ctrl Z takes it back. hush: the band has already moved, and the page only catches up.
function reform(form, hush) { if (same(form, song.form)) return; if (!hush) remember(state); adopt(form, hush); if (song.waiting) return change({pos:state.pos}, 'land'); if (!form.page) return draw(); const h = over.home(form); lent = null; change({ ...h, over: null, symbol: null, tempo: form.bpm, pos: clamp(state.pos || 0, 0, song.events.length - 1) }, 'back'); }
function asWritten() { const { raw, id } = song, all = { ...drafts() }; delete all[id]; keep({ drafts: all }); const at = state.pos, on = band.playing(); remember(state); openSong(raw, { at, tonic: song.moved, visit: !!visit }); if (on) band.edit(whole()); }

// ---- Play and stop ----
const going = () => ex?.kind === 'idea' ? atlas.playing ? 'ex' : null : ex?.kind === 'drill' ? ex.playing ? 'ex' : null : band.playing() ? 'song' : player?.playing() ?? null;
function start(pos = state.pos || 0, performanceBar, countIn = ui.count) {
  if (song && !ex && !visit) rememberSong();
  if (!song) return; const e = song.events[pos] ?? song.events[0]; if (!REAL || band.reason() && !band.ready()) { song.play = perform(song, pos); scene = build(state); player.stop(); return player.play('song'); }
  player.stop(); rhythm.stop(); open_(); const mine = song, turn = ++starts; band.expect(); band.open().then(ok => { if (song !== mine || turn !== starts) return; if (!ok) return start(pos); band.volume(muted ? 0 : state.volume); band.play(whole(), { performanceBar, win: visit?.passage?.win, section: e.section, bar: e.bar, seg: e.i, only: song.only, tempo: state.tempo, countIn }).then(on => { if (!on && !band.playing() && band.reason()) { fill($('caption'), type('The band could not start this one. ' + band.reason())); } }); }); bars();
}
let starts = 0;      // Stop pressed while the band is still on its way is a Stop
const open_ = () => { const first = !sound.context(); Promise.resolve(sound.open(muted)).catch(() => {}); if (first) sound.volume(state.volume); if (band.ready()) band.volume(muted ? 0 : state.volume); }, halt = () => { starts++; vocabularySound.stop(); rhythm.stop(); atlas.hush(); if (ex?.playing) ex.stop(); band.stop(); player?.stop(); };
const restart = () => { song.play = perform(song, state.pos || 0); scene = build(state); if (going() === 'song') start(state.pos || 0); else bars(); };
function toggle() { if (going() || band.busy()) return halt(); if (ex?.kind === 'idea') return ex.play(); if (ex?.kind === 'drill') { open_(); return ex.play(); } if (ex) return player.play('ex'); if (!song) return open({ id: 'songs' }); start(state.pos || 0); }
// While the band plays, the neck turns to each chord as it is heard, and its picture is asked for as long before as pictures have been taking.
// Just before a chord changes, a dashed ring marks where the next one's strongest note waits. Faded, the ring comes later each time round, and in the end not at all; stopping brings it back.
const AHEAD = [['fade', 'Fade as you learn'], ['steady', 'Every time'], ['off', 'Off']], laps = new Map(); let since = 0;
function hint(k, n) {
  if (ui.ahead === 'off' || !n || ex) return player.hint([]); const j = song.at(n.section, n.bar, n.seg), a = song.events[k], b = song.events[j]; if (!b || a.symbol === b.symbol) return player.hint([]); const item = menu.chosen(state), plain = state.tab === 'neck' ? !state.route && !state.custom && !state.match && !state.shift : item.group === 'chord' && item.id !== 'name'; if (!plain || !['chord', 'scale'].includes(item.group)) return player.hint([]);
  const spb = 60 / state.tempo * song.pulse, id = k + '>' + j, seen = laps.get(id) || 0, lap = Math.min(seen, Math.floor((performance.now() - since) / 20000)), early = turns.fade(turns.lead(spb, a.beats * spb), lap, ui.ahead === 'fade'); if (n.in > early || early < .12) return player.hint([]);
  if (hint.id !== id + n.section) { hint.id = id + n.section; laps.set(id, seen + 1); } const key = songKey(song), hot = scene.notes.filter(x => x.solid && !x.dim).map(x => x.f), box = state.box != null, hand = box ? { from: Math.min(...hot), to: Math.max(...hot) } : state.tab === 'chords' && hot.length && Math.max(...hot) - Math.min(...hot) < 7 ? { from: Math.max(0, Math.min(...hot) - 1), to: Math.max(...hot) + 1 } : null;
  const all = turns.aims(turns.chord(key, a.symbol), turns.chord(key, b.symbol), everywhere(state), hand).filter(p => p.f >= M.from && p.f <= M.to); player.hint(all.length > 12 ? all.filter(p => p.f <= 12) : all);
}
// Edits stay in the form used by the controls, Undo and the shelf. Until
// the speakers catch up, draw the chord events from the sounding form.
function displayMusic(form, bpm) {
  const about = {id:song.id, title:song.title, group:song.group};
  const chart = shape(songs.fromBand(form, about), song.raw, song.form);
  if (form.neck && model.clean({scale:form.neck}).scale === form.neck) chart.key.scale = form.neck;
  Object.assign(song, chart, {home:null});
  const pos = clamp(state.pos || 0, 0, song.events.length - 1);
  const home = lent ? {} : song.key;
  state = settle({ ...state, ...home, pos, tempo:bpm });
  ui.section = song.events[pos].section;
}
function waitForBand() {
  if (!song || ex || !band.playing()) return false;
  const heard = band.landing();
  if (!heard?.pending?.form || !heard.form) return false;
  song.waiting = { heard:heard.id, sounding:heard.form, target:heard.pending, label:notice(heard) };
  displayMusic(heard.form,heard.bpm);
  return true;
}
function catchUp() {
  const waiting = song?.waiting;
  if (!waiting || ex) return;
  const heard = band.landing();
  if (heard?.pending && heard.id === waiting.heard) {
    const label = notice(heard);
    if (label !== waiting.label) { waiting.label = label; bars(); }
    return;
  }
  // Stop keeps the last edit ready for Play. A short intermediate pass
  // can also be audible before the most recent request takes effect.
  if (!heard && band.playing()) return;
  delete song.waiting;
  if (heard?.pending) waitForBand();
  else displayMusic(heard?.form ?? song.form, heard?.bpm ?? waiting.target.bpm);
  const w = band.where(), at = w && !w.counting ? song.at(w.section,w.bar,w.seg) : -1;
  change({pos:at >= 0 ? at : state.pos}, 'land');
}
let asked_ = null; function follow() {
  clearTimeout(follow.t); if (!band.playing() || !song || ex) return; follow.t = setTimeout(follow, 25); catchUp(); const w = band.where(.04); if (!w || w.counting) return; const k = song.at(w.section, w.bar, w.seg); if (k >= 0 && k !== state.pos) { player.hint([]); hint.id = null; change({ pos: k }, 'follow'); if (ui.panel?.id === 'circle') tools.moved(); } if (follow.bar !== w.section + ':' + w.bar) { if (follow.bar != null) climb(); follow.bar = w.section + ':' + w.bar; } const n = band.next(); if (k >= 0) hint(k, n); if (n && n.in > .04 && n.in <= lead + .04) { const j = song.at(n.section, n.bar, n.seg); if (j >= 0 && asked_ !== k + ':' + j) { asked_ = k + ':' + j; soon({ pos: j }, n.in); } }
}
band.on(() => { if (!band.playing()) catchUp(); root.classList.toggle('playing', !!going()); bars(); words(); if (!ui.sheet) under(); if (ui.panel?.id === 'players' || ui.panel?.id === 'songs') panel(); if (ui.panel?.id === 'reading') heads(); if (!band.playing()) { player.hint([]); player.name([]); laps.clear(); follow.bar = null; } else { if (!laps.size) since = performance.now(); asked_ = null; beat.n = -1; follow(); requestAnimationFrame(beat); face.wake(); } });

// ---- Changing a chord ----  It stays on the chord you change until you move it, sounds each one you try, and Ctrl Z takes any of them back.
function swap(c) {      // c is { root, q }, root counted up from the song's home
  const k = ui.edit, e = song.events[k], form = songs.put(whole(), e, c); if (!form) return hear(e.symbol); remember(state); adopt(form); const n = song.events[k]; if (!band.playing()) { change({ pos: k }, 'back'); hear(n.symbol); } else draw(); say(`Now ${n.name}`);
}
function changer() {
  const e = song.events[ui.edit], now = songs.bars(whole())[e.section][e.bar][e.i], home = parse(song.key.tonic), hpc = mod([0, 2, 4, 5, 7, 9, 11][home.letter] + home.acc, 12), mk = c => { const x = songs.chord(songs.numeral(c), song.key.tonic); return x && el('button.pick.ch', { 'data-k': `q${c.root}.${c.q}`, 'aria-selected': String(now.root === c.root && now.q === c.q && now.bass == null), title: x.roman, on: () => swap(c) }, x.name); };
  const key = makeKey(song.key.tonic, song.key.scale), of = sevenths => chordsOf(key, sevenths).map(c => ({ root: mod(c.pc - hpc, 12), q: songs.kinds[symbolIn(c).replace(/^[A-G][#b]?/, '')] ?? 'maj' })), minor = key.scale.quality === 'min', out = minor ? [[0, 'maj'], [5, 'maj'], [7, 'maj'], [7, '7'], [2, 'min'], [1, 'maj'], [11, 'dim7']] : [[5, 'min'], [10, 'maj'], [8, 'maj'], [3, 'maj'], [2, '7'], [4, '7'], [9, '7']];
  const line = (name, items) => el('div.kin', {}, el('span.q.s', {}, name), el('div', {}, items.filter(Boolean))); return el('div.changer', {}, line('In the key', of(false).map(mk)), line('With sevenths', of(true).map(mk)), line('Borrowed', out.map(([root, q]) => mk({ root, q }))), line(`Another ${mk({ root: now.root, q: 'maj' })?.textContent ?? 'kind'}`, ['maj', 'min', '7', 'maj7', 'm7', 'sus4', 'sus2', 'add9', '9', 'dim', 'aug', '5'].map(q => mk({ root: now.root, q }))), builder());
}

// ---- What the neck is given over to ----  Follow the light, an exercise, or a lesson's figure. The song waits behind it, and End, Back or Esc returns it as it was, on the same instrument.
function begin(piece, part) { bed(); const was = ex; if (!was) { ui.back = { state, lent }; lent = null; } halt(); was?.end?.(); ex = piece; ui.sheet = null; ui.edit = null; if (part) change(part, 'back'); }
function endPiece() { if (!ex) return; bed(); halt(); const b = ui.back, e = ex; ex = null; if (e.kind === 'idea') { loan = reading = null; ui.after = null; } e.end?.(); ui.sheet = null; if (ui.place === 'practice' && !ui.panel) ui.place = 'play'; if (b) { lent = b.lent; change({ ...b.state, ...desk(LOOK), leg: null, tempo: b.state.tempo }, 'back'); } over.hold(); heads(); backToPanel(); }
function startCourse(o, quiet) { const was = ex?.kind === 'light' ? ex : null, on = was && player.playing() === 'ex', opt = { text: 'C', kind: 'penta', guitar: true, fade: true, ...was?.o, ...o }; player.stop(); const piece = Object.assign(course({ ...opt, bpm: state.tempo }), { kind: 'light', name: 'Follow the light', o: opt }); if (quiet) { ex = piece; return; } if (was) { ex = piece; ui.sheet = null; change({ leg: o.text || o.kind ? 0 : state.leg || 0 }, 'back'); } else { if (ui.panel?.id === 'practice') ui.panel = null; ui.place = 'practice'; begin(piece, { inst: 'guitar', tuning: 'standard', capo: 0, leg: 0, labels: 'notes' }); done_('light'); } if (on) player.play('ex'); }
const booth = { state: () => state, change, band, get path() { return ui.way; }, tempo: v => { if (state.tempo !== v) change({ tempo: v }, 'back'); }, late: () => { const c = sound.context(); return c ? Math.max(0, c.currentTime - sound.heard()) : 0; }, saved: id => store.drills?.[id], save: (id, d) => keep({ drills: { ...store.drills, [id]: d } }), refresh: () => { if (ex?.kind === 'drill') change({}, 'back'); }, stopNotes: () => player.damp(), turnOf: () => { words(); },
  pluck: l => { const inst = model.instrument(state); for (const x of l) sound.play(keyOf(x.s, x.f), x.s, x.f, inst.midi[x.s] + x.f, x.at ?? sound.context().currentTime + .01 + (x.t || 0), x.v ?? .7, x.d || 2.2).catch(() => {}); face.wake(); }, sorry: () => { fill($('caption'), 'The band could not be loaded here, so there is nothing to play against yet.'); },
  beat: (i, b) => { if (i < 0) { const d = $('doing'); if (d) d.textContent = `Counting in: ${Math.max(1, b + 1)}`; booth.in = true; return; } if (booth.in) { booth.in = false; bars(); } $('under').querySelectorAll('.barr.now .beats i').forEach((x, k) => x.classList.toggle('hit', k <= b)); } };
function startDrill(id, turn = 0) { open_(); ui.place = 'practice'; if (ui.panel?.id === 'practice') ui.panel = null; const d = new drills.Drill(booth, id); begin(d, { inst: 'guitar', tuning: 'standard', capo: 0, leg: 0, labels: 'degrees' }); d.to(turn); done_(id); if (!d.open) d.play(); else d.ring(); }
const done_ = id => { keep({ met: [id, ...(store.met || []).filter(x => x !== id)].slice(0, 6) }); };
// One version of a lesson's figure. The lesson stays open beside the neck.
function showFigure(f, i, r, k) {
  const v = f.views[i], rig = { inst: v.w.rig.inst, tuning: v.w.rig.tuning, capo: v.w.capo || 0, drone: !!v.held, ...(v.held ? { tonic: ascii(parse(v.held)) } : {}) }; if (ex?.kind === 'idea' && reading) {
    borrowPage(st => figures.scene(st, f, i), rig, k, i);
    open_(); bed(v.bed); player.play('ex'); return;
  }
  if (ex?.id !== k) begin({ kind: 'figure', id: k, name: f.title, r, fig: f, labels: null, total: f.views.length, scene: (st, leg) => figures.scene(st, f, leg, ex.labels) }, { ...rig, leg: i }); else { player.stop(); change({ ...rig, leg: i }, 'back'); } open_(); bed(v.bed); player.play('ex'); heads();
}
// The other notes a lesson holds under its figure. The lowest is the home note, which is held already.
function bed(notes) { clearInterval(bed.t); const inst = model.instrument(state), all = (notes || []).slice(1).map(x => { const m = /^([A-G][#b]?)(\d)$/.exec(x), p = m && parse(m[1]); return p ? 12 * (+m[2] + 1) + [0, 2, 4, 5, 7, 9, 11][p.letter] + p.acc : null; }).filter(Boolean).map(m => everywhere(state).filter(p => (p.midi - m) % 12 === 0 && p.midi >= m).sort((a, b) => a.midi - b.midi || a.f - b.f)[0]).filter(Boolean); if (!all.length) return; const go = () => all.forEach((p, i) => sound.play(keyOf(p.s, p.f), String(p.s), p.f, p.midi, sound.context().currentTime + .03 + i * .03, .2, 3.4).catch(() => {})); go(); bed.t = setInterval(() => document.hidden ? 0 : go(), 3300); }
// A lens is a choice Show already has, so it is a loan like a chord page's.
function showView(v, r, k) { if (ex?.kind === 'idea' && reading) return borrowPage(st => model.scene(st), v, k); if (ex) endPiece(); lend(r ? `“${r.title}”` : 'a link', s => ({ ...s, ...v, night: s.night }), 'key'); if (v.inst) lent.rig = true; lent.id = k; draw(); heads(); }
function slots() {
  const c = ex.o, pair = (id, name, items) => ({ id, name, items: items.map(([v, text, words, on, act]) => ({ id: v, name: text, words, on, act })) }), set = part => () => startCourse(part);
  if (ex.kind === 'light') return [pair('xchords', 'Chords', [...['C', 'G', 'D', 'A', 'E', 'F', 'Am', 'Em', 'Dm', 'Bm'].map(t => [t, t, 'One chord, all the way up and back']), ['C, G, Am, F', 'C G Am F', 'A new chord at each step'], ['G, Em, C, D', 'G Em C D', 'A new chord at each step'], ['A, D, E', 'A D E', 'A new chord at each step'], ...(song ? [[songChords(), 'This song', songChords()]] : [])].map(([v, t, w]) => [v, t, w, c.text === v, set({ text: v })])), pair('xline', 'Line', LINES.map(([v, t]) => [v, t, '', c.kind === v, set({ kind: v })])), pair('xhelp', 'Help', [[true, 'Fades each lap', 'Shape and line, then the shape, then only the next root, then nothing'], [false, 'Always there', 'Shape and line, every lap']].map(([v, t, w]) => [v, t, w, c.fade === v, set({ fade: v })])), pair('xguitar', 'Guitar', [[true, 'Plays along', ''], [false, 'Silent', 'The neck turns in time, and you make all the sound']].map(([v, t, w]) => [v, t, w, c.guitar === v, set({ guitar: v })]))];
  const lab = [['degrees', 'Numbers', 'Counted from the root of the chord'], ['notes', 'Notes', 'C, D, E'], ['both', 'Both', '']]; if (ex.kind === 'figure') { const own = ex.fig.views[state.leg || 0].w.labels || 'notes', now = ex.labels ?? own; return [pair('labels', 'Labels', lab.map(([v, t, w]) => [v, t, w, now === v || v === 'degrees' && now === 'plain', () => { ex.labels = v; change({}, 'back'); }]))]; }
  const d = ex, out = []; if (!d.open) out.push(pair('guitar', 'Guitar', [['on', 'Plays along', 'It plays every round'], ['trade', 'Takes turns', 'It plays a round, then leaves you one'], ['off', 'Yours to play', 'The band plays on without it']].map(([v, t, w]) => [v, t, w, d.guitar === v, () => { d.guitar = v; }])), pair('shown', 'Shown', [['all', 'Every note', ''], ['roots', 'Only the roots', 'The chord’s own note, and nothing else'], ['none', 'Nothing', 'A bare neck']].map(([v, t, w]) => [v, t, w, d.shown === v, () => { d.shown = v; change({}, 'back'); }]))); out.push(pair('labels', 'Labels', lab.map(([v, t, w]) => [v, t, w, state.labels === v, () => change({ labels: v }, 'back')]))); if (d.turn === 3 && !d.still) out.push(pair('key', 'Key', Array.from({ length: 12 }, (_, i) => i - 5).filter(k => { const [a, b] = d.reach; return a + k >= 1 && b + k <= 17; }).map(k => { const was = d.k; d.k = k; const name = d.key; d.k = was; return [k, name, k ? `${Math.abs(k)} ${Math.abs(k) === 1 ? 'fret' : 'frets'} ${k > 0 ? 'up' : 'down'} from where it was written` : 'As written', was === k, () => { d.up(k - was); }]; }))); return out;
}
// Under the neck while something has it: the steps of the light, the bars of an exercise, or the versions of a figure. Bars look and behave as a song's do.
function pieceStrip(pick) {
  const at = state.leg || 0, gap = () => el('span', { style: 'flex:1' }); if (ex.kind === 'light') return el('div.strip', {}, el('div.top', {}, el('span.q', {}, `Lap ${Math.floor(at / ex.n) + 1}: ${HELP[ex.at(at).help][0].toLowerCase()}`)), el('div.steps', {}, ex.path.map((p, i) => el('button', { 'data-k': 'l' + i, 'aria-current': String(at % ex.n === i), on: () => { player.stop(); change({ leg: Math.floor(at / ex.n) * ex.n + i }); } }, el('b', {}, p.shape), ex.chords.length > 1 ? el('small', {}, p.chord) : null))));
  if (ex.kind === 'figure') { const sets = [...new Set(ex.fig.views.map(v => v.set))], on = player.playing() === 'all'; return el('div.strip', {}, el('div.top', {}, el('span.q', {}, ex.name), gap(), ex.fig.through ? pick(on ? 'Stop' : ex.fig.through, on, () => on ? player.stop() : (change({ leg: 0 }, 'back'), player.play('all')), 'all') : null), el('div.sets', {}, sets.map(s => el('div', {}, s ? el('p.q.s', {}, s) : null, el('div.steps.words', {}, ex.fig.views.map((v, i) => v.set === s ? el('button', { 'data-k': 'l' + i, 'aria-current': String(at === i), on: () => showFigure(ex.fig, i, ex.r, ex.id) }, el('b', {}, v.label || String(i + 1))) : null)))))); }
  const d = ex, nx = d.next, doors = d.open && d.s.doors, small = d.small, cells = doors ? d.s.doors.map((_, i) => d.found[i] || '') : d.open ? [d.home.name] : d.bars.map(b => b.name), cols = cells.length > 8 ? 12 : Math.max(8, cells.length), pairOf = i => d.pair != null && (i === d.pair || i === (d.pair + 1) % cells.length);
  return el('div.strip.drill' + (d.choose != null ? '.editing' : ''), {}, el('div.top', {}, drills.TURNS.map((t, i) => pick(t, d.turn === i, () => { open_(); d.to(i); if (!d.on && !d.open) d.play(); }, 'turn' + i)), gap(), d.s.tell && !d.told ? pick('Tell me', false, () => d.reveal(), 'tell') : null, d.turn === 3 && d.s.swap ? pick('Copy it', false, () => navigator.clipboard?.writeText(d.written()).then(() => say('Copied')), 'copy') : null, nx ? pick(`Next: ${nx.name}`, false, () => nx.id ? startDrill(nx.id) : (open_(), d.to(nx.turn), !d.on && !d.open && d.play()), 'next') : null),
    el('div.bars', { style: `grid-template-columns:repeat(${cols},minmax(0,1fr))` }, cells.map((n, i) => { const now = !d.open && i === at; return el('div.barr' + (now ? '.now' : '') + (pairOf(i) ? '.pair' : ''), {}, now ? el('span.beats', {}, Array.from({ length: 4 }, () => el('i'))) : null, el('button' + (now ? '.on' : '') + (d.choose === i ? '.edit' : ''), { 'data-k': 'b' + i, title: d.s.swap ? 'Choose its chord' : 'See it, and hear it', 'aria-label': n || 'Not found yet', on: () => d.press(i) }, el('b', {}, n || '?'), d.bars[i]?.st && !doors && !d.open && d.k === 0 && d.x.key ? el('small', {}, 'bar ' + (i + 1)) : null)); })),
    d.choose != null && !doors ? el('div.changer', {}, el('div.kin', {}, el('span.q.s', {}, `Bar ${d.choose + 1}`), el('div', {}, d.s.swap.map((b, j) => el('button.pick.ch', { 'data-k': 'c' + j, 'aria-selected': String(d.pick[d.choose] === j), on: () => d.swap(j) }, drills.bar(d.id, b, d.k).name))))) : small ? el('p.q.small_', {}, small) : null);
}

// ---- Addresses ----  Every link in a lesson, a word or a pin says where it goes in the old app's words; addresses.js knows the place here, and this opens it.
function goTo(address, r) {
  const p = place(address, catalogue); if (!p) return;
  if (ex?.kind === 'idea') {
    const mark = here(), home = { name: 'Back to ' + ex.name, go: () => resumePage(mark) };
    if (p.go === 'chord' && reading) { showView(chordView(state, p.symbol), r); return hear(p.symbol); }
    if (p.go === 'lesson') { const r = library?.readings.find(r => r.id === p.id); if (r) return openReading(r, p.at); }
    if (p.go === 'practice') return practiceHere({ id: p.id });
    if (p.go === 'loop') return withBand(() => visitSong(track(p.loop), ex.name, 0, home));
    if (p.go === 'song') { const song_ = list.find(x => x.id === p.id); if (song_) return visitSong(song_, ex.name, false, home); }
    if (p.go === 'idea') return showIdea(p.id, { tonic: state.tonic, scale: state.scale, ...p }, mark);
    if (p.go === 'tool' && p.id === 'circle') {
      showIdea('circle', { tonic: p.tonic ?? state.tonic, scale: p.scale ?? state.scale }, mark);
      if (p.hear) ex.play();
      return;
    }
    if ((p.go === 'view' && !reading) || p.go === 'one') { endPiece(); ui.returnPanel = mark; }
  } const from = r ? `“${r.title}”` : 'a link'; if (p.go === 'lesson') { const to = library?.readings.find(x => x.id === p.id) ?? { id: p.id, title: r?.title ?? 'Lesson', summary: '' }; return openReading(to, p.at); } if (p.go === 'chord') return openChord(p.symbol, from);
  if (p.go === 'view') return showView(p.set, r); if (p.go === 'loop') return withBand(() => visitSong(track(p.loop), from)); if (p.go === 'song') { const t = list.find(x => x.id === p.id); if (t) openSong(t); return draw(); } if (p.go === 'one') { open(null); const s = /^[A-G]/.test(p.note || '') && parse(p.note); return holdOne(s ? mod([0, 2, 4, 5, 7, 9, 11][s.letter] + s.acc, 12) : null); } if (p.go === 'practice') return p.id === 'light' ? startCourse({}) : startDrill(p.id); if (p.go === 'term') return open({ id: 'word', w: p.id });
  if (p.go === 'idea') return showIdea(p.id, p); if (p.go === 'tool' && p.id === 'circle' && !song?.over && !band.playing()) { showIdea('circle', { tonic: p.tonic ?? state.tonic, scale: p.scale ?? state.scale }); if (p.hear) ex.play(); return; } if (p.go === 'tool') { if (p.tempo) lend(from, { tempo: p.tempo }); if (p.tonic) lend(from, { tonic: p.tonic, ...(p.scale ? { scale: p.scale } : {}) }, 'key'); open({ id: p.id }); if (p.hear && p.id === 'circle') tools.cadence(); return; } if (p.tab) ui[p.id === 'library' ? 'books' : 'shelf'] = p.tab; open({ id: p.id });
}
const openChord = (symbol, from) => { open({ id: 'chord', symbol }); if (ex) endPiece(); lend(from || `the ${book.read(symbol).name} page`, st => chordView(st, symbol)); hear(symbol); };
// Two chords in one hand: the grip on show, and the nearest place its notes can go. Only what moved is green. The old app's Compare chords, for any two.
const partners = (sym, key) => { const c = book.read(sym), m = /^([A-G][#b]?)(.*)$/.exec(sym), kinds = { '': ['m', '7', 'maj7', 'sus4'], m: ['', 'm7', 'dim'], 7: ['', 'maj7', 'm7'], m7: ['7', 'm7b5', 'm'], maj7: ['7', 'm7'] }[m[2]] ?? ['', 'm'], same_ = kinds.map(k => m[1] + k), near_ = chordsOf(key, c.tones.length > 3).map(symbolIn), all = [...same_, ...near_].map(s => ({ symbol: s, c: turns.chord(key, s) })).filter(o => o.c && !(o.c.pc === c.pc && o.c.tones.map(t => t.pc).join() === c.tones.map(t => t.pc).join())); return [...new Map(all.map(o => [o.c.name, o])).values()].map(o => ({ ...o, far: turns.cue({ tones: c.tones }, o.c).moves.reduce((a, x) => a + Math.abs(x.by), 0) - turns.cue({ tones: c.tones }, o.c).keep.length * 2 + (o.c.pc === c.pc ? -3 : 0) })).sort((a, b) => a.far - b.far).slice(0, 7); };
function compare(from, to, item, st, held = null) {
  const inst = model.instrument(state), open_n = Array.from({ length: inst.n }, (_, s) => inst.midi[s]), low = s => Math.max(state.capo || 0, inst.starts?.[s] || 0), A = turns.chord(makeKey(state.tonic, state.scale), from), B = turns.chord(makeKey(state.tonic, state.scale), to), seen_ = !ex && state.tab === 'chords' && state.symbol === from ? scene : model.scene(model.clean({ ...st, ...item.set })), hot = seen_.notes.filter(n => n.solid && !n.dim), grip = (new Set(hot.map(n => n.s)).size === hot.length ? hot : model.scene(model.clean({ ...st, ...item.set })).notes.filter(n => n.solid && !n.dim)).map(({ s, f }) => ({ s, f })), next = held ? held.notes.map(({ s, f }) => ({ s, f })) : turns.nearest(grip, B, open_n, low, inst.frets); if (!next) return hear(to);
  const n = inst.n, view_ = (c, on, was) => ({ id: c.name, set: null, label: c.name, words: '', w: { rig: { inst: state.inst, tuning: state.tuning }, capo: state.capo, tonic: ascii(parse(state.tonic)), scale: state.scale, root: c.tones[0].name.replace('♯', '#').replace('♭', 'b'), names: new Map(c.tones.map(t => [t.pc, t.name])), on: on.map(p => [n - p.s, p.f]), was, labels: state.labels === 'degrees' ? 'degrees' : 'notes' }, steps: [...on].sort((a, b) => open_n[a.s] + a.f - open_n[b.s] - b.f).map((p, i) => ({ t: i * .02, string: n - p.s, fret: p.f, d: 2.4, v: .66 })), held: null, bed: [] }), had = new Set(A.tones.map(t => t.pc)), keys = new Set([...grip, ...(held ? next.filter(p => had.has(mod(open_n[p.s] + p.f, 12))) : [])].map(p => keyOf(p.s, p.f)));
  const words_1 = turns.cueWords(A, B), fig = { title: `${A.name} to ${B.name}`, words: words_1, views: [{ ...view_(A, grip), words: words_1 }, { ...view_(B, next, keys), words: `${words_1} The green ones moved.` }], bpm: null, through: 'Hear the change', bars: 1.6 }; showFigure(fig, 0, { title: A.name }, `cmp:${from}:${to}`); player.stop(); player.play('all');
}
const withBand = f => band.open().then(ok => ok ? f() : fill($('caption'), 'The band could not be loaded here. ' + band.reason())), track = l => { const form = band.loop(l); return { id: l.id, title: l.title, form, key: form.key, tempo: form.tempo, genreGroup: l.group || 'Loop', loop: l }; };
// The chords of a lesson, round and round, slowly, with the band under them and the guitar left to the player. Two of them get two bars each. The neck shows the grips the lesson is about.
const changes = (set, from, bpm, style = 'folk') => { const home = parse(/^[A-G][#b]?/.exec(set[0])[0]), pc = s => mod([0, 2, 4, 5, 7, 9, 11][s.letter] + s.acc, 12), minor = /^[A-G][#b]?m(?!aj)/.test(set[0]), bars_ = set.slice(0, 8).map(c => songs.numeral(write.word(c, show(home)) ?? { root: mod(pc(parse(/^[A-G][#b]?/.exec(c)[0])) - pc(home), 12), q: 'maj' })); return withBand(() => { visitSong(track({ id: `les:change:${set}`, title: bars_.map(b => songs.chord(b, show(home)).name).join(set.length > 2 ? '  ' : ' to '), name: set.length > 2 ? 'Round and round' : 'Back and forth', tonic: show(home), scale: minor ? 'minor' : 'major', bars: set.length > 2 ? bars_ : [bars_[0], bars_[0], bars_[1], bars_[1]], style, tempo: bpm || 72, meter: '4/4', parts: { gtr: false } }), from); view(menu.ITEMS.find(i => i.id === 'book') ?? menu.ITEMS.find(i => i.id === 'schord')); }); };
// A rhythm from a lesson, on the band's own drums, or on a plain click where there is no band.
const rhythm = {
  on: null, each: null,
  async play(id, plan, bpm, each, song_) {
    if (this.on) this.stop();
    // Play and Alone have the same exercise id. Only the newest start may
    // advance or stop it. A superseded start is not a failure of its successor.
    const turn = this.turn = {};
    this.on = id; this.each = each;
    const ready = await band.open();
    if (this.turn !== turn) return this.on === id;
    if (!ready) { this.on = null; fill($('caption'), 'The band could not be loaded here. ' + band.reason()); return false; }
    band.volume(muted ? 0 : state.volume);
    const ok = await band.round(plan, bpm, song_);
    if (this.turn !== turn) return this.on === id;
    if (!ok) { this.on = null; return false; }
    const go = () => {
      if (this.turn !== turn) return;
      const q = band.turning();
      if (q) { this.at = { ...q, heard: sound.heard() }; this.each?.(q); }
      else if (band.status() !== 'round') return this.stop();
      board.wake(); requestAnimationFrame(go);
    };
    go(); heads(); return true;
  },
  stop() {
    if (!this.on) return;
    const each = this.each;
    this.turn = this.on = this.each = this.at = null;
    band.stop(); each?.(null); if (ex?.busy) ex.stop(); heads();
  },
  /** How many beats into the rhythm it was at a moment of the sound card's clock. */
  beatAt(t) { return this.at ? this.at.beat - (this.at.heard - t) / this.at.plan.secPerBeat : null; } };
const knock = (t, loud) => { const c = sound.context(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = loud ? 1500 : 1000; g.gain.setValueAtTime(muted ? 0 : loud ? .2 : .1, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); o.connect(g).connect(sound.desk() ?? c.destination); o.start(t); o.stop(t + .06); };

// ---- Beside the neck ----
const go = id => {
  if (id === 'play' && ex?.kind === 'idea') { ui.after = null; closeIdea(); }
  ui.place = id; open(id === 'play' ? null : { id }); };
// A shelf is a visit. Keep the actual rows (including the old order of recents)
// until the visitor returns. Rebuilding from the query alone can move the row.
function bookmark() {
  const p = ui.panel, body = $('panel').querySelector('.body');
  if (!p || !body) return null;
  const shelf = p.id === 'library' || p.id === 'find';
  return { ...p, up: ui.trail, top: body.scrollTop, books: ui.books,
    rows: shelf ? [...body.children] : null, query: shelf ? body.querySelector('.find')?.value : undefined,
    focus: document.activeElement };
}
// Only the live return path carries permission to restart playback. A page
// reopened from disk has neither the song object nor this bookmark.
function currentSongPlace() {
  if (!song || ex || going() !== 'song') return null;
  const w = band.where(), pos = w && !w.counting ? song.at(w.section, w.bar, w.seg) : -1;
  return { song, pos: pos >= 0 ? pos : state.pos ?? 0 };
}
function resumeLookup(resumeSong) {
  if (resumeSong && resumeSong.song === song && !ex && !going() && !band.busy()) {
    if (state.pos !== resumeSong.pos) change({ pos: resumeSong.pos }, 'back');
    start(resumeSong.pos, undefined, false);
  }
}
function returnTo(mark) {
  if (!mark) return open(null);
  if (mark.id === 'play') { open(null); return resumeLookup(mark.resumeSong); }
  if (mark.id === 'atlas') return resumePage(mark);
  if (mark.id === 'idea') { showIdea(mark.idea, mark.o); ui.after = mark.up; return; }
  const { up, top, books, rows, query, focus, resumeSong, ...p } = mark;
  ui.books = books;
  open(p, { up, rows });
  const body = $('panel').querySelector('.body');
  // Even a detached search input can receive the browser's native clear.
  const field = rows && body.querySelector('.find');
  if (field && query != null && query !== field.value) {
    field.value = query;
    field.dispatchEvent(new Event('input'));
  }
  body.scrollTop = top;
  if (body.contains(focus)) focus.focus({ preventScroll: true });
  resumeLookup(resumeSong);
}
function backToPanel() {
  if (!ui.returnPanel || ui.panel || ex || lent || visit ) return false;
  const mark = ui.returnPanel;
  ui.returnPanel = null; returnTo(mark);
  return true;
}
function dismiss() {
  if (ui.panel?.id === 'chord' || ui.panel?.id === 'reading') {
    if (ex) endPiece();
    giveBack();
  }
  returnTo(ui.trail);
}
function open(p, resume) {
  if (p?.id === 'idea') return showIdea(p.idea, p.o);
  if (p?.id === 'word' && shelves()?.forWord(p.w)) {
    // A link can spell out a secondary name. Use the term's own id for
    // the heading, sound, Pin and the saved view, even on a shared page.
    const term = Object.hasOwn(words_.t, p.w) ? p.w : words_.a.find(([name]) => name === p.w)?.[1];
    return walk(shelves().forWord(term), term);
  }
  if (p?.id === 'reading' && (ex?.kind === 'idea' || ['library', 'find'].includes(ui.panel?.id)) && shelves()?.forLesson(p.r.id))
    return openReading(p.r, p.at);
  if (p && ex?.kind === 'idea') {
    resume ??= { up: here(['find', 'library', 'chord', 'reading'].includes(p.id)) };
    ui.after = null; endPiece();
  }
  if (ui.panel?.id === 'tuner' && p?.id !== 'tuner') {
    if (ear?.aim_ === 'tune') hark('tune');
    ring(null);
  }
  if (p?.id !== 'circle') tools.forget();
  if (p && ['library', 'reading', 'word'].includes(p.id)) ui.place = 'library';
  else if (p?.id === 'practice') ui.place = 'practice';
  else if (!p || p.id === 'find') ui.place = ex ? 'practice' : 'play';
  const nested = p && ui.panel && ui.panel !== p &&
    (['reading', 'chord', 'word'].includes(p.id) || ['reading', 'word', 'find'].includes(ui.panel.id) && p.id !== 'find');
  ui.trail = resume ? resume.up : nested ? bookmark() : null;
  ui.panel = p; ui.sheet = null; if (p) ui.returnPanel = null;
  if (resume?.rows) p.rows = resume.rows;
  draw(); paint();
  if (p && !p.firstVisit) ($('panel').querySelector('.find') ?? $('panel').querySelector('button'))?.focus({ preventScroll: true });
}

const row = (name, small, act, cls = '') => el('li', {}, el('button' + cls, { on: act }, el('span', {}, name), small ? el('span.q.s', {}, small) : null)), findBox = (label, value, on) => { const i = el('input.find', { type: 'search', placeholder: label, 'aria-label': label, value, autocomplete: 'off', spellcheck: 'false' }); i.addEventListener('input', () => on(i.value)); return i; };
const kindOf = r => r.kind === 'reference' ? 'Look-up' : r.minutes ? r.minutes + ' min' : '';
// Two windows, or a file brought back, can leave two of one song. Both stay, and the first bar that differs can be heard from each.
const takes = () => {
  if (!song || visit) return []; const mine = store.mine || [], here = mine.find(x => 'me:' + x.id === song.id), first = here?.takeOf ?? song.id, a = mine.find(x => 'me:' + x.id === first) ?? store.drafts?.[first]; if (!a?.form) return [];
  return mine.filter(x => x.takeOf === first).map(x => { const d = write.firstDifference(a.form, x.form); if (!d) return el('p.q', {}, `Take ${x.take} of this song has the same bars.`);
    return el('div.now_', {}, el('p.q', {}, `You have two of this song. They part at bar ${d.bar}.`), el('div.chips', {}, d.takes.map((t, i) => { const name = i ? `Take ${x.take}` : 'Take 1'; return t ? el('button.chip', { 'data-k': `take${x.take}.${i}`, on: () => { open(null); visitSong(t, name, 0, { name: 'Back to your songs', go: () => open({ id: 'songs' }) }); } }, `${name}: ${t.chords}`) : el('span.q', {}, `${name} has ended by then.`); }))); });
};
const PANELS = {
  passage: () => passagePanel(el, song, ui.panel, (a, b, win) => {
    const { section } = ui.panel;
    open(null);
    ui.section = section;
    loopBars(a, b, win);
  }),
  songs() {
    const tab = ui.shelf, seg = tabs('shelf', [['songs', 'Songs'], ['progressions', 'Progressions'], ['new', 'Write your own']]); if (tab === 'new') return ['Songs', [seg, writer()]]; if (tab === 'progressions') return ['Songs', [seg, ...loopList()]];
    const ul = el('div'), mine = mineOf(), all = [...list, ...mine, ...over.list()], by = new Map(all.map(t => [t.id, t])), shelf = band.shelf(), pick = ids => [...new Set(ids)].map(i => by.get(i) ?? by.get('my:' + i)).filter(Boolean);
    const origin = t => /^my:/.test(t.id) ? 'Old app · Read-only · ' : t.own ? 'This browser · ' : '';
    const overTitle = t => { const take = store.over?.find(x => x.id === t.id)?.take; return take ? `${t.title} · Take ${take}` : t.title; };
    const line = t => t.over ? row(overTitle(t), `${t.kept ? 'kept · ' : ''}${t.tempo}`, () => { openSong(t); draw(); }, t.id === song?.id ? '.open' : '') : row(t.take ? `${t.title} · Take ${t.take}` : t.title, `${origin(t)}${draftOf(t.id) ? 'changed · ' : ''}${show(parse(t.key.tonic))}${t.key.mode === 'minor' ? 'm' : ''} · ${t.tempo}`, () => { openSong(t); draw(); }, t.id === song?.id ? '.open' : ''), part = (name, items, wide) => items.length ? el('section' + (wide && items.length > 9 ? '.long' : ''), {}, el('h3', {}, name), el('ul.list', {}, items.map(line))) : null;
    const show_ = q => { const w = q.toLowerCase().split(/\s+/).filter(Boolean), hit = all.filter(t => (w.length || !t.archive && !t.mine && !t.over) && w.every(x => t.words_.includes(x))), recent = pick([...(store.recent || []).filter(x => !x.startsWith('over:')), ...shelf.recents]).slice(0, 6); fill(ul, el('div.shelves', {}, w.length ? over.find(q).map(x => el('section', {}, el('ul.list', {}, row(x.name, x.kind, x.act, '.first')))) : [over.shelf(line), part('Yours', mine), part('Recent', recent.length > 1 ? recent : []), part('Favorites', pick([...(store.favs || []), ...shelf.favs]))], [...new Set(hit.map(t => t.genreGroup))].map(g => part(g, hit.filter(t => t.genreGroup === g), true))), w.length && !hit.length && !over.find(q).length ? el('p.q', {}, 'Nothing by that name. Try a style, a mood or a key.') : null); }; show_(''); return ['Songs', [seg, recovery(mine), open_now(), songLocation(), ...takes(), findBox('Name, style or mood', '', show_), ul]];
  },
  players() {
    const [title, rows] = PANELS.bandRows();
    const status = el('p.q.note', { 'data-k':'sound-source',role:'status' }, band.source().detail);
    return [title, song ? [status,...rows] : rows];
  },
  bandRows() {
    const NAMES = { drums: 'Drums', bass: 'Bass', gtr: 'Guitar', keys: 'Keys', synth: 'Synth' }; if (!song) return ['Band', [el('p.q', {}, 'Open a song first.')]]; if (over.isNew()) { const [title, rows] = over.panel(); return [title, [...rows, bandExport()]]; } if (!band.ready()) { if (!band.reason()) band.open(); return ['Band', [el('p.q', {}, band.reason() ? 'The band could not be loaded here. ' + band.reason() : 'Fetching the players…')]]; } const B = whole().band, set = (k, part) => { remember(state); const form = structuredClone(whole()); form.band[k] = { ...form.band[k], ...part }; adopt(form); draw(); };
    return ['Band', [Object.entries(NAMES).filter(([k]) => B[k] && (B[k].on || k !== 'synth' || song.raw.parts?.synth?.on)).map(([k, name]) => el('div.rowset', {}, el('span', {}, name), el('span.w', {}, el('button.pick', { 'data-k': 'p' + k, 'aria-pressed': String(!!B[k].on), on: () => set(k, { on: !B[k].on }) }, B[k].on ? 'Playing' : k === 'gtr' ? 'Yours to play' : 'Sitting out'), B[k].on ? el('span.set', {}, el('button.pm', { 'aria-label': `${name} quieter`, 'data-k': 'q' + k, on: () => set(k, { vol: clamp(Math.round((B[k].vol - .1) * 10) / 10, .1, 1) }) }, '−'), el('span.num', { style: 'min-width:2.2em;text-align:center' }, String(Math.round(B[k].vol * 10))), el('button.pm', { 'aria-label': `${name} louder`, 'data-k': 'l' + k, on: () => set(k, { vol: clamp(Math.round((B[k].vol + .1) * 10) / 10, .1, 1) }) }, '+')) : null))), el('p.q', { style: 'margin-top:1.2em' }, B.gtr?.on ? 'The notes that glow on the neck are the ones the band’s guitarist is playing.' : 'With the guitar resting, only your own notes light the neck. Turn on Listen to see them.'), over.which(), bandExport()]];
  },
  library() {
    const seg = tabs('books', [['pictures', 'Pictures'], ['lessons', 'Lessons'], ['words', 'Words'], ['chords', 'Chords']]); if (ui.books === 'pictures') return ['Library', [seg, ...pictureShelf()]]; if (ui.books === 'chords') return ['Library', [seg, ...chordShelf()]]; if (ui.books === 'words') return ['Library', [seg, ...wordShelf()]]; if (!library) return ['Library', [seg, el('p.q', {}, 'Fetching the lessons…')]];
    const by = new Map(library.readings.map(r => [r.id, r])), box = el('div'), last = (store.read || []).map(i => by.get(i)).filter(Boolean).slice(0, 4), show_ = q => { const w = q.toLowerCase().split(/\s+/).filter(Boolean), ok = r => w.every(x => (r.title + ' ' + r.summary + ' ' + r.topic).toLowerCase().includes(x)), line = r => row(r.title, kindOf(r), () => open({ id: 'reading', r })); fill(box, el('div.shelves', {}, !w.length && last.length ? el('section', {}, el('h3', {}, 'Where you left off'), el('ul.list', {}, last.map(line))) : null, library.collections.map(c => { const items = c.items.map(i => by.get(i)).filter(r => r && ok(r)); return items.length ? el('section' + (items.length > 9 ? '.long' : ''), {}, el('h3', {}, c.title), el('ul.list', {}, items.map(line))) : null; }))); }; show_(''); return ['Library', [seg, findBox('Search lessons and look-ups', '', show_), box]];
  },
  reading(panel = ui.panel) {
    const { r, at } = panel, body = el('article', {}, r.summary ? el('p.lede', {}, r.summary) : null), shown_ = panel.made; if (shown_) return [r.title, [shown_]]; panel.made = body; keep({ read: [r.id, ...(store.read || []).filter(x => x !== r.id)].slice(0, 8) });
    text().then(t => { const b = t.bodies[r.id]; if (!b) throw 0; body.append(...lesson(b, r, { examples: t.examples, catalogue }, page_)); const near = panel === ui.panel && library && nearby(r); if (near) body.append(near); if (panel === reading) finishScroll(); if (at) body.querySelector('#s-' + CSS.escape(at))?.scrollIntoView(); }).catch(e => { if (e) console.error(e); body.append(el('p', {}, 'This lesson could not be fetched.')); }); return [r.title, [body]];
  },
  word() { const id = ui.panel.w, w = words_?.t[id]; if (!w) return ['A word', [el('p.q', {}, words_ ? 'That word is not in the glossary.' : 'Fetching the words…')]]; const own = w.X?.[model.instrument(state).family === 'bass' ? 'bass' : state.inst.replace(/\d/, '')], see = [w.g?.see, w.g?.practice].filter(Boolean), readTo = w.g?.read && library?.readings.find(x => x.id === w.g.read), rel = [...(w.b || []), ...(w.r || [])].filter((x, i, a) => words_.t[x] && a.indexOf(x) === i); return [w.n, [el('p.lede', {}, plainOf(w.s)), about(id).length ? seeIt(about(id)) : null, w.x ? el('p', {}, plainOf(w.x)) : null, own ? el('p', {}, plainOf(own)) : null, w.h ? el('div.chips', {}, el('button.chip', { 'data-k': 'hearword', on: () => playNotes(w.h) }, 'Hear it')) : null, inSongs([id], { name: `Back to ${w.n}`, go: () => open({ id: 'word', w: id }) }), see.length || readTo ? [el('h3', {}, 'Go further'), el('ul.list', {}, readTo ? row(readTo.title, 'Lesson', () => open({ id: 'reading', r: readTo })) : null, see.map(([n, a]) => row(n.replace(/^Neck: |^Neck$/, m => m === 'Neck' ? 'See it on the neck' : ''), '', () => goTo(a, { title: w.n }))))] : null, rel.length ? [el('h3', {}, 'Words beside it'), el('div.chips', {}, rel.map(x => el('button.chip', { on: () => open({ id: 'word', w: x }) }, words_.t[x].n)))] : null]]; },
  chord() {
    const me = ui.panel, c = book.read(me.symbol), key = makeKey(state.tonic, state.scale), sym = me.symbol, st = model.clean({ ...state, pos: null, tab: 'chords', view: 'shapes', symbol: sym, over: null, shape: null, labels: 'notes', yours: null }), at = menu.where(st), from = c.name, now = me.at ?? 0, items = at ? at.items.filter(i => !i.off) : [{ set: {}, name: 'This grip' }];
    const held_ = items.map(i => G_.of(model.scene(model.clean({ ...st, ...i.set })).notes.filter(n => n.solid && !n.dim), sym)), mine = held_[now] ?? held_[0], to_ = me.to && G_.nearest(mine, me.to), new_ = to_ && turns.chord(key, me.to), there = to_ && G_.of(to_.notes, me.to, { fresh: new Set(new_.tones.map(t => t.pc).filter(pc => !c.tones.some(t => t.pc === pc))) }), up = there || mine; if (!mine?.notes.length) return [from, [el('p.q', {}, 'No hand can hold this one here.')]];
    // The large chart stays the same one all the while, so that the fingers can be seen to walk. A new size or light, and it is drawn afresh.
    const em = Math.min(2.5, ($('panel').clientWidth / u - 3.4) / (up.n - 1 + 1.9)), k = [sym, state.inst, state.tuning, state.capo, state.hand, night, u.toFixed(1), em.toFixed(2)].join(); if (me.big_ !== k) { me.big_ = k; me.big = G_.play(G_.full(up, em)); me.up = up; me.recall = false; } else if (me.up !== up && JSON.stringify(me.up.notes) !== JSON.stringify(up.notes)) { me.up = up; me.big.turn(up); }
    const recall_ = () => { const off = () => { me.recall = false; change({ yours: null }, 'back'); }; me.back = false; if (me.recall) { me.big.show(); off(); } else { me.recall = true; player.damp(); me.big.recall(() => { off(); me.back = true; hear(sym, mine); panel(); }); lend(`the ${from} page`, s => ({ ...st, ...items[now].set, night: s.night, yours: 'all' })); } panel(); }, slide_ = v => { me.big.move(mine, there, v); me.up = v < .5 ? mine : there; if (v > .97 || v < .03) { const s = v < .5 ? sym : me.to; if (me.slid !== s) { me.slid = s; hear(s, v < .5 ? mine : there); } } else me.slid = null; }; if (there && me.recall) { me.big.show(); me.recall = false; }
    const pick_ = k => { me.recall = me.back = false; me.big.show(); me.at = k; me.to = null; lend(`the ${from} page`, s => ({ ...st, ...items[k].set, night: s.night })); hear(sym, held_[k]); panel(); }, go_ = to => { const back = me.to === to; me.to = back ? null : to; panel(); me.big.n.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (back) { if (ex) endPiece(); lend(`the ${from} page`, s => ({ ...st, ...items[now].set, night: s.night })); return hear(sym, mine); } compare(sym, to, items[now], st, G_.nearest(mine, to)); };
    return [c.name, [el('p', {}, `${c.tones.map(t => t.name).join(', ')}.`, el('span.q', {}, ` ${c.tones.map(t => t.role === 'R' ? 'root' : t.role).join(', ')}`)),
      el('div.held_', {}, me.big.n, el('div', {}, el('b', {}, there ? there.name : items[now]?.name ?? 'This grip'), el('p', {}, there ? G_.words(mine, there) : me.recall ? 'Press where each finger goes. You hear the place you press, and a finger that belongs there comes down.' : me.back ? 'All of them back. ' + G_.how(mine) : G_.how(mine)), there ? el('label.slide_', {}, el('span', {}, from), range_({ min: 0, max: 100, value: 100, 'data-k': 'slide', 'aria-label': `Move the hand from ${from} to ${there.name}` }, v => slide_(v / 100)), el('span', {}, there.name)) : null, el('div.chips', {}, there ? el('button.chip', { 'data-k': 'backto', on: () => go_(me.to) }, `Back to ${from}`) : [el('button.chip', { 'data-k': 'hearit', on: () => hear(sym, mine) }, 'Hear it'), mine.fingers.some(f => f.k) ? el('button.chip', { 'data-k': 'recall', 'aria-pressed': String(!!me.recall), on: recall_ }, me.recall ? 'Show the fingers' : 'Hide the fingers') : null]), there || me.recall ? null : el('p.q.s', {}, 'Press the chart for the chord, or a finger for its note. Hold, and the notes come one by one. Run across the strings to strum it yourself.'))),
      me.recall ? null : items.length > 1 ? [el('h3', {}, 'Ways to hold it, from the nut up'), el('div.charts', {}, items.map((i, k) => el('button.pic', { 'data-k': 'way' + k, 'aria-selected': String(k === now && !there), on: () => pick_(k) }, G_.mini(held_[k]).n, el('span', {}, i.name))))] : null,
      el('h3', {}, 'Change it to'), el('ul.list.cues', {}, partners(sym, key).map(o => { const g = G_.nearest(mine, o.symbol), hold = g && G_.short(mine, g); return el('li', {}, el('button', { 'data-k': 'to' + o.symbol, 'aria-pressed': String(me.to === o.symbol), on: () => go_(o.symbol) }, el('b', {}, o.c.name), el('span.q', {}, turns.cueWords(turns.chord(key, sym), o.c)), el('span.hold_', {}, hold ?? ''))); })),
      el('h3', {}, 'See it another way'), el('ul.list', {}, ['schord', 'triads', 'voices', 'common'].map(id => menu.ITEMS.find(i => i.id === id)).map(i => row(i.name, '', () => lend(`the ${from} page`, s => menu.choose(menu.chord({ ...s, tab: 'neck', show: 'schord' }, { symbol: sym }) ?? s, i)))))]]; },
  practice() {
    const kept = store.drills || {}, trip = bars_ => { const on = new Map(); bars_.forEach((l, i) => { for (const n of l) { const k = keyOf(n.s, n.f), was = on.get(k); if (!was) on.set(k, { ...n, solid: i === 0 }); } }); return [...on.values()].sort((a, b) => a.solid - b.solid); }, whole_ = id => trip([...new Set(drills.stages(id)[0].bars)].map(b => drills.picture(state, drills.bar(id, b)).notes.filter(n => n.solid || n.role === 'scale'))), card_ = id => { const x = drills.list.find(y => y.id === id), y = kept[id]; return el('li', {}, el('button.ex', { 'data-k': 'ex' + id, on: () => startDrill(id) }, strip_(whole_(id), 6, 'wide'), el('span', {}, el('b', {}, x.name), el('span.q.s', {}, y ? 'Yours: ' + y.names.join('  ') : x.line)))); }, way = drills.paths.find(p => p.id === ui.way) ?? drills.paths[0], last = (store.met || [])[0], light = el('li', {}, el('button.ex', { 'data-k': 'exlight', on: () => startCourse({}) }, strip_(trip([[[1, 3, 'root'], [2, 2], [3, 0], [4, 1, 'root'], [5, 0]], [[1, 3, 'root'], [2, 5], [3, 5], [4, 5], [5, 3]], [[0, 8, 'root'], [1, 7], [2, 5], [3, 5], [4, 5], [5, 8, 'root']], [[0, 8, 'root'], [1, 10], [2, 10, 'root'], [3, 9], [4, 8], [5, 8, 'root']], [[2, 10, 'root'], [3, 12], [4, 13, 'root'], [5, 12]]].map(l => l.map(([s_, f, role]) => ({ s: s_, f, role: role || 'tone' })))), 6, 'wide'), el('span', {}, el('b', {}, 'Follow the light'), el('span.q.s', {}, 'One chord through its five shapes, all the way up the neck. Each lap takes some help away.'))));
    const own = song && [...new Map(song.events.map((e, i) => [e, song.events[(i + 1) % song.events.length]]).filter(([a, b]) => a.symbol !== b.symbol).map(([a, b]) => [[a.symbol, b.symbol].sort().join(), [a, b]])).values()].slice(0, 6);
    const spots = Array.isArray(store.spots) ? store.spots.filter(s => s?.id) : [], back = spots.filter(s => s.due <= Date.now()).slice(0, 3), others = spots.filter(s => !back.includes(s)), spotRow = (s, k, due_) => el('li', {}, el('button', { 'data-k': k, on: () => openSpot(s, due_) }, el('span', {}, s.name, el('span.q', {}, ' of ' + s.title + (s.tonic ? ' · ' + show(parse(s.tonic)) : ''))), el('span.q.s', {}, s.bpm < s.full ? ` ${s.bpm} of ${s.full}` : ` ${s.full}`))); return ['Practice', [over.invite(true), back.length ? [el('h3', {}, 'Bars to try again'), el('p.q', {}, 'You worked on these a while ago. They open with nothing on the paper, at the speed you left them. Press Look if they have gone.'), el('ul.list.spots_', {}, back.map((s, i) => spotRow(s, 'due' + i, true)))] : null, last ? el('div.chips', {}, el('button.chip', { 'data-k': 'carryon', on: () => last === 'light' ? startCourse({}) : startDrill(last) }, `Carry on: ${last === 'light' ? 'Follow the light' : drills.list.find(x => x.id === last)?.name}`)) : null,
      REAL && song && !song.over && W >= 1000 || others.length ? [el('h3', {}, 'Hard bars'), REAL && song && !song.over && W >= 1000 ? [el('p.q', {}, `The two bars of ${song.title} with the most work in them, as its guitar plays them. Make them slower or smaller until they go.`), el('div.chips', {}, el('button.chip', { 'data-k': 'prhard', on: () => { if (lent) giveBack(); songBars(); } }, 'Find them'))] : null, others.length ? el('ul.list.spots_', {}, others.map((s, i) => spotRow(s, 'spot' + i, false))) : null] : null,
      own?.length ? [el('h3', {}, `From ${song.title}`), el('p.q', {}, 'One change on its own: which notes stay, which one moves, and the line it makes through the chords.'), el('div.chips', {}, own.map(([a, b]) => el('button.chip', { 'data-k': `pr${a.symbol}.${b.symbol}`, on: () => { if (lent) giveBack(); withBand(() => showIdea('moves', { chords: [exactOf(a), exactOf(b)], from: song.title, tonic: song.key.tonic, scale: song.key.scale, style: whole().style, meter: song.metre, tempo: Math.max(50, Math.round(state.tempo * .35) * 2) })); } }, `${a.name} to ${b.name}`)), el('button.chip', { 'data-k': 'prall', on: () => { if (lent) giveBack(); songLines(); } }, `The whole of ${song.sections[ui.section || 0].name}`)), ] : null,
      song ? [el('h3', {}, 'One note'), el('p.q', {}, 'Hold one fret through the changes or move to the nearest chord tone.'),
        el('div.chips', {}, el('button.chip', { 'data-k': 'one', on: () => holdOne() }, 'One note'))] : null,
      el('h3', {}, 'By ear'), el('p.q', {}, 'Hear a sound and see where it sits on the neck. Press Another for a new one.'), el('div.chips', {}, [['', 'Two endings'], ['degree', 'Steps of the scale'], ['interval', 'Distances'], ['chords', 'Chords']].map(([k, t]) => el('button.chip', { 'data-k': 'ear' + k, on: () => goTo(`#/practice/hear-${k || 'degree?level=2'}`, { title: 'Practice' }) }, t))),
      el('h3', {}, 'The picking hand'), el('p.q', {}, 'See the arm that plays the rhythm, then play it with less and less help.'), seeIt(['r:eighth-note', 'r:old-faithful', 'r:sixteenth-note', 'r:shuffle', 'r:syncopation', 'r:ear', 'r:mine'].map(id => IDEAS.find(x => x.id === id)), true), el('h3', {}, 'Exercises'), tabs('way', drills.paths.map(p => [p.id, p.name]), () => keep({ way: ui.way })), el('p.q', {}, way.line), el('ul.exs', {}, way.id === 'neck' ? light : null, way.stops.map(card_)), el('p.q.s', {}, 'About five minutes to meet one, longer to own it. Skip, or come back in a month. Nothing’s counting.')]];
  },
  tools() { return ['Tools', [el('ul.list', {}, TOOLS.map(([id, n, w]) => row([icon(id), n], w, () => openTool(id)))), el('h3', {}, 'Take the neck with you'), el('ul.list', {}, row([icon('picture'), 'Save it as a picture'], 'With its words and the chords under it', savePicture), row([icon('print'), 'Print it'], 'The same sheet, on paper', printPicture))]]; },
  tuner: () => tools.tuner(), metronome: () => tools.metronome(), circle: () => tools.circle(), modes: () => tools.modes(),
  find() {
    const definition = el('section', { 'aria-live': 'polite' });
    const follow = ({ act, term }) => () => {
      const w = words_?.t[term];
      if (w && going() === 'song') {
        const line = w.S?.[state.inst.replace(/\d/, '')] || w.s;
        fill(definition, el('h3', {}, w.n), el('p.lede', { 'data-definition': term }, plainOf(line).split(/(?<=[.!?])\s/, 1)[0]),
          el('button.pick', { 'data-k': 'full-word', on: () => open({ id: 'word', w: term }) }, 'Full page'));
        definition.scrollIntoView({ block: 'nearest' });
        return;
      }
      const from = bookmark();
      act();
      if (ex && ex.kind !== 'idea' && ui.panel?.id === 'find') open(null);
      if (!ui.panel && !ui.after) ui.returnPanel = from;
    };
    const out = el('ul.list'), note = el('div'), show_ = q => { const r = search(q), p = q.trim() ? [] : pins(); fill(definition); fill(note, r.meant ? el('p.q', {}, `Nothing by that name. These are for “${r.meant}”.`) : q.trim() && !r.length ? el('p.q', {}, 'Nothing by that name. A chord, a key, a few numerals or part of a title will do.') : q.trim() ? null : el('p.q.s', {}, 'Try Am7, chords in G, D dorian, ii V I, or speed up.')); fill(out, p.map(x => row(x.name, 'Pinned', follow(x))), r.map((x, i) => row(x.name, x.kind, follow(x), i === 0 && q ? '.first' : ''))); fill(foot_, q.trim() ? null : factCard()); out.first = r.length && follow(r[0]); }, foot_ = el('div'), box = findBox('A chord, key, song, lesson or tool', '', show_); box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); out.first?.(); } }); show_(''); return ['Find', [box, note, definition, out, foot_]]; },
  settings() { return ['Settings', [el('div.grid2', {}, menu.settings(state).map(g => [el('h3', {}, g.name), g.items.map(c => el('div.rowset', {}, el('span.q', {}, c.name === 'Light' ? 'Light' : c.name), el('span.w', {}, c.kind === 'stepper' ? (() => { const i = c.items.findIndex(x => x.on), go = d => () => { const t = c.items[clamp(i + d, 0, c.items.length - 1)]; if (!t.on) { change(t.set); panel(); } }; return el('span.set', {}, el('button.pm', { 'aria-label': `Less, ${c.name}`, 'data-k': 's-' + c.id, on: go(-1) }, '−'), el('span.num', { style: 'min-width:3.4em;text-align:center' }, c.items[i]?.name ?? c.text), el('button.pm', { 'aria-label': `More, ${c.name}`, 'data-k': 's+' + c.id, on: go(1) }, '+')); })() : c.kind === 'switch' ? el('button.pick', { 'data-k': 's' + c.id, 'aria-pressed': String(c.items[0].on), on: () => { change(c.items[0].set); panel(); } }, c.items[0].on ? 'On' : 'Off') : [c.id === 'night' ? el('button.pick', { 'data-k': 'snightpc', 'aria-pressed': String(store.light !== 'own'), title: 'Day when the PC is light, night when it is dark', on: () => { keep({ light: null }); change(pcNight()); panel(); } }, 'As the PC') : null, ...c.items.map(i => el('button.pick', { 'data-k': 's' + c.id + i.id, 'aria-pressed': String(!!i.on && (c.id !== 'night' || store.light === 'own')), 'aria-disabled': i.off ? 'true' : null, title: i.off || i.sub, on: () => { if (i.off) return; if (c.id === 'night') keep({ light: 'own' }); change(i.set); panel(); } }, i.name))])))].flat()).map(x => el('section', {}, x)), el('section', {}, el('h3', {}, 'Where you sit'), el('div.rowset', {}, el('span.q', {}, 'Words'), el('span.w', {}, FAR.map(([id, name]) => el('button.pick', { 'data-k': 'far' + id, 'aria-pressed': String((store.far || 'desk') === id), title: 'How big the words and chords are', on: () => { keep({ far: id }); draw(); paint(); } }, name))))), el('section', {}, el('h3', {}, 'Your guitar in'), el('div.rowset', {}, el('span.q', {}, 'Input'), el('span', {}, heardOn?.label ?? store.input?.label ?? 'Found when you first press Listen')), el('div.rowset', {}, el('span.q', {}, 'Change it'), el('button.pick', { 'data-k': 'totuner', on: () => open({ id: 'tuner' }) }, 'In the tuner'))), el('section', {}, el('h3', {}, 'Your work'), el('div.rowset', {}, el('span.q', {}, 'Copy'), el('span.w', {}, el('button.pick', { 'data-k': 'backup', title: 'Pins, changed songs, your bars and settings, in one file', on: backup }, 'Save to a file'), el('button.pick', { 'data-k': 'restore', on: restore }, 'Bring one back'))), el('div.rowset', {}, el('span.q', {}, 'Songs'), el('span', {}, `${(store.mine || []).length} in this browser · ${band.yours().length} from the old app (read-only). Your file keeps this browser’s work.`))), el('section', {}, el('h3', {}, 'Keys'), el('div.keys', {}, KEYS.map(([k, w]) => [el('b', {}, k), el('span.q', {}, w)]))))]]; }
};
function panel() { $('card')?.close_(); const n = $('panel'), p = ui.panel; n.hidden = !p; if (!p) return n.replaceChildren(); const [title, body] = p.rows ? [p.id === 'find' ? 'Find' : 'Library', p.rows] : PANELS[p.id](), pin = pinOf(p), was = n.querySelector('.body')?.scrollTop, same_ = n.panelVisit === p && n.tab === ui.books, up = ui.trail;
  const previous = same_ && ['library', 'find'].includes(p.id) && n.querySelector('.find');
  const editing = previous && previous === document.activeElement;
  n.panelVisit = p; n.tab = ui.books; delete p.rows; n.dataset.id = p.id; fill(n, el('header', {}, el('h2', {}, title), ['reading', 'word', 'chord'].includes(p.id) && !up ? el('button', { 'data-k': 'trail', on: () => { ui.books = { reading: 'lessons', word: 'words', chord: 'chords' }[p.id]; open({ id: 'library' }); } }, { reading: 'All lessons', word: 'All words', chord: 'All chords' }[p.id]) : up ? el('button', { 'data-k': 'trail', on: dismiss }, up.id === 'idea' ? 'Back to the picture' : 'Back') : ['tuner', 'metronome', 'circle', 'modes'].includes(p.id) ? el('button', { 'data-k': 'trail', on: () => open({ id: 'tools' }) }, 'All tools') : null, pin ? el('button', { 'data-k': 'pin', 'aria-pressed': String(pinned(pin)), title: 'Pinned things wait in Find', on: () => { setPin(pin); panel(); } }, pinned(pin) ? 'Pinned' : 'Pin') : null, el('button', { 'data-k': 'close', title: 'Esc', on: dismiss }, 'Close')), el('div.body', {}, body)); const field = n.querySelector('.find');
  if (previous && field && previous.value) {
    field.value = previous.value;
    field.dispatchEvent(new Event('input'));
  }
  if (field && editing) { field.focus({ preventScroll: true }); field.setSelectionRange(previous.selectionStart, previous.selectionEnd); }
  if (same_ && was) n.querySelector('.body').scrollTop = was; }
// Text from the app's own lessons. Links to a chord borrow the neck, links to a lesson open it, and the rest is only words here.
const clean = h => h.replace(/<(\/?)(script|style|iframe)[^>]*>/gi, ''), text = () => text.p ??= fetch(FILES.text).then(r => r.json()), CH = /^[A-G][#b♯♭]?(m|7|m7|maj7|sus2|sus4|dim|aug|5|6|9|add9|°|7sus4|m7♭5)$/;
const chip = (c, from) => el('button.chip', { on: () => { if (reading && ex?.kind === 'idea') showView(chordView(state, c)); else lend(`“${from}”`, s => chordView(s, c)); hear(c); } }, book.read(c).name), chordView = (s, c) => ({ ...s, tab: 'chords', view: 'book', symbol: c, over: null, shape: null, grip: 0, prog: null, next: null, labels: s.labels === 'none' ? 'notes' : s.labels, boxLabels: s.boxLabels });
function live(n, r) { for (const a of [...n.querySelectorAll('a')]) { const h = a.getAttribute('href') || ''; if (/^https?:/.test(h)) { a.target = '_blank'; a.rel = 'noreferrer'; continue; } a.removeAttribute('href'); if (!h.includes('#/')) { a.style.textDecoration = 'none'; continue; } a.setAttribute('role', 'button'); a.tabIndex = 0; a.onclick = () => goTo(h, r); a.onkeydown = e => { if (e.key === 'Enter') a.click(); }; } for (const b of [...n.querySelectorAll('strong')]) { const t = b.textContent.trim(), c = t.replace('♯', '#').replace('♭', 'b'); if (CH.test(t) && book.read(c)) b.replaceWith(chip(c, r.title)); } if (words_ && r) glossary(n, r); signs(n); }
// Sharps and flats in running text get the same drawn signs as everywhere else.
function signs(n) { const walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), l = []; while (walk.nextNode()) if (/[♯♭𝄪𝄫]/u.test(walk.currentNode.data) && !walk.currentNode.parentElement.closest('.sign')) l.push(walk.currentNode); for (const t of l) t.replaceWith(...type(t.data)); }
// The first time a lesson uses a word from the glossary, the word opens. Only words of its own, never a link inside a link, and at most a dozen to a page, so that a page still reads as a page.
const plainOf = t => String(t ?? '').replace(/<[^>]+>/g, ''), WORDS = () => WORDS.re ??= (() => { const all = words_.a.filter(x => Array.isArray(x) && typeof x[1] === 'string' && x[0].length > 4 && !x[2]).sort((a, b) => b[0].length - a[0].length); WORDS.to = new Map(all.map(x => [x[0].toLowerCase(), x[1]])); return new RegExp(`(?<![\\w♯♭-])(${all.map(x => x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w♯♭-])`, 'i'); })();
// A word's card lies beside the word, so the lesson stays where it was. Anywhere else, Esc, or scrolling puts it away.
function wordCard(id, at) {
  const w = words_.t[id], was = $('card'), same_ = was?.dataset.w === id; was?.close_(); if (same_) return; const own = w.X?.[model.instrument(state).family === 'bass' ? 'bass' : state.inst.replace(/\d/, '')], n = el('div.card', { id: 'card', 'data-w': id, role: 'dialog', 'aria-label': w.n }, el('b', {}, w.n), el('p', {}, plainOf(w.s)), own || w.x ? el('p.q', {}, plainOf(own || w.x)) : null, el('div.chips', {}, w.h ? el('button.chip', { 'data-k': 'cardhear', on: () => playNotes(w.h) }, 'Hear it') : null, about(id)[0] ? el('button.chip', { 'data-k': 'cardsee', on: () => { n.close_(); open({ id: 'word', w: id }); } }, 'See it') : null, el('button.pick', { 'data-k': 'cardmore', on: () => { n.close_(); open({ id: 'word', w: id }); } }, 'More about it')));
  document.body.append(n); at.classList.add('open'); const r = at.getBoundingClientRect(), p = (leaf() && ex?.kind === 'idea' ? leaf() : $('panel')).getBoundingClientRect(), c = n.getBoundingClientRect(), x = clamp(r.left - u, p.left + u * .6, p.right - c.width - u * .8), below = r.bottom + c.height + u * .7 < H - 3.7 * u; n.style.left = x + 'px'; n.style.top = (below ? r.bottom + u * .4 : r.top - c.height - u * .4) + 'px';
  const away = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !n.contains(e.target) && e.target !== at) { if (e.type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); at.focus({ preventScroll: true }); } n.close_(); } }, body = ex?.kind === 'idea' ? leaf() : $('panel').querySelector('.body'); n.close_ = () => { n.remove(); at.classList.remove('open'); removeEventListener('pointerdown', away, true); removeEventListener('keydown', away, true); body?.removeEventListener('scroll', n.close_); }; addEventListener('pointerdown', away, true); addEventListener('keydown', away, true); body?.addEventListener('scroll', n.close_); say(`${w.n}. ${plainOf(w.s)}`);
}
function glossary(n, r) { const met = glossary.of === r ? glossary.met : (glossary.of = r, glossary.met = new Set()); if (met.size >= 12) return; const walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement.closest('a, button, summary, h3, h4, th') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), texts = []; while (walk.nextNode()) texts.push(walk.currentNode); for (const t of texts) { const m = WORDS().exec(t.data), id = m && WORDS.to.get(m[1].toLowerCase()); if (!id || met.has(id) || met.size >= 12 || words_.t[id].n.toLowerCase() === r.title.toLowerCase()) continue; met.add(id); const w = t.splitText(m.index); w.splitText(m[1].length); const b = el('button.word', { title: plainOf(words_.t[id].s), on: e => wordCard(id, e.currentTarget) }, w.data); w.replaceWith(b); } }
// What a lesson may ask of the page.
const lessonGrip = g => { const c = G_.full(g, 1.5, () => c.n.closest('[aria-pressed=true]') || !c.n.closest('[aria-pressed]')); return c.n; };
const minis = new Map(), page_ = { el, type, book, chip: (c, r) => chip(c, r.title), link: live, small: f => strip_(figures.scene(state, f, 0).notes, 5), figure: showFigure, view: showView, loop: (v, r) => { const on = visit?.id === v.id && band.playing(); if (on) return halt(); withBand(() => { visitSong(track(v), `“${r.title}”`, 0, ex?.kind === 'idea' ? { name: 'Back to the lesson', go: again_() } : null); if (v.grips) view(menu.ITEMS.find(i => i.id === 'book')); heads(); }); }, song: (id, r) => goTo('#/jam/' + id, r), open: goTo, mini: (b, i, id) => { const m = rhythmBar(fromPulse(b, i), { night, wide: 470 }); minis.set(id, m); return m.n; }, pulse: (id, b, i, swap) => { if (rhythm.on === id && !swap) return halt(); halt(); const doc = fromPulse(b, i); rhythm.play(id, pass => rhythmPlan(doc, pass), doc.tempo, q => minis.get(id)?.frame(q)); }, large: (b, i, title, listen) => W >= 1000 ? () => showIdea('lesson-rhythm', { block: b, state: i, title, listen }, here()) : null, going: g => loan && `${loan.id}:${loan.i}` === g || ex?.kind === 'figure' && `${ex.id}:${state.leg || 0}` === g || lent?.id === g || visit?.id === g && band.playing() || rhythm.on === g, key: () => state.tonic.replace('s', '#'), kept: new Map(), again: () => { if (ex?.kind === 'idea' && reading) { reading.made = null; delete reading.at; return drawColumn(); } const p = ui.panel; if (p?.made) { const at = $('panel').querySelector('.body').scrollTop; p.made = null; delete p.at; panel(); setTimeout(() => { $('panel').querySelector('.body').scrollTop = at; }, 30); } }, mark: on => on ? STOP() : PLAY(), names: v => { const t = v.bars.map(b => b.split(',').map(c => songs.chord(c, v.tonic)?.name ?? c).join(' ')); return t.length > 12 ? t.slice(0, 12).join('  ') + '  …' : t.join('  '); }, chart: (c, r) => el('button.pic', { title: 'Hear it, and see it on the neck', on: () => { showView(chordView(state, c), r); hear(c); heads(); } }, lessonGrip(G_.of(held(c), c)), el('span', {}, book.read(c).name)),
  // A grip the lesson chose, drawn as it chose it. Pressing one puts all of them on the neck as one figure, so that the arrows step through them.
  gripsOf: (l, title, r, k) => { const f = figures.grips(l, title); return f && f.views.map((v, i) => { const notes = figures.scene(state, f, i).notes.filter(n => n.solid); return el('button.pic', { 'data-g': `${k}:${i}`, 'aria-pressed': String(ex?.id === k && (state.leg || 0) === i), title: 'Hear it, and see it on the neck', on: () => showFigure(f, i, r, k) }, lessonGrip(G_.of(notes, book.read(v.id) ? v.id : null, { n: v.count, name: v.label })), el('span', {}, v.label)); }); }, changes: (l, r, bpm) => changes(l, `“${r.title}”`, bpm), lines: (l, r) => { const m = /^([A-G][#b]?)(m(?!aj))?/.exec(l[0]); showIdea('moves', { chords: l, from: `“${r.title}”`, tonic: ascii(parse(m[1])), scale: m[2] ? 'minor' : 'major' }, here()); } };
function heads() { const n = ex?.kind === 'idea' ? $('idea') : $('panel'); if (n.hidden) return; for (const b of n.querySelectorAll('[data-g]')) { const on = !!page_.going(b.dataset.g); if (b.getAttribute('aria-pressed') === String(on)) continue; b.setAttribute('aria-pressed', String(on)); if (b.classList.contains('play_')) b.firstChild.replaceWith(on ? STOP() : PLAY()); else if (/^pp/.test(b.dataset.k)) b.textContent = on ? 'Stop' : 'Play'; } }
const nearby = r => { const c = library.collections.find(c => c.items.includes(r.id)), i = c?.items.indexOf(r.id), n = c && library.readings.find(x => x.id === c.items[i + 1]); return n ? el('section.fig', {}, el('h4', {}, 'Next'), el('ul.list', {}, row(n.title, kindOf(n), () => open({ id: 'reading', r: n })))) : null; };
// Notes from the glossary: 'A3 A4 | A3+A4' is two notes, a breath, then both.
function playNotes(h) { open_(); const inst = model.instrument(state), PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, out = []; let t = 0; for (const part of h.split('|')) { for (const w of part.trim().split(/\s+/)) { for (const n of w.split('+')) { const m = /^([A-G])([#b]?)(\d)/.exec(n); if (!m) continue; const midi = PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); let best = null; for (let s = 0; s < inst.n; s++) { const f = midi - inst.midi[s]; if (f >= (inst.starts?.[s] || 0) && f <= inst.frets && !out.some(x => x.t === t && x.s === s) && (!best || f < best.f)) best = { s, f }; } if (best) out.push({ ...best, t, d: 1.6, v: .75 }); } t += .5; } t += .35; } booth.pluck(out); }

// ---- Songs of every kind ----  The catalogue's, the player's own, and loops made from progressions. All of them are opened, played and changed the same way.
// Songs that are kept and cannot be read are counted aloud, and stay where they are. A changed song whose original is gone can still be saved as a copy.
function recovery(mine) {
  const old = firstBand()?.songs, local = store.mine || [], pending = Object.entries(drafts()), bad = Object.values(old || {}).filter(f => !isSong(f) || !f.title).length + local.filter(x => !isSong(x?.form)).length + pending.filter(([, v]) => !isSong(v?.form)).length, absent = old ? pending.filter(([id, v]) => id.startsWith('my:') && isSong(v?.form) && !mine.some(x => x.id === id)) : [];
  return [bad ? el('p.q', { role: 'alert' }, `${bad} saved ${bad === 1 ? 'song' : 'songs'} can’t be read, and ${bad === 1 ? 'has' : 'have'} been left as ${bad === 1 ? 'it is' : 'they are'}. Save to a file in Settings keeps a copy.`) : null, ...absent.map(([, { form }]) => el('button.chip', { on: () => copyOf(form, form.title) }, `Save a copy of “${form.title}”. Its original is missing`))];
}
const mineOf = () => [...(store.mine || []).filter(x => isSong(x?.form)).map(x => ({ id: 'me:' + x.id, mine: true, own: true, take: x.take, title: x.form.title, form: x.form, key: x.form.key, tempo: x.form.tempo })), ...band.yours().filter(x => isSong(x.song)).map(x => ({ id: 'my:' + x.id, mine: true, title: x.song.title, form: x.song, key: x.song.key, tempo: x.song.tempo }))].map(t => ({ ...t, genreGroup: 'Yours', words_: (t.title + ' yours').toLowerCase() }));
const openLoop = (p, tonic, quiet) => withBand(() => { const l = loops.progression(p, (tonic || (lent ? null : state.tonic) || '').replace('s', '#') || null); openSong({ ...track(l), id: 'pr:' + p.id, genreGroup: 'Progressions' }, { quiet: false }); if (!quiet) draw(); });
const tabs = (k, items, after) => el('div.tabs_', { role: 'tablist' }, items.map(([id, n]) => el('button', { role: 'tab', 'data-k': 't' + id, 'aria-selected': String(ui[k] === id), on: () => { ui[k] = id; after?.(); panel(); } }, n)));
function loopList() {
  if (!catalogue) return [el('p.q', {}, 'Fetching the progressions…')]; const box = el('div'), G = catalogue.genres, key_ = keyWords(makeKey(state.tonic, state.scale)); let genre = ui.genre || 'All';
  const show_ = q => { ui.loopq = q; const w = q.toLowerCase().split(/\s+/).filter(Boolean), hit = catalogue.progressions.filter(p => (genre === 'All' || p.genres.includes(genre)) && w.every(x => [p.name, p.roman, p.mood, p.style, ...p.genres, ...(p.aka || [])].join(' ').toLowerCase().includes(x))), line = p => { const l = loops.progression(p, state.tonic.replace('s', '#')); return el('li', {}, el('button.loop' + (song?.id === 'pr:' + p.id ? '.open' : ''), { on: () => { openLoop(p); } }, el('span', {}, el('b', {}, p.name), el('span.q.s', {}, p.mood.toLowerCase())), el('span.names', {}, page_.names(l)), el('span.q.s.num', {}, String(p.tempo)))); }, groups = [['major', 'Major'], ['minor', 'Minor'], ['mode', 'Other modes']], of = p => p.mode === 'major' ? 'major' : /^(minor|harmonicMinor|melodicMinor)$/.test(p.mode) ? 'minor' : 'mode'; fill(box, groups.map(([id, n]) => { const l = hit.filter(p => of(p) === id); return l.length ? el('section', {}, el('h3', {}, n), el('ul.list.loops_', {}, l.map(line))) : null; }), hit.length ? null : el('p.q', {}, 'Nothing like that yet. Try a mood, a style or numerals such as ii V I.')); };
  const pills = el('div.pills', {}, ['All', ...G].map(g => el('button.pick', { 'data-k': 'g' + g, 'aria-pressed': String(g === genre), on: () => { ui.genre = genre = g; pills.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === g))); show_(ui.loopq || ''); } }, g))); show_(ui.loopq || ''); return [over.invite(), el('p.q', {}, `169 progressions, each in the key you are in: ${key_}. Pick one to play your scales over.`), findBox('Name, mood, style or numerals', ui.loopq || '', show_), pills, box];
}

// The song that is open: keep a copy, favor it, take it out as sound or notes.
const isFav = () => (store.favs || []).includes(song?.id), saving = { on: '' }, ownSong = () => /^me:/.test(song?.id || '');
const songAction = (k, name, on, title) => el('button.pick', { 'data-k': k, title, on }, name);
const exportButton = kind => songAction(kind, saving.on === kind ? 'Making it…' : kind === 'wav' ? 'Save as sound' : 'Save as MIDI', async () => { if (saving.on) return; saving.on = kind; panel(); try { await band.open(); await band.save(whole(), kind, state.tempo); } catch (e) { fill($('caption'), type('That could not be made. ' + (e.message || ''))); } saving.on = ''; if (['players','songs'].includes(ui.panel?.id)) panel(); }, kind === 'wav' ? 'The whole band, as a WAV file' : 'Every part as notes, for REAPER or any other program');
function bandExport() {
  return visit ? null : el('div.rowset', {}, el('span', {}, 'WAV'), el('span.w', {}, exportButton('wav')));
}
function songLocation(writing = false) {
  if (!writing && (!song || visit || song.over)) return null;
  const note = text => el('p.q.note', { 'data-k':'song-location' }, text);
  if (writing) return note('New songs stay in this browser under Songs → Yours. The old app has its own library.');
  if (/^my:/.test(song.id)) {
    const draft = draftOf(song.id) ? 'Your edits are a separate draft in this browser.' : 'Edits stay in this browser as a separate draft.';
    return note('Old app · Read-only original. ' + (safe() ? draft : 'Edits are only in this window.') + ' Save a copy to keep your own version under Yours.');
  }
  if (ownSong()) return note(safe() ? 'Songs → Yours · Saved in this browser. Use Settings → Your work to save a file or bring one back.'
    : 'This copy is only in this window. Save a file before closing it.');
  return draftOf(song.id) && safe() ? note('Draft in this browser. Save a copy to keep it under Yours.') : null;
}
function open_now() {
  if (!song || visit) return null;
  const act = songAction;
  return el('div.now_', {}, el('span', {}, el('b', {}, song.title), el('span.q.s', {}, `${keyWords(makeKey(song.key.tonic, song.key.scale))} · ${state.tempo}`)), el('span.w', {}, song.over ? act('keepit', ...over.keeping()) : act('fav', isFav() ? 'In favorites' : 'Favorite', () => { keep({ favs: isFav() ? store.favs.filter(x => x !== song.id) : [...(store.favs || []), song.id] }); panel(); }), song.over ? null : ownSong() ? act('rename', 'Rename', () => rename()) : act('copy', 'Save a copy', () => copyOf(whole(), song.title + (song.drafted ? '' : ' copy')), 'Keep a separate copy in this browser under Songs → Yours'), exportButton('wav'), exportButton('midi'), ownSong() ? act('del', ui.sure === song.id ? 'Really delete it' : 'Delete', () => { if (ui.sure !== song.id) { ui.sure = song.id; return panel(); } const id = song.id.slice(3); keep({ mine: store.mine.filter(x => x.id !== id) }); ui.sure = null; openSong(list[0]); draw(); }) : null));
}
// A song of the player's own lives on this page, in the form the app saves its songs in, so that moving it across later is a copy.
function copyOf(form, title) { return withBand(() => { const id = Date.now().toString(36), f = { ...structuredClone(form), title }; delete f.id; const done = keep({ mine: [{ id, form: f, at: Date.now() }, ...(store.mine || [])] }); navigator.storage?.persist?.().catch(() => {}); const at = state.pos || 0; openSong(mineOf().find(x => x.id === 'me:' + id), { at: 0 }); if (at) change({ pos: Math.min(at, song.events.length - 1) }); draw(); fill($('caption'), type(done ? `Kept as “${title}”. Saved in this browser under Songs → Yours.` : `“${title}” is open, but the browser would not save it. Press Not saved, below, to keep it in a file.`)); clearTimeout(say.t); say.t = setTimeout(words, done ? 4200 : 12000); return done; }); }
function rename() { const n = $('panel').querySelector('.now_ b'), i = el('input.find.name_', { value: song.title, 'aria-label': 'Name' }), done = ok => { if (i.done) return; i.done = true; const v = i.value.trim(); if (ok && v) { const id = song.id.slice(3); keep({ mine: store.mine.map(x => x.id === id ? { ...x, form: { ...x.form, title: v } } : x) }); song.title = v; song.form = { ...song.form, title: v }; song.raw = { ...song.raw, title: v }; bars(); } panel(); }; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); }); i.addEventListener('blur', () => done(true)); n.replaceWith(i); i.focus(); i.select(); }
// Typing a song: names or numerals, one line for each section.
function writer() {
  const w = ui.draft ??= { text: '', tempo: 92, style: 'pop', meter: '4/4', title: '' }; if (!band.ready()) { if (!band.reason()) band.open().then(() => { if (ui.panel?.id === 'songs') panel(); }); return el('p.q', {}, band.reason() ? 'The band could not be loaded here. ' + band.reason() : 'Fetching the players…'); }
  const tonic = show(parse(state.tonic)), out = el('div.read_'), area = el('textarea.find', { rows: 5, 'aria-label': 'Chords', spellcheck: 'false', placeholder: 'Verse: G  D/F#  Em7  C\nChorus: C  D  G,Em  D' }), start_ = el('button.chip', { 'data-k': 'begin', on: () => { const r = write.typed(area.value, tonic); if (r.bad.length || !r.sections.length) return area.focus(); const form = band.loop({ title: name.value.trim() || 'Untitled', tonic, scale: state.scale, bars: ['I'], style: w.style, tempo: w.tempo, meter: w.meter }); form.sections = r.sections.map(s => ({ ...form.sections[0], ...s })); copyOf(form, form.title).then(ok => { if (ok) ui.draft = null; }); open(null); } }, 'Hand it to the band'), name = el('input.find', { placeholder: 'Its name', value: w.title, 'aria-label': 'Name' });
  const styles = band.styles(), groups = [...new Set(styles.map(s => s.group))], pick_ = el('select.find', { 'aria-label': 'Style' }, groups.map(g => el('optgroup', { label: g || 'Other' }, styles.filter(s => s.group === g).map(s => el('option', { value: s.id, selected: s.id === w.style }, s.name))))), meters = el('select.find', { 'aria-label': 'Time' }), fillMeters = () => { const m = styles.find(s => s.id === w.style)?.meters || ['4/4']; if (!m.includes(w.meter)) w.meter = m[0]; fill(meters, m.map(x => el('option', { value: x, selected: x === w.meter }, x))); }; fillMeters(); area.value = w.text;
  const tell = () => { w.text = area.value; w.title = name.value; const r = write.typed(area.value, tonic); fill(out, r.sections.map(s => el('p', {}, el('span.q', {}, s.name + ' '), s.chords.map(b => b.map(c => songs.chord(songs.numeral(c), tonic)?.name ?? '?').join(' ')).join('  '))), r.bad.length ? el('p', {}, `Not read yet: ${r.bad.join(', ')}`) : null); }; for (const x of [area, name]) { x.addEventListener('input', tell); x.addEventListener('keydown', e => e.stopPropagation()); } pick_.addEventListener('change', () => { w.style = pick_.value; w.tempo = { ...w }.tempo; fillMeters(); }); meters.addEventListener('change', () => { w.meter = meters.value; }); tell();
  return el('div.writer', {}, songLocation(true), el('p.q', {}, `Chord names or numerals, in ${keyWords(makeKey(state.tonic, state.scale))}. One word is one bar, a comma puts two chords in a bar, and each line is a section.`), area, out, el('div.grid3', {}, name, pick_, meters), el('div.chips', {}, start_, song ? el('button.pick', { 'data-k': 'fromopen', title: 'Start from the chords of the song that is open', on: () => { area.value = songs.bars(whole()).map((b, i) => `${song.sections[i].name}: ${b.map(x => x.map(c => write.spelt(c, song.key.tonic)).join(',')).join('  ')}`).join('\n'); name.value = song.title + ' again'; w.style = whole().style; w.tempo = state.tempo; tell(); panel(); } }, `Start from ${song.title}`) : null));
}
// What can be done to the bar, its section and the song, in a line each under the chord choices.
function builder() {
  if (song.over) return over.builder(); const e = song.events[ui.edit], f = whole(), sec = f.sections[e.section], n = song.sections.length, do_ = (k, name, form, go) => el('button.pick', { 'data-k': k, on: () => shape_(form(), go) }, name), parts = song.sections[e.section].bars[e.bar].length; if (ui.naming) { const i = el('input.find.name_', { value: sec.name, 'aria-label': 'Name of this section' }), done = ok => { if (!ui.naming) return; ui.naming = false; if (ok && i.value.trim() && i.value.trim() !== sec.name) shape_(write.nameSection(f, e.section, i.value)); else draw(); }; i.addEventListener('keydown', k => { k.stopPropagation(); if (k.key === 'Enter') done(true); if (k.key === 'Escape') done(false); }); i.addEventListener('blur', () => done(true)); setTimeout(() => { i.focus(); i.select(); }); return [el('div.kin', {}, el('span.q.s', {}, 'This section'), el('div', {}, i))]; }
  return [el('div.kin', {}, el('span.q.s', {}, 'This bar'), el('div', {}, do_('addbar', 'Add one after', () => write.addBar(f, e.section, e.bar), [e.section, e.bar + 1, 0]), parts < 4 ? do_('split', 'Split it', () => write.split(f, e.section, e.bar)) : null, parts > 1 ? do_('join', 'One chord', () => write.join(f, e.section, e.bar), [e.section, e.bar, 0]) : null, song.sections[e.section].bars.length > 1 ? do_('nobar', 'Take it out', () => write.removeBar(f, e.section, e.bar), [e.section, Math.max(0, e.bar - 1), 0]) : null)),
    el('div.kin', {}, el('span.q.s', {}, 'This section'), el('div', {}, do_('again', 'Copy it', () => write.copySection(f, e.section), [e.section + 1, 0, 0]), do_('newsec', 'New one after', () => write.newSection(f, e.section), [e.section + 1, 0, 0]), e.section > 0 ? do_('early', 'Earlier', () => write.moveSection(f, e.section, -1), [e.section - 1, 0, 0]) : null, e.section < n - 1 ? do_('later', 'Later', () => write.moveSection(f, e.section, 1), [e.section + 1, 0, 0]) : null, el('button.pick', { 'data-k': 'namesec', on: () => { ui.naming = true; draw(); } }, 'Rename'), n > 1 ? do_('nosec', 'Take it out', () => write.removeSection(f, e.section), [Math.max(0, e.section - 1), 0, 0]) : null)),
    el('div.kin', {}, el('span.q.s', {}, 'The song'), el('div', {}, styleOf(f)))];
}
// Another style brings its own players and keeps every chord.
function styleOf(f) { if (over.isNew()) return over.styleRow(); const all = band.styles().filter(s => s.meters.includes(f.meter || '4/4')), groups = [...new Set(all.map(s => s.group))], pick_ = el('select.style_', { 'aria-label': 'Style', 'data-k': 'style' }, groups.map(g => el('optgroup', { label: g || 'Other' }, all.filter(s => s.group === g).map(s => el('option', { value: s.id, selected: s.id === f.style }, s.name))))); pick_.addEventListener('keydown', e => e.stopPropagation()); pick_.addEventListener('change', () => shape_(write.restyle(f, pick_.value, band.players(pick_.value), band.players(f.style)))); return el('label.pick', {}, el('span.q', {}, 'Style '), pick_); }
function shape_(form, go) { const e = song.events[ui.edit], on = band.playing(); remember(state); adopt(form); const [s, b, i] = go ?? [e.section, e.bar, 0], k = Math.max(0, song.at(s, b, i)); ui.edit = k; ui.section = s; if (on) { if (!over.isNew()) band.play(whole(), { section: s, bar: b, seg: i, only: song.only, tempo: state.tempo }); draw(); } else change({ pos: k }, 'back'); }

// ---- The library's other shelves ----
const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], held = symbol => { const k = [symbol, state.inst, state.tuning, state.capo].join(); held.m ??= new Map(); if (!held.m.has(k)) held.m.set(k, model.scene(model.clean({ inst: state.inst, tuning: state.tuning, capo: state.capo, tab: 'chords', view: 'book', symbol, labels: 'notes' })).notes.filter(n => n.solid && !n.dim)); return held.m.get(k); };
function chordShelf() {
  const root_ = ui.root_ ?? ROOTS.find(r => { const p = parse(r); return mod([0, 2, 4, 5, 7, 9, 11][p.letter] + p.acc, 12) === makeKey(state.tonic, state.scale).tpc; }) ?? 'C', pic = sym => { const c = book.read(sym), n = c && held(sym); return n?.length ? el('button.pic', { 'data-k': 'ch' + sym, title: 'Every way to hold it', on: () => openChord(sym) }, chart(null, n, sym), el('span', {}, c.name, (g => g.nut ? null : el('span.q', {}, ` fret ${g.from}`))(G_.of(n, sym)))) : null; }, box = el('div');
  const show_ = q => { const c = q.trim() && book.read(q.trim().replace('♯', '#').replace('♭', 'b')); if (c) return fill(box, el('div.charts', {}, pic(book.symbolOf(c).replace(/s(?!us)/g, '#')))); fill(box, el('h3', {}, `The chords of ${keyWords(makeKey(state.tonic, state.scale))}`), el('div.charts', {}, chordsOf(makeKey(state.tonic, state.scale), state.sevenths).map(x => pic(symbolIn(x)))), el('div.pills', { style: 'margin-top:1.6em' }, ROOTS.map(r => el('button.pick', { 'data-k': 'r' + r, 'aria-pressed': String(r === root_), on: () => { ui.root_ = r; panel(); } }, show(parse(r))))), [['Everyday', ['', 'm', '7', 'm7', 'maj7', 'sus4', 'sus2', 'add9', '5']], ['With more color', ['6', 'm6', '9', 'm9', 'maj9', '7sus4', '7#9', '13', 'm11']], ['Tense', ['dim', 'dim7', 'm7b5', 'aug', '7b9', '7#5', '7b5']]].map(([n, l]) => [el('h3', {}, n), el('div.charts', {}, l.map(x => pic(root_ + x)))])); }; show_(''); return [findBox('Any chord: Am7, F#m7b5, D/F#', '', show_), box];
}
function wordShelf() { if (!words_) return [el('p.q', {}, 'Fetching the words…')]; const box = el('div'), show_ = q => { const w = q.toLowerCase().trim(), all = Object.entries(words_.t); fill(box, el('div.shelves', {}, words_.topics.map(([id, n]) => { const l = all.filter(([, x]) => x.c === id && (!w || x.n.toLowerCase().includes(w) || w.length > 3 && plainOf(x.s).toLowerCase().includes(w))).sort((a, b) => a[1].n.localeCompare(b[1].n)); return l.length ? el('section' + (l.length > 9 ? '.long' : ''), {}, el('h3', {}, n), el('ul.list', {}, l.map(([k, x]) => row(x.n, '', () => open({ id: 'word', w: k }))))) : null; }))); }; show_(''); return [findBox('Search 320 words', '', show_), box]; }

// ---- One card a day ----  The old app's deck of facts and history: one lies at the foot of Find until tomorrow, or until another is asked for.
let facts = null; function factCard() {
  if (!facts?.length) return null; const day = new Date().toDateString(), mine = facts.filter(f => !f.tags || !f.tags.some(t => ['guitar', 'bass', 'ukulele', 'banjo'].includes(t)) || f.tags.includes(state.inst.replace(/\d/, ''))), deal = () => { const seen = store.fact?.seen || [], left = mine.filter(f => !seen.includes(f.id)), from = left.length ? left : mine, f = from[Math.floor(Math.random() * from.length)]; keep({ fact: { day, id: f.id, seen: [f.id, ...(left.length ? seen : [])].slice(0, 200) } }); return f; }, f = store.fact?.day === day && mine.find(f => f.id === store.fact.id) || deal();
  return el('div.fact', {}, el('p', {}, f.t), el('div.chips', {}, f.go ? el('button.pick', { 'data-k': 'factgo', on: () => goTo(f.go[1], { title: 'today’s card' }) }, f.go[0]) : null, el('button.pick', { 'data-k': 'another', on: () => { keep({ fact: { ...store.fact, day: '' } }); panel(); } }, 'Another')));
}

// ---- Pins, and the player's own work ----  Kept under this page's own name. A copy is one file, and bringing one back adds to what is here.
const pinOf = p => p.id === 'reading' ? { k: 'reading', id: p.r.id, name: p.r.title } : p.id === 'chord' ? { k: 'chord', id: p.symbol, name: book.read(p.symbol).name } : p.id === 'word' && words_?.t[p.w] ? { k: 'word', id: p.w, name: words_.t[p.w].n } : null, pinned = p => (store.pins || []).some(x => x.k === p.k && x.id === p.id), setPin = p => keep({ pins: pinned(p) ? store.pins.filter(x => x.k !== p.k || x.id !== p.id) : [...(store.pins || []), p] });
const pins = () => (store.pins || []).map(p => ({ name: p.name, term: p.k === 'word' ? p.id : null, act: () => p.k === 'reading' ? open({ id: 'reading', r: library?.readings.find(x => x.id === p.id) ?? { id: p.id, title: p.name, summary: '' } }) : p.k === 'chord' ? openChord(p.id) : p.k === 'word' ? open({ id: 'word', w: p.id }) : p.k === 'song' ? (openSong([...list, ...mineOf()].find(x => x.id === p.id) ?? list[0]), open(null)) : startDrill(p.id) }));
function keepRaw() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([localStorage.getItem('interval-stage') ?? ''], { type: 'text/plain' })); a.download = 'interval-unreadable-saves.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('A copy of the damaged saves is in the file. The originals have not been touched.'); }
function backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ what: 'Interval, the new page', at: new Date().toISOString(), data: store }, null, 1)], { type: 'application/json' })); a.download = `interval-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const worn = () => { ui.count = store.count ?? false; ui.around = store.around ?? 'faint'; ui.ahead = store.ahead ?? 'fade'; ui.way = store.way ?? 'neck'; if (store.desk && !ex && !lent) change(store.desk, 'back'); over.order(); draw(); paint(); };      // settings that came back in a file, put to use
function restore() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json'; i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()).data; if (!d || typeof d !== 'object') throw 0; const b = bring(store, d), done = keep(b.part); worn(); panel(); fill($('caption'), type(!done ? 'It is open in this window, but the browser would not save it. Keep the file.' : `Brought back. ${b.added ? `${b.added === 1 ? 'One song or track was' : b.added + ' songs and tracks were'} added to what was here` : 'Everything in it was here already'}, and your settings are the file’s.${b.bad ? ` ${b.bad === 1 ? 'One thing in it' : b.bad + ' things in it'} could not be read and stayed behind.` : ''}`)); } catch { fill($('caption'), 'That file is not one of Interval’s copies.'); } }; i.click(); }
const vocab = () => { const k = [list.length, library?.readings.length, catalogue?.progressions.length, words_ && 1].join(); if (vocab.k !== k) { vocab.k = k; vocab.v = finder.vocabulary([...IDEAS.map(x => finder.textOf(x, words_)), ...menu.ITEMS.flatMap(i => [i.name, i.as, i.words]), ...TOOLS.flatMap(x => [x[1], x[2]]), ...list.flatMap(x => [x.title, x.words_]), ...(library?.readings || []).flatMap(r => [r.title, r.summary || '']), ...drills.list.map(x => x.name), ...(catalogue?.progressions || []).flatMap(p => [p.name, p.mood || '', ...p.genres]), ...(words_ ? Object.values(words_.t).map(x => x.n) : []), ...SCALES.map(s => s.name), 'volume capo tuning night left handed strings metronome']); } return vocab.v; };
// A search that finds nothing tries again with the word that was most likely meant, and says so.
function search(q) { const out = look_(q); if (out.length > 1 || !q.trim()) return out; const again = finder.meant(q, vocab()); if (!again) return out; const more = look_(again); return more.length ? Object.assign([...out, ...more.filter(x => !out.some(y => x.name === y.name && x.kind === y.kind))].slice(0, 14), { meant: again }) : out; }
function look_(q) {
  const t = q.trim(), w = t.toLowerCase().split(/\s+/).filter(Boolean), out = [], add = (name, kind, act, score, term) => out.push({ name, kind, act, score, term }); if (!w.length) { const lately = (store.recent || []).filter(id => id !== song?.id).map(id => [...list, ...mineOf()].find(x => x.id === id)).filter(Boolean).slice(0, 3).map(x => ({ name: x.title, kind: 'Played lately', act: () => { openSong(x); open(null); } })), read_ = (store.read || []).slice(0, 2).map(id => library?.readings.find(r => r.id === id)).filter(Boolean).map(r => ({ name: r.title, kind: 'Read lately', act: () => open({ id: 'reading', r }) })), did = (store.met || []).slice(0, 2).map(id => id === 'light' ? { name: 'Follow the light', kind: 'Practiced lately', act: () => startCourse({}) } : (x => x && { name: x.name, kind: 'Practiced lately', act: () => startDrill(id) })(drills.list.find(x => x.id === id))).filter(Boolean); return [...lately, ...read_, ...did, ...TOOLS.map(([id, n]) => ({ name: n, kind: 'Tool', act: () => openTool(id) }))]; }
  const K = finder.aKey(t); if (K) add(`${show(parse(K.tonic))} ${scaleWords(K.scale)}`, K.chords ? 'Its chords, under the neck' : 'Key, on the neck', () => { open(null); lend('Find', st => K.chords ? { ...st, ...K, chords: undefined, over: null, symbol: null, deg: 0 } : menu.choose({ ...st, tonic: K.tonic, scale: K.scale }, menu.ITEMS[0]), 'key'); }, 92);
  const N = finder.numerals(t); if (N) for (const p of catalogue?.progressions || []) { const s = finder.like(N, p.roman); if (s) add(p.name, `Progression · ${p.roman.length > 22 ? p.roman.slice(0, 20) + '…' : p.roman}`, () => { openLoop(p); open(null); }, 78 + s * 10 - p.roman.length / 10); }
  if (/picture|print|image|export|share/.test(t.toLowerCase())) { add('Save the neck as a picture', 'Tools', savePicture, 82); add('Print the neck', 'Tools', printPicture, 81); }
  // Chords one after another are a question about what moves. They open as they were typed, whatever key the page is in.
    const run = t.replace(/[?!.]+$/, '').trim().split(/\s*(?:→|->|–|,|\bto\b)\s*|\s+/i).filter(Boolean).map(c => c[0].toUpperCase() + c.slice(1)); if (run.length > 1 && run.length < 9 && run.every(c => /^[A-G]/.test(c) && chordAt(c)?.tones?.length)) add(run.length === 2 ? `${chordAt(run[0]).name} to ${chordAt(run[1]).name}` : run.map(c => chordAt(c).name).join('  '), 'Picture', () => withBand(() => showIdea('moves', { chords: run, tonic: state.tonic, scale: state.scale, seen: run.length > 2 })), 99);
    const Q = finder.question(t); for (const [i, id] of finder.answers(Q.asked, state.inst).entries()) { const r = library?.readings.find(x => x.id === id); if (r) add(r.title, 'Lesson', () => open({ id: 'reading', r, at: id === 'E08' ? 'tonic-predominant-dominant' : undefined }), 97 - i); } if (Q.need.length) w.splice(0, w.length, ...Q.need);
  const other = finder.ALIAS[t.toLowerCase()]; if (other) other === 'light' ? add('Follow the light', 'Exercise', () => startCourse({}), 80) : add(TOOLS.find(x => x[0] === other)[1], 'Tool', () => openTool(other), other === 'tuner' || t.toLowerCase() === 'fifths' ? 108 : 80);
  for (const g of menu.settings(state)) for (const c of g.items) if (w.every(x => (c.name + ' ' + g.name + (c.id === 'night' ? ' night day dark light mode' : c.id === 'hand' ? ' left handed right' : '')).toLowerCase().includes(x))) add(c.name, 'Setting', () => open({ id: 'settings' }), 56);
  const km = /^([a-g])(#|b|♯|♭| sharp| flat)?\s*(.*)$/i.exec(t), sp = km && km[1].toUpperCase() + ({ '#': '#', '♯': '#', ' sharp': '#', b: 'b', '♭': 'b', ' flat': 'b' }[(km[2] || '').toLowerCase()] ?? ''); if (km) { const c = book.read(sp + km[3].replace(/^\s*(major|maj)$/i, '').replace(/^\s*(minor|min)$/i, 'm').replace(/\s+/g, '')); if (c) add(c.name, 'Chord', () => { const s = book.symbolOf(c).replace(/s(?!us)/g, '#'); openChord(s); }, 100); }
  const hit = (s, base) => { const l = s.toLowerCase(), said = w.every(x => l.includes(x)); return said || w.every(x => l.includes(x) || finder.alike(x).some(y => (' ' + l).includes(' ' + y))) ? base + (said && l.startsWith(w[0]) ? 20 : 0) + (said ? 0 : -6) - l.length / 100 : 0; }; out.push(...over.find(t)); for (const i of menu.ITEMS) { const s = hit(i.name + ' ' + i.words, 60); if (s && !menu.closed(state, i)) add(i.name, 'On the neck', () => { view(i); open(null); }, s); } for (const [id, n, d] of TOOLS) { const s = t.toLowerCase() === n.toLowerCase() ? 108 : hit(n + ' ' + d, 62); if (s) add(n, 'Tool', () => openTool(id), s); }
  const shownTerms = new Set();
  for (const { x, score, tool, term } of finder.pictures(t, hit, [...IDEAS, ...CHANGES], words_, x => [shelfLine(x, state.tonic), shelfQuestion(x, state.tonic)])) {
    const row = term && shelves()?.forWord(term);
    const direct = row?.picture === x;
    if (direct) shownTerms.add(term);
    const act = () => direct && !(tool && (song?.over || band.playing())) ? walk(row, term) : tool ? openTool(tool) : seeOne(x);
    add(x.name, tool ? 'Tool' : x.subject === 'Rhythm' ? 'Rhythm' : 'Picture', act, score, direct ? term : null);
  }
  for (const x of [...list, ...over.list(), ...mineOf()]) { const s = hit(x.title, 50) || hit(x.words_, 30); if (s) add(x.title, x.over ? 'Over a scale' : `Song · ${x.genreGroup}`, () => { openSong(x); open(null); }, s); } for (const r of library?.readings || []) { const s = finder.title(t, r.title) || hit(r.title, 48) || hit(r.summary, 24); if (s) add(r.title, r.kind === 'reference' ? 'Look-up' : 'Lesson', () => open({ id: 'reading', r }), s); } if (hit('Follow the light CAGED shapes up the neck practice', 55)) add('Follow the light', 'Exercise', () => startCourse({}), 58); for (const x of drills.list) { const s = hit(x.name, 54) || hit(x.name + ' ' + x.line + ' ' + x.keep, 34); if (s) add(x.name, 'Exercise', () => startDrill(x.id), s); } for (const p of catalogue?.progressions || []) { const s = hit(p.name, 46) || hit([p.name, p.mood, ...p.genres, ...(p.aka || [])].join(' '), 26) || (t === p.roman ? 95 : 0); if (s) add(p.name, `Progression · ${p.roman.length > 22 ? p.roman.slice(0, 20) + '…' : p.roman}`, () => { openLoop(p); open(null); }, s); } if (words_) for (const [id, x] of Object.entries(words_.t)) { const s = finder.word(t, hit, id, words_); if (s && !shownTerms.has(id)) add(x.n, 'Word', () => open({ id: 'word', w: id }), s, id); } const once_ = new Set(); return out.sort((a, b) => b.score - a.score).filter(x => { const k = x.name + '|' + x.kind; return !once_.has(k) && once_.add(k); }).slice(0, 14);
}

// ---- Time, and the player's own guitar ----
let taps = []; const tap = () => { const t = performance.now(); taps = [...taps.filter(x => t - x < 2500), t]; if (taps.length > 2) change({ tempo: clamp(Math.round(60000 * (taps.length - 1) / (t - taps[0])), 40, 240) }); };
// The click keeps the band's time while the band plays, and its own otherwise.
click.m = store.metro?.on && store.metro.on.length === store.metro.beats ? store.metro : { beats: 4, on: [2, 1, 1, 1], split: 1, rest: 0 };
function click(on) {
  click.on = on; clearInterval(click.t); click.bar = null; if (on) { open_(); const c = sound.context(), buf = click.b ??= (() => { const b = c.createBuffer(1, c.sampleRate * .03, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.sin(i / c.sampleRate * 2 * Math.PI * 1900) * Math.exp(-i / c.sampleRate * 220); return b; })(); let next = c.currentTime + .1, n = 0, sent = 0; const shown_ = [];
    const tick = (t, v, rate = 1) => { const o = c.createBufferSource(), g = c.createGain(); g.gain.value = v; o.buffer = buf; o.playbackRate.value = rate; o.connect(g).connect(sound.desk() ?? c.destination); if (!muted) o.start(t); click.last = t; }, away = (bar, beat) => { const r = click.m.rest; return r === 1 ? bar % 2 === 1 : r === 2 ? bar % 4 > 1 : r === 3 ? bar > 0 && (Math.sin(bar * 91.7 + beat * 47.3 + click.seed) * 43758.5 % 1 + 1) % 1 < .25 : false; }; click.seed = Math.random() * 9; let theirBeat = -1, theirBar = -1;
    click.t = setInterval(() => { const m = click.m, off = m.gone === 'off', theirs = band.beats(.15); if (theirs) { for (const b of theirs) if (b.t > sent + .02) { sent = b.t; if (b.first) { theirBar++; theirBeat = 0; } else theirBeat++; if (away(Math.max(0, theirBar), theirBeat)) continue; const v = m.beats === song?.beats ? m.on[theirBeat] ?? 1 : b.first ? 2 : 1, spb = 60 / state.tempo * (song?.pulse ?? 1); if (off) tick(b.t + spb / 2, .26); else if (v) tick(b.t, v === 2 ? .32 : .2, v === 2 ? 1.25 : 1); } next = c.currentTime + .1; n = 0; return; } theirBar = theirBeat = -1; if (band.playing() || band.busy()) return;
      while (next < c.currentTime + .15) { const beat = Math.floor(n / m.split) % m.beats, sub = n % m.split, bar = Math.floor(n / m.split / m.beats), v = off ? 0 : m.on[beat]; if (!beat && !sub && bar) setTimeout(climb); if (!away(bar, beat)) { if (!sub && v) tick(next, v === 2 ? .34 : .19, v === 2 ? 1.25 : 1); else if (sub && (off || v || m.on.every(Boolean))) tick(next, off ? sub * 2 === m.split || m.split === 3 && sub === 2 ? .26 : 0 : .07, off ? 1 : .8); } if (!sub) shown_.push([next, beat, away(bar, beat)]); next += 60 / state.tempo * (song?.pulse ?? 1) / m.split; n++; }
      const now = sound.heard(); while (shown_.length && shown_[0][0] <= now) { const [t, beat, gone] = shown_.shift(); click.bar = { t, beat, gone }; } }, 25); climb.bars = 0; }
  bars(); if (ui.panel?.id === 'metronome') panel();
}
// Where the click is in its bar, in beats, whether it keeps time by itself or on the band's own beat.
const clickAt = () => { if (!click.on) return null; const g = band.grid?.(); if (g) return ((g.beat - g.count) % click.m.beats + click.m.beats) % click.m.beats; const b = click.bar; return b && b.beat + clamp((sound.heard() - b.t) / (60 / state.tempo * (song?.pulse ?? 1)), 0, .999); };
// The metronome's settings as a score: what it plays is what the picture shows.
const clickDoc = () => { const m = click.m, G = IntervalGroove, off = m.gone === 'off', hits = []; for (let b = 0; b < m.beats; b++) for (let k = 0; k < m.split; k++) { const on = k ? off ? (k * 2 === m.split || m.split === 3 && k === 2) : m.on[b] || m.on.every(Boolean) : !off && m.on[b]; if (on) hits.push({ at: G.formatAt(G.F(b * m.split + k, m.split), m.beats), v: k ? off ? .7 : .3 : m.on[b] === 2 ? .95 : .7, marks: k ? off ? [] : ['ghost'] : m.on[b] === 2 ? ['accent'] : [] }); } return { v: 1, name: 'Metronome', meter: { ...G.meterOf(`${m.beats}/${song?.pulse === .5 ? 8 : 4}`), beats: m.beats, groups: null, sub: 0 }, bars: 1, tempo: state.tempo, feel: null, lanes: [{ voice: 'click', div: m.split, hits }], rules: [], src: null }; };
function clickRail(turn) { const m = rhythmBar(clickDoc(), { night, wide: 470, press: q => { if (Number.isInteger(q.beat)) turn(q.beat); } }), go = () => { if (!m.n.isConnected) return; const b = clickAt(); m.frame(b == null ? null : { beat: b }); requestAnimationFrame(go); }; requestAnimationFrame(go); return m.n; }
const strumOver = (o = {}, restore) => { const d = clickDoc(), was = store.rhythm; click(false); showIdea('r:mine', { ...o, doc: was && was.meter?.beats === d.meter.beats ? { ...was, tempo: state.tempo } : { ...d, name: 'Your rhythm', lanes: [{ voice: 'strum', div: Math.max(2, click.m.split), hits: [] }, ...d.lanes] }, tool: 'Toggle' }, undefined, restore); };
// A note the band's guitarist plays where nothing is printed says its name while it rings. More than three at once is a chord, and the chord is already named.
let named = 0; const names = new Map(); function sayNotes() {
  const now = performance.now(); if (now - named < 50) return; named = now; if (!band.playing() || ex || !player) { if (names.size) { names.clear(); player?.name([]); } return; } const key = songKey(song), hot = band.strings(model.instrument(state)).filter(x => !player.written(x.s, x.f) && sound.light(x.a, x.t) > (names.has(keyOf(x.s, x.f)) ? .08 : .2)); for (const [k, n] of names) if (!hot.some(x => keyOf(x.s, x.f) === k) && now - n.at > 280) names.delete(k); if (hot.length < 4) for (const x of hot) if (!names.has(keyOf(x.s, x.f))) names.set(keyOf(x.s, x.f), { s: x.s, f: x.f, text: nameIn(key, x), at: now }); player.name([...names.values()].slice(-3));
}
const nameIn = (key, x) => { const pc = mod(model.instrument(state).midi[x.s] + x.f, 12), o = state.pos != null && song.events[state.pos] ? fitOf(state.pos) : null; return o?.fit?.notes.find(n => n.pc === pc)?.name ?? nameOf(key, pc); };
const glow = new Map(), own = new Float32Array(512); let best = .004, tick = 0; const loud = into => { const now = performance.now(), dt = Math.min(60, now - tick); tick = now; sayNotes(); let n = sound.levels(into); if (ex?.handLevels) return ex.handLevels(into); n += band.playing() ? band.levels(into, model.instrument(state)) : 0; for (const [k, g] of glow) { g.v += (g.to - g.v) * (1 - Math.exp(-dt / (g.to > g.v ? 14 : 60))); if (!g.to && g.v < .01) glow.delete(k); else { into[k] = Math.max(into[k], g.v); n++; } } if (ex?.echo) ex.echo(into); G_.light(into); return n; };
async function hark(aim) { if (globalThis.STAGE_HOSTED) { fill($('caption'), 'This copy lives on a web page that isn’t allowed a microphone. The one on your PC is.'); clearTimeout(say.t); say.t = setTimeout(words, 6000); return; } const was = ear; if (ear) { ear.stop?.(); ear = null; glow.clear(); player.follow(null); if (was.aim_ === aim) { bars(); if (ui.panel?.id === 'tuner') panel(); return; } } const mine = ear = { aim_: aim }; bars(); const { listen } = await import('./listen.js'), e = await listen({ inst: model.instrument(state), aim, notes: () => scene.notes, key: () => makeKey(state.tonic, state.scale).degrees.map(d => d.pc), name: m => nameOf(makeKey(state.tonic, state.scale), m), busy: () => sound.levels(own) > 0 && own.some(v => v > .41), heard: h => { if (ear !== mine && ear !== e) return; for (const [k, g] of glow) if (!h?.on.some(p => p.key === k)) g.to = 0; if (h) best = Math.max(h.level, .0015, best * .9995); for (const p of h?.on || []) { const g = glow.get(p.key) || { v: 0 }; g.to = sound.light(Math.min(1, h.level / best)); glow.set(p.key, g); } player.follow(h && { on: h.on, others: [], name: h.string?.name }); if (h) ear.last = h; if (ui.panel?.id === 'tuner') tools.reading(h); face.wake(); }, input: store.input || {}, a4: store.a4 || 440, put: w => { heardOn = { ...w }; if (ui.panel?.id === 'tuner') tools.input(); if (ui.panel?.id === 'settings') panel(); }, stop: w => { if (ear === mine || ear === e) ear = null; if (w) { fill($('caption'), type(w)); say(w); } bars(); if (ui.panel?.id === 'tuner') panel(); } }); if (ear !== mine) return e.stop(); if (e.on) { e.aim_ = aim; ear = e; } bars(); if (ui.panel?.id === 'tuner') panel(); }

// ---- To take away ----  The neck as it stands, on white paper by day light, with its words, its marks explained and the chords under it. One file, or the printer.
async function sheetPicture(wide = 2600) {
  const c = document.createElement('canvas'); c.style.cssText = `position:fixed;left:-9999px;top:0;width:${wide / devicePixelRatio}px;height:${wide * .238 / devicePixelRatio}px`; document.body.append(c); const b = flat(c); b.inset({ l: 10, r: 10, t: 6, b: 6 }, true); b.start(); b.set({ ...state, night: false }, { ...scene, frets: { ...scene.frets, from: M.from, to: M.to } }, { view: true }); await new Promise(k => { let n = 0; const go = () => ++n > 3 ? k() : requestAnimationFrame(go); go(); }); const neck = document.createElement('canvas'); neck.width = c.width; neck.height = c.height; const n2 = neck.getContext('2d'); n2.drawImage(c, 0, 0); b.end(); c.remove(); const im = n2.getImageData(0, 0, neck.width, neck.height), d = im.data, [r0, g0, b0] = [d[8], d[9], d[10]], up = [r0, g0, b0].map(v => Uint8ClampedArray.from({ length: 256 }, (_, i) => i * 252 / v)); for (let i = 0; i < d.length; i += 4) { const a = d[i], b_ = d[i + 1], c_ = d[i + 2], hi = Math.max(a, b_, c_), lo = Math.min(a, b_, c_); if (hi - lo > hi * .22 || lo > b0 + 14 && hi > r0 + 14) continue; d[i] = up[0][a]; d[i + 1] = up[1][b_]; d[i + 2] = up[2][c_]; } n2.putImageData(im, 0, 0); return neck;      // the paper comes out white, and the marks keep their colors
}
async function sheetPage() {
  const neck = await sheetPicture(), W_ = neck.width, k = W_ / 2600, L = 70 * k, page = document.createElement('canvas'), g = page.getContext('2d'), px = neck.getContext('2d').getImageData(2, 2, 1, 1).data, paper_ = `rgb(${px[0]},${px[1]},${px[2]})`, legend_ = [...(legend()?.children ?? [])].filter(n => !/coming next/.test(n.textContent)), bars_ = song && ui.strip === 'song' && !ex ? song.sections[ui.section].bars.map(b => b.map(x => x.name).join('  ')) : [], cols = Math.min(8, Math.max(4, bars_.length)), rows = Math.ceil(bars_.length / cols), H_ = 230 * k + neck.height + 110 * k + (bars_.length ? 90 * k + rows * 96 * k : 0) + 40 * k; page.width = W_; page.height = H_; g.fillStyle = paper_; g.fillRect(0, 0, W_, H_); g.fillStyle = '#25201c'; g.textBaseline = 'alphabetic';
  const line = (t, x, y, size, weight = 450, face = 'FaceSans', max) => { g.font = `${weight} ${size * k}px ${face}, FaceAcc, sans-serif`; g.fillText(t, x, y, max); return g.measureText(t).width; }; line(scene.title, L, 92 * k, 58, 500, 'FaceNews', W_ - L * 2); let words__ = String(scene.caption).split(' '), y = 146 * k, row_ = ''; g.font = `450 ${30 * k}px FaceSans, FaceAcc`; for (const w of words__) { if (g.measureText(row_ + ' ' + w).width > W_ - L * 2) { line(row_, L, y, 30); y += 40 * k; row_ = w; } else row_ = row_ ? row_ + ' ' + w : w; } line(row_, L, y, 30); g.drawImage(neck, 0, 205 * k); let x = L, y1 = 205 * k + neck.height + 60 * k;
  for (const n of legend_) { const p = n.querySelector('path'), dot = n.querySelector('circle'); g.save(); g.translate(x + 14 * k, y1 - 10 * k); g.scale(3.4 * k, 3.4 * k); if (p) { g.fillStyle = p.getAttribute('fill'); g.fill(new Path2D(p.getAttribute('d'))); g.strokeStyle = '#0005'; g.lineWidth = .25; g.stroke(new Path2D(p.getAttribute('d'))); } else if (dot) { g.fillStyle = '#5b5249'; g.beginPath(); g.arc(0, 0, 1.7, 0, 7); g.fill(); } g.restore(); x += 38 * k + line(n.textContent, x + 38 * k, y1, 27) + 46 * k; }
  if (bars_.length) { const y2 = y1 + 84 * k, w = (W_ - L * 2) / cols; line(`${song.title}, ${song.sections[ui.section].name}`, L, y2, 30, 600); bars_.forEach((b, i) => { const bx = L + i % cols * w, by = y2 + 34 * k + Math.floor(i / cols) * 96 * k; g.fillStyle = '#25201c55'; g.fillRect(bx, by, w - 14 * k, 2 * k); g.fillStyle = '#25201c'; line(b, bx, by + 56 * k, 46, 600, 'FaceSans', w - 20 * k); }); } return page;
}
const fileName = () => `${scene.title}`.replace(/♯/g, ' sharp').replace(/♭/g, ' flat').replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim() + '.png';
async function savePicture() { const p = await sheetPage(), b = await new Promise(k => p.toBlob(k, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('Saved'); }
async function printPicture() { const p = await sheetPage(), f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.append(f); const d = f.contentDocument; d.open(); d.write('<!doctype html><style>@page{size:landscape;margin:12mm}body{margin:0}img{width:100%}</style>'); d.close(); const i = d.createElement('img'); i.src = p.toDataURL('image/png'); await i.decode().catch(() => {}); d.body.append(i); d.title = scene.title; f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }

// ---- The tools ----  bench.js draws them; this is what they may ask of the page.
let heardOn = null; const setInput = part => { keep({ input: part ? { ...(part.id && part.id !== store.input?.id ? {} : store.input), ...part } : null }); if (ear) { const aim = ear.aim_; if (part && 'channel' in part && !('id' in part)) { ear.channel?.(part.channel); return; } hark(aim).then(() => hark(aim)); } };
let ringing = null; const ring = i => { clearInterval(ring.t); if (ringing != null) player.damp(); ringing = i; if (i == null) return; const go = () => pluckOpen(i); go(); ring.t = setInterval(go, 3200); }, pluckOpen = i => { open_(); const inst = model.instrument(state), f = Math.max(state.capo || 0, inst.starts?.[i] || 0); sound.play(keyOf(i, f), i, f, inst.midi[i] + f, 0, .8, 4).catch(() => {}); face.wake(); };
const onNeck = symbol => st => menu.chord(menu.chosen(st).follows && menu.chosen(st).group === 'chord' ? st : menu.choose(st, menu.ITEMS.find(i => i.id === 'schord')), { symbol, ...degOf(symbol) }) ?? st;
// ---- Ideas drawn large ----  ideas.js draws them; this is what they may ask of the page.
const atlas = ideas({ el, type, termName: id => words_.t[id].n, hearWord: id => hearWord(words_.t[id]), state: () => state, change: p => change(p, 'back'), instrument: () => model.instrument(state), wide: (t, font) => { const c = atlas.c ??= document.createElement('canvas').getContext('2d'); c.font = font; return c.measureText(t).width; }, board: () => board, geo: () => M.idea, pic: () => $('pic'), redraw: () => { scene = build(state); draw(); paint(); }, light: () => aim(), mark: l => board.overlay(l), hear: s => hear(s), symbolOf: c => symbolIn(c), grip: s => { const l = strumOf(s); return l.length ? chart(null, l.map(x => ({ s: x.s, f: x.f, role: 'tone' })), s, Math.min(.92, 7.1 / (scene.strings.length + 1.06))) : null; }, playing: () => { if (ex?.kind === 'idea') { root.classList.toggle('playing', atlas.playing); drawColumn(); } }, open_: () => open_(), rhythm, get partAt() { return song && !song.over && REAL ? partAt : null; }, songAt: () => song && !song.over && song.events?.length && ['major', 'minor', 'dorian', 'phrygian', 'lydian', 'mixolydian'].includes(song.key.scale) ? { song: { title: song.title, key: song.key, events: song.events.map(e => ({ name: e.name, bar: e.bar, section: e.section })) }, pos: state.pos ?? 0 } : null, strokes: async (heard, stop) => { if (globalThis.STAGE_HOSTED) { stop('This copy lives on a web page that isn’t allowed a microphone. The one on your PC is. The ↓ and ↑ keys work here.'); return null; } if (ear) hark(ear.aim_); open_(); const { listen } = await import('./listen.js'), e = await listen({ inst: model.instrument(state), strokes: heard, share: sound.context(), input: store.input || {}, put: w => { heardOn = { ...w }; }, stop }); if (e.on) e.line = !!heardOn?.line; return e.on ? e : null; }, songs: l => currentPage() ? null : inSongs(l, { name: 'Back to the picture', go: again_() }), chord: s => chordAt(s), homePc: () => makeKey(state.tonic, state.scale).tpc, nameOf: pc => nameOf(makeKey(state.tonic, state.scale), pc), roman: sym => { const c = write.word(sym, show(parse(state.tonic))); return c ? songs.chord(songs.numeral(c), state.tonic)?.roman : null; }, loopOf: (...a) => loopOf(...a), under: (f, b) => band.under(f, b), ready: () => band.ready(), keepSong: l => copyOf(loopOf(l, {}), l.map(c => c.name ?? chordAt(c.symbol).name).slice(0, 8).join(' ')), mySong: () => { const l = linesOf(ui.section || 0); return l && { title: song.title, part: l.name }; }, songLines: () => songLines(), rig: () => { const i = model.instrument(state); return Array.from({ length: Math.max(0, i.n - 2) }, (_, s) => i.midi[s] < i.midi[s + 1] && i.midi[s + 1] < i.midi[s + 2]).some(Boolean); }, notes: async (heard, stop) => { if (globalThis.STAGE_HOSTED) { stop('This copy lives on a web page that isn’t allowed a microphone. The one on your PC is. Until then, press the frets on the neck in time.'); return null; } if (ear) hark(ear.aim_); open_(); let from = null; const { listen } = await import('./listen.js'), e = await listen({ inst: model.instrument(state), aim: 'play', notes: () => scene.notes, heard: h => { if (h && h.from !== from && h.sure) { from = h.from; heard(h.midi); } }, input: store.input || {}, a4: store.a4 || 440, put: w => { heardOn = { ...w }; }, stop }); return e.on ? e : null; }, chords: () => { const l = [], s = song?.over ? null : song; for (const e of s?.events ?? []) { if (l.length === 4) break; if (e.section === s.events[0].section && !l.some(x => x.symbol === e.symbol)) l.push({ symbol: e.symbol, name: e.name }); } return l.map(x => ({ ...x, notes: strumOf(x.symbol).map(n => ({ s: n.s, f: n.f, n: model.instrument(state).midi[n.s] + n.f })).sort((a, b) => a.s - b.s) })).filter(x => x.notes.length); }, words: (l, bare) => { const n = words_ ? l.filter(x => words_.t[x]).map((x, i, a) => el('button.link', { 'data-k': 'iw' + x, on: () => { open({ id: 'word', w: x }); } }, a.length > 1 ? words_.t[x].n : 'Read about it')) : null; return bare || !n ? n : el('div.more_', {}, n); }, store, keep, calm: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  printLine: () => { if (ex?.id === "line") paint(); },
  oneSong: () => song && {
    song, pos: state.pos ?? 0, tempo: state.tempo, win: visit?.passage?.win,
    form: () => song.form || (band.ready() ? whole() : null)
  },
  chordChart: (notes, symbol, st) => G_.play(G_.full(G_.of(notes, symbol, { st }), 1.05)).n,
  backing: band.ours,
  startBand: () => { if (click.on) click(false); open_(); band.ours.volume(muted ? 0 : state.volume); },
  restoreBand: () => { over.hold(); over.order(); },
  close: () => closeIdea(), guide: id => { const r = library?.readings.find(x => x.id === id); if (r) readHere(r); }, take: p => { const name = ex.name, from = parentPage(); ui.after = null; closeIdea(); ui.returnPanel = from; lend(`the ${name}`, s => ({ ...s, ...p, tab: 'neck', show: 'scale', box: null, over: null, symbol: null }), 'key'); draw(); } });
let catalogueOfIdeas, reading, loan;
const visited = new Set();
const vocabularySound = wordPlayer({ open_, instrument: () => model.instrument(state), board: () => board,
  playing: () => { if (ex?.kind === 'idea') drawColumn(); } });
function shelves() {
  if (!words_ || !library) return null;
  return catalogueOfIdeas ??= buildAtlas({ glossary: words_, pictures: IDEAS, changes: CHANGES,
    readings: library.readings, exercises: drills.list });
}
const currentPage = () => ex?.kind !== 'idea' ? null :
  ex.id === 'improvise' ? null : ex.bare ? shelves()?.forWord(ex.o.term) : shelves()?.forPicture(ex.id, ex.o?.to);
const leaf = () => $('idea').querySelector('.leaf');
const position = () => leaf()?.scrollTop || 0;

// Keep the live piece, including local choices such as the Circle's move.
// Only an interrupted song exercise may start again after a lookup.
// The map also supplies a legacy return address after opening a picture.
// Prefer its live page when we have it, including the shelf behind the map.
const parentPage = () => ui.after?.id === 'idea' && ex?.fromMap ? ex.fromMap : ui.after;
function here(lookup = false) {
  if (ex?.kind !== 'idea') return bookmark();
  const playing = lookup && ex.busy && ['line', 'moves', 'song-rhythm', 'bars'].includes(ex.id);
  return { id: 'atlas', piece: ex, reading, state: loan?.state || state, top: position(), up: parentPage(), resumePiece: playing ? song : null };
}
function resumePage(mark) {
  halt();
  loan = null;
  reading = mark.reading;
  ui.panel = ui.trail = null;
  ui.after = mark.up;
  ui.place = 'library';
  atlas.adopt(mark.piece);
  begin(mark.piece, { ...mark.state, ...desk(LOOK) });
  if (leaf()) leaf().scrollTop = mark.top;
  if (mark.resumePiece && mark.resumePiece === song && !mark.piece.busy) mark.piece.play();
}
function walk(row, term = row.word, r, at) {
  const from = here(true) ?? (going() === 'song' ? { id: 'play' } : null), st = loan?.state || state, entry = row.picture;
  const scale = entry?.id === 'ruler' && SCALES.some(s => s.id === term) ? term : st.scale;
  const options = { ...entry?.o, term, tonic: st.tonic, scale };
  showIdea(entry?.id || row.id, options, from);
  if (r) readHere(r, at, true);
}
function openReading(r, at) {
  const row = shelves()?.forLesson(r.id);
  if (!row) return open({ id: 'reading', r, at });
  if (currentPage()?.id === row.id) return readHere(r, at);
  walk(row, row.word, r, at);
}
function readHere(r, at, direct = false) {
  halt();
  if (loan) givePageBack();
  reading = { id: 'reading', r, at, direct, top: position(), previous: reading };
  drawColumn();
  leaf().scrollTop = 0;
  leaf().querySelector('button')?.focus({ preventScroll: true });
}
function backFromReading() {
  if (loan) return givePageBack();
  const { previous, top, direct } = reading;
  reading = previous;
  if (direct && !previous && ui.after) return closeIdea();
  halt(); drawColumn(); leaf().scrollTop = top;
}

// A lesson figure replaces just the neck scene. The page's key, the song
// and the position in the reading are independent of the example's tuning.
function borrowPage(scene, rig, id, i = 0) {
  bed(); halt();
  loan = { state: loan?.state || state, scene, id, i };
  change({ ...rig, leg: i }, 'back');
  heads();
}
function givePageBack() {
  const before = loan.state;
  bed(); halt(); loan = null;
  change({ ...before, ...desk(LOOK) }, 'back');
  heads();
}
function practiceHere(x) {
  if (x.address) return goTo(x.address);
  const from = here();
  endPiece();
  ui.returnPanel = from;
  if (x.id === 'light') startCourse({});
  else startDrill(x.id);
}
function hearWord(word) {
  const on = vocabularySound.busy;
  halt();
  if (!on) vocabularySound.play(wordScore(word, state.inst.replace(/\d/, '')));
}
function pinLink(p) {
  const pin = pinOf(p);
  if (!pin) return null;
  return el('button.link.page-pin', { 'data-k': 'pin', title: 'Pinned things wait in Find',
    'aria-pressed': String(pinned(pin)), on: () => { setPin(pin); drawColumn(); } }, pinned(pin) ? 'Pinned' : 'Pin');
}
const pageColumn = column({
  pin: w => pinLink({ id: 'word', w }),
  el, get words() { return words_; }, get family() { return state.inst.replace(/\d/, ''); },
  plain: plainOf, read: readHere, go: goTo, walk, practice: practiceHere,
  next: row => shelves().next(row, visited),
  get sounding() { return vocabularySound.busy; },
  hear: hearWord,
  heard: ids => ids.length ? inSongs(ids, { name: 'Back to ' + ex.name, go: again_() }) : null
});
function offerPlaying(body) {
  const scale = ex.id === 'ruler' ? state.scale : ex.playScale;
  if (!canPlay(scale) || !playPosition({ ...state, scale })) return;
  const act = () => showIdea('improvise', { from: ex.name, scale, tonic: state.tonic }, here());
  const play = el('button.pkey', { 'data-k': 'play-it', on: act }, 'Play it');
  const row = body.querySelector('.moves .keys');
  if (row) row.append(play);
  else body.querySelector('h1')?.after(el('div.keys', {}, play));
}
// Keep the idea and its scroll position while the song and the neck are on loan.
function ideaMoves(body) {
  if (ui.after?.libraryPicture) pictureSource(body, ui.after);
  atlas.moves(body);
  offerPlaying(body);
  // A rhythm has no scale to play over.
  if (ex.id.startsWith('r:') || ['song-rhythm', 'lesson-rhythm', 'bars'].includes(ex.id)) return;
  const invitation = over.here(ex.id === 'boxes' ? { tonic: state.tonic, scale: ex.backingScale } : state);
  if (!invitation) return;
  const link = el('button.link', { 'data-k': 'idea-over', on: () => {
    const home = { name: 'Back to the picture', go: again_() };
    invitation.visit(track => visitSong(track, ex.name, 0, home));
  } }, 'Play over ' + invitation.name);
  const actions = body.querySelector('.moves');
  if (!actions) return body.append(el('div.more_', {}, link));
  const group = actions.querySelector('.more_');
  if (group) group.append(link);
  else actions.append(el('div.more_', {}, link));
}
// A word and its example can have different names (Tritone, D7 to G).
// Keep the definition beside the word, ahead of the example's controls.
function defineAtTitle(body, word) {
  const title = body.querySelector('h1'), definition = body.querySelector('.atlas > p.read');
  if (!title || !definition || !word) return;
  definition.parentElement.querySelector(':scope > h3')?.remove();
  const label = title.textContent.trim().toLowerCase() === word.n.toLowerCase() ? null :
    el('strong', { style: 'float:left;margin-right:.55em;line-height:1.53' }, word.n);
  title.after(el('header.atlas.bare', { style: 'margin:0 0 .8em' }, label, definition));
}
function drawColumn() {
  const n = $('idea'), row = currentPage();
  if (!row) {
    fill(n, ...ex.words().flat(9).filter(Boolean));
    return ideaMoves(n);
  }
  visited.add(row.id);
  const top = position(), term = ex.o?.term || row.word;
  const back = () => reading ? backFromReading() : closeIdea();
  const nav = el('button.link', { 'data-k': 'atlas-back', on: back }, 'Back');
  const contents = reading ? [
    el('div.atlas-nav', {}, nav, pinLink(reading), loan ? el('button.link', { 'data-k': 'atlas-give', on: givePageBack }, 'Return the neck') : row.title),
    el('h1', {}, reading.r.title), el('div.body', {}, PANELS.reading(reading)[1])
  ] : [ex.words(), pageColumn.intro(row, term, ex.bare, ex.selection?.seen === false)];
  const body = el('div.leaf', {}, contents);
  if (!reading) {
    if (!ui.after?.libraryPicture) body.querySelector('.what')?.after(songLink() || '');
    ideaMoves(body);
    if (ex.o?.term) defineAtTitle(body, words_.t[term]);
  }
  queueMicrotask(rememberPlace);
  if (!reading && parentPage()?.id === 'atlas') body.querySelector('.done')?.replaceWith(nav);
  const focus = n.contains(document.activeElement) && document.activeElement.matches(':focus-visible') && document.activeElement.dataset.move;
  fill(n, body);
  if (focus) body.querySelector('[data-move="' + focus + '"]')?.focus({ preventScroll: true });
  body.scrollTop = top;
}
function showIdea(id, o = {}, from = ex?.id === 'map' ? here() : bookmark(), restore) {
  if (id === 'target') id = 'line';
  // Only an explicit Library example replaces the open chart.
  const piece = id === 'line' ? atlas.make(id, { pc: o.pc, variant: o.variant, example: o.example }) : atlas.make(id, o);
  if (id === 'line') piece.o = { ...o, to: o.term ?? o.to };
  if (!piece) return;
  // Leave Find before changing the page. Escape can arrive before the
  // browser moves focus out of a newly hidden search field.
  if ($('panel').contains(document.activeElement)) document.activeElement.blur();
  if (from?.piece?.id === 'map') piece.fromMap = from;
  // The first full page borrows the band's place. Subsequent lookups keep
  // that live bookmark underneath them until the player returns.
  if (!from?.libraryPicture && ['find', 'library', 'reading', 'chord', 'word', 'play'].includes(from?.id))
    from.resumeSong = currentSongPlace();
  halt(); loan = reading = null;
  ui.after = from; ui.trail = ui.panel = ui.sheet = ui.edit = null;
  ui.place = 'library';
  const start = { ...piece.begin(), ...restore };
  begin(piece, from?.id === 'atlas' ? { ...start, tonic: o.tonic ?? state.tonic } : start);
  if (leaf()) leaf().scrollTop = 0;
  $('idea').scrollTop = 0;
}
const again_ = () => {
  const mark = here(), go = () => returnTo(mark);
  go.at = mark;
  return go;
};
// ---- The lines through a song ----  One stretch of the song that is open, as the chords it goes through and how long each lasts, for the picture of how each turns into the next. Its own bars, its own beat, its own band.
const chordAt = symbol => { const c = turns.chord(makeKey(state.tonic, state.scale), symbol); return c && { ...c, symbol }; }, exactOf = e => { if (song.over) return e.symbol; const c = songs.bars(whole())[e.section]?.[e.bar]?.[e.i], root = /^[A-G][#b]?/, t = c && root.exec(e.symbol)[0] + write.spelt({ ...c, bass: null }, song.key.tonic).replace(/^[A-G][#b]*/, '') + (/\/.*$/.exec(e.symbol)?.[0] ?? ''); return t && chordAt(t) ? t : e.symbol; };      // the song's own letters, with every note the chart asks for
function linesOf(section) { if (!song) return null; const E = song.events.filter(e => e.section === section), cols = []; let bars_ = 0; for (let b = 0; b < song.sections[section].bars.length; b++) { const l = E.filter(e => e.bar === b), more = l.filter((e, i) => e.symbol !== (i ? l[i - 1].symbol : cols.at(-1)?.key)).length; if (cols.length + more > 8 && b) break; for (const e of l) if (cols.at(-1)?.key === e.symbol) cols.at(-1).beats += e.beats; else cols.push({ key: e.symbol, symbol: song.form || song.raw.form ? exactOf(e) : e.symbol, roman: e.roman, beats: e.beats }); bars_ = b + 1; } if (cols.length < 2) return null; const all = bars_ === song.sections[section].bars.length; return { cols, bars: bars_, name: song.sections[section].name + (all ? '' : `, bars 1 to ${bars_}`) }; }
function linesBook(section) {
  const events = song.events.filter(e => e.section === section).map(e => ({ ...e, symbol: exactOf(e) }));
  const here = song.events[state.pos], focus = !visit?.passage && here?.section === section ? here : null;
  return songPages(whole(), state.tempo, { section, events, focus, win: visit?.passage?.win });
}
const songLines = (section = ui.section || 0, from) => withBand(() => {
  if (!song?.sections[section]) return;
  const form = whole(), tempo = state.tempo, selected = visit?.passage, book = linesBook(section);
  const page = book.pages[book.current];
  if (!page) return fill($('caption'), 'No chord falls inside those beats.');
  showIdea('moves', { cols: page.cols, book, form, title: song.sections[section].name, from: song.title,
    tonic: song.key.tonic, scale: song.key.scale, tempo, style: form.style, meter: song.metre, step: selected ? 'play' : 'look' }, from);
});
// The same for chords that came from somewhere else: a bar each, in the style that was asked for.
const loopOf = (cols, { style, meter } = {}) => { const home = show(parse(state.tonic)), n = cols.length, bars_ = cols.map(c => songs.numeral(write.word(c.symbol ?? '', home) ?? { root: mod((chordAt(c.symbol ?? '')?.pc ?? 0) - makeKey(state.tonic, state.scale).tpc, 12), q: '5' })), minor = makeKey(state.tonic, state.scale).scale.quality === 'min', f = band.loop({ tonic: home, scale: minor ? 'minor' : 'major', tempo: 76, meter: meter || '4/4', bars: bars_, title: 'The lines', name: 'Lines', style: style || 'ballad' }), out = write.some(f, 0, 0, n - 1); out.sections[0].name = 'Loop'; return out; };
const twoLines = (a, b, more = {}) => showIdea('moves', { chords: [a, b], tonic: state.tonic, scale: state.scale, ...more });
// ---- Heard in a song ----  Where the catalogue's songs and progressions use an idea (heard/heard.json). One press plays just those bars, round and round, and the way back is where you came from.
const passages = () => passages.p ??= fetch(FILES.heard ?? 'dev/render/face/heard/heard.json').then(r => r.json()).then(d => { passages.of = new Map(d.ideas.map(x => [x.id, x.examples])); if (ex?.kind === 'idea') atlas.again(); else if (ui.panel?.id === 'word') panel(); }).catch(() => { passages.p = null; });
function hearIn(e, home) { withBand(() => { const p = e.kind === 'song' ? null : catalogue?.progressions.find(x => 'pr:' + x.id === e.id), raw = p ? track(loops.progression(p, e.key.replace('♯', '#').replace('♭', 'b'))) : list.find(x => x.id === e.id); if (!raw) return; const form = write.passage(raw.form ?? band.build(raw), [e.sectionIndex, e.bar - 1], [e.endSectionIndex, e.endBar - 1]), where = e.kind === 'song' ? `${e.section}, ${barsOf(e)}` : barsOf(e); visitSong({ id: `heard:${e.id}:${e.sectionIndex}:${e.bar}:${e.endSectionIndex}:${e.endBar}`, title: `${e.song}, ${where}`, form: { ...form, title: e.song }, key: form.key, tempo: form.tempo ?? e.tempo, genreGroup: raw.genreGroup }, e.song, 0, home); }); }
const barsOf = e => e.sectionIndex !== e.endSectionIndex ? `from ${e.section} to ${e.endSection}` : e.bar === e.endBar ? `bar ${e.bar}` : `bars ${e.bar} to ${e.endBar}`;
function inSongs(ids, home) {
  if (!passages.of) { passages(); return null; } const many = ids.length > 1, got = new Set(), l = many ? ids.map(t => { const e = passages.of.get(t)?.find(x => !got.has(x.id)); if (e) got.add(e.id); return e && [t, e]; }).filter(Boolean).slice(0, 4) : (passages.of.get(ids[0]) || []).filter(e => !got.has(e.id) && got.add(e.id)).slice(0, 3).map(e => [null, e]); if (!l.length) return null;
  return el('div.insong', {}, el('h3', {}, 'Where to hear it'), el('ul.list', {}, l.map(([t, e], i) => { const c = e.chords.flat().filter((x, j, a) => x !== a[j - 1]); return el('li', {}, el('button.heard_', { 'data-k': 'ins' + i, title: 'Play those bars', on: () => hearIn(e, home) }, PLAY(), el('span', {}, el('b', {}, e.song), t && words_?.t[t] ? el('span.q.s', {}, words_.t[t].n) : null, el('span.names', {}, c.length > 6 ? c.slice(0, 6).join('  ') + '  …' : c.join('  ')), i && e.listen === l[i - 1][1].listen ? null : el('span.q.s', {}, e.listen)))); })));
}
function closeIdea() { if (ex?.kind !== 'idea') return; const back_ = parentPage(); ui.after = null; ui.place = 'play'; reading = loan = null; if (back_?.id === 'atlas') return resumePage(back_); endPiece(); if (back_) returnTo(back_); }
// The Mode ruler is drawn large, in the key the neck is in. While the band goes round a scale it stays beside the neck instead, so the bars are not lost.
// The Circle is large too, unless something is playing: then it stays beside the neck and the song walks round it there.
const openTool = id => id === 'modes' && W >= 1000 && !song?.over ? showIdea('ruler', { tonic: state.tonic, scale: state.scale }) : id === 'circle' && !song?.over && !band.playing() ? showIdea('circle', { tonic: state.tonic, scale: state.scale }) : open({ id });
// One part of the open song as chords on the Circle, in its own time and with its own band.
const partAt = f => withBand(() => { if (!song || song.over) return f(null); whole(); const i = ui.section || 0, l = linesOf(i); f(l && { cols: l.cols, title: `${l.name} of ${song.title}`, tonic: song.key.tonic, scale: song.key.scale, tempo: Math.max(50, Math.round(state.tempo * .9 / 2) * 2), form: write.some(whole(), i, 0, l.bars - 1) }); });
// The rhythm of the song that is open, section by section, as the band's own chart has it, on the first chord of that section.
// ---- Two hard bars ----  A piece of the song that is open, with its guitar's own part in it, for the instrument on your lap: a bass gets the bass's notes, anything else gets its own chords in the guitar's rhythm.
function takeApart(tempo = state.tempo) {
  const inst = model.instrument(state), bass = /bass/.test(inst.family || inst.id), guitar = !bass && /guitar/.test(inst.family || inst.id), { arr, form, had } = band.parts(whole(), tempo), E = song.events, t = part.clock(arr), who = bass ? 'bass' : 'gtr', seat = new Map(); if (!t.bars) return null;
  const chords = []; for (const c of t.chords) { const e = E.find(x => x.section === c.si && x.bar === c.bi && x.i === c.seg) ?? E.find(x => x.section === c.si && x.bar === c.bi); if (!e) return null; const sym = song.form || song.raw?.form ? exactOf(e) : e.symbol, ch = chordAt(sym) ?? chordAt(e.symbol); if (!ch) return null; if (chords.at(-1)?.name !== ch.name) chords.push({ b: c.b, name: ch.name, symbol: sym, c: ch }); }
  if (bass) { const l = arr.events.filter(e => e.inst === 'bass' && e.k === 'on'), way = part.lay(l.map(e => e.n), inst); if (!way) return null; l.forEach((e, i) => { e.seat = way[i]; }); }
  else if (!guitar) { const grips = new Map(), out = []; for (const e of arr.events) { if (e.inst !== 'gtr') { out.push(e); continue; } if (e.k !== 'pluck') continue; const c = chords[Math.max(0, part.under(chords, t.at(Math.max(0, e.t))))]; if (!grips.has(c)) grips.set(c, strumOf(c.symbol).slice().sort((a, b) => a.s - b.s)); const g = grips.get(c); if (!g.length) return null; const q = g[Math.min(g.length - 1, Math.floor(e.s / 6 * g.length))]; if (out.some(y => y.inst === 'gtr' && y.s === q.s && Math.abs(y.t - e.t) < .04)) continue; out.push({ ...e, s: q.s, n: inst.midi[q.s] + q.f }); } arr.events = out; }
  // A part tuned lower than this guitar goes is taken up an octave, whole, so that its shapes are kept.
  const lost = () => { const l = arr.events.filter(e => e.inst === 'gtr' && e.k === 'pluck'); return l.length && l.filter(e => !band.seat(e, inst)).length / l.length > .03; }; let low = false; for (let k = 0; k < 2 && guitar && lost(); k++) { low = true; arr.events = arr.events.map(e => e.inst === 'gtr' && e.n != null ? { ...e, n: e.n + 12 } : e); }
  const place = e => bass ? e.seat ?? null : guitar ? band.seat(e, inst) : { s: e.s, f: e.n - inst.midi[e.s] }, strokes = part.strokes(arr, place, { who }); if (strokes.length < 2) return null;
  const heads = t.chords.filter(c => !c.seg), sections = []; heads.forEach((c, i) => { if (!i || c.si !== heads[i - 1].si || c.bi <= heads[i - 1].bi) sections.push({ name: song.sections[c.si].name, from: i, si: c.si }); });
  return { id: song.id, title: song.title, metre: song.metre, n: t.n, bpm: tempo, bars: t.bars, arr, form, who, place, strokes, chords, sections, low, borrowed: !bass && !had, rows: inst.n, frets: inst.frets, open: s => Math.max(inst.capo || 0, inst.starts?.[s] || 0) };
}
const songBars = (o = {}) => withBand(() => {
  if (!song || song.over) return;
  whole();
  const data = takeApart(o.full);
  if (!data) return fill($('caption'), 'There is no part in this one that I can take apart.');
  const selection = visit?.passage;
  if (selection) data.sections[0].name = visit.song.sections[selection.section].name;
  const go = bar => {
    let k;
    if (selection) {
      leave();
      k = song.at(selection.section, bar, 0);
    } else {
      const section = data.sections.findLast(x => x.from <= bar);
      k = song.at(section.si, bar - section.from, 0);
    }
    if (k < 0) return;
    change({ pos: k }, 'back');
    start(k);
  };
  const clip = selection ? { at: 0, size: data.bars, win: selection.win, step: 'play', exact: true, barOffset: selection.a } : {};
  // A selected passage is a temporary track. Keep the parent song and the coordinates needed to rebuild it.
  const source = selection ? visit.song : song, tonic = song.moved || source.moved;
  const save = s => keepSpot({ ...s, id: source.id, title: source.title,
    ...(selection ? { passage: selection } : {}), ...(tonic ? { tonic } : {}) });
  showIdea('bars', { ...clip, ...o, data, tonic: song.key.tonic, scale: song.key.scale, labels: store.barLabels, label: v => keep({ barLabels: v }), keep: save, into: go });
});
// Bars you have worked on come back another day, further apart each time. Only where they are and how fast you left them. How it went is yours to know.
const SPOT = [1, 3, 7, 16, 35];
function keepSpot(s) {
  const l = Array.isArray(store.spots) ? store.spots : [], key = spotKey(s);
  const was = l.find(x => spotKey(x) === key), now = Date.now(), fresh = !was || was.due <= now;
  const n = was ? fresh ? Math.min(SPOT.length - 1, was.n + 1) : was.n : 0;
  const spot = { ...s, n, met: now, due: fresh ? now + SPOT[n] * 864e5 : was.due };
  // Trim to 24 only after merging any changes made in another window.
  keep({ spots: [spot, ...l.filter(x => spotKey(x) !== key)] });
}
function openSpot(s, due) {
  const t = [...list, ...mineOf()].find(x => x.id === s.id);
  if (!t) return fill($('caption'), 'That song isn’t on the shelf any more.');
  halt();
  if (song?.id !== t.id || visit || (song.moved || null) !== (s.tonic || null)) openSong(t, { tonic: s.tonic });
  if (s.passage) {
    const { section, a, b, win } = s.passage;
    const missing = () => fill($('caption'), 'These bars have changed. Choose a new loop in the song.');
    if (![section, a, b].every(Number.isInteger) || a > b || !song.sections[section]?.bars[a] || !song.sections[section]?.bars[b]) return missing();
    ui.section = section;
    openBars(a, b, false, win);
    if (!visit?.passage) return missing();
  }
  const full = Number.isInteger(s.full) && s.full >= 40 && s.full <= 240 ? s.full : undefined;
  songBars({ at: s.at, size: s.size, win: s.win, bpm: s.bpm, full, step: due ? 'alone' : 'play' });
}
const songRhythm = from => withBand(async () => {
  const s = song, form = whole(), passage = visit?.passage, at = ui.section, tempo = state.tempo;
  const current = band.playing() ? band.where() : s.events[state.pos];
  const { songParts } = await import('./rhythm/song.js');
  if (song !== s) return;
  const drums = await band.drumScore(form,tempo).catch(()=>null);
  if (song !== s || ex) return;
  const source = i => form.page ? IntervalGroove.make({meter:form.meter}) : band.groove(form,i);
  const ensemble = form.page ? form : form.next;
  const part = songParts(source, s.sections, tempo, passage, {drums,current,ensemble});
  const first = passage?.win && bounds(form, tempo, at)[passage.win.a];
  const grip = i => {
    const c = s.sections[i].bars[first?.bar ?? part(i).first]?.[first?.seg ?? 0];
    if (!c) return null;
    const midi = model.instrument(state).midi;
    const notes = strumOf(c.symbol).map(({s,f}) => ({ s, f, n:midi[s]+f })).sort((a,b) => a.s-b.s);
    return notes.length ? { name:c.name, notes } : null;
  };
  showIdea('song-rhythm', { section:at, song:{ title:s.title, sections:s.sections.map(x => x.name),
    doc:i => part(i).doc, grip, note:i => part(i).note } }, from);
});
const seeIt = (l, small, choose = seeOne) => el('div.seeit' + (small ? '.small' : ''), {}, l.map(x => el('button.card_', { 'data-k': 'see' + x.id, on: () => choose(x) }, el('span.pic_', { html: atlas.thumb(x) }), el('b', {}, x.name), el('span.q', {}, shelfLine(x, state.tonic))))), seeOne = x => x.id === 'r:mine' ? strumOver() : showIdea(x.id, x.id === 'ruler' ? { tonic: state.tonic, scale: state.scale } : { tonic: state.tonic, ...x.o });
// Keep one live return address across comparisons. The example has its own
// key and tempo, so put the player's neck back before opening either score.
function libraryPicture(kind, example, authored = false, origin = { id: 'play' }) {
  const resumeSong = ex ? ui.after?.resumeSong : currentSongPlace();
  if (ex) endPiece();
  if (lent) giveBack();
  const from = { ...origin, resumeSong, libraryPicture: { kind, example, authored } };
  if (authored) return showIdea(example, { tonic: state.tonic, example: true }, from);
  if (kind === 'note') return holdOne(undefined, from);
  if (kind === 'change') return songLines(ui.section, from);
  return songRhythm(from);
}
function pictureSource(body, from) {
  const { kind, example, authored } = from.libraryPicture;
  const head = body.querySelector('.what');
  body.querySelector('[data-k=impsong]')?.remove();
  const choice = (sample, name) => el('button', {
    'data-k': sample ? 'picture-example' : 'picture-passage', 'aria-pressed': String(sample === authored),
    on: () => { if (sample !== authored) libraryPicture(kind, example, sample); }
  }, name);
  const back = el('button.done', { 'data-k':'return-song', on: () => {
    ui.after = { id:'play', resumeSong:from.resumeSong };
    closeIdea();
  } }, 'Back to bars');
  if (from.id === 'play') head.querySelector('.done').replaceWith(back);
  head.after(el('div.pick2', { role:'group', 'aria-label':'Music' },
    choice(false, 'Your passage'), choice(true, 'Example'), from.id === 'play' ? null : back));
}
// Every picture, by subject. The rhythms are many and small, so they are a list of their own.
function pictureShelf() {
  const selection = REAL && visit?.passage;
  const options = [];
  let label;
  if (selection) {
    const { section, a, b, win } = selection;
    const where = win ? visit.from : a === b ? 'bar ' + (a + 1) : 'bars ' + (a + 1) + ' to ' + (b + 1);
    label = [visit.song.title, visit.song.sections[section].name, where].join(' · ');
    const book = linesBook(ui.section), pair = book.pages[0]?.cols;
    if (book.count >= 2) options.push(['change','moves',book.count === 2 ? pair[0].symbol + ' to ' + pair[1].symbol : 'Lines']);
    options.push(['note','line','One note'], ['rhythm','r:old-faithful','Rhythm']);
  }
  const choose = x => {
    const match = options.find(([,id]) => id === x.id || id === 'r:old-faithful' && x.term && x.subject === 'Rhythm');
    if (match) return libraryPicture(match[0], x.id, true, bookmark());
    seeOne(x);
  };
  const box = el('div'), show_ = q => {
    const w = finder.plain(q).split(/\s+/).filter(Boolean);
    const ok = x => {
      if (!w.length) return true;
      const text = finder.plain(`${finder.textOf(x, words_)} ${x.subject} ${shelfQuestion(x, state.tonic)} ${shelfLine(x, state.tonic)}`);
      return w.every(y => text.includes(y));
    };
    const any = SUBJECTS.map(s => [s, IDEAS.filter(x => x.subject === s && ok(x))]).filter(([, l]) => l.length);
    const actions = options.filter(([kind, id, name]) =>
      w.every(word => finder.plain([kind, name, label].join(' ')).includes(word)) ||
      any.some(([s, items]) => kind === 'rhythm' ? s === 'Rhythm' : items.some(x => x.id === id)));
    const yours = actions.length ? el('section', {}, el('h3', {}, 'Your passage'), el('p', {}, label),
      el('div.chips', {}, actions.map(([kind, id, name]) => el('button.chip', {
        'data-k': 'your-' + kind, on: () => libraryPicture(kind, id)
      }, name)))) : null;
    fill(box, yours, any.map(([s, l]) => el('section', {}, el('h3', {}, s), seeIt(l, s === 'Rhythm', choose))), any.length || yours ? null : el('p.q', {}, 'No picture by that name.'));
  };
  show_('');
  return [findBox('Search the pictures', '', show_), box];
}

const tools = bench({ el, svg, type, night: () => night, state: () => state, scene: () => scene, change, playing: () => band.playing(), again: () => panel(),
  hear, chord: symbol => { if (!band.playing()) lend('the Circle of Fifths', onNeck(symbol)); hear(symbol); }, home: (i, minor) => { if (over.is() && lent) giveBack(); const T = ['C', 'G', 'D', 'A', 'E', 'B', 'Fs', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'A', 'E', 'B', 'Fs', 'Cs', 'Gs', 'Ds', 'Bb', 'F', 'C', 'G', 'D'][i + (minor ? 12 : 0)], currentScale = over.is() ? over.home(song.form).scale : state.scale, keeps = (makeKey('C', currentScale).scale.quality === 'min') === !!minor; if (over.is()) { over.rekey(T, keeps ? currentScale : minor ? 'minor' : 'major'); return panel(); } lend('the Circle of Fifths', { tonic: T, scale: minor ? 'minor' : 'major', over: null, symbol: null, deg: 0 }, 'key'); panel(); },
  walk: () => { const e = song && !ex && (!lent || band.playing()) && song.events[state.pos ?? 0]; return e ? { now: e.symbol, next: after(state.pos ?? 0)?.symbol, path: song.events.filter(x => x.section === e.section).map(x => x.symbol).filter((x, i, a) => x !== a[i - 1]) } : null; },
  mode: id => { if (over.is() && over.can(id)) { if (lent) giveBack(); over.rekey(over.home(song.form).tonic, id); panel(); if (!band.playing()) player.play('this'); return; } lend('the Mode ruler', s => { const base = menu.choose({ ...s, scale: id }, menu.ITEMS.find(x => x.id === 'parallel')); return { ...base, ...model.controls(base).find(c => c.id === 'bright')?.items.find(i => i.id === id)?.set }; }, 'key'); panel(); if (!band.playing()) player.play('this'); },
  clickRail, strumOver: REAL ? strumOver : null, metro: click.m, setMetro: part => { Object.assign(click.m, part); keep({ metro: click.m }); if (click.on) click(true); panel(); }, invite: () => over.is() && !lent ? null : over.invite(), round: () => over.is() ? () => { open(null); sheet('round'); } : null, climb: () => store.climb || { by: 0, every: 4, to: 0 }, setClimb: c => { keep({ climb: c }); climb.bars = 0; panel(); }, tap, click: on => click(on), clicking: () => !!click.on,
  ear: () => ear?.last, listening: () => ear?.aim_ === 'tune', input: () => heardOn, chosen: () => store.input || {}, setInput, a4: () => store.a4 || 440, setA4: v => { keep({ a4: v }); ear?.pitch?.(v); }, listen: () => { ring(null); hark('tune'); }, tuning: () => model.controls(state).find(c => c.id === 'tuning').text, string: i => { if (ear?.aim_ === 'tune') ear.at?.(i, Math.max(state.capo || 0, model.instrument(state).starts?.[i] || 0)); if (ringing != null) { ring(i); panel(); } else pluckOpen(i); }, ringing: () => ringing, ring: () => { ring(ringing == null ? 0 : null); panel(); } });
// The tempo climbs by itself, a little every few bars, for the band and for the click alike, and stops at the goal.
function climb() { const c = store.climb; if (song?.over || !c?.by || state.tempo >= c.to) return; if (++climb.bars % c.every === 0) { change({ tempo: Math.min(c.to, state.tempo + c.by) }, 'back'); if (state.tempo >= c.to) say(`${state.tempo}, the goal`); } } climb.bars = 0;

// ---- Drawing the page ----  While a song plays only what changed is drawn: the words, the bar and the beat.
function draw(how) {
  if (!ex && how !== 'follow') queueMicrotask(rememberPlace);
  measure(); const big = ex?.kind === 'idea'; root.classList.toggle('idea', big); root.classList.toggle('no-picture', !!ex?.bare); if (big) { bars(); $('panel').hidden = true; ex.draw(M.idea, $('pic')); drawColumn(); return; } root.classList.toggle('playing', !!going()); words(); if (how !== 'follow') { bars(); dial(); } if (!ui.sheet || how !== 'follow') under(); if (how !== 'follow') panel(); beat.n = -1; }
function beat() {
  const on = going(); if (!on || !song || ex) { if (on) requestAnimationFrame(beat); return; } const e = chordNow(), w = band.playing() ? band.where() : null; let n;
  if (w?.counting && !song?.waiting) { n = -1; const d = $('doing'), t = `Counting in: ${w.beat + 1}`; if (d && d.textContent !== t) d.textContent = t; } else if (w) { n = w.beat; if (beat.was) bars(); const d = !song?.waiting && band.isNew() && $('doing'), t = d && over.doing(); if (t && d.textContent !== t) d.replaceChildren(...type(t)); } else if (on === 'song') { const t0 = beat.t0 ?? performance.now(); n = Math.floor((performance.now() - t0) / (60000 / state.tempo * song.pulse)) + Math.round((e?.i || 0) * (e?.beats || 0)); }
  beat.was = !!w?.counting; const all = $('under').querySelectorAll('.beats i'); if (all.length && n !== beat.n) { beat.n = n; const k = w ? Math.round((n + 1) * all.length / w.beats) : n + 1; all.forEach((x, i) => x.classList.toggle('hit', i < k)); } requestAnimationFrame(beat);
}

document.addEventListener('keydown', e => {
  if (e.altKey || e.target.closest?.('input, textarea, select')) { if (e.key === 'Escape') { e.preventDefault(); e.target.blur(); dismiss(); } return; } const k = e.key, l = k.toLowerCase(), neck = document.activeElement === $('neck') || !!document.activeElement?.dataset?.play, did = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if ((e.ctrlKey || e.metaKey) && (l === 'z' || l === 'y')) { did(); if (ex?.undo) return ex.undo(); return back(l === 'y' || e.shiftKey ? 1 : -1); } if (e.ctrlKey || e.metaKey) return; if (ex?.kind === 'idea') { if (k === 'Escape') { did(); if (vocabularySound.busy) return vocabularySound.stop(); if (atlas.playing) return atlas.hush(); if (reading) return backFromReading(); if (ex.homes) { ex.homes = false; return draw(); } return closeIdea(); }
    if (reading) return;
    const action = name => $('idea').querySelector('[data-move="' + name + '"]');
    if (!neck && l === 'k' && action('key')) { did(); return action('key').click(); }
    if (k === ' ' && !e.target.closest?.('button:focus-visible,summary,[data-i]')) {
      did();
      if (e.repeat) return;
      if (vocabularySound.busy) return vocabularySound.stop();
      if (atlas.playing) return atlas.hush();
      if (ex.id === 'improvise') return ex.play();
      return action('hear')?.click();
    }
    if (!neck && (k === 'ArrowUp' || k === 'ArrowDown') && (typeof ex.step === 'function' || ex.tap) && !e.target.closest?.('[data-i]')) { did(); if (e.repeat && ex.tap) return; return ex.tap ? ex.tap(k === 'ArrowUp' ? -1 : 1, e) : ex.step(k === 'ArrowUp' ? -1 : 1); } if (ex.press?.(k)) return did(); if (l === '/') { did(); return open({ id: 'find' }); } if (l === 't') { did(); return open({ id: 'tuner' }); } if (/^[a-z\[\]]$/.test(l) && l !== 'm') did(); return; } if (k === 'Escape') { if (ui.sheet) { did(); return sheet(null); } if (player.playing()) { if (ex?.kind !== 'figure') return; player.stop(); } if (ui.edit != null) { did(); return edit(); } if (ui.panel) { did(); return dismiss(); } if (ex) { did(); return endPiece(); } if (giveBack() || leave() || backToPanel()) return did(); return; }
  if (k === ' ' && !neck && !e.target.closest?.('button:focus-visible')) { did(); return toggle(); } if (!neck && !ui.sheet && (k === 'ArrowLeft' || k === 'ArrowRight')) { did(); return along(k === 'ArrowLeft' ? -1 : 1); } if (!neck && !ui.sheet && song && !ex && (k === 'ArrowUp' || k === 'ArrowDown')) { did(); const n = song.sections.length, s = mod(ui.section + (k === 'ArrowUp' ? -1 : 1), n); return pressChord(song.events.findIndex(x => x.section === s)); }
  const keys = { '/': () => open({ id: 'find' }), s: () => sheet('show'), w: () => menu.where(state) && sheet('where'), l: () => sheet('labels'), k: () => sheet('key'), t: () => open({ id: 'tuner' }), m: () => click(!click.on), c: () => !ex && song && edit(), b: () => song && !ex && open(ui.panel?.id === 'players' ? null : { id: 'players' }), y: () => over.is() && sheet('style'), o: () => over.is() && sheet('roads'), r: () => over.is() && sheet('round') }; if (!neck && keys[l] && !(ex && 'swl'.includes(l))) { did(); keys[l](); }
}, true);

// ---- Playing over a scale ----  track.js has the lists and the band beside the neck; here is what it may touch.
const over = tracks({ el, arrow, PLAY, ui, band, store, keep, row, choices, song: () => song, state: () => state, whole, reform, waitForBand, openSong, start, halt, open, under, panel, draw, sheet: id => sheet(id), begun: () => { ui.sheet = null; draw(); }, tell: t => { fill($('caption'), type(t)); say(t); } });
band.ours.onMove(d => { if (ex?.id !== 'improvise' && over.is()) reform(over.landed(d), true); }); over.order();

// ---- Begin ----
const FILES = globalThis.STAGE_FILES ?? { tracks: 'tracks-v2.json', content: 'content.json', text: 'content-text.json', words: 'terms.json', facts: 'facts.json', catalogue: 'band-catalogue.json' };
await Promise.all([document.fonts.load('500 20px FaceSans'), document.fonts.load('600 20px FaceSans'), document.fonts.load('500 20px FaceNews'), document.fonts.load('600 20px FaceAcc', '♯♭')]).catch(() => {});
await fetch(FILES.tracks).then(r => r.json()).then(t => { list = t.tracks.map(x => ({ ...x, words_: [x.title, x.subtitle, x.family, x.genreGroup, ...(x.tags || [])].join(' ').toLowerCase() })); }).catch(() => {}); const loadedBook = fetch(FILES.content).then(r => r.json()).then(c => { library = c; if (['library', 'find'].includes(ui.panel?.id)) panel(); if (ex?.kind === 'idea') drawColumn(); }).catch(() => {});
const loadedWords = fetch(FILES.words).then(r => r.json()).then(w => {
  // Keep the older name for 3NPS in the same index as its other spellings.
  words_ = { ...w, a: [...w.a, ['Na System', 'three-nps']] };
  if (['word', 'library', 'find'].includes(ui.panel?.id)) panel();
  if (ex?.kind === 'idea') drawColumn();
}).catch(() => {});
if (FILES.facts) fetch(FILES.facts).then(r => r.json()).then(f => { facts = f.cards; if (ui.panel?.id === 'find') panel(); }).catch(() => {});
// A result that offers a loop needs its player. Both requests run in parallel.
// Failed sound still leaves the catalogue available to read.
const loadedList = fetch(FILES.catalogue).then(r => r.json()).then(async c => {
  if (REAL) await band.open();
  catalogue = c;
  if (['songs', 'find'].includes(ui.panel?.id)) panel();
}).catch(() => {});
const previousSong = typeof store.song === 'string' && store.song;
sound.use(model.instrument(state)); const want = asked.get('song') ?? store.song, first = list.find(t => t.id === want) ?? over.get(want) ?? list[0]; if (first) openSong(first, { tonic: first.over ? null : store.key, quiet: true });
if (song) state = settle({ ...state, ...toChord(state, song.events[0], 0), pos: 0 }); scene = build(state); root.classList.toggle('day', !night);
// hands.js handles the sound and tap. A stationary hold also reveals copies
// until release. Cancel on a strum, a pan, a second touch or a page change.
let longPress;
$('neck').addEventListener('pointerdown', e => {
  longPress?.();
  if (!ex?.copies || e.button || !e.isPrimary || e.altKey || e.shiftKey) return;
  const page = ex, p = board.pick(e.clientX, e.clientY);
  if (!p || p.s >= scene.strings.length) return;
  let shown = false;
  const timer = setTimeout(() => {
    if (page === ex) { shown = true; page.copies(p); }
  }, 400);
  const move = m => { if (Math.hypot(e.clientX-m.clientX, e.clientY-m.clientY) > 9) off(); };
  function off() {
    clearTimeout(timer);
    if (shown && page === ex) page.copies(null);
    for (const type of ['pointerup','pointercancel','blur']) removeEventListener(type, off, true);
    removeEventListener('pointermove', move, true);
    longPress = null;
  }
  longPress = off;
  addEventListener('pointermove', move, true);
  for (const type of ['pointerup','pointercancel','blur']) addEventListener(type, off, true);
});
player = hands({ canvas: $('neck'), face, state: () => state, scene: () => scene, change, say: t => { say(t); if (!t.includes('\n')) { fill($('caption'), type(t)); clearTimeout(say.t); say.t = setTimeout(words, 4200); } }, close: () => false, muted, aimed: (s, f) => { if (ear?.aim_ !== 'tune') ear?.at?.(s, f); }, knock: (d, at, v) => { d !== 'click' && band.tap(d, at, v) || knock(at, v > .5); }, drop: (s, a, b) => !!ex?.drop?.(s, a, b), slips: (s, f) => !!ex?.slips?.(s, f), take: (s, f, asking) => ex ? !!ex.touch?.(s, f, asking) : undefined, step: along, degree: i => pressDegree(i), soon: (set, wait) => soon(set, wait), lead: () => lead });
let lead = .03; const soon = (set, wait) => { if (!('next' in board)) return; const was = [state, scene, ui.section], part = set.pos != null ? { ...(lent ? {} : toChord(state, song.events[set.pos], set.pos)), ...set } : set, s = settle({ ...state, ...part }); board.set(s, framed(build(s)), { due: wait }); };
player.on(id => { beat.t0 = null; root.classList.toggle('playing', !!id); bars(); words(); if (!ui.sheet) under(); if (id) requestAnimationFrame(beat); });
light_.addEventListener('change', () => { if (withPC()) { change(pcNight()); if (ui.panel?.id === 'settings') panel(); } });
const seen = b => { if (!b || b.night === night) return; night = b.night; root.classList.toggle('day', !night); };
board.shown(seen); measure(); draw(); board.start(); paint(); board.listen(loud); document.body.dataset.ready = 'flat'; let calm; addEventListener('resize', () => { clearTimeout(calm); calm = setTimeout(() => { draw(); paint(); }, 120); });
// The band is fetched once the page is up, so that Play answers at once. One of Owner's own songs can only be opened after that.
const loadedSong = REAL && band.open().then(ok => { if (!ok) { bars(); return; } const y = mineOf().find(x => x.id === want), pr = /^pr:(.+)/.exec(want || '')?.[1]; if (y && !going()) openSong(y, { tonic: store.key }); else if (pr && !going()) return (catalogue ? Promise.resolve(catalogue) : fetch(FILES.catalogue).then(r => r.json())).then(c => { const p = c.progressions.find(x => x.id === pr); if (p && song?.id !== want && !going()) return openLoop(p, store.key, true); }).catch(() => {}); under(); bars(); });
// A browser keeps the sound card asleep until something is pressed. The first press of anything wakes it, and the players of an open track come in then, so that Play answers sooner.
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (REAL && over.is()) sound.clock().resume().then(() => over.is() && band.ours.warm(song.form)).catch(() => {}); }, { once: true, capture: true });
sound.volume(state.volume); window.stage = { grips: G_, shelves, songBars, takeApart, openSpot, rhythm, linesOf, songLines, chordAt, get words() { return words_; }, hearIn, passages, sheetPage, adopt, keep, whole, over, reform, loopBars, holdOne, get state() { return state; }, get scene() { return scene; }, get song() { return song; }, get player() { return player; }, get ex() { return ex; }, get board() { return board; }, get M() { return M; }, get lent() { return lent; }, ui, change, view, open, sheet, go, menu, model, toggle, startCourse, endPiece, startDrill, showIdea, closeIdea, openTool, atlas, showFigure, visitSong, leave, goTo, get visit() { return visit; }, get catalogue() { return catalogue; }, get glossary() { return words_; }, lend, giveBack, search, pressChord, pressDegree, openSong, get list() { return list; }, get library() { return library; }, band, going, start, halt, edit, swap, asWritten, get past() { return past; } };
// A separate, versioned shelf. Let keep.js refuse a damaged wrapper. Check
// the musical selection on every read, including a change in another tab.
const resumeName = 'interval-resume';
let resume, written, pendingTop;
function decodePage(page) {
  // Old Aiming at a note bookmarks can name a piece on the retired plate.
  // Validate the remaining page, including the term, before restoring it.
  if (page?.id === 'target') {
    const { picked, ...saved } = page;
    page = { ...saved, id: 'line' };
  }
  return restoreView(page, { atlas: shelves(), clean: model.clean, place, chordAt });
}
function record() {
  return shelf({
    getItem(key) {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      const rec = JSON.parse(raw);
      if (rec?.v !== 1 || Object.keys(rec).length !== 2 || !(rec.page === null || decodePage(rec.page)))
        throw new Error('Unrecognised page');
      return raw;
    },
    setItem: (key, value) => localStorage.setItem(key, value)
  }, resumeName);
}
// Keep only coordinates and a view. Rebuild from the current song, never from a stale copy of its music.
function savePlayPlace() {
  if (!resume || muted || unreadable() || resume.unreadable() || !song || lent || (visit && !visit.passage)) return;
  // In a passage exercise, reopen the neck that closing the exercise would show.
  // Outside a passage, rememberPlace owns the open page.
  if (ex && (!visit?.passage || reading || ui.back?.lent)) return;
  const neck = ex ? ui.back?.state : state;
  if (!neck || !song.events[neck.pos ?? 0]) return;
  const snapshot = (target, view, strip) => {
    const { section, bar, i, symbol } = target.events[view.pos ?? 0];
    return { id: target.id, section, bar, i, symbol, strip, only: !!target.only, view: model.clean(view) };
  };
  const current = snapshot(song, neck, ui.strip);
  if (visit && (song.moved || song.over && !same(song.key, visit.song.key))) current.key = song.key;
  const parent = visit && snapshot(visit.song, visit.state, visit.strip);
  if ((parent || current).id !== store.song) return;
  keep({ playPlace: { v: 1, current, parent, passage: visit?.passage } });
  if (visit) rememberSong();
}
function reopenPlayPlace() {
  const saved = store.playPlace;
  if (!song || saved?.v !== 1 || unreadable() || !band.ready()) return;
  const restore = place => {
    if (place?.id !== song.id || !place.view || typeof place.view !== 'object') return false;
    // A passage can move independently of the parent. Rebuild that key
    // before checking the saved chord, without adding an edit to Undo.
    if (visit?.passage && place.key) {
      const { tonic, scale } = model.clean(place.key);
      if (tonic !== place.key.tonic || scale !== place.key.scale) return false;
      if (song.over && (tonic !== song.key.tonic || scale !== song.key.scale)) {
        if (!over.can(scale)) return false;
        openSong({ ...song.raw, form: rekeyTrack(song.form, tonic, scale) }, { visit: true, quiet: true });
      } else if (!song.over && tonic !== song.key.tonic) {
        openSong(song.raw, { tonic, visit: true, quiet: true });
      }
    }
    const pos = song.at(place.section, place.bar, place.i);
    if (pos < 0 || song.events[pos].symbol !== place.symbol) return false;
    const view = model.clean({ ...place.view, ...desk() });
    ui.strip = place.strip === 'key' ? 'key' : 'song';
    song.only = place.only === true;
    change({ ...view, pos }, 'back');
    return true;
  };
  if (!saved.parent) return restore(saved.current);
  if (!restore(saved.parent)) return;
  const { section, a, b } = saved.passage || {};
  if (![section,a,b].every(Number.isInteger) || !song.sections[section]?.bars[a] || !song.sections[section]?.bars[b]) return;
  ui.section = section;
  const win = saved.passage.win;
  if (win && !validWindow(win, bounds(whole(), state.tempo, section).filter(r => r.bar >= a && r.bar <= b).length)) return;
  openBars(a, b, false, win);
  if (!restore(saved.current)) leave();
}
function rememberSong() {
  if (!resume || written === 'null' || unreadable() || resume.unreadable()) return;
  if (resume.keep({ v: 1, page: null })) written = 'null';
}
function rememberPlace() {
  if (!resume || muted || unreadable() || resume.unreadable() || visit || pendingTop != null) return;
  if (!ex) {
    if (!ui.panel && ui.place === 'play' && !lent) rememberSong();
    return;
  }
  const page = rememberView(ex, loan?.state || state, reading?.r.id, position());
  if (!page || !decodePage(page)) return;
  const value = JSON.stringify(page);
  if (value === written) return;
  if (resume.keep({ v: 1, page })) written = value;
}
function songLink() {
  if (!song) return null;
  return el('p.resume', {}, el('button.link', { 'data-k': 'return-song', on: () => go('play') }, song.title));
}
function restorePlace() {
  if (muted || !shelves()) return;
  resume = record();
  const saved = resume.store.page;
  written = JSON.stringify(saved);
  if (asked.has('song') || /^#\//.test(location.hash) || ex || ui.panel || lent || going()) return;
  if (saved === null || (saved === undefined && previousSong && !resume.unreadable())) return reopenPlayPlace();
  const dest = decodePage(saved);
  if (!dest || unreadable()) return open({ id: 'library', firstVisit: true });
  reopen(dest);
}
function reopen({ id, o, reading: lesson, top }) {
  const part = { tonic: o.tonic, scale: o.scale, ...(o.tuning ? { tuning: o.tuning } : {}) };
  pendingTop = top;
  if (id === 'r:mine') strumOver(o, part);
  else showIdea(id, o, null, part);
  if (lesson) readHere(lesson);
  else finishScroll();
}
function finishScroll() {
  if (pendingTop == null) return;
  if (leaf()) leaf().scrollTop = pendingTop;
  pendingTop = null;
}
installNotes(stage, () => rememberView(ex, loan?.state || state, reading?.r.id, position()), page => reopen(decodePage(page)));
addEventListener('pagehide', () => { savePlayPlace(); rememberPlace(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) rememberPlace(); });

Promise.allSettled([loadedBook, loadedWords, loadedList, loadedSong]).then(restorePlace);
// An address after the page's own (#/practice/hear-degree) opens there, now or when it is typed in later.
{ const arrive = () => { if (!globalThis.STAGE_HOSTED && /^#\/./.test(location.hash)) goTo(location.hash); }; addEventListener('hashchange', arrive); if (/^#\/./.test(location.hash)) { const t = setInterval(() => { if (library && words_ && catalogue) { clearInterval(t); arrive(); } }, 60); setTimeout(() => clearInterval(t), 15000); } }
// The light: the same neck, path traced, when there is a graphics card for it. The flat one stays until the first picture has come in, and takes over again if the card drops out.
async function light(turn = '') {
  const { face: lit } = await import('./face.js' + turn), plain = board, gone = lit.dev.lost.then(i => { throw new Error('the graphics card went away. ' + i.message); }); gone.catch(() => {}); lit.inset(M.inset, true); lit.start(); lit.set(state, framed(scene), { view: true }); let left = 60; await Promise.race([lit.ready, gone, new Promise((_, no) => { const t = setInterval(() => { if (!document.hidden && !--left) { clearInterval(t); no(new Error('the light did not arrive')); } }, 1000); lit.ready.then(() => clearInterval(t)); })]).catch(e => { lit.end(); throw e; });
  board = lit; lead = clamp(innerWidth * innerHeight * devicePixelRatio ** 2 * 3e-8, .05, .2); lit.shown(seen); seen(lit.cur); lit.listen(loud); lit.strings(() => ex?.handLevels ? [] : band.playing() ? [...band.strings(model.instrument(state)).filter(x => !sound.strings().some(y => y.s === x.s)), ...sound.strings()] : sound.strings()); root.classList.add('lit'); document.body.dataset.ready = 'lit'; paint(); player.changed(false); const end = setTimeout(() => plain.end(), 900); gone.catch(e => { clearTimeout(end); plain.end(); console.info(e.message); lit.end(); board = flat($('flat')); board.shown(seen); root.classList.remove('lit'); board.start(); paint(); board.listen(loud); });
}
if (!asked.has('flat') && navigator.gpu) light().catch(e => { document.body.dataset.ready = 'plain'; console.info('Drawn flat: ' + e.message); }); else document.body.dataset.ready = 'plain';
