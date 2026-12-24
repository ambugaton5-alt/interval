// Time, edits and turns for a song that is being played. It is told the audio
// clock and what was heard, and answers with notes for the stage. Nothing in
// here knows whether a speaker or a file is on the other end.
import { T } from './theory.mjs';
import { Song } from './song.mjs';
import { Session, STEP } from './session.mjs';
import { unwarp } from './feel.mjs';
const SR = 48000, LEAD = .12, PREP = .03;

export class Transport {
  constructor({ drummers = null, post = () => {}, tell = () => {}, horizon = .15 } = {}) { Object.assign(this, { drummers, post, tell, horizon, mode: 'off', full: true, instrument: 'lead', on: false, leg: null, next: null, n: 0, latency: 0, heardAny: 0, range: null, seen: 0, countIn: false }); }
  load(doc) { this.song = doc instanceof Song ? doc : new Song(doc, { drummers: this.drummers }); return this; }

  /** Where the ears are, in written time, for a frame of audio. */
  tick(leg, frame) { return ((frame - leg.zero) / SR - LEAD) * leg.bpm / 60 * T; }
  frame(leg, t) { return Math.round(leg.zero + (t / T * 60 / leg.bpm + LEAD) * SR); }
  written(leg, frame) { const b = this.tick(leg, frame) / T, k = leg.ses.clock; return b < 0 ? b * T : unwarp(b, k.grid, k.r); }

  make({ start = 0, pass = 0, mode = 'off' }) {
    const s = this.frozen || this.song, o = s.options({ pass }), again = pass > 0 && s.doc.loop && s.doc.seconds > 240; // a long jam keeps its tune and plays everything else afresh each time round
    if (again) { o.hook = s.doc.hook || s.score().hook; o.seed = (s.doc.seed + pass * 7919) % 1e6; } else if (s.doc.edits.length) o.keep = { score: s.score(), near: new Set() };
    const ses = new Session({ song: o, seed: o.seed, mode, band: this.full, horizon: this.horizon, instrument: this.instrument, start, id: ++this.n * 1e6 }), B = ses.score.tl.bars, r = this.range; let end = ses.score.len; if (r && B[r[1] - 1]) end = B[r[1] - 1].at + B[r[1] - 1].len;
    return { ses, pass, start, end, bpm: ses.bpm, zero: 0, loop: s.doc.loop || !!r };
  }
  play(frame, { bar = null } = {}) {
    this.stop(); this.frozen = null; const at = this.song; bar ??= this.range?.[0] ?? 0; let start = 0; if (bar) { const p = this.make({}), b = p.ses.score.tl.bars[bar]; if (!b) throw Error(`There is no bar ${bar + 1}.`); start = b.at; }
    const leg = this.make({ start, mode: this.mode }); if (this.now) frame = Math.max(frame, this.now()); let lead = PREP; if (this.countIn) lead += this.count(leg, frame, start); leg.zero = frame + Math.round((lead - start / T * 60 / leg.bpm) * SR); this.leg = leg; this.on = true; this.segment(leg, at); this.advance(frame); return this;
  }
  count(leg, frame, start) { const m = leg.ses.score.tl.barAt(start).m, n = m.beats || 4, beat = 60 / leg.bpm; this.post({ k: 'post', list: Array.from({ length: n }, (_, i) => ({ f: frame + Math.round((PREP + LEAD + i * beat) * SR), ch: 'drums', k: 'on', id: 9e8 + i, tag: 'count', lane: 'X', v: i ? .5 : .7, d: 4800 })) }); return n * beat; }
  stop() { if (!this.on) return; this.on = false; this.leg = this.next = this.again = null; this.fresh = false; this.post({ k: 'stop' }); this.tell({ k: 'stopped' }); }

