// A song is what you decided. The band's notes are worked out from it each time,
// so an edit changes what depends on it and leaves the rest alone.
import { T, chord, parseKey, mod, nameIn, degOf } from './theory.mjs';
import { parse, show, transpose, replaceChord } from './chart.mjs';
import { compose, rehearse, holdsOne, fluent, playersOf } from './ensemble.mjs'; import { sounds, balanced } from './people/live.mjs';
import { improvising } from './solo.mjs';
import { thinking } from './fluent/theme.mjs';
import { support } from './fluent/support.mjs';
import { perform } from './feel.mjs';
import { styleOf } from './styles.mjs';
import { sheetFor, desk2 } from './mix.mjs';
import { strip, sing } from './players.mjs';
import { recolour, carry, ABOUT } from './modes.mjs';
import { pairScore, firstHalf } from './pairs.mjs';
import { sound as sane, written, lift } from './own.mjs'; import { tasteOf, holds } from './choices.mjs'; import { native } from './idiom.mjs'; import { plainly } from './gentle.mjs';

export const VERSION = 1;
const START = {
  v: VERSION, title: '', text: '', key: null, meter: '4/4', group: null, bpm: 0, style: 'rock', seed: 1,
  controls: { space: .5, variation: .5, energy: .5 }, crew: null, cast: {}, quiet: {}, yours: null, direct: {}, sound: {},
  locks: {}, fixed: [], handed: [], beat: null, fill: null, hook: null, melody: null, clash: {}, insert: [], form: null, rhythms: {}, edits: [],
  loop: false, ending: true, tune: true, soloist: null, seconds: 110, blocks: null, pace: null, exact: false, approach: 'talk', stay: false, level: {}, fader: {}, desk: {}, taste: null, pair: null, ease: 0, chosen: null,
};
/** What decides who plays: another style, count or seed brings other people. Another key, scale, tempo or chord doesn't. */
const sameBand = d => [d.style, d.seed, d.meter, d.group || ''].join('|');
/** A page that stops and starts again hands over the song, not whom it was chosen for. When it is the song that was just playing, the same people sit down again. */
export const resumed = (doc, was) => was?.chosen && !doc.chosen && ['text', 'key', 'style', 'seed', 'meter', 'group'].every(k => (doc[k] ?? null) === (was[k] ?? null)) ? { ...doc, chosen: was.chosen } : doc;
/** The second half of a pair moves with the first, on the same home note. */
const spellKey = (k, by, home) => { const mode = parseKey(k).mode; return home.name.split(' ')[0] + ' ' + mode; };
const copy = x => JSON.parse(JSON.stringify(x)), LANES = 'KSXLHROCTMFBPQYZUVWIJ';
export const NAME = { drums: 'drums', bass: 'bass', gtr: 'rhythm guitar', gtrR: 'second take', gtr2: 'second guitar', gtr3: 'harmony guitar', keys: 'keys', keys2: 'second keys', lead: 'lead', you: 'you' };
/** Separate defaults for each way of using the same music. */
export const MODES = {
  study: { label: 'Harmony study', controls: { space: .75, variation: .1, energy: .35 }, blocks: 3 },
  rhythm: { label: 'Rhythm study', controls: { space: .6, variation: .15, energy: .5 }, tune: false, blocks: 3 },
  loop: { label: 'Practice loop', controls: { space: .7, variation: 0, energy: .45 }, tune: false, loop: true, ending: false, blocks: 2 },
  practice: { label: 'Practice a scale', controls: { space: .7, variation: .4, energy: .5 }, tune: false, loop: true, ending: false, stay: true, seconds: 180 },
  track: { label: 'Backing track', controls: { space: .5, variation: .5, energy: .5 } },
  jam: { label: 'Play together', controls: { space: .6, variation: .6, energy: .45 }, seconds: 360, loop: true, ending: false },
};

/** What a section is called when there is no tune in it. */
const PLAIN = { state: 'Groove', open: 'Light', open2: 'Building', lift: 'Lift', break: 'Breakdown', stop: 'Stops', return: 'Full groove', peak: 'Everything' };

