// Time, edits and turns for a song that is being played. It is told the audio
// clock and what was heard, and answers with notes for the stage. Nothing in
// here knows whether a speaker or a file is on the other end.
import { T, homeName, parseKey } from './theory.mjs'; import { nextMode } from './modes.mjs';
import { Song, resumed } from './song.mjs'; import { fluent, rehearse } from './ensemble.mjs';
import { Session, STEP } from './session.mjs';
import { unwarp } from './feel.mjs'; import { heard } from './leads/player.mjs'; import { overhearing } from './leads/reply.mjs'; import { SPEAKS } from './fluent/story.mjs'; import { holds } from './choices.mjs'; import { countedBeats } from './chart.mjs';
const SR = 48000, LEAD = .12, PREP = .03;

/** Where practice goes next. Up a fourth is how players usually go round the keys. Darker and brighter keep the home note and change the scale around it, one note at a time. */
export function nextKey(key, D) { const step = { fourths: 5, up: 1, tones: 2, down: 11 }[D.key] ?? (D.key === 'any' ? 1 + Math.floor((D.dice || Math.random)() * 11) : 5), way = { darker: 1, brighter: -1 }[D.key], mode = way ? nextMode(key.mode, way) : key.mode; return `${homeName(way ? key.pc : key.pc + step, mode)} ${mode}`; }

// Windows span written bars, which can have different metres.
function passage(bars, { a, z }) {
  const tick = beat => {
    for (const b of bars) {
      const n = countedBeats(b.m);
      if (beat <= n) return b.at + beat * b.len / n;
      beat -= n;
    }
    throw Error('No such passage.');
  };
  if (!Number.isInteger(a) || !Number.isInteger(z) || a < 0 || a >= z) throw Error('No such passage.');
  return { start: tick(a), end: tick(z) };
}

export class Transport {
  constructor({ drummers = null, post = () => {}, tell = () => {}, horizon = .15 } = {}) { Object.assign(this, { drummers, post, tell, horizon, mode: 'off', full: true, instrument: 'lead', on: false, leg: null, next: null, n: 0, latency: 0, heardAny: 0, range: null, seen: 0, countIn: false, drill: null, gaps: null, watch: false, rounds: 0, staying: null, ending: false }); }
  load(doc) { this.song = doc instanceof Song ? doc : new Song(resumed(doc, this.song?.doc), { drummers: this.drummers }); return this; }

  // The same written events used for playback and export. Read without
  // loading a different song onto the live transport or cutting off a note.
  drumBars({ doc, at = 0 }) {
    const song = doc ? new Song(doc, { drummers: this.drummers }) : this.song;
    const { tl, tracks } = song.score(), rows = [];
    const start = tl.bars[at]?.at ?? 0;
    // A written bar may appear in several choruses. Prefer the current pass.
    const played = new Map();
    for (const b of tl.bars) {
      const first = played.get(b.ci);
      if (!first || (first.at < start && b.at >= start)) played.set(b.ci, b);
    }
    for (const i of played.keys()) rows[i] = [];
    if (song.silent().includes('drums')) return rows;
    for (const { t, lane, v } of tracks.drums ?? []) {
      const b = tl.barAt(Math.max(0,t));
      if (b.i === played.get(b.ci)?.i && t < b.at + b.len)
        rows[b.ci].push({ beat: Math.max(0, t - b.at) / T, lane, v });
    }
    return rows;
  }

  /** Where the ears are, in written time, for a frame of audio. */
  tick(leg, frame) { return ((frame - leg.zero) / SR - LEAD) * leg.bpm / 60 * T; }
  frame(leg, t) { return Math.round(leg.zero + (t / T * 60 / leg.bpm + LEAD) * SR); }
  written(leg, frame) { const b = this.tick(leg, frame) / T, k = leg.ses.clock; return b < 0 ? b * T : unwarp(b, k.grid, k.r); }