  /** Called with the audio clock, many times a second. */
  advance(frame) {
    if (!this.on) return; this.seen = frame; const L = this.leg, N = this.next; this.run(L, frame);
    if (N) { this.run(N, frame); if (frame >= N.from) this.take(N, frame); }
    else if (L.loop && this.tick(L, frame) > L.end - this.lookahead(L)) { const s = this.range ? L.ses.score.tl.bars[this.range[0]].at : 0; this.queue({ start: s, pass: L.pass + 1, at: L.end, why: 'loop' }); }
    else if (!L.loop && this.tick(L, frame) > L.end + T * 60 / 60 * 1.2 * L.bpm / 60) { this.on = false; this.leg = null; this.tell({ k: 'ended', frame }); }
  }
  lookahead(L) { return L.ses.hz + L.bpm / 60 * T * .35; }
  run(leg, frame) { const to = this.tick(leg, frame); if (to < Math.floor(leg.ses.now / STEP + 1 + 1e-6) * STEP && !leg.ses.inbox.some(e => (e.seen ?? e.t) <= to)) return; for (const m of leg.ses.advance(to)) this.send(leg, m); leg.ses.out.length = 0; }
  send(leg, m) {
    if (m.k === 'notes') { const quiet = this.song.silent(), list = []; for (const n of m.notes) { if (quiet.includes(n.ch) && m.who === 'band') continue; n.f += leg.zero; n.at = m.at; list.push(n); leg.ring ||= []; if (n.ch !== 'drums') leg.ring.push([n.f + n.d, n.ch, n.id, n.m, n.f]); } if (leg.ring?.length > 400) leg.ring = leg.ring.filter(r => r[0] > this.seen); if (list.length) leg.begun = true; this.post({ k: 'post', list, ...(leg.fresh ? { fresh: true, from: leg.from } : {}) }); if (m.who === 'partner') this.tell({ k: 'reply', tag: m.tag, notes: list.map(n => ({ m: n.m, f: n.f, d: n.d, ch: n.ch })) }); }
    else if (m.k === 'withdraw') { this.post({ k: 'cancel', tag: m.tag, rel: 45, heard: this.heardAny }); this.tell({ k: 'withdraw', why: m.why, tag: m.tag }); }
  }
  /** Line up another version of the song to take over at a bar line. */
  queue({ start, at, pass = 0, why }) {
    const L = this.leg; let N = this.make({ start, pass }); if (why !== 'loop') { const to = this.same(L, N, start, at); if (to !== start) N = this.make({ start: start = to, pass }); } L.ses.limit = Math.min(L.ses.limit, at); const secs = t => t / T * 60; N.zero = Math.round(L.zero + (secs(at) / L.bpm - secs(start) / N.bpm) * SR); N.from = this.frame(N, start); N.shift = start - at; N.why = why; if (this.fresh && why !== 'loop') N.fresh = true; this.next = N; this.run(N, this.seen); return N;
  }
  /** An edit can make the song longer or shorter. Come in on the same bar of the chart, as near as possible to where we are. */
  same(L, N, start, at) {
    const A = L.ses.score.tl, B = N.ses.score.tl, i = A.bars.findLastIndex(b => b.at <= at + 1), a = at >= L.end - 1 ? null : A.bars[i], inside = a ? at - a.at : 0, here = B.bars.find(b => start >= b.at && start < b.at + b.len); if (!a || here && start < N.end && (here.ci === a.ci || !B.bars.some(b => b.ci === a.ci))) return start < N.end ? start : 0;
    const pick = B.bars.filter(b => b.at < N.end && (b.ci === a.ci || !B.bars.some(x => x.ci === a.ci))).sort((x, y) => Math.abs(x.at - at) - Math.abs(y.at - at))[0]; return pick ? pick.at + Math.min(inside, pick.len - T) : 0;
  }
  take(N, frame) {
    const L = this.leg, s = N.ses; s.adopt(L.ses, N.shift); this.leg = N; this.next = null; if (N.fresh) { N.fresh = this.fresh = false; } const kept = N.why === 'tempo'; if (!kept && L.ring) { const off = L.ring.filter(r => r[0] > N.from + 2400 && r[4] < N.from - 200).map(([, ch, id, m]) => ({ f: Math.max(N.from, frame + 1440), ch, k: 'off', id, m, rel: 70 })); if (off.length && N.why !== 'loop') this.post({ k: 'post', list: off }); }
    this.segment(N); if (N.why !== 'loop') this.tell({ k: 'changed', why: N.why, frame: N.from }); if (this.again) { const w = this.again; this.again = null; this.adopt(w); }
  }
  segment(leg) { const tl = leg.ses.score.tl; this.tell({ k: 'segment', zero: leg.zero, lead: LEAD, bpm: leg.bpm, start: leg.start, end: leg.end, pass: leg.pass, len: tl.len, bars: tl.bars.map(b => ({ at: b.at, len: b.len, ci: b.ci, n: b.n, s: b.sec.i, beats: b.m.beats, chords: b.chords.map(c => ({ t: c.t, sym: c.sym })) })), sections: leg.ses.score.sections.map(s => ({ label: s.label, role: s.role, from: s.from, n: s.n, you: s.you })) }); }

  /** Change the song. If it is playing, the change waits for a bar line. */
  change(fn, why = 'edit') {
    const was = this.song.doc, r = fn(this.song); if (this.song.doc !== was) this.adopt(why); return r;
  }
  /** Bring the song as it now stands into the performance, at the next bar line, or the next beat when only the speed has changed. */
  adopt(why = 'edit') {
    if (!this.on) { this.post({ k: 'swap' }); this.fresh = false; return; } if (this.next?.begun) { this.again = this.again && this.again !== 'tempo' ? this.again : why; return; } // a version whose first notes are already on their way gets its turn first
    if (this.next) { this.next = null; this.leg.ses.limit = Infinity; } // whatever was lined up is off, and so is the place where it would have cut in
    const L = this.leg, B = L.ses.score.tl.bars, now = this.tick(L, this.seen), room = this.lookahead(L) + (.07 + L.ses.score.tl.barAt(Math.max(0, now)).i * .0015) * L.bpm / 60 * T; const lines = why === 'tempo' ? B.flatMap(x => Array.from({ length: Math.max(1, Math.round(x.len / T)) }, (_, k) => ({ i: x.i, at: x.at + k * T }))) : B; let b = lines.find(x => x.at >= now + room && x.at < L.end); if (!b) { const s = this.range ? B[this.range[0]].at : 0; if (L.loop) this.queue({ start: s, at: L.end, pass: L.pass + 1, why }); else this.run(L, this.seen); return; }
    L.ses.limit = b.at; this.run(L, this.seen + Math.round((.06 + b.i * .0015) * SR)); this.queue({ start: b.at, at: b.at, pass: L.pass, why });
  }
  setMode(mode, full = this.full) { this.mode = mode; this.full = full; const s = this.leg?.ses; if (!s) return; if (mode === 'off') s.withdraw('listening is off'); if (s.mode === 'off') { s.ear.phrase = []; s.lastOffer = s.now; } s.mode = mode; s.full = full; }
  setInstrument(w) { this.instrument = w; if (this.leg) this.leg.ses.partner.instrument = w; }
  /** Something was heard. Frames are what the input saw; the player heard the band a little earlier. */
  hear(facts) { if (!this.on) return; for (const e of facts) { const L = this.leg, back = this.latency; if (e.k === 'attack') this.heardAny = e.f; L.ses.feed({ ...e, t: this.written(L, e.f - back), seen: Math.max(L.ses.now, this.tick(L, e.seen - back)) }); } }
}
