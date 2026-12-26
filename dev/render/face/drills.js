// One Shape's fourteen exercises, on this neck, with the app's own band behind them. The music, the words and the order are One Shape's (shape/*.js, copied unchanged); this says what the neck shows, what the band is handed, and what the player's guitar does on each beat.
// Four turns: hear it, play it, twist it, keep it. The question comes first, and its answer waits until the music has been round, or until it is asked for. Nothing is scored, timed or locked.
import './shape/theory.js'; import './shape/scene.js'; import './shape/exercises.js'; import * as model from './model.js'; import * as songs from './songs.js'; import { mod, show, parse } from './kit.js';
const O = globalThis.OneShape, X = O.theory, { EX, PATHS } = O.exercises, T = new X.Tuned(), isRun = X.isRun, nm = n => X.nameOf(n);
export const TURNS = ['Hear it', 'Play it', 'Twist it', 'Keep it'], KEEP = { shape: 'Same shape', notes: 'Same notes', key: 'Same key', hand: 'Hand stays put', rest: 'All but one note' };
export const list = Object.entries(EX).map(([id, x]) => ({ id, name: x.name, line: x.line, keep: KEEP[x.keep], bpm: x.bpm })), paths = PATHS;
// The style of the app's band that comes closest to the feel an exercise was written in, and who sits out so that the player is heard.
const STYLE = { drive: 'rock', soft: 'folk', fall: 'ballad', still: 'lofi', sway: 'slowblues', walk: 'neosoul', shuffle: 'shuffle' };
// What the exercise's guitar plays in a bar: beat, how hard, and which note of the grip counted up from the thickest string. (One Shape's own patterns.)
const FEEL = {
  drive: { strum: [[0, .82], [1, .5], [1.5, .4], [2.5, .5], [3, .58], [3.5, .4]] }, soft: { pick: [[0, 0, .74], [.5, 1, .5], [1, 2, .6], [1.5, 1, .46], [2, 0, .58], [2.5, 1, .46], [3, 2, .56], [3.5, 1, .44]] },
  fall: { pick: [[0, 0, .74], [0, 1, .66], [.5, 2, .46], [1.5, 2, .42], [2, 0, .5], [2, 1, .5], [2.5, 2, .44], [3.5, 2, .4]] }, still: { ring: [[0, .5], [2, .36]] },
  sway: { pick: [[0, 0, .72], [1 / 3, 1, .46], [2 / 3, 2, .5], [1, 1, .5], [4 / 3, 0, .44], [5 / 3, 1, .44], [2, 2, .56], [7 / 3, 1, .44], [8 / 3, 0, .44], [3, 1, .48], [10 / 3, 2, .46], [11 / 3, 1, .4]] },
  walk: { strum: [[0, .8], [1.5, .45], [2, .55], [3, .5]] }, shuffle: { strum: [[0, .74, .34], [5 / 3, .6, .22], [2, .5, .3]] },
};
const cache = new Map(), once = (k, f) => cache.has(k) ? cache.get(k) : (cache.set(k, f()), cache.get(k));