  make({ start = 0, pass = 0, mode = 'off' }) {
    const s = this.frozen || this.song, o = s.later(pass), again = pass > 0 && s.doc.loop && s.doc.seconds > 240 && !s.players(); // a long jam keeps its tune and plays everything else afresh each time round. People from the book see to that themselves (people/song.mjs, nextTime)
    if (again) { delete o.keep; o.hook = s.doc.hook || s.score().hook; o.seed = (s.doc.seed + pass * 7919) % 1e6; }
    // With a soloist, the band plays the performance that was worked out with them. While that isn't ready, the band plays on its own.
    const given = s.doc.pair ? s.score() : s.doc.soloist && mode === 'off' && fluent && s.made?.solo ? pass && this.take2?.doc === s.doc && this.take2.pass === pass && this.take2.score || s.made : null;
    const ses = new Session({ given, song: o, seed: o.seed, mode, band: this.full, horizon: this.horizon, instrument: this.instrument, start, id: ++this.n * 1e6 }), B = ses.score.tl.bars, r = this.range; let end = ses.score.len; if (r && B[r[1] - 1]) end = B[r[1] - 1].at + B[r[1] - 1].len;
    if (this.win) ses.limit = end = Math.min(end, this.win.end);
    return { ses, pass, start, end, bpm: ses.bpm, zero: 0, loop: s.doc.loop || !!r || !!this.win };
  }
  play(frame, { bar = null, chart = null, seg = 0, only = null, win = null } = {}) { // chart: a bar of the written chart to start on. only: the first and last of them, to go round and round
    this.stop();
    // A passage is measured in beats of the supplied chart. Its end is exclusive.
    this.win = win ? passage(this.song.chart.bars, win) : null;
    this.frozen = null; this.rounds = 0; const at = this.song; if (chart != null || only) { const B = this.song.score().tl.bars, i = c => Math.max(0, B.findIndex(b => b.ci === c)); if (only) { const a = i(only[0]); this.range = [a, a + only[1] - only[0] + 1]; } bar ??= i(chart ?? only[0]); } bar ??= this.range?.[0] ?? 0; let start = 0;
    if (bar || seg) {
      const b = this.make({}).ses.score.tl.bars[bar];
      if (!b) throw Error(`There is no bar ${bar + 1}.`);
      // A segment indexes the written chord. The time between changes need not be even.
      start = b.at + (b.chords[seg]?.t ?? 0);
    }
    if (this.win && (start < this.win.start || start >= this.win.end)) start = this.win.start;
    const leg = this.make({ start, mode: this.mode }); leg.zero = frame + Math.round((PREP - start / T * 60 / leg.bpm) * SR); this.seen = frame; const early = [...leg.ses.advance(leg.ses.now + STEP + 1)]; leg.ses.out.length = 0; this.foresee(leg); /* the opening is written, and the first look ahead taken, before the clock starts. A heavy band takes a tenth of a second over each */ if (this.now) frame = Math.max(frame, this.now()); let lead = PREP; if (this.countIn) lead += this.count(leg, frame, start); leg.zero = frame + Math.round((lead - start / T * 60 / leg.bpm) * SR); this.leg = leg; this.on = true; this.segment(leg, at); for (const m of early) this.send(leg, m); this.advance(frame); return this;
  }
  count(leg, frame, start) { const m = leg.ses.score.tl.barAt(start).m, n = countedBeats(m), beat = m.len / T / n * 60 / leg.bpm; this.post({ k: 'post', list: Array.from({ length: n }, (_, i) => ({ f: frame + Math.round((PREP + LEAD + i * beat) * SR), ch: 'drums', k: 'on', id: 9e8 + i, tag: 'count', lane: 'X', v: i ? .5 : .7, d: 4800 })) }); return n * beat; }
  stop() { if (!this.on) return; this.on = false; this.leg = this.next = this.again = null; this.fresh = this.ending = false; this.staying = null; this.post({ k: 'stop' }); this.tell({ k: 'stopped' }); }