/** When the soloist plays. `trade`: four bars, then four bars for you. `whole`: from the first bar of the groove to the last. */
export const SOLOISTS = { trade: 'trades four bars with you', whole: 'plays all the way through' };
const turns = (s, how) => {
  const B = s.tl.bars.filter(b => !['intro', 'end'].includes(b.sec.role)); if (!B.length) return []; const out = []; if (how === 'whole') { for (let i = 0; i < B.length; i += 16) { const L = B.slice(i, i + 16); if (L.length < 8 && out.length) out.at(-1)[1] = L.at(-1).at + L.at(-1).len; else out.push([L[0].at, L.at(-1).at + L.at(-1).len]); } return out; } // sixteen bars at a time, each with a climb of its own
  for (let i = 0; i + 4 <= B.length; i += 8) out.push([B[i].at, B[i + 3].at + B[i + 3].len]); return out;
};

export class Song {
  constructor(doc = {}, { drummers = null } = {}) {
    this.drummers = drummers; this.solos = new Map(); this.origins = new Map();
    this.doc = { ...copy(START), ...copy(doc), controls: { ...START.controls, ...doc.controls } };
    this.doc.bpm ||= styleOf(this.doc.style).bpm || 120;
    this.doc.key ||= this.chart.key.name;
    this.first = copy(this.doc); this.past = []; this.check();
  }
  get chart() { const d = this.doc; return parse(d.text, { key: d.key, meter: d.meter, group: d.group, bpm: d.bpm, title: d.title }); }
  get style() {
    const d = this.doc, s = styleOf(d.style);
    if (d.beat) return { ...s, noDrums: false, drums: { bucket: null, floor: true, cells: [{ id: 'your beat', cell: d.beat, w: 1, e: [0, 1] }], fill: d.fill } };
    return d.fill ? { ...s, drums: { ...s.drums, fill: d.fill } } : s;
  }
  options(extra = {}) {
    const d = this.doc, pick = k => d[k];
    return {
      chart: this.chart, style: this.style, ending: d.ending && !d.loop, insert: d.insert.length ? d.insert : null, drummers: this.drummers,
      ...Object.fromEntries(['seed', 'controls', 'approach', 'loop', 'seconds', 'blocks', 'pace', 'form', 'hook', 'melody', 'cast', 'locks', 'fixed', 'handed', 'crew', 'direct', 'clash', 'tune', 'stay', 'taste', 'ease', 'rhythms'].map(k => [k, pick(k)])), ...(c => c ? { first: c, seed: c.seed } : {})(this.chosenFor()), ...extra,
    };
  }
  /** Each chord edit is replayed on the performance before it, so only its neighbors move. */
  score(extra = null) { if (extra && !this.doc.pair) return compose(this.options(extra)); const g = this.steps(); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
  /** The same work in small steps, for when a band is already playing. */
  *steps() {
    const doc = this.doc, wants = !!(fluent && doc.soloist); if (this.made && (this.made.solo || !wants)) return this.made; const s = this.made || (yield* this.written(doc)), spans = fluent && doc.soloist ? turns(s, doc.soloist) : []; if (!spans.length) { if (this.doc === doc) this.made = s; return s; }
    const x = yield* this.joined(s, spans, doc, 0); if (this.doc === doc) this.made = x; return x;
  }
  /** The band as it was written, with a soloist in front of it. The solo is remembered, so a new tempo, sound or part doesn't make them start thinking again. */
  *joined(s, spans, doc, take) {
    const key = JSON.stringify([doc.text, doc.key, doc.meter, doc.group, doc.style, doc.seed, doc.stay, doc.soloist, doc.controls.space, doc.tune ? s.hook : 0, spans, take, tasteOf(doc.taste, doc.style)]), had = this.solos.get(key), x = { ...s, tracks: { ...s.tracks }, band: s, take };
    if (had) { x.tracks.lead = had.lead; x.solo = had.solo; if (doc.soloist === 'whole') support(x, spans.map(([a, z]) => ({ a, z })), had.solo.said, had.solo.notes); return x; }
    yield* improvising(x, { sing, fluent, seed: (doc.seed + take * 7919) % 1e6, spans, theme: doc.tune ? s.hook : null, strict: !!doc.stay, follow: doc.soloist === 'whole', tries: 18 }); this.solos.set(key, { lead: x.tracks.lead, solo: x.solo }); if (this.solos.size > 12) this.solos.delete(this.solos.keys().next().value); return x;
  }
  /** What the band goes by the next time round. The people it learned from play on from where they were; the old band keeps an edited song as it stands. */
  later(pass) { const d = this.doc, o = this.options({ pass }); if (!d.edits.length) return o; if (pass && this.players()) { o.first ||= { chart: parse(d.edits[0].text, { key: d.key, meter: d.meter, group: d.group, bpm: d.bpm }), seed: d.seed }; return o; } o.keep = { score: this.score(), near: new Set() }; return o; }
  /** The same band with another solo in front of it, for the next time round. */
  *another(take) {
    const doc = this.doc; let s = this.made?.band; if (!s || !fluent || !doc.soloist) return null; const spans = turns(s, doc.soloist); if (!spans.length) return null;
    if (s.people && take) { const g = rehearse(this.later(take)); let r = g.next(); while (!r.done) { yield; r = g.next(null); } s = r.value; } return yield* this.joined(s, spans, doc, take);
  }
  /** Work out the longer tunes this song could have, a little at a time. Answers true when there is something new to play, and the song is then made again with it. */
  *dream() {
    const doc = this.doc, s = this.made?.band || this.made; let fresh = false; for (const o of s?.wants || []) { const g = thinking(o); let r = g.next(); while (!r.done) { yield; r = g.next(); } fresh ||= !!r.value; } if (!fresh || this.doc !== doc) return false; this.prior = null; this.made = null; return true;
  }
  *written(doc) {
    if (doc.pair) return pairScore(doc, this.chart, this.options()); // two halves of one performance
    const E = doc.edits, run = function* (o) { const g = rehearse(o); let r = g.next(); while (!r.done) { yield; r = g.next(null); } return r.value; }, past = this.prior?.made && (this.prior.made.band || this.prior.made);
    const at = text => parse(text, { key: this.doc.key, meter: this.doc.meter, group: this.doc.group, bpm: this.doc.bpm }), texts = [...E.map(e => e.text), this.doc.text]; const p = this.prior, rest = d => { const { text, edits, quiet, yours, title, sound, exact, level, fader, soloist, ...o } = d; return JSON.stringify(o); };
    if (past && p.doc.text === doc.text && JSON.stringify(p.doc.edits) === JSON.stringify(E) && rest(p.doc) === rest(doc)) return past; const first = yield* this.origin(run); if (!E.length) return yield* run(this.options(first && { first })); const on = p?.made && p.doc.edits.length < E.length && p.doc.text === texts[p.doc.edits.length] && JSON.stringify(p.doc.edits) === JSON.stringify(E.slice(0, p.doc.edits.length)) && rest(p.doc) === rest(doc) ? p.doc.edits.length : 0;
    let s = on || p?.made && !p.doc.edits.length && p.doc.text === texts[0] && rest(p.doc) === rest(doc) ? past : yield* run(this.options({ chart: at(texts[0]), ...(first && { first }) })); // only the newest change is new work
    for (const [i, e] of E.entries()) { if (i < on) continue; const c = at(texts[i + 1]), n = c.bars.length; s = yield* run(this.options({ chart: c, hook: this.doc.hook || s.hook, keep: { score: s, near: new Set([(e.bar + n - 1) % n, e.bar, (e.bar + 1) % n]) } })); } return s;
  }
  /** The performance this one goes back to, when the old band plays: what everybody did over the chart they were chosen for. People from the book look after that themselves. */
  *origin(run) {
    const c = this.chosenFor(); if (!c || this.players()) return c; const { key, text, seed, chosen, edits, hook, fixed, handed, melody, quiet, title, sound, level, fader, exact, yours, soloist, ...rest } = this.doc, id = JSON.stringify([chosen.key, chosen.text, chosen.seed, rest]); let score = this.origins.get(id);
    if (!score) { score = yield* run(this.options({ chart: c.chart, first: null, hook: null, fixed: [], handed: [], melody: null })); this.origins.set(id, score); if (this.origins.size > 3) this.origins.delete(this.origins.keys().next().value); } return { ...c, score };
  }
  /** What everyone plays through and how loud. `fader` is what you set by hand; a page with a desk of its own leaves it out here and moves it there. */
  sheet({ faders = true } = {}) {
    const d = this.doc, s = this.hands(this.instruments()), move = n => { const k = n === 'gtrR' ? 'gtr' : n === 'gtr3' ? 'gtr2' : n; return (d.sound[k] ? d.level[k] || 0 : 0) + (faders ? d.fader[k] || 0 : 0); }; if (!Object.keys(s.ch).some(move)) return s;
    return { ...s, ch: Object.fromEntries(Object.entries(s.ch).map(([n, c]) => [n, move(n) ? { ...c, gain: (c.gain || 0) + move(n) } : c])) };
  }
  /** Whether every note has several recordings, and which side of a doubled guitar somebody is on (dsp/takes.mjs). */
  hands(s) { const d = this.doc; if (d.pair || !holds(tasteOf(d.taste, d.style).takes, d.style)) return s; /* the two halves of an idea pair are the same down to the recording */ return { ...s, ch: Object.fromEntries(Object.entries(s.ch).map(([n, c]) => [n, { ...c, takes: true, ...(s.ch.gtrR && (n === 'gtr' || n === 'gtrR') ? { side: n === 'gtr' ? 0 : 1 } : {}) }])) }; }
  instruments() {
    const d = this.doc, own = styleOf(d.style), known = tasteOf(d.taste, d.style).idiom ? native(own) : own, st = d.ease ? plainly(known) : known, who = this.players(), more = who && sounds(who, st), base = sheetFor(st, d.sound, more), extra = Object.fromEntries(written(d.form).filter(w => !base.ch[w]).map(w => [w, { drums: 'rock', bass: 'finger', keys: 'piano', keys2: 'syn:pad' }[w] || (st.heavy ? 'METAL' : 'CLEAN')])), s = Object.keys(extra).length ? sheetFor(st, d.sound, { ...more, ...extra }) : base; const add = x => ({ ...x, ch: { ...x.ch, ...Object.fromEntries(Object.keys(extra).filter(w => s.ch[w]).map(w => [w, s.ch[w]])) } }); if (who) { const was = desk2.studio; let plain = s; if (was) { desk2.studio = false; try { plain = sheetFor(st, d.sound, sounds(who, st)); } finally { desk2.studio = was; } } return add({ ...s, ch: balanced(who, s.ch, plain.ch) }); } if (!d.stay || d.tune || !s.ch.gtr2) return s;
    // The second guitar was set to carry a tune. When the lead is you, it steps back and to the side.
    const g = s.ch.gtr2, back = holdsOne(st) ? 6.5 : 4, side = g.pan < 0 ? -1 : 1; return { ...s, ch: { ...s.ch, gtr2: { ...g, gain: (g.gain || 0) - back, pan: side * Math.max(.5, Math.abs(g.pan || 0)), room: Math.min(.8, (g.room ?? .4) * 1.25) } } };
  }
  /** The chart the players were chosen for, when the key, the scale or the chords have changed since. They stay, so that what you hear change is the scale and not the band. */
  chosenFor() { const d = this.doc, c = d.chosen; return c && c.of === sameBand(d) ? { chart: parse(c.text, { key: c.key, meter: d.meter, group: d.group, bpm: d.bpm }), seed: c.seed } : null; }
  /** Whom the band learned this song from, when it did. */
  players() { if (this.known?.doc !== this.doc) this.known = { doc: this.doc, who: this.doc.pair ? playersOf(firstHalf(this.doc, this.chart, this.options())) : playersOf(this.options(this.doc.edits.length && !this.chosenFor() ? { chart: parse(this.doc.edits[0].text, { key: this.doc.key, meter: this.doc.meter, group: this.doc.group, bpm: this.doc.bpm }) } : {})) }; return this.known.who; }
  /** Players you muted or took over stay in the plan. They just don't sound. */
  silent() { const d = this.doc, m = Object.keys(d.quiet).filter(k => d.quiet[k]); if (d.yours) m.push(d.yours); if (m.includes('gtr')) m.push('gtrR'); return [...new Set(m)]; }
  events(o = {}) { return perform(this.score(), { exact: this.doc.exact, ...o, mute: [...(o.mute || []), ...this.silent()] }); }

  // ─── changes ─────────────────────────────────────────────────────────────
  set(patch, why = '') {
    const was = copy(this.doc), next = { ...this.doc, ...(patch.text != null && !patch.edits ? { edits: [] } : {}), ...copy(patch) };
    if (patch.bpm != null && !('pace' in patch)) next.pace = null;
    if (patch.controls) next.controls = { ...was.controls, ...patch.controls };
    if (patch.chosen === undefined) { const same = ['style', 'meter', 'group'].every(k => next[k] === was[k]), moved = next.key !== was.key || next.text !== was.text && next.edits.length <= was.edits.length; if (same && moved) next.chosen = { ...(was.chosen?.of === sameBand(was) ? was.chosen : { key: was.key, text: was.edits[0]?.text ?? was.text, seed: was.seed }), of: sameBand(next) }; else if (next.chosen && next.chosen.of !== sameBand(next)) next.chosen = null; }
    // Who is heard, and on what, never changes what was written. The score is only made again when the music changes.
    const made = this.made, same = Object.keys(next).every(k => ['quiet', 'yours', 'title', 'sound', 'exact', 'level', 'fader'].includes(k) || JSON.stringify(next[k]) === JSON.stringify(was[k]));
    this.doc = next; this.made = same ? made : null; if (made) this.prior = { doc: was, made };
    try { this.check(); } catch (e) { this.doc = was; this.made = made; throw e; }
    this.past.push({ was, why, made }); return this;
  }
  /** The song as it stands, for whoever is still playing it. */
  twin() { const s = Object.create(Object.getPrototypeOf(this)); return Object.assign(s, this, { doc: copy(this.doc), past: [] }); }
  undo() { const p = this.past.pop(); if (p) { this.doc = p.was; this.made = p.made || null; } return !!p; }
  restore() { return this.set(this.first, 'back to the original'); }
  mode(m) { if (!MODES[m]) throw Error('No mode called ' + m); const { label, ...o } = MODES[m]; return this.set({ loop: false, ending: true, tune: true, blocks: null, seconds: 110, stay: false, ...o }, label); }
  setChord(bar, slot, sym) {
    const c = this.chart, b = c.bars[bar];
    if (!b) throw Error(`There is no bar ${bar + 1}. The chart has ${c.bars.length}.`);
    if (!b.chords[slot]) throw Error(`Bar ${bar + 1} has ${b.chords.length} chord${b.chords.length > 1 ? 's' : ''}.`);
    chord(sym); const text = show(replaceChord(c, bar, slot, sym)), E = this.doc.edits, back = E.findIndex(e => show(parse(e.text, { key: this.doc.key, meter: this.doc.meter, group: this.doc.group, bpm: this.doc.bpm })) === text); // putting a chord back brings back what was played
    return this.set({ text: back < 0 ? text : E[back].text, edits: back < 0 ? [...E, { text: this.doc.text, bar }] : E.slice(0, back) }, `${b.chords[slot].sym} became ${sym} in bar ${bar + 1}`);
  }
  /** Bars can be added, taken out, moved, split and joined. The form is planned again around them. */
  rebar(change, why) { const c = this.chart, L = c.bars.map(b => ({ sec: b.sec, m: b.m, chords: b.chords.map(x => ({ ...x })) })), out = change(L); if (!out.length) throw Error('A song needs at least one bar.'); return this.set({ text: show({ ...c, bars: out }) }, why); }
  bar(n) { const b = this.chart.bars[n]; if (!b) throw Error(`There is no bar ${n + 1}. The chart has ${this.chart.bars.length}.`); return b; }
  addBar(after, sym = null) { const b = this.bar(after), s = sym || b.chords.at(-1).sym; chord(s); return this.rebar(L => [...L.slice(0, after + 1), { sec: b.sec, m: b.m, chords: [{ t: 0, d: b.len, sym: s }] }, ...L.slice(after + 1)], `a bar of ${s} after bar ${after + 1}`); }
  removeBar(n) { this.bar(n); if (this.chart.bars.length < 2) throw Error('This is the only bar left.'); return this.rebar(L => L.filter((_, i) => i !== n), `bar ${n + 1} taken out`); }
  moveBar(from, to) { this.bar(from); this.bar(to); return this.rebar(L => { const [x] = L.splice(from, 1); L.splice(to, 0, { ...x, sec: L[Math.min(to, L.length - 1)].sec }); return L; }, `bar ${from + 1} moved to ${to + 1}`); }
  /** A second chord halfway through the bar, on a beat that is counted. */
  splitBar(n, sym = null) { const b = this.bar(n), P = b.m.pulses, half = P[Math.ceil(P.length / 2)]; if (b.chords.length > 1) throw Error(`Bar ${n + 1} is already split.`); if (!half) throw Error(`Bar ${n + 1} is too short to split.`); const s = sym || b.chords[0].sym; chord(s); return this.rebar(L => L.map((x, i) => i === n ? { ...x, chords: [{ ...x.chords[0], d: half }, { t: half, d: b.len - half, sym: s }] } : x), `bar ${n + 1} split`); }
  joinBar(n) { const b = this.bar(n); return this.rebar(L => L.map((x, i) => i === n ? { ...x, chords: [{ ...x.chords[0], d: b.len }] } : x), `bar ${n + 1} is one chord`); }
  /** The same chords by number, in another mode on the same home note. */
  setMode(mode) { const x = recolour(this.chart, mode); return this.set({ text: x.text, key: x.key, hook: null, fixed: [], handed: [], melody: null, pair: null }, `the same chords in ${ABOUT[mode]?.label || mode}`); }
  /** On to another scale on the same home note, for practice: the chords go along as long as they still let you hear it. */
  nextScale(mode) { const x = carry(this.chart, mode, { style: this.doc.style, seed: this.doc.seed, group: this.doc.group }); return this.set({ text: x.text, key: x.key, hook: null, fixed: [], handed: [], melody: null, pair: null }, `on to ${ABOUT[mode]?.label || mode}`); }
  setKey(to) {
    const c = this.chart, k = parseKey(to), n = transpose(c, to), d = mod(k.pc - c.key.pc), by = d > 6 ? d - 12 : d, D = this.doc;
    const up = ns => ns?.map(x => x.m == null ? x : { ...x, m: x.m + by, s: undefined, f: undefined, fret: undefined });
    return this.set({
      text: show(n), key: n.key.name, edits: D.edits.map(e => ({ ...e, text: show(transpose(parse(e.text, { key: D.key, meter: D.meter, group: D.group, bpm: D.bpm }), to)) })), melody: D.melody && { ...D.melody, notes: up(D.melody.notes) },
      hook: D.hook && { ...D.hook, first: D.hook.first + by, made: up(D.hook.made) }, fixed: D.fixed.map(f => ({ ...f, notes: up(f.notes) })), handed: D.handed.map(h => ({ ...h, m: h.m + by })), ...(D.pair ? { pair: { ...D.pair, key: D.pair.key && spellKey(D.pair.key, by, n.key), point: D.pair.point?.map(p => mod(p + by)) ?? null } } : {}),
    }, 'key of ' + n.key.name);
  }
  setTempo(bpm) { return this.set({ bpm, pace: this.doc.pace || this.doc.bpm }, bpm + ' BPM'); } // faster or slower, it stays the same piece: the form was planned at `pace`
  /** Keep this player's pattern everywhere. */
  lock(who, id = null) {
    if (!id) { const L = this.score().ledger.filter(l => l.kind === 'parts' && l.picks[who]), p = L.find(l => l.role !== 'intro') || L[0]; if (!p) throw Error(`The ${NAME[who] || who} isn’t playing here, so there is nothing to lock.`); id = p.picks[who]; }
    return this.set({ locks: { ...this.doc.locks, [who]: id } }, `${NAME[who]} locked`);
  }
  unlock(who) { const { [who]: _, ...locks } = this.doc.locks; return this.set({ locks, fixed: this.doc.fixed.filter(f => f.who !== who) }, `${NAME[who]} free again`); }
  /** Keep these exact notes, and let everyone else play around them. */
  hold(who, bar, n = 1, change = null) {
    const s = this.score(), B = s.tl.bars, l = B[Math.min(B.length, bar + n) - 1];
    if (!B[bar]) throw Error(`There is no bar ${bar + 1}.`);
    const a = B[bar].at, z = l.at + l.len; let notes = (s.tracks[who] || []).filter(x => x.t >= a && x.t < z).map(x => ({ ...x, t: x.t - a }));
    if (change) notes = change(notes, z - a);
    return this.set({ fixed: [...this.doc.fixed.filter(f => !(f.who === who && f.bar < bar + n && f.bar + f.n > bar)), { who, bar, n, len: z - a, notes }] }, `${NAME[who]} held in bar ${bar + 1}`);
  }
  /** Move a pickup earlier or later. The rest of the band has to deal with it. */
  movePickup(who, bar, ticks) {
    const b = this.score().tl.bars[bar]; if (!b) throw Error(`There is no bar ${bar + 1}.`);
    const isPick = n => n.t >= b.at + b.len - T && n.t < b.at + b.len && (who !== 'drums' || 'KSTMF'.includes(n.lane)), pick = (this.score().tracks[who] || []).filter(isPick);
    if (!pick.length) throw Error(`The ${NAME[who]} ${who === 'drums' ? 'have' : 'has'} no pickup at the end of bar ${bar + 1}.`);
    const from = Math.min(...pick.map(n => n.t)) - b.at, to = from + ticks, last = Math.max(...pick.map(n => n.t + n.d)) - b.at + ticks;
    if (to < 0 || to >= b.len) throw Error(`Moving it that far would leave bar ${bar + 1}.`);
    return this.hold(who, bar, 1, ns => {
      const p = ns.filter(n => n.t >= b.len - T && (who !== 'drums' || 'KSTMF'.includes(n.lane))), rest = ns.filter(n => !p.includes(n));
      const clear = who === 'drums' ? rest.filter(n => !(n.t >= to && n.t < last && 'KSTMF'.includes(n.lane))) : rest.filter(n => n.t < to).map(n => n.t + n.d > to ? { ...n, d: to - n.t } : n);
      return [...clear, ...p.map(n => ({ ...n, t: n.t + ticks, hit: undefined })).filter(n => n.t < b.len)].sort((x, y) => x.t - y.t);
    });
  }
  take(who) { return this.set({ yours: who }, who ? `you play the ${NAME[who]} part` : 'the band has every part'); }
  /** These notes are yours. The chords leave them out in those bars: [{ bar, m }], counted along the form. */
  hand(list) { const B = this.score().tl.bars; for (const h of list) if (!B[h.bar]) throw Error(`There is no bar ${h.bar + 1}.`); return this.set({ handed: list }, list.length ? 'some of the notes are yours' : 'the band has every note'); }
  /** What somebody plays in a section, as a rhythm to change (own.mjs). */
  lift(who, section, bars) { return lift(this.score(), who, section, bars); }
  mute(who, on = true) { return this.set({ quiet: { ...this.doc.quiet, [who]: on } }, `${NAME[who]} ${on ? 'muted' : 'back'}`); }
  /** Louder or quieter than the mix has them, in decibels. */
  setFader(who, db) { const v = Math.max(-24, Math.min(9, +db || 0)), f = { ...this.doc.fader }; if (v) f[who] = v; else delete f[who]; return this.set({ fader: f }, `${NAME[who]} ${v ? (v > 0 ? 'up' : 'down') + ' ' + Math.abs(v) + ' dB' : 'back in the mix'}`); }
  /** Where somebody stands on your stage: { db, pan }. It moves with your hand and never makes the band think again, so it isn't in the sheet. */
  setDesk(who, { db = 0, pan = 0 } = {}) { const v = Math.round(Math.max(-24, Math.min(9, +db || 0)) * 10) / 10, p = Math.round(Math.max(-1, Math.min(1, +pan || 0)) * 100) / 100, f = { ...this.doc.desk }; if (v || p) f[who] = { db: v, pan: p }; else delete f[who]; return this.set({ desk: f }, `${NAME[who]} moved`); }
  leave(who, out = true) { return this.set({ cast: { ...this.doc.cast, [who]: !out } }, `${NAME[who]} ${out ? 'out' : 'in'}`); }
  tell(who, what) { const r = { more: .5, less: -.5, plain: -3, free: 0 }[what]; if (r == null) throw Error('Ask for more, less, plain or free.'); return this.set({ direct: { ...this.doc.direct, [who]: r } }, `${NAME[who]}: ${what}`); }
  extend(section, times = 1) {
    const S = this.score().sections[section]; if (!S || S.role === 'end') throw Error('Choose a section before the ending.');
    return this.set({ insert: [...this.doc.insert, { after: section, times, role: S.role === 'open' ? 'open2' : S.role }] }, `${S.label} again`);
  }
  check() {
    const d = this.doc, st = styleOf(d.style); this.chart; if (d.rhythms) for (const k in d.rhythms) d.rhythms[k] = sane(d.rhythms[k], k);
    if (!(d.bpm >= 30 && d.bpm <= 300)) throw Error(`${d.bpm} BPM is outside 30 to 300.`);
    for (const [name, cell] of [['beat', d.beat], ['fill', d.fill]]) {
      if (!cell) continue; const L = new Set();
      for (const [k, c] of Object.entries(cell)) {
        if (!LANES.includes(k)) throw Error(`Your ${name} uses lane “${k}”, which no drum answers to.`);
        const s = strip(c), bad = [...s].findIndex(x => !'Xxog.-'.includes(x)); if (bad >= 0) throw Error(`Your ${name}, lane ${k}, step ${bad + 1}: “${s[bad]}” isn’t a hit I know.`); L.add(s.length);
      }
      if (L.size > 1) throw Error(`The lanes in your ${name} have different lengths: ${[...L].join(' and ')} steps.`);
    }
    this.notes = this.remarks(st); return this;
  }
  /** Things worth knowing before you press Play. Nothing here is changed behind your back. */
  remarks(st) {
    const d = this.doc, c = this.chart, out = [], sig = c.m.sig, own = st.meter || '4/4', lo = st.bpm * .55, hi = st.bpm * 1.7;
    if (sig !== own && !(st.grid === 3 && c.m.comp)) out.push(`${st.name} is usually in ${own}. In ${sig} its beat is fitted to the way the bar is counted${c.m.grouping && c.m.odd ? ' (' + c.m.grouping.join('+') + ')' : ''}.`);
    if (st.heavy) { const x = [...new Set(c.bars.flatMap(b => b.chords).filter(q => q.c.tones.some(t => /9|11|13/.test(t.deg))).map(q => q.sym))]; if (x.length) out.push(`The guitars play fifths here, so the colors in ${x.slice(0, 3).join(', ')} come from ${st.keys ? 'the keys and the lead' : 'the lead'}.`); }
    if (st.bpm && (d.bpm < lo || d.bpm > hi)) out.push(`${st.name} usually sits near ${st.bpm} BPM. This is ${d.bpm}.`);
    return out;
  }
  /** What a page needs to draw. Never the band's private plans. */
  face() { const s = this.score(); return { doc: this.doc, chart: this.chart.bars.map(b => b.chords.map(c => ({ sym: c.sym, t: c.t, d: c.d }))), key: this.chart.key.name, meter: this.chart.m.sig, beats: this.chart.m.beats, notes: this.notes, bars: s.tl.bars.length, sections: s.sections.map(x => ({ label: !this.doc.tune && !this.doc.melody && PLAIN[x.role] || x.label, role: x.role, from: x.from, n: x.n, you: x.you })), players: Object.keys(s.tracks).filter(k => s.tracks[k].length && !['gtrR', 'gtr3'].includes(k)), changes: this.past.map(p => p.why), sheet: this.sheet(), style: this.style.name, seconds: s.len / 1680 * 60 / s.bpm, learned: !!this.players(), ...(s.pair ? { pair: { ...s.pair, moved: undefined } } : {}) }; }
  save() { return JSON.stringify({ app: 'Interval ensemble', saved: this.doc, first: this.first }); }
  static open(text, o) {
    let j = null; try { j = JSON.parse(text); } catch { /* handled below */ }
    if (!j?.saved || j.app !== 'Interval ensemble') throw Error('That file isn’t a saved song.');
    if (j.saved.v > VERSION) throw Error('That song was saved by a newer version.');
    const s = new Song(j.saved, o); s.first = j.first; return s;
  }
}

/** Chart facts, checked against what is really played. */
export function audit(score) {
  const out = { changes: 0, root: 0, bassAt: 0, promised: 0, heard: 0, missing: [], wrong: [], notes: 0 }, heavy = !!score.styleObj.heavy, key = score.chart.key;
  const P = Object.entries(score.tracks).filter(([k]) => !['drums', 'gtrR', 'gtr3'].includes(k)), real = n => n.m != null && !['dead', 'ghost'].includes(n.art);
  for (const g of score.tl.changes) {
    const c = g.c, inside = n => n.t >= g.t && n.t < g.end;
    if (c.nc) { for (const [w, ns] of P) for (const n of ns) if (inside(n) && real(n) && (c.rest || !['hook', 'twin'].includes(n.role) && w !== 'lead')) out.wrong.push({ bar: g.bar + 1, who: w, note: n.m, why: 'plays through a rest' }); continue; }
    if (g.sec.role === 'intro') continue; out.changes++;
    const f = (score.tracks.bass || []).find(n => inside(n) && real(n));
    if (f) { out.bassAt++; if (mod(f.m) === (c.bass ?? c.root)) out.root++; else out.missing.push({ bar: g.bar + 1, sym: g.sym, what: 'bass starts on ' + nameIn(c, key, f.m) }); }
    const on = new Set(); for (const [, ns] of P) for (const n of ns) if (real(n) && n.t < g.end && n.t + n.d > g.t + 60) on.add(mod(n.m));
    if (g.end - g.t >= T) for (const d of c.req) { if (heavy && /9|11|13/.test(d)) continue; out.promised++; if (on.has(c.tones.find(x => x.deg === d).pc)) out.heard++; else out.missing.push({ bar: g.bar + 1, sym: g.sym, what: d }); }
    for (const [w, ns] of P) for (const n of ns) {
      if (!inside(n) || !real(n)) continue; out.notes++; const pc = mod(n.m);
      if (['keys', 'keys2', 'gtr'].includes(w) && n.role !== 'hook' && n.tok !== 'a' && n.d > T * .5 && !(n.t > g.end - T * 1.01 && score.tl.next(g.t)?.c.pcs?.has(pc)) && !c.pcs.has(pc) && !key.scale.some(s => s.pc === pc)) out.wrong.push({ bar: g.bar + 1, who: w, note: n.m, why: degOf(c, pc) + ' on ' + g.sym });
    }
  }
  return out;
}