// ---- What the exercises say, bar by bar ----
export function stages(id) { let last = null; const S = EX[id].stages; return S.map((s, i) => { const o = { guitar: ['on', 'trade', 'on', 'off'][i], shown: i === 3 ? 'roots' : 'all', band: 'all', ...s }; o.bars = s.bars || (i === 3 ? S[0].bars : last); if (s.line) o.bars = o.bars.map((b, k) => ({ ...b, line: s.line[k] })); last = o.bars; return o; }); }
export function bar(id, b, k = 0, keep) {      // from the written bar to what the neck, the band and the lead need. k: frets up from the written key
  const x = EX[id], o = typeof b === 'string' ? { grip: b } : b, key = { note: X.note(x.key), minor: !!x.minor }, mv = T.mover(k, key), st = T.shift(o.run ? T.run(o.run) : T.held(o.grip, x.hold ? { hold: x.hold } : {}), k, key); st.keep = keep || x.keep;
  const [, r, sfx] = (o.chord || o.grip.split(' ')[0]).match(/^([A-G][♯♭]?)(.*)$/), root = mv(X.note(r)); return { st, name: o.name || nm(root) + sfx, chord: { note: root, sfx }, line: o.line ? o.line.split(',').map(t => { const [a, at] = t.trim().split(' '), [s, f] = at.split(':').map(Number); return { b: +a, s: T.N - s, f: f + k }; }) : null, bare: o.bare || x.bare };
}
const Q = { '': 'maj', m: 'min', '°': 'dim', '+': 'aug', '(maj7)': 'maj7', 'm(maj7)': 'mmaj7', maj7: 'maj7', 7: '7', m7: 'm7', m6: 'm6', 5: '5', 'm7♭5': 'm7b5' };
// The same bars as a song for the band, without a guitarist: that chair is the player's.
export function backing(id, bars, k, { bpm, drums, loop }) {
  const x = EX[id], tonic = X.rootNote(X.pcOf(X.note(x.key)) + k, x.minor ? [0, 3, 7] : [0, 4, 7]), home = X.pcOf(tonic); return loop({ title: x.name, name: x.name, tonic: nm(tonic), scale: x.minor ? 'minor' : 'major', bars: bars.map(b => songs.numeral({ root: mod(X.pcOf(b.chord.note) - home, 12), q: Q[b.chord.sfx] ?? 'maj' })), style: STYLE[x.feel], tempo: bpm, meter: x.feel === 'sway' ? '12/8' : '4/4', parts: { gtr: false, keys: !drums && x.feel !== 'still', bass: !drums } });
}
// The guitar's notes in one bar: { b (beat), s, f, d (beats), v }.
export function hands(id, b) {
  const F = FEEL[EX[id].feel], on = T.notes(b.st).filter(x => x.ok), notes = on.filter(x => !x.drone).sort((a, z) => a.s - z.s), drones = on.filter(x => x.drone), out = [], hit = (x, at, v, d = 1.6) => out.push({ b: at, s: x.s, f: x.f, d, v });
  if (F.ring) for (const [at, w] of F.ring) for (const d of drones) hit(d, at, w, 2); if (b.line) b.line.forEach((a, j) => { const x = on.find(z => z.s === a.s && z.f === a.f), end = (b.line[j + 1] || { b: 4.4 }).b; if (x) hit(x, a.b, a.b ? .74 : .9, end - a.b); });
  else if (F.pick) { const l = notes.concat(drones); for (const [at, k, w] of F.pick) hit(l[Math.min(l.length - 1, l.length > 3 && k ? k + (at % 2 >= 1 && k === 2 ? 1 : 0) : k)], at, w); }
  else for (const [at, w, long] of F.strum || []) { const l = at && at % 1 && !long && notes.length > 2 && !drones.length ? notes.slice(-2) : notes.concat(drones).sort((a, z) => a.s - z.s); l.forEach((x, j) => hit(x, at + j * .02, w, long || 1.2)); } return out;
}

// ---- What the neck shows ----
export function picture(st, b, { from, seen = 'all', title, caption, how = {} } = {}) {
  const base = once([st.hand, st.top, st.spacing].join(), () => model.scene(model.clean({ inst: 'guitar', tuning: 'standard', capo: 0, hand: st.hand, top: st.top, spacing: st.spacing, tab: 'neck', show: 'root', tonic: 'C', scale: 'major', box: null, octaves: false }))), m = from && !b.bare ? O.marks(T, from.st, b.st, how) : null, sc = O.scene(T, b.st, m, { cover: seen === 'roots' ? 'roots' : seen === 'none' ? 'nothing' : false, letters: st.labels === 'notes' });
  return { ...base, title, caption, notes: sc.notes.map(({ id, from: _, ...n }) => ({ ...n, name: n.name, label: n.label ?? '', sub: st.labels === 'both' ? n.name : null })), ink: sc.ink.map(l => ({ ...l, w: .42, a: .55 })), key: [], ahead: [], plays: [] };
}