  /** The soloist thinks while the band plays: first about this chart, if it has just changed, then about what to play the next time round. A few milliseconds at a time. */
  ponder(L) {
    if (this.dream(3)) { const b = L.ses.score.tl.barAt(Math.max(0, this.tick(L, this.seen))); if (!this.next && (b.n >= b.sec.n - 1 || !['state', 'return'].includes(b.sec.role))) { this.dreamt = null; this.adopt('tune'); } } // a tune comes in with a section, not in the middle of one
    const s = this.song, w = this.take2; if (!s.doc.soloist || !fluent || this.mode !== 'off' || this.frozen) { this.take2 = null; return; } let job = null;
    if (!s.made?.solo) { if (w?.doc !== s.doc || !w.join) this.take2 = { doc: s.doc, join: true, gen: s.steps() }; job = this.take2; } else if (L.loop) { const pass = L.pass + 1; if (w?.doc !== s.doc || w.join || w.pass !== pass && !(this.next && w.pass === L.pass)) this.take2 = { doc: s.doc, pass, gen: s.another(pass) }; job = this.take2; }
    if (!job || job.score || job.over) return; const t = performance.now(); while (performance.now() - t < 3) { const r = job.gen.next(); if (!r.done) continue; if (job.join) { job.over = true; if (s.made?.solo) this.adopt('soloist'); } else job.score = r.value; return; }
  }
  /**
   * Somebody who thinks ahead. While the band plays one section the next is worked out, a few milliseconds at a time, and near the end of a loop the one that opens the next time round.
   * People from the book remember what they have worked out, so when the band gets there it only has to be played. The old band writes as it goes.
   */
  foresee(L) {
    const s = this.song; if (this.frozen || s.doc.pair || s.doc.soloist && this.mode === 'off' || !s.players()) return; const { tl, sections } = L.ses.score, now = this.tick(L, this.seen), here = tl.barAt(Math.max(0, now)).sec.i, R = this.range, first = R ? tl.bars[R[0]].sec.i : 0, last = R ? tl.bars[Math.min(tl.bars.length, R[1]) - 1].sec.i : sections.length - 1, scout = pass => this.ahead = { doc: s.doc, pass, gen: rehearse(s.later(pass)), at: 0 };
    let A = this.ahead; if (A?.doc !== s.doc || A.pass < L.pass) A = scout(L.pass); if (A.pass === L.pass && L.loop && (!A.gen || A.at > last) && (L.held ? now > L.held[0] : here >= last - 1 && now > L.start + (L.end - L.start) / 2)) A = scout(L.pass + 1);
    const far = A.pass === L.pass ? A.at > here ? last : Math.min(last, here + 1) : L.held ? tl.barAt(L.held[0]).sec.i : first, t = performance.now(); /* the next section first, then the rest, in case you nod at one of them */ while (A.gen && A.at <= far && performance.now() - t < 3) { const r = A.gen.next(null); if (r.done) A.gen = null; else A.at = r.value.sec.i; }
  }
  /** A partner who answers you has listened to how people answer each other. It goes through their phrases while the band plays, before you have said much. */
  study(L) {
    const S = L.ses, b = heard(), P = S.partner; if (this.mode === 'off' || !b || !P || P.overheard || !holds(S.score.taste?.leads, S.score.styleObj.id)) return; const way = SPEAKS[S.score.styleObj.id] || 'rock', G = this.studies?.way === way && this.studies.book === b ? this.studies : this.studies = { way, book: b, gen: overhearing(b, way) }; if (G.done) { P.overheard = G.done; return; }
    const t = performance.now(); while (performance.now() - t < 3) { const r = G.gen.next(); if (r.done) { P.overheard = G.done = r.value; return; } }
  }
  /** Think about the longer tunes for a few milliseconds. True once they are ready and nobody has heard them yet. */
  dream(ms = 8) {
    const s = this.song; if (!s || !fluent || s.doc.pair || !s.doc.tune) return false; if (this.dreamt?.doc !== s.doc) { if (!s.made) return false; this.dreamt = { doc: s.doc, gen: s.dream() }; } const D = this.dreamt; if (D.ready) return true; if (D.over) return false; const t = performance.now();
    while (performance.now() - t < ms) { const r = D.gen.next(); if (!r.done) continue; if (D.remake) { D.ready = true; return true; } if (!r.value) { D.over = true; return false; } D.remake = true; D.gen = s.steps(); } return false;
  }
  /** Called with the audio clock, many times a second. */
  advance(frame) {
    if (!this.on) return; this.seen = frame; if (this.drill && !this.next) this.practise(this.leg, frame); const L = this.leg, N = this.next; this.run(L, frame); this.ponder(L); this.foresee(L); this.study(L);
    if (N) { this.run(N, frame); if (frame >= N.from) this.take(N, frame); }
    else if (L.held && this.tick(L, frame) > L.held[1] - this.lookahead(L) && this.tick(L, frame) < L.held[1] + T) { L.ses.limit = L.held[1]; this.queue({ start: L.held[0], pass: L.pass + 1, at: L.held[1], why: 'loop', held: L.held }); }
    else if (L.loop && this.tick(L, frame) > L.end - this.lookahead(L)) { const s = this.win?.start ?? (this.range ? L.ses.score.tl.bars[this.range[0]].at : 0); this.queue({ start: s, pass: L.pass + 1, at: L.end, why: 'loop' }); }
    else if (!L.loop && this.tick(L, frame) > L.end + T * 60 / 60 * 1.2 * L.bpm / 60) { this.on = this.ending = false; this.leg = this.staying = null; this.tell({ k: 'ended', frame }); }
  }
  /** Every so many times through the chart the band moves on by itself: a little faster, or into the next key. It happens in the last bar, so the change lands where the chart starts again. */
  practise(L, frame) {
    const D = this.drill, B = L.ses.score.tl.bars, t = this.tick(L, frame), b = L.ses.score.tl.barAt(Math.max(0, t)), n = this.song.chart.bars.length; if (t < 0 || b.ci !== (this.range ? B[this.range[1] - 1]?.ci : n - 1) || L.drilled === b.i || b.i === B.length - 1 && !L.loop) return; L.drilled = b.i; this.rounds++;
    const left = D.every - this.rounds % D.every; if (this.rounds % D.every) { this.tell({ k: 'drill', left, key: D.key ? D.next ||= nextKey(this.song.chart.key, D) : null, bpm: D.faster ? Math.min(D.top || 300, this.song.doc.bpm + D.faster) : null }); return; }
    const faster = D.faster && this.song.doc.bpm < (D.top || 300) ? Math.min(D.top || 300, this.song.doc.bpm + D.faster) : null, key = D.key ? D.next || nextKey(this.song.chart.key, D) : null; if (faster) this.song.setTempo(faster); if (key) { const to = parseKey(key).mode; if (to === this.song.chart.key.mode) this.song.setKey(key); else this.song.nextScale(to); D.next = nextKey(this.song.chart.key, D); }
    if (faster || key) { this.adopt(key ? 'setKey' : 'tempo', true); this.tell({ k: 'drill', left: D.every, now: true, key: D.next || null, bpm: faster, doc: JSON.parse(JSON.stringify(this.song.doc)) }); }
  }
  lookahead(L) { return L.ses.hz + L.bpm / 60 * T * .35; }
  run(leg, frame) { const to = this.tick(leg, frame); if (to < Math.floor(leg.ses.now / STEP + 1 + 1e-6) * STEP && !leg.ses.inbox.some(e => (e.seen ?? e.t) <= to)) return; for (const m of leg.ses.advance(to)) this.send(leg, m); leg.ses.out.length = 0; }
  send(leg, m) {
    if (m.k === 'notes') { const quiet = this.everyone ? [] : this.song.silent(), list = []; for (const n of m.notes) { if (quiet.includes(n.ch) && m.who === 'band') continue; if (this.gaps && m.who === 'band' && this.out(leg, n.f + leg.zero)) continue; n.f += leg.zero; if (this.win) { const z = this.frame(leg, leg.end); n.f = Math.max(n.f, this.frame(leg, leg.start)); if (n.f >= z) continue; if (n.d != null) n.d = Math.min(n.d, z - n.f); } /* a chosen passage ends where it ends, for the notes that lean too */ n.at = m.at; list.push(n); leg.ring ||= []; if (n.ch !== 'drums') leg.ring.push([n.f + n.d, n.ch, n.id, n.m, n.f]); } if (leg.ring?.length > 400) leg.ring = leg.ring.filter(r => r[0] > this.seen); if (list.length) leg.begun = true; this.post({ k: 'post', list, ...(leg.fresh ? { fresh: true, from: leg.from } : {}) }); if (this.watch) this.show(list); if (this.watch === 'all') this.tell({ k: 'played', who: m.who, notes: list.filter(n => n.k === 'on').map(n => ({ f: n.f, d: n.d, ch: n.ch, m: n.m ?? null, lane: n.lane || null, v: n.v, art: n.art || null })) }); if (m.who === 'partner') this.tell({ k: 'reply', tag: m.tag, notes: list.map(n => ({ m: n.m, f: n.f, d: n.d, ch: n.ch })) }); }
    else if (m.k === 'withdraw') { this.post({ k: 'cancel', tag: m.tag, rel: 45, heard: this.heardAny }); this.tell({ k: 'withdraw', why: m.why, tag: m.tag }); }
  }
  /** For a page that lights a neck: what the guitarist and the soloist strike, a moment before it is heard. */
  show(list) { const L = list.filter(n => (n.ch === 'gtr' || n.ch === 'lead') && n.s != null); if (L.length) this.tell({ k: 'struck', notes: L.map(n => ({ f: n.f, d: n.d, ch: n.ch, k: n.k, s: n.s, m: n.m, v: n.v, art: n.art || null, bend: n.bend || null })) }); }
  /** Bars the band leaves to you: the last `out` of every `every`. */
  out(leg, f) { const t = this.tick(leg, f) + T / 12, i = leg.ses.score.tl.barAt(Math.max(0, t)).i, { every, out } = this.gaps; return i % every >= every - out; }
  /** Line up another version of the song to take over at a bar line. */
  queue({ start, at, pass = 0, why, held = null, back = false }) {
    const L = this.leg; let N = this.make({ start, pass }); if (held) N.held = held; if (why !== 'loop' && why !== 'cue' && why !== 'end') { const to = this.same(L, N, start, back ? start : at); if (to !== start) N = this.make({ start: start = to, pass }); if (this.staying != null) { const c = N.ses.score.tl.barAt(start).sec; N.held = [c.at, c.end]; } } /* told to stay, they stay, whatever you change meanwhile */ L.ses.limit = Math.min(L.ses.limit, at); const secs = t => t / T * 60; N.zero = Math.round(L.zero + (secs(at) / L.bpm - secs(start) / N.bpm) * SR); N.from = this.frame(N, start); N.shift = start - at; N.why = why; if (this.fresh && why !== 'loop') N.fresh = true; this.next = N; this.run(N, this.seen); return N;
  }
  /** An edit can make the song longer or shorter. Come in on the same bar of the chart, as near as possible to where we are. */
  same(L, N, start, at) {
    const A = L.ses.score.tl, B = N.ses.score.tl, i = A.bars.findLastIndex(b => b.at <= at + 1), a = at >= L.end - 1 ? null : A.bars[i], inside = a ? at - a.at : 0, here = B.bars.find(b => start >= b.at && start < b.at + b.len), is = b => b.k === a.k; /* the same bar of the same part, wherever it is now */ if (!a || here && start < N.end && (is(here) && here.sec.i === a.sec.i || !a.sec.of && (is(here) || !B.bars.some(is)))) return start < N.end ? start : 0;
    const pick = B.bars.filter(b => b.at < N.end && (is(b) || !B.bars.some(is))).sort((x, y) => (a.sec.of ? (x.sec.i !== a.sec.i) - (y.sec.i !== a.sec.i) : 0) || Math.abs(x.at - at) - Math.abs(y.at - at))[0]; return pick ? pick.at + Math.min(inside, pick.len - T) : 0;
  }
  take(N, frame) {
    const L = this.leg, s = N.ses; s.adopt(L.ses, N.shift); this.leg = N; this.next = null; if (N.fresh) { N.fresh = this.fresh = false; } const kept = N.why === 'tempo'; if (!kept && L.ring) { const off = L.ring.filter(r => r[0] > N.from + 2400 && r[4] < N.from - 200).map(([, ch, id, m]) => ({ f: Math.max(N.from, frame + 1440), ch, k: 'off', id, m, rel: 70 })); if (off.length && N.why !== 'loop') this.post({ k: 'post', list: off }); }
    this.segment(N); if (N.why !== 'loop') this.tell({ k: 'changed', why: N.why, frame: N.from }); if (this.again) { const w = this.again; this.again = null; this.adopt(w); }
  }
  segment(leg) { const tl = leg.ses.score.tl; this.tell({ k: 'segment', winks: (leg.ses.score.winks || []).map(({ kind, bar, n, a, words }) => ({ kind, bar, n, at: a, words })), solo: leg.ses.score.solo?.spans || null, zero: leg.zero, lead: LEAD, bpm: leg.bpm, start: leg.start, end: leg.end, repeat: this.win?.start, pass: leg.pass, len: tl.len, bars: tl.bars.map(b => ({ at: b.at, len: b.len, ci: b.ci, n: b.n, s: b.sec.i, beats: countedBeats(b.m), chords: b.chords.map(c => ({ t: c.t, sym: c.sym })) })), sections: leg.ses.score.sections.map(s => ({ label: s.label, role: s.role, from: s.from, n: s.n, you: s.you })) }); }