// ---- One exercise, going ----
export class Drill {
  // app: { state, change, band, pluck, stopNotes, now, saved, save, refresh, tempo }
  constructor(app, id) { this.app = app; this.kind = 'drill'; this.id = id; this.x = EX[id]; this.name = this.x.name; this.S = stages(id); this.k = 0; this.nudged = false; const p = PATHS.find(q => q.id === app.path && q.stops.includes(id)) ?? PATHS.find(q => q.stops.includes(id)); this.path = p; this.reach = this.span(this.S[3]); this.still = this.reach[0] === 0 || this.S[3].bars.some(b => bar(id, b).st.drone); this.i = 0; this.turn = 0; this.s = this.S[0]; this.text = this.s.ask; this.guitar = 'on'; this.shown = 'all'; this.pick = null; this.fresh = new Set(); this.found = []; this.ways = new Map(); this.make(); }
  span(s) { const f = [...s.bars, ...(s.swap || [])].flatMap(b => T.lay(bar(this.id, b).st).filter(y => y.ok && !y.drone).map(y => y.f)); return [Math.min(...f), Math.max(...f)]; }
  /** The words were written for one place on the neck. Moved, they say how to read them. */
  get moved() { const d = this.k; if (!d || !/\d|\b[A-G][♯♭]?\b/.test(this.text)) return ''; const n = Math.abs(d); return ` (You moved it ${d > 0 ? 'up' : 'down'} ${n} ${n === 1 ? 'fret' : 'frets'}. These words are for ${nm(X.note(this.x.key))}${this.x.minor ? 'm' : ''}: ${d > 0 ? 'add' : 'take'} ${n} ${d > 0 ? 'to' : 'from'} any fret in them, and home is ${this.key}.)`; }
  get total() { return this.bars.length; } get playing() { return !!this.on; }
  kept() { const y = this.app.saved(this.id), s = this.S[3].swap; try { return y && s && Number.isInteger(y.k) && y.bpm >= 40 && y.bpm <= 240 && y.pick.length && y.pick.every((j, i) => bar(this.id, s[j], y.k).name === y.names[i]) ? y : null; } catch { return null; } }
  to(i, quiet) {
    const was = this.on; this.stop(true); const s = this.s = this.S[i]; this.turn = i; this.guitar = s.guitar; this.shown = s.shown; this.found = []; this.ways = new Map(); this.told = false; this.pair = null; this.choose = null; this.fresh = new Set(); this.i = 0; this.was = null; if (i !== 3) this.k = 0; const y = i === 3 ? this.kept() : null; this.pick = null;
    if (s.swap) { const key = b => b.run ? b.chord : b.grip || b, all = s.swap.map(key); this.pick = y ? y.pick.slice() : s.bars.map(b => all.indexOf(key(b))); if (y) this.k = y.k; } this.make(); this.text = s.ask; this.open = !!s.open; this.home = s.open ? bar(this.id, s.open, 0, 'rest') : null; this.free = this.home; if (!this.nudged) this.app.tempo(y ? y.bpm : i && this.x.slow || this.x.bpm); if (was && !this.open) this.play(); else if (!quiet) this.app.refresh();
  }
  make() { this.bars = (this.pick ? this.pick.map(j => this.s.swap[j]) : this.s.bars).map(b => bar(this.id, b, this.k, this.s.keep)); }
  scene(st) {
    if (this.open) return picture(st, this.free, { from: this.free !== this.home ? this.home : null, title: this.free === this.home || this.odd ? this.home.name : this.freeName, caption: this.text }); const b = this.bars[this.i] ?? this.bars[0], share = b.st.keep === 'notes' && isRun(b.st.hold) && this.bars.find(z => JSON.stringify(T.lay(z.st)) !== JSON.stringify(T.lay(b.st))), seen = this.fresh.has(this.i) ? 'all' : this.shown;
    return picture(st, b, { from: share || this.was, seen, title: b.name, caption: this.text + this.moved, how: { ds: b.st.keep === 'shape' && this.was?.st.base != null ? b.st.base - this.was.st.base : 0 } });
  }
  reveal() { if (!this.s.tell || this.told) return; this.told = true; this.text = this.s.tell; this.app.refresh(); }
  step(d) { if (this.on) return; this.show(mod(this.i + d, this.bars.length)); this.ring(); }
  show(i) { this.was = i === this.i ? null : this.bars[this.i]; this.i = i; this.app.change({ leg: i }, 'follow'); }
  ring() { const b = this.open ? this.free : this.bars[this.i], l = b.line ? hands(this.id, b).filter(x => x.b === 0).slice(-1) : hands(this.id, { ...b, line: null }).filter((x, _, a) => a.findIndex(y => y.s === x.s) === a.indexOf(x)).sort((a, z) => a.s - z.s); this.app.pluck((b.line ? l : T.lay(b.st).filter(x => x.ok).sort((a, z) => a.s - z.s).map(x => ({ s: x.s, f: x.f }))).map((x, j) => ({ s: x.s, f: x.f, t: j * .018, v: .74, d: 2.6 }))); }

  // ---- The band behind it ----  The guitar's notes are booked against the band's own beat, a breath ahead, so that the two can never drift.
  form() { const l = this.pair == null ? this.bars : [this.bars[this.pair], this.bars[(this.pair + 1) % this.bars.length]]; return backing(this.id, l, this.k, { bpm: this.app.state().tempo, drums: this.s.band === 'drums', loop: this.app.band.loop }); }
  async play() {
    if (this.open) { this.open = false; const l = this.found.slice(-3); if (this.s.doors) this.bars = (l.length ? l : ['Am']).flatMap(n => [this.home, { ...this.home, st: l.length ? this.ways.get(n) : T.held('Am 5-5-5 @3'), name: n, chord: this.nameOf_(n) }]); this.reopen = true; }
    const mine = this.on = {}; this.i = 0; this.was = null; this.round = 0; this.count = 0; this.done = -1; this.app.refresh(); const ok = await this.app.band.play(this.form(), { tempo: this.app.state().tempo, countIn: true }); if (this.on !== mine) return; if (!ok) { this.stop(); this.app.sorry(); return; } this.clock = setInterval(() => this.tick(), 20);
  }
  nameOf_(n) { const [, r, sfx] = n.match(/^([A-G][♯♭]?)(.*)$/); return { note: X.note(r), sfx }; }
  stop(quiet) { if (!this.on) return; clearInterval(this.clock); this.on = null; this.app.band.stop(); this.app.stopNotes(); this.was = null; if (this.reopen) { this.reopen = false; this.open = true; this.free = this.home; this.make(); } if (!quiet) this.app.refresh(); }
  at(n) { return this.pair == null ? n % this.bars.length : (this.pair + n % 2) % this.bars.length; }      // which of the bars the band's nth bar is
  mine(n) { const round = Math.floor(n / (this.pair == null ? this.bars.length : 2)); return this.guitar === 'off' || this.guitar === 'trade' && round % 2 === 1; }
  tick() {
    if (!this.on) return; if (!this.app.band.playing()) { if (!this.app.band.busy()) this.stop(); return; } const g = this.app.band.grid(); if (!g) return; const beat = g.beat - g.count, to = beat + .12 / g.spb; if (this.done < 0) this.done = -.01;
    for (let n = Math.max(0, Math.floor(this.done / 4)); n * 4 <= to; n++) { if (this.mine(n)) continue; for (const x of hands(this.id, this.bars[this.at(n)])) { const at = n * 4 + x.b; if (at > this.done && at <= to) this.app.pluck([{ ...x, at: g.now + Math.max(.004, (at - beat) * g.spb), d: x.d * g.spb }]); } } this.done = Math.max(this.done, to);
    const heard = beat + (.04 - this.app.late()) / g.spb, n = Math.floor(heard / 4), b = Math.floor(mod(heard, 4)); if (n < 0) return this.app.beat(-1, Math.floor(heard + g.count)); if (n !== this.n || this.i !== this.at(n)) { const fresh = this.i; this.n = n; this.count = n; if (n && fresh !== this.at(n)) this.fresh.delete(fresh); const before = this.i; this.i = this.at(n); this.was = n ? this.bars[before] : null; this.app.change({ leg: this.i }, 'follow'); const len = this.bars.length; if (n === (this.s.after || (len > 7 || len * 4 * g.spb > 15 ? len : 2 * len))) this.reveal(); this.app.turnOf(); } this.app.beat(this.i, b);
  }
  // A change while it goes: the same bars in another key, tempo or order go on without a break; a different number of bars starts again.
  again() { this.make(); if (this.on) this.app.band.edit(this.form()); this.keep(); this.app.refresh(); }
  loopPair(i) { this.pair = this.pair === i ? null : i; const on = this.on; this.stop(true); this.i = i; if (on) this.play(); else this.app.refresh(); }