  /** Change the song. If it is playing, the change waits for a bar line. */
  change(fn, why = 'edit') {
    const was = this.song.doc, r = fn(this.song); if (this.song.doc !== was) this.adopt(why); return r;
  }
  /** Bring the song as it now stands into the performance, at the next bar line, or the next beat when only the speed has changed. */
  adopt(why = 'edit', bars = false) {
    if (!this.on) { this.post({ k: 'swap' }); this.fresh = false; return; } if (this.next?.begun) { this.again = this.again && this.again !== 'tempo' ? this.again : why; return; } // a version whose first notes are already on their way gets its turn first
    if (this.next) { this.next = null; this.leg.ses.limit = this.win ? this.leg.end : Infinity; } // whatever was lined up is off, and so is the place where it would have cut in
    const L = this.leg, B = L.ses.score.tl.bars, now = this.tick(L, this.seen), room = this.lookahead(L) + (.07 + L.ses.score.tl.barAt(Math.max(0, now)).i * .0015) * L.bpm / 60 * T; const lines = why === 'tempo' && !bars ? B.flatMap(x => Array.from({ length: Math.max(1, Math.round(x.len / T)) }, (_, k) => ({ i: x.i, at: x.at + k * T }))) : B; let b = lines.find(x => x.at >= now + room && (!this.win || x.at >= L.start) && x.at < L.end); if (!b) { const s = this.win?.start ?? (this.range ? B[this.range[0]].at : 0); if (L.loop) this.queue({ start: s, at: L.end, pass: L.pass + 1, why }); else this.run(L, this.seen); return; }
    const round = L.held && b.at >= L.held[1] - 1; /* a change in the last bar of a section they stay in comes in where it starts again */ L.ses.limit = b.at; this.run(L, this.seen + Math.round((.06 + b.i * .0015) * SR)); this.queue(round ? { start: L.held[0], at: L.held[1], pass: L.pass + 1, why, back: true } : { start: b.at, at: b.at, pass: L.pass, why });
  }
  /**
   * Go to a section now, the way a band goes when somebody nods: at the next bar line, on the same bar of your chords, so the harmony doesn't stumble. Pressed too late for this bar, it is the next one.
   * @param to    a section by its number, or the kind of section it is, and then the nearest one of that kind
   * @param stay  go round it until told otherwise   @param whole  wait until the chords have come round
   */
  cue(to, { stay = this.staying != null, whole = false } = {}) {
    if (!this.on) return null; const L = this.leg, tl = L.ses.score.tl, B = tl.bars, S = L.ses.score.sections, now = this.tick(L, this.seen), here = tl.barAt(Math.max(0, now)), i = typeof to === 'number' ? to : S.map((s, k) => [k, s.role]).filter(x => x[1] === to).sort((a, b) => ((a[0] - here.sec.i + S.length) % S.length || S.length) - ((b[0] - here.sec.i + S.length) % S.length || S.length))[0]?.[0], sec = S[i]; if (!sec || sec.role === 'end') return null; if (this.next?.begun) return { late: true, section: i };
    if (this.next) { this.next = null; L.ses.limit = Infinity; } this.frozen = null; const room = this.lookahead(L) + (.07 + here.i * .0015) * L.bpm / 60 * T, ok = b => b.at >= now + room && b.at < L.end && (!whole || b.ci === b.sec.bars[0]), at = B.find(ok)?.at ?? L.end, ci = at >= L.end ? 0 : tl.barAt(at).ci, own = B.filter(b => b.sec.i === i), start = (own.find(b => b.ci === ci) || own[0]).at; this.staying = stay ? i : null;
    L.ses.limit = at; this.run(L, this.seen + Math.round(.07 * SR)); const N = this.queue({ start, at, pass: L.pass, why: 'cue', held: stay ? [own[0].at, own.at(-1).at + own.at(-1).len] : null }); return { section: i, at: N.from, bar: tl.barAt(Math.min(at, L.end - 1)).i, late: false };
  }
  /** Stay in the section that is playing, or go on with the song. */
  stay(on = true) { const L = this.leg; if (!this.on || !L) return null; const tl = L.ses.score.tl, sec = tl.barAt(Math.max(0, this.tick(L, this.seen))).sec; if (this.next && !this.next.begun && this.next.why === 'loop') { this.next = null; L.ses.limit = Infinity; } if (on) { this.staying = sec.i; L.held = [sec.at, sec.end]; } else { this.staying = null; L.held = null; } return { section: this.staying }; }
  /** Bring it home: the band plays the last chord together where the chart comes round, and stops. */
  finish() {
    if (!this.on || this.ending) return null; const s = this.song.twin(); s.set({ loop: false, ending: true }, 'the end'); this.frozen = s; const L = this.leg; if (this.next?.begun) { this.frozen = null; return null; } if (this.next) { this.next = null; L.ses.limit = Infinity; }
    const P = this.make({}), end = P.ses.score.sections.find(x => x.role === 'end'), B = L.ses.score.tl.bars, now = this.tick(L, this.seen), room = this.lookahead(L) + .1 * L.bpm / 60 * T, at = B.find(b => b.at >= now + room && b.at < L.end && b.ci === b.sec.bars[0])?.at ?? L.end; if (!end) { this.frozen = null; return null; } this.staying = null; this.ending = true; L.ses.limit = at; this.run(L, this.seen + Math.round(.07 * SR)); const N = this.queue({ start: end.at, at, pass: L.pass, why: 'end' }); this.frozen = null; return { at: N.from };
  }
  setMode(mode, full = this.full) { this.mode = mode; this.full = full; const s = this.leg?.ses; if (!s) return; if (mode === 'off') s.withdraw('listening is off'); if (s.mode === 'off') { s.ear.phrase = []; s.lastOffer = s.now; } s.mode = mode; s.full = full; }
  setInstrument(w) { this.instrument = w; if (this.leg) this.leg.ses.partner.instrument = w; }
  /** Something was heard. Frames are what the input saw; the player heard the band a little earlier. */
  hear(facts) { if (!this.on) return; for (const e of facts) { const L = this.leg, back = this.latency; if (e.k === 'attack') this.heardAny = e.f; L.ses.feed({ ...e, t: this.written(L, e.f - back), seen: Math.max(L.ses.now, this.tick(L, e.seen - back)) }); } }
}