  // ---- The four bars that are yours ----
  press(i) {      // a bar pressed under the neck
    if (this.s.open && this.s.doors && !this.on) { const n = this.found[i]; if (n) { this.free = { ...this.home, st: this.ways.get(n), name: n }; this.freeName = n; this.app.change({}, 'follow'); this.ring(); this.homeward(); } return; }
    if (this.s.swap) { this.choose = this.choose === i ? null : i; if (!this.on) { this.show(i); this.ring(); } return this.app.refresh(); } if (this.on) return this.loopPair(i); this.show(i); this.ring(); this.app.refresh();
  }
  swap(j) { const i = this.choose; if (i == null) return; this.pick[i] = j; this.fresh.add(i); this.again(); if (!this.on) { this.i = i; this.was = null; this.app.change({ leg: i }, 'follow'); this.ring(); } }
  up(d) { const max = T.top - this.reach[1], min = 1 - this.reach[0]; this.k += d; if (this.k > max) this.k = min; if (this.k < min) this.k = max; this.again(); if (!this.on) this.ring(); }
  keep() { if (this.turn === 3 && this.pick) this.app.save(this.id, { pick: this.pick, k: this.k, bpm: this.app.state().tempo, names: this.bars.map(b => b.name) }); }
  written() { const one = b => { const l = T.lay(b.st).filter(x => x.ok).sort((a, z) => a.s - z.s); return isRun(b.st.hold) ? `${b.name}: over the box at fret ${T.lay(b.st).find(x => x.s === 0).f}` : `${b.name}: ` + l.map(x => `string ${T.N - x.s} ${x.f ? 'fret ' + x.f : 'open'}`).join(', '); }; return `${this.name}\n${this.bars.map((b, i) => `${i + 1}. ${one(b)}`).join('\n')}\nRound and round, ${this.app.state().tempo} beats a minute.\nShow me what you did with it.`; }
  get key() { return nm(X.rootNote(X.pcOf(X.note(this.x.key)) + this.k, this.x.minor ? [0, 3, 7] : [0, 4, 7])) + (this.x.minor ? 'm' : ''); }
  get next() { const l = this.path?.stops ?? [], i = l.indexOf(this.id); return this.turn < 3 ? { turn: this.turn + 1, name: TURNS[this.turn + 1] } : l[i + 1] ? { id: l[i + 1], name: EX[l[i + 1]].name } : null; }
  get small() { const s = this.s, src = this.pick && this.pick.map(j => bar(this.id, s.swap[j]).name).join(' '); return s.small && (!s.when || s.when === src) ? s.small : this.turn === 0 ? this.x.small || '' : this.turn === 1 ? 'One change tripping you? While it plays, press its bar. That one and the next go round until you press it again.' : this.turn === 3 && s.swap && this.shown !== 'all' ? 'Some notes are hidden on purpose. Shown brings them back.' : ''; }

  // ---- A free turn ----  The neck lets go of one note at a time: press one fret beside it, and it moves there. It says what the chord became, then comes home.
  touch(s, f, asking) {
    if (!this.open) return false; const n = T.notes(this.home.st).find(x => x.ok && x.s === s && Math.abs(x.f - f) === 1), st = n && T.pull(this.home.st, n.slot, f - n.f); if (!st || asking) return !!st; clearTimeout(this.back); const t = T.title(st), name = t.odd || t.sfx === '?' ? null : t.root + t.sfx; this.free = { ...this.home, st, name }; this.odd = !name; this.freeName = name;
    if (this.s.find) { if (name === this.s.find) { this.told = true; this.text = this.s.tell; this.app.refresh(); this.ring(); this.back = setTimeout(() => { if (this.open) { this.open = false; this.play(); } }, 1900); return true; } this.text = name ? `That made ${name}. Worth remembering, but not the one we’re after. Try another note.` : 'No common name for that one. Try another note.'; }
    else { const d = this.s.doors.find(x => x === name) || name, isNew = d && !this.found.includes(d); if (d) this.ways.set(d, st); if (isNew) this.found.push(d); const left = this.s.doors.length - this.found.length; if (!left || this.told) { this.told = true; this.text = this.s.tell; } else this.text = `${name}: ${/m$/.test(name || '') ? 'a minor chord, from a note pushed up' : 'a major chord, from a note let down'}. ${isNew ? ['', 'One door left.', 'Two doors left.', 'Three doors left.', 'Four doors left.', 'Five doors left.'][left] : 'You’ve been through that one.'}`; }
    this.app.refresh(); this.ring(); this.homeward(); return true;
  }
  // The same by dragging: the note is taken by its piece and let go a fret up or down.
  drop(s, from, to) { return Math.abs(to - from) === 1 && !!this.open && T.notes(this.home.st).some(x => x.ok && x.s === s && x.f === from) && this.touch(s, to); }
  homeward() { clearTimeout(this.back); this.back = setTimeout(() => { if (this.open) { this.free = this.home; this.app.change({}, 'follow'); this.app.refresh(); } }, 2300); }
  end() { clearTimeout(this.back); this.stop(true); }
}
